// The pictures of Draw What I Say (26 Dec, Tom: "Should all the pics be that basic? Just some random, basic shapes").
// Each picture is a small scene put together from parts: a character, what it stands on, what it wears, and later in the
// game something in its hand and something in the sky. "A cross-eyed robot in a chef's hat, riding a donut" gives a
// describer something to say, and a finger can still copy it. Thousands of combinations, in the drawing pad's own colors.
// A part is { art, x, y, r, c, v }: which part, where, how big, its color, and a number that settles its small choices.
// ART[art](part) gives lines as [color, width, points] on the pad's 256 x 256 grid (js/games/sketch.js COLORS, WIDTHS).
const TAU = Math.PI * 2, INK = 1, RED = 2, GOLD = 3, GREEN = 4, BLUE = 5, PURPLE = 6, BROWN = 7;
const arc = (cx, cy, rx, ry, a0, a1, n = 24) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); } return p; };
const oval = (cx, cy, rx, ry = rx, n = 28) => arc(cx, cy, rx, ry, 0, TAU, n);
const shut = (...xy) => [...xy, xy[0], xy[1]];
const dot = (x, y) => [x - 1, y, x + 1, y, x, y + 1, x, y - 1];
const wavy = (x0, x1, y, h, n) => { const p = []; for (let i = 0; i <= n * 6; i++) p.push(x0 + (x1 - x0) * i / (n * 6), y + Math.sin(i / 6 * TAU) * h); return p; };
const star = (x, y, r, k = 0.45) => shut(...Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * k : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }).flat());
// Eyes and mouth, a mood each: happy, surprised, grumpy, winking.
function face(x, y, r, v, c = INK) {
  const e = r * 0.36, ey = y - r * 0.12, m = y + r * 0.38, out = [];
  if (v % 4 === 3) out.push([c, 1, dot(x - e, ey)], [c, 1, [x + e - 6, ey, x + e + 6, ey]]); else out.push([c, 1, dot(x - e, ey)], [c, 1, dot(x + e, ey)]);
  if (v % 4 === 2) out.push([c, 0, [x - e - 7, ey - 12, x - e + 7, ey - 6]], [c, 0, [x + e + 7, ey - 12, x + e - 7, ey - 6]]);
  out.push([c, 1, v % 4 === 1 ? oval(x, m, r * 0.16, r * 0.18, 12) : v % 4 === 2 ? arc(x, m + r * 0.18, r * 0.32, r * 0.2, Math.PI, TAU, 10) : arc(x, m - r * 0.1, r * 0.36, r * 0.3, 0, Math.PI, 12)]);
  return out;
}
// Two arms: the right one (the picture's right) reaches up to whatever is held, at HAND.
const arms = (x, y, w, c) => [[c, 1, [x + w, y, 176, 122]], [c, 1, [x - w, y, x - w - 20, y + 16]]];
const legs = (x, y, c, d = 12) => [[c, 1, [x - d, y, x - d, 188, x - d - 9, 188]], [c, 1, [x + d, y, x + d, 188, x + d + 9, 188]]];
export const HAND = [178, 120], HEAD = [128, 84, 32];   // where things are held, and the head every hat fits: its middle and size

