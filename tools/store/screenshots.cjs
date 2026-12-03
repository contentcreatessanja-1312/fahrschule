/**
 * Store-Grafiken für den Play Store (und später App Store).
 *
 * Aufruf (Repo-Wurzel), nach `npm run build:web`:
 *   npx vite-node tools/store/seed.ts > /tmp/lernstand.json
 *   node tools/store/screenshots.cjs /tmp/lernstand.json
 *
 * Ergebnis in docs/store/grafiken/:
 *   roh/*.png            echte App-Bildschirme (1080 × 1920)
 *   screenshot-*.png     mit Überschrift für den Store (1080 × 1920)
 *   feature-grafik.png   1024 × 500
 *   icon-512.png         512 × 512
 * Braucht Playwright mit Chromium.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', '..');
const DIST = path.join(ROOT, 'apps', 'mobile', 'dist');
const OUT = path.join(ROOT, 'docs', 'store', 'grafiken');
const RAW = path.join(OUT, 'roh');
const STATE_KEY = 'fahrschule.lernstand.v1';
const state = fs.readFileSync(process.argv[2], 'utf8');
const PORT = 8097;

/** Bildschirm, Überschrift, Unterzeile, Aktion vor dem Foto */
const SCREENS = [
  ['01-start', 'Dein Weg zur Theorieprüfung', 'Tagesziel, Serie und Fortschritt auf einen Blick', async (p) => { await p.goto(url('/')); }],
  ['02-frage', 'Verkehrszeichen üben', 'Eigene Übungsfragen mit Zeichen und Situationen', async (p) => {
    await p.goto(url('/quiz?mode=topic&topic=zei'));
    await p.waitForSelector('text=Antwort prüfen');
  }],
  ['03-erklaerung', 'Jede Antwort erklärt', 'Mit Begründung und Rechtsquelle', async (p) => {
    await p.goto(url('/quiz?mode=topic&topic=vor'));
    await p.waitForSelector('text=Antwort prüfen');
    const num = await p.getByPlaceholder('Zahl eingeben').count();
    if (num) await p.getByPlaceholder('Zahl eingeben').fill('50');
    else await p.getByRole('checkbox').first().click();
    await p.getByRole('button', { name: 'Antwort prüfen' }).click();
  }],
  ['04-bereitschaft', 'Ehrliches grünes Licht', 'Der Bereitschafts-Check sagt dir, wann du so weit bist', async (p) => { await p.goto(url('/readiness')); }],
  ['05-simulation', 'Prüfung simulieren', '30 Fragen, Fehlerpunkte wie in der echten Prüfung', async (p) => {
    await p.goto(url('/exam'));
    await p.getByRole('button', { name: /Simulation starten/ }).click();
  }],
  ['06-statistik', 'Schwächen gezielt üben', 'Die App merkt sich, was dir schwerfällt', async (p) => { await p.goto(url('/statistik')); }],
  ['07-shop', 'Coins sammeln, Shop entdecken', 'Power-Ups, Themes und Mini-Spiele – nur fürs Lernen', async (p) => { await p.goto(url('/shop')); }]
];

const url = (p) => `http://localhost:${PORT}${p}`;
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');

function serve() {
  const types = { '.js': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.json': 'application/json' };
  return http.createServer((req, res) => {
    let f = path.join(DIST, decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, 'index.html');
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  }).listen(PORT);
}

const FRAME = (img, title, sub) => `<html><body style="margin:0">
<div style="width:1080px;height:1920px;box-sizing:border-box;padding:90px 80px 0;background:linear-gradient(180deg,#14285a 0%,#0b1530 45%,#070d1c 100%);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#f3f6fc;overflow:hidden;text-align:center">
  <div style="font-size:76px;font-weight:800;letter-spacing:-1px;line-height:1.1">${title}</div>
  <div style="font-size:40px;color:#a5b0c6;margin-top:24px;line-height:1.3">${sub}</div>
  <div style="margin:70px auto 0;width:820px;border-radius:64px;padding:18px;background:#1e2a44;box-shadow:0 40px 120px rgba(0,0,0,.6)">
    <img src="${img}" style="display:block;width:820px;border-radius:48px">
  </div>
</div></body></html>`;

const FEATURE = (icon) => `<html><body style="margin:0">
<div style="width:1024px;height:500px;display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box;background:linear-gradient(120deg,#14285a 0%,#0b1530 55%,#070d1c 100%);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#f3f6fc">
  <img src="${icon}" style="width:260px;height:260px;border-radius:58px;box-shadow:0 20px 60px rgba(0,0,0,.5)">
  <div>
    <div style="font-size:64px;font-weight:800;letter-spacing:-1px;line-height:1.05">Theorie Klasse B</div>
    <div style="font-size:32px;color:#a5b0c6;margin-top:18px;line-height:1.35">Lernen, üben, Prüfung simulieren –<br>bis du <span style="color:#2fbf5b;font-weight:700">grünes Licht</span> bekommst.</div>
  </div>
</div></body></html>`;

(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const srv = serve();
  const b = await chromium.launch();
  // 360 × 640 bei Faktor 3 = 1080 × 1920 (Handy-Format 9:16)
  const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, locale: 'de-DE' });
  const p = await ctx.newPage();
  await p.goto(url('/'));
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [STATE_KEY, state]);
  for (const [name, , , go] of SCREENS) {
    await go(p);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: path.join(RAW, name + '.png') });
    console.log('✓ roh', name);
  }
  const f = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [name, title, sub] of SCREENS) {
    await f.setContent(FRAME(b64(path.join(RAW, name + '.png')), title, sub));
    await f.waitForTimeout(200);
    await f.screenshot({ path: path.join(OUT, `screenshot-${name}.png`) });
    console.log('✓ screenshot', name);
  }
  const icon = path.join(ROOT, 'apps', 'mobile', 'assets', 'icon.png');
  await f.setViewportSize({ width: 1024, height: 500 });
  await f.setContent(FEATURE(b64(icon)));
  await f.waitForTimeout(200);
  await f.screenshot({ path: path.join(OUT, 'feature-grafik.png') });
  await f.setViewportSize({ width: 512, height: 512 });
  await f.setContent(`<html><body style="margin:0"><img src="${b64(icon)}" style="width:512px;height:512px;display:block"></body></html>`);
  await f.screenshot({ path: path.join(OUT, 'icon-512.png') });
  console.log('✓ feature-grafik, icon-512');
  await b.close();
  srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
