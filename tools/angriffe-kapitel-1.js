// Regressionstest für die Lücken, die die Fehlersuche in Kapitel 1 gefunden hat (design/fehlersuche.md).
// Jeder Angriff muss scheitern: kein Hänger, keine Sackgasse nach dem Neuladen, kein Durchkommen
// durch Dauerklicken. Der gewollte Weg (warten, bis Knorz sich wegdreht) muss weiter klappen.
// Aufruf: Repo-Ordner mit einem lokalen Server ausliefern
//   python3 -m http.server 8150 --bind 127.0.0.1
// dann: node tools/angriffe-kapitel-1.js   (anderer Port: PORT=8161 node …)
// Braucht Playwright mit Chromium. Dauert etwa fünf Minuten.
const { chromium } = require('playwright');

// Zustand direkt nach dem Mausrätsel: Knorz ist abgelenkt, Vorzimmer frei.
const NACH_MAUS = {
  ort: 'vorzimmer', x: 191, y: 156,
  inventar: ['t_hilferuf', 'zuckerstange', 'staubwedel', 'fips', 'kurbel', 't_maus'],
  flags: { intro_gesehen: true, wedel_genommen: true, fips_gefunden: true, fips_dabei: true, knorz_nach_maus: true },
  geloest: { zuckerstange: 1, fips: 2, kurbel: 3, socken_weg: 4 },
};

