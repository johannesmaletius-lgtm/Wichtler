// Erzeugt src/story/sprungpunkte.js: für jedes Rätsel einen Spielstand kurz davor, für das
// Sprung-Menü. Die Stände kommen aus den echten Kapitel-Durchläufen: Für ein Rätsel gilt der erste
// ruhige Stand, nachdem das Rätsel davor (in der Reihenfolge des Durchlaufs) gelöst war.
// Aufruf: Repo-Ordner mit einem lokalen Server ausliefern (python3 -m http.server 8150 --bind 127.0.0.1),
// dann: node tools/sprungpunkte.js
// Nach jeder Änderung an Rätseln neu erzeugen.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const ergebnis = {};
for (const k of [1, 2, 3, 4]) {
  const aus = path.join(os.tmpdir(), `sprung-${k}.json`);
  const bilder = fs.mkdtempSync(path.join(os.tmpdir(), 'sprung-bilder-'));
  console.log(`Kapitel ${k} …`);
  if (!process.env.NUR_AUSWERTEN) execFileSync('node', ['-r', path.join(__dirname, 'sprungpunkte-haken.js'), path.join(__dirname, `durchlauf-kapitel-${k}.js`), bilder],
    { env: { ...process.env, SPRUNG_AUSGABE: aus }, stdio: ['ignore', 'ignore', 'inherit'], maxBuffer: 1 << 26 });
  const staende = JSON.parse(fs.readFileSync(aus, 'utf8'));
  const punkte = {};
  let geloest = new Set();
  let stand = null; // erster ruhiger Stand mit genau den bisher gelösten Rätseln
  for (const z of staende) {
    const ids = Object.keys(z.geloest);
    const neu = ids.filter((id) => !geloest.has(id)).sort((a, b) => z.geloest[a] - z.geloest[b]);
    if (neu.length) {
      for (const id of neu) if (stand && !punkte[id]) punkte[id] = stand;
      geloest = new Set(ids);
      stand = z;
    } else if (!stand) stand = z;
  }
  // Das letzte Rätsel beendet das Kapitel: Danach gibt es keinen ruhigen Stand mehr, der es zeigt.
  const plan = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'design', `kapitel-${k}.json`), 'utf8')).raetsel.map((r) => r.id);
  for (const id of plan) if (!punkte[id] && stand && !stand.geloest[id]) punkte[id] = stand;
  const fehlt = plan.filter((id) => !punkte[id]);
  if (fehlt.length) console.log('  ohne Sprungpunkt:', fehlt.join(', '));
  ergebnis[k] = punkte;
  console.log(`  ${Object.keys(punkte).length} Sprungpunkte: ${Object.keys(punkte).join(', ')}`);
}
const ziel = path.join(__dirname, '..', 'src', 'story', 'sprungpunkte.js');
fs.writeFileSync(ziel, '// Erzeugt von tools/sprungpunkte.js, nicht von Hand ändern.\n// Je Kapitel und Rätsel ein Spielstand kurz vor dem Rätsel.\nexport const SPRUNGPUNKTE = ' + JSON.stringify(ergebnis) + ';\n');
console.log('geschrieben:', ziel);
