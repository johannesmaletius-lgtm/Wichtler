// Kapitel 4: Der Sternenweg. Rätselkette siehe design/kapitel-4.json, Dialoge design/dialoge-kapitel-4.md.
import { W, H, R, P, linie, kreis, ellipse } from '../engine/pixel.js';
import { OPT } from '../engine/spiel.js';
import { zeichneFigur } from '../art/orte.js';
import { ORTE2 } from '../art/orte2.js';
import {
  LAGE4, ORTE4, nebel, brummbartZeichnen, sternbild, inselSymbol, nordpolSymbol, schlittenSymbol, STERNBILDER,
} from '../art/orte4.js';
import { klang } from '../engine/klang.js';
import { ZUFALL } from './kapitel1.js';
import { kapitel2 } from './kapitel2.js';

const L = LAGE4;
const warte = (ms) => new Promise((r) => setTimeout(r, OPT.schnell ? Math.min(ms, 20) : ms));

const KAKAO_SEKUNDEN = 30;
const LINSE_SEKUNDEN = 75;
const RAETSEL_ANZAHL = 13;
const TIPP_PAUSE = 20; // Sekunden Spielzeit zwischen zwei Hinweisstufen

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
  'Halt die Glocke dir zur Linken,',
  'lass die Tanne unter dir versinken,',
  'über die Mütze flieg nie hinaus,',
  'dann führt der Schlitten dich nach Haus.',
];

// ---------- Gegenstände und Themen ----------

const gegenstaende = {
  ...kapitel2.gegenstaende,
  wunschbuch: { name: 'Wunschbuch', symbol: 'wunschbuch', ansehen: (g) => wunschbuchAnsehen(g) },
  gluekshammer: {
    name: 'Glückshammer', symbol: 'gluekshammer',
    ansehen: 'Ambosses Glückshammer. Die Kompassnadel im Griff dreht sich im Kreis. Nur in der Nähe von Eisen zeigt sie stur in eine Richtung. Vorhin auf den Schlitten.',
  },
  laterne_an: { name: 'Brennende Laterne', symbol: 'laterne_an', ansehen: 'Die Laterne mit dem Feuer aus Ambosses Esse. Sie brennt immer noch. Schmiedefeuer ist zäh.' },
  gloeckchen: { name: 'Glöckchen', symbol: 'gloeckchen', ansehen: 'Das Glöckchen von der großen Uhr. Polka hört es durch jeden Sturm.' },
  waermflasche_kalt: { name: 'Wärmflasche (eiskalt)', symbol: 'waermflasche_kalt', ansehen: 'Die Wärmflasche vom Weihnachtsmann. Nach dem Flug ist sie hart wie ein Stein. Innen klappert Eis.' },
  waermflasche: { name: 'Heiße Wärmflasche', symbol: 'waermflasche', ansehen: 'Frisch gefüllt mit heißem Wasser aus Brummbarts Kessel. Das Wärmste auf der ganzen Insel.' },
  kakao_heiss: { name: 'Heißer Kakao', symbol: 'kakao_heiss', ansehen: 'Heißer Kakao. Er dampft. Noch.' },
  kakao_kalt: { name: 'Kalter Kakao', symbol: 'kakao_kalt', ansehen: 'Kalter Kakao. Oben schwimmt eine Eisscholle.' },
  zuegel: { name: 'Zügel', symbol: 'zuegel', ansehen: 'Die Zügel vom Schlitten. Vierhundert Jahre lang hat sie nur der Weihnachtsmann gehalten. Jetzt ich.' },
  hufeisen: { name: 'Hufeisen', symbol: 'hufeisen', ansehen: 'Polkas Hufeisen. Vier Nagellöcher, alle leer.' },
  eiszapfen: { name: 'Eiszapfen', symbol: 'eiszapfen', ansehen: 'Ein Eiszapfen von der Dachrinne. Durchsichtig wie Glas. Aber spitz.' },
  eislinse: { name: 'Eislinse', symbol: 'eislinse', ansehen: 'Eine Linse aus Eis. Rund und klar. Wenn ich durchgucke, ist alles groß. Fips auch.' },
  t_losung: { name: 'Thema: Alter Gruß', symbol: 't_losung', thema: true, ansehen: '„Wer schenkt, wird reich.“ So steht es ganz klein vorne im Wunschbuch. Fips meint, das ist ein alter Gruß.' },
  t_reim: {
    name: 'Thema: Brummbarts Reim', symbol: 't_reim', thema: true,
    ansehen: `Brummbarts Reim: „${REIM.join(' ')}“ Und: Das Sternbild Schlitten steht immer gleich beim Nordpol.`,
  },
  t_sternbilder: {
    name: 'Thema: Sternbilder', symbol: 't_sternbilder', thema: true,
    ansehen: 'Glocke, Tanne, Mütze, Schlitten. Am Himmel steht die Glocke kopfüber. Und der Schlitten ganz oben rechts, gleich beim Nordpol.',
  },
};

async function wunschbuchAnsehen(g) {
  if (!g.hat('t_losung')) {
    await g.sag('wichtler', 'Auf dem Innendeckel steht was, ganz klein: „Wer schenkt, wird reich.“ Das ist ja gar kein Wunsch.');
    if (g.fipsDabei()) await g.sag('fips', 'Das klingt wie ein Gruß. Ein alter.');
    g.gib('t_losung');
    g.loese('losung');
    await g.sag('wichtler', 'Und hinten klebt eine Sternenkarte. Mit einer Scheibe drauf, die man drehen kann.');
  } else await g.sag('wichtler', 'Vorne der alte Gruß, hinten die Sternenkarte.');
  karteOeffnen(g, false);
}

// ---------- Sprecher ----------

function brummbartDraussen(g) { return g.flag('brummbart_draussen'); }

const sprecher = {
  ...kapitel2.sprecher,
  weihnachtsmann: {
    name: 'Weihnachtsmann', farbe: '#ff8a7e',
    pos(g) {
      const o = g.zustand.ort;
      if (o === 'nebel') return [128, 92];
      if (o === 'nordpol') return [252, 88];
      return [82, 88];
    },
  },
  brummbart: { name: 'Brummbart', farbe: '#d8c8ff', pos: (g) => (g.zustand.ort === 'eisinsel' ? [28, 126] : [78, 98]) },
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
  name: 'Schlitten im Nebel',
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
      ansehen: 'Polka, das Leitrentier. Sie fliegt, aber sie sieht nichts. Sie dreht den Kopf hin und her.',
      async benutzen(g) { await g.sag('wichtler', 'Polka! Hierher! … Sie hört mich nicht. Ich bin zu leise. Und zu klein.'); },
      mit: {
        async gloeckchen(g) { await landung(g); },
        async laterne_an(g) { await g.sag('wichtler', 'Der Nebel schluckt das Licht. Ich seh nur meine eigene Nase.'); },
        async fips(g) { await g.sag('fips', 'Rausklettern? Hier oben? Zu Polka? Nein danke.'); },
      },
    },
    {
      id: 'weihnachtsmann', name: 'Weihnachtsmann', rechteck: [114, 96, 32, 36],
      ansehen: 'Der Weihnachtsmann. Er zittert so, dass der ganze Schlitten wackelt. Seine Nase ist blau.',
      async benutzen(g) { await g.sag('weihnachtsmann', ZUFALL(['Halt dich fest, Wichtler. Und frag nicht, wo wir sind. Ich weiß es nicht.', 'Brr. *zittert* Polka fliegt im Kreis. Ich glaub, im Kreis.'])); },
      mit: {
        async gloeckchen(g) { await g.sag('weihnachtsmann', 'Läute nicht mir, Wichtler. Ich bin kein Rentier.'); },
        async waermflasche_kalt(g) { await g.sag('weihnachtsmann', 'Meine Wärmflasche? Die ist ja kälter als ich.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Der Nebel schluckt das Licht. Ich seh nur meine eigene Nase.'); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', 'Nicht jetzt, Wichtler. *zittert*'); },
    },
    {
      id: 'zuegel', name: 'Zügel', rechteck: [56, 112, 50, 16],
      ansehen: 'Die Zügel. Der Weihnachtsmann hält sie mit beiden Händen. Seine Finger sind ganz steif.',
      async benutzen(g) { await g.sag('weihnachtsmann', 'Die Zügel bleiben bei mir. Vierhundert Jahre, Wichtler.'); },
    },
    {
      id: 'sack', name: 'Geschenkesack', rechteck: [192, 112, 28, 22],
      ansehen: 'Der Geschenkesack. Leer. Alle Geschenke sind verteilt. Nur ein Lebkuchenkrümel ist noch drin.',
      async benutzen(g) { await g.sag('wichtler', 'Leer. Bis nächstes Jahr.'); },
    },
    {
      id: 'himmel', name: 'Nebel', rechteck: [0, 0, 320, 92],
      ansehen: 'Nebel. Oben Nebel, unten Nebel, vorne Polka im Nebel.',
      mit: {
        async gloeckchen(g) { await g.sag('wichtler', 'Ins Leere läuten bringt nichts. Polka muss es hören. Ganz nah.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Der Nebel schluckt das Licht. Ich seh nur meine eigene Nase.'); },
      },
    },
  ],
};

