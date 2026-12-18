// Hintergründe der Orte. Statisches wird einmal gemalt, Bewegtes in jedem Bild.
// Die Maße stehen in LAGE, damit Bilder und Klickflächen in kapitel1.js zusammenpassen.
import { W, H, leinwand, R, P, raster, raster4, linie, kreis, ellipse, zufall, umriss } from '../engine/pixel.js';
import { pixelText, pixelTextMitte, textBreite } from './schrift.js';
import { figurBilder, weihnachtsmannImSessel } from './figuren.js';

export const LAGE = {
  sockenkammer: {
    fenster: [150, 28, 46, 36], regal: [12, 22, 98, 56], sockenberg: [10, 92, 112, 66], rolle: [126, 100, 14, 52],
    wedel: [206, 46, 14, 44], kiste: [222, 116, 42, 38], spieluhr: [236, 107, 14, 10], tuer: [276, 48, 32, 76],
    rohr: [258, 36, 10, 14], boden: 122,
  },
  vorzimmer: {
    tuerLinks: [6, 48, 30, 76], stempeluhr: [50, 74, 24, 44], schild: [100, 16, 120, 19], tisch: [120, 106, 90, 42],
    schublade: [178, 118, 26, 12], stempel: [186, 95, 9, 12], kissen: [170, 103, 13, 4], papier: [127, 100, 18, 6],
    bueroTuer: [232, 34, 44, 90], rohr: [284, 54, 10, 14], durchgang: [298, 44, 22, 80], boden: 122,
  },
  werkstatt: {
    uhr: [144, 8, 32, 102], werkbank: [16, 92, 108, 30], werkel1: [44, 96], werkel2: [94, 96],
    regal: [190, 20, 84, 58], tuerLinks: [0, 40, 26, 72], tuerRechts: [292, 40, 28, 72], falltuer: [206, 150, 40, 12],
    boden: 110,
  },
  backstube: {
    regal: [14, 14, 64, 96], zimt: [36, 19, 18, 5], gewuerz: [92, 48, 48, 18], tisch: [138, 104, 84, 44],
    schuessel: [164, 94, 28, 11], blech: [196, 99, 22, 6], ofen: [234, 36, 70, 116], tuerLinks: [0, 40, 26, 72], boden: 110,
  },
  lagerkeller: {
    treppe: [4, 18, 68, 106], fenster: [230, 20, 40, 24], formulare: [96, 112, 40, 32], laterne: [181, 103, 10, 15],
    kiste: [170, 118, 32, 28], boden: 124,
  },
  buero: { boden: 120 },
};

// ---------- Bausteine ----------

function decke(x, r, farbe = '#2e1c12') {
  R(x, farbe, 0, 0, W, 12);
  for (let i = 8; i < W; i += 46) {
    R(x, '#24150c', i, 0, 10, 13);
    R(x, '#4a3020', i, 0, 2, 13);
  }
  R(x, '#1e120a', 0, 12, W, 1);
}

function putz(x, y0, y1, farben, r, dichte = 0.08) {
  R(x, farben[1], 0, y0, W, y1 - y0);
  for (let j = y0; j < y1; j++) {
    for (let i = 0; i < W; i++) {
      const z = r();
      if (z < dichte) P(x, farben[0], i, j);
      else if (z > 1 - dichte * 0.6) P(x, farben[2], i, j);
    }
  }
}

function taefelung(x, y0, y1, r, farben = ['#4a2e1c', '#5e3c24', '#6e4a2e']) {
  R(x, farben[1], 0, y0, W, y1 - y0);
  for (let i = 0; i < W; i += 14) {
    R(x, farben[0], i, y0, 1, y1 - y0);
    R(x, farben[2], i + 1, y0 + 2, 1, y1 - y0 - 2);
  }
  R(x, farben[2], 0, y0, W, 2);
  R(x, farben[0], 0, y0 + 2, W, 1);
  for (let k = 0; k < 40; k++) P(x, farben[0], Math.floor(r() * W), y0 + 4 + Math.floor(r() * (y1 - y0 - 5)));
}

function dielen(x, y0, r, farben = ['#4a2c18', '#6a4428', '#7e5432', '#946640']) {
  let y = y0, hoehe = 4;
  while (y < H) {
    const h = Math.min(hoehe, H - y);
    R(x, farben[1 + (Math.floor(y) % 2)], 0, y, W, h);
    R(x, farben[0], 0, y, W, 1);
    let sx = Math.floor(r() * 40);
    while (sx < W) {
      R(x, farben[0], sx, y, 1, h);
      R(x, farben[3], sx + 1, y + 1, 1, Math.max(1, h - 2));
      sx += 30 + Math.floor(r() * 40);
    }
    for (let k = 0; k < 6; k++) P(x, farben[0], Math.floor(r() * W), y + 1 + Math.floor(r() * Math.max(1, h - 1)));
    y += h;
    hoehe = Math.min(12, hoehe + 1);
  }
}

function fliesenBoden(x, y0, farben) {
  let y = y0, h = 5;
  while (y < H) {
    const hh = Math.min(h, H - y);
    const w = Math.round(h * 2.2);
    for (let i = -((y * 3) % w); i < W; i += w) {
      R(x, farben[((i / w) | 0) % 2 === 0 ? 1 : 2], i, y, w - 1, hh - 1);
    }
    R(x, farben[0], 0, y + hh - 1, W, 1);
    y += hh;
    h = Math.min(12, h + 1);
  }
}

function fenster(x, X, Y, w, h) {
  R(x, '#3a2416', X - 3, Y - 3, w + 6, h + 6);
  R(x, '#6e4a2e', X - 2, Y - 2, w + 4, h + 4);
  const himmel = ['#9cc4e4', '#acd0ea', '#bcdaee', '#cce4f2', '#dceef8'];
  for (let j = 0; j < h; j++) R(x, himmel[Math.floor((j / h) * himmel.length)], X, Y + j, w, 1);
  // ferne verschneite Hügel und Tannen
  for (let i = 0; i < w; i++) {
    const hh = Math.round(h * 0.28 + Math.sin(i * 0.15 + X) * 3 + Math.sin(i * 0.05) * 2);
    R(x, '#eef4f8', X + i, Y + h - hh, 1, hh);
    R(x, '#d6e2ec', X + i, Y + h - hh, 1, 1);
  }
  for (let i = 4; i < w - 2; i += 9) {
    const ty = Y + h - Math.round(h * 0.28) - 2;
    for (let k = 0; k < 6; k++) R(x, '#3a6a5a', X + i - Math.floor(k / 2), ty - 5 + k, 1 + Math.floor(k / 2) * 2, 1);
  }
  R(x, '#6e4a2e', X + Math.floor(w / 2) - 1, Y, 2, h);
  R(x, '#6e4a2e', X, Y + Math.floor(h / 2) - 1, w, 2);
  R(x, '#f4f8fb', X - 3, Y + h + 2, w + 6, 2); // Schnee auf dem Sims
  R(x, '#ffffff', X - 2, Y + h + 2, w + 4, 1);
  R(x, '#f4f8fb', X, Y, 4, 2); R(x, '#f4f8fb', X + w - 5, Y, 5, 3);
}

