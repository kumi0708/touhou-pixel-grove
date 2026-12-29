import { readFileSync } from 'node:fs';
import { expect, test as base, type Page } from '@playwright/test';
// @ts-expect-error 型定義のないツール
import { decodePng } from '../../tools/lib/png.mjs';

// どのテストでも、コンソールエラー・例外・404・外部への通信がないことを必ず確かめる
const test = base.extend<{ clean: void }>({
  clean: [async ({ page, baseURL }, use) => {
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
    page.on('pageerror', (e) => problems.push(`例外: ${e.message}`));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`); });
    page.on('request', (r) => { if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(baseURL!).origin) problems.push(`外部通信: ${r.url()}`); });
    await use();
    expect(problems).toEqual([]);
  }, { auto: true }],
});

const pixels = (page: Page, selector = '.viewer .sprite') =>
  page.locator(selector).first().evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let hash = 0, opaque = 0;
    for (let i = 0; i < d.length; i++) { hash = (Math.imul(hash, 31) + d[i]!) | 0; if (i % 4 === 3 && d[i]) opaque++; }
    return { hash, opaque };
  });
const card = (page: Page, id: string) => page.locator(`.card[data-id="${id}"]`);
const noSideScroll = async (page: Page) =>
  // 幅を変えた直後の1フレームは、一覧を並べ直す前の幅が残る。落ち着いた後の状態を判定する
  expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test.describe('図鑑', () => {
  test('東方の8人が動き、集計と非公式の表示がある', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveTitle('東方ピクセルグローブ');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page.locator('.stage-link')).toHaveCount(8);
    const before = await pixels(page, '.stage canvas');
    expect(before.opaque).toBeGreaterThan(400);
    await expect.poll(async () => (await pixels(page, '.stage canvas')).hash).not.toBe(before.hash);
    await expect(page.locator('.stat dd').first()).toContainText('214');
    await expect(page.locator('.stat dd').nth(2)).toHaveText('0');
    await expect(page.locator('.bottom')).toContainText('非公式ファン図鑑');
    await noSideScroll(page);
  });

  test('画面幅が変わっても、8人が画面内に並ぶ', async ({ page }) => {
    await page.goto('./');
    for (const width of [320, 390, 640, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      // 絵の左右には20px以上（等倍で10px以上）の余白があるため、その分までの重なりは許す
      const outside = await page.locator('.stage canvas').evaluateAll((list, w) => list.map((c) => {
        const r = c.getBoundingClientRect(), pad = r.width / 6;
        return r.left + pad < 0 || r.right - pad > w;
      }), width);
      expect(outside, `幅${width}`).toEqual(Array(8).fill(false));
      await noSideScroll(page);
    }
  });

  test('検索・作品・対象・並び順で絞り込み、URLに残って再読込でも復元する', async ({ page }) => {
    await page.goto('./');
    const count = page.locator('.result-count');
    await expect(count).toHaveText('214件');
    await page.getByRole('searchbox').fill('ハクレイ');
    await expect(card(page, 'th01-01')).toBeVisible();
    await expect(count).not.toHaveText('214件');
    await page.getByRole('searchbox').fill('ありえない名前');
    await expect(count).toHaveText('0件');
    await page.getByRole('button', { name: '条件を消す' }).click();
    await expect(count).toHaveText('214件');
    await page.getByLabel('作品', { exact: true }).selectOption('th06');
    await page.getByRole('button', { name: '人物', exact: true }).click();
    await page.getByRole('button', { name: '五十音順' }).click();
    await expect(page).toHaveURL(/work=th06&show=people&sort=reading/);
    const narrowed = await count.textContent();
    await page.reload();
    await expect(count).toHaveText(narrowed!);
    await expect(page.getByLabel('作品', { exact: true })).toHaveValue('th06');
  });

  test('「素材あり」では絵のある人物だけを数え、検証用の5体を区別して出す', async ({ page }) => {
    await page.goto('./');
    const button = page.getByRole('button', { name: '素材あり' });
    await button.click();
    // 押した直後はポインタが乗ったまま。選択中の色がホバーの色に負けると、文字が読めなくなる
    await expect(button).toHaveCSS('background-color', await page.getByRole('button', { name: '台帳順' }).evaluate((e) => getComputedStyle(e).backgroundColor));
    await expect(page.locator('.result-count')).toHaveText('196件');
    // 一覧は画面付近の行だけを作る。見えているカードには、すべて絵がある
    await page.locator('.vgrid').evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await expect(page.locator('.card.has-art').first()).toBeVisible();
    await expect(page.locator('.card:not(.has-art)')).toHaveCount(0);
    await expect(page.locator('.demo-card')).toHaveCount(5);
    await expect(page.locator('.demo-section h2')).toContainText('台帳には含みません');
  });

  test('スクロールしても、画面付近のカードだけをDOMに置く', async ({ page }) => {
    await page.goto('./');
    await expect(card(page, 'th01-01')).toBeVisible();
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect(card(page, 'th01-01')).toHaveCount(0);
    expect(await page.locator('.card').count()).toBeLessThan(110);
    await expect(page.locator('.card').last()).toBeVisible();
  });

  test('一覧が画面の下にあっても、Tabキーで最初のカードへ進める', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 420 });
    await page.goto('./');
    await expect(page.locator('.card').first()).toBeAttached();
    await page.getByRole('button', { name: '五十音順' }).focus();
    // macOSのSafari系だけは、リンクへの移動に Option+Tab を使う
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
    await expect(page.locator('.card').first()).toBeFocused();
  });

  test('詳細から戻ると元の位置に戻る', async ({ page }) => {
    await page.goto('./');
    await expect(card(page, 'th01-01')).toBeVisible();
    await page.evaluate(() => scrollTo(0, 1500));
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(1500);
    await page.waitForTimeout(150);
    const target = page.locator('.card').nth(8);
    await target.evaluate((e: HTMLElement) => e.click());
    await expect(page).toHaveURL(/#\/entry\//);
    await expect(page.locator('.entry')).toBeVisible();
    await page.goBack();
    await expect.poll(() => page.evaluate(() => Math.abs(scrollY - 1500))).toBeLessThan(3);
  });
});

test('戻る途中に前のページのスクロールが遅れて届いても、元の位置に戻る', async ({ page }) => {
  await page.goto('./');
  await expect(card(page, 'th01-01')).toBeVisible();
  await page.evaluate(() => scrollTo(0, 1500));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(1500);
  await page.waitForTimeout(150);
  await page.locator('.card').nth(4).evaluate((e: HTMLElement) => e.click());
  await expect(page.locator('.entry')).toBeVisible();
  await page.waitForTimeout(150);
  // popstate の時点では、住所は図鑑、画面はまだ詳細。ここで届くスクロールを図鑑の位置として覚えてはいけない
  await page.evaluate(() => addEventListener('popstate', () => { scrollTo(0, 40); dispatchEvent(new Event('scroll')); }, { once: true }));
  await page.goBack();
  await expect(page.locator('.vgrid')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Math.abs(scrollY - 1500))).toBeLessThan(3);
});

test.describe('詳細', () => {
  test('素材のない人物は中立表示で、絵も書き出しも出さない', async ({ page }) => {
    await page.goto('./#/entry/ext-014');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('水鬼鬼神長');
    await expect(page.locator('.vacant')).toContainText('まだありません');
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.locator('.export')).toHaveCount(0);
    await expect(page.locator('.facts')).toContainText('要追加照合');
    await expect(page.locator('.sources a').first()).toHaveAttribute('href', /^https:/);
  });

  test('作者の原画の人物は3コマの動きを選べ、書き出しは止めてある', async ({ page }) => {
    await page.goto('./#/entry/th06-04');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('紅美鈴');
    await expect(page.locator('.screen canvas')).toHaveCount(1);
    await page.getByRole('button', { name: '手を振る' }).click();
    await expect(page).toHaveURL(/m=custom/);
    await expect(page.getByText('プロジェクト所有者の自作')).toBeVisible();
    await expect(page.locator('.export button:enabled')).toHaveCount(0);
  });

  test('描き足した人物は3コマの動きを選べ、別の姿とPNGの書き出しも使える', async ({ page }) => {
    await page.goto('./#/entry/th01-03');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('SinGyoku');
    await expect(page.locator('.screen canvas')).toHaveCount(1);
    await page.getByRole('button', { name: '別の姿1' }).click();
    await expect(page).toHaveURL(/m=custom/);
    await expect(page.locator('.export').getByRole('button', { name: /PNG/ }).first()).toBeEnabled();
  });

  test('東方の人物は台帳の情報と絵が同じ画面に出て、JSとHTMLの書き出しだけ選べない', async ({ page }) => {
    await page.goto('./#/entry/th01-01?m=walk');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('博麗霊夢');
    await expect(page.locator('.facts').filter({ hasText: 'th01-01' })).toHaveCount(1);
    await expect(page.locator('.screen canvas')).toHaveCount(1);
    await expect(page.getByText('東方Project二次創作（CC0対象外）')).toBeVisible();
    await expect(page.locator('.export').getByRole('button', { name: /GIF/ }).first()).toBeEnabled();
    for (const name of ['JS', 'HTML']) await expect(page.locator('.export').getByRole('button', { name, exact: true })).toBeDisabled();
  });

  test('11種の動作を選べ、停止・シーク・コマ送りが同じ絵を返す', async ({ page }) => {
    await page.goto('./#/entry/original-tomori');
    const motions = page.locator('.motions .seg-btn');
    await expect(motions).toHaveCount(11);
    const seen = new Set<number>();
    for (let i = 0; i < 11; i++) {
      await motions.nth(i).click();
      await page.locator('.slider').fill('4');
      seen.add((await pixels(page)).hash);
    }
    expect(seen.size).toBe(11);
    const at4 = (await pixels(page)).hash;
    await page.getByRole('button', { name: '1フレーム進める' }).click();
    await expect(page.locator('.readout')).toHaveText('06 / 24');
    expect((await pixels(page)).hash).not.toBe(at4);
    await page.getByRole('button', { name: '1フレーム戻す' }).click();
    expect((await pixels(page)).hash).toBe(at4);
    await page.waitForTimeout(300);
    expect((await pixels(page)).hash).toBe(at4);
    await expect(page).toHaveURL(/m=custom:kindle&f=4/);
    await page.reload();
    await expect(page.locator('.readout')).toHaveText('05 / 24');
    expect((await pixels(page)).hash).toBe(at4);
  });

  test('向き・背景・拡大・速度・エフェクトを切り替えられる', async ({ page }) => {
    await page.goto('./#/entry/original-haruka?m=attack&f=5');
    const group = (name: string) => page.getByRole('group', { name, exact: true });
    const east = (await pixels(page)).hash;
    await group('向き').getByRole('button', { name: '左' }).click();
    expect((await pixels(page)).hash).not.toBe(east);
    await expect(group('向き').getByRole('button', { name: '正面' })).toBeDisabled();
    await group('背景').getByRole('button', { name: '明' }).click();
    await expect(page.locator('.screen')).toHaveAttribute('data-bg', 'light');
    for (const zoom of [1, 2, 3, 6]) {
      await group('拡大').getByRole('button', { name: `${zoom}x` }).click();
      const width = await page.locator('.viewer .sprite').evaluate((c) => c.getBoundingClientRect().width);
      expect(width % 96).toBe(0);
      expect(width).toBeLessThanOrEqual(96 * zoom);
    }
    const withFx = (await pixels(page)).hash;
    await page.getByLabel('エフェクト').uncheck();
    expect((await pixels(page)).hash).not.toBe(withFx);
    await group('速度').getByRole('button', { name: '0.25x' }).click();
    await page.reload();
    await expect(group('速度').getByRole('button', { name: '0.25x' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByLabel('エフェクト')).not.toBeChecked();
    await noSideScroll(page);
  });

  test('キーボードで再生とコマ送りができ、入力欄の操作は奪わない', async ({ page }) => {
    await page.goto('./#/entry/original-kaname?m=walk&f=0');
    await expect(page.locator('.readout')).toHaveText('01 / 8');
    await page.locator('h1').click();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.readout')).toHaveText('02 / 8');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('.readout')).toHaveText('08 / 8');
    await page.keyboard.press(' ');
    await expect(page.locator('.play')).toHaveText('停止');
    await page.keyboard.press(' ');
    await expect(page.locator('.play')).toHaveText('再生');
    await page.locator('.slider').fill('3');
    await page.locator('.slider').press('ArrowRight');
    await expect(page.locator('.readout')).toHaveText('05 / 8');
  });

  test('PNG・GIF・JSON・ZIPを保存でき、PNGを復号すると画面と同じ画素になる', async ({ page }) => {
    await page.goto('./#/entry/original-watage?m=fly&f=3');
    const panel = page.locator('.export');
    const save = async (name: string, nth = 0) => {
      const [download] = await Promise.all([page.waitForEvent('download'), panel.getByRole('button', { name, exact: true }).nth(nth).click()]);
      return { name: download.suggestedFilename(), data: readFileSync(await download.path()) };
    };
    await panel.getByRole('button', { name: '1x' }).click();
    const png = await save('PNG');
    expect(png.name).toBe('original-watage_fly_east_f3_1x.png');
    const decoded = decodePng(png.data);
    const shown = await page.locator('.viewer .sprite').evaluate((c: HTMLCanvasElement) => [...c.getContext('2d')!.getImageData(0, 0, 96, 96).data]);
    expect(Buffer.from(decoded.rgba).equals(Buffer.from(shown))).toBe(true);
    const gif = await save('GIF');
    expect(gif.data.subarray(0, 6).toString()).toBe('GIF89a');
    expect(await page.evaluate(async (b64) => {
      const image = new Image();
      image.src = `data:image/gif;base64,${b64}`;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }, gif.data.toString('base64'))).toEqual([96, 96]);
    expect(JSON.parse((await save('JSON')).data.toString()).motions.fly.frames).toBe(12);
    expect((await save('ZIP')).data.subarray(0, 2).toString()).toBe('PK');
    expect((await save('JS')).data.toString()).toContain('CC0-1.0');
    // シートも、ブラウザ自身の復号器で開く
    const sheet = await save('PNG', 1);
    const size = await page.evaluate(async (b64) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      return [bitmap.width, bitmap.height];
    }, sheet.data.toString('base64'));
    expect(size).toEqual([30 * 96, 11 * 96]);
  });
});

test('書き出したHTMLは、単体で開いて動く', async ({ page, context }) => {
  await page.goto('./#/entry/original-kaname?m=run&f=0');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.export').getByRole('button', { name: 'HTML', exact: true }).click()]);
  const alone = await context.newPage();
  await alone.setContent(readFileSync(await download.path(), 'utf8'));
  const first = await pixels(alone, 'canvas');
  expect(first.opaque).toBeGreaterThan(400);
  await expect.poll(async () => (await pixels(alone, 'canvas')).hash).not.toBe(first.hash);
});

test.describe('そのほかの画面', () => {
  test('モーション検証で、接地のずれ0と予約・割り込みを確かめられる', async ({ page }) => {
    await page.goto('./#/lab/original-tomori?m=walk');
    await expect(page.locator('.sheet-cell')).toHaveCount(8);
    await expect(page.locator('.panel', { hasText: '移動の検証' })).toContainText('接地中のずれ: 0px');
    await expect(page.locator('.lab table')).toContainText('footL');
    for (const name of ['前後のフレーム', '描画範囲']) await page.getByLabel(name).check();
    await page.locator('.sheet-cell').nth(5).click();
    await expect(page.locator('.readout')).toHaveText('06 / 8');
    const fsm = page.locator('.fsm');
    await fsm.getByRole('button', { name: '発動' }).click();
    await fsm.getByRole('button', { name: '歩く' }).click();
    await expect(fsm).toContainText('予約歩く');
    await expect(fsm).toContainText('移動 / 歩く', { timeout: 4000 });
    await page.getByLabel('キャラクター').selectOption('original-kokemaru');
    await expect(page).toHaveURL(/lab\/original-kokemaru/);
    await noSideScroll(page);
  });

  test('見くらべ・作品・権利の画面が開き、作品から図鑑へ絞り込める', async ({ page }) => {
    await page.goto('./#/compare');
    await expect(page.locator('.compare-card')).toHaveCount(13);
    await page.getByRole('button', { name: '60', exact: true }).click();
    await expect(page.locator('.compare-cell')).toHaveCount(60);
    await noSideScroll(page);
    await page.goto('./#/works');
    await expect(page.locator('.works tbody tr')).toHaveCount(64);
    await noSideScroll(page);
    await page.getByRole('link', { name: '東方紅魔郷' }).click();
    await expect(page.getByLabel('作品', { exact: true })).toHaveValue('th06');
    await page.goto('./#/about');
    await expect(page.locator('.prose')).toContainText('公式ロゴは使っていません');
    await expect(page.locator('.prose tbody tr')).toHaveCount(201);
  });

  test('英語に切り替わり、再読込しても保たれる', async ({ page }) => {
    await page.goto('./#/entry/original-tomori');
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tomori');
    await page.reload();
    await expect(page.getByRole('link', { name: 'Back to the index' })).toBeVisible();
  });

  test('未知のURLでも案内が出る', async ({ page }) => {
    for (const hash of ['#/entry/none', '#/nowhere', '#/constructor', '#/entry/%E0%A4%A']) {
      await page.goto(`./${hash}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('ページが見つかりません');
    }
  });

  test('計測パネルが開き、値が更新される', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('button', { name: '計測' }).click();
    const panel = page.locator('.debug');
    for (const label of ['render fps', 'sprite fps', 'visible', 'draw count', 'cache', 'build']) await expect(panel).toContainText(label);
    await expect(panel.locator('dd').nth(1)).toHaveText(/^1[12]\.\d$/, { timeout: 5000 });
  });
});

