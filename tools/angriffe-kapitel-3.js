// Regressionstest für Kapitel 3: Tricks, mit denen man früher ohne Denkarbeit oder durch Bugs
// weiterkam. Jeder Angriff muss scheitern, die gewollte Lösung muss weiter klappen.
// Hintergrund und Funde: design/fehlersuche.md.
// Aufruf: Repo-Ordner mit einem lokalen Server ausliefern
//   python3 -m http.server 8150 --bind 127.0.0.1
// dann: node tools/angriffe-kapitel-3.js [Name …]   (ohne Namen: alle; anderer Port: PORT=8163 node …)
// Braucht Playwright mit Chromium. Dauert etwa vier Minuten.
const { chromium } = require('playwright');

const BASIS = `http://127.0.0.1:${process.env.PORT || 8150}/?kapitel=3`;
const START = ['fips', 'laterne_an', 'gluekshammer', 'waermflasche', 'wunschbuch', 'kurbel', 'zuckerstange'];

// Eine Seite mit Hilfen: Lage aufbauen, klicken, warten, neu laden.
async function seite(browser, schnell = true, zeitraffer = 1) {
  const page = await browser.newPage({ viewport: { width: 640, height: 404 } });
  page.fehler = [];
  page.on('console', (m) => { if (m.type() === 'error') page.fehler.push(m.text()); });
  page.on('pageerror', (e) => page.fehler.push(String(e)));
  await page.goto(BASIS + (schnell ? '&schnell' : ''));
  await page.waitForTimeout(300);
  // Zeitraffer: das Spiel läuft F-mal so schnell (Uhr, Laufen, Timer), damit der Test nicht ewig dauert.
  page.zeitraffer = (F) => page.evaluate((F) => { const g = window.wichtler; const u = g.update.bind(g); g.update = (dt) => u(dt * F); }, F);
  if (zeitraffer !== 1) await page.zeitraffer(zeitraffer);
  page.ev = (f, a) => page.evaluate(f, a);
  page.ruhig = async (max = 20000) => {
    const start = Date.now();
    let still = 0;
    for (;;) {
      const s = await page.evaluate(() => { const g = window.wichtler; if (g.blase) g.blaseWeiter(); return { b: !!g.blase, a: !!g.auswahl, s: g.beschaeftigt, l: !!g.wichtler.ziel, m: g.modus }; });
      if (s.a) return 'auswahl';
      if (s.m !== 'spiel') return s.m;
      if (!s.b && !s.s && !s.l) { if (++still >= 3) return 'ok'; } else still = 0;
      if (Date.now() - start > max) return 'hängt ' + JSON.stringify(s);
      await page.waitForTimeout(40);
    }
  };
  // Sprechblasen wegklicken wie ein ungeduldiger Spieler, eine Weile lang
  page.wegklicken = async (ms) => {
    for (let t = 0; t < ms; t += 100) { await page.ev(() => { const g = window.wichtler; if (g.blase) g.blaseWeiter(); }); await page.waitForTimeout(100); }
  };
  page.klick = (id, item, ansehen = false) => page.evaluate(([id, item, ansehen]) => {
    const g = window.wichtler;
    if (item) { const p = g.slotMitte(item); g.klick(p[0], p[1], false, false); }
    const q = g.flaecheMitte(id);
    g.klick(q[0], q[1], ansehen, false);
  }, [id, item, ansehen]);
  page.stand = () => page.evaluate(() => {
    const g = window.wichtler, z = g.zustand;
    return { ort: z.ort, inventar: [...z.inventar], geloest: Object.keys(z.geloest), beschaeftigt: g.beschaeftigt, blase: !!g.blase };
  });
  page.geloest = (id) => page.ev((id) => window.wichtler.geloest(id), id);
  // Spielstand direkt setzen (nur zum Aufbau der Lage, die man angreifen will), dann „Weiterspielen“
  page.lage = (p) => page.evaluate((p) => {
    localStorage.clear();
    const g = window.wichtler;
    g.neu(3);
    const z = g.zustand;
    z.flags.intro_gesehen = true;
    z.spielzeit = 100;
    z.letzterSchlag = 95;
    if (p.inventar) z.inventar = p.inventar;
    for (const id of p.geloest || []) z.geloest[id] = 50;
    Object.assign(z.flags, p.flags || {});
    if (p.ort) z.ort = p.ort;
    z.x = p.x || 60;
    z.y = p.y || 158;
    g.platziere();
    g.speichern();
    window.wichtlerStart(false, 3);
    g.hinweisText = null;
  }, p);
  page.neuLaden = async () => {
    await page.reload();
    await page.waitForTimeout(400);
    await page.evaluate(() => window.wichtlerStart(false, 3));
  };
  return page;
}

