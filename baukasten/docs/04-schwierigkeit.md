# Schwierigkeit: kreativ, abwechslungsreich, fair

Wie man aus den Mustern ein Kapitel baut, das schwer ist, ohne unfair zu sein. Grundlage sind
die Beobachtungen aus Baphomets Fluch ([`02`](02-baphomets-fluch-1-raetsel.md)) und die Muster
([`03`](03-raetselmuster.md)).

## Woher Schwierigkeit kommt (und woher nicht)

| Gute Quelle | Schlechte Quelle |
| --- | --- |
| **Einsicht:** Man muss auf eine Idee kommen (Taschentuch auf den Kerzenlöscher) | **Fleiß:** Man muss viel zählen, ordnen, rechnen |
| **Verbindung:** Hinweis und Anwendung liegen an verschiedenen Orten | **Suchen:** Der Hinweis ist klein und versteckt |
| **Breite:** Mehrere Ziele sind gleichzeitig offen, man muss erkennen, welches jetzt geht | **Länge:** eine lange Kette ohne Abzweigung |
| **Zweckentfremdung:** Ein bekannter Gegenstand wird anders benutzt | **Zufall:** Man probiert alles mit allem |
| **Timing mit Regel:** Wer das Muster erkennt, trifft den Moment | **Reaktion:** Wer zu langsam klickt, verliert |

Baphomets Fluch holt seine Schwierigkeit fast nur aus der linken Spalte.

## Mischregel für ein Kapitel

Pro Kapitel bzw. pro Wagen, Raum oder Level mit 4–8 Rätseln:

1. **Mindestens drei Mustergruppen** aus [`03`](03-raetselmuster.md) (A Menschen, B Gegenstände,
   C Welt, D Wege, E Wissen, F Spannung).
2. **Mindestens ein Rätsel aus Gruppe A** (eine Figur wird bewegt, überzeugt, abgelenkt,
   getäuscht).
3. **Höchstens ein Code-, Zahlen- oder Logikrätsel** (Muster 24). Lieber gar keins.
4. **Mindestens ein Gegenstand, der verwandelt oder kombiniert wird** (Gruppe B).
5. **Mindestens ein Gegenstand aus einem früheren Kapitel** wird wieder gebraucht (Muster 10).
6. **Zwei bis drei Ziele gleichzeitig offen**, nicht eine einzige Kette.

Das Werkzeug [`werkzeuge/abhaengigkeiten.py`](../werkzeuge/abhaengigkeiten.py) prüft diese Regeln an
einer Rätselliste.

## Das Abhängigkeitsdiagramm

Jedes Kapitel zuerst als Diagramm planen: Kästchen sind Rätsel bzw. Ziele, Pfeile heißen
„braucht“. Daran sieht man sofort:

- **Tiefe:** längste Kette vom Start bis zum Ziel. Gut: 4–7.
- **Breite:** wie viele Rätsel zu einem Zeitpunkt lösbar sind. Gut: meistens 2–3. Immer 1
  heißt: Schlauch.
- **Zusammenflüsse:** Stellen, an denen zwei Stränge zusammenkommen (Kittel **und** Druckmesser).
  Davon zwei bis drei pro Kapitel.
- **Sackgassen:** Rätsel, die zu nichts führen. Die müssen weg.

## Hinweise ohne Hinweis-Taste

Baphomets Fluch hat keine Tipp-Funktion im Menü. Stattdessen:

1. **Viele Reaktionen:** Jede Figur sagt zu jedem Gegenstand etwas. Falsche Versuche geben
   kleine Fingerzeige.
2. **Scheitern erklärt sich:** Der erste Versuch ohne Requisit sagt, was fehlt.
3. **Partner am Telefon:** Nico kommentiert den Stand, wenn man sie anruft.

Wer trotzdem eine Tipp-Taste will: in drei Stufen (Richtung → Ort → Lösung), und die erste Stufe
klingt wie ein Gedanke der Spielfigur, nicht wie ein Menü.

## Fairness-Prüfung für jedes Rätsel

- [ ] Gibt es **vor** der Lösung einen sichtbaren oder hörbaren Hinweis im Spiel?
- [ ] Sagt ein falscher Versuch etwas Nützliches?
- [ ] Ist jedes benötigte Ding **anklickbar und benannt**, nicht nur ein Pixel?
- [ ] Ergibt die Lösung im Nachhinein Sinn („Klar!“) statt Kopfschütteln?
- [ ] Kann der Spieler nicht in eine Sackgasse geraten (Gegenstand verbraucht, Ort verschlossen)?
- [ ] Ist Zeitdruck kurz, angekündigt und sofort wiederholbar?
- [ ] Muss man nichts zählen oder rechnen, was die Spielfigur auch selbst könnte?
