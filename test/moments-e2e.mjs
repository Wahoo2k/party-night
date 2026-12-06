// Game moments: in Top Floor's Last one standing mode, a player who answers wrong loses a life and their character turns sad.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const { b, tv, phones, errs, state, until } = await open('ladder', undefined, { mode: 'last' });
await listened(phones.Ana);   // answer buttons are hidden while the host explains
const ans = await state(s => s.q.answer);
await phones.Ana.click(`[data-i="${ans}"]`, { timeout: 5000 }).catch(() => {}); await phones.Raj.click(`[data-i="${(ans + 1) % 4}"]`, { timeout: 5000 }).catch(() => {}); await phones.Mia.click(`[data-i="${ans}"]`, { timeout: 5000 }).catch(() => {});
// The sad face lasts under two seconds, so watch for it from the moment the answers are in (not after the reveal settles).
const sad = await until(() => tv.evaluate(() => { const i = [...document.querySelectorAll('[data-who]')].find(x => x.dataset.who === 'Raj'); return !!i && /avpop|avhop/.test(i.className) && decodeURIComponent(i.querySelector('img').src).includes('avatar sad'); }), 30000);
const ok = !!sad && !errs.length;
if (process.argv[2]) await tv.screenshot({ path: process.argv[2] + '/moment.png' });
console.log((ok ? 'ok' : 'FAIL') + ' moments-e2e ' + JSON.stringify({ sad: !!sad, picked: await state(s => Object.keys(s.result?.picks || {}).length), errs })); await b.close(); process.exit(ok ? 0 : 1);
