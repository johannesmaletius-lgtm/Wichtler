# Rätselmuster

Bausteine für eigene Rätsel, gewonnen aus Baphomets Fluch 1. Jedes Muster hat:

- **Kern:** die Idee in einem Satz
- **In Baphomets Fluch:** wo es vorkommt (Zustandsnamen aus dem Code)
- **Bauplan:** was man dafür im eigenen Spiel anlegen muss
- **Schwerer machen / fair halten:** Regler für den Schwierigkeitsgrad
- **Beispiel:** eine neue Idee in einem anderen Setting, nicht aus dem Spiel kopiert

Die Muster sind nach Gruppen sortiert. Ein gutes Kapitel mischt Muster aus **mindestens drei
Gruppen** (siehe [`04-schwierigkeit.md`](04-schwierigkeit.md)).

**Übersicht**

- [Gruppe A: Menschen bewegen](#gruppe-a-menschen-bewegen) (1–6)
- [Gruppe B: Gegenstände verwandeln](#gruppe-b-gegenstände-verwandeln) (7–11)
- [Gruppe C: Die Welt hat eigene Regeln](#gruppe-c-die-welt-hat-eigene-regeln) (12–16)
- [Gruppe D: Wege finden](#gruppe-d-wege-finden) (17–19)
- [Gruppe E: Wissen als Schlüssel](#gruppe-e-wissen-als-schlüssel) (20–22)
- [Gruppe F: Spannung](#gruppe-f-spannung) (23–24)

---

## Gruppe A: Menschen bewegen

Das Hindernis ist eine Person. Sie hat einen Grund, im Weg zu sein, und man ändert nicht die
Tür, sondern die Person.

### 1. Ablenkung durch Ereignis

**Kern:** Man löst irgendwo etwas aus, worauf der Wächter reagieren *muss*, und nutzt die Lücke.

**In Baphomets Fluch:** sechsmal, jedes Mal anders. Straßenarbeiter und Telefon
(`WORKMAN_PHONE_ALERT_FLAG`), Putzmann und Bohnermaschine (`PULLED_PLUG_33`, `SAM_RETURNING`),
Museumswärter und Zugluft (`WINDOW_DRAUGHT_FLAG`, `CLOSING_WINDOW_FLAG`), Polizist und Jongleur
(`ROZZER_JUGGLER_FLAG`), Gärtner und Hunde (`DOGS_DISTURBED`), Wirt und Elektrik
(`PUB_ELEC_FLAG`).

**Bauplan:**
1. Wächter mit **Pflicht** (er bewacht etwas) und **Schwäche** (etwas, das ihm wichtiger ist).
2. Ein Auslöser **an anderer Stelle** als die bewachte Sache.
3. Ein Rückweg des Wächters: Er kommt nach einer Weile zurück (Zähler), damit die Lücke
   genutzt werden muss.
4. Einen Hinweis auf die Schwäche im Gespräch („Wenn mir noch einmal jemand an meine Maschine
   geht …“).

**Schwerer machen:**
- Der Auslöser braucht selbst einen Gegenstand (Sicherungsdraht, Münze fürs Telefon).
- Die Schwäche erfährt man von einer **anderen** Figur.
- Zwei Wächter, die man nacheinander ablenken muss.

**Fair halten:** Der Wächter muss seine Schwäche sichtbar zeigen (er poliert ständig seine
Maschine). Nie eine Ablenkung, für die es im Spiel keinen Hinweis gibt.

**Beispiel:** Der Speisewagen-Koch lässt niemanden in die Kühlkammer. Er ist stolz auf seine
Suppe. Wer die Notbremse-Glocke im Nachbarwagen kurz anschlägt, bringt den Topf zum
Überschwappen; der Koch rennt zum Herd.

### 2. Verkleidung mit Requisit

**Kern:** Man wird zu jemandem, dem die Figur gehorcht. Die Kleidung allein reicht nicht, es
braucht ein glaubwürdiges Requisit.

**In Baphomets Fluch:** weißer Kittel aus dem Schrank (`WHITE_COAT_FLAG`, Hilfsskript
`HELP_WHITECOAT`) und dazu der Druckmesser (`PRESSURE_GAUGE`), damit Schwester und Polizist dem
„Arzt“ glauben (`NURSE_GAUGE_FLAG`, `BENOIR_GAUGE_FLAG`, `CONSULT_GAUGE_FLAG`).

**Bauplan:**
1. Eine Rolle, die Zugang hat (Arzt, Schaffner, Lieferant).
2. Kleidungsstück an einem schwer erreichbaren Ort (meist hinter einer Ablenkung, Muster 1).
3. Ein Requisit, nach dem die Figur fragt, wenn man ohne kommt („Wo ist Ihr Stethoskop?“).
4. Die Figur verhält sich danach **anders**: neue Gesprächsthemen, sie lässt einen durch.

**Schwerer machen:** Die Figur prüft zweimal (Kleidung, dann Requisit, dann Fachwort aus einem
anderen Gespräch).

**Fair halten:** Der erste Versuch ohne Requisit muss klar sagen, was fehlt.

**Beispiel:** Mit Schaffnermütze und Lochzange darf man in den Postwagen; ohne Lochzange
sagt die Postbeamtin: „Und wie wollen Sie meine Fahrkarte entwerten?“

### 3. Zeigen statt benutzen

**Kern:** Man zeigt einer Figur einen Gegenstand, und sie erzählt etwas, das niemand sonst weiß.

**In Baphomets Fluch:** 559 gespeicherte Reaktionen „Figur × Gegenstand/Thema“ bei 55 Figuren
(siehe [`daten/bs1-figuren-reaktionen.csv`](../daten/bs1-figuren-reaktionen.csv)). Der
Kostümverleih erkennt am Taschentuch und am Foto den Kunden (`COSTUMIER_TISSUE_FLAG`,
`COSTUMIER_PHOTO_FLAG`).

**Bauplan:**
1. Eine Tabelle Figur × Gegenstand. Für jede Kombination mindestens eine Zeile Text.
2. Genau **eine** Kombination bringt die Geschichte weiter, die anderen erzählen Charakter.
3. Wanderthemen: drei bis fünf Spuren, zu denen jede Figur eine Meinung hat.

**Schwerer machen:** Die entscheidende Figur reagiert nur auf die **Kombination** zweier Spuren
(zuerst das Foto, dann das Taschentuch).

**Fair halten:** Wer den richtigen Gegenstand der falschen Person zeigt, bekommt einen Fingerzeig
(„Fragen Sie doch beim Kostümverleih“).

**Beispiel:** Ein Knopf mit Wappen bedeutet dem Barkeeper nichts, der alten Dame im Schlafwagen
aber sehr viel: „Das ist vom Mantel meines Mannes. Er ist vor zwanzig Jahren …“

### 4. Gefallen gegen Gefallen (Tauschkette)

**Kern:** Die Figur gibt, was man braucht, nur gegen etwas, das sie braucht; und das bekommt man
nur bei einer dritten Figur.

**In Baphomets Fluch:** der Kelch für die Gräfin, erst poliert, dann beim zweiten Besuch
(`CHALICE_56_GIVEN`, `PRIEST_CHALICE_FLAG`, `SPAIN_VISIT` = 2); der Taxifahrer in Syrien
(`ULTAR_TAXI_FLAG`).

**Bauplan:** eine Kette A will X, X hat B, B will Y. Jede Figur sagt klar, was sie will.

**Schwerer machen:** Kette über **zwei Kapitel** strecken. Oder: Der Gegenstand muss erst
**verwandelt** werden (Muster 7), bevor A ihn annimmt.

**Fair halten:** Länge höchstens drei Glieder; jede Figur nennt ihren Wunsch selbst.

**Beispiel:** Das Mädchen tauscht den Schlüssel nur gegen eine Murmel; die Murmel liegt im
Klavier, das der Musiker nur öffnet, wenn man ihm seine verlorenen Noten bringt.

### 5. Figur mit Erholungszeit

**Kern:** Eine Figur ist kurz nicht ansprechbar (ohnmächtig, schläft, betrunken, wütend) und
braucht Zeit oder ein Mittel.

**In Baphomets Fluch:** die Kellnerin nach der Explosion (`CHANTELLE_FAINT_FLAG`,
`CHANTELLE_BRANDY_FLAG`, `CHANTELLE_WAKE_COUNTER`), der Gärtner mit Reizbarkeit
(`GARDENER_IRRITATION`), der Weber (`ARTO_IRRITATION_FLAG`).

**Bauplan:** ein Zähler pro Figur. Bei jedem Ansprechen sinkt bzw. steigt er; mit einem Mittel
springt er auf den Zielwert.

**Schwerer machen:** Zu häufiges Ansprechen macht es schlimmer (Reizbarkeit steigt), man muss
erst etwas anderes tun.

**Fair halten:** Die Figur sagt deutlich, in welchem Zustand sie ist.

### 6. Partner als Werkzeug

**Kern:** Die zweite Figur kann etwas, was die Spielfigur nicht kann: woanders stehen, jemanden
ablenken, gleichzeitig einen Hebel ziehen.

**In Baphomets Fluch:** Nico an der Platte im Kirchturm (`NICO_AT_PANEL_72`), Nico am Telefon als
Hinweisgeberin (`NICO_PHONE_FLAG`, `NICO_RINGING_BACK_FLAG`).

**Bauplan:** zwei Orte, die gleichzeitig bedient werden müssen; eine Anweisung an den Partner
(„Halt das fest“).

**Beispiel:** Der Partner bleibt im Gepäckwagen und klopft dreimal an die Wand, sobald der
Schaffner kommt.

---

## Gruppe B: Gegenstände verwandeln

Ein Gegenstand ist nicht fertig, wenn man ihn findet. Er wird verändert, kombiniert oder an
einer ungewohnten Stelle eingesetzt.

### 7. Abdruck und Nachbildung

**Kern:** Man kopiert etwas, das man nicht mitnehmen darf: Schlüssel, Siegel, Fußspur.

**In Baphomets Fluch:** Seife → Seife mit Abdruck → Gips (`SOAP`, `SOAP_IMP`, `SOAP_PLAS`),
falscher Schlüssel → bemalter Schlüssel (`FALSE_KEY`, `PAINTED_KEY`, `STATUETTE_PAINT`),
Gips-Nachbildung im Hohlraum (`REPLICA_IN_CAVITY`).

**Bauplan:**
1. Original, das man nur kurz in der Hand hat.
2. Weiches Material (Seife, Wachs, Knete, Brotteig).
3. Härtendes Material oder Werkzeug für die Kopie.
4. Optional: Tarnung der Kopie (Farbe), damit niemand den Tausch bemerkt.

**Schwerer machen:** Vier Schritte über drei Orte; das Original ist nur während einer Ablenkung
greifbar.

**Fair halten:** Das weiche Material muss beim Ansehen „formbar“ wirken („Die Seife ist noch
ganz weich vom heißen Wasser“).

**Beispiel:** Den Abdruck des Stempels der Postbeamtin in einen Butterwürfel aus dem
Speisewagen drücken, damit einen gefälschten Frachtbrief stempeln.

### 8. Improvisiertes Werkzeug

**Kern:** Zwei unscheinbare Gegenstände ergeben zusammen ein Werkzeug.

**In Baphomets Fluch:** Handtuch zerschneiden, mit Stock verbinden (`TOWEL_CUT`, `STICK`,
`STICK_TOWEL`), dann in einen Spalt (`TOWEL_IN_CRACK_54`).

**Bauplan:** Das Ziel braucht eine Eigenschaft (lang, weich, brennbar, magnetisch); kein
einzelner Gegenstand hat beide.

**Schwerer machen:** Einer der Teile muss erst vorbereitet werden (zerschneiden, nass machen).

**Beispiel:** Regenschirm + Kleiderbügel ergeben einen Haken, mit dem man den Schlüssel vom Dach
des Nachbarwagens angelt.

### 9. Reichweite verlängern, Feuer übertragen

**Kern:** Das Ziel ist zu hoch, zu heiß oder zu weit weg; man baut eine Verlängerung.

**In Baphomets Fluch:** Taschentuch auf den Kerzenlöscher, anzünden, damit die hohen Kerzen
entzünden (`HOLDING_SNUFFER`, `TISSUE_ON_SNUFFER`, `TISSUE_59_BURNING`,
`LECTERN_CANDLES_59_LIT`); vorher Fenster schließen gegen den Wind (`WINDOW_59_SHUT`).

**Schwerer machen:** Eine Störung, die erst beseitigt werden muss (Wind, Wasser, Wächter).

**Fair halten:** Der erste Versuch scheitert sichtbar („Die Flamme geht im Luftzug aus“).

### 10. Ein Werkzeug, viele Einsätze

**Kern:** Ein Gegenstand aus Kapitel 1 löst später ganz andere Probleme.

**In Baphomets Fluch:** die Hebeschlüssel für Kanaldeckel. Einsatz in der Pariser Gasse, an der
Burgmauer in Irland (`LIFTING_KEYS_IN_HOLE_23`), am Kanal in Montfaucon (`MANHOLE_36_FLAG`). Sie
sind in fast allen Kapitel-Startpunkten im Inventar.

**Bauplan:** ein Gegenstand mit allgemeiner Eigenschaft (hebeln, schneiden, leuchten), der
nicht verbraucht wird.

**Schwerer machen:** Der zweite Einsatz ist eine **Zweckentfremdung** (Hebeschlüssel als
Trittstufe statt als Hebel).

**Fair halten:** Das Inventar bleibt klein, damit der alte Gegenstand im Blick ist.

### 11. Gegenstand mit Zustand

**Kern:** Ein Gegenstand ändert sich mit der Zeit oder durch Behandlung, und nur ein Zustand
funktioniert.

**In Baphomets Fluch:** das nasse Bier-Handtuch, das wieder trocknet (`BEER_TOWEL_BEEN_WET`,
`WET_BEER_TOWEL_TIMER`), das Taschentuch, das verkohlt (`TISSUE_CHARRED`), der Kelch, der poliert
wird (`POLISHED_CHALICE`).

**Bauplan:** zwei bis drei Zustände eines Gegenstands, sichtbar am Symbol, und ein Weg zwischen
ihnen.

**Schwerer machen:** Der nötige Zustand hält nicht lange (Handtuch trocknet), also muss die
Vorbereitung in der richtigen Reihenfolge passieren.

**Beispiel:** Eine Thermoskanne mit heißem Tee taut ein vereistes Schloss auf, aber nur in den
ersten Minuten; danach ist der Tee kalt.

---

## Gruppe C: Die Welt hat eigene Regeln

Dinge passieren auch ohne den Spieler. Wer das Muster erkennt, nutzt den richtigen Moment.

### 12. Tier mit Verhalten

**Kern:** Ein Tier folgt einer festen Schleife; im richtigen Moment der Schleife ist es
verwundbar.

**In Baphomets Fluch:** die Ziege rammt George bei jedem Versuch (`BUTT_COUNT_24`), weicht zurück
(`FLEECY_BACKING_OFF`) und verheddert sich, wenn man den Moment nutzt (`FLEECY_TANGLED`,
`FLEECY_STUCK`); die Katze auf dem Regal (`CAT_ON_SHELF`, `CAT_RAN_OFF`, `CAT_TIMER`).

**Bauplan:** Zustandsmaschine mit 3–4 Phasen; eine Phase, in der eine Aktion wirkt.

**Schwerer machen:** Die Phase ist kurz; der Spieler muss den Klick vorbereiten (Gegenstand schon
in der Hand).

**Fair halten:** Scheitern ist harmlos und lustig (George wird umgerannt), nie tödlich.

### 13. Routine einer Figur

**Kern:** Eine Figur läuft eine feste Runde; an einer Stelle ist ihr Rücken frei.

**In Baphomets Fluch:** der Gärtner (`GARDENER_60_POSITION`, `GARDENER_60_CHECKING_DOGS`,
`GARD_BY_WELL`), der Wirt beim Gläserspülen (`GLASS_WASH_FLAG`), der trinkende Gast
(`DOYLE_DRINKING`), der niesende Gast (`RON_SNEEZING`).

**Bauplan:** Positionen und Zeiten der Runde; Hinweise, dass die Runde regelmäßig ist.

### 14. Vergänglicher Zustand der Welt

**Kern:** Etwas hält nur eine Weile: ein Fenster offen, eine Flamme an, eine Menschenmenge da.

**In Baphomets Fluch:** Menschenmenge um den Jongleur (`CROWD_FLAG`), Fenster mit Zugluft
(`WINDOW_DRAUGHT_FLAG`), Museums-Schließzeit (`MUSEUM_CLOSING_FLAG`).

### 15. Licht und Sicht

**Kern:** Ohne Licht sieht man nichts; mit umgelenktem Licht sieht man etwas Verborgenes.

**In Baphomets Fluch:** dunkler Keller in Irland („cellar dark“, Taschenlampe), Spiegel im Gang in
Spanien (`MIRROR_60_TAKEN`, `MIRROR_HINT`), Dreifuß mit Edelstein bzw. Linse in den Katakomben
(`TRIPOD_PUZZLE_FLAG`).

### 16. Mechanik reparieren

**Kern:** Eine alte Maschine fehlt Teile; man sammelt sie und setzt sie an die richtige Stelle.

**In Baphomets Fluch:** die Dämonen-Maschine in Schottland mit zwei Zahnrädern, Griff und Rohr
(`COG_1`, `COG_2`, `HANDLE`, `PIPE`, `DEMON_LEFT_COG_FLAG`, `DEMON_RIGHT_COG_FLAG`,
`DEMON_PIPE_FLAG`, `DEMON_NOSE_FLAG`).

**Schwerer machen:** Teile liegen in verschiedenen Räumen und haben ähnliche Formen; die
Reihenfolge des Einbaus zählt.

---

## Gruppe D: Wege finden

### 17. Außenweg

**Kern:** Die Tür ist zu; also geht man außen herum: Sims, Dach, Fenster, Lüftung.

**In Baphomets Fluch:** Hotel, aus Zimmer 15 über den Sims zu 16 (`WINDOW_15_OPEN`,
`CLIMBED_OUT_15_FLAG`, `WINDOW_16_FLAG`); Zugdach (`GEORGE_ON_ROOF`); Heuballen auf die
Burgmauer (`BEEN_UP_HAYBAILS`).

**Schwerer machen:** Der Außenweg ist von innen nicht zu sehen; erst ein Blick von draußen
verrät ihn.

### 18. Verstecken und warten

**Kern:** Man lässt sich einschließen, statt einzubrechen.

**In Baphomets Fluch:** Rüstung bzw. Sarkophag im Museum (`ARMOR_HIDE_FLAG`, `SARCOPHAGUS_FLAG`).

**Bauplan:** ein Ort, der zu einer bestimmten Zeit schließt; ein Versteck mit Hinweis
(„Groß genug für einen Menschen“).

### 19. Suchen mit Werkzeug

**Kern:** Das Ziel ist unsichtbar, bis man das richtige Suchwerkzeug hat.

**In Baphomets Fluch:** Wünschelrute aus Haselholz findet den verborgenen Brunnen (`HAZEL_WAND`,
`DOWSE_FLAG`, `FOUND_WELL_57`).

**Beispiel:** Ein Kompass schlägt im Gepäckwagen aus: In einem Koffer liegt ein Magnet.

---

## Gruppe E: Wissen als Schlüssel

### 20. Information öffnet Orte

**Kern:** Ein Ort existiert erst, wenn man von ihm erfährt.

**In Baphomets Fluch:** der Pariser Stadtplan füllt sich über Adressen (`HOTEL_ADDRESS_FLAG`,
`MUSEUM_ADDRESS_FLAG`, `HOSPITAL_ADDRESS_FLAG`, `MONTFACN_ADDRESS_FLAG`, …).

**Bauplan:** Liste der Orte; jeder hat einen Zustand „bekannt“; Gespräche setzen ihn.

**Schwerer machen:** Mehrere Orte gleichzeitig offen, nur einer bringt jetzt weiter.

### 21. Thema als Schlüssel

**Kern:** Man muss eine Figur nach etwas fragen, das man vorher woanders erfahren hat.

**In Baphomets Fluch:** 115 Gesprächsthemen als Symbole, die erst durch Ereignisse dazukommen
(`fnAddSubject`). Beispiele: `GOAT`, `LEPRECHAUN`, `PEAGRAM`, `PHRASE`.

**Fair halten:** Das neue Thema erscheint sichtbar in der Leiste, damit der Spieler merkt, dass
er etwas Neues weiß.

### 22. Rückkehr mit neuem Kontext

**Kern:** Ein bekannter Ort hat sich verändert, seit man das letzte Mal da war.

**In Baphomets Fluch:** `PARIS_FLAG` mit 18 Zuständen, `SPAIN_VISIT` 1 und 2, Café zerstört und
repariert (Startpunkte „cafe“ und „cafe repaired“).

**Bauplan:** pro Ort ein Zustand; jede Rückkehr bringt eine neue Figur, einen neuen Gegenstand
oder ein neues Thema.

---

## Gruppe F: Spannung

### 23. Gefahr mit Zeitfenster

**Kern:** Kurz wird es ernst; wer zögert, stirbt, darf aber sofort neu versuchen.

**In Baphomets Fluch:** Attentäter im Hotel (`HOTEL_ASSASSIN_BEEN`), Khan mit Waffe
(`GUN_54_FLAG`), Kampf im Nachtzug (`SC69_TIMER`), Todesbildschirm (`fnDeathScreen`).

**Fair halten:** Höchstens einmal pro Kapitel; Lösung vorher im Raum sichtbar; Neustart direkt
vor der Gefahr.

### 24. Ein Kopfrätsel als Höhepunkt

**Kern:** Am Ende eines langen Abschnitts ein abstraktes Rätsel, das sich wie eine Prüfung
anfühlt.

**In Baphomets Fluch:** genau eins im ganzen Spiel: das Schachbrett in Spanien
(`CHESS_SQUARE_1…5_FLAG`, Startpunkt „chess puzzle“).

**Fair halten:** sparsam einsetzen. Ein Kopfrätsel wirkt, weil es selten ist.
