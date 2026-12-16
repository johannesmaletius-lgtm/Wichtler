# Fehlersuche

Berichte des Fehlersuchers: Das Spiel wird gezielt angegriffen (Bugs, Lags, Abkürzungen,
Durchklicken), jede gefundene Lücke wird zugemacht und mit einer Gegenprobe geprüft. Neue Läufe kommen
oben dazu.

## 16. Dezember 2026: Spielmotor (alle Kapitel)

### Funde

Gefunden beim Lesen des Motors (`src/engine/spiel.js`, `src/main.js`), danach im Browser nachgestellt.

| Nr. | Schwere | Wo | Fund | Stand |
| --- | --- | --- | --- | --- |
| 1 | mittel | Touch | Finger halten und dabei wischen löste nach 0,45 s trotzdem „Ansehen“ aus. Brach das System die Berührung ab, lief der Zeitgeber weiter und öffnete ebenfalls „Ansehen“. | behoben |
| 2 | mittel | versteckter Tab | Die Spielzeit stand still, Sprechblasen (`performance.now`) und Warteschritte (`setTimeout`) liefen weiter. Wer mitten in einer Zwischenszene den Tab wechselte, verpasste Texte, Szene und Spielzeit liefen auseinander. | behoben |
| 3 | hoch | Neuladen | Das Spiel speicherte alle 5 s, auch mitten in einer Szene. Jede Szene, die mehrere Dinge nacheinander ändert, konnte nach dem Neuladen halb fertig dastehen. Häufigste Fehlerart der bisherigen Läufe, bisher pro Kapitel mit `fortsetzen` geflickt. | behoben (für alle Szenen) |
| 4 | niedrig | zwei Tabs | Zwei Tabs überschrieben sich gegenseitig den Spielstand (früher „offen (bewusst)“). | behoben |
| 5 | niedrig | Titel | Der Titel las den Spielstand in jedem Bild aus `localStorage` (etwa 60-mal pro Sekunde). | behoben |
| 6 | niedrig | Titel | „Continue“ erschien auch bei kaputtem Spielstand und startete dann ohne Hinweis neu. Das durchgespielte Spiel ist im Lauf „Kapitelübergänge“ schon behoben, beides ist jetzt zusammengeführt. | behoben |
| 7 | niedrig | Inventarleiste | Ab 18 Gegenständen lagen Felder außerhalb des Bildes. | behoben |
| 8 | niedrig | Tastatur | Escape legte den gewählten Gegenstand auch bei offener Auswahl weg. | behoben |
| 9 | niedrig | Touch | Ohne Tastatur ließ sich der Ton nicht abschalten (nur Taste M). | behoben |

### Was geändert wurde

- **Spieluhr (2):** `spiel.js` hat eine eigene Uhr, die nur läuft, wenn das Spiel läuft. `warte()` (exportiert,
  auch von den Kapiteln benutzt), Sprechblasen und Hinweise zählen diese Uhr. Ist der Tab versteckt,
  steht alles zusammen still. Auf Titel- und Endbildschirm läuft sie weiter (`ticke`), damit ein noch
  wartender Ablauf zu Ende kommt.
- **Speichern nur zwischen Szenen (3):** `speichern()` tut nichts, solange eine Aktion läuft. Vor jeder
  Szene speichert `aktion()` den ruhigen Stand, nach der Szene den neuen. Wer mittendrin neu lädt, steht
  wieder vor der Szene und kann sie noch einmal auslösen. Ausnahme: `ende()` speichert sofort. Die
  `fortsetzen`-Reparaturen der Kapitel bleiben als Netz für ältere Spielstände.
- **Zwei Tabs (4):** Speichert ein anderer Tab, hört dieser auf zu speichern und lädt neu. Der Titel zeigt den
  neuesten Stand und „The game was continued in another tab.“ Zusätzlich wird beim Verstecken und
  Verlassen der Seite gespeichert (nur der ruhige Stand).
- **Touch (1):** Wandert der Finger mehr als 12 Pixel, ist es ein Wischen (weder Ansehen noch Klick).
  `pointercancel` bricht ab. Ein zweiter Finger ersetzt den ersten.
- **Titel (5, 6):** Der gelesene Spielstand wird zwischengespeichert, bis gespeichert oder gelöscht wird.
  „Continue“ nur bei einem Stand, mit dem es wirklich weitergeht.
- **Inventar (7):** Passen die Felder nicht mehr nebeneinander, rücken sie zusammen (überlappen).
- **Escape (8):** wirkt nicht, solange eine Auswahl offen ist.
- **Ton (9):** Lautsprecher rechts in der Leiste, per Klick oder Tippen. Durchgestrichen, wenn der Ton aus ist.

