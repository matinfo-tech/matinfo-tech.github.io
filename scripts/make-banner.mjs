// Renders the organization profile banner from scripts/banner.html, at both sizes the profile keeps.
// Usage: npm run banner -- <assets directory of the .github repository>
// Example: npm run banner -- ../github/profile/assets
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const outDir = process.argv[2];
if (!outDir) {
  console.error('Give the output directory, e.g. npm run banner -- ../github/profile/assets');
  process.exit(1);
}

const TEMPLATE = new URL('./banner.html', import.meta.url).href;
const SIZES = [
  { file: 'banner.png', width: 2048, height: 768 },
  { file: 'banner_1280.png', width: 1280, height: 532 },
];

const browser = await chromium.launch({ chromiumSandbox: true });
try {
  for (const { file, width, height } of SIZES) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(TEMPLATE);
    await page.evaluate(() => document.fonts.ready);
    const path = resolve(outDir, file);
    await page.screenshot({ path });
    await page.close();
    console.log(`Banner written to ${path}`);
  }
} finally {
  await browser.close();
}
