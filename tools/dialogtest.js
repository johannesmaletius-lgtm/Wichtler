// Prüft alle Dialoge von Kapitel 1 und 2.
// 1. Spielt beide Kapitel mit den Durchlauf-Skripten durch und merkt sich jeden neuen Spielstand.
// 2. Probiert in jedem Spielstand und jedem erreichbaren Raum alles aus: jede Fläche ansehen und benutzen,
//    jeden Gegenstand auf jede Fläche und Figur, jede Kombination im Inventar, jeden Gesprächszweig
//    (bis drei Antworten tief), Hinweise, Intros, Uhrschlag und die Zeit-Ereignisse (Teig, Tee).
// 3. Meldet Fehler, hängende Abläufe, unbekannte Sprecher, Platzhalter, Sätze von Figuren, die nicht im
//    Raum sind, zu lange Sprechblasen und Verstöße gegen die Regeln unten.
// Aufruf: Repo-Ordner mit einem lokalen Server ausliefern
//   python3 -m http.server 8150 --bind 127.0.0.1
// dann: node tools/dialogtest.js [--saetze datei.txt]
// Braucht Playwright mit Chromium. Endet mit Code 1, wenn etwas gefunden wurde.
const fs = require('fs');
const path = require('path');
const Module = require('module');
const { chromium } = require('playwright');

const URL = 'http://127.0.0.1:8150/';
const SAETZE = process.argv.includes('--saetze') ? process.argv[process.argv.indexOf('--saetze') + 1] : null;

// Welche Räume in einem Spielstand erreichbar sind.
const ORTE_ERREICHBAR = {
  1: (z) => ['sockenkammer', ...(z.geloest.socken_weg ? ['vorzimmer', 'werkstatt', 'backstube'] : []), ...(z.flags.falltuer_offen ? ['lagerkeller'] : [])],
  2: () => ['buero', 'hof', 'archiv', 'schmiede', 'backstube'],
};
// Sekunden seit dem Uhrschlag: 40 = Ruhe, 3 = Knorz stempelt / Huhu fliegt.
const PHASEN = { vorzimmer: [40, 3], archiv: [40, 3] };
// Wo eine Figur sprechen darf.
const ANWESEND = {
  1: { knorz: ['vorzimmer', 'sockenkammer'], marzipa: ['backstube'], weihnachtsmann: ['buero', 'sockenkammer', 'vorzimmer'], hobel: ['werkstatt'], feile: ['werkstatt'] },
  2: { marzipa: ['backstube'], weihnachtsmann: ['buero'], frost: ['hof'], huhu: ['archiv'], amboss: ['schmiede'], knorz: [], hobel: [], feile: [] },
};
// Sätze, die Fips sagen darf, obwohl er nicht neben Wichtler steht (in der Rolle, im Nest, vor dem Keller).
const FIPS_ABWESEND_ERLAUBT = [/^rolle: benutzen$/, /^staubwedel → rolle$/, /^fips → nest$/, /^betreten lagerkeller$/, /→ Figur fips$/];
// Inhaltliche Regeln: in Spielständen, auf die "wenn" passt, darf "verboten" nicht vorkommen.
const REGELN = [
  { name: 'Amboss redet nach dem Schmieden, als wäre der Hammer noch weg', kapitel: 2, wenn: (z) => z.geloest.kufe, verboten: /Steckt im Brunnen|nie wieder/ },
  { name: 'Frost steht schon im Schatten', kapitel: 2, wenn: (z) => z.flags.frost_schatten, verboten: /genau am Baum|geht er ein Stück weg/ },
  { name: 'Brille erwähnt, bevor Fips im Nest war', kapitel: 2, wenn: (z) => !z.geloest.nest, verboten: /Fips sagt, da blitzt/ },
  { name: 'leere Spieluhr klappert', kapitel: 1, wenn: (z) => z.geloest.kurbel, verboten: /Drinnen klappert etwas/ },
  { name: 'Satz ohne Artikel', verboten: /^Mit .* kann man nicht reden/ },
];
// Gegenstände, die in einem Spielstand nicht verloren gehen dürfen.
const BEHALTEN = [{ kapitel: 2, wenn: (z) => z.geloest.kufe, gegenstand: 'gluekshammer' }];

// ---------- 1. Spielstände aus den Durchläufen ----------

