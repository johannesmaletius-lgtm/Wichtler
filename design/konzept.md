# Wichtler: Konzept

Point-and-Click-Adventure im Browser. Wichtler (im Spiel Elfie) ist die kleinste und ungeschickteste Wichtelin am
Nordpol. Am Morgen des 24. Dezember geht alles schief, und ausgerechnet sie muss dem
Weihnachtsmann helfen, damit der Schlitten in der Nacht abheben kann und wieder heimfindet.

Die Rätsel sind nach dem [Baukasten](../baukasten/README.md) gebaut. Die Regeln dafür:

- Es gibt **kein Zahlenschloss**, außer einem einzigen Kopfrätsel im Finale.
- Jedes Kapitel enthält **mindestens drei Mustergruppen**.
- In jedem Kapitel muss man **mindestens eine Figur bewegen**.
- Es gibt **2–4 offene Ziele gleichzeitig**.
- **Gegenstände kehren wieder:** Kurbel, Zuckerstange, Laterne, Wärmflasche und Glückshammer
  werden in mehreren Kapiteln jeweils anders eingesetzt.

## Umfang

| Kapitel | Rätsel | Orte | Spielzeit (Schätzung) |
| --- | --- | --- | --- |
| 1 Die Werkstatt | 13 | 5 | 42–79 min, Mitte 56 |
| 2 Wunschbuch und Kufe | 13 | 5 | 42–78 min, Mitte 56 |
| 3 Polka und die Nacht | 13 | 6 | 42–79 min, Mitte 56 |
| 4 Der Sternenweg | 13 | 4 | 42–78 min, Mitte 56 |
| **Gesamt** | **52** | **20** | **2 h 50 bis 5 h 15, Mitte 3 h 45** |

Die Schätzung ist an gemessenen Zeiten aus Detective Joseph abgeglichen, Details in
[`spielzeit.md`](spielzeit.md). Die Rätselketten stehen in [`kapitel-1.json`](kapitel-1.json) bis
[`kapitel-4.json`](kapitel-4.json). Die Dialoge stehen in [`dialoge-kapitel-1.md`](dialoge-kapitel-1.md)
bis [`dialoge-kapitel-4.md`](dialoge-kapitel-4.md).

Prüfen (Mischregel, Sackgassen, Übergänge zwischen Kapiteln, Spielzeit):

```bash
python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-1.json design/kapitel-2.json design/kapitel-3.json design/kapitel-4.json
```

## Die Uhr des Spiels

Statt des Zuges aus Detective Joseph gibt die **große Werkstattuhr** den Takt vor. Sie schlägt im
Spiel etwa alle 90 Sekunden die Viertelstunde, und die Welt reagiert darauf:

- Oberwichtel Knorz geht zur Stempeluhr und dreht dem Raum den Rücken zu.
- Das Pendel steht für einen Moment still, sodass man das Glöckchen abnehmen kann.
- Die Eule Huhu wacht auf und fliegt eine Runde durchs Archiv.
- Amboss legt den Hammer weg und sieht nach seinem Tee.

Wer das Muster erkennt, hat feste Zeitfenster (Muster 13 Routine, 14 Vergänglicher Zustand). In der
Nacht (Kapitel 3 und 4) übernimmt die Spieluhr diese Rolle: Sie läuft 60 Sekunden, dann muss man sie
neu aufziehen.

## Figuren

Jede Figur hat einen **Wunsch**, eine **Gewohnheit** und eine **Schwäche**. Daraus entstehen
ihre Rätsel.

| Figur | Wunsch | Gewohnheit | Schwäche |
| --- | --- | --- | --- |
| **Wichtler** (Spielfigur) | einmal etwas Wichtiges tun | redet mit allem, auch mit Gegenständen | klein, ungeschickt, darf nirgends hin |
| **Fips**, sein Freund | ein Abenteuer, aber ein sicheres | kichert, wenn man ihn kitzelt; versteckt sich in Papierrollen | passt überall durch, hat Angst im Dunkeln |
| **Der Weihnachtsmann** | dass alle Geschenke ankommen | Mittagsschlaf nach Lebkuchen | erkältet, vergesslich, friert leicht |
| **Oberwichtel Knorz** | Ordnung; nichts ohne Stempel | geht beim Uhrschlag zur Stempeluhr | panische Angst vor Mäusen, eitel wegen seines Barts |
| **Bäckerin Marzipa** | ihr Rezept für Sternkekse fertig | lässt alle probieren, tauscht gern | neugierig auf Klatsch, kommt nicht ans obere Regal |
| **Schmied Amboss** | die Kufe richtig schmieden | hämmert, hört nur in der Teepause zu | schwerhörig, versteht nur, was man ihm zeigt |
| **Eule Huhu** (Archiv) | Glitzerdinge im Nest sammeln | fliegt beim Uhrschlag eine Runde | kann Glanz nicht widerstehen |
| **Schneemann Herr Frost** (Hof) | im Schatten bleiben | weiß alles, was im Hof passiert | schmilzt neben Wärme und wird dann vergesslich |
| **Rentier Polka** | Moos von der Nordseite | folgt dem Klang von Glöckchen | scheut vor Dunkelheit und lauten Knallen |
| **Sternwärter Brummbart** (Kapitel 4) | Ruhe; seit Jahren kam niemand | schläft immer wieder ein | hilft nur, wer die alte Wichtel-Losung kennt |

