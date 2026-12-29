/* global window, document, requestAnimationFrame, MutationObserver -- page.evaluate の中はブラウザで動く */
// 実ブラウザでの性能測定。先に npm run build が必要。
//   node tools/measure-performance.mjs               … 約1分（可視数・操作中fps・検索100回・キャッシュ上限・タブ非表示）
//   node tools/measure-performance.mjs --minutes 30  … 連続再生（メモリと再生速度の推移）
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus, release, totalmem } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from '@playwright/test';

const root = fileURLToPath(new URL('../', import.meta.url));
const option = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? null : process.argv[i + 1]; };
const minutes = Number(option('minutes') ?? 0);
const port = minutes ? 4198 : 4199;
const url = `http://localhost:${port}/touhou-pixel-grove/`;
const server = spawn(process.execPath, [`${root}node_modules/vite/bin/vite.js`, 'preview', '--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 50; i++) { try { if ((await fetch(url)).ok) break; } catch { /* 起動待ち */ } await wait(100); }

const executablePath = process.env.PW_CHROMIUM_PATH;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const environment = {
  measuredAt: new Date().toISOString(), cpu: cpus()[0].model, cores: cpus().length, memoryGiB: Math.round(totalmem() / 2 ** 30),
  os: `${process.platform} ${release()}`, browser: `Chromium ${browser.version()}（ヘッドレス、Playwright）`,
};
const stats = (page) => page.evaluate(() => window.__grove.stats());
const round = (n, d = 1) => Number(n.toFixed(d));

/** rAF の間隔を記録しながら act を実行する。 */
async function record(page, ms, act) {
  await page.evaluate(() => {
    const log = (window.__raf = { on: true, gaps: [] });
    let last = performance.now();
    const loop = (t) => { log.gaps.push(t - last); last = t; if (log.on) requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
  const before = await stats(page), started = Date.now();
  if (act) while (Date.now() - started < ms) await act(); else await wait(ms);
  const seconds = (Date.now() - started) / 1000;
  const after = await stats(page);
  const gaps = (await page.evaluate(() => { window.__raf.on = false; return window.__raf.gaps; })).slice(1).sort((a, b) => a - b);
  return {
    seconds: round(seconds), visible: after.visible, renderFps: round(1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)),
    spriteFps: round((after.ticks - before.ticks) / seconds / after.visible), gapP95Ms: round(gaps[Math.floor(gaps.length * 0.95)]),
    gapMaxMs: round(gaps.at(-1)), over33ms: gaps.filter((g) => g > 33.4).length, samples: gaps.length,
  };
}

async function main() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const out = { environment, scenarios: {} };
  await page.goto(`${url}#/compare?m=walk&n=60`);
  await wait(1500);
  for (const n of [13, 20, 60, 120]) {
    await page.getByRole('button', { name: String(n), exact: true }).click();
    await wait(1200);
    out.scenarios[`再生のみ ${n}体`] = await record(page, 3000);
  }
  await page.getByRole('button', { name: '60', exact: true }).click();
  await wait(500);
  const motions = ['待機', '走る', '跳ぶ', '飛ぶ', '攻撃', '発動', '歩く'];
  let i = 0;
  out.scenarios['60体を再生しながら動作を切り替え続ける'] = await record(page, 6000, async () => {
    await page.getByRole('button', { name: motions[i++ % motions.length], exact: true }).click();
    await wait(300);
  });

  // キャッシュ上限: 120体（左右混在）で全動作を一巡し、FXを切ってもう一巡する
  const tour = async () => {
    for (const m of ['待機', '歩く', '走る', '跳ぶ', '飛ぶ', '攻撃', '発動', '被弾', '勝利', 'あいさつ']) {
      await page.getByRole('button', { name: m, exact: true }).click();
      await wait(700); // 開始位置がずれているので、全体で全フレームを覆う
    }
  };
  await page.getByRole('button', { name: '120', exact: true }).click();
  await tour();
  await page.goto(`${url}#/entry/original-tomori`);
  await page.getByLabel('エフェクト').uncheck();
  await page.goto(`${url}#/compare?n=120`);
  await tour();
  const cache = await stats(page);
  out.cache = { MiB: round(cache.cacheBytes / 2 ** 20), limitMiB: 64, evictions: cache.evictions, hitRate: round((100 * cache.cacheHits) / (cache.cacheHits + cache.cacheMisses), 2) };

  // タブを隠した状態（document.hidden を差し替えた模擬）
  const hide = (v) => page.evaluate((hidden) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    document.dispatchEvent(new Event('visibilitychange'));
  }, v);
  await hide(true);
  await wait(200);
  const a = await stats(page);
  await wait(1500);
  const b = await stats(page);
  await hide(false);
  await wait(500);
  out.hiddenTab = { ticksWhileHidden: b.ticks - a.ticks, schedulerStopped: !b.running, resumed: (await stats(page)).ticks > b.ticks, method: 'document.hidden を差し替えた模擬' };

  // 検索100回: 入力から件数表示の更新まで（入力待ち120msを含む）
  await page.goto(`${url}#/`);
  await page.locator('.card').first().waitFor();
  const search = await page.evaluate(async () => {
    const input = document.querySelector('#q'), count = document.querySelector('.result-count');
    const words = ['れい', '東方', 'ミア', '紅魔郷', '', 'さとり', 'zzz', 'アリス', '妖', 'きり'];
    const times = [];
    for (let k = 0; k < 100; k++) {
      input.value = words[k % words.length];
      const t = performance.now();
      const done = new Promise((r) => { const o = new MutationObserver(() => { o.disconnect(); r(); }); o.observe(count, { childList: true, characterData: true, subtree: true }); });
      input.dispatchEvent(new Event('input'));
      await done;
      times.push(performance.now() - t - 120);
    }
    times.sort((x, y) => x - y);
    return { times, nodes: document.querySelectorAll('*').length };
  });
  out.search = { runs: 100, medianMs: round(search.times[50]), p95Ms: round(search.times[95]), maxMs: round(search.times[99]), note: '入力待ち(120ms)を除く', domNodesAfter: search.nodes };

  // スマホ相当: 画面幅の再現とCPU 4倍減速。実機ではない
  const phone = await browser.newPage({ ...devices['Pixel 7'] });
  const cdp = await phone.context().newCDPSession(phone);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await phone.goto(`${url}#/compare?m=walk&n=20`);
  await wait(1500);
  await phone.locator('.compare-cell').first().scrollIntoViewIfNeeded();
  out.scenarios['スマホ相当（Pixel 7の画面・CPU 4倍減速）20体'] = await record(phone, 4000);
  out.notMeasured = ['スマートフォンとWindowsの実機', 'GPU合成を使う通常表示のブラウザ', 'Safari実機'];
  return out;
}

async function endurance() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  await page.goto(`${url}#/compare?m=walk&n=60`);
  await wait(3000);
  const samples = [];
  const started = Date.now();
  const first = await stats(page);
  for (let m = 0; m <= minutes; m++) {
    await cdp.send('HeapProfiler.collectGarbage');
    const metric = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    const s = await stats(page);
    samples.push({ minute: round((Date.now() - started) / 60000, 2), heapMiB: round(metric.JSHeapUsedSize / 2 ** 20, 2), domNodes: metric.Nodes, cacheMiB: round(s.cacheBytes / 2 ** 20, 2), renderFps: round(s.renderFps), spriteFps: round(s.spriteFps), drawCount: s.drawCount });
    if (m < minutes) await wait(started + (m + 1) * 60000 - Date.now());
  }
  const seconds = (Date.now() - started) / 1000;
  const last = await stats(page);
  return { environment, minutes: round(seconds / 60, 2), visible: last.visible, averageSpriteFps: round((last.ticks - first.ticks) / seconds / last.visible, 3), samples };
}

try {
  const result = minutes ? await endurance() : await main();
  mkdirSync(`${root}docs/qa`, { recursive: true });
  const file = `docs/qa/${minutes ? 'endurance' : 'performance'}.json`;
  writeFileSync(root + file, `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify(result, null, 1));
  console.log(`${file} に保存しました`);
} finally {
  await browser.close();
  server.kill();
}
