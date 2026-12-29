// 人の形ではないもの。1コマごとの絵を直接書く。3コマ目は、まばたきや表情の変化。
import { M, P } from './parts.mjs';

const EYE = (x, y, look = 0, shut = false) => P(x, y, '.www.', ...(shut ? ['wwwww', 'KKKKK', 'wwwww'] : [['WRRKW', 'WWRRK', 'KRRWW'][look + 0], ['WRKRW', 'WWRKR', 'RKRWW'][look], ['WWRRW', 'WWWRR', 'RRWWW'][look]]), '.www.');
const bolt = [P(11, 6, 'YY', '.Y', 'Y', 'YY', '.Y', 'Y', 'YY', 'Y'), P(5, 9, 'YY', '..YYY', '.....Y'), P(12, 9, '...YYY', '..Y...YY'), P(6, 15, '....YY', '..YY', '.Y', 'YY'), P(12, 15, 'YY', '..YY', '....Y', '....YY')];

const spirit = (color, head, tail = 'GGGG') => ({ color: { G: '#9ad0ff', ...color }, frames: [0, 1, 2].map((f) => [P(6 + (f === 1 ? 1 : 0), 15, `..${tail}${tail}`, '...GGGGGG', '....GGGGg', '.....GGGg', '......GGGg', '.......gGG'), ...head(f)]) });

