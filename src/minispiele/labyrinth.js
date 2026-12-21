// Kapitel 3 · Pip im Stall. Die Kapitelaktionen bleiben beim Aufrufer.
// Klicks wählen den markierten Weg. Bekanntes Gelände lässt sich in einem Zug
// durchqueren, in der Dunkelheit tastet sich Pip von Lichtkreis zu Lichtkreis.
import { W, H, R, P, ellipse, zufall, linie, leinwand } from '../engine/pixel.js';
import { zeichneFigur } from '../art/orte.js';
import { klang } from '../engine/klang.js';

const ZELLE = 16,
  OY = 2,
  LEISTE = 163;
const KARTE = [
  '#######################################',
  '#SH...H...H.........H.......H.........#',
  '#.H.H.H.H.HHH.H.HHH.H.H.HHH.H.H.HHH.HH#',
  '#...H...H...H.....H.H.H...H.H.....H...#',
  '#.H.H.H.HHH.H.HHH.H.HHH.H.H.HHH.H.H.H.#',
  '#...H.........H.....H.....H.H.....H.H.#',
  '#HHHHHHHH.HPPHH.HHH.H.H.H.H.H.HHH.H.H.#',
  '#.......H..PP...H.....H...H...H.H.H...#',
  '#HH.H.H.H.HHH.HHHHHHHHHHHHHHHHH.H.HHH.#',
  '#R..H.....H......H..........H...H...H.#',
  '#HH.HHHHHHH.HHHHH.T.HHH.HHH.H.H.HHH.H.#',
  '#.H.H.........H...H...H.H...H.H.......#',
  '#.H.H.HHH.H.H.H.HHH.HHH.HHHHH.H.H.HHH.#',
  '#.....H.........H...H...H.....H...H...#',
  '#.HHH.H.HHHHH.H.H.H.H.HHH.HHHHH.HHH.HH#',
  '#.H.....H...H.H.H.H.H.H.........H.....#',
  '#.HHHHH.H.H.H.H.H.H.H.H.H.H.HHH.HHH.H.#',
  '#.......H.......H...H.................#',
  '#######################################',
];
const BREITE = KARTE[0].length * ZELLE,
  HOEHE = KARTE.length * ZELLE + OY;
const PLAN_X = (W - BREITE / 2) / 2,
  PLAN_Y = (LEISTE - HOEHE / 2) / 2;
const zeichen = (c, r) => KARTE[r]?.[c] || '#';
const frei = (c, r) => '.SR'.includes(zeichen(c, r));
const mitte = (c, r) => [c * ZELLE + 8, OY + r * ZELLE + 8];
const feld = (x, y) => [Math.floor(x / ZELLE), Math.floor((y - OY) / ZELLE)];
const gleich = (a, b) => a[0] === b[0] && a[1] === b[1];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const START = [1, 1],
  KRIPPE = [1, 9],
  TUER = [18, 10],
  RIEGEL = [18, 9];
const RICHTUNG = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] };
const TASTEN = { w: 'arrowup', s: 'arrowdown', a: 'arrowleft', d: 'arrowright' };
const FARBEN = ['#ffc335', '#f64958', '#57e4a5', '#cc80ff', '#51bcff'];
const NACHT = '#0c1026',
  GOLD = '#ffe091';
const FENSTER = [54, 152, 270, 358, 456, 565];

// Mit einer Breitensuche sowohl die Laufwege als auch den nächsten Tipp
// bestimmen. Die Maus kann nur Gänge benutzen, genau wie Pip.
function wege(von, erlaubt = () => true) {
  const netz = new Map([[String(von), []]]);
  const offen = [von];
  for (const p of offen) {
    const pfad = netz.get(String(p));
    for (const [dc, dr] of Object.values(RICHTUNG)) {
      const q = [p[0] + dc, p[1] + dr];
      if (!frei(...q) || netz.has(String(q)) || !erlaubt(q)) continue;
      netz.set(String(q), [...pfad, q]);
      offen.push(q);
    }
  }
  return netz;
}

function schein(x, X, Y, radius, farbe) {
  const g = x.createRadialGradient(X, Y, 0, X, Y, radius);
  g.addColorStop(0, farbe);
  g.addColorStop(1, farbe.slice(0, 7) + '00');
  x.fillStyle = g;
  x.fillRect(X - radius, Y - radius, radius * 2, radius * 2);
}

function stern(x, X, Y, f, n = 2) {
  R(x, f, X - n, Y, n * 2 + 1, 1);
  R(x, f, X, Y - n, 1, n * 2 + 1);
  P(x, '#fffcea', X, Y);
}

function kiste(x, X, Y) {
  R(x, '#301c29', X, Y, 16, 16);
  R(x, '#a35b36', X + 1, Y, 14, 14);
  for (let j = 0; j < 3; j++) {
    R(x, '#6d352b', X + 2 + j * 4, Y + 2, 4, 10);
    R(x, '#87402a', X + 2 + j * 4, Y + 2, 3, 10);
  }
  for (const i of [0, 1, 2]) linie(x, ['#49232b', '#bd703b', '#eca853'][i], X + 2, Y + 12 - i, X + 12, Y + 2 - i);
  for (const i of [0, 12]) {
    R(x, '#79392a', X + 1, Y + i, 14, 3);
    R(x, '#c87b43', X + 1, Y + i, 14, 2);
    R(x, '#fbae61', X + 1, Y + i, 14, 1);
    for (const j of [2, 13]) P(x, '#46212a', X + j, Y + i + 1);
  }
}

