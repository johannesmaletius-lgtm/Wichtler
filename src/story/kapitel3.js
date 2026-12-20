// Kapitel 3: Polka und die Nacht. Rätselkette siehe design/kapitel-3.json, Dialoge design/dialoge-kapitel-3.md.
import { R, P } from '../engine/pixel.js';
import { LAGE, ORTE, zeichneFigur } from '../art/orte.js';
import { LAGE3, ORTE3 } from '../art/orte3.js';
import { pixelTextMitte } from '../art/schrift.js';
import { klang } from '../engine/klang.js';
import { OPT, warte } from '../engine/spiel.js';
import { neueSymbole } from '../art/symbole.js';
import { labyrinth } from '../minispiele/labyrinth.js';
import { ZUFALL, tippGeber, passtNicht, nochmalGefragt, nochmalAngesehen, mitFigur as mitFigurAllgemein, plaudern, PLAUSCH_OPTION, mutigMitLaterne } from './gemeinsam.js';
import { gegenstaende as gegenstaende2, sprecher as sprecher2 } from './kapitel2.js';

const L = LAGE3;
const SCHNELL = () => OPT.schnell;
const SPIELUHR_SEKUNDEN = 60;
const KIND_SEKUNDEN = 10;
const BALKON_SEKUNDEN = 45;
const RAETSEL_ANZAHL = 13;
const WACHE = 8;                            // so lange schaut Knorz nach einem Griff zur Uhr herüber
const SCHEIBEN_PRO_SEKUNDE = 1.5;           // so schnell schneidet Knorz das Brot, danach isst er es
const ISST_PRO_SEKUNDE = 0.5;

// Zahlen als Wörter (für Knorz' Zählen; Ziffern werden nicht vertont).
const EINER = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const ZEHNER = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function zahlwort(n) {
  if (n >= 100) return 'one hundred';
  if (n < 20) return EINER[n];
  return ZEHNER[Math.floor(n / 10)] + (n % 10 ? '-' + EINER[n % 10] : '');
}
const Zahl = (n) => { const w = zahlwort(n); return w[0].toUpperCase() + w.slice(1); };

// Die Uhrzeit der Werkstattuhr in Worten, auf die Viertelstunde gerundet.
function uhrText(g) {
  const { gesamtMinuten } = g.uhrZeit();
  const viertel = Math.round(gesamtMinuten / 15);
  const stunde = Math.floor(viertel / 4) % 12, rest = viertel % 4;
  const h = (k) => (k % 12 === 0 ? 'twelve' : zahlwort(k % 12));
  if (rest === 0) return `${h(stunde)} o'clock`;
  if (rest === 1) return `a quarter past ${h(stunde)}`;
  if (rest === 2) return `half past ${h(stunde)}`;
  return `a quarter to ${h(stunde + 1)}`;
}

// Inventarsymbole, die es nur in diesem Kapitel gibt.
neueSymbole({
  k3_brot(x) {
    R(x, '#7a4418', 2, 7, 12, 6);
    R(x, '#a8642a', 2, 6, 12, 6);
    R(x, '#c8843a', 3, 5, 10, 2);
    R(x, '#a8642a', 3, 12, 10, 1);
    for (const i of [4, 7, 10]) { R(x, '#e8b060', i, 6, 2, 1); P(x, '#7a4418', i + 1, 7); }
    R(x, '#f0d8a0', 13, 7, 1, 4);
  },
  k3_sack(x) {
    R(x, '#8a6a3a', 3, 6, 10, 9); R(x, '#8a6a3a', 2, 8, 12, 6); R(x, '#a8844a', 4, 7, 3, 6);
    R(x, '#6a4a28', 5, 4, 6, 2);
    R(x, '#e7b84a', 6, 3, 4, 1);
    R(x, '#c8323c', 9, 2, 3, 3); R(x, '#3d6db5', 4, 2, 2, 2);
    R(x, '#6a4a28', 2, 14, 12, 1);
  },
});

// Gleitet einen Wert von a nach b, für kleine Szenen (Polka trabt, das Kind geht).
async function gleite(setze, von, nach, ms) {
  const n = Math.max(4, Math.round((SCHNELL() ? ms / 6 : ms) / 25));
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    setze([von[0] + (nach[0] - von[0]) * k, von[1] + (nach[1] - von[1]) * k], k);
    await warte(SCHNELL() ? 4 : 25);
  }
}

// ---------- Gegenstände und Themen ----------

const gegenstaende = {
  ...gegenstaende2,
  wunschbuch: { name: 'Wish Book', symbol: 'wunschbuch', ansehen: (g) => buchLesen(g) },
  gluekshammer: { name: 'Lucky hammer', symbol: 'gluekshammer', ansehen: (g) => hammerAnsehen(g) },
  gloeckchen: { name: 'Polka\'s little bell', symbol: 'gloeckchen', ansehen: 'Polka\'s little bell. It used to be on her harness, then on Stampwell\'s clock. Now it\'s on the move again.' },
  moos: { name: 'North moss', symbol: 'moos', ansehen: 'Moss from the north side. It smells like snow and a little bit like a cellar.' },
  lockglocke: { name: 'Bell with moss', symbol: 'lockglocke', ansehen: 'Polka\'s little bell, wrapped in north moss. It sounds a little duller. And it smells like the north.' },
  geschenk_puppe: { name: 'Present for Nora', symbol: 'geschenk_puppe', ansehen: (g) => puppeAnsehen(g) },
  sternenprojektor: { name: 'Star projector', symbol: 'sternenprojektor', ansehen: 'A star projector. When you switch it on, it puts stars on the ceiling. A box with real stars inside. Almost.' },
  geschenk_richtig: { name: 'New present for Nora', symbol: 'geschenk_richtig', ansehen: 'A star projector for Nora. In the old paper. A little crumpled. Like me.' },
  t_wunsch: { name: 'Topic: Nora\'s wish list', symbol: 't_wunsch', thema: true, ansehen: (g) => brief(g) },
  brot: { name: 'Loaf of bread', symbol: 'k3_brot', ansehen: (g) => brotAnsehen(g) },
  geschenksack: { name: 'Santa\'s sack', symbol: 'k3_sack', ansehen: (g) => sackAnsehen(g) },
};

async function brotAnsehen(g) {
  await g.sag('wichtler', 'Polka\'s loaf. Still a little warm from Pip. Round, brown, and it smells better than anything in the whole workshop.');
  if (g.zaehle('brot_angesehen') === 2 && g.fipsDabei()) await g.sag('fips', 'Don\'t look at it like that. I can hear your stomach.');
}

async function sackAnsehen(g) {
  await g.sag('wichtler', 'Santa\'s sack. Almost as big as I am. It\'s bigger on the inside than on the outside.');
  if (g.flag('buch_gelesen') && !g.flag('projektor_gefunden')) await g.sag('wichtler', 'Somewhere in there. But my arms are much too short for a sack this deep.');
}

async function hammerAnsehen(g) {
  g.setze('kompass_bekannt');
  if (g.zustand.ort === 'felsen') return kompass(g);
  await g.sag('wichtler', 'Anvil\'s lucky hammer. There\'s a little compass in the handle. Anvil always wanted to know where north was, even while hammering.');
  if (!g.geloest('kompass') && g.fipsDabei()) await g.sag('fips', 'A compass in a hammer. Anvil thinks of everything. Except where he put his other hammer.');
}

async function puppeAnsehen(g) {
  if (g.hat('t_wunsch')) return g.sag('wichtler', '"For Nora. A doll." But Nora doesn\'t want a doll anymore! This was packed using the old Wish Book.');
  await g.sag('wichtler', '"For Nora. A doll." Nicely wrapped. Red paper, golden ribbon.');
}

// ---------- Figuren und Lagen ----------

let polkaGang = null;   // Polka trabt aus dem Stall
let polkaKopfBis = 0;   // Polka hebt kurz den Kopf (Glöckchen)
let kletter = null;     // Fips klettert zum Heuboden
let lab = null;         // das Stall-Labyrinth, solange Fips drin ist
let imKamin = false;    // Wichtler und Fips verstecken sich im dunklen Kamin
let flugStart = null;   // Zeitpunkt des Abflugs
let wmGang = null;      // der Weihnachtsmann geht auf dem Dach zum Schlitten
let kind = null;        // das Kind auf der Treppe
let balkonSchlitten = null;
let imSchlitten = false;

function wmDachLage(g) {
  if (wmGang) return { modus: 'geht', x: wmGang[0], y: wmGang[1] };
  if (!g.flag('dach_intro')) return { modus: 'steckt' };
  if (g.geloest('ablenken')) return { modus: 'schlitten', x: L.dach.wmSchlitten[0], y: L.dach.wmSchlitten[1] };
  return { modus: 'draussen', x: L.dach.wmDraussen[0], y: L.dach.wmDraussen[1] };
}

function hundSchlaeft(g) {
  return g.flag('feuer') || (g.zustand.timer.spieluhr || 0) > g.zustand.spielzeit;
}

const sprecher = {
  ...sprecher2,
  weihnachtsmann: {
    name: 'Santa', farbe: '#ff8a7e',
    pos(g) {
      const o = g.zustand.ort;
      if (o === 'stall') return [L.stall.wm[0], 104];
      if (o === 'dach') {
        const w = wmDachLage(g);
        if (w.modus === 'steckt') return [164, 28];
        return [w.x, w.y - 54];
      }
      if (o === 'balkon' && balkonSchlitten) return [balkonSchlitten[0] + 26, balkonSchlitten[1] - 6];
      return [160, 30];
    },
  },
  knorz: { name: 'Stampwell', farbe: '#ffd772', pos: (g) => (g.zustand.ort === 'werkstatt' ? [KNORZ[0], 104] : [160, 30]) },
  polka: { name: 'Polka', farbe: '#e8c890', pos: (g) => (g.geloest('polka') ? [L.stall.polkaSchlitten[0], 108] : [L.stall.polkaTuer[0], 84]) },
  hund: { name: 'Dog', farbe: '#e8b070', pos: () => [L.wohnzimmer.hund[0] + 10, 134] },
  kind: { name: 'Nora', farbe: '#b8d4ff', pos: () => (kind ? [kind[0], kind[1] - 50] : [188, 22]) },
  erzaehler: { name: '', farbe: '#e8dcc0', pos: () => [160, 22] },
};

// ---------- Stall ----------

