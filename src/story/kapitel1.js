// Kapitel 1: Die Werkstatt. Rätselkette siehe design/kapitel-1.json, Dialoge design/dialoge-kapitel-1.md.
import { R, P, kreis } from '../engine/pixel.js';
import { LAGE, ORTE, zeichneFigur, figur } from '../art/orte.js';
import { mausBild } from '../art/figuren.js';
import { klang } from '../engine/klang.js';
import { OPT } from '../engine/spiel.js';

const L = LAGE;
const ZUFALL = (liste) => liste[Math.floor(Math.random() * liste.length)];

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
  if (!amTisch) return g.sag('knorz', 'I see you, Wichtler! Hands off! Today I have eyes in the back of my head.');
  await g.sag('knorz', satz);
  await g.sag('knorz', 'I\'m keeping an eye on you. Later, while I clock in, too.');
}

// ---------- Gegenstände und Themen ----------

const gegenstaende = {
  staubwedel: { name: 'Feather duster', symbol: 'staubwedel', ansehen: 'Knorz dusts the socks with it every morning. One by one. Soft and feathery.' },
  zuckerstange: { name: 'Candy cane', symbol: 'zuckerstange', ansehen: 'A candy cane with a hook. Too good to eat, just right for fishing.' },
  kurbel: { name: 'Music box crank', symbol: 'kurbel', ansehen: 'A small brass crank. It fits anything that has a little hole and wants to turn.' },
  maus: { name: 'Tin mouse', symbol: 'maus', ansehen: 'A wind-up mouse made of tin. There\'s a hole in its side for a crank.' },
  maus_auf: { name: 'Wound-up tin mouse', symbol: 'maus_auf', ansehen: 'It\'s whirring in my hand. It wants to run. Somewhere it can scare somebody.' },
  fips: { name: 'Fips', symbol: 'fips', ansehen: 'Fips. My best friend. Small enough for any hole, brave enough for almost any.' },
  kellerschluessel: { name: 'Cellar key', symbol: 'kellerschluessel', ansehen: 'The tag says "Cellar". In Knorz\'s handwriting, so very neat.' },
  formular: { name: 'Blank form', symbol: 'formular', ansehen: '"Pass, type W. Approved by:" and then nothing. It just needs the stamp.' },
  formular_gestempelt: { name: 'Stamped form', symbol: 'formular_gestempelt', ansehen: 'Stamped! The star looks almost real. And it smells a little like gingerbread.' },
  passierschein: { name: 'Pass', symbol: 'passierschein', ansehen: 'A real pass, signed off by Knorz. Now I\'m officially somebody.' },
  zimtstange: { name: 'Cinnamon stick', symbol: 'zimtstange', ansehen: 'Marzipa\'s last cinnamon stick. It smells like Christmas.' },
  teig: { name: 'Soft dough', symbol: 'teig', ansehen: 'Soft gingerbread dough. You can press all kinds of things into it.' },
  teigstempel_weich: { name: 'Soft dough stamp', symbol: 'teigstempel_weich', ansehen: 'The print of Knorz\'s stamp, in dough. Still very soft. It won\'t last long.' },
  stempel: { name: 'Gingerbread stamp', symbol: 'stempel', ansehen: 'My very own stamp. Made of gingerbread, baked hard. The star is perfect.' },
  teigreste: { name: 'Dough scraps', symbol: 'teigreste', ansehen: 'Sticky dough scraps. Marzipa says dough is the best thing for patching.' },
  lebkuchen: { name: 'Crooked gingerbread', symbol: 'lebkuchen', ansehen: 'Too crooked to sell. I\'ll save it for someone who likes crooked ones.' },
  laterne: { name: 'Lantern', symbol: 'laterne', ansehen: 'An old lantern without a flame. A lantern without a flame is still half a lantern.' },
  t_hilferuf: { name: 'Topic: Call for help', symbol: 't_hilferuf', thema: true, ansehen: 'Santa needs help. Today. From anyone who can do something.' },
  t_maus: { name: 'Topic: Knorz and the mouse', symbol: 't_maus', thema: true, ansehen: 'Knorz jumped onto his desk because of a tin mouse. That\'s the best story of the year.' },
  t_zimt: { name: 'Topic: Missing cinnamon', symbol: 't_zimt', thema: true, ansehen: 'Marzipa\'s star cookies are missing cinnamon. The last stick is at the very top of the shelf.' },
  t_bart: { name: 'Topic: Knorz\'s beard', symbol: 't_bart', thema: true, ansehen: 'Knorz combs his beard a hundred times every morning. Praise it, and he\'ll give you anything.' },
};

