# Dialoge Kapitel 1: Die Werkstatt

Deutscher Entwurf mit den deutschen Namen (im Spiel: Elfie, Pip, Stampwell, Sugarplum; siehe README). Maßgeblich
für Spiel und Vertonung sind die englischen Texte in `src/story/` und
[`sprachskript.csv`](sprachskript.csv); Regeln dazu in [`vertonung.md`](vertonung.md).

Format: **Figur:** Text. *Kursiv* sind Regieanweisungen. Bei Gesprächsrätseln steht hinter jeder
Antwortmöglichkeit die Reaktion; ✔ markiert den Weg, der weiterführt.

## Eröffnung (Sockenkammer)

*Ein Berg Socken bis zur Decke. Wichtler sitzt davor und hält zwei Socken hoch, eine rot, eine grün.*

**Wichtler:** Die hier passen zusammen. Beide sind … Socken.
**Knorz:** *(aus dem Vorzimmer, ohne aufzusehen)* Paarweise, Wichtler. Jede Socke hat ein Zeichen auf der Sohle. Stern zu Stern, Glocke zu Glocke. Und gleicher Geruch.
**Wichtler:** Gleicher *Geruch*?
**Knorz:** Zweitausendvierhundert Paar bis zum Mittagsläuten. Ordnung ist das halbe Weihnachten.

*Aus dem Sprachrohr an der Wand: Husten, dann eine tiefe, verschnupfte Stimme.*

**Weihnachtsmann:** Ho … ho … hatschi! Hier spricht der Weihnachtsmann. Ich brauche Hilfe. Heute
noch. Jeder, der etwas kann, kommt sofort in mein Büro.
**Wichtler:** Jeder, der etwas kann! *(springt auf)* Das bin ich!
**Knorz:** Du kannst Socken. Und ohne gestempelten Passierschein kommt niemand an mir vorbei.
Nie-mand.
**Wichtler:** *(leise)* Dann muss ich eben … jemand anders sein.

*Thema „Hilferuf“ im Inventar.*

## Fips (Sockenkammer)

*Eine Geschenkpapierrolle in der Ecke kichert, sobald Wichtler daran vorbeigeht.*

| Aktion | Reaktion |
| --- | --- |
| Rolle ansehen | **Wichtler:** Eine Rolle Geschenkpapier. Sie hat gerade gekichert. Papier kichert nicht. Normalerweise. |
| Mit der Rolle sprechen | **Fips:** *(dumpf)* Hier ist niemand. Nur Papier. Raschel. |
| Rolle nehmen | **Wichtler:** Sie hält sich fest. Von innen. |
| Staubwedel benutzen ✔ | *Fips kichert immer lauter und purzelt heraus.* **Fips:** Hör auf, hör auf! Ich hab mich nicht versteckt, ich hab … Papier getestet. |

**Wichtler:** Fips, der Weihnachtsmann braucht Hilfe. Machst du mit?
**Fips:** Ein Abenteuer? *(überlegt)* Ein sicheres?
**Wichtler:** Ganz sicher. Fast.
**Fips:** Fast ist gut. Fast ist fast ganz.
**Wichtler:** Und du bist der beste Kletterer am Nordpol. Das kann nützlich sein.
**Fips:** Regale, Vorhänge, Weihnachtsbäume. Wenn es nach oben geht, geh ich mit. Nur nicht ins Dunkle. Das Dunkle und ich sind keine Freunde.

*Ab jetzt folgt Fips Wichtler. Fips kann man auf kleine Öffnungen anwenden.*

## Socken-Memory (Minispiel, Sockenberg)

*Klick auf den Sockenberg: Achtzehn Socken liegen verdeckt auf den Dielen, jede in einer anderen Farbe. Auf jeder
Sohle ist ein Zeichen aufgestickt (Stern, Baum, Glocke, Herz, Schneeflocke, Mond, Geschenk, Zuckerstange, Kerze).
Zwei umdrehen; gleiche Zeichen sind ein Paar und kommen weg, sonst drehen sie sich wieder um. „Close“ bricht ab,
der Fortschritt ist dann weg. Code: `src/minispiele/socken.js`, Sätze in `kapitel1.js` (sockenOeffnen).*

**Wichtler:** *(beim ersten Mal)* Jede Socke hat ein kleines Zeichen auf die Sohle gestickt. Stern zu Stern, Glocke zu Glocke. Los geht's.

