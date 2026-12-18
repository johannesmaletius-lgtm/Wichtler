# Dialoge Kapitel 2: Wunschbuch und Kufe

Deutscher Entwurf mit den deutschen Namen (im Spiel: Elfie, Pip, Stampwell, Sugarplum; siehe README). Maßgeblich
für Spiel und Vertonung sind die englischen Texte in `src/story/` und
[`sprachskript.csv`](sprachskript.csv); Regeln dazu in [`vertonung.md`](vertonung.md).

## Umsetzung im Spiel (Stand Kapitel 2 spielbar)

Beim Bauen festgelegt; die Texte im Spiel stehen in `src/story/kapitel2.js`.

- **Karte:** Der Hof ist die Mitte. Von dort geht es ins Büro, in die Backstube (Hintertür), ins
  Archiv (Turm) und rechts hinaus in die Schmiede.
- **Türen bleiben Türen:** Jede gezeichnete Tür führt in allen Kapiteln an denselben Ort. Die linke
  Tür der Backstube führt wie in Kapitel 1 in die Werkstatt; die ist jetzt abgeschlossen („Knorz
  schließt mittags die Werkstatt ab, damit ihn beim Zählen keiner stört. Nimm die Hintertür, die mit
  dem Schnee.“ sagt Marzipa). Neu gezeichnet ist die Hintertür unter dem Gewürzregal: graues
  Holz, Fensterchen mit Schnee und Eisblumen, Eiszapfen, hereingewehter Schnee, ein Schal am Haken.
  Sie passt zur Backstubentür am Haupthaus im Hof. Das Büro hatte schon in Kapitel 1 rechts die
  Tür zum Hof (dort nur nicht begehbar); in Kapitel 2 ist es dieselbe Tür.
- **Uhrzeit:** Die große Uhr schlägt jede Viertelstunde; Kapitel 2 beginnt kurz vor ein Uhr mittags
  (`uhrStart: 13`, der Weihnachtsmann hält Mittagsruhe).
- **Archivuhr:** Neben dem Pult hängt eine kleine Pendeluhr mit einer geschnitzten Eule obendrauf.
  Die Viertelstunden sind orange markiert. Sie geht mit der großen Uhr (Zeiger nach `g.uhrZeit()`),
  man sieht also, wann der nächste Schlag kommt und Huhu fliegt. Ansehen kurz vor dem Schlag: „Der
  große Zeiger ist fast an der nächsten orangen Marke.“
- **Drechseln (Minispiel, `drechseln`):** Nach der Zeichnung sagt Amboss, dass zur Kufe auch
  Holzteile gehören: ein Griff, eine Strebe und ein Zapfen. Seine Drechselbank steht an der rechten
  Wand der Schmiede, „meine Finger sind zu dick für so feine Arbeit“. Im Minispiel
  (`src/minispiele/drechseln.js`) dreht sich ein Klotz zwischen Spindelstock und Reitstock; man hält
  die Maustaste (oder den Finger) gedrückt und führt den Meißel an der gestrichelten Zielform entlang
  (Tasten: Pfeile, Leertaste schneidet, Enter prüft). Späne fliegen, die Maserung dreht sich mit. Die
  Linie ist gelb, wo noch Holz weg muss, grün, wo es passt, rot, wo zu tief geschnitten wurde. Bei
  „Done“ müssen mindestens 80 Prozent passen; zu tief geht nicht mehr weg. Wer so viel verdorben hat,
  dass 80 Prozent nicht mehr gehen, bekommt von Amboss einen neuen Klotz („Das ist jetzt Brennholz,
  Kleine.“). Fortschritt bleibt pro Teil (`drechsel_teil`), man kann zwischendurch gehen. Danach
  liegen die „Gedrechselten Holzteile“ im Inventar; Amboss bekommt sie, und erst dann (mit Hammer und
  heißer Esse) schmiedet er die Kufe. Die fertigen Teile lehnen bis dahin neben der Drechselbank.
- **Wiederholungen:** Fragt man Weihnachtsmann, Herrn Frost, Amboss oder Marzipa dasselbe noch
  einmal, merken sie es („Das hab ich dir doch schon gesagt.“ usw., `nochmalGefragt`). Wer immer
  wieder dasselbe benutzt (Hammer aus dem Eis ziehen, Lametta abreißen, leere Tasse, Amboss beim
  Hämmern), bekommt wechselnde Sätze. Viele neue eigene Antworten für falsche Gegenstände an Figuren
  und Dingen, dazu mehr Kombinationen im Inventar.
