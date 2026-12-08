// Renders the social card (public/og.png) from scripts/og-card.html.
// Run once, and again when the card changes: npm run og
import { chromium } from 'playwright';

const TEMPLATE = new URL('./og-card.html', import.meta.url).href;
const OUT = new URL('../public/og.png', import.meta.url).pathname;

const browser = await chromium.launch({ chromiumSandbox: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(TEMPLATE);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: OUT });
} finally {
  await browser.close();
}
console.log('Social card written to public/og.png');
