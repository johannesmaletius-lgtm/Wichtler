// Minispiel Drechseln (Kapitel 2, Schmiede): Ein ganzer Holzklotz dreht sich auf der Drechselbank.
// Der Spieler führt vier Werkzeuge und nimmt Holz ab, bis die Form der gestrichelten Linie folgt:
//   1 Schruppröhre   breit und schnell, trägt viel ab, ist aber grob (kann nichts Feines)
//   2 Röhre          rund, für Wölbungen und Schultern
//   3 Schrägmeißel   schmal und genau, für Rillen und die letzte Linie, aber heikel
//   4 Schleifpapier  glättet nur die letzten Reste bis genau auf die Linie, kann nichts verderben
// Jeder Zug nimmt nur begrenzt Holz ab (Biss), also braucht es viele Züge. Die Schneide sitzt genau
// dort, wo die Maus ist: Es gibt keine Führung mehr. Zu tief geschnitten ist zu tief, das Holz
// wächst nicht nach. Wer so viel verdirbt, dass die Form nicht mehr zu schaffen ist, bekommt einen
// neuen Klotz.
//
// Steuerung: Klicken oder ziehen; 1 bis 4 wählen das Werkzeug; Pfeiltasten bewegen die Schneide,
// Leertaste schneidet, Enter prüft. Gesprochen wird nur in kapitel2.js (Rückrufe), damit
// tools/sprachskript.py alle Sätze findet; hier stehen nur Anzeige-Texte.
import { W, H, R, P, kreis, linie, zufall, leinwand } from '../engine/pixel.js';
import { klang } from '../engine/klang.js';

const X0 = 56;          // linkes Ende des Werkstücks
const LANG = 208;       // Länge in Pixeln (eine Spalte pro Pixel)
const ACHSE = 83;       // Drehachse
const R0 = 24;          // Radius des rohen Klotzes
const TOL = 1.2;        // so genau muss eine Spalte passen (Spielpixel, ein Pixel sind vier auf dem Bildschirm)
const TEMPO = 130;      // Pixel Holz pro Sekunde, die die Schneide abnimmt
const GUT = 0.85;       // so viel der Form muss passen
const STERNE = [GUT, 0.93, 0.975]; // ab so viel passender Form gibt es einen, zwei, drei Sterne
const VON_SELBST = 0.99;           // so genau: Die Bank meldet das Teil von selbst als fertig

// Die vier Werkzeuge. halb: halbe Breite der Schneide, biss: so viel Radius nimmt ein Zug höchstens ab,
// kante: wie die Schneide zu den Seiten hin ansteigt, schleif: nimmt nur Holz bis knapp über der Linie
// (reich) und nie tiefer als die Linie.
const WERKZEUGE = [
  { name: 'Rough gouge', halb: 12, biss: 7, kante: (d, h) => Math.max(0, d - h + 3) ** 2 * 0.45 },
  { name: 'Gouge', halb: 6, biss: 3.5, kante: (d, h) => (d / h) ** 2 * 3 },
  { name: 'Skew chisel', halb: 2, biss: 1.8, kante: (d, h) => (d / h) ** 2 * 1.2 },
  { name: 'Sandpaper', halb: 5, biss: 0.6, kante: () => 0, schleif: true, reich: 2.0 },
];
const LOB = ['Good!', 'Very fine!', 'Masterpiece!'];

// Die drei Teile: Stützpunkte [Anteil der Länge, Radius], dazwischen weich verbunden.
export const FORMEN = [
  { name: 'the handle', punkte: [[0, 9], [0.06, 9], [0.09, 13], [0.3, 19], [0.55, 20], [0.8, 16], [0.93, 13], [1, 10]] },
  { name: 'the strut', punkte: [[0, 11], [0.07, 11], [0.1, 18], [0.17, 18], [0.21, 9], [0.5, 12], [0.79, 9], [0.83, 18], [0.9, 18], [0.93, 11], [1, 11]] },
  { name: 'the peg', punkte: [[0, 13], [0.05, 20], [0.24, 20], [0.3, 15], [0.36, 7], [0.95, 6], [1, 4]] },
];

function profil(punkte) {
  const t = new Array(LANG);
  for (let i = 0; i < LANG; i++) {
    const u = i / (LANG - 1);
    let k = 0;
    while (k < punkte.length - 2 && punkte[k + 1][0] < u) k++;
    const [u0, r0] = punkte[k], [u1, r1] = punkte[k + 1];
    const s = u1 > u0 ? Math.min(1, Math.max(0, (u - u0) / (u1 - u0))) : 0;
    const w = s * s * (3 - 2 * s); // weich, ohne Knick an den Stützpunkten
    t[i] = r0 + (r1 - r0) * w;
  }
  return t;
}

const MINT = '#78f6c1', GOLD = '#ffe476', ROT = '#ff795f', TINTE = '#180f1c';
const PROFILE = FORMEN.map((f) => profil(f.punkte));
const begrenze = (v, min, max) => Math.max(min, Math.min(max, v));

function ziel(x, y, t) {
  if (!Number.isFinite(x + y)) return null;
  const radius = Math.abs(y - ACHSE);
  if (x < X0 - 4 || x > X0 + LANG + 4 || radius > R0 + 6) return null;
  const i = begrenze(Math.round(x - X0), 0, LANG - 1);
  const delta = radius - t[i];
  return { i, c: radius, delta, seite: y < ACHSE ? -1 : 1, gefahr: delta < -TOL };
}

