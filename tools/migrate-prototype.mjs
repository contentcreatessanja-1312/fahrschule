#!/usr/bin/env node
/**
 * Einmalige Migration: prototype/fragen.js → packages/content/data/*.json
 *
 * - vergibt stabile IDs (GEF-001 …) und Options-IDs (a–d)
 * - ordnet jede Frage einem oder mehreren Lernzielen zu (Tabelle OBJECTIVES unten)
 * - zieht Quellenangaben (§ … StVO, Zeichen …) aus den Erklärungen
 * - ergänzt die neuen Situationsfragen (SCENES)
 *
 * Danach sind die JSON-Dateien die Quelle der Wahrheit; dieses Skript bleibt zur Nachvollziehbarkeit.
 * Aufruf: node tools/migrate-prototype.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'packages/content/data');

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'prototype/fragen.js'), 'utf8') + ';this.FRAGEN = FRAGEN;', ctx);
const FRAGEN = ctx.FRAGEN;

/* ───────── Themen: zugeordnet zu den Sachgebieten des amtlichen Katalogs ───────── */
const TOPICS = [
  { id: 'gef', name: 'Gefahrenlehre', part: 'grundstoff', officialArea: 'Gefahrenlehre', description: 'Gefahren erkennen und vermeiden: Kinder, Zweiräder, Anhalteweg, Witterung, Nacht.' },
  { id: 'ver', name: 'Verhalten im Verkehr', part: 'grundstoff', officialArea: 'Verhalten im Straßenverkehr', description: 'Fahrstreifen, Halten und Parken, Abbiegen, Rücksicht, Verhalten bei Unfällen.' },
  { id: 'vor', name: 'Vorfahrt und Vorrang', part: 'grundstoff', officialArea: 'Vorfahrt, Vorrang', description: 'Rechts vor links, Vorfahrtzeichen, Abbiegen, Polizei, Kreisverkehr, Bahnübergänge.' },
  { id: 'zei', name: 'Zeichen, Ampeln und Markierungen', part: 'grundstoff', officialArea: 'Verkehrszeichen', description: 'Gefahr-, Vorschrift- und Richtzeichen, Lichtzeichen, Fahrbahnmarkierungen.' },
  { id: 'umw', name: 'Umweltschutz', part: 'grundstoff', officialArea: 'Umweltschutz', description: 'Sparsam und leise fahren, Umweltzonen, Entsorgung.' },
  { id: 'tec', name: 'Technik und Sicherheit', part: 'grundstoff', officialArea: 'Technik', description: 'Reifen, Bremsen, Wartung, Sitzposition, Licht und Sicht.' },
  { id: 'eig', name: 'Eignung: Alkohol, Drogen, Probezeit', part: 'grundstoff', officialArea: 'Eignung und Befähigung von Kraftfahrern', description: 'Alkohol, Drogen, Medikamente, Müdigkeit, Probezeit und Punkte.' },
  { id: 'aut', name: 'Autobahn, Landstraße und Tempo', part: 'zusatz_b', officialArea: 'Zusatzstoff Klasse B', description: 'Geschwindigkeiten, Autobahnregeln, Pannen, Stau und Rettungsgasse.' },
  { id: 'kla', name: 'Klasse B: Fahrzeug, Ladung, Anhänger', part: 'zusatz_b', officialArea: 'Zusatzstoff Klasse B', description: 'Fahrerlaubnis, Anhänger, Ladung, Abschleppen, Ausrüstung, Fahrphysik.' }
];

