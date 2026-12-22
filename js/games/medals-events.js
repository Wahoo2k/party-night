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
  jump: { name: 'Long Jump', icon: '🏃', ms: 24000, how: 'Tap RUN on the beat, as the rings meet, to build speed. Then JUMP just before the white board. Three tries, best counts.', phone: 'Tap RUN on the beat, then JUMP before the board.' },
  stack: { name: 'Tower Stack', icon: '🧱', ms: 25000, how: 'Tap to drop each block on your tower. Whatever hangs over gets chopped off.', phone: 'Tap DROP when the block is lined up.' },
  hurdles: { name: 'Hurdles', icon: '🏁', ms: 25000, how: 'Everyone runs the same 100 metres. Jump in the green zone right before each hurdle for a PERFECT: it fills your TURBO. Hold TURBO to sprint. Clip a hurdle and you stumble.', phone: 'Jump in the green for PERFECT. PERFECT fills TURBO.' },
};
export const HURDLES = [14, 26, 38, 50, 62, 74, 86];
export const BOARD = 30;     // long jump: the take-off board, metres from the start
const RUN_MAX = 11;          // long jump top speed, m/s
const HURDLE_V = 8.5;        // hurdles running speed, m/s
const TURBO_V = 11.5;        // with TURBO held, while the turbo bar lasts (Tom, 21 Dec: "a speed/turbo button")
const TURBO_DRAIN = 0.4;     // bar per second: 2.5 s of turbo from full
// Turbo is earned (22 Dec, Tom said yes): take off late and close to a hurdle (PERFECT metres before it) and you land
// with a burst and +PERFECT_FILL of turbo; take off early and you clear it but lose a little speed. The zone is fixed in
// metres, so the faster you run the shorter it lasts.
export const PERFECT = [0.5, 1.7], PERFECT_FILL = 0.4;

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
// Every summary also carries a small trace (times in tenths of a second) so the TV can replay everyone together.
export function botNext(ev, d, rnd = Math.random) {
  d = JSON.parse(JSON.stringify(d || {})); d.t = (d.t || 0) + 1;
  const now10 = (d.t - 1) * 10 + Math.floor(rnd() * 10);
  if (ev === 'hoops') { d.ht = d.ht || []; const r = rnd(); d.h = (d.h || '') + (r < 0.5 ? 'o' : r < 0.62 ? 's' : r < 0.72 ? 'l' : r < 0.86 ? 'L' : 'R'); d.ht.push(now10); }
  if (ev === 'darts') { d.p = d.p || []; d.pt = d.pt || []; if (d.p.length < 6 && rnd() < 0.45) { const a = rnd() * 6.28, r = Math.abs(rnd() + rnd() - 1) * 0.75; d.p.push([+(Math.cos(a) * r).toFixed(2), +(Math.sin(a) * r).toFixed(2)]); d.pt.push(now10); } }
  if (ev === 'jump') {
    d.a = d.a || 0; d.l = d.l || []; d.b = d.b || 0; d.ja = d.ja || []; d.js = d.js || 0;
    if (d.a >= 3) d.s = 'end';
    else if (d.s === 'air') { d.a++; const foul = rnd() < 0.15, len = foul ? -1 : +(5.2 + rnd() * 2.8).toFixed(2); d.c = len; d.l.push(len); if (len > 0) d.b = Math.max(d.b, len); d.ja.push([...(d.tk || [d.js, now10, BOARD - 1]), len]); d.s = 'land'; }
    else if (d.s === 'land') { d.s = 'run'; d.x = 0; d.v = 3; d.js = d.t * 10; }
    else { d.s = 'run'; d.v = Math.min(10.5, (d.v || 3) + 3 + rnd()); d.x = +Math.min(BOARD - 0.5, (d.x || 0) + d.v).toFixed(1); if (d.x >= BOARD - 3) { d.s = 'air'; d.tk = [d.js, d.t * 10, d.x]; } }
  }
  if (ev === 'stack') { d.b = d.b || [[0, 0.6]]; d.bt = d.bt || []; const top = d.b[d.b.length - 1], p = place(top, top[0] + (rnd() - 0.5) * 0.16); if (p) { d.b.push([+p[0].toFixed(3), +p[1].toFixed(3)]); d.bt.push(now10); } }
  if (ev === 'hurdles') { d.xs = d.xs || [0]; d.xi = 10; if (!d.f) { const x0 = d.x || 0, step = 5.5 + rnd() * 2.5; d.x = Math.min(100, +(x0 + step).toFixed(1)); d.v = +step.toFixed(1); d.xs.push(d.x); if (d.x >= 100) d.f = Math.round((d.t - 1 + (100 - x0) / step) * 1000); } }
  return d;
}
// The last moment anything happens in a trace (seconds): the TV's replay stops a little after it.
export function lastAt(ev, d) {
  d = d || {}; const mx = a => (Array.isArray(a) && a.length ? Math.max(...a.map(Number).filter(Number.isFinite)) / 10 : 0);
  if (ev === 'hoops') return mx(d.ht) + 1;
  if (ev === 'darts') return mx(d.pt) + 0.6;
  if (ev === 'stack') return mx(d.bt) + 0.5;
  if (ev === 'jump') return Array.isArray(d.ja) && d.ja.length ? Math.max(...d.ja.map(j => +j[1] || 0)) / 10 + 2.2 : 0;
  if (ev === 'hurdles') return d.f ? d.f / 1000 + 1 : Array.isArray(d.xs) && d.xs.length > 1 ? ((d.xs.length - 1) * (d.xi || 5)) / 10 + 1 : 0;
  return 0;
}
export const count = (a, t10) => (Array.isArray(a) ? a.filter(x => x <= t10).length : 0);

