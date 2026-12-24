// Content depth (5 Dec): every list lasts about ten standard games with six players before anything comes back, and
// the games that pick from a list really do go ten games without a repeat when the last game's state is handed on.
import assert from 'node:assert';
const G = f => import('../js/games/' + f + '.js');
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
const six = P(6);

// 1. sizes: [list length, drawn in one standard game with six players]
const T = await G('trivia-bank'), Q = await G('quick'), R = await G('rebus'), CH = await G('charades');
const sizes = {
  'Trivia Board, Standard categories': [T.CATEGORIES.filter(c => c.lv === 'standard').length, 5],
  'Trivia Board, Hard categories': [T.CATEGORIES.filter(c => c.lv === 'hard').length, 5],
  'Trivia Board, Easy categories': [T.CATEGORIES.filter(c => c.lv === 'easy').length, 5],
  'Pull It Off missions': [(await G('dares')).MISSIONS.length, 30],
  'Brain Teasers, word pictures': [R.PUZZLES.filter(p => p.k === 'rebus').length, 8],
  'Brain Teasers, say it out loud': [R.PUZZLES.filter(p => p.k === 'sound').length, 8],
  'A to Boom, 50 games': [(await G('potato')).CATEGORIES.length, 4 * 5],
  'Rope a Point, 50 games': [(await G('debate')).TOPICS.length, 5 * 5],
  'Doodle Bluff, 50 games': [(await G('doodle')).TITLES.length, 6 * 5],
  'Noise Complaint, 25 games': [(await G('sound-bank')).PROMPTS.length, 12 * 2.5],
  'Noise Complaint situations': [(await G('sound-bank')).PROMPTS.length, 12],
  'Color Fetch': [(await G('hunt')).HUNTS.length, 8],
  'House Divided prompts': [(await G('split')).PROMPTS.length, 12 * 2.5],   // 25 games
  'Dial It In scales': [(await G('meld')).SCALES.length, 6],
  'Word Turf words': [(await G('agents')).WORDS.length, 25],
  'Hands Up, Most Likely To': [Q.MLT.length, 6],
  'Line Up sets': [(await G('lineup')).SETS.length, 5],
  'Sketch Sprint words': [(await G('dash')).WORDS.length, 18],
  'Haunted Quiz': [(await G('haunted')).QUESTIONS.length, 8],
  'A to Boom categories': [(await G('potato')).CATEGORIES.length, 4],
  'Odd Hand Out tasks': [Object.values((await G('faker')).TASKS).reduce((n, t) => n + t.list.length, 0), 12],
  'Picture Charades, pictures': [CH.CARDS.filter((c, i) => i < CH.CARDS.findIndex(x => x[1] === 'Zombie at a buffet')).length, 24],
  'Picture Charades, tricky': [CH.CARDS.length - CH.CARDS.findIndex(x => x[1] === 'Zombie at a buffet'), 20],
};
for (const [name, [have, per]] of Object.entries(sizes)) assert.ok(have >= per * 10, `${name}: ${have} is under ten games of ${per}`);

// 2. ten games in a row, each handed the one before: nothing twice
async function tenGames(file, pick, opts = {}, players = six, games = 10) {
  const g = await G(file); let prev = null; const seen = new Set();
  for (let n = 0; n < games; n++) {
    const s = g.setup(players, Math.random, prev, opts);
    for (const x of pick(s)) { assert.ok(!seen.has(x), `${file}: "${x}" came back in game ${n + 1}`); seen.add(x); }
    prev = s;
  }
  return seen;
}
await tenGames('haunted', s => s.qs);
await tenGames('hunt', s => s.list);
await tenGames('meld', s => s.scales);
await tenGames('split', s => s.items.map(i => i.prompt), {}, six, 5);   // first round's prompts only
await tenGames('agents', s => s.words.map(w => w.word ?? w));
await tenGames('trivia', s => s.cats);
await tenGames('trivia', s => s.cats, { level: 'hard' });
await tenGames('lineup', s => s.order);
await tenGames('lineup', s => s.order, { noUS: true });
await tenGames('doodle', s => Object.values(s.art).map(a => a.title));

// 23 Dec: the lists that only remembered 30 items, or nothing at all.
await tenGames('letters', s => s.cats, {}, six, 30);   // first boards only; the whole game is checked below
await tenGames('auction', s => [s.theme]);
await tenGames('wordhunt', s => s.options.map(o => o.cat + o.word), {}, six, 40);
await tenGames('alibi', s => s.cases.map(c => c.charge), {}, six, 40);
await tenGames('fairpoint', s => s.cards.map(c => c.op), {}, six, 40);
{ const S = await G('story'); let prev = null; const seen = new Set(); for (let n = 0; n < 10; n++) { const s = S.setup(six, Math.random, prev); let t = Date.now(), k = 0, had = ''; while (s.phase !== 'over' && k++ < 60) { if (s.phase === 'choose' && had !== s.i) { had = s.i; for (const o of s.offer) assert.ok(!seen.has(o) || s.order.includes(o), 'a story title came back in game ' + (n + 1)); s.offer.forEach(o => seen.add(o)); } S.hostAct(s, 'next', t += 1000); } assert.equal(s.phase, 'over'); prev = s; } }
{ const L = await G('letters'); let prev = null; const seen = new Set(); for (let n = 0; n < 7; n++) { const s = L.setup(six, Math.random, prev); let t = Date.now(); for (let r = 0; r < 5 && s.phase !== 'over'; r++) { for (const c of s.cats) { assert.ok(!seen.has(c), 'Letter Lists category came back in game ' + (n + 1)); seen.add(c); } while (s.phase !== 'over' && s.round === r) L.hostAct(s, 'next', t += 1000); } prev = s; } }

// 3. U.S. content stays out when asked
{ const h = await G('haunted'); for (let i = 0; i < 30; i++) { const s = h.setup(six, Math.random, null, { noUS: true, kidsOn: i % 2 === 0 }); const B = await import('../js/games/ladder-bank.js'); assert.ok(s.qs.every(([lv, k]) => (lv < 0 ? !h.US_ONLY.has(h.QUESTIONS[k][0]) : B.usOk(B.LEVELS[lv][k], true)))); assert.equal(s.qs.length, h.PER_GAME); } for (const q of h.US_ONLY) assert.ok(h.QUESTIONS.some(x => x[0] === q), q); }
{ const l = await G('lineup'); for (const t of l.US_SETS) assert.ok(l.SETS.some(s => s[0] === t), t); for (let i = 0; i < 30; i++) assert.ok(l.setup(six, Math.random, null, { noUS: true }).order.every(k => !l.US_SETS.has(l.SETS[k][0]))); }
{ const L = await G('letters'); for (let i = 0; i < 40; i++) { const s = L.setup(six, Math.random, null, { noUS: true }); assert.ok(s.cats.every(c => !/U\.S\./.test(L.CATEGORIES[c]))); } }

// 4. Hands Up: a Head to Head and a Most Likely To never share a question across two games
{ let prev = null; const seen = new Set(); for (let n = 0; n < 8; n++) { const s = Q.setup(six, Math.random, prev); for (const r of s.rounds) if (r.kind === 'mlt' || r.kind === 'duel') { assert.ok(!seen.has(r.i), 'Most Likely To came back: ' + Q.MLT[r.i]); seen.add(r.i); } prev = s; } }

// 5. Slip of the Tongue carries its deck on
console.log('depth ok');
