// Clip test (14 Dec, Tom: "can we try one of each of these to gauge performance?"). Plays each rendered clip from
// tools/clips/ (and the logo sting and winner celebration) full screen, with the kind of live text the real moment
// would draw on top, and measures how smoothly the screen runs: frames a second, the slowest one-second stretch,
// freezes (a frame over 100 ms), and the frames the video itself dropped. A table of results shows at the end.
// Admin-linked screens (Settings → Clip test) or ?cliplab only. Nothing here runs during a game.
// Results go to the admin page's counts as 'cliplab' events (clip name, numbers and the box's model; no names).
import { track } from './track.js';
import { model } from './fpsmeter.js';

const V = 1;
export const CLIPS = [
  { id: 'countdown', name: 'Countdown', src: 'art/clips/countdown.mp4', live: '<div class="cl-top">Round 2 · Get ready</div>' },
  { id: 'timesup', name: "Time's up", src: 'art/clips/timesup.mp4', live: '' },
  { id: 'twist', name: 'Twist', src: 'art/clips/twist.mp4', live: '<div class="cl-mid late"><small>Tonight\'s twist</small><b>Big Heads</b><span>Everyone\'s character gets a giant head</span></div>' },
  { id: 'showcard', name: 'Show round card', src: 'art/clips/showcard.mp4', live: '<div class="cl-mid late"><small>Round 2 of 3</small><b>Double points</b><span>Trivia</span></div>' },
  { id: 'nightfall', name: 'Night falls', src: 'art/clips/nightfall.mp4', live: '<div class="cl-top late">Night falls. Everyone, close your eyes.</div>' },
  { id: 'prize', name: 'Prize machine', src: 'art/clips/prize.mp4', live: '<div class="cl-prize later"><i>👑</i><b>The Golden Crown</b><span>A hat for the next game</span></div>' },
  { id: 'screensaver', name: 'Screensaver (2 loops)', src: 'art/clips/screensaver.mp4', live: '<div class="cl-bot">Press OK to play</div>', loops: 2 },
  { id: 'sting', name: 'Logo sting', src: 'art/intro/sting.mp4', live: '' },
  { id: 'winner', name: 'Winner celebration', src: 'art/celeb/winner.mp4', live: '<div class="cl-mid"><small>And the winner is…</small><b>Ava</b><span>5,500</span></div>' },
];

// Measure one stretch: frames, time, slowest second, freezes.
function meter() {
  let on = true, last = 0, t0 = 0, n = 0, frames = 0, ms = 0, st = 0, low = Infinity;
  const loop = t => {
    if (!on) return;
    requestAnimationFrame(loop);
    if (!last) { last = t0 = t; return; }
    const dt = t - last; last = t;
    frames++; ms += dt; n++; if (dt > 100) st++;
    if (t - t0 >= 1000) { low = Math.min(low, (n * 1000) / (t - t0)); n = 0; t0 = t; }
  };
  requestAnimationFrame(loop);
  return () => { on = false; return { fps: ms ? Math.round((frames * 1000) / ms) : 0, low: Number.isFinite(low) ? Math.round(low) : null, st, ms: Math.round(ms) }; };
}

function playOne(stage, c) {
  return new Promise(done => {
    stage.innerHTML = `<video class="cl-vid" muted playsinline preload="auto" poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" src="${c.src}?v=${V}"></video><div class="cl-live">${c.live}</div><div class="cl-tag">${c.name}</div>`;
    const v = stage.querySelector('video'), t0 = performance.now();
    let loops = c.loops || 1, stop = null, loadMs = 0, fin = false;
    const finish = err => {
      if (fin) return; fin = true;
      const m = stop ? stop() : { fps: 0, low: null, st: 0, ms: 0 };
      const q = v.getVideoPlaybackQuality?.() || {};
      stage.innerHTML = '';
      done({ id: c.id, name: c.name, err, loadMs, ...m, vd: q.droppedVideoFrames ?? null, vt: q.totalVideoFrames ?? null });
    };
    v.addEventListener('error', () => finish('did not load'), { once: true });
    v.addEventListener('canplaythrough', () => {
      if (stop || fin) return;
      loadMs = Math.round(performance.now() - t0);
      stage.classList.add('playing');
      stop = meter();
      v.play().catch(() => finish('would not play'));
    }, { once: true });
    v.addEventListener('ended', () => { if (--loops > 0) { v.currentTime = 0; v.play().catch(() => finish('would not play')); } else setTimeout(() => finish(null), 300); });
    setTimeout(() => { if (!stop) finish('slow to load'); }, 12000);
    setTimeout(() => finish('ran too long'), 40000);
  });
}

// setWhere(id or null): tells the frame-rate log which clip is on screen.
export async function runLab({ setWhere = () => {}, onClose = () => {} } = {}) {
  if (document.querySelector('.cliplab')) return;
  const el = document.createElement('div');
  el.className = 'cliplab';
  el.innerHTML = '<div class="cl-stage"></div>';
  document.body.append(el);
  const stage = el.querySelector('.cl-stage');
  let closed = false;
  const close = () => { if (closed) return; closed = true; setWhere(null); removeEventListener('keydown', key, true); el.remove(); onClose(); };
  const key = e => {
    if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack' || e.keyCode === 4) { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  };
  addEventListener('keydown', key, true);
  const run = async () => {
    const out = [], mdl = model();
    el.classList.remove('done');
    for (const c of CLIPS) {
      if (closed) return;
      setWhere(c.id);
      const r = await playOne(stage, c);
      out.push(r);
      track('cliplab', { page: c.id, n: r.fps, d: { low: r.low, st: r.st, ms: r.ms, vd: r.vd, vt: r.vt, load: r.loadMs, err: r.err || undefined, m: mdl } });
      stage.classList.remove('playing');
      await new Promise(res => setTimeout(res, 600));
    }
    setWhere(null);
    if (closed) return;
    const good = r => !r.err && r.low >= 50 && !r.st && (!r.vt || r.vd / r.vt < 0.02);
    el.classList.add('done');
    stage.innerHTML = `<div class="cl-res"><h2>Clip test</h2><p class="muted">${mdl}</p><table><tr><th>Clip</th><th>Frames a second</th><th>Slowest second</th><th>Freezes</th><th>Video frames dropped</th><th>Loaded in</th></tr>${out.map(r => `<tr class="${good(r) ? 'ok' : 'bad'}"><td>${r.name}</td>${r.err ? `<td colspan="5">${r.err}</td>` : `<td>${r.fps}</td><td>${r.low ?? '–'}</td><td>${r.st}</td><td>${r.vt ? `${r.vd} of ${r.vt}` : '–'}</td><td>${(r.loadMs / 1000).toFixed(1)} s</td>`}</tr>`).join('')}</table><div class="cl-btns"><button class="btn" data-cl="again">Run again</button><button class="btn ghost" data-cl="close">Close</button></div></div>`;
    stage.querySelector('[data-cl=again]').onclick = run;
    stage.querySelector('[data-cl=close]').onclick = close;
    stage.querySelector('[data-cl=again]').focus();
  };
  run();
}