const sprecher = {
  wichtler: { name: 'Wichtler', farbe: '#a6e88e' },
  fips: { name: 'Fips', farbe: '#9fd0ff' },
  knorz: {
    name: 'Knorz', farbe: '#ffd772',
    pos(g) {
      if (g.zustand.ort !== 'vorzimmer') return g.zustand.ort === 'sockenkammer' ? [292, 44] : [160, 30];
      const k = knorzLage(g);
      return k.modus === 'sitzt' ? [SITZ[0], 72] : [k.x, KNORZ_Y - 42];
    },
  },
  marzipa: { name: 'Marzipa', farbe: '#ff9fc8', pos: () => [128, 116] },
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
            ['wichtler', 'Fips, Santa needs help. Are you in?'],
            ['fips', 'An adventure? A safe one?'],
            ['wichtler', 'Totally safe. Almost.'],
            ['fips', 'Almost is good. Almost is nearly all the way.'],
          ]);
          klang.aufheben();
          g.hinweis('Fips is with you now. You can use him on things, just like an item.', 7);
        },
        async zuckerstange(g) { await g.sag('wichtler', 'Poke around in there with the candy cane? Who knows who I\'d hit.'); },
      },
    },
    {
      id: 'wedel', name: 'Feather duster', rechteck: [204, 44, 18, 46], geh: [212, 162], wenn: (g) => !g.flag('wedel_genommen'),
      ansehen: 'A feather duster. Knorz dusts the socks with it every morning. One by one.',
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
        await g.sag('wichtler', 'I can\'t get my hand in. This needs smaller fingers.');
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
        async staubwedel(g) { await g.sag('wichtler', 'The duster won\'t go around the corner. This needs fingers. Small fingers.'); },
      },
    },
    {
      id: 'kiste', name: 'Reject box', rechteck: [220, 116, 46, 40], geh: [240, 162],
      ansehen: 'The reject box. Everything that isn\'t in order. I think Knorz would like me in there too.',
      async benutzen(g) {
        await g.sag('wichtler', ZUFALL(['A spinning top without a tip. A teddy bear without a growl. And on top, a broken music box.', 'Broken toys. Every one of them stamped "Reject".']));
      },
    },
    {
      id: 'sockenberg', name: 'Sock mountain', rechteck: [12, 96, 108, 62], geh: [70, 164],
      ansehen: 'Two thousand four hundred pairs of socks. Roughly. I stopped counting at eleven.',
      async benutzen(g) {
        if (g.geloest('zuckerstange')) return g.sag('wichtler', ZUFALL(['Nothing but socks. Red ones, green ones, scratchy ones.', 'A sock with a hole. A sock with two holes. A sock that is nothing but hole.']));
        await g.sag('wichtler', 'Dig, dig, dig.');
        await g.sag('knorz', 'What\'s rustling over there? Wichtler! Tell me that\'s not a mouse!');
        await g.sag('wichtler', 'Just socks. And...');
        g.gib('zuckerstange');
        g.loese('zuckerstange');
        await g.sag('wichtler', 'A candy cane! Who hides a candy cane in a mountain of socks?');
        await g.sag('knorz', 'Mice are against the rules. Remember that.');
        await g.sag('wichtler', 'He\'s scared of mice. I\'ll remember that.');
      },
      mit: {
        async staubwedel(g) { await g.sag('wichtler', 'Dust the sock mountain? Then the dust just goes somewhere else.'); },
        async maus_auf(g) { await g.sag('wichtler', 'In the sock mountain, the mouse would just get stuck. It needs a clear path. And somebody who screams.'); },
      },
    },
    { id: 'regal', name: 'Sock shelf', rechteck: [12, 20, 98, 60], ansehen: 'Sock boxes. Sorted by color, size and smell. Knorz\'s pride and joy.' },
    { id: 'fenster', name: 'Window', rechteck: [147, 25, 52, 44], ansehen: 'It\'s snowing outside. Tonight the sleigh has to fly. With or without socks.' },
    sprachrohr([256, 34, 14, 18]),
    {
      id: 'tuer', name: 'Front office', rechteck: [274, 46, 36, 80], geh: [290, 158], ausgang: 'vorzimmer', eingang: 'sockenkammer',
      async darf(g) {
        if (g.geloest('socken_weg')) return true;
        await g.sag('knorz', ZUFALL(['Socks, Wichtler. They won\'t walk away on their own.', 'Where are you going, Wichtler? The socks won\'t sort themselves.']));
        return false;
      },
      mit: {
        async maus_auf(g) {
          g.schau('rechts');
          await g.sag('wichtler', 'Run, little mouse. Run to Knorz.');
          // Erst den Zustand, dann Lauf und Geschrei: Wer mittendrin neu lädt, verliert die Maus nicht.
          g.nimm('maus_auf');
          g.gib('t_maus', true);
          g.loese('socken_weg');
          klang.surren();
          mausLauf = { x: 278 };
          while (mausLauf.x < 312) { mausLauf.x += 1.2; await new Promise((r) => setTimeout(r, 16)); }
          mausLauf = null;
          klang.piep();
          await g.sagAlle([
            ['knorz', 'A mouse! A mouse!'],
            ['knorz', 'Wichtler! Do something! No, don\'t do anything! Stay where you are!'],
            ['wichtler', 'I\'ll stay where I am. And where I am is about to be somewhere else.'],
          ]);
          klang.aufheben();
          if (g.flag('fips_dabei')) await g.sag('fips', 'Now, quick!');
        },
        async maus(g) { await g.sag('wichtler', 'The mouse won\'t go. It\'s made of tin, and tin isn\'t in the mood. It needs a wind-up.'); },
      },
    },
  ],
};

// ---------- Vorzimmer ----------

