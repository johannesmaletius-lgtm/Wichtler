// Kapitel 1: Die Werkstatt. Rätselkette siehe design/kapitel-1.json, Dialoge design/dialoge-kapitel-1.md.
import { R, P, kreis } from '../engine/pixel.js';
import { LAGE, ORTE, zeichneFigur, figur } from '../art/orte.js';
import { mausBild } from '../art/figuren.js';
import { klang } from '../engine/klang.js';
import { OPT, warte } from '../engine/spiel.js';
import { ZUFALL, tippGeber, passtNicht, nochmalGefragt, nochmalAngesehen, mitFigur as mitFigurAllgemein, plaudern, PLAUSCH_OPTION } from './gemeinsam.js';
import { sockenMemory } from '../minispiele/socken.js';

const L = LAGE;
const UHR_START = 10; // Stunde des ersten Uhrschlags (vormittags, vor dem „noon bell“)

// ---------- Knorz und die Uhr ----------

const SITZ = [162, 118];
const KNORZ_Y = 146;
const AN_DER_UHR = 62;

function knorzLage(g) {
  const t = g.seitSchlag();
  const schonGeschlagen = g.zustand.letzterSchlag > 0;
  if (schonGeschlagen && t < 1.4) return { modus: 'geht', x: 150 - (t / 1.4) * (150 - AN_DER_UHR), richtung: 'links' };
  if (schonGeschlagen && t < 9.4) return { modus: 'stempelt', x: AN_DER_UHR };
  if (schonGeschlagen && t < 10.8) return { modus: 'zurueck', x: AN_DER_UHR + ((t - 9.4) / 1.4) * (150 - AN_DER_UHR), richtung: 'rechts' };
  return { modus: 'sitzt', x: SITZ[0] };
}

// Wer Knorz' Sachen anfasst, während er hinsieht, den behält er im Auge: Wurde Wichtler im letzten
// Drittel vor dem Uhrschlag erwischt, stempelt Knorz dieses Mal mit dem Blick über die Schulter.
// So hilft Dauerklicken nicht, wer das Muster erkannt hat und ruhig wartet, verliert nichts.
const WACH_ANTEIL = 0.35;

// Beim Uhrschlag entschieden und gespeichert: Wird Wichtler danach nochmal erwischt, ändert das
// nichts mehr an diesem Stempeln.
function wachsam(g) {
  return g.zustand.letzterSchlag > 0 && g.zustand.flags.wachsamBei === g.zustand.letzterSchlag;
}

function knorzWeg(g) {
  const t = g.seitSchlag();
  return g.zustand.letzterSchlag > 0 && t >= 0.5 && t < 10.2 && !wachsam(g);
}

async function erwischt(g, satz) {
  const amTisch = knorzLage(g).modus === 'sitzt';
  g.zustand.flags.erwischt = Math.round(g.zustand.spielzeit * 10) / 10;
  if (!amTisch) return g.sag('knorz', 'I see you, Elfie! Hands off! Today I have eyes in the back of my head.');
  await g.sag('knorz', satz);
  await g.sag('knorz', 'I\'m keeping an eye on you. Later, while I clock in, too.');
}

// ---------- Gegenstände und Themen ----------

const gegenstaende = {
  staubwedel: { name: 'Feather duster', symbol: 'staubwedel', ansehen: 'A feather duster. Stampwell dusts the socks with it every morning. One by one.' },
  zuckerstange: { name: 'Candy cane', symbol: 'zuckerstange', ansehen: 'A candy cane. Long, hard, with a hook at the end. Much too good to just eat.' },
  kurbel: { name: 'Music box crank', symbol: 'kurbel', ansehen: 'A small brass crank. Without whatever it belongs to, it\'s just a very small handle.' },
  maus: { name: 'Tin mouse', symbol: 'maus', ansehen: 'A mouse made of tin. It doesn\'t move. Somehow I have to get it going.' },
  maus_auf: { name: 'Wound-up tin mouse', symbol: 'maus_auf', ansehen: 'It\'s whirring in my hand. It wants to run. Anywhere at all.' },
  fips: { name: 'Pip', symbol: 'fips', ansehen: 'Pip. My best friend. Small enough for any hole, and he climbs like a squirrel. Just not in the dark.' },
  kellerschluessel: { name: 'Cellar key', symbol: 'kellerschluessel', ansehen: 'The tag says "Cellar". In Stampwell\'s handwriting, so very neat.' },
  formular: { name: 'Blank form', symbol: 'formular', ansehen: '"Pass, type W. Approved by:" and then an empty space. A very official empty space.' },
  formular_gestempelt: { name: 'Stamped form', symbol: 'formular_gestempelt', ansehen: 'Stamped! The star looks almost real. And it smells a little like gingerbread.' },
  passierschein: { name: 'Pass', symbol: 'passierschein', ansehen: 'A real pass, signed off by Stampwell. Now I\'m officially somebody.' },
  zimtstange: { name: 'Cinnamon stick', symbol: 'zimtstange', ansehen: 'Sugarplum\'s last cinnamon stick. It smells like Christmas.' },
  teig: { name: 'Soft dough', symbol: 'teig', ansehen: 'Soft gingerbread dough. Squishy, a little sticky, and it smells wonderful.' },
  teigstempel_weich: { name: 'Soft dough stamp', symbol: 'teigstempel_weich', ansehen: 'The print of Stampwell\'s stamp, in dough. Still very soft. It won\'t last long.' },
  stempel: { name: 'Gingerbread stamp', symbol: 'stempel', ansehen: 'My very own stamp. Made of gingerbread, baked hard. The star is perfect.' },
  teigreste: { name: 'Dough scraps', symbol: 'teigreste', ansehen: 'Sticky dough scraps. Sugarplum says dough is the best thing for patching.' },
  lebkuchen: { name: 'Crooked gingerbread', symbol: 'lebkuchen', ansehen: 'Too crooked to sell. Sugarplum says the crooked ones taste the best. Some people think so too.' },
  laterne: { name: 'Lantern', symbol: 'laterne', ansehen: 'An old lantern without a flame. A lantern without a flame is still half a lantern.' },
  t_hilferuf: { name: 'Topic: Call for help', symbol: 't_hilferuf', thema: true, ansehen: 'Santa needs help fixing things. Today. Before dark.' },
  t_maus: { name: 'Topic: Stampwell and the mouse', symbol: 't_maus', thema: true, ansehen: 'Stampwell jumped onto his desk because of a tin mouse. That\'s the best story of the year.' },
  t_zimt: { name: 'Topic: Missing cinnamon', symbol: 't_zimt', thema: true, ansehen: 'Sugarplum\'s star cookies are missing cinnamon. The last stick is at the very top of the shelf.' },
  t_bart: { name: 'Topic: Stampwell\'s beard', symbol: 't_bart', thema: true, ansehen: 'Stampwell combs his beard a hundred times every morning. He is terribly proud of it.' },
};

const sprecher = {
  wichtler: { name: 'Elfie', farbe: '#a6e88e' },
  fips: { name: 'Pip', farbe: '#9fd0ff' },
  knorz: {
    name: 'Stampwell', farbe: '#ffd772',
    pos(g) {
      if (g.zustand.ort !== 'vorzimmer') return g.zustand.ort === 'sockenkammer' ? [292, 44] : [160, 30];
      const k = knorzLage(g);
      return k.modus === 'sitzt' ? [SITZ[0], 72] : [k.x, KNORZ_Y - 42];
    },
  },
  marzipa: { name: 'Sugarplum', farbe: '#ff9fc8', pos: () => [128, 116] },
  weihnachtsmann: {
    name: 'Santa', farbe: '#ff8a7e',
    pos(g) {
      if (g.zustand.ort === 'buero') return [200, 84];
      if (g.zustand.ort === 'vorzimmer') return [289, 46];
      return [263, 30];
    },
  },
  hobel: { name: 'Chisel', farbe: '#c8b4ff', pos: () => [44, 60] },
  feile: { name: 'Rasp', farbe: '#ffc08a', pos: () => [94, 60] },
};

// ---------- gemeinsame Klickflächen ----------

function sprachrohr(rechteck) {
  return {
    id: 'rohr', name: 'Speaking tube', rechteck,
    ansehen: 'A speaking tube. Santa uses it to talk to the whole workshop. Talking back is not allowed.',
    async benutzen(g) {
      await g.sag('wichtler', 'Hello? Santa?');
      await g.sag('knorz', 'The speaking tube is for announcements. Not for sock sorters.');
    },
  };
}

// ---------- Sockenkammer ----------

let mausLauf = null;

