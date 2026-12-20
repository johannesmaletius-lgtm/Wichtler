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
// Wäscheleine in der Kopfleiste: Jedes gefundene Paar hängt dort mit einer Klammer.
const LEINE = [94, 244, 10]; // von x, bis x, Höhe der Leine
const FLUG = 0.5;            // so lange fliegt ein Paar zur Leine
const FEIER = 1.8;           // so lange wird am Ende gefeiert, bevor das Memory zugeht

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
    // Astlöcher
    if (r() < 0.35) { const ax = bx + 8 + Math.floor(r() * (bw - 16)); R(x, '#4a2c18', ax, j + 3, 3, 2); P(x, '#86583a', ax + 1, j + 3); }
  }
  // Flickenteppich in der Mitte, unter den Socken
  const [tx, ty, tw, th] = [bx + 4, by + 21, bw - 8, bh - 25];
  R(x, '#2e2024', tx, ty, tw, th);
  // gedämpfte Flicken: Der Teppich soll die Socken nicht übertönen
  const flicken = ['#4a3232', '#36403a', '#3e3646', '#4a4232', '#363e4a', '#443440'];
  for (let j = ty + 2; j < ty + th - 2; j += 10) {
    for (let i = tx + 2; i < tx + tw - 2; i += 14) {
      const f = flicken[Math.floor(r() * flicken.length)];
      R(x, f, i, j, Math.min(13, tx + tw - 2 - i), Math.min(9, ty + th - 2 - j));
      for (let k = 0; k < 6; k++) P(x, '#00000022', i + Math.floor(r() * 12), j + Math.floor(r() * 8));
    }
  }
  // Fransen und Naht
  for (let i = tx; i < tx + tw; i += 2) { P(x, '#c8b090', i, ty - 1); P(x, '#c8b090', i, ty + th); }
  for (let i = tx + 1; i < tx + tw - 1; i += 3) { P(x, '#8a7a68', i, ty + 1); P(x, '#8a7a68', i, ty + th - 2); }
  // Kopfleiste
  R(x, '#3a2416', bx, by, bw, 17);
  R(x, '#5e3c24', bx, by + 16, bw, 1);
  // Staubflocken
  for (let k = 0; k < 14; k++) P(x, '#9a7a5a', bx + 4 + Math.floor(r() * (bw - 8)), by + 20 + Math.floor(r() * (bh - 24)));
  // Licht von oben: Ränder dunkler (Vignette)
  for (let k = 0; k < 8; k++) {
    x.save(); x.globalAlpha = 0.06;
    R(x, '#000', bx, by + 17 + bh - 17 - k * 2 - 2, bw, 2 + k * 2);
    R(x, '#000', bx, by + 17, 2 + k * 3, bh - 17);
    R(x, '#000', bx + bw - 2 - k * 3, by + 17, 2 + k * 3, bh - 17);
    x.restore();
  }
  // Pfosten der Wäscheleine
  for (const lx of [LEINE[0] - 4, LEINE[1] + 2]) { R(x, '#1e120a', lx, by + 2, 3, 13); R(x, '#6a4428', lx + 1, by + 2, 1, 13); }
  bodenCache = c;
  return c;
}

const SERIE = ['', 'Pair!', 'Two in a row!', 'Three in a row!', 'Four in a row!', 'Five in a row!', 'Unstoppable!'];

// Winzige Socke für die Wäscheleine (5 × 7), in den Farben der echten Socke.
const MINI = ['BBB..', 'BBB..', 'XXX..', 'XXX..', 'XXXX.', 'XXXXX', '.XXXX'];
function miniSocke(x, s, X, Y, spiegeln = false) {
  const m = FARBEN[s.farbe], bund = s.farbe === 5 ? FARBEN[s.akzent] : FARBEN[5];
  MINI.forEach((zeile, j) => {
    for (let i = 0; i < 5; i++) {
      const z = zeile[i];
      if (z === '.') continue;
      const rechtsRand = i === 4 || zeile[i + 1] === '.' || j === 6;
      const f = z === 'B' ? bund[1] : (rechtsRand ? m[2] : (i === 0 ? m[0] : m[1]));
      P(x, f, X + (spiegeln ? 4 - i : i), Y + j);
    }
  });
}