## Kapitel 1: Die Werkstatt

**Ausgangslage:** Wichtler sortiert Socken. Der Weihnachtsmann ruft erkältet durch das Sprachrohr
um Hilfe, aber Knorz lässt niemanden ohne gestempelten Passierschein in sein Büro.

**Ziel:** mit einem Passierschein zum Weihnachtsmann.

**Stränge:** Nach der Ablenkung von Knorz laufen drei Dinge parallel: der Kellerschlüssel aus
Knorz' Schublade, der in den dunklen Lagerkeller zu Formularkiste und Laterne führt, Marzipas Rezept,
das über Zimt und Teig zum eigenen Stempel führt, und der Klatsch über Knorz' Bart. Die Laterne
liegt neben den Formularen, so wird sie nicht übersehen; gebraucht wird sie erst in Kapitel 2.

| Rätsel | Lösung | Muster | Aufwand |
| --- | --- | --- | --- |
| `zuckerstange` | Im Sockenberg wühlen: Zuckerstange (Steuerung lernen) | 19 | leicht |
| `fips` | Fips versteckt sich in der Geschenkpapierrolle: mit dem Staubwedel kitzeln, bis er kichernd herauskommt | 6, 8 | mittel |
| `kurbel` | Fips greift durch das Loch der kaputten Spieluhr und holt Kurbel und Aufziehmaus heraus | 6 | mittel |
| `socken_weg` | Aufziehmaus mit der Kurbel aufziehen, Knorz springt auf den Tisch | 8, 1 | schwer |
| `formular` | Schublade öffnen, während Knorz beim Uhrschlag stempelt: Kellerschlüssel | 13 | mittel |
| `rezept` | Marzipas neuen Keks probieren und im Gespräch herausfinden, was fehlt: Zimt | 21 | mittel |
| `zimt` | Zimtstange mit der Zuckerstange vom oberen Regal angeln | 9 | mittel |
| `teig` | Marzipa tauscht weichen Teig gegen die Zimtstange | 4 | leicht |
| `bart` | Marzipa erzählt Knorz' Bartgeheimnis im Tausch gegen die Mausgeschichte | 21, 4 | mittel |
| `laterne` | Falltür aufschließen; der Lagerkeller ist dunkel: Schnee mit der Zuckerstange vom Kellerfenster kratzen, dann Laterne und Formularkiste finden | 15, 10 | mittel |
| `abdruck` | Teig beim Uhrschlag auf Knorz' Stempel drücken | 7, 13 | schwer |
| `backen` | Teigstempel im Ofen härten, bevor er verläuft | 11, 14 | mittel |
| `passierschein` | Formular stempeln; Knorz wird misstrauisch, das Kompliment über seinen Bart lenkt ihn ab | 3, 21 | mittel |

## Kapitel 2: Wunschbuch und Kufe

**Ausgangslage:** Der Weihnachtsmann liegt erkältet im Sessel. Das Wunschbuch ist im Archiv, aber
die Eule Huhu brütet darauf. Außerdem ist eine Schlittenkufe gebrochen, und Schmied Amboss hört
nicht zu.

**Ziel:** Wunschbuch und reparierte Kufe zum Weihnachtsmann bringen.

**Stränge:** Archiv und Schmiede laufen parallel und brauchen Dinge voneinander:

- Die Schlittenzeichnung aus dem Archiv braucht man in der Schmiede.
- Die Esse aus der Schmiede zündet die Laterne für das dunkle Eulennest an.
- Der Klatsch über das Eulennest bringt Marzipas Salz, und das Salz befreit den Glückshammer.