function heu(x, X, Y, rnd) {
  R(x, '#4d2630', X, Y + 1, 16, 15);
  R(x, '#b86931', X, Y + 2, 16, 11);
  R(x, '#da8a38', X, Y + 1, 16, 6);
  R(x, '#fac364', X + 1, Y, 14, 5);
  for (let i = 0; i < 36; i++) {
    const u = Math.floor(rnd() * 14),
      v = Math.floor(rnd() * 14);
    R(x, v < 5 ? (i % 2 ? '#ffe393' : '#dc8f38') : i % 2 ? '#8a4224' : '#efaa42', X + u, Y + v, 1 + rnd() * 2, 1);
  }
  for (const j of [3, 11]) {
    R(x, '#6c3226', X + j, Y, 2, 15);
    R(x, '#a95231', X + j, Y, 1, 13);
    R(x, '#f69042', X + j, Y, 1, 4);
  }
  R(x, '#6b3328', X + 1, Y + 14, 14, 1);
}

// Zwei gleich aufgebaute Fassungen des Stalls. Die blauen Wände behalten
// nachts eine helle Kante, damit man freie Gänge von Heu unterscheiden kann.
function stall(nacht) {
  const { c, x } = leinwand(BREITE, HOEHE),
    rnd = zufall(211);
  R(x, NACHT, 0, 0, BREITE, HOEHE);
  for (let r = 1; r < KARTE.length - 1; r++)
    for (let s = 1; s < KARTE[0].length - 1; s++) {
      const X = s * 16,
        Y = r * 16 + OY;
      for (let j = 0; j < 16; j += 4) {
        R(x, nacht ? '#11142d' : '#55272a', X, Y + j, 16, 4);
        R(x, nacht ? (rnd() < 0.5 ? '#1d2240' : '#1a1f3a') : rnd() < 0.5 ? '#935037' : '#81422f', X, Y + j + 1, 16, 3);
        R(x, nacht ? '#282b48' : '#ac6437', X + rnd() * 10, Y + j + 1, 3 + rnd() * 3, 1);
      }
      for (let i = 0; i < 5; i++) {
        const a = X + 1 + rnd() * 12,
          b = Y + 2 + rnd() * 12;
        linie(x, nacht ? '#3d3951' : '#e8a94b', a, b, a + 2, b + (i % 3) - 1);
      }
      if (!frei(s, r - 1)) R(x, '#09051b77', X, Y, 16, 4);
      if (!frei(s - 1, r)) R(x, '#09051b44', X, Y, 3, 16);
    }
  for (let r = 1; r < KARTE.length - 1; r++)
    for (let s = 1; s < KARTE[0].length - 1; s++) {
      const X = s * 16,
        Y = r * 16 + OY - 2;
      if (zeichen(s, r) !== 'H') continue;
      if ((s * 3 + r * 5) % 7 < 2) kiste(x, X, Y);
      else heu(x, X, Y, rnd);
      if (nacht) {
        // In der Nacht sind Seile, Stroh und Kisten unterschiedlich blau.
        const kasten = (s * 3 + r * 5) % 7 < 2;
        R(x, kasten ? '#071943aa' : '#111840aa', X, Y, 16, 16);
        R(x, '#14205563', X, Y, 16, 15);
        R(x, '#7283b8', X + 1, Y, 14, 1);
        R(x, '#10112b', X, Y + 14, 16, 2);
        if (!kasten) {
          R(x, '#7483ae', X + 1, Y + 4, 14, 1);
          for (const j of [3, 11]) {
            R(x, '#171632', X + j, Y, 2, 14);
            R(x, '#4e5182', X + j, Y, 1, 13);
            R(x, '#9095be', X + j, Y, 1, 4);
          }
        } else {
          for (const j of [1, 12]) R(x, '#455381', X + 1, Y + j, 14, 1);
          linie(x, '#566595', X + 2, Y + 11, X + 12, Y + 1);
        }
        if (frei(s - 1, r)) R(x, '#7677a1', X, Y + 1, 1, 6);
      }
    }
  // Festlich geschmückte Pfosten an den langen Gängen.
  for (const [s, r] of [
    [4, 3],
    [8, 4],
    [12, 2],
    [16, 4],
    [20, 2],
    [24, 4],
    [28, 3],
    [32, 2],
    [36, 5],
    [2, 6],
    [7, 6],
    [4, 9],
    [12, 10],
    [16, 8],
    [22, 8],
    [26, 8],
    [30, 8],
    [34, 10],
    [2, 12],
    [6, 13],
    [10, 12],
    [14, 11],
    [18, 12],
    [22, 13],
    [26, 12],
    [30, 14],
    [34, 14],
    [4, 16],
    [8, 15],
    [12, 16],
    [16, 15],
    [20, 16],
    [24, 14],
    [28, 16],
    [32, 16],
    [36, 16],
  ]) {
    if (zeichen(s, r) !== 'H') continue;
    const [u, v] = mitte(s, r);
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        linie(x, '#102137', u + d * j * 2, v - 2 - j, u + d * (j * 2 + 2), v + 2 - j);
        linie(x, '#27847b', u + d * j * 2, v - 3 - j, u + d * (j * 2 + 2), v - j);
      }
      R(x, '#a32a44', u + d, v - 5, d * 3, 4);
      R(x, '#fa5c4c', u + d, v - 5, d * 3, 1);
    }
    R(x, '#cf3443', u - 1, v - 4, 3, 7);
    R(x, '#ffb34e', u - 1, v - 4, 3, 2);
  }
  // Leitersprossen, Futterkrippe und Polkas Box.
  for (const X of [18, 29]) R(x, nacht ? '#907479' : '#ae623a', X, 8, 2, 24);
  for (let i = 0; i < 5; i++) R(x, nacht ? '#a69998' : '#f6b46d', 18, 10 + i * 5, 13, 2);
  R(x, '#241625', 16, 151, 16, 10);
  R(x, '#a95930', 16, 153, 16, 5);
  R(x, GOLD, 16, 153, 16, 1);
  for (let i = 18; i <= 30; i += 6) R(x, '#65322f', i, 154, 2, 6);
  R(x, nacht ? '#2a2440' : '#ad612f', 176, 97, 32, 31);
  for (let i = 0; i < 60; i++) R(x, nacht ? '#66495b' : '#f9b951', 177 + rnd() * 27, 100 + rnd() * 25, 3, 1);
  for (const Y of [96, 120, 125]) {
    R(x, '#2c1f32', 176, Y, 32, 4);
    R(x, '#97604b', 176, Y, 32, 2);
    R(x, '#e1a775', 176, Y, 32, 1);
  }
  for (const X of [176, 204]) {
    R(x, '#603849', X, 95, 4, 34);
    R(x, '#e9ad72', X, 95, 4, 2);
    R(x, '#bb7252', X, 116, 4, 11);
  }
  return c;
}