const sockenkammer = {
  name: 'Sock room',
  hintergrund: ORTE.sockenkammer.hintergrund,
  hinten: ORTE.sockenkammer.hinten,
  laufen: [20, 150, 304, 172],
  eingaenge: { start: [162, 164, 'rechts'], vorzimmer: [286, 158, 'links'] },
  figuren(g, t) {
    if (!mausLauf) return [];
    return [{ y: 152, mal: () => g.welt.x.drawImage(mausBild(), Math.round(mausLauf.x), 146) }];
  },
  flaechen: [
    {
      id: 'rolle', name: 'Roll of wrapping paper', rechteck: [124, 96, 18, 56], geh: [134, 162], wenn: (g) => !g.flag('fips_gefunden'),
      ansehen: 'A roll of wrapping paper. It just giggled. Paper doesn\'t giggle. Usually.',
      async benutzen(g) {
        await g.sag('wichtler', 'Hello?');
        await g.sag('fips', 'Nobody here. Just paper. Rustle, rustle.');
        await g.sag('wichtler', 'Paper that talks. And giggles. And holds on from the inside.');
      },
      mit: {
        async staubwedel(g) {
          klang.kichern();
          await g.sag('fips', 'Hee hee! Don\'t! Stop it, stop it, that tickles!');
          g.setze('fips_gefunden');
          g.setze('fips_dabei');
          g.fips.x = 150; g.fips.y = 164;
          g.gib('fips', true);
          g.loese('fips');
          await g.sagAlle([
            ['fips', 'I wasn\'t hiding. I was testing the paper.'],
            ['wichtler', 'Pip, Santa needs help. Are you in?'],
            ['fips', 'An adventure? A safe one?'],
            ['wichtler', 'Totally safe. Almost.'],
            ['fips', 'Almost is good. Almost is nearly all the way.'],
            ['wichtler', 'And you\'re the best climber at the North Pole. That could come in handy.'],
            ['fips', 'Shelves, curtains, Christmas trees. If it goes up, I go up. Just not into the dark. The dark and I are not friends.'],
          ]);
          klang.aufheben();
          g.hinweis('Pip is with you now. You can use him on things, just like an item.', 7);
        },
      },
    },
    {
      id: 'wedel', name: 'Feather duster', rechteck: [204, 44, 18, 46], geh: [212, 162], wenn: (g) => !g.flag('wedel_genommen'),
      ansehen: 'A feather duster. Stampwell dusts the socks with it every morning. One by one.',
      async benutzen(g) {
        g.setze('wedel_genommen');
        g.gib('staubwedel');
        await g.sag('wichtler', 'Achoo! Soft and feathery. Feathers tickle.');
      },
    },
    {
      id: 'spieluhr', name: 'Broken music box', rechteck: [234, 104, 18, 14], geh: [240, 162],
      ansehen: 'A broken music box. Something is rattling inside. The hole is too small for my hand.',
      async benutzen(g) {
        if (g.geloest('kurbel')) return g.sag('wichtler', 'Empty. It doesn\'t play anymore. Well, it doesn\'t have a crank anymore either.');
        await g.sag('wichtler', 'I can\'t get my hand in. Not even my smallest finger.');
      },
      mit: {
        async fips(g) {
          if (g.geloest('kurbel')) return g.sag('fips', 'There\'s nothing left in there. Just dust. And a button. Do you want a button?');
          await g.sag('fips', 'Let me try. I can fit through there.');
          await g.sag('fips', 'I see something! A crank, and a mouse! Don\'t worry, it\'s made of tin.');
          g.gib('kurbel');
          g.gib('maus', true);
          g.loese('kurbel');
        },
        async zuckerstange(g) { await g.sag('wichtler', 'The candy cane is too thick for the hole.'); },
        async staubwedel(g) { await g.sag('wichtler', 'The duster won\'t go around the corner. It just tickles the music box.'); },
        async kurbel(g) { await g.sag('wichtler', 'The crank came out of there. Putting it back won\'t fix anything.'); },
        async maus(g) { await g.sag('wichtler', 'Back into the box? No. That mouse has been in there long enough.'); },
      },
    },
    {
      id: 'kiste', name: 'Reject box', rechteck: [220, 116, 46, 40], geh: [240, 162],
      ansehen: 'The reject box. Everything that isn\'t in order. I think Stampwell would like me in there too.',
      async benutzen(g) {
        const n = g.zaehle('kiste_wuehlen');
        if (n === 1) return g.sag('wichtler', 'A spinning top without a tip. A teddy bear without a growl. And on top, a broken music box.');
        await g.sag('wichtler', ZUFALL(['The teddy bear still won\'t growl. I asked nicely.', 'Still a spinning top without a tip. It\'s not going to grow one.', 'Rejects. Like me, says Stampwell. I think we\'re all just a bit different.']));
      },
      mit: {
        async maus(g) { await g.sag('wichtler', 'Back in the reject box? It\'s the best thing that was ever in there.'); },
        async lebkuchen(g) { await g.sag('wichtler', 'Crooked is not a reject. Crooked is a style.'); },
        async staubwedel(g) { await g.sag('wichtler', 'If I dust the rejects, they\'re still rejects. Just cleaner ones.'); },
      },
    },
    {
      id: 'sockenberg', name: 'Sock mountain', rechteck: [12, 96, 108, 62], geh: [70, 164],
      ansehen: 'Two thousand four hundred pairs of socks. Roughly. I stopped counting at eleven.',
      async benutzen(g) {
        if (g.geloest('zuckerstange')) {
          return g.sag('wichtler', ZUFALL(['A sock with a hole. A sock with two holes. A sock that is nothing but hole.', 'Nine pairs sorted. The mountain hasn\'t noticed.', 'More sorting? Maybe after Christmas. The one after next.']));
        }
        if (!g.flag('memory_erklaert')) {
          g.setze('memory_erklaert');
          await g.sag('wichtler', 'Every sock has a little sign stitched on its sole. Star with star, bell with bell. Here goes.');
        } else await g.sag('wichtler', ZUFALL(['Once more. Two at a time.', 'Right. Socks. Again.']));
        sockenOeffnen(g);
      },
      mit: {
        async maus_auf(g) { await g.sag('wichtler', 'In the sock mountain, the mouse would just get lost. Like everything else in there.'); },
        async maus(g) { await g.sag('wichtler', 'Hide the mouse in the socks? Then I\'d have to sort it out again.'); },
        async staubwedel(g) { await g.sag('wichtler', 'Dusting socks one by one is Stampwell\'s job. Mine is sorting them.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'It came out of there. I\'m not putting it back.'); },
        async fips(g) { await g.sag('fips', 'In there? I\'d never find my way out again. Socks all the way down.'); },
      },
    },
    {
      id: 'regal', name: 'Sock shelf', rechteck: [12, 20, 98, 60], geh: [60, 160],
      ansehen: 'Sock boxes. Sorted by color, size and smell. Stampwell\'s pride and joy.',
      async benutzen(g) { await g.sag('wichtler', 'If I take out a single box, Stampwell will hear the order cracking.'); },
      mit: { async fips(g) { await g.sag('fips', 'I could climb that in my sleep. But up there are only more socks.'); } },
    },
    {
      id: 'fenster', name: 'Window', rechteck: [147, 25, 52, 44], geh: [172, 162],
      ansehen: 'It\'s snowing outside. Tonight the sleigh has to fly. With or without socks.',
      async benutzen(g) { await g.sag('wichtler', 'Locked tight. Stampwell says fresh air makes socks run away.'); },
    },
    sprachrohr([256, 34, 14, 18]),
    {
      id: 'tuer', name: 'Front office', rechteck: [274, 46, 36, 80], geh: [290, 158], ausgang: 'vorzimmer', eingang: 'sockenkammer',
      async darf(g) {
        if (g.geloest('socken_weg')) return true;
        await g.sag('knorz', ZUFALL(['Socks, Elfie. They won\'t walk away on their own.', 'Where are you going, Elfie? The socks won\'t sort themselves.']));
        return false;
      },
      mit: {
        async maus_auf(g) {
          g.schau('rechts');
          await g.sag('wichtler', 'Run, little mouse. Run to Stampwell.');
          // Erst den Zustand, dann Lauf und Geschrei: Wer mittendrin neu lädt, verliert die Maus nicht.
          g.nimm('maus_auf');
          g.gib('t_maus', true);
          g.loese('socken_weg');
          klang.surren();
          mausLauf = { x: 278 };
          while (mausLauf.x < 312) { mausLauf.x += 1.2; await warte(16); }
          mausLauf = null;
          klang.piep();
          await g.sagAlle([
            ['knorz', 'A mouse! A mouse!'],
            ['knorz', 'Elfie! Do something! No, don\'t do anything! Stay where you are!'],
            ['wichtler', 'I\'ll stay where I am. And where I am is about to be somewhere else.'],
          ]);
          klang.aufheben();
          if (g.flag('fips_dabei')) await g.sag('fips', 'Now, quick!');
        },
        async maus(g) { await g.sag('wichtler', 'The mouse won\'t go. It\'s made of tin, and tin isn\'t in the mood.'); },
      },
    },
  ],
};

// ---------- Socken-Memory (Minispiel, src/minispiele/socken.js) ----------

// Die Sätze stehen hier, damit das Sprachskript sie findet. Das Memory selbst spricht nicht.
function sockenOeffnen(g) {
  sockenMemory(g, {
    paare: 9,
    fehl(g2, { fehler, kannte }) {
      if (!g2.frei()) return;
      if (kannte && g2.zaehle('memory_kannte') % 2 === 1) {
        g2.aktion(() => g2.sag('wichtler', ZUFALL([
          'Wait. I saw that sign a moment ago. Where was it?',
          'I know I saw that one already. Somewhere over there.',
          'That one had a partner. I just had it in my hand!',
        ])));
      } else if (fehler === 2) {
        g2.aktion(() => g2.sag('wichtler', 'Those two don\'t match. Not even a little bit.'));
      } else if (fehler % 6 === 0 && g2.fipsDabei()) {
        g2.aktion(() => g2.sag('fips', ZUFALL([
          'From the top they all look the same. That\'s the mean part.',
          'My eyes are going round in circles. Like Chisel\'s rocking horse.',
        ])));
      } else if (fehler % 6 === 0) {
        g2.aktion(() => g2.sag('wichtler', ZUFALL([
          'Socks. Socks everywhere. I\'m starting to see stars. Oh, wait, that\'s a sock too.',
          'Stampwell does this every day? No wonder he\'s grumpy.',
          'Concentrate, Elfie. Star with star. Bell with bell.',
        ])));
      }
    },
    paar(g2, n) {
      if (!g2.frei()) return;
      if (n === 1) g2.aktion(() => g2.sag('wichtler', 'A pair! Stampwell would be proud. A tiny bit.'));
      else if (n === 5) g2.aktion(() => g2.sag('wichtler', 'More than half! Only four more pairs.'));
    },
    fertig(g2) { g2.aktion(() => sockenFertig(g2)); },
    zu(g2) {
      g2.aktion(() => g2.sag('wichtler', ZUFALL(['Later. The socks won\'t run away.', 'I need a break from socks. Just a short one.'])));
    },
  });
}

async function sockenFertig(g) {
  // Erst der Zustand, dann das Gespräch: Wer mittendrin neu lädt, behält die Zuckerstange.
  g.gib('zuckerstange');
  g.loese('zuckerstange');
  klang.aufheben();
  await g.sag('wichtler', 'Nine pairs! Only two thousand three hundred ninety-one to go.');
  await g.sag('knorz', 'What\'s rustling over there? Elfie! Tell me that\'s not a mouse!');
  await g.sag('wichtler', 'Just socks. And under the socks...');
  await g.sag('wichtler', 'A candy cane! Who hides a candy cane in a mountain of socks?');
  await g.sag('knorz', 'Mice are against the rules. Remember that.');
  await g.sag('wichtler', 'He\'s scared of mice. I\'ll remember that.');
}

// ---------- Vorzimmer ----------

