import { CHARACTERS, WORKS, catalogStats, characterOfAsset, findWork, search, type CatalogCharacter, type Query, type Scope, type SortKey } from '../../catalog/catalog.ts';
import { engine, motionsComplete } from '../context.ts';
import { field, h, segmented, type View } from '../dom.ts';
import { pick, t, type Key } from '../i18n.ts';
import { href, replaceParams, type Route } from '../router.ts';
import { spriteView } from '../sprite-view.ts';
import { virtualGrid, type GridItem } from '../virtual-grid.ts';

const MEDIA = ['pc98', 'windows', 'book', 'cd', 'remake'] as const;

function entryCard(c: CatalogCharacter): GridItem {
  const sprite = c.assetId && engine.has(c.assetId) ? spriteView({ assetId: c.assetId, label: c.nameJa, seed: c.id }) : null;
  return {
    el: h('a', { class: `card${sprite ? ' has-art' : ''}${sprite && c.nameJa.length > 8 ? ' long-name' : ''}`, href: href('entry', c.id), 'data-id': c.id },
      sprite && h('span', { class: 'card-art' }, sprite.canvas),
      h('span', { class: 'card-work' }, findWork(c.workId)?.titleJa ?? c.workId),
      h('span', { class: 'card-name' }, c.nameJa),
      h('span', { class: 'card-reading' }, c.readingJa ?? (c.kind === 'individual' ? '' : t(`kind_${c.kind}`))),
      h('span', { class: 'card-foot' },
        h('span', { class: `dot ${c.nameCheck}` }, t(`short_${c.nameCheck}` as Key)),
        !sprite && h('span', { class: 'empty-tag' }, t('noAsset')))),
    destroy: () => sprite?.destroy(),
  };
}

