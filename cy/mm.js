/* 미니미 도트 + 미니룸 (원래 스킨에서 옮김: 보기만) */
(function () {
var RM = { root: document, room: null };
function RM_ROOT() { return RM.root; }
function RM_ROOM() { return RM.room; }
function RM_SVG() { return RM.room && RM.room.querySelector('#roomSvg'); }
var CUR = 'miso', OW = { lines: ['…'] };
const PAL = { K:'#2a2a2a', Y:'#ffe27a', y:'#5a4630', S:'#ffe0c8', P:'#ff4fa3', p:'#ffb3d6', W:'#ffffff',
  G:'#9a9a9a', g:'#d0d0d0', B:'#9b7a5e', b:'#6e5440', D:'#3a3a3a', L:'#f4f4f4', R:'#e8173a',
  n:'#a87a4a', C:'#7cc8ff', O:'#ffb347' };
const CHARS = {"miso": {"rows": [".............AAAAB....................", "...........AB.....A...................", "..........A........B..................", ".........A.....BBBBB.BBB..............", ".............BBCCAAABCCCBB............", "..B....B...BBCCCACAAAAACCCBB...B....B.", "...B.BBDB.BCCCDDDDDADDADDCCCB.BDBB.B..", "....BDDDDBCCDDEEEDDDDDEADDCCCBDDDCB...", "...BDDDDCBCDDEEEECEEEEEEEDDCCBDDDDDB..", "..BDDDDDCCCDDEEEECEEEEEEEEDDCCCDDDDDB.", ".BCDDDDCBCDDEECDDECEEDDCDEDDCCBDDDDDCB", ".BCDDDCB.CDDEDCDDDCDDDDDCDEDDC.BDDDDCB", ".BCDDDCB.CDDDCFCDDDCDDDDDCDDDC.BCCDCCB", "BCCCDCB.BDDDDCFCDDDDCDDDDCDDDCB.BCCCCB", ".BCCCCB.BDDDCFGFCDDDDCDDDDCDDCB.BCCCCB", ".BCCCB..BDDHCHHHFFCDDDCCHHCHCCB..BCCB.", "..BCCB.BDDDCHHHHGGFFFCCHHHHCCCCB.BCB.B", "...BCB.BDDCCFIHHGGGGFFFIHHCCCCCB.BCB..", "....B..BDJGCFHHHGGGGGGGHHHFCGCCB..B...", "...B...BDJGCKKGGGLLLLLGGGKKCGCCB...B..", ".......BDCJJKKKGGLMMMLGGKKKJJCCB......", ".......BCCDDJKGGGLMMMLGGGKJDDCCB......", "........BCDDJGGGGGLLLGGGFFJDDCCB......", "........BCCDCJGGGGGGGGGFFJCDCCB.......", ".........BCDCCJJFFFFFFFJJCCDCCB.......", ".........BCCDBBNBOBOBOBNBBDCC.........", ".........BCCBNNPFFFFFFFPNNBCCB........", "......B.BCCBNNQNPNPNPNPNQNNBCCB.......", ".......BCCCBNBQQNNNONQNQQBNBBCCBB.....", ".........CBBBBQQNNOOOQNQQBBBCB........", "........BB.JGNQQNNNONQNQQNFJ.CB.......", "...........JGNQQNNNONQNQQNFJ..........", "...........JGBBBBBBBBBBBBBFJ..........", "...........JGFJGGGGOGGFFJFFJ..........", "...........JGFJGGGGGGGGFJFFJ..........", "...........JGFBONOONOONRBFFJ..........", "...........NOBNNNNNNNNNNNBRN..........", "..........JGGBQQQQQQQQQQQBFFJ.........", "..........JGFNNNNNNNNNNNNNFFJ.........", "..........JGBNNNNNNNNNNNNNBFJ.........", "...........JBQQQQQQQQQQQQQBJ..........", "............BBNBNBNBNBNBNBB...........", "..............BSTSB.BTSSB.............", "..............BTSSB.BSSTB.............", ".............BSSSTB.BSTSB.............", ".............BUUUB...BUUUB............", ".............BQQQB...BQQQB............", ".............BUUUB...BUUUB............", ".............BQQQB...BQQQB............", ".............BUUUUB.BUUUUB............", ".............BQUUUUBUUUQUB............", ".............BUUUUUBUUUUUB............", "..............BBBBB.BBBBB............."], "pal": {"A": "#3a2c26", "B": "#2e1e1a", "C": "#bea17d", "D": "#e7d0b3", "E": "#ffefd9", "F": "#ecb8a5", "G": "#ffeadf", "H": "#140c0c", "I": "#ffffff", "J": "#895138", "K": "#ff8a98", "L": "#925546", "M": "#ff9486", "N": "#3c3c3a", "O": "#d8d8de", "P": "#af9583", "Q": "#5c5c58", "R": "#bfbfbf", "S": "#3a3230", "T": "#6a5a52", "U": "#151316"}}, "seomir": {"rows": ["...........AAAA.AAA..........", ".........AABBBAABBBAA........", ".......AABBCCCBBCBBBBA.......", "....A.ABBCCCCCCCCCCCBBA......", ".....ABBDDCCCCCCCCDDCBBA.....", "....ABCDDDDDBDDDDDDDDCBBA....", "...ABCDDCCCBDDDDDDCCCDCBBA...", "...ABCDCCCBCCDBDCCCCCDCBBA...", "..ABCCCCCCBCCCBCCCCCCCCCBBA..", ".ABBCCCBCBBCCCBCCBCCCCCCBBA..", ".ABCCCBCCBBCCCCBCBCCCBCCBBA..", "A.BCCCBCCBEBCCCCBCBCCCBCBBBA.", "..ABCBBCBEEBCCBCCEBBCCBBBBA.A", "..ABCBBFFFFEBCCBCFFFFCCBBBA..", "...ABBFGHFFGEBCCFGHFFBCBBA...", "...AIJBGKHHGGEBBGGKHHEBBBA...", "..A.IJBGGGGGGGGGGGGGGEBEA.A..", "....ALIJJJJJJJJJMJJJJEIIA....", ".....ALIJJJJJMMMJJJJEILA.....", "......LIJJJJJJJJJJJEEIL......", "......A.IJJJJJJJJEEEI.A......", ".........LIIEEEEEEIL.........", "........ANOOOOPOOOONA........", ".......ANPOQQQPQQQOPNA.......", "......AQNPQQQQOQQQOPNOA......", "......ANQPQQQQOQQQOPONA......", "......ANQPQQQQOQQQOAONA......", "......ANQAQQQQOQQQOAONA......", "......ANQAQQQQOQQQOAONA......", "......ANQAQQQQOQQQOAONA......", "......ANQAQQQQOQQQOAONA......", "......ANQAQQQQOQQQOAONA......", "......ANQAOOOOOOOOOAONA......", "......ANQAAAARRRRAAAONA......", ".....IJJEASSSSSSSSRAEEEI.....", ".....IJJEASSSSSSSSRAEEEI.....", ".....IJJIASSSSASSSRAIEEI.....", "......II.ASSSA.ASSRA.II......", ".........ASSRA.ASSRA.........", ".........ASSRA.ASSRA.........", ".........ASSRA.ASSRA.........", ".........ASSRA.ASSRA.........", ".........ASSRA.ASSRA.........", ".........ASSRA.ASSRA.........", ".........ASSRA.ASSRA.........", ".........ASSRA.ASRRA.........", ".........ARSRA.ARRRA.........", ".........ARRRA.ARAAA.........", "........AOAARA.AAQOOA........", ".......AQQQQAA.AQQQOOA.......", ".......AOOOOOA.AOOOOOA.......", "........AAAAA...AAAAA........"], "pal": {"A": "#2a1c16", "B": "#88756a", "C": "#b8a092", "D": "#dbc4b6", "E": "#e0a38b", "F": "#140c0c", "G": "#ffd1ba", "H": "#5a4c44", "I": "#894e38", "J": "#ffe8db", "K": "#ffffff", "L": "#564439", "M": "#925546", "N": "#2a2a30", "O": "#c4c6d0", "P": "#9a9aa6", "Q": "#f4f4f6", "R": "#3a3d4a", "S": "#4c5060"}}, "girl": {"rows": ["......................................", ".................zzzzzzz..............", ".....zzz.......zzCCCCCCCzz.......zzz..", "....zCCCz....zzCCCCCCCCCCCzz....zCCCz.", "...zCccCCz..zCCCCCCCCCCCCCCCz..zCccCCz", "...zCCCCCz.zCCCcccccccccccCCCz.zCCCCCz", "...zCCCCCzzCCCcccccccccccccCCCzzCCCCCz", "...zCCCCCzzCCccccCCCCCCCccccCCzzCCCCCz", "...zCCCCCzCCCccCCCCCCCCCCCccCCCzCCCCCz", "....zCCCzzCCCCCCCCCCCCCCCCCCCCCzzCCCz.", ".....zzz.zCCCCCzCCCzCCCzCCzCCCCz.zzz..", ".........zCCCCCzCCCzCCCzCCzCCCCz......", ".........zCZCZCzCZCzCZCzCZzZCZCz......", ".........zCCCCCzzCCzCzCzCzzCCCCz......", ".........zCCCzCzSzCzzSzCzSzzCCCz......", ".........zCCCSzESSzSSSSzSEESCCCz......", ".........zCCCSwESSSSSSSSSEwSCCCz......", ".........zCCCSEESSSSSSSSSEESCCCz......", ".........zCCCkkkSSoooooSSkkkCCCz......", ".........zCCCkkkSSommmoSSkkkCCCz......", ".........zCCCzSSSSommmoSSSSzCCCz......", ".........zCCCzoSSSoooooSSSozCCCz......", ".........zCCCz.oSSSSSSSSSo.zCCCz......", ".........zCCCz.xooSSSSSoox.zCCCz......", ".........zCCCzxQRRRRRRRRRQxzCCCz......", "..........zzRRxQRRRRRRRRRQxRRzz.......", "...........xRRxQRRRRRRRRRQxRRx........", "...........xRRxQRRRTRTRRRQxRRx........", "...........oSSoQRRTTTTTRRQoSSo........", "...........oSSoQRRRTTTRRRQoSSo........", "...........oSSoQRRRRTRRRRQoSSo........", "...........oSSoQRRRRRRRRRQoSSo........", "...........oSSoQRRRRRRRRRQoSSo........", "...........oSSoQRRRRRRRRRQoSSo........", "...........oSSoRRRRRRRRRRRoSSo........", "...........oSSoRRRRRRRRRRRoSSo........", "...........oSSoRRRRRRRRRRRoSSo........", "...........oSSoRRRRRRRRRRRoSSo........", "............ooxRRRRRRRRRRRxoo.........", "..............xQRQRQRQRQRQx...........", "...............oSSSoxoSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "..............xBBBBx.xBBBBx...........", "..............xBBBBx.xBBBBx...........", "..............xBBBBx.xBBBBx...........", "...............xxxx...xxxx............"], "pal": {"C": "#d4741c", "T": "#ffffff", "o": "#8a3c0e", "B": "#8a4a1a", "x": "#7a6a70", "R": "#ffb6c4", "S": "#ffe6d0", "Z": "#b85c12", "Q": "#ef8aa0", "w": "#ffffff", "z": "#7a3208", "E": "#1a1418", "m": "#ff8f86", "k": "#ff9a92", "c": "#f09a32"}}, "boy": {"rows": ["......................................", ".................zzzzzzz..............", "...............zzCCCCCCCzz............", ".............zzCCCCCCCCCCCzz..........", "............zCCCCCCCCCCCCCCCz.........", "...........zCCCcccccccccccCCCz........", "..........zCCCcccccccccccccCCCz.......", "..........zCCccccCCCCCCCccccCCz.......", ".........zCCCccCCCCCCCCCCCccCCCz......", ".........zCCCCCCCCCCCCCCCCCCCCCz......", ".........zCCCCCzCCCzCCCzCCzCCCCz......", ".........zCCCCCzCCCzCCCzCCzCCCCz......", ".........zCZCZCzCZCzCZCzCZzZCZCz......", ".........zCCCCCzzCCzCzCzCzzCCCCz......", ".........zCCCzCzSzCzzSzCzSzzCCCz......", ".........zCCCSzESSzSSSSzSEESCCCz......", ".........zCCCSwESSSSSSSSSEwSCCCz......", ".........zCCCSEESSSSSSSSSEESCCCz......", "..........zzzkkkSSoooooSSkkkzzz.......", "............okkkSSommmoSSkkko.........", ".............oSSSSommmoSSSSo..........", "..............oSSSoooooSSSo...........", "...............oSSSSSSSSSo............", "...............xooSSSSSoox............", "............xxxtTTTTTTTTTtxxx.........", "...........xTTxtTTTTTTTTTtxTTx........", "...........xTTxtTTTTTTTTTtxTTx........", "...........xTTxtTTTJTJTTTtxTTx........", "...........oSSotTTJJJJJTTtoSSo........", "...........oSSotTTTJJJTTTtoSSo........", "...........oSSotTTTTJTTTTtoSSo........", "...........oSSotTTTTTTTTTtoSSo........", "...........oSSotTTTTTTTTTtoSSo........", "...........oSSotTTTTTTTTTtoSSo........", "...........oSSoJJJJJJJJJJJoSSo........", "...........oSSoJJJJJJJJJJJoSSo........", "...........oSSoJJJJJJJJJJJoSSo........", "...........oSSoJJJJJqJJJJJoSSo........", "............ooxJJJJJqJJJJJxoo.........", "..............xJJJJJqJJJJJx...........", "...............oSSSoxoSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "...............oSSSo.oSSSo............", "..............xBBBBx.xBBBBx...........", "..............xBBBBx.xBBBBx...........", "..............xBBBBx.xBBBBx...........", "...............xxxx...xxxx............"], "pal": {"C": "#d4741c", "T": "#ffffff", "o": "#8a3c0e", "B": "#8a4a1a", "x": "#7a6a70", "S": "#ffe6d0", "Z": "#b85c12", "w": "#ffffff", "t": "#dfe6ee", "q": "#5a90c8", "J": "#7ab8f0", "z": "#7a3208", "E": "#1a1418", "m": "#ff8f86", "k": "#ff9a92", "c": "#f09a32"}}};
const SPR = {
  bed: [
    "KKKKK...................","KnnnK...................","KnnnK...................","KnnnKKKKKKKKKKKKKKKKKKK.",
    "KnnKWWWWKPpPpPpPpPpPpPPK","KnnKWWWWKpPpPpPpPpPpPpPK","KnnKKKKKKPpPpPpPpPpPpPPK","KnnKPPPPPPPPPPPPPPPPPPPK",
    "KnnKKKKKKKKKKKKKKKKKKKKK","KnnnnnnnnnnnnnnnnnnnnnnK","KKKKKKKKKKKKKKKKKKKKKKKK","KnK..................KnK",
    "KKK..................KKK"],
  amp: [
    "KKKKKKKKKKKK","KDDDDDDDDDDK","KDOODDDDggDK","KKKKKKKKKKKK","KDGDGDGDGDGK","KGDGDGDGDGDK",
    "KDGDGDGDGDGK","KGDGDGDGDGDK","KDGDGDGDGDGK","KGDGDGDGDGDK","KDDDDDDDDDDK","KKKKKKKKKKKK"],
  guitar: [
    "...KKK...","...KDK...","...KKK...","....n....","....n....","....n....","....n....","....n....",
    "....n....","....n....","...KnK...","..KPPPK..",".KPPPPPK.",".KPPKPPK.","..KPPPK..",".KPPPPPK.",
    "KPPPPPPPK","KPPKKKPPK","KPPPPPPPK",".KPPPPPK.","..KKKKK..","..K...K..",".K.....K.","K.......K"],
  poster: [
    "KKKKKKKKKKKK","KDDDDDDDDDDK","KDDDDYYDDDDK","KDDDYYDDDDDK","KDDYYYYYDDDK","KDDDDYYDDDDK",
    "KDDDYYDDDDDK","KDDDYDDDDDDK","KDDDDDDDDDDK","KDPDPDPPDPDK","KDPPDDPDPPDK","KDDDDDDDDDDK","KKKKKKKKKKKK"],
  window: [
    "KKKKKKKKKKKKKKKK","KCCCCCCKCCCCCCCK","KCWWCCCKCCCCCCCK","KCCCCCCKCCCWWCCK","KCCCCCCKCCCCCCCK",
    "KKKKKKKKKKKKKKKK","KCCCCCCKCCCCCCCK","KCCCCCCKCCCCCCCK","KCCCCCCKCCCCCCCK","KKKKKKKKKKKKKKKK",
    "KggggggggggggggK","KKKKKKKKKKKKKKKK"],
  desk: [
    "....KKKKKKKKKK......","....KggggggggK......","....KgCCCCCCgK......","....KgCCCCCCgK......",
    "....KgCCCCCCgK......","....KggggggggK......","....KKKKKKKKKK......","......KggggK........",
    "KKKKKKKKKKKKKKKKKKKK","KnnnnnnnnnnnnnnnnnnK","KKKKKKKKKKKKKKKKKKKK","KnK..............KnK",
    "KnK..............KnK","KnK..............KnK","KnK..............KnK","KKK..............KKK"],
  jar: [
    ".RR.PP..",".RRKPP..","..K.K...","KKKKKKKK","KWRWPWRK","KWWWWWWK","KWPWRWPK","KWWWWWWK","KKKKKKKK"],
  rug: [
    "....PPPPPPPPPPPPPPPPPP....","..PPpPpPpPpPpPpPpPpPpPPP..","PPpPpPpPpPpPpPpPpPpPpPpPPP",
    "..PPpPpPpPpPpPpPpPpPpPPP..","....PPPPPPPPPPPPPPPPPP...."],
};
const spriteCache = {};
function sprite(name) {
  if (spriteCache[name]) return spriteCache[name];
  const rows = CHARS[name] ? CHARS[name].rows : SPR[name], pal = CHARS[name] ? CHARS[name].pal : PAL;
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, j, 1, 1); } }));
  return spriteCache[name] = { url: c.toDataURL(), w, h };
}
/* 배율만큼 미리 키운 스프라이트 */
const spriteScCache = {};
function spriteAt(name, sc) {
  const base = sprite(name);
  if (sc === 1) return base;
  const k = name + '@' + sc + '@' + base.url.length;
  if (spriteScCache[k]) return spriteScCache[k];
  const c = document.createElement('canvas'); c.width = base.w * sc; c.height = base.h * sc;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const im = new Image(); im.src = base.url;
  if (im.complete) x.drawImage(im, 0, 0, c.width, c.height);
  else { im.onload = () => { x.drawImage(im, 0, 0, c.width, c.height); delete spriteScCache[k]; renderRoom(); }; return { url: base.url, w: c.width, h: c.height }; }
  return spriteScCache[k] = { url: c.toDataURL(), w: c.width, h: c.height };
}
function img(name, scale) {
  const s = sprite(name);
  return `<img src="${s.url}" width="${s.w * scale}" height="${s.h * scale}" alt="">`;
}
/* 방명록 손님용 미니미 8가지 */
const MM_PRESETS = (() => {
  const H = {
    brown: null,
    black: { C: '#3a3036', c: '#5a4c56', Z: '#241c22', o: '#18121a', z: '#100c10' },
    blond: { C: '#f0cc6a', c: '#ffeaa4', Z: '#c89c3c', o: '#8a6a20', z: '#6a5018' },
    pink:  { C: '#ff8fbf', c: '#ffc2dc', Z: '#e0609a', o: '#a03a6a', z: '#7a2a50' },
  };
  const ed = (rows, fn) => rows.map((r, y) => [...r].map((ch, x) => fn(ch, x, y) || ch).join(''));
  const body = y => y >= 24 && y <= 33, low = y => y >= 34 && y <= 39;
  const OUT = {
    dress: [r => r, {}],
    /* 세일러복 */
    sailor: [rows => ed(rows, (ch, x, y) => {
      if (body(y) && (ch === 'R' || ch === 'T')) return y <= 26 ? 'n' : (y <= 29 && x >= 18 && x <= 22 ? 'r' : 'w');
      if (body(y) && ch === 'Q') return 'n';
      if (low(y) && /[RQT]/.test(ch)) return (x % 2 && y > 34) ? 'N' : 'n';
      if (y >= 42 && y <= 46 && ch === 'S') return 'w';
    }), { n: '#2c3c6c', N: '#1c2850', r: '#e04a4a' }],
    /* 줄무늬 티 + 청치마 */
    stripe: [rows => ed(rows, (ch, x, y) => {
      if (body(y) && /[RQT]/.test(ch)) return y % 2 ? 'a' : 'w';
      if (body(y + 0) && false) return;
      if ((y === 25 || y === 26 || y === 27) && ch === 'R' && (x < 15 || x > 25)) return y % 2 ? 'a' : 'w';
      if (low(y) && /[RQT]/.test(ch)) return x === 20 ? 'D' : 'd';
    }), { a: '#5cc8a8', d: '#5a7ab8', D: '#3e5a94' }],
    /* 노란 티 + 멜빵 */
    overall: [rows => ed(rows, (ch, x, y) => {
      if (body(y) && /[RQT]/.test(ch)) return (y >= 28 && x >= 16 && x <= 24) || ((x === 17 || x === 23) && y < 28) ? 'd' : 'y';
      if ((y >= 25 && y <= 27) && ch === 'R') return 'y';
      if (low(y) && /[RQT]/.test(ch)) return 'd';
      if (y === 29 && (x === 17 || x === 23)) return 'Y';
    }), { y: '#ffe27a', Y: '#fff6c8', d: '#4a6aa8' }],
    tee: [r => r, {}],
    /* 교복: 흰 셔츠 + 넥타이 + 남색 바지 */
    uniform: [rows => ed(rows, (ch, x, y) => {
      if (body(y) && /[TJ]/.test(ch)) return x === 20 && y >= 24 && y <= 32 ? 'r' : ((x === 19 || x === 21) && y === 24 ? 'r' : 'w');
      if (body(y) && ch === 't') return 'g';
      if (low(y) && ch === 'J') return 'N';
      if (low(y) && ch === 'q') return 'n';
    }), { r: '#d03a4a', g: '#c8ccd4', N: '#2c3450', n: '#1c2238' }],
    /* 줄무늬 티 + 베이지 바지 */
    bstripe: [rows => ed(rows, (ch, x, y) => {
      if (body(y) && /[TJ]/.test(ch)) return y % 2 ? 'a' : 'w';
      if ((y >= 25 && y <= 27) && ch === 'T') return y % 2 ? 'a' : 'w';
      if (low(y) && ch === 'J') return 'K';
      if (low(y) && ch === 'q') return 'L';
    }), { a: '#e85a5a', K: '#c8b088', L: '#9a845e' }],
    /* 후드티 (주머니 · 끈) + 검정 바지 */
    hoodie: [rows => ed(rows, (ch, x, y) => {
      if (body(y) && /[TJt]/.test(ch)) return (y >= 30 && y <= 32 && x >= 17 && x <= 23) ? 'H' : ((x === 18 || x === 22) && y >= 24 && y <= 27 ? 'w' : 'h');
      if ((y >= 25 && y <= 27) && ch === 'T') return 'h';
      if (low(y) && /[Jq]/.test(ch)) return 'b';
    }), { h: '#8ec4ec', H: '#6aa4d0', b: '#3a3a42' }],
  };
  return [['girl', 'brown', 'dress'], ['girl', 'black', 'sailor'], ['girl', 'blond', 'stripe'], ['girl', 'pink', 'overall'],
          ['boy', 'brown', 'tee'], ['boy', 'black', 'uniform'], ['boy', 'blond', 'bstripe'], ['boy', 'pink', 'hoodie']]
    .map(([base, h, o], i) => {
      const [fn, pal] = OUT[o];
      CHARS['mm' + i] = { rows: fn(CHARS[base].rows), pal: Object.assign({}, CHARS[base].pal, H[h] || {}, { w: '#ffffff' }, pal) };
      return 'mm' + i;
    })
    /* 8, 9번: 채미소 · 서미르 (있을 때만) */
    .concat(['miso', 'seomir'].filter(k => CHARS[k]));
})();
/* 보민 미니미: 검은 머리 교복 남자 (프리셋 5번) */
CHARS.bomin = CHARS[MM_PRESETS[5]];
function mmCount() { return MM_PRESETS.length; }
function mmPreset(i) { const k = MM_PRESETS[i]; return k ? img(k, 1) : ''; }
function mmFor(name) {
  if (name === '서미르') return img('seomir', 1);
  const MM = { '박지훈': 'boy', '채사장': 'boy' };
  if (MM[name]) return img(MM[name], 1);
  let h = 0; for (const c of name) h += c.charCodeAt(0);
  return img(h % 2 ? 'girl' : 'boy', 1);
}