const vorzimmer = {
  name: 'Front office',
  hintergrund: ORTE.vorzimmer.hintergrund,
  laufen: [16, 150, 312, 172],
  eingaenge: { sockenkammer: [30, 158, 'rechts'], werkstatt: [302, 160, 'links'], start: [160, 160, 'rechts'] },
  hinten(x, g, t) {
    ORTE.vorzimmer.stempeluhrZeiger(x, g);
    const k = knorzLage(g);
    if (k.modus === 'sitzt') {
      const zappel = g.geloest('socken_weg') && Math.sin(t * 1.3) > 0.9 ? 1 : 0;
      zeichneFigur(x, 'knorz', 'vorn', 0, SITZ[0] + zappel, SITZ[1]);
    }
    x.drawImage(ORTE.vorzimmer.tischVorn(), 0, 0);
    ORTE.vorzimmer.stempelBild(x, L.vorzimmer.stempel[0], L.vorzimmer.stempel[1]);
    R(x, '#a8a8a8', 193, 106, 4, 1); // Kettchen
    if (g.flag('schublade_offen')) {
      const [sx, sy, sw] = L.vorzimmer.schublade;
      R(x, '#3a2416', sx - 1, sy - 3, sw + 2, 3);
    }
  },
  figuren(g, t) {
    const k = knorzLage(g);
    if (k.modus === 'sitzt') return [];
    return [{
      y: KNORZ_Y,
      mal: () => {
        if (k.modus === 'stempelt') zeichneFigur(g.welt.x, 'knorz', wachsam(g) ? 'vorn' : 'hinten', 0, k.x, KNORZ_Y);
        else zeichneFigur(g.welt.x, 'knorz', k.richtung, 1 + (Math.floor(t * 8) % 4), k.x, KNORZ_Y);
      },
    }];
  },
  async betreten(g) {
    if (g.geloest('socken_weg') && !g.flag('knorz_nach_maus')) {
      g.setze('knorz_nach_maus');
      await g.sagAlle([
        ['knorz', 'It\'s still here. Somewhere. Under the cabinet. I can feel it.'],
        ['knorz', 'I\'m keeping my eyes on the floor. The whole floor.'],
        ['fips', 'Then he\'s not keeping his eyes on us.'],
      ]);
    }
  },
  flaechen: [
    {
      id: 'stempel', name: 'Stampwell\'s stamp', rechteck: [184, 93, 13, 15], geh: [192, 156],
      ansehen: 'The Stamp of Order. A star, with tiny letters around it that say "Approved". It\'s chained to the desk.',
      async benutzen(g) {
        if (!knorzWeg(g)) return erwischt(g, 'Hands off. The stamp is property of Order.');
        await g.sag('wichtler', ZUFALL(['Chained down. Of course. Stampwell trusts nobody. Not even his own desk.', 'It won\'t budge. Stampwell and his stamp belong together, like a chain and its padlock.']));
      },
      mit: {
        async teig(g) {
          if (!knorzWeg(g)) return erwischt(g, 'Elfie. What. Are. You. Doing. With. Dough.');
          g.tausche('teig', 'teigstempel_weich');
          g.zustand.timer.teig = g.zustand.spielzeit + 80;
          g.zustand.timer.teigWarnung = false;
          g.loese('abdruck');
          await g.sag('wichtler', 'Press, and lift. A perfect print. Now it has to get hard before it melts away!');
        },
        async formular(g) {
          if (!knorzWeg(g)) return erwischt(g, 'Hands off my stamp. And off my forms.');
          await g.sag('wichtler', 'The stamp is chained down, and the form won\'t fit under it. Hmm.');
        },
        async teigstempel_weich(g) { await g.sag('wichtler', 'I already have the print. Now it has to go in the oven.'); },
      },
    },
    {
      id: 'schublade', name: 'Drawer', rechteck: [176, 116, 30, 16], geh: [191, 156],
      ansehen: 'Stampwell\'s drawer. Everything he won\'t hand out is in there.',
      async benutzen(g) {
        if (!knorzWeg(g)) return erwischt(g, 'Hands off my drawer!');
        if (g.geloest('formular')) return g.sag('wichtler', 'Only paper clips. Sorted by size.');
        g.setze('schublade_offen');
        await g.sag('wichtler', 'No forms in here. Just a key. The tag says "Cellar".');
        g.gib('kellerschluessel');
        g.setze('schublade_offen', false);
        g.loese('formular');
        if (g.flag('fips_dabei')) await g.sag('fips', 'The forms must be in the cellar. Stampwell keeps everything in the cellar.');
      },
    },
    {
      id: 'knorz', name: 'Head Elf Stampwell', geh: [168, 156],
      rechteck: (g) => {
        const k = knorzLage(g);
        return k.modus === 'sitzt' ? [148, 78, 30, 30] : [k.x - 8, KNORZ_Y - 38, 16, 38];
      },
      ansehen: 'Head Elf Stampwell. He looks like he\'s already stamped three people today.',
      async benutzen(g) {
        if (knorzLage(g).modus !== 'sitzt') return g.sag('knorz', 'Do not disturb. I am stamping.');
        await knorzGespraech(g);
      },
      mit: {
        async formular_gestempelt(g) { await passierscheinPruefen(g); },
        async formular(g) { await g.sag('knorz', 'A blank form. That has to be stamped. By me. And I am not stamping anything. Not today.'); },
        async t_hilferuf(g) { await nochmal(g, 'knorz', 'k_hilferuf'); await g.sag('knorz', 'Santa needs help from skilled workers. You are a sock worker.'); },
        async t_maus(g) {
          if (g.zaehle('k_maus') > 1) return g.sag('knorz', 'You said it again. In your head. I could hear it.');
          await g.sag('knorz', 'Do. Not. Say. That. Word.');
        },
        async t_bart(g) { await nochmal(g, 'knorz', 'k_bart'); await g.sag('knorz', 'My beard is none of your business. A hundred strokes. Every morning. None of your business.'); },
        async t_zimt(g) { await nochmal(g, 'knorz', 'k_zimt'); await g.sag('knorz', 'Cinnamon is a matter for the bakery. I am Order.'); },
        async fips(g) {
          if (g.zaehle('k_fips') > 1) return g.sagAlle([['fips', 'Hello again, Mister Stampwell!'], ['knorz', 'Hello is not on any form.']]);
          await g.sagAlle([['fips', 'Hello, Mister Stampwell!'], ['knorz', 'Two sock sorters. Twice the mess.']]);
        },
        async staubwedel(g) { await g.sag('knorz', 'My duster! You will put it back. Exactly where it was. Exactly at that angle.'); },
        async zuckerstange(g) { await g.sag('knorz', 'Sweets are eaten at the break. The break is at a quarter past four. Not now.'); },
        async kurbel(g) { await g.sag('knorz', 'A crank. Without a form. Where did that come from?'); },
        async kellerschluessel(g) { await g.sag('wichtler', 'Better not. He would only ask where I got it. And then he would know.'); },
        async laterne(g) { await g.sag('knorz', 'A lantern with no flame. A lamp that does not light is disorder with a handle.'); },
        async teig(g) {
          if (knorzLage(g).modus !== 'sitzt') return g.sag('wichtler', 'Not while he\'s looking this way. Or that way.');
          await g.sag('knorz', 'Dough? On my desk? Dough belongs in the bakery. And you belong in the sock room.');
        },
        async teigstempel_weich(g) { await g.sag('wichtler', 'Show him that? Then I might as well hand him the whole plan.'); },
        async stempel(g) { await g.sag('wichtler', 'If he sees that, he\'ll stamp me. With his real one.'); },
        async zimtstange(g) { await g.sag('knorz', 'Cinnamon is a matter for the bakery. I am Order.'); },
        async lebkuchen(g) { await g.sag('knorz', 'Crooked. Disorderly. Take it away before it gives the forms ideas.'); },
        async teigreste(g) { await g.sag('knorz', 'Scraps! Crumbs! On my desk! Elfie!'); },
        async passierschein(g) { await g.sag('knorz', 'Yes, yes. It\'s a pass. I stamped it myself, apparently. Off you go.'); },
      },
      async mitSonst(g) {
        if (g.zaehle('k_sonst') % 3 === 0) return g.sag('knorz', 'Elfie, my desk is not a lost and found.');
        await g.sag('knorz', ZUFALL(['That doesn\'t belong on my desk.', 'Is that on a form? No? Then I don\'t want it.']));
      },
    },
    {
      id: 'stempeluhr', name: 'Time clock', rechteck: [48, 72, 28, 48], geh: [70, 158],
      ansehen: 'The time clock. Every time the big workshop clock strikes, Stampwell punches his card here. Every. Single. Time.',
      async benutzen(g) {
        if (g.zaehle('stempeluhr') === 1) return g.sag('wichtler', 'I don\'t have a card. I\'m just a sock sorter.');
        await g.sag('wichtler', ZUFALL(['Still no card. Still a sock sorter.', 'Click. Nothing. It only clicks for Stampwell.']));
      },
      mit: {
        async formular(g) { await g.sag('wichtler', 'A form is not a time card. Stampwell would explain that to me for an hour.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Punch in a candy cane? Then it would be on time. But still a candy cane.'); },
      },
    },
    {
      id: 'kissen', name: 'Ink pad', rechteck: [168, 101, 16, 6], geh: [180, 156],
      ansehen: 'An ink pad. Red ink. Redder than Stampwell when he sees a mouse.',
      async benutzen(g) {
        if (!knorzWeg(g)) return erwischt(g, 'Fingers off the ink! Ink is for stamps, not for elves.');
        await g.sag('wichtler', 'Red fingers. Very official. But nothing to stamp them with.');
      },
    },
    {
      id: 'papier', name: 'Stack of papers', rechteck: [125, 97, 22, 9], geh: [140, 156],
      ansehen: 'Forms. Filled out, stamped, filed away. All of them already used.',
      async benutzen(g) {
        if (!knorzWeg(g)) return erwischt(g, 'Those are filed. Filed means: hands off.');
        await g.sag('wichtler', 'All used. All stamped. All with somebody else\'s name on them.');
      },
    },
    {
      id: 'schild', name: 'Sign', rechteck: [98, 14, 124, 23],
      ansehen: '"Order is half of Christmas." And the other half? It doesn\'t say.',
      async benutzen(g) { await g.sag('wichtler', 'Too high. And if I added the other half, Stampwell would take down the whole sign.'); },
    },
    {
      id: 'buero', name: 'Santa\'s office', rechteck: [228, 30, 52, 96], geh: [254, 156],
      ansehen: 'The door to the office. Somebody very important is coughing behind it.',
      async benutzen(g) { await bueroTuer(g); },
      mit: {
        async passierschein(g) { await zumWeihnachtsmann(g); },
        async formular_gestempelt(g) { await passierscheinPruefen(g); },
      },
    },
    sprachrohr([282, 50, 14, 20]),
    { id: 'tuerLinks', name: 'Sock room', rechteck: [4, 46, 34, 80], geh: [22, 158], ausgang: 'sockenkammer', eingang: 'vorzimmer' },
    { id: 'durchgang', name: 'Workshop', rechteck: [296, 42, 24, 84], geh: [310, 160], ausgang: 'werkstatt', eingang: 'vorzimmer' },
  ],
};

