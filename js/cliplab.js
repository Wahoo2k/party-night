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
  { id: 'roundintro', name: 'Round intro', src: 'art/clips/roundintro.mp4', live: '<div class="cl-mid late"><b>Round 2</b><span>Picture this</span></div>' },
  { id: 'standings', name: 'Standings backdrop', src: 'art/clips/standings.mp4', live: '<div class="cl-rows">' + ['Ava 4,200', 'Sam 3,900', 'Mia 3,100', 'Leo 2,600', 'Zoe 1,800'].map((r, i) => `<p style="--i:${i}">${r}</p>`).join('') + '</div>' },
  { id: 'lounge', name: 'Menu background', src: 'art/clips/lounge.mp4', live: '' },
  { id: 'wipe', name: 'Screen wipe', src: 'art/clips/wipe.mp4', live: '' },
  { id: 'right', name: 'Right answer', src: 'art/clips/right.mp4', live: '<div class="cl-mid"><small>The answer was</small><b>Jupiter</b></div>', blend: 1 },
  { id: 'wrong', name: 'Wrong answer', src: 'art/clips/wrong.mp4', live: '<div class="cl-mid"><small>The answer was</small><b>Saturn</b></div>', blend: 1 },
  { id: 'arena', name: 'Bracket arena', src: 'art/clips/arena.mp4', live: '' },
  { id: 'versus', name: 'Bracket versus', src: 'art/clips/versus.mp4', live: '<div class="cl-mid"><b>Pancakes &nbsp; · &nbsp; Waffles</b></div>' },
  { id: 'bkchamp', name: 'Bracket champion', src: 'art/clips/bkchamp.mp4', live: '<div class="cl-mid"><small style="margin-top:50vh">Champion</small><b>Pancakes</b></div>' },
  { id: 'sunrise', name: 'Morning (sunrise)', src: 'art/clips/sunrise.mp4', live: '<div class="cl-top late">Morning 1</div>' },
  { id: 'tiles', name: 'Tile Trail backdrop', src: 'art/clips/tiles.mp4', live: '' },
  { id: 'jarsmash', name: 'Cookie Jar smash', src: 'art/clips/jarsmash.mp4', live: '<div class="cl-mid late"><b style="margin-top:62vh">Smashed!</b></div>' },
  { id: 'jarsafe', name: 'Cookie Jar survives', src: 'art/clips/jarsafe.mp4', live: '<div class="cl-mid late"><b style="margin-top:62vh">The jar survives!</b></div>' },
  { id: 'knkduel', name: 'Out You Go final duel', src: 'art/clips/knkduel.mp4', live: '<div class="cl-mid late"><b style="margin-top:68vh">The Final Duel</b></div>' },
  { id: 'knkchamp', name: 'Out You Go champion', src: 'art/clips/knkchamp.mp4', live: '<div class="cl-mid late"><b style="margin-top:68vh">Champion</b></div>' },
  { id: 'floecrack', name: 'Crowded Floe crack', src: 'art/clips/floecrack.mp4', v: 2, live: '<div class="cl-mid late"><b style="margin-top:68vh">Crack!</b></div>' },
  { id: 'floechamp', name: 'Crowded Floe winner', src: 'art/clips/floechamp.mp4', live: '<div class="cl-mid late"><b style="margin-top:68vh">Ava</b></div>' },
  { id: 'newgrid', name: 'Tile Trail new grid', src: 'art/clips/newgrid.mp4', live: '<div class="cl-mid"><b style="margin-top:60vh">Grid 2 of 2</b></div>' },
  { id: 'noir', name: 'Nice Try backdrop', src: 'art/clips/noir.mp4', live: '' },
  { id: 'beam', name: 'Reveal spotlight', src: 'art/clips/beam.mp4', live: '' },
  { id: 'stamp', name: 'Nice Try stamp', src: 'art/clips/stamp/whopper.mp4', live: '' },
  { id: 'title-bluff', name: 'Game title card', src: 'art/clips/title/bluff.mp4', live: '<div class="cl-mid"><b style="margin-top:58vh">Nice Try</b></div>' },
  { id: 'sting', name: 'Logo sting', src: 'art/intro/sting.mp4', live: '' },
  { id: 'winner', name: 'Winner celebration', src: 'art/celeb/winner.mp4', live: '<div class="cl-mid"><small>And the winner is…</small><b>Ava</b><span>5,500</span></div>' },
];

// Measure one stretch: frames, time, slowest second, freezes (a page frame over 100 ms) and when each fell.
// The first half second after the video starts is left out of the frame rate and the slowest second, and a freeze
// there counts as a start hitch, not a freeze (15 Dec: on the onn box every clip had one hitch as it started, which
// a viewer doesn't see; the first version failed every clip for it).
const WARM = 500;
function meter() {
  let on = true, last = 0, t0 = 0, start = 0, n = 0, frames = 0, ms = 0, st = 0, hitch = 0, low = Infinity;
  const at = [];
  const loop = t => {
    if (!on) return;
    requestAnimationFrame(loop);
    if (!start) start = t;
    if (!last) { last = t; return; }
    const dt = t - last; last = t;
    if (t - start < WARM) { if (dt > 100) hitch++; t0 = t; return; }
    frames++; ms += dt; n++;
    if (dt > 100) { st++; if (at.length < 6) at.push(((t - start) / 1000).toFixed(1)); }
    if (t - t0 >= 1000) { low = Math.min(low, (n * 1000) / (t - t0)); n = 0; t0 = t; }
  };
  requestAnimationFrame(loop);
  return () => { on = false; return { fps: ms ? Math.round((frames * 1000) / ms) : 0, low: Number.isFinite(low) ? Math.round(low) : null, st, at, hitch, ms: Math.round(ms) }; };
}

