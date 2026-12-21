// Sockenberg, Kapitel 1. Farben und Strickmuster werden unabhängig von den
// gestickten Zeichen verteilt. Dialoge und Belohnung bleiben im Kapitel.
import { W, H, R, P, leinwand, umriss, zufall, linie, ellipse, gespiegelt } from '../engine/pixel.js';
import { klang } from '../engine/klang.js';

// Dunkle Silhouetten auf hellem Leinen. Die Akzentfarbe ist nie das
// einzige Unterscheidungsmerkmal. Alle Motive passen in elf Maschen.
const ZEICHEN = {
  stern: ['star', '#9d4c16', '#ffbc26', [
    '.....x.....','....xxx....','....xox....','xxxxxoxxxxx','.xooooooox.','..xooooox..',
    '...xooox...','..xooxoox..','..xox.xox..','.xxx...xxx.','.x.......x.']],
  baum: ['tree', '#144d41', '#409555', [
    '.....x.....','....xxx....','...xxoxx...','..xxoooxx..','....xox....','...xooox...',
    '..xooooox..','.xxxoooxxx.','..xooooox..','xxxxxxxxxxx','....xxx....']],
  glocke: ['bell', '#82421e', '#e69321', [
    '....xxx....','...x...x...','...xxxxx...','..xooooox..','..xo.ooox..','..xooooox..',
    '..xooooox..','.xooooooox.','xxxxxxxxxxx','....xox....','.....x.....']],
  herz: ['heart', '#a5253c', '#ea4246', [
    '...........','.xxx...xxx.','xxxxx.xxxxx','xx.ooooooox','xooooooooox','xooooooooox',
    '.xooooooox.','..xooooox..','...xooox...','....xox....','.....x.....']],
  flocke: ['snowflake', '#174e86', '#259bbb', [
    '..x..x..x..','.ox..x..xo.','xxox.x.xoxx','...xxxxx...','...xooox...','xxxxo.oxxxx',
    '...xooox...','...xxxxx...','xxox.x.xoxx','.ox..x..xo.','..x..x..x..']],
  mond: ['moon', '#583977', '#9366be', [
    '....xxxx...','..xxoox....','.xooox.....','.xoox....x.','xxoox...xox','xooox....x.',
    'xxooox.....','.xoooox...x','.xxooooxxx.','..xxoooox..','....xxxx...']],
  geschenk: ['gift', '#355685', '#be2c41', [
    '..oo...oo..','.o..o.o..o.','..ooooooo..','xxxxxoxxxxx','xxxxxoxxxxx','.....o.....',
    '.xxxxoxxxx.','.xxxxoxxxx.','.xxxxoxxxx.','.xxxxoxxxx.','.xxxxoxxxx.']],
  zuckerstange: ['candy cane', '#9d1835', '#e35242', [
    '.....xxxx..','....xxooxx.','...xx..oox.','...xx..xxx.','.......xox.','......xoo..',
    '.....xxx...','....oox....','...xoo.....','..xxx......','..ox.......']],
  kerze: ['candle', '#952239', '#ea8120', [
    '.....o.....','....oo.....','....ooo....','....ooo....','.....x.....','...xxxxx...',
    '...x.xxx...','...xxxxx...','...xxxxx...','.xxxxxxxxx.','..xxxxxxx..']],
};
export const SOCKEN_ZEICHEN = Object.keys(ZEICHEN);

function motiv(x, zeichen, a, b, ton) {
  const [, dunkel, hell, muster] = ZEICHEN[zeichen];
  muster.forEach((reihe, j) => {
    for (let i = 0; i < reihe.length; i++) {
      if (reihe[i] !== '.') P(x, ton || (reihe[i] === 'x' ? dunkel : hell), a + i, b + j);
    }
  });
}

const TINTE = '#221427', CREME = '#fff1cb', GOLD = '#ffc65a';
const WOLLE = [
  ['#ff8870','#ea4849','#be293e','#802039'],
  ['#8ee1ac','#29a88b','#147879','#12495d'],
  ['#ffda63','#ffa633','#cf6025','#98382c'],
  ['#94d4ff','#5797df','#3854ac','#312e73'],
  ['#ffa0bb','#ef6291','#c13d6a','#832e5c'],
  ['#d3a5ff','#a676df','#7146b2','#472974'],
];
const FELL = ['#fffdf0',CREME,'#edc399','#a56652'];
const SW = 30, SH = 33;
const SPALTEN = 6, X0 = 34, Y0 = 50, ZELLE_B = 42, ZELLE_H = 40;
const KNOPF_ZU = [272, 5, 43, 18];
const FLUG = 0.62, FEIER = 2.6;

function kasten(x, f, a, b, w, h, r = 1) {
  R(x, f, a + r, b, w - 2 * r, h);
  R(x, f, a, b + r, w, h - 2 * r);
}