const stall = {
  name: 'Outside the stable',
  hintergrund: ORTE3.stall.hintergrund,
  laufen: [8, 140, 312, 174],
  eingaenge: { start: [110, 164, 'rechts'], werkstatt: [26, 160, 'rechts'], felsen: [294, 160, 'links'] },
  ohneFips: () => !!kletter || !!lab,
  fipsRuf: () => (lab ? lab.rufPos() : kletter ? [kletter.x, kletter.y - 30] : null),
  hinten(x, g, t) {
    ORTE3.schnee(x, t, [0, 0, 320, 120], 16, 3);
    ORTE3.stall.tuer(x, g.geloest('stall_rein'));
    const [px, py] = L.stall.polkaTuer;
    if (g.geloest('stall_rein') && !g.geloest('polka') && !polkaGang) {
      const hoch = polkaKopfBis > g.zustand.spielzeit;
      x.drawImage(ORTE3.polka(false, hoch, true), px - 23, py - 40);
      x.save(); x.globalAlpha = 0.45; R(x, '#120a08', L.stall.tuer[0], L.stall.tuer[1], L.stall.tuer[2], L.stall.tuer[3]); x.restore();
    }
  },
  figuren(g, t) {
    const d = [];
    const [sx, sy] = L.stall.schlitten;
    d.push({ y: sy + 36, mal: () => g.welt.x.drawImage(ORTE3.schlitten('sack', false), sx, sy) });
    const [wx, wy] = L.stall.wm;
    d.push({ y: wy, mal: () => g.welt.x.drawImage(ORTE3.wm(), wx - 15, wy - 49) });
    if (polkaGang || g.geloest('polka')) {
      const [px, py] = polkaGang || L.stall.polkaSchlitten;
      const links = !!polkaGang;
      d.push({ y: py, mal: () => g.welt.x.drawImage(ORTE3.polka(!polkaGang, false, links), Math.round(px - 23), Math.round(py - 40)) });
    }
    if (kletter) {
      d.push({
        y: kletter.oben ? 0 : kletter.y,
        mal: () => {
          if (kletter.weg) return;
          const x = g.welt.x;
          zeichneFigur(x, 'fips', 'hinten', 0, kletter.x, kletter.y);
          ORTE3.laterneBild(x, kletter.x + 4, kletter.y - 16, true);
        },
      });
    }
    return d;
  },
  flaechen: [
    {
      id: 'polka', name: 'Polka', rechteck: [218, 86, 44, 40], geh: [228, 160], blick: 'rechts',
      wenn: (g) => g.geloest('stall_rein') && !g.geloest('polka'),
      ansehen: 'Polka, the lead reindeer. She\'s standing at the very back of the dark stable, staring at the wall as if the wall had said something.',
      async benutzen(g) {
        await g.sag('erzaehler', 'Polka turns toward the wall.');
        const n = g.zaehle('polka_reden');
        if (n === 1) await g.sag('wichtler', 'She doesn\'t even turn around. Talking won\'t get her out of there.');
        else await g.sag('wichtler', ZUFALL(['Polka? Polka. Nothing. The wall is more interesting than me.', 'I could talk to her all night. She\'d still be staring at that wall.', 'Still nothing. Reindeer are like Stampwell. They don\'t like being rushed.']));
      },
      mit: {
        async moos(g) {
          await g.sag('erzaehler', 'Polka sniffs, takes one step closer, and stops.');
          await g.sag('wichtler', 'She wants it. But she still doesn\'t dare come out.');
        },
        async brot(g) {
          await g.sag('erzaehler', 'Polka sniffs at the bread and turns away.');
          await g.sag('wichtler', 'She doesn\'t want bread. Santa only buys it out of habit.');
        },
        async gloeckchen(g) { await polkaGlocke(g); },
        async lockglocke(g) { await polkaRaus(g); },
        async laterne_an(g) { await g.sag('wichtler', 'Polka blinks into the light. A little less afraid. But that\'s still not enough to bring her out.'); },
        async fips(g) {
          await g.sag('fips', 'Hello, Polka. I\'m Pip. I\'m scared of the dark too. It\'s brighter outside. A little.');
          await g.sag('polka', 'Hmph!');
        },
      },
      async mitSonst(g) {
        await g.sag('polka', 'Hmph!');
        if (g.zaehle('polka_falsch') % 3 === 0) await g.sag('wichtler', ZUFALL(['That was a very offended snort.', 'I think that was reindeer for no thank you.']));
      },
    },
    {
      id: 'fenster', name: 'Hayloft window', rechteck: [228, 42, 22, 22], geh: [244, 158], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('stall_rein')
          ? 'The hayloft window. Pip climbed through there. With the lantern. I\'m proud of him.'
          : 'Up in the gable there\'s a small window to the hayloft. It\'s open. Much too high for me.');
      },
      async benutzen(g) {
        const n = g.zaehle('fenster_klettern');
        if (n === 1) return g.sag('wichtler', 'Too high for me. And it\'s pitch dark back there in the hay.');
        await g.sag('wichtler', ZUFALL(['I jumped. I reached about halfway. Halfway is not enough.', 'My legs are too short for this window. And for most windows.', 'Still too high. It doesn\'t get lower if I keep trying.']));
      },
      mit: {
        async fips(g) {
          if (g.geloest('stall_rein')) return g.sag('fips', 'I\'ve already been in there. Once is enough.');
          if (g.flag('fips_fenster')) return g.sag('fips', ZUFALL(['Not in the dark. I told you. Big mouth.', 'I can climb anything. But I can\'t see in the dark.']));
          g.setze('fips_fenster');
          await g.sagAlle([
            ['fips', 'I\'m supposed to go in there? Into the dark stable? Through the hayloft? Alone?'],
            ['fips', 'Climbing is easy. But without a light, that\'s not a stable. Without a light, that\'s a big mouth.'],
          ]);
        },
        async laterne_an(g) { await stallRein(g, 'fenster'); },
      },
    },
    {
      id: 'tuer', name: 'Stable door', rechteck: [216, 74, 46, 52], geh: [238, 162], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('stall_rein')
          ? 'The stable door is open. It\'s dark inside, and Polka isn\'t moving.'
          : 'The stable door. It\'s been stuck since the frost, Santa says. And there\'s a bolt on the inside.');
      },
      async benutzen(g) {
        if (g.geloest('stall_rein')) return g.sag('wichtler', 'Open. Now Polka just has to come out.');
        if (g.zaehle('stalltuer_ruetteln') > 1) return g.sag('wichtler', ZUFALL(['Still bolted. Rattling doesn\'t count as a key.', 'I pulled. I pushed. The door just sighed.']));
        await g.sag('wichtler', 'It\'s shut. There\'s a bolt on the inside. Who slid that across?');
        if (g.fipsDabei() && !g.flag('riegel_frage')) {
          g.setze('riegel_frage');
          await g.sag('weihnachtsmann', 'I did. So Polka wouldn\'t run away. And then I climbed out through the hayloft window. I was thinner back then.');
        }
      },
      mit: {
        async waermflasche(g) { await g.sag('wichtler', 'The ice isn\'t the problem. There\'s a bolt on the inside.'); },
        async gluekshammer(g) { await g.sag('wichtler', 'By force? Then Polka would be scared half to death. She shies away from loud bangs.'); },
        async fips(g) { await g.sag('fips', 'Through the gap in the door? Not even I fit through there. And I fit through everything.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'I could hook the bolt with the candy cane. If the gap were wider. And the candy cane longer. And I were a burglar.'); },
        async lockglocke(g) { await g.sag('wichtler', 'First the door has to open. Polka can\'t walk through wood.'); },
        async gloeckchen(g) {
          klang.kling();
          await g.sag('erzaehler', 'Something rustles inside. Then it\'s quiet.');
          await g.sag('wichtler', 'She can hear it. But she can\'t get through a bolted door.');
        },
        async laterne_an(g) { await stallRein(g, 'tuer'); },
      },
    },
    {
      id: 'stalllaterne', name: 'Stable lantern', rechteck: [262, 78, 12, 18],
      ansehen: 'The stable lantern. It\'s gone out. That\'s why it\'s so dark inside.',
      async benutzen(g) { await g.sag('wichtler', 'Empty. No oil, no wick. It\'s just decoration now.'); },
      mit: { async laterne_an(g) { await g.sag('wichtler', 'That one hangs outside. It\'s dark inside. Lighting it wouldn\'t change that.'); } },
    },
    {
      id: 'weihnachtsmann', name: 'Santa', rechteck: [38, 112, 28, 48], geh: [84, 166], blick: 'links',
      ansehen: 'Santa. He doesn\'t have a cold anymore. But he\'s very worried. And he\'s buttoned his coat the wrong way.',
      async benutzen(g) { await wmStall(g); },
      mit: {
        async gloeckchen(g) { await g.sag('weihnachtsmann', 'Polka\'s little bell! How did you get that away from Stampwell? No, don\'t tell me. I don\'t want to know.'); },
        async brot(g) { await g.sag('weihnachtsmann', 'Polka\'s bread. She never eats it. I keep buying it anyway. Habit. Take it, somebody will be glad of it.'); },
        async moos(g) { await g.sag('weihnachtsmann', 'North moss. The best kind. Polka goes crazy for it.'); },
        async lockglocke(g) { await g.sag('weihnachtsmann', 'The bell and the moss together! With that, you can get any reindeer out of any stable.'); },
        async wunschbuch(g) { await g.sag('weihnachtsmann', 'You keep the Wish Book, Elfie. It\'s safer with you than with me.'); },
        async waermflasche(g) { await g.sag('weihnachtsmann', 'Keep it. You\'ll need it.'); },
        async fips(g) { await g.sagAlle([['fips', 'Santa, do reindeer bite?'], ['weihnachtsmann', 'Only moss. And sometimes my beard.']]); },
      },
      async mitSonst(g) {
        await g.sag('weihnachtsmann', ZUFALL(['Will that help with a stubborn reindeer? No? Then keep it.', 'Very kind, Elfie. But my pockets are full of reindeer worries.', 'Hm? Oh. No, you keep that.', 'Polka doesn\'t want that. I don\'t want that. Nobody wants that tonight.']));
      },
    },
    {
      id: 'schlitten', name: 'Sleigh', rechteck: [72, 124, 84, 38], geh: [116, 168],
      ansehen: 'The sleigh. With Anvil\'s new runner. It shines so brightly that the snow next to it looks gray.',
      async benutzen(g) {
        if (g.zaehle('schlitten_sitzen') === 1) return g.sag('wichtler', 'Without Polka, it won\'t fly anywhere. Not even in circles.');
        await g.sag('wichtler', ZUFALL(['I sat down. I said whoosh. Nothing.', 'A sleigh without a reindeer is just a very red bench.']));
      },
      mit: {
        async gluekshammer(g) { await g.sag('wichtler', 'Anvil already fixed it. If I hammer on it now, he\'ll have to fix it again.'); },
        async gloeckchen(g) { await bimmeln(g); },
      },
    },
    { id: 'tuerWerkstatt', name: 'Workshop', rechteck: [8, 64, 30, 62], geh: [24, 156], ausgang: 'werkstatt', eingang: 'stall', ansehen: 'The back door of the workshop. It opens right next to the toy shelf.' },
    { id: 'weg', name: 'Rocks', rechteck: [296, 88, 24, 72], geh: [306, 160], ausgang: 'felsen', eingang: 'stall' },
  ],
};

async function wmStall(g) {
  await g.sag('weihnachtsmann', ZUFALL(['Polka! Polka! Nothing.', 'Elfie! Good thing you\'re here.']));
  for (;;) {
    const opt = [['mag', 'What does Polka like?']];
    opt.push(['raus', 'Why won\'t she come out?']);
    opt.push(['norden', 'Which way is north around here?']);
    if (g.flag('knorz_hunger') && !g.flag('knorz_schneidet')) opt.push(['hunger', 'Stampwell\'s stomach is growling.']);
    opt.push(PLAUSCH_OPTION);
    opt.push(['tschuess', 'I\'ll take care of it.']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'weihnachtsmann'); continue; }
    const vorweg = nochmalGefragt(g, `wm_${k}`);
    if (vorweg) await g.sag('weihnachtsmann', vorweg);
    if (k === 'mag') {
      await g.sagAlle([
        ['weihnachtsmann', 'Moss. But only from the north side. And bells. She follows any bell.'],
        ['weihnachtsmann', 'She used to have one on her harness, but Stampwell confiscated it for the workshop clock. Order.'],
      ]);
    } else if (k === 'raus') {
      await g.sagAlle([
        ['weihnachtsmann', 'The stable is dark, the lanterns have gone out, and the door has been stuck since the frost.'],
        ['weihnachtsmann', 'And I don\'t fit through the hayloft window anymore. Not since a few hundred gingerbread cookies ago.'],
      ]);
    } else if (k === 'norden') {
      await g.sag('weihnachtsmann', 'At the North Pole? Almost everything is south, Elfie. Almost. Anvil would know. He always wants to know where north is. Even while hammering.');
    } else if (k === 'hunger') {
      await g.sagAlle([
        ['weihnachtsmann', 'Stampwell? Hungry? He never eats on duty. Food makes crumbs, and crumbs are disorder.'],
        ['weihnachtsmann', 'Although. A hungry Stampwell is a grumpy Stampwell. I keep a loaf of bread for Polka in her manger. She never eats it.'],
      ]);
    }
  }
}

async function stallRein(g, ueber) {
  if (g.geloest('stall_rein')) return g.sag('wichtler', 'The door is already open.');
  if (g.zustand.ort !== 'stall') return mutigMitLaterne(g);
  // Erst die Einsicht: Durchs Fenster kommt nur Fips, und Fips hat Angst im Dunkeln.
  if (!g.flag('fips_fenster')) {
    if (ueber === 'tuer') return g.sag('wichtler', 'Light won\'t help against a bolt. Especially not one on the inside.');
    if (ueber === 'fenster') return g.sag('wichtler', 'I can shine the light up there. That\'s all. I can\'t climb that high.');
    return mutigMitLaterne(g);
  }
  if (g.zaehle('labyrinth_start') === 1) {
    await g.sagAlle([
      ['fips', 'I\'m supposed to go in there? Into the dark stable? Through the hayloft? Alone?'],
      ['wichtler', 'With the lantern.'],
      ['fips', 'With the lantern, it\'s just a stable. Without it, it\'s a big mouth.'],
      ['wichtler', 'Find the bolt on the stable door and slide it open. I\'ll wait right here.'],
    ]);
  } else await g.sag('fips', ZUFALL(['All right. Once more. With the lantern. And with my eyes open this time.', 'Into the big mouth again. Here I go.']));
  const start = [g.fips.x, g.fips.y];
  kletter = { x: start[0], y: start[1] };
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, start, [244, 128], 900);
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, [244, 128], [239, 62], 1100);
  kletter.weg = true;
  klang.aufheben();
  // Jetzt das Minispiel: Die Aktion endet hier, damit das Labyrinth Klicks und Tasten bekommt.
  lab = labyrinth({ brot: labBrot, ohneBrot: labOhneBrot, polka: labPolka, fertig: labFertig, schaufel: labSchaufel, wind: labWind, gezaehmt: labGezaehmt, mutlos: labMutlos });
  g.overlay = lab;
}

async function labBrot(g) {
  await g.sag('fips', 'Bread! A whole loaf, right here in the manger. Santa keeps it for Polka. She hasn\'t even touched it.');
}

async function labOhneBrot(g) {
  await g.sag('fips', 'Here\'s the bolt! But it smells like fresh bread in here. Santa keeps a loaf for Polka somewhere.');
  await g.sag('fips', 'I\'m not coming back into this dark stable later. I\'ll find that bread first.');
}

// Unterwegs im Stall: Schaufeln am Boden, kalter Wind, Dinge im Stroh. Pip sagt jeweils beim ersten Mal etwas.
async function labSchaufel(g) {
  await g.sag('fips', 'Ow! A shovel. On the floor. In the dark. Stampwell has a rule about that, and nobody keeps it.');
}

async function labWind(g) {
  await g.sag('fips', 'Brr! That wind comes straight through the crack in the wall. When it whistles, I\'d better hide in a corner.');
}

// Ein neues Ding fürs Album: beim ersten und beim letzten.
async function labGezaehmt(g, n, gesamt) {
  if (n === 1) await g.sag('fips', 'It fell asleep! Things in the straw just want a little attention. Like me.');
  else if (n === gesamt) await g.sag('fips', 'That\'s all of them! The shoelace, the mitten, the sock, the clothespin and the fairy lights. My album is full.');
}

