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
  if (!amTisch) return g.sag('knorz', 'Ich seh dich, Wichtler! Finger weg! Heute hab ich Augen im Hinterkopf.');
  await g.sag('knorz', satz);
  await g.sag('knorz', 'Dich behalte ich im Auge. Auch nachher beim Stempeln.');
}

// ---------- Gegenstände und Themen ----------

const gegenstaende = {
  staubwedel: { name: 'Staubwedel', symbol: 'staubwedel', ansehen: 'Knorz staubt damit jeden Morgen die Socken ab. Einzeln. Weich und federig.' },
  zuckerstange: { name: 'Zuckerstange', symbol: 'zuckerstange', ansehen: 'Eine Zuckerstange mit Haken. Zum Essen zu schade, zum Angeln genau richtig.' },
  kurbel: { name: 'Spieluhr-Kurbel', symbol: 'kurbel', ansehen: 'Eine kleine Messingkurbel. Sie passt in alles, was ein kleines Loch hat und sich drehen will.' },
  maus: { name: 'Blechmaus', symbol: 'maus', ansehen: 'Eine Aufziehmaus aus Blech. An der Seite ist ein Loch für eine Kurbel.' },
  maus_auf: { name: 'Aufgezogene Blechmaus', symbol: 'maus_auf', ansehen: 'Sie surrt in meiner Hand. Sie will laufen. Irgendwohin, wo sie jemanden erschrecken kann.' },
  fips: { name: 'Fips', symbol: 'fips', ansehen: 'Fips. Mein bester Freund. Klein genug für jedes Loch, mutig genug für fast jedes.' },
  kellerschluessel: { name: 'Kellerschlüssel', symbol: 'kellerschluessel', ansehen: '„KELLER“ steht auf dem Anhänger. In Knorz-Schrift, also sehr ordentlich.' },
  formular: { name: 'Leeres Formular', symbol: 'formular', ansehen: '„Passierschein, Typ W. Genehmigt durch: ____.“ Fehlt nur der Stempel.' },
  formular_gestempelt: { name: 'Gestempeltes Formular', symbol: 'formular_gestempelt', ansehen: 'Gestempelt! Der Stern sieht fast echt aus. Und er riecht ein bisschen nach Lebkuchen.' },
  passierschein: { name: 'Passierschein', symbol: 'passierschein', ansehen: 'Ein echter Passierschein, von Knorz abgezeichnet. Ich bin jetzt offiziell jemand.' },
  zimtstange: { name: 'Zimtstange', symbol: 'zimtstange', ansehen: 'Marzipas letzte Zimtstange. Riecht nach Weihnachten.' },
  teig: { name: 'Weicher Teig', symbol: 'teig', ansehen: 'Weicher Lebkuchenteig. Man kann alles Mögliche hineindrücken.' },
  teigstempel_weich: { name: 'Weicher Teigstempel', symbol: 'teigstempel_weich', ansehen: 'Der Abdruck von Knorz’ Stempel, in Teig. Noch ganz weich. Lange hält der nicht.' },
  stempel: { name: 'Lebkuchenstempel', symbol: 'stempel', ansehen: 'Mein eigener Stempel. Aus Lebkuchen, hart gebacken. Der Stern ist perfekt.' },
  teigreste: { name: 'Teigreste', symbol: 'teigreste', ansehen: 'Klebrige Teigreste. Marzipa sagt, Teig ist das beste Flickzeug.' },
  lebkuchen: { name: 'Krummer Lebkuchen', symbol: 'lebkuchen', ansehen: 'Zu krumm für den Verkauf. Ich heb ihn für jemanden auf, der krumme mag.' },
  laterne: { name: 'Laterne', symbol: 'laterne', ansehen: 'Eine alte Laterne ohne Flamme. Eine Laterne ohne Flamme ist immer noch eine halbe Laterne.' },
  t_hilferuf: { name: 'Thema: Hilferuf', symbol: 't_hilferuf', thema: true, ansehen: 'Der Weihnachtsmann braucht Hilfe. Heute noch. Von jedem, der etwas kann.' },
  t_maus: { name: 'Thema: Knorz und die Maus', symbol: 't_maus', thema: true, ansehen: 'Knorz ist vor einer Blechmaus auf den Tisch gesprungen. Das ist die beste Geschichte des Jahres.' },
  t_zimt: { name: 'Thema: Zimt fehlt', symbol: 't_zimt', thema: true, ansehen: 'In Marzipas Sternkeksen fehlt Zimt. Die letzte Stange liegt ganz oben im Regal.' },
  t_bart: { name: 'Thema: Knorz’ Bart', symbol: 't_bart', thema: true, ansehen: 'Knorz kämmt seinen Bart jeden Morgen hundertmal. Wer ihn lobt, bekommt alles.' },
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
    name: 'Weihnachtsmann', farbe: '#ff8a7e',
    pos(g) {
      if (g.zustand.ort === 'buero') return [200, 84];
      if (g.zustand.ort === 'vorzimmer') return [289, 46];
      return [263, 30];
    },
  },
  hobel: { name: 'Hobel', farbe: '#c8b4ff', pos: () => [44, 60] },
  feile: { name: 'Feile', farbe: '#ffc08a', pos: () => [94, 60] },
};

// ---------- gemeinsame Klickflächen ----------

function sprachrohr(rechteck) {
  return {
    id: 'rohr', name: 'Sprachrohr', rechteck,
    ansehen: 'Ein Sprachrohr. Damit redet der Weihnachtsmann mit der ganzen Werkstatt. Zurückreden ist verboten.',
    async benutzen(g) {
      await g.sag('wichtler', 'Hallo? Weihnachtsmann?');
      await g.sag('knorz', 'Das Sprachrohr ist für Durchsagen. Nicht für Sockensortierer.');
    },
  };
}

// ---------- Sockenkammer ----------

let mausLauf = null;

