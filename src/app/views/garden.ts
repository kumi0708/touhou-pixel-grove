import { CHARACTERS, findCharacter } from '../../catalog/catalog.ts';
import { CELL, PIVOT_X, PIVOT_Y } from '../../engine/types.ts';
import { homeOf, MAPS } from '../../garden/maps.ts';
import { AIRS, flames, ground, icons, lights, props, type Light, type Picture } from '../../garden/scenery.ts';
import { Garden, pickCast, type GardenEvent, type Resident } from '../../garden/sim.ts';
import { HEIGHT, WIDTH, worldOf, type ActId, type Need, type World } from '../../garden/world.ts';
import { engine, motionsComplete, scheduler } from '../context.ts';
import { checkbox, field, h, segmented, type View } from '../dom.ts';
import { pick, t } from '../i18n.ts';
import { href, replaceParams, type Route } from '../router.ts';
import { onSettings, settings } from '../settings.ts';

/** 絵のある人物だけが住める */
const DWELLERS = CHARACTERS.filter((c) => c.assetId && engine.has(c.assetId));
const ALL = DWELLERS.map((c) => c.id);
const assetOf = (id: string): string => findCharacter(id)!.assetId!;
/** 歩く動作を持つ人物は、顔ぶれを替えても残す */
const STARS = ALL.filter((id) => motionsComplete(assetOf(id)));
const COUNTS = [8, 16, 24];
const TIMES = { '': null, morning: 7, noon: 12, evening: 17.5, night: 22 } as const;
type Time = keyof typeof TIMES;
const NEEDS: readonly Need[] = ['food', 'rest', 'social', 'fun'];
const titleOf = ({ name }: { name: readonly [string, string] }) => ({ ja: name[0], en: name[1] });
const nameOf = (id: string): string => pick(engine.pack(assetOf(id)).name);

/** 時刻ごとの光の色（乗算）と、明かりの強さ */
const SKY: readonly (readonly [hour: number, r: number, g: number, b: number, lamp: number])[] = [
  [0, 88, 98, 164, 1], [4.5, 88, 98, 164, 1], [6.5, 255, 222, 206, 0.2], [8.5, 255, 255, 255, 0], [15.5, 255, 255, 255, 0], [17.5, 255, 202, 158, 0.35], [19.5, 112, 112, 172, 1], [24, 88, 98, 164, 1],
];
function sky(hour: number): [number, number, number, number] {
  const i = Math.max(1, SKY.findIndex((s) => s[0] > hour)), a = SKY[i - 1]!, b = SKY[i]!, k = (hour - a[0]) / (b[0] - a[0]);
  return [1, 2, 3, 4].map((n) => a[n]! + (b[n]! - a[n]!) * k) as [number, number, number, number];
}

