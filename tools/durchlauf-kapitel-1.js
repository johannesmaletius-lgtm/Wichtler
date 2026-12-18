// Spielt Kapitel 1 komplett durch und macht Bilder jeder Szene.
// Aufruf: Repo-Ordner mit einem lokalen Server ausliefern
//   python3 -m http.server 8150 --bind 127.0.0.1
// dann: node tools/durchlauf-kapitel-1.js <Bilderordner>   (anderer Port: PORT=8161 node …)
// Braucht Playwright mit Chromium.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '.';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 808 } });
  const fehler = [];
  page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('pageerror', (e) => fehler.push(String(e)));
  await page.goto(`http://127.0.0.1:${process.env.PORT || 8150}/?schnell&uhr=20&debug`);
  await page.waitForTimeout(500);
  await page.evaluate(() => { localStorage.clear(); window.wichtlerStart(true); });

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
    await bild('01_sockenkammer');
    // Hinweis testen
    await klick('wichtler');
    await klick('sockenberg');
    // Socken-Memory: einmal zwei Socken umdrehen (Bild), dann lösen
    await page.evaluate(() => { const o = window.wichtler.overlay; if (!o || o.art !== 'socken') throw new Error('kein Socken-Memory'); });
    await page.evaluate(() => { const o = window.wichtler.overlay, s = o.socken; o.klick(window.wichtler, s[0].x + 9, s[0].y + 10); o.klick(window.wichtler, s[1].x + 9, s[1].y + 10); });
    await page.waitForTimeout(300);
    await bild('01b_socken_memory');
    await ruhig();
    await page.evaluate(() => window.wichtler.minispielLoesen());
    await ruhig();
    log.push('Memory gelöst, Inventar: ' + (await inv()));
    await klick('wedel');
    await klick('rolle', 'staubwedel');
    await klick('spieluhr', 'fips');
    await kombi('kurbel', 'maus');
    await klick('tuer', 'maus_auf');
    await bild('02_nach_maus');
    await raus('tuer');
    await bild('03_vorzimmer');
    await sitzt();
    await klick('knorz');
    await waehle('What is a pass');
    await waehle('Bye');
    // Schublade beim Uhrschlag
    await geheNach(191, 156);
    await warteAufSchlag();
    await bild('04_knorz_stempelt');
    await klick('schublade');
    await raus('durchgang');
    await bild('05_werkstatt');
    await klick('uhr', null, true);
    log.push('Uhr: ' + sag.slice(-2).join(' / '));
    await klick('feile');
    await klick('falltuerZu', 'kellerschluessel');
    await raus('falltuerOffen');
    await bild('06_keller_dunkel');
    await klick('fenster', 'zuckerstange');
    await bild('07_keller_hell');
    await klick('laterne');
    await klick('formulare');
    await raus('treppe');
    await raus('tuerRechts');
    await bild('08_backstube');
    await klick('marzipa');
    await waehle('What are you baking');
    await waehle("I don't know");
    await waehle('See you later');
    await klick('gewuerz');
    await klick('marzipa');
    await waehle('What are you baking');
    await waehle('Cinnamon!');
    await waehle('See you later');
    await klick('regalOben', 'zuckerstange');
    await klick('marzipa', 'zimtstange');
    await klick('marzipa', 't_maus');
    await raus('tuerLinks');
    await raus('tuerLinks');
    await geheNach(192, 156);
    await warteAufSchlag();
    await klick('stempel', 'teig');
    const t1 = await page.evaluate(() => window.wichtler.zustand.timer.teig - window.wichtler.zustand.spielzeit);
    log.push('Teig-Timer: ' + t1.toFixed(1) + ' s');
    await raus('durchgang');
    await raus('tuerRechts');
    await klick('ofen', 'teigstempel_weich');
    await kombi('stempel', 'formular');
    await raus('tuerLinks');
    await raus('tuerLinks');
    // warten bis Knorz sitzt
    await sitzt();
    await klick('knorz', 'formular_gestempelt');
    await bild('09_schnuppern');
    await waehle('beard looks');
    log.push('Inventar: ' + (await inv()));
    await klick('buero');
    await page.waitForTimeout(800);
    await ruhig(60000);
    await bild('10_ende');
    const st = await page.evaluate(() => ({ modus: window.wichtler.modus, geloest: Object.keys(window.wichtler.zustand.geloest), ende: window.wichtler.endeDaten || null }));
    log.push('Ende: ' + JSON.stringify(st));
    // Speichern: neu laden und Weiterspielen
    const gespeichert = await page.evaluate(() => !!localStorage.getItem('wichtler-spielstand-1'));
    log.push('Spielstand gespeichert: ' + gespeichert);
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
