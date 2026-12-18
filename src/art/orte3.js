// Orte und Figuren für Kapitel 3: Stall, Felsen, Flug, Dach, Wohnzimmer, Küche, Balkon.
// Dazu Polka, der Schlitten, der Weihnachtsmann im Stehen, der Hund und das Kind.
// Die Maße stehen in LAGE3, damit Bilder und Klickflächen in kapitel3.js zusammenpassen.
import { W, H, leinwand, R, P, raster, linie, kreis, ellipse, zufall, umriss, gespiegelt } from '../engine/pixel.js';
import { pixelTextMitte } from './schrift.js';
import { bild, dielen, fliesenBoden, tuer, brettRegal, schein, schnee, laterneBild } from './orte.js';

export const LAGE3 = {
  stall: {
    haus: [0, 36, 46, 90], tuerWerkstatt: [10, 66, 26, 60], schlitten: [70, 122], wm: [52, 160],
    stall: [190, 30, 110, 96], tuer: [218, 76, 42, 50], fenster: [231, 45, 16, 14], weg: [302, 88, 18, 72],
    polkaTuer: [240, 128], polkaSchlitten: [178, 156], boden: 126,
  },
  felsen: {
    a: [16, 100, 74, 40], b: [104, 66, 104, 70], c: [222, 88, 90, 50],
    moosSued: [76, 116, 14, 14], moosOst: [104, 104, 14, 16], moosNord: [290, 112, 16, 18],
    stern: [298, 20], boden: 132,
  },
  dach: {
    kamin: [150, 62, 28, 62], wmDraussen: [126, 154], wmSchlitten: [222, 156], schlitten: [228, 84], polka: [214, 120],
  },
  wohnzimmer: {
    kamin: [8, 52, 78, 74], spieluhr: [88, 108, 14, 10], tischchen: [84, 116, 22, 36], hund: [128, 162],
    kuechentuer: [114, 50, 28, 76], treppe: [150, 24, 50, 102], baum: [204, 18, 44, 112], geschenk: [212, 134, 20, 12],
    vorhang: [248, 26, 18, 112], balkontuer: [268, 34, 40, 92], sack: [74, 150], boden: 126,
  },
  werkstatt: { aussentuer: [276, 52, 14, 58], hocker: [86, 148], stapel: [62, 149] },
  kueche: {
    tuer: [0, 40, 26, 84], fenster: [96, 26, 40, 34], tisch: [140, 104, 64, 40], kekse: [156, 96, 30, 10],
    kuehlschrank: [244, 30, 46, 96], zettel: [256, 52, 14, 16], herd: [40, 70, 46, 56], boden: 126,
  },
};

// ---------- Bausteine ----------

function verlauf(x, farben, y0, y1) {
  const h = y1 - y0;
  for (let j = 0; j < h; j++) R(x, farben[Math.min(farben.length - 1, Math.floor((j / h) * farben.length))], 0, y0 + j, W, 1);
}

// Verlauf mit geordnetem Raster an den Übergängen statt harter Streifen.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function verlaufWeich(x, farben, y0, y1) {
  const h = y1 - y0, n = farben.length - 1;
  for (let j = 0; j < h; j++) {
    const f = (j / h) * n, i = Math.min(n - 1, Math.floor(f)), rest = f - i;
    R(x, farben[i], 0, y0 + j, W, 1);
    for (let k = 0; k < W; k++) if (BAYER[(j % 4) * 4 + (k % 4)] / 16 < rest) P(x, farben[i + 1], k, y0 + j);
  }
}

// Eine Tanne in Stufen, mit Stamm und Schnee auf den Zweigspitzen. farben: [dunkel, hell, schnee]
function tanne(x, cx, basis, hoehe, [dunkel, hell, weiss], r) {
  const stamm = Math.max(1, Math.round(hoehe / 8));
  R(x, '#3a2a24', cx - (hoehe > 14 ? 1 : 0), basis - stamm, hoehe > 14 ? 2 : 1, stamm);
  const krone = hoehe - stamm;
  const stufe = Math.max(3, Math.round(krone / 4));
  for (let k = 0; k < krone; k++) {
    const inStufe = k % stufe;
    const w = Math.max(1, Math.round(k * 0.32 + inStufe * 0.9));
    const y = basis - stamm - krone + k;
    R(x, dunkel, cx - w, y, w * 2 + 1, 1);
    if (w > 1) R(x, hell, cx - w, y, Math.max(1, Math.round(w * 0.7)), 1);
    if (inStufe === stufe - 1 || k === krone - 1) { P(x, weiss, cx - w, y); if (r() < 0.6) P(x, weiss, cx + w, y); }
    else if (inStufe === 0 && k > 0) P(x, weiss, cx - Math.max(0, w - 1), y);
  }
  P(x, weiss, cx, basis - stamm - krone);
}

// Ein Wald, dessen Bäume auf einer Linie stehen (z. B. dem Hügelrand).
function wald(x, boden, r, farben, hMin, hMax, abstand) {
  for (let i = 2 + Math.floor(r() * 4); i < W; i += abstand + Math.floor(r() * 6)) {
    if (r() < 0.2) continue;
    tanne(x, i, boden(i), hMin + Math.floor(r() * (hMax - hMin)), farben, r);
  }
}

function sterne(x, r, n, yMax) {
  for (let k = 0; k < n; k++) {
    const sx = Math.floor(r() * W), sy = Math.floor(r() * yMax);
    P(x, r() < 0.25 ? '#fff6d0' : '#b8c4e8', sx, sy);
  }
}

// Nordlicht: wehende grüne Bänder, in jedem Bild neu.
function nordlicht(x, t, y0 = 14, staerke = 1) {
  x.save();
  for (let i = 0; i < W; i += 2) {
    const y = y0 + Math.sin(i * 0.025 + t * 0.35) * 8 + Math.sin(i * 0.009 - t * 0.17) * 10;
    const l = 14 + Math.round(Math.sin(i * 0.05 + t * 0.6) * 6);
    x.globalAlpha = 0.16 * staerke;
    R(x, '#5ae8a0', i, y, 2, l);
    x.globalAlpha = 0.1 * staerke;
    R(x, '#7ad0e8', i, y + l, 2, 8);
  }
  x.restore();
}

function huegelHoehe(i, phase) { return 14 + Math.round(Math.sin(i * 0.028 + phase) * 6 + Math.sin(i * 0.1 + phase) * 2); }

function huegel(x, y, farbe, kante, r, phase = 0) {
  for (let i = 0; i < W; i++) {
    const h = huegelHoehe(i, phase);
    R(x, farbe, i, y - h, 1, h + 40);
    P(x, kante, i, y - h);
  }
}

function tannen(x, y, farbe, r, abstand = 12) {
  for (let i = 3; i < W; i += abstand + Math.floor(r() * 6)) {
    const th = 7 + Math.floor(r() * 7), ty = y - Math.floor(r() * 5);
    for (let k = 0; k < th; k++) R(x, farbe, i - Math.floor(k / 2.5), ty - th + k, 1 + Math.floor(k / 2.5) * 2, 1);
  }
}

function schneeboden(x, y0, r, farben = ['#dfe4f0', '#cfd6e8', '#ffffff']) {
  R(x, farben[0], 0, y0, W, H - y0);
  for (let j = y0; j < H; j += 3) for (let i = (j * 7) % 11; i < W; i += 11) R(x, farben[1], i, j, 3, 1);
  for (let k = 0; k < 50; k++) P(x, farben[2], Math.floor(r() * W), y0 + 2 + Math.floor(r() * (H - y0 - 2)));
}

// ---------- Figuren ----------

const figurCache = {};
function figurBild(name, f) { if (!figurCache[name]) figurCache[name] = f(); return figurCache[name]; }

// Polka, das Leitrentier. Schaut nach rechts. kopfHoch: Kopf gehoben (lauscht).
function polkaBild(geschirr, kopfHoch) {
  const { c, x } = leinwand(46, 42);
  const fell = '#8a5a3a', fellD = '#6a4228', bauch = '#d8b88a';
  // Beine
  for (const [bx, d] of [[11, 1], [15, 0], [27, 1], [31, 0]]) {
    R(x, d ? fellD : fell, bx, 28, 2, 10);
    R(x, '#2a1a12', bx, 38, 3, 2);
  }
  // Körper
  ellipse(x, fell, 21, 25, 13, 6);
  R(x, bauch, 12, 29, 18, 2);
  R(x, fellD, 9, 22, 3, 6);
  // Schwanz
  R(x, '#f4efe6', 6, 20, 3, 3);
  // Hals und Brust
  for (let j = 0; j < 12; j++) R(x, fell, 29 + Math.floor(j * 0.4), (kopfHoch ? 9 : 13) + j, 6, 1);
  R(x, '#f4efe6', 32, 20, 4, 8);
  // Kopf
  const ky = kopfHoch ? 6 : 10;
  R(x, fell, 32, ky, 8, 6);
  R(x, fell, 39, ky + 2, 4, 4);
  R(x, bauch, 39, ky + 4, 4, 2);
  P(x, '#1a1212', 43, ky + 3); P(x, '#1a1212', 42, ky + 3);
  P(x, '#1a1212', 36, ky + 2);
  P(x, fellD, 32, ky - 1); P(x, fellD, 31, ky - 2); // Ohr
  // Geweih
  const gw = '#d8c8a0';
  linie(x, gw, 34, ky - 1, 31, ky - 8); linie(x, gw, 31, ky - 8, 28, ky - 9); linie(x, gw, 32, ky - 5, 35, ky - 8);
  linie(x, gw, 37, ky - 1, 38, ky - 7); linie(x, gw, 38, ky - 7, 41, ky - 9); linie(x, gw, 38, ky - 4, 41, ky - 5);
  if (geschirr) {
    R(x, '#c8323c', 28, 18, 2, 12);
    R(x, '#c8323c', 12, 21, 18, 2);
    R(x, '#e7b84a', 28, 24, 2, 2);
  }
  umriss(c);
  return c;
}

