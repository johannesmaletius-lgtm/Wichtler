// Orte und Figuren für Kapitel 4: Schlitten im Nebel, Eisinsel, Sternwarte, Kuppel und der Hof als Schluss.
// Dazu Polka, der Schlitten mit dem Weihnachtsmann, Brummbart und die Sternbilder.
// Die Maße stehen in LAGE4, damit Bilder und Klickflächen in kapitel4.js zusammenpassen.
import { W, H, leinwand, R, P, raster, linie, kreis, ellipse, zufall, umriss, gespiegelt } from '../engine/pixel.js';
import { bild, dielen, bogen, brettRegal, schein, laterneBild, decke } from './orte.js';

export const LAGE4 = {
  nebel: { schlitten: [90, 100], polka: [16, 90], hand: [103, 125], geschirr: [29, 114], wm: [128, 96] },
  eisinsel: {
    schlitten: [44, 96], polka: [4, 116], hand: [57, 121], geschirr: [17, 136], wm: [82, 92], spitze: [50, 106],
    haufen: [[188, 152], [212, 152], [236, 152]], turm: [248, 40, 70, 118], tuer: [272, 112, 22, 44],
    rinne: [246, 50, 74, 4], boden: 112, brummbart: [28, 172],
  },
  sternwarte: {
    tuer: [0, 48, 24, 100], stuhl: [78, 156], brummbartSitzt: [78, 156], brummbartSteht: [112, 162],
    ofen: [128, 92, 40, 58], kessel: [134, 82], topf: [178, 96], regal: [204, 36, 50, 64], fenster: [96, 26, 24, 30],
    treppe: [262, 16, 54, 140], boden: 140,
  },
  kuppel: {
    welle: [28, 98], spalt: [208, 0, 30, 58], okular: [136, 124], objektiv: [222, 48], treppe: [284, 70, 36, 90], boden: 140,
  },
  nordpol: {
    schlitten: [138, 96], polka: [278, 116], knorz: [62, 168], marzipa: [94, 168], amboss: [128, 170], frost: [26, 150],
  },
};

// ---------- gemeinsam: Himmel, Sterne, Nebel ----------

function nachthimmel(x, bis, seed, sterne = 40, farben = ['#141a2e', '#18203a', '#1c2642', '#222c4a', '#28324e', '#2e3850']) {
  const r = zufall(seed);
  const n = farben.length;
  for (let j = 0; j < bis; j++) R(x, farben[Math.min(n - 1, Math.floor((j / bis) * n))], 0, j, W, 1);
  for (let k = 0; k < sterne; k++) {
    const sx = Math.floor(r() * W), sy = Math.floor(r() * bis * 0.8);
    P(x, r() < 0.3 ? '#fff8d0' : '#8a92b0', sx, sy);
  }
}

// Wandernde Nebelbänke. dichte 0..1
export function nebel(x, t, y0, y1, dichte = 1, tempo = 6) {
  x.save();
  for (let k = 0; k < 9; k++) {
    const y = y0 + ((k * 37) % Math.max(1, y1 - y0));
    const breite = 60 + (k * 23) % 50;
    const v = tempo * (0.5 + (k % 3) * 0.35);
    const px = ((k * 71 + t * v) % (W + breite * 2)) - breite;
    x.globalAlpha = 0.09 * dichte;
    ellipse(x, '#c8d4e4', px, y, breite, 8 + (k % 3) * 3);
    x.globalAlpha = 0.07 * dichte;
    ellipse(x, '#e4ecf4', px + 14, y - 2, Math.round(breite * 0.6), 5);
  }
  x.restore();
}

// ---------- Polka ----------

function polkaBild(art) {
  const { c, x } = leinwand(40, 44);
  x.save();
  x.translate(0, 4);
  const fell = '#8a5a3a', dunkel = '#6a4228', hell = '#c8a07a', huf = '#2a1a10';
  if (art === 'fliegt') {
    R(x, dunkel, 6, 25, 9, 2); R(x, fell, 8, 27, 9, 2);
    R(x, dunkel, 27, 25, 10, 2); R(x, fell, 25, 28, 10, 2);
    P(x, huf, 5, 25); P(x, huf, 7, 27); P(x, huf, 37, 25); P(x, huf, 35, 28);
  } else {
    const hoch = art === 'hinkt';
    R(x, dunkel, 9, 26, 2, hoch ? 6 : 11);
    if (hoch) { R(x, dunkel, 7, 31, 3, 2); } else R(x, huf, 8, 36, 3, 2);
    R(x, fell, 13, 26, 2, 11); R(x, huf, 12, 36, 3, 2);
    R(x, dunkel, 26, 26, 2, 11); R(x, huf, 25, 36, 3, 2);
    R(x, fell, 30, 26, 2, 11); R(x, huf, 29, 36, 3, 2);
  }
  ellipse(x, fell, 21, 21, 13, 6);
  R(x, hell, 12, 25, 18, 2);
  R(x, dunkel, 24, 16, 8, 1);
  R(x, '#f4efe6', 33, 15, 3, 4);
  const ky = art === 'lauscht' ? -2 : 0;
  R(x, fell, 6, 10 + ky, 6, 12 - ky);
  R(x, fell, 2, 7 + ky, 9, 6);
  R(x, hell, 0, 9 + ky, 4, 4);
  P(x, '#1a1212', 0, 10 + ky);
  P(x, '#1a1212', 5, 8 + ky);
  R(x, dunkel, 10, (art === 'lauscht' ? 2 : 6) + ky, 2, art === 'lauscht' ? 4 : 2);
  P(x, fell, 12, art === 'lauscht' ? 2 + ky : 7 + ky);
  linie(x, '#d8c8a0', 6, 6 + ky, 3, 0 + ky); linie(x, '#d8c8a0', 4, 2 + ky, 1, 1 + ky);
  linie(x, '#d8c8a0', 8, 6 + ky, 11, -1 + ky); linie(x, '#d8c8a0', 10, 2 + ky, 14, 1 + ky);
  // Geschirr
  R(x, '#c8323c', 7, 15, 6, 2); R(x, '#c8323c', 11, 16, 2, 9); R(x, '#c8323c', 11, 23, 22, 1);
  P(x, '#e7b84a', 12, 19); P(x, '#e7b84a', 22, 23);
  x.restore();
  umriss(c);
  return c;
}

// ---------- Schlitten mit Weihnachtsmann ----------

function schlittenKasten(x) {
  // Rückenlehne und Sack
  R(x, '#8e1f2b', 124, 14, 12, 42); R(x, '#b8282e', 126, 16, 8, 38); R(x, '#e7b84a', 124, 14, 12, 2);
  kreis(x, '#e7b84a', 130, 13, 3); P(x, '#fff2b0', 129, 12);
  ellipse(x, '#8a5a32', 110, 26, 12, 11); ellipse(x, '#a06e44', 106, 22, 5, 4);
  R(x, '#6a4428', 106, 13, 8, 4); R(x, '#c8323c', 107, 16, 6, 1);
}

function schlittenWand(x) {
  R(x, '#b8282e', 14, 34, 120, 20);
  R(x, '#8e1f2b', 14, 48, 120, 6);
  R(x, '#e7b84a', 14, 34, 120, 2);
  R(x, '#e7b84a', 14, 51, 120, 1);
  for (let i = 26; i < 130; i += 18) { P(x, '#e7b84a', i, 41); R(x, '#e7b84a', i - 1, 42, 3, 1); P(x, '#e7b84a', i, 43); }
  for (let j = 0; j < 28; j++) R(x, '#b8282e', 6 + Math.round(Math.max(0, 10 - j) * 0.3), 26 + j, 10, 1);
  R(x, '#8e1f2b', 6, 48, 10, 6);
  kreis(x, '#b8282e', 10, 26, 5); kreis(x, '#e7b84a', 10, 26, 3); kreis(x, '#b8282e', 10, 26, 1);
  for (const sx of [26, 60, 96, 124]) R(x, '#6a6a72', sx, 54, 2, 6);
  R(x, '#8a8a92', 8, 60, 128, 2); R(x, '#c8c8d0', 8, 60, 128, 1);
  linie(x, '#8a8a92', 8, 61, 3, 57); linie(x, '#8a8a92', 3, 57, 2, 51); linie(x, '#8a8a92', 2, 51, 5, 48); P(x, '#8a8a92', 6, 49);
}