/* 미니룸 (아이소메트릭) */
const OX = 265, OY = 95, K = 0.5, FL = 340, WH = 280;
const P = (x, y, z = 0) => [Math.round(OX + x - y), Math.round(OY + K * (x + y) - z)];
function shade(hex, f) {   // f>0 밝게, f<0 어둡게
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
  return '#' + c.map(v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)).toString(16).padStart(2, '0')).join('');
}
const line = (a, col) => `<polyline points="${pts(a)}" fill="none" stroke="${col}" stroke-width="1"/>`;
const pts = a => a.map(p => p.join(',')).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${/stroke=/.test(extra) ? '' : 'stroke="#1a1216" stroke-width="1"'} ${extra}/>`;

function box(x, y, z, w, d, h, top, left, right) {
  return poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], left) +
         poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], right) +
         poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], top) +
         (top.startsWith('#') && w > 3 && d > 3 ?
           line([P(x + 1, y + d - 1, z + h), P(x + w - 1, y + d - 1, z + h), P(x + w - 1, y + 1, z + h)], shade(top, .35)) +
           (h > 4 ? line([P(x + w, y + d, z + h - 1), P(x + w, y + d, z + 1)], shade(left.startsWith('#') ? left : '#888888', .25)) : '') : '');
}
const shadowAt = (x, y, w, d) => `<polygon points="${pts([P(x + 2, y + 2), P(x + w + 4, y + 2), P(x + w + 4, y + d + 4), P(x + 2, y + d + 4)])}" fill="rgba(0,0,0,.28)"/>`;
// 앞면(y+d) 위에 사각형 그리기
const faceY = (x, y, z, w, h, fill) => poly([P(x, y, z), P(x + w, y, z), P(x + w, y, z + h), P(x, y, z + h)], fill);
// 벽 위 사각형
const wallL = (t, z, w, h, fill) => poly([P(0, t, z), P(0, t + w, z), P(0, t + w, z + h), P(0, t, z + h)], fill);
const wallR = (t, z, w, h, fill) => poly([P(t, 0, z), P(t + w, 0, z), P(t + w, 0, z + h), P(t, 0, z + h)], fill);

// 베개: 두 겹으로 쌓아 볼록하게
function pillow(x, y, z) {
  /* 베개: 바닥 그림자 */
  const pk = CUR === 'miso';
  const base = pk ? ['#f4eef2', '#d2c4cc', '#e2d6dc'] : ['#f4f4f4', '#cbcbcb', '#e0e0e0'];
  const W = 22, D = 38;
  const [sx, sy] = P(x + W / 2, y + D / 2, z);
  let o = `<ellipse cx="${sx + 2}" cy="${sy + 2}" rx="${W * .95}" ry="${D * .3}" fill="rgba(0,0,0,.18)"/>`;
  o += box(x, y, z, W, D, 3, shade(base[0], -.06), base[1], base[2]);                 // 아래 겹
  o += box(x + 1.5, y + 1.5, z + 3, W - 3, D - 3, 4, base[0], shade(base[1], .08), shade(base[2], .06));   // 위 겹
  /* 봉긋한 윗면 */
  o += `<polygon points="${pts([P(x + 4, y + 5, z + 7), P(x + W - 4, y + 5, z + 7), P(x + W - 4, y + D - 5, z + 7), P(x + 4, y + D - 5, z + 7)])}" fill="${shade(base[0], .5)}" opacity=".7"/>`;
  o += `<polygon points="${pts([P(x + 7, y + 11, z + 7), P(x + W - 7, y + 11, z + 7), P(x + W - 7, y + D - 11, z + 7), P(x + 7, y + D - 11, z + 7)])}" fill="${shade(base[1], .35)}"/>`;   // 머리 자국
  o += line([P(x + 2, y + D - 2, z + 7), P(x + W - 2, y + D - 2, z + 7), P(x + W - 2, y + 2, z + 7)], '#ffffff');   // 앞 모서리 하이라이트
  o += line([P(x + 2, y + 2, z + 7), P(x + 2, y + D - 2, z + 7)], shade(base[1], -.05));                             // 뒤 모서리
  if (pk) {
    for (let t = 1; t < D; t += 3) o += `<rect x="${P(x + W, y + t, z + 1.5)[0]}" y="${P(x + W, y + t, z + 1.5)[1]}" width="2" height="2" fill="#ff4fa3"/>`;
    for (let t = 1; t < W; t += 3) o += `<rect x="${P(x + t, y + D, z + 1.5)[0]}" y="${P(x + t, y + D, z + 1.5)[1]}" width="2" height="2" fill="#ff4fa3"/>`;
    const [hx, hy] = P(x + W / 2, y + D / 2, z + 7);
    o += `<rect x="${hx - 2}" y="${hy - 2}" width="5" height="4" fill="#ff4fa3"/><rect x="${hx - 1}" y="${hy + 2}" width="3" height="1" fill="#ff4fa3"/><rect x="${hx}" y="${hy + 3}" width="1" height="1" fill="#ff4fa3"/><rect x="${hx - 2}" y="${hy - 3}" width="2" height="1" fill="#ff4fa3"/><rect x="${hx + 1}" y="${hy - 3}" width="2" height="1" fill="#ff4fa3"/>`;
  }
  return o;
}
const DRAW = {
  bed: (x, y) => {
    /* 침대: 프레임 */
    const pk = CUR === 'miso', vv = iv();
    const fr = pk ? ['#3a2430', '#2a1a22', '#4a2f3a'] : ['#3e4a66', '#2c3550', '#36405a'];
    const Q = vv ? tri(vv[0]) : [RC.b1, RC.b2, RC.b3], qc = Q[0];
    const mat = ['#f4f0f2', '#d9d2d6', '#e6e0e3'];
    let o = '';
    /* 다리 4개 */
    [[91, 1], [91, 51]].forEach(([a, b]) => o += box(x + a, y + b, 0, 4, 4, 6, ...fr));
    /* 프레임 (옆판) + 발판 */
    o += box(x + 6, y, 6, 90, 56, 7, ...fr);
    o += box(x + 93, y, 6, 3, 56, 12, ...fr);
    /* 헤드보드 */
    o += box(x, y, 0, 6, 56, 36, ...fr);
    o += box(x, y, 36, 6, 56, 2, shade(fr[0], .18), fr[1], shade(fr[2], .1));
    for (let t = 8; t < 56; t += 10) o += line([P(x + 6, y + t, 9), P(x + 6, y + t, 33)], shade(fr[2], -.3));
    /* 매트리스 */
    /* 헤드보드에 딱 붙게 (x+6부터) */
    o += box(x + 6, y + 1, 13, 87, 54, 6, ...mat);
    o += `<polyline points="${pts([P(x + 8, y + 55, 16), P(x + 92, y + 55, 16)])}" fill="none" stroke="${shade(mat[1], -.1)}" stroke-dasharray="2 2"/>`;
    /* 베개 하나 */
    o += pillow(x + 11, y + 9, 19);
    /* 이불: 발치 쪽 덮고 */
    o += box(x + 36, y + 1, 19, 60, 54, 8, ...Q);
    o += box(x + 36, y + 1, 27, 9, 54, 3, shade(qc, .45), shade(Q[1], .3), shade(Q[2], .3));   // 접힌 부분 (안감 밝게)
    o += line([P(x + 45, y + 1, 30), P(x + 45, y + 55, 30)], shade(qc, -.25));
    if (pk && !vv) for (let i = 0; i < 4; i++) o += poly([P(x + 52 + i * 11, y + 1, 27.5), P(x + 55 + i * 11, y + 1, 27.5), P(x + 55 + i * 11, y + 55, 27.5), P(x + 52 + i * 11, y + 55, 27.5)], '#141014', 'stroke="none"');
    else for (let i = 0; i < 3; i++) o += line([P(x + 55 + i * 12, y + 2, 27.5), P(x + 55 + i * 12, y + 54, 27.5)], shade(qc, -.18));   // 누빔선
    /* 이불이 매트리스 옆으로 살짝 늘어진 자락 */
    o += `<polygon points="${pts([P(x + 36, y + 55, 19), P(x + 96, y + 55, 19), P(x + 96, y + 55, 15), P(x + 36, y + 55, 15)])}" fill="${Q[1]}" stroke="#1a1216"/>`;
    return o;
  },
  desk: (x, y) => {
    /* 서랍 달린 책상 */
    const vv = iv(), top = vv ? vv[0] : '#4a2f3a', body = vv ? vv[1] : '#3a2430';
    const T = tri(top), B = tri(body), F = tri(shade(body, .12));
    let o = '';
    o += box(x + 3, y + 1, 12, 46, 2, 22, ...B);                                   // 뒤 가림판
    o += box(x, y + 1, 0, 3, 34, 34, ...B);                                        // 왼쪽 옆판
    o += box(x + 49, y + 1, 0, 20, 34, 34, ...B);                                  // 서랍장
    /* 서랍 2칸 (앞면) + 손잡이 */
    [[4, 13], [19, 13]].forEach(([z, h]) => {
      o += faceY(x + 51, y + 35, z, 16, h, F[0]);
      /* 손잡이: 서랍 앞면 기울기를 따라 */
      const kz = z + h / 2;
      o += poly([P(x + 56, y + 35.6, kz + 1), P(x + 62, y + 35.6, kz + 1), P(x + 62, y + 35.6, kz - .5), P(x + 56, y + 35.6, kz - .5)], shade(F[0], .5), 'stroke="none"');
      o += poly([P(x + 56, y + 35.6, kz - .5), P(x + 62, y + 35.6, kz - .5), P(x + 62, y + 35.6, kz - 1.5), P(x + 56, y + 35.6, kz - 1.5)], shade(F[0], -.4), 'stroke="none"');
    });
    o += box(x - 1, y, 34, 72, 37, 4, ...T);                                      // 상판
    o += line([P(x - 1, y + 37, 34), P(x + 71, y + 37, 34)], shade(top, -.35));    // 상판 아래 그림자 줄
    return o;
  },
  /* 브라운관 컴퓨터 */
  pc: (x, y) => {
    const pk = CUR === 'miso', mx = x, my = y;
    let o = box(mx + 5, my + 2, 3, 13, 10, 12, '#cfc6b4', '#a89e8a', '#b8ae9a');           // 뒤통수
    o += box(mx + 6, my + 13, 0, 10, 5, 2, '#d8d0be', '#b0a690', '#c4baa6');               // 받침
    o += box(mx, my + 11, 2, 22, 9, 19, '#ece6d8', '#cfc6b2', '#ddd5c3');                 // 앞 몸통
    o += faceY(mx + 1.5, my + 20, 4, 19, 15, '#8a8270');                                   // 베젤
    o += faceY(mx + 2.5, my + 20, 5, 17, 13, '#163246');                                   // 화면
    o += faceY(mx + 4, my + 20, 11, 14, 5, '#ffffff') + faceY(mx + 4, my + 20, 15, 14, 1.5, pk ? '#ff4fa3' : '#2b8fd0');   // 미니홈피 창
    o += faceY(mx + 5, my + 20, 12, 3, 2.5, pk ? '#ffd6e8' : '#cfe3ef') + faceY(mx + 9.5, my + 20, 13.5, 7, 1, '#999') + faceY(mx + 9.5, my + 20, 12, 5, 1, '#bbb');
    o += faceY(mx + 3.5, my + 20, 16, 2, 1, '#ffffff') + faceY(mx + 3.5, my + 20, 14.5, 1, 1.5, '#ffffff');   // 유리 반사
    o += faceY(mx + 18, my + 20, 3, 1.5, 1, '#5aff7a');                                     // 전원 LED
    if (pk) o += faceY(mx + 15.5, my + 20, 16, 3, 2, '#ff4fa3');                            // 별 스티커
    // 키보드 + 마우스
    o += box(mx - 1, my + 21, 0, 24, 6, 2, '#e4ddcc', '#bdb5a2', '#d0c8b6');
    for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++)
      o += `<rect x="${P(mx + k * 3.2, my + 22.3 + r * 2.4, 2)[0]}" y="${P(mx + k * 3.2, my + 22.3 + r * 2.4, 2)[1]}" width="2" height="1" fill="#9a927e"/>`;
    o += box(mx + 25, my + 22, 0, 3, 4, 2, '#e4ddcc', '#bdb5a2', '#d0c8b6');
    return o;
  },
  /* 책상 스탠드 */
  dlamp: (x, y) => {
    const pk = CUR === 'miso', lx = x, ly = y, Z = 0, c = pk ? ['#ff4fa3', '#b0125f', '#d0207a'] : ['#e8dcc0', '#b8ac90', '#cfc3a6'];
    let o = box(lx, ly, Z, 9, 9, 2, ...c);
    o += box(lx + 3, ly + 3, Z + 2, 2, 2, 12, '#333', '#222', '#2a2a2a');
    o += box(lx + 3, ly + 5, Z + 14, 2, 8, 2, '#333', '#222', '#2a2a2a');
    o += box(lx + 3, ly + 13, Z + 14, 2, 2, 6, '#333', '#222', '#2a2a2a');
    o += `<polygon points="${pts([P(lx - 1, ly + 13, Z + 20), P(lx + 9, ly + 13, Z + 20), P(lx + 11, ly + 19, Z + 13), P(lx - 3, ly + 19, Z + 13)])}" fill="${c[0]}" stroke="#1a1216"/>`;
    o += `<polygon points="${pts([P(lx + 1, ly + 13, Z + 20), P(lx + 7, ly + 13, Z + 20), P(lx + 7, ly + 15, Z + 18), P(lx + 1, ly + 15, Z + 18)])}" fill="${shade(c[0], .35)}"/>`;
    o += `<polygon points="${pts([P(lx - 3, ly + 19, Z + 13), P(lx + 11, ly + 19, Z + 13), P(lx + 16, ly + 26, Z), P(lx - 8, ly + 26, Z)])}" fill="rgba(255,240,170,.18)"/>`;
    o += `<rect x="${P(lx + 4, ly + 19, Z + 13)[0] - 1}" y="${P(lx + 4, ly + 19, Z + 13)[1]}" width="3" height="2" fill="#fff6c8"/>`;
    return o;
  },
  amp: (x, y) => {
    const W = 18, D = 22, H = 26;
    const fX = (y0, z0, w, h, fill) => poly([P(x + W, y + y0, z0), P(x + W, y + y0 + w, z0), P(x + W, y + y0 + w, z0 + h), P(x + W, y + y0, z0 + h)], fill);
    let o = box(x, y, 0, W, D, H, '#2a2a2a', '#1a1a1a', '#222');
    o += fX(2, 2, D - 4, 16, '#555');                                                     // 스피커 그릴
    for (let k = 0; k < 4; k++) o += fX(2, 4 + k * 3.5, D - 4, 1, '#2a2a2a');
    o += fX(2, 20, D - 4, 4, '#111');                                                     // 컨트롤 패널
    [4, 8, 12, 16].forEach(u => o += fX(u, 21, 2, 2, '#d0d0d0'));                        // 노브
    o += fX(3, 21, 1, 2, '#ffb347');                                                      // 불빛
    return o;
  },
  rug: (x, y) => {
    /* 핑크 러그 */
    const pk = CUR === 'miso', vv = iv(), base = vv ? vv[0] : pk ? '#3a2440' : RC.rug, acc = vv ? vv[1] : pk ? '#ff4fa3' : shade(RC.rug, .3), hc = vv ? vv[2] : pk ? '#ff9fcc' : shade(RC.rug, .45);
    const heartAt = (cx, cy, sc, z) => Array.from({ length: 20 }, (_, i) => {
      const t = i / 20 * Math.PI * 2, hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      return P(x + cx - hy * sc, y + cy + hx * sc, z);
    });
    let o = '';
    for (let b = 3; b < 50; b += 3) o += fLine(x, y, 0, b, -4, b, 0, shade(acc, .2)) + fLine(x, y, 80, b, 84, b, 0, shade(acc, .2));
    o += thick(z => fRectZ(x, y, 0, 0, 80, 50, z), base, shade(base, -.45));
    o += fpoly(fRectZ(x, y, 3, 3, 74, 44, 1.5), 'none', acc, 'stroke-width="3"');
    o += fpoly(fRectZ(x, y, 7, 7, 66, 36, 1.5), 'none', shade(acc, .25), 'stroke-dasharray="2 2"');
    /* 작은 하트 */
    [[16, 15], [32, 15], [48, 15], [64, 15], [24, 25], [56, 25], [16, 35], [32, 35], [48, 35], [64, 35]].forEach(([a, b]) => o += fpoly(heartAt(a, b, .17, 1.5), hc, null));
    o += fpoly(heartAt(40, 25, .42, 1.5), acc, shade(acc, -.3)) + fpoly(heartAt(40, 25, .24, 1.5), hc, null);
    return o;
  },
};
DRAW.cds = (x, y) => [0, 1, 2, 3].map(i => box(x, y, i * 2, 12, 12, 2, ['#e8e2ea', '#ff4fa3', '#7cc8ff', '#ffe27a'][i], '#555', '#777')).join('');
DRAW.cushion = (x, y) => {
  // 땡땡이 사탕 쿠션
  const vv = iv(), c = vv ? tri(vv[0]) : ['#ff4fa3', '#c41a72', '#e0338a'], f = vv ? tri(shade(vv[0], .3)) : ['#ff8fc0', '#d0508c', '#ea6aa6'];
  const fan = yy => box(x + 1, yy, 0, 12, 5, 10, ...f) + [2, 5, 8, 11].map(u => line([P(x + 1 + u, yy + 5, 1), P(x + 1 + u, yy + 5, 9)], shade(f[1], -.1))).join('');
  const knot = yy => box(x + 4, yy, 2, 6, 3, 5, ...c);
  let o = fan(y) + knot(y + 5);
  o += box(x, y + 8, 0, 14, 18, 9, ...c);
  o += line([P(x + 1, y + 25, 9), P(x + 13, y + 25, 9), P(x + 13, y + 9, 9)], shade(c[0], .35));
  [[3, 11], [9, 13], [5, 18], [11, 20], [3, 23], [8, 24]].forEach(([u, v]) => { const [px, py] = P(x + u, y + v, 9); o += `<rect x="${px - 1}" y="${py}" width="3" height="2" fill="#fff"/>`; });
  [[12, 5], [18, 3], [22, 6]].forEach(([v, zz]) => { const [px, py] = P(x + 14, y + v, zz); o += `<rect x="${px}" y="${py}" width="2" height="2" fill="#fff"/>`; });
  o += knot(y + 26) + fan(y + 29);
  return o;
};
DRAW.bin = (x, y) => {
  // 둥근 휴지통
  const pk = CUR === 'miso', bc = pk ? '#ff4fa3' : '#9aa0a8', dk = shade(bc, -.35), lt = shade(bc, .3);
  const [bx, by] = P(x + 6, y + 6, 0), [tx, ty] = P(x + 6, y + 6, 15);
  let o = `<ellipse cx="${bx}" cy="${by + 1}" rx="7" ry="3.5" fill="rgba(0,0,0,.25)"/>`;
  o += `<ellipse cx="${bx}" cy="${by}" rx="5" ry="2.5" fill="${dk}" stroke="#1a1216"/>`;
  o += `<polygon points="${bx - 5},${by} ${bx - 6},${ty} ${bx + 6},${ty} ${bx + 5},${by}" fill="${bc}" stroke="#1a1216"/>`;
  o += `<polygon points="${bx - 5},${by} ${bx - 6},${ty} ${bx - 3},${ty} ${bx - 2.5},${by}" fill="${lt}" stroke="none"/>`;
  o += `<polygon points="${bx + 2.5},${by} ${bx + 3},${ty} ${bx + 6},${ty} ${bx + 5},${by}" fill="${dk}" stroke="none"/>`;
  for (let k = -3; k <= 3; k += 2) o += `<line x1="${bx + k}" y1="${by - 1}" x2="${bx + k * 1.15}" y2="${ty + 1}" stroke="${shade(bc, -.15)}" stroke-width=".6"/>`;
  o += `<ellipse cx="${bx}" cy="${ty}" rx="6" ry="3" fill="${shade(bc, -.6)}" stroke="#1a1216"/>`;
  o += `<ellipse cx="${bx}" cy="${ty}" rx="6" ry="3" fill="none" stroke="${lt}" stroke-width=".8" stroke-dasharray="1 3"/>`;
  /* 구겨진 종이 두 장 */
  o += `<polygon points="${bx - 3},${ty - 1} ${bx - 1},${ty - 4} ${bx + 2},${ty - 3} ${bx + 1},${ty} ${bx - 2},${ty + 1}" fill="#fdfcf8" stroke="#1a1216" stroke-width=".7"/>`;
  o += `<polygon points="${bx + 1},${ty - 2} ${bx + 4},${ty - 3} ${bx + 5},${ty} ${bx + 2},${ty + 1}" fill="#f0eee8" stroke="#1a1216" stroke-width=".7"/>`;
  if (pk) o += `<rect x="${bx - 1}" y="${(by + ty) / 2 - 1}" width="3" height="3" fill="#fff"/><rect x="${bx}" y="${(by + ty) / 2}" width="1" height="1" fill="${bc}"/>`;
  return o;
};
DRAW.tv = (x, y) => {
  /* 2004년 브라운관 TV */
  const vv = iv(), bc = vv ? vv[0] : '#3a3a40', B = tri(bc), F = y + 24;
  const fx = (u, z, w, h, f) => faceY(x + u, F, z, w, h, f);
  let o = '';
  /* TV장: 몸통 + 칸 두 개 */
  o += box(x, y, 0, 40, 24, 13, '#6a5040', '#4a382c', '#5a4436');
  if (isBack()) {
    /* 뒷모습: 장 뒤판 + TV 뒤통수 + 전선 */
    o += line([P(x + 2, F, 11), P(x + 38, F, 11)], '#4a382c') + line([P(x + 20, F, 2), P(x + 20, F, 11)], '#4a382c');
    o += box(x + 7, y + 3, 13, 26, 10, 22, ...B);
    o += box(x + 12, y + 13, 13, 16, 7, 15, ...tri(shade(bc, -.08)));
    const H = y + 20, hx = (u, z, w, h, c) => faceY(x + u, H, z, w, h, c);
    for (let z = 18; z < 26; z += 2) o += hx(14, z, 12, .8, shade(bc, -.4));
    o += hx(17, 15, 3, 2, shade(bc, -.5)) + hx(21.5, 15, 2, 2, '#c8a040');
    o += `<polyline points="${pts([P(x + 18.5, H, 15), P(x + 18.5, F + 1, 13), P(x + 16, F + 2, 6), P(x + 12, F + 3, 0)])}" fill="none" stroke="#1a1a1e" stroke-width="1"/>`;
    const [ax, ay] = P(x + 20, y + 8, 28);
    o += `<ellipse cx="${ax}" cy="${ay}" rx="3" ry="1.4" fill="#2a2a2e" stroke="#1a1216"/>`;
    [[-9, -16], [8, -18]].forEach(([dx, dy]) => o += `<line x1="${ax}" y1="${ay - 1}" x2="${ax + dx}" y2="${ay + dy}" stroke="#c8c8d0" stroke-width="1"/><circle cx="${ax + dx}" cy="${ay + dy}" r="1.2" fill="#e8e8f0" stroke="#1a1216" stroke-width=".6"/>`);
    return o;
  }
  o += fx(2, 2, 17, 9, '#2a201a') + fx(21, 2, 17, 9, '#2a201a');
  o += line([P(x + 2, F, 11), P(x + 19, F, 11)], '#3a2c22') + line([P(x + 21, F, 11), P(x + 38, F, 11)], '#3a2c22');
  /* 왼칸: 비디오 플레이어 */
  o += fx(3, 3, 15, 4, '#1e1e22') + fx(5, 5, 8, 1, '#0a0a0c') + fx(14.5, 4.5, 2, 1, '#3fe07a');
  /* 오른칸: 비디오테이프 몇 개 */
  [['#e8e2d4', 22], ['#2a2a30', 25.5], ['#c84a4a', 29]].forEach(([c, u]) => o += fx(u, 3, 3, 7, c) + fx(u + .6, 7, 1.8, 2, '#fff'));
  /* TV는 장 위 안쪽에 (앞으로 안 튀어나오게) */
  const G = y + 19, gx = (u, z, w, h, f) => faceY(x + u, G, z, w, h, f);
  o += box(x + 12, y + 2, 13, 16, 8, 15, ...tri(shade(bc, -.08)));
  o += box(x + 7, y + 9, 13, 26, 10, 22, ...B);
  /* 베젤 + 화면 (가운데 볼록하게 밝기 차이) */
  o += gx(8.5, 15.5, 18, 17, shade(bc, -.45));
  o += gx(9.5, 16.5, 16, 15, '#1d3546');
  o += gx(10.5, 22, 14, 8.5, '#28506a') + gx(12, 24.5, 11, 4.5, '#33668a');
  o += gx(11, 28.5, 1, 2, '#bfe0f2') + gx(12, 29.5, 3, 1, '#bfe0f2');      // 유리 반사
  /* 오른쪽 패널: 스피커 + 버튼 */
  for (let z = 25; z < 31; z += 1.6) o += gx(28, z, 4, .6, shade(bc, -.35));
  [[28.3, 21], [30.5, 21]].forEach(([u, z]) => o += gx(u, z, 1.5, 1.3, shade(bc, .45)));
  o += gx(28.3, 17.5, 3.5, 2, shade(bc, -.25)) + gx(28.8, 18, 1, 1, '#ff4a4a');
  o += line([P(x + 8, G, 34.5), P(x + 32, G, 34.5)], shade(bc, .35));
  /* 토끼귀 안테나 */
  const [ax, ay] = P(x + 20, y + 6, 28);
  o += `<ellipse cx="${ax}" cy="${ay}" rx="3" ry="1.4" fill="#2a2a2e" stroke="#1a1216"/>`;
  [[-9, -16], [8, -18]].forEach(([dx, dy]) => o += `<line x1="${ax}" y1="${ay - 1}" x2="${ax + dx}" y2="${ay + dy}" stroke="#c8c8d0" stroke-width="1"/><circle cx="${ax + dx}" cy="${ay + dy}" r="1.2" fill="#e8e8f0" stroke="#1a1216" stroke-width=".6"/>`);
  return o;
};

// 앞쪽(y 고정) 평면 위 다각형
const faceShape = (x, y, uv, fill, stroke = '#1a1216') => `<polygon points="${pts(uv.map(([u, z]) => P(x + u, y, z)))}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
// 김말이: 흰색 일렉 (스트랫), 스탠드에 세워 둠
DRAW.guitar = (x, y) => {
  // 벽(x=0)과 나란히 세워 두고
  const S = 1.5, L = 0.13;
  const fx = (off, uv, f, st = '#1a1216') => `<polygon points="${pts(uv.map(([u, z]) => P(x + off - z * S * L, y + u * S, z * S)))}" fill="${f}" stroke="${st}" stroke-width="1"/>`;
  const body = [[2,6],[0,10],[1,16],[3,19],[2,24],[4,27],[6,26],[8,22],[11,22],[13,26],[15,28],[17,25],[16,19],[18,15],[17,9],[14,5],[9,4]];
  const sq = (u, z, w, h, f, st) => fx(4, [[u, z], [u + w, z], [u + w, z + h], [u, z + h]], f, st);
  /* 기타 스탠드 (뒤쪽 기둥 · 다리) */
  const Q = (off, u, z) => P(x + off - z * S * L, y + u * S, z * S);
  const bar = (a, b, c = '#2b2b2e') => `<polyline points="${pts([a, b])}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="square"/>`;
  let o = bar(Q(-1, 10, 0), Q(-1, 10, 44)) + bar(Q(-1, 10, 0), Q(-4, 10, -1)) +
    bar(Q(5, 1, 0), Q(-1, 10, 1)) + bar(Q(5, 19, 0), Q(-1, 10, 1)) +
    bar(Q(-1, 8, 44), Q(-1, 12, 44)) + bar(Q(-1, 8, 44), Q(1, 8, 46)) + bar(Q(-1, 12, 44), Q(1, 12, 46));
  o += fx(0, body, '#b8b8c0') + fx(4, body, '#f6f6f8');
  o += fx(4, [[4,9],[3,15],[6,21],[9,20],[12,22],[14,18],[13,12],[10,8]], '#e2e2e8', '#9a9aa4');
  o += [[6,12],[8,15],[10,18]].map(([u, z]) => sq(u, z, 5, 1, '#2a2a2a', '#2a2a2a')).join('');
  o += [[12,10],[13,8]].map(([u, z]) => sq(u, z, 1, 1, '#c0c0c8', '#555')).join('');
  o += fx(4, [[8,20],[11,20],[11,52],[8,52]], '#e8c890') + fx(4, [[8.5,21],[10.5,21],[10.5,51],[8.5,51]], '#c49a5c', 'none');
  o += [32,36,40,44,48].map(z => line([P(x + 4 - z * S * L, y + 8 * S, z * S), P(x + 4 - z * S * L, y + 11 * S, z * S)], '#eee')).join('');
  o += fx(4, [[7,52],[12,52],[13,56],[12,60],[8,60],[7,56]], '#f6f6f8');
  o += [[6,58],[13,58],[6,55],[13,55]].map(([u, z]) => sq(u, z, 1, 1, '#ccc', '#555')).join('');
  /* 스탠드 받침 (기타 몸통 밑을 앞에서 받쳐 줌) */
  o += bar(Q(6, 3, 3), Q(6, 16, 3)) + bar(Q(6, 3, 3), Q(6, 3, 7)) + bar(Q(6, 16, 3), Q(6, 16, 7)) + bar(Q(6, 9.5, 3), Q(-1, 10, 1));
  return o;
};
// 츄파춥스 통: 유리병 + 막대사탕
DRAW.jar = (x, y) => {
  const [cx, cy] = P(x + 7, y + 7);
  const W = 9, H = 16;
  let o = `<ellipse cx="${cx}" cy="${cy}" rx="${W}" ry="${W / 2}" fill="rgba(0,0,0,.25)"/>`;
  // 막대사탕 (병 안에서 위로 삐져나옴)
  const pops = [[-5, 26, '#ff3b5c'], [0, 30, '#ffb347'], [5, 27, '#7cc8ff'], [-2, 33, '#ff4fa3'], [3, 34, '#b56bff']];
  pops.forEach(([dx, h, c]) => {
    o += `<rect x="${cx + dx}" y="${cy - h}" width="1" height="${h - 6}" fill="#f4f4f4"/>`;
    o += `<circle cx="${cx + dx}" cy="${cy - h}" r="3.5" fill="${c}" stroke="#1a1216" stroke-width="1"/>`;
    o += `<rect x="${cx + dx - 2}" y="${cy - h - 2}" width="1" height="1" fill="#fff"/>`;
  });
  // 유리병 몸통 + 입구
  o += `<path d="M${cx - W} ${cy - H} V${cy} A${W} ${W / 2} 0 0 0 ${cx + W} ${cy} V${cy - H}" fill="rgba(200,230,255,.45)" stroke="#1a1216" stroke-width="1"/>`;
  o += `<ellipse cx="${cx}" cy="${cy - H}" rx="${W}" ry="${W / 2}" fill="rgba(220,240,255,.35)" stroke="#1a1216" stroke-width="1"/>`;
  o += `<rect x="${cx - W + 2}" y="${cy - H + 2}" width="2" height="${H - 4}" fill="rgba(255,255,255,.75)"/>`;      // 유리 반사
  o += `<rect x="${cx - 4}" y="${cy - 8}" width="8" height="5" fill="#ff4fa3" stroke="#1a1216" stroke-width="1"/>`;  // 라벨
  return o;
};