// Kein Mut mehr: Pip ist zurück an der Leiter und fängt ausgeruht neu an.
async function labMutlos(g) {
  await g.sag('fips', ZUFALL(['Back at the ladder. My knees are still shaking. Deep breath, and once more.', 'That was enough bravery for one go. I\'ll eat a crumb and try again.']));
}

async function labPolka(g) {
  await g.sagAlle([
    ['polka', 'Hmph.'],
    ['fips', 'Hello, Polka. Don\'t mind me. I\'m just a very small elf with a very small light.'],
  ]);
}

// Fips hat Brot und Riegel: Die Stalltür geht auf, Fips kommt mit dem Brot heraus.
async function labFertig(g) {
  g.overlay = null;
  lab = null;
  g.loese('stall_rein');
  g.gib('brot', true);
  klang.aufheben();
  kletter = { x: L.stall.polkaTuer[0], y: L.stall.polkaTuer[1] };
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, [240, 128], [g.wichtler.x - 16, g.wichtler.y + 2], 900);
  kletter = null;
  g.fips.x = g.wichtler.x - 16; g.fips.y = g.wichtler.y + 2; g.fips.ziel = null;
  await g.sagAlle([
    ['fips', 'The bolt is open! And she\'s standing in there. Huge. With antlers. She looked at me.'],
    ['fips', 'And I brought this. From her manger. She didn\'t want it.'],
    ['weihnachtsmann', 'Polka\'s bread. Keep it, Pip. She only ever eats moss anyway.'],
    ['weihnachtsmann', 'Polka! The door is open, girl! Nothing. She wants to be lured out.'],
  ]);
}

// Esc im Labyrinth: Fips klettert wieder heraus, ohne Brot und ohne Riegel.
async function labAbbruch(g) {
  lab = null;
  if (!kletter) kletter = { x: 239, y: 62 };
  kletter.weg = false;
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, [239, 62], [244, 128], 700);
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, [244, 128], [g.wichtler.x - 16, g.wichtler.y + 2], 700);
  kletter = null;
  g.fips.x = g.wichtler.x - 16; g.fips.y = g.wichtler.y + 2; g.fips.ziel = null;
  await g.sag('fips', ZUFALL(['Too dark in there. I need a moment. Then I\'ll try again.', 'I came back. Not because I was scared. Because I missed you.']));
}

async function polkaGlocke(g) {
  klang.kling();
  polkaKopfBis = g.zustand.spielzeit + 4;
  await g.sag('erzaehler', 'Polka lifts her head, looks around, and stays in the stable.');
  await g.sag('wichtler', g.zaehle('polka_glocke') === 1 ? 'She can hear it. But she just stands there. Something is still missing.' : 'She listens. She sniffs. She stays.');
}

async function polkaRaus(g) {
  const [ax, ay] = L.stall.polkaTuer;
  const [bx, by] = L.stall.polkaSchlitten;
  // Alles auf einmal, bevor gespeichert wird: Wer jetzt neu lädt, steht nicht ohne Glöckchen da.
  polkaGang = [ax, ay];
  g.nimm('lockglocke');
  g.gib('gloeckchen', true);
  g.loese('polka');
  klang.kling();
  await g.sag('erzaehler', 'Polka lifts her head, sniffs, and trots outside. She eats as she walks.');
  await gleite((p) => { polkaGang = p; }, [ax, ay], [bx, by], 1800);
  polkaGang = null;
  await g.sagAlle([
    ['weihnachtsmann', 'Polka, girl. There you are.'],
    ['weihnachtsmann', 'Elfie. Get in. You\'re coming with me.'],
    ['wichtler', 'Me?'],
    ['weihnachtsmann', 'Anyone who can get a reindeer out of a stable can get presents down a chimney.'],
    ['fips', 'Fly? In the dark? With the lantern.'],
  ]);
  await g.geheZu('flug', 'start');
}

// Nach dem Neuladen: Polka ist schon draußen, aber der Schlitten noch am Boden.
async function abflug(g) {
  await g.sag('weihnachtsmann', 'Elfie! Get in, we\'re flying.');
  await g.geheZu('flug', 'start');
}

// ---------- Werkstatt ----------

const KNORZ = [112, 148];

function pendel(g, t) {
  const [ux, uy, uw] = LAGE.werkstatt.uhr;
  const mx = ux + uw / 2;
  const still = g.seitSchlag() < 3;
  const w = still ? 0 : Math.sin(t * 2.4) * 0.35;
  return [mx + Math.sin(w) * 34, uy + 44 + Math.cos(w) * 34];
}

function wacheAktiv(g) { return (g.zustand.timer.wache || 0) > g.zustand.spielzeit; }

// Knorz schneidet das Brot in hundert Scheiben und isst sie danach eine nach der anderen.
// Solange ist er abgelenkt. Gibt zurück, wie weit er ist.
function brotStand(g) {
  const start = g.zustand.timer.brotStart;
  if (!g.flag('knorz_schneidet') || typeof start !== 'number') return { geschnitten: 0, gegessen: 0 };
  const t = Math.max(0, g.zustand.spielzeit - start);
  const geschnitten = Math.min(100, Math.floor(t * SCHEIBEN_PRO_SEKUNDE));
  const gegessen = Math.max(0, Math.min(100, Math.floor((t - 100 / SCHEIBEN_PRO_SEKUNDE) * ISST_PRO_SEKUNDE)));
  return { geschnitten, gegessen };
}

// Was Knorz gerade zählt, als Satz.
function knorzZaehlt(g) {
  const { geschnitten, gegessen } = brotStand(g);
  if (geschnitten < 100) { const n = Math.max(1, geschnitten); return `${Zahl(n)}. ${Zahl(n + 1)}.`; }
  if (gegessen < 100) return `Slice ${zahlwort(Math.max(1, gegessen))}. Delicious. Slice ${zahlwort(gegessen + 1)}.`;
  return 'One hundred slices. Eaten in perfect order.';
}

const werkstatt = {
  name: 'Workshop',
  hintergrund: ORTE.werkstatt.hintergrund,
  laufen: [12, 140, 314, 174],
  eingaenge: { stall: [283, 158, 'links'], start: [60, 158, 'rechts'] },
  hinten(x, g, t) {
    ORTE.werkstatt.hinten(x, g, t);
    ORTE3.werkstatt.aussentuer(x);
    // Oben hängt kein Glöckchen mehr, es hängt jetzt am Pendel.
    R(x, '#7a5232', 155, 6, 11, 4);
    R(x, '#3a2416', 154, 10, 13, 1);
    if (!g.geloest('glocke')) {
      const [px, py] = pendel(g, t);
      R(x, '#c9962a', px, py + 3, 1, 2);
      R(x, '#e7b84a', px - 2, py + 5, 5, 3);
      R(x, '#e7b84a', px - 3, py + 8, 7, 2);
      P(x, '#fff2b0', px - 1, py + 5);
    }
    x.drawImage(ORTE.werkstatt.werkbankVorn(), 0, 0);
  },
  figuren(g) {
    const d = [];
    // Schneidet Knorz Brot, schaut er auf den Hocker. Passt er auf, schaut er zu uns. Sonst zur Uhr.
    const schneidet = g.flag('knorz_schneidet');
    const blick = wacheAktiv(g) ? 'vorn' : schneidet ? 'links' : 'rechts';
    d.push({ y: KNORZ[1], mal: () => zeichneFigur(g.welt.x, 'knorz', blick, 0, KNORZ[0], KNORZ[1]) });
    if (schneidet) {
      const { geschnitten, gegessen } = brotStand(g);
      d.push({ y: KNORZ[1] - 1, mal: () => ORTE3.werkstatt.brotHocker(g.welt.x, geschnitten, gegessen) });
    }
    return d;
  },
  flaechen: [
    {
      id: 'gloeckchen', name: 'Bell on the pendulum', rechteck: [144, 74, 32, 26], geh: [160, 150], blick: 'rechts',
      wenn: (g) => !g.geloest('glocke'),
      ansehen: 'Polka\'s little bell. It hangs at the bottom of the pendulum and goes ding very softly with every swing.',
      async benutzen(g) { await glockeNehmen(g); },
      mit: {
        async zuckerstange(g) { await glockeNehmen(g, 'zuckerstange'); },
        async fips(g) { await g.sag('fips', 'Over there? To the pendulum? Right under Stampwell\'s nose? No thank you.'); },
        async gluekshammer(g) { await g.sag('wichtler', 'Hammer the bell off the clock? Under Stampwell\'s nose? I\'d rather hammer my own thumb.'); },
      },
    },
    {
      id: 'uhr', name: 'Big workshop clock', rechteck: [142, 4, 36, 106], geh: [160, 150],
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('glocke')
          ? 'The big workshop clock. No bell anymore. Now it only goes bong.'
          : 'The big workshop clock. The pendulum swings back and forth, and Polka\'s little bell hangs at the bottom of it.');
        g.hinweis(`The clock says ${uhrText(g)}.`, 4);
        await g.sag('wichtler', 'Stampwell\'s clock is never wrong. He wouldn\'t allow it.');
      },
      async benutzen(g) { await glockeNehmen(g); },
    },
    {
      id: 'knorz', name: 'Head Elf Stampwell', rechteck: [102, 112, 20, 38], geh: [140, 154], blick: 'links',
      async ansehen(g) {
        if (g.flag('knorz_schneidet')) return g.sag('wichtler', 'Stampwell is cutting bread. Every slice exactly as thick as the one before. He doesn\'t even look up.');
        if (wacheAktiv(g)) return g.sag('wichtler', 'Stampwell isn\'t counting. Stampwell is watching. Me. Very closely.');
        await g.sag('wichtler', 'Stampwell. He\'s standing next to the clock, counting the strokes. It\'s closing time tonight, but Stampwell never has closing time.');
        if (g.zaehle('knorz_angesehen') >= 2) {
          g.setze('knorz_hunger');
          await g.sag('wichtler', 'And his stomach is growling. Very quietly. Very orderly.');
        }
      },
      async benutzen(g) { await knorzGespraech(g); },
      mit: {
        async brot(g) { await brotGeben(g); },
        async gloeckchen(g) { await g.sag('wichtler', 'I\'d better not show him that.'); },
        async lockglocke(g) { await g.sag('wichtler', 'I\'d better not show him that. Especially not with moss on it.'); },
        async t_maus(g) { await g.sag('knorz', 'We do not talk about that. Ever again.'); },
        async fips(g) { await g.sagAlle([['fips', 'Good evening, Mister Head Elf!'], ['knorz', g.flag('knorz_schneidet') ? 'Good evening. Thirty. No. Where was I?' : 'Good evening. Wipe your feet. Both of them.']]); },
        async wunschbuch(g) { await g.sag('knorz', 'The Wish Book! Returned properly? I see owl feathers. That is not proper.'); },
        async zuckerstange(g) { await g.sag('knorz', 'Sugar. On duty. Do you know how many crumbs a candy cane makes? Neither do I. That is the problem.'); },
        async waermflasche(g) { await g.sag('knorz', 'I am not cold. Order keeps me warm.'); },
      },
      async mitSonst(g) {
        if (g.flag('knorz_schneidet')) { g.hinweis(`Stampwell: ${knorzZaehlt(g)}`, 3); return g.sag('knorz', 'Not now. I am busy with bread.'); }
        const n = g.zaehle('knorz_geben');
        await g.sag('knorz', n === 1 ? 'I accept nothing without a form. And with a form, not until tomorrow.'
          : ZUFALL(['No.', 'Still no. Not even with a form.', 'Elfie, I am counting. Take that away.', 'Is that a bribe? It is a very poor bribe.']));
      },
    },
    {
      id: 'werkbank', name: 'Workbench', rechteck: [16, 90, 84, 32],
      ansehen: 'The workbench. Tidied up. Chisel and Rasp have already gone home. It\'s Christmas Eve.',
      async benutzen(g) { await g.sag('wichtler', ZUFALL(['Everything is put away. Stampwell would notice if I moved a single screw.', 'No time for tinkering tonight.'])); },
    },
    {
      id: 'regal', name: 'Toy shelf', rechteck: [190, 18, 84, 62],
      ansehen: 'The toys that didn\'t fit in the sack. They\'ll have to wait until next year. There\'s even a ball with no air in it.',
      async benutzen(g) { await g.sag('wichtler', 'Those aren\'t for me. They\'re for next Christmas.'); },
    },
    {
      id: 'falltuer', name: 'Trapdoor', rechteck: [204, 146, 44, 18],
      ansehen: 'The trapdoor to the storage cellar. I was down there this morning. It feels like last year.',
      async benutzen(g) { await g.sag('wichtler', 'Down to the cellar again? No. Polka is waiting outside, not downstairs.'); },
    },
    {
      id: 'tuerRechts', name: 'Bakery', rechteck: [292, 40, 28, 74], geh: [300, 158],
      ansehen: 'The door to the bakery. It still smells like cinnamon.',
      async benutzen(g) {
        if (g.zaehle('backstube_zu') === 1) return g.sag('wichtler', 'Locked. Sugarplum is done for the day. On Christmas Eve she only bakes for herself, she says. And for Stampwell. But she doesn\'t say that.');
        await g.sag('wichtler', ZUFALL(['Still locked. Not even a crumb under the door.', 'I knocked. Only the cinnamon answered.']));
      },
    },
    {
      id: 'tuerLinks', name: 'Front office', rechteck: [0, 40, 26, 74], geh: [14, 158],
      ansehen: 'The door to the front office. Dark behind it. Stampwell locked it at closing time.',
      async benutzen(g) {
        await g.sag('wichtler', g.zaehle('vorzimmer_zu') === 1
          ? 'Locked. Stampwell locks the front office at closing time. Twice. Then he checks it. Twice.'
          : 'Still locked. Nobody needs a form tonight.');
      },
    },
    {
      id: 'tuerStall', name: 'Stable', rechteck: [272, 46, 20, 66], geh: [283, 158], ausgang: 'stall', eingang: 'werkstatt',
      ansehen: 'The back door. It leads straight outside, to the stable and the sleigh. Cold air is coming in underneath it.',
    },
  ],
};

