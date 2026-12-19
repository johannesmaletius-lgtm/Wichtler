// Der Spielmotor: Zustand, Figuren, Klicks, Inventar, Sprechblasen, Auswahl, Uhr, Spielstand.
import { W, H, BAR, leinwand, R } from './pixel.js';
import { zeichneFigur, figur } from '../art/orte.js';
import { symbol } from '../art/symbole.js';
import { klang, istStumm, plappern } from './klang.js';
import { VARIANTEN } from '../story/varianten.js';

const SPEICHER = 'wichtler-spielstand-1';
// Rätselzeiten aller fertigen Kapitel, getrennt vom Spielstand: Der wird beim Kapitelwechsel und
// bei „New game“ ersetzt, die Zeiten sollen für die Auswertung erhalten bleiben (design/spielzeit.md).
const ZEITEN = 'wichtler-zeiten-1';
const SLOT = 18;
const TIPP_MS = 28; // so viele Millisekunden braucht ein Buchstabe, bis er in der Sprechblase steht
export const TON_KNOPF = [W - 16, H + 4, 13, 14]; // Ton an/aus, rechts in der Leiste (auch für Touch)
const LEISTE_BREITE = TON_KNOPF[0] - 4 - 4;       // Platz für Gegenstände links vom Tonknopf