function rahmen() {
  const { c, x } = leinwand(BREITE, HOEHE),
    rnd = zufall(577);
  for (const X of [0, BREITE - 16]) {
    R(x, '#161329', X, 0, 16, HOEHE);
    for (let i = 0; i < 16; i += 4) {
      R(x, '#36263d', X + i, 0, 3, HOEHE);
      for (let j = 0; j < 20; j++) R(x, '#573347', X + i, rnd() * HOEHE, 1, 3 + rnd() * 6);
    }
    for (let j = 16; j < HOEHE; j += 32) {
      R(x, NACHT, X, j, 16, 5);
      R(x, '#714559', X, j, 16, 2);
      for (const u of [2, 12]) P(x, '#c38c67', X + u, j + 1);
    }
  }
  for (let i = 0; i < BREITE; i += 5) {
    R(x, '#271831', i, 0, 5, 16);
    R(x, '#542c3c', i, 0, 4, 14);
  }
  R(x, '#965342', 0, 13, BREITE, 2);
  R(x, '#2b1d32', 0, 15, BREITE, 2);
  for (const X of FENSTER) {
    R(x, NACHT, X - 10, 0, 20, 16);
    R(x, '#3886ba', X - 8, 0, 16, 13);
    R(x, '#68bdde', X - 8, 6, 16, 7);
    for (let i = 0; i < 16; i++) R(x, '#e0ffff', X - 8 + i, 11 - rnd() * 2, 1, 3);
    R(x, '#302438', X - 1, 0, 2, 13);
    R(x, '#302438', X - 8, 5, 16, 1);
    R(x, '#b3ecff', X - 10, 13, 20, 1);
    x.save();
    x.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 49; j++) {
      x.globalAlpha = 0.22 * (1 - j / 49);
      for (const dx of [-8, 1]) R(x, '#51bcff', X + dx + j * 0.49, 14 + j, 7 + j * 0.14, 1);
    }
    schein(x, X, 10, 35, '#399fff59');
    x.restore();
  }
  // Tannengirlande mit Beeren und Lichtern.
  for (let i = 0; i < BREITE; i++) {
    const y = Math.round(2 + 5 * Math.sin((Math.PI * (i + 4)) / 40) ** 2);
    R(x, '#091729', i, y - 2, 1, 6);
    R(x, '#185053', i, y - 2, 1, 3 + rnd() * 2);
    if (i % 3 === 0) linie(x, '#378278', i, y - 2, i + 2, y - 1);
    if (i % 10 === 0) {
      schein(x, i, y + 3, 8, '#ff912a88');
      R(x, i % 20 ? '#ff643a' : '#ffc04f', i - 1, y + 2, 3, 3);
      P(x, '#fffada', i, y + 3);
    }
    if (i % 40 === 36) {
      R(x, '#b12d42', i - 3, y - 1, 7, 3);
      R(x, '#fa4e4e', i - 1, y, 3, 4);
      P(x, GOLD, i, y);
    }
  }
  for (const u of [7, BREITE - 8])
    for (const v of [56, 120, 184, 248]) {
      R(x, '#8e5142', u - 2, v - 8, 5, 15);
      R(x, '#e58c40', u - 3, v - 4, 7, 9);
      R(x, '#ffeaba', u - 2, v - 3, 5, 7);
      R(x, '#4d2335', u - 4, v - 5, 9, 2);
      R(x, '#4d2335', u - 4, v + 4, 9, 2);
      schein(x, u, v, 28, '#fd772576');
      schein(x, u, v, 12, '#ffb13b8a');
    }
  // Längsbalken, Lichtinseln und farbige Wimpel unterscheiden die Stallflügel.
  for (const [von, bis, reihe, farbe] of [
    [1, 8, 6, '#e35442'],
    [14, 30, 8, '#45bfaf'],
    [4, 10, 10, '#d87948'],
    [26, 30, 14, '#9283f4'],
    [0, 38, 18, '#ca495c'],
  ]) {
    const links = von * ZELLE,
      rechts = (bis + 1) * ZELLE,
      y = reihe * ZELLE + OY;
    R(x, '#20152a', links, y, rechts - links, 14);
    for (let u = links; u < rechts; u += 8) {
      R(x, '#523142', u, y + 1, 7, 11);
      R(x, '#764458', u, y + 1, 1, 11);
    }
    R(x, '#975947', links, y + 11, rechts - links, 2);
    R(x, '#3b8a75', links, y + 2, rechts - links, 1);
    for (let u = links + 8; u < rechts; u += 16) {
      if ((u - links - 8) % 64 === 0) {
        schein(x, u, y + 7, 31, farbe + '66');
        R(x, '#321b32', u - 4, y + 2, 9, 10);
        R(x, '#ffae48', u - 2, y + 3, 5, 7);
        R(x, '#fff4ac', u - 1, y + 4, 3, 5);
        schein(x, u, y + 6, 19, '#ff9b3688');
      } else {
        for (let j = 0; j <= 4; j++) R(x, farbe, u - 4 + j, y + 3 + j, 9 - 2 * j, 1);
        P(x, GOLD, u, y + 5);
      }
    }
  }
  return c;
}

