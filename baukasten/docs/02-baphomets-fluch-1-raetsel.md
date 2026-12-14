# Baphomets Fluch 1: Rätsel nach Orten

Für jeden Ort: welche Bausteine der Code belegt, welches Rätselmuster daraus sichtbar wird und
wie der Ablauf aussieht. Die Muster-Namen verweisen auf [`03-raetselmuster.md`](03-raetselmuster.md).

**Wie sicher ist das?**

- **Belegt:** Zustände, Gegenstände, Figuren und Startpunkte stehen so im ScummVM-Code
  (`engines/sword1/sworddefs.h`, `staticres.cpp`). Die Namen sind englisch und original.
- **Rekonstruktion:** Der genaue Lösungsweg steckt in den Spieldaten, nicht im Code. Wo hier ein
  Ablauf steht, ist er aus den Zuständen erschlossen und mit eigener Spielkenntnis ergänzt. Er
  kann im Detail abweichen. Offene Stellen sind als **offen** markiert.
- Komplettlösungen im Netz waren aus dieser Arbeitsumgebung nicht erreichbar; ein Abgleich
  mit einer Lösung ist der nächste Schritt (siehe [README](../README.md)).

Die Schreibweise `ZUSTAND` meint den Namen im Code.

---

## Paris, erster Tag: Café, Gasse, Kanalisation

**Belegt:** `ENTERED_CAFE_ONCE`, `SEARCHED_PLANTARD_FLAG` (Leiche durchsucht),
`CHANTELLE_FAINT_FLAG`, `CHANTELLE_BRANDY_FLAG`, `CHANTELLE_WAKE_COUNTER` (Kellnerin ohnmächtig,
Brandy, Weck-Zähler), `GOT_NEWSPAPER_FLAG`, `GEND_PAPER_FLAG`, `CANOPY_FLAG` (Markise),
`BEEN_TO_ALLEY`, `DUSTBIN_FLAG`, `DUSTBIN_2_FLAG`, `DRAINPIPE_FLAG`, `TRIED_MANHOLE_FLAG`,
`MANHOLE_FLAG`, `OPENED_MANHOLE_2_BEFORE`, `TOOLBOX_4_FLAG`, `WORKMAN_TOOLBOX_FLAG`,
`WORKMAN_TOOL_FLAG`, `WORKMAN_PHONE_ALERT_FLAG`, `WORKMAN_GONE_FLAG`, `GOT_NOSE_FLAG`,
`GOT_MATERIAL_FLAG`, `GOT_TISSUE_FLAG`, `SEWER_EXIT_FLAG`, `RAILING_7_FLAG`.
Gegenstände: Zeitung, Hebeschlüssel (`LIFTING_KEYS`), Visitenkarte von Rosso (`ROSSO_CARD`),
rote Nase, Stofffetzen (`SUIT_MATERIAL`), Taschentuch (`TISSUE`).
Startpunkt „blind alley“ gibt Hebeschlüssel und Rossos Karte.

| Rätsel | Muster | Ablauf (Rekonstruktion) |
| --- | --- | --- |
| Die Zeugin ist nicht ansprechbar | Figur mit Erholungszeit | Die Kellnerin wird ohnmächtig; erst nach einer Weile (Zähler) bzw. mit Brandy redet sie über den Clown. |
| Wohin ist der Clown? | Spurenkette | Gasse untersuchen: Mülltonnen, Regenrohr, Kanaldeckel. Der Deckel geht nicht mit bloßen Händen auf (`TRIED_MANHOLE_FLAG` vor `MANHOLE_FLAG`). |
| Werkzeug des Arbeiters | Ablenkung durch Ereignis | Der Straßenarbeiter bewacht seine Werkzeugkiste. Ein Anruf bzw. eine Meldung holt ihn weg (`WORKMAN_PHONE_ALERT_FLAG`, `WORKMAN_GONE_FLAG`), dann Hebeschlüssel aus der Kiste. **Offen:** wer genau den Anruf auslöst. |
| Kanalisation | Spuren sammeln | Mit den Hebeschlüsseln in die Kanalisation; dort hängen Stofffetzen, rote Nase und Taschentuch des Clowns. Jedes Stück ist später ein Gesprächsthema. |
| Was bedeuten die Spuren? | Information öffnet Orte | Nico gibt Telefonnummer und Adressen. Die Spuren führen zum Kostümverleih (`COSTUMES_ADDRESS_FLAG`, `COSTUMES_PHONE_FLAG`). |