async function glockeNehmen(g, mit) {
  if (g.geloest('glocke')) return g.sag('wichtler', ZUFALL(['I already have the bell.', 'The bell is in my pocket. The clock will have to manage without it.']));
  const z = g.zustand;
  // Ohne Brot ist Knorz nicht abzulenken: Er steht neben der Uhr und sieht jeden Griff.
  if (!g.flag('knorz_schneidet')) {
    const n = g.zaehle('glocke_erwischt');
    z.timer.wache = z.spielzeit + WACHE;
    klang.nein();
    if (n === 1) {
      if (mit === 'zuckerstange') await g.sag('wichtler', 'Hook it with the candy cane. Carefully.');
      await g.sagAlle([
        ['knorz', 'Hands. Off. The. Clock.'],
        ['knorz', 'The bell belongs to the clock. The clock belongs to Order. And Order belongs to me.'],
        ['wichtler', 'He sees everything. As long as he\'s standing there watching his clock, I won\'t get anywhere near that bell.'],
      ]);
    } else if (n === 2) {
      await g.sag('knorz', mit === 'zuckerstange' ? 'With a candy cane? Do you think I can\'t see candy canes?' : 'Again! I counted that. Attempt number two.');
    } else {
      await g.sag('knorz', ZUFALL(['Another attempt. I am writing it down.', 'I can hear your fingers thinking.', 'The clock and I are watching you, Elfie. Both of us.', 'Every quarter of an hour I count the strokes. In between, I count you.']));
      if (n === 4) await g.sag('wichtler', 'Grabbing won\'t work. Not while he\'s paying attention.');
    }
    return;
  }
  // Knorz schneidet: Wichtler hält das Pendel einen Herzschlag lang fest und hängt das Glöckchen ab.
  await g.sag('erzaehler', 'Elfie holds the pendulum still for a heartbeat and unhooks the little bell.');
  klang.kling();
  g.gib('gloeckchen');
  g.loese('glocke');
  g.hinweis(`Stampwell: ${knorzZaehlt(g)}`, 3);
  await g.sag('knorz', 'Hm? Did something just go ding? No. Nothing. Where was I?');
  await g.sag('wichtler', 'Got it. Very, very quietly.');
  if (g.fipsDabei()) await g.sag('fips', 'He didn\'t notice a thing. Not yet.');
}

async function brotGeben(g) {
  if (!g.hat('brot')) return;
  g.nimm('brot');
  g.setze('knorz_schneidet');
  g.zustand.timer.brotStart = g.zustand.spielzeit;
  delete g.zustand.timer.wache;
  await g.sagAlle([
    ['knorz', 'Bread? For me? Hmph.'],
    ['knorz', 'Thank you. But one does not simply eat a loaf. A loaf must be sliced. Properly.'],
    ['knorz', 'One hundred slices. Each exactly as thick as the one before. One. Two. Three.'],
  ]);
  if (g.fipsDabei()) await g.sag('fips', 'He\'s going to be busy for a while.');
}

async function knorzGespraech(g) {
  if (g.flag('knorz_schneidet')) {
    const n = g.zaehle('knorz_stoeren');
    g.hinweis(`Stampwell: ${knorzZaehlt(g)}`, 3);
    await g.sag('knorz', n === 1 ? 'Not now, Elfie. If I lose count, I have to start all over again.' : ZUFALL(['Shh.', 'Later. Much later.', 'You made me lose a crumb.']));
    return;
  }
  await g.sag('knorz', ZUFALL(['Elfie. At this hour?', 'What is it? I am counting.']));
  for (;;) {
    const opt = [];
    if (!g.geloest('glocke')) opt.push(['glocke', 'Can I have the bell? It\'s for Polka.']);
    opt.push(['zaehlen', 'What are you counting?']);
    opt.push(['heim', 'Aren\'t you going home?']);
    opt.push(['zeit', 'What time is it?']);
    opt.push(['polka', 'Polka won\'t come out of the stable.']);
    opt.push(PLAUSCH_OPTION);
    opt.push(['tschuess', 'Have a nice evening!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'knorz'); continue; }
    const vorweg = nochmalGefragt(g, `knorz_${k}`);
    if (vorweg) await g.sag('knorz', vorweg);
    if (k === 'glocke') await g.sag('knorz', 'The bell belongs to the clock. The clock belongs to Order. And Order belongs to me.');
    else if (k === 'zaehlen') await g.sag('knorz', 'The strokes. Every quarter of an hour: bong, bong, ding. If one is missing, I notice. I notice everything.');
    else if (k === 'zeit') {
      g.hinweis(`The clock says ${uhrText(g)}.`, 4);
      await g.sag('knorz', 'Look at the clock. It is never wrong. I check it every quarter of an hour.');
    }
    else if (k === 'polka') await g.sag('knorz', 'Reindeer. No order in their antlers. Tell Santa to fill out a form.');
    else if (k === 'heim') {
      g.setze('knorz_hunger');
      await g.sagAlle([
        ['knorz', 'Not before the last stroke of the day is counted.'],
        ['erzaehler', 'Stampwell\'s stomach growls.'],
        ['knorz', 'That was not me. That was my stomach. It has no sense of order.'],
        ['knorz', 'And Sugarplum has locked the bakery. On Christmas Eve. Without filling out a form.'],
      ]);
    }
  }
}

// ---------- Felsen ----------

const felsen = {
  name: 'Rocks',
  hintergrund: ORTE3.felsen.hintergrund,
  laufen: [10, 140, 312, 174],
  eingaenge: { stall: [22, 160, 'rechts'], start: [60, 160, 'rechts'] },
  hinten(x, g, t) {
    ORTE3.felsen.nordlicht(x, t, 12, 1);
    ORTE3.schnee(x, t, [0, 0, 320, 140], 14, 9);
    const [sx, sy] = L.felsen.stern;
    if (Math.sin(t * 3) > 0) P(x, '#ffffff', sx + 2, sy);
    if (g.geloest('kompass')) {
      const [mx, my, mw] = L.felsen.moosNord;
      if (!g.geloest('moos')) pixelTextMitte(x, 'N', mx + mw / 2, my - 10 + Math.round(Math.sin(t * 3)), '#ffe08a');
    }
    if (g.geloest('moos')) ORTE3.felsen.moosWeg(x);
  },
  flaechen: [
    {
      id: 'moosNord', name: 'Moss in the shadow', rechteck: [286, 108, 24, 26], geh: [290, 160], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('kompass')
          ? 'Thick, dark moss in the shadow. On the north side. The compass showed me.'
          : 'Thick, dark moss, way at the back in the rock\'s shadow.');
      },
      async benutzen(g) {
        if (g.geloest('moos')) return g.sag('wichtler', 'Enough moss for a reindeer. Even for two.');
        if (!g.geloest('kompass')) {
          return g.sag('wichtler', 'Moss. But is it north moss? Without knowing where north is, I can only guess. And Polka would notice.');
        }
        g.gib('moos');
        g.loese('moos');
        await g.sag('wichtler', 'North is over there. And that\'s where the thickest moss is, too. Of course.');
      },
      mit: { async gluekshammer(g) { await hammerAufFels(g); } },
    },
    {
      id: 'moosOst', name: 'Moss', rechteck: [100, 100, 22, 22], geh: [108, 158], blick: 'rechts',
      ansehen: 'Moss on the side of the big rock.',
      async benutzen(g) {
        if (g.geloest('kompass')) return g.sag('wichtler', 'East side. Almost north. But almost isn\'t north, and Polka would notice.');
        await g.sag('wichtler', 'Moss. But which side is north? Every side looks the same here. White, gray, cold.');
      },
      mit: { async gluekshammer(g) { await hammerAufFels(g); } },
    },
    {
      id: 'moosSued', name: 'Moss', rechteck: [72, 112, 22, 22], geh: [80, 158], blick: 'rechts',
      ansehen: 'Light green moss on the sunny side of the small rock.',
      async benutzen(g) {
        if (g.geloest('kompass')) return g.sag('wichtler', 'South side. Polka only wants north moss. She would notice.');
        await g.sag('wichtler', 'Nice moss. But is this the north side? Without a compass, I can\'t tell.');
      },
      mit: { async gluekshammer(g) { await hammerAufFels(g); } },
    },
    {
      id: 'stern', name: 'Bright star', rechteck: [290, 12, 18, 16],
      ansehen: 'A bright star that stands perfectly still. All the others slowly turn around it. I wonder if it has a name.',
    },
    {
      id: 'nordlicht', name: 'Northern lights', rechteck: [0, 0, 280, 50],
      ansehen: 'The northern lights. Green and waving, like a curtain in the sky. They\'re shining extra bright tonight.',
    },
    { id: 'felsB', name: 'Big rock', rechteck: [104, 66, 104, 34], ansehen: 'A big rock with a snow hat. It looks like Stampwell from behind.', mit: { async gluekshammer(g) { await hammerAufFels(g); } } },
    { id: 'felsA', name: 'Small rock', rechteck: [16, 100, 56, 40], ansehen: 'A small rock. The sun warmed it all day today. Now it\'s as cold as everything else.', mit: { async gluekshammer(g) { await hammerAufFels(g); } } },
    { id: 'felsC', name: 'Rocks', rechteck: [222, 88, 64, 50], ansehen: 'A wide rock. Its shadow at the back is completely blue.', mit: { async gluekshammer(g) { await hammerAufFels(g); } } },
    { id: 'zurueck', name: 'Stable', rechteck: [0, 120, 14, 54], geh: [12, 160], ausgang: 'stall', eingang: 'felsen' },
  ],
};

// Hammer auf Felsen oder Moos: Den Kompass liest nur, wer weiß, dass einer im Griff steckt.
async function hammerAufFels(g) {
  if (g.flag('kompass_bekannt') || g.geloest('kompass')) return kompass(g);
  await g.sag('wichtler', 'Clonk. The rock doesn\'t even have a scratch. I\'m sure Anvil didn\'t give me the hammer for knocking on rocks.');
}

async function kompass(g) {
  if (g.zustand.ort !== 'felsen') return hammerAnsehen(g);
  g.setze('kompass_bekannt');
  if (g.geloest('kompass')) return g.sag('wichtler', 'The needle still points to the rock on the far right. Into the shadow. North stays where it is.');
  await g.sag('wichtler', 'Anvil\'s lucky hammer. There\'s a little compass in the handle. Anvil always wanted to know where north was, even while hammering.');
  await g.sag('wichtler', 'The needle trembles, turns, and points over there. To the rock on the far right. To the shady side.');
  g.loese('kompass');
  if (g.fipsDabei()) await g.sag('fips', 'There\'s moss growing there too! Dark moss. That looks very much like north.');
}

// ---------- Flug ----------

const FLUG_DAUER = 9;

const flug = {
  name: 'Above the North Pole',
  hintergrund: ORTE3.flug.hintergrund,
  laufen: [0, 0, 1, 1],
  eingaenge: { start: [-80, 170, 'rechts'] },
  ohneFips: () => true,
  hinten(x, g, t) {
    ORTE3.flug.nordlicht(x, t, 20, 1.3);
    ORTE3.flug.boden(x, t);
    const p = flugStart === null ? 0.5 : Math.min(1, (g.t - flugStart) / (SCHNELL() ? 1.5 : FLUG_DAUER));
    const sx = -120 + p * 470, sy = 90 - Math.sin(p * Math.PI) * 40 + Math.sin(t * 3) * 2;
    x.drawImage(ORTE3.schlitten('beide', false), Math.round(sx), Math.round(sy));
    x.drawImage(ORTE3.polka(true, true, false), Math.round(sx + 86), Math.round(sy - 4));
    R(x, '#c8323c', Math.round(sx + 80), Math.round(sy + 22), 12, 1);
    if (Math.floor(t * 6) % 2) P(x, '#fff2b0', Math.round(sx + 114), Math.round(sy + 22));
  },
  async betreten(g) {
    flugStart = g.t;
    klang.kling();
    await g.sag('erzaehler', 'Takeoff! Below them, the lights of the workshop. Above them, the northern lights. And up ahead, Polka\'s little bell is ringing.');
    await g.sag('fips', 'That\'s high. Very high. I\'m closing my eyes. Tell me when we\'re there.');
    await g.sag('weihnachtsmann', 'First house, right up ahead. Hold on tight!');
    while (g.t - flugStart < (SCHNELL() ? 1.5 : FLUG_DAUER)) await warte(50);
    flugStart = null;
    await g.geheZu('dach', 'start');
  },
  flaechen: [],
};

// ---------- Dach ----------

