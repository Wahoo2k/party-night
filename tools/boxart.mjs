// node tools/boxart.mjs [id ...] : draws the grown-up box pictures (tools/boxart.html) into art/<id>-box.jpg.
// Needs the repo served at http://localhost:8765. Then run tools/boxes.mjs for the same ids to rebuild the boxes.
import { execFileSync } from 'node:child_process';
const { chromium } = await import(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright/index.mjs');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['blackjack', 'charades', 'hunt', 'imposter', 'taboo', 'caption', 'bluffcards', 'shade', 'survive'];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), p = await b.newPage({ viewport: { width: 1280, height: 965 } });
for (const id of ids) {
  await p.goto(`http://localhost:8765/tools/boxart.html?id=${id}`); await p.waitForFunction(() => document.title === 'ok', null, { timeout: 20000 }); await p.waitForTimeout(200);
  await p.screenshot({ path: `/tmp/boxart-${id}.png` });
  execFileSync('python3', ['-c', `from PIL import Image\nImage.open('/tmp/boxart-${id}.png').convert('RGB').save('art/${id}-box.jpg',quality=86,optimize=True,progressive=True)`]);
  process.stdout.write(id + ' ');
}
await b.close();