| Rätsel | Lösung | Muster | Aufwand |
| --- | --- | --- | --- |
| `mittagsschlaf` | Dem Weihnachtsmann Lebkuchen geben, er schläft ein, Wärmflasche nehmen | 13, 5 | mittel |
| `frost` | Herr Frost erzählt, dass das Lametta am Christbaum festgefroren ist | 20 | leicht |
| `lametta` | Lametta am Christbaum im Hof mit der Wärmflasche auftauen; vorher Herrn Frost bitten, in den Schatten zu gehen, sonst schmilzt er | 10, 11 | mittel |
| `eule` | Lametta beim Uhrschlag in die Ecke legen, Huhu fliegt hin | 12, 1 | schwer |
| `laterne_an` | Laterne an der Esse anzünden | 9 | leicht |
| `nest` | Fips holt die Seiten aus dem dunklen Nest, nur mit Laterne | 6, 15 | mittel |
| `klatsch` | Marzipa gibt Salz gegen die Neuigkeit, was die Eule alles sammelt | 21, 4 | mittel |
| `eis` | Glückshammer mit Salz aus dem vereisten Brunnen lösen | 22 | leicht |
| `tee` | Amboss hört nur in der Teepause zu: Tee aus Marzipas Kessel holen und in 30 Sekunden durch den Hof in die Schmiede bringen | 4, 14 | mittel |
| `zeigen` | Amboss die Schlittenzeichnung zeigen, er versteht den Auftrag | 3 | mittel |
| `blasebalg` | Blasebalg mit Teigresten abdichten, Esse wird heiß | 16, 10 | schwer |
| `kufe` | Amboss schmiedet die Kufe mit dem Glückshammer | 4 | mittel |
| `abschluss` | Dem Weihnachtsmann Buch und Kufe bringen | – | leicht |

## Kapitel 3: Polka und die Nacht

**Ausgangslage:** Alles ist bereit, nur Polka, das Leitrentier, will nicht aus dem dunklen Stall. Nach
dem Abflug geht es im ersten Haus schief.

**Ziel:** Polka anspannen, das erste Geschenk richtig abliefern und zurück zum Schlitten kommen.

**Stränge:** Am Nordpol sind Glöckchen, Moos (über den Kompass) und der Weg in den Stall
gleichzeitig offen. Im Haus teilt sich der Weg nach dem Hund in Küche und Wohnzimmer.

Wie es im Spiel umgesetzt ist, steht in [`dialoge-kapitel-3.md`](dialoge-kapitel-3.md) unter „Umsetzung im Spiel“.

| Rätsel | Lösung | Muster | Aufwand |
| --- | --- | --- | --- |
| `glocke` | Glöckchen vom Uhrwerk nehmen, solange das Pendel beim Schlag steht | 13, 23 | schwer |
| `kompass` | Kompass im Hammergriff zeigt Norden | 10 | mittel |
| `moos` | Moos an der Nordseite der Felsen suchen | 19 | mittel |
| `stall_rein` | Über den Heuboden: Fips öffnet den Riegel, mit Laterne gegen die Angst | 17, 6 | mittel |
| `polka` | Moos ans Glöckchen binden (Lockglocke) und Polka damit aus dem Stall locken | 12 | leicht |
| `ablenken` | Glöckchen läuten, der Weihnachtsmann sieht nach Polka, Wichtler klettert selbst in den Kamin | 1, 6 | mittel |
| `hund` | Spieluhr mit der Kurbel aufziehen, der Hund schläft 60 Sekunden | 12, 23 | schwer |
| `verstecken` | Hinter dem Vorhang warten, bis das Kind wieder schläft; es schürt das Feuer, der Hund schläft weiter | 18 | mittel |
| `wunschzettel` | In der Küche den Wunschzettel am Kühlschrank mit der Laterne lesen | 19, 15 | mittel |
| `geschenk_finden` | Unter dem Baum das falsche Geschenk finden | 19 | leicht |
| `balkontuer` | Zugefrorene Balkontür mit der Wärmflasche auftauen (45 Sekunden offen) | 10, 14 | mittel |
| `umpacken` | Im Wunschbuch das richtige Geschenk finden, den Sternenprojektor aus dem Sack im alten Papier neu einpacken | 11, 22 | mittel |
| `balkon` | Der Kamin ist jetzt heiß: über den Balkon zurück | 17, 14 | leicht |

## Kapitel 4: Der Sternenweg