function stich(x, f, a, b, w, h) {
  for (let i = 2; i < w - 2; i += 4) {
    R(x, f, a + i, b, 2, 1);
    R(x, f, a + i, b + h - 1, 2, 1);
  }
  for (let j = 2; j < h - 2; j += 4) {
    R(x, f, a, b + j, 1, 2);
    R(x, f, a + w - 1, b + j, 1, 2);
  }
}

function funke(x, a, b, r = 2, f = GOLD) {
  R(x, f, a - r + 1, b, 2 * r - 1, 1);
  R(x, f, a, b - r, 1, 2 * r + 1);
  if (r > 2) R(x, f, a - 1, b - 1, 3, 3);
  P(x, '#fffbdc', a, b);
}

// Jede Socke hat einen gefalteten Bund, eine abgesetzte Ferse und
// eine schräg vernähte Spitze. Pro Runde nur die zwei Ansichten anlegen.
function sockeBild(s, offen) {
  const m = WOLLE[s.farbe];
  const { c, x } = leinwand(SW, SH);
  for (let j = 5; j < 32; j++) {
    const links = j < 27 ? 2 : [3,3,4,5,7][j - 27];
    const rechts = j < 17 ? 18 : [19,20,22,25,26,27,28,28,28,28,28,27,26,25,23][j - 17];
    for (let i = links; i <= rechts; i++) {
      const ferse = j >= 22 && i < Math.min(10, j - 16);
      const spitze = i >= 21 + Math.floor((30 - j) / 3);
      let f = ferse || spitze ? FELL : m;
      const u = (i + 1) % 8;
      if (j < 19 && j > 7) {
        const d = Math.abs(j - 13);
        const zick = Math.abs(u - 4);
        const hell = [
          d === 4 || (d + zick <= 3 && d + zick >= 2),
          d === 3 || d === 2 || d === 0,
          (j % 5 === 0 && (i + j) % 5 < 2) || (j % 5 === 1 && (i + j - 1) % 5 < 2),
          d === 4 || (d <= 2 && (d === zick || !u && !d)),
          Math.abs(j - 11 - zick) <= 1,
          d === 3 || (!d && u % 4 === 1) || (d === 1 && u % 4 === 3),
        ][s.muster];
        if (hell) f = FELL;
      }
      const rand = i === links || i === links + 1;
      const schatten = i >= rechts - 1 || j >= 30 || j === 6;
      const saum = i === rechts || j === 31;
      const masche = (i + 2 * Math.floor(j / 3)) % 4 === 0 && j % 3 === 1;
      const ton = saum ? 3 : schatten ? 2 : rand ? 0 : 1;
      P(x, f[ton], i, j);
      if (masche && ton === 1) P(x, '#fff9e324', i, j);
      if (spitze && i === 21 + Math.floor((30 - j) / 3) && j % 2) P(x, FELL[3], i, j);
    }
  }
  kasten(x, FELL[3], 1, 1, 19, 6);
  kasten(x, FELL[1], 1, 1, 19, 5);
  for (let i = 2; i < 20; i += 3) {
    R(x, FELL[2], i, 2, 1, 4);
    R(x, FELL[0], i + 1, 1, 1, 4);
  }
  if (offen) {
    kasten(x, TINTE, 1, 6, 19, 19, 2);
    kasten(x, CREME, 2, 7, 17, 17, 2);
    stich(x, '#c88758', 3, 8, 15, 15);
    x.translate(SW, 0);
    x.scale(-1, 1);
    motiv(x, s.zeichen, 14, 10);
  }
  const bild = umriss(c, TINTE);
  return offen ? gespiegelt(bild) : bild;
}

// ---------- Die Werkbank am Fenster ----------
function garn(x, a, b, nr, r) {
  const f = WOLLE[nr];
  ellipse(x, '#281521', a + 1, b + 3, r + 1, r);
  ellipse(x, TINTE, a, b, r + 1, r + 1);
  ellipse(x, f[2], a, b, r, r);
  ellipse(x, f[1], a - 1, b - 2, r - 1, r - 2);
  for (let j = -r; j <= r; j++) {
    for (let i = -r; i <= r; i++) {
      if (i * i + j * j > r * r) continue;
      const schraeg = i - j > -r / 2 && i - j < r / 2;
      const fad = (40 + i + (schraeg ? -j : j) + Math.round((schraeg ? i + j : i - j) ** 2 / (4 * r))) % 4;
      if (fad === 0 || fad === 1) P(x, f[(i + 2 * j > r ? 2 : 0) + (fad ? 0 : 1)], a + i, b + j);
    }
  }
}

function spule(x, a, b, nr) {
  kasten(x, TINTE, a - 7, b, 15, 20);
  for (const j of [b + 1, b + 15]) {
    R(x, '#bb6636', a - 6, j, 13, 4);
    R(x, '#ffc36a', a - 6, j, 13, 1);
  }
  for (let i = 0; i < 6; i++) {
    R(x, WOLLE[nr][1 + i % 2], a - 5, b + 4 + 2 * i, 11, 2);
    R(x, WOLLE[nr][i % 2], a - 4, b + 4 + 2 * i, 3, 1);
  }
}

