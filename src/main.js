// Start, Bildschirmgröße, Schleife, Eingaben und die Oberfläche in hoher Auflösung (Text).
import { W, H, BAR } from './engine/pixel.js';
import { Spiel, OPT, jetztMs, TON_KNOPF } from './engine/spiel.js';
import { klangStart, stummSchalten, musik } from './engine/klang.js';
import { symbol } from './art/symbole.js';
import { kapitel1 } from './story/kapitel1.js';
import { kapitel2 } from './story/kapitel2.js';
import { kapitel3 } from './story/kapitel3.js';
import { kapitel4 } from './story/kapitel4.js';
import { baueMenue, SPRUNG } from './menue.js';

const canvas = document.getElementById('spiel');
const ctx = canvas.getContext('2d');
const KAPITEL = [kapitel1, kapitel2, kapitel3, kapitel4];
const spiel = new Spiel(KAPITEL);
const START_KAPITEL = Math.max(1, Math.min(KAPITEL.length, Math.round(OPT.kapitel) || 1));
window.wichtler = spiel; // für Tests und Neugierige
const menue = baueMenue(KAPITEL);

let s = 1, ox = 0, oy = 0, dpr = 1;
const SCHRIFT = '"Trebuchet MS", "Segoe UI", Arial, sans-serif';

function groesse() {
  dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  let k = Math.min(innerWidth / W, innerHeight / (H + BAR));
  s = k;
  ox = Math.round((innerWidth - W * s) / 2);
  oy = Math.round((innerHeight - (H + BAR) * s) / 2);
}
addEventListener('resize', groesse);
groesse();

function welt(e) {
  return [(e.clientX - ox) / s, (e.clientY - oy) / s];
}

// ---------- Text in hoher Auflösung ----------

function text(t, lx, ly, { groesse: g = 7, farbe = '#fff', ausrichtung = 'center', rand = true, fett = true, alpha = 1 } = {}) {
  if (alpha <= 0) return;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.font = `${fett ? 'bold ' : ''}${Math.round(g * s * dpr)}px ${SCHRIFT}`;
  ctx.textAlign = ausrichtung;
  ctx.textBaseline = 'alphabetic';
  const px = (ox + lx * s) * dpr, py = (oy + ly * s) * dpr;
  if (rand) {
    ctx.lineWidth = Math.max(2, s * dpr * 0.9);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#120c0e';
    ctx.strokeText(t, px, py);
  }
  ctx.fillStyle = farbe;
  ctx.fillText(t, px, py);
  ctx.globalAlpha = 1;
}

function umbrechen(t, breite, g = 7) {
  ctx.font = `bold ${Math.round(g * s * dpr)}px ${SCHRIFT}`;
  const max = breite * s * dpr;
  const zeilen = [];
  let z = '';
  for (const wort of t.split(' ')) {
    const probe = z ? z + ' ' + wort : wort;
    if (ctx.measureText(probe).width > max && z) { zeilen.push(z); z = wort; } else z = probe;
  }
  if (z) zeilen.push(z);
  return zeilen;
}

function kasten(lx, ly, lw, lh, farbe = 'rgba(20,12,14,0.82)') {
  ctx.fillStyle = farbe;
  ctx.fillRect((ox + lx * s) * dpr, (oy + ly * s) * dpr, lw * s * dpr, lh * s * dpr);
}

// ---------- Oberfläche ----------