function polka(x, t, wach) {
  const X = 192,
    Y = 109 + Math.round(Math.sin(t * 2));
  ellipse(x, '#311829', 192, 116, 11, 6);
  ellipse(x, '#a04f38', 192, 115, 10, 5);
  for (const d of [-1, 1]) {
    const u = X + 4 * d;
    linie(x, '#cf8853', u, Y - 3, u + 6 * d, Y - 10);
    linie(x, '#ffe1a3', u, Y - 4, u + 6 * d, Y - 11);
    for (const j of [3, 6]) R(x, '#ffe1a3', u + j * d, Y - 9 - j, 1, 5);
    R(x, '#ffe1a3', u + 6 * d, Y - 11, 4 * d, 1);
    ellipse(x, '#9b4c3b', u + 3 * d, Y - 3, 3, 2);
    R(x, '#ffb48c', u + 2 * d, Y - 4, 3 * d, 1);
  }
  R(x, '#cc3040', 185, 116, 14, 3);
  R(x, GOLD, 191, 117, 3, 3);
  ellipse(x, '#542333', X, Y, 7, 7);
  ellipse(x, '#c67341', X, Y - 1, 6, 6);
  ellipse(x, '#f9be7e', X, Y + 3, 5, 3);
  ellipse(x, '#361929', X, Y + 2, 2, 1);
  P(x, '#fff0bf', X - 1, Y + 1);
  for (const d of [-1, 1]) {
    R(x, '#230f23', X + 3 * d - 1, Y - 1, 3, 1);
    if (wach && Math.cos(t * 2) < 0.92) {
      R(x, '#230f23', X + 3 * d - 1, Y - 3, 2, 3);
      P(x, '#fff4c0', X + 3 * d, Y - 3);
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = (t * 0.52 + i * 0.1) % 1;
    x.globalAlpha = (1 - a) * 0.45;
    ellipse(x, '#bde7ff', X + 3 + a * 9, Y + 3 - 9 * a, 1 + Math.floor(a * 3), 1 + Math.floor(a * 2));
  }
  x.globalAlpha = 1;
}

function brotBild(x, X, Y) {
  ellipse(x, '#743124', X, Y, 6, 4);
  ellipse(x, '#e37b2b', X, Y - 1, 6, 3);
  ellipse(x, '#ffcf65', X, Y - 2, 5, 2);
  for (const i of [-3, 0, 3]) linie(x, '#aa4a28', X + i, Y - 3, X + i + 1, Y - 1);
  R(x, '#fff1a7', X - 3, Y - 4, 5, 1);
}

function kugelBild(x, X, Y, f, t, n) {
  Y += Math.round(Math.sin(t * 3 + n));
  schein(x, X, Y, 13, f + '77');
  R(x, GOLD, X - 1, Y - 6, 3, 2);
  ellipse(x, '#391938', X, Y, 4, 4);
  ellipse(x, f, X, Y - 1, 4, 3);
  R(x, '#fff7bd', X - 3, Y, 7, 1);
  R(x, '#fff', X - 2, Y - 3, 2, 2);
  P(x, f, X, Y + 3);
  if (Math.cos(t * 3 + n * 5) > 0.8) stern(x, X + 3, Y - 4, '#fff7bd');
}

function mausBild(x, m, t) {
  const [X, Y] = m.px.map(Math.round);
  const d = m.links ? -1 : 1,
    lauf = m.pfad.length > 0;
  const h = Y + 1 + (lauf ? Math.round(Math.sin(26 * t)) : 0);
  ellipse(x, '#0e0b24aa', X, Y + 5, 6, 2);
  linie(x, '#eb899b', X - 2 * d, h + 3, X - 7 * d, h + 1);
  P(x, '#ffbec3', X - 8 * d, h + Math.sin(8 * t));
  ellipse(x, '#6d5875', X, h + 2, 4, 3);
  ellipse(x, '#baa5b6', X + d, h + 1, 4, 2);
  ellipse(x, '#e9b3a5', X + d, h - 2, 2, 2);
  P(x, '#bd605e', X + d, h - 2);
  R(x, NACHT, X + 3 * d, h, 1, 2);
  P(x, '#fff8df', X + 3 * d, h);
  R(x, '#fb82a1', X + 5 * d, h + 2, 2 * d, 1);
  if (lauf) for (const j of [1, 2, 3]) P(x, '#e4b578', X - d * (j * 2 + 4), Y + 4 + Math.cos(j + t * 8) * 2);
}

function tuer(x, offen, t) {
  const f = offen ? GOLD : '#91dafa';
  schein(x, 296, 156, 27, offen ? '#ff8b3299' : '#629fff77');
  R(x, NACHT, 285, 144, 22, 19);
  for (let i = 0; i < 5; i++) {
    R(x, '#834237', 287 + i * 4, 145, 3, 17);
    R(x, '#c37c4d', 287 + i * 4, 145, 1, 16);
  }
  R(x, '#e39e60', 285, 143, 22, 2);
  R(x, f, 286, 161, 20, 2);
  R(x, '#3b1b2b', 288, 152, 16, 5);
  R(x, f, 289, 153, 13, 2);
  R(x, '#fff8df', 298, 150, 2, 5);
  if (offen) stern(x, 298, 150, GOLD, Math.round(2 + Math.cos(5 * t)));
}

function laterne(x, X, Y, t) {
  x.save();
  x.globalCompositeOperation = 'lighter';
  schein(x, X, Y, 27, '#ff711639');
  schein(x, X, Y, 10, '#ffae3066');
  x.restore();
  R(x, '#58242a', X - 1, Y - 6, 3, 3);
  R(x, '#733927', X - 3, Y - 4, 7, 9);
  R(x, '#ffd15e', X - 3, Y - 4, 7, 1);
  R(x, '#ffac34', X - 2, Y - 3, 5, 6);
  R(x, '#ffffce', X - 1, Y - 1, 3, 4);
  P(x, '#fffbab', X + Math.cos(t * 8), Y - 2);
  R(x, '#ef8e2d', X - 3, Y + 3, 7, 1);
}

// Der Lichtkegel endet in der ersten Wand. Ein schwacher, diffuser Schein
// beleuchtet noch deren Kante. Die Laterne darf seitlich über ein Feld ragen.
function reichweite(X, Y, dx, dy, radius) {
  for (let d = 1; d < radius; d += 2) {
    if (!frei(...feld(X + dx * d, Y + dy * d))) return d;
  }
  return radius;
}

function licht(x, bild, X, Y, radius) {
  const { c, x: maske } = bild.licht;
  maske.clearRect(0, 0, BREITE, HOEHE);
  maske.drawImage(bild.tag, 0, 0);
  maske.save();
  maske.globalCompositeOperation = 'destination-in';
  const g = maske.createRadialGradient(X, Y, 7, X, Y, radius);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.52, '#ffffffcd');
  g.addColorStop(1, '#ffffff00');
  maske.fillStyle = g;
  maske.fillRect(0, 0, BREITE, HOEHE);
  x.globalAlpha = 0.28;
  x.drawImage(c, 0, 0);
  x.globalAlpha = 1;
  maske.beginPath();
  for (let i = 0; i < 192; i++) {
    const a = (i * Math.PI) / 96,
      dx = Math.cos(a),
      dy = Math.sin(a);
    const d = reichweite(X, Y, dx, dy, radius) + 7;
    maske.lineTo(X + d * dx, Y + d * dy);
  }
  maske.closePath();
  maske.fillStyle = '#fff';
  maske.fill();
  maske.restore();
  x.drawImage(c, 0, 0);
}

