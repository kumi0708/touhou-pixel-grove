import { workCoverage } from '../../catalog/catalog.ts';
import { externalLink, h, type View } from '../dom.ts';
import { t } from '../i18n.ts';
import { href } from '../router.ts';

export function worksView(): View {
  const all = workCoverage();
  const table = (media: 'pc98' | 'windows' | 'book' | 'cd' | 'remake') => {
    const rows = all.filter((r) => r.work.media === media);
    return h('section', {}, h('h2', {}, `${t(`media_${media}`)} (${rows.length})`),
      h('div', { class: 'table-wrap', tabindex: 0, role: 'region', 'aria-label': t(`media_${media}`) }, h('table', { class: 'works' },
        h('thead', {}, h('tr', {}, [t('work'), t('year'), t('debutCount'), t('appearCount'), t('checkedCount'), t('assetCount'), t('titleCheck')].map((x) => h('th', { scope: 'col' }, x)))),
        h('tbody', {}, rows.map(({ work, debut, appearances, nameChecked, assets }) => h('tr', { class: debut + appearances ? '' : 'none' },
          h('th', { scope: 'row' }, debut + appearances ? h('a', { href: href('', '', { work: work.id }) }, work.titleJa) : work.titleJa, work.subtitle && h('small', {}, work.subtitle)),
          h('td', {}, work.year ?? '—'), h('td', {}, debut), h('td', {}, appearances), h('td', {}, debut ? `${nameChecked} / ${debut}` : '—'), h('td', {}, assets),
          h('td', {}, work.evidence[0] ? externalLink(work.evidence[0].url, t('confirmed')) : t('unconfirmed'))))))));
  };
  return {
    title: t('navWorks'),
    el: h('div', { class: 'page' }, h('header', { class: 'entry-head' }, h('h1', { tabindex: -1 }, t('navWorks')), h('p', { class: 'muted' }, t('worksLead'))),
      (['windows', 'pc98', 'book', 'cd', 'remake'] as const).map(table)),
  };
}