CHARS.bunny = { rows: [
  "...kk.....kk....",
  "..kLDk...kLDk...",
  "..kLpk...kLpk...",
  "..kLpk...kLpDk..",
  "..kLpk...kKpDk..",
  "..kKpDkkkKKDk...",
  ".kLLKKKKKKKKDk..",
  "kLHLKKKKKKKKDDk.",
  "kLLKwKKKKwKKKDk.",
  "kLLKeKKKKeKKKDk.",
  "kLsLKKmmKKKsDDk.",
  ".kLKKKKKKKKKDDk.",
  "..kkKKKKKKKDkk..",
  "...kPPkPPkkk....",
  "..kLkPPPkKKDk...",
  ".kLLKBBBBKKDDk..",
  ".kLLKBBBBKKKDk..",
  ".kLKKBBBKKKKDk..",
  "kLLkkkKKKkkKDDk.",
  "kHpPkk..kkpPDDk.",
  ".kkkk....kkkkk..",
], pal: { k: '#0b0709', D: '#151116', K: '#2a2530', L: '#45404d', H: '#6a6476', p: '#ff8fc0', P: '#ff4fa3',
          w: '#ffffff', e: '#100a0e', m: '#ff4fa3', s: '#ff6fae', B: '#3a3442' } };

// ----- 미르 방 소품 -----
DRAW.rack = (x, y) => {   // 옷걸이 행거 + 흰 트랙 재킷
  let o = box(x, y, 0, 4, 30, 2, '#444', '#222', '#333') + box(x, y, 0, 2, 2, 60, '#555', '#333', '#444') + box(x, y + 28, 0, 2, 2, 60, '#555', '#333', '#444') +
          box(x, y, 58, 2, 30, 2, '#666', '#444', '#555');
  const jk = (yy) => {
    let j = `<polygon points="${pts([P(x + 2, yy, 56), P(x + 2, yy + 12, 56), P(x + 2, yy + 13, 26), P(x + 2, yy - 1, 26)])}" fill="#f4f4f6" stroke="#1a1216"/>`;
    j += line([P(x + 2, yy + 6, 55), P(x + 2, yy + 6, 27)], '#c4c6d0');                                   // 지퍼
    j += line([P(x + 2, yy, 54), P(x + 2, yy - 1, 28)], '#2a2a30') + line([P(x + 2, yy + 12, 54), P(x + 2, yy + 13, 28)], '#2a2a30');   // 줄무늬
    return j;
  };
  return o + jk(y + 5) + `<polygon points="${pts([P(x + 2, y + 19, 56), P(x + 2, y + 27, 56), P(x + 2, y + 27, 34), P(x + 2, y + 19, 34)])}" fill="#2c3550" stroke="#1a1216"/>`;
};
DRAW.ashtray = (x, y) => box(x, y, 0, 10, 10, 3, '#9aa0aa', '#6a707a', '#80868f') + `<polygon points="${pts([P(x + 2, y + 2, 3), P(x + 8, y + 2, 3), P(x + 8, y + 8, 3), P(x + 2, y + 8, 3)])}" fill="#3a3a3a"/>` +
  [[3, 4], [6, 5], [4, 7]].map(([u, v]) => { const [px, py] = P(x + u, y + v, 4); return `<rect x="${px}" y="${py - 1}" width="3" height="1" fill="#f4efe6"/><rect x="${px + 3}" y="${py - 1}" width="1" height="1" fill="#d8a060"/>`; }).join('');
