// 24×24ドットの人物を組み立てる部品。左半分（12列）だけを書き、右半分は鏡写しにする。
// 文字は色の名前。大文字が基本色で、小文字はその暗い色。`.` は空き。
export const SIZE = 24;
/** 左右対称に置く部品。x, y は左上の位置、rows は左半分の中身。 */
export const M = (x, y, ...rows) => ({ x, y, rows, mirror: true });
/** そのままの位置に置く部品。 */
export const P = (x, y, ...rows) => ({ x, y, rows, mirror: false });

export const FACE = M(8, 7, 'ssss', 'sKss', 'SKSS', 'SESS', 'SSSS', 'SSSS', '..ss');
export const BLUSH = M(7, 11, 'QQ');
const TOP = ['....hhhh', '..hhHHHH', '.hHHHHHH', '.hHHHHHH', 'hHHHHHHH', 'hHHHHhHH', 'hHHhHHhH'];
export const HAIR = {
  bob: [M(4, 1, ...TOP, 'hHHh', '.hHh', '.hHh', 'hHHh', '.hhh')],
  short: [M(4, 1, ...TOP, 'hHHh', '.hHh', '.hHh', '..hh')],
  long: [M(4, 1, ...TOP, 'hHHh', 'hHHh', 'hHHh', 'hHHh', 'hHHh', 'hHh', 'hHh', 'hH', 'hh')],
  // 前髪をまっすぐ切りそろえた長い髪
  blunt: [M(4, 1, ...TOP.slice(0, 6), 'hHHhhhhh', 'hHHh', 'hHHh', 'hHHh', 'hHHh', 'hHHh', 'hHh', 'hHh', 'hH', 'hh')],
  wavy: [M(3, 1, ...TOP.map((r) => `.${r}`), 'hHHHh', '.hHHh', 'hHHHh', 'hHHHh', '.hHHh', 'hHHh', 'hHHh', '.hH', 'hHh', '.h')],
};
/** 体の後ろに垂れる髪。 */
export const BACK = {
  mid: M(4, 11, 'hHHHHHHH', 'hHHHHHHH', 'hHHHHHHH', 'hHHHHHHH', '.hHHHHHH', '.hhhhhhh'),
  long: M(4, 11, 'hHHHHHHH', 'hHHHHHHH', 'hHHHHHHH', 'hHHHHHHH', 'hHHHHHHH', 'hHHHHHHH', 'hHHHHHHH', 'hHHHHHHH', 'hHHHHHHH', '.hhHHHHH', '...hhhhh'),
  veryLong: M(3, 11, 'hHHHHHHHH', 'hHHHHHHHH', 'hHHHHHHHH', 'hHHHHHHHH', 'hHHHHHHHH', 'hHHHHHHHH', 'hHHHHHHHH', 'hHHHHHHHH', 'hHHHHHHHH', 'hHHHHHHHH', 'hHHHHHHHH', '.hhhHHHHH'),
  wave: M(2, 10, '.hHHHHHHHH', 'hHHHHHHHHH', '.hHHHHHHHH', 'hHHHHHHHHH', 'hHHHHHHHHH', '.hHHHHHHHH', 'hHHHHHHHHH', '.hHHHHHHHH', '.hhHhHHHHH'),
  pony: P(15, 1, '...hhh', '..hHHHh', '..hHHHHh', '...hHHHh', '....hHHh', '....hHHh', '....hHHh', '....hHHh', '....hHHh', '...hHHh', '...hHHh', '...hHh', '....h'),
  twin: M(0, 5, '..hhh', '.hHHHh', 'hHHHHh', 'hHHHHh', 'hHHHh', 'hHHHh', 'hHHh', '.hHHh', '.hHh', '..hh'),
  lowTwin: M(2, 11, '..hH', '.hHH', 'hHHh', 'hHHh', 'hHHh', '.hHh', '.hHh', '..hh'),
};
export const BODY = {
  blouse: M(6, 13, '..UUUU', '.UUUAA', '.UUUUA', '.uUUUU', '..BBBB', '.CcCCC', '.CcCCC', 'CCcCCc', 'CCcCCc', 'TTTTTT', '..FF'),
  dress: M(6, 13, '..CCTT', '.CCCCA', '.CCCCC', '.cCCCC', '..BBBB', '.CcCCC', '.CcCCC', 'CCcCCc', 'CCcCCc', 'TTTTTT', '..FF'),
  kimono: M(6, 13, '..UUNN', '.UUUUN', '.UUUUU', '.BBBBB', '.bbbbb', '.CCCCC', '.CCCCc', '.CCCCc', 'CCCCCc', 'TTTTTc', '..FF'),
  hakama: M(6, 13, '..UUNN', '.UUUUN', '.UUUUU', '.uUUUU', '..BBBB', '.CCCCC', '.CcCCC', 'CCcCCc', 'CCcCC', 'CCcCC', '..FF'),
  shorts: M(6, 13, '..UUUU', '.UUUAA', '.UUUUA', '.uUUUU', '..BBBB', '.CCCCC', '.CCCCC', '.TTTT', '..SS', '..SS', '..FF'),
  tail: M(6, 13, '..CCTT', '.CCCCA', '.CCCCC', '.cCCCC', '..BBBB', '.CcCCC', '.CcCCC', '..CCCC', '...CCC'),
};
export const APRON = M(9, 17, 'WWW', 'WWW', 'WWW', 'WWW', 'www');
/** 腕。下ろした形と、手を振る形の対。 */
const raised = (l) => P(3, 9, '.SS', '.SS', `.${l}${l}`, `.${l}${l}`, `..${l}${l}`, `..${l}${l}`);
export const ARM = {
  puff: { down: M(4, 14, '..LL', '.LLL', '.Sl', 'SS', 'SS'), up: P(3, 9, '.SS', '.SS', '..SS', '..LL', '..LLL', '...LL') },
  long: { down: M(4, 14, '..LL', '.LLl', '.LL', 'LLl', 'SS', 'SS'), up: raised('L') },
  wide: { down: M(3, 14, '...LL', '..LLL', '.LLLl', 'LLLL', 'tTTl', '.SS'), up: P(2, 9, '..SS', '.TSST', '.LLLL', '.LLLL', '...LLL', '....LL') },
  bare: { down: M(4, 14, '..SS', '..S', '.SS', 'SS', 'SS'), up: raised('S') },
};
