// The museum race: the board and one turn's rules, with no page and no clock in it. The TV, the phones, the bots and
// the art (tools/clips/museum.py reads SPOTS, VENTS, SWAPS and WAX from this file, so keep those valid JSON) all use
// the same board. x and y are where a thief stands, as a share of the picture (0 to 100 both ways). 0 is the way in.
export const SPOTS = [
  [11.5, 32], [27.4, 34.4], [36.5, 33.6], [45.5, 30.6], [54.4, 29.5], [62.8, 31.7], [71.5, 34.4], [80.1, 33.7], [88.6, 33.9], [93, 44.8],
  [88.3, 55.9], [80, 58.6], [71.5, 59.6], [62.7, 57.6], [54.2, 55], [45.5, 54.7], [37, 57], [27.6, 59.4], [18.9, 59], [10.6, 58.2],
  [6.1, 68.8], [9.6, 80.6], [18.2, 84.2], [27.6, 85.2], [36, 83.8], [44.4, 81.5], [52.8, 80.9], [61.2, 82.5], [69.6, 84.7], [78, 85], [89, 82]
];
export const VENTS = [[7, 11], [18, 22]];    // crawl through: in here, out there
export const SWAPS = [9, 20, 26];            // trade places with whoever is in front; each one works once a game
export const WAX = [4, 13, 16, 24, 27];     // the first one to stop there spills the floor wax, the next one to cross it slips
export const LAST = SPOTS.length - 1;        // the van
export const BACK = 3;                       // how far a bump or a slip sends you
export const HAND = [1, 2, 3, 4, 5, 6];
export const kindOf = i => (i >= LAST ? 'van' : VENTS.some(v => v[0] === i) ? 'vent' : SWAPS.includes(i) ? 'swap' : WAX.includes(i) ? 'wax' : '');
const mix = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

// Everybody's card at once. b, the board: { pos: { pid: space }, wax: { space: pid who spilled it }, keys: [pid],
// shut: [swap spaces already used] }. plays: { pid: card }.
// Same card: only the thief furthest back gets through, the rest are stuck and keep the card. (Level on the start
// line: luck decides.) Being stuck gets you a key, and a key always gets you
// through next turn: nobody is ever stuck twice running. Then the lowest card moves first. Whoever you land on goes back BACK spaces, or to the first
// free space behind that. Being sent back never sets anything off. Spilled wax catches the next thief to cross it. The first one into the van ends it on the spot.
//   -> { pos, wax, shut, keys, jams: [{ card, who, through: [pid] }], steps: [{ t, pid, from, to, card? }], stuck: [pid], win }
export function resolve(b, plays, rnd = Math.random) {
  const pos = { ...b.pos }, wax = { ...b.wax }, shut = [...(b.shut || [])], keys = b.keys || [], jams = [], steps = [], stuck = [], go = [], by = {}; let win = null;
  for (const p in plays) (by[plays[p]] ||= []).push(p);
  for (const card of Object.keys(by).map(Number).sort((a, b) => a - b)) {
    const who = by[card]; let through = who;
    if (who.length > 1) {
      const back = mix(who, rnd).sort((a, b) => pos[a] - pos[b]); through = back.filter(p => keys.includes(p)); if (!through.length) through = [back[0]];
      jams.push({ card, who, through }); stuck.push(...who.filter(p => !through.includes(p)));
    }
    through.forEach(p => go.push([p, card]));
  }
  const at = (x, not) => (x > 0 ? Object.keys(pos).find(q => q !== not && pos[q] === x) : undefined);
  const back = (t, p, by) => { const from = pos[p]; let x = Math.max(0, from - BACK); while (x > 0 && at(x, p)) x--; pos[p] = x; steps.push({ t, pid: p, from, to: x, ...(by ? { by } : {}) }); };
  const land = (p, x) => { const o = at(x, p); pos[p] = x; if (o) { pos[o] = x; back('bump', o, p); } };
  for (const [p, card] of go) {
    const from = pos[p]; let x = Math.min(LAST, from + card);
    const slip = WAX.find(w => w > from && w <= x && wax[w] && wax[w] !== p); if (slip) x = slip;
    steps.push({ t: 'go', pid: p, from, to: x, card });
    if (x === LAST) { pos[p] = LAST; win = p; break; }
    if (slip) { const w = wax[x]; delete wax[x]; pos[p] = x; back('slip', p, w); continue; }
    land(p, x);
    const vent = VENTS.find(v => v[0] === x);
    if (vent) { steps.push({ t: 'vent', pid: p, from: x, to: vent[1] }); land(p, vent[1]); }
    else if (SWAPS.includes(x) && !shut.includes(x)) {
      const q = Object.keys(pos).filter(o => pos[o] > x).sort((a, b) => pos[b] - pos[a])[0];
      if (q) { shut.push(x); steps.push({ t: 'swap', pid: p, from: x, to: pos[q], with: q }); pos[p] = pos[q]; pos[q] = x; }
    } else if (WAX.includes(x) && !wax[x]) { wax[x] = p; steps.push({ t: 'spill', pid: p, from: x, to: x }); }
  }
  return { pos, wax, shut, keys: stuck, jams, steps, stuck, win };
}

// ---- bots ----
// Guess the others' cards a few times over, see how each of mine would turn out, and take the best with an unsteady hand.
// v: { me, pos, wax, hands: { pid: [cards] }, keys, shut }
export function think(v, rnd = Math.random, tries = 9, wobble = 0.8) {
  const P = Object.keys(v.pos), rest = P.filter(p => p !== v.me), hand = v.hands[v.me]; if (!hand?.length) return null;
  const guess = Array.from({ length: tries }, () => Object.fromEntries(rest.map(p => [p, v.hands[p][Math.floor(rnd() * v.hands[p].length)]])));
  let best = null, top = -1e9;
  for (const c of hand) {
    let s = 0; for (const g of guess) { const r = resolve(v, { ...g, [v.me]: c }, rnd), o = rest.map(p => r.pos[p]); s += r.win === v.me ? 40 : r.win ? -20 : r.pos[v.me] - 0.5 * Math.max(...o) - (0.5 * o.reduce((a, b) => a + b, 0)) / o.length; }
    s = s / tries - 0.35 * c + rnd() * wobble; if (s > top) { top = s; best = c; }
  }
  return best;
}
