import { CELL } from '../engine/types.ts';

type Child = Node | string | number | null | undefined | false;
type Props = Record<string, unknown>;

/** 小さなDOM組み立て関数。文字列は必ずテキストノードになる。 */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: (Child | Child[])[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
    else if (key === 'class') el.className = String(value);
    else if (key === 'value' && 'value' in el) (el as unknown as HTMLInputElement).value = String(value);
    else if (key === 'style') el.setAttribute('style', String(value));
    else el.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : String(child));
  }
  return el;
}

export type View = { el: HTMLElement; title: string; destroy?: () => void };

/** 1つだけ選べるボタン群。 */
export function segmented<T extends string | number>(
  label: string,
  options: { value: T; label: string; disabled?: boolean; title?: string }[],
  current: T,
  onPick: (value: T) => void,
): { el: HTMLElement; set: (value: T) => void } {
  const buttons = options.map((o) => h('button', {
    type: 'button', class: 'seg-btn', 'data-value': o.value, 'aria-pressed': String(o.value === current),
    disabled: o.disabled, title: o.title, onclick: () => { set(o.value); onPick(o.value); },
  }, o.label));
  const set = (value: T) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === String(value))));
  return { el: h('div', { class: 'seg', role: 'group', 'aria-label': label }, buttons), set };
}

export function checkbox(label: string, checked: boolean, onChange: (value: boolean) => void): HTMLElement {
  const input = h('input', { type: 'checkbox', onchange: () => onChange(input.checked) });
  input.checked = checked;
  return h('label', { class: 'check' }, input, h('span', {}, label));
}

export const field = (label: string, control: HTMLElement): HTMLElement =>
  h('div', { class: 'field' }, h('span', { class: 'field-label', 'aria-hidden': 'true' }, label), control);

export function externalLink(url: string, text = url): HTMLElement {
  return h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, text);
}

/** 画素が崩れないよう、枠に収まる最大の整数倍で canvas を表示する。 */
export function fitPixels(canvas: HTMLCanvasElement, box: HTMLElement, zoom: () => number): { apply: () => void; destroy: () => void } {
  const apply = () => {
    const room = Math.floor(box.clientWidth / CELL);
    canvas.style.width = `${CELL * Math.max(1, room > 0 ? Math.min(zoom(), room) : zoom())}px`;
  };
  let request = 0;
  // 監視の通知中に大きさを変えると通知が循環するため、次の描画まで待つ
  const observer = new ResizeObserver(() => { cancelAnimationFrame(request); request = requestAnimationFrame(apply); });
  observer.observe(box);
  apply();
  return { apply, destroy: () => { observer.disconnect(); cancelAnimationFrame(request); } };
}
