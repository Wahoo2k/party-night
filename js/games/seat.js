// Somebody arriving in the middle of a game (23 Dec): the TV (js/tv.js) seats them the next time the game says seatNow(s),
// which is a moment when everybody still has their move to make. addPlayer(s, p) gives them a place at zero points.
export function seat(s, p) {
  if (s.players.some(x => x.pid === p.pid)) return false;
  s.players.push({ pid: p.pid, name: p.name });
  if (s.scores) s.scores[p.pid] = 0;
  const t = s.tw;   // their twists: as many as the others were dealt (js/twists.js twInit)
  if (t) for (const k of ['down', 'steal', 'freeze', 'bet', 'jam']) if (t[k] && typeof t[k] === 'object') t[k][p.pid] = t.dealt?.[k] ?? 0;
  return true;
}