const sockenkammer = {
  name: 'Sockenkammer',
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
      id: 'rolle', name: 'Geschenkpapierrolle', rechteck: [124, 96, 18, 56], geh: [134, 162], wenn: (g) => !g.flag('fips_gefunden'),
      ansehen: 'Eine Rolle Geschenkpapier. Sie hat gerade gekichert. Papier kichert nicht. Normalerweise.',
      async benutzen(g) {
        await g.sag('wichtler', 'Hallo?');
        await g.sag('fips', 'Hier ist niemand. Nur Papier. Raschel.');
        await g.sag('wichtler', 'Papier, das redet. Und kichert. Und sich von innen festhält.');
      },
      mit: {
        async staubwedel(g) {
          klang.kichern();
          await g.sag('fips', 'Hihi! Nicht! Hahaha! Hör auf, hör auf!');
          g.setze('fips_gefunden');
          g.setze('fips_dabei');
          g.fips.x = 150; g.fips.y = 164;
          g.gib('fips', true);
          g.loese('fips');
          await g.sagAlle([
            ['fips', 'Ich hab mich nicht versteckt. Ich hab … Papier getestet.'],
            ['wichtler', 'Fips, der Weihnachtsmann braucht Hilfe. Machst du mit?'],
            ['fips', 'Ein Abenteuer? Ein sicheres?'],
            ['wichtler', 'Ganz sicher. Fast.'],
            ['fips', 'Fast ist gut. Fast ist fast ganz.'],
          ]);
          klang.aufheben();
          g.hinweis('Fips ist jetzt dabei. Du kannst ihn wie einen Gegenstand auf Dinge anwenden.', 7);
        },
        async zuckerstange(g) { await g.sag('wichtler', 'Mit der Zuckerstange reinstochern? Wer weiß, wen ich da treffe.'); },
      },
    },
    {
      id: 'wedel', name: 'Staubwedel', rechteck: [204, 44, 18, 46], geh: [212, 162], wenn: (g) => !g.flag('wedel_genommen'),
      ansehen: 'Ein Staubwedel. Knorz staubt damit jeden Morgen die Socken ab. Einzeln.',
      async benutzen(g) {
        g.setze('wedel_genommen');
        g.gib('staubwedel');
        await g.sag('wichtler', 'Hatschi! Weich und federig. Federn kitzeln.');
      },
    },
    {
      id: 'spieluhr', name: 'Kaputte Spieluhr', rechteck: [234, 104, 18, 14], geh: [240, 162],
      ansehen: 'Eine kaputte Spieluhr. Drinnen klappert etwas. Das Loch ist zu klein für meine Hand.',
      async benutzen(g) {
        if (g.geloest('kurbel')) return g.sag('wichtler', 'Leer. Sie spielt nicht mehr. Sie hat ja auch keine Kurbel mehr.');
        await g.sag('wichtler', 'Ich krieg die Hand nicht rein. Da braucht es kleinere Finger.');
      },
      mit: {
        async fips(g) {
          if (g.geloest('kurbel')) return g.sag('fips', 'Da ist nichts mehr drin. Nur Staub. Und ein Knopf. Willst du einen Knopf?');
          await g.sag('fips', 'Lass mich mal. Ich pass da durch.');
          await g.sag('fips', 'Ich seh was! Eine Kurbel … und eine Maus! Keine Angst, sie ist aus Blech.');
          g.gib('kurbel');
          g.gib('maus', true);
          g.loese('kurbel');
        },
        async zuckerstange(g) { await g.sag('wichtler', 'Die Zuckerstange ist zu dick für das Loch.'); },
        async staubwedel(g) { await g.sag('wichtler', 'Der Wedel kommt nicht um die Ecke. Da braucht es Finger. Kleine Finger.'); },
      },
    },
    {
      id: 'kiste', name: 'Ausschusskiste', rechteck: [220, 116, 46, 40], geh: [240, 162],
      ansehen: 'Die Ausschusskiste. Alles, was nicht in Ordnung ist. Ich glaub, Knorz hätte mich auch gern da drin.',
      async benutzen(g) {
        await g.sag('wichtler', ZUFALL(['Ein Kreisel ohne Spitze. Ein Teddy ohne Brummen. Und oben drauf eine kaputte Spieluhr.', 'Kaputtes Spielzeug. Alles mit dem Stempel „AUSSCHUSS“.']));
      },
    },
    {
      id: 'sockenberg', name: 'Sockenberg', rechteck: [12, 96, 108, 62], geh: [70, 164],
      ansehen: 'Zweitausendvierhundert Paar Socken. Ungefähr. Ich hab bei elf aufgehört zu zählen.',
      async benutzen(g) {
        if (g.geloest('zuckerstange')) return g.sag('wichtler', ZUFALL(['Nur noch Socken. Rote, grüne, kratzige.', 'Eine Socke mit Loch. Eine Socke mit zwei Löchern. Eine Socke, die nur noch Loch ist.']));
        await g.sag('wichtler', 'Wühl, wühl …');
        await g.sag('knorz', 'Was raschelt da? Wichtler! Sag mir, dass da keine Maus ist!');
        await g.sag('wichtler', 'Nur Socken. Und …');
        g.gib('zuckerstange');
        g.loese('zuckerstange');
        await g.sag('wichtler', '… eine Zuckerstange! Wer versteckt denn eine Zuckerstange in einem Sockenberg?');
        await g.sag('knorz', 'Mäuse sind gegen die Ordnung. Merk dir das.');
        await g.sag('wichtler', 'Er hat Angst vor Mäusen. Merk ich mir.');
      },
      mit: {
        async staubwedel(g) { await g.sag('wichtler', 'Den Sockenberg abstauben? Dann staubt er nur woanders.'); },
        async maus_auf(g) { await g.sag('wichtler', 'Im Sockenberg bleibt die Maus nur stecken. Sie braucht freie Bahn. Und jemanden, der kreischt.'); },
      },
    },
    { id: 'regal', name: 'Sockenregal', rechteck: [12, 20, 98, 60], ansehen: 'Sockenkisten. Sortiert nach Farbe, Größe und Geruch. Knorz’ ganzer Stolz.' },
    { id: 'fenster', name: 'Fenster', rechteck: [147, 25, 52, 44], ansehen: 'Draußen schneit es. Heute Nacht muss der Schlitten fliegen. Mit oder ohne Socken.' },
    sprachrohr([256, 34, 14, 18]),
    {
      id: 'tuer', name: 'Vorzimmer', rechteck: [274, 46, 36, 80], geh: [290, 158], ausgang: 'vorzimmer', eingang: 'sockenkammer',
      async darf(g) {
        if (g.geloest('socken_weg')) return true;
        await g.sag('knorz', ZUFALL(['Socken, Wichtler. Die laufen nicht von allein weg.', 'Wohin, Wichtler? Die Socken sortieren sich nicht von allein.']));
        return false;
      },
      mit: {
        async maus_auf(g) {
          g.schau('rechts');
          await g.sag('wichtler', 'Lauf, kleine Maus. Lauf zu Knorz.');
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
            ['knorz', 'EINE MAUS! EINE MAUS!'],
            ['knorz', 'Wichtler! Tu was! Nein, tu nichts! Bleib, wo du bist!'],
            ['wichtler', 'Ich bleib, wo ich bin. Und wo ich bin, ist gleich woanders.'],
          ]);
          klang.aufheben();
          if (g.flag('fips_dabei')) await g.sag('fips', 'Jetzt aber schnell!');
        },
        async maus(g) { await g.sag('wichtler', 'Die Maus will nicht. Sie ist aus Blech, und Blech hat keine Lust. Sie braucht Schwung.'); },
      },
    },
  ],
};

// ---------- Vorzimmer ----------

