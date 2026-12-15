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
  wunschbuch: { name: 'Wunschbuch', symbol: 'wunschbuch', ansehen: (g) => buchLesen(g) },
  gluekshammer: { name: 'Glückshammer', symbol: 'gluekshammer', ansehen: (g) => hammerAnsehen(g) },
  gloeckchen: { name: 'Polkas Glöckchen', symbol: 'gloeckchen', ansehen: 'Polkas Glöckchen. Es war mal an ihrem Geschirr, dann an Knorz’ Uhr. Jetzt ist es wieder unterwegs.' },
  moos: { name: 'Nordmoos', symbol: 'moos', ansehen: 'Moos von der Nordseite. Es riecht nach Schnee und ein bisschen nach Keller.' },
  lockglocke: { name: 'Glöckchen mit Moos', symbol: 'lockglocke', ansehen: 'Polkas Glöckchen, mit Nordmoos umwickelt. Es klingt ein bisschen dumpfer. Und es duftet nach Norden.' },
  geschenk_puppe: { name: 'Geschenk für Nora', symbol: 'geschenk_puppe', ansehen: (g) => puppeAnsehen(g) },
  sternenprojektor: { name: 'Sternenprojektor', symbol: 'sternenprojektor', ansehen: 'Ein Sternenprojektor. Wenn man ihn anknipst, macht er Sterne an die Decke. Ein Kasten mit echten Sternen drin. Fast.' },
  geschenk_richtig: { name: 'Neues Geschenk für Nora', symbol: 'geschenk_richtig', ansehen: 'Der Sternenprojektor im alten Papier. Ein bisschen knittrig. Aber es ist ein Geschenk, keine Lieferung.' },
  t_wunsch: { name: 'Thema: Noras Wunschzettel', symbol: 't_wunsch', thema: true, ansehen: '„Ich wünsche mir keine Puppe mehr. Ich wünsche mir einen Kasten mit echten Sternen drin.“ Nora.' },
};

async function hammerAnsehen(g) {
  g.setze('kompass_bekannt');
  if (g.zustand.ort === 'felsen') return kompass(g);
  await g.sag('wichtler', 'Ambosses Glückshammer. Im Griff steckt ein kleiner Kompass. Amboss wollte immer wissen, wo Norden ist, auch beim Hämmern.');
  if (!g.geloest('kompass') && g.fipsDabei()) await g.sag('fips', 'Norden! Polka will doch Moos von der Nordseite. Bei den Felsen gibt es Moos.');
}

async function puppeAnsehen(g) {
  if (g.hat('t_wunsch')) return g.sag('wichtler', '„Für Nora. Eine Puppe.“ Aber Nora wünscht sich keine Puppe mehr! Das ist nach dem alten Wunschbuch gepackt.');
  await g.sag('wichtler', '„Für Nora. Eine Puppe.“ Hübsch verpackt. Rotes Papier, goldenes Band.');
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
    name: 'Weihnachtsmann', farbe: '#ff8a7e',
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
  hund: { name: 'Hund', farbe: '#e8b070', pos: () => [L.wohnzimmer.hund[0] + 10, 134] },
  kind: { name: 'Nora', farbe: '#b8d4ff', pos: () => (kind ? [kind[0], kind[1] - 50] : [188, 22]) },
  erzaehler: { name: '', farbe: '#e8dcc0', pos: () => [160, 22] },
};

// ---------- Stall ----------

const stall = {
  name: 'Vor dem Stall',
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
      ansehen: 'Polka, das Leitrentier. Sie steht ganz hinten im dunklen Stall und guckt die Wand an, als hätte die Wand etwas gesagt.',
      async benutzen(g) {
        await g.sag('erzaehler', 'Polka dreht sich zur Wand.');
        await g.sag('wichtler', 'Sie will nicht reden. Sie will gelockt werden.');
      },
      mit: {
        async moos(g) {
          await g.sag('erzaehler', 'Polka schnuppert, kommt einen Schritt näher … und bleibt stehen.');
          await g.sag('wichtler', 'Sie will das Moos. Aber raus traut sie sich nicht. Sie braucht etwas, dem sie folgen kann.');
        },
        async gloeckchen(g) { await polkaGlocke(g); },
        async lockglocke(g) { await polkaRaus(g); },
        async laterne_an(g) { await g.sag('wichtler', 'Polka blinzelt ins Licht. Ein bisschen weniger Angst. Aber raus kommt sie deshalb noch lange nicht.'); },
        async fips(g) {
          await g.sag('fips', 'Hallo, Polka. Ich bin Fips. Ich hab auch Angst im Dunkeln. Draußen ist es heller. Ein bisschen.');
          await g.sag('polka', '*schnaub*');
        },
        async gluekshammer(g) { await g.sag('wichtler', 'Polka scheut vor lauten Knallen. Den Hammer lass ich lieber stecken.'); },
      },
      async mitSonst(g) { await g.sag('polka', '*schnaub*'); },
    },
    {
      id: 'fenster', name: 'Heubodenfenster', rechteck: [228, 42, 22, 22], geh: [244, 158], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('stall_rein')
          ? 'Das Heubodenfenster. Da ist Fips durchgeklettert. Mit Laterne. Ich bin stolz auf ihn.'
          : 'Oben im Giebel ist ein kleines Fenster zum Heuboden. Offen. Für mich zu hoch, für jemand Kleinen gerade richtig.');
      },
      async benutzen(g) { await g.sag('wichtler', 'Zu hoch für mich. Und hinten im Heu ist es stockdunkel.'); },
      mit: {
        async fips(g) {
          if (g.geloest('stall_rein')) return g.sag('fips', 'Da war ich schon. Einmal reicht.');
          g.setze('fips_fenster');
          await g.sagAlle([
            ['fips', 'Ich soll da rein? In den dunklen Stall? Über den Heuboden? Allein?'],
            ['fips', 'Ohne Licht ist das kein Stall. Ohne Licht ist das ein Maul.'],
          ]);
        },
        async laterne_an(g) { await stallRein(g, 'fenster'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Damit komm ich an den Riegel nicht ran. Der ist innen, unten an der Tür.'); },
      },
    },
    {
      id: 'tuer', name: 'Stalltür', rechteck: [216, 74, 46, 52], geh: [238, 162], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('stall_rein')
          ? 'Die Stalltür ist offen. Drinnen ist es dunkel, und Polka rührt sich nicht.'
          : 'Die Stalltür. Sie klemmt seit dem Frost, sagt der Weihnachtsmann. Und von innen ist ein Riegel vor.');
      },
      async benutzen(g) {
        if (g.geloest('stall_rein')) return g.sag('wichtler', 'Offen. Jetzt muss nur noch Polka rauskommen.');
        await g.sag('wichtler', '*rüttel* Zu. Von innen ist ein Riegel vor. Wer hat den denn vorgeschoben?');
        if (g.fipsDabei() && !g.flag('riegel_frage')) {
          g.setze('riegel_frage');
          await g.sag('weihnachtsmann', 'Ich. Damit Polka nicht wegläuft. Und dann bin ich durchs Heubodenfenster raus. Damals war ich noch schmaler.');
        }
      },
      mit: {
        async waermflasche(g) { await g.sag('wichtler', 'Das Eis ist nicht das Problem. Von innen ist ein Riegel vor.'); },
        async gluekshammer(g) { await g.sag('wichtler', 'Mit Gewalt? Dann erschreckt sich Polka zu Tode. Sie scheut vor lauten Knallen.'); },
        async fips(g) { await g.sag('fips', 'Durch den Türspalt? Da pass nicht mal ich durch. Und ich pass überall durch.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Der Spalt ist zu schmal. Der Riegel ist zu weit weg.'); },
        async lockglocke(g) { await g.sag('wichtler', 'Erst muss die Tür auf. Polka kann nicht durch Holz.'); },
        async gloeckchen(g) {
          klang.kling();
          await g.sag('erzaehler', 'Drinnen raschelt es. Dann ist es still.');
          await g.sag('wichtler', 'Sie hört es. Aber durch eine verriegelte Tür kommt sie nicht.');
        },
        async laterne_an(g) { await stallRein(g, 'tuer'); },
      },
    },
    {
      id: 'stalllaterne', name: 'Stalllaterne', rechteck: [262, 78, 12, 18],
      ansehen: 'Die Stalllaterne. Ausgegangen. Deshalb ist es drinnen so dunkel. Und deshalb will Polka nicht raus.',
      mit: { async laterne_an(g) { await g.sag('wichtler', 'Die hängt draußen. Polka ist drinnen. Das Licht muss rein.'); } },
    },
    {
      id: 'weihnachtsmann', name: 'Weihnachtsmann', rechteck: [38, 112, 28, 48], geh: [84, 166], blick: 'links',
      ansehen: 'Der Weihnachtsmann. Er ist nicht mehr erkältet. Aber er ist sehr besorgt. Und er hat sich den Mantel falsch zugeknöpft.',
      async benutzen(g) { await wmStall(g); },
      mit: {
        async gloeckchen(g) { await g.sag('weihnachtsmann', 'Polkas Glöckchen! Wie hast du das Knorz abgeluchst? Nein, sag’s nicht. Ich will es nicht wissen.'); },
        async moos(g) { await g.sag('weihnachtsmann', '*riecht* Nordmoos. Das Beste. Polka wird verrückt danach.'); },
        async lockglocke(g) { await g.sag('weihnachtsmann', 'Glöckchen und Moos zusammen! Damit kriegst du jedes Rentier aus jedem Stall.'); },
        async wunschbuch(g) { await g.sag('weihnachtsmann', 'Behalt du es. Bei dir ist es sicherer als bei mir. Ich vergesse sogar, wo ich meine Brille hab.'); },
        async gluekshammer(g) { await g.sag('weihnachtsmann', 'Ambosses Glückshammer. Er hat ihn dir mitgegeben? Dann hält er viel von dir.'); },
        async waermflasche(g) { await g.sag('weihnachtsmann', 'Behalt sie. Heute Nacht wirst du sie brauchen.'); },
        async fips(g) { await g.sagAlle([['fips', 'Weihnachtsmann, beißen Rentiere?'], ['weihnachtsmann', 'Nur Moos. Und manchmal meinen Bart.']]); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', 'Hilft das gegen ein sturer Rentier? Nein? Dann behalt es.'); },
    },
    {
      id: 'schlitten', name: 'Schlitten', rechteck: [72, 124, 84, 38], geh: [116, 168],
      ansehen: 'Der Schlitten. Mit der neuen Kufe von Amboss. Sie glänzt so sehr, dass der Schnee daneben grau aussieht.',
      async benutzen(g) { await g.sag('wichtler', 'Ohne Polka fliegt der nirgendwohin. Nicht mal im Kreis.'); },
    },
    { id: 'tuerWerkstatt', name: 'Werkstatt', rechteck: [8, 64, 30, 62], geh: [24, 156], ausgang: 'werkstatt', eingang: 'stall' },
    { id: 'weg', name: 'Felsen', rechteck: [296, 88, 24, 72], geh: [306, 160], ausgang: 'felsen', eingang: 'stall' },
  ],
};

