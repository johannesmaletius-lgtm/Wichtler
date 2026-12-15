# Fehlersuche

Berichte des Fehlersuchers: Das Spiel wird angegriffen wie von jemandem, der keine Lust auf Rätsel hat
(Bugs, Timing-Tricks, Neuladen, Dauerklicken, Durchprobieren). Jede gefundene Lücke wird zugemacht und
mit einer Gegenprobe geprüft. Neue Läufe kommen oben dazu.

## 15.12.2026: Kapitel 3 „Polka und die Nacht“

### Umfang

- **Kapitel:** nur Kapitel 3 (Stall, Werkstatt, Felsen, Flug, Dach, Wohnzimmer, Küche, Balkon). Die
  Reparaturen am Spielmotor (`src/engine/spiel.js`, `src/main.js`) wirken in allen Kapiteln; dafür
  sind alle vier Kapitel-Durchläufe und der Komplett-Durchlauf erneut gelaufen.
- **Kategorien:** A (Durchklicken), B (Timing, Lag, Uhr), C (Eingabe-Tricks, Wettlauf), D (Speichern,
  Laden, Neuladen), E (Abkürzungen, Reihenfolge), F (Schummelwege), G (Bugs nebenbei).
- **Blinder Bot:** Playwright über `window.wichtler`. Er klickt nie auf Wichtler oder Fips ohne
  Gegenstand (also kein Hinweis) und probiert an jedem Ort in zufälliger Reihenfolge: jede Fläche
  benutzen und ansehen, jeden Gegenstand auf jede Fläche (auch Ausgänge), auf Wichtler und Fips, jeden
  Gegenstand ansehen, jedes Paar kombinieren, jede Antwort reihum; dann ein Ausgang. Gemerkt wird pro
  Zustand (Ort, Inventar, Flags, gelöste Rätsel); nach 600 Versuchen ohne Fortschritt fängt er wieder
  von vorn an (Durchprobieren in Schleife). **Zeitraffer 4×** (Spielzeit, Laufen und Timer laufen
  viermal so schnell, die Uhr schlägt also alle 22,5 s echter Zeit), Sprechblasen sofort weg, etwa
  0,45 s pro Versuch. Läufe: drei Zufallsfolgen ab Kapitelstart (je 2500 Versuche) und drei ab dem Dach
  (je 400 Versuche), jeweils auf dem alten und dem neuen Stand.
- **Gezielte Angriffe:** eigene Playwright-Skripte pro Trick (Belege unten), davon ein Teil dauerhaft in
  [`tools/angriffe-kapitel-3.js`](../tools/angriffe-kapitel-3.js).

### Funde

