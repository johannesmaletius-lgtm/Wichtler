// Kapitel 2: Wunschbuch und Kufe. Rätselkette siehe design/kapitel-2.json, Dialoge design/dialoge-kapitel-2.md.
import { R, P, kreis, ellipse } from '../engine/pixel.js';
import { LAGE, ORTE, zeichneFigur } from '../art/orte.js';
import { LAGE2, ORTE2 } from '../art/orte2.js';
import { klang } from '../engine/klang.js';
import { OPT } from '../engine/spiel.js';
import { gegenstaende as gegenstaende1, sprecher as sprecher1, ZUFALL } from './kapitel1.js';

const L = LAGE2;
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Gegenstände und Themen ----------

const gegenstaende = {
  ...gegenstaende1,
  lebkuchen: { name: 'Krummer Lebkuchen', symbol: 'lebkuchen', ansehen: 'Zu krumm für den Verkauf. Marzipa sagt, die krummen schmecken am besten. Manche Leute finden das auch.' },
  waermflasche: { name: 'Wärmflasche', symbol: 'waermflasche', ansehen: 'Die Wärmflasche des Weihnachtsmanns. Noch ganz warm. Wärmer als alles hier draußen.' },
  lametta: { name: 'Lametta', symbol: 'lametta', ansehen: 'Das schönste Lametta vom Nordpol. Es glitzert so sehr, dass ich blinzeln muss.' },
  wunschbuch_leer: { name: 'Wunschbuch (ohne Seiten)', symbol: 'wunschbuch_leer', ansehen: 'Das Wunschbuch. Aber hinten fehlen Seiten. Alle Kinder von M bis Z.' },
  wunschbuch: { name: 'Wunschbuch', symbol: 'wunschbuch', ansehen: 'Das Wunschbuch. Komplett. Von Aaron bis Zoe. Ein bisschen zerzaust, aber Huhu hat gut aufgepasst.' },
  schlittenzeichnung: { name: 'Schlittenzeichnung', symbol: 'schlittenzeichnung', ansehen: 'Eine Zeichnung vom Schlitten. Die Kufe hat vorne einen schönen Bogen. Darunter: „Bauplan, nicht verlieren!“' },
  laterne_an: { name: 'Brennende Laterne', symbol: 'laterne_an', ansehen: 'Eine ganze Laterne. Nicht mehr nur eine halbe.' },
  salz: { name: 'Salzsack', symbol: 'salz', ansehen: 'Ein Sack Salz von Marzipa. Für Brezeln. Und für Eis, das nicht weggehen will.' },
  gluekshammer: { name: 'Glückshammer', symbol: 'gluekshammer', ansehen: 'Ambosses Glückshammer. Schwer. Im Griff steckt ein kleiner Kompass. Die Nadel zittert, wenn man ihn bewegt.' },
  tee_heiss: { name: 'Heißer Tee', symbol: 'tee_heiss', ansehen: 'Heißer Tee aus Marzipas Kessel. Er dampft. Noch.' },
  tee_kalt: { name: 'Kalter Tee', symbol: 'tee_kalt', ansehen: 'Kalter Tee. Wasser mit schlechter Laune.' },
  kufe: { name: 'Schlittenkufe', symbol: 'kufe', ansehen: 'Die neue Kufe. Mit Bogen vorne, genau wie auf der Zeichnung. Sie glänzt.' },
  t_baum: { name: 'Thema: Baum vereist', symbol: 't_baum', thema: true, ansehen: 'Das Lametta am Christbaum im Hof ist festgefroren. Und Huhu liebt Glitzer.' },
  t_eulennest: { name: 'Thema: Eulennest', symbol: 't_eulennest', thema: true, ansehen: 'Huhus Nest im Gebälk. Da oben glitzert alles Mögliche. Löffel, Knöpfe … und Seiten aus dem Wunschbuch.' },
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
  frost: { name: 'Herr Frost', farbe: '#bfe6ff', pos: (g) => [frostPos(g)[0], frostPos(g)[1] - 50] },
  huhu: {
    name: 'Huhu', farbe: '#e8c890',
    pos: (g) => { const h = huhuLage(g); return [h.x, h.y - 24]; },
  },
  amboss: { name: 'Amboss', farbe: '#ffb070', pos: () => [L.schmiede.schmied[0], 104] },
};

// ---------- Büro ----------