async function wmStall(g) {
  await g.sag('weihnachtsmann', ZUFALL(['Polka! Pooolka! … Nichts.', 'Wichtler! Gut, dass du da bist.']));
  for (;;) {
    const opt = [['mag', 'Was mag Polka?']];
    opt.push(['raus', 'Warum kommt sie nicht raus?']);
    opt.push(['norden', 'Wo ist hier Norden?']);
    opt.push(['tschuess', 'Ich kümmer mich drum.']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'mag') {
      await g.sagAlle([
        ['weihnachtsmann', 'Moos. Aber nur von der Nordseite. Und Glöckchen. Sie folgt jedem Glöckchen.'],
        ['weihnachtsmann', 'Früher hatte sie eins am Geschirr, aber Knorz hat es für die Werkstattuhr beschlagnahmt. Ordnung.'],
      ]);
    } else if (k === 'raus') {
      await g.sag('weihnachtsmann', 'Der Stall ist dunkel, die Laternen sind ausgegangen, und die Tür klemmt seit dem Frost. Durchs Heubodenfenster pass ich nicht mehr. Seit ein paar hundert Lebkuchen.');
    } else if (k === 'norden') {
      g.setze('kompass_bekannt');
      await g.sag('weihnachtsmann', 'Am Nordpol? Fast überall ist Süden, Wichtler. Fast. Amboss weiß so was. Der hat sogar im Hammer einen Kompass.');
    }
  }
}

async function stallRein(g, ueber) {
  if (g.geloest('stall_rein')) return g.sag('wichtler', 'Die Tür ist schon offen.');
  if (g.zustand.ort !== 'stall') return g.sag('fips', 'Mit der Laterne trau ich mich fast überall hin. Sag mir nur, wohin.');
  // Erst die Einsicht: Durchs Fenster kommt nur Fips, und Fips hat Angst im Dunkeln.
  if (!g.flag('fips_fenster')) {
    if (ueber === 'tuer') return g.sag('wichtler', 'Licht hilft nicht gegen einen Riegel. Der ist innen. Da müsste jemand rein, der überall durchpasst.');
    if (ueber === 'fenster') return g.sag('wichtler', 'Hinleuchten kann ich da oben. Hinklettern nicht. Für jemand Kleinen wär das Fenster gerade richtig.');
    return g.sag('fips', 'Mit der Laterne trau ich mich fast überall hin. Sag mir nur, wohin.');
  }
  await g.sagAlle([
    ['fips', 'Ich soll da rein? In den dunklen Stall? Über den Heuboden? Allein?'],
    ['wichtler', 'Mit Laterne.'],
    ['fips', '*nimmt die Laterne, atmet tief* Mit Laterne ist es nur ein Stall. Ohne ist es ein Maul.'],
  ]);
  const start = [g.fips.x, g.fips.y];
  kletter = { x: start[0], y: start[1] };
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, start, [244, 128], 900);
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, [244, 128], [239, 62], 1100);
  kletter.weg = true;
  await g.warte(0.6);
  klang.aufheben();
  g.loese('stall_rein');
  await g.sag('erzaehler', 'Klack.');
  kletter.weg = false;
  await gleite(([x, y]) => { kletter.x = x; kletter.y = y; }, [240, 128], [g.wichtler.x - 16, g.wichtler.y + 2], 900);
  kletter = null;
  await g.sagAlle([
    ['fips', 'Der Riegel ist auf! Und da drin steht sie. Riesig. Mit Geweih. Sie hat mich angeschaut.'],
    ['weihnachtsmann', 'Polka! Die Tür ist offen, Mädchen! … Nichts. Sie will gelockt werden.'],
  ]);
}

async function polkaGlocke(g) {
  klang.kling();
  polkaKopfBis = g.zustand.spielzeit + 4;
  await g.sag('erzaehler', 'Polka hebt den Kopf, sieht sich um … und bleibt im Stall.');
  await g.sag('wichtler', 'Sie hört es. Aber mit leerem Bauch läuft sie keinem Glöckchen hinterher.');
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
  await g.sag('erzaehler', 'Kling … Polka hebt den Kopf, schnuppert, und trabt hinaus. Sie frisst im Gehen.');
  await gleite((p) => { polkaGang = p; }, [ax, ay], [bx, by], 1800);
  polkaGang = null;
  await g.sagAlle([
    ['weihnachtsmann', '*nimmt die Zügel* Polka, Mädchen. Da bist du ja.'],
    ['weihnachtsmann', 'Wichtler. Steig ein. Du kommst mit.'],
    ['wichtler', 'Ich?'],
    ['weihnachtsmann', 'Wer ein Rentier aus dem Stall bekommt, bekommt auch Geschenke in einen Kamin.'],
    ['fips', 'Fliegen? Im Dunkeln? … Mit Laterne.'],
  ]);
  await g.geheZu('flug', 'start');
}