const vorzimmer = {
  name: 'Vorzimmer',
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
        ['knorz', 'Sie ist noch hier. Irgendwo. Unter dem Schrank. Ich spüre es.'],
        ['knorz', 'Ich behalte den Boden im Auge. Den ganzen Boden.'],
        ['fips', 'Dann behält er uns nicht im Auge.'],
      ]);
    }
  },
  flaechen: [
    {
      id: 'stempel', name: 'Knorz’ Stempel', rechteck: [184, 93, 13, 15], geh: [192, 156],
      ansehen: 'Der Stempel der Ordnung. Ein Stern, und drumherum ganz klein: „Genehmigt“. Er ist mit einem Kettchen am Tisch festgemacht.',
      async benutzen(g) {
        if (!knorzWeg(g)) return erwischt(g, 'Finger weg. Der Stempel ist Eigentum der Ordnung.');
        await g.sag('wichtler', 'Festgekettet. Natürlich. Ich bräuchte … einen eigenen. Einen genau wie diesen.');
      },
      mit: {
        async teig(g) {
          if (!knorzWeg(g)) return erwischt(g, 'Wichtler. Was. Machst. Du. Mit. Teig.');
          g.tausche('teig', 'teigstempel_weich');
          g.zustand.timer.teig = g.zustand.spielzeit + 80;
          g.zustand.timer.teigWarnung = false;
          g.loese('abdruck');
          await g.sag('wichtler', 'Drück … und hoch. Ein perfekter Abdruck. Jetzt muss er hart werden, bevor er zerläuft!');
        },
        async formular(g) {
          if (!knorzWeg(g)) return erwischt(g, 'Finger weg von meinem Stempel. Und von meinen Formularen.');
          await g.sag('wichtler', 'Der Stempel ist festgekettet, und das Formular passt nicht drunter. Ich brauch einen eigenen.');
        },
        async teigstempel_weich(g) { await g.sag('wichtler', 'Den Abdruck hab ich schon. Jetzt muss er in den Ofen.'); },
      },
    },
    {
      id: 'schublade', name: 'Schublade', rechteck: [176, 116, 30, 16], geh: [191, 156],
      ansehen: 'Knorz’ Schublade. Da drin ist alles, was er nicht herausgibt.',
      async benutzen(g) {
        if (!knorzWeg(g)) return erwischt(g, 'Finger weg von meiner Schublade!');
        if (g.geloest('formular')) return g.sag('wichtler', 'Nur noch Büroklammern. Sortiert nach Größe.');
        g.setze('schublade_offen');
        await g.sag('wichtler', 'Schnell … keine Formulare. Nur ein Schlüssel. „KELLER“ steht auf dem Anhänger.');
        g.gib('kellerschluessel');
        g.setze('schublade_offen', false);
        g.loese('formular');
        if (g.flag('fips_dabei')) await g.sag('fips', 'Die Formulare sind bestimmt im Keller. Knorz hebt alles im Keller auf.');
      },
    },
    {
      id: 'knorz', name: 'Oberwichtel Knorz', geh: [168, 156],
      rechteck: (g) => {
        const k = knorzLage(g);
        return k.modus === 'sitzt' ? [148, 78, 30, 30] : [k.x - 8, KNORZ_Y - 38, 16, 38];
      },
      ansehen: 'Oberwichtel Knorz. Er sieht aus, als hätte er heute schon drei Leute abgestempelt.',
      async benutzen(g) {
        if (knorzLage(g).modus !== 'sitzt') return g.sag('knorz', 'Nicht stören. Ich stempele.');
        await knorzGespraech(g);
      },
      mit: {
        async formular_gestempelt(g) { await passierscheinPruefen(g); },
        async formular(g) { await g.sag('knorz', 'Ein leeres Formular. Das muss gestempelt werden. Von mir. Und ich stempele nichts. Heute nicht.'); },
        async t_hilferuf(g) { await g.sag('knorz', 'Der Weihnachtsmann braucht Hilfe von Fachkräften. Du bist eine Sockenkraft.'); },
        async t_maus(g) { await g.sag('knorz', 'Sprich. Dieses. Wort. Nicht. Aus.'); },
        async t_bart(g) { await g.sag('knorz', 'Mein Bart geht dich nichts an. Hundert Striche. Jeden Morgen. Geht dich nichts an.'); },
        async t_zimt(g) { await g.sag('knorz', 'Zimt ist eine Angelegenheit der Backstube. Ich bin Ordnung.'); },
        async staubwedel(g) { await g.sag('knorz', 'Mein Staubwedel! Häng ihn zurück, wo er hingehört. Irgendwann.'); },
        async stempel(g) { await g.sag('knorz', 'Ein Keks? Ich esse nicht im Dienst.'); },
        async lebkuchen(g) { await g.sag('knorz', 'Ich esse nicht im Dienst. Und schon gar nichts Krummes.'); },
        async teig(g) { await g.sag('knorz', 'Teig auf meinem Schreibtisch? Niemals.'); },
        async fips(g) { await g.sagAlle([['fips', 'Hallo, Herr Knorz!'], ['knorz', 'Zwei Sockensortierer. Doppelte Unordnung.']]); },
        async passierschein(g) { await g.sag('knorz', 'Ja, ja. Gestempelt ist gestempelt. Geh schon.'); },
      },
      async mitSonst(g) { await g.sag('knorz', 'Das gehört nicht auf meinen Schreibtisch.'); },
    },
    {
      id: 'stempeluhr', name: 'Stempeluhr', rechteck: [48, 72, 28, 48], geh: [70, 158],
      ansehen: 'Die Stempeluhr. Jedes Mal, wenn die große Werkstattuhr schlägt, stempelt Knorz hier seine Karte. Jedes. Mal.',
      async benutzen(g) { await g.sag('wichtler', 'Ich hab keine Karte. Ich bin nur ein Sockensortierer.'); },
    },
    { id: 'kissen', name: 'Stempelkissen', rechteck: [168, 101, 16, 6], ansehen: 'Ein Stempelkissen. Rote Tinte. Roter als Knorz, wenn er eine Maus sieht.' },
    { id: 'papier', name: 'Papierstapel', rechteck: [125, 97, 22, 9], ansehen: 'Formulare. Ausgefüllt, gestempelt, abgeheftet. Alle schon benutzt.' },
    { id: 'schild', name: 'Schild', rechteck: [98, 14, 124, 23], ansehen: '„Ordnung ist das halbe Weihnachten.“ Und die andere Hälfte? Steht da nicht.' },
    {
      id: 'buero', name: 'Büro des Weihnachtsmanns', rechteck: [228, 30, 52, 96], geh: [254, 156],
      ansehen: 'Die Tür zum Büro. Dahinter hustet jemand sehr Wichtiges.',
      async benutzen(g) {
        if (g.hat('passierschein')) return zumWeihnachtsmann(g);
        await g.sag('knorz', 'Halt! Ohne Passierschein kommt niemand ins Büro. Nie-mand.');
      },
      mit: {
        async passierschein(g) { await zumWeihnachtsmann(g); },
        async formular_gestempelt(g) { await passierscheinPruefen(g); },
      },
    },
    sprachrohr([282, 50, 14, 20]),
    { id: 'tuerLinks', name: 'Sockenkammer', rechteck: [4, 46, 34, 80], geh: [22, 158], ausgang: 'sockenkammer', eingang: 'vorzimmer' },
    { id: 'durchgang', name: 'Werkstatt', rechteck: [296, 42, 24, 84], geh: [310, 160], ausgang: 'werkstatt', eingang: 'vorzimmer' },
  ],
};