function wmSitzt(x, friert) {
  const haut = friert ? '#c8d4ec' : '#f2c29c';
  // Körper und Arm nach vorn
  R(x, '#c8323c', 28, 18, 22, 18); R(x, '#a02530', 28, 30, 22, 6);
  R(x, '#2a1c14', 28, 28, 22, 2); R(x, '#e7b84a', 37, 28, 4, 2);
  R(x, '#c8323c', 17, 21, 14, 5); R(x, '#f4efe6', 17, 21, 3, 5);
  R(x, '#1e1418', 13, 22, 4, 4);
  // Kopf mit Bart
  R(x, haut, 31, 7, 13, 9);
  ellipse(x, '#f4efe6', 38, 19, 9, 8);
  R(x, '#f4efe6', 29, 13, 11, 3);
  R(x, haut, 32, 9, 9, 4);
  P(x, '#1a1212', 34, 10);
  R(x, friert ? '#8aa0d8' : '#e98a86', 29, 11, 3, 2);
  R(x, '#cfc8bd', 34, 24, 8, 1);
  if (friert) { R(x, '#3f8f4a', 31, 16, 14, 3); R(x, '#2b6636', 40, 19, 3, 8); }
  // Mütze
  R(x, '#f4efe6', 30, 4, 16, 4);
  R(x, '#c8323c', 32, 0, 14, 5);
  R(x, '#c8323c', 44, 1, 7, 3);
  kreis(x, '#f4efe6', 52, 3, 2);
}

function schlittenBild(wm) {
  const { c, x } = leinwand(140, 64);
  schlittenKasten(x);
  if (wm) wmSitzt(x, wm === 'friert');
  schlittenWand(x);
  umriss(c);
  return c;
}

function schlittenWandBild() {
  const { c, x } = leinwand(140, 64);
  schlittenWand(x);
  umriss(c);
  return c;
}

// ---------- Brummbart ----------
// Brummbart wird nicht aus dem Figurenbaukasten gebaut, sondern eigens gemalt: ein uralter Wichtel
// im Schaukelstuhl, von der Seite (Blick nach rechts zum Ofen). Alles sind Vielecke, die Zeile für
// Zeile gefüllt werden. So lässt sich das ganze Bild um die Kufe drehen (Schaukeln) und bleibt
// trotzdem pixelscharf.

// Füllt ein Vieleck pixelgenau (ohne Kantenglättung).
function vieleck(x, farbe, pts) {
  let y0 = Infinity, y1 = -Infinity;
  for (const [, py] of pts) { y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
  x.fillStyle = farbe;
  for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) {
    const yy = j + 0.5;
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) xs.push(ax + ((yy - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.round(xs[k]), b = Math.round(xs[k + 1]);
      if (b > a) x.fillRect(a, j, b - a, 1);
    }
  }
}

// Malwerkzeug mit Verschiebung und Drehung (um den Punkt [px, py], Winkel w).
function maler(x, { dx = 0, dy = 0, px = 0, py = 0, w = 0, spiegel = 0 } = {}) {
  const c = Math.cos(w), s = Math.sin(w);
  const T = ([ax, ay]) => {
    if (spiegel) ax = spiegel - ax;
    const rx = ax - px, ry = ay - py;
    return [px + rx * c - ry * s + dx, py + rx * s + ry * c + dy];
  };
  const m = {
    T,
    poly(f, pts) { vieleck(x, f, pts.map(T)); },
    // dicker Strich von a nach b
    strich(f, a, b, d = 1) {
      const lx = b[0] - a[0], ly = b[1] - a[1], len = Math.hypot(lx, ly) || 1;
      const nx = (-ly / len) * d / 2, ny = (lx / len) * d / 2;
      m.poly(f, [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]);
    },
    // Linienzug aus mehreren Punkten
    zug(f, pts, d = 1) { for (let i = 1; i < pts.length; i++) m.strich(f, pts[i - 1], pts[i], d); },
    rund(f, cx, cy, rx, ry = rx) {
      const pts = [];
      for (let k = 0; k < 20; k++) pts.push([cx + Math.cos((k / 20) * Math.PI * 2) * rx, cy + Math.sin((k / 20) * Math.PI * 2) * ry]);
      m.poly(f, pts);
    },
    pkt(f, ax, ay) { const [qx, qy] = T([ax + 0.5, ay + 0.5]); x.fillStyle = f; x.fillRect(Math.floor(qx), Math.floor(qy), 1, 1); },
  };
  return m;
}

const BB = {
  kittel: '#5e4c78', kittelD: '#3f3256', kittelH: '#7a6896',
  hut: '#3c4c86', hutD: '#28335e', hutH: '#5468a8', stern: '#f0c860',
  haut: '#f0c09a', hautD: '#d49a78', nase: '#e88e7c',
  bart: '#f6f2ea', bartM: '#dcd6cc', bartD: '#b8b2a8',
  holz: '#6e4a2e', holzD: '#4a2e1c', holzH: '#8e6440', holzF: '#3a2416',
  eis: '#bfe0f2', eisD: '#8cc0e0', eisH: '#ffffff', stiefel: '#2e1e16', schuh: '#8a2a34', schuhH: '#b8404a',
};

// Schaukelstuhl, Seitenansicht, in drei Lagen gemalt, damit Brummbart dazwischen sitzen kann:
// 'hinten' (ferne Seite und Lehne), 'unten' (Sitz, Beine, Kufe), 'vorn' (naher Pfosten, Armlehne).
function schaukelstuhl(m, lage) {
  const kufe = (ox, oy) => {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const xx = 4 + i * 5;
      pts.push([xx + ox, 64 - ((xx - 34) / 30) ** 2 * 6 + oy]);
    }
    return pts;
  };
  if (lage === 'hinten') {
    // ferne Seite: dunkler, etwas nach rechts oben versetzt
    m.zug(BB.holzF, kufe(4, -3), 2);
    m.strich(BB.holzF, [22, 44], [21, 60], 2.6);
    m.strich(BB.holzF, [55, 44], [57, 59], 2.6);
    m.strich(BB.holzF, [16, 24], [48, 26], 2);
    // Lehne: Fläche zwischen den Pfosten mit Querleisten
    m.poly(BB.holzF, [[7, 6], [13, 4], [22, 42], [16, 44]]);
    for (const k of [0.15, 0.35, 0.55, 0.75]) {
      const ax = 7 + 9 * k, ay = 6 + 38 * k;
      m.strich(BB.holzD, [ax, ay], [ax + 6, ay - 2], 1.6);
    }
    m.strich(BB.holzD, [7, 5], [14, 3], 2.6);
    return;
  }
  if (lage === 'unten') {
    m.poly(BB.holz, [[13, 41], [55, 42], [55, 46], [13, 45]]);
    m.strich(BB.holzH, [13, 41.5], [55, 42.5], 1);
    m.strich(BB.holzD, [17, 45], [15, 61], 3);
    m.strich(BB.holzD, [51, 45], [53, 61], 3);
    m.zug(BB.holzD, kufe(0, 0), 3);
    m.zug(BB.holzH, kufe(0, -1.2), 1);
    m.rund(BB.holzD, 4, 60, 1.6); m.rund(BB.holzD, 64, 60, 1.6);
    return;
  }
  // naher Pfosten der Lehne mit Knauf
  m.strich(BB.holz, [16, 44], [7, 6], 3);
  m.strich(BB.holzH, [15, 42], [6.5, 8], 1);
  m.rund(BB.holz, 6.5, 4, 2.2);
  m.pkt(BB.holzH, 5, 3);
  // Armlehne mit Stütze, schneckenförmiges Ende
  m.strich(BB.holz, [14, 27], [48, 29], 2.4);
  m.strich(BB.holzH, [14, 26.2], [48, 28.2], 1);
  m.strich(BB.holz, [46, 30], [49, 42], 2.4);
  m.rund(BB.holz, 49, 29, 2);
  m.pkt(BB.holzH, 49, 28);
}

