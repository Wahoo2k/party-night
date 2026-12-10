// What a bot draws. Bots used to scribble; now they have a small sketchbook of simple things they can actually draw,
// and they draw the one that fits the words they were given ("a cat in a tuxedo" gets the cat). Anything they have
// no drawing for still gets a scribble. Strokes are {c: color index, w: width index, p: [x, y, …]} on a 0-255 square.
const circle = (cx, cy, r, n = 18, a0 = 0, a1 = Math.PI * 2) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(cx + r * Math.cos(a), cy + r * Math.sin(a)); } return p; };
const S = (c, p, w = 1) => ({ c, w, p });
// colors: 1 ink, 2 red, 3 orange, 4 green, 5 blue, 6 purple, 7 brown
const face = (cx, cy, r) => [S(1, circle(cx - r * 0.35, cy - r * 0.15, 2, 4), 2), S(1, circle(cx + r * 0.35, cy - r * 0.15, 2, 4), 2), S(1, circle(cx, cy + r * 0.1, r * 0.4, 8, 0.2, Math.PI - 0.2))];
export const ART = {
  sun: () => [S(3, circle(128, 128, 46), 2), ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return S(3, [128 + 62 * Math.cos(a), 128 + 62 * Math.sin(a), 128 + 92 * Math.cos(a), 128 + 92 * Math.sin(a)]); })],
  moon: () => [S(3, circle(128, 128, 72), 2), S(3, circle(104, 104, 12, 8)), S(3, circle(150, 138, 16, 8)), S(3, circle(112, 160, 8, 8))],
  star: () => [S(3, Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; return [128 + 90 * Math.cos(a), 128 + 90 * Math.sin(a)]; }).flat(), 1)],
  heart: () => [S(2, [128, 200, 60, 130, 50, 90, 75, 62, 105, 62, 128, 92, 151, 62, 181, 62, 206, 90, 196, 130, 128, 200], 2)],
  house: () => [S(7, [60, 210, 60, 120, 196, 120, 196, 210, 60, 210]), S(2, [44, 124, 128, 50, 212, 124], 2), S(5, [112, 210, 112, 160, 144, 160, 144, 210]), S(5, [76, 136, 100, 136, 100, 158, 76, 158, 76, 136])],
  tree: () => [S(7, [118, 220, 118, 150, 138, 150, 138, 220], 2), S(4, circle(128, 105, 58), 2), S(4, circle(100, 120, 30)), S(4, circle(160, 118, 30))],
  flower: () => [S(4, [128, 230, 128, 140], 2), S(4, [128, 190, 160, 170]), ...Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return S(2, circle(128 + 34 * Math.cos(a), 100 + 34 * Math.sin(a), 20, 10)); }), S(3, circle(128, 100, 14, 10), 2)],
  fish: () => [S(5, [...circle(118, 128, 58, 16).map((v, i) => (i % 2 ? 128 + (v - 128) * 0.62 : v))], 2), S(5, [176, 128, 222, 92, 222, 164, 176, 128], 2), S(1, circle(92, 118, 3, 4), 2)],
  cat: () => [S(1, circle(128, 138, 62), 1), S(1, [78, 100, 72, 50, 108, 82]), S(1, [178, 100, 184, 50, 148, 82]), ...face(128, 138, 62), S(1, [70, 150, 30, 144]), S(1, [70, 160, 32, 170]), S(1, [186, 150, 226, 144]), S(1, [186, 160, 224, 170])],
  dog: () => [S(7, circle(128, 138, 58), 1), S(7, [76, 108, 52, 150, 74, 176], 2), S(7, [180, 108, 204, 150, 182, 176], 2), ...face(128, 138, 58), S(2, [120, 176, 128, 196, 136, 176])],
  car: () => [S(2, [30, 170, 30, 140, 70, 136, 96, 100, 164, 100, 190, 136, 226, 140, 226, 170, 30, 170], 2), S(1, circle(78, 176, 20, 12), 2), S(1, circle(178, 176, 20, 12), 2), S(5, [104, 110, 100, 134, 158, 134, 154, 110])],
  boat: () => [S(7, [40, 160, 70, 206, 186, 206, 216, 160, 40, 160], 2), S(1, [128, 160, 128, 50], 1), S(2, [128, 56, 196, 140, 128, 140]), S(5, [20, 220, 50, 212, 80, 220, 110, 212, 140, 220, 170, 212, 200, 220, 236, 212])],
  cloud: () => [S(5, circle(90, 140, 34)), S(5, circle(130, 116, 44)), S(5, circle(174, 140, 34)), S(5, [70, 170, 196, 170], 2)],
  rain: () => [...[S(5, circle(90, 100, 30)), S(5, circle(130, 82, 38)), S(5, circle(172, 100, 30))], ...[70, 105, 140, 175].map(x => S(5, [x, 150, x - 12, 190], 1)), ...[88, 123, 158].map(x => S(5, [x, 200, x - 12, 236], 1))],
  snowman: () => [S(1, circle(128, 190, 44)), S(1, circle(128, 118, 32)), S(1, circle(128, 66, 22)), S(3, [128, 66, 156, 72]), S(1, circle(120, 60, 2, 4), 2), S(1, circle(136, 60, 2, 4), 2), S(7, [96, 112, 54, 86]), S(7, [160, 112, 202, 86])],
  balloon: () => [S(2, circle(128, 100, 56).map((v, i) => (i % 2 ? 100 + (v - 100) * 1.15 : v)), 2), S(1, [128, 166, 122, 196, 134, 216, 124, 244])],
  mountain: () => [S(7, [20, 210, 96, 70, 140, 150, 172, 104, 236, 210, 20, 210], 2), S(1, [76, 106, 96, 124, 112, 100])],
  bird: () => [S(1, [50, 110, 88, 84, 128, 118, 168, 84, 206, 110], 2), S(1, [150, 170, 172, 154, 190, 172, 208, 154, 226, 170])],
  apple: () => [S(2, circle(128, 142, 60), 2), S(7, [128, 86, 136, 54], 2), S(4, [136, 62, 172, 46, 150, 76, 136, 62])],
  pizza: () => [S(3, [128, 40, 46, 210, 210, 210, 128, 40], 2), S(2, circle(120, 120, 10, 8), 2), S(2, circle(150, 170, 10, 8), 2), S(2, circle(96, 178, 10, 8), 2), S(7, [50, 216, 206, 216], 2)],
  cup: () => [S(5, [70, 80, 84, 210, 172, 210, 186, 80, 70, 80], 2), S(5, circle(196, 140, 30, 10, -Math.PI / 2, Math.PI / 2)), S(1, [104, 60, 98, 36]), S(1, [128, 60, 134, 36]), S(1, [152, 60, 146, 36])],
  ghost: () => [S(1, [70, 220, 70, 120, ...circle(128, 120, 58, 12, Math.PI, Math.PI * 2), 186, 220, 162, 200, 144, 220, 128, 200, 110, 220, 92, 200, 70, 220], 1), S(1, circle(108, 112, 6, 6), 2), S(1, circle(148, 112, 6, 6), 2), S(1, circle(128, 148, 10, 8))],
  person: () => [S(1, circle(128, 60, 26)), S(1, [128, 86, 128, 160], 1), S(1, [128, 104, 86, 134]), S(1, [128, 104, 170, 134]), S(1, [128, 160, 98, 226]), S(1, [128, 160, 158, 226])],
  crown: () => [S(3, [50, 190, 40, 90, 88, 140, 128, 70, 168, 140, 216, 90, 206, 190, 50, 190], 2), S(2, circle(128, 166, 8, 6), 2)],
  rocket: () => [S(5, [128, 30, 96, 110, 96, 190, 160, 190, 160, 110, 128, 30], 2), S(2, [96, 160, 62, 210, 96, 190]), S(2, [160, 160, 194, 210, 160, 190]), S(3, [112, 196, 128, 240, 144, 196]), S(1, circle(128, 110, 14, 10))],
  key: () => [S(3, circle(84, 128, 34), 2), S(3, [118, 128, 220, 128], 2), S(3, [186, 128, 186, 156]), S(3, [208, 128, 208, 150])],
};
// Words that mean one of the drawings above.
const ALIASES = { kitten: 'cat', tiger: 'cat', lion: 'cat', puppy: 'dog', wolf: 'dog', bear: 'dog', shark: 'fish', whale: 'fish', goldfish: 'fish', sunny: 'sun', beach: 'sun', night: 'moon', castle: 'house', home: 'house', cabin: 'house', igloo: 'house', forest: 'tree', garden: 'flower', rose: 'flower', bus: 'car', truck: 'car', taxi: 'car', convertible: 'car', ship: 'boat', pirate: 'boat', canoe: 'boat', sail: 'boat', storm: 'rain', thunder: 'rain', lightning: 'rain', umbrella: 'rain', snow: 'snowman', party: 'balloon', birthday: 'balloon', volcano: 'mountain', hill: 'mountain', duck: 'bird', chicken: 'bird', owl: 'bird', penguin: 'bird', pigeon: 'bird', fruit: 'apple', cheese: 'pizza', coffee: 'cup', tea: 'cup', mug: 'cup', drink: 'cup', haunted: 'ghost', spooky: 'ghost', zombie: 'ghost', vampire: 'ghost', king: 'crown', queen: 'crown', princess: 'crown', astronaut: 'rocket', alien: 'rocket', space: 'rocket', spaceship: 'rocket', man: 'person', woman: 'person', baby: 'person', wizard: 'person', ninja: 'person', chef: 'person', clown: 'person', knight: 'person', cowboy: 'person', superhero: 'person', grandma: 'person', love: 'heart', door: 'key', lock: 'key' };
// The drawing that fits these words, or null. The first word with a drawing wins, so "a cat on the moon" is a cat.
export function artFor(text) {
  for (const w of String(text || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/)) { const k = ART[w] ? w : ART[w.replace(/s$/, '')] ? w.replace(/s$/, '') : ALIASES[w] || ALIASES[w.replace(/s$/, '')]; if (k) return k; }
  return null;
}
// A bigger sketchbook (10 Dec, Tom chose "teach bots better drawings" for Sketch Telephone): the animals and things that
// turn up in prompts, drawn side-on with a few strokes each, so "a pig in a fancy hat" gets a pig and a hat.
const ell = (cx, cy, rx, ry, n = 18, a0 = 0, a1 = Math.PI * 2) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); } return p; };
const dot = (x, y) => S(1, circle(x, y, 3, 4), 2);
const legs4 = (c, y0 = 172, y1 = 214, xs = [82, 104, 140, 162]) => xs.map(x => S(c, [x, y0, x, y1], 2));
// A four-legged animal facing right: body, head, legs, eye; extras go on top.
const beast = (c, extra = [], o = {}) => { const hx = o.hx ?? 186, hy = o.hy ?? 112, hr = o.hr ?? 26; return [S(c, ell(122, 150, o.bw ?? 62, o.bh ?? 34), 2), S(c, circle(hx, hy, hr, 14), 2), ...legs4(c, 176, o.leg ?? 214), dot(hx + hr * 0.3, hy - hr * 0.2), ...extra]; };
Object.assign(ART, {
  pig: () => beast(2, [S(2, ell(210, 118, 9, 11, 10), 2), dot(208, 116), S(2, [168, 92, 172, 76, 182, 90]), S(2, [60, 140, 46, 132, 52, 124, 60, 132])]),
  cow: () => beast(1, [S(1, ell(104, 142, 14, 10, 10)), S(1, ell(140, 156, 12, 9, 10)), S(1, [172, 90, 164, 72]), S(1, [196, 88, 204, 70]), S(1, [62, 140, 48, 176])]),
  horse: () => [S(7, ell(118, 146, 58, 30), 2), S(7, [160, 130, 184, 82], 2), S(7, ell(200, 82, 22, 12, 12, -0.4, Math.PI * 2 - 0.4), 2), dot(204, 78), S(1, [170, 120, 176, 96, 180, 80]), S(7, [186, 70, 190, 58, 196, 70]), ...legs4(7, 170, 216, [80, 100, 138, 156]), S(1, [60, 136, 44, 150, 42, 176], 2)],
  unicorn: () => [...ART.horse(), S(3, [204, 72, 214, 40, 212, 74], 2)],
  giraffe: () => [S(3, ell(110, 160, 50, 26), 2), S(3, [146, 148, 186, 52], 2), S(3, ell(196, 46, 18, 10, 12), 2), dot(200, 42), S(7, [186, 36, 184, 24]), S(7, [196, 36, 198, 24]), ...legs4(3, 180, 222, [76, 96, 126, 146]), S(7, circle(100, 154, 6, 6), 2), S(7, circle(124, 162, 6, 6), 2), S(7, circle(164, 110, 5, 6), 2)],
  mummy: () => [S(1, circle(128, 60, 26)), S(1, [104, 50, 152, 56]), S(1, [104, 68, 152, 62]), dot(118, 60), dot(138, 60), S(1, [104, 90, 152, 90, 156, 160, 100, 160, 104, 90], 2), ...[106, 122, 138].map(y => S(1, [104, y, 154, y + 8])), S(1, [104, 100, 60, 110]), S(1, [152, 100, 196, 110]), S(1, [114, 160, 108, 228], 2), S(1, [142, 160, 148, 228], 2)],
  skateboard: () => [S(2, [30, 150, 50, 166, 206, 166, 226, 150], 2), S(1, circle(70, 184, 12, 8), 2), S(1, circle(186, 184, 12, 8), 2)],
  bathtub: () => [S(5, [30, 120, 226, 120, 210, 196, 46, 196, 30, 120], 2), S(5, [60, 196, 52, 220]), S(5, [196, 196, 204, 220]), S(5, circle(90, 104, 12, 8)), S(5, circle(120, 96, 16, 8)), S(5, circle(156, 104, 12, 8)), S(1, [200, 120, 200, 60, 224, 60])],
  goat: () => beast(1, [S(1, [176, 90, 164, 70, 150, 80]), S(1, [194, 88, 196, 66, 212, 72]), S(1, [190, 138, 186, 156, 194, 152])]),
  llama: () => beast(7, [S(7, [170, 140, 176, 70, 200, 70, 200, 92, 188, 96, 186, 140], 2), S(7, [180, 70, 176, 54]), S(7, [196, 70, 200, 54])], { hx: 190, hy: 80, hr: 12 }),
  moose: () => beast(7, [S(7, [176, 92, 160, 64, 150, 70, 156, 56, 140, 60]), S(7, [196, 90, 212, 62, 222, 70, 218, 54, 234, 56])]),
  kangaroo: () => [S(7, ell(124, 140, 40, 54), 2), S(7, circle(150, 72, 22, 14), 2), S(7, [146, 52, 140, 30, 154, 48]), dot(158, 68), S(7, [92, 176, 40, 220, 60, 222], 2), S(7, [120, 190, 112, 222, 140, 222], 2), S(7, [150, 120, 176, 132])],
  elephant: () => beast(5, [S(5, [208, 120, 222, 160, 214, 190, 204, 186], 2), S(5, ell(170, 112, 16, 24, 12), 1), S(5, [60, 146, 50, 170])], { bw: 70, bh: 44, hr: 30, leg: 222 }),
  mouse: () => [S(1, ell(120, 160, 46, 28), 2), S(1, circle(170, 146, 18, 12)), S(1, circle(162, 124, 10, 8)), S(1, circle(180, 126, 10, 8)), dot(176, 144), S(1, [74, 164, 40, 150, 24, 172, 40, 190], 1)],
  hamster: () => [S(3, circle(128, 140, 64), 2), S(3, circle(90, 86, 14, 8)), S(3, circle(166, 86, 14, 8)), ...face(128, 136, 50), S(1, [118, 150, 128, 156, 138, 150])],
  squirrel: () => [S(7, ell(130, 160, 36, 44), 2), S(7, circle(150, 104, 22, 12), 2), dot(158, 100), S(7, [152, 84, 150, 68, 162, 82]), S(7, [96, 180, 52, 150, 44, 96, 70, 60, 92, 90, 76, 130, 100, 170], 2)],
  raccoon: () => beast(1, [S(1, [168, 108, 210, 108], 2), S(1, [176, 90, 172, 76, 184, 88]), ...[52, 64, 76].map(x => S(1, [x, 132, x - 8, 150], 2)), S(1, [60, 138, 30, 152])]),
  monkey: () => [S(7, ell(128, 160, 40, 46), 2), S(7, circle(128, 92, 30, 14), 2), S(7, circle(92, 92, 10, 8)), S(7, circle(164, 92, 10, 8)), ...face(128, 94, 26), S(7, [168, 170, 210, 150, 214, 120, 196, 112], 1)],
  frog: () => [S(4, ell(128, 160, 70, 40), 2), S(4, circle(96, 112, 18, 10), 2), S(4, circle(160, 112, 18, 10), 2), dot(96, 112), dot(160, 112), S(1, ell(128, 168, 34, 10, 10, 0.1, Math.PI - 0.1)), S(4, [60, 190, 40, 214, 72, 210], 2), S(4, [196, 190, 216, 214, 184, 210], 2)],
  crocodile: () => [S(4, [20, 150, 70, 126, 160, 124, 236, 136, 236, 150, 160, 160, 70, 170, 20, 150], 2), S(1, [170, 140, 180, 132, 190, 140, 200, 132, 210, 140, 220, 132], 1), dot(176, 128), ...[80, 110, 140].map(x => S(4, [x, 166, x - 6, 190], 2))],
  dinosaur: () => [S(4, ell(110, 160, 58, 36), 2), S(4, [150, 140, 170, 70, 190, 60, 204, 70, 190, 82, 176, 150], 2), dot(190, 66), S(4, [52, 160, 14, 190], 2), ...legs4(4, 186, 222, [86, 128])],
  dragon: () => [...ART.dinosaur(), S(2, [110, 128, 90, 64, 132, 96, 150, 54, 140, 130], 2), S(3, [204, 70, 230, 62, 216, 78, 234, 86])],
  turtle: () => [S(4, ell(124, 150, 64, 46, 16, Math.PI, Math.PI * 2), 2), S(4, [60, 150, 188, 150], 2), S(4, circle(204, 138, 16, 10), 2), dot(208, 134), ...[84, 164].map(x => S(4, [x, 152, x, 176], 2)), S(4, [112, 112, 124, 128, 140, 112])],
  snail: () => [S(7, [50, 196, 210, 196, 214, 150], 2), S(3, [128, 150, ...circle(128, 150, 50, 24).slice(0, 2), ...Array.from({ length: 24 }, (_, i) => { const a = i * 0.5, r = 50 - i * 2; return [128 + r * Math.cos(a), 150 + r * Math.sin(a)]; }).flat()], 2), S(1, [206, 150, 200, 118]), S(1, [214, 150, 224, 120]), dot(200, 116)],
  worm: () => [S(2, [40, 170, 70, 140, 100, 170, 130, 140, 160, 170, 190, 140], 2), S(2, circle(204, 132, 16, 10), 2), dot(208, 128)],
  spider: () => [S(1, circle(128, 140, 34, 14), 2), S(1, circle(128, 96, 18, 10), 2), ...[-1, 1].flatMap(d => [0, 1, 2, 3].map(i => S(1, [128 + d * 30, 130 + i * 10, 128 + d * 70, 100 + i * 30, 128 + d * 90, 130 + i * 30]))), dot(122, 94), dot(134, 94)],
  octopus: () => [S(6, ell(128, 96, 54, 50), 2), dot(110, 100), dot(146, 100), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const x = 80 + i * 14; return S(6, [x, 136, x - 10, 170, x + 6, 200, x - 6, 232], 1); })],
  crab: () => [S(2, ell(128, 150, 54, 32), 2), S(2, [80, 132, 52, 96, 40, 70, 64, 80, 56, 96]), S(2, [176, 132, 204, 96, 216, 70, 192, 80, 200, 96]), ...[0, 1, 2].flatMap(i => [S(2, [86, 164 + i * 8, 50, 190 + i * 12]), S(2, [170, 164 + i * 8, 206, 190 + i * 12])]), dot(114, 132), dot(142, 132)],
  bee: () => [S(3, ell(128, 140, 60, 40), 2), ...[108, 132, 156].map(x => S(1, [x, 104, x, 176], 2)), S(5, ell(110, 92, 22, 30, 12)), S(5, ell(146, 92, 22, 30, 12)), dot(176, 132), S(1, [64, 140, 46, 140])],
  flamingo: () => [S(2, ell(118, 118, 46, 28), 2), S(2, [156, 108, 170, 70, 150, 50, 176, 34, 196, 46], 2), S(1, [196, 46, 210, 58]), dot(184, 40), S(2, [118, 146, 118, 236], 1), S(2, [118, 186, 140, 170, 128, 150])],
  walrus: () => [S(7, [40, 200, 60, 120, 110, 80, 170, 84, 200, 120, 220, 200, 40, 200], 2), dot(150, 110), dot(180, 112), S(1, [154, 136, 150, 176], 2), S(1, [176, 136, 180, 176], 2), S(7, ell(166, 130, 24, 10, 10))],
  penguin: () => [S(1, ell(128, 144, 46, 72), 2), S(1, ell(128, 158, 26, 50, 12)), dot(116, 100), dot(140, 100), S(3, [120, 112, 128, 124, 136, 112], 2), S(3, [104, 214, 96, 226, 118, 226]), S(3, [152, 214, 160, 226, 138, 226])],
  owl: () => [S(7, ell(128, 140, 52, 70), 2), S(1, circle(108, 110, 16, 10)), S(1, circle(148, 110, 16, 10)), dot(108, 110), dot(148, 110), S(3, [122, 126, 128, 140, 134, 126]), S(7, [82, 76, 92, 90]), S(7, [174, 76, 164, 90])],
  rabbit: () => [S(1, ell(128, 168, 46, 40), 2), S(1, circle(128, 112, 28, 14), 2), S(1, ell(114, 60, 8, 28, 10)), S(1, ell(142, 60, 8, 28, 10)), ...face(128, 112, 26)],
  bear: () => [S(7, ell(128, 166, 54, 50), 2), S(7, circle(128, 96, 36, 14), 2), S(7, circle(98, 66, 12, 8)), S(7, circle(158, 66, 12, 8)), ...face(128, 98, 32)],
  snake: () => [S(4, [30, 200, 70, 170, 110, 200, 150, 170, 190, 200, 210, 170, 206, 140], 2), S(4, circle(206, 128, 14, 10), 2), dot(210, 124), S(2, [220, 132, 236, 128, 232, 140])],
  mermaid: () => [S(1, circle(128, 60, 24)), S(1, [128, 84, 128, 140], 1), S(1, [128, 100, 92, 126]), S(1, [128, 100, 164, 126]), S(4, [112, 140, 144, 140, 150, 190, 128, 214, 106, 190, 112, 140], 2), S(4, [128, 214, 104, 236, 152, 236, 128, 214])],
  robot: () => [S(5, [84, 100, 172, 100, 172, 200, 84, 200, 84, 100], 2), S(5, [100, 50, 156, 50, 156, 96, 100, 96, 100, 50], 2), dot(116, 70), dot(140, 70), S(5, [128, 50, 128, 30]), S(5, [84, 130, 56, 160]), S(5, [172, 130, 200, 160])],
  banana: () => [S(3, [60, 90, 80, 170, 140, 200, 200, 170, 150, 176, 100, 150, 76, 90, 60, 90], 2), S(7, [60, 90, 56, 76], 2)],
  cactus: () => [S(4, [112, 220, 112, 60, 144, 60, 144, 220], 2), S(4, [112, 140, 80, 140, 80, 100]), S(4, [144, 120, 176, 120, 176, 84]), S(7, [80, 220, 176, 220], 2)],
  sandwich: () => [S(3, [40, 120, 216, 120, 200, 104, 56, 104, 40, 120], 2), S(4, [44, 132, 70, 124, 96, 134, 122, 124, 148, 134, 174, 124, 212, 132], 2), S(2, [44, 144, 212, 144], 2), S(3, [40, 156, 216, 156, 200, 172, 56, 172, 40, 156], 2)],
  burrito: () => [S(3, ell(128, 140, 84, 40), 2), S(4, [56, 118, 70, 106, 82, 118]), S(2, [180, 120, 200, 112]), S(1, [96, 110, 120, 176]), S(1, [150, 104, 170, 174])],
  taco: () => [S(3, ell(128, 170, 80, 70, 16, Math.PI, Math.PI * 2), 2), S(3, [48, 170, 208, 170], 2), S(4, [60, 140, 80, 120, 100, 132, 120, 112, 140, 128, 160, 110, 196, 140]), S(2, circle(100, 150, 8, 6))],
  cupcake: () => [S(6, [72, 140, 92, 220, 164, 220, 184, 140, 72, 140], 2), S(2, [66, 140, 70, 110, 100, 90, 128, 80, 156, 90, 186, 110, 190, 140], 2), S(2, circle(128, 66, 10, 8), 2)],
  cake: () => [S(7, [50, 130, 206, 130, 206, 210, 50, 210, 50, 130], 2), S(2, [50, 150, 70, 160, 90, 150, 110, 160, 130, 150, 150, 160, 170, 150, 190, 160, 206, 150]), ...[90, 128, 166].map(x => S(3, [x, 130, x, 96], 2))],
  donut: () => [S(7, circle(128, 128, 76), 2), S(7, circle(128, 128, 26), 2), S(2, circle(128, 128, 56, 18))],
  icecream: () => [S(7, [88, 120, 128, 236, 168, 120, 88, 120], 2), S(2, circle(128, 96, 42), 2), S(4, circle(128, 50, 18, 10))],
  pumpkin: () => [S(3, ell(128, 148, 80, 64), 2), S(3, ell(128, 148, 30, 64)), S(4, [128, 84, 134, 54], 2), S(1, [96, 130, 110, 120, 116, 136]), S(1, [140, 136, 146, 120, 160, 130])],
  potato: () => [S(7, [60, 140, 80, 90, 150, 80, 200, 110, 196, 170, 140, 196, 80, 186, 60, 140], 2), dot(110, 120), dot(150, 150), dot(130, 170)],
  egg: () => [S(1, ell(128, 140, 56, 74), 2)],
  spaghetti: () => [S(5, ell(128, 170, 96, 30), 2), S(3, [60, 160, 90, 120, 110, 170, 130, 116, 150, 168, 170, 120, 196, 160], 1), S(3, [76, 150, 100, 140, 120, 152, 146, 136, 180, 150]), S(2, circle(110, 140, 10, 8), 2), S(2, circle(150, 146, 10, 8), 2)],
  hat: () => [S(1, [40, 180, 216, 180], 2), S(1, [76, 180, 84, 70, 172, 70, 180, 180], 2), S(2, [80, 150, 176, 150], 2)],
  sunglasses: () => [S(1, ell(86, 128, 36, 24, 14), 2), S(1, ell(170, 128, 36, 24, 14), 2), S(1, [122, 124, 134, 124], 2), S(1, [50, 120, 30, 110]), S(1, [206, 120, 226, 110])],
  mustache: () => [S(1, [128, 120, 104, 112, 70, 124, 46, 110, 60, 140, 100, 140, 128, 128, 156, 140, 196, 140, 210, 110, 186, 124, 152, 112, 128, 120], 2)],
  boot: () => [S(7, [90, 40, 150, 40, 150, 170, 216, 186, 216, 214, 90, 214, 90, 40], 2), S(7, [90, 70, 150, 70])],
  sock: () => [S(2, [100, 40, 150, 40, 150, 160, 120, 210, 70, 210, 60, 180, 100, 150, 100, 40], 2), S(5, [100, 60, 150, 60], 2)],
  sweater: () => [S(2, [70, 60, 186, 60, 230, 140, 200, 150, 186, 120, 186, 216, 70, 216, 70, 120, 56, 150, 26, 140, 70, 60], 2), S(1, [110, 60, 128, 80, 146, 60])],
  drum: () => [S(2, ell(128, 100, 70, 22), 2), S(2, [58, 100, 58, 190], 2), S(2, [198, 100, 198, 190], 2), S(2, ell(128, 190, 70, 22, 18, 0, Math.PI), 2), S(7, [90, 40, 120, 90], 2), S(7, [170, 40, 140, 90], 2)],
  guitar: () => [S(7, circle(100, 170, 46), 2), S(7, circle(138, 128, 30), 2), S(7, [150, 116, 220, 46], 2), S(1, circle(104, 164, 12, 8))],
  plane: () => [S(5, [30, 130, 200, 120, 226, 128, 200, 138, 30, 140, 30, 130], 2), S(5, [110, 130, 80, 70, 100, 70, 140, 128]), S(5, [110, 138, 80, 196, 100, 196, 140, 138]), S(5, [40, 132, 26, 100, 44, 104, 56, 130])],
  jetpack: () => [S(5, [90, 60, 166, 60, 166, 170, 90, 170, 90, 60], 2), S(5, [128, 60, 128, 170]), S(3, [96, 176, 110, 230, 122, 176]), S(3, [134, 176, 148, 230, 160, 176])],
  surfboard: () => [S(5, ell(128, 140, 110, 26), 2), S(2, [40, 140, 216, 140])],
  skates: () => [S(2, [70, 60, 120, 60, 120, 150, 196, 160, 196, 186, 70, 186, 70, 60], 2), S(1, circle(96, 204, 16, 10), 2), S(1, circle(170, 204, 16, 10), 2)],
  ball: () => [S(1, circle(128, 128, 76), 2), S(1, [128, 100, 152, 118, 144, 146, 112, 146, 104, 118, 128, 100], 2), S(1, [128, 52, 128, 100]), S(1, [152, 118, 200, 104]), S(1, [104, 118, 56, 104])],
  book: () => [S(5, [40, 80, 128, 100, 216, 80, 216, 190, 128, 210, 40, 190, 40, 80], 2), S(5, [128, 100, 128, 210], 2), S(1, [60, 120, 110, 130]), S(1, [146, 130, 196, 120])],
  toothbrush: () => [S(5, [30, 160, 180, 120], 2), S(5, [180, 120, 220, 108, 224, 124, 186, 136]), ...[188, 198, 208, 218].map(x => S(1, [x, 114, x - 4, 92]))],
  throne: () => [S(2, [80, 30, 176, 30, 176, 140, 80, 140, 80, 30], 2), S(3, [64, 140, 192, 140, 192, 170, 64, 170, 64, 140], 2), S(3, [70, 170, 70, 230], 2), S(3, [186, 170, 186, 230], 2), S(3, circle(128, 60, 10, 8))],
  trampoline: () => [S(5, ell(128, 120, 100, 26), 2), S(1, [40, 130, 40, 200], 2), S(1, [216, 130, 216, 200], 2), S(1, [128, 146, 128, 210], 2)],
  dumbbell: () => [S(1, [70, 128, 186, 128], 2), S(1, [50, 90, 70, 90, 70, 166, 50, 166, 50, 90], 2), S(1, [186, 90, 206, 90, 206, 166, 186, 166, 186, 90], 2)],
  train: () => [S(2, [40, 90, 150, 90, 150, 180, 40, 180, 40, 90], 2), S(2, [150, 130, 220, 130, 220, 180, 150, 180], 2), S(1, [180, 130, 180, 90, 200, 90, 200, 130]), S(1, circle(70, 190, 16, 10), 2), S(1, circle(130, 190, 16, 10), 2), S(1, circle(196, 190, 16, 10), 2)],
  bicycle: () => [S(1, circle(70, 170, 40), 2), S(1, circle(186, 170, 40), 2), S(5, [70, 170, 110, 110, 170, 110, 186, 170], 2), S(5, [110, 110, 128, 170, 70, 170]), S(1, [104, 100, 120, 100]), S(1, [170, 110, 176, 90, 190, 90])],
  umbrella: () => [S(6, ell(128, 120, 90, 70, 16, Math.PI, Math.PI * 2), 2), S(6, [38, 120, 68, 110, 98, 120, 128, 110, 158, 120, 188, 110, 218, 120]), S(1, [128, 120, 128, 216, 112, 220], 2)],
  pillow: () => [S(5, [50, 80, 128, 96, 206, 80, 196, 128, 206, 176, 128, 160, 50, 176, 60, 128, 50, 80], 2)],
  bed: () => [S(7, [30, 120, 30, 210], 2), S(7, [226, 150, 226, 210], 2), S(5, [30, 160, 226, 160, 226, 190, 30, 190], 2), S(1, ell(70, 146, 26, 12, 12))],
});
Object.assign(ALIASES, { piglet: 'pig', bull: 'cow', pony: 'horse', donkey: 'horse', zebra: 'horse', sheep: 'goat', lamb: 'goat', alpaca: 'llama', deer: 'moose', reindeer: 'moose', rat: 'mouse', gerbil: 'hamster', chipmunk: 'squirrel', ape: 'monkey', gorilla: 'monkey', toad: 'frog', alligator: 'crocodile', gator: 'crocodile', lizard: 'crocodile', dino: 'dinosaur', trex: 'dinosaur', tortoise: 'turtle', slug: 'snail', caterpillar: 'worm', squid: 'octopus', lobster: 'crab', wasp: 'bee', bunny: 'rabbit', panda: 'bear', koala: 'bear', python: 'snake', seal: 'walrus', ducky: 'bird', robots: 'robot', cupcakes: 'cupcake', muffin: 'cupcake', pie: 'cake', cookie: 'donut', bagel: 'donut', sundae: 'icecream', cone: 'icecream', noodles: 'spaghetti', pasta: 'spaghetti', meatball: 'spaghetti', burger: 'sandwich', hamburger: 'sandwich', hotdog: 'sandwich', tophat: 'hat', cap: 'hat', sombrero: 'hat', glasses: 'sunglasses', shades: 'sunglasses', beard: 'mustache', boots: 'boot', shoe: 'boot', shoes: 'boot', sweater: 'sweater', jumper: 'sweater', drums: 'drum', airplane: 'plane', jet: 'plane', helicopter: 'plane', surfing: 'surfboard', rollerblades: 'skates', soccer: 'ball', football: 'ball', basketball: 'ball', library: 'book', homework: 'book', chair: 'throne', weights: 'dumbbell', gym: 'dumbbell', bike: 'bicycle', scooter: 'bicycle', couch: 'bed', sofa: 'bed', nap: 'bed', sleeping: 'bed', limousine: 'car', limo: 'car', rollercoaster: 'train', coaster: 'train', elephants: 'elephant', parrot: 'bird', camel: 'llama', teeth: 'toothbrush', brushing: 'toothbrush', dentist: 'toothbrush', thunderstorm: 'rain', broccoli: 'tree', bath: 'bathtub', tub: 'bathtub', bubble: 'bathtub', pool: 'bathtub', sauna: 'bathtub', spa: 'bathtub' });
// Every drawing a bit of text names, in order, without repeats ("a pig in a fancy hat": pig, hat).
export function artKeys(text) {
  const out = [], words = String(text || '').toLowerCase().replace(/roller coaster/g, 'rollercoaster').replace(/ice cream/g, 'icecream').replace(/top hat/g, 'tophat').replace(/hot dog/g, 'hotdog').replace(/pogo stick/g, 'pogo').replace(/[^a-z ]/g, ' ').split(/\s+/);
  for (const w of words) { const k = ART[w] ? w : ART[w.replace(/s$/, '')] ? w.replace(/s$/, '') : ALIASES[w] || ALIASES[w.replace(/s$/, '')]; if (k && !out.includes(k)) out.push(k); }
  return out;
}
// Things that go ON the main drawing (on its head), not beside it.
const WEAR = new Set(['hat', 'crown', 'sunglasses', 'mustache']);
// Where each drawing's head is: [x, y, radius]. A hat sits on top, glasses across the eyes, a mustache under them.
const B = [186, 112, 26];
const HEAD = { pig: B, cow: B, goat: B, moose: B, raccoon: B, elephant: [186, 112, 30], horse: [200, 82, 14], unicorn: [200, 82, 14], llama: [190, 80, 12], kangaroo: [150, 72, 22], dinosaur: [190, 66, 14], dragon: [190, 66, 14], person: [128, 60, 26], mermaid: [128, 60, 24], cat: [128, 138, 62], dog: [128, 138, 58], hamster: [128, 140, 50], bear: [128, 96, 36], monkey: [128, 92, 30], rabbit: [128, 112, 28], frog: [128, 150, 40], penguin: [128, 100, 30], owl: [128, 110, 40], snowman: [128, 66, 22], robot: [128, 73, 26], potato: [130, 130, 50], banana: [130, 150, 40], cupcake: [128, 100, 40], pumpkin: [128, 140, 56], egg: [128, 120, 50], ghost: [128, 120, 54], flamingo: [184, 42, 14], crocodile: [196, 138, 14], turtle: [204, 138, 16], worm: [204, 132, 16], snail: [204, 130, 12], bee: [160, 130, 30], octopus: [128, 96, 50], spider: [128, 96, 18], squirrel: [150, 104, 22], mouse: [170, 146, 18], walrus: [166, 112, 34], taco: [128, 150, 50], burrito: [128, 140, 40], sandwich: [128, 130, 50] };
const wear = (k, w) => { const [x, y, r] = HEAD[k] || [128, 128, 70], sc = Math.max(0.18, r / 150);
  return w === 'hat' || w === 'crown' ? place(ART[w](), sc * 1.4, x, y - r - r * 0.45) : w === 'sunglasses' ? place(ART[w](), sc * 1.1, x, y - r * 0.15) : place(ART[w](), sc, x, y + r * 0.3); };
const place = (strokes, sc, cx, cy) => strokes.map(st => ({ c: st.c, w: st.w, p: st.p.map((v, i) => (i % 2 ? cy : cx) + (v - 128) * sc) }));
// A bot's drawing for some words: its sketchbook drawing with a slightly unsteady hand, or null if it has none.
export function botArt(text, rnd = Math.random) {
  const ks = artKeys(text); if (!ks.length) return null;
  // Both things in the prompt: the first big, the second beside it (smaller, up and to the right) or worn on top.
  let strokes = ART[ks[0]]();
  if (ks[1]) strokes = WEAR.has(ks[1]) ? [...strokes, ...wear(ks[0], ks[1])] : [...place(strokes, 0.72, 100, 150), ...place(ART[ks[1]](), 0.46, 192, 70)];
  const dx = (rnd() - 0.5) * 16, dy = (rnd() - 0.5) * 16, sc = 0.9 + rnd() * 0.15;
  return strokes.map(st => ({ c: st.c, w: st.w, p: st.p.map((v, i) => Math.max(2, Math.min(253, Math.round(128 + (v - 128) * sc + (i % 2 ? dy : dx) + (rnd() - 0.5) * 4)))) }));
}
