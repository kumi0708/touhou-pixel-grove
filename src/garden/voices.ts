import type { PlaceId, Text, Topic } from './world.ts';

/**
 * 箱庭での話しぶり。せりふはすべてこのサイトのために書いたもので、原作の文章は使っていない。
 * 鍵は台帳のID。載っていない人物は casual になる。
 */
export type Tone = 'polite' | 'casual' | 'lively' | 'elder' | 'dreamy' | 'blunt' | 'mute';

const TONES: Record<Exclude<Tone, 'casual'>, string> = {
  polite: 'th02-03 th05-06 th06-02 th06-04 th06-05 th06-07 th07-04 th07-07 th07-09 th08-05 th08-06 th09-03 th10-01 th10-03 th10-05 th10-06 th105-01 th11-05 th12-03 th12-06 th12-07 th125-01 th14-01 th14-04 th15-04 th16-03 th16-04 th16-06 th17-03 th17-05 th18-02 th18-05 th18-07 th19-02 th20-03 th20-05 kourindou-01 bunkachou-book-01 gumon-01 bougetsushou-01 bougetsushou-02 bougetsushou-03 ibarakasen-01 suzunaan-02 suichouka-01 ext-033 ext-034',
  lively: 'th02-02 th03-01 th03-05 th03-07 th04-02 th05-02 th05-04 th06-03 th07-02 th07-03 th07-05 th08-01 th08-02 th08-04 th10-02 th10-04 th11-06 th11-07 th12-02 th12-05 th13-01 th14-05 th14-07 th145-01 th15-01 th15-02 th15-05 th16-01 th16-05 th155-01 th17-07 th18-01 th19-01 th19-03 th20-06 sangetsusei-01 sangetsusei-03 sangetsusei-04 suzunaan-01 suzunaan-03 hifuu-01 ibarakasen-02 ibarakasen-03 ext-011',
  elder: 'th02-01 th06-08 th10-07 th10-08 th075-01 th13-05 th13-06 th13-07 th16-07 th18-06 th19-05 th01-08 th20-01 suzunaan-04 ext-024 ext-026 ext-031',
  dreamy: 'th01-05 th01-06 th01-07 th03-03 th04-04 th04-05 th04-06 th05-07 th06-01 th06-09 th07-01 th07-08 th07-10 th09-01 th11-01 th11-08 th13-02 th135-01 th15-03 th155-02 th17-01 th17-02 th18-04 th20-04 sangetsusei-02 kourindou-02 hifuu-02 chireikiden-01 ext-005 ext-032',
  blunt: 'th01-02 th02-04 th03-06 th06-06 th08-03 th08-08 th11-04 th12-01 th13-04 th14-02 th14-06 th15-06 th16-02 th17-04 th175-01 th18-03 th18-08 th19-04 th20-02 ext-015',
  mute: 'th01-03 th01-04 th03-08 th12-04 th123-01 th123-02 ext-001 ext-002 ext-008 ext-009 ext-010 ext-017 ext-018 ext-019 ext-021 ext-023 ext-025 ext-035',
};
const TONE_OF = new Map(Object.entries(TONES).flatMap(([tone, ids]) => ids.split(' ').map((id) => [id, tone as Tone] as const)));
export const toneOf = (id: string): Tone => TONE_OF.get(id) ?? 'casual';
/** 書き間違いを検査するための、話しぶりを決めた全ID */
export const TONED_IDS: readonly string[] = [...TONE_OF.keys()];