async function landung(g) {
  klang.bimmel();
  g.zustand.flags.polka_lauscht_bis = g.zustand.spielzeit + 4;
  await g.sagAlle([
    ['wichtler', '*kling-kling* … Polka spitzt die Ohren!'],
    ['weihnachtsmann', 'Sie dreht den Kopf! Sie folgt dem Glöckchen!'],
    ['wichtler', 'Ich läute einfach weiter. Nach unten. Irgendwohin nach unten.'],
  ]);
  g.loese('landung');
  await g.geheZu('eisinsel', 'landung');
  await g.sagAlle([
    ['weihnachtsmann', 'Land! Eis, aber Land.'],
    ['fips', 'Da drüben ist ein Turm. Mit einer Kuppel obendrauf.'],
    ['wichtler', 'Und Polka hinkt. Ihr fehlt vorne ein Hufeisen.'],
  ]);
  g.hinweis('Die Eisinsel. Rechts steht eine alte Sternwarte. Nicht weiter? Klick auf Fips.', 7);
}

// ---------- Ort: Eisinsel ----------

const eisinsel = {
  name: 'Eisinsel',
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
      id: 'brummbart', name: 'Brummbart', rechteck: () => [L.eisinsel.brummbart[0] - 8, L.eisinsel.brummbart[1] - 42, 16, 42],
      geh: [52, 170], blick: 'links', wenn: brummbartDraussen,
      ansehen: 'Brummbart, draußen im Schnee. Sein Bart weht wie eine Fahne.',
      async benutzen(g) {
        if (g.flag('hufeisen_bei_brummbart')) return g.sag('brummbart', 'Halt das Tier still, Kleiner. Ein Rentier, das zappelt, beschlägt keiner.');
        await g.sag('brummbart', ZUFALL(['Na los, fliegt schon! Ich will sehen, wie ihr abhebt.', 'Glocke links, Tanne unten, Mütze nie. So ging das.']));
      },
      mit: {
        async gloeckchen(g) { await polkaGloeckchen(g); },
        async wunschbuch(g) { await sommerwichtel(g); },
        async t_sternbilder(g) { await g.sag('brummbart', 'Die Glocke kopfüber? Natürlich. Es ist Winter.'); },
        async t_reim(g) { await g.sag('brummbart', 'Den Reim kann hier jeder Eisberg. Glocke links, Tanne unten, Mütze nie.'); },
      },
      async mitSonst(g) { await g.sag('brummbart', 'Was soll ich damit hier draußen? Mir friert der Bart an.'); },
    },
    {
      id: 'polka', name: 'Polka', rechteck: [4, 116, 40, 44], geh: [52, 168], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('beschlagen')
          ? 'Polka, frisch beschlagen. Sie scharrt mit dem neuen Hufeisen im Schnee.'
          : 'Polka. Sie hält ein Bein hoch. Vorne links fehlt ein Hufeisen. Das liegt bestimmt irgendwo im Schnee, wo wir gelandet sind.');
      },
      async benutzen(g) {
        if (brummbartDraussen(g) && g.flag('hufeisen_bei_brummbart')) return g.sag('wichtler', 'Polka zappelt. Sie hat Angst vor dem fremden Wichtel mit dem Hammer.');
        await g.sag('wichtler', g.geloest('beschlagen') ? 'Gutes Mädchen. Gleich geht’s nach Hause.' : 'Gutes Mädchen. Tut’s weh? Sie hinkt.');
      },
      mit: {
        async gloeckchen(g) { await polkaGloeckchen(g); },
        async hufeisen(g) { await g.sag('wichtler', 'Annageln kann ich das nicht. Ich hab keine Nägel. Und Rentierfüße sind größer als meine Hände.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Polka zuckt zurück. Feuer am Geweih mag sie nicht.'); },
        async eiszapfen(g) { await g.sag('wichtler', 'Polka leckt am Eiszapfen. Dann guckt sie beleidigt.'); },
        async gluekshammer(g) { await g.sag('wichtler', 'Mit dem Hammer? Ohne jemanden, der’s kann, nagel ich höchstens meinen Daumen an.'); },
        async kakao_heiss(g) { await g.sag('wichtler', 'Rentiere trinken keinen Kakao. Der ist für den Weihnachtsmann.'); },
        async fips(g) { await g.sag('fips', 'Sie ist so groß. Und so weich. Darf ich auf ihr reiten? … Später.'); },
      },
    },
    {
      id: 'weihnachtsmann', name: 'Weihnachtsmann', rechteck: [62, 94, 34, 38], geh: [88, 168], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('kakao') ? 'Der Weihnachtsmann. Wieder rosig. Er summt.' : 'Der Weihnachtsmann. Blau vor Kälte. Er hält die Zügel, aber seine Hände zittern.');
      },
      async benutzen(g) { await wmGespraech(g); },
      mit: {
        async kakao_heiss(g) { await kakaoBringen(g); },
        async kakao_kalt(g) { await g.sag('weihnachtsmann', '*nippt* Danke, Wichtler. Aber das ist … Eis mit Kakaogeschmack.'); },
        async waermflasche(g) { await g.sag('weihnachtsmann', 'Lieb von dir. Aber die Kälte sitzt innen. Da hilft nur was Heißes zum Trinken.'); },
        async waermflasche_kalt(g) { await g.sag('weihnachtsmann', 'Meine Wärmflasche? Die ist ja kälter als ich.'); },
        async gloeckchen(g) { await g.sag('weihnachtsmann', 'Läute nicht mir, Wichtler. Läute Polka.'); },
        async hufeisen(g) { await g.sag('weihnachtsmann', 'Polkas Hufeisen! Annageln muss es einer, der das kann. Ich kann’s mit diesen Händen nicht.'); },
        async t_losung(g) { await g.sag('weihnachtsmann', '„Wer schenkt, wird reich.“ Das hat mein Großvater immer gesagt. Woher kennst du das?'); },
        async t_reim(g) { await g.sag('weihnachtsmann', 'Halt die Glocke dir zur Linken … Das kenn ich! Das hat man früher in der Werkstatt gesungen.'); },
        async t_sternbilder(g) { await g.sag('weihnachtsmann', 'Die Glocke kopfüber? Ich schau sonst nie nach oben. Ich hab ja den Kompass.'); },
        async laterne_an(g) { await g.sag('weihnachtsmann', 'Danke, Wichtler. Aber eine Laterne wärmt nur die Nase.'); },
        async eislinse(g) { await g.sag('weihnachtsmann', 'Eis? Nein danke. Wirklich nicht.'); },
        async eiszapfen(g) { await g.sag('weihnachtsmann', 'Eis? Nein danke. Wirklich nicht.'); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', 'Was soll ich damit, Wichtler? *zittert*'); },
    },
    {
      id: 'spitze', name: 'Schlittenspitze', rechteck: [44, 100, 18, 34], geh: [60, 168], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('leuchtfeuer') ? 'Vorne am Schlitten brennt die Laterne. Polka schaut immer wieder hin.' : 'Die Spitze vom Schlitten. Mit einem Haken dran. Für ein Licht, glaub ich.');
      },
      mit: {
        async laterne_an(g) {
          if (!g.hat('zuegel')) return g.sag('weihnachtsmann', 'Finger weg von meinem Schlitten, Wichtler. Vorne hängt nur das, was der Lenker hinhängt.');
          g.nimm('laterne_an');
          g.setze('leuchtfeuer');
          g.loese('leuchtfeuer');
          klang.aufheben();
          await g.sagAlle([
            ['wichtler', 'Ein Leuchtfeuer an der Schlittenspitze. Jetzt sieht Polka, wohin.'],
            ['weihnachtsmann', 'Gut gemacht, Lenker.'],
          ]);
        },
      },
    },
    {
      id: 'schlitten', name: 'Schlitten', rechteck: [100, 124, 84, 36], geh: [140, 168],
      ansehen: 'Der Schlitten. Rot, golden, ein bisschen verbeult. Hinten der leere Geschenkesack.',
      async benutzen(g) { await schlittenBenutzen(g); },
      mit: {
        async wunschbuch(g) { await schlittenBenutzen(g); },
        async zuegel(g) { await schlittenBenutzen(g); },
        async laterne_an(g) { await g.sag('wichtler', 'Nicht in den Schlitten. Vorne an die Spitze gehört ein Licht.'); },
      },
    },
    ...[0, 1, 2].map((i) => ({
      id: `haufen${i}`, name: 'Schneehaufen', rechteck: [L.eisinsel.haufen[i][0] - 11, L.eisinsel.haufen[i][1] - 6, 22, 12],
      geh: [L.eisinsel.haufen[i][0] - 6, 166], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', i === 2 && g.geloest('hufeisen') ? 'Hier lag das Hufeisen.' : 'Ein Schneehaufen. Den hat der Schlitten beim Landen zusammengeschoben.');
      },
      async benutzen(g) {
        g.setze(`haufen${i}`);
        await g.sag('wichtler', 'Schnee. Mehr Schnee. Schnee unter dem Schnee.');
      },
      mit: {
        async gluekshammer(g) { await hufeisenSuchen(g, i); },
        async zuckerstange(g) { await g.sag('wichtler', 'Stochern bringt nichts. Ich weiß ja nicht mal, wo.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Licht ist genug da. Ich seh nur Schnee.'); },
        async fips(g) { await g.sag('fips', 'Im Schnee wühlen? Da wird man ja nass. Bis zur Mütze.'); },
      },
    })),
    {
      id: 'rinne', name: 'Eiszapfen', rechteck: [246, 46, 74, 20], geh: [268, 164], blick: 'rechts',
      ansehen: 'An der Dachrinne der Sternwarte hängen Eiszapfen. Klar wie Glas.',
      async benutzen(g) { await g.sag('wichtler', 'Zu hoch. Alles hier ist zu hoch.'); },
      mit: {
        async zuckerstange(g) {
          if (g.hat('eiszapfen')) return g.sag('wichtler', 'Einer reicht. Ich hab ja nur zwei Hände.');
          klang.nein();
          g.gib('eiszapfen');
          g.loese('eiszapfen');
          await g.sag('wichtler', '*Knack.* Hab einen! Die Zuckerstange ist der beste Haken der Welt.');
        },
        async gluekshammer(g) { await g.sag('wichtler', 'Wenn ich da dranhaue, fällt alles runter. In tausend Stücken. Auf mich.'); },
        async fips(g) { await g.sag('fips', 'Da raufklettern? Am Eis? Ich bin ein Wichtel, kein Eichhörnchen.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Abschmelzen? Dann tropft er mir nur auf die Mütze.'); },
      },
    },
    {
      id: 'tuer', name: 'Sternwarte', rechteck: [272, 112, 22, 44], geh: [283, 162], ausgang: 'sternwarte', eingang: 'eisinsel',
    },
    { id: 'kuppel', name: 'Kuppel', rechteck: [248, 22, 70, 22], ansehen: (g) => g.sag('wichtler', g.geloest('kuppel') ? 'Die Kuppel ist offen. Oben schaut das Fernrohr raus.' : 'Eine Kuppel aus Blech. Oben ein Spalt, aber er ist zu.') },
    { id: 'meer', name: 'Meer', rechteck: [0, 100, 240, 12], ansehen: 'Das Eismeer. Schwarz, mit weißen Schollen. Keine Ahnung, welches Meer.' },
    { id: 'himmel', name: 'Himmel', rechteck: [0, 0, 246, 100], ansehen: 'Über der Insel wird der Nebel dünner. Ein paar Sterne schauen durch.' },
  ],
};