(async () => {
  const browser = await chromium.launch();
  const ergebnisse = [];
  const pruefe = (name, ok, info = '') => ergebnisse.push(`${ok ? 'ok    ' : 'FEHLER'} ${name}${info ? ' – ' + info : ''}`);

  // Neues Spiel öffnen; tempo > 1 lässt das Spiel schneller laufen (update mehrfach pro Bild).
  const oeffne = async (query, tempo = 1) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 808 } });
    const page = await ctx.newPage();
    const fehler = [];
    page.on('pageerror', (e) => fehler.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
    await page.goto(`http://127.0.0.1:${process.env.PORT || 8150}/` + query);
    await page.waitForTimeout(400);
    await page.evaluate(() => { localStorage.clear(); window.wichtlerStart(true, 1); });
    await beschleunige(page, tempo);
    for (let i = 0; i < 30; i++) await page.evaluate(() => window.wichtler.blaseWeiter());
    await page.waitForTimeout(300);
    return { ctx, page, fehler };
  };
  const beschleunige = (page, tempo) => tempo > 1 && page.evaluate((T) => {
    const g = window.wichtler, u = g.update.bind(g);
    g.update = (dt) => { for (let i = 0; i < T; i++) u(dt); };
  }, tempo);
  // Wartet, ohne Blasen wegzuklicken, bis das Spiel frei ist. Gibt false bei einem Hänger.
  const frei = async (page, max = 25000) => {
    const t0 = Date.now();
    for (;;) {
      const z = await page.evaluate(() => { const g = window.wichtler; return !g.blase && !g.beschaeftigt && !g.wichtler.ziel; });
      if (z) return true;
      if (Date.now() - t0 > max) return false;
      await page.waitForTimeout(100);
    }
  };
  // Klickt Blasen weg, bis das Spiel frei ist (wie ein ungeduldiger Spieler).
  const ruhig = async (page) => {
    for (let i = 0; i < 600; i++) {
      const z = await page.evaluate(() => { const g = window.wichtler; if (g.blase) g.blaseWeiter(); return !g.blase && !g.beschaeftigt && !g.wichtler.ziel; });
      if (z) return;
      await page.waitForTimeout(50);
    }
  };
  const klickXY = (page, x, y, ansehen = false, doppelt = false) => page.evaluate(([x, y, a, d]) => window.wichtler.klick(x, y, a, d), [x, y, ansehen, doppelt]);
  const mitte = (page, id) => page.evaluate((i) => window.wichtler.flaecheMitte(i), id);
  const slot = (page, id) => page.evaluate((i) => window.wichtler.slotMitte(i), id);
  const klick = async (page, id, item) => {
    if (item) await klickXY(page, ...(await slot(page, item)));
    await klickXY(page, ...(await mitte(page, id)));
  };
  const setze = (page, z) => page.evaluate((z) => { const g = window.wichtler; Object.assign(g.zustand, z); g.platziere(); g.speichern(); }, z);
  const stand = (page) => page.evaluate(() => { const z = window.wichtler.zustand; return { ort: z.ort, inv: z.inventar, geloest: Object.keys(z.geloest), modus: window.wichtler.modus }; });

  try {
    // 1. Wettläufe: zweite Aktion, während Wichtler noch zur ersten läuft. Früher blieb das Spiel stehen.
    const wettlaeufe = {
      'Doppelklick auf die gesperrte Tür': async (page) => { const q = await mitte(page, 'tuer'); await klickXY(page, ...q); await page.waitForTimeout(120); await klickXY(page, ...q, false, true); },
      'Ansehen während des Laufens': async (page) => { await klick(page, 'wedel'); await page.waitForTimeout(100); await klickXY(page, ...(await mitte(page, 'sockenberg')), true); },
      'Hinweis während des Laufens': async (page) => { await klick(page, 'sockenberg'); await page.waitForTimeout(100); await klick(page, 'wichtler'); },
      'Gegenstand ansehen während des Laufens': async (page) => { await klick(page, 'kiste'); await page.waitForTimeout(100); await klickXY(page, ...(await slot(page, 't_hilferuf')), true); },
    };
    for (const [name, f] of Object.entries(wettlaeufe)) {
      const s = await oeffne('?uhr=90');
      await f(s.page);
      pruefe('Wettlauf: ' + name, await frei(s.page), s.fehler.join(' | '));
      await s.ctx.close();
    }

    // 2. Neuladen mitten in einem Ablauf. Früher: Sackgassen. Heute speichert das Spiel nur zwischen
    //    zwei Szenen: Nach dem Neuladen ist die Szene entweder ganz durch oder steht noch bevor.
    //    Dann muss sie sich noch einmal auslösen lassen und zu Ende laufen.
    const neuladen = {
      Blechmaus: {
        z: { ...NACH_MAUS, ort: 'sockenkammer', x: 280, y: 158, inventar: ['t_hilferuf', 'zuckerstange', 'staubwedel', 'fips', 'kurbel', 'maus_auf'], geloest: { zuckerstange: 1, fips: 2, kurbel: 3 } },
        tu: (page) => klick(page, 'tuer', 'maus_auf'),
        ok: (st) => st.geloest.includes('socken_weg') && st.inv.includes('t_maus'),
      },
      Fips: {
        z: { ...NACH_MAUS, ort: 'sockenkammer', x: 134, y: 162, inventar: ['t_hilferuf', 'zuckerstange', 'staubwedel'], flags: { intro_gesehen: true, wedel_genommen: true }, geloest: { zuckerstange: 1 } },
        tu: (page) => klick(page, 'rolle', 'staubwedel'),
        ok: (st) => st.inv.includes('fips'),
      },
      Büro: {
        z: { ...NACH_MAUS, x: 254, y: 156, inventar: [...NACH_MAUS.inventar, 'passierschein', 't_bart'], geloest: { ...NACH_MAUS.geloest, passierschein: 9 } },
        tu: (page) => klick(page, 'buero'),
        ok: (st) => st.modus === 'ende',
      },
    };
    for (const [name, f] of Object.entries(neuladen)) {
      const s = await oeffne('?uhr=90');
      await ruhig(s.page);
      await setze(s.page, { ...f.z, spielzeit: 30, letzterSchlag: 0 });
      await f.tu(s.page);
      await s.page.waitForTimeout(6500); // automatisches Speichern läuft mitten im Gespräch
      await s.page.reload();
      await s.page.waitForTimeout(400);
      await s.page.evaluate(() => window.wichtlerStart(false));
      await ruhig(s.page);
      let st = await stand(s.page);
      const nochmal = !f.ok(st);
      if (nochmal) { await f.tu(s.page); await s.page.waitForTimeout(300); await ruhig(s.page); st = await stand(s.page); }
      pruefe('Neuladen: ' + name, f.ok(st), (nochmal ? 'Szene noch einmal ausgelöst, ' : '') + JSON.stringify(st));
      await s.ctx.close();
    }

    // 3. Knorz' Zeitfenster (Spiel viermal so schnell, Uhr wie im echten Spiel alle 90 s).
    const schluessel = async (page) => (await stand(page)).inv.includes('kellerschluessel');
    const spielzeit = (page) => page.evaluate(() => window.wichtler.zustand.spielzeit);
    const imFenster = async (page) => { // wartet bis kurz nach dem nächsten Uhrschlag
      for (;;) {
        const t = await page.evaluate(() => window.wichtler.seitSchlag());
        if (t > 0.7 && t < 2 && (await spielzeit(page)) > 90) return;
        await page.waitForTimeout(20);
      }
    };
    // 3a. Dauerklicken auf die Schublade über vier Uhrschläge: darf nicht zum Schlüssel führen.
    let s = await oeffne('?uhr=90&schnell', 4);
    await ruhig(s.page);
    await setze(s.page, { ...NACH_MAUS, spielzeit: 40, letzterSchlag: 0 });
    let klicks = 0;
    while ((await spielzeit(s.page)) < 40 + 90 * 4 && !(await schluessel(s.page))) { klicks++; await klick(s.page, 'schublade'); await ruhig(s.page); }
    pruefe('Dauerklicken auf die Schublade scheitert', !(await schluessel(s.page)), klicks + ' Klicks');
    await s.ctx.close();
    // 3b. Gewollter Weg: am Tisch warten, nach dem Schlag die Schublade.
    s = await oeffne('?uhr=90&schnell', 4);
    await ruhig(s.page);
    await setze(s.page, { ...NACH_MAUS, spielzeit: 30, letzterSchlag: 0 });
    await klick(s.page, 'schublade'); // einmal früh im Zyklus erwischt: kostet nichts
    await ruhig(s.page);
    await imFenster(s.page);
    await klick(s.page, 'schublade');
    await ruhig(s.page);
    pruefe('Warten auf den Uhrschlag klappt (auch nach frühem Erwischtwerden)', await schluessel(s.page));
    pruefe('Keine Konsolenfehler', !s.fehler.length, s.fehler.join(' | '));
    await s.ctx.close();

    // 4. Bürotür, während Knorz mit dem Rücken zum Raum stempelt: Er sieht nichts, aber er hört die Tür.
    s = await oeffne('?uhr=20&schnell');
    await ruhig(s.page);
    await setze(s.page, { ...NACH_MAUS, x: 254, y: 156, spielzeit: 30, letzterSchlag: 0 });
    await s.page.evaluate(() => { const g = window.wichtler, alt = g.sag.bind(g); window.gesagt = []; g.sag = (w, t) => { window.gesagt.push(w + ': ' + t); return alt(w, t); }; });
    for (;;) { const t = await s.page.evaluate(() => window.wichtler.seitSchlag()); if (t > 1.6 && t < 5) break; await s.page.waitForTimeout(30); }
    await klick(s.page, 'buero');
    await ruhig(s.page);
    let gesagt = await s.page.evaluate(() => window.gesagt);
    pruefe('Bürotür beim Stempeln: Knorz hört es, kein Zutritt', (await stand(s.page)).ort === 'vorzimmer' && gesagt.some((z) => z.startsWith('knorz: ') && /heard|[Ss]queak/.test(z)), gesagt.join(' / '));
    await s.ctx.close();

    // 5. Socken-Memory: Abbrechen gibt nichts, Lösen gibt die Zuckerstange.
    s = await oeffne('?uhr=90');
    await ruhig(s.page);
    await setze(s.page, { ort: 'sockenkammer', x: 70, y: 164, inventar: ['t_hilferuf'], flags: { intro_gesehen: true }, geloest: {}, spielzeit: 30, letzterSchlag: 0 });
    await klick(s.page, 'sockenberg');
    await ruhig(s.page);
    const memoryOffen = () => s.page.evaluate(() => !!window.wichtler.overlay && window.wichtler.overlay.art === 'socken');
    const offen1 = await memoryOffen();
    await klickXY(s.page, 278, 15); // Knopf „Close“
    await ruhig(s.page);
    const zu1 = !(await memoryOffen()) && !(await stand(s.page)).inv.includes('zuckerstange');
    await klick(s.page, 'sockenberg');
    await ruhig(s.page);
    await s.page.evaluate(() => window.wichtler.minispielLoesen());
    await ruhig(s.page);
    const st5 = await stand(s.page);
    pruefe('Socken-Memory: öffnen, abbrechen, lösen', offen1 && zu1 && !(await memoryOffen()) && st5.inv.includes('zuckerstange') && st5.geloest.includes('zuckerstange'), JSON.stringify(st5));
    pruefe('Keine Konsolenfehler (Tür, Memory)', !s.fehler.length, s.fehler.join(' | '));
    await s.ctx.close();
  } catch (e) {
    pruefe('Ablauf', false, e.message);
  }
  console.log(ergebnisse.join('\n'));
  await browser.close();
  if (ergebnisse.some((e) => e.startsWith('FEHLER'))) process.exitCode = 1;
})();
