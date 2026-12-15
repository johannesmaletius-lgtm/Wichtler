# Dialoge Kapitel 3: Polka und die Nacht

Deutscher Entwurf mit den deutschen Namen (im Spiel: Elfred, Pip, Stampwell, Sugarplum; siehe README). Maßgeblich
für Spiel und Vertonung sind die englischen Texte in `src/story/` und
[`sprachskript.csv`](sprachskript.csv); Regeln dazu in [`vertonung.md`](vertonung.md).

## Umsetzung im Spiel (Stand Kapitel 3 spielbar)

Beim Bauen festgelegt; die Texte im Spiel stehen in `src/story/kapitel3.js`, die Bilder in
`src/art/orte3.js`.

- **Karte am Nordpol:** Der Stallhof ist die Mitte. Links geht es in die Werkstatt (dieselbe wie in
  Kapitel 1, jetzt in der Abenddämmerung), rechts zu den Felsen unter dem Nordlicht.
- **Stall:** Erst muss Fips gefragt werden, ob er durchs Heubodenfenster klettert (Fips aufs Fenster);
  er hat Angst im Dunkeln. Danach die brennende Laterne am Heubodenfenster, an der Tür oder an Fips
  benutzen. Fips klettert hinein und schiebt den Riegel auf. Vorher sagt die Laterne an der Tür „Licht
  hilft nicht gegen einen Riegel“, am Fenster „Für jemand Kleinen wär das Fenster gerade richtig“.
- **Glöckchen:** Es hängt am Pendel. Greifen geht nur in den ersten gut drei Sekunden nach dem
  Uhrschlag, solange das Pendel steht; sonst zieht Wichtler die Hand zurück. Es zählt der Moment des
  Klicks, nicht die Ankunft am Pendel. Nach einem Fehlgriff passt Knorz auf (er schaut nach vorn statt
  zur Uhr), ein Drittel eines Uhrschlag-Abstands lang (30 Sekunden). Wer in der Zeit wieder hingreift,
  wird gesehen, und die Wache beginnt von vorn. Dauerklicken hilft deshalb nicht: Man muss warten, bis
  Knorz wieder zur Uhr schaut, und dann den Schlag abpassen. Ab dem nächsten Schlag fehlt das „Kling“, und Knorz ruft
  „WICHTLER!“ (der Uhrschlag ist nur am Nordpol zu hören, nicht im Haus).
- **Kompass und Moos:** Den Glückshammer bei den Felsen ansehen. Am Felsen oder Moos benutzt, liest
  Wichtler den Kompass nur, wenn er schon weiß, dass einer im Griff steckt (Hammer irgendwo angesehen
  oder den Weihnachtsmann nach Norden gefragt); sonst macht es nur „Klong“.
  Danach markiert ein kleines „N“ das Nordmoos im Schatten rechts. Süd- und Ostmoos nimmt Wichtler
  nicht, und das Nordmoos erst nach dem Kompass.
- **Polka:** Moos und Glöckchen werden im Inventar zur **Lockglocke** kombiniert (Moos ans Glöckchen
  gebunden). Moos oder Glöckchen allein locken Polka nur einen Schritt; die Lockglocke an Polka bringt
  sie zum Schlitten. Danach kurzer Flug über die Werkstatt (etwa 9 Sekunden), weiter aufs Dach.
- **Dach:** Das Glöckchen an Polka oder am Schlitten läuten, als würde Polka rufen: Er dreht sich um,
  und Wichtler rutscht in den Kamin. Direkt vor ihm, am Kamin oder an Wichtler und Fips geläutet, sieht
  er, wer klingelt, und verrät dabei: „Für Polka lass ich alles stehen.“
- **Hund:** Er liegt zwischen Kamin und Zimmer. Solange er wach ist, knurrt er, sobald Wichtler zu
  weit ins Zimmer geht, und Wichtler springt zurück in den Kamin. Kurbel an der Spieluhr: 60 Sekunden
  Musik, der Hund schläft. Die Kurbel steckt so lange in der Spieluhr. Läuft die Musik aus, wacht er
  auf, Wichtler muss zurück zum Kamin und bekommt die Kurbel wieder.
- **Kind:** Wer zum ersten Mal am schlafenden Hund vorbei ins Zimmer geht, weckt das Kind. Es ruft
  von oben, und man hat 10 Sekunden, um hinter den Vorhang zu kommen (Klick auf den Vorhang). Sonst
  sieht es fast etwas, und Wichtler landet wieder im Kamin. Versteckt legt das Kind ein Holzscheit
  aufs Feuer und geht wieder schlafen. Ab da schläft der Hund am warmen Feuer dauerhaft, und die
  Kurbel kommt zurück. Damit ist auch der Kamin heiß, deshalb geht es später über den Balkon.