function zweig(x, a, b, dx, dy) {
  for (let i = 0; i < 18; i++) {
    const u = a + i * dx, v = b + i * dy;
    const l = 5 - Math.floor(i / 5);
    for (const k of [-1, 1]) {
      linie(x, ['#183237','#23554a','#388257'][i % 3], u, v, u + 3 * dx + dy * k * l, v + 3 * dy - dx * k * l);
    }
  }
  for (const [i,j] of [[-2,0],[2,-1],[1,3]]) {
    ellipse(x, '#841d34', a + i, b + j, 2, 2);
    ellipse(x, '#e94038', a + i, b + j - 1, 1, 1);
    P(x, '#ffb483', a + i - 1, b + j - 1);
  }
}

function fenster(x, r) {
  for (const [i, f] of ['#1a2044','#222d59','#354577','#475f92','#728db3','#a0bfd8'].entries()) {
    R(x, f, 0, i * 5, W, 6);
  }
  for (let i = 0; i < 110; i++) P(x, '#fff3cd99', r() * W, r() * 23);
  ellipse(x, '#ffe4a527', 45, 10, 11, 11);
  ellipse(x, '#ffe7ae', 45, 10, 8, 8);
  ellipse(x, '#fff7d4', 44, 9, 7, 7);
  for (let i = 0; i < W; i++) {
    const j = 14 + Math.round(4 * Math.sin(i / 18) + 2 * Math.cos(i / 6));
    R(x, '#99b7d5', i, j, 1, 16);
    R(x, '#516b9a', i, j + 2, 1, 15);
  }
  for (let i = 0; i < W; i += 4) {
    const h = Math.floor(r() * 10) + 5;
    for (let j = 0; j < h; j++) {
      const w = Math.floor((j + j % 4) / 4);
      R(x, j % 4 === 0 ? '#637cb0' : '#2b426c', i - w, 28 - h + j, w * 2 + 1, 1);
    }
  }
  for (const a of [22,44,55,83,98,107,143,161,172,211,219,251,264]) {
    const b = 19 + Math.floor(r() * 5);
    R(x, '#452942', a - 5, b, 11, 8);
    R(x, '#713d44', a + 3, b - 6, 2, 5);
    for (let j = 0; j <= 6; j++) {
      R(x, '#874550', a - j, b - 5 + j, j * 2 + 1, 1);
      for (const d of [-1,1]) R(x, '#cee4f5', a + d * j, b - 6 + j, 1, 2);
    }
    for (const u of [-3,1]) R(x, '#ffc466', a + u, b + 2, 2, 3);
    P(x, '#fff6ae', a, b - 1);
  }
  R(x, '#1a1e4740', 0, 0, W, 27);
  R(x, '#b8d5ee', 0, 27, W, 2);
  for (let i = 0; i < W; i += 3) R(x, '#e5f4ff', i, 26 + Math.sin(i * 0.3), 4, 2);
}

function teppich(x, r) {
  kasten(x, '#291525', 25, 45, 270, 134, 3);
  kasten(x, '#b44339', 26, 46, 268, 131, 3);
  kasten(x, '#6d2535', 27, 47, 266, 129, 2);
  stich(x, '#ffbc68', 28, 48, 264, 127);
  kasten(x, '#d77b46', 30, 48, 260, 125);
  kasten(x, '#171729', 31, 48, 258, 124);
  for (let n = 0; n < 18; n++) {
    const sp = n % SPALTEN, ze = Math.floor(n / SPALTEN);
    const a = X0 + sp * ZELLE_B, b = Y0 + ze * ZELLE_H;
    R(x, (sp + ze) % 2 ? '#22354a' : '#2a4352', a, b, ZELLE_B, ZELLE_H);
    for (let i = 0; i < 42; i += 7) R(x, '#8bc5c00a', a + i, b, 3, 40);
    for (let i = 0; i < 40; i += 5) R(x, '#070f280d', a, b + i, 42, 2);
    for (let i = 0; i < 65; i++) P(x, '#9bbfa51c', a + r() * 41, b + r() * 39);
    for (let i = 1; i < 41; i += 4) {
      R(x, '#76989a83', a + i, b, 2, 1);
      R(x, '#76989a83', a, b + i, 1, 2);
    }
    motiv(x, 'flocke', a + 16, b + 15, '#7094985c');
  }
  for (const a of [27,289]) {
    for (let b = 53; b < 170; b += 10) {
      R(x, '#a43339', a, b - 2, 4, 8);
      R(x, '#ffd58c', a + 1, b, 2, 4);
      R(x, '#e78850', a, b + 1, 4, 2);
    }
  }
  for (let a = 34; a < 287; a += 6) {
    R(x, '#6c3430', a, 177, 4, 3);
    R(x, '#e09e60', a, 177, 3, 2);
    P(x, '#ffe1a0', a, 178);
  }
}