// Der schlafende (oder wache) Brummbart im Stuhl. Bild 72 × 76, Kufe am Boden bei (34, 70).
function brummbartSitztBild(winkel, wach, eis) {
  const { c, x } = leinwand(72, 76);
  const m = maler(x, { dy: 6, px: 34, py: 64, w: winkel });
  schaukelstuhl(m, 'hinten');
  // Mütze hängt hinter der Lehne herab (zuerst, sie liegt hinten)
  m.poly(BB.hut, [[24, 6], [37, 4], [33, -3], [24, -4.5], [15, -1.5], [8, 6], [5, 14], [8, 15], [12, 8], [19, 3]]);
  m.poly(BB.hutD, [[15, -1], [8, 6], [5, 14], [7, 14.5], [11, 7], [18, 2]]);
  m.strich(BB.hutH, [25, -3], [33, -2], 1);
  for (const [sx, sy] of [[29, -1], [20, 0], [12, 6], [25, 2], [8, 11]]) m.pkt(BB.stern, sx, sy);
  m.rund(BB.bart, 6, 16.5, 2.6);
  m.pkt(BB.bartD, 5, 18); m.pkt(BB.bartD, 7, 18);
  // Körper: langer Kittel, leicht zurückgelehnt; Oberschenkel auf dem Sitz
  m.poly(BB.kittel, [[17, 16], [31, 16], [35, 41], [15, 43]]);
  m.poly(BB.kittelD, [[17, 16], [21, 16], [19, 43], [15, 43]]);
  m.poly(BB.kittel, [[20, 32], [52, 33], [56, 41], [19, 43]]);
  m.strich(BB.kittelH, [36, 32.6], [52, 33.3], 1);
  schaukelstuhl(m, 'unten');
  // Unterschenkel hängen über die Sitzkante, Stiefel mit eingerollter Spitze
  m.poly(BB.kittelD, [[50, 39], [57, 39], [57, 54], [51, 54]]);
  m.poly(BB.kittel, [[52, 37], [57, 38], [56.5, 53], [53, 53]]);
  m.poly(BB.schuh, [[49, 53], [59, 53], [63, 50], [65, 51], [63, 56], [49, 57]]);
  m.strich(BB.schuhH, [50, 53.6], [60, 53.4], 1);
  m.rund(BB.stern, 65, 49, 1.2);
  schaukelstuhl(m, 'vorn');
  // Arm: Ärmel bis zur Armlehne, Hand ruht darauf
  m.strich(BB.kittelD, [23, 19], [27, 29], 5);
  m.strich(BB.kittel, [27, 28], [40, 26.5], 4.4);
  m.strich(BB.kittelH, [26, 26.4], [39, 24.8], 1);
  m.rund(BB.haut, 42, 26.5, 2.4, 2);
  m.pkt(BB.hautD, 42, 28);
  // Kopf mit spitzem Ohr und weißem Haar am Hinterkopf
  m.rund(BB.haut, 31.5, 11, 7, 6.5);
  m.poly(BB.hautD, [[25, 9], [26, 15], [29, 17], [25, 16]]);
  m.poly(BB.haut, [[27, 9], [20, 5], [25, 13]]);
  m.pkt(BB.hautD, 23, 7); m.pkt(BB.hautD, 24, 9);
  m.poly(BB.bart, [[25, 10], [27, 16], [30, 18], [24, 18], [23, 13]]);
  m.pkt(BB.bartD, 25, 15);
  // Mützenrand über der Stirn
  m.poly(BB.hutD, [[23, 6], [38, 3.5], [38.6, 6.4], [23.5, 8.6]]);
  m.strich(BB.hutH, [24, 6], [37, 4], 1);
  // buschige Augenbraue, Auge, Wange
  m.poly(BB.bart, [[33, 7], [39, 6.4], [41.5, 8.6], [38, 8.6], [34, 9.2]]);
  m.pkt(BB.bartD, 34, 9);
  if (wach) {
    m.poly('#1a1212', [[35, 9.6], [37, 9.6], [37, 11.6], [35, 11.6]]);
    m.pkt('#ffffff', 36, 10);
  } else {
    // geschlossenes Auge: ein kleiner Bogen nach unten
    for (const [ax, ay] of [[34, 10], [35, 11], [36, 11], [37, 10]]) m.pkt('#4a2418', ax, ay);
  }
  m.pkt('#e8908a', 33, 13); m.pkt('#e8908a', 34, 13); m.pkt('#e8908a', 33, 14);
  // große Knollennase
  m.rund(BB.nase, 40.5, 12, 2.6, 2.4);
  m.pkt('#ffd8c8', 40, 11);
  m.pkt('#c86a5c', 41, 14);
  // Bart: vom Kinn über den Schoß bis zum Boden
  m.poly(BB.bart, [[27, 15], [34, 16], [42, 16], [45, 21], [47, 29], [49, 37], [50, 45], [48, 53], [46, 60], [44, 64], [38, 64], [39, 58], [38, 50], [36, 42], [32, 33], [28, 24]]);
  m.poly(BB.bartM, [[27, 15], [30, 16], [31, 24], [35, 34], [38, 43], [40, 52], [41, 64], [38, 64], [39, 58], [38, 50], [36, 42], [32, 33], [28, 24]]);
  m.zug(BB.bartM, [[37, 19], [41, 28], [45, 38], [46, 48], [44, 58]], 1);
  m.zug(BB.bartM, [[41, 18], [44, 26], [47, 35], [48, 43]], 1);
  m.zug(BB.bartD, [[33, 20], [36, 30], [40, 40], [42, 50], [42, 62]], 1);
  // Schnurrbart hängt über den Mund
  m.poly(BB.bart, [[34, 14], [43, 13.6], [45.5, 17.5], [40, 16.6], [35, 17.6], [32, 16]]);
  m.strich(BB.bartD, [36, 16.8], [41, 16.2], 1);
  m.pkt(BB.bartD, 44, 17);
  if (eis) {
    // Bart ist am Stuhl festgefroren: Eis vom Bart bis auf die Kufe, Zapfen unter dem Sitz
    m.poly(BB.eis, [[38, 54], [47, 54], [48, 60], [47, 66], [36, 66], [37, 60]]);
    m.poly(BB.eisD, [[37, 62], [48, 62], [48, 66], [36, 66]]);
    m.strich(BB.eisH, [40, 55], [39, 61], 1);
    m.pkt(BB.eisH, 44, 57); m.pkt(BB.eisH, 46, 63);
    for (const [ix, l] of [[19, 4], [23, 6], [27, 3], [31, 5], [53, 4]]) m.strich(BB.eis, [ix, 46], [ix, 46 + l], 1.2);
    m.pkt(BB.eisH, 23, 47); m.pkt(BB.eisH, 31, 47);
    // Raureif auf Armlehne, Mütze und Bartspitzen
    for (const [fx, fy] of [[20, 26], [30, 27], [8, 5], [31, -2], [17, 1], [44, 34], [47, 44]]) m.pkt(BB.eisH, fx, fy);
  }
  umriss(c);
  return c;
}

// Brummbart steht (draußen im Schnee), Blick nach rechts. Bild 44 × 56, Füße bei (20, 52).
// Der Bart weht im Wind; bild 0…2 sind drei Stellungen.
function brummbartStehtBild(bild, hufeisen) {
  const { c, x } = leinwand(44, 56);
  const m = maler(x, { dy: 2 });
  const weh = [0, 2, 4][bild];
  // Mützenzipfel weht nach hinten
  m.poly(BB.hut, [[15, 10], [28, 9], [25, 3], [17, 1], [9, 1 + weh * 0.5], [3, 3 + weh], [6, 5 + weh], [12, 5]]);
  m.poly(BB.hutD, [[12, 5], [6, 5 + weh], [3, 3 + weh], [9, 3]]);
  m.rund(BB.bart, 3, 4 + weh, 2);
  for (const [sx, sy] of [[21, 4], [14, 4], [9, 4 + weh * 0.3]]) m.pkt(BB.stern, sx, sy);
  // Kittel bis zum Boden
  m.poly(BB.kittel, [[14, 19], [27, 19], [30, 50], [10, 50]]);
  m.poly(BB.kittelD, [[14, 19], [17, 19], [14, 50], [10, 50]]);
  m.strich(BB.kittelH, [10, 49.5], [30, 49.5], 1);
  // Stiefel
  m.poly(BB.stiefel, [[12, 49], [19, 49], [19, 53], [11, 53]]);
  m.poly(BB.stiefel, [[22, 49], [29, 49], [33, 47], [34, 48], [31, 53], [22, 53]]);
  // hinterer Arm
  m.strich(BB.kittelD, [16, 22], [13, 34], 4);
  m.rund(BB.hautD, 13, 35, 1.8);
  // Kopf
  m.rund(BB.haut, 21, 13, 5.4, 5.2);
  m.poly(BB.haut, [[17, 11], [11, 8], [16, 15]]);
  m.pkt(BB.hautD, 14, 10);
  m.poly(BB.bart, [[15, 12], [17, 18], [19, 19], [14, 19]]);
  m.poly(BB.hutD, [[14, 10], [28, 8], [28.5, 10.5], [14.5, 12]]);
  m.poly(BB.bart, [[22, 10.5], [27, 10], [29, 12], [23, 12.5]]);
  m.pkt('#1a1212', 24, 13); m.pkt('#1a1212', 25, 13); m.pkt('#ffffff', 25, 13);
  m.rund(BB.nase, 28, 15, 2, 1.8);
  m.pkt('#ffd8c8', 28, 14);
  m.pkt('#e8908a', 22, 16);
  // Bart bis zum Boden, unten weht er nach hinten
  m.poly(BB.bart, [[17, 16], [29, 17], [30, 25], [29, 33], [27, 40], [24 - weh, 46], [18 - weh * 2, 50], [16 - weh * 2, 48], [19 - weh, 42], [20, 34], [18, 25]]);
  m.zug(BB.bartM, [[23, 19], [25, 28], [24, 36], [21 - weh, 44]], 1);
  m.zug(BB.bartD, [[19, 20], [20, 30], [20, 38], [17 - weh, 46]], 1);
  m.poly(BB.bart, [[22, 16], [30, 16], [31, 19], [27, 18.5], [23, 19.5]]);
  // vorderer Arm mit Stock, oder mit Hammer und Hufeisen
  m.strich(BB.kittel, [25, 22], [31, 30], 4);
  m.rund(BB.haut, 32, 31, 2);
  if (hufeisen) {
    // hält Polkas Hufeisen hoch
    m.zug('#9a9aa6', [[31, 30], [31, 25], [33, 22.6], [36, 22.6], [38, 25], [38, 30]], 1.8);
    m.pkt('#d8d8e4', 32, 25); m.pkt('#d8d8e4', 37, 25);
  } else {
    m.strich('#6a4428', [33, 30], [35, 52], 1.8);
    m.zug('#6a4428', [[33, 30], [32, 27], [34, 26]], 1.6);
  }
  umriss(c);
  return c;
}