/** よく足を運ぶ場所 */
const HAUNTS: Partial<Record<PlaceId, string>> = {
  bath: 'th11-04 th11-06 th11-05 th11-02', train: 'th13-04 th07-07 th06-04 bougetsushou-02 th17-05 th17-07 th13-05 ext-008', music: 'th07-04 th07-05 th07-06 th14-04 th14-05 th14-08 th13-01 th135-01', mochi: 'th08-05 th08-04 bougetsushou-03', craft: 'th10-04 th18-02 th05-03 th17-01 th17-06 th18-04 th18-08 th03-06 th03-05 kourindou-01 th14-06',
  sweep: 'th01-01 th06-07 th07-07 th13-01 ext-033', pray: 'th10-06 th10-07 th16-03 th12-06 th12-07 ext-001 th13-06 th17-03',
  mushroom: 'th02-04 th05-03 th16-02 th16-04', fish: 'ext-021 ext-010 th10-08 th06-03 th12-05 th09-02 th14-01', water: 'th14-01 th06-02 th07-01 th123-01',
  read: 'th06-06 th08-03 gumon-01 suzunaan-01 kourindou-02 hifuu-01 hifuu-02', tea: 'th03-07 th06-08 th07-10 th05-07 th08-07 ibarakasen-01 th15-03',
  cook: 'th15-02 th15-01 th06-01 th07-08 th075-01 th11-04 th08-02 th08-08 suichouka-01 th155-02 th175-01', field: 'th10-02 th10-01 th04-04 ext-034',
  flower: 'th04-04 th09-01 th07-03 ext-005 th07-08', play: 'th16-05 th06-09 th07-02 th08-01 sangetsusei-01 suzunaan-03 th15-05 th11-07', stars: 'th15-06 th08-06 bougetsushou-01 sangetsusei-02 sangetsusei-03',
};
const HAUNT_OF = new Map(Object.entries(HAUNTS).flatMap(([place, ids]) => ids!.split(' ').map((id) => [id, place as PlaceId] as const)));
export const hauntOf = (id: string): PlaceId | undefined => HAUNT_OF.get(id);

