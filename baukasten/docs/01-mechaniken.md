# Mechaniken von Baphomets Fluch 1

Was die Engine kann und wie sie Rätsel trägt. Alles hier ist aus dem ScummVM-Nachbau
(`engines/sword1`, GPL) abgelesen; Dateinamen stehen jeweils dabei. Die Rohdaten liegen in
[`daten/`](../daten) und lassen sich mit [`werkzeuge/sword1_extrahieren.py`](../werkzeuge/sword1_extrahieren.py)
neu erzeugen.

## Das Wichtigste in einem Satz

Die Engine kennt nur vier Dinge: **Objekte mit Skripten**, **globale Zustände**, **Ereignisse
zwischen Objekten** und **zwei Menüs** (Inventar oben, Gesprächsthemen unten). Jedes Rätsel im
Spiel ist eine Kombination daraus. Es gibt kein eingebautes Zahlenschloss, keine Minispiel-Engine.

## 1. Bedienung: zwei Klicks, ein Gegenstand in der Hand

`mouse.cpp`, `menu.cpp`, `object.h`

- **Linksklick** auf ein Objekt: hingehen und benutzen bzw. ansprechen (`o_mouse_click`, `o_get_to_script`).
- **Rechtsklick**: ansehen.
- **Inventar** liegt als Leiste am oberen Bildrand. Wer einen Gegenstand anklickt, trägt ihn als
  Mauszeiger („luggage“, `fnSetMouseLuggage`, Zustand `OBJECT_HELD`).
- Ein getragener Gegenstand wird **auf ein Objekt in der Welt**, **auf eine Figur** oder **auf
  einen anderen Gegenstand** angewendet. Alle drei Fälle laufen über dasselbe Skript
  (`SCR_icon_combine_script` bei jedem der 52 Gegenstände in `staticres.cpp`).

**Folge fürs Rätseldesign:** Es gibt kein „Benutzen mit“-Verb-Menü wie bei Lucasarts. Die Frage ist
immer nur: *Welcher Gegenstand passt auf welches Ding?* Das hält die Bedienung einfach und
verschiebt die Schwierigkeit ganz in die Idee.

## 2. Gespräche: Themen sind Gegenstände

`menu.cpp` (`_subjectList`, `buildSubjects`), `logic.cpp` (`fnAddSubject`, `fnChooser`)

- Im Gespräch erscheint unten eine **Leiste mit Bildsymbolen**, eine pro Thema (115 Themen im
  ganzen Spiel, Liste in [`daten/bs1-gespraechsthemen.csv`](../daten/bs1-gespraechsthemen.csv)).
- Themen kommen **durch Ereignisse dazu** (`fnAddSubject`): Wer den Clown gesehen hat, kann nach dem
  Clown fragen. Wer die Ziege kennt, kann nach der Ziege fragen.
- Zusätzlich kann man **jeden Inventar-Gegenstand im Gespräch zeigen**. Er landet in derselben
  Leiste wie die Themen (`_subjectBar`, `OBJECT_HELD`).

**Folge:** Wissen ist ein Inventar. Ein Gesprächsthema funktioniert wie ein Schlüssel: Man muss es
erst „finden“, dann zur richtigen Person „tragen“.

## 3. Jede Figur reagiert auf fast alles

Abgeleitet aus den Zustandsnamen in `sworddefs.h`, Auswertung in
[`daten/bs1-figuren-reaktionen.csv`](../daten/bs1-figuren-reaktionen.csv)

Die globalen Zustände folgen dem Muster `FIGUR_THEMA_FLAG`, z. B. `CLERK_TISSUE_FLAG` (der
Hotelportier wurde nach dem Taschentuch gefragt) oder `LEARY_TOWEL_FLAG`. Gezählt:

| | Anzahl |
| --- | --- |
| Figuren mit eigenen Reaktions-Zuständen | 55 |
| Gespeicherte Reaktionen „Figur × Thema/Gegenstand“ | 559 |
| Spitzenreiter | Nico 55, Ultar (Taxifahrer, Syrien) 28, Leary (Wirt, Irland) 23, Moue (Polizist) 20 |

Die meisten dieser Reaktionen bringen das Spiel **nicht** weiter. Sie sind da, damit Ausprobieren
belohnt wird und das Spiel nie „Das geht nicht“ sagt. Gleichzeitig verstecken sie die eine
Reaktion, die wirklich weiterhilft, unter vielen normalen.

Typische „Wanderthemen“, die fast jede Figur kennt: `CLOWN`, `NOSE` (rote Nase), `TISSUE`
(Taschentuch), `PHOTO`, `TEMPLAR`, `BUZZER` (Scherz-Handsummer), `GEM`. Das sind die roten Fäden
der Geschichte; jede Figur hat eine eigene Meinung dazu.

## 4. Ereignisse zwischen Objekten

`eventman.cpp`, `logic.cpp` (`fnIssueEvent`, `fnCheckForEvent`, `fnSendSync`, `fnWaitSync`)

- Ein Objekt kann einem anderen ein **Ereignis schicken**, auch mit Verzögerung. Jedes Objekt hat
  fünf Ereignis-Plätze (`O_TOTAL_EVENTS`).
