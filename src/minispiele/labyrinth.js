// Minispiel Kapitel 3: das dunkle Stall-Labyrinth.
// Fips ist durchs Heubodenfenster in den Stall geklettert. Innen ist es stockdunkel, nur seine
// Laterne macht einen kleinen Lichtkreis. Zwischen Heuballen und Boxen sucht er das Brot, das
// der Weihnachtsmann für Polka in der Krippe aufhebt, und den Riegel der Stalltür.
// Steuerung: Pfeiltasten/WASD (gedrückt halten), Klick oder Tippen: auf ein schon gesehenes
// Feld läuft Fips hin, sonst läuft er in diese Richtung bis zur nächsten Abzweigung.
import { W, H, R, P, ellipse, zufall } from '../engine/pixel.js';
import { zeichneFigur } from '../art/orte.js';
import { ORTE3 } from '../art/orte3.js';
import { klang } from '../engine/klang.js';

const ZELLE = 16;
const OY = 2;                // Karte beginnt 2 px unter dem oberen Rand
const TEMPO = 6;             // Felder pro Sekunde
const LICHT = 44;            // Radius des Laternenlichts in Pixeln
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
// Verlorene Christbaumkugeln im Stroh (freiwillig): Sie glitzern im Dunkeln, wenn Pip in der Nähe ist.
const KUGELN = [[9, 1, '#c8323c'], [18, 3, '#3d6db5'], [3, 7, '#e2b33c'], [13, 7, '#9a5ac8'], [12, 9, '#3f8f4a']];
// Mäuse: Sie huschen weg, sobald das Licht sie trifft.
const MAEUSE = [[16, 5], [5, 7], [9, 3]];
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

function kugelBild(x, X, Y, farbe, t, n) {
  R(x, '#c8c8d0', X - 1, Y - 4, 2, 1);
  ellipse(x, farbe, X, Y, 2, 2);
  P(x, '#ffffff', X - 1, Y - 1);
  if (Math.sin(t * 3 + n) > 0.6) P(x, '#fff8d0', X + 1, Y - 3);
}

function mausBild(x, X, Y, links, lauf) {
  const d = links ? -1 : 1;
  R(x, '#6a6a72', X - 2, Y - 2, 5, 2);
  R(x, '#8a8a92', X - 1, Y - 3, 3, 1);
  P(x, '#8a8a92', X + d * 3, Y - 2);
  P(x, '#e8a0a8', X + d * 1, Y - 4);
  P(x, '#1a1418', X + d * 2, Y - 3);
  P(x, '#e8a0a8', X + d * 4, Y - 1);
  // Schwanz
  P(x, '#8a7a80', X - d * 3, Y - 1); P(x, '#8a7a80', X - d * 4, Y - (lauf ? 2 : 1)); P(x, '#8a7a80', X - d * 5, Y - 2);
  if (lauf) { P(x, '#4a4a52', X - 1, Y); P(x, '#4a4a52', X + 2, Y); }
}

// ---------- Das Minispiel ----------

