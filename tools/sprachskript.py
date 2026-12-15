"""Zieht alle gesprochenen Sätze aus den Kapiteln und schreibt ein Sprachskript für die Vertonung.

Aufruf: python3 tools/sprachskript.py
Ergebnis: design/sprachskript.csv (eine Zeile pro Satz, mit Sprecher) und eine Übersicht der Zeichen
pro Sprecher auf der Konsole. Die Zuordnung zum Sprecher liest das Skript aus dem Code davor
(g.sag('fips', …), ['knorz', …], ansehen: …). Tipps spricht Fips, bevor er dabei ist Wichtler.
Gleiche Sätze desselben Sprechers stehen nur einmal drin, sie werden nur einmal vertont.
"""
import csv
import os
import re
import sys

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAPITEL = [os.path.join(WURZEL, 'src', 'story', f'kapitel{n}.js') for n in range(1, 5)]
SPRECHER = {'wichtler', 'fips', 'knorz', 'marzipa', 'weihnachtsmann', 'hobel', 'feile', 'frost', 'huhu',
            'amboss', 'polka', 'hund', 'kind', 'erzaehler', 'brummbart'}
NAMEN = {'wichtler': 'Wichtler', 'fips': 'Fips', 'knorz': 'Knorz', 'marzipa': 'Marzipa', 'weihnachtsmann': 'Santa',
         'hobel': 'Chisel', 'feile': 'Rasp', 'frost': 'Mister Frost', 'huhu': 'Hoohoo', 'amboss': 'Anvil',
         'polka': 'Polka', 'hund': 'Dog', 'kind': 'Nora', 'erzaehler': 'Narrator', 'brummbart': 'Grumblebeard'}


def literale(src):
    """Alle String-Literale mit Position, ohne Kommentare."""
    i, n = 0, len(src)
    while i < n:
        if src.startswith('//', i):
            j = src.find('\n', i)
            i = n if j < 0 else j
            continue
        if src.startswith('/*', i):
            i = src.find('*/', i) + 2
            continue
        c = src[i]
        if c in '\'"`':
            j, buf = i + 1, ''
            while j < n and src[j] != c:
                if src[j] == '\\':
                    buf += src[j + 1]
                    j += 2
                    continue
                buf += src[j]
                j += 1
            yield i, c, buf
            i = j + 1
            continue
        i += 1


def sprecher_fuer(src, pos, tipps):
    davor = src[max(0, pos - 260):pos]
    zeile = davor[davor.rfind('\n') + 1:]
    if re.search(r'(name|titel|symbol|text|hinweis\(|zeilen)\s*[:(]\s*\[?\s*$', zeile) or 'hinweis(' in zeile:
        return None
    if re.search(r'opt(\.push\(|\s*=\s*\[)', zeile):
        return None
    if tipps[0] <= pos < tipps[1]:
        return 'fips'
    treffer = [m for m in re.finditer(r"(?:sag\(|\[)\s*'(\w+)',", davor) if m.group(1) in SPRECHER]
    if treffer:
        return treffer[-1].group(1)
    if re.search(r'ansehen\s*:\s*$', zeile) or re.search(r'ansehen\s*:', zeile):
        return 'wichtler'
    return 'wichtler'


def main():
    zeilen, gesehen = [], set()
    for nr, pfad in enumerate(KAPITEL, 1):
        src = open(pfad, encoding='utf-8').read()
        a = src.find('const TIPPS = [')
        tipps = (a, src.find('\n];', a)) if a >= 0 else (-1, -1)
        r = re.search(r'const REIM = \[(.*?)\];', src, re.S)
        reim = [t for _, _, t in literale(r.group(1))] if r else []
        reim_bereich = r.span() if r else (-1, -1)
        fehlt = re.findall(r"fehlt\.push\('((?:[^'\\]|\\.)*)'\)", src)
        for pos, _, roh in literale(src):
            if reim_bereich[0] <= pos < reim_bereich[1]:
                continue  # die Reimzeilen einzeln stehen nur auf der Karte, gesprochen wird der ganze Reim
            for text in varianten(roh, reim, [f.replace("\\'", "'") for f in fehlt]):
                wer = sprecher_fuer(src, pos, tipps) if text else None
                if wer:
                    eintragen(zeilen, gesehen, nr, wer, text)
    schreiben(zeilen)
    return 0


def varianten(text, reim, fehlt):
    """Setzt bekannte Platzhalter ein. Ein Text mit Auswahl ergibt mehrere Sätze."""
    if '${' not in text:
        return [text]
    if 'REIM' in text:
        text = text.replace("${REIM.join(' ')}", ' '.join(reim))
        text = re.sub(r'\$\{REIM\[(\d)\]\}', lambda m: reim[int(m.group(1))], text)
        return [text]
    if 'fehlt.join' in text and fehlt:
        tr = re.search(r"fehlt\.join\('([^']*)'\)", text).group(1)
        rest = re.sub(r'\$\{fehlt\.join\([^}]*\)\}', '{}', text)
        return [rest.format(f) for f in fehlt] + [rest.format(tr.join(fehlt))]
    wahl = re.search(r"\$\{[^}]*\? '((?:[^'\\]|\\.)*)' : '((?:[^'\\]|\\.)*)'\}", text)
    if wahl:
        return [text[:wahl.start()] + w + text[wahl.end():] for w in wahl.groups()]
    return []  # Zahlen und Namen zur Laufzeit: Anzeige, keine Sprache


def eintragen(zeilen, gesehen, nr, wer, text):
    text = text.strip()
    if not re.search(r'[A-Za-z]', text) or not re.search(r'[.!?,]\s*$', text):
        return
    if text.startswith('.') or '/' in text or (wer, text) in gesehen:
        return
    gesehen.add((wer, text))
    zeilen.append((nr, NAMEN[wer], text))


def schreiben(zeilen):
    ziel = os.path.join(WURZEL, 'design', 'sprachskript.csv')
    with open(ziel, 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['nr', 'chapter', 'speaker', 'characters', 'text'])
        for i, (k, wer, text) in enumerate(zeilen, 1):
            w.writerow([f'{i:04d}', k, wer, len(text), text])
    summen = {}
    for _, wer, text in zeilen:
        s = summen.setdefault(wer, [0, 0])
        s[0] += 1
        s[1] += len(text)
    gesamt = sum(s[1] for s in summen.values())
    print(f'{len(zeilen)} Sätze, {gesamt} Zeichen -> {os.path.relpath(ziel, WURZEL)}')
    for wer, (anzahl, zeichen) in sorted(summen.items(), key=lambda e: -e[1][1]):
        print(f'  {wer:14} {anzahl:5} Sätze {zeichen:7} Zeichen')


if __name__ == '__main__':
    sys.exit(main())
