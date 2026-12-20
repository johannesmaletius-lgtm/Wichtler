// Minispiel Kapitel 3: der Stall als Erkundungs-Level mit Begegnungen.
// Fips ist durchs Heubodenfenster in den Stall geklettert. Es ist dunkel, seine Laterne macht einen
// Lichtkreis. Er sucht das Brot in Polkas Krippe und den Riegel der Stalltür. Unterwegs:
// - Im tiefen Stroh lauern Alltagsdinge (Schnürsenkel, Fäustling, Socke, Wäscheklammer, Lichterkette).
//   Tritt Fips hinein, kann eine Begegnung beginnen: ein Kampf in Runden. Jedes Ding hat eine Schwäche;
//   wer sie findet, zähmt es schnell. Gezähmte Dinge kommen ins Album oben rechts.
// - Schaufeln liegen auf dem Boden, im Dunkeln erst im Laternenlicht zu sehen. Wer drauftritt, bekommt
//   den Stiel an die Stirn.
// - Durch eine Ritze in der Wand bläst kalter Wind den langen Gang entlang. Ein Windstoß schiebt Fips
//   ein Stück zurück. Vorher pfeift es: Dann wartet man besser in einer Nische.
// Fips hat Mut (die Leiste oben links). Treffer, Schaufeln und Wind kosten Mut, Lebkuchen geben ihn zurück.
// Ohne Mut rennt Fips zurück zur Leiter und fängt dort ausgeruht neu an; Brot und Album behält er.
// Steuerung: Pfeiltasten/WASD (gedrückt halten), Klick oder Tippen auf ein Feld: Fips läuft hin.
// Im Kampf: Knöpfe anklicken oder Pfeiltasten und Leertaste/Enter. Texte weiter mit Klick oder Leertaste.
import { W, H, R, P, ellipse, kreis, linie, zufall, leinwand, umriss } from '../engine/pixel.js';
import { zeichneFigur, figur } from '../art/orte.js';
import { ORTE3 } from '../art/orte3.js';
import { klang } from '../engine/klang.js';

const ZELLE = 16;
const TEMPO = 6;             // Felder pro Sekunde
const LICHT = 54;            // Radius des Laternenlichts in Pixeln
const DUNKEL = 0.6;          // so dunkel ist der Stall außerhalb der Lichter
const LEISTE = 12;           // Anzeige oben (Mut, Lebkuchen, Brot, Album)
const MUT_MAX = 12;
const KEKS_HEILT = 5;
const SCHAUFEL_KOSTET = 2;
const WIND_KOSTET = 1;
const WIND = { ruhe: 1.8, warnung: 0.9, stoss: 0.7, weite: 3 };

// # Stallwand, Z Ritze in der Wand (dort kommt der Wind herein), H Heuballen oder Kiste, P Polkas Box,
// S Start (unter der Heubodenleiter), R Futterkrippe mit Brot, T Stalltür mit Riegel, i Schild,
// , tiefes Stroh (Begegnungen), / Schaufel am Boden, ~ Windgang, c Lebkuchen
const KARTE = [
  '##############################',
  '#S...#,,,,,,,#.........HH..c.#',
  '#.i..#,,,,,,,H..HHHH.H.H..H..#',
  '#.....,,,HH,,...H..H.H...HH..#',
  '#HH..#,,,HH,,...H.cH.HHH.....#',
  '#....#,,,,,,,H..H..H.....HH..#',
  '#HHHHHHHH.HHHHHHHH.HHHHHH.HHH#',
  'Z~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '#HH.HHHHHHHH.HHHHH.HHHHHHH.Hi#',
  '#...H......#.....#..,,,,,,,..#',
  '#.H.H.HHHH.#.PP..#..,,HH,,,..#',
  '#.H...H....#.PP..#..,,HH,,,,.#',
  '#.HHHHH.H.H#.....#..,,,,,,,,.#',
  '#.......H..#..i..#..HHHHHH.H.#',
  '#HHHHHH.HHHHHHHH.HHHHHHHHH...#',
  '#R....../.c..../..../.......c#',
  '###########################T##',
];
const SP = KARTE[0].length, ZE = KARTE.length;
const MW = SP * ZELLE, MH = ZE * ZELLE;
const RICHTUNG = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };
const OK_TASTEN = [' ', 'Enter', 'e', 'E'];

function finde(ch) {
  for (let r = 0; r < ZE; r++) { const c = KARTE[r].indexOf(ch); if (c >= 0) return [c, r]; }
  return null;
}
function alle(ch) {
  const l = [];
  for (let r = 0; r < ZE; r++) for (let c = 0; c < SP; c++) if (KARTE[r][c] === ch) l.push([c, r]);
  return l;
}
const START = finde('S'), KRIPPE = finde('R'), TUER = finde('T'), RITZE = finde('Z');
const VOR_TUER = [TUER[0], TUER[1] - 1];
const zeichen = (c, r) => (KARTE[r] && KARTE[r][c]) || '#';
const frei = (c, r) => !'#HPZTi'.includes(zeichen(c, r));
const mitte = (c, r) => [c * ZELLE + ZELLE / 2, r * ZELLE + ZELLE / 2];
const nachbarn = (c, r) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dc, dr]) => frei(c + dc, r + dr));
const schluessel = (c, r) => `${c},${r}`;

const SCHILDER = {
  '2,2': ['Stable rules, by order of Head Elf Stampwell.', 'Rule one: shovels belong on the hook. Rule two: see rule one.'],
  '14,13': ['Polka\'s stall. Please knock.', 'Polka will not answer.'],
  '28,8': ['Lost and found.', 'Things that fall into the straw stay in the straw. And they get bored.'],
};

// Kürzester Weg (Breitensuche). meiden: Felder, die nur betreten werden, wenn es nicht anders geht.
function weg(von, nach, meiden) {
  const suche = (mitMeiden) => {
    const vor = { [schluessel(...von)]: null };
    const q = [von];
    while (q.length) {
      const p = q.shift();
      if (p[0] === nach[0] && p[1] === nach[1]) {
        const pfad = [];
        for (let x = p; x && schluessel(...x) !== schluessel(...von); x = vor[schluessel(...x)]) pfad.unshift(x);
        return pfad;
      }
      for (const [dc, dr] of nachbarn(...p)) {
        const n = [p[0] + dc, p[1] + dr], k = schluessel(...n);
        if (vor[k] !== undefined) continue;
        if (mitMeiden && meiden.has(k) && !(n[0] === nach[0] && n[1] === nach[1])) continue;
        vor[k] = p;
        q.push(n);
      }
    }
    return null;
  };
  return suche(true) || suche(false);
}

// Text auf Zeilen verteilen (grob nach Zeichen, die Schrift ist schmal).
function umbruch(text, n) {
  const zeilen = [];
  let z = '';
  for (const w of text.split(' ')) {
    if (z && (z + ' ' + w).length > n) { zeilen.push(z); z = w; } else z = z ? z + ' ' + w : w;
  }
  if (z) zeilen.push(z);
  return zeilen;
}
const eins = (l) => l[Math.floor(Math.random() * l.length)];

// ---------- Die Dinge im Stroh ----------

// schwach: Zug, der dreifach wirkt. fest: Zug, der gar nicht wirkt (mit eigenem Satz).
const GEGNER = {
  schnuersenkel: {
    name: 'Loose Shoelace', kurz: 'shoelace', lp: 5, schwach: 'schleife', fest: 'falten',
    auftritt: 'A loose shoelace slithers out of the straw! It looks like it has never been tied.',
    festText: 'Pip folds the shoelace. It unfolds. It is still a shoelace.',
    angriffe: [['wraps itself around Pip\'s ankle. Pip trips.', 2], ['flicks its little plastic tip at Pip.', 1], ['wiggles. Menacingly.', 0]],
    zahm: 'The shoelace curls up into a neat bow and falls asleep.',
  },
  faeustling: {
    name: 'Lost Mitten', kurz: 'mitten', lp: 5, schwach: 'kitzeln', fest: 'schleife',
    auftritt: 'A lost mitten flaps out of the straw! It holds out its palm. It looks very ticklish.',
    festText: 'Pip looks for something to tie on the mitten. There is nothing. It is a mitten.',
    angriffe: [['slaps Pip with a woolly thumb.', 2], ['puffs fluff up Pip\'s nose.', 1], ['waves hello. Pip is very confused.', 0]],
    zahm: 'The mitten giggles until it goes all floppy. It snuggles into the straw, warm and soft.',
  },
  socke: {
    name: 'Lone Sock', kurz: 'sock', lp: 6, schwach: 'falten', fest: 'leuchten',
    auftritt: 'A lone sock rolls out of the straw! It is all crumpled up and has lost its partner.',
    festText: 'The sock does not care about light. It has seen the inside of a boot.',
    angriffe: [['smells. Very much.', 2], ['flops onto Pip\'s head.', 1], ['looks at Pip, hoping he is its partner. He is not.', 0]],
    zahm: 'Folded neatly, the sock feels like half of a pair again. It sighs happily.',
  },
  waescheklammer: {
    name: 'Snappy Clothespin', kurz: 'clothespin', lp: 4, schwach: 'kitzeln', fest: 'falten',
    auftritt: 'A clothespin snaps out of the straw! Its spring is wobbling. Is it trying not to laugh?',
    festText: 'You cannot fold a clothespin. Pip tried. Now his fingers hurt.',
    angriffe: [['pinches Pip on the nose.', 3], ['pinches the tip of Pip\'s hat.', 1], ['clacks loudly. Clack clack.', 0]],
    zahm: 'The clothespin laughs until its spring goes soft. It clicks shut and dozes off.',
  },
  lichterkette: {
    name: 'Tangled Fairy Lights', kurz: 'fairy lights', lp: 6, schwach: 'leuchten', fest: 'schleife',
    auftritt: 'A tangle of fairy lights blinks out of the straw! It thinks it is the brightest thing in the stable.',
    festText: 'Pip ties a bow. Now the fairy lights are even more tangled. And so is Pip.',
    angriffe: [['blinks right into Pip\'s eyes. Everything is spots.', 2], ['wraps a cable around Pip\'s legs.', 2], ['hums a little electric tune.', 0]],
    zahm: 'Outshone at last, the fairy lights go dark and lie still. Untangled. Almost.',
  },
};
const ALBUM = ['schnuersenkel', 'faeustling', 'socke', 'waescheklammer', 'lichterkette'];
// Welche Dinge in welchem Strohfeld wohnen: links oben (am Anfang) und rechts unten (vor der Tür).
const ZONE = (c) => (c < 15 ? ['schnuersenkel', 'faeustling', 'waescheklammer'] : ['socke', 'lichterkette', 'schnuersenkel']);

