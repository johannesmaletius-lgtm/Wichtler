// Kapitel 4: Der Sternenweg. Rätselkette siehe design/kapitel-4.json, Dialoge design/dialoge-kapitel-4.md.
import { W, H, R, P, linie, kreis, ellipse } from '../engine/pixel.js';
import { OPT, warte as warteSpiel, jetztMs } from '../engine/spiel.js';
import { zeichneFigur } from '../art/orte.js';
import { ORTE2 } from '../art/orte2.js';
import {
  LAGE4, ORTE4, nebel, brummbartZeichnen, schneefall, sternbild, inselSymbol, nordpolSymbol, schlittenSymbol, STERNBILDER,
} from '../art/orte4.js';
import { klang } from '../engine/klang.js';
import { ZUFALL, tippGeber, passtNicht, nochmalGefragt, nochmalAngesehen, mitFigur as mitFigurAllgemein, plaudern, PLAUSCH_OPTION, mutigMitLaterne } from './gemeinsam.js';
import { kapitel2 } from './kapitel2.js';
import { heimflugOverlay } from '../minispiele/heimflug.js';
import { bimmeln } from './kapitel3.js';

const L = LAGE4;
const warte = (ms) => warteSpiel(OPT.schnell ? Math.min(ms, 20) : ms);

const KAKAO_SEKUNDEN = 30;
const LINSE_SEKUNDEN = 75;
const RAETSEL_ANZAHL = 13;

// ---------- Die Sternenkarte ----------
// Raster 5 × 5, x nach rechts, y nach unten. Start Eisinsel unten links, Ziel Nordpol oben rechts.
// SOMMER ist die Lage auf der Sternenscheibe im Wunschbuch, WINTER der echte Himmel heute Nacht
// (um 180° gedreht). Mit WINTER gibt es genau einen Weg, der alle drei Reimzeilen erfüllt; die Wege,
// die mit SOMMER passen, sind am echten Himmel falsch (geprüft mit tools/sternenkarte.py).
const START = [0, 4];
const ZIEL = [4, 0];
const SOMMER = { glocke: [2, 1], tanne: [1, 4], muetze: [3, 1], schlitten: [0, 3] };
const dreh = ([x, y]) => [4 - x, 4 - y];
const WINTER = Object.fromEntries(Object.entries(SOMMER).map(([k, v]) => [k, dreh(v)]));
const gleich = (a, b) => a[0] === b[0] && a[1] === b[1];

export function pruefeWeg(weg, lage) {
  const drin = (z) => weg.some((c) => gleich(c, z));
  if (drin(lage.muetze)) return 'muetze';
  if (drin(lage.glocke)) return 'glocke_durch';
  let links = false, rechts = false;
  for (let i = 1; i < weg.length; i++) {
    const [x, y] = weg[i];
    const nachRechts = weg[i][0] > weg[i - 1][0];
    const l = nachRechts ? [x, y - 1] : [x - 1, y];
    const r = nachRechts ? [x, y + 1] : [x + 1, y];
    if (gleich(l, lage.glocke)) links = true;
    if (gleich(r, lage.glocke)) rechts = true;
  }
  if (rechts) return 'glocke_rechts';
  if (!links) return 'glocke_fehlt';
  if (!drin(lage.tanne)) return 'tanne';
  return null;
}

const REIM = [
  'Keep the Bell upon your left,',
  'fly right above the Fir Tree\'s crest,',
  'never pass above the Hat,',
  'and the Sleigh will bring you back.',
];

// ---------- Gegenstände und Themen ----------

const gegenstaende = {
  ...kapitel2.gegenstaende,
  wunschbuch: { name: 'Wish Book', symbol: 'wunschbuch', ansehen: (g) => wunschbuchAnsehen(g) },
  gluekshammer: {
    name: 'Lucky hammer', symbol: 'gluekshammer',
    ansehen: 'Anvil\'s lucky hammer. The compass needle in the handle spins in circles tonight. Earlier, it pointed stubbornly at the sleigh. Strange.',
  },
  laterne_an: { name: 'Burning lantern', symbol: 'laterne_an', ansehen: 'The lantern with the fire from Anvil\'s forge. It\'s still burning. Forge fire is tough.' },
  gloeckchen: { name: 'Little bell', symbol: 'gloeckchen', ansehen: 'The little bell from the big clock. Polka can hear it through any storm.' },
  waermflasche_kalt: { name: 'Hot water bottle, ice cold', symbol: 'waermflasche_kalt', ansehen: 'Santa\'s hot water bottle. After the flight, it\'s as hard as a rock. There\'s ice rattling inside.' },
  waermflasche: { name: 'Refilled hot water bottle', symbol: 'waermflasche', ansehen: 'Freshly filled with hot water from Grumblebeard\'s kettle. The warmest thing on the whole island.' },
  kakao_heiss: { name: 'Hot cocoa', symbol: 'kakao_heiss', ansehen: 'Hot cocoa. It\'s steaming. For now.' },
  kakao_kalt: { name: 'Cold cocoa', symbol: 'kakao_kalt', ansehen: 'Cold cocoa. There\'s an ice floe floating on top.' },
  zuegel: { name: 'Reins', symbol: 'zuegel', ansehen: 'The sleigh\'s reins. For four hundred years, only Santa has held them. Now I do.' },
  hufeisen: { name: 'Horseshoe', symbol: 'hufeisen', ansehen: 'Polka\'s horseshoe. Four nail holes, all empty.' },
  eiszapfen: { name: 'Icicle', symbol: 'eiszapfen', ansehen: 'An icicle from the gutter. As clear as glass. But pointy.' },
  eislinse: { name: 'Ice lens', symbol: 'eislinse', ansehen: 'A lens made of ice. Round and clear. When I look through it, everything is big. Pip too.' },
  t_losung: { name: 'Topic: Old greeting', symbol: 't_losung', thema: true, ansehen: '"Those who give grow rich." That\'s written in tiny letters at the front of the Wish Book. Pip thinks it\'s an old greeting.' },
  t_reim: {
    name: 'Topic: Grumblebeard\'s rhyme', symbol: 't_reim', thema: true,
    ansehen: `Grumblebeard's rhyme: "${REIM.join(' ')}" And: the Sleigh constellation is always right next to the North Pole.`,
  },
  t_sternbilder: {
    name: 'Topic: Constellations', symbol: 't_sternbilder', thema: true,
    ansehen: 'Bell, Fir Tree, Hat, Sleigh. In the sky, the Bell is upside down. And the Sleigh is at the very top right, right next to the North Pole.',
  },
};

async function wunschbuchAnsehen(g) {
  if (!g.hat('t_losung')) {
    await g.sag('wichtler', 'There\'s something written on the inside cover, very small: "Those who give grow rich." That\'s not a wish at all.');
    if (g.fipsDabei()) await g.sag('fips', 'That sounds like a greeting. An old one.');
    g.gib('t_losung');
    g.loese('losung');
    await g.sag('wichtler', 'And there\'s a star map stuck in the back. With a disc on it that you can turn.');
  } else await g.sag('wichtler', 'The old greeting at the front, the star map at the back.');
  karteOeffnen(g, false);
}

// ---------- Sprecher ----------

function brummbartDraussen(g) { return g.flag('brummbart_draussen'); }

const sprecher = {
  ...kapitel2.sprecher,
  weihnachtsmann: {
    name: 'Santa', farbe: '#ff8a7e',
    pos(g) {
      const o = g.zustand.ort;
      if (o === 'nebel') return [128, 92];
      if (o === 'nordpol') return [252, 88];
      return [82, 88];
    },
  },
  brummbart: { name: 'Grumblebeard', farbe: '#d8c8ff', pos: (g) => (g.zustand.ort === 'eisinsel' ? [30, 116] : [78, 82]) },
  knorz: { ...kapitel2.sprecher.knorz, pos: () => [L.nordpol.knorz[0], 124] },
  marzipa: { ...kapitel2.sprecher.marzipa, pos: () => [L.nordpol.marzipa[0], 126] },
  amboss: { ...kapitel2.sprecher.amboss, pos: () => [L.nordpol.amboss[0], 122] },
  frost: { ...kapitel2.sprecher.frost, pos: () => [L.nordpol.frost[0] + 2, 100] },
};

// ---------- Zeichnen: Polka, Schlitten, Zügel ----------

function polkaArt(g) {
  if ((g.zustand.flags.polka_lauscht_bis || 0) > g.zustand.spielzeit) return 'lauscht';
  return g.geloest('beschlagen') ? 'steht' : 'hinkt';
}

function zuegelLinie(x, [ax, ay], [bx, by]) {
  const mx = (ax + bx) / 2, my = Math.max(ay, by) + 6;
  let alt = [ax, ay];
  for (let i = 1; i <= 12; i++) {
    const k = i / 12;
    const px = (1 - k) * (1 - k) * ax + 2 * (1 - k) * k * mx + k * k * bx;
    const py = (1 - k) * (1 - k) * ay + 2 * (1 - k) * k * my + k * k * by;
    linie(x, '#6a3416', alt[0], alt[1], px, py);
    alt = [px, py];
  }
}

function wmZustand(g) { return g.geloest('kakao') ? 'warm' : 'friert'; }

// ---------- Ort: Schlitten im Nebel ----------

const nebelOrt = {
  name: 'Sleigh in the fog',
  hintergrund: ORTE4.nebel.hintergrund,
  laufen: [164, 141, 204, 142],
  eingaenge: { start: [186, 141, 'links'] },
  hinten(x, g, t) {
    nebel(x, t, 10, 120, 1.3, 18);
    const [px, py] = L.nebel.polka;
    const wipp = Math.round(Math.sin(t * 3) * 2);
    x.drawImage(ORTE4.polka((g.zustand.flags.polka_lauscht_bis || 0) > g.zustand.spielzeit ? 'lauscht' : 'fliegt'), px, py + wipp);
    const [sx, sy] = L.nebel.schlitten;
    const zittern = Math.floor(t * 12) % 2;
    x.drawImage(ORTE4.schlitten('friert'), sx + zittern, sy);
    zuegelLinie(x, L.nebel.hand, [L.nebel.geschirr[0], L.nebel.geschirr[1] + wipp]);
  },
  vorn(x, g, t) {
    const [sx, sy] = L.nebel.schlitten;
    x.drawImage(ORTE4.schlittenWand(), sx, sy);
    nebel(x, t, 40, 180, 1, 26);
  },
  flaechen: [
    {
      id: 'polka', name: 'Polka', rechteck: [16, 94, 40, 36],
      ansehen: 'Polka, the lead reindeer. She\'s flying, but she can\'t see anything. She keeps turning her head back and forth.',
      async benutzen(g) { await polkaRufen(g); },
      mit: {
        async gloeckchen(g) { await landung(g); },
        async laterne_an(g) { await g.sag('wichtler', 'The fog swallows the light. All I can see is my own nose.'); },
        async fips(g) { await g.sag('fips', 'Climb out? Up here? Over to Polka? No thank you.'); },
      },
    },
    {
      id: 'weihnachtsmann', name: 'Santa', rechteck: [114, 96, 32, 36],
      ansehen: 'Santa. He\'s shivering so hard that the whole sleigh is shaking. His nose is blue.',
      async benutzen(g) {
        const n = g.zaehle('wm_nebel');
        if (n <= 2) return g.sag('weihnachtsmann', ZUFALL(['Hold on tight, Elfie. And don\'t ask where we are. I don\'t know.', 'Brr. Polka is flying in circles. I think it\'s circles.']));
        await g.sag('weihnachtsmann', ZUFALL(['Still fog, Elfie. Asking me again won\'t clear it.', 'I\'d love to help. But all I can do right now is shiver.', 'Polka is the one who has to find the way. Not me.']));
      },
      mit: {
        async gloeckchen(g) { await g.sag('weihnachtsmann', 'Don\'t ring it for me, Elfie. I\'m not a reindeer.'); },
        async waermflasche_kalt(g) { await g.sag('weihnachtsmann', 'My hot water bottle? It\'s colder than I am.'); },
        async laterne_an(g) { await g.sag('wichtler', 'The fog swallows the light. All I can see is my own nose.'); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', ZUFALL(['Not now, Elfie.', 'Keep that, Elfie. My hands are busy shivering.', 'That won\'t get us out of this fog.'])); },
    },
    {
      id: 'zuegel', name: 'Reins', rechteck: [56, 112, 50, 16],
      ansehen: 'The reins. Santa is holding them with both hands. His fingers are completely stiff.',
      async benutzen(g) { await g.sag('weihnachtsmann', 'The reins stay with me. Four hundred years, Elfie.'); },
    },
    {
      id: 'sack', name: 'Sack of presents', rechteck: [192, 112, 28, 22],
      ansehen: 'The sack of presents. Empty. All the presents have been delivered. There\'s just one gingerbread crumb left inside.',
      async benutzen(g) {
        const n = g.zaehle('sack_nebel');
        await g.sag('wichtler', n === 1 ? 'Empty. Until next year.' : n === 2 ? 'Still empty. I checked the corners.' : 'The crumb is still in there. I\'m leaving it for Pip.');
      },
    },
    {
      id: 'himmel', name: 'Fog', rechteck: [0, 0, 320, 92],
      ansehen: 'Fog. Fog above, fog below, and up ahead, Polka in the fog.',
      mit: {
        async gloeckchen(g) { await g.sag('wichtler', 'Ringing it into thin air won\'t help. Polka has to hear it. Up close.'); },
        async laterne_an(g) { await g.sag('wichtler', 'The fog swallows the light. All I can see is my own nose.'); },
      },
    },
  ],
};

