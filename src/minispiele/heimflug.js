// Minispiel „Heimflug“ (Kapitel 4): Der Schlitten fliegt, von hinten gesehen, in die Tiefe. Elfie lenkt
// zwischen drei Spuren. Vereiste Wolken muss sie umfliegen, und an den Sternbildern gilt der Reim:
// die Glocke links von uns lassen, genau über der Tannenspitze fliegen, nie über den Hut.
// Steuerung: Pfeiltasten oder A/D, oder Klick bzw. Tippen auf die linke oder rechte Bildhälfte.
// Drei Fehler in einem Abschnitt: Polka ist verwirrt, der Abschnitt beginnt neu (nicht das ganze Spiel).
//
// Benutzung: heimflugOverlay(g, { rufe, fertig }) gibt das Overlay zurück (g.overlay = …).
// rufe: Sätze aus kapitel4.js (Paare [Sprecher, Satz], dort für das Sprachskript auffindbar).
// fertig(g): wird einmal aufgerufen, wenn der Flug geschafft ist (auch über loesen).
import { W, H, R, P, linie, kreis, ellipse, leinwand, zufall, umriss } from '../engine/pixel.js';
import { klang, plappern } from '../engine/klang.js';
import { sternbild, STERNBILDER, ORTE4 } from '../art/orte4.js';

// ---------- Perspektive ----------
// Welt: lat (seitlich, Spuren bei -1, 0, 1 mal SPUR), h (nach unten, von der Kamera aus), z (Tiefe).
const HOR = 62;            // Horizont (Fluchtpunkt bei x 160)
const F = 100;             // Brennweite
const Z_SCHLITTEN = 2.5;   // Tiefe des Schlittens
const Z_POLKA = 4.6;       // Polka fliegt vorneweg
const Z_WEIT = 30;         // hier tauchen Wolken und Sternbilder auf
const ANFLUG = 3.0;        // Sekunden von Z_WEIT bis zum Schlitten
const TEMPO = (Z_WEIT - Z_SCHLITTEN) / ANFLUG;
const SPUR = 1.9;          // Abstand der Spuren
const HOEHE = 2.0;         // Flughöhe unter der Kamera
const BODEN = 3.8;         // Wolkenmeer
const MAX_FEHLER = 3;
const proj = (lat, h, z) => [160 + (lat * F) / z, HOR + (h * F) / z];
// Tiefe eines Dings nach seinem Alter (Sekunden seit dem Auftauchen). Nicht gleichmäßig in z, sondern
// fast gleichmäßig in der Bildgröße: So wächst eine Wolke stetig heran, statt erst winzig zu bleiben
// und im letzten Augenblick heranzuschießen. Man sieht früh, in welcher Spur sie kommt.
function tiefe(alter) {
  const k = Math.max(0, alter / ANFLUG);
  const kk = k <= 1 ? k ** 1.25 : 1 + (k - 1) * 1.25;
  return 1 / (1 / Z_WEIT + (1 / Z_SCHLITTEN - 1 / Z_WEIT) * kk);
}

// Abschnitte: [Ankunft in Sekunden seit Abschnittsbeginn, [[Art, Spur], …]]. Jede Welle lässt genau
// eine oder zwei richtige Spuren offen, und zwischen zwei Wellen bleibt Zeit für zwei Spurwechsel.
const ABSCHNITTE = [
  { ruf: 'wolken', regeln: [], dauer: 15, wellen: [
    [3.5, [['wolke', 0]]], [6, [['wolke', -1]]], [8.5, [['wolke', 0], ['wolke', 1]]],
    [11, [['wolke', -1], ['wolke', 0]]], [13.5, [['wolke', 1], ['wolke', -1]]],
  ] },
  { ruf: 'glocke', regeln: ['glocke'], dauer: 15.5, wellen: [
    [4.5, [['glocke', -1]]], [7, [['glocke', 0]]], [9.5, [['wolke', 1], ['glocke', -1]]],
    [12, [['glocke', 0], ['wolke', -1]]], [14.5, [['wolke', 0], ['wolke', -1]]],
  ] },
  { ruf: 'tanne', regeln: ['glocke', 'tanne', 'muetze'], dauer: 16.5, wellen: [
    [5, [['tanne', 1]]], [7.5, [['muetze', 0]]], [10, [['tanne', -1], ['wolke', 0]]],
    [12.5, [['muetze', -1], ['muetze', 1]]], [15, [['tanne', 0], ['wolke', 1]]],
  ] },
  { ruf: 'alles', regeln: ['glocke', 'tanne', 'muetze'], dauer: 17, wellen: [
    [4.5, [['glocke', -1], ['muetze', 1]]], [7, [['tanne', 1], ['wolke', 0]]], [9.5, [['glocke', 0], ['muetze', -1]]],
    [12, [['wolke', -1], ['wolke', 1]]], [14.5, [['tanne', 0], ['glocke', -1]]], [16.5, [['wolke', 1]]],
  ] },
];
const REGEL_TEXT = { glocke: 'Bell on the left', tanne: 'right over the Fir Tree', muetze: 'never over the Hat' };
// Höhe der Dinge: Wolken und Glocke auf Flughöhe, Tanne und Hut darunter (wir fliegen darüber hinweg).
// Sterne zum Einsammeln schweben knapp über dem Schlitten.
const HOEHE_VON = { wolke: HOEHE, glocke: HOEHE - 0.1, tanne: HOEHE + 0.62, muetze: HOEHE + 0.6, stern: HOEHE - 0.3 };