### Gegenprobe

| Prüfung | Ergebnis |
| --- | --- |
| Touch: wischen, Berührung abbrechen, lange halten mit leichtem Zittern | nichts / nichts / Ansehen |
| Tab 12 s versteckt mitten im Intro | Blase und `warte()` stehen, laufen danach weiter |
| `speichern()` mitten im Intro | Stand bleibt der vor dem Intro, danach gespeichert |
| Zweiter Tab macht weiter | erster Tab geht auf den Titel mit Hinweis |
| Titel eine Sekunde lang | 0 Lesungen aus `localStorage` |
| Kaputter Spielstand | kein „Continue“ |
| 21 Gegenstände | alle im Bild, erstes und letztes Feld treffen |

Die Neulade-Angriffe in `tools/angriffe-kapitel-1.js` und `tools/angriffe-kapitel-3.js` prüfen jetzt: Nach dem
Neuladen ist die Szene ganz durch, oder sie lässt sich noch einmal auslösen und läuft zu Ende.

- `node tools/angriffe-kapitel-1.js`: alle zehn Prüfungen ok (Maus, Fips, Büro: Szene jeweils noch einmal ausgelöst)
- `node tools/angriffe-kapitel-3.js`: alle 15 Angriffe abgewehrt
- `node tools/durchlauf-komplett.js`: alle vier Kapitel, je 13 von 13 Rätseln, keine Konsolenfehler

## 15. Dezember 2026: Kapitelübergänge und Zeitfenster

### Umfang

`durchlauf-komplett.js` einmal am Stück (Kapitel 1 bis 4 mit Klick auf „Next: Chapter N“), dabei
jeden Spielstand mitgeschnitten. Mit diesen Ständen dann pro Kapitel: Neuladen mitten in der
Schlussszene, Neuladen auf dem Endbildschirm, Doppelklick auf „Next“. Außerdem die Zeitfenster
mit normaler Sprechdauer (ohne `?schnell`) und normalem Laufen (Einzelklick auf Ausgänge, kein
Doppelklick), einmal „geduldig“ (jede Sprechblase läuft aus) und einmal „zügig“ (Blasen nach 40 %
weggeklickt).

### Funde

| Prüfung | Ergebnis |
| --- | --- |
| Durchlauf Kapitel 1–4 am Stück | 13 von 13 Rätseln je Kapitel, keine Konsolenfehler |
| Neuladen in der Schlussszene (Kapitel 1–4) | Szene läuft weiter, Kapitelende erreicht |
| Neuladen auf dem Endbildschirm (Kapitel 1–3) | Titel zeigt das nächste Kapitel, „Continue“ startet es mit Intro, Spielzeit 0 |
| **Neuladen nach dem Ende von Kapitel 4** | **Titel zeigt „Chapter 4: The Star Path“ und „Continue“; der Knopf startet still ein neues Spiel in Kapitel 1** |
| Doppelklick auf „Next: Chapter 2“ | Kapitel 2 startet einmal, kein Fehler |
| Inventar am Kapitelende gegen Startinventar des nächsten Kapitels | passt (Wunschbuch geht in Kapitel 2 an Santa und kommt in Kapitel 3 zurück, Wärmflasche ist in Kapitel 4 gefroren, beides erzählt) |

Zeitfenster, übrige Sekunden bei jedem Schritt:

| Zeitfenster | geduldig | zügig |
| --- | --- | --- |
| Teigstempel (80 s): Abdruck → Durchgang → Backstube → Ofen | 77 → 70 → geschafft | 77 → 70 → geschafft |
| Tee (30 s): Kessel → Hof → Schmiede → Amboss | 24 → 18 → 13 → geschafft | 27 → 21 → 16 → geschafft |
| Kakao (30 s): Topf → Eisinsel → Santa | 24 → 20 → geschafft | 27 → 23 → geschafft |
| Eislinse (75 s): einsetzen → Fernrohr → Fips mit Laterne → Fernrohr | 67 → 57 → 50 → 39, Himmel offen | 72 → 67 → 64 → 60, Himmel offen |

Alle Fenster sind ohne Geschicklichkeit schaffbar. Am knappsten ist der Tee: Wer geduldig liest und
nicht doppelklickt, kommt mit gut 10 Sekunden Rest an, die Warnung „barely steaming“ kommt genau beim
Betreten der Schmiede.

### Reparatur

`gespeichertesKapitel()` gibt für ein durchgespieltes Spiel `null` zurück, und `hatSpielstand()` hängt
daran. Der Titel zeigt danach „Chapter 1: The Workshop“ mit „Start game“ statt eines „Continue“, das
nichts fortsetzt. Nebenbei zählen auch kaputte Spielstände nicht mehr als Spielstand (vorher
„Continue“, das dann ein neues Spiel begann).

