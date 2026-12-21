# Wichtler

Point-and-Click-Adventure im Pixel-Stil. Alle vier Kapitel sind spielbar.

Das Spiel ist auf Englisch. Die Sätze sind für eine KI-Vertonung geschrieben: keine Regieanweisungen
in Sternchen, keine Ziffern, keine Großbuchstaben-Rufe, Lautmalerei nur, wo eine Stimme sie sprechen kann.

Wichtler (im Spiel Elfie), die kleinste Wichtelin am Nordpol, muss am 24. Dezember dem Weihnachtsmann helfen, damit der
Schlitten in der Nacht abheben kann.

Im englischen Spiel heißen die Figuren anders, damit die Namen englisch klingen:

| Entwurf (deutsch) | Im Spiel |
| --- | --- |
| Wichtler | Elfie (Spieltitel) |
| Fips | Pip |
| Oberwichtel Knorz | Head Elf Stampwell |
| Bäckerin Marzipa | Sugarplum |

Die übrigen Figuren hatten schon englische Namen: Santa, Anvil (Amboss), Hoohoo (Huhu), Mister Frost,
Polka, Grumblebeard (Brummbart), Chisel und Rasp (Hobel und Feile), Nora.
Im Code und in den Entwürfen unter `design/` stehen weiter die deutschen Namen (`'wichtler'`, `'fips'` …).

Spielbar unter: https://johannesmaletius-lgtm.github.io/Wichtler/

## Spielen

`index.html` im Browser öffnen, über einen Webserver (wegen der JavaScript-Module), zum Beispiel:

```bash
python3 -m http.server 8150
```

Dann `http://localhost:8150/` aufrufen. Kein Build-Schritt, keine Abhängigkeiten.

Das Menü (Knopf oben links oder Escape) springt zu jedem Kapitel und vor jedes Rätsel und hat
Lautstärkeregler für Musik, Effekte und Stimmen. Die Spielstände vor den Rätseln stehen in
`src/story/sprungpunkte.js`; nach Änderungen an Rätseln mit `node tools/sprungpunkte.js` neu erzeugen
(braucht den lokalen Server, dauert etwa 9 Minuten).

Jedes Kapitel hat seinen eigenen Song (`musik/`, mit ElevenLabs erzeugt), der in Schleife läuft und beim
Kapitelwechsel übergeblendet wird. Die Steuerung steht in `src/engine/klang.js`. Pythons `http.server`
kann in Audiodateien nicht springen, daher hakt dort die Schleife; mit `npx http-server -p 8150` und auf GitHub
Pages läuft sie sauber.

| Steuerung | |
| --- | --- |
| Klick | gehen, benutzen, reden |
| Rechtsklick, am Tablet lange drücken | ansehen |
| Gegenstand unten anklicken, dann auf etwas anderes | zusammen benutzen |
| Klick auf Elfie (Wichtler) oder Pip (Fips) | Hinweis (zweistufig) |
| Doppelklick auf einen Ausgang | sofort wechseln |
| Klick / Leertaste auf eine Sprechblase | erst ganzen Satz zeigen, dann weiter |
| Escape / M | Auswahl aufheben / Ton aus |

Das Spiel hat keine Sprachaufnahmen. Sätze erscheinen Buchstabe für Buchstabe, und jede Figur „plappert“ dazu
in ihrer eigenen Stimme: ein kurzer Ton pro Silbe, erzeugt mit WebAudio, ohne Sounddateien
(`STIMMEN` in [`src/engine/klang.js`](src/engine/klang.js)). Der Erzähler bleibt stumm, die Tiere geben
pro Wort einen Laut (Eulenruf, Knurren, Schnauben). Mit `?schnell` steht jeder Satz sofort ganz da.

Abwechslung: Fast jeder Satz, der öfter fallen kann (Ansehen, Benutzen, Fehlversuche, Antworten), hat in
[`src/story/varianten.js`](src/story/varianten.js) zwei andere Fassungen. Beim ersten Mal kommt der Satz aus dem Code,
danach wechselt das Spiel durch, nie zweimal hintereinander derselbe (`Spiel.variante` in `src/engine/spiel.js`, gemerkt
im Spielstand). `ZUFALL` in `gemeinsam.js` wiederholt sich ebenfalls nie direkt. Fehlversuche bekommen meist einen Witz zu
genau dem benutzten Gegenstand, und mit allen sprechenden Figuren kann man über „Let's chat for a bit.“ plaudern
(Witz, Lieblingssache an Weihnachten, Geheimnis, Rat). Diese Sätze stehen in [`src/story/witze.js`](src/story/witze.js).