// Polka im Nebel anrufen: Sie hört Elfie nicht. Wer es öfter versucht, wird kreativer.
async function polkaRufen(g) {
  const n = g.zaehle('polka_rufen');
  if (n === 1) return g.sag('wichtler', 'Polka! Over here! She can\'t hear me. I\'m too quiet. And too small.');
  if (n === 2) return g.sag('wichtler', 'Polka! Polka! Nothing. The fog swallows my voice.');
  if (n === 3 && g.fipsDabei()) return g.sagAlle([['fips', 'Let me try. Polkaaa!'], ['wichtler', 'She didn\'t even twitch an ear.']]);
  await g.sag('wichtler', ZUFALL(['Shouting won\'t do it. She needs something she knows.', 'My voice is too small for this fog.', 'Polka knows a lot of sounds. Mine isn\'t one of them.']));
}

async function landung(g) {
  klang.bimmel();
  g.zustand.flags.polka_lauscht_bis = g.zustand.spielzeit + 4;
  await g.sagAlle([
    ['wichtler', 'Ding, ding. Polka pricks up her ears!'],
    ['weihnachtsmann', 'She\'s turning her head! She\'s following the bell!'],
    ['wichtler', 'I\'ll just keep ringing. Downward. Somewhere down there.'],
  ]);
  g.loese('landung');
  await g.geheZu('eisinsel', 'landung');
  await g.sagAlle([
    ['weihnachtsmann', 'Land! Ice, but land.'],
    ['fips', 'There\'s a tower over there. With a dome on top.'],
    ['wichtler', 'And Polka is limping. She\'s missing a front horseshoe.'],
  ]);
  g.hinweis('The ice island. On the right, there\'s an old observatory. Stuck? Click on Pip.', 7);
}

// ---------- Ort: Eisinsel ----------

const eisinsel = {
  name: 'Ice island',
  hintergrund: ORTE4.eisinsel.hintergrund,
  laufen: [8, 160, 312, 174],
  eingaenge: { landung: [150, 166, 'rechts'], sternwarte: [282, 164, 'links'], start: [150, 166] },
  hinten(x, g, t) {
    nebel(x, t, 14, 100, 0.8, 8);
    const Li = L.eisinsel;
    const [tx, ty, tw] = Li.turm;
    if (g.flag('ofen_warm')) { R(x, '#ffd890', tx + 13, ty + 31, 8, 10); R(x, '#2a2a36', tx + 16, ty + 31, 1, 10); }
    if (g.geloest('kuppel')) {
      R(x, '#0c1024', tx + tw / 2 - 3, ty - 15, 6, 26);
      linie(x, '#c9962a', tx + tw / 2, ty - 6, tx + tw / 2 + 8, ty - 18);
      linie(x, '#c9962a', tx + tw / 2 + 1, ty - 6, tx + tw / 2 + 9, ty - 18);
    }
    ORTE4.eisinsel.eiszapfen(x, Li.rinne[0], Li.rinne[1], 8, t);
    Li.haufen.forEach(([hx, hy], i) => ORTE4.eisinsel.haufenBild(x, hx, hy, !!g.zustand.flags[`haufen${i}`]));
    // Polka und Schlitten
    const art = polkaArt(g);
    const zappel = brummbartDraussen(g) && g.flag('hufeisen_bei_brummbart') && art !== 'lauscht' ? Math.round(Math.sin(t * 9) * 2) : 0;
    const [px, py] = Li.polka;
    x.drawImage(ORTE4.polka(art), px + zappel, py);
    const [sx, sy] = Li.schlitten;
    const zittern = wmZustand(g) === 'friert' ? Math.floor(t * 10) % 2 : 0;
    x.drawImage(ORTE4.schlitten(wmZustand(g)), sx, sy);
    if (zittern) R(x, '#1b1216', sx + 26, sy + 2, 1, 1);
    zuegelLinie(x, g.hat('zuegel') ? [Li.hand[0] + 20, Li.hand[1] + 8] : Li.hand, [Li.geschirr[0] + zappel, Li.geschirr[1]]);
    if (g.flag('leuchtfeuer')) {
      const [lx, ly] = Li.spitze;
      ORTE4.laterneBild(x, lx - 5, ly - 4, true);
      ORTE4.schein(x, lx, ly + 2, 40, 26, '#ffd890');
    }
  },
  figuren(g, t) {
    if (!brummbartDraussen(g)) return [];
    return [{ y: L.eisinsel.brummbart[1], mal: () => brummbartZeichnen(g.welt.x, g, t, 'draussen') }];
  },
  vorn(x, g, t) { nebel(x, t, 150, 180, 0.5, 5); },
  flaechen: [
    {
      id: 'brummbart', name: 'Grumblebeard', rechteck: () => [L.eisinsel.brummbart[0] - 12, L.eisinsel.brummbart[1] - 50, 26, 50],
      geh: [52, 170], blick: 'links', wenn: brummbartDraussen,
      ansehen: 'Grumblebeard, outside in the snow. His beard is flapping like a flag.',
      async benutzen(g) {
        if (g.flag('hufeisen_bei_brummbart')) return g.sag('brummbart', 'Hold the animal still, little one. Nobody can shoe a reindeer that wriggles.');
        await g.sag('brummbart', ZUFALL(['Go on, fly! I want to see you take off.', 'Bell on the left, Fir Tree below, never the Hat. That\'s how it went.']));
      },
      mit: {
        async gloeckchen(g) { await polkaGloeckchen(g); },
        async wunschbuch(g) { await sommerwichtel(g); },
        async t_sternbilder(g) { await g.sag('brummbart', 'The Bell upside down? Of course. It\'s winter.'); },
        async t_reim(g) { await g.sag('brummbart', 'Every iceberg around here knows that rhyme. My father taught it to me.'); },
      },
      async mitSonst(g) { await g.sag('brummbart', ZUFALL(['What would I do with that out here? My beard is freezing.', 'Little one, I\'m old, not a shelf.', 'Keep it. Your pockets are warmer than my hands.'])); },
    },
    {
      id: 'polka', name: 'Polka', rechteck: [4, 116, 40, 44], geh: [52, 168], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('beschlagen')
          ? 'Polka, freshly shod. She\'s scraping the snow with her new horseshoe.'
          : 'Polka. She\'s holding one leg up. A horseshoe is missing on the front left. It must have come off when we landed.');
      },
      async benutzen(g) {
        if (brummbartDraussen(g) && g.flag('hufeisen_bei_brummbart')) return g.sag('wichtler', 'Polka is wriggling. She\'s afraid of the strange elf with the hammer.');
        await g.sag('wichtler', g.geloest('beschlagen') ? 'Good girl. We\'re going home soon.' : 'Good girl. Does it hurt? She\'s limping.');
      },
      mit: {
        async gloeckchen(g) { await polkaGloeckchen(g); },
        async hufeisen(g) { await g.sag('wichtler', 'I can\'t nail it on. Reindeer feet are bigger than my hands. That needs someone who knows how.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Polka flinches back. She doesn\'t like fire near her antlers.'); },
        async eiszapfen(g) { await g.sag('wichtler', 'Polka licks the icicle. Then she looks offended.'); },
        async gluekshammer(g) { await g.sag('wichtler', 'With the hammer? Without someone who knows how, the only thing I\'d nail is my thumb.'); },
        async fips(g) { await g.sag('fips', 'She\'s so big. And so soft. Can I ride her? Later.'); },
      },
    },
    {
      id: 'weihnachtsmann', name: 'Santa', rechteck: [62, 94, 34, 38], geh: [88, 168], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('kakao') ? 'Santa. Rosy again. He\'s humming.' : 'Santa. Blue with cold. He\'s holding the reins, but his hands are shaking.');
      },
      async benutzen(g) { await wmGespraech(g); },
      mit: {
        async kakao_heiss(g) { await kakaoBringen(g); },
        async kakao_kalt(g) { await g.sag('weihnachtsmann', 'Thank you, Elfie. But this is ice with a cocoa flavor.'); },
        async waermflasche(g) { await g.sag('weihnachtsmann', 'That\'s sweet of you. But the cold is on the inside. Only something hot to drink will help.'); },
        async waermflasche_kalt(g) { await g.sag('weihnachtsmann', 'My hot water bottle? It\'s colder than I am.'); },
        async gloeckchen(g) { await g.sag('weihnachtsmann', 'Don\'t ring it for me, Elfie. I\'m not a reindeer.'); },
        async hufeisen(g) { await g.sag('weihnachtsmann', 'Polka\'s horseshoe! It needs someone who knows how to nail it on. I can\'t, not with these hands.'); },
        async t_losung(g) { await g.sag('weihnachtsmann', '"Those who give grow rich." My grandfather always used to say that. Where did you hear it?'); },
        async t_sternbilder(g) { await g.sag('weihnachtsmann', 'The Bell upside down? I never look up. I have my compass, after all.'); },
        async eislinse(g) { await g.sag('weihnachtsmann', 'Ice? No thank you. Really not.'); },
        async eiszapfen(g) { await g.sag('weihnachtsmann', 'Ice? No thank you. Really not.'); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', ZUFALL(['What would I do with that, Elfie?', 'Very kind. But my hands can\'t hold anything right now.', 'That doesn\'t warm anyone up, Elfie.', 'Hmm? No, thank you. Really.'])); },
    },
    {
      id: 'spitze', name: 'Front of the sleigh', rechteck: [44, 100, 18, 34], geh: [60, 168], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('leuchtfeuer') ? 'The lantern is burning at the front of the sleigh. Polka keeps looking at it.' : 'The front of the sleigh. There\'s an empty hook on it.');
      },
      mit: {
        async laterne_an(g) {
          if (!g.hat('zuegel')) return g.sag('weihnachtsmann', 'Hands off my sleigh, Elfie. Only the driver hangs things on the front.');
          g.nimm('laterne_an');
          g.setze('leuchtfeuer');
          g.loese('leuchtfeuer');
          klang.aufheben();
          await g.sagAlle([
            ['wichtler', 'A beacon at the front of the sleigh. Now Polka can see where to go.'],
            ['weihnachtsmann', 'Well done, driver.'],
          ]);
        },
      },
    },
    {
      id: 'schlitten', name: 'Sleigh', rechteck: [100, 124, 84, 36], geh: [140, 168],
      ansehen: 'The sleigh. Red, golden, a little dented. In the back, the empty sack of presents.',
      async benutzen(g) { await schlittenBenutzen(g); },
      mit: {
        async wunschbuch(g) { await schlittenBenutzen(g); },
        async zuegel(g) { await schlittenBenutzen(g); },
        async laterne_an(g) { await g.sag('wichtler', 'Not in the sleigh. A light belongs at the front.'); },
      },
    },
    ...[0, 1, 2].map((i) => ({
      id: `haufen${i}`, name: 'Snow pile', rechteck: [L.eisinsel.haufen[i][0] - 11, L.eisinsel.haufen[i][1] - 6, 22, 12],
      geh: [L.eisinsel.haufen[i][0] - 6, 166], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', i === 2 && g.geloest('hufeisen') ? 'This is where the horseshoe was.' : 'A pile of snow. The sleigh pushed it together when we landed.');
      },
      async benutzen(g) {
        g.setze(`haufen${i}`);
        const n = g.zaehle('haufen_wuehlen');
        if (n === 1) return g.sag('wichtler', 'Snow. More snow. Snow under the snow.');
        await g.sag('wichtler', ZUFALL(['My fingers are frozen. And still nothing but snow.', 'Digging blindly in every pile? There has to be a smarter way.', 'If something is in there, it\'s hiding well.', 'Snow, snow, snow. I\'m starting to see snow when I close my eyes.']));
      },
      mit: {
        async gluekshammer(g) { await hufeisenSuchen(g, i); },
      },
    })),
    {
      id: 'rinne', name: 'Icicle', rechteck: [246, 46, 74, 20], geh: [268, 164], blick: 'rechts',
      ansehen: 'There are icicles hanging from the observatory\'s gutter. As clear as glass.',
      async benutzen(g) { await g.sag('wichtler', 'Too high. Everything here is too high.'); },
      mit: {
        async zuckerstange(g) {
          if (g.hat('eiszapfen')) return g.sag('wichtler', 'One is enough. I only have two hands.');
          klang.nein();
          g.gib('eiszapfen');
          g.loese('eiszapfen');
          await g.sag('wichtler', 'Got it! A candy cane is the best hook in the world.');
        },
        async fips(g) { await g.sag('fips', 'Climb up there? On the ice? I\'m an elf, not a squirrel.'); },
      },
    },
    {
      id: 'tuer', name: 'Observatory', rechteck: [272, 112, 22, 44], geh: [283, 162], ausgang: 'sternwarte', eingang: 'eisinsel',
    },
    { id: 'kuppel', name: 'Dome', rechteck: [248, 22, 70, 22], ansehen: (g) => g.sag('wichtler', g.geloest('kuppel') ? 'The dome is open. The telescope is sticking out the top.' : 'A dome made of tin. There\'s a slit at the top, but it\'s closed.') },
    { id: 'meer', name: 'Sea', rechteck: [0, 100, 240, 12], ansehen: 'The icy sea. Black, with white ice floes. No idea which sea it is.' },
    { id: 'himmel', name: 'Sky', rechteck: [0, 0, 246, 100], ansehen: 'The fog is getting thinner above the island. A few stars are peeking through.' },
  ],
};