// optionen: start (erstes Teil), sterne (schon verdiente Sterne je Teil), teilFertig(g, nr, sterne)
// und alleFertig(g) als async-Rückrufe für die Szenen, dazu zuTief(g), nochNicht(g), kaputt(g) für Sprüche.
export function drechselbankOeffnen(g, optionen) {
  const hintergrund = leinwand(W, H);
  werkstatt(hintergrund.x);
  const ov = {
    art: 'drechseln',
    zeiger: true,
    nr: optionen.start || 0,
    r: null, t: null, kerbe: null,
    hintergrund: hintergrund.c,
    tasten: {},
    tastatur: false,
    letzteMaus: [-1, -1],
    spaene: [], haufen: [],
    zuTiefGesagt: false,
    fertig: false,     // Teil gerade geschafft (Bank läuft aus)
    dreh: 0, tempo: 1,
    surrZeit: 0,
    wackel: 0,
    uhr: 0,
    sterne: (optionen.sterne || []).slice(0, FORMEN.length),
    meldung: null,     // { t0, sterne }: die Wertung des gerade fertigen Teils
    staub: Array.from({ length: 24 }, () => ({ x: 40 + Math.random() * 240, y: 46 + Math.random() * 100, ph: Math.random() * 6 })),

    neu(nr) {
      this.nr = nr;
      this.t = PROFILE[nr];
      this.cursor = [X0 + 5, ACHSE + this.t[5]];
      this.soll = new Array(LANG).fill(R0);
      this.schnitt = false;
      this.besterRang = 0;
      this.fokus = this.vorher = null;
      this.werkzeug = 0;
      this.anfang = null;
      this.begrenztBis = 0;
      this.tasten = {};
      this.tastatur = false;
      this.r = new Array(LANG).fill(R0);
      this.kerbe = new Array(LANG).fill(false);
      this.zuTiefGesagt = false;
      this.fertig = false;
      this.meldung = null;
      this.tempo = 1;
      // Ein neuer Klotz wird erst geschnitten, wenn man einmal losgelassen hat: Sonst frisst ein
      // noch gedrückter Meißel gleich den nächsten Klotz.
      this.sperre = true;
    },

    // Anteil der Spalten, die passen, und Anteil, der noch zu schaffen wäre
    wertung() {
      let gut = 0, moeglich = 0, zuviel = 0;
      for (let i = 0; i < LANG; i++) {
        const d = this.r[i] - this.t[i];
        if (Math.abs(d) <= TOL) gut++;
        if (d >= -TOL) moeglich++;
        if (d > TOL) zuviel++;
      }
      return { gut: gut / LANG, moeglich: moeglich / LANG, zuviel: zuviel / LANG };
    },

    frei(g2) { return !g2.blase && !g2.beschaeftigt && !g2.auswahl && !this.fertig; },

    knoepfe() {
      return [
        ...WERKZEUGE.map((w, n) => [`werk${n}`, 6 + n * 78, 149, 74, 14, `${n + 1}  ${w.name}`]),
        ['zu', 14, 165, 64, 13, 'Leave'],
        ['neu', 90, 165, 86, 13, 'New block'],
        ['pruefen', 188, 165, 118, 13, this.wertung().gut >= GUT ? 'Finish piece' : `Finish at ${Math.round(GUT * 100)}%`],
      ];
    },
    knopfBei(x, y) {
      const k = this.knoepfe().find(([, bx, by, bw, bh]) => x >= bx && x < bx + bw && y >= by && y < by + bh);
      return k ? k[0] : null;
    },

    klick(g2, x, y) {
      if (!this.frei(g2)) return;
      const k = this.knopfBei(x, y);
      if (k && k.startsWith('werk')) { this.waehle(+k.slice(4)); return; }
      if (k === 'zu') { g2.overlay = null; return; }
      if (k === 'neu') { this.neu(this.nr); klang.aufheben(); return; }
      if (k === 'pruefen') return this.pruefen(g2);
      // Ein Trackpad-Tipp kann zwischen zwei Bildern liegen. Den ersten Schnitt
      // direkt vormerken. Der Takt führt ihn auch nach dem Loslassen zu Ende.
      const p = ziel(x, y, this.t);
      if (p) {
        this.tastatur = false;
        this.sperre = false;
        this.vorher = null;
        this.ansetzen(p, 0);
      }
    },
    waehle(n) {
      if (n === this.werkzeug || !WERKZEUGE[n]) return;
      this.werkzeug = n;
      this.vorher = null; // ein neues Werkzeug beginnt einen neuen Zug
      klang.ping?.(1);
    },

    // Welches Werkzeug jetzt dran ist, je nachdem, wie viel Holz noch zu viel steht.
    empfehlung() {
      let grob = 0, mittel = 0, fein = 0;
      for (let i = 0; i < LANG; i++) {
        const d = this.r[i] - this.t[i];
        if (d > 7) grob++;
        else if (d > 3) mittel++;
        else if (d > TOL) fein++;
      }
      if (grob > LANG * 0.03) return 0;
      if (mittel > LANG * 0.03) return 1;
      if (fein > LANG * 0.015) return 2;
      return 3;
    },

    pruefen(g2) {
      if (!this.frei(g2)) return;
      const w = this.wertung();
      if (w.gut >= GUT) return this.geschafft(g2);
      klang.nein();
      if (w.moeglich < GUT) return this.verdorben(g2);
      g2.aktion(() => optionen.nochNicht(g2));
    },

    verdorben(g2) {
      this.wackel = 0.4;
      g2.aktion(async () => {
        await optionen.kaputt(g2);
        if (g2.overlay === this) this.neu(this.nr);
      });
    },

    geschafft(g2, alle = false) {
      this.fertig = true;
      const gut = this.wertung().gut;
      const sterne = STERNE.filter((k) => gut >= k).length || 1;
      this.sterne[this.nr] = Math.max(this.sterne[this.nr] || 0, sterne);
      this.meldung = { t0: this.uhr, sterne };
      if (sterne === 3) klang.jubel(); else klang.geschafft();
      for (let k = 0; k < sterne * 12; k++) {
        this.spaene.push({ x: X0 + Math.random() * LANG, y: ACHSE - 20 + Math.random() * 40, vx: (Math.random() - 0.5) * 80, vy: -60 - Math.random() * 60, leben: 1.4, f: 3 + (k % 2) });
      }
      g2.aktion(async () => {
        let nr = this.nr;
        await Promise.all([optionen.teilFertig(g2, nr, sterne), alle ? null : g2.warte(1.7)]);
        while (alle && nr + 1 < FORMEN.length) { nr++; this.sterne[nr] = 3; await optionen.teilFertig(g2, nr, 3); }
        if (nr + 1 < FORMEN.length) {
          if (g2.overlay === this) this.neu(nr + 1);
          return;
        }
        if (g2.overlay === this) g2.overlay = null;
        await optionen.alleFertig(g2);
      });
    },

    // Testhilfe: das Teil (und alle weiteren) sofort fertig
    loesen(g2) {
      if (this.fertig) return;
      this.r = this.t.slice();
      this.geschafft(g2, true);
    },

    taste(g2, key, unten) {
      const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'o', ArrowDown: 'u', a: 'l', d: 'r', w: 'o', s: 'u', ' ': 'x' }[key];
      if (k) { this.tasten[k] = unten; if (unten) this.tastatur = true; return true; }
      if (key >= '1' && key <= '4') { if (unten) this.waehle(+key - 1); return true; }
      if (key === 'Enter' && unten) { this.pruefen(g2); return true; }
      return false;
    },

    takt(g2, dt) {
      if (g2.overlay !== this) return;
      this.uhr += dt;
      this.dreh += dt * 2.4 * this.tempo;
      if (this.fertig) this.tempo = Math.max(0, this.tempo - dt * 0.9);
      this.wackel = Math.max(0, this.wackel - dt);
      this.surrZeit = Math.max(0, this.surrZeit - dt);
      const m = g2.maus;
      if (m.x !== this.letzteMaus[0] || m.y !== this.letzteMaus[1]) {
        this.tastatur = false;
        this.letzteMaus = [m.x, m.y];
      }
      if (this.tastatur && this.frei(g2)) {
        const k = this.tasten;
        this.cursor[0] = begrenze(this.cursor[0] + ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * 80 * dt, X0, X0 + LANG - 1);
        this.cursor[1] = begrenze(this.cursor[1] + ((k.u ? 1 : 0) - (k.o ? 1 : 0)) * 26 * dt, ACHSE, ACHSE + R0 + 5);
      }
      const unten = this.tastatur ? this.tasten.x : m.unten;
      if (!unten) this.sperre = false;
      if (!this.frei(g2)) this.sperre = true;
      const p = this.tastatur ? ziel(...this.cursor, this.t) : ziel(m.x, m.y, this.t);
      this.fokus = p;
      const schneidet = p && unten && !this.sperre;
      if (schneidet) this.ansetzen(p);
      else this.vorher = null;
      if (this.frei(g2)) {
        this.schneide(g2, dt);
        const gut = this.wertung().gut;
        const rang = STERNE.filter((k) => gut >= k).length;
        if (rang > this.besterRang) {
          this.besterRang = rang;
          klang.kling();
        }
        if (!schneidet && !this.schnitt && this.frei(g2) && gut >= VON_SELBST) this.geschafft(g2);
      }
      for (const s of this.spaene) {
        s.vy += 220 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.leben -= dt;
        if (s.y >= 130 && s.f < 3) {
          s.leben = 0;
          if (this.haufen.length >= 100) this.haufen.shift();
          this.haufen.push([Math.round(s.x), 128 + Math.floor(Math.random() * 5), s.f]);
        }
      }
      this.spaene = this.spaene.filter((s) => s.leben > 0);
    },

    // Die Schneide sitzt genau dort, wo der Zeiger ist (Radius c): keine Führung, kein Einrasten.
    // Ein Zug nimmt höchstens den Biss des Werkzeugs ab; wer tiefer will, muss noch einmal drüber.
    ansetzen(p) {
      const w = WERKZEUGE[this.werkzeug];
      if (!this.vorher) this.anfang = this.r.slice();
      const von = this.vorher || p;
      this.vorher = p;
      this.seite = p.seite;
      const n = Math.max(1, Math.abs(p.i - von.i));
      for (let j = 1; j <= n; j++) {
        const i = Math.round(von.i + (p.i - von.i) * j / n);
        const c = von.c + (p.c - von.c) * j / n;
        for (let k = Math.max(0, i - w.halb); k <= Math.min(LANG - 1, i + w.halb); k++) {
          let tiefe = c + w.kante(Math.abs(k - i), w.halb);
          if (w.schleif) {
            if (this.anfang[k] - this.t[k] > w.reich) continue;
            tiefe = Math.max(tiefe, this.t[k]);
          }
          const grenze = this.anfang[k] - w.biss;
          if (tiefe < grenze) {
            if (this.r[k] > grenze) this.begrenztBis = this.uhr + 0.7;
            tiefe = grenze;
          }
          this.soll[k] = Math.min(this.soll[k], Math.max(2, tiefe));
        }
      }
    },

    schneide(g2, dt) {
      let kerbe = false;
      this.schnitt = false;
      const stellen = [];
      for (let i = 0; i < LANG; i++) {
        if (this.r[i] <= this.soll[i]) continue;
        this.r[i] = Math.max(this.soll[i], this.r[i] - TEMPO * dt);
        stellen.push(i);
        this.schnitt = true;
        if (this.r[i] < this.t[i] - TOL && !this.kerbe[i]) {
          this.kerbe[i] = true;
          kerbe = true;
        }
      }
      if (!this.schnitt) return;
      if (this.surrZeit <= 0) { klang.surren(); this.surrZeit = 0.55; }
      for (let k = 0; k < Math.min(5, stellen.length) && this.spaene.length < 85; k++) {
        const i = stellen[Math.floor(Math.random() * stellen.length)];
        this.spaene.push({
          x: X0 + i, y: ACHSE + this.seite * this.r[i],
          vx: (Math.random() - 0.32) * 90, vy: -22 - Math.random() * 70, leben: 1.4,
          f: Math.floor(Math.random() * 3), rot: Math.floor(Math.random() * 4),
        });
      }
      if (kerbe) {
        this.wackel = 0.18;
        if (this.wertung().moeglich < GUT) return this.verdorben(g2);
        if (!this.zuTiefGesagt) {
          this.zuTiefGesagt = true;
          klang.nein();
          g2.aktion(() => optionen.zuTief(g2));
        }
      }
    },

    zeichne(x, g2, t) { zeichneBank(x, g2, t, this); },

    texte(g2) {
      const w = this.wertung();
      const p = this.fokus;
      const naechsterStern = STERNE.find((schwelle) => schwelle > w.gut);
      const tx = [];
      const schreibe = (text, x, y, groesse, farbe = '#fff0c8', ausrichtung = 'center') =>
        tx.push({ text, x, y, groesse, farbe, ausrichtung, rand: false });
      schreibe("Anvil’s lathe", 26, 16, 9.5, '#ffdda0', 'left');
      schreibe(`${Math.floor(w.gut * 100)}%`, 305, 16, 9, w.gut >= GUT ? MINT : '#ffdda0', 'right');
      const name = FORMEN[this.nr].name.slice(4);
      if (!this.fertig) schreibe(`${this.nr + 1} / 3   ·   ${name[0].toUpperCase() + name.slice(1)}`, 160, 43, 8);
      if (this.meldung) {
        schreibe(this.nr === 2 ? 'All three pieces are ready!' : LOB[this.meldung.sterne - 1], 160, 162, 10, GOLD);
      } else {
        const warnung = p?.gefahr && this.frei(g2);
        const werk = WERKZEUGE[this.werkzeug];
        const rat = ['the rough gouge (1) to take off the bulk', 'the gouge (2) for the curves', 'the skew chisel (3) to trace the line', 'sandpaper (4) for the last bits'][this.empfehlung()];
        const hilfe = warnung && !werk.schleif ? 'Too deep! Stay on or above the gold line.'
          : this.begrenztBis > this.uhr ? 'This tool only takes so much per pass. Go over it again.'
          : this.tastatur ? 'Arrows to aim   ·   Space to cut   ·   1-4 tools   ·   Enter to finish'
          : !naechsterStern ? 'Three stars! Finish your piece.'
          : w.gut >= GUT && w.moeglich < naechsterStern ? 'Ready! Finish now or try a fresh block.'
          : w.gut >= GUT ? `Ready! Finish now or aim for ${Math.round(naechsterStern * 100)}% to earn another star.`
          : this.r.every((v) => v > R0 - 0.3) ? 'A whole block. Wear it down to the gold line, tool by tool. Start with the rough gouge (1).'
          : `Green means it fits. Next: ${rat}.`;
        schreibe(hilfe, 160, 144, 6.8, warnung && !werk.schleif ? ROT : '#ffe5bc');
        for (const [id, bx, by, bw, bh, name] of this.knoepfe()) {
          const bereit = id === 'pruefen' && w.gut >= GUT;
          const gewaehlt = id === `werk${this.werkzeug}`;
          if (id.startsWith('werk')) schreibe(name, bx + bw / 2 + 5, by + bh / 2 + 2.4, 6.4, gewaehlt ? '#fff3b8' : '#f5dcb4');
          else schreibe(name, bx + bw / 2, by + bh / 2 + 2.6, 7.6, bereit ? '#102d29' : '#fff1cb');
        }
      }
      return tx;
    },
  };
  ov.neu(ov.nr);
  g.overlay = ov;
  return ov;
}

