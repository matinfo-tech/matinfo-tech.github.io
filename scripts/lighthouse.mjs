// Runs Lighthouse on every page of the built site and fails under the target score.
// Usage: npm run build && npm run lighthouse
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { serveDist } from './serve-dist.mjs';

const run = promisify(execFile);
const PAGES = ['/', '/products/', '/products/pii-airlock/', '/products/markdown-pdf-export/', '/products/vitepress-plugins/', '/about/'];
const TARGET = 95;
const LIGHTHOUSE = new URL('../node_modules/.bin/lighthouse', import.meta.url).pathname;

const server = await serveDist();
let failed = false;
try {
  for (const path of PAGES) {
    const { stdout } = await run(
      LIGHTHOUSE,
      [server.origin + path, '--output=json', '--quiet', '--chrome-flags=--headless=new'],
      { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, maxBuffer: 64 * 1024 * 1024 },
    );
    const { categories } = JSON.parse(stdout);
    const scores = Object.values(categories).map((category) => `${category.title} ${Math.round(category.score * 100)}`);
    if (Object.values(categories).some((category) => category.score * 100 < TARGET)) failed = true;
    console.log(`${path.padEnd(34)} ${scores.join(' | ')}`);
  }
} finally {
  await server.close();
}
if (failed) {
  console.error(`\nAt least one score is under ${TARGET}.`);
  process.exit(1);
}
