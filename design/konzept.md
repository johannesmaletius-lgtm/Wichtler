# Wichtler: Konzept

Point-and-Click-Adventure im Browser. Wichtler ist der kleinste und ungeschickteste Wichtel am
Nordpol. Am Morgen des 24. Dezember geht alles schief, und ausgerechnet er muss dem
Weihnachtsmann helfen, damit der Schlitten in der Nacht abheben kann.

Die Rätsel sind nach dem [Baukasten](../baukasten/README.md) gebaut. Die Regeln dafür:

- Es gibt **kein Zahlenschloss**, außer einem einzigen Kopfrätsel im Finale.
- Jedes Kapitel enthält **mindestens drei Mustergruppen**.
- In jedem Kapitel muss man **mindestens eine Figur bewegen**.
- Es gibt **2–3 offene Ziele gleichzeitig**.

Die Rätselketten stehen in [`kapitel-1.json`](kapitel-1.json) bis [`kapitel-4.json`](kapitel-4.json).
Alle vier bestehen die Prüfung mit dem Werkzeug [`abhaengigkeiten.py`](../baukasten/werkzeuge/abhaengigkeiten.py):

```bash
python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-2.json
```

| Kapitel | Rätsel | Tiefe | Max. gleichzeitig lösbar | Mustergruppen |
| --- | --- | --- | --- | --- |
| 1 Werkstatt | 7 | 6 | 2 | A, B, C |
| 2 Drei Probleme | 17 | 6 | 5 | A–F |
| 3 Die Nacht | 8 | 6 | 2 | A–F |
| 4 Sternenweg | 5 | 2 | 4 | A, B, C, E, F |

**Spielzeit:** etwa 2¼–2¾ Stunden, geschätzt und an gemessenen Zeiten aus Detective Joseph
abgeglichen. Details in [`spielzeit.md`](spielzeit.md).

## Die Uhr des Spiels

Statt des Zuges aus Detective Joseph gibt die **große Werkstattuhr** den Takt vor. Sie schlägt im
Spiel etwa alle 90 Sekunden die Viertelstunde, und die Welt reagiert darauf:

- Oberwichtel Knorz geht zur Stempeluhr und dreht dem Raum den Rücken zu.
- Das Rentier Polka hebt den Kopf, wenn das Glöckchen am Uhrwerk klingt.
- Die Eule Huhu wacht auf und fliegt eine Runde durchs Archiv.

Wer das Muster erkennt, hat feste Zeitfenster (Muster 13 Routine, 14 Vergänglicher Zustand).

## Figuren

Jede Figur hat einen **Wunsch**, eine **Gewohnheit** und eine **Schwäche**. Daraus entstehen
ihre Rätsel.

| Figur | Wunsch | Gewohnheit | Schwäche |
| --- | --- | --- | --- |
| **Wichtler** (Spielfigur) | einmal etwas Wichtiges tun | redet mit allem, auch mit Gegenständen | klein, ungeschickt, darf nirgends hin |
| **Fips**, sein Freund | ein Abenteuer, aber ein sicheres | kichert, wenn man ihn kitzelt | passt überall durch, hat Angst im Dunkeln |
| **Der Weihnachtsmann** | dass alle Geschenke ankommen | Mittagsschlaf nach Lebkuchen | vergesslich, kann Wichtlern nichts abschlagen |
| **Oberwichtel Knorz** | Ordnung; nichts ohne Stempel | geht beim Uhrschlag zur Stempeluhr | hat panische Angst vor Mäusen, eitel wegen seines Barts |
| **Bäckerin Marzipa** | ihr Rezept für Sternkekse fertig | probiert alles, was man ihr hinhält | neugierig auf Klatsch, kommt nicht an das obere Regal |
| **Schmied Amboss** | seinen alten Glückshammer zurück | hämmert, Pausen nur mit Tee | schwerhörig, versteht nur, was man ihm zeigt |
| **Eule Huhu** (Archiv) | Glitzerdinge im Nest sammeln | fliegt beim Uhrschlag eine Runde | kann Glanz nicht widerstehen |
| **Rentier Polka** | Moos von der Nordseite | folgt dem Klang von Glöckchen | scheut vor Blitzlicht und lauten Knallen |
| **Schneemann Herr Frost** (Hof) | im Schatten bleiben | weiß alles, was im Hof passiert | schmilzt neben Feuer, dann wird er vergesslich |

