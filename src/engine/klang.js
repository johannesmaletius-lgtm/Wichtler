// Kleine Klänge mit WebAudio, ohne Sounddateien.

let ctx = null;
let stumm = false;

// Drei Kanäle mit eigener Lautstärke (Menü „Sound“), alle über den Hauptkanal, den der Tonknopf stumm schaltet.
const TON_SPEICHER = 'wichtler-ton-1';
const pegel = { musik: 1, effekte: 1, stimmen: 1 };
try {
  const p = JSON.parse(localStorage.getItem(TON_SPEICHER));
  for (const k of Object.keys(pegel)) if (p && Number.isFinite(p[k])) pegel[k] = Math.max(0, Math.min(1, p[k]));
} catch { /* Standard */ }
let haupt = null;
const kanal = {};
function bus(name) {
  if (!ctx) return null;
  if (!haupt) {
    haupt = ctx.createGain();
    haupt.gain.value = stumm ? 0 : 1;
    haupt.connect(ctx.destination);
    for (const k of Object.keys(pegel)) {
      kanal[k] = ctx.createGain();
      kanal[k].gain.value = pegel[k];
      kanal[k].connect(haupt);
    }
  }
  return kanal[name];
}
function gleite(param, ziel, dauer = 0.3) {
  const t = ctx.currentTime;
  param.cancelScheduledValues(t);
  param.setValueAtTime(param.value, t);
  param.linearRampToValueAtTime(ziel, t + dauer);
}

export function lautstaerke(name) { return pegel[name]; }
export function setzeLautstaerke(name, wert) {
  if (!(name in pegel)) return;
  pegel[name] = Math.max(0, Math.min(1, wert));
  if (kanal[name]) gleite(kanal[name].gain, pegel[name], 0.08);
  try { localStorage.setItem(TON_SPEICHER, JSON.stringify(pegel)); } catch { /* privat-Modus */ }
}

export function klangStart() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  musikNachGeste();
}

export function istStumm() { return stumm; }

export function stummSchalten() {
  stumm = !stumm;
  if (haupt) gleite(haupt.gain, stumm ? 0 : 1);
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
  o.connect(g).connect(bus('effekte'));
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
      o.connect(g).connect(bus('effekte'));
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
    o.connect(g).connect(bus('effekte'));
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
  // Für Minispiele: Serie von Treffern (je länger, desto höher), Einsammeln, Umdrehen, Mäusepiepsen,
  // Windstoß und ein kleiner Jubel am Ende.
  serie(n = 1) {
    const grund = 523 * 2 ** (Math.min(n - 1, 7) / 12 * 2);
    [1, 1.25, 1.5, 2].slice(0, Math.min(4, n + 1)).forEach((k, i) => ton(grund * k, i * 0.07, 0.28, 0.045, 'triangle'));
  },
  ping(stufe = 0) {
    const f = 1320 * 2 ** (Math.min(stufe, 12) / 12);
    ton(f, 0, 0.18, 0.04, 'sine');
    ton(f * 2, 0.03, 0.12, 0.015, 'sine');
  },
  wende() {
    ton(520, 0, 0.05, 0.03, 'triangle');
    ton(780, 0.03, 0.06, 0.025, 'triangle');
  },
  quiek() {
    if (!ctx || stumm) return;
    const t0 = ctx.currentTime;
    for (const s of [0, 0.11]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(2400, t0 + s);
      o.frequency.exponentialRampToValueAtTime(3400, t0 + s + 0.06);
      g.gain.setValueAtTime(0.0001, t0 + s);
      g.gain.exponentialRampToValueAtTime(0.025, t0 + s + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + s + 0.08);
      o.connect(g).connect(bus('effekte'));
      o.start(t0 + s);
      o.stop(t0 + s + 0.1);
    }
  },
  wusch(laut = 0.05) {
    if (!ctx || stumm) return;
    const t0 = ctx.currentTime, dauer = 0.35;
    const puffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * dauer), ctx.sampleRate);
    const d = puffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const q = ctx.createBufferSource();
    q.buffer = puffer;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(600, t0);
    f.frequency.exponentialRampToValueAtTime(2400, t0 + dauer);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(laut, t0 + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
    q.connect(f).connect(g).connect(bus('effekte'));
    q.start(t0);
    q.stop(t0 + dauer);
  },
  // Stall-Level (Kapitel 3): Begegnung im Stroh, Treffer, Schaufelstiel an die Stirn, Wind kündigt sich an.
  begegnung() {
    [392, 523, 392, 523, 659, 784].forEach((f, i) => ton(f, i * 0.06, 0.09, 0.035, 'square'));
    ton(1047, 0.4, 0.3, 0.04, 'square');
  },
  treffer(stark = false) {
    ton(stark ? 880 : 520, 0, 0.08, 0.05, 'square');
    ton(stark ? 1320 : 390, 0.05, 0.12, 0.04, 'square');
  },
  autsch() {
    ton(300, 0, 0.1, 0.05, 'sawtooth');
    ton(200, 0.08, 0.18, 0.04, 'sawtooth');
  },
  bonk() {
    ton(160, 0, 0.12, 0.08, 'triangle');
    ton(110, 0.02, 0.2, 0.06, 'square');
    [1200, 1500, 1800].forEach((f, i) => ton(f, 0.15 + i * 0.07, 0.15, 0.015, 'sine'));
  },
  pfeifen() {
    if (!ctx || stumm) return;
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(700, t0);
    o.frequency.exponentialRampToValueAtTime(1250, t0 + 0.7);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.012, t0 + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.8);
    o.connect(g).connect(bus('effekte'));
    o.start(t0);
    o.stop(t0 + 0.85);
  },
  jubel() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => ton(f, i * 0.09, i === 6 ? 0.9 : 0.3, 0.05, 'triangle'));
    for (let i = 0; i < 6; i++) glocke(1568 + (i % 3) * 200, 0.5 + i * 0.08, 0.025);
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
  o.connect(g).connect(bus('stimmen'));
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

