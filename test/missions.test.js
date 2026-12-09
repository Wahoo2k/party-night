import * as G from '../js/games/missions.js';
import assert from 'node:assert';
let fails = 0; const w = { crew: 0, traitors: 0 };
for (let g = 0; g < 1500; g++) {
  const n = 5 + (g % 6);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 2000) {
    for (const p of players) if (Math.random() < 0.9) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 3000; G.tick(s, t);
  }
  if (s.phase !== 'over') fails++; else w[s.winner]++;
}
// loyal crew can't fail; crew never sees traitors
const ps = [0, 1, 2, 3, 4].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(ps);
const loyal = ps.find(p => !s.traitors.includes(p.pid)).pid;
assert.deepEqual(G.phoneView(s, loyal).partners, []);
assert.equal(G.tvView(s).traitors, null);
G.hostAct(s, 'next'); G.hostAct(s, 'next'); ps.forEach(p => G.act(s, p.pid, { type: 'vote', yes: true })); G.hostAct(s, 'next');
assert.equal(s.phase, 'mission');
s.team.forEach(pid => G.act(s, pid, { type: 'play', ok: false }));
assert.equal(s.lastMission.fails, s.team.filter(p => s.traitors.includes(p)).length);
// 8 Dec (C056): our own sizes; the Fixer swaps one person once per team, votes start again, and the wrench passes on
for (const n of [5, 6, 7, 8, 9, 10]) { assert.equal(G.SIZES[n].length, 5); assert.ok(Math.max(...G.SIZES[n]) < n); }
{ const s2 = G.setup(ps); G.hostAct(s2, 'next'); G.hostAct(s2, 'next'); assert.equal(s2.phase, 'vote');
  const fx = s2.fixer, out = s2.team.find(p => p !== fx), inn = ps.map(p => p.pid).find(p => !s2.team.includes(p));
  G.act(s2, ps.find(p => p.pid !== fx).pid, { type: 'fix', out, in: inn }); assert.equal(s2.fix, null, 'only the Fixer');
  G.act(s2, s2.team.find(p => p !== fx) === out ? out : out, { type: 'vote', yes: true });
  G.act(s2, fx, { type: 'fix', out, in: inn }); assert.ok(s2.team.includes(inn) && !s2.team.includes(out)); assert.equal(s2.fixer, out); assert.deepEqual(s2.votes, {});
  const t2 = s2.team.find(p => p !== out), back = ps.map(p => p.pid).find(p => !s2.team.includes(p));
  G.act(s2, out, { type: 'fix', out: t2, in: back }); assert.ok(s2.team.includes(t2), 'one swap per team');
  assert.equal(G.phoneView(s2, out).canFix, false); assert.equal(G.tvView(s2).fix.out, nameOfP(out)); }
function nameOfP(pid) { return ps.find(p => p.pid === pid).name; }
console.log('fails', fails, w);
process.exit(fails ? 1 : 0);
