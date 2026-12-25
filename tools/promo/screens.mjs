// The screens in the promo video: a real game of Fill in the Funny with one phone and four bots, photographed on the live
// site (so the join address reads couchcommotion.com). Usage, from the repo root: node tools/promo/screens.mjs <out dir>
// STORE=1: only the menu, the join screen and two phone screens, at the app stores' phone size (1080x1920). See tvapp/STORE.md.
import { chromium, CHROME } from '../pw.mjs';
import fs from 'fs';
const out = process.argv[2], B = process.env.BASE || 'https://couchcommotion.com/'; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
const tv = await ctx.newPage(), snap = async (p, n) => { if (!p.__cdp) return p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 90 }); fs.writeFileSync(`${out}/${n}.jpg`, Buffer.from((await p.__cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data, 'base64')); };
await tv.goto(B + 'tv.html?local=1&plainbots=1'); await tv.waitForSelector('.code');
await tv.evaluate(o => { localStorage.clear(); localStorage.setItem('pg-own', o); localStorage.setItem('pg-intro', '1'); }, JSON.stringify({ linked: true, packs: [], pass: true, at: Date.now() }));
await tv.reload(); await tv.waitForSelector('.code');
// The website does not mention bots, so their buttons stay out of the pictures.
await tv.addStyleTag({ content: '[data-host=addbot],[data-host=clearbots]{visibility:hidden!important}' }); await tv.waitForTimeout(3000);
const code = (await tv.textContent('.code')).trim();
const c2 = b.contexts()[0], ph = await c2.newPage(), STORE = !!process.env.STORE; await ph.setViewportSize(STORE ? { width: 405, height: 720 } : { width: 390, height: 780 });
if (STORE) await (ph.__cdp = await c2.newCDPSession(ph)).send('Emulation.setDeviceMetricsOverride', { width: 405, height: 720, deviceScaleFactor: 1080 / 405, mobile: true });
await ph.goto(`${B}play.html?local=1&code=${code}`); await ph.fill('#name', STORE ? 'Nora' : 'Tom'); await ph.waitForTimeout(1200); await snap(ph, 'phone-1-join'); await ph.click('#join');
for (let i = 0; i < 4; i++) { await tv.evaluate(() => document.querySelector('[data-host=addbot]')?.click()); await tv.waitForTimeout(400); }
await tv.bringToFront(); await tv.hover('.gcard[data-game=funny]').catch(() => {}); await tv.focus('.gcard[data-game=funny]').catch(() => {}); await tv.waitForTimeout(4000); await snap(tv, 'tv-1-menu');
await tv.evaluate(() => document.querySelector('.gcard[data-game=funny]')?.click()); await tv.waitForTimeout(3500); await snap(tv, 'tv-2-join');
await ph.waitForTimeout(500); await snap(ph, 'phone-2-character');
if (STORE) { await b.close(); process.exit(); }
await tv.click('[data-host=start]', { timeout: 5000 }).catch(() => {});
// Tom uses the game's own suggestions ("Stuck? Give me one") and votes for the first answer he is shown.
const tries = async (p, ...sel) => { for (const q of sel) if (await p.click(q, { timeout: 250 }).then(() => 1, () => 0)) return true; return false; };
let n = 0, wrote = 0, voted = 0, last = ''; const t0 = Date.now();
while (Date.now() - t0 < 260000 && n < 30) {
  await tries(ph, '#hsok', '#rdy');
  if (wrote < 3 && await tries(ph, 'button:has-text("Stuck? Give me one")')) { await ph.waitForTimeout(500); wrote++; await snap(ph, `write-${wrote}`); await ph.click('button:has-text("Send")').catch(() => {}); await ph.waitForTimeout(900); continue; }
  const t = (await tv.innerText('body')).replace(/\d:\d\d/g, ''); if (wrote < 3 || t === last) { await tv.waitForTimeout(300); continue; }
  last = t; n++; await tv.waitForTimeout(1300); const k = String(n).padStart(2, '0'); await snap(tv, `x${k}-tv`); await snap(ph, `x${k}-ph`);
  const o = ph.locator('button:visible', { hasNotText: /TV|How|Stuck|Send|⋯|…/ }); if (/funnier|vote/i.test(await ph.innerText('body')) && await o.count()) { await o.nth(0).click({ timeout: 300 }).catch(() => {}); }
}
await b.close(); console.log(n);
