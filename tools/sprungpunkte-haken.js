// Wird mit `node -r` vor einen Kapitel-Durchlauf geladen (siehe tools/sprungpunkte.js).
// Schreibt jeden ruhigen Spielstand mit (gespeichert, während keine Aktion läuft) und legt beim
// Schließen des Browsers die Liste in der Datei aus SPRUNG_AUSGABE ab.
const fs = require('fs');
const pw = require('playwright');
const launch = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = async (...a) => {
  const browser = await launch(...a);
  const newPage = browser.newPage.bind(browser);
  let seite = null;
  browser.newPage = async (...b) => {
    seite = await newPage(...b);
    await seite.addInitScript(() => {
      window.__staende = [];
      let w;
      Object.defineProperty(window, 'wichtler', {
        configurable: true,
        get: () => w,
        set: (spiel) => {
          w = spiel;
          const alt = spiel.speichern.bind(spiel);
          spiel.speichern = (sofort) => {
            alt(sofort);
            if (!spiel.zustand || spiel.beschaeftigt || spiel.modus !== 'spiel') return;
            const z = JSON.parse(JSON.stringify(spiel.zustand));
            z.x = Math.round(spiel.wichtler.x); z.y = Math.round(spiel.wichtler.y);
            window.__staende.push(z);
          };
        },
      });
    });
    return seite;
  };
  const close = browser.close.bind(browser);
  browser.close = async () => {
    if (seite) fs.writeFileSync(process.env.SPRUNG_AUSGABE, JSON.stringify(await seite.evaluate(() => window.__staende)));
    return close();
  };
  return browser;
};