// Der Schlitten, Spitze nach rechts. art: 'sack' (leer, Sack hinten), 'leer', 'wm' (Weihnachtsmann
// sitzt drin, Sack hinten), 'beide' (Weihnachtsmann, Wichtler und Fips).
function schlittenBild(art) {
  const { c, x } = leinwand(88, 44);
  x.translate(0, 4);
  if (art === 'wm' || art === 'beide') {
    R(x, '#c8323c', 18, 6, 14, 12); R(x, '#f4efe6', 19, 2, 12, 9); R(x, '#f2c29c', 22, 3, 7, 4);
    P(x, '#1a1212', 26, 4); R(x, '#c8323c', 20, -2, 10, 3); R(x, '#f4efe6', 20, 1, 11, 1); R(x, '#f4efe6', 29, -4, 3, 3);
  }
  if (art === 'beide') {
    R(x, '#3f8f4a', 44, 10, 6, 8); R(x, '#f2c29c', 44, 5, 6, 5); P(x, '#1a1212', 48, 7);
    R(x, '#c8323c', 44, 2, 6, 3); R(x, '#c8323c', 48, 0, 2, 2); R(x, '#e7b84a', 50, 0, 1, 1);
    R(x, '#e2b33c', 54, 12, 5, 6); R(x, '#f2c29c', 54, 8, 5, 4); P(x, '#1a1212', 57, 9);
    R(x, '#3d6db5', 54, 5, 5, 3); R(x, '#3d6db5', 57, 3, 2, 2);
  }
  // Sack hinten
  if (art === 'sack' || art === 'wm') {
    ellipse(x, '#8a6a3a', 16, 10, 9, 7);
    R(x, '#6a4a28', 12, 3, 8, 2);
    R(x, '#e7b84a', 14, 1, 4, 2);
  }
  // Lehne und Körper
  R(x, '#a02530', 4, 8, 12, 22);
  R(x, '#c8323c', 6, 14, 60, 16);
  R(x, '#e04a4a', 6, 14, 60, 1);
  for (let i = 0; i < 12; i++) R(x, '#c8323c', 64 + i, 16 + Math.floor(i * 0.6) - Math.floor(i * i * 0.05), 1, 14 - Math.floor(i * 0.9));
  R(x, '#e7b84a', 4, 8, 12, 1);
  R(x, '#e7b84a', 6, 27, 66, 1);
  R(x, '#e7b84a', 8, 19, 54, 1);
  for (let k = 14; k < 60; k += 12) P(x, '#fff2b0', k, 19);
  // Streben und Kufe
  for (const sx of [14, 34, 54]) R(x, '#6a4428', sx, 30, 2, 5);
  for (let i = 4; i < 84; i++) {
    const hoch = i > 72 ? Math.round(((i - 72) / 12) ** 2 * 12) : 0;
    R(x, '#8a8a92', i, 35 - hoch, 1, 2);
    P(x, '#d8d8e0', i, 35 - hoch);
  }
  P(x, '#8a8a92', 84, 22); P(x, '#8a8a92', 83, 21);
  for (let k = 0; k < 4; k++) P(x, '#ffffff', 10 + k * 18, 35);
  umriss(c);
  return c;
}

// Der Weihnachtsmann im Stehen, von vorn.
function wmBild() {
  const { c, x } = leinwand(30, 50);
  const haut = '#f2c29c';
  // Stiefel und Beine
  R(x, '#1e1418', 7, 44, 7, 5); R(x, '#1e1418', 16, 44, 7, 5);
  R(x, '#a02530', 8, 38, 5, 6); R(x, '#a02530', 17, 38, 5, 6);
  // Mantel
  R(x, '#c8323c', 5, 22, 20, 17);
  R(x, '#c8323c', 3, 30, 24, 8);
  R(x, '#f4efe6', 3, 37, 24, 3);
  R(x, '#f4efe6', 14, 22, 2, 15);
  R(x, '#1e1418', 4, 31, 22, 3);
  R(x, '#e7b84a', 13, 31, 4, 3); P(x, '#1e1418', 14, 32);
  // Arme
  R(x, '#c8323c', 0, 23, 5, 13); R(x, '#c8323c', 25, 23, 5, 13);
  R(x, '#f4efe6', 0, 33, 5, 2); R(x, '#f4efe6', 25, 33, 5, 2);
  R(x, '#2b6636', 0, 35, 5, 3); R(x, '#2b6636', 25, 35, 5, 3);
  // Kopf und Bart
  R(x, haut, 9, 8, 12, 9);
  R(x, '#f4efe6', 7, 13, 16, 10);
  R(x, '#f4efe6', 9, 23, 12, 3);
  R(x, '#f4efe6', 11, 26, 8, 2);
  R(x, haut, 11, 10, 8, 4);
  P(x, '#1a1212', 12, 11); P(x, '#1a1212', 17, 11);
  R(x, '#e98a86', 14, 12, 2, 2);
  R(x, '#cfc8bd', 10, 15, 10, 1);
  // Mütze
  R(x, '#f4efe6', 7, 6, 16, 3);
  R(x, '#c8323c', 9, 1, 12, 5);
  R(x, '#c8323c', 19, 0, 5, 3);
  R(x, '#f4efe6', 23, 1, 3, 3);
  umriss(c);
  return c;
}

// Der Hund, liegend, Kopf rechts. wach: Kopf hoch, Augen offen.
function hundBild(wach) {
  const { c, x } = leinwand(46, 24);
  const fell = '#b07a3a', fellD = '#8a5a28', hell = '#d8a868';
  ellipse(x, fell, 20, 16, 15, 6);
  R(x, hell, 10, 19, 20, 2);
  R(x, fellD, 4, 14, 4, 3); R(x, fellD, 1, 13, 4, 2); // Schwanz
  // Pfoten vorn
  R(x, fell, 30, 19, 10, 3); R(x, hell, 37, 19, 4, 3);
  if (wach) {
    R(x, fell, 30, 4, 11, 9);
    R(x, fell, 40, 8, 5, 5);
    R(x, hell, 40, 10, 5, 3);
    P(x, '#1a1212', 44, 8);
    P(x, '#1a1212', 37, 7);
    R(x, fellD, 30, 4, 3, 8); // Ohr
    R(x, fell, 30, 12, 8, 6);
  } else {
    R(x, fell, 30, 11, 11, 8);
    R(x, fell, 40, 15, 5, 4);
    R(x, hell, 40, 17, 5, 2);
    P(x, '#1a1212', 44, 15);
    R(x, '#1a1212', 36, 14, 2, 1);
    R(x, fellD, 31, 11, 3, 7);
  }
  R(x, '#c8323c', 28, 11, 2, 7); // Halsband
  P(x, '#e7b84a', 29, 16);
  umriss(c);
  return c;
}

// Das Kind im Schlafanzug, von vorn. Größer als ein Wichtel, kleiner als der Weihnachtsmann.
function kindBild() {
  const { c, x } = leinwand(22, 46);
  const haut = '#f2c29c';
  R(x, '#e8e0f0', 6, 42, 4, 3); R(x, '#e8e0f0', 12, 42, 4, 3);
  R(x, '#7aa0d8', 6, 29, 4, 13); R(x, '#7aa0d8', 12, 29, 4, 13);
  R(x, '#6a90c8', 10, 29, 2, 6);
  R(x, '#8ab0e8', 5, 15, 12, 15);
  R(x, '#8ab0e8', 2, 16, 3, 11); R(x, '#8ab0e8', 17, 16, 3, 11);
  R(x, haut, 2, 27, 3, 2); R(x, haut, 17, 27, 3, 2);
  R(x, '#e8e0f0', 9, 15, 4, 2);
  for (const [sx, sy] of [[7, 19], [14, 21], [8, 25], [13, 33], [7, 37]]) P(x, '#fff2b0', sx, sy);
  R(x, haut, 6, 4, 10, 11);
  R(x, '#7a4a2a', 5, 1, 12, 4); R(x, '#7a4a2a', 5, 3, 2, 8); R(x, '#7a4a2a', 15, 3, 2, 8);
  R(x, '#7a4a2a', 17, 4, 3, 7);
  P(x, '#1a1212', 9, 9); P(x, '#1a1212', 13, 9);
  P(x, '#e98a86', 8, 11); P(x, '#e98a86', 14, 11);
  R(x, '#8a3a32', 10, 12, 2, 1);
  umriss(c);
  return c;
}

// ---------- Stall (Abend) ----------

function stall() {
  const { c, x } = leinwand(W, H);
  const r = zufall(103);
  const L = LAGE3.stall;
  verlaufWeich(x, ['#262650', '#34325e', '#4a3c6a', '#6a4a70', '#94606e', '#c0806c'], 0, 104);
  sterne(x, r, 30, 44);
  // ferne Hügelkette, darauf ein Wald, der dem Hügel folgt (die Bäume stehen auf dem Hang)
  huegel(x, 104, '#9ea4c8', '#b8bede', r, 0.4);
  wald(x, (i) => 104 - huegelHoehe(i, 0.4) + 3, r, ['#56607e', '#6a7494', '#c8cee6'], 7, 11, 9);
  huegel(x, 112, '#b8bcd8', '#d4d8ee', r, 1.3);
  wald(x, (i) => 112 - huegelHoehe(i, 1.3) + 4, r, ['#3a4a5a', '#4a5c6c', '#e4e8f4'], 10, 16, 13);
  schneeboden(x, L.boden, r);
  // zwei nahe Tannen zwischen Werkstatt und Stall, auf dem Schnee
  for (const [tx, th] of [[150, 30], [172, 24], [58, 22]]) tanne(x, tx, L.boden + 2, th, ['#2a3a44', '#3a4c58', '#eef2fa'], r);
  for (let i = 0; i < W; i++) {
    const y = 150 + Math.round(Math.sin(i * 0.035) * 3);
    R(x, '#c8d0e2', i, y, 1, 12);
  }
  // Ecke des Haupthauses mit Werkstatttür
  const [hx, hy, hw, hh] = L.haus;
  R(x, '#6a3e24', hx, hy, hw, hh);
  for (let j = hy + 4; j < hy + hh; j += 7) R(x, '#5a3420', hx, j, hw, 1);
  R(x, '#e8ecf6', hx, hy - 6, hw + 4, 6);
  tuer(x, ...L.tuerWerkstatt);
  R(x, '#e8dcc0', 2, L.tuerWerkstatt[1] - 10, 42, 8);
  pixelTextMitte(x, 'WORKSHOP', 23, L.tuerWerkstatt[1] - 9, '#8a2a2a');
  // Stall
  const [sx, sy, sw, sh] = L.stall;
  R(x, '#7a3a26', sx, sy + 24, sw, sh - 24);
  for (let i = sx; i < sx + sw; i += 6) { R(x, '#6a2e1e', i, sy + 24, 1, sh - 24); R(x, '#8a4a32', i + 1, sy + 24, 1, sh - 24); }
  for (let j = 0; j < 30; j++) {
    const w = Math.round((j / 30) * (sw / 2 + 8));
    R(x, '#7a3a26', sx + sw / 2 - w, sy + j - 4, w * 2, 1);
    if (j > 2) { P(x, '#4a2216', sx + sw / 2 - w, sy + j - 4); P(x, '#4a2216', sx + sw / 2 + w - 1, sy + j - 4); }
  }
  // Schnee auf dem Dach
  for (let j = 0; j < 30; j += 1) {
    const w = Math.round((j / 30) * (sw / 2 + 8));
    P(x, '#eef2fa', sx + sw / 2 - w - 1, sy + j - 5); P(x, '#eef2fa', sx + sw / 2 + w, sy + j - 5);
    P(x, '#eef2fa', sx + sw / 2 - w - 2, sy + j - 5); P(x, '#eef2fa', sx + sw / 2 + w + 1, sy + j - 5);
  }
  R(x, '#eef2fa', sx - 10, sy + 24, sw + 20, 3);
  // Heubodenfenster mit Heu
  const [fx, fy, fw, fh] = L.fenster;
  R(x, '#3a1e12', fx - 2, fy - 2, fw + 4, fh + 4);
  R(x, '#1a0e0a', fx, fy, fw, fh);
  for (let i = 0; i < fw; i += 2) R(x, '#c8a050', fx + i, fy + fh - 4 + (i % 4 ? 1 : 0), 2, 4 - (i % 4 ? 1 : 0));
  R(x, '#5a2a1a', fx - 3, fy + fh + 2, fw + 6, 2);
  // Rahmen der Stalltür
  const [tx, ty, tw, th] = L.tuer;
  R(x, '#3a1e12', tx - 3, ty - 3, tw + 6, th + 3);
  R(x, '#e8ecf6', tx - 4, ty - 5, tw + 8, 2);
  // erloschene Laterne am Haken
  R(x, '#2a2a2a', tx + tw + 5, ty + 4, 6, 1);
  laterneBild(x, tx + tw + 4, ty + 6, false);
  // Wegweiser
  const [wx, wy] = L.weg;
  R(x, '#6a4428', wx + 8, wy + 8, 3, 30);
  R(x, '#8a5a32', 286, wy + 10, 28, 9);
  R(x, '#8a5a32', 314, wy + 12, 2, 5); P(x, '#8a5a32', 316, wy + 14);
  R(x, '#f4f8fb', 286, wy + 9, 28, 1);
  pixelTextMitte(x, 'ROCKS', 300, wy + 12, '#f4efe6');
  return c;
}