// ---------- the phone: each event runs here ----------
// make(ev, seed) -> { d, done, step(dt), onDown/onMove/onUp(x, y), press(which), draw(ctx, w, h), msg }. S.face, when
// the phone shell sets it, is the player's own character (a canvas) for the runner's head.
export const FLY = 0.6;      // free throw: seconds the ball is in the air
const tn = S => Math.round(S.el * 10);
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
export function makeSim(ev, seed = 1) {
  const S = { ev, d: {}, done: false, msg: '', flash: 0, el: 0, face: null };
  if (ev === 'hoops') {
    Object.assign(S, { ball: null, down: null, cur: null, said: 0 });
    S.d.h = ''; S.d.ht = [];
    // The hoop stands still for 10 s, then sways gently, then a bit more for the last 5 s.
    S.hoopX = t => 0.5 + (t > 10 ? Math.sin((t - 10) * 1.1) * (t > 15 ? 0.2 : 0.12) : 0);
    const busy = () => S.ball && !S.ball.scored;   // the next shot can go as soon as this one has landed
    S.onDown = (x, y) => { if (!busy() && !S.done) { S.down = { x, y }; S.cur = { x, y }; } };
    S.onMove = (x, y) => { if (S.down) S.cur = { x, y }; };
    S.onUp = (x, y) => {
      const a = S.down; S.down = null; S.cur = null; if (!a || busy() || S.done) return;
      const dy = a.y - y, dx = x - a.x; if (dy < 0.06) return;
      // Sideways from the swipe's angle, power from its length. The hoop is judged where it will be when the ball arrives.
      const aim = 0.5 + (dx / dy) * 0.6, hx = S.hoopX(S.el + FLY), off = aim - hx;
      const code = dy < 0.2 ? 's' : dy > 0.78 ? 'l' : Math.abs(off) > 0.11 ? (off < 0 ? 'L' : 'R') : 'o';
      S.ball = { t0: S.el, ts: tn(S), aim, off, code, hx };
    };
    S.step = () => {
      if (S.el > 10 && !S.said) { S.said = 1; S.msg = 'The hoop is moving!'; S.flash = S.el; }
      const b = S.ball; if (!b) return;
      if (S.el - b.t0 >= FLY && !b.scored) {
        b.scored = 1; S.d.h += b.code; S.d.ht.push(b.ts);
        S.msg = { o: Math.abs(b.off) > 0.06 ? 'In off the rim!' : 'Swish!', s: 'Too short!', l: 'Too long!', L: 'Missed left!', R: 'Missed right!' }[b.code];
        S.flash = S.el; S.sendNow = 1; buzz(b.code === 'o' ? [30, 40, 30] : 20);
      }
      if (S.el - b.t0 > FLY + 0.75) S.ball = null;
    };
    S.draw = (x, w, h) => {
      x.drawImage(bgCache('ph-hoops', w, h, courtPhone), 0, 0);
      const hy = h * 0.25, hxNow = S.hoopX(S.el) * w, rw = w * 0.11;
      backboard(x, hxNow, hy, w, h);
      rimBack(x, hxNow, hy, rw);
      let bx = 0.5 * w, by = h * 0.85, br = w * 0.075, behind = false;
      const b = S.ball;
      if (b) {
        const q = Math.min(1, (S.el - b.t0) / FLY), k = Math.max(0, S.el - b.t0 - FLY);
        const hx = b.hx * w, ex = b.code === 'o' ? hx + b.off * w * 0.3 : b.code === 'L' || b.code === 'R' ? b.aim * w : hx + b.off * w * 0.6;
        const ey = b.code === 's' ? hy + h * 0.03 : b.code === 'l' ? hy - h * 0.13 : hy - h * 0.02;
        bx = 0.5 * w + (ex - 0.5 * w) * q; by = h * 0.85 + (ey - h * 0.85) * q - Math.sin(q * Math.PI) * h * (b.code === 's' ? 0.2 : 0.33); br *= 1 - q * 0.45;
        if (k > 0) {
          if (b.code === 'o') { bx = hx + (ex - hx) * Math.max(0, 1 - k * 5); by = ey + k * k * h * 1.2 + k * h * 0.25; behind = k < 0.35; }
          else if (b.code === 's') { by = ey + k * k * h * 1.6 - k * h * 0.4; br *= 1 + k * 0.3; }
          else if (b.code === 'l') { by = ey + k * k * h * 1.6 - k * h * 0.15; bx += (b.off >= 0 ? 1 : -1) * k * w * 0.15; }
          else { const sd = b.code === 'L' ? -1 : 1, nearRim = Math.abs(b.off) < 0.2; bx += sd * k * w * (nearRim ? 0.45 : 0.2); by += k * k * h * 1.6 - (nearRim ? k * h * 0.35 : 0); }
        }
      }
      if (behind) ball(x, bx, by, br);
      rimFront(x, hxNow, hy, rw, b && b.code === 'o' && S.el - b.t0 > FLY && S.el - b.t0 < FLY + 0.35);
      if (!behind) ball(x, bx, by, br);
      if (b && b.scored) ball(x, 0.5 * w, h * 0.85, w * 0.075);   // the next ball is ready in your hands
      // While the finger is down: the aim line and a power meter with its good zone.
      if (!busy() && S.down && S.cur) {
        const dy = S.down.y - S.cur.y, dx = S.cur.x - S.down.x, good = dy >= 0.2 && dy <= 0.78;
        const mx = 14, top = h * 0.3, bot = h * 0.9, fill = Math.max(0, Math.min(1, dy / 0.95));
        x.fillStyle = '#0008'; x.fillRect(mx - 6, top, 14, bot - top);
        x.fillStyle = '#5be37d44'; x.fillRect(mx - 6, bot - (0.78 / 0.95) * (bot - top), 14, ((0.78 - 0.2) / 0.95) * (bot - top));
        x.fillStyle = good ? '#5be37d' : dy > 0.78 ? '#ff6b6b' : '#ffd84a'; x.fillRect(mx - 3, bot - fill * (bot - top), 8, fill * (bot - top));
        if (dy > 0.02) { const ang = Math.atan2(dx * w, dy * h); x.save(); x.translate(0.5 * w, h * 0.85); x.rotate(ang); x.setLineDash([8, 8]); x.strokeStyle = good ? '#5be37dcc' : '#ffffff88'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -br); x.lineTo(0, -br - Math.min(1, dy / 0.78) * h * 0.4); x.stroke(); x.setLineDash([]); x.restore(); }
      }
      hud(x, `Baskets: ${[...S.d.h].filter(c => c === 'o').length}`);
    };
  }
  if (ev === 'darts') {
    S.d.p = []; S.d.pt = [];
    S.sight = t => { const k = 0.62 + Math.min(0.2, t * 0.01); return [Math.sin(t * 1.9 + seed) * k, Math.sin(t * 2.6 + seed * 2) * k * 0.9]; };
    S.press = () => { if (S.done || S.d.p.length >= 6 || S.el - (S.lastThrow || -9) < 0.45) return; S.lastThrow = S.el; const [sx, sy] = S.sight(S.el); S.d.p.push([+sx.toFixed(2), +sy.toFixed(2)]); S.d.pt.push(tn(S)); const pts = ring(sx, sy); S.msg = pts === 10 ? 'Bullseye! 10' : pts ? `${pts}` : 'Missed the board'; S.flash = S.el; S.sendNow = 1; buzz(pts >= 8 ? [30, 40, 30] : 25); if (S.d.p.length >= 6) S.finishAt = S.el + 0.8; };
    S.step = () => { if (S.finishAt && S.el >= S.finishAt) S.done = true; };
    S.draw = (x, w, h) => {
      const cx = w / 2, cy = h * 0.52, R = Math.min(w, h) * 0.4;
      x.drawImage(bgCache('ph-darts', w, h, (c, W, H) => dartWall(c, W, H, W / 2, H * 0.52, Math.min(W, H) * 0.4)), 0, 0);
      S.d.p.forEach(([px, py], i) => dart(x, cx + px * R, cy + py * R, Math.min(w, h) * 0.05, i === S.d.p.length - 1 && S.el - S.lastThrow < 0.15 ? 1.6 : 1));
      if (!S.done && S.d.p.length < 6) { const [sx, sy] = S.sight(S.el), X = cx + sx * R, Y = cy + sy * R, r = Math.min(w, h) * 0.06; x.lineWidth = 7; x.strokeStyle = '#10142a'; sight(x, X, Y, r); x.lineWidth = 3.5; x.strokeStyle = '#00e1ff'; sight(x, X, Y, r); }
      hud(x, `Darts left: ${6 - S.d.p.length}`);
    };
  }
  if (ev === 'jump') {
    // The run-up is built in rhythm (22 Dec, Tom said yes): a RUN tap on the beat adds a lot of speed, off the beat a
    // little, and mashing nothing. The beat quickens as you speed up.
    Object.assign(S, { x: 0, v: 0, st: 'run', air: 0, wait: 0, js: 0, ph: 0, tap: -9, hitAt: -9, good: 0 });
    S.d = { a: 0, b: 0, l: [], ja: [] };
    const period = () => 0.5 - 0.02 * S.v;
    const next = () => { S.x = 0; S.v = 0; S.ph = 0; S.js = tn(S); S.st = S.d.a >= 3 ? 'end' : 'run'; if (S.st === 'end') S.finishAt = S.el + 1; };
    S.press = which => {
      if (S.done || S.st !== 'run') return;
      if (which === 'run') {
        const gap = S.el - S.tap; S.tap = S.el;
        const f = S.ph % 1, off = Math.min(f, 1 - f) * period();
        if (gap < 0.16) { S.tapRes = 'fast'; S.tapAt = S.el; return; }
        if (off <= 0.1) { S.v = Math.min(RUN_MAX, S.v + 1.7); S.tapRes = 'beat'; S.hitAt = S.el; S.good++; buzz(15); } else { S.v = Math.min(RUN_MAX, S.v + 0.3); S.tapRes = 'off'; }
        S.tapAt = S.el; return;
      }
      if (which === 'jump' && S.x > 2) {
        if (S.x > BOARD) return foul();
        S.st = 'air'; S.air = S.el; S.len = Math.max(0, +(S.v * 0.78 - (BOARD - S.x)).toFixed(2)); S.d.ja.push([S.js, tn(S), +S.x.toFixed(1), S.len]); S.sendNow = 1;
      }
    };
    const foul = () => { S.st = 'land'; S.d.a++; S.d.c = -1; S.d.l.push(-1); S.d.ja.push([S.js, tn(S), BOARD, -1]); S.msg = 'Foul! Over the board'; S.flash = S.el; S.wait = S.el + 1.6; S.sendNow = 1; buzz(200); };
    S.step = dt => {
      if (S.finishAt && S.el >= S.finishAt) S.done = true;
      if (S.st === 'run') { S.ph += dt / period(); S.v = Math.max(0, S.v - 1.5 * dt); S.x += S.v * dt; if (S.x > BOARD + 0.4) foul(); }
      if (S.st === 'air' && S.el - S.air > 0.9) { S.st = 'land'; S.d.a++; S.d.c = S.len; S.d.l.push(S.len); S.d.b = Math.max(S.d.b, S.len); S.msg = `${S.len.toFixed(2)} m`; S.flash = S.el; S.wait = S.el + 1.6; S.sendNow = 1; buzz(40); }
      if (S.st === 'land' && S.el > S.wait) next();
      S.d.x = +S.x.toFixed(1); S.d.v = +S.v.toFixed(1); S.d.s = S.st;
    };
    S.draw = (x, w, h) => {
      // The camera follows the runner; the board and the pit come into view.
      const view = 16, left = Math.max(0, Math.min(S.x - 5, BOARD + 10 - view)), m = w / view, gy = h * 0.72;
      x.drawImage(bgCache('ph-sky72', w, h, (c, W, H) => stadiumSky(c, W, H, H * 0.72)), 0, 0);
      x.fillStyle = '#2f9e55'; x.fillRect(0, gy, w, h - gy); x.fillStyle = '#c4572f'; x.fillRect(0, gy, (BOARD - left) * m, h * 0.1);
      x.fillStyle = '#f0d08a'; x.fillRect((BOARD - left + 1) * m, gy, 10 * m, h * 0.1); x.fillStyle = '#fff'; x.fillRect((BOARD - left) * m - 3, gy, 6, h * 0.1);
      x.fillStyle = '#ffffffcc'; x.font = '800 12px system-ui'; x.textAlign = 'center'; for (let k = 4; k <= 9; k++) x.fillText(`${k}m`, (BOARD - left + k) * m, gy + h * 0.17);
      S.d.l.forEach(len => { if (len > 0) { x.fillStyle = '#ffd84a'; x.fillRect((BOARD - left + len) * m - 2, gy, 4, h * 0.1); } });
      let rx = (S.x - left) * m, ry = gy - h * 0.14;
      if (S.st === 'air') { const q = Math.min(1, (S.el - S.air) / 0.9); rx = (S.x - left + q * (BOARD + S.len - S.x)) * m; ry -= Math.sin(q * Math.PI) * h * 0.28; }
      if (S.st === 'land' && S.d.c >= 0) rx = (BOARD - left + S.d.c) * m;
      runner(x, rx, ry, h * 0.13, S.el * (4 + S.v), false, S.face, S.st === 'air' ? 'air' : S.st === 'run' && S.v > 0.3 ? null : 'stand', S.color);
      // Speed bar, and the beat: a ring closes onto the target ring on every beat. Tap RUN as they meet.
      { const W = w * 0.5; x.fillStyle = '#0009'; x.fillRect(10, 34, W, 16); x.fillStyle = S.el - S.hitAt < 0.25 ? '#ffffff' : S.v > 9 ? '#5be37d' : '#ffd84a'; x.fillRect(12, 36, ((W - 4) * S.v) / RUN_MAX, 12); x.font = '900 11px system-ui'; x.textAlign = 'left'; x.lineWidth = 3; x.strokeStyle = '#10142a'; x.fillStyle = '#fff'; x.strokeText('SPEED', 16, 46); x.fillText('SPEED', 16, 46); }
      if (S.st === 'run' && !S.done) {
        const cx = w / 2, cy = h * 0.3, r = Math.min(w, h) * 0.09, f = S.ph % 1, hit = S.el - S.hitAt < 0.22;
        x.lineWidth = 6; x.strokeStyle = hit ? '#5be37d' : '#ffffffdd'; x.fillStyle = hit ? '#5be37d88' : '#10142a66'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke();
        x.lineWidth = 4; x.strokeStyle = '#ffd84a'; x.beginPath(); x.arc(cx, cy, r * (1 + 1.6 * (1 - f)), 0, 7); x.stroke();
        x.font = '900 15px system-ui'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = '#10142a'; x.fillStyle = '#fff';
        const res = S.el - (S.tapAt || -9) < 0.5 ? S.tapRes : '', lb = res === 'beat' ? 'ON THE BEAT!' : res === 'fast' ? 'Too fast! Follow the ring' : res === 'off' ? 'Off the beat' : 'Tap RUN as the rings meet';
        x.fillStyle = res === 'beat' ? '#5be37d' : res === 'fast' ? '#ff6b6b' : res === 'off' ? '#ffb347' : '#fff'; x.strokeText(lb, cx, cy + r * 2.9 + 8); x.fillText(lb, cx, cy + r * 2.9 + 8);
        x.fillStyle = '#10142a'; x.font = '900 18px system-ui'; x.fillText('🏃', cx, cy + 7);
      }
      hud(x, `Try ${Math.min(3, S.d.a + (S.st === 'run' || S.st === 'air' ? 1 : 0))} of 3`, `best ${S.d.b ? S.d.b.toFixed(2) + ' m' : '–'}`);
    };
  }
  if (ev === 'stack') {
    Object.assign(S, { cur: 0, dir: 1, sp: 0.55 });
    S.d.b = [[0, 0.6]]; S.d.bt = [];
    S.press = () => {
      if (S.done || S.el - (S.last || -9) < 0.18) return; S.last = S.el;
      const top = S.d.b[S.d.b.length - 1], p = place(top, S.cur);
      if (!p) { S.msg = 'Missed!'; S.flash = S.el; S.drop = { off: S.cur, w: top[1], t: S.el }; buzz(120); }
      else { if (p[1] < top[1] - 0.001) S.drop = { off: S.cur > top[0] ? p[0] + p[1] / 2 + (top[1] - p[1]) / 2 : p[0] - p[1] / 2 - (top[1] - p[1]) / 2, w: top[1] - p[1], t: S.el }; S.d.b.push([+p[0].toFixed(3), +p[1].toFixed(3)]); S.d.bt.push(tn(S)); S.msg = p[2] ? 'Perfect!' : ''; S.flash = S.el; buzz(p[2] ? [25, 30, 25] : 18); }
      S.sp = Math.min(1.4, 0.55 + S.d.b.length * 0.03); S.cur = -0.8 * S.dir; S.sendNow = 1;
    };
    S.step = dt => { S.cur += S.dir * S.sp * dt; if (Math.abs(S.cur) > 0.8) { S.cur = Math.sign(S.cur) * 0.8; S.dir *= -1; } };
    S.draw = (x, w, h) => {
      x.drawImage(bgCache('ph-sky92', w, h, (c, W, H) => stadiumSky(c, W, H, H * 0.75)), 0, 0);
      const bh = h * 0.075, n = S.d.b.length, base = h * 0.92, shift = Math.max(0, n - 7) * bh, cx = w / 2, U = w * 0.55;
      if (!shift) { x.fillStyle = '#3a4560'; x.fillRect(cx - U * 0.4, base, U * 0.8, h - base); }
      for (let i = 0; i < n; i++) { const [o, bw] = S.d.b[i], y = base - (i + 1) * bh + shift; if (y < -bh || y > h) continue; block(x, cx + (o - bw / 2) * U, y, bw * U, bh - 2, blockColor(i)); }
      const top = S.d.b[n - 1], y = base - (n + 1) * bh + shift; x.globalAlpha = S.done ? 0.3 : 1; block(x, cx + (S.cur - top[1] / 2) * U, y, top[1] * U, bh - 2, blockColor(n)); x.globalAlpha = 1;
      if (S.drop && S.el - S.drop.t < 0.8) { const q = S.el - S.drop.t; x.globalAlpha = 1 - q; block(x, cx + (S.drop.off - S.drop.w / 2) * U, y + bh + q * q * h * 2, S.drop.w * U, bh - 2, '#ffffff'); x.globalAlpha = 1; }
      hud(x, `Height: ${n - 1}`);
    };
  }
  if (ev === 'hurdles') {
    Object.assign(S, { x: 0, air: -9, slow: 0, hit: new Set(), done2: new Set(), turbo: 0, bar: 0, v: 0, streak: 0, burst: -9, gain: -9, jd: null, jh: null });
    S.d.xs = [0]; S.d.xi = 2; S.d.jt = []; S.d.hit = []; S.d.pf = [];   // position every 0.2 s, so the TV's race moves like the phone's; pf: perfect jumps
    const nextH = () => HURDLES.find(hx => hx > S.x - 0.4 && !S.done2.has(hx) && !S.hit.has(hx));
    S.press = w => { if (w === 'turbo') { S.turbo = 1; return; } if (S.done || S.d.f || S.el - S.air < 0.55) return; S.air = S.el; S.d.jt.push(tn(S)); const hx = nextH(); S.jh = hx ?? null; S.jd = hx != null ? hx - S.x : null; };
    S.btnState = () => ({ turbo: S.d.f || S.done ? 'off' : S.turbo && S.bar > 0 ? 'on' : S.bar > 0.08 ? 'ready' : 'off' });
    S.release = w => { if (w === 'turbo') S.turbo = 0; };
    S.step = dt => {
      if (S.finishAt && S.el >= S.finishAt) S.done = true;
      if (S.d.f) return;
      const up = S.el - S.air < 0.5, boost = S.turbo && S.bar > 0 && S.el >= S.slow;
      if (boost) S.bar = Math.max(0, S.bar - TURBO_DRAIN * dt);   // no refill with time: only PERFECT jumps fill it
      const want = (S.el < S.slow ? 3 : boost ? TURBO_V : HURDLE_V) + (S.el - S.burst < 0.6 ? 1.5 : 0);
      S.v += (want - S.v) * Math.min(1, dt * (want > S.v ? 3 : 8));   // speeds up and slows down over a moment, never at once
      const v = S.v;
      S.x = Math.min(100, S.x + v * dt);
      while (S.d.xs.length * 0.2 <= S.el) S.d.xs.push(+S.x.toFixed(1));
      HURDLES.forEach(hx => { if (!S.hit.has(hx) && !S.done2.has(hx) && S.x > hx - 0.4 && S.x < hx + 0.4 && !up) { S.hit.add(hx); S.d.hit.push(tn(S)); S.streak = 0; S.slow = S.el + (v > 10 ? 1.1 : 0.8); S.msg = v > 10 ? 'CLIPPED at full speed!' : 'CLIPPED!'; S.msgCol = '#ff6b6b'; S.flash = S.el; S.sendNow = 1; buzz(160); } });
      // Cleared: how good was the take-off?
      HURDLES.forEach(hx => { if (S.hit.has(hx) || S.done2.has(hx) || S.x < hx + 0.4) return; S.done2.add(hx);
        if (S.jh === hx && S.jd >= PERFECT[0] && S.jd <= PERFECT[1]) { S.streak++; S.bar = Math.min(1, S.bar + PERFECT_FILL); S.burst = S.el; S.gain = S.el; S.d.pf.push(tn(S)); S.msg = S.streak > 1 ? `PERFECT! ×${S.streak}` : 'PERFECT!'; S.msgCol = '#5be37d'; buzz([20, 30, 20]); }
        else { S.streak = 0; S.v *= 0.86; S.msg = 'EARLY'; S.msgCol = '#ffb347'; buzz(30); }
        S.flash = S.el; S.sendNow = 1; });
      if (S.x >= 100) { S.d.f = Math.round(S.el * 1000); S.msg = `${S.el.toFixed(2)} s`; S.flash = S.el; S.sendNow = 1; S.finishAt = S.el + 1.2; }
      S.d.x = +S.x.toFixed(1); S.d.v = +v.toFixed(1); S.d.j = up ? 1 : 0;
    };
    S.draw = (x, w, h) => {
      const view = 14, left = S.x - 3, m = w / view, gy = h * 0.66;
      x.drawImage(bgCache('ph-sky66', w, h, (c, W, H) => stadiumSky(c, W, H, H * 0.66)), 0, 0);
      x.fillStyle = '#b84a2c'; x.fillRect(0, gy, w, h * 0.16); x.fillStyle = '#2f9e55'; x.fillRect(0, gy + h * 0.16, w, h);
      x.strokeStyle = '#ffffff66'; x.lineWidth = 2; for (let k = Math.ceil(left); k < left + view; k++) if (k % 5 === 0) { x.beginPath(); x.moveTo((k - left) * m, gy); x.lineTo((k - left) * m, gy + h * 0.16); x.stroke(); }
      // The take-off zone before every hurdle: green = PERFECT (late and close), amber = early but clears.
      HURDLES.forEach(hx => { if (S.done2.has(hx) || S.hit.has(hx)) return; const a = (hx - PERFECT[1] - left) * m, b = (hx - PERFECT[0] - left) * m, e = (hx - Math.max(PERFECT[1] + 0.2, S.v * 0.5 - 0.4) - left) * m; if (b < -10 || e > w + 10) return;
        x.fillStyle = '#ffb34755'; x.fillRect(e, gy, a - e, h * 0.16);
        x.fillStyle = '#5be37dcc'; x.fillRect(a, gy, b - a, h * 0.16); x.fillStyle = '#ffffffcc'; x.fillRect(a, gy, 3, h * 0.16); x.fillRect(b - 3, gy, 3, h * 0.16);
        x.font = `900 ${Math.round(Math.min(16, (b - a) * 0.3))}px system-ui`; x.textAlign = 'center'; x.fillStyle = '#10142a'; x.fillText('JUMP', (a + b) / 2, gy + h * 0.1); });
      HURDLES.forEach(hx => { const X = (hx - left) * m; if (X < -20 || X > w + 20) return; hurdle(x, X, gy + 4, h * 0.13, S.hit.has(hx)); });
      if (100 - left < view) { const X = (100 - left) * m; x.fillStyle = '#fff'; for (let i = 0; i < 8; i++) x.fillRect(X, gy + i * h * 0.02, 6, h * 0.01); }
      const up = S.el - S.air < 0.5, hop = up ? Math.sin(((S.el - S.air) / 0.5) * Math.PI) * h * 0.2 : 0;
      if (S.v > 9.5 && !S.d.f) { x.strokeStyle = '#ffffff99'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { const yy = gy - h * (0.06 + i * 0.07), ln = m * (1 + ((S.el * 7 + i * 0.37) % 1)); x.beginPath(); x.moveTo(3 * m - h * 0.12, yy); x.lineTo(3 * m - h * 0.12 - ln, yy); x.stroke(); } }
      runner(x, 3 * m, gy - h * 0.13 - hop, h * 0.13, S.x * 1.6, S.el < S.slow, S.face, up ? 'air' : S.d.f ? 'stand' : null, S.color);
      hud(x, `${Math.floor(S.x)} m`, S.streak > 1 ? `🔥 ${S.streak} in a row` : '');
      // The turbo bar: empty until a PERFECT jump fills it; flashes white as it fills.
      { const W = w * 0.42, bx = w - W - 10, by = 36, g = S.el - S.gain < 0.5; x.fillStyle = '#10142acc'; x.fillRect(bx - 3, by - 3, W + 6, 20); x.fillStyle = g ? '#ffffff' : S.turbo && S.bar > 0 ? '#ffd84a' : '#5be37d'; x.fillRect(bx, by, W * S.bar, 14);
        x.font = '900 13px system-ui'; x.textAlign = 'right'; x.lineWidth = 4; x.strokeStyle = '#10142a'; x.fillStyle = S.bar > 0.08 ? '#ffd84a' : '#cfd6e6'; x.strokeText('⚡ TURBO', bx - 8, by + 12); x.fillText('⚡ TURBO', bx - 8, by + 12);
        if (S.bar <= 0.08) { x.textAlign = 'center'; x.font = '800 11px system-ui'; x.fillStyle = '#9aa3bb'; x.fillText('EMPTY · jump in the green', bx + W / 2, by + 11); } }
    };
  }
  return S;
}

