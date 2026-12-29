import { characterOfAsset, findCharacter, findWork, type CatalogCharacter } from '../../catalog/catalog.ts';
import type { Direction } from '../../engine/types.ts';
import { engine, gate } from '../context.ts';
import { directionPicker, motionPicker, transport } from '../controls.ts';
import { checkbox, externalLink, field, fitPixels, h, segmented, type View } from '../dom.ts';
import { exportPanel } from '../export-panel.ts';
import { pick, t, type Key } from '../i18n.ts';
import { bindKeys, Player } from '../player.ts';
import { href, replaceParams, type Route } from '../router.ts';
import { settings, update, type Background } from '../settings.ts';

export const backLink = () => h('a', { class: 'back', href: '#/' }, `← ${t('back')}`);

export function notFoundView(): View {
  return { title: t('notFound'), el: h('div', { class: 'page' }, h('h1', { tabindex: -1 }, t('notFound')), h('p', {}, t('notFoundHint')), backLink()) };
}

/** URLの向き指定を、素材が対応している向きに丸める。 */
export function readDirection(assetId: string, value: string | null): Direction {
  const d = (['east', 'west', 'front', 'back'] as const).find((x) => x === value) ?? 'east';
  return engine.supports(assetId, d) ? d : 'east';
}

const row = (label: string, ...value: (Node | string)[]) => [h('dt', {}, label), h('dd', {}, value)];

function rightsPanel(assetId: string): HTMLElement {
  const r = gate.record(assetId)!;
  const permitted = [r.preview && t('permPreview'), r.export && t('permExport'), r.sourceRedistribution && t('permSource')].filter(Boolean).join(' / ');
  return h('section', { class: 'panel', 'aria-labelledby': 'rights-title' }, h('h2', { id: 'rights-title' }, t('rightsTitle')),
    h('dl', { class: 'facts' }, row(t('license'), r.license), row(t('permission'), permitted), row(t('creator'), r.creator), row(t('provenance'), r.provenance), row(t('reviewed'), r.reviewDate)));
}

function playerPart(assetId: string, name: string, route: Route): { stage: HTMLElement; side: HTMLElement[]; destroy: () => void } {
  const clips = engine.pack(assetId).clips;
  const motion = clips[route.params.get('m') ?? ''] ? route.params.get('m')! : 'idle';
  const player = new Player(assetId, motion, Number(route.params.get('f') ?? 0), readDirection(assetId, route.params.get('d')));
  if (route.params.has('f')) player.setPlaying(false);
  const bar = transport(player);
  const screen = h('div', { class: 'screen' }, player.canvas);
  const note = h('p', { class: 'muted clip-note' });
  const fit = fitPixels(player.canvas, screen, () => settings.zoom);
  const applyLook = () => {
    screen.dataset.bg = settings.background;
    fit.apply();
  };
  const describe = () => {
    const { motion: m, clip } = player.animator;
    player.canvas.setAttribute('aria-label', `${name} — ${motions.label(m)}`);
    note.textContent = `${t('frames', { n: clip.frames })} · 12fps · ${clip.loop ? t('loopKind') : t('oneShot')}${clip.note ? ` — ${pick(clip.note)}` : ''}`;
  };
  const picker = motionPicker(assetId, motion, (m) => { player.seek(m, 0); player.setPlaying(true); describe(); replaceParams({ m, f: '' }); });
  const motions = { label: (m: string) => picker.el.querySelector(`[data-value="${CSS.escape(m)}"]`)?.textContent ?? m };
  let pinned = '';
  player.onFrame = () => bar.refresh();
  player.onPlayState = () => {
    bar.refresh();
    // 止めたフレームだけURLに残す（再生中は書き換えない）
    pinned = player.playing ? '' : String(player.animator.frame);
    replaceParams({ m: player.animator.motion, f: pinned });
  };
  const draw = player.draw.bind(player);
  player.draw = (events) => {
    draw(events);
    if (!player.playing && String(player.animator.frame) !== pinned) {
      pinned = String(player.animator.frame);
      replaceParams({ m: player.animator.motion, f: pinned });
    }
  };
  applyLook();
  describe();
  player.draw();
  const unbind = bindKeys(player);
  const direction = directionPicker(assetId, player.direction, (d) => { player.direction = d; player.draw(); replaceParams({ d: d === 'east' ? '' : d }); });
  const backgrounds = (['clear', 'light', 'dark'] as const).map((b) => ({ value: b, label: t(`bg_${b}`) }));
  return {
    stage: h('div', { class: 'viewer' }, screen, bar.el, note),
    side: [
      h('section', { class: 'panel' }, h('h2', {}, t('motions')), picker.el),
      h('section', { class: 'panel options' },
        field(t('speed'), segmented(t('speed'), [0.25, 0.5, 1, 2].map((v) => ({ value: v, label: `${v}x` })), settings.speed, (speed) => update({ speed })).el),
        field(t('direction'), direction.el),
        field(t('background'), segmented<Background>(t('background'), backgrounds, settings.background, (background) => { update({ background }); applyLook(); }).el),
        field(t('zoom'), segmented(t('zoom'), [1, 2, 3, 4, 5, 6].map((v) => ({ value: v, label: `${v}x` })), settings.zoom, (zoom) => { update({ zoom }); applyLook(); }).el),
        checkbox(t('repeat'), true, (v) => { player.animator.loopOneShots = v; }),
        checkbox(t('fx'), settings.showFx, (showFx) => update({ showFx })),
        h('a', { class: 'btn', href: href('lab', assetId) }, t('openLab'))),
      exportPanel(player),
      rightsPanel(assetId),
    ],
    destroy: () => { unbind(); fit.destroy(); player.destroy(); },
  };
}

