// Picture Punchline: a silly picture goes up on the TV. Everyone writes a caption for it, then everyone votes for the
// best one that is not their own. A vote is worth 100 to the writer, and the round's favorite gets a bonus.
import { audPick, audMine, audFav, audCount } from './aud.js';
import { askSpelling, tidyCase } from '../tidy.js';
import { voterFaces, pageOf } from '../reveal.js';
import { esc } from '../ui.js';
import { winnerLine, topNames } from './say.js';
import { isRude } from '../names.js';

export const meta = {
  id: 'caption',
  name: 'Picture Punchline',
  min: 3,
  max: 10,
  blurb: 'A silly picture, and everyone writes the caption. Vote for the funniest.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

// The pictures, as art/<name>.jpg, with a plain description (shown to nobody; it is here for whoever maintains the list).
export const PICS = [
  ['cap-01', 'a raccoon in a suit presenting a chart to pigeons'], ['cap-02', 'a T. rex failing to make a bed'], ['cap-03', 'a stressed cat doing paperwork'], ['cap-04', 'a job interview where the candidate is wearing a full suit of armor'],
  ['cap-06', 'an office meeting where a horse sits at the table and nobody mentions it'], ['cap-08', 'two astronauts on the moon staring at a parking ticket on their rover'], ['cap-09', 'a doctor showing a patient an x-ray with a rubber duck in it'],
  ['cap-05', 'a couple at a fancy restaurant; the waiter is presenting a single pea under a silver dome'], ['cap-07', 'a man asleep on a pool float drifting far out at sea past a lighthouse and a cargo ship'], ['cap-10', 'a wedding where the groom is checking his phone and the bride is checking hers'], ['cap-11', 'a firefighter up a tree while a cat on the ground watches'], ['cap-12', 'a pirate at an airport security checkpoint emptying hooks and swords into a tray'],
  ['cap-13', 'a dentist\'s waiting room where a great white shark in a cardigan reads a magazine and the other patients lean away'],
  ['cap-14', 'a sauna where a snowman sits calmly between two sweating, worried men'],
  ['cap-15', 'two removal men carrying a grand piano up a rope ladder into a treehouse'],
  ['cap-16', 'a crowded office elevator with a dripping scuba diver in full gear among the suits'],
  ['cap-17', 'a lifeguard on a tall chair seriously watching over a puddle in an empty car park'],
  ['cap-18', 'a yoga class with a giraffe in the back row, neck bent under the ceiling'],
  ['cap-19', 'a librarian sternly shushing a full brass marching band parading between the bookshelves'],
  ['cap-20', 'a bear in a business suit waiting in a coffee-shop line while everyone else stares straight ahead'],
  ['cap-21', 'a knight in full armor standing in an airport security scanner, the guard rubbing his eyes'],
  ['cap-22', 'a family portrait on a sofa where one of the family is a garden gnome, everyone smiling normally'],
  ['cap-23', 'a cat sitting at the head of a boardroom table while the executives take notes'],
  ['cap-24', 'a hot-air balloon stuck in a backyard tree, the homeowner below holding a rake'],
  ['cap-25', 'an octopus working a fast-food counter alone, every arm on a different job'],
  ['cap-26', 'two snails neck and neck at the finish line while a packed grandstand goes wild'],
  ['cap-27', 'a ghost in a dentist\'s chair, the dentist peering into its empty mouth with a little mirror'],
  ['cap-28', 'a pirate ship parked across supermarket parking spaces, the crew loading grocery bags'],
  ['cap-29', 'a goat standing on the roof of a small car in a traffic jam while the driver calmly reads his newspaper'],
  ['cap-30', 'a camping tent pitched in an office cubicle, a man roasting a marshmallow over the desk lamp as a coworker peers over the wall'],
  ['cap-31', 'a tired old wizard on hold on a kitchen phone, tapping his wand on the table'],
  ['cap-32', 'a jury box full of stern owls glaring at a sweating mouse in a suit at the defense table'],
  ['cap-33', 'a mermaid reading the newspaper in a clawfoot bathtub while the homeowner stands in the doorway holding a towel'],
  ['cap-34', 'a squirrel in spectacles giving a serious slideshow on the anatomy of an acorn to a table of squirrels'],
  ['cap-35', 'a creaky robot stuck mid-pose and steaming in a yoga class while everyone around it holds their poses easily'],
  ['cap-36', 'a rush-hour city bus packed with sheep, the human passengers squeezed in among them'],
  ['cap-37', 'a beaming man presenting his perfectly striped lawn, the size of a doormat, in a huge field of weeds'],
  ['cap-38', 'a dragon in a party hat, sweating, trying very gently to blow out one candle on a cupcake while the hosts lean away'],
  ['cap-39', 'a proud chef wheeling in a towering wedding cake that is tipping over, the bride, groom and guests frozen mid-gasp'],
  ['cap-40', 'an astronaut in a full spacesuit at a laundromat, studying a single sock'],
  ['cap-41', 'an old lighthouse keeper in oilskins, arms folded, watching a giant rubber duck ride a huge storm wave'],
  ['cap-42', 'a cool penguin in sunglasses on a poolside lounger sipping iced water while the sunburnt guests around it melt'],
  ['cap-43', 'a stage magician hauling a bewildered accountant, calculator and ledger in hand, out of a top hat'],
  ['cap-44', 'a giraffe in a bow tie sitting in a cinema with a tub of popcorn, everyone in the rows behind leaning to see past its neck'],
  ['cap-45', 'a viking longship full of grim, soapy vikings being dragged through an automatic car wash'],
  ['cap-46', 'a serene grandmother knitting a long pink scarf in an armchair in the middle of a heavy-metal mosh pit'],
  ['cap-47', 'a solemn dog in a collar and tie at a job interview, a stack of chewed-up papers on the desk in front of it'],
  ['cap-48', 'a melting snowman in sunglasses under a beach umbrella, fanning himself and looking worried'],
  ['cap-49', 'an elephant playing hide-and-seek with children in a park, "hiding" behind a thin lamp post'],
  ['cap-50', 'an ordinary middle-aged man in a red cape, its tail caught in a revolving door, while a doorman watches'],
  ['cap-51', 'an old man scratching his head over a park chess table while the pigeon opposite has taken almost all his pieces'],
  ['cap-52', 'a smiling bride and groom cutting a tall wedding cake with a chainsaw while the guests calmly applaud and sip champagne'],
  ['cap-53', 'an exhausted mountain climber reaching a snowy summit and finding a lit-up drinks vending machine there'],
  ['cap-54', 'a ghost at a clothes-shop fitting room while the clerk holds up a plain white sheet with two eye holes on a hanger'],
  ['cap-55', 'a cow lying on a therapist\'s couch while the therapist in his armchair takes notes'],
  ['cap-56', 'a whole formal orchestra playing kazoos while one sweating violinist plays in deadly earnest'],
  ['cap-57', 'a frog in a suit and tie giving a speech from a birch-stump lectern on a lily pad to a pond full of frogs'],
  ['cap-58', 'a man in a flat cap trying to parallel-park a canoe between two cars while a parking officer and his basset hound wait'],
  ['cap-59', 'a tortoise in a bow tie at a speed-dating table, the hourglass nearly run out and its date checking her watch'],
  ['cap-60', 'a scarecrow waiting at a bus stop among commuters, a crow perched on every head except his'],
  ['cap-61', 'a family happily picnicking while a beekeeper in a full suit stands beside them completely covered in bees'],
  ['cap-62', 'a contented sloth cashier slowly scanning one tin while a supermarket queue of despairing shoppers stretches out of sight'],
  ['cap-63', 'a knight in full armour on horseback at a fast-food drive-through window, the worker reaching up with one tiny paper bag'],
  ['cap-64', 'a family road trip with the dog at the wheel while dad hangs his head out of the back window, tongue flapping in the wind'],
  ['cap-65', 'a man in a parka shovelling snow from his igloo on a sunny suburban street while his neighbours mow their lawns'],
  ['cap-66', 'a hopeful hedgehog in a party hat at the front door of a house party while every guest hoists their balloons out of reach'],
  ['cap-67', 'a family sitting on the rug watching television while the goldfish in its bowl has the sofa cushion, the remote beside it'],
  ['cap-68', 'a man in full armour sunbathing on a beach towel while the man beside him fries an egg on his hot breastplate'],
  ['cap-69', 'a stern crossing guard stopping a line of traffic so a chicken can cross the road at the crosswalk'],
  ['cap-70', 'a gloomy white snow beast at a ski-rental counter holding a tiny red boot to its huge foot while the clerk offers a bigger one'],
  ['cap-71', 'a flustered man clutching a melon beside a self-checkout buried under a heap of fruit, vegetables and bread, the machine smoking while the attendant watches'],
  ['cap-72', 'a mime trapped in a real glass box in a zoo enclosure, a family snacking at the railing as they watch'],
  ['cap-73', 'a raccoon family at a candlelit dinner inside a tipped-over garbage can, napkins on, father carving a fish skeleton'],
  ['cap-74', 'a submarine periscope rising out of the backyard pool in the middle of a barbecue, the dad in his apron frozen with the tongs'],
  ['cap-75', 'a beaming dad sitting on the wobbly flat-pack chair he just built, surrounded by hundreds of leftover screws, his wife unimpressed in the doorway'],
  ['cap-76', 'a polar bear pondering the flavours at an ice-cream van window while the vendor sweats and an impatient family queues behind'],
  ['cap-77', 'a pigeon in a suit with a briefcase hailing a yellow taxi on a busy city street, the cabbie doing a double take'],
  ['cap-78', 'a serene man in a trench coat walking his goldfish in a bowl on a little wheeled cart through the park while dog-walkers stare'],
  ['cap-79', 'a giant tortoise ring bearer inching up the wedding aisle with the rings on a cushion on its shell while everyone waits'],
  ['cap-80', 'a stern lion under the salon dryer with its mane in curlers while the hairdresser trembles with her comb and scissors'],
  ['cap-81', 'a hamster running in a giant wheel wired up to power the lights of an open-plan office while the staff type on as normal'],
  ['cap-82', 'a museum night guard asleep in his armchair while the dinosaur skeleton has stepped off its platform and tiptoes toward the doors'],
  ['cap-83', 'a calm mountain goat standing on one tiny hold halfway up a climbing-gym wall while the sweating human climbers cling on around it'],
  ['cap-84', 'two neighbours jousting on ride-on mowers with garden rakes for lances and bin-lid shields while their wives watch over the fence with lemonade'],
  ['cap-85', 'a weary car-wash attendant scrubbing a flying saucer while its small green owner waits beside it holding the keys'],
  ['cap-86', 'hikers posing for a group photo in a mountain meadow, smiling through gritted teeth as a big cow pushes into the middle of the shot'],
  ['cap-87', 'a huge bearded lumberjack at a garden tea party sipping from a tiny china cup, his axe propped on his chair, two delighted old ladies beside him'],
];
// Planned pictures wait in PLANNED until their file exists. New ones follow the same style: a deadpan gag cartoon of an awkward moment, drier and
// more grown-up than a children's book, with no words in the picture. Add each to PICS once its file is in art/.
export const PLANNED = [];
export const EACH = 100, FAVORITE = 100;
// After the clock runs out on these screens the TV waits for the remote to tap Next (js/tv.js HOLD), up to 20 s.
export const HOLD = ['result'];
// The last picture of the game is worth this many times as much.
export const FINAL = 2;
export const TIMES = { write: 60000, vote: 25000, settle: 3400, after: 7000 };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function cleanCaption(t) { const x = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 80); if (x.length < 2) return { ok: false, why: 'Write a few words.' }; if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' }; return { ok: true, text: x }; }
const BOT_LINES = ['Monday again.', 'Nobody told me about this in the interview.', 'This is fine. Everything is fine.', 'And that is when I knew I had made a mistake.', 'We do not talk about last time.', 'Nailed it.', 'I was told there would be snacks.', 'Day 3. They still suspect nothing.'];

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const max = opts.short ? 3 : opts.long ? 6 : 4;
  let deck = (prev?.deck || []).slice(); if (deck.length < max) deck = shuffle(PICS.map((_, i) => i), rnd);
  const s = {
    game: 'caption', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    pics: deck.splice(0, max), deck, n: 0, caps: {}, order: [], votes: {}, result: null, settled: false, settleAt: 0,
    phase: 'write', deadline: Date.now() + TIMES.write + 3000,
  };
  return s;
}
function toVote(s, now, rnd) {
  s.order = shuffle(Object.keys(s.caps), rnd);   // shown in a mixed-up order so nobody can tell whose is whose
  if (s.order.length < 2) return result(s, now);
  s.phase = 'vote'; s.round++; s.deadline = now + TIMES.vote;
}
// Tonight's highlights (Tom, 30 Nov): the game's best moment so far, for the end-of-night recap (js/tv.js countNight).
const topMoment = (s, text, by, n, label) => { if (text && n > 0 && (!s.top || n > s.top.n)) s.top = { text: String(text).slice(0, 90), by, n, label }; };
function result(s, now) {
  const before = { ...s.scores }, tally = Object.fromEntries(s.order.map(p => [p, 0]));
  Object.values(s.votes).forEach(p => (tally[p] = (tally[p] || 0) + 1));
  const top = Math.max(0, ...Object.values(tally)), fav = top > 0 ? s.order.filter(p => tally[p] === top) : [];
  const ak = audFav(s, 'c' + s.n), crowd = ak !== null ? s.order[Number(ak)] : null; if (crowd) tally[crowd]++;   // the audience's favorite counts as one more vote
  const top2 = Math.max(0, ...Object.values(tally)), fav2 = top2 > 0 ? s.order.filter(p => tally[p] === top2) : [];
  const x = s.n + 1 >= s.pics.length ? FINAL : 1;   // last picture: double
  s.order.forEach(p => (s.scores[p] += x * (tally[p] * EACH + (fav2.includes(p) ? FAVORITE : 0))));
  s.mult = x;
  s.result = { before, tally, fav: fav2, crowd };
  fav2.forEach(p => topMoment(s, s.caps[p], nameOf(s, p), tally[p] * (s.mult || 1), 'Best caption'));
  s.settled = false; s.settleAt = now + TIMES.settle;
  s.phase = 'result'; s.round++; s.deadline = s.settleAt + TIMES.after;
}
export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'write' && a.type === 'caption' && !s.caps[pid]) {
    const r = cleanCaption(a.text); if (!r.ok) return s;
    s.caps[pid] = tidyCase(r.text); if (s.players.every(p => s.caps[p.pid])) toVote(s, now, rnd);
  } else if (s.phase === 'vote' && a.type === 'vote' && s.votes[pid] === undefined) {
    const k = Number(a.k), who = s.order[k]; if (!who || who === pid) return s;
    s.votes[pid] = who; if (s.players.every(p => s.votes[p.pid] !== undefined)) result(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') toVote(s, now, rnd);
  else if (s.phase === 'vote') result(s, now);
  else if (s.phase === 'result') { if (s.n + 1 >= s.pics.length) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.n++; s.caps = {}; s.order = []; s.votes = {}; s.result = null; s.settled = false; s.phase = 'write'; s.round++; s.deadline = now + TIMES.write; } }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'result' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'write') return s.n === 0 ? 'Welcome to Picture Punchline! Here is a picture. Write the funniest caption you can.' : s.n + 1 >= s.pics.length && FINAL > 1 ? 'Final round, double points!' : say(['Next picture. Caption it!', 'Another one. Make it funny.', 'New picture, new captions.', 'What is going on here? You tell us.'], s.n);
  if (s.phase === 'vote') return say(['The captions are in. Vote for the best one!', 'Read them all, then pick your favorite.', 'Which one made you laugh? Vote now.'], s.n);
  if (s.phase === 'result') { const f = s.result.fav.length; return !f ? 'No votes at all? Tough crowd.' : f > 1 ? 'A tie for favorite!' : say(['We have a favorite!', 'The room has spoken.', 'And that one wins the round.'], s.n); }
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'write') return s.n === 0 ? { sound: 'fanfare', wait: 1500, title: 'Picture Punchline', sub: 'Write the funniest caption' } : { sound: 'join', wait: 500 };
  if (s.phase === 'vote') return { sound: 'vote', wait: 300 };
  if (s.phase === 'result') return s.settled ? null : { sound: 'drumroll', wait: TIMES.settle - 400 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'write' && !v.done) return { type: 'caption', text: BOT_LINES[Math.floor(rnd() * BOT_LINES.length)] };
  if (v.phase === 'vote' && v.voted === null && v.options?.length) return { type: 'vote', k: v.options[Math.floor(rnd() * v.options.length)].k };
  return null;
}
export function tvView(s, now = Date.now()) {
  const held = s.phase === 'result' && !s.settled;
  const v = { phase: s.phase, n: s.n + 1, of: s.pics.length, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s, held ? s.result.before : s.scores) };
  if (s.phase === 'over') return v;
  v.pic = PICS[s.pics[s.n]][0];
  if (s.phase === 'write') v.players = s.players.map(p => ({ name: p.name, done: !!s.caps[p.pid] }));
  if (s.phase === 'vote') { v.caps = s.order.map(p => s.caps[p]); v.voted = Object.keys(s.votes).length; v.total = s.players.length; }
  if (s.phase === 'result') { v.settled = !!s.settled; v.rows = s.order.map(p => ({ text: s.caps[p], by: nameOf(s, p), voters: Object.entries(s.votes).filter(([, x]) => x === p).map(([q]) => nameOf(s, q)), votes: s.result.tally[p], fav: s.result.fav.includes(p), pts: (s.mult || 1) * (s.result.tally[p] * EACH + (s.result.fav.includes(p) ? FAVORITE : 0)) })).sort((a, b) => b.votes - a.votes); }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const held = s.phase === 'result' && !s.settled;
  const v = { phase: s.phase, n: s.n + 1, of: s.pics.length, score: held ? s.result.before[pid] : s.scores[pid] };
  if (s.phase !== 'over') v.pic = PICS[s.pics[s.n]][0];
  if (s.phase === 'write') v.done = !!s.caps[pid];
  if (s.phase === 'vote') { v.voted = s.votes[pid] === undefined ? null : s.order.indexOf(s.votes[pid]); v.options = s.order.map((p, k) => ({ k, text: s.caps[p], mine: p === pid })).filter(o => !o.mine); }
  if (s.phase === 'result') { v.settled = !!s.settled; if (s.settled) { v.votes = s.result.tally[pid] || 0; v.fav = s.result.fav.includes(pid); v.pts = (s.mult || 1) * (v.votes * EACH + (v.fav ? FAVORITE : 0)); v.wrote = !!s.caps[pid]; } }
  if (s.phase === 'over') { const r = ranking(s); v.place = r.filter(x => x.score > s.scores[pid]).length + 1; v.winner = r[0].name; v.tied = v.place === 1 && topNames(r).length > 1; v.winLine = winnerLine(r); }
  return v;
}

