// node tools/boxes.mjs [id ...]  : draws the game-box covers (art/<id>.jpg and art/thumb/<id>.jpg) from
// tools/boxcover.html and tools/boxes.json. Needs the repo served at http://localhost:8765 and Playwright.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const { chromium } = await import(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright/index.mjs');
const all = JSON.parse(fs.readFileSync(new URL('./boxes.json', import.meta.url))), ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(all);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), p = await b.newPage({ viewport: { width: 1280, height: 965 } });
for (const id of ids) { await p.goto(`http://localhost:8765/tools/boxcover.html?id=${id}`); await p.waitForFunction(() => document.title === 'ok', null, { timeout: 20000 }); await p.waitForTimeout(250); await p.screenshot({ path: `/tmp/box-${id}.png` });
  execFileSync('python3', ['-c', `from PIL import Image\na=Image.open('/tmp/box-${id}.png').convert('RGB')\na.save('art/${id}.jpg',quality=84,optimize=True,progressive=True)\na.resize((520,392),Image.LANCZOS).save('art/thumb/${id}.jpg',quality=84,optimize=True)`]); fs.unlinkSync(`/tmp/box-${id}.png`); process.stdout.write(id + ' '); }
await b.close(); console.log('\n' + ids.length + ' boxes');