// Nach dem Neuladen: Polka ist schon draußen, aber der Schlitten noch am Boden.
async function abflug(g) {
  await g.sag('weihnachtsmann', 'Wichtler! Steig ein, wir fliegen.');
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
  name: 'Werkstatt',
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
      id: 'gloeckchen', name: 'Glöckchen am Pendel', rechteck: [144, 74, 32, 26], geh: [160, 150], blick: 'rechts',
      wenn: (g) => !g.geloest('glocke'),
      ansehen: 'Polkas Glöckchen. Es hängt unten am Pendel und macht bei jedem Schwung ganz leise „kling“.',
      async benutzen(g) { await glockeNehmen(g); },
      mit: {
        async zuckerstange(g) { await glockeNehmen(g); },
        async fips(g) { await g.sag('fips', 'Da hin? Zum Pendel? Das schwingt wie ein Riesenarm. Nein danke.'); },
      },
    },
    {
      id: 'uhr', name: 'Große Werkstattuhr', rechteck: [142, 4, 36, 106], geh: [160, 150],
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('glocke')
          ? 'Die große Werkstattuhr. Jetzt ohne Glöckchen. Sie macht nur noch „Bong“.'
          : 'Die große Werkstattuhr. Das Pendel schwingt hin und her, und unten dran hängt Polkas Glöckchen.');
        if (!g.geloest('glocke')) {
          if (g.uhrPhase() > 0.7) await g.sag('wichtler', 'Der Zeiger ist schon fast oben. Gleich schlägt sie wieder.');
          else await g.sag('wichtler', 'Beim Uhrschlag bleibt das Pendel kurz stehen, als müsste es nachdenken.');
        }
      },
      async benutzen(g) { await glockeNehmen(g); },
    },
    {
      id: 'knorz', name: 'Oberwichtel Knorz', rechteck: [102, 112, 20, 38], geh: [140, 154], blick: 'links',
      async ansehen(g) {
        await g.sag('wichtler', wacheAktiv(g)
          ? 'Knorz zählt nicht. Knorz guckt. Mich. Ganz genau.'
          : 'Knorz. Er steht neben der Uhr und zählt die Schläge. Heute Abend ist Feierabend, aber Knorz hat nie Feierabend.');
      },
      async benutzen(g) { await knorzGespraech(g); },
      mit: {
        async gloeckchen(g) { await g.sag('wichtler', 'Das zeig ich ihm lieber nicht.'); },
        async t_maus(g) { await g.sag('knorz', 'Darüber sprechen wir nicht. Nie wieder.'); },
        async fips(g) { await g.sagAlle([['fips', 'Guten Abend, Herr Oberwichtel!'], ['knorz', 'Guten Abend. Füße abtreten. Beide.']]); },
        async wunschbuch(g) { await g.sag('knorz', 'Das Wunschbuch! Ordnungsgemäß zurückgebracht? Ich sehe Eulenfedern. Das ist nicht ordnungsgemäß.'); },
      },
      async mitSonst(g) { await g.sag('knorz', 'Ohne Formular nehme ich nichts an. Und mit Formular erst morgen.'); },
    },
    { id: 'werkbank', name: 'Werkbank', rechteck: [16, 90, 84, 32], ansehen: 'Die Werkbank. Aufgeräumt. Hobel und Feile sind schon nach Hause. Heute ist Heiligabend.' },
    { id: 'regal', name: 'Spielzeugregal', rechteck: [190, 18, 84, 62], ansehen: 'Das Regal ist leer. Alles Spielzeug ist im Sack. Fast alles. Ein Ball ohne Luft ist noch da.' },
    { id: 'falltuer', name: 'Falltür', rechteck: [204, 146, 44, 18], ansehen: 'Die Falltür zum Lagerkeller. Da war ich heute früh. Kommt mir vor wie letztes Jahr.' },
    {
      id: 'tuerRechts', name: 'Backstube', rechteck: [292, 40, 28, 74], geh: [300, 158],
      ansehen: 'Die Tür zur Backstube. Es riecht noch nach Zimt.',
      async benutzen(g) { await g.sag('wichtler', 'Zu. Marzipa hat Feierabend. Heiligabend backt sie nur für sich, sagt sie. Und für Knorz. Aber das sagt sie nicht.'); },
    },
    { id: 'tuerLinks', name: 'Stall', rechteck: [0, 40, 26, 74], geh: [14, 158], ausgang: 'stall', eingang: 'werkstatt' },
  ],
};

async function glockeNehmen(g) {
  if (g.geloest('glocke')) return g.sag('wichtler', 'Das Glöckchen hab ich schon.');
  const z = g.zustand;
  // Nach einem Fehlgriff passt Knorz auf. Wer trotzdem wieder hingreift, wird wieder gesehen.
  // So hilft Dauerklicken nicht: Man muss warten, bis er wegschaut, und dann den Schlag abpassen.
  if (wacheAktiv(g)) {
    z.timer.wache = z.spielzeit + WACHE();
    klang.nein();
    await g.sag('knorz', ZUFALL(['Ich seh dich, Wichtler.', 'Finger. Weg. Von. Der. Uhr.', 'Ich zähle. Auch deine Finger.']));
    if (!g.flag('wache_erklaert')) {
      g.setze('wache_erklaert');
      await g.sag('wichtler', 'Solange er herguckt, wird das nichts. Ich warte, bis er wieder zur Uhr schaut.');
    }
    return;
  }
  if (!pendelStandBeimKlick(g)) {
    klang.nein();
    g.setze('pendel_versucht');
    z.timer.wache = z.spielzeit + WACHE();
    await g.sag('wichtler', '*zieht die Hand zurück* Das Pendel hätte mir fast die Mütze abgeschlagen.');
    if (!g.flag('knorz_glocke')) {
      g.setze('knorz_glocke');
      await g.sag('knorz', 'Finger weg von der Uhr! Das Glöckchen gehört zur Uhr. Die Uhr gehört zur Ordnung. Die Ordnung gehört mir.');
    } else await g.sag('knorz', 'Schon wieder! Ab jetzt hab ich dich im Auge.');
    return;
  }
  await g.sag('erzaehler', 'Für einen Moment steht das Pendel still.');
  klang.kling();
  g.gib('gloeckchen');
  g.loese('glocke');
  await g.sag('wichtler', 'Jetzt! … Kling.');
  if (g.fipsDabei()) await g.sag('fips', '*flüstert* Knorz hat nichts gemerkt. Noch nicht.');
}

async function knorzGespraech(g) {
  await g.sag('knorz', ZUFALL(['Wichtler. Um diese Zeit?', 'Was gibt’s? Ich zähle.']));
  for (;;) {
    const opt = [];
    if (!g.geloest('glocke')) opt.push(['glocke', 'Darf ich das Glöckchen haben? Für Polka.']);
    opt.push(['zaehlen', 'Was zählen Sie denn?']);
    opt.push(['polka', 'Polka will nicht aus dem Stall.']);
    opt.push(['tschuess', 'Schönen Feierabend!']);
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'glocke') await g.sag('knorz', 'Das Glöckchen gehört zur Uhr. Die Uhr gehört zur Ordnung. Die Ordnung gehört mir.');
    else if (k === 'zaehlen') await g.sag('knorz', 'Die Schläge. Jede Viertelstunde: Bong, Bong, kling. Wenn einer fehlt, merke ich das. Ich merke alles.');
    else if (k === 'polka') await g.sag('knorz', 'Rentiere. Keine Ordnung im Geweih. Sag dem Weihnachtsmann, er soll ein Formular ausfüllen.');
  }
}

// ---------- Felsen ----------

const felsen = {
  name: 'Felsen',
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
      id: 'moosNord', name: 'Moos im Schatten', rechteck: [286, 108, 24, 26], geh: [290, 160], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.geloest('kompass')
          ? 'Dickes, dunkles Moos im Schatten. Auf der Nordseite. Der Kompass hat es gezeigt.'
          : 'Dickes, dunkles Moos, ganz hinten im Schatten vom Felsen.');
      },
      async benutzen(g) {
        if (g.geloest('moos')) return g.sag('wichtler', 'Genug Moos für ein Rentier. Für zwei sogar.');
        if (!g.geloest('kompass')) {
          return g.sag('wichtler', 'Moos. Aber ist das Nordmoos? Ohne zu wissen, wo Norden ist, kann ich nur raten. Und Polka merkt das.');
        }
        g.gib('moos');
        g.loese('moos');
        await g.sag('wichtler', 'Norden ist … da. Und da ist auch das dickste Moos. Natürlich.');
      },
      mit: { async gluekshammer(g) { await hammerAufFels(g); } },
    },
    {
      id: 'moosOst', name: 'Moos', rechteck: [100, 100, 22, 22], geh: [108, 158], blick: 'rechts',
      ansehen: 'Moos an der Seite vom großen Felsen.',
      async benutzen(g) {
        if (g.geloest('kompass')) return g.sag('wichtler', 'Ostseite. Fast Norden. Aber fast ist nicht Norden, und Polka merkt das.');
        await g.sag('wichtler', 'Moos. Aber welche Seite ist Norden? Hier sieht jede Seite gleich aus. Weiß, grau, kalt.');
      },
      mit: { async gluekshammer(g) { await hammerAufFels(g); } },
    },
    {
      id: 'moosSued', name: 'Moos', rechteck: [72, 112, 22, 22], geh: [80, 158], blick: 'rechts',
      ansehen: 'Hellgrünes Moos auf der Sonnenseite vom kleinen Felsen.',
      async benutzen(g) {
        if (g.geloest('kompass')) return g.sag('wichtler', 'Südseite. Polka will nur Nordmoos. Sie merkt das.');
        await g.sag('wichtler', 'Schönes Moos. Aber ist das die Nordseite? Ohne Kompass kann ich das nicht sagen.');
      },
      mit: { async gluekshammer(g) { await hammerAufFels(g); } },
    },
    {
      id: 'stern', name: 'Heller Stern', rechteck: [290, 12, 18, 16],
      ansehen: 'Ein heller Stern, der ganz still steht. Alle anderen drehen sich langsam um ihn herum. Ob der einen Namen hat?',
    },
    {
      id: 'nordlicht', name: 'Nordlicht', rechteck: [0, 0, 280, 50],
      ansehen: 'Das Nordlicht. Grün und wehend, wie ein Vorhang am Himmel. Heute Nacht leuchtet es extra hell.',
    },
    { id: 'felsB', name: 'Großer Felsen', rechteck: [104, 66, 104, 34], ansehen: 'Ein großer Felsen mit Schneemütze. Er sieht aus wie Knorz von hinten.', mit: { async gluekshammer(g) { await hammerAufFels(g); } } },
    { id: 'felsA', name: 'Kleiner Felsen', rechteck: [16, 100, 56, 40], ansehen: 'Ein kleiner Felsen. Die Sonne hat ihn heute den ganzen Tag gewärmt. Jetzt ist er kalt wie alle.', mit: { async gluekshammer(g) { await hammerAufFels(g); } } },
    { id: 'felsC', name: 'Felsen', rechteck: [222, 88, 64, 50], ansehen: 'Ein breiter Felsen. Hinten ist sein Schatten ganz blau.', mit: { async gluekshammer(g) { await hammerAufFels(g); } } },
    { id: 'zurueck', name: 'Stall', rechteck: [0, 120, 14, 54], geh: [12, 160], ausgang: 'stall', eingang: 'felsen' },
  ],
};

