import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { fonts } from './fontroute.mjs';
import fs from 'fs';
const mode = process.argv[2], out = process.argv[3];
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } }); await fonts(ctx);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + process.cwd() + '/promo.html'); await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
if (mode === 'keys') { for (const t of [1.6, 2.6, 5.5, 9.6, 12.5, 14.2, 17.0, 20.3]) { await p.evaluate(t => frame(t), t); await p.screenshot({ path: `${out}/k-${t}.jpg`, type: 'jpeg', quality: 80 }); } }
else { const [a, z] = [Number(process.argv[4]), Number(process.argv[5])]; fs.mkdirSync(out, { recursive: true }); let n = 0; for (let f = Math.round(a * 30); f < Math.round(z * 30); f++) { await p.evaluate(t => frame(t), f / 30); await p.screenshot({ path: `${out}/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); } console.log('frames', n); }
await b.close();
