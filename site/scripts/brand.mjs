// Draw every icon size and the share image from public/icon.svg, so the SVG stays the one source.
//
//   node scripts/brand.mjs
//
// Writes into public/: icon-192.png, icon-512.png, apple-touch-icon.png (180, square: iOS rounds it), favicon.ico (32),
// and og.png (1200×630: the icon top-left, the name bottom-left, on the light page color).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { findChrome } from './chrome.mjs';

const PUBLIC = new URL('../public/', import.meta.url).pathname;
const svg = readFileSync(join(PUBLIC, 'icon.svg'), 'utf8');
const square = svg.replace(/(<rect width="32" height="32") rx="\d+"/, '$1');

const browser = await chromium.launch({ executablePath: findChrome() });
const page = await browser.newPage();
async function png(source, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${source}`);
  return page.screenshot({ omitBackground: true });
}

writeFileSync(join(PUBLIC, 'icon-192.png'), await png(svg, 192));
writeFileSync(join(PUBLIC, 'icon-512.png'), await png(svg, 512));
writeFileSync(join(PUBLIC, 'apple-touch-icon.png'), await png(square, 180));

// An .ico can hold a PNG as is: a 6-byte header and one 16-byte directory entry.
const ico32 = await png(svg, 32);
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); // type: icon
head.writeUInt16LE(1, 4); // one image
head.writeUInt8(32, 6); // width
head.writeUInt8(32, 7); // height
head.writeUInt16LE(1, 10); // color planes
head.writeUInt16LE(32, 12); // bits per pixel
head.writeUInt32LE(ico32.length, 14);
head.writeUInt32LE(22, 18); // image data offset
writeFileSync(join(PUBLIC, 'favicon.ico'), Buffer.concat([head, ico32]));

await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<style>
  * { margin: 0; }
  body { box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; height: 630px;
    padding: 72px; background: #ececec; color: #0d0d0d; font: 700 170px/1 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    letter-spacing: -0.045em; -webkit-font-smoothing: antialiased; }
  svg { width: 120px; height: 120px; }
</style>${svg}<p>Designs</p>`);
writeFileSync(join(PUBLIC, 'og.png'), await page.screenshot());

await browser.close();
console.log('Wrote icon-192.png, icon-512.png, apple-touch-icon.png, favicon.ico, og.png');
