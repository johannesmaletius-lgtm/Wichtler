// Minispiel Drechseln (Kapitel 2, Schmiede): Ein Holzklotz dreht sich auf der Drechselbank, der
// Spieler führt den Meißel und nimmt Holz ab, bis die Form der gestrichelten Linie folgt.
// Drei Teile nacheinander (Griff, Strebe, Zapfen). Zu tief geschnitten ist zu tief: Das Holz
// wächst nicht nach. Wer so viel verdirbt, dass die Form nicht mehr zu schaffen ist, bekommt einen
// neuen Klotz.
//
// Steuerung: Maustaste (oder Finger) gedrückt halten und ziehen; Pfeiltasten bewegen den Meißel,
// Leertaste schneidet, Enter prüft. Gesprochen wird nur in kapitel2.js (Rückrufe), damit
// tools/sprachskript.py alle Sätze findet; hier stehen nur Anzeige-Texte.
import { W, H, R, P, kreis, linie, ellipse } from '../engine/pixel.js';
import { klang } from '../engine/klang.js';

const X0 = 56;          // linkes Ende des Werkstücks
const LANG = 208;       // Länge in Pixeln (eine Spalte pro Pixel)
const ACHSE = 84;       // Drehachse
const R0 = 24;          // Radius des rohen Klotzes
const TOL = 1.5;        // so genau muss eine Spalte passen
const TEMPO = 55;       // Pixel Holz pro Sekunde, die der Meißel abnimmt
const BREIT = 2;        // halbe Breite der Meißelschneide
const GUT = 0.8;        // so viel der Form muss passen
const ARBEIT = [40, 150]; // nur in diesem Höhenbereich schneidet die Maus (darunter sind Knöpfe)
const STERNE = [0.8, 0.9, 0.96]; // ab so viel passender Form gibt es einen, zwei, drei Sterne
const VON_SELBST = 0.985;        // so genau: Die Bank meldet das Teil von selbst als fertig
const LOB = ['Good!', 'Very fine!', 'Masterpiece!'];

// Die drei Teile: Stützpunkte [Anteil der Länge, Radius], dazwischen weich verbunden.
export const FORMEN = [
  { name: 'the handle', punkte: [[0, 9], [0.06, 9], [0.09, 13], [0.3, 19], [0.55, 20], [0.8, 16], [0.93, 13], [1, 10]] },
  { name: 'the strut', punkte: [[0, 11], [0.07, 11], [0.1, 18], [0.17, 18], [0.21, 9], [0.5, 12], [0.79, 9], [0.83, 18], [0.9, 18], [0.93, 11], [1, 11]] },
  { name: 'the peg', punkte: [[0, 13], [0.05, 20], [0.24, 20], [0.3, 15], [0.36, 7], [0.95, 6], [1, 4]] },
];
const ZAHLWORT = ['one', 'two', 'three'];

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

// Farben für Holz (frisch gedrechselt) und Rinde/Sägefläche (roh), von hell nach dunkel
const FRISCH = ['#f6e0b0', '#eccb92', '#ddb478', '#c99c60', '#ae804a', '#8e6436', '#6e4a28'].map(rgb);
const ROH = ['#c89a5a', '#b48650', '#9a6c3a', '#845a2e', '#6a4824', '#54381c', '#3e2a14'].map(rgb);
const WEISS = [255, 250, 232];
function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }

