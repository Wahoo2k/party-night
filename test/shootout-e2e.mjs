// Medal Rush's penalty shoot-out replay in live 3D (js/games/medals-3d.js) in a real game: it plays in 3D, the log counts
// it apart, and when the 3D dies half way the pictures take over in the same replay and the game carries on.
// Run with an output path for pictures. ?force3d's switch is set here because a test computer has no graphics chip.
import { open } from './_open.mjs';
const out = process.argv[2], { b, tv, errs, state, until } = await open('medals', ['Ana', 'Raj', 'Mia'], {}, ctx => ctx.addInitScript(() => { window.__force3d = 1; }));
await tv.evaluate(() => { const s = window.__st(); s.plan[0] = 'kick'; });
await until(() => state(s => s.phase === 'play'), 40000);
await tv.waitForTimeout(3000);   // the stadium gets built while people look at their phones
await tv.evaluate(() => { const s = window.__st(); s.players.forEach((p, i) => { s.d[p.pid] = { g: ['gsgwg', 'ggsgg', 'swgsg'][i], gt: [20, 40, 60, 80, 100], gx: [[0.7, 0.6, -0.6], [-0.5, 0.4, -0.6], [0.6, 0.3, 0], [0.4, 1.2, 0.6], [-0.7, 0.7, 0.6]] }; s.sc[p.pid] = [3, 4, 2][i]; }); s.deadline = Date.now(); });
await until(() => state(s => s.phase === 'replay'), 15000); await tv.waitForTimeout(3500);
const look = () => tv.evaluate(() => { const c = [...document.querySelectorAll('#mdfullhost canvas')]; return { n: c.length, pictures: c.some(x => !x.classList.contains('mdhud') && x.getContext('2d') && x.style.visibility !== 'hidden') }; });
const in3d = await look(); if (out) await tv.screenshot({ path: out + '-3d.png' });
await tv.evaluate(() => { for (const c of document.querySelectorAll('#mdfullhost canvas')) c.getContext('webgl2')?.getExtension('WEBGL_lose_context').loseContext(); });
await tv.waitForTimeout(1200); const after = await look(); if (out) await tv.screenshot({ path: out + '-pictures.png' });
const done = await until(() => state(s => s.phase === 'result'), 40000); await tv.waitForTimeout(800);
const gone = await tv.evaluate(() => !document.querySelector('.mdhud'));
const ok = in3d.n === 3 && !in3d.pictures && after.n === 1 && after.pictures && done && gone && !errs.length;
console.log(ok ? 'ok shootout-e2e' : 'FAIL', JSON.stringify({ in3d, after, done, gone, errs }));
await b.close(); process.exit(ok ? 0 : 1);