const buero = {
  name: 'Büro des Weihnachtsmanns',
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
        ['weihnachtsmann', '*schnarch* … Hm? Was? Hab ich was verpasst?'],
        ['wichtler', 'Nein. Gar nichts. Ganz bestimmt.'],
        ['weihnachtsmann', 'Komisch. Mein Bauch ist so kalt.'],
      ]);
    }
  },
  flaechen: [
    {
      id: 'flasche', name: 'Wärmflasche', rechteck: [190, 136, 22, 15], geh: [176, 164], blick: 'rechts', wenn: (g) => !g.flag('flasche_genommen'),
      ansehen: 'Eine Wärmflasche auf dem Bauch des Weihnachtsmanns. Sie dampft ein bisschen.',
      async benutzen(g) {
        if (!g.flag('wm_schlaeft')) return g.sag('weihnachtsmann', 'Die bleibt hier. Ohne Wärmflasche friert mir der Bauch ein.');
        g.setze('flasche_genommen');
        g.gib('waermflasche');
        g.loese('mittagsschlaf');
        await g.sag('wichtler', 'Ich bring sie zurück. Ganz bestimmt. Fast.');
      },
    },
    {
      id: 'weihnachtsmann', name: 'Weihnachtsmann', rechteck: [172, 90, 60, 62], geh: [160, 164], blick: 'rechts',
      ansehen: 'Der Weihnachtsmann. Schal bis zur Nase, Decke bis zum Bauch. Er gähnt alle zehn Sekunden.',
      async benutzen(g) {
        if (g.geloest('abschluss')) return abschlussSzene(g);
        if (g.flag('wm_schlaeft')) return g.sag('weihnachtsmann', ZUFALL(['Chrrrr … Pfffft …', '*murmelt im Schlaf* … ein Pferd … dreimal dasselbe Pferd …']));
        if (g.hat('wunschbuch') && g.hat('kufe')) return abschluss(g);
        await wmGespraech(g);
      },
      mit: {
        async lebkuchen(g) {
          if (g.flag('wm_schlaeft')) return g.sag('wichtler', 'Er schläft schon.');
          // Einschlafen geht erst, wenn Wichtler weiß, wozu: Er muss vorher nach der Wärmflasche
          // gefragt haben („ich schlafe erst nach dem Essen“). Sonst hebt der Weihnachtsmann den
          // Lebkuchen für später auf, und Wichtler behält ihn.
          if (!g.flag('wm_flasche_gefragt')) {
            return g.sagAlle([
              ['weihnachtsmann', 'Lebkuchen! Ein krummer. Die krummen schmecken am besten.'],
              ['weihnachtsmann', 'Aber den ess ich nach der Arbeit. *schiebt ihn zurück* Was willst du eigentlich von mir, Wichtler?'],
            ]);
          }
          // Erst den ganzen Zustand ändern, dann reden: Wer mitten im Satz neu lädt, verliert nichts.
          g.nimm('lebkuchen');
          g.setze('wm_schlaeft');
          g.speichern();
          await g.sagAlle([
            ['weihnachtsmann', 'Lebkuchen! Ein krummer. Die krummen schmecken am besten.'],
            ['weihnachtsmann', '*mampf* … Und jetzt … nur ganz kurz … die Augen …'],
          ]);
          await g.warte(0.8);
          await g.sag('weihnachtsmann', 'Chrrrr … Pfffft …');
          if (g.fipsDabei()) await g.sag('fips', 'Er schläft! Die Wärmflasche!');
        },
        async wunschbuch(g) { await uebergeben(g); },
        async kufe(g) { await uebergeben(g); },
        async wunschbuch_leer(g) {
          if (g.flag('wm_schlaeft')) return g.sag('wichtler', 'Er schläft. Und das Buch ist sowieso noch nicht fertig.');
          await g.sag('weihnachtsmann', 'Das Wunschbuch! Aber … da fehlen Seiten. Alle Kinder von M bis Z. Die halbe Welt!');
        },
        async waermflasche(g) {
          if (g.flag('wm_schlaeft')) return g.sag('wichtler', 'Zurücklegen? Ich brauch sie doch noch.');
          await g.sag('weihnachtsmann', 'Ist das meine Wärmflasche? Ach, behalt sie erst mal. Ich hab ja die Decke.');
        },
        async t_hilferuf(g) { await g.sag('weihnachtsmann', 'Ja, ja, das war ich. *hust* Ich ruf schon den ganzen Morgen.'); },
        async t_maus(g) { await g.sag('weihnachtsmann', 'Knorz auf dem Tisch? Ho ho … HATSCHI! Das hätte ich gern gesehen.'); },
        async t_baum(g) { await g.sag('weihnachtsmann', 'Das Lametta friert jedes Jahr fest. Und jedes Jahr freut sich Huhu, wenn es auftaut.'); },
        async t_eulennest(g) { await g.sag('weihnachtsmann', 'Huhus Nest! Da liegt auch meine Lesebrille. Seit 1987.'); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', g.flag('wm_schlaeft') ? 'Chrrrr …' : 'Was soll ich damit, Wichtler? *hust*'); },
    },
    { id: 'kamin', name: 'Kamin', rechteck: [12, 52, 84, 70], ansehen: 'Der Kamin. Drei Strümpfe hängen dran. Einer hat ein Loch. Den hab ich bestimmt sortiert.' },
    { id: 'karte', name: 'Weltkarte', rechteck: [118, 24, 74, 46], ansehen: 'Die Weltkarte mit der Route für heute Nacht. Sie geht einmal um alles herum.' },
    { id: 'fenster', name: 'Fenster', rechteck: [232, 28, 54, 48], ansehen: 'Draußen der Hof. Herr Frost steht am Christbaum und schaut sehr ernst.' },
    { id: 'tuer', name: 'Hof', rechteck: [292, 46, 26, 76], geh: [284, 162], ausgang: 'hof', eingang: 'buero' },
  ],
};

async function wmGespraech(g) {
  await g.sag('weihnachtsmann', ZUFALL(['Ja, Wichtler? *gähn*', 'Hm? *hust*']));
  for (;;) {
    const opt = [];
    if (!g.geloest('mittagsschlaf')) opt.push(['flasche', 'Darf ich mir die Wärmflasche leihen?']);
    opt.push(['was', 'Was soll ich nochmal tun?']);
    opt.push(['huhu', 'Wer hat das Wunschbuch?']);
    opt.push(['tschuess', 'Bis gleich!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'flasche') {
      g.setze('wm_flasche_gefragt');
      await g.sagAlle([
        ['weihnachtsmann', 'Nach meinem Mittagsschlaf vielleicht. Aber ich schlafe erst nach dem Essen.'],
        ['weihnachtsmann', 'Und Marzipa backt heute nur für den Verkauf. Keine Krümel für den Weihnachtsmann.'],
      ]);
    } else if (k === 'was') {
      await g.sagAlle([
        ['weihnachtsmann', 'Das Wunschbuch aus dem Archiv. Und eine neue Kufe von Amboss, dem Schmied.'],
        ['weihnachtsmann', 'Beides hierher. Dann reden wir über drittens. *hust*'],
      ]);
    } else if (k === 'huhu') {
      await g.sag('weihnachtsmann', 'Huhu, die Archiveule. Sie bewacht es. Viel zu gut. Frag Herrn Frost im Hof, der weiß alles über sie.');
    }
  }
}

async function uebergeben(g) {
  if (g.flag('wm_schlaeft')) return g.sag('wichtler', 'Er schläft. Ich komm gleich wieder.');
  if (g.hat('wunschbuch') && g.hat('kufe')) return abschluss(g);
  if (g.hat('wunschbuch')) return g.sag('weihnachtsmann', 'Das Wunschbuch! Komplett! Und die Kufe? Ohne Kufe fliegen wir im Kreis.');
  await g.sag('weihnachtsmann', 'Eine neue Kufe! Prachtvoll. Und das Wunschbuch? Ohne Buch weiß ich nicht, wer was bekommt.');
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
    ['weihnachtsmann', 'Wichtler. Du hast … beides?'],
    ['wichtler', 'Und Ihre Wärmflasche hab ich mir nur geliehen.'],
    ['weihnachtsmann', 'Behalt sie. Du wirst sie brauchen.'],
    ['weihnachtsmann', '*wird ernst* Denn drittens: Polka, mein Leitrentier, will nicht aus dem Stall.'],
    ['weihnachtsmann', 'Ohne Polka findet keiner den Weg. Und es wird bald dunkel.'],
    ['fips', 'Ein Rentier. Ein großes?'],
    ['weihnachtsmann', 'Das größte. Und das sturste.'],
  ]);
  const min = Math.round(g.zustand.spielzeit / 60);
  const anzahl = Object.keys(g.zustand.geloest).length;
  g.ende({
    zeilen: [
      `Gespielt: ${min} Minuten`,
      `Gelöste Rätsel: ${anzahl} von ${RAETSEL_ANZAHL}`,
      '',
      'Wunschbuch und Kufe sind beim Weihnachtsmann.',
      'Jetzt fehlt nur noch Polka.',
    ],
  });
}

// ---------- Hof ----------

