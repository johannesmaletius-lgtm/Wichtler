// Kapitel 3: Polka und die Nacht. Rätselkette siehe design/kapitel-3.json, Dialoge design/dialoge-kapitel-3.md.
import { R, P } from '../engine/pixel.js';
import { LAGE, ORTE, zeichneFigur } from '../art/orte.js';
import { LAGE3, ORTE3 } from '../art/orte3.js';
import { pixelTextMitte } from '../art/schrift.js';
import { klang } from '../engine/klang.js';
import { OPT } from '../engine/spiel.js';
import { ZUFALL } from './kapitel1.js';
import { gegenstaende as gegenstaende2, sprecher as sprecher2 } from './kapitel2.js';

const L = LAGE3;
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const SCHNELL = () => OPT.schnell;
const SPIELUHR_SEKUNDEN = 60;
const KIND_SEKUNDEN = 10;
const BALKON_SEKUNDEN = 45;
const RAETSEL_ANZAHL = 13;
const TIPP_PAUSE = 20;                       // Sekunden Spielzeit zwischen erster und zweiter Hinweisstufe
const WACHE = () => OPT.uhr / 3;             // so lange passt Knorz nach einem Griff zur Uhr auf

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
  gloeckchen: { name: 'Polka\'s little bell', symbol: 'gloeckchen', ansehen: 'Polka\'s little bell. It used to be on her harness, then on Knorz\'s clock. Now it\'s on the move again.' },
  moos: { name: 'North moss', symbol: 'moos', ansehen: 'Moss from the north side. It smells like snow and a little bit like a cellar.' },
  lockglocke: { name: 'Bell with moss', symbol: 'lockglocke', ansehen: 'Polka\'s little bell, wrapped in north moss. It sounds a little duller. And it smells like the north.' },
  geschenk_puppe: { name: 'Present for Nora', symbol: 'geschenk_puppe', ansehen: (g) => puppeAnsehen(g) },
  sternenprojektor: { name: 'Star projector', symbol: 'sternenprojektor', ansehen: 'A star projector. When you switch it on, it puts stars on the ceiling. A box with real stars inside. Almost.' },
  geschenk_richtig: { name: 'New present for Nora', symbol: 'geschenk_richtig', ansehen: 'The star projector in the old paper. A little crumpled. But it\'s a present, not a delivery.' },
  t_wunsch: { name: 'Topic: Nora\'s wish list', symbol: 't_wunsch', thema: true, ansehen: '"I don\'t want a doll anymore. I want a box with real stars inside." Nora.' },
};

async function hammerAnsehen(g) {
  g.setze('kompass_bekannt');
  if (g.zustand.ort === 'felsen') return kompass(g);
  await g.sag('wichtler', 'Anvil\'s lucky hammer. There\'s a little compass in the handle. Anvil always wanted to know where north was, even while hammering.');
  if (!g.geloest('kompass') && g.fipsDabei()) await g.sag('fips', 'North! Polka wants moss from the north side. There\'s moss by the rocks.');
}

async function puppeAnsehen(g) {
  if (g.hat('t_wunsch')) return g.sag('wichtler', '"For Nora. A doll." But Nora doesn\'t want a doll anymore! This was packed using the old Wish Book.');
  await g.sag('wichtler', '"For Nora. A doll." Nicely wrapped. Red paper, golden ribbon.');
}

// ---------- Figuren und Lagen ----------

