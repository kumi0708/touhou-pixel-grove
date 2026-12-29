import '@fontsource/dotgothic16/400.css';
import './styles/main.css';
import { engine, scheduler } from './app/context.ts';
import { debugPanel } from './app/debug.ts';
import { h, segmented, type View } from './app/dom.ts';
import { t, type Lang } from './app/i18n.ts';
import { parseHash, type Route } from './app/router.ts';
import { onSettings, settings, update } from './app/settings.ts';
import { aboutView } from './app/views/about.ts';
import { catalogView } from './app/views/catalog.ts';
import { compareView } from './app/views/compare.ts';
import { entryView, notFoundView } from './app/views/entry.ts';
import { gardenView } from './app/views/garden.ts';
import { labView } from './app/views/lab.ts';
import { worksView } from './app/views/works.ts';

const views: Record<string, (route: Route) => View> = {
  '': catalogView, entry: entryView, garden: gardenView, compare: compareView, lab: labView, works: worksView, about: aboutView,
};

const root = document.querySelector<HTMLElement>('#app')!;
const scrollAt = new Map<string, number>();
let current: View | null = null;
/** いま表示しているページ。絞り込みなどの条件は含めない */
let shownPage = '';
const pageOf = ({ name, id }: Route) => `${name}/${id}`;
let shellOff = () => {};
let main: HTMLElement;
let navLinks: HTMLAnchorElement[] = [];

function shell(): void {
  shellOff();
  document.documentElement.lang = settings.lang;
  const debug = debugPanel();
  const motion = h('button', { type: 'button', class: 'btn motion-toggle', onclick: () => update({ motion: !settings.motion }) });
  const label = () => { motion.textContent = settings.motion ? t('pauseAll') : t('playAll'); motion.setAttribute('aria-pressed', String(settings.motion)); };
  label();
  const off = onSettings(label);
  shellOff = () => { off(); debug.destroy(); };
  const nav = [['', 'navCatalog'], ['garden', 'navGarden'], ['compare', 'navCompare'], ['lab', 'navLab'], ['works', 'navWorks'], ['about', 'navAbout']] as const;
  navLinks = nav.map(([name, key]) => h('a', { href: `#/${name}`, 'data-name': name }, t(key)));
  main = h('main', { id: 'main', tabindex: -1 });
  root.replaceChildren(
    h('a', { class: 'skip', href: '#main', onclick: (e: Event) => { e.preventDefault(); main.focus(); } }, t('skip')),
    h('header', { class: 'top' }, debug.button, h('a', { class: 'brand', href: '#/' }, t('title')),
      h('nav', { 'aria-label': t('title') }, navLinks),
      h('div', { class: 'top-tools' }, motion,
        segmented<Lang>('Language', [{ value: 'ja', label: '日本語' }, { value: 'en', label: 'English' }], settings.lang, (lang) => update({ lang })).el)),
    debug.panel, main,
    h('footer', { class: 'bottom' }, h('p', {}, t('unofficial')), h('p', {}, h('a', { href: '#/about' }, t('navAbout')))),
  );
}

function show(focus: boolean): void {
  const route = parseHash(location.hash);
  shownPage = pageOf(route);
  current?.destroy?.();
  current = (Object.hasOwn(views, route.name) ? views[route.name]! : notFoundView)(route);
  main.replaceChildren(current.el);
  document.title = current.title ? `${current.title} | ${t('title')}` : t('title');
  const section = route.name === 'entry' ? '' : route.name;
  for (const a of navLinks) {
    if (a.dataset.name === section) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (focus) main.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
}

history.scrollRestoration = 'manual';
// リンク操作と「戻る」を区別する（どちらも popstate が起きるため、クリックの方を覚えておく）
let clicked = false;
document.addEventListener('click', (e) => { clicked = (e.target as Element).closest?.('a[href^="#/"]') !== null; }, true);
// 「戻る」の直後は、住所だけが先に変わり、前のページのスクロールが遅れて届く。表示中のページの分だけを覚える
addEventListener('scroll', () => { if (pageOf(parseHash(location.hash)) === shownPage) scrollAt.set(location.hash, scrollY); }, { passive: true });
addEventListener('hashchange', () => {
  // 戻る操作では元の位置へ、リンクでの移動は先頭へ
  const y = clicked ? 0 : scrollAt.get(location.hash) ?? 0;
  clicked = false;
  show(true);
  // 一覧の高さが決まってから戻す
  requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y)));
});

let lang = settings.lang;
onSettings(() => {
  if (lang === settings.lang) return;
  lang = settings.lang;
  const y = scrollY;
  shell();
  show(false);
  requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y)));
});

shell();
show(false);

// 計測とE2Eテストから内部の統計を読むための窓口（変更用のAPIは出さない）
Object.defineProperty(window, '__grove', { value: Object.freeze({
  stats: () => ({ ...scheduler.stats, running: scheduler.running, clients: scheduler.size, ...engine.stats, cacheBytes: engine.cache.bytes, cacheHits: engine.cache.hits, cacheMisses: engine.cache.misses, evictions: engine.cache.evictions }),
}) });