| # | Stufe | Kapitel 3: Ort / Rätsel | Trick in einem Satz | Status |
| --- | --- | --- | --- | --- |
| 1 | kritisch | alle Orte (Motor) | Rechtsklick, Inventar oder Fips anklicken, während Wichtler zu einer Fläche läuft: Zwei Abläufe laufen gleichzeitig, der zweite nimmt dem ersten die Sprechblase weg, `beschaeftigt` bleibt 1, und das Spiel nimmt keinen Klick mehr an. Der blinde Bot ist zweimal von selbst hineingelaufen. | behoben |
| 2 | kritisch | Werkstatt (Motor) | Derselbe Hänger, wenn Knorz beim Uhrschlag „WICHTLER!“ ruft, während Wichtler läuft. | behoben |
| 3 | kritisch | Küche (Motor) | Derselbe Hänger, wenn die Spieluhr ausläuft, während Wichtler zum Zettel läuft; die Zettel-Aktion wäre danach im Wohnzimmer ausgeführt worden. | behoben |
| 4 | kritisch | Stall / `polka` | Neu laden, während der Satz „Kling … Polka hebt den Kopf“ steht (das Spiel speichert alle 5 s): Die Lockglocke ist weg, Polka steht noch im Stall, kein Weg zurück. | behoben |
| 5 | kritisch | Stall / `polka` | Neu laden, nachdem Polka draußen ist, aber vor dem Abflug: Man steht im Hof, und nichts geht weiter. | behoben |
| 6 | kritisch | Dach / `ablenken` | Neu laden, nachdem der Weihnachtsmann abgelenkt ist: Er steht am Schlitten, der Kamin sagt „Niemals“, das Glöckchen sagt nur „Kling“. Sackgasse. | behoben |
| 7 | kritisch | Wohnzimmer / `hund` | Neu laden, während der Hund aufwacht: Die Kurbel ist weg, der Hund wach. Sackgasse. | behoben |
| 8 | hoch | Werkstatt / `glocke` | Dauerklicken aufs Glöckchen trifft das Pendel-Fenster nach spätestens einem Uhrschlag (130 Klicks, 91 s Spielzeit), ohne das Muster zu verstehen. | behoben |
| 9 | hoch | Stall / `stall_rein` | Laterne auf die Stalltür öffnet den Stall; dass nur Fips durchs Fenster passt und Angst im Dunkeln hat, braucht man nie (Bot: 5 Versuche von 112). | behoben |
| 10 | hoch | Felsen / `kompass` | Den Hammer auf irgendeinen von sechs Felsen oder Moosen: Wichtler liest den Kompass, ohne dass man wissen muss, dass einer im Griff steckt. | behoben |
| 11 | hoch | Dach / `ablenken` | Das Glöckchen an sechs Stellen (Weihnachtsmann, Kamin, Polka, Schlitten, Wichtler, Fips) lenkt ab; vorher gab es keinen Hinweis, dass er sich nur für Polka umdreht. | behoben |
| 12 | mittel | Werkstatt / `glocke` | Umgekehrt unfair: Geprüft wurde bei der Ankunft am Pendel, nicht beim Klick. Wer von der Tür aus genau beim Schlag klickt, kommt nach drei Sekunden Laufen zu spät (Reaktionstest). | behoben |
| 13 | mittel | Hinweis (Fips) | Zwei schnelle Klicks auf Fips geben sofort die zweite Stufe, also die Lösung. | behoben |
| 14 | mittel | Adresse | `?kapitel=3` (oder `4`), `?uhr=1`, `?debug` und `?schnell` wirken auf der veröffentlichten Seite für jeden. | behoben |
| 15 | niedrig | Spielstand | Kaputter Spielstand (unbekannter Gegenstand, Kapitel 9, unbekannter Ort): Fehler in jedem Bild, auch der Titel bricht ab. | behoben |
| 16 | niedrig | Motor | Ein Rätsel in der ersten halben Sekunde Spielzeit gelöst zählt als ungelöst (`geloest` = 0). Nur über Tests oder Konsole erreichbar. | behoben |
| 17 | niedrig | Wohnzimmer / `hund` | Neu laden während „Leise Musik …“: Der Hund schläft, aber `hund` fehlt bei den gelösten Rätseln (Ende: 12 von 13). | behoben |
| 18 | niedrig | Wohnzimmer | In den 10 Sekunden, in denen das Kind ruft, kann man schon das Geschenk nehmen und die Balkontür auftauen. Kein Vorteil, die Küche bleibt zu. | offen (bewusst) |
| 19 | niedrig | Entwicklerkonsole | `window.wichtler` und `localStorage` lassen sich von Hand ändern. | offen (bewusst) |
| 20 | niedrig | zwei Tabs | Zwei Tabs mit demselben Spielstand überschreiben sich gegenseitig. | offen (bewusst) |

**Verdacht:** keiner offen.

**Ohne Fund geprüft:**

- **B:** 10-fache CPU-Drosselung: Die Spielzeit läuft im Takt der Anzeige (1,0 Spielsekunden pro
  Sekunde gemessen), alle Fenster hängen an der Spielzeit; zu spät gegriffen bleibt zu spät. Verstecktes
  Tab pausiert alles.
- Timer, die beim Reden pausieren (Spieluhr, Kind, Balkon): Man kann sie mit Dauerreden strecken,
  gewinnt dabei aber nichts, weil jede Aktion jetzt das Laufen anhält (siehe Fund 1).
- **C:** Doppelklick auf die Küchentür bei wachem und bei schlafendem Hund: `darf` greift. Escape und
  Leertaste in einer Auswahl: keine Wirkung, kein Hänger. Gleiche Aktion zweimal schnell: keine
  doppelte Belohnung.