function playOne(stage, c) {
  return new Promise(done => {
    stage.innerHTML = `<video class="cl-vid${c.blend ? ' cl-blend' : ''}" muted playsinline preload="auto" poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" src="${c.src}?v=${c.v || V}"></video><div class="cl-live">${c.live}</div><div class="cl-tag">${c.name}</div>`;
    const v = stage.querySelector('video'), t0 = performance.now();
    let stop = null, loadMs = 0, fin = false;
    const base = { vd: 0, vt: 0 };   // video frames dropped while starting are counted apart, like the page's start hitch
    const finish = err => {
      if (fin) return; fin = true;
      const m = stop ? stop() : { fps: 0, low: null, st: 0, at: [], hitch: 0, ms: 0 };
      const q = v.getVideoPlaybackQuality?.() || {};
      const vd = q.droppedVideoFrames == null ? null : q.droppedVideoFrames - base.vd, vt = q.totalVideoFrames == null ? null : q.totalVideoFrames - base.vt;
      // Let go of the decoder now (15 Dec: on the onn box the 17th and 18th videos of a second run would not load
      // while the earlier ones still held theirs).
      try { v.pause(); v.removeAttribute('src'); v.load(); } catch {}
      stage.innerHTML = '';
      done({ id: c.id, name: c.name, err, loadMs, ...m, vd, vt, vd0: base.vd });
    };
    v.addEventListener('error', () => finish('did not load' + (v.error?.code ? ` (error ${v.error.code})` : '')), { once: true });
    v.addEventListener('canplay', () => {
      if (stop || fin) return;
      loadMs = Math.round(performance.now() - t0);
      stage.classList.add('playing');
      if (c.loops > 1) v.loop = true;   // a real loop, as a screensaver would play it (not a jump back to the start)
      v.addEventListener('playing', () => {
        if (stop) return;
        stop = meter();
        setTimeout(() => { const q = v.getVideoPlaybackQuality?.(); if (q) { base.vd = q.droppedVideoFrames; base.vt = q.totalVideoFrames; } }, WARM);
        if (c.loops > 1) setTimeout(() => finish(null), v.duration * 1000 * c.loops);
      }, { once: true });
      v.play().catch(() => finish('would not play'));
    }, { once: true });
    v.addEventListener('ended', () => setTimeout(() => finish(null), 300));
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
      stage.classList.remove('playing');
      // A pause between clips, so letting go of the last video is over before the next starts (16 Dec: on the onn box
      // most clips had one page freeze about 0.9 s in, the time it took the last clip's teardown and its saved
      // numbers to go out).
      await new Promise(res => setTimeout(res, 1500));
    }
    // Saved once at the end, so no sending happens while a clip plays.
    for (const r of out) track('cliplab', { page: r.id, n: r.fps, d: { low: r.low, st: r.st, at: r.at?.join(' ') || undefined, hitch: r.hitch, ms: r.ms, vd: r.vd, vt: r.vt, vd0: r.vd0 || undefined, load: r.loadMs, err: r.err || undefined, m: mdl, v: 3 } });
    setWhere(null);
    if (closed) return;
    // What a viewer would notice (16 Dec, after three runs on the onn box that Tom saw as smooth): the video itself
    // dropping frames (over 3%), or the page running clearly slow (under 50 a second). The video plays on its own
    // layer, so a single short page freeze doesn't show in it; it only shows if live text on top is moving at that
    // moment. More than one freeze per 8 seconds of clip fails.
    const good = r => !r.err && (!r.vt || r.vd / r.vt <= 0.03) && r.fps >= 50 && r.st <= Math.max(1, Math.floor(r.ms / 8000));
    el.classList.add('done');
    stage.innerHTML = `<div class="cl-res"><h2>Clip test</h2><p class="muted">${mdl}</p><table><tr><th>Clip</th><th>Frames a second</th><th>Slowest second</th><th>Page freezes after start</th><th>Video frames dropped</th><th>Loaded in</th></tr>${out.map(r => `<tr class="${good(r) ? 'ok' : 'bad'}"><td>${r.name}</td>${r.err ? `<td colspan="5">${r.err}</td>` : `<td>${r.fps}</td><td>${r.low ?? '–'}</td><td>${r.st ? `${r.st} (at ${r.at.join(', ')} s)` : '0'}${r.hitch ? ' <small class="muted">+ start hitch</small>' : ''}</td><td>${r.vt ? `${r.vd} of ${r.vt}` : '–'}${r.vd0 ? ` <small class="muted">+ ${r.vd0} at start</small>` : ''}</td><td>${(r.loadMs / 1000).toFixed(1)} s</td>`}</tr>`).join('')}</table><div class="cl-btns"><button class="btn" data-cl="again">Run again</button><button class="btn ghost" data-cl="close">Close</button></div></div>`;
    stage.querySelector('[data-cl=again]').onclick = run;
    stage.querySelector('[data-cl=close]').onclick = close;
    stage.querySelector('[data-cl=again]').focus();
  };
  run();
}
