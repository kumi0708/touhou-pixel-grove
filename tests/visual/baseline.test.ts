import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { CASES, createEngine, input } from '../helpers/fixtures.ts';

// 描画は整数のパレット番号だけなので、OSやブラウザに左右されず完全一致で比べられる。
// 絵を意図して変えたときは、コンタクトシートを目視してから UPDATE_VISUAL=1 で更新する。
const file = new URL('./baseline.json', import.meta.url);

it('全フレームが、目視で確認した基準と一致する', () => {
  const engine = createEngine();
  const now = Object.fromEntries(CASES.flatMap(([id, m]) => (['east', 'west'] as const).map((direction) => [
    `${id}/${m}/${direction}`,
    Array.from({ length: engine.clip(id, m).frames }, (_, f) => engine.compose(input(id, m, f, { direction })).hash()),
  ])));
  if (process.env.UPDATE_VISUAL === '1') writeFileSync(file, `${JSON.stringify(now, null, 1)}\n`);
  expect(existsSync(file), '基準がありません').toBe(true);
  const base = JSON.parse(readFileSync(file, 'utf8')) as Record<string, string[]>;
  const changed = Object.keys({ ...base, ...now }).filter((k) => JSON.stringify(base[k]) !== JSON.stringify(now[k]));
  expect(changed).toEqual([]);
});