async function polkaGloeckchen(g) {
  klang.bimmel();
  g.zustand.flags.polka_lauscht_bis = g.zustand.spielzeit + 4;
  if (brummbartDraussen(g) && g.flag('hufeisen_bei_brummbart') && !g.geloest('beschlagen')) return beschlagen(g);
  await g.sag('wichtler', 'Polka steht ganz still und lauscht.');
  if (g.hat('hufeisen') && !g.geloest('beschlagen') && g.fipsDabei()) await g.sag('fips', 'Wenn sie so still steht, könnte man sie gut beschlagen.');
}

async function hufeisenSuchen(g, i) {
  if (g.geloest('hufeisen')) return g.sag('wichtler', 'Die Nadel dreht sich wieder im Kreis. Hier ist kein Eisen mehr.');
  g.setze(`haufen${i}`);
  if (i < 2) {
    return g.sag('wichtler', 'Die Kompassnadel zittert … und zeigt nach rechts. Weiter zum Turm hin.');
  }
  await g.sag('wichtler', 'Die Kompassnadel zittert und zeigt … nach unten!');
  g.gib('hufeisen');
  g.loese('hufeisen');
  await g.sag('wichtler', 'Norden findet er heute nicht, aber Eisen findet er! Deshalb hat er vorhin auf den Schlitten gezeigt. Hier ist das Hufeisen!');
}

async function beschlagen(g) {
  g.setze('hufeisen_bei_brummbart', false);
  g.loese('beschlagen');
  await g.sag('wichtler', 'Polka steht still und lauscht. Jetzt!');
  await g.sag('brummbart', 'Halt sie so. Und gib mir mal den Hammer da.');
  klang.uhrschlag();
  await g.warte(0.8);
  await g.sagAlle([
    ['brummbart', '*klong, klong* Fertig. Guter Hammer. Den kenn ich.'],
    ['brummbart', 'Den hab ich Amboss geschenkt. Vor zweihundert Jahren. Gib ihn ihm wieder, wenn ihr heimkommt.'],
    ['brummbart', 'So. Mir friert der Bart an. Ich geh wieder rein.'],
  ]);
  g.setze('brummbart_draussen', false);
}

async function wmGespraech(g) {
  if (g.geloest('kakao')) {
    return g.sag('weihnachtsmann', g.geloest('route') ? 'Ho ho ho.' : ZUFALL(['Bring uns nach Hause, Wichtler.', 'Du lenkst. Ich trink noch einen Schluck.']));
  }
  await g.sag('weihnachtsmann', ZUFALL(['*zittert* Brr. Wichtler.', 'Ja? *klappert mit den Zähnen*']));
  for (;;) {
    const opt = [['wie', 'Wie geht es Ihnen?'], ['was', 'Was machen wir jetzt?'], ['zuegel', 'Darf ich die Zügel halten?'], ['tschuess', 'Bis gleich!']];
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'wie') await g.sag('weihnachtsmann', 'Kalt. So kalt war mir seit 1907 nicht. Meine Hände spür ich nicht mehr. Etwas Heißes zu trinken, das wär was.');
    else if (k === 'was') await g.sag('weihnachtsmann', 'Ohne Kompass? Da drüben ist eine Sternwarte. Wer die Sterne kennt, kennt den Weg.');
    else await g.sag('weihnachtsmann', 'Die Zügel? Vierhundert Jahre halt ich die. *zittert* Noch geht’s.');
  }
}

async function kakaoBringen(g) {
  // erst den Zustand ganz ändern, dann reden: Neu laden mitten im Gespräch verliert sonst den Kakao
  g.nimm('kakao_heiss');
  delete g.zustand.timer.kakao;
  g.gib('zuegel', true);
  g.loese('kakao');
  await g.sagAlle([
    ['weihnachtsmann', '*trinkt, schließt die Augen* Ahh.'],
    ['weihnachtsmann', '… Wichtler. Ich kann die Zügel heute Nacht nicht mehr halten. Meine Hände sind zu kalt.'],
    ['weihnachtsmann', '*reicht sie ihm* Bring uns nach Hause.'],
  ]);
  klang.aufheben();
  if (g.fipsDabei()) await g.sag('fips', 'Du lenkst den Schlitten! DU!');
  await g.sag('wichtler', 'Ich … lenke den Schlitten.');
}

async function sommerwichtel(g) {
  g.setze('sommer_tipp');
  await g.sag('brummbart', 'Die Karte? Die hat ein Sommerwichtel gezeichnet. Im Sommer steht der Himmel andersherum.');
}

// ---------- Route: Schlitten und Sternenkarte ----------

async function schlittenBenutzen(g) {
  if (g.geloest('route')) return g.geheZu('flug', 'start');
  if (!g.hat('zuegel')) return g.sag('weihnachtsmann', 'Wohin denn, Wichtler? Ohne Kompass fliegen wir im Kreis. Und mit diesen Händen halt ich die Zügel nicht mehr lange. *zittert*');
  if (!g.geloest('beschlagen')) return g.sag('wichtler', 'Polka hinkt. Mit drei Hufeisen fliegt sie keine Meile.');
  if (!g.flag('leuchtfeuer')) return g.sag('wichtler', 'Da draußen ist es stockdunkel. Polka fliegt nicht ins Dunkle. Wir brauchen vorne ein Licht.');
  if (!g.hat('t_sternbilder')) return g.sag('wichtler', 'Und wohin? Ohne Kompass bleiben nur die Sterne. Die muss ich mir erst ansehen. Durchs Fernrohr.');
  if (!g.hat('t_reim')) return g.sag('wichtler', 'Wie fliegt man nach den Sternen? Brummbart weiß das bestimmt. Ich frag ihn.');
  if (!g.flag('abschied')) {
    g.setze('abschied');
    g.setze('brummbart_draussen');
    await g.sagAlle([
      ['brummbart', 'Ich komm raus. Ich will sehen, wie ihr abhebt.'],
      ['wichtler', 'Die Sternenkarte aus dem Wunschbuch. Von der Eisinsel bis zum Nordpol. Feld für Feld.'],
    ]);
  }
  karteOeffnen(g, true);
}