// Wiederholte Frage: Die Figur sagt zuerst, dass sie das schon gehört hat.
async function nochmal(g, wer, frage) {
  const vorweg = nochmalGefragt(g, frage);
  if (vorweg) await g.sag(wer, vorweg);
}

// Die Bürotür. Sitzt Knorz am Tisch, sieht er Wichtler. Stempelt er gerade mit dem Rücken zum Raum,
// sieht er nichts, aber er hört die Tür quietschen.
async function bueroTuer(g) {
  if (g.hat('passierschein')) return zumWeihnachtsmann(g);
  const k = knorzLage(g);
  const n = g.zaehle('buero_tuer');
  if (k.modus === 'stempelt' && !wachsam(g)) {
    await g.sag('wichtler', ZUFALL(['Tiptoe, tiptoe.', 'Quietly now. Very, very quietly.']));
    klang.nein();
    if (n % 3 === 1) {
      await g.sag('knorz', 'I heard that! That was the office door. Nobody gets in there without a pass, Elfie. Not even on tiptoe.');
    } else if (n % 3 === 2) {
      await g.sag('knorz', 'Squeak goes the door. And squeak goes my patience. No pass, no office.');
    } else {
      await g.sag('knorz', 'I don\'t need to turn around. That door squeaks in exactly the key of disorder.');
    }
    if (g.flag('fips_dabei') && !g.flag('tuer_quietscht')) {
      g.setze('tuer_quietscht');
      await g.sag('fips', 'That door squeaks louder than me when I\'m tickled.');
    }
    return;
  }
  if (n === 1) return g.sag('knorz', 'Stop! Nobody gets into the office without a pass. Nobody. At all.');
  await g.sag('knorz', ZUFALL([
    'Still no pass. Still no office.',
    'Elfie. The door. The pass. We have been over this.',
    'Every time you touch that door handle without a pass, a form cries somewhere.',
  ]));
}

async function knorzGespraech(g) {
  await g.sag('knorz', 'What?');
  for (;;) {
    const opt = [
      ['zum', 'I want to see Santa.'],
      ['pass', 'What is a pass?'],
      ['uhr', 'Why do you clock in at the clock?'],
    ];
    if (g.geloest('socken_weg')) opt.push(['maus', 'Is the mouse still here?']);
    opt.push(PLAUSCH_OPTION);
    opt.push(['tschuess', 'Nothing. Bye.']);
    const i = await g.waehle(opt.map((o) => o[1]));
    const k = opt[i][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'knorz'); continue; }
    if (k === 'zum') {
      await g.sag('wichtler', 'I want to see Santa. He called for help.');
      await nochmal(g, 'knorz', 'k_zum');
      await g.sag('knorz', 'Without a pass: no. With a pass: maybe.');
    } else if (k === 'pass') {
      await nochmal(g, 'knorz', 'k_pass');
      await g.sagAlle([
        ['knorz', 'A form. Stamped. With my stamp.'],
        ['wichtler', 'And how do I get one?'],
        ['knorz', 'You don\'t.'],
      ]);
    } else if (k === 'uhr') {
      await nochmal(g, 'knorz', 'k_uhr');
      await g.sagAlle([
        ['knorz', 'Every quarter of an hour, when the big clock strikes, I clock in to show that I am here. Order.'],
        ['wichtler', 'And while you do that, you turn your back on the whole room?'],
        ['knorz', 'Order doesn\'t need eyes in the back of its head.'],
      ]);
    } else if (k === 'maus') {
      if (g.zaehle('k_maus') > 1) await g.sag('knorz', 'You said it again. In your head. I could hear it.');
      else await g.sag('knorz', 'Do. Not. Say. That. Word.');
    }
  }
}

async function passierscheinPruefen(g) {
  if (knorzLage(g).modus !== 'sitzt') return g.sag('knorz', 'Do not disturb. I am stamping.');
  await g.sagAlle([
    ['wichtler', 'Here. My pass. Stamped.'],
    ['knorz', 'Hmm. Stamped. All in order.'],
    ['knorz', 'Sniff, sniff. That smells like gingerbread.'],
  ]);
  const opt = [['duft', 'That\'s the new Christmas scent for forms.'], ['hunger', 'I\'m hungry.']];
  if (g.hat('t_bart')) opt.push(['bart', 'Your beard looks especially curly today.']);
  const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
  if (k === 'bart') {
    await g.sag('wichtler', 'Your beard looks especially curly today.');
    await g.sag('knorz', 'Why, thank you. A hundred times. Every morning. You can tell, can\'t you?');
    await g.sag('knorz', 'Oh, all right. Stamped is stamped. Off you go.');
    g.tausche('formular_gestempelt', 'passierschein');
    g.loese('passierschein');
    return;
  }
  if (k === 'duft') {
    await g.sag('wichtler', 'That\'s the new Christmas scent for forms.');
    await g.sag('knorz', 'There is no new scent. I would have approved it.');
  } else {
    await g.sag('wichtler', 'I\'m hungry.');
    await g.sag('knorz', 'There\'s no eating here. Here, we stamp.');
  }
  await g.sag('knorz', 'Denied. Dismissed.');
  if (g.flag('fips_dabei')) await g.sag('fips', 'So close. There must be some way to soften him up.');
}

async function zumWeihnachtsmann(g) {
  if (knorzLage(g).modus === 'stempelt') await g.sag('knorz', 'Is that the office door? Elfie? I can hear a pass rustling. Fine. In you go.');
  else await g.sag('knorz', 'With a pass. Well, there you go. But keep it quiet. He has a cold.');
  await g.geheZu('buero', 'vorzimmer');
}

// ---------- Werkstatt ----------

const werkelSaetze = {
  hobel: [
    'Stampwell? He only turns away when the big clock strikes. Then he clocks in. Like clockwork, only grumpier.',
    'Sugarplum is baking star cookies today. You can smell them all the way over here. But she says something is missing.',
    'Santa has a cold. Today of all days.',
  ],
  feile: [
    'I carve wooden horses. Horse number three hundred twelve. Only nine thousand six hundred eighty-eight to go.',
    'There are forms in the cellar to last until the year twenty-six hundred. Stampwell plans ahead. And he locks up everything. Everything.',
    'Sugarplum? She loves gossip. News travels through her bakery faster than the smell of cookies.',
  ],
};

function werkel(id, name, rechteck) {
  return {
    id, name, rechteck, geh: [id === 'hobel' ? 60 : 108, 150],
    ansehen: id === 'hobel' ? 'Chisel. He has been building rocking horses for as long as there have been rocking horses.' : 'Rasp. She carves wooden horses and knows everything about everybody.',
    async benutzen(g) {
      const alle = g.zustand.flags[`satz_${id}`] || 0;
      const n = alle % werkelSaetze[id].length;
      g.setze(`satz_${id}`, alle + 1);
      // Wer alles gehört hat und weiterfragt, hört es noch einmal, aber mit einem Seufzer davor.
      if (alle >= werkelSaetze[id].length) await nochmal(g, id, `werkel_${id}_${n}`);
      await g.sag(id, werkelSaetze[id][n]);
    },
    mit: {
      async t_maus(g) {
        if (g.zaehle(`w_maus_${id}`) > 1) return g.sag(id, 'Tell it again! No, wait. I\'m laughing too hard already.');
        await g.sag(id, 'Stampwell up on his desk? I would have loved to see that!');
      },
      async t_hilferuf(g) { await nochmal(g, id, `w_hilferuf_${id}`); await g.sag(id, 'We heard about it. But we don\'t have a pass. Nobody does.'); },
      async t_bart(g) { await g.sag(id, 'A hundred strokes? I comb my beard once a year. On Christmas Eve. For the photo.'); },
      async t_zimt(g) { await g.sag(id, 'Cinnamon is Sugarplum\'s business. I only know sawdust. Sawdust tastes like nothing.'); },
      async staubwedel(g) { await g.sag(id, 'Dust? In a workshop? The sawdust is part of the decoration.'); },
      async maus(g) { await g.sag(id, 'A tin mouse! I built one like that once. Stampwell confiscated it. For reasons of order.'); },
      async maus_auf(g) { await g.sag(id, 'It\'s whirring! Don\'t let it go in here, it will run straight into the wood shavings.'); },
      async kellerschluessel(g) { await g.sag(id, 'Stampwell\'s cellar key? I didn\'t see anything. I\'m very busy. Look how busy I am.'); },
      async formular(g) { await g.sag(id, 'A blank form! I\'ve wanted one of those for twenty years. But without a stamp, it\'s just paper.'); },
      async lebkuchen(g) { await g.sag(id, 'Crooked, like my rocking horse. Keep it, Elfie. Someone will love it.'); },
    },
    async mitSonst(g) {
      if (g.zaehle(`w_sonst_${id}`) % 3 === 0) return g.sag(id, 'Elfie, I\'m not a lost and found. I\'m a carpenter.');
      await g.sag(id, ZUFALL(['What would I do with that? I have enough tools.', 'Nice. But I can\'t carve it, so I don\'t need it.']));
    },
  };
}