const ZUEGE = {
  leuchten: { name: 'Lantern flash', text: 'Pip holds up his lantern. Flash!' },
  schleife: { name: 'Tie a bow', text: 'Pip ties a quick, tidy bow.' },
  falten: { name: 'Fold neatly', text: 'Pip folds very, very neatly. Stampwell would be proud.' },
  kitzeln: { name: 'Tickle', text: 'Pip tickles with all ten fingers.' },
};
const KNOEPFE = ['leuchten', 'schleife', 'falten', 'kitzeln', 'keks', 'weg'];
const KNOPF = { x: [124, 220], y: [140, 153, 166], w: 92, h: 11 };
const knopfRechteck = (i) => [KNOPF.x[i % 2], KNOPF.y[Math.floor(i / 2)], KNOPF.w, KNOPF.h];

// ---------- Bilder (einmal gemalt) ----------

function maleBoden(x, r, X, Y) {
  R(x, '#3e2a18', X, Y, ZELLE, ZELLE);
  for (let j = 0; j < ZELLE; j += 4) R(x, '#34220f', X, Y + j, ZELLE, 1);
  for (let k = 0; k < 6; k++) {
    const sx = X + Math.floor(r() * 14), sy = Y + Math.floor(r() * 15);
    R(x, r() < 0.5 ? '#a88a40' : '#8a6e30', sx, sy, 2 + Math.floor(r() * 2), 1);
  }
}

// Ein Büschel tiefes Stroh: Halme von unten nach oben, vorn hell, hinten dunkel.
function halme(x, r, X, Y, hoch) {
  for (let i = 0; i < 9; i++) {
    const hx = X + i * 2 - 1 + Math.floor(r() * 2), h = hoch - 2 + Math.floor(r() * 5);
    R(x, '#8a6a24', hx, Y + 16 - h, 1, h);
    P(x, '#e8c868', hx, Y + 16 - h);
    if (r() < 0.6) P(x, '#c8a448', hx + 1, Y + 16 - h + 1);
  }
}

let karteBild = null;
function maleKarte() {
  const { c, x } = leinwand(MW, MH);
  const r = zufall(211);
  R(x, '#120a06', 0, 0, MW, MH);
  for (let row = 0; row < ZE; row++) for (let col = 0; col < SP; col++) {
    const X = col * ZELLE, Y = row * ZELLE, z = zeichen(col, row);
    maleBoden(x, r, X, Y);
    if (z === '#' || z === 'Z') {
      R(x, '#2a1a10', X, Y, ZELLE, ZELLE);
      for (let i = 0; i < ZELLE; i += 4) { R(x, '#3a2416', X + i, Y, 3, ZELLE); P(x, '#1a0e08', X + i + 3, Y + (i * 3) % 16); }
      if (row === 0) R(x, '#1a0e08', X, Y + ZELLE - 2, ZELLE, 2);
      if (z === 'Z') {
        // Die Ritze: ein heller Spalt, Reif an den Brettern
        for (let j = 1; j < 15; j++) R(x, j % 3 ? '#9ab8e8' : '#c8dcff', X + 9 + ((j * 7) % 3) - 1, Y + j, 2, 1);
        for (let k = 0; k < 10; k++) P(x, '#d8e8ff', X + 4 + Math.floor(r() * 11), Y + Math.floor(r() * 16));
      }
    } else if (z === 'H') {
      if ((col * 7 + row * 3) % 5 === 0) {
        // Holzkiste
        R(x, '#5a3a20', X + 1, Y + 1, 14, 14);
        R(x, '#8a6038', X + 1, Y + 1, 14, 4);
        R(x, '#6e4a2c', X + 2, Y + 5, 12, 9);
        R(x, '#4a2e18', X + 2, Y + 9, 12, 1);
        R(x, '#4a2e18', X + 7, Y + 5, 1, 9);
        R(x, '#1a0e08', X + 1, Y + 15, 14, 1);
      } else {
        // Heuballen: oben hell, vorn dunkler, zwei Schnüre
        R(x, '#7a6020', X, Y + 2, ZELLE, 14);
        R(x, '#d8b858', X, Y, ZELLE, 6);
        R(x, '#b8963e', X, Y + 6, ZELLE, 9);
        for (let k = 0; k < 10; k++) P(x, r() < 0.5 ? '#f0d478' : '#8a6e2a', X + Math.floor(r() * 16), Y + Math.floor(r() * 15));
        R(x, '#6a3a1e', X + 4, Y, 1, 15); R(x, '#6a3a1e', X + 11, Y, 1, 15);
        R(x, '#5a4818', X, Y + 15, ZELLE, 1);
        P(x, '#e8cc6a', X + 1, Y + 1);
      }
    } else if (z === 'P') {
      // Polkas Box: Bretterwand, dahinter Stroh
      R(x, '#4a2e18', X, Y, ZELLE, ZELLE);
      for (let i = 0; i < ZELLE; i += 5) R(x, '#6a4428', X + i, Y, 4, ZELLE);
      R(x, '#8a6038', X, Y + 6, ZELLE, 2);
      // Polka liegt im Stroh: Rücken und Geweih zeichnen sich ab
      if (zeichen(col - 1, row) === 'P' && zeichen(col, row - 1) === 'P') {
        ellipse(x, '#5a3a24', X - 2, Y + 4, 9, 5);
        R(x, '#6a4428', X - 8, Y + 1, 12, 2);
        for (const d of [-1, 1]) { R(x, '#b8a880', X + d * 3 - (d < 0 ? 1 : 0), Y - 9, 1, 6); R(x, '#b8a880', X + d * 5 - (d < 0 ? 1 : 0), Y - 11, 1, 3); R(x, '#b8a880', X + d * 3 - (d < 0 ? 2 : 0), Y - 9, 3, 1); }
      }
    } else if (z === 'S') {
      // Leiter vom Heuboden, Mondlicht fällt herein
      R(x, '#6a4428', X + 3, Y - 2, 2, ZELLE); R(x, '#6a4428', X + 11, Y - 2, 2, ZELLE);
      for (let j = 0; j < ZELLE; j += 4) R(x, '#8a6038', X + 3, Y + j, 10, 1);
    } else if (z === 'R') {
      // Futterkrippe
      R(x, '#5a3a20', X + 1, Y + 5, 14, 9);
      R(x, '#8a6038', X + 1, Y + 5, 14, 2);
      R(x, '#3a2414', X + 3, Y + 7, 10, 5);
      R(x, '#4a2e18', X + 2, Y + 14, 2, 2); R(x, '#4a2e18', X + 12, Y + 14, 2, 2);
    } else if (z === 'T') {
      // Stalltür in der Außenwand, mit Riegel
      R(x, '#2a1a10', X, Y, ZELLE, ZELLE);
      R(x, '#6a3a24', X + 1, Y, 14, ZELLE);
      for (let i = 2; i < 15; i += 4) R(x, '#5a2e1c', X + i, Y, 1, ZELLE);
      R(x, '#8a8a92', X + 2, Y + 6, 12, 2); R(x, '#c8c8d0', X + 2, Y + 6, 12, 1);
      R(x, '#5a5a62', X + 12, Y + 4, 2, 6);
    } else if (z === ',') {
      // Tiefes Stroh: dunkler Grund, darauf Reihen von Halmen
      R(x, '#4a3614', X, Y, ZELLE, ZELLE);
      halme(x, r, X, Y - 8, 7);
      halme(x, r, X, Y, 8);
    } else if (z === '~') {
      // Windgang: Reif auf den Brettern
      for (let k = 0; k < 8; k++) R(x, r() < 0.5 ? '#6a7a9a' : '#8a9aba', X + Math.floor(r() * 14), Y + Math.floor(r() * 15), 1 + Math.floor(r() * 3), 1);
      if (r() < 0.4) { R(x, '#7a8ab0', X + 3, Y + 6, 6, 2); P(x, '#b8c8e8', X + 4, Y + 6); }
    } else if (z === 'i') {
      // Schild auf einem Pfosten
      R(x, '#4a2e18', X + 7, Y + 7, 2, 9);
      R(x, '#1a0e08', X + 1, Y + 1, 14, 9);
      R(x, '#a87a48', X + 2, Y + 2, 12, 7);
      R(x, '#c8945a', X + 2, Y + 2, 12, 1);
      for (let j = 0; j < 3; j++) R(x, '#5a3a20', X + 4, Y + 4 + j * 2, 6 + (j % 2) * 2, 1);
    }
  }
  // Wände oben: dunkle Kante, damit die Gänge Tiefe haben
  for (let row = 0; row < ZE; row++) for (let col = 0; col < SP; col++) {
    if (!frei(col, row) || frei(col, row - 1)) continue;
    R(x, 'rgba(0,0,0,0.35)', col * ZELLE, row * ZELLE, ZELLE, 3);
  }
  return c;
}