// ---------- Zeichnen ----------

const MESSING = ['#fae49b', '#d99945', '#99532b', '#653027'];
const STAHL = ['#d3dee0', '#8699a4', '#495469', '#272037'];
const LACK = ['#77ae9c', '#326262', '#244044', '#15232e'];
const NUSS = ['#db8a50', '#9d5133', '#643028', '#381d22'];

function leiste(x, a, b, w, h, farben) {
  R(x, TINTE, a - 1, b - 1, w + 2, h + 2);
  R(x, farben[2], a, b, w, h);
  R(x, farben[1], a, b, w, Math.ceil(h * 0.43));
  R(x, farben[0], a, b, w, 1);
  R(x, farben[3], a, b + h - 1, w, 1);
}

function schild(x, a, b, w, h, rand, farbe) {
  for (const [k, f] of [TINTE, rand, farbe].entries()) {
    R(x, f, a + k + 2, b + k, w - 4 - 2 * k, h - 2 * k);
    R(x, f, a + k, b + k + 2, w - 2 * k, h - 4 - 2 * k);
    R(x, f, a + k + 1, b + k + 1, w - 2 - 2 * k, h - 2 - 2 * k);
  }
  for (const i of [a + 4, a + w - 6]) {
    R(x, '#663528', i, b + h / 2 - 1, 2, 3);
    R(x, '#ffdc89', i, b + h / 2 - 1, 2, 1);
  }
}