function stalltuer(x, offen) {
  const [tx, ty, tw, th] = LAGE3.stall.tuer;
  if (offen) {
    R(x, '#120a08', tx, ty, tw, th);
    raster(x, '#1e120c', tx, ty, tw, th);
    // Flügel nach außen geklappt
    R(x, '#8a4a32', tx - 12, ty + 2, 10, th - 2);
    R(x, '#6a2e1e', tx - 12, ty + 2, 1, th - 2);
    R(x, '#8a4a32', tx + tw + 2, ty + 2, 10, th - 2);
    R(x, '#6a2e1e', tx + tw + 11, ty + 2, 1, th - 2);
    for (let i = 0; i < tw; i += 3) R(x, '#3a2a14', tx + i, ty + th - 3, 2, 3);
    return;
  }
  R(x, '#8a4a32', tx, ty, tw, th);
  for (let i = tx + 4; i < tx + tw; i += 5) R(x, '#6a2e1e', i, ty, 1, th);
  R(x, '#5a2a1a', tx + tw / 2 - 1, ty, 2, th);
  linie(x, '#5a2a1a', tx + 2, ty + th - 3, tx + tw / 2 - 2, ty + 3);
  linie(x, '#5a2a1a', tx + tw / 2 + 2, ty + 3, tx + tw - 3, ty + th - 3);
  R(x, '#e8ecf6', tx, ty + th - 2, tw, 2);
  R(x, '#cfe6f4', tx + 2, ty + th - 6, 4, 4); R(x, '#cfe6f4', tx + tw - 8, ty + th - 5, 5, 3);
}

// ---------- Felsen (Abend, Nordlicht) ----------

// Felsfarben: hell = vom Nordlicht beschienene Westseite, mittel, dunkel = Schattenseite (Norden).
const FELS = { hell: '#8e8ea6', mittel: '#6c6c86', dunkel: '#4a4a66', tief: '#363650', riss: '#2c2c44', kante: '#22223a' };

// Ein Felsbrocken als Profil aus Eckpunkten [dx, dy] (dy von oben). Flächen, die nach links
// steigen, sind hell; fallende sind dunkel. Unter jeder Spitze verläuft ein Grat nach unten.
function fels(x, X, Y, w, h, profil, r) {
  const unten = Y + h;
  const hoehe = (i) => {
    for (let k = 0; k < profil.length - 1; k++) {
      const [a, ay] = profil[k], [b, by] = profil[k + 1];
      if (i >= a && i <= b) return { y: Y + ay + (by - ay) * ((i - a) / Math.max(1, b - a)), steigt: by < ay, k };
    }
    return { y: unten, steigt: false, k: 0 };
  };
  // blauer Schatten auf dem Schnee, nach rechts gezogen
  for (let j = 0; j < 4; j++) R(x, j < 2 ? '#aab2cc' : '#bcc4dc', X + 4 + j * 3, unten - 2 + j, w + 6 - j * 5, 1);
  for (let i = 0; i < w; i++) {
    const { y, steigt } = hoehe(i);
    const top = Math.round(y);
    R(x, steigt ? FELS.hell : FELS.mittel, X + i, top, 1, unten - top);
    // rechtes Drittel liegt im Schatten
    const schatten = i > w * 0.62 ? Math.round((i - w * 0.62) * 1.4) : 0;
    if (schatten > 0) { const o = top + Math.max(0, 6 - schatten); R(x, FELS.dunkel, X + i, o, 1, unten - o); }
    // nach unten dunkler (Bodenschatten), gerastert statt Streifen
    for (let j = 1; j <= 7; j++) if (j <= 3 || (i + j) % 2 === 0) P(x, j <= 3 ? FELS.tief : FELS.dunkel, X + i, unten - j);
    P(x, FELS.kante, X + i, top - 1);
  }
  // Grate: von jeder Spitze schräg nach unten, links Licht, rechts Schatten
  for (let k = 1; k < profil.length - 1; k++) {
    const [px, py] = profil[k];
    if (!(profil[k - 1][1] > py && profil[k + 1][1] > py)) continue;
    let gx = px, gy = py + 2;
    while (gy < h - 4) {
      P(x, FELS.riss, X + gx, Y + gy);
      R(x, FELS.mittel, X + gx + 1, Y + gy, 3, 1);
      gy += 1; if (gy % 3 === 0) gx += 1;
    }
  }
  // Schichtrisse
  for (let k = 0; k < Math.round(w / 14); k++) {
    const sx = X + 4 + Math.floor(r() * (w - 14)), sy = Y + Math.floor(h * 0.35 + r() * h * 0.5);
    if (hoehe(sx - X).y > sy - 3) continue;
    const l = 4 + Math.floor(r() * 8);
    for (let i = 0; i < l; i++) if (hoehe(sx - X + i).y < sy - 2) P(x, FELS.riss, sx + i, sy + (i > l / 2 ? 1 : 0));
    for (let i = 1; i < l - 1; i++) if (hoehe(sx - X + i).y < sy - 2) P(x, FELS.hell, sx + i, sy - 1);
  }
  // Körnung
  for (let k = 0; k < w * h / 30; k++) {
    const i = Math.floor(r() * w), j = Math.floor(r() * h);
    if (hoehe(i).y + 4 < Y + j && j < h - 3) P(x, r() < 0.5 ? FELS.tief : FELS.hell, X + i, Y + j);
  }
  // Schneemütze auf flachen Stellen und Spitzen, mit Tropfen
  for (let i = 0; i < w; i++) {
    const a = hoehe(Math.max(0, i - 1)).y, b = hoehe(Math.min(w - 1, i + 1)).y;
    const steil = Math.abs(b - a);
    const dick = steil < 1.2 ? 3 : steil < 2.4 ? 2 : 1;
    const top = Math.round(hoehe(i).y);
    R(x, '#eef2fa', X + i, top - 1, 1, dick);
    if (i > w * 0.6) P(x, '#c8d0ea', X + i, top + dick - 2);
    else P(x, '#ffffff', X + i, top - 1);
    if (dick === 3 && (i * 7 + X) % 9 === 0) R(x, '#dfe6f6', X + i, top + 2, 1, 2 + (i % 2));
  }
  // Fuß steckt im Schnee: kleine Wehen
  for (let i = -2; i < w + 2; i++) {
    const sh = 1 + Math.round(Math.abs(Math.sin(i * 0.19 + X)) * 2 + Math.sin(i * 0.05) * 1.2);
    R(x, '#d4dcec', X + i, unten - sh, 1, sh + 1);
    P(x, '#eef2fa', X + i, unten - sh);
  }
  // Steinchen am Fuß
  for (let k = 0; k < 3; k++) {
    const sx = X + 4 + Math.floor(r() * (w - 8));
    R(x, FELS.mittel, sx, unten - 1, 4, 2); P(x, FELS.hell, sx, unten - 1); R(x, '#eef2fa', sx + 1, unten - 2, 2, 1);
  }
}

// Ein Moospolster: rundliche Büschel in drei Grüntönen, mit Lichtpunkten und hängenden Fäden.
function moos(x, X, Y, w, h, farben, r) {
  const [dunkel, mittel, hell] = farben;
  const buesche = Math.max(3, Math.round(w * h / 28));
  for (let k = 0; k < buesche; k++) {
    const cx = X + 2 + Math.floor(r() * (w - 4)), cy = Y + 2 + Math.floor(r() * (h - 5));
    const rr = 2 + Math.floor(r() * 2);
    ellipse(x, dunkel, cx, cy + 1, rr + 1, rr);
    ellipse(x, mittel, cx, cy, rr, rr - 1);
    P(x, hell, cx - 1, cy - rr + 1); P(x, hell, cx, cy - rr + 1);
  }
  for (let i = X + 2; i < X + w - 2; i += 3) {
    const l = 1 + ((i * 5) % 4);
    R(x, dunkel, i, Y + h - 3, 1, l);
  }
  for (let k = 0; k < w / 2; k++) P(x, hell, X + 1 + Math.floor(r() * (w - 2)), Y + 1 + Math.floor(r() * (h - 4)));
}

// Wo das Nordmoos abgezupft wurde: nackter Stein mit ein paar Resten.
function moosWeg(x) {
  const [mx, my, mw, mh] = LAGE3.felsen.moosNord;
  R(x, FELS.dunkel, mx + 2, my + 2, mw - 4, mh - 5);
  R(x, FELS.tief, mx + 3, my + 3, mw - 6, 1);
  for (let i = mx + 2; i < mx + mw - 2; i += 4) R(x, '#2e5a2e', i, my + mh - 4, 2, 2);
}

function wegweiser(x, X, Y, text) {
  R(x, '#3a2416', X + 3, Y, 2, 26);
  R(x, '#5a3a22', X - 2, Y + 2, 26, 8);
  R(x, '#6e4a2e', X - 2, Y + 2, 26, 1);
  for (let j = 0; j < 4; j++) R(x, '#5a3a22', X - 3 - j, Y + 4 + j - (j > 1 ? (j - 1) * 2 : 0), 1, 8 - j * 2 > 0 ? 8 - j * 2 : 1);
  R(x, '#eef2fa', X - 2, Y + 1, 26, 1);
  pixelTextMitte(x, text, X + 11, Y + 4, '#f0e2c0');
}

