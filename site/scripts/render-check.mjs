// Render every template in every style, on desktop and phone, and check what only shows up once it's drawn.
//
//   node scripts/render-check.mjs [--shots <dir>]   (after `npm run build`)
//
// Fails (exit 1) on a hard break: the page scrolls sideways.
// Warns on design judgment: a hole in the grid, or a block with a big empty space at the bottom.
// With --shots, saves a desktop screenshot of each template and style for the design review.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const SITE = new URL('..', import.meta.url).pathname;
const DIST = join(SITE, 'dist');
const ROOT = join(SITE, '..');
const shotsAt = process.argv.indexOf('--shots');
const shots = shotsAt > 0 ? process.argv[shotsAt + 1] : null;

const styles = readdirSync(join(ROOT, 'styles')).filter((n) => statSync(join(ROOT, 'styles', n)).isDirectory());
const templates = [...readFileSync(join(SITE, 'src/lib/affects.ts'), 'utf8').matchAll(/\['(\w+)', '[^']+'\]/g)].map((m) => m[1]);
const VIEWPORTS = { desktop: { width: 1280, height: 900 }, phone: { width: 390, height: 844 } };

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  return candidates.find((p) => p && existsSync(p));
}

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
function serve() {
  const server = createServer((req, res) => {
    let path = join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!existsSync(path)) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'text/plain' }).end(readFileSync(path));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// Runs in the page: measure the visible template.
function measure() {
  const page = document.querySelector('[data-template]:not([hidden])');
  const name = (el) => el.querySelector('h1, h2, h3')?.textContent.trim().slice(0, 40) || el.className;
  const result = { overflow: document.documentElement.scrollWidth > innerWidth + 1, holes: [], empty: [] };

  for (const layout of page.querySelectorAll('.layout')) {
    const cs = getComputedStyle(layout);
    const box = layout.getBoundingClientRect();
    const tracks = (list, start, gap) => {
      let at = start;
      return list.split(' ').map(parseFloat).map((size) => {
        const track = [at, at + size];
        at += size + gap;
        return track;
      });
    };
    const cols = tracks(cs.gridTemplateColumns, box.left + parseFloat(cs.paddingLeft), parseFloat(cs.columnGap) || 0);
    const rows = tracks(cs.gridTemplateRows, box.top + parseFloat(cs.paddingTop), parseFloat(cs.rowGap) || 0);
    const blocks = [...layout.children].map((el) => el.getBoundingClientRect());
    rows.forEach(([top, bottom], r) =>
      cols.forEach(([left, right], c) => {
        const x = (left + right) / 2;
        const y = (top + bottom) / 2;
        if (!blocks.some((b) => b.left <= x && x <= b.right && b.top <= y && y <= b.bottom)) result.holes.push(`row ${r + 1}, column ${c + 1}`);
      }),
    );
  }

  for (const block of page.querySelectorAll('.block')) {
    const box = block.getBoundingClientRect();
    const cs = getComputedStyle(block);
    const inner = box.bottom - parseFloat(cs.paddingBottom) - parseFloat(cs.borderBottomWidth);
    const content = Math.max(...[...block.children].map((el) => el.getBoundingClientRect().bottom));
    const gap = inner - content;
    if (gap > 120 && gap > box.height * 0.3) result.empty.push(`"${name(block)}" has ${Math.round(gap)}px empty at the bottom`);
  }
  return result;
}

const chrome = findChrome();
if (!chrome) {
  console.log('warn  render check skipped: no Chrome found (set CHROME_PATH)');
  process.exit(0);
}
if (!existsSync(join(DIST, 'preview/index.html'))) {
  console.error('render check: build the site first (npm run build)');
  process.exit(1);
}
if (shots) mkdirSync(shots, { recursive: true });

const server = await serve();
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: chrome });
const failures = [];
const warnings = [];

for (const style of styles) {
  for (const [viewport, size] of Object.entries(VIEWPORTS)) {
    const page = await browser.newPage({ viewport: size });
    page.on('pageerror', (e) => failures.push(`${style}/${viewport}: script error: ${e.message}`));
    for (const template of templates) {
      await page.goto(`${origin}/preview/?embed=1&style=${style}&color=monotone&font=system&theme=light&template=${template}`);
      await page.waitForLoadState('load');
      const at = `${template} in ${style} on ${viewport}`;
      const m = await page.evaluate(measure);
      if (m.overflow) failures.push(`${at}: the page scrolls sideways`);
      if (m.holes.length) warnings.push(`${at}: hole in the grid at ${m.holes.join('; ')}`);
      for (const e of m.empty) warnings.push(`${at}: ${e}`);
      if (shots && viewport === 'desktop') await page.screenshot({ path: join(shots, `${template}-${style}.png`), fullPage: true });
    }
    await page.close();
  }
}
await browser.close();
server.close();

for (const w of warnings) console.log(`warn  ${w}`);
for (const f of failures) console.log(`FAIL  ${f}`);
const pages = styles.length * templates.length * Object.keys(VIEWPORTS).length;
console.log(`\nRendered ${pages} pages: ${failures.length} failure(s), ${warnings.length} warning(s).`);
process.exit(failures.length ? 1 : 0);
