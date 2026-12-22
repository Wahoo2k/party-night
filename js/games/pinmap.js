// Map Dart's phone map (22 Dec, Tom: "as smooth as possible when pinching and zooming").
// The map used to be one big SVG that the phone redrew from its 700 KB of coastline on every finger move. Now it is a
// picture on a canvas: while fingers move, the phone only slides and stretches a picture it already has (cheap, so it keeps
// up with the screen), and a sharp one is drawn at the new zoom when the map comes to rest or has moved far. Those pictures
// are drawn by a helper on another thread (pinmap-worker.js), so a finger never waits for one.
// Everything here works in map units (1000 x 500, squeezed sideways by K) and CSS pixels.

// "M0 500l1-2l3 4M…" -> rings: flat raw points, a box, and a box per stretch of points so what's off screen is skipped.
const STEP = 32;
export function rings(d) {
  return d.split('M').filter(Boolean).map(r => {
    const n = r.match(/-?\d*\.?\d+/g).map(Number), p = new Float32Array(n.length);
    let x = 0, y = 0;
    for (let i = 0; i + 1 < n.length; i += 2) { x += n[i]; y += n[i + 1]; p[i] = x; p[i + 1] = y; }
    const parts = [], box = [Infinity, Infinity, -Infinity, -Infinity], len = p.length / 2;
    for (let a = 0; a < len; a += STEP) {
      const b = [Infinity, Infinity, -Infinity, -Infinity];
      for (let i = a; i <= Math.min(len - 1, a + STEP); i++) { b[0] = Math.min(b[0], p[i * 2]); b[1] = Math.min(b[1], p[i * 2 + 1]); b[2] = Math.max(b[2], p[i * 2]); b[3] = Math.max(b[3], p[i * 2 + 1]); }
      parts.push(b); for (let k = 0; k < 2; k++) { box[k] = Math.min(box[k], b[k]); box[k + 2] = Math.max(box[k + 2], b[k + 2]); }
    }
    return { p, box, parts, shut: r.endsWith('z') };
  });
}
export const shapes = M => ({ land: rings(M.LAND), river: rings(M.RIVERS || ''), state: rings(M.STATES || ''), lake: rings(M.LAKES || ''), border: rings(M.BORDERS) });

// Trace the rings that touch the view. x0, y0: the raw map point at the canvas's corner; sx, sy: pixels per raw unit.
// Points closer together than `tol` pixels are skipped. A stretch that is off screen becomes one straight line, off screen too.
export function trace(c, list, x0, y0, sx, sy, w, h, tol) {
  const pad = 4, l = x0 - pad / sx, t = y0 - pad / sy, r = x0 + (w + pad) / sx, b = y0 + (h + pad) / sy, out = q => q[2] < l || q[0] > r || q[3] < t || q[1] > b;
  let n = 0;
  for (const ring of list) {
    if (out(ring.box)) continue;
    const { p, parts } = ring, len = p.length / 2; let lx = (p[0] - x0) * sx, ly = (p[1] - y0) * sy; c.moveTo(lx, ly); n++;
    for (let k = 0; k < parts.length; k++) {
      const from = k * STEP, to = Math.min(len, from + STEP), off = out(parts[k]);
      for (let i = off ? from : Math.max(1, from); i < (off ? from + 1 : to); i++) {
        const x = (p[i * 2] - x0) * sx, y = (p[i * 2 + 1] - y0) * sy;
        if (!off && i !== from && i < len - 1 && Math.abs(x - lx) + Math.abs(y - ly) < tol) continue;
        c.lineTo(x, y); lx = x; ly = y; n++;
      }
    }
    c.lineTo((p[len * 2 - 2] - x0) * sx, (p[len * 2 - 1] - y0) * sy); if (ring.shut) c.closePath();
  }
  return n;
}
const SEA = '#8fd0f2';
// Draw the map: the map point (x, y) at the corner, s pixels per map unit, lines d pixels to the CSS pixel.
export function paintMap(c, geo, { K, x, y, s, w, h, d, near }) {
  const go = (list, fill, stroke, width, dash = []) => { c.beginPath(); trace(c, list, x / K, y, s * K, s, w, h, 0.6 * d); if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = stroke; c.lineWidth = width * d; c.setLineDash(dash.map(q => q * d)); c.stroke(); };
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = SEA; c.fillRect(0, 0, w, h); c.lineJoin = 'round'; c.lineCap = 'round';
  go(geo.land, '#f3ead0', '#6b8a5a', 0.5); go(geo.river, '', '#7fbfe6', near ? 1.3 : 0.7); c.lineCap = 'butt';
  go(geo.state, '', near ? '#8a7950' : '#b3a27c', near ? 1 : 0.5, near ? [] : [3, 2]); go(geo.lake, SEA, '#6b8a5a', 0.4); go(geo.border, '', near ? '#5c4a2a' : '#7d6a45', near ? 1.8 : 1.1);
}

