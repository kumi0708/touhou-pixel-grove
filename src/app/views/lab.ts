import { plantedSlip, worldContacts } from '../../engine/analysis.ts';
import { Animator } from '../../engine/animator.ts';
import { cycleDistance, evaluate, resolveFrame, rootDistance } from '../../engine/motion.ts';
import { CELL, PIVOT_X, PIVOT_Y, type RenderInput } from '../../engine/types.ts';
import { orderMotions } from '../../export/exporter.ts';
import { engine, scheduler } from '../context.ts';
import { directionPicker, motionName, motionPicker, transport } from '../controls.ts';
import { checkbox, field, fitPixels, h, segmented, type View } from '../dom.ts';
import { pick, t } from '../i18n.ts';
import { bindKeys, Player } from '../player.ts';
import { href, replaceParams, type Route } from '../router.ts';
import { onSettings, settings, update } from '../settings.ts';
import { readDirection } from './entry.ts';

const INK = { pivot: '#f0b54a', ground: '#8ff5e8', near: '#ef8fae', far: '#7aa8ff', bounds: '#93bf55' };

const cellCanvas = (size = CELL) => h('canvas', { width: size, height: CELL });

/** 軸・接地点・オニオンスキンを重ねて見る主画面。 */
function inspector(player: Player) {
  const scale = 4;
  const canvas = h('canvas', { width: CELL * scale, height: CELL * scale, class: 'inspect', role: 'img', 'aria-label': t('navLab') });
  const ctx = canvas.getContext('2d')!;
  const ghost = cellCanvas();
  const ghostCtx = ghost.getContext('2d', { willReadFrequently: true })!;
  const show = { onion: false, pivot: true, contacts: true, bounds: false };
  const input = (frame: number): RenderInput => ({
    assetId: player.assetId, motion: player.animator.motion, frame, direction: player.direction, seed: 1, showFx: settings.showFx,
  });
  const draw = () => {
    const { clip, frame } = player.animator;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (show.onion) {
      for (const [offset, color] of [[-1, '#ef8fae'], [1, '#7aa8ff']] as const) {
        if (!clip.loop && (frame + offset < 0 || frame + offset >= clip.frames)) continue;
        engine.render(ghostCtx, { ...input(resolveFrame(clip, frame + offset)), showFx: false });
        ghostCtx.globalCompositeOperation = 'source-in';
        ghostCtx.fillStyle = color;
        ghostCtx.fillRect(0, 0, CELL, CELL);
        ghostCtx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.45;
        ctx.drawImage(ghost, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
      }
    }
    ctx.drawImage(player.canvas, 0, 0, canvas.width, canvas.height);
    if (show.bounds) {
      const b = engine.compose(input(frame)).bounds();
      if (b) {
        ctx.strokeStyle = INK.bounds;
        ctx.strokeRect(b.x0 * scale + 0.5, b.y0 * scale + 0.5, (b.x1 - b.x0 + 1) * scale - 1, (b.y1 - b.y0 + 1) * scale - 1);
      }
    }
    if (show.pivot) {
      ctx.fillStyle = INK.ground;
      ctx.fillRect(0, PIVOT_Y * scale, canvas.width, 2);
      ctx.fillStyle = INK.pivot;
      ctx.fillRect(PIVOT_X * scale - 8, PIVOT_Y * scale, 17, 2);
      ctx.fillRect(PIVOT_X * scale, PIVOT_Y * scale - 8, 2, 17);
    }
    if (show.contacts) {
      const contacts = engine.pack(player.assetId).contacts?.(evaluate(clip, frame)) ?? [];
      contacts.forEach((c) => {
        ctx.fillStyle = c.part === 'far' ? INK.far : INK.near;
        const x = player.direction === 'west' ? CELL - c.x : c.x;
        ctx.fillRect(x * scale - 6, c.y * scale + 3, 12, 4);
      });
    }
  };
  const toggle = (key: keyof typeof show) => checkbox(t(key), show[key], (v) => { show[key] = v; draw(); });
  return { el: canvas, draw, toggles: h('div', { class: 'checks' }, toggle('onion'), toggle('pivot'), toggle('contacts'), toggle('bounds')) };
}

/** 前進量どおりに動かし、足が触れた位置へ印を残す検証台。 */
function track(player: Player) {
  const W = 288;
  const canvas = h('canvas', { width: W, height: CELL, class: 'track', role: 'img', 'aria-label': t('track') });
  const ctx = canvas.getContext('2d')!;
  let moving = true;
  let elapsed = 0;
  const facts = h('p', { class: 'muted' });
  const draw = () => {
    const pack = engine.pack(player.assetId);
    const { motion, clip } = player.animator;
    const travels = Boolean(clip.rootMotion);
    const slip = plantedSlip(pack, motion);
    facts.textContent = travels ? `${t('stride')}: ${cycleDistance(clip)}px / ${t('slip')}: ${slip ?? '—'}px` : t('noTravel');
    const west = player.direction === 'west';
    const span = W - CELL;
    // 端に着いたら周回単位で出発点に戻す
    const lap = travels ? Math.max(1, Math.floor(span / cycleDistance(clip))) * clip.frames : clip.frames;
    const at = elapsed % lap;
    const root = moving ? rootDistance(clip, at) : 0;
    const place = (x: number) => (west ? W - x : x);
    ctx.clearRect(0, 0, W, CELL);
    ctx.fillStyle = '#35505a';
    ctx.fillRect(0, PIVOT_Y, W, 1);
    if (moving && travels) {
      for (let f = 0; f <= at; f++) {
        for (const c of worldContacts(pack, motion, f)) {
          ctx.fillStyle = c.part === 'far' ? INK.far : INK.near;
          ctx.fillRect(Math.round(place(c.x)) - 1, PIVOT_Y + 2, 3, 2);
        }
      }
    }
    const sprite = scratch.getContext('2d')!;
    engine.render(sprite, { assetId: player.assetId, motion, frame: elapsed, direction: player.direction, seed: 1, showFx: settings.showFx });
    const x = west ? W - root - CELL : root;
    ctx.drawImage(scratch, moving ? x : (W - CELL) / 2, 0);
  };
  const scratch = cellCanvas();
  const client = { element: canvas as Element, rate: 0, tick: (n: number) => { elapsed += n; draw(); } };
  const sync = () => { client.rate = settings.motion ? settings.speed : 0; scheduler.wake(); };
  const remove = scheduler.add(client);
  const off = onSettings(() => { sync(); draw(); });
  sync();
  return {
    reset: () => { elapsed = 0; draw(); },
    destroy: () => { remove(); off(); },
    el: h('section', { class: 'panel wide' }, h('h2', {}, t('track')),
      segmented(t('track'), [{ value: 'root', label: t('trackRoot') }, { value: 'in', label: t('trackIn') }], 'root', (v) => { moving = v === 'root'; draw(); }).el,
      h('div', { class: 'track-wrap' }, canvas), facts, h('p', { class: 'muted' }, t('trackNote'))),
  };
}

/** 状態機械を手で動かして、予約と割り込みを確かめる。 */
function machine(assetId: string) {
  const animator = new Animator(engine.pack(assetId).clips);
  const canvas = h('canvas', { width: CELL, height: CELL, class: 'sprite fsm-sprite', role: 'img', 'aria-label': t('fsm') });
  const ctx = canvas.getContext('2d')!;
  const state = h('output', {}), queue = h('output', {});
  const draw = () => {
    engine.render(ctx, { assetId, motion: animator.motion, frame: animator.frame, direction: 'east', seed: 1, showFx: settings.showFx });
    state.textContent = `${t(`state_${animator.state}`)} / ${motionName(assetId, animator.motion)}`;
    queue.textContent = animator.queued ? motionName(assetId, animator.queued) : t('none');
  };
  const client = { element: canvas as Element, rate: settings.motion ? 1 : 0, tick: (n: number) => { animator.advance(n); draw(); } };
  const remove = scheduler.add(client);
  const off = onSettings(() => { client.rate = settings.motion ? settings.speed : 0; scheduler.wake(); });
  draw();
  return {
    destroy: () => { remove(); off(); },
    el: h('section', { class: 'panel wide' }, h('h2', {}, t('fsm')), h('p', { class: 'muted' }, t('fsmNote')),
      h('div', { class: 'fsm' }, canvas,
        h('div', {}, h('dl', { class: 'facts' }, h('dt', {}, t('state')), h('dd', {}, state), h('dt', {}, t('queued')), h('dd', {}, queue)),
          h('div', { class: 'btn-row' }, orderMotions(Object.keys(engine.pack(assetId).clips)).map((m) =>
            h('button', { type: 'button', class: 'btn', onclick: () => { animator.request(m); draw(); } }, motionName(assetId, m))))))),
  };
}

export function labView(route: Route): View {
  const assetId = engine.has(route.id) ? route.id : engine.assetIds[0]!;
  const pack = engine.pack(assetId);
  const first = pack.clips[route.params.get('m') ?? ''] ? route.params.get('m')! : pack.clips.walk ? 'walk' : 'idle';
  const player = new Player(assetId, first, Number(route.params.get('f') ?? 0), readDirection(assetId, route.params.get('d')));
  const bar = transport(player);
  const view = inspector(player);
  const road = track(player);
  const fsm = machine(assetId);
  const events = h('div', {}), layers = h('ol', { class: 'layers' }), sheet = h('div', { class: 'sheet' });

  let lastFrame = -1;
  const refresh = () => {
    bar.refresh();
    view.draw();
    const { motion, frame } = player.animator;
    if (lastFrame === frame) return;
    lastFrame = frame;
    layers.replaceChildren(...engine.layers({ assetId, motion, frame, direction: player.direction, seed: 1, showFx: settings.showFx })
      .map((l) => h('li', {}, l.name)));
    for (const el of sheet.children) el.setAttribute('aria-current', String((el as HTMLElement).dataset.frame === String(frame)));
    for (const el of events.querySelectorAll('tr[data-frame]')) el.classList.toggle('now', (el as HTMLElement).dataset.frame === String(frame));
  };
  const rebuild = () => {
    const { motion, clip } = player.animator;
    const info = engine.describe(assetId, motion, player.direction);
    const list = Object.entries(info.events);
    events.replaceChildren(list.length === 0 ? h('p', { class: 'muted' }, t('noEvents')) : h('table', {},
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t('frame')), h('th', { scope: 'col' }, t('event')))),
      h('tbody', {}, list.map(([f, names]) => h('tr', { 'data-frame': f }, h('td', {}, String(Number(f) + 1)), h('td', {}, names.join(', ')))))));
    sheet.replaceChildren(...Array.from({ length: clip.frames }, (_, f) => {
      const canvas = cellCanvas();
      engine.render(canvas.getContext('2d')!, { assetId, motion, frame: f, direction: player.direction, seed: 1, showFx: settings.showFx });
      return h('button', { type: 'button', class: 'sheet-cell', 'data-frame': f, 'aria-label': `${t('frame')} ${f + 1}`, onclick: () => { player.setPlaying(false); player.seek(motion, f); } },
        canvas, h('span', {}, String(f + 1)));
    }));
    lastFrame = -1;
    road.reset();
    refresh();
  };
  player.onFrame = refresh;
  player.onPlayState = () => bar.refresh();
  player.draw();
  rebuild();
  const off = onSettings(rebuild);
  const unbind = bindKeys(player);
  const screen = h('div', { class: 'screen', 'data-bg': 'dark' }, view.el);
  const fit = fitPixels(view.el, screen, () => 4);
  const select = h('select', { 'aria-label': t('character'), onchange: () => { location.hash = href('lab', select.value, { m: player.animator.motion.startsWith('custom:') ? 'idle' : player.animator.motion }); } },
    engine.assetIds.map((id) => h('option', { value: id }, pick(engine.pack(id).name))));
  select.value = assetId;
  return {
    title: t('navLab'),
    destroy: () => { off(); unbind(); fit.destroy(); road.destroy(); fsm.destroy(); player.destroy(); },
    el: h('div', { class: 'lab' },
      h('header', { class: 'entry-head' }, h('h1', { tabindex: -1 }, t('navLab')), h('p', { class: 'muted' }, t('labLead'))),
      h('div', { class: 'viewer' }, screen, bar.el, view.toggles),
      h('div', { class: 'side' },
        h('section', { class: 'panel options' }, field(t('character'), select),
          motionPicker(assetId, first, (m) => { player.seek(m, 0); player.setPlaying(true); rebuild(); replaceParams({ m }); }).el,
          field(t('direction'), directionPicker(assetId, player.direction, (d) => { player.direction = d; player.draw(); rebuild(); replaceParams({ d: d === 'east' ? '' : d }); }).el),
          field(t('speed'), segmented(t('speed'), [0.25, 0.5, 1, 2].map((v) => ({ value: v, label: `${v}x` })), settings.speed, (speed) => update({ speed })).el),
          checkbox(t('fx'), settings.showFx, (showFx) => update({ showFx }))),
        h('section', { class: 'panel' }, h('h2', {}, t('eventsTitle')), events),
        h('section', { class: 'panel' }, h('h2', {}, t('layersTitle')), layers)),
      h('section', { class: 'panel wide' }, h('h2', {}, t('contactSheet')), sheet),
      road.el, fsm.el),
  };
}