const KARTE = { x0: 176, y0: 24, zelle: 24 };
const KNOEPFE = {
  drehen: [26, 106, 124, 12, 'Sternenscheibe drehen'],
  zurueck: [26, 120, 124, 12, 'Schritt zurück'],
  fliegen: [26, 134, 124, 12, 'Losfliegen!'],
  zu: [26, 148, 124, 12, 'Zuklappen'],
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
    knoepfe() { return Object.entries(KNOEPFE).filter(([id]) => id !== 'fliegen' || this.flug); },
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
          g2.aktion(() => g2.sag('wichtler', 'Die Scheibe dreht sich! Jetzt steht die Glocke kopfüber. Und die kleine Sonne in der Ecke ist unten.'));
        }
        return;
      }
      if (kn === 'zurueck') { if (this.weg.length > 1) { this.weg.pop(); this.speichereWeg(); } return; }
      if (kn === 'fliegen') { g2.aktion(() => losfliegen(g2, this)); return; }
      const z = this.zelleBei(x, y);
      if (!z) return;
      const i = this.weg.findIndex((c) => gleich(c, z));
      if (i >= 0) { this.weg = this.weg.slice(0, i + 1); this.speichereWeg(); return; }
      const [lx, ly] = this.weg[this.weg.length - 1];
      if ((z[0] === lx + 1 && z[1] === ly) || (z[0] === lx && z[1] === ly - 1)) {
        this.weg.push(z);
        this.speichereWeg();
        klang.piep();
      } else g2.hinweis('Polka fliegt nur Richtung Nordpol: ein Feld nach oben oder nach rechts.', 4);
    },
    hover(g2) {
      const { x, y } = g2.maus;
      const kn = this.knopfBei(x, y);
      const z = this.zelleBei(x, y);
      this.zeiger = !!kn || !!z;
      if (kn || !z) return null;
      if (gleich(z, START)) return 'Eisinsel';
      if (gleich(z, ZIEL)) return 'Nordpol';
      const lage = this.lage();
      const s = Object.keys(lage).find((n) => gleich(lage[n], z));
      return s ? STERNBILDER[s].name : null;
    },
    zeichne(x, g2, t) { zeichneKarte(x, g2, t, this); },
    texte(g2) {
      const tx = [];
      const fl = { ausrichtung: 'left', rand: false, fett: false, farbe: '#3a3550' };
      tx.push({ text: 'Sternenkarte', x: 30, y: 22, groesse: 8, farbe: '#6a1e2a', ausrichtung: 'left', rand: false });
      if (g2.hat('t_reim')) REIM.forEach((z, i) => tx.push({ text: z, x: 30, y: 36 + i * 9, groesse: 5.5, ...fl }));
      else tx.push({ text: 'Von der Eisinsel bis zum Nordpol.', x: 30, y: 36, groesse: 5.5, ...fl });
      tx.push({ text: 'Weg legen: Feld für Feld nach oben', x: 30, y: 80, groesse: 5, ...fl, farbe: '#6a5a4a' });
      tx.push({ text: 'oder rechts klicken.', x: 30, y: 88, groesse: 5, ...fl, farbe: '#6a5a4a' });
      for (const [, [bx, by, bw, bh, name]] of this.knoepfe()) {
        const ueber = g2.maus.x >= bx && g2.maus.x < bx + bw && g2.maus.y >= by && g2.maus.y < by + bh;
        tx.push({ text: name, x: bx + bw / 2, y: by + bh - 3, groesse: 6, farbe: ueber ? '#ffe08a' : '#f4efe6', rand: false });
      }
      return tx;
    },
  };
  g.overlay = ov;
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
  if (!gleich(weg[weg.length - 1], ZIEL)) return g.sag('wichtler', 'Der Weg muss bis zum Nordpol gehen. Ganz nach oben rechts.');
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
    muetze: [['wichtler', 'Polka bleibt mitten in der Luft stehen!'], ['fips', 'Sie scheut. Da wollte sie nicht drüber. Über die Mütze!']],
    glocke_durch: [['fips', 'Mitten durch die Glocke? BONG. Wir sollen sie links liegen lassen, nicht durchfliegen.']],
    glocke_rechts: [['fips', 'Die Glocke war rechts von uns. Im Reim steht links.']],
    glocke_fehlt: [['fips', 'Wo war die Glocke? Wir sind gar nicht an ihr vorbeigeflogen. Sie muss links neben uns sein.']],
    tanne: [['wichtler', 'Die Tanne lag gar nicht unter uns. Wir müssen genau über sie drüber.']],
    sommer: [
      ['wichtler', 'Nebel … Nebel … und unter uns … wieder die Insel?'],
      ['brummbart', 'Der Himmel ist nicht der Sommerhimmel, Kleiner.'],
    ],
  }[meldung];
  for (const [wer, text] of texte) await g.sag(wer === 'fips' && !g.fipsDabei() ? 'wichtler' : wer, text);
  if (meldung === 'sommer') g.setze('sommer_tipp');
  // Zurück auf die Insel heißt: Der Weg muss neu gelegt werden. So ist Raten teurer als Nachdenken.
  ov.weg = [START];
  ov.speichereWeg();
  ov.schlittenBei = null;
  await g.sag('wichtler', 'Zurück zur Insel. Den Weg muss ich neu legen.');
}

async function heimflug(g) {
  g.overlay = null;
  g.loese('route');
  klang.geschafft();
  await g.sagAlle([
    ['brummbart', 'Fliegt! Und grüßt Amboss von mir. Wer schenkt, wird reich!'],
    ['wichtler', '… und wer reich ist, schenkt!'],
  ]);
  g.setze('brummbart_draussen', false);
  await g.geheZu('flug', 'start');
}

// ---------- Ort: Heimflug (kurze Szene) ----------