const vorzimmer = {
  name: 'Front office',
  hintergrund: ORTE.vorzimmer.hintergrund,
  laufen: [16, 150, 312, 172],
  eingaenge: { sockenkammer: [30, 158, 'rechts'], werkstatt: [302, 160, 'links'], start: [160, 160, 'rechts'] },
  hinten(x, g, t) {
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
      id: 'stempel', name: 'Knorz\'s stamp', rechteck: [184, 93, 13, 15], geh: [192, 156],
      ansehen: 'The Stamp of Order. A star, with tiny letters around it that say "Approved". It\'s chained to the desk.',
      async benutzen(g) {
        if (!knorzWeg(g)) return erwischt(g, 'Hands off. The stamp is property of Order.');
        await g.sag('wichtler', 'Chained down. Of course. I would need my own. One exactly like this.');
      },
      mit: {
        async teig(g) {
          if (!knorzWeg(g)) return erwischt(g, 'Wichtler. What. Are. You. Doing. With. Dough.');
          g.tausche('teig', 'teigstempel_weich');
          g.zustand.timer.teig = g.zustand.spielzeit + 80;
          g.zustand.timer.teigWarnung = false;
          g.loese('abdruck');
          await g.sag('wichtler', 'Press, and lift. A perfect print. Now it has to get hard before it melts away!');
        },
        async formular(g) {
          if (!knorzWeg(g)) return erwischt(g, 'Hands off my stamp. And off my forms.');
          await g.sag('wichtler', 'The stamp is chained down, and the form won\'t fit under it. I need my own.');
        },
        async teigstempel_weich(g) { await g.sag('wichtler', 'I already have the print. Now it has to go in the oven.'); },
      },
    },
    {
      id: 'schublade', name: 'Drawer', rechteck: [176, 116, 30, 16], geh: [191, 156],
      ansehen: 'Knorz\'s drawer. Everything he won\'t hand out is in there.',
      async benutzen(g) {
        if (!knorzWeg(g)) return erwischt(g, 'Hands off my drawer!');
        if (g.geloest('formular')) return g.sag('wichtler', 'Only paper clips. Sorted by size.');
        g.setze('schublade_offen');
        await g.sag('wichtler', 'Quick, no forms. Just a key. The tag says "Cellar".');
        g.gib('kellerschluessel');
        g.setze('schublade_offen', false);
        g.loese('formular');
        if (g.flag('fips_dabei')) await g.sag('fips', 'The forms must be in the cellar. Knorz keeps everything in the cellar.');
      },
    },
    {
      id: 'knorz', name: 'Head Elf Knorz', geh: [168, 156],
      rechteck: (g) => {
        const k = knorzLage(g);
        return k.modus === 'sitzt' ? [148, 78, 30, 30] : [k.x - 8, KNORZ_Y - 38, 16, 38];
      },
      ansehen: 'Head Elf Knorz. He looks like he\'s already stamped three people today.',
      async benutzen(g) {
        if (knorzLage(g).modus !== 'sitzt') return g.sag('knorz', 'Do not disturb. I am stamping.');
        await knorzGespraech(g);
      },
      mit: {
        async formular_gestempelt(g) { await passierscheinPruefen(g); },
        async formular(g) { await g.sag('knorz', 'A blank form. That has to be stamped. By me. And I am not stamping anything. Not today.'); },
        async t_hilferuf(g) { await g.sag('knorz', 'Santa needs help from skilled workers. You are a sock worker.'); },
        async t_maus(g) { await g.sag('knorz', 'Do. Not. Say. That. Word.'); },
        async t_bart(g) { await g.sag('knorz', 'My beard is none of your business. A hundred strokes. Every morning. None of your business.'); },
        async t_zimt(g) { await g.sag('knorz', 'Cinnamon is a matter for the bakery. I am Order.'); },
        async staubwedel(g) { await g.sag('knorz', 'My feather duster! Hang it back where it belongs. Eventually.'); },
        async stempel(g) { await g.sag('knorz', 'A cookie? I don\'t eat on duty.'); },
        async lebkuchen(g) { await g.sag('knorz', 'I don\'t eat on duty. And certainly nothing crooked.'); },
        async teig(g) { await g.sag('knorz', 'Dough on my desk? Never.'); },
        async fips(g) { await g.sagAlle([['fips', 'Hello, Mister Knorz!'], ['knorz', 'Two sock sorters. Twice the mess.']]); },
        async passierschein(g) { await g.sag('knorz', 'Yes, yes. Stamped is stamped. Off you go.'); },
      },
      async mitSonst(g) { await g.sag('knorz', 'That doesn\'t belong on my desk.'); },
    },
    {
      id: 'stempeluhr', name: 'Time clock', rechteck: [48, 72, 28, 48], geh: [70, 158],
      ansehen: 'The time clock. Every time the big workshop clock strikes, Knorz punches his card here. Every. Single. Time.',
      async benutzen(g) { await g.sag('wichtler', 'I don\'t have a card. I\'m just a sock sorter.'); },
    },
    { id: 'kissen', name: 'Ink pad', rechteck: [168, 101, 16, 6], ansehen: 'An ink pad. Red ink. Redder than Knorz when he sees a mouse.' },
    { id: 'papier', name: 'Stack of papers', rechteck: [125, 97, 22, 9], ansehen: 'Forms. Filled out, stamped, filed away. All of them already used.' },
    { id: 'schild', name: 'Sign', rechteck: [98, 14, 124, 23], ansehen: '"Order is half of Christmas." And the other half? It doesn\'t say.' },
    {
      id: 'buero', name: 'Santa\'s office', rechteck: [228, 30, 52, 96], geh: [254, 156],
      ansehen: 'The door to the office. Somebody very important is coughing behind it.',
      async benutzen(g) {
        if (g.hat('passierschein')) return zumWeihnachtsmann(g);
        await g.sag('knorz', 'Stop! Nobody gets into the office without a pass. Nobody. At all.');
      },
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

async function knorzGespraech(g) {
  await g.sag('knorz', 'What?');
  for (;;) {
    const opt = [
      ['zum', 'I want to see Santa.'],
      ['pass', 'What is a pass?'],
      ['uhr', 'Why do you clock in at the clock?'],
    ];
    if (g.geloest('socken_weg')) opt.push(['maus', 'Is the mouse still here?']);
    opt.push(['tschuess', 'Nothing. Bye.']);
    const i = await g.waehle(opt.map((o) => o[1]));
    const k = opt[i][0];
    if (k === 'tschuess') return;
    if (k === 'zum') {
      await g.sag('wichtler', 'I want to see Santa. He called for help.');
      await g.sag('knorz', 'Without a pass: no. With a pass: maybe.');
    } else if (k === 'pass') {
      await g.sagAlle([
        ['knorz', 'A form. Stamped. With my stamp.'],
        ['wichtler', 'And how do I get one?'],
        ['knorz', 'You don\'t.'],
      ]);
    } else if (k === 'uhr') {
      await g.sagAlle([
        ['knorz', 'Every quarter of an hour, when the big clock strikes, I clock in to show that I am here. Order.'],
        ['wichtler', 'And while you do that, you turn your back on the whole room?'],
        ['knorz', 'Order doesn\'t need eyes in the back of its head.'],
      ]);
    } else if (k === 'maus') {
      await g.sag('knorz', 'Do. Not. Say. That. Word.');
    }
  }
}

async function passierscheinPruefen(g) {
  if (knorzLage(g).modus !== 'sitzt') return g.sag('knorz', 'Not now. I am stamping.');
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
  await g.sag('wichtler', opt.find((o) => o[0] === k)[1]);
  await g.sag('knorz', k === 'duft' ? 'There is no new scent. I would have approved it.' : 'There\'s no eating here. Here, we stamp.');
  await g.sag('knorz', 'Denied. Dismissed.');
  if (g.flag('fips_dabei')) await g.sag('fips', 'We have to distract him. With something he doesn\'t expect.');
}

async function zumWeihnachtsmann(g) {
  await g.sag('knorz', 'With a pass. Well, there you go. But keep it quiet. He has a cold.');
  await g.geheZu('buero', 'vorzimmer');
}

// ---------- Werkstatt ----------

const werkelSaetze = {
  hobel: [
    'Knorz? He only turns away when the big clock strikes. Then he clocks in. Like clockwork, only grumpier.',
    'Marzipa is baking star cookies today. You can smell them all the way over here. But she says something is missing.',
    'Santa has a cold. Today of all days.',
  ],
  feile: [
    'I carve wooden horses. Horse number three hundred twelve. Only nine thousand six hundred eighty-eight to go.',
    'There are forms in the cellar to last until the year twenty-six hundred. Knorz plans ahead. And of course he keeps the key in his drawer.',
    'Hey, listen. If you tell Marzipa something new, she\'ll give you anything. She loves gossip.',
  ],
};

function werkel(id, name, rechteck) {
  return {
    id, name, rechteck, geh: [id === 'hobel' ? 60 : 108, 150],
    ansehen: id === 'hobel' ? 'Chisel. He has been building rocking horses for as long as there have been rocking horses.' : 'Rasp. She carves wooden horses and knows everything about everybody.',
    async benutzen(g) {
      const n = (g.zustand.flags[`satz_${id}`] || 0) % werkelSaetze[id].length;
      g.setze(`satz_${id}`, n + 1);
      await g.sag(id, werkelSaetze[id][n]);
    },
    mit: {
      async t_maus(g) { await g.sag(id, 'Knorz up on his desk? I would have loved to see that!'); },
      async t_hilferuf(g) { await g.sag(id, 'We heard about it. But we don\'t have a pass. Nobody does.'); },
      async lebkuchen(g) { await g.sag(id, 'Thanks, but I\'ve already had three. Save it.'); },
    },
    async mitSonst(g) { await g.sag(id, 'What would I do with that? I have enough tools.'); },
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
        await g.sag('wichtler', 'The big workshop clock. It strikes every quarter of an hour, and then the pendulum stops for a moment, as if it had to think.');
        if (g.uhrPhase() > 0.7) await g.sag('wichtler', 'The hand is almost at the top. It\'s about to strike again.');
        else await g.sag('wichtler', 'There\'s a little bell at the top. That makes the "ding" after the "bong".');
      },
      async benutzen(g) { await g.sag('wichtler', 'Touching it is forbidden. It doesn\'t say so anywhere, but it is.'); },
    },
    { id: 'werkbank', name: 'Workbench', rechteck: [16, 90, 108, 32], ansehen: 'Hammer, files, glue. And a wooden horse without a tail.' },
    { id: 'regal', name: 'Toy shelf', rechteck: [190, 18, 84, 62], ansehen: 'Finished toys. All checked and stamped. Even the balls.' },
    {
      id: 'falltuerZu', name: 'Trapdoor', rechteck: [204, 146, 44, 18], geh: [196, 164], wenn: (g) => !g.flag('falltuer_offen'),
      ansehen: 'The trapdoor to the storage cellar. Locked. Of course.',
      async benutzen(g) { await g.sag('wichtler', 'Locked. Knorz has the key. Knorz has all the keys.'); },
      mit: {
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
      await g.sag('marzipa', 'Wichtler! You\'re just the one I need. Come here, have a taste!');
    }
  },
  flaechen: [
    {
      id: 'marzipa', name: 'Marzipa', rechteck: [118, 120, 20, 40], geh: [150, 162], blick: 'links',
      ansehen: 'Marzipa, the baker. She smells like sugar and knows everything that happened yesterday.',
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
            ['wichtler', 'Knorz jumped up on his desk. Because of a tin mouse.'],
            ['marzipa', 'No! The great Knorz! You know what? For that, I\'ll tell you something too.'],
            ['marzipa', 'He combs his beard a hundred times every morning. He counts out loud.'],
            ['marzipa', 'And if someone tells him how lovely and curly it is, he forgets everything else. Everything.'],
          ]);
          g.gib('t_bart');
          g.loese('bart');
        },
        async t_hilferuf(g) { await g.sag('marzipa', 'Poor Santa. I sent him tea with honey. Knorz wouldn\'t let it through. The tea!'); },
        async t_zimt(g) { await g.sag('marzipa', 'Yes, cinnamon! The stick is at the very top of the shelf, and I can\'t reach it. Not since October.'); },
        async t_bart(g) { await g.sag('marzipa', 'A hundred times! Every morning! Hee hee.'); },
        async teigstempel_weich(g) { await g.sag('marzipa', 'A gingerbread stamp? What an idea! Quick, into the oven before it melts!'); },
        async staubwedel(g) { await g.sag('marzipa', 'No dusting in my bakery! There\'s enough flour flying around already.'); },
        async lebkuchen(g) { await g.sag('marzipa', 'I gave you the crooked one. Save it for someone who likes crooked ones.'); },
        async fips(g) { await g.sagAlle([['fips', 'Hello, Marzipa! Can I have a cookie?'], ['marzipa', 'When they have cinnamon. Not before.']]); },
        async stempel(g) { await g.sag('marzipa', 'That turned out beautifully. And crunchy. Don\'t bite it!'); },
      },
      async mitSonst(g) { await g.sag('marzipa', 'What would I do with that, sweetie?'); },
    },
    {
      id: 'regalOben', name: 'Top shelf', rechteck: [14, 10, 66, 16], geh: [48, 160],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('zimt_genommen') ? 'There\'s nothing up there now but dust.' : 'A cinnamon stick is lying at the very top. So high up that even the cinnamon stick is afraid of heights.');
      },
      async benutzen(g) { await g.sag('wichtler', 'Too high. I\'m too short. Everything about me is too short.'); },
      mit: {
        async zuckerstange(g) {
          if (g.flag('zimt_genommen')) return g.sag('wichtler', 'There\'s nothing up there anymore.');
          if (!g.geloest('rezept')) return g.sag('wichtler', 'Just fish down Marzipa\'s cinnamon? Without asking? Nope.');
          g.setze('zimt_genommen');
          g.gib('zimtstange');
          g.loese('zimt');
          await g.sag('wichtler', 'Got it! A candy cane is the best hook in the world.');
        },
        async staubwedel(g) { await g.sag('wichtler', 'The duster is too soft. It just pushes the cinnamon stick further back.'); },
        async fips(g) { await g.sag('fips', 'Climb up there? I\'m small, not reckless.'); },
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
    { id: 'regal', name: 'Pantry shelf', rechteck: [14, 28, 66, 82], ansehen: 'Flour, sugar, honey, and jars of things Marzipa calls "secret".' },
    {
      id: 'schuessel', name: 'Dough bowl', rechteck: [162, 92, 32, 13], geh: [178, 160],
      ansehen: 'Gingerbread dough. Soft and fragrant.',
      async benutzen(g) {
        if (!g.geloest('teig')) return g.sag('marzipa', 'Hands off my dough! I need it for the star cookies.');
        if (g.hat('teig') || g.hat('teigstempel_weich')) return g.sag('wichtler', 'I already have dough.');
        g.gib('teig');
        await g.sag('wichtler', 'Another lump. Marzipa did say I could.');
      },
    },
    {
      id: 'blech', name: 'Star cookies', rechteck: [194, 96, 26, 10], geh: [206, 160],
      ansehen: 'Star cookies. They look a little sad. As if they were missing something.',
      async benutzen(g) { await g.sag('marzipa', 'Tasting, yes. Stealing, no! Ask me, and you can have a taste.'); },
    },
    {
      id: 'ofen', name: 'Oven', rechteck: [234, 36, 70, 116], geh: [250, 162], blick: 'rechts',
      ansehen: 'The big oven. Everything in it gets hard and crunchy.',
      async benutzen(g) { await g.sag('wichtler', 'Hot! Everything gets hard in here. Almost everything. Not Knorz, he\'s already hard.'); },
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
        async formular(g) { await g.sag('wichtler', 'Burn the form? Knorz would throw me in right after it.'); },
      },
    },
    { id: 'tisch', name: 'Baking table', rechteck: [138, 104, 84, 30], ansehen: 'Flour everywhere. On the table, on the floor, on Marzipa.' },
    { id: 'tuerLinks', name: 'Workshop', rechteck: [0, 40, 26, 74], geh: [14, 160], ausgang: 'werkstatt', eingang: 'backstube' },
  ],
};

