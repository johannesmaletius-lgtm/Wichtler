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
export async function passtNicht(g, item, flaeche) {
  const gg = g.g.gegenstaende[item];
  if (item === 'fips') {
    if (!g.fipsDabei()) return g.sag('wichtler', 'Fips is somewhere else right now.');
    return g.sag('fips', ZUFALL(['I can\'t help with that.', 'Let me take a look. Nope.']));
  }
  if (gg && gg.thema && flaeche) return g.sag('wichtler', 'You can\'t talk to that.');
  await g.sag('wichtler', ZUFALL(['Those don\'t go together.', 'Nope.', 'Not even Fips would try that.', 'I don\'t think that would do anything.']));
}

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