function felsen() {
  const { c, x } = leinwand(W, H);
  const r = zufall(113);
  const L = LAGE3.felsen;
  verlauf(x, ['#10143a', '#161c46', '#1e2652', '#28305e', '#34386a', '#443e70'], 0, 104);
  sterne(x, r, 70, 90);
  const [stx, sty] = L.stern;
  R(x, '#fff6d0', stx - 1, sty, 3, 1); R(x, '#fff6d0', stx, sty - 1, 1, 3); P(x, '#ffffff', stx, sty);
  // ferne Bergkette
  for (let i = 0; i < W; i++) {
    const z = (i * 0.017 + 0.3) % 1, zahn = 1 - Math.abs(z - 0.5) * 2;           // Dreieckswelle
    const z2 = (i * 0.043 + 0.7) % 1, zahn2 = 1 - Math.abs(z2 - 0.5) * 2;
    const h = 10 + Math.round(zahn * 18 + zahn2 * 4);
    R(x, '#2c3060', i, 100 - h, 1, h);
    if (z > 0.5) R(x, '#24285a', i, 100 - h + 1, 1, h);
    if (h > 20) R(x, '#7a80b4', i, 100 - h, 1, Math.min(3, h - 20));
  }
  huegel(x, 108, '#a8b0d0', '#c4cce8', r, 2.1);
  tannen(x, 104, '#2a3a4a', r, 10);
  tannen(x, 110, '#33465a', r, 17);
  schneeboden(x, L.boden, r, ['#d4dcec', '#c0c8de', '#eef2fa']);
  // Schneewehen
  for (let k = 0; k < 7; k++) {
    const wx = Math.floor(r() * W), wy = 146 + Math.floor(r() * 26);
    R(x, '#eef2fa', wx, wy, 14 + Math.floor(r() * 12), 1);
    R(x, '#b8c0d8', wx + 2, wy + 1, 10 + Math.floor(r() * 8), 1);
  }
  // Felsen mit eigenem Profil (Breite, Höhe wie in LAGE3)
  fels(x, ...L.a, [[0, 40], [6, 22], [16, 12], [24, 6], [32, 10], [40, 4], [52, 14], [62, 20], [74, 40]], r);
  fels(x, ...L.b, [[0, 70], [8, 40], [20, 26], [30, 14], [40, 2], [50, 12], [58, 8], [70, 22], [80, 16], [92, 36], [104, 70]], r);
  fels(x, ...L.c, [[0, 50], [8, 28], [20, 16], [34, 6], [48, 12], [62, 4], [76, 16], [86, 30], [90, 50]], r);
  moos(x, ...L.moosSued, ['#5a8a2a', '#8ab84a', '#c8e07a'], r);
  moos(x, ...L.moosOst, ['#3e6e2a', '#5e9a3a', '#9ac85a'], r);
  moos(x, ...L.moosNord, ['#1e4a24', '#2e6a2e', '#4e9a46'], r);
  // Wegweiser zurück zum Stall
  wegweiser(x, 2, 116, 'STABLE');
  // trockene Zweige, die aus dem Schnee ragen
  for (const [zx, zy] of [[200, 150], [116, 168], [256, 160]]) {
    linie(x, '#4a3a3a', zx, zy, zx - 3, zy - 8); linie(x, '#4a3a3a', zx, zy, zx + 3, zy - 6); linie(x, '#4a3a3a', zx - 2, zy - 5, zx - 5, zy - 7);
    R(x, '#eef2fa', zx - 3, zy, 7, 1);
  }
  // Spuren im Schnee
  for (let i = 10; i < 300; i += 14) { R(x, '#b0b8d0', i, 158 + (i % 3), 3, 2); R(x, '#b0b8d0', i + 6, 162 + (i % 2), 3, 2); }
  return c;
}

// ---------- Flug ----------

function flugHimmel() {
  const { c, x } = leinwand(W, H);
  const r = zufall(127);
  verlauf(x, ['#080a24', '#0c1030', '#12183c', '#1a2248', '#222a54'], 0, H);
  sterne(x, r, 120, 150);
  return c;
}

// Höhe des verschneiten Bodens unter dem Flug an einer Weltstelle wx.
function flugHoehe(wx) { return 22 + Math.round(Math.sin(wx * 0.02) * 6 + Math.sin(wx * 0.07) * 2); }

function flugBoden(x, t) {
  // Der Nordpol zieht unten vorbei: Hügel, Häuser mit Licht. Die Häuser stehen auf dem Hang:
  // Ihr Fuß sitzt dort, wo der Boden unter ihrer Mitte ist, und sie stecken unten im Schnee.
  const off = (t * 40) % 640;
  for (let i = 0; i < W; i++) {
    const h = flugHoehe(i + off);
    R(x, '#c8d0e8', i, H - h, 1, h);
    P(x, '#e4e8f6', i, H - h);
  }
  for (let k = 0; k < 8; k++) {
    const hx = ((k * 83 - off) % 640 + 640) % 640;
    if (hx > W + 8) continue;
    const breit = 12 + (k % 2) * 4, hoch = 7 + (k % 3);
    const mitteX = hx + breit / 2;
    const fuss = H - Math.min(flugHoehe(hx + off), flugHoehe(hx + breit + off), flugHoehe(mitteX + off)) + 2;
    const oben = fuss - hoch;
    R(x, k % 2 ? '#4a3434' : '#3a2a2a', hx, oben, breit, hoch);
    // Giebeldach: unten breit (Traufe), oben spitz, Schnee obendrauf
    const giebel = Math.ceil(breit / 2) + 1;
    for (let j = 0; j < giebel; j++) {
      const w = breit + 2 - j * 2;
      if (w <= 0) break;
      R(x, '#5a2a22', hx - 1 + j, oben - 1 - j, w, 1);
      P(x, '#eef2fa', hx - 1 + j, oben - 1 - j); P(x, '#eef2fa', hx + j + w - 2, oben - 1 - j);
    }
    R(x, '#eef2fa', hx - 1, oben - 1, breit + 2, 1);
    // Schornstein und warmes Licht in den Fenstern
    R(x, '#4a2a22', hx + breit - 4, oben - giebel + 1, 2, 3);
    P(x, '#ffe08a', hx + 3, oben + 3); P(x, '#ffe08a', hx + breit - 4, oben + 3);
    P(x, '#fff0b0', hx + 3, oben + 2);
    // Schnee häuft sich an der Hauswand
    R(x, '#e4e8f6', hx - 1, fuss - 1, breit + 2, 1);
  }
}

// ---------- Dach (Nacht) ----------

function dach() {
  const { c, x } = leinwand(W, H);
  const r = zufall(131);
  const L = LAGE3.dach;
  verlauf(x, ['#0a0c28', '#0e1232', '#141a3c', '#1a2246', '#222a50'], 0, 120);
  sterne(x, r, 80, 100);
  kreis(x, '#f4efd8', 44, 26, 9);
  kreis(x, '#dcd6bc', 47, 24, 2); kreis(x, '#dcd6bc', 41, 29, 1);
  // ferne Dächer der Stadt
  for (let k = 0; k < 14; k++) {
    const bx = k * 24 - 6 + Math.floor(r() * 8), bh = 20 + Math.floor(r() * 22), bw = 18 + Math.floor(r() * 10);
    R(x, '#1e2038', bx, 116 - bh, bw, bh + 10);
    for (let j = 0; j < 6; j++) R(x, '#262844', bx - 2 + j, 116 - bh - 6 + j, bw + 4 - j * 2, 1);
    R(x, '#dce2f0', bx - 2, 116 - bh - 7, bw + 4, 1);
    if (r() < 0.7) R(x, '#e8c06a', bx + 4, 116 - bh + 6, 3, 3);
    if (r() < 0.5) R(x, '#e8c06a', bx + bw - 7, 116 - bh + 12, 3, 3);
  }
  // Das Dach, auf dem wir stehen
  for (let j = 118; j < H; j++) {
    R(x, (j - 118) % 6 < 5 ? '#6a2a26' : '#4a1c1a', 0, j, W, 1);
  }
  for (let j = 118; j < H; j += 6) for (let i = (j % 12 ? 0 : 7); i < W; i += 14) R(x, '#4a1c1a', i, j, 1, 5);
  R(x, '#eef2fa', 0, 116, W, 4);
  for (let i = 0; i < W; i += 5) R(x, '#eef2fa', i, 120, 3, 1 + (i % 3));
  for (let k = 0; k < 40; k++) R(x, '#dfe4f0', Math.floor(r() * W), 124 + Math.floor(r() * 50), 4, 1);
  // Kamin
  const [kx, ky, kw, kh] = L.kamin;
  R(x, '#7a3a2a', kx, ky, kw, kh);
  for (let j = ky + 4; j < ky + kh; j += 5) for (let i = kx + ((j / 5) % 2) * 4; i < kx + kw; i += 8) { R(x, '#8a4a34', i, j, 7, 4); }
  R(x, '#5a2a1e', kx - 3, ky - 4, kw + 6, 5);
  R(x, '#eef2fa', kx - 3, ky - 6, kw + 6, 2);
  R(x, '#120a08', kx + 3, ky - 4, kw - 6, 2);
  return c;
}

// ---------- Wohnzimmer (Nacht) ----------

function wohnzimmer() {
  const { c, x } = leinwand(W, H);
  const r = zufall(149);
  const L = LAGE3.wohnzimmer;
  R(x, '#1a1a2a', 0, 0, W, 12);
  R(x, '#2a3446', 0, 12, W, L.boden - 12);
  for (let i = 0; i < W; i += 12) R(x, '#263040', i, 12, 5, L.boden - 12);
  for (let i = 6; i < W; i += 24) for (let j = 22; j < L.boden - 10; j += 18) { P(x, '#4a5468', i, j); P(x, '#4a5468', i + 1, j + 1); P(x, '#4a5468', i - 1, j + 1); }
  R(x, '#1e2432', 0, L.boden - 8, W, 8);
  R(x, '#3a4458', 0, L.boden - 8, W, 1);
  dielen(x, L.boden, r, ['#2a1a12', '#3e2818', '#46301e', '#563a26']);
  // Teppich
  R(x, '#4a1e2a', 92, 152, 140, 24);
  R(x, '#5a2a36', 95, 154, 134, 20);
  for (let i = 98; i < 228; i += 6) P(x, '#a8843a', i, 156);
  // Kamin
  const [kx, ky, kw, kh] = L.kamin;
  R(x, '#6a6070', kx, ky, kw, kh);
  for (let j = ky + 4; j < ky + kh; j += 6) for (let i = kx + 2 + ((j / 6) % 2) * 6; i < kx + kw - 2; i += 12) R(x, '#7a7080', i, j, 11, 5);
  R(x, '#4a4050', kx - 4, ky - 4, kw + 8, 6);
  R(x, '#5a5060', kx - 4, ky - 4, kw + 8, 1);
  R(x, '#0c0808', kx + 14, ky + 30, kw - 28, kh - 30);
  ellipse(x, '#0c0808', kx + kw / 2, ky + 30, (kw - 28) / 2, 6);
  // Kerzen auf dem Sims
  for (const cx of [kx + 8, kx + kw - 12]) { R(x, '#e8e0d0', cx, ky - 12, 3, 8); P(x, '#ffe08a', cx + 1, ky - 14); }
  // Tischchen für die Spieluhr
  const [tx, ty, tw, th] = L.tischchen;
  R(x, '#5a3a24', tx, ty, tw, 3);
  R(x, '#6e4a2e', tx, ty, tw, 1);
  R(x, '#4a2e1c', tx + 3, ty + 3, 2, th - 3); R(x, '#4a2e1c', tx + tw - 5, ty + 3, 2, th - 3);
  // Küchentür, einen Spalt offen
  const [ux, uy, uw, uh] = L.kuechentuer;
  R(x, '#141018', ux - 2, uy - 2, uw + 4, uh + 2);
  R(x, '#0c0a10', ux, uy, uw, uh);
  R(x, '#4a3424', ux + uw - 8, uy, 8, uh);
  R(x, '#3a2618', ux + uw - 8, uy, 1, uh);
  // Treppe nach oben
  const [sx, sy, sw, sh] = L.treppe;
  for (let k = 0; k < 9; k++) {
    const ty2 = sy + sh - (k + 1) * 11;
    R(x, '#3a2618', sx + k * 5, ty2, sw - k * 5, 11);
    R(x, '#5a3a24', sx + k * 5, ty2, sw - k * 5, 2);
  }
  linie(x, '#6e4a2e', sx - 2, sy + sh - 22, sx + 46, sy + 2);
  for (let k = 0; k < 9; k++) R(x, '#5a3a24', sx + k * 5, sy + sh - 22 - k * 11 + Math.floor(k * 0.6), 1, 14);
  // Tür oben mit Lichtspalt
  R(x, '#1a1418', sx + 34, sy - 12, 18, 24);
  R(x, '#ffe0a0', sx + 50, sy - 12, 1, 24);
  // Baum
  const [bx, by, bw, bh] = L.baum;
  const mitte = bx + bw / 2;
  R(x, '#4a2a18', mitte - 3, by + bh - 10, 6, 10);
  R(x, '#8a2a2a', mitte - 8, by + bh - 4, 16, 4);
  for (let j = 0; j < bh - 12; j++) {
    const stufe = (j % 24) / 24;
    const w = Math.round((3 + (j / (bh - 12)) * (bw / 2 - 3)) * (0.6 + stufe * 0.4));
    R(x, '#1e4a34', mitte - w, by + j, w * 2, 1);
    R(x, '#2a5a40', mitte - w, by + j, Math.max(1, Math.round(w * 0.5)), 1);
  }
  R(x, '#e7b84a', mitte - 1, by - 5, 3, 5); R(x, '#e7b84a', mitte - 3, by - 3, 7, 1);
  // Balkontür mit Eisblumen
  const [dx, dy, dw, dh] = L.balkontuer;
  R(x, '#141018', dx - 3, dy - 3, dw + 6, dh + 3);
  R(x, '#e8e0d0', dx - 2, dy - 2, dw + 4, dh + 2);
  return c;
}

