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

function huegel(x, y, farbe, kante, r, phase = 0) {
  for (let i = 0; i < W; i++) {
    const h = 14 + Math.round(Math.sin(i * 0.028 + phase) * 6 + Math.sin(i * 0.1 + phase) * 2);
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
  verlauf(x, ['#2a2850', '#3a3462', '#56406e', '#7a5070', '#a8686a', '#d08a6a'], 0, 96);
  sterne(x, r, 25, 40);
  huegel(x, 100, '#b8bcd8', '#d0d4ec', r, 1.3);
  tannen(x, 92, '#3a4a5a', r);
  schneeboden(x, L.boden, r);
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
  pixelTextMitte(x, 'WERKSTATT', 23, L.tuerWerkstatt[1] - 9, '#8a2a2a');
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
  pixelTextMitte(x, 'FELSEN', 300, wy + 12, '#f4efe6');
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

function fels(x, X, Y, w, h, r) {
  for (let i = 0; i < w; i++) {
    const rel = (i - w / 2) / (w / 2);
    const hh = Math.round(h * Math.sqrt(Math.max(0, 1 - rel * rel)) * (0.85 + 0.15 * Math.sin(i * 0.3)));
    R(x, '#6a6a7a', X + i, Y + h - hh, 1, hh);
    if (rel > 0.2) R(x, '#545464', X + i, Y + h - hh + 2, 1, hh - 2);
    if (rel < -0.3) P(x, '#8a8a9a', X + i, Y + h - hh + 3);
    if (hh > 4) R(x, '#eef2fa', X + i, Y + h - hh, 1, 2 + Math.round(Math.abs(Math.sin(i * 0.4)) * 2));
  }
  for (let k = 0; k < w / 3; k++) P(x, '#5a5a6a', X + 4 + Math.floor(r() * (w - 8)), Y + Math.floor(h * 0.4) + Math.floor(r() * h * 0.5));
}

function moos(x, X, Y, w, h, farbe, r) {
  for (let k = 0; k < w * h * 0.6; k++) {
    const px = X + Math.floor(r() * w), py = Y + Math.floor(r() * h);
    P(x, k % 3 ? farbe[0] : farbe[1], px, py);
  }
}

function felsen() {
  const { c, x } = leinwand(W, H);
  const r = zufall(113);
  const L = LAGE3.felsen;
  verlauf(x, ['#10143a', '#161c46', '#1e2652', '#28305e', '#34386a', '#443e70'], 0, 104);
  sterne(x, r, 70, 90);
  const [stx, sty] = L.stern;
  R(x, '#fff6d0', stx - 1, sty, 3, 1); R(x, '#fff6d0', stx, sty - 1, 1, 3); P(x, '#ffffff', stx, sty);
  huegel(x, 106, '#a8b0d0', '#c4cce8', r, 2.1);
  tannen(x, 100, '#2a3a4a', r, 10);
  schneeboden(x, L.boden, r, ['#d4dcec', '#c0c8de', '#eef2fa']);
  fels(x, ...L.a, r);
  fels(x, ...L.b, r);
  fels(x, ...L.c, r);
  moos(x, ...L.moosSued, ['#6a9a3a', '#8ab84a'], r);
  moos(x, ...L.moosOst, ['#5a8a3a', '#7aa84a'], r);
  moos(x, ...L.moosNord, ['#2e6a2e', '#3e8a3a'], r);
  // Spuren im Schnee
  for (let i = 10; i < 300; i += 14) { R(x, '#b8c0d6', i, 158 + (i % 3), 3, 2); R(x, '#b8c0d6', i + 6, 162 + (i % 2), 3, 2); }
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

function flugBoden(x, t) {
  // Der Nordpol zieht unten vorbei: Hügel, Häuser mit Licht.
  const off = (t * 40) % 640;
  for (let i = 0; i < W; i++) {
    const wx = i + off;
    const h = 22 + Math.round(Math.sin(wx * 0.02) * 6 + Math.sin(wx * 0.07) * 2);
    R(x, '#c8d0e8', i, H - h, 1, h);
    P(x, '#e4e8f6', i, H - h);
  }
  for (let k = 0; k < 8; k++) {
    let hx = ((k * 83 - off) % 640 + 640) % 640;
    if (hx > W) continue;
    const hy = H - 26 - (k % 3) * 3;
    R(x, '#3a2a2a', hx, hy, 12, 8);
    for (let j = 0; j < 4; j++) R(x, '#5a2a22', hx - 1 + j, hy - 4 + j, 14 - j * 2, 1);
    P(x, '#ffe08a', hx + 3, hy + 3); P(x, '#ffe08a', hx + 8, hy + 3);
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

function kueche() {
  const { c, x } = leinwand(W, H);
  const r = zufall(163);
  const L = LAGE3.kueche;
  R(x, '#1a1a24', 0, 0, W, 12);
  R(x, '#3a4a4a', 0, 12, W, L.boden - 12);
  for (let j = 70; j < L.boden; j += 7) for (let i = ((j / 7) % 2) * 7; i < W; i += 14) R(x, '#445656', i, j, 13, 6);
  R(x, '#2a3434', 0, 68, W, 2);
  fliesenBoden(x, L.boden, ['#1e1e24', '#2e2e3a', '#3a3a48']);
  const [tx, ty, tw, th] = L.tuer;
  R(x, '#141018', tx, ty, tw, th);
  R(x, '#2a3446', tx + 3, ty + 3, tw - 6, th - 3);
  // Fenster mit Mond
  const [fx, fy, fw, fh] = L.fenster;
  R(x, '#2a2020', fx - 3, fy - 3, fw + 6, fh + 6);
  R(x, '#141c3a', fx, fy, fw, fh);
  kreis(x, '#f4efd8', fx + 28, fy + 10, 5);
  for (let k = 0; k < 10; k++) P(x, '#c8d0f0', fx + Math.floor(r() * fw), fy + Math.floor(r() * fh));
  R(x, '#2a2020', fx + fw / 2 - 1, fy, 2, fh); R(x, '#2a2020', fx, fy + fh / 2 - 1, fw, 2);
  R(x, '#eef2fa', fx - 3, fy + fh + 2, fw + 6, 2);
  // Herd
  const [hx, hy, hw, hh] = L.herd;
  R(x, '#5a5a62', hx, hy, hw, hh);
  R(x, '#6a6a72', hx, hy, hw, 3);
  R(x, '#2a2a32', hx + 6, hy + 14, hw - 12, hh - 22);
  for (let k = 0; k < 4; k++) kreis(x, '#3a3a42', hx + 8 + k * 10, hy + 7, 1);
  // Tisch
  const [ix, iy, iw, ih] = L.tisch;
  R(x, '#5a3a24', ix, iy, iw, 4);
  R(x, '#6e4a2e', ix, iy, iw, 1);
  R(x, '#4a2e1c', ix + 4, iy + 4, 3, ih - 4); R(x, '#4a2e1c', ix + iw - 7, iy + 4, 3, ih - 4);
  // Kühlschrank
  const [kx, ky, kw, kh] = L.kuehlschrank;
  R(x, '#b8c0c8', kx, ky, kw, kh);
  R(x, '#d8e0e8', kx, ky, 2, kh);
  R(x, '#8a9098', kx, ky + 30, kw, 2);
  R(x, '#6a7078', kx + kw - 6, ky + 8, 2, 16); R(x, '#6a7078', kx + kw - 6, ky + 40, 2, 24);
  // Zettel
  const [zx, zy, zw, zh] = L.zettel;
  R(x, '#f4efe6', zx, zy, zw, zh);
  for (let j = zy + 4; j < zy + zh - 2; j += 3) R(x, '#9a9080', zx + 2, j, zw - 4, 1);
  kreis(x, '#c8323c', zx + zw / 2, zy, 1);
  R(x, '#e7b84a', zx + 3, zy + zh - 4, 3, 3);
  return c;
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

function balkon() {
  const { c, x } = leinwand(W, H);
  const r = zufall(173);
  verlauf(x, ['#0a0c28', '#0e1232', '#141a3c', '#1a2246'], 0, H);
  sterne(x, r, 60, 120);
  nordlichtStatisch(x);
  // Hauswand
  R(x, '#3a3a4e', 0, 40, 170, H - 40);
  for (let j = 44; j < H; j += 8) for (let i = ((j / 8) % 2) * 9; i < 170; i += 18) R(x, '#424258', i, j, 17, 7);
  R(x, '#2a2a3a', 0, 30, 178, 12);
  R(x, '#eef2fa', 0, 28, 180, 3);
  // Balkontür, warm von innen
  R(x, '#141018', 36, 60, 44, 80);
  R(x, '#6a4a2a', 39, 63, 38, 77);
  raster(x, '#8a6a3a', 39, 63, 38, 77);
  R(x, '#e8e0d0', 57, 63, 2, 77);
  P(x, '#ffe08a', 46, 80); P(x, '#8ad0ff', 66, 90); P(x, '#ff8a7e', 50, 100);
  // Boden und Geländer
  R(x, '#5a5a6e', 0, 140, 160, 6);
  R(x, '#eef2fa', 0, 139, 160, 2);
  R(x, '#2a2a3a', 0, 146, 160, 3);
  R(x, '#1e1e2a', 10, 112, 150, 3);
  R(x, '#eef2fa', 10, 110, 150, 2);
  for (let i = 12; i < 160; i += 8) R(x, '#1e1e2a', i, 115, 2, 25);
  // Häuser unten in der Ferne
  for (let k = 0; k < 6; k++) {
    const bx = 170 + k * 26, bh = 30 + (k % 3) * 10;
    R(x, '#1e2038', bx, H - bh, 22, bh);
    R(x, '#dce2f0', bx - 2, H - bh - 2, 26, 2);
    R(x, '#e8c06a', bx + 6, H - bh + 8, 3, 3);
  }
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

// ---------- Sammlung ----------

export const ORTE3 = {
  stall: { hintergrund: () => bild('stall3', stall), tuer: stalltuer },
  felsen: { hintergrund: () => bild('felsen3', felsen), nordlicht },
  flug: { hintergrund: () => bild('flug3', flugHimmel), boden: flugBoden, nordlicht },
  dach: { hintergrund: () => bild('dach3', dach) },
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
  schnee,
  schein,
};

export { brettRegal };