## Kapitel

### Kapitel 1: Die Werkstatt (Einstieg, 7 Rätsel)

**Ausgangslage:** Wichtler sortiert Socken. Der Weihnachtsmann hat einen Hilferuf
ausgegeben, aber Knorz lässt niemanden ohne Passierschein in sein Büro.

**Ziel:** mit einem gestempelten Passierschein zum Weihnachtsmann.

| Rätsel | Lösung | Muster |
| --- | --- | --- |
| Weg vom Sockenberg | Die kaputte Aufziehmaus aus der Ausschusskiste mit der Spieluhr-Kurbel aufziehen und loslassen. Knorz springt auf den Tisch. | 8 Improvisiertes Werkzeug, 1 Ablenkung |
| Leeres Formular | Die Schublade von Knorz öffnen, während er beim Uhrschlag stempelt | 13 Routine |
| Zimtstange für Marzipa | Sie kommt nicht ans obere Regal. Mit der Zuckerstange als Haken herunterangeln. | 9 Reichweite verlängern, 4 Gefallen |
| Lebkuchenteig | Marzipa tauscht weichen Teig gegen die Zimtstange | 4 Gefallen gegen Gefallen |
| Eigener Stempel | Weichen Teig auf den Stempel von Knorz drücken (wieder während des Uhrschlags). Im Ofen härten, bevor der Abdruck verläuft. Marzipa schenkt die Teigreste und einen Lebkuchen. | 7 Abdruck, 11 Gegenstand mit Zustand, 14 Vergänglich |
| Zum Weihnachtsmann | Das Formular mit dem eigenen Stempel stempeln und Knorz zeigen | 3 Zeigen |

Es gibt zwei Stränge (Formular, Teig → Stempel), die erst am Ende zusammenkommen.

### Kapitel 2: Drei Probleme (Hauptteil, 17 Rätsel, drei Stränge parallel)

Der Weihnachtsmann sagt, was fehlt: Das **Wunschbuch** liegt im Archiv, die **Schlittenkufe** ist
gebrochen, und **Polka**, das Leitrentier, kommt nicht aus dem Stall. Alle drei Stränge sind
gleichzeitig offen und kreuzen sich.

**Strang Archiv (Wunschbuch):**

- Die Eule Huhu sitzt auf dem Buch. Ein glänzendes Lametta-Knäuel wird beim Uhrschlag in die
  andere Ecke gelegt, damit sie dorthin fliegt. *(12 Tier, 1 Ablenkung)*
- Das Lametta ist am Christbaum im Hof festgefroren, das erzählt Herr Frost. Wärme gibt es von der
  Wärmflasche des Weihnachtsmanns. Die bekommt man, wenn er nach einem Lebkuchen sein
  Mittagsschläfchen hält. *(20 Information, 13 Routine, 10 Werkzeug)*
- Im Buch fehlen Seiten. Sie stecken im Nest der Eule, und dort kommt nur Fips hin. Er hat Angst
  im Dunkeln, also braucht er eine Laterne, die beim Schmied angezündet wird. *(6 Partner, 15 Licht, 9 Feuer übertragen)*

**Strang Schmiede (Kufe):**

- Amboss ist schwerhörig. Er versteht nur, was man ihm zeigt: der gebrochenen Kufe ein Bild der
  Kufe hinhalten (die Zeichnung aus dem Wunschbuch). *(3 Zeigen)*
- Er schmiedet nur mit seinem Glückshammer. Der steckt im vereisten Brunnen im Hof; man sieht ihn
  schon in Kapitel 1, kann aber nichts damit anfangen. *(4 Gefallen, 22 Rückkehr mit neuem Kontext)*
- Das Eis löst man mit Salz aus Marzipas Backstube, aber Marzipa gibt es nur gegen Klatsch:
  das Thema „Knorz und die Maus“ aus Kapitel 1. *(21 Thema als Schlüssel)*
- Die Esse ist zu kalt. Den Blasebalg reparieren (das Leder wird mit Teigresten abgedichtet).
  *(16 Mechanik reparieren, 10 Werkzeug aus Kapitel 1)*

