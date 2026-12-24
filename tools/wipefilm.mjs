// Every frame of a wipe, stepped by hand, so nothing depends on this computer's speed. After FILM=1 node tools/wipeshots.mjs <dir>:
//   node tools/wipefilm.mjs <dir> [ids...]     60 frames a second into <dir>/<id>/f_000.jpg…, played over the saved screens
//   CHECK=1 node tools/wipefilm.mjs <dir>      no film: finds holes instead. Pixels that change with what is behind, from the moment it
//                                             covers until it leaves, on a 16:9, a 4:3 and a very wide screen.
import { chromium, CHROME } from './pw.mjs';
import fs from 'node:fs';
const [dir, ...only] = process.argv.slice(2), ids = only.length ? only : ['bluff', 'fib', 'deepcut', 'gold', 'dash'], CHECK = !!process.env.CHECK;
const base = process.env.BASE || 'http://localhost:8765/', b = await chromium.launch({ executablePath: CHROME }); let bad = 0;
async function one(id, [W, H]) {
  const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage(), pic = n => `url(data:image/jpeg;base64,${fs.readFileSync(`${dir}/${id}-${n}.jpg`).toString('base64')}) 0 0/100% 100%`;
  p.on('console', m => m.type() === 'log' && console.log(id, 'holes at (from the left, from the top)', m.text()));
  await p.route('**/wipe-blank', r => r.fulfill({ contentType: 'text/html', body: `<!doctype html><base href="${base}"><link rel=stylesheet href="css/wipes.css"><style>html,body{margin:0;height:100%}</style><body>${fs.readFileSync(`${dir}/${id}.html`, 'utf8')}` }));
  await p.goto(base + 'wipe-blank'); await p.evaluate(() => Promise.all([...document.images].map(m => m.decode())));
  const back = v => p.evaluate(v => { document.body.style.background = v; }, v); let n = 0, holes = 0;
  if (!CHECK) { fs.rmSync(`${dir}/${id}`, { recursive: true, force: true }); fs.mkdirSync(`${dir}/${id}`, { recursive: true }); await back(pic('before')); }
  const shoot = async () => { if (!CHECK) return p.screenshot({ path: `${dir}/${id}/f_${String(n++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 90 });
    const on = async c => { await back(c); return (await p.screenshot()).toString('base64'); }, two = [await on('#f0f'), await on('#0f0')];   // a hole is a pixel that changes with what is behind
    holes = Math.max(holes, await p.evaluate(async two => { const [a, b] = await Promise.all(two.map(async s => { const m = new Image(); m.src = 'data:image/png;base64,' + s; await m.decode(); const x = new OffscreenCanvas(m.width, m.height).getContext('2d'); x.drawImage(m, 0, 0); return x.getImageData(0, 0, m.width, m.height).data; })); let k = 0, w = innerWidth, at = {}; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i + 1] - b[i + 1]) > 24) { k++; const q = `${(i / 4 % w / w * 20 | 0) * 5}%,${(i / 4 / w | 0) / innerHeight * 20 * 5 | 0}%`; at[q] = (at[q] || 0) + 1; } if (k) console.log(JSON.stringify(at).slice(0, 300)); return k; }, two)); };
  for (const st of ['in', 'mid', 'out']) {
    const len = await p.evaluate(st => { document.querySelector('.gamewipe').classList.add(st); const A = document.getAnimations().filter(a => a.playState === 'running'); A.forEach(a => a.pause()); window.__A = A; return Math.max(0, ...A.map(a => a.effect.getComputedTiming().endTime)); }, st);
    if (st === 'mid' && !CHECK) await back(pic('after'));
    for (let t = CHECK && st === 'in' ? len : 0; t <= len; t += CHECK ? 40 : 1000 / 60) { await p.evaluate(t => window.__A.forEach(a => { a.currentTime = t; }), t); await shoot(); if (CHECK && st === 'out') break; }
    if (!CHECK && st === 'in') fs.writeFileSync(`${dir}/${id}/mid.txt`, String(n));
    await p.evaluate(() => window.__A.forEach(a => a.finish()));
  }
  if (CHECK) { if (holes > 10) bad++; console.log(id, `${W}x${H}`, holes > 10 ? `HOLES: ${holes} px show through` : 'covers'); } else console.log(id, n, 'frames');
  await p.context().close();
}
for (const size of CHECK ? [[1920, 1080], [1024, 768], [2560, 1080]] : [[1920, 1080]]) await Promise.all(ids.map(id => one(id, size)));
await b.close(); process.exit(bad ? 1 : 0);
