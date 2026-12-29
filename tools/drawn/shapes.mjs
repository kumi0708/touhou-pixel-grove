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