// In welchen Spuren darf der Schlitten bei einer Welle sein?
function erlaubt(teile) {
  return [-1, 0, 1].filter((p) => teile.every(([art, spur]) => {
    if (art === 'wolke' || art === 'muetze') return p !== spur;
    if (art === 'glocke') return p > spur;
    if (art === 'tanne') return p === spur;
    return true;
  }));
}

// Sterne zum Einsammeln (freiwillig): In jeder Lücke zwischen zwei Wellen eine Dreierkette in einer
// Spur, die für die nächste Welle richtig ist. Wer sie holt, muss also nie gegen den Reim fliegen,
// aber manchmal früh die Spur wechseln. Ergebnis: [[Ankunft, Spur], …]
function sterneFuer(nr) {
  const a = ABSCHNITTE[nr];
  const liste = [];
  let vorher = 0.8;
  a.wellen.forEach(([ankunft, teile], i) => {
    if (ankunft - vorher >= 2) {
      const ok = erlaubt(teile);
      const spur = ok.length ? ok[(i + nr) % ok.length] : 0;
      const mitte = (vorher + ankunft) / 2;
      for (const d of [-0.3, 0, 0.3]) liste.push([mitte + d, spur]);
    }
    vorher = ankunft;
  });
  return liste;
}
const STERNE_GESAMT = ABSCHNITTE.reduce((n, _, i) => n + sterneFuer(i).length, 0);

// Schneeflocken, die am Schlitten vorbeisausen
function neueFlocke(weit = true) {
  return { lat: (Math.random() * 2 - 1) * 7, h: -2.5 + Math.random() * 6.5, z: weit ? Z_WEIT * (0.6 + Math.random() * 0.4) : 1 + Math.random() * Z_WEIT };
}

// ---------- Bilder: Schlitten von hinten, Polka von hinten ----------

let schlittenC = null, polkaC = null;

function schlittenHinten() {
  const { c, x } = leinwand(62, 50);
  const o = 4; // alles etwas tiefer, Platz für die Mützen
  // Elfie vorn in der Mitte (am weitesten weg, daher zuerst): grüner Kittel, rote Mütze mit Glöckchen
  ellipse(x, '#2b6636', 31, 13 + o, 4, 3);
  ellipse(x, '#3f8f4a', 31, 12 + o, 3, 2);
  kreis(x, '#a8642e', 31, 7 + o, 3);
  R(x, '#8a4e22', 29, 8 + o, 5, 2);
  R(x, '#f4efe6', 27, 4 + o, 9, 2);
  for (let j = 0; j < 7; j++) R(x, j < 3 ? '#c8323c' : '#a02830', 28 + Math.floor(j / 3), 3 + o - j, 7 - Math.floor(j * 0.9), 1);
  P(x, '#e7b84a', 35, -3 + o); P(x, '#fff2b0', 35, -4 + o);
  // der leere Geschenksack hinten rechts, Pip sitzt darauf
  ellipse(x, '#6a4428', 45, 19 + o, 9, 7);
  ellipse(x, '#8a5a32', 45, 18 + o, 8, 6);
  ellipse(x, '#a06e44', 42, 15 + o, 3, 2);
  ellipse(x, '#c8a032', 46, 12 + o, 4, 3);
  ellipse(x, '#e2b33c', 46, 11 + o, 3, 2);
  kreis(x, '#e0c070', 46, 7 + o, 2);
  R(x, '#f4efe6', 43, 5 + o, 7, 2);
  for (let j = 0; j < 5; j++) R(x, j < 2 ? '#3d6db5' : '#27497f', 44 + Math.floor(j / 2), 4 + o - j, 5 - j, 1);
  P(x, '#f4efe6', 47, -1 + o);
  // Santa hinten links: breiter roter Rücken, weißes Haar, Mütze mit Bommel
  ellipse(x, '#a02530', 18, 17 + o, 12, 9);
  ellipse(x, '#c8323c', 18, 16 + o, 11, 8);
  R(x, '#e05a5a', 12, 10 + o, 8, 1);
  ellipse(x, '#f4efe6', 18, 7 + o, 6, 4);
  ellipse(x, '#dcd6cc', 18, 9 + o, 5, 2);
  R(x, '#f4efe6', 11, 3 + o, 15, 3);
  for (let j = 0; j < 6; j++) R(x, '#c8323c', 12 + j, 2 + o - j, 13 - j * 2, 1);
  R(x, '#c8323c', 18, -4 + o, 5, 2); R(x, '#c8323c', 22, -3 + o, 3, 2);
  kreis(x, '#f4efe6', 26, -1 + o, 2);
  // Rückwand des Schlittens: rot mit Goldkante und Schnörkel, Seitenwangen mit Knäufen
  R(x, '#b8282e', 4, 20 + o, 54, 16);
  R(x, '#8e1f2b', 4, 31 + o, 54, 5);
  R(x, '#e7b84a', 4, 20 + o, 54, 2);
  R(x, '#e7b84a', 4, 34 + o, 54, 1);
  R(x, '#8e1f2b', 1, 14 + o, 5, 22); R(x, '#8e1f2b', 56, 14 + o, 5, 22);
  R(x, '#b8282e', 2, 15 + o, 2, 20); R(x, '#b8282e', 57, 15 + o, 2, 20);
  kreis(x, '#e7b84a', 3, 13 + o, 2); kreis(x, '#e7b84a', 58, 13 + o, 2);
  kreis(x, '#e7b84a', 31, 27 + o, 4); kreis(x, '#b8282e', 31, 27 + o, 2); P(x, '#e7b84a', 31, 27 + o);
  for (const i of [13, 21, 41, 49]) { P(x, '#e7b84a', i, 26 + o); R(x, '#e7b84a', i - 1, 27 + o, 3, 1); P(x, '#e7b84a', i, 28 + o); }
  // Kufen mit Streben
  for (const sx of [9, 14, 46, 51]) R(x, '#6a6a72', sx, 36 + o, 2, 5);
  R(x, '#8a8a92', 5, 41 + o, 14, 2); R(x, '#c8c8d0', 5, 41 + o, 14, 1);
  R(x, '#8a8a92', 43, 41 + o, 14, 2); R(x, '#c8c8d0', 43, 41 + o, 14, 1);
  umriss(c);
  return c;
}

