# Fehlersuche

Berichte des Fehlersuchers: Das Spiel wird gezielt angegriffen (Bugs, Lags, Abkürzungen,
Durchklicken), jede gefundene Lücke wird zugemacht und mit einer Gegenprobe geprüft. Neue Läufe kommen
oben dazu.

## 15. Dezember 2026: Kapitel 1

### Umfang

- **Kapitel:** nur Kapitel 1 (Sockenkammer, Vorzimmer, Werkstatt, Backstube, Lagerkeller, Büro). Die
  Änderungen an der Engine (`src/engine/spiel.js`) gelten für alle Kapitel. Geprüft wurde
  zusätzlich nur der Durchlauf von Kapitel 2 (grün). Kapitel 3 und 4 und der Komplettdurchlauf liefen
  nicht, weil die Sitzung auf Kapitel 1 beschränkt war.
- **Kategorien:** A Durchklicken, B Timing/Lag/Uhr, C Eingabe-Wettläufe, D Speichern/Laden/Neuladen,
  E Abkürzungen und Reihenfolge, F Schummelwege, G klassische Bugs.
- **Blinder Bot:** benutzt nie den Hinweis, probiert an jedem Ort jede Fläche, jeden Gegenstand auf
  jede Fläche (auch Ausgänge), auf Wichtler und Fips, jedes Gegenstandspaar und jede Antwort reihum.
  Danach geht er zum nächsten Ausgang. Ist überall alles probiert, fängt er von vorn an
  (Dauerklicken). Zustandsschlüssel: Ort, Inventar, Flags (ohne Zähler wie `satz_*`), gelöste Rätsel.
  Einstellungen: `?schnell&uhr=90` (Uhr wie im echten Spiel), **Spiel viermal so schnell**
  (`update` viermal pro Bild), Grenze 6000 Versuche. Ansehen (Rechtsklick) benutzt der Bot nicht.
- Die Angriffsskripte lagen im Scratchpad. Als dauerhafter Regressionstest ist
  [`tools/angriffe-kapitel-1.js`](../tools/angriffe-kapitel-1.js) dazugekommen.

### Funde

| # | Stufe | Kapitel 1 / Ort / Rätsel | Trick in einem Satz | Status |
| --- | --- | --- | --- | --- |
| 1 | kritisch | überall (Engine) | Eine zweite Aktion, während Wichtler noch zu einer Fläche läuft (Doppelklick auf eine Tür, Rechtsklick, Klick auf Wichtler/Fips, Gegenstand ansehen), lässt zwei Abläufe gleichzeitig reden. Die erste Sprechblase wird überschrieben, ihr Ablauf wartet für immer, und das Spiel nimmt keine Klicks mehr an. Schon ein **Doppelklick auf die gesperrte Tür zum Vorzimmer** reicht. | behoben |
| 2 | kritisch | Sockenkammer / `socken_weg` | Neu laden, während Knorz kreischt: Die Blechmaus ist schon weg, das Rätsel aber nicht gelöst, und die Spieluhr ist leer. Sackgasse. | behoben |
| 3 | kritisch | Sockenkammer / `fips` | Neu laden, während Fips aus der Rolle kommt: Fips ist dabei, aber nicht im Inventar, und die Rolle ist verschwunden. Die Spieluhr lässt sich nicht mehr leeren. Sackgasse. | behoben |
| 4 | kritisch | Büro / Schluss | Neu laden während der Schlussszene: Wichtler steht im Büro ohne Ausgang, und das Kapitel endet nie. | behoben |
| 5 | hoch | Vorzimmer / `formular` | Dauerklicken auf die Schublade bringt den Kellerschlüssel nach etwa 50 s, ohne dass man das Uhrmuster kennt (falsche Versuche kosten nichts). | behoben |
| 6 | hoch | Vorzimmer / `abdruck` | Wie 5, mit Teig auf Knorz' Stempel. | behoben |
| 7 | hoch | Hinweis-Knopf | Zweimal schnell auf Wichtler oder Fips klicken gibt sofort Stufe 2, also fast die Lösung. | behoben |
| 8 | mittel | URL-Schalter | Auf der veröffentlichten Seite wirken `?kapitel=4` (Sprung ans Ende), `?uhr=1` (Knorz ist in 15 von 40 Stichproben weg) und `?debug` (alle Klickflächen sichtbar). | behoben |
| 9 | mittel | Laden (Engine) | Ein kaputter Spielstand (unbekanntes Kapitel, unbekannter Gegenstand, fehlende Felder, kein JSON) bringt die Zeichenschleife zum Absturz: schwarzer Bildschirm. Entsteht nur durch Handarbeit in der Konsole oder durch einen alten oder halb geschriebenen Stand. | behoben |
| 10 | niedrig | Backstube / `backen` | Neu laden, während Marzipa sich bedankt: Teigreste und Lebkuchen fehlen (in Kapitel 1 nicht gebraucht, Kapitel 2 startet mit fester Liste). | behoben |
| 11 | niedrig | Vorzimmer / Schublade | Neu laden während des Griffs in die Schublade: Die Schublade bleibt offen gezeichnet. | behoben |
| 12 | niedrig | Intro | Neu laden während des Intros: Das Thema „Hilferuf“ fehlt. | behoben |
| 13 | niedrig | Backstube / Teig-Timer | Der Ablauf des Teigstempels wartete, bis das Spiel frei ist, und ließ sich mit Dauerreden aufschieben (ohne Vorteil, weil man zum Ofen laufen muss). Die Warnung startete als Aktion auch, während Wichtler unterwegs war, und löste so Fund 1 aus. | behoben |
| 14 | niedrig | Entwicklerkonsole | `window.wichtler` und `localStorage` erlauben jeden Zustand. | offen (bewusst) |
| 15 | niedrig | zwei Tabs | Zwei Tabs mit demselben Spielstand: Wer zuletzt speichert, gewinnt. Das bringt keinen Vorteil, kann aber Fortschritt kosten. | offen |
| V1 | Verdacht | Sockenkammer / `fips`, `kurbel`; Backstube / `zimt` | Der Bot findet diese Lösungen schnell (siehe Tabelle unten). Das sind Einstiegsrätsel mit sehr kleinem Inventar. Der Hinweis steht jeweils vorher im Spiel (die Rolle kichert, „da braucht es kleinere Finger“, die Zuckerstange ist „zum Angeln genau richtig“). Die Zahl hängt stark davon ab, in welcher Reihenfolge der Bot probiert. | offen (bewusst) |

