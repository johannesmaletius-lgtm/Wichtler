// Minispiel Kapitel 3: das dunkle Stall-Labyrinth.
// Fips ist durchs Heubodenfenster in den Stall geklettert. Innen ist es stockdunkel, nur seine
// Laterne macht einen kleinen Lichtkreis. Zwischen Heuballen und Boxen sucht er das Brot, das
// der Weihnachtsmann für Polka in der Krippe aufhebt, und den Riegel der Stalltür.
// Steuerung: Pfeiltasten/WASD (gedrückt halten), Klick oder Tippen: auf ein schon gesehenes
// Feld läuft Fips hin, sonst läuft er in diese Richtung bis zur nächsten Abzweigung.
import { W, H, R, P, ellipse, zufall } from '../engine/pixel.js';
import { zeichneFigur } from '../art/orte.js';
import { ORTE3 } from '../art/orte3.js';

const ZELLE = 16;
const OY = 2;                // Karte beginnt 2 px unter dem oberen Rand
const TEMPO = 6;             // Felder pro Sekunde
const LICHT = 42;            // Radius des Laternenlichts in Pixeln
// # Stallwand, H Heuballen oder Kiste, P Polkas Box, S Start (unter der Heubodenleiter),
// R Futterkrippe mit Brot, T Stalltür mit Riegel
const KARTE = [
  '####################',
  '#S..H......H.......#',
  '##H.H.HHHH.H.HHHHH.#',
  '#...H.H....H.H...H.#',
  '#.HHH.H.HHHH.H.H.H.#',
  '#.H.....H....H.H...#',
  '#.H.HHH.H.HPPH.HHHH#',
  '#...H...H..PP..H...#',
  '#HH.H.HHHH.HHH.H.H.#',
  '#R..H......H.....H.#',
  '##################T#',
];
const SP = KARTE[0].length, ZE = KARTE.length;
const RICHTUNG = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };

function finde(ch) {
  for (let r = 0; r < ZE; r++) { const c = KARTE[r].indexOf(ch); if (c >= 0) return [c, r]; }
  return null;
}
const START = finde('S'), KRIPPE = finde('R'), TUER = finde('T');
const zeichen = (c, r) => (KARTE[r] && KARTE[r][c]) || '#';
const frei = (c, r) => !'#HP'.includes(zeichen(c, r));
const mitte = (c, r) => [c * ZELLE + ZELLE / 2, OY + r * ZELLE + ZELLE / 2];
const nachbarn = (c, r) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dc, dr]) => frei(c + dc, r + dr));

// Kürzester Weg (Breitensuche) über freie Felder, die Fips schon gesehen hat.
function weg(von, nach, gesehen) {
  const k = (p) => p[0] + ',' + p[1];
  const vor = { [k(von)]: null };
  const q = [von];
  while (q.length) {
    const p = q.shift();
    if (p[0] === nach[0] && p[1] === nach[1]) {
      const pfad = [];
      for (let x = p; x && k(x) !== k(von); x = vor[k(x)]) pfad.unshift(x);
      return pfad;
    }
    for (const [dc, dr] of nachbarn(...p)) {
      const n = [p[0] + dc, p[1] + dr];
      if (vor[k(n)] !== undefined || !gesehen.has(k(n))) continue;
      vor[k(n)] = p;
      q.push(n);
    }
  }
  return null;
}

// ---------- Bilder (einmal gemalt) ----------

let karteBild = null;
function maleKarte() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const r = zufall(211);
  R(x, '#120a06', 0, 0, W, H);
  for (let row = 0; row < ZE; row++) for (let col = 0; col < SP; col++) {
    const X = col * ZELLE, Y = OY + row * ZELLE, z = zeichen(col, row);
    // Boden: Bretter mit Stroh
    R(x, '#3e2a18', X, Y, ZELLE, ZELLE);
    for (let j = 0; j < ZELLE; j += 4) R(x, '#34220f', X, Y + j, ZELLE, 1);
    for (let k = 0; k < 7; k++) {
      const sx = X + Math.floor(r() * 14), sy = Y + Math.floor(r() * 15);
      R(x, r() < 0.5 ? '#a88a40' : '#8a6e30', sx, sy, 2 + Math.floor(r() * 2), 1);
    }
    if (z === '#') {
      R(x, '#2a1a10', X, Y, ZELLE, ZELLE);
      for (let i = 0; i < ZELLE; i += 4) { R(x, '#3a2416', X + i, Y, 3, ZELLE); P(x, '#1a0e08', X + i + 3, Y + (i * 3) % 16); }
      if (row === 0) R(x, '#1a0e08', X, Y + ZELLE - 2, ZELLE, 2);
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
    }
  }
  // Stallwände oben und unten: dunkle Kante, damit die Gänge Tiefe haben
  for (let row = 0; row < ZE; row++) for (let col = 0; col < SP; col++) {
    if (!frei(col, row) || frei(col, row - 1)) continue;
    const [X, Y] = [col * ZELLE, OY + row * ZELLE];
    R(x, 'rgba(0,0,0,0.35)', X, Y, ZELLE, 3);
  }
  return c;
}