async function polkaGloeckchen(g) {
  klang.bimmel();
  g.zustand.flags.polka_lauscht_bis = g.zustand.spielzeit + 4;
  if (brummbartDraussen(g) && g.flag('hufeisen_bei_brummbart') && !g.geloest('beschlagen')) return beschlagen(g);
  await g.sag('wichtler', 'Polka is standing very still, listening.');
  if (g.hat('hufeisen') && !g.geloest('beschlagen') && g.fipsDabei()) await g.sag('fips', 'Look at her. As still as a statue when she hears it.');
}

async function hufeisenSuchen(g, i) {
  if (g.geloest('hufeisen')) return g.sag('wichtler', 'The needle is spinning in circles again. There\'s no more iron here.');
  g.setze(`haufen${i}`);
  if (i < 2) {
    return g.sag('wichtler', 'The compass needle trembles, and points to the right. Further toward the tower.');
  }
  await g.sag('wichtler', 'The compass needle trembles, and points down!');
  g.gib('hufeisen');
  g.loese('hufeisen');
  await g.sag('wichtler', 'It can\'t find north today, but it can find iron! That\'s why it pointed at the sleigh earlier. The horseshoe is here!');
}

async function beschlagen(g) {
  g.setze('hufeisen_bei_brummbart', false);
  g.loese('beschlagen');
  await g.sag('wichtler', 'Polka is standing still and listening. Now!');
  await g.sag('brummbart', 'Hold her just like that. And hand me that hammer.');
  klang.uhrschlag();
  await g.warte(0.8);
  await g.sagAlle([
    ['brummbart', 'Clonk, clonk. Done. Good hammer. I know this one.'],
    ['brummbart', 'I gave this to Anvil. Two hundred years ago. Give it back to him when you get home.'],
    ['brummbart', 'There. My beard is freezing. I\'m going back inside.'],
  ]);
  g.setze('brummbart_draussen', false);
}

async function wmGespraech(g) {
  if (g.geloest('kakao')) {
    return g.sag('weihnachtsmann', g.geloest('route') ? 'Ho, ho, ho.' : ZUFALL(['Take us home, Elfie.', 'You steer. I\'ll have another sip.']));
  }
  await g.sag('weihnachtsmann', ZUFALL(['Brr. Elfie.', 'Yes, Elfie?']));
  for (;;) {
    const opt = [['wie', 'How are you feeling?'], ['was', 'What do we do now?'], ['zuegel', 'Can I hold the reins?'], PLAUSCH_OPTION, ['tschuess', 'Back soon!']];
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'weihnachtsmann'); continue; }
    const vorweg = nochmalGefragt(g, `wm_${k}`);
    if (vorweg) await g.sag('weihnachtsmann', vorweg);
    if (k === 'wie') {
      await g.sag('weihnachtsmann', 'Cold. I haven\'t been this cold since nineteen oh seven. I can\'t feel my hands anymore.');
      if (g.gezaehlt('frage_wm_wie') >= 2) await g.sag('weihnachtsmann', 'My grandmother had a cure for this. Something in a big mug. I forget the rest.');
    } else if (k === 'was') await g.sag('weihnachtsmann', 'Without a compass? There\'s an observatory over there. Whoever knows the stars knows the way.');
    else if (g.gezaehlt('frage_wm_zuegel') >= 3) await g.sag('weihnachtsmann', 'Elfie. Asking again won\'t warm my hands. And without warm hands, nobody gets the reins.');
    else await g.sag('weihnachtsmann', 'The reins? I\'ve held them for four hundred years. I can still manage.');
  }
}

async function kakaoBringen(g) {
  // erst den Zustand ganz ändern, dann reden: Neu laden mitten im Gespräch verliert sonst den Kakao
  g.nimm('kakao_heiss');
  delete g.zustand.timer.kakao;
  g.gib('zuegel', true);
  g.loese('kakao');
  await g.sagAlle([
    ['weihnachtsmann', 'Ahh. That\'s better.'],
    ['weihnachtsmann', 'Elfie. I can\'t hold the reins anymore tonight. My hands are too cold.'],
    ['weihnachtsmann', 'Here. Take us home.'],
  ]);
  klang.aufheben();
  if (g.fipsDabei()) await g.sag('fips', 'You\'re steering the sleigh! You!');
  await g.sag('wichtler', 'This morning I was sorting socks. Now I\'m steering the sleigh.');
}

async function sommerwichtel(g) {
  g.setze('sommer_tipp');
  await g.sag('brummbart', 'The map? A summer elf drew that. In summer, the sky is the other way around.');
}

// ---------- Route: Schlitten und Sternenkarte ----------

async function schlittenBenutzen(g) {
  if (g.geloest('route')) return g.geheZu('flug', 'start');
  if (!g.hat('zuegel')) return g.sag('weihnachtsmann', 'Where to, Elfie? Without a compass, we\'ll fly in circles. And with these hands, I can\'t hold the reins much longer.');
  if (!g.geloest('beschlagen')) return g.sag('wichtler', 'Polka is limping. With only three horseshoes, she won\'t fly a single mile.');
  if (!g.flag('leuchtfeuer')) return g.sag('wichtler', 'It\'s pitch dark out there. Polka won\'t fly into the dark. Neither would I.');
  if (!g.hat('t_sternbilder')) return g.sag('wichtler', 'And where to? Without a compass, all we have left are the stars. And from down here, I can barely see any.');
  if (!g.hat('t_reim')) return g.sag('wichtler', 'How do you fly by the stars? I bet Grumblebeard knows. I\'ll ask him.');
  if (!g.flag('abschied')) {
    g.setze('abschied');
    g.setze('brummbart_draussen');
    await g.sagAlle([
      ['brummbart', 'I\'m coming outside. I want to see you take off.'],
      ['wichtler', 'The star map from the Wish Book. From the ice island to the North Pole. Square by square.'],
    ]);
  }
  karteOeffnen(g, true);
}

const KARTE = { x0: 176, y0: 24, zelle: 24 };
const KNOEPFE = {
  drehen: [26, 106, 124, 12, 'Turn the star disc'],
  zurueck: [26, 120, 124, 12, 'Step back'],
  fliegen: [26, 134, 124, 12, 'Take off!'],
  zu: [26, 148, 124, 12, 'Close'],
};

function zelleMitte([cx, cy]) {
  return [KARTE.x0 + cx * KARTE.zelle + KARTE.zelle / 2, KARTE.y0 + cy * KARTE.zelle + KARTE.zelle / 2];
}