const hof = {
  name: 'Hof',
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
      await g.sag('fips', 'Brr. Hier draußen friert sogar die Luft.');
    }
  },
  flaechen: [
    {
      id: 'frost', name: 'Herr Frost', geh: (g) => { const [fx, fy] = frostPos(g); return [fx - 20, Math.max(fy + 6, 152)]; },
      rechteck: (g) => { const [fx, fy] = frostPos(g); return [fx - 11, fy - 42, 22, 42]; },
      ansehen: 'Herr Frost, der Schneemann. Er steht hier, seit ich denken kann. Er sagt, er war schon vor dem Hof da.',
      async benutzen(g) { await frostGespraech(g); },
      mit: {
        async waermflasche(g) { await frostSchmilzt(g); },
        async laterne_an(g) { await frostSchmilzt(g); },
        async tee_heiss(g) { await frostSchmilzt(g); },
        async t_hilferuf(g) { await g.sag('frost', 'Der Weihnachtsmann ruft schon den ganzen Morgen. Ich hab ihm geantwortet, aber Schneemänner hört man nicht.'); },
        async t_maus(g) { await g.sag('frost', '*lacht, ein Stück Schnee fällt ab* Ich hab’s gehört. Der ganze Hof hat’s gehört.'); },
        async t_baum(g) { await g.sag('frost', 'Festgefroren, ja. Auftauen musst du es. Aber nicht neben mir, Kleiner.'); },
        async t_eulennest(g) { await g.sag('frost', 'Huhus Nest? Da oben ist es so dunkel, da hat sich nicht mal der Mond reingetraut.'); },
        async fips(g) { await g.sagAlle([['fips', 'Guten Tag, Herr Frost! Ist Ihnen kalt?'], ['frost', 'Immer. Zum Glück.']]); },
        async lebkuchen(g) { await g.sag('frost', 'Ich esse nichts. Ich hab nur eine Karotte, und die brauch ich.'); },
      },
      async mitSonst(g) { await g.sag('frost', 'Damit kann ein Schneemann nichts anfangen, Kleiner.'); },
    },
    {
      id: 'baum', name: 'Christbaum', rechteck: [124, 22, 48, 102], geh: [148, 160],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('lametta_genommen') ? 'Der Christbaum. Ohne Lametta sieht er ein bisschen nackt aus.' : 'Der Christbaum vom Hof. Das Lametta glitzert. Und es ist steif wie Knorz.');
      },
      async benutzen(g) {
        if (g.flag('lametta_genommen')) return g.sag('wichtler', 'Das Lametta hab ich schon.');
        await g.sag('wichtler', 'Festgefroren. Ich krieg’s nicht ab, ohne es zu zerreißen.');
      },
      mit: {
        async waermflasche(g) {
          if (g.flag('lametta_genommen')) return g.sag('wichtler', 'Das Lametta hab ich schon.');
          // Ohne das Gespräch über Huhu und den Glitzer weiß Wichtler nicht, wozu das Lametta gut ist.
          if (!g.hat('t_baum')) {
            return g.sagAlle([
              ['wichtler', 'Das Lametta auftauen? Wozu? Am Baum sieht es doch schön aus.'],
              ['wichtler', 'Außer, jemand hier mag Glitzer ganz besonders. Dann wär’s was anderes.'],
            ]);
          }
          if (!g.flag('frost_schatten')) {
            await g.sag('wichtler', 'Ganz vorsichtig auftauen …');
            await frostSchmilzt(g);
            return;
          }
          await g.sag('wichtler', 'Ganz vorsichtig auftauen …');
          await g.warte(0.6);
          g.setze('lametta_genommen');
          g.gib('lametta');
          g.loese('lametta');
          await g.sag('wichtler', 'Weich und warm. Wie Fips nach dem Kitzeln. Und es glitzert wie verrückt.');
        },
        async laterne_an(g) { await g.sag('wichtler', 'Mit Feuer an den Christbaum? Dann gibt es dieses Jahr keinen Christbaum mehr.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Damit reiß ich das Lametta nur kaputt. Es muss erst auftauen.'); },
        async staubwedel(g) { await g.sag('wichtler', 'Abstauben hilft nicht. Das Eis bleibt.'); },
      },
    },
    {
      id: 'brunnen', name: 'Brunnen', rechteck: [194, 72, 48, 56], geh: [218, 158],
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('eis') ? 'Der Brunnen. Das Eis ist jetzt Matsch.' : 'Ein zugefrorener Brunnen. Oben aus dem Eis schaut ein Hammergriff.');
      },
      async benutzen(g) {
        if (g.geloest('eis')) return g.sag('wichtler', 'Nur noch Matsch.');
        await g.sag('wichtler', 'Eingefroren. Der Brunnen hält ihn fest wie Knorz seinen Stempel.');
      },
      mit: {
        async salz(g) {
          g.nimm('salz');
          g.gib('gluekshammer', true);
          g.loese('eis');
          klang.surren();
          await g.sag('wichtler', 'Salz drauf … es knistert … das Eis wird matschig …');
          await g.warte(0.6);
          klang.aufheben();
          await g.sag('wichtler', 'Ambosses Glückshammer! Schwer. Und im Griff ist ein … Kompass?');
          if (g.fipsDabei()) await g.sag('fips', 'Ein Hammer mit Kompass. Damit verläuft man sich nicht beim Hämmern.');
        },
        async waermflasche(g) { await g.sag('wichtler', 'Zu viel Eis für so eine kleine Flasche.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Bis die Laterne das geschmolzen hat, ist Ostern.'); },
        async tee_heiss(g) { await g.sag('wichtler', 'Den Tee kipp ich doch nicht in den Brunnen! Der ist für Amboss.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Die bricht ab, bevor das Eis bricht.'); },
        async fips(g) { await g.sag('fips', 'Da reinklettern? Ins Eis? Ich bin klein, nicht aus Pinguin.'); },
      },
    },
    { id: 'haus', name: 'Haupthaus', rechteck: [42, 30, 30, 50], ansehen: 'Das Haupthaus. Drinnen Werkstatt, Backstube, Vorzimmer. Und Knorz.' },
    { id: 'turm', name: 'Archivturm', rechteck: [250, 6, 54, 62], ansehen: 'Der Archivturm. Da drin liegt alles, was je aufgeschrieben wurde. Und Huhu.' },
    { id: 'tuerBuero', name: 'Büro', rechteck: [10, 56, 30, 68], geh: [26, 156], ausgang: 'buero', eingang: 'hof' },
    { id: 'tuerBackstube', name: 'Backstube', rechteck: [74, 56, 30, 68], geh: [89, 156], ausgang: 'backstube', eingang: 'hof' },
    { id: 'tuerArchiv', name: 'Archiv', rechteck: [262, 72, 30, 54], geh: [277, 154], ausgang: 'archiv', eingang: 'hof' },
    { id: 'schmiede', name: 'Schmiede', rechteck: [298, 90, 22, 50], geh: [310, 160], ausgang: 'schmiede', eingang: 'hof' },
  ],
};

async function frostSchmilzt(g) {
  g.zustand.flags.frost_verwirrt_bis = g.zustand.spielzeit + 6;
  g.setze('frost_gewarnt');
  await g.sagAlle([
    ['frost', 'Heiß! HEISS! Weg damit, Kleiner!'],
    ['frost', 'Uh … wer bist du? Wo bin ich? Warum ist hier ein Baum?'],
    ['wichtler', 'Er schmilzt, wenn ich neben ihm etwas Warmes auspacke. Und er steht genau am Baum.'],
  ]);
  if (g.fipsDabei()) await g.sag('fips', 'Vielleicht geht er ein Stück weg, wenn wir nett fragen. Wenn er wieder weiß, wer er ist.');
}