function tuer(x, X, Y, w, h, farbe = '#6a4028', dunkel = '#4a2c18', hell = '#86583a') {
  R(x, '#2a1a10', X - 2, Y - 2, w + 4, h + 2);
  R(x, farbe, X, Y, w, h);
  for (let i = X + 5; i < X + w; i += 6) R(x, dunkel, i, Y, 1, h);
  R(x, hell, X + 1, Y + 1, 1, h - 1);
  R(x, dunkel, X, Y + 10, w, 2);
  R(x, dunkel, X, Y + h - 14, w, 2);
  kreis(x, '#c9962a', X + w - 5, Y + Math.floor(h * 0.55), 1);
}

function bogen(x, X, Y, w, h, innen = '#2a1a12') {
  R(x, '#3a2416', X, Y, w, h);
  R(x, innen, X + 3, Y + 6, w - 6, h - 6);
  for (let i = 0; i < w - 6; i++) {
    const t = Math.abs(i - (w - 6) / 2) / ((w - 6) / 2);
    const d = Math.round(t * t * 6);
    R(x, '#3a2416', X + 3 + i, Y + 6, 1, d);
  }
}

function brettRegal(x, X, Y, w, h, boeden) {
  R(x, '#3e2616', X, Y, w, h);
  R(x, '#4e3220', X + 2, Y, w - 4, h);
  for (const b of boeden) {
    R(x, '#7a5232', X, Y + b, w, 3);
    R(x, '#946640', X, Y + b, w, 1);
    R(x, '#2a180e', X + 2, Y + b + 3, w - 4, 1);
  }
  R(x, '#6e4a2e', X, Y, 3, h);
  R(x, '#6e4a2e', X + w - 3, Y, 3, h);
}

function kiste(x, X, Y, w, h, farben = ['#5a3a20', '#8a6038', '#a07448']) {
  R(x, farben[1], X, Y, w, h);
  for (let j = Y + 5; j < Y + h; j += 6) R(x, farben[0], X, j, w, 1);
  R(x, farben[2], X, Y, w, 2);
  R(x, farben[0], X, Y, 2, h);
  R(x, farben[0], X + w - 2, Y, 2, h);
  linie(x, farben[0], X + 2, Y + h - 1, X + w - 3, Y + 2);
}

function lampe(x, X, Y) {
  R(x, '#2a1a10', X, 0, 1, Y);
  R(x, '#c9962a', X - 3, Y, 7, 3);
  R(x, '#fff0b0', X - 2, Y + 3, 5, 2);
}

function schein(x, cx, cy, rx, ry, farbe = '#ffd890') {
  x.save();
  x.globalAlpha = 0.07;
  for (let k = 1; k <= 3; k++) ellipse(x, farbe, cx, cy, Math.round(rx * k / 3), Math.round(ry * k / 3));
  x.restore();
}

function schnee(x, t, [X, Y, w, h], n = 10, seed = 1) {
  for (let i = 0; i < n; i++) {
    const a = ((i * 97 + seed * 31) % 100) / 100;
    const b = ((i * 53 + seed * 17) % 100) / 100;
    const fx = X + ((a * w + Math.sin(t * 0.9 + i) * 2 + t * 2) % w + w) % w;
    const fy = Y + ((b * h + t * (6 + (i % 3) * 3)) % h);
    P(x, '#ffffff', fx, fy);
  }
}

// ---------- Socken ----------

// Eine Socke, 8 × 11 Pixel: Bündchen oben, Bein, Ferse unten links, Fuß nach rechts.
const SOCKE = [
  'CCCCC...',
  'ccccc...',
  'LMMMS...',
  'LMMMS...',
  'LMMMS...',
  'LMMMS...',
  'LMMMS...',
  'LMMMMMS.',
  'HMMMMMMT',
  'HHMMMMTT',
  '.HHSSST.',
];
const SOCKEN_FARBEN = [
  ['#e0545c', '#c8323c', '#8e2230'],
  ['#5aae62', '#3f8f4a', '#2a6234'],
  ['#5c8ad0', '#3d6db5', '#2a4a82'],
  ['#f2cc5a', '#e2b33c', '#a87e22'],
  ['#f2aac4', '#e58fb0', '#b2607e'],
  ['#ffffff', '#e8e0d0', '#b8ac98'],
  ['#9a7aba', '#7a5a9a', '#54406e'],
];
const sockenCache = {};

// farbe, akzent: Index in SOCKEN_FARBEN. ringel: Streifen am Bein. lage 0–7: gedreht und gespiegelt.
function sockeBild(farbe, akzent, ringel, lage) {
  const key = [farbe, akzent, ringel, lage].join('/');
  if (sockenCache[key]) return sockenCache[key];
  const m = SOCKEN_FARBEN[farbe], a = SOCKEN_FARBEN[akzent];
  const bund = farbe === 5 ? a : SOCKEN_FARBEN[5];
  const quer = lage & 4, fx = lage & 1, fy = lage & 2;
  const sw = 8, sh = 11;
  const w = quer ? sh : sw, h = quer ? sw : sh;
  const { c, x } = leinwand(w + 2, h + 2);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      let z = SOCKE[j][i];
      if (z === '.') continue;
      if (ringel && (j === 3 || j === 5) && 'LMS'.includes(z)) z = 'r' + z;
      const farbeVon = {
        C: bund[1], c: bund[2], L: m[0], M: m[1], S: m[2],
        H: ringel ? a[1] : m[2], T: ringel ? a[1] : m[2],
        rL: a[0], rM: a[1], rS: a[2],
      }[z];
      let px = fx ? sw - 1 - i : i, py = fy ? sh - 1 - j : j;
      if (quer) [px, py] = [py, px];
      P(x, farbeVon, px + 1, py + 1);
    }
  }
  sockenCache[key] = umriss(c, '#2a1a20');
  return sockenCache[key];
}

function sockenberg(x, [sx, sy, sw, sh]) {
  const r = zufall(23);
  const mitte = sx + sw / 2;
  const hoehe = (px) => {
    const rel = (px - mitte) / (sw / 2);
    return sh * Math.sqrt(Math.max(0, 1 - rel * rel)) * (0.9 + 0.1 * Math.sin(px * 0.17));
  };
  const boden = sy + sh;
  // Schatten auf den Dielen
  ellipse(x, '#3a2214', mitte + 2, boden - 1, sw / 2 + 6, 4);
  // Grundform etwas kleiner, damit die Socken den Rand bilden
  for (let i = sx + 2; i < sx + sw - 2; i++) {
    const hh = hoehe(i) * 0.9;
    R(x, '#3a2a30', i, boden - hh, 1, hh);
    R(x, '#2e2026', i, boden - hh * 0.35, 1, hh * 0.35);
  }
  const socken = [];
  for (let y = sy - 1, zeile = 0; y < boden - 6; y += 7, zeile++) {
    for (let px = sx - 2 + (zeile % 2) * 6; px < sx + sw - 4; px += 12) {
      const qx = px + Math.floor(r() * 4), qy = y + Math.floor(r() * 3);
      const lage = Math.floor(r() * 8);
      const [w, h] = lage & 4 ? [11, 8] : [8, 11];
      const oben = boden - hoehe(qx + w / 2);
      if (qy + h / 2 < oben || qx < sx - 2 || qx + w > sx + sw + 2) continue;
      socken.push([qx, qy, lage, Math.floor(r() * 7), Math.floor(r() * 7), r() < 0.3]);
    }
  }
  // Ganz oben eine Socke, die senkrecht aus dem Berg ragt
  socken.push([Math.round(mitte) - 6, sy - 1, 0, 0, 5, true]);
  // Einzelne Socken auf dem Boden davor
  socken.push([sx + 6, boden - 6, 4, 2, 5, false]);
  socken.push([sx + sw - 18, boden - 5, 5, 3, 0, true]);
  socken.push([sx + sw / 2 - 4, boden - 4, 6, 4, 2, false]);
  socken.sort((p, q) => p[1] - q[1]);
  for (const [qx, qy, lage, f, a, ringel] of socken) {
    x.drawImage(sockeBild(f, a === f ? (a + 3) % 7 : a, ringel, lage), Math.round(qx) - 1, Math.round(qy) - 1);
  }
}

