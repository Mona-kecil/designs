import { existsSync } from 'node:fs';

/** A local Chrome for the scripts that render pages. CHROME_PATH wins. */
export function findChrome() {
  return [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find((p) => p && existsSync(p));
}
