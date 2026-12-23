// Redraws that keep what didn't change (js/keepdom.js): 3,000 random screens, each drawn over the last one, must end
// up exactly as if they had been written from nothing, and an untouched part must stay the same element.
// Needs the local server (python3 tools/serve.py).   node test/keepdom-e2e.mjs
import { chromium, CHROME } from '../tools/pw.mjs';
const BASE = process.env.BASE || 'http://localhost:8765';
const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage();
await page.goto(`${BASE}/robots.txt`);
const out = await page.evaluate(async base => {
  const { remember, redraw } = await import(`${base}/js/keepdom.js`);
  let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
  const leaf = () => ({ t: ['b', 'span', 'i'][rnd(3)], c: ['', 'on', 'late good'][rnd(3)], s: ['', '--d:1s', 'color:red'][rnd(3)], x: ['Ann', 'Bo & Co', '', '7'][rnd(4)], k: [] });
  const tree = d => ({ t: 'div', c: ['row', 'chip', 'chip waiting', 'srow'][rnd(4)], s: '', x: rnd(3) ? '' : 'word', k: Array.from({ length: rnd(5) }, () => (d ? tree(d - 1) : leaf())) });
  const html = n => `<${n.t}${n.c ? ` class="${n.c}"` : ''}${n.s ? ` style="${n.s}"` : ''}>${n.x.replace('&', '&amp;')}${n.k.map(html).join('')}</${n.t}>`;
  const all = (n, a = []) => { a.push(n); n.k.forEach(k => all(k, a)); return a; };
  const change = root => { for (let i = rnd(4); i >= 0; i--) { const a = all(root), n = a[rnd(a.length)]; switch (rnd(6)) {
    case 0: n.c = ['', 'on', 'row done'][rnd(3)]; break; case 1: n.x = 'new' + rnd(9); break; case 2: n.s = rnd(2) ? '--d:2s' : ''; break;
    case 3: n.k.splice(rnd(n.k.length + 1), 0, leaf()); break; case 4: n.k.splice(rnd(n.k.length + 1), 1); break; default: n.k.reverse(); } } };
  const el = document.body.appendChild(document.createElement('div')), want = document.createElement('div');
  const screen = r => `<div class="stage"><div class="panel">${html(r)}</div><div class="scores"><h3>Scores</h3></div></div>`;
  let bad = null, gaveUp = 0, kept = 0;
  for (let g = 0; g < 100 && !bad; g++) {
    const r = tree(3); let h = screen(r); el.innerHTML = h; let rec = remember(el, h);
    for (let i = 0; i < 30; i++) {
      const was = h; change(r); h = screen(r); const side = el.querySelector('.scores');
      const got = redraw(el, h, rec); if (!got) { gaveUp++; el.innerHTML = h; rec = remember(el, h); continue; }
      rec = got.rec; want.innerHTML = h; if (el.querySelector('.scores') === side) kept++;
      // Text nodes and attribute order may differ; the drawn result may not.
      const norm = d => { const c = d.cloneNode(true); c.normalize(); c.querySelectorAll('*').forEach(e => { for (const a of ['class', 'style']) if (e.hasAttribute(a)) { const v = e.getAttribute(a).trim().split(/\s+/).sort().join(' ').replace(/;$/, ''); v ? e.setAttribute(a, v) : e.removeAttribute(a); } }); return c; };
      if (!norm(el).isEqualNode(norm(want))) { bad = { g, i, was, want: want.innerHTML, got: el.innerHTML }; break; }
    }
  }
  return { bad, gaveUp, kept };
}, BASE);
await browser.close();
if (out.bad || out.gaveUp || out.kept !== 3000) { console.error('FAIL', JSON.stringify(out, null, 1)); process.exit(1); }
console.log('PASS: 3,000 redraws match a full redraw, and the untouched scores stayed the same element');