const werkstatt = {
  name: 'Workshop',
  hintergrund: ORTE.werkstatt.hintergrund,
  laufen: [12, 140, 314, 174],
  eingaenge: { vorzimmer: [20, 158, 'rechts'], backstube: [300, 158, 'links'], keller: [214, 168, 'rechts'], start: [160, 160] },
  hinten(x, g, t) {
    ORTE.werkstatt.hinten(x, g, t);
    const [ax, ay] = L.werkstatt.werkel1;
    const [bx, by] = L.werkstatt.werkel2;
    zeichneFigur(x, 'werkel1', 'rechts', 0, ax, ay);
    zeichneFigur(x, 'werkel2', 'links', 0, bx, by);
    const hieb = Math.sin(t * 6) > 0 ? 0 : 3;
    R(x, '#7a4a2a', ax + 4, ay - 16 + hieb, 1, 6); R(x, '#8a8a8a', ax + 3, ay - 17 + hieb, 4, 2);
    const feil = Math.round(Math.sin(t * 9) * 2);
    R(x, '#a8a8a8', bx - 7 + feil, ay - 9, 5, 1);
    x.drawImage(ORTE.werkstatt.werkbankVorn(), 0, 0);
  },
  flaechen: [
    werkel('hobel', 'Chisel', [36, 66, 18, 30]),
    werkel('feile', 'Rasp', [86, 66, 18, 30]),
    {
      id: 'uhr', name: 'Big workshop clock', rechteck: [142, 4, 36, 106], geh: [160, 150],
      async ansehen(g) {
        const n = g.zaehle('uhr_angesehen');
        if (n === 1) await g.sag('wichtler', 'The big workshop clock. It strikes every quarter of an hour, and then the pendulum stops for a moment, as if it had to think.');
        await uhrzeitSagen(g);
        if (g.uhrPhase() > 0.7) await g.sag('wichtler', 'And the big hand is almost at the next quarter. It\'s about to strike again.');
        else if (n === 1) await g.sag('wichtler', 'There\'s a little bell at the top. That makes the "ding" after the "bong".');
      },
      async benutzen(g) {
        if (g.zaehle('uhr_anfassen') === 1) return g.sag('wichtler', 'Touching it is forbidden. It doesn\'t say so anywhere, but it is.');
        await uhrzeitSagen(g);
      },
      mit: {
        async zuckerstange(g) { await g.sag('wichtler', 'Push the hands forward with the candy cane? Then Stampwell would clock in twice as often. No thanks.'); },
        async kurbel(g) { await g.sag('wichtler', 'The crank is much too small. That clock is wound with a key as big as me.'); },
        async staubwedel(g) { await g.sag('wichtler', 'I could dust it. But the dust has been up there longer than I have. It has rights.'); },
      },
    },
    {
      id: 'werkbank', name: 'Workbench', rechteck: [16, 90, 108, 32], geh: [70, 150],
      ansehen: 'Hammer, files, glue. And a wooden horse without a tail.',
      async benutzen(g) {
        if (g.zaehle('werkbank') === 1) return g.sag('hobel', 'Hands off my bench, Elfie. Everything here is exactly where I lost it.');
        await g.sag('wichtler', 'Chisel would notice if even one splinter were missing.');
      },
      mit: { async staubwedel(g) { await g.sag('wichtler', 'A tail for the wooden horse? Feathers. Hmm. It would be the first horse that could fly. No, that\'s the reindeer\'s job.'); } },
    },
    {
      id: 'regal', name: 'Toy shelf', rechteck: [190, 18, 84, 62], geh: [232, 150],
      ansehen: 'Finished toys. All checked and stamped. Even the balls.',
      async benutzen(g) { await g.sag('wichtler', ZUFALL(['Everything up there is stamped. If I touch it, I\'ll have to be stamped too.', 'Look, don\'t touch. That\'s rule number one in this workshop. And rule number two.'])); },
      mit: { async fips(g) { await g.sag('fips', 'Climb up there? Easy. But the teddy bears are watching. They look strict.'); } },
    },
    {
      id: 'falltuerZu', name: 'Trapdoor', rechteck: [204, 146, 44, 18], geh: [196, 164], wenn: (g) => !g.flag('falltuer_offen'),
      ansehen: 'The trapdoor to the storage cellar. Locked. Of course.',
      async benutzen(g) {
        if (g.zaehle('falltuer') === 1) return g.sag('wichtler', 'Locked. Stampwell has the key. Stampwell has all the keys.');
        await g.sag('wichtler', ZUFALL(['Still locked. Pulling harder doesn\'t make it less locked.', 'Rattle, rattle. Nothing.']));
      },
      mit: {
        async zuckerstange(g) { await g.sag('wichtler', 'Pick the lock with a candy cane? Only in fairy tales. And this is the North Pole.'); },
        async fips(g) { await g.sag('fips', 'Through the keyhole? I\'m small, but not that small.'); },
        async kellerschluessel(g) {
          g.nimm('kellerschluessel');
          g.setze('falltuer_offen');
          klang.aufheben();
          await g.sag('wichtler', 'Click. It\'s open. But it\'s dark down there.');
        },
      },
    },
    {
      id: 'falltuerOffen', name: 'Storage cellar', rechteck: [204, 136, 44, 28], geh: [214, 166], wenn: (g) => g.flag('falltuer_offen'),
      ausgang: 'lagerkeller', eingang: 'werkstatt',
    },
    { id: 'tuerLinks', name: 'Front office', rechteck: [0, 40, 26, 74], geh: [14, 158], ausgang: 'vorzimmer', eingang: 'werkstatt' },
    { id: 'tuerRechts', name: 'Bakery', rechteck: [292, 40, 28, 74], geh: [306, 158], ausgang: 'backstube', eingang: 'werkstatt' },
  ],
};

// ---------- Backstube ----------

const MARZIPA = [128, 158];