type Pair = readonly [open: Text, reply: Text];
/** 話しかける側と、答える側。どの話しぶりどうしでもつながるように書く。 */
export const LINES: Record<Exclude<Tone, 'mute'>, Record<Topic, Pair> & { bye: Text }> = {
  polite: {
    meet: [['おや、お散歩ですか？', 'Oh, out for a walk?'], ['ええ、少し休んでいたところです', 'Yes, I was just taking a break.']],
    food: [['いい匂いがしますね', 'Something smells lovely.'], ['よろしければ、ご一緒にどうぞ', 'Please, join me if you like.']],
    tea: [['お茶が入りましたよ', 'The tea is ready.'], ['いただきます。ほっとしますね', 'Thank you. That is soothing.']],
    flower: [['見事に咲きましたね', 'They bloomed beautifully.'], ['ええ、つい見とれてしまいます', 'Yes, I could watch all day.']],
    book: [['その本、面白いですか？', 'Is that book any good?'], ['はい。続きが気になって…', 'Yes. I must know what happens next.']],
    fish: [['水がきらきらしていますね', 'The water is sparkling.'], ['風も涼しくて、落ち着きます', 'And the breeze is so calming.']],
    shrine: [['きれいに掃除されていますね', 'It is kept so clean here.'], ['気持ちまで整いますね', 'It clears the mind, too.']],
    night: [['静かな夜ですね', 'What a quiet night.'], ['明かりが暖かく見えます', 'The lights look so warm.']],
    rumor: [['最近、変わったことはありますか？', 'Anything unusual lately?'], ['平和そのものですよ', 'All perfectly peaceful.']],
    bye: ['では、またのちほど', 'See you later, then.'],
  },
  casual: {
    meet: [['あ、ちょうどいいところに', 'Oh, good timing.'], ['なに？ 暇だからいいけど', 'What is it? I am free anyway.']],
    food: [['おなか空かない？', 'Are you hungry?'], ['空いた。何か食べよう', 'Starving. Let us eat.']],
    tea: [['お茶飲んでく？', 'Want some tea?'], ['うん、もらおうかな', 'Sure, I will have some.']],
    flower: [['花、散るの早いよね', 'The petals fall so fast.'], ['だから今のうちに見ておくの', 'So look while you can.']],
    book: [['何読んでるの？', 'What are you reading?'], ['内緒。あとで貸してあげる', 'Secret. I will lend it later.']],
    fish: [['釣れた？', 'Catch anything?'], ['ぜんぜん。でも悪くないよ', 'Nope. Still nice, though.']],
    shrine: [['お願いごと、した？', 'Did you make a wish?'], ['したよ。中身は言わない', 'I did. Not telling.']],
    night: [['まだ起きてるんだ', 'Still awake?'], ['そっちこそ。眠くないの？', 'Look who is talking. Not sleepy?']],
    rumor: [['なにか面白い話ない？', 'Heard anything fun?'], ['あったら私が聞きたい', 'I was about to ask you.']],
    bye: ['じゃ、またあとで', 'Well, later.'],
  },
  lively: {
    meet: [['やっほー！ 何してるの？', 'Hey! What are you up to?'], ['見つかっちゃった！ 遊ぼう！', 'You found me! Let us play!']],
    food: [['ねえねえ、半分こしよう！', 'Hey, let us share!'], ['やったー！ 大きいほうがいい！', 'Yay! I want the big half!']],
    tea: [['お団子もあるよ！', 'There are dumplings, too!'], ['食べる食べる！', 'Yes, yes, yes!']],
    flower: [['見て！ 花びらつかまえた！', 'Look! I caught a petal!'], ['すごい！ 私もやる！', 'Wow! Me too!']],
    book: [['絵がいっぱいの本ある？', 'Any books with lots of pictures?'], ['あるある！ いっしょに見よう！', 'Yes! Let us look together!']],
    fish: [['今、大きいのがいた！', 'I just saw a huge one!'], ['どこどこ！？', 'Where, where?!']],
    shrine: [['鈴、鳴らしてもいい？', 'Can I ring the bell?'], ['せーので鳴らそう！', 'On three, together!']],
    night: [['夜ってわくわくするね！', 'Nights are so exciting!'], ['寝るのがもったいない！', 'Too good to sleep through!']],
    rumor: [['すごいもの見つけたんだ！', 'I found something amazing!'], ['えっ、なになに！？', 'What? What is it?!']],
    bye: ['またね！ ばいばーい！', 'See you! Bye-bye!'],
  },
  elder: {
    meet: [['ほう、元気そうで何より', 'Good, you look well.'], ['うむ。歩くのはよいものだ', 'Indeed. Walking does one good.']],
    food: [['ひとつ、つまんでいかんか', 'Care for a bite?'], ['では遠慮なくいただこう', 'Then I shall not hold back.']],
    tea: [['茶の時間としよう', 'Time for tea.'], ['うむ、よい香りだ', 'Ah, a fine aroma.']],
    flower: [['何度見ても飽きぬものだ', 'One never tires of this.'], ['今年の花は、とくによい', 'This year they are finest.']],
    book: [['ずいぶん古い本だな', 'That is quite an old book.'], ['古いものほど味がある', 'The older, the richer.']],
    fish: [['水面が鏡のようだ', 'The water is like a mirror.'], ['急がぬのが、釣りのこつよ', 'Patience is the trick.']],
    shrine: [['ここは昔から気がよい', 'This place always felt right.'], ['手を合わせておくとしよう', 'Let us offer a prayer.']],
    night: [['よい月夜になりそうだ', 'It will be a fine moon.'], ['夜はこれからよ', 'The night is young.']],
    rumor: [['近ごろの若い者は元気だな', 'The young are lively these days.'], ['見ていて退屈せんよ', 'Never dull to watch.']],
    bye: ['では、また会おう', 'Until we meet again.'],
  },
  dreamy: {
    meet: [['ふふ、いい風…', 'Mm, what a nice breeze...'], ['ほんと、眠くなりそう', 'It really makes me drowsy.']],
    food: [['あったかいもの、食べたいな', 'I feel like something warm.'], ['いいわね、ゆっくり食べましょ', 'Nice. Let us take our time.']],
    tea: [['湯気を見てるの', 'I am watching the steam.'], ['お茶、冷めちゃうわよ？', 'Your tea will get cold, you know?']],
    flower: [['ひらひら…夢みたい', 'Fluttering... like a dream.'], ['もう少し、ここにいましょう', 'Let us stay a little longer.']],
    book: [['このお話、終わらないの', 'This story never ends.'], ['終わらないほうが、すてき', 'It is lovelier that way.']],
    fish: [['お魚も、お昼寝かな', 'Maybe the fish are napping.'], ['起こさないであげましょ', 'Let us not wake them.']],
    shrine: [['鈴の音、きれいね', 'The bell sounds pretty.'], ['耳をすますと、まだ聞こえる', 'Listen, you can still hear it.']],
    night: [['星、数えてたの', 'I was counting stars.'], ['いくつまで数えた？', 'How far did you get?']],
    rumor: [['ふしぎな夢を見たわ', 'I had a strange dream.'], ['続き、今夜見られるといいね', 'I hope you see the rest tonight.']],
    bye: ['またね…ふわぁ', 'See you... *yawn*'],
  },
  blunt: {
    meet: [['よう、調子はどうだ？', 'Hey, how is it going?'], ['まあまあだな', 'Not bad.']],
    food: [['それ、うまそうだな', 'That looks good.'], ['やらんぞ。…一口だけな', 'Not sharing. ...One bite.']],
    tea: [['たまには休めよ', 'Take a break sometimes.'], ['今まさに休んでる', 'That is what I am doing.']],
    flower: [['悪くない眺めだ', 'Not a bad view.'], ['ああ、今日は当たりの日だ', 'Yeah, we picked a good day.']],
    book: [['難しそうな本だな', 'Looks like a tough book.'], ['慣れれば読める', 'You get used to it.']],
    fish: [['手ごたえはあるか？', 'Any bites?'], ['静かに。逃げるだろう', 'Quiet. You will scare them.']],
    shrine: [['何を願ったんだ？', 'What did you wish for?'], ['願うより動くほうが早い', 'Doing beats wishing.']],
    night: [['夜は頭が冴えるな', 'I think better at night.'], ['同感だ。静かでいい', 'Same. It is quiet.']],
    rumor: [['何か企んでるだろう', 'You are plotting something.'], ['人聞きの悪いことを言うな', 'That is slander.']],
    bye: ['じゃあな', 'Later.'],
  },
};
export const MUTE: readonly Text[] = [['♪', '♪'], ['！', '!'], ['……', '...'], ['？', '?']];