function karteOeffnen(g, flug) {
  const k = g.zustand.flags;
  const ov = {
    art: 'karte',
    flug,
    weg: k.karte_weg ? JSON.parse(k.karte_weg) : [START],
    gedreht: !!k.karte_gedreht,
    drehAnim: null,
    schlittenBei: null,
    zeiger: false,
    knoepfe() { return Object.entries(KNOEPFE).filter(([id]) => (id !== 'fliegen' && id !== 'zurueck') || this.flug); },
    speichereWeg() { g.zustand.flags.karte_weg = JSON.stringify(this.weg); },
    knopfBei(x, y) {
      const t = this.knoepfe().find(([, [bx, by, bw, bh]]) => x >= bx && x < bx + bw && y >= by && y < by + bh);
      return t ? t[0] : null;
    },
    zelleBei(x, y) {
      const cx = Math.floor((x - KARTE.x0) / KARTE.zelle), cy = Math.floor((y - KARTE.y0) / KARTE.zelle);
      return cx >= 0 && cx < 5 && cy >= 0 && cy < 5 ? [cx, cy] : null;
    },
    lage() { return this.gedreht ? WINTER : SOMMER; },
    klick(g2, x, y) {
      const kn = this.knopfBei(x, y);
      if (kn === 'zu') { g2.overlay = null; return; }
      if (kn === 'drehen') {
        this.gedreht = !this.gedreht;
        g2.zustand.flags.karte_gedreht = this.gedreht;
        this.drehAnim = performance.now();
        klang.surren();
        if (this.gedreht && !g2.flag('karte_einmal_gedreht')) {
          g2.setze('karte_einmal_gedreht');
          g2.aktion(() => g2.sag('wichtler', 'The disc is turning! Now the Bell is upside down. And the little sun in the corner is at the bottom.'));
        }
        return;
      }
      if (kn === 'zurueck') { if (this.weg.length > 1) { this.weg.pop(); this.speichereWeg(); } return; }
      if (kn === 'fliegen') { g2.aktion(() => losfliegen(g2, this)); return; }
      const z = this.zelleBei(x, y);
      if (!z) return;
      // Ansehen und Drehen geht immer, den Weg legen nur im Schlitten, kurz vor dem Abflug.
      if (!this.flug) { g2.aktion(() => wegErstImSchlitten(g2)); return; }
      const i = this.weg.findIndex((c) => gleich(c, z));
      if (i >= 0) { this.weg = this.weg.slice(0, i + 1); this.speichereWeg(); return; }
      const [lx, ly] = this.weg[this.weg.length - 1];
      if ((z[0] === lx + 1 && z[1] === ly) || (z[0] === lx && z[1] === ly - 1)) {
        this.weg.push(z);
        this.speichereWeg();
        klang.piep();
      } else g2.hinweis('Polka only flies toward the North Pole: one square up or to the right.', 4);
    },
    hover(g2) {
      const { x, y } = g2.maus;
      const kn = this.knopfBei(x, y);
      const z = this.zelleBei(x, y);
      this.zeiger = !!kn || !!z;
      if (kn || !z) return null;
      if (gleich(z, START)) return 'Ice island';
      if (gleich(z, ZIEL)) return 'North Pole';
      const lage = this.lage();
      const s = Object.keys(lage).find((n) => gleich(lage[n], z));
      return s ? STERNBILDER[s].name : null;
    },
    zeichne(x, g2, t) { zeichneKarte(x, g2, t, this); },
    texte(g2) {
      const tx = [];
      const fl = { ausrichtung: 'left', rand: false, fett: false, farbe: '#3a3550' };
      tx.push({ text: 'Star map', x: 30, y: 22, groesse: 8, farbe: '#6a1e2a', ausrichtung: 'left', rand: false });
      if (g2.hat('t_reim')) REIM.forEach((z, i) => tx.push({ text: z, x: 30, y: 36 + i * 9, groesse: 5.5, ...fl }));
      else tx.push({ text: 'From the ice island to the North Pole.', x: 30, y: 36, groesse: 5.5, ...fl });
      tx.push({ text: 'Lay the path: click square by square, up', x: 30, y: 80, groesse: 5, ...fl, farbe: '#6a5a4a' });
      tx.push({ text: 'or to the right.', x: 30, y: 88, groesse: 5, ...fl, farbe: '#6a5a4a' });
      for (const [, [bx, by, bw, bh, name]] of this.knoepfe()) {
        const ueber = g2.maus.x >= bx && g2.maus.x < bx + bw && g2.maus.y >= by && g2.maus.y < by + bh;
        tx.push({ text: name, x: bx + bw / 2, y: by + bh - 3, groesse: 6, farbe: ueber ? '#ffe08a' : '#f4efe6', rand: false });
      }
      return tx;
    },
  };
  g.overlay = ov;
}

// Wer die Karte im Buch aufschlägt und schon einen Weg legen will, wird gebremst.
async function wegErstImSchlitten(g) {
  const n = g.zaehle('karte_ohne_schlitten');
  if (!g.fipsDabei()) {
    return g.sag('wichtler', n === 1 ? 'The path can wait. I\'ll only need it once we take off, from the sleigh.' : 'Not yet. First the sleigh, then the path.');
  }
  if (n === 1) return g.sag('fips', 'We\'ll only need the path once we take off. From the sleigh.');
  if (n === 2) return g.sag('wichtler', 'Right. The path waits until we\'re sitting in the sleigh.');
  await g.sag('fips', ZUFALL(['Still not flying, Elfie. Sleigh first, then the path.', 'You can draw on it all you like. Polka won\'t see it from here.', 'Looking is fine. Steering comes later.']));
}

function zeichneKarte(x, g, t, ov) {
  // Buch
  x.save(); x.globalAlpha = 0.6; R(x, '#000', 0, 0, W, H + 22); x.restore();
  R(x, '#6a1e2a', 14, 4, 292, 172);
  R(x, '#e8dcc0', 18, 8, 140, 164);
  R(x, '#e8dcc0', 162, 8, 140, 164);
  R(x, '#d8c8a8', 156, 8, 8, 164);
  R(x, '#c8b898', 159, 8, 2, 164);
  for (let j = 12; j < 170; j += 9) R(x, '#e0d2b4', 22, j, 132, 1);
  // Knöpfe
  for (const [, [bx, by, bw, bh]] of ov.knoepfe()) {
    const ueber = g.maus.x >= bx && g.maus.x < bx + bw && g.maus.y >= by && g.maus.y < by + bh;
    R(x, ueber ? '#8a2a2a' : '#4a2e1c', bx, by, bw, bh);
    R(x, ueber ? '#a83a3a' : '#5e3c24', bx, by, bw, 1);
  }
  // Raster mit Insel und Nordpol (aufs Papier gedruckt)
  const { x0, y0, zelle } = KARTE;
  R(x, '#cfdce6', x0, y0, zelle * 5, zelle * 5);
  // Sternenscheibe (dreht sich)
  const cx = x0 + zelle * 2.5, cy = y0 + zelle * 2.5;
  let winkel = ov.gedreht ? Math.PI : 0;
  let anim = false;
  if (ov.drehAnim) {
    const k = Math.min(1, (performance.now() - ov.drehAnim) / 600);
    if (k >= 1) ov.drehAnim = null;
    else { anim = true; winkel = ov.gedreht ? k * Math.PI : Math.PI + k * Math.PI; }
  }
  x.save();
  if (anim) { x.translate(cx, cy); x.rotate(winkel); x.translate(-cx, -cy); }
  x.globalAlpha = 0.88;
  R(x, '#1c2642', x0 - 3, y0 - 3, zelle * 5 + 6, zelle * 5 + 6);
  x.globalAlpha = 1;
  // kleine Sonne in der Ecke: Sommerkarte
  const sonne = anim || !ov.gedreht ? [x0 + 3, y0 + 3] : [x0 + zelle * 5 - 4, y0 + zelle * 5 - 4];
  kreis(x, '#e7b84a', sonne[0], sonne[1], 2);
  for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) P(x, '#e7b84a', sonne[0] + dx, sonne[1] + dy);
  const lage = anim ? SOMMER : ov.lage();
  for (const [name, z] of Object.entries(lage)) {
    const [mx, my] = zelleMitte(z);
    sternbild(x, name, mx, my, anim ? false : ov.gedreht, 1.15, t);
  }
  x.restore();
  kreis(x, '#c9962a', cx, cy, 1);
  for (let i = 0; i <= 5; i++) {
    for (let k = 0; k < zelle * 5; k += 2) {
      P(x, '#6a7aa8', x0 + i * zelle, y0 + k);
      P(x, '#6a7aa8', x0 + k, y0 + i * zelle);
    }
  }
  const [ix, iy] = zelleMitte(START);
  inselSymbol(x, ix, iy + 2);
  const [nx, ny] = zelleMitte(ZIEL);
  nordpolSymbol(x, nx - 2, ny + 1);
  // Weg
  for (let i = 1; i < ov.weg.length; i++) {
    const [ax, ay] = zelleMitte(ov.weg[i - 1]), [bx, by] = zelleMitte(ov.weg[i]);
    linie(x, '#c8323c', ax, ay, bx, by);
    linie(x, '#c8323c', ax + 1, ay, bx + 1, by);
  }
  for (const z of ov.weg.slice(1)) { const [mx, my] = zelleMitte(z); kreis(x, '#c8323c', mx, my, 1); }
  const [sx, sy] = ov.schlittenBei || zelleMitte(ov.weg[ov.weg.length - 1]);
  schlittenSymbol(x, sx, sy - 5);
}

async function losfliegen(g, ov) {
  const weg = ov.weg;
  if (!gleich(weg[weg.length - 1], ZIEL)) return g.sag('wichtler', 'The path has to go all the way to the North Pole. All the way to the top right.');
  const fehler = pruefeWeg(weg, WINTER);
  let meldung = fehler;
  let lage = WINTER;
  if (fehler && !ov.gedreht) {
    lage = SOMMER;
    meldung = pruefeWeg(weg, SOMMER) || 'sommer';
  }
  g.zustand.flags.route_versuche = (g.zustand.flags.route_versuche || 0) + 1;
  // Flug über die Karte
  let ende = weg.length;
  if (meldung === 'muetze') ende = weg.findIndex((c) => gleich(c, lage.muetze));
  klang.bimmel();
  for (let i = 1; i < ende; i++) {
    const [ax, ay] = zelleMitte(weg[i - 1]), [bx, by] = zelleMitte(weg[i]);
    for (let k = 1; k <= 8; k++) {
      ov.schlittenBei = [ax + (bx - ax) * (k / 8), ay + (by - ay) * (k / 8)];
      await warte(28);
    }
  }
  if (!meldung) { ov.schlittenBei = null; return heimflug(g); }
  const texte = {
    muetze: [['wichtler', 'Polka stops in midair!'], ['fips', 'She shied away. She didn\'t want to fly over that. Over the Hat!']],
    glocke_durch: [['fips', 'Right through the Bell? Bong. We\'re supposed to keep it on our left, not fly through it.']],
    glocke_rechts: [['fips', 'The Bell was on our right. The rhyme says left.']],
    glocke_fehlt: [['fips', 'Where was the Bell? We never flew past it. It has to be right next to us, on the left.']],
    tanne: [['wichtler', 'The Fir Tree wasn\'t below us. We have to fly right over it.']],
    sommer: [
      ['wichtler', 'Fog, fog, and below us, the island again?'],
      ['brummbart', 'This sky isn\'t the summer sky, little one.'],
    ],
  }[meldung];
  for (const [wer, text] of texte) await g.sag(wer === 'fips' && !g.fipsDabei() ? 'wichtler' : wer, text);
  if (meldung === 'sommer') g.setze('sommer_tipp');
  // Zurück auf die Insel heißt: Der Weg muss neu gelegt werden. So ist Raten teurer als Nachdenken.
  ov.weg = [START];
  ov.speichereWeg();
  ov.schlittenBei = null;
  await g.sag('wichtler', 'Back to the island. I have to lay the path again.');
}

async function heimflug(g) {
  g.overlay = null;
  g.loese('route');
  klang.geschafft();
  await g.sagAlle([
    ['brummbart', 'Fly! And say hello to Anvil for me. Those who give grow rich!'],
    ['wichtler', 'And those who are rich, give!'],
  ]);
  g.setze('brummbart_draussen', false);
  await g.geheZu('flug', 'start');
}

// ---------- Heimflug (Minispiel) ----------
// Rufe während des Flugs. Paare [Sprecher, Satz], damit tools/sprachskript.py sie findet.
// Bei Listen mit mehreren Paaren für Lob und Fehler wird jeweils eines ausgelost.
const HEIMFLUG_RUFE = {
  start: [['wichtler', 'Hold on tight, everyone. I\'m steering!']],
  wolken: [['weihnachtsmann', 'Watch out, the clouds are icy!'], ['fips', 'Left and right, Elfie. Don\'t touch them!']],
  glocke: [['fips', 'There\'s the Bell! Keep the Bell upon your left!'], ['weihnachtsmann', 'The Bell stays on our left side, driver. Never on the right.']],
  tanne: [['fips', 'And now the Fir Tree. Fly right above its crest!'], ['weihnachtsmann', 'But never pass above the Hat.']],
  alles: [['weihnachtsmann', 'Now everything at once. Steady, Elfie.'], ['fips', 'Bell on the left, over the Fir Tree, never over the Hat!']],
  gut: [['fips', 'Yes! Just like the rhyme!'], ['weihnachtsmann', 'Ho, ho. Nicely done.'], ['fips', 'Perfect!'], ['weihnachtsmann', 'That\'s my driver.'],
    ['fips', 'You fly better than Polka walks!'], ['weihnachtsmann', 'Four hundred years, and I never steered that smoothly.'], ['fips', 'Wheee! Again!'],
    ['weihnachtsmann', 'Polka is wagging her tail. I didn\'t know reindeer did that.'], ['fips', 'Stampwell would give you a stamp for that. A gold one.'], ['wichtler', 'I\'m actually good at this!']],
  wolke: [['weihnachtsmann', 'Brr! Ice right in my beard!'], ['fips', 'Ouch! That one was frozen solid!'], ['weihnachtsmann', 'Careful! Icy clouds bite.'],
    ['fips', 'My hat is an icicle now. Thanks, Elfie.'], ['weihnachtsmann', 'That cloud had elbows!'], ['wichtler', 'Sorry! That cloud came out of nowhere!'], ['fips', 'I think I swallowed a snowflake. A big one.']],
  glocke_durch: [['fips', 'Right through the Bell. Bong! It goes on our left!'], ['weihnachtsmann', 'We flew straight through the Bell. Keep it on the left!']],
  glocke_rechts: [['fips', 'The Bell was on our right! The rhyme says left!'], ['weihnachtsmann', 'Wrong side, Elfie. The Bell belongs on our left.']],
  tanne_fehlt: [['weihnachtsmann', 'The Fir Tree has to be right below us, Elfie!'], ['fips', 'We missed the Fir Tree! Right above it, remember?'], ['fips', 'Right over the crest, Elfie! Like a star on top!']],
  muetze: [['fips', 'Not over the Hat! Polka nearly turned around!'], ['weihnachtsmann', 'Over the Hat? Polka doesn\'t like that one bit.'], ['fips', 'Never over the Hat! Even I know that, and I know nothing!']],
  neu: [['weihnachtsmann', 'Whoa. Polka is all mixed up. Let\'s fly that stretch again.'], ['fips', 'Polka is dizzy. So am I. Once more, from the top!'], ['weihnachtsmann', 'Deep breath, driver. That stretch again.']],
  ende: [['fips', 'The fog is breaking up!'], ['weihnachtsmann', 'There! Lights! The workshop!']],
  // nur wer unterwegs fast alle Sterne eingesammelt hat
  sterne: [['fips', 'And look, my pockets are full of stars! They tickle.']],
};

