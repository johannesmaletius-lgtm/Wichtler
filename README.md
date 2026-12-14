# Wichtler

Point-and-Click-Adventure. Ist noch in Arbeit.

Wichtler, der kleinste Wichtel am Nordpol, muss am 24. Dezember dem Weihnachtsmann helfen, damit der
Schlitten in der Nacht abheben kann.

Spielbar unter: https://johannesmaletius-lgtm.github.io/Wichtler/

## Ordner

| Ordner | Inhalt |
| --- | --- |
| [`design/`](design/konzept.md) | Konzept, Figuren, Rätselketten (`kapitel-1.json` … `kapitel-4.json`), Dialoge (`dialoge-kapitel-1.md` … `4`), Spielzeit |
| [`baukasten/`](baukasten/README.md) | Rätsel-Baukasten: 24 Rätselmuster aus der Analyse von *Baphomets Fluch*, Schwierigkeitsregeln, Prüfwerkzeug |

Rätselketten prüfen:

```bash
python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-1.json
```
