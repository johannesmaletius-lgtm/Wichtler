// Minispiel „Heimflug“ (Kapitel 4): Der Schlitten fliegt, von hinten gesehen, hoch über einer Wolkendecke
// in die Tiefe (Polarnacht, Mond, Alpengipfel am Horizont, kein Boden). Elfie lenkt zwischen drei Spuren. Vereiste Wolken muss sie umfliegen, und an den Sternbildern gilt der Reim:
// die Glocke links von uns lassen, genau über der Tannenspitze fliegen, nie über den Hut.
// Die Spur direkt anklicken oder mit den Pfeiltasten bzw. A/D wechseln.
// Drei Fehler in einem Abschnitt: Polka ist verwirrt, der Abschnitt beginnt neu (nicht das ganze Spiel).
//
// Benutzung: heimflugOverlay(g, { rufe, fertig }) gibt das Overlay zurück (g.overlay = …).
// rufe: Sätze aus kapitel4.js (Paare [Sprecher, Satz], dort für das Sprachskript auffindbar).
// fertig(g): wird einmal aufgerufen, wenn der Flug geschafft ist (auch über loesen).
import { W, H, R, P, linie, kreis, ellipse, leinwand, zufall, umriss } from '../engine/pixel.js';
import { klang, plappern } from '../engine/klang.js';


// ---------- Perspektive für Schneeflocken ----------
// Welt: lat (seitlich, Spuren bei -1, 0, 1 mal SPUR), h (nach unten, von der Kamera aus), z (Tiefe).
const HOR = 62;            // Horizont (Fluchtpunkt bei x 160)
const F = 100;             // Brennweite
const Z_SCHLITTEN = 2.5;   // Tiefe des Schlittens
const Z_WEIT = 30;         // Entfernung zum Schneegestöber
const ANFLUG = 3.0;        // Sekunden von Z_WEIT bis zum Schlitten
const TEMPO = (Z_WEIT - Z_SCHLITTEN) / ANFLUG;
const SPUR = 1.9;          // Abstand der Spuren
const MAX_FEHLER = 3;
const proj = (lat, h, z) => [160 + (lat * F) / z, HOR + (h * F) / z];