function zeichneBlase() {
  const b = spiel.blase;
  if (!b) return;
  const sp = spiel.g.sprecher[b.wer] || { farbe: '#fff' };
  const zeilen = umbrechen(b.text, 170);
  const zh = 8.5;
  let [x, y] = spiel.sprecherPos(b.wer);
  ctx.font = `bold ${Math.round(7 * s * dpr)}px ${SCHRIFT}`;
  const halb = Math.max(...zeilen.map((z) => ctx.measureText(z).width)) / (s * dpr) / 2;
  x = Math.max(halb + 3, Math.min(W - halb - 3, x));
  y = Math.max(zeilen.length * zh + 4, y);
  // Umbrochen wird der ganze Satz, gezeigt nur, was schon geschrieben ist: So springen die Zeilen nicht.
  // Jede Zeile steht deshalb links ab der Stelle, an der sie ganz gezeigt mittig stünde.
  let rest = b.gezeigt;
  zeilen.forEach((z, i) => {
    if (rest <= 0) return;
    const teil = z.slice(0, rest);
    rest -= z.length + 1; // +1: das Leerzeichen, an dem umbrochen wurde
    const ly = y - (zeilen.length - 1 - i) * zh;
    if (teil.length === z.length) { text(z, x, ly, { farbe: sp.farbe }); return; }
    const breite = ctx.measureText(z).width / (s * dpr);
    text(teil, x - breite / 2, ly, { farbe: sp.farbe, ausrichtung: 'left' });
  });
}

function zeichneAuswahl() {
  const zeilen = spiel.auswahlZeilen();
  if (!zeilen.length) return;
  kasten(0, zeilen[0].y - 4, W, H + BAR - zeilen[0].y + 4, 'rgba(18,10,12,0.9)');
  zeilen.forEach((z, i) => {
    const ueber = spiel.auswahl.ueber === i;
    text(`${ueber ? '▸ ' : '   '}${z.text}`, z.x, z.y + 9, { ausrichtung: 'left', farbe: ueber ? '#ffe08a' : '#e8dcc0', groesse: 7, rand: false });
  });
}

function zeichneHover() {
  const t = spiel.hoverText();
  if (!t) return;
  const y = spiel.maus.y >= H ? H - 4 : Math.max(10, spiel.maus.y - 12);
  text(t, Math.max(30, Math.min(W - 30, spiel.maus.x)), y, { farbe: '#f4efe6', groesse: 6.5 });
}

function zeichneHinweis() {
  const h = spiel.hinweisText;
  if (!h || jetztMs() > h.bis || spiel.blase || spiel.auswahl) return;
  // Über einem Minispiel läge der Hinweis auf dessen Knöpfen und Anleitung.
  if (spiel.overlay && ['socken', 'drechseln', 'labyrinth', 'heimflug'].includes(spiel.overlay.art)) return;
  const zeilen = umbrechen(h.text, 290, 6);
  kasten(0, H - 6 - zeilen.length * 8, W, zeilen.length * 8 + 4, 'rgba(18,10,12,0.75)');
  zeilen.forEach((z, i) => text(z, W / 2, H - 4 - (zeilen.length - 1 - i) * 8, { groesse: 6, farbe: '#e8dcc0', rand: false, fett: false }));
}

function zeichneOverlayTexte() {
  const o = spiel.overlay;
  if (!o || !o.texte) return;
  for (const t of o.texte(spiel)) text(t.text, t.x, t.y, t);
}

function zeichneZeiger() {
  if (!spiel.gewaehlt || spiel.maus.x < 0) return;
  const b = symbol(spiel.g.gegenstaende[spiel.gewaehlt].symbol);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(b, (ox + (spiel.maus.x - 8) * s) * dpr, (oy + (spiel.maus.y - 8) * s) * dpr, 16 * s * dpr, 16 * s * dpr);
}

function zeichneDebug() {
  if (!OPT.debug || spiel.modus !== 'spiel') return;
  ctx.strokeStyle = 'rgba(0,255,120,0.8)';
  ctx.lineWidth = 1;
  for (const f of spiel.flaechen()) {
    const [x, y, w, h] = spiel.rechteck(f);
    ctx.strokeRect((ox + x * s) * dpr, (oy + y * s) * dpr, w * s * dpr, h * s * dpr);
  }
  const [x1, y1, x2, y2] = spiel.ort.laufen;
  ctx.strokeStyle = 'rgba(255,200,0,0.8)';
  ctx.strokeRect((ox + x1 * s) * dpr, (oy + y1 * s) * dpr, (x2 - x1) * s * dpr, (y2 - y1) * s * dpr);
  text(`Clock: ${Math.round(OPT.uhr - spiel.seitSchlag())} s`, W - 4, 10, { ausrichtung: 'right', groesse: 6 });
}

