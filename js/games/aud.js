// The audience: people who joined after a game was full or already running. They never change who can play, but
// they are not left watching. In voting games their favorite counts as one extra vote; in quiz games they answer
// along, see how they did, and the TV shows how the audience got on. One question is open at a time, named by a key
// the game chooses (a round number is enough); picks for any other key are thrown away.
const cur = (s, key) => (s.aud && s.aud.key === key ? s.aud : (s.aud = { key, picks: {} }));
export const audPick = (s, key, pid, v) => { const a = cur(s, key); if (!a.done) a.picks[pid] = String(v); };
export const audMine = (s, key, pid) => (s.aud?.key === key ? s.aud.picks[pid] ?? null : null);
export const audCount = (s, key) => (s.aud?.key === key ? Object.keys(s.aud.picks).length : 0);
export function audTally(s, key) { const t = {}; if (s.aud?.key === key) Object.values(s.aud.picks).forEach(v => (t[v] = (t[v] || 0) + 1)); return t; }
// The one option most of the audience chose; a tie is nobody.
export function audFav(s, key) { const e = Object.entries(audTally(s, key)).sort((a, b) => b[1] - a[1]); return e.length && (e.length === 1 || e[0][1] > e[1][1]) ? e[0][0] : null; }
// Quiz games: mark the open question, once. Keeps each audience member's running count of right answers.
export function audMark(s, key, right) {
  const a = cur(s, key); if (a.done) return s.audLast || null;
  a.done = true; a.right = String(right); s.audRight = s.audRight || {};
  let n = 0, ok = 0;
  for (const [pid, v] of Object.entries(a.picks)) { n++; if (v === a.right) { ok++; s.audRight[pid] = (s.audRight[pid] || 0) + 1; } }
  return (s.audLast = { key, n, ok });
}
// What a quiz game hands an audience phone: the question while it is open, then how they did.
export function audQuiz(s, key, pid, q, labels, open) {
  const a = s.aud?.key === key ? s.aud : null, mine = a?.picks[pid] ?? null;
  return { q, options: labels.map((label, i) => ({ v: String(i), label })), picked: mine, closed: !open || !!a?.done,
    right: a?.done ? a.right : null, note: a?.done ? (mine === null ? 'You sat that one out.' : mine === a.right ? 'You got it!' : 'Not this time.') + ` Your score: ${s.audRight?.[pid] || 0}` : s.audRight?.[pid] ? `Your score: ${s.audRight[pid]}` : 'Answer along with the players.' };
}
export const audQuizLine = (s, key) => (s.audLast?.key === key && s.audLast.n ? `Audience: ${s.audLast.ok} of ${s.audLast.n} right` : '');
