// Menü über dem Spiel: zu jedem Kapitel und jedem Rätsel springen, Lautstärken einstellen.
// Ein Sprung schreibt den Spielstand und lädt die Seite neu: So bricht keine halbe Szene mit ab.
import { SPRUNGPUNKTE } from './story/sprungpunkte.js';
import { lautstaerke, setzeLautstaerke, klangStart, klang } from './engine/klang.js';

const SPEICHER = 'wichtler-spielstand-1';
export const SPRUNG = 'wichtler-sprung';

// Kurze Namen der Rätsel im Menü, in der Reihenfolge aus design/kapitel-N.json.
const RAETSEL = {
  1: [
    ['zuckerstange', 'Dig through the sock mountain'],
    ['fips', 'Tickle Pip out of the paper roll'],
    ['kurbel', 'Get the crank from the music box'],
    ['socken_weg', 'Wind up the tin mouse'],
    ['formular', 'Steal the cellar key'],
    ['rezept', 'Find out what the cookie lacks'],
    ['zimt', 'Fish down the cinnamon stick'],
    ['teig', 'Trade cinnamon for soft dough'],
    ['bart', "Learn Stampwell's beard secret"],
    ['laterne', 'Light up the storage cellar'],
    ['abdruck', 'Press the dough on the stamp'],
    ['backen', 'Bake the dough stamp'],
    ['passierschein', 'Stamp the pass'],
  ],
  2: [
    ['mittagsschlaf', "Get Santa's hot water bottle"],
    ['frost', 'Talk to Mister Frost'],
    ['lametta', 'Thaw the frozen tinsel'],
    ['eule', 'Lure Hoohoo away'],
    ['laterne_an', 'Light the lantern at the forge'],
    ['nest', "Get the pages from the nest"],
    ['klatsch', 'Trade gossip for salt'],
    ['eis', 'Free the lucky hammer'],
    ['tee', 'Bring Anvil hot tea'],
    ['zeigen', 'Show Anvil the drawing'],
    ['blasebalg', 'Seal the bellows'],
    ['kufe', 'Forge the runner'],
    ['abschluss', 'Bring book and runner to Santa'],
  ],
  3: [
    ['glocke', 'Take the little bell'],
    ['kompass', 'Find the compass'],
    ['moos', 'Find moss on the north side'],
    ['stall_rein', 'Get into the stable'],
    ['polka', 'Harness Polka'],
    ['ablenken', 'Distract Santa'],
    ['hund', 'Put the dog to sleep'],
    ['verstecken', 'Hide behind the curtain'],
    ['wunschzettel', 'Read the wish list'],
    ['geschenk_finden', 'Find the wrong present'],
    ['balkontuer', 'Thaw the balcony door'],
    ['umpacken', 'Rewrap the right present'],
    ['balkon', 'Escape over the balcony'],
  ],
  4: [
    ['landung', 'Land in the fog'],
    ['losung', 'Read the old elf motto'],
    ['brummbart', 'Wake Grumblebeard'],
    ['ofen', 'Light the stove'],
    ['kakao', 'Bring Santa cocoa'],
    ['hufeisen', 'Find the lost horseshoe'],
    ['beschlagen', 'Shoe Polka'],
    ['eiszapfen', 'Fish down an icicle'],
    ['eislinse', 'Melt an ice lens'],
    ['kuppel', 'Open the dome'],
    ['fernrohr', 'Watch the constellations'],
    ['leuchtfeuer', 'Mount the beacon'],
    ['route', 'Plot the star route'],
  ],
};

const KANAELE = [['musik', 'Music'], ['effekte', 'Sound effects'], ['stimmen', 'Voices']];

