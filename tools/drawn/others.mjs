// 書籍に出てくる妖怪や動物など。外見は文章の資料をもとに、ここで新しく描いた。
import { APRON, ARM, BACK, BODY, HAIR, M, P } from './parts.mjs';

// 魔理沙に化けた狸と狐に共通の服
const WITCH = { H: '#ffdf72', E: '#d8a01c', N: '#453e50', C: '#453e50', T: '#fbfbff', A: '#fbfbff', B: '#fbfbff', L: '#fbfbff', F: '#5a4636' };
const HAT = P(2, 0, '...........NNNN', '.........NNNNNn', '........NNNNNN', '.......NNNNNNNN', '......WWWWWWWWWW', '....NNNNNNNNNNNNWWW', 'NNNNNNNNNNNNNNNNWWWW', '..nnnnnnnnnnnnnn.WW');
const fluffy = (a, b) => P(16, 13, `.....${a}`, `...${a}${a}${a}`, `..${b}${b}${b}${b}`, `.${a}${a}${a}${a}${a}`, `.${b}${b}${b}${b}`, `${a}${a}${a}${a}${a}`, `${a}${a}${a}${a}`, `${a}${a}`);
const FOXTAIL = P(16, 11, '.....WW', '....WWWW', '...OOWWW', '..OOOOWW', '..OOOOO', '.OOOOOO', '.OOOOO', 'OOOOO', 'OOOO', 'OO');
const tanuki = (hair, main, over, more = {}) => ({ color: { H: hair, E: '#6a4428', O: '#8a6040', D: '#5c3e2a', U: main, N: '#fbfbff', C: main, B: '#e8d8b0', T: main, L: main, F: '#8a5a3a', G: '#5cae5c' }, back: [fluffy('O', 'D')], body: BODY.kimono, arm: ARM.wide, hair: HAIR.bob, over: [M(4, 0, '.OO', 'OOOO', 'ODOO', '.OO'), P(11, 0, 'G', 'GG', '.G'), ...over], ...more });

