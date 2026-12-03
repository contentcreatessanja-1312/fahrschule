/**
 * Verkehrszeichen und Ampeln als eigene, vereinfachte SVG-Zeichnungen (nach Anlage 1–4 StVO), viewBox 0 0 100 100.
 * Bewusst ohne Beschriftung, die die Lösung verraten würde. Wird von App und Web gleichermaßen genutzt.
 */

const R = '#c1121f', B = '#1d4f9c', Y = '#f6c500', K = '#16181d', W = '#fff';
const tri = (inner: string) => `<polygon points="50,7 95,86 5,86" fill="${W}" stroke="${R}" stroke-width="8" stroke-linejoin="round"/>${inner}`;
const ring = (inner: string, fill = W) => `<circle cx="50" cy="50" r="42" fill="${fill}" stroke="${R}" stroke-width="9"/>${inner}`;
const blueDisc = (inner: string) => `<circle cx="50" cy="50" r="45" fill="${B}" stroke="${W}" stroke-width="2"/>${inner}`;
const ende = (inner: string) => `<circle cx="50" cy="50" r="44" fill="${W}" stroke="#8a8f98" stroke-width="2.5"/>${inner}` +
  [-14, -7, 0, 7, 14].map(o => `<line x1="${24 + o}" y1="${76 + o}" x2="${76 + o}" y2="${24 + o}" stroke="${K}" stroke-width="2.2" clip-path="url(#zc)"/>`).join('');
const num = (t: string, c = K) => `<text x="50" y="63" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="40" fill="${c}">${t}</text>`;
const car = (x: number, c: string) => `<g fill="${c}"><path d="M${x} 62v-9l4-9h16l4 9v9z"/><rect x="${x - 1}" y="60" width="6" height="7" rx="1"/><rect x="${x + 19}" y="60" width="6" height="7" rx="1"/></g>`;
const ampel = (on: string) => `<rect x="33" y="6" width="34" height="88" rx="8" fill="${K}"/>` +
  ([['r', R, 22], ['g', Y, 50], ['n', '#1aa260', 78]] as const).map(([k, c, y]) =>
    `<circle cx="50" cy="${y}" r="11" fill="${on.includes(k) ? c : '#3a3d44'}"/>`).join('');