// Hammer auf Felsen oder Moos: Den Kompass liest nur, wer weiß, dass einer im Griff steckt.
async function hammerAufFels(g) {
  if (g.flag('kompass_bekannt') || g.geloest('kompass')) return kompass(g);
  await g.sag('wichtler', 'Klong. Der Felsen hat nicht mal einen Kratzer. Amboss hat mir den Hammer bestimmt nicht zum Felsenklopfen mitgegeben.');
}

async function kompass(g) {
  if (g.zustand.ort !== 'felsen') return hammerAnsehen(g);
  g.setze('kompass_bekannt');
  if (g.geloest('kompass')) return g.sag('wichtler', 'Die Nadel zeigt immer noch zum Felsen ganz rechts. In den Schatten. Norden bleibt, wo er ist.');
  await g.sag('wichtler', 'Ein Kompass im Griff. Amboss wollte immer wissen, wo Norden ist, auch beim Hämmern.');
  await g.sag('wichtler', 'Die Nadel zittert … dreht sich … und zeigt … da. Zum Felsen ganz rechts. Auf die Schattenseite.');
  g.loese('kompass');
  if (g.fipsDabei()) await g.sag('fips', 'Da wächst auch Moos! Dunkles. Das sieht sehr nach Norden aus.');
}

// ---------- Flug ----------

const FLUG_DAUER = 9;

const flug = {
  name: 'Über dem Nordpol',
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
    await g.sag('erzaehler', 'Abflug! Unter ihnen die Lichter der Werkstatt, über ihnen das Nordlicht. Und vorne klingt Polkas Glöckchen.');
    await g.sag('fips', 'Das ist … hoch. Sehr hoch. Ich mach die Augen zu. Sag mir, wenn wir da sind.');
    await g.sag('weihnachtsmann', 'Erstes Haus, gleich da vorn. Festhalten!');
    while (g.t - flugStart < (SCHNELL() ? 1.5 : FLUG_DAUER)) await warte(50);
    flugStart = null;
    await g.geheZu('dach', 'start');
  },
  flaechen: [],
};

// ---------- Dach ----------

const dach = {
  name: 'Auf dem Dach',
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
      ['weihnachtsmann', '*steckt mit dem Bauch im Kamin* Uff. Der war letztes Jahr breiter.'],
      ['wichtler', 'Oder Sie waren schmaler.'],
      ['weihnachtsmann', 'Der war breiter.'],
    ]);
    g.setze('dach_intro');
    await g.sagAlle([
      ['weihnachtsmann', '*zieht sich heraus* Das Geschenk hab ich schon an der Schnur runtergelassen. Direkt unter den Baum. Vierhundert Jahre Übung.'],
      ['weihnachtsmann', 'Jetzt nur noch ich hinterher. Ich mach’s nochmal. Mit Anlauf.'],
    ]);
    if (g.fipsDabei()) await g.sag('fips', 'Mit Anlauf in einen Kamin? Das geht nicht gut.');
    g.hinweis('Der Weihnachtsmann passt nicht durch den Kamin. Aber einen Wichtel lässt er nicht allein hinunter.', 7);
  },
  flaechen: [
    {
      id: 'weihnachtsmann', name: 'Weihnachtsmann',
      rechteck: (g) => {
        const w = wmDachLage(g);
        if (w.modus === 'steckt') return [148, 30, 32, 30];
        return [w.x - 14, w.y - 48, 28, 48];
      },
      geh: [100, 160], blick: 'rechts',
      ansehen: 'Der Weihnachtsmann. Er misst den Kamin mit den Augen. Und dann seinen Bauch. Und dann wieder den Kamin.',
      async benutzen(g) { await wmDach(g); },
      mit: {
        async gloeckchen(g) { await klingelnVorAugen(g, true); },
        async wunschbuch(g) { await g.sag('weihnachtsmann', 'Später, Wichtler. Erst muss ich da runter.'); },
        async fips(g) { await g.sagAlle([['fips', 'Darf ich runter? Ich bin klein!'], ['weihnachtsmann', 'Ein Wichtel allein im Kamin? Nicht mal ein kleiner.']]); },
        async waermflasche(g) { await g.sag('weihnachtsmann', 'Warm ist mir schon. Vom Steckenbleiben.'); },
      },
      async mitSonst(g) { await g.sag('weihnachtsmann', 'Nicht jetzt, Wichtler. Ich nehme Anlauf.'); },
    },
    {
      id: 'kamin', name: 'Kamin', rechteck: [146, 52, 36, 72], geh: [150, 158], blick: 'rechts',
      ansehen: 'Der Kamin. Für den Weihnachtsmann ist er eng. Für mich ist er eine Rutsche.',
      async benutzen(g) {
        if (g.geloest('ablenken')) return g.geheZu('wohnzimmer', 'kamin');
        await g.sag('weihnachtsmann', 'Halt, halt! Ein Wichtel allein im Kamin? Niemals. Das ist meine Aufgabe.');
      },
      mit: {
        async gloeckchen(g) { await klingelnVorAugen(g); },
        async fips(g) { await g.sag('weihnachtsmann', 'Fips auch nicht! Keiner geht da runter außer mir.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Unten ist es dunkel. Und ganz unten liegt was Großes und atmet.'); },
      },
    },
    {
      id: 'polka', name: 'Polka', rechteck: [192, 82, 44, 38],
      ansehen: 'Polka steht ganz ruhig auf dem Dachfirst. Sie hat keine Angst vor der Höhe. Nur vor dem Dunkeln.',
      async benutzen(g) { await g.sag('polka', '*schnaub*'); },
      mit: { async gloeckchen(g) { await ablenken(g); }, async moos(g) { await g.sag('wichtler', 'Das Moos hat sie schon aufgefressen.'); } },
    },
    {
      id: 'schlitten', name: 'Schlitten', rechteck: [238, 86, 80, 40],
      ansehen: 'Der Schlitten steht auf dem Dachfirst. Ganz schön schief. Ganz schön hoch.',
      mit: { async gloeckchen(g) { await ablenken(g); } },
    },
    {
      id: 'sack', name: 'Geschenkesack', rechteck: [178, 136, 24, 18], geh: [170, 160], wenn: (g) => !g.geloest('ablenken'),
      ansehen: 'Der Sack vom Weihnachtsmann. Fast so groß wie ich. Innen ist er größer als außen.',
      async benutzen(g) { await g.sag('weihnachtsmann', 'Der Sack bleibt bei mir. Der geht mit mir runter. Gleich. Mit Anlauf.'); },
    },
    { id: 'mond', name: 'Mond', rechteck: [34, 16, 22, 22], ansehen: 'Der Mond. Er sieht zu. Er sieht jedes Jahr zu und sagt nie was.' },
    { id: 'stadt', name: 'Dächer', rechteck: [0, 70, 140, 46], ansehen: 'Lauter Dächer. Lauter Kamine. Und in jedem Haus schläft jemand, der auf uns wartet.' },
  ],
};

async function wmDach(g) {
  await g.sag('weihnachtsmann', ZUFALL(['Gleich, Wichtler. Ich nehme Anlauf.', 'Ich passe. Ich passe immer.']));
  for (;;) {
    const opt = [['runter', 'Darf ich runter?'], ['passen', 'Sie passen nicht.'], ['kind', 'Wer wohnt hier?'], ['tschuess', 'Viel Glück mit dem Anlauf.']];
    const k = opt[await g.waehle(opt.map((o) => o[1]))][0];
    if (k === 'tschuess') return;
    if (k === 'runter') await g.sag('weihnachtsmann', 'Ein Wichtel allein im Kamin? Niemals. Ich lass dich keine Sekunde aus den Augen. Höchstens, wenn Polka ruft.');
    else if (k === 'passen') await g.sag('weihnachtsmann', 'Ich passe immer. Seit vierhundert Jahren.');
    else if (k === 'kind') await g.sag('weihnachtsmann', 'Steht auf dem Anhänger. Namen kann ich mir nicht merken. Nur Wünsche. Meistens.');
  }
}

// Wer neben dem Weihnachtsmann klingelt, wird gesehen. Das Glöckchen muss von Polka her klingen.
async function klingelnVorAugen(g, direkt) {
  if (g.zustand.ort !== 'dach' || g.geloest('ablenken') || !g.flag('dach_intro')) return g.sag('wichtler', 'Kling.');
  klang.kling();
  if (direkt) {
    await g.sag('weihnachtsmann', 'Polka? … Ach, das bist ja du. Für einen Moment dachte ich, Polka ruft. Für Polka lass ich alles stehen.');
    return;
  }
  await g.sag('weihnachtsmann', '*dreht sich kurz um* Ach, du bist das, Wichtler. Ich hab dich im Auge.');
}

