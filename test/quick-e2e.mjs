import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const base = 'http://localhost:8765/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
const errors = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
await tv.evaluate(() => localStorage.clear()); await tv.reload(); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const me = await ctx.newPage(); me.on('pageerror', e => errors.push('me ' + e.message));
await me.setViewportSize({ width: 390, height: 800 });
await me.goto(base + 'play.html?local=1'); await me.fill('#code', code); await me.fill('#name', 'Tom'); await me.click('#join');
await me.waitForSelector("text=You're in");
for (let i = 0; i < 4; i++) await tv.click('[data-host=addbot]');
await tv.evaluate(() => document.querySelector('.gcard[data-game=quick]').click()); await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
const shots = {}, kinds = new Set();
for (let i = 0; i < 300; i++) {
  const s = await st();
  if (s.phase === 'over') break;
  const kind = s.rounds[s.n].kind;
  kinds.add(kind);
  if (s.phase === 'vote') {
    if (!shots['v' + kind]) { await tv.waitForTimeout(3500); await tv.screenshot({ path: `test/q-tv-${kind}.png` }); await me.screenshot({ path: `test/q-${kind}.png` }); shots['v' + kind] = 1; }
    // the phone redraws under these (and hides its buttons while the host explains): a control that has just gone is not a failure
    const p = await me.$('[data-pick]'); if (p) await p.click({ timeout: 800 }).catch(() => {});
    const g = await me.$('[data-guess]'); if (g) await g.click({ timeout: 800 }).catch(() => {});
  }
  if (s.phase === 'reveal') { if (!shots['r' + kind]) { await tv.waitForTimeout(3200); await tv.screenshot({ path: `test/q-tv-reveal-${kind}.png` }); shots['r' + kind] = 1; } await tv.click('[data-host=next]').catch(() => {}); }
  await tv.waitForTimeout(500);
}
await tv.waitForTimeout(3000); await tv.screenshot({ path: 'test/q-tv-over.png' });
const endPhase = (await st()).phase, me0 = Object.values((await st()).scores || {}).some(v => v > 0);
// Room Meter is a round of Show of Hands since 5 Dec.
const ok = endPhase === 'over' && !errors.length && kinds.has('meter') && me0;
console.log(ok ? 'ok quick-e2e' : 'FAIL quick-e2e', endPhase, [...kinds].join(','), 'errors', errors);
await b.close(); process.exit(ok ? 0 : 1);