- **Geschenk und Wunschzettel:** Unter dem Baum liegt ein Paket „Für Nora“ (eine Puppe). In der
  dunklen Küche zeigt die Laterne den Wunschzettel am Kühlschrank (Thema „Noras Wunschzettel“). Erst mit
  Paket und Zettel lässt sich im Wunschbuch die krakelige Zeile lesen: Sternenprojektor.
- **Sack und Umpacken:** Im Geschenkesack neben dem Kamin findet Fips den Sternenprojektor. Puppe und
  Projektor kombinieren: Wichtler packt im alten Papier um. Das richtige Geschenk kommt unter den Baum,
  die Puppe soll in den Sack zurück.
- **Balkon:** Die Balkontür neben dem Vorhang ist zugefroren. Mit der Wärmflasche taut sie für
  45 Sekunden auf, dann friert sie wieder zu (man kann sie erneut auftauen). Geht man mit dem Geschenk
  unter dem Baum durch die offene Tür, kommt die Schlussszene: Der Schlitten sinkt zum Balkon herunter.
- **Hinweise:** Fips gibt zum jeweils nächsten offenen Schritt einen Hinweis in zwei Stufen, erst
  vage, dann genau. Die zweite Stufe kommt frühestens 20 Sekunden Spielzeit nach der ersten; wer
  vorher wieder fragt, hört erst „Lass uns erst kurz überlegen.“ als eigenen Satz und dann die erste Stufe noch einmal. Die Texte stehen in
  `TIPPS` in `src/story/kapitel3.js`.
- **Neuladen:** Polka, die Kurbel und der Abstieg in den Kamin werden auf einmal gespeichert. Wer
  mitten in einer Szene neu lädt, kommt dort weiter (Abflug vom Stall, Rutsche vom Dach), und
  `fortsetzen` repariert halbe Spielstände (fehlende Kurbel oder fehlendes Glöckchen, halbes Verstecken).

## Eröffnung (Stall, von außen)

*Dämmerung. Der Schlitten steht im Hof, glänzend, mit neuer Kufe. Die Stalltür ist zu.*

**Weihnachtsmann:** Polka! Pooolka! *(zu Wichtler)* Seit heute früh. Sie kommt nicht raus. Sie frisst
nicht. Der Stall ist dunkel, die Laternen sind ausgegangen, und die Tür klemmt seit dem Frost.
**Wichtler:** Was mag Polka denn?
**Weihnachtsmann:** Moos. Aber nur von der Nordseite. Und Glöckchen. Sie folgt jedem Glöckchen.
Früher hatte sie eins am Geschirr, aber Knorz hat es für die Werkstattuhr beschlagnahmt. Ordnung.

## Glöckchen (Werkstatt, Uhrwerk)

| Versuch | Reaktion |
| --- | --- |
| Glöckchen nehmen, Pendel schwingt | **Wichtler:** *(zieht die Hand zurück)* Das Pendel hätte mir fast die Mütze abgeschlagen. **Knorz:** Finger weg von der Uhr! … *(beim zweiten Mal)* Schon wieder! Ab jetzt hab ich dich im Auge. |
| Nochmal greifen, während Knorz aufpasst | **Knorz:** Finger. Weg. Von. Der. Uhr. *(oder:)* Ich zähle. Deine Finger auch. **Wichtler:** Solange er herguckt, wird das nichts. Ich warte, bis er wieder zur Uhr schaut. |
| Knorz ansehen, während er aufpasst | **Wichtler:** Knorz zählt nicht. Knorz guckt. Mich. Ganz genau. |
| Knorz fragen | **Knorz:** Das Glöckchen gehört zur Uhr. Die Uhr gehört zur Ordnung. Die Ordnung gehört mir. |
| Beim Uhrschlag nehmen ✔ | *Für einen Moment steht das Pendel still.* **Wichtler:** Jetzt! *(Kling.)* |

**Knorz:** *(beim nächsten Schlag, ohne Glöckchen)* … Bong. Bong. *(stutzt)* Warum macht meine Uhr
„Bong“ und nicht „Bong-kling“? WICHTLER!
*(Aber Wichtler ist schon weg.)*

## Kompass und Moos

| Versuch | Reaktion |
| --- | --- |
| Hammer an einen Felsen, ohne vom Kompass zu wissen | **Wichtler:** Klong. Der Felsen hat nicht mal einen Kratzer. Amboss hat mir den Hammer bestimmt nicht zum Felsenklopfen mitgegeben. |
| Hammergriff ansehen ✔ | **Wichtler:** Ambosses Glückshammer. Im Griff steckt ein kleiner Kompass. Amboss wollte immer wissen, wo Norden ist, auch beim Hämmern. |
| Moos an der Südseite der Felsen | **Wichtler:** Moos. Aber Polka will nur Nordmoos. Sie merkt das. |
| Mit Kompass an die Felsen ✔ | **Wichtler:** Norden ist … da. Und da ist auch das dickste Moos. Natürlich. |

