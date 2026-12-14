// Figuren als Pixel-Art. Alle Wichtel kommen aus einem Maler mit Größen und Farben.
import { leinwand, R, P, umriss, gespiegelt } from '../engine/pixel.js';

const HAUT = '#f2c29c', HAUT_D = '#d99a78', BACKE = '#e98a86', AUGE = '#1a1212', FELL = '#f4efe6', FELL_D = '#cfc8bd';

export const TYPEN = {
  wichtler: {
    hut: '#c8323c', hutD: '#8e1f2b', kittel: '#3f8f4a', kittelD: '#2b6636', beine: '#7a3b2a', beineD: '#58291c',
    stiefel: '#4a2c1a', haar: '#a8642e', kopf: 7, kopfB: 7, koerper: 7, koerperB: 8, bein: 3, hutH: 9, glocke: true,
  },
  fips: {
    hut: '#3d6db5', hutD: '#27497f', kittel: '#e2b33c', kittelD: '#b5852a', beine: '#2f6b3a', beineD: '#204c29',
    stiefel: '#4a2c1a', haar: '#e0c070', kopf: 6, kopfB: 6, koerper: 5, koerperB: 6, bein: 2, hutH: 7,
  },
  knorz: {
    hut: '#5b4636', hutD: '#3e2f24', kittel: '#3a3550', kittelD: '#27233a', beine: '#2c2838', beineD: '#1f1c29',
    stiefel: '#2a1c14', haar: '#d8d4cc', kopf: 8, kopfB: 8, koerper: 11, koerperB: 9, bein: 5, hutH: 10,
    bart: '#e4e0d8', bartD: '#b0aaa0', brille: '#e8dca0', knoepfe: '#e7b84a', bartLang: 9,
  },
  marzipa: {
    hut: '#e58fb0', hutD: '#b85f82', kittel: '#b74b6e', kittelD: '#8a3352', beine: '#5a3a4a', beineD: '#3f2834',
    stiefel: '#4a2c1a', haar: '#c0602a', kopf: 8, kopfB: 8, koerper: 9, koerperB: 11, bein: 3, hutH: 7,
    schuerze: '#f4efe6', schuerzeD: '#d6cfc2', mehl: true, zopf: true,
  },
  werkel1: {
    hut: '#2f7f7a', hutD: '#1f5652', kittel: '#9a5a2a', kittelD: '#6e3e1c', beine: '#3a3a5a', beineD: '#2a2a42',
    stiefel: '#3a2414', haar: '#6a4a2a', kopf: 7, kopfB: 7, koerper: 7, koerperB: 8, bein: 3, hutH: 8, schuerze: '#7a6a5a', schuerzeD: '#5a4c40',
  },
  amboss: {
    hut: '#4a4a52', hutD: '#2e2e36', kittel: '#8a4a2a', kittelD: '#5e301a', beine: '#3a3030', beineD: '#262020',
    stiefel: '#1e1612', haar: '#2a1c14', kopf: 8, kopfB: 9, koerper: 12, koerperB: 13, bein: 4, hutH: 6,
    schuerze: '#3a2a1e', schuerzeD: '#261a12', bart: '#2a1c14', bartD: '#140c08', bartLang: 4,
  },
  brummbart: {
    hut: '#4a5a8a', hutD: '#2e3a62', kittel: '#5a4a6e', kittelD: '#3e3250', beine: '#3a3040', beineD: '#28202e',
    stiefel: '#2a1c14', haar: '#e8e4dc', kopf: 8, kopfB: 8, koerper: 11, koerperB: 10, bein: 3, hutH: 12,
    bart: '#f4f0e8', bartD: '#c8c2b8', bartLang: 13, brille: '#c8c0a0',
  },
  werkel2: {
    hut: '#d58a2a', hutD: '#a0621a', kittel: '#4a6aa0', kittelD: '#344c78', beine: '#5a3a2a', beineD: '#402a1e',
    stiefel: '#3a2414', haar: '#2a2a2a', kopf: 7, kopfB: 7, koerper: 7, koerperB: 8, bein: 3, hutH: 8, bart: '#7a5a3a', bartD: '#5a402a', bartLang: 3,
  },
};

// Bein-Positionen [nah, fern] relativ zur Mitte; -1 = Stehen, 0..3 = Laufbilder.
const BEINE = { '-1': [0, -3, 0, 0], 0: [1, -3, 0, 0], 1: [-1, -1, 1, 0], 2: [-3, 1, 0, 0], 3: [-1, -1, 0, 1] };