/* ───────── Lernziele: Schlüssel → [Titel, Fragen-Indizes im Thema] ───────── */
const OBJECTIVES = {
  gef: {
    kinder_schwaechere: ['Kinder, ältere und eingeschränkte Menschen schützen', [0, 1, 6, 42, 43]],
    bus_haltestelle: ['Verhalten an Bussen und Haltestellen', [2, 3, 4, 5]],
    zweirad: ['Radfahrende und motorisierte Zweiräder', [7, 8, 9, 10, 11, 32, 33]],
    anhalteweg: ['Reaktionsweg, Bremsweg, Anhalteweg und Abstand', [12, 13, 14, 15, 16, 17, 18, 19]],
    geschwindigkeit_sicht: ['Geschwindigkeit an Sicht und Lage anpassen', [20, 21, 30, 44]],
    witterung: ['Nässe, Glätte, Nebel und Wind', [22, 23, 24, 25, 26, 40, 41]],
    nacht_wild: ['Nachtfahrt, Blendung und Wildwechsel', [27, 28, 29, 31]],
    ueberholen: ['Gefahren beim Überholen', [34, 35, 36]],
    sonderrechte: ['Einsatzfahrzeuge und Sonderrechte', [37, 38, 39]]
  },
  ver: {
    fahrstreifen: ['Fahrstreifen benutzen und wechseln', [0, 1, 2, 3, 4]],
    halten_parken: ['Halten und Parken', [5, 6, 7, 8, 9, 10, 11, 12, 15, 16]],
    fussgaenger_ruecksicht: ['Rücksicht auf Fußgänger und Fußgängerüberwege', [13, 14, 38, 39, 40]],
    abbiegen_anfahren: ['Abbiegen, Wenden und Anfahren', [17, 18, 30, 31, 32, 33]],
    licht_signale: ['Beleuchtung und Signale', [19, 20, 21, 22, 23, 24]],
    ablenkung_sicherung: ['Ablenkung, Handy und Sicherung von Personen', [25, 26, 27]],
    unfall_hilfe: ['Verhalten bei Unfällen und Erste Hilfe', [28, 29, 37, 41]],
    sonderwege: ['Sonderwege, Fahrradstraßen und verkehrsberuhigte Bereiche', [34, 35, 36]]
  },
  vor: {
    rechts_vor_links: ['Rechts vor links', [0, 1, 2, 3]],
    einfahren_p10: ['Einfahren und Anfahren vom Fahrbahnrand', [4, 5, 28]],
    zeichen: ['Vorfahrtregelnde Zeichen', [6, 7, 8, 9, 10, 11]],
    abbiegen: ['Vorrang beim Abbiegen und Gegenverkehr', [12, 13, 14, 15, 29]],
    polizei_ampel: ['Polizei, Ampeln und Rangfolge der Regeln', [16, 17, 18, 19, 20]],
    kreisverkehr: ['Kreisverkehr', [21]],
    bahnuebergang: ['Bahnübergänge', [22, 23, 24]],
    engstellen: ['Engstellen und Hindernisse', [25, 26, 27]]
  },
  zei: {
    gefahrzeichen: ['Gefahrzeichen', [0, 1, 27]],
    tempo: ['Geschwindigkeitszeichen und Zonen', [2, 3, 4, 11, 12, 13]],
    verbote: ['Verbotszeichen', [5, 6, 17]],
    halten_parken: ['Halt- und Parkverbote', [7, 8, 9, 10]],
    gebote_sonderwege: ['Gebotszeichen und Sonderwege', [14, 15, 16, 18, 25]],
    ampel: ['Lichtzeichen', [19, 20]],
    markierungen: ['Fahrbahnmarkierungen', [21, 22, 23, 24, 26]]
  },
  umw: {
    spritsparen: ['Sparsam fahren', [1, 2, 9, 10, 11]],
    motor_laerm: ['Motor, Lärm und Abgase', [0, 3, 4, 7]],
    entsorgung_zonen: ['Umweltzonen und Entsorgung', [5, 6, 8]]
  },
  tec: {
    reifen: ['Reifen', [0, 1, 2]],
    bremsen_fahrwerk: ['Bremsen, Lenkung und Fahrwerk', [3, 4, 5, 6, 7, 14]],
    wartung_systeme: ['Wartung, Hauptuntersuchung und Assistenzsysteme', [8, 9, 10, 15, 17]],
    sitz_gurt: ['Sitzposition, Gurt und Kopfstütze', [11, 12, 13]],
    licht_sicht: ['Licht, Scheiben und Sicht', [16, 18, 19, 20, 21]]
  },
  eig: {
    alkohol: ['Alkohol', [0, 1, 2, 3, 4, 5, 6]],
    drogen_medikamente: ['Drogen und Medikamente', [7, 8, 9, 10]],
    muedigkeit_emotion: ['Müdigkeit, Stress und Emotionen', [11, 12, 16, 18, 19]],
    probezeit_punkte: ['Probezeit und Fahreignungsregister', [13, 14, 15, 17]]
  },
  aut: {
    tempolimits: ['Höchstgeschwindigkeiten', [0, 1, 2, 3, 4]],
    autobahn_regeln: ['Regeln auf Autobahnen und Kraftfahrstraßen', [5, 6, 7, 8, 10, 11, 17, 18]],
    panne_stau: ['Panne, Stau und Rettungsgasse', [9, 13, 14]],
    abstand_ueberholen: ['Abstand und Überholen bei hoher Geschwindigkeit', [12, 19]],
    landstrasse_besonderes: ['Landstraße und besondere Situationen', [15, 16, 20, 21, 22]]
  },
  kla: {
    fahrerlaubnis: ['Umfang der Fahrerlaubnis Klasse B', [0, 1, 2, 3]],
    anhaenger: ['Fahren mit Anhänger', [4, 5, 20, 21]],
    ladung: ['Ladung sichern', [6, 7, 8, 9, 11, 22]],
    abschleppen_panne: ['Abschleppen, Pannen und Radwechsel', [12, 13, 14, 16, 23, 24]],
    ausruestung_papiere: ['Ausrüstung und Papiere', [10, 15]],
    fahrphysik: ['Fahrphysik: Masse, Kurven, Fliehkraft', [17, 18, 19]]
  }
};