let revKey = '', revAt = 0;
const picHtml = pic => `<div class="cppic"><img src="art/${pic}.jpg" alt=""></div>`;
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'write') h = `<p class="cat">Picture ${v.n} of ${v.of} <span class="clock small ${v.left <= 10 ? 'hurry' : ''}">${v.left}</span></p><div class="cprow">${picHtml(v.pic)}<div class="cpside"><h2 class="cphead">What is the caption?</h2><p class="wsrule">Write it on your phone. Funniest wins.</p><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div></div></div><button class="btn ghost" data-host="next">Show the captions</button>`;
  if (v.phase === 'vote') h = `<p class="cat">Picture ${v.n} of ${v.of} · vote on your phone · ${v.voted} of ${v.total} <span class="clock small">${v.left}</span></p><div class="cprow">${picHtml(v.pic)}<div class="cpside"><div class="cpcaps">${v.caps.map((c, i) => `<div style="animation-delay:${i * 250}ms">“${esc(c)}”</div>`).join('')}</div></div></div><button class="btn ghost" data-host="next">Close voting</button>`;
  if (v.phase === 'result') {
    const key = 'r' + v.n, n = v.rows.length; if (revKey !== key) { revKey = key; revAt = Date.now(); import('../sfx.js').then(m => { v.rows.forEach((r, i) => setTimeout(() => m.play(i === 0 && r.votes ? 'win' : r.votes ? 'points' : 'pop'), 500 + (n - 1 - i) * 450)); if (v.rows[0]?.votes) setTimeout(() => m.play('laugh'), 800 + n * 450); }).catch(() => {}); }
    const el0 = Date.now() - revAt;   // the list fills from the bottom, so the favorite lands last
    const at = i => 500 + (n - 1 - i) * 450 - el0;
    const row = (r, i) => `<div class="${r.fav ? 'fav' : ''}" style="animation-delay:${at(i)}ms"><span>“${esc(r.text)}”</span><small>${esc(r.by)} · ❤️ ${r.votes}${r.fav ? ' · favorite' : ''}</small>${voterFaces(r.voters, `${(at(i) + 350) / 1000}s`)}<em>${r.pts ? '+' + r.pts : ''}</em></div>`;
    // A full room: six at a time, lowest votes first, so the favorite's page comes last and every line stays big.
    const pages = pageOf(n).reverse();
    const list = !n ? '<div class="cpcaps res"><div><span>Nobody wrote a caption!</span></div></div>'
      : pages.length < 2 ? `<div class="cpcaps res">${v.rows.map(row).join('')}</div>`
      : `<div class="rvpages">${pages.map(([a, b], p) => `<div class="cpcaps res rvpage" style="--pin:${p ? at(b - 1) - 300 : -el0}ms;--pout:${p < pages.length - 1 ? at(pages[p + 1][1] - 1) - 300 + 'ms' : '9999s'}">${v.rows.slice(a, b).map((r, k) => row(r, a + k)).join('')}<p class="rvpgno">${p + 1} of ${pages.length}</p></div>`).join('')}</div>`;
    h = `<p class="cat">Picture ${v.n} of ${v.of}</p><div class="cprow">${picHtml(v.pic)}<div class="cpside">${list}</div></div><button class="btn" data-host="next">${v.n < v.of ? 'Next picture' : 'Finish'}</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;   // the shared end screen draws the podium
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel cp">${h}</div>${scores}</div>`;
}
let typed = { key: '', text: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winLine || `${v.winner} wins`)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  const pic = `<img class="cpthumb" src="art/${v.pic}.jpg" alt="">`;
  if (v.phase === 'result') { el.innerHTML = !v.settled ? '<h2>Watch the TV…</h2>' : `<h2 class="${v.pts ? 'win' : ''}">${!v.wrote ? 'No caption from you' : v.fav ? `The favorite! +${v.pts}` : v.votes ? `❤️ ${v.votes} · +${v.pts}` : 'No votes this time'}</h2><p class="muted">${v.score.toLocaleString()} points</p>`; return; }
  if (v.phase === 'vote') {
    el.innerHTML = v.voted !== null ? '<h2>Vote in ❤️</h2><p class="say">Waiting for everyone else…</p>' : `${pic}<h2 class="cpvq">Which caption is best?</h2><div class="opts">${v.options.map(o => `<button class="opt" data-k="${o.k}">${esc(o.text)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => send({ type: 'vote', k: +b.dataset.k })));
    return;
  }
  if (v.done) { el.innerHTML = '<h2>Sent ✓</h2><p class="say">Waiting for everyone else…</p>'; return; }
  const key = 'c' + v.n; if (typed.key !== key) typed = { key, text: '' };
  if (el.querySelector('#cpf') && el.dataset.cp === key) return;   // typing is never interrupted by a redraw
  el.dataset.cp = key;
  el.innerHTML = `${pic}<h2>Write a caption</h2><form id="cpf"><textarea id="cpt" maxlength="80" rows="3" placeholder="What is going on here?">${esc(typed.text)}</textarea><p class="lose" id="err"></p><button class="btn" type="submit">Send</button></form>`;
  const f = el.querySelector('#cpf'), t = f.querySelector('#cpt'); t.oninput = () => { typed.text = t.value; };
  f.onsubmit = e => { e.preventDefault(); const r = cleanCaption(t.value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { f.querySelector('button').disabled = true; delete el.dataset.cp; send({ type: 'caption', text: t }); }); };
}

// The audience votes too; their favorite counts as one more vote.
export function audienceView(s, pid) {
  if (s.phase !== 'vote') return null;
  return { q: 'Which caption is best?', options: s.order.map((p, k) => ({ v: String(k), label: s.caps[p] })), picked: audMine(s, 'c' + s.n, pid) };
}
export function audienceAct(s, pid, a) { if (s.phase === 'vote' && a?.type === 'aud' && s.order[Number(a.pick)]) audPick(s, 'c' + s.n, pid, Number(a.pick)); }
export function audienceTv(s) {
  if (s.phase === 'vote') { const n = audCount(s, 'c' + s.n); return n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones'; }
  return s.phase === 'result' && s.result?.crowd ? `The audience picked "${s.caps[s.result.crowd]}": one more vote` : '';
}

// The bar at the top of the phone (DESIGN rule 7).
export function phoneHelp(v) {
  if (v.phase === 'write') return v.done ? { wait: true } : { now: 'Write a funny caption for the picture.' };
  if (v.phase === 'vote') return v.voted !== null ? { wait: true } : { now: 'Tap the funniest caption. Not your own.' };
  return v.phase === 'result' ? { wait: true } : null;
}
