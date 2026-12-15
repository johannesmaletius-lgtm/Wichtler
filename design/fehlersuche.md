# Fehlersuche

Berichte der Fehlersucher-Läufe: Das Spiel wird gezielt angegriffen (Bugs, Lags, Abkürzungen,
Durchklicken), jede Lücke wird zugemacht und mit einer Gegenprobe geprüft. Neue Läufe kommen oben dazu.

## 15. Dezember 2026: Kapitel 4 (Der Sternenweg)

### Umfang

- **Kapitel:** nur Kapitel 4 (Nebel, Eisinsel, Sternwarte, Kuppel, Heimflug, Nordpol). Die Reparaturen am
  Spielmotor (`src/engine/spiel.js`) gelten für alle Kapitel; deshalb liefen zur Kontrolle alle Durchläufe.
- **Kategorien:** alle (A Durchklicken, B Timing/Lag, C Eingabe-Tricks, D Speichern/Laden, E Reihenfolge,
  F Schummelwege, G klassische Bugs).
- **Blinder Bot:** Playwright über `window.wichtler`, ohne Hinweis-Klick. Pro Zustand (Ort, Inventar,
  Flags, gelöste Rätsel) probiert er in gemischter, fester Reihenfolge (Seed 1): jede Fläche benutzen
  (zweimal) und ansehen, jeden Gegenstand ansehen, jeden Gegenstand auf jede Fläche (auch Ausgänge),
  auf Wichtler und Fips, jedes Paar kombinieren, in jeder Auswahl die Antworten reihum. Dann der nächste
  Ausgang. Auf der Sternenkarte legt er alle 70 Wege in Zufallsreihenfolge. **Tempo:** Laufen 8-fach
  (`g.laufe` überschrieben), Sprechblasen sofort weggeklickt, `?schnell`. Grenze: 30 000 Versuche,
  6 000 ohne Fortschritt (nicht erreicht).
- **Lag:** CPU-Drosselung 20-fach (CDP), versteckter Tab, 3 s blockierter Event-Loop.

### Funde

| Stufe | Ort / Rätsel | Trick in einem Satz | Status |
| --- | --- | --- | --- |
| kritisch | alle Orte (Motor) | Während Wichtler zu einer Fläche läuft, einen Gegenstand ansehen, Fips anklicken oder die Kakao-Warnung kommen lassen: Zwei Aktionen reden gleichzeitig, eine Sprechblase wird überschrieben, `beschaeftigt` bleibt 1 und das Spiel nimmt keine Klicks mehr an. Passiert auch beim normalen Spielen (Kakao-Warnung auf dem Weg zum Weihnachtsmann). | behoben |
| kritisch | Eisinsel / `route` | Seite neu laden, während Brummbart sich verabschiedet: Route gelöst, man steht wieder auf der Eisinsel, der Schlitten reagiert nicht mehr. Sackgasse. | behoben |
| kritisch | Eisinsel / `beschlagen` | Neu laden, während Brummbart nach dem Beschlagen redet: Er bleibt für immer draußen, im Turm ist er nicht mehr ansprechbar, der Reim ist nicht mehr zu bekommen. Sackgasse, wenn man den Reim noch nicht hatte. | behoben |
| hoch | Sternwarte / `kakao` | Auf den Topf klicken und, während Wichtler hinläuft, doppelt auf die Tür: Der Kakao wird draußen neben dem Weihnachtsmann gekocht, das Zeitfenster ist umgangen. | behoben |
| hoch | Eisinsel / `kakao` | Kakao wird auf dem Weg zum Weihnachtsmann kalt, die Übergabe wirkt trotzdem (Gegenstand wurde beim Klick gemerkt, nicht beim Ausführen geprüft). | behoben |
| hoch | alle / Hinweise | Zweimal schnell auf Fips klicken liefert sofort die letzte Stufe, also die Lösung. | behoben |
| hoch | Kuppel→Eisinsel / `route` | Nach einem Fehlflug bleibt der Weg liegen; man ändert nur das Ende und fliegt wieder. Raten ist billig (im Mittel 5,5 Klicks pro Versuch, 70 mögliche Wege). | behoben (verteuert) |
| mittel | Sternwarte, Kuppel / Kakao, Eislinse | Die Zeitfenster laufen nur ab, wenn gerade niemand redet und keine Auswahl offen ist; mit Dauergesprächen lässt sich der Ablauf hinauszögern (in Verbindung mit dem vorigen Fund auch umgehen). | behoben |
| mittel | Eisinsel / `kakao` | Neu laden, während der Weihnachtsmann trinkt: Kakao weg, keine Zügel (man kann neu kochen). | behoben |
| mittel | alle / URL-Schalter | `?kapitel=4`, `?debug`, `?uhr=`, `?schnell` wirken auch auf der veröffentlichten Seite; jeder springt ans Ende oder sieht alle Klickflächen. | behoben |
| niedrig | Nebel / `landung` | Neu laden direkt nach dem Glöckchen: Landung gilt als gelöst, man ist aber noch im Nebel und muss nochmal läuten. | behoben |
| niedrig | Kuppel / `fernrohr` | Neu laden während der Sätze am Fernrohr: Thema „Sternbilder“ fehlt, man muss nochmal schauen. | behoben |
| niedrig | alle | `window.wichtler` und `localStorage` in der Entwicklerkonsole: Flags, Inventar, Rätsel beliebig setzen. | offen (bewusst) |
| — | Sternenkarte | Der richtige Winterweg zählt auch ohne gedrehte Scheibe. | offen (bewusst, siehe unten) |

