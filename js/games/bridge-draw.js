// Bridge Out's drawing, shared by the TV and the phone: the gap (Blender stills in art/bridge/, drawn once into a still
// layer), the pieces, the bolts and the truck. A view `T` places the grid: U pixels a square, (ox, oy) where the left
// end of the road sits.
import { KINDS, TRUCKS, FLOOR, BASE, STEP, LOOSE, joints, isFixed } from './bridge-kit.js';
const ART = {}, wait = new Set(); let artN = 0;
export const artCount = () => artN;
export const onArt = fn => { wait.add(fn); return () => wait.delete(fn); };
export function art(name) {
  if (typeof Image === 'undefined') return null;
  const a = ART[name] || (ART[name] = { im: new Image(), ok: false });
  if (!a.im.src) { a.im.onload = () => { a.ok = true; artN++; wait.forEach(f => f()); }; a.im.src = new URL(`../../art/${name === 'splash' ? 'thinice' : 'bridge'}/${name}.webp?v=1`, import.meta.url).href; }
  return a.ok ? a.im : null;
}
const SKY = { valley: ['#6fb7e8', '#d9efd8', '#2f7fae'], canyon: ['#e88a4a', '#ffd9a0', '#3c7f8c'], gorge: ['#22365e', '#7f9cc4', '#1d4566'] };
const ROCK = { valley: '#6d7a5c', canyon: '#a9583a', gorge: '#56617a' };
export function fit(L, w, h, up = 3.3, down = 4.5, side = 1.7) {
  const U = Math.min(w / (L.W + side * 2), h / (up + down));
  return { U, ox: (w - L.W * U) / 2, oy: h - down * U };   // spare height is sky, never water
}
const X = (T, x) => T.ox + x * T.U, Y = (T, y) => T.oy - y * T.U;

