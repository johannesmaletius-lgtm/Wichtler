// Orte und Figuren für Kapitel 2: Hof, Archiv, Schmiede, dazu Huhu, Herr Frost und Amboss.
// Die Maße stehen in LAGE2, damit Bilder und Klickflächen in kapitel2.js zusammenpassen.
import { W, H, leinwand, R, P, raster, raster4, linie, kreis, ellipse, zufall, umriss, gespiegelt } from '../engine/pixel.js';
import { pixelTextMitte } from './schrift.js';
import { weihnachtsmannImSessel } from './figuren.js';
import {
  ORTE, LAGE, bild, decke, dielen, fliesenBoden, fenster, tuer, bogen, brettRegal, kiste, lampe, schein, schnee, laterneBild,
} from './orte.js';
import { neueSymbole } from './symbole.js';

export const LAGE2 = {
  hof: {
    haus: [0, 34, 116, 92], tuerBuero: [12, 64, 26, 60], tuerBackstube: [76, 64, 26, 60], fenster: [46, 56, 20, 18],
    baum: [122, 22, 52, 104], brunnen: [196, 100, 44, 28], turm: [250, 6, 54, 120], tuerArchiv: [264, 74, 26, 52],
    wegweiser: [298, 100, 20, 28], boden: 126, frostBaum: [184, 146], frostSchatten: [252, 152],
  },
  archiv: {
    tuer: [0, 40, 26, 82], regalLinks: [32, 18, 78, 104], regalRechts: [198, 34, 66, 88], pult: [138, 98, 30, 30],
    buch: [140, 92, 26, 7], nest: [222, 13, 42, 14], ecke: [272, 124, 44, 30], fenster: [126, 24, 24, 24], boden: 124,
    huhuBuch: [153, 92], huhuEcke: [292, 146], uhr: [183, 38],
  },
  schmiede: {
    tuer: [0, 40, 26, 82], esse: [34, 18, 78, 110], glut: [44, 94, 58, 7], blasebalg: [114, 100, 34, 22],
    amboss: [168, 124, 32, 16], werkzeug: [128, 40, 44, 30], regal: [246, 104, 54, 4], tasse: [262, 96, 10, 8],
    zeichnung: [220, 52, 28, 20], kufe: [222, 152, 76, 9], boden: 126, schmied: [220, 152],
    drechselbank: [252, 114, 56, 32],
  },
  buero: { wm: [166, 88], flasche: [194, 140, 14, 9] },
  // Hintertür der Backstube zum Hof (unter dem Gewürzregal). Die linke Tür bleibt die zur Werkstatt.
  backstube: { hintertuer: [82, 68, 24, 42] },
};

// ---------- Hof ----------

function hof() {
  const { c, x } = leinwand(W, H);
  const r = zufall(71);
  const L = LAGE2.hof;
  // Himmel
  const himmel = ['#8fb6d8', '#9cc2e0', '#a8cae4', '#b6d4ea', '#c4dcee', '#d2e4f2'];
  for (let j = 0; j < 90; j++) R(x, himmel[Math.min(himmel.length - 1, Math.floor(j / 15))], 0, j, W, 1);
  // ferne Hügel und Tannen
  for (let i = 0; i < W; i++) {
    const h = 18 + Math.round(Math.sin(i * 0.03) * 6 + Math.sin(i * 0.11) * 2);
    R(x, '#e4eef6', i, 96 - h, 1, h + 30);
    R(x, '#cddcea', i, 96 - h, 1, 1);
  }
  for (let i = 4; i < W; i += 11 + Math.floor(r() * 6)) {
    const th = 8 + Math.floor(r() * 7), ty = 88 - Math.floor(r() * 6);
    for (let k = 0; k < th; k++) R(x, '#5a8a7a', i - Math.floor(k / 2.5), ty - th + k, 1 + Math.floor(k / 2.5) * 2, 1);
  }
  // Schneeboden
  R(x, '#eef4f8', 0, L.boden, W, H - L.boden);
  for (let j = L.boden; j < H; j += 3) for (let i = (j * 7) % 11; i < W; i += 11) R(x, '#dce6ee', i, j, 3, 1);
  for (let k = 0; k < 60; k++) P(x, '#ffffff', Math.floor(r() * W), L.boden + 2 + Math.floor(r() * (H - L.boden - 2)));
  // Trampelpfad
  for (let i = 0; i < W; i++) {
    const y = 152 + Math.round(Math.sin(i * 0.04) * 3);
    R(x, '#d6e0ea', i, y, 1, 12);
    if (i % 5 === 0) P(x, '#c4d0dc', i, y + 4 + (i % 3));
  }
  // Haupthaus
  const [hx, hy, hw, hh] = L.haus;
  R(x, '#7a4a2e', hx, hy, hw, hh);
  for (let j = hy + 4; j < hy + hh; j += 7) R(x, '#6a3e24', hx, j, hw, 1);
  for (let j = hy; j < hy + hh; j += 7) for (let i = (j % 14 ? 0 : 9); i < hw; i += 18) P(x, '#5a3420', hx + i, j + 3);
  // Dach mit Schnee
  for (let j = 0; j < 14; j++) R(x, '#5a2a22', hx, hy - 14 + j, hw + 6 - Math.floor(j / 3), 1);
  R(x, '#f4f8fb', hx, hy - 18, hw + 8, 6);
  for (let i = 0; i < hw + 8; i += 6) R(x, '#f4f8fb', hx + i, hy - 12, 4, 2 + (i % 4));
  for (let i = 4; i < hw; i += 9) { R(x, '#dceef8', hx + i, hy - 6, 1, 3 + (i % 5)); }
  tuer(x, ...L.tuerBuero);
  tuer(x, ...L.tuerBackstube, '#8a5a32', '#6a4228', '#a06e44');
  R(x, '#e8dcc0', L.tuerBuero[0] + 1, L.tuerBuero[1] - 9, 24, 7);
  pixelTextMitte(x, 'OFFICE', L.tuerBuero[0] + 13, L.tuerBuero[1] - 8, '#8a2a2a');
  // Backstuben-Schild: Brezel
  R(x, '#3a2416', L.tuerBackstube[0] + 12, L.tuerBackstube[1] - 14, 2, 4);
  kreis(x, '#c8a060', L.tuerBackstube[0] + 13, L.tuerBackstube[1] - 6, 4);
  kreis(x, '#7a4a2e', L.tuerBackstube[0] + 11, L.tuerBackstube[1] - 6, 1);
  kreis(x, '#7a4a2e', L.tuerBackstube[0] + 15, L.tuerBackstube[1] - 6, 1);
  fenster(x, ...L.fenster);
  // Archivturm
  const [tx, ty, tw, th] = L.turm;
  R(x, '#8a8a92', tx, ty + 10, tw, th - 10);
  for (let j = ty + 10; j < ty + th; j += 6) {
    for (let i = tx + ((j / 6) % 2) * 6; i < tx + tw; i += 12) {
      R(x, '#9a9aa2', i, j, 11, 5);
      R(x, '#aaaab2', i, j, 11, 1);
    }
  }
  R(x, '#6a6a72', tx, ty + 10, 2, th - 10);
  for (let j = 0; j < 16; j++) R(x, '#4a3a5a', tx - 4 + j, ty + 10 - j * 0.6, tw + 8 - j * 2, 1);
  R(x, '#f4f8fb', tx - 4, ty + 9, tw + 8, 3);
  R(x, '#f4f8fb', tx + 18, ty - 1, 18, 3);
  bogen(x, ...L.tuerArchiv, '#2a1e18');
  R(x, '#5a3a22', L.tuerArchiv[0] + 4, L.tuerArchiv[1] + 8, L.tuerArchiv[2] - 8, L.tuerArchiv[3] - 8);
  for (let i = L.tuerArchiv[0] + 8; i < L.tuerArchiv[0] + L.tuerArchiv[2] - 4; i += 5) R(x, '#3e2616', i, L.tuerArchiv[1] + 8, 1, L.tuerArchiv[3] - 8);
  R(x, '#e8dcc0', tx + 7, ty + 52, 40, 8);
  pixelTextMitte(x, 'ARCHIVE', tx + 27, ty + 54, '#3a3550');
  R(x, '#2a2a3a', tx + 20, ty + 26, 12, 16); R(x, '#ffe08a', tx + 22, ty + 28, 8, 12); R(x, '#2a2a3a', tx + 25, ty + 26, 2, 16);
  // Schatten des Turms, schräg auf dem Schnee
  for (let j = 0; j < 30; j++) {
    const a = tx - 4 + Math.round(j * 0.6), b = tx + tw + 6 + Math.round(j * 1.4);
    raster(x, '#c4d4e6', a, L.boden + j, b - a, 1, j);
  }
  // Wegweiser mit Amboss-Bild
  const [wx, wy] = L.wegweiser;
  R(x, '#6a4428', wx + 8, wy, 3, 28);
  R(x, '#8a5a32', wx, wy + 2, 18, 11);
  R(x, '#8a5a32', wx + 18, wy + 4, 2, 7); P(x, '#8a5a32', wx + 20, wy + 7);
  R(x, '#f4f8fb', wx, wy + 1, 18, 1);
  R(x, '#2a2a32', wx + 4, wy + 5, 9, 2); R(x, '#2a2a32', wx + 6, wy + 7, 5, 2); R(x, '#2a2a32', wx + 5, wy + 9, 7, 1);
  P(x, '#2a2a32', wx + 3, wy + 5);
  // Christbaum
  const [bx, by, bw, bh] = L.baum;
  const mitte = bx + bw / 2;
  R(x, '#5a3420', mitte - 3, by + bh - 12, 6, 12);
  for (let j = 0; j < bh - 12; j++) {
    const stufe = (j % 22) / 22;
    const w = Math.round((4 + (j / (bh - 12)) * (bw / 2 - 4)) * (0.65 + stufe * 0.35));
    R(x, '#2e6a4a', mitte - w, by + j, w * 2, 1);
    R(x, '#3e7e5a', mitte - w, by + j, Math.max(1, Math.round(w * 0.6)), 1);
    if (stufe > 0.85) R(x, '#f4f8fb', mitte - w, by + j, w * 2, 1);
  }
  R(x, '#e7b84a', mitte - 1, by - 5, 3, 5); R(x, '#e7b84a', mitte - 3, by - 3, 7, 1); P(x, '#fff2b0', mitte, by - 4);
  const kugeln = [[-10, 30, '#c8323c'], [9, 44, '#3d6db5'], [-14, 62, '#e7b84a'], [14, 74, '#c8323c'], [-4, 84, '#3d6db5'], [5, 18, '#e7b84a']];
  for (const [dx, dy, f] of kugeln) { kreis(x, f, mitte + dx, by + dy, 2); P(x, '#ffffff', mitte + dx - 1, by + dy - 1); }
  // Brunnen
  const [qx, qy, qw, qh] = L.brunnen;
  R(x, '#6a4428', qx + 2, qy - 24, 3, 26); R(x, '#6a4428', qx + qw - 5, qy - 24, 3, 26);
  for (let j = 0; j < 7; j++) R(x, '#5a2a22', qx - 2 + j, qy - 30 + j, qw + 4 - j * 2, 1);
  R(x, '#f4f8fb', qx - 3, qy - 32, qw + 6, 3);
  R(x, '#4a2c18', qx + 4, qy - 18, qw - 8, 2);
  R(x, '#8a8a8a', qx + qw / 2, qy - 16, 1, 10);
  R(x, '#8a8a92', qx, qy + 4, qw, qh - 4);
  for (let j = qy + 6; j < qy + qh; j += 5) for (let i = qx + ((j / 5) % 2) * 5; i < qx + qw; i += 10) R(x, '#9a9aa2', i, j, 9, 4);
  ellipse(x, '#aaaab2', qx + qw / 2, qy + 4, qw / 2, 5);
  ellipse(x, '#cfe6f4', qx + qw / 2, qy + 4, qw / 2 - 4, 3);
  R(x, '#f4f8fb', qx - 1, qy + 1, qw + 2, 2);
  for (let k = 0; k < 8; k++) P(x, '#ffffff', qx + 8 + Math.floor(r() * (qw - 16)), qy + 3 + Math.floor(r() * 3));
  return c;
}