Kein Verdacht ohne Beleg übrig. Jeder Fund oben hat ein Playwright-Skript als Beleg (Klickfolge bzw.
`window.wichtler.klick` mit echten Koordinaten); der alte Stand lief dafür auf einem zweiten Port.

### Was geändert wurde

- **Motor (`src/engine/spiel.js`):**
  - `aktion` reiht Aktionen hintereinander (`this.kette`) statt sie gleichzeitig laufen zu lassen.
    `sag` beendet eine noch offene Blase, statt sie zu überschreiben (Sicherheitsnetz).
  - `geheZu` bricht einen angefangenen Weg ab (`laufMarke`), damit ein Klick vom alten Ort nicht am neuen
    ausgeführt wird.
  - Gegenstand mit Fläche, mit Figur, Kombinieren und Ansehen prüfen beim Ausführen, ob man den
    Gegenstand noch hat.
  - URL-Schalter wirken nur unter `localhost`, `127.0.0.1` und `[::1]` (`LOKAL`, auch `?kapitel=` in
    `src/main.js`). Kapitel 2 und 3 lesen `?schnell` jetzt über `OPT.schnell`.
- **Kapitel 4 (`src/story/kapitel4.js`):**
  - Kakao-Übergabe ändert erst den ganzen Zustand (Kakao weg, Zügel da, Rätsel gelöst), dann wird geredet.
    Beim Beschlagen wird das Hufeisen-Flag vor dem Speichern gelöscht. Beim Fernrohr gibt es das Thema vor
    den Sätzen.
  - `fortsetzen` repariert halbe Zustände nach dem Laden: Brummbart kommt wieder herein, eine gelöste
    Route führt in den Heimflug, eine gelöste Landung auf die Eisinsel. Der Schlitten führt nach gelöster
    Route ebenfalls in den Heimflug.
  - Kakao und Eislinse laufen nach Spielzeit ab, egal ob gerade geredet wird; die Sätze dazu reihen sich
    hinter die laufende Aktion.
  - Hinweise: Die nächste Stufe gibt es erst 20 s Spielzeit nach der vorigen, davor wiederholt Fips die
    letzte Stufe mit „Denk erst mal kurz drüber nach.“ Die Zeit steht im Spielstand (`tippZeit`), Neuladen
    hilft nicht.
  - Sternenkarte: Nach einem Fehlflug ist der Weg gelöscht („Zurück zur Insel. Den Weg muss ich neu
    legen.“). Lage der Sternbilder unverändert.
- Dialoge in `design/dialoge-kapitel-4.md` und `README.md` nachgezogen. Die Rätselkette
  `design/kapitel-4.json` und `tools/durchlauf-kapitel-4.js` brauchten keine Änderung.

### Blinder Bot, vorher und nachher

Versuche seit dem letzten Fortschritt / Möglichkeiten im Zustand, in dem das Rätsel fiel (Seed 1).
Durchklickbar wäre ein Rätsel mit „mittel“ oder „schwer“ bei höchstens 5 Versuchen oder unter 15 % der
Möglichkeiten. Das trifft auf kein Rätsel zu, weder vorher noch nachher.