// Das Overlay bleibt erhalten, auch wenn es kurz zugeht (Escape): Dann geht der Flug dort weiter.
// Nach dem Neuladen beginnt der Flug von vorn.
let heimflugOv = null;
function heimflugStarten(g) {
  if (!heimflugOv || heimflugOv.erledigt || heimflugOv.zustand !== g.zustand) {
    heimflugOv = heimflugOverlay(g, { rufe: HEIMFLUG_RUFE, fertig: heimflugGeschafft });
  }
  g.overlay = heimflugOv;
}

function heimflugGeschafft(g) {
  g.setze('heimflug_geschafft');
  g.aktion(() => g.geheZu('nordpol', 'start'));
}

// ---------- Ort: Heimflug ----------

const flug = {
  name: 'Above the clouds',
  hintergrund: ORTE4.nebel.hintergrund,
  laufen: [164, 141, 204, 142],
  eingaenge: { start: [186, 141, 'links'] },
  async betreten(g) {
    if (g.flag('heimflug_geschafft')) return g.geheZu('nordpol', 'start');
    heimflugStarten(g);
  },
  flaechen: [],
};

// ---------- Ort: Sternwarte ----------

function fipsZurueck(g) {
  if (!g.flag('fips_unten')) return false;
  g.setze('fips_unten', false);
  g.gib('laterne_an', true);
  return true;
}

const sternwarte = {
  name: 'Observatory',
  hintergrund: ORTE4.sternwarte.hintergrund,
  laufen: [16, 146, 300, 174],
  eingaenge: { eisinsel: [26, 162, 'rechts'], kuppel: [276, 160, 'links'], start: [60, 162] },
  hinten(x, g, t) {
    const S = L.sternwarte;
    if (g.flag('ofen_warm')) ORTE4.sternwarte.ofenFeuer(x, t);
    ORTE4.sternwarte.kesselBild(x, S.kessel[0], S.kessel[1], g.flag('ofen_warm'), t);
    ORTE4.sternwarte.topfBild(x, S.topf[0], S.topf[1], g.flag('ofen_warm'), t);
    nebel(x, t, S.fenster[1] + 4, S.fenster[1] + 26, 0.6, 6);
  },
  figuren(g, t) {
    return [{ y: L.sternwarte.brummbartSitzt[1], mal: () => brummbartZeichnen(g.welt.x, g, t, brummbartDraussen(g) ? 'stuhlLeer' : 'stuhl') }];
  },
  async betreten(g) {
    if (fipsZurueck(g)) await g.sag('fips', 'There you are! Here, the lantern. I took good care of it. And it took care of me.');
    if (!g.flag('sternwarte_gesehen')) {
      g.setze('sternwarte_gesehen');
      await g.sag('fips', 'Somebody\'s sitting there! A very old elf. He\'s asleep.');
    }
  },
  flaechen: [
    {
      id: 'brummbart', name: 'Grumblebeard', rechteck: [50, 88, 58, 66], geh: [108, 164], blick: 'links', wenn: (g) => !brummbartDraussen(g),
      async ansehen(g) {
        if (!g.geloest('brummbart')) return g.sag('wichtler', 'An ancient elf in a rocking chair. He\'s asleep. His beard reaches all the way to the floor and is frozen to the chair.');
        await g.sag('wichtler', g.flag('ofen_warm') ? 'Grumblebeard, the star keeper. He\'s rocking and warming his feet by the stove.' : 'Grumblebeard, the star keeper. Awake, but frozen to his chair.');
      },
      async benutzen(g) { await (g.geloest('brummbart') ? brummbartGespraech(g) : brummbartWecken(g)); },
      mit: {
        async t_losung(g) {
          if (g.geloest('brummbart')) return g.sag('brummbart', 'And those who are rich, give.');
          await losungRichtig(g);
        },
        async gloeckchen(g) {
          klang.bimmel();
          if (!g.geloest('brummbart')) {
            await g.sag('brummbart', 'Who\'s ringing? Nobody rings around here. Nobody has for thirty years. Go away.');
            return g.sag('brummbart', 'Hmm. Mmm.');
          }
          await g.sag('brummbart', 'The little bell from the big clock! I tuned that one, back in the day.');
        },
        async hufeisen(g) {
          if (!g.geloest('brummbart')) return g.sag('brummbart', 'Hmm. Mmm.');
          if (!g.flag('ofen_warm')) return g.sag('brummbart', 'A horseshoe? I would. But my beard is frozen to the chair. First it has to get warm in here.');
          g.nimm('hufeisen');
          g.setze('hufeisen_bei_brummbart');
          g.setze('brummbart_draussen');
          await g.sagAlle([
            ['brummbart', 'Polka\'s shoe. Good. I\'ll come outside with you.'],
            ['brummbart', 'Hold the animal still, little one. Nobody can shoe a reindeer that wriggles.'],
          ]);
          await g.sag('wichtler', 'He\'s already outside. As fast as a young elf.');
        },
        async wunschbuch(g) {
          if (!g.geloest('brummbart')) return g.sag('brummbart', 'Hmm. Mmm.');
          await sommerwichtel(g);
        },
        async t_sternbilder(g) {
          if (!g.geloest('brummbart')) return g.sag('brummbart', 'Hmm. Mmm.');
          await g.sag('brummbart', 'The Bell upside down? Of course. It\'s winter.');
        },
        async t_reim(g) { await g.sag('brummbart', 'Every iceberg around here knows that rhyme. My father taught it to me.'); },
        async laterne_an(g) {
          if (!g.geloest('brummbart')) return g.sag('wichtler', 'Hold it under his nose? Then his beard would catch fire. Better not.');
          await g.sag('brummbart', g.flag('ofen_warm') ? 'Nice and warm in here. Leave the flame where it is.' : 'Fire! Not near my beard! Put it in the stove.');
        },
        async kakao_heiss(g) { await g.sag('brummbart', 'For me? No. Take it to Santa. Quick!'); },
        async kakao_kalt(g) { await g.sag('brummbart', 'Cold? Put it back on the stove.'); },
        async gluekshammer(g) {
          if (!g.geloest('brummbart')) return g.sag('brummbart', 'Hmm. Mmm.');
          await g.sag('brummbart', 'Anvil\'s hammer? I gave it to him. Two hundred years ago. With a compass, so he could always find his way home.');
        },
        async eiszapfen(g) { await g.sag('brummbart', g.geloest('brummbart') ? 'An icicle? For the telescope? Too pointy, little one. But it\'s a good idea.' : 'Hmm. Mmm.'); },
        async eislinse(g) { await g.sag('brummbart', g.geloest('brummbart') ? 'A lens made of ice! Quick, take it upstairs. Ice doesn\'t last long near elf breath.' : 'Hmm. Mmm.'); },
        async fips(g) { await g.sagAlle([['fips', 'Hello? Mister Beard?'], ['brummbart', g.geloest('brummbart') ? 'Grumblebeard. And you are small.' : 'Hmm. Mmm.']]); },
      },
      async mitSonst(g) {
        if (!g.geloest('brummbart')) return g.sag('brummbart', ZUFALL(['Hmm. Mmm.', 'Mmm. Five more years.', 'Snrrk. Mmm.']));
        await g.sag('brummbart', ZUFALL(['What would I do with that? I\'m a star keeper, not a junk dealer.', 'I\'ve seen many things in three hundred years. That one doesn\'t interest me.', 'Put that away, little one. You\'re making my chair nervous.', 'No, no. Keep it. Young elves always need things.']));
      },
    },
    {
      id: 'stuhl', name: 'Rocking chair', rechteck: [50, 96, 58, 58], wenn: brummbartDraussen,
      ansehen: 'Grumblebeard\'s rocking chair. Empty. It\'s still rocking a little.',
    },
    {
      id: 'ofen', name: 'Stove', rechteck: [126, 92, 44, 58], geh: [148, 164],
      async ansehen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'The stove is rumbling. It smells like the forge.' : 'A small iron stove. Ice cold. There\'s wood inside, but no fire.'); },
      async benutzen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'Warm! Finally, warm. I could sleep here. Like Grumblebeard.' : 'Cold. There\'s wood in it, but nothing is burning.'); },
      mit: {
        async laterne_an(g) {
          if (!g.geloest('brummbart')) return g.sag('wichtler', 'Light someone else\'s stove while the owner is asleep? You don\'t do that.');
          if (g.flag('ofen_warm')) return g.sag('wichtler', 'It\'s already burning.');
          g.setze('ofen_warm');
          g.loese('ofen');
          klang.surren();
          await g.sagAlle([
            ['wichtler', 'A little forge fire from the lantern. It\'s catching!'],
            ['brummbart', 'Fire! Real forge fire, I can smell it.'],
            ['brummbart', 'And my beard is thawing! I\'m free!'],
            ['brummbart', 'Santa needs something hot in his belly, little one. And my old pot is hanging right there.'],
          ]);
        },
        async kakao_kalt(g) { await kakaoKochen(g); },
        async waermflasche_kalt(g) { await g.sag('wichtler', 'Put it on the stove? Then the rubber would melt.'); },
        async eiszapfen(g) { await g.sag('wichtler', 'On the stove, the icicle would turn into a puddle. Much too hot.'); },
      },
    },
    {
      id: 'kessel', name: 'Water kettle', rechteck: [130, 76, 22, 12], geh: [148, 164],
      async ansehen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'A water kettle on the stove. The water is boiling.' : 'A water kettle. The water inside is frozen solid.'); },
      async benutzen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'Hot water. If only I had something to pour it into.' : 'Ice in the kettle. First the stove has to be burning.'); },
      mit: {
        async waermflasche_kalt(g) {
          if (!g.flag('ofen_warm')) return g.sag('wichtler', 'The water in the kettle is frozen itself.');
          g.tausche('waermflasche_kalt', 'waermflasche');
          g.setze('flasche_heiss');
          await g.sag('wichtler', 'In goes the hot water, and the cap goes back on. Good as new! Warmer than anything on this island.');
        },
        async waermflasche(g) { await g.sag('wichtler', 'It\'s already hot.'); },
      },
    },
    {
      id: 'topf', name: 'Pot of milk', rechteck: [174, 88, 22, 22], geh: [186, 164],
      async ansehen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'A pot of milk. Next to it, a tin of cocoa powder. It smells wonderful.' : 'A pot of milk and a tin of cocoa powder. The milk is half frozen.'); },
      async benutzen(g) { await kakaoKochen(g); },
      mit: {
        async kakao_kalt(g) { await kakaoKochen(g); },
        async kakao_heiss(g) { await g.sag('wichtler', 'It\'s still hot. Quick, take it outside!'); },
        async laterne_an(g) { await g.sag('wichtler', 'Heat milk with the lantern? By the time it\'s warm, it\'ll be Easter. That needs a stove.'); },
      },
    },
    { id: 'regal', name: 'Shelf', rechteck: [204, 36, 50, 64], ansehen: 'Old star charts, scrolls and a brass instrument. One chart says: "Drawn in July."' },
    { id: 'poster', name: 'Sky picture', rechteck: [30, 28, 26, 30], ansehen: 'A picture of the sky. A few stars, connected with lines. Underneath it says: "The Spoon".' },
    { id: 'fenster', name: 'Window', rechteck: [94, 24, 28, 34], ansehen: 'Fog outside. And the sleigh. Santa is shivering so hard that the whole sleigh is shaking.' },
    {
      id: 'treppe', name: 'Dome', rechteck: [262, 16, 54, 136], geh: [280, 162], ausgang: 'kuppel', eingang: 'sternwarte',
      async darf(g) {
        if (g.geloest('brummbart')) return true;
        await g.sag('wichtler', 'The dome is up there. But I can\'t just climb into other people\'s domes while the owner is asleep.');
        return false;
      },
    },
    { id: 'tuer', name: 'Ice island', rechteck: [0, 48, 24, 100], geh: [14, 162], ausgang: 'eisinsel', eingang: 'sternwarte' },
  ],
};