function balkontuerBild(x, offen, t) {
  const [dx, dy, dw, dh] = LAGE3.wohnzimmer.balkontuer;
  const r = zufall(157);
  for (const [fx, fw] of [[dx, dw / 2 - 1], [dx + dw / 2 + 1, dw / 2 - 1]]) {
    R(x, '#1a2a4a', fx, dy, fw, dh);
    for (let j = 0; j < dh; j += 1) if (j % 7 === 0) R(x, '#22345a', fx, dy + j, fw, 1);
    P(x, '#f4efd8', fx + 6, dy + 10);
    if (!offen) {
      for (let k = 0; k < fw * dh * 0.35; k++) P(x, r() < 0.5 ? '#cfe6f4' : '#a8c8e4', fx + Math.floor(r() * fw), dy + Math.floor(r() * dh));
      R(x, '#e6f4fc', fx, dy + dh - 6, fw, 6);
    }
    R(x, '#e8e0d0', fx + Math.floor(fw / 2), dy, 1, dh);
    R(x, '#e8e0d0', fx, dy + Math.floor(dh / 2), fw, 1);
  }
  R(x, '#c8b080', dx + dw / 2 - 3, dy + dh / 2 - 2, 2, 4);
  if (offen) {
    x.save(); x.globalAlpha = 0.3 + Math.sin(t * 2) * 0.05;
    R(x, '#0c1428', dx + dw / 2 - 1, dy, 4, dh);
    x.restore();
  }
}

function vorhangBild(x, beule) {
  const [vx, vy, vw, vh] = LAGE3.wohnzimmer.vorhang;
  R(x, '#3a2a18', vx - 4, vy - 4, vw + 50, 3);
  for (let i = 0; i < vw; i++) {
    const b = beule ? Math.round(Math.max(0, 1 - Math.abs(i - vw / 2) / (vw / 2)) * 3) : 0;
    R(x, i % 4 < 2 ? '#7a1e2a' : '#5a1420', vx + i - (i < vw / 2 ? b : -b) * 0, vy, 1, vh);
  }
  if (beule) {
    R(x, '#5a1420', vx - 2, vy + vh - 40, 2, 40);
    R(x, '#5a1420', vx + vw, vy + vh - 40, 2, 40);
  }
  R(x, '#a8843a', vx, vy + 40, vw, 2);
}

function baumLichter(x, t) {
  const [bx, by, bw, bh] = LAGE3.wohnzimmer.baum;
  const mitte = bx + bw / 2;
  const farben = ['#ffe08a', '#ff8a7e', '#8ad0ff', '#a6e88e'];
  for (let k = 0; k < 22; k++) {
    const j = 8 + ((k * 37) % (bh - 24));
    const w = Math.round(3 + (j / (bh - 12)) * (bw / 2 - 3));
    const dx = Math.round(Math.sin(k * 2.3) * (w - 2));
    const an = Math.sin(t * 2 + k * 1.7) > -0.4;
    P(x, an ? farben[k % 4] : '#2a3a30', mitte + dx, by + j);
  }
  x.save(); x.globalAlpha = 0.06;
  ellipse(x, '#ffe08a', mitte, by + bh / 2 + 10, 40, 60);
  x.restore();
}

function geschenkBild(x, X, Y, neu) {
  R(x, neu ? '#3d6db5' : '#c8323c', X, Y + 2, 20, 10);
  R(x, neu ? '#5a8ad0' : '#e04a4a', X, Y + 2, 20, 1);
  R(x, '#e7b84a', X + 9, Y + 2, 2, 10);
  R(x, '#e7b84a', X, Y + 6, 20, 1);
  R(x, '#e7b84a', X + 6, Y, 3, 2); R(x, '#e7b84a', X + 11, Y, 3, 2);
  R(x, '#f4efe6', X + 15, Y + 8, 5, 4);
  if (neu) { P(x, '#d8d0c0', X + 3, Y + 4); P(x, '#d8d0c0', X + 14, Y + 9); P(x, '#d8d0c0', X + 5, Y + 10); }
}

function sackBild(x, X, Y) {
  ellipse(x, '#8a6a3a', X, Y - 7, 11, 8);
  R(x, '#6a4a28', X - 4, Y - 16, 8, 3);
  R(x, '#e7b84a', X - 2, Y - 18, 4, 2);
  R(x, '#c8323c', X + 4, Y - 13, 4, 3); R(x, '#3d6db5', X - 7, Y - 12, 3, 3);
  R(x, '#6a4a28', X - 10, Y - 1, 20, 1);
}

function spieluhrBild(x, X, Y, laeuft, t) {
  R(x, '#b85f82', X, Y + 2, 14, 8);
  R(x, '#e58fb0', X, Y + 2, 14, 2);
  R(x, '#e7b84a', X + 2, Y + 5, 10, 1);
  R(x, '#1a1212', X + 10, Y + 6, 2, 2);
  if (laeuft) {
    R(x, '#e58fb0', X + 1, Y - 6, 12, 2);
    const d = Math.floor(t * 4) % 2;
    R(x, '#f4efe6', X + 6, Y - 3 + d, 2, 4);
    P(x, '#e58fb0', X + 5 + d * 3, Y - 2);
    for (let k = 0; k < 3; k++) {
      const p = ((t * 0.5 + k / 3) % 1);
      x.save(); x.globalAlpha = 1 - p;
      const nx = X + 12 + Math.round(p * 10 + Math.sin(p * 6 + k) * 2), ny = Y - 4 - Math.round(p * 18);
      R(x, '#ffe08a', nx, ny, 2, 2); R(x, '#ffe08a', nx + 1, ny - 3, 1, 3);
      x.restore();
    }
    R(x, '#c9962a', X + 12, Y + 5, 3, 1); R(x, '#c9962a', X + 14, Y + 5, 1, 3);
  } else {
    R(x, '#e58fb0', X, Y, 14, 2);
  }
}

function kaminFeuer(x, t, stark) {
  const [kx, ky, kw, kh] = LAGE3.wohnzimmer.kamin;
  const bx = kx + 16, by = ky + kh - 2, bw = kw - 32;
  for (let i = 0; i < bw; i++) {
    if (stark) {
      const h = 10 + Math.round(Math.sin(t * 8 + i * 1.3) * 4 + Math.sin(t * 5 + i) * 2);
      R(x, '#c8501e', bx + i, by - h, 1, h);
      R(x, '#f0a030', bx + i, by - Math.round(h * 0.6), 1, Math.round(h * 0.6));
      if (i % 3 === 0) R(x, '#ffe08a', bx + i, by - Math.round(h * 0.3), 1, Math.round(h * 0.3));
    } else {
      const z = Math.sin(t * 1.5 + i * 1.9);
      R(x, z > 0.6 ? '#a8401a' : '#5a2014', bx + i, by - 2, 1, 2);
    }
  }
  if (stark) {
    R(x, '#6a4428', bx + 4, by - 3, bw - 8, 3);
    x.save(); x.globalAlpha = 0.12 + Math.sin(t * 6) * 0.03;
    ellipse(x, '#ff9040', kx + kw / 2, ky + kh + 14, 60, 20);
    x.restore();
  }
}

// ---------- Küche (dunkel) ----------

function schrankTuer(x, X, Y, w, h, farben = ['#4e6a6a', '#5e7c7a', '#3a5252']) {
  R(x, farben[2], X, Y, w, h);
  R(x, farben[0], X + 1, Y + 1, w - 2, h - 2);
  R(x, farben[1], X + 3, Y + 3, w - 6, h - 6);
  R(x, farben[0], X + 4, Y + 4, w - 8, h - 8);
  R(x, '#c8b070', X + w - 4, Y + Math.floor(h / 2) - 2, 1, 4);
}

