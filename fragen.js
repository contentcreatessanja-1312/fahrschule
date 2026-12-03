/* Fragen für die Theorieprüfung Klasse B – eigene Formulierungen, Stand Dezember 2026.
   Rechtsgrundlagen: StVO, StVG, FeV, StVZO in der 2026 geltenden Fassung.
   Format: Antworten mit führendem "+" sind richtig. Es können mehrere richtig sein.
   Neue Fragen einfach anhängen: die ID entsteht aus dem Fragetext. */

const THEMEN = {
  gef: { name: 'Gefahrenlehre', k: 'G' },
  ver: { name: 'Verhalten im Verkehr', k: 'G' },
  vor: { name: 'Vorfahrt & Vorrang', k: 'G' },
  zei: { name: 'Zeichen, Ampeln & Markierungen', k: 'G' },
  umw: { name: 'Umweltschutz', k: 'G' },
  tec: { name: 'Technik & Sicherheit', k: 'G' },
  eig: { name: 'Eignung: Alkohol, Drogen, Probezeit', k: 'G' },
  aut: { name: 'Autobahn, Landstraße & Tempo', k: 'Z' },
  kla: { name: 'Klasse B: Fahrzeug, Ladung, Anhänger', k: 'Z' }
};

const FRAGEN = [];
function q(t, p, s, frage, antw, erkl) { FRAGEN.push({ t, p, s, q: frage, a: antw, e: erkl }); }
function n(t, p, s, frage, wert, einheit, erkl) { FRAGEN.push({ t, p, s, q: frage, n: wert, u: einheit, e: erkl }); }

/* ───────────── Gefahrenlehre ───────────── */
q('gef', 5, '', 'Am Fahrbahnrand spielen Kinder mit einem Ball. Womit müssen Sie rechnen?',
  ['+Ein Kind läuft unvermittelt auf die Fahrbahn', '+Der Ball rollt auf die Straße und ein Kind rennt hinterher', 'Die Kinder achten auf den Verkehr und bleiben stehen'],
  'Kinder schätzen Geschwindigkeiten und Entfernungen schlecht ein und handeln spontan. Gegenüber Kindern gilt besondere Vorsicht: Geschwindigkeit verringern und bremsbereit sein (§ 3 Abs. 2a StVO).');
q('gef', 5, '', 'Vor Ihnen rollt plötzlich ein Ball auf die Fahrbahn. Was tun Sie?',
  ['+Sofort bremsen und mit einem nachlaufenden Kind rechnen', 'Hupen und mit gleicher Geschwindigkeit weiterfahren', 'Dem Ball ausweichen, ohne langsamer zu werden'],
  'Hinter einem Ball folgt oft ein Kind. Bremsen und anhaltebereit bleiben ist die einzige sichere Reaktion.');
q('gef', 5, '', 'Ein Schulbus hält mit eingeschaltetem Warnblinklicht an einer Haltestelle. Wie verhalten Sie sich?',
  ['+Nur mit Schrittgeschwindigkeit vorbeifahren', '+So viel Abstand halten, dass Fahrgäste nicht gefährdet werden, und wenn nötig warten', 'Zügig mit 30 km/h vorbeifahren, damit die Stelle schnell frei ist'],
  '§ 20 Abs. 4 StVO: An Linien- und Schulbussen, die an Haltestellen mit Warnblinklicht halten, darf nur mit Schrittgeschwindigkeit und so vorbeigefahren werden, dass Fahrgäste nicht gefährdet werden. Wenn nötig, muss man warten.');
q('gef', 5, '', 'Auf der Gegenseite derselben Fahrbahn hält ein Linienbus mit Warnblinklicht an einer Haltestelle. Was gilt für Sie?',
  ['+Auch ich darf nur mit Schrittgeschwindigkeit vorbeifahren', '+Ich muss mit Fahrgästen rechnen, die vor oder hinter dem Bus die Fahrbahn überqueren', 'Für den Gegenverkehr gilt keine besondere Regel'],
  'Die Schrittgeschwindigkeit an haltenden Bussen mit Warnblinklicht gilt ausdrücklich auch für den Gegenverkehr auf derselben Fahrbahn (§ 20 Abs. 4 StVO).');
q('gef', 4, '', 'Ein Linienbus nähert sich mit eingeschaltetem Warnblinklicht einer Haltestelle. Was ist richtig?',
  ['+Sie dürfen ihn nicht überholen', 'Sie dürfen ihn überholen, wenn Sie dabei zügig fahren', 'Sie müssen hinter ihm sofort anhalten, auch wenn er noch fährt'],
  '§ 20 Abs. 3 StVO: Linien- und Schulbusse, die sich mit eingeschaltetem Warnblinklicht einer Haltestelle nähern, dürfen nicht überholt werden.');
q('gef', 4, '', 'Innerorts will ein Linienbus von einer gekennzeichneten Haltestelle abfahren und blinkt. Was müssen Sie tun?',
  ['+Ihm das Abfahren ermöglichen und wenn nötig warten', 'Zügig vorbeifahren, da der fließende Verkehr Vorrang hat', 'Hupen, um auf sich aufmerksam zu machen'],
  '§ 20 Abs. 5 StVO: Linien- und Schulbussen ist das Abfahren von gekennzeichneten Haltestellen zu ermöglichen. Wenn nötig, müssen andere warten.');
q('gef', 4, '', 'Eine ältere Person überquert langsam die Fahrbahn vor Ihnen. Wie verhalten Sie sich?',
  ['+Geduldig warten, bis sie die Fahrbahn verlassen hat', '+Damit rechnen, dass sie unsicher reagiert oder stehen bleibt', 'Durch Hupen zur Eile auffordern'],
  'Ältere Menschen sehen, hören oder reagieren oft langsamer. Gegenüber älteren und hilfsbedürftigen Menschen gilt dieselbe besondere Vorsicht wie gegenüber Kindern (§ 3 Abs. 2a StVO).');
n('gef', 4, '', 'Welchen seitlichen Abstand müssen Sie innerorts mindestens einhalten, wenn Sie einen Radfahrer überholen?', 1.5, 'm',
  '§ 5 Abs. 4 StVO: Beim Überholen von Radfahrenden, zu Fuß Gehenden und Elektrokleinstfahrzeugen (E-Scooter) gilt innerorts ein Mindestabstand von 1,5 m.');
n('gef', 4, '', 'Welchen seitlichen Abstand müssen Sie außerorts mindestens einhalten, wenn Sie einen E-Scooter überholen?', 2, 'm',
  '§ 5 Abs. 4 StVO: Außerorts beträgt der Mindestabstand beim Überholen von Radfahrenden, zu Fuß Gehenden und E-Scootern 2 m.');
q('gef', 4, '', 'Sie können einen Radfahrer wegen Gegenverkehrs nicht mit dem vorgeschriebenen Seitenabstand überholen. Was tun Sie?',
  ['+Hinter dem Radfahrer bleiben, bis ausreichend Platz ist', 'Mit knappem Abstand überholen, wenn der Radfahrer weit rechts fährt', 'Hupen, damit der Radfahrer Platz macht'],
  'Der Mindestabstand ist Pflicht. Reicht der Platz nicht, darf nicht überholt werden.');
q('gef', 4, '', 'Ein Radfahrer vor Ihnen fährt auf ein parkendes Auto zu. Womit müssen Sie rechnen?',
  ['+Er weicht nach links aus, möglicherweise ohne Handzeichen', '+Eine Autotür des parkenden Fahrzeugs könnte sich öffnen und er muss ausweichen', 'Er hält an, bis der Weg frei ist'],
  'Radfahrende müssen Hindernissen ausweichen. Rechnen Sie damit, halten Sie Abstand und überholen Sie nur mit dem vorgeschriebenen Seitenabstand.');
q('gef', 4, '', 'Sie haben am rechten Fahrbahnrand geparkt und wollen aussteigen. Was ist richtig?',
  ['+Vor dem Öffnen der Tür in den Spiegel und über die Schulter nach hinten schauen', '+Die Tür mit der rechten Hand öffnen, das erleichtert den Schulterblick', 'Die Tür zügig öffnen, Radfahrer müssen ausweichen'],
  '§ 14 Abs. 1 StVO: Beim Ein- und Aussteigen muss eine Gefährdung anderer ausgeschlossen sein. Der „holländische Griff“ dreht den Oberkörper automatisch zum Schulterblick.');
q('gef', 4, '', 'Was verlängert Ihre Reaktionszeit?',
  ['+Müdigkeit', '+Alkohol und Medikamente', '+Ablenkung, zum Beispiel durch Bedienen des Navis', 'Das Anlegen des Sicherheitsgurtes'],
  'Die Reaktionszeit beträgt im Normalfall etwa 1 Sekunde. Müdigkeit, Alkohol, Drogen, Medikamente und Ablenkung verlängern sie deutlich.');
q('gef', 3, '', 'Was ist der Reaktionsweg?',
  ['+Die Strecke, die das Fahrzeug zurücklegt, bevor die Bremse wirkt, also während der Reaktionszeit', 'Die Strecke vom Beginn der Bremswirkung bis zum Stillstand', 'Reaktionsweg und Bremsweg zusammen'],
  'Reaktionsweg: Weg während der Reaktionszeit, ungebremst. Bremsweg: ab Bremsbeginn bis Stillstand. Anhalteweg = Reaktionsweg + Bremsweg.');
n('gef', 3, '', 'Wie lang ist nach der Faustformel der Reaktionsweg bei 70 km/h?', 21, 'm',
  'Faustformel Reaktionsweg: (Geschwindigkeit ÷ 10) × 3. Bei 70 km/h: 7 × 3 = 21 m.');
n('gef', 3, '', 'Wie lang ist nach der Faustformel der normale Bremsweg bei 80 km/h?', 64, 'm',
  'Faustformel normaler Bremsweg: (Geschwindigkeit ÷ 10) × (Geschwindigkeit ÷ 10). Bei 80 km/h: 8 × 8 = 64 m.');
n('gef', 3, '', 'Wie lang ist nach der Faustformel der Anhalteweg bei 50 km/h und normaler Bremsung?', 40, 'm',
  'Reaktionsweg 5 × 3 = 15 m, Bremsweg 5 × 5 = 25 m. Anhalteweg = 15 m + 25 m = 40 m.');
n('gef', 3, '', 'Wie lang ist nach der Faustformel der Bremsweg bei einer Gefahrbremsung aus 100 km/h?', 50, 'm',
  'Bremsweg bei Gefahrbremsung: (Geschwindigkeit ÷ 10)² ÷ 2. Bei 100 km/h: 10 × 10 ÷ 2 = 50 m.');
n('gef', 3, '', 'Wie lang ist nach der Faustformel der Anhalteweg bei 100 km/h und Gefahrbremsung?', 80, 'm',
  'Reaktionsweg 10 × 3 = 30 m plus Bremsweg bei Gefahrbremsung 10 × 10 ÷ 2 = 50 m ergibt 80 m.');
q('gef', 4, '', 'Wie verändert sich der Bremsweg, wenn Sie die Geschwindigkeit verdoppeln?',
  ['+Er wird etwa viermal so lang', 'Er wird etwa doppelt so lang', 'Er bleibt gleich, nur der Reaktionsweg wächst'],
  'Der Bremsweg wächst mit dem Quadrat der Geschwindigkeit: doppelte Geschwindigkeit ergibt vierfachen Bremsweg.');
q('gef', 4, '', 'Wie schnell dürfen Sie grundsätzlich höchstens fahren?',
  ['+Nur so schnell, dass ich innerhalb der überschaubaren Strecke anhalten kann', 'So schnell, wie es das Schild erlaubt, unabhängig von der Sicht', 'So schnell, dass ich innerhalb der doppelten überschaubaren Strecke anhalten kann'],
  '§ 3 Abs. 1 StVO (Sichtfahrgebot): Man darf nur so schnell fahren, dass man innerhalb der übersehbaren Strecke halten kann. Höchstgeschwindigkeiten sind Obergrenzen, keine Sollwerte.');
q('gef', 4, '', 'Sie fahren auf einer schmalen Straße, auf der Gegenverkehr Sie gefährden könnte. Innerhalb welcher Strecke müssen Sie anhalten können?',
  ['+Innerhalb der Hälfte der übersehbaren Strecke', 'Innerhalb der gesamten übersehbaren Strecke', 'Innerhalb des Reaktionswegs'],
  '§ 3 Abs. 1 StVO: Auf Fahrbahnen, die so schmal sind, dass entgegenkommende Fahrzeuge gefährdet werden könnten, muss man innerhalb der Hälfte der übersehbaren Strecke halten können.');
q('gef', 4, '', 'An welchen Stellen müssen Sie bei Temperaturen um den Gefrierpunkt besonders mit Glätte rechnen?',
  ['+Auf Brücken', '+In Waldschneisen und an schattigen Stellen', 'In gut besonnten Ortsdurchfahrten'],
  'Brücken kühlen von unten und oben aus und frieren früher. Schattige Stellen und Waldschneisen tauen später auf.');
q('gef', 4, '', 'Ihr Fahrzeug gerät auf nasser Fahrbahn ins Aufschwimmen (Aquaplaning). Wie reagieren Sie?',
  ['+Auskuppeln bzw. Fuß vom Gas', '+Das Lenkrad gerade halten', 'Kräftig bremsen und gegenlenken'],
  'Bei Aquaplaning haben die Reifen keinen Kontakt zur Fahrbahn. Bremsen oder Lenken wirkt nicht und kann beim Wiederaufsetzen zum Schleudern führen.');
q('gef', 4, '', 'Was begünstigt Aquaplaning?',
  ['+Hohe Geschwindigkeit', '+Geringe Profiltiefe', '+Wassergefüllte Spurrillen', 'Ein hoher Reifendruck nach Herstellerangabe'],
  'Je schneller, je flacher das Profil und je mehr Wasser auf der Fahrbahn steht, desto eher schwimmt der Reifen auf.');
n('gef', 3, '', 'Wie schnell dürfen Sie höchstens fahren, wenn die Sichtweite durch Nebel weniger als 50 m beträgt?', 50, 'km/h',
  '§ 3 Abs. 1 StVO: Bei Sichtweite unter 50 m durch Nebel, Schneefall oder Regen höchstens 50 km/h, wenn nicht eine geringere Geschwindigkeit geboten ist. Das gilt auch auf der Autobahn.');
n('gef', 3, '', 'Wie groß ist normalerweise der Abstand zwischen zwei Leitpfosten?', 50, 'm',
  'Leitpfosten stehen in der Regel alle 50 m. Sie helfen, die Sichtweite bei Nebel einzuschätzen.');
q('gef', 4, '', 'Nachts steht ein Reh am Fahrbahnrand. Was tun Sie?',
  ['+Abblenden, hupen und bremsbereit langsamer fahren', '+Mit weiteren Tieren rechnen, die folgen', 'Fernlicht eingeschaltet lassen, damit das Tier geblendet stehen bleibt'],
  'Geblendetes Wild bleibt oft orientierungslos stehen oder läuft ins Licht. Abblenden und Hupen geben ihm die Chance zu fliehen. Wild tritt häufig in Gruppen auf.');