- **Weniger Vorsagen:** Normale Sätze verraten den nötigen Gegenstand nicht mehr direkt (Herr Frost
  zum Brunnen: „Das Eis muss von selbst aufgeben“, Amboss zur Esse: „Irgendwie muss sie wieder atmen“,
  Fips nach dem Einschlafen: „Jetzt ist unsere Chance“). Konkret bleiben nur die Hinweise von Fips.
- **Christbaum und Herr Frost:** Der Baum steht im Hof, Herr Frost direkt daneben. Wer die
  Wärmflasche am Baum benutzt, solange Frost dort steht, bringt ihn zum Schmelzen: Er wird für ein
  paar Sekunden vergesslich, danach gibt es im Gespräch die neue Frage „Könnten Sie kurz in den
  Schatten gehen?“. Dann rutscht er in den Turmschatten, und das Lametta lässt sich auftauen.
  Wärme im Inventar allein schadet ihm nicht (sonst gäbe es eine Sackgasse).
  Auftauen will Wichtler das Lametta erst, wenn er von Herrn Frost weiß, dass Huhu Glitzer liebt
  (Thema „Baum vereist“). Vorher: „Das Lametta auftauen? Wozu? … Außer, jemand hier mag Glitzer ganz
  besonders.“
- **Huhu:** Beim Uhrschlag fliegt sie etwa 8 Sekunden eine Runde durchs Archiv. Das Buch lässt sich
  auch dann nicht greifen (sie sieht alles von oben). Nur wenn man das Lametta während des Flugs in
  die staubige Ecke legt, stürzt sie sich darauf und bleibt dort.
  Wer das Lametta hinlegt, während sie zusieht, macht sie misstrauisch: Eine Viertel-Uhrrunde lang
  (gut 20 Sekunden) traut sie der Ecke nicht, auch nicht im Flug, und jeder weitere Versuch verlängert
  das. Dauerklicken hilft also nie; man muss sie in Ruhe lassen und den Uhrschlag abpassen.
- **Tee:** Marzipas Kessel steht auf dem Ofensims. Der Tee bleibt 30 Sekunden heiß (Warnung bei
  10 Sekunden), kalter Tee wird am Kessel wieder heiß gemacht. Er wird pünktlich kalt, auch mitten in
  einem Gespräch oder auf dem Weg; wer ihn auf dem Weg zu Amboss kalt werden lässt, kommt mit leeren
  Händen an.
- **Amboss:** Nach dem Tee hört er dauerhaft zu. Den Glückshammer kann man ihm jederzeit geben.
  Sobald Zeichnung, Hammer und heiße Esse zusammenkommen, schmiedet er die Kufe und gibt den
  Hammer zurück. Fragt man vorher, sagt er, was noch fehlt.
- **Nest:** Fips klettert mit der brennenden Laterne den Balken hinauf, aber erst, wenn Huhu nicht
  mehr auf dem Buch sitzt.
- **Schluss:** Sobald Wunschbuch und Kufe beide dabei sind, reicht eins davon (oder ein Klick auf den
  Weihnachtsmann) für die Schlussszene. Wird sie durch Neuladen unterbrochen, spielt sie beim
  Weiterspielen zu Ende.
- **Hinweise:** Die zweite Stufe gibt es erst nach 20 Sekunden Spielzeit Denkpause. Wer schneller
  noch einmal klickt, hört „Lass uns erst kurz überlegen.“ als eigenen Satz und danach die erste Stufe.

## Eröffnung (Büro des Weihnachtsmanns)

**Weihnachtsmann:** Das Wunschbuch, Wichtler. Ohne Buch weiß ich nicht, wer was bekommt. Und
ohne Kufe fliegt der Schlitten im Kreis. Einmal bin ich im Kreis geflogen. 1873. Drei Kinder haben
ein Pferd bekommen. Dasselbe Pferd. Dreimal.
**Fips:** Wie geht das?
**Weihnachtsmann:** Frag nicht. *(nimmt einen Bissen vom Lebkuchen, gähnt)*

## Wärmflasche (`mittagsschlaf`)