## Stall (Heuboden)

**Fips:** Ich soll da rein? In den dunklen Stall? Über den Heuboden? Allein?
**Wichtler:** Mit Laterne.
**Fips:** *(nimmt die Laterne, atmet tief)* Mit Laterne ist es nur ein Stall. Ohne ist es ein Maul.

*Fips klettert durchs Heubodenfenster. Klack, der Riegel geht auf.*

| Versuch, bevor Fips gefragt wurde | Reaktion |
| --- | --- |
| Laterne an die Tür | **Wichtler:** Licht hilft nicht gegen einen Riegel. Der ist innen. Da müsste jemand rein, der überall durchpasst. |
| Laterne ans Fenster | **Wichtler:** Hinleuchten kann ich da oben. Hinklettern nicht. Für jemand Kleinen wär das Fenster gerade richtig. |
| Laterne an Fips | **Fips:** Mit der Laterne trau ich mich fast überall hin. Sag mir nur, wohin. |

| Versuch | Reaktion |
| --- | --- |
| Polka ansprechen | *Polka dreht sich zur Wand.* |
| Moos hinhalten | *Polka schnuppert, kommt einen Schritt näher, bleibt stehen.* |
| Glöckchen läuten | *Polka hebt den Kopf, sieht sich um, bleibt aber im Stall.* |
| Moos und Glöckchen (Moos ans Geschirr, dann läuten) ✔ | *Polka trabt hinaus, frisst im Gehen und steht vor dem Schlitten.* |

**Weihnachtsmann:** *(nimmt die Zügel)* Wichtler. Steig ein. Du kommst mit.
**Wichtler:** Ich?
**Weihnachtsmann:** Wer ein Rentier aus dem Stall bekommt, bekommt auch Geschenke in einen Kamin.

*Abflug. Kurze Szene: Lichter der Werkstatt unter ihnen, Nordlicht, Polkas Glöckchen.*

## Erstes Haus (Dach)

**Weihnachtsmann:** *(steckt mit dem Bauch im Kamin)* Uff. Der war letztes Jahr breiter.
**Wichtler:** Oder Sie waren schmaler.
**Weihnachtsmann:** Der war breiter. *(zieht sich heraus)* Ich mach's nochmal, mit Anlauf.

**Gesprächsrätsel / `ablenken`:**

| Versuch | Reaktion |
| --- | --- |
| „Darf ich runter?“ | **Weihnachtsmann:** Ein Wichtel allein im Kamin? Niemals. Ich lass dich keine Sekunde aus den Augen. Höchstens, wenn Polka ruft. |
| „Sie passen nicht.“ | **Weihnachtsmann:** Ich passe immer. Seit vierhundert Jahren. |
| Glöckchen vor dem Weihnachtsmann läuten | **Weihnachtsmann:** Polka? … Ach, das bist ja du. Für einen Moment dachte ich, Polka ruft. Für Polka lass ich alles stehen. |
| Glöckchen am Kamin, an Wichtler oder Fips | **Weihnachtsmann:** *(dreht sich kurz um)* Ach, du bist das, Wichtler. Ich hab dich im Auge. |
| Glöckchen bei Polka oder am Schlitten läuten ✔ | **Weihnachtsmann:** Polka? *(dreht sich zum Schlitten um)* Was ist, Mädchen? Hast du was gesehen? |

*Wichtler und Fips rutschen in den Kamin.*

## Im Haus

*Ein großer Hund liegt vor dem Kamin. Er hebt den Kopf und knurrt.*

| Versuch | Reaktion |
| --- | --- |
| Am Hund vorbei | *Knurren, dann ein Wuff.* **Wichtler:** *(springt zurück in den Kamin)* Nein. Nein, nein. |
| Spieluhr auf dem Regal ansehen | **Wichtler:** Eine Spieluhr. Genau wie unsere, nur heil. Die Kurbel fehlt. |
| Kurbel an Spieluhr ✔ | *Leise Musik. Der Hund legt den Kopf auf die Pfoten und schläft ein.* |

*Die Spieluhr läuft 60 Sekunden. Wenn sie ausläuft, wacht der Hund auf, und Wichtler muss zurück
zum Kamin. Danach kann man sie wieder aufziehen.*

**Fips:** *(flüsternd)* Er schnarcht. Hunde, die schnarchen, beißen nicht. Glaub ich.

*Wenn die Musik endet, zieht Wichtler die Kurbel wieder ab.* **Wichtler:** Ich hab die Kurbel wieder mitgenommen. Die gehört uns. Wir leihen sie nur aus.*

## Wohnzimmer und Küche

*Eine Kinderzimmertür steht einen Spalt offen. Eine Stimme: „Mama? Ist da wer?“*

