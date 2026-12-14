# Rätsel-Baukasten

Rätselideen für eigene Adventures, abgeleitet aus der Struktur von *Baphomets Fluch* (Broken Sword).
Hier steht kein Inhalt des Spiels (keine Texte, Bilder, Musik), sondern nur, **wie** seine Rätsel
gebaut sind, damit man daraus neue, eigene Rätsel machen kann.

## Inhalt

| Datei | Was drin ist |
| --- | --- |
| [`docs/01-mechaniken.md`](docs/01-mechaniken.md) | Wie die Engine Rätsel möglich macht: Gesprächsthemen als Gegenstände, Figur-Thema-Matrix, Ereignisse, Timer, Tod, Weltzustände |
| [`docs/02-baphomets-fluch-1-raetsel.md`](docs/02-baphomets-fluch-1-raetsel.md) | Alle Orte von Teil 1 mit ihren Rätseln, jeweils mit Muster und Belegstufe |
| [`docs/03-raetselmuster.md`](docs/03-raetselmuster.md) | **Die Bibliothek: 24 Rätselmuster** mit Bauplan, „schwerer machen“, „fair halten“ und neuen Beispielen |
| [`docs/04-schwierigkeit.md`](docs/04-schwierigkeit.md) | Schwer, aber fair: Mischregel pro Kapitel, Abhängigkeitsdiagramm, Hinweise, Fairness-Prüfung |
| [`docs/05-detective-joseph-analyse.md`](docs/05-detective-joseph-analyse.md) | Vergleich mit *Detective Joseph*: Statistik, Lücken, Umbau-Beispiele |
| [`vorlagen/raetsel-vorlage.md`](vorlagen/raetsel-vorlage.md) | Blatt zum Ausfüllen pro Rätsel |
| [`vorlagen/kapitel-beispiel.json`](vorlagen/kapitel-beispiel.json) | Beispielkapitel als Abhängigkeitsliste |
| [`werkzeuge/abhaengigkeiten.py`](werkzeuge/abhaengigkeiten.py) | Prüft ein Kapitel: Wellen, Tiefe, Breite, Sackgassen, Mischregel, Mermaid-Diagramm |
| [`werkzeuge/sword1_extrahieren.py`](werkzeuge/sword1_extrahieren.py) | Liest die Namen aus dem ScummVM-Quellcode und schreibt `daten/*.csv` |
| `daten/bs1-*.csv` | 465 Weltzustände, 559 Figur-Thema-Reaktionen (55 Figuren), 52 Gegenstände, 115 Themen, 61 Startpunkte |

## So benutzt man es

1. Kapitel planen: Figuren mit Wunsch, Gewohnheit und Schwäche ausdenken.
2. In [`03`](docs/03-raetselmuster.md) passende Muster aussuchen, mindestens drei Gruppen.
3. Jedes Rätsel mit der [Vorlage](vorlagen/raetsel-vorlage.md) ausfüllen.
4. Das Kapitel als JSON eintragen und prüfen:

```bash
python3 werkzeuge/abhaengigkeiten.py vorlagen/kapitel-beispiel.json
```

```bash
python3 werkzeuge/abhaengigkeiten.py vorlagen/kapitel-beispiel.json --mermaid
```

## Daten neu erzeugen

Die CSV-Dateien kommen aus dem frei verfügbaren Quellcode der ScummVM-Engine `sword1` (GPL), nicht
aus den Spieldateien.

```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/scummvm/scummvm.git
```

```bash
git -C scummvm sparse-checkout set engines/sword1
```

```bash
python3 werkzeuge/sword1_extrahieren.py scummvm/engines/sword1 daten/
```

## Belegstufen

- **Belegt:** steht so im Engine-Code (Zustandsname, Gegenstand, Thema, Startpunkt).
- **Rekonstruktion:** aus den Namen und Erinnerung an das Spiel abgeleitet, wahrscheinlich richtig.
- **Offen:** unklar, muss mit einer Komplettlösung geprüft werden.

Die genauen Lösungsschritte stehen in den Spieldateien, nicht im Engine-Code. Deshalb sind manche
Abläufe Rekonstruktion.

## Nächste Schritte

- Rekonstruktionen und offene Punkte mit einer Komplettlösung abgleichen.
- *Baphomets Fluch 2* ergänzen (die ScummVM-Engine `sword2` enthält keine Namen; nur aus Komplettlösungen möglich).
- Weitere Spiele als Quelle (z. B. *Beneath a Steel Sky*, Freeware).

## Rechtliches

Ausgewertet werden nur Namen und Strukturen aus dem GPL-Quellcode von ScummVM. Spielinhalte
(Texte, Grafiken, Musik, Figuren) werden nicht kopiert. *Baphomets Fluch* / *Broken Sword* ist eine
Marke von Revolution Software; dieses Repository steht in keiner Verbindung dazu.
