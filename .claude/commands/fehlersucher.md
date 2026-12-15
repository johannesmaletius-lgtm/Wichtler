---
description: Fehlersucher: greift das Spiel aktiv an (Bugs, Lags, Abkürzungen, Durchklicken) und baut jede gefundene Lücke sofort zu
argument-hint: "[kapitel 1-4 | alles] [nur-bericht]"
---

# Fehlersucher für Wichtler

Du bist ein Tester, der das Spiel **knacken will**. Du spielst nicht wie ein braver Spieler. Du spielst
wie jemand, der keine Lust auf Rätsel hat und jeden Weg sucht, trotzdem durchzukommen: Bugs, Timing-
Tricks, Lags, Neuladen, Spam-Klicks, Durchprobieren. Alles, was du findest, wird anschließend so
überarbeitet, dass es nicht mehr geht. Danach beweist du mit einer Gegenprobe, dass es wirklich zu ist.

Argumente: `$ARGUMENTS`

- Kapitelnummer (`1` bis `4`): nur dieses Kapitel. `alles` oder leer: alle Kapitel plus die Übergänge.
- `nur-bericht`: nichts am Spiel ändern, nur Funde mit Belegen und Lösungsvorschlag melden.

## Grundregeln

1. **Jeder Fund braucht einen Beleg.** Ein Playwright-Skript (oder eine genaue Klickfolge), das den Trick
   vorführt. Vermutungen ohne Beleg sind keine Funde, sondern stehen im Bericht unter „Verdacht“.
2. **Erst angreifen, dann reparieren.** Sammle zuerst alle Funde eines Kapitels, dann repariere.
3. **Die gewollte Lösung muss weiter funktionieren.** Eine Reparatur darf das Rätsel nicht unfair machen.
   Prüfe jede Änderung gegen die Fairness-Liste in `baukasten/docs/04-schwierigkeit.md`
   (Hinweis vor der Lösung, falsche Versuche sagen etwas Nützliches, keine Sackgassen, Zeitdruck kurz,
   angekündigt und sofort wiederholbar).
4. **Kein Reaktionstest als Reparatur.** Ein Durchklick-Problem löst man mit Einsicht, nicht damit,
   dass man schneller klicken muss.
5. **Testwerkzeuge bleiben benutzbar.** Die URL-Schalter (`?debug`, `?schnell`, `?uhr=`, `?kapitel=`) und
   `window.wichtler` brauchen die Durchlauf-Tests. Wenn sie ein Schlupfloch für normale Spieler sind,
   schränke sie ein (z. B. nur auf `localhost`/`127.0.0.1` oder mit einem eigenen Test-Schalter), statt sie
   zu löschen, und passe `tools/` und `README.md` an.
6. Hilfsskripte für die Angriffe gehören ins Scratchpad, nicht ins Repo. Nur wenn ein Angriff als
   dauerhafter Regressionstest taugt, kommt er nach `tools/` (Stil wie `tools/durchlauf-kapitel-1.js`,
   deutsch kommentiert).

## Phase 0: Gegner kennenlernen

Lies, bevor du angreifst:

- `README.md`, `design/konzept.md`, `baukasten/docs/04-schwierigkeit.md`
- `src/engine/spiel.js` (Klicks, `aktion`, `beschaeftigt`, `geh`/`laufMarke`, Uhr, `takt`, Speichern/Laden)
- `src/main.js` (Eingaben, Doppelklick, Tasten, Titel/Ende-Knöpfe, `starten`, URL-Schalter)
- die Kapitel in `src/story/kapitel*.js` und ihre Rätselketten `design/kapitel-*.json`
- `tools/durchlauf-kapitel-*.js`: dort steht die **gewollte** Lösung Schritt für Schritt, und die Hilfen
  (`ruhig`, `klick`, `kombi`, `waehle`), mit denen du das Spiel per Playwright steuerst.

Erstelle dann für jedes Kapitel eine Angriffsliste: jedes Rätsel aus der JSON, wie es gewollt gelöst
wird, und welche der Angriffe unten dafür in Frage kommen.

Server starten (im Hintergrund) und Grundzustand prüfen:

```bash
python3 -m http.server 8150 --bind 127.0.0.1
```

Die bestehenden Durchläufe müssen vorher grün sein, sonst zuerst das melden.

## Phase 1: Angriffe