function licht(x, a, b, radius, farbe) {
  const verlauf = x.createRadialGradient(a, b, 0, a, b, radius);
  verlauf.addColorStop(0, farbe);
  verlauf.addColorStop(1, farbe.slice(0, 7) + '00');
  R(x, verlauf, a - radius, b - radius, radius * 2, radius * 2);
}

function funke(x, a, b, r, f) {
  R(x, f, a - r, b, 2 * r + 1, 1);
  R(x, f, a, b - r, 1, 2 * r + 1);
  P(x, '#ffffdb', a, b);
}

// Der Hintergrund wird pro Besuch einmal gemalt.
function werkstatt(x) {
  const z = zufall(245);
  R(x, '#201424', 0, 0, W, H);
  for (let j = 0; j < 11; j++) {
    for (let i = (j % 2) * -10; i < W; i += 21) {
      R(x, z() < 0.5 ? '#39212b' : '#311e2a', i, 24 + j * 9, 20, 8);
      R(x, '#482932', i + 1, 24 + j * 9, 18, 1);
    }
  }
  // Esse mit gemauertem Rundbogen.
  for (const [r, f] of [[43, '#170f1c'], [40, '#573038'], [32, '#301725'], [29, '#9a3921']]) {
    kreis(x, f, 42, 72, r);
    R(x, f, 42 - r, 72, r * 2 + 1, 42);
  }
  for (let k = 0; k <= 10; k++) {
    const u = Math.PI * k / 10;
    linie(x, '#2b1923', 42 + Math.cos(u) * 32, 72 - Math.sin(u) * 32, 42 + Math.cos(u) * 40, 72 - Math.sin(u) * 40);
  }
  licht(x, 42, 68, 61, '#ff782d95');
  // Fenster mit Mond und verschneiten Fichten.
  schild(x, 233, 27, 74, 69, '#865045', '#201c32');
  for (let i = 0; i < 6; i++) R(x, ['#252244', '#343465', '#424b82', '#556c99', '#7498b0', '#c4e7e6'][i], 237, 30 + i * 7, 66, 7);
  for (let i = 0; i < 42; i++) P(x, '#c2ebed', 238 + z() * 63, 31 + z() * 25);
  licht(x, 271, 42, 16, '#99e8ff55');
  kreis(x, '#fff1be', 271, 42, 7);
  kreis(x, '#373c6a', 268, 40, 6);
  for (const [a, b] of [[244, 36], [253, 45], [260, 42], [276, 53], [285, 42], [294, 35]]) {
    for (let j = 0; j < 6; j++) {
      for (let h = 0; h <= j + 2; h++) {
        const r = Math.floor(h * 0.92);
        R(x, h < 2 ? '#a5ced6' : '#17263d', a - r, b + j * 4 + h, 2 * r + 1, 1);
      }
    }
  }
  for (const i of [257, 281]) R(x, '#261a2a', i, 30, 3, 43);
  R(x, '#261a2a', 237, 51, 66, 2);
  // Werkzeugwand, Zangen und Hämmer.
  leiste(x, 85, 32, 140, 6, NUSS);
  for (const a of [93, 110, 202, 217]) {
    leiste(x, a - 1, 35, 3, 22, NUSS);
    if (a === 93 || a === 217) leiste(x, a - 6, 39, 13, 7, STAHL);
    else {
      leiste(x, a - 2, 45, 5, 10, STAHL);
      leiste(x, a - 3, 44, 7, 3, MESSING);
    }
    P(x, GOLD, a, 34);
  }
  // Tannengirlande und kleine Lichter.
  for (let i = 0; i < W; i++) {
    const y = 24 + Math.round(6 * Math.sin(i * Math.PI / 80) ** 2);
    for (let j = 0; j < 4; j++) {
      const a = i + z() * 5 - 2, b = y + z() * 5 - 2;
      linie(x, ['#12222a', '#143533', '#275047', '#427050'][j], i, y - 2, a, b);
    }
    if (i % 16 === 7) {
      kreis(x, '#962b32', i, y + 2, 2);
      P(x, '#ff7153', i, y + 1);
    }
  }
  for (let i = 0; i < W; i += 16) {
    const y = 26 + Math.round(6 * Math.sin(i * Math.PI / 80) ** 2);
    licht(x, i, y, 7, '#ff9738ab');
    R(x, GOLD, i, y, 2, 2);
    P(x, '#fffacc', i, y);
  }
  // Bohlen mit Kerben.
  for (let i = 0; i < 7; i++) leiste(x, 0, 112 + i * 11, W, 10, NUSS);
  for (let i = 0; i < 450; i++) R(x, z() > 0.5 ? '#f5ae5d33' : '#23111c55', z() * W, 114 + z() * 65, z() * 17, 1);
  R(x, '#1b1020bb', 0, 54, W, 58);
  leiste(x, 7, 119, 306, 9, LACK);
  leiste(x, 43, 112, 234, 5, STAHL);
  for (let i = 57; i < 265; i += 4) R(x, '#434255', i, 113, 1, (i - 57) % 20 ? 1 : 3);
  for (let i = 54; i < 269; i += 8) P(x, '#c28d45', i, 123);

}