let bodenCache;
function bodenBild() {
  if (bodenCache) return bodenCache;
  const { c, x } = leinwand(W, H);
  const r = zufall(714);
  fenster(x, r);
  for (let a = 0; a <= W; a += 14) {
    R(x, '#3c1f2b', a, 29, 14, H);
    R(x, a % 28 ? '#7b3d31' : '#904938', a + 1, 29, 13, H);
    R(x, '#c77542', a + 1, 29, 1, H);
    for (let i = 0; i < 36; i++) R(x, '#3b162d48', a + 2 + r() * 11, 30 + r() * 150, 1, r() * 13);
  }
  for (const a of [0,263]) {
    R(x, '#301928', a, 0, 6, 31);
    R(x, '#985537', a + 1, 0, 4, 29);
    R(x, '#de8b4e', a + 1, 0, 1, 29);
  }
  R(x, '#482639', 269, 0, 51, 30);
  for (let b = 0; b < 30; b += 6) R(x, '#743a32', 269, b, 51, 5);
  for (const [a,b,dx,dy] of [[5,5,1,0],[6,9,0,1],[9,164,0,-1],[9,165,1,0],[313,54,0,1],[313,49,-1,0],[311,166,0,-1],[312,168,-1,0]]) {
    zweig(x, a,b,dx,dy);
  }
  // Ein Licht im Messinghalter und verstreutes Nähzeug.
  ellipse(x, TINTE, 12, 81, 12, 4);
  ellipse(x, '#e08b36', 12, 80, 11, 3);
  ellipse(x, '#873b25', 12, 79, 8, 2);
  kasten(x, '#b85536', 5, 58, 14, 22);
  kasten(x, '#ffba59', 6, 58, 12, 21);
  R(x, '#ffe699', 7, 59, 7, 19);
  for (const [i,h] of [[6,6],[9,4],[12,8],[15,3]]) kasten(x, '#fff0ac', i, 58, 3, h);
  ellipse(x, CREME, 12, 58, 6, 1);
  R(x, '#733026', 12, 54, 1, 5);
  spule(x, 12, 93, 1);
  spule(x, 311, 120, 4);
  spule(x, 301, 130, 2);
  for (const [a,b] of [[4,114],[19,111],[318,73],[302,66]]) {
    linie(x, '#402133', a + 1,b, a < 100 ? 14 : 311,b + 30);
    linie(x, '#ffe9b7', a,b, a < 100 ? 13 : 310,b + 30);
    ellipse(x, '#d88b52', a,b,2,2);
    P(x, CREME, a,b - 1);
  }
  garn(x, 15,136,0,12);
  garn(x, 2,148,2,10);
  garn(x, 305,91,1,12);
  garn(x, 316,103,0,10);
  garn(x, 300,110,2,7);
  teppich(x, r);
  // Geschnitzte Leiste und gefaltetes Band.
  R(x, TINTE, 0, 29, W, 20);
  R(x, '#a85936', 0, 30, W, 17);
  R(x, '#f4a557', 0, 30, W, 1);
  R(x, '#643030', 0, 32, W, 14);
  for (let i = 0; i < 110; i++) R(x, '#401f2e55', r() * W, 33 + r() * 11, 3 + r() * 9, 1);
  for (const a of [27,218]) kasten(x, '#321e2d', a, 33, 75, 12, 2);
  for (const a of [87,211]) {
    for (let j = 0; j < 16; j++) {
      const k = Math.abs(j - 8);
      R(x, j === 0 || j === 15 ? TINTE : '#982634', a + (a < 160 ? 8 - k : 0), 35 + j, 14 + k, 1);
    }
  }
  kasten(x, TINTE, 99, 27, 122, 23, 2);
  kasten(x, '#ffac57', 100, 28, 120, 20, 2);
  kasten(x, '#b62839', 101, 29, 118, 18, 2);
  R(x, '#922033', 102, 39, 116, 7);
  stich(x, '#f6784e', 102, 30, 116, 16);
  for (const a of [17,302]) {
    zweig(x, a,38,a < 160 ? -1 : 1,0);
    zweig(x, a,38,0,a < 160 ? -1 : 1);
  }
  bodenCache = c;
  return c;
}