// ---------- Musik ----------
// Jedes Kapitel hat seinen Song (musik/). Er läuft in Schleife: Kurz vor dem Ende startet eine
// zweite Kopie von vorn und wird eingeblendet, während die erste ausblendet. So gibt es keinen
// harten Schnitt, auch wenn ein Song am Ende ausklingt. Beim Kapitelwechsel wird übergeblendet.

const SONGS = {
  1: { datei: 'musik/kapitel1-werkstatt.mp3', ende: 99.6 },
  2: { datei: 'musik/kapitel2-wunschbuch.mp3', ende: 99.6 },
  3: { datei: 'musik/kapitel3-nacht.mp3', ende: 94.5 }, // klingt danach aus
  4: { datei: 'musik/kapitel4-sternenweg.mp3', ende: 99.6 },
};
const MUSIK_LAUT = 0.32;
const SCHLEIFE_BLENDE = 3;   // s, Überblendung am Schleifenpunkt
const WECHSEL_BLENDE = 2;    // s, Überblendung beim Kapitelwechsel

let gewuenscht = 0;          // Kapitelnummer, deren Song laufen soll (0 = keiner)
let laufend = null;          // { nr, decks: [deck, deck], aktiv }
const ausklingend = new Set();
const spuren = {};           // je Kapitel einmal angelegt und wiederverwendet

function deck(datei) {
  const el = new Audio(datei);
  el.preload = 'auto';
  const g = ctx.createGain();
  g.gain.value = 0;
  ctx.createMediaElementSource(el).connect(g).connect(bus('musik'));
  return { el, g };
}

function blende(d, ziel, dauer) { gleite(d.g.gain, ziel, dauer); }

function spiele(d) {
  const p = d.el.play();
  if (p && p.catch) p.catch(() => { /* ohne Geste blockiert: der nächste Klick startet neu */ });
}

function ausblenden(spur) {
  ausklingend.add(spur);
  for (const d of spur.decks) blende(d, 0, WECHSEL_BLENDE);
  setTimeout(() => {
    ausklingend.delete(spur);
    if (laufend === spur) return;
    for (const d of spur.decks) d.el.pause();
  }, WECHSEL_BLENDE * 1000 + 100);
}

// Welcher Song laufen soll. Darf jedes Bild aufgerufen werden.
export function musik(nr) {
  if (!SONGS[nr]) nr = 0;
  gewuenscht = nr;
  if (!ctx) return;
  if (laufend && laufend.nr !== nr) { ausblenden(laufend); laufend = null; }
  if (!nr) return;
  if (!laufend) {
    const song = SONGS[nr];
    laufend = spuren[nr] || (spuren[nr] = { nr, ende: song.ende, decks: [deck(song.datei), deck(song.datei)], aktiv: 0 });
    ausklingend.delete(laufend);
    if (laufend.decks.every((d) => d.el.paused)) { laufend.aktiv = 0; laufend.decks[0].el.currentTime = 0; }
    spiele(laufend.decks[laufend.aktiv]);
    blende(laufend.decks[laufend.aktiv], MUSIK_LAUT, WECHSEL_BLENDE);
    return;
  }
  // Schleife: kurz vor dem Ende die andere Kopie von vorn einblenden.
  const a = laufend.decks[laufend.aktiv];
  if (!a.el.paused && a.el.currentTime >= laufend.ende - SCHLEIFE_BLENDE) {
    laufend.aktiv = 1 - laufend.aktiv;
    const b = laufend.decks[laufend.aktiv];
    b.el.currentTime = 0;
    spiele(b);
    blende(b, MUSIK_LAUT, SCHLEIFE_BLENDE);
    blende(a, 0, SCHLEIFE_BLENDE);
    setTimeout(() => { if (!laufend || laufend.decks[laufend.aktiv] !== a) a.el.pause(); }, SCHLEIFE_BLENDE * 1000 + 100);
  }
}

// Nach einer Geste: was ohne Geste blockiert war, jetzt starten.
function musikNachGeste() {
  if (!ctx) return;
  musik(gewuenscht);
  if (laufend) {
    const a = laufend.decks[laufend.aktiv];
    if (a.el.paused && !document.hidden) spiele(a);
  }
}

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend();
  else ctx.resume();
});