async function spielstaende(nr) {
  const datei = path.join(__dirname, `durchlauf-kapitel-${nr}.js`);
  let s = fs.readFileSync(datei, 'utf8');
  const merken = `
  await page.evaluate(() => {
    const g = window.wichtler; window.__snaps = []; const seen = new Set();
    const merk = () => { const z = g.zustand; const f = { ...z.flags };
      for (const k of Object.keys(f)) if (/^satz_|_satz$|_bis$|schublade_offen/.test(k)) delete f[k];
      const key = JSON.stringify([z.inventar.slice().sort(), f, Object.keys(z.geloest).sort(), z.timer.teig ? 1 : 0]);
      if (!seen.has(key)) { seen.add(key); window.__snaps.push(JSON.stringify(z)); } };
    for (const m of ['loese', 'setze', 'gib', 'nimm', 'tausche']) { const alt = g[m].bind(g); g[m] = (...a) => { const r = alt(...a); merk(); return r; }; }
    merk();
  });`;
  const teile = [
    [/(window\.wichtlerStart\(true(, \d)?\); \}\);)/, `$1${merken}`],
    [/await page\.screenshot\([^;]*\);/g, ''],
    ['await browser.close();', 'global.__dialogSnaps = await page.evaluate(() => window.__snaps);\n  await browser.close();'],
    ['(async () => {', 'global.__dialogLauf = (async () => {'],
  ];
  for (const [alt, neu] of teile) {
    const vorher = s;
    s = s.replace(alt, neu);
    if (s === vorher) throw new Error(`durchlauf-kapitel-${nr}.js hat sich geändert, Stelle nicht gefunden: ${alt}`);
  }
  const ausgabe = [];
  const log = console.log;
  console.log = (...a) => ausgabe.push(a.join(' '));
  try {
    const m = new Module(datei, module);
    m.filename = datei;
    m.paths = Module._nodeModulePaths(__dirname);
    m._compile(s, datei);
    await global.__dialogLauf;
  } finally { console.log = log; }
  const text = ausgabe.join('\n');
  if (/FEHLER/.test(text)) throw new Error(`Durchlauf Kapitel ${nr} gescheitert:\n${text}`);
  return global.__dialogSnaps;
}

// ---------- 2. Proben im Browser ----------