| Fall | Reaktion |
| --- | --- |
| Zweiter Fehlversuch | **Wichtler:** Die zwei passen nicht. Nicht mal ein bisschen. |
| Fehlversuch, obwohl das Gegenstück schon offen war (jedes zweite Mal) | **Wichtler:** Moment. Das Zeichen hab ich doch gerade gesehen. Wo war das? |
| Jeder sechste Fehlversuch | **Fips** (oder Wichtler allein): Von oben sehen sie alle gleich aus. Das ist das Gemeine. |
| Erstes Paar / fünftes Paar | **Wichtler:** Ein Paar! Knorz wäre stolz. Ein winziges bisschen. / Mehr als die Hälfte! |
| Abbrechen | **Wichtler:** Später. Die Socken laufen nicht weg. |
| Alle neun Paare ✔ | **Wichtler:** Neun Paare! Nur noch zweitausenddreihunderteinundneunzig. **Knorz:** Was raschelt da? Sag mir, dass das keine Maus ist! **Wichtler:** Nur Socken. Und unter den Socken … eine Zuckerstange! **Knorz:** Mäuse sind gegen die Vorschriften. |

## Spieluhr (Ausschusskiste)

**Wichtler:** Eine kaputte Spieluhr. Drinnen klappert etwas. Das Loch ist zu klein für meine Hand.
*(benutzen)* Ich komm mit der Hand nicht rein. Nicht mal mit dem kleinsten Finger.
**Fips:** *(wenn man Fips auf die Spieluhr anwendet)* Ich seh was! Eine Kurbel … und eine Maus! Keine
Angst, sie ist aus Blech.

*Kurbel und Aufziehmaus im Inventar.*

## Knorz ablenken

| Versuch | Reaktion |
| --- | --- |
| Zum Ausgang gehen | **Knorz:** Socken, Wichtler. Die laufen nicht von allein weg. |
| Knorz ansprechen: „Hilferuf“ | **Knorz:** Der Weihnachtsmann braucht Hilfe von Fachkräften. Du bist eine Sockenkraft. |
| Aufziehmaus ohne Kurbel hinlegen | **Wichtler:** Sie liegt nur da. Wie eine Maus, die keine Lust hat. |
| Kurbel auf Maus, dann Maus auf Boden ✔ | *Die Maus surrt quer durchs Vorzimmer.* **Knorz:** EINE MAUS! *(springt auf den Schreibtisch)* Wichtler! Tu was! Nein, tu nichts! Bleib, wo du bist! |

*Blechmaus ansehen: „Eine Maus aus Blech. Sie bewegt sich nicht. Irgendwie muss ich sie zum Laufen bringen.“
(Normale Texte verraten den nötigen Gegenstand nicht mehr; das tun nur die Hinweise.)*

*Knorz steht ab jetzt immer wieder auf dem Tisch und lässt Wichtler aus den Augen, kommt aber beim
Uhrschlag herunter, um zu stempeln. Thema „Knorz und die Maus“ im Inventar.*

## Marzipa (Backstube)

**Marzipa:** Wichtler! Genau dich brauch ich. Probier! *(hält einen Sternkeks hin)* Mein neues Rezept.
Was fehlt?

**Gesprächsrätsel `rezept`** (die Antwort „Zimt“ erscheint erst, wenn man das leere Glas im
Gewürzregal angesehen hat: **Wichtler:** „Zimt“ steht drauf. Drin ist nur Luft, die nach Zimt riecht.)

| Antwort | Reaktion |
| --- | --- |
| „Mehr Zucker.“ | **Marzipa:** Mehr Zucker geht nicht. Dann kleben die Sterne am Himmel fest. |
| „Salz?“ | **Marzipa:** Salz! In Sternkeksen! Du bist ja schlimmer als Knorz. |
| „Schmeckt gut so.“ | **Marzipa:** Das sagt jeder. Ich will die Wahrheit, nicht Höflichkeit. |
| „Zimt.“ ✔ | **Marzipa:** Zimt! *(schlägt sich an die Stirn)* Natürlich! Die letzte Zimtstange liegt da oben auf dem Regal, und ich komm nicht ran. Seit Oktober. |

*Zimtstange angeln mit der Zuckerstange (eigene Hand: „Zu kurz. Ich bin zu kurz. Alles an mir ist
zu kurz.“).*

