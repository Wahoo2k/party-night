// A phone opened before a game went live (21 Dec: Tom got "One moment…" and no controls in Bump Off). Its copy of the
// game list lacks the game for its first two page loads, as when the site still answers with old files. It must update by
// itself, come back to the same seat, and get the game's controls, with nobody touching it.
import { chromium, CHROME } from '../tools/pw.mjs';
import { ownEverything } from './_setup.mjs';
const base = process.env.BASE || 'http://localhost:8765/', out = process.argv[2], errs = [], b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); await ownEverything(ctx);
const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message)); await tv.goto(base + 'tv.html?local=1&lite=1'); await tv.waitForSelector('.code'); const code = (await tv.textContent('.code')).trim();
const ph = await ctx.newPage(); await ph.setViewportSize({ width: 390, height: 800 }); ph.on('pageerror', e => errs.push('phone ' + e.message));
let loads = 0; ph.on('framenavigated', f => { if (f === ph.mainFrame() && /play\.html/.test(f.url())) loads++; });
await ph.route('**/js/games/list.js*', async r => { const h = { ...r.request().headers() }; delete h['if-none-match']; delete h['if-modified-since']; const a = await r.fetch({ headers: h }); let t = await a.text(); if (loads <= 2 && r.request().method() === 'GET') { const n = t.replace(/^.*\bbumpoff\b.*$/m, ''); if (n === t) errs.push('list.js was not trimmed ' + a.status() + ' ' + t.length + ' ' + loads); t = n; } await r.fulfill({ response: a, body: t }); });
await ph.goto(base + 'play.html?local=1'); await ph.fill('#code', code); await ph.fill('#name', 'Ana'); await ph.click('#join'); await ph.waitForSelector('text=You\'re in');
for (let i = 0; i < 2; i++) { await tv.click('[data-host=addbot]'); await tv.waitForTimeout(200); }
const seats = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).players.map(p => p.pid + p.name).join()), before = await seats();
await tv.evaluate(() => document.querySelector('.gcard[data-game=bumpoff]').click()); for (let i = 0; i < 100 && loads < 2; i++) await tv.waitForTimeout(100); await tv.waitForTimeout(1500); const lobbyLoads = loads;
await tv.click('[data-host=start]'); await tv.waitForTimeout(700); if (await tv.$('[data-host=start]')) await tv.click('[data-host=start]');
const t0 = Date.now(); let card = false; while (Date.now() - t0 < 45000 && !(await ph.$('#bopad canvas').catch(() => null))) { card = card || await ph.evaluate(() => /updating/.test(document.body.innerText)).catch(() => false); if (card === true && out) { await ph.screenshot({ path: out + '-card.png' }).catch(() => {}); card = 1; } await tv.waitForTimeout(150); }
const pad = !!(await ph.$('#bopad canvas')), after = await seats(); if (out) { await ph.waitForTimeout(1100); await ph.screenshot({ path: out + '-pad.png' }); }
// And one tap is enough to aim.
let armed = false; if (pad) { const r = await (await ph.$('#bopad canvas')).boundingBox(); await ph.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await ph.waitForTimeout(200); armed = await ph.evaluate(() => { const l = document.querySelector('[data-bo=lock]'); return !!l && !l.disabled; }); if (out) await ph.screenshot({ path: out + '-tap.png' }); }
const ok = lobbyLoads === 2 && loads === 3 && card && pad && armed && before === after && !errs.length;
console.log(ok ? 'ok newgame-e2e' : 'FAIL', JSON.stringify({ lobbyLoads, loads, card, pad, armed, sameSeat: before === after, secs: Math.round((Date.now() - t0) / 1000), errs })); await b.close(); process.exit(ok ? 0 : 1);
