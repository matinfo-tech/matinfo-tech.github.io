// Checks the built site: screenshots, accessibility, links and third-party requests.
// Usage: npm run build && npm run verify [output directory]
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from 'playwright';
import { serveDist } from './serve-dist.mjs';

const DIST = new URL('../dist/', import.meta.url).pathname;
const PAGES = ['/', '/products/', '/products/pii-airlock/', '/products/markdown-pdf-export/', '/products/vitepress-plugins/', '/about/', '/404.html'];
const WIDTHS = [375, 1440];
const SCHEMES = ['light', 'dark'];

const outDir = process.argv[2] ?? join(tmpdir(), 'mt-verify');
const problems = [];
const externalLinks = new Set();

function pageName(path) {
  return path === '/' ? 'home' : path.replace(/^\/|\/$|\.html$/g, '').replaceAll('/', '_');
}

async function checkPage(browser, origin, path, width, scheme) {
  const label = `${path} ${width}px ${scheme}`;
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(origin) && !url.startsWith('data:')) problems.push(`${label}: request to another host, ${url}`);
  });
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('404')) problems.push(`${label}: console error, ${message.text()}`);
  });

  await page.goto(origin + path);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(outDir, `${pageName(path)}-${width}-${scheme}.png`), fullPage: true });

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) problems.push(`${label}: the page is ${overflow}px wider than the screen`);

  const { violations } = await new AxeBuilder({ page }).analyze();
  for (const violation of violations) {
    problems.push(`${label}: ${violation.id} (${violation.nodes.length}), ${violation.nodes[0].target.join(' ')}`);
  }

  const links = await page.$$eval('a[href]', (anchors) => anchors.map((anchor) => anchor.getAttribute('href')));
  for (const href of links) {
    if (href.startsWith('https://')) externalLinks.add(href);
    else if (href.startsWith('/')) {
      const target = href.split('#')[0];
      const file = join(DIST, target.endsWith('/') ? `${target}index.html` : target);
      if (!existsSync(file)) problems.push(`${label}: broken internal link ${href}`);
    }
  }
  await context.close();
}

async function checkExternalLink(url) {
  try {
    const response = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (link check)' } });
    // 403 and 429 are bot protection on marketplaces, not broken links.
    if (!response.ok && ![403, 429].includes(response.status)) problems.push(`external link ${url} answered ${response.status}`);
  } catch (error) {
    problems.push(`external link ${url} failed: ${error.message}`);
  }
}

await mkdir(outDir, { recursive: true });
const server = await serveDist();
const browser = await chromium.launch({ chromiumSandbox: true });
try {
  for (const path of PAGES) {
    for (const width of WIDTHS) {
      for (const scheme of SCHEMES) await checkPage(browser, server.origin, path, width, scheme);
    }
  }
} finally {
  await browser.close();
  await server.close();
}
await Promise.all([...externalLinks].map(checkExternalLink));

console.log(`Screenshots: ${outDir}`);
console.log(`External links checked: ${externalLinks.size}`);
if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):\n${[...new Set(problems)].join('\n')}`);
  process.exit(1);
}
console.log('No problems found.');