// Polka von hinten im Galopp, zwei Bilder
function polkaHinten(bild) {
  const { c, x } = leinwand(26, 26);
  const fell = '#8a5a3a', dunkel = '#6a4228', hell = '#c8a07a';
  // Geweih
  linie(x, '#d8c8a0', 10, 6, 6, 1); linie(x, '#d8c8a0', 7, 3, 4, 3); linie(x, '#d8c8a0', 8, 2, 8, 0);
  linie(x, '#d8c8a0', 15, 6, 19, 1); linie(x, '#d8c8a0', 18, 3, 21, 3); linie(x, '#d8c8a0', 17, 2, 17, 0);
  // Kopf und Ohren
  ellipse(x, dunkel, 12, 7, 3, 2);
  P(x, dunkel, 8, 6); P(x, dunkel, 17, 6);
  // Rumpf, rund von hinten, mit hellem Spiegel und Schwanz
  ellipse(x, dunkel, 12, 13, 7, 6);
  ellipse(x, fell, 12, 12, 6, 5);
  ellipse(x, hell, 12, 15, 3, 2);
  R(x, '#f4efe6', 11, 11, 3, 2);
  // Geschirr mit Glöckchen
  R(x, '#c8323c', 6, 9, 13, 2);
  P(x, '#e7b84a', 12, 11);
  // Beine im Galopp
  const b = bild ? [[7, 18, 6, 22], [17, 18, 18, 22]] : [[7, 18, 8, 21], [17, 18, 16, 21]];
  for (const [ax, ay, bx, by] of b) { linie(x, dunkel, ax, ay, bx, by); linie(x, dunkel, ax + 1, ay, bx + 1, by); P(x, '#2a1a10', bx, by + 1); P(x, '#2a1a10', bx + 1, by + 1); }
  umriss(c);
  return c;
}

// ---------- Himmel ----------

const STERNE = (() => {
  const r = zufall(461);
  return Array.from({ length: 80 }, () => ({ x: r() * (W + 40) - 20, y: r() * (HOR - 8), hell: r() < 0.25, ph: r() * 6 }));
})();
const PUFFS = (() => {
  const r = zufall(463);
  return Array.from({ length: 46 }, () => ({ lat: (r() * 2 - 1) * 10, z0: r() * 28, r: 0.7 + r() * 0.9 }));
})();

function himmel(x, t, versatz) {
  const farben = ['#05071a', '#080b22', '#0b102a', '#0f1534', '#141b3e', '#1a2248', '#222b54'];
  for (let j = 0; j < HOR; j++) R(x, farben[Math.min(farben.length - 1, Math.floor((j / HOR) * farben.length))], 0, j, W, 1);
  // Nordlicht: grüne und violette Vorhänge, die langsam wehen
  x.save();
  for (let i = 0; i < W; i++) {
    const y = 16 + Math.sin(i * 0.022 + t * 0.35) * 8 + Math.sin(i * 0.061 - t * 0.6) * 3;
    const lang = 12 + Math.sin(i * 0.05 + t * 0.9) * 5 + Math.sin(i * 0.13 + t * 0.3) * 3;
    x.globalAlpha = 0.16; R(x, '#3ad89a', i, y, 1, lang);
    x.globalAlpha = 0.12; R(x, '#7ef0c0', i, y + lang * 0.55, 1, lang * 0.35);
    x.globalAlpha = 0.08; R(x, '#9a7ae8', i, y - lang * 0.6, 1, lang * 0.6);
  }
  x.restore();
  for (const s of STERNE) {
    const sx = ((s.x - versatz * 3) % (W + 40) + W + 40) % (W + 40) - 20;
    const funkeln = Math.sin(t * 2.2 + s.ph) > 0.7;
    P(x, s.hell ? '#fff8d0' : '#8a92b0', sx, s.y);
    if (s.hell && funkeln) { P(x, '#c8c4a0', sx - 1, s.y); P(x, '#c8c4a0', sx + 1, s.y); P(x, '#c8c4a0', sx, s.y - 1); P(x, '#c8c4a0', sx, s.y + 1); }
  }
  // Mondsichel
  kreis(x, '#f4eccc', 276, 20, 6); kreis(x, '#0b102a', 279, 18, 6);
  // Wolkenmeer unter uns, vom Horizont bis vorn heller
  const meer = ['#1e2850', '#232e5a', '#283462', '#2e3b6c', '#344376', '#3a4a80'];
  for (let j = HOR; j < H; j++) R(x, meer[Math.min(meer.length - 1, Math.floor(((j - HOR) / (H - HOR)) * meer.length))], 0, j, W, 1);
  x.save(); x.globalAlpha = 0.25; R(x, '#5a6aa8', 0, HOR, W, 2); x.globalAlpha = 0.12; R(x, '#8a9ad8', 0, HOR - 2, W, 2); x.restore();
}

