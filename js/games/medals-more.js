// Medal Rush, the second set of events (21 Dec, Tom: "add the other events"). Same pattern as medals-events.js: the
// phone runs the event and sends a summary `d` with a small trace (times in tenths of a second); the TV scores it with
// scoreOf2 and replays everyone together. None of them is about mashing: timing, aim and holding steady.
//   kick:    five penalties; swipe at the goal, the keeper dives one way at random. Goals.
//   javelin: tap RUN on the beat to build speed, hold THROW to raise the angle, let go. Two throws, best distance.
//   dive:    three dives; hold TUCK to spin, let go to straighten, hit the water head first. Points.
//   curl:    four stones; tap SLIDE when the power bar is right, swipe to steer. Ring points like darts.
//   ski:     slide your thumb to pass each flag pair; sharp turns slow you, a missed flag costs 3 s. Time.
//   lift:    slide against the wobble to keep the bar level; more weight every 5 s. Seconds held level.
import { ring, hud, bgCache, stadiumSky, athlete, runPose, art, cover } from './medals-events.js';

export const EVENTS2 = ['kick', 'javelin', 'dive', 'curl', 'ski', 'lift'];
export const EV2 = {
  kick: { name: 'Penalty Kick', icon: '⚽', ms: 20000, how: 'Five penalties. Swipe at the goal to shoot. The keeper dives one way at random.', phone: 'Swipe at the goal to shoot!' },
  javelin: { name: 'Javelin', icon: '📏', ms: 24000, how: 'Tap RUN in time with the beat to speed up. Then hold THROW to raise the angle and let go. Two throws, best counts.', phone: 'Tap RUN on the beat, then hold THROW and let go.' },
  dive: { name: 'High Dive', icon: '🤿', ms: 20000, how: 'Three dives. Hold TUCK to spin fast, let go to slow down. Hit the water head first.', phone: 'Hold TUCK to spin, let go to straighten.' },
  curl: { name: 'Curling Slide', icon: '🥌', ms: 25000, how: 'Four stones. Tap SLIDE when the power bar is right, then swipe left or right to steer the stone to the middle. On the TV the stones go one by one and can knock each other out.', phone: 'Tap SLIDE, then swipe to steer.' },
  ski: { name: 'Ski Slalom', icon: '⛷️', ms: 25000, how: 'Slide your thumb to ski through every pair of flags. Hit the gold line in the middle of a gate for a speed boost. A missed pair costs 3 seconds, and sharp turns slow you down.', phone: 'Steer through the flags. Gold line = boost.' },
  lift: { name: 'Weightlifting', icon: '🏋️', ms: 22000, how: 'Keep the bar level. Slide your thumb against the wobble to hold the dot in the green. More weight every 5 seconds.', phone: 'Slide against the wobble to keep the bar level.' },
};
export const SPEED2 = { kick: 2, javelin: 2, dive: 2, curl: 2.5, ski: 1, lift: 1.4 };
export const SKI_LEN = 320;
export const gates = seed => { const r = rng(seed * 7 + 3); return Array.from({ length: 12 }, (_, k) => [25 * (k + 1), (k % 2 ? 0.32 : -0.32) + (r() - 0.5) * 0.24]); };
const rng = s => { s = Math.abs(Math.floor(s)) % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const num = (v, lo, hi) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : lo);
const arr = (a, n) => (Array.isArray(a) ? a.slice(0, n) : []);
const tn = S => Math.round(S.el * 10);
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
export const curlPts = (x, y) => ring(num(x, -3, 3) / 0.24, (num(y, -3, 3) - 1) / 0.24);

// ---------- scoring (higher is better) ----------
export function scoreOf2(ev, d) {
  d = d || {};
  if (ev === 'kick') return [...String(d.g || '').slice(0, 5)].filter(c => c === 'g').length;
  if (ev === 'javelin') return Math.round(num(d.b, 0, 99) * 10);
  if (ev === 'dive') return Math.round(arr(d.dv, 3).reduce((t, x) => t + num(x?.[2], 0, 20), 0) * 10);
  if (ev === 'curl') return arr(d.cs, 4).reduce((t, x) => t + curlPts(x?.[2], x?.[3]), 0);
  if (ev === 'ski') return d.f ? 1000 + Math.round(Math.max(0, 60000 - num(d.f, 15000, 60000)) / 10) : Math.round(num(d.y, 0, SKI_LEN - 1) / 4);
  if (ev === 'lift') return Math.round(num(d.in, 0, 220));
  return 0;
}
export function showScore2(ev, sc) {
  if (ev === 'kick') return `${sc} ${sc === 1 ? 'goal' : 'goals'}`;
  if (ev === 'javelin') return sc ? `${(sc / 10).toFixed(1)} m` : 'no throw';
  if (ev === 'dive') return `${(sc / 10).toFixed(1)} pts`;
  if (ev === 'curl') return `${sc} pts`;
  if (ev === 'ski') return sc >= 1000 ? `${((60000 - (sc - 1000) * 10) / 1000).toFixed(2)} s` : `${sc * 4} m`;
  if (ev === 'lift') return `${(sc / 10).toFixed(1)} s`;
  return String(sc);
}
export function lastAt2(ev, d) {
  d = d || {}; const mx = (a, i) => (Array.isArray(a) && a.length ? Math.max(...a.map(x => +(i === undefined ? x : x?.[i]) || 0)) / 10 : 0);
  if (ev === 'kick') return mx(d.gt) + 1.2;
  if (ev === 'javelin') return Array.isArray(d.jv) && d.jv.length ? mx(d.jv, 1) + 2 : 0;
  if (ev === 'dive') return Array.isArray(d.dv) && d.dv.length ? mx(d.dv, 0) + 3.5 : 0;
  if (ev === 'curl') return mx(d.cs, 1) + 0.6;
  if (ev === 'ski') return d.f ? (d.f - (d.mg || 0) * 3000) / 1000 + 1 : Array.isArray(d.sk) && d.sk.length > 1 ? ((d.sk.length - 1) * (d.xi || 5)) / 10 + 1 : 0;
  if (ev === 'lift') return d.dr ? d.dr / 1000 + 1.5 : Array.isArray(d.ms) && d.ms.length > 1 ? ((d.ms.length - 1) * (d.xi || 5)) / 10 + 0.5 : 0;
  return 0;
}