async function knorzGespraech(g) {
  await g.sag('knorz', 'Was?');
  for (;;) {
    const opt = [
      ['zum', 'Ich will zum Weihnachtsmann.'],
      ['pass', 'Was ist ein Passierschein?'],
      ['uhr', 'Warum stempeln Sie an der Uhr?'],
    ];
    if (g.geloest('socken_weg')) opt.push(['maus', 'Ist die Maus noch da?']);
    opt.push(['tschuess', 'Nichts. Tschüss.']);
    const i = await g.waehle(opt.map((o) => o[1]));
    const k = opt[i][0];
    if (k === 'tschuess') return;
    if (k === 'zum') {
      await g.sag('wichtler', 'Ich will zum Weihnachtsmann. Er hat um Hilfe gerufen.');
      await g.sag('knorz', 'Ohne Passierschein: nein. Mit Passierschein: vielleicht.');
    } else if (k === 'pass') {
      await g.sagAlle([
        ['knorz', 'Ein Formular. Gestempelt. Mit meinem Stempel.'],
        ['wichtler', 'Und wie krieg ich einen?'],
        ['knorz', 'Gar nicht.'],
      ]);
    } else if (k === 'uhr') {
      await g.sagAlle([
        ['knorz', 'Jede Viertelstunde, wenn die große Uhr schlägt, stempele ich, dass ich da bin. Ordnung.'],
        ['wichtler', 'Und dabei drehen Sie dem ganzen Raum den Rücken zu?'],
        ['knorz', 'Ordnung braucht keine Augen im Hinterkopf.'],
      ]);
    } else if (k === 'maus') {
      await g.sag('knorz', 'Sprich. Dieses. Wort. Nicht. Aus.');
    }
  }
}

async function passierscheinPruefen(g) {
  if (knorzLage(g).modus !== 'sitzt') return g.sag('knorz', 'Nicht jetzt. Ich stempele.');
  await g.sagAlle([
    ['wichtler', 'Hier. Mein Passierschein. Gestempelt.'],
    ['knorz', 'Hm. Gestempelt. Ordnungsgemäß.'],
    ['knorz', '*schnupper* … Das riecht nach Lebkuchen.'],
  ]);
  const opt = [['duft', 'Das ist der neue Weihnachtsduft für Formulare.'], ['hunger', 'Ich hab Hunger.']];
  if (g.hat('t_bart')) opt.push(['bart', 'Ihr Bart sieht heute besonders lockig aus.']);
  const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
  if (k === 'bart') {
    await g.sag('wichtler', 'Ihr Bart sieht heute besonders lockig aus.');
    await g.sag('knorz', '*streicht sich durch den Bart* Hundertmal. Jeden Morgen. Man sieht es, nicht wahr?');
    await g.sag('knorz', 'Na gut. Gestempelt ist gestempelt. Geh schon.');
    g.tausche('formular_gestempelt', 'passierschein');
    g.loese('passierschein');
    return;
  }
  await g.sag('wichtler', opt.find((o) => o[0] === k)[1]);
  await g.sag('knorz', k === 'duft' ? 'Es gibt keinen neuen Duft. Ich hätte ihn genehmigt.' : 'Hier wird nicht gegessen. Hier wird gestempelt.');
  await g.sag('knorz', 'Abgelehnt. Wegtreten.');
  if (g.flag('fips_dabei')) await g.sag('fips', 'Wir müssen ihn ablenken. Womit er nicht rechnet.');
}

async function zumWeihnachtsmann(g) {
  await g.sag('knorz', 'Mit Passierschein. Na bitte. Aber leise. Er ist erkältet.');
  await g.geheZu('buero', 'vorzimmer');
}

// ---------- Werkstatt ----------

const werkelSaetze = {
  hobel: [
    'Knorz? Der dreht sich nur weg, wenn die große Uhr schlägt. Dann stempelt er. Wie ein Uhrwerk, nur grummeliger.',
    'Marzipa backt heute Sternkekse. Die riecht man bis hier. Irgendwas fehlt aber, sagt sie.',
    'Der Weihnachtsmann ist erkältet. Ausgerechnet heute.',
  ],
  feile: [
    'Ich schnitz Holzpferde. Pferd Nummer 312. Nur noch 9688.',
    'Im Keller liegen Formulare bis zum Jahr 2600. Knorz sorgt vor. Den Schlüssel hat er natürlich in seiner Schublade.',
    'Psst. Wenn du Marzipa was Neues erzählst, schenkt sie dir alles. Sie liebt Klatsch.',
  ],
};

function werkel(id, name, rechteck) {
  return {
    id, name, rechteck, geh: [id === 'hobel' ? 60 : 108, 150],
    ansehen: id === 'hobel' ? 'Hobel. Baut Schaukelpferde, seit es Schaukelpferde gibt.' : 'Feile. Schnitzt Holzpferde und weiß alles über alle.',
    async benutzen(g) {
      const n = (g.zustand.flags[`satz_${id}`] || 0) % werkelSaetze[id].length;
      g.setze(`satz_${id}`, n + 1);
      await g.sag(id, werkelSaetze[id][n]);
    },
    mit: {
      async t_maus(g) { await g.sag(id, 'Knorz auf dem Tisch? Das hätte ich gern gesehen!'); },
      async t_hilferuf(g) { await g.sag(id, 'Wir haben’s gehört. Aber wir haben keinen Passierschein. Keiner hat einen.'); },
      async lebkuchen(g) { await g.sag(id, 'Danke, aber ich hab schon drei gegessen. Heb ihn auf.'); },
    },
    async mitSonst(g) { await g.sag(id, 'Was soll ich damit? Ich hab genug Werkzeug.'); },
  };
}

const werkstatt = {
  name: 'Werkstatt',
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
    werkel('hobel', 'Hobel', [36, 66, 18, 30]),
    werkel('feile', 'Feile', [86, 66, 18, 30]),
    {
      id: 'uhr', name: 'Große Werkstattuhr', rechteck: [142, 4, 36, 106], geh: [160, 150],
      async ansehen(g) {
        await g.sag('wichtler', 'Die große Werkstattuhr. Alle Viertelstunde schlägt sie, und dann bleibt das Pendel kurz stehen, als müsste es nachdenken.');
        if (g.uhrPhase() > 0.7) await g.sag('wichtler', 'Der Zeiger ist schon fast oben. Gleich schlägt sie wieder.');
        else await g.sag('wichtler', 'Oben hängt ein kleines Glöckchen. Das macht das „kling“ nach dem „Bong“.');
      },
      async benutzen(g) { await g.sag('wichtler', 'Anfassen ist verboten. Steht zwar nirgends, aber es ist so.'); },
    },
    { id: 'werkbank', name: 'Werkbank', rechteck: [16, 90, 108, 32], ansehen: 'Hammer, Feilen, Leim. Und ein Holzpferd ohne Schwanz.' },
    { id: 'regal', name: 'Spielzeugregal', rechteck: [190, 18, 84, 62], ansehen: 'Fertiges Spielzeug. Alles geprüft und gestempelt. Sogar die Bälle.' },
    {
      id: 'falltuerZu', name: 'Falltür', rechteck: [204, 146, 44, 18], geh: [196, 164], wenn: (g) => !g.flag('falltuer_offen'),
      ansehen: 'Die Falltür zum Lagerkeller. Abgeschlossen. Natürlich.',
      async benutzen(g) { await g.sag('wichtler', 'Abgeschlossen. Knorz hat den Schlüssel. Knorz hat alle Schlüssel.'); },
      mit: {
        async kellerschluessel(g) {
          g.nimm('kellerschluessel');
          g.setze('falltuer_offen');
          klang.aufheben();
          await g.sag('wichtler', 'Klack. Offen. Da unten ist es aber dunkel.');
        },
      },
    },
    {
      id: 'falltuerOffen', name: 'Lagerkeller', rechteck: [204, 136, 44, 28], geh: [214, 166], wenn: (g) => g.flag('falltuer_offen'),
      ausgang: 'lagerkeller', eingang: 'werkstatt',
    },
    { id: 'tuerLinks', name: 'Vorzimmer', rechteck: [0, 40, 26, 74], geh: [14, 158], ausgang: 'vorzimmer', eingang: 'werkstatt' },
    { id: 'tuerRechts', name: 'Backstube', rechteck: [292, 40, 28, 74], geh: [306, 158], ausgang: 'backstube', eingang: 'werkstatt' },
  ],
};