const dach = {
  name: 'On the roof',
  hintergrund: ORTE3.dach.hintergrund,
  laufen: [60, 140, 210, 172],
  eingaenge: { start: [92, 158, 'rechts'] },
  hinten(x, g, t) {
    ORTE3.schnee(x, t, [0, 0, 320, 120], 12, 11);
    const [sx, sy] = L.dach.schlitten;
    x.drawImage(ORTE3.schlitten(g.geloest('ablenken') ? 'leer' : 'leer', true), sx, sy);
    const [px, py] = L.dach.polka;
    x.drawImage(ORTE3.polka(true, false, true), px - 23, py - 40);
    if (!g.geloest('ablenken')) ORTE3.wohnzimmer.sack(x, 190, 150);
    const w = wmDachLage(g);
    if (w.modus === 'steckt') {
      const [kx, ky, kw] = L.dach.kamin;
      const b = ORTE3.wm();
      const wackel = Math.round(Math.sin(t * 5) * 1);
      x.drawImage(b, 0, 0, 30, 26, kx + kw / 2 - 15 + wackel, ky - 30, 30, 26);
      R(x, '#5a2a1e', kx - 3, ky - 4, kw + 6, 5);
      R(x, '#eef2fa', kx - 3, ky - 6, kw + 6, 2);
    }
  },
  figuren(g) {
    const w = wmDachLage(g);
    if (w.modus === 'steckt') return [];
    return [{ y: w.y, mal: () => g.welt.x.drawImage(ORTE3.wm(), Math.round(w.x - 15), Math.round(w.y - 49)) }];
  },
  async betreten(g) {
    if (g.flag('dach_intro')) return;
    await g.sagAlle([
      ['weihnachtsmann', 'Oof. It was wider last year.'],
      ['wichtler', 'Or you were thinner.'],
      ['weihnachtsmann', 'It was wider.'],
    ]);
    g.setze('dach_intro');
    await g.sagAlle([
      ['weihnachtsmann', 'I already lowered the present down on a string. Right under the tree. Four hundred years of practice.'],
      ['weihnachtsmann', 'Now I just have to follow it. I\'ll try again. With a running start.'],
    ]);
    if (g.fipsDabei()) await g.sag('fips', 'A running start into a chimney? That won\'t end well.');
    g.hinweis('Santa doesn\'t fit down the chimney. But he won\'t let an elf go down alone.', 7);
  },
  flaechen: [
    {
      id: 'weihnachtsmann', name: 'Santa',
      rechteck: (g) => {
        const w = wmDachLage(g);
        if (w.modus === 'steckt') return [148, 30, 32, 30];
        return [w.x - 14, w.y - 48, 28, 48];
      },
      geh: [100, 160], blick: 'rechts',
      ansehen: 'Santa. He\'s measuring the chimney with his eyes. And then his tummy. And then the chimney again.',
      async benutzen(g) { await wmDach(g); },
      mit: {
        async gloeckchen(g) { await klingelnVorAugen(g, true); },
        async fips(g) { await g.sagAlle([['fips', 'Can I go down? I\'m small!'], ['weihnachtsmann', 'An elf alone in a chimney? Not even a small one.']]); },
        async waermflasche(g) { await g.sag('weihnachtsmann', 'I\'m already warm. From getting stuck.'); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', ZUFALL(['In a moment, Elfie. I\'m taking a running start.', 'Not now. I\'m measuring.', 'Thank you, but that won\'t make me thinner.'])); },
    },
    {
      id: 'kamin', name: 'Chimney', rechteck: [146, 52, 36, 72], geh: [150, 158], blick: 'rechts',
      ansehen: 'The chimney. For Santa, it\'s tight. For me, it\'s a slide.',
      async benutzen(g) {
        if (g.geloest('ablenken')) return g.geheZu('wohnzimmer', 'kamin');
        const n = g.zaehle('kamin_dach');
        await g.sag('weihnachtsmann', n === 1 ? 'Stop, stop! An elf alone in a chimney? Never. That\'s my job.'
          : ZUFALL(['Elfie! I saw that.', 'I have eyes in the back of my hat. Away from the chimney.', 'No, no, no. Chimneys are for Santas.']));
      },
      mit: {
        async gloeckchen(g) { await klingelnVorAugen(g); },
        async fips(g) { await g.sag('weihnachtsmann', 'Not Pip either! Nobody goes down there except me.'); },
        async laterne_an(g) { await g.sag('wichtler', 'It\'s dark down there. And at the very bottom, something big is lying there, breathing.'); },
      },
    },
    {
      id: 'polka', name: 'Polka', rechteck: [192, 82, 44, 38],
      ansehen: 'Polka is standing very calmly on the ridge of the roof. She isn\'t afraid of heights. Only of the dark.',
      async benutzen(g) { await g.sag('polka', 'Hmph!'); },
      mit: { async gloeckchen(g) { await ablenken(g); }, async moos(g) { await g.sag('wichtler', 'She has already eaten the moss.'); } },
    },
    {
      id: 'schlitten', name: 'Sleigh', rechteck: [238, 86, 80, 40],
      ansehen: 'The sleigh is standing on the ridge of the roof. Pretty crooked. Pretty high.',
      mit: { async gloeckchen(g) { await ablenken(g); } },
    },
    {
      id: 'sack', name: 'Sack of presents', rechteck: [178, 136, 24, 18], geh: [170, 160], wenn: (g) => !g.geloest('ablenken'),
      ansehen: 'Santa\'s sack. Almost as big as I am. It\'s bigger on the inside than on the outside.',
      async benutzen(g) {
        await g.sag('weihnachtsmann', g.zaehle('sack_dach') === 1 ? 'The sack stays with me. It goes down with me. In a moment. With a running start.' : 'Hands off, Elfie. That sack and I have been through four hundred chimneys together.');
      },
    },
    { id: 'mond', name: 'Moon', rechteck: [34, 16, 22, 22], ansehen: 'The moon. It\'s watching. It watches every year and never says anything.' },
    { id: 'stadt', name: 'Rooftops', rechteck: [0, 70, 140, 46], ansehen: 'So many rooftops. So many chimneys. And in every house, someone is sleeping who is waiting for us.' },
  ],
};

async function wmDach(g) {
  await g.sag('weihnachtsmann', ZUFALL(['In a moment, Elfie. I\'m taking a running start.', 'I\'ll fit. I always fit.']));
  for (;;) {
    const opt = [['runter', 'Can I go down?'], ['passen', 'You don\'t fit.'], ['kind', 'Who lives here?'], PLAUSCH_OPTION, ['tschuess', 'Good luck with the running start.']];
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'weihnachtsmann'); continue; }
    const vorweg = nochmalGefragt(g, `wm_dach_${k}`);
    if (vorweg) await g.sag('weihnachtsmann', vorweg);
    if (k === 'runter') await g.sag('weihnachtsmann', 'An elf alone in a chimney? Never. I won\'t let you out of my sight for a second.');
    else if (k === 'passen') await g.sag('weihnachtsmann', 'I always fit. For four hundred years now.');
    else if (k === 'kind') await g.sag('weihnachtsmann', 'It\'s on the tag. I can never remember names. Only wishes. Mostly.');
  }
}

// Wer neben dem Weihnachtsmann klingelt, wird gesehen. Das Glöckchen muss von Polka her klingen.
async function klingelnVorAugen(g, direkt) {
  if (g.zustand.ort !== 'dach' || g.geloest('ablenken') || !g.flag('dach_intro')) return g.sag('wichtler', 'Ding.');
  klang.kling();
  if (direkt) {
    await g.sag('weihnachtsmann', 'Polka? Oh, it\'s just you. For a moment I thought Polka was calling. For Polka, I drop everything.');
    return;
  }
  await g.sag('weihnachtsmann', 'Oh, it\'s you, Elfie. I\'ve got my eye on you.');
}

async function ablenken(g) {
  if (g.zustand.ort !== 'dach' || g.geloest('ablenken')) return g.sag('wichtler', 'Ding.');
  if (!g.flag('dach_intro')) return;
  klang.kling();
  await g.sag('weihnachtsmann', 'Polka? What is it, girl? Did you see something?');
  const von = L.dach.wmDraussen, nach = L.dach.wmSchlitten;
  wmGang = [...von];
  await gleite((p) => { wmGang = p; }, von, nach, 1200);
  wmGang = null;
  g.loese('ablenken');
  g.gib('geschenksack', true);
  await g.sagAlle([
    ['wichtler', 'Now, Pip! And I\'ll take the sack with me.'],
    ['fips', 'Sliding! I love slides. Not so much in the dark.'],
  ]);
  await g.geheZu('wohnzimmer', 'kamin');
}

// ---------- Wohnzimmer ----------

const HUND_GRENZE = 104;
const KIND_GRENZE = 112;
const VERSTECK = [258, 141];   // hinter dem Vorhang: nur die Füße schauen unten heraus
const VERSTECK_FIPS = [251, 142];

// Wichtler hält die brennende Laterne in der Hand, auf der Seite, in die sie schaut.
// Gibt die Mitte des Lichts zurück.
function laterneInHand(x, g) {
  const a = g.wichtler;
  const lx = a.richtung === 'links' ? Math.round(a.x) - 7 : Math.round(a.x) + 3;
  const ly = Math.round(a.y) - 7 + (a.ziel ? Math.round(Math.sin(a.laufZeit * 16)) : 0);
  ORTE3.handLaterne(x, lx, ly);
  return [lx + 2, ly + 3];
}

function versteckt(g) { return imKamin || g.flag('versteckt'); }