function spur(x, von, pfad, farbe, t, plan) {
  let [X, Y] = von;
  pfad.forEach((p, i) => {
    const [u, v] = mitte(...p);
    for (let j = 1; j <= 4; j++) {
      const a = j / 4;
      const s = ((Math.floor(t * 9) - i * 4 - j) % 6 === 0 ? 2 : 1) * (plan ? 2 : 1);
      R(x, farbe, X + (u - X) * a, Y + (v - Y) * a, s, s);
    }
    X = u;
    Y = v;
  });
  const w = 6 + Math.round(Math.sin(5 * t));
  const breite = plan ? 2 : 1;
  for (const d of [-1, 1])
    for (const e of [-1, 1]) {
      R(x, farbe, X + w * d, Y + w * e, breite, -4 * e);
      R(x, farbe, X + w * d, Y + w * e, -4 * d, breite);
    }
}

function gehe(figur, tempo, dt) {
  const [X, Y] = mitte(...figur.ziel),
    [px, py] = figur.px;
  const d = Math.hypot(X - px, Y - py),
    schritt = tempo * ZELLE * dt;
  if (d <= schritt) {
    figur.px = [X, Y];
    figur.pos = figur.ziel;
    figur.ziel = null;
    return true;
  }
  figur.px = [px + ((X - px) * schritt) / d, py + ((Y - py) * schritt) / d];
  return false;
}

let bilder;

