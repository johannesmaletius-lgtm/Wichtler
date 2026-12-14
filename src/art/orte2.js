// Orte und Figuren für Kapitel 2: Hof, Archiv, Schmiede, dazu Huhu, Herr Frost und Amboss.
// Die Maße stehen in LAGE2, damit Bilder und Klickflächen in kapitel2.js zusammenpassen.
import { W, H, leinwand, R, P, raster, linie, kreis, ellipse, zufall, umriss, gespiegelt } from '../engine/pixel.js';
import { pixelTextMitte } from './schrift.js';
import { weihnachtsmannImSessel } from './figuren.js';
import {
  bild, decke, dielen, fliesenBoden, fenster, tuer, bogen, brettRegal, kiste, lampe, schein, schnee, laterneBild,
} from './orte.js';

export const LAGE2 = {
  hof: {
    haus: [0, 34, 116, 92], tuerBuero: [12, 64, 26, 60], tuerBackstube: [76, 64, 26, 60], fenster: [46, 56, 20, 18],
    baum: [122, 22, 52, 104], brunnen: [196, 100, 44, 28], turm: [250, 6, 54, 120], tuerArchiv: [264, 74, 26, 52],
    wegweiser: [298, 100, 20, 28], boden: 126, frostBaum: [184, 146], frostSchatten: [252, 152],
  },
  archiv: {
    tuer: [0, 40, 26, 82], regalLinks: [32, 18, 78, 104], regalRechts: [198, 34, 66, 88], pult: [138, 98, 30, 30],
    buch: [140, 92, 26, 7], nest: [222, 13, 42, 14], ecke: [272, 124, 44, 30], fenster: [126, 24, 24, 24], boden: 124,
    huhuBuch: [153, 92], huhuEcke: [292, 146],
  },
  schmiede: {
    tuer: [0, 40, 26, 82], esse: [34, 18, 78, 110], glut: [44, 94, 58, 7], blasebalg: [114, 100, 34, 22],
    amboss: [168, 124, 32, 16], werkzeug: [128, 40, 44, 30], regal: [246, 104, 54, 4], tasse: [262, 96, 10, 8],
    zeichnung: [220, 52, 28, 20], kufe: [222, 152, 76, 9], boden: 126, schmied: [220, 152],
  },
  buero: { wm: [166, 88], flasche: [194, 140, 14, 9] },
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
  pixelTextMitte(x, 'BÜRO', L.tuerBuero[0] + 13, L.tuerBuero[1] - 8, '#8a2a2a');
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
  pixelTextMitte(x, 'ARCHIV', tx + 27, ty + 54, '#3a3550');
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

function schmiede() {
  const { c, x } = leinwand(W, H);
  const r = zufall(97);
  const L = LAGE2.schmiede;
  R(x, '#3a3236', 0, 0, W, L.boden);
  for (let j = 0; j < L.boden; j += 8) {
    for (let i = ((j / 8) % 2) * 10; i < W; i += 20) {
      R(x, '#463e42', i, j, 19, 7);
      R(x, '#524a4e', i, j, 19, 1);
      if (r() < 0.3) P(x, '#2e282a', i + Math.floor(r() * 18), j + 3);
    }
  }
  decke(x, r, '#241a14');
  fliesenBoden(x, L.boden, ['#2a2422', '#3e3634', '#48403c']);
  // Esse: Haube, Kamin, Mauerwerk
  const [ex, ey, ew, eh] = L.esse;
  R(x, '#2a2226', ex + 26, 0, 26, ey + 10);
  for (let j = 0; j < 28; j++) R(x, '#5a4a44', ex + 26 - j, ey + 10 + j, 26 + j * 2, 1);
  R(x, '#6a5a54', ex - 2, ey + 38, ew + 4, 3);
  for (let j = ey + 70; j < ey + eh; j += 6) {
    for (let i = ex + ((j / 6) % 2) * 6; i < ex + ew; i += 12) {
      R(x, '#7a3a2a', i, j, 11, 5);
      R(x, '#8a4a34', i, j, 11, 1);
    }
  }
  R(x, '#4a2a22', ex, ey + 70, ew, 2);
  R(x, '#1a1210', ex + 8, ey + 72, ew - 16, 6);
  // Werkzeug an der Wand
  const [wx, wy] = L.werkzeug;
  R(x, '#5e3c24', wx, wy, 44, 3);
  for (let k = 0; k < 4; k++) {
    R(x, '#7a4a2a', wx + 4 + k * 11, wy + 3, 2, 18);
    R(x, '#8a8a92', wx + 1 + k * 11, wy + 19 + (k % 2) * 2, 8, 4);
  }
  linie(x, '#6a6a72', wx + 40, wy + 3, wx + 36, wy + 26); linie(x, '#6a6a72', wx + 42, wy + 3, wx + 44, wy + 26);
  // Regal mit Tasse und Hufeisen
  const [sx, sy, sw] = L.regal;
  R(x, '#5e3c24', sx, sy, sw, 4); R(x, '#86583a', sx, sy, sw, 1);
  R(x, '#4a2e1c', sx + 4, sy + 4, 2, 6); R(x, '#4a2e1c', sx + sw - 6, sy + 4, 2, 6);
  for (let k = 0; k < 2; k++) { const hx = sx + 28 + k * 12; R(x, '#8a8a92', hx, sy - 8, 2, 8); R(x, '#8a8a92', hx + 6, sy - 8, 2, 8); R(x, '#8a8a92', hx, sy - 2, 8, 2); }
  // Amboss
  const [ax, ay, aw] = L.amboss;
  R(x, '#5a3a22', ax + 8, ay + 8, 16, 14);
  R(x, '#3a3a42', ax, ay, aw, 4);
  R(x, '#3a3a42', ax + 6, ay + 4, 20, 4);
  R(x, '#5a5a62', ax, ay, aw, 1);
  for (let i = 0; i < 6; i++) R(x, '#3a3a42', ax - 6 + i, ay + 1, 1, 2);
  // Wassertrog
  R(x, '#5e3c24', 140, 140, 22, 10); R(x, '#4a6a8a', 142, 141, 18, 3);
  bogen(x, ...L.tuer, '#2a1e18');
  R(x, '#cfe0ec', L.tuer[0] + 4, L.tuer[1] + 10, L.tuer[2] - 8, L.tuer[3] - 10);
  R(x, '#eef4f8', L.tuer[0] + 4, L.tuer[1] + L.tuer[3] - 16, L.tuer[2] - 8, 16);
  return c;
}

// Blasebalg: zwei Bretter, dazwischen Leder in Falten, die Düse zeigt in die Esse.
function blasebalgBild(x, X, Y, zusammen, geflickt) {
  const off = zusammen ? 2 : 5;
  const mitte = Y + 10;
  // Leder
  for (let i = 0; i < 26; i++) {
    const h = Math.round((i / 26) * off) + 1;
    R(x, i % 5 === 0 ? '#4a2a18' : '#6a3e24', X + 4 + i, mitte - h, 1, h * 2 + 1);
  }
  // Bretter
  linie(x, '#8a5a32', X + 4, mitte - 1, X + 30, mitte - off - 1);
  linie(x, '#a06e44', X + 4, mitte - 2, X + 30, mitte - off - 2);
  linie(x, '#8a5a32', X + 4, mitte + 1, X + 30, mitte + off + 1);
  linie(x, '#5e3c24', X + 4, mitte + 2, X + 30, mitte + off + 2);
  // Griffe
  R(x, '#5e3c24', X + 30, mitte - off - 3, 4, 2);
  R(x, '#5e3c24', X + 30, mitte + off + 1, 4, 2);
  // Düse
  R(x, '#4a4a52', X - 4, mitte - 1, 9, 3);
  R(x, '#6a6a72', X - 4, mitte - 1, 9, 1);
  // Gestell
  R(x, '#4a2e1c', X + 14, mitte + off + 3, 2, 18 - off);
  R(x, '#4a2e1c', X + 8, Y + 26, 14, 2);
  if (!geflickt) { P(x, '#f0d8b0', X + 12, mitte); P(x, '#f0d8b0', X + 20, mitte + 1); P(x, '#f0d8b0', X + 25, mitte - 1); }
  else { R(x, '#d8b070', X + 11, mitte - 1, 3, 2); R(x, '#d8b070', X + 19, mitte, 3, 2); R(x, '#d8b070', X + 24, mitte - 2, 3, 2); }
}

function kufeBild(x, X, Y, heil) {
  const lang = 76;
  for (let i = 0; i < lang; i++) {
    const hoch = i > lang - 12 ? Math.round(((i - (lang - 12)) / 12) ** 2 * 8) : 0;
    if (!heil && i > 34 && i < 40) continue;
    const dy = !heil && i >= 40 ? 2 : 0;
    R(x, '#8a8a92', X + i, Y + 4 - hoch + dy, 1, 3);
    P(x, '#c8c8d0', X + i, Y + 4 - hoch + dy);
  }
  for (let k = 8; k < lang - 10; k += 16) R(x, '#6a4428', X + k, Y - 2 + (!heil && k > 38 ? 2 : 0), 3, 6);
  if (heil) for (let k = 0; k < 4; k++) P(x, '#ffffff', X + 10 + k * 17, Y + 4);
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
    },
    kufeBild,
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