q('gef', 4, '', 'Ein Zusammenstoß mit einem großen Wildtier ist nicht mehr zu vermeiden. Was ist richtig?',
  ['+Kräftig bremsen und das Lenkrad festhalten', 'Ruckartig ausweichen, notfalls auf die Gegenfahrbahn', 'Gas geben, damit das Tier schneller über die Motorhaube rutscht'],
  'Riskante Ausweichmanöver führen oft zu schwereren Unfällen mit Gegenverkehr oder Bäumen. Geradeaus bremsen ist sicherer.');
q('gef', 4, '', 'Sie werden nachts vom Gegenverkehr geblendet. Wie verhalten Sie sich?',
  ['+Geschwindigkeit verringern und den Blick auf den rechten Fahrbahnrand richten', 'Selbst Fernlicht einschalten, um den anderen zu warnen', 'Schneller fahren, damit die Blendung kürzer dauert'],
  'Wer geblendet ist, fährt praktisch blind. Langsamer werden, notfalls anhalten. Der Blick zum rechten Fahrbahnrand hilft, die Spur zu halten.');
q('gef', 4, '', 'Wie durchfahren Sie eine Kurve richtig?',
  ['+Vor der Kurve die Geschwindigkeit verringern', '+In der Kurve nicht bremsen, sondern gleichmäßig fahren', 'Erst in der Kurve kräftig bremsen'],
  'Bremsen in der Kurve kann das Fahrzeug ausbrechen lassen, weil die Reifen nur begrenzt Kraft übertragen können.');
q('gef', 4, '', 'Warum sind Fußgänger in der Dunkelheit besonders gefährdet?',
  ['+Dunkel gekleidete Fußgänger werden oft erst sehr spät erkannt', '+Fußgänger glauben oft, sie würden gesehen, weil sie das Scheinwerferlicht sehen', 'Fußgänger dürfen nachts nicht auf der Fahrbahn gehen'],
  'Ein Scheinwerfer ist für Fußgänger gut sichtbar, sie selbst sind es oft nicht. Rechnen Sie nachts mit schlecht erkennbaren Personen.');
q('gef', 4, '', 'Vor Ihnen blinkt ein Lkw rechts und holt dafür nach links aus. Wie verhalten Sie sich?',
  ['+Nicht rechts an ihm vorbeifahren, sondern abwarten', 'Schnell rechts vorbeifahren, bevor er abbiegt', 'Hupen, damit er rechts bleibt'],
  'Lange Fahrzeuge brauchen Platz zum Abbiegen. Rechts daneben geraten Sie in den toten Winkel und können eingeklemmt werden.');
q('gef', 4, '', 'Warum werden Motorräder im Verkehr leicht übersehen oder falsch eingeschätzt?',
  ['+Ihre schmale Silhouette lässt Entfernung und Geschwindigkeit schwer einschätzen', '+Sie können durch andere Fahrzeuge oder Fahrzeugsäulen verdeckt sein', 'Motorräder dürfen nur mit Fernlicht fahren und blenden'],
  'Vor dem Abbiegen und Einfahren genau auf Zweiräder achten, auch im Spiegel und mit Schulterblick.');
q('gef', 5, '', 'Wann ist Überholen unzulässig?',
  ['+Bei unklarer Verkehrslage', '+Wenn entgegenkommender Verkehr behindert werden könnte', '+Wenn das vorausfahrende Fahrzeug selbst überholt', 'Wenn das vorausfahrende Fahrzeug langsamer als erlaubt fährt'],
  '§ 5 StVO: Überholen nur, wenn eine Behinderung des Gegenverkehrs ausgeschlossen ist, nie bei unklarer Verkehrslage. Wer gerade selbst überholt wird oder hinter einem Überholenden fährt, darf nicht ausscheren.');
q('gef', 4, '', 'Sie werden überholt. Was müssen Sie tun?',
  ['+Ich darf meine Geschwindigkeit nicht erhöhen', 'Ich muss stark bremsen', 'Ich muss sofort auf den Seitenstreifen ausweichen'],
  '§ 5 Abs. 6 StVO: Wer überholt wird, darf seine Geschwindigkeit nicht erhöhen. Bei Bedarf muss man langsamer werden, um das Wiedereinordnen zu ermöglichen.');
q('gef', 4, '', 'Wann darf rechts überholt werden?',
  ['+Ein Fahrzeug, das sich zum Linksabbiegen eingeordnet und das Abbiegen angekündigt hat', '+Schienenfahrzeuge, wenn die Schienen in der Fahrbahnmitte liegen', 'Jedes Fahrzeug, das auf der Landstraße zu langsam fährt'],
  '§ 5 Abs. 1 und 7 StVO: Grundsätzlich wird links überholt. Wer sich zum Linksabbiegen eingeordnet hat, ist rechts zu überholen; ebenso Schienenfahrzeuge (Ausnahmen u. a. in Einbahnstraßen).');
q('gef', 5, '', 'Bei stockendem Verkehr auf einer Autobahn nähern sich Fahrzeuge mit Blaulicht und Einsatzhorn. Was müssen Sie tun?',
  ['+Sofort freie Bahn schaffen', '+Erst weiterfahren, wenn die Einsatzfahrzeuge vorbei sind und keine weiteren folgen', 'Die Rettungsgasse erst bilden, wenn das Einsatzfahrzeug direkt hinter mir ist'],
  '§ 38 Abs. 1 StVO: Blaues Blinklicht zusammen mit Einsatzhorn ordnet an, sofort freie Bahn zu schaffen.');
q('gef', 4, '', 'Was bedeutet blaues Blinklicht allein, ohne Einsatzhorn?',
  ['+Es warnt vor einer Unfall- oder Gefahrenstelle oder einem geschlossenen Verband', 'Sie müssen sofort rechts anhalten', 'Es hat keine Bedeutung für andere'],
  '§ 38 Abs. 2 StVO: Blaues Blinklicht allein warnt, etwa an Unfall- und Einsatzstellen oder bei geschlossenen Verbänden. Freie Bahn ist nur bei Blaulicht mit Einsatzhorn zu schaffen.');
q('gef', 3, '', 'Wovor warnt gelbes Blinklicht, zum Beispiel an einem Müllfahrzeug oder Pannenfahrzeug?',
  ['+Vor Gefahren, etwa durch arbeitende Personen oder langsame Fahrzeuge', 'Es gibt dem Fahrzeug Vorfahrt', 'Es kündigt Blaulichtfahrzeuge an'],
  '§ 38 Abs. 3 StVO: Gelbes Blinklicht warnt vor Gefahren. Es gibt keine Sonderrechte.');
q('gef', 4, '', 'Im Herbst liegt nasses Laub auf der Fahrbahn. Was müssen Sie beachten?',
  ['+Der Bremsweg kann sich erheblich verlängern', '+Vorsichtig fahren, besonders in Kurven', 'Laub verbessert die Haftung der Reifen'],
  'Nasses Laub wirkt wie Schmierseife. Gleiches gilt für Erde, die landwirtschaftliche Fahrzeuge auf die Straße tragen.');
q('gef', 4, '', 'Es beginnt nach längerer Trockenheit zu regnen. Womit müssen Sie rechnen?',
  ['+Mit sehr glatter Fahrbahn durch eine Schmierschicht aus Staub, Gummiabrieb und Wasser', 'Mit besserer Haftung, weil die Fahrbahn gereinigt wird', 'Mit keinem Unterschied zur trockenen Fahrbahn'],
  'Der erste Regen löst Staub, Öl und Gummiabrieb zu einem rutschigen Film. Abstand vergrößern und langsamer fahren.');
q('gef', 4, '', 'Sie fahren an einer Reihe parkender Autos vorbei, zwischen denen Kinder stehen. Wie verhalten Sie sich?',
  ['+Geschwindigkeit verringern und bremsbereit sein', '+Möglichst viel Seitenabstand zu den parkenden Fahrzeugen halten', 'Hupen und weiterfahren'],
  'Zwischen parkenden Autos sind Kinder kaum zu sehen. Mehr Abstand verlängert die Zeit, die Ihnen bleibt, wenn ein Kind hervortritt.');
q('gef', 4, '', 'Ein Kind mit gelber Armbinde und drei schwarzen Punkten steht am Straßenrand. Was bedeutet das?',
  ['+Das Kind ist blind oder sehbehindert', 'Das Kind ist Schülerlotse', 'Das Kind darf die Fahrbahn nicht betreten'],
  'Gelbe Armbinde mit drei schwarzen Punkten oder ein weißer Langstock kennzeichnen blinde oder sehbehinderte Menschen. Besondere Rücksicht ist Pflicht.');
q('gef', 4, '', 'Was ist bei Fahrten mit hoher Geschwindigkeit zu beachten?',
  ['+Das Blickfeld wird enger (Tunnelblick)', '+Der Anhalteweg verlängert sich stark', 'Gefahren am Fahrbahnrand werden leichter erkannt'],
  'Mit steigender Geschwindigkeit nimmt das wahrgenommene Gesichtsfeld ab. Der Anhalteweg wächst überproportional.');

/* ───────────── Verhalten im Verkehr ───────────── */
q('ver', 3, '', 'Wo müssen Sie grundsätzlich fahren?',
  ['+Möglichst weit rechts', 'In der Mitte des Fahrstreifens, um Abstand zu Radfahrern zu halten', 'Auf dem linken Fahrstreifen, wenn er frei ist'],
  '§ 2 Abs. 2 StVO: Es ist möglichst weit rechts zu fahren, nicht nur bei Gegenverkehr, beim Überholtwerden, an Kuppen, in Kurven oder bei Unübersichtlichkeit.');
q('ver', 3, '', 'Innerorts gibt es für Ihre Richtung mehrere markierte Fahrstreifen. Was gilt für einen Pkw?',
  ['+Er darf den Fahrstreifen frei wählen', '+Er darf dann auch rechts schneller fahren als Fahrzeuge links', 'Er muss stets den rechten Fahrstreifen benutzen'],
  '§ 7 Abs. 3 StVO: Innerorts dürfen Kraftfahrzeuge bis 3,5 t auf Fahrbahnen mit mehreren markierten Fahrstreifen für eine Richtung den Fahrstreifen frei wählen. Dann darf rechts schneller gefahren werden als links.');
q('ver', 4, '', 'Ein Fahrstreifen endet, der Verkehr fließt nur noch einspurig weiter. Wann wechseln Sie beim Reißverschlussverfahren?',
  ['+Unmittelbar vor Beginn der Verengung', 'So früh wie möglich, sobald das Hinweisschild kommt', 'Erst nach der Verengung auf dem Seitenstreifen'],
  '§ 7 Abs. 4 StVO: Der Wechsel erfolgt abwechselnd, und zwar unmittelbar vor Beginn der Verengung.');
q('ver', 4, '', 'Wie müssen Sie sich bei einer Rettungsgasse auf einer Straße mit drei Fahrstreifen für Ihre Richtung verhalten?',
  ['+Die Gasse zwischen dem linken und dem mittleren Fahrstreifen bilden', '+Schon bei Schrittgeschwindigkeit oder Stillstand bilden, nicht erst beim Martinshorn', 'Die Gasse zwischen dem mittleren und dem rechten Fahrstreifen bilden'],
  '§ 11 Abs. 2 StVO: Auf Autobahnen und Außerortsstraßen mit mindestens zwei Fahrstreifen pro Richtung wird die Rettungsgasse zwischen dem äußerst linken und dem rechts daneben liegenden Fahrstreifen gebildet, sobald der Verkehr stockt.');
q('ver', 4, '', 'Die Ampel zeigt Grün, aber hinter der Kreuzung staut sich der Verkehr. Was tun Sie?',
  ['+Vor der Kreuzung warten, bis ich sie zügig räumen kann', 'In die Kreuzung einfahren, weil ich Grün habe', 'Einfahren und auf der Kreuzung warten'],
  '§ 11 Abs. 1 StVO: Auch bei Grün darf nicht in die Kreuzung eingefahren werden, wenn man dort im Stau warten müsste.');
n('ver', 3, '', 'Ab wie vielen Minuten Halten parken Sie, auch wenn Sie im Fahrzeug bleiben?', 3, 'Minuten',
  '§ 12 Abs. 2 StVO: Wer sein Fahrzeug verlässt oder länger als drei Minuten hält, der parkt.');
q('ver', 3, '', 'Was versteht man unter „Halten“?',
  ['+Eine gewollte Fahrtunterbrechung, die nicht durch die Verkehrslage oder eine Anordnung veranlasst ist', 'Jedes Anhalten an einer roten Ampel', 'Das Stehen im Stau'],
  'Wer an der Ampel oder im Stau steht, hält nicht im Sinne der StVO. Halten ist eine freiwillige Unterbrechung der Fahrt.');
n('ver', 3, '', 'Bis zu wie vielen Metern vor und hinter Kreuzungen und Einmündungen ist Parken grundsätzlich verboten (gemessen ab Schnittpunkt der Fahrbahnkanten)?', 5, 'm',
  '§ 12 Abs. 3 Nr. 1 StVO: 5 m vor und hinter Kreuzungen und Einmündungen. Ist rechts ein Radweg baulich angelegt, gilt vor der Kreuzung oder Einmündung 8 m.');
q('ver', 3, '', 'Rechts neben der Fahrbahn verläuft ein baulich angelegter Radweg. Wie weit vor einer Kreuzung dürfen Sie nicht parken?',
  ['+8 m', '5 m', '15 m'],
  '§ 12 Abs. 3 Nr. 1 StVO: Mit baulich angelegtem Radweg in Fahrtrichtung rechts gilt vor Kreuzungen und Einmündungen ein Parkverbot von 8 m, damit Radfahrende gesehen werden.');
n('ver', 3, '', 'Bis zu wie vielen Metern vor und hinter einem Haltestellenschild für Busse ist Parken verboten?', 15, 'm',
  'Erläuterung zu Zeichen 224 (Haltestelle): Bis zu je 15 m vor und hinter dem Zeichen darf nicht geparkt werden.');
q('ver', 4, '', 'Wo ist das Halten verboten?',
  ['+An engen und unübersichtlichen Straßenstellen', '+Im Bereich scharfer Kurven', '+Auf markierten Schutzstreifen für den Radverkehr', 'Vor einer Grundstückseinfahrt'],
  '§ 12 Abs. 1 StVO nennt u. a. enge und unübersichtliche Stellen, scharfe Kurven, Bahnübergänge, Feuerwehrzufahrten und Schutzstreifen für den Radverkehr. Vor Grundstückseinfahrten ist nur das Parken verboten.');
q('ver', 3, '', 'Wo ist das Parken verboten?',
  ['+Vor Grundstücksein- und -ausfahrten', '+Über Schachtdeckeln, wenn das Parken auf Gehwegen erlaubt ist', 'Auf einem Parkplatz mit Zeichen 314'],
  '§ 12 Abs. 3 StVO: Parkverbote u. a. vor Grundstücksein- und -ausfahrten, auf schmalen Fahrbahnen auch gegenüber, und über Schachtdeckeln, wenn auf dem Gehweg geparkt werden darf.');
n('ver', 3, '', 'Bis zu wie vielen Metern vor einem Fußgängerüberweg (Zebrastreifen) dürfen Sie nicht halten?', 5, 'm',
  'Erläuterung zu Zeichen 293: Auf dem Fußgängerüberweg sowie bis zu 5 m davor darf nicht gehalten werden.');