async function ablenken(g) {
  if (g.zustand.ort !== 'dach' || g.geloest('ablenken')) return g.sag('wichtler', 'Kling.');
  if (!g.flag('dach_intro')) return;
  klang.kling();
  await g.sag('weihnachtsmann', 'Polka? *dreht sich zum Schlitten um* Was ist, Mädchen? Hast du was gesehen?');
  const von = L.dach.wmDraussen, nach = L.dach.wmSchlitten;
  wmGang = [...von];
  await gleite((p) => { wmGang = p; }, von, nach, 1200);
  wmGang = null;
  g.loese('ablenken');
  await g.sagAlle([
    ['wichtler', 'Jetzt, Fips! Und den Sack nehm ich mit.'],
    ['fips', 'Rutschen! Ich liebe Rutschen. Im Dunkeln nicht so.'],
  ]);
  await g.geheZu('wohnzimmer', 'kamin');
}

// ---------- Wohnzimmer ----------

const HUND_GRENZE = 104;
const KIND_GRENZE = 112;

const wohnzimmer = {
  name: 'Wohnzimmer',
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
      ['erzaehler', 'Ein großer Hund liegt vor dem Kamin. Er hebt den Kopf und knurrt.'],
      ['hund', 'Grrrrr …'],
      ['fips', 'Ein Hund. Ein großer. Ein sehr großer.'],
      ['wichtler', 'Ganz ruhig. Wir sind nur … der Kaminfeger.'],
    ]);
    g.hinweis('Der Hund lässt euch nicht vom Kamin weg. Nicht weiter? Klick auf Fips.', 7);
  },
  flaechen: [
    {
      id: 'hund', name: 'Hund', rechteck: [106, 140, 46, 22], geh: [96, 158], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', hundSchlaeft(g)
          ? 'Er schnarcht. Hunde, die schnarchen, beißen nicht. Sagt Fips.'
          : 'Ein großer Hund. Er liegt genau vor dem Kamin und lässt mich nicht aus den Augen. Auf seinem Halsband steht „Bello“.');
      },
      async benutzen(g) {
        if (hundSchlaeft(g)) return g.sag('wichtler', 'Den weck ich bestimmt nicht.');
        klang.wuff();
        await g.sag('hund', 'Grrrr … WUFF!');
      },
      mit: {
        async kurbel(g) { await g.sag('wichtler', 'Die Kurbel ist nicht für den Hund. Die ist für etwas, das Musik macht.'); },
        async gloeckchen(g) { klang.kling(); await g.sag('hund', hundSchlaeft(g) ? '*schnarch* … *zuckt mit dem Ohr*' : 'Grrr? … WUFF!'); },
        async fips(g) { await g.sag('fips', hundSchlaeft(g) ? 'Psst. Er träumt. Von Würstchen. Bestimmt nicht von Fips.' : 'Ich? Zu dem? Ich bin genau Würstchengröße!'); },
        async wunschbuch(g) { await g.sag('wichtler', 'Hunde stehen nicht im Wunschbuch. Glaub ich. Obwohl … „Bello: ein Knochen“.'); },
      },
      async mitSonst(g) { await g.sag(hundSchlaeft(g) ? 'wichtler' : 'hund', hundSchlaeft(g) ? 'Lieber nicht. Er schläft so schön.' : 'Grrrr.'); },
    },
    {
      id: 'spieluhr', name: 'Spieluhr', rechteck: [84, 98, 22, 20], geh: [92, 152], blick: 'rechts',
      async ansehen(g) {
        if (hundSchlaeft(g) && g.zustand.timer.spieluhr) return g.sag('wichtler', 'Sie spielt. Leise. Der Hund schnarcht im Takt.');
        await g.sag('wichtler', 'Eine Spieluhr. Genau wie unsere, nur heil. Die Kurbel fehlt.');
      },
      async benutzen(g) { await g.sag('wichtler', g.zustand.timer.spieluhr ? 'Sie läuft doch noch.' : 'Ohne Kurbel spielt sie nicht. An der Seite ist ein kleines Loch.'); },
      mit: { async kurbel(g) { await aufziehen(g); } },
    },
    {
      id: 'sack', name: 'Geschenkesack', rechteck: [62, 133, 24, 18], geh: [60, 160], blick: 'rechts',
      ansehen: 'Der Sack vom Weihnachtsmann. Ich hab ihn mit runtergenommen. Innen ist er größer als außen.',
      async benutzen(g) { await sackSuchen(g); },
      mit: {
        async fips(g) { await sackSuchen(g); },
        async geschenk_puppe(g) { await g.sag('wichtler', 'Die Puppe kommt erst in den Sack, wenn ich ihr Papier habe. Und was Neues zum Einpacken.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Ich seh Geschenke. Hunderte. Ohne zu wissen, welches, find ich da nie was.'); },
      },
    },
    {
      id: 'geschenk', name: 'Geschenk', rechteck: [208, 130, 28, 18], geh: [222, 160], blick: 'rechts',
      wenn: (g) => !g.flag('geschenk_genommen') || g.flag('geschenk_liegt'),
      async ansehen(g) {
        if (g.flag('geschenk_liegt')) return g.sag('wichtler', 'Ein Sternenprojektor für Nora. Im alten Papier. Ein bisschen knittrig. Wie ich.');
        await g.sag('wichtler', '„Für Nora“, steht auf dem Anhänger. „Eine Puppe.“ Das hat der Weihnachtsmann an der Schnur runtergelassen.');
      },
      async benutzen(g) {
        if (g.flag('geschenk_liegt')) return g.sag('wichtler', 'Das bleibt jetzt da liegen. Bis morgen früh.');
        g.setze('geschenk_genommen');
        g.gib('geschenk_puppe');
        g.loese('geschenk_finden');
        await puppeAnsehen(g);
        if (g.hat('t_wunsch')) await g.sag('fips', 'Im Wunschbuch steht, was richtig ist. Die Seiten aus dem Nest!');
      },
    },
    {
      id: 'baum', name: 'Weihnachtsbaum', rechteck: [204, 18, 44, 112], geh: [226, 160],
      ansehen: 'Der Weihnachtsbaum. Die Lichter blinken. Rot, gelb, blau, grün. Und wieder von vorn.',
      mit: {
        async sternenprojektor(g) { await g.sag('wichtler', 'Unverpackt? Das ist kein Geschenk, das ist eine Lieferung.'); },
        async geschenk_richtig(g) {
          g.nimm('geschenk_richtig');
          g.setze('geschenk_liegt');
          klang.aufheben();
          await g.sag('wichtler', 'So. Unter den Baum. Morgen früh gibt es Sterne an der Decke.');
          if (g.fipsDabei()) await g.sag('fips', 'Jetzt aber raus hier. Bevor der Hund von Würstchen träumt und aufwacht.');
        },
        async geschenk_puppe(g) { await g.sag('wichtler', g.hat('t_wunsch') ? 'Zurück? Nora wünscht sich keine Puppe mehr.' : 'Ich hab es doch gerade erst genommen.'); },
        async laterne_an(g) { await g.sag('wichtler', 'Der Baum leuchtet schon von selbst.'); },
      },
    },
    {
      id: 'vorhang', name: 'Vorhang', rechteck: [246, 26, 22, 112], geh: [257, 156], blick: 'links',
      ansehen: 'Ein schwerer roter Vorhang neben der Balkontür. Dahinter passt ein Wichtel. Und ein Fips.',
      async benutzen(g) {
        if (g.flag('kind_ruft')) return verstecken(g);
        await g.sag('wichtler', g.geloest('verstecken') ? 'Hier hab ich mich versteckt. Jetzt muss ich das nicht mehr.' : 'Ein guter Platz zum Verstecken. Falls mal jemand kommt.');
      },
    },
    {
      id: 'balkontuer', name: 'Balkontür', rechteck: [268, 34, 40, 92], geh: [288, 158], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('balkon_offen')
          ? 'Die Balkontür ist offen. Draußen ist die Nacht. Und irgendwo da oben ist Polka.'
          : 'Die Balkontür. Voller Eisblumen. Draußen ist ein kleiner Balkon.');
      },
      async benutzen(g) {
        if (!g.flag('balkon_offen')) {
          await g.sag('wichtler', '*rüttel* Zugefroren. Kein Rütteln hilft.');
          return;
        }
        if (!g.flag('geschenk_liegt')) return g.sag('wichtler', 'Erst das Geschenk. Sonst war alles umsonst.');
        await balkonEnde(g);
      },
      mit: {
        async waermflasche(g) {
          if (g.flag('balkon_offen')) return g.sag('wichtler', 'Die ist schon offen.');
          g.setze('balkon_offen');
          g.zustand.timer.balkon = g.zustand.spielzeit + BALKON_SEKUNDEN;
          g.loese('balkontuer');
          await g.sag('erzaehler', 'Die Wärmflasche an der Scheibe … Das Eis knackt.');
          await g.sag('wichtler', 'Offen! Aber lange bleibt das nicht so. Draußen ist es kälter als bei Herrn Frost im Schatten.');
        },
        async laterne_an(g) { await g.sag('wichtler', 'Die Laterne ist zu klein für so viel Eis.'); },
        async zuckerstange(g) { await g.sag('wichtler', 'Die Zuckerstange bricht eher als das Eis.'); },
        async gluekshammer(g) { await g.sag('wichtler', 'Mit dem Hammer an die Scheibe? Dann wacht das ganze Haus auf. Und der Hund sowieso.'); },
      },
    },
    {
      id: 'kuechentuer', name: 'Küche', rechteck: [112, 48, 32, 78], geh: [128, 150], ausgang: 'kueche', eingang: 'wohnzimmer',
      async darf(g) {
        if (!hundSchlaeft(g)) { await knurren(g); return false; }
        if (!g.geloest('verstecken')) { await kindRuft(g); return false; }
        return true;
      },
    },
    {
      id: 'kamin', name: 'Kamin', rechteck: [8, 48, 54, 78], geh: [40, 152], blick: 'rechts',
      async ansehen(g) {
        await g.sag('wichtler', g.flag('feuer') ? 'Im Kamin brennt jetzt ein richtiges Feuer. Da kommen wir nicht mehr rauf.' : 'Der Kamin. Da sind wir runtergerutscht. Ein bisschen Glut ist noch drin.');
      },
      async benutzen(g) {
        if (g.flag('feuer')) {
          await g.sag('erzaehler', 'Rauch, Wärme.');
          await g.sag('fips', 'Heiß! Jemand hat angeheizt!');
          await g.sag('wichtler', 'Da kommen wir nicht mehr rauf. Es muss einen anderen Weg geben.');
          return;
        }
        await g.sag('wichtler', 'Wieder rauf? Erst das Geschenk. Dafür sind wir hier.');
      },
      mit: { async waermflasche(g) { await g.sag('wichtler', 'Warm ist es hier schon genug.'); } },
    },
    {
      id: 'treppe', name: 'Treppe', rechteck: [148, 20, 54, 106],
      ansehen: 'Die Treppe nach oben. Oben steht eine Tür einen Spalt offen. Da schläft bestimmt Nora.',
      async benutzen(g) { await g.sag('wichtler', 'Nach oben? Wer oben ist, soll schlafen. Und nicht uns sehen.'); },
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
  await g.sag('hund', 'Grrrr … WUFF!');
  await g.sag('wichtler', '*springt zurück in den Kamin* Nein. Nein, nein.');
  if (!g.flag('hund_geknurrt') && g.fipsDabei()) {
    g.setze('hund_geknurrt');
    await g.sag('fips', 'Der lässt uns nicht vorbei. Nicht, solange er wach ist.');
  }
}