function kueche() {
  const { c, x } = leinwand(W, H);
  const r = zufall(163);
  const L = LAGE3.kueche;
  // Decke und Wand: oben Putz, unten Fliesenspiegel
  R(x, '#1a1a24', 0, 0, W, 12);
  R(x, '#2a2226', 0, 12, W, 3);
  R(x, '#4a5450', 0, 15, W, 50);
  for (let k = 0; k < 220; k++) P(x, r() < 0.5 ? '#525e58' : '#424c48', Math.floor(r() * W), 15 + Math.floor(r() * 50));
  R(x, '#3a4442', 0, 64, W, 2);
  R(x, '#c8d4d0', 0, 66, W, L.boden - 66);
  for (let j = 66; j < L.boden; j += 6) {
    R(x, '#a8b6b2', 0, j, W, 1);
    for (let i = (j / 6) % 2 ? 0 : 3; i < W; i += 6) R(x, '#a8b6b2', i, j, 1, 6);
  }
  // Fliesen mit blauem Muster in einer Reihe
  for (let i = 3; i < W; i += 12) { R(x, '#5a7ab0', i + 1, 79, 3, 3); P(x, '#8aaad8', i + 2, 80); }
  // Tür zum Wohnzimmer, angelehnt, warmer Spalt
  const [tx, ty, tw, th] = L.tuer;
  R(x, '#2a1a12', tx, ty - 3, tw + 3, th + 3);
  R(x, '#e0a050', tx + tw - 5, ty, 2, th);
  R(x, '#6a4428', tx, ty, tw - 5, th);
  R(x, '#7e5432', tx + 3, ty + 4, tw - 11, 30); R(x, '#5a3820', tx + 4, ty + 5, tw - 13, 28);
  R(x, '#7e5432', tx + 3, ty + 40, tw - 11, 38); R(x, '#5a3820', tx + 4, ty + 41, tw - 13, 36);
  kreis(x, '#c9962a', tx + tw - 9, ty + 46, 1);
  // Oberschränke links über dem Herd
  R(x, '#2a3434', 34, 16, 58, 32);
  schrankTuer(x, 36, 17, 27, 29); schrankTuer(x, 63, 17, 27, 29);
  R(x, '#6a7a78', 34, 47, 58, 2);
  // Dunstabzug
  R(x, '#7a8286', 46, 49, 34, 5); R(x, '#9aa2a6', 46, 49, 34, 1); R(x, '#3a3e44', 50, 53, 26, 1);
  // Herd mit Backofen
  const [hx, hy, hw, hh] = L.herd;
  R(x, '#1e1e26', hx - 1, hy - 1, hw + 2, hh + 1);
  R(x, '#e8e8e0', hx, hy, hw, hh);
  R(x, '#ffffff', hx, hy, hw, 1);
  R(x, '#2a2a32', hx, hy, hw, 6);
  for (let k = 0; k < 4; k++) { ellipse(x, '#4a4a54', hx + 7 + k * 11, hy + 3, 3, 1); P(x, '#7a7a84', hx + 6 + k * 11, hy + 2); }
  for (let k = 0; k < 5; k++) { R(x, '#3a3a42', hx + 6 + k * 8, hy + 9, 3, 3); P(x, '#8a8a92', hx + 7 + k * 8, hy + 9); }
  R(x, '#9a9a98', hx + 4, hy + 15, hw - 8, 2);
  R(x, '#3a3a44', hx + 5, hy + 19, hw - 10, hh - 28);
  R(x, '#14141a', hx + 8, hy + 22, hw - 16, hh - 34);
  R(x, '#5a3a24', hx + 11, hy + 34, hw - 22, 2); for (let k = 0; k < 4; k++) R(x, '#c8904a', hx + 13 + k * 6, hy + 31, 4, 3);
  R(x, '#6a6a72', hx + 9, hy + 23, hw - 18, 1);
  R(x, '#c8c8c0', hx, hy + hh - 6, hw, 6); R(x, '#a8a8a0', hx, hy + hh - 6, hw, 1);
  // Topf und Kessel auf dem Herd
  R(x, '#8a4a3a', hx + 5, hy - 7, 14, 7); R(x, '#a85a46', hx + 5, hy - 7, 14, 1); R(x, '#2a1a1a', hx + 3, hy - 6, 2, 1); R(x, '#2a1a1a', hx + 19, hy - 6, 2, 1);
  ellipse(x, '#b8bcc4', hx + 33, hy - 5, 6, 4); R(x, '#d8dce4', hx + 30, hy - 8, 3, 1); R(x, '#6a6e76', hx + 31, hy - 10, 4, 2); linie(x, '#6a6e76', hx + 39, hy - 6, hx + 42, hy - 9);
  // Unterschränke mit Arbeitsplatte und Spüle unter dem Fenster
  const ux = hx + hw, ub = L.kuehlschrank[0];
  R(x, '#2a3434', ux, 92, ub - ux, L.boden - 92);
  for (let i = ux + 1; i + 18 <= ub; i += 19) schrankTuer(x, i, 96, 18, L.boden - 100);
  R(x, '#1e2626', ux, L.boden - 4, ub - ux, 4);
  R(x, '#8a6a4a', ux - 2, 89, ub - ux + 2, 4); R(x, '#a8845a', ux - 2, 89, ub - ux + 2, 1); R(x, '#5a4430', ux - 2, 92, ub - ux + 2, 1);
  const [fx, fy, fw, fh] = L.fenster;
  R(x, '#9aa6ae', fx + 6, 89, fw - 12, 2); R(x, '#4a5258', fx + 8, 89, fw - 16, 1);
  R(x, '#b8c0c8', fx + fw / 2 - 1, 80, 2, 9); R(x, '#b8c0c8', fx + fw / 2 - 1, 80, 7, 2);
  // Dinge auf der Arbeitsplatte: Schneidebrett, Nudelholz, Ausstecher, Mehltüte, Gläser
  R(x, '#b8905a', 140, 85, 20, 4); R(x, '#d0a870', 140, 85, 20, 1);
  R(x, '#c89a62', 144, 83, 12, 2); R(x, '#8a6a42', 142, 83, 2, 2); R(x, '#8a6a42', 156, 83, 2, 2);
  R(x, '#e8e0d0', 168, 77, 9, 12); R(x, '#c8bca8', 168, 77, 9, 2); R(x, '#5a7ab0', 170, 82, 5, 3);
  for (let k = 0; k < 3; k++) {
    const gx = 190 + k * 14;
    R(x, '#a8c0c8', gx, 79 - k * 2, 9, 10 + k * 2); R(x, '#d0e0e8', gx + 1, 80 - k * 2, 1, 8 + k * 2);
    R(x, ['#c84a3a', '#e8c06a', '#7a4a2a'][k], gx + 1, 84 - k, 7, 5 + k);
    R(x, '#c84a3a', gx - 1, 77 - k * 2, 11, 2);
  }
  // Fenster mit Mond, Vorhängen und Fensterbank
  R(x, '#2a2020', fx - 3, fy - 3, fw + 6, fh + 6);
  verlauf2(x, fx, fy, fw, fh, ['#0e1430', '#141c3a', '#1c264a']);
  for (let k = 0; k < 12; k++) P(x, '#c8d0f0', fx + Math.floor(r() * fw), fy + Math.floor(r() * fh * 0.6));
  kreis(x, '#f4efd8', fx + 28, fy + 10, 5); kreis(x, '#dcd6bc', fx + 30, fy + 9, 1);
  // Dach gegenüber mit Schnee
  for (let i = 0; i < fw; i++) { const dy = fh - 10 + Math.abs(i - 14) / 3; R(x, '#2a2234', fx + i, fy + dy, 1, fh - dy); P(x, '#dce4f4', fx + i, fy + dy); }
  R(x, '#e8c06a', fx + 8, fy + fh - 4, 2, 2);
  R(x, '#2a2020', fx + fw / 2 - 1, fy, 2, fh); R(x, '#2a2020', fx, fy + fh / 2 - 1, fw, 2);
  R(x, '#eef2fa', fx + 1, fy + fh - 2, fw - 2, 2);
  R(x, '#6a5a4a', fx - 5, fy + fh + 3, fw + 10, 3); R(x, '#8a7a62', fx - 5, fy + fh + 3, fw + 10, 1);
  for (const [vx, d] of [[fx - 7, 1], [fx + fw - 1, -1]]) {
    R(x, '#a83a3a', vx, fy - 5, 8, fh + 8);
    for (let j = fy - 5; j < fy + fh + 3; j += 2) for (let i = 0; i < 8; i += 4) R(x, '#e8e0d0', vx + i, j + ((i / 4) % 2), 2, 1);
    R(x, d > 0 ? '#7a2a2a' : '#7a2a2a', d > 0 ? vx + 7 : vx, fy - 5, 1, fh + 8);
  }
  R(x, '#5a4430', fx - 9, fy - 7, fw + 18, 2);
  // Kräutertopf auf der Fensterbank
  R(x, '#a85a3a', fx + 4, fy + fh, 6, 4); R(x, '#4a8a3a', fx + 3, fy + fh - 4, 8, 4); P(x, '#6aaa4a', fx + 5, fy + fh - 5);
  // Regal mit Tassen und Uhr rechts vom Fenster
  R(x, '#5a4430', 150, 40, 70, 3); R(x, '#7a5c40', 150, 40, 70, 1);
  for (let k = 0; k < 5; k++) {
    const tx2 = 154 + k * 13, f = ['#c84a3a', '#5a7ab0', '#e8c06a', '#6aaa5a', '#e8e0d0'][k];
    R(x, f, tx2, 33, 7, 7); R(x, '#ffffff', tx2 + 1, 34, 1, 4); R(x, f, tx2 + 7, 35, 2, 1); R(x, f, tx2 + 8, 35, 1, 3);
  }
  kreis(x, '#3a2a20', 232, 26, 7); kreis(x, '#f0e8d8', 232, 26, 6);
  R(x, '#2a2020', 232, 21, 1, 5); R(x, '#2a2020', 232, 26, 4, 1); P(x, '#c8323c', 232, 26);
  // Pfannen am Haken
  R(x, '#3a3a40', 206, 47, 34, 1);
  for (const [px, pr] of [[212, 5], [226, 4]]) { R(x, '#3a3a40', px, 47, 1, 4); kreis(x, '#2a2a30', px, 55 + pr - 4, pr); kreis(x, '#3e3e46', px - 1, 54 + pr - 4, pr - 2); }
  // Kühlschrank, abgerundet, mit Griffen und Magneten
  const [kx, ky, kw, kh] = L.kuehlschrank;
  R(x, '#1e1e26', kx - 1, ky + 1, kw + 2, kh);
  R(x, '#c8d0d6', kx, ky + 1, kw, kh - 1); R(x, '#c8d0d6', kx + 1, ky, kw - 2, 1);
  R(x, '#e4eaee', kx + 1, ky + 2, 3, kh - 4);
  R(x, '#a8b0b8', kx + kw - 4, ky + 2, 3, kh - 4);
  R(x, '#7a8288', kx, ky + 30, kw, 2); R(x, '#e4eaee', kx, ky + 32, kw, 1);
  R(x, '#5a6068', kx + kw - 7, ky + 8, 2, 16); R(x, '#5a6068', kx + kw - 7, ky + 40, 2, 26);
  R(x, '#e4eaee', kx + kw - 8, ky + 8, 1, 16); R(x, '#e4eaee', kx + kw - 8, ky + 40, 1, 26);
  R(x, '#5a6068', kx + 3, ky + kh - 2, 6, 2); R(x, '#5a6068', kx + kw - 9, ky + kh - 2, 6, 2);
  // Magnete und ein Kinderbild
  for (const [mx, my, mf] of [[kx + 8, ky + 8, '#e8c06a'], [kx + 30, ky + 14, '#5a7ab0'], [kx + 10, ky + 70, '#6aaa5a'], [kx + 28, ky + 84, '#c84a3a']]) { R(x, mf, mx, my, 3, 3); P(x, '#ffffff', mx, my); }
  R(x, '#f4efe6', kx + 18, ky + 44, 16, 14); R(x, '#5a7ab0', kx + 18, ky + 54, 16, 4);
  R(x, '#c84a3a', kx + 22, ky + 48, 6, 6); R(x, '#8a3a2a', kx + 21, ky + 47, 8, 1); R(x, '#e8c06a', kx + 30, ky + 46, 3, 3);
  R(x, '#e8c06a', kx + 25, ky + 51, 2, 3); R(x, '#c84a3a', kx + 25, ky + 43, 2, 2);
  // Zettel (Noras Wunschzettel)
  const [zx, zy, zw, zh] = L.zettel;
  R(x, '#c8c0b0', zx + 1, zy + 1, zw, zh);
  R(x, '#f4efe6', zx, zy, zw, zh);
  for (let j = zy + 4; j < zy + zh - 2; j += 3) R(x, '#9a9080', zx + 2, j, zw - 4 - (j % 2) * 3, 1);
  kreis(x, '#c8323c', zx + zw / 2, zy, 1);
  R(x, '#e7b84a', zx + 3, zy + zh - 4, 3, 3);
  // Boden: Schachbrettfliesen, Fußleiste
  R(x, '#1a1a22', 0, L.boden, W, H - L.boden);
  fliesenBoden(x, L.boden, ['#1a1a22', '#3a3a48', '#565668']);
  R(x, '#2a2a32', 0, L.boden, W, 2);
  // Tisch mit Tischdecke und zwei Stühlen
  const [ix, iy, iw, ih] = L.tisch;
  for (const [sx, d] of [[ix - 10, 1], [ix + iw + 1, -1]]) {
    const lehne = d > 0 ? sx : sx + 8;
    R(x, '#4a2e1c', lehne, iy - 14, 2, 36); R(x, '#6e4a2e', lehne, iy - 14, 1, 36);
    R(x, '#8a6040', lehne - 1, iy - 15, 4, 2);
    R(x, '#6e4a2e', sx, iy + 8, 10, 3); R(x, '#8a6040', sx, iy + 8, 10, 1);
    R(x, '#4a2e1c', sx + (d > 0 ? 8 : 0), iy + 11, 2, ih - 11); R(x, '#4a2e1c', sx + (d > 0 ? 0 : 8), iy + 11, 2, ih - 11);
  }
  R(x, '#4a2e1c', ix + 4, iy + 4, 3, ih - 4); R(x, '#4a2e1c', ix + iw - 7, iy + 4, 3, ih - 4);
  R(x, '#3a2214', ix + 6, iy + 4, 1, ih - 4); R(x, '#3a2214', ix + iw - 5, iy + 4, 1, ih - 4);
  R(x, '#e8e0d0', ix - 2, iy - 1, iw + 4, 3);
  R(x, '#c84a3a', ix - 2, iy + 2, iw + 4, 7);
  for (let i = ix - 2; i < ix + iw + 2; i += 4) { R(x, '#e8e0d0', i, iy + 2, 2, 7); }
  for (let i = ix - 2; i < ix + iw + 2; i += 2) P(x, '#a83a2a', i, iy + 9);
  ellipse(x, '#16161c', ix + iw / 2, iy + ih - 1, iw / 2 + 4, 2);
  return c;
}