q('ver', 4, '', 'Was gilt an einem Fußgängerüberweg (Zebrastreifen)?',
  ['+Fußgängern, die erkennbar überqueren wollen, muss das Überqueren ermöglicht werden', '+Man darf nur mit mäßiger Geschwindigkeit heranfahren', '+Auf dem Überweg darf nicht überholt werden'],
  '§ 26 StVO: Fahrzeuge müssen Fußgängern das Überqueren ermöglichen, mäßig heranfahren und wenn nötig warten. Überholen ist an Fußgängerüberwegen verboten.');
q('ver', 4, '', 'Der Verkehr stockt so, dass Sie auf einem Fußgängerüberweg warten müssten. Was tun Sie?',
  ['+Vor dem Überweg warten', 'Auf den Überweg fahren, Fußgänger können um das Auto herumgehen', 'Den Überweg zum Wenden nutzen'],
  '§ 26 Abs. 2 StVO: Stockt der Verkehr, darf man nicht auf den Überweg fahren, wenn man dort warten müsste.');
q('ver', 3, '', 'Sie kommen um 9:10 Uhr an einem Parkplatz mit Parkscheibenpflicht an. Wie stellen Sie die Parkscheibe ein?',
  ['+Auf 9:30 Uhr', 'Auf 9:00 Uhr', 'Auf 9:10 Uhr'],
  '§ 13 Abs. 2 StVO: Die Parkscheibe wird auf den Strich der halben Stunde eingestellt, die der Ankunftszeit folgt.');
q('ver', 3, '', 'Wann dürfen Sie auf der linken Straßenseite parken?',
  ['+In Einbahnstraßen', '+Wenn rechts Schienen liegen', 'Immer, wenn links mehr Platz ist'],
  '§ 12 Abs. 4 StVO: Grundsätzlich wird rechts gehalten und geparkt. Links nur in Einbahnstraßen oder wenn rechts Schienen liegen.');
q('ver', 4, '', 'Sie fahren vom Fahrbahnrand an. Was müssen Sie beachten?',
  ['+Den Fahrtrichtungsanzeiger setzen', '+Eine Gefährdung anderer muss ausgeschlossen sein, daher Spiegel und Schulterblick', 'Der fließende Verkehr muss mich einordnen lassen'],
  '§ 10 StVO: Wer vom Fahrbahnrand anfährt, muss sich so verhalten, dass eine Gefährdung anderer ausgeschlossen ist, und das Anfahren ankündigen.');
q('ver', 4, '', 'Was gilt für das Rückwärtsfahren?',
  ['+Eine Gefährdung anderer muss ausgeschlossen sein', '+Wenn nötig, muss man sich einweisen lassen', 'Fußgänger müssen auf Rückwärtsfahrende achten'],
  '§ 9 Abs. 5 StVO: Beim Rückwärtsfahren, Wenden sowie beim Ein- und Ausfahren muss die Gefährdung anderer ausgeschlossen sein; wenn nötig, einweisen lassen.');
q('ver', 3, '', 'Wann dürfen Sie innerorts hupen?',
  ['+Wenn ich mich oder andere gefährdet sehe', 'Um langsamere Fahrer zum Weiterfahren aufzufordern', 'Zur Begrüßung von Bekannten'],
  '§ 16 Abs. 1 StVO: Schallzeichen nur, wer außerorts überholt oder wer sich oder andere gefährdet sieht.');
q('ver', 3, '', 'Wie dürfen Sie außerorts ein Überholen ankündigen?',
  ['+Mit kurzem Hupen', '+Mit kurzer Lichthupe', 'Mit Dauerhupe'],
  '§ 16 Abs. 1 StVO: Außerorts darf das Überholen mit Schall- oder Leuchtzeichen angekündigt werden.');
q('ver', 4, '', 'Wann müssen Sie auch am Tag mit Abblendlicht fahren?',
  ['+Wenn Nebel, Schneefall oder Regen die Sicht erheblich behindern', '+In Tunneln', 'Nur auf Autobahnen'],
  '§ 17 Abs. 3 StVO und Zeichen 327 (Tunnel): Bei erheblicher Sichtbehinderung und in Tunneln ist Abblendlicht einzuschalten. Tagfahrlicht reicht dann nicht.');
q('ver', 3, '', 'Wann dürfen Sie die Nebelschlussleuchte einschalten?',
  ['+Nur wenn durch Nebel die Sichtweite unter 50 m liegt', 'Bei jedem starken Regen', 'Immer in der Dämmerung'],
  '§ 17 Abs. 3 StVO: Nebelschlussleuchten nur bei Nebel mit Sichtweite unter 50 m. Bei Regen blenden sie Nachfolgende.');
q('ver', 3, '', 'Dürfen Sie nur mit Standlicht fahren?',
  ['+Nein, Standlicht reicht zum Fahren nicht', 'Ja, innerorts bei Straßenbeleuchtung', 'Ja, bei Nebel'],
  '§ 17 Abs. 2 StVO: Mit Begrenzungsleuchten (Standlicht) allein darf nicht gefahren werden.');
q('ver', 4, '', 'Wann müssen Sie vom Fernlicht abblenden?',
  ['+Bei Gegenverkehr', '+Wenn ich dicht hinter einem anderen Fahrzeug fahre', '+Wenn Fußgänger oder Radfahrer auf der Fahrbahn geblendet würden'],
  '§ 17 Abs. 2 StVO: Abzublenden ist rechtzeitig, wenn ein Fahrzeug entgegenkommt oder mit geringem Abstand vorausfährt und wenn andere geblendet würden.');
q('ver', 5, '', 'Was gilt für die Benutzung eines Smartphones während der Fahrt?',
  ['+Es darf weder aufgenommen noch gehalten werden', '+Eine Bedienung ist nur per Sprachsteuerung oder mit kurzer Blickzuwendung erlaubt, wenn es in einer Halterung steckt', 'Beim Halt an der Ampel mit Start-Stopp-Automatik darf es in die Hand genommen werden'],
  '§ 23 Abs. 1a StVO. Ausnahme nur bei stehendem Fahrzeug mit vollständig ausgeschaltetem Motor. Das Abschalten durch Start-Stopp-Automatik zählt ausdrücklich nicht.');
q('ver', 4, '', 'Bis zu welchem Alter bzw. welcher Größe müssen Kinder im Auto in einem geeigneten Kindersitz gesichert werden?',
  ['+Bis zum vollendeten 12. Lebensjahr, wenn sie kleiner als 150 cm sind', 'Bis zum 6. Geburtstag', 'Nur bis 100 cm Körpergröße'],
  '§ 21 Abs. 1a StVO: Kinder unter 12 Jahren, die kleiner als 150 cm sind, dürfen nur mit geeigneter Rückhalteeinrichtung befördert werden.');
q('ver', 5, '', 'Sie wollen einen rückwärtsgerichteten Kindersitz auf dem Beifahrersitz befestigen. Was ist Voraussetzung?',
  ['+Der Beifahrerairbag muss deaktiviert sein', 'Der Sitz muss ganz nach vorne geschoben sein', 'Nichts, Airbags schützen auch Kinder'],
  '§ 21 Abs. 1a StVO: Rückwärtsgerichtete Kindersitze dürfen auf Sitzen mit aktivem Frontairbag nicht verwendet werden. Der auslösende Airbag kann das Kind tödlich verletzen.');
q('ver', 4, '', 'Sie haben einen Unfall mit Sachschaden verursacht. Was müssen Sie tun?',
  ['+Anhalten und die Unfallstelle absichern', '+Feststellungen zu meiner Person und meinem Fahrzeug ermöglichen', 'Weiterfahren, wenn der Schaden gering erscheint'],
  '§ 34 StVO und § 142 StGB: Wer sich unerlaubt vom Unfallort entfernt, macht sich strafbar. Ist niemand da, muss man angemessen warten und den Unfall sonst unverzüglich melden.');
q('ver', 4, '', 'Wie sichern Sie eine Unfall- oder Pannenstelle innerorts ab?',
  ['+Warnblinklicht einschalten', '+Warnweste anziehen und Warndreieck etwa 50 m vorher aufstellen', 'Das Warndreieck direkt hinter das Fahrzeug stellen'],
  'Als Richtwerte gelten: innerorts etwa 50 m, außerorts etwa 100 m, auf Autobahnen etwa 200 m. Vor Kurven und Kuppen früher aufstellen.');
q('ver', 3, '', 'Was müssen Sie vor dem Abbiegen tun?',
  ['+Rechtzeitig und deutlich blinken', '+Rechtzeitig einordnen', '+Unmittelbar vor dem Abbiegen auf den nachfolgenden Verkehr achten (Spiegel, Schulterblick)'],
  '§ 9 Abs. 1 StVO: Abbiegen ist rechtzeitig und deutlich anzukündigen. Vor dem Einordnen und nochmals vor dem Abbiegen ist auf den nachfolgenden Verkehr zu achten.');
q('ver', 3, '', 'Wie biegen Sie nach links ab, wenn kein Fahrstreifen dafür markiert ist?',
  ['+Ich ordne mich bis zur Mitte bzw. zur Fahrstreifenbegrenzung ein', 'Ich bleibe ganz rechts und biege aus dem Stand ab', 'Ich fahre auf die Gegenfahrbahn vor'],
  '§ 9 Abs. 1 StVO: Linksabbieger ordnen sich bis zur Mitte ein, auf Einbahnstraßen möglichst weit links.');
q('ver', 4, '', 'Ein entgegenkommendes Fahrzeug will ebenfalls links abbiegen. Wie biegen Sie in der Regel ab?',
  ['+Voreinander (tangential), sofern die Kreuzung oder Verkehrslage nichts anderes erfordert', 'Hintereinander, erst nachdem wir aneinander vorbeigefahren sind', 'Wer zuerst blinkt, darf zuerst fahren, der andere wartet'],
  '§ 9 Abs. 4 StVO: Einander entgegenkommende Linksabbieger biegen voreinander ab, außer die Verkehrslage oder die Kreuzung erfordert es anders.');
q('ver', 4, '', 'Wann dürfen Sie wenden?',
  ['+Wenn eine Gefährdung anderer Verkehrsteilnehmer ausgeschlossen ist', 'Immer, wenn eine durchgezogene Linie fehlt', 'Auf der Autobahn, wenn kein Verkehr ist'],
  '§ 9 Abs. 5 StVO: Beim Wenden muss die Gefährdung anderer ausgeschlossen sein. Auf Autobahnen und Kraftfahrstraßen ist Wenden verboten.');
q('ver', 3, '', 'Wie gehen Sie mit einem Fahrradfahrer um, der in einer Fahrradstraße fährt?',
  ['+Kraftfahrzeuge dürfen die Fahrradstraße nur benutzen, wenn ein Zusatzzeichen es erlaubt', '+Es gilt höchstens 30 km/h und Radfahrende dürfen nebeneinander fahren', 'Radfahrende müssen auf Kraftfahrzeuge Rücksicht nehmen und rechts fahren'],
  'Zeichen 244.1: Anderer Fahrzeugverkehr nur mit Zusatzzeichen, höchstens 30 km/h, Radverkehr darf weder gefährdet noch behindert werden, Nebeneinanderfahren ist erlaubt.');
q('ver', 4, '', 'Sie wollen einen Schutzstreifen für Radfahrer (gestrichelte Linie) befahren. Was gilt?',
  ['+Nur bei Bedarf, ohne Radfahrende zu gefährden', '+Halten auf dem Schutzstreifen ist verboten', 'Er ist für Autos ein normaler Parkstreifen'],
  'Schutzstreifen (Zeichen 340) dürfen Kraftfahrzeuge nur bei Bedarf überfahren, Radverkehr darf nicht gefährdet werden. Seit 2020 gilt dort ein Halteverbot.');
q('ver', 4, '', 'Was gilt in einem verkehrsberuhigten Bereich (Zeichen 325.1)?',
  ['+Schrittgeschwindigkeit', '+Fußgänger dürfen die Straße in ganzer Breite benutzen, Kinderspiele sind erlaubt', '+Parken nur auf gekennzeichneten Flächen, außer zum Ein- und Aussteigen oder Be- und Entladen', 'Fußgänger müssen Fahrzeugen Platz machen'],
  'Erläuterung zu Zeichen 325.1: Schrittgeschwindigkeit, Fußgänger dürfen weder gefährdet noch behindert werden, wenn nötig ist zu warten.');
q('ver', 4, '', 'Ein Rettungsdienst hält mit Blaulicht am Fahrbahnrand. Was ist richtig?',
  ['+Langsam und mit großem Abstand vorbeifahren', '+Mit Personen auf der Fahrbahn rechnen', 'Anhalten, um zu filmen, falls Hilfe gebraucht wird'],
  'Blaulicht ohne Horn warnt vor einer Einsatzstelle. Gaffen und Fotografieren behindern die Rettung und sind strafbar, wenn Hilfe behindert wird.');
q('ver', 4, '', 'Wie verhalten Sie sich an einer Straßenbahnhaltestelle ohne Verkehrsinsel, an der Fahrgäste ein- und aussteigen?',
  ['+Rechts nur mit Schrittgeschwindigkeit und mit ausreichendem Abstand vorbeifahren', '+Wenn nötig warten', 'Zügig links vorbeifahren'],
  '§ 20 Abs. 2 StVO: An Haltestellen ohne Insel, an denen Fahrgäste ein- oder aussteigen, darf rechts nur mit Schrittgeschwindigkeit und so vorbeigefahren werden, dass Fahrgäste nicht gefährdet werden. Wenn nötig: warten.');
q('ver', 3, '', 'Wie müssen Sie sich gegenüber Reitern und Tieren auf der Straße verhalten?',
  ['+Langsam und mit großem Abstand vorbeifahren', '+Nicht hupen, um die Tiere nicht zu erschrecken', 'Möglichst schnell vorbeifahren'],
  'Tiere reagieren schreckhaft und unberechenbar. Lärm und knappe Abstände sind gefährlich.');
q('ver', 4, '', 'Sie wollen in eine Grundstückseinfahrt einbiegen und müssen dabei einen Gehweg überqueren. Was gilt?',
  ['+Fußgänger auf dem Gehweg haben Vorrang', 'Ich habe Vorrang, weil ich auf der Fahrbahn komme', 'Fußgänger müssen stehen bleiben, sobald ich blinke'],
  '§ 9 Abs. 5 und § 10 StVO: Beim Ein- und Ausfahren aus Grundstücken muss eine Gefährdung anderer ausgeschlossen sein. Fußgänger auf dem Gehweg gehen vor.');
q('ver', 4, '', 'Sie haben einen Unfall beobachtet, Menschen sind verletzt. Was ist Ihre Pflicht?',
  ['+Erste Hilfe leisten, soweit zumutbar', '+Den Notruf 112 wählen oder wählen lassen', 'Weiterfahren, weil schon andere angehalten haben'],
  'Unterlassene Hilfeleistung ist strafbar (§ 323c StGB). Reihenfolge: absichern, Notruf, Erste Hilfe.');

/* ───────────── Vorfahrt & Vorrang ───────────── */
q('vor', 5, 'z102', 'Sie nähern sich einer Kreuzung mit diesem Zeichen. Was gilt?',
  ['+Fahrzeuge, die von rechts kommen, haben Vorfahrt', 'Ich habe Vorfahrt vor allen anderen', 'Wer zuerst an der Kreuzung ist, fährt zuerst'],
  'Zeichen 102 kündigt eine Kreuzung oder Einmündung mit Vorfahrt von rechts an (§ 8 Abs. 1 StVO).');
