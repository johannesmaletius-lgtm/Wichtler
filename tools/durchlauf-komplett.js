// Spielt das ganze Spiel am Stück durch: neues Spiel in Kapitel 1, dann nach jedem Kapitel
// ein echter Mausklick auf „Weiter: Kapitel N“, bis zum Ende von Kapitel 4.
// Die Schritte jedes Kapitels kommen aus tools/durchlauf-kapitel-1.js … -4.js (der Teil
// zwischen „try {“ und „} catch“). Wer dort etwas ändert, ändert es auch hier.
// Aufruf: Repo-Ordner mit einem lokalen Server ausliefern
//   python3 -m http.server 8150 --bind 127.0.0.1
// dann: node tools/durchlauf-komplett.js <Bilderordner>
// Braucht Playwright mit Chromium.
const fs = require('fs');
const path = require('path');

const zeilen = (k) => fs.readFileSync(path.join(__dirname, `durchlauf-kapitel-${k}.js`), 'utf8').split('\n');
const index = (z, test, ab = 0) => {
  const i = z.findIndex((l, j) => j >= ab && test(l));
  if (i < 0) throw new Error('Aufbau der Kapitel-Durchläufe hat sich geändert');
  return i;
};
// Hilfsfunktionen: alle Zeilen vor „try {“ ab „const log = []“, ohne doppelte Namen.
const helfer = (k) => {
  const z = zeilen(k);
  return z.slice(index(z, (l) => l.startsWith('  const log = [];')), index(z, (l) => l === '  try {'));
};
const koerper = (k) => {
  const z = zeilen(k);
  const a = index(z, (l) => l === '  try {');
  return z.slice(a + 1, index(z, (l) => l.startsWith('  } catch'), a));
};
const namen = new Set();
const hilfsCode = [];
for (const k of [1, 2, 3, 4]) {
  let ueberspringen = false;
  for (const l of helfer(k)) {
    const m = l.match(/^  const (\w+) = /);
    if (m) ueberspringen = namen.has(m[1]) || (namen.add(m[1]), false);
    else if (/^  await page\./.test(l) && hilfsCode.some((h) => h === l)) continue;
    if (!ueberspringen) hilfsCode.push(l);
  }
}
const kapitelCode = [1, 2, 3, 4].map((k) => [
  `    log.push('===== KAPITEL ${k} =====');`,
  `    log.push('Start: ' + JSON.stringify(await stand()));`,
  '    {',
  ...koerper(k).map((l) => '  ' + l),
  '    }',
  `    await pruefeEnde(${k});`,
  k < 4 ? `    await weiterKnopf(${k + 1});` : '',
].join('\n')).join('\n');

