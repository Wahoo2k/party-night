// Crowded Floe with three phones: two crowd a floe that holds one and crack it; the third scores alone.
import { open } from './_open.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('thinice');
await until(() => tv.$('.tipond')); await tv.waitForTimeout(9000); if (out) { await tv.screenshot({ path: out + '-jump.png' }); await phones.Ana.screenshot({ path: out + '-phone.png' }); }
// The big floe going with two on it is a rendered clip on this (admin-linked) screen: note when it shows.
await tv.evaluate(() => { window.__clips = []; new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList?.contains('momclip')) window.__clips.push(n.dataset.clip); }))).observe(document.body, { childList: true }); });
// Three players: every floe holds one.
const floes = await state(s => s.floes), big = floes.findIndex(f => f.pts === 8), small = floes.findIndex(f => f.pts === 2);
await phones.Ana.click(`[data-i="${big}"]`); await phones.Raj.click(`[data-i="${big}"]`);
const secret = await tv.evaluate(() => !document.querySelector('.tiwho span'));
if (out) await phones.Ana.screenshot({ path: out + '-phone-locked.png' });
await phones.Mia.click(`[data-i="${small}"]`);
await until(() => state(s => s.phase === 'result')); await tv.waitForTimeout(500);
const early = await tv.evaluate(() => [...document.querySelectorAll('.srow b')].map(e => e.textContent).join(','));
if (out) { await tv.waitForTimeout(2200); await tv.screenshot({ path: out + '-res1.png' }); }
if (out) { try { await tv.waitForSelector('.momclip.on[data-clip=floecrack]', { timeout: 9000 }); await tv.waitForTimeout(1200); await tv.screenshot({ path: out + '-clip.png' }); } catch { console.log('note: the crack clip did not play in this browser'); } }
await until(() => state(s => s.settled)); await tv.waitForTimeout(1500); if (out) { await tv.screenshot({ path: out + '-res.png' }); await phones.Ana.screenshot({ path: out + '-phone2.png' }); await phones.Mia.screenshot({ path: out + '-phone3.png' }); }
const end = await state((s, by) => by(s.scores)), cracked = await tv.$$eval('.tifloe.crack .tipts', e => e.map(x => x.textContent.trim()).join()), held = await tv.$$eval('.tifloe.hold .tiverd', e => e.map(x => x.textContent.trim()).join());
const faces = await tv.$$eval('.tiwho .pface', e => e.length);
const clips = await tv.evaluate(() => window.__clips.join());
const ok = clips.includes('floecrack') && secret && early === '0,0,0' && end.Ana === 0 && end.Raj === 0 && end.Mia === 200 && cracked === '800' && /^\+200/.test(held) && faces === 3 && !errs.length;
console.log(ok ? 'ok thinice-e2e' : 'FAIL', JSON.stringify({ clips, secret, early, end, cracked, held, faces, errs }));
await b.close(); process.exit(ok ? 0 : 1);