DRAW.cans = (x, y) => [[0, 0, '#2e7d4f'], [7, 3, '#c0c4cc'], [2, 9, '#2e7d4f']].map(([u, v, c], k) =>
  k === 2 ? box(x + u, y + v, 0, 10, 5, 5, c, shade(c, -.3), shade(c, -.15)) + box(x + u + 10, y + v + 1, 1, 1, 3, 3, '#ddd', '#aaa', '#bbb')    // 쓰러진 캔
          : box(x + u, y + v, 0, 5, 5, 10, c, shade(c, -.3), shade(c, -.15)) + box(x + u + 1, y + v + 1, 10, 3, 3, 1, '#ddd', '#aaa', '#bbb')).join('');
DRAW.sneakers = (x, y) => [0, 8].map(v => box(x, y + v, 0, 14, 6, 3, '#f4f4f6', '#c4c6d0', '#d8dae2') + box(x, y + v + 1, 3, 7, 4, 3, '#f4f4f6', '#c4c6d0', '#d8dae2') +
  line([P(x + 1, y + v + 6, 1), P(x + 13, y + v + 6, 1)], '#2a2a30')).join('');

// 천 덮어 둔 디지털 피아노
DRAW.piano = (x, y) => {
  const W = 16, D = 62, Z = 26;
  let o = '';
  [[2, 4], [2, D - 7], [W - 5, 4], [W - 5, D - 7]].forEach(([a, b]) => o += box(x + a, y + b, 0, 3, 3, Z, '#2a2a2e', '#1a1a1e', '#222226'));
  o += box(x + 2, y + 6, 6, W - 4, D - 12, 2, '#333', '#222', '#2a2a2e');                         // 받침대 가로대
  o += box(x, y, Z, W, D, 6, '#2a2a2e', '#1a1a1e', '#222226');                                   // 본체
  // 천 걷힌 끝쪽으로 건반 몇 개
  const kz = Z + 4;
  for (let k = 0; k < 6; k++) {
    const yy = y + D - 14 + k * 2;
    o += `<polygon points="${pts([P(x + W, yy, kz), P(x + W, yy + 2, kz), P(x + W, yy + 2, kz + 2), P(x + W, yy, kz + 2)])}" fill="#f4f4f0" stroke="#999"/>`;
    if (k % 3 !== 2) o += `<rect x="${P(x + W, yy + 2, kz + 2)[0]}" y="${P(x + W, yy + 2, kz + 2)[1] - 1}" width="1" height="2" fill="#111"/>`;
  }
  // 천: 윗면을 덮고 앞으로 늘어짐
  const cl = '#b9b1a4', cd = '#968e80', ch = '#d4cdc0';
  o += `<polygon points="${pts([P(x - 1, y - 1, Z + 7), P(x + W + 1, y - 1, Z + 7), P(x + W + 1, y + D - 16, Z + 7), P(x - 1, y + D - 12, Z + 7)])}" fill="${cl}" stroke="#1a1216"/>`;
  const hem = []; for (let t = -1; t <= D - 16; t += 4) hem.push(P(x + W + 2, y + t, Z - 3 - (t / 4 % 2 ? 2 : 0)));
  o += `<polygon points="${pts([P(x + W + 1, y - 1, Z + 7), P(x + W + 1, y + D - 16, Z + 7), ...hem.reverse()])}" fill="${cd}" stroke="#1a1216"/>`;
  for (let t = 6; t < D - 18; t += 9) o += line([P(x + W + 1, y + t, Z + 6), P(x + W + 2, y + t + 1, Z - 2)], shade(cd, -.18));   // 주름
  o += line([P(x + 2, y + 4, Z + 7), P(x + W - 2, y + 20, Z + 7)], ch) + line([P(x + 3, y + 30, Z + 7), P(x + W - 3, y + 40, Z + 7)], ch);
  o += `<polygon points="${pts([P(x - 1, y - 1, Z + 7), P(x - 1, y + D - 12, Z + 7), P(x - 2, y + D - 14, Z + 1), P(x - 2, y, Z + 1)])}" fill="${shade(cl, -.1)}"/>`;
  return o;
};
const SPRITE_ITEMS = { miso: 1, seomir: 1, bunny: 1.5, bomin: 1 };