| Versuch | Reaktion |
| --- | --- |
| Wärmflasche nehmen | **Weihnachtsmann:** Die bleibt hier. Ohne Wärmflasche friert mir der Bauch ein. |
| Fragen: „Darf ich die Wärmflasche leihen?“ | **Weihnachtsmann:** Nach meinem Mittagsschlaf vielleicht. Aber ich schlafe erst nach dem Essen, und Marzipa backt heute nur für den Verkauf. |
| Lebkuchen geben, ohne vorher gefragt zu haben | **Weihnachtsmann:** Lebkuchen! Ein krummer. Die krummen schmecken am besten. Aber den ess ich nach der Arbeit. *(schiebt ihn zurück)* Was willst du eigentlich von mir, Wichtler? *(Wichtler behält den Lebkuchen.)* |
| Lebkuchen geben, nachdem man nach der Wärmflasche gefragt hat ✔ | **Weihnachtsmann:** Lebkuchen! Ein krummer. Die krummen schmecken am besten. *(isst, schläft schnarchend ein)* |
| Wärmflasche nehmen, während er schläft ✔ | **Wichtler:** Ich bring sie zurück. Ganz bestimmt. Fast. |

*Der Weihnachtsmann schläft eine Weile und wacht dann von selbst wieder auf. Nach dem Aufwachen
murmelt er „Hab ich was verpasst?“, die Wärmflasche ist dann aber schon weg.*

## Herr Frost (Hof)

**Herr Frost:** Psst. Bleib im Schatten, Kleiner. In der Sonne werd ich vergesslich.
**Wichtler:** Wie kann man in der Sonne vergesslich werden?
**Herr Frost:** Erst schmilzt die Nase, dann die Erinnerung. So ist das bei uns.

| Thema | Reaktion |
| --- | --- |
| „Hilferuf“ | Der Weihnachtsmann ruft schon den ganzen Morgen. Ich hab ihm geantwortet, aber Schneemänner hört man nicht. |
| „Wunschbuch“ | Huhu sitzt darauf, seit sie das Glitzern entdeckt hat. Huhu liebt Glitzer. Mehr als Mäuse, mehr als Schlaf. |
| „Glitzer?“ ✔ | Am Christbaum hängt das schönste Lametta vom ganzen Nordpol. Aber es ist festgefroren. Heute Nacht war es kalt. Sogar mir. |
| „Knorz und die Maus“ | *(lacht, ein Stück Schnee fällt ab)* Ich hab's gehört. Der ganze Hof hat's gehört. |
| Brunnen | Da steckt Ambosses Glückshammer drin, seit dem Herbstfest. Eingefroren. Er hat geweint. Ein Schmied weint selten. |

*Wer mit der warmen Wärmflasche oder der brennenden Laterne neben Herrn Frost stehen bleibt:*
**Herr Frost:** Uh … wer bist du? Wo bin ich? Warum ist hier ein Baum? *(Das Gespräch geht erst
wieder, wenn man ein paar Schritte weggeht.)*

## Lametta und Eule (Archiv)

| Versuch | Reaktion |
| --- | --- |
| Lametta ohne Wärme nehmen | **Wichtler:** Festgefroren. Ich krieg's nicht ab, ohne es zu zerreißen. |
| Wärmflasche auf Lametta, ohne von Huhus Glitzer zu wissen | **Wichtler:** Das Lametta auftauen? Wozu? Am Baum sieht es doch schön aus. Außer, jemand hier mag Glitzer ganz besonders. Dann wär's was anderes. |
| Wärmflasche auf Lametta ✔ | *Das Eis taut, das Lametta glitzert.* **Wichtler:** Weich und warm. Wie Fips nach dem Kitzeln. |
| Huhu ansprechen | **Huhu:** Huu. *(dreht den Kopf ganz herum und wieder zurück)* |
| Buch nehmen, Huhu wach | **Huhu:** HUUU! *(hackt nach Wichtlers Mütze)* |
| Lametta hinhalten | **Huhu:** *(Augen werden groß, aber sie bleibt sitzen)* Huu … |
| Lametta in die Ecke legen, Huhu sieht zu | **Huhu:** Huu? **Wichtler:** Sie sieht mir genau zu. Jetzt hat sie das Lametta gesehen und weiß, dass es ein Trick ist. Ich lass sie lieber eine Weile in Ruhe. Und leg es hin, wenn sie gerade nicht hinschaut. |
| Lametta im Flug hinlegen, Huhu noch misstrauisch | **Huhu:** Huu! Huu! **Wichtler:** Sie fliegt einen Bogen um die Ecke. Sie hat das Lametta vorhin gesehen und traut mir nicht. Erst mal in Ruhe lassen. |
| Lametta beim Uhrschlag in die Ecke legen ✔ | *Huhu fliegt ihre Runde, sieht das Glitzern und stürzt sich in die Ecke.* **Wichtler:** Jetzt! |