// optionen: start (erstes Teil), sterne (schon verdiente Sterne je Teil), teilFertig(g, nr, sterne)
// und alleFertig(g) als async-Rückrufe für die Szenen, dazu zuTief(g), nochNicht(g), kaputt(g) für Sprüche.
export function drechselbankOeffnen(g, optionen) {
  let bild = null; // ImageData-Leinwand für das Holz
  const ov = {
    art: 'drechseln',
    zeiger: true,
    nr: optionen.start || 0,
    r: null, t: null, kerbe: null,
    spitze: [X0 + 20, ACHSE + R0 + 6],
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
      this.t = profil(FORMEN[nr].punkte);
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
        ['pruefen', 206, 164, 52, 12, 'Done'],
        ['neu', 142, 164, 60, 12, 'New block'],
        ['zu', 262, 164, 52, 12, 'Leave'],
      ];
    },
    knopfBei(x, y) {
      const k = this.knoepfe().find(([, bx, by, bw, bh]) => x >= bx && x < bx + bw && y >= by && y < by + bh);
      return k ? k[0] : null;
    },

    klick(g2, x, y) {
      const k = this.knopfBei(x, y);
      if (k === 'zu') { g2.overlay = null; return; }
      if (k === 'neu') { this.neu(this.nr); klang.aufheben(); return; }
      if (k === 'pruefen') this.pruefen(g2);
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
        await optionen.teilFertig(g2, nr, sterne);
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
      if (key === 'Enter' && unten) { this.pruefen(g2); return true; }
      return false;
    },

    takt(g2, dt) {
      if (g2.overlay !== this) return;
      this.uhr += dt;
      this.dreh += dt * 3.2 * this.tempo;
      if (this.fertig) this.tempo = Math.max(0, this.tempo - dt * 0.8);
      this.wackel = Math.max(0, this.wackel - dt);
      // Meißel: Maus (Ziehen) oder Tasten
      const m = g2.maus;
      if (m.x !== this.letzteMaus[0] || m.y !== this.letzteMaus[1]) { this.tastatur = false; this.letzteMaus = [m.x, m.y]; }
      let schneidet = false;
      if (this.tastatur) {
        const v = 70 * dt, w = 26 * dt;
        if (this.tasten.l) this.spitze[0] -= v;
        if (this.tasten.r) this.spitze[0] += v;
        if (this.tasten.o) this.spitze[1] -= w;
        if (this.tasten.u) this.spitze[1] += w;
        schneidet = !!this.tasten.x;
      } else if (m.x >= 0) {
        // Über oder unter der Achse: Die Tiefe zählt, der Meißel sitzt immer unten an der Handauflage.
        this.spitze = [m.x, ACHSE + Math.abs(m.y - ACHSE)];
        schneidet = !!m.unten && m.y >= ARBEIT[0] && m.y < ARBEIT[1] && !this.knopfBei(m.x, m.y);
      }
      this.spitze[0] = Math.max(X0 - 12, Math.min(X0 + LANG + 12, this.spitze[0]));
      this.spitze[1] = Math.max(ACHSE + 3, Math.min(ACHSE + R0 + 22, this.spitze[1]));
      if (!schneidet) this.sperre = false;
      if (schneidet && !this.sperre && this.frei(g2)) this.schneide(g2, dt);
      // So genau, dass es nichts mehr zu tun gibt: Die Bank meldet sich von selbst.
      if (!schneidet && this.frei(g2) && this.wertung().gut >= VON_SELBST) this.geschafft(g2);
      // Späne fliegen und fallen
      for (const s of this.spaene) {
        s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.leben -= dt;
        if (s.y >= 160) { s.leben = 0; if (this.haufen.length < 220 && s.f < 3) this.haufen.push([Math.round(s.x), 160 + Math.floor(Math.random() * 3), s.f]); }
      }
      this.spaene = this.spaene.filter((s) => s.leben > 0);
    },

    schneide(g2, dt) {
      const sx = Math.round(this.spitze[0] - X0), tiefe = this.spitze[1] - ACHSE;
      let weg = 0, neueKerbe = false;
      for (let i = sx - BREIT; i <= sx + BREIT; i++) {
        if (i < 0 || i >= LANG || this.r[i] <= tiefe) continue;
        const vorher = this.r[i];
        this.r[i] = Math.max(tiefe, vorher - TEMPO * dt);
        weg += vorher - this.r[i];
        if (this.r[i] < this.t[i] - TOL && !this.kerbe[i]) { this.kerbe[i] = true; neueKerbe = true; }
      }
      if (weg <= 0) return;
      this.surrZeit -= dt;
      if (this.surrZeit <= 0) { klang.surren(); this.surrZeit = 0.6; }
      const n = Math.min(4, Math.ceil(weg * 2));
      for (let k = 0; k < n && this.spaene.length < 90; k++) {
        this.spaene.push({
          x: this.spitze[0] + (Math.random() - 0.5) * 4, y: this.spitze[1] - 1,
          vx: 10 + Math.random() * 50, vy: -50 - Math.random() * 50, leben: 2, f: k % 3, rot: Math.floor(Math.random() * 4),
        });
      }
      if (neueKerbe) {
        this.wackel = 0.25;
        klang.nein();
        if (!this.zuTiefGesagt) { this.zuTiefGesagt = true; g2.aktion(() => optionen.zuTief(g2)); }
        if (this.wertung().moeglich < GUT) this.verdorben(g2);
      }
    },

    zeichne(x, g2, t) { zeichneBank(x, g2, t, this); },

    texte(g2) {
      const w = this.wertung();
      const fl = { ausrichtung: 'left', rand: true, fett: true };
      const tx = [
        { text: 'Anvil\'s lathe', x: 22, y: 12, groesse: 8, farbe: '#ffe08a', ...fl },
        { text: `Piece ${ZAHLWORT[this.nr]} of three: ${FORMEN[this.nr].name}`, x: 22, y: 22, groesse: 6, farbe: '#f4efe6', ...fl },
        { text: 'Hold the mouse button and guide the chisel along the dashed line. Not too deep!', x: 22, y: 32, groesse: 5, farbe: '#c8bca8', ...fl, fett: false },
        { text: 'Keys: arrows move, space cuts, enter checks.', x: 22, y: 40, groesse: 5, farbe: '#a89c88', ...fl, fett: false },
        { text: `Shape ${Math.round(w.gut * 100)}%`, x: 232, y: 11, groesse: 6, farbe: w.gut >= GUT ? '#8ae07a' : '#f4efe6', ausrichtung: 'right', rand: true },
      ];
      if (this.meldung) {
        const a = this.uhr - this.meldung.t0;
        tx.push({ text: LOB[this.meldung.sterne - 1], x: W / 2, y: 50 - Math.min(4, a * 20), groesse: 9, farbe: this.meldung.sterne === 3 ? '#ffe08a' : '#f4efe6', alpha: Math.min(1, a * 4) });
      }
      for (const [, bx, by, bw, bh, name] of this.knoepfe()) {
        const ueber = g2.maus.x >= bx && g2.maus.x < bx + bw && g2.maus.y >= by && g2.maus.y < by + bh;
        tx.push({ text: name, x: bx + bw / 2, y: by + bh - 3, groesse: 6, farbe: ueber ? '#ffe08a' : '#f4efe6', rand: false });
      }
      return tx;
    },
  };

  ov.bildHolen = () => {
    if (!bild) {
      const c = document.createElement('canvas');
      c.width = LANG; c.height = R0 * 2 + 2;
      const x = c.getContext('2d');
      bild = { c, x, data: x.createImageData(LANG, R0 * 2 + 2) };
    }
    return bild;
  };
  ov.neu(ov.nr);
  g.overlay = ov;
  return ov;
}