const bbCache = {};
function bbBild(k, f) { if (!bbCache[k]) bbCache[k] = f(); return bbCache[k]; }

export function brummbartZeichnen(x, g, t, wo) {
  const L = LAGE4.sternwarte;
  const [sx, sy] = L.stuhl; // Mitte der Kufe am Boden
  if (wo === 'stuhlLeer') {
    // Der leere Stuhl schaukelt noch ein wenig nach
    const w = Math.round(Math.sin(t * 1.6) * 2) * 0.025;
    x.drawImage(bbBild(`leer_${w}`, () => {
      const { c, x: xx } = leinwand(72, 76);
      const m = maler(xx, { dy: 6, px: 34, py: 64, w });
      for (const lage of ['hinten', 'unten', 'vorn']) schaukelstuhl(m, lage);
      umriss(c);
      return c;
    }), sx - 34, sy - 70);
    return;
  }
  if (wo === 'stuhl') {
    const wach = g.geloest('brummbart') || (g.zustand.flags.brummbart_wach_bis || 0) > g.zustand.spielzeit;
    const eis = !g.flag('ofen_warm');
    // Schaukeln in fünf Stufen; festgefroren schaukelt er kaum
    const stufe = Math.round(Math.sin(t * 1.3) * (eis ? 1 : 2));
    const w = stufe * 0.03;
    x.drawImage(bbBild(`sitzt_${stufe}_${wach}_${eis}`, () => brummbartSitztBild(w, wach, eis)), sx - 34, sy - 70);
    if (!wach) {
      // Schnarch-Zett steigt auf
      const k = (t * 0.6) % 1;
      x.save(); x.globalAlpha = 1 - k;
      const zx = sx + 6 + Math.round(k * 8), zy = sy - 60 - Math.round(k * 12);
      R(x, '#f4efe6', zx, zy, 4, 1); P(x, '#f4efe6', zx + 2, zy + 1); P(x, '#f4efe6', zx + 1, zy + 2); R(x, '#f4efe6', zx, zy + 3, 4, 1);
      x.restore();
    }
    return;
  }
  const [bx, by] = wo === 'draussen' ? LAGE4.eisinsel.brummbart : L.brummbartSteht;
  const links = g.wichtler.x < bx;
  const huf = wo === 'draussen' && g.flag('hufeisen_bei_brummbart');
  const nr = Math.floor(t * 3) % 4;
  const b = [0, 1, 2, 1][nr];
  const bildC = bbBild(`steht_${b}_${huf}_${links}`, () => (links ? gespiegelt(brummbartStehtBild(b, huf)) : brummbartStehtBild(b, huf)));
  x.drawImage(bildC, Math.round(bx - (links ? 24 : 20)), by - 54);
}

// ---------- Schlitten im Nebel ----------

function nebelOrt() {
  const { c, x } = leinwand(W, H);
  nachthimmel(x, H, 401, 18, ['#1a2034', '#20283e', '#283048', '#303a52', '#3a445c', '#465068']);
  x.save();
  for (let k = 0; k < 14; k++) {
    x.globalAlpha = 0.12;
    ellipse(x, '#c8d4e4', (k * 53) % W, 40 + (k * 29) % 130, 70, 16);
  }
  x.restore();
  return c;
}

// ---------- Eisinsel ----------

function eisinsel() {
  const { c, x } = leinwand(W, H);
  const r = zufall(411);
  const L = LAGE4.eisinsel;
  nachthimmel(x, L.boden, 413, 30);
  // Meer am Horizont mit Eisschollen
  R(x, '#1a2a3e', 0, L.boden - 8, W, 8);
  for (let k = 0; k < 9; k++) R(x, '#3a5068', Math.floor(r() * W), L.boden - 7 + Math.floor(r() * 6), 6 + Math.floor(r() * 10), 1);
  for (let k = 0; k < 4; k++) { const sx = 10 + k * 70 + Math.floor(r() * 30); R(x, '#cfe0ec', sx, L.boden - 5, 10 + k * 2, 2); R(x, '#eef4f8', sx + 1, L.boden - 6, 7, 1); }
  // Eis und Schnee
  R(x, '#dce8f2', 0, L.boden, W, H - L.boden);
  for (let j = L.boden; j < H; j += 3) for (let i = (j * 7) % 13; i < W; i += 13) R(x, '#c8d8e6', i, j, 4, 1);
  R(x, '#eef4f8', 0, L.boden, W, 2);
  for (let k = 0; k < 50; k++) P(x, '#ffffff', Math.floor(r() * W), L.boden + 3 + Math.floor(r() * (H - L.boden - 3)));
  // Landespur: zwei Kufenrillen von rechts nach links
  for (let i = 60; i < 246; i++) {
    const y = 150 + Math.round((i - 60) * 0.02);
    P(x, '#aabccc', i, y); P(x, '#aabccc', i, y + 6);
    if (i % 3 === 0) { P(x, '#c0d0de', i, y + 1); P(x, '#c0d0de', i, y + 7); }
  }
  // Sternwarte: runder Turm mit Kuppel
  const [tx, ty, tw, th] = L.turm;
  R(x, '#6a6a76', tx, ty + 14, tw, th - 14);
  for (let j = ty + 14; j < ty + th; j += 6) {
    for (let i = tx + ((j / 6) % 2) * 6; i < tx + tw; i += 12) { R(x, '#7a7a86', i, j, 11, 5); R(x, '#8a8a96', i, j, 11, 1); }
  }
  R(x, '#4a4a56', tx, ty + 14, 3, th - 14); R(x, '#4a4a56', tx + tw - 3, ty + 14, 3, th - 14);
  // Kuppel
  for (let j = 0; j < 30; j++) {
    const w = Math.round(Math.sqrt(1 - ((30 - j) / 30) ** 2) * (tw / 2 + 2));
    R(x, '#7a8a9a', tx + tw / 2 - w, ty - 16 + j, w * 2, 1);
    R(x, '#9aaaba', tx + tw / 2 - w, ty - 16 + j, Math.max(1, Math.round(w * 0.5)), 1);
  }
  R(x, '#eef4f8', tx + 8, ty - 13, tw - 16, 3);
  R(x, '#eef4f8', tx - 2, ty + 12, tw + 4, 3);
  // Dachrinne
  const [rx, ry, rw] = L.rinne;
  R(x, '#5a5a66', rx, ry, rw, 3); R(x, '#8a8a96', rx, ry, rw, 1);
  // Tür
  bogen(x, ...L.tuer, '#1e1820');
  R(x, '#5a3a22', L.tuer[0] + 3, L.tuer[1] + 8, L.tuer[2] - 6, L.tuer[3] - 8);
  for (let i = L.tuer[0] + 6; i < L.tuer[0] + L.tuer[2] - 3; i += 5) R(x, '#3e2616', i, L.tuer[1] + 8, 1, L.tuer[3] - 8);
  P(x, '#e7b84a', L.tuer[0] + L.tuer[2] - 6, L.tuer[1] + 26);
  // kleines Fenster, warm, wenn der Ofen brennt (in hinten)
  R(x, '#2a2a36', tx + 12, ty + 30, 10, 12);
  // Schneewehen am Turmfuß
  ellipse(x, '#eef4f8', tx + 6, ty + th, 14, 4);
  ellipse(x, '#eef4f8', tx + tw - 6, ty + th, 12, 4);
  return c;
}