let polkaGang = null;   // Polka trabt aus dem Stall
let polkaKopfBis = 0;   // Polka hebt kurz den Kopf (Glöckchen)
let kletter = null;     // Fips klettert zum Heuboden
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
  knorz: { name: 'Knorz', farbe: '#ffd772', pos: (g) => (g.zustand.ort === 'werkstatt' ? [KNORZ[0], 104] : [160, 30]) },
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
  ohneFips: () => !!kletter,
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
        await g.sag('wichtler', 'She doesn\'t want to talk. She wants to be lured out.');
      },
      mit: {
        async moos(g) {
          await g.sag('erzaehler', 'Polka sniffs, takes one step closer, and stops.');
          await g.sag('wichtler', 'She wants the moss. But she doesn\'t dare come out. She needs something she can follow.');
        },
        async gloeckchen(g) { await polkaGlocke(g); },
        async lockglocke(g) { await polkaRaus(g); },
        async laterne_an(g) { await g.sag('wichtler', 'Polka blinks into the light. A little less afraid. But that\'s still not enough to bring her out.'); },
        async fips(g) {
          await g.sag('fips', 'Hello, Polka. I\'m Fips. I\'m scared of the dark too. It\'s brighter outside. A little.');
          await g.sag('polka', 'Hmph!');
        },
        async gluekshammer(g) { await g.sag('wichtler', 'Polka shies away from loud bangs. I\'d better leave the hammer where it is.'); },
      },
      async mitSonst(g) { await g.sag('polka', 'Hmph!'); },
    },
    {
      id: 'fenster', name: 'Hayloft window', rechteck: [228, 42, 22, 22], geh: [244, 158], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('stall_rein')
          ? 'The hayloft window. Fips climbed through there. With the lantern. I\'m proud of him.'
          : 'Up in the gable there\'s a small window to the hayloft. It\'s open. Too high for me, just right for someone small.');
      },
      async benutzen(g) { await g.sag('wichtler', 'Too high for me. And it\'s pitch dark back there in the hay.'); },
      mit: {
        async fips(g) {
          if (g.geloest('stall_rein')) return g.sag('fips', 'I\'ve already been in there. Once is enough.');
          g.setze('fips_fenster');
          await g.sagAlle([
            ['fips', 'I\'m supposed to go in there? Into the dark stable? Through the hayloft? Alone?'],
            ['fips', 'Without a light, that\'s not a stable. Without a light, that\'s a big mouth.'],
          ]);
        },
        async laterne_an(g) { await stallRein(g, 'fenster'); },
        async zuckerstange(g) { await g.sag('wichtler', 'I can\'t reach the bolt with that. It\'s on the inside, at the bottom of the door.'); },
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
        async zuckerstange(g) { await g.sag('wichtler', 'The gap is too narrow. The bolt is too far away.'); },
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
      ansehen: 'The stable lantern. It\'s gone out. That\'s why it\'s so dark inside. And that\'s why Polka won\'t come out.',
      mit: { async laterne_an(g) { await g.sag('wichtler', 'That one hangs outside. Polka is inside. The light has to go in.'); } },
    },
    {
      id: 'weihnachtsmann', name: 'Santa', rechteck: [38, 112, 28, 48], geh: [84, 166], blick: 'links',
      ansehen: 'Santa. He doesn\'t have a cold anymore. But he\'s very worried. And he\'s buttoned his coat the wrong way.',
      async benutzen(g) { await wmStall(g); },
      mit: {
        async gloeckchen(g) { await g.sag('weihnachtsmann', 'Polka\'s little bell! How did you get that away from Knorz? No, don\'t tell me. I don\'t want to know.'); },
        async moos(g) { await g.sag('weihnachtsmann', 'North moss. The best kind. Polka goes crazy for it.'); },
        async lockglocke(g) { await g.sag('weihnachtsmann', 'The bell and the moss together! With that, you can get any reindeer out of any stable.'); },
        async wunschbuch(g) { await g.sag('weihnachtsmann', 'You keep it. It\'s safer with you than with me. I even forget where I put my glasses.'); },
        async gluekshammer(g) { await g.sag('weihnachtsmann', 'Anvil\'s lucky hammer. He gave it to you? Then he thinks a lot of you.'); },
        async waermflasche(g) { await g.sag('weihnachtsmann', 'Keep it. You\'ll need it tonight.'); },
        async fips(g) { await g.sagAlle([['fips', 'Santa, do reindeer bite?'], ['weihnachtsmann', 'Only moss. And sometimes my beard.']]); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', 'Will that help with a stubborn reindeer? No? Then keep it.'); },
    },
    {
      id: 'schlitten', name: 'Sleigh', rechteck: [72, 124, 84, 38], geh: [116, 168],
      ansehen: 'The sleigh. With Anvil\'s new runner. It shines so brightly that the snow next to it looks gray.',
      async benutzen(g) { await g.sag('wichtler', 'Without Polka, it won\'t fly anywhere. Not even in circles.'); },
    },
    { id: 'tuerWerkstatt', name: 'Workshop', rechteck: [8, 64, 30, 62], geh: [24, 156], ausgang: 'werkstatt', eingang: 'stall' },
    { id: 'weg', name: 'Rocks', rechteck: [296, 88, 24, 72], geh: [306, 160], ausgang: 'felsen', eingang: 'stall' },
  ],
};

async function wmStall(g) {
  await g.sag('weihnachtsmann', ZUFALL(['Polka! Polka! Nothing.', 'Wichtler! Good thing you\'re here.']));
  for (;;) {
    const opt = [['mag', 'What does Polka like?']];
    opt.push(['raus', 'Why won\'t she come out?']);
    opt.push(['norden', 'Which way is north around here?']);
    opt.push(['tschuess', 'I\'ll take care of it.']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'mag') {
      await g.sagAlle([
        ['weihnachtsmann', 'Moss. But only from the north side. And bells. She follows any bell.'],
        ['weihnachtsmann', 'She used to have one on her harness, but Knorz confiscated it for the workshop clock. Order.'],
      ]);
    } else if (k === 'raus') {
      await g.sag('weihnachtsmann', 'The stable is dark, the lanterns have gone out, and the door has been stuck since the frost. I don\'t fit through the hayloft window anymore. Not for a few hundred gingerbreads now.');
    } else if (k === 'norden') {
      g.setze('kompass_bekannt');
      await g.sag('weihnachtsmann', 'At the North Pole? Almost everything is south, Wichtler. Almost. Anvil knows about that sort of thing. He even has a compass in his hammer.');
    }
  }
}