// ---------- where the map may sit ----------
// cam = { cx, cy, z }: the map point in the middle, and the zoom (1 = the whole map fits).
export const fitScale = (home, W, H) => Math.min(W / home[2], H / home[3]);
// Zoomed out, the whole map sits in the middle. Zoomed in, any spot on it can come to the middle, so nothing is stuck
// under a button and the place between your fingers stays there. In between, the room to move grows bit by bit.
export function bounds(z, home, W, H) {
  const s = fitScale(home, W, H) * z, k = Math.max(0, Math.min(1, (z - 1) / 0.5));
  return [[home[0], home[2], W], [home[1], home[3], H]].map(([o, len, px]) => { const mid = o + len / 2, tight = Math.max(0, len / 2 - px / s / 2), r = tight + (len / 2 - tight) * k; return [mid - r, mid + r]; });
}
const held = (v, [a, b]) => Math.max(a, Math.min(b, v));
export function clampCam(c, home, W, H, maxZ) { const z = Math.max(1, Math.min(maxZ, c.z)), [bx, by] = bounds(z, home, W, H); return { cx: held(c.cx, bx), cy: held(c.cy, by), z }; }
const give = (v, [a, b]) => (v < a ? a - (a - v) * 0.3 : v > b ? b + (v - b) * 0.3 : v);   // past the edge the map follows, but heavier