// ---------- Curling on the TV (22 Dec, Tom: "they should go one by one on tv - and the pucks should be solid and
// bounce off each other and knock into the others") ----------
// Everyone still throws at the same time on their phones. The TV then slides every stone in turn, a round at a time
// (everyone's first stone, then their second...), with the player furthest behind going last in each round. Stones
// are solid: they bounce off each other and can knock others out. Points come from where the stones end up after the
// last one, so the state and every TV run this same simulation (fixed steps, same order) and agree.
export const CURL_R = 0.034, CURL_A = 0.42, CURL_SPEED = 4, CURL_GAP = 0.3;   // stone radius, slowing per s, playback speed, pause
const SNAP = 1 / 30, STEP = 1 / 240;
export function curlRun(players, d) {
  const by = players.map((p, i) => ({ pid: p.pid, i, cs: arr(d[p.pid]?.cs, 4).filter(c => Array.isArray(c)).map(c => [num(c[2], -3, 3), num(c[3], -3, 3)]) }));
  const st = [], throws = [], tot = {}; let t = 0;
  players.forEach(p => (tot[p.pid] = 0));
  const score = () => { players.forEach(p => (tot[p.pid] = 0)); st.forEach(o => { if (o.in) tot[o.pid] += curlPts(o.x, o.y); }); };
  for (let r = 0; r < 4; r++) {
    // Leader first, whoever is behind last (last stone is the best one to throw).
    const round = by.filter(p => p.cs[r]).sort((a, b) => tot[b.pid] - tot[a.pid] || b.i - a.i);
    for (const p of round) {
      const [tx, ty] = p.cs[r], dx = tx, dy = ty + 0.1, dist = Math.hypot(dx, dy) || 0.01, v0 = Math.sqrt(2 * CURL_A * dist);
      const o = { pid: p.pid, x: 0, y: -0.1, vx: (v0 * dx) / dist, vy: (v0 * dy) / dist, in: true }; st.push(o);
      const frames = [], hits = []; let el = 0, nextSnap = 0;
      for (let k = 0; k < 240 * 9; k++) {
        let moving = false;
        for (const s2 of st) { if (!s2.in) continue; const sp = Math.hypot(s2.vx, s2.vy); if (sp < 1e-4) { s2.vx = s2.vy = 0; continue; } moving = true; const ns = Math.max(0, sp - CURL_A * STEP); s2.vx *= ns / sp; s2.vy *= ns / sp; s2.x += s2.vx * STEP; s2.y += s2.vy * STEP; if (Math.abs(s2.x) > 0.62 || s2.y > 1.45) { s2.in = false; s2.out = el; } }
        for (let a = 0; a < st.length; a++) for (let b = a + 1; b < st.length; b++) {
          const A = st[a], B = st[b]; if (!A.in || !B.in) continue; const ex = B.x - A.x, ey = B.y - A.y, dd = Math.hypot(ex, ey); if (dd >= 2 * CURL_R || dd === 0) continue;
          const nx = ex / dd, ny = ey / dd, rel = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny;
          if (rel > 0) { const j = rel * 0.92; A.vx -= j * nx; A.vy -= j * ny; B.vx += j * nx; B.vy += j * ny; if (rel > 0.05) hits.push([+el.toFixed(3), +((A.x + B.x) / 2).toFixed(3), +((A.y + B.y) / 2).toFixed(3)]); }
          const push = (2 * CURL_R - dd) / 2; A.x -= nx * push; A.y -= ny * push; B.x += nx * push; B.y += ny * push;
        }
        if (el >= nextSnap) { frames.push(st.map(s2 => (s2.in ? [s2.x, s2.y] : null))); nextSnap += SNAP; }
        el += STEP; if (!moving) break;
      }
      frames.push(st.map(s2 => (s2.in ? [s2.x, s2.y] : null)));
      const dur = el / CURL_SPEED + CURL_GAP;
      score();
      throws.push({ pid: p.pid, n: st.length - 1, t0: t, dur, frames, hits, tot: { ...tot } });
      t += dur;
    }
  }
  return { throws, end: t, tot: { ...tot }, owners: st.map(o => o.pid) };
}
// Where every stone is at replay time tt (event seconds on the TV's timeline), and which throw is on.
export function curlAt(run, tt) {
  const th = run.throws; if (!th.length) return { k: -1, pos: [], tot: {} };
  let k = th.findIndex(x => tt < x.t0 + x.dur); if (k < 0) k = th.length - 1;
  const x = th[k]; if (tt < x.t0) return { k, pos: k ? th[k - 1].frames[th[k - 1].frames.length - 1] : [], tot: k ? th[k - 1].tot : {} };
  const f = Math.min(x.frames.length - 1, Math.floor(((tt - x.t0) * CURL_SPEED) / SNAP));
  const done = f >= x.frames.length - 1;
  return { k, pos: x.frames[f], tot: done ? x.tot : k ? th[k - 1].tot : {}, el: (tt - x.t0) * CURL_SPEED, moving: !done };
}

