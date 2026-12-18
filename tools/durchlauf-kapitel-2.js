// Spielt Kapitel 2 komplett durch und macht Bilder jeder Szene.
// Aufruf: Repo-Ordner mit einem lokalen Server ausliefern
//   python3 -m http.server 8150 --bind 127.0.0.1
// dann: node tools/durchlauf-kapitel-2.js <Bilderordner>   (anderer Port: PORT=8162 node …)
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
  await page.goto(`http://127.0.0.1:${PORT}/?schnell&uhr=20&debug&kapitel=2`);
  await page.waitForTimeout(500);
  await page.evaluate(() => { localStorage.clear(); window.wichtlerStart(true, 2); });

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
  const warteAufSchlag = async () => {
    // warten, bis Knorz gerade losgegangen ist
    for (let i = 0; i < 400; i++) {
      const s = await page.evaluate(() => window.wichtler.seitSchlag());
      if (s > 0.7 && s < 2) return;
      await page.waitForTimeout(50);
    }
    throw new Error('kein Uhrschlag');
  };
  const sitzt = async () => {
    for (;;) { const s = await page.evaluate(() => window.wichtler.seitSchlag()); if (s > 11 || s < 0.3) { if (s < 0.3) continue; } if (s > 10.9 && s < 11.3) return; await page.waitForTimeout(50); }
  };
  const inv = () => page.evaluate(() => window.wichtler.zustand.inventar.join(','));

  try {
    await ruhig();
    await bild('k2_01_buero');
    await klick('wichtler');
    await klick('flasche');
    await klick('weihnachtsmann', 'lebkuchen');   // noch nicht gefragt: er hebt ihn auf
    await klick('weihnachtsmann');
    await waehle('hot water bottle');
    await waehle('Back soon');
    await klick('weihnachtsmann', 'lebkuchen');
    await bild('k2_02_schlaeft');
    await klick('flasche');
    await raus('tuer');
    await klick('frost');
    await waehle('where the Wish Book');
    await waehle('Who is Hoohoo');
    await waehle('Sparkly');
    await waehle('See you later');
    await klick('baum', 'waermflasche');
    await bild('k2_03_frost_schmilzt');
    for (;;) { const v = await page.evaluate(() => (window.wichtler.zustand.flags.frost_verwirrt_bis || 0) > window.wichtler.zustand.spielzeit); if (!v) break; await page.waitForTimeout(200); }
    await klick('frost');
    await waehle('shade');
    await klick('baum', 'waermflasche');
    await raus('tuerArchiv');
    await bild('k2_04_archiv');
    await klick('uhr', null, true);
    await klick('buch');
    await klick('ecke', 'lametta');
    await geheNach(276, 156);
    // Der Versuch eben hat Huhu misstrauisch gemacht. Warten, bis sie es vergessen hat und
    // wieder eine Runde fliegt.
    for (let i = 0; i < 1200; i++) {
      const s = await page.evaluate(() => { const g = window.wichtler; return { s: g.seitSchlag(), m: (g.zustand.flags.huhu_misstrauisch_bis || 0) > g.zustand.spielzeit }; });
      if (s.s > 1 && s.s < 3 && !s.m) break;
      await page.waitForTimeout(50);
    }
    await bild('k2_05_huhu_fliegt');
    await klick('ecke', 'lametta');
    await klick('buch');
    await bild('k2_06_buch');
    await klick('nest', 'fips');
    await raus('tuer');
    await raus('tuerBackstube');
    await klick('tuerLinks');                       // Werkstatt: abgeschlossen
    await klick('marzipa');
    await waehle('any salt');
    await waehle('See you later');
    await klick('marzipa', 't_eulennest');
    await klick('kessel');
    await raus('tuerHof');
    await raus('schmiede');
    await klick('amboss', 'tee_heiss');
    await bild('k2_07_teepause');
    await klick('amboss', 'schlittenzeichnung');
    // Drechseln: drei Holzteile an der Drechselbank (Minispiel), dann Amboss geben
    await klick('drechselbank');
    await bild('k2_08a_drechseln');
    if (!(await page.evaluate(() => window.wichtler.minispielLoesen()))) throw new Error('Drechsel-Minispiel nicht offen');
    await page.waitForTimeout(300);
    await ruhig();
    await klick('amboss', 'drechselteile');
    await klick('blasebalg', 'teigreste');
    await klick('esse', 'laterne');
    await bild('k2_08_esse');
    await raus('tuer');
    await klick('brunnen', 'salz');
    await raus('schmiede');
    await klick('amboss', 'gluekshammer');
    await bild('k2_09_kufe');
    await raus('tuer');
    await raus('tuerArchiv');
    await klick('nest', 'fips');
    await page.waitForTimeout(300);
    await raus('tuer');
    await raus('tuerBuero');
    await klick('weihnachtsmann', 'kufe');
    await page.waitForTimeout(800);
    await ruhig(60000);
    await bild('k2_10_ende');
    const st = await page.evaluate(() => ({ modus: window.wichtler.modus, geloest: Object.keys(window.wichtler.zustand.geloest), ende: window.wichtler.endeDaten || null }));
    log.push('Ende: ' + JSON.stringify(st));
  } catch (e) {
    log.push('FEHLER: ' + e.message);
    log.push('Ort: ' + (await ort()) + ' / Inventar: ' + (await inv()));
    await bild('99_fehler');
  }
  console.log(log.join('\n'));
  console.log('--- letzte Sätze ---\n' + sag.slice(-6).join('\n'));
  console.log('--- Konsolenfehler ---\n' + (fehler.join('\n') || 'keine'));
  await browser.close();
})();