const flug = {
  name: 'Über den Wolken',
  hintergrund: ORTE4.nebel.hintergrund,
  laufen: [164, 141, 204, 142],
  eingaenge: { start: [186, 141, 'links'] },
  hinten(x, g, t) {
    const auf = Math.min(1, (g.zustand.flags.flug_t || 0));
    nebel(x, t, 10, 120, 1.3 * (1 - auf), 30);
    for (let k = 0; k < 40; k++) {
      if ((k * 37) % 100 / 100 < auf) P(x, k % 3 ? '#fff8d0' : '#aab0d0', (k * 89) % W, (k * 53) % 90);
    }
    if (auf > 0.6) { x.save(); x.globalAlpha = auf - 0.6; for (let i = 0; i < 6; i++) R(x, '#ffe08a', 230 + i * 9, 150 + (i % 2) * 4, 3, 2); x.restore(); }
    const [px, py] = L.nebel.polka;
    const wipp = Math.round(Math.sin(t * 3) * 2);
    x.drawImage(ORTE4.polka('fliegt'), px, py + wipp);
    const [sx, sy] = L.nebel.schlitten;
    x.drawImage(ORTE4.schlitten('warm'), sx, sy);
    ORTE4.laterneBild(x, sx + 5, sy + 22, true);
    ORTE4.schein(x, sx + 10, sy + 28, 40, 26, '#ffd890');
    zuegelLinie(x, [L.nebel.hand[0] + 70, L.nebel.hand[1] + 8], [L.nebel.geschirr[0], L.nebel.geschirr[1] + wipp]);
  },
  vorn(x, g, t) {
    const [sx, sy] = L.nebel.schlitten;
    x.drawImage(ORTE4.schlittenWand(), sx, sy);
    nebel(x, t, 40, 180, 1 - Math.min(1, g.zustand.flags.flug_t || 0), 30);
  },
  async betreten(g) {
    await g.sag('wichtler', 'Glocke links … Tanne unter uns … und die Mütze lassen wir liegen …');
    for (let i = 0; i <= 20; i++) { g.zustand.flags.flug_t = i / 20; await warte(80); }
    await g.sagAlle([
      ['fips', 'Der Nebel reißt auf!'],
      ['weihnachtsmann', 'Da! Lichter! Die Werkstatt!'],
    ]);
    await g.geheZu('nordpol', 'start');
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
  name: 'Sternwarte',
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
    if (fipsZurueck(g)) await g.sag('fips', 'Da bist du ja! Hier, die Laterne. Ich hab gut auf sie aufgepasst. Und sie auf mich.');
    if (!g.flag('sternwarte_gesehen')) {
      g.setze('sternwarte_gesehen');
      await g.sag('fips', 'Da sitzt einer! Ein ganz alter. Er schläft.');
    }
  },
  flaechen: [
    {
      id: 'brummbart', name: 'Brummbart', rechteck: [60, 98, 38, 60], geh: [108, 164], blick: 'links', wenn: (g) => !brummbartDraussen(g),
      async ansehen(g) {
        if (!g.geloest('brummbart')) return g.sag('wichtler', 'Ein uralter Wichtel im Schaukelstuhl. Er schläft. Sein Bart reicht bis zum Boden und ist am Stuhl festgefroren.');
        await g.sag('wichtler', g.flag('ofen_warm') ? 'Brummbart, der Sternwärter. Er schaukelt und wärmt sich die Füße am Ofen.' : 'Brummbart, der Sternwärter. Wach, aber am Stuhl festgefroren.');
      },
      async benutzen(g) { await (g.geloest('brummbart') ? brummbartGespraech(g) : brummbartWecken(g)); },
      mit: {
        async t_losung(g) {
          if (g.geloest('brummbart')) return g.sag('brummbart', 'Ja, ja. Und wer reich ist, schenkt.');
          await losungRichtig(g);
        },
        async gloeckchen(g) {
          klang.bimmel();
          if (!g.geloest('brummbart')) {
            await g.sag('brummbart', '*öffnet ein Auge* Wer läutet? Keiner läutet hier. Seit dreißig Jahren keiner. Geht weg.');
            return g.sag('brummbart', '*schnarcht*');
          }
          await g.sag('brummbart', 'Das Glöckchen von der großen Uhr! Das hab ich gestimmt, damals.');
        },
        async hufeisen(g) {
          if (!g.geloest('brummbart')) return g.sag('brummbart', 'Hmpf … *schnarcht*');
          if (!g.flag('ofen_warm')) return g.sag('brummbart', 'Ein Hufeisen? Ich würd ja. Aber mein Bart ist am Stuhl festgefroren. Erst muss es hier warm werden.');
          g.nimm('hufeisen');
          g.setze('hufeisen_bei_brummbart');
          g.setze('brummbart_draussen');
          await g.sagAlle([
            ['brummbart', 'Polkas Eisen. Gut. Ich komm mit raus.'],
            ['brummbart', 'Aber halt das Tier still. Ein Rentier, das zappelt, beschlägt keiner.'],
          ]);
          await g.sag('wichtler', 'Er ist schon draußen. Schnell wie ein junger Wichtel.');
        },
        async wunschbuch(g) {
          if (!g.geloest('brummbart')) return g.sag('brummbart', 'Hmpf … *schnarcht*');
          await sommerwichtel(g);
        },
        async t_sternbilder(g) {
          if (!g.geloest('brummbart')) return g.sag('brummbart', 'Hmpf …');
          await g.sag('brummbart', 'Die Glocke kopfüber? Natürlich. Es ist Winter. Im Winter steht der Himmel anders als im Sommer.');
        },
        async t_reim(g) { await g.sag('brummbart', 'Den hat mir mein Vater beigebracht. Und dem sein Vater.'); },
        async laterne_an(g) {
          if (!g.geloest('brummbart')) return g.sag('wichtler', 'Ihm unter die Nase halten? Dann brennt der Bart. Lieber nicht.');
          await g.sag('brummbart', g.flag('ofen_warm') ? 'Schön warm hier. Lass die Flamme drin.' : 'Feuer! Nicht an meinen Bart! In den Ofen damit.');
        },
        async kakao_heiss(g) { await g.sag('brummbart', 'Für mich? Nein. Bring ihn dem Weihnachtsmann. Schnell!'); },
        async kakao_kalt(g) { await g.sag('brummbart', 'Kalt? Zurück auf den Ofen damit.'); },
        async gluekshammer(g) {
          if (!g.geloest('brummbart')) return g.sag('brummbart', 'Hmpf …');
          await g.sag('brummbart', 'Ambosses Hammer? Den hab ich ihm geschenkt. Vor zweihundert Jahren. Mit Kompass, damit er heimfindet.');
        },
        async eiszapfen(g) { await g.sag('brummbart', g.geloest('brummbart') ? 'Ein Eiszapfen? Für das Fernrohr? Zu spitz, Kleiner. Aber die Idee ist gut.' : 'Hmpf …'); },
        async eislinse(g) { await g.sag('brummbart', g.geloest('brummbart') ? 'Eine Linse aus Eis! Schnell hoch damit. Eis hält nicht lange in der Nähe von Wichtelatem.' : 'Hmpf …'); },
        async fips(g) { await g.sagAlle([['fips', 'Hallo? Herr … Bart?'], ['brummbart', g.geloest('brummbart') ? 'Brummbart. Und du bist klein.' : '*schnarcht*']]); },
      },
      async mitSonst(g) { await g.sag('brummbart', g.geloest('brummbart') ? 'Was soll ich damit? Ich bin Sternwärter, kein Trödler.' : 'Hmpf … *schnarcht*'); },
    },
    {
      id: 'stuhl', name: 'Schaukelstuhl', rechteck: [56, 104, 44, 50], wenn: brummbartDraussen,
      ansehen: 'Brummbarts Schaukelstuhl. Leer. Er schaukelt noch ein bisschen.',
    },
    {
      id: 'ofen', name: 'Ofen', rechteck: [126, 92, 44, 58], geh: [148, 164],
      async ansehen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'Der Ofen bollert. Es riecht nach Schmiede.' : 'Ein kleiner eiserner Ofen. Eiskalt. Drin liegt Holz, aber kein Feuer.'); },
      async benutzen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'Warm! Endlich warm. Ich könnte hier schlafen. Wie Brummbart.' : 'Kalt. Da liegt Holz drin, aber nichts brennt.'); },
      mit: {
        async laterne_an(g) {
          if (!g.geloest('brummbart')) return g.sag('wichtler', 'Einen fremden Ofen anzünden, während der Besitzer schläft? Das macht man nicht.');
          if (g.flag('ofen_warm')) return g.sag('wichtler', 'Der brennt schon.');
          g.setze('ofen_warm');
          g.loese('ofen');
          klang.surren();
          await g.sagAlle([
            ['wichtler', 'Ein bisschen Schmiedefeuer aus der Laterne … es fängt!'],
            ['brummbart', 'Feuer! Richtiges Schmiedefeuer, das riech ich.'],
            ['brummbart', '*schaukelt* Und mein Bart taut! Ich bin frei!'],
            ['brummbart', 'Mach Kakao, Kleiner. Der Topf hängt dort. Der Weihnachtsmann braucht was Heißes.'],
          ]);
        },
        async kakao_kalt(g) { await kakaoKochen(g); },
        async waermflasche_kalt(g) { await g.sag('wichtler', 'Auf den Ofen legen? Dann schmilzt das Gummi. Lieber heißes Wasser rein.'); },
        async eiszapfen(g) { await g.sag('wichtler', 'Auf dem Ofen wird aus dem Eiszapfen eine Pfütze. Viel zu heiß.'); },
        async eislinse(g) { await g.sag('wichtler', 'Bloß weg vom Ofen mit der Linse!'); },
      },
    },
    {
      id: 'kessel', name: 'Wasserkessel', rechteck: [130, 76, 22, 12], geh: [148, 164],
      async ansehen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'Ein Wasserkessel auf dem Ofen. Das Wasser kocht.' : 'Ein Wasserkessel. Das Wasser darin ist zu Eis gefroren.'); },
      async benutzen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'Heißes Wasser. Wenn ich nur was hätte, wo man es reinfüllen kann.' : 'Eis im Kessel. Erst muss der Ofen brennen.'); },
      mit: {
        async waermflasche_kalt(g) {
          if (!g.flag('ofen_warm')) return g.sag('wichtler', 'Das Wasser im Kessel ist selbst gefroren.');
          g.tausche('waermflasche_kalt', 'waermflasche');
          g.setze('flasche_heiss');
          await g.sag('wichtler', 'Heißes Wasser rein … zuschrauben. Wie neu! Wärmer als alles auf dieser Insel.');
        },
        async waermflasche(g) { await g.sag('wichtler', 'Die ist schon heiß.'); },
        async kakao_kalt(g) { await g.sag('wichtler', 'Kakao in den Wasserkessel? Nein. Zurück in den Topf.'); },
      },
    },
    {
      id: 'topf', name: 'Topf mit Milch', rechteck: [174, 88, 22, 22], geh: [186, 164],
      async ansehen(g) { await g.sag('wichtler', g.flag('ofen_warm') ? 'Ein Topf mit Milch. Daneben eine Dose Kakaopulver. Es duftet.' : 'Ein Topf mit Milch und eine Dose Kakaopulver. Die Milch ist halb gefroren.'); },
      async benutzen(g) { await kakaoKochen(g); },
      mit: {
        async kakao_kalt(g) { await kakaoKochen(g); },
        async kakao_heiss(g) { await g.sag('wichtler', 'Der ist noch heiß. Schnell raus damit!'); },
        async laterne_an(g) { await g.sag('wichtler', 'Mit der Laterne Milch kochen? Bis die warm ist, ist Ostern. Dafür braucht es einen Ofen.'); },
      },
    },
    { id: 'regal', name: 'Regal', rechteck: [204, 36, 50, 64], ansehen: 'Alte Sternkarten, Rollen und ein Messinggerät. Auf einer Karte steht: „Gezeichnet im Juli.“' },
    { id: 'poster', name: 'Himmelsbild', rechteck: [30, 28, 26, 30], ansehen: 'Ein Bild vom Himmel. Ein paar Sterne, mit Strichen verbunden. Darunter steht: „Der Löffel“.' },
    { id: 'fenster', name: 'Fenster', rechteck: [94, 24, 28, 34], ansehen: 'Draußen Nebel. Und der Schlitten. Der Weihnachtsmann zittert so, dass der ganze Schlitten wackelt.' },
    {
      id: 'treppe', name: 'Kuppel', rechteck: [262, 16, 54, 136], geh: [280, 162], ausgang: 'kuppel', eingang: 'sternwarte',
      async darf(g) {
        if (g.geloest('brummbart')) return true;
        await g.sag('wichtler', 'Da oben ist die Kuppel. Aber ich kann doch nicht einfach in fremde Kuppeln steigen, während der Besitzer schläft.');
        return false;
      },
    },
    { id: 'tuer', name: 'Eisinsel', rechteck: [0, 48, 24, 100], geh: [14, 162], ausgang: 'eisinsel', eingang: 'sternwarte' },
  ],
};