// ---------- bots: a step a second ----------
export function botNext2(ev, d, rnd = Math.random) {
  d = JSON.parse(JSON.stringify(d || {})); d.t = (d.t || 0) + 1; const t = d.t, now10 = (t - 1) * 10 + Math.floor(rnd() * 10);
  if (ev === 'kick') { d.g = d.g || ''; d.gt = d.gt || []; d.gx = d.gx || []; if (d.g.length < 5 && t > 1 && rnd() < 0.4) { const r = rnd(), c = r < 0.55 ? 'g' : r < 0.8 ? 's' : 'w', kd = [-0.6, 0, 0.6][Math.floor(rnd() * 3)]; const tx = c === 'w' ? (rnd() < 0.5 ? -1.15 : 1.15) : c === 's' ? kd + (rnd() - 0.5) * 0.3 : (Math.abs(kd) > 0.1 ? -Math.sign(kd) : 1) * (0.45 + rnd() * 0.4); d.g += c; d.gt.push(now10); d.gx.push([+tx.toFixed(2), +(0.2 + rnd() * 0.6).toFixed(2), kd]); } }
  if (ev === 'javelin') { d.jv = d.jv || []; d.b = d.b || 0; if (((t > 3 && rnd() < 0.22 && d.jv.length === 0) || (t > 12 && rnd() < 0.3 && d.jv.length === 1) || (t === 18 && d.jv.length < 2)) && d.jv.length < 2) { const foul = rnd() < 0.1, v = 6 + rnd() * 4, ang = 30 + rnd() * 25, dist = foul ? -1 : +Math.min(99, (v * v * Math.sin((2 * ang * Math.PI) / 180)) / 9.81 * 8.5).toFixed(1); d.jv.push([(t - 5) * 10, t * 10, +v.toFixed(1), Math.round(ang), dist]); if (dist > 0) d.b = Math.max(d.b, dist); } }
  if (ev === 'dive') { d.dv = d.dv || []; if ((t === 2 || t === 7 || t === 12) && d.dv.length < 3) { const flips = Math.floor(rnd() * 3), err = rnd() * rnd() * 120, rot = 180 + flips * 360 + (rnd() < 0.5 ? -err : err); d.dv.push([t * 10, Math.round(rot), divePts(rot)]); } }
  if (ev === 'curl') { d.cs = d.cs || []; if (d.cs.length < 4 && t > 1 && rnd() < 0.3) { const x = (rnd() - 0.5) * 0.5, y = 1 + (rnd() - 0.5) * 0.6; d.cs.push([(t - 1) * 10, (t + 2) * 10, +x.toFixed(2), +y.toFixed(2)]); } }
  if (ev === 'ski') { d.sk = d.sk || [[0, 0]]; d.xi = 10; if (!d.f) { const [y0, x0] = d.sk[d.sk.length - 1], v = 13 + rnd() * 4, y = Math.min(SKI_LEN, y0 + v), x = Math.max(-0.8, Math.min(0.8, x0 + (rnd() - 0.5) * 0.9)); d.sk.push([+y.toFixed(1), +x.toFixed(2)]); d.y = y; if (rnd() < 0.08) d.mg = (d.mg || 0) + 1; if (y >= SKI_LEN) d.f = Math.round((t - 1 + (SKI_LEN - y0) / v) * 1000) + (d.mg || 0) * 3000; } }
  if (ev === 'lift') { d.ms = d.ms || [0]; d.xi = 10; d.in = d.in || 0; if (!d.dr && t <= 20) { const drop = t > 8 && rnd() < 0.07; if (drop) { d.dr = t * 1000; d.ms.push(0.5); } else { d.in += 7 + Math.floor(rnd() * 4); d.ms.push(+((rnd() - 0.5) * 0.3).toFixed(2)); } } }
  return d;
}
export function divePts(rot) { const a = ((rot % 360) + 360) % 360, err = Math.abs(a - 180); return +(Math.max(0, 10 - err / 8) * (1 + 0.3 * Math.max(0, Math.floor((rot + 90) / 360)))).toFixed(1); }

