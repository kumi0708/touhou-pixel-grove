import type { ActId, PlaceId, Spot, Text } from './world.ts';

/**
 * 箱庭の地図。共通の庭と、人物に縁のある場所ごとの庭がある。座標はpxで、人物や物の足もとを指す。
 * 縁のある場所は、住まいや、よくいる場所、出会う場所をもとに1人につき1つ選んだ（docs/DATA_SOURCES.md）。
 */
export type PropKind =
  | 'house' | 'hut' | 'farmhouse' | 'cottage' | 'dollhouse' | 'shrine' | 'moriya' | 'hall' | 'eastern' | 'moonpalace' | 'temple' | 'mausoleum' | 'court'
  | 'mansion' | 'chireiden' | 'makai' | 'dreamhouse' | 'castle' | 'pyramid' | 'campus' | 'bookshop' | 'curio' | 'tavern' | 'school' | 'lab'
  | 'pine' | 'pineSmall' | 'sakura' | 'saigyou' | 'maple' | 'ginkgo' | 'peach' | 'deadTree' | 'darkPine' | 'bamboo' | 'crystal' | 'greenTree'
  | 'torii' | 'ironGate' | 'doorRed' | 'doorBlue' | 'doorGreen' | 'doorGold' | 'doorViolet'
  | 'teahouse' | 'whiteTable' | 'purpleTable' | 'mushrooms' | 'lantern' | 'gasLamp' | 'paperLamp' | 'streetLamp' | 'ghostFire' | 'fire' | 'fountain'
  | 'grave' | 'stones' | 'mortar' | 'workbench' | 'barrels' | 'sunflower' | 'vending' | 'bell' | 'pillar' | 'drums' | 'boat' | 'rock' | 'cloud' | 'statue';
export type GroundId = 'grass' | 'forest' | 'autumn' | 'cavern' | 'hell' | 'lunar' | 'cloud' | 'asphalt' | 'violet' | 'garden' | 'bamboo' | 'ruins';
export type WaterId = 'pond' | 'mist' | 'blood' | 'spring' | 'silver' | 'river' | 'magic';
export type Water = { kind: WaterId; x: number; y: number; rx: number; ry: number };
export type Plot = { kind: 'crops' | 'roses' | 'herbs' | 'sunflowers' | 'lilies' | 'sand' | 'suzuran' | 'violets'; x: number; y: number; w: number; h: number };
export type Air = 'petal' | 'maple' | 'ember' | 'snow' | 'spark' | 'ghost' | 'leaf';
export type MapSpec = {
  id: string;
  name: Text;
  residents: string;
  ground: GroundId;
  /** 左右を入れ替える */
  mirror?: boolean;
  water?: Water;
  plot?: Plot;
  road: 'plaza' | 'avenue' | 'trail' | 'none';
  /** 敷石の参道 */
  pave?: boolean;
  /** 花見などの敷物 */
  mat?: readonly [x: number, y: number, color: string];
  props: readonly (readonly [kind: PropKind, x: number, y: number])[];
  places: readonly (readonly [act: Exclude<PlaceId, 'sleep'>, spots: readonly Spot[]])[];
  bed: readonly [x: number, y: number];
  air: Air;
  /** 空のない場所の明るさ（乗算の色と、明かりの強さ） */
  tint?: readonly [r: number, g: number, b: number, lamp: number];
};
export type { ActId };

const at = (x: number, y: number, facing: Spot['facing'] = 'east'): Spot => ({ x, y, facing });
/** 向かい合う2人分 */
const duo = (x: number, y: number, gap: number): Spot[] => [at(x - gap / 2, y), at(x + gap / 2, y, 'west')];
const FRONT = duo(600, 232, 84), WINGS = duo(600, 250, 260), BENCH = duo(330, 352, 88), TREE = duo(845, 386, 90), CORNER = duo(97, 366, 74), SHOP = duo(1003, 234, 94);
const FIELD = [at(126, 470), at(204, 520), at(270, 460, 'west')], HEARTH = [at(524, 438), at(676, 438, 'west'), at(556, 494), at(644, 494, 'west')];
const PLAY = duo(442, 548, 84), SKY = duo(727, 556, 74);
const banks = (w: Water): Spot[] => duo(w.x, w.y, (w.rx + 26) * 2), shore = (w: Water): Spot[] => duo(w.x, w.y - w.ry - 18, 94);