// ---------- Sockenkammer ----------

function sockenkammer() {
  const { c, x } = leinwand(W, H);
  const r = zufall(11);
  const L = LAGE.sockenkammer;
  decke(x, r);
  putz(x, 12, 96, ['#a88a64', '#bca07a', '#ccb28c'], r);
  taefelung(x, 96, L.boden, r);
  dielen(x, L.boden, r);
  fenster(x, ...L.fenster);
  // Regal mit Sockenkisten
  brettRegal(x, ...L.regal, [16, 36, 53]);
  const farben = ['#c8323c', '#3f8f4a', '#3d6db5', '#e2b33c', '#e58fb0', '#f4efe6', '#9a5a2a'];
  for (let i = 0; i < 5; i++) {
    for (const by of [4, 24, 42]) {
      const bx = L.regal[0] + 5 + i * 18;
      R(x, '#a07448', bx, L.regal[1] + by, 15, 12);
      R(x, '#86603a', bx, L.regal[1] + by + 11, 15, 1);
      R(x, farben[(i + by) % farben.length], bx + 3, L.regal[1] + by - 2, 4, 3);
      R(x, farben[(i * 3 + by) % farben.length], bx + 8, L.regal[1] + by - 1, 4, 2);
    }
  }
  // Sockenberg: Schatten, dunkle Grundform, darauf einzelne Socken in acht Lagen
  sockenberg(x, L.sockenberg);
  // Ausschusskiste
  kiste(x, ...L.kiste);
  R(x, '#e8dcc0', L.kiste[0] + 2, L.kiste[1] + 12, L.kiste[2] - 4, 10);
  pixelTextMitte(x, 'REJECTS', L.kiste[0] + 21, L.kiste[1] + 15, '#8a2a2a');
  // Spieluhr oben in der Kiste
  const [ux, uy] = L.spieluhr;
  R(x, '#b85f82', ux, uy + 2, 14, 8);
  R(x, '#e58fb0', ux, uy + 2, 14, 2);
  R(x, '#e7b84a', ux + 2, uy + 5, 10, 1);
  R(x, '#1a1212', ux + 9, uy + 6, 2, 2); // das Loch
  R(x, '#86603a', ux + 14, uy + 1, 3, 1); // Deckel schief
  // Haken
  R(x, '#3a3a3a', 211, 48, 3, 2);
  // Sprachrohr
  const [rx, ry] = L.rohr;
  R(x, '#9a7a2a', rx + 4, 12, 2, ry - 12);
  R(x, '#c9962a', rx + 1, ry, 8, 3);
  R(x, '#e7c35a', rx, ry + 3, 10, 3);
  R(x, '#1a1212', rx + 2, ry + 5, 6, 1);
  // Tür
  tuer(x, ...L.tuer);
  // Lampe
  lampe(x, 176, 14);
  schein(x, 176, 40, 60, 30);
  return c;
}

function geschenkrolle(x, X, Y, wackel) {
  const ox = wackel;
  R(x, '#c8323c', X + ox, Y + 3, 12, 48);
  for (let j = 0; j < 48; j += 6) R(x, '#f4efe6', X + ox, Y + 3 + j, 12, 2);
  R(x, '#e7b84a', X + ox + 5, Y + 3, 2, 48);
  ellipse(x, '#a02530', X + ox + 6, Y + 3, 6, 2);
  ellipse(x, '#1a1212', X + ox + 6, Y + 3, 3, 1);
}

// ---------- Vorzimmer ----------

function vorzimmer() {
  const { c, x } = leinwand(W, H);
  const r = zufall(23);
  const L = LAGE.vorzimmer;
  decke(x, r);
  R(x, '#3f5a44', 0, 12, W, 88);
  for (let i = 0; i < W; i += 8) R(x, '#365040', i, 12, 3, 88);
  for (let i = 4; i < W; i += 16) for (let j = 20; j < 100; j += 14) P(x, '#c9962a', i, j);
  taefelung(x, 98, L.boden, r, ['#2e1c12', '#3e2616', '#4e3220']);
  dielen(x, L.boden, r, ['#3a2214', '#583820', '#66422a', '#7a5434']);
  // Teppich
  R(x, '#6a1e2a', 110, 150, 110, 24);
  R(x, '#8a2a3a', 113, 152, 104, 20);
  for (let i = 116; i < 214; i += 6) P(x, '#e7b84a', i, 154);
  tuer(x, ...L.tuerLinks);
  // Stempeluhr
  const [sx, sy, sw, sh] = L.stempeluhr;
  R(x, '#3e2616', sx, sy, sw, sh);
  R(x, '#5e3c24', sx + 2, sy + 2, sw - 4, sh - 4);
  kreis(x, '#f4efe6', sx + sw / 2, sy + 11, 7);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; P(x, '#3a2416', sx + sw / 2 + Math.round(Math.sin(a) * 6), sy + 11 - Math.round(Math.cos(a) * 6)); }
  // die Zeiger malt uhrZeiger() in jedem Bild
  R(x, '#2a1a10', sx + 6, sy + 22, sw - 12, 3); // Schlitz
  for (let k = 0; k < 4; k++) R(x, '#e8dcc0', sx + 4 + k * 4, sy + 30, 3, 14); // Stempelkarten
  // Schild
  const [kx, ky, kw, kh] = L.schild;
  R(x, '#2a1a10', kx - 1, ky - 1, kw + 2, kh + 2);
  R(x, '#e8dcc0', kx, ky, kw, kh);
  pixelTextMitte(x, 'ORDER IS HALF', kx + kw / 2, ky + 2, '#3a2416');
  pixelTextMitte(x, 'OF CHRISTMAS', kx + kw / 2, ky + 11, '#8a2a2a');
  // Bürotür
  const [bx, by, bw, bh] = L.bueroTuer;
  R(x, '#2a1a10', bx - 4, by - 4, bw + 8, bh + 4);
  R(x, '#c9962a', bx - 3, by - 3, bw + 6, 2);
  R(x, '#8a2a2a', bx, by, bw, bh);
  R(x, '#6a1e22', bx + bw / 2 - 1, by, 2, bh);
  for (const ox of [4, bw / 2 + 3]) {
    R(x, '#a03434', bx + ox, by + 6, bw / 2 - 7, bh / 2 - 8);
    R(x, '#a03434', bx + ox, by + bh / 2 + 4, bw / 2 - 7, bh / 2 - 10);
  }
  // goldener Stern
  const scx = bx + bw / 2, scy = by + 18;
  R(x, '#e7b84a', scx - 1, scy - 6, 2, 12);
  R(x, '#e7b84a', scx - 6, scy - 1, 12, 2);
  R(x, '#e7b84a', scx - 3, scy - 3, 6, 6);
  P(x, '#fff2b0', scx - 1, scy - 2);
  kreis(x, '#e7b84a', bx + bw / 2 - 5, by + 50, 1);
  kreis(x, '#e7b84a', bx + bw / 2 + 4, by + 50, 1);
  R(x, '#e8dcc0', bx + bw / 2 - 12, by - 12, 24, 8);
  pixelTextMitte(x, 'OFFICE', bx + bw / 2, by - 11, '#8a2a2a');
  // Sprachrohr
  const [rx, ry] = L.rohr;
  R(x, '#9a7a2a', rx + 4, 12, 2, ry - 12);
  R(x, '#c9962a', rx + 1, ry, 8, 3);
  R(x, '#e7c35a', rx, ry + 3, 10, 4);
  R(x, '#1a1212', rx + 2, ry + 6, 6, 1);
  // Durchgang rechts (warm, Werkstatt)
  const [dx, dy, dw, dh] = L.durchgang;
  R(x, '#2a1a10', dx - 3, dy - 3, dw + 6, dh + 3);
  R(x, '#5e3c24', dx - 2, dy - 2, 2, dh + 2); // Türrahmen
  R(x, '#5e3c24', dx - 2, dy - 2, dw + 4, 2);
  // dahinter die warm beleuchtete Werkstatt: Bretterwand, Dielen, Lichtschein
  const boden = dy + dh - 12;
  const wand = ['#a8743e', '#9a6836', '#8a5c30', '#7a5028'];
  for (let j = dy; j < boden; j++) R(x, wand[Math.min(3, Math.floor((j - dy) / (boden - dy) * 4))], dx, j, dw, 1);
  for (let i = dx + 4; i < dx + dw; i += 6) R(x, '#6a4424', i, dy, 1, boden - dy);
  R(x, '#c9962a', dx + 6, dy + 30, 12, 2); // Bord mit Spielzeug
  R(x, '#c8323c', dx + 8, dy + 26, 3, 4);
  R(x, '#3d6db5', dx + 13, dy + 27, 3, 3);
  R(x, '#5a3a20', dx, boden, dw, dh - (boden - dy));
  for (let j = boden + 2; j < dy + dh; j += 3) R(x, '#7e5432', dx, j, dw, 1);
  R(x, '#2a1a10', dx, dy, 3, dh); // Schatten in der Laibung
  R(x, '#2a1a10', dx, dy, dw, 3);
  raster(x, '#2a1a10', dx + 3, dy + 3, 2, dh - 3);
  // Stuhl hinter dem Tisch
  R(x, '#5a1a22', 148, 78, 30, 30);
  R(x, '#7a2430', 151, 81, 24, 24);
  R(x, '#e7b84a', 161, 76, 4, 3);
  lampe(x, 86, 14);
  weicherSchein(x, 86, 30, 46, 28);
  weicherSchein(x, 165, 108, 70, 26, '#ffd890', 0.025); // Licht auf Tisch und Teppich
  return c;
}

