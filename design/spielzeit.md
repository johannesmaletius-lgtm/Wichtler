# Spielzeit: reicht der Inhalt für 2–3 Stunden?

**Ergebnis:** Ja. Mit 37 Rätseln auf 16 Bildschirmen kommt Wichtler voraussichtlich auf
**etwa 2¼–2¾ Stunden**. Schnelle Spieler brauchen etwa 2 Stunden, langsame knapp 4. Mehr Rätsel
sind nicht nötig. Gemessen ist das erst, wenn echte Spieler es testen.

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
| 1 Werkstatt | 7 | 4 | 26 min | 34 min | 48 min |
| 2 Drei Probleme | 17 | 6 | 52 min | 70 min | 98 min |
| 3 Die Nacht | 8 | 4 | 25 min | 34 min | 47 min |
| 4 Sternenweg | 5 | 2 | 20 min | 26 min | 36 min |
| **Gesamt** | **37** | **16** | **2 h 03** | **2 h 44** | **3 h 49** |

Zur Gegenprobe die einfache Rechnung: 37 Schritte × 3 Minuten = 1 h 50. Dazu kommen mehr Orte als
in einem Zugwagen und Story zwischen den Kapiteln, das sind ungefähr 20–40 Minuten.
Zusammen sind das **2 h 10 bis 2 h 30**.

## Bewertung

- **Die Gesamtlänge passt** und liegt eher in der unteren Hälfte von 2–3 Stunden.
- **Kapitel 2 trägt das Spiel:** Es macht etwa 40 % der Spielzeit aus. Das ist gewollt, weil drei
  Stränge parallel laufen.
- **Kapitel 4 ist kurz.** Das ist für ein Finale in Ordnung. Wird es zu knapp, kann man den
  Sternenweg auf zwei Stationen strecken.
- **Laufen ist keine gute Spielzeit.** In Kapitel 2 sind 6 Orte und 5 offene Rätsel. Deshalb sollte
  ein Doppelklick auf einen Ausgang sofort wechseln, sonst wird das Spiel länger, aber nicht besser.
- **Die Uhr ist ein Regler.** 6 Rätsel hängen am Uhrschlag. 90 statt 60 Sekunden zwischen den
  Schlägen machen das Spiel etwa 5 Minuten länger, und 120 Sekunden fühlen sich schon nach Warten an.

## Wenn der Test kürzer als 2 Stunden ausfällt

Dann **Nebenrätsel** hinzufügen statt die Hauptkette zu verlängern. Die Hauptkette bleibt so
dicht, wie sie ist. Beispiele:

- In jedem Kapitel ein verstecktes **Glöckchen** zum Sammeln (Muster 19, Suchen mit Werkzeug).
- Eine zusätzliche **Gefälligkeit** für Herrn Frost, der eine neue Karottennase will
  (Muster 4, Tauschkette über zwei Kapitel).
- In Kapitel 3 ein **zweites Haus** mit eigenem Hindernis, zum Beispiel eine Katze statt des Hundes.

## Messen

Wie in Detective Joseph wird die reine Spielzeit pro Kapitel **und pro Rätsel** gespeichert. Damit
sieht man nach den ersten Testern genau, wo es hängt und wo es zu schnell geht.