async function brummbartWecken(g) {
  const n = g.zustand.flags.brummbart_weck || 0;
  g.setze('brummbart_weck', n + 1);
  if (n === 0) {
    await g.sag('brummbart', 'Hmm. Mmm.');
    return g.sag('wichtler', 'He isn\'t really waking up.');
  }
  g.zustand.flags.brummbart_wach_bis = g.zustand.spielzeit + 60;
  await g.sag('brummbart', 'Whoever wakes an elf must know how to greet him.');
  const opt = [['abend', '"Good evening."'], ['weihnacht', '"Merry Christmas!"']];
  if (g.hat('t_losung')) opt.push(['losung', '"Those who give grow rich."']);
  opt.push(['nichts', 'Better say nothing.']);
  const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
  g.zustand.flags.brummbart_wach_bis = 0;
  if (k === 'losung') return losungRichtig(g);
  const vorweg = k !== 'nichts' ? nochmalGefragt(g, `gruss_${k}`) : null;
  if (vorweg) await g.sag('brummbart', vorweg);
  if (k === 'abend') await g.sag('brummbart', 'The evening is already over.');
  else if (k === 'weihnacht') await g.sag('brummbart', 'Christmas. I haven\'t celebrated that in a long time.');
  else await g.sag('brummbart', ZUFALL(['Hmm. Mmm.', 'Mmm. Then let me sleep.']));
  if (n >= 4 && !g.hat('t_losung')) await g.sag('brummbart', 'Greetings are older than you, little one. Older than me, even. Look for an old one.');
  if (!g.hat('t_losung') && !g.flag('gruss_tipp') && g.fipsDabei()) {
    g.setze('gruss_tipp');
    await g.sag('fips', 'An old greeting? We\'re carrying around an old book, you know.');
  }
}

async function losungRichtig(g) {
  g.loese('brummbart');
  klang.geschafft();
  await g.sagAlle([
    ['wichtler', 'Those who give grow rich.'],
    ['brummbart', 'And those who are rich, give.'],
    ['brummbart', 'That\'s how we used to greet each other in the workshop. Who are you?'],
    ['wichtler', 'Elfie. And this is Pip. And Santa is sitting outside in the sleigh.'],
    ['brummbart', 'Santa? Here? The poor fellow is blue with cold.'],
    ['brummbart', 'And my stove is out. I haven\'t lit it in years. I don\'t have any fire left.'],
    ['brummbart', 'And I can\'t get up, either. My beard is frozen to the chair.'],
  ]);
}