export const SHAPES = {
  orb: { color: { R: '#e8323e' }, frames: [0, 1, 2].map((f) => {
    // 半径8の玉。1コマごとに模様を回す
    const rows = [], a = f * 0.7;
    for (let y = -8; y < 8; y++) {
      let row = '';
      for (let x = -8; x < 8; x++) {
        const u = x + 0.5, v = y + 0.5, d = Math.hypot(u, v), p = u * Math.cos(a) + v * Math.sin(a), q = v * Math.cos(a) - u * Math.sin(a);
        const top = Math.hypot(p, q + 4), low = Math.hypot(p, q - 4);
        row += d > 8.1 ? '.' : top < 1.5 ? 'R' : low < 1.5 ? 'W' : top < 4 ? 'W' : low < 4 ? 'R' : p < 0 ? 'W' : 'R';
      }
      rows.push(row);
    }
    return [P(4, 7, ...rows)];
  }) },
  fiveEyes: { color: { R: '#e02c3a', Y: '#ffe04a' }, frames: [0, 1, 2].map((f) => [...bolt, EYE(9, 1, f === 1 ? 1 : 0, f === 2), EYE(1, 7, f === 1 ? 1 : 0), EYE(18, 7, f === 1 ? 1 : 0), EYE(3, 18, f === 1 ? 1 : 0), EYE(16, 18, f === 1 ? 1 : 0)]) },
  disc: { color: { O: '#c8884a', o: '#94602e', Y: '#eec078', V: '#8a5ad0' }, frames: [0, 1, 2].map((f) => [
    M(1, 1, f === 1 ? '....VV.V' : '......VV.V', '', f === 1 ? 'V' : '.V', 'V'),
    M(2, 2, '......oooo', '....ooOOOO', '...oOOOOOO', '..oOOOOOOO', '.oOOOOOOOO', '.oOOOOOOOO', 'oOOOOOOOOO', 'oOOOOOOOOO', 'oOOOOOOOOO', 'oOOOOOOOOO', 'oOOOOOOOOO', 'oOOOOOOOOO', 'oOOOOOOOOO', 'oOOOOOOOOO', '.oOOOOOOOO', '.oOOOOOOOO', '..oOOOOOOO', '...oOOOOOO', '....ooOOOO', '......oooo'),
    M(6, 4, '..oooo', '.oOOOO', 'oOOOOO', 'oOOOOO', 'oOooOo', 'ooYYYY', f === 2 ? 'oOYYYY' : 'oOYooY', f === 2 ? 'oOYooY' : 'oOYooY', 'oOYYYY', 'oOYYYo', 'oOoYYY', 'oOOooY', 'oOoYYY', 'oooYYY', '.oYYYY', '.oYYYY')]) },
  turtle: { color: { H: '#6aa84e', O: '#8a6a44', o: '#64492c', Y: '#c8a468' }, frames: [0, 1, 2].map((f) => [
    P(1, 12, '......oooooo', '....ooOYOOYOoo', '...oOOYOOOOYOOo', '..oOYYOYYYYOYYOo', '..oOOYOOOOYOOYOo', '.oOYOOYOOYOOYOOo', '.ooooooooooooooo', '..HHYYYYYYYYYHH'),
    P(f === 1 ? 4 : 2, 20, '.HHh', '.HHh', 'HHH'), P(13, 20, 'HHh', 'HHh', 'HHH'), P(0, 18, 'hH'),
    P(14, f === 1 ? 6 : 7, '..HHHHH', '.HHHHHHH', 'WWWHHWWWH', 'HHKHHHKHH', f === 2 ? 'QHHHHHHQH' : 'HHKHHHKHH', 'HHHHHHHHH', '.WWWWWWW', '.HWWWWWH', '..HWWWh', '..HHWh', '..HHh', '.HHHh')]) },
  missile: { color: { R: '#e8323e', B: '#8a90a4' }, frames: [0, 1, 2].map((f) => [
    M(8, 1, '...R', '..RR', '.RRR', '.RRR', 'RRRR', 'WWWW', 'WWWW', f === 2 ? 'KKWW' : 'WKWW', f === 2 ? 'WWWW' : 'WKWW', 'WWWW', 'WRRR', f === 1 ? 'WWRR' : 'WWWW', 'WWWW', 'WWWW', 'BBBB', 'WWWW', 'WWWW', 'WWWW', '.BBB'), M(4, 15, '...R', '..RR', '.RRR', 'RRR', 'RR', 'R'),
    ...(f === 1 ? [M(9, 20, 'YYY', '.YR')] : [])]) },
  cloud: { color: { C: '#ffb4c8', c: '#e08aa4', D: '#a85a74' }, frames: [0, 1, 2].map((f) => [
    M(0, 2, '......cCCCCC', '....cCCCCCCC', '...cCCCCCCCC', '..cCCCCCCCCC', '..CCCCCCCCCC', '.cCCDDDCCCCC', '.CCCCCDDDCCC', 'cCCCCCCCDDCC', f === 2 ? 'CCCCDDDDCCCC' : 'CCCCWWKDCCCC', f === 2 ? 'CCCCCCCCCCCC' : 'CCCCWWKCCCCc', 'cCCCCCCCCCcc', 'CCCCCCCWWWWW', 'CCCCCWWWWWWW', f === 1 ? 'cCCCWWWWDDDD' : 'cCCCWWWDDDDD', '.CCCWWWWWWWW', 'cCCCCWWWWWWW', 'CCCCCCwWWWWW', 'cCCcCCCwWWWW', '.cc.cCCCcwww', '.....ccCCCcc', '........cccc')]) },
  catfish: { color: { R: '#e8606a', C: '#6a7a9c', Y: '#ffe08a', D: '#465270' }, frames: [0, 1, 2].map((f) => [
    M(4, 7, '....CCCC', '..CCCCCC', '.CCCCCCC', '.CCCCCCC', f === 2 ? 'CCCCCCCC' : 'CWWCCCCC', f === 2 ? 'CKKCCCCC' : 'CWKCCCCC', 'CCCCCCCC', 'DDCCCCCC', 'CDDDDDDD', f === 1 ? 'CCRRRRRR' : 'CWWWWWWW', 'CCWWWWWW', '.CCWWWWW', '..CCWWWW', '..CCCCCC', '...CCCCC', '....CCCC', '....CcCC'),
    M(0, f === 1 ? 10 : 12, 'YY', '.YY', '..YY', '...Y'), M(1, f === 1 ? 19 : 18, '..YY', '.YY', 'YY'), M(1, 15, '...C', '.CCC', 'CCCC', '.cc')]), },
  evilEye: { color: { R: '#e02c3a', V: '#8a4cc0', Y: '#ffe04a', G: '#7a4a9a' }, frames: [0, 1, 2].map((f) => [
    P(8, 0, '.YYYYYY.', 'YY....YY', '.YYYYYY.'), M(0, f === 1 ? 4 : 6, 'VV', '.VVV', '.VVVV', 'VVvVVV', 'VvVVvVV', 'V.vV.vV', '..v...v'),
    M(5, 4, '....wWW', '..wWWWW', '.wWWRWW', '.WWWWRW', 'wWRWWWW', 'WWWRRRR', 'WWWWRRR', 'WWRWWRR', 'wWWWWWW', '.WWWRWW', '.wWRWWW', '..wWWWW', '....www'),
    f === 2 ? M(6, 9, 'VVVVVV', 'VVVVVV', 'KKKKKK') : P(f === 1 ? 10 : 9, 8, '.RRRR.', 'RRKKRR', 'RKKKKR', 'RRKKRR', '.RRRR.'),
    M(6, 17, '.G..GG', 'G...G', 'G..G', '.G..G', '.G..G')]) },
  wolf: spirit({ C: '#8a90a8', R: '#e02c3a' }, (f) => [M(5, 3, '.C', '.CC', '.CcC...', '.CCCCCC', 'CCCCCCC', 'CCCCCCC', f === 2 ? 'CCKKCCC' : 'CCRKCCC', 'CCCCCWW', '.CCCWWK', '.CCWWWW', '..CWWWK', '...WWWW', '...CCCC')]),
  eagle: spirit({ C: '#8a5c3c', Y: '#ffc23c' }, (f) => [M(0, f === 1 ? 7 : 10, 'CC', 'CCCC', 'cCCCCCC', '.cCCCCCC', '..cCCCCCC', '...ccCCCC'), M(6, 3, '..WWWW', '.WWWWW', 'WWWWWW', f === 2 ? 'WKKWWW' : 'WWKWWY', 'WWWWYY', '.WWWYY', '..WWWy', '..CCCC', '..CCCC', '..CCCC', '..cCCC')], 'CCCC'),
  otter: spirit({ C: '#a4744c', Y: '#ecd4ac' }, (f) => [M(5, 3, '.CC.CCC', '.CcCCCC', '.CCCCCC', 'CCCCCCC', f === 2 ? 'CCKKCCC' : 'CCKCCCC', f === 2 ? 'CCCCCYY' : 'CCKCCYY', 'CCCCYYK', '.CCYYYY', '..CYYYK', '..CCCCC', '..CCYYY', f === 1 ? 'CCCCYYY' : '.CCCYYY', f === 1 ? '..CCYYY' : '.CCCYYY')]),
};

