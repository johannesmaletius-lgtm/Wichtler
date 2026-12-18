# Vertonung

Vorlage: [`sprachskript.csv`](sprachskript.csv), erzeugt mit `python3 tools/sprachskript.py`.
Spalten: `nr`, `chapter` (1–4, `all` = in jedem Kapitel), `speaker`, `characters`, `text`.
Die Sprecher heißen dort mit ihren englischen Spielnamen (Elfie, Pip, Stampwell, Sugarplum; siehe README).
Jeder Satz steht genau einmal pro Sprecher – derselbe Satz an mehreren Stellen im Spiel wird nur einmal aufgenommen.

## Was gesprochen wird und was nicht

- Gesprochen wird alles aus `g.sag`, `g.sagAlle`, `ansehen`-Texten (Elfie), Tipps und den Antwortzeilen,
  die nach einer Auswahl im Gespräch gesagt werden.
- Nicht gesprochen: Hinweise am Bildschirmrand (`g.hinweis`), Namen von Ausgängen (Rechtsklick auf einen Ausgang
  zeigt nur „→ Name“), Gegenstandsnamen, Kapiteltitel, der Abspann.
- Tiere (Hund, Huhu, Polka) sprechen nicht. Ihre Sprechblasen bekommen einen Geräuscheffekt
  (Bellen/Knurren, Eulenruf, Glöckchen/Schnauben). Das Werkzeug listet sie getrennt auf.

## Sätze, die zusammengesetzt aussehen

Es gibt keine aus Teilen zusammengesetzten Sätze mehr. Jede Zeile in der CSV ist eine eigene Aufnahme.
Wenn ein Tipp kurz hintereinander zweimal abgefragt wird, sagt Pip erst
„Let's think about it for a moment first.“ und danach den Tipp als zweite, eigene Zeile.

## Tipps

Sobald Pip dabei ist, gibt er die Tipps – auch wenn er gerade nicht im Bild ist (dann kommt seine Stimme
vom Bildrand, im Lagerkeller von oben). Vorher denkt Elfie laut. Beide Sprecher haben deshalb Tipp-Zeilen.

## Aussprache (Hinweise für die Stimme)

| Name | Aussprache |
| --- | --- |
| Elfie | „ELF-ee“ (wie Elfe, mit langem i am Ende) |
| Pip | kurz und hell |
| Stampwell | „STAMP-well“ |
| Sugarplum | „SHUG-ar-plum“ |
| Hoohoo | „HOO-hoo“ |
| Polka | wie der Tanz |
| Grumblebeard, Anvil, Chisel, Rasp | englisch |

## Stimmen

Charakter nach [`konzept.md`](konzept.md):

| Sprecher | Wer | Für die Stimme |
| --- | --- | --- |
| Elfie | Wichtler, kleinste Wichtelin, Spielfigur | weibliche Stimme, jung und hell; die meisten Zeilen; neugierig, redet auch mit Gegenständen |
| Pip | Fips, ihr Freund, Tippgeber | will Abenteuer, aber sichere; Angst im Dunkeln |
| Santa | der Weihnachtsmann | erkältet, vergesslich, friert leicht |
| Stampwell | Oberwichtel Knorz | Ordnung, Stempel; eitel wegen seines Barts |
| Sugarplum | Bäckerin Marzipa | lässt alle probieren, neugierig auf Klatsch |
| Anvil | Schmied Amboss | schwerhörig, laut |
| Mister Frost | Schneemann im Hof | weiß alles im Hof; wird vergesslich, wenn er schmilzt |
| Grumblebeard | Sternwärter Brummbart | schläft immer wieder ein, brummt („Hmm. Mmm.“) |
| Chisel, Rasp | zwei Werkel-Wichtel in der Werkstatt | kurze Zwischenrufe |
| Nora | das Kind | liest ihren Wunschbrief |
| Narrator | Erzähler | wenige kurze Zeilen |