- **E:** Kein Gegenstand wird verbraucht, der später fehlt; die Balkontür lässt sich beliebig oft
  auftauen; jeder Timer ist sofort wiederholbar.

### Reparaturen

- **Wettläufe (1–3, Motor):** Ein Klick, der sofort etwas auslöst (ansehen, Gegenstand ansehen oder
  kombinieren, Wichtler oder Fips), hält Wichtler an und ersetzt seinen Weg. Nach dem Laufen wartet die
  Aktion, bis ein anderer Ablauf (Uhrschlag, Warnung, Timer) fertig ist, und entfällt, wenn dieser
  Ablauf Wichtler woanders hingebracht oder zurückgeschickt hat (`bisFrei`). Als Sicherheitsnetz nimmt eine neue
  Sprechblase der alten nie mehr die Antwort weg.
- **Neuladen (4–7, 17):** Polka, die Kurbel und das Aufziehen der Spieluhr werden auf einmal gesetzt
  und gespeichert. Steht man nach dem Laden im Hof mit Polka draußen, geht es zum Abflug; steht man auf
  dem Dach mit abgelenktem Weihnachtsmann, geht es in den Kamin (auch per Klick auf den Kamin). Neu:
  `fortsetzen` in Kapitel 3 repariert halbe Spielstände (fehlende Kurbel oder fehlendes Glöckchen,
  halbes Verstecken) auch aus älteren Versionen.
- **Glöckchen (8, 12):** Nach einem Fehlgriff passt Knorz auf: Er schaut nach vorn statt zur Uhr,
  ein Drittel des Uhrschlag-Abstands lang (30 s). Wer in der Zeit wieder hingreift, wird gesehen, und
  die Wache beginnt neu. Dauerklicken hilft also nicht mehr; wer wartet, bis Knorz wieder zur Uhr schaut,
  und dann den Schlag abpasst, schafft es. Es zählt der Moment des Klicks, nicht die Ankunft. Hinweise:
  „Knorz dreht sich wieder zur Uhr und zählt weiter.“, Knorz ansehen, Uhrschlag-Hinweis, neue
  Hinweisstufe `wache`.
- **Stall (9):** Die Laterne wirkt erst, wenn Fips gefragt wurde, ob er durchs Fenster klettert (oder
  die zweite Hinweisstufe es gesagt hat). Vorher zeigen die Reaktionen den Weg: Tür („Licht hilft nicht
  gegen einen Riegel … jemand, der überall durchpasst“), Fenster („Für jemand Kleinen wär das Fenster
  gerade richtig“), Fips („Sag mir nur, wohin“).
- **Kompass (10):** Hammer auf Felsen oder Moos liest den Kompass nur, wenn Wichtler schon weiß, dass
  einer drinsteckt (Hammer irgendwo angesehen oder den Weihnachtsmann nach Norden gefragt). Sonst:
  „Klong … Amboss hat mir den Hammer bestimmt nicht zum Felsenklopfen mitgegeben.“ Den Hammer bei den
  Felsen ansehen bleibt der direkte Weg.
- **Dach (11):** Nur ein Klingeln bei Polka oder am Schlitten lenkt ab, „als ob Polka ruft“. Vor
  seinen Augen (Weihnachtsmann, Kamin, Wichtler, Fips) sieht er, wer klingelt, und verrät dabei: „Für
  Polka lass ich alles stehen.“ Auch „Darf ich runter?“ endet jetzt mit „Höchstens, wenn Polka ruft.“
- **Hinweis (13):** Die zweite Stufe kommt frühestens 20 Sekunden Spielzeit nach der ersten; wer vorher
  fragt, hört die erste noch einmal, mit „Denk kurz drüber nach.“
- **Test-Schalter (14):** Die URL-Schalter wirken nur noch auf `localhost`, `127.0.0.1` und lokal
  geöffneten Dateien (`TESTBETRIEB` in `src/engine/spiel.js`); Kapitel 2 und 3 lesen `schnell` jetzt
  auch über `OPT`. Die Durchlauf-Tests laufen auf `127.0.0.1` und funktionieren unverändert.
