// Medal Rush events (js/games/medals.js runs the rounds). Each event is played by everyone at once on their own phone:
// the phone runs the event itself (its own clock, its own physics, so nothing waits on the network) and reports a
// small summary `d` four times a second. The TV draws everyone's attempts together on one canvas from those summaries,
// and the TV works out the score from `d` (scoreOf), so a phone can't just claim a number.
//   hoops:   swipe up to shoot at a hoop that starts to drift. Baskets made.
//   darts:   six darts; the sight wobbles, tap to throw. Ring points.
//   jump:    tap fast to run, tap JUMP before the board. Three tries, best counts. A step past the board is a foul.
//   stack:   a block slides; tap to drop it on your tower. What hangs over is chopped off. Blocks stacked.
//   hurdles: everyone runs the same 100 m; tap to jump each hurdle, clip one and you stumble. Time, or distance.

export const EVENTS = ['hoops', 'darts', 'jump', 'stack', 'hurdles'];
export const EV = {
  hoops: { name: 'Free Throws', icon: '🏀', ms: 20000, how: 'Swipe up to shoot. Aim at the hoop. It starts to drift.', phone: 'Swipe up to shoot!' },
  darts: { name: 'Bullseye', icon: '🎯', ms: 20000, how: 'Six darts. The sight wobbles: tap THROW when it crosses the middle.', phone: 'Tap THROW when the sight is on the middle.' },
  jump: { name: 'Long Jump', icon: '🏃', ms: 24000, how: 'Tap RUN fast, then JUMP just before the white board. Three tries, best counts.', phone: 'Tap RUN fast, then JUMP before the board.' },
  stack: { name: 'Tower Stack', icon: '🧱', ms: 25000, how: 'Tap to drop each block on your tower. Whatever hangs over gets chopped off.', phone: 'Tap DROP when the block is lined up.' },
  hurdles: { name: 'Hurdles', icon: '🏁', ms: 25000, how: 'Everyone runs the same 100 metres. Tap JUMP to clear each hurdle. Clip one and you stumble.', phone: 'Tap JUMP just before each hurdle.' },
};
export const HURDLES = [14, 26, 38, 50, 62, 74, 86];
export const BOARD = 30;     // long jump: the take-off board, metres from the start
const RUN_MAX = 11;          // long jump top speed, m/s
const HURDLE_V = 8.5;        // hurdles running speed, m/s

// ---------- scoring ----------
export const ring = (x, y) => { const r = Math.hypot(x, y); return r < 0.08 ? 10 : r < 0.25 ? 8 : r < 0.45 ? 6 : r < 0.65 ? 4 : r < 0.85 ? 2 : 0; };
const num = (v, lo, hi) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : lo);
// Higher is always better.
export function scoreOf(ev, d) {
  d = d || {};
  if (ev === 'hoops') return [...String(d.h || '').slice(0, 50)].filter(c => c === 'o').length;
  if (ev === 'darts') return (Array.isArray(d.p) ? d.p.slice(0, 6) : []).reduce((t, p) => t + ring(num(p?.[0], -2, 2), num(p?.[1], -2, 2)), 0);
  if (ev === 'jump') return Math.round(num(d.b, 0, 9.5) * 100);
  if (ev === 'stack') return Math.min(80, (Array.isArray(d.b) ? d.b : []).filter(b => num(b?.[1], 0, 1) > 0.01).length);
  if (ev === 'hurdles') return d.f ? 1000 + Math.round(Math.max(0, 40000 - num(d.f, 9000, 40000)) / 10) : Math.round(num(d.x, 0, 99.9) * 10);
  return 0;
}
// How a score reads on screen.
export function showScore(ev, sc) {
  if (ev === 'hoops') return `${sc} ${sc === 1 ? 'basket' : 'baskets'}`;
  if (ev === 'darts') return `${sc} pts`;
  if (ev === 'jump') return sc ? `${(sc / 100).toFixed(2)} m` : 'no jump';
  if (ev === 'stack') return `${sc} ${sc === 1 ? 'block' : 'blocks'}`;
  if (ev === 'hurdles') return sc >= 1000 ? `${((40000 - (sc - 1000) * 10) / 1000).toFixed(2)} s` : `${Math.floor(sc / 10)} m`;
  return String(sc);
}
// Tower Stack: put a block (centred at off, width w) on top of one centred at p.off with width p.w. What hangs over is
// cut off; a drop within 3% of centre snaps straight and keeps its width.
export function place(prev, off) {
  if (Math.abs(off - prev[0]) < 0.03) return [prev[0], prev[1], 1];
  const l = Math.max(prev[0] - prev[1] / 2, off - prev[1] / 2), r = Math.min(prev[0] + prev[1] / 2, off + prev[1] / 2);
  return r - l > 0.005 ? [(l + r) / 2, r - l, 0] : null;
}