function baumLametta(x, t, vereist) {
  const [bx, by, bw] = LAGE2.hof.baum;
  const mitte = bx + bw / 2;
  for (const [y0, b] of [[26, 10], [48, 16], [70, 21]]) {
    for (let i = -b; i <= b; i++) {
      const y = by + y0 + Math.round(Math.abs(i) * 0.25 + Math.sin(i * 0.5) * 1.2);
      const glanz = ((i + Math.floor(t * 6)) % 7 + 7) % 7 === 0;
      P(x, glanz ? '#ffffff' : (vereist ? '#a8d0ea' : '#d8dce4'), mitte + i, y);
      if (i % 2 === 0) P(x, vereist ? '#cfe6f4' : '#b8bcc8', mitte + i, y + 1);
      if (vereist && i % 5 === 0) R(x, '#e6f4fc', mitte + i, y + 1, 1, 3);
    }
  }
}

// Herr Frost, der Schneemann
function frostBild(verwirrt) {
  const { c, x } = leinwand(28, 44);
  ellipse(x, '#f4f8fb', 14, 35, 11, 8);
  ellipse(x, '#f4f8fb', 14, 22, 8, 6);
  ellipse(x, '#ffffff', 14, 12, 6, 5);
  R(x, '#dce6ee', 6, 39, 16, 2);
  R(x, '#dce6ee', 8, 25, 12, 1);
  // Hut
  R(x, '#2a2a32', 8, 6, 12, 2);
  R(x, '#2a2a32', 10, 0, 8, 6);
  R(x, '#c8323c', 10, 4, 8, 1);
  // Gesicht
  if (verwirrt) { R(x, '#1a1a1a', 11, 10, 2, 1); R(x, '#1a1a1a', 16, 11, 2, 1); } else { P(x, '#1a1a1a', 12, 10); P(x, '#1a1a1a', 16, 10); }
  R(x, '#e8822a', 14, 12, 4, 1); P(x, '#e8822a', 18, 12);
  for (let i = 0; i < 4; i++) P(x, '#3a3a3a', 11 + i * 2, 15 - (i === 1 || i === 2 ? 0 : 1));
  // Schal
  R(x, '#3f8f4a', 8, 16, 13, 3);
  R(x, '#2b6636', 17, 18, 3, 7);
  // Knöpfe und Arme
  P(x, '#2a2a2a', 14, 21); P(x, '#2a2a2a', 14, 24); P(x, '#2a2a2a', 14, 31); P(x, '#2a2a2a', 14, 35);
  linie(x, '#6a4428', 6, 21, 0, 15); linie(x, '#6a4428', 1, 16, 0, 13);
  linie(x, '#6a4428', 22, 21, 27, 17); linie(x, '#6a4428', 26, 18, 27, 15);
  if (verwirrt) { R(x, '#9ad0f0', 5, 28, 1, 2); R(x, '#9ad0f0', 22, 26, 1, 2); }
  umriss(c);
  return c;
}