// Überschrift in gestickten Versalien.
const BUCHSTABEN = {
  S:[15,16,16,14,1,1,30], O:[14,17,17,17,17,17,14], C:[15,16,16,16,16,16,15],
  K:[17,18,20,24,20,18,17], M:[17,27,21,21,17,17,17], U:[17,17,17,17,17,17,14],
  N:[17,25,25,21,19,19,17], T:[31,4,4,4,4,4,4], A:[14,17,17,31,17,17,17],
  I:[14,4,4,4,4,4,14], ' ':[0,0,0,0,0,0,0],
};
function titel(x) {
  [...'SOCK MOUNTAIN'].forEach((z, i) => {
    BUCHSTABEN[z].forEach((reihe, j) => {
      for (let k = 0; k < 5; k++) {
        if (!(reihe & (16 >> k))) continue;
        const a = 115 + i * 7 + k;
        R(x, '#57182d', a, 36 + j, 2, 2);
        R(x, j < 4 ? '#fff7da' : '#ffda80', a, 35 + j, 2, 1);
      }
    });
  });
}

// Eigene kleine Silhouette, damit die dunkle Kontur vor dem Schnee erhalten bleibt.
function miniatur(s, rechts) {
  const { c, x } = leinwand(11, 13);
  x.drawImage(s.hinten, 1, 1, 9, 11);
  const bild = umriss(c, TINTE);
  return rechts ? bild : gespiegelt(bild);
}

function leinenY(a) {
  return 4 + Math.round(7 * Math.sin(Math.PI * (a - 18) / 247));
}
function leinenPlatz(n, gesamt) {
  const a = Math.round(18 + (n + 0.5) * 247 / gesamt);
  return [a, leinenY(a)];
}
function leineZeichnen(x, ov) {
  for (let a = 18; a <= 265; a++) {
    P(x, TINTE, a, leinenY(a) + 1);
    P(x, a % 4 ? '#ffda94' : '#d8884c', a, leinenY(a));
  }
  for (let n = 0; n < ov.socken.length / 2; n++) {
    const [a,b] = leinenPlatz(n, ov.socken.length / 2);
    const p = ov.leine[n];
    if (p?.haengt) {
      const schwung = Math.round(Math.sin(p.t * 11) * 3 * Math.exp(-p.t * 2));
      p.idx.forEach((i,k) => {
        x.drawImage(ov.socken[i].mini, a - 11 + 11 * k + schwung, b + 1, 11, 13);
      });
    }
    kasten(x, TINTE, a - 2, b - 3, 5, 7);
    R(x, '#bc6a34', a - 1, b - 2, 3, 5);
    R(x, '#ffe4a3', a - 1, b - 2, 2, 4);
    P(x, '#844536', a, b);
    if (p?.haengt && p.t < 0.45) funke(x, a + 5, b, 3);
  }
}

function werkbank(x, ov, maus) {
  const t = ov.uhr;
  x.drawImage(bodenBild(), 0, 0);
  for (let i = 0; i < 50; i++) {
    P(x, i % 2 ? '#f5faff' : '#cbe5ff99', 12 + (i * 73) % 247 + Math.sin(i + t) * 2, (i * 13 + t * (4 + i % 4)) % 26);
  }
  leineZeichnen(x, ov);
  const flackern = Math.round(Math.sin(7 * t) + 0.5 * Math.cos(11 * t));
  for (const r of [14,10,7]) ellipse(x, '#ffb52421', 12, 51, r, r + flackern);
  ellipse(x, '#ff7a19', 12, 53, 3, 4);
  ellipse(x, '#ffda54', 12, 52, 2, 4 + flackern);
  ellipse(x, '#fffde3', 12, 54, 1, 2);
  const [a,b,w,h] = KNOPF_ZU;
  const hover = ov.knopf(maus.x, maus.y) && ov.zeiger;
  kasten(x, TINTE, a,b,w,h,2);
  kasten(x, hover ? '#ffe49a' : '#cf8052', a+1,b+1,w-2,h-3,2);
  kasten(x, hover ? '#b93436' : '#713334', a+2,b+2,w-4,h-5,2);
  for (const d of [-1,1]) linie(x, CREME, a+7,b+8+3*d,a+13,b+8-3*d);
  const aktiv = ov.serie > 0;
  funke(x, 237,39,aktiv ? 4 : 3, aktiv ? GOLD : '#ae7560');
  motiv(x, 'herz', 29,33);
  for (const u of [108,211]) funke(x, u,38, 2 + (Math.sin(t * 3) > 0 ? 1 : 0));
  if (ov.offen.length === 0 && t >= ov.meldungBis) titel(x);
}

