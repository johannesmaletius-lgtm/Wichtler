"""Zieht alle gesprochenen Sätze aus den Kapiteln und schreibt ein Sprachskript für die Vertonung.

Aufruf: python3 tools/sprachskript.py
Ergebnis: design/sprachskript.csv (eine Zeile pro Satz, mit Sprecher) und eine Übersicht der Sätze und
Zeichen pro Sprecher auf der Konsole.
Gegenprobe: SAETZE=saetze.txt node tools/durchlauf-komplett.js <Bilderordner>, dann
python3 tools/sprachskript.py --pruefe saetze.txt (jeder im Spiel gesagte Satz muss im Skript stehen).

Der Sprecher ergibt sich aus der Stelle im Code, nicht aus der Nähe zu anderen Sätzen:
  g.sag('fips', …)            -> Pip (auch durch ZUFALL([…]), Bedingungen und Auswahl-Listen hindurch)
  ['knorz', '…'] (Paare)      -> Stampwell (sagAlle, Szenen-Listen)
  ansehen: '…'                -> Elfie
  TIPPS                       -> Pip, TIPPS_ALLEIN (Hinweise, bevor Fips dabei ist) -> Elfie
  werkelSaetze.hobel / .feile -> Chisel / Rasp, g.sag(id, …) in werkel() -> beide
  erwischt(g, '…')            -> Stampwell
Anzeige-Texte (name, titel, hinweis(), Auswahlzeilen in opt, Endtafel) sind keine Sprache.
Was das Skript nicht eindeutig zuordnen kann, meldet es als Fehler: dann den Code klarer schreiben.

Gleiche Sätze desselben Sprechers stehen nur einmal drin, sie werden nur einmal vertont.
Tiere (Hund, Huhu, Polka) sprechen nicht: Ihre Blasen bekommen ein Geräusch, keine Stimme.
"""
import csv
import os
import re
import sys

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAPITEL = [os.path.join(WURZEL, 'src', 'story', f'kapitel{n}.js') for n in range(1, 5)]
GEMEINSAM = os.path.join(WURZEL, 'src', 'story', 'gemeinsam.js')
WITZE = os.path.join(WURZEL, 'src', 'story', 'witze.js')
VARIANTEN = os.path.join(WURZEL, 'src', 'story', 'varianten.js')
NAMEN = {'wichtler': 'Elfie', 'fips': 'Pip', 'knorz': 'Stampwell', 'marzipa': 'Sugarplum', 'weihnachtsmann': 'Santa',
         'hobel': 'Chisel', 'feile': 'Rasp', 'frost': 'Mister Frost', 'amboss': 'Anvil', 'kind': 'Nora',
         'erzaehler': 'Narrator', 'brummbart': 'Grumblebeard'}
TIERE = {'hund', 'huhu', 'polka'}
SPRECHER = set(NAMEN) | TIERE

# Variablen, die für einen Sprecher stehen
SPRECHER_VARIABLE = {'id': {'hobel', 'feile'}}
# Listen und Tabellen, deren Texte ein bestimmter Sprecher sagt
LISTE = {
    'TIPPS': {'fips'}, 'TIPPS_ALLEIN': {'wichtler'}, 'antwort': {'marzipa'},
    # gemeinsam.js: Antworten auf Falsches und Wiederholtes
    'FALSCH': {'wichtler'}, 'FALSCH_NOCHMAL': {'wichtler'}, 'FALSCH_OFT': {'wichtler'}, 'BLICK_NOCHMAL': {'wichtler'},
    'FIPS_FALSCH': {'fips'},
    # witze.js: Fehlversuche je Gegenstand, Gegenstände auf Elfie und Pip, Plaudern
    'FALSCH_DING': {'wichtler'}, 'FIPS_FALSCH_MEHR': {'fips'}, 'AUF_ELFIE': {'wichtler'}, 'AUF_FIPS': {'fips'},
    'FRAGEN': {'wichtler'}, 'PLAUSCH_ENDE': {'wichtler'}, 'FIPS_PLAUSCH': {'fips'},
    # nochmalGefragt: jede Figur, die gefragt werden kann, sagt diese Sätze
    'NOCHMAL': {'knorz', 'marzipa', 'weihnachtsmann', 'frost', 'amboss', 'brummbart', 'hobel', 'feile'},
    'NOCHMAL_OFT': {'knorz', 'marzipa', 'weihnachtsmann', 'frost', 'amboss', 'brummbart', 'hobel', 'feile'},
}
# Hilfsfunktionen, die einen Satz als Argument bekommen: Name -> (Sprecher, Argument-Nummer)
SATZ_ARGUMENT = {'erwischt': ({'knorz'}, 1)}
# Schlüssel, deren Text nur angezeigt wird
ANZEIGE = {'name', 'titel', 'symbol', 'id', 'text', 'zeilen', 'inventar'}
# Aufrufe, deren Text nur angezeigt wird
ANZEIGE_AUFRUF = {'hinweis'}


