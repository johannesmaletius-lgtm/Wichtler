#!/usr/bin/env python3
"""Prüft das Kopfrätsel aus Kapitel 4 (Sternenkarte, src/story/kapitel4.js).

Raster 5 x 5, x nach rechts, y nach unten. Start Eisinsel (0,4), Ziel Nordpol (4,0).
Polka fliegt nur nach rechts (R) oder oben (U). Regeln aus Brummbarts Reim:
  - Halt die Glocke dir zur Linken: Die Glocke ist mindestens einmal links neben uns, nie rechts,
    und wir fliegen nicht durch sie hindurch.
  - Lass die Tanne unter dir versinken: Der Weg führt über das Feld der Tanne.
  - Über die Mütze flieg nie hinaus: Der Weg berührt das Feld der Mütze nicht.
SOMMER ist die Sternenscheibe, wie sie im Wunschbuch liegt; WINTER ist der Himmel heute Nacht,
also die Scheibe um 180 Grad gedreht.

Geprüft wird: Mit WINTER gibt es genau einen gültigen Weg, mit SOMMER gibt es mindestens einen,
und keiner der SOMMER-Wege ist am echten Himmel richtig.

Aufruf: python3 tools/sternenkarte.py          (prüft die Lage aus dem Spiel)
        python3 tools/sternenkarte.py --suchen (listet alle Lagen, die die Bedingungen erfüllen)
"""
import itertools
import sys

N = 5
START, ZIEL = (0, 4), (4, 0)
SOMMER = {"glocke": (2, 1), "tanne": (1, 4), "muetze": (3, 1), "schlitten": (0, 3)}


def dreh(c):
    return (N - 1 - c[0], N - 1 - c[1])


def wege():
    ergebnis = []

    def weiter(p, w):
        if p == ZIEL:
            ergebnis.append(w[:])
            return
        x, y = p
        for d, q in (("R", (x + 1, y)), ("U", (x, y - 1))):
            if q[0] < N and q[1] >= 0:
                w.append((q, d))
                weiter(q, w)
                w.pop()

    weiter(START, [])
    return ergebnis


def gueltig(w, lage):
    zellen = [START] + [c for c, _ in w]
    if lage["muetze"] in zellen or lage["glocke"] in zellen or lage["tanne"] not in zellen:
        return False
    links = rechts = False
    for (x, y), d in w:
        l = (x, y - 1) if d == "R" else (x - 1, y)
        r = (x, y + 1) if d == "R" else (x + 1, y)
        links |= l == lage["glocke"]
        rechts |= r == lage["glocke"]
    return links and not rechts


def pruefe(sommer):
    winter = {k: dreh(v) for k, v in sommer.items()}
    alle = wege()
    w = [x for x in alle if gueltig(x, winter)]
    s = [x for x in alle if gueltig(x, sommer)]
    ok = len(w) == 1 and len(s) >= 1 and not any(gueltig(x, winter) for x in s)
    zeige = lambda liste: [" ".join("".join(d for _, d in x) for x in liste)]
    return ok, zeige(w), zeige(s)


if "--suchen" in sys.argv:
    felder = [(x, y) for x in range(N) for y in range(N) if (x, y) not in (START, ZIEL)]
    for g, t, m, sch in itertools.permutations(felder, 4):
        lage = {"glocke": g, "tanne": t, "muetze": m, "schlitten": sch}
        ok, w, s = pruefe(lage)
        if ok and dreh(sch) in ((3, 0), (4, 1), (3, 1)):
            print(lage, "Winter:", w, "Sommer:", s)
else:
    ok, w, s = pruefe(SOMMER)
    print("Lage (Sommer):", SOMMER)
    print("Richtiger Weg am Winterhimmel:", w)
    print("Wege, die nur auf der ungedrehten Karte passen:", s)
    print("OK" if ok else "FEHLER: Bedingungen nicht erfüllt")
    sys.exit(0 if ok else 1)
