// Audience play-along in more games (5 Dec): bots play whole games while three audience members pick whatever is
// offered; nothing crashes, games finish, audience picks never touch the players' scores directly.
import assert from 'node:assert';
const games = ['split', 'straight', 'trivia', 'crowd', 'bluff', 'doodle', 'whosaid', 'bracket', 'cases', 'trapdoor', 'debate', 'gold', 'story', 'monster', 'haunted', 'describe'];
let fails = 0;
for (const id of games) {
  const G = await import(`../js/games/${id}.js`);
  assert.equal(typeof G.audienceView, 'function', id);
  for (let g = 0; g < 40; g++) {
    const n = Math.max(G.meta.min, 3) + (g % 4), ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
    const s = G.setup(ps, Math.random, null, { teams: Object.fromEntries(ps.map((p, i) => [p.pid, i % 2])) }); let t = Date.now(), guard = 0, seen = 0;
    while (s.phase !== 'over' && guard++ < 5000) {
      for (const a of ['aud-1', 'aud-2', 'aud-3']) { const v = G.audienceView(s, a); if (v?.options?.length && !v.closed) { seen++; G.audienceAct(s, a, { type: 'aud', pick: v.options[Math.floor(Math.random() * v.options.length)].v }); } JSON.stringify(v); }
      for (const p of ps) { const v = G.phoneView(s, p.pid); const a = G.botAct(v, Math.random); if (a) G.act(s, p.pid, a, t, Math.random); }
      G.audienceTv?.(s); JSON.stringify(G.tvView(s, t));
      t += 1500; G.tick(s, t, Math.random);
    }
    if (s.phase !== 'over') fails++;
    assert.ok(!Object.keys(s.scores || {}).some(k => k.startsWith('aud')), id + ': audience never gets a player score');
    if (g === 0) console.log(id, 'audience prompts seen', seen);
  }
}
console.log('fails', fails); process.exit(fails ? 1 : 0);