q('vor', 5, '', 'An einer Kreuzung ohne Verkehrszeichen und ohne Ampel kommt von rechts ein Fahrzeug. Was gilt?',
  ['+Es hat Vorfahrt, ich muss warten', 'Ich habe Vorfahrt, weil ich auf der breiteren Straße fahre', 'Ich habe Vorfahrt, weil ich schneller bin'],
  '§ 8 Abs. 1 StVO: An Kreuzungen und Einmündungen hat Vorfahrt, wer von rechts kommt. Die Breite oder der Belag der Straße spielt keine Rolle.');
q('vor', 5, '', 'Gilt „rechts vor links“ auch an einer Einmündung (T-Kreuzung) ohne Verkehrszeichen?',
  ['+Ja, auch an Einmündungen hat Vorfahrt, wer von rechts kommt', 'Nein, an Einmündungen hat immer die durchgehende Straße Vorfahrt', 'Nur, wenn die einmündende Straße asphaltiert ist'],
  '§ 8 Abs. 1 StVO gilt für Kreuzungen und Einmündungen gleichermaßen.');
q('vor', 5, '', 'Sie kommen aus einem Feldweg und wollen in eine Straße einbiegen. Was gilt?',
  ['+Ich muss allen auf der Straße die Vorfahrt lassen', 'Rechts vor links gilt auch für mich', 'Ich habe Vorfahrt, wenn ich von rechts komme'],
  '§ 8 Abs. 1 StVO: Wer aus einem Feld- oder Waldweg auf eine andere Straße kommt, hat keine Vorfahrt.');
q('vor', 5, '', 'Sie fahren aus einer Grundstücksausfahrt oder von einem Parkplatz auf die Straße. Was gilt?',
  ['+Ich muss mich so verhalten, dass eine Gefährdung anderer ausgeschlossen ist', '+Ich muss auch Fußgänger auf dem Gehweg durchgehen lassen', 'Rechts vor links gilt, wenn ich von rechts komme'],
  '§ 10 StVO: Wer aus einem Grundstück, einem Parkplatz, einem verkehrsberuhigten Bereich oder über einen abgesenkten Bordstein einfährt, muss die Gefährdung anderer ausschließen.');
q('vor', 5, '', 'Sie verlassen einen verkehrsberuhigten Bereich. Wer hat Vorrang?',
  ['+Der Verkehr auf der Straße, auf die ich einfahre', 'Ich, wenn ich von rechts komme', 'Wer zuerst da war'],
  '§ 10 StVO: Beim Ausfahren aus einem verkehrsberuhigten Bereich ist eine Gefährdung anderer auszuschließen. Rechts vor links gilt nicht.');
q('vor', 5, 'z205', 'Was bedeutet dieses Zeichen?',
  ['+Vorfahrt gewähren', '+Ich darf nur weiterfahren, wenn ich den Verkehr auf der Vorfahrtstraße nicht gefährde oder behindere', 'Ich muss in jedem Fall anhalten'],
  'Zeichen 205: Vorfahrt gewähren. Ein vollständiges Anhalten ist nur nötig, wenn Verkehr auf der Vorfahrtstraße kommt.');
q('vor', 5, 'z206', 'Was müssen Sie an diesem Zeichen tun?',
  ['+Anhalten, auch wenn die Straße frei ist', '+Vorfahrt gewähren', 'Nur anhalten, wenn Verkehr kommt'],
  'Zeichen 206: Halt. Vorfahrt gewähren. Angehalten wird an der Haltlinie, fehlt sie, dort, wo die Straße eingesehen werden kann.');
q('vor', 5, 'z301', 'Was bedeutet dieses Zeichen?',
  ['+Ich habe an der nächsten Kreuzung oder Einmündung Vorfahrt', 'Ich habe ab hier auf der ganzen Straße Vorfahrt', 'Ich muss an der nächsten Kreuzung Vorfahrt gewähren'],
  'Zeichen 301: Vorfahrt an der nächsten Kreuzung oder Einmündung. Danach gelten wieder die allgemeinen Regeln.');
q('vor', 5, 'z306', 'Was bedeutet dieses Zeichen?',
  ['+Ich befinde mich auf einer Vorfahrtstraße', '+Ich habe an den folgenden Kreuzungen Vorfahrt, bis ein anderes Zeichen etwas anderes regelt', 'An der nächsten Kreuzung gilt rechts vor links'],
  'Zeichen 306: Vorfahrtstraße. Sie gilt bis Zeichen 307 oder bis eine Ampel oder ein anderes Vorfahrtszeichen sie unterbricht.');
q('vor', 5, 'z307', 'Was bedeutet dieses Zeichen?',
  ['+Die Vorfahrtstraße endet', 'Ich habe ab hier immer Vorfahrt', 'Ab hier gilt ein Überholverbot'],
  'Zeichen 307: Ende der Vorfahrtstraße. Danach gelten wieder die allgemeinen Vorfahrtregeln, wenn nichts anderes beschildert ist.');
q('vor', 5, '', 'Sie fahren auf einer Vorfahrtstraße, die nach links abknickt, und folgen ihr. Was müssen Sie tun?',
  ['+Den Fahrtrichtungsanzeiger nach links setzen', '+Auf Fußgänger achten, die die Straße überqueren', 'Nicht blinken, weil ich der Straße nur folge'],
  'Wer dem Verlauf einer abknickenden Vorfahrtstraße folgt, muss die Richtungsänderung anzeigen (Zusatzzeichen zu Zeichen 306).');
q('vor', 5, '', 'Sie wollen links abbiegen, ein entgegenkommendes Fahrzeug fährt geradeaus. Wer muss warten?',
  ['+Ich muss das entgegenkommende Fahrzeug durchfahren lassen', 'Das entgegenkommende Fahrzeug muss warten', 'Wer zuerst die Kreuzung erreicht, darf fahren'],
  '§ 9 Abs. 3 StVO: Wer abbiegen will, muss entgegenkommende Fahrzeuge durchfahren lassen.');
q('vor', 5, '', 'Sie wollen rechts abbiegen. Neben Ihnen fährt auf einem Radweg ein Radfahrer geradeaus. Was gilt?',
  ['+Der Radfahrer hat Vorrang', '+Ich muss vor dem Abbiegen in den Spiegel und über die Schulter schauen', 'Ich habe Vorrang, weil ich auf der Fahrbahn fahre'],
  '§ 9 Abs. 3 StVO: Abbiegende müssen Radfahrende auf oder neben der Fahrbahn in gleicher Richtung durchfahren lassen.');
q('vor', 5, '', 'Sie biegen rechts ab. Fußgänger überqueren die Straße, in die Sie einbiegen. Was müssen Sie tun?',
  ['+Besondere Rücksicht nehmen und wenn nötig warten', 'Hupen, damit sie schneller gehen', 'Zwischen den Fußgängern durchfahren'],
  '§ 9 Abs. 3 StVO: Auf zu Fuß Gehende ist beim Abbiegen besondere Rücksicht zu nehmen; wenn nötig, muss gewartet werden.');
q('vor', 5, '', 'Sie wollen links abbiegen. In gleicher Richtung neben Ihnen fährt eine Straßenbahn. Was gilt?',
  ['+Ich muss die Straßenbahn durchfahren lassen', 'Die Straßenbahn muss warten, weil ich zuerst abbiege', 'Ich darf vor der Straßenbahn abbiegen, wenn ich blinke'],
  '§ 9 Abs. 3 StVO: Schienenfahrzeuge in gleicher Richtung müssen Abbiegende durchfahren lassen.');
q('vor', 5, '', 'An einer Kreuzung regelt ein Polizeibeamter den Verkehr, obwohl die Ampel in Betrieb ist. Wonach richten Sie sich?',
  ['+Nach den Zeichen des Polizeibeamten', 'Nach der Ampel', 'Nach den Vorfahrtschildern'],
  '§ 36 und § 37 StVO: Weisungen von Polizeibeamten gehen allen anderen Anordnungen und Regeln vor. Danach folgen Ampeln, dann Verkehrszeichen, dann die allgemeinen Regeln.');
q('vor', 5, '', 'Ein Polizeibeamter zeigt Ihnen die Brust oder den Rücken. Was bedeutet das?',
  ['+Halt, so wie bei Rot', 'Freie Fahrt, so wie bei Grün', 'Achtung, so wie bei Gelb'],
  '§ 36 StVO: Wer dem Beamten frontal oder vom Rücken her gegenübersteht, muss halten. Wer ihn seitlich sieht, darf fahren.');
q('vor', 4, '', 'Ein Polizeibeamter hebt einen Arm senkrecht nach oben. Was bedeutet das?',
  ['+Vor der Kreuzung auf das nächste Zeichen warten, wie bei Gelb', 'Alle dürfen weiterfahren', 'Nur Linksabbieger dürfen fahren'],
  '§ 36 Abs. 2 StVO: Das Hochheben eines Arms bedeutet „Vor der Kreuzung auf das nächste Zeichen warten“. Wer schon in der Kreuzung ist, fährt weiter.');
q('vor', 5, '', 'An einer Kreuzung ist die Ampel ausgefallen. Was gilt?',
  ['+Die dort aufgestellten Verkehrszeichen regeln die Vorfahrt', '+Sind keine Zeichen vorhanden, gilt rechts vor links', 'Wer auf der breiteren Straße fährt, hat Vorfahrt'],
  'Ist eine Lichtzeichenanlage aus oder blinkt nur gelb, gelten die Vorfahrtszeichen. Gibt es keine, gilt § 8 Abs. 1 StVO: rechts vor links.');
q('vor', 5, 'z720', 'An der Ampel leuchtet Rot. Rechts daneben ist dieses Schild angebracht. Was gilt?',
  ['+Ich darf nach dem Anhalten rechts abbiegen, wenn eine Behinderung oder Gefährdung anderer ausgeschlossen ist', '+Ich muss vorher an der Haltlinie anhalten', 'Ich darf ohne anzuhalten rechts abbiegen'],
  'Grünpfeil (Zeichen 720, § 37 Abs. 2 StVO): Erst anhalten, dann rechts abbiegen, nur aus dem rechten Fahrstreifen. Fußgänger und Fahrzeuge der freigegebenen Richtungen dürfen weder behindert noch gefährdet werden.');
q('vor', 5, '', 'Was gilt für Fahrzeuge im Kreisverkehr, der mit „Kreisverkehr“ (Zeichen 215) und „Vorfahrt gewähren“ (Zeichen 205) beschildert ist?',
  ['+Der Verkehr auf der Kreisfahrbahn hat Vorfahrt', '+Beim Hineinfahren wird nicht geblinkt, beim Hinausfahren muss geblinkt werden', 'Auf der Kreisfahrbahn darf gehalten werden'],
  '§ 9a StVO: Im Kreisverkehr ist das Halten auf der Kreisfahrbahn verboten, das Blinken beim Einfahren unzulässig und beim Ausfahren Pflicht.');
q('vor', 5, 'z201', 'Was bedeutet dieses Zeichen?',
  ['+Schienenfahrzeuge haben Vorrang', '+Ich muss vor dem Zeichen warten, wenn ein Schienenfahrzeug naht', 'Ich darf vor dem Bahnübergang noch schnell überholen'],
  'Zeichen 201 (Andreaskreuz): Bahnübergang. Schienenfahrzeuge haben Vorrang (§ 19 StVO). Man muss sich mit mäßiger Geschwindigkeit nähern.');
q('vor', 5, '', 'An einem Bahnübergang blinkt rotes Licht, die Schranken sind noch offen. Was tun Sie?',
  ['+Vor dem Andreaskreuz bzw. der Haltlinie warten', 'Schnell über die Gleise fahren, bevor die Schranken schließen', 'Nur anhalten, wenn ein Zug zu sehen ist'],
  '§ 19 Abs. 2 StVO: Bei rotem Blinklicht oder gelbem/rotem Lichtzeichen, bei sich senkenden oder geschlossenen Schranken muss gewartet werden.');
q('vor', 4, '', 'Welche Bedeutung haben die Baken vor einem Bahnübergang mit drei Streifen?',
  ['+Der Bahnübergang ist noch etwa 240 m entfernt', 'Der Bahnübergang ist noch etwa 80 m entfernt', 'Der Bahnübergang hat drei Gleise'],
  'Baken (Zeichen 156 bis 162): drei Streifen etwa 240 m, zwei Streifen etwa 160 m, ein Streifen etwa 80 m vor dem Bahnübergang.');
q('vor', 5, '', 'Rechts vor Ihnen liegt ein Hindernis auf Ihrer Fahrbahnseite, Gegenverkehr kommt. Wer muss warten?',
  ['+Ich, weil das Hindernis auf meiner Seite liegt', 'Der Gegenverkehr', 'Wer zuerst Lichthupe gibt, darf fahren'],
  '§ 6 StVO: Wer an einer Fahrbahnverengung, einem Hindernis oder einem haltenden Fahrzeug links vorbeifahren will, muss entgegenkommende Fahrzeuge durchfahren lassen.');
q('vor', 5, '', 'Eine Engstelle ist mit „Dem Gegenverkehr Vorrang gewähren“ (Zeichen 208, rund mit rotem Rand) beschildert. Was gilt für Sie?',
  ['+Ich muss entgegenkommende Fahrzeuge durchfahren lassen', 'Ich habe Vorrang vor dem Gegenverkehr', 'Ich darf die Engstelle nicht befahren'],
  'Zeichen 208: Dem Gegenverkehr Vorrang gewähren. Das Gegenstück ist Zeichen 308 (blau, rechteckig): Vorrang vor dem Gegenverkehr.');
q('vor', 5, '', 'Sie sehen an einer Engstelle ein blaues rechteckiges Schild „Vorrang vor dem Gegenverkehr“ (Zeichen 308). Was gilt?',
  ['+Ich habe Vorrang, muss aber trotzdem bremsbereit bleiben', 'Ich muss den Gegenverkehr durchfahren lassen', 'Ich muss anhalten'],
  'Zeichen 308 gibt Vorrang an der Engstelle. Der Vorrang darf nicht erzwungen werden, wenn der Gegenverkehr ihn missachtet.');
q('vor', 5, '', 'Sie fahren über einen abgesenkten Bordstein auf die Fahrbahn. Was gilt?',
  ['+Ich muss alle anderen vorlassen', 'Rechts vor links gilt', 'Der Verkehr auf der Fahrbahn muss mich einfahren lassen'],
  '§ 10 StVO: Wer über einen abgesenkten Bordstein einfährt, muss eine Gefährdung anderer ausschließen.');
q('vor', 5, '', 'Auf einer Vorfahrtstraße kommt Ihnen ein Fahrzeug entgegen, das links abbiegen will. Sie fahren geradeaus. Was gilt?',
  ['+Ich darf zuerst fahren, der Linksabbieger muss warten', 'Der Linksabbieger darf zuerst fahren, weil er auch auf der Vorfahrtstraße ist', 'Wir müssen uns verständigen'],
  '§ 9 Abs. 3 StVO: Wer abbiegt, muss den Gegenverkehr durchfahren lassen, auch auf der Vorfahrtstraße.');