async function stallRein(g, ueber) {
  if (g.geloest('stall_rein')) return g.sag('wichtler', 'The door is already open.');
  if (g.zustand.ort !== 'stall') return g.sag('fips', 'With the lantern, I\'m brave enough to go almost anywhere. Just tell me where.');
  // Erst die Einsicht: Durchs Fenster kommt nur Fips, und Fips hat Angst im Dunkeln.
  if (!g.flag('fips_fenster')) {
    if (ueber === 'tuer') return g.sag('wichtler', 'Light won\'t help against a bolt. It\'s on the inside. Somebody would have to get in who fits through everything.');
    if (ueber === 'fenster') return g.sag('wichtler', 'I can shine the light up there. But I can\'t climb up there. That window would be just right for someone small.');
    return g.sag('fips', 'With the lantern, I\'m brave enough to go almost anywhere. Just tell me where.');
  }
  await g.sagAlle([
    ['fips', 'I\'m supposed to go in there? Into the dark stable? Through the hayloft? Alone?'],
    ['wichtler', 'With the lantern.'],
    ['fips', 'With the lantern, it\'s just a stable. Without it, it\'s a big mouth.'],
  ]);
  const start = [g.fips.x, g.fips.y];
  kletter = { x: start[0], y: start[1] };
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, start, [244, 128], 900);
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, [244, 128], [239, 62], 1100);
  kletter.weg = true;
  await g.warte(0.6);
  klang.aufheben();
  g.loese('stall_rein');
  await g.sag('erzaehler', 'Clack.');
  kletter.weg = false;
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, [240, 128], [g.wichtler.x - 16, g.wichtler.y + 2], 900);
  kletter = null;
  await g.sagAlle([
    ['fips', 'The bolt is open! And she\'s standing in there. Huge. With antlers. She looked at me.'],
    ['weihnachtsmann', 'Polka! The door is open, girl! Nothing. She wants to be lured out.'],
  ]);
}

async function polkaGlocke(g) {
  klang.kling();
  polkaKopfBis = g.zustand.spielzeit + 4;
  await g.sag('erzaehler', 'Polka lifts her head, looks around, and stays in the stable.');
  await g.sag('wichtler', 'She can hear it. But on an empty stomach, she won\'t follow any bell.');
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
  await g.sag('erzaehler', 'Ding. Polka lifts her head, sniffs, and trots outside. She eats as she walks.');
  await gleite((p) => { polkaGang = p; }, [ax, ay], [bx, by], 1800);
  polkaGang = null;
  await g.sagAlle([
    ['weihnachtsmann', 'Polka, girl. There you are.'],
    ['weihnachtsmann', 'Wichtler. Get in. You\'re coming with me.'],
    ['wichtler', 'Me?'],
    ['weihnachtsmann', 'Anyone who can get a reindeer out of a stable can get presents down a chimney.'],
    ['fips', 'Fly? In the dark? With the lantern.'],
  ]);
  await g.geheZu('flug', 'start');
}

// Nach dem Neuladen: Polka ist schon draußen, aber der Schlitten noch am Boden.
async function abflug(g) {
  await g.sag('weihnachtsmann', 'Wichtler! Get in, we\'re flying.');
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

function pendelSteht(g) { return g.zustand.letzterSchlag > 0 && g.seitSchlag() < 3.3; }

// Zählt der Moment des Klicks: Wer beim Schlag klickt und erst danach ankommt, ist nicht zu spät.
function pendelStandBeimKlick(g) {
  if (pendelSteht(g)) return true;
  const z = g.zustand, k = g.klickZeit;
  return z.letzterSchlag > 0 && typeof k === 'number' && k >= z.letzterSchlag && k - z.letzterSchlag < 3.3;
}

function wacheAktiv(g) { return (g.zustand.timer.wache || 0) > g.zustand.spielzeit; }

const werkstatt = {
  name: 'Workshop',
  hintergrund: ORTE.werkstatt.hintergrund,
  laufen: [12, 140, 314, 174],
  eingaenge: { stall: [20, 158, 'rechts'], start: [60, 158, 'rechts'] },
  hinten(x, g, t) {
    ORTE.werkstatt.hinten(x, g, t);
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
    // Passt Knorz auf, schaut er nicht zur Uhr, sondern zu uns.
    return [{ y: KNORZ[1], mal: () => zeichneFigur(g.welt.x, 'knorz', wacheAktiv(g) ? 'vorn' : 'rechts', 0, KNORZ[0], KNORZ[1]) }];
  },
  flaechen: [
    {
      id: 'gloeckchen', name: 'Bell on the pendulum', rechteck: [144, 74, 32, 26], geh: [160, 150], blick: 'rechts',
      wenn: (g) => !g.geloest('glocke'),
      ansehen: 'Polka\'s little bell. It hangs at the bottom of the pendulum and goes "ding" very softly with every swing.',
      async benutzen(g) { await glockeNehmen(g); },
      mit: {
        async zuckerstange(g) { await glockeNehmen(g); },
        async fips(g) { await g.sag('fips', 'Over there? To the pendulum? It swings like a giant arm. No thank you.'); },
      },
    },
    {
      id: 'uhr', name: 'Big workshop clock', rechteck: [142, 4, 36, 106], geh: [160, 150],
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('glocke')
          ? 'The big workshop clock. No bell anymore. Now it only goes "bong".'
          : 'The big workshop clock. The pendulum swings back and forth, and Polka\'s little bell hangs at the bottom of it.');
        if (!g.geloest('glocke')) {
          if (g.uhrPhase() > 0.7) await g.sag('wichtler', 'The hand is almost at the top. It\'s about to strike again.');
          else await g.sag('wichtler', 'When the clock strikes, the pendulum stops for a moment, as if it had to think.');
        }
      },
      async benutzen(g) { await glockeNehmen(g); },
    },
    {
      id: 'knorz', name: 'Head Elf Knorz', rechteck: [102, 112, 20, 38], geh: [140, 154], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', wacheAktiv(g)
          ? 'Knorz isn\'t counting. Knorz is watching. Me. Very closely.'
          : 'Knorz. He\'s standing next to the clock, counting the strokes. It\'s closing time tonight, but Knorz never has closing time.');
      },
      async benutzen(g) { await knorzGespraech(g); },
      mit: {
        async gloeckchen(g) { await g.sag('wichtler', 'I\'d better not show him that.'); },
        async t_maus(g) { await g.sag('knorz', 'We do not talk about that. Ever again.'); },
        async fips(g) { await g.sagAlle([['fips', 'Good evening, Mister Head Elf!'], ['knorz', 'Good evening. Wipe your feet. Both of them.']]); },
        async wunschbuch(g) { await g.sag('knorz', 'The Wish Book! Returned properly? I see owl feathers. That is not proper.'); },
      },
      async mitSonst(g) { await g.sag('knorz', 'I accept nothing without a form. And with a form, not until tomorrow.'); },
    },
    { id: 'werkbank', name: 'Workbench', rechteck: [16, 90, 84, 32], ansehen: 'The workbench. Tidied up. Chisel and Rasp have already gone home. It\'s Christmas Eve.' },
    { id: 'regal', name: 'Toy shelf', rechteck: [190, 18, 84, 62], ansehen: 'The shelf is empty. All the toys are in the sack. Almost all. There\'s still a ball with no air in it.' },
    { id: 'falltuer', name: 'Trapdoor', rechteck: [204, 146, 44, 18], ansehen: 'The trapdoor to the storage cellar. I was down there this morning. It feels like last year.' },
    {
      id: 'tuerRechts', name: 'Bakery', rechteck: [292, 40, 28, 74], geh: [300, 158],
      ansehen: 'The door to the bakery. It still smells like cinnamon.',
      async benutzen(g) { await g.sag('wichtler', 'Closed. Marzipa is done for the day. On Christmas Eve she only bakes for herself, she says. And for Knorz. But she doesn\'t say that.'); },
    },
    { id: 'tuerLinks', name: 'Stable', rechteck: [0, 40, 26, 74], geh: [14, 158], ausgang: 'stall', eingang: 'werkstatt' },
  ],
};