function ofen(x, t) {
  for (let i = 15; i < 70; i++) {
    const h = Math.round(14 + 5 * Math.sin(i * 0.5 + t * 5) + 4 * Math.sin(i * 0.22 - t * 6) + Math.cos(i * 0.75 + t * 9) * 3);
    for (const [k, f] of ['#d4411d', '#ff8323', '#ffda52', '#fff8ac'].entries()) {
      R(x, f, i, 70 - h + k * 4, 1, Math.max(0, h - k * 4));
    }
  }
  licht(x, 43, 64, 54, '#ff782068');
  for (let i = 0; i < 16; i++) P(x, GOLD, 21 + i * 11 % 44 + 2 * Math.sin(t * 3 + i), 63 - ((i * 13 + t * 14) % 24));
}

function rad(x, a, b, r, dreh) {
  for (const [k, f] of [[0, TINTE], [1, '#ffe08a'], [2, '#c57936'], [4, '#43212a'], [5, '#162032']]) kreis(x, f, a, b, r - k);
  for (let i = 0; i < 8; i++) {
    const winkel = dreh + i * Math.PI / 4;
    const px = Math.cos(winkel), py = Math.sin(winkel);
    linie(x, '#975133', a, b + 1, a + (r - 3) * px, b + 1 + (r - 3) * py);
    linie(x, '#f4c161', a, b, a + (r - 3) * px, b + (r - 3) * py);
    P(x, '#713326', a + (r - 2) * px, b + (r - 2) * py);
  }
  kreis(x, TINTE, a, b, 4);
  kreis(x, '#e39946', a, b, 3);
  R(x, '#ffe691', a - 1, b - 2, 3, 2);
  P(x, '#73392d', a, b + 1);
}