const POND: Water = { kind: 'pond', x: 962, y: 514, rx: 140, ry: 58 }, FIELD_PLOT = { x: 96, y: 426, w: 198, h: 114 };
const LAKE: Water = { kind: 'mist', x: 610, y: 446, rx: 330, ry: 104 }, RIVER: Water = { kind: 'river', x: 900, y: 520, rx: 230, ry: 52 };
const water = (kind: WaterId, base: Water = POND): Water => ({ ...base, kind });
/** 奥に並べる木立 */
const back = (kind: PropKind, small: PropKind = kind) => [[kind, 82, 176], [small, 330, 158], [kind, 424, 146], [small, 776, 146], [kind, 866, 158], [kind, 1118, 178]] as const;

export const MAPS: readonly MapSpec[] = [
  {
    id: 'common', name: ['みんなの庭', 'The shared garden'], residents: '', ground: 'grass', water: POND, plot: { kind: 'crops', ...FIELD_PLOT }, road: 'plaza', pave: true, mat: [845, 384, '#5f86c4'], air: 'petal', bed: [190, 212],
    props: [...back('pine', 'pineSmall'), ['house', 190, 198], ['shrine', 600, 210], ['bookshop', 1000, 208], ['torii', 600, 292], ['teahouse', 332, 336], ['sakura', 845, 364], ['mushrooms', 97, 348], ['lantern', 506, 316], ['lantern', 694, 316], ['fire', 600, 441], ['lantern', 770, 470]],
    places: [['pray', FRONT], ['sweep', WINGS], ['tea', BENCH], ['flower', TREE], ['mushroom', CORNER], ['read', SHOP], ['field', FIELD], ['cook', HEARTH], ['fish', banks(POND)], ['water', shore(POND)], ['play', PLAY], ['stars', SKY]],
  },
  {
    id: 'hakurei', name: ['博麗神社', 'Hakurei Shrine'], residents: 'th01-01 th16-03 th15-05 sangetsusei-01 sangetsusei-02 sangetsusei-03 th075-01 th01-02 th02-01 ext-001 th01-03 th02-02 ext-002 th03-01 th03-03 th03-04', ground: 'grass', road: 'avenue', pave: true, mat: [330, 402, '#c85a5a'], air: 'petal', bed: [190, 212],
    water: { kind: 'pond', x: 986, y: 520, rx: 110, ry: 44 },
    props: [['sakura', 82, 190], ['sakura', 330, 160], ['pine', 424, 146], ['pine', 776, 146], ['sakura', 866, 164], ['pine', 1118, 180], ['house', 190, 198], ['shrine', 600, 210], ['hut', 1000, 200], ['torii', 600, 548], ['sakura', 330, 382], ['lantern', 506, 316], ['lantern', 694, 316], ['lantern', 506, 470], ['lantern', 694, 470], ['teahouse', 860, 336], ['barrels', 1090, 330], ['fire', 170, 480]],
    places: [['pray', FRONT], ['sweep', duo(600, 392, 170)], ['flower', duo(330, 404, 90)], ['tea', duo(858, 352, 88)], ['cook', duo(170, 480, 150)], ['fish', banks({ kind: 'pond', x: 986, y: 520, rx: 110, ry: 44 })], ['play', duo(390, 540, 84)], ['stars', duo(1010, 420, 80)], ['read', duo(190, 296, 84)]],
  },
  {
    id: 'forest', name: ['魔法の森と香霖堂', 'Forest of Magic and Kourindou'], residents: 'th02-04 th05-03 th16-04 th19-02 kourindou-01 kourindou-02 sangetsusei-04 ibarakasen-02', ground: 'forest', road: 'trail', air: 'spark', bed: [190, 212],
    water: { kind: 'pond', x: 640, y: 520, rx: 96, ry: 40 }, plot: { kind: 'herbs', x: 930, y: 440, w: 180, h: 96 },
    props: [['darkPine', 82, 180], ['darkPine', 340, 166], ['darkPine', 450, 150], ['darkPine', 760, 150], ['darkPine', 860, 166], ['darkPine', 1122, 180], ['cottage', 190, 198], ['dollhouse', 600, 206], ['curio', 1000, 208], ['mushrooms', 97, 348], ['mushrooms', 402, 330], ['mushrooms', 806, 420], ['darkPine', 272, 436], ['statue', 1100, 340], ['whiteTable', 640, 336], ['fire', 170, 500], ['barrels', 860, 268]],
    places: [['mushroom', CORNER], ['mushroom', duo(402, 348, 74)], ['mushroom', duo(806, 438, 74)], ['read', SHOP], ['tea', duo(640, 352, 88)], ['craft', duo(600, 232, 90)], ['cook', duo(170, 500, 150)], ['field', [at(960, 478), at(1050, 520, 'west')]], ['water', shore({ kind: 'pond', x: 640, y: 520, rx: 96, ry: 40 })], ['pray', duo(1100, 362, 70)], ['play', duo(400, 548, 84)]],
  },
  {
    id: 'koumakan', name: ['紅魔館', 'Scarlet Devil Mansion'], residents: 'th06-08 th06-09 th06-07 th06-06 th06-05 th06-04 ext-033 ext-034 ext-035', ground: 'garden', road: 'avenue', air: 'petal', bed: [600, 226],
    plot: { kind: 'roses', x: 90, y: 420, w: 216, h: 120 }, water: { kind: 'pond', x: 970, y: 500, rx: 120, ry: 50 },
    props: [['pine', 82, 176], ['pineSmall', 170, 150], ['pine', 300, 160], ['pine', 900, 160], ['pineSmall', 1030, 150], ['pine', 1118, 178], ['mansion', 600, 217], ['fountain', 600, 420], ['ironGate', 600, 560], ['whiteTable', 300, 320], ['whiteTable', 900, 320], ['gasLamp', 480, 330], ['gasLamp', 720, 330], ['gasLamp', 480, 540], ['gasLamp', 720, 540]],
    places: [['sweep', WINGS], ['tea', duo(300, 336, 88)], ['read', duo(900, 336, 88)], ['water', duo(600, 446, 180)], ['field', [at(130, 470), at(200, 520), at(276, 456, 'west')]], ['train', duo(410, 420, 84)], ['cook', duo(1070, 300, 80)], ['fish', banks({ kind: 'pond', x: 970, y: 500, rx: 120, ry: 50 })], ['play', duo(420, 556, 84)], ['stars', duo(790, 440, 74)], ['music', duo(180, 260, 80)]],
  },
  {
    id: 'lake', name: ['霧の湖', 'Misty Lake'], residents: 'th06-03 th06-02 th14-01 th06-01 th07-01 th07-03 ext-005 th123-01', ground: 'grass', road: 'none', air: 'snow', bed: [1000, 212], water: LAKE,
    props: [['pine', 82, 176], ['pineSmall', 210, 156], ['pine', 330, 158], ['pine', 470, 150], ['pineSmall', 600, 150], ['pine', 740, 156], ['pine', 866, 158], ['pine', 1118, 178], ['hut', 1000, 198], ['sakura', 160, 330], ['boat', 760, 330], ['rock', 1080, 420], ['rock', 130, 480], ['mushrooms', 1090, 546]],
    places: [['fish', banks(LAKE)], ['water', shore(LAKE)], ['water', duo(400, 322, 84)], ['play', duo(560, 236, 84)], ['flower', duo(160, 352, 90)], ['cook', duo(1070, 340, 80)], ['tea', duo(800, 240, 80)], ['stars', duo(330, 220, 80)], ['mushroom', duo(1090, 562, 74)], ['music', duo(150, 560, 80)]],
  },
  {
    id: 'village', name: ['人間の里', 'Human Village'], residents: 'th08-03 gumon-01 suzunaan-01 suichouka-01 suzunaan-02 suzunaan-03 suzunaan-04 th14-02 th15-01 th15-02 th18-01 th155-01 th155-02 ext-026 ext-019 ext-023 ext-025 ext-024 th03-02 th02-03 th08-02 th135-01', ground: 'grass', road: 'plaza', air: 'leaf', bed: [190, 212],
    water: { kind: 'river', x: 920, y: 538, rx: 210, ry: 34 }, plot: { kind: 'crops', x: 60, y: 450, w: 192, h: 96 },
    props: [['house', 150, 196], ['tavern', 372, 200], ['school', 600, 206], ['bookshop', 828, 206], ['farmhouse', 1050, 198], ['teahouse', 332, 336], ['paperLamp', 262, 262], ['paperLamp', 482, 262], ['paperLamp', 716, 262], ['paperLamp', 940, 262], ['greenTree', 1070, 400], ['barrels', 470, 330], ['fire', 600, 441], ['drums', 90, 356]],
    places: [['read', duo(830, 234, 94)], ['read', FRONT], ['cook', duo(372, 232, 90)], ['tea', BENCH], ['cook', HEARTH], ['field', [at(96, 490), at(160, 530), at(226, 484, 'west')]], ['music', duo(92, 376, 84)], ['flower', duo(1070, 424, 90)], ['fish', [at(760, 484), at(850, 486, 'west')]], ['sweep', duo(1050, 236, 110)], ['play', duo(400, 548, 84)], ['stars', duo(580, 562, 74)], ['mushroom', duo(1010, 330, 74)]],
  },
  {
    id: 'himawari', name: ['太陽の畑と夢幻館', 'Garden of the Sun and Mugenkan'], residents: 'th04-04 th09-01 th16-01 th08-01 th04-03 th04-02 th04-05 th04-06 th04-01', ground: 'grass', road: 'trail', mirror: true, air: 'petal', bed: [600, 226],
    water: water('pond', { kind: 'pond', x: 980, y: 526, rx: 110, ry: 40 }), plot: { kind: 'sunflowers', x: 72, y: 408, w: 260, h: 138 },
    props: [['greenTree', 82, 176], ['sunflower', 200, 170], ['sunflower', 256, 176], ['sunflower', 312, 168], ['greenTree', 400, 160], ['greenTree', 800, 160], ['sunflower', 900, 170], ['sunflower', 956, 176], ['sunflower', 1012, 168], ['greenTree', 1118, 178], ['dreamhouse', 600, 217], ['whiteTable', 460, 350], ['sunflower', 100, 330], ['sunflower', 160, 340], ['sunflower', 220, 332], ['sunflower', 1080, 330], ['sunflower', 1020, 338], ['fire', 640, 470]],
    places: [['field', [at(110, 460), at(200, 520), at(290, 450, 'west')]], ['tea', duo(460, 366, 88)], ['flower', duo(160, 364, 120)], ['flower', duo(1050, 362, 90)], ['sweep', WINGS], ['cook', duo(640, 470, 150)], ['water', shore({ kind: 'pond', x: 980, y: 526, rx: 110, ry: 40 })], ['play', duo(800, 330, 84)], ['read', FRONT], ['stars', duo(450, 556, 74)]],
  },
  {
    id: 'myouren', name: ['命蓮寺', 'Myouren Temple'], residents: 'th12-07 th12-05 th12-03 th12-04 th13-01 th12-06 th12-01 th12-08 th13-07 th12-02 ibarakasen-03', ground: 'grass', road: 'avenue', pave: true, mirror: true, air: 'leaf', bed: [190, 212],
    water: water('pond', { kind: 'pond', x: 986, y: 520, rx: 110, ry: 44 }),
    props: [['pine', 82, 176], ['pine', 330, 158], ['pineSmall', 424, 146], ['pineSmall', 776, 146], ['pine', 866, 158], ['pine', 1118, 178], ['house', 190, 198], ['temple', 600, 217], ['bell', 990, 210], ['statue', 470, 300], ['statue', 730, 300], ['ginkgo', 300, 366], ['grave', 100, 440], ['grave', 160, 440], ['grave', 220, 440], ['grave', 130, 510], ['grave', 190, 510], ['fire', 600, 470], ['lantern', 480, 420], ['lantern', 720, 420]],
    places: [['pray', FRONT], ['pray', duo(160, 552, 110)], ['sweep', duo(600, 330, 170)], ['music', duo(990, 236, 110)], ['cook', duo(600, 470, 150)], ['flower', duo(300, 388, 90)], ['tea', duo(860, 330, 88)], ['fish', banks({ kind: 'pond', x: 986, y: 520, rx: 110, ry: 44 })], ['train', duo(960, 390, 90)], ['play', duo(390, 548, 84)], ['read', duo(190, 290, 84)], ['stars', duo(760, 556, 74)]],
  },
  {
    id: 'senkai', name: ['仙界の神霊廟と茨華仙の屋敷', 'Hermit Realms'], residents: 'th13-06 th13-05 th13-04 th13-03 th13-02 ibarakasen-01 ext-015 ext-017 ext-018', ground: 'cloud', road: 'avenue', pave: true, air: 'petal', bed: [1000, 214],
    water: water('silver', { kind: 'silver', x: 230, y: 510, rx: 140, ry: 48 }),
    props: [['cloud', 90, 170], ['peach', 220, 176], ['peach', 370, 160], ['cloud', 780, 150], ['peach', 860, 166], ['cloud', 1140, 180], ['mausoleum', 600, 217], ['eastern', 1000, 206], ['peach', 330, 360], ['peach', 900, 400], ['purpleTable', 1080, 340], ['rock', 100, 330], ['lantern', 500, 330], ['lantern', 700, 330], ['fire', 640, 470]],
    places: [['pray', FRONT], ['read', duo(1000, 238, 100)], ['tea', duo(1080, 356, 88)], ['flower', duo(330, 382, 90)], ['flower', duo(900, 422, 90)], ['train', duo(600, 370, 90)], ['cook', duo(640, 470, 150)], ['water', shore({ kind: 'silver', x: 230, y: 510, rx: 140, ry: 48 })], ['play', duo(1010, 530, 90)], ['stars', duo(470, 556, 74)]],
  },
  {
    id: 'eientei', name: ['永遠亭と迷いの竹林', 'Eientei and the Bamboo Forest'], residents: 'th08-07 th08-06 th08-05 th08-04 th08-08 th14-03', ground: 'bamboo', road: 'trail', mirror: true, air: 'leaf', bed: [600, 226],
    water: water('pond', { kind: 'pond', x: 930, y: 516, rx: 130, ry: 50 }), plot: { kind: 'herbs', x: 110, y: 430, w: 180, h: 96 },
    props: [['bamboo', 70, 188], ['bamboo', 150, 178], ['bamboo', 230, 184], ['bamboo', 320, 176], ['bamboo', 400, 182], ['bamboo', 800, 182], ['bamboo', 880, 176], ['bamboo', 970, 184], ['bamboo', 1050, 178], ['bamboo', 1130, 188], ['hall', 600, 210], ['bamboo', 90, 340], ['bamboo', 1100, 350], ['bamboo', 450, 420], ['mortar', 330, 330], ['lantern', 480, 290], ['lantern', 720, 290], ['fire', 650, 470], ['hut', 990, 330]],
    places: [['sweep', WINGS], ['mochi', duo(330, 346, 92)], ['tea', FRONT], ['field', [at(140, 470), at(220, 510, 'west')]], ['cook', duo(650, 470, 150)], ['read', duo(180, 260, 84)], ['fish', banks({ kind: 'pond', x: 930, y: 516, rx: 130, ry: 50 })], ['play', duo(420, 556, 84)], ['stars', duo(810, 400, 74)], ['craft', duo(820, 300, 80)]],
  },
  {
    id: 'mountain', name: ['守矢神社と妖怪の山', 'Moriya Shrine and Youkai Mountain'], residents: 'th10-06 th10-07 th10-08 bunkachou-book-01 th125-01 th10-05 th18-06 th18-05 th18-07 th10-04 th18-02 th10-03 th10-01 th10-02 ext-021 th123-02', ground: 'autumn', road: 'plaza', pave: true, air: 'maple', bed: [190, 212], water: RIVER, plot: { kind: 'crops', x: 72, y: 444, w: 192, h: 96 },
    props: [['maple', 82, 180], ['ginkgo', 330, 160], ['maple', 424, 150], ['ginkgo', 776, 150], ['maple', 866, 164], ['maple', 1118, 180], ['farmhouse', 190, 198], ['moriya', 600, 217], ['lab', 1000, 206], ['pillar', 430, 300], ['pillar', 500, 280], ['pillar', 700, 280], ['pillar', 770, 300], ['workbench', 1080, 330], ['maple', 900, 372], ['teahouse', 280, 336], ['fire', 560, 448]],
    places: [['pray', FRONT], ['sweep', duo(600, 330, 120)], ['craft', duo(1080, 350, 100)], ['read', duo(1000, 238, 94)], ['flower', duo(900, 396, 90)], ['tea', duo(280, 352, 88)], ['cook', duo(560, 448, 150)], ['field', [at(110, 484), at(180, 524), at(240, 476, 'west')]], ['fish', [at(644, 520), at(740, 470)]], ['play', duo(390, 556, 84)], ['mushroom', duo(97, 300, 74)], ['stars', duo(540, 556, 74)]],
  },
  {
    id: 'sanctuary', name: ['聖域と虹龍洞', 'The Sanctuary and Rainbow Dragon Cave'], residents: 'th18-03 th19-01 th16-02 th20-01 th20-02 th20-03 th20-04 th20-05 th20-06 th18-04 th18-08', ground: 'ruins', road: 'avenue', mirror: true, air: 'spark', bed: [190, 212],
    water: water('river', { kind: 'river', x: 960, y: 520, rx: 170, ry: 46 }),
    props: [['greenTree', 82, 180], ['greenTree', 330, 160], ['greenTree', 860, 164], ['greenTree', 1118, 180], ['hut', 190, 196], ['pyramid', 600, 212], ['crystal', 960, 200], ['crystal', 1030, 210], ['crystal', 1070, 330], ['statue', 460, 300], ['statue', 740, 300], ['rock', 330, 350], ['rock', 120, 360], ['mushrooms', 110, 500], ['fire', 600, 460], ['ghostFire', 480, 420], ['ghostFire', 720, 420]],
    places: [['pray', FRONT], ['sweep', duo(600, 336, 190)], ['craft', duo(1000, 246, 100)], ['cook', duo(600, 460, 150)], ['tea', duo(330, 372, 90)], ['mushroom', duo(110, 518, 74)], ['fish', [at(764, 520), at(900, 454)]], ['train', duo(960, 390, 90)], ['play', duo(390, 556, 84)], ['read', duo(190, 290, 84)], ['stars', duo(740, 562, 74)]],
  },
  {
    id: 'mayohiga', name: ['八雲の家とマヨヒガ', 'The Yakumo House and Mayohiga'], residents: 'th07-10 th07-09 th07-02', ground: 'grass', road: 'trail', air: 'leaf', bed: [600, 226],
    water: water('pond', { kind: 'pond', x: 300, y: 520, rx: 120, ry: 44 }), plot: { kind: 'crops', x: 880, y: 440, w: 192, h: 96 },
    props: [...back('greenTree', 'pineSmall'), ['farmhouse', 600, 206], ['hut', 200, 196], ['hut', 1000, 196], ['teahouse', 420, 330], ['sakura', 830, 350], ['barrels', 1090, 300], ['fire', 600, 450], ['doorViolet', 110, 340]],
    places: [['sweep', WINGS], ['tea', duo(420, 346, 88)], ['read', FRONT], ['flower', duo(830, 372, 90)], ['cook', duo(600, 450, 150)], ['fish', banks({ kind: 'pond', x: 300, y: 520, rx: 120, ry: 44 })], ['field', [at(910, 478), at(1000, 520, 'west')]], ['play', duo(700, 556, 84)], ['stars', duo(230, 390, 74)]],
  },
  {
    id: 'hakugyokurou', name: ['白玉楼', 'Hakugyokurou'], residents: 'th07-08 th07-07 th07-04 th07-05 th07-06', ground: 'garden', road: 'avenue', pave: true, mat: [330, 402, '#8a78b8'], air: 'ghost', bed: [600, 226],
    water: water('pond', { kind: 'pond', x: 960, y: 510, rx: 130, ry: 50 }), plot: { kind: 'sand', x: 76, y: 446, w: 240, h: 100 },
    props: [['saigyou', 90, 190], ['saigyou', 220, 172], ['saigyou', 370, 164], ['saigyou', 830, 164], ['saigyou', 980, 172], ['saigyou', 1112, 190], ['hall', 600, 210], ['saigyou', 330, 382], ['lantern', 480, 300], ['lantern', 720, 300], ['lantern', 480, 440], ['lantern', 720, 440], ['purpleTable', 900, 330], ['drums', 1090, 340], ['fire', 600, 500]],
    places: [['tea', FRONT], ['flower', duo(330, 404, 90)], ['tea', duo(900, 346, 88)], ['music', duo(1090, 360, 90)], ['train', duo(600, 360, 90)], ['sweep', [at(110, 486), at(280, 520, 'west')]], ['cook', duo(600, 500, 150)], ['fish', banks({ kind: 'pond', x: 960, y: 510, rx: 130, ry: 50 })], ['play', duo(420, 560, 74)], ['stars', duo(160, 290, 80)]],
  },
  {
    id: 'kishinjou', name: ['輝針城', 'Shining Needle Castle'], residents: 'th14-07 th14-06 th14-04 th14-05 th14-08', ground: 'cloud', road: 'plaza', mirror: true, air: 'spark', bed: [190, 212],
    water: water('silver', { kind: 'silver', x: 962, y: 514, rx: 130, ry: 50 }),
    props: [['cloud', 82, 160], ['cloud', 360, 140], ['cloud', 850, 140], ['cloud', 1120, 160], ['hut', 190, 196], ['castle', 600, 216], ['drums', 1000, 210], ['paperLamp', 470, 320], ['paperLamp', 730, 320], ['drums', 300, 340], ['cloud', 120, 470], ['fire', 600, 441], ['barrels', 860, 360]],
    places: [['music', duo(1000, 236, 100)], ['music', duo(300, 360, 100)], ['cook', HEARTH], ['tea', duo(860, 380, 92)], ['craft', duo(600, 290, 110)], ['water', shore({ kind: 'silver', x: 962, y: 514, rx: 130, ry: 50 })], ['play', duo(400, 548, 84)], ['train', duo(180, 300, 84)], ['stars', SKY], ['read', duo(1080, 400, 74)]],
  },
  {
    id: 'heaven', name: ['天界', 'Heaven'], residents: 'th105-02 th105-01 ext-031', ground: 'cloud', road: 'trail', air: 'petal', bed: [600, 226],
    water: water('silver', { kind: 'silver', x: 290, y: 500, rx: 150, ry: 54 }),
    props: [['cloud', 90, 170], ['peach', 230, 172], ['cloud', 380, 140], ['cloud', 820, 140], ['peach', 970, 172], ['cloud', 1120, 180], ['eastern', 600, 208], ['peach', 330, 344], ['peach', 850, 364], ['pillar', 480, 300], ['pillar', 720, 300], ['purpleTable', 1060, 330], ['rock', 1080, 500], ['fire', 640, 450]],
    places: [['tea', duo(1060, 346, 88)], ['flower', duo(330, 366, 90)], ['flower', TREE], ['read', FRONT], ['fish', banks({ kind: 'silver', x: 290, y: 500, rx: 150, ry: 54 })], ['cook', duo(640, 450, 150)], ['music', duo(970, 240, 90)], ['play', duo(900, 540, 90)], ['stars', duo(620, 556, 74)], ['train', duo(230, 250, 90)]],
  },
  {
    id: 'backdoor', name: ['後戸の国', 'Land of the Back Door'], residents: 'th16-07 th16-05 th16-06', ground: 'violet', road: 'none', air: 'spark', bed: [600, 218], tint: [214, 200, 255, 0.5],
    props: [['doorRed', 90, 180], ['doorBlue', 190, 170], ['doorGold', 290, 176], ['doorGreen', 390, 166], ['doorViolet', 490, 172], ['doorGold', 600, 196], ['doorBlue', 710, 172], ['doorRed', 810, 166], ['doorViolet', 910, 176], ['doorGreen', 1010, 170], ['doorGold', 1110, 180], ['doorGreen', 160, 380], ['doorRed', 1040, 390], ['doorBlue', 420, 520], ['doorViolet', 830, 510], ['drums', 330, 330], ['purpleTable', 600, 360], ['ghostFire', 480, 300], ['ghostFire', 720, 300], ['fire', 620, 500]],
    places: [['tea', duo(600, 376, 88)], ['music', duo(330, 350, 100)], ['play', duo(860, 330, 90)], ['play', duo(250, 480, 90)], ['cook', duo(620, 500, 150)], ['sweep', duo(600, 236, 200)], ['read', duo(1040, 412, 90)], ['stars', duo(960, 540, 80)]],
  },
  {
    id: 'chireiden', name: ['地霊殿と旧都', 'Palace of Earth Spirits and the Old Capital'], residents: 'th11-05 th11-08 th11-06 th11-07 th11-04 th11-03 th11-01 th11-02 chireikiden-01 th175-01 th19-03', ground: 'cavern', road: 'plaza', air: 'ember', bed: [190, 212], tint: [206, 176, 206, 0.8],
    water: water('spring'), plot: { kind: 'violets', x: 96, y: 430, w: 198, h: 104 },
    props: [['rock', 82, 170], ['deadTree', 330, 160], ['rock', 424, 140], ['rock', 776, 140], ['deadTree', 866, 160], ['rock', 1118, 170], ['tavern', 190, 200], ['chireiden', 600, 217], ['house', 1000, 198], ['paperLamp', 300, 262], ['paperLamp', 890, 262], ['paperLamp', 440, 320], ['paperLamp', 760, 320], ['barrels', 330, 332], ['purpleTable', 960, 350], ['deadTree', 90, 350], ['fire', 600, 441]],
    places: [['sweep', WINGS], ['cook', duo(330, 352, 92)], ['tea', duo(960, 366, 88)], ['cook', HEARTH], ['bath', shore(POND)], ['bath', banks(POND)], ['field', FIELD], ['read', FRONT], ['play', PLAY], ['train', duo(1000, 238, 100)], ['music', duo(90, 372, 74)], ['stars', SKY]],
  },
  {
    id: 'hell', name: ['地獄と三途の川', 'Hell and the Sanzu River'], residents: 'th09-03 th09-02 th17-02 th17-01 th17-03 th19-04 th19-05 th15-07 th17-04 th17-07 th17-06 th17-05 ext-008 ext-009 ext-010 th01-08', ground: 'hell', road: 'avenue', mirror: true, air: 'ember', bed: [190, 212], tint: [236, 196, 206, 0.6],
    water: { kind: 'river', x: 860, y: 500, rx: 270, ry: 62 }, plot: { kind: 'lilies', x: 80, y: 420, w: 230, h: 120 },
    props: [['deadTree', 82, 176], ['rock', 330, 150], ['deadTree', 424, 160], ['deadTree', 776, 160], ['rock', 866, 150], ['deadTree', 1118, 176], ['house', 190, 198], ['court', 600, 217], ['stones', 980, 210], ['stones', 1050, 220], ['stones', 920, 330], ['stones', 1090, 350], ['boat', 760, 404], ['statue', 460, 300], ['statue', 740, 300], ['ghostFire', 400, 270], ['ghostFire', 860, 270], ['fire', 440, 450], ['deadTree', 330, 360]],
    places: [['pray', FRONT], ['craft', duo(1010, 246, 110)], ['craft', duo(1000, 372, 84)], ['tea', duo(330, 382, 90)], ['cook', duo(440, 450, 150)], ['field', [at(120, 470), at(200, 520), at(280, 456, 'west')]], ['fish', [at(800, 420), at(900, 420, 'west')]], ['sweep', WINGS], ['train', duo(600, 370, 90)], ['music', duo(190, 290, 84)], ['play', duo(400, 552, 84)], ['stars', duo(100, 330, 74)]],
  },
  {
    id: 'moon', name: ['月の都と夢の通い路', 'Lunar Capital and the Dream Passage'], residents: 'bougetsushou-01 bougetsushou-02 th15-04 bougetsushou-03 th15-06 th15-03 ext-011', ground: 'lunar', road: 'avenue', pave: true, air: 'spark', bed: [600, 226], tint: [196, 202, 246, 0.6],
    water: water('silver', { kind: 'silver', x: 900, y: 500, rx: 230, ry: 64 }), plot: { kind: 'sand', x: 80, y: 440, w: 220, h: 100 },
    props: [['peach', 90, 184], ['crystal', 200, 160], ['peach', 330, 168], ['peach', 870, 168], ['crystal', 1000, 160], ['peach', 1110, 184], ['moonpalace', 600, 217], ['peach', 330, 360], ['mortar', 180, 330], ['gasLamp', 480, 310], ['gasLamp', 720, 310], ['purpleTable', 940, 340], ['fire', 540, 500], ['doorViolet', 1100, 330]],
    places: [['mochi', duo(180, 346, 92)], ['train', duo(600, 360, 90)], ['flower', duo(330, 382, 90)], ['tea', duo(940, 356, 88)], ['read', FRONT], ['sweep', WINGS], ['cook', duo(540, 500, 150)], ['water', shore({ kind: 'silver', x: 900, y: 500, rx: 230, ry: 64 })], ['play', duo(370, 560, 74)], ['stars', duo(190, 250, 90)]],
  },
  {
    id: 'makai', name: ['魔界', 'Makai'], residents: 'th05-07 th05-06 th05-01 th05-02 th05-04 th05-05 th01-04 th01-05 th01-06 th01-07', ground: 'violet', road: 'plaza', air: 'spark', bed: [600, 226], tint: [226, 206, 250, 0.5], mirror: true,
    water: water('magic'), plot: { kind: 'roses', x: 96, y: 426, w: 198, h: 114 },
    props: [['crystal', 82, 176], ['crystal', 200, 164], ['crystal', 330, 170], ['crystal', 870, 170], ['crystal', 1000, 164], ['crystal', 1118, 176], ['makai', 600, 217], ['whiteTable', 332, 336], ['crystal', 845, 340], ['gasLamp', 490, 320], ['gasLamp', 710, 320], ['ironGate', 1020, 330], ['fire', 600, 441], ['crystal', 90, 340]],
    places: [['sweep', WINGS], ['tea', BENCH], ['read', FRONT], ['flower', duo(845, 362, 90)], ['cook', HEARTH], ['field', FIELD], ['water', shore(POND)], ['fish', banks(POND)], ['play', PLAY], ['stars', SKY], ['train', duo(1020, 360, 100)], ['music', duo(190, 250, 90)]],
  },
  {
    id: 'outside', name: ['外の世界', 'The Outside World'], residents: 'th145-01 hifuu-01 hifuu-02 ext-032 th03-06 th03-05 th03-07 th03-08', ground: 'asphalt', road: 'plaza', air: 'leaf', bed: [190, 212],
    water: water('pond', { kind: 'pond', x: 962, y: 514, rx: 130, ry: 50 }), plot: { kind: 'violets', x: 96, y: 440, w: 198, h: 90 },
    props: [['ginkgo', 82, 180], ['ginkgo', 330, 160], ['ginkgo', 866, 160], ['ginkgo', 1118, 180], ['house', 190, 198], ['campus', 600, 212], ['lab', 1000, 206], ['vending', 420, 270], ['vending', 460, 270], ['streetLamp', 510, 330], ['streetLamp', 700, 330], ['whiteTable', 332, 350], ['ginkgo', 845, 364], ['fountain', 600, 440], ['streetLamp', 770, 480], ['streetLamp', 400, 480]],
    places: [['read', FRONT], ['tea', duo(332, 366, 88)], ['tea', duo(440, 294, 80)], ['craft', duo(1000, 238, 94)], ['flower', TREE], ['water', duo(600, 466, 180)], ['field', [at(126, 474), at(204, 514), at(270, 466, 'west')]], ['fish', banks({ kind: 'pond', x: 962, y: 514, rx: 130, ry: 50 })], ['cook', duo(1080, 330, 90)], ['play', PLAY], ['stars', SKY], ['music', duo(150, 300, 84)]],
  },
];

const HOME_OF = new Map(MAPS.flatMap((m) => m.residents.split(' ').filter(Boolean).map((id) => [id, m.id] as const)));
/** その人物に縁のある場所のID */
export const homeOf = (id: string): string | undefined => HOME_OF.get(id);
export const findMap = (id: string): MapSpec | undefined => MAPS.find((m) => m.id === id);
