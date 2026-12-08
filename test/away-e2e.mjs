// A phone that goes quiet: marked away, then dropped from the lobby; and the phone's action bar and how-to sheet.
import { chromium, CHROME } from '../tools/pw.mjs';
const out = process.env.SHOTS || 'test';
const b = await chromium.launch({ executablePath: CHROME });
const errors = []; const ok = (c, m) => { if (!c) errors.push(m); };
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto((process.env.BASE || 'http://localhost:8765/') + 'tv.html?local=1&away=12&gone=30'); await tv.waitForSelector('.gcard');
for (let i = 0; i < 5; i++) await tv.click('[data-host=addbot]');
const code = await tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).code);
const join = async name => { const p = await ctx.newPage(); await p.setViewportSize({ width: 390, height: 780 }); p.on('pageerror', e => errors.push('phone ' + e.message)); await p.goto((process.env.BASE || 'http://localhost:8765/') + 'play.html?local=1&help=1'); await p.fill('#code', code); await p.fill('#name', name); await p.click('#join'); await p.waitForSelector("text=You're in"); return p; };
const gone = await join('Ghosty'), me = await join('Remy');
const names = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).players.map(p => p.name + (p.away ? '*' : '')));
ok((await names()).includes('Ghosty'), 'joined');
await gone.close();
await tv.waitForTimeout(19000);
ok((await names()).includes('Ghosty*'), 'marked away after going quiet: ' + (await names()));
await tv.waitForTimeout(24000);
ok(!(await names()).some(n => n.startsWith('Ghosty')), 'dropped from the lobby: ' + (await names()));
ok((await names()).includes('Remy'), 'a live phone keeps its seat: ' + (await names()));
// phone guidance in Werewolf
await tv.evaluate(() => document.querySelector('.gcard[data-game=werewolf]').click()); await tv.click('[data-host=start]');
await me.waitForSelector('#helpsheet', { timeout: 8000 }).then(() => {}, () => errors.push('how-to sheet did not open on the first game'));
await me.waitForTimeout(700); await me.screenshot({ path: `${out}/away-sheet.png` });
// The role tips stay off the sheet until the player has looked at their own card, so the first sheet shows only the round steps.
ok(/Night:.*Morning:.*Vote:/s.test(await me.textContent('#helpsheet')), 'sheet explains how a round goes');
ok(!/WEREWOLF|SEER|DOCTOR|VILLAGER/.test(await me.textContent('#helpsheet')), 'sheet does not give the role away before the card is seen');
await me.click('#hsok');
// Listen first (30 Nov): while the host explains, the bar reads "Listen to the host…"; the move bar comes after.
await me.waitForSelector('.actbar.go', { timeout: 60000 }).catch(() => {});
ok(await me.locator('.actbar.go').count() === 1, 'action bar says it is your move: ' + (await me.evaluate(() => document.querySelector('.actbar')?.className + ' | ' + document.querySelector('#app').innerText.replace(/\s+/g, ' ').slice(0, 160))));
// One message per screen (5 Dec): the bar drops its second line when the card already says it, so "hold" may be on either.
ok(/hold/i.test(await me.textContent('#app')), 'the phone says what to do (hold to see your role): ' + (await me.textContent('.actbar')));
await me.screenshot({ path: `${out}/away-phone.png` });
console.log(errors.length ? 'FAIL\n' + errors.join('\n') : 'ok away-e2e'); await b.close(); process.exit(errors.length ? 1 : 0);
