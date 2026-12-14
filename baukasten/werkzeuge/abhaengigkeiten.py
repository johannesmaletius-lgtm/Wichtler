#!/usr/bin/env python3
"""Prüft ein Kapitel als Rätsel-Abhängigkeitsdiagramm.

Aufruf:
    python3 werkzeuge/abhaengigkeiten.py vorlagen/kapitel-beispiel.json
    python3 werkzeuge/abhaengigkeiten.py kapitel.json --mermaid > kapitel.mmd

Format der JSON-Datei: siehe vorlagen/kapitel-beispiel.json.
Jedes Rätsel hat "braucht" und "ergibt" (Gegenstände, Themen, Weltzustände als Text),
"muster" (Nummern aus docs/03-raetselmuster.md) und optional "code": true für
Zahlen-/Buchstabenschlösser.

Ausgabe: Wellen (was ist wann lösbar), Tiefe, Breite, Sackgassen, unlösbare Rätsel
und die Mischregel aus docs/04-schwierigkeit.md.
"""
import json
import sys

GRUPPEN = {
    "A": range(1, 7),
    "B": range(7, 12),
    "C": range(12, 17),
    "D": range(17, 20),
    "E": range(20, 23),
    "F": range(23, 25),
}


def gruppe(nr):
    for name, bereich in GRUPPEN.items():
        if nr in bereich:
            return name
    return "?"


def wellen(kapitel):
    """Löst Rätsel in Wellen: in jeder Welle alles, was gerade lösbar ist."""
    vorhanden = set(kapitel.get("start", []))
    offen = {r["id"]: r for r in kapitel["raetsel"]}
    ergebnis = []
    while True:
        jetzt = [r for r in offen.values() if set(r.get("braucht", [])) <= vorhanden]
        if not jetzt:
            break
        ergebnis.append(jetzt)
        for r in jetzt:
            vorhanden.update(r.get("ergibt", []))
            del offen[r["id"]]
    return ergebnis, list(offen.values()), vorhanden


def tiefe(kapitel):
    """Längste Kette (Anzahl Rätsel) bis zu jedem Rätsel."""
    hersteller = {}
    for r in kapitel["raetsel"]:
        for ding in r.get("ergibt", []):
            hersteller.setdefault(ding, []).append(r["id"])
    nach_id = {r["id"]: r for r in kapitel["raetsel"]}
    merk = {}

    def t(rid, pfad=()):
        if rid in merk:
            return merk[rid]
        if rid in pfad:
            return 0  # Kreis, wird unten als unlösbar gemeldet
        vorher = [
            t(h, pfad + (rid,))
            for ding in nach_id[rid].get("braucht", [])
            for h in hersteller.get(ding, [])
        ]
        merk[rid] = 1 + max(vorher, default=0)
        return merk[rid]

    return {rid: t(rid) for rid in nach_id}


def sackgassen(kapitel):
    gebraucht = {d for r in kapitel["raetsel"] for d in r.get("braucht", [])}
    gebraucht.add(kapitel.get("ziel"))
    return [r for r in kapitel["raetsel"] if not set(r.get("ergibt", [])) & gebraucht]


def mischregel(kapitel, wellen_liste):
    muster = [m for r in kapitel["raetsel"] for m in r.get("muster", [])]
    gruppen = {gruppe(m) for m in muster}
    codes = sum(1 for r in kapitel["raetsel"] if r.get("code") or 24 in r.get("muster", []))
    breite = max((len(w) for w in wellen_liste), default=0)
    return [
        ("mindestens 3 Mustergruppen", len(gruppen - {"?"}) >= 3, ", ".join(sorted(gruppen))),
        ("mindestens 1 Rätsel aus Gruppe A (Menschen)", "A" in gruppen, ""),
        ("höchstens 1 Code-/Kopfrätsel", codes <= 1, f"{codes}"),
        ("mindestens 1 Verwandlung/Kombination (Gruppe B)", "B" in gruppen, ""),
        ("zeitweise 2+ Rätsel gleichzeitig lösbar", breite >= 2, f"maximal {breite}"),
    ]


def mermaid(kapitel):
    zeilen = ["flowchart TD"]
    hersteller = {}
    for r in kapitel["raetsel"]:
        for ding in r.get("ergibt", []):
            hersteller.setdefault(ding, []).append(r["id"])
    for r in kapitel["raetsel"]:
        text = r.get("name", r["id"]).replace('"', "'")
        zeilen.append(f'    {r["id"]}["{text}"]')
    for r in kapitel["raetsel"]:
        for ding in r.get("braucht", []):
            for h in hersteller.get(ding, []):
                zeilen.append(f'    {h} -->|"{ding}"| {r["id"]}')
    ziel = kapitel.get("ziel")
    if ziel:
        zeilen.append(f'    ZIEL(("{ziel}"))')
        for h in hersteller.get(ziel, []):
            zeilen.append(f"    {h} --> ZIEL")
    return "\n".join(zeilen)


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    with open(sys.argv[1], encoding="utf-8") as f:
        kapitel = json.load(f)
    if "--mermaid" in sys.argv:
        print(mermaid(kapitel))
        return

    print(f"# {kapitel.get('kapitel', sys.argv[1])}\n")
    w, unloesbar, vorhanden = wellen(kapitel)
    for i, welle in enumerate(w, 1):
        print(f"Welle {i}: " + " | ".join(r["id"] for r in welle))
    t = tiefe(kapitel)
    print(f"\nTiefe (längste Kette): {max(t.values(), default=0)}")
    print(f"Breite (max. gleichzeitig lösbar): {max((len(x) for x in w), default=0)}")
    print(f"Ziel erreichbar: {'ja' if kapitel.get('ziel') in vorhanden else 'NEIN'}")

    if unloesbar:
        print("\nUnlösbar (fehlende Voraussetzung oder Kreis):")
        for r in unloesbar:
            fehlt = sorted(set(r.get("braucht", [])) - vorhanden)
            print(f"  - {r['id']}: fehlt {', '.join(fehlt) or '(Kreis)'}")
    sack = sackgassen(kapitel)
    if sack:
        print("\nSackgassen (Ergebnis wird nirgends gebraucht):")
        for r in sack:
            print(f"  - {r['id']}")

    print("\nMischregel (docs/04-schwierigkeit.md):")
    for text, ok, info in mischregel(kapitel, w):
        print(f"  [{'x' if ok else ' '}] {text}" + (f" ({info})" if info else ""))


if __name__ == "__main__":
    main()