function ledgerFacts(c: CatalogCharacter): HTMLElement {
  const workLink = (id: string) => h('a', { href: href('', '', { work: id }) }, findWork(id)?.titleJa ?? id);
  const joined = (nodes: HTMLElement[]) => nodes.flatMap((n, i) => (i ? [' / ', n] : [n]));
  const parent = c.parentId ? findCharacter(c.parentId) : undefined;
  return h('section', { class: 'panel' },
    h('dl', { class: 'facts' },
      c.readingJa && row(t('reading'), c.readingJa), row(t('id'), c.id), row(t('kind'), t(`kind_${c.kind}`)),
      row(t('debutWork'), workLink(c.workId)),
      c.additionalWorkIds.length > 0 && row(t('otherWorks'), ...joined(c.additionalWorkIds.map(workLink))),
      c.aliases.length > 0 && row(t('aliases'), c.aliases.join(' / ')),
      parent && row(t('parent'), h('a', { href: href('entry', parent.id) }, parent.nameJa)),
      row(t('verification'), t(`ver_${c.verification}`)), row(t('nameCheck'), t(`name_${c.nameCheck}` as Key))));
}

function sourcesPanel(c: CatalogCharacter): HTMLElement {
  return h('section', { class: 'panel sources' },
    c.evidence.length > 0 && [h('h2', {}, t('evidence')),
      h('ul', {}, c.evidence.map((e) => h('li', {}, externalLink(e.url), h('span', { class: 'muted' }, ` ${e.location} · ${e.checkedAt}`)))),
      h('p', { class: 'muted' }, t('evidenceScope'))],
    (c.auditNotes?.length ?? 0) > 0 && [h('h2', {}, t('notes')), h('ul', {}, c.auditNotes!.map((n) => h('li', {}, n)))],
    h('h2', {}, t('sources')), h('ul', {}, c.sourceUrls.map((u) => h('li', {}, externalLink(u)))));
}

export function entryView(route: Route): View {
  const c = findCharacter(route.id) ?? characterOfAsset(route.id);
  const assetId = c ? c.assetId : route.id;
  const playable = assetId !== null && engine.has(assetId);
  if (!c && !playable) return notFoundView();
  const pack = playable ? engine.pack(assetId) : null;
  const name = c ? c.nameJa : pick(pack!.name);
  const part = playable ? playerPart(assetId, name, route) : null;
  const head = h('header', { class: 'entry-head' }, backLink(), h('h1', { tabindex: -1 }, name),
    c ? h('p', { class: 'muted' }, findWork(c.workId)?.titleJa ?? '', playable && [' · ', h('a', { href: href('garden', c.id) }, t('gardenGo'))]) : h('p', { class: 'muted' }, `${t('original')} · ${pick(pack!.concept)}`));
  const main = part ? part.stage : h('div', { class: 'viewer' },
    h('div', { class: 'vacant' }, h('p', { class: 'vacant-title' }, t('noAssetLong')), h('p', {}, t('noAssetWhy')), h('a', { href: href('about', 'register') }, t('noAssetHow'))));
  return {
    title: name,
    destroy: part?.destroy,
    el: h('div', { class: `entry${part ? '' : ' entry-ledger'}` }, head, main,
      h('div', { class: 'side' }, c && ledgerFacts(c), part?.side, c && sourcesPanel(c),
        !c && h('section', { class: 'panel' }, h('h2', {}, t('structure')), h('p', {}, pick(pack!.structure))))),
  };
}