export function catalogView(route: Route): View {
  const disposers: (() => void)[] = [];
  const p = route.params;
  const scopes: Scope[] = ['all', 'people', 'unchecked', 'assets'];
  const query: Query = {
    text: p.get('q') ?? '',
    workId: findWork(p.get('work') ?? '') ? p.get('work')! : '',
    scope: scopes.find((s) => s === p.get('show')) ?? 'all',
    sort: p.get('sort') === 'reading' ? 'reading' : 'ledger',
  };

  const cast = engine.assetIds.filter((id) => characterOfAsset(id) && motionsComplete(id));
  const originals = engine.assetIds.filter((id) => !characterOfAsset(id));
  // 上段: 台帳の人物のうち、共通動作がそろった全員。右半分は内側を向く。名前は幅が狭いので呼び名だけにする
  const shown = cast.length > 0 ? cast : originals;
  const stage = h('div', { class: 'stage' }, h('div', { class: 'stage-row' }, shown.map((id, i) => {
    const pack = engine.pack(id);
    const view = spriteView({ assetId: id, label: pick(pack.name), direction: i >= shown.length / 2 && engine.supports(id, 'west') ? 'west' : 'east' });
    disposers.push(view.destroy);
    return h('a', {
      href: href('entry', id), class: 'stage-link', 'aria-label': `${pick(pack.name)} — ${pick(pack.concept)}`,
      onpointerenter: () => view.setMotion('emote'), onpointerleave: () => view.setMotion('idle'),
      onfocus: () => view.setMotion('emote'), onblur: () => view.setMotion('idle'),
    }, view.canvas, h('span', { class: 'stage-name' }, pick(pack.name).split(/[・ ]/)[0]!));
  })));
  const s = catalogStats(motionsComplete);
  const demos = originals.filter(motionsComplete).length;
  const stat = (key: Key, value: number, note?: string) => h('div', { class: 'stat' }, h('dt', {}, t(key)), h('dd', {}, String(value), note && h('small', {}, note)));

  const count = h('p', { class: 'result-count', role: 'status' });
  const emptyText = h('p');
  const empty = h('div', { class: 'empty', hidden: true }, emptyText,
    h('button', { type: 'button', class: 'btn', onclick: () => { Object.assign(query, { text: '', workId: '', scope: 'all' }); input.value = ''; work.value = ''; scope.set('all'); apply(); } }, t('reset')));
  const demoSection = h('section', { class: 'demo-section', hidden: true }, h('h2', {}, t('demoSection')));
  const demoGrid = h('div', { class: 'demo-grid' });
  demoSection.append(demoGrid);
  let demoViews: (() => void)[] = [];
  const clearDemos = () => { demoViews.forEach((d) => d()); demoViews = []; demoGrid.replaceChildren(); };

  const grid = virtualGrid<CatalogCharacter>({ label: t('navCatalog'), minWidth: 160, rowHeight: 124, gap: 10, key: (c) => c.id, render: entryCard });
  const apply = () => {
    const found = search(query);
    count.textContent = t('results', { n: found.length });
    grid.setItems(found);
    empty.hidden = found.length > 0;
    emptyText.textContent = t(query.scope === 'assets' && !query.text && !query.workId ? 'noAssetsYet' : 'noResults');
    const showDemos = query.scope === 'assets';
    demoSection.hidden = !showDemos;
    if (showDemos && demoViews.length === 0) {
      for (const id of originals) {
        const pack = engine.pack(id);
        const view = spriteView({ assetId: id, label: pick(pack.name) });
        demoViews.push(view.destroy);
        demoGrid.append(h('a', { class: 'demo-card', href: href('entry', id) }, view.canvas,
          h('span', { class: 'card-name' }, pick(pack.name)), h('span', { class: 'card-reading' }, pick(pack.concept)), h('span', { class: 'original-tag' }, t('original'))));
      }
    } else if (!showDemos) clearDemos();
    replaceParams({ q: query.text, work: query.workId, show: query.scope === 'all' ? '' : query.scope, sort: query.sort === 'ledger' ? '' : query.sort });
  };

  let timer = 0;
  const input = h('input', {
    type: 'search', id: 'q', value: query.text, placeholder: t('search'), 'aria-label': t('search'), autocomplete: 'off',
    // 入力が落ち着いてから検索する
    oninput: () => { clearTimeout(timer); timer = window.setTimeout(() => { query.text = input.value; apply(); }, 120); },
  });
  const work = h('select', { 'aria-label': t('work'), onchange: () => { query.workId = work.value; apply(); } },
    h('option', { value: '' }, t('allWorks')),
    MEDIA.map((m) => h('optgroup', { label: t(`media_${m}`) }, WORKS.filter((w) => w.media === m).map((w) => {
      const n = CHARACTERS.filter((c) => c.workId === w.id || c.additionalWorkIds.includes(w.id)).length;
      return h('option', { value: w.id }, `${w.titleJa} (${n})`);
    }))));
  work.value = query.workId;
  const scope = segmented<Scope>(t('scope'), [
    { value: 'all', label: t('scopeAll') }, { value: 'people', label: t('scopePeople') },
    { value: 'unchecked', label: t('scopeUnchecked') }, { value: 'assets', label: t('scopeAssets') },
  ], query.scope, (v) => { query.scope = v; apply(); });
  const sort = segmented<SortKey>(t('sort'), [{ value: 'ledger', label: t('sortLedger') }, { value: 'reading', label: t('sortReading') }], query.sort, (v) => { query.sort = v; apply(); });

  queueMicrotask(apply);
  return {
    title: '',
    destroy: () => { clearTimeout(timer); disposers.forEach((d) => d()); clearDemos(); grid.destroy(); },
    el: h('div', { class: 'catalog' },
      h('section', { class: 'hero' },
        h('div', { class: 'hero-text' }, h('h1', { tabindex: -1 }, t('title')), h('p', { class: 'lead' }, t('heroLead')), h('p', { class: 'muted' }, t('heroNote', { n: cast.length }))),
        stage,
        h('dl', { class: 'stats' },
          stat('statEntries', s.entries, `${t('statIndividuals')} ${s.individuals}`), stat('statNames', s.nameChecked), stat('statDebut', s.verified),
          stat('statAssets', s.assets, `+ ${t('original')} ${originals.length}`), stat('statMotions', s.motionsComplete, `+ ${t('original')} ${demos}`))),
      h('div', { class: 'filters', role: 'search' }, work, input, scope.el, field(t('sort'), sort.el), count),
      empty, grid.el, demoSection),
  };
}