// Die URL-Schalter sind Testwerkzeuge. Sie wirken nur lokal (localhost, 127.0.0.1, als Datei
// geöffnet), nicht auf der veröffentlichten Seite: Dort wären sie ein Schummelweg.
export const TESTBETRIEB = ['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname);
const params = new URLSearchParams(TESTBETRIEB ? location.search : '');
export const OPT = {
  uhr: Math.max(5, Number(params.get('uhr')) || 90), // Sekunden zwischen zwei Uhrschlägen
  schnell: params.has('schnell'),                  // Texte laufen schneller (Tests)
  debug: params.has('debug'),                      // Klickflächen anzeigen
  kapitel: Number(params.get('kapitel')) || 1,     // neues Spiel in diesem Kapitel beginnen
};

// Spieluhr für Abläufe: Warten, Sprechblasen und Hinweise zählen nur Zeit, in der das Spiel läuft.
// Ist der Tab versteckt, steht alles still: Zwischenszene, Spielzeit und Texte bleiben beisammen.
let uhrMs = 0;
const wecker = [];
export function jetztMs() { return uhrMs; }
export function warte(ms) {
  return new Promise((r) => { wecker.push({ bis: uhrMs + ms, r }); });
}
function ticke(dt) {
  uhrMs += dt * 1000;
  for (let i = wecker.length - 1; i >= 0; i--) {
    if (wecker[i].bis <= uhrMs) { const w = wecker[i]; wecker.splice(i, 1); w.r(); }
  }
}

// Kurzer Schlüssel für einen Satz (für den Spielstand: welche Variante zuletzt dran war).
function kurz(t) {
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export class Spiel {
  constructor(kapitelListe) {
    this.alle = kapitelListe;
    this.g = kapitelListe[0];
    this.zustand = null;
    this.modus = 'titel';
    this.t = 0;
    this.welt = leinwand(W, H + BAR);
    this.wichtler = { x: 0, y: 0, richtung: 'rechts', ziel: null, laufZeit: 0, name: 'wichtler' };
    this.fips = { x: 0, y: 0, richtung: 'rechts', ziel: null, laufZeit: 0, name: 'fips' };
    this.blase = null;        // aktuelle Sprechblase
    this.auswahl = null;      // offene Antwortauswahl
    this.gewaehlt = null;     // ausgewählter Gegenstand
    this.overlay = null;      // Ansicht über der Welt (Sternenkarte, Fernrohr), vom Kapitel gesetzt
    this.beschaeftigt = 0;
    this.kette = Promise.resolve(); // Aktionen laufen nacheinander, nie gleichzeitig
    this.unterwegs = 0;       // Wichtler läuft gerade zu einer Fläche, um sie danach zu benutzen
    this.laufMarke = 0;
    this.blende = 0;
    this.hinweisText = null;
    this.maus = { x: -1, y: -1 };
    this.ueber = null;
    this.tippZeit = {};
    this.speicherZeit = 0;
    this.standCache = undefined; // gelesener Spielstand für den Titel (undefined: noch nicht gelesen)
    this.gesperrt = false;       // ein anderer Tab spielt weiter: hier nichts mehr speichern
  }

  // ---------- Spielstand ----------

  neu(nummer = 1) {
    this.g = this.alle[nummer - 1] || this.alle[0];
    const s = this.g.start;
    this.zustand = {
      kapitel: this.g.nummer, ort: s.ort, x: s.x, y: s.y, inventar: [...s.inventar], flags: { ...(s.flags || {}) },
      geloest: {}, spielzeit: 0, letzterSchlag: 0, timer: {}, tippStufe: {},
    };
    this.endeDaten = null;
    this.overlay = null;
    this.platziere();
  }

  naechstes() { return this.alle[this.g.nummer] || null; }

  // Ein durchgespieltes Spiel (letztes Kapitel fertig) oder ein kaputter Stand zählt nicht als
  // Spielstand: „Continue“ hätte nichts fortzusetzen und finge still ein neues Spiel an.
  hatSpielstand() { return this.gespeichertesKapitel() !== null; }

  // Der Titel fragt jedes Bild: Nur einmal lesen, bis sich der Stand ändert.
  gecachterStand() {
    if (this.standCache === undefined) this.standCache = this.gelesenerStand();
    return this.standCache;
  }

  // Liest den Spielstand und prüft, ob er zu einem Kapitel passt. Unsinn (von Hand verändert,
  // halb geschrieben, aus einer alten Version) gibt null, dann beginnt ein neues Spiel.
  gelesenerStand() {
    try {
      const z = JSON.parse(localStorage.getItem(SPEICHER));
      if (!z || typeof z !== 'object') return null;
      const nr = z.kapitel === undefined ? 1 : z.kapitel;
      const k = Number.isInteger(nr) && this.alle[nr - 1];
      if (!k || typeof z.ort !== 'string' || !k.orte[z.ort]) return null;
      const objekt = (o) => o && typeof o === 'object' && !Array.isArray(o);
      if (!Array.isArray(z.inventar) || !objekt(z.flags) || !objekt(z.geloest)) return null;
      if (!Number.isFinite(z.x) || !Number.isFinite(z.y)) return null;
      z.kapitel = nr;
      z.inventar = [...new Set(z.inventar.filter((i) => typeof i === 'string' && k.gegenstaende[i]))];
      z.spielzeit = Number.isFinite(z.spielzeit) && z.spielzeit >= 0 ? z.spielzeit : 0;
      z.letzterSchlag = Number.isFinite(z.letzterSchlag) ? Math.min(z.letzterSchlag, z.spielzeit) : 0;
      if (!objekt(z.timer)) z.timer = {};
      if (!objekt(z.tippStufe)) z.tippStufe = {};
      if (!objekt(z.varianten)) z.varianten = {};
      return z;
    } catch { return null; }
  }

  // Kapitel des gespeicherten Spiels, ohne es zu laden (für den Titel).
  gespeichertesKapitel() {
    const z = this.gecachterStand();
    if (!z) return null;
    if (!z.flags.kapitel_fertig) return z.kapitel;
    return this.alle[z.kapitel] ? z.kapitel + 1 : null;
  }

  laden() {
    const z = this.gelesenerStand();
    if (!z) return false;
    if (z.flags.kapitel_fertig) {
      if (!this.alle[z.kapitel]) return false;
      this.neu(z.kapitel + 1);
      return true;
    }
    this.g = this.alle[z.kapitel - 1];
    this.zustand = z;
    this.overlay = null;
    this.platziere();
    return true;
  }

  // Gespeichert wird nur, wenn keine Aktion läuft: Eine Szene, die mehrere Dinge nacheinander
  // ändert, landet ganz oder gar nicht im Spielstand. Wer mittendrin neu lädt, steht wieder vor
  // der Szene und kann sie noch einmal auslösen, statt in einem halben Zustand festzustecken.
  // Was die Szene geändert hat, speichert aktion() an ihrem Ende. sofort: ausnahmsweise trotzdem.
  speichern(sofort = false) {
    if (!this.zustand || this.gesperrt) return;
    if (this.beschaeftigt && !sofort) return;
    this.zustand.x = Math.round(this.wichtler.x);
    this.zustand.y = Math.round(this.wichtler.y);
    this.standCache = undefined;
    try { localStorage.setItem(SPEICHER, JSON.stringify(this.zustand)); } catch { /* privat-Modus */ }
  }

  // ---------- Rätselzeiten ----------

  gesicherteZeiten() {
    try {
      const a = JSON.parse(localStorage.getItem(ZEITEN));
      return a && typeof a === 'object' && !Array.isArray(a) ? a : {};
    } catch { return {}; }
  }

  // Legt Spielzeit, Lösezeitpunkte und Hinweisstufen des gerade beendeten Kapitels ab. Wer ein
  // Kapitel noch einmal spielt, überschreibt nur dieses Kapitel.
  zeitenSichern() {
    const z = this.zustand;
    const a = this.gesicherteZeiten();
    a[z.kapitel] = {
      spielzeit: Math.round(z.spielzeit), geloest: { ...z.geloest }, hinweise: { ...z.tippStufe },
      fertigAm: new Date().toISOString().slice(0, 16),
    };
    try { localStorage.setItem(ZEITEN, JSON.stringify(a)); } catch { /* privat-Modus */ }
  }

  // Für Tester in der Browser-Konsole: console.table(wichtler.zeiten())
  // Eine Zeile pro gelöstem Rätsel, in der Reihenfolge des Lösens. „seit_vorigem“ ist die Spielzeit
  // seit dem davor gelösten Rätsel. Das laufende, noch nicht fertige Kapitel steht mit dabei.
  zeiten() {
    const a = this.gesicherteZeiten();
    const z = this.zustand;
    if (z && !z.flags.kapitel_fertig) a[z.kapitel] = { spielzeit: Math.round(z.spielzeit), geloest: z.geloest, laeuft: true };
    const zeilen = [];
    for (const k of Object.keys(a).map(Number).sort((x, y) => x - y)) {
      const e = a[k];
      let vorher = 0;
      for (const [id, t] of Object.entries(e.geloest || {}).sort((x, y) => x[1] - y[1])) {
        zeilen.push({ kapitel: k, raetsel: id, geloest_bei_s: t, seit_vorigem_s: t - vorher });
        vorher = t;
      }
      zeilen.push({ kapitel: k, raetsel: e.laeuft ? '(läuft noch)' : '(Kapitel gesamt)', geloest_bei_s: e.spielzeit, seit_vorigem_s: e.spielzeit - vorher });
    }
    return zeilen;
  }

  loeschen() {
    this.standCache = undefined;
    if (this.gesperrt) return;
    try { localStorage.removeItem(SPEICHER); } catch { /* egal */ }
  }

  platziere() {
    this.wichtler.x = this.zustand.x;
    this.wichtler.y = this.zustand.y;
    this.wichtler.ziel = null;
    this.fips.x = this.wichtler.x - 16;
    this.fips.y = this.wichtler.y + 2;
    this.fips.ziel = null;
  }

  get ort() { return this.g.orte[this.zustand.ort]; }

  // ---------- Abfragen für die Geschichte ----------

  hat(id) { return this.zustand.inventar.includes(id); }
  // Zählt, wie oft etwas schon passiert ist (für Antworten, die sich bei Wiederholung ändern).
  zaehle(k) {
    const z = this.zustand.zaehler || (this.zustand.zaehler = {});
    z[k] = (z[k] || 0) + 1;
    return z[k];
  }
  gezaehlt(k) { return (this.zustand.zaehler && this.zustand.zaehler[k]) || 0; }
  flag(k) { return !!this.zustand.flags[k]; }
  setze(k, v = true) { this.zustand.flags[k] = v; }
  geloest(id) { return !!this.zustand.geloest[id]; }
  loese(id) {
    if (!this.zustand.geloest[id]) {
      this.zustand.geloest[id] = Math.max(1, Math.round(this.zustand.spielzeit));
      this.speichern();
    }
  }
  gib(id, leise = false) {
    if (!this.hat(id)) this.zustand.inventar.push(id);
    if (!leise) klang.aufheben();
    this.speichern();
  }
  nimm(id) {
    this.zustand.inventar = this.zustand.inventar.filter((i) => i !== id);
    if (this.gewaehlt === id) this.gewaehlt = null;
  }
  tausche(alt, neu) {
    const i = this.zustand.inventar.indexOf(alt);
    if (i >= 0) this.zustand.inventar[i] = neu; else this.gib(neu, true);
    if (this.gewaehlt === alt) this.gewaehlt = null;
    klang.aufheben();
  }
  seitSchlag() { return this.zustand.spielzeit - this.zustand.letzterSchlag; }
  uhrPhase() { return this.seitSchlag() / OPT.uhr; }
  // Uhrzeit der großen Werkstattuhr: Jeder Schlag ist eine Viertelstunde. Das Kapitel legt mit
  // uhrStart (Stunde, z. B. 9.5 für halb zehn) fest, wann der erste Schlag fällt. So steht der
  // große Zeiger bei jedem Schlag genau auf einer Viertelstunde, und zwischen zwei Schlägen wandert
  // er gleichmäßig eine Viertelstunde weiter.
  uhrZeit() {
    const schlaege = Math.round(this.zustand.letzterSchlag / OPT.uhr);
    const min = Math.min(1, this.uhrPhase()) * 15;
    const gesamt = (this.g.uhrStart ?? 9) * 60 - 15 + schlaege * 15 + min;
    return { stunde: Math.floor(gesamt / 60) % 12, minute: gesamt % 60, gesamtMinuten: gesamt };
  }
  fipsDabei() { return this.flag('fips_dabei') && !(this.ort.ohneFips && this.ort.ohneFips(this)); }

  // ---------- Abläufe (geben Promises zurück) ----------

  // Abwechslung: Ein Satz, der schon einmal gesagt wurde, kommt beim nächsten Mal möglichst anders
  // (VARIANTEN in src/story/varianten.js). Eine Liste statt eines Satzes: einer davon, nie zweimal
  // hintereinander derselbe, und erst wieder von vorn, wenn alle einmal dran waren. Das erste Mal
  // steht immer der Satz aus dem Code da, so bleiben Szenen beim ersten Spielen, wie sie geschrieben sind.
  variante(text) {
    const liste = Array.isArray(text) ? text : (VARIANTEN[text] ? [text, ...VARIANTEN[text]] : null);
    if (!liste) return text;
    if (liste.length === 1) return liste[0];
    const z = this.zustand;
    const v = z ? (z.varianten || (z.varianten = {})) : (this.variantenOhneStand || (this.variantenOhneStand = {}));
    const k = kurz(liste[0]);
    const [letzte, schon] = v[k] || [-1, 0];
    const alle = liste.map((_, j) => j);
    let frei = alle.filter((j) => j !== letzte && !(schon & (1 << j)));
    if (!frei.length || liste.length > 30) frei = alle.filter((j) => j !== letzte);
    // Das erste Mal: der Satz aus dem Code (bei einer Liste ein beliebiger).
    const i = letzte < 0 && !Array.isArray(text) ? 0 : frei[Math.floor(Math.random() * frei.length)];
    const genutzt = schon | (1 << i);
    v[k] = [i, genutzt === (1 << liste.length) - 1 ? (1 << i) : genutzt];
    return liste[i];
  }

  async sag(wer, text) {
    text = this.variante(text);
    const dauer = OPT.schnell ? 120 + text.length * 4 : 1300 + text.length * 55;
    // Eine Blase, die noch steht, wird erst beendet: Sonst wartet ihr Ablauf für immer.
    if (this.blase) this.blaseWeiter();
    await new Promise((fertig) => {
      // gezeigt: so viele Buchstaben stehen schon da. In Tests (?schnell) steht der Satz sofort ganz.
      this.blase = { wer, text, start: uhrMs, bis: uhrMs + dauer, fertig, gezeigt: OPT.schnell ? text.length : 0 };
    });
  }

  // Klick oder Leertaste auf eine Sprechblase: Läuft der Text noch, steht er sofort ganz da;
  // steht er schon ganz da, geht es zum nächsten Satz.
  blaseKlick() {
    const b = this.blase;
    if (!b) return;
    if (b.gezeigt < b.text.length) b.gezeigt = b.text.length;
    else this.blaseWeiter();
  }

  // Schreibt die Sprechblase weiter und lässt den Sprecher dazu plappern.
  blaseSchreiben() {
    const b = this.blase;
    if (!b || b.gezeigt >= b.text.length) return;
    const neu = Math.min(b.text.length, Math.floor((uhrMs - b.start) / TIPP_MS));
    if (neu <= b.gezeigt) return;
    plappern(b.wer, b.text, b.gezeigt, neu);
    b.gezeigt = neu;
  }

  async sagAlle(zeilen) {
    for (const [wer, text] of zeilen) await this.sag(wer, text);
  }

  blaseWeiter() {
    if (this.blase) {
      const f = this.blase.fertig;
      this.blase = null;
      f();
    }
  }

  async waehle(optionen) {
    return new Promise((fertig) => {
      this.auswahl = { optionen, fertig, ueber: -1 };
    });
  }

  async geh(x, y) {
    const [x1, y1, x2, y2] = this.ort.laufen;
    const marke = ++this.laufMarke;
    this.wichtler.ziel = [Math.max(x1, Math.min(x2, x)), Math.max(y1, Math.min(y2, y))];
    while (this.wichtler.ziel) {
      if (marke !== this.laufMarke) return false;
      await warte(16);
    }
    return marke === this.laufMarke;
  }

  // Bricht einen angefangenen Weg ab, damit nach dem Ankommen keine zweite Aktion startet.
  halt() {
    this.laufMarke++;
    this.wichtler.ziel = null;
  }

  // Frei für etwas, das die Geschichte von sich aus anstößt (Warnung, Ablauf eines Timers).
  frei() {
    return !this.beschaeftigt && !this.blase && !this.auswahl && !this.unterwegs;
  }

  schau(richtung) { this.wichtler.richtung = richtung; }

  async warte(sek) { await warte(OPT.schnell ? sek * 150 : sek * 1000); }

  async geheZu(ortId, eingang) {
    this.halt(); // ein angefangener Weg zu einer Fläche gilt am neuen Ort nicht mehr
    for (let i = 1; i <= 8; i++) { this.blende = i / 8; await warte(25); }
    this.zustand.ort = ortId;
    const e = (this.ort.eingaenge && this.ort.eingaenge[eingang]) || this.ort.eingaenge.start;
    this.wichtler.x = e[0];
    this.wichtler.y = e[1];
    this.wichtler.richtung = e[2] || 'rechts';
    this.wichtler.ziel = null;
    this.fips.x = e[0] + (this.wichtler.richtung === 'rechts' ? -16 : 16);
    this.fips.y = e[1] + 2;
    this.fips.ziel = null;
    this.ueber = null;
    this.speichern();
    for (let i = 7; i >= 0; i--) { this.blende = i / 8; await warte(25); }
    if (this.ort.betreten) await this.ort.betreten(this);
  }

  // Jede Aktion wartet, bis die vorige fertig ist. So reihen sich z. B. eine Warnung aus dem Takt
  // und ein Gespräch hintereinander, statt sich gegenseitig die Sprechblasen wegzunehmen.
  async aktion(f) {
    if (!this.beschaeftigt) this.speichern(); // Stand vor der Szene: dorthin führt ein Neuladen zurück
    this.beschaeftigt++;
    const vorher = this.kette;
    let fertig;
    this.kette = new Promise((r) => { fertig = r; });
    try { await vorher; await f(); } catch (e) { console.error(e); } finally {
      this.beschaeftigt--;
      fertig();
      this.speichern();
    }
  }

  ende(daten) {
    this.endeDaten = daten;
    this.setze('kapitel_fertig');
    this.speichern(true);
    this.zeitenSichern();
    this.modus = 'ende';
    klang.geschafft();
  }

  hinweis(text, sek = 6) {
    this.hinweisText = { text, bis: uhrMs + sek * 1000 };
  }

  // ---------- Klickflächen ----------

  flaechen() {
    return (this.ort.flaechen || []).filter((f) => !f.wenn || f.wenn(this));
  }

  rechteck(f) { return typeof f.rechteck === 'function' ? f.rechteck(this) : f.rechteck; }

  figurRechteck(a, name) {
    const f = figur(name);
    return [a.x - 6, a.y - (f.ankerY - f.kopfY) - 2, 12, f.ankerY - f.kopfY + 2];
  }

  treffer(x, y) {
    if (y >= H) return null;
    const drin = ([rx, ry, rw, rh]) => x >= rx && y >= ry && x < rx + rw && y < ry + rh;
    if (drin(this.figurRechteck(this.wichtler, 'wichtler'))) return { figur: 'wichtler', name: 'Elfie' };
    if (this.fipsDabei() && drin(this.figurRechteck(this.fips, 'fips'))) return { figur: 'fips', name: 'Pip' };
    for (const f of this.flaechen()) if (drin(this.rechteck(f))) return f;
    return null;
  }

  // Abstand zweier Felder: Passen nicht alle nebeneinander, rücken sie zusammen (überlappen),
  // statt rechts aus dem Bild zu laufen.
  slotAbstand() {
    const n = this.zustand.inventar.length;
    return n * SLOT <= LEISTE_BREITE ? SLOT : (LEISTE_BREITE - SLOT) / (n - 1);
  }

  slotBei(x, y) {
    if (y < H + 2 || y > H + 2 + SLOT) return -1;
    const n = this.zustand.inventar.length, d = this.slotAbstand();
    if (x < 4 || x >= 4 + (n - 1) * d + SLOT - 2) return -1;
    const i = Math.min(n - 1, Math.floor((x - 4) / d));
    return i >= 0 ? i : -1;
  }

  // ---------- Eingaben ----------

  klick(x, y, ansehen, doppelt) {
    if (this.modus !== 'spiel') return;
    if (this.auswahl) {
      const i = this.auswahlBei(x, y);
      if (i >= 0) { const f = this.auswahl.fertig; this.auswahl = null; f(i); }
      return;
    }
    if (this.blase) { this.blaseKlick(); return; }
    if (this.beschaeftigt) return;
    this.hinweisText = null;
    if (this.overlay) { this.overlay.klick(this, x, y, ansehen); return; }

    const slot = this.slotBei(x, y);
    if (y >= H) {
      if (slot < 0) { this.gewaehlt = null; return; }
      const id = this.zustand.inventar[slot];
      if (ansehen) { this.gewaehlt = null; this.halt(); this.aktion(() => this.ansehenGegenstand(id)); return; }
      if (!this.gewaehlt) { this.gewaehlt = id; return; }
      if (this.gewaehlt === id) { this.gewaehlt = null; return; }
      const a = this.gewaehlt;
      this.gewaehlt = null;
      this.halt();
      this.aktion(() => this.kombiniere(a, id));
      return;
    }

    const f = this.treffer(x, y);
    if (ansehen) {
      this.gewaehlt = null;
      if (f) { this.halt(); this.aktion(() => this.ansehen(f)); }
      return;
    }
    if (f && f.figur) {
      const mit = this.gewaehlt;
      this.gewaehlt = null;
      this.halt();
      this.aktion(async () => {
        if (!mit) await this.g.tipp(this, f.figur);
        else if (this.hat(mit)) await this.g.mitFigur(this, f.figur, mit);
      });
      return;
    }
    if (!f) {
      this.gewaehlt = null;
      this.geh(x, y);
      return;
    }
    const mit = this.gewaehlt;
    this.gewaehlt = null;
    this.handle(f, mit, doppelt);
  }

  // Läuft zu (gx, gy) und meldet, ob danach die Aktion starten darf: nicht, wenn der Weg
  // abgebrochen wurde oder inzwischen etwas anderes läuft (sonst laufen zwei Abläufe gleichzeitig).
  async hinUndFrei(gx, gy) {
    this.unterwegs++;
    try {
      if (!(await this.geh(gx, gy))) return false;
    } finally { this.unterwegs--; }
    return !this.beschaeftigt && !this.blase && !this.auswahl && this.modus === 'spiel';
  }

  async handle(f, mit, doppelt) {
    this.klickZeit = this.zustand.spielzeit; // für Zeitfenster: zählt der Moment des Klicks, nicht die Ankunft
    if (f.ausgang && !mit) {
      if (!doppelt) {
        const [gx, gy] = (typeof f.geh === 'function' ? f.geh(this) : f.geh) || this.mitte(f);
        if (!(await this.hinUndFrei(gx, gy))) return;
      } else this.halt();
      this.aktion(async () => {
        if (f.darf && !(await f.darf(this))) return;
        await this.geheZu(f.ausgang, f.eingang || this.zustand.ort);
      });
      return;
    }
    if (f.geh) {
      const [gx, gy] = typeof f.geh === 'function' ? f.geh(this) : f.geh;
      if (!(await this.hinUndFrei(gx, gy))) return;
    } else if (this.beschaeftigt) return;
    if (f.blick) this.schau(f.blick);
    else this.schauZu(f);
    this.aktion(async () => {
      if (mit && !this.hat(mit)) return; // unterwegs verbraucht oder verwandelt (z. B. Kakao kalt geworden)
      if (mit) {
        const h = f.mit && f.mit[mit];
        if (h) await h(this);
        else if (f.mitSonst) await f.mitSonst(this, mit);
        else await this.g.passtNicht(this, mit, f);
      } else if (f.benutzen) await f.benutzen(this);
      else await this.ansehen(f);
    });
  }

  mitte(f) {
    const [x, y, w, h] = this.rechteck(f);
    return [x + w / 2, y + h];
  }

  schauZu(f) {
    const [x, , w] = this.rechteck(f);
    this.wichtler.richtung = x + w / 2 < this.wichtler.x ? 'links' : 'rechts';
  }

  async ansehen(f) {
    if (f.figur) return this.g.tipp(this, f.figur);
    if (!f.figur && this.rechteck(f)) this.schauZu(f);
    // Ein Ausgang ohne eigenen Text: nur der Name als Hinweis, keine Sprechblase (wird nicht vertont).
    if (f.ausgang && !f.ansehen) return this.hinweis(`→ ${f.name}`, 2);
    const a = typeof f.ansehen === 'function' ? f.ansehen : null;
    if (a) { await a(this); return; }
    const n = this.zaehle(`blick_${this.zustand.ort}_${f.id}`);
    if (n >= 3 && n % 2 === 1 && this.g.nochmalAngesehen) await this.sag('wichtler', this.g.nochmalAngesehen(this, f, n));
    else await this.sag('wichtler', f.ansehen || `${f.name}.`);
  }

  async ansehenGegenstand(id) {
    if (!this.hat(id)) return;
    const g = this.g.gegenstaende[id];
    const a = g.ansehen;
    if (typeof a === 'function') await a(this);
    else await this.sag('wichtler', a);
  }

  async kombiniere(a, b) {
    if (!this.hat(a) || !this.hat(b)) return;
    const k = this.g.kombinieren;
    const h = k[`${a}+${b}`] || k[`${b}+${a}`];
    if (h) await h(this);
    else await this.g.passtNicht(this, a, null, b);
  }

  bewege(x, y) {
    this.maus.x = x;
    this.maus.y = y;
    if (this.modus !== 'spiel') return;
    if (this.auswahl) { this.auswahl.ueber = this.auswahlBei(x, y); return; }
    if (this.overlay) { this.ueber = null; this.ueberSlot = -1; return; }
    this.ueber = y < H ? this.treffer(x, y) : null;
    const slot = this.slotBei(x, y);
    this.ueberSlot = slot;
  }

  // ---------- Takt ----------

  // Nur die Spieluhr weiterstellen (Titel, Ende): Ein Ablauf, der noch wartet, kommt so zu Ende.
  ticke(dt) { ticke(dt); }

  update(dt) {
    if (this.modus !== 'spiel') return;
    ticke(dt);
    this.t += dt;
    const z = this.zustand;
    z.spielzeit += dt;
    if (z.spielzeit - z.letzterSchlag >= OPT.uhr) {
      z.letzterSchlag = z.spielzeit;
      if (this.g.uhrKlang) this.g.uhrKlang(this); else if (!this.g.ohneUhr) klang.uhrschlag();
      if (this.g.uhrschlag) this.g.uhrschlag(this);
    }
    this.laufe(this.wichtler, dt, 48);
    if (this.flag('fips_dabei')) {
      const d = this.wichtler.richtung === 'rechts' ? -16 : 16;
      const zx = this.wichtler.x + d, zy = this.wichtler.y + 2;
      if (Math.hypot(zx - this.fips.x, zy - this.fips.y) > 10 && !this.fips.ziel) this.fips.ziel = [zx, zy];
      if (this.fips.ziel) this.fips.ziel = [zx, zy];
      this.laufe(this.fips, dt, 52, 3);
    }
    // Minispiele sind Ansichten (overlay) mit eigenem Takt: Sie laufen jedes Bild weiter.
    if (this.overlay && this.overlay.takt) this.overlay.takt(this, dt);
    this.blaseSchreiben();
    if (this.blase && uhrMs > this.blase.bis) this.blaseWeiter();
    if (this.g.takt) this.g.takt(this, dt);
    this.speicherZeit += dt;
    if (this.speicherZeit > 5) { this.speicherZeit = 0; this.speichern(); }
  }

  laufe(a, dt, tempo, nah = 0.8) {
    if (!a.ziel) return;
    const [zx, zy] = a.ziel;
    const dx = zx - a.x, dy = zy - a.y;
    const d = Math.hypot(dx, dy);
    if (d <= nah) {
      a.ziel = null;
      return;
    }
    const s = Math.min(d, tempo * dt);
    a.x += (dx / d) * s;
    a.y += (dy / d) * s;
    if (Math.abs(dx) > 0.5) a.richtung = dx > 0 ? 'rechts' : 'links';
    a.laufZeit += dt;
  }

  // ---------- Zeichnen (Welt in Pixeln) ----------

  zeichneWelt() {
    const { x } = this.welt;
    const o = this.ort;
    x.clearRect(0, 0, W, H + BAR);
    x.drawImage(o.hintergrund(), 0, 0);
    if (o.hinten) o.hinten(x, this, this.t);
    const dinge = o.figuren ? o.figuren(this, this.t) : [];
    dinge.push({ y: this.wichtler.y, mal: () => this.malFigur(x, this.wichtler, 'wichtler') });
    if (this.fipsDabei()) dinge.push({ y: this.fips.y, mal: () => this.malFigur(x, this.fips, 'fips') });
    dinge.sort((a, b) => a.y - b.y).forEach((d) => d.mal());
    if (o.vorn) o.vorn(x, this, this.t);
    if (this.overlay) this.overlay.zeichne(x, this, this.t);
    if (this.blende > 0) {
      x.save(); x.globalAlpha = this.blende; R(x, '#000', 0, 0, W, H); x.restore();
    }
    this.zeichneLeiste(x);
  }

  // Ein Ort kann Wichtler und Fips verstecken: ort.spielerBild(g, name) gibt 'weg' (gar nicht zu
  // sehen, etwa im dunklen Kamin), 'fuesse' (nur die Füße schauen unter dem Vorhang hervor) oder nichts.
  malFigur(x, a, name) {
    const laeuft = !!a.ziel;
    const bild = laeuft ? 1 + (Math.floor(a.laufZeit * 8) % 4) : 0;
    const art = this.ort.spielerBild ? this.ort.spielerBild(this, name) : null;
    if (art === 'weg') return;
    if (art === 'fuesse') {
      x.save();
      x.beginPath(); x.rect(0, Math.round(a.y) - 3, W, 4); x.clip();
      zeichneFigur(x, name, a.richtung, 0, a.x, a.y);
      x.restore();
      return;
    }
    zeichneFigur(x, name, a.richtung, bild, a.x, a.y);
  }

  zeichneLeiste(x) {
    R(x, '#2a1a10', 0, H, W, BAR);
    R(x, '#4a2e1c', 0, H, W, 1);
    R(x, '#1a100a', 0, H + 1, W, 1);
    const d = this.slotAbstand();
    this.zustand.inventar.forEach((id, i) => {
      const sx = Math.round(4 + i * d), sy = H + 3;
      const thema = this.g.gegenstaende[id].thema;
      R(x, this.gewaehlt === id ? '#8a6a3a' : (this.ueberSlot === i ? '#5a3a24' : '#3a2416'), sx, sy, SLOT - 2, SLOT - 2);
      if (thema) R(x, '#4a3a5a', sx, sy + SLOT - 3, SLOT - 2, 1);
      if (this.gewaehlt !== id) x.drawImage(symbol(this.g.gegenstaende[id].symbol), sx, sy);
    });
    this.zeichneTonKnopf(x);
  }

  // Lautsprecher rechts in der Leiste; durchgestrichen, wenn der Ton aus ist.
  zeichneTonKnopf(x) {
    const [kx, ky] = TON_KNOPF;
    const hell = '#c8b898', ueber = this.maus.x >= kx && this.maus.y >= ky && this.maus.x < kx + TON_KNOPF[2] && this.maus.y < ky + TON_KNOPF[3];
    const f = ueber ? '#ffe08a' : hell;
    R(x, f, kx + 2, ky + 5, 3, 4);                       // Gehäuse
    for (let i = 0; i < 4; i++) R(x, f, kx + 5 + i, ky + 4 - i, 1, 6 + 2 * i); // Trichter
    if (istStumm()) {
      for (let i = 0; i < 5; i++) { R(x, '#d04a3a', kx + 9 + i, ky + 4 + i, 1, 1); R(x, '#d04a3a', kx + 13 - i, ky + 4 + i, 1, 1); }
    } else {
      R(x, f, kx + 10, ky + 5, 1, 4);
      R(x, f, kx + 12, ky + 3, 1, 8);
    }
  }

  // ---------- Hilfen für die Oberfläche ----------

  sprecherPos(wer) {
    // Fips ist dabei, aber nicht zu sehen (wartet oben, klettert): Er ruft von dort, wo der Ort es sagt.
    if (wer === 'fips' && !this.fipsDabei()) return (this.ort.fipsRuf && this.ort.fipsRuf(this)) || [W / 2, 30];
    if (wer === 'wichtler' || wer === 'fips') {
      const a = wer === 'wichtler' ? this.wichtler : this.fips;
      const f = figur(wer);
      return [a.x, a.y - (f.ankerY - f.kopfY) - 4];
    }
    const s = this.g.sprecher[wer];
    return s && s.pos ? s.pos(this) : [W / 2, 30];
  }

  auswahlZeilen() {
    if (!this.auswahl) return [];
    const n = this.auswahl.optionen.length;
    const zh = 12;
    const y0 = H + BAR - 4 - n * zh;
    return this.auswahl.optionen.map((text, i) => ({ text, x: 8, y: y0 + i * zh, h: zh }));
  }

  auswahlBei(x, y) {
    const z = this.auswahlZeilen();
    for (let i = 0; i < z.length; i++) if (y >= z[i].y && y < z[i].y + z[i].h && x < W - 4) return i;
    return -1;
  }

  hoverText() {
    if (this.auswahl || this.beschaeftigt || this.blase) return null;
    if (this.overlay) return this.overlay.hover ? this.overlay.hover(this) : null;
    let ziel = null;
    if (this.ueberSlot >= 0 && this.maus.y >= H) ziel = this.g.gegenstaende[this.zustand.inventar[this.ueberSlot]].name;
    else if (this.ueber) ziel = this.ueber.ausgang ? `→ ${this.ueber.name}` : this.ueber.name;
    if (this.gewaehlt) {
      const g = this.g.gegenstaende[this.gewaehlt];
      const verb = g.thema ? 'Talk about' : 'Use';
      const bind = g.thema ? 'with' : 'on';
      return ziel && this.ueberSlot !== this.zustand.inventar.indexOf(this.gewaehlt) ? `${verb} “${g.name}” ${bind} ${ziel}` : `${verb} “${g.name}” …`;
    }
    return ziel;
  }

  // Für Tests: Ein offenes Minispiel sofort gewinnen (overlay.loesen). Nur lokal (TESTBETRIEB).
  minispielLoesen() {
    if (TESTBETRIEB && this.overlay && this.overlay.loesen) { this.overlay.loesen(this); return true; }
    return false;
  }

  // Für Tests: Bildschirm-Mitte einer Klickfläche in Welt-Pixeln.
  flaecheMitte(id) {
    if (id === 'wichtler') { const r = this.figurRechteck(this.wichtler, 'wichtler'); return [r[0] + r[2] / 2, r[1] + r[3] / 2]; }
    if (id === 'fips') { const r = this.figurRechteck(this.fips, 'fips'); return [r[0] + r[2] / 2, r[1] + r[3] / 2]; }
    const f = this.flaechen().find((k) => k.id === id);
    if (!f) return null;
    const [x, y, w, h] = this.rechteck(f);
    return [x + w / 2, y + h / 2];
  }

  slotMitte(id) {
    const i = this.zustand.inventar.indexOf(id);
    return i < 0 ? null : [Math.round(4 + i * this.slotAbstand()) + Math.min(8, this.slotAbstand() / 2), H + 3 + 8];
  }
}