// Wie schein, aber in vielen flachen Stufen, damit keine Ringe zu sehen sind.
function weicherSchein(x, cx, cy, rx, ry, farbe = '#ffd890', staerke = 0.03) {
  x.save();
  x.globalAlpha = staerke;
  for (let k = 2; k <= 10; k++) ellipse(x, farbe, cx, cy, Math.round(rx * k / 10), Math.round(ry * k / 10));
  x.restore();
}

function tischVorn() {
  const L = LAGE.vorzimmer;
  const { c, x } = leinwand(W, H);
  const [tx, ty, tw, th] = L.tisch;
  R(x, '#7a5232', tx, ty, tw, 6);
  R(x, '#946640', tx, ty, tw, 1);
  R(x, '#5e3c24', tx + 4, ty + 6, tw - 8, th - 6);
  R(x, '#4a2e1c', tx + 4, ty + 6, tw - 8, 2);
  R(x, '#6e4a2e', tx + 8, ty + 12, 30, th - 16);
  R(x, '#4a2e1c', tx + 8, ty + 12, 30, 1);
  const [sx, sy, sw, sh] = L.schublade;
  R(x, '#6e4a2e', sx, sy, sw, sh);
  R(x, '#86603a', sx, sy, sw, 1);
  R(x, '#3a2416', sx, sy + sh - 1, sw, 1);
  kreis(x, '#c9962a', sx + sw / 2, sy + sh / 2, 1);
  // Papiere, Stempelkissen
  const [px, py] = L.papier;
  R(x, '#e8dcc0', px, py, 18, 6);
  R(x, '#f4efe6', px + 2, py - 1, 16, 5);
  const [ix, iy] = L.kissen;
  R(x, '#2a2a3a', ix, iy, 13, 3);
  R(x, '#8a2a3a', ix + 1, iy, 11, 1);
  umriss(c);
  return c;
}

function stempelBild(x, X, Y) {
  R(x, '#1b1216', X, Y + 9, 9, 3);
  R(x, '#8a4a22', X + 1, Y + 9, 7, 2);
  R(x, '#a8622a', X + 3, Y + 2, 3, 7);
  kreis(x, '#a8622a', X + 4, Y + 2, 2);
  P(x, '#c88040', X + 3, Y + 1);
}

// ---------- Werkstatt ----------

function werkstatt() {
  const { c, x } = leinwand(W, H);
  const r = zufall(37);
  const L = LAGE.werkstatt;
  decke(x, r);
  R(x, '#7a5232', 0, 12, W, L.boden - 12);
  for (let i = 0; i < W; i += 10) {
    R(x, '#6a4428', i, 12, 1, L.boden - 12);
    R(x, '#8a6038', i + 1, 12, 1, L.boden - 12);
  }
  for (let k = 0; k < 120; k++) P(x, '#5a3a20', Math.floor(r() * W), 12 + Math.floor(r() * (L.boden - 12)));
  R(x, '#4a2e1c', 0, L.boden - 6, W, 6);
  R(x, '#946640', 0, L.boden - 6, W, 1);
  dielen(x, L.boden, r);
  bogen(x, ...L.tuerLinks, '#3e5a44');
  // Tür zur Backstube mit warmem Licht
  const [tx, ty, tw, th] = L.tuerRechts;
  bogen(x, tx, ty, tw, th, '#c87a3a');
  raster(x, '#e09a4a', tx + 3, ty + 12, tw - 6, th - 12);
  R(x, '#e8dcc0', tx - 8, ty - 10, 38, 9);
  pixelTextMitte(x, 'BAKERY', tx + 11, ty - 8, '#8a2a2a');
  // Spielzeugregal
  const [rx, ry, rw, rh] = L.regal;
  brettRegal(x, rx, ry, rw, rh, [18, 38, 55]);
  // Schaukelpferd, Zug, Bälle, Teddys
  R(x, '#c8323c', rx + 8, ry + 8, 12, 6); R(x, '#c8323c', rx + 18, ry + 4, 4, 6); P(x, '#1a1212', rx + 20, ry + 5);
  R(x, '#e7b84a', rx + 6, ry + 15, 16, 2);
  R(x, '#3d6db5', rx + 30, ry + 9, 8, 7); R(x, '#3f8f4a', rx + 39, ry + 11, 8, 5); R(x, '#e2b33c', rx + 48, ry + 11, 8, 5);
  for (const k of [32, 41, 50, 58]) kreis(x, '#1a1212', rx + k, ry + 17, 1);
  R(x, '#3d6db5', rx + 62, ry + 6, 5, 10); R(x, '#e2b33c', rx + 68, ry + 9, 9, 7);
  kreis(x, '#9a5a2a', rx + 14, ry + 31, 5); kreis(x, '#9a5a2a', rx + 14, ry + 24, 3); P(x, '#1a1212', rx + 13, ry + 24);
  kreis(x, '#e58fb0', rx + 34, ry + 32, 4); kreis(x, '#3f8f4a', rx + 46, ry + 33, 3); kreis(x, '#e2b33c', rx + 56, ry + 32, 4);
  R(x, '#f4efe6', rx + 66, ry + 26, 10, 10); R(x, '#c8323c', rx + 70, ry + 26, 2, 10); R(x, '#c8323c', rx + 66, ry + 30, 10, 2);
  for (let k = 0; k < 6; k++) R(x, ['#c8323c', '#3d6db5', '#e2b33c'][k % 3], rx + 8 + k * 11, ry + 46, 8, 7);
  // Uhrgehäuse
  const [ux, uy, uw, uh] = L.uhr;
  R(x, '#3a2416', ux, uy + 4, uw, uh - 4);
  R(x, '#5a3a24', ux + 2, uy + 6, uw - 4, uh - 8);
  R(x, '#3a2416', ux - 3, uy + uh - 8, uw + 6, 8);
  R(x, '#3a2416', ux - 2, uy + 2, uw + 4, 6);
  R(x, '#c9962a', ux - 2, uy + 2, uw + 4, 1);
  kreis(x, '#c9962a', ux + uw / 2, uy + 22, 12);
  kreis(x, '#f4ecd8', ux + uw / 2, uy + 22, 10);
  // Stundenstriche; die Viertel (zwölf, drei, sechs, neun) doppelt, damit man die Viertelstunden sieht
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const sx = Math.sin(a), sy = Math.cos(a);
    P(x, '#3a2416', ux + uw / 2 + Math.round(sx * 9), uy + 22 - Math.round(sy * 9));
    if (k % 3 === 0) P(x, '#3a2416', ux + uw / 2 + Math.round(sx * 8), uy + 22 - Math.round(sy * 8));
  }
  R(x, '#1a1210', ux + 8, uy + 42, uw - 16, 48);
  R(x, '#c9962a', ux + 7, uy + 41, uw - 14, 1);
  // Glöckchen oben
  R(x, '#e7b84a', ux + uw / 2 - 2, uy - 1, 5, 4);
  P(x, '#fff2b0', ux + uw / 2 - 1, uy - 1);
  R(x, '#c9962a', ux + uw / 2 - 3, uy + 2, 7, 1);
  lampe(x, 70, 16);
  lampe(x, 246, 16);
  schein(x, 70, 50, 60, 36);
  schein(x, 246, 50, 60, 36);
  return c;
}

