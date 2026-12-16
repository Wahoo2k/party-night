// Smooth mode (2 Dec, Tom: "prioritize a smooth and lag free experience"). The TV watches its own frame rate; on a
// box that can't keep up, it drops the decoration that costs the most to draw (characters swaying, drifting shapes,
// snow, glows) and keeps everything that matters to the game. Settings → Smooth mode: Auto (default), Always, Off.
// Auto remembers a slow box, so the next night starts smooth from the first screen.
const KEY = 'cc-smooth', SLOW_KEY = 'cc-smooth-slow';
const get = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

export const smooth = {
  get mode() { return get(KEY, 'auto'); },
  set mode(m) { put(KEY, m); apply(); },
  get slow() { return get(SLOW_KEY, '') === '1'; },
  get on() { return this.mode === 'on' || (this.mode === 'auto' && this.slow); },
  fps: 0,
};
function apply() { document.body.classList.toggle('lite', smooth.on); tameZooms(smooth.on); }

// Smooth mode also tames the big zoom-ins (Tom, 16 Dec: yes to "simpler motion on slow boxes"). Faces, stamps and
// cards that crash in from two or three times their size make a slow box draw them at every size on the way down
// (the onn 4K Pro froze through Nice Try's reveal); here any keyframe that starts at 1.6× or more starts at 1.1× instead,
// so the same moves become a small pop, a slide or a fade. Turning Smooth mode off puts the full zooms back.
// Done with a small extra style sheet of tamed copies (a later @keyframes of the same name wins), built once from the
// page's own CSS text: walking the style sheets object by object cost the onn box a long stall as the menu opened
// (16 Dec). Off again: the extra sheet is switched off.
let tame = null;
function tameZooms(on) {
  if (typeof document === 'undefined') return;
  if (tame) { tame.disabled = !on; return; }
  if (!on || tameZooms.busy) return;
  tameZooms.busy = true;
  const css = [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).filter(h => h.startsWith(location.origin));
  Promise.all(css.map(h => fetch(h).then(r => (r.ok ? r.text() : '')).catch(() => ''))).then(texts => {
    const out = [];
    for (const m of texts.join('\n').matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) {
      let big = false;
      const body = m[2].replace(/scale\(\s*([\d.]+)\s*\)/g, (x, n) => (+n >= 1.6 ? ((big = true), 'scale(1.1)') : x));
      if (big) out.push(`@keyframes ${m[1]}{${body}}`);
    }
    tame = Object.assign(document.createElement('style'), { id: 'cc-tame', textContent: out.join('\n') });
    document.head.append(tame);
    tame.disabled = !smooth.on;
  }).finally(() => { tameZooms.busy = false; });
}

// Frame counting: windows of 4 s while the page is showing. Two slow windows in a row (under 40 frames a second)
// mark this box as slow. Windows where the page was hidden or a new screen was being built don't count.
export function watchFrames() {
  apply();
  if (/[?&](local|demo)\b/.test(location.search) && !/[?&]smoothtest\b/.test(location.search)) return;   // test machines are slowed on purpose
  let n = 0, t0 = performance.now(), bad = 0;
  const loop = t => {
    n++;
    if (t - t0 >= 4000) {
      const fps = (n * 1000) / (t - t0); smooth.fps = Math.round(fps);
      if (!document.hidden) {
        bad = fps < 40 ? bad + 1 : 0;
        if (bad >= 2 && !smooth.slow) { put(SLOW_KEY, '1'); apply(); }
      }
      n = 0; t0 = t;
    }
    requestAnimationFrame(loop);
  };
  document.addEventListener('visibilitychange', () => { n = 0; t0 = performance.now(); });
  requestAnimationFrame(loop);
}
// Settings: Auto → Always → Off → Auto. Choosing Auto again forgets a past slow reading so it is measured afresh.
export function nextMode() {
  const m = { auto: 'on', on: 'off', off: 'auto' }[smooth.mode] || 'auto';
  if (m === 'auto') put(SLOW_KEY, '');
  smooth.mode = m;
  return m;
}