/** とぐろを巻いた蛇。目と舌だけがコマで変わる。 */
const coil = (f) => [
  M(3, 16, '....XXXXX', '..XXXXXXX', '.XXXXxxxx', 'XXXXXXXXX', 'XXXxxxxxx', 'XXXXXXXXX', '.xxxxxxxx'), M(9, 8, 'XXL', 'XXL', 'XLL', 'XLL', 'XLL', 'XXL', 'XXL', 'XXL'),
  M(7, 2, '..XXX', '.XXXX', 'XXXXX', f === 2 ? 'XXXXX' : 'XRRXX', f === 2 ? 'XKKXX' : 'XRKXX', 'XXXXX', '.LLLL', '..LLL'), ...(f === 1 ? [P(11, 9, 'QQ', 'QQ', 'Q'), P(13, 11, 'Q')] : [])];
const WING = (y) => M(0, y, 'V', 'VV', 'VVV', 'VVVV', 'VvVVV', 'VVvVVVVV', 'VvVVvVVV', 'VVvVVvV', 'V.VVv', '...V');

Object.assign(SHAPES, {
  snake: { color: { X: '#5a8a5a', L: '#e4d8a0', R: '#ffc83c', Q: '#ea3848' }, frames: [0, 1, 2].map(coil) },
  wyrm: { color: { X: '#4e4860', L: '#8a7ca8', R: '#ff3c46', V: '#6a5484', Q: '#ea3848' }, frames: [0, 1, 2].map((f) => [WING(f === 1 ? 3 : 6), ...coil(f)]) },
  giant: { color: { G: '#f0b838', R: '#d8343c', B: '#4a90f0', J: '#8a90a4' }, frames: [0, 1, 2].map((f) => [
    M(0, 5, 'R', 'RR', 'RRR', 'RRRR', 'RRRRR', 'rRRRRR', '.rRRRR', '..rrRR'),
    M(10, 0, 'RR', 'Rr'), M(6, 2, '..GGGG', '.GGGGG', 'GGGGGG', f === 2 ? 'GWBGGG' : 'GBBGGG', 'GBBGGG', 'GGGGGG', 'GGKKKK', '.GGGGG'), M(3, 4, '.JJ', 'JJJ', '.JJ'),
    M(6, 10, 'RRRRRR', 'RRRRRR', 'RRYYYY', 'RRRRRR', 'GGGGGG', 'GGGGGG', 'gggggg', 'GGGG', 'GGGG', 'GGGG', 'GGGG', 'gggg'), M(5, 22, 'RRRRR', 'rrrrr'), M(3, 10, 'GGG', 'GGG', 'GGg', 'GG', 'GG', 'GG', 'gg'),
    P(19, f === 1 ? 8 : 12, '.J.J', 'JJJJJ', '.JJJ', 'JJJJJ', '.J.J'), P(19, f === 1 ? 13 : 16, 'w', 'w'), ...(f === 1 ? [M(4, 0, 'WW', 'WWW', '.W')] : [])]) },
  roc: { color: { C: '#7a6858', Y: '#ffc23c', O: '#e8a030' }, frames: [0, 1, 2].map((f) => [
    f === 1 ? M(0, 2, 'CC', 'CCC', 'cCCC', 'CCCCC', 'cCCCCC', '.CcCCCC', '.cCCCCCC', '..CcCCCC', '..cCCCCC', '...ccCCC', '.....CCC') : M(1, 9, '...CCCCC', '..CCCCCC', '.CCCcCCC', '.CCcCCCC', 'CCcCCcCC', 'CCCCcCCC', 'CcCCcCC', 'CcCcCC', 'c.CcCC', '..cc'),
    M(7, 8, '.CCCC', 'CCCCC', 'CCCWW', 'CCWCW', 'CCCWC', 'CCWCW', 'CCCWC', 'CCCCC', '.CCCC', '.CCCC', '..CCC'), M(8, 19, '.WWW', '.WWW', '..ww'), M(8, 20, 'O', 'O', 'O'), M(7, 23, 'OOO'),
    M(7, 1, '..WWW', '.WWWW', 'WWWWW', 'WWWWW', f === 2 ? 'WWKKW' : 'WWYKW', 'WWWWY', 'WWWYY', '.WWWy', '..WW')]) },
  shoes: { color: { V: '#a45ce0', O: '#9a5c34', G: '#5cae5c', L: '#d8f0b8' }, frames: [0, 1, 2].map((f) => [
    P(f === 1 ? 5 : 4, 2, '....V...V', '..V.VV.VV', '.VV.VVVVV.V', '.VVVVVVVVVV', 'VVVVVVVVVVVV', f === 2 ? 'VVVVVVVVVVVV' : 'VVVWWVVWWVVV', f === 2 ? 'VVKKVVVKKVVV' : 'VVVWKVVWKVVV', 'VVVVVVVVVVVV', '.VVVKKKKVVV', '.vVVVVVVVVv', '..vVVVVVVv', '..vVVVVVVv'),
    P(3, 13, '.OOOO', '.OOOO', '.OYOO', '.OOOO', '.OYOO', '.OOOOO', '.OOOOOOO', 'KKKKKKKKK'), P(11, 13, 'OOOO', 'OOOO', 'OYOO', 'OOOO', 'OYOO', 'OOOOO', 'OOOOOOO', 'KKKKKKK'), P(18, 15, '..o', '.GLG', 'GGLGG', 'GLGLG', 'GGLGG', '.ggg')]) },
  seal: { color: { G: '#9aa2b4', L: '#dfe4ee', R: '#ea3848', B: '#4a90f0' }, frames: [0, 1, 2].map((f) => [
    M(3, 8, '...GGGGGG', '..GGGGGGG', '.GGGGGGGG', f === 2 ? '.GGGGGGGG' : '.GGKKGGGG', f === 2 ? '.GGKKGGKK' : '.GGKKGGKK', '.GGGGGLLL', 'GGgGgLLKK', '.GGGGGLLL', '..GGGGGGG', '.GGGLLLLL', 'GGGLLLLLL', 'GGGLLLLLL', 'GGGLLLLLL', '.GGGLLLLL', '..GGGGGGG', '....GGG'), M(0, f === 1 ? 15 : 18, f === 1 ? 'GG' : '..GG', '.GGG', f === 1 ? '..GG' : 'GGG'),
    P(9, f === 1 ? 1 : 3, '.RRWW', 'RRRWWB', 'RRWWBB', 'WWWBBB', '.WBBB'), ...(f === 1 ? [P(11, 6, 'WW')] : [])]) },
  manDog: { color: { C: '#a87848', D: '#6a4a30', R: '#c8505a' }, frames: [0, 1, 2].map((f) => [
    P(f === 1 ? 0 : 1, f === 1 ? 9 : 10, 'CC', '.CC', '.CC', '..CC'), P(3, 13, '..CCCCCCCCC', '.CCCCCCCCCCC', 'CCCCCCCCCCCC', 'CCCCCCCCCCCC', 'CCCCCCCCCCC', 'CCc.....CCC', 'CC.......CC', 'CC.......CC', 'CC.......CC', 'CCC......CCC'), P(6, 19, 'cc', 'cc', 'cc'), P(14, 18, 'cc', 'cc', 'cc', 'cc'),
    P(11, 3, 'CC.......CC', 'CCC.DDD.CCC', 'CCDDDDDDDCC', '.DDSSSSSDD', '.DSSSSSSSD', '.SDDSSSDDS', f === 2 ? '.SSSSSSSSS' : '.SKKSSSKKS', f === 2 ? '.SKKSSSKKS' : '.SSKSSSSKS', '.SSSSssSSS', '.SSssssssS', '.SssKKKKss', f === 1 ? '..ssKRRKs' : '..sssssss', '...CCCCC')]), },
  smoke: { color: { G: '#c4c8da', D: '#8a90ac', R: '#ff5040', O: '#8a5c3c' }, frames: [0, 1, 2].map((f) => [
    P(f === 1 ? 1 : 0, 0, '......GGG......GG', '.....GGGGG....GGGG', '.G...GG.GG.GG..GGG', 'GGG.....GGGGGG..GG', 'GG....GGGGGGGGG.G', '.G..GGGGGGGGGGGG', '...GGGGGGGGGGGGGG', f === 2 ? '..GGGGGGGGGGGGGGG' : '..GGGKKGGGGKKGGGG', f === 2 ? '..GGGKKKGGKKKGGGG' : '..GGGRKGGGGKRGGGG', '..GGGGGGGGGGGGGGGG', '..DGGGGKKKKGGGGGGG', '...GGGGGKKGGGGGGG', '...DGGGGGGGGGGGG', '....DGGGGGGGGGG', '.GG..DGGGGGGGG', 'GGGG..DGGGGGG', '.GGGG.GGGGGD', '..DGGGGGGGD', '....DGGGDD', '......GGG'),
    P(6, 20, '..ORRO', '.OOYYOO', '.OOOOOO', '..oooo')]) },
  dragon: { color: { G: '#3f9a78', Y: '#ffd860', L: '#f0e8c0', M: '#7ad0b0', B: '#4a90f0', R: '#ff3c46', V: '#a45ce0' }, frames: [0, 1, 2].map((f) => { const e = ['B', 'R', 'V'][f]; return [
    M(0, 9, '....GGG', '..GGGGGG', '.GGGgGGG', 'GGGg.GG', 'GGg', 'GGg', 'GGGg', '.GGGGGGG', '..GGGGGGG', '....ggGGG'), M(6, 18, 'GGGGGG', 'GGLLLL', '.GGLLL', '..GGGG', '...GGG'), M(9, 10, 'GLL', 'GLL', 'GLL', 'GLL', 'GLL', 'GLL', 'GLL', 'GLL'), M(4, f === 1 ? 14 : 15, 'Y.Y', 'YGY', '.GGG', '..GG'),
    M(5, 0, 'Y..Y', 'YY.Y', '.YYY', '..YY'), M(5, 3, '...GGGG', '.MGGGGG', 'MMGGGGG', `.MG${e}${e}GG`, `MMGK${e}GG`, '.MGGGGG', 'YY.GGGG', '..YGLGL', '...LLLL', '....LLL')]; }), },
  goblin: { color: { G: '#8a9a5a', O: '#8a5c3c', D: '#5c3e2a', R: '#c83a40' }, frames: [0, 1, 2].map((f) => [
    M(6, 13, '.OOOOO', 'OOOOOO', 'OOOOOO', 'OOOOOO', 'DDDDDY', 'OOOOOO', 'OOOOOO', '.GGG', '.GGG', 'DDDD'), M(3, 13, '..GG', '.GGG', 'GGG', 'GG', 'GGg', 'GGG'), ...(f === 1 ? [P(3, 13, 'GGG', 'GG.', 'G', '', '', ''), P(2, 9, 'GG', 'GGG', '.GG', '.GG')] : []),
    M(5, 3, '...GGGG', '..GGGGG', '.GGGGGG', '.GDDGGG', '.GGDDGG', f === 2 ? '.GGGGGG' : '.GWKGgG', f === 2 ? '.GKKGGG' : '.GGGGGG', '.GGGgGG', '..GKKKK', '..GWGWG', '...GGGG'), M(1, 6, 'G', 'GGG', '.gGGG', '..gGG'), M(10, 9, 'GG', 'gg')]) },
  chupa: { color: { G: '#7c8a80', D: '#4e5a58', R: '#ff3c46', L: '#a8b4a4' }, frames: [0, 1, 2].map((f) => [
    M(7, 12, '.GGGG', 'GGLLL', 'GGLLL', 'GGLLL', 'GGLLL', 'GGGLL', '.GGG', '.GGG', '.GG', '.GG', 'GGG'), M(4, f === 1 ? 10 : 14, f === 1 ? 'GG' : '..GG', f === 1 ? '.GG' : '.GG', f === 1 ? '..GG' : 'GG', f === 1 ? '..GG' : 'G.G'), P(16, 17, '...G', '....G', '...GG', 'GGGG'),
    M(5, 2, '....DD', '.D.DDDD', '.DDGGGG', '.GGGGGG', 'DGGGGGG', f === 2 ? '.GGGGGG' : '.GRRGGG', f === 2 ? 'DGKKGGG' : 'DGRKGGG', '.GGGGGK', '..GKKKK', '..GWGWG', '...GGGG'), M(3, 3, 'G', 'GG', 'GGG', '.GG')]) },
});