function spindeln(x, dreh) {
  for (const seite of [1, -1]) {
    x.save();
    if (seite < 0) { x.translate(W, 0); x.scale(-1, 1); }
    schild(x, 10, 59, 34, 65, '#cc8643', '#254249');
    leiste(x, 13, 56, 28, 5, MESSING);
    leiste(x, 7, 117, 40, 8, LACK);
    leiste(x, 11, 114, 32, 4, MESSING);
    for (const a of [14, 37]) {
      R(x, '#386360', a, 63, 3, 50);
      R(x, '#8ba887', a, 63, 1, 50);
    }
    leiste(x, 43, ACHSE - 8, 13, 17, STAHL);
    leiste(x, 44, ACHSE - 16, 7, 33, MESSING);
    leiste(x, 51, ACHSE - 13, 4, 27, STAHL);
    for (let i = 0; i < 4; i++) R(x, '#301d2b', 51, ACHSE - 12 + ((Math.floor(dreh * 7) + i * 6) % 24), 4, 2);
    rad(x, 26, ACHSE, 16, dreh * seite);
    for (let i = 0; i < 3; i++) leiste(x, 21, 101 + i * 4, 11, 2, STAHL);
    x.restore();
  }
}

// Schatten am rohen Rand, wandernde Maserung und Licht an den Schnittflächen.
const ROH = ['#713423', '#a95329', '#e4913d', '#cf7130', '#af5023', '#8a381d', '#65271d', '#401a20'];
const FRISCH = ['#cc6a27', '#ffbc58', '#ffe6a0', '#ffcf77', '#efa64a', '#d0712e', '#a04822', '#65251d'];

function holz(x, ov, sp) {
  const glanz = ov.meldung ? (ov.uhr - ov.meldung.t0) * 195 - 45 : -100;
  for (let i = 0; i < LANG; i++) {
    // Die Endpolitur trägt nur den Überstand ab. Fehlstellen und Wertung bleiben erhalten.
    const poliert = i < glanz + 5;
    const a = i + X0, r = Math.round(poliert ? Math.min(ov.r[i], ov.t[i]) : ov.r[i]);
    const roh = !poliert && ov.r[i] > R0 - 0.3;
    const pal = roh ? ROH : FRISCH;
    const kanten = [1, 0.91, 0.8, 0.47, 0.17, -0.17, -0.51, -0.77, -1].map((k) => Math.round(sp - k * r));
    R(x, TINTE, a, sp - r - 1, 1, 2 * r + 3);
    for (let j = 0; j < pal.length; j++) R(x, pal[j], a, kanten[j], 1, kanten[j + 1] - kanten[j] + 1);
    const welle = 0.08 * Math.sin(i * 0.09) + 0.12 * Math.sin(i * 0.039);
    for (let j = 0; j < 11; j++) {
      const phase = ((ov.dreh * 0.32 + j * 0.19 + welle + 0.055 * Math.sin(i * 0.17 + j) + 2) % 2) - 1;
      const b = sp + Math.round(r * phase);
      if ((i + j * 11) % 29 > 5) P(x, j % 3 === 0 ? '#fff1aa48' : '#50152039', a, b);
      if (roh && (i * 3 + j * 7) % 5 === 0) P(x, '#42132042', a, b - 1);
    }
    const hang = (ov.r[i + 1] ?? ov.r[i]) - (ov.r[i - 1] ?? ov.r[i]);
    if (poliert) {
      const ring = [19, 28, 41][ov.nr];
      if (i === ring || i === ring + 4 || i === LANG - 1 - ring) {
        R(x, '#623122b2', a, sp - r, 1, r * 2);
        R(x, '#fff0a7', a, sp - r * 0.72, 1, r * 0.35);
      }
    }
    if (!poliert && Math.abs(hang) > 1) R(x, hang > 0 ? '#ffeb9459' : '#48131e69', a, sp - r, 1, r * 2);
    if (Math.abs(i - glanz) < 14) {
      R(x, Math.abs(i - glanz) < 4 ? '#fffccfce' : '#fffcb147', a, sp - r, 1, r * 2);
    }
    if (ov.meldung) continue;
    const d = ov.r[i] - ov.t[i];
    const f = d < -TOL ? ROT : d > TOL ? GOLD : MINT;
    if (d >= -TOL && d <= TOL) R(x, '#78f6c12a', a, sp - r, 1, r * 2);
    const zielR = Math.round(ov.t[i]);
    for (const seite of [-1, 1]) {
      const b = sp + zielR * seite;
      if (d > TOL) {
        R(x, '#37142976', a, seite < 0 ? sp - r : b, 1, r - zielR + 1);
        for (let j = zielR + 2; j < r; j++) if ((i + j) % 6 === 0) P(x, '#ffa45562', a, sp + j * seite);
      }
      R(x, '#321726', a, b - 1, 1, 3);
      if (d <= TOL || i % 7 < 5) {
        P(x, f, a, b);
        P(x, f, a, b + seite);
      }
    }
  }
}

