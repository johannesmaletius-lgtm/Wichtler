// Spielt Kapitel 3 komplett durch und macht Bilder jeder Szene.
// Aufruf: Repo-Ordner mit einem lokalen Server ausliefern
//   python3 -m http.server 8150 --bind 127.0.0.1
// dann: node tools/durchlauf-kapitel-3.js <Bilderordner>   (anderer Port: PORT=8163 node …)
// Braucht Playwright mit Chromium.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '.';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 808 } });
  const fehler = [];
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('pageerror', (e) => fehler.push(String(e)));
  await page.goto(`http://127.0.0.1:${process.env.PORT || 8150}/?schnell&uhr=20&debug&kapitel=3`);
  await page.waitForTimeout(500);
  await page.evaluate(() => { localStorage.clear(); window.wichtlerStart(true, 3); });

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

  const ansehenSlot = async (item) => {
    const p = await page.evaluate((i) => window.wichtler.slotMitte(i), item);
    await page.evaluate(([x, y]) => window.wichtler.klick(x, y, true, false), p);
    log.push(item + ' (ansehen)');
    return ruhig();
  };
  const warteBis = async (f, max = 60000) => {
    const start = Date.now();
    while (!(await page.evaluate(f))) {
      if (Date.now() - start > max) throw new Error('Zeit abgelaufen: ' + f);
      await page.waitForTimeout(40);
    }
  };
  const flag = (k) => page.evaluate((k) => !!window.wichtler.zustand.flags[k], k);
  const geloest = (k) => page.evaluate((k) => !!window.wichtler.zustand.geloest[k], k);

  try {
    await ruhig();
    await bild('k3_01_stall');
    await klick('weihnachtsmann');
    await waehle('What does Polka like');
    await waehle('north');
    await waehle('take care');
    await klick('fips');
    await klick('tuer', 'laterne_an');
    if (await geloest('stall_rein')) throw new Error('Laterne auf die Tür öffnet den Stall ohne Fips');
    await klick('fenster', 'fips');
    await klick('fenster', 'laterne_an');
    // Minispiel: das dunkle Stall-Labyrinth. Ein paar Schritte mit den Pfeiltasten, dann lösen.
    if ((await page.evaluate(() => window.wichtler.overlay && window.wichtler.overlay.art)) !== 'labyrinth') throw new Error('Labyrinth startet nicht');
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowDown']) { await page.keyboard.press(k); await page.waitForTimeout(250); }
    await bild('k3_02a_labyrinth');
    await page.evaluate(() => window.wichtler.minispielLoesen());
    log.push('Labyrinth gelöst');
    await ruhig();
    if (!(await geloest('stall_rein'))) throw new Error('Stalltür nicht offen');
    if (!(await inv()).includes('brot')) throw new Error('kein Brot aus dem Stall');
    await bild('k3_02_stall_offen');
    await klick('polka', 'gloeckchen').catch(() => log.push('(noch kein Glöckchen)'));
    await raus('weg');
    await klick('moosNord');
    await klick('felsC', 'gluekshammer');
    if (await geloest('kompass')) throw new Error('Kompass ohne Wissen gelesen');
    await ansehenSlot('gluekshammer');
    await klick('moosNord');
    await bild('k3_03_felsen');
    await raus('zurueck');
    await raus('tuerWerkstatt');
    await bild('k3_04a_werkstatt');
    await klick('gloeckchen');
    // Ohne Brot erwischt Knorz jeden Griff, auch beim Uhrschlag.
    if (await geloest('glocke')) throw new Error('Glöckchen ohne Brot genommen');
    await klick('knorz');
    await waehle('going home');
    await waehle('What time');
    await waehle('nice evening');
    await klick('knorz', 'brot');
    if (!(await flag('knorz_schneidet'))) throw new Error('Knorz schneidet nicht');
    await page.waitForTimeout(1500);
    await bild('k3_04_werkstatt_brot');
    await klick('gloeckchen');
    if (!(await geloest('glocke'))) throw new Error('Glöckchen nicht genommen');
    await raus('tuerStall');
    await klick('polka', 'moos');
    await klick('polka', 'gloeckchen');
    await kombi('moos', 'gloeckchen');
    // Polka locken, Flug beobachten
    {
      const p = await page.evaluate(() => window.wichtler.slotMitte('lockglocke'));
      await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), p);
      const q = await page.evaluate(() => window.wichtler.flaecheMitte('polka'));
      await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), q);
      log.push('lockglocke → polka');
      await warteBis(() => { const g = window.wichtler; if (g.blase) g.blaseWeiter(); return g.zustand.ort === 'flug'; });
      await page.waitForTimeout(500);
      await bild('k3_05_flug');
      await warteBis(() => { const g = window.wichtler; if (g.blase) g.blaseWeiter(); return g.zustand.ort === 'dach'; });
      await ruhig(60000);
    }
    await bild('k3_06_dach');
    await klick('weihnachtsmann');
    await waehle('Can I go down');
    await waehle("You don't fit");
    await waehle('Good luck');
    await klick('kamin');
    await klick('kamin', 'gloeckchen');
    if ((await ort()) !== 'dach') throw new Error('Klingeln vor den Augen des Weihnachtsmanns lenkt ihn ab');
    await klick('polka', 'gloeckchen');
    if ((await ort()) !== 'wohnzimmer') throw new Error('nicht im Wohnzimmer');
    await bild('k3_07_wohnzimmer');
    await geheNach(220, 160);
    log.push('am Hund vorbei: ' + (await page.evaluate(() => Math.round(window.wichtler.wichtler.x))));
    await klick('spieluhr', 'kurbel');
    await bild('k3_08_hund_schlaeft');
    await geheNach(200, 160);
    if (!(await flag('kind_ruft'))) throw new Error('Kind ruft nicht');
    {
      const q = await page.evaluate(() => window.wichtler.flaecheMitte('vorhang'));
      await page.evaluate(([x, y]) => window.wichtler.klick(x, y, false, false), q);
      log.push('vorhang');
      await warteBis(() => { const g = window.wichtler; if (g.blase && !g.blase.text.includes('fire is almost out')) g.blaseWeiter(); return g.blase && g.blase.text.includes('fire is almost out'); });
      await bild('k3_09a_kind');
      await ruhig(60000);
    }
    if (!(await geloest('verstecken'))) throw new Error('nicht versteckt');
    await bild('k3_09_feuer');
    await klick('geschenk');
    await ansehenSlot('wunschbuch');
    await raus('kuechentuer');
    await klick('zettel');
    await klick('zettel', 'laterne_an');
    await bild('k3_10_kueche');
    await raus('tuer');
    await klick('kamin');
    await kombi('wunschbuch', 'geschenk_puppe');
    if (!(await inv()).includes('geschenksack')) throw new Error('Geschenksack nicht im Inventar');
    await klick('fips', 'geschenksack');
    await klick('baum', 'sternenprojektor');
    await kombi('geschenk_puppe', 'sternenprojektor');
    await klick('baum', 'geschenk_richtig');
    await klick('balkontuer');
    await klick('balkontuer', 'waermflasche');
    await bild('k3_11_balkontuer');
    await klick('balkontuer');
    await page.waitForTimeout(800);
    await ruhig(60000);
    await bild('k3_12_ende');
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