function brotBild(x, X, Y) {
  ellipse(x, '#a8642a', X, Y, 5, 3);
  R(x, '#c8843a', X - 4, Y - 2, 8, 2);
  P(x, '#e8b060', X - 2, Y - 2); P(x, '#e8b060', X + 1, Y - 2);
  R(x, '#7a4418', X - 2, Y - 1, 1, 2); R(x, '#7a4418', X + 1, Y - 1, 1, 2);
}

// ---------- Das Minispiel ----------

// opt: brot(g) Brot gefunden, ohneBrot(g) am Riegel ohne Brot, polka(g) zum ersten Mal an Polka
// vorbei, fertig(g) Riegel mit Brot erreicht. Alle Rückrufe laufen in g.aktion.
export function labyrinth(opt) {
  const gesehen = new Set();
  const ov = {
    art: 'labyrinth',
    zeiger: true,
    pos: [...START],          // Feld, auf dem Fips steht (oder von dem er losläuft)
    px: mitte(...START),      // Pixel-Position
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
  };

  const sehen = () => {
    const [c, r] = ov.pos;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) if (Math.abs(dc) + Math.abs(dr) <= 3) gesehen.add(`${c + dc},${r + dr}`);
  };
  sehen();

  const angekommen = (g) => {
    sehen();
    const [c, r] = ov.pos;
    if (!ov.brot && c === KRIPPE[0] && r === KRIPPE[1]) {
      ov.brot = true;
      ov.pfad = [];
      g.aktion(() => opt.brot(g));
    }
    if (!ov.polkaGesehen && [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dc, dr]) => zeichen(c + dc, r + dr) === 'P')) {
      ov.polkaGesehen = true;
      g.aktion(() => opt.polka(g));
    }
    if (c === TUER[0] && r === TUER[1] - 1) {
      ov.pfad = [];
      if (ov.brot) { ende(g); return; }
      if (!ov.riegelGemeldet) { ov.riegelGemeldet = true; g.aktion(() => opt.ohneBrot(g)); }
    } else ov.riegelGemeldet = false;
  };

  const ende = (g) => {
    if (ov.fertig) return;
    ov.fertig = true;
    ov.ziel = null; ov.pfad = []; ov.halten = null;
    g.aktion(() => opt.fertig(g));
  };

  const schritt = (dc, dr) => {
    const [c, r] = ov.pos;
    if (dc) ov.richtung = dc > 0 ? 'rechts' : 'links';
    if (!frei(c + dc, r + dr)) return false;
    ov.ziel = [c + dc, r + dr];
    ov.bewegt = true;
    return true;
  };

  // Läuft in eine Richtung bis zur nächsten Abzweigung oder Wand (für Tippen).
  const lauf = (dc, dr) => {
    const p = [];
    let [c, r] = ov.pos;
    while (frei(c + dc, r + dr) && p.length < 20) {
      c += dc; r += dr;
      p.push([c, r]);
      if (nachbarn(c, r).length > 2 || zeichen(c, r) === 'R' || (c === TUER[0] && r === TUER[1] - 1)) break;
    }
    return p;
  };

  Object.assign(ov, {
    zeichne(x, g, t) {
      if (!karteBild) karteBild = maleKarte();
      x.drawImage(karteBild, 0, 0);
      if (!ov.brot) { const [bx, by] = mitte(...KRIPPE); brotBild(x, bx, by); }
      // Fips mit Laterne
      const [fx, fy] = ov.px;
      const laeuft = !!ov.ziel;
      const bildNr = laeuft ? 1 + (Math.floor(ov.laufZeit * 8) % 4) : 0;
      zeichneFigur(x, 'fips', ov.richtung, bildNr, fx, fy + 6);
      const lx = ov.richtung === 'rechts' ? fx + 3 : fx - 7;
      const wackel = laeuft ? Math.round(Math.sin(ov.laufZeit * 16)) : 0;
      // Dunkelheit: Laterne, Mondlicht unter dem Heubodenfenster, Spalt unter der Stalltür
      const flacker = Math.sin(t * 9) * 1.2 + Math.sin(t * 23) * 0.6;
      const [sx, sy] = mitte(...START), [tx, ty] = mitte(...TUER);
      ORTE3.kueche.dunkel(x, [[lx + 2, fy, LICHT + flacker, LICHT * 0.9 + flacker], [sx, sy - 4, 18, 16], [tx, ty - 6, 9, 5]], 1);
      // Was Fips schon gesehen hat, bleibt schwach in Erinnerung: ein matter Umriss der Gänge.
      x.save();
      x.globalAlpha = 0.2;
      for (const k of gesehen) {
        const [c, r] = k.split(',').map(Number);
        if (c < 0 || r < 0 || c >= SP || r >= ZE) continue;
        const X = c * ZELLE, Y = OY + r * ZELLE;
        if (Math.hypot(X + 8 - fx, Y + 8 - fy) < LICHT - 6) continue;
        x.drawImage(karteBild, X, Y, ZELLE, ZELLE, X, Y, ZELLE, ZELLE);
      }
      x.restore();
      ORTE3.handLaterne(x, lx, fy + wackel - 1);
      // Polkas Augen leuchten im Dunkeln, wenn Fips nah genug ist
      const [pc, pr] = finde('P');
      const ax = (pc + 1) * ZELLE, ay = OY + (pr + 1) * ZELLE;
      const nah = Math.hypot(ax - fx, ay - fy) < 90;
      if (nah && Math.sin(t * 0.8) > -0.85) { P(x, '#ffe8a0', ax - 3, ay - 6); P(x, '#ffe8a0', ax + 1, ay - 6); }
      // Mondlicht durch die Türritzen
      x.save(); x.globalAlpha = 0.5 + Math.sin(t * 1.5) * 0.15;
      for (let i = 2; i < 15; i += 4) R(x, '#9ab0e0', tx - 8 + i, ty - 8, 1, 3);
      x.restore();
    },
    texte(g) {
      const t = [];
      if (!ov.bewegt) t.push({ text: 'Arrow keys or tap: guide Pip through the dark stable.', x: W / 2, y: 12, groesse: 6, farbe: '#e8dcc0' });
      if (ov.brot) t.push({ text: 'Bread: found', x: W - 6, y: 12, groesse: 5.5, farbe: '#ffe08a', ausrichtung: 'right' });
      t.push({ text: 'Esc or tap the ladder: climb back out', x: 6, y: H - 4, groesse: 5, farbe: '#a89880', ausrichtung: 'left', fett: false });
      return t;
    },
    hover() { return null; },
    klick(g, x, y) {
      if (ov.fertig || y >= H) return;
      const ziel = [Math.floor(x / ZELLE), Math.floor((y - OY) / ZELLE)];
      const von = ov.ziel || ov.pos;
      // Auf der Leiter noch einmal auf die Leiter: wieder hinausklettern (wie Esc, auch für Touch).
      if (!ov.ziel && ziel[0] === START[0] && ziel[1] === START[1] && von[0] === START[0] && von[1] === START[1]) { g.overlay = null; return; }
      if (ziel[0] === von[0] && ziel[1] === von[1]) return;
      // Ein Feld, das Fips schon gesehen hat: hinlaufen. Sonst in diese Richtung.
      const p = frei(...ziel) && gesehen.has(`${ziel[0]},${ziel[1]}`) ? weg(von, ziel, gesehen) : null;
      if (p && p.length) { ov.pfad = p; ov.bewegt = true; return; }
      const [mx, my] = ov.px;
      const dx = x - mx, dy = y - my;
      const [dc, dr] = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
      const alt = ov.pos;
      ov.pos = von;
      ov.pfad = lauf(dc, dr);
      ov.pos = alt;
      if (dc) ov.richtung = dc > 0 ? 'rechts' : 'links';
      if (ov.pfad.length) ov.bewegt = true;
    },
    taste(g, key, unten) {
      const d = RICHTUNG[key];
      if (!d) return false;
      if (unten) {
        ov.halten = d; ov.pfad = [];
        // Ein kurzer Tastendruck ist ein Schritt, auch wenn die Taste vor dem nächsten Bild schon los ist.
        if (!ov.ziel && !ov.fertig && !g.beschaeftigt) schritt(...d);
      } else if (ov.halten === d) ov.halten = null;
      return true;
    },
    takt(g, dt) {
      if (ov.fertig || g.overlay !== ov || g.blase || g.auswahl || g.beschaeftigt) return;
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
      ov.pos = [TUER[0], TUER[1] - 1];
      ov.px = mitte(...ov.pos);
      ende(g);
    },
    // Für Tests: Fips auf ein Feld stellen und dort ankommen lassen.
    springe(g, c, r) {
      ov.ziel = null; ov.pfad = [];
      ov.pos = [c, r];
      ov.px = mitte(c, r);
      angekommen(g);
    },
    // Wo Fips' Sprechblase hin soll
    rufPos() { return [ov.px[0], ov.px[1] - 16]; },
  });
  return ov;
}

export const LABYRINTH = { START, KRIPPE, TUER, ZELLE, OY };