**Keine Funde** in diesen Bereichen:

- **B Lag und Uhr:** Bei 10-facher CPU-Drosselung ist Knorz' Fenster weiter 9,7 s Spielzeit lang, und
  bei verstecktem Tab steht die Spielzeit. Ein Uhrschlag während eines Gesprächs oder Ortswechsels
  verschiebt nichts, weil alles nach Spielzeit läuft.
- **E Abkürzungen:** Die Tür zum Vorzimmer bleibt vor der Maus gesperrt, auch per Doppelklick (`darf`).
  Ins Büro kommt man nur mit Passierschein. Die Bart-Antwort erscheint nur mit dem Thema „Knorz' Bart“,
  „Zimt!“ nur nach dem Blick ins Gewürzregal. Gegenstände, die verbraucht werden, lassen sich
  nachholen (neuer Teig aus der Schüssel).
- **Antwortauswahl:** Bei Marzipa (`rezept`) und Knorz (`passierschein`) kosten falsche Antworten nichts.
  Die richtige Antwort steht aber erst zur Auswahl, wenn man die nötige Information hat. Reihum raten
  hilft deshalb nicht (der Bot brauchte für `rezept` die meisten Versuche überhaupt).
- **Titel-Knöpfe doppelt:** Der zweite Klick landet im Spiel und überspringt höchstens eine Zeile.

### Reparaturen

- **Wettläufe (1, 13):** Eine sofortige Aktion (Ansehen, Hinweis, Kombinieren, Doppelklick auf einen
  Ausgang) bricht einen angefangenen Weg ab (`halt`). Nach dem Laufen startet die Aktion nur, wenn
  inzwischen nichts anderes läuft (`hinUndFrei`). `sag` beendet eine noch stehende Blase, statt sie zu
  verwaisen. Die Geschichte stößt Warnungen nur an, wenn das Spiel wirklich frei ist (`frei()`, das
  zählt auch „Wichtler ist unterwegs“ mit).
- **Neuladen (2, 3, 4, 10, 11, 12):** Zustand zuerst, Gespräch danach: Maus, Fips, Ofen. Neu in
  Kapitel 1 ist `fortsetzen`. Es repariert halbe Zustände, auch aus Spielständen von vor der Reparatur
  (Fips, Thema Maus, Blechmaus, Teigreste/Lebkuchen, Hilferuf, Schublade), und startet eine
  unterbrochene Schlussszene im Büro neu.
- **Zeitfenster (5, 6): Knorz wird wachsam.** Wer an Schublade oder Stempel erwischt wird, hört von
  Knorz: „Dich behalte ich im Auge. Auch nachher beim Stempeln.“ Lag das im letzten Drittel vor dem
  Uhrschlag (35 % des Zyklus, bei 90 s also gut 30 s), stempelt Knorz diesmal mit dem Blick über die
  Schulter. Das sieht man, und der Hinweistext sagt es auch. Schublade und Stempel bleiben dann bis
  zum nächsten Schlag zu. Ob Knorz wachsam ist, wird beim Uhrschlag festgelegt und gespeichert.
  Neuladen oder weiteres Erwischtwerden ändert daran nichts. Wer das Muster erkannt hat und vor dem
  Tisch wartet, verliert nichts. Die Hinweise zu `formular` und `abdruck` sagen das in Stufe 2.
- **Hinweis-Knopf (7):** Stufe 2 gibt es frühestens 20 s Spielzeit nach Stufe 1. Davor sagt Fips
  „Lass uns erst selbst überlegen.“ und wiederholt Stufe 1.
