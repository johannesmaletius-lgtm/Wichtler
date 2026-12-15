# Fehlersuche

Berichte des Fehlersuchers: Er greift das Spiel an (Bugs, Lags, Abkürzungen, Durchklicken) und baut
jede Lücke zu. Neue Läufe kommen oben dazu.

## 15.12.2026: Kapitel 2 (Wunschbuch und Kufe)

### Umfang

- **Kapitel:** nur Kapitel 2. Die Engine-Fehler (Wettlauf, Laden) gelten für alle Kapitel und sind
  dort mit repariert. Die Durchläufe 1 bis 4 und der Komplett-Durchlauf sind wieder grün.
- **Kategorien:** A bis G alle abgearbeitet.
- **Belege:** Playwright-Skripte im Scratchpad (nicht im Repo): `belege.js` (ein Angriff pro Fund),
  `bot.js` (blinder Bot), `lag.js` (CPU-Drosselung, versteckter Tab), `laden.js` (kaputte Spielstände).
  Neulade-Angriffe laufen mit echten Sprechzeiten und rufen im entscheidenden Moment `speichern()`
  auf. Das ist genau das, was das Autospeichern alle 5 Sekunden an dieser Stelle tut.
- **Blinder Bot:** benutzt nie den Hinweis und liest keine Texte. An jedem Ort probiert er zuerst
  jede Fläche, dann jeden Gegenstand auf jede Fläche, jeden Ausgang, Wichtler und Fips (neueste
  Gegenstände zuerst), dann jede Kombination, und in jeder Auswahl reihum jede Antwort. Danach geht
  er zum Ort, an dem er am längsten nicht war. Nach jedem Fortschritt probiert er alles neu; wenn er
  sechs Orte hintereinander nichts Neues findet, beginnt eine neue Runde (alles vergessen), damit er
  auch Zeitfenster treffen kann.
  Einstellungen: `?schnell`, Uhr 90 s (wie im echten Spiel), Laufen 6-mal so schnell
  (`g.laufe`-Tempo × 6, deshalb ist der Tee für ihn leichter als für Menschen), Sprechblasen sofort
  weggeklickt, Grenze 2600 bis 5000 Versuche. Weil er an Tee und Eule hängen bleibt, gibt es einen
  zweiten Lauf ab dem Stand „Eule gelöst“, in dem der Tee als gelöst gilt.

### Funde

| Stufe | Ort / Rätsel | Trick in einem Satz | Status |
| --- | --- | --- | --- |
| kritisch | Engine, überall | Rechtsklick (ansehen), Klick auf Wichtler oder Fips oder Kombinieren, **während Wichtler noch zu einer Fläche läuft**: Am Ziel laufen zwei Aktionen gleichzeitig. Die zweite Sprechblase verdrängt die erste, deren Aktion wartet ewig, und das Spiel nimmt keine Klicks mehr an. | behoben |
| kritisch | Engine, überall | Dasselbe mit Meldungen, die der Takt startet (z. B. „Der Tee dampft kaum noch“), während man zu einer Fläche oder einem Ausgang läuft. | behoben |
| kritisch | Büro / `mittagsschlaf` | Neuladen während der Weihnachtsmann den Lebkuchen isst: Lebkuchen weg, Weihnachtsmann wach. Die Wärmflasche gibt es nie, die ganze Buch-Kette ist zu. | behoben |
| kritisch | Archiv / `eule` | Neuladen, während Wichtler das Buch aufschlägt: Das Thema „Eulennest“ fehlt, also kein Salz, kein Hammer, keine Kufe. | behoben |
| kritisch | Hof / `eis` | Neuladen, während das Salz knistert: Salz weg, Hammer noch im Eis, Marzipa gibt kein zweites Salz. | behoben |
| kritisch | Büro / `abschluss` | Neuladen in der Schlussszene: Buch und Kufe sind abgegeben, aber das Kapitel endet nie, der Weihnachtsmann fragt wieder „Ja, Wichtler?“. | behoben |
| hoch | Archiv / `eule` | Lametta einfach dauernd auf die staubige Ecke klicken: Nach 222 Klicks (61 Sekunden) fliegt Huhu, und es klappt, ohne dass man den Uhrschlag je bemerkt hat. | behoben |
| hoch | Hof / `lametta` | Das Lametta lässt sich auftauen, ohne je mit Herrn Frost über Huhu und Glitzer geredet zu haben (Thema „Baum vereist“ wurde nie gebraucht). | behoben |
| hoch | Hinweis | Zweimal schnell auf Fips klicken gibt sofort die zweite Stufe, also die Lösung. | behoben |
| mittel | Schmiede / `tee` | Amboss mit heißem Tee anklicken, kurz bevor er kalt wird: Wichtler läuft noch 4–5 Sekunden, der Tee wird unterwegs kalt, zählt aber trotzdem als heiß (danach liegt sogar noch kalter Tee im Inventar). | behoben |
| mittel | Engine, Ausgänge | Ausgang anklicken und, während Wichtler hinläuft, doppelt klicken: Der Ort wird zweimal betreten (doppelte Blende, `betreten` läuft zweimal). | behoben |
| mittel | Tee-Timer | Der Tee konnte nur kalt werden, wenn das Spiel gerade frei war. Mit offener Auswahl oder laufendem Gespräch wurde das Abkühlen verschoben. Viel Vorteil gab das nicht, aber es war eine offene Tür. | behoben |
| niedrig | Schmiede / `kufe` | Neuladen, während Amboss die Kufe übergibt: Der Glückshammer kommt nicht zurück. In Kapitel 2 wird er danach nicht mehr gebraucht. | behoben |
| niedrig | Backstube / `klatsch` | Wichtler sagt „Fips sagt, da blitzt eine Brille“, obwohl Fips noch gar nicht im Nest war. | behoben |
| niedrig | Engine, Laden | Spielstand mit unbekanntem Gegenstand lässt das Zeichnen in jedem Bild abstürzen; Spielstand mit Kapitel 9 wirft Fehler im Titel. | behoben |
| niedrig | Engine | `localStorage` und `window.wichtler` per Entwicklerkonsole ändern; zwei Tabs mit demselben Spielstand (der zuletzt speichernde gewinnt). | offen (bewusst) |
| mittel | alle Kapitel / URL | `?kapitel=4` springt für jeden ans Ende, `?uhr=1` lässt Huhu fast ständig fliegen, `?debug` zeigt alle Klickflächen. | behoben (Schalter nur noch auf localhost) |
| hoch | Büro / `mittagsschlaf` | Der blinde Bot gibt den Lebkuchen nach 12 Versuchen (von 82 Möglichkeiten, 15 %). Er probiert den neuesten Gegenstand zuerst. Der Hinweis aus dem Gespräch („ich schlafe erst nach dem Essen“) wird nie gebraucht. | behoben (erst fragen, dann Lebkuchen) |