async function aufziehen(g) {
  if (g.zustand.timer.spieluhr) return g.sag('wichtler', 'Sie läuft doch noch.');
  g.nimm('kurbel');
  g.zustand.timer.spieluhr = g.zustand.spielzeit + SPIELUHR_SEKUNDEN;
  g.zustand.timer.melodie = 0;
  g.loese('hund');
  klang.spieluhr();
  await g.sag('erzaehler', 'Leise Musik. Der Hund legt den Kopf auf die Pfoten … und schläft ein.');
  if (g.fipsDabei()) await g.sag('fips', '*flüstert* Er schnarcht. Hunde, die schnarchen, beißen nicht. Glaub ich.');
  if (!g.flag('spieluhr_erklaert')) {
    g.setze('spieluhr_erklaert');
    g.hinweis('Die Spieluhr läuft etwa eine Minute. Dann wacht der Hund wieder auf.', 6);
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
    await g.sag('hund', '*schnarch* … Hm? … Grrrr?');
    zurueckInKamin(g);
    await g.sag('wichtler', 'Die Musik ist aus! Schnell zurück in den Kamin!');
  }
  await g.sag('wichtler', 'Die Kurbel hab ich mir wieder geholt. Die gehört uns. Wir leihen sie nur aus.');
}

async function kindRuft(g) {
  g.laufMarke++;
  g.wichtler.ziel = null;
  if (g.flag('kind_ruft')) return g.sag('fips', 'Versteck dich! Schnell!');
  g.setze('kind_ruft');
  g.zustand.timer.kind = g.zustand.spielzeit + KIND_SEKUNDEN;
  await g.sag('erzaehler', 'Oben knarrt eine Tür.');
  await g.sag('kind', 'Mama? Ist da wer?');
  await g.sag('fips', 'Versteck dich! Versteck dich!');
}

async function kindLaeuft(weg) {
  for (let i = 1; i < weg.length; i++) await gleite((p) => { kind = p; }, weg[i - 1], weg[i], weg[i][2] || 900);
}

async function kindErwischt(g) {
  delete g.zustand.timer.kind;
  g.setze('kind_ruft', false);
  await g.sag('erzaehler', 'Schritte auf der Treppe!');
  zurueckInKamin(g);
  await g.sag('fips', 'Zurück in den Kamin, schnell!');
  kind = [188, 40];
  await kindLaeuft([[188, 40], [158, 128], [176, 150, 600]]);
  await g.sagAlle([
    ['kind', 'Bello? Warst du das? … *gähnt*'],
    ['kind', 'Ich hab doch Glöckchen gehört.'],
  ]);
  await kindLaeuft([[176, 150], [158, 128, 600], [188, 40]]);
  kind = null;
  await g.sag('wichtler', 'Puh. Das war knapp. Nächstes Mal versteck ich mich richtig.');
}

async function verstecken(g) {
  delete g.zustand.timer.kind;
  g.setze('versteckt');
  g.wichtler.richtung = 'links';
  g.fips.x = g.wichtler.x - 6; g.fips.y = g.wichtler.y + 1;
  await g.sag('wichtler', '*flüstert* Psst. Ganz still.');
  kind = [188, 40];
  await kindLaeuft([[188, 40], [158, 128], [180, 150, 700]]);
  await g.sag('kind', 'Mama? … Bello, warst du das?');
  await g.sag('hund', '*schnarch*');
  await kindLaeuft([[180, 150], [100, 150, 1300]]);
  await g.sag('kind', 'Das Feuer ist ja fast aus. Mir ist kalt.');
  await g.sag('erzaehler', 'Sie legt ein Holzscheit auf die Glut. Es knistert, dann brennt es.');
  g.setze('feuer');
  await g.sag('kind', '*gähnt* … Ich hab doch Glöckchen gehört.');
  await kindLaeuft([[100, 150], [158, 128, 1300], [188, 40]]);
  kind = null;
  g.setze('versteckt', false);
  g.setze('kind_ruft', false);
  g.loese('verstecken');
  await g.sag('wichtler', 'Puh.');
  if (g.fipsDabei()) await g.sag('fips', 'Der Hund schläft jetzt am Feuer weiter. So warm, wie es da ist, wacht der so schnell nicht auf.');
  if (g.zustand.timer.spieluhr) {
    delete g.zustand.timer.spieluhr;
    g.gib('kurbel', true);
    await g.sag('wichtler', 'Die Kurbel hol ich mir trotzdem zurück. Die gehört uns. Wir leihen sie nur aus.');
  }
}

async function buchLesen(g) {
  if (g.flag('buch_gelesen')) return g.sag('wichtler', 'Nora: durchgestrichen „Puppe“, darunter in krakeliger Schrift „Sternenprojektor“. Steht da. Schwarz auf weiß.');
  if (!g.flag('geschenk_genommen')) {
    return g.sag('wichtler', 'Das Wunschbuch. Komplett, von Aaron bis Zoe, ein bisschen angeknabbert. Aber für wen ist dieses Haus? Das müsste irgendwo dranstehen.');
  }
  if (!g.hat('t_wunsch')) {
    g.setze('buch_halb');
    await g.sag('wichtler', 'N … Nora. Hier, auf den Seiten aus dem Eulennest. „Puppe“, durchgestrichen. Und darunter was Krakeliges.');
    await g.sag('wichtler', 'Kasten … mit … Stern-irgendwas? Viel zu krakelig. Wenn ich nur wüsste, was sie sich wünscht.');
    return;
  }
  g.setze('buch_gelesen');
  await g.sagAlle([
    ['wichtler', 'Hier, auf den Seiten aus dem Eulennest: durchgestrichen „Puppe“, darunter in krakeliger Schrift „Sternenprojektor“.'],
    ['wichtler', 'Ein Kasten mit echten Sternen drin! Die Seiten waren nicht da, als die Geschenke gepackt wurden!'],
  ]);
  if (g.fipsDabei()) await g.sag('fips', 'Im Sack ist bestimmt einer. Im Sack ist immer alles.');
}