## Paris: Stadtplan, Kostümverleih, Hotel Ubu, Polizei

**Belegt:** Adress-Zustände für Nico, Kostümverleih, Hotel, Museum, Krankenhaus, Montfaucon,
Flughafen, Polizei, Nerval (`*_ADDRESS_FLAG`). Kostümverleih reagiert auf Clown, Foto,
Taschentuch, Ball, Plantard, Summer (`COSTUMIER_*`). Hotel: `CLERK_KEY_FLAG`, `CLERK_HKEY_FLAG`,
`CLERK_POLITE_FLAG`, `CLERK_SAFE_FLAG`, `CLERK_ENOUGH_FLAG`, `PIERMONT_AT_PIANO_FLAG`,
`PIERMONT_KEY_ALERT_FLAG`, `GOT_KEY_FLAG`, `USED_HOTEL_KEY_ONCE`, `WINDOW_15_OPEN`,
`CLIMBED_OUT_15_FLAG`, `WINDOW_16_FLAG`, `ENTERED_17_FLAG`, `WARDROBE_17_OPEN`,
`SEARCHED_TROUSERS_17`, `HOTEL_ASSASSIN_BEEN`. Gegenstände: Hotelschlüssel, Manuskript,
Summer (`BUZZER`). Polizei: `MOUE_FETCH_FLAG`, `MOUE_DOOR_FLAG`, `TODRYK_*`, `GORILLA_*`.

| Rätsel | Muster | Ablauf (Rekonstruktion) |
| --- | --- | --- |
| Neue Orte freischalten | Information öffnet Orte | Der Stadtplan zeigt nur Orte, deren Adresse man kennt. Wissen ist der Schlüssel, nicht ein Gegenstand. |
| Wer war der Clown? | Zeigen statt benutzen | Beim Kostümverleih Taschentuch und Foto zeigen; der Verleiher erkennt den Kunden und nennt das Hotel. |
| Zimmerschlüssel im Hotel | Ablenkung, soziale Rolle | Der Portier gibt den Schlüssel nicht heraus. Lady Piermont am Klavier spielt eine Rolle (`PIERMONT_KEY_ALERT_FLAG`): Wer sie geschickt einsetzt, lenkt den Portier ab. **Offen:** genaue Reihenfolge. |
| In das Zimmer des Täters | Außenweg | Über das Fenster eines anderen Zimmers hinaus auf den Sims und zum Nachbarfenster (`WINDOW_15_OPEN` → `CLIMBED_OUT_15_FLAG` → `WINDOW_16_FLAG`). Im Zimmer: Kleiderschrank, Hose durchsuchen. |
| Der Mörder kommt zurück | Gefahr mit Zeitfenster | `HOTEL_ASSASSIN_BEEN`: Begegnung mit dem Attentäter, Flucht nötig. |
| Polizei | Ablenkung | Den Sergeant etwas holen lassen (`MOUE_FETCH_FLAG`), um an Beweisstücke oder eine Tür zu kommen (`MOUE_DOOR_FLAG`). **Offen.** |

## Irland: Lochmarne, Pub, Burgruine