- **Spielstand (15, 16):** `laden` prüft Kapitel, Ort, Inventar (nur bekannte Gegenstände), Flags,
  Timer und Zahlen und startet bei Unsinn sauber neu; der Titel überspringt ein unbekanntes Kapitel.
  Gelöste Rätsel bekommen mindestens die Zeit 1.

Bewusst offen: Fund 18 bringt keinen Vorteil. Fund 19 lässt sich bei einem Browser-Spiel ohne Server
nicht verhindern; die Plausibilitätsprüfung fängt nur Unsinn ab, nicht gezieltes Schummeln. Fund 20
ist selten und kostet nur Fortschritt im zweiten Tab.

### Bot-Ergebnis pro Rätsel

Versuche bis zur Lösung, gezählt seit dem vorigen gelösten Rätsel (in Klammern: davon am Ort selbst),
bei jeweils etwa 110 bis 150 Möglichkeiten am Ort. Je Zufallsfolge ein Wert, vorher / nachher
(beim Ablenken vorher vier Werte: drei Läufe ab dem Dach und der eine Lauf ab Kapitelstart, der so weit kam).

| Rätsel | Aufwand | vorher | nachher |
| --- | --- | --- | --- |
| `stall_rein` | mittel | 5, 39, 37 | 31, 44, 47 |
| `kompass` | mittel | 134 (21), 128 (15), 145 (33) | 469 (36), 179 (24), 455 (2) |
| `glocke` | schwer | 1 von 3 Läufen, nach 1412 Versuchen | in keinem Lauf (je 2500 Versuche) |
| `ablenken` (ab dem Dach) | mittel | 25, 50, 26, 14 | 50, 60, 60 |
| Hänger | | 2 von 6 Läufen | 0 von 6 Läufen |

Beim Kompass zählt die Zahl seit dem letzten Fortschritt: Wer den Hammer irgendwo angesehen hat, weiß
vom Kompass und darf ihn am Felsen schnell finden (daher die kleine Zahl am Ort). Das Glöckchen ist
beim Bot zufällig gelöst worden, belastbar ist der gezielte Dauerklick-Angriff:

| Angriff | vorher | nachher |
| --- | --- | --- |
| Dauerklick aufs Glöckchen | gelöst nach 130 Klicks, 91 s Spielzeit | nicht gelöst: 410 Klicks in 300 s, 1261 Klicks in 900 s |
| Beim Schlag von der Tür aus klicken | scheitert (zu spät angekommen) | gelöst |
| Laterne auf Tür | gelöst im 1. Versuch | Stall bleibt zu (Tür, Fenster, Fips) |
| Hammer auf Felsen ohne Wissen | gelöst im 1. Versuch | kein Kompass (6 Stellen) |
| Glöckchen auf dem Dach | 6 Stellen lösen | nur Polka und Schlitten |
| Zweimal schnell auf Fips | 2. Stufe sofort | 1. Stufe nochmal |

### Gegenprobe

- Alle Beleg-Angriffe erneut ausgeführt: Jeder scheitert jetzt, die gewollte Lösung klappt
  (`node tools/angriffe-kapitel-3.js`: 15 von 15 abgewehrt).
- Angriffe gegen die Reparaturen selbst: Knorz’ Wache überlebt Raus-und-Rein und Neuladen, über die Uhr
  oder die Zuckerstange kommt man nicht vorbei; am wachen Hund vorbeilaufen und dabei dauernd etwas
  ansehen hält Wichtler jetzt bei x = 65 an (Hund bei 104).
- `node tools/durchlauf-kapitel-1.js` bis `-4.js` und `tools/durchlauf-komplett.js`: alle durch,
  13 von 13 Rätseln pro Kapitel, keine Konsolenfehler. `tools/durchlauf-kapitel-3.js` prüft jetzt
  auch, dass Laterne auf die Tür und Glöckchen am Kamin nicht mehr reichen, und wartet nach dem
  Fehlgriff, bis Knorz wieder zur Uhr schaut.
- `python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-1.json … kapitel-4.json`: in Ordnung.
- `python3 tools/sternenkarte.py`: OK (genau eine Lösung).