*Im Buch fehlen Seiten. Darin steckt eine Schlittenzeichnung.*
**Wichtler:** Hier fehlen Seiten. Die halbe Welt fehlt. Alle Kinder mit M bis Z.
**Fips:** *(sieht zum Nest im Gebälk)* Da oben. Da glitzert's auch. Und es ist … dunkel.

*Thema „Eulennest“ im Inventar.*

## Nest (Fips)

| Versuch | Reaktion |
| --- | --- |
| Fips auf Nest, ohne Licht | **Fips:** Nein. Nein, nein. Da ist es dunkel, und im Dunkeln wohnt das Dunkel. |
| Fips auf Nest, Laterne aus | **Fips:** Eine Laterne ohne Licht ist eine Lüge. |
| Fips auf Nest, Laterne brennt ✔ | **Fips:** *(nimmt die Laterne, klettert)* Ich seh alles. Löffel, Knöpfe, eine Brille … und Seiten! Ganz viele! |

## Marzipa (Backstube)

**Gesprächsrätsel `klatsch`:**

**Marzipa:** Wichtler! Was gibt's Neues? Erzähl!

| Thema | Reaktion |
| --- | --- |
| „Knorz und die Maus“ | Die kenn ich schon. Alte Neuigkeit. Altes Brot. |
| „Hilferuf“ | Das weiß der ganze Nordpol. |
| „Eulennest“ ✔ | Huhus Nest? Was ist drin? **Wichtler:** Glitzerkram. Huhu schleppt alles hoch, was glänzt. Löffel, Knöpfe, bestimmt auch Brillen. *(Nach dem Nest: „… und Fips sagt, da blitzt eine Brille.“)* **Marzipa:** Meine Brille! Die such ich seit Ostern! Oh, dafür bekommst du, was du willst. |

**Wichtler:** Salz? Für den Brunnen.
**Marzipa:** Salz. Endlich will mal einer Salz. Hier, ein ganzer Sack.

## Brunnen (Hof)

| Versuch | Reaktion |
| --- | --- |
| Hammer ziehen | **Wichtler:** Eingefroren. Der Brunnen hält ihn fest wie Knorz seinen Stempel. |
| Wärmflasche auf Brunnen | **Wichtler:** Zu viel Eis für so eine kleine Flasche. |
| Salz auf Brunnen ✔ | *Es knistert, das Eis wird matschig.* **Wichtler:** Ambosses Glückshammer! Schwer. Und im Griff ist ein … Kompass? |

## Amboss (Schmiede)

*Amboss hämmert. Er hört nichts.*

| Versuch | Reaktion |
| --- | --- |
| Ansprechen | **Amboss:** WAS? *(hämmert weiter)* |
| Laut rufen | **Amboss:** JA, ES IST LAUT HIER! |
| Kufe zeigen | **Amboss:** Kaputt. Seh ich. *(hämmert weiter)* |
| Tee bringen, kalt | **Amboss:** *(nippt)* Kalt. Kalter Tee ist Wasser mit schlechter Laune. |
| Heißen Tee bringen ✔ | **Amboss:** Tee! *(setzt sich)* Teepause. In der Teepause hör ich zu. Mit den Augen. |
| Schlittenzeichnung zeigen ✔ | **Amboss:** *(nickt langsam)* So soll sie aussehen. Mit dem Bogen vorne. Aber ohne meinen Glückshammer schmiede ich keine Kufe. Meine Esse ist kalt. Der Blasebalg pfeift aus allen Löchern. *(Zwei Sätze; es kommt nur, was noch fehlt.)* |

*Der Tee kühlt auf dem Weg von der Backstube in die Schmiede ab, wenn man trödelt oder einen Umweg
nimmt (etwa zwei Bildschirme Spielraum).*