/* ───────────── Verkehrszeichen, Ampeln, Markierungen ───────────── */
q('zei', 3, 'z101', 'Was bedeutet dieses Zeichen?',
  ['+Gefahrstelle', '+Ein Zusatzzeichen kann die Gefahr näher bezeichnen', 'Ende aller Verbote'],
  'Zeichen 101 warnt vor einer Gefahrstelle. Gefahrzeichen stehen außerorts in der Regel 150 bis 250 m vor der Gefahr.');
q('zei', 3, 'z131', 'Was kündigt dieses Zeichen an?',
  ['+Eine Ampel (Lichtzeichenanlage)', 'Eine Baustelle', 'Einen Bahnübergang'],
  'Zeichen 131: Lichtzeichenanlage. Es warnt vor einer Ampel, die man sonst zu spät sehen könnte.');
q('zei', 4, 'z274', 'Was gilt ab diesem Zeichen?',
  ['+Ich darf höchstens 70 km/h fahren', '+Bei schlechter Sicht oder Glätte kann eine geringere Geschwindigkeit geboten sein', 'Ich muss mindestens 70 km/h fahren'],
  'Zeichen 274: Zulässige Höchstgeschwindigkeit. Sie ist eine Obergrenze. § 3 Abs. 1 StVO verlangt, die Geschwindigkeit den Umständen anzupassen.');
q('zei', 3, 'z278', 'Was bedeutet dieses Zeichen?',
  ['+Die Geschwindigkeitsbeschränkung auf 70 km/h endet', 'Ich darf ab hier nicht mehr als 70 km/h fahren', 'Die Mindestgeschwindigkeit endet'],
  'Zeichen 278: Ende der zulässigen Höchstgeschwindigkeit. Danach gilt wieder das allgemeine Tempolimit, außerorts für Pkw 100 km/h.');
q('zei', 3, 'z282', 'Was bedeutet dieses Zeichen?',
  ['+Ende sämtlicher streckenbezogener Geschwindigkeitsbeschränkungen und Überholverbote', 'Ende der Autobahn', 'Verbot für Fahrzeuge aller Art'],
  'Zeichen 282 hebt alle zuvor angeordneten Streckenverbote auf.');
q('zei', 3, 'z250', 'Was bedeutet dieses Zeichen?',
  ['+Verbot für Fahrzeuge aller Art', '+Fahrräder dürfen geschoben werden', 'Einfahrt nur für Anlieger erlaubt'],
  'Zeichen 250: Verbot für Fahrzeuge aller Art. Krafträder und Fahrräder dürfen geschoben werden.');
q('zei', 3, 'z267', 'Was bedeutet dieses Zeichen?',
  ['+Verbot der Einfahrt', 'Halteverbot', 'Ende einer Einbahnstraße'],
  'Zeichen 267: Verbot der Einfahrt. Es steht oft am Ende einer Einbahnstraße.');
q('zei', 3, 'z283', 'Was bedeutet dieses Zeichen?',
  ['+Absolutes Haltverbot', '+Auch kurzes Halten zum Ein- und Aussteigen ist verboten', 'Halten bis drei Minuten ist erlaubt'],
  'Zeichen 283: Absolutes Haltverbot auf der Fahrbahn. Es gilt nur auf der Straßenseite, auf der es steht.');
q('zei', 3, 'z286', 'Was bedeutet dieses Zeichen?',
  ['+Eingeschränktes Haltverbot', '+Halten bis zu drei Minuten ist erlaubt, Ein- und Aussteigen sowie Be- und Entladen auch länger', 'Parken ist hier mit Parkscheibe erlaubt'],
  'Zeichen 286: Auf der Fahrbahn nicht länger als drei Minuten halten, außer zum Ein- oder Aussteigen oder zum Be- und Entladen.');
q('zei', 2, 'z314', 'Was bedeutet dieses Zeichen?',
  ['+Parken erlaubt (Parkplatz)', 'Polizei', 'Parkhaus voll'],
  'Zeichen 314 erlaubt das Parken. Zusatzzeichen können es einschränken, etwa auf Pkw oder mit Parkscheibe.');
q('zei', 3, 'z306', 'Sie fahren außerorts auf einer Straße mit diesem Zeichen. Was ist hier verboten?',
  ['+Das Parken auf der Fahrbahn', 'Das Überholen', 'Das Fahren schneller als 70 km/h'],
  'Erläuterung zu Zeichen 306: Außerhalb geschlossener Ortschaften ist auf Vorfahrtstraßen das Parken auf der Fahrbahn verboten.');
q('zei', 3, 'z310', 'Was gilt ab diesem Zeichen für einen Pkw, wenn kein anderes Tempolimit angeordnet ist?',
  ['+Höchstgeschwindigkeit 50 km/h', 'Höchstgeschwindigkeit 30 km/h', 'Höchstgeschwindigkeit 70 km/h'],
  'Zeichen 310 (Ortstafel, Vorderseite): Beginn der geschlossenen Ortschaft. Innerorts gilt 50 km/h (§ 3 Abs. 3 StVO).');
q('zei', 3, 'z311', 'Was bedeutet dieses Zeichen?',
  ['+Ende der geschlossenen Ortschaft', '+Für Pkw gilt danach, wenn nichts anderes angeordnet ist, höchstens 100 km/h', 'Hier beginnt die Autobahn'],
  'Zeichen 311: Ortstafel Rückseite. Außerorts gilt für Pkw 100 km/h, sofern kein anderes Tempolimit angeordnet ist.');
q('zei', 3, 'z2741', 'Was gilt ab diesem Zeichen?',
  ['+Höchstgeschwindigkeit 30 km/h im gesamten Zonenbereich', '+Es gilt bis zum Zeichen „Ende der Tempo-30-Zone“', 'Es gilt nur bis zur nächsten Kreuzung'],
  'Zeichen 274.1: Beginn einer Tempo-30-Zone. Die Beschränkung gilt in der ganzen Zone bis Zeichen 274.2.');
q('zei', 3, 'z220', 'Was bedeutet dieses Zeichen?',
  ['+Einbahnstraße, ich darf nur in Pfeilrichtung fahren', '+Ich darf hier auch links parken', 'Vorgeschriebene Fahrtrichtung nur für Lkw'],
  'Zeichen 220: Einbahnstraße. Radfahrer können durch Zusatzzeichen in Gegenrichtung zugelassen sein. Links halten und parken ist erlaubt.');
q('zei', 3, 'z209', 'Was bedeutet dieses Zeichen?',
  ['+Vorgeschriebene Fahrtrichtung rechts', 'Rechts vorbei', 'Empfohlene Umleitung'],
  'Zeichen 209: Ich muss in Pfeilrichtung abbiegen.');
q('zei', 3, 'z222', 'Was bedeutet dieses Zeichen?',
  ['+Rechts vorbeifahren', 'Rechts abbiegen', 'Rechts parken'],
  'Zeichen 222: Vorgeschriebene Vorbeifahrt rechts, etwa an einer Verkehrsinsel.');
q('zei', 4, 'z276', 'Was gilt ab diesem Zeichen?',
  ['+Ich darf mehrspurige Kraftfahrzeuge nicht überholen', '+Radfahrer und einspurige Motorräder darf ich überholen', 'Ich darf überhaupt niemanden überholen'],
  'Zeichen 276 verbietet das Überholen von mehrspurigen Kraftfahrzeugen und Krafträdern mit Beiwagen. Fahrräder und einspurige Krafträder dürfen überholt werden.');
q('zei', 3, 'z237', 'Was bedeutet dieses Zeichen?',
  ['+Radweg, Radfahrer müssen ihn benutzen', '+Pkw und andere Kraftfahrzeuge dürfen ihn nicht benutzen', 'Radfahrer dürfen hier nicht fahren'],
  'Zeichen 237: Sonderweg für Radfahrer, benutzungspflichtig. Auch E-Scooter müssen Radwege benutzen. Für Pkw und andere Kraftfahrzeuge ist er verboten.');
q('zei', 3, 'ampel-gelb', 'Die Ampel schaltet von Grün auf Gelb. Was müssen Sie tun?',
  ['+Vor der Kreuzung auf das nächste Zeichen warten, wenn ich noch sicher anhalten kann', 'Beschleunigen, um noch bei Gelb durchzukommen', 'Sofort eine Vollbremsung machen, auch wenn ich nicht mehr gefahrlos halten kann'],
  '§ 37 Abs. 2 StVO: Gelb ordnet an, vor der Kreuzung auf das nächste Zeichen zu warten. Wer nicht mehr gefahrlos halten kann, darf weiterfahren.');
q('zei', 3, 'ampel-rotgelb', 'Die Ampel zeigt Rot und Gelb zugleich. Was bedeutet das?',
  ['+Gleich kommt Grün, ich darf aber noch nicht fahren', 'Ich darf schon losfahren', 'Die Ampel ist defekt'],
  '§ 37 Abs. 2 StVO: Rot und Gelb gleichzeitig kündigt Grün an. Losfahren ist erst bei Grün erlaubt.');
q('zei', 3, '', 'Was bedeutet eine durchgezogene Linie in der Fahrbahnmitte (Fahrstreifenbegrenzung, Zeichen 295)?',
  ['+Sie darf nicht überfahren werden', '+Ich darf nicht links von ihr fahren', 'Sie darf überfahren werden, wenn kein Gegenverkehr kommt'],
  'Zeichen 295 darf nicht überquert oder überfahren werden, auch nicht zum Linksabbiegen in ein Grundstück. Trennt sie den Gegenverkehr, darf nicht links von ihr gefahren werden.');
q('zei', 3, '', 'Neben einer durchgezogenen Linie verläuft auf Ihrer Seite eine unterbrochene Linie (einseitige Fahrstreifenbegrenzung, Zeichen 296). Was gilt?',
  ['+Ich darf die Linien überfahren, wenn der Verkehr dadurch nicht gefährdet wird', 'Ich darf die Linien nicht überfahren', 'Nur der Gegenverkehr darf sie überfahren'],
  'Bei Zeichen 296 darf von der Seite der unterbrochenen Linie aus überfahren werden, von der Seite der durchgezogenen Linie nicht.');
q('zei', 3, '', 'Was bedeuten schraffierte Flächen mit durchgehender Umrandung auf der Fahrbahn (Sperrflächen, Zeichen 298)?',
  ['+Sie dürfen nicht befahren werden', 'Sie dürfen zum Parken genutzt werden', 'Sie dürfen nur zum Überholen befahren werden'],
  'Sperrflächen (Zeichen 298) dürfen nicht benutzt werden, also weder befahren noch zum Halten oder Parken genutzt.');
q('zei', 3, '', 'Was bedeutet ein Pfeil auf der Fahrbahn, der in einen Nachbarfahrstreifen weist (Vorankündigungspfeil)?',
  ['+Der Fahrstreifen endet, ich soll den Fahrstreifen wechseln', 'Ich darf den Fahrstreifen nicht wechseln', 'Überholverbot'],
  'Vorankündigungspfeile (Zeichen 297.1) kündigen das Ende eines Fahrstreifens oder eine Fahrstreifenbegrenzung an.');
q('zei', 3, '', 'Was gilt in einer Fußgängerzone (Zeichen 242.1)?',
  ['+Fahrzeuge dürfen sie nur befahren, wenn ein Zusatzzeichen es erlaubt', '+Wenn die Benutzung erlaubt ist, nur mit Schrittgeschwindigkeit', 'Fahrzeuge dürfen sie nachts frei befahren'],
  'Zeichen 242.1: Anderer als Fußgängerverkehr ist nur mit Zusatzzeichen erlaubt, dann mit Schrittgeschwindigkeit und ohne Gefährdung zu Fuß Gehender.');
q('zei', 3, '', 'Was gilt, wenn Verkehrszeichen und Fahrbahnmarkierungen sich widersprechen, etwa an einer Baustelle mit gelben Markierungen?',
  ['+Gelbe Markierungen gehen weißen vor', 'Weiße Markierungen gehen gelben vor', 'Beide gelten gleichzeitig, ich wähle die günstigere'],
  '§ 39 Abs. 5 StVO: Gelbe Markierungen (meist an Baustellen) heben die weißen Markierungen auf.');
q('zei', 3, '', 'Wie weit ist ein Gefahrzeichen außerorts in der Regel vor der Gefahrstelle aufgestellt?',
  ['+Etwa 150 bis 250 m', 'Etwa 30 bis 50 m', 'Direkt an der Gefahrstelle'],
  'Gefahrzeichen stehen außerorts in der Regel 150 bis 250 m vor der Gefahrstelle; ein abweichender Abstand wird durch Zusatzzeichen angegeben.');

/* ───────────── Umweltschutz ───────────── */
q('umw', 3, '', 'Was ist beim Starten eines kalten Motors richtig?',
  ['+Sofort losfahren, nicht im Stand warmlaufen lassen', 'Den Motor einige Minuten im Stand warmlaufen lassen', 'Den Motor mehrmals hochdrehen'],
  '§ 30 Abs. 1 StVO: Unnötiges Laufenlassen von Motoren, auch das Warmlaufenlassen im Stand, ist verboten.');
q('umw', 3, '', 'Wie fahren Sie kraftstoffsparend?',
  ['+Frühzeitig hochschalten und niedertourig fahren', '+Vorausschauend fahren und unnötiges Bremsen vermeiden', 'Im Leerlauf rollen statt mit eingelegtem Gang'],
  'Rollen mit eingelegtem Gang nutzt die Schubabschaltung: Der Motor verbraucht dann keinen Kraftstoff. Im Leerlauf verbraucht er weiter.');
q('umw', 2, '', 'Welche Faktoren erhöhen den Kraftstoffverbrauch?',
  ['+Zu niedriger Reifendruck', '+Ein nicht benötigter Dachgepäckträger', '+Eine eingeschaltete Klimaanlage', 'Gleichmäßiges Fahren im höchsten möglichen Gang'],
  'Rollwiderstand, Luftwiderstand und Zusatzverbraucher erhöhen den Verbrauch. Dachträger nach Gebrauch abbauen.');
q('umw', 3, '', 'Was ist bei längeren Wartezeiten, etwa vor einer geschlossenen Bahnschranke, umweltbewusst?',
  ['+Den Motor ausschalten', 'Den Motor laufen lassen, damit er warm bleibt', 'Den Motor im Leerlauf hochdrehen'],
  'Bei absehbar längerem Warten den Motor abstellen. Das spart Kraftstoff und vermeidet Lärm und Abgase.');
q('umw', 2, '', 'Warum belasten Kurzstrecken die Umwelt besonders?',
  ['+Der kalte Motor verbraucht überdurchschnittlich viel Kraftstoff', '+Der Katalysator arbeitet bei kaltem Motor noch nicht voll', 'Weil kurze Strecken immer mit Vollgas gefahren werden'],
  'Ein kalter Motor verbraucht mehr und verschleißt stärker, der Katalysator braucht Betriebstemperatur.');
q('umw', 2, '', 'Wo dürfen Sie Ihr Auto mit Reinigungsmitteln waschen?',
  ['+In einer Waschanlage oder auf dafür vorgesehenen Waschplätzen', 'Am Straßenrand vor dem Haus', 'An jedem Ufer, wenn ich biologisch abbaubares Mittel nutze'],
  'Öl- und Schmutzreste dürfen nicht in Boden oder Kanalisation gelangen. Waschanlagen haben Ölabscheider.');