// Wo das n-te Paar auf der Leine hängt (linke Socke), und wie tief die Leine dort durchhängt.
function leinenPlatz(n, gesamt) {
  const [a, b, h] = LEINE;
  const u = (n + 0.5) / gesamt;
  const x = a + u * (b - a);
  return [Math.round(x - 5), Math.round(h + Math.sin(u * Math.PI) * 3)];
}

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
      zustand: 'zu', dreh: -1, gesehen: false, phase: Math.random() * 100,
      wackel: -9, flug: null,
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
    serie: 0,
    leine: [],          // je gefundenem Paar die beiden Socken, in der Reihenfolge des Findens
    schilder: [],       // aufsteigende Schriftzüge („Pair!“)
    konfetti: [],
    feier: null,        // Zeitpunkt, ab dem gefeiert wird (alle Paare gefunden)
    fertigGemeldet: false,
    sockeBei(x, y) {
      for (let i = socken.length - 1; i >= 0; i--) {
        const s = socken[i];
        if (s.zustand !== 'zu' && s.zustand !== 'auf') continue;
        if (x >= s.x - 2 && x < s.x + SW + 2 && y >= s.y - 2 && y < s.y + SH + 2) return i;
      }
      return -1;
    },
    knopf(x, y) { const [kx, ky, kw, kh] = KNOPF_ZU; return x >= kx && x < kx + kw && y >= ky && y < ky + kh; },
    umdrehen(s, zustand) { s.zustand = zustand; s.dreh = this.uhr; },
    schild(text, x, y, farbe = '#ffe08a', gross = false) {
      this.schilder.push({ text, x, y, t0: this.uhr, farbe, gross });
    },
    // Eine wartende Auflösung sofort erledigen (wer schnell weiterklickt, muss nicht warten).
    aufloesen(g2) {
      const w = this.warten;
      if (!w) return;
      this.warten = null;
      this.offen = [];
      if (w.art === 'zurueck') for (const i of w.idx) this.umdrehen(socken[i], 'zu');
      else this.losfliegen(w.idx);
    },
    // Ein Paar fliegt zur Wäscheleine. Angekommen hängt es dort (takt).
    losfliegen(idx) {
      const n = this.leine.length;
      const [lx, ly] = leinenPlatz(n, zeichen.length);
      idx.forEach((i, k) => {
        const s = socken[i];
        s.zustand = 'fliegt';
        s.flug = { t0: this.uhr, von: [s.x, s.y], nach: [lx + k * 5, ly + 1] };
      });
      this.leine.push({ idx, haengt: false, t: 0 });
      klang.wusch(0.03);
    },
    ende(g2) {
      if (this.fertigGemeldet) return;
      this.fertigGemeldet = true;
      if (g2.overlay === this) g2.overlay = null;
      if (fertig) fertig(g2);
    },
    klick(g2, x, y) {
      if (this.feier !== null) { this.ende(g2); return; }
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
      klang.wende();
      this.offen.push(i);
      if (this.offen.length < 2) { s.neu = !s.gesehen; s.gesehen = true; return; }
      const [a, b] = this.offen;
      const sa = socken[a], sb = socken[b];
      if (sa.zeichen === sb.zeichen) {
        sa.zustand = 'paar'; sb.zustand = 'paar';
        sa.dreh = sb.dreh = this.uhr;
        this.gefunden++;
        this.serie++;
        this.warten = { art: 'weg', bis: this.uhr + 0.75, idx: [a, b] };
        // Glück: Beide Socken lagen noch nie offen da, und trotzdem passen sie.
        const glueck = sa.neu && !sb.gesehen;
        const mx = (sa.x + sb.x) / 2 + SW / 2, my = Math.min(sa.y, sb.y) - 2;
        if (glueck && this.serie < 2) this.schild('Lucky!', mx, my, '#9ae8ff');
        else this.schild(SERIE[Math.min(this.serie, SERIE.length - 1)], mx, my, this.serie >= 3 ? '#ffb0e0' : '#ffe08a');
        klang.serie(this.serie);
        for (const s2 of [sa, sb]) this.funkenBei(s2.x + SW / 2, s2.y + SH / 2, 8 + this.serie * 3);
        if (paar) paar(g2, this.gefunden);
      } else {
        // Lag das Gegenstück einer der beiden schon einmal offen da? Dann hätte man es wissen können.
        const kannte = [sa, sb].some((s1) => socken.some((s2) => s2 !== s1 && s2 !== sa && s2 !== sb && s2.zeichen === s1.zeichen && s2.gesehen && s2.zustand === 'zu'));
        this.fehler++;
        this.serie = 0;
        sa.wackel = sb.wackel = this.uhr + 0.3;
        this.warten = { art: 'zurueck', bis: this.uhr + 1.3, idx: [a, b] };
        if (fehl) fehl(g2, { fehler: this.fehler, kannte });
      }
      s.gesehen = true;
    },
    funkenBei(x, y, n) {
      for (let k = 0; k < n; k++) {
        const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 40;
        this.konfetti.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, leben: 0.6 + Math.random() * 0.3, f: ['#fff2b0', '#ffe08a', '#ffffff'][k % 3], schwer: 60 });
      }
    },
    takt(g2, dt) {
      this.uhr += dt;
      if (this.warten && this.uhr >= this.warten.bis) this.aufloesen(g2);
      for (const p of this.leine) {
        if (p.haengt) { p.t += dt; continue; }
        const s = socken[p.idx[0]];
        if (this.uhr - s.flug.t0 >= FLUG) {
          p.haengt = true;
          for (const i of p.idx) socken[i].zustand = 'weg';
          klang.ping(this.leine.indexOf(p));
        }
      }
      for (const k of this.konfetti) { k.vy += k.schwer * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.leben -= dt; if (k.dreh !== undefined) k.dreh += dt * 9; }
      this.konfetti = this.konfetti.filter((k) => k.leben > 0 && k.y < H + 4);
      this.schilder = this.schilder.filter((s) => this.uhr - s.t0 < 1.3);
      // Alle Paare hängen: kurz feiern, dann ist das Memory fertig.
      if (this.feier === null && this.leine.length >= zeichen.length && this.leine.every((p) => p.haengt)) {
        this.feier = this.uhr;
        klang.jubel();
        this.schild('All pairs!', W / 2, 90, '#ffe08a', true);
        for (let k = 0; k < 120; k++) {
          this.konfetti.push({
            x: 14 + Math.random() * 292, y: 20 - Math.random() * 60, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 30,
            leben: 3, f: ['#e0545c', '#5aae62', '#5c8ad0', '#f2cc5a', '#f2aac4', '#ffffff', '#9a7aba'][k % 7], schwer: 18, dreh: Math.random() * 6,
          });
        }
      }
      if (this.feier !== null && this.uhr - this.feier > FEIER) this.ende(g2);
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
      for (const s of socken) if (s.zustand === 'zu' || s.zustand === 'auf' || s.zustand === 'paar') { x.save(); x.globalAlpha = 0.28; R(x, '#1a0c06', s.x + 2, s.y + SH - 1, SW - 1, 3); x.restore(); }
      socken.forEach((s, i) => {
        if (s.zustand === 'weg' || s.zustand === 'fliegt') return;
        const offen = s.zustand !== 'zu';
        const k = s.dreh < 0 ? 1 : Math.min(1, (this.uhr - s.dreh) / 0.18);
        // Umdrehen: erst schmaler werden (alte Seite), dann breiter (neue Seite)
        const zeigeOffen = k < 0.5 ? !offen : offen;
        const bild = sockeBild(s.farbe, s.akzent, s.muster, zeigeOffen ? s.zeichen : null);
        const breite = Math.max(2, Math.round((SW + 2) * Math.abs(1 - 2 * k)));
        // Hochheben beim Drüberfahren; ab und zu zuckt eine verdeckte Socke, als wollte sie weglaufen.
        const zuckt = s.zustand === 'zu' && Math.sin(this.uhr * 0.9 + s.phase) > 0.985;
        let hoch = (i === ueber && s.zustand === 'zu') ? 2 : (k < 1 ? 3 : 0);
        if (zuckt) hoch += 1;
        if (s.zustand === 'paar') hoch = 2 + Math.round(Math.abs(Math.sin((this.uhr - s.dreh) * 9)) * 2);
        // Falsch: kurz den Kopf schütteln
        const w = this.uhr - s.wackel;
        const dx = w >= 0 && w < 0.35 ? Math.round(Math.sin(w * 55) * 1.5) : 0;
        const bx = s.x - 1 + Math.round((SW + 2 - breite) / 2) + dx;
        x.drawImage(bild, 0, 0, SW + 2, SH + 2, bx, s.y - 1 - hoch, breite, SH + 2);
        if (i === ueber && s.zustand === 'zu') {
          // heller Rand oben links: die Socke unter dem Zeiger
          x.save(); x.globalAlpha = 0.35; R(x, '#fff8e0', s.x + 1, s.y - 1 - hoch, 12, 1); x.restore();
        }
        if (s.zustand === 'paar') {
          // Funkeln um das Paar
          const f = Math.floor(this.uhr * 12) % 2;
          for (const [ddx, ddy] of [[-3, 2], [SW + 2, 4], [4, -4], [SW - 3, SH + 2], [-2, SH - 2]]) {
            P(x, f ? '#fff2b0' : '#e7b84a', s.x + ddx, s.y + ddy - hoch);
          }
        }
      });
      // Wäscheleine mit Klammern; gefundene Paare hängen daran und schaukeln
      const [la, lb, lh] = LEINE;
      for (let i = la - 2; i <= lb + 2; i++) {
        const u = (i - la) / (lb - la);
        P(x, '#d8c8a8', i, lh + Math.round(Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 3));
      }
      for (let n = 0; n < zeichen.length; n++) {
        const [px, py] = leinenPlatz(n, zeichen.length);
        const p = this.leine[n];
        if (!p || !p.haengt) { P(x, '#5e3c24', px + 4, py); continue; } // leerer Platz: nur ein Knoten
        const schauk = Math.round(Math.sin(p.t * 5 + n) * Math.max(0, 1 - p.t / 2.5));
        miniSocke(x, socken[p.idx[0]], px + schauk, py + 1);
        miniSocke(x, socken[p.idx[1]], px + 5 + schauk, py + 1, true);
        R(x, '#a87a4a', px + 4, py - 1, 2, 3); P(x, '#d8a870', px + 4, py - 1);
      }
      // fliegende Paare: werden auf dem Weg zur Leine kleiner
      for (const s of socken) {
        if (s.zustand !== 'fliegt') continue;
        const u = Math.min(1, (this.uhr - s.flug.t0) / FLUG);
        const e = u * u * (3 - 2 * u);
        const fx = s.flug.von[0] + (s.flug.nach[0] - s.flug.von[0]) * e;
        const fy = s.flug.von[1] + (s.flug.nach[1] - s.flug.von[1]) * e - Math.sin(u * Math.PI) * 16;
        const gr = 1 - e * 0.78;
        x.drawImage(sockeBild(s.farbe, s.akzent, s.muster, s.zeichen), Math.round(fx), Math.round(fy), Math.max(3, Math.round((SW + 2) * gr)), Math.max(4, Math.round((SH + 2) * gr)));
      }
      // Funken und Konfetti
      for (const k of this.konfetti) {
        x.save(); x.globalAlpha = Math.min(1, k.leben * 2);
        if (k.dreh !== undefined) {
          const breit = Math.abs(Math.cos(k.dreh)) > 0.4 ? 2 : 1;
          R(x, k.f, k.x, k.y, breit, 2);
        } else P(x, k.f, k.x, k.y);
        x.restore();
      }
      // Knopf „Close“
      const [kx, ky, kw, kh] = KNOPF_ZU;
      const kUeber = this.knopf(g2.maus.x, g2.maus.y);
      R(x, kUeber ? '#8a2a2a' : '#4a2e1c', kx, ky, kw, kh);
      R(x, kUeber ? '#a83a3a' : '#5e3c24', kx, ky, kw, 1);
    },
    texte(g2) {
      const kUeber = this.knopf(g2.maus.x, g2.maus.y);
      const [kx, ky, kw, kh] = KNOPF_ZU;
      const tx = [
        { text: 'Sort the socks', x: 18, y: 17, groesse: 7, farbe: '#ffe08a', ausrichtung: 'left', rand: false },
        { text: 'Close', x: kx + kw / 2, y: ky + kh - 3, groesse: 6, farbe: kUeber ? '#ffe08a' : '#f4efe6', rand: false },
      ];
      for (const s of this.schilder) {
        const alter = this.uhr - s.t0;
        const gross = s.gross ? 14 : 7;
        tx.push({ text: s.text, x: s.x, y: s.y - alter * (s.gross ? 6 : 14), groesse: gross * (alter < 0.12 ? 0.7 + alter * 2.5 : 1), farbe: s.farbe, alpha: Math.min(1, (1.3 - alter) * 2.5) });
      }
      return tx;
    },
    // Für Tests und das Durchlaufskript
    socken,
  };
  g.overlay = ov;
  return ov;
}
