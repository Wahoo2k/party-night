// Pull It Off, the all-night side game (5 Dec: it used to be a 15-minute game of its own). Started from its card, it
// switches secret missions on behind every other game: each phone gets a 🕵️ button with three missions, a claim shows
// in a corner box on the TV, it keeps running while another game is played, and the launcher's chip ends it.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { ownEverything, pickGame } from './_setup.mjs';
const base = 'http://localhost:8765/', errors = [], notes = [];
const ok = (c, m) => { notes.push((c ? 'ok: ' : 'FAIL: ') + m); if (!c) errors.push(m); };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); await ownEverything(ctx);
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const phones = {};
for (const n of ['Tom', 'Ana', 'Raj']) { const p = await ctx.newPage(); await p.setViewportSize({ width: 390, height: 844 }); p.on('pageerror', e => errors.push(n + ' ' + e.message)); await p.goto(base + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', n); await p.click('#join'); await p.waitForSelector("text=You're in"); phones[n] = p; }
const H = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
// 1. Its card switches the missions on; no game screen opens.
await pickGame(tv, 'dares'); for (let i = 0; i < 3 && !(await H()).side; i++) { await tv.click('[data-host=start]', { timeout: 1500 }).catch(() => {}); await tv.waitForTimeout(600); }
let h = await H();
ok(!!h.side && !h.state, 'starting Pull It Off switches the side game on without starting a game');
ok(await tv.locator('[data-host=sideoff]').count() >= 1, 'the launcher shows the "Missions on" chip');
// 2. Every phone gets the button and three missions.
await phones.Tom.waitForSelector('#sidebtn', { timeout: 8000 }).catch(() => {});
ok(!!(await phones.Tom.$('#sidebtn')) && !!(await phones.Raj.$('#sidebtn')), 'phones get the 🕵️ button');
await phones.Tom.click('#sidebtn'); await phones.Tom.waitForSelector('[data-done]', { timeout: 5000 }).catch(() => {});
ok(await phones.Tom.locator('[data-done]').count() === 3, 'three secret missions on the phone');
// 3. It keeps running behind another game.
await pickGame(tv, 'fib'); for (let i = 0; i < 40 && !(await H()).state; i++) { await tv.click('[data-host=start]', { timeout: 300 }).catch(() => {}); for (const p of Object.values(phones)) { await p.click('#rdy', { timeout: 100 }).catch(() => {}); await p.click('#hsok', { timeout: 100 }).catch(() => {}); } await tv.waitForTimeout(400); }
h = await H(); ok(!!h.state && !!h.side, 'another game starts and the missions stay on');
await phones.Ana.waitForSelector('#sidebtn', { timeout: 8000 }).catch(() => {});
ok(!!(await phones.Ana.$('#sidebtn')), 'the button is still there during the other game');
// 4. A claim shows on the TV, and another player can cry foul.
await phones.Ana.click('#sidebtn'); await phones.Ana.click('[data-done]', { timeout: 5000 }); await tv.waitForTimeout(1500);
ok(!!(await tv.$('#sidebox')), 'a claim shows in the corner box on the TV');
await phones.Raj.click('#sidebtn'); const foul = await phones.Raj.waitForSelector('[data-foul]', { timeout: 5000 }).catch(() => null);
ok(!!foul, 'another phone can cry foul on the claim');
// 5. Ending it from the launcher.
// (the TV app's Back button: the first press asks, the second ends the game)
await tv.evaluate(() => window.partyBack()); await tv.waitForTimeout(300); await tv.evaluate(() => window.partyBack()); await tv.waitForTimeout(900);
if ((await H()).state) { await tv.evaluate(() => document.querySelector('[data-host=lobby]')?.click()); await tv.waitForTimeout(700); }
await tv.click('[data-host=sideoff]', { timeout: 5000 }).catch(() => errors.push('no "Missions on" chip to end the side game')); await tv.waitForTimeout(800);
ok(!(await H()).side, 'the chip ends the side game');
await phones.Tom.waitForTimeout(1500); ok(!(await phones.Tom.$('#sidebtn')), 'the button leaves the phones');
console.log(notes.join('\n')); console.log(errors.length ? 'FAILED dares-e2e: ' + errors.join(' | ') : 'ok dares-e2e');
await b.close(); process.exit(errors.length ? 1 : 0);