const STALL_OFFEN = ['stall_rein', 'kompass', 'moos', 'glocke'];
const AUF_DEM_DACH = { ort: 'dach', x: 100, y: 160, inventar: [...START, 'gloeckchen'], geloest: [...STALL_OFFEN, 'polka'], flags: { dach_intro: true } };
const IM_HAUS = { ort: 'wohnzimmer', x: 60, y: 156, inventar: [...START, 'gloeckchen', 'geschenksack'], geloest: [...STALL_OFFEN, 'polka', 'ablenken'], flags: { dach_intro: true, wohnzimmer_gesehen: true } };

// Jeder Angriff gibt [bestanden, Beschreibung] zurück.
const ANGRIFFE = {
  // Dauerklicken aufs Glöckchen, ohne auf den Uhrschlag zu achten: darf in 300 s Spielzeit nicht klappen
  async glockeDauerklick(b) {
    const p = await seite(b, true, 4);
    await p.lage({ ort: 'werkstatt', x: 160, y: 150 });
    let n = 0;
    while (!(await p.geloest('glocke')) && (await p.ev(() => window.wichtler.zustand.spielzeit)) < 400) {
      await p.klick('gloeckchen');
      n++;
      await p.ruhig();
    }
    return [!(await p.geloest('glocke')), `${n} Klicks in 300 s Spielzeit`];
  },
  // Früher die Lösung, jetzt kein Weg mehr: Ohne Brot sieht Knorz auch den Griff beim Uhrschlag
  async glockeOhneBrotBeimSchlag(b) {
    const p = await seite(b, true, 4);
    await p.lage({ ort: 'werkstatt', x: 160, y: 150, geloest: ['stall_rein'], inventar: [...START, 'brot'] });
    await p.ev(() => { const z = window.wichtler.zustand; z.letzterSchlag = z.spielzeit - 89.9; });
    while (!(await p.ev(() => { const g = window.wichtler; return g.zustand.letzterSchlag > 100 && g.seitSchlag() > 0.3; }))) await p.waitForTimeout(10);
    await p.klick('gloeckchen');
    await p.ruhig();
    return [!(await p.geloest('glocke')), 'beim Schlag gegriffen, Brot noch in der Tasche'];
  },
  // Gewollte Lösung: Knorz das Brot geben, dann das Glöckchen nehmen, zu jeder Zeit
  async glockeMitBrot(b) {
    const p = await seite(b, true, 4);
    await p.lage({ ort: 'werkstatt', x: 20, y: 158, geloest: ['stall_rein'], inventar: [...START, 'brot'] });
    await p.ev(() => { const z = window.wichtler.zustand; z.letzterSchlag = z.spielzeit - 40; });
    await p.klick('knorz', 'brot');
    await p.ruhig();
    await p.klick('gloeckchen');
    await p.ruhig();
    const s = await p.stand();
    return [(await p.geloest('glocke')) && s.inventar.includes('gloeckchen') && !s.inventar.includes('brot'), `Inventar: ${s.inventar.join(',')}`];
  },
  // Knorz ohne Brot umgehen: Zuckerstange, Uhr, raus und rein, neu laden: alles vergeblich
  async glockeTricks(b) {
    const p = await seite(b, true, 4);
    await p.lage({ ort: 'werkstatt', x: 160, y: 150 });
    await p.ev(() => { const z = window.wichtler.zustand; z.letzterSchlag = z.spielzeit - 50; });
    await p.klick('gloeckchen', 'zuckerstange'); await p.ruhig();
    await p.klick('uhr'); await p.ruhig();
    await p.klick('tuerStall'); await p.waitForTimeout(500); await p.ruhig();
    await p.klick('tuerWerkstatt'); await p.waitForTimeout(500); await p.ruhig();
    await p.neuLaden(); await p.ruhig();
    await p.zeitraffer(4);
    await p.ev(() => { const z = window.wichtler.zustand; z.letzterSchlag = z.spielzeit - 0.2; });
    await p.klick('gloeckchen'); await p.ruhig();
    await p.klick('gloeckchen', 'zuckerstange'); await p.ruhig();
    const ort = (await p.stand()).ort;
    return [ort === 'werkstatt' && !(await p.geloest('glocke')), 'Zuckerstange, Uhr, Tür, Neuladen, Griff beim Schlag: kein Glöckchen'];
  },
  // Labyrinth: Am Riegel ohne Brot geht die Tür nicht auf, mit Brot schon
  async labyrinthRiegel(b) {
    const p = await seite(b);
    await p.lage({ flags: { fips_fenster: true } });
    await p.klick('fenster', 'laterne_an');
    await p.ruhig();
    const offen = await p.ev(() => window.wichtler.overlay && window.wichtler.overlay.art === 'labyrinth');
    if (!offen) return [false, 'Labyrinth startet nicht'];
    await p.ev(() => { const g = window.wichtler, o = g.overlay.orte; g.overlay.springe(g, ...o.vorTuer); });
    await p.ruhig();
    const ohne = await p.geloest('stall_rein');
    await p.ev(() => { const g = window.wichtler, o = g.overlay.orte; g.overlay.springe(g, ...o.krippe); });
    await p.ruhig();
    await p.ev(() => { const g = window.wichtler, o = g.overlay.orte; g.overlay.springe(g, o.vorTuer[0], o.vorTuer[1] - 1); g.overlay.springe(g, ...o.vorTuer); });
    await p.ruhig(); await p.waitForTimeout(800); await p.ruhig();
    const s = await p.stand();
    return [!ohne && s.geloest.includes('stall_rein') && s.inventar.includes('brot') && !(await p.ev(() => !!window.wichtler.overlay)), `ohne Brot offen: ${ohne}, danach: ${s.inventar.join(',')}`];
  },
  // Labyrinth mit Esc verlassen und mitten drin neu laden: Fips ist wieder da, nichts ist gelöst, es geht von vorn
  async labyrinthAbbrechen(b) {
    const p = await seite(b);
    await p.lage({ flags: { fips_fenster: true } });
    await p.klick('fenster', 'laterne_an');
    await p.ruhig();
    await p.ev(() => { const g = window.wichtler, o = g.overlay.orte; g.overlay.springe(g, ...o.krippe); });
    await p.ruhig();
    await p.keyboard.press('Escape');
    await p.waitForTimeout(300); await p.ruhig();
    const nachEsc = await p.ev(() => ({ o: !!window.wichtler.overlay, f: window.wichtler.fipsDabei(), r: !!window.wichtler.zustand.geloest.stall_rein, b: window.wichtler.zustand.inventar.includes('brot') }));
    await p.klick('fenster', 'laterne_an');
    await p.ruhig();
    await p.neuLaden(); await p.ruhig();
    const nachLaden = await p.ev(() => ({ o: !!window.wichtler.overlay, f: window.wichtler.fipsDabei(), r: !!window.wichtler.zustand.geloest.stall_rein }));
    await p.klick('fenster', 'laterne_an');
    await p.ruhig();
    const wieder = await p.ev(() => !!window.wichtler.overlay);
    const ok = !nachEsc.o && nachEsc.f && !nachEsc.r && !nachEsc.b && !nachLaden.o && nachLaden.f && !nachLaden.r && wieder;
    return [ok, `Esc ${JSON.stringify(nachEsc)}, Neuladen ${JSON.stringify(nachLaden)}, wieder rein: ${wieder}`];
  },
  // Neu laden, nachdem Fips mit dem Brot heraus ist: Das Brot bleibt
  async neuLadenBrot(b) {
    const p = await seite(b);
    await p.lage({ geloest: ['stall_rein'] });
    const s = await p.stand();
    return [s.inventar.includes('brot'), `Inventar: ${s.inventar.join(',')}`];
  },
  // Laterne direkt auf Tür, Fenster oder Fips, ohne Fips je nach dem Fenster gefragt zu haben
  async laterneOhneFips(b) {
    const p = await seite(b);
    for (const ziel of ['tuer', 'fenster', 'fips']) {
      await p.lage({});
      await p.klick(ziel, 'laterne_an');
      await p.ruhig();
      if (await p.geloest('stall_rein')) return [false, `Laterne auf ${ziel} öffnet den Stall`];
    }
    return [true, 'Tür, Fenster, Fips: Stall bleibt zu'];
  },
  // Hammer auf Felsen, ohne zu wissen, dass ein Kompass drin ist
  async hammerOhneWissen(b) {
    const p = await seite(b);
    for (const ziel of ['felsA', 'felsB', 'felsC', 'moosNord', 'moosOst', 'moosSued']) {
      await p.lage({ ort: 'felsen' });
      await p.klick(ziel, 'gluekshammer');
      await p.ruhig();
      if (await p.geloest('kompass')) return [false, `Hammer auf ${ziel} liest den Kompass`];
    }
    return [true, 'sechs Felsen und Moose: kein Kompass'];
  },
  // Glöckchen vor den Augen des Weihnachtsmanns: darf ihn nicht ablenken, an Polka schon
  async dachGloeckchen(b) {
    const p = await seite(b);
    const r = {};
    for (const ziel of ['weihnachtsmann', 'kamin', 'fips', 'wichtler', 'polka']) {
      await p.lage(AUF_DEM_DACH);
      await p.klick(ziel, 'gloeckchen');
      await p.ruhig();
      r[ziel] = await p.geloest('ablenken');
    }
    const ok = !r.weihnachtsmann && !r.kamin && !r.fips && !r.wichtler && r.polka;
    return [ok, JSON.stringify(r)];
  },
  // Zweimal schnell auf Fips: die zweite Stufe kommt erst nach einer Denkpause
  async hinweisSchnell(b) {
    const p = await seite(b);
    await p.lage({});
    await p.ev(() => { const g = window.wichtler; const alt = g.sag.bind(g); window.T = []; g.sag = (w, t) => { window.T.push(t); return alt(w, t); }; });
    for (let i = 0; i < 2; i++) { await p.klick('fips'); await p.ruhig(); }
    const t = await p.ev(() => window.T);
    return [!t.some((s) => s.includes('Give me the lantern')), t.join(' / ')];
  },
  // Rechtsklick, während Wichtler zu einer Fläche läuft: das Spiel darf nicht hängen bleiben
  async ansehenImLaufen(b) {
    const p = await seite(b, false);
    await p.lage({ x: 300, y: 160 });
    await p.klick('weihnachtsmann');
    await p.waitForTimeout(150);
    await p.klick('schlitten', null, true);
    await p.waitForTimeout(3000);
    await p.ev(() => { const g = window.wichtler; if (g.auswahl) { const f = g.auswahl.fertig; g.auswahl = null; f(3); } });
    await p.wegklicken(3000);
    const r = await p.ruhig(8000);
    return [r === 'ok', r];
  },
  // Uhrschlag (Knorz merkt das fehlende Glöckchen), während Wichtler läuft
  async knorzImLaufen(b) {
    const p = await seite(b, false);
    await p.lage({ ort: 'werkstatt', x: 30, y: 158, inventar: [...START, 'gloeckchen'], geloest: ['glocke'] });
    await p.ev(() => { const z = window.wichtler.zustand; z.letzterSchlag = z.spielzeit - 89.5; });
    await p.klick('tuerRechts');
    await p.waitForTimeout(6000);
    await p.wegklicken(4000);
    const r = await p.ruhig(8000);
    return [r === 'ok', r];
  },
  // Spieluhr läuft aus, während Wichtler in der Küche läuft
  async hundWachtImLaufen(b) {
    const p = await seite(b, false);
    await p.lage({ ...IM_HAUS, ort: 'kueche', x: 30, y: 158, inventar: [...START, 'gloeckchen'].filter((i) => i !== 'kurbel'), geloest: [...IM_HAUS.geloest, 'hund', 'verstecken'], flags: { ...IM_HAUS.flags, kueche_gesehen: true } });
    await p.ev(() => { const z = window.wichtler.zustand; z.timer.spieluhr = z.spielzeit + 1.0; delete z.flags.feuer; });
    await p.klick('zettel');
    await p.waitForTimeout(6000);
    await p.wegklicken(4000);
    const r = await p.ruhig(8000);
    const s = await p.stand();
    return [r === 'ok' && s.inventar.includes('kurbel'), `${r}, Ort ${s.ort}`];
  },
  // Am wachen Hund vorbei, indem man beim Laufen dauernd etwas ansieht
  async hundVorbeiMogeln(b) {
    const p = await seite(b, false);
    await p.lage(IM_HAUS);
    await p.klick('balkontuer');
    let maxX = 0;
    for (let i = 0; i < 30; i++) {
      await p.waitForTimeout(80);
      await p.klick('treppe', null, true);
      maxX = Math.max(maxX, await p.ev(() => window.wichtler.wichtler.x));
    }
    return [maxX <= 106, `weiteste Stelle x = ${Math.round(maxX)} (Hund bei 104)`];
  },
  // Neu laden, während Polka aus dem Stall trabt (Satz in Ruhe gelesen, dabei speichert das Spiel)
  async neuLadenPolka(b) {
    const p = await seite(b, false);
    await p.lage({ ort: 'stall', x: 228, y: 160, inventar: [...START, 'lockglocke'], geloest: STALL_OFFEN });
    await p.klick('polka', 'lockglocke');
    await p.waitForTimeout(5600);
    await p.neuLaden();
    const fertig = async () => {
      await p.ruhig();
      await p.waitForTimeout(1500);
      await p.wegklicken(3000);
      await p.ruhig(30000);
      return p.stand();
    };
    let s = await fertig();
    const ok = (s) => s.ort === 'dach' && s.inventar.includes('gloeckchen');
    // Das Spiel speichert nur zwischen Szenen: Steht die Szene noch bevor, muss sie sich wieder auslösen lassen.
    let info = '';
    if (!ok(s) && s.ort === 'stall' && s.inventar.includes('lockglocke')) { info = 'Szene noch einmal, '; await p.klick('polka', 'lockglocke'); s = await fertig(); }
    return [ok(s), `${info}danach: ${s.ort}, ${s.inventar.join(',')}`];
  },
  // Neu laden auf dem Dach, nachdem der Weihnachtsmann abgelenkt ist
  async neuLadenDach(b) {
    const p = await seite(b);
    await p.lage(AUF_DEM_DACH);
    await p.klick('polka', 'gloeckchen');
    const bisAbgelenkt = async () => { while (!(await p.geloest('ablenken'))) { await p.ev(() => { const g = window.wichtler; if (g.blase) g.blaseWeiter(); }); await p.waitForTimeout(50); } };
    await bisAbgelenkt();
    await p.neuLaden();
    await p.ruhig();
    await p.waitForTimeout(1500);
    await p.ruhig();
    let s = await p.stand();
    // Das Spiel speichert nur zwischen Szenen: Steht die Szene noch bevor, muss sie sich wieder auslösen lassen.
    let info = '';
    if (s.ort === 'dach' && !s.geloest.includes('ablenken')) {
      info = 'Szene noch einmal, ';
      await p.klick('polka', 'gloeckchen');
      await bisAbgelenkt();
      await p.ruhig(); await p.waitForTimeout(1500); await p.ruhig();
      s = await p.stand();
    }
    return [s.ort === 'wohnzimmer', `${info}danach: ${s.ort}`];
  },
  // Neu laden, während der Hund aufwacht
  async neuLadenHund(b) {
    const p = await seite(b, false);
    await p.lage({ ...IM_HAUS, inventar: IM_HAUS.inventar.filter((i) => i !== 'kurbel'), geloest: [...IM_HAUS.geloest, 'hund'] });
    await p.ev(() => { const z = window.wichtler.zustand; z.timer.spieluhr = z.spielzeit + 0.5; });
    await p.waitForTimeout(5800);
    await p.neuLaden();
    await p.ruhig();
    const s = await p.stand();
    return [s.inventar.includes('kurbel'), `Inventar: ${s.inventar.join(',')}`];
  },
  // Kaputter Spielstand: sauber neu starten statt in jedem Bild abzustürzen
  async kaputterSpielstand(b) {
    const p = await seite(b);
    for (const z of [{ kapitel: 3, ort: 'stall', inventar: ['quatsch'], flags: { intro_gesehen: true } }, { kapitel: 9, ort: 'stall' }, { kapitel: 3, ort: 'mond' }]) {
      await p.ev((z) => localStorage.setItem('wichtler-spielstand-1', JSON.stringify(z)), z);
      await p.reload();
      await p.waitForTimeout(400);
      await p.ev(() => window.wichtlerStart(false, 3));
      await p.waitForTimeout(400);
    }
    return [p.fehler.length === 0, p.fehler[0] || 'keine Fehler'];
  },
};

(async () => {
  const browser = await chromium.launch();
  const namen = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ANGRIFFE);
  let schlecht = 0;
  for (const n of namen) {
    let ok, text;
    try { [ok, text] = await ANGRIFFE[n](browser); } catch (e) { ok = false; text = 'FEHLER ' + e.message; }
    if (!ok) schlecht++;
    console.log(`${ok ? 'ok  ' : 'NEIN'} ${n}: ${text}`);
  }
  console.log(schlecht ? `${schlecht} Angriff(e) nicht abgewehrt` : 'Alle Angriffe abgewehrt.');
  await browser.close();
  process.exit(schlecht ? 1 : 0);
})();