type Talk = readonly (readonly [who: 0 | 1, ja: string, en: string])[];
/** この2人だけの会話。0 が左に書いた人物。 */
export const PAIRS: Record<string, readonly Talk[]> = {
  'th01-01|th02-04': [
    [[1, 'よう霊夢、きのこ取れたぞ', 'Hey Reimu, I found mushrooms.'], [0, 'それ、本当に食べられるの？', 'Are those actually edible?'], [1, '半分くらいは大丈夫だ', 'About half of them.'], [0, '残り半分を先に教えて', 'Tell me about the other half first.']],
    [[0, 'ひまなら掃除を手伝って', 'If you are free, help me sweep.'], [1, '落ち葉で焼き芋するなら手伝うぜ', 'Sure, if we roast sweet potatoes.'], [0, '…それ、いい案ね', '...That is a good idea.']],
  ],
  'th01-01|th06-08': [[[1, '今日は日傘がいらないわね', 'No parasol needed today.'], [0, '箱庭だと平気なのね', 'So you are fine in here.'], [1, '細かいことは気にしないの', 'Do not fuss over details.']]],
  'th01-01|th06-03': [[[1, '池を凍らせていい？', 'Can I freeze the pond?'], [0, '魚が困るからだめ', 'No, the fish would mind.'], [1, 'じゃあ、すみっこだけ！', 'Just the corner, then!']]],
  'th01-01|th06-01': [[[1, 'おなかすいたー', 'I am hungry.'], [0, 'お芋なら焚き火のところよ', 'There are potatoes by the fire.'], [1, 'わーい、行ってくる', 'Yay, off I go.']]],
  'th01-01|th07-07': [[[1, '掃き掃除のこつ、教えてください', 'Please teach me how to sweep well.'], [0, '休み休みやること', 'Take plenty of breaks.'], [1, 'なるほど…？', 'I see...?']]],
  'th01-01|th07-10': [[[1, 'お茶のおかわり、いただける？', 'May I have more tea?'], [0, 'いつから座ってたの', 'How long have you been here?'], [1, 'さあ、さっきからかしら', 'Oh, a little while.']]],
  'th02-04|th05-03': [[[0, 'なあ、その人形踊れるか？', 'Hey, can that doll dance?'], [1, '踊れるけど、あなたよりずっと上手よ', 'It can, and far better than you.'], [0, '言ったな、勝負だ', 'Oh, you are on.']]],
  'th02-04|th06-06': [[[0, '借りた本なら大事にしてるぜ', 'I am taking good care of the book.'], [1, '返す日を聞いているの', 'I asked when you will return it.'], [0, 'いい天気だなあ', 'Lovely weather, huh.']]],
  'th02-04|th06-09': [[[1, 'ねえ、今日は何して遊ぶ？', 'So, what shall we play today?'], [0, 'かくれんぼだ。壊すのはなしな', 'Hide and seek. No breaking things.'], [1, 'じゃあ魔理沙が鬼ね！', 'Then you are it!']]],
  'th02-04|th06-03': [[[1, 'あたいのほうが速いよ！', 'I am faster than you!'], [0, 'じゃあ鳥居まで競走だ', 'Then race me to the torii.'], [1, 'もう走ってる！', 'I am already running!']]],
  'th06-07|th06-08': [
    [[1, '咲夜、お茶の時間よ', 'Sakuya, it is tea time.'], [0, 'もうご用意してあります', 'It is already prepared.'], [1, 'さすがね。…これ、何茶？', 'Impressive. ...What tea is this?'], [0, '畑のとれたてです', 'Fresh from the field.']],
  ],
  'th06-08|th06-09': [[[1, 'お姉さま、花びらついてる', 'Sister, you have a petal on you.'], [0, '飾りよ。似合うでしょう？', 'It is decoration. Suits me, no?'], [1, 'じゃあ、もっとのせてあげる！', 'Then I will add more!']]],
  'th06-07|th06-09': [[[1, '咲夜、おやつまだ？', 'Sakuya, is it snack time yet?'], [0, 'お芋が焼けたらお呼びします', 'I will call you when the potatoes are done.'], [1, 'もう焼けたにおいがする！', 'They smell done already!']]],
  'th06-07|th07-07': [[[0, '庭仕事、お疲れさま', 'Good work in the garden.'], [1, 'そちらこそ。休めていますか？', 'You too. Are you getting any rest?'], [0, '今がその時間よ', 'This is my rest.']]],
  'th06-01|th06-03': [[[1, 'ルーミア、氷いる？', 'Rumia, want some ice?'], [0, 'たべられる？', 'Can I eat it?'], [1, 'かじると冷たいよ！', 'It is cold when you bite!']]],
  'th06-02|th06-03': [[[0, 'チルノちゃん、走ると危ないよ', 'Careful running, Cirno.'], [1, '平気！ 転ぶ前に飛ぶから！', 'I am fine! I will fly before I fall!']]],
  'th07-07|th07-08': [[[1, '妖夢、お団子はあと何本？', 'Youmu, how many dumplings are left?'], [0, 'さっき全部召し上がりました', 'You just ate all of them.'], [1, 'あら、不思議ねえ', 'My, how mysterious.']]],
  'th07-09|th07-10': [[[0, '紫様、そろそろ起きる時間です', 'Lady Yukari, time to be up.'], [1, '起きて散歩しているでしょう？', 'I am up and walking, am I not?'], [0, '目が半分閉じています', 'Your eyes are half closed.']]],
  'th07-02|th07-09': [[[0, '藍さま！ 魚がいました！', 'Lady Ran! I saw a fish!'], [1, 'よく見つけたな。えらいぞ', 'Well spotted. Good job.']]],
  'th08-07|th08-08': [[[0, 'また会ったわね', 'We meet again.'], [1, '今日は芋を焼くだけだ', 'I am only roasting potatoes today.'], [0, 'では一時休戦ね。大きいのを', 'A truce, then. A big one, please.']]],
  'th11-05|th11-08': [[[1, 'お姉ちゃん、うしろだよ', 'Behind you, sister.'], [0, 'いつからいたの？', 'How long were you there?'], [1, 'お茶を半分飲むあいだ', 'About half a cup of tea.']]],
  'th11-06|th11-07': [[[1, 'おりん！ 火の番かわるよ！', 'Orin! I will watch the fire!'], [0, 'うれしいけど、小さめでお願い', 'Thanks, but keep it small.']]],
  'th10-06|th10-08': [[[0, '諏訪子様、池は冷えますよ', 'Lady Suwako, the pond is chilly.'], [1, 'このくらいがいいんだよ', 'This is just how I like it.']]],
  'gumon-01|suzunaan-01': [[[1, '新しい本、入りましたよ！', 'A new book came in!'], [0, '貸して。今すぐ読むわ', 'Lend it to me. I will read it now.'], [1, 'まだ一行も読んでないのに…', 'I have not even read a line...']]],
  'hifuu-01|hifuu-02': [[[0, '星が見えたら時刻がわかるのに', 'If the stars were out, I could tell the time.'], [1, 'ゆっくりしろってことよ', 'It means we should take it slow.']]],
  'sangetsusei-01|sangetsusei-02': [[[0, '次は誰をおどかす？', 'Who do we surprise next?'], [1, '私、また転ぶ役じゃないよね？', 'I am not the one who trips again, right?']]],
};
export const pairKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);