// ---------- Titel und Ende ----------

const knoepfe = [];
function knopf(id, t, ly) {
  knoepfe.push({ id, x: W / 2 - 50, y: ly - 9, w: 100, h: 13 });
  const ueber = spiel.maus.x >= W / 2 - 50 && spiel.maus.x < W / 2 + 50 && spiel.maus.y >= ly - 9 && spiel.maus.y < ly + 4;
  kasten(W / 2 - 50, ly - 9, 100, 13, ueber ? 'rgba(138,42,42,0.95)' : 'rgba(40,22,18,0.9)');
  text(t, W / 2, ly, { groesse: 7, farbe: ueber ? '#ffe08a' : '#f4efe6' });
}

function zeichneTitel() {
  knoepfe.length = 0;
  kasten(0, 0, W, H + BAR, 'rgba(10,8,16,0.55)');
  text('Elfie', W / 2, 62, { groesse: 30, farbe: '#ffe08a' });
  const nr = spiel.gespeichertesKapitel() || START_KAPITEL;
  const k = spiel.alle[nr - 1];
  text(`Chapter ${k.nummer}: ${k.titel}`, W / 2, 80, { groesse: 8, farbe: '#f4efe6' });
  if (spiel.hatSpielstand()) {
    knopf('weiter', 'Continue', 112);
    knopf('neu', 'New game', 130);
  } else {
    knopf('neu', 'Start game', 118);
  }
  text('Click: walk, use, talk · Right-click (or long press): look', W / 2, 168, { groesse: 5.5, farbe: '#c8bca8', fett: false });
  text('Stuck? Click on Elfie or Pip. · Sound: speaker below or M key', W / 2, 177, { groesse: 5.5, farbe: '#c8bca8', fett: false });
  if (andererTab) text('The game was continued in another tab. Continue here to pick it up.', W / 2, 96, { groesse: 5.5, farbe: '#ffe08a', fett: false });
}

function zeichneEnde() {
  knoepfe.length = 0;
  kasten(0, 0, W, H + BAR, 'rgba(10,8,16,0.82)');
  const e = spiel.endeDaten || {};
  text(e.titel || `End of chapter ${spiel.g.nummer}`, W / 2, 50, { groesse: 16, farbe: '#ffe08a' });
  (e.zeilen || []).forEach((z, i) => text(z, W / 2, 74 + i * 11, { groesse: 7, farbe: '#f4efe6', fett: false }));
  const n = spiel.naechstes();
  if (n) {
    knopf('naechstes', `Next: Chapter ${n.nummer}`, 150);
    knopf('nochmal', 'Start over', 166);
  } else knopf('nochmal', 'Start over', 160);
}

// ---------- Schleife ----------