function wolkenmeer(x, t, versatz) {
  const liste = PUFFS.map((p) => ({ p, z: ((p.z0 - t * TEMPO * 0.9) % 28 + 28) % 28 + 2.2 }));
  liste.sort((a, b) => b.z - a.z);
  for (const { p, z } of liste) {
    const [cx, cy] = proj(p.lat - versatz * 0.5, BODEN, z);
    const rx = Math.round((p.r * F) / z), ry = Math.max(1, Math.round(rx * 0.32));
    if (cy - ry > H || cx + rx < 0 || cx - rx > W) continue;
    const nah = Math.min(1, 4 / z);
    ellipse(x, nah > 0.6 ? '#4a5a92' : nah > 0.3 ? '#3e4d86' : '#34427a', cx, cy, rx, ry);
    ellipse(x, nah > 0.6 ? '#6a7ab0' : '#4e5e98', cx - Math.round(rx * 0.2), cy - Math.round(ry * 0.4), Math.round(rx * 0.6), Math.max(1, Math.round(ry * 0.5)));
  }
}

// Leuchtende Sternenpfade auf dem Wolkenmeer: zeigen die drei Spuren und das Tempo.
function sternenpfade(x, t) {
  for (const s of [-1, 0, 1]) {
    for (let k = 0; k < 14; k++) {
      const z = ((k * 2.1 - t * TEMPO) % 29.4 + 29.4) % 29.4 + 2.4;
      const [px, py] = proj(s * SPUR, BODEN - 0.3, z);
      if (py > H) continue;
      const hell = z < 8;
      P(x, hell ? '#c8d4ff' : '#6a7ab8', px, py);
      if (z < 5) { P(x, '#8a9ad8', px - 1, py); P(x, '#8a9ad8', px + 1, py); }
    }
  }
}

// ---------- Hindernisse und Wegmarken ----------

const WOLKE_PUFFS = [[-0.48, 0.06, 0.34], [0, -0.12, 0.46], [0.48, 0.06, 0.34], [-0.22, 0.17, 0.3], [0.26, 0.17, 0.3]];

function eisWolke(x, cx, cy, s, t, id) {
  x.save(); x.globalAlpha = 0.14; ellipse(x, '#bfe0ff', cx, cy, Math.round(s * 0.95), Math.round(s * 0.6)); x.restore();
  for (const [dx, dy, r] of WOLKE_PUFFS) ellipse(x, '#1a2242', cx + dx * s, cy + dy * s, Math.round(r * s) + 1, Math.round(r * s * 0.8) + 1);
  for (const [dx, dy, r] of WOLKE_PUFFS) ellipse(x, '#8eb0d8', cx + dx * s, cy + dy * s, Math.round(r * s), Math.round(r * s * 0.8));
  for (const [dx, dy, r] of WOLKE_PUFFS.slice(0, 3)) ellipse(x, '#d8ecfa', cx + (dx - 0.06) * s, cy + (dy - 0.1) * s, Math.round(r * s * 0.6), Math.round(r * s * 0.45));
  if (s < 8) return;
  // Eiszapfen an der Unterseite
  const unten = cy + 0.38 * s;
  for (let k = -3; k <= 3; k++) {
    const ix = cx + k * 0.17 * s, lang = Math.max(2, Math.round(s * (0.1 + ((k + 7 + id) % 3) * 0.06)));
    for (let j = 0; j < lang; j++) R(x, j < lang / 2 ? '#cfe6f4' : '#a8d0ea', ix - (j < lang / 3 ? 1 : 0), unten + j, j < lang / 3 ? 2 : 1, 1);
  }
  // Eiskristalle, die funkeln
  for (let k = 0; k < 5; k++) {
    const kx = cx + Math.sin(k * 2.1 + id) * 0.5 * s, ky = cy + Math.cos(k * 1.7 + id) * 0.18 * s - 0.05 * s;
    const an = Math.sin(t * 4 + k * 1.3 + id) > 0.2;
    P(x, '#ffffff', kx, ky);
    if (an && s > 14) { P(x, '#e8f8ff', kx - 1, ky); P(x, '#e8f8ff', kx + 1, ky); P(x, '#e8f8ff', kx, ky - 1); P(x, '#e8f8ff', kx, ky + 1); }
  }
}

function wegmarke(x, art, cx, cy, s, t) {
  // ein leuchtender Hof, dann das Sternbild selbst
  x.save(); x.globalAlpha = 0.12; ellipse(x, '#9ab0ff', cx, cy, Math.round(s * 0.52), Math.round(s * 0.52)); x.restore();
  x.save(); x.globalAlpha = 0.1; ellipse(x, '#c8d4ff', cx, cy, Math.round(s * 0.34), Math.round(s * 0.34)); x.restore();
  sternbild(x, art, cx, cy, false, Math.max(0.2, s / 22), t);
}

// ---------- Das Overlay ----------