**Marzipa:** *(nimmt die Zimtstange)* Du bist ein Schatz. Was willst du dafür?
**Wichtler:** *(sieht den Teig)* Ein bisschen Teig?
**Marzipa:** Teig? Zum Naschen? Nimm. Aber knete ihn bald, weicher Teig wird hart, wenn er Luft kriegt.

**Gesprächsrätsel `bart`** (nur mit dem Thema „Knorz und die Maus“):

**Marzipa:** Was war denn das für ein Geschrei vorhin aus dem Vorzimmer?
**Wichtler:** *(Thema „Knorz und die Maus“ zeigen)* Knorz ist wegen einer Blechmaus auf seinen Tisch gesprungen. Die beste Geschichte des Jahres.
**Marzipa:** *(prustet)* Nein! Der große Knorz! Weißt du was? Dafür verrat ich dir auch was. Er kämmt
seinen Bart jeden Morgen hundertmal. Er zählt laut mit. Und wenn ihm jemand sagt, wie schön lockig er
ist, dann vergisst er alles andere. Alles.

*Thema „Knorz' Bart“ im Inventar.*

## Der Stempel

| Versuch | Reaktion |
| --- | --- |
| Stempel nehmen, Knorz sieht hin | **Knorz:** Finger weg. Der Stempel ist Eigentum der Ordnung. Dich behalte ich im Auge. Auch nachher beim Stempeln. |
| Teig auf Stempel, Knorz sieht hin | **Knorz:** Wichtler. Was. Machst. Du. Mit. Teig. Dich behalte ich im Auge. Auch nachher beim Stempeln. |
| Teig auf Stempel beim Uhrschlag ✔ | *Knorz stempelt seine Karte.* **Wichtler:** Ein perfekter Abdruck. Spiegelverkehrt, aber Stempel sind ja auch spiegelverkehrt. |
| Weichen Teigstempel benutzen | **Wichtler:** Zu weich. Der Abdruck verläuft gleich. Er muss hart werden. |
| Teigstempel zu spät in den Ofen | **Marzipa:** Der ist ja ganz zerlaufen! Neuer Teig liegt da, aber beeil dich diesmal. |
| Teigstempel in den Ofen ✔ | **Marzipa:** Ein Lebkuchenstempel! Was für eine Idee. Nimm die Teigreste mit und den hier, der ist zu krumm für den Verkauf. *(Lebkuchen)* |

## Passierschein

**Gesprächsrätsel `passierschein`:**

**Knorz:** *(nimmt das Formular, hält es gegen das Licht, schnuppert)* Gestempelt. Ordnungsgemäß.
Aber … das riecht nach Lebkuchen.