// ---------- bots: one step a second, a fair club player ----------
export function botNext(ev, d, rnd = Math.random) {
  d = JSON.parse(JSON.stringify(d || {})); d.t = (d.t || 0) + 1;
  if (ev === 'hoops') d.h = (d.h || '') + (rnd() < 0.5 ? 'o' : 'x');
  if (ev === 'darts') { d.p = d.p || []; if (d.p.length < 6 && rnd() < 0.45) { const a = rnd() * 6.28, r = Math.abs(rnd() + rnd() - 1) * 0.75; d.p.push([+(Math.cos(a) * r).toFixed(2), +(Math.sin(a) * r).toFixed(2)]); } }
  if (ev === 'jump') {
    d.a = d.a || 0; d.l = d.l || []; d.b = d.b || 0;
    if (d.a >= 3) d.s = 'end';
    else if (d.s === 'air') { d.a++; const foul = rnd() < 0.15, len = foul ? -1 : +(5.2 + rnd() * 2.8).toFixed(2); d.c = len; d.l.push(len); if (len > 0) d.b = Math.max(d.b, len); d.s = 'land'; }
    else if (d.s === 'land') { d.s = 'run'; d.x = 0; d.v = 3; }
    else { d.s = 'run'; d.v = Math.min(10.5, (d.v || 3) + 3 + rnd()); d.x = +Math.min(BOARD - 0.5, (d.x || 0) + d.v).toFixed(1); if (d.x >= BOARD - 3) d.s = 'air'; }
  }
  if (ev === 'stack') { d.b = d.b || [[0, 0.6]]; const top = d.b[d.b.length - 1], p = place(top, top[0] + (rnd() - 0.5) * 0.16); if (p) d.b.push([+p[0].toFixed(3), +p[1].toFixed(3)]); }
  if (ev === 'hurdles') { if (!d.f) { const x0 = d.x || 0, step = 5.5 + rnd() * 2.5; d.x = Math.min(100, +(x0 + step).toFixed(1)); d.v = +step.toFixed(1); if (d.x >= 100) d.f = Math.round((d.t - 1 + (100 - x0) / step) * 1000); } }
  return d;
}