### Was geändert wurde

**Engine (`src/engine/spiel.js`)**

- `klick`: Ansehen, Hinweis, Gegenstand auf Figur, Gegenstand ansehen und Kombinieren halten zuerst
  einen laufenden Weg an (`halt()`). Damit wird die Aktion, die nach dem Weg kommen sollte,
  abgebrochen statt doppelt ausgeführt.
- `handle`: Nach dem Weg wartet Wichtler, bis eine Meldung, die unterwegs gekommen ist, fertig ist
  (`angekommen()`). Hat der Spieler inzwischen etwas anderes angeklickt, passiert nichts. Ist der
  gewählte Gegenstand unterwegs verschwunden (heißer Tee ist kalt geworden), passiert nichts.
  Doppelklick auf einen Ausgang hält einen früheren Weg zum selben Ausgang an.
- `sag`: Eine noch offene Sprechblase wird vor der nächsten beendet. Das ist das Sicherheitsnetz:
  Selbst wenn noch einmal zwei Aktionen zusammenkommen, hängt das Spiel nicht mehr.
- `laden`/`gespeichertesKapitel`: Kapitel und Ort müssen existieren; unbekannte und doppelte
  Gegenstände fliegen raus; fehlende Felder bekommen Standardwerte. Bei Unsinn startet das Spiel
  sauber neu.

- **URL-Schalter** (`?kapitel`, `?uhr`, `?debug`, `?schnell`) wirken nur noch, wenn die Seite von
  `localhost`, `127.0.0.1` oder `::1` kommt (`TESTRECHNER` in `spiel.js`). Auf der veröffentlichten
  Seite werden sie ignoriert. Kapitel 2 und 3 lesen `?schnell` jetzt über `OPT`, nicht mehr selbst
  aus der URL. Geprüft mit einem fremden Hostnamen, der auf denselben Server zeigt
  (`wichtler.test`): Kapitel 1, Uhr 90, kein Debug. Auf `127.0.0.1` und `localhost` wirken die
  Schalter wie bisher.

**Kapitel 2 (`src/story/kapitel2.js`)**

- Lebkuchen, Salz am Brunnen, Buch aufschlagen und Kufe schmieden ändern den ganzen Zustand,
  **bevor** geredet wird. Ein Neuladen mitten im Satz verliert nichts mehr.
- Neues `fortsetzen`: repariert halbe Zustände aus alten Spielständen (Weihnachtsmann schläft,
  Thema Eulennest, Glückshammer, verwaister Tee-Timer) und spielt eine unterbrochene Schlussszene zu
  Ende. Ein Klick auf den Weihnachtsmann tut das auch.