function haufenBild(x, X, Y, durchwuehlt) {
  ellipse(x, '#eef4f8', X, Y, 11, 5);
  ellipse(x, '#ffffff', X - 3, Y - 2, 6, 3);
  R(x, '#c8d8e6', X - 10, Y + 4, 20, 1);
  if (durchwuehlt) { R(x, '#aabccc', X - 3, Y - 1, 6, 3); P(x, '#ffffff', X + 4, Y - 4); }
}

function eiszapfen(x, X, Y, n, t) {
  for (let k = 0; k < n; k++) {
    const ix = X + 6 + k * 9;
    const lang = 6 + ((k * 5) % 7);
    for (let j = 0; j < lang; j++) R(x, j < 2 ? '#cfe6f4' : '#a8d0ea', ix - Math.floor((lang - j) / 5), Y + 3 + j, 1 + Math.floor((lang - j) / 3) * 0, 1);
    R(x, '#e6f4fc', ix, Y + 3, 1, Math.floor(lang * 0.6));
    if (((k * 3 + Math.floor(t * 2)) % 11) === 0) P(x, '#ffffff', ix, Y + 4);
  }
}

// ---------- Sternwarte innen ----------

function sternwarte() {
  const { c, x } = leinwand(W, H);
  const r = zufall(421);
  const L = LAGE4.sternwarte;
  // runde Steinwand: Fugen werden zu den Rändern hin enger
  R(x, '#4a4450', 0, 0, W, L.boden);
  for (let j = 10; j < L.boden; j += 7) {
    let i = (j / 7) % 2 ? 0 : 8;
    while (i < W) {
      const rand = Math.abs(i - W / 2) / (W / 2);
      const bw = Math.max(6, Math.round(18 - rand * 10));
      R(x, '#58525e', i, j, bw - 1, 6);
      R(x, '#66606c', i, j, bw - 1, 1);
      i += bw;
    }
  }
  for (let i = 0; i < 26; i++) { x.save(); x.globalAlpha = 0.03 * (26 - i) / 4; R(x, '#000', i, 0, 1, L.boden); R(x, '#000', W - 1 - i, 0, 1, L.boden); x.restore(); }
  decke(x, r, '#2a2026');
  dielen(x, L.boden, r, ['#3a2416', '#4e3220', '#5e3c24', '#6a4428']);
  // Fenster mit Nebel
  const [fx, fy, fw, fh] = L.fenster;
  R(x, '#2a2228', fx - 2, fy - 2, fw + 4, fh + 4);
  R(x, '#5a6a80', fx, fy, fw, fh);
  R(x, '#7a8aa0', fx, fy + fh - 10, fw, 10);
  R(x, '#2a2228', fx + fw / 2 - 1, fy, 2, fh); R(x, '#2a2228', fx, fy + fh / 2 - 1, fw, 2);
  R(x, '#eef4f8', fx - 2, fy + fh + 1, fw + 4, 2);
  // Regal mit Sternkarten und Messgeräten
  const [gx, gy, gw, gh] = L.regal;
  brettRegal(x, gx, gy, gw, gh, [20, 42, 63]);
  for (let k = 0; k < 6; k++) { R(x, '#e8dcc0', gx + 4 + k * 7, gy + 8, 5, 12); R(x, '#c8b898', gx + 4 + k * 7, gy + 8, 5, 1); }
  for (let k = 0; k < 4; k++) ellipse(x, '#d8c8a8', gx + 8 + k * 11, gy + 38, 4, 3);
  kreis(x, '#c9962a', gx + 14, gy + 56, 5); kreis(x, '#4a4450', gx + 14, gy + 56, 3); linie(x, '#c9962a', gx + 14, gy + 51, gx + 14, gy + 61);
  R(x, '#8a6a3a', gx + 30, gy + 52, 14, 10); R(x, '#a8844a', gx + 30, gy + 52, 14, 1);
  // Sternenposter
  R(x, '#1c2642', 32, 30, 22, 26); R(x, '#5e3c24', 31, 29, 24, 1); R(x, '#5e3c24', 31, 56, 24, 1);
  for (const [px, py] of [[36, 34], [42, 38], [48, 35], [45, 46], [38, 50], [50, 52]]) P(x, '#fff8d0', px, py);
  linie(x, '#4a5a8a', 36, 34, 42, 38); linie(x, '#4a5a8a', 42, 38, 48, 35); linie(x, '#4a5a8a', 42, 38, 45, 46);
  // Ofen: kleiner eiserner Bollerofen mit Rohr
  const [ox, oy, ow, oh] = L.ofen;
  R(x, '#2a2a32', ox + ow / 2 - 3, 0, 6, oy);
  R(x, '#3a3a42', ox + ow / 2 - 3, 0, 1, oy);
  for (const ry of [20, 50]) R(x, '#1e1e26', ox + ow / 2 - 4, ry, 8, 2);
  R(x, '#3a3a42', ox, oy, ow, oh - 6);
  R(x, '#4a4a52', ox, oy, ow, 2);
  R(x, '#2a2a32', ox - 2, oy - 2, ow + 4, 3);
  R(x, '#2a2a32', ox + 3, oy + oh - 6, 4, 6); R(x, '#2a2a32', ox + ow - 7, oy + oh - 6, 4, 6);
  R(x, '#1a1a22', ox + 8, oy + 18, ow - 16, 18);
  R(x, '#4a4a52', ox + 7, oy + 17, ow - 14, 1);
  for (let i = ox + 10; i < ox + ow - 10; i += 4) R(x, '#2a2a32', i, oy + 40, 2, 6);
  // Haken für den Topf
  const [hx, hy] = L.topf;
  R(x, '#2a2a32', hx + 6, hy - 10, 2, 8); R(x, '#2a2a32', hx + 2, hy - 10, 6, 1);
  // Treppe nach oben (Wendeltreppe angedeutet)
  const [tx, ty, tw, th] = L.treppe;
  for (let k = 0; k < 11; k++) {
    const sy = ty + th - 12 - k * 12;
    const sx = tx + 8 + Math.round(Math.sin(k * 0.8) * 12);
    R(x, '#5e3c24', sx, sy, 30, 4);
    R(x, '#7a5434', sx, sy, 30, 1);
    R(x, '#3e2616', sx, sy + 4, 30, 1);
  }
  R(x, '#3a2a1e', tx + 22, ty, 4, th);
  R(x, '#1a1418', tx + 4, 0, tw - 8, 12);
  // Tür
  bogen(x, ...L.tuer, '#1e1820');
  R(x, '#6a7a90', L.tuer[0] + 3, L.tuer[1] + 10, L.tuer[2] - 6, L.tuer[3] - 30);
  R(x, '#dce8f2', L.tuer[0] + 3, L.tuer[1] + L.tuer[3] - 20, L.tuer[2] - 6, 20);
  // Teppich
  ellipse(x, '#5a2a3a', 150, 164, 46, 7);
  ellipse(x, '#6a3a4a', 150, 164, 40, 5);
  return c;
}

function topfBild(x, X, Y, kocht, t) {
  R(x, '#5a5a62', X, Y + 2, 16, 10);
  R(x, '#7a7a82', X, Y + 2, 16, 1);
  R(x, '#3a3a42', X + 1, Y + 11, 14, 1);
  linie(x, '#2a2a32', X + 1, Y + 2, X + 7, Y - 4); linie(x, '#2a2a32', X + 15, Y + 2, X + 8, Y - 4);
  if (kocht) {
    R(x, '#6a3a1a', X + 1, Y + 3, 14, 1);
    const k = (t * 0.8) % 1;
    x.save(); x.globalAlpha = 0.7 * (1 - k);
    P(x, '#ffffff', X + 5 + Math.round(Math.sin(t * 3)), Y - Math.round(k * 10));
    P(x, '#ffffff', X + 10, Y - 2 - Math.round(k * 8));
    x.restore();
  }
}