async function marzipaGespraech(g) {
  await g.sag('marzipa', ZUFALL(['Well, sweetie?', 'What\'s up, Wichtler?']));
  for (;;) {
    const opt = [];
    if (!g.geloest('rezept')) opt.push(['rezept', 'What are you baking?']);
    if (g.geloest('rezept') && !g.geloest('teig')) opt.push(['teig1', 'Can I have some dough?']);
    if (g.geloest('teig')) opt.push(['teig2', 'Can I have some more dough?']);
    opt.push(['neu', 'What\'s new?']);
    opt.push(['tschuess', 'See you later!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'rezept') await rezeptRaetsel(g);
    else if (k === 'teig1') await g.sag('marzipa', 'First the cinnamon stick, dear. At the very top of the shelf.');
    else if (k === 'teig2') await g.sag('marzipa', g.hat('teig') || g.hat('teigstempel_weich') ? 'You already have some.' : 'Help yourself from the bowl.');
    else if (k === 'neu') {
      if (g.hat('t_maus') && !g.hat('t_bart')) await g.sag('marzipa', 'You tell me something instead! What was all that screaming from the front office earlier?');
      else await g.sag('marzipa', ZUFALL(['Knorz? He even stamps his dreams.', 'Chisel built a rocking horse with three legs. It rocks in circles.']));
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
    salz: 'Salt! In star cookies! You\'re worse than Knorz.',
    gut: 'Everybody says that. I want the truth, not politeness.',
    weiss: 'Then have a sniff around. Something in here smells like what\'s missing.',
  };
  await g.sag('marzipa', antwort[k]);
}

// ---------- Lagerkeller ----------

const lagerkeller = {
  name: 'Storage cellar',
  hintergrund: ORTE.lagerkeller.hintergrund,
  laufen: [30, 146, 300, 172],
  eingaenge: { werkstatt: [52, 160, 'rechts'], start: [60, 160] },
  ohneFips: () => true,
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
      R(x, '#bcdaee', fx, fy, fw, fh);
      R(x, '#f4f8fb', fx, fy + fh - 5, fw, 5);
      R(x, '#f4f8fb', fx, fy, 6, fh);
    } else {
      R(x, '#c8d4dc', fx, fy, fw, fh);
      for (let i = 0; i < fw; i += 3) P(x, '#e8f0f4', fx + i, fy + ((i * 7) % fh));
    }
    for (let i = fx + 7; i < fx + fw; i += 8) R(x, '#2a2420', i, fy, 1, fh);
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
        await g.sag('wichtler', g.flag('keller_licht') ? 'Now the light comes in. And a little snow.' : 'A small window, way up high. Full of snow. That\'s why it\'s so dark in here.');
      },
      async benutzen(g) { await g.sag('wichtler', g.flag('keller_licht') ? 'Nice and bright.' : 'Too high. And too much snow. I would need something long.'); },
      mit: {
        async zuckerstange(g) {
          if (g.flag('keller_licht')) return g.sag('wichtler', 'The window is already clear.');
          await g.sag('wichtler', 'Scrape, scrape.');
          g.setze('keller_licht');
          await g.sag('wichtler', 'Light! Now I can see something. Boxes, shelves, and a lantern!');
        },
        async staubwedel(g) { await g.sag('wichtler', 'The duster is too soft for the packed snow.'); },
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
        await g.sag('wichtler', 'A lantern without a flame. But a lantern without a flame is still half a lantern.');
      },
    },
    {
      id: 'formulare', name: 'Box of forms', rechteck: [94, 104, 44, 40], geh: [116, 162], wenn: (g) => g.flag('keller_licht'),
      ansehen: 'It says "Order" on it. Inside: blank forms. Hundreds of them.',
      async benutzen(g) {
        if (g.hat('formular') || g.hat('formular_gestempelt') || g.hat('passierschein')) return g.sag('wichtler', 'One is enough. Knorz is sure to count them.');
        g.gib('formular');
        await g.sag('wichtler', 'Passes, type W. Knorz has planned ahead until the year twenty-six hundred. One is enough for me.');
      },
    },
    { id: 'regal', name: 'Cellar shelf', rechteck: [92, 58, 72, 46], wenn: (g) => g.flag('keller_licht'), ansehen: 'Canning jars, candle stubs, old time cards from nineteen fifty-three.' },
    { id: 'kisten', name: 'Boxes', rechteck: [208, 82, 44, 64], wenn: (g) => g.flag('keller_licht'), ansehen: 'Boxes labeled "Christmas, nineteen hundred to nineteen fifty. Do not open." I\'m not opening them.' },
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
      ['wichtler', 'Wichtler.'],
      ['weihnachtsmann', 'Wichtler. Good. Listen, Wichtler, everything is going wrong today.'],
      ['weihnachtsmann', 'First: the Wish Book is in the archive, and Hoohoo the owl is sitting on it and won\'t give it back.'],
      ['weihnachtsmann', 'Second: one of the sleigh runners is broken, and Anvil, the blacksmith, can\'t hear me.'],
      ['weihnachtsmann', 'And third...'],
      ['wichtler', 'Third?'],
      ['weihnachtsmann', 'Two is plenty for such a small elf. Go on, get started.'],
    ]);
    if (g.flag('fips_dabei')) await g.sag('fips', 'Two adventures. Are both of them safe?');
    const min = Math.round(g.zustand.spielzeit / 60);
    const anzahl = Object.keys(g.zustand.geloest).length;
    g.ende({
      zeilen: [
        `Time played: ${min} minutes`,
        `Puzzles solved: ${anzahl} of ${RAETSEL_ANZAHL}`,
        '',
        'Wichtler made it to Santa.',
        'Up next, chapter two: The Wish Book and the Runner.',
      ],
    });
  },
};

