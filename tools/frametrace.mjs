// Where a slow frame's time goes (10 Dec, frame-rate log from the onn: menu, lobby and Tile Trail were worst). Records a
// Chrome performance trace of the TV for a few seconds at one moment, with the computer slowed down, and prints the
// frames over 50 ms with what filled them (script, style, layout, paint, image decode) and the totals by kind.
// Numbers are for comparing before and after, not the TV's real rate. Needs the local server.
// Usage: node tools/frametrace.mjs <menu|lobby|game:<id>[:<phase>]> [seconds] [out.json]
import { chromium, CHROME } from './pw.mjs';
import fs from 'node:fs';
const [what = 'menu', secs = '8', out] = process.argv.slice(2);
const SLOW = +(process.env.SLOW || 4), BASE = process.env.BASE || 'http://localhost:8765/', W = +(process.env.W || 960), H = +(process.env.H || 540), DPR = +(process.env.DPR || 2);   // the TV app's page: 960×540 at 2× on a 4K box
const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
await ctx.route('**/functions/v1/party', route => route.abort());
const tv = await ctx.newPage();
const cdp = await ctx.newCDPSession(tv);
const go = async () => { await tv.goto(BASE + 'tv.html?local=1&plainbots=1' + (process.env.Q || '')); await tv.waitForSelector('.code, .gcard, [data-game]', { timeout: 20000 }).catch(() => {}); };
await go();
await tv.evaluate(() => { localStorage.setItem('pg-own', JSON.stringify({ linked: true, packs: [], pass: true, admin: true, at: Date.now() })); localStorage.setItem('pg-intro', '1'); });
if (process.env.LITE) await tv.evaluate(() => localStorage.setItem('cc-smooth', 'on'));
const events = [];
cdp.on('Tracing.dataCollected', e => events.push(...e.value));
const start = () => cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame,blink.user_timing,v8.execute', transferMode: 'ReportEvents' });
const [kind, id, phase] = what.split(':');
if (kind === 'load') {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  await start(); await go(); await tv.waitForTimeout(+secs * 1000);
} else {
  await go();
  if (kind === 'lobby' || kind === 'game') {
    const g = id || 'bluff';
    await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}], [data-game=${g}]`)?.click(), g); await tv.waitForTimeout(1500);
  }
  if (kind === 'game') {
    for (let i = 0; i < +(process.env.N || 5); i++) await tv.click('[data-host=addbot]').catch(() => {});
    await tv.waitForTimeout(800);
    await tv.click('[data-host=start]', { timeout: 3000 }).catch(() => {});
    const until = Date.now() + 240000;
    while (phase && Date.now() < until && await tv.evaluate(() => window.__st?.()?.phase) !== phase) await tv.waitForTimeout(250);
    await tv.waitForTimeout(+(process.env.AFTER || 0));
  }
  if (process.env.CSS) await tv.addStyleTag({ content: process.env.CSS });   // try a change without editing the page
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  if (process.env.PROFILE) { globalThis.prof = await ctx.newCDPSession(tv); await prof.send('Profiler.enable'); await prof.send('Profiler.setSamplingInterval', { interval: 500 }); await prof.send('Profiler.start'); }   // PROFILE=1: also the script functions that took the time
  await start();
  await tv.evaluate(() => { const f = window.__fr = { n: 0, slow: 0, worst: 0, last: 0 }; const loop = t => { if (f.last) { const d = t - f.last; f.n++; if (d > 50) f.slow++; f.worst = Math.max(f.worst, d); } f.last = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
  if (kind === 'lobby') { for (let i = 0; i < +(process.env.N || 6); i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(+secs * 1000 / 7); } }
  else if (kind === 'menu' && process.env.WALK) { for (let i = 0; i < 12; i++) { await tv.keyboard.press(i % 6 < 3 ? 'ArrowRight' : 'ArrowDown'); await tv.waitForTimeout(+secs * 1000 / 12); } }
  else await tv.waitForTimeout(+secs * 1000);
}
const fr = kind === 'load' ? null : await tv.evaluate(() => window.__fr);
if (process.env.PROFILE && kind !== 'load') {
  const { profile } = await prof.send('Profiler.stop');
  const byId = {}, parent = {}, t = {}, incl = {}; profile.nodes.forEach(n => { byId[n.id] = n; (n.children || []).forEach(c => (parent[c] = n.id)); });
  profile.samples.forEach((s, i) => (t[s] = (t[s] || 0) + (profile.timeDeltas[i] || 0)));
  const nm = c => `${c.functionName || '(anon)'} ${c.url.split('/').pop()}:${c.lineNumber + 1}`;
  const self = {}; for (const [id, ms] of Object.entries(t)) { const k0 = nm(byId[id].callFrame) + (byId[parent[id]] ? ' < ' + nm(byId[parent[id]].callFrame) : ''); self[k0] = (self[k0] || 0) + ms; }
  for (const [id, ms] of Object.entries(t)) { const seen = new Set(); for (let q = +id; q; q = parent[q]) { const k = nm(byId[q].callFrame); if (!seen.has(k)) { seen.add(k); incl[k] = (incl[k] || 0) + ms; } } }
  console.log('script by function (inclusive ms):'); Object.entries(incl).filter(([k]) => !/^\((root|program|idle)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 30).forEach(([k, v]) => console.log(`  ${Math.round(v / 1000)} ${k}`));
  console.log('self time (function < caller):'); Object.entries(self).filter(([k]) => !/^\((root|program|idle)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, v]) => console.log(`  ${Math.round(v / 1000)} ${k}`));
}
const threads = (() => { const nm = {}; events.filter(e => e.ph === 'M' && e.name === 'thread_name').forEach(e => (nm[e.pid + ':' + e.tid] = e.args.name)); const t = {}; events.filter(e => e.ph === 'X' && e.name === 'RunTask').forEach(e => { const k = nm[e.pid + ':' + e.tid] || '?'; t[k] = (t[k] || 0) + e.dur; }); return t; });
const done = new Promise(r => cdp.once('Tracing.tracingComplete', r));
await cdp.send('Tracing.end'); await done;
await b.close();
if (out) fs.writeFileSync(out, JSON.stringify(events));
// The renderer's main thread: the one with the most top-level tasks.
const rmain = new Set(events.filter(e => e.ph === 'M' && e.name === 'thread_name' && e.args?.name === 'CrRendererMain').map(e => e.pid + ':' + e.tid));
const tasks = events.filter(e => e.name === 'RunTask' && e.ph === 'X' && rmain.has(e.pid + ':' + e.tid));
const byTid = {}; tasks.forEach(e => (byTid[e.pid + ':' + e.tid] = (byTid[e.pid + ':' + e.tid] || 0) + e.dur));
const main = Object.entries(byTid).sort((a, b) => b[1] - a[1])[0]?.[0];
const onMain = events.filter(e => e.pid + ':' + e.tid === main && e.ph === 'X');
const KIND = { FunctionCall: 'script', EvaluateScript: 'script', 'v8.compile': 'compile', 'v8.compileModule': 'compile', TimerFire: 'script', FireAnimationFrame: 'script', EventDispatch: 'script', ParseHTML: 'parse', UpdateLayoutTree: 'style', Layout: 'layout', PrePaint: 'prepaint', Paint: 'paint', Layerize: 'layerize', 'Document::updateStyle': 'style', DecodeImage: 'decode', 'ImageDecodeTask': 'decode', GCEvent: 'gc', MinorGC: 'gc', MajorGC: 'gc', 'BlinkGC.AtomicPhase': 'gc', HitTest: 'hittest', UpdateLayer: 'layer', 'ScrollLayer': 'layer', CommitLoad: 'load', ParseAuthorStyleSheet: 'css' };
const total = {}, long = [];
for (const t of onMain.filter(e => e.name === 'RunTask')) {
  const kids = onMain.filter(e => e !== t && e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur && KIND[e.name]);
  const sum = {}; kids.forEach(k => { const n = KIND[k.name]; if (n === 'script' && kids.some(o => o !== k && KIND[o.name] === 'script' && o.ts <= k.ts && o.ts + o.dur >= k.ts + k.dur)) return; sum[n] = (sum[n] || 0) + k.dur; });
  Object.entries(sum).forEach(([k, v]) => (total[k] = (total[k] || 0) + v));
  if (t.dur > 50000) {
    const fn = kids.filter(k => KIND[k.name] === 'script').map(k => k.args?.data?.url ? `${(k.args.data.functionName || '?')}@${k.args.data.url.split('/').pop()}:${k.args.data.lineNumber}` : k.args?.data?.type || k.name).slice(0, 3);
    long.push({ at: Math.round((t.ts - onMain[0].ts) / 1000), ms: Math.round(t.dur / 1000), ...Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Math.round(v / 1000)])), fn: fn.join(' ') });
  }
}
// Frames: the compositor's drawn frames over the trace.
const frames = events.filter(e => e.name === 'DrawFrame' || e.name === 'Graphics.Pipeline' && e.args?.step === 'SubmitCompositorFrame').length;
console.log(`${what} · slowed ${SLOW}× · ${secs}s · main-thread busy by kind (ms):`, Object.fromEntries(Object.entries(total).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round(v / 1000)])));
{ const t = threads(); console.log('busy by thread (ms):', ['CrRendererMain', 'Compositor', 'VizCompositorThread', 'CrGpuMain'].map(k => `${k} ${Math.round((t[k] || 0) / 1000)}`).join(', '), '· raster', Math.round(events.filter(e => e.name === 'RasterTask' && e.ph === 'X').reduce((a, e) => a + e.dur, 0) / 1000)); }
if (fr) console.log(`page frames: ${(fr.n / +secs).toFixed(1)} a second, ${fr.slow} over 50 ms, worst ${Math.round(fr.worst)} ms`);
console.log(`tasks over 50 ms: ${long.length}, over 100 ms: ${long.filter(l => l.ms > 100).length}, drawn frames: ${frames}`);
long.sort((a, b) => b.ms - a.ms).slice(0, +(process.env.TOP || 12)).forEach(l => console.log(JSON.stringify(l)));