**Belegt:** Wirt Leary mit 23 Reaktionen, darunter `LEARY_FLAP_FLAG`, `LEARY_FLAPALERT_FLAG`,
`LEARY_PLUG_FLAG`, `LEARY_WIRE_FLAG`, `LEARY_WASHER_FLAG`, `LEARY_TOWEL_FLAG`. Pub:
`PUB_FLAP_FLAG`, `PUB_TRAP_DOOR` (Werte 0–2), `PUB_ELEC_FLAG`, `PUB_TAP_FLAG`,
`PUB_INTERRUPTION_FLAG`, `GLASS_WASH_FLAG`, `PINT_LEVEL_FLAG`, `BAR_TOWEL_TAKEN`,
`FUSE_WIRE_TAKEN`, `FUSE_WIRE_ON_TABLE`, `DOYLE_DRINKING`, `RON_SNEEZING`. Keller:
`GEM_21_TAKEN`, `TORCH_21_TAKEN`, „cellar dark“. Burg: `BEEN_UP_HAYBAILS`, `FLEECY_TANGLED`,
`FLEECY_STUCK`, `FLEECY_BACKING_OFF`, `BUTT_COUNT_24`, `SEEN_GOAT_24`, `SEEN_LADDER_SEQUENCE`,
`LIFTING_KEYS_IN_HOLE_23`, `KEYSTONE_FLAG`, `PANEL_25_MOVED`, `SACK_25_FLAG`, `SAND_FLAG`,
`SEEN_HOLES_25`, `REPLICA_IN_CAVITY`, `SEEN_RAT_26`. Zeit: `WET_BEER_TOWEL_TIMER`,
`BEER_TOWEL_BEEN_WET`. Gegenstände: Bier-Handtuch, Sicherungsdraht, Edelstein, Taschenlampe,
Gips (`PLASTER`).

| Rätsel | Muster | Ablauf (Rekonstruktion) |
| --- | --- | --- |
| Hinter die Theke | Sabotage löst Ablenkung aus | Der Wirt bewacht die Klappe zum Keller. Ein Eingriff in die Elektrik bzw. den Zapfhahn (`PUB_ELEC_FLAG`, `PUB_TAP_FLAG`, Sicherungsdraht) zwingt ihn, sich um etwas anderes zu kümmern; dann durch die Klappe. **Offen:** genaue Kette. |
| Im dunklen Keller | Licht als Voraussetzung | Ohne Licht geht nichts („cellar dark“); Taschenlampe aus dem Keller bzw. von einer Figur (`DOYLE_FLASHLIGHT_FLAG`, `FARMER_FLASHLIGHT_FLAG`). Edelstein finden. |
| Die Ziege | Tierverhalten ausnutzen, Zeitfenster | Die Ziege rammt George bei jedem Versuch um (`BUTT_COUNT_24`). Erst wenn man den Moment nach dem Rammen nutzt, verheddert sie sich (`FLEECY_TANGLED`, `FLEECY_STUCK`) und gibt den Weg frei. |
| Hoch auf die Mauer | Umgebung als Leiter | Über Heuballen klettern (`BEEN_UP_HAYBAILS`); Hebeschlüssel in ein Loch stecken (`LIFTING_KEYS_IN_HOLE_23`) als Tritt bzw. Hebel. Werkzeug aus Paris wird zweckentfremdet. |
| Die Grabung | Abdruck/Nachbildung, vergänglicher Zustand | Sack, Sand, Löcher in der Wand, Platte verschieben. Mit Gips und dem **nassen** Bier-Handtuch eine Nachbildung herstellen und in den Hohlraum setzen (`REPLICA_IN_CAVITY`). Das Handtuch trocknet wieder (`WET_BEER_TOWEL_TIMER`), also schnell sein. |

## Paris, zweiter Besuch: Museum, Krankenhaus, Montfaucon, Katakomben

