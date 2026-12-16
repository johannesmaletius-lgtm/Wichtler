// Kleine Klänge mit WebAudio, ohne Sounddateien.

let ctx = null;
let stumm = false;

export function klangStart() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function istStumm() { return stumm; }

export function stummSchalten() {
  stumm = !stumm;
  return stumm;
}

function ton(freq, start, dauer, laut, art = 'sine') {
  if (!ctx || stumm) return;
  const t0 = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = art;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(laut, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dauer + 0.05);
}

function glocke(freq, start, laut) {
  ton(freq, start, 2.2, laut);
  ton(freq * 2.76, start, 1.2, laut * 0.35);
  ton(freq * 5.4, start, 0.6, laut * 0.15);
}

export const klang = {
  uhrschlag(mitKling = true) {
    glocke(196, 0, 0.18);
    glocke(196, 0.9, 0.16);
    if (mitKling) glocke(1568, 1.7, 0.05);
  },
  kling() {
    glocke(1568, 0, 0.06);
    glocke(1760, 0.18, 0.05);
    glocke(1568, 0.36, 0.04);
  },
  spieluhr() {
    [784, 988, 1175, 988, 784, 659, 784, 988].forEach((f, i) => ton(f, i * 0.32, 0.5, 0.025, 'sine'));
  },
  wuff() {
    if (!ctx || stumm) return;
    const t0 = ctx.currentTime;
    for (const [s, f] of [[0, 180], [0.22, 160]]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, t0 + s);
      o.frequency.exponentialRampToValueAtTime(f * 0.6, t0 + s + 0.14);
      g.gain.setValueAtTime(0.0001, t0 + s);
      g.gain.exponentialRampToValueAtTime(0.05, t0 + s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + s + 0.16);
      o.connect(g).connect(ctx.destination);
      o.start(t0 + s);
      o.stop(t0 + s + 0.2);
    }
  },
  bimmel() {
    for (let i = 0; i < 4; i++) glocke(1318 + (i % 2) * 180, i * 0.22, 0.05);
  },
  aufheben() {
    ton(660, 0, 0.12, 0.06, 'triangle');
    ton(990, 0.07, 0.15, 0.05, 'triangle');
  },
  piep() {
    if (!ctx || stumm) return;
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(1800, t0);
    o.frequency.exponentialRampToValueAtTime(2600, t0 + 0.08);
    g.gain.setValueAtTime(0.02, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
    o.connect(g).connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + 0.15);
  },
  surren() {
    for (let i = 0; i < 10; i++) ton(300 + (i % 2) * 40, i * 0.06, 0.06, 0.02, 'sawtooth');
  },
  kichern() {
    for (let i = 0; i < 5; i++) ton(900 + i * 60, i * 0.09, 0.07, 0.03, 'triangle');
  },
  geschafft() {
    [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.12, 0.5, 0.05, 'triangle'));
  },
  nein() {
    ton(220, 0, 0.15, 0.04, 'triangle');
  },
};

// ---------- Plapper-Töne ----------
// Das Spiel hat keine Sprachaufnahmen. Während eine Sprechblase Buchstabe für Buchstabe erscheint,
// piept jede Figur pro Silbe in ihrer eigenen Stimme: Tonhöhe, Klangfarbe, Länge, Gleiten.
// f: Grundton in Hz, art: Wellenform, laut: Lautstärke, dauer: Länge eines Lauts in s,
// spanne: wie weit die Tonhöhe mit den Vokalen springt (0 = monoton, 1 = sehr lebhaft),
// gleit: Faktor, auf den der Ton im Laut gleitet (1 = bleibt), proWort: ein Laut pro Wort statt pro Silbe (Tiere).
const STIMMEN = {
  wichtler: { f: 560, art: 'square', laut: 0.014, dauer: 0.055, spanne: 1 },
  fips: { f: 720, art: 'triangle', laut: 0.04, dauer: 0.045, spanne: 0.9 },
  knorz: { f: 300, art: 'square', laut: 0.012, dauer: 0.07, spanne: 0.25 },
  marzipa: { f: 470, art: 'sine', laut: 0.05, dauer: 0.07, spanne: 1, gleit: 1.06 },
  weihnachtsmann: { f: 140, art: 'triangle', laut: 0.07, dauer: 0.11, spanne: 0.5, gleit: 0.94 },
  hobel: { f: 640, art: 'square', laut: 0.011, dauer: 0.04, spanne: 0.6 },
  feile: { f: 430, art: 'sawtooth', laut: 0.012, dauer: 0.04, spanne: 0.6 },
  frost: { f: 380, art: 'sine', laut: 0.05, dauer: 0.09, spanne: 0.7, gleit: 0.9 },
  amboss: { f: 120, art: 'sawtooth', laut: 0.026, dauer: 0.08, spanne: 0.4 },
  kind: { f: 840, art: 'sine', laut: 0.045, dauer: 0.05, spanne: 1 },
  brummbart: { f: 105, art: 'triangle', laut: 0.07, dauer: 0.14, spanne: 0.2, gleit: 0.97 },
  huhu: { f: 430, art: 'sine', laut: 0.06, dauer: 0.26, spanne: 0.3, gleit: 0.82, proWort: true },
  hund: { f: 170, art: 'sawtooth', laut: 0.03, dauer: 0.16, spanne: 0.3, gleit: 0.6, proWort: true },
  polka: { f: 95, art: 'sawtooth', laut: 0.025, dauer: 0.2, spanne: 0.2, gleit: 0.7, proWort: true },
  // erzaehler: keine Stimme, der Erzähler ist nur Text
};

// Halbtöne, die jeder Vokal den Ton hebt oder senkt: So klingt derselbe Satz immer gleich.
const VOKAL = { a: 0, e: 2, i: 4, o: -2, u: -4, y: 1 };
const istBuchstabe = (z) => /[a-zäöü]/i.test(z || '');
const istVokal = (z) => (z || '').toLowerCase() in VOKAL;
let letzterLaut = 0;

function laut(st, halbton) {
  const t0 = ctx.currentTime;
  const f = st.f * 2 ** ((halbton * st.spanne) / 12);
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = st.art;
  o.frequency.setValueAtTime(f, t0);
  if (st.gleit && st.gleit !== 1) o.frequency.exponentialRampToValueAtTime(f * st.gleit, t0 + st.dauer);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(st.laut, t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + st.dauer);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + st.dauer + 0.03);
  letzterLaut = t0;
}

// Die Buchstaben von `von` bis vor `bis` sind gerade erschienen. Ein Laut beginnt am ersten Vokal einer
// Silbe (bei Tieren am Anfang eines Worts); höchstens einer pro Aufruf, und nie so dicht, dass sie verschwimmen.
export function plappern(wer, text, von, bis) {
  const st = STIMMEN[wer];
  if (!ctx || stumm || !st) return;
  if (ctx.currentTime - letzterLaut < Math.min(0.06, st.dauer * 0.8)) return;
  for (let i = von; i < bis; i++) {
    const z = text[i], vor = text[i - 1];
    const anfang = st.proWort ? istBuchstabe(z) && !istBuchstabe(vor) : istVokal(z) && !istVokal(vor);
    if (!anfang) continue;
    let halbton = VOKAL[z.toLowerCase()] ?? 0;
    // Fragen gehen am Ende nach oben.
    const satzEnde = text.slice(i).search(/[.!?]/);
    if (satzEnde >= 0 && satzEnde < 8 && text[i + satzEnde] === '?') halbton += 4;
    laut(st, halbton);
    return;
  }
}