// ---------- the phone ----------
export const GOLD = 0.06;   // slalom: how close to a gate's middle counts as the gold line
export function makeSim2(ev, seed = 1) {
  const S = { ev, d: {}, done: false, msg: '', flash: 0, el: 0, face: null, color: null };
  const R = rng(seed * 13 + EVENTS2.indexOf(ev));
  const say = (m, b) => { S.msg = m; S.flash = S.el; S.sendNow = 1; if (b) buzz(b); };
  if (ev === 'kick') {
    Object.assign(S, { ball: null, down: null, cur: null });
    S.d.g = ''; S.d.gt = []; S.d.gx = [];
    const busy = () => (S.ball && !S.ball.scored) || S.d.g.length >= 5;
    S.onDown = (x, y) => { if (!busy() && !S.done) { S.down = { x, y }; S.cur = { x, y }; } };
    S.onMove = (x, y) => { if (S.down) S.cur = { x, y }; };
    S.onUp = (x, y) => {
      const a = S.down; S.down = null; S.cur = null; if (!a || busy() || S.done) return;
      const dy = a.y - y, dx = x - a.x; if (dy < 0.06) return;
      // The keeper (22 Dec, Tom: "goalie is terrible"): reads the side a third of the time, guesses otherwise, and
      // reaches higher. Low and central gets saved; the top corners beat him.
      const tx = (dx / dy) * 1.5, ty = Math.max(0, (dy - 0.12) / 0.5), r = R(), kd = r < 0.34 ? Math.sign(tx || 1) * 0.6 : [-0.6, 0, 0.6][Math.floor(R() * 3)];
      const c = Math.abs(tx) > 1 || ty > 1 ? 'w' : Math.abs(tx - kd) < 0.34 && ty < 0.85 ? 's' : 'g';
      S.ball = { t0: S.el, ts: tn(S), tx, ty, kd, c };
    };
    S.step = () => {
      const b = S.ball; if (!b) return;
      if (S.el - b.t0 >= 0.5 && !b.scored) { b.scored = 1; S.d.g += b.c; S.d.gt.push(b.ts); S.d.gx.push([+b.tx.toFixed(2), +b.ty.toFixed(2), b.kd]); say({ g: 'GOAL!', s: 'Saved!', w: b.ty > 1 ? 'Over the bar!' : 'Wide!' }[b.c], b.c === 'g' ? [30, 40, 30] : 30); if (S.d.g.length >= 5) S.finishAt = S.el + 1.3; }
      if (S.finishAt && S.el >= S.finishAt) S.done = true;
    };
    S.draw = (x, w, h) => {
      x.drawImage(bgCache('ph-kick', w, h, (c, W, H) => pitch(c, W, H, H * 0.55)), 0, 0);
      const gx = X => w / 2 + X * w * 0.38, gy = Y => h * 0.55 - Y * h * 0.33;
      goal(x, w / 2, h * 0.55, w * 0.76, h * 0.33);
      const b = S.ball, q = b ? Math.min(1, (S.el - b.t0) / 0.5) : 0, kx = b ? b.kd * q * (b.kd ? 1 : 0) : 0;
      keeper(x, gx(kx), h * 0.56, h * 0.3, b ? b.kd : 0, q);
      let bx = w / 2, by = h * 0.88, br = w * 0.06;
      if (b) { const ex = gx(b.tx), ey = gy(Math.min(1.25, b.ty)); bx = w / 2 + (ex - w / 2) * q; by = h * 0.88 + (ey - h * 0.88) * q - Math.sin(q * Math.PI) * h * 0.08; br *= 1 - q * 0.5; const k = Math.max(0, S.el - b.t0 - 0.5); if (k && b.c === 's') { by += k * h * 0.6; bx += (bx - w / 2) * k; } if (k && b.c === 'g') by = Math.min(h * 0.55, by + k * h * 0.4); }
      if (b && b.scored && S.el - b.t0 > 0.9 && S.d.g.length < 5) soccer(x, w / 2, h * 0.88, w * 0.06);
      soccer(x, bx, by, br);
      if (S.down && S.cur) { const dy = S.down.y - S.cur.y, dx = S.cur.x - S.down.x; if (dy > 0.02) { x.setLineDash([8, 8]); x.strokeStyle = '#ffffffaa'; x.lineWidth = 4; x.beginPath(); x.moveTo(w / 2, h * 0.88); x.lineTo(gx((dx / dy) * 1.5), gy(Math.max(0, (dy - 0.12) / 0.5))); x.stroke(); x.setLineDash([]); } }
      hud(x, `Goals: ${[...S.d.g].filter(c => c === 'g').length}`, `Kicks left: ${5 - S.d.g.length}`);
    };
  }
  if (ev === 'javelin') {
    Object.assign(S, { st: 'run', x: 0, v: 0, ang: 0, t0: 0, beat0: 0 });
    S.d.jv = []; S.d.b = 0;
    const next = () => { if (S.d.jv.length >= 2) { S.st = 'end'; S.finishAt = S.el + 0.8; return; } Object.assign(S, { st: 'run', x: 0, v: 0, ang: 0, t0: S.el, beat0: S.el, js: tn(S) }); };
    S.js = 0;
    const land = dist => { S.d.jv.push([S.js, tn(S), +S.v.toFixed(1), Math.round(S.ang), dist]); if (dist > 0) S.d.b = Math.max(S.d.b, dist); S.sendNow = 1; };
    const foul = () => { S.st = 'land'; S.dist = -1; S.landT = S.el; land(-1); say('Foul! Over the line', 200); };
    S.press = which => {
      if (S.done) return;
      if (which === 'run' && S.st === 'run') { const ph = (S.el - S.beat0) % 0.5, off = Math.min(ph, 0.5 - ph); if (off < 0.11) { S.v = Math.min(10, S.v + 1.6); S.good = S.el; } else { S.v = Math.max(0, S.v - 0.8); S.bad = S.el; } }
      if (which === 'throw' && S.st === 'run' && S.x > 1) { S.st = 'hold'; S.holdT = S.el; S.ang = 10; }
    };
    S.release = which => {
      if (which !== 'throw' || S.st !== 'hold') return;
      S.st = 'fly'; S.flyT = S.el; S.dist = +Math.min(99, (S.v * S.v * Math.sin((2 * S.ang * Math.PI) / 180)) / 9.81 * 8.5).toFixed(1);
    };
    S.step = dt => {
      if (S.finishAt && S.el >= S.finishAt) S.done = true;
      if (S.st === 'run' || S.st === 'hold') { S.v = Math.max(0, S.v - 0.6 * dt); S.x += S.v * dt; if (S.x > 15) foul(); }
      if (S.st === 'hold') S.ang = Math.min(85, 10 + (S.el - S.holdT) * 50);
      if (S.st === 'fly' && S.el - S.flyT > 1.1) { S.st = 'land'; S.landT = S.el; land(S.dist); say(`${S.dist.toFixed(1)} m`, 40); }
      if (S.st === 'land' && S.el - S.landT > 1.5) next();
    };
    S.draw = (x, w, h) => {
      const gy = h * 0.72;
      x.drawImage(bgCache('ph-sky72', w, h, (c, W, H) => stadiumSky(c, W, H, H * 0.72)), 0, 0);
      x.fillStyle = '#2f9e55'; x.fillRect(0, gy, w, h - gy);
      if (S.st === 'fly' || S.st === 'land') {
        // Zoomed out: the whole field, the javelin's arc and where it lands.
        const X = m => w * 0.05 + (m / 100) * w * 0.9; x.fillStyle = '#c4572f'; x.fillRect(0, gy, X(15), h * 0.06); x.fillStyle = '#fff'; x.fillRect(X(15) - 2, gy, 4, h * 0.08);
        x.fillStyle = '#ffffffcc'; x.font = '800 12px system-ui'; x.textAlign = 'center'; for (let m = 30; m <= 90; m += 20) { x.fillRect(X(m) - 1, gy, 2, h * 0.05); x.fillText(m + 'm', X(m), gy + h * 0.15); }
        S.d.jv.forEach(j => { if (j[4] > 0) { x.fillStyle = '#ffd84a'; x.fillRect(X(15 + j[4]) - 2, gy - 4, 4, 12); } });
        if (S.st === 'fly') { const q = Math.min(1, (S.el - S.flyT) / 1.1), m = 15 + Math.max(0, S.dist) * q, top = Math.min(h * 0.6, (S.dist / 99) * h * 0.9) * Math.sin((S.ang * Math.PI) / 180); spear(x, X(m), gy - 6 - Math.sin(q * Math.PI) * top, ((S.ang * Math.PI) / 180) * (1 - 2 * q), 28); }
        else if (S.dist > 0) spear(x, X(15 + S.dist), gy - 8, 0.6, 28);
        athlete(x, 'stand', X(15) - 10, gy, h * 0.3, S.color, S.face);
      } else {
        const view = 18, left = Math.min(S.x - 4, 20 - view), m = w / view;
        x.fillStyle = '#c4572f'; x.fillRect(-left * m, gy, 15 * m, h * 0.08); x.fillStyle = '#fff'; x.fillRect((15 - left) * m - 3, gy, 6, h * 0.1);
        athlete(x, S.st === 'hold' ? 'stand' : S.v > 0.3 ? runPose(S.el * (4 + S.v)) : 'stand', (S.x - left) * m, gy + 2, h * 0.42, S.color, S.face);
        const hx = (S.x - left) * m + h * 0.02, hy = gy - h * 0.3; spear(x, hx, hy, ((S.st === 'hold' ? S.ang : 15) * Math.PI) / 180, 34);
        // The beat: a ring that closes on each beat; tap RUN as it lands.
        const ph = ((S.el - S.beat0) % 0.5) / 0.5, bx = w * 0.82, by = h * 0.32;
        x.strokeStyle = '#ffffff66'; x.lineWidth = 3; x.beginPath(); x.arc(bx, by, 16, 0, 7); x.stroke();
        if (S.st === 'run') { x.strokeStyle = ph > 0.75 || ph < 0.1 ? '#5be37d' : '#ffd84a'; x.lineWidth = 5; x.beginPath(); x.arc(bx, by, 16 + (1 - ph) * 30, 0, 7); x.stroke(); }
        if (S.el - (S.good || -9) < 0.25) { x.fillStyle = '#5be37d'; x.beginPath(); x.arc(bx, by, 14, 0, 7); x.fill(); }
        if (S.el - (S.bad || -9) < 0.25) { x.fillStyle = '#ff6b6b'; x.beginPath(); x.arc(bx, by, 14, 0, 7); x.fill(); }
        if (S.st === 'hold') { x.fillStyle = '#fff'; x.font = '900 18px system-ui'; x.textAlign = 'center'; x.fillText(`${Math.round(S.ang)}°`, hx, hy - 30); }
        x.fillStyle = '#0008'; x.fillRect(10, 34, w * 0.5, 14); x.fillStyle = S.v > 8 ? '#5be37d' : '#ffd84a'; x.fillRect(12, 36, ((w * 0.5 - 4) * S.v) / 10, 10);
      }
      hud(x, `Throw ${Math.min(2, S.d.jv.length + (S.st === 'land' || S.st === 'end' ? 0 : 1))} of 2`, `best ${S.d.b ? S.d.b.toFixed(1) + ' m' : '–'}`);
    };
  }
  if (ev === 'dive') {
    Object.assign(S, { st: 'ready', t0: 0, rot: 0, hold: 0 });
    S.d.dv = [];
    S.press = w => { if (w === 'tuck') S.hold = 1; };
    S.release = w => { if (w === 'tuck') S.hold = 0; };
    S.step = dt => {
      if (S.finishAt && S.el >= S.finishAt) S.done = true;
      if (S.st === 'ready' && S.el - S.t0 > 0.9) { S.st = 'fall'; S.t0 = S.el; S.rot = 0; S.ts = tn(S); }
      else if (S.st === 'fall') { S.rot += (S.hold ? 520 : 70) * dt; if (S.el - S.t0 > 1.7) { S.st = 'splash'; S.t0 = S.el; S.pts = divePts(S.rot); S.d.dv.push([S.ts, Math.round(S.rot), S.pts]); const f = Math.max(0, Math.floor((S.rot + 90) / 360)); say(S.pts >= 8 ? `Clean! ${S.pts}` : S.pts >= 4 ? `${S.pts}` : `Splat! ${S.pts}`, S.pts >= 8 ? [30, 40, 30] : 120); if (f) S.msg += ` · ${f} flip${f > 1 ? 's' : ''}`; } }
      else if (S.st === 'splash' && S.el - S.t0 > 1.3) { if (S.d.dv.length >= 3) { S.st = 'end'; S.finishAt = S.el + 0.5; } else { S.st = 'ready'; S.t0 = S.el; } }
    };
    S.draw = (x, w, h) => {
      x.drawImage(bgCache('ph-dive', w, h, (c, W, H) => pool(c, W, H, H * 0.84)), 0, 0);
      const top = h * 0.2, wy = h * 0.84, px = w * 0.42;
      x.fillStyle = '#d8dde8'; x.fillRect(w * 0.08, top, w * 0.06, wy - top); x.fillStyle = '#8a93a8'; x.fillRect(w * 0.08, top, w * 0.36, 8);
      let y = top, rot = 0, pose = 'stand';
      if (S.st === 'fall') { const q = (S.el - S.t0) / 1.7; y = top + (wy - top) * q * q; rot = (S.rot * Math.PI) / 180; pose = S.hold ? 'air' : 'stand'; }
      if (S.st !== 'splash' && S.st !== 'end') athlete(x, pose, px, y, h * 0.24, S.color, S.face, rot);
      if (S.st === 'splash') splash(x, px, wy, w * 0.04 + (10 - Math.min(10, S.pts)) * w * 0.025, (S.el - S.t0) / 1.3);
      hud(x, `Dive ${Math.min(3, S.d.dv.length + (S.st === 'splash' || S.st === 'end' ? 0 : 1))} of 3`, `${S.d.dv.reduce((t, d) => t + d[2], 0).toFixed(1)} pts`);
    };
  }
  if (ev === 'curl') {
    Object.assign(S, { st: 'aim', t0: 0, x: 0, y: -0.1, vx: 0, vy: 0, slick: 0 });
    S.d.cs = [];
    S.power = () => (1 - Math.cos((S.el - S.t0) * 4.2)) / 2;
    S.press = which => { if (which !== 'slide' || S.st !== 'aim' || S.done) return; const p = S.power(); Object.assign(S, { st: 'slide', x: 0, y: -0.1, vy: 0.55 + p * 0.95, vx: (R() - 0.5) * 0.18, ts: tn(S) }); S.d.cs.length < 4 && 0; };
    S.onDown = (x, y) => { S.down = { x, y }; };
    S.onUp = (x, y) => { const a = S.down; S.down = null; if (!a || S.st !== 'slide') return; const dx = x - a.x; if (Math.abs(dx) > 0.05) { S.vx += Math.sign(dx) * 0.13; S.slick = S.el + 0.4; S.sw = { t: S.el, d: Math.sign(dx) }; } };
    S.step = dt => {
      if (S.finishAt && S.el >= S.finishAt) S.done = true;
      if (S.st === 'slide') {
        const a = S.el < S.slick ? 0.3 : 0.5; S.vy = Math.max(0, S.vy - a * dt); S.x += S.vx * dt; S.y += S.vy * dt; S.vx *= 1 - 0.4 * dt;
        if (S.vy <= 0 || S.y > 1.6 || Math.abs(S.x) > 0.7) { S.st = 'rest'; S.t0 = S.el; const p = curlPts(S.x, S.y); S.d.cs.push([S.ts, tn(S), +S.x.toFixed(2), +S.y.toFixed(2)]); say(p === 10 ? 'Dead centre! 10' : p ? `${p}` : 'Missed the rings', p >= 8 ? [30, 40, 30] : 30); }
      }
      if (S.st === 'rest' && S.el - S.t0 > 1) { if (S.d.cs.length >= 4) { S.st = 'end'; S.finishAt = S.el + 0.5; } else { S.st = 'aim'; S.t0 = S.el; } }
    };
    S.draw = (x, w, h) => {
      x.drawImage(bgCache('ph-curl', w, h, iceSheet), 0, 0);
      const X = v => w / 2 + v * w * 0.62, Y = v => h * 0.92 - ((v + 0.1) / 1.5) * h * 0.86;
      S.d.cs.forEach(c => stone(x, X(c[2]), Y(c[3]), w * 0.045, S.color || '#e8443a'));
      if (S.st === 'slide') stone(x, X(S.x), Y(S.y), w * 0.045, S.color || '#e8443a');
      if (S.st === 'aim') { stone(x, X(0), Y(-0.1), w * 0.045, S.color || '#e8443a'); const p = S.power(); x.fillStyle = '#0008'; x.fillRect(w * 0.9, h * 0.25, 14, h * 0.6); x.fillStyle = '#5be37d44'; x.fillRect(w * 0.9, h * 0.85 - h * 0.6 * 0.62, 14, h * 0.6 * 0.18); x.fillStyle = '#ffd84a'; x.fillRect(w * 0.9 + 3, h * 0.85 - p * h * 0.6, 8, p * h * 0.6); }
      if (S.sw && S.el - S.sw.t < 0.4) { x.strokeStyle = '#ffffffaa'; x.lineWidth = 5; x.beginPath(); x.moveTo(X(S.x) - S.sw.d * 30, Y(S.y) - 30); x.lineTo(X(S.x) + S.sw.d * 30, Y(S.y) - 40); x.stroke(); }
      hud(x, `Stone ${Math.min(4, S.d.cs.length + (S.st === 'rest' || S.st === 'end' ? 0 : 1))} of 4`, `${S.d.cs.reduce((t, c) => t + curlPts(c[2], c[3]), 0)} pts`);
    };
  }
  if (ev === 'ski') {
    const G = gates(seed);
    // 22 Dec (Tom said yes): through the gold line in the middle of a gate = a speed boost; wide turns already cost speed.
    Object.assign(S, { x: 0, y: 0, tx: 0, v: 15, gi: 0, boost: -9, streak: 0 });
    S.d.sk = [[0, 0]]; S.d.xi = 5; S.d.mg = 0; S.d.y = 0; S.d.bz = [];
    S.onDown = (x) => { S.tx = (x - 0.5) * 2.2; };
    S.onMove = S.onDown;
    S.step = dt => {
      if (S.finishAt && S.el >= S.finishAt) S.done = true;
      if (S.d.f) return;
      const want = Math.max(-0.9, Math.min(0.9, S.tx)), lat = Math.max(-1.6, Math.min(1.6, (want - S.x) * 6));
      const bz = S.el - S.boost < 1.2 ? 5 * (1 - (S.el - S.boost) / 1.2) : 0;
      S.x += lat * dt; S.v = 16 - 8 * Math.min(1, Math.abs(lat) / 1.6) + bz; S.y += S.v * dt;
      while (S.gi < G.length && S.y >= G[S.gi][0]) { const off = Math.abs(S.x - G[S.gi][1]);
        if (off > 0.16) { S.d.mg++; S.streak = 0; S.msgCol = '#ff6b6b'; say('Missed a flag! +3 s', 160); }
        else if (off <= GOLD) { S.boost = S.el; S.streak++; S.d.bz.push(tn(S)); S.msgCol = '#5be37d'; say(S.streak > 1 ? `GOLD! BOOST ×${S.streak}` : 'GOLD! BOOST', [20, 30, 20]); }
        else S.streak = 0;
        S.gi++; }
      while (S.d.sk.length * 0.5 <= S.el) S.d.sk.push([+S.y.toFixed(1), +S.x.toFixed(2)]);
      S.d.y = +S.y.toFixed(1);
      if (S.y >= SKI_LEN) { S.d.f = Math.round(S.el * 1000) + S.d.mg * 3000; S.msgCol = null; say(`${(S.d.f / 1000).toFixed(2)} s`, 40); S.finishAt = S.el + 1.2; }
    };
    S.draw = (x, w, h) => {
      const m = h / 34, cam = S.y - 6, Y = yy => (yy - cam) * m, X = v => w / 2 + v * w * 0.42;
      x.fillStyle = '#eef4fb'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#d4e2f1'; for (let k = Math.floor(cam / 4) * 4; k < cam + 40; k += 4) x.fillRect(0, Y(k), w, 2);
      G.forEach(([gy, gx], i) => { const yy = Y(gy); if (yy < -20 || yy > h + 20) return; if (i >= S.gi) { x.fillStyle = '#ffd84a'; x.fillRect(X(gx - GOLD), yy - 6, X(gx + GOLD) - X(gx - GOLD), 12); x.strokeStyle = '#b8860b'; x.lineWidth = 2; x.strokeRect(X(gx - GOLD), yy - 6, X(gx + GOLD) - X(gx - GOLD), 12); } flagPair(x, X(gx), yy, w * 0.16 * 0.42 * 2.2, i % 2 ? '#e8443a' : '#2f8cff'); });
      if (S.el - S.boost < 1.2 && !S.d.f) { const q = (S.el - S.boost) / 1.2; x.strokeStyle = `rgba(255,216,74,${0.9 * (1 - q)})`; x.lineWidth = 3; for (let k = 0; k < 5; k++) { const lx = X(S.x) + (k - 2) * w * 0.035, ly = Y(S.y) - h * 0.04 - ((S.el * 9 + k * 0.3) % 1) * h * 0.12; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx, ly - h * 0.07); x.stroke(); } }
      if (SKI_LEN - cam < 40) { x.fillStyle = '#10142a'; x.fillRect(0, Y(SKI_LEN), w, 6); }
      skier(x, X(S.x), Y(S.y), h * 0.12, (S.tx - S.x) * 0.6, S.face, S.color);
      hud(x, `${Math.min(SKI_LEN, Math.floor(S.y))} m`, S.d.mg ? `+${S.d.mg * 3} s` : S.streak > 1 ? `🔥 ${S.streak} gold` : '');
    };
  }
  if (ev === 'lift') {
    Object.assign(S, { D: 0, Dv: 0, fx: 0.5, out: 0, in: 0 });
    S.d.ms = [0]; S.d.xi = 5; S.d.in = 0;
    S.onDown = (x) => { S.fx = x; }; S.onMove = S.onDown;
    S.mark = () => S.D + (S.fx - 0.5) * 1.6;
    S.step = dt => {
      if (S.finishAt && S.el >= S.finishAt) S.done = true;
      if (S.d.dr || S.el > 20) { if (!S.finishAt) S.finishAt = S.el + 0.8; return; }
      const L = S.el < 3 ? 0.6 : 1 + Math.floor(S.el / 5) * 0.55;   // an easy start, then heavier every 5 s
      S.Dv = Math.max(-0.9, Math.min(0.9, S.Dv + (R() - 0.5) * L * 7 * dt)); S.D += S.Dv * dt * L * 0.8; S.D -= S.D * 0.12 * dt;
      const mk = S.mark();
      if (Math.abs(mk) < 0.18) { S.in += dt; S.out = 0; } else { S.out += dt; if (S.out > 1) { S.d.dr = Math.round(S.el * 1000); say('Dropped it!', 250); } }
      S.d.in = Math.round(S.in * 10);
      while (S.d.ms.length * 0.5 <= S.el) S.d.ms.push(+Math.max(-1, Math.min(1, mk)).toFixed(2));
      if (S.el > 5 && !S.p1) { S.p1 = 1; say('More weight!'); } if (S.el > 10 && !S.p2) { S.p2 = 1; say('More weight!'); } if (S.el > 15 && !S.p3) { S.p3 = 1; say('Heaviest!'); }
    };
    S.draw = (x, w, h) => {
      x.drawImage(bgCache('ph-sky80', w, h, (c, W, H) => stadiumSky(c, W, H, H * 0.82)), 0, 0);
      x.fillStyle = '#5a3a22'; x.fillRect(0, h * 0.82, w, h * 0.18);
      const mk = S.d.dr ? 0.6 : S.mark(), drop = S.d.dr ? Math.min(1, (S.el - S.d.dr / 1000) * 2) : 0;
      const hd = athlete(x, S.d.dr ? 'stumble' : 'shoot', w / 2, h * 0.84, h * 0.5, S.color, S.face);
      barbell(x, w / 2, (hd ? hd[1] - hd[2] * 0.55 : h * 0.3) + drop * h * 0.45, w * 0.8, mk * 0.6 + drop * 0.4, 1 + Math.floor(Math.min(19.9, S.el) / 5));
      // The level gauge: green zone in the middle, the dot is the bar's tilt.
      const gx = w / 2, gyy = h * 0.14, gw = w * 0.8; x.fillStyle = '#0009'; x.fillRect(gx - gw / 2, gyy - 9, gw, 18); x.fillStyle = '#5be37d88'; x.fillRect(gx - (0.18 / 1) * gw / 2, gyy - 9, 0.18 * gw, 18);
      x.fillStyle = Math.abs(mk) < 0.18 ? '#5be37d' : '#ff6b6b'; x.beginPath(); x.arc(gx + Math.max(-1, Math.min(1, mk)) * gw / 2, gyy, 11, 0, 7); x.fill(); x.strokeStyle = '#10142a'; x.lineWidth = 3; x.stroke();
      hud(x, `${S.in.toFixed(1)} s level`);
    };
  }
  return S;
}