**Belegt:** Museum: `ENTERED_MUSEUM_28_FLAG`, `SEEN_ARMOR_28_FLAG`, `ARMOR_HIDE_FLAG`,
`WINDOW_28_FLAG`, `CLOSED_WINDOW_28_FLAG`, `WINDOW_DRAUGHT_FLAG`, `FACING_WINDOW_FLAG`,
`CLOSING_WINDOW_FLAG`, `CASE_1…4_LOCKED_FLAG`, `SARCOPHAGUS_FLAG`, `SARCOPHAGUS_DOOR_29_OPEN`,
`TRIPOD_STOLEN_FLAG`, `TRIPOD_ALERT_FLAG`, `MUSEUM_CLOSING_FLAG`, `SC28_COIN_FLAG`,
`SC28_POTTERY_FLAG`, Wärter `GOINFRE_*` (Alarm, Fenster, Sarkophag, Dreifuß).
Krankenhaus: `SAM_*` (Putzmann mit Bohnermaschine „Mr Shiny“: `SEEN_MR_SHINY_FLAG`),
`PLUG_33_UNPLUGGED`, `PULLED_PLUG_33`, `SAM_RETURNING`, `SEEN_CUPBOARD_FLAG`, `WHITE_COAT_FLAG`,
`CONSULTANT_HERE`, Schwester Eva `EVA_*`, Polizist Benoir `BENOIR_*`, `PULSE_34_FLAG`,
`DOOR_34_OPEN`, `MARQUET_AWAKE_FLAG`. Gegenstand Druckmesser (`PRESSURE_GAUGE`), Startpunkt
„hospital desk“ mit Hilfsskript `HELP_WHITECOAT`. Montfaucon: `JUGGLER_FLAG`, `JUGGLE_FLAG`,
`CROWD_FLAG`, `MANHOLE_36_FLAG`, `ROZZER_JUGGLER_FLAG`, `ROZZER_MANHOLE_FLAG`. Katakomben:
`DOOR_37_FLAG`, `IN_BOAT_FLAG`, `GOT_HOOK_FLAG`, `STEPS_38_FLAG`, `TRIPOD_PUZZLE_FLAG`,
`MEETING_FLAG`. Gegenstände: Dreifuß, Linse, Edelstein.

| Rätsel | Muster | Ablauf (Rekonstruktion) |
| --- | --- | --- |
| Im Museum bleiben | Verstecken und warten | Tagsüber ist der Wärter da. Sich vor Schließung verstecken (Rüstung bzw. Sarkophag, `ARMOR_HIDE_FLAG`) und nachts zurückkommen. |
| Wärter vom Fenster weg | Ablenkung durch Umwelt | Ein offenes Fenster erzeugt Zugluft (`WINDOW_DRAUGHT_FLAG`); der Wärter dreht sich zum Fenster (`FACING_WINDOW_FLAG`) bzw. geht es schließen (`CLOSING_WINDOW_FLAG`). In der Zeit handelt man. |
| Den Dreifuß bekommen | Diebstahl mit Alarm | Vitrinen sind verschlossen; der Dreifuß wird gestohlen (`TRIPOD_STOLEN_FLAG`), mit Alarmgefahr (`TRIPOD_ALERT_FLAG`). |
| Zu Marquet ins Krankenzimmer | Verkleidung mit Requisit | Der Putzmann fährt mit seiner Bohnermaschine. Stecker ziehen (`PULLED_PLUG_33`) → er geht nachsehen → Schrank mit weißem Kittel. Als „Arzt“ braucht man noch ein glaubwürdiges Requisit (Druckmesser), damit Schwester und Polizist mitspielen. |
| In den Kanal unter Montfaucon | Ablenkung durch dritte Figur | Ein Polizist steht beim Kanaldeckel. Der Straßenjongleur zieht eine Menschenmenge an (`CROWD_FLAG`, `ROZZER_JUGGLER_FLAG`); in dem Moment mit den Hebeschlüsseln (zweiter Einsatz!) den Deckel öffnen. |
| Katakomben | Haken, Boot, Weg bahnen | Haken holen (`GOT_HOOK_FLAG`), Boot, Stufen. |
| Der Dreifuß im Raum | Licht/Gerät aufbauen | Dreifuß aufstellen, Edelstein bzw. Linse einsetzen (`TRIPOD_PUZZLE_FLAG`), Lichtbild zeigt den Weg. |
| Templerversammlung | Beobachten | Treffen belauschen (`MEETING_FLAG`, Startpunkt „catacomb meeting“). |

## Syrien: Marib, Markt, Club, Stierkopf