async function sackSuchen(g) {
  if (g.hat('sternenprojektor') || g.flag('projektor_gefunden')) return g.sag('fips', 'Mehr brauchen wir nicht. Sonst merkt der Weihnachtsmann, dass was fehlt.');
  if (!g.flag('buch_gelesen')) {
    return g.sag('wichtler', 'Ein ganzer Sack voller Geschenke. Ohne zu wissen, was ich suche, wühl ich bis Ostern.');
  }
  await g.sag('fips', 'Lass mich! Ich pass da rein. *verschwindet im Sack*');
  await g.warte(0.8);
  await g.sag('fips', '*dumpf* Ein Schaukelpferd … ein Kreisel … Socken. Natürlich Socken.');
  await g.sag('fips', 'Hier ist einer! Er macht Sterne an die Decke, wenn man ihn anknipst.');
  g.setze('projektor_gefunden');
  g.gib('sternenprojektor');
}

async function umpacken(g) {
  g.nimm('geschenk_puppe');
  g.nimm('sternenprojektor');
  g.gib('geschenk_richtig');
  g.loese('umpacken');
  await g.sagAlle([
    ['wichtler', 'Das alte Papier ganz vorsichtig lösen … nicht reißen … so.'],
    ['wichtler', 'Und neu einpacken. Fast wie neu. Nur ein bisschen knittrig. Wie ich.'],
    ['fips', 'Und die Puppe kommt in den Sack. Vielleicht wünscht sie sich nächstes Jahr jemand.'],
  ]);
}

// ---------- Küche ----------

const kueche = {
  name: 'Küche',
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
    await g.sag('fips', 'Dunkel. Gut, dass wir Licht haben.');
  },
  flaechen: [
    {
      id: 'zettel', name: 'Zettel am Kühlschrank', rechteck: [252, 48, 22, 24], geh: [262, 158], blick: 'rechts',
      async ansehen(g) {
        if (g.hat('t_wunsch')) return g.sag('wichtler', 'Noras Wunschzettel. Keine Puppe mehr. Ein Kasten mit echten Sternen.');
        await g.sag('wichtler', 'Ein Zettel. Zu dunkel zum Lesen.');
      },
      async benutzen(g) {
        if (g.hat('t_wunsch')) return g.sag('wichtler', 'Der bleibt hier hängen. Der gehört Nora.');
        await g.sag('wichtler', 'Ein Zettel mit Magnet. Kinderschrift. Aber zu dunkel zum Lesen.');
      },
      mit: { async laterne_an(g) { await zettelLesen(g); } },
    },
    {
      id: 'kuehlschrank', name: 'Kühlschrank', rechteck: [244, 28, 46, 98], geh: [262, 158], blick: 'rechts',
      ansehen: 'Ein Kühlschrank. Er brummt wie Amboss beim Hämmern. Nur leiser.',
      async benutzen(g) { await g.sag('wichtler', 'Den mach ich nicht auf. Fremde Kühlschränke sind Privatsache.'); },
      mit: { async laterne_an(g) { await zettelLesen(g); } },
    },
    {
      id: 'kekse', name: 'Milch und Kekse', rechteck: [152, 88, 40, 18], geh: [170, 158],
      ansehen: 'Ein Teller Kekse und ein Glas Milch. Für den Weihnachtsmann. Wie jedes Jahr.',
      async benutzen(g) {
        await g.sagAlle([
          ['fips', 'Einer fehlt doch keinem auf.'],
          ['wichtler', 'Die sind für den Weihnachtsmann, Fips.'],
          ['fips', 'Der passt eh nicht durch den Kamin.'],
        ]);
      },
    },
    { id: 'herd', name: 'Herd', rechteck: [40, 68, 46, 58], ansehen: 'Ein Herd. Kalt. Hier hat heute jemand Plätzchen gebacken. Es riecht noch nach Zimt. Wie bei Marzipa.' },
    { id: 'fenster', name: 'Fenster', rechteck: [92, 22, 48, 42], ansehen: 'Draußen der Mond. Und auf dem Dach gegenüber glitzert der Schnee.' },
    { id: 'tuer', name: 'Wohnzimmer', rechteck: [0, 40, 26, 86], geh: [14, 158], ausgang: 'wohnzimmer', eingang: 'kueche' },
  ],
};

async function zettelLesen(g) {
  if (g.hat('t_wunsch')) return g.sag('wichtler', 'Den hab ich schon gelesen.');
  await g.sagAlle([
    ['wichtler', '„Liebes Christkind, lieber Weihnachtsmann, ich wünsche mir keine Puppe mehr.“'],
    ['wichtler', '„Ich wünsche mir einen Kasten mit echten Sternen drin. Deine Nora.“'],
    ['wichtler', 'Ein Kasten mit Sternen?'],
  ]);
  g.gib('t_wunsch');
  g.loese('wunschzettel');
  if (g.fipsDabei()) await g.sag('fips', 'Keine Puppe mehr? Aber unterm Baum liegt doch eine Puppe!');
}

// ---------- Balkon (Schluss) ----------

const balkon = {
  name: 'Balkon',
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
  await g.sag('wichtler', 'Raus hier. Über den Balkon.');
  await g.geheZu('balkon', 'start');
  if (g.wichtler.x < 0) { g.wichtler.x = 96; g.wichtler.y = 140; }
  balkonSchlitten = [330, -40];
  klang.kling();
  await g.sag('erzaehler', 'Wichtler klettert aufs Geländer. Von oben klingt ein Glöckchen.');
  await gleite((p) => { balkonSchlitten = p; }, [330, -40], [176, 76], 2200);
  await g.sag('erzaehler', 'Polka senkt den Schlitten, und der Weihnachtsmann zieht Wichtler und Fips herein.');
  imSchlitten = true;
  g.wichtler.x = -60;
  await g.sagAlle([
    ['weihnachtsmann', 'Wo warst du? Und warum riecht es nach Rauch?'],
    ['wichtler', 'Ich hab ein Geschenk umgetauscht.'],
    ['weihnachtsmann', '*sieht ins Buch, liest lange* … Du hast recht gehabt. Eine Puppe.'],
    ['weihnachtsmann', 'Das hätte ich verwechselt. Das hätte ich wirklich verwechselt.'],
    ['fips', 'Und die Kekse haben wir nicht angerührt. Fast nicht.'],
    ['weihnachtsmann', 'Ho ho! Dann weiter, ihr zwei. Noch ein paar Millionen Kamine bis zum Morgen.'],
  ]);
  g.loese('balkon');
  klang.geschafft();
  const min = Math.round(g.zustand.spielzeit / 60);
  const anzahl = Object.keys(g.zustand.geloest).length;
  g.ende({
    zeilen: [
      `Gespielt: ${min} Minuten`,
      `Gelöste Rätsel: ${anzahl} von ${RAETSEL_ANZAHL}`,
      '',
      'Nora bekommt ihren Sternenprojektor.',
      'Doch über dem Meer zieht Nebel auf.',
    ],
  });
}

// ---------- Hinweise ----------