// Huhu, die Archiv-Eule
function huhuSitzt(augenGross) {
  const { c, x } = leinwand(16, 18);
  ellipse(x, '#8a6a4a', 8, 11, 6, 6);
  ellipse(x, '#e8dcc0', 8, 12, 4, 4);
  for (let j = 10; j < 16; j += 2) for (let i = 6; i < 11; i += 2) P(x, '#b8a888', i, j);
  R(x, '#8a6a4a', 3, 3, 10, 6);
  P(x, '#8a6a4a', 3, 2); P(x, '#8a6a4a', 12, 2); P(x, '#6a4a32', 3, 1); P(x, '#6a4a32', 12, 1);
  const r = augenGross ? 2 : 1;
  kreis(x, '#fff2b0', 6, 6, r + 1); kreis(x, '#fff2b0', 10, 6, r + 1);
  kreis(x, '#1a1212', 6, 6, r - 1 < 0 ? 0 : r - 1); kreis(x, '#1a1212', 10, 6, r - 1 < 0 ? 0 : r - 1);
  P(x, '#e7a03a', 8, 8);
  R(x, '#6a4a32', 2, 9, 2, 6); R(x, '#6a4a32', 12, 9, 2, 6);
  R(x, '#e7a03a', 6, 16, 1, 2); R(x, '#e7a03a', 9, 16, 1, 2);
  umriss(c);
  return c;
}

function huhuFliegt(bildNr) {
  const { c, x } = leinwand(26, 14);
  ellipse(x, '#8a6a4a', 13, 8, 4, 4);
  ellipse(x, '#e8dcc0', 13, 9, 2, 2);
  R(x, '#8a6a4a', 10, 3, 7, 4);
  P(x, '#fff2b0', 11, 4); P(x, '#fff2b0', 15, 4); P(x, '#e7a03a', 13, 6);
  const hoch = bildNr === 0;
  for (let i = 0; i < 9; i++) {
    const dy = hoch ? -Math.floor(i / 2) : Math.floor(i / 3);
    R(x, '#6a4a32', 9 - i, 7 + dy, 1, 3);
    R(x, '#6a4a32', 17 + i, 7 + dy, 1, 3);
    if (i % 2 === 0) { P(x, '#b8a888', 9 - i, 9 + dy); P(x, '#b8a888', 17 + i, 9 + dy); }
  }
  umriss(c);
  return c;
}

// ---------- Archiv ----------

function archiv() {
  const { c, x } = leinwand(W, H);
  const r = zufall(83);
  const L = LAGE2.archiv;
  // Steinwand
  R(x, '#4a4248', 0, 0, W, L.boden);
  for (let j = 0; j < L.boden; j += 7) {
    for (let i = ((j / 7) % 2) * 8; i < W; i += 16) {
      R(x, '#564e54', i, j, 15, 6);
      R(x, '#625a60', i, j, 15, 1);
    }
  }
  // Fenster mit Lichtstrahl
  const [fx, fy, fw, fh] = L.fenster;
  R(x, '#2a2228', fx - 2, fy - 2, fw + 4, fh + 4);
  R(x, '#cfe0ec', fx, fy, fw, fh);
  R(x, '#2a2228', fx + fw / 2 - 1, fy, 2, fh); R(x, '#2a2228', fx, fy + fh / 2 - 1, fw, 2);
  x.save(); x.globalAlpha = 0.08; x.fillStyle = '#fff4d0';
  for (let j = 0; j < 80; j++) x.fillRect(fx + Math.round(j * 0.35), fy + fh + j, fw, 1);
  x.restore();
  // Dielen
  dielen(x, L.boden, r, ['#3a2416', '#54341e', '#5e3c24', '#6e4a2e']);
  // Balken oben, Nest im Dunkel
  R(x, '#2a1a10', 0, 0, W, 10);
  R(x, '#5a3a22', 0, 10, W, 6);
  R(x, '#6e4a2e', 0, 10, W, 1);
  R(x, '#3e2616', 0, 15, W, 1);
  for (const px of [20, 120, 270]) { R(x, '#4a2e1c', px, 16, 7, L.boden - 16); R(x, '#5e3c24', px, 16, 2, L.boden - 16); }
  for (let k = 0; k < 4; k++) { x.save(); x.globalAlpha = 0.16; ellipse(x, '#0c080a', 243, 22, 52 - k * 10, 14 - k * 3); x.restore(); }
  // Schatten in der Ecke
  for (let j = 0; j < 30; j++) raster(x, '#2a2026', 318 - j * 2, L.boden + j, j * 2 + 2, 1, j);
  // Regale voller Bücher
  for (const [rx, ry, rw, rh] of [L.regalLinks, L.regalRechts]) {
    const boeden = [];
    for (let b = 18; b < rh; b += 22) boeden.push(b);
    brettRegal(x, rx, ry, rw, rh, boeden);
    const farben = ['#8a2a2a', '#2a4a7a', '#3a6a3a', '#7a5a2a', '#5a3a6a', '#8a6a3a', '#2a5a5a'];
    for (const b of boeden) {
      let i = rx + 4;
      while (i < rx + rw - 6) {
        const bw = 3 + Math.floor(r() * 3), bh = 10 + Math.floor(r() * 7);
        const f = farben[Math.floor(r() * farben.length)];
        R(x, f, i, ry + b - bh, bw, bh);
        P(x, '#e7b84a', i + 1, ry + b - bh + 3);
        i += bw + (r() < 0.15 ? 3 : 0);
      }
    }
  }
  // Stapel und Schriftrollen
  for (let k = 0; k < 5; k++) R(x, ['#8a2a2a', '#2a4a7a', '#7a5a2a', '#3a6a3a', '#e8dcc0'][k], 90 + (k % 2), 118 - k * 3, 18, 3);
  ellipse(x, '#e8dcc0', 238, 120, 6, 2); ellipse(x, '#d8c8a8', 244, 117, 5, 2);
  // Pult
  const [px, py, pw, ph] = L.pult;
  R(x, '#5e3c24', px + 10, py + 6, 10, ph - 6);
  R(x, '#4a2e1c', px + 4, py + ph - 3, 22, 3);
  for (let j = 0; j < 8; j++) R(x, '#6e4a2e', px - 2 + j * 0.3, py - 2 + j, pw + 4, 1);
  R(x, '#86583a', px - 2, py - 2, pw + 4, 1);
  // Ecke: Spinnweben und Besen
  const [ex, ey] = L.ecke;
  linie(x, '#8a8a92', 300, 16, 318, 30); linie(x, '#8a8a92', 306, 16, 318, 24); linie(x, '#8a8a92', 310, 20, 314, 16);
  R(x, '#7a5a3a', 306, 70, 2, 54); for (let i = 0; i < 8; i++) R(x, '#c8a860', 302 + i, 120, 1, 8);
  for (let k = 0; k < 12; k++) P(x, '#6a5a4a', ex + Math.floor(r() * 40), ey + 4 + Math.floor(r() * 20));
  bogen(x, ...L.tuer, '#2a1e18');
  R(x, '#cfe0ec', L.tuer[0] + 4, L.tuer[1] + 10, L.tuer[2] - 8, L.tuer[3] - 10);
  R(x, '#eef4f8', L.tuer[0] + 4, L.tuer[1] + L.tuer[3] - 16, L.tuer[2] - 8, 16);
  lampe(x, 176, 16);
  return c;
}

function buchBild(x, X, Y) {
  R(x, '#6a1e2a', X, Y + 2, 26, 6);
  R(x, '#f4efe6', X + 1, Y, 24, 4);
  R(x, '#d8d0c0', X + 12, Y, 2, 4);
  R(x, '#e7b84a', X, Y + 6, 26, 1);
}

function nestBild(x, X, Y, licht) {
  ellipse(x, licht ? '#8a6a3a' : '#2e2218', X + 20, Y + 8, 19, 5);
  for (let i = 0; i < 38; i += 3) linie(x, licht ? '#a8844a' : '#3a2a1e', X + 2 + i, Y + 4 + (i % 4), X + 6 + i, Y + 11 - (i % 3));
  if (licht) {
    P(x, '#e7b84a', X + 10, Y + 3); P(x, '#c8c8d0', X + 16, Y + 2); R(x, '#f4efe6', X + 24, Y + 1, 5, 3); P(x, '#c8323c', X + 31, Y + 3);
  } else {
    if (Math.floor(Date.now() / 400) % 5 === 0) P(x, '#c8c8d0', X + 16, Y + 2);
  }
}

// ---------- Schmiede ----------