async function brummbartWecken(g) {
  const n = g.zustand.flags.brummbart_weck || 0;
  g.setze('brummbart_weck', n + 1);
  if (n === 0) {
    await g.sag('brummbart', 'Hmpf … *schnarcht*');
    return g.sag('wichtler', 'Er wacht nicht richtig auf.');
  }
  g.zustand.flags.brummbart_wach_bis = g.zustand.spielzeit + 60;
  await g.sag('brummbart', '*öffnet ein Auge* Wer einen Wichtel weckt, muss wissen, wie man ihn grüßt.');
  const opt = [['abend', '„Guten Abend.“'], ['weihnacht', '„Frohe Weihnachten!“']];
  if (g.hat('t_losung')) opt.push(['losung', '„Wer schenkt, wird reich.“']);
  opt.push(['nichts', '(Lieber nichts sagen.)']);
  const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
  g.zustand.flags.brummbart_wach_bis = 0;
  if (k === 'losung') return losungRichtig(g);
  if (k === 'abend') await g.sag('brummbart', 'Abend ist schon vorbei. *schnarcht*');
  else if (k === 'weihnacht') await g.sag('brummbart', 'Weihnachten. Hab ich lang nicht gefeiert. *schnarcht*');
  else await g.sag('brummbart', '*schnarcht*');
  if (!g.hat('t_losung') && !g.flag('gruss_tipp') && g.fipsDabei()) {
    g.setze('gruss_tipp');
    await g.sag('fips', 'Ein alter Gruß … Im Wunschbuch steht doch alles Alte drin. Schau mal rein.');
  }
}

async function losungRichtig(g) {
  g.loese('brummbart');
  klang.geschafft();
  await g.sagAlle([
    ['wichtler', 'Wer schenkt, wird reich.'],
    ['brummbart', '*reißt beide Augen auf* … „und wer reich ist, schenkt.“'],
    ['brummbart', 'So hat man früher gegrüßt in der Werkstatt. Wer seid ihr?'],
    ['wichtler', 'Wichtler. Und das ist Fips. Und draußen im Schlitten sitzt der Weihnachtsmann.'],
    ['brummbart', 'Der Weihnachtsmann? Hier? *sieht zum Fenster* Der arme Kerl ist ja blau vor Kälte.'],
    ['brummbart', 'Und mein Ofen ist aus. Seit Jahren zünde ich ihn nicht mehr an, ich hab kein Feuer mehr.'],
    ['brummbart', 'Und aufstehen kann ich auch nicht. Mein Bart ist am Stuhl festgefroren.'],
  ]);
}

async function brummbartGespraech(g) {
  await g.sag('brummbart', ZUFALL(['Na, Kleiner?', 'Hm? Ich hab nicht geschlafen. Nur nachgedacht.']));
  for (;;) {
    const opt = [['heim', g.hat('t_reim') ? 'Nochmal: Wie finden wir heim?' : 'Wie finden wir nach Hause?']];
    if (!g.flag('ofen_warm')) opt.push(['bart', 'Können Sie nicht aufstehen?']);
    if (g.flag('ofen_warm') && !g.geloest('kakao')) opt.push(['kalt', 'Was hilft gegen Kälte?']);
    if (!g.geloest('beschlagen')) opt.push(['polka', 'Unser Rentier hinkt.']);
    opt.push(['tschuess', 'Bis gleich!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'heim') {
      await g.sagAlle([
        ['brummbart', 'Ohne Kompass? Nur mit den Sternen. Durchs Fernrohr oben in der Kuppel.'],
        ['brummbart', 'Aber die Linse ist zersprungen, und die Kuppel klemmt. Seit dreißig Jahren schau ich nicht mehr nach oben.'],
        ['brummbart', 'Und dann der alte Reim. Hör gut zu.'],
        ['brummbart', `${REIM[0]} ${REIM[1]}`],
        ['brummbart', `${REIM[2]} ${REIM[3]}`],
        ['brummbart', 'Und merk dir: Das Sternbild Schlitten steht immer gleich beim Nordpol. Darum heißt es so.'],
      ]);
      if (!g.hat('t_reim')) g.gib('t_reim');
    } else if (k === 'bart') {
      await g.sag('brummbart', 'Mein Bart ist am Stuhl festgefroren. Wird’s hier warm, bin ich frei. Aber ich hab kein Feuer mehr.');
    } else if (k === 'kalt') {
      await g.sag('brummbart', 'Kakao. Der Topf hängt neben dem Ofen. Heiß muss er sein, wenn er ankommt. Draußen sind minus vierzig Grad.');
    } else if (k === 'polka') {
      await g.sag('brummbart', 'Ein Hufeisen fehlt? Das liegt im Schnee, wo ihr gelandet seid. Bring’s her, ich nagel es an. Ich hab früher alle Rentiere beschlagen.');
    }
  }
}

async function kakaoKochen(g) {
  if (!g.flag('ofen_warm')) return g.sag('wichtler', 'Die Milch ist halb gefroren. Ohne Feuer wird das nichts.');
  if (g.geloest('kakao')) return g.sag('wichtler', 'Der Weihnachtsmann hatte schon Kakao. Mehr passt nicht in seinen Bauch.');
  if (g.hat('kakao_heiss')) return g.sag('wichtler', 'Ich hab schon heißen Kakao. Schnell raus damit!');
  if (g.hat('kakao_kalt')) g.tausche('kakao_kalt', 'kakao_heiss'); else g.gib('kakao_heiss');
  g.zustand.timer.kakao = g.zustand.spielzeit + KAKAO_SEKUNDEN;
  g.zustand.timer.kakaoWarnung = false;
  if (!g.flag('kakao_erklaert')) {
    g.setze('kakao_erklaert');
    await g.sag('wichtler', 'Milch, Kakao, umrühren … Er muss heiß sein, wenn er ankommt. Draußen sind minus vierzig Grad.');
  } else await g.sag('wichtler', 'Nochmal heiß gemacht. Diesmal ohne Umweg.');
}

// ---------- Ort: Kuppel ----------

function kuppelK(g) {
  if (!g.geloest('kuppel')) return 0;
  const seit = g.zustand.flags.kuppel_seit;
  if (seit === undefined) return 1;
  return Math.min(1, (g.zustand.spielzeit - seit) / 2.5);
}

const kuppel = {
  name: 'Kuppel',
  hintergrund: ORTE4.kuppel.hintergrund,
  laufen: [20, 148, 300, 174],
  eingaenge: { sternwarte: [288, 164, 'links'], start: [200, 164] },
  ohneFips: (g) => g.flag('fips_unten'),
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
      await g.sag('fips', 'Ein Riesenfernrohr! Und alles ist zu. Wie in einer Nussschale.');
    }
  },
  flaechen: [
    {
      id: 'fernrohr', name: 'Fernrohr', rechteck: [124, 44, 104, 92], geh: [150, 166], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', `Ein riesiges Fernrohr aus Messing. Unten das Okular zum Durchgucken. ${g.flag('linse_drin') ? 'Da steckt meine Eislinse drin.' : 'Die Linse fehlt. Ihre Scherben liegen am Boden.'}`);
      },
      async benutzen(g) { await fernrohrGucken(g); },
      mit: {
        async eislinse(g) {
          if (g.flag('linse_drin')) return g.sag('wichtler', 'Da steckt schon eine drin.');
          g.nimm('eislinse');
          g.setze('linse_drin');
          g.zustand.timer.linse = g.zustand.spielzeit + LINSE_SEKUNDEN;
          klang.aufheben();
          await g.sag('wichtler', 'Passt! Eine Linse aus Eis.');
          await g.sag(g.fipsDabei() ? 'fips' : 'wichtler', 'Schnell gucken! Eis hält nicht lange, wenn wir so nah dran atmen.');
        },
        async eiszapfen(g) { await g.sag('wichtler', 'Ein Eiszapfen ist keine Linse. Er ist zu spitz.'); },
        async kurbel(g) { await g.sag('wichtler', 'Die Kurbel passt nicht ans Fernrohr. Aber irgendwo hier dreht sich bestimmt was.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Ins Fernrohr leuchten? Dann seh ich Laterne statt Sterne.'); },
      },
    },
    {
      id: 'welle', name: 'Welle', rechteck: [14, 80, 30, 30], geh: [42, 164], blick: 'links',
      async ansehen(g) { await g.sag('wichtler', g.geloest('kuppel') ? 'Die Welle mit der Kurbel. Die Kuppel ist offen.' : 'Eine Welle mit Zahnrad. Hier dreht man die Kuppel auf. In der Mitte ist ein kleines viereckiges Loch.'); },
      async benutzen(g) { await g.sag('wichtler', g.geloest('kuppel') ? 'Die bleibt so. Offen ist gut.' : 'Die Welle dreht sich nicht. Die Kurbel fehlt.'); },
      mit: {
        async kurbel(g) {
          g.nimm('kurbel');
          g.loese('kuppel');
          g.zustand.flags.kuppel_seit = g.zustand.spielzeit;
          klang.surren();
          await g.sag('wichtler', 'Passt! Spieluhren und Sternwarten werden offenbar beim selben Schmied gemacht.');
          await g.warte(1.5);
          klang.surren();
          await g.sag('wichtler', '*knirsch* … Die Kuppel geht auf! Sterne!');
        },
        async gluekshammer(g) { await g.sag('wichtler', 'Hämmern hilft nicht. Drehen hilft.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Die Zuckerstange ist zu weich. Da muss was aus Metall rein.'); },
      },
    },
    {
      id: 'spalt', name: 'Kuppelspalt', rechteck: [204, 0, 38, 42],
      async ansehen(g) { await g.sag('wichtler', g.geloest('kuppel') ? 'Der Spalt ist offen. Kalte Luft und Sterne. Der Nebel liegt unter uns.' : 'Der Spalt in der Kuppel. Mit Brettern zu. Damit man Sterne sieht, muss die Kuppel aufgehen.'); },
      async benutzen(g) { await g.sag('wichtler', g.geloest('kuppel') ? 'Viel zu hoch. Aber offen.' : 'Viel zu hoch. Und die Bretter bewegen sich keinen Millimeter.'); },
    },
    { id: 'scherben', name: 'Scherben', rechteck: [144, 148, 28, 12], ansehen: 'Die Scherben der alten Linse. Die kriegt keiner mehr zusammen. Nicht mal Marzipa mit Teig.' },
    { id: 'treppe', name: 'Treppe', rechteck: [284, 70, 36, 90], geh: [296, 164], ausgang: 'sternwarte', eingang: 'kuppel' },
  ],
};