test.describe('箱庭', () => {
  const place = (page: Page) => page.locator('#garden-place');

  test('住人が動いて話し、できごとに残る', async ({ page }) => {
    await page.goto('./#/garden?s=5');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('箱庭');
    await expect(page.locator('.garden-people [data-id]')).toHaveCount(16);
    const before = (await pixels(page, '.garden-canvas')).hash;
    await expect.poll(async () => (await pixels(page, '.garden-canvas')).hash).not.toBe(before);
    await expect(page.locator('.garden-bubble').first()).toBeVisible({ timeout: 15000 });
    await expect(page.locator('.garden-log b').first()).toBeVisible();
    await noSideScroll(page);
  });

  test('場所を選ぶと、縁のある人物だけが住人になり、再読込でも残る', async ({ page }) => {
    await page.goto('./#/garden?s=5');
    await expect(place(page).locator('option')).toHaveCount(22);
    await place(page).selectOption('koumakan');
    await expect(page.locator('.garden-people [data-id]')).toHaveCount(9);
    await expect(page.locator('.garden-people')).toContainText('レミリア・スカーレット');
    await expect(page.getByRole('group', { name: '人数' })).toBeHidden();
    await page.reload();
    await expect(place(page)).toHaveValue('koumakan');
    // 住人の少ない場所には、お客さんが来る
    await place(page).selectOption('mayohiga');
    await expect(page.locator('.garden-people h3')).toHaveText('お客さん');
    await expect(page.locator('.garden-people [data-id]')).toHaveCount(7);
  });

  test('詳細から、その人物の住処へ行ける', async ({ page }) => {
    await page.goto('./#/entry/th08-08');
    await page.getByRole('link', { name: '箱庭で会う' }).click();
    await expect(place(page)).toHaveValue('eientei');
    await expect(page.locator('.garden-people [aria-pressed=true]')).toHaveText('藤原妹紅');
    await expect(page.locator('.garden-detail')).toContainText('縁のある場所: 永遠亭と迷いの竹林');
    await page.getByLabel('人物を呼ぶ').selectOption('th01-01');
    await expect(page.locator('.garden-detail h2')).toHaveText('博麗霊夢');
    await page.getByRole('link', { name: '図鑑で見る' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('博麗霊夢');
  });

  test('庭の人物を押して選べ、時間・人数・名前の表示を変えられる', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./#/garden?s=5');
    const noon = (await pixels(page, '.garden-canvas')).hash;
    await page.waitForTimeout(400);
    expect((await pixels(page, '.garden-canvas')).hash).toBe(noon);
    await page.getByRole('button', { name: '夜', exact: true }).click();
    await expect(page.locator('.garden-clock')).toHaveText('22:00');
    expect((await pixels(page, '.garden-canvas')).hash).not.toBe(noon);
    await page.getByRole('button', { name: '24', exact: true }).click();
    await expect(page.locator('.garden-people [data-id]')).toHaveCount(24);
    // 止まっている間に、名札の位置から本人の体を押す
    const name = await page.locator('.garden-tag:visible').first().evaluate((tag) => {
      const canvas = document.querySelector('.garden-canvas')!, a = tag.getBoundingClientRect(), b = canvas.getBoundingClientRect();
      canvas.dispatchEvent(new MouseEvent('click', { clientX: a.left + a.width / 2, clientY: a.top - 6, bubbles: true }));
      return b.width > 0 && tag.textContent;
    });
    expect(name).toBeTruthy();
    await expect(page.locator('.garden-people [aria-pressed=true]')).toHaveCount(1);
    await page.getByLabel('名前を出す').uncheck();
    await expect(page.locator('.garden-tag:visible')).toHaveCount(1);
  });
});

test.describe('動きを減らす設定', () => {
  test('最初から止まっていて、ボタンで動かせる', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    const still = (await pixels(page, '.stage canvas')).hash;
    await page.waitForTimeout(500);
    expect((await pixels(page, '.stage canvas')).hash).toBe(still);
    await page.getByRole('button', { name: 'すべて動かす' }).click();
    await expect.poll(async () => (await pixels(page, '.stage canvas')).hash).not.toBe(still);
  });
});
