// A TV for checking the iPhone app in the simulator: opens the live TV page in Chrome, prints its room code to a file, and
// once the app's player is in, adds two bots and starts Real or Rubbish. Used by .github/workflows/ios-check.yml.
// Usage: node tools/apptv.mjs <folder for code.txt and pictures> [seconds to stay open]
import fs from 'node:fs';
import { chromium, CHROME } from './pw.mjs';
const dir = process.argv[2], stay = +(process.argv[3] || 240) * 1000;
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.route(/rpc\/(track|party_track)|functions\/v1\/party-track/, r => r.abort());   // a check, not a visitor
const tv = await ctx.newPage();
const shot = n => tv.screenshot({ path: `${dir}/${n}.png` }).catch(() => {});
await tv.goto((process.env.BASE || 'https://couchcommotion.com/') + 'tv.html'); await tv.waitForSelector('.gcard[data-game=fib]', { state: 'attached', timeout: 60000 });
await tv.evaluate(() => document.querySelector('.gcard[data-game=fib]').click()); await tv.waitForSelector('.code', { timeout: 20000 });
fs.writeFileSync(`${dir}/code.txt`, (await tv.textContent('.code')).trim());
const end = Date.now() + stay;
const players = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host') || '{}').players?.map(p => p.name) || []);
while (Date.now() < end && !(await players()).length) await tv.waitForTimeout(1000);
console.log('players', await players()); await tv.waitForTimeout(20000); await shot('tv-1-joined');
for (let i = 0; i < 2; i++) { await tv.click('[data-host=addbot]').catch(e => console.log('bot', e.message.split('\n')[0])); await tv.waitForTimeout(800); }
await tv.click('[data-host=start]').catch(e => console.log('start', e.message.split('\n')[0]));
let n = 2; while (Date.now() < end) { await tv.waitForTimeout(20000); await shot(`tv-${n++}-game`); }
await b.close();
