// Menü über dem Spiel: Lautstärken einstellen, zurück zum Anfang des Kapitels, dazu ein Fragezeichen mit Hilfe.
// Der Neustart eines Kapitels löscht den Spielstand und lädt die Seite neu: So bricht keine halbe Szene mit ab.
import { lautstaerke, setzeLautstaerke, klangStart, klang } from './engine/klang.js';

const SPEICHER = 'wichtler-spielstand-1';
export const SPRUNG = 'wichtler-sprung';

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
.wm-inhalt { overflow-y: auto; padding: 8px 28px 26px; }
.wm-regler { display: grid; grid-template-columns: 120px 1fr 38px; align-items: center; gap: 16px; margin-top: 22px; }
.wm-regler label { font-size: 15px; font-weight: 700; }
.wm-regler output { font-size: 11px; color: #8f8370; text-align: right; font-variant-numeric: tabular-nums; }
.wm-regler input { -webkit-appearance: none; appearance: none; width: 100%; height: 2px; background: rgba(255,255,255,.15); outline: none; }
.wm-regler input::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #ffe08a;
  box-shadow: 0 0 12px rgba(255,224,138,.6); cursor: pointer; }
.wm-regler input::-moz-range-thumb { width: 16px; height: 16px; border: 0; border-radius: 50%; background: #ffe08a; cursor: pointer; }
.wm-neustart { margin-top: 30px; width: 100%; padding: 12px 14px; border-radius: 10px; cursor: pointer; font: inherit; font-size: 13px;
  font-weight: 700; color: #efe6d4; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.12); text-align: left; }
.wm-neustart:hover { color: #ffe08a; border-color: rgba(255,224,138,.4); }
.wm-neustart.sicher { color: #1a1210; background: #ffe08a; border-color: #ffe08a; }
.wm-neustart small { display: block; margin-top: 3px; font-size: 10px; font-weight: 400; letter-spacing: .04em; opacity: .75; }
.wm-hilfe { position: fixed; top: 12px; left: 60px; z-index: 10; width: 40px; height: 40px; border-radius: 50%;
  border: 1px solid rgba(255,224,138,.35); background: rgba(18,10,12,.55); backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px); color: #ffe08a; font: 600 18px/1 "Trebuchet MS", "Segoe UI", Arial, sans-serif;
  cursor: pointer; display: grid; place-items: center; padding: 0; transition: background .2s, box-shadow .2s; }
.wm-hilfe:hover { background: rgba(40,24,20,.75); box-shadow: 0 0 18px rgba(255,224,138,.25); }
.wm-hilfetext { position: fixed; top: 60px; left: 12px; z-index: 10; max-width: min(280px, 80vw); padding: 12px 16px; border-radius: 14px;
  background: rgba(22,14,15,.88); border: 1px solid rgba(255,224,138,.25); color: #efe6d4; backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px); font: 13px/1.5 "Trebuchet MS", "Segoe UI", Arial, sans-serif; display: none; }
.wm-hilfetext.offen { display: block; }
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

export function baueMenue(spiel) {
  document.head.append(el('style', { text: CSS }));
  const knopf = el('button', { class: 'wm-knopf', 'aria-label': 'Menu', title: 'Menu', text: '☰' });
  const hilfe = el('button', { class: 'wm-hilfe', 'aria-label': 'Help', title: 'Help', text: '?' });
  const hilfeText = el('div', { class: 'wm-hilfetext', role: 'status',
    text: 'Stuck? You can always click on Pip. He will help you if you need a hint.' });
  const schleier = el('div', { class: 'wm-schleier' });
  const inhalt = el('div', { class: 'wm-inhalt' });
  const tafel = el('div', { class: 'wm-tafel', role: 'dialog', 'aria-label': 'Menu' },
    el('div', { class: 'wm-kopf' },
      el('div', { class: 'wm-titel' }, 'Menu', el('span', { text: '.' })),
      el('button', { class: 'wm-zu', text: 'Close  ✕', onclick: () => menue.zu() })),
    inhalt);
  schleier.append(tafel);
  schleier.addEventListener('pointerdown', (e) => { if (e.target === schleier) menue.zu(); });
  document.body.append(knopf, hilfe, hilfeText, schleier);

  let hilfeZeit = 0;
  function hilfeZu() { clearTimeout(hilfeZeit); hilfeText.classList.remove('offen'); }
  hilfe.addEventListener('click', () => {
    if (hilfeText.classList.contains('offen')) { hilfeZu(); return; }
    hilfeText.classList.add('offen');
    hilfeZeit = setTimeout(hilfeZu, 7000);
  });
  addEventListener('pointerdown', (e) => { if (e.target !== hilfe) hilfeZu(); });

  function male() {
    inhalt.replaceChildren(...tonTeile(), ...(spiel.modus === 'spiel' ? neustartTeil() : []));
  }

  function tonTeile() {
    const teile = KANAELE.map(([id, name]) => {
      const aus = el('output', { text: `${Math.round(lautstaerke(id) * 100)}` });
      const regler = el('input', { type: 'range', min: '0', max: '100', step: '1', value: String(Math.round(lautstaerke(id) * 100)), id: `wm-${id}` });
      regler.addEventListener('input', () => { klangStart(); setzeLautstaerke(id, regler.value / 100); aus.textContent = regler.value; });
      if (id === 'effekte') regler.addEventListener('change', () => klang.kling());
      return el('div', { class: 'wm-regler' }, el('label', { for: `wm-${id}`, text: name }), regler, aus);
    });
    return [...teile, el('p', { class: 'wm-fein', text: 'Press M or the speaker in the bar to mute everything at once.' })];
  }

  // Zwei Klicks, damit niemand aus Versehen den Fortschritt im Kapitel verliert.
  function neustartTeil() {
    const k = el('button', { class: 'wm-neustart' }, 'Back to the start of this chapter', el('small', { text: 'Your progress in this chapter will be reset.' }));
    let sicher = false;
    k.addEventListener('click', () => {
      if (!sicher) {
        sicher = true;
        k.classList.add('sicher');
        k.firstChild.textContent = 'Really? Click again to restart the chapter';
        return;
      }
      kapitelNeu(spiel.g.nummer);
    });
    return [k];
  }

  function kapitelNeu(nummer) {
    try {
      localStorage.removeItem(SPEICHER);
      sessionStorage.setItem(SPRUNG, JSON.stringify({ kapitel: nummer }));
    } catch { return; }
    location.reload();
  }

  const menue = {
    offen: false,
    auf() { menue.offen = true; hilfeZu(); schleier.classList.add('offen'); knopf.style.display = 'none'; hilfe.style.display = 'none'; male(); },
    zu() { menue.offen = false; schleier.classList.remove('offen'); knopf.style.display = ''; hilfe.style.display = ''; },
    umschalten() { if (menue.offen) menue.zu(); else menue.auf(); },
  };
  knopf.addEventListener('click', () => { klangStart(); menue.auf(); });
  return menue;
}
