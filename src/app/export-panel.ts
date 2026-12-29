import type { Bytes } from '../export/bytes.ts';
import type { SheetLayout } from '../export/exporter.ts';
import { exporter, gate } from './context.ts';
import { field, h, segmented } from './dom.ts';
import { t, type Key } from './i18n.ts';
import type { Player } from './player.ts';
import { settings } from './settings.ts';

function save(name: string, data: Bytes | string, type: string): void {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = h('a', { href: url, download: name });
  a.click();
  // Safari が読み終える前に破棄しない
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** 権利レコードが許可した形式だけを有効にする書き出しパネル。 */
export function exportPanel(player: Player): HTMLElement {
  const id = player.assetId;
  const denied = gate.denial(id, 'export');
  const deniedSource = gate.denial(id, 'source');
  const status = h('p', { class: 'export-status', role: 'status' });
  let scale: 1 | 2 | 4 = 2;
  let layout: SheetLayout = 'rows';

  const button = (label: string, blocked: boolean, file: () => string, type: string, make: () => Promise<Bytes | string> | Bytes | string) => {
    const el = h('button', {
      type: 'button', class: 'btn', disabled: blocked,
      onclick: async () => {
        el.disabled = true;
        status.textContent = t('working');
        // 表示を更新してから重い処理に入る
        await new Promise((r) => setTimeout(r, 30));
        try {
          const name = file();
          save(name, await make(), type);
          status.textContent = t('saved', { f: name });
        } catch (error) {
          status.textContent = t('failed', { e: error instanceof Error ? error.message : String(error) });
        }
        el.disabled = false;
        el.focus({ preventScroll: true });
      },
    }, label);
    return el;
  };
  const o = () => ({ direction: player.direction, showFx: settings.showFx });
  const now = () => player.animator;
  const motionFile = () => `${id}_${now().motion.replace(':', '-')}_${player.direction}`;
  const off = denied !== null, offSource = deniedSource !== null;
  const reason = denied ?? deniedSource;
  return h('section', { class: 'panel export', 'aria-labelledby': 'export-title' },
    h('h2', { id: 'export-title' }, t('exportTitle')),
    reason && h('p', { class: 'notice' }, t(`denied_${reason}` as Key)),
    field(t('size'), segmented<1 | 2 | 4>(t('size'), [1, 2, 4].map((v) => ({ value: v as 1 | 2 | 4, label: `${v}x`, disabled: off })), scale, (v) => { scale = v; }).el),
    h('h3', {}, t('exportFrame')),
    h('div', { class: 'btn-row' }, button('PNG', off, () => `${motionFile()}_f${now().frame}_${scale}x.png`, 'image/png', () => exporter.png(id, now().motion, now().frame, scale, o()))),
    h('h3', {}, t('exportMotion')),
    h('div', { class: 'btn-row' },
      button('GIF', off, () => `${motionFile()}_${scale}x.gif`, 'image/gif', () => exporter.gif(id, now().motion, scale, o())),
      button('JS', offSource, () => `${motionFile()}.js`, 'text/javascript', () => exporter.standaloneJs(id, now().motion, o()).code),
      button('HTML', offSource, () => `${motionFile()}.html`, 'text/html', () => exporter.html(id, now().motion, o()))),
    h('h3', {}, t('exportAll')),
    segmented<SheetLayout>(t('exportAll'), [{ value: 'rows', label: t('sheetRows'), disabled: off }, { value: 'packed', label: t('sheetPacked'), disabled: off }], layout, (v) => { layout = v; }).el,
    h('div', { class: 'btn-row' },
      button('PNG', off, () => `${id}_sheet_${layout}_${scale}x.png`, 'image/png', () => exporter.sheetPng(id, layout, scale, o())),
      button('JSON', off, () => `${id}_sheet_${layout}_${scale}x.json`, 'application/json', () => JSON.stringify(exporter.sheet(id, layout, scale, o()).metadata, null, 2)),
      button('ZIP', off, () => `${id}.zip`, 'application/zip', () => exporter.zip(id, o()))),
    status);
}