function werkbankVorn() {
  const [bx, by, bw, bh] = LAGE.werkstatt.werkbank;
  const { c, x } = leinwand(W, H);
  R(x, '#86603a', bx, by, bw, 5);
  R(x, '#a07448', bx, by, bw, 1);
  R(x, '#5e3c24', bx + 4, by + 5, 5, bh - 5);
  R(x, '#5e3c24', bx + bw - 9, by + 5, 5, bh - 5);
  R(x, '#6e4a2e', bx + 4, by + 18, bw - 8, 3);
  // Spielzeug auf der Bank
  R(x, '#c8323c', bx + 10, by - 5, 10, 5); R(x, '#1a1212', bx + 11, by - 1, 2, 1); R(x, '#1a1212', bx + 17, by - 1, 2, 1);
  R(x, '#3d6db5', bx + 30, by - 4, 5, 4); R(x, '#e2b33c', bx + 36, by - 4, 5, 4); R(x, '#3f8f4a', bx + 33, by - 8, 5, 4);
  R(x, '#9a5a2a', bx + 60, by - 6, 3, 6); kreis(x, '#9a5a2a', bx + 61, by - 7, 2);
  R(x, '#a8a8a8', bx + 80, by - 2, 8, 2); R(x, '#5a3a24', bx + 86, by - 3, 6, 1);
  umriss(c);
  return c;
}

// ---------- Backstube ----------

function backstube() {
  const { c, x } = leinwand(W, H);
  const r = zufall(41);
  const L = LAGE.backstube;
  decke(x, r, '#3a2a20');
  R(x, '#e8e0d0', 0, 12, W, L.boden - 12);
  for (let j = 12; j < L.boden; j += 8) R(x, '#c8bca8', 0, j, W, 1);
  for (let j = 12; j < L.boden; j += 8) for (let i = ((j / 8) % 2) * 4; i < W; i += 8) R(x, '#c8bca8', i, j, 1, 8);
  for (let i = 0; i < W; i += 8) R(x, '#7aa0c8', i + 1, 69, 7, 7);
  fliesenBoden(x, L.boden, ['#6a3424', '#a0583a', '#b06a48']);
  bogen(x, ...L.tuerLinks, '#7a5232');
  // Hohes Regal
  const [rx, ry, rw, rh] = L.regal;
  brettRegal(x, rx, ry, rw, rh, [10, 34, 58, 82]);
  const glas = (gx, gy, f) => { R(x, '#d8e8ec', gx, gy, 7, 9); R(x, f, gx + 1, gy + 3, 5, 6); R(x, '#8a6038', gx, gy - 1, 7, 2); };
  glas(rx + 6, ry + 24, '#f4efe6'); glas(rx + 16, ry + 24, '#9a5a2a'); glas(rx + 26, ry + 24, '#c8323c'); glas(rx + 46, ry + 24, '#e2b33c');
  R(x, '#e8dcc0', rx + 6, ry + 44, 14, 14); R(x, '#e8dcc0', rx + 22, ry + 46, 12, 12); R(x, '#d8c8a8', rx + 38, ry + 44, 16, 14);
  pixelText(x, 'M', rx + 10, ry + 49, '#8a6038');
  for (let k = 0; k < 4; k++) R(x, '#c9962a', rx + 6 + k * 14, ry + 70, 10, 12);
  R(x, '#e8dcc0', rx + 6, ry + 88, 52, 8);
  // oberes Regalbrett: Gläser (die Zimtstange wird extra gemalt)
  glas(rx + 8, ry + 1, '#e2b33c');
  // Gewürzregal
  const [gx, gy, gw] = L.gewuerz;
  R(x, '#7a5232', gx, gy + 14, gw, 3);
  R(x, '#946640', gx, gy + 14, gw, 1);
  const deckel = ['#c8323c', '#3f8f4a', '#3d6db5', '#e2b33c', '#8a4a22'];
  const inhalt = ['#e8d8b0', '#5a7a3a', '#7a2a1a', '#e0b040', null];
  for (let k = 0; k < 5; k++) {
    const ix = gx + 3 + k * 9;
    R(x, '#d8e8ec', ix, gy + 4, 7, 10);
    if (inhalt[k]) R(x, inhalt[k], ix + 1, gy + 8, 5, 6);
    R(x, deckel[k], ix, gy + 2, 7, 3);
    R(x, '#f4efe6', ix + 1, gy + 9, 5, 3);
  }
  // Ofen
  const [ox, oy, ow, oh] = L.ofen;
  R(x, '#5a2a1e', ox + 20, 0, 24, oy + 24);
  for (let j = 0; j < oy + 24; j += 4) R(x, '#4a2218', ox + 20, j, 24, 1);
  for (let j = oy + 20; j < oy + oh; j += 5) {
    for (let i = ox + ((j / 5) % 2) * 5; i < ox + ow; i += 10) {
      R(x, '#a04a32', i, j, 9, 4);
      R(x, '#b85a3e', i, j, 9, 1);
    }
  }
  R(x, '#6a2a1e', ox, oy + 20, ow, 2);
  ellipse(x, '#8a3a26', ox + ow / 2, oy + 24, ow / 2, 8);
  R(x, '#1a0c08', ox + 16, oy + 58, 38, 34);
  ellipse(x, '#1a0c08', ox + 35, oy + 58, 19, 8);
  R(x, '#3a3a3a', ox + 10, oy + 92, 50, 4);
  return c;
}

