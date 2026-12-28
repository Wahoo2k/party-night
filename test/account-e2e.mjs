// The account page (site/account.html) with stand-ins for sign-in and the server: a screen is linked at once for someone who has
// just signed in to link it, and asked about first for anybody else; the Receipts button shows only when there is something behind it.
// Local server on :8765 (or BASE=…): node test/account-e2e.mjs
import { chromium, CHROME } from '../tools/pw.mjs';
const base = process.env.BASE || 'http://localhost:8765/', b = await chromium.launch({ executablePath: CHROME }), TV = 'x'.repeat(24);
let bad = 0; const ok = (name, good, more = '') => { if (!good) bad++; console.log(good ? '  ok' : '  FAILED', name, good ? '' : more); };
const user = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'a@x.test', email_confirmed_at: '2026-01-01T00:00:00Z' };
const token = () => ({ access_token: 'e30.eyJleHAiOjQxMDI0NDQ4MDB9.x', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user });
async function open(path, { signedIn, me = {} }) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), calls = [], cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await ctx.route(/supabase\.co/, r => {
    const u = r.request().url(), say = x => r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(x) });
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: cors });
    if (/\/verify/.test(u)) return say(token()); if (/\/user/.test(u)) return say(user); if (!/functions\/v1\/party$/.test(u)) return say({});
    const body = r.request().postDataJSON(); calls.push(body);
    return say(body.action === 'me' ? { email: user.email, admin: false, packs: ['gamenight'], pass: false, tvs: [], maxScreens: 4, atOnce: 2, selling: true, ...me } : { ok: true });
  });
  if (signedIn) await ctx.addInitScript(t => localStorage.setItem('party-night-account', JSON.stringify(t)), token());
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(base + 'site/account.html' + path);
  return { p, calls, errs, links: () => calls.filter(c => c.action === 'link').length, close: () => ctx.close() };
}
{ const x = await open(`?tv=${TV}&name=Den%20TV`, { signedIn: true }); await x.p.waitForSelector('.tvrow, #gift');
  ok('already signed in: nothing is linked before they say so', x.links() === 0); ok('and they are asked, with its name', /Den TV/.test(await x.p.textContent('#asktv').catch(() => '')));
  if (await x.p.$('#tvyes')) { await x.p.click('#tvyes'); await x.p.waitForSelector('text=Your TV is linked'); } ok('yes links it, once', x.links() === 1 && x.calls.find(c => c.action === 'link').tv === TV && !(await x.p.$('#asktv'))); ok('no page errors', !x.errs.length, x.errs.join()); await x.close(); }
{ const x = await open(`?tv=${TV}`, { signedIn: true }); await x.p.waitForSelector('#tvno', { timeout: 5000 }).then(() => x.p.click('#tvno'), () => {}); await x.p.waitForTimeout(600); await x.p.reload(); await x.p.waitForSelector('#gift'); ok('no forgets it', x.links() === 0 && !(await x.p.$('#asktv'))); await x.close(); }
{ const x = await open(`?tv=${TV}`, { signedIn: false }); await x.p.fill('#em', user.email); await x.p.click('#f1 button'); await x.p.fill('#cd', '123456'); await x.p.click('#f2 button'); ok('signing in to link a screen links it at once', await x.p.waitForSelector('text=Your TV is linked', { timeout: 8000 }).then(() => true, () => false)); ok('once', x.links() === 1); await x.close(); }
{ const x = await open('', { signedIn: true, me: { manage: false } }); await x.p.waitForSelector('#gift'); ok('no Receipts button with nothing behind it', !(await x.p.$('#manage'))); await x.close(); const y = await open('', { signedIn: true, me: { manage: true } }); await y.p.waitForSelector('#gift'); ok('and there when there is', !!(await y.p.$('#manage'))); await y.close(); }
await b.close(); console.log(bad ? bad + ' FAILED' : 'ok account'); process.exit(bad ? 1 : 0);