- **Huhu wird misstrauisch:** Wer das Lametta in die Ecke legt, während sie zusieht, macht sie
  eine Viertel-Uhrrunde lang (22,5 s Spielzeit) misstrauisch. Dann fällt sie auch im Flug nicht
  darauf herein, und jeder weitere Versuch verlängert das. Wichtler sagt beide Male, was los ist
  („Ich lass sie lieber eine Weile in Ruhe. Und leg es hin, wenn sie gerade nicht hinschaut.“).
  Dauerklicken hilft so nie; wer das Muster erkannt hat (Uhrschlag, dann Flug), schafft es beim
  ersten Flug, nachdem er sie in Ruhe gelassen hat. Das ist kein Reaktionstest: Der Flug dauert
  weiter fast 8 Sekunden.
- **Lametta nur mit Einsicht:** Ohne Thema „Baum vereist“ (Frost erzählt von Huhus Glitzer) taut
  Wichtler das Lametta nicht auf: „Das Lametta auftauen? Wozu? Am Baum sieht es doch schön aus.
  Außer, jemand hier mag Glitzer ganz besonders.“ Damit kann Herr Frost dabei auch nicht mehr
  schmelzen. Wärme direkt auf Frost lässt ihn weiter schmelzen; das ist ein eigener, nützlicher
  Fehlversuch.
- **Tee:** Er wird pünktlich kalt, auch mitten in einem Gespräch oder auf dem Weg. Nur die Meldung
  „Zu spät“ wartet, bis das Spiel frei ist.
- **Hinweis:** Die zweite Stufe gibt es erst nach 20 Sekunden Spielzeit Denkpause. Wer schneller
  klickt, hört „Lass mich noch kurz nachdenken.“ und die erste Stufe. Die Hinweise selbst sind
  unverändert.
- Klatsch-Text passt jetzt vor und nach dem Nest.
- **Lebkuchen nur mit Einsicht:** Der Weihnachtsmann schläft nach dem Lebkuchen erst ein, wenn
  Wichtler ihn vorher gefragt hat, ob er die Wärmflasche leihen darf („ich schlafe erst nach dem
  Essen“). Vorher sagt er: „Aber den ess ich nach der Arbeit. *schiebt ihn zurück* Was willst du
  eigentlich von mir, Wichtler?“, und der Lebkuchen bleibt im Inventar (keine Sackgasse). Die
  Hinweise haben dafür eine Vorstufe (`mittagsschlaf0`: „Frag ihn doch, ob er sie dir leiht.“).

Nachgezogen: `design/dialoge-kapitel-2.md`, `design/kapitel-2.json` (Rätseltexte `lametta` und
`eule`), `tools/durchlauf-kapitel-2.js` (wartet nach dem gewollten Fehlversuch an der Ecke, bis Huhu
nicht mehr misstrauisch ist).

### Bot-Ergebnis pro Rätsel (blinde Versuche seit dem letzten gelösten Rätsel / Möglichkeiten am Ort)

| Rätsel | Aufwand | vorher | nachher | Bemerkung |
| --- | --- | --- | --- | --- |
| `mittagsschlaf` | mittel | 12 / 82 | 16 / 82 | Der Bot fragt jetzt zwangsläufig nach der Wärmflasche, sieht also die Information. Die Zahl bleibt niedrig, weil die Frage die erste Antwort im ersten Gespräch ist. Als Eröffnungsrätsel ist das gewollt. |
| `frost` | leicht | 94 / 124 | 94 / 124 | Gesprächsrätsel, reihum lösbar, als leicht gewollt |
| `lametta` | mittel | 342 / 163 | 342 / 163 | Der Bot hatte das Thema schon. Ohne Thema geht es jetzt gar nicht mehr (Beleg `lamettaOhneWissen`). |
| `blasebalg` | schwer | 337 / 172 | 337 / 172 | |
| `laterne_an` | leicht | 49 / 152 | 49 / 152 | |
| `eule` | schwer | nicht gelöst in 1700 Versuchen (2 Runden) | nicht gelöst | Der Bot probiert die Ecke einmal pro Runde. Der **Dauerklick-Angriff** löst es vorher nach 222 Klicks in 61 s, nachher **nie** (551 Klicks in 200 s, mehr als zwei Uhrrunden). |
| `tee` | mittel | nicht gelöst | nicht gelöst | Der Bot probiert den Tee unterwegs an allem aus und kommt nie rechtzeitig an. Nicht durchklickbar. |
| `klatsch` | mittel | 305 / 167 | 305 / 167 | ab Stand „Eule gelöst“ |
| `eis` | leicht | 202 / 229 | 202 / 229 | |
| `zeigen` | mittel | 370 / 180 | 370 / 180 | Tee als gelöst vorgegeben |
| `blasebalg` | schwer | 48 / 160 | 48 / 160 | im zweiten Lauf (Esse schon gebraucht) |
| `kufe` | mittel | 0 | 0 | folgt sofort aus Zeichnung, Hammer und Esse (gewollt) |
| `nest` | mittel | 727 / 148 | – | nachher nicht neu gemessen (Rätsel unverändert) |
| `abschluss` | leicht | 376 / 136 | – | nachher nicht neu gemessen (Rätsel unverändert) |