/* 기본 아이템 */
const bookFace = (X, y0, z0, w, h, fill) => poly([P(X, y0, z0), P(X, y0 + w, z0), P(X, y0 + w, z0 + h), P(X, y0, z0 + h)], fill);
Object.assign(DRAW, {
  b_plant: (x, y) => {
    const vv = iv(), pot = vv ? vv[0] : '#d68a5c';
    let o = box(x + 3, y + 3, 0, 8, 8, 9, ...(vv ? tri(pot) : ['#d68a5c', '#a35e3a', '#bd734b'])) + box(x + 2, y + 2, 9, 10, 10, 2, ...(vv ? tri(shade(pot, .1)) : ['#e29a6c', '#ad6842', '#c67e55']));
    o += `<polygon points="${pts([P(x + 3, y + 3, 11), P(x + 11, y + 3, 11), P(x + 11, y + 11, 11), P(x + 3, y + 11, 11)])}" fill="#4a3324"/>`;
    const [sx, sy] = P(x + 7, y + 7, 11);
    /* 잎: [시작 높이, 방향, 길이, 색] */
    [[2, -1, 13, '#4f9a45'], [3, 1, 14, '#5aa84e'], [6, -1, 11, '#66b85a'], [7, 1, 10, '#4f9a45'], [9, 0, 12, '#74c466'], [5, 0.4, 13, '#5aa84e']].forEach(([h, dr, l, c]) => {
      const bx = sx, by = sy - h, tx = bx + dr * l * 0.75, ty = by - l;
      o += `<polygon points="${bx},${by} ${Math.round(bx + dr * l * 0.2 - 3)},${Math.round(by - l * 0.55)} ${Math.round(tx)},${Math.round(ty)} ${Math.round(bx + dr * l * 0.55 + 3)},${Math.round(by - l * 0.45)}" fill="${c}" stroke="#1a1216" stroke-width="1"/>`;
      o += `<polyline points="${bx},${by} ${Math.round(tx)},${Math.round(ty)}" fill="none" stroke="${shade(c, .35)}" stroke-width="1"/>`;
    });
    return o;
  },
  b_shelf: (x, y) => {
    const W = 14, D = 48, H = 64, X = x + W;
    const vv = iv(), wd = vv ? vv[0] : '#b98352';
    let o = box(x, y, 0, W, D, H, wd, shade(wd, -.28), shade(wd, -.66));
    const ff = (y0, z0, w, h, f) => poly([P(X, y + y0, z0), P(X, y + y0 + w, z0), P(X, y + y0 + w, z0 + h), P(X, y + y0, z0 + h)], f, 'stroke="none"');
    const cols = ['#a85454', '#4f6a94', '#c8a24e', '#5f8a66', '#7d6a9a', '#e6dccb', '#6a4a3a'];
    [3, 24, 45].forEach((z, r) => {
      let t = 3, k = r * 2;
      while (t < D - 6) {
        const bw = 3 + (k % 2), bh = 13 + ((k * 5) % 4);
        if (t + bw > D - 3) break;
        o += ff(t, z, bw, bh, cols[k % cols.length]) + ff(t, z + bh - 2, bw, 1, shade(cols[k % cols.length], .3));
        t += bw; k++;
        if (k % 5 === 0) t += 2;
      }
    });
    const fr = shade(wd, -.12);
    [0, 21, 42, 61].forEach(z => o += ff(0, z, D, 3, fr));
    o += ff(0, 0, 2, H, fr) + ff(D - 2, 0, 2, H, fr);
    return o;
  },
  b_sofa: (x, y) => {
    const vv = iv();
    const [T, L, R] = vv ? tri(vv[0]) : ['#d9c9b1', '#a8957b', '#c3b197'], [cT, cL, cR] = vv ? tri(vv[1]) : ['#e6d8c2', '#b3a185', '#cfbea2'];
    const AC = vv ? tri(vv[2]) : ['#c96a6a', '#9a4a4a', '#b45a5a'];
    if (isBack()) {
      /* 뒷모습: 받침 */
      let o = box(x, y, 0, 60, 26, 10, T, L, R);
      o += box(x, y, 10, 7, 20, 8, T, L, R);
      o += box(x + 7, y, 10, 23, 16, 5, cT, cL, cR) + box(x + 30, y, 10, 23, 16, 5, cT, cL, cR);
      o += box(x + 7, y + 16, 15, 23, 4, 11, cT, cL, cR) + box(x + 30, y + 16, 15, 23, 4, 11, cT, cL, cR);
      o += box(x + 53, y, 10, 7, 20, 8, T, L, R);   // 오른쪽 팔걸이 (등받이 뒤에 가려지게 먼저)
      o += box(x, y + 20, 10, 60, 6, 18, T, L, R);
      /* 등판 바느질선 */
      o += line([P(x + 2, y + 26, 25), P(x + 58, y + 26, 25)], shade(L, -.15)) + line([P(x + 30, y + 26, 12), P(x + 30, y + 26, 25)], shade(L, -.15));
      return o;
    }
    /* 뒤에 있는 것부터 */
    let o = box(x, y, 0, 60, 26, 10, T, L, R);
    o += box(x, y, 10, 60, 6, 18, T, L, R);
    o += box(x, y + 6, 10, 7, 20, 8, T, L, R);
    o += box(x + 7, y + 6, 15, 23, 4, 11, cT, cL, cR) + box(x + 30, y + 6, 15, 23, 4, 11, cT, cL, cR);
    o += box(x + 7, y + 10, 10, 23, 16, 5, cT, cL, cR) + box(x + 30, y + 10, 10, 23, 16, 5, cT, cL, cR);
    o += box(x + 10, y + 11, 15, 8, 7, 6, ...AC);
    o += box(x + 53, y + 6, 10, 7, 20, 8, T, L, R);
    return o;
  },
  b_table: (x, y) => {
    let o = '';
    const vv = iv();
    [[1, 1], [32, 1], [1, 20], [32, 20]].forEach(([a, b]) => o += box(x + a, y + b, 0, 2, 2, 12, ...(vv ? tri(vv[1]) : ['#8a5e38', '#5e3e22', '#74502e'])));
    o += box(x, y, 12, 35, 23, 2, ...(vv ? tri(vv[0]) : ['#c99a68', '#8f6440', '#ad7d52']));
    o += box(x + 14, y + 8, 14, 4, 4, 5, '#f4f4f4', '#cfcfcf', '#e2e2e2');
    const [hx, hy] = P(x + 18, y + 10, 17); o += `<rect x="${hx}" y="${hy - 1}" width="2" height="3" fill="none" stroke="#cfcfcf"/>`;
    const [cx, cy] = P(x + 16, y + 10, 19); o += `<rect x="${cx - 1}" y="${cy}" width="3" height="1" fill="#7a4a2a"/>`;
    return o;
  },
  b_lamp: (x, y) => {
    const [bx, by] = P(x + 6, y + 6, 0), [, ty] = P(x + 6, y + 6, 44);
    let o = `<ellipse cx="${bx}" cy="${by + 1}" rx="7" ry="3" fill="rgba(0,0,0,.25)"/>`;
    /* 받침 (납작한 원통) */
    o += `<ellipse cx="${bx}" cy="${by}" rx="5" ry="2.5" fill="#2a2a2c" stroke="#1a1216"/><rect x="${bx - 5}" y="${by - 2}" width="10" height="2" fill="#2a2a2c"/><ellipse cx="${bx}" cy="${by - 2}" rx="5" ry="2.5" fill="#4a4a4e" stroke="#1a1216"/><ellipse cx="${bx - 1}" cy="${by - 2.5}" rx="2" ry=".8" fill="#6a6a70"/>`;
    /* 기둥 (왼쪽 밝게) */
    o += `<rect x="${bx - 1}" y="${ty + 2}" width="1" height="${by - ty - 4}" fill="#9a9aa0"/><rect x="${bx}" y="${ty + 2}" width="1" height="${by - ty - 4}" fill="#5a5a60"/>`;
    /* 갓 (원뿔대) */
    const tY = ty - 9, bY = ty + 2;
    const sh = iv() || ['#fff6dc', '#e6d2a4'];
    o += `<polygon points="${bx - 4},${tY} ${bx},${tY + 1} ${bx},${bY + 3} ${bx - 8},${bY}" fill="${sh[0]}"/>`;
    o += `<polygon points="${bx},${tY + 1} ${bx + 4},${tY} ${bx + 8},${bY} ${bx},${bY + 3}" fill="${sh[1]}"/>`;
    o += `<polyline points="${bx - 4},${tY} ${bx - 8},${bY}" stroke="#1a1216" fill="none"/><polyline points="${bx + 4},${tY} ${bx + 8},${bY}" stroke="#1a1216" fill="none"/>`;
    o += `<ellipse cx="${bx}" cy="${tY}" rx="4" ry="1.5" fill="${shade(sh[1], -.12)}" stroke="#1a1216"/>`;
    o += `<path d="M ${bx - 8} ${bY} Q ${bx} ${bY + 6} ${bx + 8} ${bY}" fill="none" stroke="#1a1216"/>`;
    o += `<path d="M ${bx - 7} ${bY + 1} Q ${bx} ${bY + 5} ${bx + 7} ${bY + 1}" fill="none" stroke="#fff3b8"/>`;
    return o;
  },
  b_fan: (x, y) => {
    const [bx, by] = P(x + 7, y + 7, 0), [cx, cy] = P(x + 7, y + 7, 30);
    let o = `<ellipse cx="${bx}" cy="${by + 1}" rx="8" ry="3.5" fill="rgba(0,0,0,.22)"/>`;
    /* 받침 원통 */
    o += `<ellipse cx="${bx}" cy="${by}" rx="7" ry="3.2" fill="#c9c9cc" stroke="#1a1216"/><rect x="${bx - 7}" y="${by - 2}" width="14" height="2" fill="#c9c9cc"/><ellipse cx="${bx}" cy="${by - 2}" rx="7" ry="3.2" fill="#f2f2f4" stroke="#1a1216"/>`;
    o += `<rect x="${bx + 2}" y="${by - 3}" width="2" height="1" fill="#8ec9e3"/><rect x="${bx - 3}" y="${by - 3}" width="2" height="1" fill="#bbbbbe"/>`;
    /* 목 (왼쪽 밝게) */
    o += `<rect x="${bx - 1}" y="${cy + 6}" width="2" height="${by - cy - 8}" fill="#f4f4f6" stroke="#1a1216" stroke-width=".6"/><rect x="${bx + 1}" y="${cy + 6}" width="1" height="${by - cy - 8}" fill="#c4c4c8"/>`;
    /* 모터 (머리 뒤로 튀어나온 부분) */
    o += `<ellipse cx="${cx + 4}" cy="${cy + 1}" rx="3.5" ry="4" fill="#d6d6da" stroke="#1a1216"/>`;
    /* 머리 두께 (뒤 테두리) → 앞 망 */
    const fv = iv() || ['#7fbfdc', '#b9d3e0'];
    o += `<ellipse cx="${cx + 1.5}" cy="${cy}" rx="8" ry="9.5" fill="${fv[1]}" stroke="#1a1216"/>`;
    o += `<ellipse cx="${cx}" cy="${cy}" rx="8" ry="9.5" fill="#eaf6fc" stroke="#1a1216"/>`;
    /* 날개 3장 + 하이라이트 */
    [[-3.5, -3, -30], [3.5, -2, 40], [0, 4.5, 90]].forEach(([dx, dy, r]) => {
      o += `<ellipse cx="${cx + dx}" cy="${cy + dy}" rx="3.6" ry="2.2" fill="${fv[0]}" transform="rotate(${r} ${cx + dx} ${cy + dy})"/>`;
      o += `<ellipse cx="${cx + dx - .6}" cy="${cy + dy - .6}" rx="1.6" ry=".8" fill="${shade(fv[0], .4)}" transform="rotate(${r} ${cx + dx} ${cy + dy})"/>`;
    });
    /* 망 줄 */
    o += `<ellipse cx="${cx}" cy="${cy}" rx="5.5" ry="6.5" fill="none" stroke="#c4dde9" stroke-width=".7"/>`;
    for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; o += `<line x1="${cx}" y1="${cy}" x2="${(cx + 7.6 * Math.cos(t)).toFixed(1)}" y2="${(cy + 9 * Math.sin(t)).toFixed(1)}" stroke="#d4e8f2" stroke-width=".5"/>`; }
    o += `<circle cx="${cx}" cy="${cy}" r="1.8" fill="#4a7f9a" stroke="#1a1216" stroke-width=".6"/><rect x="${cx - 1}" y="${cy - 1}" width="1" height="1" fill="#9ccbe0"/>`;
    return o;
  },
  b_mirror: (x, y) => {
    /* 흰 테두리 전신거울 (벽에 기대 세운 모양) */
    const X = x + 4, D = 24, H = 56;
    const g = (y0, z0, w, h, f, ex = 'stroke="none"') => poly([P(X, y + y0, z0), P(X, y + y0 + w, z0), P(X, y + y0 + w, z0 + h), P(X, y + y0, z0 + h)], f, ex);
    let o = box(x, y, 0, 4, D, H, '#f6f2ea', '#cfc7b8', '#e6dfd2');
    o += g(3, 4, D - 6, H - 8, '#b9dcee', '');
    o += g(3, 4, D - 6, 16, '#a8d0e6') + g(3, 34, D - 6, 18, '#cfe9f5');
    /* 반사 빛줄기 (비스듬히 두 줄) */
    o += `<polygon points="${pts([P(X, y + 6, 46), P(X, y + 9, 46), P(X, y + 15, 26), P(X, y + 12, 26)])}" fill="rgba(255,255,255,.75)"/>`;
    o += `<polygon points="${pts([P(X, y + 12, 49), P(X, y + 13, 49), P(X, y + 19, 30), P(X, y + 18, 30)])}" fill="rgba(255,255,255,.6)"/>`;
    /* 아래 받침 다리 */
    o += box(x + 3, y + 2, 0, 5, 3, 3, '#cfc7b8', '#a8a091', '#bdb5a6') + box(x + 3, y + D - 5, 0, 5, 3, 3, '#cfc7b8', '#a8a091', '#bdb5a6');
    return o;
  },
  b_bear: (x, y) => {
    const [cx, cy] = P(x + 6, y + 6, 0), c = (iv() || ['#c08a58'])[0], d = shade(c, -.2);
    return `<ellipse cx="${cx}" cy="${cy}" rx="7" ry="2.5" fill="rgba(0,0,0,.25)"/>` +
      `<ellipse cx="${cx}" cy="${cy - 6}" rx="6" ry="6" fill="${c}" stroke="#1a1216"/>` +
      `<ellipse cx="${cx}" cy="${cy - 5}" rx="3" ry="3" fill="#e8caa0"/>` +
      /* 팔 (몸 양옆) */
      `<ellipse cx="${cx - 6}" cy="${cy - 7}" rx="2" ry="3.5" fill="${c}" stroke="#1a1216"/><ellipse cx="${cx + 6}" cy="${cy - 7}" rx="2" ry="3.5" fill="${c}" stroke="#1a1216"/>` +
      /* 다리 (앞으로 쭉, 발바닥) */
      `<ellipse cx="${cx - 3.5}" cy="${cy - 1}" rx="3" ry="2.5" fill="${c}" stroke="#1a1216"/><ellipse cx="${cx + 3.5}" cy="${cy - 1}" rx="3" ry="2.5" fill="${c}" stroke="#1a1216"/>` +
      `<ellipse cx="${cx - 3.5}" cy="${cy - 0.5}" rx="1.5" ry="1.2" fill="#e8caa0"/><ellipse cx="${cx + 3.5}" cy="${cy - 0.5}" rx="1.5" ry="1.2" fill="#e8caa0"/>` +
      `<circle cx="${cx - 5}" cy="${cy - 18}" r="2.5" fill="${c}" stroke="#1a1216"/><circle cx="${cx + 5}" cy="${cy - 18}" r="2.5" fill="${c}" stroke="#1a1216"/>` +
      `<circle cx="${cx}" cy="${cy - 14}" r="5.5" fill="${c}" stroke="#1a1216"/>` +
      `<ellipse cx="${cx}" cy="${cy - 12}" rx="2.5" ry="1.8" fill="#e8caa0"/>` +
      `<rect x="${cx - 3}" y="${cy - 16}" width="1" height="1" fill="#1a1216"/><rect x="${cx + 2}" y="${cy - 16}" width="1" height="1" fill="#1a1216"/><rect x="${cx}" y="${cy - 13}" width="1" height="1" fill="#1a1216"/>` +
      `<rect x="${cx - 2}" y="${cy - 9}" width="5" height="2" fill="#c45a5a"/>`;
  },
  b_rug: (x, y) => {
    const [cx, cy] = P(x + 30, y + 20, 0), vv = iv() || ['#e9dcc0', '#c48a7a', '#f2e8d4'];
    return `<ellipse cx="${cx}" cy="${cy}" rx="34" ry="17" fill="${vv[0]}" stroke="${shade(vv[0], -.3)}"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="27" ry="13" fill="none" stroke="${vv[1]}"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="19" ry="9" fill="${vv[2]}" stroke="${vv[1]}"/>`;
  },
});
/* 러그 여러 가지 */
const fpoly = (pp, fill, st = '#1a1216', extra = '') => `<polygon points="${pts(pp)}" fill="${fill}" ${st ? `stroke="${st}" stroke-width="1"` : 'stroke="none"'} ${extra}/>`;
/* 바닥 위 모양 */
const fRing = (x, y, cx, cy, n, rf, z = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, r = rf(t, i); return P(x + cx + r[0] * Math.cos(t), y + cy + r[1] * Math.sin(t), z); });
/* 두께감: 아래(z=0)는 진한 테두리 */
const thick = (shape, top, edge) => fpoly(shape(0), edge) + fpoly(shape(1.5), top, null);
const fRectZ = (x, y, a, b, w, d, z) => [P(x + a, y + b, z), P(x + a + w, y + b, z), P(x + a + w, y + b + d, z), P(x + a, y + b + d, z)];
const fLine = (x, y, a1, b1, a2, b2, z, col, extra = '') => `<polyline points="${pts([P(x + a1, y + b1, z), P(x + a2, y + b2, z)])}" fill="none" stroke="${col}" stroke-width="1" ${extra}/>`;
Object.assign(DRAW, {
  /* 동그란 러그: 땋은 링이 여러 겹 */
  b_rug: (x, y) => {
    const vv = iv() || ['#e9dcc0', '#c48a7a', '#f2e8d4'];
    const ring = (s, z) => fRing(x, y, 30, 20, 40, () => [29 * s, 19 * s], z);
    let o = thick(s => ring(1, s), vv[0], shade(vv[0], -.38));
    [[.86, vv[1]], [.7, vv[0]], [.56, vv[1]], [.42, vv[2]]].forEach(([k, c], i) =>
      o += fpoly(ring(k, 1.5), c, shade(c, -.25), 'stroke-dasharray="2 1"'));
    o += fpoly(ring(.2, 1.5), shade(vv[1], .2), null);
    return o;
  },
  /* 줄무늬 러그: 짠 줄 + 양끝 술 */
  b_rug_stripe: (x, y) => {
    const base = '#f2e6d0', cols = ['#c96a6a', '#5a7ac4', '#e8c43a', '#5a7ac4', '#c96a6a'];
    let o = '';
    for (let b = 2; b < 36; b += 3) o += fLine(x, y, 0, b, -4, b, 0, '#e8dcc0') + fLine(x, y, 60, b, 64, b, 0, '#e8dcc0');
    o += thick(z => fRectZ(x, y, 0, 0, 60, 36, z), base, '#b8a888');
    cols.forEach((c, i) => {
      const a = 7 + i * 10;
      o += fpoly(fRectZ(x, y, a, 2, 5, 32, 1.5), c, null);
      o += fLine(x, y, a, 2, a, 34, 1.5, shade(c, -.3)) + fLine(x, y, a + 5, 2, a + 5, 34, 1.5, shade(c, .3));
    });
    for (let b = 4; b < 34; b += 3) o += fLine(x, y, 1, b, 59, b, 1.5, 'rgba(0,0,0,.06)');
    o += fpoly(fRectZ(x, y, 2, 1, 56, 34, 1.5), 'none', '#d8c8a8');
    return o;
  },
  /* 체크 러그 */
  b_rug_check: (x, y) => {
    let o = thick(z => fRectZ(x, y, 0, 0, 50, 50, z), '#fffafb', '#d8a8b4');
    for (let i = 0; i < 5; i++) {
      o += fpoly(fRectZ(x, y, i * 10 + 2.5, 0, 5, 50, 1.5), 'rgba(232,110,140,.38)', null);
      o += fpoly(fRectZ(x, y, 0, i * 10 + 2.5, 50, 5, 1.5), 'rgba(232,110,140,.38)', null);
    }
    o += fpoly(fRectZ(x, y, 1.5, 1.5, 47, 47, 1.5), 'none', '#e2788f', 'stroke-dasharray="2 1"');
    return o;
  },
  /* 하트 러그: 두께 + 안쪽 스티치 + 반짝 */
  b_rug_heart: (x, y) => {
    const heart = (s, z) => Array.from({ length: 36 }, (_, i) => {
      const t = i / 36 * Math.PI * 2, hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      return P(x + 22 - hy * s * 1.1, y + 20 + hx * s * 1.1, z);
    });
    let o = thick(z => heart(1, z), '#ff8fb0', '#c4567a');
    o += fpoly(heart(.82, 1.5), 'none', '#ffd2df', 'stroke-dasharray="2 1"');
    o += fpoly(heart(.5, 1.5), '#ffb3c9', null);
    const [hx, hy] = P(x + 28, y + 12, 1.5); o += `<ellipse cx="${hx}" cy="${hy}" rx="3" ry="1.2" fill="rgba(255,255,255,.7)"/>`;
    return o;
  },
  /* 털 러그: 들쭉날쭉한 털 테두리 + 안쪽 결 */
  b_rug_fur: (x, y) => {
    const tuft = (t, i) => { const n = .82 + .18 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .9)); return [25 * n, 17 * n]; };
    let o = fpoly(fRing(x, y, 25, 17, 56, tuft, 0), '#d8d0c2', '#a8a092');
    o += fpoly(fRing(x, y, 25, 17, 56, (t, i) => tuft(t, i).map(v => v * .97), 1.5), '#f8f5ef', null);
    o += fpoly(fRing(x, y, 25, 17, 30, () => [17, 11.5], 1.5), '#f1ece3', null);
    for (let i = 0; i < 28; i++) {
      const t = i / 28 * Math.PI * 2, r1 = .62, r2 = .8;
      o += fLine(x, y, 25 + 25 * r1 * Math.cos(t), 17 + 17 * r1 * Math.sin(t), 25 + 25 * r2 * Math.cos(t + .12), 17 + 17 * r2 * Math.sin(t + .12), 1.5, '#e2dbcf');
    }
    return o;
  },
  /* 별 러그: 두께 + 안쪽 스티치 */
  b_rug_star: (x, y) => {
    const star = (s, z) => fRing(x, y, 23, 23, 10, (t, i) => i % 2 ? [9.5 * s, 9.5 * s] : [23 * s, 23 * s], z);
    let o = thick(z => star(1, z), '#ffd95a', '#b8902a');
    o += fpoly(star(.78, 1.5), 'none', '#fff2b0', 'stroke-dasharray="2 1"');
    o += fpoly(star(.4, 1.5), '#ffe68a', null);
    return o;
  },
});
/* 큰 러그 */
Object.assign(DRAW, {
  /* 큰 카펫: 페르시안풍 */
  b_rug_big: (x, y) => {
    const vv = iv() || ['#9a2f3a', '#2a3a6a', '#e8c96a'], W = 100, D = 70, [base, bord, gold] = vv;
    let o = '';
    for (let b = 3; b < D; b += 3) o += fLine(x, y, 0, b, -5, b, 0, '#efe6d2') + fLine(x, y, W, b, W + 5, b, 0, '#efe6d2');
    o += thick(z => fRectZ(x, y, 0, 0, W, D, z), base, shade(base, -.45));
    o += fpoly(fRectZ(x, y, 3, 3, W - 6, D - 6, 1.5), 'none', bord, 'stroke-width="5"');
    o += fpoly(fRectZ(x, y, 7, 7, W - 14, D - 14, 1.5), 'none', gold);
    for (let a = 14; a < W - 10; a += 10) for (let b = 13; b < D - 10; b += 10) {
      if (Math.abs(a - W / 2) < 18 && Math.abs(b - D / 2) < 14) continue;
      o += fpoly([P(x + a, y + b - 2.5, 1.5), P(x + a + 2.5, y + b, 1.5), P(x + a, y + b + 2.5, 1.5), P(x + a - 2.5, y + b, 1.5)], shade(base, .35), null);
    }
    const md = (s, c, st) => fpoly([P(x + W / 2, y + D / 2 - 13 * s, 1.5), P(x + W / 2 + 18 * s, y + D / 2, 1.5), P(x + W / 2, y + D / 2 + 13 * s, 1.5), P(x + W / 2 - 18 * s, y + D / 2, 1.5)], c, st);
    o += md(1, bord, gold) + md(.62, gold, null) + md(.32, base, null);
    return o;
  },
  /* 큰 동그란 러그 */
  b_rug_bigr: (x, y) => {
    const vv = iv() || ['#e9dcc0', '#c48a7a', '#f2e8d4'];
    const ring = (s, z) => fRing(x, y, 48, 32, 56, () => [47 * s, 31 * s], z);
    let o = thick(s => ring(1, s), vv[0], shade(vv[0], -.38));
    [[.9, vv[1]], [.78, vv[0]], [.66, vv[1]], [.54, vv[2]], [.42, vv[1]], [.3, vv[0]]].forEach(([k, c]) => o += fpoly(ring(k, 1.5), c, shade(c, -.25), 'stroke-dasharray="2 1"'));
    o += fpoly(ring(.14, 1.5), shade(vv[1], .2), null);
    return o;
  },
});
const BASIC_ITEMS = [
  { id: 'b_plant',  name: '화분',       x: 150, y: 90,  w: 14, d: 14, off: true },
  { id: 'b_shelf',  name: '책장',       x: 2,   y: 150, w: 14, d: 48, off: true },
  { id: 'b_sofa',   turn: true, name: '소파',       x: 40,  y: 120, w: 60, d: 26, off: true },
  { id: 'b_table',  name: '탁자',       x: 90,  y: 110, w: 36, d: 24, off: true },
  { id: 'b_lamp',   name: '스탠드',     x: 180, y: 4,   w: 12, d: 12, off: true },
  { id: 'b_fan',    name: '선풍기',     x: 200, y: 40,  w: 14, d: 14, off: true },
  { id: 'b_mirror', name: '전신거울',   x: 2,   y: 60,  w: 8,  d: 24, off: true },
  { id: 'b_bear',   name: '곰인형',     x: 100, y: 130, w: 12, d: 12, floor: false, off: true, noShadow: true },
  { id: 'b_rug',    name: '동그란 러그',  x: 60,  y: 100, w: 60, d: 40, floor: true, off: true },
  { id: 'b_rug_stripe', name: '줄무늬 러그', x: 70, y: 100, w: 60, d: 36, floor: true, off: true },
  { id: 'b_rug_check',  name: '체크 러그',   x: 70, y: 100, w: 50, d: 50, floor: true, off: true },
  { id: 'b_rug_heart',  name: '하트 러그',   x: 70, y: 100, w: 44, d: 40, floor: true, off: true },
  { id: 'b_rug_fur',    name: '털 러그',     x: 70, y: 100, w: 50, d: 34, floor: true, off: true },
  { id: 'b_rug_star',   name: '별 러그',     x: 70, y: 100, w: 46, d: 46, floor: true, off: true },
  { id: 'b_rug_big',  name: '큰 카펫',       x: 40, y: 40, w: 100, d: 70, floor: true, off: true },
  { id: 'b_rug_bigr', name: '큰 동그란 러그', x: 40, y: 40, w: 96,  d: 64, floor: true, off: true },
  { id: 'b_curtain', name: '커튼',      wall: 'L', off: true },
  { id: 'b_cal',    name: '달력',       wall: 'R', off: true },
  { id: 'b_wshelf', name: '벽 선반',    wall: 'L', off: true },
];
const ITEMS_MISO = [
  { id: 'window', name: '창문',        wall: 'L' },
  { id: 'poster', name: '밴드 포스터', wall: 'R' },
  { id: 'rug',    name: '핑크 러그',   x: 70,  y: 80,  w: 80, d: 50, floor: true },
  { id: 'desk',   name: '컴퓨터 책상', x: 10,  y: 2,   w: 70, d: 36 },
  { id: 'pc',     name: '컴퓨터',      x: 26,  y: 5,   w: 28, d: 28, lift: 38, noShadow: true, onDesk: [-5, -1] },
  { id: 'dlamp',  name: '책상 스탠드', x: 66,  y: 8,   w: 10, d: 10, lift: 38, noShadow: true, onDesk: [26, -7] },
  { id: 'bed',    name: '침대',        x: 112, y: 2,   w: 96, d: 56 },
  { id: 'amp',    name: '앰프',        x: 4,   y: 100, w: 18, d: 22 },
  { id: 'guitar', name: '김말이',      x: 14,  y: 150, w: 8,  d: 27 },
  { id: 'jar',    name: '츄파춥스 통',  x: 84,  y: 42,  w: 14, d: 14 },
  { id: 'lights', name: '꼬마전구',    wall: 'L' },
  { id: 'polaroid', name: '폴라로이드', wall: 'R' },
  { id: 'cds',    name: 'CD 더미',     x: 40,  y: 60,  w: 12, d: 12 },
  { id: 'cushion', name: '사탕 쿠션',  x: 118, y: 60,  w: 14, d: 34, flip: true },
  { id: 'bin',    name: '휴지통',      x: 94,  y: 2,   w: 12, d: 12 },
  { id: 'bunny',  name: '토끼 인형',   x: 148, y: 40,  w: 12, d: 12, z: 19 },
  { id: 'miso',   name: '미니미',      x: 74,  y: 112,  w: 16, d: 16, minimi: true },
];