async function frostGespraech(g) {
  if (frostVerwirrt(g)) return g.sag('frost', ZUFALL(['Uh … wer bist du? Wo bin ich?', 'Warum ist hier ein Baum? War der schon immer da?']));
  if (!g.flag('frost_hallo')) {
    g.setze('frost_hallo');
    await g.sagAlle([
      ['frost', 'Psst. Bleib im Schatten, Kleiner. In der Sonne werd ich vergesslich.'],
      ['wichtler', 'Wie kann man in der Sonne vergesslich werden?'],
      ['frost', 'Erst schmilzt die Nase, dann die Erinnerung. So ist das bei uns.'],
    ]);
  } else await g.sag('frost', ZUFALL(['Na, Kleiner?', 'Immer noch kalt hier. Zum Glück.']));
  for (;;) {
    const opt = [['buch', 'Wissen Sie, wo das Wunschbuch ist?']];
    if (g.flag('frost_buch')) opt.push(['huhu', 'Wer ist Huhu?']);
    if (g.flag('frost_buch')) opt.push(['glitzer', 'Glitzer?']);
    opt.push(['brunnen', 'Was steckt da im Brunnen?']);
    if (g.flag('frost_gewarnt') && !g.flag('frost_schatten')) opt.push(['schatten', 'Könnten Sie kurz in den Schatten gehen?']);
    opt.push(['tschuess', 'Bis später!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'buch') {
      g.setze('frost_buch');
      await g.sag('frost', 'Im Archiv. Huhu sitzt darauf, seit sie das Glitzern entdeckt hat. Huhu liebt Glitzer. Mehr als Mäuse, mehr als Schlaf.');
    } else if (k === 'huhu') {
      await g.sag('frost', 'Die Archiveule. Jedes Mal, wenn die große Uhr schlägt, fliegt sie eine Runde. Dann setzt sie sich wieder aufs Buch. Wie ein Kuckuck, nur umgekehrt.');
    } else if (k === 'glitzer') {
      await g.sag('frost', 'Am Christbaum hängt das schönste Lametta vom ganzen Nordpol. Aber es ist festgefroren. Heute Nacht war es kalt. Sogar mir.');
      if (!g.hat('t_baum')) g.gib('t_baum');
      g.loese('frost');
    } else if (k === 'brunnen') {
      await g.sagAlle([
        ['frost', 'Ambosses Glückshammer. Seit dem Herbstfest eingefroren. Er hat geweint. Ein Schmied weint selten.'],
        ['frost', 'Mit Wärme kommst du da nicht ran. Zu viel Eis. Da braucht es was, das Eis von innen frisst.'],
      ]);
    } else if (k === 'schatten') {
      await g.sag('frost', 'Auftauen? Neben mir? Na gut. Ich stell mich in den Schatten vom Turm. Aber beeil dich.');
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
  name: 'Archiv',
  hintergrund: ORTE2.archiv.hintergrund,
  laufen: [14, 140, 312, 174],
  eingaenge: { hof: [22, 160, 'rechts'], start: [60, 160] },
  ohneFips: () => !!kletter,
  hinten(x, g, t) {
    const [nx, ny] = L.archiv.nest;
    ORTE2.archiv.nestBild(x, nx, ny, !!kletter && kletter.oben);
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
      id: 'huhu', name: 'Huhu',
      rechteck: (g) => {
        const h = huhuLage(g);
        return h.modus === 'fliegt' ? [h.x - 12, h.y - 10, 24, 14] : [h.x - 8, h.y - 18, 16, 18];
      },
      geh: [176, 160],
      async ansehen(g) {
        if (g.flag('lametta_ecke')) return g.sag('wichtler', 'Huhu spielt in der Ecke mit dem Lametta. Sie hat das Buch völlig vergessen.');
        await g.sag('wichtler', 'Huhu, die Archiveule. Sie sitzt auf dem Wunschbuch und starrt mich an. Ohne zu blinzeln.');
      },
      async benutzen(g) {
        if (g.flag('lametta_ecke')) return g.sag('huhu', 'Huu! *wickelt sich ins Lametta*');
        await g.sag('huhu', 'Huu.');
        await g.sag('wichtler', 'Sie dreht den Kopf ganz herum. Und wieder zurück. Das kann ich nicht.');
      },
      mit: {
        async lametta(g) {
          if (huhuLage(g).modus === 'fliegt') return g.sag('wichtler', 'Sie fliegt zu schnell. Ich krieg sie nicht zu fassen.');
          g.zustand.flags.huhu_staunt_bis = g.zustand.spielzeit + 3;
          await g.sag('huhu', 'Huu …');
          await g.sag('wichtler', 'Ihre Augen werden riesig. Aber sie bleibt auf dem Buch sitzen. Sie will es. Nur nicht, solange ich es halte.');
        },
        async fips(g) { await g.sag('fips', 'Die guckt mich an, als wär ich eine Maus. Ich bin keine Maus!'); },
        async lebkuchen(g) { await g.sag('wichtler', 'Eulen essen keinen Lebkuchen. Glaub ich.'); },
      },
      async mitSonst(g) { await g.sag('huhu', 'Huu.'); },
    },
    {
      id: 'buch', name: 'Wunschbuch', rechteck: [134, 84, 38, 44], geh: [156, 160], wenn: (g) => !g.geloest('eule'),
      ansehen: 'Das Wunschbuch auf dem Pult. Und auf dem Wunschbuch: Huhu.',
      async benutzen(g) {
        const h = huhuLage(g);
        if (h.modus === 'ecke') return buchNehmen(g);
        klang.nein();
        if (h.modus === 'fliegt') {
          return g.sagAlle([
            ['huhu', 'HUUU!'],
            ['wichtler', 'Sie sieht von oben alles! Kaum fass ich das Buch an, stürzt sie herab.'],
          ]);
        }
        await g.sag('huhu', 'HUUU! *hackt nach Wichtlers Mütze*');
        await g.sag('wichtler', 'Au! Schon gut, schon gut!');
      },
    },
    {
      id: 'ecke', name: 'Staubige Ecke', rechteck: [268, 124, 48, 30], geh: [276, 156], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('lametta_ecke') ? 'Huhus neue Lieblingsecke.' : 'Eine staubige Ecke. Weit weg vom Pult. Hier schaut niemand hin.');
      },
      mit: {
        async lametta(g) {
          const z = g.zustand;
          if (huhuLage(g).modus !== 'fliegt') {
            // Wer das Lametta hinlegt, während Huhu zusieht, macht sie misstrauisch. Dauerklicken hilft
            // so nie: Man muss sie in Ruhe lassen und den Moment abpassen, in dem sie nicht hinsieht.
            z.flags.huhu_misstrauisch_bis = z.spielzeit + MISSTRAUEN();
            await g.sag('huhu', 'Huu?');
            return g.sagAlle([
              ['wichtler', 'Sie sieht mir genau zu. Jetzt hat sie das Lametta gesehen und weiß, dass es ein Trick ist.'],
              ['wichtler', 'Ich lass sie lieber eine Weile in Ruhe. Und leg es hin, wenn sie gerade nicht hinschaut.'],
            ]);
          }
          if ((z.flags.huhu_misstrauisch_bis || 0) > z.spielzeit) {
            z.flags.huhu_misstrauisch_bis = z.spielzeit + MISSTRAUEN();
            await g.sag('huhu', 'Huu! Huu!');
            return g.sag('wichtler', 'Sie fliegt einen Bogen um die Ecke. Sie hat das Lametta vorhin gesehen und traut mir nicht. Erst mal in Ruhe lassen.');
          }
          g.nimm('lametta');
          g.setze('lametta_ecke');
          klang.aufheben();
          await g.sag('huhu', 'HUU! HUUU!');
          await g.sag('wichtler', 'Sie hat’s gesehen! Sie stürzt sich in die Ecke. Jetzt das Buch!');
        },
      },
    },
    {
      id: 'nest', name: 'Nest im Gebälk', rechteck: [218, 10, 50, 20], geh: [236, 160],
      async ansehen(g) {
        if (g.geloest('nest')) return g.sag('wichtler', 'Huhus Nest. Jetzt ohne Wunschbuchseiten, aber immer noch voller Löffel.');
        await g.sag('wichtler', 'Da oben im Gebälk ist ein Nest. Zu dunkel, um was zu sehen. Aber manchmal blitzt da was.');
      },
      async benutzen(g) { await g.sag('wichtler', 'Viel zu hoch für mich. Und viel zu dunkel.'); },
      mit: {
        async fips(g) {
          if (g.geloest('nest')) return g.sag('fips', 'Da war ich schon. Da wohnen jetzt nur noch Löffel.');
          if (!g.hat('laterne_an')) {
            if (g.hat('laterne')) return g.sag('fips', 'Mit der Laterne? Die ist doch aus. Eine Laterne ohne Licht ist eine Lüge.');
            return g.sag('fips', 'Nein. Nein, nein. Da ist es dunkel, und im Dunkeln wohnt das Dunkel.');
          }
          if (!g.hat('wunschbuch_leer')) return g.sag('fips', 'Ins Eulennest? Solange Huhu auf dem Buch sitzt und mich anstarrt? Nie im Leben.');
          await nestKlettern(g);
        },
        async laterne_an(g) { await g.sag('wichtler', 'Ich komm da nicht hoch. Aber jemand Kleines vielleicht. Mit Licht.'); },
        async laterne(g) { await g.sag('wichtler', 'Eine kalte Laterne macht das Dunkel auch nicht heller.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Zu kurz. Und wenn ich im Nest rumstochere, fällt alles runter. Auf mich.'); },
      },
    },
    { id: 'regalLinks', name: 'Bücherregal', rechteck: [32, 18, 78, 104], ansehen: 'Bücher über Wünsche. „Ponys, Band 1 bis 40“. „Fahrräder mit Klingel“. „Fahrräder ohne Klingel“.' },
    { id: 'regalRechts', name: 'Bücherregal', rechteck: [198, 34, 66, 88], ansehen: 'Alte Wunschbücher. 1850 bis 1999. Da wollte noch jeder ein Holzpferd.' },
    { id: 'tuer', name: 'Hof', rechteck: [0, 40, 26, 82], geh: [16, 160], ausgang: 'hof', eingang: 'archiv' },
  ],
};