**Ausgangslage:** Auf dem Heimweg zieht Nebel auf, der Kompass spinnt, und der Weihnachtsmann
friert. Notlandung auf einer Eisinsel mit einer alten Sternwarte, in der Brummbart lebt, ein Wichtel
im Ruhestand.

**Ziel:** den Weg nach Hause nach den Sternen finden.

**Stränge:** Nach der Landung laufen vier Dinge parallel: Brummbart, das Hufeisen, der Eiszapfen
für die Linse und die Kuppel. Am Ende steht das **einzige Kopfrätsel** des Spiels: Die Route wird
nach den Sternbildern auf der Sternenkarte aus dem Wunschbuch gelegt (Regeln in
[`dialoge-kapitel-4.md`](dialoge-kapitel-4.md)).

| Rätsel | Lösung | Muster | Aufwand |
| --- | --- | --- | --- |
| `landung` | Im Nebel das Glöckchen läuten, Polka folgt dem Klang zur Eisinsel | 12 | leicht |
| `losung` | Die Inschrift im Wunschbuch: die alte Wichtel-Losung | 22 | leicht |
| `brummbart` | Den alten Sternwärter Brummbart wecken und mit der Losung überzeugen | 21, 5 | mittel |
| `ofen` | Brummbarts Ofen mit der Laterne anzünden | 9 | leicht |
| `kakao` | Kakao kochen und dem frierenden Weihnachtsmann bringen: Er überlässt Wichtler die Zügel | 4, 14 | mittel |
| `hufeisen` | Polka hat beim Landen ein Hufeisen verloren: mit dem Kompass im Hammergriff (Magnet) im Schnee suchen | 19, 10 | mittel |
| `beschlagen` | Brummbart nagelt das Hufeisen an, wenn Polka stillhält (Glöckchen) | 12, 6 | mittel |
| `eiszapfen` | Eiszapfen mit der Zuckerstange von der Dachrinne angeln | 9 | leicht |
| `eislinse` | Fernrohrlinse ist zersprungen: Eiszapfen mit der Wärmflasche zur Linse schmelzen | 8, 11 | schwer |
| `kuppel` | Die Kuppel klemmt: die Spieluhr-Kurbel passt auf die Welle | 10, 16 | mittel |
| `fernrohr` | Eislinse einsetzen und die Sternbilder beobachten, bevor sie schmilzt | 15, 14 | mittel |
| `leuchtfeuer` | Laterne als Leuchtfeuer an die Schlittenspitze | 10, 15 | leicht |
| `route` | Route nach den Sternbildern auf der Sternenkarte legen (einziges Kopfrätsel) | 24 | kopf |

## Gegenstände, die wiederkehren

| Gegenstand | Kapitel 1 | Kapitel 2 | Kapitel 3 | Kapitel 4 |
| --- | --- | --- | --- | --- |
| Spieluhr-Kurbel | Aufziehmaus | | Spieluhr für den Hund | Kuppelwelle |
| Zuckerstange | Zimt angeln, Schnee kratzen | | | Eiszapfen angeln |
| Laterne | im Keller gefunden | an der Esse angezündet, Eulennest | Stall, Wunschzettel | Ofen, Leuchtfeuer |
| Wärmflasche | | Lametta lösen | Balkontür | Eislinse |
| Glückshammer | | Kufe | Kompass | Kompass als Magnet |
| Glöckchen | | | Polka, Ablenkung | Landung, Beschlagen |

## Hinweise

Es gibt keine Tipp-Taste. Fips ist der Hinweisgeber: Wer ihn anspricht, bekommt einen Kommentar zum
aktuellen Stand, erst vage, dann genauer (Texte in den Dialogdateien). Jede Figur reagiert auf jeden
Gegenstand und jedes Thema, wie die Reaktionsmatrix in Baphomets Fluch (siehe
[`baukasten/docs/01-mechaniken.md`](../baukasten/docs/01-mechaniken.md)).

## Technik (Vorschlag)

- HTML5 Canvas, reines JavaScript, läuft auf GitHub Pages wie Detective Joseph.
- Pixel-Art, im Code gezeichnet.
- Gesprächsthemen erscheinen als Gegenstände im Inventar.
- Weltzustände sind benannte Flags, Rätsel stehen als Daten, und die Uhr ist ein globaler Taktgeber.
- Doppelklick auf einen Ausgang wechselt sofort den Ort, damit Laufen keine Spielzeit frisst.
- Die Spielzeit wird pro Kapitel und pro Rätsel gemessen.