// ---------- the phone: each event runs here ----------
// make(ev, seed) -> { d, done, step(dt, t), down(x, y), up(x, y), press(which), draw(ctx, w, h, t), msg }
export function makeSim(ev, seed = 1) {
  const S = { ev, d: {}, done: false, msg: '', flash: 0, el: 0 };
  if (ev === 'hoops') {
    Object.assign(S, { ball: null, down: null, made: 0 });
    S.d.h = '';
    S.hoopX = t => 0.5 + (t > 8 ? Math.sin((t - 8) * 1.4) * (t > 14 ? 0.28 : 0.18) : 0);
    S.onDown = (x, y) => { if (!S.ball && !S.done) S.down = { x, y, t: S.el }; };
    S.onUp = (x, y) => {
      const a = S.down; S.down = null; if (!a || S.ball || S.done) return;
      const dy = a.y - y, dx = x - a.x; if (dy < 0.08) return;
      // Where the ball meets the hoop's height: sideways from the swipe's angle, length decides short/good/long.
      const aimX = 0.5 + (dx / dy) * 0.85, len = dy, hx = S.hoopX(S.el + 0.55);
      const make = Math.abs(aimX - hx) < 0.075 && len > 0.28 && len < 0.62;
      S.ball = { t0: S.el, x1: aimX, make, short: len <= 0.28, long: len >= 0.62 };
    };
    S.step = () => {
      const b = S.ball; if (!b) return;
      if (S.el - b.t0 > 0.6 && !b.scored) { b.scored = 1; S.d.h += b.make ? 'o' : 'x'; S.msg = b.make ? 'Swish!' : b.short ? 'Short!' : b.long ? 'Too long!' : 'Missed!'; S.flash = S.el; S.sendNow = 1; try { navigator.vibrate?.(b.make ? [30, 40, 30] : 20); } catch {} }
      if (S.el - b.t0 > 0.95) S.ball = null;
    };
    S.draw = (x, w, h) => {
      x.fillStyle = '#d98a3d'; x.fillRect(0, h * 0.82, w, h * 0.18); x.fillStyle = '#c47a33'; for (let i = 0; i < 6; i++) x.fillRect(i * w / 6, h * 0.82, 2, h * 0.18);
      const hx = S.hoopX(S.el) * w, hy = h * 0.2;
      x.fillStyle = '#fff'; x.fillRect(hx - w * 0.16, hy - h * 0.13, w * 0.32, h * 0.12); x.strokeStyle = '#e04a2a'; x.lineWidth = 3; x.strokeRect(hx - w * 0.06, hy - h * 0.09, w * 0.12, h * 0.07);
      x.strokeStyle = '#ff5a1f'; x.lineWidth = 5; x.beginPath(); x.ellipse(hx, hy, w * 0.08, h * 0.018, 0, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = '#ffffffaa'; x.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(hx + i * w * 0.022, hy); x.lineTo(hx + i * w * 0.014, hy + h * 0.08); x.stroke(); }
      let bx = 0.5 * w, by = h * 0.86, br = w * 0.07;
      if (S.ball) { const b = S.ball, q = Math.min(1, (S.el - b.t0) / 0.55), ex = b.x1 * w, ey = b.short ? hy + h * 0.15 : b.long ? hy - h * 0.12 : hy - h * 0.01; bx = 0.5 * w + (ex - 0.5 * w) * q; by = h * 0.86 + (ey - h * 0.86) * q - Math.sin(q * Math.PI) * h * 0.35; br *= 1 - q * 0.45; if (S.el - b.t0 > 0.55) { const k = (S.el - b.t0 - 0.55) / 0.4; if (b.make) by += k * h * 0.2; else { bx += (b.x1 < S.hoopX(S.el) ? -1 : 1) * k * w * 0.3; by += k * h * 0.3; } } }
      ball(x, bx, by, br);
      if (!S.ball && S.down) { x.strokeStyle = '#ffffff55'; x.setLineDash([6, 6]); x.lineWidth = 3; x.beginPath(); x.moveTo(0.5 * w, h * 0.86); x.lineTo(0.5 * w, h * 0.5); x.stroke(); x.setLineDash([]); }
    };
  }
  if (ev === 'darts') {
    S.d.p = [];
    S.sight = t => { const k = 0.62 + Math.min(0.2, t * 0.01); return [Math.sin(t * 1.9 + seed) * k, Math.sin(t * 2.6 + seed * 2) * k * 0.9]; };
    S.press = () => { if (S.done || S.d.p.length >= 6 || S.el - (S.lastThrow || -9) < 0.45) return; S.lastThrow = S.el; const [sx, sy] = S.sight(S.el); S.d.p.push([+sx.toFixed(2), +sy.toFixed(2)]); const pts = ring(sx, sy); S.msg = pts === 10 ? 'Bullseye! 10' : pts ? `${pts}` : 'Missed the board'; S.flash = S.el; S.sendNow = 1; try { navigator.vibrate?.(pts >= 8 ? [30, 40, 30] : 25); } catch {} if (S.d.p.length >= 6) S.finishAt = S.el + 0.8; };
    S.step = () => { if (S.finishAt && S.el >= S.finishAt) S.done = true; };
    S.draw = (x, w, h) => {
      const cx = w / 2, cy = h * 0.5, R = Math.min(w, h) * 0.42;
      target(x, cx, cy, R);
      S.d.p.forEach(([px, py]) => { x.fillStyle = '#ffd84a'; x.strokeStyle = '#222'; x.lineWidth = 2; x.beginPath(); x.arc(cx + px * R, cy + py * R, 5, 0, 7); x.fill(); x.stroke(); });
      if (!S.done && S.d.p.length < 6) { const [sx, sy] = S.sight(S.el), X = cx + sx * R, Y = cy + sy * R; x.strokeStyle = '#00e1ff'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, 14, 0, 7); x.moveTo(X - 22, Y); x.lineTo(X + 22, Y); x.moveTo(X, Y - 22); x.lineTo(X, Y + 22); x.stroke(); }
      x.fillStyle = '#fff'; x.font = '800 16px system-ui'; x.textAlign = 'left'; x.fillText(`Darts left: ${6 - S.d.p.length}`, 10, 22);
    };
  }
  if (ev === 'jump') {
    Object.assign(S, { x: 0, v: 0, st: 'run', air: 0, wait: 0 });
    S.d = { a: 0, b: 0, l: [] };
    const next = () => { S.x = 0; S.v = 0; S.st = S.d.a >= 3 ? 'end' : 'run'; if (S.st === 'end') S.finishAt = S.el + 1; };
    S.press = which => {
      if (S.done || S.st !== 'run') return;
      if (which === 'run') { S.v = Math.min(RUN_MAX, S.v + 0.75); return; }
      if (which === 'jump' && S.x > 2) {
        if (S.x > BOARD) return foul();
        S.st = 'air'; S.air = S.el; S.len = Math.max(0, +(S.v * 0.78 - (BOARD - S.x)).toFixed(2)); S.sendNow = 1;
      }
    };
    const foul = () => { S.st = 'land'; S.d.a++; S.d.c = -1; S.d.l.push(-1); S.msg = 'Foul! Over the board'; S.flash = S.el; S.wait = S.el + 1.6; S.sendNow = 1; try { navigator.vibrate?.(200); } catch {} };
    S.step = dt => {
      if (S.finishAt && S.el >= S.finishAt) S.done = true;
      if (S.st === 'run') { S.v = Math.max(0, S.v - 1.5 * dt); S.x += S.v * dt; if (S.x > BOARD + 0.4) foul(); }
      if (S.st === 'air' && S.el - S.air > 0.9) { S.st = 'land'; S.d.a++; S.d.c = S.len; S.d.l.push(S.len); S.d.b = Math.max(S.d.b, S.len); S.msg = `${S.len.toFixed(2)} m`; S.flash = S.el; S.wait = S.el + 1.6; S.sendNow = 1; try { navigator.vibrate?.(40); } catch {} }
      if (S.st === 'land' && S.el > S.wait) next();
      S.d.x = +S.x.toFixed(1); S.d.v = +S.v.toFixed(1); S.d.s = S.st;
    };
    S.draw = (x, w, h) => {
      // The camera follows the runner; the board and the pit come into view.
      const view = 16, left = Math.max(0, Math.min(S.x - 5, BOARD + 10 - view)), m = w / view, gy = h * 0.72;
      x.fillStyle = '#2f9e55'; x.fillRect(0, gy, w, h - gy); x.fillStyle = '#c4572f'; x.fillRect(0, gy, (BOARD - left) * m, h * 0.1);
      x.fillStyle = '#f0d08a'; x.fillRect((BOARD - left + 1) * m, gy, 10 * m, h * 0.1); x.fillStyle = '#fff'; x.fillRect((BOARD - left) * m - 3, gy, 6, h * 0.1);
      x.fillStyle = '#ffffffaa'; x.font = '700 12px system-ui'; x.textAlign = 'center'; for (let k = 4; k <= 9; k++) x.fillText(`${k}m`, (BOARD - left + k) * m, gy + h * 0.16);
      let rx = (S.x - left) * m, ry = gy - h * 0.11;
      if (S.st === 'air') { const q = Math.min(1, (S.el - S.air) / 0.9); rx = (S.x - left + q * (BOARD + S.len - S.x)) * m; ry -= Math.sin(q * Math.PI) * h * 0.28; }
      if (S.st === 'land' && S.d.c >= 0) rx = (BOARD - left + S.d.c) * m;
      runner(x, rx, ry, h * 0.1, S.st === 'run' ? S.el * (4 + S.v) : 0);
      // Speed bar.
      x.fillStyle = '#0006'; x.fillRect(10, 10, w * 0.5, 12); x.fillStyle = S.v > 9 ? '#5be37d' : '#ffd84a'; x.fillRect(10, 10, (w * 0.5 * S.v) / RUN_MAX, 12);
      x.fillStyle = '#fff'; x.font = '800 15px system-ui'; x.textAlign = 'right'; x.fillText(`Try ${Math.min(3, S.d.a + (S.st === 'run' || S.st === 'air' ? 1 : 0))} of 3 · best ${S.d.b ? S.d.b.toFixed(2) + ' m' : '–'}`, w - 10, 22);
    };
  }
  if (ev === 'stack') {
    Object.assign(S, { cur: 0, dir: 1, sp: 0.55, w: 0.6 });
    S.d.b = [[0, 0.6]];
    S.press = () => {
      if (S.done || S.el - (S.last || -9) < 0.18) return; S.last = S.el;
      const top = S.d.b[S.d.b.length - 1], p = place(top, S.cur);
      if (!p) { S.msg = 'Missed!'; S.flash = S.el; S.drop = { off: S.cur, w: top[1], t: S.el }; try { navigator.vibrate?.(120); } catch {} }
      else { if (p[1] < top[1] - 0.001) S.drop = { off: S.cur > top[0] ? p[0] + p[1] / 2 + (top[1] - p[1]) / 2 : p[0] - p[1] / 2 - (top[1] - p[1]) / 2, w: top[1] - p[1], t: S.el }; S.d.b.push([+p[0].toFixed(3), +p[1].toFixed(3)]); S.msg = p[2] ? 'Perfect!' : ''; S.flash = S.el; try { navigator.vibrate?.(p[2] ? [25, 30, 25] : 18); } catch {} }
      S.sp = Math.min(1.4, 0.55 + S.d.b.length * 0.03); S.cur = -0.8 * S.dir; S.sendNow = 1;
    };
    S.step = dt => { S.cur += S.dir * S.sp * dt; if (Math.abs(S.cur) > 0.8) { S.cur = Math.sign(S.cur) * 0.8; S.dir *= -1; } };
    S.draw = (x, w, h) => {
      const bh = h * 0.07, n = S.d.b.length, base = h * 0.9, shift = Math.max(0, n - 7) * bh, cx = w / 2, U = w * 0.55;
      for (let i = 0; i < n; i++) { const [o, bw] = S.d.b[i], y = base - (i + 1) * bh + shift; if (y < -bh) continue; x.fillStyle = blockColor(i); x.fillRect(cx + (o - bw / 2) * U, y, bw * U, bh - 2); }
      const top = S.d.b[n - 1], y = base - (n + 1) * bh + shift; x.fillStyle = blockColor(n); x.globalAlpha = S.done ? 0.3 : 1; x.fillRect(cx + (S.cur - top[1] / 2) * U, y, top[1] * U, bh - 2); x.globalAlpha = 1;
      if (S.drop && S.el - S.drop.t < 0.8) { const q = S.el - S.drop.t; x.fillStyle = '#ffffff88'; x.fillRect(cx + (S.drop.off - S.drop.w / 2) * U, y + bh + q * q * h * 2, S.drop.w * U, bh - 2); }
      x.fillStyle = '#fff'; x.font = '800 16px system-ui'; x.textAlign = 'left'; x.fillText(`Height: ${n - 1}`, 10, 22);
    };
  }
  if (ev === 'hurdles') {
    Object.assign(S, { x: 0, air: -9, slow: 0, hit: new Set() });
    S.press = () => { if (S.done || S.d.f || S.el - S.air < 0.55) return; S.air = S.el; };
    S.step = dt => {
      if (S.d.f) return;
      const up = S.el - S.air < 0.5, v = S.el < S.slow ? 3 : HURDLE_V;
      S.x = Math.min(100, S.x + v * dt);
      HURDLES.forEach(hx => { if (!S.hit.has(hx) && S.x > hx - 0.4 && S.x < hx + 0.4 && !up) { S.hit.add(hx); S.slow = S.el + 0.8; S.msg = 'Clipped it!'; S.flash = S.el; S.sendNow = 1; try { navigator.vibrate?.(160); } catch {} } });
      if (S.x >= 100) { S.d.f = Math.round(S.el * 1000); S.msg = `${S.el.toFixed(2)} s`; S.flash = S.el; S.sendNow = 1; S.finishAt = S.el + 1.2; }
      S.d.x = +S.x.toFixed(1); S.d.v = +v.toFixed(1); S.d.j = up ? 1 : 0;
    };
    const step0 = S.step; S.step = dt => { step0(dt); if (S.finishAt && S.el >= S.finishAt) S.done = true; };
    S.draw = (x, w, h) => {
      const view = 14, left = S.x - 3, m = w / view, gy = h * 0.66;
      x.fillStyle = '#b84a2c'; x.fillRect(0, gy, w, h * 0.16); x.fillStyle = '#2f9e55'; x.fillRect(0, gy + h * 0.16, w, h);
      x.strokeStyle = '#ffffff66'; x.lineWidth = 2; for (let k = Math.ceil(left); k < left + view; k++) if (k % 5 === 0) { x.beginPath(); x.moveTo((k - left) * m, gy); x.lineTo((k - left) * m, gy + h * 0.16); x.stroke(); }
      HURDLES.forEach(hx => { const X = (hx - left) * m; if (X < -20 || X > w + 20) return; hurdle(x, X, gy + 4, h * 0.13, S.hit.has(hx)); });
      if (100 - left < view) { const X = (100 - left) * m; x.fillStyle = '#fff'; for (let i = 0; i < 8; i++) x.fillRect(X, gy + i * h * 0.02, 6, h * 0.01); }
      const up = S.el - S.air < 0.5, hop = up ? Math.sin(((S.el - S.air) / 0.5) * Math.PI) * h * 0.2 : 0;
      runner(x, 3 * m, gy - h * 0.1 - hop, h * 0.1, S.d.f ? 0 : S.el * 14, S.el < S.slow);
      x.fillStyle = '#fff'; x.font = '800 16px system-ui'; x.textAlign = 'left'; x.fillText(`${Math.floor(S.x)} m`, 10, 22);
    };
  }
  return S;
}