const TIPPS = [
  ['balkon', (g) => g.flag('geschenk_liegt') && g.flag('balkon_offen'), ['Raus hier! Über den Balkon.', 'Die Balkontür ist offen. Einfach durch.']],
  ['balkontuer', (g) => g.flag('geschenk_liegt'), ['Der Kamin ist zu heiß.', 'Die Balkontür ist zugefroren. Was haben wir Warmes?']],
  ['hinlegen', (g) => g.hat('geschenk_richtig'), ['Jetzt muss es noch an seinen Platz.', 'Unter den Baum damit!']],
  ['umpacken', (g) => g.hat('sternenprojektor') && g.hat('geschenk_puppe'), ['Unverpackt ist es kein Geschenk, sondern eine Lieferung.', 'Das Papier von der Puppe! Vorsichtig lösen und den Sternenprojektor darin einpacken.']],
  ['sack', (g) => g.flag('buch_gelesen') && !g.flag('projektor_gefunden'), ['Ein Sternenprojektor … wo kriegen wir den her?', 'Im Sack vom Weihnachtsmann! Der liegt neben dem Kamin. Ich such drin.']],
  ['wunschzettel', (g) => g.geloest('verstecken') && !g.hat('t_wunsch'), ['Kinder hängen ihre Wunschzettel an den Kühlschrank.', 'In der Küche, hinter der Tür beim Hund. Zu dunkel? Wir haben Licht.']],
  ['geschenk_finden', (g) => g.geloest('verstecken') && !g.flag('geschenk_genommen'), ['Unter dem Baum liegt was.', 'Schau dir das Geschenk an. Für wen ist es? Was ist drin?']],
  ['buch', (g) => g.flag('geschenk_genommen') && !g.flag('buch_gelesen'), ['Das Geschenk unter dem Baum passt nicht zum Zettel.', 'Im Wunschbuch steht, was richtig ist. Die Seiten aus dem Nest. Schau rein.']],
  ['verstecken', (g) => g.flag('kind_ruft'), ['Da kommt wer!', 'Hinter den Vorhang, und still sein. Warten.']],
  ['leise', (g) => g.zustand.ort === 'wohnzimmer' && hundSchlaeft(g) && !g.geloest('verstecken'), ['Er schnarcht. Jetzt leise vorbei.', 'Schnell, solange die Spieluhr spielt. Ins Zimmer!']],
  ['hund', (g) => g.geloest('ablenken') && !g.geloest('verstecken'), ['Der Hund schläft nicht. Noch nicht.', 'Die Spieluhr da neben dem Kamin ist heil. Ihr fehlt nur was, was wir haben.']],
  ['ablenken', (g) => g.geloest('polka') && !g.geloest('ablenken'), ['Der Weihnachtsmann lässt uns nicht runter.', 'Er dreht sich nur für eine um: für Polka. Lass ihr Glöckchen bei ihr klingen, als ob sie ruft.']],
  ['polka', (g) => g.geloest('stall_rein') && g.hat('lockglocke'), ['Polka schnuppert am Moos und hört aufs Glöckchen.', 'Jetzt zu Polka damit!']],
  ['polka0', (g) => g.geloest('stall_rein') && g.hat('gloeckchen') && g.hat('moos'), ['Polka schnuppert am Moos und hört aufs Glöckchen.', 'Beides zusammen. Wickel das Moos ums Glöckchen.']],
  ['stall_rein', (g) => !g.geloest('stall_rein'), ['Die Tür klemmt. Oben ist ein Fenster.', (g) => { g.setze('fips_fenster'); return 'Ich pass da durch. Aber nicht ohne Licht. Gib mir die Laterne.'; }]],
  ['wache', (g) => !g.geloest('glocke') && wacheAktiv(g), ['Knorz guckt gerade ganz genau hin.', 'Erst warten, bis Knorz wieder zur Uhr schaut. Dann auf den nächsten Schlag.']],
  ['glocke', (g) => !g.geloest('glocke'), ['Polkas Glöckchen hängt am Pendel der Werkstattuhr. Das Pendel schwingt zu schnell. Fast immer.', 'Wenn die Uhr schlägt, bleibt das Pendel kurz stehen. Genau dann zugreifen, nicht vorher!']],
  ['kompass', (g) => !g.geloest('kompass'), ['Polka will Moos von der Nordseite. Woher wissen wir, wo Norden ist?', 'Amboss wollte es auch immer wissen, beim Hämmern. Schau dir den Glückshammer bei den Felsen an.']],
  ['moos', (g) => !g.geloest('moos'), ['Polka will Moos, aber nicht irgendeins.', 'Nordseite. Der Kompass hat es gezeigt: der Felsen ganz rechts, im Schatten.']],
  ['polka1', (g) => !g.geloest('polka'), ['Polka schnuppert am Moos und hört aufs Glöckchen.', 'Beides zusammen. Wickel das Moos ums Glöckchen.']],
];

async function tipp(g, wer) {
  const fipsDa = g.fipsDabei();
  if (wer === 'fips' && !fipsDa) return;
  const sprecherId = fipsDa ? 'fips' : 'wichtler';
  const t = TIPPS.find(([, offen]) => offen(g));
  if (!t) return g.sag(sprecherId, 'Ich weiß auch nicht weiter. Schau dich nochmal überall um.');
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
  if (pause) text += ' Denk kurz drüber nach.';
  if (sprecherId === 'wichtler') text = 'Hmm … ' + text;
  await g.sag(sprecherId, text);
}

// ---------- Kombinationen und Standardantworten ----------

const kombinieren = {
  async 'moos+gloeckchen'(g) {
    g.nimm('moos');
    g.tausche('gloeckchen', 'lockglocke');
    await g.sag('wichtler', 'Das Moos ums Glöckchen wickeln … so. Jetzt klingt es nach Glöckchen und riecht nach Norden.');
  },
  async 'geschenk_puppe+sternenprojektor'(g) { await umpacken(g); },
  async 'wunschbuch+geschenk_puppe'(g) { await buchLesen(g); },
  async 'wunschbuch+t_wunsch'(g) { await buchLesen(g); },
  async 'laterne_an+wunschbuch'(g) { await buchLesen(g); },
  async 'gluekshammer+moos'(g) { await g.sag('wichtler', 'Das Moos ist schon von der Nordseite. Das hat der Kompass gezeigt.'); },
  async 'gluekshammer+gloeckchen'(g) { await g.sag('wichtler', 'Glöckchen und Hammer? Dann macht es nicht kling, sondern klong. Polka scheut vor Klong.'); },
  async 'kurbel+gloeckchen'(g) { await g.sag('wichtler', 'Ein Glöckchen zum Aufziehen? Das gibt es nicht mal bei Hobel.'); },
  async 'waermflasche+moos'(g) { await g.sag('wichtler', 'Warmes Moos? Polka mag es kalt. Wie Herr Frost.'); },
  async 'wunschbuch+sternenprojektor'(g) { await g.sag('wichtler', 'Genau das steht im Buch. Jetzt muss er nur noch hübsch werden.'); },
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
  if (item === 'gloeckchen') {
    if (g.zustand.ort === 'dach' && !g.geloest('ablenken')) return klingelnVorAugen(g);
    if (g.zustand.ort === 'stall' && g.geloest('stall_rein') && !g.geloest('polka')) return polkaGlocke(g);
    klang.kling();
    return g.sag('wichtler', 'Kling. Polkas Glöckchen. Es klingt nach Abenteuer.');
  }
  if (item === 'lockglocke') {
    klang.kling();
    return g.sag('wichtler', 'Kling. Und es duftet. Das ist für Polka.');
  }
  if (item === 'laterne_an' && figurId === 'fips') {
    if (g.zustand.ort === 'stall' && !g.geloest('stall_rein')) return stallRein(g);
    return g.sag('fips', 'Mit der Laterne trau ich mich fast überall hin. Sag mir nur, wohin.');
  }
  if (item === 'waermflasche' && figurId === 'fips') return g.sag('fips', 'Oh, warm! … Darf ich die behalten? Nein? Na gut.');
  if (item === 'moos' && figurId === 'fips') return g.sag('fips', 'Riecht nach Keller. Polka findet das bestimmt toll.');
  if (figurId === 'fips') return g.sag('fips', 'Das brauch ich nicht. Behalt du es.');
  return g.sag('wichtler', 'Damit kann ich mir auch nicht helfen.');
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
    if (ort === 'wohnzimmer') g.hinweis('Knack. Die Balkontür ist wieder zugefroren.', 4);
  }
  if (ort === 'wohnzimmer' && !g.beschaeftigt) {
    if (!hundSchlaeft(g) && g.wichtler.x > HUND_GRENZE) g.aktion(() => knurren(g));
    else if (hundSchlaeft(g) && !g.geloest('verstecken') && !g.flag('kind_ruft') && g.wichtler.x > KIND_GRENZE) g.aktion(() => kindRuft(g));
  }
  if (z.timer.wache && z.timer.wache <= z.spielzeit) {
    delete z.timer.wache;
    if (ort === 'werkstatt' && !g.geloest('glocke')) g.hinweis('Knorz dreht sich wieder zur Uhr und zählt weiter.', 4);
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
        ['knorz', '… Bong. Bong. *stutzt* Warum macht meine Uhr „Bong“ und nicht „Bong-kling“?'],
        ['knorz', 'WICHTLER!'],
        ['wichtler', 'Bin schon weg!'],
      ]));
    } else g.hinweis('Aus der Werkstatt hört man: Bong … Bong … WICHTLER!', 4);
    return;
  }
  if (ort === 'werkstatt') g.hinweis(ohne ? 'Bong … Bong.' : wacheAktiv(g) ? 'Bong … Bong … kling. Das Pendel steht still. Aber Knorz guckt her.' : 'Bong … Bong … kling. Das Pendel steht still!', 3);
  else g.hinweis(ohne ? 'Von der Werkstatt her: Bong … Bong.' : 'Von der Werkstatt her: Bong … Bong … kling.', 3);
}

async function intro(g) {
  g.setze('intro_gesehen');
  g.schau('links');
  await g.sagAlle([
    ['weihnachtsmann', 'Polka! Pooolka!'],
    ['weihnachtsmann', '*zu Wichtler* Seit heute früh. Sie kommt nicht raus. Sie frisst nicht.'],
    ['weihnachtsmann', 'Der Stall ist dunkel, die Laternen sind ausgegangen, und die Tür klemmt seit dem Frost.'],
    ['wichtler', 'Was mag Polka denn?'],
    ['weihnachtsmann', 'Moos. Aber nur von der Nordseite. Und Glöckchen. Sie folgt jedem Glöckchen.'],
    ['weihnachtsmann', 'Früher hatte sie eins am Geschirr, aber Knorz hat es für die Werkstattuhr beschlagnahmt. Ordnung.'],
    ['weihnachtsmann', 'Das Wunschbuch behältst du, Wichtler. Bei dir ist es sicherer als bei mir.'],
  ]);
  g.hinweis('Kapitel 3: Polka und die Nacht. Links geht es in die Werkstatt, rechts zu den Felsen. Nicht weiter? Klick auf Fips.', 8);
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
  titel: 'Polka und die Nacht',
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