async function fernrohrGucken(g) {
  if (!g.flag('linse_drin')) {
    g.setze('linse_fehlt_gesehen');
    return g.sag('wichtler', 'Durchgucken? Da ist keine Linse drin. Nur ein Loch. Die Scherben liegen am Boden.');
  }
  if (!g.geloest('kuppel')) return g.sag('wichtler', 'Ich seh nur Bretter. Die Kuppel ist zu.');
  if (g.hat('laterne_an')) {
    g.setze('blendet');
    await g.sag('wichtler', 'Die Laterne spiegelt sich in der Eislinse. Ich seh nur Laterne, keinen einzigen Stern.');
    if (g.fipsDabei() && !g.flag('blendet_tipp')) {
      g.setze('blendet_tipp');
      await g.sag('fips', 'Und ohne Laterne ist es hier oben ganz schön dunkel …');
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
    ['wichtler', 'Sterne! Hunderte! Und da … ein Sternbild wie eine Glocke. Aber kopfüber!'],
    ['wichtler', 'Eine Tanne, eine Mütze … und ein Schlitten. Ganz oben rechts.'],
  ]);
  if (neu && g.fipsDabei()) await g.sag('fips', 'Merk dir, wie die Glocke steht!');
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
      tx.push({ text: 'Klick: zurück', x: 160, y: 176, groesse: 5.5, farbe: '#c8bca8', rand: false, fett: false });
      return tx;
    },
  };
}

// ---------- Ort: Nordpol (Schluss) ----------

const nordpol = {
  name: 'Hof am Nordpol',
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
  vorn(x, g, t) {
    for (let i = 0; i < 24; i++) {
      const fx = ((i * 41 + t * 6) % W), fy = ((i * 23 + t * 9) % H);
      P(x, '#ffffff', fx, fy);
    }
  },
  async betreten(g) {
    await g.sagAlle([
      ['knorz', 'Wichtler. Du hast den Schlitten gelenkt. Ohne Genehmigung.'],
      ['wichtler', 'Ich …'],
      ['knorz', '*stempelt ihm auf die Mütze* Genehmigt. Nachträglich.'],
      ['knorz', '*leiser* Und die Maus kannst du behalten.'],
      ['marzipa', 'Ich hab Sternkekse gebacken! Mit Zimt!'],
      ['amboss', 'MEIN GLÜCKSHAMMER! Und die Kufe hält!'],
      ['wichtler', 'Den sollen wir dir wiedergeben. Von Brummbart. Er sagt: Wer schenkt, wird reich.'],
      ['amboss', '*wird ganz still* … Brummbart lebt noch? *lacht so laut, dass der Schnee vom Dach fällt*'],
      ['frost', 'Ich hab alles gesehen. Und ich vergess es nicht. Es ist ja Nacht.'],
      ['weihnachtsmann', 'Nächstes Jahr, Wichtler, brauch ich jemanden, der vorne sitzt.'],
      ['fips', 'Und hinten? Wer sitzt hinten?'],
      ['weihnachtsmann', 'Einer, der kichert, wenn’s ruckelt.'],
    ]);
    g.nimm('gluekshammer');
    const min = Math.round(g.zustand.spielzeit / 60);
    const anzahl = Object.keys(g.zustand.geloest).length;
    g.ende({
      titel: 'Frohe Weihnachten!',
      zeilen: [
        `Kapitel 4 gespielt: ${min} Minuten`,
        `Gelöste Rätsel: ${anzahl} von ${RAETSEL_ANZAHL}`,
        '',
        'Wichtler hat den Schlitten nach Hause gelenkt.',
        'Ende. Danke fürs Spielen!',
      ],
    });
  },
  flaechen: [],
};

// ---------- Hinweise ----------

const routeBereit = (g) => g.hat('zuegel') && g.geloest('beschlagen') && g.flag('leuchtfeuer') && g.hat('t_sternbilder') && g.hat('t_reim');

const TIPPS = [
  ['route2', (g) => routeBereit(g) && (g.zustand.flags.route_versuche || 0) > 0, [
    'Die Karte und der Himmel passen nicht zusammen.',
    (g) => (g.flag('karte_gedreht') ? 'Die Scheibe ist gedreht. Jetzt nur noch: Glocke links neben uns, genau über die Tanne, nie über die Mütze.' : 'Brummbart hat was über den Sommer gesagt. Dreh die Sternenscheibe, bis die Glocke so steht wie am Himmel.'),
    'Glocke links neben uns, genau über die Tanne, nie über die Mütze. Und die kleine Sonne gehört nach unten.',
  ]],
  ['route', routeBereit, ['Alles bereit. Ab in den Schlitten!', 'Klick auf den Schlitten. Dann den Weg auf der Sternenkarte legen.']],
  ['kakao_kalt', (g) => g.hat('kakao_kalt'), ['Kalter Kakao ist Eis mit Geschmack.', 'Im Topf auf dem Ofen wieder heiß machen. Und dann ohne Umweg zum Weihnachtsmann.']],
  ['kakao', (g) => g.hat('kakao_heiss'), ['Schnell, bevor er kalt wird!', 'Raus zum Weihnachtsmann am Schlitten. Doppelklick auf die Tür geht schneller.']],
  ['beschlagen', (g) => g.flag('hufeisen_bei_brummbart'), ['Polka zappelt.', 'Wobei steht sie immer still? Beim Glöckchen!']],
  ['hufeisen2', (g) => g.hat('hufeisen'), ['Polka braucht ihr Hufeisen wieder.', (g) => (g.flag('ofen_warm') ? 'Brummbart hat früher Rentiere beschlagen. Gib ihm das Hufeisen.' : 'Brummbart kann beschlagen. Aber erst muss sein Bart auftauen.')]],
  ['fernrohr', (g) => g.flag('linse_drin') && g.geloest('kuppel') && !g.geloest('fernrohr'), [
    'Schnell gucken, bevor es tropft.',
    (g) => (g.flag('blendet') && g.hat('laterne_an') ? 'Die Laterne blendet. Gib sie mir, ich wart unten bei Brummbart.' : 'Durchs Fernrohr schauen! Und merk dir, wie die Glocke steht.'),
  ]],
  ['linse_rein', (g) => g.hat('eislinse') && !g.geloest('fernrohr'), ['Eine Linse aus Eis! Wohin damit?', 'Ins Fernrohr oben in der Kuppel. Und dann schnell sein.']],
  ['eislinse', (g) => g.hat('eiszapfen') && !g.geloest('fernrohr'), [
    'Ein Eiszapfen ist zu spitz für eine Linse.',
    (g) => (g.hat('waermflasche') ? 'Ein bisschen schmelzen. Mit was Warmem. Die heiße Wärmflasche!' : (g.flag('ofen_warm') ? 'Ein bisschen schmelzen. Die Wärmflasche ist kalt, aber am Kessel auf dem Ofen gibt es heißes Wasser.' : 'Ein bisschen schmelzen. Mit was Warmem. Aber hier ist alles kalt, sogar Brummbarts Ofen.')),
  ]],
  ['leuchtfeuer', (g) => g.hat('zuegel') && !g.flag('leuchtfeuer'), ['Polka fliegt nicht ins Dunkle.', 'Häng die Laterne vorne an den Schlitten. Du lenkst jetzt, du darfst das.']],
  ['ofen', (g) => g.geloest('brummbart') && !g.flag('ofen_warm'), ['Brummbart hat kein Feuer mehr.', 'Wir haben eins dabei. Seit der Schmiede.']],
  ['kakao0', (g) => g.flag('ofen_warm') && !g.geloest('kakao'), ['Der Weihnachtsmann friert.', 'Heiß muss es sein, wenn es ankommt. Der Topf hängt neben dem Ofen.']],
  ['hufeisen', (g) => g.geloest('landung') && !g.geloest('hufeisen'), ['Polka hinkt. Das Hufeisen liegt im Schnee.', 'Eisen. Was zittert in der Nähe von Eisen? Der Kompass im Glückshammer!']],
  ['reim', (g) => g.geloest('brummbart') && !g.hat('t_reim'), ['Wie finden wir heim ohne Kompass?', 'Frag Brummbart nach dem Heimweg.']],
  ['kuppel', (g) => g.geloest('brummbart') && !g.geloest('kuppel'), ['Die Kuppel klemmt. Die Welle braucht eine Kurbel.', 'Wir hatten schon mal eine Kurbel. Ganz am Anfang.']],
  ['eiszapfen', (g) => g.geloest('brummbart') && !g.geloest('fernrohr') && !g.hat('eislinse') && !g.flag('linse_drin'), ['Das Fernrohr hat keine Linse. Aber draußen hängt was Durchsichtiges.', 'Die Eiszapfen an der Dachrinne. Zu hoch? Die Zuckerstange hat einen Haken.']],
  ['brummbart', (g) => g.geloest('landung') && !g.geloest('brummbart'), [
    'Er will gegrüßt werden. Auf eine alte Art.',
    (g) => (g.hat('t_losung') ? 'Sag ihm den alten Gruß aus dem Wunschbuch.' : 'Im Wunschbuch, ganz vorne, steht was Altes. Schau es dir an.'),
  ]],
  ['landung', (g) => !g.geloest('landung'), ['Polka sieht nichts. Aber sie hört gut.', 'Was hört sie am liebsten? Das Glöckchen!']],
];

