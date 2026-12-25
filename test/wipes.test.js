// The wipes between rounds (roundWipe in js/tv.js; Tom, 22 Dec: only after a round). A game's WIPE_TO names the steps
// that open a new round; each has to be a real step, reached straight from a round's result.
import assert from 'node:assert';
import fs from 'node:fs';
import { GAMES } from '../js/games/index.js';
const REVEALISH = /reveal|result|score|answer|roundEnd|handEnd|tally|show/i;   // as in js/tv.js
let clock = 1.7e12, checked = 0; const realNow = Date.now; Date.now = () => clock;
for (const [id, G] of Object.entries(GAMES)) {
  assert.ok(!G.NO_WIPE, `${id}: NO_WIPE does nothing since 22 Dec; a game without WIPE_TO never wipes`);
  if (!G.WIPE_TO) continue;
  const players = Array.from({ length: 4 }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), into = {};
  const s = G.setup(players, Math.random, null, {}); let was = s.phase;
  for (let i = 0; i < 3000 && s.phase !== 'over'; i++) {
    for (const p of players) { try { const a = G.botAct?.(G.phoneView(s, p.pid, clock), Math.random); if (a) G.act(s, p.pid, a, clock); } catch {} }
    clock += 800; G.tick?.(s, clock, Math.random);
    if (i % 60 === 59) G.hostAct?.(s, 'next', clock, Math.random);
    if (s.phase !== was) { (into[s.phase] ??= new Set()).add(was); was = s.phase; }
  }
  for (const p of G.WIPE_TO) assert.ok([...(into[p] || [])].some(f => (G.WIPE_FROM ? G.WIPE_FROM.includes(f) : REVEALISH.test(f))), `${id}: '${p}' never follows a round's result (came from ${[...(into[p] || [])]})`);
  checked++;
}
Date.now = realNow;
assert.ok(checked >= 5);
// A game's own wipe (WIPES in js/tv.js, 24 Dec): it can play, and its pictures, its styles and its sounds are there.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), src = read('js/tv.js').match(/const WIPES = (\{[\s\S]*?\n\});/)[1], WIPES = new Function('return ' + src)(), css = read('css/wipes.css');
for (const [id, w] of Object.entries(WIPES)) {
  assert.ok(GAMES[id]?.WIPE_TO, `${id} has a wipe but no WIPE_TO, so it never plays`);
  assert.ok(css.includes(`.in .gw-${id}`) && css.includes(`.out .gw-${id}`), `${id}: css/wipes.css has no way in or out`);
  for (const p of w.pics) assert.ok(fs.existsSync(new URL(`../art/clips/wipes/${id}-${p}.webp`, import.meta.url)), `${id}: picture ${p} is missing`);
  for (const [, snd] of w.snd) assert.ok(fs.existsSync(new URL(`../audio/sfx/${snd}.mp3`, import.meta.url)), `${id}: no sound ${snd}`);
}
 console.log('wipes ok:', checked, 'games');