**Strang Stall (Polka):**

- Polka folgt dem Glöckchen, das aber am Uhrwerk hängt. Das Glöckchen beim Uhrschlag abnehmen,
  solange das Pendel steht. *(13 Routine, 23 Zeitfenster)*
- Sie bleibt nur stehen, wenn sie Moos von der Nordseite bekommt. Wo Norden ist, zeigt der
  Kompass im Hammergriff. *(12 Tier, 10 Ein Werkzeug viele Einsätze)*
- Die Stalltür klemmt. Außenweg über das Heuboden-Fenster: Fips klettert hinein und öffnet von
  innen den Riegel, aber nur mit der brennenden Laterne, weil der Stall dunkel ist. *(17 Außenweg, 6 Partner)*

**Zusammenflüsse:** Die Zeichnung aus dem Archiv braucht man in der Schmiede. Der Hammer aus dem
Brunnen wird in der Schmiede und im Stall gebraucht (Kompass). Die Laterne aus der Schmiede
braucht man im Archiv und im Stall. Am Anfang sind fünf Rätsel gleichzeitig lösbar.

### Kapitel 3: Die Nacht (Spannung, 6 Rätsel)

Der Schlitten fliegt, aber im ersten Haus geht es schief.

- **Kamin zu eng:** Glöckchen läuten, damit der Weihnachtsmann nach Polka sieht. Dann klettert
  Wichtler unbemerkt selbst hinunter. *(1 Ablenkung, 6 Partner)*
- **Wachhund:** Er schläft nur, solange die Spieluhr läuft. Die läuft etwa 60 Sekunden, dann muss
  man sie mit der Kurbel aus Kapitel 1 neu aufziehen. *(12 Tier, 23 Zeitfenster)*
- Danach gibt es zwei Wege gleichzeitig:
  - **Küche:** Den Wunschzettel am Kühlschrank im Dunkeln mit der Laterne lesen.
    *(19 Suchen mit Werkzeug, 15 Licht)*
  - **Wohnzimmer:** Das Kind wacht fast auf, also hinter dem Vorhang verstecken und warten.
    *(18 Verstecken und warten)*
- **Geschenk vertauscht:** Unter dem Baum liegt das falsche Geschenk. Im Wunschbuch das richtige
  finden und im alten Papier neu einpacken. *(11 Gegenstand mit Zustand, 22 Rückkehr)*
- **Rückweg vorbereiten:** Die Balkontür ist zugefroren, die Wärmflasche taut sie auf.
  *(10 Ein Werkzeug viele Einsätze)*
- **Rückweg:** Der Kamin ist jetzt heiß (die Eltern haben angeheizt), also über den Balkon.
  *(17 Außenweg, 14 Vergänglicher Zustand)*

### Kapitel 4: Der Sternenweg (Finale, 5 Rätsel)

Nebel, der Kompass spinnt. Das **einzige Kopfrätsel** des Spiels: die Route nach den Sternbildern auf
der Sternenkarte aus dem Wunschbuch legen. *(24 Kopfrätsel)* Davor wird Polkas Glöckchen
zum Leitsignal, und die Laterne wird als Leuchtfeuer an der Schlittenspitze befestigt. *(10, 12, 15)*
Der Weihnachtsmann will im Nebel selbst lenken, friert aber. Mit der Wärmflasche überlässt er
Wichtler die Zügel. *(4 Gefallen)*

## Hinweise

Keine Tipp-Taste. Fips ist der Hinweisgeber: Wer ihn anspricht, bekommt einen Kommentar zum
aktuellen Stand, erst vage, dann genauer. Jede Figur reagiert auf jeden Gegenstand und jedes Thema
(Reaktionsmatrix wie in Baphomets Fluch, siehe [`baukasten/docs/01-mechaniken.md`](../baukasten/docs/01-mechaniken.md)).

## Technik (Vorschlag)

- HTML5 Canvas, reines JavaScript, läuft auf GitHub Pages wie Detective Joseph.
- Pixel-Art, im Code gezeichnet.
- Gesprächsthemen erscheinen als Gegenstände im Inventar.
- Weltzustände sind benannte Flags, Rätsel stehen als Daten, und die Uhr ist ein globaler Taktgeber.
