import { h } from './dom.ts';

export type GridItem = { el: HTMLElement; destroy?: () => void };

/** ウィンドウのスクロールに合わせ、見えている行と前後2行だけをDOMに置く一覧。 */
export function virtualGrid<T>(options: {
  label: string; minWidth: number; rowHeight: number; gap: number;
  key: (item: T) => string; render: (item: T) => GridItem;
}): { el: HTMLElement; setItems: (items: readonly T[]) => void; destroy: () => void } {
  const list = h('ul', { class: 'vgrid', role: 'list', 'aria-label': options.label });
  const live = new Map<string, GridItem & { li: HTMLLIElement }>();
  let items: readonly T[] = [];
  let request = 0;

  const layout = () => {
    request = 0;
    const width = list.clientWidth;
    if (width === 0) return;
    const { gap, rowHeight } = options;
    const cols = Math.max(1, Math.floor((width + gap) / (options.minWidth + gap)));
    const cell = (width - gap * (cols - 1)) / cols;
    const rows = Math.ceil(items.length / cols);
    list.style.height = `${Math.max(0, rows * (rowHeight + gap) - gap)}px`;
    const top = list.getBoundingClientRect().top;
    // 一覧が画面外にあっても数行は残す。Tabキーだけの操作で一覧を素通りさせないため
    const firstRow = Math.min(Math.max(0, Math.floor(-top / (rowHeight + gap)) - 2), Math.max(0, rows - 2));
    const lastRow = Math.max(firstRow + 2, Math.ceil((innerHeight - top) / (rowHeight + gap)) + 2);
    const from = firstRow * cols;
    const to = Math.min(items.length, lastRow * cols);
    const wanted = new Set<string>();
    let previous: Element | null = null;
    for (let i = from; i < to; i++) {
      const item = items[i]!;
      const id = options.key(item);
      wanted.add(id);
      let entry = live.get(id);
      if (!entry) {
        const made = options.render(item);
        entry = { ...made, li: h('li', { class: 'vcell' }, made.el) };
        live.set(id, entry);
      }
      entry.li.style.cssText = `width:${cell}px;height:${rowHeight}px;transform:translate(${(i % cols) * (cell + gap)}px,${Math.floor(i / cols) * (rowHeight + gap)}px)`;
      entry.li.setAttribute('aria-setsize', String(items.length));
      entry.li.setAttribute('aria-posinset', String(i + 1));
      // Tab の順序が見た目の順序と一致するように並べる
      const expected: Element | null = previous ? previous.nextElementSibling : list.firstElementChild;
      if (expected !== entry.li) list.insertBefore(entry.li, expected);
      previous = entry.li;
    }
    for (const [id, entry] of live) {
      if (wanted.has(id)) continue;
      entry.destroy?.();
      entry.li.remove();
      live.delete(id);
    }
  };
  const schedule = () => { if (!request) request = requestAnimationFrame(layout); };
  addEventListener('scroll', schedule, { passive: true });
  const observer = new ResizeObserver(schedule);
  observer.observe(list);
  observer.observe(document.body);
  return {
    el: list,
    setItems: (next) => { items = next; layout(); schedule(); },
    destroy: () => {
      removeEventListener('scroll', schedule);
      observer.disconnect();
      cancelAnimationFrame(request);
      for (const entry of live.values()) entry.destroy?.();
      live.clear();
    },
  };
}
