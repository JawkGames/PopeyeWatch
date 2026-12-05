/**
 * art/popeye-head.js
 * Popeye kafası — elle çizilmiş 45x40 piksel haritası (sağa bakan 3/4 görünüm, pipo dahil).
 * '.' = şeffaf. Ruh halleri (üzgün) aynı haritadan küçük piksel düzeltmeleriyle türetilir.
 */

export const POPEYE_HEAD_PALETTE = {
  'K': [243, 190, 158],
  'W': [10, 10, 41],
  'S': [197, 130, 107],
  'G': [255, 255, 255],
  'B': [185, 188, 217],
  'R': [118, 119, 145],
  'Y': [87, 52, 12],
  'P': [215, 163, 139],
  'M': [244, 199, 43],
  'L': [178, 177, 187],
  'C': [146, 85, 80],
  'N': [63, 32, 43],
  'A': [163, 118, 102],
  'E': [32, 19, 45],
  'D': [214, 215, 226],
  'F': [80, 80, 100],
  'H': [128, 97, 90],
  'I': [248, 235, 222],
  'J': [111, 77, 79],
  'O': [159, 23, 47],
  'Q': [147, 141, 147],
  'T': [50, 50, 75],
  'U': [225, 44, 54],
  'V': [95, 95, 117],
  'X': [87, 58, 62],
  'Z': [181, 134, 36],
  '0': [253, 241, 167],
  '1': [207, 161, 39],
  '2': [181, 150, 135],
  '3': [250, 222, 109],
  '4': [202, 194, 188],
  '5': [134, 91, 13],
  '6': [99, 80, 40]
};

const BASE = [
  '................WWWWWWW......................',
  '...............WWBDGGGDWW..............L.....',
  '.............WWBGGGGGGGGBW..............L....',
  '............WBGGGGGGGGGGGBW............QLQ...',
  '..........WWBGGGGGGGGGGGGGW...........QLLL...',
  '.........WWBGGGGGGGGGGGGGGRW..........QL.....',
  '........WWBGGGGGGGGGGGGGGBW............RQ....',
  '........WBGGGGGGGGGGBBBBBRRWE...........QD...',
  '.......WBGGGGGGBYYBBRWWWWWWWW................',
  '.......WBGGGGGBYM0NWWTFFFFRRRWW.........YY...',
  '......WDGGGGBRWYMMNWFFWWWWWRRRRWW......YMZH..',
  '....WWTDGGBRWWWWYYCSSSSSSSCWWWWFRWW...5ZX31Y.',
  '...WRRTDGRWWWWSSSSKKKKKKWWNXWWWWWRRW.YMXM03Y.',
  '..WRBLBBBWWWSSKKKKKKKKKPNSSCJWWWWWRW..YMMM0MY',
  '.WRBBBBTWWCSKKKKKKKKKKKPNKKKPWWWWWFW.YZZMMMY.',
  '.WRBBBVWWCSKKKKKKKKKKKKKHJKKKWWWWFW..Y1YZM1..',
  'WWRBBLWWESKKWWWWWWPKKKKKKKKKKAWWFW..YMY.YY...',
  '.WRBBRWXSKKWCSSPSCWWPKKKKK2FIKWWWW.YMY.......',
  '..WRRRNASKKSSKKKKKKAWWKSKK2WEKSW..YMY........',
  '..WWWWNSSKKKKKKKKKKKKAWWKKPWEKWWWW6Y.........',
  '....WJCSSKSKKKKKKKHWWPKKKKKKKWJKKKSWWWW......',
  '.....WCSSKKSSKKKKANSHWWKKKKKANKKIIKWPKWWW....',
  '....WWCSSKKKKKKKKKKKKKKKKKKKKKKKKKKSWKIKW....',
  '.....WNSSKKKKHWWWEKKIIKKWWEKKKKKKKKSWKKIKW...',
  '......WASSKKKWKKKKKKKKKWSKPJKKKKKKSSWKKKKSW..',
  '.......WWWSKWPKWWESSKKSWSKKKKKKKKSSWSKKKKW...',
  '......WPKKKKCKWRBBWWWWWWWSSSSSSSSJWEKKKKKSW..',
  '.....WPHWSKKKKSWDGBGGBDBWWWWCSSJWWSKKKKKSW...',
  '....WHSSAWWKKKKWWWWWWWWWWSSSWWWWSSKKWKKKW....',
  '.....WPHWSAJKKKPNOOWWWWWNKKKSSSSKKKWSKKSW....',
  '......WPPXKKSKKKOOUUNOWEKKKKKKKKKKKSWSSW.....',
  '......WJSSSSWSKKKOUUUUOKKKKKKKKKKKKAWWW......',
  '.......WWWWWWSSKKKOUUOKKKKKKKKKKKKKSW........',
  '............WWASKWKKKKKWKKKKKKKKKKSJW........',
  '..............WSSSWWWWWKKKKKKKKKKKCW.........',
  '...............WSSSSSSKKKKKKKKKKKSW..........',
  '................WWSKKKKKKKKKKKKSSW...........',
  '.................WWSSSKKKKKKKSSWWW...........',
  '..................WWWWSSSSSSSWWW.............',
  '......................WWWWWWWW...............'
];

const setPx = (rows, x, y, ch) => {
  rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1);
};

function buildHead(mood) {
  const rows = BASE.slice();
  // Haritadaki sabit pipo dumanını sil (duman oyunda canlı çiziliyor)
  for (let y = 0; y <= 7; y++) for (let x = 36; x < 45; x++) setPx(rows, x, y, '.');
  if (mood === 'sad') {
    // Gülen ağzı kapat, aşağı bükük ağız çiz
    for (let y = 28; y <= 33; y++) {
      for (let x = 14; x <= 23; x++) if ('OUN'.includes(rows[y][x])) setPx(rows, x, y, 'K');
    }
    for (let x = 16; x <= 21; x++) setPx(rows, x, 30, 'W');
    setPx(rows, 15, 31, 'W');
    setPx(rows, 22, 31, 'W');
    setPx(rows, 14, 32, 'W');
  }
  return rows;
}

export const POPEYE_HEADS = {
  idle: buildHead('idle'),
  sad: buildHead('sad'),
  power: buildHead('power')
};