function brotBild(x, X, Y) {
  ellipse(x, '#a8642a', X, Y, 5, 3);
  R(x, '#c8843a', X - 4, Y - 2, 8, 2);
  P(x, '#e8b060', X - 2, Y - 2); P(x, '#e8b060', X + 1, Y - 2);
  R(x, '#7a4418', X - 2, Y - 1, 1, 2); R(x, '#7a4418', X + 1, Y - 1, 1, 2);
}

function keksBild(x, X, Y) {
  kreis(x, '#5a2e14', X, Y, 3);
  kreis(x, '#b8682a', X, Y, 2);
  P(x, '#f4efe6', X - 1, Y - 1); P(x, '#f4efe6', X + 1, Y); P(x, '#f4efe6', X - 1, Y + 1);
}

// Eine Schaufel am Boden. auf: 0 liegt flach, 1 steht senkrecht (der Stiel ist hochgeschnellt).
function schaufelBild(x, X, Y, auf) {
  const px = X + 11, py = Y + 11;
  const a = Math.PI * (1.12 + 0.38 * auf), l = 13 + auf * 6;
  const ex = px + Math.cos(a) * l, ey = py + Math.sin(a) * l;
  linie(x, '#5a3418', px, py + 1, ex, ey + 1);
  linie(x, '#a8743e', px, py, ex, ey);
  if (auf > 0.5) linie(x, '#c8945a', px + 1, py, ex + 1, ey);
  R(x, '#3a2414', Math.round(ex) - 1, Math.round(ey) - 1, 3, 2);
  R(x, '#6a6a76', px - 1, py - 2, 5, 5);
  R(x, '#a8a8b8', px - 1, py - 2, 5, 1);
  P(x, '#d8d8e8', px, py - 1);
}

// ---------- Bilder für den Kampf ----------

// Jedes Ding als kleines Pixelbild (40 x 32, Boden unten), zwei Bilder für ein bisschen Bewegung.
const GEGNER_BILD = {
  schnuersenkel(x, b) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      pts.push([20 + Math.sin(t * 7 + b * 0.9) * (6 - t * 3), 29 - t * 20]);
    }
    // liegendes Ende mit der Plastikspitze
    for (let i = 0; i < 10; i++) { R(x, '#e8e0cc', 20 + i, 29 + Math.round(Math.sin(i * 0.9) * 0.8), 1, 2); }
    R(x, '#8a8a96', 30, 29, 4, 2); P(x, '#c8c8d4', 31, 29);
    for (const [px, py] of pts) { R(x, '#e8e0cc', px - 1, py, 3, 2); P(x, '#b8ae98', px + 1, py + 1); }
    // Kopf: das andere Ende mit Spitze und Augen
    const [kx, ky] = pts[pts.length - 1];
    R(x, '#f4ecd8', kx - 3, ky - 4, 7, 5);
    R(x, '#8a8a96', kx + 4, ky - 3, 4, 2); P(x, '#c8c8d4', kx + 5, ky - 3);
    P(x, '#1a1418', kx - 2, ky - 3); P(x, '#1a1418', kx + 1, ky - 3);
    P(x, '#ffffff', kx - 2, ky - 4); P(x, '#ffffff', kx + 1, ky - 4);
    R(x, '#8a2a2a', kx - 1, ky - 1, 2, 1);
  },
  faeustling(x, b) {
    R(x, '#f4efe6', 11, 25, 16, 5);
    R(x, '#cfc8bd', 11, 28, 16, 1);
    ellipse(x, '#c8323c', 19, 15, 8, 10);
    R(x, '#c8323c', 11, 17, 16, 8);
    // Daumen, winkt
    ellipse(x, '#c8323c', 30, 15 - b * 2, 3, 4);
    R(x, '#c8323c', 26, 16 - b, 4, 5);
    for (let j = 8; j < 25; j += 3) for (let i = 13; i < 26; i += 4) { P(x, '#8e1f2b', i, j); P(x, '#8e1f2b', i + 1, j + 1); P(x, '#8e1f2b', i + 2, j); }
    R(x, '#e8d8a0', 12, 19, 14, 2);
    P(x, '#1a1418', 16, 13); P(x, '#1a1418', 21, 13); P(x, '#ffffff', 16, 12); P(x, '#ffffff', 21, 12);
    R(x, '#5a1418', 17, 16, 4, 1); P(x, '#5a1418', 16, 15); P(x, '#5a1418', 21, 15);
  },
  socke(x, b) {
    // Schaft steht, Fuß liegt nach rechts
    const sinkt = b;
    R(x, '#3f8f4a', 8, 6 + sinkt, 12, 20 - sinkt);
    for (let j = 8 + sinkt; j < 26; j += 4) R(x, '#e8dcc0', 8, j, 12, 2);
    R(x, '#e8dcc0', 7, 4 + sinkt, 14, 3);
    R(x, '#3f8f4a', 8, 22, 26, 8);
    ellipse(x, '#3f8f4a', 33, 26, 4, 4);
    R(x, '#c8323c', 31, 23, 6, 7);
    R(x, '#c8323c', 8, 26, 5, 4);
    R(x, '#2b6636', 8, 29, 28, 1);
    // müde Augen
    R(x, '#1a1418', 11, 12 + sinkt, 2, 1); R(x, '#1a1418', 16, 12 + sinkt, 2, 1);
    P(x, '#e8dcc0', 11, 11 + sinkt); P(x, '#e8dcc0', 16, 11 + sinkt);
    R(x, '#1a1418', 13, 16 + sinkt, 2, 1);
    // Duftwölkchen
    P(x, '#a8c878', 24 + b, 14); P(x, '#a8c878', 26, 11 - b); P(x, '#a8c878', 29 - b, 15);
  },
  waescheklammer(x, b) {
    const auf = b ? 3 : 0;
    // zwei Holzschenkel, oben auseinander (Maul)
    for (let j = 4; j < 30; j++) {
      const s = j < 14 ? Math.round((14 - j) * auf / 10) : 0;
      R(x, '#c8945a', 14 - s, j, 5, 1);
      R(x, '#d8a468', 20 + s, j, 5, 1);
      P(x, '#8a6038', 18 - s, j); P(x, '#a87a48', 24 + s, j);
    }
    R(x, '#5a3a20', 19, 6, 1, 8);
    // Feder
    for (let i = 0; i < 4; i++) { R(x, '#a8a8b8', 12, 15 + i * 2, 15, 1); P(x, '#e8e8f0', 13 + i * 3, 15 + i * 2); }
    P(x, '#1a1418', 16, 9); P(x, '#1a1418', 22, 9); P(x, '#ffffff', 16, 8); P(x, '#ffffff', 22, 8);
  },
  lichterkette(x, b) {
    const farben = ['#e84848', '#ffd040', '#4a8ae8', '#48c860'];
    // Kabelknäuel
    for (let k = 0; k < 5; k++) {
      const cx = 20 + Math.cos(k * 1.3) * 6, cy = 18 + Math.sin(k * 1.7) * 5;
      for (let a = 0; a < 6.28; a += 0.25) P(x, k % 2 ? '#2a4a2a' : '#1e3a1e', cx + Math.cos(a) * (7 - k * 0.6), cy + Math.sin(a) * (5 - k * 0.4));
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7, rr = 6 + (i % 3) * 3;
      const lx = 20 + Math.cos(a) * rr, ly = 18 + Math.sin(a) * rr * 0.7;
      const an = (i + b) % 2 === 0;
      R(x, '#4a4a4a', lx, ly - 1, 2, 1);
      R(x, an ? farben[i % 4] : '#4a3a3a', lx, ly, 2, 3);
      if (an) P(x, '#ffffff', lx, ly);
    }
    R(x, '#f4f4f4', 16, 15, 3, 3); R(x, '#f4f4f4', 22, 15, 3, 3);
    P(x, '#1a1418', 17 + b, 16); P(x, '#1a1418', 23 + b, 16);
  },
};

const bildCache = {};
function gegnerBild(art, b) {
  const k = art + b;
  if (!bildCache[k]) {
    const { c, x } = leinwand(40, 32);
    GEGNER_BILD[art](x, b);
    bildCache[k] = umriss(c);
  }
  return bildCache[k];
}