// ---------- Hinweise (Klick auf Wichtler oder Fips) ----------

const TIPPS = [
  ['backen', (g) => g.hat('teigstempel_weich'), ['The print is still soft. Soft dough doesn\'t hold its shape.', 'What makes dough hard? Marzipa has a thing for that. A hot thing.']],
  ['passierschein', (g) => g.hat('formular_gestempelt'), ['Knorz has to approve the form. Show it to him.', (g) => (g.hat('t_bart') ? 'If he starts sniffing: there\'s only one thing he loves more than order. His beard.' : 'He can smell the gingerbread. We have to distract him. I bet Marzipa knows something about him.')]],
  ['stempeln', (g) => g.hat('stempel') && g.hat('formular'), ['We have a stamp and a form.', 'Stamp on the form: in your inventory, first click the stamp, then the form.']],
  ['abdruck', (g) => g.hat('teig'), ['We would need Knorz\'s stamp. Or one exactly like his.', 'Press the soft dough onto his stamp. When the clock strikes and he turns away. Don\'t touch anything before that, or he\'ll keep an eye on you.']],
  ['teig', (g) => g.hat('zimtstange'), ['Marzipa is waiting for her cinnamon stick.', 'Give Marzipa the cinnamon stick.']],
  ['zimt', (g) => g.geloest('rezept') && !g.flag('zimt_genommen'), ['The cinnamon stick is too high up.', 'Something long with a hook on it. Something striped.']],
  ['kurbel', (g) => g.geloest('fips') && !g.geloest('kurbel'), ['Something is rattling in the broken music box. I can fit through there.', 'Take me from the inventory and use me on the music box.']],
  ['aufziehen', (g) => g.hat('maus') && g.hat('kurbel'), ['The tin mouse has a hole for a crank.', 'Use the crank and the mouse together in the inventory.']],
  ['socken_weg', (g) => g.hat('maus_auf'), ['Knorz is afraid of mice. You heard how he was shaking.', 'Let the wound-up mouse run through the door to him.']],
  ['zuckerstange', (g) => !g.geloest('zuckerstange'), ['The sock mountain is huge. Who knows what\'s hidden in there.', 'Dig around in the sock mountain. Just click on it.']],
  ['fips', (g) => !g.geloest('fips'), ['The paper roll giggled. Whoever giggles is ticklish.', 'How do you tickle someone inside a roll? With something soft and feathery. Isn\'t there something hanging on the wall?']],
  ['falltuer', (g) => g.hat('kellerschluessel'), ['The key is for the cellar.', 'The trapdoor is in the workshop. Use the key on it.']],
  ['laterne', (g) => g.flag('falltuer_offen') && !g.flag('keller_licht'), ['It\'s dark in the cellar. The window is full of snow.', 'Scrape the snow away. With something long.']],
  ['kellerholen', (g) => g.flag('keller_licht') && (!g.flag('laterne_genommen') || !(g.hat('formular') || g.hat('formular_gestempelt') || g.hat('passierschein'))), ['There\'s still something in the cellar that we need.', 'A lantern and the box of forms. Take both.']],
  ['rezept', (g) => g.geloest('socken_weg') && !g.geloest('rezept'), ['Marzipa wants an honest answer. Have a sniff at the spice rack.', 'One spice jar is empty. Whatever was in it is missing from the cookie.']],
  ['formular', (g) => g.geloest('socken_weg') && !g.geloest('formular'), ['Knorz\'s drawer. When the big clock strikes, he turns away.', 'Wait in front of his desk until the clock strikes. Then quick, the drawer. Don\'t touch anything before that, or he\'ll keep an eye on you.']],
  ['bart', (g) => g.geloest('socken_weg') && !g.hat('t_bart'), ['Marzipa loves news. And we have some pretty good news.', 'Tell Marzipa what happened with Knorz and the mouse. The topic is in your inventory.']],
  ['zum_buero', (g) => g.hat('passierschein'), ['We have the pass!', 'Off to the office. The big door in the front office.']],
];
const RAETSEL_ANZAHL = 13;
const TIPP_PAUSE = 20; // Sekunden Spielzeit zwischen erster und zweiter Hinweisstufe