function verlauf2(x, X, Y, w, h, farben) {
  for (let j = 0; j < h; j++) R(x, farben[Math.min(farben.length - 1, Math.floor((j / h) * farben.length))], X, Y + j, w, 1);
}

function keksteller(x) {
  const [kx, ky] = LAGE3.kueche.kekse;
  ellipse(x, '#e8e0d0', kx + 10, ky + 7, 10, 2);
  for (let k = 0; k < 4; k++) { R(x, '#c8904a', kx + 3 + k * 4, ky + 3, 3, 3); P(x, '#8a5a2a', kx + 4 + k * 4, ky + 4); }
  R(x, '#e8eef4', kx + 22, ky - 4, 5, 10);
  R(x, '#ffffff', kx + 23, ky - 1, 3, 6);
}

// Dunkelheit mit Lichtkreisen (Laterne, Mondlicht).
const dunkelLeinwand = { c: null, x: null };
function dunkel(x, lichter, staerke = 0.78) {
  if (!dunkelLeinwand.c) Object.assign(dunkelLeinwand, leinwand(W, H));
  const d = dunkelLeinwand.x;
  d.clearRect(0, 0, W, H);
  d.globalCompositeOperation = 'source-over';
  d.fillStyle = `rgba(4,4,12,${staerke})`;
  d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = 'destination-out';
  for (const [lx, ly, rx, ry] of lichter) {
    for (let k = 1; k <= 4; k++) {
      d.globalAlpha = 0.3;
      ellipse(d, '#000', lx, ly, Math.round(rx * k / 4), Math.round(ry * k / 4));
    }
  }
  d.globalAlpha = 1;
  d.globalCompositeOperation = 'source-over';
  x.drawImage(dunkelLeinwand.c, 0, 0);
}

// ---------- Balkon (Rückweg) ----------

function giebelhaus(x, X, Y, w, h, wand, dach, r) {
  const spitze = Math.round(w / 2) + 2;
  R(x, wand, X, Y, w, H - Y);
  // Dachreihen von unten (breit) nach oben (schmal), Schnee auf beiden Kanten
  for (let j = 0; j < spitze; j++) {
    const l = X - 2 + j, b = w + 4 - j * 2, y = Y - 1 - j;
    if (b <= 0) break;
    R(x, dach, l, y, b, 1);
    P(x, '#eef2fa', l, y); P(x, '#eef2fa', l + b - 1, y);
    if (b > 3) { P(x, '#c8d0e4', l + 1, y); P(x, '#c8d0e4', l + b - 2, y); }
  }
  R(x, '#eef2fa', X - 3, Y - 1, w + 6, 2);
  for (let fy = Y + 4; fy < H - 4; fy += 10) for (let fx = X + 3; fx < X + w - 4; fx += 8) {
    if (r() < 0.45) { R(x, '#e8c06a', fx, fy, 3, 4); P(x, '#fff0b0', fx, fy); } else R(x, '#14162a', fx, fy, 3, 4);
  }
}

function balkon() {
  const { c, x } = leinwand(W, H);
  const r = zufall(173);
  verlauf(x, ['#0a0c28', '#0e1232', '#141a3c', '#1a2246', '#222a50', '#2a3058'], 0, H);
  sterne(x, r, 70, 120);
  nordlichtStatisch(x);
  // Mond
  kreis(x, '#f4efd8', 296, 22, 7); kreis(x, '#dcd6bc', 298, 20, 2); kreis(x, '#dcd6bc', 293, 25, 1);
  // ferne Hügel und die Stadt unten, mit Kirchturm
  huegel(x, 142, '#1e2446', '#4a5488', r, 0.8);
  for (let k = 0; k < 7; k++) {
    const bx = 168 + k * 22 + Math.floor(r() * 4), by = 140 + (k % 3) * 8 - Math.floor(r() * 6);
    giebelhaus(x, bx, by, 16 + (k % 2) * 4, 0, k % 2 ? '#262a48' : '#2c2a44', k % 2 ? '#3a2a3a' : '#2e2a40', r);
    if (k % 3 === 1) { R(x, '#2a2234', bx + 12, by - 12, 3, 6); R(x, '#eef2fa', bx + 12, by - 13, 3, 1); }
  }
  // Kirchturm
  R(x, '#2a2c4a', 250, 104, 12, 76); R(x, '#323456', 250, 104, 2, 76);
  for (let j = 0; j < 18; j++) R(x, '#3a2a3a', 256 - Math.floor(j / 2.2), 86 + j, 1 + Math.floor(j / 2.2) * 2, 1);
  for (let j = 0; j < 18; j += 2) P(x, '#eef2fa', 256 - Math.floor(j / 2.2), 86 + j);
  R(x, '#e8c06a', 255, 82, 1, 4); R(x, '#e8c06a', 254, 83, 3, 1);
  kreis(x, '#f0e2a0', 256, 112, 3); P(x, '#3a2a20', 256, 110); P(x, '#3a2a20', 257, 112);
  R(x, '#e8c06a', 254, 124, 4, 6);
  // Haus, aus dem wir kommen: Dachrinne mit Eiszapfen
  const wand = 170;
  R(x, '#3e3a50', 0, 34, wand, H - 34);
  for (let j = 36; j < H; j += 6) {
    R(x, '#34304a', 0, j, wand, 1);
    for (let i = ((j / 6) % 2) * 7; i < wand; i += 14) { R(x, '#34304a', i, j, 1, 6); P(x, '#4a4660', i + 1, j + 1); }
  }
  for (let k = 0; k < 90; k++) P(x, r() < 0.5 ? '#46425a' : '#36324a', Math.floor(r() * wand), 36 + Math.floor(r() * (H - 36)));
  R(x, '#4a4660', wand - 2, 34, 2, H - 34);
  R(x, '#2a2234', 0, 24, wand + 8, 10);
  R(x, '#3a3046', 0, 24, wand + 8, 2);
  R(x, '#eef2fa', 0, 21, wand + 9, 4); for (let i = 0; i < wand + 8; i += 4) R(x, '#eef2fa', i, 25, 2, 1 + (i % 3));
  R(x, '#5a5a6a', 0, 34, wand + 6, 2);
  for (let i = 6; i < wand + 4; i += 7 + ((i * 3) % 5)) { const l = 2 + ((i * 7) % 6); R(x, '#cfe0f4', i, 36, 1, l); P(x, '#ffffff', i, 36); }
  // Fenster links mit warmem Licht und Vorhang
  R(x, '#1a1420', 8, 58, 22, 34);
  R(x, '#e0a050', 10, 60, 18, 30); raster(x, '#c88a40', 10, 60, 18, 30);
  R(x, '#a83a3a', 10, 60, 5, 30); R(x, '#a83a3a', 23, 60, 5, 30);
  R(x, '#1a1420', 18, 60, 2, 30); R(x, '#1a1420', 10, 74, 18, 2);
  R(x, '#6a5a6a', 6, 92, 26, 3); R(x, '#eef2fa', 6, 91, 26, 1);
  // Balkontür: Glas mit warmem Zimmer, Weihnachtsbaum dahinter
  const dx = 40, dy = 56, dw = 44, dh = 84;
  R(x, '#1a1420', dx - 3, dy - 3, dw + 6, dh + 3);
  R(x, '#d89448', dx, dy, dw, dh);
  raster(x, '#c07a38', dx, dy, dw, dh);
  for (let j = 0; j < 40; j++) R(x, '#2a5a3a', dx + 30 - Math.floor(j / 3), dy + 18 + j, 1 + Math.floor(j / 3) * 2, 1);
  for (let k = 0; k < 10; k++) P(x, ['#ffe08a', '#ff8a7e', '#8ad0ff'][k % 3], dx + 22 + Math.floor(r() * 16), dy + 26 + Math.floor(r() * 28));
  R(x, '#ffe08a', dx + 29, dy + 16, 3, 3);
  R(x, '#5a2a2a', dx + 26, dy + 58, 8, 6);
  R(x, '#e8e0d0', dx + dw / 2 - 1, dy, 3, dh);
  R(x, '#e8e0d0', dx, dy + 28, dw, 2); R(x, '#e8e0d0', dx, dy + 56, dw, 2);
  R(x, '#e8e0d0', dx, dy, 2, dh); R(x, '#e8e0d0', dx + dw - 2, dy, 2, dh);
  R(x, '#c9962a', dx + dw / 2 - 4, dy + 44, 2, 4);
  // Licht fällt aus der Tür auf den Balkonboden
  x.save(); x.globalAlpha = 0.25;
  for (let j = 0; j < 8; j++) R(x, '#ffc070', dx - j * 2, 140 + j, dw + j * 4, 1);
  x.restore();
  // Wandlampe
  R(x, '#2a2a30', 94, 64, 2, 6); R(x, '#2a2a30', 90, 70, 10, 2); R(x, '#ffe8a0', 91, 72, 8, 6); R(x, '#2a2a30', 91, 78, 8, 1);
  schein(x, 95, 76, 22, 18);
  // Balkonplatte mit Schnee
  R(x, '#5a5a6e', 0, 141, 162, 6);
  R(x, '#6e6e84', 0, 141, 162, 1);
  R(x, '#eef2fa', 0, 139, 158, 3);
  R(x, '#2a2a3a', 0, 147, 162, 3);
  for (let i = 4; i < 162; i += 9 + ((i * 5) % 4)) { const l = 2 + ((i * 3) % 5); R(x, '#cfe0f4', i, 150, 1, l); }
  // Unter dem Balkon: Schatten an der Wand
  R(x, '#2a2638', 0, 150, wand, 6);
  // Pflanzkübel mit kleiner Tanne und Lichterkette
  R(x, '#7a4a2a', 112, 128, 14, 12); R(x, '#8a5a34', 112, 128, 14, 2); R(x, '#5a3420', 112, 138, 14, 2);
  for (let j = 0; j < 24; j++) R(x, j % 6 < 4 ? '#2a5a3a' : '#22482e', 119 - Math.floor(j / 3.2), 104 + j, 1 + Math.floor(j / 3.2) * 2, 1);
  for (let j = 2; j < 24; j += 5) R(x, '#eef2fa', 119 - Math.floor(j / 3.2), 104 + j, Math.floor(j / 3.2) + 1, 1);
  for (let k = 0; k < 6; k++) P(x, ['#ffe08a', '#ff8a7e', '#8ad0ff'][k % 3], 115 + ((k * 5) % 9), 110 + k * 3);
  R(x, '#ffe08a', 119, 102, 1, 2);
  // Schmiedeeisernes Geländer mit Schnee obendrauf
  const gl = 10, gr = 160, go = 110;
  R(x, '#1a1a26', gl, go, gr - gl, 3);
  R(x, '#eef2fa', gl - 1, go - 2, gr - gl + 2, 2);
  for (let i = gl; i < gr; i += 3) if ((i * 7) % 5 < 2) P(x, '#ffffff', i, go - 3);
  R(x, '#1a1a26', gl, 136, gr - gl, 2);
  for (let i = gl + 2; i < gr; i += 8) {
    R(x, '#1a1a26', i, go + 3, 2, 23);
    if (((i - gl) / 8) % 2 === 1) {
      // kleine Schnörkel zwischen den Stäben
      P(x, '#1a1a26', i - 2, go + 10); P(x, '#1a1a26', i - 3, go + 11); P(x, '#1a1a26', i - 3, go + 12); P(x, '#1a1a26', i - 2, go + 13);
      P(x, '#1a1a26', i + 3, go + 10); P(x, '#1a1a26', i + 4, go + 11); P(x, '#1a1a26', i + 4, go + 12); P(x, '#1a1a26', i + 3, go + 13);
    }
    P(x, '#3a3a50', i, go + 4);
  }
  R(x, '#1a1a26', gr - 2, go, 3, 28);
  R(x, '#eef2fa', gr - 3, go - 3, 5, 2);
  return c;
}