let kampfGrund = null;
function maleKampfGrund() {
  const { c, x } = leinwand(W, H);
  const r = zufall(77);
  // Rückwand aus Brettern, nach unten heller (die Laterne)
  R(x, '#1a0e08', 0, 0, W, 92);
  for (let i = 0; i < W; i += 10) { R(x, '#2e1c10', i, 0, 9, 92); P(x, '#140a06', i + 4, 20 + (i % 30)); P(x, '#140a06', i + 6, 60 + (i % 20)); }
  R(x, '#0e0804', 0, 88, W, 4);
  // Boden: Stroh
  R(x, '#4a3614', 0, 92, W, H - 92);
  for (let k = 0; k < 500; k++) {
    const sx = Math.floor(r() * W), sy = 92 + Math.floor(r() * (H - 92));
    R(x, r() < 0.5 ? '#a88a40' : '#7a5e24', sx, sy, 2 + Math.floor(r() * 3), 1);
  }
  // Strohhaufen als Bühnen für beide
  ellipse(x, '#6a4e1c', 232, 82, 42, 9);
  ellipse(x, '#c8a448', 232, 80, 40, 7);
  ellipse(x, '#e0c060', 232, 79, 34, 4);
  ellipse(x, '#6a4e1c', 82, 134, 50, 10);
  ellipse(x, '#c8a448', 82, 132, 48, 8);
  ellipse(x, '#e0c060', 82, 131, 40, 5);
  for (let k = 0; k < 60; k++) {
    P(x, '#f0d478', 232 - 36 + Math.floor(r() * 72), 76 + Math.floor(r() * 7));
    P(x, '#f0d478', 82 - 44 + Math.floor(r() * 88), 127 + Math.floor(r() * 9));
  }
  return c;
}

function gross(x, bild, cx, unten, faktor = 2, spiegeln = false) {
  const w = bild.width * faktor, h = bild.height * faktor;
  x.save();
  x.imageSmoothingEnabled = false;
  if (spiegeln) { x.translate(Math.round(cx), 0); x.scale(-1, 1); x.drawImage(bild, Math.round(-w / 2), Math.round(unten - h), w, h); }
  else x.drawImage(bild, Math.round(cx - w / 2), Math.round(unten - h), w, h);
  x.restore();
}

function leiste(x, X, Y, w, anteil) {
  R(x, '#1a1418', X - 1, Y - 1, w + 2, 6);
  R(x, '#4a3a3a', X, Y, w, 4);
  const f = anteil > 0.5 ? '#58c060' : anteil > 0.25 ? '#e8c040' : '#e05040';
  R(x, f, X, Y, Math.round(w * Math.max(0, anteil)), 4);
  R(x, 'rgba(255,255,255,0.35)', X, Y, Math.round(w * Math.max(0, anteil)), 1);
}

function kasten(x, X, Y, w, h) {
  R(x, '#1a1418', X, Y, w, h);
  R(x, '#e8dcc0', X + 1, Y + 1, w - 2, h - 2);
  R(x, '#2a1c20', X + 2, Y + 2, w - 4, h - 4);
}

// ---------- Das Minispiel ----------