- **URL-Schalter (8):** `?debug`, `?schnell`, `?uhr=` und `?kapitel=` wirken nur noch auf `localhost`,
  `127.0.0.1` oder als Datei geöffnet (`TESTBETRIEB` in `src/engine/spiel.js`). `?uhr` ist mindestens 5.
  Die Durchlauf-Tests laufen unverändert.
- **Spielstand (9):** `gelesenerStand()` prüft beim Laden Kapitel, Ort, Inventar, Flags, gelöste Rätsel
  und Position. Unbekannte Gegenstände fliegen raus. Bei Unsinn beginnt ein neues Spiel statt eines
  Absturzes.

### Bot-Ergebnis pro Rätsel

Versuche seit dem letzten Fortschritt / Zahl der Möglichkeiten am Ort in diesem Moment. Der Bot nimmt
Aktionen in fester Reihenfolge, die Zahlen sind deshalb Richtwerte.

| Rätsel | Aufwand | vorher | nachher |
| --- | --- | --- | --- |
| `fips` | mittel | 6 / 36 | 6 / 36 (V1) |
| `kurbel` | mittel | 4 / 61 | 4 / 61 (V1) |
| `zuckerstange` | leicht | 13 / 75 | 13 / 75 |
| `socken_weg` | schwer | 120 / 75 | 120 / 75 |
| `formular` (Schublade) | mittel | **83 / 121** | **nicht gelöst** (nach rund 45 min abgebrochen) |
| `laterne` | mittel | 363 / 67 | nicht erreicht |
| `bart` | mittel | 465 / 143 | nicht erreicht |
| `rezept` | mittel | 2685 / 163 | nicht erreicht |
| `zimt` | mittel | 20 / 184 (V1) | nicht erreicht |
| `teig` | leicht | 15 / 184 | nicht erreicht |
| `abdruck`, `backen`, `passierschein` | schwer/mittel | in rund 75 min nicht gelöst | nicht erreicht |

Vorher kam der blinde Bot nach 83 Versuchen an den Kellerschlüssel, ohne das Uhrmuster zu kennen
(in einem gezielten Dauerklick-Test nach 184 Klicks, 51 s Echtzeit). Nachher scheitert er dort
dauerhaft, weil er Knorz bei jedem Durchgang kurz vor dem Schlag reizt. Die Rätsel dahinter erreicht
er deshalb nicht mehr. Die Zahlen nach `formular` lassen sich nicht vergleichen. Die Antwortauswahl
bei Marzipa hielt schon vorher am längsten stand.

### Gegenprobe

Jeder Beleg-Angriff wurde nach der Reparatur noch einmal ausgeführt:

| Angriff | vorher | nachher |
| --- | --- | --- |
| Doppelklick auf die gesperrte Tür | Spiel hängt (`beschaeftigt` = 1) | frei nach 4 s |
| Ansehen / Hinweis / Gegenstand ansehen während des Laufens | Spiel hängt | frei, der Weg wird abgebrochen |
| Neuladen während Maus, Fips, Büro | Sackgasse | Zustand vollständig, Büroszene endet mit Kapitelende |
| Neuladen während Marzipas Dank | Teigreste und Lebkuchen fehlen | vorhanden |
| Dauerklicken auf die Schublade (Uhr 90 s) | Schlüssel nach 51 s | kein Schlüssel nach 6 Uhrschlägen (422 Klicks) |
| Langsames Dauerklicken alle 25 s Spielzeit | – | kein Schlüssel nach 10 Uhrschlägen |
| Am Tisch warten, nach dem Schlag klicken | klappt | klappt |
| Einmal früh im Zyklus erwischt, dann gewartet | – | klappt |
| Kurz vor dem Schlag erwischt, sofort neu geladen | – | weiter gesperrt (Knorz schielt über die Schulter) |
| Hinweis zweimal schnell | Stufe 2 sofort | Stufe 1 noch einmal mit „Lass uns erst selbst überlegen.“ |
| `?kapitel=4&uhr=1&debug` unter fremdem Hostnamen | wirkt | wird ignoriert (lokal weiter aktiv) |
| Kaputte Spielstände (5 Varianten) | Absturz der Zeichenschleife | neues Spiel, keine Fehler |

Gegen die Reparatur selbst wurde versucht, die Sperre zu umgehen: durch Neuladen, durch erneutes
Erwischtwerden während des Stempelns (das hob die Sperre in der ersten Fassung auf und ist jetzt zu,
weil die Entscheidung beim Uhrschlag gespeichert wird) und durch langsames Dauerklicken.

Prüfwerkzeuge:

- `node tools/durchlauf-kapitel-1.js`: 13 von 13 Rätseln, keine Konsolenfehler
- `node tools/angriffe-kapitel-1.js`: alle zehn Prüfungen ok
- `node tools/durchlauf-kapitel-2.js`: 13 von 13, keine Konsolenfehler
- `python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-1.json … kapitel-4.json`: Regeln erfüllt, Übergänge in Ordnung
- `python3 tools/sternenkarte.py`: OK (genau eine Lösung)
- **nicht gelaufen:** `durchlauf-kapitel-3.js`, `durchlauf-kapitel-4.js`, `durchlauf-komplett.js` (Sitzung nur für Kapitel 1)