// ---------- drawing bits ----------
export function pitch(x, w, h, gy) { stadiumSky(x, w, h, gy); x.fillStyle = '#2f8f4a'; x.fillRect(0, gy, w, h - gy); x.fillStyle = '#ffffff22'; for (let i = 0; i < 6; i++) if (i % 2) x.fillRect(0, gy + ((h - gy) * i) / 6, w, (h - gy) / 6); x.strokeStyle = '#ffffffcc'; x.lineWidth = 3; x.strokeRect(w * 0.22, gy, w * 0.56, (h - gy) * 0.35); }
export function goal(x, cx, gy, gw, gh) {
  x.strokeStyle = '#ffffff55'; x.lineWidth = 1.5; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(cx - gw / 2 + (gw * i) / 12, gy - gh); x.lineTo(cx - gw / 2 + (gw * i) / 12, gy); x.stroke(); } for (let j = 1; j < 5; j++) { x.beginPath(); x.moveTo(cx - gw / 2, gy - (gh * j) / 5); x.lineTo(cx + gw / 2, gy - (gh * j) / 5); x.stroke(); }
  x.strokeStyle = '#10142a'; x.lineWidth = Math.max(6, gw * 0.025); x.beginPath(); x.moveTo(cx - gw / 2, gy); x.lineTo(cx - gw / 2, gy - gh); x.lineTo(cx + gw / 2, gy - gh); x.lineTo(cx + gw / 2, gy); x.stroke();
  x.strokeStyle = '#fff'; x.lineWidth = Math.max(4, gw * 0.016); x.stroke();
}
// The goalkeeper: green kit and gloves, set in the middle, then a full-stretch dive to his side (or a jump up the middle).
export function keeper(x, X, ground, size, kd, q) {
  const side = Math.sign(kd), e = Math.min(1, q * 1.6), rot = side * e * 1.15, lift = (side ? Math.sin(e * Math.PI * 0.5) * 0.22 : Math.sin(Math.min(1, q * 2) * Math.PI) * 0.18) * size;
  x.fillStyle = '#0a1534aa'; x.beginPath(); x.ellipse(X, ground + 2, size * 0.25, size * 0.05, 0, 0, 7); x.fill();
  const hd = athlete(x, side ? 'air' : q > 0.05 ? 'cheer' : 'idle', X, ground - lift, size, '#2fbf6a', null, rot);
  if (hd) { const [hx, hy, hs] = hd, r = hs * 0.4; x.fillStyle = '#f0c49a'; x.strokeStyle = '#10142a'; x.lineWidth = Math.max(1.5, r * 0.12); x.beginPath(); x.arc(hx, hy, r, 0, 7); x.fill(); x.stroke();   // a plain face under a green cap
    x.fillStyle = '#1f8f4e'; x.beginPath(); x.arc(hx, hy - r * 0.1, r, Math.PI, 0); x.fill(); x.stroke(); x.fillRect(hx - r * 0.1, hy - r * 0.18, r * 1.3, r * 0.2);
    x.fillStyle = '#10142a'; x.beginPath(); x.arc(hx - r * 0.35, hy + r * 0.2, r * 0.1, 0, 7); x.arc(hx + r * 0.35, hy + r * 0.2, r * 0.1, 0, 7); x.fill(); }
  // gloves
  const gx = X + side * size * 0.35 * e, gy = ground - lift - size * (0.9 - 0.25 * e * Math.abs(side));
  x.fillStyle = '#ffd84a'; x.strokeStyle = '#10142a'; x.lineWidth = Math.max(1.5, size * 0.012); [-1, 1].forEach(k => { x.beginPath(); x.arc(gx + k * size * 0.07 * (side ? 0.4 : 1), gy + k * size * 0.04 * Math.abs(side), size * 0.045, 0, 7); x.fill(); x.stroke(); });
}
export function soccer(x, X, Y, r) {
  x.fillStyle = '#fff'; x.strokeStyle = '#10142a'; x.lineWidth = Math.max(1.5, r * 0.12); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.stroke();
  x.fillStyle = '#10142a'; x.beginPath(); x.arc(X, Y, r * 0.3, 0, 7); x.fill(); for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5 - 1.57; x.beginPath(); x.arc(X + Math.cos(a) * r * 0.78, Y + Math.sin(a) * r * 0.78, r * 0.2, 0, 7); x.fill(); }
}
export function spear(x, X, Y, ang, len) { x.save(); x.translate(X, Y); x.rotate(-ang); x.strokeStyle = '#10142a'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(-len / 2, 0); x.lineTo(len / 2, 0); x.stroke(); x.strokeStyle = '#e8e2d0'; x.lineWidth = 2.5; x.stroke(); x.fillStyle = '#c9ced8'; x.beginPath(); x.moveTo(len / 2 + 6, 0); x.lineTo(len / 2 - 2, -3); x.lineTo(len / 2 - 2, 3); x.fill(); x.restore(); x.lineCap = 'butt'; }
// Blender stills (tools/clips/medals.py): the diving hall, the ice from above, the slope from above. Code-drawn until loaded.
export function pool(x, w, h, wy) { const g = x.createLinearGradient(0, 0, 0, wy); g.addColorStop(0, '#0b1638'); g.addColorStop(1, '#2a4a80'); x.fillStyle = g; x.fillRect(0, 0, w, wy); const im = art('aquatic'); if (im) { const H = Math.max((w * im.height) / im.width, wy / 0.66), W = (H * im.width) / im.height; x.drawImage(im, (w - W) / 2, wy - H * 0.66, W, H); } const p = x.createLinearGradient(0, wy, 0, h); p.addColorStop(0, '#2fb4ff'); p.addColorStop(1, '#0e5fa8'); x.fillStyle = p; x.fillRect(0, wy, w, h - wy); x.fillStyle = '#ffffff55'; for (let i = 0; i < 8; i++) x.fillRect((i * w) / 8 + 6, wy + 6, w / 16, 3); }
export function splash(x, X, wy, size, q) {
  if (q > 1) return; x.globalAlpha = 1 - q * 0.8; x.fillStyle = '#e8f6ff';
  for (let i = -3; i <= 3; i++) { const hh = size * (1.6 - Math.abs(i) * 0.3) * Math.sin(Math.min(1, q * 1.6) * Math.PI); x.beginPath(); x.ellipse(X + i * size * 0.28, wy - hh / 2, size * 0.12, Math.max(1, hh / 2), 0, 0, 7); x.fill(); }
  x.beginPath(); x.ellipse(X, wy, size * (0.6 + q), size * 0.15, 0, 0, 7); x.fill(); x.globalAlpha = 1;
}
export function iceSheet(x, w, h) {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e7f1fb'); g.addColorStop(1, '#cfe0f0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const im = art('ice'); if (im) cover(x, im, w, h);
  const X = v => w / 2 + v * w * 0.62, Y = v => h * 0.92 - ((v + 0.1) / 1.5) * h * 0.86, R = 0.24 * w * 0.62;
  [[1, '#2f8cffdd'], [0.66, '#f4f9ffdd'], [0.33, '#e8443add'], [0.1, '#f4f9ff']].forEach(([k, c]) => { x.fillStyle = c; x.beginPath(); x.ellipse(X(0), Y(1), R * k, R * k * 0.86 * (h * 0.86 / 1.5) / (w * 0.62), 0, 0, 7); x.fill(); });
  x.strokeStyle = '#10142a55'; x.lineWidth = 2; x.beginPath(); x.ellipse(X(0), Y(1), R, R * 0.86 * (h * 0.86 / 1.5) / (w * 0.62), 0, 0, 7); x.stroke();
  x.strokeStyle = '#10142a33'; x.lineWidth = 2; x.beginPath(); x.moveTo(X(0), 0); x.lineTo(X(0), h); x.stroke();
  x.strokeStyle = '#e8443a88'; x.beginPath(); x.moveTo(0, Y(0.1)); x.lineTo(w, Y(0.1)); x.stroke();
}
export function stone(x, X, Y, r, c) { x.fillStyle = '#0003'; x.beginPath(); x.arc(X + 2, Y + 3, r, 0, 7); x.fill(); x.fillStyle = '#8a93a8'; x.strokeStyle = '#10142a'; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.stroke(); x.fillStyle = c; x.beginPath(); x.arc(X, Y, r * 0.55, 0, 7); x.fill(); x.fillStyle = '#ffffff88'; x.fillRect(X - r * 0.5, Y - r * 0.12, r, r * 0.24); }
export function flagPair(x, X, Y, gap, c, k = 1) { [-1, 1].forEach(s => { const fx = X + (s * gap) / 2; x.fillStyle = '#0002'; x.beginPath(); x.ellipse(fx + 3 * k, Y, 5 * k, 2 * k, 0, 0, 7); x.fill(); x.strokeStyle = '#10142a'; x.lineWidth = 3 * k; x.beginPath(); x.moveTo(fx, Y); x.lineTo(fx, Y - 22 * k); x.stroke(); x.fillStyle = c; x.beginPath(); x.moveTo(fx, Y - 22 * k); x.lineTo(fx + s * 14 * k, Y - 17 * k); x.lineTo(fx, Y - 12 * k); x.fill(); x.strokeStyle = '#10142a'; x.lineWidth = 1.5 * k; x.stroke(); }); }
export function skier(x, X, Y, s, lean, face, color) {
  x.save(); x.translate(X, Y); x.rotate(Math.max(-0.5, Math.min(0.5, lean)));
  x.strokeStyle = '#10142a'; x.lineWidth = s * 0.09; x.lineCap = 'round'; [-1, 1].forEach(k => { x.beginPath(); x.moveTo(k * s * 0.16, -s * 0.5); x.lineTo(k * s * 0.16, s * 0.5); x.stroke(); });
  x.fillStyle = color || '#2f8cff'; x.beginPath(); x.ellipse(0, s * 0.05, s * 0.26, s * 0.2, 0, 0, 7); x.fill(); x.stroke();
  x.restore(); x.lineCap = 'butt';
  if (face) x.drawImage(face, X - s * 0.32, Y - s * 0.5, s * 0.64, s * 0.64); else { x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(X, Y - s * 0.18, s * 0.24, 0, 7); x.fill(); }
}
export function barbell(x, X, Y, len, tilt, plates) {
  x.save(); x.translate(X, Y); x.rotate(tilt);
  x.strokeStyle = '#10142a'; x.lineWidth = 9; x.beginPath(); x.moveTo(-len / 2, 0); x.lineTo(len / 2, 0); x.stroke(); x.strokeStyle = '#c9ced8'; x.lineWidth = 5; x.stroke();
  const cs = ['#e8443a', '#2f8cff', '#ffd84a', '#5be37d'];
  for (let i = 0; i < Math.min(4, plates); i++) [-1, 1].forEach(s => { const px = s * (len / 2 - 8 - i * 11); x.fillStyle = cs[i]; x.strokeStyle = '#10142a'; x.lineWidth = 2; x.fillRect(px - 5, -22 - i * 2, 10, 44 + i * 4); x.strokeRect(px - 5, -22 - i * 2, 10, 44 + i * 4); });
  x.restore();
}
