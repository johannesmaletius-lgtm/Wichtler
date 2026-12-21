// Kapitel 2: Wunschbuch und Kufe. Rätselkette siehe design/kapitel-2.json, Dialoge design/dialoge-kapitel-2.md.
import { R, P, kreis, ellipse } from '../engine/pixel.js';
import { LAGE, ORTE, zeichneFigur } from '../art/orte.js';
import { LAGE2, ORTE2 } from '../art/orte2.js';
import { klang } from '../engine/klang.js';
import { OPT, warte } from '../engine/spiel.js';
import { gegenstaende as gegenstaende1, sprecher as sprecher1 } from './kapitel1.js';
import { drechselbankOeffnen } from '../minispiele/drechseln.js';
import { ZUFALL, tippGeber, passtNicht, nochmalGefragt, nochmalAngesehen, mitFigur as mitFigurAllgemein, plaudern, PLAUSCH_OPTION, mutigMitLaterne } from './gemeinsam.js';

const L = LAGE2;

// ---------- Gegenstände und Themen ----------

const gegenstaende = {
  ...gegenstaende1,
  waermflasche: { name: 'Hot water bottle', symbol: 'waermflasche', ansehen: 'Santa\'s hot water bottle. Still nice and warm. Warmer than anything out here.' },
  lametta: { name: 'Tinsel', symbol: 'lametta', ansehen: 'The most beautiful tinsel at the North Pole. It sparkles so much that I have to blink.' },
  wunschbuch_leer: { name: 'Wish Book (missing pages)', symbol: 'wunschbuch_leer', ansehen: 'The Wish Book. But pages are missing at the back. All the children from M to Z.' },
  wunschbuch: { name: 'Wish Book', symbol: 'wunschbuch', ansehen: 'The Wish Book. Complete. From Aaron to Zoe. A little ruffled, but Hoohoo took good care of it.' },
  schlittenzeichnung: { name: 'Sleigh drawing', symbol: 'schlittenzeichnung', ansehen: 'A drawing of the sleigh. The runner has a lovely curve at the front. Underneath it says: "Blueprint, do not lose!"' },
  laterne_an: { name: 'Burning lantern', symbol: 'laterne_an', ansehen: 'A whole lantern! Not just half a lantern anymore.' },
  salz: { name: 'Bag of salt', symbol: 'salz', ansehen: 'A bag of salt from Sugarplum. For pretzels. And for ice that won\'t go away.' },
  gluekshammer: { name: 'Lucky hammer', symbol: 'gluekshammer', ansehen: 'Anvil\'s lucky hammer. Heavy. There\'s a little compass in the handle. The needle trembles when you move it.' },
  tee_heiss: { name: 'Hot tea', symbol: 'tee_heiss', ansehen: 'Hot tea from Sugarplum\'s kettle. It\'s steaming. For now.' },
  tee_kalt: { name: 'Cold tea', symbol: 'tee_kalt', ansehen: 'Cold tea. Water in a bad mood.' },
  drechselteile: { name: 'Turned wooden parts', symbol: 'drechselteile', ansehen: 'A handle, a strut and a peg. Turned by me, on a real lathe. They still smell of fresh wood.' },
  kufe: { name: 'Sleigh runner', symbol: 'kufe', ansehen: 'The new runner. With a curve at the front, just like in the drawing. It\'s shining.' },
  t_baum: { name: 'Topic: Frozen tree', symbol: 't_baum', thema: true, ansehen: 'The tinsel on the Christmas tree in the courtyard is frozen solid. And Hoohoo loves sparkly things.' },
  t_eulennest: { name: 'Topic: Owl\'s nest', symbol: 't_eulennest', thema: true, ansehen: 'Hoohoo\'s nest up in the rafters. All sorts of things sparkle up there. Spoons, buttons, and pages from the Wish Book.' },
};

// ---------- Huhu, Herr Frost, Amboss ----------

const FLUG = 7.7;
// So lange (Spielzeit) traut Huhu der Ecke nicht, nachdem man sie mit dem Lametta erwischt hat:
// ein Viertel der Zeit zwischen zwei Uhrschlägen.
const MISSTRAUEN = () => OPT.uhr / 4;

function huhuLage(g) {
  if (g.flag('lametta_ecke')) return { modus: 'ecke', x: L.archiv.huhuEcke[0], y: L.archiv.huhuEcke[1] };
  const t = g.seitSchlag();
  if (g.zustand.letzterSchlag > 0 && t >= 0.3 && t < 0.3 + FLUG) {
    const p = (t - 0.3) / FLUG;
    const x = L.archiv.huhuBuch[0] + Math.sin(p * Math.PI * 2) * 128;
    const y = 84 - Math.sin(p * Math.PI) * 46 - Math.abs(Math.sin(p * Math.PI * 6)) * 6;
    return { modus: 'fliegt', x, y, rechts: Math.cos(p * Math.PI * 2) > 0 };
  }
  return { modus: 'buch', x: L.archiv.huhuBuch[0], y: L.archiv.huhuBuch[1] };
}

function frostPos(g) {
  if (frostGang) return frostGang;
  return g.flag('frost_schatten') ? L.hof.frostSchatten : L.hof.frostBaum;
}
let frostGang = null;
function frostVerwirrt(g) { return (g.zustand.flags.frost_verwirrt_bis || 0) > g.zustand.spielzeit; }

function ambossPause(g) { return g.geloest('tee'); }

const sprecher = {
  ...sprecher1,
  frost: { name: 'Mister Frost', farbe: '#bfe6ff', pos: (g) => [frostPos(g)[0], frostPos(g)[1] - 50] },
  huhu: {
    name: 'Hoohoo', farbe: '#e8c890',
    pos: (g) => { const h = huhuLage(g); return [h.x, h.y - 24]; },
  },
  amboss: { name: 'Anvil', farbe: '#ffb070', pos: () => [L.schmiede.schmied[0], 104] },
};

// ---------- Büro ----------

const buero = {
  name: 'Santa\'s office',
  hintergrund: ORTE.buero.leer,
  laufen: [96, 152, 290, 172],
  eingaenge: { hof: [282, 164, 'links'], start: [110, 164, 'rechts'] },
  hinten(x, g, t) {
    ORTE.buero.hinten(x, g, t);
    const schlaeft = g.flag('wm_schlaeft');
    x.drawImage(ORTE2.buero.weihnachtsmann(schlaeft), ...L.buero.wm);
    if (!g.flag('flasche_genommen')) ORTE2.buero.flasche(x, L.buero.flasche[0], L.buero.flasche[1]);
    if (schlaeft) {
      const k = (t * 0.8) % 1;
      const zx = 214 + Math.round(k * 10), zy = 96 - Math.round(k * 16);
      x.save(); x.globalAlpha = 1 - k;
      R(x, '#f4efe6', zx, zy, 4, 1); P(x, '#f4efe6', zx + 2, zy + 1); P(x, '#f4efe6', zx + 1, zy + 2); R(x, '#f4efe6', zx, zy + 3, 4, 1);
      x.restore();
    }
    if (g.flag('buch_da')) {
      R(x, '#6a1e2a', 186, 132, 16, 5); R(x, '#f4efe6', 187, 131, 14, 2);
    }
    if (g.flag('kufe_da')) ORTE2.schmiede.kufeBild(x, 150, 160, true);
  },
  async betreten(g) {
    if (g.flag('wm_schlaeft') && g.geloest('mittagsschlaf')) {
      g.setze('wm_schlaeft', false);
      await g.sagAlle([
        ['weihnachtsmann', 'Mmm. Huh? What? Did I miss something?'],
        ['wichtler', 'No. Nothing at all. Definitely not.'],
        ['weihnachtsmann', 'Strange. My tummy is so cold.'],
      ]);
    }
  },
  flaechen: [
    {
      id: 'flasche', name: 'Hot water bottle', rechteck: [190, 136, 22, 15], geh: [176, 164], blick: 'rechts', wenn: (g) => !g.flag('flasche_genommen'),
      ansehen: 'A hot water bottle on Santa\'s tummy. It\'s steaming a little.',
      async benutzen(g) {
        if (!g.flag('wm_schlaeft')) return g.sag('weihnachtsmann', 'That stays here. Without my hot water bottle, my tummy freezes.');
        g.setze('flasche_genommen');
        g.gib('waermflasche');
        g.loese('mittagsschlaf');
        await g.sag('wichtler', 'I\'ll bring it back. Definitely. Almost.');
      },
    },
    {
      id: 'weihnachtsmann', name: 'Santa', rechteck: [172, 90, 60, 62], geh: [160, 164], blick: 'rechts',
      ansehen: 'Santa. Scarf up to his nose, blanket up to his tummy. He yawns every ten seconds.',
      async benutzen(g) {
        if (g.geloest('abschluss')) return abschlussSzene(g);
        if (g.flag('wm_schlaeft')) return g.sag('weihnachtsmann', ZUFALL(['Mmm. Five more minutes.', 'A horse. The same horse. Three times.']));
        if (g.hat('wunschbuch') && g.hat('kufe')) return abschluss(g);
        await wmGespraech(g);
      },
      mit: {
        async lebkuchen(g) {
          if (g.flag('wm_schlaeft')) return g.sag('wichtler', 'He\'s asleep. I\'ll be right back.');
          // Einschlafen geht erst, wenn Wichtler weiß, wozu: Er muss vorher nach der Wärmflasche
          // gefragt haben („ich schlafe erst nach dem Essen“). Sonst hebt der Weihnachtsmann den
          // Lebkuchen für später auf, und Wichtler behält ihn.
          if (!g.flag('wm_flasche_gefragt')) {
            return g.sagAlle([
              ['weihnachtsmann', 'Gingerbread! A crooked one. The crooked ones taste the best.'],
              ['weihnachtsmann', 'But I\'ll eat it after work. So, what is it you want from me, Elfie?'],
            ]);
          }
          // Erst den ganzen Zustand ändern, dann reden: Wer mitten im Satz neu lädt, verliert nichts.
          g.nimm('lebkuchen');
          g.setze('wm_schlaeft');
          g.speichern();
          await g.sagAlle([
            ['weihnachtsmann', 'Gingerbread! A crooked one. The crooked ones taste the best.'],
            ['weihnachtsmann', 'Mmm, tasty. And now, just for a moment, I\'ll close my eyes.'],
          ]);
          await g.warte(0.8);
          await g.sag('weihnachtsmann', 'Mmm. Five more minutes.');
          if (g.fipsDabei()) await g.sag('fips', 'He\'s asleep! Now\'s our chance.');
        },
        async wunschbuch(g) { await uebergeben(g); },
        async kufe(g) { await uebergeben(g); },
        async wunschbuch_leer(g) {
          if (g.flag('wm_schlaeft')) return g.sag('wichtler', 'He\'s asleep. I\'ll be right back.');
          await g.sag('weihnachtsmann', 'The Wish Book! But pages are missing. All the children from M to Z. Half the world!');
        },
        async waermflasche(g) {
          if (g.flag('wm_schlaeft')) return g.sag('wichtler', 'Put it back? But I still need it.');
          await g.sag('weihnachtsmann', 'Is that my hot water bottle? Oh, keep it for now. I have my blanket.');
        },
        async t_baum(g) { await g.sag('weihnachtsmann', 'The tinsel freezes every year. And every year, Hoohoo is happy when it thaws.'); },
        async t_eulennest(g) { await g.sag('weihnachtsmann', 'Hoohoo\'s nest! My reading glasses are up there too. Since nineteen eighty-seven.'); },
        async lametta(g) {
          if (g.flag('wm_schlaeft')) return g.sag('wichtler', 'He\'s asleep. I\'ll be right back.');
          await g.sag('weihnachtsmann', 'The tinsel from the courtyard tree? Oh, it sparkles. Somebody around here would give a lot for that.');
        },
        async salz(g) { await g.sag('weihnachtsmann', g.flag('wm_schlaeft') ? 'Mmm. Salty dreams.' : 'Salt? My doctor says I shouldn\'t. My cook says I should. I listen to the cook.'); },
        async gluekshammer(g) { await g.sag('weihnachtsmann', g.flag('wm_schlaeft') ? 'Mmm. Five more minutes.' : 'That\'s Anvil\'s lucky hammer! Don\'t let him see you with it. He\'ll hug you. Very hard.'); },
        async tee_heiss(g) { await g.sag('weihnachtsmann', g.flag('wm_schlaeft') ? 'Mmm. Tea.' : 'Tea? For me? No, no. Whoever you brewed that for needs it more.'); },
        async drechselteile(g) { await g.sag('weihnachtsmann', g.flag('wm_schlaeft') ? 'Mmm. Five more minutes.' : 'Beautiful work. But bring them to Anvil. I only break things like that.'); },
        async schlittenzeichnung(g) { await g.sag('weihnachtsmann', g.flag('wm_schlaeft') ? 'Mmm. Five more minutes.' : 'My sleigh! Drawn by me. In eighteen hundred and something. The curve at the front was my idea.'); },
        async laterne_an(g) { await g.sag('weihnachtsmann', g.flag('wm_schlaeft') ? 'Mmm. Too bright.' : 'Careful with that flame near my beard. It took me three hundred years to grow.'); },
      },
      async mitSonst(g) {
        if (g.flag('wm_schlaeft')) return g.sag('weihnachtsmann', ZUFALL(['Mmm. Five more minutes.', 'Mmm. No presents before Christmas.', 'A horse. The same horse. Three times.']));
        const n = g.zaehle('wm_mitsonst');
        if (n >= 3) return g.sag('weihnachtsmann', ZUFALL(['Elfie, I\'m flattered. But my pockets are full.', 'You\'re handing me things like it\'s already Christmas.']));
        await g.sag('weihnachtsmann', ZUFALL(['What would I do with that, Elfie?', 'Very nice. Keep it. I\'m sure you\'ll need it.', 'Ho ho. No, thank you.']));
      },
    },
    {
      id: 'kamin', name: 'Fireplace', rechteck: [12, 52, 84, 70], ansehen: 'The fireplace. Three stockings are hanging on it. One has a hole. I\'m sure I sorted that one.',
      mit: {
        async laterne(g) { await g.sag('wichtler', 'I could light it here. But the fire is too low, and Santa would ask why I\'m poking around in his fireplace.'); },
        async waermflasche(g) { await g.sag('wichtler', 'It\'s warm enough already. The fire doesn\'t need help.'); },
        async tee_kalt(g) { await g.sag('wichtler', 'Warm up the tea at Santa\'s fireplace? It would take until next Christmas.'); },
      },
    },
    { id: 'karte', name: 'World map', rechteck: [118, 24, 74, 46], ansehen: 'The world map with tonight\'s route. It goes once around everything.' },
    {
      id: 'fenster', name: 'Window', rechteck: [232, 28, 54, 48],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('frost_schatten') ? 'The courtyard outside. Mister Frost is standing in the shade of the tower now.' : 'The courtyard outside. Mister Frost is standing by the Christmas tree, looking very serious.');
      },
    },
    { id: 'tuer', name: 'Courtyard', rechteck: [292, 46, 26, 76], geh: [284, 162], ausgang: 'hof', eingang: 'buero' },
  ],
};