async function buchNehmen(g) {
  g.gib('wunschbuch_leer');
  g.gib('schlittenzeichnung', true);
  g.gib('t_eulennest', true);
  g.loese('eule');
  await g.sagAlle([
    ['wichtler', 'Das Wunschbuch! … Moment.'],
    ['wichtler', 'Hier fehlen Seiten. Die halbe Welt fehlt. Alle Kinder von M bis Z.'],
    ['wichtler', 'Und da steckt eine Zeichnung drin. Vom Schlitten. Mit der Kufe!'],
  ]);
  if (g.fipsDabei()) await g.sag('fips', 'Da oben. Im Nest. Da glitzert’s auch. Und es ist … dunkel.');
  klang.aufheben();
}

async function nestKlettern(g) {
  await g.sag('fips', 'Gib mir die Laterne. Mit Licht trau ich mich. Fast.');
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
  await g.sag('fips', 'Ich seh alles! Löffel, Knöpfe, eine Brille … und Seiten! Ganz viele!');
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
  await g.sag('fips', 'Von M bis Z. Alle da. Ein bisschen angeknabbert. Nur das Z.');
}

// ---------- Schmiede ----------

let funken = 0;

const schmiede = {
  name: 'Schmiede',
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
      id: 'amboss', name: 'Amboss, der Schmied', rechteck: [206, 112, 28, 42], geh: [248, 160], blick: 'links',
      ansehen: 'Amboss, der Schmied. Arme wie Baumstämme, Ohren voller Ruß. Er hämmert, auch wenn nichts auf dem Amboss liegt.',
      async benutzen(g) {
        if (!ambossPause(g)) {
          const n = (g.zustand.flags.amboss_satz || 0) % 3;
          g.setze('amboss_satz', n + 1);
          return g.sag('amboss', ['WAS? *hämmert weiter*', 'JA, ES IST LAUT HIER!', 'KEINE ZEIT! ERST NACH DER PAUSE!'][n]);
        }
        await ambossGespraech(g);
      },
      mit: {
        async tee_heiss(g) {
          if (ambossPause(g)) return g.sag('amboss', 'Ich hab noch. Danke.');
          g.nimm('tee_heiss');
          delete g.zustand.timer.tee;
          g.loese('tee');
          await g.sagAlle([
            ['amboss', 'Tee! *setzt den Hammer ab*'],
            ['amboss', 'Heiß. So muss das. Teepause. In der Teepause hör ich zu. Mit den Augen.'],
          ]);
        },
        async tee_kalt(g) {
          if (ambossPause(g)) return g.sag('amboss', 'Ich hab schon Tee.');
          await g.sag('amboss', '*nippt* Kalt. Kalter Tee ist Wasser mit schlechter Laune. *hämmert weiter*');
        },
        async schlittenzeichnung(g) {
          if (!ambossPause(g)) return g.sag('amboss', 'WAS? Ein Bild? Ich hab keine Zeit für Bilder! *hämmert weiter*');
          g.nimm('schlittenzeichnung');
          g.loese('zeigen');
          await g.sagAlle([
            ['amboss', '*nickt langsam* So soll sie aussehen. Mit dem Bogen vorne.'],
            ['amboss', '*hängt die Zeichnung an die Wand* Die bleibt hier. Damit ich nicht vergesse, wie schön sie wird.'],
          ]);
          await kufeBereit(g);
        },
        async gluekshammer(g) {
          g.nimm('gluekshammer');
          g.setze('hammer_bei_amboss');
          await g.sagAlle([
            ['amboss', '*hört auf zu hämmern* … Mein Glückshammer.'],
            ['amboss', '*drückt ihn an die Brust* Seit dem Herbstfest. Ich dachte, den seh ich nie wieder.'],
          ]);
          if (!g.geloest('zeigen')) {
            await g.sag('amboss', ambossPause(g) ? 'Danke, Kleiner. Den leg ich mir bereit. Für was Wichtiges.' : '*hämmert jetzt mit dem Glückshammer weiter* WAS? DANKE! WAS?');
            return;
          }
          await kufeBereit(g);
        },
        async kufe(g) { await g.sag('amboss', 'Die ist fertig. Bring sie zum Weihnachtsmann.'); },
        async t_hilferuf(g) { await g.sag('amboss', ambossPause(g) ? 'Den Weihnachtsmann hör ich nicht. Hier ist es zu laut.' : 'WAS?'); },
        async t_maus(g) { await g.sag('amboss', ambossPause(g) ? 'Knorz und eine Maus? *lacht so laut, dass der Amboss klingt*' : 'WAS? EINE MAUS? WO?'); },
        async fips(g) { await g.sagAlle([['fips', 'HALLO, HERR AMBOSS!'], ['amboss', ambossPause(g) ? 'Nicht so laut. Ich hab Pause.' : 'WAS?']]); },
      },
      async mitSonst(g) { await g.sag('amboss', ambossPause(g) ? 'Was soll ich damit? Ich schmiede, ich sammle nicht.' : 'WAS? *hämmert weiter*'); },
    },
    {
      id: 'esse', name: 'Esse', rechteck: [36, 56, 74, 50], geh: [74, 156], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('esse_heiss') ? 'Die Esse glüht. Hier wird es so heiß, dass meine Mütze schwitzt.' : 'Die Esse. Nur Asche und ein bisschen Glut. Ohne Luft wird das nichts.');
      },
      async benutzen(g) { await g.sag('wichtler', g.flag('esse_heiss') ? 'Heiß! Nicht mit der Hand.' : 'Kalt. Fast. Die Glut braucht Luft.'); },
      mit: {
        async laterne(g) {
          if (!g.flag('esse_heiss')) return g.sag('wichtler', 'Die Esse ist zu kalt. Da fängt nicht mal ein Streichholz Feuer.');
          g.tausche('laterne', 'laterne_an');
          g.loese('laterne_an');
          await g.sag('wichtler', 'Eine ganze Laterne! Nicht mehr nur eine halbe.');
        },
        async laterne_an(g) { await g.sag('wichtler', 'Die brennt schon.'); },
        async tee_kalt(g) { await g.sag('wichtler', 'Den Tee über die Glut halten? Dann ist er voller Asche. Amboss mag Tee, keine Suppe.'); },
        async waermflasche(g) { await g.sag('wichtler', 'Die ist schon warm genug. Und Gummi mag keine Esse.'); },
      },
    },
    {
      id: 'blasebalg', name: 'Blasebalg', rechteck: [110, 96, 40, 28], geh: [128, 156],
      async ansehen(g) {
        await g.sag('wichtler', g.flag('esse_heiss') ? 'Der Blasebalg. Geflickt mit Lebkuchenteig. Er riecht beim Pusten nach Weihnachten.' : 'Ein Blasebalg aus Leder. Voller kleiner Löcher. Mehr Sieb als Balg.');
      },
      async benutzen(g) {
        if (g.flag('esse_heiss')) return g.sag('wichtler', 'Pfff … die Glut glüht. Mehr braucht es nicht.');
        klang.surren();
        await g.sag('wichtler', '*Pfffft.* Mehr Pfeifen als Blasen. Die Luft geht durch die Löcher, nicht in die Esse.');
      },
      mit: {
        async teigreste(g) {
          if (g.flag('esse_heiss')) return g.sag('wichtler', 'Der ist schon geflickt.');
          g.nimm('teigreste');
          g.setze('esse_heiss');
          g.loese('blasebalg');
          await g.sag('wichtler', 'Teig ist das beste Flickzeug. Klebt, wird hart, riecht gut.');
          await g.sag('wichtler', '*Pfff … PFFF!* Die Esse glüht!');
          if (ambossPause(g)) await g.sag('amboss', 'Na also. Feuer.');
          await kufeBereit(g, true);
        },
        async teig(g) { await g.sag('wichtler', 'Den frischen Teig hab ich nicht mehr.'); },
        async lebkuchen(g) { await g.sag('wichtler', 'Den Lebkuchen in die Löcher stopfen? Zu hart. Und zu schade.'); },
      },
    },
    {
      id: 'tasse', name: 'Teetasse', rechteck: [258, 92, 16, 14], wenn: (g) => !g.geloest('tee'),
      ansehen: 'Ambosses Teetasse. Leer. Darauf steht in krummen Buchstaben: „PAUSE“.',
      async benutzen(g) { await g.sag('wichtler', 'Leer. Ganz leer. Kein Wunder, dass er schlechte Laune hat.'); },
    },
    {
      id: 'kufe', name: 'Kaputte Kufe', rechteck: [220, 146, 80, 16], geh: [256, 168], wenn: (g) => !g.geloest('kufe'),
      ansehen: 'Die gebrochene Schlittenkufe. Mittendurch. Als hätte der Schlitten zu viel Lebkuchen gegessen.',
      async benutzen(g) { await g.sag('wichtler', 'Viel zu schwer. Und kaputt. Das muss Amboss machen.'); },
    },
    { id: 'werkzeug', name: 'Werkzeug', rechteck: [128, 40, 46, 30], ansehen: 'Hämmer, Zangen, Feilen. Alles ordentlich aufgehängt. Nur der Glückshammer fehlt. Da ist ein leerer Haken.' },
    { id: 'ambossblock', name: 'Amboss', rechteck: [160, 122, 44, 24], ansehen: 'Der Amboss. Der Schmied heißt wie sein Amboss. Oder der Amboss wie der Schmied. Keiner weiß mehr, wer zuerst da war.' },
    { id: 'tuer', name: 'Hof', rechteck: [0, 40, 26, 82], geh: [16, 160], ausgang: 'hof', eingang: 'schmiede' },
  ],
};