async function glockeNehmen(g) {
  if (g.geloest('glocke')) return g.sag('wichtler', 'I already have the bell.');
  const z = g.zustand;
  // Nach einem Fehlgriff passt Knorz auf. Wer trotzdem wieder hingreift, wird wieder gesehen.
  // So hilft Dauerklicken nicht: Man muss warten, bis er wegschaut, und dann den Schlag abpassen.
  if (wacheAktiv(g)) {
    z.timer.wache = z.spielzeit + WACHE();
    klang.nein();
    await g.sag('knorz', ZUFALL(['I see you, Wichtler.', 'Hands. Off. The. Clock.', 'I am counting. Your fingers too.']));
    if (!g.flag('wache_erklaert')) {
      g.setze('wache_erklaert');
      await g.sag('wichtler', 'As long as he\'s looking over here, it won\'t work. I\'ll wait until he looks back at the clock.');
    }
    return;
  }
  if (!pendelStandBeimKlick(g)) {
    klang.nein();
    g.setze('pendel_versucht');
    z.timer.wache = z.spielzeit + WACHE();
    await g.sag('wichtler', 'Whoa! The pendulum nearly knocked my hat off.');
    if (!g.flag('knorz_glocke')) {
      g.setze('knorz_glocke');
      await g.sag('knorz', 'Hands off the clock! The bell belongs to the clock. The clock belongs to Order. And Order belongs to me.');
    } else await g.sag('knorz', 'Again! From now on, I\'m keeping an eye on you.');
    return;
  }
  await g.sag('erzaehler', 'For a moment, the pendulum stands still.');
  klang.kling();
  g.gib('gloeckchen');
  g.loese('glocke');
  await g.sag('wichtler', 'Now! Ding.');
  if (g.fipsDabei()) await g.sag('fips', 'Knorz didn\'t notice a thing. Not yet.');
}