async function wmGespraech(g) {
  await g.sag('weihnachtsmann', 'Yes, Elfie?');
  for (;;) {
    const opt = [];
    if (!g.geloest('mittagsschlaf')) opt.push(['flasche', 'Can I borrow your hot water bottle?']);
    opt.push(['was', 'What was I supposed to do again?']);
    opt.push(['huhu', 'Who has the Wish Book?']);
    if (!g.geloest('abschluss')) opt.push(['dritte', 'And what is the third thing?']);
    opt.push(PLAUSCH_OPTION);
    opt.push(['tschuess', 'Back soon!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'weihnachtsmann'); continue; }
    // Wer dasselbe zum zweiten Mal fragt, bekommt das zu hören, bevor er antwortet.
    const vorweg = nochmalGefragt(g, `wm_${k}`);
    if (vorweg) await g.sag('weihnachtsmann', vorweg);
    if (k === 'flasche') {
      g.setze('wm_flasche_gefragt');
      await g.sagAlle([
        ['weihnachtsmann', 'After my nap, maybe. But I only nap after I eat.'],
        ['weihnachtsmann', 'And Sugarplum is only baking to sell today. No crumbs for Santa.'],
      ]);
      if (g.gezaehlt('frage_wm_flasche') >= 3) await g.sag('weihnachtsmann', 'And no, asking a third time doesn\'t make me any hungrier.');
    } else if (k === 'was') {
      await g.sagAlle([
        ['weihnachtsmann', 'The Wish Book from the archive. And a new runner from Anvil, the blacksmith.'],
        ['weihnachtsmann', 'Bring both here. Then we\'ll talk about the third thing.'],
      ]);
      if (g.gezaehlt('frage_wm_was') >= 3) await g.sag('weihnachtsmann', 'Maybe I should tie a knot in your hat. That\'s how I remember things.');
    } else if (k === 'huhu') {
      await g.sag('weihnachtsmann', 'Hoohoo, the archive owl. She guards it. Much too well. Ask Mister Frost in the courtyard, he knows all about her.');
    } else if (k === 'dritte') {
      await g.sag('weihnachtsmann', ZUFALL(['One thing after another, Elfie. Otherwise you\'ll forget the first two.', 'The third thing comes third. That\'s why it\'s called the third thing.']));
    }
  }
}

async function uebergeben(g) {
  if (g.flag('wm_schlaeft')) return g.sag('wichtler', 'He\'s asleep. I\'ll be right back.');
  if (g.hat('wunschbuch') && g.hat('kufe')) return abschluss(g);
  if (g.hat('wunschbuch')) return g.sag('weihnachtsmann', 'The Wish Book! Complete! And the runner? Without a runner, we\'ll fly in circles.');
  await g.sag('weihnachtsmann', 'A new runner! Magnificent. And the Wish Book? Without the book, I don\'t know who gets what.');
}

async function abschluss(g) {
  g.nimm('wunschbuch');
  g.nimm('kufe');
  g.setze('buch_da');
  g.setze('kufe_da');
  g.loese('abschluss');
  klang.geschafft();
  await abschlussSzene(g);
}

// Die Schlussszene. Läuft nach dem Neuladen noch einmal (fortsetzen), falls sie unterbrochen wurde.
async function abschlussSzene(g) {
  await g.sagAlle([
    ['weihnachtsmann', 'Elfie. You have both?'],
    ['wichtler', 'And I only borrowed your hot water bottle.'],
    ['weihnachtsmann', 'Keep it. You\'ll need it.'],
    ['weihnachtsmann', 'Because, third: Polka, my lead reindeer, won\'t come out of the stable.'],
    ['weihnachtsmann', 'Without Polka, nobody can find the way. And it will be dark soon.'],
    ['fips', 'A reindeer. A big one?'],
    ['weihnachtsmann', 'The biggest. And the most stubborn.'],
  ]);
  const min = Math.round(g.zustand.spielzeit / 60);
  const anzahl = Object.keys(g.zustand.geloest).length;
  g.ende({
    zeilen: [
      `Time played: ${min} minutes`,
      `Puzzles solved: ${anzahl} of ${RAETSEL_ANZAHL}`,
      '',
      'The Wish Book and the runner are with Santa.',
      'Now all that\'s missing is Polka.',
    ],
  });
}

// ---------- Hof ----------

const hof = {
  name: 'Courtyard',
  hintergrund: ORTE2.hof.hintergrund,
  hinten: ORTE2.hof.hinten,
  laufen: [10, 140, 312, 174],
  eingaenge: {
    buero: [26, 160, 'rechts'], backstube: [89, 160, 'rechts'], archiv: [277, 158, 'links'], schmiede: [304, 162, 'links'], start: [150, 160],
  },
  figuren(g) {
    const [fx, fy] = frostPos(g);
    return [{ y: fy, mal: () => g.welt.x.drawImage(ORTE2.hof.frost(frostVerwirrt(g)), Math.round(fx - 14), Math.round(fy - 43)) }];
  },
  async betreten(g) {
    if (!g.flag('hof_gesehen')) {
      g.setze('hof_gesehen');
      await g.sag('fips', 'Brr. Out here, even the air freezes.');
    }
  },
  flaechen: [
    {
      id: 'frost', name: 'Mister Frost', geh: (g) => { const [fx, fy] = frostPos(g); return [fx - 20, Math.max(fy + 6, 152)]; },
      rechteck: (g) => { const [fx, fy] = frostPos(g); return [fx - 11, fy - 42, 22, 42]; },
      ansehen: 'Mister Frost, the snowman. He\'s been standing here for as long as I can remember. He says he was here before the courtyard.',
      async benutzen(g) { await frostGespraech(g); },
      mit: {
        async waermflasche(g) { await frostSchmilzt(g); },
        async laterne_an(g) { await frostSchmilzt(g); },
        async tee_heiss(g) { await frostSchmilzt(g); },
        async t_baum(g) { await g.sag('frost', 'Frozen solid, yes. You\'ll have to thaw it. But not next to me, little one.'); },
        async t_eulennest(g) { await g.sag('frost', 'Hoohoo\'s nest? It\'s so dark up there that not even the moon dares to go in.'); },
        async fips(g) { await g.sagAlle([['fips', 'Hello, Mister Frost! Are you cold?'], ['frost', 'Always. Luckily.']]); },
        async lebkuchen(g) { await g.sag('frost', 'I don\'t eat. I only have a carrot, and I need that.'); },
        async salz(g) { await g.sag('frost', 'Salt! Keep that away from me, little one. Salt is to a snowman what a hot bath is to a candle.'); },
        async lametta(g) { await g.sag('frost', 'Ah, it sparkles again. Don\'t show it to me too long. I\'ll want it myself.'); },
        async tee_kalt(g) { await g.sag('frost', 'Cold tea. Now that\'s a drink for a snowman. But no, thank you. It would make me slushy.'); },
        async gluekshammer(g) { await g.sag('frost', 'Out of the well at last. Anvil will cry again. Happier, this time.'); },
        async zuckerstange(g) { await g.sag('frost', 'A candy cane? I had one as a nose once. The birds ate it.'); },
        async wunschbuch(g) { await g.sag('frost', 'The Wish Book! Is there a page for snowmen? No? I thought so.'); },
      },
      async mitSonst(g) {
        if (frostVerwirrt(g)) return g.sag('frost', 'Oh. Who are you? Where am I? Why is there a tree here?');
        await g.sag('frost', ZUFALL(['A snowman can\'t do anything with that, little one.', 'I have no hands for that. Only sticks.', 'Hmm. If it doesn\'t melt and doesn\'t freeze, I don\'t understand it.']));
      },
    },
    {
      id: 'baum', name: 'Christmas tree', rechteck: [124, 22, 48, 102], geh: [148, 160],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('lametta_genommen') ? 'The Christmas tree. Without its tinsel, it looks a little bare.' : 'The Christmas tree in the courtyard. The tinsel sparkles. And it\'s as stiff as Stampwell.');
      },
      async benutzen(g) {
        if (g.flag('lametta_genommen')) return g.sag('wichtler', 'I already have the tinsel.');
        if (g.zaehle('baum_ziehen') === 1) return g.sag('wichtler', 'Frozen solid. I can\'t get it off without tearing it.');
        await g.sag('wichtler', ZUFALL(['Still frozen. Pulling harder would only break it.', 'Crunch. That was almost the tinsel. Better stop.']));
      },
      mit: {
        async waermflasche(g) {
          if (g.flag('lametta_genommen')) return g.sag('wichtler', 'I already have the tinsel.');
          // Ohne das Gespräch über Huhu und den Glitzer weiß Wichtler nicht, wozu das Lametta gut ist.
          if (!g.hat('t_baum')) {
            return g.sagAlle([
              ['wichtler', 'Thaw the tinsel? What for? It looks nice on the tree.'],
              ['wichtler', 'Unless someone around here really loves sparkly things. Then it would be different.'],
            ]);
          }
          if (!g.flag('frost_schatten')) {
            await g.sag('wichtler', 'Thawing it very carefully.');
            await frostSchmilzt(g);
            return;
          }
          await g.sag('wichtler', 'Thawing it very carefully.');
          await g.warte(0.6);
          g.setze('lametta_genommen');
          g.gib('lametta');
          g.loese('lametta');
          await g.sag('wichtler', 'Soft and warm. Like Pip after a tickle. And it sparkles like crazy.');
        },
        async laterne_an(g) { await g.sag('wichtler', 'Fire near the Christmas tree? Then there won\'t be a Christmas tree this year.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'That would just tear the tinsel. It has to thaw first.'); },
        async tee_heiss(g) { await g.sag('wichtler', 'Pour tea over the tree? Then the tinsel would freeze again, and it would smell like chamomile.'); },
        async salz(g) { await g.sag('wichtler', 'Salt on the Christmas tree? It\'s supposed to smell like pine, not like soup.'); },
        async fips(g) { await g.sag('fips', 'I could climb up there. But frozen tinsel stays frozen tinsel, even with me on top of it.'); },
        async lametta(g) { await g.sag('wichtler', 'Put it back? No. The tree has enough baubles.'); },
      },
    },
    {
      id: 'brunnen', name: 'Well', rechteck: [194, 72, 48, 56], geh: [218, 158],
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('eis') ? 'The well. The ice is slush now.' : 'A frozen well. A hammer handle is sticking out of the ice.');
      },
      async benutzen(g) {
        if (g.geloest('eis')) return g.sag('wichtler', 'Just slush now.');
        if (g.zaehle('brunnen_ziehen') === 1) return g.sag('wichtler', 'Frozen in. The well holds on to it like Stampwell holds on to his stamp.');
        await g.sag('wichtler', ZUFALL(['I pull and pull. The ice just laughs at me.', 'Not with bare hands. My fingers are freezing to it.', 'Somehow this ice has to give up. Pulling won\'t do it.']));
      },
      mit: {
        async salz(g) {
          g.nimm('salz');
          g.gib('gluekshammer', true);
          g.loese('eis');
          klang.surren();
          await g.sag('wichtler', 'Salt on top. It\'s crackling. The ice is getting slushy.');
          await g.warte(0.6);
          klang.aufheben();
          await g.sag('wichtler', 'Anvil\'s lucky hammer! Heavy. And there\'s a compass in the handle?');
          if (g.fipsDabei()) await g.sag('fips', 'A hammer with a compass. So you never get lost while hammering.');
        },
        async waermflasche(g) { await g.sag('wichtler', 'Too much ice for such a small bottle.'); },
        async laterne_an(g) { await g.sag('wichtler', 'By the time the lantern melts that, it\'ll be Easter.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'The candy cane would break before the ice does.'); },
        async fips(g) { await g.sag('fips', 'Climb in there? Into the ice? I\'m small, not a penguin.'); },
        async tee_heiss(g) { await g.sag('wichtler', 'A whole cup of hot tea on that much ice? The ice wouldn\'t even notice.'); },
        async tee_kalt(g) { await g.sag('wichtler', 'Cold tea on ice. That only makes more ice.'); },
      },
    },
    { id: 'haus', name: 'Main house', rechteck: [42, 30, 30, 50], ansehen: 'The main house. Inside are the workshop, the bakery and the front office. And Stampwell.' },
    { id: 'turm', name: 'Archive tower', rechteck: [250, 6, 54, 62], ansehen: 'The archive tower. Everything that was ever written down is in there. And Hoohoo.' },
    { id: 'tuerBuero', name: 'Office', rechteck: [10, 56, 30, 68], geh: [26, 156], ausgang: 'buero', eingang: 'hof' },
    { id: 'tuerBackstube', name: 'Bakery', rechteck: [74, 56, 30, 68], geh: [89, 156], ausgang: 'backstube', eingang: 'hof' },
    { id: 'tuerArchiv', name: 'Archive', rechteck: [262, 72, 30, 54], geh: [277, 154], ausgang: 'archiv', eingang: 'hof' },
    { id: 'schmiede', name: 'Forge', rechteck: [298, 90, 22, 50], geh: [310, 160], ausgang: 'schmiede', eingang: 'hof' },
  ],
};

async function frostSchmilzt(g) {
  g.zustand.flags.frost_verwirrt_bis = g.zustand.spielzeit + 6;
  g.setze('frost_gewarnt');
  await g.sagAlle([
    ['frost', 'Hot! Too hot! Take that away, little one!'],
    ['frost', 'Oh. Who are you? Where am I? Why is there a tree here?'],
    ['wichtler', 'He melts when I unpack something warm next to him. And he\'s standing right by the tree.'],
  ]);
  if (g.fipsDabei()) await g.sag('fips', 'Poor Mister Frost. He\'s standing much too close to that tree.');
}

async function frostGespraech(g) {
  if (frostVerwirrt(g)) return g.sag('frost', 'Oh. Who are you? Where am I? Why is there a tree here?');
  if (!g.flag('frost_hallo')) {
    g.setze('frost_hallo');
    await g.sagAlle([
      ['frost', 'Hush. Stay in the shade, little one. In the sun, I get forgetful.'],
      ['wichtler', 'How can the sun make you forgetful?'],
      ['frost', 'First the nose melts, then the memory. That\'s how it is with us.'],
    ]);
  } else await g.sag('frost', ZUFALL(['Well, little one?', 'Still cold here. Luckily.']));
  for (;;) {
    const opt = [['buch', 'Do you know where the Wish Book is?']];
    if (g.flag('frost_buch')) opt.push(['huhu', 'Who is Hoohoo?']);
    if (g.flag('frost_buch')) opt.push(['glitzer', 'Sparkly things?']);
    opt.push(['brunnen', 'What\'s stuck in the well?']);
    if (g.flag('frost_gewarnt') && !g.flag('frost_schatten')) opt.push(['schatten', 'Could you step into the shade for a moment?']);
    opt.push(PLAUSCH_OPTION);
    opt.push(['tschuess', 'See you later!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'frost'); continue; }
    const vorweg = nochmalGefragt(g, `frost_${k}`);
    if (vorweg) await g.sag('frost', ZUFALL([vorweg, 'Ah, my memory is fine today. Yours, little one?', 'Again? Are you standing in the sun too?']));
    if (k === 'buch') {
      g.setze('frost_buch');
      await g.sag('frost', 'In the archive. Hoohoo has been sitting on it ever since she discovered sparkly things. Hoohoo loves anything that sparkles. More than mice, more than sleep.');
    } else if (k === 'huhu') {
      await g.sag('frost', 'The archive owl. Every time the big clock strikes, she flies a lap. Then she sits back down on the book. Like a cuckoo clock. Only the cuckoo lives outside, and it bites.');
    } else if (k === 'glitzer') {
      await g.sag('frost', 'The most beautiful tinsel at the whole North Pole is hanging on the Christmas tree. But it\'s frozen solid. It was cold last night. Even for me.');
      if (!g.hat('t_baum')) g.gib('t_baum');
      g.loese('frost');
    } else if (k === 'brunnen') {
      await g.sagAlle([
        ['frost', 'Anvil\'s lucky hammer. Frozen in since the autumn festival. He cried. A blacksmith rarely cries.'],
        ['frost', 'Warmth won\'t get you to it. Too much ice. That ice has to give up all by itself. Like I do, every spring.'],
      ]);
    } else if (k === 'schatten') {
      await g.sag('frost', 'Thaw it? Next to me? All right. I\'ll stand in the tower\'s shadow. But hurry.');
      await frostGeht(g);
      g.setze('frost_schatten');
      return;
    }
  }
}

async function frostGeht(g) {
  const [ax, ay] = L.hof.frostBaum;
  const [bx, by] = L.hof.frostSchatten;
  for (let i = 0; i <= 40; i++) {
    const k = i / 40;
    frostGang = [ax + (bx - ax) * k, ay + (by - ay) * k - Math.abs(Math.sin(k * Math.PI * 5)) * 2];
    await warte(OPT_SCHNELL() ? 5 : 30);
  }
  frostGang = null;
}
const OPT_SCHNELL = () => OPT.schnell;

// ---------- Archiv ----------

let kletter = null; // Fips' Kletterweg zum Nest

const archiv = {
  name: 'Archive',
  hintergrund: ORTE2.archiv.hintergrund,
  laufen: [14, 140, 312, 174],
  eingaenge: { hof: [22, 160, 'rechts'], start: [60, 160] },
  ohneFips: () => !!kletter,
  fipsRuf: () => (kletter ? [kletter.x, kletter.y - 30] : null),
  hinten(x, g, t) {
    const [nx, ny] = L.archiv.nest;
    ORTE2.archiv.nestBild(x, nx, ny, !!kletter && kletter.oben);
    ORTE2.archiv.uhr(x, g, t);
    if (!g.geloest('eule')) ORTE2.archiv.buchBild(x, ...L.archiv.buch.slice(0, 2));
    if (g.flag('lametta_ecke')) {
      const [ex, ey] = L.archiv.huhuEcke;
      for (let i = -9; i < 9; i++) P(x, (i + Math.floor(t * 8)) % 4 === 0 ? '#ffffff' : '#c8ccd8', ex + i, ey - 1 + Math.round(Math.sin(i) * 1));
    }
  },
  figuren(g, t) {
    const d = [];
    const h = huhuLage(g);
    d.push({
      y: h.modus === 'ecke' ? h.y : 100,
      mal: () => {
        const x = g.welt.x;
        if (h.modus === 'fliegt') {
          const n = Math.floor(t * 8) % 2;
          x.drawImage(h.rechts ? ORTE2.archiv.huhuFliegt(n) : ORTE2.archiv.huhuFliegtLinks(n), Math.round(h.x - 13), Math.round(h.y - 10));
        } else {
          const gross = (g.zustand.flags.huhu_staunt_bis || 0) > g.zustand.spielzeit || h.modus === 'ecke';
          x.drawImage(ORTE2.archiv.huhuSitzt(gross), Math.round(h.x - 8), Math.round(h.y - 17));
        }
      },
    });
    if (kletter) {
      d.push({
        y: 200,
        mal: () => {
          const x = g.welt.x;
          x.save(); x.globalAlpha = 0.18; ellipse(x, '#ffe08a', kletter.x, kletter.y - 10, 26, 18); x.restore();
          zeichneFigur(x, 'fips', 'hinten', 0, kletter.x, kletter.y);
          ORTE2.archiv.laterneBild(x, kletter.x + 4, kletter.y - 16, true);
        },
      });
    }
    return d;
  },
  flaechen: [
    {
      id: 'huhu', name: 'Hoohoo',
      rechteck: (g) => {
        const h = huhuLage(g);
        return h.modus === 'fliegt' ? [h.x - 12, h.y - 10, 24, 14] : [h.x - 8, h.y - 18, 16, 18];
      },
      geh: [176, 160],
      async ansehen(g) {
        if (g.flag('lametta_ecke')) return g.sag('wichtler', 'Hoohoo is playing with the tinsel in the corner. She has completely forgotten about the book.');
        await g.sag('wichtler', 'Hoohoo, the archive owl. She\'s sitting on the Wish Book and staring at me. Without blinking.');
      },
      async benutzen(g) {
        if (g.flag('lametta_ecke')) return g.sag('huhu', 'Hoo! Hoo!');
        await g.sag('huhu', 'Hoo.');
        await g.sag('wichtler', 'She turns her head all the way around. And back again. I can\'t do that.');
      },
      mit: {
        async lametta(g) {
          if (huhuLage(g).modus === 'fliegt') return g.sag('wichtler', 'She flies too fast. I can\'t catch her.');
          g.zustand.flags.huhu_staunt_bis = g.zustand.spielzeit + 3;
          await g.sag('huhu', 'Hoo.');
          await g.sag('wichtler', 'Her eyes are getting huge. But she stays sitting on the book. She wants it. Just not while I\'m holding it.');
        },
        async fips(g) { await g.sag('fips', 'She\'s looking at me like I\'m a mouse. I\'m not a mouse!'); },
        async lebkuchen(g) { await g.sag('huhu', 'Hoo.'); await g.sag('wichtler', 'Not interested. Owls don\'t eat gingerbread. Owls eat things I\'d rather not think about.'); },
        async zuckerstange(g) { await g.sag('huhu', 'Hoo!'); await g.sag('wichtler', 'She snapped at it. Nearly got my hand. I\'d better keep my fingers.'); },
        async laterne_an(g) { await g.sag('huhu', 'Hoo!'); await g.sag('wichtler', 'She squints at the light. But she doesn\'t budge.'); },
        async gluekshammer(g) { await g.sag('wichtler', 'Shiny! She\'s looking. But it\'s far too heavy to throw, and I\'d never get it back.'); },
      },
      async mitSonst(g) {
        await g.sag('huhu', 'Hoo.');
        const n = g.zaehle('huhu_mitsonst');
        if (n === 2) await g.sag('wichtler', 'She isn\'t interested. Nothing dull impresses an owl.');
        else if (n > 2) await g.sag('wichtler', ZUFALL(['Still not shiny enough for her taste.', 'She looks right through it. And through me.']));
      },
    },
    {
      id: 'buch', name: 'Wish Book', rechteck: [134, 84, 38, 44], geh: [156, 160], wenn: (g) => !g.geloest('eule'),
      ansehen: 'The Wish Book on the desk. And on the Wish Book: Hoohoo.',
      async benutzen(g) {
        const h = huhuLage(g);
        if (h.modus === 'ecke') return buchNehmen(g);
        klang.nein();
        if (h.modus === 'fliegt') {
          return g.sagAlle([
            ['huhu', 'Hoo! Hoo! Hoo!'],
            ['wichtler', 'She sees everything from up there! The moment I touch the book, she swoops down.'],
          ]);
        }
        await g.sag('huhu', 'Hoo! Hoo! Hoo!');
        await g.sag('wichtler', 'Ouch! All right, all right!');
      },
    },
    {
      id: 'uhr', name: 'Archive clock', rechteck: [170, 18, 26, 62], geh: [184, 160], blick: 'rechts',
      async ansehen(g) {
        if (g.flag('lametta_ecke')) return g.sag('wichtler', 'The archive clock. Hoohoo doesn\'t care about it anymore. She has her tinsel.');
        if (g.uhrPhase() > 0.75) return g.sag('wichtler', 'The big hand is almost at the next orange mark. Any moment now, the big clock strikes.');
        const n = g.zaehle('archivuhr');
        if (n === 1) return g.sag('wichtler', 'A little clock with a carved owl on top. The quarters are marked in orange. It always strikes together with the big clock in the workshop.');
        await g.sag('wichtler', ZUFALL(['The big hand creeps toward the next orange mark.', 'Tick, tock. The orange marks are the quarters. That\'s when the big clock strikes.', 'The pendulum swings and swings. Hoohoo watches it too.']));
      },
      async benutzen(g) { await g.sag('wichtler', ZUFALL(['Better not. If I touch the time, Stampwell will know. He always knows.', 'I can\'t make it go faster. I tried that once with my birthday.'])); },
    },
    {
      id: 'ecke', name: 'Dusty corner', rechteck: [268, 124, 48, 30], geh: [276, 156], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('lametta_ecke') ? 'Hoohoo\'s new favorite corner.' : 'A dusty corner. Far away from the desk. Nobody looks over here.');
      },
      mit: {
        async lametta(g) {
          const z = g.zustand;
          if (huhuLage(g).modus !== 'fliegt') {
            // Wer das Lametta hinlegt, während Huhu zusieht, macht sie misstrauisch. Dauerklicken hilft
            // so nie: Man muss sie in Ruhe lassen und den Moment abpassen, in dem sie nicht hinsieht.
            z.flags.huhu_misstrauisch_bis = z.spielzeit + MISSTRAUEN();
            await g.sag('huhu', 'Hoo?');
            return g.sagAlle([
              ['wichtler', 'She\'s watching me closely. Now she\'s seen the tinsel, and she knows it\'s a trick.'],
              ['wichtler', 'I\'d better leave her alone for a while. And put it down when she isn\'t looking.'],
            ]);
          }
          if ((z.flags.huhu_misstrauisch_bis || 0) > z.spielzeit) {
            z.flags.huhu_misstrauisch_bis = z.spielzeit + MISSTRAUEN();
            await g.sag('huhu', 'Hoo! Hoo!');
            return g.sag('wichtler', 'She\'s flying in a wide curve around the corner. She saw the tinsel earlier, and she doesn\'t trust me. Better leave her alone for now.');
          }
          g.nimm('lametta');
          g.setze('lametta_ecke');
          klang.aufheben();
          await g.sag('huhu', 'Hoo! Hoo! Hoo!');
          await g.sag('wichtler', 'She saw it! She\'s diving into the corner. Now, the book!');
        },
      },
    },
    {
      id: 'nest', name: 'Nest in the rafters', rechteck: [218, 10, 50, 20], geh: [236, 160],
      async ansehen(g) {
        if (g.geloest('nest')) return g.sag('wichtler', 'Hoohoo\'s nest. No more Wish Book pages, but still full of spoons.');
        await g.sag('wichtler', 'There\'s a nest up in the rafters. Too dark to see anything. But sometimes something flashes up there.');
      },
      async benutzen(g) { await g.sag('wichtler', 'Much too high for me. And much too dark.'); },
      mit: {
        async fips(g) {
          if (g.geloest('nest')) return g.sag('fips', 'I\'ve already been up there. Now only spoons live there.');
          if (!g.hat('laterne_an')) {
            if (g.hat('laterne')) return g.sag('fips', 'With the lantern? But it\'s out. A lantern without light is a lie.');
            return g.sag('fips', 'No. No, no. It\'s dark up there, and the dark lives in the dark.');
          }
          if (!g.hat('wunschbuch_leer')) return g.sag('fips', 'Into the owl\'s nest? While Hoohoo is sitting on the book and staring at me? Not in a million years.');
          await nestKlettern(g);
        },
        async laterne_an(g) { await g.sag('wichtler', 'Hold the light up there? My arms are far too short. And I\'m not much of a climber.'); },
        async laterne(g) { await g.sag('wichtler', 'A cold lantern doesn\'t make the dark any brighter.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'I\'m poking at the air. The nest is much too high, even for the candy cane.'); },
        async lametta(g) { await g.sag('wichtler', 'Throw it up there? Then Hoohoo would just have one more sparkly thing.'); },
      },
    },
    {
      id: 'regalLinks', name: 'Bookshelf', rechteck: [32, 18, 78, 104],
      ansehen: 'Books about wishes. "Ponies, volumes one to forty". "Bicycles with a bell". "Bicycles without a bell".',
      mit: { async fips(g) { await g.sag('fips', 'Climb the shelf? I could. But the books would fall on my head. Alphabetically.'); } },
    },
    { id: 'regalRechts', name: 'Bookshelf', rechteck: [198, 34, 66, 88], ansehen: 'Old Wish Books. Eighteen fifty to nineteen ninety-nine. Back then, everybody wanted a wooden horse.' },
    { id: 'tuer', name: 'Courtyard', rechteck: [0, 40, 26, 82], geh: [16, 160], ausgang: 'hof', eingang: 'archiv' },
  ],
};

async function buchNehmen(g) {
  g.gib('wunschbuch_leer');
  g.gib('schlittenzeichnung', true);
  g.gib('t_eulennest', true);
  g.loese('eule');
  await g.sagAlle([
    ['wichtler', 'The Wish Book! Wait a moment.'],
    ['wichtler', 'Pages are missing. Half the world is missing. All the children from M to Z.'],
    ['wichtler', 'And there\'s a drawing tucked inside. Of the sleigh. With the runner!'],
  ]);
  if (g.fipsDabei()) await g.sag('fips', 'Up there. In the nest. Something\'s sparkling up there too. And it\'s dark.');
  klang.aufheben();
}

async function nestKlettern(g) {
  await g.sag('fips', 'Give me the lantern. With a light, I\'m brave enough. Almost.');
  const start = [g.fips.x, g.fips.y];
  const weg = [[270, 158], [270, 40], [248, 28]];
  kletter = { x: start[0], y: start[1], oben: false };
  let von = start;
  for (const ziel of weg) {
    const n = 30;
    for (let i = 1; i <= n; i++) {
      kletter.x = von[0] + (ziel[0] - von[0]) * (i / n);
      kletter.y = von[1] + (ziel[1] - von[1]) * (i / n);
      await warte(OPT_SCHNELL() ? 4 : 28);
    }
    von = ziel;
  }
  kletter.oben = true;
  await g.sag('fips', 'I can see everything! Spoons, buttons, a pair of glasses, and pages! Lots of them!');
  for (let i = 0; i <= 40; i++) {
    const k = i / 40;
    kletter.y = 28 + (158 - 28) * k;
    kletter.x = 248 + (start[0] - 248) * k;
    await warte(OPT_SCHNELL() ? 4 : 24);
  }
  kletter = null;
  g.fips.x = start[0]; g.fips.y = start[1];
  g.tausche('wunschbuch_leer', 'wunschbuch');
  g.loese('nest');
  await g.sag('fips', 'From M to Z. All of them. A little nibbled. Only the Z.');
}

// ---------- Schmiede ----------

let funken = 0;

const schmiede = {
  name: 'Forge',
  hintergrund: ORTE2.schmiede.hintergrund,
  laufen: [14, 140, 312, 174],
  eingaenge: { hof: [22, 160, 'rechts'], start: [60, 160] },
  hinten: ORTE2.schmiede.hinten,
  figuren(g, t) {
    const [sx, sy] = L.schmiede.schmied;
    return [{
      y: sy,
      mal: () => {
        const x = g.welt.x;
        if (ambossPause(g) && !funken) {
          zeichneFigur(x, 'amboss', 'vorn', 0, sx, sy);
          if (!g.flag('tasse_zurueck')) { R(x, '#e8dcc0', sx + 6, sy - 15, 4, 5); R(x, '#c8323c', sx + 6, sy - 13, 4, 1); }
          return;
        }
        zeichneFigur(x, 'amboss', 'links', 0, sx, sy);
        const oben = funken ? Math.sin(t * 14) > 0 : Math.sin(t * 5) > 0.2;
        const hx = sx - 12, hy = oben ? sy - 34 : sy - 26;
        R(x, '#7a4a2a', sx - 5, sy - 22, 2, 2);
        for (let i = 0; i < 6; i++) P(x, '#7a4a2a', sx - 6 - i, sy - 22 + Math.round((hy + 4 - (sy - 22)) * (i / 6)));
        R(x, '#3a3a42', hx - 2, hy, 6, 4);
        R(x, '#6a6a72', hx - 2, hy, 6, 1);
        if (!oben || funken) {
          for (let k = 0; k < (funken ? 8 : 3); k++) {
            const a = t * 20 + k * 2.1;
            P(x, k % 2 ? '#ffe08a' : '#f08a30', hx + Math.round(Math.cos(a) * (4 + k)), sy - 26 - Math.round(Math.abs(Math.sin(a)) * (3 + k)));
          }
        }
      },
    }];
  },
  flaechen: [
    {
      id: 'amboss', name: 'Anvil, the blacksmith', rechteck: [206, 112, 28, 42], geh: [248, 160], blick: 'links',
      ansehen: 'Anvil, the blacksmith. Arms like tree trunks, ears full of soot. He keeps hammering, even when there\'s nothing on the anvil.',
      async benutzen(g) {
        if (!ambossPause(g)) {
          const n = (g.zustand.flags.amboss_satz || 0) % 3;
          g.setze('amboss_satz', n + 1);
          if (g.zaehle('amboss_laut') > 3) {
            return g.sag('amboss', ZUFALL(['Still can\'t hear you! Still busy!', 'Little one, you\'re standing in my sparks!', 'Bong! Bong! That\'s all I hear!', 'Break? Not yet! My cup is empty, my head is full!']));
          }
          return g.sag('amboss', ['What? I can\'t hear you!', 'Yes, it\'s loud in here!', 'No time! Not until my break!'][n]);
        }
        await ambossGespraech(g);
      },
      mit: {
        async tee_heiss(g) {
          if (ambossPause(g)) return g.sag('amboss', 'I already have tea.');
          g.nimm('tee_heiss');
          delete g.zustand.timer.tee;
          g.loese('tee');
          await g.sagAlle([
            ['amboss', 'Tea! Hold on.'],
            ['amboss', 'Hot. That\'s how it should be. Tea break. During my tea break, I listen. With my eyes.'],
          ]);
        },
        async tee_kalt(g) {
          if (ambossPause(g)) return g.sag('amboss', 'I already have tea.');
          await g.sag('amboss', 'Cold? That\'s not tea, that\'s a puddle with ambitions. Back to work!');
        },
        async schlittenzeichnung(g) {
          if (!ambossPause(g)) return g.sag('amboss', 'What? A picture? I have no time for pictures!');
          g.nimm('schlittenzeichnung');
          g.loese('zeigen');
          await g.sagAlle([
            ['amboss', 'Yes. That\'s what it should look like. With the curve at the front.'],
            ['amboss', 'This stays here, on the wall. So I don\'t forget how beautiful it\'s going to be.'],
          ]);
          await kufeBereit(g);
        },
        async gluekshammer(g) {
          g.nimm('gluekshammer');
          g.setze('hammer_bei_amboss');
          await g.sagAlle([
            ['amboss', 'Wait. My lucky hammer.'],
            ['amboss', 'Since the autumn festival. I thought I would never see it again.'],
          ]);
          if (!g.geloest('zeigen')) {
            await g.sag('amboss', ambossPause(g) ? 'Thank you, little one. I\'ll keep it ready. For something important.' : 'What? Thank you! What?');
            return;
          }
          await kufeBereit(g);
        },
        async drechselteile(g) {
          g.nimm('drechselteile');
          g.setze('teile_bei_amboss');
          await g.sagAlle([
            ['amboss', 'Handle, strut and peg. Let me see.'],
            ['amboss', 'Not bad for such small hands. Not bad at all. Better than my first ones.'],
          ]);
          await kufeBereit(g, false, true);
        },
        async kufe(g) { await g.sag('amboss', 'It\'s finished. Take it to Santa.'); },
        async lametta(g) { await g.sag('amboss', ambossPause(g) ? 'Tinsel? In a forge? It would melt before it sparkled.' : 'What? Shiny? I have no time for shiny!'); },
        async laterne_an(g) { await g.sag('amboss', ambossPause(g) ? 'Nice little flame. My fire is bigger.' : 'What? Light? I have fire!'); },
        async wunschbuch(g) { await g.sag('amboss', ambossPause(g) ? 'The Wish Book. Every year, someone wishes for an anvil. Nobody ever gets one. Too heavy for the sleigh.' : 'What? A book? I can\'t read while I hammer!'); },
        async t_baum(g) { await g.sag('amboss', ambossPause(g) ? 'Frozen tinsel? Bring it here, I\'ll thaw it. Along with your fingers.' : 'What? A tree?'); },
        async t_eulennest(g) { await g.sag('amboss', ambossPause(g) ? 'That owl stole my best file once. Tell her she can keep it. I have a better one now.' : 'What? An owl?'); },
        async t_maus(g) { await g.sag('amboss', ambossPause(g) ? 'Stampwell and a mouse? Ha ha ha!' : 'What? A mouse? Where?'); },
        async fips(g) { await g.sagAlle([['fips', 'Hello, Mister Anvil!'], ['amboss', ambossPause(g) ? 'Not so loud. I\'m on my break.' : 'What?']]); },
      },
      async mitSonst(g) {
        if (!ambossPause(g)) return g.sag('amboss', ZUFALL(['What? I can\'t hear you!', 'Not now! The iron is hot!', 'What? Speak up! Or better, don\'t!']));
        const n = g.zaehle('amboss_mitsonst');
        if (n >= 3) return g.sag('amboss', ZUFALL(['Little one. My break is short. Stop emptying your pockets on me.', 'If you keep bringing me junk, I\'ll forge it into a horseshoe.']));
        await g.sag('amboss', ZUFALL(['What would I do with that? I forge things, I don\'t collect them.', 'Iron, I understand. That, I don\'t.', 'Hm. No.']));
      },
    },
    {
      id: 'drechselbank', name: 'Lathe', rechteck: [250, 110, 60, 36], geh: [276, 166], blick: 'rechts',
      async ansehen(g) {
        if (g.geloest('drechseln')) return g.sag('wichtler', 'The lathe. My three wooden parts were made here. My arms still feel like noodles.');
        await g.sag('wichtler', 'A lathe. You press a pedal, the wood spins, and a chisel takes away everything that doesn\'t belong.');
      },
      async benutzen(g) {
        if (g.geloest('drechseln')) return g.sag('wichtler', 'Enough turning for today. One more piece and I\'ll start spinning myself.');
        if (!g.geloest('zeigen')) {
          if (!ambossPause(g)) return g.sag('amboss', 'Hands off my lathe!');
          return g.sag('amboss', 'Hands off my lathe, little one. First tell me what we\'re building.');
        }
        const teil = Math.min(2, g.zustand.flags.drechsel_teil || 0);
        if (!g.flag('drechseln_erklaert')) {
          g.setze('drechseln_erklaert');
          await g.sagAlle([
            ['amboss', 'Go ahead. Push the pedal, hold the chisel to the wood. Gently. Follow the line.'],
            ['amboss', 'And not too deep. Wood doesn\'t grow back.'],
          ]);
        } else if (teil > 0) await g.sag('wichtler', 'Where was I? Right. The next piece.');
        drechseln(g, teil);
      },
      mit: {
        async gluekshammer(g) { await g.sag('wichtler', 'Hammer the wood into shape? I think that\'s not how turning works.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Turn the candy cane? Then it would be a candy stick. And Pip would eat the shavings.'); },
        async fips(g) { await g.sag('fips', 'Me, on the lathe? I\'d spin around until I\'m dizzy. No, thank you.'); },
      },
      async mitSonst(g) { await g.sag('wichtler', ZUFALL(['The lathe only turns wood. Nice, round wood.', 'That\'s not wood. The lathe wouldn\'t know what to do with it.'])); },
    },
    {
      id: 'esse', name: 'Hearth', rechteck: [36, 56, 74, 50], geh: [74, 156], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('esse_heiss') ? 'The hearth is glowing. It gets so hot in here that my hat is sweating.' : 'The forge hearth. Just ashes and a few tired embers. They would need a good breath to wake up.');
      },
      async benutzen(g) { await g.sag('wichtler', g.flag('esse_heiss') ? 'Hot! Not with my hand.' : 'Cold. Almost. The embers need air.'); },
      mit: {
        async laterne(g) {
          if (!g.flag('esse_heiss')) return g.sag('wichtler', 'The hearth is too cold. Not even a match would catch fire.');
          g.tausche('laterne', 'laterne_an');
          g.loese('laterne_an');
          await g.sag('wichtler', 'A whole lantern! Not just half a lantern anymore.');
        },
        async laterne_an(g) { await g.sag('wichtler', 'It\'s already burning.'); },
      },
    },
    {
      id: 'blasebalg', name: 'Bellows', rechteck: [110, 96, 40, 28], geh: [128, 156],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('esse_heiss') ? 'The bellows. Patched with gingerbread dough. It smells like Christmas when it blows.' : 'Leather bellows. Full of little holes. More sieve than bellows.');
      },
      async benutzen(g) {
        if (g.flag('esse_heiss')) return g.sag('wichtler', 'Puff. The embers are glowing. That\'s all it takes.');
        klang.surren();
        await g.sag('wichtler', 'It only wheezes. More whistling than blowing. The air goes out through the holes, not into the hearth.');
      },
      mit: {
        async teigreste(g) {
          if (g.flag('esse_heiss')) return g.sag('wichtler', 'It\'s already patched.');
          g.nimm('teigreste');
          g.setze('esse_heiss');
          g.loese('blasebalg');
          await g.sag('wichtler', 'Dough is the best thing for patching. It sticks, it gets hard, and it smells good.');
          await g.sag('wichtler', 'Puff, puff! The hearth is glowing!');
          if (ambossPause(g)) await g.sag('amboss', 'There we go. Fire.');
          await kufeBereit(g, true);
        },
      },
    },
    {
      id: 'tasse', name: 'Teacup', rechteck: [258, 92, 16, 14], wenn: (g) => !g.geloest('tee'),
      ansehen: 'Anvil\'s teacup. Empty. It says "Break" on it in crooked letters.',
      async benutzen(g) {
        if (g.zaehle('tasse') === 1) return g.sag('wichtler', 'Empty. Completely empty. No wonder he\'s in a bad mood.');
        await g.sag('wichtler', ZUFALL(['Still empty. Cups don\'t fill themselves. Not even at the North Pole.', 'I could stare into it all day. It stays empty.']));
      },
    },
    {
      id: 'kufe', name: 'Broken runner', rechteck: [220, 146, 80, 16], geh: [256, 168], wenn: (g) => !g.geloest('kufe'),
      ansehen: 'The broken sleigh runner. Snapped right in the middle. As if the sleigh had eaten too much gingerbread.',
      async benutzen(g) {
        if (g.zaehle('kufe_heben') === 1) return g.sag('wichtler', 'Much too heavy. And broken. That\'s a job for a blacksmith.');
        await g.sag('wichtler', ZUFALL(['Ugh. It doesn\'t move. Not even a little.', 'I\'m strong. For an elf. Not for a runner.']));
      },
    },
    { id: 'werkzeug', name: 'Tools', rechteck: [128, 40, 46, 30], ansehen: 'Hammers, tongs, files. All neatly hung up. Only the lucky hammer is missing. There\'s an empty hook.' },
    { id: 'ambossblock', name: 'Anvil', rechteck: [160, 122, 44, 24], ansehen: 'The anvil. The blacksmith has the same name as his anvil. Or the anvil has the same name as the blacksmith. Nobody remembers who came first.' },
    { id: 'tuer', name: 'Courtyard', rechteck: [0, 40, 26, 82], geh: [16, 160], ausgang: 'hof', eingang: 'schmiede' },
  ],
};