// Färbt ein Rechteck halbdurchsichtig ein, Zeile für Zeile von a0 nach a1.
function verlauf(x, farbe, X, Y, w, h, a0, a1) {
  x.save();
  for (let j = 0; j < h; j++) {
    x.globalAlpha = a0 + (a1 - a0) * (h > 1 ? j / (h - 1) : 0);
    R(x, farbe, X, Y + j, w, 1);
  }
  x.restore();
}

function schmiede() {
  const { c, x } = leinwand(W, H);
  const r = zufall(97);
  const L = LAGE2.schmiede;
  // Wand aus unregelmäßigen Bruchsteinen
  R(x, '#2a2226', 0, 12, W, L.boden - 12);
  const toene = ['#463c40', '#4c4246', '#52484c', '#40373a', '#4a3e3e'];
  for (let j = 13; j < L.boden; j += 8) {
    let i = -Math.floor(r() * 16);
    while (i < W) {
      const w = 13 + Math.floor(r() * 13);
      R(x, toene[Math.floor(r() * toene.length)], i, j, w - 1, 7);
      R(x, '#5a5054', i, j, w - 1, 1);
      R(x, '#3a3134', i, j + 6, w - 1, 1);
      if (r() < 0.4) P(x, '#342c30', i + 2 + Math.floor(r() * (w - 5)), j + 2 + Math.floor(r() * 3));
      i += w;
    }
  }
  // Ruß: oben dunkler, unten an der Wand Schatten
  verlauf(x, '#120c0e', 0, 13, W, 18, 0.55, 0);
  verlauf(x, '#120c0e', 0, 112, W, 14, 0, 0.4);
  decke(x, r, '#241a14');

  // Esse: Kamin, Haube, Rückwand, Herd
  const [ex, ey] = L.esse;
  const mx = ex + 39; // Mitte der Esse
  R(x, '#3a2420', mx - 13, 0, 26, 24);
  for (let j = 0; j < 24; j += 4) {
    for (let i = mx - 13 + ((j / 4) % 2) * 4; i < mx + 13; i += 8) R(x, '#4a2c24', i, j, Math.min(7, mx + 13 - i), 3);
  }
  verlauf(x, '#100a0a', mx - 13, 0, 26, 10, 0.5, 0);
  // Haube aus genietetem Blech
  for (let j = 0; j < 30; j++) {
    const y = 22 + j;
    const half = Math.round(17 + j * 0.9);
    const x0 = mx - half, w = half * 2;
    R(x, '#5e5650', x0, y, w, 1);
    R(x, '#4c4440', x0 + Math.round(w * 0.68), y, Math.round(w * 0.32), 1);
    P(x, '#7a706a', x0, y);
    P(x, '#3a3430', x0 + w - 1, y);
    if (j % 9 === 4) {
      R(x, '#4a423e', x0 + 1, y, w - 2, 1);
      for (let k = x0 + 3; k < x0 + w - 2; k += 6) P(x, '#8a807a', k, y - 1);
    }
  }
  verlauf(x, '#1a1416', mx - 26, 22, 52, 10, 0.45, 0);
  R(x, '#6e6660', mx - 46, 51, 92, 3);
  R(x, '#8a827c', mx - 46, 51, 92, 1);
  R(x, '#2e2826', mx - 46, 54, 92, 1);
  // Rückwand der Feuerstelle: rußige Ziegel mit Glutschein
  R(x, '#2a1c1a', ex + 6, 55, 66, 28);
  for (let j = 55; j < 83; j += 5) {
    for (let i = ex + 6 + ((j / 5) % 2) * 5; i < ex + 72; i += 10) R(x, '#4a2620', i, j, Math.min(9, ex + 72 - i), 4);
  }
  verlauf(x, '#100a0a', ex + 6, 55, 66, 14, 0.6, 0);
  verlauf(x, '#c0502a', ex + 6, 66, 66, 17, 0, 0.25);
  // Herd aus Ziegeln
  const hx0 = ex + 2, hx1 = ex + 76, hy0 = 86;
  R(x, '#3a2220', hx0, hy0, hx1 - hx0, L.boden - hy0);
  for (let j = hy0; j < L.boden; j += 5) {
    for (let i = hx0 + ((j / 5) % 2) * 5 - 5; i < hx1; i += 10) {
      const a = Math.max(hx0, i), b = Math.min(hx1, i + 9);
      if (b <= a) continue;
      R(x, r() < 0.3 ? '#6e3424' : '#7a3a2a', a, j, b - a, 4);
      R(x, '#8e4a34', a, j, b - a, 1);
    }
  }
  R(x, '#5a2a1e', hx1 - 3, hy0, 3, L.boden - hy0);
  // Steinplatte obendrauf
  R(x, '#5a504a', ex, 82, 78, 4);
  R(x, '#8a807a', ex, 82, 78, 1);
  R(x, '#2e2624', ex, 86, 78, 1);
  // Feuerloch mit Kohlen und Asche
  R(x, '#140c0a', ex + 10, 87, 58, 15);
  verlauf(x, '#5a2414', ex + 10, 88, 58, 14, 0, 0.6);
  for (let i = 0; i < 58; i++) {
    R(x, r() < 0.5 ? '#2a2422' : '#3a3432', ex + 10 + i, 100, 1, 2);
    if (r() < 0.25) P(x, '#5a5250', ex + 10 + i, 101);
  }
  // Aschenloch unten
  const ax0 = ex + 28, aw0 = 22;
  R(x, '#1a1210', ax0, 108, aw0, 18);
  for (let i = 0; i < aw0; i++) {
    const t = Math.abs(i - (aw0 - 1) / 2) / ((aw0 - 1) / 2);
    R(x, '#7a3a2a', ax0 + i, 106, 1, 2 + Math.round(t * t * 4));
  }
  for (let i = 0; i < aw0; i += 2) P(x, '#4a4240', ax0 + i + (i % 4 ? 1 : 0), 124);
  // Düsenrohr rechts in den Herd
  R(x, '#3a3a42', hx1 - 4, 109, 6, 3);
  R(x, '#5a5a62', hx1 - 4, 109, 6, 1);

  // Werkzeugbrett: Zange, zwei Hämmer, leerer Haken, Feile
  const [wx, wy] = L.werkzeug;
  R(x, '#5e3c24', wx, wy, 44, 4); R(x, '#7a5232', wx, wy, 44, 1); R(x, '#3a2416', wx, wy + 4, 44, 1);
  linie(x, '#6a6a74', wx + 3, wy + 5, wx + 6, wy + 27);
  linie(x, '#8a8a94', wx + 7, wy + 5, wx + 4, wy + 27);
  R(x, '#4a4a54', wx + 2, wy + 26, 7, 2);
  R(x, '#5a5a66', wx + 10, wy + 5, 9, 4); R(x, '#8a8a96', wx + 10, wy + 5, 9, 1); R(x, '#3a3a44', wx + 10, wy + 8, 9, 1);
  R(x, '#7a4a2a', wx + 13, wy + 9, 2, 17); P(x, '#5a3420', wx + 14, wy + 12);
  R(x, '#5a5a66', wx + 21, wy + 5, 6, 3); R(x, '#8a8a96', wx + 21, wy + 5, 6, 1);
  R(x, '#7a4a2a', wx + 23, wy + 8, 2, 13);
  // heller Abdruck des fehlenden Glückshammers
  R(x, '#5e5458', wx + 28, wy + 7, 10, 4);
  R(x, '#5e5458', wx + 32, wy + 11, 2, 15);
  R(x, '#9a9aa4', wx + 32, wy + 4, 1, 3); P(x, '#9a9aa4', wx + 33, wy + 7); P(x, '#9a9aa4', wx + 34, wy + 6);
  R(x, '#7a4a2a', wx + 40, wy + 5, 2, 5); R(x, '#7a7a84', wx + 40, wy + 10, 2, 14); P(x, '#a0a0aa', wx + 40, wy + 12);

  // Hufeisen über der Tür (Öffnung nach oben, das bringt Glück)
  R(x, '#8a8a94', 8, 29, 2, 6); R(x, '#8a8a94', 15, 29, 2, 6); R(x, '#8a8a94', 9, 34, 7, 2);
  P(x, '#b0b0ba', 8, 29); P(x, '#b0b0ba', 15, 29); P(x, '#3a3a42', 12, 35);
  // Kette mit Haken von der Decke
  for (let j = 13; j < 36; j++) P(x, j % 3 === 0 ? '#7a7a84' : '#4a4a52', 206, j);
  P(x, '#7a7a84', 206, 36); P(x, '#7a7a84', 207, 37); P(x, '#7a7a84', 208, 36);
  // kleines Fenster
  fenster(x, 274, 24, 24, 20);
  verlauf(x, '#cfe0ec', 270, 49, 32, 40, 0.12, 0);
  // Regal mit Hufeisen
  const [sx, sy, sw] = L.regal;
  R(x, '#5e3c24', sx, sy, sw, 4); R(x, '#86583a', sx, sy, sw, 1); R(x, '#3a2416', sx, sy + 4, sw, 1);
  R(x, '#4a2e1c', sx + 4, sy + 5, 2, 6); R(x, '#4a2e1c', sx + sw - 6, sy + 5, 2, 6);
  for (let k = 0; k < 2; k++) {
    const hx = sx + 28 + k * 12;
    R(x, '#8a8a94', hx, sy - 8, 2, 8); R(x, '#8a8a94', hx + 6, sy - 8, 2, 8); R(x, '#8a8a94', hx, sy - 2, 8, 2);
    P(x, '#b0b0ba', hx, sy - 8); P(x, '#b0b0ba', hx + 6, sy - 8);
  }
  R(x, '#3a3a42', sx + 4, sy - 5, 14, 5); R(x, '#5a5a62', sx + 4, sy - 5, 14, 1); // Eisenkasten
  // Eisenstangen in der Ecke
  linie(x, '#4a4a56', 306, 70, 304, 125); linie(x, '#6a6a76', 307, 70, 305, 125);
  linie(x, '#4a4a56', 311, 66, 311, 125); linie(x, '#7a7a86', 312, 66, 312, 125);
  linie(x, '#4a4a56', 315, 74, 317, 125);

  // Boden aus Steinplatten, vor dem Herd Ruß und Asche
  fliesenBoden(x, L.boden, ['#1e1818', '#3a3230', '#443a36']);
  R(x, '#1a1414', 0, L.boden, W, 1);
  verlauf(x, '#141010', ex - 4, L.boden + 1, 88, 10, 0.55, 0);

  // Wassertrog mit Zange
  R(x, '#2a1a10', 138, 137, 25, 14);
  R(x, '#6a4428', 139, 138, 23, 12);
  for (let i = 142; i < 162; i += 4) R(x, '#5a3820', i, 139, 1, 11);
  R(x, '#3a3a42', 139, 140, 23, 1); R(x, '#3a3a42', 139, 147, 23, 1);
  R(x, '#2a4a6a', 140, 138, 21, 2); R(x, '#8a5a34', 139, 137, 23, 1);
  P(x, '#7aa0c0', 144, 138); P(x, '#7aa0c0', 152, 139); P(x, '#7aa0c0', 157, 138);
  linie(x, '#6a6a74', 158, 138, 164, 129); linie(x, '#8a8a94', 159, 138, 165, 130);

  // Amboss auf dem Holzklotz
  const [ax, ay, aw] = L.amboss;
  verlauf(x, '#000000', ax, ay + 21, 32, 3, 0.35, 0.1);
  // Baumstumpf: unten mit Wurzelansatz breiter, Rinde mit unregelmäßigen Furchen
  for (let j = 0; j < 14; j++) {
    const breit = j < 11 ? 20 : 20 + (j - 10) * 2;
    const x0 = ax + 16 - breit / 2;
    R(x, '#2a1a10', x0 - 1, ay + 9 + j, breit + 2, 1);
    R(x, '#5a3a22', x0, ay + 9 + j, breit, 1);
    P(x, '#7a5232', x0, ay + 9 + j);
    P(x, '#3a2416', x0 + breit - 1, ay + 9 + j);
  }
  for (const [k, a, l] of [[4, 1, 9], [8, 3, 10], [12, 0, 8], [15, 4, 9], [18, 2, 11]]) R(x, '#4a2e1c', ax + 6 + k, ay + 9 + a, 1, l);
  R(x, '#8a6a48', ax + 6, ay + 9, 20, 1);
  R(x, '#2e2e3a', ax + 3, ay + 7, 26, 2);
  R(x, '#3e3e4a', ax + 5, ay + 7, 22, 1);
  R(x, '#3e3e4a', ax + 10, ay + 4, 12, 3); R(x, '#2e2e3a', ax + 19, ay + 4, 3, 3);
  for (let i = 1; i <= 12; i++) {
    const top = ay + Math.round((i * i) / 70);
    const h = Math.max(1, Math.round(4 * (1 - i / 13)));
    R(x, '#4a4a58', ax - i, top, 1, h);
    P(x, '#7a7a8a', ax - i, top);
  }
  R(x, '#4a4a58', ax, ay, aw, 4);
  R(x, '#9a9aaa', ax, ay, aw, 1);
  R(x, '#2e2e3a', ax, ay + 3, aw, 1);
  R(x, '#4a4a58', ax + aw, ay + 1, 3, 2); R(x, '#2e2e3a', ax + aw, ay + 3, 3, 1);
  P(x, '#1a1a22', ax + aw - 6, ay + 1); P(x, '#1a1a22', ax + aw - 5, ay + 1);
  P(x, '#c8c8d4', ax + 6, ay); P(x, '#c8c8d4', ax + 18, ay);

  // Drechselbank an der rechten Wand: Bett auf zwei Holzböcken, links der Spindelstock mit
  // Riemenscheibe und Tretpedal, rechts der Reitstock, dazwischen die Handauflage.
  drechselbankStatisch(x, r);

  // Tür zum Hof
  bogen(x, ...L.tuer, '#2a1e18');
  R(x, '#cfe0ec', L.tuer[0] + 4, L.tuer[1] + 10, L.tuer[2] - 8, L.tuer[3] - 10);
  R(x, '#eef4f8', L.tuer[0] + 4, L.tuer[1] + L.tuer[3] - 16, L.tuer[2] - 8, 16);
  verlauf(x, '#cfe0ec', L.tuer[0] + 22, L.boden + 1, 14, 6, 0.18, 0);
  return c;
}

