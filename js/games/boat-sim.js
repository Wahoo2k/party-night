// Party Boat's sums, with no page and no clock in them: one call plays a whole turn, and the same moves always give the
// same tip, so the TV works it out once and then shows it.
// The deck is a row of nine places, -4 (the left rail) to 4 (the right rail), with the mast at 0. Weight tips it, and it
// counts for more the further out it stands. The deck tips in whole steps: tip 2 means everything slides two places.
export const RAIL = 4, REACH = 4, MAX_TIP = 5;
export const PLACES = Array.from({ length: RAIL * 2 + 1 }, (_, i) => i - RAIL);
// The things on wheels: how much each weighs (a person is 1) and how far one shove sends it.
export const THINGS = {
  cake: { name: 'cake cart', w: 1, go: 3 },
  buffet: { name: 'buffet', w: 2, go: 2 },
  piano: { name: 'piano', w: 3, go: 1 },
};
export const worth = x => [0, 50, 50, 100, 200][Math.abs(x)];   // what a present pays each person who gets it and stays dry
// How much weight times distance it takes to tip one step. More people, more weight, so a bigger boat.
export const stepFor = n => 0.8 + n * 0.12;
const cap = (x, m = RAIL) => Math.max(-m, Math.min(m, x));
export const tipOf = (turn, n) => cap(Math.round(turn / stepFor(n)), MAX_TIP);

// Where a move puts somebody: { x, hold, item, dir }. m: { k: 'run', x } | { k: 'hold' } | { k: 'push', i, d } | nothing (stay put).
export function placeOf(at, m, things) {
  if (m?.k === 'run') return { x: cap(cap(m.x), RAIL) };
  if (m?.k === 'push' && things[m.i]) return { x: things[m.i].x, item: m.i, dir: m.d < 0 ? -1 : 1 };
  return { x: at, ...(m?.k === 'hold' ? { hold: 1 } : {}) };
}
export const canRun = (from, x) => Math.abs(x - from) <= REACH && Math.abs(x) <= RAIL;

// people: [{ pid, at, w, m }], things: [{ id, x }], wave: weight times distance from the sea, n: how many the boat is for.
// Gives { people: { pid: { x (after the run), end, wet, hold, item, by (index of the thing that took them) } },
//         things: [{ id, x0, x (after the shoves), end, gone }], turn, tip }  (tip < 0: the left side goes down).
export function sail(people, things, wave, n) {
  const P = people.map(p => ({ pid: p.pid, w: p.w, ...placeOf(p.at, p.m, things) }));
  const I = things.map((q, i) => {
    const net = P.reduce((s, p) => s + (p.item === i ? p.dir * p.w : 0), 0);
    return { id: q.id, x0: q.x, x: cap(q.x + Math.sign(net) * Math.min(RAIL, Math.abs(net) * THINGS[q.id].go)) };
  });
  const turn = P.reduce((s, p) => s + p.w * p.x, 0) + I.reduce((s, q) => s + THINGS[q.id].w * q.x, 0) + wave, tip = tipOf(turn, n), d = Math.sign(tip), L = Math.abs(tip);
  for (const q of I) { q.end = q.x + tip + d; q.gone = Math.abs(q.end) > RAIL; }   // wheels roll one place further than feet slide
  const out = {};
  for (const p of P) {
    let end = p.hold ? p.x : p.x + tip, by;
    if (L) I.forEach((q, i) => { if ((p.x - q.x) * d > 0 && (q.end - end) * d >= 0 && (q.end - p.x) * d >= 0) { end = q.end; by = i; } });   // downhill of it and in its way: along they go
    out[p.pid] = { x: p.x, end, wet: Math.abs(end) > RAIL, ...(p.hold ? { hold: 1 } : {}), ...(p.item !== undefined ? { item: p.item, dir: p.dir } : {}), ...(by !== undefined ? { by } : {}) };
  }
  return { people: out, things: I, turn, tip };
}

// What a turn pays. crew: [{ pid, t, w }], gifts: [places]. Everyone who reached a present and is still dry gets all of it,
// and each person overboard is DUNK for the other team. Whoever carries the anchor counts double, both ways.
export const DUNK = 100;
export function payout(r, crew, gifts) {
  const pts = [0, 0], got = {};
  for (const c of crew) {
    const p = r.people[c.pid]; if (!p) continue;
    if (p.wet) { pts[1 - c.t] += DUNK * c.w; got[c.pid] = 0; } else { got[c.pid] = gifts.includes(p.x) ? worth(p.x) * c.w : 0; pts[c.t] += got[c.pid]; }
  }
  return { pts, got };
}
// The two numbers on the TV: how hard each side pulls down.
export function pulls(people, things, wave) {
  const l = [0, 0], add = m => { if (m < 0) l[0] -= m; else l[1] += m; };
  people.forEach(p => add(p.x * p.w)); things.forEach(q => add(q.x * THINGS[q.id].w)); add(wave); return l;
}