- Figuren haben **eigene Routinen** (`o_logic`: Skript, Animation, Pause, auf Ereignis warten).
  Ein Wirt spült Gläser, ein Gärtner läuft seine Runde, eine Katze legt sich aufs Regal.

**Folge:** Ablenkungen funktionieren über Ereignisse. Joseph/George löst etwas aus (Stecker ziehen,
Sicherung, Telefon), das schickt der Figur ein Ereignis, die Figur verlässt ihren Posten. Das
ist der Kern fast aller „Wächter weglocken“-Rätsel.

## 5. Zeit: Zähler statt Uhren

Zustände mit `TIMER`/`COUNT` in [`daten/bs1-zustaende.csv`](../daten/bs1-zustaende.csv)

| Zustand | Bedeutung |
| --- | --- |
| `WET_BEER_TOWEL_TIMER` | Das nasse Bier-Handtuch trocknet wieder (Startwert 1000 im Debug-Startpunkt „castle dig“) |
| `CAT_TIMER` | Die Katze bleibt nur eine Weile weg |
| `BUTT_COUNT_24` | Wie oft die Ziege George schon umgerannt hat |
| `SC69_TIMER` | Zeitdruck im Nachtzug |
| `CHANTELLE_WAKE_COUNTER` | Die ohnmächtige Kellnerin kommt erst nach einer Weile zu sich |

**Folge:** Zeit ist im Spiel lokal und weich. Es gibt keine Uhr, die das ganze Spiel treibt,
sondern einzelne Dinge, die „ablaufen“ (Handtuch trocknet) oder „sich erholen“ (Katze kommt
zurück). Das erzeugt kleine Zeitfenster, ohne den Spieler zu hetzen.

## 6. Tod und Wiederholung

`logic.cpp` (`fnDeathScreen`), `control.cpp`

Es gibt einen eigenen Todesbildschirm mit „Wiederherstellen / Neu starten“. Tod tritt nur in
klar markierten Gefahrensituationen auf (Attentäter, Khan mit Waffe, Zugdach, Ziege nicht,
die rammt nur). Das Spiel ist also kein Sierra-Spiel mit Fallen überall, sondern setzt Tod
gezielt als Spannungsmoment.

## 7. Orte ändern sich, statt neue zu sein

Debug-Startpunkte in `staticres.cpp`, Auswertung in [`daten/bs1-startpunkte.csv`](../daten/bs1-startpunkte.csv)

- `PARIS_FLAG` nimmt Werte von 1 bis 18 an: Paris ist **ein** Ort, der sich über das Spiel
  18-mal verändert (Café zerstört, Café repariert, neue Adressen, neue Figuren).
- `SPAIN_VISIT` 1 und 2: Spanien wird zweimal besucht; beim zweiten Mal bringt man den polierten
  Kelch mit (`g_genSpain2`: Druckmesser weg, polierter Kelch dazu).
- Der **Stadtplan** von Paris füllt sich über Zustände wie `HOTEL_ADDRESS_FLAG`,
  `MUSEUM_ADDRESS_FLAG`, `HOSPITAL_ADDRESS_FLAG`, `MONTFACN_ADDRESS_FLAG`: Ein Ort existiert erst,
  wenn man von ihm gehört hat.

## 8. Inventar über das ganze Spiel

[`daten/bs1-inventar.csv`](../daten/bs1-inventar.csv), Startpunkte

52 Gegenstände. Auffällig:

- **Lange Lebensdauer:** Hebeschlüssel (`LIFTING_KEYS`), rote Nase, Foto, Laborausweis und
  Summer sind in fast jedem Kapitel-Startpunkt dabei (Irland, Syrien, Spanien, Schottland).
  Gegenstände werden nicht nach einem Einsatz weggeworfen, sondern tauchen später wieder auf.
- **Verwandlungsketten:** `TOWEL` → `TOWEL_CUT`; `STICK` + Handtuch → `STICK_TOWEL`; `SOAP` →
  `SOAP_IMP` (Seife mit Abdruck) → `SOAP_PLAS`; `FALSE_KEY` → `PAINTED_KEY`; `CHALICE` →
  `POLISHED_CHALICE`; `TISSUE` → `TISSUE_CHARRED`.
- **Wenig Gegenstände gleichzeitig:** Die Startpunkte geben zwischen 2 und 11 Gegenstände; das
  Inventar ist selten voll. Schwierigkeit entsteht nicht durch „alles mit allem probieren“.

## Was die Engine bewusst nicht hat

- Keine Zahlen- oder Buchstabenschlösser als Bauteil. Das einzige abstrakte Rätsel mit eigenem
  Startpunkt ist das **Schachbrett in Spanien** (`chess puzzle`, `CHESS_SQUARE_1…5_FLAG`).
- Kein Notizbuch, keine Tagebuch-Mechanik. Was man weiß, steckt in den Gesprächsthemen.
- Keine Hinweisfunktion im Menü. Die Rolle übernimmt **Nico am Telefon** (`NICO_PHONE_FLAG`,
  `NICO_RINGING_BACK_FLAG`): Wer nicht weiterkommt, ruft sie an und spricht über ein Thema.
