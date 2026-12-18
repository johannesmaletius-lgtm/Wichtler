// Minispiel Socken-Memory (Kapitel 1): Auf dem Boden der Sockenkammer liegen Socken verdeckt.
// Auf jeder Sohle ist ein Zeichen aufgestickt (Stern, Baum, Glocke …). Zwei umdrehen: gleiche
// Zeichen sind ein Paar und kommen weg, sonst drehen sie sich wieder um. Alle Paare finden.
// Die Farben der Socken verraten nichts: Sortiert wird nach dem Zeichen auf der Sohle.
// Gesprochen wird hier nichts. Was Wichtler und Fips dazu sagen, steht in kapitel1.js
// (dort findet das Sprachskript die Sätze).
import { W, H, R, P, leinwand, umriss, zufall } from '../engine/pixel.js';
import { klang } from '../engine/klang.js';

// ---------- Zeichen auf den Sohlen (7 × 7) ----------

const ZEICHEN = {
  stern: ['...X...', '...X...', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', 'X.....X'],
  baum: ['...X...', '..XXX..', '.XXXXX.', '..XXX..', '.XXXXX.', 'XXXXXXX', '...B...'],
  glocke: ['...B...', '..XXX..', '.XXXXX.', '.XXXXX.', '.XXXXX.', 'XXXXXXX', '...B...'],
  herz: ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  flocke: ['X..X..X', '.X.X.X.', '..XXX..', 'XXX.XXX', '..XXX..', '.X.X.X.', 'X..X..X'],
  mond: ['..XXX..', '.XXX...', 'XXX....', 'XXX....', 'XXX....', '.XXX...', '..XXX..'],
  geschenk: ['.B...B.', '..B.B..', 'XXXBXXX', 'XXXBXXX', 'BBBBBBB', 'XXXBXXX', 'XXXBXXX'],
  zuckerstange: ['..XBX..', '.B...X.', '.X...B.', '.....X.', '.....B.', '.....X.', '.....B.'],
  kerze: ['...B...', '..BXB..', '...B...', '..XXX..', '..XXX..', '..XXX..', '.BBBBB.'],
};
const ZEICHEN_FARBEN = {
  stern: ['#d89a1a', '#d89a1a'], baum: ['#2f7a3c', '#7a4a2a'], glocke: ['#d89a1a', '#8a5a1a'],
  herz: ['#c8323c', '#c8323c'], flocke: ['#3d6db5', '#3d6db5'], mond: ['#b8902a', '#b8902a'],
  geschenk: ['#3f8f4a', '#c8323c'], zuckerstange: ['#c8323c', '#e8a0a8'], kerze: ['#c8323c', '#f0b020'],
};
export const SOCKEN_ZEICHEN = Object.keys(ZEICHEN);

// Sockenfarben wie im Sockenberg (hell, mittel, dunkel).
const FARBEN = [
  ['#e0545c', '#c8323c', '#8e2230'],
  ['#5aae62', '#3f8f4a', '#2a6234'],
  ['#5c8ad0', '#3d6db5', '#2a4a82'],
  ['#f2cc5a', '#e2b33c', '#a87e22'],
  ['#f2aac4', '#e58fb0', '#b2607e'],
  ['#ffffff', '#e8e0d0', '#b8ac98'],
  ['#9a7aba', '#7a5a9a', '#54406e'],
];

// ---------- Socke (24 × 28, mit Umriss 26 × 30) ----------

const SW = 24, SH = 28;
// Rechter Rand je Zeile: oben das Bein, unten der Fuß mit runder Spitze. Linker Rand: runde Ferse.
function rechts(j) {
  if (j <= 14) return 13;
  return [14, 16, 18, 20, 21, 22, 23, 23, 23, 23, 22, 21, 19][j - 15];
}
function links(j) { return j <= 24 ? 0 : j - 24; }
const drin = (i, j) => j >= 0 && j < SH && i >= links(j) && i <= rechts(j);

const sockenCache = {};
// farbe, akzent: Index in FARBEN. muster: 0 schlicht, 1 geringelt, 2 gepunktet, 3 bunte Ferse und Spitze.
// zeichen: null = von oben (verdeckt), sonst die Sohle mit diesem Zeichen (gespiegelt: umgedreht).
function sockeBild(farbe, akzent, muster, zeichen) {
  const key = [farbe, akzent, muster, zeichen].join('/');
  if (sockenCache[key]) return sockenCache[key];
  const m = FARBEN[farbe], a = FARBEN[akzent];
  const bund = farbe === 5 ? a : FARBEN[5];
  const { c, x } = leinwand(SW + 2, SH + 2);
  const sohle = !!zeichen;
  for (let j = 0; j < SH; j++) {
    for (let i = 0; i < SW; i++) {
      if (!drin(i, j)) continue;
      let f = m;
      const ferse = j >= 21 && i <= 4;
      const spitze = j >= 17 && i >= rechts(j) - 4;
      if ((muster === 1 && (j === 6 || j === 7 || j === 11 || j === 12)) || ((muster === 1 || muster === 3) && (ferse || spitze))) f = a;
      // Ton: links hell, rechts und unten dunkel, sonst mittel
      let ton = 1;
      if (!drin(i - 1, j)) ton = 0;
      if (!drin(i + 1, j) || !drin(i, j + 1)) ton = 2;
      let farbeHier = f[ton];
      if (j <= 3) farbeHier = bund[i % 2 === 0 ? 1 : 2]; // Bündchen gerippt
      if (j === 0 && i % 2 === 0) farbeHier = bund[0];
      if (muster === 2 && j > 4 && (i * 3 + j * 2) % 7 === 0 && ton === 1) farbeHier = a[0];
      if (sohle && j >= 18 && j <= 25 && i >= 3 && i <= rechts(j) - 3 && ton === 1 && (i + j) % 3 !== 0) farbeHier = f[2]; // Sohle etwas abgewetzt
      P(x, farbeHier, SW - i, j + 1); // die Sohle ist umgedreht, also gespiegelt; von oben ebenso
    }
  }
  if (!sohle) {
    // verdeckt: Socke liegt mit der Oberseite nach oben, Fuß nach rechts
    const { c: c2, x: x2 } = leinwand(SW + 2, SH + 2);
    x2.translate(SW + 2, 0); x2.scale(-1, 1); x2.drawImage(c, 0, 0);
    sockenCache[key] = umriss(c2, '#2a1a20');
    return sockenCache[key];
  }
  // Aufgestickter Flicken mit dem Zeichen, auf dem Bein (gespiegelt: rechts im Bild)
  const fx = SW - 12, fy = 5; // linke obere Ecke des Flickens 11 × 11 im gespiegelten Bild
  R(x, '#f4efe6', fx, fy + 1, 11, 9); R(x, '#f4efe6', fx + 1, fy, 9, 11);
  for (let k = 1; k < 10; k += 2) { P(x, '#c8b090', fx + k, fy); P(x, '#c8b090', fx + k, fy + 10); P(x, '#c8b090', fx, fy + k); P(x, '#c8b090', fx + 10, fy + k); }
  const [f1, f2] = ZEICHEN_FARBEN[zeichen];
  ZEICHEN[zeichen].forEach((zeile, j) => {
    for (let i = 0; i < 7; i++) {
      const z = zeile[i];
      if (z === 'X') P(x, f1, fx + 2 + i, fy + 2 + j);
      else if (z === 'B') P(x, f2, fx + 2 + i, fy + 2 + j);
    }
  });
  sockenCache[key] = umriss(c, '#2a1a20');
  return sockenCache[key];
}

// ---------- Boden ----------

const FELD = [10, 6, 300, 168];
const KNOPF_ZU = [252, 9, 52, 12];
const SPALTEN = 6, ZEILEN = 3;
const X0 = 18, Y0 = 26, ZELLE_B = 48, ZELLE_H = 48;

let bodenCache = null;
function bodenBild() {
  if (bodenCache) return bodenCache;
  const { c, x } = leinwand(W, H);
  const r = zufall(77);
  const [bx, by, bw, bh] = FELD;
  R(x, '#2a1a10', bx - 2, by - 2, bw + 4, bh + 4);
  // Dielen, längs
  for (let j = by; j < by + bh; j += 7) {
    R(x, j % 14 === 6 ? '#6a4428' : '#734a2c', bx, j, bw, 7);
    R(x, '#4a2c18', bx, j, bw, 1);
    let sx = bx + Math.floor(r() * 50);
    while (sx < bx + bw) { R(x, '#4a2c18', sx, j, 1, 7); R(x, '#86583a', sx + 1, j + 1, 1, 5); sx += 50 + Math.floor(r() * 60); }
    for (let k = 0; k < 10; k++) P(x, '#5a3a20', bx + Math.floor(r() * bw), j + 2 + Math.floor(r() * 4));
  }
  // Kopfleiste
  R(x, '#3a2416', bx, by, bw, 17);
  R(x, '#5e3c24', bx, by + 16, bw, 1);
  // Staubflocken und ein verlorener Faden
  for (let k = 0; k < 14; k++) P(x, '#9a7a5a', bx + 4 + Math.floor(r() * (bw - 8)), by + 20 + Math.floor(r() * (bh - 24)));
  bodenCache = c;
  return c;
}

const ZAHLWORT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

// ---------- Overlay ----------

// g.overlay wird gesetzt. Rückrufe (alle optional außer fertig):
//   fehl(g, { fehler, kannte })  zwei verschiedene umgedreht (kannte: das passende Gegenstück lag schon offen da)
//   paar(g, n)                   ein Paar gefunden (n = wie viele bisher)
//   fertig(g)                    alle Paare gefunden; das Overlay ist dann schon zu
//   zu(g)                        über „Close“ abgebrochen; der Fortschritt ist weg
export function sockenMemory(g, { paare = 9, fehl, paar, fertig, zu } = {}) {
  const zeichen = SOCKEN_ZEICHEN.slice(0, Math.min(paare, SOCKEN_ZEICHEN.length));
  const liste = [];
  for (const z of zeichen) liste.push(z, z);
  // mischen
  for (let i = liste.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [liste[i], liste[k]] = [liste[k], liste[i]];
  }
  const socken = liste.map((z, n) => {
    const sp = n % SPALTEN, ze = Math.floor(n / SPALTEN);
    const farbe = Math.floor(Math.random() * FARBEN.length);
    let akzent = Math.floor(Math.random() * FARBEN.length);
    if (akzent === farbe) akzent = (akzent + 3) % FARBEN.length;
    return {
      zeichen: z, farbe, akzent, muster: Math.floor(Math.random() * 4),
      x: X0 + sp * ZELLE_B + 11 + Math.floor(Math.random() * 9) - 4,
      y: Y0 + ze * ZELLE_H + 9 + Math.floor(Math.random() * 7) - 3,
      zustand: 'zu', dreh: -1, gesehen: false,
    };
  });

  const ov = {
    art: 'socken',
    zeiger: false,
    uhr: 0,
    offen: [],
    warten: null,
    fehler: 0,
    gefunden: 0,
    fertigGemeldet: false,
    sockeBei(x, y) {
      for (let i = socken.length - 1; i >= 0; i--) {
        const s = socken[i];
        if (s.zustand === 'weg' || s.zustand === 'paar') continue;
        if (x >= s.x - 2 && x < s.x + SW + 2 && y >= s.y - 2 && y < s.y + SH + 2) return i;
      }
      return -1;
    },
    knopf(x, y) { const [kx, ky, kw, kh] = KNOPF_ZU; return x >= kx && x < kx + kw && y >= ky && y < ky + kh; },
    umdrehen(s, zustand) { s.zustand = zustand; s.dreh = this.uhr; },
    // Eine wartende Auflösung sofort erledigen (wer schnell weiterklickt, muss nicht warten).
    aufloesen(g2) {
      const w = this.warten;
      if (!w) return;
      this.warten = null;
      this.offen = [];
      if (w.art === 'zurueck') for (const i of w.idx) this.umdrehen(socken[i], 'zu');
      else {
        for (const i of w.idx) socken[i].zustand = 'weg';
        if (this.gefunden >= zeichen.length) this.ende(g2);
      }
    },
    ende(g2) {
      if (this.fertigGemeldet) return;
      this.fertigGemeldet = true;
      if (g2.overlay === this) g2.overlay = null;
      if (fertig) fertig(g2);
    },
    klick(g2, x, y) {
      if (this.knopf(x, y)) {
        g2.overlay = null;
        if (zu) zu(g2);
        return;
      }
      const i = this.sockeBei(x, y);
      if (i < 0) return;
      if (socken[i].zustand !== 'zu') return;
      if (this.warten) this.aufloesen(g2);
      if (g2.overlay !== this) return;
      const s = socken[i];
      this.umdrehen(s, 'auf');
      klang.aufheben();
      this.offen.push(i);
      if (this.offen.length < 2) { s.gesehen = true; return; }
      const [a, b] = this.offen;
      const sa = socken[a], sb = socken[b];
      if (sa.zeichen === sb.zeichen) {
        sa.zustand = 'paar'; sb.zustand = 'paar';
        sa.dreh = sb.dreh = this.uhr;
        this.gefunden++;
        this.warten = { art: 'weg', bis: this.uhr + 0.7, idx: [a, b] };
        klang.geschafft();
        if (paar) paar(g2, this.gefunden);
      } else {
        // Lag das Gegenstück einer der beiden schon einmal offen da? Dann hätte man es wissen können.
        const kannte = [sa, sb].some((s1) => socken.some((s2) => s2 !== s1 && s2 !== sa && s2 !== sb && s2.zeichen === s1.zeichen && s2.gesehen && s2.zustand === 'zu'));
        this.fehler++;
        this.warten = { art: 'zurueck', bis: this.uhr + 1.3, idx: [a, b] };
        if (fehl) fehl(g2, { fehler: this.fehler, kannte });
      }
      s.gesehen = true;
    },
    takt(g2, dt) {
      this.uhr += dt;
      if (this.warten && this.uhr >= this.warten.bis) this.aufloesen(g2);
    },
    hover(g2) {
      const { x, y } = g2.maus;
      const i = this.sockeBei(x, y);
      this.zeiger = this.knopf(x, y) || (i >= 0 && socken[i].zustand === 'zu');
      return null;
    },
    loesen(g2) {
      for (const s of socken) s.zustand = 'weg';
      this.gefunden = zeichen.length;
      this.warten = null;
      this.ende(g2);
    },
    zeichne(x, g2) {
      x.save(); x.globalAlpha = 0.65; R(x, '#000', 0, 0, W, H); x.restore();
      x.drawImage(bodenBild(), 0, 0);
      const ueber = this.sockeBei(g2.maus.x, g2.maus.y);
      // Schatten zuerst, dann Socken
      for (const s of socken) if (s.zustand !== 'weg') { x.save(); x.globalAlpha = 0.25; R(x, '#1a0c06', s.x + 2, s.y + SH - 1, SW - 1, 3); x.restore(); }
      socken.forEach((s, i) => {
        if (s.zustand === 'weg') return;
        const offen = s.zustand !== 'zu';
        const k = s.dreh < 0 ? 1 : Math.min(1, (this.uhr - s.dreh) / 0.18);
        // Umdrehen: erst schmaler werden (alte Seite), dann breiter (neue Seite)
        const zeigeOffen = k < 0.5 ? !offen : offen;
        const bild = sockeBild(s.farbe, s.akzent, s.muster, zeigeOffen ? s.zeichen : null);
        const breite = Math.max(2, Math.round((SW + 2) * Math.abs(1 - 2 * k)));
        const hoch = (i === ueber && s.zustand === 'zu') ? 2 : (k < 1 ? 3 : 0);
        const bx = s.x - 1 + Math.round((SW + 2 - breite) / 2);
        x.drawImage(bild, 0, 0, SW + 2, SH + 2, bx, s.y - 1 - hoch, breite, SH + 2);
        if (s.zustand === 'paar') {
          // kurzes Funkeln um das Paar
          const f = Math.floor(this.uhr * 12) % 2;
          for (const [dx, dy] of [[-3, 2], [SW + 2, 4], [4, -4], [SW - 3, SH + 2], [-2, SH - 2]]) {
            P(x, f ? '#fff2b0' : '#e7b84a', s.x + dx, s.y + dy);
          }
        }
      });
      // Knopf „Close“
      const [kx, ky, kw, kh] = KNOPF_ZU;
      const kUeber = this.knopf(g2.maus.x, g2.maus.y);
      R(x, kUeber ? '#8a2a2a' : '#4a2e1c', kx, ky, kw, kh);
      R(x, kUeber ? '#a83a3a' : '#5e3c24', kx, ky, kw, 1);
      // Die gefundenen Paare als kleine Sockenpaare oben in der Leiste
      for (let n = 0; n < this.gefunden; n++) {
        const px = 150 + n * 11;
        for (const [dx, f] of [[0, '#c8b898'], [3, '#f4efe6']]) {
          R(x, f, px + dx, 10, 3, 6); R(x, f, px + dx, 15, 5, 2);
        }
      }
    },
    texte(g2) {
      const kUeber = this.knopf(g2.maus.x, g2.maus.y);
      const [kx, ky, kw, kh] = KNOPF_ZU;
      return [
        { text: 'Sort the socks', x: 18, y: 17, groesse: 7, farbe: '#ffe08a', ausrichtung: 'left', rand: false },
        { text: `Pairs: ${ZAHLWORT[this.gefunden] || this.gefunden} of ${ZAHLWORT[zeichen.length] || zeichen.length}`, x: 82, y: 17, groesse: 5.5, farbe: '#e8dcc0', ausrichtung: 'left', rand: false, fett: false },
        { text: 'Close', x: kx + kw / 2, y: ky + kh - 3, groesse: 6, farbe: kUeber ? '#ffe08a' : '#f4efe6', rand: false },
      ];
    },
    // Für Tests und das Durchlaufskript
    socken,
  };
  g.overlay = ov;
  return ov;
}
