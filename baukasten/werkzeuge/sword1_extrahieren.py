#!/usr/bin/env python3
"""Zieht Rätsel-relevante Daten aus dem ScummVM-Quellcode von Baphomets Fluch 1 (engines/sword1).

Der ScummVM-Code enthält keine Spielinhalte (Texte, Grafiken, Skripte liegen in den Spieldaten),
aber die Namen aller globalen Spielzustände, aller Inventar-Gegenstände, aller Gesprächsthemen
und die Debug-Startpunkte samt Inventar je Kapitel. Daraus lässt sich die Rätselstruktur ablesen.

Aufruf:
    git clone --depth 1 --filter=blob:none --sparse https://github.com/scummvm/scummvm
    cd scummvm && git sparse-checkout set engines/sword1 && cd ..
    python3 werkzeuge/sword1_extrahieren.py scummvm/engines/sword1 daten/
"""
import csv
import re
import sys
from collections import defaultdict
from pathlib import Path

# Figuren, deren Reaktions-Zustände nach dem Muster FIGUR_THEMA_FLAG benannt sind.
FIGUREN = """ALBERT ARTO ASSASSIN AYUB BASHER BENOIR CHANTELLE CLERK CONSULT COSTUMIER DOYLE DUANE ERIC EVA
FARMER FLOWER GARDENER GARD GENDARME GEND GOINFRE GORILLA HOSCOP JUGGLER KHAN LATVIAN LEARY LOBINEAU
MAGUIRE MANAGER MOUE NEJO NICO NURSE OBRIEN OLD PAINTER PEARL PIERMONT PRIEST RENEE RON ROSSO ROZZER
SAM SEAN STATUE_GUARD TCLERK TNIC TODRYK ULTAR VAS VAIL WEASEL WORKMAN COUNTESS GMASTER GATEKEEPER""".split()

# Zustände, die keine Reaktion auf ein Thema sind, sondern Gesprächstechnik.
TECHNIK = {"TEXT", "TALK", "CDT", "GOODBYE", "STOP", "SPEECH", "POS", "TARGET", "DIR", "IRRITATION",
           "ATTEMPT", "TALK_FLAG", "CDT_FLAG", "TEXT_TOGGLE", "PREAMBLE", "SUBJECT"}


def zustaende(defs_h: str):
    """Liest die Enum-Liste der Skriptvariablen aus sworddefs.h."""
    start = defs_h.index("RETURN_VALUE")
    ende = defs_h.index("NON_ZERO_SCRIPT_VARS") if "NON_ZERO_SCRIPT_VARS" in defs_h else len(defs_h)
    namen = re.findall(r"^\s*([A-Z][A-Z0-9_]+)\s*(?:=\s*\d+\s*)?,", defs_h[start:ende], re.M)
    return list(dict.fromkeys(namen))


def figur_von(name: str):
    for f in sorted(FIGUREN, key=len, reverse=True):
        if name.startswith(f + "_"):
            return f, name[len(f) + 1:]
    return None, None


def kategorie(name: str) -> str:
    if re.search(r"_(TIMER|COUNT|COUNTER|ITERATION)\b|TIMER", name):
        return "Zeit/Zähler"
    if re.search(r"(DOOR|WINDOW|OPEN|SHUT|LOCKED|PANEL|MOVED|FLAP|TRAP|CUBICLE|WARDROBE)", name):
        return "Durchgang/Behälter"
    if re.search(r"(TAKEN|GOT_|GIVEN|_ON_|IN_CRACK|IN_HOLE|IN_CAVITY|ON_TABLE|ON_BAR|HOLDING)", name):
        return "Gegenstand bewegt"
    if re.search(r"^SEEN_|^BEEN_|^ENTERED_|^VISITED_|^READ_|^FOUND_|^SEARCHED_|^TRIED_|^KNOWS_|^EXPLAINED", name):
        return "Wissen/Besuch"
    if re.search(r"(HERE|POSITION|AT_|_ON_|SCREEN|RETURNING|DRINKING|SNEEZING|AWAKE|ANNOYED|CHECKING|DISTURBED|TANGLED|STUCK|BACKING|FALLING|RAN_OFF|BURNING|CHARRED|LIT|BURNT|UNPLUGGED|PULLED|WET)", name):
        return "Figur/Welt-Zustand"
    return "Sonstiges"


def main(src: Path, out: Path):
    out.mkdir(parents=True, exist_ok=True)
    defs_h = (src / "sworddefs.h").read_text(encoding="latin-1")
    staticres = (src / "staticres.cpp").read_text(encoding="latin-1")

    alle = zustaende(defs_h)
    # Interne Engine-Variablen am Anfang überspringen (bis zum ersten Spielzustand).
    erste = alle.index("TEMP_FLAG") + 1 if "TEMP_FLAG" in alle else 0
    spiel = alle[erste:]

    reaktionen = defaultdict(set)
    welt = []
    for n in spiel:
        f, rest = figur_von(n)
        if f:
            thema = re.sub(r"_FLAG$", "", rest)
            if thema not in TECHNIK and not thema.endswith("_FLAG"):
                reaktionen[f].add(thema)
            continue
        welt.append(n)

    with open(out / "bs1-zustaende.csv", "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["zustand", "kategorie"])
        for n in welt:
            w.writerow([n, kategorie(n)])

    with open(out / "bs1-figuren-reaktionen.csv", "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["figur", "anzahl_themen", "themen"])
        for f, th in sorted(reaktionen.items(), key=lambda x: -len(x[1])):
            w.writerow([f, len(th), " ".join(sorted(th))])

    inventar = re.findall(r"\{\s*//\s*(\d+)\s+([A-Z_0-9]+)", staticres[staticres.index("_objectDefs"):staticres.index("_subjectList")])
    with open(out / "bs1-inventar.csv", "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["nr", "gegenstand"])
        w.writerows(inventar)

    themen = re.findall(r"ICON_([A-Z0-9_]+)", staticres[staticres.index("_subjectList"):staticres.index("_scriptList")])
    with open(out / "bs1-gespraechsthemen.csv", "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["nr", "thema"])
        for i, t in enumerate(themen, start=257):
            w.writerow([i, t])

    # Debug-Startpunkte: Ort, Zustände, Inventar.
    zeilen = []
    for m in re.finditer(r"const uint8 (g_\w+)\[\] = \{\s*(?://\s*(.*?))?\n(.*?)\n\};", staticres, re.S):
        name, ort, koerper = m.group(1), (m.group(2) or "").strip(), m.group(3)
        items = re.findall(r"opcAddObject, (\w+)", koerper)
        weg = re.findall(r"opcRemoveObject, (\w+)", koerper)
        vars_ = re.findall(r"LOGIC_SET_VAR\d+\((\w+), (\d+)\)", koerper)
        helfer = re.findall(r"RUN_HELPER_SCRIPT\((\w+)\)", koerper)
        zeilen.append([name, ort, " ".join(items), " ".join(weg),
                       " ".join(f"{k}={v}" for k, v in vars_), " ".join(helfer)])
    with open(out / "bs1-startpunkte.csv", "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["eintrag", "ort", "gegenstaende_dazu", "gegenstaende_weg", "zustaende", "hilfsskript"])
        w.writerows(zeilen)

    print(f"{len(welt)} Welt-Zustände, {len(reaktionen)} Figuren, "
          f"{sum(len(v) for v in reaktionen.values())} Figur-Reaktionen, "
          f"{len(inventar)} Gegenstände, {len(themen)} Themen, {len(zeilen)} Startpunkte")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(Path(sys.argv[1]), Path(sys.argv[2]))