function tischBackstube() {
  const [tx, ty, tw, th] = LAGE.backstube.tisch;
  const { c, x } = leinwand(W, H);
  R(x, '#c8a878', tx, ty, tw, 6);
  R(x, '#e0c494', tx, ty, tw, 1);
  R(x, '#7a5232', tx + 4, ty + 6, 5, th - 6);
  R(x, '#7a5232', tx + tw - 9, ty + 6, 5, th - 6);
  R(x, '#7a5232', tx + 4, ty + 24, tw - 8, 3);
  const [bx, by] = LAGE.backstube.blech;
  R(x, '#5a5a5a', bx, by + 3, 22, 2);
  for (let k = 0; k < 4; k++) {
    R(x, '#d8a050', bx + 2 + k * 5, by, 3, 3);
    P(x, '#d8a050', bx + 3 + k * 5, by - 1);
  }
  umriss(c);
  return c;
}

// ---------- Lagerkeller ----------

function lagerkeller() {
  const { c, x } = leinwand(W, H);
  const r = zufall(53);
  const L = LAGE.lagerkeller;
  R(x, '#3a3430', 0, 0, W, H);
  for (let j = 0; j < L.boden; j += 7) {
    for (let i = ((j / 7) % 2) * 9; i < W; i += 18) {
      R(x, '#4e4640', i, j, 17, 6);
      R(x, '#5a524a', i, j, 17, 1);
      if (r() < 0.3) P(x, '#3a3430', i + Math.floor(r() * 16), j + 2 + Math.floor(r() * 3));
    }
  }
  // Gewölbe
  for (let i = 0; i < W; i++) {
    const t = Math.abs(i - W / 2) / (W / 2);
    R(x, '#24201c', i, 0, 1, Math.round(4 + t * t * 18));
  }
  fliesenBoden(x, L.boden, ['#2a2622', '#3e3832', '#46403a']);
  // Treppe
  const [tx, ty, tw, th] = L.treppe;
  for (let k = 0; k < 10; k++) {
    const sx = tx + k * 6, sy = ty + k * 10;
    R(x, '#6a4428', sx, sy, 24, 4);
    R(x, '#86603a', sx, sy, 24, 1);
    R(x, '#3a2416', sx, sy + 4, 24, 6);
  }
  R(x, '#4a2e1c', tx, ty - 4, 3, th);
  // Offene Falltür in der Decke: Rahmen, warmes Licht aus der Werkstatt, hochgeklappter Deckel
  R(x, '#1e140c', tx - 2, 0, 32, ty + 2);
  const warm = ['#f4dca4', '#e8c88c', '#d8b276', '#c49c62', '#a8824e'];
  for (let j = 0; j < ty; j++) R(x, warm[Math.min(warm.length - 1, Math.floor(j / ty * warm.length))], tx, j, 28, 1);
  for (let i = tx + 3; i < tx + 28; i += 7) R(x, '#b89058', i, 0, 1, 6); // Dielen der Werkstatt von unten
  R(x, '#4a2e1c', tx + 28, 0, 3, ty + 2);
  R(x, '#2e1c12', tx - 2, ty, 33, 2); // Kante der Öffnung
  R(x, '#5e3c24', tx + 30, 0, 5, ty - 4); // Deckel, hochgeklappt
  R(x, '#7a5232', tx + 31, 0, 1, ty - 5);
  R(x, '#c9962a', tx + 32, ty - 8, 2, 2); // Ring
  // Fenster (Rahmen, Inhalt dynamisch)
  const [fx, fy, fw, fh] = L.fenster;
  R(x, '#2a2420', fx - 3, fy - 3, fw + 6, fh + 6);
  R(x, '#6a625a', fx - 5, fy + fh + 3, fw + 10, 3); // steinernes Sims
  R(x, '#2a2420', fx - 5, fy + fh + 6, fw + 10, 1);
  // Kisten und Regal
  brettRegal(x, 92, 60, 72, 46, [14, 32]);
  for (let k = 0; k < 6; k++) R(x, '#86603a', 98 + k * 10, 64, 8, 10);
  for (let k = 0; k < 5; k++) R(x, '#a8a8a8', 100 + k * 12, 84, 9, 7);
  kiste(x, 210, 104, 40, 40);
  kiste(x, 218, 84, 28, 20);
  kiste(x, ...L.kiste);
  const [ax, ay, aw, ah] = L.formulare;
  kiste(x, ax, ay, aw, ah, ['#4a3a2a', '#6e5a40', '#86704e']);
  R(x, '#f4efe6', ax + 4, ay - 4, 30, 5);
  R(x, '#e8dcc0', ax + 6, ay - 6, 26, 3);
  R(x, '#e8dcc0', ax + 3, ay + 12, aw - 6, 8);
  pixelTextMitte(x, 'ORDER', ax + aw / 2, ay + 14, '#3a2416');
  for (let k = 0; k < 30; k++) P(x, '#2a2420', Math.floor(r() * W), L.boden + Math.floor(r() * (H - L.boden)));
  return c;
}

