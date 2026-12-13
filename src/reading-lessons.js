const row = (label, rule, words, note = '') => ({
  label, rule, words: words.split(' '), note,
});

export const letters = [
  row('B', 'b', 'bag bed box'),
  row('C', 'c', 'cat cup coat', 'cat의 c는 /k/ 소리예요.'),
  row('C', 'soft-c', 'face rice pencil', 'e, i, y 앞의 c는 /s/ 소리가 날 때가 많아요.'),
  row('D', 'd', 'dog dad red'),
  row('F', 'f', 'fish frog foot'),
  row('G', 'g', 'go goat girl'),
  row('G', 'soft-g', 'giraffe giant gym', 'e, i, y 앞의 g는 jump의 첫소리처럼 날 때도 있어요.'),
  row('H', 'h', 'hat hand hot'),
  row('J', 'j', 'jump juice jacket'),
  row('K', 'k', 'kite key park'),
  row('L', 'l', 'lamp lemon light', '혀끝을 윗니 바로 뒤에 살짝 대고, 목소리를 내요.'),
  row('M', 'm', 'map moon me'),
  row('N', 'n', 'no nose night'),
  row('P', 'p', 'pig pot park'),
  row('Q', 'qu', 'quiet question quiz', 'q는 보통 u와 함께 나와요. qu에는 두 소리가 들어 있어요.'),
  row('R', 'r', 'red run rain'),
  row('S', 's', 'sit sock sun'),
  row('S', 'plural-z', 'dogs runs pens', '이 단어들의 끝 s는 /z/ 소리가 나요.'),
  row('T', 't', 'ten toy train'),
  row('V', 'v', 'van vet visit'),
  row('W', 'w', 'wet want web'),
  row('X', 'x', 'box fox six', 'x에는 /k/와 /s/ 두 소리가 들어 있어요.'),
  row('X', 'voiced-x', 'exam exist exact', '이 단어들에서는 /g/와 /z/가 이어져요.'),
  row('Y', 'y', 'yes yet yellow', 'yes의 y처럼 첫소리가 될 수 있어요.'),
  row('Y', 'long-y', 'my fly sky', '이 단어들의 끝 y는 모음 소리를 내요.'),
  row('Y', 'happy-y', 'happy baby sunny', 'happy의 끝 y도 모음 소리를 내지만 sky의 y와는 달라요.'),
  row('Y', 'short-y', 'gym myth symbol', '이 단어의 y는 sit의 모음처럼 들려요.'),
  row('Z', 'z', 'zip zebra zero'),
];

export const vowels = [
  row('A', 'a', 'cat hat bag'),
  row('A', 'a_e', 'tape cape hate'),
  row('E', 'e', 'bed red ten'),
  row('E', 'open-e', 'he me we'),
  row('I', 'i', 'sit pig fish'),
  row('I', 'i_e', 'kite fine pine'),
  row('O', 'o', 'dog pot hot'),
  row('O', 'open-o', 'go no so'),
  row('U', 'u', 'cup bus run'),
  row('U', 'u_e', 'cute cube use'),
  row('U', 'long-u', 'flute rule June'),
];

export const consonantPairs = [
  row('sh', 'sh', 'fish shop brush'),
  row('ch', 'ch', 'chicken much which'),
  row('th', 'th-soft', 'thin bath moth', '혀끝을 이 사이에 살짝 대고 바람을 내보내요.'),
  row('th', 'th-voice', 'this that these', '혀끝을 같은 곳에 두고 목소리도 함께 내요.'),
  row('ng', 'ng', 'sing wing swing'),
  row('ck', 'ck', 'duck sock black'),
  row('wh', 'wh', 'which when whip'),
  row('qu', 'qu', 'quiet question quiz', 'qu에는 /k/와 /w/ 두 소리가 들어 있어요.'),
];

export const magicE = [
  {...row('a…e', 'a_e', 'cape tape hate'), before: ['cap', 'tap', 'hat']},
  {...row('i…e', 'i_e', 'kite pine fine'), before: ['kit', 'pin', 'fin']},
  {...row('o…e', 'o_e', 'hope note robe'), before: ['hop', 'not', 'rob']},
  {...row('u…e', 'u_e', 'cube cute use'), before: ['cub', 'cut', null]},
  {...row('u…e', 'long-u', 'flute rule June'), before: [null, null, null]},
  {...row('e…e', 'e_e', 'theme these Gene'), before: [null, null, null]},
];

export const vowelPairs = [
  row('ai', 'ai', 'rain train pain'), row('ay', 'ay', 'day play tray'),
  row('ee', 'ee', 'see tree seed'), row('ea', 'ea', 'eat team sea'),
  row('ea', 'ea-short', 'bread head ready'), row('oa', 'oa', 'boat coat goat'),
  row('ow', 'ow-long', 'snow grow show'), row('ow', 'ow-out', 'cow how now'),
  row('oo', 'oo-long', 'food moon room'), row('oo', 'oo-short', 'book foot look'),
  row('ue', 'ue', 'blue glue clue'), row('ew', 'ew', 'new flew grew'),
  row('oi', 'oi', 'coin soil join'), row('oy', 'oy', 'toy boy joy'),
  row('ou', 'ou', 'house mouse shout'), row('au', 'au', 'haul sauce pause'),
  row('aw', 'aw', 'draw saw paw'), row('igh', 'igh', 'light night high'),
  row('ar', 'ar', 'car cart park'), row('or', 'or', 'fork corn horn'),
  row('er', 'er', 'her fern term'), row('ir', 'ir', 'bird girl shirt'),
  row('ur', 'ur', 'hurt turn burn'),
];

