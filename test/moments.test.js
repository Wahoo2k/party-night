// Shareable moments: only at the right moment, only what the TV showed, never for a game without a maker.
import assert from 'node:assert';
import { momentOf } from '../js/moments.js';
assert.equal(momentOf('trivia', 'Trivia', { phase: 'reveal' }), null);
assert.equal(momentOf('funny', 'Fill in the Funny', { phase: 'vote', prompt: 'p', answers: [{ text: 'a', votes: null }, { text: 'b', votes: null }] }), null, 'not while voting');
const f = momentOf('funny', 'Fill in the Funny', { phase: 'result', prompt: 'The worst GPS line', answers: [{ text: 'a', name: 'A', votes: 1 }, { text: 'b', name: 'B', votes: 3 }] });
assert.deepEqual(f, { game: 'Fill in the Funny', kind: 'quote', ask: 'The worst GPS line', text: 'b', by: 'B', foot: '3 votes' });
assert.equal(momentOf('funny', 'F', { phase: 'result', prompt: 'p', answers: [{ text: 'a', votes: 0 }, { text: 'b', votes: 0 }] }), null, 'nobody voted');
assert.equal(momentOf('caption', 'C', { phase: 'result', settled: false, pic: 'cap-1', rows: [{ text: 't', by: 'A', votes: 2 }] }), null);
assert.equal(momentOf('caption', 'C', { phase: 'result', settled: true, pic: 'cap-1', rows: [{ text: 't', by: 'A', votes: 2 }] }).pic, 'art/cap-1.jpg');
assert.equal(momentOf('sketch', 'S', { phase: 'reveal', last: false, entries: [{ kind: 'text', text: 'a cat' }] }), null);
const sk = momentOf('sketch', 'S', { phase: 'reveal', last: true, entries: [{ kind: 'text', text: 'a cat', name: 'A' }, { kind: 'draw', strokes: [{ c: 1, w: 1, p: [1, 2, 3, 4] }], name: 'B' }] });
assert.equal(sk.steps.length, 2); assert.ok(sk.steps[1].draw); assert.ok(sk.title.includes('a cat'));
const aw = momentOf('fib', 'Real or Rubbish', { phase: 'over' }, { awards: [['Most robbed', 'A', 'lost 300']] });
assert.equal(aw.kind, 'list'); assert.deepEqual(aw.who, ['A']);
assert.equal(momentOf('fib', 'Real or Rubbish', { phase: 'over' }, { awards: [] }), null);
assert.equal(momentOf('funny', 'F', null), null);
console.log('ok moments');