function bake(p: Picture): HTMLCanvasElement {
  const canvas = h('canvas', { width: p.width, height: p.height });
  canvas.getContext('2d')!.putImageData(new ImageData(p.rgba, p.width, p.height), 0, 0);
  return canvas;
}
/** 明かり。粒の大きさに合わせた、粗い丸いぼかし */
function halo({ r, color }: Light): HTMLCanvasElement {
  const w = Math.ceil((r * 2) / 3), k = Math.ceil(w * 0.72), canvas = h('canvas', { width: w, height: k }), ctx = canvas.getContext('2d')!;
  ctx.scale(1, k / w);
  const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  for (const [stop, alpha] of [[0, 0.42], [0.35, 0.24], [0.7, 0.08], [1, 0]] as const) g.addColorStop(stop, `rgba(${color},${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, w);
  return canvas;
}
type Scene = { ground: HTMLCanvasElement; props: { image: HTMLCanvasElement; x: number; y: number }[]; fires: { x: number; y: number }[]; lights: (Light & { image: HTMLCanvasElement })[] };
/** 景色は場所ごとに一度だけ作り、画面を開き直しても使い回す */
const scenes = new Map<string, Scene>(), images = new Map<Picture, HTMLCanvasElement>();
let small: { flames: HTMLCanvasElement[]; icons: Map<string, HTMLCanvasElement> } | null = null;
const loadSmall = () => (small ??= { flames: flames().map(bake), icons: new Map([...icons()].map(([id, p]) => [id, bake(p)])) });
function sceneOf(world: World): Scene {
  let scene = scenes.get(world.id);
  if (!scene) {
    const things = props(world).map(({ kind, picture, x, y }) => {
      let image = images.get(picture);
      if (!image) images.set(picture, image = bake(picture));
      return { kind, image, x, y };
    });
    scenes.set(world.id, scene = { ground: bake(ground(world)), props: things, fires: world.props.filter((p) => p.kind === 'fire'), lights: lights(world).map((l) => ({ ...l, image: halo(l) })) });
  }
  return scene;
}
/** 住人がこれより少ない場所には、お客さんを呼ぶ */
const LIVELY = 7;

const HOP = [0, -3, -6, -6, -3, 0];

export function gardenView(route: Route): View {
  const wanted = ALL.includes(route.id) ? route.id : '';
  const asked = route.params.get('p'), start = MAPS.find((m) => m.id === asked)?.id ?? (wanted ? homeOf(wanted) : undefined) ?? 'common';
  let world = worldOf(start), scene = sceneOf(world);
  let count = COUNTS.find((n) => n === Number(route.params.get('n'))) ?? 16;
  let seed = Number.parseInt(route.params.get('s') ?? '', 10) || (Date.now() % 9973) + 1;
  let time: Time = (Object.keys(TIMES) as Time[]).find((k) => k === route.params.get('t')) ?? '';
  let showNames = true, garden!: Garden, selected = '', logged: GardenEvent | undefined;
  const art = loadSmall();

  const canvas = h('canvas', { width: WIDTH, height: HEIGHT, class: 'garden-canvas', role: 'img', 'aria-label': '' });
  const ctx = canvas.getContext('2d')!;
  const overlay = h('div', { class: 'garden-overlay', 'aria-hidden': 'true' });
  const yard = h('div', { class: 'garden-field' }, canvas, overlay);
  const frame = h('div', { class: 'garden-frame', tabindex: 0, role: 'region', 'aria-label': t('navGarden') }, yard);
  const clock = h('p', { class: 'garden-clock' });
  const people = h('section', { class: 'garden-people' });
  const detail = h('section', { class: 'garden-detail', 'aria-live': 'off' });
  const log = h('ol', { class: 'garden-log' });
  const tags = new Map<string, HTMLElement>(), chips = new Map<string, HTMLButtonElement>();
  const bubbles = new Map<object, { el: HTMLElement; at: number }>();
  // 人物の1コマを、透過のまま重ねるための作業面
  const cell = h('canvas', { width: CELL, height: CELL }), cellCtx = cell.getContext('2d')!;

  const doing = (r: Resident): string => {
    if (r.talk) return t('act_talk', { name: nameOf((r.talk.a === r ? r.talk.b : r.talk.a).id) });
    if (r.act === 'visit' && r.target) return t('act_visit', { name: nameOf(r.target.id) });
    return r.moving && r.act !== 'stroll' ? t('goingTo', { act: t(`act_${r.act}`) }) : t(`act_${r.act}`);
  };

  const sprite = (r: Resident): { motion: string; frame: number; lift: number } => {
    const id = assetOf(r.id), full = motionsComplete(id), { tick } = garden;
    const since = tick - r.since;
    if (r.moving) return full ? { motion: 'walk', frame: since, lift: 0 } : { motion: 'idle', frame: 0, lift: HOP[since % HOP.length]! };
    const talk = r.talk;
    if (talk) {
      const speaking = talk.lines[talk.at]!.who === r, motion = full ? 'emote' : 'custom:wave', at = tick - talk.since;
      if (speaking && talk.at % 2 === 0 && engine.pack(id).clips[motion] && at < engine.clip(id, motion).frames) return { motion, frame: at, lift: 0 };
      return { motion: 'idle', frame: tick, lift: speaking && at < 6 ? HOP[at]! : 0 };
    }
    if (r.act === 'play') {
      const beat = since % 48;
      return full && beat < engine.clip(id, 'jump').frames ? { motion: 'jump', frame: beat, lift: 0 } : { motion: 'idle', frame: tick, lift: !full && beat < 12 ? HOP[beat % 6]! : 0 };
    }
    return { motion: 'idle', frame: tick + r.x, lift: 0 };
  };

  const drawResident = (r: Resident) => {
    const x = Math.round(r.x), y = Math.round(r.y), { motion, frame: f, lift } = sprite(r);
    ctx.fillStyle = 'rgba(24,40,30,.28)';
    ctx.fillRect(x - 18, y - 3, 36, 6);
    ctx.fillRect(x - 24, y, 48, 3);
    if (r.id === selected) {
      ctx.fillStyle = '#ffd24c';
      for (const [u, v, w] of [[-27, 0, 3], [24, 0, 3], [-24, 3, 9], [15, 3, 9], [-15, 6, 30]] as const) ctx.fillRect(x + u, y + v, w, 3);
    }
    engine.render(cellCtx, { assetId: assetOf(r.id), motion, frame: Math.floor(f), direction: r.facing, seed: 1, showFx: false });
    ctx.drawImage(cell, x - PIVOT_X, y - PIVOT_Y + lift);
    const item = !r.moving && !r.talk ? art.icons.get(r.act) : undefined;
    if (item) {
      const s = r.facing === 'east' ? 1 : -1, bob = garden.tick % 24 < 12 ? 0 : -3;
      ctx.save();
      ctx.translate(x + s * 18, y - (r.act === 'fish' ? 36 : 21) + bob);
      ctx.scale(s, 1);
      ctx.drawImage(item, 0, -item.height / 2 + (r.act === 'fish' ? 12 : 0));
      ctx.restore();
    }
  };

  const drawAir = (lamp: number) => {
    const { tick } = garden, { spec, water } = world, { colors, rise } = AIRS[spec.air], near = spec.id === 'common';
    if (lamp < 0.6 || spec.tint || !water) {
      // その場所らしい、漂うもの。共通の庭では桜の花びらだけが木のまわりに散る
      for (let i = 0; i < (near ? 16 : 26); i++) {
        const life = 150 + (i % 5) * 20, at = (tick + i * 37) % life, k = at / life, sway = Math.sin(at / 9 + i) * 8;
        const x = near ? 770 + ((i * 53) % 150) - k * 90 : 60 + ((i * 277) % 1080) - k * 70, y = near ? 236 + k * 160 : 150 + ((i * 149) % 330) + (rise ? 60 - k * 130 : k * 130);
        ctx.globalAlpha = Math.min(1, 4 * k, 4 * (1 - k));
        ctx.fillStyle = colors[i % 3 ? 0 : 1];
        ctx.fillRect(Math.round((x + sway) / 3) * 3, Math.round(y / 3) * 3, 3, 3);
      }
      ctx.globalAlpha = 1;
    } else {
      // 水辺の蛍
      for (let i = 0; i < 12; i++) {
        const glow = Math.sin(tick / 11 + i * 1.7);
        if (glow < 0) continue;
        ctx.fillStyle = `rgba(214,255,140,${(glow * 0.9).toFixed(2)})`;
        ctx.fillRect(Math.round((water.x - water.rx + ((i * 97) % (water.rx * 2)) + Math.sin(tick / 31 + i) * 24) / 3) * 3, Math.round((water.y - water.ry - 24 + ((i * 41) % (water.ry * 2)) + Math.cos(tick / 27 + i * 2) * 14) / 3) * 3, 3, 3);
      }
    }
  };

  // 夜の色を箱庭の外へ広げないための型紙
  const shape = h('canvas', { width: WIDTH, height: HEIGHT }), shapeCtx = shape.getContext('2d')!;

  const draw = () => {
    const { tick, hour } = garden;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.drawImage(scene.ground, 0, 0);
    const flame = art.flames[Math.floor(tick / 2) % art.flames.length]!;
    const things = [
      ...scene.props.map((p) => ({ y: p.y, draw: () => ctx.drawImage(p.image, p.x, p.y - p.image.height) })),
      ...scene.fires.map((p) => ({ y: p.y + 1, draw: () => ctx.drawImage(flame, p.x - 15, p.y - 39) })),
      ...garden.residents.filter((r) => !garden.hidden(r)).map((r) => ({ y: r.y, draw: () => drawResident(r) })),
    ].sort((a, b) => a.y - b.y);
    for (const thing of things) thing.draw();
    const [r, g, b, lamp] = world.spec.tint ?? sky(hour);
    ctx.save();
    if (r < 254 || g < 254 || b < 254) {
      shapeCtx.clearRect(0, 0, WIDTH, HEIGHT);
      shapeCtx.drawImage(canvas, 0, 0);
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(shape, 0, 0);
    }
    if (lamp > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = lamp;
      for (const { x, y, r: size, image, flicker } of scene.lights) {
        const w = size * 2 + (flicker ? ((tick >> 1) % 3) * 4 : 0), k = w * 0.72;
        ctx.drawImage(image, x - w / 2, y - k / 2, w, k);
      }
    }
    ctx.restore();
    drawAir(lamp);
  };
  const place = (el: HTMLElement, x: number, y: number) => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; };

  const label = () => {
    for (const r of garden.residents) {
      const tag = tags.get(r.id)!;
      tag.hidden = garden.hidden(r) || (!showNames && r.id !== selected);
      if (!tag.hidden) place(tag, r.x, r.y + 5);
      tag.classList.toggle('on', r.id === selected);
    }
    const live = new Set<object>();
    for (const talk of garden.talks) {
      live.add(talk);
      let bubble = bubbles.get(talk);
      const line = talk.lines[talk.at]!;
      if (!bubble) { bubble = { el: h('div', { class: 'garden-bubble' }), at: -1 }; bubbles.set(talk, bubble); overlay.append(bubble.el); }
      if (bubble.at === talk.at) continue;
      bubble.at = talk.at;
      bubble.el.textContent = pick({ ja: line.text[0], en: line.text[1] });
      // 端の人物の吹き出しは箱庭の中に収め、しっぽだけを人物に合わせる
      const half = bubble.el.offsetWidth / 2, x = Math.max(half + 6, Math.min(WIDTH - half - 6, line.who.x));
      bubble.el.style.setProperty('--tail', `${Math.round(line.who.x - x)}px`);
      place(bubble.el, x, line.who.y - 80);
    }
    for (const [talk, bubble] of bubbles) if (!live.has(talk)) { bubble.el.remove(); bubbles.delete(talk); }
  };

  const describe = () => {
    const { hour } = garden, minutes = Math.floor((hour % 1) * 6) * 10;
    clock.textContent = `${Math.floor(hour)}:${String(minutes).padStart(2, '0')}`;
    const r = garden.find(selected);
    if (!r) { detail.replaceChildren(h('p', { class: 'muted' }, t('gardenPick'))); return; }
    const friends = [...r.friends].sort((a, b) => b[1] - a[1]).slice(0, 3).filter(([id]) => garden.find(id));
    const link = detail.querySelector<HTMLAnchorElement>('a');
    if (link?.dataset.id !== r.id) {
      detail.replaceChildren(h('h2', {}, nameOf(r.id)), h('p', { class: 'garden-doing' }), h('dl', { class: 'garden-needs' }, NEEDS.flatMap((n) => [h('dt', {}, t(`need_${n}`)), h('dd', {}, h('meter', { min: 0, max: 1, value: 0, 'aria-label': t(`need_${n}`) }))])),
        h('p', { class: 'garden-friends muted' }), h('p', { class: 'garden-home muted' }), h('a', { class: 'btn', href: href('entry', r.id), 'data-id': r.id }, t('gardenEntry')));
    }
    detail.querySelector('.garden-doing')!.textContent = doing(r);
    detail.querySelectorAll('meter').forEach((m, i) => { m.value = r.needs[NEEDS[i]!]; });
    detail.querySelector('.garden-friends')!.textContent = friends.length ? t('gardenFriends', { names: friends.map(([id]) => nameOf(id)).join(settings.lang === 'ja' ? '、' : ', ') }) : t('gardenNoFriends');
    const home = MAPS.find((m) => m.id === homeOf(r.id));
    detail.querySelector('.garden-home')!.textContent = home ? t('gardenHome', { name: pick(titleOf(home)) }) : '';
  };

  const entryOf = (e: GardenEvent): HTMLElement => {
    const at = garden.fixedHour === null && h('time', {}, `${Math.floor(e.hour)}:${String(Math.floor((e.hour % 1) * 6) * 10).padStart(2, '0')}`);
    return e.kind === 'line'
      ? h('li', {}, at, h('b', {}, nameOf(e.who)), h('span', {}, settings.lang === 'ja' ? `「${e.text[0]}」` : `“${e.text[1]}”`))
      : h('li', { class: 'muted' }, at, h('b', {}, nameOf(e.who)), h('span', {}, t(`act_${e.act as Exclude<ActId, 'visit'>}`)));
  };
  const record = () => {
    const { events } = garden;
    if (logged === events.at(-1)) return;
    const fresh = events.slice(logged ? events.indexOf(logged) + 1 : 0).slice(-10);
    logged = events.at(-1);
    log.prepend(...fresh.reverse().map(entryOf));
    while (log.childElementCount > 10) log.lastElementChild!.remove();
  };

  const choose = (id: string, reveal = false) => {
    selected = id;
    for (const [key, chip] of chips) chip.setAttribute('aria-pressed', String(key === id));
    const r = garden.find(id);
    if (r && reveal) frame.scrollTo({ left: r.x - frame.clientWidth / 2 });
    draw(); label(); describe();
  };

  /** その場所に縁のある人。共通の庭では全員を住人として扱う */
  const belongs = (id: string) => world.id === 'common' || homeOf(id) === world.id;
  const roster = () => {
    overlay.replaceChildren();
    tags.clear(); chips.clear(); bubbles.clear();
    for (const r of garden.residents) {
      const tag = h('span', { class: 'garden-tag' }, nameOf(r.id));
      tags.set(r.id, tag);
      overlay.append(tag);
      chips.set(r.id, h('button', { type: 'button', class: 'seg-btn', 'data-id': r.id, 'aria-pressed': String(r.id === selected), onclick: () => choose(r.id, true) }, nameOf(r.id)));
    }
    const guests = garden.residents.filter((r) => !belongs(r.id));
    people.replaceChildren(h('h2', {}, t('gardenPeople')), h('div', { class: 'garden-chips' }, garden.residents.filter((r) => belongs(r.id)).map((r) => chips.get(r.id)!)));
    if (guests.length) people.append(h('h3', {}, t('gardenGuests')), h('div', { class: 'garden-chips' }, guests.map((r) => chips.get(r.id)!)));
    label(); describe();
  };

  const settle = () => {
    const local = ALL.filter((id) => homeOf(id) === world.id), common = world.id === 'common';
    const core = common ? STARS : local, must = wanted && !core.includes(wanted) ? [wanted, ...core.slice(0, common ? count - 1 : undefined)] : core;
    garden = new Garden(world, pickCast(ALL, must, common ? count : Math.max(LIVELY, must.length), seed), seed, 7);
    garden.fixedHour = TIMES[time];
    // 開いた瞬間から、それぞれが何かをしている状態にする
    for (let i = 0; i < 240; i++) garden.step();
    logged = undefined;
    log.replaceChildren();
    if (!garden.find(selected)) selected = garden.find(wanted) ? wanted : '';
    crowd.hidden = !common;
    shuffle.hidden = !common && local.length >= LIVELY;
    shuffle.textContent = t(common ? 'gardenShuffle' : 'gardenOthers');
    canvas.setAttribute('aria-label', t('gardenAlt', { name: pick(titleOf(world)) }));
    draw(); roster(); record();
  };
  const places = h('select', { id: 'garden-place', 'aria-label': t('gardenPlace'), onchange: () => {
    world = worldOf(places.value);
    scene = sceneOf(world);
    replaceParams({ p: places.value });
    settle();
    frame.scrollLeft = (WIDTH - frame.clientWidth) / 2;
  } }, MAPS.map((m) => h('option', { value: m.id }, pick(titleOf(m)))));
  places.value = world.id;
  const crowd = field(t('gardenCount'), segmented(t('gardenCount'), COUNTS.map((n) => ({ value: n, label: String(n) })), count, (n) => { count = n; replaceParams({ n: n === 16 ? '' : String(n) }); settle(); }).el);
  const shuffle = h('button', { type: 'button', class: 'btn', onclick: () => { seed = (seed * 31 + 17) % 99991 + 1; replaceParams({ s: String(seed) }); settle(); } });

  const invite = h('select', { 'aria-label': t('gardenInvite'), onchange: () => {
    const id = invite.value;
    invite.value = '';
    if (!id) return;
    if (!garden.find(id)) {
      // 混みすぎないよう、上限に達していたら、あとから来た人に1人帰ってもらう。住処の住人と8人は残す
      const stays = (r: Resident) => r.id === selected || (world.id === 'common' ? STARS.includes(r.id) : belongs(r.id));
      const leaving = [...garden.residents].reverse().find((r) => !stays(r)) ?? garden.residents.at(-1)!;
      if (garden.residents.length >= (world.id === 'common' ? count : COUNTS.at(-1)!)) garden.remove(leaving.id);
      garden.add(id);
      roster();
    }
    choose(id, true);
  } }, h('option', { value: '' }, t('gardenInviteHint')), DWELLERS.map((c) => h('option', { value: c.id }, nameOf(c.id))));

  canvas.addEventListener('click', (e) => {
    const box = canvas.getBoundingClientRect(), x = ((e.clientX - box.left) * WIDTH) / box.width, y = ((e.clientY - box.top) * HEIGHT) / box.height;
    // 重なっているときは、手前の人を選ぶ
    const hit = garden.residents.filter((r) => !garden.hidden(r) && Math.abs(r.x - x) < 30 && y < r.y + 10 && y > r.y - 78).sort((a, b) => b.y - a.y)[0];
    choose(hit?.id ?? '');
  });

  settle();
  const client = {
    element: canvas as Element, rate: settings.motion ? 1 : 0,
    tick: (steps: number) => {
      for (let i = 0; i < steps; i++) garden.step();
      draw(); label(); record();
      if (garden.tick % 6 < steps) describe();
    },
  };
  const remove = scheduler.add(client);
  const off = onSettings(() => { client.rate = settings.motion ? 1 : 0; scheduler.wake(); });
  const opening = requestAnimationFrame(() => {
    frame.scrollLeft = ((garden.find(selected)?.x ?? WIDTH / 2) - frame.clientWidth / 2);
    // 文字の幅は、画面に入ってから決まる
    for (const b of bubbles.values()) b.at = -1;
    label();
  });

  return {
    title: t('navGarden'),
    destroy: () => { cancelAnimationFrame(opening); remove(); off(); },
    el: h('div', { class: 'page garden' },
      h('header', { class: 'entry-head' }, h('h1', { tabindex: -1 }, t('navGarden')), h('p', { class: 'muted' }, t('gardenLead'))),
      h('div', { class: 'garden-controls' },
        field(t('gardenPlace'), places),
        field(t('gardenTime'), segmented<Time>(t('gardenTime'), (Object.keys(TIMES) as Time[]).map((k) => ({ value: k, label: t(k ? `time_${k}` : 'time_auto') })), time, (k) => { time = k; garden.fixedHour = TIMES[k]; replaceParams({ t: k }); draw(); describe(); }).el),
        crowd, shuffle,
        invite, checkbox(t('gardenNames'), showNames, (v) => { showNames = v; label(); })),
      h('div', { class: 'garden-stage' }, frame, clock),
      h('p', { class: 'garden-scroll muted' }, t('gardenScroll')),
      h('div', { class: 'garden-side' }, people, detail, h('section', {}, h('h2', {}, t('gardenLog')), log))),
  };
}