// ---------- Backstube ----------

const MARZIPA = [128, 158];

const backstube = {
  name: 'Backstube',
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
      await g.sag('marzipa', 'Wichtler! Genau dich brauch ich. Komm her, probier mal!');
    }
  },
  flaechen: [
    {
      id: 'marzipa', name: 'Marzipa', rechteck: [118, 120, 20, 40], geh: [150, 162], blick: 'links',
      ansehen: 'Marzipa, die Bäckerin. Sie riecht nach Zucker und weiß alles, was gestern passiert ist.',
      benutzen: (g) => marzipaGespraech(g),
      mit: {
        async zimtstange(g) {
          await g.sagAlle([
            ['marzipa', 'Meine Zimtstange! Du bist ein Schatz. Was willst du dafür?'],
            ['wichtler', 'Ein bisschen Teig?'],
            ['marzipa', 'Teig? Zum Naschen? Nimm. Der Rest bleibt in der Schüssel, falls du mehr brauchst.'],
          ]);
          g.tausche('zimtstange', 'teig');
          g.loese('teig');
        },
        async t_maus(g) {
          if (g.hat('t_bart')) return g.sag('marzipa', 'Die kenn ich schon. Alte Neuigkeit. Altes Brot.');
          await g.sagAlle([
            ['wichtler', 'Knorz ist auf den Tisch gesprungen. Wegen einer Blechmaus.'],
            ['marzipa', '*prustet* Nein! Der große Knorz! Weißt du was? Dafür verrat ich dir auch was.'],
            ['marzipa', 'Er kämmt seinen Bart jeden Morgen hundertmal. Er zählt laut mit.'],
            ['marzipa', 'Und wenn ihm jemand sagt, wie schön lockig er ist, dann vergisst er alles andere. Alles.'],
          ]);
          g.gib('t_bart');
          g.loese('bart');
        },
        async t_hilferuf(g) { await g.sag('marzipa', 'Der arme Weihnachtsmann. Ich hab ihm Tee geschickt, mit Honig. Knorz hat ihn nicht durchgelassen. Den Tee!'); },
        async t_zimt(g) { await g.sag('marzipa', 'Ja, Zimt! Die Stange liegt ganz oben auf dem Regal, und ich komm nicht ran. Seit Oktober.'); },
        async t_bart(g) { await g.sag('marzipa', 'Hundertmal! Jeden Morgen! *kichert*'); },
        async teigstempel_weich(g) { await g.sag('marzipa', 'Ein Lebkuchenstempel? Was für eine Idee! Schnell in den Ofen damit, bevor er zerläuft!'); },
        async staubwedel(g) { await g.sag('marzipa', 'Nicht in meiner Backstube stauben! Hier fliegt schon genug Mehl.'); },
        async lebkuchen(g) { await g.sag('marzipa', 'Den krummen hab ich dir geschenkt. Heb ihn auf für jemanden, der krumme mag.'); },
        async fips(g) { await g.sagAlle([['fips', 'Hallo, Marzipa! Darf ich einen Keks?'], ['marzipa', 'Wenn sie Zimt haben. Vorher nicht.']]); },
        async stempel(g) { await g.sag('marzipa', 'Wunderschön geworden. Und knusprig. Nicht anbeißen!'); },
      },
      async mitSonst(g) { await g.sag('marzipa', 'Was soll ich damit, Schätzchen?'); },
    },
    {
      id: 'regalOben', name: 'Oberes Regalbrett', rechteck: [14, 10, 66, 16], geh: [48, 160],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('zimt_genommen') ? 'Da oben ist jetzt nur noch Staub.' : 'Ganz oben liegt eine Zimtstange. So weit oben, dass sogar die Zimtstange Höhenangst hat.');
      },
      async benutzen(g) { await g.sag('wichtler', 'Zu hoch. Ich bin zu kurz. Alles an mir ist zu kurz.'); },
      mit: {
        async zuckerstange(g) {
          if (g.flag('zimt_genommen')) return g.sag('wichtler', 'Da oben ist nichts mehr.');
          if (!g.geloest('rezept')) return g.sag('wichtler', 'Marzipas Zimt einfach runterangeln? Ohne zu fragen? Nee.');
          g.setze('zimt_genommen');
          g.gib('zimtstange');
          g.loese('zimt');
          await g.sag('wichtler', 'Hab sie! Die Zuckerstange ist der beste Haken der Welt.');
        },
        async staubwedel(g) { await g.sag('wichtler', 'Der Wedel ist zu weich. Damit schubse ich die Zimtstange nur weiter nach hinten.'); },
        async fips(g) { await g.sag('fips', 'Da hochklettern? Ich bin klein, nicht lebensmüde.'); },
      },
    },
    {
      id: 'gewuerz', name: 'Gewürzregal', rechteck: [90, 44, 50, 24], geh: [116, 160],
      async ansehen(g) {
        g.setze('zimtglas_gesehen');
        await g.sag('wichtler', 'Anis, Kardamom, Nelken, Muskat … und ein Glas, auf dem „Zimt“ steht. Leer. Es riecht nur noch nach Zimt.');
      },
      async benutzen(g) { await this.ansehen(g); },
    },
    { id: 'regal', name: 'Vorratsregal', rechteck: [14, 28, 66, 82], ansehen: 'Mehl, Zucker, Honig und Gläser mit Dingen, die Marzipa „Geheimnis“ nennt.' },
    {
      id: 'schuessel', name: 'Teigschüssel', rechteck: [162, 92, 32, 13], geh: [178, 160],
      ansehen: 'Lebkuchenteig. Weich und duftend.',
      async benutzen(g) {
        if (!g.geloest('teig')) return g.sag('marzipa', 'Finger weg von meinem Teig! Den brauch ich für die Sternkekse.');
        if (g.hat('teig') || g.hat('teigstempel_weich')) return g.sag('wichtler', 'Ich hab schon Teig.');
        g.gib('teig');
        await g.sag('wichtler', 'Noch ein Klumpen. Marzipa hat ja gesagt, ich darf.');
      },
    },
    {
      id: 'blech', name: 'Sternkekse', rechteck: [194, 96, 26, 10], geh: [206, 160],
      ansehen: 'Sternkekse. Sie gucken ein bisschen traurig. Als würde ihnen was fehlen.',
      async benutzen(g) { await g.sag('marzipa', 'Probieren ja, klauen nein! Frag mich, dann darfst du probieren.'); },
    },
    {
      id: 'ofen', name: 'Backofen', rechteck: [234, 36, 70, 116], geh: [250, 162], blick: 'rechts',
      ansehen: 'Der große Ofen. Darin wird alles hart und knusprig.',
      async benutzen(g) { await g.sag('wichtler', 'Heiß! Hier wird alles hart. Fast alles. Knorz nicht, der ist schon hart.'); },
      mit: {
        async teigstempel_weich(g) {
          delete g.zustand.timer.teig; // im Ofen zerläuft nichts mehr
          await g.sag('wichtler', 'Rein damit … und warten …');
          await g.warte(1.2);
          g.tausche('teigstempel_weich', 'stempel');
          g.gib('teigreste', true);
          g.gib('lebkuchen', true);
          g.loese('backen');
          await g.sagAlle([
            ['marzipa', 'Ein Lebkuchenstempel! Was für eine Idee. Hart wie ein Stein, und riechen tut er wie Weihnachten.'],
            ['marzipa', 'Nimm die Teigreste mit. Und den hier, der ist zu krumm für den Verkauf.'],
          ]);
        },
        async teig(g) { await g.sag('wichtler', 'Einfach nur Teig backen? Dann hab ich einen Keks. Ich brauch aber was anderes.'); },
        async formular(g) { await g.sag('wichtler', 'Das Formular verbrennen? Knorz würde mich gleich hinterherwerfen.'); },
      },
    },
    { id: 'tisch', name: 'Backtisch', rechteck: [138, 104, 84, 30], ansehen: 'Mehl überall. Auf dem Tisch, auf dem Boden, auf Marzipa.' },
    { id: 'tuerLinks', name: 'Werkstatt', rechteck: [0, 40, 26, 74], geh: [14, 160], ausgang: 'werkstatt', eingang: 'backstube' },
  ],
};