// ---------- shared drawing bits ----------
export function ball(x, X, Y, r) {
  x.fillStyle = '#f07a24'; x.strokeStyle = '#4a2208'; x.lineWidth = Math.max(1.5, r * 0.12);
  x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(X - r, Y); x.lineTo(X + r, Y); x.moveTo(X, Y - r); x.lineTo(X, Y + r); x.stroke();
}
export function target(x, cx, cy, R) {
  [[1, '#f4f1e8'], [0.85, '#222'], [0.65, '#2f8cff'], [0.45, '#e8443a'], [0.25, '#ffd84a'], [0.08, '#e8443a']].forEach(([k, c]) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.fill(); });
  x.strokeStyle = '#0005'; x.lineWidth = 1.5; [0.85, 0.65, 0.45, 0.25].forEach(k => { x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.stroke(); });
}
// A little stick runner for the phone (the TV uses the players' own characters).
export function runner(x, X, Y, s, ph, stumble = false) {
  x.save(); x.translate(X, Y); if (stumble) x.rotate(0.5);
  x.strokeStyle = '#fff'; x.lineWidth = s * 0.22; x.lineCap = 'round';
  const a = Math.sin(ph) * 0.8;
  x.beginPath(); x.moveTo(0, -s * 0.2); x.lineTo(0, s * 0.5);
  x.moveTo(0, s * 0.5); x.lineTo(Math.sin(a) * s * 0.6, s * 1.05); x.moveTo(0, s * 0.5); x.lineTo(-Math.sin(a) * s * 0.6, s * 1.05);
  x.moveTo(0, s * 0.05); x.lineTo(-Math.sin(a) * s * 0.55, s * 0.45); x.moveTo(0, s * 0.05); x.lineTo(Math.sin(a) * s * 0.55, s * 0.45); x.stroke();
  x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(0, -s * 0.5, s * 0.32, 0, 7); x.fill();
  x.restore();
}
export function hurdle(x, X, gy, hh, down) {
  x.strokeStyle = '#eee'; x.lineWidth = 4; x.beginPath();
  if (down) { x.moveTo(X - 10, gy); x.lineTo(X + 16, gy - 6); }
  else { x.moveTo(X - 8, gy); x.lineTo(X - 8, gy - hh); x.moveTo(X + 8, gy); x.lineTo(X + 8, gy - hh); }
  x.stroke();
  x.fillStyle = down ? '#888' : '#fff'; if (!down) { x.fillRect(X - 12, gy - hh - 6, 24, 8); x.fillStyle = '#e8443a'; x.fillRect(X - 12, gy - hh - 6, 8, 8); x.fillRect(X + 4, gy - hh - 6, 8, 8); }
}
export const blockColor = i => ['#ff8a3d', '#ffd84a', '#5be37d', '#2fb4ff', '#b48cff', '#ff6b9a'][i % 6];