async function brummbartGespraech(g) {
  await g.sag('brummbart', ZUFALL(['Well, little one?', 'Hmm? I wasn\'t sleeping. Just thinking.']));
  for (;;) {
    const opt = [['heim', g.hat('t_reim') ? 'Once more: how do we find our way home?' : 'How do we find our way home?']];
    if (!g.flag('ofen_warm')) opt.push(['bart', 'Can\'t you get up?']);
    if (g.flag('ofen_warm') && !g.geloest('kakao')) opt.push(['kalt', 'What helps against the cold?']);
    if (!g.geloest('beschlagen')) opt.push(['polka', 'Our reindeer is limping.']);
    opt.push(PLAUSCH_OPTION);
    opt.push(['tschuess', 'Back soon!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'brummbart'); continue; }
    // Wer dasselbe noch einmal fragt, bekommt es noch einmal, aber nicht ohne Kommentar
    const vorweg = nochmalGefragt(g, `bb_${k}`);
    if (vorweg) await g.sag('brummbart', vorweg);
    if (k === 'heim') {
      await g.sagAlle([
        ['brummbart', 'Without a compass? Only by the stars. Through the telescope, up in the dome.'],
        ['brummbart', 'But the lens is cracked, and the dome is stuck. I haven\'t looked up in thirty years.'],
        ['brummbart', 'And then there\'s the old rhyme. Listen closely.'],
        ['brummbart', `${REIM[0]} ${REIM[1]}`],
        ['brummbart', `${REIM[2]} ${REIM[3]}`],
        ['brummbart', 'And remember: the Sleigh constellation is always right next to the North Pole. That\'s where every sleigh is headed.'],
      ]);
      if (!g.hat('t_reim')) g.gib('t_reim');
    } else if (k === 'bart') {
      await g.sag('brummbart', 'My beard is frozen to the chair. If it gets warm in here, I\'m free. But I don\'t have any fire left.');
    } else if (k === 'kalt') {
      await g.sag('brummbart', 'Something hot in the belly. Brown, sweet, steaming. But outside, it\'s forty below zero. Hot things don\'t stay hot for long out there.');
    } else if (k === 'polka') {
      await g.sag('brummbart', 'A reindeer without a shoe flies crooked. Find the shoe, and I\'ll see what these old hands can still do. I used to shoe all the reindeer.');
    }
  }
}

async function kakaoKochen(g) {
  if (!g.flag('ofen_warm')) return g.sag('wichtler', 'The milk is half frozen. Without fire, it won\'t work.');
  if (g.geloest('kakao')) return g.sag('wichtler', 'Santa already had cocoa. His tummy can\'t hold any more.');
  if (g.hat('kakao_heiss')) return g.sag('wichtler', 'I already have hot cocoa. Quick, take it outside!');
  if (g.hat('kakao_kalt')) g.tausche('kakao_kalt', 'kakao_heiss'); else g.gib('kakao_heiss');
  g.zustand.timer.kakao = g.zustand.spielzeit + KAKAO_SEKUNDEN;
  g.zustand.timer.kakaoWarnung = false;
  if (!g.flag('kakao_erklaert')) {
    g.setze('kakao_erklaert');
    await g.sag('wichtler', 'Milk, cocoa, stir. It has to be hot when it gets there. It\'s forty below zero outside.');
  } else await g.sag('wichtler', 'Heated up again. No detours this time.');
}

// ---------- Ort: Kuppel ----------

function kuppelK(g) {
  if (!g.geloest('kuppel')) return 0;
  const seit = g.zustand.flags.kuppel_seit;
  if (seit === undefined) return 1;
  return Math.min(1, (g.zustand.spielzeit - seit) / 2.5);
}

const kuppel = {
  name: 'Dome',
  hintergrund: ORTE4.kuppel.hintergrund,
  laufen: [20, 148, 300, 174],
  eingaenge: { sternwarte: [288, 164, 'links'], start: [200, 164] },
  ohneFips: (g) => g.flag('fips_unten'),
  fipsRuf: () => [296, 60], // Fips wartet unten an der Treppe
  hinten(x, g, t) {
    const k = kuppelK(g);
    if (k > 0) ORTE4.kuppel.spaltOffen(x, k, t);
    ORTE4.kuppel.fernrohrBild(x, g.flag('linse_drin'), t);
    if (g.geloest('kuppel')) {
      const [wx, wy] = L.kuppel.welle;
      const a = k < 1 ? t * 8 : 0.6;
      R(x, '#c9962a', wx - 1, wy - 1, 3, 3);
      linie(x, '#c9962a', wx, wy, wx + Math.round(Math.cos(a) * 9), wy + Math.round(Math.sin(a) * 9));
      R(x, '#7a4a2a', wx + Math.round(Math.cos(a) * 9) - 1, wy + Math.round(Math.sin(a) * 9) - 1, 3, 3);
    }
  },
  async betreten(g) {
    if (!g.flag('kuppel_gesehen')) {
      g.setze('kuppel_gesehen');
      await g.sag('fips', 'A giant telescope! And everything is closed. Like inside a nutshell.');
    }
  },
  flaechen: [
    {
      id: 'fernrohr', name: 'Telescope', rechteck: [124, 44, 104, 92], geh: [150, 166], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', `A huge brass telescope. At the bottom is the eyepiece to look through. ${g.flag('linse_drin') ? 'My ice lens is in it.' : 'The lens is missing. Its pieces are lying on the floor.'}`);
      },
      async benutzen(g) { await fernrohrGucken(g); },
      mit: {
        async eislinse(g) {
          if (g.flag('linse_drin')) return g.sag('wichtler', 'There\'s already one in there.');
          g.nimm('eislinse');
          g.setze('linse_drin');
          g.zustand.timer.linse = g.zustand.spielzeit + LINSE_SEKUNDEN;
          klang.aufheben();
          await g.sag('wichtler', 'It fits! A lens made of ice.');
          await g.sag('wichtler', 'Quick, look! Ice doesn\'t last long when I breathe on it this close.');
        },
        async eiszapfen(g) { await g.sag('wichtler', 'An icicle isn\'t a lens. It\'s too pointy.'); },
        async kurbel(g) { await g.sag('wichtler', 'The crank doesn\'t fit the telescope. There\'s nothing to turn on it.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Shine the light into the telescope? Then I\'d see the lantern instead of the stars.'); },
      },
    },
    {
      id: 'welle', name: 'Shaft', rechteck: [14, 80, 30, 30], geh: [42, 164], blick: 'links',
      async ansehen(g) { await g.sag('wichtler', g.geloest('kuppel') ? 'The shaft with the crank. The dome is open.' : 'A shaft with a big gear. It\'s connected to the dome somehow. In the middle, there\'s a small square hole.'); },
      async benutzen(g) { await g.sag('wichtler', g.geloest('kuppel') ? 'It stays like this. Open is good.' : ZUFALL(['It won\'t budge. Not with bare hands, anyway.', 'Somehow it has to turn. My fingers are too short for that square hole.'])); },
      mit: {
        async kurbel(g) {
          g.nimm('kurbel');
          g.loese('kuppel');
          g.zustand.flags.kuppel_seit = g.zustand.spielzeit;
          klang.surren();
          await g.sag('wichtler', 'It fits! Apparently music boxes and observatories are made by the same blacksmith.');
          await g.warte(1.5);
          klang.surren();
          await g.sag('wichtler', 'Creak. The dome is opening! Stars!');
        },
        async gluekshammer(g) { await g.sag('wichtler', 'Hammering won\'t help. Turning will.'); },
      },
    },
    {
      id: 'spalt', name: 'Dome slit', rechteck: [204, 0, 38, 42],
      async ansehen(g) { await g.sag('wichtler', g.geloest('kuppel') ? 'The slit is open. Cold air and stars. The fog is below us.' : 'The slit in the dome. Boarded shut. To see the stars, the dome has to open.'); },
      async benutzen(g) { await g.sag('wichtler', g.geloest('kuppel') ? 'Much too high. But open.' : 'Much too high. And the boards won\'t move even an inch.'); },
    },
    { id: 'scherben', name: 'Broken pieces', rechteck: [144, 148, 28, 12], ansehen: 'The pieces of the old lens. Nobody can put those back together. Not even Sugarplum with dough.' },
    { id: 'treppe', name: 'Stairs', rechteck: [284, 70, 36, 90], geh: [296, 164], ausgang: 'sternwarte', eingang: 'kuppel' },
  ],
};

async function fernrohrGucken(g) {
  if (!g.flag('linse_drin')) {
    g.setze('linse_fehlt_gesehen');
    return g.sag('wichtler', 'Look through it? There\'s no lens in there. Just a hole. The pieces are lying on the floor.');
  }
  if (!g.geloest('kuppel')) return g.sag('wichtler', 'All I see are boards. The dome is closed.');
  if (g.hat('laterne_an')) {
    g.setze('blendet');
    await g.sag('wichtler', 'The lantern is reflected in the ice lens. All I see is the lantern, not a single star.');
    if (g.fipsDabei() && !g.flag('blendet_tipp')) {
      g.setze('blendet_tipp');
      await g.sag('fips', 'And without the lantern, it\'s pretty dark up here.');
    }
    return;
  }
  himmelZeigen(g);
  const neu = !g.hat('t_sternbilder');
  if (neu) {
    g.gib('t_sternbilder', true);
    g.loese('fernrohr');
  }
  await g.sagAlle([
    ['wichtler', 'Stars! Hundreds of them! And there, a constellation shaped like a bell. But upside down!'],
    ['wichtler', 'A Fir Tree, a Hat, and a Sleigh. At the very top right.'],
  ]);
  if (neu && g.fipsDabei()) await g.sag('fips', 'Remember which way up the Bell is!');
}

function himmelZeigen(g) {
  g.overlay = {
    art: 'himmel',
    zeiger: true,
    klick(g2) { g2.overlay = null; },
    hover: () => null,
    zeichne(x, g2, t) {
      x.save(); x.globalAlpha = 0.92; R(x, '#05060c', 0, 0, W, H + 22); x.restore();
      kreis(x, '#3a2a16', 160, 88, 82);
      kreis(x, '#0c1024', 160, 88, 78);
      for (let k = 0; k < 70; k++) {
        const a = k * 2.4, rr = (k * 37) % 76;
        P(x, k % 4 ? '#8a92b0' : '#fff8d0', 160 + Math.round(Math.cos(a) * rr), 88 + Math.round(Math.sin(a) * rr));
      }
      for (const [name, [cx, cy]] of Object.entries(WINTER)) {
        sternbild(x, name, 160 + (cx - 2) * 30, 88 + (cy - 2) * 30, true, 1.6, t);
      }
      // Tropfen am Rand, wenn die Linse bald schmilzt
      const rest = (g2.zustand.timer.linse || 0) - g2.zustand.spielzeit;
      if (rest < 20) for (let i = 0; i < 5; i++) P(x, '#a8d0ea', 120 + i * 20, 160 - Math.round(((t * 20 + i * 7) % 10)));
    },
    texte() {
      const tx = Object.entries(WINTER).map(([name, [cx, cy]]) => ({
        text: STERNBILDER[name].name, x: 160 + (cx - 2) * 30, y: 88 + (cy - 2) * 30 + 20, groesse: 5, farbe: '#8a9ad0', rand: false, fett: false,
      }));
      tx.push({ text: 'Click to go back', x: 160, y: 176, groesse: 5.5, farbe: '#c8bca8', rand: false, fett: false });
      return tx;
    },
  };
}

// ---------- Ort: Nordpol (Schluss) ----------

const nordpol = {
  name: 'Courtyard at the North Pole',
  hintergrund: () => ORTE4.nordpol.hintergrund(ORTE2.hof.hintergrund()),
  laufen: [130, 164, 200, 174],
  eingaenge: { start: [150, 170, 'links'] },
  hinten(x, g, t) {
    const N = L.nordpol;
    x.drawImage(ORTE4.schlitten('warm', false), N.schlitten[0], N.schlitten[1]);
    ORTE4.laterneBild(x, N.schlitten[0] + 125, N.schlitten[1] + 22, true);
    ORTE4.schein(x, N.schlitten[0] + 130, N.schlitten[1] + 28, 36, 22, '#ffd890');
    x.drawImage(ORTE4.polka('steht', false), N.polka[0], N.polka[1]);
    x.drawImage(ORTE2.hof.frost(false), N.frost[0] - 14, N.frost[1] - 43);
  },
  figuren(g, t) {
    const N = L.nordpol;
    return [
      { y: N.knorz[1], mal: () => zeichneFigur(g.welt.x, 'knorz', 'rechts', 0, ...N.knorz) },
      { y: N.marzipa[1], mal: () => zeichneFigur(g.welt.x, 'marzipa', 'rechts', 0, ...N.marzipa) },
      { y: N.amboss[1], mal: () => zeichneFigur(g.welt.x, 'amboss', 'rechts', 0, ...N.amboss) },
    ];
  },
  // Die Spieluhr läuft auch auf dem Endbildschirm weiter (g.t nicht): Der Schnee fällt dort weiter.
  vorn(x) { schneefall(x, jetztMs() / 1000); },
  async betreten(g) {
    await g.sagAlle([
      ['knorz', 'Elfie. You steered the sleigh. Without permission.'],
      ['wichtler', 'I...'],
      ['knorz', 'Approved. I had to make up a form for admitting I was wrong.'],
      ['knorz', 'And the mouse can stay. I put him down as family.'],
      ['marzipa', 'I baked star cookies! With cinnamon!'],
      ['amboss', 'My lucky hammer! And the runner held!'],
      ['wichtler', 'We\'re supposed to give this back to you. From Grumblebeard. He says: those who give grow rich.'],
      ['amboss', 'Grumblebeard is still alive? Ha ha ha!'],
      ['frost', 'I saw everything. And I won\'t forget it. It\'s nighttime, after all.'],
      ['weihnachtsmann', 'Elfie, next year you\'re up front with me. You steer. I\'ll sort the socks.'],
      ['fips', 'And in the back? Is there a seat belt?'],
      ['weihnachtsmann', 'Yes, Pip. It goes around you, not just your hat.'],
    ]);
    g.nimm('gluekshammer');
    const min = Math.round(g.zustand.spielzeit / 60);
    const anzahl = Object.keys(g.zustand.geloest).length;
    g.ende({
      titel: 'Merry Christmas!',
      zeilen: [
        `Chapter four played: ${min} minutes`,
        `Puzzles solved: ${anzahl} of ${RAETSEL_ANZAHL}`,
        '',
        'Elfie steered the sleigh home.',
        'The End. Thank you for playing!',
      ],
    });
  },
  flaechen: [],
};

// ---------- Hinweise ----------

const routeBereit = (g) => g.hat('zuegel') && g.geloest('beschlagen') && g.flag('leuchtfeuer') && g.hat('t_sternbilder') && g.hat('t_reim');

const TIPPS = [
  ['route2', (g) => routeBereit(g) && (g.zustand.flags.route_versuche || 0) > 0, [
    'The map and the sky don\'t match.',
    (g) => (g.flag('karte_gedreht') ? 'The disc is turned. Now just: the Bell on our left, right over the Fir Tree, never over the Hat.' : 'Grumblebeard said something about summer. Turn the star disc until the Bell looks the way it does in the sky.'),
    'The Bell on our left, right over the Fir Tree, never over the Hat. And the little sun belongs at the bottom.',
  ]],
  ['route', routeBereit, ['Everything is ready. Into the sleigh!', 'Click on the sleigh. Then lay the path on the star map.']],
  ['kakao_kalt', (g) => g.hat('kakao_kalt'), ['Cold cocoa is ice with flavor.', 'Heat it up again in the pot on the stove. And then go straight to Santa.']],
  ['kakao', (g) => g.hat('kakao_heiss'), ['Quick, before it gets cold!', 'Out to Santa at the sleigh. Double-clicking the door is faster.']],
  ['beschlagen', (g) => g.flag('hufeisen_bei_brummbart'), ['Polka is wriggling.', 'When does she always stand still? When she hears the bell!']],
  ['hufeisen2', (g) => g.hat('hufeisen'), ['Polka needs her horseshoe back.', (g) => (g.flag('ofen_warm') ? 'Grumblebeard used to shoe reindeer. Give him the horseshoe.' : 'Grumblebeard can shoe her. But first his beard has to thaw.')]],
  ['fernrohr', (g) => g.flag('linse_drin') && g.geloest('kuppel') && !g.geloest('fernrohr'), [
    'Quick, look before it drips.',
    (g) => (g.flag('blendet') && g.hat('laterne_an') ? 'The lantern is too bright. Give it to me, I\'ll wait downstairs with Grumblebeard.' : 'Look through the telescope! And remember which way up the Bell is.'),
  ]],
  ['linse_rein', (g) => g.hat('eislinse') && !g.geloest('fernrohr'), ['A lens made of ice! Where does it go?', 'Into the telescope, up in the dome. And then be quick.']],
  ['eislinse', (g) => g.hat('eiszapfen') && !g.geloest('fernrohr'), [
    'An icicle is too pointy for a lens.',
    (g) => (g.hat('waermflasche') ? 'Melt it a little. With something warm. The hot water bottle!' : (g.flag('ofen_warm') ? 'Melt it a little. The hot water bottle is cold, but there\'s hot water at the kettle on the stove.' : 'Melt it a little. With something warm. But everything here is cold, even Grumblebeard\'s stove.')),
  ]],
  ['leuchtfeuer', (g) => g.hat('zuegel') && !g.flag('leuchtfeuer'), ['Polka won\'t fly into the dark.', 'Hang the lantern on the front of the sleigh. You\'re the driver now, you\'re allowed to.']],
  ['ofen', (g) => g.geloest('brummbart') && !g.flag('ofen_warm'), ['Grumblebeard doesn\'t have any fire left.', 'We brought some with us. All the way from the forge.']],
  ['kakao0', (g) => g.flag('ofen_warm') && !g.geloest('kakao'), ['Santa is freezing.', 'It has to be hot when it gets there. The pot is hanging next to the stove.']],
  ['hufeisen', (g) => g.geloest('landung') && !g.geloest('hufeisen'), ['Polka is limping. The horseshoe is lying in the snow.', 'Iron. What trembles near iron? The compass in the lucky hammer!']],
  ['reim', (g) => g.geloest('brummbart') && !g.hat('t_reim'), ['How do we find our way home without a compass?', 'Ask Grumblebeard about the way home.']],
  ['kuppel', (g) => g.geloest('brummbart') && !g.geloest('kuppel'), ['The dome is stuck. The shaft needs a crank.', 'We had a crank once before. Right at the beginning.']],
  ['eiszapfen', (g) => g.geloest('brummbart') && !g.geloest('fernrohr') && !g.hat('eislinse') && !g.flag('linse_drin'), ['The telescope doesn\'t have a lens. But there\'s something see-through hanging outside.', 'The icicles on the gutter. Too high? The candy cane has a hook.']],
  ['brummbart', (g) => g.geloest('landung') && !g.geloest('brummbart'), [
    'He wants to be greeted. In an old way.',
    (g) => (g.hat('t_losung') ? 'Tell him the old greeting from the Wish Book.' : 'At the very front of the Wish Book, there\'s something old written. Take a look.'),
  ]],
  ['landung', (g) => !g.geloest('landung'), ['Polka can\'t see anything. But she hears very well.', 'What does she love to hear most? The little bell!']],
];

const tipp = tippGeber(TIPPS);

// ---------- Kombinationen und Standardantworten ----------

// Ein Gegenstand auf etwas, das nichts damit anfangen kann: Beim ersten Versuch mit genau diesem
// Ding gibt es einen Satz, der zum Gegenstand passt, danach die allgemeinen (gemeinsam.js zählt mit).
const FALSCH4 = {
  laterne_an: [['wichtler', 'The lantern lights it up nicely. That\'s all it does.'], ['wichtler', 'Forge fire is precious. I won\'t waste it on that.'], ['wichtler', 'Light is good. Just not for that.']],
  gloeckchen: [['wichtler', 'Ding. Nothing happens. Except that it\'s very loud now.'], ['wichtler', 'Bells are for ears. That has none.']],
  zuckerstange: [['wichtler', 'A candy cane is a good hook. But there\'s nothing to hook there.'], ['wichtler', 'Sticky. And useless here.']],
  gluekshammer: [['wichtler', 'The needle in the handle doesn\'t even twitch.'], ['wichtler', 'Hammering at things won\'t make the night shorter.']],
  kurbel: [['wichtler', 'Nothing to turn there.'], ['wichtler', 'The crank wants a square hole. That isn\'t one.']],
  wunschbuch: [['wichtler', 'I flip through the Wish Book. Nobody wished for that.'], ['wichtler', 'The Wish Book has nothing to say about that.']],
  waermflasche_kalt: [['wichtler', 'A hot water bottle made of ice doesn\'t help anyone.'], ['wichtler', 'It clonks. Like a rock.']],
  waermflasche: [['wichtler', 'Warm and cozy. But not for that.']],
  kakao_heiss: [['wichtler', 'The cocoa is for Santa. And it\'s getting colder while I stand here.'], ['wichtler', 'No time for that. The cocoa is cooling.']],
  kakao_kalt: [['wichtler', 'Cold cocoa does nothing for that. Or for anyone.']],
  eiszapfen: [['wichtler', 'Poking things with an icicle. Very grown up, Elfie.'], ['wichtler', 'The icicle is dripping on my boots. Better not waste it.']],
  eislinse: [['wichtler', 'Careful with the lens. It\'s melting as it is.']],
  hufeisen: [['wichtler', 'A horseshoe belongs on a hoof. That isn\'t a hoof.']],
  zuegel: [['wichtler', 'The reins belong to the sleigh. And to me, apparently.']],
};

async function passtNicht4(g, item, flaeche, item2) {
  const eigen = flaeche && FALSCH4[item];
  const schluessel = flaeche && `falsch_${item}_${g.zustand.ort}:${flaeche.id}`;
  if (eigen && !g.gezaehlt(schluessel)) {
    g.zaehle(schluessel);
    const [wer, text] = ZUFALL(eigen);
    return g.sag(wer, text);
  }
  return passtNicht(g, item, flaeche, item2);
}

const kombinieren = {
  async 'eiszapfen+waermflasche'(g) {
    g.nimm('eiszapfen');
    g.gib('eislinse');
    g.loese('eislinse');
    await g.sag('wichtler', 'I\'ll melt it a little. Not too much. Round. Perfectly round. A lens made of ice!');
  },
  async 'eiszapfen+waermflasche_kalt'(g) { await g.sag('wichtler', 'The hot water bottle is a block of ice itself. Nothing will melt with that.'); },
  async 'eiszapfen+laterne_an'(g) { await g.sag('wichtler', 'Over the flame? Then it would be a puddle right away. This needs to be gentler.'); },
  async 'eiszapfen+gluekshammer'(g) { await g.sag('wichtler', 'Smash it? Then I\'d have lots of little icicles. That won\'t make a lens.'); },
  async 'wunschbuch+t_sternbilder'(g) {
    g.setze('sommer_tipp');
    await g.sag('wichtler', 'I\'m comparing the map and the sky. On the map, the Bell is the right way up. In the sky, it\'s upside down. And on the map, the Sleigh is at the bottom left.');
  },
  async 'wunschbuch+t_reim'(g) { await g.sag('wichtler', 'The rhyme matches the star map. Bell, Fir Tree, Hat, they\'re all on it.'); },
  async 'gluekshammer+hufeisen'(g) { await g.sag('wichtler', 'I can\'t nail it on. Reindeer feet are bigger than my hands. That needs someone who knows how.'); },
  async 'kakao_heiss+waermflasche_kalt'(g) { await g.sag('wichtler', 'The cocoa in the hot water bottle? Then Santa would taste like rubber.'); },
  async 'laterne_an+waermflasche_kalt'(g) { await g.sag('wichtler', 'By the time the lantern thaws the bottle, it\'ll be Easter.'); },
  async 'gloeckchen+laterne_an'(g) { await g.sag('wichtler', 'A bell with a light. Pretty. But Polka is not a moth.'); },
  async 'kakao_heiss+laterne_an'(g) { await g.sag('wichtler', 'Keep the cocoa warm over the little flame? It would take all night.'); },
  async 'kakao_kalt+laterne_an'(g) { await g.sag('wichtler', 'Heat it over the lantern? That flame is far too small for a whole mug.'); },
  async 'laterne_an+wunschbuch'(g) { await g.sag('wichtler', 'Paper and fire. Grumblebeard would never forgive me. Neither would Santa.'); },
  async 'eislinse+laterne_an'(g) { await g.sag('wichtler', 'Hold the lens near the flame? It would be a puddle in a heartbeat.'); },
  async 'eislinse+wunschbuch'(g) { await g.sag('wichtler', 'Through the ice lens, the tiny letters are huge. And a little wet now.'); },
  async 'eiszapfen+zuckerstange'(g) { await g.sag('wichtler', 'A candy cane on ice. That\'s a dessert, not a solution.'); },
  async 'gloeckchen+hufeisen'(g) { await g.sag('wichtler', 'Clink. It sounds nice. But it doesn\'t get the shoe onto Polka.'); },
  async 'gluekshammer+kurbel'(g) { await g.sag('wichtler', 'The needle trembles at the crank. Iron. I knew that already.'); },
  async 'eislinse+waermflasche'(g) { await g.sag('wichtler', 'Any more warmth and my lens is gone. It\'s perfect as it is.'); },
  async 'kakao_kalt+waermflasche'(g) { await g.sag('wichtler', 'Hug the cold cocoa warm? That would take a very long time.'); },
  async 'wunschbuch+t_losung'(g) { await g.sag('wichtler', 'There it is, at the very front. "Those who give grow rich." Written in a very old hand.'); },
};

async function mitFigur(g, figurId, item) {
  if (item === 'laterne_an' && figurId === 'fips') {
    if (g.zustand.ort !== 'kuppel') return mutigMitLaterne(g);
    g.nimm('laterne_an');
    g.setze('fips_unten');
    return g.sag('fips', 'I\'ll take it downstairs and wait with Grumblebeard. With a light. Call me when you\'re done.');
  }
  if (item === 'gloeckchen' && figurId === 'fips') { klang.bimmel(); return g.sag('fips', 'Ding! I\'m awake, I\'m awake!'); }
  if (item === 'gloeckchen') return bimmeln(g);
  if (figurId === 'fips') {
    if (item === 'kakao_heiss') return g.sag('fips', 'It smells so good. But it\'s for Santa. Go, go!');
    if (item === 'kakao_kalt') return g.sag('fips', 'Cocoa ice? No thanks. My teeth are already chattering.');
    if (item === 'eiszapfen' || item === 'eislinse') return g.sag('fips', 'Cold! Don\'t you dare put that down my collar.');
    if (item === 'hufeisen') return g.sag('fips', 'For me? I have two feet, not four hooves.');
    if (item === 'zuegel') return g.sag('fips', 'Me, steer? I can\'t even see over the edge of the sleigh.');
  } else {
    if (item === 'kakao_heiss') return g.sag('wichtler', 'I could drink it myself. But Santa needs it much more.');
    if (item === 'waermflasche') return g.sag('wichtler', 'Mmm, warm. But I\'m not the one who\'s freezing the most.');
  }
  return mitFigurAllgemein(g, figurId, item);
}

// ---------- Takt ----------

// Die Zeit läuft nach Spielzeit ab, egal ob gerade jemand redet oder eine Auswahl offen ist.
// Die Sätze dazu reihen sich hinter die laufende Aktion (g.aktion wartet).
function takt(g) {
  const z = g.zustand;
  // Der Heimflug läuft als Ansicht. Ist sie zu (Escape), kommt sie gleich wieder: Es gibt sonst nichts zu tun.
  if (z.ort === 'flug' && !g.overlay && !g.beschaeftigt && !g.flag('heimflug_geschafft')) heimflugStarten(g);
  if (z.timer.kakao && g.hat('kakao_heiss')) {
    const rest = z.timer.kakao - z.spielzeit;
    if (rest < 8 && !z.timer.kakaoWarnung) {
      z.timer.kakaoWarnung = true;
      g.aktion(() => (g.hat('kakao_heiss') ? g.sag('wichtler', 'The cocoa is barely steaming anymore. Quick!') : null));
    }
    if (rest <= 0) {
      g.tausche('kakao_heiss', 'kakao_kalt');
      delete z.timer.kakao;
      g.aktion(() => g.sag('wichtler', 'Too late. The cocoa has gone cold. There\'s ice floating on top.'));
    }
  }
  if (z.timer.linse && g.flag('linse_drin')) {
    const rest = z.timer.linse - z.spielzeit;
    if (rest <= 0) {
      g.setze('linse_drin', false);
      delete z.timer.linse;
      if (g.overlay && g.overlay.art === 'himmel') g.overlay = null;
      if (z.ort === 'kuppel') g.aktion(() => g.sag('wichtler', 'Drip, drip. The ice lens has melted.'));
    }
  }
}

async function intro(g) {
  g.setze('intro_gesehen');
  g.schau('links');
  await g.sagAlle([
    ['weihnachtsmann', 'Brr. The compass is spinning like a top. The northern lights drive every compass crazy.'],
    ['wichtler', 'Anvil\'s too. The one in the hammer handle just points at the sleigh.'],
    ['fips', 'And the hot water bottle is a block of ice.'],
    ['wichtler', 'We have to go down. Somewhere.'],
    ['weihnachtsmann', 'Polka can\'t see anything. And neither can I.'],
  ]);
  g.hinweis('Chapter four: The Star Path. Stuck? Click on Pip.', 8);
}

// Nach dem Laden mitten in einer Zwischenszene: Szene neu abspielen.
// Halbe Zustände nach dem Neuladen reparieren.
async function fortsetzen(g) {
  const o = g.zustand.ort;
  if (o === 'flug' || o === 'nordpol') return g.ort.betreten(g);
  // Brummbart ist nach dem Beschlagen nicht mehr reingegangen: sonst bekommt man den Reim nie.
  if (g.flag('brummbart_draussen') && !g.flag('hufeisen_bei_brummbart') && !g.flag('abschied')) g.setze('brummbart_draussen', false);
  if (g.geloest('route')) return g.geheZu('flug', 'start');
  if (o === 'nebel' && g.geloest('landung')) return g.geheZu('eisinsel', 'landung');
}

export const kapitel4 = {
  nummer: 4,
  titel: 'The Star Path',
  ohneUhr: true,
  start: {
    ort: 'nebel', x: 186, y: 141,
    inventar: ['fips', 'gloeckchen', 'laterne_an', 'wunschbuch', 'waermflasche_kalt', 'gluekshammer', 'kurbel', 'zuckerstange'],
    flags: { fips_dabei: true, fips_gefunden: true },
  },
  gegenstaende,
  sprecher,
  orte: { nebel: nebelOrt, eisinsel, sternwarte, kuppel, flug, nordpol },
  kombinieren,
  passtNicht: passtNicht4,
  nochmalAngesehen,
  mitFigur,
  tipp,
  takt,
  intro,
  fortsetzen,
};

export { WINTER, SOMMER, START, ZIEL, zelleMitte, KNOEPFE };