async function knorzGespraech(g) {
  await g.sag('knorz', ZUFALL(['Wichtler. At this hour?', 'What is it? I am counting.']));
  for (;;) {
    const opt = [];
    if (!g.geloest('glocke')) opt.push(['glocke', 'Can I have the bell? It\'s for Polka.']);
    opt.push(['zaehlen', 'What are you counting?']);
    opt.push(['polka', 'Polka won\'t come out of the stable.']);
    opt.push(['tschuess', 'Have a nice evening!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'glocke') await g.sag('knorz', 'The bell belongs to the clock. The clock belongs to Order. And Order belongs to me.');
    else if (k === 'zaehlen') await g.sag('knorz', 'The strokes. Every quarter of an hour: bong, bong, ding. If one is missing, I notice. I notice everything.');
    else if (k === 'polka') await g.sag('knorz', 'Reindeer. No order in their antlers. Tell Santa to fill out a form.');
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
    { id: 'felsB', name: 'Big rock', rechteck: [104, 66, 104, 34], ansehen: 'A big rock with a snow hat. It looks like Knorz from behind.', mit: { async gluekshammer(g) { await hammerAufFels(g); } } },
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
  await g.sag('wichtler', 'A compass in the handle. Anvil always wanted to know where north was, even while hammering.');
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
        async wunschbuch(g) { await g.sag('weihnachtsmann', 'Later, Wichtler. First I have to get down there.'); },
        async fips(g) { await g.sagAlle([['fips', 'Can I go down? I\'m small!'], ['weihnachtsmann', 'An elf alone in a chimney? Not even a small one.']]); },
        async waermflasche(g) { await g.sag('weihnachtsmann', 'I\'m already warm. From getting stuck.'); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', 'Not now, Wichtler. I\'m taking a running start.'); },
    },
    {
      id: 'kamin', name: 'Chimney', rechteck: [146, 52, 36, 72], geh: [150, 158], blick: 'rechts',
      ansehen: 'The chimney. For Santa, it\'s tight. For me, it\'s a slide.',
      async benutzen(g) {
        if (g.geloest('ablenken')) return g.geheZu('wohnzimmer', 'kamin');
        await g.sag('weihnachtsmann', 'Stop, stop! An elf alone in a chimney? Never. That\'s my job.');
      },
      mit: {
        async gloeckchen(g) { await klingelnVorAugen(g); },
        async fips(g) { await g.sag('weihnachtsmann', 'Not Fips either! Nobody goes down there except me.'); },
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
      async benutzen(g) { await g.sag('weihnachtsmann', 'The sack stays with me. It goes down with me. In a moment. With a running start.'); },
    },
    { id: 'mond', name: 'Moon', rechteck: [34, 16, 22, 22], ansehen: 'The moon. It\'s watching. It watches every year and never says anything.' },
    { id: 'stadt', name: 'Rooftops', rechteck: [0, 70, 140, 46], ansehen: 'So many rooftops. So many chimneys. And in every house, someone is sleeping who is waiting for us.' },
  ],
};

async function wmDach(g) {
  await g.sag('weihnachtsmann', ZUFALL(['In a moment, Wichtler. I\'m taking a running start.', 'I\'ll fit. I always fit.']));
  for (;;) {
    const opt = [['runter', 'Can I go down?'], ['passen', 'You don\'t fit.'], ['kind', 'Who lives here?'], ['tschuess', 'Good luck with the running start.']];
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'runter') await g.sag('weihnachtsmann', 'An elf alone in a chimney? Never. I won\'t let you out of my sight for a second. Unless Polka calls, of course.');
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
  await g.sag('weihnachtsmann', 'Oh, it\'s you, Wichtler. I\'ve got my eye on you.');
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
  await g.sagAlle([
    ['wichtler', 'Now, Fips! And I\'ll take the sack with me.'],
    ['fips', 'Sliding! I love slides. Not so much in the dark.'],
  ]);
  await g.geheZu('wohnzimmer', 'kamin');
}

// ---------- Wohnzimmer ----------

const HUND_GRENZE = 104;
const KIND_GRENZE = 112;

const wohnzimmer = {
  name: 'Living room',
  hintergrund: ORTE3.wohnzimmer.hintergrund,
  laufen: [12, 142, 310, 174],
  eingaenge: { kamin: [44, 152, 'rechts'], kueche: [128, 152, 'rechts'], start: [44, 152, 'rechts'] },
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
    W3.sack(x, ...L.wohnzimmer.sack);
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
    const [kx, ky, kw, kh] = L.wohnzimmer.kamin;
    const [bx, by, bw, bh] = L.wohnzimmer.baum;
    const lichter = [
      [g.wichtler.x, g.wichtler.y - 14, 30, 22],
      [bx + bw / 2, by + bh / 2 + 10, 44, 70],
      [kx + kw / 2, ky + kh, g.flag('feuer') ? 70 : 34, g.flag('feuer') ? 44 : 20],
      [288, 80, 26, 50],
    ];
    ORTE3.kueche.dunkel(x, lichter, 0.42);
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
    g.hinweis('The dog won\'t let you away from the fireplace. Stuck? Click on Fips.', 7);
  },
  flaechen: [
    {
      id: 'hund', name: 'Dog', rechteck: [106, 140, 46, 22], geh: [96, 158], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', hundSchlaeft(g)
          ? 'He\'s snoring. Dogs that snore don\'t bite. Fips says so.'
          : 'A big dog. He\'s lying right in front of the fireplace and won\'t take his eyes off me. His collar says "Buster".');
      },
      async benutzen(g) {
        if (hundSchlaeft(g)) return g.sag('wichtler', 'I\'m definitely not waking him up.');
        klang.wuff();
        await g.sag('hund', 'Grrr. Woof!');
      },
      mit: {
        async kurbel(g) { await g.sag('wichtler', 'The crank isn\'t for the dog. It\'s for something that makes music.'); },
        async gloeckchen(g) { klang.kling(); await g.sag('hund', hundSchlaeft(g) ? 'He\'s snoring. One ear is twitching.' : 'Grrr? Woof!'); },
        async fips(g) { await g.sag('fips', hundSchlaeft(g) ? 'Shh. He\'s dreaming. About sausages. Definitely not about Fips.' : 'Me? Over to him? I\'m exactly sausage-sized!'); },
        async wunschbuch(g) { await g.sag('wichtler', 'Dogs aren\'t in the Wish Book. I think. Although: "Buster: a bone".'); },
      },
      async mitSonst(g) { await g.sag(hundSchlaeft(g) ? 'wichtler' : 'hund', hundSchlaeft(g) ? 'Better not. He\'s sleeping so nicely.' : 'Grrr.'); },
    },
    {
      id: 'spieluhr', name: 'Music box', rechteck: [84, 98, 22, 20], geh: [92, 152], blick: 'rechts',
      async ansehen(g) {
        if (hundSchlaeft(g) && g.zustand.timer.spieluhr) return g.sag('wichtler', 'It\'s playing. Softly. The dog is snoring in time with the music.');
        await g.sag('wichtler', 'A music box. Just like ours, only not broken. The crank is missing.');
      },
      async benutzen(g) { await g.sag('wichtler', g.zustand.timer.spieluhr ? 'It\'s still playing.' : 'Without a crank, it won\'t play. There\'s a little hole in the side.'); },
      mit: { async kurbel(g) { await aufziehen(g); } },
    },
    {
      id: 'sack', name: 'Sack of presents', rechteck: [62, 133, 24, 18], geh: [60, 160], blick: 'rechts',
      ansehen: 'Santa\'s sack. I brought it down with me. It\'s bigger on the inside than on the outside.',
      async benutzen(g) { await sackSuchen(g); },
      mit: {
        async fips(g) { await sackSuchen(g); },
        async geschenk_puppe(g) { await g.sag('wichtler', 'The doll only goes in the sack once I have its paper. And something new to wrap.'); },
        async laterne_an(g) { await g.sag('wichtler', 'I see presents. Hundreds of them. Without knowing which one, I\'ll never find anything in there.'); },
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
        async laterne_an(g) { await g.sag('wichtler', 'The tree is already glowing on its own.'); },
      },
    },
    {
      id: 'vorhang', name: 'Curtain', rechteck: [246, 26, 22, 112], geh: [257, 156], blick: 'links',
      ansehen: 'A heavy red curtain next to the balcony door. An elf fits behind it. And a Fips.',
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
          await g.sag('erzaehler', 'Smoke. Warmth.');
          await g.sag('fips', 'Hot! Somebody lit the fire!');
          await g.sag('wichtler', 'We can\'t get back up that way. There has to be another way out.');
          return;
        }
        await g.sag('wichtler', 'Back up already? The present first. That\'s why we\'re here.');
      },
      mit: { async waermflasche(g) { await g.sag('wichtler', 'It\'s warm enough in here already.'); } },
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
  kind = [188, 40];
  await kindLaeuft([[188, 40], [158, 128], [176, 150, 600]]);
  await g.sagAlle([
    ['kind', 'Buster? Was that you?'],
    ['kind', 'But I heard little bells.'],
  ]);
  await kindLaeuft([[176, 150], [158, 128, 600], [188, 40]]);
  kind = null;
  await g.sag('wichtler', 'Phew. That was close. Next time I\'ll hide properly.');
}