async function marzipaGespraech(g) {
  await g.sag('marzipa', ZUFALL(['Na, Schätzchen?', 'Was gibt’s, Wichtler?']));
  for (;;) {
    const opt = [];
    if (!g.geloest('rezept')) opt.push(['rezept', 'Was backst du da?']);
    if (g.geloest('rezept') && !g.geloest('teig')) opt.push(['teig1', 'Kann ich etwas Teig haben?']);
    if (g.geloest('teig')) opt.push(['teig2', 'Kann ich noch Teig haben?']);
    opt.push(['neu', 'Was gibt’s Neues?']);
    opt.push(['tschuess', 'Bis später!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'rezept') await rezeptRaetsel(g);
    else if (k === 'teig1') await g.sag('marzipa', 'Erst die Zimtstange, Schatz. Ganz oben auf dem Regal.');
    else if (k === 'teig2') await g.sag('marzipa', g.hat('teig') || g.hat('teigstempel_weich') ? 'Du hast doch schon welchen.' : 'Nimm dir aus der Schüssel.');
    else if (k === 'neu') {
      if (g.hat('t_maus') && !g.hat('t_bart')) await g.sag('marzipa', 'Erzähl du mir lieber was! Was war das für ein Geschrei vorhin aus dem Vorzimmer?');
      else await g.sag('marzipa', ZUFALL(['Knorz? Der stempelt sogar seine Träume.', 'Hobel hat ein Schaukelpferd mit drei Beinen gebaut. Es schaukelt im Kreis.']));
    }
  }
}

async function rezeptRaetsel(g) {
  await g.sag('marzipa', 'Sternkekse! Probier! *hält dir einen hin* Mein neues Rezept. Was fehlt?');
  const opt = [['zucker', 'Mehr Zucker.'], ['salz', 'Salz?'], ['gut', 'Schmeckt gut so.']];
  if (g.flag('zimtglas_gesehen')) opt.push(['zimt', 'Zimt!']);
  opt.push(['weiss', 'Ich weiß nicht.']);
  const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
  if (k === 'zimt') {
    await g.sag('wichtler', 'Zimt!');
    await g.sag('marzipa', 'Zimt! Natürlich! *schlägt sich an die Stirn* Die letzte Zimtstange liegt da oben auf dem Regal, und ich komm nicht ran. Seit Oktober.');
    g.gib('t_zimt');
    g.loese('rezept');
    return;
  }
  const antwort = {
    zucker: 'Mehr Zucker geht nicht. Dann kleben die Sterne am Himmel fest.',
    salz: 'Salz! In Sternkeksen! Du bist ja schlimmer als Knorz.',
    gut: 'Das sagt jeder. Ich will die Wahrheit, nicht Höflichkeit.',
    weiss: 'Dann schnupper mal herum. Irgendwas riecht hier nach dem, was fehlt.',
  };
  await g.sag('marzipa', antwort[k]);
}

// ---------- Lagerkeller ----------

const lagerkeller = {
  name: 'Lagerkeller',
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
      await g.sag('fips', 'Da unten ist es dunkel. Ich warte hier oben. Ich warte sehr gut.');
    }
  },
  flaechen: [
    {
      id: 'fenster', name: 'Kellerfenster', rechteck: [230, 18, 40, 28], geh: [252, 162],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('keller_licht') ? 'Jetzt kommt Licht rein. Und ein bisschen Schnee.' : 'Ein kleines Fenster, ganz oben. Voller Schnee. Deshalb ist es hier so dunkel.');
      },
      async benutzen(g) { await g.sag('wichtler', g.flag('keller_licht') ? 'Schön hell.' : 'Zu hoch. Und zu viel Schnee. Ich bräuchte was Langes.'); },
      mit: {
        async zuckerstange(g) {
          if (g.flag('keller_licht')) return g.sag('wichtler', 'Das Fenster ist schon frei.');
          await g.sag('wichtler', 'Kratz, kratz …');
          g.setze('keller_licht');
          await g.sag('wichtler', 'Licht! Jetzt seh ich was. Kisten, Regale … und eine Laterne!');
        },
        async staubwedel(g) { await g.sag('wichtler', 'Der Wedel ist zu weich für den festen Schnee.'); },
      },
    },
    {
      id: 'dunkel', name: 'Dunkelheit', rechteck: [76, 30, 150, 112], wenn: (g) => !g.flag('keller_licht'),
      ansehen: 'Zu dunkel. Ich seh nur Dunkel, und das Dunkel sieht mich.',
      async benutzen(g) { await g.sag('wichtler', 'Ich taste … Holz. Noch mehr Holz. Ich brauche Licht.'); },
    },
    {
      id: 'laterne', name: 'Laterne', rechteck: [177, 99, 18, 22], geh: [186, 162], wenn: (g) => g.flag('keller_licht') && !g.flag('laterne_genommen'),
      ansehen: 'Eine alte Laterne auf einer Kiste.',
      async benutzen(g) {
        g.setze('laterne_genommen');
        g.gib('laterne');
        g.loese('laterne');
        await g.sag('wichtler', 'Eine Laterne ohne Flamme. Aber eine Laterne ohne Flamme ist immer noch eine halbe Laterne.');
      },
    },
    {
      id: 'formulare', name: 'Formularkiste', rechteck: [94, 104, 44, 40], geh: [116, 162], wenn: (g) => g.flag('keller_licht'),
      ansehen: '„ORDNUNG“ steht drauf. Darin: leere Formulare. Hunderte.',
      async benutzen(g) {
        if (g.hat('formular') || g.hat('formular_gestempelt') || g.hat('passierschein')) return g.sag('wichtler', 'Eins reicht. Knorz zählt die bestimmt nach.');
        g.gib('formular');
        await g.sag('wichtler', 'Passierscheine, Typ W. Knorz hat bis zum Jahr 2600 vorgesorgt. Eins reicht mir.');
      },
    },
    { id: 'regal', name: 'Kellerregal', rechteck: [92, 58, 72, 46], wenn: (g) => g.flag('keller_licht'), ansehen: 'Einmachgläser, Kerzenstummel, alte Stempelkarten von 1953.' },
    { id: 'kisten', name: 'Kisten', rechteck: [208, 82, 44, 64], wenn: (g) => g.flag('keller_licht'), ansehen: 'Kisten mit der Aufschrift „Weihnachten 1900 bis 1950. Nicht öffnen.“ Ich öffne sie nicht.' },
    { id: 'treppe', name: 'Werkstatt', rechteck: [4, 16, 66, 110], geh: [40, 160], ausgang: 'werkstatt', eingang: 'keller' },
  ],
};