**Belegt:** Händlerjunge Nejo mit Stand und Katze (`NEJO_STALL_FLAG`, `NEJO_CAT_FLAG`,
`CAT_ON_SHELF`, `CAT_RAN_OFF`, `CAT_TIMER`, `SEEN_TOP_SHELF_45`, `STATUETTE_FLAG`), Taxifahrer
Ultar (28 Reaktionen), Teppich-Weber Arto (`ARTO_LOOM_FLAG`, `ARTO_IRRITATION_FLAG`), Touristen
Duane und Pearl (`DUANE_STATUETTE_FLAG`, `PEARL_POEMS_FLAG`, `DUANE_PHRASE_FLAG`), Club mit
Toilette: `TOILET_KEYS_ON_BAR`, `EXPLAINED_RETURNING_KEYS`, `DOOR_49_OPEN`,
`TOILET_CHAIN_50_TAKEN`, `TOWEL_DISPENSER_50_OPEN`, `TOWEL_50_TAKEN`, `CUBICLE_DOOR_50_OPEN`.
Stierkopf: `STICK_54_FLAG`, `TOWEL_IN_CRACK_54`, `CAVE_54_OPEN`, `GUN_54_FLAG`, `KHAN_54_HERE`,
`READ_INSCRIPTION_55`, `SEEN_STATUE_55`. Gegenstände: Dollarschein, Statuette, Statuetten-Farbe,
Toilettenschlüssel, -bürste, -kette, Handtuch, geschnittenes Handtuch, Stock, Stock mit Handtuch.

| Rätsel | Muster | Ablauf (Rekonstruktion) |
| --- | --- | --- |
| Die Statuette oben im Regal | Tierverhalten, Zeitfenster | Eine Katze liegt auf dem Regal vor der Statuette (`CAT_ON_SHELF`). Wird sie verscheucht (`CAT_RAN_OFF`), kommt sie nach Ablauf von `CAT_TIMER` zurück. |
| Das richtige Wort | Information von Dritten | Die Touristen kennen eine Phrase bzw. ein Gedicht (`PHRASE`, `POEMS`), die man an anderer Stelle braucht. |
| Taxi zum Stierkopf | Gefallen gegen Gefallen | Der Taxifahrer fährt erst, wenn man ihm etwas bietet bzw. ein Problem löst (`ULTAR_TAXI_FLAG`, `ULTAR_SIGN_FLAG`). **Offen.** |
| Toilette im Club | Regeln einer Figur | Der Schlüssel liegt auf der Theke; der Wirt will ihn zurück (`EXPLAINED_RETURNING_KEYS`). In der Toilette: Kette, Bürste, Handtuchspender. |
| Höhle im Stierkopf | Werkzeug improvisieren | Handtuch zerschneiden, mit dem Stock kombinieren (`STICK_TOWEL`), in einen Spalt stecken (`TOWEL_IN_CRACK_54`) → Höhle öffnet sich. |
| Khan | Gefahr | Bewaffneter Gegner (`GUN_54_FLAG`, `KHAN_54_HERE`). |

## Spanien: Villa der Gräfin, Garten, Mausoleum, Brunnen

**Belegt:** Gräfin `COUNTESS_*`, `CHALICE_56_GIVEN`, `CHESS_PIECE_56_GIVEN`,
`VISITED_COUNTESS_56_AGAIN`, `LOGS_56_FLAG`. Gärtner `GARDENER_HOSE_FLAG`, `GARDENER_IRRITATION`,
`GARDENER_60_CHECKING_DOGS`, `DOGS_DISTURBED`, `GARD_BY_WELL`, `GARD_ATTEMPT`.
Garten: `PRESSURE_GAUGE_57_FLAG`, `FOUND_WELL_57`, `DOWSE_FLAG`, `HAZEL_FLAG` (Haselrute),
`GEORGE_WELL_FLAG`. Mausoleum: `BIBLE_59_FLAG`, `WINDOW_59_SHUT`, `CHALICE_59_TAKEN`,
`SECRET_DOOR_59_OPEN`, `HOLDING_SNUFFER`, `TISSUE_ON_SNUFFER`, `TISSUE_59_BURNING`,
`TISSUE_59_CHARRED`, `TISSUE_FLAME_59_ON`, `CANDLE_59_BURNT`, `LECTERN_CANDLES_59_LIT`,
`TOMBS59_FLAG`. Brunnen und Gang: `MIRROR_60_TAKEN`, `MIRROR_HINT`, `LION_HEAD_FALLING`,
`LION_FANG_FLAG`, `ROCKFALL_1`, `ROCKFALL_2`, `DOOR_61_FLAG`, Schachrätsel
`CHESS_SQUARE_1…5_FLAG`, `GEORGE_HOLDING_PIECE`, `CHESSET_FLAG`, `CHESSBOARD_FLAG`.
Zwei Besuche (`SPAIN_VISIT` 1 und 2).