async function tipp(g, wer) {
  const fipsDa = g.fipsDabei();
  if (wer === 'fips' && !fipsDa) return;
  const sprecherId = fipsDa ? 'fips' : 'wichtler';
  const t = TIPPS.find(([, offen]) => offen(g));
  if (!t) return g.sag(sprecherId, 'Ich weiß auch nicht weiter. Schau dich nochmal überall um.');
  const [id, , texte] = t;
  const st = g.zustand.tippStufe;
  const zeit = g.zustand.tippZeit || (g.zustand.tippZeit = {});
  const n = st[id] || 0;
  // Die nächste Stufe gibt es erst nach einer kurzen Denkpause, sonst holt man sich mit zwei
  // schnellen Klicks gleich die Lösung. Davor wird die letzte Stufe wiederholt.
  const zuFrueh = n > 0 && n < texte.length && g.zustand.spielzeit - (zeit[id] || 0) < TIPP_PAUSE;
  const stufe = zuFrueh ? n - 1 : Math.min(n, texte.length - 1);
  if (!zuFrueh) { st[id] = n + 1; zeit[id] = g.zustand.spielzeit; }
  let text = texte[stufe];
  if (typeof text === 'function') text = text(g);
  if (zuFrueh) text = (sprecherId === 'fips' ? 'Denk erst mal kurz drüber nach. ' : 'Erst mal nachdenken. ') + text;
  if (sprecherId === 'wichtler') text = 'Hmm … ' + text;
  await g.sag(sprecherId, text);
}

// ---------- Kombinationen und Standardantworten ----------

const kombinieren = {
  async 'eiszapfen+waermflasche'(g) {
    g.nimm('eiszapfen');
    g.gib('eislinse');
    g.loese('eislinse');
    await g.sag('wichtler', 'Wenn ich ihn ein bisschen schmelze … nicht zu viel … rund. Ganz rund. Eine Linse aus Eis!');
  },
  async 'eiszapfen+waermflasche_kalt'(g) { await g.sag('wichtler', 'Die Wärmflasche ist selbst ein Eisklotz. Da schmilzt nichts.'); },
  async 'eiszapfen+laterne_an'(g) { await g.sag('wichtler', 'Über die Flamme? Dann ist er gleich eine Pfütze. Das muss sanfter gehen.'); },
  async 'eiszapfen+kakao_heiss'(g) { await g.sag('wichtler', 'Eiszapfen in den Kakao? Dann ist der Kakao kalt und der Zapfen weg.'); },
  async 'eiszapfen+gluekshammer'(g) { await g.sag('wichtler', 'Zerhauen? Dann hab ich viele kleine Eiszapfen. Eine Linse wird das nicht.'); },
  async 'wunschbuch+t_sternbilder'(g) {
    g.setze('sommer_tipp');
    await g.sag('wichtler', 'Ich vergleiche Karte und Himmel … Auf der Karte steht die Glocke aufrecht. Am Himmel kopfüber. Und der Schlitten steht auf der Karte unten links.');
  },
  async 'wunschbuch+t_reim'(g) { await g.sag('wichtler', 'Der Reim passt zur Sternenkarte. Glocke, Tanne, Mütze, alle drauf.'); },
  async 'gluekshammer+hufeisen'(g) { await g.sag('wichtler', 'Annageln kann ich nicht. Dafür braucht es einen, der’s kann.'); },
  async 'kakao_heiss+waermflasche_kalt'(g) { await g.sag('wichtler', 'Den Kakao in die Wärmflasche? Dann schmeckt der Weihnachtsmann nach Gummi.'); },
  async 'laterne_an+waermflasche_kalt'(g) { await g.sag('wichtler', 'Bis die Laterne die Flasche aufgetaut hat, ist Ostern. Da muss heißes Wasser rein.'); },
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
  if (item === 'laterne_an' && figurId === 'fips') {
    if (g.zustand.ort === 'kuppel') {
      g.nimm('laterne_an');
      g.setze('fips_unten');
      await g.sag('fips', 'Ich nehm sie mit runter und wart bei Brummbart. Mit Licht. Ruf, wenn du fertig bist.');
      return;
    }
    return g.sag('fips', 'Mit der Laterne trau ich mich fast überall hin. Sag mir nur, wohin.');
  }
  if (item === 'gloeckchen' && figurId === 'fips') { klang.bimmel(); return g.sag('fips', 'Kling! Ich bin wach, ich bin wach!'); }
  if (item === 'waermflasche' && figurId === 'fips') return g.sag('fips', 'Oh, warm! … Darf ich die behalten? Nein? Na gut.');
  if (item === 'kakao_heiss' && figurId === 'fips') return g.sag('fips', 'Riecht gut! Aber der ist für den Weihnachtsmann. Lauf!');
  if (figurId === 'fips') return g.sag('fips', 'Das brauch ich nicht. Behalt du es.');
  if (item === 'gloeckchen') { klang.bimmel(); return g.sag('wichtler', 'Kling. Ich hör mich selbst. Polka sollte das hören.'); }
  return g.sag('wichtler', 'Damit kann ich mir auch nicht helfen.');
}

// ---------- Takt ----------

// Die Zeit läuft nach Spielzeit ab, egal ob gerade jemand redet oder eine Auswahl offen ist.
// Die Sätze dazu reihen sich hinter die laufende Aktion (g.aktion wartet).
function takt(g) {
  const z = g.zustand;
  if (z.timer.kakao && g.hat('kakao_heiss')) {
    const rest = z.timer.kakao - z.spielzeit;
    if (rest < 8 && !z.timer.kakaoWarnung) {
      z.timer.kakaoWarnung = true;
      g.aktion(() => (g.hat('kakao_heiss') ? g.sag('wichtler', 'Der Kakao dampft kaum noch. Schnell!') : null));
    }
    if (rest <= 0) {
      g.tausche('kakao_heiss', 'kakao_kalt');
      delete z.timer.kakao;
      g.aktion(() => g.sag('wichtler', 'Zu spät. Der Kakao ist kalt geworden. Oben schwimmt Eis.'));
    }
  }
  if (z.timer.linse && g.flag('linse_drin')) {
    const rest = z.timer.linse - z.spielzeit;
    if (rest <= 0) {
      g.setze('linse_drin', false);
      delete z.timer.linse;
      if (g.overlay && g.overlay.art === 'himmel') g.overlay = null;
      if (z.ort === 'kuppel') g.aktion(() => g.sag('wichtler', 'Tropf … tropf. Die Eislinse ist geschmolzen.'));
    }
  }
}

async function intro(g) {
  g.setze('intro_gesehen');
  g.schau('links');
  await g.sagAlle([
    ['weihnachtsmann', 'Brr. Der Kompass dreht sich wie ein Kreisel. Das Nordlicht macht alle Kompasse verrückt.'],
    ['wichtler', 'Ambosses auch. Der im Hammergriff zeigt einfach … auf den Schlitten.'],
    ['fips', 'Und die Wärmflasche ist ein Eisklotz.'],
    ['wichtler', 'Wir müssen runter. Irgendwohin.'],
    ['weihnachtsmann', 'Polka sieht nichts. Und ich auch nicht. *zittert*'],
  ]);
  g.hinweis('Kapitel 4: Der Sternenweg. Nicht weiter? Klick auf Fips.', 8);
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
  titel: 'Der Sternenweg',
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
  passtNicht,
  mitFigur,
  tipp,
  takt,
  intro,
  fortsetzen,
};

export { WINTER, SOMMER, START, ZIEL, zelleMitte, KNOEPFE };
