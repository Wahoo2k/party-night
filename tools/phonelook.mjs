// Redraw saved phone screens with the styles as they are now, in seconds (22 Dec). First save them once:
// HTML=1 CLIPS=1 node tools/phoneshots.mjs <dir> <ids>. Then: node tools/phonelook.mjs <dir> <sheet.jpg> [filter ...]   (local server on :8765)
// A filter is part of a file name (fib, funny-03). Env: PHONE=390x844 COLS=8 MAX=32 PLAIN=1 (without the plates). AUDIT=1 lists boxes still filled with navy. Prints the steps that scroll. Drawings (canvas) are blank.
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs';
import { execFileSync } from 'child_process';
const [dir, sheet, ...want] = process.argv.slice(2), base = process.env.BASE || 'http://localhost:8765/', [W, H] = (process.env.PHONE || '390x844').split('x').map(Number);
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html') && !/picked/.test(f) && (!want.length || want.some(w => f.startsWith(w + '-') || f === w + '.html'))).slice(0, +process.env.MAX || 32);
const src = fs.readFileSync('js/play.js', 'utf8'), fit = src.slice(src.indexOf('const REACH'), src.indexOf('function afterRender')) + src.slice(src.indexOf('function fitTitle'), src.indexOf('document.fonts?.ready?.then'));
const css = ['fonts', 'app', ...fs.readdirSync('css').filter(f => !/^(fonts|app|plates|phone-plates)\.css$/.test(f)).map(f => f.slice(0, -4)), 'phone-plates'], out = `${dir}/look`; fs.mkdirSync(out, { recursive: true });
const KIN = new Function('return ' + src.match(/PLATE_KIN = ({.*?});/)[1])();
const b = await chromium.launch({ executablePath: CHROME }), top = H > 740 ? 47 : 20, bot = H > 740 ? 34 : 0;
const link = {}; for (const c of css) link[c] = fs.readFileSync(`css/${c}.css`, 'utf8').replace(/env\(safe-area-inset-top(,[^)]*)?\)/g, top + 'px').replace(/env\(safe-area-inset-bottom(,[^)]*)?\)/g, bot + 'px').replace(/url\(\.\.\//g, `url(${base}`);
const queue = [...files], shots = {}, left = {};
await Promise.all(Array.from({ length: 4 }, async () => {
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +process.env.DPR || 1 });
  await p.route('**/look.html', r => r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">${css.map(c => `<style>${link[c]}</style>`).join('')}</head><body></body></html>` }));
  for (let f; (f = queue.shift());) {
    await p.goto(base + 'look.html');
    const { over, navy } = await p.evaluate(async ([html, fit, plain, KIN]) => {
      const d = new DOMParser().parseFromString(html, 'text/html').body; d.querySelectorAll('script,iframe').forEach(e => e.remove());
      const B = document.body; for (const a of d.attributes) B.setAttribute(a.name, a.value); B.innerHTML = d.innerHTML;
      const g = B.dataset.g; if (g && (B.classList.contains('world') || KIN[g]) && !plain) { B.classList.add('plated'); for (const k of ['plate', 'chip', 'frame']) B.style.setProperty('--' + k, `url(art/plates/${KIN[g] || g}-${k}.webp?v=1)`); if (!KIN[g]) B.style.setProperty('--place', `url(art/world/${g}.jpg)`); }
      if (plain) B.classList.remove('plated');
      await document.fonts.ready; await new Promise(r => setTimeout(r, 250));
      const app = document.getElementById('app'); new Function('app', fit + '\nfitTitle();fitReach();')(app); await new Promise(r => setTimeout(r, 250));
      // What the plates missed: boxes still filled with the shared navy.
      const navy = new Set(); for (const e of app.querySelectorAll('*')) { const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g).map(Number), r = e.getBoundingClientRect(); if ((m[3] ?? 1) > 0.3 && m[2] - m[0] > 18 && m[2] - m[1] > 14 && m[0] < 70 && r.width * r.height > 900) navy.add((e.className?.baseVal ?? e.className) || e.tagName); }
      return { over: document.documentElement.scrollHeight - innerHeight, navy: [...navy] };
    }, [fs.readFileSync(`${dir}/${f}`, 'utf8'), fit, !!process.env.PLAIN, KIN]);
    if (process.env.AUDIT) for (const n of navy) (left[n] ||= new Set()).add(f.split('-')[0]);
    if (over > 4) console.log(f, 'scrolls', over);
    await p.screenshot({ path: shots[f] = `${out}/${f.replace('.html', '')}.jpg`, type: 'jpeg', quality: 88, animations: 'disabled' });
  }
}));
await b.close();
if (process.env.AUDIT) for (const n in left) console.log(n, '|', [...left[n]].join(' '));
if (sheet) execFileSync('montage', [...files.map(f => shots[f]), '-background', '#444', '-geometry', `${process.env.TW || 300}x+6+6`, '-tile', `${process.env.COLS || 8}x`, '-quality', '86', sheet]);