async function tipp(g, wer) {
  const fipsDa = g.fipsDabei();
  if (wer === 'fips' && !fipsDa) return;
  const sprecherId = fipsDa ? 'fips' : 'wichtler';
  const t = TIPPS.find(([, offen]) => offen(g));
  if (!t) return g.sag(sprecherId, 'I\'m stuck too. Let\'s look around everywhere again.');
  const [id, , texte] = t;
  const st = g.zustand.tippStufe;
  const n = st[id] || 0;
  // Die zweite Stufe (fast die Lösung) gibt es erst eine Weile nach der ersten. Wer sofort
  // nochmal klickt, hört die erste noch einmal: erst selbst überlegen.
  const zuFrueh = n === 1 && texte.length > 1 && g.zustand.spielzeit - (st[id + '@'] || 0) < TIPP_PAUSE;
  const stufe = zuFrueh ? 0 : Math.min(n, texte.length - 1);
  if (!zuFrueh) st[id] = n + 1;
  if (n === 0) st[id + '@'] = g.zustand.spielzeit;
  let text = texte[stufe];
  if (typeof text === 'function') text = text(g);
  if (zuFrueh) text = 'Let\'s think it through ourselves first. ' + text;
  if (sprecherId === 'wichtler') text = 'Hmm. ' + text;
  await g.sag(sprecherId, text);
}