q('umw', 2, '', 'Wie entsorgen Sie Altöl richtig?',
  ['+Bei einer Altöl-Annahmestelle, zum Beispiel dort, wo Motoröl verkauft wird', 'Im Hausmüll in einer verschlossenen Flasche', 'In den Gully, wenn es nur wenig ist'],
  'Verkaufsstellen für Motoröl sind zur Rücknahme verpflichtet. Schon ein Liter Öl kann große Mengen Trinkwasser verunreinigen.');
q('umw', 3, '', 'Was verursacht unnötigen Lärm und ist verboten?',
  ['+Unnötiges Hin- und Herfahren innerhalb geschlossener Ortschaften', '+Laufenlassen des Motors im Stand ohne Grund', 'Gleichmäßiges Fahren im passenden Gang'],
  '§ 30 Abs. 1 StVO verbietet vermeidbare Abgas- und Lärmbelästigungen sowie unnützes Hin- und Herfahren innerorts.');
q('umw', 2, '', 'Was bedeutet die grüne Plakette an der Windschutzscheibe?',
  ['+Das Fahrzeug darf in Umweltzonen fahren, die grüne Plaketten erlauben', 'Das Fahrzeug hat die Hauptuntersuchung bestanden', 'Das Fahrzeug ist ein Elektroauto'],
  'Umweltzonen erlauben nur Fahrzeuge mit passender Feinstaubplakette. Ohne Plakette drohen Bußgelder.');
q('umw', 2, '', 'Wie beeinflusst die Geschwindigkeit den Verbrauch auf der Autobahn?',
  ['+Der Luftwiderstand steigt stark mit der Geschwindigkeit, der Verbrauch deutlich', 'Der Verbrauch bleibt ab 100 km/h gleich', 'Hohe Geschwindigkeit senkt den Verbrauch, weil man schneller ankommt'],
  'Der Luftwiderstand wächst mit dem Quadrat der Geschwindigkeit. Wer 130 statt 160 km/h fährt, spart deutlich Kraftstoff.');
q('umw', 2, '', 'Was ist bei einem Elektroauto für eine umweltschonende Fahrweise sinnvoll?',
  ['+Vorausschauend fahren und die Rekuperation (Energierückgewinnung) nutzen', 'Häufig stark beschleunigen, weil Strom sauber ist', 'Möglichst oft mit Schnellladern auf 100 % laden'],
  'Rekuperation wandelt Bremsenergie in Strom. Starkes Beschleunigen und hohe Geschwindigkeit kosten auch beim E-Auto viel Energie.');
q('umw', 2, '', 'Warum sollten Sie unnötige Lasten aus dem Kofferraum entfernen?',
  ['+Zusätzliches Gewicht erhöht den Verbrauch, besonders beim Beschleunigen', 'Weil der Kofferraum sonst nicht schließt', 'Das hat keinen Einfluss auf den Verbrauch'],
  'Jedes Kilogramm muss beim Beschleunigen und bergauf mitbewegt werden.');

/* ───────────── Technik & Sicherheit ───────────── */
n('tec', 3, '', 'Wie groß muss die Profiltiefe von Pkw-Reifen gesetzlich mindestens sein?', 1.6, 'mm',
  '§ 36 StVZO: Mindestens 1,6 mm im gesamten Hauptprofil. Empfohlen werden für Sommerreifen etwa 3 mm, für Winterreifen etwa 4 mm.');
q('tec', 3, '', 'Wann müssen Sie Reifen mit Alpine-Symbol (Bergpiktogramm mit Schneeflocke) verwenden?',
  ['+Bei Glatteis, Schneeglätte, Schneematsch, Eis- oder Reifglätte', 'Nur von Oktober bis Ostern, unabhängig vom Wetter', 'Nur auf Autobahnen'],
  '§ 2 Abs. 3a StVO: situative Winterreifenpflicht. Seit Oktober 2024 erfüllen reine M+S-Reifen die Pflicht nicht mehr, nur noch Reifen mit Alpine-Symbol.');
q('tec', 3, '', 'Wann sollte der Reifendruck geprüft werden?',
  ['+Bei kalten Reifen', '+Regelmäßig, etwa alle zwei Wochen und vor langen Fahrten', 'Nur bei der Hauptuntersuchung'],
  'Warme Reifen zeigen einen höheren Druck. Bei voller Beladung ist der Druck nach Herstellerangabe zu erhöhen.');
q('tec', 3, '', 'Was kann passieren, wenn die Bremsflüssigkeit zu alt ist?',
  ['+Sie hat Wasser aufgenommen, ihr Siedepunkt sinkt', '+Bei starker Beanspruchung können Dampfblasen entstehen und die Bremse versagt', 'Die Bremse wird schärfer'],
  'Bremsflüssigkeit zieht Wasser an (hygroskopisch). Deshalb wird sie nach Herstellerangabe gewechselt, meist alle zwei Jahre.');
q('tec', 3, '', 'Der Bremsflüssigkeitsstand ist gesunken. Was kann die Ursache sein?',
  ['+Abgenutzte Bremsbeläge', '+Eine Undichtigkeit in der Bremsanlage', 'Zu niedriger Reifendruck'],
  'Mit abnehmenden Belägen sinkt der Stand leicht. Sinkt er deutlich oder schnell, muss die Anlage sofort geprüft werden.');
q('tec', 3, '', 'Was bewirkt ein Antiblockiersystem (ABS) bei einer Vollbremsung?',
  ['+Das Fahrzeug bleibt lenkbar', 'Der Bremsweg wird immer kürzer', 'Man kann schneller durch Kurven fahren'],
  'ABS verhindert das Blockieren der Räder. Der Bremsweg wird dadurch nicht in jedem Fall kürzer, auf Schnee oder Schotter kann er sogar länger sein.');
q('tec', 3, '', 'Was müssen Sie bei einer Notbremsung mit ABS tun?',
  ['+Voll auf das Bremspedal treten und es durchgetreten halten', '+Wenn nötig um das Hindernis herumlenken', 'Das Pedal stotternd treten'],
  'Mit ABS kräftig und dauerhaft bremsen. Das Pulsieren des Pedals ist normal.');
q('tec', 3, '', 'Was kann ein elektronisches Stabilitätsprogramm (ESP) leisten?',
  ['+Es hilft, ein Schleudern innerhalb physikalischer Grenzen zu verhindern', 'Es setzt die Fahrphysik außer Kraft', 'Es ersetzt Winterreifen'],
  'ESP bremst einzelne Räder gezielt ab. Bei zu hoher Geschwindigkeit kann es ein Schleudern nicht verhindern.');
q('tec', 3, '', 'Wie prüfen Sie den Motorölstand richtig?',
  ['+Fahrzeug auf ebener Fläche, Motor aus, kurz warten, dann Peilstab ablesen', 'Bei laufendem Motor', 'Direkt nach dem Abstellen am Hang'],
  'Nur auf ebener Fläche und nach kurzer Wartezeit ist das Öl in die Ölwanne zurückgelaufen und der Stand aussagekräftig.');
q('tec', 4, '', 'Während der Fahrt leuchtet die rote Öldruckkontrollleuchte auf. Was tun Sie?',
  ['+Sofort an geeigneter Stelle anhalten und den Motor abstellen', 'Mit geringer Drehzahl bis nach Hause weiterfahren', 'Die Leuchte ignorieren, sie zeigt nur den Ölwechselbedarf'],
  'Ohne Öldruck wird der Motor nicht geschmiert. Weiterfahren kann ihn in kurzer Zeit zerstören.');
q('tec', 3, '', 'Während der Fahrt leuchtet die Batterie- bzw. Ladekontrollleuchte. Was bedeutet das?',
  ['+Die Batterie wird nicht geladen, z. B. Lichtmaschine oder Keilriemen defekt', 'Die Batterie ist voll geladen', 'Der Tank ist fast leer'],
  'Ist der Keilriemen gerissen, können auch Wasserpumpe und Servolenkung ausfallen. Bald in einer Werkstatt prüfen lassen.');
q('tec', 3, '', 'Wie muss die Kopfstütze eingestellt sein?',
  ['+Ihre Oberkante etwa in Höhe des Scheitels, mindestens in Augenhöhe', 'So tief wie möglich, damit sie nicht stört', 'Sie ist nur für Beifahrer wichtig'],
  'Eine richtig eingestellte Kopfstütze schützt bei Auffahrunfällen vor Halswirbelverletzungen.');
q('tec', 3, '', 'Wie sitzen Sie richtig am Lenkrad?',
  ['+Die Arme sind leicht angewinkelt, wenn die Hände das Lenkrad oben halten', '+Die Pedale lassen sich mit leicht gebeugten Beinen voll durchtreten', 'Möglichst nah am Lenkrad, mit stark angewinkelten Armen'],
  'Zu dichtes Sitzen erhöht das Verletzungsrisiko durch den Airbag. Zu weites Sitzen erschwert Lenken und Bremsen.');
q('tec', 3, '', 'Wie wird der Sicherheitsgurt richtig angelegt?',
  ['+Der Beckengurt verläuft möglichst tief über dem Becken', '+Der Gurt darf nicht verdreht sein', 'Der Schultergurt verläuft über den Hals'],
  'Ein locker oder verdreht anliegender Gurt kann bei einem Unfall schwere Verletzungen verursachen.');
q('tec', 3, '', 'Was bewirken defekte Stoßdämpfer?',
  ['+Der Bremsweg verlängert sich', '+Das Fahrzeug kann in Kurven leichter ausbrechen', 'Das Fahrzeug liegt ruhiger auf der Straße'],
  'Defekte Stoßdämpfer lassen die Räder springen. Sie verlieren dabei zeitweise den Kontakt zur Fahrbahn.');
q('tec', 2, '', 'In welchen Abständen muss ein Pkw zur Hauptuntersuchung (HU)?',
  ['+Erstmals nach 36 Monaten, danach alle 24 Monate', 'Jedes Jahr', 'Alle fünf Jahre'],
  'Für Pkw gilt nach Anlage VIII StVZO: erste HU nach drei Jahren, danach alle zwei Jahre.');
q('tec', 3, '', 'Wann sollten Sie die Leuchtweitenregulierung verstellen?',
  ['+Wenn das Fahrzeug hinten stark beladen ist', 'Bei jedem Spurwechsel', 'Nur bei Nebel'],
  'Bei schwerer Beladung hinten zeigen die Scheinwerfer nach oben und blenden den Gegenverkehr.');
q('tec', 3, '', 'Was ist bei der Benutzung von Fahrerassistenzsystemen richtig?',
  ['+Ich bleibe als Fahrer voll verantwortlich', '+Ich muss die Systeme jederzeit übersteuern können', 'Mit Spurhalteassistent darf ich während der Fahrt Nachrichten lesen'],
  'Assistenzsysteme unterstützen nur. Sie haben Systemgrenzen, etwa bei schlechter Sicht, verschmutzten Sensoren oder fehlenden Markierungen.');
q('tec', 3, '', 'Die Windschutzscheibe beschlägt von innen. Was hilft am schnellsten?',
  ['+Gebläse auf die Scheibe richten und die Klimaanlage einschalten', 'Mit der Hand freiwischen', 'Umluft einschalten'],
  'Die Klimaanlage entfeuchtet die Luft. Umluft verstärkt das Beschlagen, weil feuchte Innenluft im Fahrzeug bleibt.');
q('tec', 3, '', 'Welche Vorteile hat die Beleuchtung mit Abblendlicht am Tag?',
  ['+Ich werde von anderen früher gesehen', 'Ich sehe selbst bei Sonne deutlich besser', 'Ich darf dann schneller fahren'],
  'Licht am Tag erhöht die Sichtbarkeit. Tagfahrlicht ersetzt das Abblendlicht aber nicht bei Dämmerung, Dunkelheit oder schlechter Sicht.');
q('tec', 3, '', 'Was ist vor jeder Fahrt zu prüfen?',
  ['+Ob die Beleuchtung funktioniert', '+Ob die Scheiben frei und die Spiegel richtig eingestellt sind', 'Ob die Bremsflüssigkeit gewechselt werden muss'],
  'Wer ein Fahrzeug führt, ist für seinen vorschriftsmäßigen Zustand verantwortlich (§ 23 StVO). Sicht und Licht sind vor jeder Fahrt zu prüfen.');
q('tec', 3, '', 'Was müssen Sie bei vereisten Scheiben im Winter tun?',
  ['+Alle Scheiben vor Fahrtantritt vollständig von Eis und Schnee befreien', 'Ein kleines Guckloch freikratzen genügt', 'Losfahren, die Heizung taut die Scheiben unterwegs auf'],
  '§ 23 Abs. 1 StVO: Die Sicht darf nicht beeinträchtigt sein. Auch Schnee auf dem Dach muss runter, er kann beim Bremsen auf die Scheibe rutschen.');

/* ───────────── Eignung: Alkohol, Drogen, Probezeit ───────────── */
q('eig', 5, '', 'Sie sind in der Probezeit. Wie viel Alkohol darf Ihr Blut beim Fahren enthalten?',
  ['+0,0 Promille, ich darf keinen Alkohol trinken', '0,3 Promille', '0,5 Promille'],
  '§ 24c StVG: Absolutes Alkoholverbot in der Probezeit und für alle unter 21 Jahren. Schon ein Glas ist ein Verstoß.');
q('eig', 5, '', 'Sie sind 22 Jahre alt und nicht mehr in der Probezeit. Ab welchem Wert begehen Sie auch ohne Ausfallerscheinungen eine Ordnungswidrigkeit?',
  ['+Ab 0,5 Promille', 'Ab 0,8 Promille', 'Ab 1,1 Promille'],
  '§ 24a StVG: Ab 0,5 Promille (bzw. 0,25 mg/l Atemalkohol) liegt eine Ordnungswidrigkeit vor, mit Bußgeld, Punkten und Fahrverbot.');
q('eig', 5, '', 'Sie haben 0,4 Promille und fahren in Schlangenlinien. Was gilt?',
  ['+Ich mache mich strafbar, weil schon ab 0,3 Promille mit Ausfallerscheinungen eine Straftat vorliegt', 'Nichts, weil ich unter 0,5 Promille bin', 'Ich bekomme nur eine Verwarnung'],
  '§ 316 StGB: Ab 0,3 Promille mit Fahrfehlern oder Ausfallerscheinungen liegt relative Fahruntüchtigkeit vor. Das ist eine Straftat, der Führerschein kann entzogen werden.');
n('eig', 5, '', 'Ab wie viel Promille gilt ein Autofahrer als absolut fahruntüchtig, auch wenn er keine Ausfallerscheinungen zeigt?', 1.1, 'Promille',
  'Ab 1,1 Promille besteht nach der Rechtsprechung absolute Fahruntüchtigkeit. Fahren ist dann immer eine Straftat (§ 316 StGB).');
q('eig', 4, '', 'Wie schnell baut der Körper Alkohol etwa ab?',
  ['+Etwa 0,1 Promille pro Stunde', 'Etwa 0,5 Promille pro Stunde', 'Etwa 1 Promille pro Stunde'],
  'Der Abbau lässt sich nicht beschleunigen. Wer nachts viel getrunken hat, kann morgens noch erheblich Restalkohol haben.');
q('eig', 4, '', 'Was beschleunigt den Abbau von Alkohol im Blut?',
  ['+Nichts davon, nur Zeit hilft', 'Starker Kaffee', 'Kalte Dusche und frische Luft'],
  'Kaffee oder frische Luft machen höchstens wacher, senken aber nicht den Promillewert.');