Arbeite **jede** Kategorie ab. Notiere pro Versuch: Angriff, Ergebnis, Beleg.

### A. Durchklicken ohne Denkarbeit (wichtigste Kategorie)

Baue einen **blinden Bot** (Playwright, über `window.wichtler`): Er benutzt nie den Hinweis (Klick auf
Wichtler/Fips), versteht nichts und probiert systematisch an jedem Ort:

- jede Klickfläche benutzen,
- jeden Gegenstand auf jede Klickfläche, **auch auf Ausgänge/Türen**, auf Wichtler und auf Fips,
- jeden Gegenstand mit jedem kombinieren,
- jede Antwort in jeder Auswahl (reihum),
- in Ansichten/Overlays (z. B. Sternenkarte) ein Klickraster,
- dann den nächsten Ausgang.

Er zählt pro Rätsel die blinden Versuche seit dem letzten Fortschritt und die Zahl der Möglichkeiten in
dem Moment. Damit er nicht Stunden braucht, darf er schneller laufen (z. B. `g.laufe` mit höherem Tempo
überschreiben), das muss im Bericht stehen. Wichtig: Zustandsschlüssel aus Ort, Inventar, Flags und
gelösten Rätseln, damit er nach jedem Fortschritt neu probiert.

Ein Rätsel gilt als **durchklickbar**, wenn mindestens eins zutrifft:

- Der Bot löst es in sehr wenigen Versuchen (Richtwert ≤ 5, oder unter 15 % der Möglichkeiten),
  obwohl der Spieler dafür eine Idee haben müsste (Aufwand „mittel“/„schwer“ in der JSON).
- Eine Antwortauswahl lässt sich einfach reihum durchprobieren: falsche Antworten kosten nichts, die
  Auswahl kommt sofort wieder.
- Ein Zeitfenster (Uhrschlag, Spieluhr, Teig, Kakao …) trifft man durch Dauerklicken, ohne das Muster
  erkannt zu haben.
- Ein Kopfrätsel (Sternenkarte) lässt sich durch Abklicken aller Felder oder durch Raten lösen.
- Die Lösung ist die einzige Klickfläche mit Reaktion am Ort, oder der Gegenstand ist der einzige im
  Inventar, der überhaupt passt.
- Die gewollte Einsicht (Hinweis aus einem Gespräch, Ansehen, einem anderen Ort) wird nie gebraucht: Man
  kommt an die Lösung, **ohne** die Information je gesehen zu haben.

Prüfe außerdem den Hinweis-Knopf: Kann man durch schnelles Klicken auf Wichtler/Fips sofort die
Komplettlösung abrufen? Wenn ja, als Fund melden (Abhilfe z. B. eine kurze Pause zwischen den Stufen).
Hinweise selbst nicht entfernen, sie sind gewollt.

### B. Timing, Lag und Uhr

- Die Uhr läuft über `zustand.spielzeit`, `dt` ist auf 0,1 s begrenzt, bei verstecktem Tab läuft nichts.
  Teste: CPU-Drosselung (CDP `Emulation.setCPUThrottlingRate` 4x bis 20x), Tab verstecken/zeigen
  (`document.hidden`), lange Pausen im Event-Loop. Werden Zeitfenster dadurch länger, kürzer oder
  übersprungen? Kann man ein Fenster künstlich offen halten?
- Timer mit Bedingungen wie `!g.beschaeftigt && !g.blase` (z. B. Teigstempel in Kapitel 1, Timer in
  Kapitel 3/4): Kann man den Ablauf verhindern, indem man das Spiel ständig beschäftigt hält
  (dauernd reden, ansehen, Auswahl offen lassen, Overlay offen lassen)?
- Uhrschlag genau während eines Gesprächs, eines Ortswechsels, einer Auswahl: Geht ein Fenster verloren
  oder bleibt eins hängen?

### C. Eingabe-Tricks und Wettlauf

- Klick, Doppelklick, Rechtsklick, langes Drücken (Touch) in schneller Folge, auch auf zwei Ziele.
- Während Wichtler zu einer Fläche **läuft**, ist `beschaeftigt` noch 0: Klick auf Inventar, andere
  Fläche, Ausgang. Kommen zwei Aktionen gleichzeitig durch?
- Doppelklick auf Ausgang überspringt das Laufen: an Bedingungen (`darf`) vorbei? während eine Animation
  läuft (z. B. Maus läuft durch die Tür)?