// Everything that doesn't move: sky and hills, the water, both banks, rocks in the gap, posts and the bolts in them.
export function still(x, L, T, w, h, plain) {
  const c = SKY[L.scene], bg = plain ? null : art('bg-' + L.scene), g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (bg) { const k = Math.max(w / bg.width, h / bg.height); x.drawImage(bg, (w - bg.width * k) / 2, (h - bg.height * k) * 0.6, bg.width * k, bg.height * k); }
  const wy = Y(T, FLOOR + 0.35); { const q = x.createLinearGradient(0, wy, 0, h); q.addColorStop(0, c[2]); q.addColorStop(1, '#0d2438'); x.fillStyle = q; x.fillRect(0, wy, w, h - wy); x.fillStyle = '#ffffff55'; x.fillRect(0, wy, w, Math.max(1, T.U * 0.03)); }
  const bank = art('bank-' + L.scene), bh = Math.max(T.U * 5.2, h - T.oy + T.U * 0.5);
  for (const s of [0, 1]) {
    const edge = X(T, s ? L.W : 0);
    if (bank) { const k = (T.U * 5.2) / (bank.height * 0.9), W = bank.width * k, top = T.oy - bank.height * 0.1 * k; x.save(); if (s) { x.translate(edge, 0); x.scale(-1, 1); x.translate(-edge, 0); }
      // The cliff's own edge once, then its inside flipped back and forth, so no joint shows.
      x.drawImage(bank, edge - W, top, W, bank.height * k); const c = 0.86, cw = W * c;
      for (let e = edge - W, i = 0; e > edge - (s ? w - edge : edge) - 1 && W > 4; e -= cw, i++) { x.save(); x.translate(e, 0); if (i % 2) x.translate(-cw, 0); else x.scale(-1, 1); x.drawImage(bank, 0, 0, bank.width * c, bank.height, 0, top, cw + 0.6, bank.height * k); x.restore(); }
      x.restore(); if (top + bank.height * k < h) { x.fillStyle = '#1a1a22'; x.fillRect(s ? edge : 0, top + bank.height * k - 1, s ? w - edge : edge, h); } }
    else { x.fillStyle = ROCK[L.scene]; x.fillRect(s ? edge : 0, T.oy, s ? w - edge : edge, bh); }
    x.fillStyle = '#3b3f4a'; const rh = T.U * 0.17; x.fillRect(s ? edge : 0, T.oy, s ? w - edge : edge, rh); x.fillStyle = '#ffffff2e'; x.fillRect(s ? edge : 0, T.oy, s ? w - edge : edge, Math.max(1, rh * 0.18));
  }
  for (const [px, top] of L.pier || []) {
    const im = art('pier-' + L.scene), H = (top - FLOOR + 0.5) * T.U, W = T.U * 1.3;
    if (im) x.drawImage(im, X(T, px) - W / 2, Y(T, top) - T.U * 0.06, W, H + T.U * 0.06);
    else { x.fillStyle = ROCK[L.scene]; x.beginPath(); x.moveTo(X(T, px) - T.U * 0.3, Y(T, top)); x.lineTo(X(T, px) + T.U * 0.3, Y(T, top)); x.lineTo(X(T, px) + T.U * 0.6, Y(T, top) + H); x.lineTo(X(T, px) - T.U * 0.6, Y(T, top) + H); x.fill(); }
  }
  for (const [px, top] of L.post || []) {
    const im = art('post'), W = T.U * 0.5, H = (top + 0.25) * T.U;
    if (im) x.drawImage(im, X(T, px) - W / 2, Y(T, top + 0.25), W, H); else { x.fillStyle = '#5a6272'; x.fillRect(X(T, px) - T.U * 0.09, Y(T, top + 0.15), T.U * 0.18, H); }
  }
}
// Bars and bolts ready at the size they are drawn, so the TV copies pixels instead of shrinking a picture every frame.
const READY = new Map();
function ready(key, w, h, paint) {
  let c = READY.get(key); if (c) return c; if (READY.size > 400) READY.clear();
  c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); paint(c.getContext('2d'), c.width, c.height); READY.set(key, c); return c;
}
// One piece from (ax, ay) to (bx, by), in pixels. load (phone only) puts a badge on its middle: ✓ fine, ! working hard, ✕ about to snap, a dash on a cable that pulls nothing.
export function piece(x, k, ax, ay, bx, by, U, load = null) {
  const dx = bx - ax, dy = by - ay, l = Math.sqrt(dx * dx + dy * dy) || 1, th = U * { road: 0.17, wood: 0.2, steel: 0.17, cable: 0.07 }[k];
  if (k === 'cable') { x.strokeStyle = '#11151f'; x.lineWidth = Math.max(3, th * 1.7); x.lineCap = 'round'; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.strokeStyle = '#d9dfe8'; x.lineWidth = Math.max(1.5, th * 0.9); x.stroke(); }
  else {
    const im = art(k);
    x.save(); x.translate(ax, ay); x.rotate(Math.atan2(dy, dx));
    const top = k === 'road' ? -th * 0.05 : -th / 2;
    if (k !== 'road') { x.fillStyle = '#11151f'; x.fillRect(0, top - 1.5, l, th + 3); }   // a dark edge, so wood shows against the canyon
    if (im) { const q = Math.max(0.5, Math.round((l / U) * 4) / 4), z = (x.getTransform?.().a || 1) === 1 ? 1 : 2.5; x.drawImage(ready(`${k}|${q}|${U.toFixed(1)}|${z}`, q * U * z, th * z, (c, w, h) => c.drawImage(im, 0, 0, im.width * Math.min(1, q / 3), im.height, 0, 0, w, h)), 0, top, l, th); }
    else { x.fillStyle = { road: '#4a4f5c', wood: '#c98a4b', steel: '#8fa1b8' }[k]; x.fillRect(0, top, l, th); x.strokeStyle = '#1b1410'; x.lineWidth = Math.max(1, U * 0.018); x.strokeRect(0, top, l, th); }
    x.restore();
  }
  if (load !== null) {
    const slack = k === 'cable' && load < SLACK, r = Math.max(9, U * 0.2), mx = ax + dx / 2, my = ay + dy / 2;
    x.fillStyle = '#10142a'; x.beginPath(); x.arc(mx, my, r + 2, 0, 7); x.fill(); x.fillStyle = slack ? '#aeb7c4' : heat(load); x.beginPath(); x.arc(mx, my, r, 0, 7); x.fill();
    x.fillStyle = load > RED ? '#fff' : '#10142a'; x.font = `900 ${Math.round(r * 1.5)}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(slack ? '–' : load > RED ? '✕' : load > GREEN ? '!' : '✓', mx, my + r * 0.1);
  }
}
export const SLACK = 0.03;
export const GREEN = LOOSE, RED = 0.92;
export const heat = v => (v > RED ? '#ff3b30' : v > GREEN ? '#ffc21a' : '#3ddc6f');
export function bolt(x, px, py, r, col = '#e9edf4', ring = '#11151f') {
  const s = r * 2.6 + 2, c = ready(`bolt|${col}|${r.toFixed(1)}`, s * 2.5, s * 2.5, (q, w) => { const k = 2.5; q.translate(w / 2, w / 2); q.scale(k, k); q.fillStyle = ring; q.beginPath(); q.arc(0, 0, r * 1.3, 0, 7); q.fill(); q.fillStyle = col; q.beginPath(); HEX.forEach((h, i) => q[i ? 'lineTo' : 'moveTo'](h[0] * r, h[1] * r)); q.fill(); });
  x.drawImage(c, px - s / 2, py - s / 2, s, s);
}
const HEX = Array.from({ length: 6 }, (_, i) => [Math.cos((i * Math.PI) / 3), Math.sin((i * Math.PI) / 3)]);
// The bridge as it was built (phone, blueprints).
// lone: joints with nothing under them yet, ringed by the phone, so the planks beside them don't need a ✕ as well.
export function built(x, L, T, ms, load = null, lone = []) {
  const n = L.W / STEP; for (let i = 0; i < n; i++) piece(x, 'road', X(T, i * STEP), T.oy, X(T, (i + 1) * STEP), T.oy, T.U, load && load[i] > RED && !lone.some(q => q[0] === i * STEP || q[0] === (i + 1) * STEP) ? load[i] : null);
  ms.forEach((m, i) => piece(x, m[4], X(T, m[0]), Y(T, m[1]), X(T, m[2]), Y(T, m[3]), T.U, load ? load[n + i] : null));
  joints(L, ms).concat(L.fix).forEach(([a, b]) => bolt(x, X(T, a), Y(T, b), T.U * (load ? 0.11 : 0.075), isFixed(L, a, b) ? '#ffd84a' : '#e9edf4'));
}
// The bridge as it stands in a run (TV): bent, and with broken pieces hanging in two halves from their ends.
export function standing(x, T, R) {
  for (let i = 0; i < R.m; i++) {
    const k = R.all[i][4], ax = X(T, R.x[R.a[i]]), ay = Y(T, R.y[R.a[i]]), bx = X(T, R.x[R.b[i]]), by = Y(T, R.y[R.b[i]]);
    if (!R.dead[i]) { piece(x, k, ax, ay, bx, by, T.U); if (R.s[i] > 0.86) { x.globalAlpha = Math.min(1, (R.s[i] - 0.86) * 7); x.strokeStyle = '#ff3b30'; x.lineWidth = T.U * 0.09; x.lineCap = 'round'; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.globalAlpha = 1; } continue; }
    const q = Math.min(1, (R.frame - R.diedAt[i]) / 26), h = (R.l0[i] / 2) * T.U, dx = bx - ax, dy = by - ay, l = Math.sqrt(dx * dx + dy * dy) || 1;
    for (const [px, py, s] of [[ax, ay, 1], [bx, by, -1]]) { let ux = (s * dx / l) * (1 - q), uy = (s * dy / l) * (1 - q) + q; const n = Math.sqrt(ux * ux + uy * uy) || 1; ux /= n; uy /= n; piece(x, k, px, py, px + ux * h, py + uy * h, T.U); }
  }
  for (let i = 0; i < R.n; i++) bolt(x, X(T, R.x[i]), Y(T, R.y[i]), T.U * 0.06, R.w[i] ? '#e9edf4' : '#ffd84a');
}
// The truck from its two wheels (f front, r rear, on the road's surface).
export function truck(x, T, kind, f, r, roll) {
  const ax = X(T, r[0]), ay = Y(T, r[1]), bx = X(T, f[0]), by = Y(T, f[1]), U = T.U, im = art('truck-' + kind), wh = art('wheel'), R = U * 0.2;
  x.save(); x.translate((ax + bx) / 2, (ay + by) / 2); x.rotate(Math.atan2(by - ay, bx - ax));
  if (im) { const W = U * 2.05, H = (W * im.height) / im.width; x.drawImage(im, -W / 2, -H - R * 0.45, W, H); }
  else { x.fillStyle = { icecream: '#fff2f6', delivery: '#c98a4b', fire: '#d8352c', mixer: '#ffb02e' }[kind]; x.fillRect(-U * 0.85, -U * 1.15, U * 1.15, U * 0.95); x.fillStyle = '#4b88c9'; x.fillRect(U * 0.33, -U * 0.85, U * 0.5, U * 0.65); x.font = `${Math.round(U * 0.55)}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(TRUCKS[kind].icon, -U * 0.28, -U * 0.7); }
  for (const s of [-1, 1]) { x.save(); x.translate((s * BASE * U) / 2, -R); x.rotate(roll); if (wh) x.drawImage(wh, -R, -R, R * 2, R * 2); else { x.fillStyle = '#15171d'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); x.fillStyle = '#c9ced8'; x.fillRect(-R * 0.5, -R * 0.12, R, R * 0.24); x.fillRect(-R * 0.12, -R * 0.5, R * 0.24, R); } x.restore(); }
  x.restore();
}
export const place = (T, x, y) => [X(T, x), Y(T, y)];
export const pieceName = k => KINDS[k].name;