export function labyrinth(opt) {
  const ov = {
    art: 'labyrinth',
    zeiger: true,
    pos: START,
    px: mitte(...START),
    pfad: [],
    ziel: null,
    halten: null,
    richtung: 'rechts',
    laufZeit: 0,
    uhr: 0,
    bewegt: false,
    brot: false,
    fertig: false,
    plan: false,
    polkaGesehen: false,
    riegelGemeldet: false,
    gefundeneKugeln: 0,
  };
  const kugeln = [
    [1, 5],
    [7, 15],
    [37, 7],
    [10, 7],
    [29, 1],
  ].map((pos, i) => ({ pos, farbe: FARBEN[i], da: true }));
  // Die drei Diebe flüchten nur einmal. Die abgelegte Kugel bleibt liegen,
  // auch wenn Pip unterwegs angehalten wird oder einen Umweg macht.
  const maeuse = [
    [1, 4, 0],
    [9, 13, 1],
    [29, 5, 4],
  ].map(([c, r, i]) => {
    const m = { pos: [c, r], px: mitte(c, r), pfad: [], links: true, ziel: null, weg: false, kugel: kugeln[i] };
    m.kugel.maus = m;
    return m;
  });
  const gesehen = new Set(),
    schritte = new Set();
  const partikel = [];
  let netz,
    tipp = [],
    tippBis = 0,
    meldung = '',
    bis = 0;
  const radius = () => 55 + ov.gefundeneKugeln * 9;
  // Dunkelheit: Außerhalb der Laterne ist der Stall fast schwarz. Besuchte Felder samt ihren
  // Wänden bleiben als schwache Erinnerung stehen (neu gemalt, sobald ein Feld dazukommt).
  // Dinge im Stall sieht man nur im Lichtkegel oder dort, wo man schon war.
  let gedaechtnis = null,
    gedaechtnisStand = -1;
  const erinnertFeld = (c, r) => {
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) if (gesehen.has(String([c + dc, r + dr]))) return true;
    return false;
  };
  const sichtbar = (p, zusatz = 0) => {
    const d = dist(ov.px, p);
    if (d > radius() - 6 + zusatz) return false;
    return d < 2 || reichweite(...ov.px, (p[0] - ov.px[0]) / d, (p[1] - ov.px[1]) / d, d) >= d;
  };
  const melde = (s) => {
    meldung = s;
    bis = ov.uhr + 2;
  };
  const funken = (px, farbe) => {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        v = 12 + Math.random() * 25;
      partikel.push({ px, farbe: i % 2 ? farbe : GOLD, dx: v * Math.cos(a), dy: v * Math.sin(a) - 12, start: ov.uhr });
    }
  };

  function orientiere() {
    schritte.add(String(ov.pos));
    // Ein paar Felder voraus, auch um die nächste Ecke. Keine Wege durch Wände.
    const alle = wege(ov.pos);
    for (const [k, pfad] of alle) if (pfad.length <= Math.floor(radius() / 16)) gesehen.add(k);
    netz = wege(ov.pos, (p) => gesehen.has(String(p)) || alle.get(String(p)).length <= Math.floor(radius() / 16) + 2);
    tipp = (alle.get(String(ov.brot ? RIEGEL : KRIPPE)) || []).slice(0, 5);
  }
  orientiere();

  // Kamera und Eingabe teilen dieselbe Transformation. Der Plan bleibt in
  // beiden Ansichten vollständig spielbar, mit derselben Reichweite wie zuvor.
  function ansicht() {
    if (ov.plan) return [PLAN_X, PLAN_Y, 0.5];
    const links = Math.max(0, Math.min(BREITE - W, Math.round(ov.px[0] - W / 2)));
    const oben = Math.max(0, Math.min(HOEHE - LEISTE, Math.round(ov.px[1] - LEISTE / 2)));
    return [-links, -oben, 1];
  }
  function imStall(x, y) {
    const [u, v, s] = ansicht();
    return [(x - u) / s, (y - v) / s];
  }

  function vorschau(x, y) {
    if (x < 0 || x >= W || y < 0 || y >= LEISTE) return [];
    // Auf einem Balken oder knapp neben dem Gang zählt das nächste erreichbare
    // Feld. An einer Kreuzung kann man im Laufen ein anderes Ziel auswählen.
    const von = ov.ziel || ov.pos;
    const [wx, wy] = imStall(x, y);
    const ziel = feld(wx, wy);
    if (aufLeiter(x, y) && !anLeiter()) return wege(von, (p) => gesehen.has(String(p))).get(String(START)) || [];
    if (gleich(ziel, von)) return [];
    let pfad = null,
      beste = Infinity;
    for (const p of netz.values()) {
      if (!p.length) continue;
      const d = dist(mitte(...p[p.length - 1]), [wx, wy]);
      if (d < beste) {
        beste = d;
        pfad = p;
      }
    }
    if (!pfad || beste > 23) return [];
    if (!ov.ziel) return pfad;
    if (gleich(pfad[0], ov.ziel)) return pfad.slice(1);
    return [ov.pos, ...pfad];
  }

  function ende(g) {
    if (ov.fertig) return;
    ov.fertig = true;
    ov.ziel = null;
    ov.pfad = [];
    ov.halten = null;
    g.aktion(() => opt.fertig(g));
  }

  function angekommen(g) {
    const k = kugeln.find((q) => q.da && !q.maus && gleich(q.pos, ov.pos));
    if (k) {
      k.da = false;
      ov.gefundeneKugeln++;
      klang.ping(ov.gefundeneKugeln * 2);
      funken(ov.px, k.farbe);
      melde(ov.gefundeneKugeln === kugeln.length ? 'All five baubles!' : 'Your light grows brighter!');
      if (opt.kugel) g.aktion(() => opt.kugel(g, ov.gefundeneKugeln, kugeln.length));
    }
    if (!ov.brot && gleich(ov.pos, KRIPPE)) {
      ov.brot = true;
      ov.pfad = [];
      tippBis = 0;
      funken(ov.px, GOLD);
      klang.aufheben();
      g.aktion(() => opt.brot(g));
    }
    orientiere();
    const [c, r] = ov.pos;
    if (!ov.polkaGesehen && Object.values(RICHTUNG).some(([dc, dr]) => zeichen(c + dc, r + dr) === 'P')) {
      ov.polkaGesehen = true;
      g.aktion(() => opt.polka(g));
    }
    if (gleich(ov.pos, RIEGEL)) {
      ov.pfad = [];
      if (ov.brot) {
        ende(g);
        return;
      }
      if (!ov.riegelGemeldet) {
        ov.riegelGemeldet = true;
        g.aktion(() => opt.ohneBrot(g));
      }
    } else ov.riegelGemeldet = false;
  }

  function mausTakt(m, dt, g) {
    if (m.weg) return;
    if (!m.ziel && !m.pfad.length) {
      const d = dist(m.px, ov.px);
      m.links = m.px[0] > ov.px[0];
      if (d > radius() - 10) return;
      if (d > 1 && reichweite(...ov.px, (m.px[0] - ov.px[0]) / d, (m.px[1] - ov.px[1]) / d, d) < d) return;
      m.pfad = wege(m.pos).get(String(m.kugel.pos));
      klang.quiek();
      melde('Follow the mouse!');
    }
    if (!m.ziel) m.ziel = m.pfad.shift();
    if (m.ziel[0] !== m.pos[0]) m.links = m.ziel[0] < m.pos[0];
    if (gehe(m, 6.6, dt) && !m.pfad.length) {
      m.weg = true;
      m.kugel.maus = null;
      funken(m.px, m.kugel.farbe);
      if (gleich(ov.pos, m.pos) && !ov.ziel) angekommen(g);
    }
  }

  function schritt(dc, dr) {
    const [c, r] = ov.pos;
    if (dc) ov.richtung = dc > 0 ? 'rechts' : 'links';
    if (!frei(c + dc, r + dr)) return;
    ov.ziel = [c + dc, r + dr];
    ov.bewegt = true;
  }

  const aufTipp = (x, y) => y >= LEISTE && y < H && x >= 0 && x < 88;
  const aufPlan = (x, y) => y >= LEISTE && y < H && x >= 184 && x < 219;
  const aufLeiter = (x, y) => {
    const [u, v] = imStall(x, y);
    return x >= 0 && y >= 0 && u >= 15 && u < 33 && v >= 8 && v < 34;
  };
  const anLeiter = () => !ov.ziel && gleich(ov.pos, START);
  Object.assign(ov, {
    hover() {
      return null;
    },
    klick(g, x, y) {
      if (ov.fertig || y >= H) return;
      if (aufPlan(x, y)) {
        ov.plan = !ov.plan;
        return;
      }
      if (aufTipp(x, y)) {
        tippBis = ov.uhr + 4;
        klang.ping(1);
        return;
      }
      if (aufLeiter(x, y) && anLeiter()) {
        g.overlay = null;
        return;
      }
      if (y >= LEISTE || x < 0 || x >= W || y < 0) return;
      const p = vorschau(x, y);
      if (!p.length && !gleich(feld(...imStall(x, y)), ov.ziel || ov.pos)) {
        melde('Click closer to Pip');
        return;
      }
      ov.halten = null;
      ov.pfad = p;
      bis = 0;
    },
    taste(g, key, unten) {
      const k = key.toLowerCase(),
        d = RICHTUNG[TASTEN[k] || k];
      if (!d) return false;
      if (unten) {
        ov.halten = d;
        ov.pfad = [];
        if (!ov.ziel && !ov.fertig && !g.beschaeftigt) schritt(...d);
      } else if (ov.halten === d) ov.halten = null;
      return true;
    },
    takt(g, dt) {
      if (ov.fertig || g.overlay !== ov) return;
      ov.uhr += dt;
      while (partikel.length && ov.uhr - partikel[0].start > 0.72) partikel.shift();
      if (g.blase || g.auswahl || g.beschaeftigt) return;
      for (const m of maeuse) mausTakt(m, dt, g);
      if (g.beschaeftigt) return;
      if (!ov.ziel) {
        if (ov.halten) schritt(...ov.halten);
        else if (ov.pfad.length) {
          const [c, r] = ov.pfad.shift();
          schritt(c - ov.pos[0], r - ov.pos[1]);
        }
      }
      if (!ov.ziel) return;
      ov.laufZeit += dt;
      if (gehe(ov, 5.6, dt)) angekommen(g);
    },
    loesen(g) {
      ov.brot = true;
      ov.pos = RIEGEL;
      ov.px = mitte(...RIEGEL);
      ende(g);
    },
    springe(g, c, r) {
      ov.ziel = null;
      ov.pfad = [];
      ov.pos = [c, r];
      ov.px = mitte(c, r);
      angekommen(g);
    },
    rufPos() {
      const [u, v, s] = ansicht();
      return [u + ov.px[0] * s, v + (ov.px[1] - 18) * s];
    },
    zeichne(x, g, t) {
      if (!bilder) bilder = { tag: stall(false), nacht: stall(true), rahmen: rahmen(), licht: leinwand(BREITE, HOEHE) };
      const [X, Y] = ov.px.map(Math.round);
      const d = ov.richtung === 'rechts' ? 1 : -1;
      const lx = X + d * 8,
        ly = Y + (ov.ziel ? Math.round(Math.sin(ov.laufZeit * 18)) : 0);
      x.save();
      const [u, v, s] = ansicht();
      if (ov.plan) {
        R(x, NACHT, 0, 0, W, LEISTE);
        R(x, '#ba895a', u - 1, v - 1, BREITE * s + 2, HOEHE * s + 2);
      }
      x.save();
      x.translate(u, v);
      x.scale(s, s);
      x.beginPath();
      x.rect(0, 0, BREITE, HOEHE);
      x.clip();
      x.drawImage(bilder.nacht, 0, 0);
      // Die Übersicht zeigt die Wege. Beim Laufen gilt die Dunkelheit des Stalls.
      if (!ov.plan) {
        // Alles Unbekannte abdunkeln; schon besuchte Felder bleiben schwach lesbar.
        R(x, '#02030ffb', 0, 0, BREITE, HOEHE);
        if (!gedaechtnis) gedaechtnis = leinwand(BREITE, HOEHE);
        if (gedaechtnisStand !== gesehen.size) {
          gedaechtnisStand = gesehen.size;
          gedaechtnis.x.clearRect(0, 0, BREITE, HOEHE);
          for (let r = 0; r < KARTE.length; r++)
            for (let c = 0; c < KARTE[r].length; c++) {
              if (erinnertFeld(c, r)) gedaechtnis.x.drawImage(bilder.nacht, c * ZELLE, OY + r * ZELLE, ZELLE, ZELLE, c * ZELLE, OY + r * ZELLE, ZELLE, ZELLE);
            }
        }
        x.globalAlpha = 0.3;
        x.drawImage(gedaechtnis.c, 0, 0);
        x.globalAlpha = 1;
      }
      for (const k of gesehen) {
        const [c, r] = k.split(',').map(Number);
        R(x, ov.plan ? '#648db852' : '#648db81a', c * 16, r * 16 + OY, 16, 16);
        if (schritte.has(k)) {
          const [u, v] = mitte(c, r);
          if (ov.plan) R(x, '#92d4dcba', u - 2, v - 2, 4, 4);
          else {
            R(x, '#97b6d59a', u - 2, v, 2, 2);
            R(x, '#97b6d59a', u + 1, v - 2, 2, 2);
          }
        }
      }
      licht(x, bilder, X + d * 3, Y, radius() + Math.sin(7 * t) + Math.cos(11 * t));
      x.drawImage(bilder.rahmen, 0, 0);
      for (const w of FENSTER)
        for (let j = 0; j < 7; j++) {
          P(x, '#f8feff', w + ((j * 7 + w) % 14) - 7, (j * 7 + 6 * t) % 12);
        }
      // Polka, die Tür und das Brot sieht man erst im Lichtkegel oder wenn man dort schon war.
      const polkaDa = dist(ov.px, [192, 110]) < radius() + 16 || [[11, 5], [12, 5], [10, 7], [13, 7]].some((p) => gesehen.has(String(p)));
      if (polkaDa) polka(x, t, dist(ov.px, [192, 110]) < 60);
      if (gesehen.has(String(RIEGEL)) || sichtbar(mitte(...RIEGEL), 10)) tuer(x, ov.brot, t);
      if (!ov.brot && (gesehen.has(String(KRIPPE)) || sichtbar(mitte(...KRIPPE), 8))) {
        schein(x, 24, 150, 25, '#ff91259e');
        brotBild(x, 24, 149);
        for (let i = 0; i < 3; i++) {
          const a = (t * 0.52 + i / 3) % 1;
          x.globalAlpha = 1 - a;
          for (let j = 0; j < 5; j++) P(x, '#ffe9a7', 21 + i * 3 + Math.sin(j * 0.8 + a * 8), 145 - a * 15 - j);
        }
        x.globalAlpha = 1;
      }
      for (const m of maeuse) if (!m.weg && sichtbar(m.px, 4)) mausBild(x, m, t);
      kugeln.forEach((k, i) => {
        if (!k.da) return;
        const [u, v] = k.maus ? k.maus.px : mitte(...k.pos);
        if (sichtbar([u, v], 6)) kugelBild(x, Math.round(u) + (k.maus ? (k.maus.links ? 3 : -3) : 0), Math.round(v) - (k.maus ? 7 : 0), k.farbe, t, i);
        else if (dist(ov.px, [u, v]) < radius() + 34) {
          // Ein Glitzern im Dunkeln verrät, dass hier etwas liegt.
          x.globalAlpha = 0.35 + 0.4 * Math.sin(4 * t + i * 2) ** 2;
          stern(x, Math.round(u), Math.round(v), k.farbe, 1);
          x.globalAlpha = 1;
        }
      });
      if (ov.gefundeneKugeln === kugeln.length) {
        for (let i = 0; i < BREITE / 20; i++) stern(x, 10 + i * 20, 9 + Math.sin(3 * t + i) * 2, FARBEN[i % 5], 1);
      }
      const { x: mx, y: my } = g.maus;
      if (!g.blase && !g.beschaeftigt) {
        const hinweis = tippBis > ov.uhr || aufTipp(mx, my);
        const wunsch = vorschau(mx, my);
        const pfad = hinweis ? tipp : ov.ziel ? [ov.ziel, ...ov.pfad] : wunsch;
        if (pfad.length) spur(x, ov.px, pfad, hinweis ? GOLD : '#89fff0', t, ov.plan);
      }
      for (let j = 0; j < 25; j++) {
        const a = t * 0.26 + 15 * j;
        x.globalAlpha = 0.46 + Math.sin(j + 3 * t) * 0.32;
        P(x, '#fff2bb', X + Math.cos(a) * ((j * 7) % 45), Y + Math.sin(a) * ((j * 13) % 36));
      }
      x.globalAlpha = 1;
      ellipse(x, '#34122499', X, Y + 6, 7, 2);
      laterne(x, lx, ly, t);
      zeichneFigur(x, 'fips', ov.richtung, ov.ziel ? 1 + (Math.floor(ov.laufZeit * 10) % 4) : 0, X, Y + 7);
      for (const p of partikel) {
        const a = ov.uhr - p.start;
        x.globalAlpha = Math.max(0, 1 - a / 0.72);
        stern(x, p.px[0] + p.dx * a, p.px[1] + p.dy * a + 24 * a * a, p.farbe, a < 0.24 ? 1 : 0);
      }
      x.globalAlpha = 1;
      x.restore();
      if (ov.plan) {
        // Pip und das aktuelle Ziel in der Übersicht hervorheben.
        const px = u + X * s,
          py = v + Y * s;
        const [tx, ty] = mitte(...(ov.brot ? RIEGEL : KRIPPE));
        const z = u + tx * s,
          h = v + ty * s;
        for (let i = 0; i < 4; i++) {
          R(x, '#85fff1', px - 3 + i, py - 12 + i, 7 - i * 2, 1);
          R(x, GOLD, z - 3 + i, h - 10 + i, 7 - i * 2, 1);
        }
        for (const dx of [-1, 1])
          for (const dy of [-1, 1]) {
            R(x, '#85fff1', px + dx * 6, py + dy * 6, -dx * 3, 1);
            R(x, '#85fff1', px + dx * 6, py + dy * 6, 1, -dy * 3);
          }
      }
      R(x, NACHT, 0, LEISTE, W, H - LEISTE);
      R(x, '#956643', 0, LEISTE, W, 1);
      R(x, aufTipp(mx, my) ? '#804332' : '#472639', 2, 165, 85, 14);
      R(x, '#bc8046', 2, 165, 85, 1);
      R(x, aufPlan(mx, my) || ov.plan ? '#316166' : '#20394d', 184, 165, 35, 14);
      R(x, '#68bbaa', 184, 165, 35, 1);
      if (ov.brot) {
        R(x, GOLD, 6, 171, 13, 3);
        R(x, GOLD, 15, 168, 2, 6);
      } else brotBild(x, 12, 173);
      kugeln.forEach((k, i) => {
        const u = 250 + i * 15;
        if (!k.da) kugelBild(x, u, 173, k.farbe, t, i);
        else {
          R(x, '#998080', u - 1, 167, 3, 2);
          ellipse(x, '#73627c', u, 173, 4, 4);
          ellipse(x, '#26233f', u, 173, 3, 3);
          P(x, k.farbe, u - 1, 172);
        }
      });
      x.restore();
    },
    texte(g) {
      const { x, y } = g.maus;
      let text = 'Click a path to move';
      if (aufLeiter(x, y)) text = anLeiter() ? 'Click to climb out' : 'Back to the ladder';
      else if (aufPlan(x, y)) text = ov.plan ? 'Return to Pip' : 'See the whole stable';
      else if (aufTipp(x, y) && tippBis <= ov.uhr) text = 'Click for a clue';
      else if (tippBis > ov.uhr) text = 'Follow the golden trail';
      else if (bis > ov.uhr) text = meldung;
      else if (ov.plan) text = 'Click a path to move';
      else if (ov.bewegt) text = 'Click goal for a clue';
      return [
        { text: ov.brot ? 'Open the bolt' : 'Find the bread', x: 23, y: 175, groesse: 7, ausrichtung: 'left', farbe: GOLD },
        { text, x: 135, y: 175, groesse: 6.5, farbe: '#e0ecff', rand: false },
        { text: ov.plan ? 'Back' : 'Map', x: 201.5, y: 175, groesse: 7, farbe: '#b2ffed', rand: false },
        { text: ov.gefundeneKugeln + '/5', x: 230, y: 175, groesse: 7, farbe: GOLD },
      ];
    },
  });
  return ov;
}

export const LABYRINTH = { START, KRIPPE, TUER, ZELLE, OY };
