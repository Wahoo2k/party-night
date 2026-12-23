// Everything around the games (5 Dec launch-readiness run): Settings with only a remote, and the joining edge cases.
//  A. Settings: opens on its first page's name; no page scrolls; every control can be reached with the arrows; changing
//     a setting keeps the focus where it was; Escape goes back to the games.
//  B. Joining: a wrong code says so within a few seconds and offers the way back; two phones with one name; the spectator page also
//     recovers from a wrong code. (The full-room check used Hearts, the only four-seat game; it left with Hearts, shelved 8 Dec.)
import { chromium, CHROME } from '../tools/pw.mjs';
import { freshCustomer } from './_setup.mjs';
const base = (process.env.BASE || 'http://localhost:8765/'), errors = [], notes = [];
const ok = (c, m) => { notes.push((c ? 'ok: ' : 'FAIL: ') + m); if (!c) errors.push(m); };
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); await freshCustomer(ctx);
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code'); await tv.waitForTimeout(5500);   // past the logo
const code = (await tv.textContent('.code')).trim();
const at = () => tv.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return { id: a.dataset?.host || a.dataset?.game || a.tagName, on: r.top >= 0 && r.bottom <= innerHeight && r.width > 0 }; });
const press = async k => { await tv.keyboard.press(k); await tv.waitForTimeout(220); return at(); };
// ---- A. Settings with a remote ----
for (let i = 0; i < 8 && (await at()).id !== 'settings'; i++) await press('ArrowUp');
ok((await at()).id === 'settings', 'Up from the games reaches Settings');
await press('Enter'); await tv.waitForTimeout(500);
let f = await at(); ok(f.id === 'set:sound' && f.on, 'Settings opens on the name of its first page, on screen (' + f.id + ')');
// Down the list of pages: each shows its rows; Right goes in, Down walks them, Left comes back to the page's name.
const tabs = await tv.evaluate(() => [...document.querySelectorAll('.setnav [data-host^="set:"]')].map(e => e.dataset.host));
let offscreen = 0, missed = [], scrolls = [], count = 0;
for (const [i, t] of tabs.entries()) {
  if (i) f = await press('ArrowDown');
  ok(f.id === t, 'Down the list reaches ' + t + ' (' + f.id + ')');
  const box = await tv.evaluate(() => { const p = document.querySelector('.setpage'); return { rows: [...p.querySelectorAll('button:not([disabled])')].map(e => e.dataset.host), over: p.scrollHeight - p.clientHeight }; });
  if (box.over > 1) scrolls.push(t);
  const got = []; f = await press('ArrowRight'); got.push(f.id); if (!f.on) offscreen++;
  for (let k = 1; k < box.rows.length; k++) { f = await press('ArrowDown'); got.push(f.id); if (!f.on) offscreen++; }
  missed.push(...box.rows.filter(x => !got.includes(x))); count += box.rows.length;
  f = await press('ArrowLeft'); ok(f.id === t, 'Left from a row goes back to ' + t + ' (' + f.id + ')');
}
f = await press('ArrowDown'); ok(f.id === 'menu' && f.on, 'the last stop in the list is Back to games');
ok(count > 20 && !missed.length, 'every Settings control can be reached with the arrows' + (missed.length ? ' (not reached: ' + missed.join(', ') + ')' : ` (${count})`));
ok(!offscreen, 'the focus is never left off the screen');
ok(!scrolls.length, 'every page fits a 960×540 TV without scrolling ' + scrolls.join(', '));
await tv.evaluate(() => document.querySelector('[data-host="set:games"]').focus()); f = await press('Enter'); ok(f.id === 'kids', 'OK on a page name goes into the page (' + f.id + ')');
await tv.evaluate(() => document.querySelector('[data-host=howto]').focus()); f = await press('Enter'); ok(f.id === 'howto' && f.on, 'changing the last row keeps the focus on it, on screen'); await press('Enter');
await tv.evaluate(() => document.querySelector('[data-host=relaxed]').focus());
const timer = () => tv.textContent('[data-host=relaxed] .on'), was = await timer(); f = await press('Enter');
ok(f.id === 'relaxed' && (await timer()) !== was, 'OK steps to the next choice and the focus stays on it (' + f.id + ')');
await tv.evaluate(() => document.querySelector('[data-host=relaxed] [data-i="0"]').click()); ok((await timer()) === 'Normal', 'a press on a choice picks that one');
await tv.evaluate(() => document.querySelector('[data-host="set:sound"]').focus());
const vols = []; for (let i = 0; i < 4; i++) { await tv.evaluate(() => document.querySelector('[data-host=music]').focus()); await press('Enter'); vols.push(await tv.textContent('[data-host=music] .on')); }
ok(vols.join() === 'Off,Low,Medium,Full', 'volume steps Off, Low, Medium, Full (' + vols.join() + ')');
await press('Escape'); await tv.waitForTimeout(400);
ok(!(await tv.$('.setrow')), 'Escape (the TV app\'s Back) leaves Settings');
// "Link this screen": fits, and Back closes it
await tv.evaluate(() => document.querySelector('[data-host=linktv]').click()); await tv.waitForTimeout(500);
ok(await tv.evaluate(() => { const b = document.querySelector('.linksheet [data-linkclose]')?.getBoundingClientRect(); return !!b && b.bottom <= innerHeight; }), 'the "Link this screen" sheet fits a 960×540 TV, Close button included');
await tv.evaluate(() => window.partyBack()); await tv.waitForTimeout(300);
ok(!(await tv.$('.linksheet')), 'Back closes the link sheet');
// ---- B. Joining ----
const phone = async (q = '') => { const p = await ctx.newPage(); await p.setViewportSize({ width: 390, height: 844 }); p.on('pageerror', e => errors.push('phone ' + e.message)); await p.goto(base + 'play.html?local=1' + q); return p; };
const T = async p => (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const H = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
const wrong = code === 'ZZZZ' ? 'YYYY' : 'ZZZZ';
const w = await phone(); await w.fill('#code', wrong); await w.fill('#name', 'Wendy'); await w.click('#join');
await w.waitForSelector('#back', { timeout: 9000 }).catch(() => {});
ok(/No answer from/.test(await T(w)) && !!(await w.$('#back')), 'a wrong code says so within a few seconds and offers "Change code"');
await w.click('#back').catch(() => {}); await w.waitForTimeout(300);
ok(!!(await w.$('#code')) && !new RegExp(wrong).test(await w.textContent('#status')), 'Change code goes back to the form and the old room chip is gone');
await w.fill('#code', code.toLowerCase()); await w.fill('#name', 'Ann'); await w.click('#join'); await w.waitForSelector("text=You're in");
const p2 = await phone(); await p2.fill('#code', code); await p2.fill('#name', 'ann'); await p2.click('#join'); await p2.waitForSelector("text=You're in");
ok(/ann 2/.test(await T(p2)) && /already had that name/.test(await T(p2)), 'a second phone with the same name gets a number and is told why');
const p3 = await phone('&code=' + code); ok((await p3.inputValue('#code')) === code, 'the TV\'s QR link fills in the room code');
await p3.fill('#name', 'Cy'); await p3.click('#join'); await p3.waitForSelector("text=You're in");
const p4 = await phone(); await p4.fill('#code', code); await p4.fill('#name', 'Dee'); await p4.click('#join'); await p4.waitForSelector("text=You're in");
const sp = await ctx.newPage(); await sp.setViewportSize({ width: 1280, height: 720 }); sp.on('pageerror', e => errors.push('watch ' + e.message));
await sp.goto(base + 'watch.html?local=1'); await sp.fill('#wc', wrong); await sp.click('#wf button');
await sp.waitForSelector('#wback', { timeout: 9000 }).catch(() => {});
ok(!!(await sp.$('#wback')), 'the spectator page offers "Change code" after a wrong code');
await sp.click('#wback').catch(() => {}); await sp.fill('#wc', code).catch(() => {}); await sp.click('#wf button').catch(() => {});
await sp.waitForFunction(() => !document.querySelector('.wjoin'), null, { timeout: 8000 }).catch(() => {});
ok(!(await sp.$('.wjoin')), 'and shows the TV once the right code is typed');
console.log(notes.join('\n')); console.log(errors.length ? 'FAILED around-e2e: ' + errors.join(' | ') : 'ok around-e2e');
await b.close(); process.exit(errors.length ? 1 : 0);