class Unklar(Exception):
    pass


def tokens(src):
    """Zerlegt JavaScript grob in Strings, Namen, Zahlen und Zeichen. Kommentare fallen weg."""
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        if src.startswith('//', i):
            j = src.find('\n', i)
            i = n if j < 0 else j
        elif src.startswith('/*', i):
            i = src.find('*/', i) + 2
        elif c in '\'"`':
            j, buf = i + 1, ''
            while src[j] != c:
                if src[j] == '\\':
                    buf += src[j + 1]
                    j += 2
                    continue
                buf += src[j]
                j += 1
            yield ('str', buf, i)
            i = j + 1
        elif c.isalpha() or c in '_$':
            j = i
            while j < n and (src[j].isalnum() or src[j] in '_$'):
                j += 1
            yield ('id', src[i:j], i)
            i = j
        elif c.isdigit():
            j = i
            while j < n and (src[j].isalnum() or src[j] == '.'):
                j += 1
            yield ('num', src[i:j], i)
            i = j
        elif c.isspace():
            i += 1
        else:
            yield ('p', c, i)
            i += 1


class Rahmen:
    def __init__(self, klammer, aufruf, zuweisung, eltern_schluessel):
        self.klammer = klammer          # ( [ {
        self.aufruf = aufruf            # z. B. 'g.sag' vor (
        self.zuweisung = zuweisung      # z. B. 'opt' bei const opt = [
        self.eltern_schluessel = eltern_schluessel
        self.arg = 0                    # Nummer des Elements / Arguments
        self.erstes = []                # Tokens des ersten Elements
        self.schluessel = None          # aktueller Schlüssel in { }


def gesprochen(src, datei):
    """Liefert (pos, sprecher-menge, text) für jeden gesprochenen String."""
    toks = list(tokens(src))
    stapel = []
    ergebnis = []
    for k, (art, wert, pos) in enumerate(toks):
        vor = toks[k - 1] if k else ('p', ';', 0)
        nach = toks[k + 1] if k + 1 < len(toks) else ('p', ';', 0)
        oben = stapel[-1] if stapel else None
        if oben is not None and oben.arg == 0 and not (art == 'p' and wert in ',)]}'):
            oben.erstes.append((art, wert))
        if art == 'p' and wert in '([{':
            aufruf = None
            if wert == '(' and vor[0] == 'id' and vor[1] not in ('if', 'for', 'while', 'return', 'function', 'switch', 'catch'):
                namen, j = [vor[1]], k - 2
                while j >= 1 and toks[j][1] == '.' and toks[j - 1][0] == 'id':
                    namen.insert(0, toks[j - 1][1])
                    j -= 2
                aufruf = '.'.join(namen)
            zuweisung = None
            if vor[1] == '=' and k >= 2 and toks[k - 2][0] == 'id':
                zuweisung = toks[k - 2][1]
            stapel.append(Rahmen(wert, aufruf, zuweisung, oben.schluessel if oben else None))
            continue
        if art == 'p' and wert in ')]}':
            stapel.pop()
            continue
        if oben is None:
            continue
        if art == 'p' and wert == ',':
            oben.arg += 1
            oben.schluessel = None
            continue
        if oben.klammer == '{' and vor[1] in ('{', ',', 'async') and art in ('id', 'str') and nach[1] in (':', '('):
            oben.schluessel = wert
        if art != 'str':
            continue
        if oben.klammer == '{' and nach[1] == ':' and vor[1] in ('{', ','):
            continue  # ein Schlüssel in Anführungszeichen, z. B. 'kurbel+maus'
        if vor[1] == '=' or nach[1] in ('=', '!'):
            continue  # ein Vergleich, z. B. g.zustand.ort === 'wohnzimmer'
        wer = sprecher_fuer(stapel, wert)
        if wer:
            ergebnis.append((pos, wer, wert))
    return ergebnis