Die Läufe „nachher“ mit gleichem Stand und gleicher Reihenfolge ergeben ab `frost` dieselben Zahlen.
Das ist zu erwarten, weil diese Rätsel nicht geändert wurden und der Bot deterministisch ist. Die
Reparaturen gegen Durchklicken greifen dort, wo der Bot zufällig nicht hinkommt (Dauerklicken,
fehlendes Wissen, Hinweis-Spam). Das zeigen die Gegenproben unten.

### Gegenprobe

Alle Beleg-Angriffe nach der Reparatur:

| Angriff | vorher | nachher |
| --- | --- | --- |
| `ansehenBeimLaufen`, `tippBeimLaufen` | Spiel hängt (`beschaeftigt` bleibt 1) | läuft weiter |
| `ladenLebkuchen`, `ladenBuch`, `ladenSalz`, `ladenAbschluss`, `ladenKufe` | Sackgasse bzw. Gegenstand verloren | Zustand vollständig, Schlussszene endet nach dem Laden |
| `teeUnterwegs` | Rätsel mit kaltem Tee gelöst | nicht gelöst, kalter Tee bleibt |
| Lebkuchen geben, ohne gefragt zu haben | – (wurde gegessen, Rätsel gelöst) | wird aufgehoben, Lebkuchen bleibt; nach der Frage klappt es |
| `lamettaSpam` (Uhr 90) | gelöst nach 222 Klicks / 61 s | nicht gelöst nach 551 Klicks / 200 s |
| `lamettaOhneWissen` | Lametta ohne Frost-Gespräch | Wichtler taut nicht auf |
| `tippSpam` | Lösung beim 2. Klick | 2. Klick wiederholt Stufe 1 |
| `doppelAusgang` | Ort zweimal betreten | einmal |

Neue Angriffe gegen die Reparaturen selbst:

| Angriff | Ergebnis |
| --- | --- |
| Tee wird kalt, während Wichtler zu einem Ausgang läuft | Meldung kommt, danach wechselt der Ort trotzdem |
| Auswahl bei Marzipa 32 s offen lassen | Tee ist mitten im Gespräch kalt |
| Huhu misstrauisch machen, neu laden, beim nächsten Flug hinlegen | klappt nicht (Misstrauen steht im Spielstand) |
| Gewollter Weg: einmal erwischt, 50 s warten, beim Flug hinlegen | klappt |
| Hinweis, 21 s warten, Hinweis | zweite Stufe kommt |
| CPU 4x / 20x gedrosselt | Spielzeit läuft gleich (4,00 s bzw. 3,87 s in 4 s), alle Fenster hängen an der Spielzeit |
| Tab versteckt | Spielzeit und Tee-Timer stehen, kein Vorteil |
| Kaputte Spielstände (unbekannter Gegenstand, Kapitel 9, Ort fehlt, Felder fehlen, kein JSON) | kein Absturz, sauberer Neustart oder bereinigter Stand |

Prüfwerkzeuge:

- `node tools/durchlauf-kapitel-1.js` bis `-4.js`: alle 13 von 13, keine Konsolenfehler.
- `node tools/durchlauf-komplett.js`: Kapitel 1 bis 4 am Stück durch, keine Konsolenfehler.
- `python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-1.json … kapitel-4.json`: in Ordnung.
- `python3 tools/sternenkarte.py`: OK (genau eine Lösung).

### Bewusst offen

- **Entwicklerkonsole:** `localStorage` und `window.wichtler` lassen sich bei einem
  Browser-Einzelspielerspiel nicht verhindern. Abgesichert ist nur, dass Unsinn beim Laden nichts
  kaputt macht.
- **Zwei Tabs:** Jeder Tab spielt für sich, der zuletzt speichernde gewinnt. Kein Vorteil.
- **Andere Kapitel:** Der Hinweis-Spam (zwei schnelle Klicks = Lösung) und die Neulade-Muster
  (Zustand erst nach dem Gespräch ändern) gibt es dort vermutlich auch. Das wurde nicht geprüft,
  weil nur Kapitel 2 dran war.
