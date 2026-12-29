import type { Lang } from './i18n.ts';

export type Background = 'clear' | 'light' | 'dark';
export type Settings = { lang: Lang; background: Background; zoom: number; speed: number; showFx: boolean; motion: boolean };

const KEY = 'touhou-pixel-grove/settings';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const defaults: Settings = { lang: 'ja', background: 'dark', zoom: 4, speed: 1, showFx: true, motion: !reduced.matches };

function load(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
    return {
      lang: raw.lang === 'en' ? 'en' : 'ja',
      background: raw.background === 'clear' || raw.background === 'light' ? raw.background : 'dark',
      zoom: [1, 2, 3, 4, 5, 6].includes(raw.zoom ?? 0) ? raw.zoom! : defaults.zoom,
      speed: [0.25, 0.5, 1, 2].includes(raw.speed ?? 0) ? raw.speed! : defaults.speed,
      showFx: raw.showFx !== false,
      // OSの「視差効果を減らす」が有効なら、保存値にかかわらず停止から始める
      motion: reduced.matches ? false : raw.motion !== false,
    };
  } catch {
    return { ...defaults };
  }
}

export const settings: Settings = load();

const listeners = new Set<() => void>();
export function onSettings(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function update(patch: Partial<Settings>): void {
  Object.assign(settings, patch);
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // 保存できない環境では、このページを開いている間だけ有効
  }
  for (const fn of [...listeners]) fn();
}