function sockeZeichnen(x, s, t, hover) {
  const a = s.x - 6, b = s.y - 4;
  const paar = s.zustand === 'paar', auf = s.zustand === 'auf';
  const falsch = auf && s.wackel > 0;
  if (hover || auf || paar) {
    const ton = paar ? '#a4ffac' : falsch ? '#ff876c' : GOLD;
    kasten(x, paar ? '#387566' : falsch ? '#713548' : '#966434', a + 1, b + 1, 40, 38, 3);
    kasten(x, paar ? '#235450' : falsch ? '#44283e' : '#3d3842', a + 2, b + 2, 38, 36, 2);
    stich(x, ton, a + 2, b + 2, 38, 36);
  }
  const k = Math.min(1, (t - s.dreh) / 0.22);
  const breit = Math.max(2, Math.round(SW * Math.abs(Math.cos(k * Math.PI))));
  const offen = k < 0.5 ? !auf && !paar : auf || paar;
  const w = t - s.wackel;
  const dx = falsch && w >= 0 && w < 0.32 ? Math.round(Math.sin(w * 55) * 2) : 0;
  const hoch = paar ? 2 + Math.round(Math.sin((t - s.dreh) * 12)) : hover || auf ? 2 : 0;
  ellipse(x, '#121025a3', s.x + 15, s.y + 31, 14 - hoch, 2);
  x.drawImage(offen ? s.vorn : s.hinten, s.x + Math.round((SW - breit) / 2) + dx,
    s.y - hoch - Math.round(Math.sin(k * Math.PI) * 2), breit, SH);
  if (paar) {
    funke(x, s.x, s.y + 21, 3);
    funke(x, s.x + 29, s.y + 4, 3);
  } else if (s.gesehen && !auf && k === 1) {
    // Ein kleiner Kreuzstich merkt sich bereits untersuchte Socken.
    for (const d of [-1,1]) linie(x, '#d6be89', a+34,b+7+d*2,a+38,b+7-d*2);
  }
}

// Eine goldene Naht wächst vom ersten Treffer zum zweiten.
function naht(x, a, b, zeit) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const laenge = Math.hypot(dx, dy);
  const ende = Math.min(1, Math.max(0, (zeit - 0.12) * 3));
  for (let i = 0; i <= ende * laenge; i++) {
    const k = i / laenge;
    const px = a.x + 15 + k * dx;
    const py = a.y + 16 + k * dy - 14 * Math.sin(k * Math.PI);
    if (i % 6 < 4) {
      P(x, '#422138', px, py + 1);
      P(x, GOLD, px, py);
    }
    if (i + 1 > ende * laenge) funke(x, px, py, 3);
  }
}

function flugZeichnen(x, s, t) {
  const { t0, nach, seite } = s.flug;
  const u = Math.min(1, (t - t0) / FLUG);
  const e = u * u * (3 - 2 * u);
  const bogen = Math.sin(u * Math.PI);
  const a = s.x + (nach[0] - s.x) * e + seite * 11 * bogen;
  const b = s.y + (nach[1] - s.y) * e - 18 * bogen;
  const w = Math.round(SW - e * (SW - 11)), h = Math.round(SH - e * (SH - 13));
  x.drawImage(u < 0.5 ? s.vorn : s.mini, Math.round(a), Math.round(b), w, h);
  for (let i = 0; i < 4; i++) {
    funke(x, a + w / 2 + Math.sin(u * 11 + i * 2) * w / 2, b + h + i * 3, 1 + (i % 2));
  }
}

function sieg(x, ov) {
  R(x, '#140f247d', 31,49,258,123);
  kasten(x, TINTE, 70,65,180,89,6);
  kasten(x, '#bd3b37', 72,67,176,83,4);
  kasten(x, '#ffca76', 74,69,172,79,3);
  kasten(x, '#24334a', 76,71,168,75,3);
  stich(x, '#e89652', 78,73,164,71);
  for (let i = 0; i < ov.socken.length / 2; i++) {
    const a = 160 + (i - (ov.socken.length / 2 - 1) / 2) * 16;
    kasten(x, CREME, a - 7,83,15,15,2);
    motiv(x, ov.socken[ov.leine[i].idx[0]].zeichen, a - 5,85);
  }
}
// ---------- Overlay ----------

