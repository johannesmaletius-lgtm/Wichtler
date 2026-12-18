// Spielt Kapitel 4 komplett durch und macht Bilder jeder Szene.
// Aufruf: Repo-Ordner mit einem lokalen Server ausliefern
//   python3 -m http.server 8150 --bind 127.0.0.1
// dann: node tools/durchlauf-kapitel-4.js <Bilderordner>   (anderer Port: PORT=8164 node …)
// Das Minispiel Heimflug wird mit wichtler.minispielLoesen() übersprungen.
// Braucht Playwright mit Chromium.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '.';
const PORT = process.env.PORT || 8150;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 808 } });
  const fehler = [];
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('pageerror', (e) => fehler.push(String(e)));
  await page.goto(`http://127.0.0.1:${PORT}/?schnell&debug&kapitel=4`);
  await page.waitForTimeout(500);
  await page.evaluate(() => { localStorage.clear(); window.wichtlerStart(true, 4); });

  const log = [];
  const sag = [];
  await page.exposeFunction('notiere', (t) => sag.push(t));
  await page.evaluate(() => {
    const g = window.wichtler;
    const alt = g.sag.bind(g);
    g.sag = (wer, text) => { window.notiere(wer + ': ' + text); return alt(wer, text); };
  });

  const ruhig = async (max = 30000) => {
    const start = Date.now();
    let still = 0;
    for (;;) {
      const s = await page.evaluate(() => {
        const g = window.wichtler;
        if (g.blase) g.blaseWeiter();
        return { b: !!g.blase, a: !!g.auswahl, s: !!g.beschaeftigt, l: !!g.wichtler.ziel, f: g.modus };
      });
      if (s.a) return 'auswahl';
      if (!s.b && !s.s && !s.l) { if (++still >= 4) return 'ok'; } else still = 0;
      if (Date.now() - start > max) throw new Error('hängt: ' + JSON.stringify(s));
      await page.waitForTimeout(60);
    }
  };
  const klick = async (id, item, ansehen = false) => {
    if (item) {
      const p = await page.evaluate((i) => window.wichtler.slotMitte(i), item);
      if (!p) throw new Error('nicht im Inventar: ' + item);
      await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), p);
    }
    const q = await page.evaluate((i) => window.wichtler.flaecheMitte(i), id);
    if (!q) throw new Error('Fläche fehlt: ' + id + ' in ' + (await page.evaluate(() => window.wichtler.zustand.ort)));
    await page.evaluate(([x, y, a]) => window.wichtler.klick(x, y, a, false), [...q, ansehen]);
    log.push(`${item ? item + ' → ' : ''}${id}${ansehen ? ' (ansehen)' : ''}`);
    return ruhig();
  };
  const kombi = async (a, b) => {
    for (const i of [a, b]) {
      const p = await page.evaluate((x) => window.wichtler.slotMitte(x), i);
      if (!p) throw new Error('nicht im Inventar: ' + i);
      await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), p);
    }
    log.push(`${a} + ${b}`);
    return ruhig();
  };
  const waehle = async (teil) => {
    const st = await ruhig();
    if (st !== 'auswahl') throw new Error('keine Auswahl offen für ' + teil);
    const i = await page.evaluate((t) => window.wichtler.auswahl.optionen.findIndex((o) => o.includes(t)), teil);
    if (i < 0) throw new Error('Option fehlt: ' + teil + ' / ' + (await page.evaluate(() => window.wichtler.auswahl.optionen.join(' | '))));
    const z = await page.evaluate((i) => window.wichtler.auswahlZeilen()[i], i);
    await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), [z.x + 10, z.y + 4]);
    log.push('Wahl: ' + teil);
    return ruhig();
  };
  const geheNach = async (x, y) => {
    await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), [x, y]);
    return ruhig();
  };
  const ort = () => page.evaluate(() => window.wichtler.zustand.ort);
  const raus = async (id) => { await klick(id); await page.waitForTimeout(700); await ruhig(); log.push('→ ' + (await ort())); };
  const bild = async (n) => { await page.waitForTimeout(150); await page.screenshot({ path: `${OUT}/d_${n}.png` }); };
  const ansehenItem = async (item) => {
    const p = await page.evaluate((i) => window.wichtler.slotMitte(i), item);
    await page.evaluate(([x, y]) => window.wichtler.klick(x, y, true, false), p);
    log.push(item + ' (ansehen)');
    return ruhig();
  };
  const figurMit = async (figur, item) => {
    const p = await page.evaluate((i) => window.wichtler.slotMitte(i), item);
    await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), p);
    const q = await page.evaluate((f) => window.wichtler.flaecheMitte(f), figur);
    await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), q);
    log.push(item + ' → ' + figur);
    return ruhig();
  };
  // Sternenkarte: Felder und Knöpfe (siehe KARTE und KNOEPFE in src/story/kapitel4.js)
  const feld = async (cx, cy) => { await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), [176 + cx * 24 + 12, 24 + cy * 24 + 12]); return ruhig(); };
  const KNOPF = { drehen: [88, 112], zurueck: [88, 126], fliegen: [88, 140], zu: [88, 154] };
  const knopf = async (k) => { await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), KNOPF[k]); log.push('Karte: ' + k); return ruhig(); };
  const wegLegen = async (zuege) => {
    let [x, y] = [0, 4];
    for (const z of zuege) { if (z === 'R') x++; else y--; await feld(x, y); }
    log.push('Weg: ' + zuege);
  };
  const overlay = () => page.evaluate(() => (window.wichtler.overlay ? window.wichtler.overlay.art : null));
  const inv = () => page.evaluate(() => window.wichtler.zustand.inventar.join(','));

  try {
    await ruhig();
    await bild('k4_01_nebel');
    await klick('zuegel');
    await klick('polka', 'gloeckchen');
    await page.waitForTimeout(500);
    await ruhig();
    log.push('→ ' + (await ort()));
    await bild('k4_02_eisinsel');
    await klick('fips');
    await klick('polka', null, true);
    await ansehenItem('wunschbuch');
    if ((await overlay()) !== 'karte') throw new Error('Karte nicht offen');
    await bild('k4_03_karte_lesen');
    // Im Buch darf man die Scheibe drehen, aber noch keinen Weg legen: Das geht erst im Schlitten.
    await feld(1, 4);
    if (!/only need the path/.test(sag.slice(-1)[0] || '')) throw new Error('Kartensperre fehlt: ' + sag.slice(-1)[0]);
    if (await page.evaluate(() => window.wichtler.overlay.weg.length !== 1)) throw new Error('Weg im Buch gelegt');
    log.push('Karte im Buch: ' + sag.slice(-1)[0]);
    await knopf('drehen');
    await page.waitForTimeout(700);
    if (!(await page.evaluate(() => window.wichtler.zustand.flags.karte_gedreht))) throw new Error('Scheibe dreht sich im Buch nicht');
    await knopf('drehen');
    await page.waitForTimeout(700);
    await knopf('zu');
    await klick('haufen0', 'gluekshammer');
    await klick('haufen2', 'gluekshammer');
    await klick('rinne', 'zuckerstange');
    await klick('schlitten');
    await raus('tuer');
    await bild('k4_04_sternwarte');
    await klick('treppe');
    await klick('ofen', 'laterne_an');
    await klick('brummbart');
    await klick('brummbart');
    await waehle('Those who give');
    await klick('brummbart');
    await waehle('How do we find');
    await waehle('Back soon');
    await klick('ofen', 'laterne_an');
    await bild('k4_05_ofen');
    await klick('kessel', 'waermflasche_kalt');
    await kombi('eiszapfen', 'waermflasche');
    await klick('brummbart', 'hufeisen');
    await klick('topf');
    await raus('tuer');
    await klick('weihnachtsmann', 'kakao_heiss');
    await bild('k4_06_zuegel');
    await klick('polka', 'gloeckchen');
    await raus('tuer');
    await raus('treppe');
    await bild('k4_07_kuppel');
    await klick('fernrohr');
    await klick('welle', 'kurbel');
    await page.waitForTimeout(800);
    await klick('fernrohr', 'eislinse');
    await klick('fernrohr');
    await figurMit('fips', 'laterne_an');
    await klick('fernrohr');
    if ((await overlay()) !== 'himmel') throw new Error('Himmel nicht offen');
    await bild('k4_08_himmel');
    await geheNach(160, 160);
    await raus('treppe');
    await raus('tuer');
    await klick('spitze', 'laterne_an');
    await klick('schlitten');
    if ((await overlay()) !== 'karte') throw new Error('Karte für den Flug nicht offen');
    // erst der Weg, der nur auf der ungedrehten Sommerkarte stimmt
    await wegLegen('RUURRRUU');
    await bild('k4_09_karte_sommer');
    await knopf('fliegen');
    log.push('… ' + sag.slice(-3).join(' / '));
    await knopf('zu');
    await klick('fips');
    log.push('… ' + sag.slice(-1)[0]);
    await geheNach(200, 170); // Wichtler steht sonst vor dem Schlitten und fängt den Klick ab
    await klick('schlitten');
    // dann drehen und richtig legen
    for (let i = 0; i < 8; i++) await knopf('zurueck');
    await knopf('drehen');
    await page.waitForTimeout(700);
    await wegLegen('RRRUUUUR');
    await bild('k4_10_karte_winter');
    await knopf('fliegen');
    await page.waitForTimeout(1500);
    await ruhig(60000);
    // Minispiel Heimflug: ein Bild, dann sofort gewinnen
    if ((await overlay()) !== 'heimflug') throw new Error('Heimflug startet nicht: ' + (await overlay()));
    await page.waitForTimeout(1200);
    await bild('k4_11_heimflug');
    if (!(await page.evaluate(() => window.wichtler.minispielLoesen()))) throw new Error('Heimflug lässt sich nicht lösen');
    log.push('Heimflug gelöst');
    await page.waitForTimeout(500);
    await ruhig(60000);
    await bild('k4_12_ende');
    const st = await page.evaluate(() => ({ modus: window.wichtler.modus, geloest: Object.keys(window.wichtler.zustand.geloest), ende: window.wichtler.endeDaten || null }));
    log.push('Ende: ' + JSON.stringify(st));
    if (st.modus !== 'ende' || st.geloest.length !== 13) throw new Error('nicht alle 13 Rätsel gelöst');
  } catch (e) {
    log.push('FEHLER: ' + e.message);
    log.push('Ort: ' + (await ort()) + ' / Inventar: ' + (await inv()));
    await bild('99_fehler');
    process.exitCode = 1;
  }
  console.log(log.join('\n'));
  console.log('--- letzte Sätze ---\n' + sag.slice(-6).join('\n'));
  console.log('--- Konsolenfehler ---\n' + (fehler.join('\n') || 'keine'));
  await browser.close();
})();
