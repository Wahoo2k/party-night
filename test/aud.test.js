// The audience: one more vote in voting games, play-along in quiz games.
import assert from 'node:assert';
import * as L from '../js/games/ladder.js';
import * as C from '../js/games/caption.js';
import * as F from '../js/games/fib.js';
import { audFav, audPick } from '../js/games/aud.js';
const ps = ['a', 'b', 'c'].map(pid => ({ pid, name: pid.toUpperCase() }));
// a tie in the audience is nobody's favorite
{ const s = {}; audPick(s, 'k', 'x', 1); audPick(s, 'k', 'y', 2); assert.equal(audFav(s, 'k'), null); audPick(s, 'k', 'z', 2); assert.equal(audFav(s, 'k'), '2'); audPick(s, 'other', 'x', 5); assert.equal(audFav(s, 'k'), null, 'a new key starts clean'); }
// Top Floor: the audience answers along, cannot move a player, and is marked once
{
  const s = L.setup(ps); let t = Date.now() + 1e5; L.tick(s, t);
  assert.equal(L.audienceView(s, 'x').closed, false);
  L.audienceAct(s, 'x', { type: 'aud', pick: String(s.q.answer) }); L.audienceAct(s, 'y', { type: 'aud', pick: String((s.q.answer + 1) % 4) }); L.audienceAct(s, 'y', { type: 'aud', pick: '9' });
  assert.equal(L.audienceView(s, 'x').picked, String(s.q.answer)); assert.equal(L.audienceView(s, 'x').right, null, 'no answer shown while open');
  const pos = JSON.stringify(s.pos);
  ps.forEach(p => L.act(s, p.pid, { type: 'hold' }, t)); t += 1e5; L.tick(s, t);
  assert.equal(s.phase, 'result'); assert.equal(JSON.stringify(s.pos), pos);
  assert.equal(L.audienceTv(s), 'Audience: 1 of 2 right'); assert.equal(s.audRight.x, 1); assert.equal(s.audRight.y, undefined);
  const v = L.audienceView(s, 'x'); assert.equal(v.closed, true); assert.equal(v.right, String(s.q.answer)); assert.match(v.note, /You got it/);
  L.audienceAct(s, 'y', { type: 'aud', pick: String(s.q.answer) }); assert.equal(s.audRight.y, undefined, 'too late');
}
// Real or Rubbish
{
  const s = F.setup(ps); const v = F.audienceView(s, 'x'); assert.equal(v.options.length, 2);
  F.audienceAct(s, 'x', { type: 'aud', pick: '0' }); F.hostAct(s, 'next', Date.now());
  assert.match(F.audienceTv(s), /^Audience: [01] of 1 right$/);
}
// Picture Punchline: the audience's favorite counts as one more vote
{
  const s = C.setup(ps); let t = Date.now();
  ps.forEach(p => C.act(s, p.pid, { type: 'caption', text: 'A caption from ' + p.name }, t));
  assert.equal(s.phase, 'vote'); assert.equal(C.audienceView(s, 'x').options.length, 3);
  const k = s.order.indexOf('c');
  C.audienceAct(s, 'x', { type: 'aud', pick: String(k) }); C.audienceAct(s, 'y', { type: 'aud', pick: String(k) });
  C.act(s, 'a', { type: 'vote', k: s.order.indexOf('b') }, t); C.act(s, 'b', { type: 'vote', k: s.order.indexOf('a') }, t); C.act(s, 'c', { type: 'vote', k: s.order.indexOf('a') }, t);
  assert.equal(s.phase, 'result'); assert.equal(s.result.crowd, 'c'); assert.equal(s.result.tally.c, 1); assert.equal(s.result.tally.a, 2);
  assert.match(C.audienceTv(s), /audience picked/);
}
console.log('ok aud');