const programm = `
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 808 } });
  const fehler = [];
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('pageerror', (e) => fehler.push(String(e)));
  await page.goto('http://127.0.0.1:' + (process.env.PORT || 8150) + '/?schnell&uhr=20&debug');
  await page.waitForTimeout(500);
  await page.evaluate(() => { localStorage.clear(); window.wichtlerStart(true, 1); });
${hilfsCode.join('\n')}
  const stand = () => page.evaluate(() => {
    const g = window.wichtler;
    return { kapitel: g.g.nummer, modus: g.modus, ort: g.zustand.ort, geloest: Object.keys(g.zustand.geloest).length, spielzeit: Math.round(g.zustand.spielzeit) };
  });
  const uebersicht = [];
  const RAETSEL = {};
  const pruefeEnde = async (k) => {
    const st = await stand();
    RAETSEL[k] = st.geloest;
    const e0 = (await page.evaluate(() => window.wichtler.endeDaten)) || {};
    const m = (e0.zeilen || []).join(' ').match(/Puzzles solved: (\d+) of (\d+)/);
    if (m && m[1] !== m[2]) throw new Error('Kapitel ' + k + ': nur ' + m[1] + ' von ' + m[2] + ' Rätseln gelöst');
    const e = (await page.evaluate(() => window.wichtler.endeDaten)) || {};
    uebersicht.push('Kapitel ' + k + ': ' + st.geloest + ' Rätsel, ' + st.spielzeit + ' s Spielzeit – ' + [e.titel, ...(e.zeilen || [])].filter(Boolean).join(' / '));
    await page.screenshot({ path: OUT + '/d_komplett_ende_' + k + '.png' });
    if (st.modus !== 'ende' || st.kapitel !== k) throw new Error('Kapitel ' + k + ' nicht zu Ende: ' + JSON.stringify(st));
    log.push('Ende Kapitel ' + k + ': ' + JSON.stringify(st));
    // Die Rätselzeiten aller bisherigen Kapitel müssen den Kapitelwechsel überstehen.
    const zeiten = await page.evaluate(() => window.wichtler.gesicherteZeiten());
    for (let j = 1; j <= k; j++) {
      const n = zeiten[j] ? Object.keys(zeiten[j].geloest).length : 0;
      // Jedes Kapitel nennt seine Rätselzahl im Endbildschirm („Puzzles solved: x of y“) – die ist der Maßstab.
      const soll = RAETSEL[j];
      if (n !== soll) throw new Error('Rätselzeiten von Kapitel ' + j + ' fehlen nach Kapitel ' + k + ' (' + n + ' von ' + soll + ')');
    }
  };
  const weiterKnopf = async (n) => {
    // Der Knopf „Weiter: Kapitel n“ liegt in der Welt bei x 110…210, y 141…154 (zeichneEnde in src/main.js).
    const p = await page.evaluate(() => {
      const c = document.querySelector('canvas').getBoundingClientRect();
      const s = Math.min(innerWidth / 320, innerHeight / 202);
      return [c.left + Math.round((innerWidth - 320 * s) / 2) + 160 * s, c.top + Math.round((innerHeight - 202 * s) / 2) + 147 * s];
    });
    await page.mouse.move(p[0], p[1]);
    await page.waitForTimeout(200);
    await page.mouse.click(p[0], p[1]);
    for (let i = 0; i < 100; i++) {
      const st = await stand();
      if (st.modus === 'spiel' && st.kapitel === n) { log.push('Klick auf „Weiter: Kapitel ' + n + '“'); return; }
      await page.waitForTimeout(50);
    }
    throw new Error('Kapitel ' + n + ' startet nicht nach dem Klick auf „Weiter“');
  };
  const t0 = Date.now();
  let ok = false;
  try {
${kapitelCode}
    ok = true;
  } catch (e) {
    log.push('FEHLER: ' + e.message);
    try { log.push('Stand: ' + JSON.stringify(await stand())); } catch (_) {}
    await page.screenshot({ path: OUT + '/d_komplett_fehler.png' });
  }
  console.log(log.join('\\n'));
  console.log('--- Übersicht ---\\n' + uebersicht.join('\\n'));
  if (ok) {
    const zeilen = await page.evaluate(() => window.wichtler.zeiten());
    console.log('--- Rätselzeiten (Spielzeit in s) ---\\n' + zeilen.map((z) => z.kapitel + ' ' + z.raetsel + ': ' + z.geloest_bei_s + ' (+' + z.seit_vorigem_s + ')').join('\\n'));
  }
  console.log('Laufzeit: ' + Math.round((Date.now() - t0) / 1000) + ' s, Sätze: ' + sag.length);
  console.log('--- letzte Sätze ---\\n' + sag.slice(-6).join('\\n'));
  console.log('--- Konsolenfehler ---\\n' + (fehler.join('\\n') || 'keine'));
  // Mit SAETZE=<Datei> landen alle gesagten Sätze („wer: text“) in der Datei, zum Abgleich mit dem Sprachskript.
  if (process.env.SAETZE) require('fs').writeFileSync(process.env.SAETZE, sag.join('\\n') + '\\n');
  await browser.close();
  if (!ok || fehler.length) process.exitCode = 1;
`;

const OUT = process.argv[2] || '.';
const AsyncFunction = (async () => {}).constructor;
new AsyncFunction('require', 'OUT', programm)(require, OUT).catch((e) => { console.error(e); process.exitCode = 1; });
