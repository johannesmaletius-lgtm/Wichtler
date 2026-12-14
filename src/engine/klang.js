// Kleine Klänge mit WebAudio, ohne Sounddateien.

let ctx = null;
let stumm = false;

export function klangStart() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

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
  uhrschlag() {
    glocke(196, 0, 0.18);
    glocke(196, 0.9, 0.16);
    glocke(1568, 1.7, 0.05);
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