const CSS = `
.wm-knopf { position: fixed; top: 12px; left: 12px; z-index: 10; width: 40px; height: 40px; border-radius: 50%;
  border: 1px solid rgba(255,224,138,.35); background: rgba(18,10,12,.55); backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px); color: #ffe08a; font: 600 18px/1 ${'"Trebuchet MS", "Segoe UI", Arial, sans-serif'};
  cursor: pointer; display: grid; place-items: center; padding: 0; transition: background .2s, box-shadow .2s; }
.wm-knopf:hover { background: rgba(40,24,20,.75); box-shadow: 0 0 18px rgba(255,224,138,.25); }
.wm-schleier { position: fixed; inset: 0; z-index: 20; display: none; align-items: center; justify-content: center;
  background: rgba(8,5,6,.6); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
.wm-schleier.offen { display: flex; }
.wm-tafel { position: relative; width: min(560px, 92vw); max-height: 86vh; display: flex; flex-direction: column;
  background: rgba(22,14,15,.82); border: 1px solid rgba(255,255,255,.08); border-radius: 18px; overflow: hidden;
  box-shadow: 0 30px 80px rgba(0,0,0,.6), 0 0 60px rgba(255,224,138,.06); color: #efe6d4;
  font-family: "Trebuchet MS", "Segoe UI", Arial, sans-serif; }
.wm-tafel::before { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .07; mix-blend-mode: overlay;
  background-image: radial-gradient(rgba(255,255,255,.9) 1px, transparent 1px); background-size: 3px 3px; }
.wm-kopf { display: flex; align-items: flex-end; justify-content: space-between; padding: 26px 28px 14px; }
.wm-titel { font-size: 34px; font-weight: 800; letter-spacing: -.02em; line-height: 1; }
.wm-titel span { color: #ffe08a; }
.wm-zu { background: none; border: 0; color: #a99c86; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; cursor: pointer; padding: 4px; }
.wm-zu:hover { color: #ffe08a; }
.wm-reiter { display: flex; gap: 22px; padding: 0 28px; border-bottom: 1px solid rgba(255,255,255,.07); }
.wm-reiter button { background: none; border: 0; color: #8f8370; font: inherit; font-size: 11px; letter-spacing: .16em;
  text-transform: uppercase; padding: 10px 0; cursor: pointer; border-bottom: 2px solid transparent; }
.wm-reiter button.an { color: #ffe08a; border-color: #ffe08a; }
.wm-inhalt { overflow-y: auto; padding: 8px 28px 26px; }
.wm-kapitel { margin-top: 18px; }
.wm-kapitel-kopf { width: 100%; display: flex; align-items: baseline; gap: 12px; background: none; border: 0; color: #efe6d4;
  font: inherit; padding: 6px 0; cursor: pointer; text-align: left; }
.wm-kapitel-kopf .nr { font-size: 11px; color: #8f8370; letter-spacing: .14em; text-transform: uppercase; min-width: 70px; }
.wm-kapitel-kopf .name { font-size: 19px; font-weight: 700; }
.wm-kapitel-kopf:hover .name { color: #ffe08a; }
.wm-kapitel-kopf .start { margin-left: auto; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: #8f8370; }
.wm-raetsel { list-style: none; margin: 2px 0 0; padding: 0 0 0 82px; display: grid; gap: 1px; }
.wm-raetsel button { width: 100%; background: none; border: 0; color: #b9ad97; font: inherit; font-size: 12px; text-align: left;
  padding: 5px 8px; margin-left: -8px; border-radius: 6px; cursor: pointer; display: flex; gap: 10px; }
.wm-raetsel button .i { color: #6f6555; font-size: 10px; min-width: 16px; padding-top: 2px; }
.wm-raetsel button:hover { background: rgba(255,224,138,.08); color: #ffe08a; }
.wm-regler { display: grid; grid-template-columns: 120px 1fr 38px; align-items: center; gap: 16px; margin-top: 22px; }
.wm-regler label { font-size: 15px; font-weight: 700; }
.wm-regler output { font-size: 11px; color: #8f8370; text-align: right; font-variant-numeric: tabular-nums; }
.wm-regler input { -webkit-appearance: none; appearance: none; width: 100%; height: 2px; background: rgba(255,255,255,.15); outline: none; }
.wm-regler input::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #ffe08a;
  box-shadow: 0 0 12px rgba(255,224,138,.6); cursor: pointer; }
.wm-regler input::-moz-range-thumb { width: 16px; height: 16px; border: 0; border-radius: 50%; background: #ffe08a; cursor: pointer; }
.wm-fein { margin-top: 26px; font-size: 10px; color: #6f6555; letter-spacing: .04em; line-height: 1.6; }
`;

