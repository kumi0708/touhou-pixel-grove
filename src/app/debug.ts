import { engine, scheduler } from './context.ts';
import { h } from './dom.ts';
import { t } from './i18n.ts';

declare const __APP_VERSION__: string;
declare const __APP_COMMIT__: string;

/** 左上の計測切替。1秒ごとの値なので専用の時計は500msで足りる。 */
export function debugPanel(): { button: HTMLElement; panel: HTMLElement; destroy: () => void } {
  const out = h('dl', {});
  const panel = h('aside', { class: 'debug', hidden: true, 'aria-label': t('debug') }, out);
  let timer = 0;
  let before = engine.stats.drawCount;
  const line = (k: string, v: string) => [h('dt', {}, k), h('dd', {}, v)];
  const refresh = () => {
    const s = scheduler.stats, c = engine.cache;
    const draws = engine.stats.drawCount;
    out.replaceChildren(...[
      line('render fps', scheduler.running ? s.renderFps.toFixed(1) : 'idle'),
      line('sprite fps', scheduler.running ? s.spriteFps.toFixed(1) : '0'),
      line('visible', `${scheduler.running ? s.visible : 0} / ${scheduler.size}`),
      line('draws/s', String((draws - before) * 2)),
      line('draw count', String(draws)),
      line('cache', `${(c.bytes / 1048576).toFixed(1)} / 64 MiB`),
      line('hit rate', `${((100 * c.hits) / Math.max(1, c.hits + c.misses)).toFixed(1)}%`),
      line('build', `${__APP_VERSION__} (${__APP_COMMIT__})`),
    ].flat());
    before = draws;
  };
  const button = h('button', {
    type: 'button', class: 'debug-toggle', 'aria-pressed': 'false', onclick: () => {
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-pressed', String(!panel.hidden));
      clearInterval(timer);
      if (!panel.hidden) { refresh(); timer = window.setInterval(refresh, 500); }
    },
  }, t('debug'));
  return { button, panel, destroy: () => clearInterval(timer) };
}