function hut(x, o, cx, kopfOben, breite, kippen) {
  // Fellkrempe
  R(x, FELL, cx - Math.floor(breite / 2) - 1, kopfOben - 1, breite + 2, 2);
  R(x, FELL_D, cx - Math.floor(breite / 2) - 1, kopfOben, breite + 2, 1);
  let spitzeX = cx, spitzeY = kopfOben - 2;
  for (let r = 0; r < o.hutH; r++) {
    const t = r / o.hutH;
    const w = Math.max(1, Math.round((breite + 1) * (1 - t * 0.92)));
    const versatz = Math.round(kippen * t * t * o.hutH * 0.55);
    const y = kopfOben - 2 - r;
    const x0 = cx - Math.floor(w / 2) + versatz;
    R(x, o.hut, x0, y, w, 1);
    if (w > 2) P(x, o.hutD, kippen < 0 ? x0 + w - 1 : x0, y);
    spitzeX = x0 + Math.floor(w / 2);
    spitzeY = y;
  }
  // Spitze kippt nach hinten
  R(x, o.hut, spitzeX + kippen, spitzeY, 1, 1);
  R(x, o.hut, spitzeX + kippen * 2, spitzeY + 1, 1, 1);
  if (o.glocke) {
    R(x, '#e7b84a', spitzeX + kippen * 3 - 1, spitzeY + 2, 2, 2);
    P(x, '#fff2b0', spitzeX + kippen * 3 - 1, spitzeY + 2);
  } else {
    R(x, FELL, spitzeX + kippen * 3 - 1, spitzeY + 1, 2, 2);
  }
  if (o.mehl) {
    P(x, '#fff', cx - 1, kopfOben - 4);
    P(x, '#fff', cx + 1, kopfOben - 6);
  }
}

function seite(x, o, cx, unten, bild) {
  const [nah, fern, hebNah, hebFern] = BEINE[bild];
  const wipp = bild === 1 || bild === 3 ? 1 : 0;
  const beinOben = unten - 1 - o.bein;
  // ferner Fuß, dann naher Fuß
  R(x, o.beineD, cx + fern, beinOben - hebFern, 2, o.bein);
  R(x, o.stiefel, cx + fern, unten - 1 - hebFern, 3, 2);
  R(x, o.beine, cx + nah, beinOben - hebNah, 2, o.bein);
  R(x, o.stiefel, cx + nah, unten - 1 - hebNah, 3, 2);
  P(x, '#6a4430', cx + nah + 2, unten - 1 - hebNah);

  const kb = o.koerperB;
  const kOben = beinOben - o.koerper - wipp;
  const kx = cx - Math.floor(kb / 2);
  R(x, o.kittel, kx, kOben, kb, o.koerper);
  R(x, o.kittelD, kx, kOben, 1, o.koerper);
  R(x, o.kittel, kx - 1, kOben + o.koerper - 2, kb + 2, 2); // Saum
  R(x, o.kittelD, kx - 1, kOben + o.koerper - 1, kb + 2, 1);
  const guertel = kOben + o.koerper - 3;
  R(x, '#4a2c1a', kx, guertel, kb, 1);
  P(x, '#e7b84a', kx + kb - 2, guertel);
  if (o.schuerze) {
    R(x, o.schuerze, cx, kOben + 1, Math.ceil(kb / 2) + 1, o.koerper - 1);
    R(x, o.schuerzeD, cx, kOben + o.koerper - 1, Math.ceil(kb / 2) + 1, 1);
  }
  if (o.knoepfe) for (let k = kOben + 2; k < guertel; k += 3) P(x, o.knoepfe, kx + kb - 1, k);

  // Kopf
  const kw = o.kopfB;
  const kopfOben = kOben - o.kopf;
  const hx = cx - Math.floor(kw / 2);
  R(x, HAUT, hx, kopfOben, kw, o.kopf);
  R(x, HAUT_D, hx, kopfOben, 1, o.kopf);
  R(x, o.haar, hx, kopfOben, 2, o.kopf - 2);
  const ay = kopfOben + Math.floor(o.kopf * 0.42);
  const ax = hx + kw - 2;
  P(x, AUGE, ax, ay);
  P(x, HAUT, hx + kw, ay + 1); // Nase
  P(x, HAUT_D, hx + kw, ay + 2);
  P(x, BACKE, ax - 1, ay + 2);
  P(x, '#8a3a32', ax, ay + 3);
  // spitzes Ohr hinten
  P(x, HAUT, hx - 1, ay - 1);
  P(x, HAUT, hx - 1, ay);
  P(x, HAUT, hx - 2, ay - 2);
  P(x, HAUT_D, hx - 1, ay + 1);
  if (o.brille) {
    P(x, o.brille, ax - 1, ay);
    P(x, o.brille, ax + 1, ay);
    P(x, o.brille, ax, ay - 1);
  }
  if (o.zopf) R(x, o.haar, hx - 2, kopfOben + 2, 2, o.kopf + 1);
  if (o.bart) {
    const lang = o.bartLang;
    for (let r = 0; r < lang; r++) {
      const w = Math.max(2, Math.round(kw * 0.7 - r * 0.35));
      R(x, o.bart, hx + kw - w + 1, ay + 2 + r, w, 1);
    }
    P(x, o.bartD, hx + kw - 2, ay + 2 + lang - 1);
  }
  // Arm (nah), schwingt gegen das nahe Bein
  const schwung = bild === 0 ? -1 : bild === 2 ? 1 : 0;
  const armX = cx - 1 + schwung;
  R(x, o.kittelD, armX, kOben + 1, 2, o.koerper - 2);
  R(x, HAUT, armX, kOben + o.koerper - 1, 2, 1);
  hut(x, o, cx, kopfOben, kw, -1);
}