const backstube = {
  name: 'Bakery',
  hintergrund: ORTE.backstube.hintergrund,
  laufen: [12, 146, 312, 174],
  eingaenge: { werkstatt: [20, 160, 'rechts'], start: [160, 160] },
  hinten(x, g, t) {
    ORTE.backstube.hinten(x, g, t);
    ORTE.backstube.schuessel(x, g);
    x.drawImage(ORTE.backstube.tischVorn(), 0, 0);
  },
  figuren(g) {
    return [{ y: MARZIPA[1], mal: () => zeichneFigur(g.welt.x, 'marzipa', g.wichtler.x < MARZIPA[0] ? 'links' : 'rechts', 0, MARZIPA[0], MARZIPA[1]) }];
  },
  async betreten(g) {
    if (!g.flag('marzipa_hallo')) {
      g.setze('marzipa_hallo');
      await g.sag('marzipa', 'Elfie! You\'re just the one I need.');
    }
  },
  flaechen: [
    {
      id: 'marzipa', name: 'Sugarplum', rechteck: [118, 120, 20, 40], geh: [150, 162], blick: 'links',
      ansehen: 'Sugarplum, the baker. She smells like sugar and knows everything that happened yesterday.',
      benutzen: (g) => marzipaGespraech(g),
      mit: {
        async zimtstange(g) {
          await g.sagAlle([
            ['marzipa', 'My cinnamon stick! You\'re a treasure. What do you want for it?'],
            ['wichtler', 'A little dough?'],
            ['marzipa', 'Dough? To snack on? Take some. The rest stays in the bowl, in case you need more.'],
          ]);
          g.tausche('zimtstange', 'teig');
          g.loese('teig');
        },
        async t_maus(g) {
          if (g.hat('t_bart')) return g.sag('marzipa', 'I already know that one. Old news. Old bread.');
          await g.sagAlle([
            ['wichtler', 'Stampwell jumped onto his desk because of a tin mouse. That\'s the best story of the year.'],
            ['marzipa', 'No! The great Stampwell! You know what? For that, I\'ll tell you something too.'],
            ['marzipa', 'He combs his beard a hundred times every morning. He counts out loud.'],
            ['marzipa', 'And if someone tells him how lovely and curly it is, he forgets everything else. Everything.'],
          ]);
          g.gib('t_bart');
          g.loese('bart');
        },
        async t_hilferuf(g) { await nochmal(g, 'marzipa', 'm_hilferuf'); await g.sag('marzipa', 'Poor Santa. I sent him tea with honey. Stampwell wouldn\'t let it through. The tea!'); },
        async t_zimt(g) { await nochmal(g, 'marzipa', 'm_zimt'); await g.sag('marzipa', 'Cinnamon! Of course! The last cinnamon stick is up there on the shelf, and I can\'t reach it. Not since October.'); },
        async t_bart(g) {
          if (g.zaehle('m_bart') > 1) return g.sag('marzipa', 'I know, I know. I told you. Hee hee. A hundred times.');
          await g.sag('marzipa', 'A hundred times! Every morning! Hee hee.');
        },
        async teigstempel_weich(g) { await g.sag('marzipa', 'A gingerbread stamp? What a funny idea! But soft dough doesn\'t stay a stamp for long, sweetie.'); },
        async fips(g) {
          if (g.zaehle('m_fips') > 1) return g.sagAlle([['fips', 'Now can I have a cookie?'], ['marzipa', 'Still no cinnamon, still no cookie. Nice try, little one.']]);
          await g.sagAlle([['fips', 'Hello, Sugarplum! Can I have a cookie?'], ['marzipa', 'When they have cinnamon. Not before.']]);
        },
        async staubwedel(g) { await g.sag('marzipa', 'A duster! In a bakery? Then the flour would be flying around even more.'); },
        async zuckerstange(g) { await g.sag('marzipa', 'Keep it, sweetie. I have more candy canes than shelves.'); },
        async maus(g) { await g.sag('marzipa', 'A mouse! Oh, it\'s tin. Still, keep it away from my flour.'); },
        async maus_auf(g) { await g.sag('marzipa', 'Not in here! The last thing my bakery needs is a mouse. Even a tin one.'); },
        async kurbel(g) { await g.sag('marzipa', 'A little crank? My mixer has one of those. Yours is too small, though.'); },
        async kellerschluessel(g) { await g.sag('marzipa', 'Stampwell\'s cellar key? Oh, oh. I didn\'t see that. I see nothing. I\'m baking.'); },
        async formular(g) { await g.sag('marzipa', 'Forms! That\'s Stampwell\'s business. In my bakery, the only form is the cookie cutter.'); },
        async laterne(g) { await g.sag('marzipa', 'An old lantern. I haven\'t got time for lanterns today, sweetie. Only for cookies.'); },
        async lebkuchen(g) { await g.sag('marzipa', 'Keep it! The crooked ones taste the best. Somebody out there knows that.'); },
        async teigreste(g) { await g.sag('marzipa', 'Those are yours now. Dough scraps always come in handy. For patching, for sticking, for snacking.'); },
        async stempel(g) { await g.sag('marzipa', 'Hard as a rock and smells like Christmas. I should bake stamps more often.'); },
        async teig(g) { await g.sag('marzipa', 'That\'s yours, sweetie. You don\'t have to give it back. Please don\'t.'); },
      },
      async mitSonst(g) {
        if (g.zaehle('m_sonst') % 3 === 0) return g.sag('marzipa', 'You\'re bringing me everything except cinnamon, aren\'t you?');
        await g.sag('marzipa', ZUFALL(['What would I do with that, sweetie?', 'Can I bake it? No? Then I don\'t need it.']));
      },
    },
    {
      id: 'regalOben', name: 'Top shelf', rechteck: [14, 10, 66, 16], geh: [48, 160],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('zimt_genommen') ? 'There\'s nothing up there now but dust.' : 'A cinnamon stick is lying at the very top. So high up that even the cinnamon stick is afraid of heights.');
      },
      async benutzen(g) { await g.sag('wichtler', 'Too high. I\'m too short. Everything about me is too short.'); },
      mit: {
        async zuckerstange(g) {
          if (g.flag('zimt_genommen')) return g.sag('wichtler', 'There\'s nothing up there now but dust.');
          if (!g.geloest('rezept')) return g.sag('wichtler', 'Just fish down Sugarplum\'s cinnamon? Without asking? Nope.');
          g.setze('zimt_genommen');
          g.gib('zimtstange');
          g.loese('zimt');
          await g.sag('wichtler', 'Got it! A candy cane is the best hook in the world.');
        },
        async fips(g) { await g.sag('fips', 'Climbing up is easy. But that cinnamon stick is twice as long as me. We would both come down. Fast.'); },
      },
    },
    {
      id: 'gewuerz', name: 'Spice rack', rechteck: [90, 44, 50, 24], geh: [116, 160],
      async ansehen(g) {
        g.setze('zimtglas_gesehen');
        await g.sag('wichtler', 'Anise, cardamom, cloves, nutmeg, and a jar labeled "Cinnamon". Empty. It only smells like cinnamon now.');
      },
      async benutzen(g) { await this.ansehen(g); },
    },
    {
      id: 'regal', name: 'Pantry shelf', rechteck: [14, 28, 66, 82], geh: [48, 160],
      ansehen: 'Flour, sugar, honey, and jars of things Sugarplum calls "secret".',
      async benutzen(g) { await g.sag('marzipa', ZUFALL(['Those jars are secret, sweetie. Secret means: not for little fingers.', 'Hands off my pantry! I know exactly how much honey is in every jar.'])); },
    },
    {
      id: 'schuessel', name: 'Dough bowl', rechteck: [162, 92, 32, 13], geh: [178, 160],
      ansehen: 'Gingerbread dough. Soft and fragrant.',
      async benutzen(g) {
        if (!g.geloest('teig')) return g.sag('marzipa', 'Hands off my dough! I need it for the star cookies.');
        if (g.hat('teig') || g.hat('teigstempel_weich')) return g.sag('wichtler', 'I already have dough.');
        g.gib('teig');
        await g.sag('wichtler', 'Another lump. Sugarplum did say I could.');
      },
    },
    {
      id: 'blech', name: 'Star cookies', rechteck: [194, 96, 26, 10], geh: [206, 160],
      ansehen: 'Star cookies. They look a little sad. As if they were missing something.',
      async benutzen(g) {
        if (g.zaehle('blech') === 1) return g.sag('marzipa', 'Tasting, yes. Stealing, no! Ask me, and you can have a taste.');
        await g.sag('marzipa', ZUFALL(['Elfie! I can see you. I have eyes in my flour.', 'Not one crumb until they\'re right.']));
      },
      mit: { async fips(g) { await g.sag('fips', 'I\'m not stealing. I\'m just standing very close to the cookies.'); } },
    },
    {
      id: 'ofen', name: 'Oven', rechteck: [234, 36, 70, 116], geh: [250, 162], blick: 'rechts',
      ansehen: 'The big oven. Everything in it gets hard and crunchy.',
      async benutzen(g) { await g.sag('wichtler', 'Hot! I\'m not putting my hand in there. My hand is not a cookie.'); },
      mit: {
        async teigstempel_weich(g) {
          delete g.zustand.timer.teig; // im Ofen zerläuft nichts mehr
          await g.sag('wichtler', 'In it goes. And now we wait.');
          await g.warte(1.2);
          g.tausche('teigstempel_weich', 'stempel');
          g.gib('teigreste', true);
          g.gib('lebkuchen', true);
          g.loese('backen');
          await g.sagAlle([
            ['marzipa', 'A gingerbread stamp! What an idea. Hard as a rock, and it smells like Christmas.'],
            ['marzipa', 'Take the dough scraps with you. And this one, it\'s too crooked to sell.'],
          ]);
        },
        async teig(g) { await g.sag('wichtler', 'Just bake some dough? Then I\'d have a cookie. But I need something else.'); },
        async formular(g) { await g.sag('wichtler', 'Burn the form? Stampwell would throw me in right after it.'); },
      },
    },
    {
      id: 'tisch', name: 'Baking table', rechteck: [138, 104, 84, 30], geh: [178, 160],
      ansehen: 'Flour everywhere. On the table, on the floor, on Sugarplum.',
      async benutzen(g) { await g.sag('wichtler', 'Now my hands are white. I look like a little ghost.'); },
    },
    { id: 'tuerLinks', name: 'Workshop', rechteck: [0, 40, 26, 74], geh: [14, 160], ausgang: 'werkstatt', eingang: 'backstube' },
  ],
};