// opt: brot(g) Brot gefunden, ohneBrot(g) am Riegel ohne Brot, polka(g) zum ersten Mal an Polka
// vorbei, fertig(g) Riegel mit Brot erreicht, schaufel(g) zum ersten Mal auf eine Schaufel getreten,
// wind(g) zum ersten Mal vom Wind geschoben, gezaehmt(g, n, gesamt) ein neues Ding fürs Album,
// mutlos(g) ohne Mut zurück an der Leiter. Alle Rückrufe laufen in g.aktion.
export function labyrinth(opt) {
  const kekseDa = new Set(alle('c').map((p) => schluessel(...p)));
  const bekannt = new Set();          // Schaufeln, die Fips schon gesehen hat
  const staub = Array.from({ length: 14 }, () => ({ a: Math.random() * 6.3, d: Math.random(), ph: Math.random() * 6 }));
  const flocken = Array.from({ length: 46 }, () => ({ x: Math.random() * MW, y: Math.random(), v: 0.6 + Math.random() * 0.8, ph: Math.random() * 6 }));
  const ov = {
    art: 'labyrinth',
    zeiger: true,
    pos: [...START],          // Feld, auf dem Fips steht (oder von dem er losläuft)
    px: mitte(...START),      // Pixel-Position in der Karte
    ziel: null,               // Nachbarfeld, zu dem er gerade läuft
    pfad: [],                 // weitere Felder (Klick)
    halten: null,             // gedrückte Richtungstaste
    richtung: 'rechts',
    laufZeit: 0,
    brot: false,
    fertig: false,
    polkaGesehen: false,
    riegelGemeldet: false,
    bewegt: false,
    uhr: 0,
    mut: MUT_MAX,
    kekse: 2,
    album: new Set(),
    strohSchritte: 0,
    begegnungen: 0,
    schaufelSchlag: null,     // { c, r, t0 }: der Stiel schnellt hoch
    betaeubt: 0,              // bis wann Fips Sterne sieht
    windUhr: 0,
    windPhase: 'ruhe',
    geschoben: null,          // Felder, über die der Wind Fips schiebt
    windGespuert: false,
    schaufelGespuert: false,
    kampf: null,
    uebergang: null,          // { art: 'rein' | 'raus', t0, dann }
    folge: null,              // Textkasten unten: { schritte, i, zeit, danach }
    lesen: null,              // Schild, zu dem Fips läuft, um es zu lesen
    gelesen: null,            // Schild, das Fips gerade gelesen hat (nicht gleich noch einmal)
    cam: [0, 0],
    schilder: [],
    orte: { start: START, krippe: KRIPPE, vorTuer: VOR_TUER, tuer: TUER },
  };
  const camZiel = () => [
    Math.max(0, Math.min(MW - W, ov.px[0] - W / 2)),
    Math.max(-LEISTE, Math.min(MH - H, ov.px[1] - H / 2)),
  ];
  ov.cam = camZiel();

  const schild = (text, farbe = '#ffe08a') => ov.schilder.push({ text, x: ov.px[0], y: ov.px[1] - 14, t0: ov.uhr, farbe });

  // ----- Textkasten (Schilder, Kampf) -----
  const sage = (schritte, danach) => {
    ov.folge = { schritte: schritte.map((s) => (typeof s === 'string' ? { text: s } : s)), i: -1, zeit: 0, danach };
    weiter();
  };
  const weiter = () => {
    const f = ov.folge;
    if (!f) return;
    f.i++;
    f.zeit = 0;
    if (f.i >= f.schritte.length) { ov.folge = null; if (f.danach) f.danach(); return; }
    const s = f.schritte[f.i];
    if (s.start) s.start();
  };
  const getippt = () => {
    const f = ov.folge;
    if (!f) return 0;
    return Math.min(f.schritte[f.i].text.length, Math.floor(f.zeit * 55));
  };
  const tippen = () => {
    const f = ov.folge;
    if (!f) return;
    const n = f.schritte[f.i].text.length;
    if (getippt() < n) f.zeit = n / 55 + 0.01;
    else if (f.zeit > 0.15) weiter();
  };

  // ----- Laufen -----
  const sehen = () => {
    const [fx, fy] = ov.px;
    for (const [c, r] of alle('/')) {
      const [sx, sy] = mitte(c, r);
      if (Math.hypot(sx - fx, sy - fy) < LICHT * 0.55) bekannt.add(schluessel(c, r));
    }
  };

  const zurLeiter = (g) => {
    ov.pos = [...START];
    ov.px = mitte(...START);
    ov.ziel = null; ov.pfad = []; ov.halten = null; ov.geschoben = null; ov.lesen = null;
    ov.mut = MUT_MAX;
    ov.kekse = Math.max(ov.kekse, 1);
    ov.strohSchritte = 0;
    ov.betaeubt = 0;
    ov.cam = camZiel();
    if (opt.mutlos) g.aktion(() => opt.mutlos(g));
  };

  const mutWeg = (g, n) => {
    ov.mut = Math.max(0, ov.mut - n);
    if (ov.mut > 0) return false;
    ov.uebergang = { art: 'flucht', t0: ov.uhr, dann: () => zurLeiter(g) };
    return true;
  };

  const leseSchild = (k) => {
    ov.halten = null; ov.pfad = [];
    klang.wende();
    sage(SCHILDER[k]);
  };

  const angekommen = (g, test = false) => {
    sehen();
    ov.gelesen = null;
    const [c, r] = ov.pos;
    const k = schluessel(c, r), z = zeichen(c, r);
    if (kekseDa.has(k)) {
      kekseDa.delete(k);
      ov.kekse++;
      klang.aufheben();
      schild('A gingerbread cookie!');
    }
    if (!ov.brot && c === KRIPPE[0] && r === KRIPPE[1]) {
      ov.brot = true;
      ov.pfad = [];
      g.aktion(() => opt.brot(g));
    }
    if (!ov.polkaGesehen && [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dc, dr]) => zeichen(c + dc, r + dr) === 'P')) {
      ov.polkaGesehen = true;
      g.aktion(() => opt.polka(g));
    }
    if (c === VOR_TUER[0] && r === VOR_TUER[1]) {
      ov.pfad = [];
      if (ov.brot) { ende(g); return; }
      if (!ov.riegelGemeldet) { ov.riegelGemeldet = true; g.aktion(() => opt.ohneBrot(g)); }
    } else ov.riegelGemeldet = false;
    if (ov.lesen && !ov.pfad.length) {
      const [lc, lr] = ov.lesen.split(',').map(Number);
      ov.lesen = null;
      if (Math.abs(lc - c) + Math.abs(lr - r) === 1) { if (lc !== c) ov.richtung = lc > c ? 'rechts' : 'links'; leseSchild(`${lc},${lr}`); }
    }
    if (test) return;
    // Auf eine Schaufel getreten: Der Stiel schnellt hoch.
    if (z === '/') {
      bekannt.add(k);
      ov.pfad = []; ov.halten = null;
      ov.schaufelSchlag = { c, r, t0: ov.uhr };
      ov.betaeubt = ov.uhr + 1;
      klang.bonk();
      schild('Bonk!', '#ffb070');
      if (mutWeg(g, SCHAUFEL_KOSTET)) return;
      if (!ov.schaufelGespuert) { ov.schaufelGespuert = true; if (opt.schaufel) g.aktion(() => opt.schaufel(g)); }
      return;
    }
    // Im tiefen Stroh raschelt es: Begegnung?
    if (z === ',') {
      ov.strohSchritte++;
      const erste = ov.begegnungen === 0 && ov.strohSchritte >= 2;
      if (erste || (ov.strohSchritte >= 3 && Math.random() < 0.2)) starteKampf(g, erste ? 'schnuersenkel' : waehleGegner(c));
    }
  };

  const waehleGegner = (c) => {
    const zone = ZONE(c);
    const neu = zone.filter((a) => !ov.album.has(a));
    return neu.length && Math.random() < 0.7 ? eins(neu) : eins(zone);
  };

  const ende = (g) => {
    if (ov.fertig) return;
    ov.fertig = true;
    ov.ziel = null; ov.pfad = []; ov.halten = null;
    ov.kampf = null; ov.folge = null; ov.uebergang = null;
    g.aktion(() => opt.fertig(g));
  };

  const schritt = (dc, dr) => {
    const [c, r] = ov.pos;
    if (dc) ov.richtung = dc > 0 ? 'rechts' : 'links';
    // Gegen ein Schild laufen: lesen (dasselbe Schild erst wieder, wenn Fips weitergegangen ist).
    if (zeichen(c + dc, r + dr) === 'i') {
      const k = schluessel(c + dc, r + dr);
      if (ov.gelesen !== k) { ov.gelesen = k; leseSchild(k); }
      return false;
    }
    if (!frei(c + dc, r + dr)) return false;
    ov.ziel = [c + dc, r + dr];
    ov.bewegt = true;
    return true;
  };

  // ----- Wind -----
  const windTakt = (g, dt) => {
    ov.windUhr += dt;
    const periode = WIND.ruhe + WIND.warnung + WIND.stoss;
    const t = ov.windUhr % periode;
    const phase = t < WIND.ruhe ? 'ruhe' : t < WIND.ruhe + WIND.warnung ? 'warnung' : 'stoss';
    if (phase !== ov.windPhase) {
      ov.windPhase = phase;
      // Nur hören, wer in der Nähe des Gangs ist.
      const nah = Math.abs(ov.pos[1] - RITZE[1]) <= 4;
      if (phase === 'warnung' && nah) klang.pfeifen();
      if (phase === 'stoss') { ov.windErwischt = false; if (nah) klang.wusch(0.07); }
    }
    if (phase !== 'stoss' || ov.windErwischt || ov.geschoben) return;
    const [c, r] = ov.ziel || ov.pos;
    if (zeichen(c, r) !== '~' || zeichen(...ov.pos) !== '~') return;
    // Erwischt: Fips wird ein paar Felder mit dem Wind geschoben.
    ov.windErwischt = true;
    if (ov.ziel) { ov.pos = ov.ziel; ov.ziel = null; }
    const p = [];
    let [pc, pr] = ov.pos;
    while (p.length < WIND.weite && frei(pc + 1, pr) && zeichen(pc + 1, pr) === '~') { pc++; p.push([pc, pr]); }
    ov.pfad = []; ov.halten = null;
    ov.geschoben = p;
    ov.richtung = 'links';
    schild('Brr!', '#c8dcff');
    if (mutWeg(g, WIND_KOSTET)) { ov.geschoben = null; return; }
    if (!ov.windGespuert) { ov.windGespuert = true; if (opt.wind) g.aktion(() => opt.wind(g)); }
  };

  // ----- Kampf -----
  const starteKampf = (g, art) => {
    ov.pfad = []; ov.ziel = null; ov.halten = null; ov.lesen = null;
    ov.strohSchritte = 0;
    ov.begegnungen++;
    klang.begegnung();
    const d = GEGNER[art];
    ov.kampf = { art, d, lp: d.lp, anzeige: d.lp, mutAnzeige: ov.mut, phase: 'rein', t0: 0, wahl: 0, effekt: null, gegnerWackel: -9, pipWackel: -9, gegnerStoss: -9, pipStoss: -9, zahmT: -9 };
    ov.uebergang = {
      art: 'rein', t0: ov.uhr, dann: () => {
        const k = ov.kampf;
        k.phase = 'text';
        k.t0 = ov.uhr;
        sage([{ text: d.auftritt }], menue);
      },
    };
  };

  const menue = () => { if (ov.kampf) ov.kampf.phase = 'wahl'; };

  const gegnerZug = (k, schritte) => {
    const [text, schaden] = eins(k.d.angriffe);
    const mutDanach = Math.max(0, ov.mut - schaden);
    schritte.push({
      text: `The ${k.d.kurz} ${text}`,
      start: () => {
        k.gegnerStoss = ov.uhr;
        if (schaden > 0) { ov.mut = mutDanach; k.pipWackel = ov.uhr + 0.15; setTimeout(() => klang.autsch(), 150); }
      },
    });
    if (mutDanach <= 0) {
      schritte.push({ text: 'Pip has run out of courage! He runs back to the ladder as fast as his little legs can carry him.' });
      return 'mutlos';
    }
    return null;
  };

  const waehle = (g, i) => {
    const k = ov.kampf;
    if (!k || k.phase !== 'wahl') return;
    const id = KNOEPFE[i];
    k.wahl = i;
    k.phase = 'text';
    const schritte = [];
    let ausgang = null;
    if (ZUEGE[id]) {
      const z = ZUEGE[id];
      const wirkung = k.d.schwach === id ? 'stark' : k.d.fest === id ? 'nix' : 'normal';
      const schaden = wirkung === 'stark' ? 3 : wirkung === 'nix' ? 0 : 1;
      const lpDanach = Math.max(0, k.lp - schaden);
      schritte.push({ text: z.text, start: () => { k.pipStoss = ov.uhr; k.effekt = { id, t0: ov.uhr }; } });
      schritte.push({
        text: wirkung === 'stark' ? `That is exactly what the ${k.d.kurz} cannot stand!` : wirkung === 'nix' ? k.d.festText : eins([`The ${k.d.kurz} wobbles a little.`, 'That did something. A small something.', `The ${k.d.kurz} looks a bit less wild.`]),
        start: () => { k.lp = lpDanach; if (schaden) { k.gegnerWackel = ov.uhr; klang.treffer(wirkung === 'stark'); } else klang.nein(); },
      });
      if (lpDanach <= 0) {
        schritte.push({ text: k.d.zahm, start: () => { k.zahmT = ov.uhr; klang.geschafft(); } });
        ausgang = 'zahm';
      } else ausgang = gegnerZug(k, schritte);
    } else if (id === 'keks') {
      if (!ov.kekse) {
        schritte.push({ text: 'Pip checks his pockets. No cookies left. Only crumbs.' });
      } else {
        const mutDanach = Math.min(MUT_MAX, ov.mut + KEKS_HEILT);
        schritte.push({ text: 'Pip eats a gingerbread cookie. Crunch. His courage comes back.', start: () => { ov.kekse--; ov.mut = mutDanach; klang.aufheben(); } });
        // Der Gegner zieht erst nach dem Keks: vorher den Mut schon gutschreiben, damit die Rechnung stimmt.
        const vorher = ov.mut;
        ov.mut = mutDanach;
        ausgang = gegnerZug(k, schritte);
        ov.mut = vorher;
      }
    } else if (id === 'weg') {
      if (Math.random() < 0.75) {
        schritte.push({ text: `Pip tiptoes away. The ${k.d.kurz} does not follow him.`, start: () => klang.wende() });
        ausgang = 'weg';
      } else {
        schritte.push({ text: `Pip tiptoes away. The ${k.d.kurz} tiptoes after him.` });
        ausgang = gegnerZug(k, schritte);
      }
    }
    sage(schritte, () => (ausgang ? kampfEnde(g, ausgang) : menue()));
  };

  const kampfEnde = (g, ausgang) => {
    const k = ov.kampf;
    if (!k) return;
    k.phase = 'aus';
    ov.uebergang = {
      art: 'raus', t0: ov.uhr, dann: () => {
        ov.kampf = null;
        if (ausgang === 'zahm' && !ov.album.has(k.art)) {
          ov.album.add(k.art);
          schild('New in the album!');
          if (opt.gezaehmt) g.aktion(() => opt.gezaehmt(g, ov.album.size, ALBUM.length, k.art));
        }
        if (ausgang === 'mutlos') zurLeiter(g);
      },
    };
  };

  const kampfKlick = (g, x, y) => {
    const k = ov.kampf;
    if (ov.folge) { tippen(); return; }
    if (k.phase !== 'wahl') return;
    for (let i = 0; i < KNOEPFE.length; i++) {
      const [bx, by, bw, bh] = knopfRechteck(i);
      if (x >= bx && x < bx + bw && y >= by && y < by + bh) { waehle(g, i); return; }
    }
  };

  const knopfUnterMaus = (g) => {
    const { x, y } = g.maus;
    for (let i = 0; i < KNOEPFE.length; i++) {
      const [bx, by, bw, bh] = knopfRechteck(i);
      if (x >= bx && x < bx + bw && y >= by && y < by + bh) return i;
    }
    return -1;
  };

  // ----- Zeichnen -----
  const zeichneStall = (x, g, t) => {
    if (!karteBild) karteBild = maleKarte();
    const [cx, cy] = [Math.round(ov.cam[0]), Math.round(ov.cam[1])];
    R(x, '#000', 0, 0, W, H);
    x.save();
    x.translate(-cx, -cy);
    x.drawImage(karteBild, 0, 0);
    const [fx, fy] = ov.px;
    if (!ov.brot) { const [bx, by] = mitte(...KRIPPE); brotBild(x, bx, by); }
    for (const k of kekseDa) { const [c, r] = k.split(',').map(Number); const [kx, ky] = mitte(c, r); keksBild(x, kx, ky + 2); }
    // Schaufeln: im Dunkeln erst nah am Licht zu sehen, bekannte immer. Die hochschnellende kommt nach Fips.
    const schlag = ov.schaufelSchlag && ov.uhr - ov.schaufelSchlag.t0 < 1 ? ov.schaufelSchlag : null;
    for (const [c, r] of alle('/')) {
      if (schlag && schlag.c === c && schlag.r === r) continue;
      const [sx, sy] = mitte(c, r);
      const d = Math.hypot(sx - fx, sy - fy);
      const a = bekannt.has(schluessel(c, r)) ? 1 : Math.max(0, Math.min(1, (LICHT * 0.85 - d) / (LICHT * 0.35)));
      if (a <= 0) continue;
      x.save(); x.globalAlpha = a; schaufelBild(x, c * ZELLE, r * ZELLE, 0); x.restore();
    }
    // Fips mit Laterne (im Wind zittert er)
    const laeuft = !!ov.ziel || !!ov.geschoben;
    const bildNr = ov.ziel ? 1 + (Math.floor(ov.laufZeit * 8) % 4) : 0;
    const zittern = ov.geschoben || (ov.windPhase === 'stoss' && zeichen(...ov.pos) === '~') ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0;
    zeichneFigur(x, 'fips', ov.richtung, bildNr, fx + zittern, fy + 6);
    const lx = ov.richtung === 'rechts' ? fx + 3 : fx - 7;
    const wackel = laeuft ? Math.round(Math.sin(ov.laufZeit * 16)) : 0;
    ORTE3.handLaterne(x, lx + zittern, fy + wackel - 1);
    // Im tiefen Stroh sieht man von Fips nur den Oberkörper
    const [sc, sr] = [Math.floor(fx / ZELLE), Math.floor((fy + 5) / ZELLE)];
    if (zeichen(sc, sr) === ',') {
      const r2 = zufall(sc * 31 + sr * 7);
      const raschel = laeuft ? Math.round(Math.sin(t * 25)) : 0;
      for (let i = -6; i <= 6; i += 2) {
        const h = 4 + Math.floor(r2() * 3);
        R(x, '#8a6a24', fx + i + raschel, fy + 7 - h, 1, h);
        P(x, '#e8c868', fx + i + raschel, fy + 7 - h);
      }
    }
    if (schlag) {
      const s = ov.uhr - schlag.t0;
      schaufelBild(x, schlag.c * ZELLE, schlag.r * ZELLE, s < 0.12 ? s / 0.12 : s < 0.7 ? 1 : 1 - (s - 0.7) / 0.3);
    }
    // Sterne über dem Kopf, wenn ihn ein Schaufelstiel getroffen hat
    if (ov.betaeubt > ov.uhr) for (let i = 0; i < 3; i++) {
      const a = t * 6 + i * 2.1;
      P(x, '#ffe08a', fx + Math.cos(a) * 6, fy - 14 + Math.sin(a) * 2);
    }
    x.restore();

    // Dunkelheit: Laterne, Mondlicht unter dem Heubodenfenster, Spalt unter der Stalltür, kaltes Licht aus der Ritze
    const flacker = Math.sin(t * 9) * 1.2 + Math.sin(t * 23) * 0.6;
    const [mx, my] = mitte(...START), [tx, ty] = mitte(...TUER), [rx, ry] = mitte(...RITZE);
    const s = (px, py) => [px - cx, py - cy];
    const [lsx, lsy] = s(lx + 2, fy);
    ORTE3.kueche.dunkel(x, [[lsx, lsy, LICHT + flacker, LICHT * 0.9 + flacker], [...s(mx, my - 4), 22, 18], [...s(tx, ty - 6), 10, 6], [...s(rx + 6, ry), 16, 10]], DUNKEL);
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.07; ellipse(x, '#ff9a40', lsx, lsy, Math.round(LICHT * 0.85 + flacker), Math.round(LICHT * 0.75 + flacker));
    x.globalAlpha = 0.07; ellipse(x, '#ffc070', lsx, lsy, Math.round(LICHT * 0.45), Math.round(LICHT * 0.4));
    x.globalAlpha = 0.12 + (ov.windPhase === 'stoss' ? 0.1 : 0); ellipse(x, '#6a8ae8', ...s(rx + 4, ry), 12, 9);
    x.restore();

    // Schnee und kalter Wind im langen Gang: ruhig, beim Pfeifen mehr, beim Stoß ein Sturm
    const wy = RITZE[1] * ZELLE;
    const sturm = ov.windPhase === 'stoss' ? 1 : ov.windPhase === 'warnung' ? 0.35 : 0;
    flocken.forEach((f, n) => {
      if (n > 14 + sturm * 32) return;
      const fxp = f.x - cx, fyp = wy + 2 + f.y * 12 + Math.sin(t * 3 + f.ph) * 2 - cy;
      if (fxp < -4 || fxp > W + 4 || fyp < -4 || fyp > H + 4) return;
      x.save(); x.globalAlpha = 0.35 + sturm * 0.45;
      P(x, '#f0f4ff', fxp, fyp);
      if (sturm > 0.5) { x.globalAlpha = 0.3; R(x, '#c8dcff', fxp - 5, fyp, 5, 1); }
      x.restore();
    });

    // Staub im Laternenlicht
    for (const d of staub) {
      const a = d.a + t * 0.15, rr = d.d * (LICHT - 10);
      const px = lsx + Math.cos(a) * rr, py = lsy + Math.sin(a) * rr * 0.8 + Math.sin(t + d.ph) * 2;
      x.save(); x.globalAlpha = 0.35 + Math.sin(t * 2 + d.ph) * 0.2; P(x, '#ffe8b0', px, py); x.restore();
    }
    // Der Duft von frischem Brot steigt aus der Krippe
    if (!ov.brot) {
      const [bx, by] = s(...mitte(...KRIPPE));
      for (let k = 0; k < 3; k++) {
        const ph = (t * 0.35 + k / 3) % 1;
        x.save(); x.globalAlpha = (1 - ph) * 0.55;
        for (let j = 0; j < 3; j++) P(x, '#f0c070', bx - 3 + k * 3 + Math.round(Math.sin(ph * 9 + k + j * 0.8) * 3), by - 4 - Math.round(ph * 30) - j * 2);
        x.restore();
      }
    }
    // Lebkuchen glitzern ein wenig, auch im Dunkeln
    let n = 0;
    for (const k of kekseDa) {
      const [c, r] = k.split(',').map(Number);
      const [kx, ky] = s(...mitte(c, r));
      if (Math.sin(t * 2.3 + n++ * 1.7) > 0.6) { P(x, '#fff8d0', kx + 2, ky); P(x, '#c8c0a0', kx + 1, ky); P(x, '#c8c0a0', kx + 3, ky); P(x, '#c8c0a0', kx + 2, ky - 1); P(x, '#c8c0a0', kx + 2, ky + 1); }
    }
    // Polkas Augen leuchten im Dunkeln, wenn Fips nah genug ist
    const [pc, pr] = finde('P');
    const [ax, ay] = s((pc + 1) * ZELLE, (pr + 1) * ZELLE);
    if (Math.hypot(ax - lsx, ay - lsy) < 90 && Math.sin(t * 0.8) > -0.85) { P(x, '#ffe8a0', ax - 3, ay - 6); P(x, '#ffe8a0', ax + 1, ay - 6); }
    // Mondlicht durch die Türritzen
    x.save(); x.globalAlpha = 0.5 + Math.sin(t * 1.5) * 0.15;
    for (let i = 2; i < 15; i += 4) R(x, '#9ab0e0', tx - cx - 8 + i, ty - cy - 8, 1, 3);
    x.restore();
    zeichneLeiste(x, t);
  };

  // Oben: Mut, Lebkuchen; rechts Brot und das Album der gezähmten Dinge.
  const zeichneLeiste = (x, t) => {
    x.save(); x.globalAlpha = 0.75; R(x, '#000', 0, 0, W, LEISTE); x.restore();
    // links bleibt Platz für den Menüknopf
    leiste(x, 24, 4, 56, ov.mut / MUT_MAX);
    for (let i = 0; i < Math.min(ov.kekse, 8); i++) keksBild(x, 90 + i * 8, 6);
    if (ov.brot) brotBild(x, W - 60, 7); else { x.save(); x.globalAlpha = 0.3; brotBild(x, W - 60, 7); x.restore(); }
    ALBUM.forEach((art, i) => {
      const ax = W - 50 + i * 10;
      R(x, '#2a2026', ax - 1, 1, 10, 10);
      if (!ov.album.has(art)) { R(x, '#3a3036', ax, 2, 8, 8); return; }
      x.save(); x.imageSmoothingEnabled = false; x.drawImage(gegnerBild(art, 0), ax - 1, 1, 10, 8); x.restore();
      if (Math.sin(t * 2 + i) > 0.9) P(x, '#fff8d0', ax + 6, 2);
    });
  };

  const zeichneKampf = (x, g, t) => {
    const k = ov.kampf;
    if (!kampfGrund) kampfGrund = maleKampfGrund();
    x.drawImage(kampfGrund, 0, 0);
    const seit = ov.uhr - k.t0;
    const rein = k.phase === 'rein' ? 0 : Math.min(1, seit / 0.45);
    // Gegner auf seinem Strohhaufen
    const stoss = Math.max(0, 1 - Math.abs((ov.uhr - k.gegnerStoss) - 0.12) / 0.12);
    const wackelt = ov.uhr - k.gegnerWackel < 0.5;
    const zahm = ov.uhr - k.zahmT;
    let gx = 232 + (1 - rein) * 120 - stoss * 14 + (wackelt ? (Math.floor(t * 30) % 2 ? 2 : -2) : 0);
    const bild = gegnerBild(k.art, Math.floor(t * 2.5) % 2);
    if (!(wackelt && Math.floor(t * 20) % 3 === 0)) {
      x.save();
      if (zahm >= 0 && zahm < 9) x.globalAlpha = Math.max(0, 1 - zahm / 1.2);
      gross(x, bild, gx, 82 + (zahm >= 0 && zahm < 9 ? zahm * 8 : 0));
      x.restore();
    }
    if (zahm >= 0 && zahm < 1.5) for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + zahm * 2, rr = 10 + zahm * 30;
      P(x, '#fff8d0', 232 + Math.cos(a) * rr, 56 + Math.sin(a) * rr * 0.6);
    }
    // Pip von hinten, mit Laterne
    const pstoss = Math.max(0, 1 - Math.abs((ov.uhr - k.pipStoss) - 0.12) / 0.12);
    const pwackelt = ov.uhr - k.pipWackel < 0.5 && ov.uhr > k.pipWackel;
    const pxp = 82 - (1 - rein) * 120 + pstoss * 12 + (pwackelt ? (Math.floor(t * 30) % 2 ? 2 : -2) : 0);
    const f = figur('fips');
    if (!(pwackelt && Math.floor(t * 20) % 3 === 0)) {
      x.save(); x.imageSmoothingEnabled = false;
      const atem = Math.round(Math.sin(t * 2.5));
      x.drawImage(f.hinten, Math.round(pxp - f.ankerX * 2), Math.round(134 - f.ankerY * 2 + atem), f.hinten.width * 2, f.hinten.height * 2 - atem);
      x.restore();
      ORTE3.handLaterne(x, pxp + 14, 110);
    }
    // Wirkung von Pips Zug beim Gegner
    if (k.effekt) {
      const e = ov.uhr - k.effekt.t0;
      if (e > 1) k.effekt = null;
      else if (k.effekt.id === 'leuchten') {
        x.save(); x.globalAlpha = Math.max(0, 0.8 - e); ellipse(x, '#fff8d0', 232, 60, Math.round(10 + e * 50), Math.round(8 + e * 34)); x.restore();
        for (let i = 0; i < 10; i++) { const a = i * 0.63; linie(x, '#ffe08a', 232 + Math.cos(a) * (8 + e * 30), 60 + Math.sin(a) * (6 + e * 20), 232 + Math.cos(a) * (14 + e * 40), 60 + Math.sin(a) * (10 + e * 28)); }
      } else if (k.effekt.id === 'schleife') {
        const g2 = Math.min(1, e * 3);
        const bx = 232, by = 58;
        ellipse(x, '#c8323c', bx - Math.round(7 * g2), by, Math.round(6 * g2), Math.round(4 * g2));
        ellipse(x, '#c8323c', bx + Math.round(7 * g2), by, Math.round(6 * g2), Math.round(4 * g2));
        R(x, '#8e1f2b', bx - 2, by - 2, 4, 4);
        linie(x, '#c8323c', bx - 1, by + 2, bx - 5, by + Math.round(10 * g2)); linie(x, '#c8323c', bx + 1, by + 2, bx + 5, by + Math.round(10 * g2));
      } else if (k.effekt.id === 'falten') {
        const w = Math.round(30 * (1 - Math.min(1, e * 1.5))) + 4;
        x.save(); x.globalAlpha = 0.85;
        R(x, '#f4efe6', 232 - w, 44, 1, 30); R(x, '#f4efe6', 232 + w, 44, 1, 30);
        R(x, '#f4efe6', 232 - w, 44, w * 2, 1); R(x, '#f4efe6', 232 - w, 73, w * 2, 1);
        x.restore();
      } else if (k.effekt.id === 'kitzeln') {
        for (let i = 0; i < 3; i++) {
          const fx = 222 + i * 10 + Math.sin(e * 20 + i) * 4, fy = 48 + i * 8 + Math.cos(e * 16 + i * 2) * 3;
          linie(x, '#f4efe6', fx, fy, fx + 5, fy - 4); P(x, '#c8c0b0', fx + 2, fy - 3); P(x, '#c8c0b0', fx + 3, fy - 1);
        }
      }
    }
    // Treffer bei Pip: Sternchen
    if (pwackelt) for (let i = 0; i < 4; i++) { const a = t * 8 + i * 1.6; P(x, '#ffe08a', 96 + Math.cos(a) * 10, 92 + Math.sin(a) * 4); }
    // Anzeigen: oben links das Ding, rechts Pip
    k.anzeige += (k.lp - k.anzeige) * 0.12;
    k.mutAnzeige += (ov.mut - k.mutAnzeige) * 0.12;
    if (rein > 0) {
      kasten(x, 24, 8, 122, 28);
      leiste(x, 56, 26, 84, k.anzeige / k.d.lp);
      kasten(x, 184, 98, 128, 34);
      leiste(x, 222, 116, 84, k.mutAnzeige / MUT_MAX);
      for (let i = 0; i < Math.min(ov.kekse, 8); i++) keksBild(x, 226 + i * 8, 126);
    }
    // Textkasten unten
    kasten(x, 0, 137, W, H - 137);
    if (k.phase === 'wahl') {
      const ueber = knopfUnterMaus(g);
      KNOEPFE.forEach((id, i) => {
        const [bx, by, bw, bh] = knopfRechteck(i);
        const an = i === ueber || (ueber < 0 && i === k.wahl);
        R(x, an ? '#8a2a2a' : '#3a2a2e', bx, by, bw, bh);
        if (an) R(x, '#c84848', bx, by, bw, 1);
      });
    }
  };

  // Fips' eigener kleiner Kampfauftritt: Blitze und Balken, dann der Kampf.
  const zeichneUebergang = (x) => {
    const u = ov.uebergang;
    const e = ov.uhr - u.t0;
    if (u.art === 'rein') {
      if (e < 0.45 && Math.floor(e * 14) % 2 === 0) { x.save(); x.globalAlpha = 0.7; R(x, '#fff8e8', 0, 0, W, H); x.restore(); }
      if (e >= 0.45) {
        const a = Math.min(1, (e - 0.45) / 0.45);
        const n = 8;
        for (let i = 0; i < n; i++) {
          const y0 = (i * H) / n;
          R(x, '#000', i % 2 ? W - W * a : 0, y0, W * a, H / n + 1);
        }
      }
    } else {
      const a = u.art === 'flucht' ? Math.min(1, e / 0.5) : 1 - Math.abs(e - 0.3) / 0.3;
      x.save(); x.globalAlpha = Math.max(0, Math.min(1, a)); R(x, '#000', 0, 0, W, H); x.restore();
    }
  };
  const UEBERGANG = { rein: 0.95, raus: 0.6, flucht: 0.9 };
  const UEBERGANG_MITTE = { rein: 0.95, raus: 0.3, flucht: 0.6 };

  const textKasten = (t, links, breite, zeichenProZeile) => {
    const f = ov.folge;
    const text = f.schritte[f.i].text.slice(0, getippt());
    umbruch(text, zeichenProZeile).slice(0, 3).forEach((z, i) => t.push({ text: z, x: links, y: 150 + i * 11, groesse: 6.5, farbe: '#f4efe6', ausrichtung: 'left', fett: false, rand: false }));
    if (getippt() >= f.schritte[f.i].text.length && Math.floor(ov.uhr * 3) % 2 === 0) t.push({ text: '▾', x: W - 10, y: H - 4, groesse: 6, farbe: '#ffe08a', rand: false });
  };

  Object.assign(ov, {
    zeichne(x, g, t) {
      const u = ov.uebergang;
      const imKampf = ov.kampf && (!u || (u.art === 'rein' && ov.uhr - u.t0 >= UEBERGANG.rein) || (u.art === 'raus' && ov.uhr - u.t0 < UEBERGANG_MITTE.raus) || u.art === 'flucht');
      if (imKampf && ov.kampf.phase !== 'rein') zeichneKampf(x, g, t);
      else {
        zeichneStall(x, g, t);
        if (ov.folge && !ov.kampf) kasten(x, 0, 137, W, H - 137);
      }
      if (u) zeichneUebergang(x);
    },
    texte(g) {
      const t = [];
      const u = ov.uebergang;
      if (u && u.art === 'rein') return t;
      const k = ov.kampf;
      if (k && k.phase !== 'rein' && !(u && u.art === 'raus' && ov.uhr - u.t0 >= UEBERGANG_MITTE.raus)) {
        t.push({ text: k.d.name, x: 30, y: 20, groesse: 6.5, farbe: '#f4efe6', ausrichtung: 'left', rand: false });
        t.push({ text: 'Wild', x: 30, y: 31, groesse: 5, farbe: '#e8c070', ausrichtung: 'left', fett: false, rand: false });
        t.push({ text: 'Pip', x: 190, y: 110, groesse: 6.5, farbe: '#f4efe6', ausrichtung: 'left', rand: false });
        t.push({ text: 'Courage', x: 190, y: 121, groesse: 5, farbe: '#e8c070', ausrichtung: 'left', fett: false, rand: false });
        if (k.phase === 'wahl') {
          t.push({ text: 'What will Pip do?', x: 8, y: 152, groesse: 6.5, farbe: '#f4efe6', ausrichtung: 'left', rand: false });
          t.push({ text: 'Every thing has a weak spot.', x: 8, y: 165, groesse: 5, farbe: '#a89880', ausrichtung: 'left', fett: false, rand: false });
          KNOEPFE.forEach((id, i) => {
            const [bx, by] = knopfRechteck(i);
            const name = ZUEGE[id] ? ZUEGE[id].name : id === 'keks' ? `Cookie (${ov.kekse})` : 'Tiptoe away';
            t.push({ text: name, x: bx + 6, y: by + 8.5, groesse: 6, farbe: '#f4efe6', ausrichtung: 'left', rand: false });
          });
        } else if (ov.folge) textKasten(t, 8, 300, 62);
        return t;
      }
      if (ov.folge) { textKasten(t, 8, 300, 62); return t; }
      if (!ov.bewegt) t.push({ text: 'Arrow keys or tap: guide Pip through the stable. Watch out for the deep straw.', x: W / 2, y: 24, groesse: 6, farbe: '#e8dcc0' });
      for (const s of ov.schilder) {
        const a = ov.uhr - s.t0;
        t.push({ text: s.text, x: s.x - ov.cam[0], y: s.y - ov.cam[1] - a * 10, groesse: 6, farbe: s.farbe, alpha: Math.min(1, (1.4 - a) * 2) });
      }
      t.push({ text: 'Esc or tap the ladder: climb back out', x: 6, y: H - 4, groesse: 5, farbe: '#a89880', ausrichtung: 'left', fett: false });
      return t;
    },
    hover() { return null; },
    klick(g, x, y) {
      if (ov.fertig || y >= H || ov.uebergang) return;
      if (ov.kampf) { kampfKlick(g, x, y); return; }
      if (ov.folge) { tippen(); return; }
      if (ov.geschoben || ov.betaeubt > ov.uhr) return;
      const wx = x + ov.cam[0], wy = y + ov.cam[1];
      const ziel = [Math.floor(wx / ZELLE), Math.floor(wy / ZELLE)];
      const von = ov.ziel || ov.pos;
      // Auf der Leiter noch einmal auf die Leiter: wieder hinausklettern (wie Esc, auch für Touch).
      if (!ov.ziel && ziel[0] === START[0] && ziel[1] === START[1] && von[0] === START[0] && von[1] === START[1]) { g.overlay = null; return; }
      if (ziel[0] === von[0] && ziel[1] === von[1]) return;
      // Ein Schild: hinlaufen und lesen.
      if (zeichen(...ziel) === 'i') {
        const k = schluessel(...ziel);
        if (Math.abs(ziel[0] - von[0]) + Math.abs(ziel[1] - von[1]) === 1 && !ov.ziel) { leseSchild(k); return; }
        const stellen = nachbarn(...ziel).map(([dc, dr]) => [ziel[0] + dc, ziel[1] + dr]);
        const wege = stellen.map((s) => weg(von, s, bekannt)).filter(Boolean).sort((a, b) => a.length - b.length);
        if (wege.length) { ov.pfad = wege[0]; ov.lesen = k; ov.bewegt = true; }
        return;
      }
      ov.lesen = null;
      if (frei(...ziel)) {
        const p = weg(von, ziel, bekannt);
        if (p && p.length) { ov.pfad = p; ov.bewegt = true; }
        return;
      }
      // Auf eine Wand getippt: einen Schritt in diese Richtung.
      const [mx, my] = ov.px;
      const dx = wx - mx, dy = wy - my;
      const [dc, dr] = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
      if (frei(von[0] + dc, von[1] + dr)) { ov.pfad = [[von[0] + dc, von[1] + dr]]; ov.bewegt = true; }
      if (dc) ov.richtung = dc > 0 ? 'rechts' : 'links';
    },
    taste(g, key, unten) {
      const d = RICHTUNG[key];
      const ok = OK_TASTEN.includes(key);
      if (!d && !ok) return false;
      if (!unten) { if (d && ov.halten === d) ov.halten = null; return true; }
      if (ov.uebergang) return true;
      const k = ov.kampf;
      if (ov.folge) { if (ok) tippen(); return true; }
      if (k) {
        if (k.phase !== 'wahl') return true;
        if (ok) { waehle(g, k.wahl); return true; }
        const sp = k.wahl % 2, ze = Math.floor(k.wahl / 2);
        const nsp = Math.max(0, Math.min(1, sp + d[0])), nze = Math.max(0, Math.min(2, ze + d[1]));
        if (nsp !== sp || nze !== ze) { k.wahl = nze * 2 + nsp; klang.wende(); }
        return true;
      }
      if (!d) return true;
      ov.halten = d; ov.pfad = []; ov.lesen = null;
      // Ein kurzer Tastendruck ist ein Schritt, auch wenn die Taste vor dem nächsten Bild schon los ist.
      if (!ov.ziel && !ov.fertig && !g.beschaeftigt && !ov.geschoben && ov.betaeubt <= ov.uhr) schritt(...d);
      return true;
    },
    takt(g, dt) {
      if (ov.fertig || g.overlay !== ov) return;
      ov.uhr += dt;
      ov.schilder = ov.schilder.filter((s) => ov.uhr - s.t0 < 1.4);
      const cz = camZiel();
      ov.cam = [ov.cam[0] + (cz[0] - ov.cam[0]) * Math.min(1, dt * 8), ov.cam[1] + (cz[1] - ov.cam[1]) * Math.min(1, dt * 8)];
      const u = ov.uebergang;
      if (u) {
        if (!u.fertigMitte && ov.uhr - u.t0 >= UEBERGANG_MITTE[u.art]) { u.fertigMitte = true; u.dann(); }
        if (ov.uhr - u.t0 >= UEBERGANG[u.art]) ov.uebergang = null;
        return;
      }
      if (ov.folge) {
        ov.folge.zeit += dt;
        // Im Kampf geht der Text nach einer Weile von selbst weiter, Schilder warten auf einen Klick.
        const n = ov.folge.schritte[ov.folge.i].text.length;
        if (ov.kampf && ov.folge.zeit > n / 55 + 2.4) weiter();
        return;
      }
      if (ov.kampf) return;
      if (g.blase || g.auswahl || g.beschaeftigt) return;
      windTakt(g, dt);
      if (ov.uebergang) return;
      // Vom Wind geschoben: schnell, ohne Steuerung
      if (ov.geschoben) {
        if (!ov.geschoben.length) { ov.geschoben = null; ov.windErwischt = true; angekommen(g, true); return; }
        const [zx, zy] = mitte(...ov.geschoben[0]);
        const dx = zx - ov.px[0], d = Math.abs(dx), s = 14 * ZELLE * dt;
        if (d <= s) { ov.px = [zx, zy]; ov.pos = ov.geschoben.shift(); sehen(); } else ov.px = [ov.px[0] + Math.sign(dx) * s, zy];
        return;
      }
      if (ov.betaeubt > ov.uhr) return;
      if (!ov.ziel) {
        if (ov.halten) schritt(...ov.halten);
        else if (ov.pfad.length) {
          const [c, r] = ov.pfad.shift();
          if (!schritt(c - ov.pos[0], r - ov.pos[1])) ov.pfad = [];
        }
      }
      if (!ov.ziel) return;
      const [zx, zy] = mitte(...ov.ziel);
      const dx = zx - ov.px[0], dy = zy - ov.px[1], d = Math.hypot(dx, dy);
      const s = TEMPO * ZELLE * dt;
      ov.laufZeit += dt;
      if (d <= s) {
        ov.px = [zx, zy];
        ov.pos = ov.ziel;
        ov.ziel = null;
        angekommen(g);
      } else ov.px = [ov.px[0] + (dx / d) * s, ov.px[1] + (dy / d) * s];
    },
    // Für Tests (wichtler.minispielLoesen): Brot und Riegel sofort.
    loesen(g) {
      ov.brot = true;
      ov.pos = [...VOR_TUER];
      ov.px = mitte(...ov.pos);
      ende(g);
    },
    // Für Tests: Fips auf ein Feld stellen und dort ankommen lassen (ohne Begegnungen und Schaufeln).
    springe(g, c, r) {
      ov.ziel = null; ov.pfad = []; ov.geschoben = null;
      ov.pos = [c, r];
      ov.px = mitte(c, r);
      ov.cam = camZiel();
      angekommen(g, true);
    },
    // Für Tests: Fips läuft zu einem Feld, wie nach einem Klick (Begegnungen, Wind und Schaufeln wirken).
    laufe(g, c, r) {
      const p = weg(ov.ziel || ov.pos, [c, r], bekannt);
      if (p) { ov.pfad = p; ov.bewegt = true; }
      return !!p;
    },
    // Für Tests: eine Begegnung sofort beginnen.
    begegne(g, art = 'schnuersenkel') { starteKampf(g, art); },
    waehle(g, i) { waehle(g, i); },
    weiter() { tippen(); },
    // Wo Fips' Sprechblase hin soll (Bildschirm)
    rufPos() {
      if (ov.kampf) return [90, 84];
      return [ov.px[0] - ov.cam[0], ov.px[1] - ov.cam[1] - 16];
    },
  });
  return ov;
}

export const LABYRINTH = { START, KRIPPE, TUER, VOR_TUER, ZELLE, GEGNER, ALBUM };
