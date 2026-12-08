// Small things that run across every game: what each player got up to (for the silly awards after the podium) and
// who wears the crown or the dunce cap into the next game. Nothing here touches the page, so it can be tested alone.

// One game's tally, by player name.
export const newStats = () => ({ by: {}, rounds: 0, fans: {} });
const row = (st, n) => (st.by[n] = st.by[n] || { steals: 0, stolen: 0, robbed: 0, lost: 0, revenge: 0, downWon: 0, downLost: 0, betWon: 0, betLost: 0, froze: 0, frozen: 0, boosted: 0, reacts: 0, tomatoes: 0, best: 0, led: 0, low: 0 });
export const bump = (st, n, key, by = 1) => { if (st && n) row(st, n)[key] += by; };

// A twist event from the shared kit (js/twists.js), with pids already turned into names.
export function noteTwist(st, e) {
  if (!st || !e) return;
  if (e.kind === 'steal') { if (e.ok) { bump(st, e.from, 'steals'); bump(st, e.from, 'stolen', e.n); bump(st, e.to, 'robbed'); bump(st, e.to, 'lost', e.n); if (e.revenge) bump(st, e.from, 'revenge'); } }
  else if (e.kind === 'down') bump(st, e.from, e.ok ? 'downWon' : 'downLost');
  else if (e.kind === 'bet') bump(st, e.from, e.ok ? 'betWon' : 'betLost');
  else if (e.kind === 'freeze') { bump(st, e.from, 'froze'); bump(st, e.to, 'frozen'); }
  else if (e.kind === 'underdog') bump(st, e.from, 'boosted');
}

// After a round's points have landed: scores is [{ name, score }], gains is { name: points gained this round }.
export function noteRound(st, scores, gains = {}) {
  if (!st || !scores?.length) return;
  st.rounds++;
  const order = [...scores].sort((a, b) => b.score - a.score), n = order.length;
  order.forEach((p, i) => {
    const r = row(st, p.name), rank = order.findIndex(x => x.score === p.score) + 1, alone = order.filter(x => x.score === p.score).length === 1;
    if (rank === 1 && alone) r.led++;
    if (rank === n && alone && n >= 3) r.low++;   // rounds spent alone at the bottom
    if ((gains[p.name] || 0) > r.best) r.best = gains[p.name];
  });
}

// Up to three awards for the game that just ended. final is the finishing order, best first.
// Each is [title, name, note]. One award per player, most interesting first.
export function pickAwards(st, final = [], max = 3) {
  if (!st || final.length < 2) return [];
  const names = final.filter(n => st.by[n] || true), r = n => row(st, n), n = names.length;
  const most = (key, min = 1) => { const top = Math.max(0, ...names.map(x => r(x)[key])); const who = names.filter(x => r(x)[key] === top); return top >= min && who.length === 1 ? who[0] : null; };
  const used = x => r(x).steals + r(x).downWon + r(x).downLost + r(x).betWon + r(x).betLost + r(x).froze;
  const cands = [];
  const add = (who, title, note) => { if (who) cands.push([title, who, note]); };
  // Only when it means something (review 7 Dec: at three players "dead last, finished on the podium" was true of
  // nearly anyone): four or more players, three or more rounds, alone at the bottom more than once, finished first
  // (or second, in a room of six or more).
  const back = n >= 4 && st.rounds >= 3 ? names.slice(0, n >= 6 ? 2 : 1).find(x => r(x).low >= 2) : null;
  add(back, '🚀 Comeback of the game', back && `was dead last, finished ${names.indexOf(back) ? 'second' : 'on top'}`);
  const rev = most('revenge'); add(rev, '🔥 Revenge, served cold', 'got robbed, then robbed them back for double');
  const robbed = most('robbed'); add(robbed, '🧲 Most robbed', robbed && `lost ${r(robbed).lost.toLocaleString()} points to thieves`);
  const thief = most('steals'); add(thief, '🎯 Sticky fingers', thief && `walked off with ${r(thief).stolen.toLocaleString()} stolen points`);
  const bust = most('downLost', 2); add(bust, '💸 Should have folded', bust && `${r(bust).downLost} double downs gone wrong`);
  const nerve = most('downWon', 2); add(nerve, '⚡ Nerves of steel', nerve && `${r(nerve).downWon} double downs, all paid`);
  const tip = most('betWon', 2); add(tip, '🎲 Best tipster', tip && `won ${r(tip).betWon} side bets`);
  const horse = most('betLost', 2); add(horse, '🐴 Backed the wrong horse', horse && `lost ${r(horse).betLost} side bets`);
  const dog = names.slice(0, -1).find(x => r(x).boosted); add(dog, '🐶 The underdog bites back', 'took the boost and climbed off the bottom');
  const wire = st.rounds >= 3 && names.find(x => r(x).led === st.rounds); add(wire || null, '🛋️ Never in doubt', 'led from the first round to the last');
  const ice = most('froze'); add(n > 3 ? ice : null, '🧊 Ice cold', 'froze a rival and did not blink');
  const big = st.rounds >= 3 ? most('best', 1) : null; add(big, '💥 Biggest round', big && `+${r(big).best.toLocaleString()} in one go`);
  const loud = most('reacts', 6); add(loud, '📣 Loudest in the room', loud && `${r(loud).reacts} reactions sent to the TV`);
  const crit = most('tomatoes', 3); add(crit, '🍅 Toughest critic', crit && `threw ${r(crit).tomatoes} tomatoes`);
  const fans = Object.values(st.fans || {}), fav = names.map(x => [x, fans.filter(f => f === x).length]).sort((a, b) => b[1] - a[1]);
  if (fav[0]?.[1] && fav[0][1] > (fav[1]?.[1] || 0)) add(fav[0][0], '💖 Crowd favourite', `${fav[0][1]} fan${fav[0][1] === 1 ? '' : 's'} in the audience`);
  const dirty = names.filter(x => used(x) > 0);
  if (dirty.length >= 2 && n - dirty.length === 1) add(names.find(x => !used(x)), '😇 Kept it clean', 'the only one who never touched a twist');
  const out = [], seen = new Set();
  for (const c of cands) { if (out.length >= max) break; if (seen.has(c[1])) continue; seen.add(c[1]); out.push(c); }
  return out;
}

// Who wears what into the next game. list is the final table, best first, with one number per row (val);
// winners is who won when there is no table. Ties wear nothing.
export function hatsFor(list, winners = []) {
  if (list && list.length >= 2) {
    // Only a clear winner and a clear last (review 7 Dec: the cap went to one of 35 players on nothing).
    const v = list.map(p => p.val), once = x => v.filter(y => y === x).length === 1;
    const crown = once(v[0]) ? list[0].name : null;
    const cap = list.length >= 3 && once(v[v.length - 1]) ? list[list.length - 1].name : null;
    return { crown, cap };
  }
  return { crown: winners.length === 1 ? winners[0] : null, cap: null };
}