// ---------- Zeichnen ----------

function zeichneBank(x, g, t, ov) {
  const wk = ov.wackel > 0 ? Math.round(Math.sin(t * 90) * 1) : 0;
  // Hintergrund: dunkle Schmiedewand, links warmer Schein der Esse
  R(x, '#1e1719', 0, 0, W, H);
  for (let j = 0; j < 150; j += 8) {
    for (let i = ((j / 8) % 2) * 10 - 10; i < W; i += 20) { R(x, '#2a2124', i, j, 19, 7); R(x, '#322729', i, j, 19, 1); }
  }
  x.save();
  for (let k = 0; k < 4; k++) { x.globalAlpha = 0.05; ellipse(x, '#ff9040', 0, 90, 120 - k * 25, 90 - k * 18); }
  x.restore();
  // Boden
  R(x, '#2a2220', 0, 150, W, H - 150);
  R(x, '#3a3230', 0, 150, W, 1);
  for (let i = 0; i < W; i += 23) R(x, '#221a18', i, 151, 1, H - 151);
  for (const [hx, hy, f] of ov.haufen) spanPunkt(x, hx, hy, f);
  // Kopfzeile und Knopfleiste dunkel hinterlegen, damit die Schrift lesbar bleibt
  x.save(); x.globalAlpha = 0.55; R(x, '#0c0808', 0, 0, W, 44); R(x, '#0c0808', 0, 160, W, 20); x.restore();
  // Staub, der im warmen Licht schwebt
  for (const d of ov.staub) {
    const sx = d.x + Math.sin(t * 0.4 + d.ph) * 6, sy = d.y + Math.sin(t * 0.27 + d.ph * 2) * 4 - ((t * 3 + d.ph * 10) % 20);
    x.save(); x.globalAlpha = 0.25 + Math.sin(t * 1.3 + d.ph) * 0.15; P(x, '#ffd8a0', sx, sy); x.restore();
  }
  anzeige(x, ov, t);

  // Bett der Drechselbank mit Beinen
  R(x, '#1b1216', 8, 125, 304, 12);
  R(x, '#6e4a2e', 9, 126, 302, 10);
  R(x, '#946640', 9, 126, 302, 1);
  R(x, '#4a2e1c', 9, 131, 302, 1);
  R(x, '#3e2616', 9, 135, 302, 1);
  for (const bx of [22, 286]) {
    R(x, '#1b1216', bx - 1, 136, 12, 24);
    R(x, '#5e3c24', bx, 136, 10, 24);
    R(x, '#7a5232', bx, 136, 2, 24);
    R(x, '#3a2416', bx - 3, 157, 16, 3);
  }

  // Spindelstock links: Eisenkasten, Riemenscheibe, Futter mit Backen
  const sp = ACHSE + wk;
  R(x, '#141016', 12, 52, 38, 74);
  R(x, '#4a4a58', 13, 53, 36, 72);
  R(x, '#6a6a7a', 13, 53, 36, 2);
  R(x, '#33333e', 42, 55, 7, 70);
  for (const [nx, ny] of [[16, 57], [44, 57], [16, 121], [44, 121]]) P(x, '#8a8a96', nx, ny);
  // Riemenscheibe dreht sich (Speichen)
  kreis(x, '#141016', 30, 74, 12);
  kreis(x, '#7a6a4a', 30, 74, 11);
  kreis(x, '#5a4a32', 30, 74, 9);
  for (let k = 0; k < 4; k++) {
    const a = ov.dreh * 1.4 + (k * Math.PI) / 2;
    linie(x, '#8a7a5a', 30, 74, 30 + Math.round(Math.cos(a) * 9), 74 + Math.round(Math.sin(a) * 9));
  }
  kreis(x, '#2a2226', 30, 74, 2);
  // Riemen nach unten
  R(x, '#3a2a1e', 19, 76, 2, 50); R(x, '#3a2a1e', 39, 76, 2, 50);
  // Futter
  R(x, '#141016', 48, sp - 14, 9, 29);
  R(x, '#7a7a88', 49, sp - 13, 7, 27);
  R(x, '#9a9aa8', 49, sp - 13, 7, 1);
  for (let k = 0; k < 3; k++) {
    const y = sp - 12 + ((Math.floor(ov.dreh * 6) + k * 9) % 26);
    R(x, '#3a3a46', 49, y, 7, 2);
  }

  // Reitstock rechts mit Körnerspitze und Handrad
  R(x, '#141016', 270, 66, 34, 60);
  R(x, '#4a4a58', 271, 67, 32, 58);
  R(x, '#6a6a7a', 271, 67, 32, 2);
  R(x, '#33333e', 296, 69, 7, 56);
  for (let k = 0; k < 6; k++) R(x, '#9a9aa8', X0 + LANG + 1 + k, sp - 3 + Math.floor(k / 2), 1, 7 - Math.floor(k / 2) * 2);
  R(x, '#8a8a96', 263, sp - 4, 8, 9);
  kreis(x, '#141016', 310, 80, 7); kreis(x, '#5a5a66', 310, 80, 6); kreis(x, '#2a2a34', 310, 80, 2);
  R(x, '#8a8a96', 304, 79, 6, 2);

  // Werkstück
  holz(x, ov, sp);
  // Zielform gestrichelt (oben und unten)
  for (let i = 0; i < LANG; i++) {
    if ((i >> 1) % 2) continue;
    const d = ov.r[i] - ov.t[i];
    const f = d < -TOL ? '#ff5a4a' : Math.abs(d) <= TOL ? '#8ae07a' : '#ffe08a';
    const yo = Math.round(sp - ov.t[i]), yu = Math.round(sp + ov.t[i]);
    P(x, '#1b1216', X0 + i, yo - 1); P(x, f, X0 + i, yo);
    P(x, f, X0 + i, yu); P(x, '#1b1216', X0 + i, yu + 1);
  }

  // Handauflage unter dem Werkstück
  const ay = ACHSE + R0 + 4;
  R(x, '#141016', X0 - 6, ay - 1, LANG + 12, 5);
  R(x, '#6a6a7a', X0 - 5, ay, LANG + 10, 3);
  R(x, '#9a9aa8', X0 - 5, ay, LANG + 10, 1);
  R(x, '#141016', 158, ay + 4, 6, 125 - ay - 4); R(x, '#4a4a58', 159, ay + 4, 4, 125 - ay - 4);

  // Meißel: Klinge vom Schnittpunkt schräg nach unten rechts, dann Zwinge und Heft
  if (!ov.fertig) meissel(x, ov.spitze[0], ov.spitze[1] + wk);

  // Späne
  for (const s of ov.spaene) spanPunkt(x, s.x, s.y, s.f, s.rot === undefined ? 0 : (s.rot + Math.floor(t * 12)) % 4);
  if (ov.meldung) sternePopup(x, ov);

  // Knöpfe (die Schrift kommt aus texte())
  const w = ov.wertung();
  for (const [id, bx, by, bw, bh] of ov.knoepfe()) {
    const ueber = g.maus.x >= bx && g.maus.x < bx + bw && g.maus.y >= by && g.maus.y < by + bh;
    const bereit = id === 'pruefen' && w.gut >= GUT && !ov.fertig;
    R(x, '#120c0e', bx - 1, by - 1, bw + 2, bh + 2);
    if (bereit && Math.sin(t * 6) > 0) { x.save(); x.globalAlpha = 0.5; R(x, '#8ae07a', bx - 2, by - 2, bw + 4, bh + 4); x.restore(); }
    R(x, ueber ? '#8a2a2a' : bereit ? '#2e6a3a' : '#4a2e1c', bx, by, bw, bh);
    R(x, ueber ? '#a83a3a' : bereit ? '#3e8a4a' : '#5e3c24', bx, by, bw, 1);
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
  const f = voll ? '#ffe08a' : '#3a3036', r = voll ? '#a8781a' : '#1a1418';
  const muster = ['...X...', '..XXX..', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', 'X.....X'];
  muster.forEach((zeile, j) => {
    for (let i = 0; i < 7; i++) {
      if (zeile[i] !== 'X') continue;
      R(x, j >= 4 ? r : f, cx - 3 * gross + i * gross, cy - 3 * gross + j * gross, gross, gross);
    }
  });
  if (voll && gross > 1) R(x, '#fff8d0', cx - gross, cy - gross, gross, gross);
}

// Kopfzeile rechts: Balken mit Ziel- und Sternmarken, darunter die drei Teile mit ihren Sternen.
function anzeige(x, ov, t) {
  const w = ov.wertung();
  const [bx, by, bw, bh] = [236, 5, 76, 7];
  R(x, '#120c0e', bx - 1, by - 1, bw + 2, bh + 2);
  R(x, '#2a2024', bx, by, bw, bh);
  const voll = Math.round(bw * Math.min(1, w.gut));
  const farbe = w.gut >= STERNE[2] ? '#ffe08a' : w.gut >= GUT ? '#6ac85a' : '#c8a060';
  R(x, farbe, bx, by, voll, bh);
  R(x, '#ffffff', bx, by, voll, 1);
  x.save(); x.globalAlpha = 0.3; R(x, '#000', bx, by + bh - 2, voll, 2); x.restore();
  STERNE.forEach((k, i) => {
    const mx = bx + Math.round(bw * k);
    R(x, i === 0 ? '#fff2b0' : '#c8b898', mx, by - 2, 1, bh + 4);
    P(x, w.gut >= k ? '#fff2b0' : '#6a5a50', mx, by - 3);
  });
  // die drei Teile
  FORMEN.forEach((form, n) => {
    const sx = 238 + n * 25, sy = 17;
    const jetzt = n === ov.nr && !ov.fertig;
    R(x, jetzt ? '#e7b84a' : '#120c0e', sx - 1, sy - 1, 24, 13);
    R(x, '#241a1c', sx, sy, 22, 11);
    const fertig = (ov.sterne[n] || 0) > 0;
    const prof = profil(form.punkte);
    for (let i = 0; i < 20; i++) {
      const r = Math.max(1, Math.round((prof[Math.round((i / 19) * (LANG - 1))] / R0) * 4.5));
      const f = fertig ? (i % 5 === 2 ? '#f6e0b0' : '#ddb478') : jetzt ? '#6e5a48' : '#3e3236';
      R(x, f, sx + 1 + i, sy + 5 - r + 1, 1, r * 2 - 1);
    }
    for (let k = 0; k < 3; k++) {
      const v = k < (ov.sterne[n] || 0);
      R(x, v ? '#ffe08a' : '#3a3036', sx + 5 + k * 6, sy + 13, 3, 1); R(x, v ? '#ffe08a' : '#3a3036', sx + 6 + k * 6, sy + 12, 1, 3);
    }
  });
}

// Die Wertung des fertigen Teils: drei Sterne springen nacheinander auf.
function sternePopup(x, ov) {
  const a = ov.uhr - ov.meldung.t0;
  for (let k = 0; k < 3; k++) {
    const ak = a - 0.15 - k * 0.18;
    if (ak < 0) continue;
    const hupf = ak < 0.2 ? Math.round(Math.sin((ak / 0.2) * Math.PI) * 4) : 0;
    stern(x, W / 2 - 18 + k * 18, 58 - hupf, k < ov.meldung.sterne, 2);
  }
}

function meissel(x, tx, ty) {
  const dx = 0.42, dy = 1;
  const n = Math.hypot(dx, dy);
  const ux = dx / n, uy = dy / n;
  const stueck = (von, bis, breite, farbe, rand) => {
    for (let s = von; s <= bis; s += 0.5) {
      const px = tx + ux * s, py = ty + uy * s;
      R(x, rand, px - breite / 2 - 1, py - 1, breite + 2, 2);
    }
    for (let s = von; s <= bis; s += 0.5) {
      const px = tx + ux * s, py = ty + uy * s;
      R(x, farbe, px - breite / 2, py, breite, 1);
    }
  };
  stueck(0, 20, 2, '#c8c8d4', '#141016');
  stueck(20, 23, 4, '#c9962a', '#141016');
  stueck(23, 46, 4, '#8a5a34', '#141016');
  // Glanz auf Klinge und Heft
  for (let s = 2; s < 18; s += 2) P(x, '#ffffff', tx + ux * s - 1, ty + uy * s);
  for (let s = 25; s < 44; s += 3) P(x, '#b07a4c', tx + ux * s - 1, ty + uy * s);
  P(x, '#ffffff', tx, ty);
}

// Das Holz Spalte für Spalte: Schattierung wie ein Zylinder, die Maserung wandert mit der Drehung.
function holz(x, ov, achse) {
  const b = ov.bildHolen();
  const d = b.data.data;
  d.fill(0);
  for (let i = 0; i < LANG; i++) {
    const r = ov.r[i];
    if (r <= 0) continue;
    const roh = r >= R0 - 0.3;
    const pal = roh ? ROH : FRISCH;
    const ri = Math.round(r);
    const welle = 0.6 * Math.sin(i * 0.05 + 1.3) + 0.3 * Math.sin(i * 0.17);
    const glanz = ov.meldung ? (ov.uhr - ov.meldung.t0) * 260 - 30 : -999;
    for (let j = -ri; j <= ri; j++) {
      const v = Math.max(-1, Math.min(1, j / (r + 0.5)));
      const nz = Math.sqrt(1 - v * v);
      const licht = -0.55 * v + 0.83 * nz; // Licht von oben vorn
      let k = Math.round((1 - licht) * 3.2);
      const phase = (Math.asin(v) / Math.PI + ov.dreh) * 5 + welle;
      if (phase - Math.floor(phase) < 0.2) k++;
      if (roh && ((i * 7 + j * 3 + Math.floor(ov.dreh * 8)) % 11 === 0)) k++;
      if (Math.abs(i + j * 0.7 - glanz) < 4 && Math.abs(j) < ri) k = -1; // Glanz läuft über das fertige Teil
      if (Math.abs(j) === ri) k += 2; // Kante
      if (i === 0 || i === LANG - 1) k++;
      const c = k < 0 ? WEISS : pal[Math.max(0, Math.min(pal.length - 1, k))];
      const o = ((R0 + 1 + j) * LANG + i) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
  }
  b.x.putImageData(b.data, 0, 0);
  x.drawImage(b.c, X0, achse - R0 - 1);
  // Kerben dunkel nachziehen
  for (let i = 0; i < LANG; i++) {
    if (!ov.kerbe[i]) continue;
    const ri = Math.round(ov.r[i]);
    P(x, '#3a1a10', X0 + i, achse - ri); P(x, '#3a1a10', X0 + i, achse + ri);
  }
}