q('eig', 5, '', 'Wie wirkt sich schon wenig Alkohol auf das Fahren aus?',
  ['+Die Risikobereitschaft steigt', '+Entfernungen und Geschwindigkeiten werden falsch eingeschätzt', '+Das Blickfeld wird enger', 'Die Reaktion wird schneller'],
  'Bereits ab etwa 0,3 Promille lassen Konzentration und Sehleistung nach, während man sich selbst überschätzt.');
q('eig', 5, '', 'Welcher THC-Grenzwert gilt für Fahrer, die nicht mehr in der Probezeit und mindestens 21 Jahre alt sind?',
  ['+3,5 ng/ml THC im Blutserum', '1,0 ng/ml THC im Blutserum', 'Es gibt keinen Grenzwert, Cannabis ist erlaubt'],
  '§ 24a Abs. 1a StVG (seit August 2024): Ab 3,5 ng/ml THC im Blutserum ist Fahren eine Ordnungswidrigkeit. Mit Ausfallerscheinungen ist auch darunter eine Straftat möglich.');
q('eig', 5, '', 'Sie sind 19 Jahre alt und in der Probezeit. Was gilt für Cannabis?',
  ['+Ich darf nicht unter der Wirkung von Cannabis fahren', 'Für mich gilt ebenfalls nur der Grenzwert von 3,5 ng/ml', 'Für Fahranfänger gilt bei Cannabis nichts Besonderes'],
  '§ 24c StVG: Für Fahranfänger in der Probezeit und unter 21 Jahren gilt neben dem Alkoholverbot auch ein Cannabisverbot am Steuer.');
q('eig', 5, '', 'Was gilt beim gleichzeitigen Konsum von Cannabis und Alkohol vor einer Fahrt?',
  ['+Die Wirkungen verstärken sich gegenseitig, die Fahrtüchtigkeit sinkt stark', '+Mischkonsum am Steuer ist verboten und wird strenger geahndet', 'Wer unter 0,5 Promille bleibt, darf auch mit THC fahren'],
  '§ 24a StVG: Für den Mischkonsum gilt ein strengeres Verbot mit höherem Bußgeld. Die Effekte addieren sich nicht nur, sie verstärken sich.');
q('eig', 4, '', 'Sie nehmen ein Medikament ein. Was sollten Sie vor dem Fahren tun?',
  ['+Den Beipackzettel lesen und auf Hinweise zur Fahrtüchtigkeit achten', '+Im Zweifel Arzt oder Apotheke fragen', 'Nichts, rezeptfreie Medikamente sind unbedenklich'],
  'Auch rezeptfreie Mittel, etwa gegen Allergien oder Erkältung, können müde machen. Zusammen mit Alkohol ist die Wirkung oft stärker.');
q('eig', 4, '', 'Woran erkennen Sie zunehmende Müdigkeit am Steuer?',
  ['+Häufiges Gähnen und brennende Augen', '+Ich kann mich an die letzten Kilometer nicht erinnern', '+Ich komme von der Spur ab', 'Ich fahre besonders konzentriert'],
  'Das sind Warnzeichen für Sekundenschlaf. Nur eine Pause mit Schlaf hilft. Musik oder offenes Fenster helfen nicht dauerhaft.');
q('eig', 4, '', 'Sie bemerken auf einer langen Fahrt Anzeichen von Müdigkeit. Was tun Sie?',
  ['+Möglichst bald eine Pause einlegen und, wenn nötig, kurz schlafen', 'Lautere Musik einschalten und weiterfahren', 'Schneller fahren, um früher anzukommen'],
  'Empfohlen wird spätestens alle zwei Stunden eine Pause. Sekundenschlaf kann bei 100 km/h eine Fahrt von über 25 m „blind“ bedeuten.');
q('eig', 4, '', 'Wie lange dauert die Probezeit für Fahranfänger grundsätzlich?',
  ['+Zwei Jahre', 'Ein Jahr', 'Drei Jahre'],
  '§ 2a StVG: Die Probezeit dauert zwei Jahre ab Erteilung der Fahrerlaubnis.');
q('eig', 5, '', 'Sie begehen in der Probezeit eine schwerwiegende Zuwiderhandlung (A-Verstoß), etwa Rotlichtverstoß. Was folgt?',
  ['+Teilnahme an einem Aufbauseminar wird angeordnet', '+Die Probezeit verlängert sich auf insgesamt vier Jahre', 'Die Fahrerlaubnis wird sofort für immer entzogen'],
  '§ 2a StVG: Ein A-Verstoß oder zwei B-Verstöße führen zum Aufbauseminar und zur Verlängerung der Probezeit um zwei Jahre.');
q('eig', 4, '', 'Bei wie vielen Punkten im Fahreignungsregister wird die Fahrerlaubnis entzogen?',
  ['+Ab 8 Punkten', 'Ab 18 Punkten', 'Ab 5 Punkten'],
  '§ 4 StVG: Bei 8 oder mehr Punkten gilt man als ungeeignet und die Fahrerlaubnis wird entzogen. Vorstufen sind Ermahnung (4–5) und Verwarnung (6–7).');
q('eig', 4, '', 'Sie sind wütend oder gestresst. Wie wirkt sich das auf das Fahren aus?',
  ['+Ich fahre eher riskant und aggressiv', '+Meine Aufmerksamkeit für den Verkehr sinkt', 'Ich reagiere besonders aufmerksam'],
  'Starke Gefühle lenken ab. Wer aufgewühlt ist, sollte sich erst beruhigen oder nicht fahren.');
q('eig', 3, '', 'Was gilt beim Begleiteten Fahren ab 17 für die Begleitperson?',
  ['+Sie muss mindestens 30 Jahre alt sein', '+Sie muss seit mindestens fünf Jahren die Klasse B besitzen', '+Sie darf höchstens einen Punkt im Fahreignungsregister haben', 'Sie muss eine Fahrlehrererlaubnis haben'],
  '§ 48a FeV: Begleitperson mindestens 30 Jahre alt, seit fünf Jahren Klasse B, nicht mehr als ein Punkt, und sie darf selbst nicht unter Alkohol (0,5 Promille) oder Drogen stehen.');
q('eig', 4, '', 'Wer ist für die Fahrtüchtigkeit des Fahrers verantwortlich?',
  ['+Der Fahrer selbst', 'Nur der Fahrzeughalter', 'Der Beifahrer'],
  '§ 2 FeV: Wer sich infolge körperlicher oder geistiger Beeinträchtigung nicht sicher im Verkehr bewegen kann, darf nicht fahren. Die Verantwortung liegt beim Fahrer.');
q('eig', 4, '', 'Wie wirkt sich Gruppendruck von Mitfahrern auf junge Fahrer aus?',
  ['+Sie lassen sich leichter zu riskantem Fahren verleiten', 'Er macht das Fahren sicherer, weil mehr Leute aufpassen', 'Er hat keinen Einfluss'],
  'Junge Fahrer verunglücken überdurchschnittlich häufig, besonders nachts und mit Gleichaltrigen an Bord. Klare Ansagen und eigene Grenzen helfen.');

/* ───────────── Zusatzstoff: Autobahn, Landstraße & Tempo ───────────── */
n('aut', 3, '', 'Wie schnell darf ein Pkw innerhalb geschlossener Ortschaften höchstens fahren, wenn nichts anderes angeordnet ist?', 50, 'km/h',
  '§ 3 Abs. 3 Nr. 1 StVO: innerorts 50 km/h für alle Kraftfahrzeuge.');
n('aut', 3, '', 'Wie schnell darf ein Pkw außerhalb geschlossener Ortschaften (nicht Autobahn) höchstens fahren, wenn nichts anderes angeordnet ist?', 100, 'km/h',
  '§ 3 Abs. 3 Nr. 2c StVO: außerorts 100 km/h für Pkw. Auf Autobahnen gibt es keine allgemeine Höchstgeschwindigkeit, nur die Richtgeschwindigkeit 130 km/h.');
n('aut', 3, '', 'Wie hoch ist die Autobahn-Richtgeschwindigkeit?', 130, 'km/h',
  'Autobahn-Richtgeschwindigkeits-Verordnung: 130 km/h. Wer schneller fährt, kann bei einem Unfall mithaften, auch ohne Verschulden.');
n('aut', 3, '', 'Wie schnell darf ein Pkw mit Anhänger außerorts höchstens fahren, wenn keine Tempo-100-Zulassung vorliegt?', 80, 'km/h',
  '§ 3 Abs. 3 StVO: Pkw mit Anhänger höchstens 80 km/h. Mit Tempo-100-Plakette auf Autobahnen und Kraftfahrstraßen bis 100 km/h.');
n('aut', 3, '', 'Wie schnell dürfen Sie mit Schneeketten höchstens fahren?', 50, 'km/h',
  '§ 3 Abs. 4 StVO: Mit Schneeketten höchstens 50 km/h, auch wenn mehr erlaubt wäre.');
n('aut', 3, '', 'Welche bauartbedingte Höchstgeschwindigkeit muss ein Kraftfahrzeug überschreiten, damit es die Autobahn benutzen darf?', 60, 'km/h',
  '§ 18 Abs. 1 StVO: Autobahnen und Kraftfahrstraßen dürfen nur mit Kraftfahrzeugen befahren werden, deren bauartbedingte Höchstgeschwindigkeit mehr als 60 km/h beträgt.');
q('aut', 4, '', 'Wie fahren Sie richtig auf die Autobahn auf?',
  ['+Auf dem Beschleunigungsstreifen zügig auf die Geschwindigkeit des fließenden Verkehrs beschleunigen', '+Der Verkehr auf der Autobahn hat Vorfahrt', 'Am Ende des Beschleunigungsstreifens anhalten und auf eine Lücke warten'],
  '§ 18 Abs. 3 StVO: Der Verkehr auf der durchgehenden Fahrbahn hat Vorfahrt. Wer zu langsam einfährt, gefährdet sich und andere.');
q('aut', 4, '', 'Was ist auf Autobahnen verboten?',
  ['+Wenden und Rückwärtsfahren, auch in Ein- und Ausfahrten', '+Halten, auch auf Seitenstreifen, außer im Notfall', 'Fahren mit 100 km/h auf dem rechten Fahrstreifen'],
  '§ 18 Abs. 7 und 8 StVO: Wenden, Rückwärtsfahren und Halten sind auf Autobahnen verboten. Seitenstreifen sind nur für Pannen und Notfälle da.');
q('aut', 4, '', 'Sie haben die Autobahnausfahrt verpasst. Was tun Sie?',
  ['+Bis zur nächsten Ausfahrt weiterfahren', 'Auf dem Seitenstreifen zurücksetzen', 'Über den Mittelstreifen wenden'],
  'Rückwärtsfahren und Wenden sind auf der Autobahn verboten und lebensgefährlich.');
q('aut', 5, '', 'Ihr Fahrzeug bleibt mit einer Panne auf der Autobahn liegen. Was tun Sie?',
  ['+Warnblinklicht einschalten und das Fahrzeug möglichst auf dem Seitenstreifen abstellen', '+Warnweste anziehen und mit allen Insassen hinter die Schutzplanke gehen', '+Das Warndreieck in ausreichender Entfernung, etwa 200 m, aufstellen', 'Im Fahrzeug sitzen bleiben und auf Hilfe warten'],
  '§ 15 StVO: liegengebliebene Fahrzeuge sind abzusichern. Auf der Autobahn ist der Platz hinter der Schutzplanke der sicherste Ort.');
q('aut', 4, '', 'Wann dürfen Sie auf der Autobahn rechts schneller fahren als links?',
  ['+Wenn links eine Fahrzeugschlange steht oder langsam fährt, mit nur geringfügig höherer Geschwindigkeit und äußerster Vorsicht', 'Immer, wenn rechts frei ist', 'Wenn der linke Fahrer zu langsam ist'],
  '§ 7 Abs. 2a StVO: Rechts darf an einer stehenden oder langsam fahrenden Schlange auf dem linken Fahrstreifen nur geringfügig schneller und mit äußerster Vorsicht vorbeigefahren werden.');
q('aut', 3, '', 'Sie haben auf der Autobahn einen Lkw überholt. Was gilt?',
  ['+Ich muss mich wieder rechts einordnen, sobald es mit ausreichendem Abstand möglich ist', 'Ich darf auf dem linken Fahrstreifen bleiben, solange ich die Richtgeschwindigkeit fahre', 'Ich muss sofort scharf nach rechts ziehen'],
  'Auch auf der Autobahn gilt das Rechtsfahrgebot (§ 2 Abs. 2 StVO). Beim Wiedereinordnen darf der Überholte nicht behindert werden.');
n('aut', 3, '', 'Sie fahren außerorts 120 km/h. Welchen Sicherheitsabstand in Metern sollten Sie nach der Faustregel „halber Tacho“ mindestens halten?', 60, 'm',
  'Halber Tacho: 120 km/h ÷ 2 = 60 m. Das entspricht etwa einem Zeitabstand von knapp 2 Sekunden.');
q('aut', 4, '', 'Sie nähern sich auf der Autobahn einem Stauende. Was ist richtig?',
  ['+Rechtzeitig Geschwindigkeit verringern', '+Warnblinklicht einschalten, um Nachfolgende zu warnen', 'Bis zuletzt auf dem Fahrstreifen mit der schnellsten Kolonne bleiben'],
  '§ 16 Abs. 2 StVO erlaubt Warnblinklicht, um auf einen Stau oder eine Gefahr hinzuweisen. Auffahrunfälle am Stauende sind besonders schwer.');
q('aut', 5, '', 'Im Radio wird ein Falschfahrer auf Ihrem Autobahnabschnitt gemeldet. Wie verhalten Sie sich?',
  ['+Geschwindigkeit verringern und äußerst rechts fahren', '+Nicht überholen und Abstand zum Vordermann vergrößern', 'Auf den linken Fahrstreifen wechseln'],
  'Falschfahrer sind meist auf dem aus ihrer Sicht rechten, also Ihrem linken Fahrstreifen unterwegs.');
q('aut', 4, '', 'Worauf müssen Sie bei starkem Seitenwind achten?',
  ['+Besonders an Brücken, Waldschneisen und beim Überholen von Lkw mit Windstößen rechnen', '+Geschwindigkeit verringern und das Lenkrad fest halten', 'Schneller fahren, damit der Wind weniger Angriffsfläche hat'],
  'Seitenwind kann das Fahrzeug plötzlich versetzen, besonders mit Dachbox oder Anhänger.');
q('aut', 3, '', 'Sie verlassen nach langer schneller Fahrt die Autobahn. Was ist zu beachten?',
  ['+Ich schätze meine Geschwindigkeit leicht zu niedrig ein und sollte auf den Tacho schauen', 'Ich kann nach der Ausfahrt sofort wieder beschleunigen', 'Der Verzögerungsstreifen ist zum Beschleunigen da'],
  'Nach längerer schneller Fahrt gewöhnt man sich an das Tempo. 80 km/h fühlen sich dann langsam an.');
q('aut', 3, '', 'Wie fahren Sie von der Autobahn ab?',
  ['+Rechtzeitig blinken und auf den Verzögerungsstreifen wechseln', '+Erst auf dem Verzögerungsstreifen deutlich abbremsen', 'Auf dem rechten Hauptfahrstreifen stark abbremsen'],
  'Der Verzögerungsstreifen ist zum Abbremsen da, damit der durchgehende Verkehr nicht behindert wird.');