// ---------- Kombinationen und Standardantworten ----------

const kombinieren = {
  async 'kurbel+maus'(g) {
    g.tausche('maus', 'maus_auf');
    klang.surren();
    await g.sag('wichtler', 'Click, click, click. It\'s whirring. It wants to run.');
  },
  async 'stempel+formular'(g) {
    g.tausche('formular', 'formular_gestempelt');
    await g.sag('wichtler', 'Stamp it, and there\'s a star! It looks almost real. It smells a little like gingerbread.');
  },
  async 'teig+formular'(g) { await g.sag('wichtler', 'Dough on the form? Then it gets sticky. I need a stamp, not a blob.'); },
  async 'teigstempel_weich+formular'(g) { await g.sag('wichtler', 'Too soft. The print would smudge. It has to get hard first.'); },
  async 'staubwedel+fips'(g) { klang.kichern(); await g.sag('fips', 'Not again! Hee hee!'); },
};

async function passtNicht(g, item, flaeche, item2) {
  const gg = gegenstaende[item];
  if (item === 'fips') {
    if (!g.fipsDabei()) return g.sag('wichtler', 'Fips stayed up there.');
    return g.sag('fips', ZUFALL(['I can\'t help with that.', 'What would I do there? That\'s not small enough for me.', 'Let me take a look. Nope.']));
  }
  if (gg && gg.thema && flaeche) return g.sag('wichtler', `You can't talk to that.`);
  await g.sag('wichtler', ZUFALL(['Those don\'t go together.', 'Nope.', 'Not even Fips would try that.', 'I don\'t think that would do anything.', 'Hmm. No.']));
}

