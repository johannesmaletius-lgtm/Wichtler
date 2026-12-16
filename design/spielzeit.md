# Spielzeit: 45–60 Minuten pro Kapitel

**Ziel:** Jedes Kapitel soll etwa 45–60 Minuten dauern, das ganze Spiel also 3–4 Stunden.

**Ergebnis:** Jedes Kapitel hat jetzt 13 Rätsel und liegt bei **etwa 56 Minuten**. Schnelle
Spieler brauchen etwa 42 Minuten, langsame knapp 80. Gesamt sind es **etwa 3¾ Stunden**
(2 h 50 bis 5 h 15). Gemessen ist das erst, wenn echte Spieler es testen.

## Woher die Zahlen kommen

### 1. Gemessene Zeiten aus Detective Joseph

Das Spiel speichert die reine Spielzeit pro Wagen, bis man ihn das erste Mal schafft. Ausgewertet
wurden nur Durchschnittszeiten, keine Namen. Wagen mit mindestens drei fertigen Spielern
(Stand 14.12.2026):

| Wagen | Spieler fertig | Median | Rätselschritte (ca.) | Minuten pro Schritt |
| --- | --- | --- | --- | --- |
| 2 | 6 | 11,5 min | 5 | 2,3 |
| 3 | 6 | 11,3 min | 5 | 2,3 |
| 4 | 6 | 16,4 min | 4 | 4,1 |
| 5 | 5 | 14,9 min | 5 | 3,0 |
| 6 | 5 | 10,9 min | 5 | 2,2 |
| 7 | 5 | 13,0 min | 4 | 3,3 |
| 8 | 4 | 12,7 min | 5 | 2,5 |
| 9 | 4 | 5,4 min | 2 | 2,7 |
| 10 | 4 | 12,9 min | 5 | 2,6 |
| 11 | 3 | 13,0 min | 4 | 3,3 |

Das ergibt **rund 3 Minuten pro Rätselschritt**, einschließlich Umsehen und Dialog. Wagen 1
mit Einführung und Tutorial dauerte im Median 29 Minuten, also braucht ein Einstiegskapitel
deutlich länger.

Einschränkungen: Es sind nur wenige Spieler, wahrscheinlich Bekannte, die den Stil des Spiels
kennen. Außerdem ist ein Wagen meist nur ein Raum.

### 2. Schätzung aus den Rätselketten

Das Werkzeug zählt pro Kapitel vier Posten zusammen:

- **Rätsel:** nach Aufwand gewichtet (leicht 1,5 / mittel 2,5 / schwer 4 / Kopfrätsel 6 Minuten).
- **Erkunden:** 1,5 Minuten pro Ort.
- **Laufen:** abhängig davon, wie viele Rätsel gleichzeitig offen sind.
- **Story:** Minuten für Zwischensequenzen und Dialoge.

Die Werte sind so gewählt, dass ein Wagen aus Detective Joseph ungefähr auf seine gemessene Zeit kommt.

```bash
python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-1.json design/kapitel-2.json design/kapitel-3.json design/kapitel-4.json
```

| Kapitel | Rätsel | Orte | schnell | mittel | langsam |
| --- | --- | --- | --- | --- | --- |
| 1 Die Werkstatt | 13 | 5 | 42 min | 56 min | 79 min |
| 2 Wunschbuch und Kufe | 13 | 5 | 42 min | 56 min | 78 min |
| 3 Polka und die Nacht | 13 | 6 | 42 min | 56 min | 79 min |
| 4 Der Sternenweg | 13 | 4 | 42 min | 56 min | 78 min |
| **Gesamt** | **52** | **20** | **2 h 48** | **3 h 44** | **5 h 14** |

Zur Gegenprobe die einfache Rechnung: 13 Schritte × 3 Minuten = 39 Minuten. Dazu kommen pro
Kapitel 4–6 Orte und 6–9 Minuten Dialog und Zwischensequenzen, also **50–55 Minuten**.

## Was dafür geändert wurde

| Kapitel | vorher | jetzt | Änderungen |
| --- | --- | --- | --- |
| 1 | 7 Rätsel, ca. 34 min | 13 Rätsel, ca. 56 min | Fips finden (Kitzeln), Spieluhr mit Fips öffnen, Gesprächsrätsel mit Marzipa (Rezept, Bartgeheimnis), Laterne im Lagerkeller, Knorz' Misstrauen beim Passierschein |
| 2 | 17 Rätsel, ca. 70 min | 13 Rätsel, ca. 56 min | Rentier-Strang nach Kapitel 3 verschoben; neu: Ambosses Teepause, Salz gegen Klatsch über das Eulennest |
| 3 | 8 Rätsel, ca. 34 min | 13 Rätsel, ca. 56 min | Polka-Strang aus Kapitel 2 (Glöckchen, Kompass, Moos, Heuboden) vor dem Abflug |
| 4 | 5 Rätsel, ca. 26 min | 13 Rätsel, ca. 56 min | Notlandung an der Sternwarte, neue Figur Brummbart, Hufeisen, Kakao, Eislinse, Kuppel, Kopfrätsel mit gedrehter Sternenkarte |

Alle Dialoge stehen in `dialoge-kapitel-1.md` bis `dialoge-kapitel-4.md`, mit Gesprächsrätseln, Reaktionen
auf falsche Versuche und Hinweisen von Fips in zwei Stufen.

## Worauf man achten muss

- **Laufen ist keine gute Spielzeit.** Doppelklick auf einen Ausgang soll sofort wechseln.
- **Die Uhr ist ein Regler.** 6 Rätsel hängen am Uhrschlag. 90 statt 60 Sekunden zwischen den
  Schlägen machen das Spiel etwa 5 Minuten länger, und 120 Sekunden fühlen sich schon nach Warten an.
- **Zeitfenster nicht zu knapp:** Der Tee in Kapitel 2, die Spieluhr in Kapitel 3 und die Eislinse in
  Kapitel 4 dürfen nicht nach Geschicklichkeit verlangen. Lieber großzügig, und Scheitern kostet nur
  einen neuen Versuch.

## Messen

Wie in Detective Joseph wird die reine Spielzeit pro Kapitel **und pro Rätsel** gespeichert. Damit
sieht man nach den ersten Testern genau, wo es hängt und wo es zu schnell geht.

Die Zeiten liegen im Browser des Testers, getrennt vom Spielstand (`wichtler-zeiten-1` im
localStorage). Beim Ende eines Kapitels wird das Kapitel dort abgelegt: Spielzeit, für jedes Rätsel
der Zeitpunkt des Lösens und die genutzten Hinweisstufen. „Next“ und „New game“ löschen die Zeiten
nicht; wer ein Kapitel noch einmal spielt, überschreibt nur dieses Kapitel.

Auslesen: Spiel öffnen, Entwicklerkonsole (F12), dann

```js
console.table(wichtler.zeiten())
```

Eine Zeile pro Rätsel in der Reihenfolge des Lösens, mit Zeitpunkt und Spielzeit seit dem vorigen
Rätsel, dazu je Kapitel eine Gesamtzeile. Das laufende Kapitel steht als „(läuft noch)“ dabei.
Rohdaten mit Hinweisstufen: `wichtler.gesicherteZeiten()`. Weil oft mehrere Rätsel gleichzeitig offen
sind, ist „seit vorigem“ eine Näherung: Sie zeigt, wo der Spieler festhing, nicht, wie lange er an
genau diesem Rätsel saß.
