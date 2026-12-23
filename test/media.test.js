// Sounds come from R2 only once it answers (js/media.js); otherwise they stay on the site.
import test from 'node:test';
import assert from 'node:assert/strict';
let n = 0;
async function load(hostname, answer, search = '') {
  const asked = [];
  globalThis.location = { hostname, search };
  globalThis.fetch = async (u, o) => { asked.push([u, o.method]); await new Promise(r => setTimeout(r, 30)); return answer(); };
  const m = await import(`../js/media.js?t=${n++}`), before = m.AUDIO, ok = await m.mediaReady;
  return { before, ok, after: m.AUDIO, asked };
}
test('moves to R2 once it answers', async () => {
  const r = await load('couchcommotion.com', () => ({ ok: true }));
  assert.equal(r.before, 'audio/'); assert.equal(r.ok, true);
  assert.equal(r.after, 'https://media.couchcommotion.com/audio/');
  assert.deepEqual(r.asked, [['https://media.couchcommotion.com/audio/sfx/applause.mp3', 'HEAD']]);
});
test('stays on the site when R2 is out of reach or has no files', async () => {
  assert.equal((await load('couchcommotion.com', () => { throw new TypeError('Failed to fetch'); })).after, 'audio/');
  assert.equal((await load('couchcommotion.com', () => ({ ok: false }))).after, 'audio/');
});
test('local runs never ask', async () => {
  for (const [h, s] of [['localhost', ''], ['couchcommotion.com', '?local=1']]) {
    const r = await load(h, () => ({ ok: true }), s); assert.equal(r.after, 'audio/'); assert.equal(r.asked.length, 0);
  }
});
