// The live 3D shoot-out's rules, apart from the drawing (js/games/medals-3d.js) so a test can run them without a screen.
import { CARD, warp } from './medals-cam.js';

// How wide the 3D picture is drawn. It starts at the first size (the second in Smooth mode) and drops a size when the
// TV can't keep up; if the smallest is still too slow, the pictures take over.
export const SIZES = [1280, 960, 640];
export const WANT = 45, LEAST = 30;   // frames a second: below WANT try a smaller picture, below LEAST at the smallest give up
export const fresh = lite => ({ i: lite ? 1 : 0, bad: 0, stop: false });
// Once a second: what this second's frame rate means. A single bad second at the smallest size is forgiven.
export function govern(g, fps) {
  const last = g.i >= SIZES.length - 1;
  if (fps < WANT && !last) return { i: g.i + 1, bad: 0, stop: false };
  if (fps < LEAST) return { ...g, bad: g.bad + 1, stop: g.bad + 1 >= 2 };
  return { ...g, bad: 0 };
}
// The replay's clock for 3D. The same as the picture replay up to the winner's goal; then the camera stays with the
// winner under the card, so the kicks after it start when the card goes (0.7 s later than in the pictures, out of the
// 2.5 s the last picture is held anyway).
export function clock3(rp, real, end) {
  const W = warp(rp, real); let tt = W.tt;
  if (rp.fx != null) { const b = rp.fx + (rp.post ?? 0), over = CARD * (rp.sl || 0.25); if (W.mode === 'card') tt = b - 1e-4; else if (W.after) tt = W.tt - over; }
  if (W.mode === 'run' && tt >= end) return { tt: end - 1e-4, mode: 'end', q: tt - end };
  return { tt, mode: W.mode, q: W.q || 0 };
}