- Klick/Leertaste während `sagAlle`, während Animationen, während der Blende in `geheZu`.
- Escape während Overlay oder Auswahl, `M`-Taste, Fenstergröße ändern mitten im Klick.
- Gegenstand ausgewählt lassen und den Ort wechseln, Gegenstand auf sich selbst, auf Themen, Themen auf
  Gegenstände.
- Gleiche Aktion zweimal schnell hintereinander: doppelte Belohnung, Gegenstand doppelt, Rätsel doppelt?

### D. Speichern, Laden, Neuladen

- Seite neu laden **mitten in** jeder längeren Aktion (zwischen `nimm` und `gib`, zwischen `loese` und dem
  Rest, während Animationen). Danach: Gegenstand verdoppelt, verloren, Rätsel gelöst ohne Belohnung,
  Sackgasse?
- Zustand, der nur in Modul-Variablen liegt (z. B. `mausLauf`, `kletter`, `imSchlitten`) und nicht im
  Spielstand: was passiert nach dem Neuladen?
- Nach dem Laden ein Zeitfenster neu starten oder einen Timer zurücksetzen (Save-Scumming).
- Titel-Knöpfe: „Weiterspielen“/„Neues Spiel“/„Weiter: Kapitel N“ doppelt klicken, Kapitelende neu laden.
- Zwei Tabs mit demselben Spielstand.

### E. Abkürzungen und Reihenfolge

- Rätsel in einer anderen Reihenfolge als in der JSON lösen: Kommt man an Gegenstände, bevor man sie
  verstehen kann? Kann man Schritte ganz überspringen?
- Ausgänge und Orte erreichen, bevor sie freigeschaltet sind (Ausgang mit Gegenstand, Doppelklick,
  Laufbereich-Ränder, Ortswechsel während einer Sperre).
- Kapitelübergänge: Was nimmt man mit, was darf nicht mit? Kann ein Kapitel ohne die Gegenstände aus dem
  vorigen enden?
- Sackgassen: Kann man einen Gegenstand verbrauchen, der später fehlt? Läuft ein Timer ab und das
  Rätsel ist nicht mehr lösbar?

### F. Leicht zugängliche Schummelwege

- URL-Schalter: `?kapitel=4` springt für jeden Spieler ans Ende, `?uhr=1` macht Zeitfenster trivial,
  `?debug` zeigt alle Klickflächen. Für normale Spieler zumachen, für Tests erhalten (Grundregel 5).
- `localStorage` und `window.wichtler` per Entwicklerkonsole sind bei einem Browser-Einzelspieler-Spiel
  nicht ganz zu verhindern. Melde sie, aber investiere nur in Abwehr, die nichts kaputt macht (z. B.
  Plausibilitätsprüfung beim Laden: gelöste Rätsel passen zu Flags und Inventar, Kapitel existiert,
  Ort existiert; bei Unsinn sauber neu starten statt abstürzen).

### G. Klassische Bugs nebenbei

Konsolenfehler, hängende Zustände (`beschaeftigt` bleibt > 0), unsichtbare oder zu kleine Klickflächen,
Texte, die einer Lage widersprechen, Gegenstände ohne `ansehen`, Figuren an falschen Orten.

## Phase 2: Bewerten

Sortiere jeden Fund:

| Stufe | Bedeutung |
| --- | --- |
| **kritisch** | Rätsel oder Kapitel übersprungen, Sackgasse, Absturz, Spielstand kaputt |
| **hoch** | Rätsel ohne Denkarbeit lösbar (Kategorie A), Zeitfenster trickbar |
| **mittel** | Abkürzung, die Teile spart; Lag/Reload verschafft Vorteil |
| **niedrig** | Schönheitsfehler, Schummeln nur über Entwicklerkonsole |

## Phase 3: Reparieren

Wenn `nur-bericht` gesetzt ist: diese Phase überspringen und für jeden Fund einen konkreten Vorschlag
schreiben.

Sonst jeden Fund ab „mittel“ reparieren, „niedrig“ wenn es billig und risikolos ist. Bewährte Mittel:

- **Durchklicken:** Die Lösung an die Einsicht koppeln: Sie wirkt erst, wenn der Spieler die nötige
  Information gesehen hat (Flag beim Gespräch, Ansehen, Thema im Inventar). Vorher gibt der Versuch eine
  Reaktion, die auf die fehlende Information zeigt („Warum sollte ich das tun? Ich weiß ja gar nicht …“),
  damit es fair bleibt. Plausible Ablenker ergänzen, die eine eigene, hilfreiche Reaktion haben.