function meissel(x, ov, sp) {
  const p = ov.fokus || { i: 18, c: ov.t[18], seite: 1, delta: 0 };
  const w = WERKZEUGE[ov.werkzeug];
  const i = p.i, a = X0 + i;
  const f = p.gefahr ? ROT : Math.abs(p.delta) <= TOL ? MINT : GOLD;
  const b = sp + p.seite * Math.round(ov.t[i]);
  // Die Schneide sitzt genau am Zeiger. Die Marke weist auf die Linie, der Strich dazwischen zeigt den Abstand.
  const y = sp + p.seite * Math.round(p.c);
  if (ov.fokus) {
    for (const k of [-1, 1]) {
      R(x, TINTE, a + k * 8 - 1, b - 3, 3, 7);
      R(x, f, a + k * 8, b - 2, 1, 5);
    }
    funke(x, a, b, 2, f);
    R(x, f, a, Math.min(y, b), 1, Math.abs(y - b));
    R(x, TINTE, a - w.halb - 1, y - 1, w.halb * 2 + 3, 3);
    R(x, w.schleif ? '#eadba6' : STAHL[0], a - w.halb, y, w.halb * 2 + 1, 1);
  }
  // Pixelgenau schräges Heft. Die Neigung bleibt über den ganzen Zug gleich.
  const laenge = p.seite < 0 ? Math.max(4, Math.min(26, y - 50)) : 26;
  for (let j = 0; j < laenge; j++) {
    const farben = j < 10 ? (w.schleif ? ['#f0e4b8', '#d8c48a', '#b09a60', '#6a5a38'] : STAHL) : j < 14 || j >= 23 ? MESSING : NUSS;
    const r = j < 10 ? 3 : j === 14 || j === 15 || j === 25 ? 4 : 5;
    const px = a + Math.round(j * 0.65), py = y + p.seite * j;
    R(x, TINTE, px - r - 1, py, r * 2 + 3, 1);
    if (j === 0) R(x, f, px - r, py, r * 2 + 1, 1);
    else if (![10, 13, 22, 25].includes(j)) {
      R(x, farben[2], px - r, py, r * 2 + 1, 1);
      R(x, farben[1], px - r, py, r + 1, 1);
      R(x, farben[0], px - r + 1, py, 2, 1);
      P(x, farben[3], px + r, py);
    }
  }
}

// Ein Span ringelt sich (vier Lagen, sie wechseln, während er fliegt). f 3 und 4: goldene Funken.
const LOCKE = [[0, 1], [1, 0], [2, 0], [2, 1], [1, 2]];
function spanPunkt(x, sx, sy, f, rot = 0) {
  if (f >= 3) { P(x, f === 3 ? '#fff2b0' : '#ffe08a', sx, sy); return; }
  const c = ['#f2dcaa', '#e8c88c', '#d8b276'][f];
  LOCKE.forEach(([i, j], k) => {
    let [a, b] = [i - 1, j - 1];
    for (let r = 0; r < rot; r++) [a, b] = [-b, a];
    P(x, k === LOCKE.length - 1 ? '#c49c62' : c, sx + a, sy + b);
  });
}

// Ein kleiner Stern (7 × 7), voll oder leer.
function stern(x, cx, cy, voll, gross = 1) {
  const f = voll ? '#ffe681' : '#80616a', r = voll ? '#ee9e36' : '#594150';
  const muster = ['...X...', '..XXX..', 'XXXXXXX', '.XXXXX.', '.XXXXX.', '.XX.XX.', '.X...X.'];
  muster.forEach((zeile, j) => {
    for (let i = 0; i < 7; i++) {
      if (zeile[i] !== 'X') continue;
      R(x, j >= 4 ? r : f, cx - 3 * gross + i * gross, cy - 3 * gross + j * gross, gross, gross);
    }
  });
  if (voll && gross > 1) R(x, '#fff8d0', cx - gross, cy - gross, gross, gross);
}