let letzte = performance.now();
function schleife(jetzt) {
  const dt = Math.min(0.1, (jetzt - letzte) / 1000);
  letzte = jetzt;
  if (!document.hidden && !menue.offen) {
    if (spiel.modus === 'spiel') spiel.update(dt);
    else spiel.ticke(dt); // Abläufe, die noch warten, laufen auch auf dem Titel- und Endbildschirm zu Ende
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0c080a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (!spiel.zustand) spiel.neu(spiel.gespeichertesKapitel() || START_KAPITEL);
  musik(spiel.modus === 'titel' ? 0 : spiel.g.nummer);
  spiel.zeichneWelt();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spiel.welt.c, ox * dpr, oy * dpr, W * s * dpr, (H + BAR) * s * dpr);
  if (spiel.modus === 'titel') zeichneTitel();
  else if (spiel.modus === 'ende') zeichneEnde();
  else {
    zeichneOverlayTexte();
    zeichneHinweis();
    zeichneBlase();
    zeichneAuswahl();
    zeichneHover();
    zeichneDebug();
    zeichneZeiger();
  }
  canvas.style.cursor = aufTonKnopf(spiel.maus.x, spiel.maus.y) ? 'pointer' : spiel.modus === 'spiel' && spiel.gewaehlt ? 'none' : (spiel.ueber || spiel.ueberSlot >= 0 || (spiel.overlay && spiel.overlay.zeiger) || spiel.modus !== 'spiel' ? 'pointer' : 'default');
  requestAnimationFrame(schleife);
}
requestAnimationFrame(schleife);

// ---------- Eingaben ----------

function knopfBei(x, y) {
  return knoepfe.find((k) => x >= k.x && x < k.x + k.w && y >= k.y && y < k.y + k.h);
}

async function starten(neu, nummer = START_KAPITEL) {
  klangStart();
  if (neu) { spiel.loeschen(); spiel.neu(nummer); } else if (!spiel.laden()) spiel.neu(nummer);
  spiel.modus = 'spiel';
  if (!spiel.zustand.flags.intro_gesehen) spiel.aktion(() => spiel.g.intro(spiel));
  else {
    spiel.hinweis('Welcome back!', 3);
    if (spiel.g.fortsetzen) spiel.aktion(() => spiel.g.fortsetzen(spiel));
  }
}
window.wichtlerStart = starten;

// Ein Sprung aus dem Menü hat den Spielstand geschrieben und neu geladen: gleich dorthin.
try {
  const sprung = JSON.parse(sessionStorage.getItem(SPRUNG));
  sessionStorage.removeItem(SPRUNG);
  if (sprung && sprung.raetsel) { starten(false, sprung.kapitel); spiel.hinweis(`Puzzle: ${sprung.name}`, 4); }
  else if (sprung && sprung.kapitel) starten(true, sprung.kapitel);
} catch { /* kein Sprung */ }

function tonUmschalten() {
  klangStart();
  spiel.hinweis(stummSchalten() ? 'Sound off' : 'Sound on', 2);
}

function aufTonKnopf(x, y) {
  const [kx, ky, kw, kh] = TON_KNOPF;
  return x >= kx && x < kx + kw && y >= ky && y < ky + kh;
}

// Touch: Ein Finger, der liegen bleibt, schaut an (nach 0,45 s). Wandert er weiter als ein paar
// Pixel, war es ein Wischen: dann weder Ansehen noch Klick. Bricht das System die Berührung ab
// (Geste, Anruf, Scrollen), passiert ebenfalls nichts.
const WISCH_PX = 12;
let druck = null, letzterKlick = { t: 0, x: -9, y: -9 };
function druckWeg() { if (druck) { clearTimeout(druck.zeit); druck = null; } }
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointermove', (e) => {
  const [x, y] = welt(e);
  spiel.bewege(x, y);
  if (druck && e.pointerId === druck.id && Math.hypot(e.clientX - druck.cx, e.clientY - druck.cy) > WISCH_PX) druckWeg();
});
canvas.addEventListener('pointercancel', () => { spiel.maus.unten = false; druckWeg(); });
canvas.addEventListener('pointerdown', (e) => {
  const [x, y] = welt(e);
  spiel.maus.unten = true; // für Minispiele, die Ziehen brauchen (Drechseln)
  spiel.bewege(x, y);
  if (aufTonKnopf(x, y)) { druckWeg(); tonUmschalten(); return; }
  if (spiel.modus !== 'spiel') {
    const k = knopfBei(x, y);
    if (!k) return;
    if (k.id === 'neu') starten(true);
    else if (k.id === 'weiter') starten(false);
    else if (k.id === 'naechstes') { spiel.neu(spiel.g.nummer + 1); spiel.speichern(); starten(false); }
    else if (k.id === 'nochmal') { spiel.loeschen(); spiel.zustand = null; spiel.modus = 'titel'; }
    return;
  }
  klangStart();
  if (e.button === 2) { spiel.klick(x, y, true, false); return; }
  if (e.pointerType === 'touch') {
    druckWeg(); // ein zweiter Finger ersetzt den ersten, statt zwei Klicks auszulösen
    druck = { id: e.pointerId, x, y, cx: e.clientX, cy: e.clientY, zeit: setTimeout(() => { druck = null; spiel.klick(x, y, true, false); }, 450) };
    return;
  }
  klicke(x, y);
});
canvas.addEventListener('pointerup', (e) => {
  spiel.maus.unten = false;
  if (druck && e.pointerId === druck.id) { clearTimeout(druck.zeit); const { x, y } = druck; druck = null; klicke(x, y); }
});