async function ambossGespraech(g) {
  await g.sag('amboss', 'Teepause. Ich hör zu.');
  for (;;) {
    const opt = [];
    if (!g.geloest('zeigen')) opt.push(['kufe', 'Die Schlittenkufe ist gebrochen.']);
    else if (!g.geloest('kufe')) opt.push(['fehlt', 'Was brauchst du noch für die Kufe?']);
    opt.push(['hammer', 'Was ist mit deinem Glückshammer?']);
    opt.push(['tschuess', 'Danke, bis später!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'kufe') await g.sag('amboss', 'Kaputt. Seh ich. Aber wie soll die neue aussehen? Ich schmiede nichts ins Blaue. Zeig’s mir.');
    else if (k === 'fehlt') await kufeBereit(g, false, true);
    else if (k === 'hammer') {
      await g.sag('amboss', g.flag('hammer_bei_amboss') ? 'Den hab ich wieder. Dank dir.' : 'Steckt im Brunnen im Hof. Eingefroren. Seit dem Herbstfest. Ohne den schmiede ich nichts Wichtiges.');
    }
  }
}

// Prüft, ob Amboss schmieden kann. Sagt sonst, was fehlt.
async function kufeBereit(g, leise = false, gefragt = false) {
  if (g.geloest('kufe') || !g.geloest('zeigen')) return;
  const fehlt = [];
  if (!g.flag('hammer_bei_amboss')) fehlt.push('ohne meinen Glückshammer schmiede ich keine Kufe');
  if (!g.flag('esse_heiss')) fehlt.push('die Esse ist kalt, der Blasebalg pfeift aus allen Löchern');
  if (fehlt.length) {
    if (!leise || gefragt) await g.sag('amboss', `Aber ${fehlt.join('. Und ')}.`);
    return;
  }
  await g.sag('amboss', 'Glückshammer. Feuer. Bauplan. Jetzt wird geschmiedet.');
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
    ['amboss', 'Fertig. Mit Bogen vorne. Schöner als die alte.'],
    ['amboss', 'Und den hier nimm mit. *gibt den Glückshammer zurück* Ein Glückshammer gehört dahin, wo Glück gebraucht wird.'],
  ]);
}

// ---------- Backstube ----------

const MARZIPA = [128, 158];