function seitenProben() {
  const g = window.wichtler;
  const mess = document.createElement('canvas').getContext('2d');
  mess.font = 'bold 70px "Trebuchet MS", "Segoe UI", Arial, sans-serif';
  const zeilen = (t, breite) => {
    const z = []; let a = '';
    for (const w of t.split(' ')) { const p = a ? a + ' ' + w : w; if (mess.measureText(p).width > breite * 10 && a) { z.push(a); a = w; } else a = p; }
    if (a) z.push(a);
    return z;
  };
  let cur = null;
  const neu = (desc, ort, phase, script = []) => ({ desc, ort, phase, script, choiceN: 0, prompts: [], lines: [] });
  g.modus = 'probe';
  g.sag = async (wer, text) => {
    if (!cur) return;
    cur.lines.push({ wer, text, ort: g.zustand.ort, fipsDa: g.fipsDabei(), pos: g.sprecherPos(wer), bekannt: !!g.g.sprecher[wer], n: zeilen(text, 170).length });
    if (cur.lines.length > 300) throw new Error('Endlosschleife');
  };
  g.waehle = async (opts) => {
    const n = cur.choiceN++;
    cur.prompts.push(opts.slice());
    const i = n < cur.script.length ? cur.script[n] : opts.length - 1;
    cur.lines.push({ wer: '>', text: opts[i], optBreit: Math.max(...opts.map((o) => mess.measureText('▸ ' + o).width / 10)) });
    return i;
  };
  g.geh = async (x, y) => { g.wichtler.x = x; g.wichtler.y = y; return true; };
  g.warte = async () => {};
  g.geheZu = async (ortId, eingang) => {
    g.zustand.ort = ortId;
    const e = (g.ort.eingaenge && g.ort.eingaenge[eingang]) || g.ort.eingaenge.start;
    g.wichtler.x = e[0]; g.wichtler.y = e[1]; g.fips.x = e[0] - 16; g.fips.y = e[1] + 2;
    cur.lines.push({ wer: '→', text: ortId });
    if (g.ort.betreten) await g.ort.betreten(g);
  };
  g.ende = (d) => { cur.lines.push({ wer: 'ENDE', text: d.zeilen.join(' | ') }); };
  g.hinweis = (t) => { if (cur) cur.lines.push({ wer: 'HINWEIS', text: t }); };
  const lade = (snap, ortId, phase) => {
    const z = JSON.parse(snap);
    g.g = g.alle[(z.kapitel || 1) - 1];
    z.spielzeit = Math.max(z.spielzeit, 300);
    z.letzterSchlag = z.spielzeit - phase;
    if (ortId) z.ort = ortId;
    g.zustand = z;
    const e = g.ort.eingaenge.start;
    g.wichtler.x = e[0]; g.wichtler.y = e[1]; g.fips.x = e[0] - 16; g.fips.y = e[1] + 2;
    g.blase = null; g.auswahl = null; g.gewaehlt = null; g.beschaeftigt = 0;
  };
  const fertig = (out) => { cur.inv = g.zustand.inventar.slice(); out.push(cur); cur = null; };
  const versuch = async (fn) => {
    try {
      await Promise.race([fn(), new Promise((_, nein) => setTimeout(() => nein(new Error('Zeitüberschreitung')), 5000))]);
    } catch (e) { cur.error = String((e && e.stack) || e); }
  };

  window.__probeRaum = async (snap, ortId, phase) => {
    const out = [];
    const run = async (desc, fn) => {
      const queue = [[]];
      while (queue.length) {
        const script = queue.shift();
        lade(snap, ortId, phase);
        cur = neu(desc, ortId, phase, script);
        await versuch(fn);
        const c = cur;
        fertig(out);
        if (script.length < 3 && c.prompts.length > script.length) {
          const opts = c.prompts[script.length];
          for (let i = 0; i < opts.length - 1; i++) queue.push([...script, i]);
        }
      }
    };
    lade(snap, ortId, phase);
    const inv = [...g.zustand.inventar];
    for (const f of g.flaechen()) {
      await run(`${f.id}: ansehen`, () => g.ansehen(f));
      if (!f.ausgang) await run(`${f.id}: benutzen`, () => (f.benutzen ? f.benutzen(g) : g.ansehen(f)));
      for (const it of inv) {
        await run(`${it} → ${f.id}`, async () => {
          const h = f.mit && f.mit[it];
          if (h) await h(g); else if (f.mitSonst) await f.mitSonst(g, it); else await g.g.passtNicht(g, it, f);
        });
      }
    }
    lade(snap, ortId, phase);
    const figuren = g.fipsDabei() ? ['wichtler', 'fips'] : ['wichtler'];
    for (const fig of figuren) {
      await run(`Hinweis über ${fig}`, async () => { await g.g.tipp(g, fig); await g.g.tipp(g, fig); });
      for (const it of inv) await run(`${it} → Figur ${fig}`, () => g.g.mitFigur(g, fig, it));
    }
    lade(snap, ortId, phase);
    if (g.ort.betreten) await run(`betreten ${ortId}`, () => g.ort.betreten(g));
    return out;
  };

  window.__probeInventar = async (snap) => {
    const out = [];
    const inv = JSON.parse(snap).inventar;
    const run = async (desc, fn) => { lade(snap, null, 40); cur = neu(desc, g.zustand.ort, 40); await versuch(fn); fertig(out); };
    for (const a of inv) {
      await run(`${a}: ansehen (Inventar)`, () => g.ansehenGegenstand(a));
      for (const b of inv) if (a !== b) await run(`${a} + ${b}`, () => g.kombiniere(a, b));
    }
    return out;
  };

  window.__probeSonst = async (snap1, snap2, mitTeig, mitTee) => {
    const out = [];
    const run = async (desc, snap, ort, fn) => { lade(snap, ort, 40); cur = neu(desc, ort, 40); await versuch(fn); await new Promise((r) => setTimeout(r, 50)); fertig(out); };
    await run('Intro Kapitel 1', snap1, 'sockenkammer', () => g.alle[0].intro(g));
    await run('Intro Kapitel 2', snap2, 'buero', () => g.alle[1].intro(g));
    await run('Uhrschlag Kapitel 1', snap1, 'sockenkammer', () => g.alle[0].uhrschlag(g));
    await run('Uhrschlag Kapitel 2, Archiv', snap2, 'archiv', () => g.alle[1].uhrschlag(g));
    for (const [snap, timer] of [[mitTeig, 'teig'], [mitTee, 'tee']]) {
      for (const rest of [5, -1]) {
        await run(`Zeit: ${timer}, Rest ${rest} s`, snap, null, async () => {
          const z = g.zustand;
          z.timer[timer] = z.spielzeit + rest;
          z.timer[timer + 'Warnung'] = rest <= 0;
          g.g.takt(g, 0);
        });
      }
    }
    return out;
  };
}

// ---------- 3. Auswertung ----------