export const OTHERS = [
  { id: 'th123-02', name: '非想天則', shape: 'giant' },
  { id: 'kourindou-02', name: '名無しの本読み妖怪', color: { H: '#e6e8f4', E: '#e02c3a', V: '#5c86dc', R: '#e8606a', X: '#6a6478', C: '#4a4454', T: '#fbfbff', A: '#5c86dc', B: '#fbfbff', L: '#4a4454', F: '#4a4454', O: '#a8683c' },
    back: [M(0, 11, 'RR', 'RRRR', 'RRRRRR', 'rRRRRR', '.rRRRR', '..rrRR')], body: BODY.dress, arm: ARM.long, hair: HAIR.bob,
    over: [M(7, 5, 'VVVVV', '.VVvVV'), M(5, 7, 'V', 'VV', '.V', '.V', 'VV'), M(6, 0, 'X', 'XX', '.X'), P(17, 2, '..RRR', '.RRRR', 'RRRR', '.Rr'), P(15, 16, 'OOOOO', 'OWWWO', 'OOOOO')] },
  { id: 'sangetsusei-04', name: '化け狸', color: { ...WITCH, O: '#8a6040', D: '#5c3e2a', G: '#5cae5c' },
    back: [BACK.mid, fluffy('O', 'D')], body: BODY.dress, arm: ARM.puff, hair: HAIR.wavy, hat: 6, over: [APRON, HAT, M(3, 5, 'OO', 'ODO', 'OO'), P(10, 2, 'GG', '.GG')] },
  { id: 'ibarakasen-02', name: '化け狐', color: { ...WITCH, O: '#f0b04a' },
    back: [BACK.mid, FOXTAIL], body: BODY.dress, arm: ARM.puff, hair: HAIR.wavy, hat: 6, over: [APRON, HAT, M(3, 3, 'O', 'OO', 'OWO', 'OWO'), M(6, 13, 'H', 'h', 'H')] },
  { id: 'ibarakasen-03', name: 'マミゾウ配下の化け狸4人組', ...tanuki('#a06c44', '#d8704a', [M(8, 5, 'SSSS', 'SSSS', 'SSSS'), M(10, 2, 'RR')], { extra: { R: '#ea3848' } }),
    looks: [
      tanuki('#7c5638', '#5c8a5c', [M(8, 8, 'KKS'), M(8, 11, 's.s')]),
      tanuki('#8c5a38', '#5a78b8', [M(5, 12, 'HH', 'hH', 'Hh', 'hH', 'RR', 'HH')], { extra: { R: '#ea3848' } }),
      tanuki('#b08058', '#9468b4', [], { hair: HAIR.long, back: [BACK.long, fluffy('O', 'D')], closed: true }),
    ] },
  { id: 'suzunaan-03', name: '子狐', color: { H: '#ffd46a', E: '#c07a1c', O: '#f0b04a', U: '#4a86b8', N: '#fbfbff', C: '#4a86b8', B: '#fbfbff', T: '#38688f', L: '#4a86b8', F: '#a87a4a' },
    back: [FOXTAIL], body: BODY.kimono, arm: ARM.wide, hair: HAIR.short, over: [M(4, 0, '.O', 'OOO', 'OWOO', 'OWOO')] },
  { id: 'suzunaan-04', name: '蟒蛇', color: { H: '#b4b4be', E: '#5a4a3a', U: '#5a8a6a', N: '#fbfbff', X: '#3f6450', C: '#5a8a6a', B: '#4a3a34', T: '#3f6450', L: '#5a8a6a', F: '#a87a4a', O: '#7a4a2c' },
    back: [], body: BODY.kimono, arm: ARM.wide, hair: HAIR.short, over: [M(3, 9, 'SS', '.S'), M(8, 1, 'SSSS', 'SSSS', 'SSSS', 'SSSS', 'SSSS', 'SSSS', 'ssss'), M(8, 18, 'X.X', 'X.X', 'X.X', 'X.X'), M(9, 11, 'HHH'), P(19, 14, '.O', '.O', 'OOO', 'OWO', 'OWO', 'OOO')],
    looks: [{ shape: 'snake', color: { X: '#5a8a5a', L: '#e4d8a0', R: '#ffc83c' } }] },
  { id: 'ext-015', name: '茨木童子の腕', color: { H: '#f28cae', E: '#e0486e', X: '#8a8494', U: '#fbfbff', V: '#c8485e', A: '#ffb0c4', B: '#c8485e', C: '#4c9a5c', T: '#38784a', L: '#fbfbff', F: '#5a4636', J: '#8a90a4', R: '#ff8cae' },
    back: [BACK.mid], body: BODY.blouse, arm: ARM.puff, hair: HAIR.wavy, over: [M(9, 13, 'VVV', 'VVV', 'VVV', 'VVV', 'VVV', 'VVV', 'VVV', 'VVV', 'vvv'), P(10, 13, 'RRRR', 'RrrR', '.RR'), M(6, 0, 'X', 'XX', 'XX'), P(12, 0, 'HH', 'H'), M(4, 17, 'JJ'), P(3, 19, '.J', 'J', '.J', 'J'), P(19, 19, 'J', '.J', 'J', '.J')] },
  { id: 'ext-017', name: '久米', shape: 'roc', color: { C: '#7a6858', W: '#f2f0ea' } },
  { id: 'ext-018', name: '竿打', shape: 'roc', color: { C: '#9a6236', W: '#e8c890' } },
  { id: 'ext-019', name: '沓頬', shape: 'shoes' },
  { id: 'ext-021', name: '万歳楽', shape: 'seal' },
  { id: 'ext-023', name: '人面犬', shape: 'manDog' },
  { id: 'ext-024', name: '邪龍', shape: 'wyrm', looks: [{ shape: 'snake', color: { X: '#eceef6', L: '#ffffff', R: '#e02c3a' } }] },
  { id: 'ext-025', name: '煙々羅', shape: 'smoke' },
  { id: 'ext-026', name: '足売り婆', color: { H: '#d4d4de', E: '#4a4048', U: '#7a6a8a', N: '#e8e0d0', C: '#7a6a8a', B: '#4a4058', T: '#5a4c6a', L: '#7a6a8a', F: '#a87a4a', G: '#4c8a5c', O: '#e8e0b8' },
    back: [P(14, 9, '..GGGGG', '.GGOGGGG', 'GGGGGGOGG', 'GOGGGGGGG', 'GGGGOGGGG', 'GGGGGGGOG', '.GGOGGGG', '..GGGGG'), P(17, 4, 'SS.SS', 'SS.SS', '.S..S', '.S..S', '.S..S')], body: BODY.kimono, arm: ARM.wide, hair: HAIR.short, over: [M(9, 0, '.HH', 'HHH', 'hhh'), M(8, 11, 's.s'), M(9, 13, 'G'), P(13, 13, '.G', 'G', '', '')] },
  { id: 'ext-031', name: '龍神', shape: 'dragon' },
  { id: 'ext-032', name: 'Dr.レイテンシー', color: { H: '#ffdf72', E: '#8a5ad0', N: '#fbfbff', R: '#c83a50', C: '#9058cc', T: '#fbfbff', A: '#fbfbff', B: '#6a3ea0', L: '#9058cc', F: '#5a4636', O: '#4a6a9a', G: '#8a90a4' },
    back: [BACK.mid], body: BODY.dress, arm: ARM.long, hair: HAIR.long, hat: 4, over: [M(4, 0, '...NNNNN', '..NNNNNN', '.NNNNNNN', '.NNNNNNN', '.rRRRRRR', 'NnNnNnNn'), P(8, 16, 'OOOOOOOO', 'OYOOOOYO', 'OOOOOOOO', 'wwwwwwww')] },
  { id: 'ext-034', name: 'ホフゴブリン', shape: 'goblin' },
  { id: 'ext-035', name: 'チュパカブラ', shape: 'chupa' },
];