export function heimflugOverlay(g, { rufe, fertig }) {
  if (!schlittenC) { schlittenC = schlittenHinten(); polkaC = [polkaHinten(0), polkaHinten(1)]; }
  const ov = {
    art: 'heimflug',
    zeiger: true,
    zustand: g.zustand,       // gehört zu diesem Spielstand (neues Spiel: neues Overlay)
    zeit: 0,                  // Sekunden seit Spielbeginn
    phase: 'vorlauf',         // vorlauf, flug, pause, ankunft, fertig
    phaseZeit: 0,
    abschnitt: 0,
    aZeit: 0,                 // Sekunden seit Beginn des Abschnitts
    welle: 0,
    dinge: [],
    spur: 0, px: 0, polkaPx: 0,
    fehler: 0, wackeln: 0, blitz: 0,
    funken: [],
    ruf: null, rufListe: [],
    gutZaehler: 0,
    erledigt: false,
    sterneGesamt: 0,        // eingesammelt in fertigen Abschnitten
    sterneAbschnitt: 0,     // eingesammelt im laufenden Abschnitt
    sternSerie: 0,
    sternWelle: 0,
    flocken: Array.from({ length: 46 }, () => neueFlocke(false)),
    spurZeit: 0,
    neigung: 0,
    leinwand: leinwand(90, 80),

    // ---------- Sprechen ohne Sprechblase: Rufe blockieren die Steuerung nicht ----------
    rufen(paare, vorrang = false) {
      if (!paare || !paare.length) return;
      if (vorrang) { this.rufListe = []; this.ruf = null; }
      for (const [wer, text] of paare) this.rufListe.push({ wer, text });
    },
    // Ein Ruf aus der Liste, nie derselbe wie beim letzten Mal aus dieser Liste.
    einRuf(liste) {
      if (!liste || !liste.length) return;
      const letzte = this.zuletzt.get(liste);
      let i = Math.floor(Math.random() * liste.length);
      if (liste.length > 1 && i === letzte) i = (i + 1 + Math.floor(Math.random() * (liste.length - 1))) % liste.length;
      this.zuletzt.set(liste, i);
      this.rufen([liste[i]], true);
    },
    zuletzt: new Map(),
    rufTakt(dt) {
      if (this.ruf) {
        this.ruf.alter += dt;
        const neu = Math.min(this.ruf.text.length, Math.floor(this.ruf.alter / 0.028));
        if (neu > this.ruf.gezeigt) { plappern(this.ruf.wer, this.ruf.text, this.ruf.gezeigt, neu); this.ruf.gezeigt = neu; }
        if (this.ruf.alter > 1.1 + this.ruf.text.length * 0.045) this.ruf = null;
      }
      if (!this.ruf && this.rufListe.length) this.ruf = { ...this.rufListe.shift(), alter: 0, gezeigt: 0 };
    },

    // ---------- Steuerung ----------
    lenke(r) {
      if (this.phase === 'fertig' || this.phase === 'ankunft') return;
      const neu = Math.max(-1, Math.min(1, this.spur + r));
      if (neu !== this.spur) { this.spur = neu; klang.piep(); }
    },
    taste(g2, key, unten) {
      if (!unten) return ['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(key);
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') { this.lenke(-1); return true; }
      if (key === 'ArrowRight' || key === 'd' || key === 'D') { this.lenke(1); return true; }
      return false;
    },
    klick(g2, x, y) {
      if (y >= H) return;
      this.lenke(x < W / 2 ? -1 : 1);
    },
    hover: () => null,
    loesen(g2) { this.gewinnen(g2); },

    // ---------- Ablauf ----------
    gewinnen(g2) {
      if (this.erledigt) return;
      this.erledigt = true;
      this.phase = 'fertig';
      if (g2.overlay === this) g2.overlay = null;
      fertig(g2);
    },
    abschnittStarten(neu) {
      this.aZeit = 0;
      this.welle = 0;
      this.fehler = 0;
      this.dinge = [];
      // Sterne: Wer einen Abschnitt neu fliegt, sammelt dessen Sterne noch einmal.
      if (!neu) this.sterneGesamt += this.sterneAbschnitt;
      this.sterneAbschnitt = 0;
      this.sternSerie = 0;
      this.sternListe = sterneFuer(this.abschnitt);
      this.sternWelle = 0;
      this.phase = 'flug';
      const a = ABSCHNITTE[this.abschnitt];
      this.rufen(neu ? [] : rufe[a.ruf]);
    },
    takt(g2, dt) {
      if (this.erledigt) return;
      dt = Math.min(dt, 0.05);
      this.zeit += dt;
      this.phaseZeit += dt;
      const vorherPx = this.px;
      this.px += (this.spur - this.px) * Math.min(1, dt * 11);
      // Schräglage in der Kurve, weich nachgezogen
      this.neigung += (Math.max(-0.22, Math.min(0.22, (this.px - vorherPx) / Math.max(dt, 0.001) * 0.05)) - this.neigung) * Math.min(1, dt * 10);
      // Schnee rauscht vorbei
      for (const f of this.flocken) { f.z -= TEMPO * 1.3 * dt; if (f.z < 0.7) Object.assign(f, neueFlocke()); }
      // Glitzerspur hinter den Kufen
      if (this.phase !== 'fertig' && this.funken.length < 140) {
        const [sx, sy] = this.schlittenPos();
        for (const kx of [-20, 20]) {
          if (Math.random() < 0.5) this.funken.push({ x: sx + kx + (Math.random() - 0.5) * 6, y: sy + 13, vx: (Math.random() - 0.5) * 10, vy: 10 + Math.random() * 14, leben: 0.45 + Math.random() * 0.3, farbe: Math.random() < 0.5 ? '#ffe08a' : '#fff8d0' });
        }
      }
      this.polkaPx += (this.px - this.polkaPx) * Math.min(1, dt * 5);
      this.wackeln = Math.max(0, this.wackeln - dt);
      this.blitz = Math.max(0, this.blitz - dt);
      this.rufTakt(dt);
      for (const f of this.funken) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 30 * dt; f.leben -= dt; }
      this.funken = this.funken.filter((f) => f.leben > 0);
      if (this.phase === 'vorlauf') {
        if (this.phaseZeit < dt * 1.5) this.rufen(rufe.start);
        if (this.phaseZeit > 2.2) this.abschnittStarten(false);
        return;
      }
      if (this.phase === 'pause') {
        // nach drei Fehlern: kurz durchatmen, dann denselben Abschnitt noch einmal
        for (const d of this.dinge) { d.alter += dt; d.z = tiefe(d.alter); }
        this.dinge = this.dinge.filter((d) => d.z > 0.9);
        if (this.phaseZeit > 2.4) this.abschnittStarten(true);
        return;
      }
      if (this.phase === 'ankunft') {
        if (this.phaseZeit > 4.2) this.gewinnen(g2);
        return;
      }
      // Flug
      const a = ABSCHNITTE[this.abschnitt];
      this.aZeit += dt;
      while (this.welle < a.wellen.length && this.aZeit >= a.wellen[this.welle][0] - ANFLUG) {
        const [ankunft, teile] = a.wellen[this.welle];
        const alter = this.aZeit - (ankunft - ANFLUG);
        for (const [art, spur] of teile) this.dinge.push({ art, spur, alter, z: tiefe(alter), geprueft: false, id: this.welle * 3 + spur + 1 });
        this.welle++;
      }
      while (this.sternWelle < this.sternListe.length && this.aZeit >= this.sternListe[this.sternWelle][0] - ANFLUG) {
        const [ankunft, spur] = this.sternListe[this.sternWelle];
        const alter = this.aZeit - (ankunft - ANFLUG);
        this.dinge.push({ art: 'stern', spur, alter, z: tiefe(alter), geprueft: false, id: this.sternWelle });
        this.sternWelle++;
      }
      for (const d of this.dinge) {
        d.alter += dt;
        d.z = tiefe(d.alter);
        if (!d.geprueft && d.alter >= ANFLUG) { d.geprueft = true; this.pruefe(g2, d); }
      }
      this.dinge = this.dinge.filter((d) => d.z > 0.9);
      if (this.phase !== 'flug') return;
      if (this.aZeit >= a.dauer && this.welle >= a.wellen.length && this.dinge.every((d) => d.geprueft)) {
        if (this.abschnitt < ABSCHNITTE.length - 1) { this.abschnitt++; this.abschnittStarten(false); } else {
          this.phase = 'ankunft';
          this.phaseZeit = 0;
          this.sterneGesamt += this.sterneAbschnitt;
          this.sterneAbschnitt = 0;
          this.rufen(rufe.ende, true);
          if (rufe.sterne && this.sterneGesamt >= STERNE_GESAMT * 0.75) this.rufen(rufe.sterne);
          klang.jubel();
        }
      }
    },
    // Ein Ding ist auf Höhe des Schlittens: Stimmt die Spur?
    pruefe(g2, d) {
      const p = Math.round(this.px);
      if (d.art === 'stern') {
        if (p !== d.spur) { this.sternSerie = 0; return; }
        d.gesammelt = true;
        this.sterneAbschnitt++;
        klang.ping(this.sternSerie++);
        const [sx, sy] = this.schlittenPos();
        for (let k = 0; k < 6; k++) this.funken.push({ x: sx, y: sy - 30, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 30, leben: 0.5, farbe: k % 2 ? '#ffffff' : '#ffe08a' });
        return;
      }
      let fehler = null;
      if (d.art === 'wolke' && p === d.spur) fehler = 'wolke';
      else if (d.art === 'glocke') fehler = p === d.spur ? 'glocke_durch' : p < d.spur ? 'glocke_rechts' : null;
      else if (d.art === 'tanne' && p !== d.spur) fehler = 'tanne_fehlt';
      else if (d.art === 'muetze' && p === d.spur) fehler = 'muetze';
      const [sx, sy] = this.schlittenPos();
      if (!fehler) {
        if (d.art === 'wolke') return;
        klang.bimmel();
        for (let k = 0; k < 10; k++) this.funken.push({ x: sx, y: sy - 12, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 40, leben: 0.7, farbe: k % 2 ? '#fff2b0' : '#ffe08a' });
        // Nicht jedes Mal loben, sonst wird es langweilig
        if (++this.gutZaehler % 2 === 1) this.einRuf(rufe.gut);
        return;
      }
      klang.nein();
      this.wackeln = 0.7;
      this.blitz = 0.25;
      if (d.art === 'wolke') d.getroffen = true;
      for (let k = 0; k < 12; k++) this.funken.push({ x: sx + (Math.random() - 0.5) * 30, y: sy - 10, vx: (Math.random() - 0.5) * 80, vy: -20 - Math.random() * 30, leben: 0.6, farbe: k % 2 ? '#e8f8ff' : '#a8d0ea' });
      this.fehler++;
      if (this.fehler >= MAX_FEHLER) {
        this.einRuf(rufe.neu);
        this.phase = 'pause';
        this.phaseZeit = 0;
      } else this.einRuf(rufe[fehler]);
    },
    schlittenPos() {
      const [x0, y0] = proj(this.px * SPUR, HOEHE, Z_SCHLITTEN);
      const wack = this.wackeln > 0 ? Math.round(Math.sin(this.zeit * 50) * 3 * (this.wackeln / 0.7)) : 0;
      return [Math.round(x0 + wack), Math.round(y0 + Math.sin(this.zeit * 2.4) * 1.5)];
    },

    // ---------- Zeichnen ----------
    zeichne(x, g2, t) {
      const z = this.zeit;
      himmel(x, z, this.px);
      // Ankunft: die Lichter der Werkstatt tauchen am Horizont auf
      if (this.phase === 'ankunft' || this.phase === 'fertig') {
        const k = Math.min(1, this.phaseZeit / 3);
        for (let i = 0; i < 9; i++) {
          const lx = 160 + (i - 4) * (3 + k * 5), ly = HOR - 1 - Math.round(k * 3) - (i % 3);
          R(x, '#ffe08a', lx, ly, 1 + Math.round(k), 1 + Math.round(k));
        }
        ORTE4.schein(x, 160, HOR - 2, Math.round(20 + k * 40), Math.round(6 + k * 8), '#ffd890');
      }
      wolkenmeer(x, z, this.px);
      sternenpfade(x, z);
      this.malSchnee(x, false);
      // ferne Dinge zuerst
      const liste = [...this.dinge].sort((a, b) => b.z - a.z);
      // Weit weg hinter Polka. Was näher als Polka ist, kommt über den Schlitten (sonst verdeckt er
      // genau das, was in seiner eigenen Spur heranfliegt); vor der Ankunft leicht durchscheinend.
      for (const d of liste.filter((e) => e.z >= Z_POLKA)) this.malDing(x, d, z);
      this.malPolka(x, z);
      this.malSchlitten(x, z);
      for (const d of liste.filter((e) => e.z < Z_POLKA)) this.malDing(x, d, z, d.art === 'wolke' ? (d.z > Z_SCHLITTEN ? 0.62 : 0.75) : (d.z > Z_SCHLITTEN ? 0.82 : 1));
      for (const f of this.funken) { x.save(); x.globalAlpha = Math.min(1, f.leben * 2); P(x, f.farbe, f.x, f.y); x.restore(); }
      this.malSchnee(x, true);
      // eingesammelte Sterne, oben links neben den Fehlersternen
      sternchen(x, 55, 9, 1, '#ffe08a', z);
      if (this.blitz > 0) { x.save(); x.globalAlpha = this.blitz * 1.2; R(x, '#a8d0ea', 0, 0, W, 2); R(x, '#a8d0ea', 0, H - 2, W, 2); R(x, '#a8d0ea', 0, 0, 2, H); R(x, '#a8d0ea', W - 2, 0, 2, H); x.restore(); }
      // Anzeige: drei Sterne für die Fehler, oben rechts der Weg von der Insel zum Nordpol
      for (let i = 0; i < MAX_FEHLER; i++) {
        const voll = i < MAX_FEHLER - this.fehler;
        const sx = 22 + i * 10, sy = 9; // rechts vom Menüknopf
        const f = voll ? '#ffe08a' : '#3a3a5a';
        R(x, f, sx - 1, sy - 3, 3, 7); R(x, f, sx - 3, sy - 1, 7, 3);
        if (voll) P(x, '#fff8d0', sx, sy);
      }
      const fortschritt = this.phase === 'ankunft' || this.phase === 'fertig' ? 1
        : Math.min(1, (this.abschnitt + (this.phase === 'flug' ? this.aZeit / ABSCHNITTE[this.abschnitt].dauer : 0)) / ABSCHNITTE.length);
      for (let i = 260; i <= 308; i += 3) P(x, '#5a6aa0', i, 9);
      R(x, '#dce8f2', 256, 8, 4, 3);
      R(x, '#ffe08a', 309, 7, 3, 3);
      const mx = Math.round(260 + fortschritt * 48);
      R(x, '#b8282e', mx - 2, 7, 5, 3); R(x, '#e7b84a', mx - 2, 7, 5, 1);
    },
    // Schneeflocken: die fernen hinter dem Schlitten, die nahen davor
    malSchnee(x, vorn) {
      for (const f of this.flocken) {
        if ((f.z < Z_SCHLITTEN) !== vorn) continue;
        const [fx, fy] = proj(f.lat - this.px * SPUR * 0.6, f.h, f.z);
        if (fx < -2 || fx > W + 2 || fy < -2 || fy > H + 2) continue;
        x.save();
        x.globalAlpha = Math.min(0.9, 2.2 / f.z);
        const gr = f.z < 1.6 ? 2 : 1;
        R(x, '#f4f8ff', fx, fy, gr, gr);
        if (f.z < 2.2) { x.globalAlpha *= 0.4; R(x, '#f4f8ff', fx, fy - gr - 1, gr, gr); } // Schlieren: es geht schnell
        x.restore();
      }
    },
    malDing(x, d, z, alpha = 1) {
      if (d.gesammelt) return;
      const [cx, cy] = proj(d.spur * SPUR, HOEHE_VON[d.art], d.z);
      const s = F / d.z;
      // vorbei: schnell ausblenden
      const nah = d.z < Z_SCHLITTEN ? Math.max(0, (d.z - 0.9) / (Z_SCHLITTEN - 0.9)) : 1;
      x.save();
      x.globalAlpha = nah * alpha;
      if (d.art === 'wolke') eisWolke(x, Math.round(cx), Math.round(cy), s * 1.5, z, d.id);
      else if (d.art === 'stern') sternchen(x, Math.round(cx), Math.round(cy), Math.max(1, Math.round(s * 0.09)), '#ffe08a', z + d.id);
      else wegmarke(x, d.art, Math.round(cx), Math.round(cy), s, z);
      x.restore();
    },
    polkaPos(z) {
      const [px, py] = proj(this.polkaPx * SPUR, HOEHE - 0.45, Z_POLKA);
      return [Math.round(px), Math.round(py + Math.sin(z * 6) * 1.5)];
    },
    malPolka(x, z) {
      const [sx, sy] = this.schlittenPos();
      const [px, ppy] = this.polkaPos(z);
      // Laterne vorn am Schlitten, ihr Schein fällt auf Polka
      ORTE4.schein(x, sx + 23, sy - 34, 34, 26, '#ffd890');
      x.drawImage(polkaC[Math.floor(z * 6) % 2], px - 13, ppy - 13);
    },
    malSchlitten(x, z) {
      const [sx, sy] = this.schlittenPos();
      const [px, ppy] = this.polkaPos(z);
      const lx = sx + 18, ly = sy - 40;
      // Zügel von Elfies Händen zu Polkas Geschirr
      linie(x, '#6a3416', sx - 1, sy - 11, px - 4, ppy - 3);
      linie(x, '#6a3416', sx + 1, sy - 11, px + 4, ppy - 3);
      // Schlitten, Stange und Laterne erst auf eine eigene Leinwand, dann geneigt (in der Kurve)
      const { c, x: l } = this.leinwand;
      const [ox, oy] = [45, 58]; // Drehpunkt auf der kleinen Leinwand (Mitte der Kufen)
      l.clearRect(0, 0, c.width, c.height);
      l.drawImage(schlittenC, ox - 31, oy - 20);
      linie(l, '#3a3a3a', ox + 22, oy - 8, ox + 23, oy - 20);
      ORTE4.laterneBild(l, ox + 18, oy - 32, true);
      if (Math.sin(z * 9) > 0.3) P(l, '#ffffff', ox + 22, oy - 27);
      x.save();
      x.translate(sx, sy - 8);
      x.rotate(this.neigung);
      x.drawImage(c, -ox, -oy);
      x.restore();
    },

    texte(g2) {
      const tx = [];
      // Namen der Sternbilder, sobald sie nah genug sind
      for (const d of this.dinge) {
        if (d.art === 'wolke' || d.art === 'stern' || d.z > 13 || d.z < Z_SCHLITTEN) continue;
        const [cx, cy] = proj(d.spur * SPUR, HOEHE_VON[d.art], d.z);
        const s = F / d.z;
        tx.push({ text: STERNBILDER[d.art].name, x: cx, y: cy + s * 0.45 + 5, groesse: 5.5, farbe: '#b8c8ff', fett: false });
      }
      // Ruf über dem Kopf dessen, der ruft
      if (this.ruf) {
        const r = this.ruf;
        const [sx, sy] = this.schlittenPos();
        // Santa ruft links neben dem Schlitten, Pip rechts, Elfie darüber (Polka bleibt frei)
        const pos = { weihnachtsmann: [sx - 74, sy - 30], fips: [sx + 74, sy - 30], wichtler: [sx, sy - 66] }[r.wer] || [sx, sy - 66];
        const zeilen = umbrechen(r.text, 28);
        let rest = r.gezeigt;
        const farbe = (g2.g.sprecher[r.wer] || {}).farbe || '#ffffff';
        zeilen.forEach((z, i) => {
          if (rest <= 0) return;
          const teil = z.slice(0, rest);
          rest -= z.length + 1;
          const halb = z.length * 1.75;
          const x = Math.max(halb + 3, Math.min(W - halb - 3, pos[0]));
          const y = Math.max(12 + i * 8.5, pos[1] - (zeilen.length - 1 - i) * 8.5);
          // Wie die Sprechblase: Die Zeile steht schon dort, wo sie ganz stehen wird
          tx.push({ text: teil, x: x - halb, y, groesse: 7, farbe, ausrichtung: 'left' });
        });
      }
      // Zähler der eingesammelten Sterne
      tx.push({ text: `${this.sterneGesamt + this.sterneAbschnitt}`, x: 60, y: 12, groesse: 6.5, farbe: '#ffe08a', ausrichtung: 'left' });
      if (this.phase === 'ankunft' || this.phase === 'fertig') {
        tx.push({ text: `Stars caught: ${this.sterneGesamt} of ${STERNE_GESAMT}`, x: 160, y: 40, groesse: 7, farbe: '#ffe08a', alpha: Math.min(1, this.phaseZeit * 2) });
      }
      // Hinweise unten: erst die Steuerung, dann die Reimregeln, die schon gelten
      if (this.zeit < 7) tx.push({ text: 'Steer with the arrow keys, or tap the left or right half.', x: 160, y: H - 5, groesse: 6, farbe: '#e8dcc0', fett: false });
      if (this.zeit >= 4 && (this.phase === 'flug' || this.phase === 'pause')) {
        // die Regeln, die schon gelten, oben in der Mitte
        const regeln = ['Dodge the icy clouds', ...ABSCHNITTE[this.abschnitt].regeln.map((k) => REGEL_TEXT[k])];
        const zeilen = regeln.length > 2 ? [regeln.slice(0, 2).join(' · '), regeln.slice(2).join(' · ')] : [regeln.join(' · ')];
        zeilen.forEach((z, i) => tx.push({ text: z, x: 160, y: 9 + i * 7, groesse: 5.5, farbe: '#c8d4f4', fett: false, rand: true }));
      }
      return tx;
    },
  };
  return ov;
}