const backstube = {
  name: 'Backstube',
  hintergrund: ORTE.backstube.hintergrund,
  laufen: [12, 146, 312, 174],
  eingaenge: { hof: [20, 160, 'rechts'], start: [160, 160] },
  hinten(x, g, t) {
    ORTE.backstube.hinten(x, g, t);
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
      id: 'marzipa', name: 'Marzipa', rechteck: [118, 120, 20, 40], geh: [150, 162], blick: 'links',
      ansehen: 'Marzipa. Heute backt sie nur für den Verkauf. Sie sagt, das schmeckt man.',
      benutzen: (g) => marzipaGespraech(g),
      mit: {
        async t_eulennest(g) {
          if (g.geloest('klatsch')) return g.sag('marzipa', 'Meine Brille! Ich hol sie mir nachher. Mit einer Leiter. Und Knorz hält.');
          await g.sagAlle([
            ['marzipa', 'Huhus Nest? Was ist drin? Erzähl!'],
            ['wichtler', g.geloest('nest') ? 'Glitzerkram. Löffel, Knöpfe … und Fips sagt, da blitzt eine Brille.' : 'Glitzerkram. Huhu schleppt alles hoch, was glänzt. Löffel, Knöpfe, bestimmt auch Brillen.'],
            ['marzipa', 'Meine Brille! Die such ich seit Ostern! Oh, dafür bekommst du, was du willst.'],
            ['wichtler', 'Salz? Für den Brunnen.'],
            ['marzipa', 'Salz. Endlich will mal einer Salz. Hier, ein ganzer Sack.'],
          ]);
          g.gib('salz');
          g.loese('klatsch');
        },
        async t_maus(g) { await g.sag('marzipa', 'Die kenn ich schon. Alte Neuigkeit. Altes Brot.'); },
        async t_hilferuf(g) { await g.sag('marzipa', 'Das weiß der ganze Nordpol, Schätzchen.'); },
        async t_baum(g) { await g.sag('marzipa', 'Das Lametta friert jedes Jahr fest. Und jedes Jahr wundert sich Herr Frost.'); },
        async tee_kalt(g) { await g.sag('marzipa', 'Kalt geworden? Der Kessel steht auf dem Ofen. Nimm dir neu. Und dann lauf!'); },
        async tee_heiss(g) { await g.sag('marzipa', 'Was stehst du hier noch rum? Der wird kalt!'); },
        async lebkuchen(g) { await g.sag('marzipa', 'Den krummen hab ich dir geschenkt. Heb ihn auf für jemanden, der krumme mag.'); },
        async fips(g) { await g.sagAlle([['fips', 'Hallo, Marzipa! Gibt es heute Kekse?'], ['marzipa', 'Nur für den Verkauf. Aber für dich fällt bestimmt ein Krümel.']]); },
        async waermflasche(g) { await g.sag('marzipa', 'Ist das die vom Weihnachtsmann? Die ist ja noch warm. Pass gut drauf auf.'); },
      },
      async mitSonst(g) { await g.sag('marzipa', 'Was soll ich damit, Schätzchen?'); },
    },
    {
      id: 'kessel', name: 'Teekessel', rechteck: [282, 108, 24, 20], geh: [274, 162], blick: 'rechts',
      ansehen: 'Marzipas Teekessel. Er steht immer auf dem Ofen. Der Tee darin ist so heiß, dass er pfeift.',
      async benutzen(g) { await teeHolen(g); },
      mit: {
        async tee_kalt(g) { await teeHolen(g); },
        async tee_heiss(g) { await g.sag('wichtler', 'Der ist noch heiß. Schnell zu Amboss!'); },
      },
    },
    {
      id: 'ofen', name: 'Backofen', rechteck: [234, 36, 70, 70], ansehen: 'Der große Ofen. Heute voller Verkaufskekse. Die krummen kommen nach hinten.',
    },
    { id: 'regal', name: 'Vorratsregal', rechteck: [14, 14, 66, 96], ansehen: 'Mehl, Zucker, Honig. Und ganz unten ein riesiger Sack Salz. Für die Brezeln.' },
    { id: 'tisch', name: 'Backtisch', rechteck: [138, 92, 84, 42], ansehen: 'Bleche voller Sternkekse. Mit Zimt. Endlich.' },
    { id: 'tuerLinks', name: 'Hof', rechteck: [0, 40, 26, 74], geh: [14, 160], ausgang: 'hof', eingang: 'backstube' },
  ],
};

async function teeHolen(g) {
  if (g.geloest('tee')) return g.sag('wichtler', 'Amboss hat schon Tee. Mehr verträgt nicht mal ein Schmied.');
  if (g.hat('tee_heiss')) return g.sag('wichtler', 'Ich hab schon heißen Tee.');
  if (g.hat('tee_kalt')) g.tausche('tee_kalt', 'tee_heiss'); else g.gib('tee_heiss');
  g.zustand.timer.tee = g.zustand.spielzeit + TEE_SEKUNDEN;
  g.zustand.timer.teeWarnung = false;
  if (!g.flag('tee_erklaert')) {
    g.setze('tee_erklaert');
    await g.sag('marzipa', 'Tee? Für Amboss? Der trinkt nur heißen. Draußen wird er schnell kalt. Lauf, Schätzchen, lauf!');
  } else await g.sag('wichtler', 'Heißer Tee. Diesmal ohne Umweg.');
}
const TEE_SEKUNDEN = 30;