function nordlichtStatisch(x) {
  x.save();
  for (let i = 0; i < W; i += 2) {
    const y = 16 + Math.sin(i * 0.025) * 8 + Math.sin(i * 0.009) * 10;
    x.globalAlpha = 0.14; R(x, '#5ae8a0', i, y, 2, 16);
  }
  x.restore();
}

// ---------- Werkstatt am Abend (Ergänzungen für Kapitel 3) ----------

// Die Hintertür der Werkstatt nach draußen zum Stall, zwischen Spielzeugregal und Backstube.
// Dieselbe Tür ist draußen am Stall die Tür mit dem Schild WORKSHOP.
function werkstattAussentuer(x) {
  const [tx, ty, tw, th] = LAGE3.werkstatt.aussentuer;
  R(x, '#2a1a10', tx - 2, ty - 2, tw + 4, th + 2);
  R(x, '#6a4428', tx, ty, tw, th);
  for (let i = tx + 3; i < tx + tw; i += 4) R(x, '#583820', i, ty, 1, th);
  R(x, '#7e5432', tx, ty, 1, th);
  // Querriegel und Strebe wie an der Stalltür
  R(x, '#4a2c18', tx, ty + 12, tw, 2); R(x, '#4a2c18', tx, ty + th - 12, tw, 2);
  linie(x, '#4a2c18', tx + 1, ty + th - 13, tx + tw - 2, ty + 15);
  // kleines Fenster: draußen ist Nacht, Eisblumen in der Ecke
  R(x, '#2a1a10', tx + 4, ty + 3, 8, 7);
  R(x, '#1a2448', tx + 5, ty + 4, 6, 5);
  P(x, '#f4efd8', tx + 9, ty + 5); P(x, '#cfe6f4', tx + 5, ty + 8); P(x, '#cfe6f4', tx + 6, ty + 8); P(x, '#cfe6f4', tx + 5, ty + 7);
  // Klinke, kalter Luftzug: Schnee auf der Schwelle
  R(x, '#c9962a', tx + tw - 4, ty + 30, 2, 1); P(x, '#8a6a2a', tx + tw - 4, ty + 31);
  R(x, '#e8ecf6', tx - 2, ty + th - 2, tw + 4, 2);
  P(x, '#ffffff', tx + 1, ty + th - 2); P(x, '#ffffff', tx + 9, ty + th - 2);
  // Hufeisen über der Tür: dahinter geht es zu den Rentieren
  const hx = tx + tw / 2 - 3, hy = ty - 9;
  R(x, '#8a8a92', hx, hy, 1, 5); R(x, '#8a8a92', hx + 6, hy, 1, 5); R(x, '#8a8a92', hx + 1, hy + 5, 5, 1);
  P(x, '#c8c8d0', hx, hy); P(x, '#c8c8d0', hx + 6, hy); P(x, '#5a5a62', hx + 3, hy + 5);
}

// Ein Hocker vor Knorz mit Brett und Brot. geschnitten: so viele Scheiben liegen schon auf
// ordentlichen Stapeln daneben; gegessen: so viele davon sind schon weg.
function brotHocker(x, geschnitten, gegessen) {
  const [hx, hy] = LAGE3.werkstatt.hocker;
  const kante = '#1b1216';
  // Schatten und Hocker mit dunklem Umriss, damit er sich vom Dielenboden abhebt
  R(x, 'rgba(0,0,0,0.25)', hx - 1, hy - 1, 20, 2);
  R(x, kante, hx - 1, hy - 13, 20, 5);
  R(x, kante, hx + 1, hy - 9, 4, 9); R(x, kante, hx + 13, hy - 9, 4, 9);
  R(x, '#8a5a32', hx, hy - 12, 18, 3); R(x, '#a8743e', hx, hy - 12, 18, 1);
  R(x, '#6e4428', hx + 2, hy - 9, 2, 9); R(x, '#6e4428', hx + 14, hy - 9, 2, 9);
  R(x, '#5a3a22', hx + 4, hy - 5, 10, 1);
  // Brett und der Rest vom Laib
  R(x, kante, hx, hy - 15, 18, 4);
  R(x, '#c8a068', hx + 1, hy - 14, 16, 2); R(x, '#e0bc80', hx + 1, hy - 14, 16, 1);
  const rest = Math.max(0, Math.round(12 * (1 - geschnitten / 100)));
  if (rest > 0) {
    R(x, kante, hx + 2, hy - 20, rest + 2, 6);
    R(x, '#a8642a', hx + 3, hy - 18, rest, 4); R(x, '#c8843a', hx + 3, hy - 19, rest, 1);
    R(x, '#f0d8a0', hx + 3 + rest - 1, hy - 18, 1, 4);
    for (let i = hx + 4; i < hx + 3 + rest - 1; i += 3) P(x, '#7a4418', i, hy - 18);
  }
  // Ein paar Krümel, ordentlich in einer Reihe
  for (let i = 0; i < Math.min(5, Math.floor(geschnitten / 20)); i++) P(x, '#e8c890', hx + 3 + i * 3, hy - 15);
  // Scheiben auf vier Stapeln am Boden, je fünfundzwanzig, ein Pixel für zwei Scheiben
  const da = Math.max(0, geschnitten - gegessen);
  for (let k = 0; k < 4; k++) {
    const n = Math.max(0, Math.min(25, da - k * 25));
    const hoehe = Math.ceil(n / 2);
    const sx = LAGE3.werkstatt.stapel[0] + k * 6, sy = LAGE3.werkstatt.stapel[1];
    if (hoehe > 0) R(x, '#1b1216', sx - 1, sy - hoehe - 1, 7, hoehe + 1);
    for (let j = 0; j < hoehe; j++) { R(x, j % 2 ? '#f0d8a0' : '#e8c890', sx, sy - 1 - j, 5, 1); P(x, '#a8642a', sx, sy - 1 - j); P(x, '#a8642a', sx + 4, sy - 1 - j); }
  }
}

// Eine kleine Laterne in der Hand einer Figur (X, Y: Henkel).
function handLaterne(x, X, Y) {
  R(x, '#3a3a3a', X + 1, Y - 1, 2, 1);
  R(x, '#4a4a4a', X, Y, 4, 1);
  R(x, '#ffe08a', X, Y + 1, 4, 4);
  P(x, '#fff4c0', X + 1, Y + 2);
  R(x, '#4a4a4a', X, Y + 5, 4, 1);
  P(x, '#2a2a2a', X, Y + 1); P(x, '#2a2a2a', X + 3, Y + 1);
}

// ---------- Sammlung ----------

export const ORTE3 = {
  stall: { hintergrund: () => bild('stall3', stall), tuer: stalltuer },
  felsen: { hintergrund: () => bild('felsen3', felsen), nordlicht, moosWeg },
  flug: { hintergrund: () => bild('flug3', flugHimmel), boden: flugBoden, nordlicht },
  dach: { hintergrund: () => bild('dach3', dach) },
  werkstatt: { aussentuer: werkstattAussentuer, brotHocker },
  wohnzimmer: {
    hintergrund: () => bild('wohnzimmer3', wohnzimmer),
    balkontuer: balkontuerBild, vorhang: vorhangBild, baumLichter, geschenk: geschenkBild, sack: sackBild,
    spieluhr: spieluhrBild, feuer: kaminFeuer,
  },
  kueche: { hintergrund: () => bild('kueche3', kueche), kekse: keksteller, dunkel },
  balkon: { hintergrund: () => bild('balkon3', balkon) },
  polka: (geschirr, kopfHoch, links) => figurBild(`polka${+geschirr}${+kopfHoch}${+links}`, () => {
    const b = polkaBild(geschirr, kopfHoch);
    return links ? gespiegelt(b) : b;
  }),
  schlitten: (art, links) => figurBild(`schlitten_${art}${+links}`, () => {
    const b = schlittenBild(art);
    return links ? gespiegelt(b) : b;
  }),
  wm: () => figurBild('wmSteht', wmBild),
  hund: (wach) => figurBild(wach ? 'hundWach' : 'hundSchlaeft', () => hundBild(wach)),
  kind: () => figurBild('kind', kindBild),
  laterneBild,
  handLaterne,
  schnee,
  schein,
};

export { brettRegal };