// g.overlay wird gesetzt. Rückrufe (alle optional außer fertig):
//   fehl(g, { fehler, kannte })  zwei verschiedene umgedreht (kannte: das passende Gegenstück lag schon offen da)
//   paar(g, n)                   ein Paar gefunden (n = wie viele bisher)
//   fertig(g)                    alle Paare gefunden; das Overlay ist dann schon zu
//   zu(g)                        über „Close“ abgebrochen; der Fortschritt ist weg
export function sockenMemory(g, { paare = 9, fehl, paar, fertig, zu } = {}) {
  const zeichen = SOCKEN_ZEICHEN.slice(0, Math.min(paare, SOCKEN_ZEICHEN.length));
  const liste = [];
  for (const z of zeichen) liste.push(z, z);
  // mischen
  for (let i = liste.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [liste[i], liste[k]] = [liste[k], liste[i]];
  }
  // Jede Reihe enthält alle sechs Wollfarben, jedes Paar ist unabhängig davon.
  const socken = liste.map((z, n) => {
    const sp = n % SPALTEN, ze = Math.floor(n / SPALTEN);
    const s = {
      zeichen: z, farbe: (sp + 2 * ze) % WOLLE.length, muster: (sp + ze) % 6,
      x: X0 + sp * ZELLE_B + 6, y: Y0 + ze * ZELLE_H + 4,
      zustand: 'zu', dreh: -1, gesehen: false, wackel: -9, flug: null,
    };
    s.vorn = sockeBild(s, true);
    s.hinten = sockeBild(s, false);
    return s;
  });

  const ov = {
    art: 'socken',
    zeiger: false,
    uhr: 0,
    offen: [],
    warten: null,
    fehler: 0,
    gefunden: 0,
    serie: 0,
    leine: [],          // je gefundenem Paar die beiden Socken, in der Reihenfolge des Findens
    beste: 0,
    meldungBis: 0,
    meldung: '',
    konfetti: [],
    feier: null,        // Zeitpunkt, ab dem gefeiert wird (alle Paare gefunden)
    fertigGemeldet: false,
    sockeBei(x, y) {
      const sp = Math.floor((x - X0) / ZELLE_B), ze = Math.floor((y - Y0) / ZELLE_H);
      if (sp < 0 || sp >= SPALTEN) return -1;
      const i = ze * SPALTEN + sp;
      return socken[i]?.zustand === 'zu' ? i : -1;
    },
    knopf(x, y) { const [kx, ky, kw, kh] = KNOPF_ZU; return x >= kx && x < kx + kw && y >= ky && y < ky + kh; },
    umdrehen(s, zustand) {
      s.zustand = zustand;
      s.dreh = this.uhr;
      s.wackel = -9;
    },
    // Eine wartende Auflösung sofort erledigen (wer schnell weiterklickt, muss nicht warten).
    aufloesen() {
      const w = this.warten;
      if (!w) return;
      this.warten = null;
      this.offen = [];
      if (w.art === 'zurueck') for (const i of w.idx) this.umdrehen(socken[i], 'zu');
      else this.losfliegen(w.idx);
    },
    // Ein Paar fliegt zur Wäscheleine. Angekommen hängt es dort (takt).
    losfliegen(idx) {
      const n = this.leine.length;
      const [lx, ly] = leinenPlatz(n, zeichen.length);
      idx.forEach((i, k) => {
        const s = socken[i];
        s.zustand = 'fliegt';
        s.mini = miniatur(s, k === 1);
        s.flug = { t0: this.uhr, nach: [lx - 11 + k * 11, ly + 1], seite: k ? 1 : -1 };
      });
      this.leine.push({ idx, haengt: false, t: 0 });
      klang.wusch(0.03);
    },
    ende(g2) {
      if (this.fertigGemeldet || g2.overlay !== this) return;
      this.fertigGemeldet = true;
      g2.overlay = null;
      if (fertig) fertig(g2);
    },
    klick(g2, x, y) {
      if (this.feier !== null) { this.ende(g2); return; }
      if (this.gefunden === zeichen.length) {
        if (this.knopf(x, y)) this.ende(g2);
        return;
      }
      if (this.knopf(x, y)) {
        g2.overlay = null;
        if (zu) zu(g2);
        return;
      }
      const i = this.sockeBei(x, y);
      if (i < 0) return;
      if (this.warten) this.aufloesen();
      if (g2.overlay !== this) return;
      const s = socken[i];
      this.meldungBis = 0;
      this.umdrehen(s, 'auf');
      klang.wende();
      this.offen.push(i);
      if (this.offen.length < 2) { s.neu = !s.gesehen; s.gesehen = true; return; }
      const [a, b] = this.offen;
      const sa = socken[a], sb = socken[b];
      if (sa.zeichen === sb.zeichen) {
        sa.zustand = 'paar'; sb.zustand = 'paar';
        this.gefunden++;
        this.serie++;
        this.warten = { art: 'weg', bis: this.uhr + 0.75, idx: [a, b] };
        // Glück: Beide Socken lagen noch nie offen da, und trotzdem passen sie.
        const glueck = sa.neu && !sb.gesehen;
        this.beste = Math.max(this.beste, this.serie);
        this.meldung = this.serie > 1 ? this.serie + ' in a row!' : glueck ? 'Lucky pair!' : 'A pair!';
        this.meldungBis = this.uhr + 1.6;
        klang.serie(this.serie);
        for (const s2 of [sa, sb]) this.funkenBei(s2.x + SW / 2, s2.y + SH / 2, 8 + this.serie * 3);
        if (paar) paar(g2, this.gefunden);
      } else {
        // Lag das Gegenstück einer der beiden schon einmal offen da? Dann hätte man es wissen können.
        const kannte = [sa, sb].some((s1) => socken.some((s2) => s2 !== s1 && s2 !== sa && s2 !== sb && s2.zeichen === s1.zeichen && s2.gesehen && s2.zustand === 'zu'));
        this.fehler++;
        this.serie = 0;
        this.meldung = 'Try again';
        this.meldungBis = this.uhr + 1.3;
        sa.wackel = sb.wackel = this.uhr + 0.3;
        this.warten = { art: 'zurueck', bis: this.uhr + 1.3, idx: [a, b] };
        if (fehl) fehl(g2, { fehler: this.fehler, kannte });
      }
      s.gesehen = true;
    },
    funkenBei(x, y, n) {
      for (let k = 0; k < n; k++) {
        const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 40;
        this.konfetti.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, leben: 0.6 + Math.random() * 0.3, f: ['#fff2b0', '#ffe08a', '#ffffff'][k % 3], schwer: 60 });
      }
    },
    takt(g2, dt) {
      this.uhr += dt;
      if (this.warten && this.uhr >= this.warten.bis) this.aufloesen();
      for (const p of this.leine) {
        if (p.haengt) { p.t += dt; continue; }
        const s = socken[p.idx[0]];
        if (this.uhr - s.flug.t0 >= FLUG) {
          p.haengt = true;
          for (const i of p.idx) socken[i].zustand = 'weg';
          klang.ping(this.leine.indexOf(p));
        }
      }
      for (const k of this.konfetti) { k.vy += k.schwer * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.leben -= dt; if (k.dreh !== undefined) k.dreh += dt * 9; }
      this.konfetti = this.konfetti.filter((k) => k.leben > 0 && k.y < H + 4);
      // Alle Paare hängen: kurz feiern, dann ist das Memory fertig.
      if (this.feier === null && this.leine.length >= zeichen.length && this.leine.every((p) => p.haengt)) {
        this.feier = this.uhr;
        klang.jubel();
        this.meldungBis = 0;
        for (let k = 0; k < 120; k++) {
          this.konfetti.push({
            x: 14 + Math.random() * 292, y: 20 - Math.random() * 60, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 30,
            leben: 3, f: ['#e0545c', '#5aae62', '#5c8ad0', '#f2cc5a', '#f2aac4', '#ffffff', '#9a7aba'][k % 7], schwer: 18, dreh: Math.random() * 6,
          });
        }
      }
      if (this.feier !== null && this.uhr - this.feier > FEIER) this.ende(g2);
    },
    hover(g2) {
      const { x, y } = g2.maus;
      const i = this.sockeBei(x, y);
      this.zeiger = this.feier !== null || this.knopf(x, y) || i >= 0;
      return null;
    },
    loesen(g2) {
      for (const s of socken) s.zustand = 'weg';
      this.gefunden = zeichen.length;
      this.warten = null;
      this.ende(g2);
    },
    zeichne(x, g2) {
      werkbank(x, this, g2.maus);
      const ueber = this.sockeBei(g2.maus.x, g2.maus.y);
      if (this.warten?.art === 'weg') {
        const [a,b] = this.offen;
        naht(x, socken[a], socken[b], this.uhr - socken[b].dreh);
      }
      socken.forEach((s, i) => {
        if (s.zustand !== 'weg' && s.zustand !== 'fliegt') sockeZeichnen(x, s, this.uhr, i === ueber);
      });
      for (const s of socken) if (s.zustand === 'fliegt') flugZeichnen(x, s, this.uhr);
      if (this.feier !== null) sieg(x, this);
      for (const k of this.konfetti) {
        x.globalAlpha = Math.min(1, k.leben * 2);
        if (k.dreh !== undefined) R(x, k.f, k.x, k.y, Math.abs(Math.cos(k.dreh)) > 0.4 ? 2 : 1, 2);
        else P(x, k.f, k.x, k.y);
      }
      x.globalAlpha = 1;
    },
    texte() {
      const tx = [
        { text: this.gefunden === zeichen.length ? 'Done' : 'Close', x: 299, y: 16, groesse: 7, farbe: CREME, rand: false },
        { text: this.gefunden + ' / ' + zeichen.length + ' pairs', x: 65, y: 42, groesse: 8, farbe: CREME, rand: false },
        { text: 'Streak  ' + this.serie, x: 266, y: 42, groesse: 8, farbe: this.serie ? GOLD : CREME, rand: false },
      ];
      if (this.offen.length === 1) {
        const name = ZEICHEN[socken[this.offen[0]].zeichen][0];
        tx.push({ text: 'Find the other ' + name, x: 160, y: 41, groesse: 7.7, farbe: CREME });
      } else if (this.uhr < this.meldungBis) {
        tx.push({ text: this.meldung, x: 160, y: 42, groesse: 10, farbe: this.serie ? '#ffeb8c' : CREME });
      }
      if (this.feier !== null) tx.push(
        { text: 'All pairs found!', x: 160, y: 114, groesse: 14, farbe: '#ffda82' },
        { text: (this.fehler + this.gefunden) + ' turns    ·    Best streak  ' + this.beste, x: 160, y: 126, groesse: 8, farbe: CREME },
        { text: 'Click to continue', x: 160, y: 138, groesse: 7, farbe: '#a7e4dc', rand: false },
      );
      return tx;
    },
    socken,
  };
  g.overlay = ov;
  return ov;
}