function kesselBild(x, X, Y, heiss, t) {
  ellipse(x, '#7a8a96', X + 6, Y + 5, 7, 4);
  R(x, '#aab8c2', X + 1, Y + 2, 10, 2);
  R(x, '#7a8a96', X + 12, Y + 2, 4, 2); P(x, '#7a8a96', X + 15, Y + 1);
  R(x, '#4a4a52', X + 4, Y - 1, 4, 2);
  R(x, '#1b1216', X - 1, Y + 9, 15, 1);
  if (heiss) {
    const k = (t * 0.7) % 1;
    x.save(); x.globalAlpha = 0.6 * (1 - k);
    P(x, '#ffffff', X + 16, Y - Math.round(k * 9));
    x.restore();
  }
}

function ofenFeuer(x, t) {
  const [ox, oy, ow] = LAGE4.sternwarte.ofen;
  for (let i = 0; i < ow - 16; i++) {
    const h = 6 + Math.round(Math.sin(t * 9 + i * 1.7) * 3 + Math.sin(t * 5 + i) * 2);
    R(x, '#c8501e', ox + 8 + i, oy + 36 - h, 1, h);
    R(x, '#f0a030', ox + 8 + i, oy + 36 - Math.round(h * 0.6), 1, Math.round(h * 0.6));
    if (i % 3 === 0) R(x, '#ffe08a', ox + 8 + i, oy + 36 - Math.round(h * 0.3), 1, Math.round(h * 0.3));
  }
  x.save(); x.globalAlpha = 0.1 + Math.sin(t * 6) * 0.02;
  ellipse(x, '#ffb050', ox + ow / 2, oy + 40, 70, 40);
  x.restore();
}

// ---------- Kuppel ----------

// Kuppel von innen: Blechfelder zwischen Holzrippen, die oben zusammenlaufen.
// Unten ein Zahnkranz, in den das Rad an der Welle greift. Der Spalt liegt genau dort,
// wohin das Fernrohr zeigt.
const KUPPEL_FUSS = 98;   // Unterkante der Kuppel, darunter Mauer
function kuppelU(i, j) {  // Rippen-Koordinate: ganze Zahlen sind Rippen
  const f = Math.pow((j + 80) / (KUPPEL_FUSS + 80), 0.7);
  return (i - W / 2) / f / 30;
}
function kuppelV(i, j) {  // Ring-Koordinate: Ringe biegen sich zu den Seiten nach oben
  const q = (i - W / 2) / (W / 2);
  return j + (18 - j * 0.12) * q * q;
}
function kuppel() {
  const { c, x } = leinwand(W, H);
  const r = zufall(431);
  const L = LAGE4.kuppel;
  const ringe = [18, 44, 72];
  const [sx, sy, sw, sh] = L.spalt;
  // Blechfelder, Rippen, Ringe
  for (let j = 0; j < KUPPEL_FUSS; j++) {
    for (let i = 0; i < W; i++) {
      const u = kuppelU(i, j), v = kuppelV(i, j);
      const du = Math.abs(u - Math.round(u)) * 30 * Math.pow((j + 80) / (KUPPEL_FUSS + 80), 0.7);
      const ring = ringe.find((y) => Math.abs(v - y) < 1.6);
      let farbe;
      if (du < 1.6) farbe = du < 0.6 ? '#6a4630' : (u - Math.round(u) < 0 ? '#2e1e16' : '#4e3222');
      else if (ring !== undefined) farbe = v < ring ? '#5a3c28' : '#2e1e16';
      else {
        const feld = Math.floor(u) + ringe.filter((y) => v > y).length;
        const hell = 1 - j / KUPPEL_FUSS;               // oben dunkler
        const stufe = Math.min(3, Math.max(0, Math.round((1 - hell) * 2.4 + (feld & 1) * 0.7)));
        farbe = ['#1e1c24', '#26232d', '#2e2b36', '#36323f'][stufe];
        // Blechstöße: senkrechte Falz in der Feldmitte
        if (Math.abs(u - Math.floor(u) - 0.5) * 30 < 0.5 && j > 8) farbe = '#1a1820';
      }
      P(x, farbe, i, j);
    }
  }
  // Raureif als Saum über dem Kuppelfuß
  for (let i = 0; i < W; i++) {
    const h = 2 + ((i * 7) % 5 === 0 ? 2 : 0) + ((i * 13) % 7 === 0 ? 1 : 0);
    if (Math.abs(kuppelU(i, KUPPEL_FUSS - 6) - Math.round(kuppelU(i, KUPPEL_FUSS - 6))) * 30 < 1.6) continue;
    for (let j = 0; j < h; j++) P(x, j === h - 1 ? '#4a4e66' : '#5e6680', i, KUPPEL_FUSS - 5 - j);
  }
  // Spalt: Rahmen aus Eisen, Laden aus Brettern mit Bändern
  R(x, '#14121a', sx - 4, sy, 4, sh + 2); R(x, '#14121a', sx + sw, sy, 4, sh + 2);
  R(x, '#55566a', sx - 3, sy, 2, sh + 1); R(x, '#55566a', sx + sw + 1, sy, 2, sh + 1);
  for (let j = sy + 4; j < sy + sh; j += 9) { P(x, '#8a8ca0', sx - 2, j); P(x, '#8a8ca0', sx + sw + 2, j); }
  for (let j = sy; j < sy + sh; j++) {
    const brett = Math.floor((j - sy) / 5);
    R(x, (j - sy) % 5 === 4 ? '#2a1a12' : (brett & 1 ? '#5a3a26' : '#64422c'), sx, j, sw, 1);
  }
  for (const bx of [sx + 5, sx + sw - 7]) {
    R(x, '#3a3a46', bx, sy, 2, sh);
    for (let j = sy + 2; j < sy + sh; j += 5) P(x, '#7a7a8a', bx, j);
  }
  // Licht aus den Ritzen und Schnee auf der Kante
  for (let j = sy; j < sy + sh; j += 3) { P(x, '#5a6a9a', sx, j); P(x, '#5a6a9a', sx + sw - 1, j + 1); }
  R(x, '#3a3a46', sx - 4, sy + sh, sw + 8, 3);
  R(x, '#dfe8f2', sx - 3, sy + sh - 1, sw + 6, 1);
  for (let i = sx - 2; i < sx + sw + 2; i += 3) R(x, '#b8c8dc', i, sy + sh + 2, 1, 1 + ((i * 7) % 3));
  // Zahnkranz am Kuppelfuß (dreht die Kuppel), Rollen darunter
  R(x, '#24222c', 0, KUPPEL_FUSS - 4, W, 8);
  R(x, '#4a4858', 0, KUPPEL_FUSS - 3, W, 2);
  for (let i = 0; i < W; i += 4) R(x, '#5e5c6e', i, KUPPEL_FUSS + 1, 2, 2);
  for (let i = 60; i < W; i += 64) { kreis(x, '#2e2c38', i, KUPPEL_FUSS + 6, 3); P(x, '#6e6c7e', i - 1, KUPPEL_FUSS + 4); }
  // Mauer
  const m0 = KUPPEL_FUSS + 4;
  R(x, '#2e2a36', 0, m0, W, L.boden - m0);
  for (let j = m0, z = 0; j < L.boden; j += 7, z++) {
    for (let i = (z % 2) * -9; i < W; i += 18) {
      const t = r();
      R(x, t < 0.3 ? '#3a3644' : t < 0.8 ? '#433e4e' : '#4c4758', i + 1, j + 1, 16, 5);
      R(x, '#55505f', i + 1, j + 1, 16, 1);
    }
  }
  R(x, '#1e1a24', 0, L.boden - 2, W, 2);
  // Sternkarte an der Mauer (alt, eingerissen)
  R(x, '#c8b890', 96, 108, 26, 20); R(x, '#a89870', 96, 127, 26, 1); R(x, '#a89870', 121, 108, 1, 20);
  for (const [px, py] of [[101, 113], [106, 111], [111, 116], [116, 113], [104, 121], [113, 123]]) P(x, '#3a3a5a', px, py);
  linie(x, '#7a7a90', 101, 113, 106, 111); linie(x, '#7a7a90', 106, 111, 111, 116); linie(x, '#7a7a90', 111, 116, 116, 113);
  P(x, '#8a7a5a', 120, 109); P(x, '#8a7a5a', 119, 110); R(x, '#5a4a34', 108, 107, 2, 2);
  // Boden
  dielen(x, L.boden, r, ['#3a2416', '#4e3220', '#5e3c24', '#6a4428']);
  // Welle: Halter an der Mauer, Rad greift in den Zahnkranz
  const [wx, wy] = L.welle;
  R(x, '#24222c', wx - 3, wy, 6, m0 + 16 - wy);
  R(x, '#3a3846', wx - 8, m0 + 12, 16, 4); P(x, '#6e6c7e', wx - 6, m0 + 13); P(x, '#6e6c7e', wx + 5, m0 + 13);
  kreis(x, '#1e1c24', wx, wy, 13);
  for (let k = 0; k < 14; k++) {
    const a = k * Math.PI / 7;
    R(x, '#5e5c6e', wx + Math.round(Math.cos(a) * 12) - 1, wy + Math.round(Math.sin(a) * 12) - 1, 3, 3);
  }
  kreis(x, '#5e5c6e', wx, wy, 10);
  kreis(x, '#46445a', wx, wy, 8);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; linie(x, '#5e5c6e', wx, wy, wx + Math.round(Math.cos(a) * 7), wy + Math.round(Math.sin(a) * 7)); }
  kreis(x, '#6e6c7e', wx, wy, 3);
  R(x, '#0e0c12', wx - 1, wy - 1, 3, 3);
  P(x, '#9a98aa', wx - 7, wy - 6); P(x, '#9a98aa', wx - 6, wy - 7);
  // Säule des Fernrohrs: Gusseisen auf breitem Fuß
  const [ox, oy] = L.okular, [ex, ey] = L.objektiv;
  const [px, py] = [Math.round(ox + (ex - ox) * 0.38), Math.round(oy + (ey - oy) * 0.38)];
  for (let j = py + 4; j < 150; j++) {
    const b = j > 142 ? 5 + Math.min(6, j - 142) : 4;
    R(x, '#24222c', px - b - 1, j, b * 2 + 2, 1);
    R(x, '#3e3c4c', px - b, j, b * 2, 1);
    R(x, '#55536a', px - b, j, 2, 1);
  }
  R(x, '#1a1820', px - 13, 150, 26, 2);
  for (let j = py + 14; j < 140; j += 12) R(x, '#55536a', px - 5, j, 10, 1);
  // Treppe nach unten mit Geländer
  const [tx, ty, tw, th] = L.treppe;
  R(x, '#0c080a', tx + 4, L.boden, tw - 4, 10);
  for (let k = 0; k < 3; k++) R(x, '#3a2416', tx + 6 + k * 6, L.boden + 3 + k * 3, tw - 10 - k * 6, 2);
  R(x, '#2a1a10', tx + 2, ty + 24, 4, th - 24);
  R(x, '#6a4428', tx + 2, ty + 24, 1, th - 24);
  R(x, '#2a1a10', tx + 2, ty + 22, tw - 2, 4); R(x, '#7a5232', tx + 2, ty + 22, tw - 2, 1);
  for (let i = tx + 10; i < tx + tw; i += 7) { R(x, '#4a2e1c', i, ty + 26, 2, th - 30); P(x, '#6a4428', i, ty + 26); }
  // Scherben der alten Linse
  for (const [gx, gy, f] of [[149, 154, 0], [155, 156, 1], [160, 153, 0], [164, 157, 1], [152, 158, 1]]) {
    R(x, f ? '#8ab0c8' : '#a8d0ea', gx, gy, 2, 1); P(x, '#5a7a98', gx + 1, gy + 1); if (!f) P(x, '#ffffff', gx, gy - 1);
  }
  return c;
}