/* 창밖 풍경 */
const WIN_VIEWS = { default: '기본', auto: '지금 시간대로', day: '맑은 낮', sunset: '노을', night: '밤하늘', rain: '비', snow: '눈' };
function winViewKey() {
  let v = (layout && layout._view) || 'default';
  if (!WIN_VIEWS[v]) v = 'default';
  if (v === 'auto') { const h = new Date().getHours(); v = h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'sunset' : 'night'; }
  return v;
}
/* 창 한 칸 그리기 */
function winPane(t0, z0, w, h, v) {
  const t1 = t0 + w, z1 = z0 + h;
  const R = (t, z, ww, hh, fill) => {
    const a = Math.max(t, t0), b = Math.min(t + ww, t1), c = Math.max(z, z0), d = Math.min(z + hh, z1);
    return b > a && d > c ? `<polygon points="${pts([P(0, a, c), P(0, b, c), P(0, b, d), P(0, a, d)])}" fill="${fill}"/>` : '';
  };
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const SKY = { day: ['#8fd0f5', '#b8e3fa'], sunset: ['#f0806a', '#ffc58a'], night: ['#1b1f3e', '#2a2f5a'], rain: ['#6f7f8f', '#8796a5'], snow: ['#aebdcc', '#c8d4e0'] }[v];
  let o = R(43, 51, 58, 40, SKY[0]) + R(43, 51, 58, 14, SKY[1]);
  if (v === 'sunset') o += R(43, 51, 58, 6, '#ffe0a6') + R(78, 51, 12, 5, '#ff9a4a') + R(80, 56, 8, 2, '#ff9a4a');
  if (v === 'day') { o += R(50, 80, 7, 7, '#ffe27a') + R(51, 79, 5, 9, '#ffe27a'); [[62, 74, 12, 3], [64, 77, 7, 2], [84, 81, 13, 3], [87, 84, 7, 2]].forEach(c => o += R(c[0], c[1], c[2], c[3], '#ffffff')); }
  if (v === 'night') { o += R(52, 80, 6, 6, '#fff4c2') + R(55, 82, 3, 4, SKY[0]); for (let k = 0; k < 18; k++) o += R(43 + Math.floor(rnd() * 58), 66 + Math.floor(rnd() * 24), 1, 1, rnd() > .7 ? '#ffe27a' : '#ffffff'); }
  /* 멀리 건물들 */
  const bc = { day: '#7fa6be', sunset: '#6a4050', night: '#0e1128', rain: '#4c5864', snow: '#8a9aaa' }[v];
  [[43, 9, 13], [52, 6, 9], [58, 10, 16], [68, 7, 10], [75, 9, 14], [84, 6, 8], [90, 11, 12]].forEach(([t, ww, hh]) => {
    o += R(t, 51, ww, hh, bc);
    if (v === 'night' || v === 'sunset') for (let z = 53; z < 51 + hh - 2; z += 3) for (let tt = t + 1; tt < t + ww - 1; tt += 3) if (rnd() > .5) o += R(tt, z, 1, 1, '#ffd66a');
  });
  if (v === 'snow') { o += R(43, 51, 58, 3, '#ffffff'); for (let k = 0; k < 40; k++) o += R(43 + Math.floor(rnd() * 58), 54 + Math.floor(rnd() * 37), 1, 1, '#ffffff'); }
  if (v === 'rain') for (let k = 0; k < 34; k++) o += R(43 + Math.floor(rnd() * 58), 52 + Math.floor(rnd() * 36), 1, 3, '#d4e2ee');
  /* 유리 반사 */
  o += R(t0 + 3, z1 - 9, 1, 6, 'rgba(255,255,255,.55)') + R(t0 + 5, z1 - 6, 1, 3, 'rgba(255,255,255,.4)');
  return o;
}
const WALLS = {
  window: () => {
    const v = winViewKey();
    if (v === 'default') return wallL(40, 48, 64, 46, RC.winF) + wallL(43, 51, 28, 40, RC.win) + wallL(74, 51, 27, 40, RC.win) +
                wallL(48, 76, 6, 4, '#fff') + wallL(85, 62, 4, 4, '#ffe27a');
    return wallL(40, 48, 64, 46, RC.winF) + winPane(43, 51, 28, 40, v) + winPane(74, 51, 27, 40, v) +
      `<polygon points="${pts([P(0, 43, 51), P(0, 71, 51), P(0, 71, 91), P(0, 43, 91)])}" fill="none" stroke="#1a1216"/>` +
      `<polygon points="${pts([P(0, 74, 51), P(0, 101, 51), P(0, 101, 91), P(0, 74, 91)])}" fill="none" stroke="#1a1216"/>`;
  },
  lights: () => { let o = ''; for (let t = 8; t < 230; t += 12) { const z = 104 - Math.abs(Math.sin(t / 19)) * 7;
      o += `<rect x="${P(0, t, z)[0] - 1}" y="${P(0, t, z)[1] - 1}" width="3" height="3" fill="${['#ff4fa3', '#ffe27a', '#7cc8ff', '#ffffff'][(t / 12 | 0) % 4]}"/>`; }
      return line(Array.from({ length: 20 }, (_, k) => P(0, 8 + k * 12, 104 - Math.abs(Math.sin((8 + k * 12) / 19)) * 7 + 1)), '#555') + o; },
  polaroid: () => [[132, 60, -3], [152, 66, 2], [172, 58, 0]].map(([t, z, r]) => wallR(t, z, 14, 16, '#f6f4ee') + wallR(t + 2, z + 4, 10, 10, ['#ff9ab8', '#7cc8ff', '#c0a0ff'][(t / 20 | 0) % 3])).join(''),
  clock: () => {
    const T = 160, Z = 80, ring = (r, f, st) => `<polygon points="${pts(Array.from({ length: 28 }, (_, k) => P(T + r * Math.cos(k / 28 * 2 * Math.PI), 0, Z + r * Math.sin(k / 28 * 2 * Math.PI))))}" fill="${f}" stroke="${st}" stroke-width="1"/>`;
    let o = ring(12, '#5a4636', '#1a1216') + ring(10, '#f8f6f0', '#3a2c22');
    [0, 1, 2, 3].forEach(k => { const [px, py] = P(T + 8 * Math.cos(k * Math.PI / 2), 0, Z + 8 * Math.sin(k * Math.PI / 2)); o += `<rect x="${px - 1}" y="${py - 1}" width="2" height="2" fill="#333"/>`; });
    o += line([P(T, 0, Z), P(T, 0, Z + 7)], '#222') + line([P(T, 0, Z), P(T + 5, 0, Z - 1)], '#222') + `<rect x="${P(T, 0, Z)[0] - 1}" y="${P(T, 0, Z)[1] - 1}" width="2" height="2" fill="#c0392b"/>`;
    return o;
  },
  frame: () => wallL(120, 52, 40, 30, '#5a4636') + wallL(123, 55, 34, 24, '#a8c4d8') + wallL(130, 58, 20, 8, '#e8eef2'),
  poster: () => {
    // 펑크 공연 전단지
    const T = 200, Z = 34, W = 50, H = 66;
    const r = (t, z, w, h, f) => `<polygon points="${pts([P(T + t, 0, Z + z), P(T + t + w, 0, Z + z), P(T + t + w, 0, Z + z + h), P(T + t, 0, Z + z + h)])}" fill="${f}"/>`;
    let o = wallR(T, Z, W, H, '#ece4d6');                                // 종이
    o += r(0, 0, W, 2, '#d6ccbc') + r(W - 2, 0, 2, H, '#d6ccbc');        // 종이 그늘
    o += r(3, H - 16, W - 6, 12, '#141014');                             // 제목 띠
    [5, 13, 21, 29, 37].forEach(t => o += r(t, H - 12, 5, 6, RC.poster)); // 굵은 글자 덩어리
    o += r(5, H - 15, 38, 1, RC.poster);
    // 큰 별
    [[22, 22, 6, 22], [14, 30, 22, 6], [17, 25, 16, 16], [20, 28, 10, 10]].forEach(([t, z, w, h]) => o += r(t, z, w, h, RC.poster));
    o += r(23, 31, 4, 4, '#141014');
    // 날짜·장소 줄
    o += r(5, 12, 26, 2, '#141014') + r(5, 8, 18, 2, '#141014') + r(34, 8, 10, 6, RC.poster);
    o += r(5, 4, 40, 1, '#8a8076');
    // 망점
    for (let t = 6; t < 46; t += 4) for (let z = 16; z < 46; z += 4) if ((t + z) % 8 === 2) o += r(t, z, 1, 1, '#141014');
    // 테이프
    o += r(-3, H - 4, 10, 5, 'rgba(255,240,200,.75)') + r(W - 7, H - 4, 10, 5, 'rgba(255,240,200,.75)') + r(-3, -2, 9, 5, 'rgba(255,240,200,.75)');
    return o;
  },
};

const ITEMS_SEOMIR = [
  { id: 'window', name: '창문',        wall: 'L' },
  { id: 'desk',   name: '컴퓨터 책상', x: 10,  y: 2,   w: 70, d: 36 },
  { id: 'pc',     name: '컴퓨터',      x: 26,  y: 5,   w: 28, d: 28, lift: 38, noShadow: true, onDesk: [-5, -1] },
  { id: 'dlamp',  name: '책상 스탠드', x: 66,  y: 8,   w: 10, d: 10, lift: 38, noShadow: true, onDesk: [26, -7] },
  { id: 'bed',    name: '침대',        x: 112, y: 2,   w: 96, d: 56 },
  { id: 'frame',  name: '액자',        wall: 'L' },
  { id: 'clock',  name: '시계',        wall: 'R' },
  { id: 'tv',     name: 'TV',          x: 4,   y: 86,  w: 40, d: 24, flip: true, turn: true },
  { id: 'piano',  name: '피아노',      x: 4,   y: 118, w: 16, d: 62 },
  { id: 'rack',   name: '옷걸이',      x: 8,   y: 50,  w: 4,  d: 30 },
  { id: 'ashtray', name: '재떨이',     x: 90,  y: 44,  w: 10, d: 10 },
  { id: 'cans',   name: '맥주캔',      x: 54,  y: 100, w: 18, d: 14 },
  { id: 'sneakers', name: '운동화',    x: 96,  y: 96,  w: 14, d: 14 },
  { id: 'seomir', name: '미니미',      x: 128, y: 104, w: 16, d: 16, minimi: true },
];
const ROOM_COLORS = {
  miso:   { w1: '#231a20', dot: '#ff4fa3', w2: '#2e2229', f1: '#2a2226', f2: '#ece6ea', b1: '#ff4fa3', b2: '#c41a72', b3: '#e0338a', rug: '#ff4fa3', poster: '#ff4fa3', win: '#3b2a4a', winF: '#141014' },
  seomir: { w1: '#e9e4da', dot: '#d8d0c2', w2: '#dcd5c8', f1: '#c49a6c', f2: '#d6ae80', b1: '#3e4a66', b2: '#2c3550', b3: '#36405a', rug: '#888', poster: '#888', win: '#a8d4f0', winF: '#f4f2ee' },
};
Object.assign(WALLS, {
  b_curtain: () => {
    const pk = CUR === 'miso', vv = iv(), c = vv ? vv[0] : pk ? '#3a2440' : '#5a6a8e', lt = shade(c, .28), dk = shade(c, -.3), acc = vv ? vv[1] : pk ? '#ff4fa3' : '#d9c9a8';
    const Q = (t, z) => P(0, t, z), poly2 = (arr, f, st = '#1a1216') => `<polygon points="${pts(arr.map(([t, z]) => Q(t, z)))}" fill="${f}" ${st ? `stroke="${st}" stroke-width="1"` : 'stroke="none"'}/>`;
    const pl = (arr, col) => `<polyline points="${pts(arr.map(([t, z]) => Q(t, z)))}" fill="none" stroke="${col}" stroke-width="1"/>`;
    const TOP = 97, TIE = 66, BOT = 34;
    /* 한 쪽 커튼 */
    const panel = (out, inn, pin, s) => {
      const lerp = (a, b, k) => a + (b - a) * k;
      const edge = [];
      for (let k = 0; k <= 6; k++) { const z = lerp(TOP, TIE, k / 6), e = Math.sin(k / 6 * Math.PI / 2); edge.push([lerp(inn, pin, e), z]); }
      for (let k = 1; k <= 6; k++) { const z = lerp(TIE, BOT, k / 6), e = Math.sin(k / 6 * Math.PI / 2); edge.push([lerp(pin, inn - s * 2, e), z]); }
      const hem = [];
      for (let k = 0; k <= 8; k++) hem.push([lerp(inn - s * 2, out, k / 8), BOT + (k % 2 ? -1.5 : 0)]);
      let o = poly2([[out, TOP], ...edge, ...hem.slice(1)], c);
      /* 주름: 위 → 묶인 곳 → 아래로 퍼지는 줄 */
      for (let f = 1; f < 6; f++) {
        const k = f / 6, tTop = lerp(out, inn, k), tTie = lerp(out, pin, k), tBot = lerp(out, inn - s * 2, k);
        o += pl([[tTop, TOP - 1], [tTie, TIE], [tBot, BOT + 1]], f % 2 ? dk : lt);
      }
      /* 끈 */
      o += poly2([[out, TIE + 2], [pin + s * 1, TIE + 2], [pin + s * 1, TIE - 2], [out, TIE - 2]], acc);
      return o;
    };
    let o = panel(30, 47, 39, 1) + panel(114, 97, 105, -1);
    /* 위 주름 장식(발란스) : 아래가 물결 */
    const val = [[28, TOP + 6], [116, TOP + 6]];
    for (let t = 116; t >= 28; t -= 4) val.push([t, TOP - 2 + ((116 - t) / 4 % 2 ? 0 : -2)]);
    o += poly2(val, lt) + pl([[28, TOP + 4], [116, TOP + 4]], c);
    /* 봉 + 양끝 장식 */
    o += pl([[25, TOP + 8], [119, TOP + 8]], '#6a5a50');
    [25, 119].forEach(t => { const [px, py] = Q(t, TOP + 8); o += `<circle cx="${px}" cy="${py}" r="2" fill="${pk ? '#c0c0c8' : '#b8956a'}" stroke="#1a1216"/>`; });
    return o;
  },
  b_cal: () => wallR(170, 150, 20, 26, '#ffffff') + wallR(170, 170, 20, 6, '#e04a4a') +
    [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => wallR(172 + c * 4.5, 154 + r * 4, 2, 2, r === 1 && c === 2 ? '#e04a4a' : '#999999')).join('')).join(''),
  b_wshelf: () => wallL(150, 120, 44, 3, '#8a5c3c') + wallL(154, 123, 4, 13, '#a85454') + wallL(158, 123, 4, 11, '#4f6a94') + wallL(162, 123, 3, 12, '#c8a24e') +
    wallL(178, 123, 8, 6, '#d68a5c') + wallL(179, 129, 6, 5, '#5aa84e'),
});
ITEMS_MISO.push(...BASIC_ITEMS); ITEMS_SEOMIR.push(...BASIC_ITEMS);
/* 보민 방: 기본 가구 + 보민 미니미 */
const NOT_BOMIN = { tv: 1, piano: 1, rack: 1, ashtray: 1, cans: 1, sneakers: 1, seomir: 1 };
const ITEMS_BOMIN = ITEMS_SEOMIR.filter(i => !NOT_BOMIN[i.id]).concat([{ id: 'bomin', name: '미니미', x: 120, y: 120, w: 16, d: 16, minimi: true }]);
ROOM_COLORS.bomin = Object.assign({}, ROOM_COLORS.seomir);
let ITEMS = ITEMS_MISO, RC = ROOM_COLORS.miso;

let lineIdx = 0, editing = false;
let DEFAULT, layout;
function loadRoom() {
  ITEMS = CUR === 'seomir' ? ITEMS_SEOMIR : CUR === 'bomin' ? ITEMS_BOMIN : ITEMS_MISO; RC = ROOM_COLORS[CUR];
  DEFAULT = Object.fromEntries(ITEMS.map(i => [i.id, { x: i.x || 0, y: i.y || 0, u: 0, v: 0, on: !i.off, flip: !!i.flip, lift: i.lift || 0 }]));
  /* 주인이 '모두에게 보이기'로 올린 배치가 있으면 그게 기본 */
  const pub = (typeof ROOM_PUB !== 'undefined' && ROOM_PUB) || {};
  for (const k in DEFAULT) if (pub[k]) Object.assign(DEFAULT[k], pub[k]);
  if (pub._wall) DEFAULT._wall = pub._wall; if (pub._floor) DEFAULT._floor = pub._floor; if (pub._view) DEFAULT._view = pub._view;
  const saved = load() || {};
  layout = structuredClone(DEFAULT);
  for (const k in layout) if (saved[k] && typeof saved[k] === 'object') Object.assign(layout[k], saved[k]);
  /* 책상에서 분리된 컴퓨터 · 스탠드 */
  ITEMS.filter(i => i.onDesk).forEach(i => {
    if (saved[i.id] || pub[i.id] || !layout.desk || !(saved.desk || pub.desk)) return;
    const D = layout.desk, dcx = D.x + 35, dcy = D.y + 18;
    let [ox, oy] = i.onDesk; if (D.flip) [ox, oy] = [oy, ox];
    Object.assign(layout[i.id], { x: Math.round(dcx + ox - i.w / 2), y: Math.round(dcy + oy - i.d / 2), lift: 38, flip: !!D.flip, on: D.on });
  });
  if (saved._wall) layout._wall = saved._wall; if (saved._floor) layout._floor = saved._floor; if (saved._view) layout._view = saved._view;
  layout._mirror = { on: false };
  lineIdx = 0; editing = false;
}