function drechselbankStatisch(x, r) {
  const [dx, dy, dw] = LAGE2.schmiede.drechselbank;
  const bett = dy + 14;
  verlauf(x, '#000000', dx - 2, dy + 30, dw + 4, 3, 0.35, 0.05);
  // Böcke: schräge Beine, Querstrebe
  for (const bx of [dx + 6, dx + dw - 10]) {
    linie(x, '#3a2416', bx, bett + 4, bx - 3, dy + 31);
    linie(x, '#5e3c24', bx + 1, bett + 4, bx - 2, dy + 31);
    linie(x, '#3a2416', bx + 4, bett + 4, bx + 7, dy + 31);
    linie(x, '#6e4a2e', bx + 5, bett + 4, bx + 8, dy + 31);
    R(x, '#4a2e1c', bx - 1, dy + 24, 8, 2);
  }
  // Tretpedal mit Schnur zur Riemenscheibe
  R(x, '#4a2e1c', dx + 2, dy + 28, 18, 2); R(x, '#6e4a2e', dx + 2, dy + 28, 18, 1);
  linie(x, '#c8b898', dx + 9, dy + 6, dx + 15, dy + 28);
  // Bett: zwei Holzwangen
  R(x, '#2a1a10', dx - 1, bett - 1, dw + 2, 6);
  R(x, '#7a5232', dx, bett, dw, 4);
  R(x, '#946640', dx, bett, dw, 1);
  R(x, '#4a2e1c', dx, bett + 2, dw, 1);
  for (let i = dx + 3; i < dx + dw - 2; i += 9) P(x, '#5e3c24', i, bett + 3);
  // Spindelstock (Eisen) mit Riemenscheibe
  R(x, '#1e1e26', dx + 1, dy + 1, 13, bett - dy);
  R(x, '#4a4a58', dx + 2, dy + 2, 11, bett - dy - 2);
  R(x, '#6a6a7a', dx + 2, dy + 2, 11, 1);
  R(x, '#33333e', dx + 10, dy + 3, 3, bett - dy - 3);
  kreis(x, '#1e1e26', dx + 7, dy + 7, 5);
  kreis(x, '#6a5a3a', dx + 7, dy + 7, 4);
  kreis(x, '#3a3226', dx + 7, dy + 7, 1);
  R(x, '#8a8a96', dx + 14, dy + 7, 4, 3); // Spitze, auf der das Holz sitzt
  // Reitstock rechts
  const rx = dx + dw - 12;
  R(x, '#1e1e26', rx - 1, dy + 4, 10, bett - dy - 3);
  R(x, '#4a4a58', rx, dy + 5, 8, bett - dy - 5);
  R(x, '#6a6a7a', rx, dy + 5, 8, 1);
  R(x, '#8a8a96', rx - 4, dy + 7, 4, 3);
  R(x, '#8a8a96', rx + 9, dy + 8, 3, 1);
  kreis(x, '#2a2a34', rx + 12, dy + 8, 3); P(x, '#8a8a96', rx + 12, dy + 8);
  // Handauflage
  R(x, '#2a2a34', dx + 28, dy + 12, 2, 3);
  R(x, '#5a5a66', dx + 20, dy + 11, 18, 2); R(x, '#8a8a96', dx + 20, dy + 11, 18, 1);
  // ein Häufchen Späne zwischen den Böcken
  const span = ['#c8a068', '#b08a58', '#d8b276'];
  for (let k = 0; k < 9; k++) {
    const sx = dx + 20 + Math.floor(r() * 16), sy = dy + 27 + Math.floor(r() * 3);
    P(x, span[k % 3], sx, sy); if (k % 3 === 0) P(x, span[(k + 1) % 3], sx + 1, sy - 1);
  }
}