// Ein Rohr von (ax,ay) nach (bx,by), Pixel für Pixel, Farbe nach Lage im Rohr.
// farbe(s, h, len): s = Abstand vom Anfang, h = -1 oben … 1 unten.
function rohr(x, ax, ay, bx, by, radius, farbe) {
  const lx = bx - ax, ly = by - ay, len = Math.hypot(lx, ly);
  const dx = lx / len, dy = ly / len, nx = -dy, ny = dx;
  const x0 = Math.floor(Math.min(ax, bx)) - 10, x1 = Math.ceil(Math.max(ax, bx)) + 10;
  const y0 = Math.floor(Math.min(ay, by)) - 10, y1 = Math.ceil(Math.max(ay, by)) + 10;
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const vx = i + 0.5 - ax, vy = j + 0.5 - ay;
      const s = vx * dx + vy * dy, q = vx * nx + vy * ny;
      if (s < -0.5 || s > len + 0.5) continue;
      const rr = radius(s, len);
      if (Math.abs(q) > rr + 1) continue;
      P(x, Math.abs(q) > rr || s < 0.5 || s > len - 0.5 ? '#3a2812' : farbe(s, q / rr, len), i, j);
    }
  }
}

const messing = (h) => (h < -0.55 ? '#f4d878' : h < -0.15 ? '#e0b04a' : h < 0.45 ? '#c08c2a' : '#8a6220');

// Fernrohr aus Messing: Rohr, das zum Objektiv hin dicker wird, Ringe, Sucher, Okular unten.
function fernrohrBild(x, linse, t) {
  const L = LAGE4.kuppel;
  const [ox, oy] = L.okular;
  const [ex, ey] = L.objektiv;
  const ax = ox + 4, ay = oy - 4;                      // Rohranfang hinter dem Okular
  const lx = ex - ax, ly = ey - ay, len = Math.hypot(lx, ly);
  const nx = -ly / len, ny = lx / len;                 // quer zum Rohr, zeigt nach unten
  const sp = (p, o) => [ax + lx * p + nx * o, ay + ly * p + ny * o];
  // Sucher oben auf dem Rohr, mit zwei Haltern
  for (const p of [0.5, 0.62]) { const [a0, b0] = sp(p, -4), [a1, b1] = sp(p, -7); linie(x, '#3a2812', a0, b0, a1, b1); }
  const [f0x, f0y] = sp(0.44, -8), [f1x, f1y] = sp(0.68, -8);
  rohr(x, f0x, f0y, f1x, f1y, () => 1.6, (s, h, n) => (s > n - 4 ? '#4e4e5c' : messing(h)));
  // Hauptrohr
  rohr(x, ax, ay, ex, ey, (s, n) => 3.6 + (s / n) * 2.6 + (s > n - 12 ? 1 : 0), (s, h, n) => {
    if (s > n - 12) return h < -0.4 ? '#7a7a88' : h < 0.4 ? '#4e4e5c' : '#33333e';   // Taukappe
    if ([0.16, 0.42, 0.66].some((p) => Math.abs(s - n * p) < 1.2)) return h < -0.3 ? '#a87a2a' : '#5a3e14';
    if (h < -0.55 && Math.floor(s) % 9 === 3) return '#fff4c0';
    return messing(h);
  });
  // Objektiv vorne: dunkles Glas mit Glanz
  kreis(x, '#3a2812', ex, ey, 6); kreis(x, '#6a6a78', ex, ey, 5); kreis(x, '#141a30', ex, ey, 4);
  P(x, '#8ab0e0', ex - 2, ey - 2); P(x, '#c8dcf4', ex - 1, ey - 2);
  // Gabel der Säule hält das Rohr
  const [px, py] = [Math.round(ax + lx * 0.36), Math.round(ay + ly * 0.36)];
  R(x, '#24222c', px - 5, py + 2, 10, 6); R(x, '#4e4c5e', px - 4, py + 3, 8, 3);
  kreis(x, '#24222c', px, py, 3); kreis(x, '#8a8aa0', px, py, 2); P(x, '#d8d8e8', px - 1, py - 1);
  // Okular unten: Auszug, Halter für die Linse
  R(x, '#3a2812', ox - 7, oy - 5, 13, 10);
  R(x, '#6a4a1a', ox - 6, oy - 4, 11, 8);
  R(x, '#a87a2a', ox - 6, oy - 4, 11, 2);
  R(x, '#3a2812', ox - 1, oy - 4, 1, 8);
  kreis(x, '#3a2812', ox - 7, oy, 4);
  kreis(x, linse ? '#a8d0ea' : '#0e0c12', ox - 7, oy, 3);
  if (linse) {
    P(x, '#ffffff', ox - 8, oy - 2); P(x, '#ffffff', ox - 9, oy - 1);
    if (Math.floor(t * 2) % 5 === 0) P(x, '#cfe6f4', ox - 7, oy + 5);
  } else { P(x, '#3a3a4a', ox - 8, oy - 1); P(x, '#3a3a4a', ox - 6, oy + 1); }
  // Einstellrad am Auszug
  R(x, '#24222c', ox + 1, oy + 3, 4, 4); P(x, '#8a8aa0', ox + 2, oy + 4);
}

