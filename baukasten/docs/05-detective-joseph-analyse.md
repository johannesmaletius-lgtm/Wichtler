# Detective Joseph im Vergleich

Analyse der 24 Wagen aus *Detective Joseph* (Lösungstabellen im README des Spiels) mit den Mustern aus
[`03`](03-raetselmuster.md) und der Mischregel aus [`04`](04-schwierigkeit.md).

## Befund in Zahlen

| Rätselart | Wagen | Anzahl |
| --- | --- | --- |
| Endet in Zahlen-/Buchstabenschloss | 1–8, 10, 12–22 | **20 von 24** |
| Ordnen/Sortieren (Anhänger, Briefe, Karten, Kerzen, Filmbilder, Negative, Schlüssel, Modellbahn …) | 2, 3, 6, 8, 13, 15, 18, 19, 24 | 9 |
| Rechnen/Zählen (Zahlenquadrat, Waage, Kasse, Strichliste, Summe, Druckräder, Fahrtenschreiber) | 1, 2, 4, 7, 17, 21, 22 | 7 |
| Klassisches Logikrätsel (Hanoi, Umfüllen, Spiegelstrahl, Sicherungen) | 2, 9, 10, 17 | 4 |
| Wort-/Kreuzworträtsel, Geheimschrift | 3, 10, 14 | 3 |
| Figur wird bewegt, überzeugt, abgelenkt (Gruppe A) | 4 (Bruno etwas sagen), 22 (Beweise zeigen) | **2** |
| Gegenstand wird verwandelt/zweckentfremdet (Gruppe B) | 1 (Batterie, Messer), 5 (Blatt + Stricknadel), 13 (Abrieb + Laterne) | 3 |
| Welt hat eigene Regeln (Gruppe C) | 1, 4, 5, 6, 9, 11, 24 (Tunnel/Quietschen) | 7 |

Zum Vergleich Baphomets Fluch 1 ([`02`](02-baphomets-fluch-1-raetsel.md)): **kein einziges
Zahlenschloss**, ein Kopfrätsel (Schachbrett) im ganzen Spiel, und in fast jedem Ort ein Rätsel,
bei dem eine Figur bewegt werden muss.

## Was gut ist (behalten)

- **Der Zug als Uhr:** Tunnel, Quietschen und Runden sind eine echte Weltregel (Muster 13/14).
  Wagen 5 (Schublade nur beim Quietschen öffnen) und Wagen 11 (Uhren stellen, Ruf abwarten) sind
  genau die Art Rätsel, die Baphomets Fluch auch hat.
- **Wagen 5, Blatt unter die Tür + Stricknadel:** reines Muster 9 (Reichweite verlängern), sehr gut.
- **Wagen 13, Abrieb + Laterne:** Gegenstand mit Zustand (Muster 11).
- **Wagen 22, Beweise zeigen:** Muster 3 (Zeigen statt benutzen) als Höhepunkt.
- **Wagen 1, Kamera kopfüber:** eine Wahrnehmungsfalle, die man selbst entdeckt.

## Was fehlt

1. **Eine Antwortform dominiert.** Fast jede Kette endet am Tastenfeld. Der Spieler lernt:
   „Ich suche vier Ziffern.“ Das macht die Rätsel austauschbar.
2. **Figuren sind Auskunftsschalter.** Bruno, Ilse, Barkeeper, Herr Tick, Herr Moll, Heizer und Mira
   geben Hinweise, aber man muss sie kaum *bewegen*: niemand wird abgelenkt, getäuscht, bestochen,
   überredet oder gegeneinander ausgespielt.
3. **Fleiß statt Einsicht.** Sortieren, Zählen und Rechnen sind schwer, weil sie lange dauern, nicht
   weil man auf eine Idee kommen muss.
4. **Jeder Wagen ist eine geschlossene Kiste.** Gegenstände wandern zwar mit, werden aber selten in
   einem *anderen* Wagen für etwas Neues gebraucht. Es gibt keine Tauschketten über Wagen hinweg.
5. **Ein Strang pro Wagen.** Meist ist zu jedem Zeitpunkt nur ein Schritt möglich (Schlauch).

## Umbau-Beispiele mit den vorhandenen Figuren

Jeweils: was heute da ist → wie es mit einem Muster aussehen könnte. Die Codes fallen dabei weg.