def sprecher_aus(tok, wo):
    """Sprecher aus dem ersten Argument von g.sag(…)."""
    texte = [w for a, w in tok if a == 'str']
    namen = [w for a, w in tok if a == 'id']
    if len(tok) == 1 and texte and texte[0] in SPRECHER:
        return {texte[0]}
    if len(tok) == 1 and namen and namen[0] in SPRECHER_VARIABLE:
        return SPRECHER_VARIABLE[namen[0]]
    if len(tok) == 1 and namen and namen[0] == 'sprecherId':
        return {'fips', 'wichtler'}
    raise Unklar(f'{wo}: Sprecher nicht eindeutig: {" ".join(w for _, w in tok)}')


def sprecher_fuer(stapel, text):
    if any(r.zuweisung == 'opt' or (r.aufruf or '').endswith('opt.push') for r in stapel):
        return None  # Auswahlzeilen sind Anzeige; was davon gesagt wird, steht ausgeschrieben in g.sag
    for i in range(len(stapel) - 1, -1, -1):
        r = stapel[i]
        eltern = stapel[i - 1] if i else None
        if r.klammer == '(':
            name = (r.aufruf or '').split('.')[-1]
            if r.aufruf is None or name in ('ZUFALL', 'sagAlle'):
                continue  # Klammern um einen Ausdruck, Zufallsauswahl, Szenenliste: weiter außen entscheiden
            if name == 'sag':
                if r.arg == 0:
                    return None
                if r.arg == 1:
                    return sprecher_aus(r.erstes, text[:40])
                return None
            if name in SATZ_ARGUMENT:
                wer, nr = SATZ_ARGUMENT[name]
                return wer if r.arg == nr else None
            return None  # g.setze('…'), g.loese('…'), hinweis(…), opt.push(…) …
        if r.klammer == '[':
            if r.eltern_schluessel in ANZEIGE:
                return None
            erstes = [w for a, w in r.erstes if a == 'str']
            hinweis_eintrag = eltern is not None and eltern.zuweisung in LISTE
            if len(r.erstes) == 1 and erstes and erstes[0] in SPRECHER and not hinweis_eintrag:
                return {erstes[0]} if r.arg >= 1 else None
            if r.zuweisung == 'opt':
                return None
            if r.zuweisung in LISTE:
                return LISTE[r.zuweisung]
            if r.eltern_schluessel in SPRECHER and eltern is not None and eltern.zuweisung == 'werkelSaetze':
                return {r.eltern_schluessel}
            if hinweis_eintrag and r.arg == 0:
                return None  # die Kennung eines Hinweises
            continue
        if r.klammer == '{':
            if eltern is not None and eltern.zuweisung == 'PLAUSCH' and r.eltern_schluessel in SPRECHER:
                return {r.eltern_schluessel}  # PLAUSCH = { knorz: { witz: […] } }: die Figur spricht
            if r.schluessel in ANZEIGE:
                return None
            if r.schluessel == 'ansehen':
                return {'wichtler'}
            if r.zuweisung in LISTE:
                return LISTE[r.zuweisung]
            continue
    return None


def varianten(text, reim):
    """Setzt bekannte Platzhalter ein. Ein Text mit Auswahl ergibt mehrere Sätze."""
    if '${' not in text:
        return [text]
    if 'REIM' in text:
        text = text.replace("${REIM.join(' ')}", ' '.join(reim))
        return [re.sub(r'\$\{REIM\[(\d)\]\}', lambda m: reim[int(m.group(1))], text)]
    wahl = re.search(r"\$\{[^}]*\? '((?:[^'\\]|\\.)*)' : '((?:[^'\\]|\\.)*)'\}", text)
    if wahl:
        return [text[:wahl.start()] + w.replace("\\'", "'") + text[wahl.end():] for w in wahl.groups()]
    raise Unklar(f'Platzhalter, den das Skript nicht kennt: {text[:60]}')


def pruefen(datei):
    """Gleicht die Sätze eines Durchlaufs (SAETZE=… node tools/durchlauf-komplett.js) mit dem Skript ab."""
    skript = {(r['speaker'], r['text']) for r in csv.DictReader(open(os.path.join(WURZEL, 'design', 'sprachskript.csv'), encoding='utf-8'))}
    fehlt, n = 0, 0
    for z in open(datei, encoding='utf-8'):
        if ': ' not in z:
            continue
        wer, text = z.rstrip('\n').split(': ', 1)
        if wer in TIERE:
            continue
        n += 1
        if (NAMEN[wer], text) not in skript:
            fehlt += 1
            print(f'fehlt im Skript: {NAMEN[wer]}: {text}')
    print(f'{n} gesagte Sätze geprüft, {fehlt} fehlen im Skript')
    return 1 if fehlt else 0