Die Zeiten pro Rätsel (`zustand.geloest`) und die Kapitelzeit gingen beim Wechsel ins nächste Kapitel
verloren, weil `neu()` den Zustand ersetzt. Jetzt legt `ende()` sie zusätzlich in einem eigenen
Eintrag ab (`wichtler-zeiten-1`), den weder „Next“ noch „New game“ löscht. Auslesen:
`console.table(wichtler.zeiten())`, siehe `spielzeit.md`, „Messen“. `durchlauf-komplett.js` prüft nach
jedem Kapitel, dass die Zeiten aller bisherigen Kapitel noch da sind.

### Bewusst offen

- Endbildschirm: Kapitel 1–3 schreiben „Time played“, Kapitel 4 „Chapter four played“. Bei unter
  90 Sekunden stünde „1 minutes“ oder „0 minutes“ (kommt bei echten Spielern nicht vor).
- Das Zeitfenster der Spieluhr in Kapitel 3 (60 s, steht still, solange geredet wird) wurde in diesem
  Lauf nicht mit normaler Sprechdauer gemessen.

### Gegenprobe

- Übergangsprüfung nach der Reparatur: alle neun Prüfungen ok
- `node tools/durchlauf-komplett.js`: 4 × 13 Rätsel, Rätselzeiten aller Kapitel nach jedem Kapitelwechsel vorhanden, keine Konsolenfehler
- `node tools/angriffe-kapitel-1.js`: alle Prüfungen ok, keine Konsolenfehler

## 15. Dezember 2026: Kapitel 3 „Polka und die Nacht“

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

- **Wettläufe (1–3, Motor):** behoben durch die Motor-Reparatur aus der Fehlersuche zu Kapitel 1
  (`halt` und `hinUndFrei`, siehe unten), nicht durch eine eigene Lösung: Ein Klick, der sofort etwas
  auslöst, hält Wichtler an; nach dem Laufen entfällt die Aktion, wenn ein anderer Ablauf (Uhrschlag,
  Warnung, Timer) dazwischengekommen ist. Die Angriffe 1–3 in `tools/angriffe-kapitel-3.js` laufen auf
  diesem Stand grün. Aus Kapitel 3 kommt nur `klickZeit` dazu (für das Pendel-Glöckchen zählt der
  Moment des Klicks).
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

## 15. Dezember 2026: Kapitel 2 (Wunschbuch und Kufe)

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

Es gilt die Engine-Fassung aus Kapitel 1 und Kapitel 4 (siehe unten). Die Prüfung auf einen
unterwegs verwandelten Gegenstand (heißer Tee kalt) steckt dort schon in `aktion`. Aus Kapitel 2
kommen nur dazu:

- `?schnell` wird in `kapitel2.js` und `kapitel3.js` über `OPT` gelesen, nicht mehr selbst aus der URL.
- Der Tee-Timer prüft mit `g.frei()`, ob er die Meldung jetzt bringen darf.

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

- **Motor (`src/engine/spiel.js`):** Der Lauf für Kapitel 1 lief zur selben Zeit und hat am Motor
  ähnliche Lücken zugemacht (`halt()`, `hinUndFrei`, `TESTBETRIEB`, Prüfung des Spielstands beim Laden).
  Beim Zusammenführen blieb dessen Fassung die Grundlage; aus diesem Lauf kamen dazu:
  - `aktion` reiht Aktionen hintereinander (`this.kette`) statt sie gleichzeitig laufen zu lassen.
    `sag` beendet eine noch offene Blase, statt sie zu überschreiben (Sicherheitsnetz, in beiden Läufen).
  - `geheZu` bricht einen angefangenen Weg ab (`halt()`), damit ein Klick vom alten Ort nicht am neuen
    ausgeführt wird.
  - Gegenstand mit Fläche, mit Figur, Kombinieren und Ansehen prüfen beim Ausführen, ob man den
    Gegenstand noch hat.
  - URL-Schalter wirken nur lokal (`TESTBETRIEB` aus dem Kapitel-1-Lauf). Kapitel 2 und 3 lesen
    `?schnell` jetzt über `OPT.schnell`, damit der Schalter auch dort nur lokal wirkt.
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
- **Hinweise:** bleiben vollständig, nur mit 20 s Pause zwischen den Stufen. Die Pause gibt es in
  Kapitel 1 und 4; Kapitel 2 und 3 haben eigene `tipp`-Funktionen noch ohne Pause.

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