| Rätsel | Muster | Ablauf (Rekonstruktion) |
| --- | --- | --- |
| Der Kelch der Gräfin | Tauschgeschäft über Kapitel | Die Gräfin will den Kelch; man muss ihn erst polieren lassen (beim Priester, `PRIEST_CHALICE_FLAG`) und beim zweiten Besuch zurückbringen. **Offen:** wo genau man den Kelch findet. |
| Der Gärtner im Weg | Figur mit Routine, Ablenkung | Der Gärtner spritzt mit dem Schlauch, hat einen Reizbarkeits-Zähler (`GARDENER_IRRITATION`) und kontrolliert die Hunde (`GARDENER_60_CHECKING_DOGS`). Unruhe bei den Hunden (`DOGS_DISTURBED`) holt ihn weg. Druckmesser am Schlauch (`PRESSURE_GAUGE_57_FLAG`). |
| Wo ist der Brunnen? | Werkzeug aus der Natur | Haselrute schneiden und als Wünschelrute benutzen (`HAZEL_WAND`, `DOWSE_FLAG`) → verborgener Brunnen (`FOUND_WELL_57`). |
| Die Kerzen im Mausoleum | Reichweite verlängern, Feuer übertragen | Die Kerzen am Lesepult sind zu hoch. Taschentuch auf den Kerzenlöscher stecken, mit Streichhölzern anzünden, damit die Kerzen entzünden (`TISSUE_ON_SNUFFER` → `TISSUE_59_BURNING` → `LECTERN_CANDLES_59_LIT`). Fenster schließen (`WINDOW_59_SHUT`), damit die Flamme nicht ausgeht. Bibel. Geheimtür. |
| Licht im Gang | Licht umlenken | Spiegel aus dem Haus holen (`MIRROR_60_TAKEN`, `MIRROR_HINT`) und im Gang einsetzen. |
| Die Löwenfalle | Falle erkennen | Löwenkopf fällt (`LION_HEAD_FALLING`), Löwenzahn (`LION_FANG_FLAG`), Steinschlag. |
| Schachbrett | Abstraktes Abschlussrätsel | Fünf Felder, eine Figur in der Hand (`GEORGE_HOLDING_PIECE`), Schachfigur der Gräfin (`CHESS_PIECE_56_GIVEN`). Einziges reines Logikrätsel mit eigenem Startpunkt. |

## Nachtzug

**Belegt:** `DOOR_ONE_63_OPEN`, `DOOR_TWO_63_OPEN`, `DOOR_THREE_63_OPEN`, `DOOR_65_OPEN`,
`DOOR_67_OPEN`, `WINDOW_66_OPEN`, `GEORGE_ON_ROOF`, `SEEN_EKLUND_63`, `SEQUENCE_69_FLAG`,
`SC69_TIMER`, Figur Vail (`VAIL_*`), Startpunkte für drei Abteile und „train_guard“.

| Rätsel | Muster | Ablauf (Rekonstruktion) |
| --- | --- | --- |
| Abteile durchsuchen | Türen in Reihenfolge | Drei Abteile, deren Türen nacheinander aufgehen; ein Fenster öffnen. |
| Aufs Dach | Außenweg | Durchs Fenster aufs Zugdach (`GEORGE_ON_ROOF`). |
| Kampf mit Zeitdruck | Reaktionssequenz | `SC69_TIMER`: kurze Sequenz, in der schnell das Richtige getan werden muss. |

## Schottland: Friedhof, Kirchturm, Krypta