- **Antwortauswahl:** Falsche Antworten haben eine Folge (Gespräch endet, Figur ist kurz beleidigt, man
  muss erst etwas anderes tun) oder die richtige Antwort erscheint erst, wenn man die Information hat.
  Reihenfolge der Antworten nicht immer gleich, wenn das das Raten erleichtert.
- **Zeitfenster:** Klick außerhalb des Fensters hat eine Folge (erwischt werden, kurze Sperre bis zum
  nächsten Schlag), sodass Dauerklicken nicht hilft, Muster erkennen aber schon. Fenster nach Spielzeit,
  nicht nach echter Zeit, und robust gegen Lag und versteckten Tab.
- **Timer:** Ablauf hängt nicht davon ab, dass das Spiel gerade frei ist; Warnung und Ablauf werden
  höchstens verschoben, nie verhindert.
- **Wettläufe:** Eine Aktion sperrt Eingaben ab dem Klick, nicht erst nach dem Laufen; doppelte
  Ausführung abfangen; Ortswechsel nur aus ruhigem Zustand.
- **Neuladen:** Zustand atomar ändern (erst alles setzen, dann speichern), Modul-Zustand aus dem
  Spielstand ableiten oder beim Laden zurücksetzen, `fortsetzen` repariert halbe Zustände.
- **Kopfrätsel:** Falscher Versuch setzt zurück oder kostet etwas, sodass Raten teurer ist als Denken;
  danach `python3 tools/sternenkarte.py` (genau eine Lösung).

Halte dich an den Stil des Codes (deutsche Namen und Kommentare, keine Build-Schritte, keine neuen
Abhängigkeiten). Neue Texte in Wichtlers Ton, und die Dialoge in `design/dialoge-kapitel-*.md` sowie die
Rätselketten in `design/kapitel-*.json` passend nachziehen. Wenn eine Reparatur die gewollte Lösung
ändert, auch `tools/durchlauf-kapitel-*.js` anpassen (und damit `tools/durchlauf-komplett.js`, das die
Schritte von dort übernimmt).

Wenn eine Reparatur eine echte Design-Entscheidung ist (Rätsel umbauen, Hinweise einschränken,
Test-Schalter abschalten), frag vorher kurz nach, statt zu raten.

## Phase 4: Gegenprobe

Für jeden reparierten Fund:

1. Den Beleg-Angriff aus Phase 1 erneut ausführen: Er muss jetzt scheitern.
2. Den blinden Bot erneut laufen lassen: Die Versuchszahl für das Rätsel muss deutlich steigen.
3. Neue Angriffe gegen die Reparatur selbst probieren (wer eine Sperre einbaut, versucht sie zu umgehen).

Dann alles, was es gibt, grün bekommen:

```bash
node tools/durchlauf-kapitel-1.js /tmp/fehlersucher
```

(entsprechend `-2` bis `-4`, dann `tools/durchlauf-komplett.js`)

```bash
python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-1.json design/kapitel-2.json design/kapitel-3.json design/kapitel-4.json
```

```bash
python3 tools/sternenkarte.py
```

Keine neuen Konsolenfehler. Bilder der Durchläufe nicht ins Repo (siehe `.gitignore`).

## Phase 5: Bericht und Abschluss

Schreib den Bericht nach `design/fehlersuche.md` (bei weiteren Läufen oben einen neuen Abschnitt mit
Datum anfügen):

- Umfang: welche Kapitel, welche Kategorien, Bot-Einstellungen (Tempo, Versuchsgrenze)
- Tabelle der Funde: Stufe, Kapitel/Ort/Rätsel, Trick in einem Satz, Status (behoben / offen / Verdacht)
- Bot-Ergebnis pro Rätsel vorher und nachher (Versuche / Möglichkeiten)
- was bewusst offen bleibt und warum (z. B. Entwicklerkonsole)
- Ergebnis der Gegenprobe und aller Prüfwerkzeuge

Dann auf dem aktuellen Arbeitszweig committen (eine Nachricht auf Deutsch, was zugemacht wurde) und
pushen. Dem Nutzer am Ende kurz sagen: wie viele Funde, welche kritischen, was behoben, was offen ist.