/* ───────── Neue Situationsfragen (eigene Bildbeschreibung als Grundlage der Illustration) ───────── */
const SCENES = [
  { topic: 'vor', objectives: ['rechts_vor_links'], points: 4,
    scene: 'Kreuzung ohne Verkehrszeichen und ohne Ampel. Sie fahren geradeaus. Von rechts nähert sich ein Radfahrer, von links ein Pkw. Beide wollen ebenfalls geradeaus fahren.',
    stem: 'Wie verhalten Sie sich an dieser Kreuzung?',
    options: ['+Ich muss den Radfahrer durchfahren lassen', '+Der Pkw von links muss mich durchfahren lassen', 'Ich darf vor dem Radfahrer fahren, weil Radfahrer an Kreuzungen warten müssen', 'Der Pkw von links darf vor mir fahren'],
    explanation: 'Ohne Zeichen gilt rechts vor links (§ 8 Abs. 1 StVO), auch gegenüber Radfahrenden. Der Radfahrer kommt von rechts und hat Vorfahrt, der Pkw kommt von links und muss Sie fahren lassen.' },
  { topic: 'gef', objectives: ['kinder_schwaechere'], points: 5,
    scene: 'Wohnstraße mit parkenden Autos auf beiden Seiten. Rechts hält ein Eiswagen, davor stehen mehrere Kinder. Auf der linken Straßenseite winkt ein Kind zu den anderen hinüber.',
    stem: 'Womit müssen Sie rechnen und wie verhalten Sie sich?',
    options: ['+Geschwindigkeit deutlich verringern und bremsbereit sein', '+Ein Kind kann plötzlich zwischen den parkenden Autos über die Straße laufen', 'Hupen, damit die Kinder stehen bleiben, und das Tempo halten'],
    explanation: 'Kinder lassen sich von einem Eiswagen oder von Freunden auf der anderen Seite leicht ablenken. Gegenüber Kindern gilt: Geschwindigkeit verringern und bremsbereit sein, damit eine Gefährdung ausgeschlossen ist (§ 3 Abs. 2a StVO).' },
  { topic: 'aut', objectives: ['panne_stau'], points: 4,
    scene: 'Autobahn mit drei Fahrstreifen je Richtung. Der Verkehr stockt und fährt nur noch Schrittgeschwindigkeit. Ihr Auto ist auf dem mittleren Fahrstreifen. Noch ist kein Blaulicht zu sehen.',
    stem: 'Was ist richtig?',
    options: ['+Ich weiche nach rechts aus, denn die Gasse entsteht zwischen dem linken und dem mittleren Fahrstreifen', '+Die Rettungsgasse muss jetzt schon gebildet werden, nicht erst bei Blaulicht', 'Ich weiche nach links aus', 'Ich fahre auf den Seitenstreifen'],
    explanation: 'Sobald der Verkehr auf Autobahnen oder Außerortsstraßen mit mindestens zwei Fahrstreifen je Richtung stockt (Schrittgeschwindigkeit oder Stillstand), ist eine Rettungsgasse zu bilden: zwischen dem äußerst linken und dem rechts daneben liegenden Fahrstreifen (§ 11 Abs. 2 StVO). Wer in der Mitte fährt, weicht nach rechts aus. Der Seitenstreifen bleibt frei.' },
  { topic: 'vor', objectives: ['abbiegen', 'zeichen'], points: 4,
    scene: 'Sie fahren auf einer Vorfahrtstraße geradeaus auf eine Einmündung zu. Ein entgegenkommender Pkw will nach links in die Seitenstraße abbiegen. In dieser Seitenstraße wartet ein Radfahrer an einem Zeichen „Vorfahrt gewähren“.',
    stem: 'In welcher Reihenfolge dürfen die Beteiligten fahren?',
    options: ['+Ich fahre zuerst', '+Der Radfahrer muss auch den Linksabbieger vorlassen', 'Der Linksabbieger fährt zuerst, weil er schon in der Einmündung steht', 'Der Radfahrer fährt zuerst, weil Radfahrer Vorrang haben'],
    explanation: 'Wer links abbiegt, muss entgegenkommende Fahrzeuge durchfahren lassen (§ 9 Abs. 3 StVO). Wer an „Vorfahrt gewähren“ wartet, muss allen Fahrzeugen auf der Vorfahrtstraße Vorfahrt lassen, auch den abbiegenden (§ 8 StVO, Zeichen 205). Reihenfolge: Sie, dann der Linksabbieger, dann der Radfahrer.' },
  { topic: 'gef', objectives: ['nacht_wild', 'geschwindigkeit_sicht'], points: 4,
    scene: 'Nacht auf einer unbeleuchteten Landstraße. Ein entgegenkommendes Auto blendet Sie. Am rechten Fahrbahnrand gehen zwei dunkel gekleidete Fußgänger in Ihre Richtung.',
    stem: 'Wie verhalten Sie sich?',
    options: ['+Geschwindigkeit verringern', '+Den Blick zum rechten Fahrbahnrand richten, nicht in die Scheinwerfer', 'Fernlicht einschalten, damit der Gegenverkehr abblendet'],
    explanation: 'Bei Blendung sieht man kaum etwas. Wer nur so schnell fährt, dass er innerhalb der überblickbaren Strecke halten kann (§ 3 Abs. 1 StVO), und auf den rechten Rand schaut, erkennt dunkel gekleidete Menschen rechtzeitig. Fernlicht muss bei Gegenverkehr abgeblendet werden (§ 17 Abs. 2a StVO).' },
  { topic: 'ver', objectives: ['fussgaenger_ruecksicht', 'abbiegen_anfahren'], points: 5,
    scene: 'Sie biegen an einer Kreuzung nach rechts ab. Direkt hinter der Kreuzung liegt ein Fußgängerüberweg (Zebrastreifen). Am Bordstein steht eine Frau mit Kinderwagen und schaut auf die Fahrbahn.',
    stem: 'Wie verhalten Sie sich?',
    options: ['+Anhalten und die Frau die Fahrbahn überqueren lassen', 'Zügig abbiegen, solange sie noch am Rand steht', 'Hupen, damit sie wartet'],
    explanation: 'An Fußgängerüberwegen muss man Fußgängern, die erkennbar die Fahrbahn überqueren wollen, das Überqueren ermöglichen und wenn nötig warten (§ 26 Abs. 1 StVO). Beim Abbiegen ist auf Fußgänger besondere Rücksicht zu nehmen (§ 9 Abs. 3 StVO).' }
];