async function marzipaGespraech(g) {
  await g.sag('marzipa', ZUFALL(['Well, sweetie?', 'What\'s up, Elfie?']));
  for (;;) {
    const opt = [];
    if (!g.geloest('rezept')) opt.push(['rezept', 'What are you baking?']);
    if (g.geloest('rezept') && !g.geloest('teig')) opt.push(['teig1', 'Can I have some dough?']);
    if (g.geloest('teig')) opt.push(['teig2', 'Can I have some more dough?']);
    opt.push(['neu', 'What\'s new?']);
    opt.push(PLAUSCH_OPTION);
    opt.push(['tschuess', 'See you later!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'plausch') { await plaudern(g, 'marzipa'); continue; }
    if (k === 'rezept') await rezeptRaetsel(g);
    else if (k === 'teig1') { await nochmal(g, 'marzipa', 'm_teig1'); await g.sag('marzipa', 'First the cinnamon stick, dear. At the very top of the shelf.'); }
    else if (k === 'teig2') await g.sag('marzipa', g.hat('teig') || g.hat('teigstempel_weich') ? 'You already have some.' : 'Help yourself from the bowl.');
    else if (k === 'neu') {
      const n = g.zaehle('m_neu');
      if (g.hat('t_maus') && !g.hat('t_bart')) await g.sag('marzipa', 'You tell me something instead! What was all that screaming from the front office earlier?');
      else if (n > 4 && n % 2 === 1) await g.sag('marzipa', 'Nothing new since you asked a minute ago, sweetie. News needs time to rise. Like dough.');
      else {
        await g.sag('marzipa', ZUFALL([
          'Stampwell? He even stamps his dreams.',
          'Chisel built a rocking horse with three legs. It rocks in circles.',
          'Rasp says the reindeer are on a diet before tonight. Polka cried.',
          'Somebody keeps hiding candy canes in the sock room. I\'m not saying who. Hee hee.',
        ]));
      }
    }
  }
}

async function rezeptRaetsel(g) {
  await g.sag('marzipa', 'Star cookies! Have a taste! My new recipe. What\'s missing?');
  const opt = [['zucker', 'More sugar.'], ['salz', 'Salt?'], ['gut', 'It tastes fine like this.']];
  if (g.flag('zimtglas_gesehen')) opt.push(['zimt', 'Cinnamon!']);
  opt.push(['weiss', 'I don\'t know.']);
  const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
  if (k === 'zimt') {
    await g.sag('wichtler', 'Cinnamon!');
    await g.sag('marzipa', 'Cinnamon! Of course! The last cinnamon stick is up there on the shelf, and I can\'t reach it. Not since October.');
    g.gib('t_zimt');
    g.loese('rezept');
    return;
  }
  const antwort = {
    zucker: 'More sugar is impossible. Then the stars would stick to the sky.',
    salz: 'Salt! In star cookies! You\'re worse than Stampwell.',
    gut: 'Everybody says that. I want the truth, not politeness.',
    weiss: 'Then have a sniff around. Something in here smells like what\'s missing.',
  };
  // Dieselbe falsche Antwort noch einmal: Marzipa merkt es.
  if (g.zaehle(`rezept_${k}`) > 1) return g.sag('marzipa', ZUFALL(['You said that already. It wasn\'t right then, either.', 'Same answer, same cookie. Try another one.']));
  await g.sag('marzipa', antwort[k]);
}

// ---------- Lagerkeller ----------

const lagerkeller = {
  name: 'Storage cellar',
  hintergrund: ORTE.lagerkeller.hintergrund,
  laufen: [30, 146, 300, 172],
  eingaenge: { werkstatt: [52, 160, 'rechts'], start: [60, 160] },
  ohneFips: () => true,
  fipsRuf: () => [40, 40], // Fips wartet oben an der Treppe
  hinten(x, g, t) {
    const licht = g.flag('keller_licht');
    const [fx, fy, fw, fh] = L.lagerkeller.fenster;
    if (!g.flag('laterne_genommen')) ORTE.lagerkeller.laterneBild(x, L.lagerkeller.laterne[0], L.lagerkeller.laterne[1], false);
    // Dunkelheit mit gerasterten Rändern: hell ist nur, wo Licht hinfällt.
    // Ohne Fensterlicht ist das der Kegel unter der Falltür, mit Fensterlicht zusätzlich der Strahl.
    x.save();
    x.globalAlpha = licht ? 0.45 : 0.9;
    x.fillStyle = '#06060e';
    const dunkel = (y, von, bis) => {
      // von..bis bleibt hell, außen dunkel; am Rand zwei gerasterte Streifen als weicher Übergang
      const kanten = [];
      if (von > 0) kanten.push((d) => von + d);
      if (bis < 320) kanten.push((d) => bis - 1 - d);
      von = Math.max(0, von); bis = Math.min(320, bis);
      if (bis <= von) { x.fillRect(0, y, 320, 1); return; }
      x.fillRect(0, y, von, 1);
      x.fillRect(bis, y, 320 - bis, 1);
      for (let d = 0; d < 6; d++) {
        const dicht = d < 3 ? 2 : 4;
        for (const kante of kanten) {
          const i = kante(d);
          if (i >= von && i < bis && (i + y * (dicht === 2 ? 1 : 2)) % dicht === 0) x.fillRect(i, y, 1, 1);
        }
      }
    };
    for (let y = 0; y < 180; y++) {
      const kegel = Math.round(40 + y * 0.42); // rechter Rand des Lichts unter der Falltür
      if (licht && y > fy) {
        const k = (y - fy) / (170 - fy);
        const a = Math.round(fx + fw - k * 90 - 10), b = Math.round(fx + fw + 4 - k * 30);
        dunkel(y, a, b);
      } else if (licht) {
        x.fillRect(0, y, 320, 1);
      } else {
        dunkel(y, -10, kegel);
      }
    }
    x.restore();
    if (licht) {
      x.save(); x.globalAlpha = 0.08; x.fillStyle = '#fff4d0';
      for (let y = fy; y < 172; y++) {
        const k = (y - fy) / (170 - fy);
        x.fillRect(Math.round(fx + fw - k * 90 - 10), y, Math.round(k * 60 + 14), 1);
      }
      x.restore();
    }
    ORTE.lagerkeller.fenster(x, t, licht);
  },
  async betreten(g) {
    if (g.flag('fips_dabei') && !g.flag('fips_keller')) {
      g.setze('fips_keller');
      g.fips.x = 40; g.fips.y = 60;
      await g.sag('fips', 'It\'s dark down there. I\'ll wait up here. I\'m very good at waiting.');
    }
  },
  flaechen: [
    {
      id: 'fenster', name: 'Cellar window', rechteck: [230, 18, 40, 28], geh: [252, 162],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('keller_licht') ? 'Now the light comes in. And a little snow.' : 'A small window, way up high. Outside, the snow is piled right up against the glass. That\'s why it\'s so dark in here.');
      },
      async benutzen(g) {
        if (g.flag('keller_licht')) return g.sag('wichtler', 'Nice and bright.');
        if (g.zaehle('kellerfenster') === 1) return g.sag('wichtler', 'Way too high. I can jump all I like, I won\'t reach it.');
        await g.sag('wichtler', ZUFALL(['Jump. Jump. Nope. Still a short elf.', 'If I stood on my own shoulders, maybe.']));
      },
      mit: {
        async staubwedel(g) { await g.sag('wichtler', 'Too short and too soft. The feathers just get cold.'); },
        async fips(g) { await g.sag('fips', 'Up there? I\'d climb it in a second. But not down there. Not in the dark.'); },
        async zuckerstange(g) {
          if (g.flag('keller_licht')) return g.sag('wichtler', 'The window is already clear.');
          await g.sag('wichtler', 'Scrape, scrape.');
          g.setze('keller_licht');
          await g.sag('wichtler', 'Light! Now I can see something. Boxes, shelves, and a lantern!');
        },
      },
    },
    {
      id: 'dunkel', name: 'Darkness', rechteck: [76, 30, 150, 112], wenn: (g) => !g.flag('keller_licht'),
      ansehen: 'Too dark. All I see is darkness, and the darkness sees me.',
      async benutzen(g) { await g.sag('wichtler', 'I\'m feeling around. Wood. More wood. I need light.'); },
    },
    {
      id: 'laterne', name: 'Lantern', rechteck: [177, 99, 18, 22], geh: [186, 162], wenn: (g) => g.flag('keller_licht') && !g.flag('laterne_genommen'),
      ansehen: 'An old lantern on a box.',
      async benutzen(g) {
        g.setze('laterne_genommen');
        g.gib('laterne');
        g.loese('laterne');
        await g.sag('wichtler', 'An old lantern without a flame. A lantern without a flame is still half a lantern.');
      },
    },
    {
      id: 'formulare', name: 'Box of forms', rechteck: [94, 104, 44, 40], geh: [116, 162], wenn: (g) => g.flag('keller_licht'),
      ansehen: 'It says "Order" on it. Inside: blank forms. Hundreds of them.',
      async benutzen(g) {
        if (g.hat('formular') || g.hat('formular_gestempelt') || g.hat('passierschein')) return g.sag('wichtler', 'One is enough. Stampwell is sure to count them.');
        g.gib('formular');
        await g.sag('wichtler', 'Passes, type W. Stampwell has planned ahead until the year twenty-six hundred. One is enough for me.');
      },
    },
    {
      id: 'regal', name: 'Cellar shelf', rechteck: [92, 58, 72, 46], geh: [128, 162], wenn: (g) => g.flag('keller_licht'),
      ansehen: 'Canning jars, candle stubs, old time cards from nineteen fifty-three.',
      async benutzen(g) { await g.sag('wichtler', 'Candle stubs without a single match. Stampwell keeps the matches somewhere safer. Probably in a form.'); },
    },
    {
      id: 'kisten', name: 'Boxes', rechteck: [208, 82, 44, 64], geh: [228, 162], wenn: (g) => g.flag('keller_licht'),
      ansehen: 'Boxes labeled "Christmas, nineteen hundred to nineteen fifty. Do not open." I\'m not opening them.',
      async benutzen(g) { await g.sag('wichtler', ZUFALL(['It says do not open. So I don\'t.', 'Something inside is ticking. I\'m leaving it alone.'])); },
    },
    { id: 'treppe', name: 'Workshop', rechteck: [4, 16, 66, 110], geh: [40, 160], ausgang: 'werkstatt', eingang: 'keller' },
  ],
};

// ---------- Büro (Schluss) ----------

const buero = {
  name: 'Santa\'s office',
  hintergrund: ORTE.buero.hintergrund,
  hinten: ORTE.buero.hinten,
  laufen: [100, 150, 160, 172],
  eingaenge: { vorzimmer: [110, 164, 'rechts'], start: [110, 164, 'rechts'] },
  flaechen: [],
  async betreten(g) {
    await g.geh(146, 162);
    await g.sagAlle([
      ['weihnachtsmann', 'An elf! Finally! Achoo! What\'s your name?'],
      ['wichtler', 'Elfie.'],
      ['weihnachtsmann', 'Elfie. Good. Listen, Elfie, everything is going wrong today.'],
      ['weihnachtsmann', 'First: the Wish Book is in the archive, and Hoohoo the owl is sitting on it and won\'t give it back.'],
      ['weihnachtsmann', 'Second: one of the sleigh runners is broken, and Anvil, the blacksmith, can\'t hear me.'],
      ['weihnachtsmann', 'And third...'],
      ['wichtler', 'Third?'],
      ['weihnachtsmann', 'Two is plenty for such a small elf. Go on, get started.'],
    ]);
    if (g.flag('fips_dabei')) await g.sag('fips', 'Two adventures. Can we do the safe one twice?');
    const min = Math.round(g.zustand.spielzeit / 60);
    const anzahl = Object.keys(g.zustand.geloest).length;
    g.ende({
      zeilen: [
        `Time played: ${min} minutes`,
        `Puzzles solved: ${anzahl} of ${RAETSEL_ANZAHL}`,
        '',
        'Elfie made it to Santa.',
        'Up next, chapter two: The Wish Book and the Runner.',
      ],
    });
  },
};

// ---------- Hinweise (Klick auf Wichtler oder Fips) ----------

const TIPPS = [
  ['backen', (g) => g.hat('teigstempel_weich'), ['The print is still soft. Soft dough doesn\'t hold its shape.', 'What makes dough hard? Sugarplum has a thing for that. A hot thing.']],
  ['passierschein', (g) => g.hat('formular_gestempelt'), ['Stampwell has to approve the form. Show it to him.', (g) => (g.hat('t_bart') ? 'If he starts sniffing: there\'s only one thing he loves more than order. His beard.' : 'He can smell the gingerbread. We have to distract him. I bet Sugarplum knows something about him.')]],
  ['stempeln', (g) => g.hat('stempel') && g.hat('formular'), ['We have a stamp and a form.', 'Stamp on the form: in your inventory, first click the stamp, then the form.']],
  ['abdruck', (g) => g.hat('teig'), ['We would need Stampwell\'s stamp. Or one exactly like his.', 'Press the soft dough onto his stamp. When the clock strikes and he turns away. Don\'t touch anything before that, or he\'ll keep an eye on you.']],
  ['teig', (g) => g.hat('zimtstange'), ['Sugarplum is waiting for her cinnamon stick.', 'Give Sugarplum the cinnamon stick.']],
  ['zimt', (g) => g.geloest('rezept') && !g.flag('zimt_genommen'), ['The cinnamon stick is too high up.', 'Something long with a hook on it. Something striped.']],
  ['kurbel', (g) => g.geloest('fips') && !g.geloest('kurbel'), ['Something is rattling in the broken music box. I can fit through there.', 'Take me from the inventory and use me on the music box.']],
  ['aufziehen', (g) => g.hat('maus') && g.hat('kurbel'), ['The tin mouse has a hole for a crank.', 'Use the crank and the mouse together in the inventory.']],
  ['socken_weg', (g) => g.hat('maus_auf'), ['Stampwell is afraid of mice. You heard how he was shaking.', 'Let the wound-up mouse run through the door to him.']],
  ['zuckerstange', (g) => !g.geloest('zuckerstange'), ['Stampwell wants the socks sorted. Who knows what turns up while we sort.', 'Click on the sock mountain and find all the pairs. Turn over two socks at a time. The signs on the soles have to match.']],
  ['falltuer', (g) => g.hat('kellerschluessel'), ['The key is for the cellar.', 'The trapdoor is in the workshop. Use the key on it.']],
  ['laterne', (g) => g.flag('falltuer_offen') && !g.flag('keller_licht'), ['It\'s dark in the cellar. The window is full of snow.', 'Scrape the snow away. With something long.']],
  ['kellerholen', (g) => g.flag('keller_licht') && (!g.flag('laterne_genommen') || !(g.hat('formular') || g.hat('formular_gestempelt') || g.hat('passierschein'))), ['There\'s still something in the cellar that we need.', 'A lantern and the box of forms. Take both.']],
  ['rezept', (g) => g.geloest('socken_weg') && !g.geloest('rezept'), ['Sugarplum wants an honest answer. Have a sniff at the spice rack.', 'One spice jar is empty. Whatever was in it is missing from the cookie.']],
  ['formular', (g) => g.geloest('socken_weg') && !g.geloest('formular'), ['Stampwell\'s drawer. When the big clock strikes, he turns away.', 'Wait in front of his desk until the clock strikes. Then quick, the drawer. Don\'t touch anything before that, or he\'ll keep an eye on you.']],
  ['bart', (g) => g.geloest('socken_weg') && !g.hat('t_bart'), ['Sugarplum loves news. And we have some pretty good news.', 'Tell Sugarplum what happened with Stampwell and the mouse. The topic is in your inventory.']],
  ['zum_buero', (g) => g.hat('passierschein'), ['We have the pass!', 'Off to the office. The big door in the front office.']],
];
// Bevor Fips dabei ist, überlegt Wichtler selbst.
const TIPPS_ALLEIN = [
  ['zuckerstange', (g) => !g.geloest('zuckerstange'), ['Stampwell wants the socks sorted. Who knows what turns up while I sort.', 'Click on the sock mountain and find all the pairs. Two socks at a time. The signs on the soles have to match.']],
  ['fips', (g) => !g.geloest('fips'), ['The paper roll giggled. Whoever giggles is ticklish.', 'How do you tickle someone inside a roll? With something soft and feathery. Isn\'t there something hanging on the wall?']],
];
const RAETSEL_ANZAHL = 13;
const tipp = tippGeber(TIPPS, TIPPS_ALLEIN);

