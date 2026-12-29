import type { Direction } from '../engine/types.ts';
import { orderMotions } from '../export/exporter.ts';
import { engine } from './context.ts';
import { h, segmented } from './dom.ts';
import { pick, t, type Key } from './i18n.ts';
import type { Player } from './player.ts';

export function motionName(assetId: string, motion: string): string {
  const custom = engine.pack(assetId).customNames[motion];
  return custom ? pick(custom) : t(`m_${motion}` as Key);
}

/** 共通10モーションと固有モーションの選択ボタン。 */
export function motionPicker(assetId: string, current: string, onPick: (motion: string) => void): { el: HTMLElement; set: (m: string) => void } {
  const ids = orderMotions(Object.keys(engine.pack(assetId).clips));
  const item = (id: string) => ({ value: id, label: motionName(assetId, id) });
  const sync = (m: string) => { common.set(m); custom.set(m); };
  const choose = (m: string) => { sync(m); onPick(m); };
  const common = segmented(t('motions'), ids.filter((m) => !m.startsWith('custom:')).map(item), current, choose);
  const custom = segmented(t('customMotions'), ids.filter((m) => m.startsWith('custom:')).map(item), current, choose);
  common.el.classList.add('motion-grid');
  custom.el.classList.add('motion-custom');
  return {
    el: h('div', { class: 'motions' }, common.el, h('div', { class: 'custom-row' }, h('span', { class: 'field-label' }, t('customMotions')), custom.el)),
    set: sync,
  };
}

export function directionPicker(assetId: string, current: Direction, onPick: (d: Direction) => void) {
  const label = { east: 'east', west: 'west', front: 'front', back: 'backDir' } as const;
  return segmented<Direction>(t('direction'), (['west', 'east', 'front', 'back'] as const).map((d) => {
    const ok = engine.supports(assetId, d);
    return { value: d, label: t(label[d]), disabled: !ok, title: ok ? undefined : t('unsupported') };
  }), current, onPick);
}

/** 再生ボタン・コマ送り・スライダー・イベント印。 */
export function transport(player: Player): { el: HTMLElement; refresh: () => void } {
  const play = h('button', { type: 'button', class: 'btn primary play', onclick: () => player.setPlaying(!player.playing) });
  const slider = h('input', {
    type: 'range', min: 0, step: 1, class: 'slider', 'aria-label': t('frame'),
    oninput: () => {
      // 停止すると表示が更新されて slider.value が戻るため、先に読み取る
      const frame = Number(slider.value);
      player.setPlaying(false);
      player.seek(player.animator.motion, frame);
    },
  });
  const readout = h('output', { class: 'readout' });
  const marks = h('div', { class: 'marks', 'aria-hidden': 'true' });
  let shown = '';
  const refresh = () => {
    const { motion, frame, clip } = player.animator;
    if (shown !== motion) {
      shown = motion;
      slider.max = String(clip.frames - 1);
      const { events } = engine.describe(player.assetId, motion, player.direction);
      marks.replaceChildren(...Object.entries(events).map(([f, names]) =>
        h('span', { class: 'mark', style: `--at:${Number(f) / (clip.frames - 1)}`, title: `${f}: ${names.join(', ')}` })));
    }
    slider.value = String(frame);
    slider.setAttribute('aria-valuetext', `${frame + 1} / ${clip.frames}`);
    readout.textContent = `${String(frame + 1).padStart(2, '0')} / ${clip.frames}`;
    play.textContent = player.playing ? t('pause') : t('play');
    play.setAttribute('aria-pressed', String(player.playing));
  };
  return {
    refresh,
    el: h('div', { class: 'transport' },
      h('div', { class: 'transport-buttons' },
        h('button', { type: 'button', class: 'btn', 'aria-label': t('prev'), title: `${t('prev')} (←)`, onclick: () => player.step(-1) }, '◀'),
        play,
        h('button', { type: 'button', class: 'btn', 'aria-label': t('next'), title: `${t('next')} (→)`, onclick: () => player.step(1) }, '▶')),
      h('div', { class: 'slider-wrap' }, slider, marks), readout),
  };
}