def main():
    if len(sys.argv) == 3 and sys.argv[1] == '--pruefe':
        return pruefen(sys.argv[2])
    zeilen, gesehen, tiere = [], set(), set()
    try:
        for nr, pfad in [(0, GEMEINSAM), (0, WITZE)] + list(enumerate(KAPITEL, 1)):
            if not os.path.exists(pfad):
                continue
            src = open(pfad, encoding='utf-8').read()
            r = re.search(r'const REIM = \[(.*?)\];', src, re.S)
            reim = [w for a, w, _ in tokens(r.group(1)) if a == 'str'] if r else []
            reim_bereich = r.span() if r else (-1, -1)
            for pos, wer, roh in gesprochen(src, pfad):
                if reim_bereich[0] <= pos < reim_bereich[1]:
                    continue  # die Reimzeilen einzeln stehen nur auf der Karte, gesprochen wird der ganze Reim
                for text in varianten(roh, reim):
                    for w in sorted(wer):
                        if w in TIERE:
                            tiere.add((NAMEN.get(w, w), text))
                        else:
                            eintragen(zeilen, gesehen, nr, w, text)
        varianten_eintragen(zeilen, gesehen)
    except Unklar as e:
        print('Fehler:', e)
        return 1
    schreiben(zeilen, tiere)
    return 0


def varianten_eintragen(zeilen, gesehen):
    """Die anderen Fassungen aus varianten.js sagt derselbe Sprecher wie den Satz aus dem Code."""
    if not os.path.exists(VARIANTEN):
        return
    src = open(VARIANTEN, encoding='utf-8').read()
    toks = [t for t in tokens(src) if t[0] in ('str', 'p')]
    wer_von = {}
    for nr, wer, text in list(zeilen):
        wer_von.setdefault(text, []).append((nr, {v: k for k, v in NAMEN.items()}[wer]))
    i = 0
    while i < len(toks):
        if toks[i][0] == 'str' and i + 2 < len(toks) and toks[i + 1][1] == ':' and toks[i + 2][1] == '[':
            satz, j, fassungen = toks[i][1], i + 3, []
            while toks[j][1] != ']':
                if toks[j][0] == 'str':
                    fassungen.append(toks[j][1])
                j += 1
            if satz not in wer_von:
                raise Unklar(f'varianten.js: Satz steht nicht im Code: {satz[:60]}')
            for nr, w in wer_von[satz]:
                for f in fassungen:
                    eintragen(zeilen, gesehen, nr, w, f)
            i = j
        i += 1


def eintragen(zeilen, gesehen, nr, wer, text):
    text = text.strip()
    if not re.search(r'[A-Za-z]', text):
        return
    if (wer, text) in gesehen:
        return
    gesehen.add((wer, text))
    zeilen.append((nr, NAMEN[wer], text))


def schreiben(zeilen, tiere):
    ziel = os.path.join(WURZEL, 'design', 'sprachskript.csv')
    zeilen.sort(key=lambda z: (z[0] == 0, z[0]))  # gemeinsame Sätze ans Ende
    with open(ziel, 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['nr', 'chapter', 'speaker', 'characters', 'text'])
        for i, (k, wer, text) in enumerate(zeilen, 1):
            w.writerow([f'{i:04d}', k or 'all', wer, len(text), text])
    summen = {}
    for _, wer, text in zeilen:
        s = summen.setdefault(wer, [0, 0])
        s[0] += 1
        s[1] += len(text)
    gesamt = sum(s[1] for s in summen.values())
    print(f'{len(zeilen)} Sätze, {gesamt} Zeichen -> {os.path.relpath(ziel, WURZEL)}')
    for wer, (anzahl, zeichen) in sorted(summen.items(), key=lambda e: -e[1][1]):
        print(f'  {wer:14} {anzahl:5} Sätze {zeichen:7} Zeichen')
    if tiere:
        print(f'Tiere ({len(tiere)} Blasen, Geräusch statt Stimme): ' + ', '.join(sorted({t for _, t in tiere})))


if __name__ == '__main__':
    sys.exit(main())