| Versuch | Reaktion |
| --- | --- |
| Blasebalg benutzen | *Pfffft.* **Wichtler:** Mehr Pfeifen als Blasen. |
| Teigreste auf Blasebalg ✔ | **Wichtler:** Teig ist das beste Flickzeug. Klebt, wird hart, riecht gut. *(Die Esse glüht.)* |
| Laterne an die Esse ✔ | **Wichtler:** Eine ganze Laterne! Nicht mehr nur eine halbe. |
| Drechselbank vor der Zeichnung | **Amboss:** Finger weg von meiner Drechselbank, Kleine. Erst sag mir, was wir bauen. |
| Drechselbank nach der Zeichnung ✔ | **Amboss:** Nur zu. Pedal treten, Meißel ans Holz. Sanft. Der Linie nach. Und nicht zu tief. Holz wächst nicht nach. *(Minispiel, drei Teile; nach jedem Teil ein Satz von Amboss)* |
| Holzteile geben ✔ | **Amboss:** Griff, Strebe und Zapfen. Gar nicht schlecht für so kleine Hände. Besser als meine ersten. |
| Hammer geben ✔ | **Amboss:** *(drückt den Hammer an die Brust)* Mein Glückshammer. *(schmiedet; Funken, Musik; dann gibt er ihn zurück)* Nimm ihn mit. Ein Glückshammer gehört dahin, wo Glück gebraucht wird. |

## Schluss

**Weihnachtsmann:** *(Buch auf dem Schoß, Kufe vor dem Sessel)* Wichtler. Du hast … beides?
**Wichtler:** Und Ihre Wärmflasche hab ich mir nur geliehen.
**Weihnachtsmann:** Behalt sie. Du wirst sie brauchen. *(ernst)* Denn drittens: Polka, mein
Leitrentier, will nicht aus dem Stall. Ohne Polka findet keiner den Weg.

## Hinweise von Fips

| Rätsel | Stufe 1 | Stufe 2 |
| --- | --- | --- |
| `mittagsschlaf0` (noch nicht gefragt) | Die Wärmflasche vom Weihnachtsmann ist so schön warm. Sowas Warmes könnten wir bestimmt brauchen. | Frag ihn doch, ob er sie dir leiht. |
| `mittagsschlaf` | Der Weihnachtsmann gähnt die ganze Zeit. Nach dem Essen schläft er, hat er gesagt. | Wir haben doch was zu essen dabei. Was Krummes. |
| `frost` | Herr Frost weiß alles über den Hof. | Frag ihn, was Huhu mag. |
| `lametta` | Das Lametta ist festgefroren. | Was ist warm und passt in eine Hand? Aber nicht neben Herrn Frost auspacken. |
| `eule` | Huhu fliegt eine Runde, wenn die Uhr schlägt. | Wenn sie dann woanders was Glitzerndes sieht … |
| `nest` | Ich geh da nicht ins Dunkle. | Mit Licht schon. Mit richtigem Licht. |
| `laterne_an` | Unsere Laterne braucht eine Flamme. | Wo brennt am Nordpol immer ein Feuer? Na ja, fast immer. |
| `klatsch` | Marzipa tauscht alles gegen Neuigkeiten. | Was haben wir im Eulennest gesehen? |
| `eis` | Im Brunnen steckt der Hammer. | Womit taut man Eis auf Wegen auf? Marzipa hat das. |
| `tee` | Amboss hört nicht zu. Aber er macht Pausen. | Seine Teekanne ist leer. Marzipa hat Tee. Schnell, bevor er kalt wird. |
| `zeigen` | Er versteht nur, was man ihm zeigt. | Wie soll die Kufe aussehen? Das stand im Buch. |
| `blasebalg` | Der Blasebalg hat Löcher. | Wir haben noch was Klebriges von Marzipa. |
| `drechseln` | Amboss braucht drei Holzteile für die Kufe: Griff, Strebe, Zapfen. | Die Drechselbank steht in der Schmiede an der rechten Wand. Meißel an das drehende Holz, der gestrichelten Linie nach. Sanft, nicht zu tief. |
| `teile` | Amboss wartet auf seine Holzteile. | Gib Amboss die gedrechselten Teile. |
| `kufe` | Amboss weiß jetzt, was er tun soll. | Aber nicht ohne seinen Glückshammer, ohne Feuer und ohne die Holzteile. |