const wohnzimmer = {
  name: 'Living room',
  hintergrund: ORTE3.wohnzimmer.hintergrund,
  laufen: [12, 142, 310, 174],
  eingaenge: { kamin: [44, 152, 'rechts'], kueche: [128, 152, 'rechts'], start: [44, 152, 'rechts'] },
  // Im Kamin sind beide ganz weg, hinter dem Vorhang schauen nur die Füße heraus.
  spielerBild: (g) => (imKamin ? 'weg' : g.flag('versteckt') ? 'fuesse' : null),
  ohneFips: (g) => versteckt(g),
  fipsRuf: (g) => (g.flag('versteckt') ? [VERSTECK_FIPS[0], VERSTECK_FIPS[1] - 30] : [g.wichtler.x - 14, g.wichtler.y - 30]),
  hinten(x, g, t) {
    const W3 = ORTE3.wohnzimmer;
    W3.feuer(x, t, g.flag('feuer'));
    const [ux, uy] = L.wohnzimmer.spieluhr;
    W3.spieluhr(x, ux, uy, hundSchlaeft(g) && !!g.zustand.timer.spieluhr, t);
    W3.baumLichter(x, t);
    const [gx, gy] = L.wohnzimmer.geschenk;
    if (!g.flag('geschenk_genommen')) W3.geschenk(x, gx, gy, false);
    if (g.flag('geschenk_liegt')) W3.geschenk(x, gx, gy, true);
    W3.balkontuer(x, g.flag('balkon_offen'), t);
  },
  figuren(g, t) {
    const d = [];
    const [hx, hy] = L.wohnzimmer.hund;
    const wach = !hundSchlaeft(g);
    d.push({
      y: hy,
      mal: () => {
        const x = g.welt.x;
        x.drawImage(ORTE3.hund(wach), hx - 23, hy - 22);
        if (!wach) {
          const k = (t * 0.7) % 1;
          x.save(); x.globalAlpha = 1 - k;
          const zx = hx + 18 + Math.round(k * 8), zy = hy - 22 - Math.round(k * 12);
          R(x, '#f4efe6', zx, zy, 3, 1); P(x, '#f4efe6', zx + 1, zy + 1); R(x, '#f4efe6', zx, zy + 2, 3, 1);
          x.restore();
        }
      },
    });
    if (kind) d.push({ y: kind[1], mal: () => g.welt.x.drawImage(ORTE3.kind(), Math.round(kind[0] - 11), Math.round(kind[1] - 45)) });
    return d;
  },
  vorn(x, g) {
    ORTE3.wohnzimmer.vorhang(x, g.flag('versteckt'));
    // Fips' Füße unter dem Vorhang (er selbst ist versteckt und wird nicht gezeichnet)
    if (g.flag('versteckt')) {
      x.save(); x.beginPath(); x.rect(0, VERSTECK_FIPS[1] - 3, 320, 4); x.clip();
      zeichneFigur(x, 'fips', 'links', 0, VERSTECK_FIPS[0], VERSTECK_FIPS[1]);
      x.restore();
    }
    const [kx, ky, kw, kh] = L.wohnzimmer.kamin;
    const [bx, by, bw, bh] = L.wohnzimmer.baum;
    const lichter = [
      [bx + bw / 2, by + bh / 2 + 10, 44, 70],
      [kx + kw / 2, ky + kh, g.flag('feuer') ? 70 : 34, g.flag('feuer') ? 44 : 20],
      [288, 80, 26, 50],
    ];
    // Wer sich versteckt, hält die Laterne verdeckt: kein Lichtschein, der sie verrät.
    const sichtbar = !versteckt(g) && g.zustand.ort === 'wohnzimmer';
    if (sichtbar) {
      const a = g.wichtler;
      lichter.push([a.richtung === 'links' ? a.x - 5 : a.x + 5, a.y - 6, 30, 22]);
    }
    ORTE3.kueche.dunkel(x, lichter, 0.42);
    if (sichtbar) laterneInHand(x, g);
  },
  async betreten(g) {
    if (g.flag('wohnzimmer_gesehen')) return;
    g.setze('wohnzimmer_gesehen');
    klang.wuff();
    await g.sagAlle([
      ['erzaehler', 'A big dog is lying in front of the fireplace. He lifts his head and growls.'],
      ['hund', 'Grrr.'],
      ['fips', 'A dog. A big one. A very big one.'],
      ['wichtler', 'Easy now. We\'re just the chimney sweeps.'],
    ]);
    g.hinweis('The dog won\'t let you away from the fireplace. Stuck? Click on Pip.', 7);
  },
  flaechen: [
    {
      id: 'hund', name: 'Dog', rechteck: [106, 140, 46, 22], geh: [96, 158], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', hundSchlaeft(g)
          ? 'He\'s snoring. Dogs that snore don\'t bite. Pip says so.'
          : 'A big dog. He\'s lying right in front of the fireplace and won\'t take his eyes off me. His collar says "Buster".');
      },
      async benutzen(g) {
        if (hundSchlaeft(g)) return g.sag('wichtler', 'I\'m definitely not waking him up.');
        klang.wuff();
        await g.sag('hund', 'Grrr. Woof!');
      },
      mit: {
        async kurbel(g) { await g.sag('wichtler', 'I don\'t think the dog needs winding up. He\'s wound up enough.'); },
        async geschenksack(g) { await g.sag('wichtler', 'Hide in the sack and sneak past? He\'d sniff it. Then he\'d chew it.'); },
        async gloeckchen(g) {
          klang.kling();
          if (hundSchlaeft(g)) return g.sag('wichtler', 'He\'s snoring. One ear is twitching.');
          await g.sag('hund', 'Grrr? Woof!');
        },
        async wunschbuch(g) { await g.sag('wichtler', 'Dogs aren\'t in the Wish Book. I think. Although: "Buster: a bone".'); },
        async fips(g) { await g.sag('fips', hundSchlaeft(g) ? 'Shh. He\'s dreaming. About sausages. Definitely not about Pip.' : 'Me? Over to him? I\'m exactly sausage-sized!'); },
      },
      async mitSonst(g) {
        if (hundSchlaeft(g)) return g.sag('wichtler', 'Better not. He\'s sleeping so nicely.');
        await g.sag('hund', 'Grrr.');
      },
    },
    {
      id: 'spieluhr', name: 'Music box', rechteck: [84, 98, 22, 20], geh: [92, 152], blick: 'rechts',
      async ansehen(g) {
        if (hundSchlaeft(g) && g.zustand.timer.spieluhr) return g.sag('wichtler', 'It\'s playing. Softly. The dog is snoring in time with the music.');
        await g.sag('wichtler', 'A music box. Just like ours, only not broken. It isn\'t playing.');
      },
      async benutzen(g) {
        if (g.zustand.timer.spieluhr) return g.sag('wichtler', 'It\'s still playing.');
        const n = g.zaehle('spieluhr_benutzen');
        if (n === 1) return g.sag('wichtler', 'Somehow we have to get it running.');
        if (n === 2) return g.sag('wichtler', 'I lifted the lid. I tapped it. It doesn\'t want to play by itself.');
        await g.sag('wichtler', ZUFALL(['Still silent. It must be missing something.', 'Music boxes don\'t start just because you stare at them. I\'ve tried.']));
      },
      mit: {
        async kurbel(g) { await aufziehen(g); },
        async gloeckchen(g) { klang.kling(); await g.sag('wichtler', 'Ding. Nice. But a bell is not a melody.'); },
        async gluekshammer(g) { await g.sag('wichtler', 'Music boxes don\'t like hammers. Neither do sleeping dogs.'); },
      },
    },
    {
      id: 'geschenk', name: 'Present', rechteck: [208, 130, 28, 18], geh: [222, 160], blick: 'rechts',
      wenn: (g) => !g.flag('geschenk_genommen') || g.flag('geschenk_liegt'),
      async ansehen(g) {
        if (g.flag('geschenk_liegt')) return g.sag('wichtler', 'A star projector for Nora. In the old paper. A little crumpled. Like me.');
        await g.sag('wichtler', 'The tag says "For Nora". "A doll." Santa lowered that one down on the string.');
      },
      async benutzen(g) {
        if (g.flag('geschenk_liegt')) return g.sag('wichtler', 'That stays there now. Until tomorrow morning.');
        g.setze('geschenk_genommen');
        g.gib('geschenk_puppe');
        g.loese('geschenk_finden');
        await puppeAnsehen(g);
        if (g.hat('t_wunsch')) await g.sag('fips', 'The Wish Book says what\'s right. The pages from the nest!');
      },
    },
    {
      id: 'baum', name: 'Christmas tree', rechteck: [204, 18, 44, 112], geh: [226, 160],
      ansehen: 'The Christmas tree. The lights are blinking. Red, yellow, blue, green. And back to the start.',
      mit: {
        async sternenprojektor(g) { await g.sag('wichtler', 'Unwrapped? That\'s not a present, that\'s a delivery.'); },
        async geschenk_richtig(g) {
          g.nimm('geschenk_richtig');
          g.setze('geschenk_liegt');
          klang.aufheben();
          await g.sag('wichtler', 'There. Under the tree. Tomorrow morning there will be stars on the ceiling.');
          if (g.fipsDabei()) await g.sag('fips', 'Now let\'s get out of here. Before the dog dreams about sausages and wakes up.');
        },
        async geschenk_puppe(g) { await g.sag('wichtler', g.hat('t_wunsch') ? 'Back? Nora doesn\'t want a doll anymore.' : 'But I only just picked it up.'); },
      },
    },
    {
      id: 'vorhang', name: 'Curtain', rechteck: [246, 26, 22, 112], geh: [257, 156], blick: 'links',
      ansehen: 'A heavy red curtain next to the balcony door. An elf fits behind it. And a Pip.',
      async benutzen(g) {
        if (g.flag('kind_ruft')) return verstecken(g);
        await g.sag('wichtler', g.geloest('verstecken') ? 'This is where I hid. Now I don\'t have to anymore.' : 'A good place to hide. In case somebody comes.');
      },
    },
    {
      id: 'balkontuer', name: 'Balcony door', rechteck: [268, 34, 40, 92], geh: [288, 158], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('balkon_offen')
          ? 'The balcony door is open. Outside is the night. And somewhere up there is Polka.'
          : 'The balcony door. Covered in frost flowers. Outside there\'s a small balcony.');
      },
      async benutzen(g) {
        if (!g.flag('balkon_offen')) {
          await g.sag('wichtler', 'It\'s frozen shut. No amount of rattling helps.');
          return;
        }
        if (!g.flag('geschenk_liegt')) return g.sag('wichtler', 'The present first. Otherwise it was all for nothing.');
        await balkonEnde(g);
      },
      mit: {
        async waermflasche(g) {
          if (g.flag('balkon_offen')) return g.sag('wichtler', 'It\'s already open.');
          g.setze('balkon_offen');
          g.zustand.timer.balkon = g.zustand.spielzeit + BALKON_SEKUNDEN;
          g.loese('balkontuer');
          await g.sag('erzaehler', 'The hot water bottle against the glass. The ice is cracking.');
          await g.sag('wichtler', 'Open! But it won\'t stay that way for long. It\'s colder outside than in Mister Frost\'s shadow.');
        },
        async laterne_an(g) { await g.sag('wichtler', 'The lantern is too small for that much ice.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'The candy cane would break before the ice does.'); },
        async gluekshammer(g) { await g.sag('wichtler', 'The hammer against the glass? Then the whole house would wake up. And the dog for sure.'); },
      },
    },
    {
      id: 'kuechentuer', name: 'Kitchen', rechteck: [112, 48, 32, 78], geh: [128, 150], ausgang: 'kueche', eingang: 'wohnzimmer',
      async darf(g) {
        if (!hundSchlaeft(g)) { await knurren(g); return false; }
        if (!g.geloest('verstecken')) { await kindRuft(g); return false; }
        return true;
      },
    },
    {
      id: 'kamin', name: 'Chimney', rechteck: [8, 48, 54, 78], geh: [40, 152], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('feuer') ? 'There\'s a real fire burning in the fireplace now. We can\'t get back up that way.' : 'The fireplace. That\'s where we slid down. There are still some embers in it.');
      },
      async benutzen(g) {
        if (g.flag('feuer')) {
          await g.sag('fips', 'Hot! Somebody lit the fire!');
          await g.sag('wichtler', 'We can\'t get back up that way. There has to be another way out.');
          return;
        }
        await g.sag('wichtler', 'Back up already? The present first. That\'s why we\'re here.');
      },
    },
    {
      id: 'treppe', name: 'Stairs', rechteck: [148, 20, 54, 106],
      ansehen: 'The stairs going up. At the top, a door is open a crack. That must be where Nora is sleeping.',
      async benutzen(g) { await g.sag('wichtler', 'Upstairs? Whoever is upstairs should be asleep. And not see us.'); },
    },
  ],
};

function zurueckInKamin(g) {
  g.laufMarke++;
  g.wichtler.ziel = null;
  const [x, y] = wohnzimmer.eingaenge.kamin;
  g.wichtler.x = x; g.wichtler.y = y; g.wichtler.richtung = 'rechts';
  g.fips.x = x - 16; g.fips.y = y + 2; g.fips.ziel = null;
}

async function knurren(g) {
  zurueckInKamin(g);
  klang.wuff();
  await g.sag('hund', 'Grrr. Woof!');
  await g.sag('wichtler', 'Nope. No, no.');
  if (!g.flag('hund_geknurrt') && g.fipsDabei()) {
    g.setze('hund_geknurrt');
    await g.sag('fips', 'He won\'t let us past. Not while he\'s awake.');
  }
}

async function aufziehen(g) {
  if (g.zustand.timer.spieluhr) return g.sag('wichtler', 'It\'s still playing.');
  g.nimm('kurbel');
  g.zustand.timer.spieluhr = g.zustand.spielzeit + SPIELUHR_SEKUNDEN;
  g.zustand.timer.melodie = 0;
  g.loese('hund');
  klang.spieluhr();
  await g.sag('erzaehler', 'Soft music. The dog lays his head on his paws and falls asleep.');
  if (g.fipsDabei()) await g.sag('fips', 'He\'s snoring. Dogs that snore don\'t bite. I think.');
  if (!g.flag('spieluhr_erklaert')) {
    g.setze('spieluhr_erklaert');
    g.hinweis('The music box plays for about a minute. Then the dog wakes up again.', 6);
  }
}

async function hundWacht(g) {
  delete g.zustand.timer.spieluhr;
  g.setze('kind_ruft', false);
  delete g.zustand.timer.kind;
  g.gib('kurbel', true); // sofort zurück ins Inventar, damit sie beim Neuladen nicht verloren ist
  if (g.zustand.ort === 'kueche') await g.geheZu('wohnzimmer', 'kamin');
  klang.wuff();
  if (g.zustand.ort === 'wohnzimmer') {
    await g.sag('hund', 'Hmm? Grrr?');
    zurueckInKamin(g);
    await g.sag('wichtler', 'The music stopped! Quick, back to the fireplace!');
  }
  await g.sag('wichtler', 'I took the crank back. It belongs to us. We\'re only lending it.');
}

async function kindRuft(g) {
  g.laufMarke++;
  g.wichtler.ziel = null;
  if (g.flag('kind_ruft')) return g.sag('fips', 'Hide! Quick!');
  g.setze('kind_ruft');
  g.zustand.timer.kind = g.zustand.spielzeit + KIND_SEKUNDEN;
  await g.sag('erzaehler', 'A door creaks upstairs.');
  await g.sag('kind', 'Mom? Is somebody there?');
  await g.sag('fips', 'Hide! Hide!');
}

async function kindLaeuft(weg) {
  for (let i = 1; i < weg.length; i++) await gleite((p) => { kind = p; }, weg[i - 1], weg[i], weg[i][2] || 900);
}

async function kindErwischt(g) {
  delete g.zustand.timer.kind;
  g.setze('kind_ruft', false);
  await g.sag('erzaehler', 'Footsteps on the stairs!');
  zurueckInKamin(g);
  await g.sag('fips', 'Back to the fireplace, quick!');
  // Im dunklen Kamin sieht das Kind die beiden nicht, und wir auch nicht.
  imKamin = true;
  try {
    kind = [188, 40];
    await kindLaeuft([[188, 40], [158, 128], [176, 150, 600]]);
    await g.sagAlle([
      ['kind', 'Mom? Buster, was that you?'],
      ['kind', 'But I heard little bells.'],
    ]);
    await kindLaeuft([[176, 150], [158, 128, 600], [188, 40]]);
  } finally {
    kind = null;
    imKamin = false;
  }
  await g.sag('wichtler', g.zaehle('kind_erwischt') === 1 ? 'Phew. That was close. Next time I\'ll hide properly.' : 'Soot in my hat again. There must be a better hiding place than this.');
}

async function verstecken(g) {
  delete g.zustand.timer.kind;
  g.setze('versteckt');
  // Hinter den Vorhang: Unten schauen nur die Füße heraus.
  g.wichtler.ziel = null;
  [g.wichtler.x, g.wichtler.y] = VERSTECK;
  g.wichtler.richtung = 'links';
  g.fips.ziel = null;
  [g.fips.x, g.fips.y] = VERSTECK_FIPS;
  await g.sag('wichtler', 'Shh. Be very quiet.');
  kind = [188, 40];
  await kindLaeuft([[188, 40], [158, 128], [180, 150, 700]]);
  await g.sag('kind', 'Mom? Buster, was that you?');
  await g.sag('hund', 'Mmm.');
  await kindLaeuft([[180, 150], [100, 150, 1300]]);
  await g.sag('kind', 'The fire is almost out. I\'m cold.');
  await g.sag('erzaehler', 'She puts a log on the embers. It crackles, then it catches fire.');
  g.setze('feuer');
  await g.sag('kind', 'But I heard little bells.');
  await kindLaeuft([[100, 150], [158, 128, 1300], [188, 40]]);
  kind = null;
  g.setze('versteckt', false);
  g.setze('kind_ruft', false);
  g.loese('verstecken');
  g.wichtler.x = 257; g.wichtler.y = 156;
  g.fips.x = 241; g.fips.y = 158; g.fips.ziel = null;
  await g.sag('wichtler', 'Phew.');
  if (g.fipsDabei()) await g.sag('fips', 'The dog is sleeping by the fire now. As warm as it is there, he won\'t wake up anytime soon.');
  if (g.zustand.timer.spieluhr) {
    delete g.zustand.timer.spieluhr;
    g.gib('kurbel', true);
    await g.sag('wichtler', 'I took the crank back. It belongs to us. We\'re only lending it.');
  }
}