const S: Record<string, string> = {
  z101: tri(`<rect x="46" y="35" width="8" height="32" rx="2" fill="${K}"/><circle cx="50" cy="76" r="5" fill="${K}"/>`),
  z102: tri(`<path d="M37 44 63 78M63 44 37 78" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`),
  z131: tri(`<rect x="41" y="34" width="18" height="46" rx="4" fill="${K}"/><circle cx="50" cy="43" r="5" fill="${R}"/><circle cx="50" cy="57" r="5" fill="${Y}"/><circle cx="50" cy="71" r="5" fill="#1aa260"/>`),
  z201: `<g transform="rotate(40 50 50)"><rect x="-2" y="43" width="104" height="14" fill="${W}" stroke="${R}" stroke-width="2"/><rect x="0" y="45" width="18" height="10" fill="${R}"/><rect x="41" y="45" width="18" height="10" fill="${R}"/><rect x="82" y="45" width="18" height="10" fill="${R}"/></g><g transform="rotate(-40 50 50)"><rect x="-2" y="43" width="104" height="14" fill="${W}" stroke="${R}" stroke-width="2"/><rect x="0" y="45" width="18" height="10" fill="${R}"/><rect x="82" y="45" width="18" height="10" fill="${R}"/></g>`,
  z205: `<polygon points="5,12 95,12 50,92" fill="${W}" stroke="${R}" stroke-width="8" stroke-linejoin="round"/>`,
  z206: `<polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill="${R}" stroke="${W}" stroke-width="4"/><text x="50" y="61" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="30" fill="${W}">STOP</text>`,
  z301: tri(`<rect x="45" y="34" width="10" height="46" fill="${K}"/><rect x="33" y="53" width="34" height="5" fill="${K}"/>`),
  z306: `<polygon points="50,3 97,50 50,97 3,50" fill="${W}" stroke="${K}" stroke-width="1.5"/><polygon points="50,17 83,50 50,83 17,50" fill="${Y}"/>`,
  z307: `<defs><clipPath id="zd"><polygon points="50,17 83,50 50,83 17,50"/></clipPath></defs><polygon points="50,3 97,50 50,97 3,50" fill="${W}" stroke="${K}" stroke-width="1.5"/><polygon points="50,17 83,50 50,83 17,50" fill="${Y}"/>` +
    [-12, 0, 12].map(o => `<line x1="${22 + o}" y1="${78 + o}" x2="${78 + o}" y2="${22 + o}" stroke="${K}" stroke-width="3.5" clip-path="url(#zd)"/>`).join(''),
  z274: ring(num('70')),
  z278: `<defs><clipPath id="zc"><circle cx="50" cy="50" r="42"/></clipPath></defs>` + ende(num('70', '#8a8f98')),
  z282: `<defs><clipPath id="zc"><circle cx="50" cy="50" r="42"/></clipPath></defs>` + ende(''),
  z250: ring(''),
  z267: `<circle cx="50" cy="50" r="45" fill="${R}" stroke="${W}" stroke-width="2"/><rect x="17" y="42" width="66" height="16" fill="${W}"/>`,
  z283: `<circle cx="50" cy="50" r="42" fill="${B}" stroke="${R}" stroke-width="9"/><path d="M23 23 77 77M77 23 23 77" stroke="${R}" stroke-width="9"/>`,
  z286: `<circle cx="50" cy="50" r="42" fill="${B}" stroke="${R}" stroke-width="9"/><path d="M23 23 77 77" stroke="${R}" stroke-width="9"/>`,
  z314: `<rect x="8" y="8" width="84" height="84" rx="8" fill="${B}" stroke="${W}" stroke-width="3"/><text x="50" y="74" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="66" fill="${W}">P</text>`,
  z310: `<rect x="3" y="24" width="94" height="52" rx="4" fill="${Y}" stroke="${K}" stroke-width="3"/><text x="50" y="52" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="17" fill="${K}">Musterstadt</text><text x="50" y="67" text-anchor="middle" font-family="Barlow,Arial,sans-serif" font-size="9" fill="${K}">Landkreis Beispiel</text>`,
  z311: `<rect x="3" y="24" width="94" height="52" rx="4" fill="${Y}" stroke="${K}" stroke-width="3"/><text x="50" y="56" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="17" fill="${K}">Musterstadt</text><line x1="8" y1="72" x2="92" y2="28" stroke="${R}" stroke-width="5"/>`,
  z2741: `<rect x="12" y="4" width="76" height="92" rx="5" fill="${W}" stroke="${K}" stroke-width="2.5"/><circle cx="50" cy="38" r="25" fill="${W}" stroke="${R}" stroke-width="6"/><text x="50" y="49" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="28" fill="${K}">30</text><text x="50" y="86" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="20" fill="${K}">ZONE</text>`,
  z220: `<rect x="2" y="30" width="96" height="40" rx="3" fill="${B}" stroke="${W}" stroke-width="2"/><polygon points="8,42 74,42 74,35 93,50 74,65 74,58 8,58" fill="${W}"/><text x="40" y="54" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="600" font-size="10.5" fill="${K}">Einbahnstraße</text>`,
  z209: blueDisc(`<path d="M40 82V55q0-14 14-14h8" fill="none" stroke="${W}" stroke-width="10"/><polygon points="60,27 80,41 60,55" fill="${W}"/>`),
  z222: blueDisc(`<path d="M30 30 62 62" stroke="${W}" stroke-width="10"/><polygon points="72,48 72,72 48,72" fill="${W}"/>`),
  z276: ring(car(26, R) + car(52, K)),
  z237: blueDisc(`<g fill="none" stroke="${W}" stroke-width="4" stroke-linejoin="round"><circle cx="30" cy="62" r="12"/><circle cx="70" cy="62" r="12"/><path d="M30 62 42 44h24l4 18M42 44l12 18h16M50 36h8M42 44l-2-8h-6"/></g>`),
  z720: `<rect x="10" y="22" width="80" height="56" rx="6" fill="${K}"/><path d="M26 50h36" stroke="#1aa260" stroke-width="9"/><polygon points="58,35 78,50 58,65" fill="#1aa260"/>`,
  'ampel-gelb': ampel('g'),
  'ampel-rotgelb': ampel('rg')
};

/** Codes aller verfügbaren Zeichen (z. B. "z205", "ampel-gelb"). */
export const SIGN_CODES: readonly string[] = Object.keys(S);

/** Vollständiges SVG-Dokument eines Zeichens oder null, wenn der Code unbekannt ist. */
export function signSvg(code: string): string | null {
  const inner = S[code];
  return inner ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${inner}</svg>` : null;
}