// Kellerfenster, oben in der Wand. zu: Eine Schneewehe drückt von außen gegen die Scheibe, nur oben
// ein Streifen Himmel mit fallenden Flocken, Eisblumen in den Ecken, Schnee rieselt aufs Sims.
// frei: freigekratzt, unten bleibt ein Rest der Wehe mit Kratzspuren.
function kellerFenster(x, t, frei) {
  const [fx, fy, fw, fh] = LAGE.lagerkeller.fenster;
  const welle = (i) => Math.sin(i * 0.33) * 1.6 + Math.sin(i * 0.9 + 1) * 0.7;
  const r = zufall(91);
  if (!frei) {
    // kalter Schimmer um das Fenster, gerastert, damit man es im Dunkeln findet
    x.save(); x.globalAlpha = 0.35;
    for (let j = fy - 12; j < fy + fh + 14; j++) {
      for (let i = fx - 14; i < fx + fw + 14; i++) {
        const d = Math.max(fx - 3 - i, i - (fx + fw + 2), fy - 3 - j, j - (fy + fh + 6));
        if (d <= 0) continue;
        const n = d <= 3 ? 2 : d <= 7 ? 3 : 5;
        if ((i + j * (n === 2 ? 1 : 2)) % n === 0) P(x, '#8fb4d0', i, j);
      }
    }
    x.restore();
  }
  // Rahmen und Sims (im Hintergrund liegen sie unter der Dunkelheit)
  R(x, '#3a322c', fx - 3, fy - 3, fw + 6, fh + 6);
  R(x, '#4a423a', fx - 3, fy - 3, fw + 6, 1);
  R(x, '#6a625a', fx - 5, fy + fh + 3, fw + 10, 3);
  R(x, '#2a2420', fx - 5, fy + fh + 6, fw + 10, 1);
  if (!frei) {
    R(x, '#34485e', fx, fy, fw, fh);
    // Die Wehe liegt schräg an der Scheibe: links fast bis oben, rechts etwas tiefer
    for (let i = 0; i < fw; i++) {
      const oben = Math.max(1, Math.round(2 + (i / fw) * 4 + welle(i)));
      for (let j = oben; j < fh; j++) {
        let f = '#e2ecf3';
        const z = r();
        if (z < 0.07) f = '#f4f8fb'; else if (z > 0.94) f = '#c8d8e4'; // körniger Schnee
        if (j === oben) f = '#ffffff';
        else if (j === oben + 1) f = '#f4f8fb';
        else if (j > fh - 6 && z > 0.5) f = '#c8d8e4';
        // Schichten der Wehe, wie sie gegen das Glas gedrückt ist
        if (j === Math.round(11 + welle(i + 7) * 0.8) || j === Math.round(18 + welle(i + 19) * 0.7)) f = '#b0c4d6';
        if (j === Math.round(10 + welle(i + 7) * 0.8)) f = '#f8fbfd';
        P(x, f, fx + i, fy + j);
      }
    }
    // Flocken im schmalen Himmelsstreifen
    for (let k = 0; k < 4; k++) {
      const px = fx + 12 + ((k * 7 + Math.floor(t * 3)) % (fw - 12));
      const py = fy + ((k + Math.floor(t * 2.5)) % 3);
      P(x, '#ffffff', px, py);
    }
    // Eisblumen in den Ecken
    const eis = (ex, ey, sx, sy) => {
      for (let k = 0; k < 5; k++) P(x, '#ffffff', ex + k * sx, ey);
      for (let k = 0; k < 5; k++) P(x, '#ffffff', ex, ey + k * sy);
      for (let k = 1; k < 4; k++) P(x, '#dcecf8', ex + k * sx, ey + k * sy);
      P(x, '#ffffff', ex + 2 * sx, ey + 1 * sy); P(x, '#ffffff', ex + 1 * sx, ey + 2 * sy);
    };
    eis(fx, fy, 1, 1); eis(fx + fw - 1, fy, -1, 1); eis(fx, fy + fh - 1, 1, -1); eis(fx + fw - 1, fy + fh - 1, -1, -1);
    // Schnee rieselt durch die Ritze aufs Sims
    R(x, '#e8f0f4', fx + 2, fy + fh + 1, fw - 4, 2);
    R(x, '#ffffff', fx + 4, fy + fh, 12, 1); R(x, '#ffffff', fx + 22, fy + fh, 10, 1);
    R(x, '#e8f0f4', fx + 8, fy + fh - 1, 5, 1);
    const riesel = Math.floor(t * 6) % 8;
    P(x, '#ffffff', fx + 14, fy + fh + 6 + riesel); P(x, '#dcecf8', fx + 27, fy + fh + 6 + ((riesel + 4) % 8));
  } else {
    const himmel = ['#8cb8dc', '#9cc4e4', '#acd0ea', '#bcdaee', '#cce4f2'];
    for (let j = 0; j < fh; j++) R(x, himmel[Math.floor((j / fh) * himmel.length)], fx, fy + j, fw, 1);
    schnee(x, t, [fx, fy, fw, fh - 6], 9, 3);
    // Rest der Wehe unten, schräg abgekratzt
    for (let i = 0; i < fw; i++) {
      const oben = Math.round(fh - 5 - (i < 8 ? (8 - i) * 0.9 : 0) + welle(i) * 0.6);
      R(x, '#e2ecf3', fx + i, fy + oben, 1, fh - oben);
      P(x, '#ffffff', fx + i, fy + oben);
    }
    // Kratzspuren der Zuckerstange
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) P(x, '#f4f8fb', fx + 10 + k * 9 + i, fy + fh - 8 - Math.floor(i / 2));
    R(x, '#f4f8fb', fx, fy, 3, 3); P(x, '#ffffff', fx + fw - 1, fy); P(x, '#ffffff', fx + fw - 2, fy);
    R(x, '#e8f0f4', fx + 2, fy + fh + 1, fw - 4, 2); // abgekratzter Schnee auf dem Sims
    R(x, '#ffffff', fx + 10, fy + fh, 14, 1);
  }
  // Gitterstäbe
  for (const i of [13, 26]) R(x, '#2a2420', fx + i, fy, 1, fh);
  R(x, '#2a2420', fx, fy + Math.floor(fh / 2), fw, 1);
}

function laterneBild(x, X, Y, an) {
  R(x, '#3a3a3a', X + 3, Y, 4, 1); R(x, '#3a3a3a', X + 4, Y - 1, 2, 1);
  R(x, '#4a4a4a', X + 1, Y + 1, 8, 2);
  R(x, an ? '#ffe08a' : '#7a8a90', X + 2, Y + 3, 6, 8);
  R(x, an ? '#fff4c0' : '#a8b8c0', X + 3, Y + 4, 1, 6);
  R(x, '#4a4a4a', X + 1, Y + 11, 8, 2);
  R(x, '#4a4a4a', X + 2, Y + 3, 1, 8); R(x, '#4a4a4a', X + 7, Y + 3, 1, 8);
}

// ---------- Büro ----------

function buero(mitWeihnachtsmann = true) {
  const { c, x } = leinwand(W, H);
  const r = zufall(61);
  decke(x, r);
  R(x, '#7a2a2a', 0, 12, W, 100);
  for (let i = 0; i < W; i += 10) R(x, '#6a2222', i, 12, 4, 100);
  for (let i = 5; i < W; i += 20) for (let j = 22; j < 104; j += 16) { P(x, '#e7b84a', i, j); P(x, '#e7b84a', i + 1, j + 1); }
  taefelung(x, 100, 120, r, ['#3a2416', '#4e3220', '#5e3c24']);
  dielen(x, 120, r);
  R(x, '#2a4a7a', 120, 140, 150, 34);
  R(x, '#3a5a8a', 124, 143, 142, 28);
  // Kamin
  R(x, '#8a7a6a', 16, 56, 76, 66);
  for (let j = 58; j < 122; j += 6) for (let i = 18 + ((j / 6) % 2) * 6; i < 90; i += 12) R(x, '#9a8a7a', i, j, 11, 5);
  R(x, '#6a5a4a', 12, 52, 84, 6);
  R(x, '#1a0c08', 32, 82, 44, 40);
  // Strümpfe am Kamin
  for (let k = 0; k < 3; k++) {
    R(x, ['#c8323c', '#3f8f4a', '#3d6db5'][k], 24 + k * 24, 58, 7, 14);
    R(x, ['#c8323c', '#3f8f4a', '#3d6db5'][k], 28 + k * 24, 68, 6, 5);
    R(x, '#f4efe6', 24 + k * 24, 58, 7, 3);
  }
  fenster(x, 234, 30, 50, 44);
  // Weltkarte
  R(x, '#2a1a10', 118, 24, 74, 46);
  R(x, '#e8dcc0', 120, 26, 70, 42);
  for (let k = 0; k < 40; k++) R(x, '#9ab08a', 124 + Math.floor(r() * 60), 30 + Math.floor(r() * 32), 3, 2);
  for (let k = 0; k < 12; k++) P(x, '#c8323c', 124 + Math.floor(r() * 62), 30 + Math.floor(r() * 34));
  linie(x, '#c8323c', 128, 34, 180, 60);
  if (mitWeihnachtsmann) x.drawImage(weihnachtsmannImSessel(), 166, 88);
  tuer(x, 294, 48, 22, 72); // Tür zum Hof
  // Beistelltisch mit Tee
  R(x, '#5e3c24', 246, 128, 30, 4); R(x, '#4a2e1c', 258, 132, 6, 28);
  R(x, '#f4efe6', 254, 122, 8, 6); R(x, '#c8323c', 255, 124, 6, 2);
  lampe(x, 200, 14);
  return c;
}