| Versuch | Reaktion |
| --- | --- |
| Weitergehen | *Schritte von oben.* **Fips:** Versteck dich! Versteck dich! |
| Hinter den Vorhang ✔ | *Ein Kind kommt im Schlafanzug, sieht sich um, gähnt, geht zurück.* **Kind:** … Ich hab doch Glöckchen gehört. |

| Versuch (Küche) | Reaktion |
| --- | --- |
| Kühlschrank ansehen | **Wichtler:** Ein Zettel. Zu dunkel zum Lesen. |
| Laterne auf Zettel ✔ | **Wichtler:** „Lieber Weihnachtsmann, ich will keine Puppe mehr.“ **Wichtler:** „Ich will einen Kasten mit echten Sternen drin. Deine Nora.“ **Wichtler:** Ein Kasten mit Sternen? **Fips:** Keine Puppe mehr? Aber unterm Baum liegt eine Puppe! |
| Zettel oder Thema „Noras Wunschzettel“ später ansehen | **Wichtler:** liest die beiden Briefzeilen noch einmal vor (dieselben Aufnahmen). |

| Versuch (Wohnzimmer) | Reaktion |
| --- | --- |
| Geschenk unter dem Baum ansehen ✔ | **Wichtler:** „Eine Puppe“, steht auf dem Anhänger. Das ist das alte Wunschbuch! |
| Wunschbuch öffnen ✔ | **Wichtler:** Hier, auf den Seiten aus dem Eulennest: durchgestrichen „Puppe“, darunter in krakeliger Schrift „Sternenprojektor“. Die Seiten waren nicht da, als die Geschenke gepackt wurden! |
| Im Sack suchen ✔ | **Fips:** Hier ist einer! Er macht Sterne an die Decke, wenn man ihn anknipst. |
| Neues Geschenk ohne Papier hinlegen | **Wichtler:** Unverpackt? Das ist kein Geschenk, das ist eine Lieferung. |
| Altes Papier vorsichtig lösen und neu einpacken ✔ | **Wichtler:** Fast wie neu. Nur ein bisschen knittrig. Wie ich. |

## Rückweg

| Versuch | Reaktion |
| --- | --- |
| Zurück in den Kamin | *Rauch, Wärme.* **Fips:** Heiß! Jemand hat angeheizt! |
| Balkontür öffnen | **Wichtler:** Zugefroren. Kein Rütteln hilft. |
| Wärmflasche an die Tür ✔ | *Das Eis knackt.* |
| Über den Balkon ✔ | *Wichtler klettert aufs Geländer, Polka senkt den Schlitten, der Weihnachtsmann zieht ihn herein.* |

**Weihnachtsmann:** Wo warst du? Und warum riecht es nach Rauch?
**Wichtler:** Ich hab ein Geschenk umgetauscht.
**Weihnachtsmann:** *(sieht ins Buch, liest lange)* … Du hast recht gehabt. Eine Puppe. Das hätte
ich verwechselt. Das hätte ich wirklich verwechselt.

## Hinweise von Fips

| Rätsel | Stufe 1 | Stufe 2 |
| --- | --- | --- |
| `wache` | Knorz guckt gerade ganz genau hin. | Erst warten, bis Knorz wieder zur Uhr schaut. Dann auf den nächsten Schlag. |
| `glocke` | Das Pendel schwingt zu schnell. Fast immer. | Wenn die Uhr schlägt, bleibt es kurz stehen. Genau dann zugreifen, nicht vorher! |
| `kompass` | Woher wissen wir, wo Norden ist? | Amboss wollte es auch immer wissen, beim Hämmern. |
| `moos` | Polka will Moos, aber nicht irgendeins. | Nordseite. Der Kompass weiß, wo das ist. |
| `stall_rein` | Die Tür klemmt. Oben ist ein Fenster. | Ich pass da durch. Aber nicht ohne Licht. |
| `polka` | Polka schnuppert am Moos und hört aufs Glöckchen. | Beides zusammen. |
| `ablenken` | Der Weihnachtsmann lässt uns nicht runter. | Er dreht sich nur für eine um: für Polka. Lass ihr Glöckchen bei ihr klingen. |
| `hund` | Der Hund schläft nicht. Noch nicht. | Die Spieluhr da oben ist heil. Ihr fehlt nur was, was wir haben. |
| `verstecken` | Da kommt wer! | Hinter den Vorhang, und still sein. Warten. |
| `wunschzettel` | Am Kühlschrank hängt ein Zettel. | Zu dunkel? Wir haben Licht. |
| `umpacken` | Das Geschenk unter dem Baum passt nicht zum Zettel. | Im Wunschbuch steht, was richtig ist. Die Seiten aus dem Nest. |
| `balkontuer` | Der Kamin ist zu heiß. | Die Balkontür ist zugefroren. Was haben wir Warmes? |