function spaltOffen(x, k, t) {
  const [sx, sy, sw, sh] = LAGE4.kuppel.spalt;
  const offen = Math.round(sh * k);
  const himmel = ['#0a0e22', '#0e1430', '#141c3c', '#1a2446'];
  for (let j = 0; j < offen; j++) R(x, himmel[Math.min(3, Math.floor((j / sh) * 4))], sx, sy + j, sw, 1);
  for (let i = 0; i < 11; i++) {
    const px = sx + 2 + ((i * 11) % (sw - 4)), py = sy + 2 + ((i * 17) % (sh - 8));
    if (py >= sy + offen) continue;
    const hell = (i + Math.floor(t * 1.5)) % 4;
    P(x, hell ? '#fff8d0' : '#8a92b0', px, py);
    if (i % 4 === 0 && hell) { P(x, '#c8c4a0', px - 1, py); P(x, '#c8c4a0', px + 1, py); }
  }
  // Unterkante des hochgeschobenen Ladens
  if (k < 1) { R(x, '#2a1a12', sx, sy + offen, sw, 1); R(x, '#7a5232', sx, sy + offen + 1, sw, 1); }
  // kaltes Licht fällt durch den Spalt auf den Boden
  x.save();
  x.globalAlpha = 0.07 * k;
  x.fillStyle = '#b8c8f0';
  x.beginPath();
  x.moveTo(sx, sy + sh); x.lineTo(sx + sw, sy + sh); x.lineTo(sx + sw + 40, 172); x.lineTo(sx - 26, 172);
  x.closePath(); x.fill();
  x.restore();
}

// ---------- Sternbilder und Karte ----------

// Sternbilder als Punkte und Linien in einem 16er-Feld, aufrecht.
export const STERNBILDER = {
  glocke: {
    name: 'Bell',
    punkte: [[8, 0], [6, 2], [10, 2], [5, 6], [11, 6], [3, 11], [13, 11], [8, 15]],
    linien: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6]],
  },
  tanne: {
    name: 'Fir Tree',
    punkte: [[8, 0], [4, 6], [12, 6], [2, 12], [14, 12], [8, 12], [8, 16]],
    linien: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [5, 6]],
  },
  muetze: {
    name: 'Hat',
    punkte: [[2, 14], [14, 14], [9, 5], [13, 1], [16, 3]],
    linien: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]],
  },
  schlitten: {
    name: 'Sleigh',
    punkte: [[1, 6], [3, 11], [14, 11], [15, 8], [12, 6], [5, 8]],
    linien: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 1]],
  },
};

export function sternbild(x, name, mx, my, gedreht, gross = 1, zeit = 0) {
  const s = STERNBILDER[name];
  const pt = ([px, py]) => {
    const dx = (gedreht ? 16 - px : px) - 8, dy = (gedreht ? 16 - py : py) - 8;
    return [Math.round(mx + dx * gross), Math.round(my + dy * gross)];
  };
  for (const [a, b] of s.linien) {
    if (a === b) continue;
    const [x0, y0] = pt(s.punkte[a]), [x1, y1] = pt(s.punkte[b]);
    linie(x, '#5a6aa0', x0, y0, x1, y1);
  }
  s.punkte.forEach((p, i) => {
    const [px, py] = pt(p);
    const funkeln = Math.sin(zeit * 3 + i * 1.7) > 0.6;
    P(x, '#fff8d0', px, py);
    if (gross > 1 || funkeln) { P(x, '#fff2b0', px - 1, py); P(x, '#fff2b0', px + 1, py); P(x, '#fff2b0', px, py - 1); P(x, '#fff2b0', px, py + 1); }
  });
}

export function inselSymbol(x, mx, my) {
  ellipse(x, '#e8eef4', mx, my + 3, 8, 3);
  ellipse(x, '#ffffff', mx - 1, my + 2, 5, 2);
  R(x, '#7a7a86', mx + 2, my - 5, 4, 7);
  for (let j = 0; j < 3; j++) R(x, '#9aaaba', mx + 2 - 1 + j, my - 7 + j, 6 - j * 2, 1);
}

export function nordpolSymbol(x, mx, my) {
  R(x, '#7a4a2e', mx - 7, my - 1, 14, 8);
  for (let j = 0; j < 5; j++) R(x, '#5a2a22', mx - 8 + j, my - 6 + j, 16 - j * 2, 1);
  R(x, '#f4f8fb', mx - 8, my - 7, 16, 2);
  R(x, '#ffe08a', mx - 4, my + 1, 3, 3);
  R(x, '#3a2416', mx + 2, my + 2, 3, 5);
  for (let j = 0; j < 12; j++) P(x, j % 3 ? '#f4efe6' : '#c8323c', mx + 9, my - 6 + j);
  P(x, '#e7b84a', mx + 9, my - 7);
}

export function schlittenSymbol(x, mx, my) {
  R(x, '#b8282e', mx - 5, my - 2, 10, 4);
  R(x, '#e7b84a', mx - 5, my - 2, 10, 1);
  R(x, '#8a8a92', mx - 6, my + 3, 12, 1);
  P(x, '#8a8a92', mx - 7, my + 2);
  P(x, '#e7b84a', mx - 6, my - 4); P(x, '#fff2b0', mx - 6, my - 5);
}

// ---------- Schluss: Hof am Nordpol ----------

function nordpolNacht(hofBild) {
  const { c, x } = leinwand(W, H);
  x.drawImage(hofBild, 0, 0);
  x.save();
  x.globalAlpha = 0.5;
  R(x, '#141a36', 0, 0, W, H);
  x.restore();
  const r = zufall(441);
  for (let k = 0; k < 40; k++) P(x, r() < 0.4 ? '#fff8d0' : '#aab0d0', Math.floor(r() * W), Math.floor(r() * 60));
  // Fenster leuchten
  for (const [fx, fy, fw, fh] of [[46, 56, 20, 18], [270, 68, 8, 12]]) R(x, '#ffe08a', fx + 2, fy + 2, fw - 4, fh - 4);
  return c;
}

// Schneefall vorn im Bild. Jede Flocke hat ihre eigene Spalte, ihr Tempo und ihr Schaukeln.
// Gerechnet wird mit der Fallstrecke: Wer unten hinausfällt, kommt oben wieder herein, und
// zwar stetig, ohne Sprung (die Strecke ist länger als das Bild, der Übergang liegt außerhalb).
const FLOCKEN = (() => {
  const r = zufall(451);
  return Array.from({ length: 90 }, (_, i) => {
    const nah = i % 6 === 0, fern = i % 3 === 1;
    return {
      x0: r() * (W + 20), y0: r() * (H + 20),
      v: nah ? 22 + r() * 8 : fern ? 7 + r() * 3 : 12 + r() * 5,
      wind: nah ? 5 : fern ? 2 : 3.5,
      amp: 1 + r() * (nah ? 4 : 2.5), f: 0.8 + r() * 1.4, ph: r() * 6.3,
      nah, farbe: fern ? '#9aa4c8' : (r() < 0.5 ? '#ffffff' : '#dfe6f4'),
    };
  });
})();
export function schneefall(x, t) {
  const sh = H + 20, sw = W + 20;
  for (const f of FLOCKEN) {
    const y = (((f.y0 + t * f.v) % sh) + sh) % sh - 10;
    const xx = (((f.x0 + t * f.wind + Math.sin(t * f.f + f.ph) * f.amp) % sw) + sw) % sw - 10;
    if (f.nah) { R(x, '#ffffff', xx, y, 2, 2); P(x, '#c8d4ec', xx + 1, y + 1); } else P(x, f.farbe, xx, y);
  }
}

// ---------- Sammlung ----------

const figurCache = {};
function figurBild(name, f) { if (!figurCache[name]) figurCache[name] = f(); return figurCache[name]; }

export const ORTE4 = {
  nebel: { hintergrund: () => bild('k4_nebel', nebelOrt) },
  eisinsel: { hintergrund: () => bild('k4_eisinsel', eisinsel), haufenBild, eiszapfen },
  sternwarte: { hintergrund: () => bild('k4_sternwarte', sternwarte), topfBild, kesselBild, ofenFeuer },
  kuppel: { hintergrund: () => bild('k4_kuppel', kuppel), fernrohrBild, spaltOffen },
  nordpol: { hintergrund: (hof) => bild('k4_nordpol', () => nordpolNacht(hof)) },
  polka: (art, links = true) => figurBild(`polka_${art}_${links}`, () => (links ? polkaBild(art) : gespiegelt(polkaBild(art)))),
  schlitten: (wm, links = true) => figurBild(`schlitten_${wm}_${links}`, () => (links ? schlittenBild(wm) : gespiegelt(schlittenBild(wm)))),
  schlittenWand: () => figurBild('schlitten_wand', schlittenWandBild),
  laterneBild,
  schein,
  raster,
};