// Ein funkelnder Stern: Kreuz mit Spitzen, groesse in Pixeln je Arm-Glied; t lässt ihn blinken.
function sternchen(x, cx, cy, groesse, farbe, t) {
  const g = groesse;
  x.save(); x.globalAlpha = 0.25; ellipse(x, '#fff2b0', cx, cy, g * 3, g * 3); x.restore();
  R(x, farbe, cx - g, cy - g, g * 2 + 1, g * 2 + 1);
  R(x, farbe, cx - g * 3, cy, g * 6 + 1, 1 + (g > 1 ? 1 : 0));
  R(x, farbe, cx, cy - g * 3, 1 + (g > 1 ? 1 : 0), g * 6 + 1);
  R(x, '#ffffff', cx, cy, Math.max(1, g), Math.max(1, g));
  if (Math.sin(t * 7) > 0.3) { P(x, '#ffffff', cx - g * 2, cy - g * 2); P(x, '#ffffff', cx + g * 2, cy + g * 2); P(x, '#ffffff', cx + g * 2, cy - g * 2); P(x, '#ffffff', cx - g * 2, cy + g * 2); }
}

// Bricht einen Satz grob nach Zeichen um (die Schrift ist ungefähr gleich breit).
function umbrechen(text, max) {
  const zeilen = [];
  let z = '';
  for (const w of text.split(' ')) {
    const probe = z ? `${z} ${w}` : w;
    if (probe.length > max && z) { zeilen.push(z); z = w; } else z = probe;
  }
  if (z) zeilen.push(z);
  return zeilen;
}