function klicke(x, y) {
  const jetzt = performance.now();
  const doppelt = jetzt - letzterKlick.t < 350 && Math.hypot(x - letzterKlick.x, y - letzterKlick.y) < 6;
  letzterKlick = { t: jetzt, x, y };
  spiel.klick(x, y, false, doppelt);
}

addEventListener('keyup', (e) => {
  if (spiel.modus === 'spiel' && spiel.overlay && spiel.overlay.taste) spiel.overlay.taste(spiel, e.key, false);
});
addEventListener('keydown', (e) => {
  if (menue.offen) { if (e.key === 'Escape') menue.zu(); return; }
  if (e.key === 'm' || e.key === 'M') tonUmschalten();
  if (e.key === 'Escape' && !spiel.gewaehlt && !spiel.overlay && !spiel.auswahl && !spiel.blase) { menue.auf(); return; }
  // Escape legt den Gegenstand weg oder schließt eine Ansicht; eine offene Auswahl bleibt unberührt.
  if (e.key === 'Escape' && !spiel.auswahl) { spiel.gewaehlt = null; if (spiel.overlay && !spiel.beschaeftigt && !spiel.blase) spiel.overlay = null; }
  if (e.key === ' ' && spiel.blase) spiel.blaseKlick();
  // Minispiele dürfen Tasten haben (Pfeile, WASD). Sie bekommen sie nur, wenn gerade niemand redet.
  if (spiel.modus === 'spiel' && spiel.overlay && spiel.overlay.taste && !spiel.blase && !spiel.auswahl) {
    if (spiel.overlay.taste(spiel, e.key, true)) e.preventDefault();
  }
});

// ---------- Zwei Tabs ----------
// Speichert ein anderer Tab, spielt dort jemand weiter. Dieser Tab hört dann auf zu speichern
// (sonst überschreibt er den neueren Stand mit seinem älteren) und lädt neu: Auf dem Titel
// steht der neueste Stand bereit, und ein Hinweis sagt, was passiert ist.
let andererTab = false;
try { andererTab = sessionStorage.getItem('wichtler-anderer-tab') === '1'; sessionStorage.removeItem('wichtler-anderer-tab'); } catch { /* egal */ }
addEventListener('storage', (e) => {
  if (e.key !== 'wichtler-spielstand-1' && e.key !== null) return;
  spiel.standCache = undefined;
  if (spiel.modus === 'titel') return; // Der Titel liest einfach den neuen Stand.
  spiel.gesperrt = true;
  try { sessionStorage.setItem('wichtler-anderer-tab', '1'); } catch { /* egal */ }
  location.reload();
});
// Beim Verlassen der Seite (oder Wechsel in den Hintergrund) den ruhigen Stand sichern.
addEventListener('pagehide', () => { if (spiel.modus === 'spiel') spiel.speichern(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && spiel.modus === 'spiel') spiel.speichern(); });