| Antwort | Reaktion |
| --- | --- |
| „Das ist der neue Weihnachtsduft für Formulare.“ | **Knorz:** Es gibt keinen neuen Duft. Ich hätte ihn genehmigt. |
| „Ich hab Hunger.“ | **Knorz:** Hier wird nicht gegessen. Hier wird gestempelt. |
| „Ihr Bart sieht heute besonders lockig aus.“ ✔ (nur mit Thema „Knorz' Bart“) | *Knorz streicht sich durch den Bart.* **Knorz:** Hundertmal. Jeden Morgen. Man sieht es, nicht wahr? *(stempelt ab, ohne hinzusehen)* Na gut. Gestempelt ist gestempelt. Geh schon. |

## Schublade und Lagerkeller (Formular und Laterne)

*Beim Uhrschlag dreht Knorz dem Raum den Rücken zu und stempelt an der Stempeluhr.*

| Versuch | Reaktion |
| --- | --- |
| Schublade, Knorz sitzt | **Knorz:** Finger weg von meiner Schublade! Dich behalte ich im Auge. Auch nachher beim Stempeln. |
| Erwischt im letzten Drittel vor dem Uhrschlag | *Beim nächsten Schlag stempelt Knorz mit dem Blick über die Schulter, Schublade und Stempel bleiben zu.* *(Hinweistext:)* Bong … Bong … kling. Knorz stempelt, aber er schielt dabei über die Schulter zu dir. |
| Zugreifen, während Knorz geht, zurückkommt oder über die Schulter schielt | **Knorz:** Ich seh dich, Wichtler! Finger weg! Heute hab ich Augen im Hinterkopf. |
| Bürotür, während Knorz mit dem Rücken stempelt | **Wichtler:** Auf Zehenspitzen. *(Die Tür quietscht.)* **Knorz:** Das hab ich gehört! Das war die Bürotür. Ohne Passierschein kommt da keiner rein, Wichtler. Auch nicht auf Zehenspitzen. *(beim nächsten Mal: Quietsch macht die Tür, und quietsch macht meine Geduld.)* |
| Bürotür, Knorz sitzt (wiederholt) | **Knorz:** Immer noch kein Passierschein. Immer noch kein Büro. |

*Dauerklicken hilft so nicht: Wer kurz vor dem Schlag noch an Knorz' Sachen war, verpasst dieses
Fenster. Wer das Muster erkannt hat und ruhig vor dem Tisch wartet, verliert nichts.*
| Schublade beim Uhrschlag ✔ | **Wichtler:** Keine Formulare hier drin. Nur ein Schlüssel. „KELLER“ steht auf dem Anhänger. **Fips:** Die Formulare sind bestimmt im Keller. Knorz hebt alles im Keller auf. |
| Kellerschlüssel an der Falltür (Werkstatt) ✔ | **Wichtler:** Klack. Offen. Da unten ist es aber dunkel. |

**Fips:** Da unten ist es dunkel. Ich warte hier oben. Ich warte sehr gut.

*Hinweise gibt Fips im Keller von oben an der Treppe.*

**Wichtler:** Das Kellerfenster ist voller Schnee. *(mit Zuckerstange)* Kratz, kratz … Licht! Kisten, Regale … und eine Laterne!
**Wichtler:** *(Formularkiste)* Passierscheine, Typ W. Knorz hat bis zum Jahr 2600 vorgesorgt. Eins reicht mir.
**Wichtler:** *(Laterne)* Eine alte Laterne ohne Flamme. Eine Laterne ohne Flamme ist immer noch eine halbe Laterne.

## Die große Werkstattuhr

Die Uhr geht richtig: Der erste Schlag fällt um zehn, jeder Schlag ist eine Viertelstunde, zwischen zwei Schlägen
wandert der große Zeiger gleichmäßig weiter. Knorz stempelt bei jedem Schlag. Beim Ansehen liest Wichtler die Uhrzeit
in Worten ab („Die Zeiger sagen Viertel nach zehn.“), kurz vor dem Schlag: „Gleich schlägt sie wieder.“ Beim
Mittagsläuten (zwölf Uhr), solange die Socken noch nicht erledigt sind: **Knorz:** Das Mittagsläuten! Und die Socken,
Wichtler? Zweitausendvierhundert Paar, hab ich gesagt. Nicht vierundzwanzig.

## Wiederholungen und Falsches

Wer dieselbe Frage nochmal stellt (Knorz, Marzipa, Hobel, Feile, Themen), hört vorher einen Satz wie „Das hab ich
dir schon gesagt.“ (`nochmalGefragt`). Dieselbe falsche Antwort bei Marzipas Rezept: „Das hast du schon gesagt.
Es war da auch schon falsch.“ Fast alle Figuren und viele Dinge haben eigene Antworten auf Gegenstände
(z. B. Knorz und der Staubwedel, Marzipa und der Kellerschlüssel, Hobel und die Blechmaus).

## Schluss (Büro des Weihnachtsmanns)

**Weihnachtsmann:** *(im Sessel, Schal bis zur Nase)* Ein Wichtel! Endlich! Wie heißt du?
**Wichtler:** Wichtler.
**Weihnachtsmann:** Wichtler. Gut. Hör zu, Wichtler, heute geht alles schief. Erstens: Das Wunschbuch
ist im Archiv, und Huhu sitzt darauf und gibt es nicht her. Zweitens: Eine Kufe ist gebrochen, und
Amboss hört mich nicht. Und drittens …
**Wichtler:** Drittens?
**Weihnachtsmann:** Zwei reichen für so einen kleinen Wichtel. *(hustet)* Fang an.

## Hinweise von Fips

Bevor Fips dabei ist, überlegt Wichtler selbst laut (Zeilen „ohne Fips“). Danach gibt Fips die Hinweise, auch
wenn er gerade nicht im Bild ist; seine Stimme kommt dann vom Bildrand. Stufe 2 gibt es frühestens 20 Sekunden
Spielzeit nach Stufe 1. Wer vorher nochmal klickt, hört erst „Lass uns erst kurz überlegen.“ als eigenen Satz und
danach noch einmal Stufe 1. Ist nichts mehr offen: „Ich häng auch fest. Lass uns nochmal überall nachsehen.“

| Rätsel | Stufe 1 | Stufe 2 |
| --- | --- | --- |
| `zuckerstange` (ohne Fips) | Knorz will die Socken sortiert haben. Wer weiß, was beim Sortieren auftaucht. | Klick auf den Sockenberg und finde alle Paare. Zwei auf einmal umdrehen, die Zeichen auf den Sohlen müssen gleich sein. |
| `fips` (ohne Fips) | Die Papierrolle hat gekichert. Wer kichert, ist kitzlig. | Womit kitzelt man jemanden in einer Rolle? Mit etwas Weichem, Langem. |
| `kurbel` | In der Spieluhr klappert was. Ich pass da durch. | Wende mich auf die Spieluhr an. |
| `socken_weg` | Knorz hat vor irgendwas Angst. Hast du gesehen, wie er beim Rascheln zusammenzuckt? | Eine Maus, die sich bewegt. Die Blechmaus braucht nur Schwung. |
| `formular` | Knorz’ Schublade. Wenn die große Uhr schlägt, dreht er sich weg. | Warte vor seinem Tisch, bis die Uhr schlägt. Dann schnell die Schublade. Vorher nichts anfassen, sonst behält er dich im Auge. |
| `rezept` | Marzipa will eine ehrliche Antwort. Schnupper mal im Gewürzregal. | Ein Glas ist leer. Das, was drin war, fehlt im Keks. |
| `zimt` | Das Regal ist zu hoch für uns beide. | Etwas Langes mit einem Haken dran. Etwas Gestreiftes. |
| `bart` | Marzipa liebt Neuigkeiten. Und wir haben eine ziemlich gute. | Erzähl ihr, was mit Knorz und der Maus passiert ist. |
| `abdruck` | Wir bräuchten Knorz' Stempel. Oder einen genau wie seinen. | Drück den weichen Teig auf seinen Stempel. Wenn die Uhr schlägt und er sich wegdreht. Vorher nichts anfassen, sonst behält er dich im Auge. |
| `backen` | Weicher Teig hält keine Form. | Was macht Teig hart? Marzipa hat so ein Ding. Ein heißes. |
| `passierschein` | Knorz schnuppert an allem. Er riecht den Lebkuchen. | Er mag nur eins mehr als Ordnung: seinen Bart. |
| `falltuer` | Der Schlüssel ist für den Keller. | Die Falltür ist in der Werkstatt. Benutz den Schlüssel mit ihr. |
| `laterne` | Im Keller ist es dunkel. Das Fenster ist voll Schnee. | Kratz den Schnee weg. Mit etwas Langem. |

## Gemeinsame Reaktionen (alle Kapitel)

Stehen in `src/story/gemeinsam.js` und werden in jedem Kapitel einmal aufgenommen.

| Fall | Reaktion |
| --- | --- |
| Gegenstand passt nicht | **Wichtler:** zufällig eins von: Das passt nicht zusammen. / Nö. / Nicht mal Fips würde das versuchen. / Ich glaub nicht, dass das was bringt. |
| Fips auf etwas Unpassendes | **Fips:** Da kann ich nicht helfen. / Lass mal sehen. Nö. |
| Fips anwenden, Fips ist nicht da | **Wichtler:** Fips ist gerade woanders. |
| Thema auf einen Gegenstand | **Wichtler:** Damit kann man nicht reden. |
| Krummen Lebkuchen jemandem geben | **Wichtler:** Den heb ich auf. Für jemanden, der krumme mag. |
| Wärmflasche an Fips | **Fips:** Oh, warm! Darf ich sie behalten? Nein? Na gut. |
| Sonstiges an Fips | **Fips:** Brauch ich nicht. Behalt du's. |
| Sonstiges an andere Figuren | **Wichtler:** Das hilft mir auch nicht weiter. |
| Brennende Laterne an Fips | **Fips:** Mit der Laterne trau ich mich fast überall hin. Sag einfach, wohin. |

Ausgänge werden beim Ansehen nicht gesprochen; es erscheint nur „→ Name“.
