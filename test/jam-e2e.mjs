// The jam twist (19 Dec): Raj jams Ana before she answers; the TV calls it, Ana's phone is jammed and can't answer
// until it wears off, then she can. Runs for each game that has a jam: node test/jam-e2e.mjs [outdir] [ids]
import { open } from './_open.mjs';
const out = process.argv[2], ids = (process.argv[3] || 'fib,lineup,shade,pindrop,deepcut,rebus').split(',');
let bad = 0;
for (const id of ids) {
  const { b, tv, phones, errs, state, until } = await open(id);
  await until(() => phones.Raj.$('[data-twopen=jam]'), 40000);
  await phones.Raj.click('[data-twopen=jam]'); await phones.Raj.waitForTimeout(300);
  const name = await phones.Raj.evaluate(() => document.querySelector('[data-tw=jam]:not([disabled])')?.textContent);
  await phones.Raj.evaluate(() => [...document.querySelectorAll('[data-tw=jam]')].find(x => x.textContent.includes('Ana')).click());
  await tv.waitForTimeout(1600);
  if (out) await tv.screenshot({ path: `${out}/${id}-tv.png` });
  await phones.Ana.waitForTimeout(600);
  if (out) await phones.Ana.screenshot({ path: `${out}/${id}-ana.png` });
  const jammed = await phones.Ana.evaluate(() => ({ line: document.querySelector('.twice.jam')?.textContent || '', look: document.querySelector('.twjam')?.dataset.look || '', blur: getComputedStyle(document.querySelector('.twjam')?.parentElement?.lastElementChild || document.body).filter }));
  const banner = await tv.evaluate(() => document.querySelector('.twban')?.innerText || '');
  await phones.Ana.waitForTimeout(9500);
  const after = await phones.Ana.evaluate(() => !document.querySelector('.twice.jam'));
  if (out) await phones.Ana.screenshot({ path: `${out}/${id}-ana-after.png` });
  const ok = /Raj/.test(jammed.line) && jammed.look && jammed.blur !== 'none' && /Raj/.test(banner) && /Ana/.test(banner) && after && !errs.length;
  if (!ok) bad++;
  console.log(ok ? 'ok' : 'FAIL', id, JSON.stringify({ name, jammed, banner: banner.replace(/\s+/g, ' '), after, errs }));
  await b.close();
}
process.exit(bad ? 1 : 0);
