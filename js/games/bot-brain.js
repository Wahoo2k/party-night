// How bots think, shared by every game's botAct (22 Dec, Tom: a bot filling a seat should answer like a person:
// sometimes right, sometimes off, never random words). The answers themselves are in bot-answers.js, which is big and
// only the TV needs, so it is fetched the first time a bot plays. Phones load this small file with a game and stop there.
//
// The TV asks botAct about once a second and only acts on it after a thinking pause, so a bot has to give the same reply
// each time it is asked about the same thing. botView() marks a bot's view with who it is (_seed); own() remembers what
// that bot decided. Without a _seed (unit tests, a phone on autoplay) every call simply rolls again.
let A = null, loading = null;
export const loadBots = () => (loading = loading || import('./bot-answers.js').then(m => (A = m)).catch(() => { loading = null; }));
export const bank = () => { if (!A && typeof document !== 'undefined') loadBots(); return A || {}; };
export const botView = (G, s, pid, now = Date.now()) => { const v = G.phoneView(s, pid, now); if (v) v._seed = pid; return v; };

const memo = new Map(), used = new Set();
const trim = (box, n) => { while (box.size > n) box.delete(box.keys().next().value); };
export function own(v, key, make) {
  if (!v._seed) return make();
  const k = v._seed + '|' + key;
  if (!memo.has(k)) { memo.set(k, make()); trim(memo, 800); }
  return memo.get(k);
}
// Two bots reading one short list keep saying the same thing, which costs the room in games where matches cancel. `apart`
// picks something no bot has said yet for this key. Used up: undefined, or a repeat one time in `again` (24 Dec).
const taken = new Map();
export function apart(v, key, list, rnd = Math.random, again = 0.12) {
  if (!v._seed) return any(list, rnd);   // a question about the view, not a bot answering
  if (!taken.has(key)) { taken.set(key, new Set()); trim(taken, 200); }
  const gone = taken.get(key), fresh = list.filter(w => !gone.has(w)), from = fresh.length ? fresh : rnd() < again ? list : [];
  const w = from[Math.floor(rnd() * from.length)]; if (w !== undefined) gone.add(w);
  return w;
}
// How good this bot is, from -0.15 (hopeless) to 0.15 (sharp), the same all night. Added to its chance of being right.
export const skill = v => { if (!v._seed) return 0; let h = 7; for (const c of String(v._seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ((h % 101) / 100) * 0.3 - 0.15; };
// Does this bot know the answer to this question? Decided once per question.
export const knows = (v, key, chance, rnd = Math.random) => own(v, 'knows|' + key, () => rnd() < chance + skill(v));
export const any = (list, rnd = Math.random) => list[Math.floor(rnd() * list.length)];
// One line for this question, kept for this bot, that no other bot has just used. Falls back to `spare` once they run out.
export function fresh(v, key, list, spare = [], rnd = Math.random) {
  return own(v, 'line|' + key, () => {
    const open = (list || []).filter(x => !used.has(x)), rest = spare.filter(x => !used.has(x));
    const pick = any(open.length ? open : rest.length ? rest : [...(list || []), ...spare], rnd);
    if (v._seed && pick) { used.delete(pick); used.add(pick); trim(used, 150); }
    return pick;
  });
}
// A wrong answer a person might really give to this question, or null when there is none to give. `not` = already tried.
export function wrong(kind, q, rnd = Math.random, not = []) {
  const no = new Set(not.map(x => String(x).toLowerCase())), list = (bank()[kind]?.[q] || []).filter(x => !no.has(x.toLowerCase()));
  return list.length ? any(list, rnd) : null;
}
// The usual quiz answer: right if this bot knows it, else a wrong one people really give. The same each time it is asked.
export const reply = (v, kind, q, right, chance, rnd = Math.random) => own(v, 'say|' + q, () => (right != null && knows(v, q, chance, rnd) ? right : wrong(kind, q, rnd) ?? right ?? 'Not sure'));
// A person's guess at a number: close for small counts, a few years out for a date, rounded off when it is big.
export function guessNumber(a, isYear, sk = 0, rnd = Math.random) {
  const off = (rnd() + rnd() - 1) * (1 - sk * 2);   // mostly near, sometimes well out
  if (isYear) return Math.min(Math.max(a, 2025), Math.round(a + off * (12 + (2030 - a) * 0.25)));   // the further back, the vaguer
  if (Math.abs(a) <= 12) return rnd() < 0.55 + sk ? a : a + (a > 1 && rnd() < 0.5 ? -1 : 1) * (1 + Math.floor(rnd() * 2) * (Math.abs(a) > 4 ? 1 : 0));
  const g = a * Math.exp(off * 0.7), step = 10 ** Math.max(0, Math.floor(Math.log10(Math.abs(g))) - 1);
  return Math.round(g / step) * step;
}

// ---------- word links (Hint Squad and Word Turf) ----------
export const hintsFor = w => bank().CLUES?.[String(w).toLowerCase()] || [];
export const kindOf = w => { const c = bank().CATS || {}, x = String(w).toLowerCase(); return Object.keys(c).find(k => c[k].includes(x)) || null; };
export const linked = (word, clue) => { const c = String(clue).toLowerCase(), k = kindOf(word); return hintsFor(word).some(h => h.toLowerCase() === c) || (!!k && k.toLowerCase() === c); };
// A word that fits some of these clues but is not the answer.
export function nearWord(clues, answer, rnd = Math.random) {
  const L = bank().CLUES; if (!L) return null;
  const c = new Set(clues.map(x => String(x).toLowerCase())), no = String(answer).toLowerCase();
  const score = w => L[w].filter(h => c.has(h.toLowerCase())).length;
  let list = Object.keys(L).filter(w => w !== no && score(w));
  if (!list.length) { const k = kindOf(answer); list = k ? bank().CATS[k].filter(w => w !== no) : []; }
  const w = any(list, rnd); return w ? w[0].toUpperCase() + w.slice(1) : null;
}
// A captain's clue: the hint that ties the most of its own words together without pointing at anyone else's.
export function captainClue(own_, others, ok, rnd = Math.random) {
  const tried = new Map();
  for (const w of own_) for (const h of [...hintsFor(w), kindOf(w)].filter(Boolean)) { const k = h.toLowerCase(); if (!tried.has(k)) tried.set(k, h); }
  const rated = [...tried.values()].filter(ok).map(h => ({ h, n: own_.filter(w => linked(w, h)).length, bad: others.filter(w => linked(w, h)).length }));
  rated.sort((a, b) => (b.n - b.bad * 0.9) - (a.n - a.bad * 0.9) || rnd() - 0.5);
  return rated.length ? { word: rated[0].h, n: Math.min(3, rated[0].n) } : null;
}
// Reading a half-filled phrase and getting one word wrong: a real word from `words` that fits the letters showing.
// pattern: letters with _ for the hidden ones. null when nothing else fits.
export function misread(pattern, answer, words, hiddenOut = '', rnd = Math.random) {
  const P = pattern.split(' '), W = answer.split(' '), spots = [];
  P.forEach((p, i) => { if (!p.includes('_')) return; const re = new RegExp('^' + p.replace(/[^A-Z_]/g, '\\$&').replace(/_/g, `[^\\W\\d_${hiddenOut}]`) + '$'); for (const w of words) if (w !== W[i] && re.test(w)) spots.push([i, w]); });
  const s = any(spots, rnd); if (!s) return null;
  const out = [...W]; out[s[0]] = s[1]; return out.join(' ');
}
