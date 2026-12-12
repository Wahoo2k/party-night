// Playwright and Chrome for the browser scripts (tests, play-throughs, covers), wherever they run: the cloud
// container (Playwright in /opt/npm-tools, Chrome in /usr/bin) or a Mac (`npm i` once for playwright-core, and the
// installed Google Chrome). Override with PLAYWRIGHT=<path to index.mjs> and CHROME=<path to the browser>.
import fs from 'node:fs';
let pw;
for (const p of [process.env.PLAYWRIGHT, '/opt/npm-tools/node_modules/playwright/index.mjs', '/opt/node-tools/node_modules/playwright/index.mjs', 'playwright-core', 'playwright']) {
  if (!p) continue;
  try { pw = await import(p); break; } catch { /* try the next place */ }
}
if (!pw) throw new Error('Playwright not found. Run `npm i` in the repo (playwright-core is a dev dependency), or set PLAYWRIGHT.');
export const { chromium, devices } = pw;
export const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium'].find(p => p && fs.existsSync(p));
if (!CHROME) throw new Error('Chrome not found. Install Google Chrome, or set CHROME to the browser\'s path.');