async function marzipaGespraech(g) {
  await g.sag('marzipa', ZUFALL(['Na, Schätzchen?', 'Wichtler! Was gibt’s Neues? Erzähl!']));
  for (;;) {
    const opt = [['neu', 'Was gibt’s Neues?']];
    if (!g.geloest('tee')) opt.push(['tee', 'Hast du Tee?']);
    if (!g.geloest('klatsch')) opt.push(['salz', 'Hast du Salz?']);
    opt.push(['tschuess', 'Bis später!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'neu') {
      await g.sag('marzipa', g.hat('t_eulennest') && !g.geloest('klatsch')
        ? 'Erzähl du mir lieber was! Du warst doch im Archiv, oder? Was gibt’s da Neues?'
        : ZUFALL(['Hobel hat sein Schaukelpferd repariert. Jetzt schaukelt es geradeaus. Langweilig.', 'Knorz steht seit heute Morgen auf dem Tisch. Wegen dir, hab ich gehört.']));
    } else if (k === 'tee') await g.sag('marzipa', 'Der Kessel steht auf dem Ofen. Für wen denn?');
    else if (k === 'salz') await g.sag('marzipa', 'Salz? Hab ich. Aber Salz gibt’s nicht umsonst. Salz gibt’s gegen Neuigkeiten.');
  }
}

// ---------- Hinweise ----------

const TIPPS = [
  ['abschluss', (g) => g.hat('wunschbuch') && g.hat('kufe'), ['Wir haben alles! Ab zum Weihnachtsmann.', 'Das Büro ist im Haupthaus, die Tür ganz links im Hof.']],
  ['nest', (g) => g.hat('wunschbuch_leer') && g.hat('laterne_an'), ['Jetzt haben wir Licht.', 'Schick mich ins Nest im Archiv. Mit der Laterne trau ich mich.']],
  ['laterne_an', (g) => g.hat('laterne') && g.flag('esse_heiss'), ['Unsere Laterne braucht eine Flamme.', 'Die Esse in der Schmiede glüht jetzt. Halt die Laterne rein.']],
  ['eis', (g) => g.hat('salz'), ['Mit Salz schmilzt Eis.', 'Der Brunnen im Hof. Salz drauf!']],
  ['klatsch', (g) => g.hat('t_eulennest') && !g.geloest('klatsch'), ['Marzipa tauscht alles gegen Neuigkeiten.', 'Erzähl ihr vom Eulennest. Das Thema ist im Inventar.']],
  ['hammer', (g) => g.hat('gluekshammer') && !g.geloest('kufe'), ['Amboss vermisst seinen Glückshammer.', 'Gib Amboss seinen Hammer.']],
  ['tee', (g) => g.hat('tee_heiss'), ['Schnell, der Tee wird kalt!', 'Bring ihn Amboss in die Schmiede. Durch den Hof, ganz rechts raus.']],
  ['tee_kalt', (g) => g.hat('tee_kalt'), ['Kalter Tee ist Wasser mit schlechter Laune.', 'Am Kessel in der Backstube wieder heiß machen. Und dann ohne Umweg zu Amboss.']],
  ['zeigen', (g) => g.geloest('tee') && !g.geloest('zeigen'), ['Amboss versteht nur, was man ihm zeigt.', (g) => (g.hat('schlittenzeichnung') ? 'Zeig ihm die Schlittenzeichnung aus dem Wunschbuch.' : 'Wie soll die Kufe aussehen? Das steht bestimmt im Wunschbuch. Und das hat Huhu.')]],
  ['blasebalg', (g) => g.geloest('zeigen') && !g.flag('esse_heiss'), ['Der Blasebalg hat Löcher.', 'Wir haben noch was Klebriges von Marzipa. Die Teigreste!']],
  ['eule', (g) => g.hat('lametta'), ['Huhu fliegt eine Runde, wenn die große Uhr schlägt.', 'Stell dich vor die staubige Ecke. Wenn Huhu fliegt, leg das Lametta hin.']],
  ['lametta2', (g) => g.flag('frost_gewarnt') && !g.flag('frost_schatten'), ['Herr Frost schmilzt, wenn wir neben ihm auftauen.', 'Frag ihn, ob er kurz in den Schatten geht.']],
  ['lametta', (g) => g.hat('t_baum') && g.hat('waermflasche') && !g.flag('lametta_genommen'), ['Das Lametta ist festgefroren.', 'Was ist warm und passt in eine Hand? Die Wärmflasche!']],
  ['mittagsschlaf0', (g) => !g.geloest('mittagsschlaf') && !g.flag('wm_flasche_gefragt') && !g.flag('wm_schlaeft'), ['Die Wärmflasche vom Weihnachtsmann ist so schön warm. Sowas Warmes könnten wir bestimmt brauchen.', 'Frag ihn doch, ob er sie dir leiht.']],
  ['mittagsschlaf', (g) => !g.geloest('mittagsschlaf'), ['Der Weihnachtsmann gähnt die ganze Zeit. Nach dem Essen schläft er, hat er gesagt.', 'Wir haben doch was zu essen dabei. Was Krummes.']],
  ['frost', (g) => !g.geloest('frost'), ['Herr Frost im Hof weiß alles.', 'Frag ihn nach dem Wunschbuch. Und dann nach dem, was Huhu so mag.']],
  ['nest0', (g) => g.hat('wunschbuch_leer') && !g.hat('laterne_an'), ['Ich geh da nicht ins Dunkle. Mit richtigem Licht schon.', 'Wo brennt am Nordpol immer ein Feuer? In der Schmiede. Aber die Esse ist kalt, solange der Blasebalg pfeift.']],
  ['tee0', (g) => !g.geloest('tee'), ['Amboss hört nicht zu. Aber er macht Pausen.', 'Seine Teetasse ist leer. Marzipa hat Tee. Schnell, bevor er kalt wird.']],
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
  const zeit = g.zustand.tippZeit || (g.zustand.tippZeit = {});
  let stufe = Math.min(st[id] || 0, texte.length - 1);
  // Die nächste Stufe gibt es erst nach einer Denkpause (Spielzeit). Wer schnell zweimal klickt,
  // hört die erste Stufe noch einmal, nicht gleich die Lösung.
  let vorweg = '';
  if (stufe > 0 && g.zustand.spielzeit - (zeit[id] || 0) < TIPP_PAUSE) {
    stufe -= 1;
    vorweg = 'Lass mich noch kurz nachdenken. ';
  } else {
    st[id] = stufe + 1;
    zeit[id] = g.zustand.spielzeit;
  }
  let text = texte[stufe];
  if (typeof text === 'function') text = text(g);
  text = vorweg + text;
  if (sprecherId === 'wichtler') text = 'Hmm … ' + text;
  await g.sag(sprecherId, text);
}

// ---------- Kombinationen und Standardantworten ----------

const kombinieren = {
  async 'laterne+waermflasche'(g) { await g.sag('wichtler', 'Die Wärmflasche ist warm, aber nicht heiß genug für eine Flamme.'); },
  async 'tee_heiss+waermflasche'(g) { await g.sag('wichtler', 'Tee in die Wärmflasche? Dann riecht der Bauch vom Weihnachtsmann nach Kamille.'); },
  async 'tee_kalt+waermflasche'(g) { await g.sag('wichtler', 'Die Wärmflasche ist zu, und den Tee will ich nicht in Gummi.'); },
  async 'wunschbuch_leer+schlittenzeichnung'(g) { await g.sag('wichtler', 'Die Zeichnung zurück ins Buch? Amboss braucht sie bestimmt noch.'); },
  async 'salz+tee_heiss'(g) { await g.sag('wichtler', 'Salz in den Tee? Dann macht Amboss nie wieder Pause.'); },
};

async function passtNicht(g, item, flaeche) {
  const gg = gegenstaende[item];
  if (item === 'fips') {
    if (!g.fipsDabei()) return g.sag('wichtler', 'Fips ist gerade woanders.');
    return g.sag('fips', ZUFALL(['Da kann ich nicht helfen.', 'Was soll ich da? Das ist nicht klein genug für mich.', 'Ich schau’s mir an … nö.']));
  }
  if (gg && gg.thema && flaeche) return g.sag('wichtler', `Mit ${flaeche.name} kann man nicht reden.`);
  await g.sag('wichtler', ZUFALL(['Das passt nicht zusammen.', 'Nee.', 'Das würde nicht mal Fips versuchen.', 'Ich glaub, das bringt nichts.', 'Hmm. Nein.']));
}

async function mitFigur(g, figurId, item) {
  if (item === 'laterne_an' && figurId === 'fips') return g.sag('fips', 'Mit der Laterne trau ich mich fast überall hin. Sag mir nur, wohin.');
  if (item === 'lebkuchen') return g.sag('wichtler', 'Den heb ich auf. Für jemanden, der krumme mag.');
  if (item === 'waermflasche' && figurId === 'fips') return g.sag('fips', 'Oh, warm! … Darf ich die behalten? Nein? Na gut.');
  if (figurId === 'fips') return g.sag('fips', 'Das brauch ich nicht. Behalt du es.');
  return g.sag('wichtler', 'Damit kann ich mir auch nicht helfen.');
}

// ---------- Takt und Uhr ----------

function takt(g) {
  const z = g.zustand;
  const frei = !g.beschaeftigt && !g.blase && !g.auswahl;
  if (z.timer.tee && g.hat('tee_heiss')) {
    const rest = z.timer.tee - z.spielzeit;
    if (rest < 10 && !z.timer.teeWarnung && frei) {
      z.timer.teeWarnung = true;
      g.aktion(() => g.sag('wichtler', 'Der Tee dampft kaum noch. Schnell!'));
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
    if (g.hat('tee_kalt')) g.aktion(() => g.sag('wichtler', 'Zu spät. Der Tee ist kalt geworden.'));
  }
}

function uhrschlag(g) {
  if (g.blase || g.auswahl) return;
  if (g.zustand.ort === 'archiv' && !g.flag('lametta_ecke')) g.hinweis('Bong … Bong … kling. Huhu breitet die Flügel aus und fliegt eine Runde.', 4);
  else g.hinweis('Die große Uhr schlägt: Bong … Bong … kling.', 3);
}

async function intro(g) {
  g.setze('intro_gesehen');
  g.schau('rechts');
  await g.geh(150, 164);
  await g.sagAlle([
    ['weihnachtsmann', 'Das Wunschbuch, Wichtler. Ohne Buch weiß ich nicht, wer was bekommt.'],
    ['weihnachtsmann', 'Und ohne Kufe fliegt der Schlitten im Kreis. Einmal bin ich im Kreis geflogen. 1873.'],
    ['weihnachtsmann', 'Drei Kinder haben ein Pferd bekommen. Dasselbe Pferd. Dreimal.'],
    ['fips', 'Wie geht das?'],
    ['weihnachtsmann', 'Frag nicht. *gähnt* Das Buch liegt im Archiv, die Kufe muss Amboss schmieden.'],
    ['weihnachtsmann', 'Und mir ist kalt. Gut, dass ich meine Wärmflasche hab. *gähnt nochmal*'],
  ]);
  g.hinweis('Kapitel 2: Wunschbuch und Kufe. Die Tür rechts führt in den Hof. Nicht weiter? Klick auf Fips.', 8);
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
  g.speichern();
  if (g.geloest('abschluss')) {
    if (z.ort !== 'buero') await g.geheZu('buero', 'hof');
    await abschlussSzene(g);
  }
}

export const kapitel2 = {
  nummer: 2,
  titel: 'Wunschbuch und Kufe',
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
  mitFigur,
  tipp,
  takt,
  uhrschlag,
  intro,
  fortsetzen,
};

export { huhuLage, gegenstaende, sprecher, passtNicht };