// opt: brot(g) Brot gefunden, ohneBrot(g) am Riegel ohne Brot, polka(g) zum ersten Mal an Polka
// vorbei, fertig(g) Riegel mit Brot erreicht, kugel(g, n, gesamt) eine Christbaumkugel gefunden
// (freiwillig). Alle Rückrufe laufen in g.aktion.
export function labyrinth(opt) {
  const gesehen = new Set();
  const kugeln = KUGELN.map(([c, r, farbe]) => ({ c, r, farbe, da: true }));
  const maeuse = MAEUSE.map(([c, r], n) => ({ c, r, px: mitte(c, r), pfad: [], links: n % 2 === 0, weg: false, zurueck: 0, zuck: Math.random() * 5 }));
  const staub = Array.from({ length: 14 }, () => ({ a: Math.random() * 6.3, d: Math.random(), ph: Math.random() * 6 }));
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
    uhr: 0,
    gefundeneKugeln: 0,
    schilder: [],
  };

  const sehen = () => {
    const [c, r] = ov.pos;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) if (Math.abs(dc) + Math.abs(dr) <= 3) gesehen.add(`${c + dc},${r + dr}`);
  };
  sehen();

  const angekommen = (g) => {
    sehen();
    const [c, r] = ov.pos;
    const k = kugeln.find((q) => q.da && q.c === c && q.r === r);
    if (k) {
      k.da = false;
      ov.gefundeneKugeln++;
      klang.ping(ov.gefundeneKugeln * 2);
      ov.schilder.push({ text: ov.gefundeneKugeln === kugeln.length ? 'All baubles!' : 'A bauble!', x: ov.px[0], y: ov.px[1] - 14, t0: ov.uhr });
      if (opt.kugel) g.aktion(() => opt.kugel(g, ov.gefundeneKugeln, kugeln.length));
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

  // Eine Maus flieht vor Pip: ein paar Felder weg von ihm, dann verschwindet sie in einem Loch.
  const mausTakt = (dt) => {
    const [fc, fr] = ov.pos;
    for (const m of maeuse) {
      if (m.weg) {
        if (ov.uhr < m.zurueck) continue;
        // woanders wieder auftauchen, weit weg von Pip
        const frei2 = [];
        for (let r = 1; r < ZE - 1; r++) for (let c = 1; c < SP - 1; c++) if (zeichen(c, r) === '.' && Math.abs(c - fc) + Math.abs(r - fr) > 7) frei2.push([c, r]);
        const [c, r] = frei2[Math.floor(Math.random() * frei2.length)];
        Object.assign(m, { c, r, px: mitte(c, r), pfad: [], weg: false });
        continue;
      }
      if (!m.pfad.length) {
        const nah = Math.hypot(m.px[0] - ov.px[0], m.px[1] - ov.px[1]) < LICHT - 6;
        if (nah) {
          let [c, r] = [m.c, m.r];
          const war = new Set([`${c},${r}`]);
          for (let i = 0; i < 6; i++) {
            const n = nachbarn(c, r).map(([dc, dr]) => [c + dc, r + dr]).filter(([a, b]) => !war.has(`${a},${b}`));
            if (!n.length) break;
            n.sort((p, q) => (Math.abs(q[0] - fc) + Math.abs(q[1] - fr)) - (Math.abs(p[0] - fc) + Math.abs(p[1] - fr)));
            [c, r] = n[0];
            war.add(`${c},${r}`);
            m.pfad.push([c, r]);
          }
          m.flieht = true;
          klang.quiek();
        } else {
          m.zuck -= dt;
          if (m.zuck < 0) { m.zuck = 1 + Math.random() * 3; m.links = !m.links; }
          continue;
        }
      }
      const [zx, zy] = mitte(...m.pfad[0]);
      const dx = zx - m.px[0], dy = zy - m.px[1], d = Math.hypot(dx, dy), sch = 10 * ZELLE * dt;
      if (Math.abs(dx) > 0.5) m.links = dx < 0;
      if (d <= sch) {
        m.px = [zx, zy];
        [m.c, m.r] = m.pfad.shift();
        if (!m.pfad.length && m.flieht) { m.flieht = false; m.weg = true; m.zurueck = ov.uhr + 9; }
      } else m.px = [m.px[0] + (dx / d) * sch, m.px[1] + (dy / d) * sch];
    }
  };

  Object.assign(ov, {
    zeichne(x, g, t) {
      if (!karteBild) karteBild = maleKarte();
      x.drawImage(karteBild, 0, 0);
      if (!ov.brot) { const [bx, by] = mitte(...KRIPPE); brotBild(x, bx, by); }
      kugeln.forEach((k, n) => { if (k.da) { const [kx, ky] = mitte(k.c, k.r); kugelBild(x, kx, ky + 3, k.farbe, t, n); } });
      for (const m of maeuse) if (!m.weg) mausBild(x, Math.round(m.px[0]), Math.round(m.px[1]) + 5, m.links, m.pfad.length > 0 && Math.floor(t * 16) % 2 === 0);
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
      // Warmer Schein der Laterne
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = 0.07; ellipse(x, '#ff9a40', lx + 2, fy, Math.round(LICHT * 0.85 + flacker), Math.round(LICHT * 0.75 + flacker));
      x.globalAlpha = 0.07; ellipse(x, '#ffc070', lx + 2, fy, Math.round(LICHT * 0.45), Math.round(LICHT * 0.4));
      x.restore();
      // Was Fips schon gesehen hat, bleibt in Erinnerung: matt und bläulich, wie im Mondlicht.
      x.save();
      for (const k of gesehen) {
        const [c, r] = k.split(',').map(Number);
        if (c < 0 || r < 0 || c >= SP || r >= ZE) continue;
        const X = c * ZELLE, Y = OY + r * ZELLE;
        if (Math.hypot(X + 8 - fx, Y + 8 - fy) < LICHT - 6) continue;
        x.globalAlpha = 0.27;
        x.drawImage(karteBild, X, Y, ZELLE, ZELLE, X, Y, ZELLE, ZELLE);
        x.globalAlpha = 0.1;
        R(x, '#4a64b0', X, Y, ZELLE, ZELLE);
      }
      x.restore();
      // Staub im Laternenlicht
      for (const d of staub) {
        const a = d.a + t * 0.15, rr = d.d * (LICHT - 10);
        const px = lx + 2 + Math.cos(a) * rr, py = fy + Math.sin(a) * rr * 0.8 + Math.sin(t + d.ph) * 2;
        x.save(); x.globalAlpha = 0.35 + Math.sin(t * 2 + d.ph) * 0.2; P(x, '#ffe8b0', px, py); x.restore();
      }
      // Kugeln im Dunkeln: ein Glitzern, wenn Pip nicht zu weit weg ist
      kugeln.forEach((k, n) => {
        if (!k.da) return;
        const [kx, ky] = mitte(k.c, k.r);
        const d = Math.hypot(kx - fx, ky - fy);
        if (d < LICHT - 4 || d > 100) return;
        if (Math.sin(t * 2.3 + n * 1.7) > 0.55) { P(x, '#fff8d0', kx, ky + 2); P(x, '#c8c0a0', kx - 1, ky + 2); P(x, '#c8c0a0', kx + 1, ky + 2); P(x, '#c8c0a0', kx, ky + 1); P(x, '#c8c0a0', kx, ky + 3); }
      });
      // Mäuseaugen im Dunkeln
      for (const m of maeuse) {
        if (m.weg) continue;
        const d = Math.hypot(m.px[0] - fx, m.px[1] - fy);
        if (d < LICHT - 4 || d > 80 || Math.sin(t * 1.1 + m.zuck) < -0.7) continue;
        P(x, '#ff6a5a', Math.round(m.px[0]) + (m.links ? -2 : 2), Math.round(m.px[1]) + 2);
      }
      // Der Duft von frischem Brot steigt aus der Krippe
      if (!ov.brot) {
        const [bx, by] = mitte(...KRIPPE);
        for (let k = 0; k < 3; k++) {
          const ph = (t * 0.35 + k / 3) % 1;
          x.save(); x.globalAlpha = (1 - ph) * 0.55;
          for (let j = 0; j < 3; j++) P(x, '#f0c070', bx - 3 + k * 3 + Math.round(Math.sin(ph * 9 + k + j * 0.8) * 3), by - 4 - Math.round(ph * 30) - j * 2);
          x.restore();
        }
      }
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
      // oben rechts: Brot und gefundene Kugeln
      x.save(); x.globalAlpha = 0.6; R(x, '#000', W - 62, 3, 59, 11); x.restore();
      if (ov.brot) brotBild(x, W - 54, 9); else { x.save(); x.globalAlpha = 0.3; brotBild(x, W - 54, 9); x.restore(); }
      kugeln.forEach((k, n) => {
        const kx = W - 42 + n * 8;
        if (k.da) { R(x, '#3a3036', kx - 1, 8, 3, 3); return; }
        kugelBild(x, kx, 9, k.farbe, t, n);
      });
    },
    texte(g) {
      const t = [];
      if (!ov.bewegt) t.push({ text: 'Arrow keys or tap: guide Pip through the dark stable.', x: W / 2, y: 12, groesse: 6, farbe: '#e8dcc0' });
      for (const s of ov.schilder) {
        const a = ov.uhr - s.t0;
        t.push({ text: s.text, x: s.x, y: s.y - a * 10, groesse: 6, farbe: '#ffe08a', alpha: Math.min(1, (1.4 - a) * 2) });
      }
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
      if (ov.fertig || g.overlay !== ov) return;
      ov.uhr += dt;
      ov.schilder = ov.schilder.filter((s) => ov.uhr - s.t0 < 1.4);
      mausTakt(dt);
      if (g.blase || g.auswahl || g.beschaeftigt) return;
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