async function verstecken(g) {
  delete g.zustand.timer.kind;
  g.setze('versteckt');
  g.wichtler.richtung = 'links';
  g.fips.x = g.wichtler.x - 6; g.fips.y = g.wichtler.y + 1;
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
  await g.sag('wichtler', 'Phew.');
  if (g.fipsDabei()) await g.sag('fips', 'The dog is sleeping by the fire now. As warm as it is there, he won\'t wake up anytime soon.');
  if (g.zustand.timer.spieluhr) {
    delete g.zustand.timer.spieluhr;
    g.gib('kurbel', true);
    await g.sag('wichtler', 'I\'m still taking the crank back, though. It belongs to us. We\'re only lending it.');
  }
}

async function buchLesen(g) {
  if (g.flag('buch_gelesen')) return g.sag('wichtler', 'Nora: "Doll", crossed out, and underneath, in scribbly handwriting, "Star projector". It\'s right there. In black and white.');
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
  await g.sag('fips', 'Let me! I fit in there.');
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
    ORTE3.kueche.dunkel(x, [[g.wichtler.x + 4, g.wichtler.y - 14, 34, 26], [116, 46, 30, 22], [146, 150, 30, 8]], 0.8);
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
        if (g.hat('t_wunsch')) return g.sag('wichtler', 'Nora\'s wish list. No more dolls. A box with real stars.');
        await g.sag('wichtler', 'A note. Too dark to read.');
      },
      async benutzen(g) {
        if (g.hat('t_wunsch')) return g.sag('wichtler', 'That stays hanging here. It belongs to Nora.');
        await g.sag('wichtler', 'A note held by a magnet. A child\'s handwriting. But too dark to read.');
      },
      mit: { async laterne_an(g) { await zettelLesen(g); } },
    },
    {
      id: 'kuehlschrank', name: 'Fridge', rechteck: [244, 28, 46, 98], geh: [262, 158], blick: 'rechts',
      ansehen: 'A fridge. It hums like Anvil when he\'s hammering. Only quieter.',
      async benutzen(g) { await g.sag('wichtler', 'I\'m not opening that. Other people\'s fridges are private.'); },
      mit: { async laterne_an(g) { await zettelLesen(g); } },
    },
    {
      id: 'kekse', name: 'Milk and cookies', rechteck: [152, 88, 40, 18], geh: [170, 158],
      ansehen: 'A plate of cookies and a glass of milk. For Santa. Like every year.',
      async benutzen(g) {
        await g.sagAlle([
          ['fips', 'Nobody would miss just one.'],
          ['wichtler', 'Those are for Santa, Fips.'],
          ['fips', 'He doesn\'t fit down the chimney anyway.'],
        ]);
      },
    },
    { id: 'herd', name: 'Stove', rechteck: [40, 68, 46, 58], ansehen: 'A stove. Cold. Somebody baked cookies here today. It still smells like cinnamon. Like at Marzipa\'s.' },
    { id: 'fenster', name: 'Window', rechteck: [92, 22, 48, 42], ansehen: 'The moon outside. And on the roof across the street, the snow is sparkling.' },
    { id: 'tuer', name: 'Living room', rechteck: [0, 40, 26, 86], geh: [14, 158], ausgang: 'wohnzimmer', eingang: 'kueche' },
  ],
};

