// Was alle Kapitel gleich machen: Hinweise und Standardantworten.
// Die Sätze stehen nur hier, damit sie in allen Kapiteln wörtlich gleich sind und nur einmal
// vertont werden müssen (tools/sprachskript.py).

export const ZUFALL = (liste) => liste[Math.floor(Math.random() * liste.length)];

const TIPP_PAUSE = 20; // Sekunden Spielzeit zwischen zwei Hinweisstufen

// Hinweise (Klick auf Wichtler oder Fips). TIPPS spricht Fips, sobald er dabei ist, auch wenn er
// gerade woanders wartet (dann ruft er von dort). TIPPS_ALLEIN spricht Wichtler, bevor er Fips hat.
// Jeder Eintrag: [id, (g) => offen?, [Stufe 1, Stufe 2, …]], eine Stufe darf eine Funktion (g) => Text sein.
export function tippGeber(TIPPS, TIPPS_ALLEIN = []) {
  return async function tipp(g, wer) {
    if (wer === 'fips' && !g.fipsDabei()) return;
    const sprecherId = g.flag('fips_dabei') ? 'fips' : 'wichtler';
    const liste = sprecherId === 'fips' ? TIPPS : TIPPS_ALLEIN;
    const t = liste.find(([, offen]) => offen(g));
    if (!t) return g.sag(sprecherId, 'I\'m stuck too. Let\'s look around everywhere again.');
    const [id, , texte] = t;
    const st = g.zustand.tippStufe;
    const zeit = g.zustand.tippZeit || (g.zustand.tippZeit = {});
    const n = st[id] || 0;
    // Die nächste Stufe gibt es erst nach einer Denkpause (Spielzeit). Wer schnell nochmal klickt,
    // hört die vorige Stufe noch einmal, nicht gleich die Lösung.
    const zuFrueh = n > 0 && n < texte.length && g.zustand.spielzeit - (zeit[id] || 0) < TIPP_PAUSE;
    const stufe = zuFrueh ? n - 1 : Math.min(n, texte.length - 1);
    if (!zuFrueh) { st[id] = n + 1; zeit[id] = g.zustand.spielzeit; }
    let text = texte[stufe];
    if (typeof text === 'function') text = text(g);
    if (zuFrueh) await g.sag(sprecherId, 'Let\'s think about it for a moment first.');
    await g.sag(sprecherId, text);
  };
}

// Etwas passt nicht zusammen: ein Gegenstand auf einer Fläche oder zwei Gegenstände.
// Wer dasselbe Falsche immer wieder probiert, bekommt andere, ungeduldigere Antworten.
const FALSCH = [
  'Those don\'t go together.', 'Nope.', 'Not even Pip would try that.', 'I don\'t think that would do anything.',
  'That makes no sense. Not even at the North Pole.', 'Hmm. No.', 'If that worked, Stampwell would have a form for it.',
  'I could try. But I\'d only look silly.', 'Those two have nothing to say to each other.', 'That\'s not how this works.',
  'Nice idea. Wrong idea, but nice.', 'My elf instinct says no.',
];
const FALSCH_NOCHMAL = [
  'I tried that already. It didn\'t work then either.', 'Still no. Things don\'t change just because I\'m stubborn.',
  'Again? Even Stampwell gives up after the second try.', 'That didn\'t work a moment ago. It won\'t work now.',
];
const FALSCH_OFT = [
  'All right, I get it. That\'s never going to work.', 'Maybe I should try something completely different.',
  'If I keep doing that, Pip will start laughing at me.',
];
const FIPS_FALSCH = ['I can\'t help with that.', 'Let me take a look. Nope.', 'Me? For that? No idea how.', 'I\'m small, not magic.', 'Ask me something easier.'];

export async function passtNicht(g, item, flaeche, item2) {
  const gg = g.g.gegenstaende[item];
  if (item === 'fips') {
    if (!g.fipsDabei()) return g.sag('wichtler', 'Pip is somewhere else right now.');
    return g.sag('fips', ZUFALL(FIPS_FALSCH));
  }
  if (gg && gg.thema && flaeche) return g.sag('wichtler', ZUFALL(['You can\'t talk to that.', 'That won\'t answer. I already know.', 'Talking to furniture. Is that what I\'ve come to?']));
  const ziel = flaeche ? `${g.zustand.ort}:${flaeche.id}` : [item, item2].sort().join('+');
  const n = g.zaehle(`falsch_${item}_${ziel}`);
  const gesamt = g.zaehle('falsch_gesamt');
  if (n === 2) return g.sag('wichtler', ZUFALL(FALSCH_NOCHMAL));
  if (n >= 3) return g.sag('wichtler', ZUFALL(FALSCH_OFT));
  if (gesamt % 7 === 0 && g.fipsDabei()) return g.sag('fips', ZUFALL(['You\'re just trying everything with everything, aren\'t you?', 'I can hear you thinking. It sounds like guessing.']));
  await g.sag('wichtler', ZUFALL(FALSCH));
}

// Dieselbe Frage zum wiederholten Mal: Die Figur merkt es. Gibt einen Satz zurück, der vor die
// eigentliche Antwort kommt, oder null beim ersten Mal. Beispiel:
//   const vorweg = nochmalGefragt(g, 'knorz_pass'); if (vorweg) await g.sag('knorz', vorweg);
const NOCHMAL = [
  'I already told you that.', 'Again? All right. Once more.', 'Weren\'t you listening the first time?',
  'You asked me that already.', 'Same question, same answer.',
];
const NOCHMAL_OFT = [
  'Do you want me to write it down for you?', 'I\'m starting to think you just like the sound of my voice.',
  'If you ask one more time, the answer will still be the same.', 'Elfie. Really.',
];
export function nochmalGefragt(g, frage) {
  const n = g.zaehle(`frage_${frage}`);
  if (n === 1) return null;
  if (n === 2) return ZUFALL(NOCHMAL);
  return ZUFALL(NOCHMAL_OFT);
}

// Ein Ding wird zum dritten, fünften … Mal angesehen (Spiel ruft das bei festen Ansehen-Texten auf).
const BLICK_NOCHMAL = [
  'Looking at it harder won\'t change it.', 'It hasn\'t changed since the last time I looked.', 'I know every detail of it by now.',
  'If I keep staring, it will start staring back.', 'Nothing new there. Nothing at all.',
];
export function nochmalAngesehen() { return ZUFALL(BLICK_NOCHMAL); }

// Ein Gegenstand auf Wichtler oder Fips, wenn das Kapitel nichts Eigenes dafür hat.
export async function mitFigur(g, figurId, item) {
  if (item === 'lebkuchen') return g.sag('wichtler', 'I\'ll save it. For someone who likes crooked ones.');
  if (item === 'waermflasche' && figurId === 'fips') return g.sag('fips', 'Oh, warm! Can I keep it? No? Oh, all right.');
  if (figurId === 'fips') return g.sag('fips', 'I don\'t need that. You keep it.');
  return g.sag('wichtler', 'That doesn\'t help me either.');
}

// Fips mit der brennenden Laterne, wenn sie hier nichts Besonderes bewirkt.
export function mutigMitLaterne(g) {
  return g.sag('fips', 'With the lantern, I\'m brave enough to go almost anywhere. Just tell me where.');
}
