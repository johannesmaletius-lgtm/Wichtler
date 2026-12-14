# Wichtler

Point-and-Click-Adventure im Pixel-Stil. Kapitel 1 und 2 sind spielbar, Kapitel 3 und 4 sind entworfen.

Wichtler, der kleinste Wichtel am Nordpol, muss am 24. Dezember dem Weihnachtsmann helfen, damit der
Schlitten in der Nacht abheben kann.

Spielbar unter: https://johannesmaletius-lgtm.github.io/Wichtler/

## Spielen

`index.html` im Browser öffnen, über einen Webserver (wegen der JavaScript-Module), zum Beispiel:

```bash
python3 -m http.server 8150
```

Dann `http://localhost:8150/` aufrufen. Kein Build-Schritt, keine Abhängigkeiten.

| Steuerung | |
| --- | --- |
| Klick | gehen, benutzen, reden |
| Rechtsklick, am Tablet lange drücken | ansehen |
| Gegenstand unten anklicken, dann auf etwas anderes | zusammen benutzen |
| Klick auf Wichtler oder Fips | Hinweis (zweistufig) |
| Doppelklick auf einen Ausgang | sofort wechseln |
| Leertaste / Escape / M | Text weiter / Auswahl aufheben / Ton aus |

Der Spielstand wird automatisch im Browser gespeichert.

Zum Testen gibt es URL-Schalter, kombinierbar: `?debug` zeigt Klickflächen und die Zeit bis zum
nächsten Uhrschlag, `?schnell` verkürzt die Sprechblasen, `?uhr=20` lässt die große Uhr alle
20 Sekunden schlagen statt alle 90, `?kapitel=2` startet ein neues Spiel direkt in Kapitel 2.
Beispiel: `http://localhost:8150/?debug&schnell&uhr=20&kapitel=2`.
`node tools/durchlauf-kapitel-1.js` und `node tools/durchlauf-kapitel-2.js` spielen die Kapitel automatisch durch.
`node tools/dialogtest.js` probiert in jedem Spielstand beider Kapitel alle Flächen, Gegenstände und
Gesprächszweige aus und meldet Dialogfehler (dauert einige Minuten).

## Ordner

| Ordner | Inhalt |
| --- | --- |
| [`src/`](src/main.js) | Spiel: Engine (`engine/`), Pixel-Grafik in Code (`art/`), Kapitel mit Rätseln und Dialogen (`story/`) |
| [`design/`](design/konzept.md) | Konzept, Figuren, Rätselketten (`kapitel-1.json` … `kapitel-4.json`), Dialoge (`dialoge-kapitel-1.md` … `4`), Spielzeit |
| [`baukasten/`](baukasten/README.md) | Rätsel-Baukasten: 24 Rätselmuster aus der Analyse von *Baphomets Fluch*, Schwierigkeitsregeln, Prüfwerkzeug |

Rätselketten prüfen:

```bash
python3 baukasten/werkzeuge/abhaengigkeiten.py design/kapitel-1.json
```