async function ambossGespraech(g) {
  await g.sag('amboss', 'Tea break. I\'m listening.');
  for (;;) {
    const opt = [];
    if (!g.geloest('zeigen')) opt.push(['kufe', 'The sleigh runner is broken.']);
    else if (!g.geloest('kufe')) opt.push(['fehlt', 'What else do you need for the runner?']);
    opt.push(['hammer', 'What happened to your lucky hammer?']);
    opt.push(['tee', 'How long is your tea break?']);
    opt.push(PLAUSCH_OPTION);
    opt.push(['tschuess', 'Thanks, see you later!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'amboss'); continue; }
    const vorweg = nochmalGefragt(g, `amboss_${k}`);
    if (vorweg) await g.sag('amboss', vorweg);
    if (k === 'kufe') await g.sag('amboss', 'Broken. I can see that. But what should the new one look like? I don\'t forge anything without a plan.');
    else if (k === 'fehlt') await kufeBereit(g, false, true);
    else if (k === 'hammer') {
      await g.sag('amboss', g.flag('hammer_bei_amboss') || g.geloest('kufe') ? 'I have it back. Thanks to you.' : 'Gone since the autumn festival. I was hammering out in the courtyard, and then it slipped. Splash. And then came the frost.');
    } else if (k === 'tee') {
      await g.sag('amboss', ZUFALL(['Ten minutes, every day. The best ten minutes.', 'Hot. Always hot. Cold tea is an insult.']));
    }
  }
}

// Prüft, ob Amboss schmieden kann. Sagt sonst, was fehlt.
async function kufeBereit(g, leise = false, gefragt = false) {
  if (g.geloest('kufe') || !g.geloest('zeigen')) return;
  const hammer = g.flag('hammer_bei_amboss'), feuer = g.flag('esse_heiss'), holz = g.flag('teile_bei_amboss');
  if (!hammer || !feuer || !holz) {
    if (leise && !gefragt) return;
    if (!hammer) await g.sag('amboss', 'But without my lucky hammer, I won\'t forge a runner. Not something this important.');
    if (!feuer) await g.sag('amboss', 'And my hearth is cold. As cold as Mister Frost\'s nose. Somehow it has to breathe again.');
    if (!holz) {
      if (g.hat('drechselteile')) await g.sag('amboss', 'And those wooden parts in your pocket. Are they for me or not?');
      else await g.sag('amboss', 'And the drawing has wooden parts. A handle, a strut and a peg. My lathe is over there, but my fingers are too thick for such fine work.');
    }
    return;
  }
  await g.sag('amboss', 'Lucky hammer. Fire. Blueprint. Wood. Now we forge.');
  funken = 1;
  klang.uhrschlag();
  await g.warte(2.2);
  funken = 0;
  g.setze('tasse_zurueck');
  g.setze('hammer_bei_amboss', false);
  g.gib('kufe');
  g.gib('gluekshammer', true);
  g.loese('kufe');
  await g.sagAlle([
    ['amboss', 'Done. With a curve at the front. Prettier than the old one.'],
    ['amboss', 'And take this with you. A lucky hammer belongs wherever luck is needed.'],
  ]);
}

// Das Drechsel-Minispiel. Die Sprüche stehen hier (nicht im Minispiel), damit das Sprachskript
// sie findet. drechsel_teil zählt die fertigen Teile; wer zwischendurch geht, macht beim nächsten
// Teil weiter.
function drechseln(g, start) {
  drechselbankOeffnen(g, {
    start,
    sterne: [0, 1, 2].map((n) => g.zustand.flags[`drechsel_sterne${n}`] || 0),
    async teilFertig(g2, nr, sterne) {
      const f = g2.zustand.flags;
      f.drechsel_teil = Math.max(nr + 1, f.drechsel_teil || 0);
      f[`drechsel_sterne${nr}`] = Math.max(sterne || 1, f[`drechsel_sterne${nr}`] || 0);
      g2.speichern(true);
      // Das erste Meisterstück (drei Sterne) bekommt ein Extralob.
      if (sterne === 3 && !f.drechsel_meister) {
        f.drechsel_meister = true;
        await g2.sag('amboss', 'Not one shaving too many. Are you sure you\'re an elf and not a small blacksmith?');
      }
      if (nr === 0) {
        await g2.sag('amboss', 'A handle! Smooth as a candle. Two more.');
      } else if (nr === 1) {
        await g2.sag('amboss', 'A strut with beads. Fancy. One more, little one.');
      } else {
        await g2.sag('amboss', 'And a peg. That\'s all the wood I need.');
      }
    },
    async alleFertig(g2) {
      teileFertig(g2);
      await g2.sag('wichtler', 'Three wooden parts. My arms feel like noodles. Now off to Anvil with them.');
      if (g2.fipsDabei()) await g2.sag('fips', 'You\'re covered in wood shavings. You look like a little sheep.');
    },
    async zuTief(g2) {
      await g2.sag('wichtler', ZUFALL(['Oops. That was too deep.', 'Ouch. A notch. Gently, Elfie.', 'Too much! Wood doesn\'t grow back.']));
    },
    async nochNicht(g2) {
      await g2.sag('amboss', ZUFALL(['Not yet. There\'s still too much wood where the line is.', 'Almost. But almost isn\'t a handle. Keep going.', 'Look at the yellow line. That wood still has to go.']));
    },
    async kaputt(g2) {
      await g2.sag('amboss', ZUFALL(['That\'s firewood now, little one. Here, a new block.', 'Too deep in too many places. Never mind. New block, new luck.']));
    },
  });
}

// Alle drei Teile fertig: Rätsel gelöst, Teile ins Inventar (auch nach dem Neuladen, siehe fortsetzen).
function teileFertig(g) {
  g.zustand.flags.drechsel_teil = 3;
  g.loese('drechseln');
  if (!g.flag('teile_bei_amboss') && !g.geloest('kufe')) g.gib('drechselteile');
}

// ---------- Backstube ----------

const MARZIPA = [128, 158];

const backstube = {
  name: 'Bakery',
  // Dieselbe Backstube wie in Kapitel 1, dazu die Hintertür zum Hof. Die linke Tür führt wie dort
  // in die Werkstatt; die ist jetzt abgeschlossen.
  hintergrund: ORTE2.backstube.hintergrund,
  laufen: [12, 146, 312, 174],
  eingaenge: { hof: [95, 160, 'rechts'], start: [160, 160] },
  hinten(x, g, t) {
    ORTE.backstube.hinten(x, g, t);
    ORTE2.backstube.hinten(x, g, t);
    ORTE.backstube.schuessel(x, g);
    x.drawImage(ORTE.backstube.tischVorn(), 0, 0);
    // Teekessel auf dem Ofensims
    const kx = 286, ky = 116;
    ellipse(x, '#3a3a42', kx + 6, ky + 8, 7, 5);
    R(x, '#5a5a62', kx + 1, ky + 4, 10, 2);
    R(x, '#3a3a42', kx + 12, ky + 4, 4, 2); P(x, '#3a3a42', kx + 15, ky + 3);
    R(x, '#2a2a32', kx + 4, ky + 1, 4, 2);
    const k = (t * 0.7) % 1;
    x.save(); x.globalAlpha = 0.6 * (1 - k);
    P(x, '#ffffff', kx + 16 + Math.round(Math.sin(t * 3) * 1), ky + 1 - Math.round(k * 10));
    P(x, '#ffffff', kx + 17, ky - 2 - Math.round(k * 8));
    x.restore();
  },
  figuren(g) {
    return [{ y: MARZIPA[1], mal: () => zeichneFigur(g.welt.x, 'marzipa', g.wichtler.x < MARZIPA[0] ? 'links' : 'rechts', 0, MARZIPA[0], MARZIPA[1]) }];
  },
  flaechen: [
    {
      id: 'marzipa', name: 'Sugarplum', rechteck: [118, 120, 20, 40], geh: [150, 162], blick: 'links',
      ansehen: 'Sugarplum. Today she\'s only baking to sell. She says you can taste it.',
      benutzen: (g) => marzipaGespraech(g),
      mit: {
        async t_eulennest(g) {
          if (g.geloest('klatsch')) return g.sag('marzipa', 'My glasses! I\'ll fetch them later. With a ladder. And Stampwell can hold it.');
          await g.sagAlle([
            ['marzipa', 'Hoohoo\'s nest? What\'s in it? Tell me!'],
            ['wichtler', g.geloest('nest') ? 'Sparkly stuff. Spoons, buttons, and Pip says there\'s a pair of glasses up there.' : 'Sparkly stuff. Hoohoo carries everything shiny up there. Spoons, buttons, probably glasses too.'],
            ['marzipa', 'My glasses! I\'ve been looking for them since Easter! Oh, for that you can have anything you want.'],
            ['wichtler', 'Salt? For the well.'],
            ['marzipa', 'Salt. Finally somebody wants salt. Here, a whole bag.'],
          ]);
          g.gib('salz');
          g.loese('klatsch');
        },
        async t_maus(g) { await g.sag('marzipa', 'I already know that one. Old news. Old bread.'); },
        async t_baum(g) { await g.sag('marzipa', 'The tinsel freezes every year. And every year, Mister Frost is surprised.'); },
        async tee_kalt(g) { await g.sag('marzipa', 'Did it get cold? The kettle is on the stove. Take some more. And then run!'); },
        async tee_heiss(g) { await g.sag('marzipa', 'Why are you still standing here? It\'s getting cold!'); },
        async lametta(g) { await g.sag('marzipa', 'Ooh, sparkly. Is that from the courtyard tree? I won\'t tell anyone. Well. Maybe one person.'); },
        async gluekshammer(g) { await g.sag('marzipa', 'Anvil\'s hammer! So the well finally gave it back. That\'s news! Thank you, sweetie.'); },
        async waermflasche(g) { await g.sag('marzipa', 'Santa\'s hot water bottle? Does he know you have it? Don\'t answer. I\'d have to tell someone.'); },
        async wunschbuch(g) { await g.sag('marzipa', 'The Wish Book! Let me look. Who wished for my cookies? Oh, you\'re right, there\'s no time.'); },
        async drechselteile(g) { await g.sag('marzipa', 'Lovely. That one looks like a rolling pin. Can I have it? No? Pity.'); },
        async laterne_an(g) { await g.sag('marzipa', 'A flame? I have an entire oven full of flames, sweetie.'); },
        async fips(g) { await g.sagAlle([['fips', 'Hello, Sugarplum! Can I have a cookie?'], ['marzipa', 'Only for selling. But I\'m sure there\'s a crumb for you.']]); },
      },
      async mitSonst(g) { await g.sag('marzipa', ZUFALL(['What would I do with that, sweetie?', 'Can I bake it? No? Then I don\'t need it.', 'That\'s not news, sweetie. That\'s just a thing.'])); },
    },
    {
      id: 'kessel', name: 'Tea kettle', rechteck: [282, 108, 24, 20], geh: [274, 162], blick: 'rechts',
      ansehen: 'Sugarplum\'s tea kettle. It always sits on the stove. The tea in it is so hot that it whistles.',
      async benutzen(g) { await teeHolen(g); },
      mit: {
        async tee_kalt(g) { await teeHolen(g); },
        async tee_heiss(g) { await g.sag('wichtler', 'It\'s still hot. Quick, to Anvil!'); },
      },
    },
    {
      id: 'ofen', name: 'Oven', rechteck: [234, 36, 70, 70], ansehen: 'The big oven. Full of cookies to sell today. The crooked ones go in the back.',
      mit: {
        async laterne(g) { await g.sag('marzipa', 'Not in my oven, sweetie! Last time someone lit something in there, the cookies tasted like lamp oil.'); },
        async tee_kalt(g) { await g.sag('wichtler', 'The oven is for cookies. The kettle is for tea. Sugarplum is very strict about that.'); },
        async lebkuchen(g) { await g.sag('wichtler', 'Bake it again? Then it would be even more crooked.'); },
      },
    },
    { id: 'regal', name: 'Pantry shelf', rechteck: [14, 14, 66, 96], ansehen: 'Flour, sugar, honey. And at the very bottom, a huge bag of salt. For the pretzels.' },
    { id: 'tisch', name: 'Baking table', rechteck: [138, 92, 84, 42], ansehen: 'Trays full of star cookies. With cinnamon. Finally.' },
    {
      id: 'tuerLinks', name: 'Workshop', rechteck: [0, 40, 26, 74], geh: [14, 160], blick: 'links',
      ansehen: 'The door to the workshop. That\'s the way I came in this morning. Stampwell is on the other side, counting.',
      async benutzen(g) {
        klang.nein();
        const n = g.zaehle('werkstatt_zu');
        if (n === 1) {
          await g.sag('wichtler', 'Locked. From the other side.');
          await g.sag('marzipa', 'Stampwell locks the workshop at noon, sweetie. So nobody disturbs his counting. Use the back door, the one with the snow.');
          return;
        }
        await g.sag('wichtler', ZUFALL(['Still locked. Stampwell is counting in peace.', 'Locked. And I don\'t want another form anyway.', 'I can hear him counting behind the door. Bong, bong, ding.']));
      },
      mit: {
        async fips(g) { await g.sag('fips', 'Through the keyhole? I\'d get stuck. And then Stampwell would stamp me.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Pick the lock with a candy cane? Stampwell\'s locks are made of pure order. No chance.'); },
      },
    },
    {
      id: 'tuerHof', name: 'Courtyard', rechteck: [80, 64, 28, 48], geh: [95, 156], ausgang: 'hof', eingang: 'backstube',
      ansehen: 'The back door. Snow is blowing in under it. Outside is the courtyard.',
    },
  ],
};

async function teeHolen(g) {
  if (g.geloest('tee')) return g.sag('wichtler', 'Anvil already has tea. Not even a blacksmith can drink more than that.');
  if (g.hat('tee_heiss')) return g.sag('wichtler', 'I already have hot tea.');
  if (g.hat('tee_kalt')) g.tausche('tee_kalt', 'tee_heiss'); else g.gib('tee_heiss');
  g.zustand.timer.tee = g.zustand.spielzeit + TEE_SEKUNDEN;
  g.zustand.timer.teeWarnung = false;
  if (!g.flag('tee_erklaert')) {
    g.setze('tee_erklaert');
    await g.sag('marzipa', 'Tea? For Anvil? He only drinks it hot. It gets cold fast outside. Run, sweetie, run!');
  } else await g.sag('wichtler', 'Hot tea. No detours this time.');
}
const TEE_SEKUNDEN = 30;

async function marzipaGespraech(g) {
  await g.sag('marzipa', ZUFALL(['Well, sweetie?', 'What\'s up, Elfie?']));
  for (;;) {
    const opt = [['neu', 'What\'s new?']];
    if (!g.geloest('tee')) opt.push(['tee', 'Do you have any tea?']);
    if (!g.geloest('klatsch')) opt.push(['salz', 'Do you have any salt?']);
    opt.push(PLAUSCH_OPTION);
    opt.push(['tschuess', 'See you later!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'marzipa'); continue; }
    if (k !== 'neu') {
      const vorweg = nochmalGefragt(g, `marzipa_${k}`);
      if (vorweg) await g.sag('marzipa', ZUFALL([vorweg, 'Sweetie, I bake, I don\'t repeat myself. Well. Once more.']));
    }
    if (k === 'neu') {
      await g.sag('marzipa', g.hat('t_eulennest') && !g.geloest('klatsch')
        ? 'You tell me something instead! You were in the archive, weren\'t you? What\'s new over there?'
        : ZUFALL(['Chisel fixed his rocking horse. Now it rocks straight ahead. Boring.', 'Stampwell has been standing on his desk since this morning. Because of you, I hear.', 'Rasp sneezed into the glitter jar. The whole workshop is sparkling now.', 'Mister Frost was seen in the shade today. In the shade! He never does that.', 'Nothing new. That\'s new too, actually.']));
      if (g.zaehle('marzipa_neu') === 4) await g.sag('marzipa', 'You come back for gossip more often than Stampwell does. And he comes back a lot.');
    } else if (k === 'tee') await g.sag('marzipa', 'The kettle is on the stove. Who\'s it for?');
    else if (k === 'salz') await g.sag('marzipa', 'Salt? I have some. But salt isn\'t free. Salt costs news.');
  }
}

// ---------- Hinweise ----------

const TIPPS = [
  ['abschluss', (g) => g.hat('wunschbuch') && g.hat('kufe'), ['We have everything! Off to Santa.', 'The office is in the main house, the door on the far left of the courtyard.']],
  ['nest', (g) => g.hat('wunschbuch_leer') && g.hat('laterne_an'), ['Now we have light.', 'Send me into the nest in the archive. With the lantern, I\'m brave enough.']],
  ['laterne_an', (g) => g.hat('laterne') && g.flag('esse_heiss'), ['Our lantern needs a flame.', 'The hearth in the forge is glowing now. Hold the lantern in it.']],
  ['eis', (g) => g.hat('salz'), ['Salt melts ice.', 'The well in the courtyard. Put salt on it!']],
  ['klatsch', (g) => g.hat('t_eulennest') && !g.geloest('klatsch'), ['Sugarplum will trade anything for news.', 'Tell her about the owl\'s nest. The topic is in your inventory.']],
  ['hammer', (g) => g.hat('gluekshammer') && !g.geloest('kufe'), ['Anvil misses his lucky hammer.', 'Give Anvil his hammer.']],
  ['teile', (g) => g.hat('drechselteile'), ['Anvil is waiting for his wooden parts.', 'Give Anvil the turned parts.']],
  ['tee', (g) => g.hat('tee_heiss'), ['Quick, the tea is getting cold!', 'Take it to Anvil in the forge. Through the courtyard, out on the far right.']],
  ['tee_kalt', (g) => g.hat('tee_kalt'), ['The tea went cold. Anvil won\'t touch it like that.', 'Heat it up again at the kettle in the bakery. And then go straight to Anvil.']],
  ['zeigen', (g) => g.geloest('tee') && !g.geloest('zeigen'), ['Anvil only understands what you show him.', (g) => (g.hat('schlittenzeichnung') ? 'Show him the sleigh drawing from the Wish Book.' : 'What should the runner look like? I bet it\'s in the Wish Book. And Hoohoo has that.')]],
  ['blasebalg', (g) => g.geloest('zeigen') && !g.flag('esse_heiss'), ['The bellows have holes.', 'We still have something sticky from Sugarplum. The dough scraps!']],
  ['drechseln', (g) => g.geloest('zeigen') && !g.geloest('drechseln'), ['Anvil needs three wooden parts for the runner. A handle, a strut and a peg.', 'The lathe is in the forge, by the right wall. Hold the chisel against the spinning wood and follow the dashed line. Gently, not too deep.']],
  ['eule', (g) => g.hat('lametta'), ['Hoohoo flies a lap when the big clock strikes.', 'Stand in front of the dusty corner. When Hoohoo flies, put the tinsel down.']],
  ['lametta2', (g) => g.flag('frost_gewarnt') && !g.flag('frost_schatten'), ['Mister Frost melts if we thaw something next to him.', 'Ask him to step into the shade for a moment.']],
  ['lametta', (g) => g.hat('t_baum') && g.hat('waermflasche') && !g.flag('lametta_genommen'), ['The tinsel is frozen solid.', 'What\'s warm and fits in one hand? The hot water bottle!']],
  ['mittagsschlaf0', (g) => !g.geloest('mittagsschlaf') && !g.flag('wm_flasche_gefragt') && !g.flag('wm_schlaeft'), ['Santa\'s hot water bottle is so nice and warm. I\'m sure we could use something warm like that.', 'Why don\'t you ask him if you can borrow it?']],
  ['mittagsschlaf', (g) => !g.geloest('mittagsschlaf'), ['Santa keeps yawning. He said he sleeps after he eats.', 'We have something to eat with us. Something crooked.']],
  ['frost', (g) => !g.geloest('frost'), ['Mister Frost in the courtyard knows everything.', 'Ask him about the Wish Book. And then about what Hoohoo likes.']],
  ['nest0', (g) => g.hat('wunschbuch_leer') && !g.hat('laterne_an'), ['I\'m not going into the dark. With a real light, I will.', 'Where is there always a fire at the North Pole? In the forge. But the hearth stays cold as long as the bellows whistle.']],
  ['tee0', (g) => !g.geloest('tee'), ['Anvil doesn\'t listen. But he does take breaks.', 'His teacup is empty. Sugarplum has tea. Quick, before it gets cold.']],
];
const RAETSEL_ANZAHL = 14;
const tipp = tippGeber(TIPPS);

// ---------- Kombinationen und Standardantworten ----------

const kombinieren = {
  async 'laterne+waermflasche'(g) { await g.sag('wichtler', 'The hot water bottle is warm, but not hot enough for a flame.'); },
  async 'tee_heiss+waermflasche'(g) { await g.sag('wichtler', 'Tea in the hot water bottle? Then Santa\'s tummy would smell like chamomile.'); },
  async 'salz+tee_heiss'(g) { await g.sag('wichtler', 'Salt in the tea? Then Anvil would never take a break again.'); },
  async 'salz+tee_kalt'(g) { await g.sag('wichtler', 'Cold, salty tea. Not even the sea would drink that.'); },
  async 'tee_kalt+waermflasche'(g) { await g.sag('wichtler', 'Warm the tea with the hot water bottle? That would take until spring. The kettle is faster.'); },
  async 'lametta+waermflasche'(g) { await g.sag('wichtler', 'The tinsel is already thawed. Any warmer and it would start to curl.'); },
  async 'laterne+laterne_an'(g) { await g.sag('wichtler', 'One lantern is enough.'); },
  async 'lametta+laterne_an'(g) { await g.sag('wichtler', 'Tinsel and fire. That\'s how Christmas trees burn down.'); },
  async 'gluekshammer+salz'(g) { await g.sag('wichtler', 'Hammer the salt into pieces? It\'s already in pieces. Very small ones.'); },
  async 'gluekshammer+zuckerstange'(g) { await g.sag('wichtler', 'I could hammer the candy cane straight. But then it wouldn\'t have a hook anymore.'); },
  async 'gluekshammer+laterne'(g) { await g.sag('wichtler', 'Hitting the lantern won\'t light it. It will only make it angry.'); },
  async 'lebkuchen+tee_heiss'(g) { await g.sag('wichtler', 'Gingerbread dipped in tea. Delicious. But the tea is for Anvil, and the gingerbread is too precious.'); },
  async 'schlittenzeichnung+wunschbuch_leer'(g) { await g.sag('wichtler', 'The drawing was tucked inside. But the missing pages won\'t come back by themselves.'); },
  async 'drechselteile+gluekshammer'(g) { await g.sag('wichtler', 'Nail them together myself? No. That\'s Anvil\'s job. He has the plan.'); },
  async 'salz+wunschbuch_leer'(g) { await g.sag('wichtler', 'Salt in the Wish Book? Then every wish would taste like pretzels.'); },
};

async function mitFigur(g, figurId, item) {
  if (item === 'laterne_an' && figurId === 'fips') return mutigMitLaterne(g);
  return mitFigurAllgemein(g, figurId, item);
}

// ---------- Takt und Uhr ----------

function takt(g) {
  const z = g.zustand;
  const frei = g.frei();
  if (z.timer.tee && g.hat('tee_heiss')) {
    const rest = z.timer.tee - z.spielzeit;
    if (rest < 10 && !z.timer.teeWarnung && frei) {
      z.timer.teeWarnung = true;
      g.aktion(() => g.sag('wichtler', 'The tea is barely steaming anymore. Quick!'));
    }
    // Der Tee wird pünktlich kalt, auch mitten in einem Gespräch oder auf dem Weg.
    // Nur die Meldung wartet, bis das Spiel frei ist.
    if (rest <= 0) {
      g.tausche('tee_heiss', 'tee_kalt');
      delete z.timer.tee;
      z.timer.teeKaltMelden = true;
      g.speichern();
    }
  }
  if (z.timer.teeKaltMelden && frei) {
    delete z.timer.teeKaltMelden;
    if (g.hat('tee_kalt')) g.aktion(() => g.sag('wichtler', 'Too late. The tea has gone cold.'));
  }
}

function uhrschlag(g) {
  if (g.blase || g.auswahl) return;
  if (g.zustand.ort === 'archiv' && !g.flag('lametta_ecke')) g.hinweis('Bong, bong, ding. Hoohoo spreads her wings and flies a lap.', 4);
  else g.hinweis('The big clock strikes: bong, bong, ding.', 3);
}

async function intro(g) {
  g.setze('intro_gesehen');
  g.schau('rechts');
  await g.geh(150, 164);
  await g.sagAlle([
    ['weihnachtsmann', 'The Wish Book, Elfie. Without the book, I don\'t know who gets what.'],
    ['weihnachtsmann', 'Without a runner, the sleigh flies in circles. Happened in eighteen seventy-three.'],
    ['weihnachtsmann', 'I delivered the same horse to the same child three times. By then the horse was giving directions.'],
    ['fips', 'Did the child at least get a receipt?'],
    ['weihnachtsmann', 'The horse ate it. The book\'s in the archive, and Anvil can forge the runner.'],
    ['weihnachtsmann', 'And I\'m cold. Good thing I have my hot water bottle.'],
  ]);
  g.hinweis('Chapter two: The Wish Book and the Runner. The door on the right leads to the courtyard. Stuck? Click on Pip.', 8);
}

// Nach dem Laden: Zustände reparieren, die ein Neuladen mitten in einer Szene (oder ein alter
// Spielstand) halb fertig hinterlassen hat, und eine unterbrochene Schlussszene zu Ende spielen.
async function fortsetzen(g) {
  const z = g.zustand;
  if (!g.geloest('mittagsschlaf') && !g.hat('lebkuchen') && !g.flag('wm_schlaeft')) g.setze('wm_schlaeft');
  if (g.geloest('eule') && !g.geloest('klatsch') && !g.hat('t_eulennest')) g.gib('t_eulennest', true);
  if (g.geloest('eis') && !g.hat('gluekshammer') && !g.flag('hammer_bei_amboss')) g.gib('gluekshammer', true);
  if (g.geloest('kufe') && g.flag('hammer_bei_amboss')) { g.setze('hammer_bei_amboss', false); g.gib('gluekshammer', true); }
  if (z.timer.tee && !g.hat('tee_heiss')) delete z.timer.tee;
  // Drechseln: Wer nach dem dritten Teil neu lädt, bekommt die Teile trotzdem.
  if ((z.flags.drechsel_teil || 0) >= 3 && !g.geloest('drechseln')) teileFertig(g);
  if (g.geloest('drechseln') && !g.hat('drechselteile') && !g.flag('teile_bei_amboss') && !g.geloest('kufe')) g.gib('drechselteile', true);
  if (g.geloest('kufe') && g.hat('drechselteile')) g.nimm('drechselteile');
  g.speichern();
  if (g.geloest('abschluss')) {
    if (z.ort !== 'buero') await g.geheZu('buero', 'hof');
    await abschlussSzene(g);
  }
}

export const kapitel2 = {
  nummer: 2,
  titel: 'The Wish Book and the Runner',
  // Die große Uhr (und die Archivuhr) zeigen beim ersten Schlag ein Uhr mittags; jeder Schlag ist
  // eine Viertelstunde. Der Weihnachtsmann hält gerade Mittagsruhe.
  uhrStart: 13,
  start: {
    ort: 'buero', x: 110, y: 164,
    inventar: ['t_hilferuf', 'fips', 'zuckerstange', 'kurbel', 't_maus', 'laterne', 'teigreste', 'lebkuchen'],
    flags: { fips_dabei: true, fips_gefunden: true, zimt_genommen: true },
  },
  gegenstaende,
  sprecher,
  orte: { buero, hof, archiv, schmiede, backstube },
  kombinieren,
  passtNicht,
  nochmalAngesehen,
  mitFigur,
  tipp,
  takt,
  uhrschlag,
  intro,
  fortsetzen,
};

export { huhuLage, gegenstaende, sprecher };
