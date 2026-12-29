import { hashString } from '../../engine/prng.ts';
import { MOTION_IDS } from '../../engine/types.ts';
import { engine, motionsComplete } from '../context.ts';
import { field, h, segmented, type View } from '../dom.ts';
import { pick, t, type Key } from '../i18n.ts';
import { href, replaceParams, type Route } from '../router.ts';
import { spriteView } from '../sprite-view.ts';

/** 共通動作がそろった素材だけを並べる。最初の表示は1体ずつ */
const CAST = engine.assetIds.filter(motionsComplete);
const ALL = CAST.length;
const COUNTS = [ALL, 20, 60, 120];

export function compareView(route: Route): View {
  let motion: string = MOTION_IDS.find((m) => m === route.params.get('m')) ?? 'walk';
  let count = COUNTS.find((n) => n === Number(route.params.get('n'))) ?? ALL;
  let request = 0;
  let views: ReturnType<typeof spriteView>[] = [];
  const grid = h('div', { class: 'compare' });
  const build = () => {
    cancelAnimationFrame(request);
    views.forEach((v) => v.destroy());
    views = [];
    grid.classList.toggle('dense', count > ALL);
    grid.replaceChildren(...Array.from({ length: count }, (_, i) => {
      const id = CAST[i % CAST.length]!;
      const pack = engine.pack(id);
      const seed = `${id}/${i}`;
      const west = count > ALL && hashString(seed) % 2 === 1 && engine.supports(id, 'west');
      const view = spriteView({ assetId: id, motion, label: `${pick(pack.name)} — ${t(`m_${motion}` as Key)}`, seed: count > ALL ? seed : 'compare', direction: west ? 'west' : 'east' });
      views.push(view);
      if (count > ALL) return h('div', { class: 'compare-cell' }, view.canvas);
      const clip = pack.clips[motion]!;
      return h('article', { class: 'compare-card' }, view.canvas,
        h('h2', {}, h('a', { href: href('entry', id, { m: motion }) }, pick(pack.name))),
        h('p', {}, pick(pack.structure)), clip.note && h('p', { class: 'muted' }, pick(clip.note)));
    }));
  };
  const switchGradually = (next: string) => {
    cancelAnimationFrame(request);
    const queue = [...views];
    const step = () => {
      for (const v of queue.splice(0, 10)) {
        v.setMotion(next);
        v.canvas.setAttribute('aria-label', t(`m_${next}` as Key));
      }
      if (queue.length) request = requestAnimationFrame(step);
    };
    step();
  };
  build();
  const params = () => replaceParams({ m: motion, n: count === ALL ? '' : String(count) });
  return {
    title: t('navCompare'),
    destroy: () => { cancelAnimationFrame(request); views.forEach((v) => v.destroy()); },
    el: h('div', { class: 'page' },
      h('header', { class: 'entry-head' }, h('h1', { tabindex: -1 }, t('navCompare')), h('p', { class: 'muted' }, t('compareLead'))),
      h('div', { class: 'compare-controls' },
        segmented<string>(t('motion'), MOTION_IDS.map((m) => ({ value: m, label: t(`m_${m}`) })), motion, (m) => {
          motion = m;
          // 多数表示では canvas を作り直さず、動作だけ差し替える
          if (count > ALL) switchGradually(m);
          else build();
          params();
        }).el,
        field(t('count'), segmented(t('count'), COUNTS.map((n) => ({ value: n, label: String(n) })), count, (n) => { count = n; build(); params(); }).el),
        h('span', { class: 'muted' }, t('countNote'))),
      grid),
  };
}