// ---------- Kombinationen und Standardantworten ----------

const kombinieren = {
  async 'kurbel+maus'(g) {
    g.tausche('maus', 'maus_auf');
    klang.surren();
    await g.sag('wichtler', 'Click, click, click. It\'s whirring. It wants to run.');
  },
  async 'stempel+formular'(g) {
    g.tausche('formular', 'formular_gestempelt');
    await g.sag('wichtler', 'Stamped! The star looks almost real. And it smells a little like gingerbread.');
  },
  async 'teig+formular'(g) { await g.sag('wichtler', 'Dough on the form? Then it gets sticky. I need a stamp, not a blob.'); },
  async 'teigstempel_weich+formular'(g) { await g.sag('wichtler', 'Too soft. The print would smudge. It has to get hard first.'); },
  async 'staubwedel+fips'(g) { klang.kichern(); await g.sag('fips', 'Not again! Hee hee!'); },
};

async function mitFigur(g, figurId, item) {
  if (item === 'staubwedel' && figurId === 'fips') return kombinieren['staubwedel+fips'](g);
  return mitFigurAllgemein(g, figurId, item);
}

// ---------- Takt und Uhr ----------

// Der weiche Teigstempel zerläuft nach 80 Sekunden Spielzeit. Der Ablauf hängt nicht davon ab, ob
// das Spiel gerade frei ist (sonst ließe er sich mit Dauerreden aufhalten); nur der Satz dazu
// wartet, bis Wichtler wieder Luft hat.
function takt(g) {
  const z = g.zustand;
  if (z.timer.teig && g.hat('teigstempel_weich')) {
    const rest = z.timer.teig - z.spielzeit;
    if (rest <= 0) {
      g.nimm('teigstempel_weich');
      delete z.timer.teig;
      z.timer.teigZerlaufen = true;
      g.speichern();
    } else if (rest < 35 && !z.timer.teigWarnung && g.frei()) {
      z.timer.teigWarnung = true;
      g.aktion(() => g.sag('wichtler', 'The edges of the dough stamp are getting soft. Quick, into the oven!'));
    }
  }
  if (z.timer.teigZerlaufen && g.frei()) {
    delete z.timer.teigZerlaufen;
    g.aktion(() => g.sag('wichtler', 'Oh no! The print has melted away. I need new dough and have to do it again.'));
  }
}

function uhrschlag(g) {
  const e = g.zustand.flags.erwischt, s = g.zustand.letzterSchlag;
  if (typeof e === 'number' && e < s && e >= s - OPT.uhr * WACH_ANTEIL) g.zustand.flags.wachsamBei = s;
  const { gesamtMinuten } = g.uhrZeit();
  const mittag = gesamtMinuten === 12 * 60;
  if (mittag && !g.flag('mittag') && g.frei() && ['sockenkammer', 'vorzimmer'].includes(g.zustand.ort) && !g.geloest('socken_weg')) {
    g.setze('mittag');
    g.aktion(() => g.sag('knorz', 'The noon bell! And the socks, Elfie? Twenty-four hundred pairs, I said. Not twenty-four.'));
    return;
  }
  if (g.blase || g.auswahl) return;
  const zeit = uhrWorte(g);
  if (g.zustand.ort === 'vorzimmer' && wachsam(g)) g.hinweis(`Bong, bong, ding. ${zeit}. Stampwell is clocking in, but he's squinting at you over his shoulder.`, 5);
  else g.hinweis(mittag ? 'Twelve o\'clock, the noon bell: bong, bong, ding.' : `The big clock strikes: bong, bong, ding. ${zeit}.`, 3);
}

// Uhrzeit der großen Werkstattuhr in Worten (nur Anzeige). Gerundet auf die letzte Viertelstunde.
const STUNDEN_WORTE = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
function uhrWorte(g) {
  const v = Math.floor(g.uhrZeit().gesamtMinuten / 15) * 15;
  const st = Math.floor(v / 60) % 12, m = v % 60;
  if (m === 0) return `${STUNDEN_WORTE[st][0].toUpperCase()}${STUNDEN_WORTE[st].slice(1)} o'clock`;
  if (m === 15) return `A quarter past ${STUNDEN_WORTE[st]}`;
  if (m === 30) return `Half past ${STUNDEN_WORTE[st]}`;
  return `A quarter to ${STUNDEN_WORTE[(st + 1) % 12]}`;
}

// Wichtler liest die Uhr ab. Ganze Sätze für die Vertonung: ab Viertel vor zehn (Spielbeginn)
// je Viertelstunde einer, danach ein Satz für den Nachmittag.
async function uhrzeitSagen(g) {
  const q = Math.floor((g.uhrZeit().gesamtMinuten - (UHR_START * 60 - 15)) / 15);
  await g.sag('wichtler', [
    'The hands say a quarter to ten.', 'The hands say ten o\'clock.', 'The hands say a quarter past ten.', 'The hands say half past ten.',
    'The hands say a quarter to eleven.', 'The hands say eleven o\'clock.', 'The hands say a quarter past eleven.', 'The hands say half past eleven.',
    'The hands say a quarter to twelve. Almost time for the noon bell.', 'The hands say twelve o\'clock. Noon!', 'The hands say a quarter past twelve.', 'The hands say half past twelve.',
    'The hands say a quarter to one.', 'The hands say one o\'clock.', 'The hands say a quarter past one.', 'The hands say half past one.',
    'The hands say a quarter to two.', 'The hands say two o\'clock.', 'The hands say a quarter past two.', 'The hands say half past two.',
    'It\'s already afternoon. Stampwell will keep clocking in until the stars come out.',
  ][Math.max(0, Math.min(20, q))]);
}

// Nach dem Neuladen: halbe Zustände reparieren (falls mitten in einem Ablauf neu geladen wurde)
// und eine unterbrochene Schlussszene im Büro neu starten.
async function fortsetzen(g) {
  if (!g.hat('t_hilferuf')) g.gib('t_hilferuf', true);
  if (g.flag('fips_gefunden') && !g.hat('fips')) { g.setze('fips_dabei'); g.gib('fips', true); }
  if (g.geloest('socken_weg') && !g.hat('t_maus')) g.gib('t_maus', true);
  if (g.geloest('kurbel') && !g.geloest('socken_weg') && !g.hat('maus') && !g.hat('maus_auf')) g.gib('maus', true);
  if (g.geloest('backen')) { g.gib('teigreste', true); g.gib('lebkuchen', true); }
  g.setze('schublade_offen', false);
  if (g.zustand.ort === 'buero') await buero.betreten(g);
}

async function intro(g) {
  g.setze('intro_gesehen');
  g.schau('rechts');
  await g.sagAlle([
    ['wichtler', 'These two go together. They\'re both socks.'],
    ['knorz', 'In pairs, Elfie. Every sock has a sign on its sole. Star with star, bell with bell. And the same smell.'],
    ['wichtler', 'Same smell?'],
    ['knorz', 'Twenty-four hundred pairs by the noon bell. Order is half of Christmas.'],
    ['weihnachtsmann', 'Ho, ho, achoo! This is Santa. If that squeak was the sleigh, I need help. If it was my knee, I still need help.'],
    ['weihnachtsmann', 'Anyone who can fix things, come to my office. Preferably before dark.'],
    ['wichtler', 'I fix things! I fixed that sock with the hole in it.'],
    ['knorz', 'You put it inside another sock. Stick to sorting, Elfie. No stamped pass, no entry.'],
    ['wichtler', 'Fine. I\'ll save Christmas in my official sock capacity.'],
  ]);
  g.gib('t_hilferuf');
  g.hinweis('Click: walk, use, talk. Right-click (on a tablet: long press): look. Click an item below, then something else: use together. Stuck? Click on Elfie.', 14);
}

export { gegenstaende, sprecher };

export const kapitel1 = {
  nummer: 1,
  uhrStart: UHR_START, // erster Uhrschlag um zehn, der Mittag kommt nach acht Schlägen
  titel: 'The Workshop',
  start: { ort: 'sockenkammer', x: 162, y: 164, inventar: [] },
  gegenstaende,
  sprecher,
  orte: { sockenkammer, vorzimmer, werkstatt, backstube, lagerkeller, buero },
  kombinieren,
  passtNicht,
  nochmalAngesehen,
  mitFigur,
  tipp,
  takt,
  uhrschlag,
  intro,
  fortsetzen,
  knorzWeg,
};
