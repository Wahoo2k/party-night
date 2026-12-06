// A to Boom in a browser: a word the game doesn't know is put to the room. Three real phones: one types nonsense,
// the others strike it (the bomb goes off, that player is out); the next unknown word is voted in and the bomb moves on.
// Pictures of the TV and the phones go to /tmp/potato-*.png. Local server on 8765.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { listened, pickGame } from './_setup.mjs';
const base = 'http://localhost:8765/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
const errs = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
await tv.evaluate(() => localStorage.clear()); await tv.reload(); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const phones = {};
for (const n of ['Tom', 'Ann', 'Raj']) {
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(n + ' ' + e.message));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(base + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', n); await p.click('#join');
  await p.waitForSelector("text=You're in"); phones[n] = p;
}
await pickGame(tv, 'potato'); await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok:', m); };
await listened(phones.Tom, 60000);
const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const holderPhone = async () => { for (let i = 0; i < 200; i++) { const s = await st(); if (s?.phase === 'ready') await tv.click('[data-host=next]', { timeout: 800 }).catch(() => {}); for (const [n, p] of Object.entries(phones)) if (await p.$('#pt')) return [n, p, s]; await tv.waitForTimeout(300); } throw new Error('nobody got the bomb'); };
const done = { struck: false, stood: false, known: false };
for (let turn = 0; turn < 12 && !(done.struck && done.stood && done.known); turn++) {
  const [n, p] = await holderPhone(); let s = await st();
  if (s.phase !== 'live') { await tv.waitForTimeout(400); continue; }
  const letter = L[s.li % 26], others = Object.entries(phones).filter(x => x[0] !== n);
  if (done.struck && done.stood) {   // a word from the list goes straight through
    const { LISTS } = await import('../js/games/potato-words.js'), cat = (await tv.evaluate(() => document.querySelector('.pkick')?.textContent)) || '';
    const w = (LISTS[cat] || '').split(',').map(x => x.trim()).find(x => x[0]?.toUpperCase() === letter && !(s.words || []).some(y => y.text.toLowerCase() === x.toLowerCase()));
    if (!w) { await tv.waitForTimeout(1500); continue; }
    await p.fill('#pt', w); await p.click('#pf button'); await tv.waitForTimeout(700); s = await st();
    ok(s.phase !== 'check' && s.words.at(-1).text === w && !s.words.at(-1).struck, `"${w}" is on the list for ${cat}: straight through`); done.known = true; continue;
  }
  const word = letter + 'zzqx' + turn;
  await p.fill('#pt', word); await p.click('#pf button'); await tv.waitForTimeout(700); s = await st();
  if (s.phase !== 'check') { console.log('no check in this category; next turn'); continue; }
  if (!done.struck) {
    await tv.waitForTimeout(1500); await tv.screenshot({ path: '/tmp/potato-tv-check.png' }); await p.screenshot({ path: '/tmp/potato-phone-mine.png' }); await others[0][1].screenshot({ path: '/tmp/potato-phone-vote.png' });
    const fit = await others[0][1].evaluate(() => { const bs = [...document.querySelectorAll('[data-fit]')].map(x => x.getBoundingClientRect()); return { n: bs.length, h: Math.min(...bs.map(r => r.height)), bottom: Math.max(...bs.map(r => r.bottom)), scroll: document.documentElement.scrollHeight - innerHeight }; });
    ok(fit.n === 2 && fit.h >= 44 && fit.scroll <= 0 && fit.bottom <= 844, 'two thumb-sized buttons, no scrolling ' + JSON.stringify(fit));
    await others[0][1].click('[data-fit="0"]'); await tv.waitForTimeout(400); await others[0][1].screenshot({ path: '/tmp/potato-phone-voted.png' });
    await others[1][1].click('[data-fit="0"]'); await tv.waitForTimeout(900); const s2 = await st();
    await tv.screenshot({ path: '/tmp/potato-tv-struck.png' });
    ok(s2.phase === 'boom' && s2.li === s.li && s2.words.at(-1).struck && !s2.alive.includes(s.check.pid), 'struck: the bomb goes off, that player is out, same letter');
    await p.screenshot({ path: '/tmp/potato-phone-out.png' }); done.struck = true;
  } else {
    await others[0][1].click('[data-fit="1"]'); await others[1][1].click('[data-fit="1"]'); await tv.waitForTimeout(900); const s2 = await st();
    await tv.screenshot({ path: '/tmp/potato-tv-stood.png' });
    ok(s2.li === s.li + 1 && s2.words.at(-1).voted && !s2.words.at(-1).struck, 'voted in: the bomb moves on'); done.stood = true;
  }
}
ok(done.struck && done.stood && done.known, 'all three paths seen ' + JSON.stringify(done));
ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
await b.close(); console.log(process.exitCode ? 'FAILED potato-e2e' : 'ok potato-e2e');
