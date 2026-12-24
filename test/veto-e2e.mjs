import { chromium, CHROME } from '../tools/pw.mjs';
const base = (process.env.BASE || 'http://localhost:8765/');
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
const errors = [];
const tv = await ctx.newPage(); tv.setDefaultTimeout(6000); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
await tv.evaluate(() => localStorage.clear()); await tv.reload(); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const me = await ctx.newPage(); me.setDefaultTimeout(6000); me.on('pageerror', e => errors.push('me ' + e.message));
await me.setViewportSize({ width: 390, height: 844 });
await me.goto(base + 'play.html?local=1'); await me.fill('#code', code); await me.fill('#name', 'Tom'); await me.click('#join');
await me.waitForSelector("text=You're in");
for (let i = 0; i < 3; i++) await tv.click('[data-host=addbot]');   // Sketch Telephone needs four (4 to 12)
await tv.click('[data-host=settings]'); await tv.click('[data-host="set:games"]'); await tv.click('[data-host=kids]'); await tv.click('[data-host=menu]');   // the kids switch lives under Settings
await tv.evaluate(() => document.querySelector('.gcard[data-game=sketch]').click()); await tv.click('[data-host=start]');
await me.waitForSelector('#skt', { timeout: 20000 });   // the game's title plays first
await me.fill('#skt', 'A dumb walrus'); await me.click('#skf [type=submit]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
const s1 = await st();
const mine = s1.chains.flat().find(e => e && e.text && e.text.includes('walrus'));
console.log('kids mode text:', mine?.text);
await tv.mouse.move(300, 300); await tv.click('.vetobtn[data-host=veto]'); await tv.screenshot({ path: 'test/veto-open.png' });
await tv.click('.vetolist [data-host^=hide]');
await tv.click('.vetopanel [data-host=veto]');
// Skip ahead to the reveal, pressing Next; the hidden answer must show as "(hidden by host)" and never as typed.
let seen = false;
for (let i = 0; i < 120 && !seen; i++) { const txt = await tv.textContent('#app'); if (txt.includes('hidden by host')) seen = true; if (/walrus/i.test(txt)) errors.push('walrus visible'); if ((await st())?.phase === 'over') break; await tv.click('[data-host=next]', { timeout: 500 }).catch(() => {}); await tv.waitForTimeout(400); }
const ok = seen && !errors.length;
console.log(ok ? 'ok veto-e2e' : 'FAIL veto-e2e', JSON.stringify({ maskedSeen: seen, errors }));
await b.close(); process.exit(ok ? 0 : 1);