Jedes Kapitel hat ein Minispiel (Code in [`src/minispiele/`](src/minispiele)): Kapitel 1 Socken-Memory am
Sockenberg (gefundene Paare fliegen auf die Wäscheleine, Serien werden gelobt), Kapitel 2 Drechseln für Anvil in der
Schmiede (drei Holzteile mit bis zu drei Sternen je Teil, Sterne merkt sich das Spiel; vom ganzen Klotz aus in vielen Zügen mit vier Werkzeugen auf die Linie herunterarbeiten: Schruppröhre, Röhre, Schrägmeißel, Schleifpapier; die Schneide sitzt genau am Zeiger, ohne Führung), Kapitel 3 ein dunkles Labyrinth
im Stall (Pip sucht mit der Laterne Brot und Riegel, nebenbei fünf Christbaumkugeln; Mäuse flüchten vor dem Licht),
Kapitel 4 der Heimflug als Ausweich-Spiel hoch über den Wolken (Polarnacht, kein Boden) mit Sternen zum Einsammeln (Pfeiltasten/A-D oder Tippen links/rechts). Minispiele sind Ansichten (`g.overlay`) mit `takt`, `taste` und `loesen`; in Tests löst
`wichtler.minispielLoesen()` das offene Minispiel sofort (nur lokal).

Der Spielstand wird automatisch im Browser gespeichert. Die Rätselzeiten fertiger Kapitel bleiben auch nach „Next“ und „New game“
erhalten; auslesen in der Browser-Konsole mit `console.table(wichtler.zeiten())` (mehr in
[`design/spielzeit.md`](design/spielzeit.md#messen)).

Zum Testen gibt es URL-Schalter, kombinierbar. Sie wirken nur lokal (`localhost`, `127.0.0.1` oder als
Datei geöffnet), auf der veröffentlichten Seite werden sie ignoriert: `?debug` zeigt Klickflächen und die Zeit bis zum
nächsten Uhrschlag, `?schnell` verkürzt die Sprechblasen, `?uhr=20` lässt die große Uhr alle
20 Sekunden schlagen statt alle 90, `?kapitel=2`, `?kapitel=3` oder `?kapitel=4` startet ein neues Spiel direkt in diesem Kapitel.
Beispiel: `http://localhost:8150/?debug&schnell&uhr=20&kapitel=2`.
`node tools/durchlauf-kapitel-1.js` bis `-4.js` spielen die Kapitel automatisch durch (Server auf Port 8150, anderer Port mit `PORT=…`).
`node tools/durchlauf-komplett.js` spielt das ganze Spiel am Stück von Kapitel 1 bis 4 durch und klickt
dazwischen auf „Weiter: Kapitel N“. Er nimmt die Schritte aus den vier Kapitel-Durchläufen.
`node tools/angriffe-kapitel-1.js` greift Kapitel 1 mit den Tricks aus der Fehlersuche an (Doppelklick,
Neuladen mitten im Gespräch, Dauerklicken auf Knorz' Schublade) und muss überall „ok“ melden
(Bericht: [`design/fehlersuche.md`](design/fehlersuche.md)).
`node tools/angriffe-kapitel-3.js` greift Kapitel 3 mit bekannten Tricks an (Dauerklicken, Neuladen mitten in
einer Szene, Klicks während des Laufens) und prüft, dass alle abgewehrt werden; Hintergrund in
[`design/fehlersuche.md`](design/fehlersuche.md).
`python3 tools/sprachskript.py` schreibt alle gesprochenen Sätze mit Sprecher nach
[`design/sprachskript.csv`](design/sprachskript.csv) (Vorlage für die Vertonung) und zählt die Zeichen pro Stimme.
Es liest den Sprecher aus dem Code (`g.sag('fips', …)`, Paare `['knorz', …]`, `ansehen` = Wichtler) und bricht
mit „Fehler“ ab, wenn ein Satz keinem Sprecher sicher zuzuordnen ist. Gegenprobe gegen das echte Spiel:
`SAETZE=saetze.txt node tools/durchlauf-komplett.js <Bilderordner>`, dann
`python3 tools/sprachskript.py --pruefe saetze.txt` – jeder im Durchlauf gesagte Satz muss im Skript stehen.
Regeln für die Vertonung: [`design/vertonung.md`](design/vertonung.md).
`python3 tools/sternenkarte.py` prüft, dass das Kopfrätsel in Kapitel 4 genau eine Lösung hat.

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