// ---------- Büro (Schluss) ----------

const buero = {
  name: 'Büro des Weihnachtsmanns',
  hintergrund: ORTE.buero.hintergrund,
  hinten: ORTE.buero.hinten,
  laufen: [100, 150, 160, 172],
  eingaenge: { vorzimmer: [110, 164, 'rechts'], start: [110, 164, 'rechts'] },
  flaechen: [],
  async betreten(g) {
    await g.geh(146, 162);
    await g.sagAlle([
      ['weihnachtsmann', 'Ein Wichtel! Endlich! Hatschi! Wie heißt du?'],
      ['wichtler', 'Wichtler.'],
      ['weihnachtsmann', 'Wichtler. Gut. Hör zu, Wichtler, heute geht alles schief.'],
      ['weihnachtsmann', 'Erstens: Das Wunschbuch ist im Archiv, und die Eule Huhu sitzt darauf und gibt es nicht her.'],
      ['weihnachtsmann', 'Zweitens: Eine Schlittenkufe ist gebrochen, und Amboss, der Schmied, hört mich nicht.'],
      ['weihnachtsmann', 'Und drittens …'],
      ['wichtler', 'Drittens?'],
      ['weihnachtsmann', 'Zwei reichen für so einen kleinen Wichtel. *hust* Fang an.'],
    ]);
    if (g.flag('fips_dabei')) await g.sag('fips', 'Zwei Abenteuer. Beide sicher?');
    const min = Math.round(g.zustand.spielzeit / 60);
    const anzahl = Object.keys(g.zustand.geloest).length;
    g.ende({
      zeilen: [
        `Gespielt: ${min} Minuten`,
        `Gelöste Rätsel: ${anzahl} von ${RAETSEL_ANZAHL}`,
        '',
        'Wichtler hat es zum Weihnachtsmann geschafft.',
        'Weiter geht es mit Kapitel 2: Wunschbuch und Kufe.',
      ],
    });
  },
};

// ---------- Hinweise (Klick auf Wichtler oder Fips) ----------

const TIPPS = [
  ['backen', (g) => g.hat('teigstempel_weich'), ['Der Abdruck ist noch weich. Weicher Teig hält keine Form.', 'Was macht Teig hart? Marzipa hat so ein Ding. Ein heißes.']],
  ['passierschein', (g) => g.hat('formular_gestempelt'), ['Knorz muss das Formular abnicken. Zeig es ihm.', (g) => (g.hat('t_bart') ? 'Wenn er schnuppert: Er mag nur eins mehr als Ordnung. Seinen Bart.' : 'Er riecht den Lebkuchen. Wir müssen ihn ablenken. Marzipa weiß bestimmt was über ihn.')]],
  ['stempeln', (g) => g.hat('stempel') && g.hat('formular'), ['Wir haben einen Stempel und ein Formular.', 'Stempel aufs Formular: im Inventar erst den Stempel anklicken, dann das Formular.']],
  ['abdruck', (g) => g.hat('teig'), ['Wir bräuchten Knorz’ Stempel. Oder einen genau wie seinen.', 'Drück den weichen Teig auf seinen Stempel. Wenn die Uhr schlägt und er sich wegdreht. Vorher nichts anfassen, sonst behält er dich im Auge.']],
  ['teig', (g) => g.hat('zimtstange'), ['Marzipa wartet auf ihre Zimtstange.', 'Gib Marzipa die Zimtstange.']],
  ['zimt', (g) => g.geloest('rezept') && !g.flag('zimt_genommen'), ['Die Zimtstange liegt zu hoch.', 'Etwas Langes mit einem Haken dran. Etwas Gestreiftes.']],
  ['kurbel', (g) => g.geloest('fips') && !g.geloest('kurbel'), ['In der kaputten Spieluhr klappert was. Ich pass da durch.', 'Nimm mich aus dem Inventar und wende mich auf die Spieluhr an.']],
  ['aufziehen', (g) => g.hat('maus') && g.hat('kurbel'), ['Die Blechmaus hat ein Loch für eine Kurbel.', 'Kurbel und Maus im Inventar zusammen benutzen.']],
  ['socken_weg', (g) => g.hat('maus_auf'), ['Knorz hat Angst vor Mäusen. Du hast gehört, wie er gezittert hat.', 'Lass die aufgezogene Maus durch die Tür zu ihm laufen.']],
  ['zuckerstange', (g) => !g.geloest('zuckerstange'), ['Der Sockenberg ist riesig. Wer weiß, was da alles drinsteckt.', 'Wühl mal im Sockenberg. Einfach draufklicken.']],
  ['fips', (g) => !g.geloest('fips'), ['Die Papierrolle hat gekichert. Wer kichert, ist kitzlig.', 'Womit kitzelt man jemanden in einer Rolle? Mit etwas Weichem, Federigem. Hängt da nicht was an der Wand?']],
  ['falltuer', (g) => g.hat('kellerschluessel'), ['Der Schlüssel ist für den Keller.', 'Die Falltür ist in der Werkstatt. Benutz den Schlüssel mit ihr.']],
  ['laterne', (g) => g.flag('falltuer_offen') && !g.flag('keller_licht'), ['Im Keller ist es dunkel. Das Fenster ist voller Schnee.', 'Kratz den Schnee weg. Mit etwas Langem.']],
  ['kellerholen', (g) => g.flag('keller_licht') && (!g.flag('laterne_genommen') || !(g.hat('formular') || g.hat('formular_gestempelt') || g.hat('passierschein'))), ['Im Keller liegt noch was, das wir brauchen.', 'Eine Laterne und die Formularkiste. Beides mitnehmen.']],
  ['rezept', (g) => g.geloest('socken_weg') && !g.geloest('rezept'), ['Marzipa will eine ehrliche Antwort. Schnupper mal im Gewürzregal.', 'Ein Gewürzglas ist leer. Das, was drin war, fehlt im Keks.']],
  ['formular', (g) => g.geloest('socken_weg') && !g.geloest('formular'), ['Knorz’ Schublade. Wenn die große Uhr schlägt, dreht er sich weg.', 'Warte vor seinem Tisch, bis die Uhr schlägt. Dann schnell die Schublade. Vorher nichts anfassen, sonst behält er dich im Auge.']],
  ['bart', (g) => g.geloest('socken_weg') && !g.hat('t_bart'), ['Marzipa liebt Neuigkeiten. Und wir haben eine ziemlich gute.', 'Erzähl Marzipa, was mit Knorz und der Maus passiert ist. Das Thema ist im Inventar.']],
  ['zum_buero', (g) => g.hat('passierschein'), ['Wir haben den Passierschein!', 'Ab ins Büro. Die große Tür im Vorzimmer.']],
];
const RAETSEL_ANZAHL = 13;
const TIPP_PAUSE = 20; // Sekunden Spielzeit zwischen erster und zweiter Hinweisstufe