q('aut', 3, '', 'Was gilt auf einer Kraftfahrstraße (Zeichen 331.1)?',
  ['+Halten ist verboten, auch auf Seitenstreifen', '+Nur Kraftfahrzeuge mit mehr als 60 km/h bauartbedingter Höchstgeschwindigkeit dürfen sie benutzen', 'Fußgänger und Radfahrer dürfen sie am Rand benutzen'],
  '§ 18 StVO gilt für Autobahnen und Kraftfahrstraßen. Auf Kraftfahrstraßen ist schon das Halten auf der Fahrbahn und den Seitenstreifen verboten.');
q('aut', 4, '', 'Sie wollen auf einer Landstraße überholen. Was ist zu beachten?',
  ['+Ich brauche eine deutlich längere freie Strecke, als es scheint, weil der Gegenverkehr auch fährt', '+Ich muss den Überholvorgang abbrechen, wenn ich unsicher bin', 'Ich darf dabei die zulässige Höchstgeschwindigkeit überschreiten'],
  'Beim Überholen mit 100 km/h gegen ein Fahrzeug mit 80 km/h braucht man mehrere hundert Meter freie Sicht. Die Höchstgeschwindigkeit gilt auch beim Überholen.');
q('aut', 4, '', 'Sie fahren auf einer Landstraße in eine unübersichtliche Kurve. Womit müssen Sie rechnen?',
  ['+Mit Hindernissen oder langsamen Fahrzeugen hinter der Kurve', '+Mit Gegenverkehr, der die Kurve schneidet', 'Mit freier Fahrbahn, weil das Schild keine Gefahr anzeigt'],
  'Sichtfahrgebot: In unübersichtlichen Kurven nur so schnell, dass man innerhalb der übersehbaren Strecke halten kann.');
q('aut', 4, '', 'Auf der Autobahn wird ein Fahrstreifen durch Baustellenbaken verengt. Was ist richtig?',
  ['+Die angeordnete Geschwindigkeit genau einhalten', '+Neben breiten Fahrzeugen nicht gleichauf fahren, besser versetzt', 'Auf der Baustellenspur schnell überholen'],
  'In Baustellen sind die Fahrstreifen schmaler. Versetztes Fahren verringert das Risiko seitlicher Berührungen.');
q('aut', 3, '', 'Sie fahren durch einen Tunnel. Was gilt?',
  ['+Abblendlicht einschalten', '+Wenden ist verboten', 'Im Tunnel darf ich mit Fernlicht fahren, wenn kein Gegenverkehr kommt'],
  'Zeichen 327 (Tunnel): Abblendlicht ist Pflicht, auch am Tag, und Wenden ist verboten. Bei einer Panne Warnblinklicht einschalten, Motor aus und die Notrufeinrichtungen nutzen.');

/* ───────────── Zusatzstoff: Fahrzeug, Ladung, Anhänger ───────────── */
n('kla', 3, '', 'Bis zu welcher zulässigen Gesamtmasse dürfen Sie mit der Klasse B Kraftfahrzeuge fahren?', 3500, 'kg',
  '§ 6 FeV: Klasse B gilt für Kraftfahrzeuge bis 3.500 kg zulässige Gesamtmasse.');
n('kla', 3, '', 'Wie viele Sitzplätze außer dem Fahrersitz darf ein Fahrzeug der Klasse B höchstens haben?', 8, 'Plätze',
  '§ 6 FeV: Klasse B umfasst Fahrzeuge mit nicht mehr als acht Sitzplätzen außer dem Fahrersitz.');
q('kla', 4, '', 'Welche Anhänger dürfen Sie mit der Klasse B mitführen?',
  ['+Anhänger bis 750 kg zulässiger Gesamtmasse', '+Schwerere Anhänger, wenn die zulässige Gesamtmasse der Kombination 3.500 kg nicht übersteigt', 'Jeden Anhänger bis 3.500 kg, unabhängig vom Zugfahrzeug'],
  '§ 6 FeV: Mit B dürfen Anhänger bis 750 kg oder Kombinationen bis 3.500 kg gefahren werden. Darüber ist B96 (bis 4.250 kg) oder BE nötig.');
q('kla', 3, '', 'Was erlaubt die Schlüsselzahl 96 im Führerschein der Klasse B?',
  ['+Fahrzeugkombinationen mit Anhänger über 750 kg bis 4.250 kg zulässige Gesamtmasse', 'Fahren von Kleinbussen mit 16 Plätzen', 'Fahren von Lkw bis 7,5 t'],
  'B96 wird nach einer Fahrerschulung ohne Prüfung eingetragen. Für schwerere Kombinationen braucht man die Klasse BE.');
q('kla', 4, '', 'Was müssen Sie bei der Stützlast eines Anhängers beachten?',
  ['+Die zulässige Stützlast von Zugfahrzeug und Anhängerkupplung darf nicht überschritten werden; es gilt der kleinere Wert', '+Eine zu geringe Stützlast kann das Gespann instabil machen', 'Die Stützlast spielt nur bei Wohnwagen eine Rolle'],
  'Die Stützlast ist die Kraft, mit der die Deichsel auf die Kupplung drückt. Sie sollte möglichst ausgenutzt, aber nie überschritten werden.');
q('kla', 4, '', 'Ihr Anhänger beginnt bei der Fahrt zu schlingern. Wie reagieren Sie?',
  ['+Geschwindigkeit verringern, bei gerader Strecke kräftig bremsen', '+Das Lenkrad gerade halten und nicht gegenlenken', 'Gas geben, um das Gespann zu strecken'],
  'Gegenlenken verstärkt das Aufschaukeln. Schlingern entsteht oft durch zu hohe Geschwindigkeit, falsche Beladung oder geringe Stützlast.');
q('kla', 4, '', 'Wie müssen Sie Ladung sichern?',
  ['+So, dass sie auch bei Vollbremsung oder plötzlicher Ausweichbewegung nicht verrutscht, umfällt oder herabfällt', '+So, dass kein vermeidbarer Lärm entsteht', 'Nur schwere Teile müssen gesichert werden'],
  '§ 22 Abs. 1 StVO. Verantwortlich ist der Fahrer, daneben auch der Halter und wer verladen hat.');
q('kla', 3, '', 'Wie weit darf Ladung nach hinten über das Fahrzeug hinausragen?',
  ['+Bis zu 1,5 m', '+Bei Fahrten bis 100 km bis zu 3 m', 'Unbegrenzt, wenn sie gekennzeichnet ist'],
  '§ 22 Abs. 4 StVO: Grundsätzlich bis 1,5 m, bei einer Beförderung über nicht mehr als 100 km bis 3 m.');
q('kla', 3, '', 'Ladung ragt mehr als 1 m nach hinten hinaus. Wie muss sie gekennzeichnet sein?',
  ['+Mit einer hellroten Fahne oder einem Schild von mindestens 30 × 30 cm', '+Bei Dunkelheit zusätzlich mit einer roten Leuchte', 'Mit einem weißen Tuch'],
  '§ 22 Abs. 4 StVO: Das äußerste Ende ist ab mehr als 1 m Überstand kenntlich zu machen.');
q('kla', 3, '', 'Sie beladen das Dach mit einer Dachbox. Was ist zu beachten?',
  ['+Die zulässige Dachlast darf nicht überschritten werden', '+Das Fahrzeug wird anfälliger für Seitenwind und neigt in Kurven stärker zur Seite', 'Mit Dachbox darf man nicht schneller als 50 km/h fahren'],
  'Der Schwerpunkt steigt, Fahrverhalten und Bremsweg ändern sich. Die zulässige Dachlast steht in der Betriebsanleitung.');
q('kla', 3, '', 'Welche Papiere müssen Sie beim Fahren mitführen und auf Verlangen aushändigen?',
  ['+Den Führerschein', '+Die Zulassungsbescheinigung Teil I (Fahrzeugschein)', 'Die Zulassungsbescheinigung Teil II (Fahrzeugbrief)'],
  '§ 4 FeV und § 11 FZV: Führerschein und Zulassungsbescheinigung Teil I sind mitzuführen. Teil II gehört an einen sicheren Ort, nicht ins Auto.');
q('kla', 3, '', 'Was ändert sich bei einem voll beladenen Pkw?',
  ['+Der Bremsweg wird länger', '+Das Kurvenverhalten verschlechtert sich', '+Der Reifendruck sollte nach Herstellerangabe erhöht werden', 'Das Fahrzeug beschleunigt besser'],
  'Mehr Masse bedeutet längeren Bremsweg und mehr Fliehkraft in Kurven. Zuladung und Achslasten aus der Zulassungsbescheinigung beachten.');
q('kla', 3, '', 'Was müssen Sie beim Abschleppen mit einem Abschleppseil beachten?',
  ['+Der Abstand zwischen den Fahrzeugen darf höchstens 5 m betragen', '+Beide Fahrzeuge schalten das Warnblinklicht ein', 'Das abgeschleppte Fahrzeug braucht keinen Fahrer'],
  '§ 15a StVO und § 43 StVZO: Beim Abschleppen haben beide Fahrzeuge Warnblinklicht einzuschalten. Seil oder Stange müssen gut erkennbar sein.');
q('kla', 3, '', 'Sie schleppen ein auf der Autobahn liegengebliebenes Fahrzeug ab. Was gilt?',
  ['+Die Autobahn muss an der nächsten Ausfahrt verlassen werden', 'Man darf bis zum Ziel auf der Autobahn bleiben', 'Man darf auf der Autobahn nicht abschleppen'],
  '§ 15a Abs. 1 StVO: Beim Abschleppen eines auf der Autobahn liegengebliebenen Fahrzeugs ist die Autobahn bei der nächsten Ausfahrt zu verlassen.');
q('kla', 4, '', 'Sie lenken ein abgeschlepptes Fahrzeug mit abgestelltem Motor. Was müssen Sie beachten?',
  ['+Für Bremsen und Lenken sind viel größere Kräfte nötig, weil Bremskraftverstärker und Servolenkung nicht arbeiten', '+Die Zündung einschalten, damit Lenkradschloss offen ist und Blinker funktionieren', 'Die Handbremse angezogen lassen, damit das Seil gespannt bleibt'],
  'Bremskraftverstärker und Servolenkung brauchen den laufenden Motor. Ein gleichmäßig gespanntes Seil verhindert ruckartige Belastung.');
q('kla', 3, '', 'Was muss im Pkw immer mitgeführt werden?',
  ['+Warndreieck', '+Verbandkasten', '+Warnweste', 'Feuerlöscher'],
  '§§ 35h, 53a StVZO: Verbandkasten, Warndreieck und mindestens eine Warnweste sind für Pkw vorgeschrieben. Ein Feuerlöscher ist für Pkw nicht Pflicht.');
q('kla', 3, '', 'Wie verbinden Sie die Kabel bei der Starthilfe?',
  ['+Zuerst die Pluspole beider Batterien mit dem roten Kabel verbinden', '+Das schwarze Kabel zuletzt an eine Masse des Empfängerfahrzeugs, zum Beispiel blankes Metall am Motorblock', 'Zuerst die beiden Minuspole verbinden'],
  'Reihenfolge: Plus an Plus, dann Minus der Spenderbatterie an Masse des Pannenfahrzeugs. So entstehen Funken nicht direkt an der Batterie.');
q('kla', 4, '', 'Sie fahren ein langes Gefälle hinunter. Was ist richtig?',
  ['+Einen kleineren Gang einlegen und die Motorbremse nutzen', '+Nicht dauernd bremsen, damit die Bremsen nicht überhitzen', 'Im Leerlauf rollen, um Kraftstoff zu sparen'],
  'Dauerbremsen führt zu Überhitzung und nachlassender Bremswirkung (Fading). Im Leerlauf fehlt die Motorbremse.');
q('kla', 3, '', 'Sie parken an einer steilen Straße. Was tun Sie?',
  ['+Die Feststellbremse fest anziehen', '+Einen Gang einlegen bzw. bei Automatik P wählen', '+Die Vorderräder zum Bordstein hin einschlagen, wenn es bergab geht'],
  'So rollt das Fahrzeug bei Versagen der Bremse gegen den Bordstein statt auf die Fahrbahn.');
q('kla', 3, '', 'Was ist bei Elektroautos im Stadtverkehr besonders zu beachten?',
  ['+Fußgänger und Radfahrer hören das Fahrzeug bei niedriger Geschwindigkeit kaum', '+Das Fahrzeug beschleunigt aus dem Stand sehr stark', 'Elektroautos haben keinen Bremsweg'],
  'Neue E-Autos haben ein Warngeräusch bis etwa 20 km/h, das trotzdem oft überhört wird. Das hohe Drehmoment ist sofort da.');
q('kla', 3, '', 'Worauf müssen Sie beim Fahren mit Anhänger besonders achten?',
  ['+Der Anhalteweg wird länger', '+Beim Abbiegen schneidet der Anhänger die Kurve, daher weiter ausholen', '+Beim Überholen wird eine deutlich längere Strecke benötigt', 'Der Anhänger hat keinen Einfluss auf das Fahrverhalten'],
  'Gespanne sind länger, schwerer und träger. Das gilt besonders bei Seitenwind und auf Gefällstrecken.');
q('kla', 3, '', 'Was müssen Sie vor einer Fahrt mit Anhänger kontrollieren?',
  ['+Ob die Kupplung eingerastet und gesichert ist', '+Ob die Beleuchtung des Anhängers funktioniert', '+Ob das Abreißseil angebracht ist, falls der Anhänger eine Auflaufbremse hat', 'Ob der Anhänger frisch gewaschen ist'],
  'Das Abreißseil löst die Bremse des Anhängers aus, falls er sich vom Zugfahrzeug trennt.');
q('kla', 3, '', 'Wie sollte schwere Ladung im Kofferraum oder Kombi verstaut werden?',
  ['+Möglichst weit unten und direkt an der Rückenlehne der Rücksitze', '+Mit Gurten oder einem Trennnetz gesichert', 'Lose oben auf leichter Ladung, damit sie nicht drückt'],
  'Bei einem Unfall wird ungesicherte Ladung zum Geschoss, ein 20-kg-Koffer kann bei 50 km/h mit dem Vielfachen seines Gewichts nach vorne schlagen.');
q('kla', 3, '', 'Ein Reifen verliert während der Fahrt plötzlich Luft. Wie verhalten Sie sich?',
  ['+Lenkrad festhalten und vorsichtig abbremsen', '+Warnblinklicht einschalten und an sicherer Stelle anhalten', 'Sofort eine Vollbremsung machen'],
  'Ein platter Reifen zieht zur Seite. Ruhig bremsen und möglichst geradeaus fahren, dann das Fahrzeug absichern.');
q('kla', 3, '', 'Was müssen Sie vor dem Wechsel eines Rades auf dem Seitenstreifen tun?',
  ['+Fahrzeug absichern: Warnblinklicht, Warnweste, Warndreieck', '+Feststellbremse anziehen und einen Gang einlegen', 'Den Wagenheber auf weichen Untergrund stellen'],
  'Erst absichern, dann wechseln. Auf der Autobahn ist bei Verkehrsnähe die Pannenhilfe die sicherere Wahl.');