// Holz auf der Drechselbank: ein roher Klotz, solange noch etwas zu drechseln ist.
function drechselHolz(x, t, aktiv) {
  const [dx, dy] = LAGE2.schmiede.drechselbank;
  const y = dy + 6;
  R(x, '#5a3a20', dx + 18, y, 26, 6);
  R(x, '#b08048', dx + 18, y, 26, 5);
  R(x, '#c89a5a', dx + 18, y + 1, 26, 1);
  R(x, '#8a6034', dx + 18, y + 4, 26, 1);
  if (aktiv) for (let i = 0; i < 26; i += 5) P(x, '#7a5230', dx + 18 + ((i + Math.floor(t * 30)) % 26), y + 2);
}

// Fertige Drechselteile, aufrecht an die Wand neben der Drechselbank gelehnt: Griff, Strebe,
// Zapfen (so viele, wie schon fertig sind).
function drechselTeileRegal(x, n) {
  const sx = 238, sy = 128; // Fußpunkt an der Wand
  const holz = '#d8ac6c', dunkel = '#8a6034', hell = '#f2d6a0', rand = '#1b1216';
  if (n >= 1) { // Griff: dick, oben Zwinge
    R(x, rand, sx - 1, sy - 12, 5, 12);
    R(x, holz, sx, sy - 10, 3, 10); R(x, hell, sx, sy - 10, 1, 9); R(x, dunkel, sx + 2, sy - 10, 1, 10);
    R(x, holz, sx + 1, sy - 11, 1, 1); R(x, '#c9962a', sx, sy - 2, 3, 1);
  }
  if (n >= 2) { // Strebe: lang und dünn, zwei Perlen
    R(x, rand, sx + 4, sy - 17, 4, 17);
    R(x, holz, sx + 5, sy - 16, 2, 16); R(x, hell, sx + 5, sy - 16, 1, 16);
    for (const py of [sy - 14, sy - 4]) { R(x, rand, sx + 3, py - 1, 6, 4); R(x, holz, sx + 4, py, 4, 2); P(x, hell, sx + 4, py); }
  }
  if (n >= 3) { // Zapfen: Kopf oben, kurzer Schaft
    R(x, rand, sx + 9, sy - 9, 7, 9);
    R(x, holz, sx + 10, sy - 8, 5, 3); R(x, hell, sx + 10, sy - 8, 2, 1);
    R(x, holz, sx + 11, sy - 5, 3, 5); R(x, dunkel, sx + 13, sy - 5, 1, 5);
  }
}

// ---------- Backstube: Hintertür zum Hof ----------

// Die Backstube aus Kapitel 1, dazu eine Hintertür, die in den verschneiten Hof führt.
function backstubeMitHintertuer() {
  const { c, x } = leinwand(W, H);
  x.drawImage(ORTE.backstube.hintergrund(), 0, 0);
  const [tx, ty, tw, th] = LAGE2.backstube.hintertuer;
  // Rahmen und Türblatt aus kaltem, grauem Holz
  R(x, '#2a1a10', tx - 3, ty - 3, tw + 6, th + 3);
  R(x, '#6a4a32', tx - 2, ty - 2, tw + 4, th + 2);
  R(x, '#7a6a5a', tx, ty, tw, th);
  for (let i = tx + 4; i < tx + tw; i += 5) R(x, '#5e5044', i, ty, 1, th);
  R(x, '#9a8a78', tx + 1, ty + 1, 1, th - 1);
  R(x, '#5e5044', tx, ty + th - 10, tw, 2);
  // Fensterchen: draußen Schnee
  const fx = tx + 5, fy = ty + 5, fw = tw - 10, fh = 12;
  R(x, '#3a2a1e', fx - 1, fy - 1, fw + 2, fh + 2);
  const himmel = ['#9cc4e4', '#b6d4ea', '#d2e4f2'];
  for (let j = 0; j < fh; j++) R(x, himmel[Math.min(2, Math.floor(j / 4))], fx, fy + j, fw, 1);
  R(x, '#f4f8fb', fx, fy + fh - 4, fw, 4);
  R(x, '#ffffff', fx, fy + fh - 5, fw, 1);
  R(x, '#3a2a1e', fx + Math.floor(fw / 2), fy, 1, fh);
  // Eisblumen in den Ecken
  for (const [ex, ey] of [[fx, fy], [fx + fw - 1, fy], [fx, fy + fh - 6]]) { P(x, '#ffffff', ex, ey); P(x, '#e6f4fc', ex + (ex === fx ? 1 : -1), ey + 1); }
  // Riegel und Klinke
  R(x, '#3a3a42', tx + tw - 6, ty + 22, 4, 2); P(x, '#8a8a92', tx + tw - 6, ty + 22);
  // Schneeschicht auf dem Türsturz, Eiszapfen
  R(x, '#f4f8fb', tx - 3, ty - 4, tw + 6, 2);
  for (const [ix, il] of [[2, 3], [7, 2], [13, 4], [19, 2], [23, 3]]) R(x, '#dceef8', tx - 2 + ix, ty - 2, 1, il);
  // Schnee, der unter der Tür hereingeweht ist, und eine Fußmatte
  const by = LAGE.backstube.boden;
  R(x, '#6a5a3a', tx - 4, by, tw + 8, 3);
  for (let i = 0; i < tw + 8; i += 2) P(x, '#4a3a22', tx - 4 + i, by + 1);
  // Schneewehe: an der Schwelle hoch, nach vorn in den Raum flacher auslaufend
  for (let j = 0; j < 7; j++) {
    const halb = tw / 2 - 2 + j * 1.5;
    R(x, j < 2 ? '#ffffff' : '#eef4f8', tx + tw / 2 - halb, by - 1 + j, halb * 2, 1);
    if (j > 1) R(x, '#d6e2ec', tx + tw / 2 - halb, by - 1 + j, 2, 1);
  }
  R(x, '#ffffff', tx + 3, by - 2, tw - 6, 1);
  for (const [px, py] of [[-6, 9], [tw + 4, 8], [tw / 2, 10], [2, 11]]) P(x, '#ffffff', tx + px, by + py);
  // Haken mit Schal neben der Tür: Wer hier rausgeht, geht in die Kälte
  R(x, '#3a3a42', tx + tw + 4, ty + 8, 2, 1);
  R(x, '#3f8f4a', tx + tw + 3, ty + 9, 4, 3);
  R(x, '#2b6636', tx + tw + 3, ty + 12, 2, 12); R(x, '#3f8f4a', tx + tw + 5, ty + 12, 2, 9);
  R(x, '#c8323c', tx + tw + 3, ty + 16, 2, 1); R(x, '#c8323c', tx + tw + 5, ty + 17, 2, 1);
  return c;
}