function vorn(x, o, cx, unten, rueck) {
  const beinOben = unten - 1 - o.bein;
  R(x, o.beineD, cx - 3, beinOben, 2, o.bein);
  R(x, o.beine, cx + 1, beinOben, 2, o.bein);
  R(x, o.stiefel, cx - 3, unten - 1, 3, 2);
  R(x, o.stiefel, cx + 1, unten - 1, 3, 2);
  const kb = o.koerperB + (o.koerperB % 2 ? 0 : 1);
  const kOben = beinOben - o.koerper;
  const kx = cx - Math.floor(kb / 2);
  R(x, o.kittel, kx, kOben, kb, o.koerper);
  R(x, o.kittel, kx - 1, kOben + o.koerper - 2, kb + 2, 2);
  R(x, o.kittelD, kx - 1, kOben + o.koerper - 1, kb + 2, 1);
  const guertel = kOben + o.koerper - 3;
  R(x, '#4a2c1a', kx, guertel, kb, 1);
  if (!rueck) {
    P(x, '#e7b84a', cx, guertel);
    if (o.schuerze) R(x, o.schuerze, kx + 1, kOben + 2, kb - 2, o.koerper - 2);
    if (o.knoepfe) for (let k = kOben + 2; k < guertel; k += 3) P(x, o.knoepfe, cx, k);
  }
  // Arme
  R(x, o.kittelD, kx - 2, kOben + 1, 2, o.koerper - 3);
  R(x, o.kittelD, kx + kb, kOben + 1, 2, o.koerper - 3);
  R(x, HAUT, kx - 2, kOben + o.koerper - 2, 2, 1);
  R(x, HAUT, kx + kb, kOben + o.koerper - 2, 2, 1);
  // Kopf
  const kw = o.kopfB + (o.kopfB % 2 ? 0 : 1);
  const kopfOben = kOben - o.kopf;
  const hx = cx - Math.floor(kw / 2);
  R(x, rueck ? o.haar : HAUT, hx, kopfOben, kw, o.kopf);
  const ay = kopfOben + Math.floor(o.kopf * 0.42);
  for (const s of [-1, 1]) {
    const ox = s < 0 ? hx - 1 : hx + kw;
    P(x, HAUT, ox, ay - 1); P(x, HAUT, ox, ay); P(x, HAUT, ox + s, ay - 2);
  }
  if (!rueck) {
    R(x, o.haar, hx, kopfOben, kw, 1);
    P(x, AUGE, cx - 2, ay); P(x, AUGE, cx + 2, ay);
    P(x, HAUT_D, cx, ay + 1); P(x, HAUT_D, cx, ay + 2);
    P(x, BACKE, cx - 3, ay + 2); P(x, BACKE, cx + 3, ay + 2);
    P(x, '#8a3a32', cx, ay + 3);
    if (o.brille) {
      for (const ex of [cx - 2, cx + 2]) {
        P(x, o.brille, ex - 1, ay); P(x, o.brille, ex + 1, ay); P(x, o.brille, ex, ay - 1); P(x, o.brille, ex, ay + 1);
      }
      P(x, o.brille, cx, ay);
    }
    if (o.bart) {
      for (let r = 0; r < o.bartLang + 1; r++) {
        const w = Math.max(1, kw - 1 - Math.floor(r * 0.7));
        R(x, o.bart, cx - Math.floor(w / 2), ay + 2 + r, w, 1);
      }
      P(x, o.bartD, cx, ay + 2 + o.bartLang);
      P(x, '#8a3a32', cx, ay + 3);
    }
  } else if (o.zopf) {
    R(x, o.haar, cx - 1, kopfOben + o.kopf - 1, 3, 5);
  }
  hut(x, o, cx, kopfOben, kw, rueck ? 1 : -1);
}

function hoehe(o) {
  return o.hutH + o.kopf + o.koerper + o.bein + 8;
}

