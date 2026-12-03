/**
 * Erzeugt alle App-Icons aus den SVG-Quellen in diesem Ordner.
 * Aufruf (vom Repo-Wurzelordner): node tools/icons/render.cjs
 * Braucht Playwright mit Chromium (in der Claude-Umgebung vorinstalliert).
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const out = path.join(dir, '..', '..', 'apps', 'mobile', 'assets');
const svg = (n) => fs.readFileSync(path.join(dir, n), 'utf8');

const jobs = [
  // [Quelle, Ziel, Größe, transparent]
  ['icon.svg', 'icon.png', 1024, false],
  ['icon.svg', 'favicon.png', 48, false],
  ['android-background.svg', 'android-icon-background.png', 512, false],
  ['android-foreground.svg', 'android-icon-foreground.png', 512, true],
  ['android-monochrome.svg', 'android-icon-monochrome.png', 432, true],
  ['splash.svg', 'splash-icon.png', 1024, true]
];

(async () => {
  const b = await chromium.launch();
  for (const [src, dst, size, transparent] of jobs) {
    const p = await b.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    const body = svg(src).replace('<svg ', `<svg width="${size}" height="${size}" `);
    await p.setContent(`<html><body style="margin:0;background:transparent">${body}</body></html>`);
    await p.screenshot({ path: path.join(out, dst), omitBackground: transparent, clip: { x: 0, y: 0, width: size, height: size } });
    await p.close();
    console.log('✓', dst, size);
  }
  await b.close();
})();