/* ───────── Hilfsfunktionen ───────── */
const LAWS = 'StVO|StVG|FeV|StVZO|StGB|FZV';
const PARA = new RegExp(`§§?\\s*(\\d+[a-z]?(?:\\s*(?:Abs\\.|Satz|Nr\\.)\\s*\\d+[a-z]?)*)\\s+(${LAWS})`, 'g');
const SIGN = /Zeichen\s+(\d{3}(?:\.\d+)?)/g;

function sourcesFrom(text, sign) {
  const seen = new Set();
  const list = [];
  const add = (law, ref) => { const k = `${law}|${ref}`; if (!seen.has(k)) { seen.add(k); list.push({ law, ref }); } };
  for (const m of text.matchAll(PARA)) add(m[2], `§ ${m[1].replace(/\s+/g, ' ')}`);
  for (const m of text.matchAll(SIGN)) add('StVO', `Zeichen ${m[1]}`);
  if (sign && /^z\d+$/.test(sign)) {
    const code = sign.slice(1);
    const nr = code.length > 3 ? `${code.slice(0, 3)}.${code.slice(3)}` : code;
    if (![...seen].some((k) => k.includes(`Zeichen ${code.slice(0, 3)}`))) add('StVO', `Zeichen ${nr}`);
  }
  if (sign?.startsWith('ampel')) add('StVO', '§ 37');
  if (!list.length) add('Fachwissen', 'Fahrphysik und Verkehrssicherheit');
  return list;
}