async function zettelLesen(g) {
  if (g.hat('t_wunsch')) return g.sag('wichtler', 'I already read it.');
  await g.sagAlle([
    ['wichtler', '"Dear Santa, I don\'t want a doll anymore."'],
    ['wichtler', '"I want a box with real stars inside. Love, Nora."'],
    ['wichtler', 'A box with stars?'],
  ]);
  g.gib('t_wunsch');
  g.loese('wunschzettel');
  if (g.fipsDabei()) await g.sag('fips', 'No more dolls? But there\'s a doll under the tree!');
}

// ---------- Balkon (Schluss) ----------

const balkon = {
  name: 'Balcony',
  hintergrund: ORTE3.balkon.hintergrund,
  laufen: [0, 0, 1, 1],
  eingaenge: { start: [96, 140, 'rechts'] },
  ohneFips: () => imSchlitten,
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
  await g.sag('erzaehler', 'Wichtler climbs onto the railing. A little bell rings from above.');
  await gleite((p) => { balkonSchlitten = p; }, [330, -40], [176, 76], 2200);
  await g.sag('erzaehler', 'Polka lowers the sleigh, and Santa pulls Wichtler and Fips aboard.');
  imSchlitten = true;
  g.wichtler.x = -60;
  await g.sagAlle([
    ['weihnachtsmann', 'Where were you? And why does it smell like smoke?'],
    ['wichtler', 'I exchanged a present.'],
    ['weihnachtsmann', 'You were right. A doll.'],
    ['weihnachtsmann', 'I would have mixed that up. I really would have mixed that up.'],
    ['fips', 'And we didn\'t touch the cookies. Almost not.'],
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
  ['sack', (g) => g.flag('buch_gelesen') && !g.flag('projektor_gefunden'), ['A star projector. Where do we get one of those?', 'From Santa\'s sack! It\'s next to the fireplace. I\'ll look inside.']],
  ['wunschzettel', (g) => g.geloest('verstecken') && !g.hat('t_wunsch'), ['Children hang their wish lists on the fridge.', 'In the kitchen, through the door by the dog. Too dark? We have a light.']],
  ['geschenk_finden', (g) => g.geloest('verstecken') && !g.flag('geschenk_genommen'), ['There\'s something under the tree.', 'Take a look at the present. Who is it for? What\'s inside?']],
  ['buch', (g) => g.flag('geschenk_genommen') && !g.flag('buch_gelesen'), ['The present under the tree doesn\'t match the note.', 'The Wish Book says what\'s right. The pages from the nest. Have a look.']],
  ['verstecken', (g) => g.flag('kind_ruft'), ['Somebody\'s coming!', 'Behind the curtain, and stay quiet. Wait.']],
  ['leise', (g) => g.zustand.ort === 'wohnzimmer' && hundSchlaeft(g) && !g.geloest('verstecken'), ['He\'s snoring. Now sneak past quietly.', 'Quick, while the music box is playing. Into the room!']],
  ['hund', (g) => g.geloest('ablenken') && !g.geloest('verstecken'), ['The dog isn\'t asleep. Not yet.', 'The music box next to the fireplace isn\'t broken. It\'s only missing something that we have.']],
  ['ablenken', (g) => g.geloest('polka') && !g.geloest('ablenken'), ['Santa won\'t let us go down.', 'He only turns around for one thing: Polka. Ring her bell next to her, as if she were calling.']],
  ['polka', (g) => g.geloest('stall_rein') && g.hat('lockglocke'), ['Polka sniffs the moss and listens for the bell.', 'Now take it to Polka!']],
  ['polka0', (g) => g.geloest('stall_rein') && g.hat('gloeckchen') && g.hat('moos'), ['Polka sniffs the moss and listens for the bell.', 'Both together. Wrap the moss around the bell.']],
  ['stall_rein', (g) => !g.geloest('stall_rein'), ['The door is stuck. There\'s a window up top.', (g) => { g.setze('fips_fenster'); return 'I can fit through there. But not without a light. Give me the lantern.'; }]],
  ['wache', (g) => !g.geloest('glocke') && wacheAktiv(g), ['Knorz is watching very closely right now.', 'First wait until Knorz looks back at the clock. Then wait for the next stroke.']],
  ['glocke', (g) => !g.geloest('glocke'), ['Polka\'s bell hangs on the pendulum of the workshop clock. The pendulum swings too fast. Almost all the time.', 'When the clock strikes, the pendulum stops for a moment. Grab it right then, not before!']],
  ['kompass', (g) => !g.geloest('kompass'), ['Polka wants moss from the north side. How do we know where north is?', 'Anvil always wanted to know too, while hammering. Take a look at the lucky hammer by the rocks.']],
  ['moos', (g) => !g.geloest('moos'), ['Polka wants moss, but not just any moss.', 'The north side. The compass showed us: the rock on the far right, in the shadow.']],
  ['polka1', (g) => !g.geloest('polka'), ['Polka sniffs the moss and listens for the bell.', 'Both together. Wrap the moss around the bell.']],
];

async function tipp(g, wer) {
  const fipsDa = g.fipsDabei();
  if (wer === 'fips' && !fipsDa) return;
  const sprecherId = fipsDa ? 'fips' : 'wichtler';
  const t = TIPPS.find(([, offen]) => offen(g));
  if (!t) return g.sag(sprecherId, 'I\'m stuck too. Let\'s look around everywhere again.');
  const [id, , texte] = t;
  const z = g.zustand;
  const st = z.tippStufe;
  if (!z.tippZeit) z.tippZeit = {};
  let stufe = Math.min(st[id] || 0, texte.length - 1);
  // Die nächste Stufe gibt es erst nach einer kurzen Denkpause, nicht schon beim zweiten schnellen Klick.
  const pause = stufe > 0 && (st[id] || 0) < texte.length && z.spielzeit - (z.tippZeit[id] || 0) < TIPP_PAUSE;
  if (pause) stufe -= 1;
  else { st[id] = (st[id] || 0) + 1; z.tippZeit[id] = z.spielzeit; }
  let text = texte[stufe];
  if (typeof text === 'function') text = text(g);
  if (pause) text += ' Think about it for a moment.';
  if (sprecherId === 'wichtler') text = 'Hmm. ' + text;
  await g.sag(sprecherId, text);
}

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
  async 'gluekshammer+moos'(g) { await g.sag('wichtler', 'The moss is already from the north side. The compass showed us.'); },
  async 'gluekshammer+gloeckchen'(g) { await g.sag('wichtler', 'The bell and the hammer? Then it wouldn\'t go ding, it would go clonk. Polka shies away from clonks.'); },
  async 'kurbel+gloeckchen'(g) { await g.sag('wichtler', 'A wind-up bell? Not even Chisel has one of those.'); },
  async 'waermflasche+moos'(g) { await g.sag('wichtler', 'Warm moss? Polka likes it cold. Like Mister Frost.'); },
  async 'wunschbuch+sternenprojektor'(g) { await g.sag('wichtler', 'That\'s exactly what the book says. Now it just needs to look pretty.'); },
};

async function passtNicht(g, item, flaeche) {
  const gg = gegenstaende[item];
  if (item === 'fips') {
    if (!g.fipsDabei()) return g.sag('wichtler', 'Fips is somewhere else right now.');
    return g.sag('fips', ZUFALL(['I can\'t help with that.', 'What would I do there? That\'s not small enough for me.', 'Let me take a look. Nope.']));
  }
  if (gg && gg.thema && flaeche) return g.sag('wichtler', `You can't talk to that.`);
  await g.sag('wichtler', ZUFALL(['Those don\'t go together.', 'Nope.', 'Not even Fips would try that.', 'I don\'t think that would do anything.', 'Hmm. No.']));
}

async function mitFigur(g, figurId, item) {
  if (item === 'gloeckchen') {
    if (g.zustand.ort === 'dach' && !g.geloest('ablenken')) return klingelnVorAugen(g);
    if (g.zustand.ort === 'stall' && g.geloest('stall_rein') && !g.geloest('polka')) return polkaGlocke(g);
    klang.kling();
    return g.sag('wichtler', 'Ding. Polka\'s little bell. It sounds like adventure.');
  }
  if (item === 'lockglocke') {
    klang.kling();
    return g.sag('wichtler', 'Ding. And it smells nice. That\'s for Polka.');
  }
  if (item === 'laterne_an' && figurId === 'fips') {
    if (g.zustand.ort === 'stall' && !g.geloest('stall_rein')) return stallRein(g);
    return g.sag('fips', 'With the lantern, I\'m brave enough to go almost anywhere. Just tell me where.');
  }
  if (item === 'waermflasche' && figurId === 'fips') return g.sag('fips', 'Oh, warm! Can I keep it? No? Oh, all right.');
  if (item === 'moos' && figurId === 'fips') return g.sag('fips', 'It smells like a cellar. I bet Polka will love it.');
  if (figurId === 'fips') return g.sag('fips', 'I don\'t need that. You keep it.');
  return g.sag('wichtler', 'That doesn\'t help me either.');
}

// ---------- Takt und Uhr ----------

function busy(g) { return g.beschaeftigt || g.blase || g.auswahl; }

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
    if (ort === 'werkstatt' && !g.geloest('glocke')) g.hinweis('Knorz turns back to the clock and keeps counting.', 4);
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
        ['knorz', 'Bong. Bong. Wait. Why does my clock go "bong" and not "bong, ding"?'],
        ['knorz', 'Wichtler!'],
        ['wichtler', 'I\'m already gone!'],
      ]));
    } else g.hinweis('From the workshop you can hear: bong, bong, Wichtler!', 4);
    return;
  }
  if (ort === 'werkstatt') g.hinweis(ohne ? 'Bong, bong.' : wacheAktiv(g) ? 'Bong, bong, ding. The pendulum stands still. But Knorz is looking this way.' : 'Bong, bong, ding. The pendulum stands still!', 3);
  else g.hinweis(ohne ? 'From the workshop: bong, bong.' : 'From the workshop: bong, bong, ding.', 3);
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
    ['weihnachtsmann', 'She used to have one on her harness, but Knorz confiscated it for the workshop clock. Order.'],
    ['weihnachtsmann', 'You keep the Wish Book, Wichtler. It\'s safer with you than with me.'],
  ]);
  g.hinweis('Chapter three: Polka and the Night. On the left is the workshop, on the right are the rocks. Stuck? Click on Fips.', 8);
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
  g.speichern();
}

export const kapitel3 = {
  nummer: 3,
  titel: 'Polka and the Night',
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
  mitFigur,
  tipp,
  takt,
  uhrKlang,
  uhrschlag,
  intro,
  fortsetzen,
};