export const chapters = [
  {id:'alphabet', title:'알파벳 한 바퀴', description:'A부터 Z까지 대표 소리를 들어요.'},
  {id:'letters', title:'자음과 모음', description:'자음과 모음의 소리를 예시 단어로 만나요.'},
  {id:'consonants', title:'자음이 만나면', description:'sh, ch, th처럼 자음이 함께 내는 소리를 들어요.'},
  {id:'magic-e', title:'마법의 글자 e', description:'끝 e가 붙기 전과 후를 비교해요.'},
  {id:'vowels', title:'모음이 만나면', description:'ai, ee, oo 같은 모음 조합과 r을 만난 모음을 들어요.'},
];

// A compound spelling occupies one sound tile. A final silent e gets its own tile.
export const extraRules = {
  'soft-c': 'sound-115', 'soft-g': 'sound-100-658', 'voiced-x': 'voiced-x',
  'long-y': 'sound-97-618', 'happy-y': 'sound-105', 'short-y': 'sound-618', 'long-u': 'sound-117',
  'long-a': 'sound-101-618', 'long-i': 'sound-97-618',
  'long-o': 'sound-111-650', 'vowel-air': null, 'final-z': 'sound-122',
  'weak-a': 'sound-601', 'silent': null, 'silent-u': null, 'ks': 'sound-107-32-115',
  'voiced-sh': null, 'er-sound': 'sound-605',
};

// Spelling overrides are limited to the words newly introduced in the five units.
// Unmarked tiles take the corresponding single-letter sound from the existing catalog.
export const extraWords = {
  face: 'f a:a_e c:soft-c e:silent',
  rice: 'r i:i_e c:soft-c e:silent',
  pencil: 'p e n c:soft-c i:weak-a l',
  giraffe: 'g:soft-g i:weak-a r a ff:f e:silent',
  giant: 'g:soft-g i:long-i a:weak-a n t',
  gym: 'g:soft-g y:short-y m',
  myth: 'm y:short-y th:th-soft',
  symbol: 's y:short-y m b o:weak-a l',
  juice: 'j ui:long-u c:soft-c e:silent',
  jacket: 'j a ck e:weak-a t',
  key: 'k ey:open-e',
  quiet: 'qu i:long-i e:weak-a t',
  question: 'qu e s ti:ch o:weak-a n',
  nose: 'n o:o_e s:final-z e:silent',
  web: 'w e b',
  visit: 'v i s:final-z i t',
  exam: 'e:i x:voiced-x a m',
  exist: 'e:i x:voiced-x i s t',
  exact: 'e:i x:voiced-x a c t',
  yellow: 'y e ll:l ow:ow-long',
  my: 'm y:long-y',
  fly: 'f l y:long-y',
  sky: 's k y:long-y',
  happy: 'h a pp:p y:happy-y',
  baby: 'b a:long-a b y:happy-y',
  sunny: 's u nn:n y:happy-y',
  zebra: 'z e:open-e b r a:weak-a',
  zero: 'z e:open-e r o:open-o',
  we: 'w e:open-e',
  use: 'u:u_e s:final-z e:silent',
  flute: 'f l u:long-u t e:silent',
  rule: 'r u:long-u l e:silent',
  June: 'J:j u:long-u n e:silent',
  chicken: 'ch i ck e:weak-a n',
  wing: 'w i ng',
  rob: 'r o b',
  Gene: 'G:soft-g e:e_e n e:silent',
  ready: 'r ea:ea-short d y:happy-y',
  now: 'n ow:ow-out',
  clue: 'c l ue',
  grew: 'g r ew',
  join: 'j oi n',
  sauce: 's au c:soft-c e:silent',
  pause: 'p au s:final-z e:silent',
  high: 'h igh',
  term: 't er m',
};

export const extraMeanings = {
  flute:'플루트', giant:'거인', gym:'체육관', myth:'신화', symbol:'기호', web:'거미줄',
  exam:'시험', exist:'존재하다', exact:'정확한', June:'6월', rob:'빼앗다', Gene:'진 (이름)',
  clue:'단서', grew:'자랐다', sauce:'소스', pause:'잠깐 멈추다', term:'학기',
};

export function lessonWord(name, catalog) {
  const existing = catalog.words[name.toLowerCase()];
  if (!extraWords[name]) return existing;
  const segments = extraWords[name].split(' ').map(token => {
    const [text, explicitRule] = token.split(':');
    const rule = explicitRule || text.toLowerCase();
    const soundId = Object.hasOwn(extraRules, rule) ? extraRules[rule] : catalog.rules[rule].soundId;
    return {text, rule, soundId};
  });
  return {id:name.toLowerCase(), en:name, ko:extraMeanings[name], segments};
}

export function highlights(segment, row, chapter, final) {
  if (chapter === 'magic-e') return segment.rule === row.rule || final && segment.text.toLowerCase() === 'e';
  if (chapter === 'letters') return segment.rule === row.rule && segment.text.toLowerCase().includes(row.label.toLowerCase());
  return segment.rule === row.rule;
}