function el(tag, attr = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) {
    if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const k of kinder) if (k) e.append(k);
  return e;
}

export function baueMenue(kapitelListe) {
  document.head.append(el('style', { text: CSS }));
  const knopf = el('button', { class: 'wm-knopf', 'aria-label': 'Menu', title: 'Menu', text: '☰' });
  const schleier = el('div', { class: 'wm-schleier' });
  const inhalt = el('div', { class: 'wm-inhalt' });
  const reiter = el('div', { class: 'wm-reiter' });
  const zeige = { sprung: () => sprungSeite(), ton: () => tonSeite() };
  let seite = 'sprung';
  const reiterKnopf = {};
  for (const [id, name] of [['sprung', 'Chapters & puzzles'], ['ton', 'Sound']]) {
    reiterKnopf[id] = el('button', { text: name, onclick: () => { seite = id; male(); } });
    reiter.append(reiterKnopf[id]);
  }
  const tafel = el('div', { class: 'wm-tafel', role: 'dialog', 'aria-label': 'Menu' },
    el('div', { class: 'wm-kopf' },
      el('div', { class: 'wm-titel' }, 'Menu', el('span', { text: '.' })),
      el('button', { class: 'wm-zu', text: 'Close  ✕', onclick: () => menue.zu() })),
    reiter, inhalt);
  schleier.append(tafel);
  schleier.addEventListener('pointerdown', (e) => { if (e.target === schleier) menue.zu(); });
  document.body.append(knopf, schleier);

  function male() {
    for (const [id, k] of Object.entries(reiterKnopf)) k.classList.toggle('an', id === seite);
    inhalt.replaceChildren(...zeige[seite]());
  }

  function sprungSeite() {
    return kapitelListe.map((k) => el('section', { class: 'wm-kapitel' },
      el('button', { class: 'wm-kapitel-kopf', onclick: () => springe({ kapitel: k.nummer }) },
        el('span', { class: 'nr', text: `Chapter ${k.nummer}` }),
        el('span', { class: 'name', text: k.titel }),
        el('span', { class: 'start', text: 'Start ›' })),
      el('ol', { class: 'wm-raetsel' }, ...(RAETSEL[k.nummer] || [])
        .filter(([id]) => SPRUNGPUNKTE[k.nummer] && SPRUNGPUNKTE[k.nummer][id])
        .map(([id, name], i) => el('li', {}, el('button', { onclick: () => springe({ kapitel: k.nummer, raetsel: id, name }) },
          el('span', { class: 'i', text: String(i + 1).padStart(2, '0') }), el('span', { text: name }))))),
    ));
  }

  function tonSeite() {
    const teile = KANAELE.map(([id, name]) => {
      const aus = el('output', { text: `${Math.round(lautstaerke(id) * 100)}` });
      const regler = el('input', { type: 'range', min: '0', max: '100', step: '1', value: String(Math.round(lautstaerke(id) * 100)), id: `wm-${id}` });
      regler.addEventListener('input', () => { klangStart(); setzeLautstaerke(id, regler.value / 100); aus.textContent = regler.value; });
      if (id === 'effekte') regler.addEventListener('change', () => klang.kling());
      return el('div', { class: 'wm-regler' }, el('label', { for: `wm-${id}`, text: name }), regler, aus);
    });
    return [...teile, el('p', { class: 'wm-fein', text: 'Press M or the speaker in the bar to mute everything at once.' })];
  }

  function springe(ziel) {
    try {
      if (ziel.raetsel) localStorage.setItem(SPEICHER, JSON.stringify(SPRUNGPUNKTE[ziel.kapitel][ziel.raetsel]));
      else localStorage.removeItem(SPEICHER);
      sessionStorage.setItem(SPRUNG, JSON.stringify(ziel));
    } catch { return; }
    location.reload();
  }

  const menue = {
    offen: false,
    auf() { menue.offen = true; schleier.classList.add('offen'); knopf.style.display = 'none'; male(); },
    zu() { menue.offen = false; schleier.classList.remove('offen'); knopf.style.display = ''; },
    umschalten() { if (menue.offen) menue.zu(); else menue.auf(); },
  };
  knopf.addEventListener('click', () => { klangStart(); menue.auf(); });
  return menue;
}