async function mitFigur(g, figurId, item) {
  if (item === 'staubwedel' && figurId === 'fips') return kombinieren['staubwedel+fips'](g);
  if (item === 'lebkuchen') return g.sag('wichtler', 'I\'ll save it. For someone who likes crooked ones.');
  if (figurId === 'fips') return g.sag('fips', 'I don\'t need that. You keep it.');
  return g.sag('wichtler', 'That doesn\'t help me either.');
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
  if (g.blase || g.auswahl) return;
  if (g.zustand.ort === 'vorzimmer' && wachsam(g)) g.hinweis('Bong, bong, ding. Knorz is clocking in, but he\'s squinting at you over his shoulder.', 5);
  else g.hinweis('The big clock strikes: bong, bong, ding.', 3);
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
    ['knorz', 'In pairs, Wichtler. Same color, same size, same smell.'],
    ['wichtler', 'Same smell?'],
    ['knorz', 'Twenty-four hundred pairs by the noon bell. Order is half of Christmas.'],
    ['weihnachtsmann', 'Ho, ho, achoo! This is Santa speaking. I need help. Today.'],
    ['weihnachtsmann', 'Anyone who can do something, come to my office right away.'],
    ['wichtler', 'Anyone who can do something! That\'s me!'],
    ['knorz', 'You can do socks. And without a stamped pass, nobody gets past me. Nobody. At all.'],
    ['wichtler', 'Then I\'ll just have to be somebody else. Or smarter.'],
  ]);
  g.gib('t_hilferuf');
  g.hinweis('Click: walk, use, talk. Right-click (on a tablet: long press): look. Click an item below, then something else: use together. Stuck? Click on Wichtler.', 14);
}

export { gegenstaende, sprecher, ZUFALL };

export const kapitel1 = {
  nummer: 1,
  titel: 'The Workshop',
  start: { ort: 'sockenkammer', x: 162, y: 164, inventar: [] },
  gegenstaende,
  sprecher,
  orte: { sockenkammer, vorzimmer, werkstatt, backstube, lagerkeller, buero },
  kombinieren,
  passtNicht,
  mitFigur,
  tipp,
  takt,
  uhrschlag,
  intro,
  fortsetzen,
  knorzWeg,
};