function auswerten(proben, snaps) {
  const funde = new Map();
  const melde = (art, p, text) => {
    const key = /^Regel|verloren|Fips spricht/.test(art) ? art : art + '|' + text;
    if (!funde.has(key)) funde.set(key, { art, text, n: 0, bsp: `Kapitel ${p.kapitel} ${p.ort} [${p.desc}]${p.script.length ? ' Wahl ' + p.script : ''}` });
    funde.get(key).n++;
  };
  const saetze = new Set();
  for (const p of proben) {
    const z = p.snap >= 0 ? JSON.parse(snaps[p.kapitel][p.snap]) : null;
    if (p.error) melde('Fehler im Ablauf', p, p.error.split('\n')[0]);
    if (!p.lines.length && !/Hinweis über|betreten|^Zeit:/.test(p.desc)) melde('Keine Reaktion', p, p.desc);
    for (const r of REGELN) {
      if ((r.kapitel && r.kapitel !== p.kapitel) || (r.wenn && (!z || !r.wenn(z)))) continue;
      for (const l of p.lines) if (r.verboten.test(l.text)) melde(`Regel: ${r.name}`, p, `${l.wer}: ${l.text}`);
    }
    for (const b of BEHALTEN) {
      if (b.kapitel === p.kapitel && z && b.wenn(z) && z.inventar.includes(b.gegenstand) && !p.inv.includes(b.gegenstand)) melde('Gegenstand verloren', p, b.gegenstand);
    }
    for (const l of p.lines) {
      if (l.wer === '>') { if (l.optBreit > 300) melde('Antwort zu breit für die Auswahl', p, l.text); continue; }
      if (['→', 'ENDE'].includes(l.wer)) continue;
      saetze.add(`${l.wer}: ${l.text}`);
      if (/undefined|null|NaN|\[object/.test(l.text)) melde('Platzhalter im Text', p, l.text);
      if (/ {2}|\.\.\.|"| [,.!?]/.test(l.text)) melde('Satzzeichen', p, l.text);
      if (l.wer === 'HINWEIS') continue;
      if (!l.bekannt) melde('Sprecher unbekannt', p, `${l.wer}: ${l.text}`);
      if (l.n >= 5) melde(`Sprechblase mit ${l.n} Zeilen`, p, `${l.wer}: ${l.text}`);
      if (l.wer === 'fips' && !l.fipsDa && !FIPS_ABWESEND_ERLAUBT.some((r) => r.test(p.desc))) melde('Fips spricht, ist aber nicht da', p, l.text);
      const wo = (ANWESEND[p.kapitel] || {})[l.wer];
      if (wo && !wo.includes(l.ort)) melde(`Sprecher nicht im Raum (${l.ort})`, p, `${l.wer}: ${l.text}`);
      if (l.pos && (l.pos[0] < 0 || l.pos[0] > 320 || l.pos[1] < 0 || l.pos[1] > 180)) melde('Sprechblase außerhalb des Bildes', p, `${l.wer}: ${l.text}`);
    }
  }
  return { funde: [...funde.values()], saetze };
}

// ---------- Ablauf ----------

(async () => {
  const snaps = {};
  for (const nr of [1, 2]) {
    snaps[nr] = await spielstaende(nr);
    console.log(`Kapitel ${nr}: ${snaps[nr].length} Spielstände`);
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 808 } });
  const seitenfehler = [];
  page.on('pageerror', (e) => seitenfehler.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') seitenfehler.push(m.text()); });
  await page.goto(URL + '?schnell');
  await page.waitForTimeout(500);
  await page.evaluate(() => { localStorage.clear(); window.wichtlerStart(true); });
  await page.waitForTimeout(300);
  await page.evaluate(seitenProben);

  const proben = [];
  const dazu = (liste, kapitel, snap) => { for (const p of liste) { p.kapitel = kapitel; p.snap = snap; proben.push(p); } };
  for (const k of [1, 2]) {
    for (const [i, snap] of snaps[k].entries()) {
      const z = JSON.parse(snap);
      for (const ort of ORTE_ERREICHBAR[k](z)) {
        for (const ph of PHASEN[ort] || [40]) dazu(await page.evaluate(([s, o, p]) => window.__probeRaum(s, o, p), [snap, ort, ph]), k, i);
      }
      dazu(await page.evaluate((s) => window.__probeInventar(s), snap), k, i);
    }
  }
  const mitTeig = snaps[1].find((s) => JSON.parse(s).inventar.includes('teigstempel_weich'));
  const mitTee = snaps[2].find((s) => JSON.parse(s).inventar.includes('tee_heiss'));
  const sonst = await page.evaluate((a) => window.__probeSonst(...a), [snaps[1][0], snaps[2][0], mitTeig, mitTee]);
  sonst.forEach((p) => { p.kapitel = /Kapitel 2|tee/.test(p.desc) ? 2 : 1; p.snap = -1; proben.push(p); });
  await browser.close();

  const { funde, saetze } = auswerten(proben, snaps);
  for (const e of seitenfehler) funde.push({ art: 'Fehler auf der Seite', text: e, n: 1, bsp: '' });
  console.log(`${proben.length} Proben, ${saetze.size} verschiedene Sätze`);
  if (SAETZE) fs.writeFileSync(SAETZE, [...saetze].sort().join('\n') + '\n');
  if (!funde.length) { console.log('Keine Auffälligkeiten.'); return; }
  for (const f of funde) console.log(`\n${f.art} (${f.n}×)\n  ${f.text}\n  z. B. ${f.bsp}`);
  process.exitCode = 1;
})().catch((e) => { console.error(e); process.exitCode = 1; });