| Rätsel | Aufwand | vorher | nachher |
| --- | --- | --- | --- |
| `landung` | leicht | 24 / 101 | 24 / 101 |
| `hufeisen` | mittel | 108 / 170 | 108 / 170 |
| `losung` | leicht | 86 / 193 | 86 / 193 |
| `eiszapfen` | leicht | 298 / 217 | 298 / 217 |
| `brummbart` | mittel | 347 / 202 | 347 / 202 |
| `ofen` | leicht | 92 / 202 | 92 / 202 |
| `eislinse` | schwer | 294 / 202 | 294 / 202 |
| `kuppel` | mittel | 270 / 133 | 491 / 108 |
| `fernrohr` | mittel | 152 / 93 | 57 / 93 |
| `beschlagen` | mittel | 672 / 229 | 736 / 229 |
| `kakao` | mittel | 3375 / 242 | 3563 / 242 |
| `leuchtfeuer` | leicht | 50 / 242 | 157 / 242 |
| `route` | kopf | 22 / 70 Wege | 14 / 70 Wege |
| **gesamt** | | 5 809 Aktionen | 6 435 Aktionen |

Die Unterschiede bei `kuppel`, `fernrohr`, `leuchtfeuer` kommen daher, dass sich die Zustände (und damit die
gemischte Reihenfolge) nach den Reparaturen etwas anders ergeben; Glück, keine Lücke. Beim Kakao braucht
der Bot so viele Versuche, weil der Kakao ihm immer wieder kalt wird.

**Sternenkarte:** Die Zahl der Rateversuche bis zum Treffer ist Glückssache (im Mittel 35,5 von 70, beim
Bot 22 bzw. 14). Die Reparatur macht jeden Versuch teurer: vorher im Mittel 5,5 Klicks (nur das Ende
ändern), jetzt 9 (ganzer Weg plus Losfliegen) und eine Flug-Animation. Raten bleibt möglich, ist aber
deutlich mühsamer als die drei Reimzeilen am gedrehten Himmel abzulesen.

### Bewusst offen

- **Entwicklerkonsole** (`window.wichtler`, `localStorage`): Bei einem Einzelspieler-Spiel im Browser
  nicht zu verhindern; `window.wichtler` brauchen die Durchlauf-Tests. Das Laden prüft Kapitel und Ort
  schon heute und startet sonst neu.
- **Route ohne Drehen:** Wer die Karte im Kopf dreht und den richtigen Weg legt, darf fliegen. Das ist
  gelöst, nicht geraten (in diesem Lauf so entschieden).
- **Hinweise:** bleiben vollständig, nur mit 20 s Pause zwischen den Stufen. Die Pause gilt bisher nur in
  Kapitel 4; die anderen Kapitel haben eigene `tipp`-Funktionen ohne Pause.

### Lag, Uhr, Eingaben (ohne Fund)

- 20-fache CPU-Drosselung: Spielzeit, Laufweg und Kakao-Timer laufen im gleichen Verhältnis, kein Vorteil.
  Versteckter Tab: Spielzeit, Laufen und Timer stehen still. 3 s blockierter Event-Loop: `dt` auf 0,1 s
  begrenzt, Zeit und Weg wachsen gemeinsam.
- Doppelklick auf die Treppe zur Kuppel vor dem Wecken, Gegenstände und Themen auf Ausgänge: `darf` und
  `passtNicht` greifen, kein Durchschlüpfen.
- Escape während Flug, Drehen oder Sätzen auf der Karte: durch `beschaeftigt` gesperrt.
- Gegenstände verbrauchen: Eislinse lässt sich neu machen (Eiszapfen holen, Wärmflasche bleibt heiß),
  Laterne kommt von Fips zurück, Kakao lässt sich neu kochen. Keine Sackgasse ohne Neuladen gefunden.

### Gegenprobe und Prüfwerkzeuge

- Alle Beleg-Angriffe noch einmal gegen den neuen Stand: Das Spiel friert nicht mehr ein (`beschaeftigt`
  geht zurück auf 0), kein Kakao am falschen Ort, kalter Kakao wirkt nicht, nach dem Neuladen geht es
  weiter (Heimflug, Brummbart wieder im Turm, Zügel behalten, auf der Eisinsel), Hinweis-Spam wiederholt
  nur Stufe 1, der Weg ist nach einem Fehlflug gelöscht, Schalter auf fremder Domain wirkungslos.
- Angriffe auf die Reparaturen: Hinweis-Pause durch Neuladen umgehen (geht nicht, Zeit steht im
  Spielstand), nach 20 s kommt Stufe 2 wie gewollt. Schalter unter `127.0.0.1` wirken weiter.
- `node tools/durchlauf-kapitel-1.js` bis `-4.js`: alle 13 von 13 Rätseln, keine Konsolenfehler.
- `node tools/durchlauf-komplett.js`: Kapitel 1 bis 4 am Stück, keine Konsolenfehler.
- `python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-1.json … design/kapitel-4.json`: ohne
  Beanstandung, Übergänge in Ordnung.
- `python3 tools/sternenkarte.py`: OK (genau ein Winterweg, RRRUUUUR).