// Zeiger einer Uhr, die richtig geht: Jeder Uhrschlag ist eine Viertelstunde (g.uhrZeit). Beim Schlag
// steht der große Zeiger genau auf einer Viertelstunde, dazwischen wandert er gleichmäßig weiter.
function uhrZeiger(x, g, mx, my, langMin, langStd) {
  const { stunde, minute } = g.uhrZeit();
  const aMin = (minute / 60) * Math.PI * 2;
  const aStd = ((stunde + minute / 60) / 12) * Math.PI * 2;
  linie(x, '#8a2a2a', mx, my, mx + Math.round(Math.sin(aStd) * langStd), my - Math.round(Math.cos(aStd) * langStd));
  linie(x, '#1a1212', mx, my, mx + Math.round(Math.sin(aMin) * langMin), my - Math.round(Math.cos(aMin) * langMin));
  P(x, '#c9962a', mx, my);
}

// ---------- Zusammenbau ----------

const cache = {};
function bild(name, f) {
  if (!cache[name]) cache[name] = f();
  return cache[name];
}

let figuren = null;
export function figur(name) {
  figuren = figuren || {};
  if (!figuren[name]) figuren[name] = figurBilder(name);
  return figuren[name];
}

export function zeichneFigur(x, name, ansicht, bildNr, fx, fy) {
  const f = figur(name);
  let b;
  if (ansicht === 'vorn') b = f.vorn;
  else if (ansicht === 'hinten') b = f.hinten;
  else b = f[ansicht][bildNr];
  x.drawImage(b, Math.round(fx - f.ankerX), Math.round(fy - f.ankerY));
}

export const ORTE = {
  sockenkammer: {
    hintergrund: () => bild('sockenkammer', sockenkammer),
    hinten(x, g, t) {
      const L = LAGE.sockenkammer;
      schnee(x, t, L.fenster, 12, 1);
      if (!g.zustand.flags.fips_gefunden) {
        const kichern = Math.sin(t * 7) > 0.6 && Math.sin(t * 0.7) > 0.3;
        geschenkrolle(x, L.rolle[0], L.rolle[1] - 3, kichern ? (Math.floor(t * 20) % 2) : 0);
      } else {
        geschenkrolle(x, L.rolle[0] + 4, L.rolle[1] + 8, 0);
      }
      if (!g.hat('staubwedel') && !g.zustand.flags.wedel_genommen) {
        R(x, '#7a4a2a', 212, 52, 2, 34);
        kreis(x, '#c8323c', 213, 50, 4);
        P(x, '#e7b84a', 211, 47); P(x, '#3d6db5', 215, 48); P(x, '#3f8f4a', 210, 51); P(x, '#e7b84a', 216, 52);
      }
    },
  },
  vorzimmer: {
    hintergrund: () => bild('vorzimmer', vorzimmer),
    // Zeiger der Stempeluhr: Sie geht so richtig wie die große Werkstattuhr.
    stempeluhrZeiger(x, g) {
      const [sx, sy, sw] = LAGE.vorzimmer.stempeluhr;
      uhrZeiger(x, g, sx + sw / 2, sy + 11, 5, 3);
    },
    tischVorn: () => bild('tischVorn', tischVorn),
    stempelBild,
  },
  werkstatt: {
    hintergrund: () => bild('werkstatt', werkstatt),
    werkbankVorn: () => bild('werkbankVorn', werkbankVorn),
    hinten(x, g, t) {
      const [ux, uy, uw] = LAGE.werkstatt.uhr;
      const mx = ux + uw / 2, my = uy + 22;
      uhrZeiger(x, g, mx, my, 7, 4);
      // Pendel (steht beim Uhrschlag kurz still)
      const still = g.seitSchlag() < 3;
      const w = still ? 0 : Math.sin(t * 2.4) * 0.35;
      const px = mx + Math.sin(w) * 34, py = uy + 44 + Math.cos(w) * 34;
      linie(x, '#c9962a', mx, uy + 44, px, py);
      kreis(x, '#e7b84a', px, py, 3);
      P(x, '#fff2b0', px - 1, py - 1);
      const [fx, fy, fw, fh] = LAGE.werkstatt.falltuer;
      if (g.zustand.flags.falltuer_offen) {
        R(x, '#0c0806', fx, fy, fw, fh);
        R(x, '#6a4428', fx, fy - 14, fw, 14);
        R(x, '#4a2c18', fx, fy - 14, fw, 1);
      } else {
        R(x, '#5a3a22', fx, fy, fw, fh);
        for (let i = fx + 6; i < fx + fw; i += 7) R(x, '#3e2616', i, fy, 1, fh);
        R(x, '#3e2616', fx, fy, fw, 1);
        kreis(x, '#3a3a3a', fx + fw / 2, fy + 6, 2);
        P(x, '#5a3a22', fx + fw / 2, fy + 6);
      }
    },
  },
  backstube: {
    hintergrund: () => bild('backstube', backstube),
    tischVorn: () => bild('tischBackstube', tischBackstube),
    hinten(x, g, t) {
      const [ox, oy] = LAGE.backstube.ofen;
      // Feuer im Ofen
      for (let i = 0; i < 34; i++) {
        const h = 8 + Math.round(Math.sin(t * 9 + i * 1.7) * 3 + Math.sin(t * 5 + i) * 2);
        R(x, '#c8501e', ox + 18 + i, oy + 92 - h, 1, h);
        R(x, '#f0a030', ox + 18 + i, oy + 92 - Math.round(h * 0.6), 1, Math.round(h * 0.6));
        if (i % 3 === 0) R(x, '#ffe08a', ox + 18 + i, oy + 92 - Math.round(h * 0.3), 1, Math.round(h * 0.3));
      }
      x.save(); x.globalAlpha = 0.12 + Math.sin(t * 6) * 0.03;
      ellipse(x, '#ffb050', ox + 35, oy + 110, 40, 10);
      x.restore();
      if (!g.zustand.flags.zimt_genommen) {
        const [zx, zy] = LAGE.backstube.zimt;
        R(x, '#8a4a22', zx, zy, 16, 4); R(x, '#b06a32', zx, zy, 16, 1); R(x, '#d08a4a', zx + 15, zy, 1, 4);
      }
    },
    schuessel(x, g) {
      const [sx, sy] = LAGE.backstube.schuessel;
      ellipse(x, '#e8cf9a', sx + 14, sy + 3, 10, 3);
      R(x, '#d8e0e4', sx + 2, sy + 3, 24, 6);
      R(x, '#a8b8c0', sx + 4, sy + 8, 20, 2);
      R(x, '#f4f8fb', sx + 4, sy + 4, 2, 3);
    },
  },
  lagerkeller: {
    hintergrund: () => bild('lagerkeller', lagerkeller),
    laterneBild,
    fenster: kellerFenster,
  },
  buero: {
    hintergrund: () => bild('buero', buero),
    leer: () => bild('buero_leer', () => buero(false)),
    hinten(x, g, t) {
      for (let i = 0; i < 38; i++) {
        const h = 10 + Math.round(Math.sin(t * 8 + i * 1.3) * 4);
        R(x, '#c8501e', 35 + i, 120 - h, 1, h);
        R(x, '#f0a030', 35 + i, 120 - Math.round(h * 0.5), 1, Math.round(h * 0.5));
      }
      schnee(x, t, [234, 30, 50, 44], 12, 5);
    },
  },
};

export { schnee, laterneBild, bild, decke, putz, taefelung, dielen, fliesenBoden, fenster, tuer, bogen, brettRegal, kiste, lampe, schein };