async function tipp(g, wer) {
  const fipsDa = g.fipsDabei();
  if (wer === 'fips' && !fipsDa) return;
  const sprecherId = fipsDa ? 'fips' : 'wichtler';
  const t = TIPPS.find(([, offen]) => offen(g));
  if (!t) return g.sag(sprecherId, 'Ich weiß auch nicht weiter. Schau dich nochmal überall um.');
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
  if (zuFrueh) text = 'Lass uns erst selbst überlegen. ' + text;
  if (sprecherId === 'wichtler') text = 'Hmm … ' + text;
  await g.sag(sprecherId, text);
}

// ---------- Kombinationen und Standardantworten ----------

const kombinieren = {
  async 'kurbel+maus'(g) {
    g.tausche('maus', 'maus_auf');
    klang.surren();
    await g.sag('wichtler', 'Klick, klick, klick … sie surrt. Sie will laufen.');
  },
  async 'stempel+formular'(g) {
    g.tausche('formular', 'formular_gestempelt');
    await g.sag('wichtler', 'Stempel drauf … ein Stern! Sieht fast echt aus. Riecht ein bisschen nach Lebkuchen.');
  },
  async 'teig+formular'(g) { await g.sag('wichtler', 'Teig aufs Formular? Dann klebt es. Ich brauch einen Stempel, keinen Klecks.'); },
  async 'teigstempel_weich+formular'(g) { await g.sag('wichtler', 'Zu weich. Der Abdruck würde verlaufen. Er muss erst hart werden.'); },
  async 'staubwedel+fips'(g) { klang.kichern(); await g.sag('fips', 'Nicht schon wieder! Hihi!'); },
};

async function passtNicht(g, item, flaeche, item2) {
  const gg = gegenstaende[item];
  if (item === 'fips') {
    if (!g.fipsDabei()) return g.sag('wichtler', 'Fips ist oben geblieben.');
    return g.sag('fips', ZUFALL(['Da kann ich nicht helfen.', 'Was soll ich da? Das ist nicht klein genug für mich.', 'Ich schau’s mir an … nö.']));
  }
  if (gg && gg.thema && flaeche) return g.sag('wichtler', `Mit ${flaeche.name.replace(/^(Knorz’ )/, '')} kann man nicht reden.`);
  await g.sag('wichtler', ZUFALL(['Das passt nicht zusammen.', 'Nee.', 'Das würde nicht mal Fips versuchen.', 'Ich glaub, das bringt nichts.', 'Hmm. Nein.']));
}

async function mitFigur(g, figurId, item) {
  if (item === 'staubwedel' && figurId === 'fips') return kombinieren['staubwedel+fips'](g);
  if (item === 'lebkuchen') return g.sag('wichtler', 'Den heb ich auf. Für jemanden, der krumme mag.');
  if (figurId === 'fips') return g.sag('fips', 'Das brauch ich nicht. Behalt du es.');
  return g.sag('wichtler', 'Damit kann ich mir auch nicht helfen.');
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
      g.aktion(() => g.sag('wichtler', 'Der Teigstempel wird am Rand schon ganz weich. Schnell in den Ofen!'));
    }
  }
  if (z.timer.teigZerlaufen && g.frei()) {
    delete z.timer.teigZerlaufen;
    g.aktion(() => g.sag('wichtler', 'Oh nein! Der Abdruck ist zerlaufen. Ich brauch neuen Teig und muss es nochmal machen.'));
  }
}

function uhrschlag(g) {
  const e = g.zustand.flags.erwischt, s = g.zustand.letzterSchlag;
  if (typeof e === 'number' && e < s && e >= s - OPT.uhr * WACH_ANTEIL) g.zustand.flags.wachsamBei = s;
  if (g.blase || g.auswahl) return;
  if (g.zustand.ort === 'vorzimmer' && wachsam(g)) g.hinweis('Bong … Bong … kling. Knorz stempelt, aber er schielt dabei über die Schulter zu dir.', 5);
  else g.hinweis('Die große Uhr schlägt: Bong … Bong … kling.', 3);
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
    ['wichtler', 'Die hier passen zusammen. Beide sind … Socken.'],
    ['knorz', 'Paarweise, Wichtler. Gleiche Farbe, gleiche Größe, gleicher Geruch.'],
    ['wichtler', 'Gleicher GERUCH?'],
    ['knorz', 'Zweitausendvierhundert Paar bis zum Mittagsläuten. Ordnung ist das halbe Weihnachten.'],
    ['weihnachtsmann', 'Ho … ho … HATSCHI! Hier spricht der Weihnachtsmann. Ich brauche Hilfe. Heute noch.'],
    ['weihnachtsmann', 'Jeder, der etwas kann, kommt sofort in mein Büro.'],
    ['wichtler', 'Jeder, der etwas kann! Das bin ich!'],
    ['knorz', 'Du kannst Socken. Und ohne gestempelten Passierschein kommt niemand an mir vorbei. Nie-mand.'],
    ['wichtler', 'Dann muss ich eben … jemand anders sein. Oder schlauer.'],
  ]);
  g.gib('t_hilferuf');
  g.hinweis('Klick: gehen, benutzen, reden. Rechtsklick (am Tablet: lange drücken): ansehen. Gegenstand unten anklicken, dann auf etwas anderes: zusammen benutzen. Nicht weiter? Klick auf Wichtler.', 14);
}

export { gegenstaende, sprecher, ZUFALL };

export const kapitel1 = {
  nummer: 1,
  titel: 'Die Werkstatt',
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