const WHO = {
  cat: ({ c, v }) => [[c, 1, oval(128, 84, 32)], [c, 1, [102, 65, 98, 38, 118, 54]], [c, 1, [154, 65, 158, 38, 138, 54]], ...face(128, 84, 32, v), [INK, 0, [108, 92, 84, 88]], [INK, 0, [108, 97, 84, 100]], [INK, 0, [148, 92, 172, 88]], [INK, 0, [148, 97, 172, 100]], [c, 1, oval(128, 146, 24, 30)], ...legs(128, 174, c), ...arms(128, 134, 23, c), [c, 1, [105, 160, 84, 164, 78, 148, 84, 136]]],
  robot: ({ c, v }) => [[c, 1, shut(98, 56, 158, 56, 158, 112, 98, 112)], ...face(128, 84, 32, v), [c, 1, shut(104, 120, 152, 120, 152, 172, 104, 172)], [RED, 1, dot(118, 134)], [GOLD, 1, dot(128, 134)], [GREEN, 1, dot(138, 134)], [INK, 0, [112, 154, 144, 154]], ...legs(128, 172, c), ...arms(128, 136, 24, c)],
  ghost: ({ c, v }) => [[c, 1, [...arc(128, 90, 38, 40, Math.PI, TAU), 166, 180, 153, 168, 141, 182, 128, 168, 115, 182, 103, 168, 90, 180, 90, 90]], ...face(128, 88, 32, v), [c, 1, [166, 130, 176, 122]], [c, 1, [90, 128, 74, 140]]],
  snowman: ({ c, v }) => [[INK, 1, oval(128, 84, 28)], ...face(128, 82, 28, v % 2 ? 0 : 3), [GOLD, 1, [128, 86, 146, 90, 128, 92]], [INK, 1, oval(128, 150, 38)], [INK, 1, dot(128, 136)], [INK, 1, dot(128, 152)], [INK, 1, dot(128, 168)], [c, 2, arc(128, 104, 24, 8, 0.1, Math.PI - 0.1, 10)], [BROWN, 1, [164, 138, 178, 120]], [BROWN, 1, [92, 138, 70, 122, 62, 128]], [BROWN, 1, [70, 122, 66, 112]]],
  penguin: ({ v }) => [[INK, 1, oval(128, 126, 40, 62)], [INK, 0, oval(128, 144, 26, 38)], ...face(128, 84, 28, v % 2 ? 2 : 0).slice(0, v % 2 ? 4 : 2), [GOLD, 1, shut(118, 92, 138, 92, 128, 104)], [INK, 1, [166, 112, 176, 122]], [INK, 1, [90, 112, 74, 146, 91, 140]], [GOLD, 1, [106, 188, 118, 184, 124, 190]], [GOLD, 1, [132, 190, 138, 184, 150, 188]]],
  octopus: ({ c, v }) => [[c, 1, arc(128, 92, 40, 42, Math.PI * 0.88, Math.PI * 2.12)], ...face(128, 88, 34, v), ...[-3, -1.6, -0.5, 0.6, 1.7].map((k, i) => [c, 1, [128 + k * 11, 108, 128 + k * 17, 150, 128 + k * 14 - 10, 172, 128 + k * 22, 186 - (i % 2) * 8]]), [c, 1, [160, 106, 172, 134, 178, 120]]],
  alien: ({ c, v }) => [[c, 1, oval(128, 84, 34, 30)], [INK, 1, oval(128, 78, 12, 13)], [INK, 1, dot(v % 2 ? 132 : 124, 80)], [INK, 1, arc(128, 96, 14, 8, 0, Math.PI, 10)], [c, 1, [118, 114, 106, 172, 150, 172, 138, 114]], ...legs(128, 172, c, 14), ...arms(128, 134, 14, c), ...(v % 3 ? [[GOLD, 1, oval(120, 156, 5, 5, 10)], [GOLD, 1, oval(136, 148, 5, 5, 10)]] : [])],
  frog: ({ v }) => [[GREEN, 1, oval(128, 92, 42, 26)], [GREEN, 1, oval(106, 62, 12, 12, 16)], [GREEN, 1, oval(150, 62, 12, 12, 16)], [INK, 1, dot(106, 62)], [INK, 1, dot(150, 62)], [INK, 1, v % 2 ? [102, 98, 128, 104, 154, 98] : arc(128, 90, 30, 16, 0.15, Math.PI - 0.15, 12)], ...(v % 3 === 0 ? [[RED, 1, [134, 104, 140, 122, 150, 118]]] : []), [GREEN, 1, oval(128, 148, 30, 30)], [GREEN, 1, [104, 166, 82, 188, 104, 188]], [GREEN, 1, [152, 166, 174, 188, 152, 188]], [GREEN, 1, [154, 134, 178, 120]], [GREEN, 1, [102, 134, 82, 148]]],
  bird: ({ c, v }) => [[c, 1, oval(128, 84, 28)], ...face(128, 82, 28, v % 2 ? 2 : 3).slice(0, v % 2 ? 4 : 2), [GOLD, 1, [152, 80, 176, 88, 152, 94]], [c, 1, oval(124, 140, 34, 30)], [c, 1, [104, 132, 116, 156, 136, 138]], [c, 1, [92, 134, 64, 122, 68, 140, 62, 152, 94, 148]], [c, 1, [154, 130, 178, 120]], [GOLD, 1, [118, 170, 118, 188, 108, 188]], [GOLD, 1, [134, 170, 134, 188, 144, 188]]],
  king: ({ c, v }) => [[INK, 1, oval(128, 84, 30)], ...face(128, 82, 30, v), [BROWN, 1, [100, 94, 106, 122, 118, 112, 128, 128, 138, 112, 150, 122, 156, 94]], [c, 1, [112, 118, 100, 174, 156, 174, 144, 118]], [GOLD, 1, [102, 160, 154, 160]], ...legs(128, 174, INK), ...arms(128, 136, 22, c)],
};
// What it wears. Every hat sits on HEAD.
const HAT = {
  tophat: () => [[INK, 1, shut(110, 14, 146, 14, 146, 50, 110, 50)], [INK, 1, [96, 50, 160, 50]], [RED, 1, [111, 42, 145, 42]]],
  crown: () => [[GOLD, 1, shut(102, 52, 98, 20, 114, 36, 128, 14, 142, 36, 158, 20, 154, 52)], [RED, 1, dot(128, 42)]],
  party: ({ c }) => [[c, 1, shut(106, 54, 128, 8, 150, 54)], [GOLD, 1, [113, 40, 143, 40]], [GOLD, 1, [119, 26, 137, 26]], [RED, 1, oval(128, 7, 5, 5, 10)]],
  chef: () => [[INK, 1, [108, 54, 108, 36, ...arc(106, 26, 12, 12, 1.8, 4.9, 8), ...arc(128, 18, 14, 12, 3.4, 6, 8), ...arc(150, 26, 12, 12, 4.5, 7.6, 8), 148, 36, 148, 54, 108, 54]]],
  propeller: ({ c }) => [[c, 1, [...arc(128, 54, 28, 24, Math.PI, TAU, 14), 100, 54]], [INK, 1, [128, 30, 128, 18]], [GOLD, 1, oval(113, 15, 14, 5, 14)], [GOLD, 1, oval(143, 15, 14, 5, 14)]],
  flowerpot: () => [[BROWN, 1, shut(108, 52, 104, 30, 152, 30, 148, 52)], [GREEN, 1, [128, 30, 128, 18]], [RED, 1, oval(128, 10, 8, 8, 14)]],
  antennas: () => [[INK, 1, [116, 54, 104, 22]], [INK, 1, [140, 54, 152, 22]], [RED, 1, oval(102, 17, 6, 6, 12)], [RED, 1, oval(154, 17, 6, 6, 12)]],
  wizard: () => [[PURPLE, 1, [104, 52, 124, 24, 148, 8, 142, 28, 152, 52]], [PURPLE, 1, oval(128, 53, 36, 6, 18)], [GOLD, 0, star(129, 38, 8)]],
};
// What it rides or stands on: from about y = 190 down.
const RIDE = {
  skateboard: ({ c }) => [[c, 1, [72, 188, 84, 198, 172, 198, 184, 188]], [INK, 1, oval(98, 210, 9, 9, 14)], [INK, 1, oval(158, 210, 9, 9, 14)]],
  boat: ({ c }) => [[c, 1, shut(62, 192, 194, 192, 172, 222, 84, 222)], [BLUE, 1, wavy(28, 228, 232, 6, 5)]],
  donut: ({ c }) => [[BROWN, 1, oval(128, 218, 58, 28)], [BROWN, 1, oval(128, 214, 18, 8, 16)], [c, 1, [92, 208, 98, 214]], [GOLD, 1, [156, 206, 164, 210]], [GREEN, 1, [104, 228, 112, 232]], [BLUE, 1, [146, 230, 152, 224]]],
  books: () => [[RED, 1, shut(80, 192, 176, 192, 176, 206, 80, 206)], [GREEN, 1, shut(70, 206, 166, 206, 166, 220, 70, 220)], [BLUE, 1, shut(86, 220, 186, 220, 186, 234, 86, 234)]],
  bathtub: () => [[BLUE, 1, [60, 178, 66, 220, 84, 232, 172, 232, 190, 220, 196, 178]], [BLUE, 1, [52, 178, 204, 178]], [INK, 0, oval(80, 168, 8, 8, 12)], [INK, 0, oval(176, 166, 10, 10, 12)], [INK, 0, oval(96, 170, 6, 6, 12)], [INK, 1, [90, 233, 84, 242]], [INK, 1, [166, 233, 172, 242]]],
  hill: ({ v }) => [[GREEN, 1, arc(128, 262, 112, 72, Math.PI * 1.06, Math.PI * 1.94)], ...(v % 2 ? [[RED, 1, oval(70, 208, 6, 6, 10)], [GREEN, 0, [70, 214, 70, 226]]] : [[GREEN, 0, [180, 212, 184, 200]], [GREEN, 0, [188, 214, 194, 204]]])],
  present: ({ c }) => [[c, 1, shut(80, 194, 176, 194, 176, 242, 80, 242)], [GOLD, 1, [128, 194, 128, 242]], [GOLD, 1, [80, 216, 176, 216]]],
  cloud: () => [[BLUE, 1, [...arc(82, 216, 24, 18, 1.5, 4.9, 10), ...arc(116, 204, 24, 16, 3.5, 5.9, 10), ...arc(152, 206, 22, 14, 3.9, 6, 10), ...arc(178, 218, 22, 16, 4.7, 7.8, 10), 84, 234]]],
  turtle: () => [[GREEN, 1, [...arc(124, 226, 58, 32, Math.PI, TAU, 18), 66, 226]], [GREEN, 0, [96, 200, 108, 224]], [GREEN, 0, [124, 194, 124, 224]], [GREEN, 0, [152, 200, 140, 224]], [BROWN, 1, oval(198, 214, 14, 11, 16)], [INK, 1, dot(202, 212)], [BROWN, 1, [84, 228, 84, 240]], [BROWN, 1, [160, 228, 160, 240]]],
};
// In its hand, at HAND, on the right of the picture.
const HELD = {
  balloon: ({ c, v }) => [[INK, 0, [178, 120, 186, 90, 196, 66]], [c, 1, oval(200, 44, 18, 22, 20)], ...(v % 2 ? [[INK, 0, [178, 120, 208, 100, 226, 94]], [GOLD, 1, oval(232, 76, 14, 18, 18)]] : [])],
  umbrella: ({ c }) => [[INK, 1, [178, 128, 196, 62]], [c, 1, [162, 66, ...arc(200, 66, 38, 34, Math.PI, TAU, 14), 226, 60, 213, 68, 200, 60, 187, 68, 174, 60, 162, 66]]],
  icecream: ({ c }) => [[BROWN, 1, shut(178, 122, 168, 88, 196, 88)], [c, 1, arc(182, 86, 16, 18, Math.PI, TAU, 12)], [RED, 1, oval(182, 62, 5, 5, 10)]],
  flag: ({ c }) => [[BROWN, 1, [178, 140, 178, 48]], [c, 1, [178, 50, 228, 60, 178, 82]]],
  fishing: ({ c }) => [[BROWN, 1, [172, 130, 222, 60]], [INK, 0, [222, 60, 226, 138]], [c, 1, oval(226, 152, 9, 14, 16)], [c, 1, [220, 164, 214, 176, 238, 176, 232, 164]], [INK, 1, dot(228, 146)]],
  pizza: () => [[GOLD, 1, shut(178, 120, 176, 70, 220, 92)], [RED, 1, oval(188, 86, 4, 4, 10)], [RED, 1, oval(200, 92, 4, 4, 10)], [BROWN, 2, [177, 68, 221, 90]]],
  flower: ({ c }) => [[GREEN, 1, [178, 130, 192, 84]], [GREEN, 1, [184, 108, 200, 104]], [GOLD, 1, oval(195, 72, 6, 6, 12)], ...[0, 1, 2, 3, 4].map(i => [c, 1, oval(195 + 15 * Math.cos(i * TAU / 5 - 1.57), 72 + 15 * Math.sin(i * TAU / 5 - 1.57), 7, 7, 12)])],
  sword: () => [[INK, 1, [180, 118, 216, 56]], [GOLD, 1, [174, 104, 194, 116]], [BROWN, 1, [180, 118, 174, 130]]],
  teddy: () => [[BROWN, 1, oval(204, 104, 14, 14, 18)], [BROWN, 1, oval(193, 90, 5, 5, 10)], [BROWN, 1, oval(215, 90, 5, 5, 10)], [INK, 1, dot(199, 102)], [INK, 1, dot(209, 102)], [BROWN, 1, oval(204, 134, 13, 15, 18)]],
};
// In the sky, on the left.
const SKY = {
  sun: () => [[GOLD, 1, oval(44, 44, 17)], ...Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8; return [GOLD, 1, [44 + 24 * Math.cos(a), 44 + 24 * Math.sin(a), 44 + 34 * Math.cos(a), 44 + 34 * Math.sin(a)]]; })],
  moon: () => [[GOLD, 1, [...arc(44, 44, 24, 24, 0.9, 5.4, 18), ...arc(56, 40, 17, 19, 5.1, 1.2, 14)]], [GOLD, 0, star(76, 20, 7)], [GOLD, 0, star(24, 88, 7)]],
  rain: ({ v }) => [[INK, 1, [...arc(30, 46, 14, 12, 1.5, 4.8, 8), ...arc(48, 32, 16, 13, 3.4, 6, 8), ...arc(66, 44, 14, 13, 4.6, 7.8, 8), 30, 58]], ...(v % 2 ? [[GOLD, 1, [52, 62, 42, 80, 54, 80, 42, 102]]] : [0, 1, 2].map(i => [BLUE, 1, [32 + i * 16, 68, 27 + i * 16, 84]]))],
  kite: ({ c }) => [[c, 1, shut(48, 14, 70, 40, 48, 74, 28, 40)], [c, 0, [48, 14, 48, 74]], [c, 0, [28, 40, 70, 40]], [INK, 0, [48, 74, 56, 88, 44, 98, 54, 112]]],
  planet: ({ c }) => [[c, 1, oval(46, 46, 20)], [GOLD, 1, arc(46, 46, 36, 10, -0.6, Math.PI + 0.6, 18)]],
  rainbow: () => [[RED, 1, arc(50, 78, 42, 46, Math.PI, TAU)], [GOLD, 1, arc(50, 78, 32, 35, Math.PI, TAU)], [BLUE, 1, arc(50, 78, 22, 24, Math.PI, TAU)]],
  ufo: ({ c }) => [[c, 1, oval(48, 48, 34, 10)], [INK, 1, arc(48, 42, 16, 18, Math.PI, TAU, 12)], [GOLD, 0, [32, 60, 22, 90]], [GOLD, 0, [64, 60, 74, 90]]],
  birds: () => [[24, 34], [58, 22], [50, 60]].map(([x, y]) => [INK, 1, [...arc(x - 9, y, 9, 8, Math.PI * 1.1, TAU, 8), ...arc(x + 9, y, 9, 8, Math.PI, Math.PI * 1.9, 8)]]),
};
export const PARTS = { who: Object.keys(WHO), ride: Object.keys(RIDE), hat: Object.keys(HAT), held: Object.keys(HELD), sky: Object.keys(SKY) };
export const ART = { ...WHO, ...RIDE, ...HAT, ...HELD, ...SKY };
const NO_HAT = { king: ['crown'] };   // the king keeps his crown

// n parts, 3 to 5: who, on what and in which hat; then something held; then something in the sky. `past`: parts already
// drawn this game, so ten players see ten different scenes.
export function makeScene(rnd, n, past = []) {
  const any = l => l[Math.floor(rnd() * l.length)], fresh = l => { const f = l.filter(x => !past.includes(x)); return any(f.length ? f : l); };
  const color = () => 2 + Math.floor(rnd() * 5), part = art => ({ art, c: color(), v: Math.floor(rnd() * 12) });
  const who = fresh(PARTS.who), out = [part(who), part(fresh(PARTS.ride)), part(NO_HAT[who] ? any(NO_HAT[who]) : fresh(PARTS.hat))];
  if (n >= 4) out.push(part(fresh(PARTS.held)));
  if (n >= 5) out.push(part(fresh(PARTS.sky)));
  return out;
}