// ---------- Archiv: Wanduhr ----------

// Kleine Pendeluhr an der Archivwand. Sie geht wie die große Werkstattuhr: Bei jedem Schlag steht
// der große Zeiger auf einer Viertelstunde, und genau dann fliegt Huhu. Die Viertel sind orange.
function archivUhr(x, g, t) {
  const [cx, cy] = LAGE2.archiv.uhr;
  // Gehäuse
  R(x, '#1e140c', cx - 11, cy - 11, 23, 50);
  R(x, '#5e3c24', cx - 10, cy - 10, 21, 48);
  R(x, '#7a5232', cx - 10, cy - 10, 21, 1);
  R(x, '#3e2616', cx + 9, cy - 9, 2, 47);
  // kleine geschnitzte Eule obendrauf
  R(x, '#1e140c', cx - 4, cy - 17, 9, 7);
  R(x, '#7a5a3a', cx - 3, cy - 16, 7, 6);
  P(x, '#7a5a3a', cx - 3, cy - 17); P(x, '#7a5a3a', cx + 3, cy - 17);
  P(x, '#e8c890', cx - 1, cy - 14); P(x, '#e8c890', cx + 1, cy - 14); P(x, '#c9962a', cx, cy - 12);
  // Zifferblatt
  kreis(x, '#c9962a', cx, cy, 9);
  kreis(x, '#f4efe6', cx, cy, 8);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const viertel = k % 3 === 0;
    const rr = viertel ? 6 : 7;
    P(x, viertel ? '#e07a2a' : '#6a5a4a', cx + Math.round(Math.sin(a) * rr), cy - Math.round(Math.cos(a) * rr));
    if (viertel) P(x, '#e07a2a', cx + Math.round(Math.sin(a) * 7), cy - Math.round(Math.cos(a) * 7));
  }
  const z = g.uhrZeit();
  const aM = (z.minute / 60) * Math.PI * 2;
  const aS = ((z.stunde + z.minute / 60) / 12) * Math.PI * 2;
  linie(x, '#2a1a12', cx, cy, cx + Math.round(Math.sin(aS) * 4), cy - Math.round(Math.cos(aS) * 4));
  linie(x, '#8a2a2a', cx, cy, cx + Math.round(Math.sin(aM) * 6), cy - Math.round(Math.cos(aM) * 6));
  P(x, '#2a1a12', cx, cy);
  // Pendelkasten mit Glas
  R(x, '#2a2026', cx - 6, cy + 12, 13, 22);
  R(x, '#3a3440', cx - 5, cy + 13, 11, 20);
  const still = g.seitSchlag() < 2;
  const w = still ? 0 : Math.sin(t * 2.6) * 0.3;
  const px = cx + Math.round(Math.sin(w) * 16), py = cy + 12 + Math.round(Math.cos(w) * 16);
  linie(x, '#c9962a', cx, cy + 13, px, py);
  kreis(x, '#e7b84a', px, py, 2); P(x, '#fff2b0', px - 1, py - 1);
  x.save(); x.globalAlpha = 0.25; R(x, '#cfe0ec', cx - 5, cy + 13, 2, 20); x.restore();
  R(x, '#5e3c24', cx - 7, cy + 34, 15, 3);
  R(x, '#3e2616', cx - 3, cy + 37, 7, 2);
}

// Symbol: drei gedrechselte Holzteile
neueSymbole({
  drechselteile(x) {
    const holz = '#d8ac6c', dunkel = '#8a6034', hell = '#f2d6a0';
    // Griff
    R(x, dunkel, 2, 3, 12, 4); R(x, holz, 2, 3, 12, 3); R(x, hell, 4, 3, 7, 1); R(x, '#c9962a', 1, 4, 1, 2);
    // Strebe mit Perlen
    R(x, holz, 2, 9, 12, 2); R(x, dunkel, 2, 10, 12, 1); R(x, holz, 3, 8, 2, 4); R(x, holz, 11, 8, 2, 4);
    P(x, hell, 3, 8); P(x, hell, 11, 8);
    // Zapfen
    R(x, holz, 4, 12, 4, 3); P(x, hell, 4, 12); R(x, dunkel, 8, 13, 6, 2); R(x, holz, 8, 13, 6, 1);
  },
});

// Blasebalg von der Seite: zwei Bretter, dazwischen Leder in Falten, die Düse zeigt in die Esse.
function blasebalgBild(x, X, Y, zusammen, geflickt) {
  const off = zusammen ? 3 : 7;
  const mitte = Y + 10;
  const len = 28;
  // Gestell
  linie(x, '#3a2416', X + 15, mitte + 2, X + 9, Y + 25);
  linie(x, '#4a2e1c', X + 17, mitte + 2, X + 23, Y + 25);
  R(x, '#3a2416', X + 7, Y + 25, 18, 1);
  // Leder in Falten, hinten weiter offen
  const falte = ['#7a4a2c', '#6a3e24', '#5a3220', '#6a3e24'];
  for (let i = 0; i <= len; i++) {
    const h = Math.round(off * Math.pow(i / len, 0.8)) + 1;
    R(x, falte[i % 4], X + 4 + i, mitte - h, 1, h * 2 + 1);
    if (i % 4 === 0) P(x, '#8a5a38', X + 4 + i, mitte);
  }
  // Bretter
  linie(x, '#b07a4c', X + 3, mitte - 2, X + 5 + len, mitte - off - 2);
  linie(x, '#7a4e2c', X + 3, mitte - 1, X + 5 + len, mitte - off - 1);
  linie(x, '#7a4e2c', X + 3, mitte + 1, X + 5 + len, mitte + off + 1);
  linie(x, '#4a2e1c', X + 3, mitte + 2, X + 5 + len, mitte + off + 2);
  // Griffe
  linie(x, '#5e3c24', X + 5 + len, mitte - off - 2, X + 9 + len, mitte - off - 4);
  linie(x, '#5e3c24', X + 5 + len, mitte + off + 2, X + 9 + len, mitte + off + 4);
  // Düse aus Messing
  R(x, '#6a5a3a', X - 4, mitte - 1, 9, 3);
  R(x, '#c8a050', X - 4, mitte - 1, 9, 1);
  R(x, '#8a7040', X + 3, mitte - 2, 2, 5);
  const h = (i) => Math.round(off * Math.pow(i / len, 0.8));
  const loecher = [[9, -1], [15, 1], [21, -2], [25, 2]];
  for (const [i, d] of loecher) {
    const dy = Math.max(-h(i), Math.min(h(i), d));
    if (!geflickt) P(x, '#f0d8b0', X + 4 + i, mitte + dy);
    else { R(x, '#c89a5a', X + 3 + i, mitte + dy - 1, 3, 2); P(x, '#e8c080', X + 3 + i, mitte + dy - 1); }
  }
}