// Abschnitte: [Ankunft in Sekunden seit Abschnittsbeginn, [[Art, Spur], …]]. Jede Welle lässt genau
// eine oder zwei richtige Spuren offen, und zwischen zwei Wellen bleibt Zeit für zwei Spurwechsel.
const ABSCHNITTE = [
  { ruf: 'wolken', dauer: 15, wellen: [
    [3.5, [['wolke', 0]]], [6, [['wolke', -1]]], [8.5, [['wolke', 0], ['wolke', 1]]],
    [11, [['wolke', -1], ['wolke', 0]]], [13.5, [['wolke', 1], ['wolke', -1]]],
  ] },
  { ruf: 'glocke', dauer: 15.5, wellen: [
    [4.5, [['glocke', -1]]], [7, [['glocke', 0]]], [9.5, [['wolke', 1], ['glocke', -1]]],
    [12, [['glocke', 0], ['wolke', -1]]], [14.5, [['wolke', 0], ['wolke', -1]]],
  ] },
  { ruf: 'tanne', dauer: 16.5, wellen: [
    [5, [['tanne', 1]]], [7.5, [['muetze', 0]]], [10, [['tanne', -1], ['wolke', 0]]],
    [12.5, [['muetze', -1], ['muetze', 1]]], [15, [['tanne', 0], ['wolke', 1]]],
  ] },
  { ruf: 'alles', dauer: 17, wellen: [
    [4.5, [['glocke', -1], ['muetze', 1]]], [7, [['tanne', 1], ['wolke', 0]]], [9.5, [['glocke', 0], ['muetze', -1]]],
    [12, [['wolke', -1], ['wolke', 1]]], [14.5, [['tanne', 0], ['glocke', -1]]], [16.5, [['wolke', 1]]],
  ] },
];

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
// aber manchmal früh die Spur wechseln. Die Kette wird erst nach der vorigen Welle aktiv.
function sterneFuer(nr) {
  const a = ABSCHNITTE[nr];
  const liste = [];
  let vorher = 0.8;
  a.wellen.forEach(([ankunft, teile], i) => {
    if (ankunft - vorher >= 2) {
      const ok = erlaubt(teile);
      const spur = ok.length ? ok[(i + nr) % ok.length] : 0;
      const mitte = (vorher + ankunft) / 2;
      for (const d of [-0.3, 0, 0.3]) liste.push([mitte + d, spur, i ? vorher : 0]);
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

// ---------- Polarnacht ----------
// Große Farbflächen und die vielen kleinen Pixel des Panoramas nur einmal malen.
const begrenze = (v) => Math.min(1, Math.max(0, v));
function weich(v) {
  const k = begrenze(v);
  return k * k * (3 - 2 * k);
}

function verlauf(x, y, h, farben) {
  const v = x.createLinearGradient(0, y, 0, y + h);
  farben.forEach((f, i) => v.addColorStop(i / (farben.length - 1), f));
  R(x, v, 0, y, x.canvas.width, h);
}

function licht(x, cx, cy, r, farbe) {
  const v = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  v.addColorStop(0, farbe);
  v.addColorStop(1, farbe.slice(0, 7) + '00');
  x.fillStyle = v;
  x.fillRect(cx - r, cy - r, r * 2, r * 2);
}

function nacht() {
  const { c, x } = leinwand(W + 32, 90);
  const r = zufall(1312);
  verlauf(x, 0, 78, ['#090d31', '#1d2253', '#3a438a', '#b670ab', '#ffbc87']);
  // Zwei gefaltete Polarlichtbänder mit feinen Strahlen.
  for (let b = 0; b < 2; b++) {
    for (let i = 0; i < c.width; i++) {
      const w = i * 0.029 + b * 2;
      const y = 31 + 12 * Math.sin(w) + 5 * Math.sin(w * 2.4) + 3 * Math.cos(w * 4);
      const h = 18 + Math.sin(w * 1.7) * 9 + r() * 9;
      const v = x.createLinearGradient(0, y - h, 0, y + 6);
      v.addColorStop(0, '#686bff00');
      v.addColorStop(0.45, b ? '#29efcf4a' : '#9953ff60');
      v.addColorStop(0.79, b ? '#55ffdcbf' : '#e98cff89');
      v.addColorStop(1, '#53fff000');
      x.globalAlpha = (0.65 + 0.35 * r()) * (0.72 + 0.28 * Math.sin(w));
      R(x, v, i, y - h, 1, h + 6);
    }
  }
  x.globalAlpha = 1;
  for (let i = 0; i < 215; i++) P(x, r() < 0.6 ? '#b9c9ff8a' : '#fffbe6', r() * c.width, r() * 57);
  licht(x, 258, 37, 46, '#ffb99095');
  licht(x, 258, 37, 21, '#ffdf95bd');
  kreis(x, '#ffd28b', 258, 37, 12);
  kreis(x, '#fff1bb', 258, 36, 11);
  for (const [dx, dy, rad] of [[-5,-3,2],[-2,-6,1],[6,4,2],[3,7,1],[8,-2,1],[-6,5,1]]) {
    kreis(x, '#ffdfa1', 258 + dx, 36 + dy, rad);
  }
  for (let i = 0; i < 38; i++) {
    const u = r() * c.width, v = 45 + r() * 23;
    R(x, '#ffd1ae57', u, v, 5 + r() * 32, 1);
    R(x, '#ffc3c83d', u + 6, v - 1, 4 + r() * 11, 1);
  }
  return c;
}

function alpen() {
  const { c, x } = leinwand(W + 48, 90);
  const r = zufall(1365);
  for (const [cx, cy, breite] of [[81,46,53],[144,57,51],[215,54,49],[267,50,53],[339,37,55],
    [20,32,63],[119,41,46],[70,48,55],[232,53,49],[300,39,54],[369,26,70]]) {
    const richtung = cx < 184 ? 1 : -1;
    let grat = 0;
    for (let j = 0; j < 81 - cy; j++) {
      grat += r() - 0.65;
      const b = Math.floor(breite * j / (81 - cy));
      const schnee = j < (78 - cy) * 0.4 + r() * 3;
      const rand = Math.round(r() * 2);
      R(x, schnee ? '#8387cf' : '#394177', cx - b - rand, cy + j, b * 2 + rand + 1, 1);
      const bruch = Math.round(grat + Math.sin(j * 0.7) * j * 0.12);
      linie(x, schnee ? '#ffcecc' : '#676aa8', cx + bruch * richtung, cy + j, cx + (b + rand) * richtung, cy + j);
      for (let k = -2; k <= 2; k++) {
        const d = bruch + b * k * 0.32;
        R(x, k < 0 ? '#3d457f9c' : '#ffe0e385', cx + richtung * d, cy + j, r() * 3, 1);
      }
    }
  }
  verlauf(x, 36, 44, ['#f0b3c900', '#d9a0cf88', '#f0b3c9f0']);
  return c;
}

// ---------- Wolkendecke ----------
// Wolkenberge: oben vom Mond rosa beleuchtet, unten blaue Schatten.
function wolke(seed, breite, hoehe) {
  const { c, x } = leinwand(breite, hoehe);
  const r = zufall(seed);
  const teile = [];
  const n = 4 + Math.round(breite / 15);
  for (let i = 0; i < n; i++) {
    const u = breite * (0.13 + 0.74 * (i + r() * 0.7) / n);
    const huegel = 1 - Math.abs(u / breite - 0.5) * 1.6;
    const rad = Math.max(3, hoehe * (0.2 + 0.28 * r()) * (0.5 + huegel));
    teile.push([u, hoehe - rad - 1 - r() * hoehe * 0.1, rad]);
  }
  for (const [dy, plus, f] of [[2, 1, '#2b3170'], [0, 0, '#515ca8'], [-1, -1, '#8791d2'], [-3, -3, '#c3c0ec'], [-5, -5, '#f5dff0']]) {
    for (const [u, v, rad] of teile) if (rad + plus > 1) kreis(x, f, u, v + dy, rad + plus);
  }
  return c;
}

// Wolkenkante am Horizont, hinter der die Gipfel hervorschauen.
function wolkenkante() {
  const { c, x } = leinwand(W + 64, 26);
  const r = zufall(907);
  const teile = [];
  for (let u = -4; u < c.width + 4; u += 5 + Math.floor(r() * 6)) teile.push([u, 15 + r() * 3 - Math.abs(Math.sin(u * 0.09)) * 3, 4 + r() * 5]);
  for (const [dy, plus, f] of [[3, 1, '#8c86cc'], [1, 0, '#b79ad8'], [-1, -1, '#e1b1d8'], [-3, -2, '#ffd6dc']]) {
    for (const [u, v, rad] of teile) kreis(x, f, u, v + dy, rad + plus);
  }
  x.globalCompositeOperation = 'destination-out';
  const v = x.createLinearGradient(0, 14, 0, 26);
  v.addColorStop(0, '#00000000');
  v.addColorStop(1, '#000000ff');
  R(x, v, 0, 14, c.width, 12);
  return c;
}

// Die drei Flugbahnen als leuchtende Bänder aus Sternenstaub, nach unten breiter.
function korridor() {
  const { c, x } = leinwand(W, H);
  for (let y = 70; y < H; y++) {
    const b = spurBreite(y), a = Math.min(1, (y - 70) / 36);
    for (const n of [-1, 0, 1]) {
      const v = x.createLinearGradient(MITTE + (n - 0.5) * b, 0, MITTE + (n + 0.5) * b, 0);
      v.addColorStop(0, `rgba(120,225,255,${0.13 * a})`);
      v.addColorStop(0.5, `rgba(120,225,255,${0.03 * a})`);
      v.addColorStop(1, `rgba(120,225,255,${0.13 * a})`);
      R(x, v, MITTE + (n - 0.5) * b, y, b, 1);
    }
    for (const n of [-1.5, -0.5, 0.5, 1.5]) {
      const u = MITTE + n * b;
      R(x, `rgba(115,223,252,${0.1 * a})`, u - 2, y, 5, 1);
      if ((y + n * 7) % 3 === 0) P(x, `rgba(190,250,255,${0.7 * a})`, u, y);
    }
  }
  return c;
}

function haus(gross) {
  const { c, x } = leinwand(76, 64);
  R(x, '#392241', 8, 29, 60, 33);
  for (let y = 31; y < 62; y += 3) R(x, '#6d3651', 8, y, 60, 2);
  R(x, '#562645', 53, 8, 7, 18);
  R(x, '#f4e3ef', 52, 6, 9, 3);
  for (let y = 0; y <= 27; y++) {
    const b = Math.round(y * 1.35);
    R(x, '#452041', 38 - b, 5 + y, 2 * b + 1, 8);
    R(x, '#a34753', 38 - b, 6 + y, 2 * b + 1, 4);
  }
  for (let i = -36; i <= 36; i++) {
    const y = Math.round(Math.abs(i) * 0.75);
    R(x, '#a5bde7', 38 + i, y + 3, 1, 7 + (i % 3 === 0 ? 2 : 0));
    R(x, '#ffe5eb', 38 + i, y + 3, 1, 4);
    if (i % 4 === 0) kreis(x, i % 8 ? '#ffce55' : '#ff8164', 38 + i, y + 13, 1);
  }
  for (const i of [19, 38, 57]) {
    const y = i === 38 ? 27 : 46;
    licht(x, i, y, 17, '#ff87438f');
    R(x, '#461f39', i - 6, y - 7, 13, 15);
    R(x, '#ff9d37', i - 5, y - 6, 11, 12);
    R(x, '#fff298', i - 4, y - 5, 9, 10);
    R(x, '#9d4929', i, y - 6, 1, 12);
    R(x, '#9d4929', i - 5, y - 1, 11, 1);
    R(x, '#fff2df', i - 7, y + 6, 15, 2);
  }
  R(x, '#211937', 30, 40, 16, 23);
  R(x, gross ? '#ffba5d' : '#81324a', 32, 42, 12, 21);
  R(x, '#b8cff6', 5, 61, 66, 3);
  if (gross) licht(x, 38, 53, 21, '#ffad46bd');
  return c;
}

function laterne(x, cx, cy, s) {
  R(x, '#241d43', cx - s, cy - 15*s, 2*s, 15*s);
  R(x, '#45213e', cx - 3*s, cy - 20*s, 6*s, 9*s);
  R(x, '#f1f6ff', cx - 4*s, cy - 21*s, 8*s, 2*s);
  R(x, '#ff9a3e', cx - 2*s, cy - 18*s, 4*s, 6*s);
  licht(x, cx, cy - 15*s, 13*s, '#ffa338b5');
  R(x, '#fff9ae', cx - s, cy - 17*s, 2*s, 4*s);
}

function panorama() {
  const r = zufall(712);
  const bilder = [wolke(11, 64, 30), wolke(23, 92, 38), wolke(37, 52, 24), wolke(52, 120, 44)];
  const decke = [];
  for (let j = 0; j < 46; j++) {
    decke.push({ tiefe: j * 0.52 + r() * 0.3, seite: j % 2 ? 1 : -1, abstand: 2 + r() * 7,
      hoehe: 0.7 + r() * 1.1, bild: bilder[j % 4], alpha: 1 });
  }
  // Dünne Schleier unter den Bahnen: Tiefe, ohne die Spuren zu verdecken
  for (let j = 0; j < 16; j++) {
    decke.push({ tiefe: j * 1.5 + r(), seite: j % 2 ? 1 : -1, abstand: r() * 1.2,
      hoehe: 0.5 + r() * 0.5, bild: bilder[(j + 1) % 4], alpha: 0.22 });
  }
  return { nacht: nacht(), alpen: alpen(), kante: wolkenkante(), korridor: korridor(), decke,
    werkstatt: haus(true), huette: haus(false) };
}

const MITTE = W / 2;
const ABSTAND = 82;
const spurBreite = (y) => 24 + (y - 66) * 0.78;
function spurBei(x, y) {
  const b = y >= 160 ? ABSTAND : spurBreite(Math.max(66, y));
  return Math.max(-1, Math.min(1, Math.round((x - MITTE) / b)));
}

function landschaft(x, bild, t, weg, px, landung, spur) {
  const schwenk = Math.sin(weg * 0.23) * 5 + px * 2;
  x.drawImage(bild.nacht, -16 - Math.round(schwenk * 0.5), 0);
  for (let n = 0; n < 21; n++) {
    const sx = (17 + n * 79) % W - Math.round(schwenk * 0.5), y = 8 + n * 47 % 44;
    if (Math.cos(n * 23 + t * 3) < 0.55) continue;
    R(x, '#fffada', sx, y - 1, 1, 3);
    R(x, '#edf8ff', sx - 1, y, 3, 1);
  }
  x.drawImage(bild.alpen, -24 - Math.round(schwenk * 1.8), 0);
  // Tief unter uns die Wolkendecke: am Horizont vom Abendrot beleuchtet, nach unten immer dunkler.
  verlauf(x, 73, 107, ['#f0b3c9', '#9a90d2', '#4b57a6', '#252c6c', '#171b4f']);
  x.drawImage(bild.kante, -32 - Math.round(schwenk * 2.4), 61);
  const objekte = [];
  for (const o of bild.decke) {
    const tiefe = (o.tiefe + 24 - (weg * 2.4) % 24) % 24;
    const k = 1 / (1 + tiefe);
    const y = 69 + k * 122;
    const cx = MITTE + o.seite * o.abstand * spurBreite(y) - px * k * 14;
    const h = o.hoehe * k * 64, b = h * o.bild.width / o.bild.height;
    if (cx + b / 2 < 0 || cx - b / 2 > W || y - h > H) continue;
    objekte.push({ cx, y, h, b, bild: o.bild, alpha: o.alpha * Math.min(1, k * 7) * (o.alpha < 1 ? (1 - k) ** 2 : 1) });
  }
  objekte.sort((a, b) => a.y - b.y);
  for (const o of objekte) {
    x.globalAlpha = o.alpha;
    x.drawImage(o.bild, Math.round(o.cx - o.b / 2), Math.round(o.y - o.h), Math.round(o.b), Math.round(o.h));
  }
  x.globalAlpha = 1;

  // Flugbahnen aus Sternenstaub, mit wandernden Funken in derselben Perspektive wie die Ziele.
  x.save();
  x.globalAlpha = 1 - landung;
  x.drawImage(bild.korridor, 0, 0);
  const l = spurBreite(70), r2 = spurBreite(H);
  x.fillStyle = '#59f8ff24';
  x.beginPath();
  x.moveTo(MITTE + (spur - 0.5) * l, 70);
  x.lineTo(MITTE + (spur + 0.5) * l, 70);
  x.lineTo(MITTE + (spur + 0.5) * r2, H);
  x.lineTo(MITTE + (spur - 0.5) * r2, H);
  x.fill();
  for (let j = 0; j < 56; j++) {
    const k = ((j * 0.618 + weg * 0.66) % 1) ** 2;
    const y = 71 + k * 112;
    const n = (j * 79 % 57) / 19 - 1.5;
    R(x, '#c2dfff47', MITTE + n * spurBreite(y), y, 2 + k * 6, 1);
  }
  for (let j = 0; j < 8; j++) {
    const k = ((j / 8 + weg * 0.45) % 1) ** 2;
    const y = 70 + 118 * k;
    for (const n of [-1.5, -0.5, 0.5, 1.5]) {
      const u = MITTE + n * spurBreite(y);
      R(x, '#fff6c8', u - k * 1.5, y - k * 1.5, 1 + k * 3, 1 + k * 3);
      R(x, '#fff6c8', u - k * 4, y, 1 + k * 8, 1);
    }
  }
  x.restore();
  if (landung > 0) {
    const k = landung;
    const y = 75 + k * 28;
    x.save();
    x.globalAlpha = Math.min(1, k * 8);
    // Die Wolken reißen auf: Tief unten liegt der Nordpol im Schnee, die Fenster leuchten.
    ellipse(x, '#1a2160', MITTE, y + 3 * k, 128 * k, 15 * k);
    ellipse(x, '#9aa8e4', MITTE, y + 2 * k, 104 * k, 10 * k);
    ellipse(x, '#e8eeff', MITTE, y, 96 * k, 8 * k);
    for (const n of [-1, 1, 0]) {
      const b = (n ? 59 : 86) * k;
      x.drawImage(n ? bild.huette : bild.werkstatt, Math.round(MITTE + n * k * 72 - b / 2),
        Math.round(y - b * 0.84), Math.round(b), Math.round(b * 0.84));
    }
    licht(x, MITTE, y, 38, '#ffcb7b9b');
    for (const n of [-1, 1]) laterne(x, MITTE + n * k * 43, y + 6 * k, k);
    x.restore();
  }
}

// ---------- Flugzeichen ----------
function stern(x, cx, cy, r) {
  licht(x, cx, cy, r * 2.5, '#ffbe3fcc');
  // Fünfzackiger Stern mit dunkler Kontur, goldener Fassung und Lichtkante
  for (const [radius, farbe] of [[r + 1.8, '#672e40'], [r + 0.7, '#ff9c13'], [r, '#ffeb51']]) {
    x.fillStyle = farbe;
    x.beginPath();
    for (let j = 0; j < 10; j++) {
      const a = j * Math.PI / 5, w = radius * (j % 2 ? 0.51 : 1);
      x.lineTo(cx + Math.sin(a) * w, cy - Math.cos(a) * w);
    }
    x.fill();
  }
  R(x, '#fffdd3', cx - 1, cy - r * 0.45, 1, r * 0.6);
  R(x, '#fffdd3', cx - r * 0.4, cy - 1, r * 0.6, 1);
}

function eisWolke(x) {
  for (let i = -3; i <= 3; i++) {
    const h = 6 + (i + 4) % 3 * 3;
    for (let j = 0; j < h; j++) {
      const b = Math.floor(3 * (1 - j/h));
      R(x, '#231743', i*5-b-1, j + 4, 2*b+3, 1);
      R(x, '#86daff', i*5-b, j + 4, 2*b+1, 1);
      P(x, '#eeffff', i*5-b, j + 4);
    }
  }
  const teile = [[-14,0,8],[13,0,9],[-6,-4,10],[4,-6,10],[0,2,8]];
  for (const [dy, plus, f] of [[0,2,'#241849'],[-1,1,'#e1fbff'],[1,0,'#83bdff'],[3,-2,'#527bd1'],[4,-4,'#4051aa']]) {
    for (const [u,v,r] of teile) kreis(x, f, u, v + dy, r + plus);
  }
  // Ein Warnzeichen bleibt auch bei kleinem Maßstab lesbar.
  kreis(x, '#481830', 0, 0, 9);
  kreis(x, '#f83c54', 0, -1, 8);
  R(x, '#fff8e4', -1, -7, 3, 8);
  R(x, '#fff8e4', -1, 3, 3, 2);
}

function zeichen(art) {
  const { c, x } = leinwand(52, 48);
  x.translate(26, 24);
  if (art === 'wolke') {
    eisWolke(x);
    return c;
  }
  const gut = art === 'tanne';
  const farbe = gut ? '#66ffcd' : art === 'glocke' ? '#ffd486' : '#ff788c';
  kreis(x, '#17163c', 0, 0, 21);
  kreis(x, farbe, 0, 0, 19);
  kreis(x, '#222556', 0, 0, 17);
  for (const i of [-1, 1]) {
    P(x, '#fff8dc', i * 14, 0);
    P(x, '#fff8dc', i * 9, -11);
    P(x, '#fff8dc', i * 6, 13);
  }
  if (gut) {
    R(x, '#ffbb57', -2, 6, 5, 6);
    for (let n = 2; n >= 0; n--) {
      for (let i = 0; i < 10; i++) {
        const b = Math.round(i * (0.6 + n * 0.24));
        R(x, '#187e72', -b, -10 + n*5 + i, 2*b+1, 1);
        R(x, '#4ffbbe', -b, -11 + n*5 + i, b+1, 1);
        P(x, '#efffff', b, -11 + n*5 + i);
      }
    }
    kreis(x, '#fff8a0', 0, -11, 2);
  } else if (art === 'muetze') {
    for (let j = 0; j < 17; j++) {
      const b = Math.round(j * 0.6);
      R(x, '#b32358', 6 - j * 0.4 - b, j - 10, 2*b+1, 1);
      R(x, '#ff5064', 6 - j * 0.4 - b, j - 10, b+1, 1);
    }
    kreis(x, '#fffbef', 7, -9, 3);
    R(x, '#fffbef', -11, 6, 23, 5);
  } else {
    kreis(x, '#ffa442', 0, 9, 3);
    kreis(x, '#ffc131', 0, -10, 3);
    kreis(x, '#ffd44b', 0, -1, 8);
    R(x, '#ffd44b', -8, -1, 17, 7);
    R(x, '#f3982f', 4, -5, 4, 11);
    R(x, '#fff7b5', -5, -4, 3, 7);
    R(x, '#ffe079', -11, 5, 23, 3);
  }
  return c;
}

const HINWEIS = {
  wolke: 'Dodge the ice clouds',
  glocke: 'Pass to the right of the bell',
  tanne: 'Fly over the fir tree',
  muetze: 'Avoid the hat',
};

function schild(x, u, v, b, h, rand, innen) {
  R(x, rand, u+2, v, b-4, h);
  R(x, rand, u, v+2, b, h-4);
  R(x, innen, u+2, v+1, b-4, h-2);
  R(x, innen, u+1, v+2, b-2, h-4);
}

function herz(x, u, voll) {
  const farbe = voll ? '#ff475f' : '#47446a';
  for (let i = 0; i < 5; i++) R(x, farbe, u - 4+i, 9+i, 9 - i*2, 1);
  R(x, farbe, u-4, 7, 9, 2);
  R(x, farbe, u-3, 6, 3, 1);
  R(x, farbe, u+1, 6, 3, 1);
  if (voll) R(x, '#ffa697', u-3, 7, 2, 1);
}

// ---------- Das Overlay ----------

export function heimflugOverlay(g, { rufe, fertig }) {
  if (!schlittenC) { schlittenC = schlittenHinten(); polkaC = [polkaHinten(0), polkaHinten(1)]; }
  const bild = panorama();
  bild.messung = leinwand(1,1).x;
  for (const art of Object.keys(HINWEIS)) bild[art] = zeichen(art);
  const ov = {
    art: 'heimflug',
    zeiger: true,
    zustand: g.zustand,       // gehört zu diesem Spielstand (neues Spiel: neues Overlay)
    zeit: 0,                  // Sekunden seit Spielbeginn
    weg: 0,
    phase: 'bereit',          // bereit, vorlauf, flug, pause, ankunft, fertig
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
    goldZeit: 0,
    sternWelle: 0,
    flocken: Array.from({ length: 46 }, () => neueFlocke(false)),
    neigung: 0,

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
      if (this.phase === 'bereit') this.start();
      if (this.phase === 'fertig' || this.phase === 'ankunft') return;
      const neu = Math.max(-1, Math.min(1, this.spur + r));
      if (neu !== this.spur) { this.spur = neu; klang.piep(); }
    },
    start() {
      this.phase = 'vorlauf';
      this.phaseZeit = 0;
      this.rufen(rufe.start);
    },
    taste(g2, key, unten) {
      if (unten && this.phase === 'bereit' && (key === 'Enter' || key === ' ')) { this.start(); return true; }
      if (!unten) return ['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(key);
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') { this.lenke(-1); return true; }
      if (key === 'ArrowRight' || key === 'd' || key === 'D') { this.lenke(1); return true; }
      return false;
    },
    klick(g2, x, y) {
      if (y < 0 || y >= H || x < 0 || x >= W) return;
      if (this.phase === 'bereit') { this.start(); return; }
      this.lenke(spurBei(x, y) - this.spur);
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
      this.goldZeit = 0;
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
      this.weg += dt * (this.phase === 'bereit' ? 0.1 : 1 + this.abschnitt * 0.07) * (1 - this.landung());
      if (this.phase === 'bereit') return;
      if (this.phase === 'ankunft') this.spur = 0;
      this.phaseZeit += dt;
      const vorherPx = this.px;
      this.px += (this.spur - this.px) * Math.min(1, dt * 11);
      // Schräglage in der Kurve, weich nachgezogen
      this.neigung += (Math.max(-0.22, Math.min(0.22, (this.px - vorherPx) / Math.max(dt, 0.001) * 0.05)) - this.neigung) * Math.min(1, dt * 10);
      // Schnee rauscht vorbei
      for (const f of this.flocken) { f.z -= TEMPO * 1.3 * dt * (1 - this.landung()); if (f.z < 0.7) Object.assign(f, neueFlocke()); }
      // Glitzerspur hinter den Kufen
      if (this.landung() < 1 && this.funken.length < 140) {
        const [sx, sy] = this.schlittenPos();
        for (const kx of [-20, 20]) {
          if (Math.random() < dt * 30) this.funken.push({ x: sx + kx + (Math.random() - 0.5) * 6, y: sy + 13, vx: (Math.random() - 0.5) * 10, vy: 10 + Math.random() * 14, leben: 0.45 + Math.random() * 0.3, farbe: Math.random() < 0.5 ? '#ffe08a' : '#fff8d0' });
        }
      }
      this.polkaPx += (this.px - this.polkaPx) * Math.min(1, dt * 5);
      this.wackeln = Math.max(0, this.wackeln - dt);
      this.goldZeit = Math.max(0, this.goldZeit - dt);
      this.blitz = Math.max(0, this.blitz - dt);
      this.rufTakt(dt);
      for (const f of this.funken) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 30 * dt; f.leben -= dt; }
      this.funken = this.funken.filter((f) => f.leben > 0);
      if (this.phase === 'vorlauf') {
        if (this.phaseZeit > 2.2) this.abschnittStarten(false);
        return;
      }
      if (this.phase === 'pause') {
        // nach drei Fehlern: kurz durchatmen, dann denselben Abschnitt noch einmal
        this.dinge = [];
        if (this.phaseZeit > 2.4) this.abschnittStarten(true);
        return;
      }
      if (this.phase === 'ankunft') {
        // Beim Aufsetzen spritzt Schnee seitlich aus den Kufen.
        if (this.phaseZeit >= 2.85 && this.phaseZeit - dt < 2.85) {
          for (const n of [-1, 1]) {
            for (let j = 0; j < 30; j++) {
              this.funken.push({ x: MITTE + n*21, y: 164, vx: n*(16 + Math.random()*49),
                vy: -Math.random()*32, leben: 1.1, farbe: j % 2 ? '#f5ffff' : '#cceeff' });
            }
          }
        }
        if (this.phaseZeit > 7) this.gewinnen(g2);
        return;
      }
      // Flug
      const a = ABSCHNITTE[this.abschnitt];
      this.aZeit += dt;
      while (this.welle < a.wellen.length && this.aZeit >= a.wellen[this.welle][0] - ANFLUG) {
        const [ankunft, teile] = a.wellen[this.welle];
        for (const [art, spur] of teile) this.dinge.push({ art, spur, ankunft, flugzeit: ANFLUG });
        this.welle++;
      }
      while (this.sternWelle < this.sternListe.length && this.aZeit >= this.sternListe[this.sternWelle][2]) {
        const [ankunft, spur, ab] = this.sternListe[this.sternWelle];
        this.dinge.push({ art: 'stern', spur, ankunft, flugzeit: ankunft - ab });
        this.sternWelle++;
      }
      // Pro Welle höchstens einen Treffer zählen, auch wenn zwei Regeln verletzt sind.
      const vorher = this.fehler;
      for (const d of this.dinge) {
        if (this.aZeit >= d.ankunft && this.fehler === vorher) this.pruefe(g2, d);
      }
      this.dinge = this.dinge.filter((d) => d.ankunft > this.aZeit);
      if (this.phase !== 'flug') return;
      if (this.aZeit >= a.dauer && this.welle >= a.wellen.length && !this.dinge.length) {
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
      // Die angeklickte Spur zählt sofort, auch während die Kurvenanimation ausläuft.
      const p = this.spur;
      if (d.art === 'stern') {
        if (p !== d.spur) { this.sternSerie = 0; return; }
        this.sterneAbschnitt++;
        klang.ping(this.sternSerie++);
        if (this.sternSerie % 3 === 0) this.goldZeit = 0.85;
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
      for (let k = 0; k < 12; k++) this.funken.push({ x: sx + (Math.random() - 0.5) * 30, y: sy - 10, vx: (Math.random() - 0.5) * 80, vy: -20 - Math.random() * 30, leben: 0.6, farbe: k % 2 ? '#e8f8ff' : '#a8d0ea' });
      this.fehler++;
      if (this.fehler >= MAX_FEHLER) {
        this.einRuf(rufe.neu);
        this.phase = 'pause';
        this.phaseZeit = 0;
      } else this.einRuf(rufe[fehler]);
    },
    landung() {
      return this.phase === 'ankunft' ? weich(this.phaseZeit / 3.6) : 0;
    },
    schlittenPos() {
      const wack = Math.sin(this.zeit * 50) * 3 * this.wackeln / 0.7;
      const k = this.landung();
      return [Math.round(MITTE + this.px * ABSTAND + wack),
        Math.round(140 + Math.sin(this.zeit * 2.4) * 1.5 * (1-k) + 10*k)];
    },

    // ---------- Zeichnen ----------
    zeichne(x, g2) {
      const t = this.zeit, k = this.landung();
      landschaft(x, bild, t, this.weg, this.px, k, this.spur);
      for (const f of this.flocken) {
        const [fx, fy] = proj(f.lat - this.px * SPUR * 0.6, f.h, f.z);
        if (fx < 0 || fx > W || fy < 0 || fy > H) continue;
        x.save();
        x.globalAlpha = Math.min(0.9, 3 / f.z);
        const laenge = (1-k) * 7 / f.z;
        linie(x, '#effaff', fx, fy, fx + (fx-MITTE) * laenge / 90, fy + (fy-HOR) * laenge / 90);
        x.restore();
      }
      const [sx, sy] = this.schlittenPos();
      licht(x, sx, sy + 14, 34, '#8fb8ff30');
      // Goldene Schweife belohnen drei Sterne in Folge.
      if (this.goldZeit > 0) {
        x.save();
        x.globalAlpha = begrenze(this.goldZeit * 1.8);
        for (const n of [-1, 1]) {
          for (let j = 0; j < 5; j++) {
            const u = sx + n * (17+j);
            linie(x, j === 2 ? '#fff7b2' : '#fcb64385', u, sy+14, u + n*9, H);
          }
        }
        x.restore();
      }
      this.malGespann(x, t, k);
      for (const d of [...this.dinge].sort((a,b) => b.ankunft - a.ankunft)) this.malDing(x, d);
      for (const f of this.funken) {
        x.save();
        x.globalAlpha = begrenze(f.leben * 2);
        P(x, f.farbe, f.x, f.y);
        x.restore();
      }
      if (this.blitz > 0) {
        x.save();
        x.globalAlpha = this.blitz * 2;
        for (const u of [0, W-3]) R(x, '#ff546b', u, 0, 3, H);
        x.restore();
      }
      this.anzeigen(x, g2.maus);
    },
    malDing(x, d) {
      const k = begrenze(1 - (d.ankunft - this.aZeit) / d.flugzeit);
      const y = Math.round(72 + k ** 1.25 * 68);
      const u = Math.round(MITTE + d.spur * spurBreite(y));
      const sternchen = d.art === 'stern';
      const r = 0.49 + k * k * 0.72;
      x.save();
      x.globalAlpha = begrenze(k * 12) * (d.spur === this.spur ? 1 - weich((k - 0.79) / 0.25) * 0.55 : 1);
      if (sternchen) {
        stern(x, u, y - 3, 3.7 + k * 4);
      } else {
        x.drawImage(bild[d.art], Math.round(u - 26*r), Math.round(y - 32*r), Math.round(52*r), Math.round(48*r));
      }
      x.restore();
    },
    malGespann(x, z, k) {
      const [sx, sy] = this.schlittenPos();
      const px = Math.round(MITTE + this.polkaPx * 54);
      const py = Math.round(101 + k*12 + Math.sin(z*9) * (1-k)*2);
      for (const n of [-1, 1]) {
        linie(x, '#441837', sx + n*13, sy - 9, px + n*6, py - 2);
        linie(x, '#f4ac52', sx + n*13, sy - 10, px + n*6, py - 3);
        if (k < 1) licht(x, sx + n*19, sy + 16, 10, '#ffa7308c');
      }
      x.drawImage(polkaC[k === 1 ? 0 : Math.floor(z * 8) % 2], px - 13, py - 13);
      x.save();
      x.translate(sx, sy - 8);
      x.rotate(this.neigung);
      x.drawImage(schlittenC, -31, -20);
      for (const n of [-1, 1]) {
        const u = n*27;
        R(x, '#53182a', u-3, 2, 7, 14);
        R(x, '#ffbc3d', u-2, 3, 5, 12);
        R(x, '#ff702c', u-1, 3, 3, 12);
        licht(x, u, 5, 11, '#ff8b21b0');
        R(x, '#fffbba', u-1, 2, 3, 5);
        // Goldene Zierleiste und beleuchtete Kufen
        R(x, '#ffbc44', n*19-7, 21, 14, 2);
        R(x, '#fff3a7', n*19-6, 21, 12, 1);
        for (let j = 0; j < 20; j++) {
          const y = 8 + Math.sin(j * 0.17) * 5;
          P(x, '#ffad40', n*(j+4), y);
          if (j % 4 === 1) P(x, '#fff5a2', n*(j+4), y+1);
        }
      }
      stern(x, 0, 11, 6);
      x.restore();
    },
    anzeigen(x, maus) {
      const landung = this.phase === 'ankunft';
      const start = this.phase === 'bereit';
      if (start) {
        schild(x, 91, 29, 138, 49, '#f7d696', '#110f36ec');
        schild(x, 126, 57, 68, 16, '#712540', '#ffcf65');
        for (const n of [-1, 1]) stern(x, MITTE + n*55, 40, 6);
        return;
      }
      if (landung) {
        schild(x, 104, 3, 112, 14, '#f7d696', '#171336e0');
        return;
      }
      schild(x, 19, 3, 68, 14, '#666fa1', '#10132fee');
      for (let i = 0; i < MAX_FEHLER; i++) herz(x, 26 + 11*i, i < MAX_FEHLER - this.fehler);
      stern(x, 59, 10, 5);
      schild(x, 233, 3, 82, 14, '#666fa1', '#10132fee');
      const p = this.aZeit / ABSCHNITTE[this.abschnitt].dauer;
      for (let j = 0; j < ABSCHNITTE.length; j++) {
        R(x, '#434c7d', 256 + j*14, 9, 12, 3);
        R(x, '#78fbe1', 256 + j*14, 9, 12 * begrenze(this.abschnitt - j + p), 3);
      }
      schild(x, 98, 3, 124, 14, '#7787b9', '#10132fee');
      const hover = maus && maus.y >= 0 && maus.y < H && maus.x >= 0 && maus.x < W
        ? spurBei(maus.x, maus.y) : null;
      for (const n of [-1,0,1]) {
        const u = MITTE + n*ABSTAND;
        const aktiv = n === this.spur;
        schild(x, u-36, 163, 72, 15, n === hover ? '#ffffff' : aktiv ? '#ffe095' : '#9eb6e2',
          aktiv ? '#ffe095' : n === hover ? '#445686' : '#111938de');
      }
    },
    texte(g2) {
      const tx = [];
      const text = (inhalt, x, y, groesse, farbe = '#fff6db', rand = false) =>
        tx.push({ text: inhalt, x, y, groesse, farbe, rand });
      if (this.phase === 'bereit') {
        text('Flight home', 160, 44, 12, '#ffe095');
        text('Click a lane to steer. Follow the stars!', 160, 53, 6.3);
        text('Let’s fly!', 160, 68, 8, '#291839');
        return tx;
      }
      if (this.phase === 'ankunft') {
        text(`Stars caught: ${this.sterneGesamt} of ${STERNE_GESAMT}`, 160, 13, 7.5, '#ffe095');
      } else {
        text(`${this.sterneGesamt + this.sterneAbschnitt}/${STERNE_GESAMT}`, 74, 12.5, 6.5, '#ffe095');
        text(`${this.abschnitt + 1} / 4`, 245, 12.5, 6.5);
        const a = ABSCHNITTE[this.abschnitt];
        const welle = a.wellen.find(([zeit]) => zeit > this.aZeit);
        const teile = welle?.[1] || [];
        const regel = teile.find(([art]) => art === 'tanne') || teile.find(([art]) => art === 'glocke') || teile[0];
        let hinweis = regel ? HINWEIS[regel[0]] : 'Clear skies!';
        if (this.phase === 'pause') hinweis = 'Try this stretch again';
        if (this.phase === 'vorlauf') hinweis = 'Click a lane to steer';
        text(hinweis, MITTE, 12.5, 7);
        for (const n of [-1,0,1]) {
          text(['Left', 'Middle', 'Right'][n+1], MITTE + n*ABSTAND, 173, 7, n === this.spur ? '#291837' : '#ffffff');
        }
      }
      if (this.ruf) {
        const r = this.ruf;
        const farbe = g2.g.sprecher[r.wer]?.farbe || '#fff';
        const satz = r.text.slice(0, r.gezeigt);
        // Der Text wächst vom festen Zeilenanfang aus, oberhalb aller Ziele.
        const messung = bild.messung;
        messung.font = 'bold 7px "Trebuchet MS", "Segoe UI", Arial, sans-serif';
        text(satz, MITTE - messung.measureText(r.text).width / 2, 26, 7, farbe, true);
        tx[tx.length - 1].ausrichtung = 'left';
      }
      return tx;
    },
  };
  return ov;
}