var ROOM_PUB = null;
const ROOM_MISO = {"window":{"x":0,"y":0,"u":6,"v":-7,"on":true,"flip":false,"lift":0,"col":""},"poster":{"x":0,"y":0,"u":-48,"v":32,"on":true,"flip":false,"lift":0},"rug":{"x":40,"y":93,"u":0,"v":0,"on":true,"flip":false,"lift":0,"col":""},"desk":{"x":142,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":0,"col":"v2"},"pc":{"x":147,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":38},"dlamp":{"x":192,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":38,"zb":1},"bed":{"x":0,"y":46,"u":0,"v":0,"on":true,"flip":false,"lift":0,"col":""},"amp":{"x":0,"y":154,"u":0,"v":0,"on":true,"flip":false,"lift":0},"guitar":{"x":8,"y":186,"u":0,"v":0,"on":true,"flip":false,"lift":0},"jar":{"x":169,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":28,"zb":1},"lights":{"x":0,"y":0,"u":26,"v":9,"on":true,"flip":false,"lift":0},"polaroid":{"x":0,"y":0,"u":-110,"v":3,"on":true,"flip":false,"lift":0},"cds":{"x":0,"y":157,"u":0,"v":0,"on":true,"flip":false,"lift":24,"col":""},"cushion":{"x":72,"y":106,"u":0,"v":0,"on":true,"flip":true,"lift":0,"col":"v3"},"bin":{"x":220,"y":3,"u":0,"v":0,"on":true,"flip":false,"lift":0},"bunny":{"x":73,"y":78,"u":0,"v":0,"on":true,"flip":false,"lift":0,"zb":1},"miso":{"x":125,"y":50,"u":0,"v":0,"on":true,"flip":false,"lift":0},"b_plant":{"x":0,"y":126,"u":0,"v":0,"on":true,"flip":false,"lift":0,"zb":1,"col":"v0"},"b_shelf":{"x":2,"y":150,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_sofa":{"x":-17,"y":79,"u":0,"v":0,"on":false,"flip":true,"lift":0,"col":"gray"},"b_table":{"x":90,"y":110,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_lamp":{"x":1,"y":4,"u":0,"v":0,"on":true,"flip":false,"lift":0,"col":"v0"},"b_fan":{"x":200,"y":40,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_mirror":{"x":24,"y":-8,"u":0,"v":0,"on":true,"flip":true,"lift":0},"b_bear":{"x":100,"y":130,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug":{"x":60,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_stripe":{"x":70,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_check":{"x":70,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_heart":{"x":142,"y":2,"u":0,"v":0,"on":true,"flip":true,"lift":0},"b_rug_fur":{"x":-8,"y":185,"u":0,"v":0,"on":true,"flip":true,"lift":0},"b_rug_star":{"x":70,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_big":{"x":40,"y":40,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_bigr":{"x":27,"y":80,"u":0,"v":0,"on":false,"flip":false,"lift":0,"col":"v1"},"b_curtain":{"x":0,"y":0,"u":6,"v":-1,"on":true,"flip":false,"lift":0,"col":"v1"},"b_cal":{"x":0,"y":0,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_wshelf":{"x":0,"y":0,"u":-29,"v":-68,"on":false,"flip":false,"lift":0},"_wall":"dot","_floor":"checker","_view":"auto"};   // 미소 방 기본 배치 (티스토리에 올린 것)   // 티스토리 '미니룸' 글에서 읽어 온 배치
const ROOM_SEOMIR = {"window":{"x":0,"y":0,"u":10,"v":2,"on":true,"flip":true,"lift":0},"desk":{"x":-17,"y":161,"u":0,"v":0,"on":true,"flip":true,"lift":0},"pc":{"x":0,"y":153,"u":0,"v":0,"on":true,"flip":true,"lift":38},"dlamp":{"x":0,"y":193,"u":0,"v":0,"on":true,"flip":true,"lift":38},"bed":{"x":28,"y":20,"u":0,"v":0,"on":true,"flip":true,"lift":0,"zb":-1},"frame":{"x":0,"y":0,"u":31,"v":20,"on":true,"flip":false,"lift":0},"clock":{"x":0,"y":0,"u":38,"v":9,"on":true,"flip":false,"lift":0},"tv":{"x":147,"y":56,"u":0,"v":0,"on":true,"flip":false,"lift":0,"back":true},"piano":{"x":0,"y":60,"u":0,"v":0,"on":true,"flip":false,"lift":0},"rack":{"x":0,"y":33,"u":0,"v":0,"on":true,"flip":false,"lift":0},"ashtray":{"x":0,"y":174,"u":0,"v":0,"on":true,"flip":false,"lift":20,"zb":8},"cans":{"x":16,"y":159,"u":0,"v":0,"on":true,"flip":false,"lift":0},"sneakers":{"x":110,"y":65,"u":0,"v":0,"on":true,"flip":false,"lift":0},"seomir":{"x":83,"y":148,"u":0,"v":0,"on":true,"flip":false,"lift":0},"b_plant":{"x":207,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":0},"b_shelf":{"x":2,"y":150,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_sofa":{"x":137,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":0},"b_table":{"x":90,"y":110,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_lamp":{"x":0,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":0},"b_fan":{"x":200,"y":40,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_mirror":{"x":2,"y":60,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_bear":{"x":100,"y":130,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug":{"x":60,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_stripe":{"x":70,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_check":{"x":70,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_heart":{"x":70,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_fur":{"x":70,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_star":{"x":70,"y":100,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_big":{"x":40,"y":40,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_rug_bigr":{"x":30,"y":74,"u":0,"v":0,"on":true,"flip":false,"lift":0,"col":"v2"},"b_curtain":{"x":0,"y":0,"u":11,"v":5,"on":true,"flip":true,"lift":0},"b_cal":{"x":0,"y":0,"u":0,"v":0,"on":false,"flip":false,"lift":0},"b_wshelf":{"x":0,"y":0,"u":0,"v":0,"on":false,"flip":false,"lift":0},"_floor":"carpet","_view":"auto"};   // 서미르 방 기본 배치 (티스토리에 올린 것)
const ROOM_BOMIN = {"window":{"x":0,"y":0,"u":10,"v":2,"on":true,"flip":true,"lift":0},"desk":{"x":-17,"y":161,"u":0,"v":0,"on":true,"flip":true,"lift":0},"pc":{"x":0,"y":153,"u":0,"v":0,"on":true,"flip":true,"lift":38},"dlamp":{"x":0,"y":193,"u":0,"v":0,"on":true,"flip":true,"lift":38},"bed":{"x":28,"y":20,"u":0,"v":0,"on":true,"flip":true,"lift":0,"zb":-1},"frame":{"x":0,"y":0,"u":31,"v":20,"on":true,"flip":false,"lift":0},"clock":{"x":0,"y":0,"u":38,"v":9,"on":true,"flip":false,"lift":0},"b_plant":{"x":207,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":0},"b_shelf":{"x":2,"y":60,"u":0,"v":0,"on":true,"flip":false,"lift":0},"b_sofa":{"x":137,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":0},"b_lamp":{"x":0,"y":0,"u":0,"v":0,"on":true,"flip":false,"lift":0},"b_rug_bigr":{"x":30,"y":74,"u":0,"v":0,"on":true,"flip":false,"lift":0,"col":"v2"},"b_curtain":{"x":0,"y":0,"u":11,"v":5,"on":true,"flip":true,"lift":0},"bomin":{"x":83,"y":148,"u":0,"v":0,"on":true,"flip":false,"lift":0},"_floor":"wood","_view":"auto"};
const ROOM_VER = 13;   // 기본 배치를 바꾸면 숫자를 올려서 예전 저장 배치를 초기화
function roomKey() { return (CUR === 'miso' ? 'misoRoom' : 'room_' + CUR) + '_v' + ROOM_VER; }

function load() { try { return JSON.parse(localStorage.getItem(roomKey())); } catch (e) { return null; } }
function save() { try { localStorage.setItem(roomKey(), JSON.stringify(layout)); } catch (e) {} }

/* 벽지 · 바닥 고르기 (미니룸 꾸미기에서) */
const WALLPAPERS = {
  dot:    { name: '도트 (블랙)',   kind: 'dot',    w1: '#231a20', w2: '#2e2229', dot: '#ff4fa3' },
  stripe: { name: '줄무늬 (베이지)', kind: 'stripe', w1: '#e9e4da', w2: '#dcd5c8', dot: '#d8d0c2' },
  sky:    { name: '하늘색',        kind: 'plain',  w1: '#cfe6f5', w2: '#bcdcf0', dot: '#a9cfe8' },
  pink:   { name: '핑크 체크',     kind: 'check',  w1: '#ffe3ec', w2: '#ffd6e2', dot: '#ffbdd1' },
  mint:   { name: '민트 도트',     kind: 'dot',    w1: '#dff3ea', w2: '#d0ecdf', dot: '#7fcfae' },
  brick:  { name: '벽돌',          kind: 'brick',  w1: '#b5654a', w2: '#a85c43', dot: '#8a4632' },
  star:   { name: '밤하늘 별',     kind: 'star',   w1: '#1d2140', w2: '#232850', dot: '#ffe27a' },
};
const FLOORS = {
  checker: { name: '체크 타일 (흑백)', kind: 'checker', f1: '#2a2226', f2: '#ece6ea', T: 24 },
  wood:    { name: '나무 마루',       kind: 'wood',    f2: '#d6ae80', T: 16 },
  dwood:   { name: '진한 나무',       kind: 'wood',    f2: '#8a5c3c', T: 16 },
  pinkchk: { name: '핑크 체크',       kind: 'checker', f1: '#ff9fc0', f2: '#fff0f5', T: 24 },
  tile:    { name: '흰 타일',         kind: 'tile',    f2: '#f1f1f1', T: 20 },
  carpet:  { name: '회색 카펫',       kind: 'carpet',  f2: '#8d929c' },
  tatami:  { name: '연두 장판',       kind: 'carpet',  f2: '#c9d98f' },
};
function roomWallKey() { return (layout && layout._wall && WALLPAPERS[layout._wall]) ? layout._wall : (CUR === 'miso' ? 'dot' : 'stripe'); }
function roomFloorKey() { return (layout && layout._floor && FLOORS[layout._floor]) ? layout._floor : (CUR === 'miso' ? 'checker' : 'wood'); }
function roomBase() {
  const W = WALLPAPERS[roomWallKey()], F = FLOORS[roomFloorKey()];
  const dark = parseInt(W.w1.slice(1, 3), 16) < 120;
  /* 벽지 무늬는 벽 기울기에 맞춰 비스듬히 */
  const pat = (id, bg, side) => {
    const tf = side === 'L' ? 'matrix(-1 0.5 0 1 0 0)' : 'matrix(1 0.5 0 1 0 0)';
    if (W.kind === 'brick') {
      const hi = shade(bg, .18), lo = shade(bg, -.22), mor = shade(W.dot, .55);
      const brick = (x0, y0, w) => `<rect x="${x0}" y="${y0}" width="${w}" height="5" fill="${bg}"/><rect x="${x0}" y="${y0}" width="${w}" height="1" fill="${hi}"/><rect x="${x0}" y="${y0 + 4}" width="${w}" height="1" fill="${lo}"/><rect x="${x0 + w - 1}" y="${y0}" width="1" height="5" fill="${lo}"/>`;
      return `<pattern id="${id}" width="16" height="12" patternUnits="userSpaceOnUse" patternTransform="${tf}"><rect width="16" height="12" fill="${mor}"/>` +
        brick(0, 0, 15) + brick(8, 6, 8) + brick(0, 6, 7) + `</pattern>`;
    }
    let in_ = '';
    if (W.kind === 'dot') in_ = `<rect x="6" y="5" width="2" height="4" fill="${W.dot}" opacity=".5"/><rect x="5" y="6" width="4" height="2" fill="${W.dot}" opacity=".5"/>`;
    else if (W.kind === 'stripe') in_ = `<rect x="0" y="0" width="1" height="14" fill="${W.dot}"/><rect x="7" y="0" width="1" height="14" fill="${shade(bg, -.04)}"/>`;
    else if (W.kind === 'check') in_ = `<rect x="0" y="0" width="7" height="7" fill="${W.dot}" opacity=".6"/><rect x="7" y="7" width="7" height="7" fill="${W.dot}" opacity=".6"/>`;
    else if (W.kind === 'star') in_ = `<rect x="3" y="4" width="1" height="1" fill="${W.dot}"/><rect x="10" y="10" width="1" height="1" fill="#fff" opacity=".7"/>`;
    return `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="${tf}"><rect width="14" height="14" fill="${bg}"/>${in_}</pattern>`;
  };
  let g = `<defs>${pat('wpL', W.w1, 'L')}${pat('wpR', W.w2, 'R')}${tintDefs()}</defs>`;
  g += poly([P(0, FL), P(0, 0), P(0, 0, WH), P(0, FL, WH)], 'url(#wpL)');
  g += poly([P(0, 0), P(FL, 0), P(FL, 0, WH), P(0, 0, WH)], 'url(#wpR)');
  if (dark) g += `<polygon points="${pts([P(0, 0), P(FL, 0), P(FL, 0, WH), P(0, 0, WH)])}" fill="rgba(255,255,255,.05)"/>`;   // 빛 받는 쪽 살짝 밝게
  /* 원근감: 방 모서리 쪽으로 갈수록 살짝 어둡게 */
  g += `<defs><linearGradient id="shL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>` +
       `<linearGradient id="shR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".09"/></linearGradient></defs>`;
  g += `<polygon points="${pts([P(0, FL), P(0, 0), P(0, 0, WH), P(0, FL, WH)])}" fill="url(#shL)"/>`;
  g += `<polygon points="${pts([P(0, 0), P(FL, 0), P(FL, 0, WH), P(0, 0, WH)])}" fill="url(#shR)"/>`;
  // 걸레받이 + 벽 위 몰딩
  g += poly([P(0, FL, 0), P(0, 0, 0), P(0, 0, 6), P(0, FL, 6)], shade(W.w1, dark ? .15 : -.25));
  g += poly([P(0, 0, 0), P(FL, 0, 0), P(FL, 0, 6), P(0, 0, 6)], shade(W.w2, dark ? .1 : -.25));
  g += line([P(0, FL, WH - 1), P(0, 0, WH - 1), P(FL, 0, WH - 1)], shade(W.w2, .3));
  // 바닥
  const T = F.T || 20;
  if (F.kind === 'checker') {
    for (let i = 0; i < FL / T; i++) for (let j = 0; j < FL / T; j++) {
      const dk = (i + j) % 2;
      g += `<polygon points="${pts([P(i * T, j * T), P((i + 1) * T, j * T), P((i + 1) * T, (j + 1) * T), P(i * T, (j + 1) * T)])}" fill="${dk ? F.f1 : F.f2}"/>`;
      g += line([P(i * T + 1, (j + 1) * T - 1), P((i + 1) * T - 1, (j + 1) * T - 1)], dk ? shade(F.f1, .12) : '#ffffff');
    }
  } else {
    g += `<polygon points="${pts([P(0, 0), P(FL, 0), P(FL, FL), P(0, FL)])}" fill="${F.f2}"/>`;
    if (F.kind === 'wood') for (let j = 0; j < FL / T; j++) {
      g += line([P(0, j * T), P(FL, j * T)], shade(F.f2, -.18));
      for (let i = (j % 3) * 30; i < FL; i += 90) g += line([P(i, j * T), P(i, (j + 1) * T)], shade(F.f2, -.18));
      if (j % 2) g += `<polygon points="${pts([P(0, j * T), P(FL, j * T), P(FL, j * T + 3), P(0, j * T + 3)])}" fill="${shade(F.f2, .08)}"/>`;
    } else if (F.kind === 'tile') for (let t = 0; t <= FL; t += T) {
      g += line([P(0, t), P(FL, t)], shade(F.f2, -.12)); g += line([P(t, 0), P(t, FL)], shade(F.f2, -.12));
    } else if (F.kind === 'carpet') for (let i = 3; i < FL; i += 9) for (let j = (i % 2) * 4 + 2; j < FL; j += 9) {
      const [px, py] = P(i, j); g += `<rect x="${px}" y="${py}" width="1" height="1" fill="${shade(F.f2, (i + j) % 3 ? -.12 : .12)}"/>`;
    }
  }
  g += line([P(0, FL), P(0, 0), P(FL, 0)], '#1a1216');
  return g;
}
/* 벽 아이템 */
function wallInner(it) {
  CUR_ITEM = it.id;
  const L = layout[it.id], u = L.u || 0, v = L.v || 0;
  const tx = it.wall === 'L' ? -u : u, ty = K * u - v;
  const g = `<g transform="translate(${tx} ${ty})">${tintWrap(it.id, WALLS[it.id]())}</g>`;
  /* 좌우반전 = 건너편 벽으로 */
  return L.flip ? `<g transform="translate(${2 * OX} 0) scale(-1 1)">${g}</g>` : g;
}
function itemInner(it) {
  CUR_ITEM = it.id;
  const { x, y } = layout[it.id];
  let inner, bubble = null;
  if (SPRITE_ITEMS[it.id]) {
    const sc = SPRITE_ITEMS[it.id], sp = spriteAt(it.id, sc), w = sp.w, h = sp.h;
    const [cx, cy] = P(x + it.w / 2, y + it.d / 2, (it.z || 0) + (layout[it.id].lift || 0));
    inner = `<ellipse cx="${cx}" cy="${cy}" rx="${it.id === 'bunny' ? 13 : 10}" ry="${it.id === 'bunny' ? 4 : 3}" fill="rgba(0,0,0,.3)"/>` +
            `<image href="${sp.url}" x="${cx - w / 2}" y="${cy - h}" width="${w}" height="${h}" style="image-rendering:pixelated"/>`;
    if (it.minimi) bubble = [cx, cy - h - 4];
  } else {
    inner = (it.floor || it.noShadow || it.id === 'jar' || it.id === 'b_lamp' || it.id === 'b_fan' ? '' : shadowAt(x, y, it.w, it.d)) + DRAW[it.id](x, y);
    /* 높이 올리기: 책상 · 침대 위 같은 데 얹기 */
    const lift = layout[it.id].lift || 0;
    if (lift) inner = `<g transform="translate(0 ${-lift})">${inner}</g>`;
  }
  if (layout[it.id].flip) { const fcx = P(x + it.w / 2, y + it.d / 2)[0]; inner = `<g transform="translate(${2 * fcx} 0) scale(-1 1)">${inner}</g>`; }
  if (!it.minimi) inner = tintWrap(it.id, inner);
  return { html: inner, bubble };
}
function renderRoom() {
  const svg = RM_SVG();
  const room = RM_ROOM();
  room.classList.toggle('edit', editing);
  room.querySelectorAll('.bubble').forEach(b => b.remove());
  const MIR = !!(layout._mirror && layout._mirror.on);
  let out = (MIR ? `<g transform="translate(530 0) scale(-1 1)">` : '<g>') + roomBase();
  ITEMS.filter(i => i.wall && layout[i.id].on).forEach(i => out += `<g class="it wit" data-id="${i.id}" style="cursor:${editing ? 'move' : 'default'}">${wallInner(i)}</g>`);
  const floorItems = ITEMS.filter(i => !i.wall && layout[i.id].on)
    .sort((a, b) => (a.floor ? -1 : 0) - (b.floor ? -1 : 0) ||
      (layout[a.id].x + a.w / 2 + layout[a.id].y + a.d / 2 + (layout[a.id].zb || 0) * 60 + (layout[a.id].lift || 0) * 2) -
      (layout[b.id].x + b.w / 2 + layout[b.id].y + b.d / 2 + (layout[b.id].zb || 0) * 60 + (layout[b.id].lift || 0) * 2));
  let bubbleAt = null;
  floorItems.forEach(it => {
    const r = itemInner(it);
    if (r.bubble) bubbleAt = r.bubble;
    out += `<g class="it" data-id="${it.id}" style="cursor:${editing ? 'move' : it.minimi ? 'pointer' : 'default'}">${r.html}</g>`;
  });
  svg.innerHTML = out + '</g>';
  rasterRoom();
  if (editing && selected) { const el = svg.querySelector(`.it[data-id="${selected}"]`); if (el) el.setAttribute('filter', 'drop-shadow(0 0 2px #ff6600)'); }
  const sc = room.clientWidth / 530;
  if (bubbleAt && !editing) {
    const b = document.createElement('div');
    b.className = 'bubble';
    b.textContent = OW.lines[lineIdx];
    b.style.left = bubbleAt[0] * sc + 'px';
    b.style.top = bubbleAt[1] * sc + 'px';
    room.appendChild(b);
  }
  svg.querySelectorAll('.it').forEach(g => {
    const it = ITEMS.find(i => i.id === g.dataset.id);
    if (editing) (it.wall ? makeWallDrag : makeDrag)(g, it);
    else if (it.minimi) g.onclick = () => { lineIdx = (lineIdx + 1) % OW.lines.length; renderRoom(); };
  });
}

let selected = null;
function selBoxHome() { const sb = document.getElementById('selBox'), sv = document.getElementById('roomSave'); if (sb && sv) { sv.parentNode.insertBefore(sb, sv); sb.style.display = 'none'; } }
function renderSel() {
  const box = document.getElementById('selBox');
  const it = ITEMS.find(i => i.id === selected);
  /* 버튼은 항상 보이게 */
  box.style.display = 'flex';
  document.getElementById('selName').textContent = it ? it.name : '아이템을 고르세요';
  box.querySelectorAll('button').forEach(b => b.disabled = !it || (!!it.wall && !b.classList.contains('sel-reset') && !b.classList.contains('sel-mv') && !b.classList.contains('sel-flip') && !b.classList.contains('sel-store')));
  const tb = box.querySelector('.sel-turn'); if (tb) tb.disabled = !it || !it.turn;
  const sc = document.getElementById('selColor');
  if (sc) {
    const vs = it && VARIANTS[it.id];
    sc.innerHTML = '<option value="">기본</option>' + (vs ? vs.map((v, i) => `<option value="v${i}">${v[0]}</option>`).join('') : '');
    sc.disabled = !vs; sc.value = (vs && layout[it.id].col && /^v\d+$/.test(layout[it.id].col)) ? layout[it.id].col : '';
  }
}
/* 아이템 색 바꾸기 */
const TINTS = {
  red:    { name: '빨강', c: [1, .38, .38] },  orange: { name: '주황', c: [1, .62, .3] },
  yellow: { name: '노랑', c: [1, .9, .4] },    green:  { name: '초록', c: [.5, .85, .45] },
  mint:   { name: '민트', c: [.5, .92, .8] },  sky:    { name: '하늘', c: [.55, .8, 1] },
  blue:   { name: '파랑', c: [.42, .52, 1] },  purple: { name: '보라', c: [.72, .52, 1] },
  pink:   { name: '핑크', c: [1, .58, .8] },   brown:  { name: '갈색', c: [.8, .58, .4] },
  gray:   { name: '회색', c: [.82, .82, .82] }, black: { name: '검정', c: [.36, .36, .4] },
};
function tintDefs() {
  return Object.entries(TINTS).map(([k, t]) => {
    const b = 1.25, r = c => [.3 * c * b, .59 * c * b, .11 * c * b, 0, 0].map(v => v.toFixed(3)).join(' ');
    return `<filter id="tint_${k}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${r(t.c[0])} ${r(t.c[1])} ${r(t.c[2])} 0 0 0 1 0"/></filter>`;
  }).join('');
}
/* 색 조합: 아이템마다 몇 가지 정해 둔 배색 */
const tri = b => [b, shade(b, -.22), shade(b, -.1)];
const VARIANTS = {
  b_sofa:    [['네이비 · 옐로', ['#5a6890', '#7280a8', '#f2c94c']], ['핑크 · 화이트', ['#e8a3b6', '#f3c4d1', '#ffffff']], ['그린 · 베이지', ['#6f9a7a', '#8db697', '#e6d8c2']], ['블랙 · 레드', ['#3e3e44', '#56565e', '#e04a4a']]],
  b_curtain: [['와인 · 골드', ['#7a2a3a', '#e8c45a']], ['화이트 · 핑크', ['#f4efe8', '#ff8fb0']], ['그린 · 브라운', ['#5f8a66', '#a87a4c']], ['하늘 · 화이트', ['#8fc0e0', '#ffffff']]],
  bed:       [['하늘 이불', ['#8fc6ea']], ['민트 이불', ['#7fd3b8']], ['라벤더 이불', ['#b8a0e8']], ['빨강 이불', ['#d6334a']], ['검정 이불', ['#3a3a40']]],
  cushion:   [['민트', ['#7fd3b8']], ['노랑', ['#f2c94c']], ['하늘', ['#8fc6ea']], ['보라', ['#a87ad8']]],
  desk:      [['원목', ['#c08a58', '#a87448']], ['화이트', ['#f0ebe2', '#ddd5c8']], ['블랙', ['#3a3a40', '#2c2c32']], ['화이트 · 원목', ['#c08a58', '#ece6dc']]],
  b_table:   [['화이트', ['#ece6dc', '#cfc6b8']], ['진한 나무', ['#6a4430', '#4a2e1e']], ['핑크', ['#f2b5c6', '#d68aa0']]],
  b_shelf:   [['화이트', ['#ece6dc']], ['진한 나무', ['#6a4430']], ['민트', ['#a8d8c4']]],
  b_bear:    [['흰 곰', ['#f2ece2']], ['핑크 곰', ['#f0a8c0']], ['회색 곰', ['#a8a8b0']]],
  b_lamp:    [['핑크', ['#ffd0dc', '#e8a0b4']], ['민트', ['#d0f0e4', '#9ed2bf']], ['블랙', ['#5a5a60', '#3a3a40']]],
  b_fan:     [['핑크', ['#f29ab8', '#e8c0d0']], ['민트', ['#7fd3b8', '#b8e0d4']], ['노랑', ['#f2c94c', '#e8dca0']]],
  b_rug:     [['하늘', ['#cfe6f5', '#5a8fc4', '#e6f2fa']], ['핑크', ['#f6d2dc', '#d66a8a', '#fbe8ee']], ['그레이', ['#d8d8dc', '#7a7a84', '#ececf0']]],
  rug:        [['네이비 · 하늘', ['#2a3458', '#7fb8e8', '#bcdcf4']], ['블랙 · 화이트', ['#26262a', '#f2f2f2', '#9a9aa2']], ['크림 · 핑크', ['#f4ece0', '#ff8fb0', '#ffc2d4']]],
  b_rug_big:  [['네이비 · 레드', ['#2a3458', '#9a2f3a', '#e8c96a']], ['그린 · 크림', ['#3f6a50', '#efe2c4', '#c9a64a']], ['그레이 · 핑크', ['#8a8a94', '#f0a8c0', '#ffffff']]],
  b_rug_bigr: [['하늘', ['#cfe6f5', '#5a8fc4', '#e6f2fa']], ['핑크', ['#f6d2dc', '#d66a8a', '#fbe8ee']], ['그레이', ['#d8d8dc', '#7a7a84', '#ececf0']]],
  tv:        [['실버', ['#b8bcc4']], ['화이트', ['#ece8e0']], ['핑크', ['#f2a8c0']], ['네이비', ['#3a4466']]],
  b_plant:   [['흰 화분', ['#efeae0']], ['파란 화분', ['#6f9ac8']], ['검정 화분', ['#3a3a40']]],
};
let CUR_ITEM = null;
/* 지금 그리는 아이템에 고른 배색이 있으면 그 색들 */
function iv(id) { const v = VARIANTS[id || CUR_ITEM], k = layout && layout[id || CUR_ITEM] && layout[id || CUR_ITEM].col; const n = v && /^v\d+$/.test(k || '') ? +k.slice(1) : -1; return v && v[n] ? v[n][1] : null; }
const tintWrap = (id, html) => html;
/* 뒷모습으로 돌려놓았는지 (TV · 소파) */
const isBack = () => !!(layout && CUR_ITEM && layout[CUR_ITEM] && layout[CUR_ITEM].back);
function turnSel() { if (!selected) return; const it = ITEMS.find(i => i.id === selected); if (!it || !it.turn) return; layout[selected].back = !layout[selected].back; renderRoom(); }
function colorSel(v) { if (!selected) return; layout[selected].col = v || ''; renderRoom(); }
/* 높이 올리고 내리기 (바닥 아이템만) */
function liftSel(d) {
  if (!selected) return;
  const it = ITEMS.find(i => i.id === selected), L = layout[selected]; if (!it || it.wall) return;
  const nl = Math.max(0, Math.min(120, (L.lift || 0) + d));
  const prev = L.lift || 0; L.lift = nl;
  renderRoom();
  const g = RM_ROOT().querySelector(`#roomSvg .it[data-id="${selected}"]`);
  try { const b = g.getBBox(); if (b.y < 0) { L.lift = prev; renderRoom(); } } catch (e) {}
}
/* 화살표로 조금씩 옮기기 */
function nudge(dx, dy) {
  if (!selected) return;
  const it = ITEMS.find(i => i.id === selected), L = layout[selected]; if (!it) return;
  if (it.wall) {
    const dxo = L.flip ? -dx : dx, pu = L.u || 0, pv = L.v || 0, du = it.wall === 'L' ? -dxo : dxo;
    L.u = pu + du; L.v = pv - (dy - K * du);
    renderRoom();
    const g = RM_ROOT().querySelector(`#roomSvg .it[data-id="${selected}"]`);
    try {
      const b = g.getBBox();
      if (b.x < 0 || b.y < 0 || b.x + b.width > 530 || b.y + b.height > 230) { L.u = pu; L.v = pv; renderRoom(); }
    } catch (e) {}
    return;
  }
  const fl = !!L.flip, hx = (fl ? it.d : it.w) / 2, hy = (fl ? it.w : it.d) / 2;
  const fx = (dx + dy / K) / 2, fy = (dy / K - dx) / 2;
  const cx = Math.max(hx, Math.min(FL - hx, L.x + it.w / 2 + fx)), cy = Math.max(hy, Math.min(FL - hy, L.y + it.d / 2 + fy));
  const [, by] = P(cx + hx, cy + hy), [lx] = P(cx - hx, cy + hy), [rx] = P(cx + hx, cy - hy);
  if (by > 228 || lx < 4 || rx > 526) return;
  L.x = Math.round(cx - it.w / 2); L.y = Math.round(cy - it.d / 2);
  renderRoom();
}
/* 겹친 자리를 한 번 더 누르면 그 밑에 있는 아이템이 골라지게 */
function pickBehind(cx, cy, cur) {
  const ids = [...new Set(document.elementsFromPoint(cx, cy).map(el => el.closest && el.closest('#roomSvg .it')).filter(Boolean).map(g => g.dataset.id))];
  if (ids.length < 2) return false;
  selected = ids[(ids.indexOf(cur) + 1) % ids.length]; renderSel(); renderInv(); return true;
}
function storeSel() { if (!selected) return; layout[selected].on = false; selected = null; renderSel(); renderInv(); renderRoom(); }
/* 고른 아이템 하나만 처음 자리로 */
function resetSel() {
  if (!selected || !DEFAULT[selected]) return;
  const on = layout[selected].on;
  layout[selected] = Object.assign(structuredClone(DEFAULT[selected]), { on });
  renderRoom();
}
function flipSel() {
  if (!selected) return;
  layout[selected].flip = !layout[selected].flip;
  /* 뒤집은 뒤 방 밖으로 삐져나가면 안쪽으로 당기기 */
  const it = ITEMS.find(i => i.id === selected), L = layout[selected];
  if (it && !it.wall) {
    const hx = (L.flip ? it.d : it.w) / 2, hy = (L.flip ? it.w : it.d) / 2;
    const cx = Math.max(hx, Math.min(FL - hx, L.x + it.w / 2)), cy = Math.max(hy, Math.min(FL - hy, L.y + it.d / 2));
    L.x = Math.round(cx - it.w / 2); L.y = Math.round(cy - it.d / 2);
  }
  renderRoom();
}
function bump(d) {
  if (!selected) return;
  layout[selected].zb = (layout[selected].zb || 0) + d;
  renderRoom();
}
function makeDrag(g, it) {
  g.onpointerdown = e => {
    e.preventDefault();
    const wasSel = selected === it.id; let moved = false;
    if (!wasSel) { selected = it.id; renderSel(); renderInv(); }
    const sc = 530 / RM_ROOM().clientWidth;
    const sx = e.clientX, sy = e.clientY, ox = layout[it.id].x, oy = layout[it.id].y;
    g.setPointerCapture(e.pointerId);
    g.onpointermove = m => {
      if (Math.abs(m.clientX - sx) + Math.abs(m.clientY - sy) > 3) moved = true; else return;
      const MIR = !!(layout._mirror && layout._mirror.on);
      const dx = (MIR ? -1 : 1) * (m.clientX - sx) * sc, dy = (m.clientY - sy) * sc;
      const fx = (dx + dy / K) / 2, fy = (dy / K - dx) / 2;
      /* 좌우반전하면 바닥에서 차지하는 모양이 가로·세로가 바뀌니까 그걸로 경계 계산 */
      const fl = !!layout[it.id].flip, hx = (fl ? it.d : it.w) / 2, hy = (fl ? it.w : it.d) / 2;
      const ok = (cx, cy) => {
        const [, by] = P(cx + hx, cy + hy), [lx] = P(cx - hx, cy + hy), [rx] = P(cx + hx, cy - hy);
        return by <= 228 && lx >= 4 && rx <= 526;
      };
      const clampC = (c, h) => Math.max(h, Math.min(FL - h, c));
      const ocx = ox + it.w / 2, ocy = oy + it.d / 2;
      let cx = clampC(ocx + fx, hx), cy = clampC(ocy + fy, hy);
      /* 화면 끝에 닿으면 멈추지 말고 닿지 않는 방향으로는 계속 미끄러지게 */
      if (!ok(cx, cy)) {
        const px = layout[it.id].x + it.w / 2, py = layout[it.id].y + it.d / 2;
        if (ok(cx, py)) cy = py; else if (ok(px, cy)) cx = px; else return;
      }
      const nx = Math.round(cx - it.w / 2), ny = Math.round(cy - it.d / 2);
      layout[it.id].x = nx; layout[it.id].y = ny;
      g.style.transform = '';
      renderRoomLight(g, it);
    };
    g.onpointerup = () => { g.onpointermove = null; if (wasSel && !moved) pickBehind(sx, sy, it.id); renderRoom(); };
  };
}
function makeWallDrag(g, it) {
  g.onpointerdown = e => {
    e.preventDefault();
    const wasSel = selected === it.id; let moved = false;
    if (!wasSel) { selected = it.id; renderSel(); renderInv(); }
    const sc = 530 / RM_ROOM().clientWidth;
    const sx = e.clientX, sy = e.clientY, L = layout[it.id], ou = L.u || 0, ov = L.v || 0;
    g.setPointerCapture(e.pointerId);
    g.onpointermove = m => {
      if (Math.abs(m.clientX - sx) + Math.abs(m.clientY - sy) > 3) moved = true; else return;
      const MIR = !!(layout._mirror && layout._mirror.on);
      const dx = (MIR ? -1 : 1) * (m.clientX - sx) * sc, dy = (m.clientY - sy) * sc;
      const dxo = L.flip ? -dx : dx;
      let u = ou + (it.wall === 'L' ? -dxo : dxo);
      let v = ov - (dy - K * (u - ou));
      u = Math.round(Math.max(-260, Math.min(260, u))); v = Math.round(Math.max(-180, Math.min(180, v)));
      const pu = L.u || 0, pv = L.v || 0;
      L.u = u; L.v = v; g.innerHTML = wallInner(it);
      /* 벽 밖(화면 밖)으로 나가면 되돌리기 */
      try {
        const b = g.getBBox(), e = 2;
        let bad;
        const side = L.flip ? (it.wall === 'L' ? 'R' : 'L') : it.wall;
        if (side === 'L') {
          const y1 = OX - b.x, z1 = OY + K * y1 - (b.y + b.height), y2 = OX - (b.x + b.width), z2 = OY + K * y2 - b.y;
          bad = y1 > FL + e || z1 < -e || y2 < -e || z2 > WH + e;
        } else {
          const x1 = b.x + b.width - OX, z1 = OY + K * x1 - (b.y + b.height), x2 = b.x - OX, z2 = OY + K * x2 - b.y;
          bad = x1 > FL + e || z1 < -e || x2 < -e || z2 > WH + e;
        }
        if (bad || b.x < 0 || b.y < 0 || b.x + b.width > 530 || b.y + b.height > 230) { L.u = pu; L.v = pv; g.innerHTML = wallInner(it); }
      } catch (x) {}
      rasterRoom();
    };
    g.onpointerup = () => { g.onpointermove = null; if (wasSel && !moved) pickBehind(sx, sy, it.id); renderRoom(); };
  };
}
// 끄는 동안엔 해당 아이템만 다시 그리기
function renderRoomLight(g, it) { g.innerHTML = itemInner(it).html; rasterRoom(); }
/* 미니룸 전체를 진짜 도트로 */
let rasterQ = 0, rasterSeq = 0;
function rasterRoom() {
  cancelAnimationFrame(rasterQ);
  rasterQ = requestAnimationFrame(() => {
    const svg = RM_SVG(); if (!svg) return;
    let cv = RM_ROOT().querySelector('#roomCanvas');
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'roomCanvas'; cv.width = 530; cv.height = 230; svg.parentNode.insertBefore(cv, svg); }
    const xml = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="530" height="230" viewBox="0 0 530 230" shape-rendering="crispEdges">' + svg.innerHTML + '</svg>';
    const seq = ++rasterSeq, im = new Image();
    im.onload = () => {
      if (seq !== rasterSeq) return;
      const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 530, 230); c.drawImage(im, 0, 0);
      svg.classList.add('ghost');
    };
    im.onerror = () => svg.classList.remove('ghost');
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
  });
}

function show(host, who, lines, pub) {
  RM.root = host.getRootNode ? host.getRootNode() : document; RM.room = host;
  CUR = who === 'seomir' || who === 'bomin' ? who : 'miso'; OW = { lines: (lines && lines.length) ? lines : ['…'] };
  if (!host.querySelector('#roomSvg')) host.innerHTML = '<svg id="roomSvg" viewBox="0 0 530 230" shape-rendering="crispEdges" style="position:absolute;inset:0;width:100%;height:100%"></svg>';
  ROOM_PUB = pub && typeof pub === 'object' ? pub : (CUR === 'miso' ? ROOM_MISO : CUR === 'bomin' ? ROOM_BOMIN : ROOM_SEOMIR);
  loadRoom(); editing = false; renderRoom();
}
window.CYMM = { img: img, sprite: sprite, mmPreset: mmPreset, mmCount: mmCount, mmFor: mmFor };
window.CYROOM = { show: show };
})();