async function buchLesen(g) {
  if (g.flag('buch_gelesen')) return g.sag('wichtler', 'Here, on the pages from the owl\'s nest: "Doll", crossed out, and underneath, in scribbly handwriting, "Star projector".');
  if (!g.flag('geschenk_genommen')) {
    return g.sag('wichtler', 'The Wish Book. Complete, from Aaron to Zoe, a little nibbled. But who lives in this house? It must say somewhere.');
  }
  if (!g.hat('t_wunsch')) {
    g.setze('buch_halb');
    await g.sag('wichtler', 'N. Nora. Here, on the pages from the owl\'s nest. "Doll", crossed out. And underneath, something scribbly.');
    await g.sag('wichtler', 'A box with star something? Much too scribbly. If only I knew what she wished for.');
    return;
  }
  g.setze('buch_gelesen');
  await g.sagAlle([
    ['wichtler', 'Here, on the pages from the owl\'s nest: "Doll", crossed out, and underneath, in scribbly handwriting, "Star projector".'],
    ['wichtler', 'A box with real stars inside! These pages weren\'t there when the presents were packed!'],
  ]);
  if (g.fipsDabei()) await g.sag('fips', 'I bet there\'s one in the sack. Everything is always in the sack.');
}

async function sackSuchen(g) {
  if (g.hat('sternenprojektor') || g.flag('projektor_gefunden')) return g.sag('fips', 'That\'s all we need. Otherwise Santa will notice that something is missing.');
  if (!g.flag('buch_gelesen')) {
    return g.sag('wichtler', 'A whole sack full of presents. Without knowing what I\'m looking for, I\'ll be digging until Easter.');
  }
  await g.sag('fips', 'Let me try. I can fit through there.');
  await g.warte(0.8);
  await g.sag('fips', 'A rocking horse, a spinning top, socks. Of course, socks.');
  await g.sag('fips', 'Here\'s one! It puts stars on the ceiling when you switch it on.');
  g.setze('projektor_gefunden');
  g.gib('sternenprojektor');
}

async function umpacken(g) {
  g.nimm('geschenk_puppe');
  g.nimm('sternenprojektor');
  g.gib('geschenk_richtig');
  g.loese('umpacken');
  await g.sagAlle([
    ['wichtler', 'Very carefully peel off the old paper. Don\'t tear it. There.'],
    ['wichtler', 'And wrap it up again. Almost like new. Just a little crumpled. Like me.'],
    ['fips', 'And the doll goes in the sack. Maybe somebody will wish for it next year.'],
  ]);
}

// ---------- Küche ----------

const kueche = {
  name: 'Kitchen',
  hintergrund: ORTE3.kueche.hintergrund,
  laufen: [12, 142, 312, 174],
  eingaenge: { wohnzimmer: [24, 158, 'rechts'], start: [60, 158, 'rechts'] },
  hinten(x) { ORTE3.kueche.kekse(x); },
  vorn(x, g) {
    // Wichtler trägt die Laterne: Das Licht kommt aus ihrer Hand, nicht aus dem Nichts.
    const a = g.wichtler;
    const lx = a.richtung === 'links' ? a.x - 5 : a.x + 5;
    ORTE3.kueche.dunkel(x, [[lx, a.y - 8, 36, 28], [116, 46, 30, 22], [146, 150, 30, 8]], 0.8);
    laterneInHand(x, g);
  },
  async betreten(g) {
    if (g.flag('kueche_gesehen')) return;
    g.setze('kueche_gesehen');
    await g.sag('fips', 'Dark. Good thing we have a light.');
  },
  flaechen: [
    {
      id: 'zettel', name: 'Note on the fridge', rechteck: [252, 48, 22, 24], geh: [262, 158], blick: 'rechts',
      async ansehen(g) {
        if (g.hat('t_wunsch')) return brief(g);
        await g.sag('wichtler', g.zaehle('zettel_dunkel') === 1 ? 'A note held by a magnet. A child\'s handwriting. Down here my lantern only lights up my boots.' : 'Up there, the note. Down here, me. And the light is with me, not with the note.');
      },
      async benutzen(g) { await this.ansehen(g); },
      mit: { async laterne_an(g) { await zettelLesen(g); } },
    },
    {
      id: 'kuehlschrank', name: 'Fridge', rechteck: [244, 28, 46, 98], geh: [262, 158], blick: 'rechts',
      ansehen: 'A fridge. It hums like Anvil when he\'s hammering. Only quieter.',
      async benutzen(g) { await g.sag('wichtler', g.zaehle('kuehlschrank') === 1 ? 'I\'m not opening that. Other people\'s fridges are private.' : 'Still private. Even if it hums so invitingly.'); },
      mit: { async laterne_an(g) { await zettelLesen(g); } },
    },
    {
      id: 'kekse', name: 'Milk and cookies', rechteck: [152, 88, 40, 18], geh: [170, 158],
      ansehen: 'A plate of cookies and a glass of milk. For Santa. Like every year.',
      async benutzen(g) {
        if (g.zaehle('kekse') > 1) return g.sag('wichtler', ZUFALL(['No, Pip. Not even half of one.', 'I counted them. Stampwell would be proud. And so would Santa, if they\'re all still there.']));
        await g.sagAlle([
          ['fips', 'Nobody would miss just one.'],
          ['wichtler', 'Those are for Santa, Pip.'],
          ['fips', 'He doesn\'t fit down the chimney anyway.'],
        ]);
      },
    },
    { id: 'herd', name: 'Stove', rechteck: [40, 68, 46, 58], ansehen: 'A stove. Cold. Somebody baked cookies here today. It still smells like cinnamon. Like at Sugarplum\'s.' },
    { id: 'fenster', name: 'Window', rechteck: [92, 22, 48, 42], ansehen: 'The moon outside. And on the roof across the street, the snow is sparkling.' },
    { id: 'tuer', name: 'Living room', rechteck: [0, 40, 26, 86], geh: [14, 158], ausgang: 'wohnzimmer', eingang: 'kueche' },
  ],
};

async function zettelLesen(g) {
  if (g.hat('t_wunsch')) return brief(g);
  await brief(g);
  await g.sag('wichtler', 'A box with stars?');
  g.gib('t_wunsch');
  g.loese('wunschzettel');
  if (g.fipsDabei()) await g.sag('fips', 'No more dolls? But there\'s a doll under the tree!');
}

// Nora's Wunschzettel, vorgelesen
function brief(g) {
  return g.sagAlle([
    ['wichtler', '"Dear Santa, I don\'t want a doll anymore."'],
    ['wichtler', '"I want a box with real stars inside. Love, Nora."'],
  ]);
}

// ---------- Balkon (Schluss) ----------

const balkon = {
  name: 'Balcony',
  hintergrund: ORTE3.balkon.hintergrund,
  laufen: [0, 0, 1, 1],
  eingaenge: { start: [96, 140, 'rechts'] },
  ohneFips: () => imSchlitten,
  fipsRuf: () => (balkonSchlitten ? [balkonSchlitten[0] + 10, balkonSchlitten[1] - 6] : null),
  hinten(x, g, t) {
    ORTE3.flug.nordlicht(x, t, 10, 0.8);
    if (!balkonSchlitten) return;
    const [sx, sy] = balkonSchlitten;
    x.drawImage(ORTE3.polka(true, false, true), Math.round(sx - 44), Math.round(sy + 2));
    x.drawImage(ORTE3.schlitten(imSchlitten ? 'beide' : 'wm', true), Math.round(sx), Math.round(sy));
  },
  flaechen: [],
};

async function balkonEnde(g) {
  delete g.zustand.timer.balkon;
  imSchlitten = false;
  balkonSchlitten = null;
  await g.sag('wichtler', 'Let\'s get out of here. Over the balcony.');
  await g.geheZu('balkon', 'start');
  if (g.wichtler.x < 0) { g.wichtler.x = 96; g.wichtler.y = 140; }
  balkonSchlitten = [330, -40];
  klang.kling();
  await g.sag('erzaehler', 'Elfie climbs onto the railing. A little bell rings from above.');
  await gleite((p) => { balkonSchlitten = p; }, [330, -40], [176, 76], 2200);
  await g.sag('erzaehler', 'Polka lowers the sleigh, and Santa pulls Elfie and Pip aboard.');
  imSchlitten = true;
  g.wichtler.x = -60;
  await g.sagAlle([
    ['weihnachtsmann', 'Where were you? And why does it smell like smoke?'],
    ['wichtler', 'I swapped a present. And I brought your sack.'],
    ['weihnachtsmann', 'My sack! I would have flown off without it. Again.'],
    ['weihnachtsmann', 'You were right. A doll.'],
    ['weihnachtsmann', 'I would have mixed that up. I really would have mixed that up.'],
    ['fips', 'And we didn\'t touch the cookies. Well, hardly.'],
    ['weihnachtsmann', 'Ho ho! Then onward, you two. Just a few million more chimneys before morning.'],
  ]);
  g.loese('balkon');
  klang.geschafft();
  const min = Math.round(g.zustand.spielzeit / 60);
  const anzahl = Object.keys(g.zustand.geloest).length;
  g.ende({
    zeilen: [
      `Time played: ${min} minutes`,
      `Puzzles solved: ${anzahl} of ${RAETSEL_ANZAHL}`,
      '',
      'Nora gets her star projector.',
      'But fog is rolling in over the sea.',
    ],
  });
}

// ---------- Hinweise ----------

const TIPPS = [
  ['balkon', (g) => g.flag('geschenk_liegt') && g.flag('balkon_offen'), ['Let\'s get out of here! Over the balcony.', 'The balcony door is open. Just go through.']],
  ['balkontuer', (g) => g.flag('geschenk_liegt'), ['The fireplace is too hot.', 'The balcony door is frozen shut. What do we have that\'s warm?']],
  ['hinlegen', (g) => g.hat('geschenk_richtig'), ['Now it just has to go in its place.', 'Under the tree with it!']],
  ['umpacken', (g) => g.hat('sternenprojektor') && g.hat('geschenk_puppe'), ['Unwrapped, it\'s not a present. It\'s a delivery.', 'The paper from the doll! Peel it off carefully and wrap the star projector in it.']],
  ['sack', (g) => g.flag('buch_gelesen') && !g.flag('projektor_gefunden'), ['A star projector. Where do we get one of those?', 'From Santa\'s sack! We brought it down with us. Hand it to me, I\'ll climb in.']],
  ['wunschzettel', (g) => g.geloest('verstecken') && !g.hat('t_wunsch'), ['Children hang their wish lists on the fridge.', 'In the kitchen, through the door by the dog. Too dark? We have a light.']],
  ['geschenk_finden', (g) => g.geloest('verstecken') && !g.flag('geschenk_genommen'), ['There\'s something under the tree.', 'Take a look at the present. Who is it for? What\'s inside?']],
  ['buch', (g) => g.flag('geschenk_genommen') && !g.flag('buch_gelesen'), ['The present under the tree doesn\'t match the note.', 'The Wish Book says what\'s right. The pages from the nest. Have a look.']],
  ['verstecken', (g) => g.flag('kind_ruft'), ['Somebody\'s coming!', 'Behind the curtain, and stay quiet. Wait.']],
  ['leise', (g) => g.zustand.ort === 'wohnzimmer' && hundSchlaeft(g) && !g.geloest('verstecken'), ['He\'s snoring. Now sneak past quietly.', 'Quick, while the music box is playing. Into the room!']],
  ['hund', (g) => g.geloest('ablenken') && !g.geloest('verstecken'), ['The dog isn\'t asleep. Not yet. Some music would help.', 'The music box next to the fireplace isn\'t broken. It\'s only missing something that we have. Our crank!']],
  ['ablenken', (g) => g.geloest('polka') && !g.geloest('ablenken'), ['Santa won\'t let us go down.', 'He only turns around for one thing: Polka. Ring her bell next to her, as if she were calling.']],
  ['polka', (g) => g.geloest('stall_rein') && g.hat('lockglocke'), ['Polka sniffs the moss and listens for the bell.', 'Now take it to Polka!']],
  ['polka0', (g) => g.geloest('stall_rein') && g.hat('gloeckchen') && g.hat('moos'), ['Polka sniffs the moss and listens for the bell.', 'Both together. Wrap the moss around the bell.']],
  ['glocke', (g) => g.flag('knorz_schneidet') && !g.geloest('glocke'), ['Stampwell is counting slices now. Not strokes.', 'Quick, take the bell off the pendulum while he\'s busy with the bread.']],
  ['brot', (g) => g.hat('brot') && !g.flag('knorz_schneidet'), ['Did you hear Stampwell\'s stomach? It growls every quarter of an hour.', 'Give Stampwell the bread. A hungry Head Elf is a distracted Head Elf.']],
  ['stall_rein', (g) => !g.geloest('stall_rein'), ['The door is stuck. There\'s a window up top.', (g) => { g.setze('fips_fenster'); return 'I can climb through there. But not without a light. Give me the lantern, then I\'ll find the bolt on the inside.'; }]],
  ['glocke0', (g) => !g.geloest('glocke'), ['Polka\'s bell hangs on the pendulum. But Stampwell never takes his eyes off his clock.', 'We need something that keeps Stampwell busy. Something he wants more than order.']],
  ['kompass', (g) => !g.geloest('kompass'), ['Polka wants moss from the north side. How do we know where north is?', 'Anvil always wanted to know too, while hammering. Take a look at the lucky hammer by the rocks.']],
  ['moos', (g) => !g.geloest('moos'), ['Polka wants moss, but not just any moss.', 'The north side. The compass showed us: the rock on the far right, in the shadow.']],
  ['polka1', (g) => !g.geloest('polka'), ['Polka sniffs the moss and listens for the bell.', 'Both together. Wrap the moss around the bell.']],
];