**Belegt:** `LEFT_TREE_POINTER_71_FLAG`, `RIGHT_TREE_POINTER_71_FLAG`, `RUBBLE_72_FLAG`,
`PANEL_72_FLAG`, `NICO_AT_PANEL_72`, Maschine: `MACHINERY_HANDLE_FLAG`, `MACHINERY_COG_FLAG`,
`DEMON_RB_FLAG`, `DEMON_LB_FLAG`, `DEMON_COGS_FLAG`, `DEMON_PIPE_FLAG`, `DEMON_NOSE_FLAG`,
`DEMON_LEFT_COG_FLAG`, `DEMON_RIGHT_COG_FLAG`. Krypta: `SEEN_CRYPT_73`, `SEEN_GUNPOWDER_73`,
`GUIDO_73_HERE`, `EKLUND_KILLED`, `FINALE_OPTION_FLAG`. Gegenstände: Zahnrad 1 und 2, Griff,
Rohr (`COG_1`, `COG_2`, `HANDLE`, `PIPE`).

| Rätsel | Muster | Ablauf (Rekonstruktion) |
| --- | --- | --- |
| Die Bäume zeigen den Weg | Ausrichtung/Beobachtung | Zwei „Zeiger“ an Bäumen (`LEFT/RIGHT_TREE_POINTER_71`) ergeben eine Richtung bzw. einen Punkt. |
| Zu zweit am Mechanismus | Partner handelt gleichzeitig | Nico steht an einer Platte (`NICO_AT_PANEL_72`), George an einer anderen Stelle. |
| Die Dämonen-Maschine | Mechanik reparieren | Teile sammeln (zwei Zahnräder, Griff, Rohr) und an den richtigen Stellen der Maschine einsetzen; jede Stelle hat einen eigenen Zustand. |
| Finale | Entscheidung unter Druck | Schießpulver in der Krypta, Gegner, Endsequenz mit Auswahl (`FINALE_OPTION_FLAG`). |

---

## Querschnitt: Was in allen Kapiteln gleich bleibt

1. **Jedes Kapitel hat mindestens eine Ablenkung**, und jede funktioniert anders: Telefon
   (Arbeiter), Stecker (Putzmann), Zugluft (Museumswärter), Jongleur (Polizist), Hunde
   (Gärtner), Elektrik (Wirt).
2. **Jedes Kapitel hat ein Tier oder eine Figur mit eigenem Verhalten**, das man ausnutzt:
   Ziege, Katze, Gärtner, Kellnerin.
3. **Gegenstände wandern zwischen Kapiteln**: Hebeschlüssel in Paris, Irland, Montfaucon;
   Taschentuch als Spur in Paris und als Fackel in Spanien; der Kelch wird gefunden, poliert
   und erst beim zweiten Spanien-Besuch abgegeben.
4. **Kaum Zahlen:** In 52 Gegenständen und rund 465 Zuständen gibt es kein einziges
   Zahlenschloss. Das einzige reine Kopf-Rätsel ist das Schachbrett.
5. **Rätsel sind an Figuren gebunden**: 559 gespeicherte Figur-Reaktionen gegenüber einer
   Handvoll Mechanik-Rätseln.

## Baphomets Fluch 2 (aus Erinnerung)

Die Engine von Teil 2 (`engines/sword2`) ist vollständig datengetrieben; im Code stehen keine
Zustandsnamen. Was folgt, ist aus Spielkenntnis und **nicht** mit Code belegt.

| Rätsel | Muster |
| --- | --- |
| Gefesselt im Haus des Professors, eine giftige Spinne krabbelt heran, das Haus brennt | Gefahr mit Zeitfenster, Umgebung nutzen |
| Nico als zweite Spielfigur in eigenen Abschnitten | Perspektivwechsel, geteilte Informationen |
| Hafen von Marseille: Lagerhaus mit Wachen | Ablenkung, Außenweg |
| Mittelamerika: korrupte Beamte und ein General | Soziale Rolle, Bestechung, Tausch |
| Pyramide im Dschungel | Mechanik und Symbole |
| Karibik | Tauschketten über mehrere Figuren |
| London, Museum | Ablenkung des Wärters durch die zweite Figur |

**Offen:** eine vollständige Liste für Teil 2 braucht eine Komplettlösung als Quelle.