// Erzeugt alle Bilder einer Figur: rechts/links stehen + 4 Laufbilder, vorn, hinten.
export function figurBilder(name) {
  const o = TYPEN[name];
  const w = 32, h = hoehe(o) + 4;
  const cx = 16, unten = h - 2;
  const male = (f) => { const { c, x } = leinwand(w, h); f(x); return umriss(c); };
  const rechts = [-1, 0, 1, 2, 3].map((b) => male((x) => seite(x, o, cx, unten, b)));
  return {
    breite: w, hoehe: h, ankerX: cx, ankerY: unten,
    kopfY: unten - (o.bein + o.koerper + o.kopf + o.hutH + 2),
    rechts, links: rechts.map(gespiegelt),
    vorn: male((x) => vorn(x, o, cx, unten, false)),
    hinten: male((x) => vorn(x, o, cx, unten, true)),
  };
}

// Aufziehmaus aus Blech.
export function mausBild(gespiegelt_ = false) {
  const { c, x } = leinwand(12, 8);
  R(x, '#9aa0a8', 2, 3, 7, 3);
  R(x, '#c0c6cc', 3, 3, 4, 1);
  P(x, '#9aa0a8', 9, 4);
  P(x, '#e58fb0', 10, 4);
  P(x, '#1a1212', 8, 3);
  R(x, '#9aa0a8', 6, 2, 2, 1); // Ohr
  R(x, '#e7b84a', 4, 1, 1, 2); // Schlüssel
  R(x, '#e7b84a', 3, 0, 3, 1);
  R(x, '#7a7f86', 0, 5, 2, 1); // Schwanz
  R(x, '#2a2a2a', 3, 6, 1, 1); R(x, '#2a2a2a', 7, 6, 1, 1);
  umriss(c);
  return gespiegelt_ ? gespiegelt(c) : c;
}

// Der Weihnachtsmann im Sessel (nur für die Schlussszene).
export function weihnachtsmannImSessel(schlaeft = false) {
  const { c, x } = leinwand(70, 72);
  // Sessel
  R(x, '#6a1e2a', 4, 10, 62, 50);
  R(x, '#8a2a3a', 8, 14, 54, 40);
  R(x, '#6a1e2a', 0, 30, 12, 34);
  R(x, '#6a1e2a', 58, 30, 12, 34);
  R(x, '#4a141e', 6, 60, 6, 10);
  R(x, '#4a141e', 58, 60, 6, 10);
  // Körper
  R(x, '#c8323c', 16, 30, 38, 28);
  R(x, '#a02530', 16, 50, 38, 8);
  R(x, '#f4efe6', 33, 30, 4, 26);
  R(x, '#2a1c14', 16, 44, 38, 3);
  R(x, '#e7b84a', 32, 44, 6, 3);
  // Beine
  R(x, '#c8323c', 20, 56, 12, 8);
  R(x, '#c8323c', 38, 56, 12, 8);
  R(x, '#1e1418', 18, 62, 15, 6);
  R(x, '#1e1418', 37, 62, 15, 6);
  // Arme
  R(x, '#c8323c', 10, 32, 8, 18);
  R(x, '#c8323c', 52, 32, 8, 18);
  R(x, '#f4efe6', 10, 48, 8, 3);
  R(x, '#f4efe6', 52, 48, 8, 3);
  R(x, HAUT, 11, 51, 6, 4);
  R(x, HAUT, 53, 51, 6, 4);
  // Kopf
  R(x, HAUT, 26, 12, 18, 14);
  R(x, '#f4efe6', 22, 20, 26, 16);
  R(x, '#f4efe6', 25, 34, 20, 6);
  R(x, '#f4efe6', 29, 40, 12, 4);
  R(x, HAUT, 29, 17, 12, 6);
  if (schlaeft) { R(x, AUGE, 30, 18, 3, 1); R(x, AUGE, 37, 18, 3, 1); } else { P(x, AUGE, 31, 18); P(x, AUGE, 38, 18); }
  R(x, '#e98a86', 33, 20, 4, 3); // rote Nase (erkältet)
  R(x, '#f4efe6', 28, 22, 14, 3);
  R(x, '#cfc8bd', 30, 25, 10, 1);
  // Mütze
  R(x, '#f4efe6', 24, 9, 22, 4);
  R(x, '#c8323c', 27, 3, 16, 6);
  R(x, '#c8323c', 40, 1, 8, 4);
  R(x, '#f4efe6', 47, 0, 4, 4);
  // Schal und Decke
  R(x, '#3f8f4a', 24, 27, 22, 4);
  R(x, '#2b6636', 42, 31, 4, 8);
  R(x, '#d9c38a', 14, 52, 42, 10);
  R(x, '#b9a36a', 14, 56, 42, 2);
  umriss(c);
  return c;
}