const tipp = tippGeber(TIPPS);

// ---------- Kombinationen und Standardantworten ----------

const kombinieren = {
  async 'moos+gloeckchen'(g) {
    g.nimm('moos');
    g.tausche('gloeckchen', 'lockglocke');
    await g.sag('wichtler', 'Wrap the moss around the bell. There. Now it sounds like a bell and smells like the north.');
  },
  async 'geschenk_puppe+sternenprojektor'(g) { await umpacken(g); },
  async 'wunschbuch+geschenk_puppe'(g) { await buchLesen(g); },
  async 'wunschbuch+t_wunsch'(g) { await buchLesen(g); },
  async 'laterne_an+wunschbuch'(g) { await buchLesen(g); },
  async 'gluekshammer+gloeckchen'(g) { await g.sag('wichtler', 'The bell and the hammer? Then it wouldn\'t go ding, it would go clonk. Polka shies away from clonks.'); },
  async 'wunschbuch+sternenprojektor'(g) { await g.sag('wichtler', 'That\'s exactly what the book says. Now it just needs to look pretty.'); },
  async 'geschenksack+geschenk_puppe'(g) {
    await g.sag('wichtler', g.hat('t_wunsch') ? 'Not yet. If the doll goes back in, Nora gets nothing at all.' : 'Put it back? Santa lowered it down on a string. He wants it under the tree.');
  },
  async 'geschenksack+fips'(g) { await sackSuchen(g); },
  async 'brot+fips'(g) { await mitFigur(g, 'fips', 'brot'); },
  async 'geschenksack+sternenprojektor'(g) { await g.sag('wichtler', 'It only just came out of there. It\'s not going back in.'); },
  async 'geschenksack+laterne_an'(g) { await g.sag('wichtler', 'I see presents. Hundreds of them. Without knowing which one, I\'ll never find anything in there.'); },
  async 'geschenksack+wunschbuch'(g) { await g.sag('wichtler', 'Those two belong together. Santa never carries one without the other.'); },
  async 'geschenksack+gluekshammer'(g) { await g.sag('wichtler', 'Hammering on a sack full of presents. That\'s how you get broken presents.'); },
  async 'brot+zuckerstange'(g) { await g.sag('wichtler', 'Bread with candy cane. Sugarplum would faint.'); },
  async 'brot+waermflasche'(g) { await g.sag('wichtler', 'Warm bread smells even better. But nobody here is hungry enough. Yet.'); },
  async 'brot+gluekshammer'(g) { await g.sag('wichtler', 'Bread doesn\'t need hammering. Bread needs a knife. And someone who is hungry.'); },
};

async function mitFigur(g, figurId, item) {
  if (item === 'geschenksack') {
    if (figurId === 'fips') return sackSuchen(g);
    return g.sag('wichtler', 'I reached in up to my shoulder. Socks. More socks. A sack this deep needs someone smaller than me.');
  }
  if (item === 'brot') {
    if (figurId === 'fips') return g.sag('fips', ZUFALL(['Not hungry. Well. A little. No. It\'s not for me.', 'I carried it out of the dark. That\'s enough bread for me today.']));
    return g.sag('wichtler', 'It smells wonderful. But it\'s far too big for one small elf.');
  }
  if (item === 'gloeckchen') {
    if (g.zustand.ort === 'dach' && !g.geloest('ablenken')) return klingelnVorAugen(g);
    if (g.zustand.ort === 'stall' && g.geloest('stall_rein') && !g.geloest('polka')) return polkaGlocke(g);
    return bimmeln(g);
  }
  if (item === 'lockglocke') {
    klang.kling();
    return g.sag('wichtler', 'Ding. And it smells nice. That\'s for Polka.');
  }
  if (item === 'laterne_an' && figurId === 'fips') {
    if (g.zustand.ort === 'stall' && !g.geloest('stall_rein')) return stallRein(g);
    return mutigMitLaterne(g);
  }
  return mitFigurAllgemein(g, figurId, item);
}

// Das Glöckchen, wenn Polka es gerade nicht hören soll.
export function bimmeln(g) {
  klang.kling();
  return g.sag('wichtler', 'Ding. Polka\'s little bell. It sounds like adventure.');
}

// ---------- Takt und Uhr ----------

function busy(g) { return g.beschaeftigt || g.blase || g.auswahl; }
let zaehlTakt = 0;

function takt(g, dt) {
  const z = g.zustand;
  const ort = z.ort;
  // Zeitfenster laufen nicht weiter, solange geredet wird.
  for (const k of ['spieluhr', 'kind', 'balkon']) if (z.timer[k] && busy(g)) z.timer[k] += dt;

  if (z.timer.spieluhr) {
    if (ort === 'wohnzimmer' && !busy(g)) {
      z.timer.melodie = (z.timer.melodie || 0) - dt;
      if (z.timer.melodie <= 0) { z.timer.melodie = 2.8; klang.spieluhr(); }
    }
    if (z.timer.spieluhr <= z.spielzeit && !g.flag('feuer') && !g.beschaeftigt && !g.blase && !g.auswahl) g.aktion(() => hundWacht(g));
  }
  if (z.timer.kind && z.timer.kind <= z.spielzeit && !busy(g)) g.aktion(() => kindErwischt(g));
  if (z.timer.balkon && z.timer.balkon <= z.spielzeit && !busy(g)) {
    delete z.timer.balkon;
    g.setze('balkon_offen', false);
    if (ort === 'wohnzimmer') g.hinweis('Crack. The balcony door has frozen shut again.', 4);
  }
  if (ort === 'wohnzimmer' && !g.beschaeftigt) {
    if (!hundSchlaeft(g) && g.wichtler.x > HUND_GRENZE) g.aktion(() => knurren(g));
    else if (hundSchlaeft(g) && !g.geloest('verstecken') && !g.flag('kind_ruft') && g.wichtler.x > KIND_GRENZE) g.aktion(() => kindRuft(g));
  }
  if (z.timer.wache && z.timer.wache <= z.spielzeit) {
    delete z.timer.wache;
    if (ort === 'werkstatt' && !g.geloest('glocke') && !g.flag('knorz_schneidet')) g.hinweis('Stampwell turns back to the clock and keeps counting.', 4);
  }
  // Das Labyrinth wurde mit Esc geschlossen: Fips klettert wieder heraus.
  if (lab && g.overlay !== lab && !lab.fertig && !lab.abgebrochen) {
    lab.abgebrochen = true;
    g.aktion(() => labAbbruch(g));
  }
  // Knorz zählt laut beim Schneiden. Man hört es in der Werkstatt.
  if (ort === 'werkstatt' && g.flag('knorz_schneidet') && g.frei()) {
    zaehlTakt += dt;
    if (zaehlTakt > 6) { zaehlTakt = 0; g.hinweis(`Stampwell: ${knorzZaehlt(g)}`, 2.5); }
  }
  // Nach dem Laden mitten in einer Szene geht es von selbst weiter.
  if (ort === 'stall' && g.geloest('polka') && !g.beschaeftigt) g.aktion(() => abflug(g));
  if (ort === 'dach' && g.geloest('ablenken') && !g.beschaeftigt) g.aktion(() => g.geheZu('wohnzimmer', 'kamin'));
  if (ort === 'flug' && !g.beschaeftigt) g.aktion(() => g.geheZu('dach', 'start'));
  if (ort === 'balkon' && !g.beschaeftigt && !g.flag('kapitel_fertig')) g.aktion(() => balkonEnde(g));
}

const NORDPOL = ['stall', 'felsen', 'werkstatt'];

function uhrKlang(g) {
  if (NORDPOL.includes(g.zustand.ort)) klang.uhrschlag(!g.geloest('glocke'));
}

function uhrschlag(g) {
  const ort = g.zustand.ort;
  if (!NORDPOL.includes(ort) || g.blase || g.auswahl) return;
  const ohne = g.geloest('glocke');
  if (ohne && !g.flag('knorz_merkt')) {
    g.setze('knorz_merkt');
    if (ort === 'werkstatt' && !g.beschaeftigt) {
      g.aktion(() => g.sagAlle([
        ['knorz', 'Bong. Bong. Wait. Why does my clock go bong and not bong, ding?'],
        ['knorz', 'Elfie!'],
        ['wichtler', 'I\'m already gone!'],
      ]));
    } else g.hinweis('From the workshop you can hear: bong, bong, Elfie!', 4);
    return;
  }
  if (ort === 'werkstatt') {
    if (ohne) g.hinweis('Bong, bong.', 3);
    else if (g.flag('knorz_schneidet')) g.hinweis('Bong, bong, ding. Stampwell doesn\'t even look up from his bread.', 3);
    else g.hinweis('Bong, bong, ding. Stampwell nods to the clock. His stomach growls along.', 3);
  } else g.hinweis(ohne ? 'From the workshop: bong, bong.' : 'From the workshop: bong, bong, ding.', 3);
}

async function intro(g) {
  g.setze('intro_gesehen');
  g.schau('links');
  await g.sagAlle([
    ['weihnachtsmann', 'Polka! Polka!'],
    ['weihnachtsmann', 'Since this morning. She won\'t come out. She won\'t eat.'],
    ['weihnachtsmann', 'The stable is dark, the lanterns have gone out, and the door has been stuck since the frost.'],
    ['wichtler', 'So what does Polka like?'],
    ['weihnachtsmann', 'Moss. But only from the north side. And bells. She follows any bell.'],
    ['weihnachtsmann', 'She used to have one on her harness, but Stampwell confiscated it for the workshop clock. Order.'],
    ['weihnachtsmann', 'You keep the Wish Book, Elfie. It\'s safer with you than with me.'],
  ]);
  g.hinweis('Chapter three: Polka and the Night. On the left is the workshop, on the right are the rocks. Stuck? Click on Pip.', 8);
}

// Spielstand aus einer halben Szene (Neuladen, ältere Version) wieder ganz machen.
async function fortsetzen(g) {
  const z = g.zustand;
  // Glöckchen: genommen, aber Polka noch im Stall, und weder Glöckchen noch Lockglocke dabei
  if (g.geloest('glocke') && !g.geloest('polka') && !g.hat('gloeckchen') && !g.hat('lockglocke')) {
    g.gib(g.geloest('moos') && !g.hat('moos') ? 'lockglocke' : 'gloeckchen', true);
  }
  if (g.geloest('polka') && !g.hat('gloeckchen') && !g.hat('lockglocke')) g.gib('gloeckchen', true);
  // Kurbel: weg, aber die Spieluhr läuft nicht
  if (!g.hat('kurbel') && !z.timer.spieluhr) g.gib('kurbel', true);
  // Verstecken: halb gesehen
  if (!g.geloest('verstecken')) {
    g.setze('versteckt', false);
    if (g.flag('kind_ruft') && !z.timer.kind) z.timer.kind = z.spielzeit + KIND_SEKUNDEN;
  }
  if (z.timer.spieluhr && !g.geloest('hund')) g.loese('hund');
  // Brot: aus dem Stall geholt, aber weder dabei noch bei Knorz
  if (g.geloest('stall_rein') && !g.geloest('glocke') && !g.hat('brot') && !g.flag('knorz_schneidet')) g.gib('brot', true);
  if (g.flag('knorz_schneidet') && typeof z.timer.brotStart !== 'number') z.timer.brotStart = z.spielzeit;
  // Der Geschenksack kommt mit in den Kamin
  if (g.geloest('ablenken') && !g.hat('geschenksack')) g.gib('geschenksack', true);
  g.speichern();
}

export const kapitel3 = {
  nummer: 3,
  titel: 'Polka and the Night',
  uhrStart: 18, // Abend: Der erste Schlag ist sechs Uhr, danach jede Viertelstunde einer
  start: {
    ort: 'stall', x: 110, y: 164,
    inventar: ['fips', 'laterne_an', 'gluekshammer', 'waermflasche', 'wunschbuch', 'kurbel', 'zuckerstange'],
    flags: { fips_dabei: true, fips_gefunden: true },
  },
  gegenstaende,
  sprecher,
  orte: { stall, werkstatt, felsen, flug, dach, wohnzimmer, kueche, balkon },
  kombinieren,
  passtNicht,
  nochmalAngesehen,
  mitFigur,
  tipp,
  takt,
  uhrKlang,
  uhrschlag,
  intro,
  fortsetzen,
};