const optionsFrom = (arr) => arr.map((t, i) => ({ id: 'abcd'[i], text: t.replace(/^\+/, ''), correct: t.startsWith('+') }));

function difficulty(f) {
  if (f.n !== undefined) return 3;
  const correct = f.a.filter((x) => x.startsWith('+')).length;
  return Math.min(3, (f.p >= 4 ? 2 : 1) + (correct >= 2 ? 1 : 0));
}

/* ───────── Migration ───────── */
const objectives = [];
for (const t of TOPICS) for (const [key, [title]] of Object.entries(OBJECTIVES[t.id])) objectives.push({ id: `${t.id}.${key}`, topic: t.id, title });

const byTopic = Object.fromEntries(TOPICS.map((t) => [t.id, []]));
const counters = {};
const nextId = (topic) => `${topic.toUpperCase()}-${String((counters[topic] = (counters[topic] ?? 0) + 1)).padStart(3, '0')}`;
const partOf = (topic) => TOPICS.find((t) => t.id === topic).part;

const indexInTopic = {};
for (const f of FRAGEN) {
  const i = (indexInTopic[f.t] = (indexInTopic[f.t] ?? -1) + 1);
  const objs = Object.entries(OBJECTIVES[f.t]).filter(([, [, idx]]) => idx.includes(i)).map(([k]) => `${f.t}.${k}`);
  if (!objs.length) throw new Error(`Frage ${f.t}[${i}] hat kein Lernziel: ${f.q}`);
  const base = {
    id: nextId(f.t), rev: 1, topic: f.t, objectives: objs, part: partOf(f.t), points: f.p, difficulty: difficulty(f),
    stem: f.q, ...(f.s ? { media: { kind: 'sign', code: f.s } } : {}), explanation: f.e, sources: sourcesFrom(f.e, f.s)
  };
  byTopic[f.t].push(f.n !== undefined
    ? { ...base, format: 'number', answer: { value: f.n, unit: f.u } }
    : { ...base, format: 'choice', options: optionsFrom(f.a) });
}

// Jeder Index aus der Tabelle muss existieren (Schutz gegen Tippfehler).
for (const [topic, objs] of Object.entries(OBJECTIVES)) {
  for (const [key, [, idx]] of Object.entries(objs)) {
    for (const i of idx) if (i >= (indexInTopic[topic] ?? -1) + 1) throw new Error(`${topic}.${key}: Index ${i} existiert nicht`);
  }
}

for (const s of SCENES) {
  byTopic[s.topic].push({
    id: nextId(s.topic), rev: 1, topic: s.topic, objectives: s.objectives.map((k) => `${s.topic}.${k}`), part: partOf(s.topic),
    points: s.points, difficulty: 3, stem: s.stem, media: { kind: 'scene', description: s.scene },
    explanation: s.explanation, sources: sourcesFrom(s.explanation), format: 'choice', options: optionsFrom(s.options)
  });
}

fs.mkdirSync(path.join(out, 'questions'), { recursive: true });
const write = (file, data) => fs.writeFileSync(path.join(out, file), JSON.stringify(data, null, 2) + '\n');
write('meta.json', { version: '0.1.0', legalStatus: '2026-12-01' });
write('topics.json', TOPICS);
write('objectives.json', objectives);
for (const [topic, qs] of Object.entries(byTopic)) write(`questions/${topic}.json`, qs);

const total = Object.values(byTopic).reduce((s, q) => s + q.length, 0);
console.log(`${total} Fragen, ${objectives.length} Lernziele, ${TOPICS.length} Themen geschrieben nach ${path.relative(root, out)}`);