| Wagen | Heute | Umbau | Muster |
| --- | --- | --- | --- |
| 4 Speisewagen, Bruno | Glas zuordnen, Kasse 7 × 14 + … = 122 | Bruno lässt niemanden an die Kasse. Den Kakaotopf auf den Herd stellen: Er kocht beim nächsten Quietschen über, Bruno rennt hin, man nimmt die Rechnung. | 1 Ablenkung, 14 Vergänglicher Zustand |
| 7 Barwagen, Barkeeper | Strichliste rechnen → 1926 | Herr K. redet nur mit dem Barkeeper. Schürze vom Haken umbinden, Tablett nehmen, an seinen Tisch: Er hält einen für den Kellner und spricht weiter. Seinen nassen Bierdeckel einstecken, der Abdruck des Glases zeigt später etwas. | 2 Verkleidung, 7 Abdruck |
| 5 Schlafwagen, Oma Ilse | Datum → 2412 | Ilse schlafwandelt jede Runde zum Fenster und zurück (Routine). Nur dann ist ihr Bett frei, um in den Bettkasten zu sehen. Das gefundene Foto *ihr zeigen* statt einen Code zu tippen, dann erzählt sie. | 13 Routine, 3 Zeigen |
| 2 Gepäckwagen | Türme von Hanoi, Waage → 173 | Ein Hund liegt auf dem Koffer und knurrt. Wurst aus dem Speisewagen (Wagen 4) holen, ins Gepäcknetz werfen: Der Hund springt hinterher. | 12 Tier, 4 Gefallen über Wagen hinweg |
| 17 Gewächshaus | Umfüllen 3 l + 5 l → 4 l | Die Kannen bleiben, aber die Rose braucht *warmes* Wasser: Kanne an den Kessel in Wagen 21 halten und zurück, bevor sie abkühlt. | 11 Gegenstand mit Zustand, 23 Zeitfenster |
| 21 Kesselwagen, Heizer | Druckräder −8/−5/+3 | Der Heizer lässt keinen an den Spind. Er isst bei jedem Tunnel sein Brot und dreht sich weg. Wer ihm vorher etwas über die Weichen erzählt (Thema aus Wagen 18), bringt ihn dazu, zur Lok zu gehen. | 13 Routine, 21 Thema als Schlüssel |
| 12 Musiksalon, Herr Moll | Notenkreuze → HASE | Moll spielt nicht ohne seine Stimmgabel. Die liegt im Fundbüro (Wagen 6), aber dort gibt man sie nur gegen den Fundschein heraus, und den bekommt nur, wer die Gabel beschreiben kann: Moll fragen. | 4 Tauschkette, 20 Information öffnet |
| 15/20 Mira | Zuordnen, Datum → 0711 / 2512 | Mira ist klein: Sie passt durch die Paketluke, an die Joseph nicht kommt. Erst muss man ihr Vertrauen gewinnen (ihr etwas Gefundenes zurückgeben). | 6 Partner als Werkzeug, 4 Gefallen |
| 23 Wartungsgang | Kreidezeichen folgen | Der Gang hat einen Außenweg: aus dem Fenster aufs Dach, wenn der Zug im Tunnel ist, wäre das tödlich. Also zwischen zwei Tunneln. | 17 Außenweg, 23 Gefahr mit Zeitfenster |

## Gesprächsthemen statt Notizbuch

Detective Joseph hat ein Notizbuch, das nur nachliest. In Baphomets Fluch ist jede Erkenntnis ein
**Thema**, das man jeder Figur vorlegen kann (115 Themen, 559 Figur-Thema-Reaktionen, siehe
[`daten/`](../daten/)). Umbau: Jeder Notizbuch-Eintrag wird zu einem Thema, das man Figuren zeigen
kann. Neue Rätsel entstehen dann fast von selbst: „Wer reagiert auf ‚Weiche 7‘?“

## Lehren für das nächste Spiel

1. Kein Tastenfeld als Standardausgang. Ein Kapitel öffnet sich, weil eine **Figur** etwas tut
   oder ein **Weg** frei wird, nicht weil eine Zahl stimmt.
2. Jede Figur bekommt einen **Wunsch**, eine **Gewohnheit** und eine **Schwäche**. Daraus entstehen
   die Rätsel um sie (Gefallen, Routine, Ablenkung).
3. Jeder Gegenstand bekommt **mindestens zwei Einsätze**, davon einer zweckentfremdet.
4. Kapitel als Abhängigkeitsdiagramm planen und mit
   [`werkzeuge/abhaengigkeiten.py`](../werkzeuge/abhaengigkeiten.py) prüfen.
5. Den Zug als Uhr behalten. Das ist die stärkste Idee aus Detective Joseph.