function anzeige(x, ov) {
  const gut = ov.wertung().gut;
  R(x, '#201422', 0, 0, W, 23);
  R(x, '#965238', 0, 22, W, 1);
  R(x, '#e8a05a', 0, 23, W, 1);
  PROFILE.forEach((profil, nr) => {
    const a = 100 + nr * 41;
    const aktiv = nr === ov.nr;
    if (aktiv) schild(x, a - 3, 1, 41, 20, '#e5a84e', '#56302a');
    for (let i = 0; i < 27; i++) {
      const r = Math.max(1, Math.round(profil[Math.round(i * (LANG - 1) / 26)] / 4));
      R(x, aktiv ? '#ffc06a' : ov.sterne[nr] ? MINT : '#79626a', a + i + 4, 9 - r, 1, r * 2);
      if (aktiv) P(x, '#ffefad', a + i + 4, 9 - r);
    }
    for (let i = 0; i < 3; i++) {
      if (ov.sterne[nr] > i) funke(x, a + 12 + i * 5, 17, 1, GOLD);
      else R(x, '#735157', a + 11 + i * 5, 17, 3, 1);
    }
  });
  const a = 229, w = 49;
  R(x, '#0f0b17', a - 1, 13, w + 2, 6);
  R(x, '#513539', a, 14, w, 4);
  R(x, gut >= GUT ? MINT : GOLD, a, 14, Math.floor(w * gut), 4);
  R(x, '#ffedb9', a + Math.round(w * GUT), 13, 1, 6);
  STERNE.forEach((k, i) => stern(x, a + 10 + i * 14, 7, gut >= k));
}

// Kleine Symbole (12 × 7) für die Werkzeugknöpfe.
function werkzeugBild(x, n, a, b, hell) {
  const stahl = hell ? '#eef6f6' : '#a9bcc4', holz = hell ? '#f0a860' : '#a8683c';
  if (n === 0) { R(x, stahl, a, b, 3, 7); R(x, stahl, a + 3, b + 1, 1, 5); R(x, '#1b1216', a + 1, b + 2, 1, 3); }
  else if (n === 1) { R(x, stahl, a, b + 1, 2, 5); R(x, stahl, a + 2, b + 2, 1, 3); P(x, stahl, a + 1, b); P(x, stahl, a + 1, b + 6); }
  else if (n === 2) { for (let j = 0; j < 4; j++) R(x, stahl, a + j, b + 5 - j * 1, 1, 2); P(x, stahl, a + 4, b + 1); }
  else { R(x, hell ? '#f0e4b8' : '#cdb986', a, b + 1, 4, 5); for (const [u, v] of [[0, 1], [2, 2], [1, 4], [3, 5]]) P(x, '#8a7440', a + u, b + v); }
  R(x, holz, a + 5, b + 3, 2, 2);
}

function zeichneBank(x, g, t, ov) {
  x.drawImage(ov.hintergrund, 0, 0);
  ofen(x, t);
  for (const d of ov.staub) {
    P(x, '#ffd98196', d.x + Math.sin(t * 0.4 + d.ph) * 6, d.y - (t * 4 + d.ph * 10) % 18);
  }
  for (const [a, b, f] of ov.haufen) spanPunkt(x, a, b, f);
  spindeln(x, ov.dreh);
  const a = ov.meldung ? ov.uhr - ov.meldung.t0 : 0;
  const sp = ACHSE + (ov.wackel > 0 ? Math.round(Math.sin(t * 90)) : 0);
  if (ov.meldung) {
    R(x, '#130a1b99', 0, 24, W, 111);
    licht(x, 160, 68, 96, '#ec893481');
  }
  if (!ov.fertig) {
    for (const i of [130, 189]) R(x, '#ba7d3e', i, 23, 2, 12);
    schild(x, 119, 30, 82, 19, '#df974e', '#482428');
  }
  holz(x, ov, sp - Math.round(24 * Math.min(1, a * 4)));
  if (!ov.fertig) meissel(x, ov, sp);
  for (const s of ov.spaene) {
    if (s.f >= 3) {
      if (s.y < 85 || s.y > 108) funke(x, s.x, s.y, 1, GOLD);
    }
    else spanPunkt(x, s.x, s.y, s.f, (s.rot + Math.floor(t * 12)) % 4);
  }
  anzeige(x, ov);
  R(x, '#201321f7', 0, 135, W, 45);
  R(x, '#dd9652', 0, 134, W, 1);
  if (ov.meldung) {
    schild(x, 102, 110, 116, 32, '#d89041', '#281722');
    for (let i = 0; i < 3; i++) {
      const zeit = a - 0.1 - i * 0.2;
      if (zeit < 0) continue;
      const b = 126 - Math.round(6 * Math.sin(Math.min(1, zeit * 4) * Math.PI));
      const voll = i < ov.meldung.sterne;
      if (voll) licht(x, 160 + (i - 1) * 31, b, 19, '#ffa427b5');
      stern(x, 160 + (i - 1) * 31, b, voll, 3);
    }
    return;
  }
  const hover = ov.knopfBei(g.maus.x, g.maus.y);
  const rat = ov.empfehlung();
  for (const [id, bx, by, bw, bh] of ov.knoepfe()) {
    const aktiv = id === hover;
    const bereit = id === 'pruefen' && ov.wertung().gut >= GUT;
    if (id.startsWith('werk')) {
      const n = +id.slice(4), gewaehlt = n === ov.werkzeug;
      schild(x, bx, by, bw, bh, gewaehlt ? GOLD : aktiv ? '#fff1aa' : '#bc7748', gewaehlt ? '#6b4a22' : aktiv ? '#804133' : '#43242b');
      if (n === rat && !gewaehlt) R(x, MINT, bx + 5, by + bh - 1, bw - 10, 1);
      werkzeugBild(x, n, bx + 6, by + 4, gewaehlt);
      continue;
    }
    schild(x, bx, by, bw, bh, aktiv ? '#fff1aa' : bereit ? MINT : '#bc7748',
      bereit ? aktiv ? '#a7fcd0' : '#6adeb2' : aktiv ? '#804133' : '#43242b');
  }
}