let base = null, tile = null;   // kept from place to place: the whole world at low detail, and the sharp picture of the last view
// ---------- the helper that draws the pictures ----------
// Phones that can't draw off to the side (iPhones before iOS 16.4) draw them on the page, small ones while fingers move.
let worker, geo = null, jobs = new Map(), jobN = 0, answered = false;
const giveUp = () => { worker?.terminate?.(); worker = null; const w = [...jobs.values()]; jobs.clear(); w.forEach(f => f(null)); };
const helper = () => {
  if (worker !== undefined) return worker;
  try {
    if (typeof OffscreenCanvas === 'undefined' || !OffscreenCanvas.prototype.transferToImageBitmap) return (worker = null);
    worker = new Worker(new URL('./pinmap-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = e => { answered = true; const f = jobs.get(e.data.id); jobs.delete(e.data.id); f?.(e.data.bmp || null); };
    worker.onerror = giveUp; setTimeout(() => { if (!answered) giveUp(); }, 5000);
  } catch { worker = null; }
  return worker;
};
const geoOf = MAP => (geo ||= shapes(MAP));
// The close-up is drawn on the page, so the shapes are read here too: a few at a time, never enough to hold up a finger.
let reading = false;
const readAhead = MAP => {
  if (geo || reading) return; reading = true;
  const got = {}, left = Object.entries({ land: MAP.LAND, river: MAP.RIVERS || '', state: MAP.STATES || '', lake: MAP.LAKES || '', border: MAP.BORDERS }).map(([k, d]) => { got[k] = []; return [k, d, 0]; });
  const step = () => {
    if (geo) return; const t0 = performance.now();
    while (left.length && performance.now() - t0 < 4) { const q = left[0]; let to = q[1].indexOf('M', q[2] + 1); if (to < 0) to = q[1].length; if (to > q[2]) got[q[0]].push(...rings(q[1].slice(q[2], to))); q[2] = to; if (to >= q[1].length) left.shift(); }
    if (left.length) setTimeout(step, 24); else geo = got;
  };
  step();
};
// job: { K, x, y, s, w, h, d, near }, sizes in real pixels. Gives back a picture that drawImage takes.
const draw = (job, MAP) => new Promise(done => {
  const here = () => { const cv = document.createElement('canvas'); cv.width = job.w; cv.height = job.h; paintMap(cv.getContext('2d', { alpha: false }), geoOf(MAP), job); done(cv); };
  if (!helper()) return here();
  const id = ++jobN; jobs.set(id, bmp => (bmp ? done(bmp) : here())); worker.postMessage({ id, job });
});
const free = o => { if (!o) return; if (o.pic.close) o.pic.close(); else o.pic.width = o.pic.height = 0; };

// o: pad (the box), MAP, K, home, maxZ, region, st ({ cam, pin } — kept by the game between redraws), names(view) -> labels,
// changed(), toLL(x, y) -> [lon, lat], toXY([lon, lat]) -> [x, y], loupe (the close-up's box)
export function pinMap(o) {
  const { pad, MAP, K, home, maxZ, st, loupe } = o, cv = pad.querySelector('canvas.pdcv'), c = cv.getContext('2d', { alpha: false }), lcv = loupe.querySelector('canvas'), lc = lcv.getContext('2d', { alpha: false });
  let W = 0, H = 0, D = 1, labels = [], labelZ = 0, raf = 0, rest = 0, moving = false, anim = null, target = null, dead = false;
  const S = () => fitScale(home, W, H) * st.cam.z, box = () => { const s = S(); return [st.cam.cx - W / s / 2, st.cam.cy - H / s / 2, W / s, H / s]; };
  const rect = () => cv.getBoundingClientRect(), toMap = (x, y) => { const r = rect(), b = box(); return [b[0] + (x - r.left) / r.width * b[2], b[1] + (y - r.top) / r.height * b[3]]; };
  const isNear = () => o.region || st.cam.z > 2;

  const drawBase = () => { if (base?.K === K) return; const w = 2048, s = w / (1000 * K); draw({ K, x: 0, y: 0, s, w, h: Math.round(500 * s), d: 1.8, near: false }, MAP).then(pic => { free(base); base = { pic, K, w: 1000 * K, h: 500 }; ask(); }); };
  // A picture of the view and a quarter more on each side. d: sharpness; lower while fingers move, so it comes back fast.
  let busy = false, asked = 0;
  const drawTile = d => {
    if (busy) return; busy = true; asked = performance.now();
    const s = S(), M = 0.25, b = box(), w = Math.round(W * (1 + 2 * M) * d), h = Math.round(H * (1 + 2 * M) * d), near = isNear(), job = { K, x: b[0] - b[2] * M, y: b[1] - b[3] * M, s: s * d, w, h, d, near };
    draw(job, MAP).then(pic => { busy = false; if (tile) free(tile); tile = { pic, K, x: job.x, y: job.y, s, D: d, w: w / d / s, h: h / d / s, near }; ask(); });
    if (!moving) { labels = o.names([...b], s); labelZ = st.cam.z; }
  };
  const paint = () => {
    raf = 0; if (dead || !W) return; if (!cv.isConnected) { dead = true; return; }
    const s = S(), b = box(), now = performance.now();
    const mine = tile?.K === K, covers = mine && tile.x <= Math.max(-5, b[0]) + 1e-3 && tile.y <= Math.max(-5, b[1]) + 1e-3 && tile.x + tile.w >= Math.min(1000 * K + 5, b[0] + b[2]) - 1e-3 && tile.y + tile.h >= Math.min(505, b[1] + b[3]) - 1e-3;
    const off = mine ? Math.abs(Math.log(s / tile.s)) : 9, same = off < 0.001;
    if (!mine) drawTile(D); else if (moving) { if ((off > 0.6 || !covers) && now - asked > (worker ? 60 : 300)) drawTile(worker ? Math.min(D, 1.5) : 1); } else if (!same || !covers || tile.near !== isNear() || tile.D !== D) drawTile(D);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = SEA; c.fillRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = true;
    const px = v => v * s * D;
    if (base?.K === K && !covers) c.drawImage(base.pic, px(-b[0]), px(-b[1]), px(base.w), px(base.h));
    if (mine) { const x = px(tile.x - b[0]), y = px(tile.y - b[1]), crisp = same && tile.D === D; c.drawImage(tile.pic, crisp ? Math.round(x) : x, crisp ? Math.round(y) : y, crisp ? tile.pic.width : px(tile.w), crisp ? tile.pic.height : px(tile.h)); }
    c.setTransform(D, 0, 0, D, 0, 0);
    if (labels.length && Math.abs(Math.log(st.cam.z / labelZ)) > 0.25) { labels = o.names([...b], s); labelZ = st.cam.z; }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const l of labels) { const x = (l.x - b[0]) * s, y = (l.y - b[1]) * s; if (x < -80 || x > W + 80 || y < -20 || y > H + 20) continue; c.font = `${l.st ? 700 : 800} ${l.st ? 10 : 11.5}px Outfit,system-ui,sans-serif`; c.lineWidth = 3; c.strokeStyle = '#f3ead0'; c.strokeText(l.n, x, y); c.fillStyle = l.st ? '#6b5a3a' : '#3d3424'; c.fillText(l.n, x, y); }
    if (st.pin) { const [mx, my] = o.toXY(st.pin), x = (mx - b[0]) * s, y = (my - b[1]) * s, dot = (r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }; dot(14, '#ff3b5c55'); dot(6.5, '#ff3b5c'); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); }
    if (hold.on) drawLoupe();
    if (!moving && same) cv.dataset.view = b.map(n => +n.toFixed(2)).join(' ');
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  // Something moved: keep sliding the picture, and draw a sharp one once nothing has moved for a moment.
  const moved = direct => { moving = true; clearTimeout(rest); rest = setTimeout(() => { moving = false; ask(); }, 90); if (direct) paint(); else ask(); };

  // ---------- fingers ----------
  const fingers = new Map(), hold = { on: false, t: 0, was: null, x: 0, y: 0 };
  let grip = null, trail = [], flick = null, lastTap = null, swallow = 0, dirty = false;
  // What the fingers hold: the middle of the first two (or the one), how far apart they are, and the map spot under them.
  const now2 = () => { const [a, b] = [...fingers.values()]; return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(36, Math.hypot(a.x - b.x, a.y - b.y)) } : { x: a.x, y: a.y, d: 0 }; };
  const take = kind => { const g = now2(), m = toMap(g.x, g.y); grip = { kind, x: g.x, y: g.y, d: g.d, z: st.cam.z, mx: m[0], my: m[1] }; trail = []; };
  // Put the map spot (mx, my) under the screen point (x, y) at zoom z. `soft`: the edges give a little.
  const place = (mx, my, x, y, z, soft) => {
    const r = rect(); if (soft) z = z < 1 ? z ** 0.35 : z > maxZ ? maxZ * (z / maxZ) ** 0.35 : z; else z = Math.max(1, Math.min(maxZ, z));
    const s = fitScale(home, W, H) * z, cam = { cx: mx - ((x - r.left) / r.width - 0.5) * W / s, cy: my - ((y - r.top) / r.height - 0.5) * H / s, z }, [bx, by] = bounds(Math.max(1, z), home, W, H);
    st.cam = soft ? { cx: give(cam.cx, bx), cy: give(cam.cy, by), z } : { cx: held(cam.cx, bx), cy: held(cam.cy, by), z };
  };
  const follow = () => {
    if (!grip || !fingers.size) return; const g = now2();
    if (grip.kind === 'pinch') place(grip.mx, grip.my, g.x, g.y, grip.z * g.d / grip.d, true);
    else if (grip.kind === 'drag') place(grip.mx, grip.my, g.x, g.y, st.cam.z, true);
    else return;
  };
  // How fast the fingers were going, from the touches' own times, so a slow frame doesn't spoil a flick.
  const note = t => { const g = now2(); trail.push({ t, x: g.x, y: g.y, l: Math.log(g.d || 1) }); while (trail.length > 2 && t - trail[0].t > 90) trail.shift(); };
  const speed = t => { const a = trail[0], b = trail[trail.length - 1], cap = (v, m) => Math.max(-m, Math.min(m, v)); if (!a || b.t - a.t < 12 || t - b.t > 80) return null; const dt = b.t - a.t; return { t: performance.now(), x: b.x, y: b.y, vx: cap((b.x - a.x) / dt, 2.5), vy: cap((b.y - a.y) / dt, 2.5), vz: grip?.kind === 'pinch' ? cap((b.l - a.l) / dt * 0.6, 0.003) : 0 }; };
  const stop = () => { const was = anim === 'coast'; anim = null; target = null; return was; };
  const run = (kind, step) => { anim = kind; const me = {}; run.me = me; const t0 = performance.now(); let last = t0; const f = t => { if (run.me !== me || anim !== kind || dead) return; t = Math.max(t, last); const more = step(t - t0, t - last); last = t; moved(true); if (more) requestAnimationFrame(f); else { anim = null; target = null; } }; requestAnimationFrame(f); };
  // Glide to a view: the width of the view changes evenly, so the spot being zoomed into stays put.
  const glide = to => { const a = { ...st.cam }, ms = 260; run('glide', el => { const k = Math.min(1, el / ms), e = 1 - (1 - k) ** 3, w = 1 / a.z + (1 / to.z - 1 / a.z) * e; st.cam = k === 1 ? { ...to } : { cx: a.cx + (to.cx - a.cx) * e, cy: a.cy + (to.cy - a.cy) * e, z: 1 / w }; return k < 1; }); target = to; };
  const settle = () => { const to = clampCam(st.cam, home, W, H, maxZ); if (Math.abs(to.z - st.cam.z) > 1e-4 || Math.hypot(to.cx - st.cam.cx, to.cy - st.cam.cy) * S() > 0.3) glide(to); else st.cam = to; };
  // Let go while moving: the map runs on and slows down.
  const coast = v => {
    let { x, y, vx, vy, vz } = v; if (Math.hypot(vx, vy) < 0.15) vx = vy = 0; if (Math.abs(vz) < 0.0004) vz = 0;
    const in0 = clampCam(st.cam, home, W, H, maxZ); if ((!vx && !vy && !vz) || Math.abs(in0.z - st.cam.z) > 1e-4 || Math.hypot(in0.cx - st.cam.cx, in0.cy - st.cam.cy) * S() > 0.5) return settle();
    run('coast', (el, dt) => { const m = toMap(x, y); x += vx * dt; y += vy * dt; place(m[0], m[1], x, y, st.cam.z * Math.exp(vz * dt), false); const p = Math.exp(-dt / 260); vx *= p; vy *= p; vz *= Math.exp(-dt / 110); return Math.hypot(vx, vy) > 0.04 || Math.abs(vz) > 0.0001; });
  };
  const dropAt = (x, y) => { const m = toMap(x, y); st.pin = o.toLL(m[0], m[1]); o.changed(); ask(); };
  // The close-up: a bubble above the finger (beside it near the top edge), the map two and a half times bigger, cross-hairs on the spot.
  const drawLoupe = () => {
    const r = rect(), x = hold.x - r.left, y = hold.y - r.top, high = y < 156, m = toMap(hold.x, hold.y), L = 120, s = S() * 2.5, n = Math.round(L * D); if (lcv.width !== n) lcv.width = lcv.height = n;
    paintMap(lc, geoOf(MAP), { K, x: m[0] - L / s / 2, y: m[1] - L / s / 2, s: s * D, w: n, h: n, d: D, near: true });
    loupe.style.transform = `translate(${Math.max(4, Math.min(W - 132, high ? x + (x < W / 2 ? 44 : -172) : x - 64)).toFixed(1)}px,${Math.max(4, high ? y - 64 : y - 152).toFixed(1)}px)`; loupe.hidden = false;
  };
  const endHold = back => { clearTimeout(hold.t); if (!hold.on) return false; hold.on = false; loupe.hidden = true; if (back) { st.pin = hold.was; o.changed(); } ask(); return true; };

  const frame = () => { if (dirty) { dirty = false; if (hold.on) { const f = [...fingers.values()][0]; if (f) { hold.x = f.x; hold.y = f.y; dropAt(f.x, f.y); } } else if (grip && grip.kind !== 'tap') { follow(); moved(); } } raf = 0; paint(); };
  pad.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button) return;
    if (e.isPrimary && fingers.size) fingers.clear();   // a finger whose lift never arrived (a call, a swipe from the edge)
    const onButton = !!e.target.closest?.('button'), coasting = stop();
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (e.pointerType === 'mouse' && !onButton) try { cv.setPointerCapture(e.pointerId); } catch {}
    if (fingers.size === 1) {
      flick = null; take('tap'); note(e.timeStamp); grip.button = onButton; grip.stopped = coasting; clearTimeout(hold.t);
      if (!onButton) hold.t = setTimeout(() => { const f = [...fingers.values()][0]; if (fingers.size !== 1 || grip?.kind !== 'tap' || dead) return; Object.assign(hold, { on: true, was: st.pin, x: f.x, y: f.y }); dropAt(f.x, f.y); try { navigator.vibrate?.(10); } catch {} }, 260);
    } else if (fingers.size === 2) { endHold(true); take('pinch'); }   // a slow second finger: the close-up's pin goes back where it was
  });
  pad.addEventListener('pointermove', e => {
    const f = fingers.get(e.pointerId); if (!f) return; f.x = e.clientX; f.y = e.clientY;
    note(e.timeStamp); if (!hold.on && fingers.size === 1 && (grip.kind === 'tap' || grip.kind === 'rest')) { const far = Math.hypot(f.x - grip.x, f.y - grip.y); if (far < 9) return; clearTimeout(hold.t); const t = trail, to = { ...f }; f.x = grip.x + (f.x - grip.x) * 9 / far; f.y = grip.y + (f.y - grip.y) * 9 / far; take('drag'); trail = t; Object.assign(f, to); }   // held from 9 px in, so the map doesn't jump
    dirty = true; ask();
  });
  const lift = e => {
    if (!fingers.has(e.pointerId)) return; const n = fingers.size, f = fingers.get(e.pointerId), cancel = e.type === 'pointercancel'; if (!cancel) { f.x = e.clientX; f.y = e.clientY; }
    clearTimeout(hold.t);
    if (n >= 2) { swallow = performance.now(); if (dirty) { dirty = false; follow(); } if (n === 2) flick = speed(e.timeStamp); fingers.delete(e.pointerId); take(n === 2 ? 'rest' : 'pinch'); note(e.timeStamp); return; }   // the finger left behind can go on dragging
    if (dirty && grip.kind === 'drag') { dirty = false; follow(); }
    const g = grip, v = g.kind === 'drag' ? speed(e.timeStamp) : null; fingers.delete(e.pointerId); grip = null;
    if (hold.on) { if (!cancel) dropAt(f.x, f.y); endHold(cancel); swallow = performance.now(); try { navigator.vibrate?.(15); } catch {} return; }
    if (g.kind === 'rest') { swallow = performance.now(); return flick && performance.now() - flick.t < 120 ? coast(flick) : settle(); }
    if (g.kind === 'drag') { swallow = performance.now(); return v && !cancel ? coast(v) : settle(); }
    if (cancel || g.button || g.stopped) return settle();
    const t = performance.now();
    if (lastTap && t - lastTap.t < 320 && Math.hypot(f.x - lastTap.x, f.y - lastTap.y) < 40) { zoomAt(2, f.x, f.y); lastTap = null; return; }   // double tap: zoom in there
    lastTap = { t, x: f.x, y: f.y }; dropAt(f.x, f.y); try { navigator.vibrate?.(12); } catch {}
  };
  pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', lift);
  // A pinch or drag that started on a button must not press it.
  pad.addEventListener('click', e => { if (performance.now() - swallow < 350 && e.detail) { e.stopPropagation(); e.preventDefault(); } }, true);
  // Safari zooms or bounces the page on its own for these unless told not to.
  for (const t of ['touchstart', 'touchmove']) pad.addEventListener(t, e => { if (e.cancelable && (t === 'touchmove' || e.touches.length > 1)) e.preventDefault(); }, { passive: false });
  pad.addEventListener('wheel', e => { e.preventDefault(); stop(); const m = toMap(e.clientX, e.clientY); place(m[0], m[1], e.clientX, e.clientY, st.cam.z * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? 0.01 : 0.004)), false); moved(); }, { passive: false });

  const go = to => glide(clampCam(to, home, W, H, maxZ));
  // Zoom by f around a screen point, which stays where it is.
  const zoomAt = (f, x, y) => { const m = toMap(x, y), keep = st.cam; place(m[0], m[1], x, y, st.cam.z * f, false); const to = st.cam; st.cam = keep; go(to); };
  // The + and − buttons: quick presses add up. + goes to the pin when it is on screen.
  const zoom = f => { const from = target || st.cam, b = box(), p = st.pin && o.toXY(st.pin), seen = p && p[0] > b[0] && p[0] < b[0] + b[2] && p[1] > b[1] && p[1] < b[1] + b[3]; go({ cx: f > 1 && seen ? p[0] : from.cx, cy: f > 1 && seen ? p[1] : from.cy, z: from.z * f }); };
  const show = (x0, y0, x1, y1) => go({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, z: Math.min(W / (x1 - x0), H / (y1 - y0)) / fitScale(home, W, H) });
  const size = () => { const w = pad.clientWidth, h = pad.clientHeight, d = Math.min(3, Math.max(1, devicePixelRatio || 1)); if (!w || !h || (w === W && h === H && d === D)) return; W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); st.cam = clampCam(st.cam, home, W, H, maxZ); if (grip) take(grip.kind); paint(); };
  drawBase(); size(); if (worker) setTimeout(() => readAhead(MAP), 400);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(size).observe(pad); else addEventListener('resize', size);
  return { zoom, show, whole: () => glide({ cx: home[0] + home[2] / 2, cy: home[1] + home[3] / 2, z: 1 }), redraw: () => { labels = o.names(box(), S()); labelZ = st.cam.z; ask(); }, size };
}