// Schlittenkufe: Stahlschiene mit Bogen vorne, Holzstreben und Holm. Kaputt: in der Mitte gebrochen.
function kufeBild(x, X, Y, heil) {
  const lang = 76, bruch = 36;
  const sack = (i) => (!heil && i > bruch + 2 ? 2 + Math.round((i - bruch) * 0.03) : 0);
  const luecke = (i) => !heil && i >= bruch - 1 && i <= bruch + 2;
  verlauf(x, '#000000', X + 2, Y + 7, lang - 8, 2, 0.3, 0.15);
  // Holm oben
  for (let i = 3; i < lang - 12; i++) {
    if (luecke(i)) continue;
    const y = Y - 4 + sack(i);
    P(x, '#a06e44', X + i, y); P(x, '#6a4428', X + i, y + 1);
  }
  // Streben
  for (const k of [6, 20, 48, 60]) {
    const y = Y - 3 + sack(k);
    R(x, '#6a4428', X + k, y, 2, 7); P(x, '#8a5a34', X + k, y);
  }
  // Stahlschiene mit Bogen
  for (let i = 0; i < lang; i++) {
    if (luecke(i)) continue;
    const v = i - (lang - 14);
    const hoch = v > 0 ? Math.round((v / 14) ** 2 * 10) : 0;
    const y = Y + 4 - hoch + sack(i);
    P(x, '#d0d0dc', X + i, y);
    P(x, '#8a8a96', X + i, y + 1);
    P(x, '#3a3a46', X + i, y + 2);
  }
  // Einrollung an der Spitze
  const tx = X + lang - 1, ty = Y - 6 + sack(lang - 1);
  P(x, '#d0d0dc', tx, ty - 1); P(x, '#d0d0dc', tx - 1, ty - 2); P(x, '#d0d0dc', tx - 2, ty - 2);
  P(x, '#8a8a96', tx - 3, ty - 1); P(x, '#8a8a96', tx - 3, ty);
  if (!heil) {
    // gezackte Bruchkanten und Splitter
    P(x, '#d0d0dc', X + bruch - 2, Y + 3); P(x, '#3a3a46', X + bruch - 2, Y + 7);
    P(x, '#d0d0dc', X + bruch + 3, Y + 4 + sack(bruch + 3) + 2);
    P(x, '#a06e44', X + bruch - 2, Y - 5); P(x, '#a06e44', X + bruch + 4, Y - 1);
    P(x, '#8a8a96', X + bruch, Y + 9); P(x, '#8a8a96', X + bruch + 2, Y + 8);
  } else {
    for (let k = 0; k < 4; k++) P(x, '#ffffff', X + 8 + k * 16, Y + 4);
  }
}

function zeichnungBild(x, X, Y) {
  R(x, '#e8dcc0', X, Y, 28, 20);
  R(x, '#d8c8a8', X, Y + 19, 28, 1);
  linie(x, '#3a3550', X + 3, Y + 14, X + 22, Y + 14);
  linie(x, '#3a3550', X + 22, Y + 14, X + 25, Y + 9);
  R(x, '#3a3550', X + 6, Y + 6, 14, 6);
  P(x, '#c8323c', X + 25, Y + 3);
}

// ---------- Sammlung ----------

const figurCache = {};
function figurBild(name, f) { if (!figurCache[name]) figurCache[name] = f(); return figurCache[name]; }

export const ORTE2 = {
  hof: {
    hintergrund: () => bild('hof', hof),
    hinten(x, g, t) {
      schnee(x, t, [0, 0, W, 120], 30, 7);
      baumLametta(x, t, !g.flag('lametta_genommen'));
      if (g.flag('lametta_genommen')) {
        // ein paar Reste glitzern noch
        const [bx, by, bw] = LAGE2.hof.baum;
        P(x, '#ffffff', bx + bw / 2 + 4, by + 50);
      }
      if (!g.geloest('eis')) {
        const [qx, qy, qw] = LAGE2.hof.brunnen;
        R(x, '#7a4a2a', qx + qw / 2 - 1, qy - 4, 2, 9);
        R(x, '#6a6a72', qx + qw / 2 - 4, qy - 7, 9, 4);
        R(x, '#8a8a92', qx + qw / 2 - 4, qy - 7, 9, 1);
      }
    },
    frost: (verwirrt) => figurBild(verwirrt ? 'frost2' : 'frost', () => frostBild(verwirrt)),
  },
  archiv: {
    hintergrund: () => bild('archiv', archiv),
    buchBild,
    nestBild,
    huhuSitzt: (gross) => figurBild(gross ? 'huhu2' : 'huhu', () => huhuSitzt(gross)),
    huhuFliegt: (n) => figurBild('huhuF' + n, () => huhuFliegt(n)),
    huhuFliegtLinks: (n) => figurBild('huhuFL' + n, () => gespiegelt(huhuFliegt(n))),
    laterneBild,
    uhr: archivUhr,
  },
  schmiede: {
    hintergrund: () => bild('schmiede', schmiede),
    hinten(x, g, t) {
      const [gx, gy, gw] = LAGE2.schmiede.glut;
      const heiss = g.flag('esse_heiss');
      for (let i = 0; i < gw; i++) {
        const z = Math.sin(t * (heiss ? 7 : 1.5) + i * 1.9);
        R(x, heiss ? (z > 0.3 ? '#ffb040' : '#e0601e') : (z > 0.8 ? '#7a2a1a' : '#3a2a26'), gx + i, gy + 2, 1, 4);
        if (heiss) {
          const h = 3 + Math.round(Math.sin(t * 9 + i * 1.3) * 2 + 2);
          R(x, '#f08a30', gx + i, gy + 2 - h, 1, h);
          if (i % 3 === 0) R(x, '#ffe08a', gx + i, gy + 2 - Math.round(h / 2), 1, Math.round(h / 2));
        }
      }
      if (heiss) {
        x.save(); x.globalAlpha = 0.13 + Math.sin(t * 6) * 0.03;
        ellipse(x, '#ff9040', gx + gw / 2, gy + 6, 56, 30);
        x.restore();
      }
      const [bx, by] = LAGE2.schmiede.blasebalg;
      blasebalgBild(x, bx, by, g.flag('esse_heiss') && Math.sin(t * 3) > 0.5, g.flag('esse_heiss'));
      if (g.geloest('zeigen')) zeichnungBild(x, ...LAGE2.schmiede.zeichnung);
      if (!g.geloest('tee') || g.flag('tasse_zurueck')) {
        const [tx, ty] = LAGE2.schmiede.tasse;
        R(x, '#e8dcc0', tx, ty, 7, 8); R(x, '#e8dcc0', tx + 7, ty + 2, 2, 4); R(x, '#c8323c', tx + 1, ty + 3, 5, 1);
      }
      if (!g.geloest('kufe')) kufeBild(x, ...LAGE2.schmiede.kufe.slice(0, 2), false);
      const teile = Math.min(3, g.zustand.flags.drechsel_teil || 0);
      if (!g.geloest('kufe') && (teile < 3 || g.flag('teile_bei_amboss'))) drechselTeileRegal(x, teile);
      if (teile < 3) drechselHolz(x, t, !!g.overlay);
    },
    kufeBild,
  },
  backstube: {
    hintergrund: () => bild('backstube_hintertuer', backstubeMitHintertuer),
    // Schneeflocken vor dem Fensterchen der Hintertür
    hinten(x, g, t) {
      const [tx, ty, tw] = LAGE2.backstube.hintertuer;
      schnee(x, t, [tx + 5, ty + 5, tw - 10, 8], 3, 4);
    },
  },
  buero: {
    weihnachtsmann: (schlaeft) => figurBild(schlaeft ? 'wm_schlaeft' : 'wm', () => weihnachtsmannImSessel(schlaeft)),
    flasche(x, X, Y) {
      R(x, '#1b1216', X - 1, Y, 16, 9);
      R(x, '#c8323c', X, Y + 1, 12, 7);
      R(x, '#e04a4a', X + 1, Y + 1, 9, 1);
      R(x, '#8e1f2b', X + 12, Y + 3, 2, 3);
      for (let i = 2; i < 10; i += 2) P(x, '#a02530', X + i, Y + 5);
    },
  },
};

export { schein, kiste, raster };
