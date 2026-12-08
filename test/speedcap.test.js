// A speed bonus is a share of the clock that is left, and the TV stretches clocks (Relaxed ×1.5, Timers Off an hour,
// the hold while the host explains). The share is capped at 1, so a stretched clock can't multiply the bonus
// (5 Dec: Real or Rubbish paid 9,000 for one right answer with Timers Off).
import assert from 'node:assert/strict';
import * as fib from '../js/games/fib.js';
import { STATEMENTS } from '../js/games/fib-bank.js';
const players = [{ pid: 'a', name: 'Ana' }, { pid: 'b', name: 'Raj' }, { pid: 'c', name: 'Mia' }];
const HOUR = 3600e3;
{
  const s = fib.setup(players, Math.random, null, {}); const t0 = Date.now();
  for (let i = 0; i < 50 && s.phase !== 'ask'; i++) fib.hostAct ? fib.hostAct(s, 'next', t0) : fib.tick(s, t0 + 1e6);
  assert.equal(s.phase, 'ask');
  s.deadline = t0 + HOUR;   // what Timers: Off does
  fib.act(s, 'a', { type: 'pick', v: !!STATEMENTS[s.q][1] }, t0);
  assert.equal(s.pickLeft.a, 1, 'Real or Rubbish: an hour on the clock still counts as a full clock, not 180 of them');
  assert.ok(s.pickLeft.a <= 1, 'Real or Rubbish: the share of time left is capped at 1, got ' + s.pickLeft.a);
}
{
  const src = (await import('node:fs')).readFileSync(new URL('../js/games/', import.meta.url).pathname + 'rebus.js', 'utf8');
  for (const g of ['fib', 'shade', 'survive', 'rebus', 'whosaid']) {
    const code = (await import('node:fs')).readFileSync(new URL(`../js/games/${g}.js`, import.meta.url).pathname, 'utf8');
    const lines = code.split('\n').filter(l => /deadline[^;]{0,40}\) ?\/ ?TIMES\./.test(l));
    assert.ok(lines.length, g + ': speed line found'); lines.forEach(l => assert.ok(/Math\.min\(1,/.test(l), g + ': time-left share is capped: ' + l.trim().slice(0, 90)));
  }
  assert.ok(src.length > 0);
}
console.log('ok speedcap');