// ---------- shared drawing bits ----------
// Art: Blender stills in art/medals/ (tools/clips/medals.py). Until a picture has loaded, the code-drawn version shows.
const ART = {};
export function art(name) {
  if (typeof Image === 'undefined') return null;
  let a = ART[name];
  if (!a) { a = ART[name] = { im: new Image(), ok: false }; a.im.onload = () => { a.ok = true; BG.clear(); }; a.im.src = new URL(`../../art/medals/${name}.webp`, import.meta.url).href; }
  return a.ok ? a.im : null;
}
// Draw a picture to cover w x h (cropped, centred at fx, fy).
export function cover(x, im, w, h, fx = 0.5, fy = 0.5) {
  const k = Math.max(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k;
  x.drawImage(im, (w - dw) * fx, (h - dh) * fy, dw, dh);
}
// Static backgrounds, drawn once per size into their own canvas.
const BG = new Map();
export function bgCache(key, w, h, fn) {
  const k = key + w + 'x' + h; let c = BG.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); fn(c.getContext('2d'), w, h);
  if (BG.size > 24) BG.clear(); BG.set(k, c); return c;
}
// The art sits back a little so the players' moving pieces stand out in front of it.
export const dim = (x, w, h, a = 0.38) => { x.fillStyle = `rgba(8,16,40,${a})`; x.fillRect(0, 0, w, h); };
// The stadium picture placed so its front row sits on the field line gy (the stands end 72% down the picture).
export function stadiumAt(x, w, h, gy) {
  const im = art('stadium'); if (!im) return false;
  x.fillStyle = '#26467e'; x.fillRect(0, 0, w, h);
  const H = Math.max((w * im.height) / im.width, gy / 0.72), W = (H * im.width) / im.height;
  x.drawImage(im, (w - W) / 2, gy - H * 0.72, W, H); dim(x, w, gy); return true;
}
export function stadiumSky(x, w, h, gy = h * 0.7) {
  if (stadiumAt(x, w, h, gy)) return;
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1638'); g.addColorStop(0.6, '#24427a'); g.addColorStop(1, '#3a5a8c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  crowd(x, 0, h * 0.42, w, h * 0.22, 7);
}
// Rows of little heads in the stands (fixed pattern, so it never flickers).
export function crowd(x, X, Y, W, H, rows) {
  x.fillStyle = '#16244a'; x.fillRect(X, Y, W, H);
  const cs = ['#ff8a3d', '#ffd84a', '#5be37d', '#2fb4ff', '#b48cff', '#ff6b9a', '#f4f1e8'], r = H / rows / 2.6; let k = 7;
  for (let j = 0; j < rows; j++) for (let i = 0; i < W / (r * 2.6); i++) { k = (k * 1103515245 + 12345) & 0x7fffffff; x.fillStyle = cs[k % cs.length]; x.globalAlpha = 0.55 + (j / rows) * 0.4; x.beginPath(); x.arc(X + i * r * 2.6 + (j % 2) * r * 1.3, Y + H - (j + 0.6) * (H / rows), r, 0, 7); x.fill(); }
  x.globalAlpha = 1;
}
function courtPhone(x, w, h) {
  const im = art('court');
  if (im) { x.fillStyle = '#0b1430'; x.fillRect(0, 0, w, h); const H = Math.max((w * im.height) / im.width, (h * 0.8) / 0.62), W = (H * im.width) / im.height; x.drawImage(im, (w - W) / 2, h * 0.8 - H * 0.62, W, H); dim(x, w, h * 0.8); }
  else { const g = x.createLinearGradient(0, 0, 0, h * 0.8); g.addColorStop(0, '#0e1c3d'); g.addColorStop(1, '#2a4a80'); x.fillStyle = g; x.fillRect(0, 0, w, h * 0.8); crowd(x, 0, h * 0.5, w, h * 0.22, 6); }
  const f = x.createLinearGradient(0, h * 0.78, 0, h); f.addColorStop(0, '#c98244'); f.addColorStop(1, '#e09b55'); x.fillStyle = f; x.fillRect(0, h * 0.78, w, h * 0.22);
  x.fillStyle = '#b7733566'; for (let i = 0; i < 9; i++) x.fillRect((i * w) / 9, h * 0.78, 2, h * 0.22);
  x.strokeStyle = '#ffffffaa'; x.lineWidth = 3; x.beginPath(); x.ellipse(w / 2, h * 0.78, w * 0.28, h * 0.06, 0, 0, Math.PI); x.stroke();
}
export function backboard(x, hx, hy, w, h, sc = 1) {
  const bw = w * 0.36 * sc, bh = h * 0.17 * sc, top = hy - bh * 0.92;
  x.fillStyle = '#0006'; x.fillRect(hx - bw / 2 + 5, top + 6, bw, bh);
  x.fillStyle = '#f4f7fb'; x.fillRect(hx - bw / 2, top, bw, bh); x.strokeStyle = '#2b3a5c'; x.lineWidth = Math.max(3, bw * 0.03); x.strokeRect(hx - bw / 2, top, bw, bh);
  x.strokeStyle = '#e04a2a'; x.lineWidth = Math.max(3, bw * 0.025); x.strokeRect(hx - bw * 0.17, top + bh * 0.35, bw * 0.34, bh * 0.5);
  x.fillStyle = '#8a93a8'; x.fillRect(hx - bw * 0.03, top + bh, bw * 0.06, hy - top - bh + 2);
}
export function rimBack(x, hx, hy, r) {
  if (typeof document === 'undefined') return rimBackDraw(x, hx, hy, r);
  const q = Math.round(r), c = sprite('rb' + q, q * 2.4, q * 0.7, y => rimBackDraw(y, q * 1.2, q * 0.35, q)); x.drawImage(c, hx - q * 1.2, hy - q * 0.35);
}
function rimBackDraw(x, hx, hy, r) { x.strokeStyle = '#b8400f'; x.lineWidth = Math.max(4, r * 0.12); x.beginPath(); x.ellipse(hx, hy, r, r * 0.24, 0, Math.PI, Math.PI * 2); x.stroke(); }
export function rimFront(x, hx, hy, r, swish) {
  if (typeof document === 'undefined') return rimFrontDraw(x, hx, hy, r, swish);
  const q = Math.round(r), c = sprite('rf' + q + (swish ? 's' : ''), q * 2.8, q * 1.5, y => rimFrontDraw(y, q * 1.4, q * 0.3, q, swish)); x.drawImage(c, hx - q * 1.4, hy - q * 0.3);
}
function rimFrontDraw(x, hx, hy, r, swish) {
  const d = r * 0.95, b = swish ? r * 0.18 : 0;
  x.strokeStyle = '#ffffffd0'; x.lineWidth = Math.max(1.5, r * 0.035);
  for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(hx + (i * r) / 4, hy + 2); x.quadraticCurveTo(hx + (i * r) / 3.2 + (i ? Math.sign(i) * b : 0), hy + d * 0.5, hx + (i * r) / 6, hy + d); x.stroke(); }
  for (let j = 1; j <= 2; j++) { const yy = hy + (d * j) / 3, rr = r * (1 - j * 0.15) + b * 0.5; x.beginPath(); x.ellipse(hx, yy, rr, rr * 0.2, 0, 0, Math.PI); x.stroke(); }
  x.strokeStyle = '#ff5a1f'; x.lineWidth = Math.max(4, r * 0.12); x.beginPath(); x.ellipse(hx, hy, r, r * 0.24, 0, 0, Math.PI); x.stroke();
}
// The ball, the rim and the net are drawn once per size into small pictures; drawing a picture is far cheaper on a TV box
// than a gradient and a dozen strokes every frame.
const SPR = new Map();
function sprite(key, w, h, fn) { let c = SPR.get(key); if (c) return c; c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); fn(c.getContext('2d')); if (SPR.size > 200) SPR.clear(); SPR.set(key, c); return c; }
export function ball(x, X, Y, r) {
  if (typeof document === 'undefined') return ballDraw(x, X, Y, r);
  const q = Math.max(4, Math.round(r)), c = sprite('ball' + q, q * 2 + 4, q * 2 + 4, y => ballDraw(y, q + 2, q + 2, q)), k = r / q;
  x.drawImage(c, X - (q + 2) * k, Y - (q + 2) * k, c.width * k, c.height * k);
}
function ballDraw(x, X, Y, r) {
  const g = x.createRadialGradient(X - r * 0.35, Y - r * 0.35, r * 0.1, X, Y, r); g.addColorStop(0, '#ffb070'); g.addColorStop(0.6, '#f07a24'); g.addColorStop(1, '#b8500f');
  x.fillStyle = g; x.strokeStyle = '#3a1a06'; x.lineWidth = Math.max(1.5, r * 0.1);
  x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.stroke();
  x.lineWidth = Math.max(1, r * 0.07); x.beginPath(); x.moveTo(X - r, Y); x.lineTo(X + r, Y); x.moveTo(X, Y - r); x.lineTo(X, Y + r); x.stroke();
  x.beginPath(); x.arc(X - r * 1.25, Y, r * 0.95, -0.75, 0.75); x.stroke(); x.beginPath(); x.arc(X + r * 1.25, Y, r * 0.95, Math.PI - 0.75, Math.PI + 0.75); x.stroke();
}
export function target(x, cx, cy, R) {
  const im = art('board');
  if (im) { x.drawImage(im, cx - R * 1.12, cy - R * 1.12, R * 2.24, R * 2.24); return; }
  x.fillStyle = '#0006'; x.beginPath(); x.arc(cx + R * 0.04, cy + R * 0.06, R * 1.08, 0, 7); x.fill();
  x.fillStyle = '#5a3a22'; x.beginPath(); x.arc(cx, cy, R * 1.08, 0, 7); x.fill();
  [[1, '#f4f1e8'], [0.85, '#222'], [0.65, '#2f8cff'], [0.45, '#e8443a'], [0.25, '#ffd84a'], [0.08, '#e8443a']].forEach(([k, c]) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.fill(); });
  x.strokeStyle = '#0005'; x.lineWidth = 1.5; [0.85, 0.65, 0.45, 0.25].forEach(k => { x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.stroke(); });
  x.fillStyle = '#10142a'; x.font = `900 ${Math.round(R * 0.09)}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle';
  [['10', 0.08], ['8', 0.35], ['6', 0.55], ['4', 0.75]].forEach(([t, k]) => { if (k > 0.1) x.fillText(t, cx, cy - R * k); });
  x.textBaseline = 'alphabetic';
}
export function dartWall(x, w, h, cx, cy, R) {
  const im = art('pub'); if (im) cover(x, im, w, h, 0.5, 0.5);
  else { const g = x.createRadialGradient(cx, cy, R * 0.5, cx, cy, Math.max(w, h)); g.addColorStop(0, '#2a3f6e'); g.addColorStop(1, '#0a1630'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  target(x, cx, cy, R);
}
export function dart(x, X, Y, s, k = 1, color = '#ffd84a') {
  s *= k; x.save(); x.translate(X, Y); x.rotate(-0.6);
  x.strokeStyle = '#10142a'; x.lineWidth = s * 0.28; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(s * 1.4, 0); x.stroke();
  x.strokeStyle = '#d8dde8'; x.lineWidth = s * 0.16; x.beginPath(); x.moveTo(0, 0); x.lineTo(s * 1.4, 0); x.stroke();
  x.fillStyle = color; x.strokeStyle = '#10142a'; x.lineWidth = s * 0.08; x.beginPath(); x.moveTo(s * 1.1, 0); x.lineTo(s * 1.8, -s * 0.5); x.lineTo(s * 1.65, 0); x.lineTo(s * 1.8, s * 0.5); x.closePath(); x.fill(); x.stroke();
  x.restore();
  x.fillStyle = '#10142a'; x.beginPath(); x.arc(X, Y, s * 0.18, 0, 7); x.fill();
}
const sight = (x, X, Y, r) => { x.beginPath(); x.arc(X, Y, r, 0, 7); x.moveTo(X - r * 1.6, Y); x.lineTo(X - r * 0.4, Y); x.moveTo(X + r * 0.4, Y); x.lineTo(X + r * 1.6, Y); x.moveTo(X, Y - r * 1.6); x.lineTo(X, Y - r * 0.4); x.moveTo(X, Y + r * 0.4); x.lineTo(X, Y + r * 1.6); x.stroke(); };
// The phone's corner readout: big, outlined, top left (the countdown is top centre).
export function hud(x, a, b) {
  x.font = '900 18px system-ui'; x.textAlign = 'left'; x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = '#10142a'; x.fillStyle = '#fff';
  x.strokeText(a, 10, 24); x.fillText(a, 10, 24);
  if (b) { x.textAlign = 'right'; x.fillStyle = '#ffd84a'; const W = x.canvas.width / (x.getTransform().a || 1); x.strokeText(b, W - 10, 24); x.fillText(b, W - 10, 24); }
}
export function block(x, X, Y, W, H, c) {
  x.fillStyle = c; x.fillRect(X, Y, W, H);
  x.fillStyle = '#ffffff55'; x.fillRect(X, Y, W, Math.max(2, H * 0.22));
  x.fillStyle = '#0000003a'; x.fillRect(X, Y + H * 0.78, W, H * 0.22);
  x.strokeStyle = '#10142a99'; x.lineWidth = 1.5; x.strokeRect(X + 0.5, Y + 0.5, W - 1, H - 1);
}
// A runner for the phone: body in the player's colour feel, head is their own character when we have it.
export function runner(x, X, Y, s, ph, stumble = false, face = null, pose = null, color = null) {
  if (athlete(x, stumble ? 'stumble' : pose || runPose(ph), X, Y + s * 1.05, s * 2.1, color, face)) return;
  x.save(); x.translate(X, Y); if (stumble) x.rotate(0.5);
  x.lineCap = 'round'; const a = Math.sin(ph) * 0.8;
  const limbs = (col, lw) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.moveTo(0, -s * 0.1); x.lineTo(0, s * 0.5);
    x.moveTo(0, s * 0.5); x.lineTo(Math.sin(a) * s * 0.6, s * 1.05); x.moveTo(0, s * 0.5); x.lineTo(-Math.sin(a) * s * 0.6, s * 1.05);
    x.moveTo(0, s * 0.1); x.lineTo(-Math.sin(a) * s * 0.55, s * 0.5); x.moveTo(0, s * 0.1); x.lineTo(Math.sin(a) * s * 0.55, s * 0.5); x.stroke(); };
  limbs('#10142a', s * 0.3); limbs('#fff', s * 0.18);
  x.fillStyle = '#2f8cff'; x.strokeStyle = '#10142a'; x.lineWidth = 2; x.beginPath(); x.roundRect?.(-s * 0.17, -s * 0.12, s * 0.34, s * 0.5, s * 0.08); x.fill(); x.stroke();
  if (face) x.drawImage(face, -s * 0.5, -s * 1.05, s, s);
  else { x.fillStyle = '#ffd84a'; x.strokeStyle = '#10142a'; x.lineWidth = 3; x.beginPath(); x.arc(0, -s * 0.5, s * 0.34, 0, 7); x.fill(); x.stroke(); }
  x.restore();
}
// ---------- the athletes: a Blender body (tools/clips/medalbody.py) with the player's own character as the head ----------
export const BODY = {"frame":256,"poses":["run0","run1","run2","run3","run4","run5","run6","run7","air","stand","stumble","idle","shoot","cheer"],"ground":226,"head":{"run0":[145,43],"run1":[145,45],"run2":[145,48],"run3":[145,45],"run4":[145,43],"run5":[145,45],"run6":[145,48],"run7":[145,45],"air":[153,31],"stand":[128,46],"stumble":[178,64],"idle":[128,46],"shoot":[128,46],"cheer":[128,38]},"headSize":61};
const TINT = new Map(), FR = 128;   // tinted copies are kept at half size: plenty for the TV and the phone, light on memory
function strip(color) {
  const b = art('body'), m = art('shirt'); if (!b || !m) return null;
  const k = color || '#2f8cff'; let c = TINT.get(k); if (c) return c;
  const W = FR * BODY.poses.length; c = document.createElement('canvas'); c.width = W; c.height = FR; const x = c.getContext('2d');
  x.drawImage(b, 0, 0, W, FR);
  const t = document.createElement('canvas'); t.width = W; t.height = FR; const y = t.getContext('2d');
  y.drawImage(m, 0, 0, W, FR); y.globalCompositeOperation = 'source-in'; y.fillStyle = k; y.fillRect(0, 0, W, FR);
  x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(b, 0, 0, W, FR);
  if (TINT.size > 16) TINT.clear(); TINT.set(k, c); return c;
}
export const runPose = ph => 'run' + (((Math.floor((ph / (2 * Math.PI)) * 8) % 8) + 8) % 8);
// Draws one athlete standing on (X, ground), `size` px from head top to feet. Returns the head's centre and size (for
// name and score tags), or null while the pictures load (the caller then draws its old look).
export function athlete(x, pose, X, ground, size, color, face, rot = 0) {
  const st = strip(color); if (!st) return null;
  if (rot) { const cy = ground - size * 0.5; x.save(); x.translate(X, cy); x.rotate(rot); const r = athlete(x, pose, 0, size * 0.5, size, color, face); x.restore(); return r && [X + Math.cos(rot) * r[0] - Math.sin(rot) * r[1], cy + Math.sin(rot) * r[0] + Math.cos(rot) * r[1], r[2]]; }
  const i = Math.max(0, BODY.poses.indexOf(pose)), k = size / (BODY.ground - 12), F = BODY.frame * k, hd = BODY.head[pose] || BODY.head.stand;
  x.drawImage(st, i * FR, 0, FR, FR, X - F / 2, ground - BODY.ground * k, F, F);
  const hx = X + (hd[0] - BODY.frame / 2) * k, hy = ground - (BODY.ground - hd[1]) * k, hs = BODY.headSize * k * 1.7;
  if (face) x.drawImage(face, hx - hs / 2, hy - hs / 2, hs, hs);
  else { x.fillStyle = '#ffd84a'; x.strokeStyle = '#10142a'; x.lineWidth = 3; x.beginPath(); x.arc(hx, hy, hs * 0.36, 0, 7); x.fill(); x.stroke(); }
  return [hx, hy, hs];
}
export function hurdle(x, X, gy, hh, down, k = 1) {
  x.strokeStyle = '#10142a'; x.lineWidth = 6 * k; x.lineCap = 'round'; x.beginPath();
  if (down) { x.moveTo(X - 10 * k, gy); x.lineTo(X + 16 * k, gy - 6 * k); }
  else { x.moveTo(X - 8 * k, gy); x.lineTo(X - 8 * k, gy - hh); x.moveTo(X + 8 * k, gy); x.lineTo(X + 8 * k, gy - hh); }
  x.stroke(); x.strokeStyle = '#eee'; x.lineWidth = 3.5 * k; x.stroke(); x.lineCap = 'butt';
  if (!down) { x.fillStyle = '#fff'; x.fillRect(X - 13 * k, gy - hh - 7 * k, 26 * k, 9 * k); x.fillStyle = '#e8443a'; x.fillRect(X - 13 * k, gy - hh - 7 * k, 8 * k, 9 * k); x.fillRect(X + 5 * k, gy - hh - 7 * k, 8 * k, 9 * k); x.strokeStyle = '#10142a'; x.lineWidth = 1.5; x.strokeRect(X - 13 * k, gy - hh - 7 * k, 26 * k, 9 * k); }
}
export const blockColor = i => ['#ff8a3d', '#ffd84a', '#5be37d', '#2fb4ff', '#b48cff', '#ff6b9a'][i % 6];
