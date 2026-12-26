// Fair Point (19 Dec, Tom picked it for Showtime as the working name "Hot Take"; renamed because HOT TAKES is a
// What Do You Meme card game and "Hot Take" is already a round in Show of Hands). Everyone is dealt a ridiculous
// opinion and writes the best one-line case for it. Then everyone gets someone else's case and writes a one-line
// comeback. Each opinion goes up with its case and its comeback, and the rest of the room taps Fair point or Not
// buying it: the defender scores for every Fair point, the comeback writer for every Not buying it. The two of them
// guess which way the room goes while it votes, so nobody sits out. The final: everyone defends the same opinion
// and the room picks the most convincing case.
// Our own format (DESIGN rule 29): a written argument judged by the room. No courtroom, no debate stage, no rope
// (Rope a Point argues out loud; Doodle Court is the courtroom game).
import { esc, payCard, nameList } from '../ui.js';
import { quote } from '../reel.js';
import { thumbs } from '../pick2.js';
import { isRude } from '../names.js';
import { askSpelling } from '../tidy.js';
import { winnerLine, deal, line } from './say.js';
import { twInit, twRound, twAct, twClose, twSettleOne, twTv, twPhone, twTvHtml, twBtn, twLeftLine, DOWN_ONLY } from '../twists.js';
import { knock } from '../knock.js';
import { bank, fresh } from './bot-brain.js';
import { freshFirst, remember } from './cards.js';

export const REV = '2026-12-19';
// The game's own stylesheet (css/fairpoint.css), added once on any page that loads the game.
if (typeof document !== 'undefined' && !document.getElementById('css-fairpoint')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-fairpoint', rel: 'stylesheet', href: new URL('../../css/fairpoint.css', import.meta.url).href }));

export const meta = {
  id: 'fairpoint',
  name: 'Fair Point',
  min: 4,
  max: 10,
  blurb: 'Defend a ridiculous opinion in one line. Someone else gets the comeback. The room decides.',
  how: ['Your phone deals you a ridiculous opinion, like "Socks should be sold one at a time." Write the best one-line case for it.', 'Then you get somebody else\'s opinion and case. Write a one-line comeback.', 'Each one goes up on the TV. Everyone else taps Fair point or Not buying it. The case scores 100 for every Fair point, the comeback 100 for every Not buying it.', 'The final: everyone defends the same opinion, and the room picks the most convincing case.'],
};

export const PTS = { vote: 100, guess: 50, final: 200, finalWin: 100 };
export const TIMES = { write: 120000, caseBy: 70000, hear: 18000, hearMin: 4000, finalWrite: 70000, finalVote: 30000 };
export const MAXLEN = 80;
export const HOLD = ['finalResult'];   // the final's winner waits for the remote's Next, so the room can laugh

// One-sided ridiculous opinions, family-friendly and nothing political, religious or mean. The host never reads
// them (they are on the screen), so none need a recording. Kept apart from Rope a Point's two-sided topics.
export const OPINIONS = [
  'Socks should be sold one at a time.', 'Breakfast should be eaten standing up.', 'Bananas are the most dangerous fruit.',
  'Stairs should be replaced with slides.', 'Pigeons deserve more respect.', 'Every house needs a moat.',
  'Umbrellas are a scam.', 'Shoelaces were a mistake.', 'Everyone should own a cape.',
  'Cereal tastes better at midnight.', 'Sandwiches should be cut into circles.', 'Mondays should be cancelled.',
  'Clouds are overrated.', 'The spoon is the greatest invention in history.', 'Goldfish are smarter than we think.',
  'Car horns should play a polite little tune.', 'Hats should be required at dinner.', 'Napping is a sport.',
  'Ducks are secretly in charge.', 'Ice cubes should come in more shapes.', 'The moon should have a gift shop.',
  'Toast is better than bread in every way.', 'Gloves should have six fingers, just in case.', 'Shopping carts should have seat belts.',
  'Every doorbell should play a different song.', 'Mail should be delivered by kite.', 'Cats should pay rent.',
  'Bubble wrap should be sold as a toy.', 'The alphabet is in the wrong order.', 'Forks have too many points.',
  'Nobody needs more than three pairs of shoes.', 'Whistling should be taught in school.', 'Lunch should be the biggest meal of the day.',
  'Vacuum cleaners deserve names.', 'Snowmen should be allowed to vote.', 'Bedtime should be the same for grown-ups and kids.',
  'Toothpaste should come in pizza flavor.', 'The best part of a birthday is the leftover cake.', 'Every town needs a giant rubber duck.',
  'Sweaters should come with a snack pocket.', 'Fridges should lock at midnight.', 'Ladders are just stairs that gave up.',
  'Clocks should only show the hour.', 'Flip-flops are formal wear.', 'Office chairs with wheels should be allowed outside.',
  'Dogs should get a day off from being good.', 'Garden gnomes are watching us.', 'Every road trip needs a mascot.',
  'Hiccups should count as exercise.', 'Camping in the living room is real camping.', 'Board games should come with a referee.',
  'The middle child should pick dinner every Friday.', 'Leftovers deserve a fancy name.', 'Trees should have house numbers.',
  'Spaghetti should be eaten with chopsticks.', 'Every kitchen needs a slide to the dining room.', 'Shopping carts should race.',
  'Libraries should serve snacks.', 'Umbrella hats are the future.', 'The remote should be passed around like a crown.',
  'Bees deserve a holiday.', 'Clouds should have names.', 'Everyone should wear name tags at family dinners.',
  'Lunchboxes are for grown-ups too.', 'Every houseplant deserves a birthday party.', 'Every sandwich should have chips inside it.',
  'Goats would make great lifeguards.', 'Mittens are better than gloves in every way.', 'Knocking on a door should be done in code.',
  'Every phone call should start with a fanfare.', 'Sneezes should get a round of applause.', 'Penguins would make excellent waiters.',
  'Owls are just cats with wings.', 'Rubber ducks deserve a museum.', 'Every backyard needs a lighthouse.',
  'Ties should be worn by dogs, not people.', 'Pickles are a dessert.', 'Raisins ruin everything.',
  'Marshmallows should be the size of pillows.', 'Scarves are just blankets for your neck.', 'Every staircase should have one secret step.',
  'Chess would be better with more running.', 'Spelling tests should allow creative spelling.', 'Thunder is just the sky clapping.',
  'The best time for ice cream is breakfast.', 'Hedgehogs deserve their own holiday.', 'Every grown-up should learn to juggle.',
  'Every bus needs a disco ball.', 'Walking backwards is underrated.', 'Tuesday is the best day of the week.',
  'Everything tastes better on a stick.', 'All cookies should be the size of a plate.', 'Kitchen timers should cheer when they go off.',
  'Sleeping bags are fine to wear to work.', 'Every holiday needs a costume.', 'Robots should do the dishes and nothing else.',
  'The fridge light is the hardest-working light in the house.', 'Squirrels are tiny thieves and must be stopped.', 'Remote controls should have only one button.',
  'Every street needs a trampoline lane.', 'Socks with holes are fine. Toes need to breathe.', 'Clapping should be replaced with finger snaps.',
  'Cheese should be money.', 'Every couch needs a cup holder.', 'Stickers belong on grown-up paperwork.',
  'Recipes are only suggestions.', 'Hiking is just walking with a snack plan.', 'Mosquitoes should have to ask first.',
  'Every soup should come with a spoon you can eat.', 'Night-lights are for everyone.', 'Wet socks are the worst feeling in the world.',
  'Waiting rooms should have bouncy castles.', 'A good nap beats a good meal.', 'Grown-ups should wear sneakers that light up.',
  'Lawns should be replaced with ball pits.', 'Every dog deserves a job title.', 'Every car ride needs assigned snacks.',
  'Burnt toast has character.', 'Getting lost is the best way to travel.', 'Rain boots are the best shoes ever made.',
  'Everyone should have a theme song when they walk into a room.', 'The kitchen is the best room for a party.', 'Frogs are the best athletes on Earth.',
  'The world needs more holidays about vegetables.', 'The wrapping paper is more fun than the gift.', 'Every pet needs a middle name.',
  'The ice cream truck song is the best song ever written.', 'Every table should be round.', 'Cows deserve better music.',
  'Everyone should own a hammock.', 'The long way home is always worth it.', 'Phones should have a nap button.',
  'Folding a map back up is the hardest skill in life.', 'Every Friday should be pajama day.', 'Snails are the bravest animals.',
  'Mashed potatoes go with everything.', 'Instruction manuals should be written as poems.', 'Holiday lights should stay up all year.',
  'Every fish deserves a castle.', 'Sea monsters are just shy.', 'Getting up early was invented by roosters.',
  'The car wash is an amusement park ride.', 'Dinosaurs were just big chickens.', 'Mail carriers should wear capes.',
  'Lemonade stands should be run by grown-ups.', 'Tape is the greatest invention of all time.', 'Rocks make the best pets.',
  'Every grocery store needs a dance floor.', 'Hide-and-seek should be an Olympic sport.', 'Garages are for parties, not cars.',
  'A good stick is the best toy ever made.', 'Flamingos are just showing off.', 'Yawning counts as a conversation.',
  'The best part of a movie is the trailers before it.', 'Every door should be a sliding door.', 'Every bike needs a horn that moos.',
  'The junk drawer is the most important drawer in the house.', 'Soup should be eaten with a fork.', 'Every haircut should come with a song.',
  'Cold hands are a superpower.', 'Wallpaper should make a comeback.', 'Spiders make great roommates.',
  'Car alarms should play applause.', 'Running late is just being hopeful.', 'Breakfast in the car is the best breakfast.',
  'Tiny food tastes better.', 'Every elevator needs a joke button.', 'Cereal should be eaten with a fork.',
  'Puzzles with missing pieces build character.', 'Washing machines should sing while they work.', 'Picnics should happen in the snow.',
  'Leaf piles should be protected by law.', 'Every grown-up needs a fort.', 'A bowl is just a deep plate.',
  'Cartwheels should be a normal way to say hello.', 'Pirates had the best fashion.', 'Clocks should run backwards on weekends.',
  'Raccoons are just tiny bandits with good hearts.', 'Shopping lists should be sung.', 'Vegetables should be served as dessert.',
  'Speed bumps should play music.', 'The best seat in the house is the floor.', 'Pancakes should be served at birthdays instead of cake.',
  'Grocery stores should have a nap aisle.', 'Every family needs an official song.', 'Popcorn is a vegetable.',
  'Every chair should rock.', 'Doorknobs should be replaced with buttons.', 'Bath time is the best time to think.',
  'Every kid should get a vote on what is for dinner, and so should the dog.', 'Ketchup belongs on everything.', 'Penguins are just birds in a hurry to get to a party.',
  'Everyone should take a nap at three o\'clock.', 'Fruit should come with instructions.', 'Every town should have a pet parade.',
  'Bowling shoes should be worn everywhere.', 'Crosswords should come with the answers on the back.', 'Lighthouses are the coolest buildings.',
  'Sticky notes should be used as wallpaper.', 'Parking lots should be turned into roller rinks.', 'Every closet should lead somewhere.',
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  'Every meal should come with a tiny umbrella.', 'Elbows belong on the table.', 'Grown-ups should get stickers at the doctor.',
  'Dessert should come first.', 'Escalators should go faster.', 'Capes should have pockets.', 'Every dog should have a tiny backpack.',
  'Salad is just a cold soup with no water.', 'Alarm clocks should apologize.', 'Birthdays should last a week.',
  'Every house needs a fireman\'s pole.', 'Pillows should come with a cold side button.', 'Bowling is just throwing with manners.',
  'Snack time should be a law.', 'Toast should be a dessert.', 'Bikes should have cup holders for soup.', 'Every meeting should end with a high five.',
  'Shoes should come with a horn.', 'Turtles have the right idea.', 'Every sneaker should have wings painted on it.',
  'The best chair in the house is the one with laundry on it.', 'Bakeries should be open all night.', 'Cars should run on compliments.',
  'Crumbs are just free snacks.', 'Every pool should have a wave button.', 'Horses should be allowed in the drive-through.',
  'Nobody should have to fold laundry.', 'Mustaches should be handed out at parties.', 'The smallest spoon is the best spoon.',
  'Homework should be done by the teachers.', 'Elevators need better music.', 'Every backpack should float.', 'Sandals are shoes that quit early.',
  'Peas are the worst-behaved vegetable.', 'Sunday should come twice.', 'Tents should have doorbells.', 'Every lake should have a monster.',
  'Mirrors should give you one compliment a day.', 'The crust is the best part of the bread.', 'Gravity is overrated.',
  'Hot chocolate should be served all year.', 'Every family photo should be a silly one.', 'Tortoises should deliver the mail.',
  'Kids should pick the vacation.', 'Every wedding needs a bouncy castle.', 'Pens should never run out.', 'The sky should change color more often.',
  'Giraffes are showing off.', 'Parades should be weekly.', 'There is no such thing as too many blankets.', 'Stop signs should say please.',
  'Carrots are just orange sticks.', 'Dinner should be a surprise every night.', 'Every playground should have one for grown-ups next to it.',
  'Hammocks should replace beds.', 'Whales should have the right of way.', 'Dragons were just big lizards with bad breath.',
  'Everyone should get a trophy for finishing leftovers.', 'Bathrobes are the most powerful outfit.', 'Everything should come in a mini size.',
  'Lawn chairs belong in the living room.', 'The last day of vacation shouldn\'t count.', 'Noodles are the friendliest food.',
  'Every tree needs a swing.', 'Smoke alarms should say the time.', 'Dogs should be allowed at every restaurant.',
  'Wind chimes are just doorbells for the wind.', 'Garlic bread should be a main course.', 'A long line is a good sign.',
  'Every sweater should come with a matching one for your cat.', 'Bread bowls should be used for every meal.', 'All shoes should be slip-ons.',
  'Roosters need a hobby.', 'Handshakes should have a secret ending.', 'The floor is an underrated table.',
  'Every museum should let you touch one thing.', 'Seagulls are pirates with feathers.', 'Everyone should have to learn the yo-yo.',
  'Water balloons should be used to settle arguments.', 'Every town should have a giant slide.', 'Peanut butter should be on every table like salt.',
  'Bears just want a hug.', 'Napkins are just tiny blankets for your lap.', 'Every car should have a trunk full of snacks.',
  'Clocks go faster on weekends.', 'A sandwich tastes better if someone else makes it.', 'Every beach needs more shade and less sand.',
  'Kazoos should be in every orchestra.', 'Every umbrella should be see-through.', 'Broccoli is just a tiny tree, and that makes it fun.',
  'The best superpower is finding parking.', 'Mornings should start at ten.', 'All pants should be stretchy.', 'Whoever cooks should never do dishes.',
  'Trampolines should be in every waiting room.', 'Popsicles should come with a towel.', 'Every castle needs a gift shop.',
  'Lost socks are living their best life.', 'Everybody should have a rival.', 'Pumpkins deserve more than one month.', 'Goodbyes should be shorter.',
  'The first pancake is a gift to the cook.', 'Whispering makes everything more exciting.', 'Treasure maps should come with every new house.',
  'Every bag of chips should be full to the top.', 'Lemonade is better when a kid sells it.', 'Ants throw the best picnics.',
  'It should be fine to wave at strangers all day.', 'Every bathroom needs a bookshelf.', 'The best gift is a big empty box.',
  'Camels are better than cars.', 'Rain should be scheduled.', 'Every kid should run the family for one day.',
  'The sound of a can opening is the best sound in the world.',
];
for (let i = OPINIONS.length - 1; i >= 0; i--) if (OPINIONS.indexOf(OPINIONS[i]) < i) OPINIONS.splice(i, 1);   // drop repeats

// The final: one opinion for the whole room, a bit bigger. Same rules as above.
export const FINALS = [
  'This group should start a band.', 'Tonight should be a national holiday.', 'Everyone in this room would survive a week on a desert island.',
  'The family dog should be in charge.', 'Pizza should be eaten at every meal.', 'Breakfast should be served at midnight once a week.',
  'Everyone should wear a costume on Tuesdays.', 'Snow days should be for grown-ups too.', 'Whoever holds the remote should be called Your Majesty.',
  'Every house should have a secret passage.', 'Cats are plotting something, and we should let them.', 'The last slice should always go to the youngest person here.',
  'Dancing should replace walking.', 'The world would be better if everyone had a tail.', 'Socks should never match.',
  'Every vacation needs one day of doing absolutely nothing.', 'The couch is the best place on Earth.', 'Everyone should get one free day off a year to do nothing but nap.',
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  'This group could run a restaurant for one night.', 'Everyone here should have to swap phones for a day.',
  'This room would win a tug-of-war against a horse.', 'The snacks were the real star of tonight.', 'Everyone here would be a terrible spy.',
  'We should all move into one giant house.', 'This group should be allowed to name a new planet.',
  'Every goodbye tonight should take under a minute.', 'Everyone here deserves a statue.', 'We should do this every single week.',
  'This group would solve any mystery in one hour.', 'Losing gracefully should earn extra points.',
  'The quietest person here is the most dangerous player.', 'Everybody here should learn one song on the ukulele.',
  'This group would do great on a pirate ship.', 'Nobody here should be trusted with a megaphone.',
  'The next family vacation should be picked by a dart.', 'Everyone here should get a theme song and a cape.',
  'Tonight\'s loser should pick the next game.', 'This group would survive the first day of clown school.',
];

// Lines the house writes for a player who runs out of time, and that bots use. Generic enough for any opinion.
export const BOT_CASES = ['Think about it. Really think about it.', 'Ask anyone over eighty. They agree.', 'History will prove me right.', 'Scientists are probably working on it right now.', 'My grandma said so, and she has never been wrong.', 'Once you try it, you can never go back.', 'Name one thing worse. You can\'t.', 'It saves time, money and hurt feelings.', 'Every great idea sounded silly at first.', 'The dog agrees, and the dog is very smart.', 'It worked for my uncle. Mostly.', 'Simple. Cheap. Better. Next question.'];
export const BOT_BACKS = ['Bold words from someone who owns a waffle iron.', 'That is exactly what someone wrong would say.', 'Counterpoint: absolutely not.', 'I have never heard anything so wrong in my life.', 'Tell that to my grandma.', 'Sure, until it rains.', 'That argument has more holes than my socks.', 'The dog does not agree. I asked.', 'Nobody asked, and nobody agreed.', 'Facts called. They want a word with you.', 'And then what? Exactly.', 'My uncle tried that. We do not talk about it.'];
// Ways to start (DESIGN rule 10: don't start with a blank page). Tapping one puts it in the box.
export const CASE_STARTS = ['Think about it:', 'Simple:', 'Ask any grandma:', 'Picture this:'];
export const BACK_STARTS = ['Counterpoint:', 'Sure, until', 'Tell that to', 'Nobody ever'];

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => P(s, pid)?.name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
// Rounds before the final: two up to six players; from seven, one (so ten players see ten cases, not twenty).
export const roundsFor = (n, opts = {}) => (opts.short ? 1 : opts.long ? 2 : n >= 7 ? 1 : 2);

export function cleanLine(t) {
  const x = String(t || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[<>{}\[\]\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAXLEN);
  if (!x) return { ok: false, why: 'Write something first!' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: x };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  // Opinions this TV hasn't shown come first, then the ones it showed longest ago (23 Dec: it only remembered 30).
  const recent = (list, all) => (list || []).map(x => all.indexOf(x)).filter(i => i >= 0);
  const nR = roundsFor(players.length, opts), pool = freshFirst(OPINIONS.map((_, i) => i), recent(prev?.usedOps, OPINIONS), rnd);
  const s = {
    game: 'fairpoint', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0, rounds: nR, eventId: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    pool: pool.reverse(), finalOp: FINALS[freshFirst(FINALS.map((_, i) => i), recent(prev?.usedFinals, FINALS), rnd)[0]],   // dealt from the end
    usedOps: [...(prev?.usedOps || [])], usedFinals: [...(prev?.usedFinals || [])],
    cards: [], k: 0, phase: 'write', deadline: 0, quote: null,
  };
  s.usedFinals = remember(s.usedFinals, [s.finalOp], FINALS.length);
  // Double down on one of your own lines a round (the case or the comeback): win the room on it and its points
  // double; lose it and you lose 100. Settled as that card's result lands.
  twInit(s, opts, rnd, nR, PTS.vote, { ...DOWN_ONLY, bar: 'win the room with that line', each: 3600 });
  startRound(s, Date.now(), rnd);
  return s;
}

// Card k: order[k] defends the opinion, the player `off` seats along writes the comeback (one seat in round one,
// two in round two, so you answer someone new).
function startRound(s, now, rnd) {
  const order = shuffle(s.players.map(p => p.pid), rnd), n = order.length, off = s.round % 2 === 0 ? 1 : 2;
  s.cards = order.map((def, k) => {
    const op = s.pool.pop() ?? Math.floor(rnd() * OPINIONS.length);
    s.usedOps = remember(s.usedOps, [OPINIONS[op]], OPINIONS.length);
    return { op, def, atk: order[(k + off) % n], case: null, back: null, houseCase: false, houseBack: false, votes: {}, guess: {}, aud: {} };
  });
  s.k = 0; s.phase = 'write'; s.startAt = now; s.caseBy = now + TIMES.caseBy; s.deadline = now + TIMES.write; s.eventId++;
  twRound(s, s.round + 1, now);
}
const caseOf = (s, pid) => s.cards.find(c => c.def === pid);
const backOf = (s, pid) => s.cards.find(c => c.atk === pid);
const allWritten = s => s.cards.every(c => c.case !== null && c.back !== null);
// A case nobody wrote in time is written by the house, so the comeback writer has something to answer.
function houseCases(s) {
  s.cards.forEach((c, i) => { if (c.case === null) { c.case = BOT_CASES[(c.op + i) % BOT_CASES.length]; c.houseCase = true; } });
}
function houseBacks(s) {
  s.cards.forEach((c, i) => { if (c.back === null) { c.back = BOT_BACKS[(c.op + i) % BOT_BACKS.length]; c.houseBack = true; } });
}
function toHear(s, now) {
  houseCases(s); houseBacks(s);
  // A card where both lines are the house's has nobody to score: it is left out. Cards come up in a fresh order.
  s.cards = s.cards.filter(c => !(c.houseCase && c.houseBack));
  if (!s.cards.length) return nextRound(s, now);
  s.k = 0; openCard(s, now);
}
function openCard(s, now) { s.phase = 'hear'; s.hearAt = now; s.deadline = now + TIMES.hear; s.eventId++; }
const voters = (s, c) => s.players.map(p => p.pid).filter(pid => pid !== c.def && pid !== c.atk);
const guessers = c => [c.def, c.atk];

function score(s, now) {
  const c = s.cards[s.k], vs = voters(s, c);
  const y = vs.filter(p => c.votes[p] === 'y').length, n = vs.filter(p => c.votes[p] === 'n').length;
  c.y = y; c.n = n; c.verdict = y > n ? 'fair' : n > y ? 'nope' : 'split';
  const g = {}; const add = (pid, x) => { if (!x) return; g[pid] = (g[pid] || 0) + x; s.scores[pid] += x; };
  if (!c.houseCase) add(c.def, y * PTS.vote);
  if (!c.houseBack) add(c.atk, n * PTS.vote);
  c.right = [];
  for (const pid of guessers(c)) if (c.verdict !== 'split' && c.guess[pid] && (c.guess[pid] === 'y') === (c.verdict === 'fair')) { add(pid, PTS.guess); c.right.push(pid); }
  // A staked line settles here: it doubles if its side won the room (a split room counts), else its writer loses 100.
  c.dd = {};
  for (const [pid, side] of [[c.def, 'fair'], [c.atk, 'nope']]) {
    const u = s.tw?.use[pid];
    if (u?.kind === 'down' && u.on === s.k) { const lineX = side === 'fair' ? y : n; const x = twSettleOne(s, pid, { right: c.verdict === side || c.verdict === 'split', pts: lineX * PTS.vote }); c.dd[pid] = x; g[pid] = (g[pid] || 0) + x; }
  }
  c.gain = g;
  // The quote of the game: the case or comeback that took the most votes, for the end screen.
  for (const [text, by, votes, house] of [[c.case, c.def, y, c.houseCase], [c.back, c.atk, n, c.houseBack]]) if (!house && votes > 0 && (!s.quote || votes > s.quote.votes)) s.quote = { text, by: nameOf(s, by), votes, op: OPINIONS[c.op] };
  for (const [side, text, by, house, v] of [['y', c.case, c.def, c.houseCase, y], ['n', c.back, c.atk, c.houseBack, n]]) if (!house && v > 0) (s.reel ||= []).push({ side, op: c.op, text, by, got: vs.filter(p => c.votes[p] === side), of: vs.length });   // for the highlight reel
  s.phase = 'result'; s.resAt = now;
  s.deadline = now + resultMs(vs.length);
  if (s.tw) s.tw.each = beatsOf(vs.length) * 1100 + 400;
}
// The result's beats: the votes land one or two at a time (two from seven voters), then the verdict and the points.
export const perBeat = n => (n > 6 ? 2 : 1);
export const beatsOf = n => Math.ceil(n / perBeat(n)) + 1;
const resultMs = n => 900 + beatsOf(n) * 1100 + 3600;

function nextCard(s, now, rnd = Math.random) {
  if (s.k + 1 < s.cards.length) { s.k++; openCard(s, now); return; }
  nextRound(s, now, rnd);
}
function nextRound(s, now, rnd = Math.random) {
  if (s.round + 1 < s.rounds) { s.round++; startRound(s, now, rnd); return; }
  twClose(s);
  s.final = { cases: {}, votes: {}, order: shuffle(s.players.map(p => p.pid), rnd) };
  s.phase = 'finalWrite'; s.deadline = now + TIMES.finalWrite; s.eventId++;
}
const finalList = s => s.final.order.filter(pid => s.final.cases[pid]);
function toFinalVote(s, now) {
  if (finalList(s).length < 2) return finalScore(s, now);
  s.phase = 'finalVote'; s.deadline = now + TIMES.finalVote; s.eventId++;
}
// The final's reveal: cases with the same number of votes come up together, fewest first, then the winner alone.
function finalPlan(s) {
  const c = s.final.count || {}, list = finalList(s).map(pid => ({ pid, text: s.final.cases[pid], votes: c[pid] || 0 }));
  const top = Math.max(0, ...list.map(a => a.votes)), wins = top ? list.filter(a => a.votes === top) : [];
  const rest = list.filter(a => !wins.includes(a));
  return { list, wins, rest, levels: [...new Set(rest.map(a => a.votes))].sort((a, b) => a - b) };
}
function finalScore(s, now) {
  const count = {};
  Object.values(s.final.votes).forEach(v => (count[v] = (count[v] || 0) + 1));
  s.final.count = count; s.final.gain = {};
  for (const [pid, n] of Object.entries(count)) { s.scores[pid] += n * PTS.final; s.final.gain[pid] = n * PTS.final; }
  const fp = finalPlan(s);
  for (const a of fp.wins) { s.scores[a.pid] += PTS.finalWin; s.final.gain[a.pid] = (s.final.gain[a.pid] || 0) + PTS.finalWin; }
  for (const a of fp.wins) if (!s.quote || a.votes >= s.quote.votes) s.quote = { text: a.text, by: nameOf(s, a.pid), votes: a.votes, op: s.finalOp };
  s.phase = 'finalResult'; s.eventId++;
  s.deadline = now + 900 + (fp.levels.length + (fp.wins.length ? 2 : 0)) * 1100 + 4500;
}

// The lines a player can still stake this round: their own, written, on a card not yet up.
const stakeable = (s, pid) => {
  if (!s.tw || !['write', 'hear', 'result'].includes(s.phase)) return [];
  const up = s.phase === 'write' ? -1 : s.k;
  return s.cards.map((c, i) => ({ c, i })).filter(({ c, i }) => i > up && ((c.def === pid && c.case && !c.houseCase) || (c.atk === pid && c.back && !c.houseBack)))
    .map(({ c, i }) => ({ i, text: c.def === pid ? c.case : c.back, role: c.def === pid ? 'case' : 'back' }));
};

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !P(s, pid)) return s;
  if (a.type === 'twist') { if (a.kind === 'down' && stakeable(s, pid).some(x => x.i === a.on)) twAct(s, pid, a, false, now); return s; }
  if (s.phase === 'write' && (a.type === 'case' || a.type === 'back')) {
    const r = cleanLine(a.text); if (!r.ok) return s;
    if (a.type === 'case') { const c = caseOf(s, pid); if (!c || c.case !== null) return s; c.case = r.text; }
    else { const c = backOf(s, pid); if (!c || c.back !== null || c.case === null) return s; c.back = r.text; }
    if (allWritten(s)) toHear(s, now);
    return s;
  }
  if (s.phase === 'hear') {
    const c = s.cards[s.k];
    if (a.type === 'vote' && (a.pick === 'y' || a.pick === 'n') && voters(s, c).includes(pid)) c.votes[pid] = a.pick;
    else if (a.type === 'guess' && (a.pick === 'y' || a.pick === 'n') && guessers(c).includes(pid)) c.guess[pid] = a.pick;
    else return s;
    // Everyone has tapped: close it, but give the room a moment to read first.
    if (voters(s, c).every(p => c.votes[p]) && guessers(c).every(p => c.guess[p])) s.deadline = Math.min(s.deadline, Math.max(now + 900, s.hearAt + TIMES.hearMin));
    return s;
  }
  if (s.phase === 'finalWrite' && a.type === 'case') {
    const r = cleanLine(a.text); if (!r.ok || s.final.cases[pid]) return s;
    s.final.cases[pid] = r.text;
    if (s.players.every(p => s.final.cases[p.pid])) toFinalVote(s, now);
    return s;
  }
  if (s.phase === 'finalVote' && a.type === 'vote' && a.pick !== pid && s.final.cases[a.pick]) {
    s.final.votes[pid] = a.pick;
    if (s.players.every(p => s.final.votes[p.pid] || finalList(s).every(q => q === p.pid))) s.deadline = Math.min(s.deadline, now + 1200);
    return s;
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') toHear(s, now);
  else if (s.phase === 'hear') score(s, now);
  else if (s.phase === 'result') nextCard(s, now, rnd);
  else if (s.phase === 'finalWrite') toFinalVote(s, now);
  else if (s.phase === 'finalVote') finalScore(s, now);
  else if (s.phase === 'finalResult') { s.phase = 'over'; s.deadline = 0; s.eventId++; }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  // Cases still missing at the halfway mark are written by the house, so every comeback writer gets time to answer.
  if (s.phase === 'write' && s.caseBy && now >= s.caseBy && s.cards.some(c => c.case === null)) { houseCases(s); s.caseBy = 0; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

// ---------- what the host says (recorded clips only; no names, no opinions read out) ----------
const SAY = {
  fair: ['Fair point!', 'Point taken!', 'The room is convinced.', 'Sold!', 'They bought it.'],
  nope: ['Not buying it.', 'Shot down!', 'The room has decided.', 'Nobody is buying that.', 'Rejected.'],
  split: ['A split room.', 'Half the room is convinced. Half is not.', 'Right down the middle.'],
};
export function narration(s) {
  if (s.phase === 'write') return s.round === 0 ? 'Welcome to Fair Point! Everyone gets a ridiculous opinion. Defend yours in one line, then shoot down someone else\'s.' : 'Round two. Fresh opinions, same rules.';
  if (s.phase === 'hear') return s.k === 0 ? (s.round === 0 ? 'First up. Fair point, or not buying it?' : 'Here we go again. Fair point, or not?') : line('next');
  if (s.phase === 'result') { const c = s.cards[s.k]; return deal('fairpoint:' + c.verdict, SAY[c.verdict]); }
  if (s.phase === 'finalWrite') return 'The final. Everyone defends the same opinion. The most convincing case wins.';
  if (s.phase === 'finalVote') return 'Vote for the most convincing case. Not your own.';
  if (s.phase === 'finalResult') return 'And the most convincing case of the night is…';
  if (s.phase === 'over') return 'That is Fair Point. Some fine arguments tonight, and some truly terrible ones.';
  return '';
}
export function cue(s) {
  if (s.phase === 'write') return s.round === 0 ? { sound: 'fanfare', wait: 1500, title: 'Fair Point', sub: 'Defend the indefensible' } : { sound: 'join', wait: 900, title: `Round ${s.round + 1}`, sub: 'Fresh opinions' };
  if (s.phase === 'hear') return { sound: 'whoosh', wait: 300 };
  if (s.phase === 'result') return { sound: 'drumroll', wait: 500 };
  if (s.phase === 'finalWrite') return { sound: 'fanfare', wait: 1200, title: 'The Final', sub: 'One opinion for everyone' };
  if (s.phase === 'finalResult') return { sound: 'drumroll', wait: 600 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}

// Bots write from the house lines, vote a little toward Fair point, and stake now and then. They never write for a
// person (DESIGN rule 9): a person's empty line is the house's, marked as such.
export function botAct(v, rnd = Math.random) {
  const any = a => a[Math.floor(rnd() * a.length)], line = (key, own1, spare) => fresh(v, key, own1 ? [own1] : [], spare, rnd);   // a bot argues the opinion on its card (22 Dec)
  if (v.stakes?.length && v.tw && !v.tw.used && v.tw.down > 0 && rnd() < 0.01) return { type: 'twist', kind: 'down', on: any(v.stakes).i };
  if (v.phase === 'write' && rnd() < 0.3) {
    if (v.task === 'case') return { type: 'case', text: line('case|' + v.op, bank().FAIR?.[v.op]?.[0], BOT_CASES) };
    if (v.task === 'back') return { type: 'back', text: line('back|' + v.target.op, bank().FAIR?.[v.target.op]?.[1], BOT_BACKS) };
  }
  if (v.phase === 'hear' && rnd() < 0.5) {
    if (v.role === 'voter' && !v.voted) return { type: 'vote', pick: rnd() < 0.55 ? 'y' : 'n' };
    if (v.role !== 'voter' && !v.guessed) return { type: 'guess', pick: rnd() < 0.5 ? 'y' : 'n' };
  }
  if (v.phase === 'finalWrite' && !v.sent && rnd() < 0.3) return { type: 'case', text: line('final|' + v.op, bank().FAIR_FINAL?.[v.op], BOT_CASES) };
  if (v.phase === 'finalVote' && !v.voted && v.options?.length && rnd() < 0.5) return { type: 'vote', pick: any(v.options).pid };
  return null;
}

// ---------- views ----------
const cardView = (s, c) => ({ op: OPINIONS[c.op], case: c.case, back: c.back, houseCase: c.houseCase, houseBack: c.houseBack });
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, round: s.round + 1, rounds: s.rounds, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), eventId: s.eventId };
  if (s.tw && s.phase !== 'over' && !s.phase.startsWith('final')) v.tw = twTv(s, now);
  if (s.phase === 'write') {
    v.roster = s.players.map(p => { const a = caseOf(s, p.pid), b = backOf(s, p.pid); return { name: p.name, done: !!(a?.case !== null && !a?.houseCase && b?.back !== null) }; });
  }
  if (s.phase === 'hear' || s.phase === 'result') {
    const c = s.cards[s.k], vs = voters(s, c);
    Object.assign(v, cardView(s, c), { n: s.k + 1, of: s.cards.length });
    v.votesIn = vs.filter(p => c.votes[p]).length; v.need = vs.length;
    if (s.phase === 'hear') v.roster = s.players.map(p => ({ name: p.name, done: vs.includes(p.pid) ? !!c.votes[p.pid] : !!c.guess[p.pid] }));
    if (s.phase === 'result') {
      // The votes land in the order they were cast.
      const order = Object.keys(c.votes).filter(p => vs.includes(p));
      v.landed = order.map(p => ({ name: nameOf(s, p), side: c.votes[p] }));
      Object.assign(v, { y: c.y, n2: c.n, verdict: c.verdict, def: nameOf(s, c.def), atk: nameOf(s, c.atk), gDef: c.gain[c.def] || 0, gAtk: c.gain[c.atk] || 0, ddDef: c.dd?.[c.def] ?? null, ddAtk: c.dd?.[c.atk] ?? null, right: c.right.map(p => nameOf(s, p)), nVoters: vs.length });
      const aud = Object.values(c.aud || {}); if (aud.length) v.aud = { y: aud.filter(x => x === 'y').length, n: aud.filter(x => x === 'n').length };
    }
  }
  if (s.phase === 'finalWrite') { v.op = s.finalOp; v.roster = s.players.map(p => ({ name: p.name, done: !!s.final.cases[p.pid] })); }
  if (s.phase === 'finalVote') { v.op = s.finalOp; v.list = finalList(s).map(pid => ({ text: s.final.cases[pid] })); v.roster = s.players.map(p => ({ name: p.name, done: !!s.final.votes[p.pid] })); }
  if (s.phase === 'finalResult') {
    const fp = finalPlan(s), vb = pid => Object.entries(s.final.votes).filter(([, x]) => x === pid).map(([p]) => nameOf(s, p));
    v.op = s.finalOp;
    v.list = fp.rest.sort((a, b) => a.votes - b.votes).map(a => ({ text: a.text, name: nameOf(s, a.pid), votes: a.votes, pts: s.final.gain[a.pid] || 0, beat: fp.levels.indexOf(a.votes) + 1, voters: vb(a.pid) }));
    v.wins = fp.wins.map(a => ({ text: a.text, name: nameOf(s, a.pid), votes: a.votes, pts: s.final.gain[a.pid] || 0, voters: vb(a.pid) }));
    v.at = fp.levels.length + 1;
  }
  if (s.phase === 'over' && s.quote) v.quote = s.quote;
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round + 1, rounds: s.rounds, score: s.scores[pid] };
  if (s.tw && ['write', 'hear', 'result'].includes(s.phase)) {
    v.tw = twPhone(s, pid, Date.now(), false); v.stakes = stakeable(s, pid);
    const on = v.tw?.used?.on; if (on !== null && on !== undefined) { const c = s.cards[on]; v.staked = { text: c ? (c.def === pid ? c.case : c.back) : '', done: v.tw.used.done }; }
  }
  if (s.phase === 'write') {
    const a = caseOf(s, pid), b = backOf(s, pid);
    v.op = OPINIONS[a.op];
    if (a.case === null) { v.task = 'case'; v.key = `${s.eventId}c`; }
    else if (!b || b.back !== null) { v.task = 'done'; v.mine = a.houseCase ? '' : a.case; }
    else if (b.case === null) { v.task = 'wait'; v.mine = a.case; v.waitFor = nameOf(s, b.def); }
    else { v.task = 'back'; v.key = `${s.eventId}b`; v.target = { op: OPINIONS[b.op], case: b.case, house: b.houseCase }; }
  }
  if (s.phase === 'hear' || s.phase === 'result') {
    const c = s.cards[s.k];
    Object.assign(v, cardView(s, c), { n: s.k + 1, of: s.cards.length, role: c.def === pid ? 'def' : c.atk === pid ? 'atk' : 'voter' });
    if (s.phase === 'hear') { v.voted = c.votes[pid] || null; v.guessed = c.guess[pid] || null; v.key = `${s.eventId}`; }
    if (s.phase === 'result') {
      v.verdict = c.verdict; v.y = c.y; v.n2 = c.n; v.gain = c.gain[pid] || 0; v.dd = c.dd?.[pid] ?? null; v.myVote = c.votes[pid] || null; v.myGuess = c.guess[pid] || null; v.guessRight = c.right.includes(pid);
      v.pay = payOf(v);
    }
  }
  if (s.phase === 'finalWrite') { v.op = s.finalOp; v.sent = !!s.final.cases[pid]; v.mine = s.final.cases[pid] || ''; v.key = `${s.eventId}f`; }
  if (s.phase === 'finalVote') { v.op = s.finalOp; v.options = finalList(s).filter(p => p !== pid).map(p => ({ pid: p, text: s.final.cases[p] })); v.voted = s.final.votes[pid] || null; v.mine = s.final.cases[pid] || ''; }
  if (s.phase === 'finalResult' || s.phase === 'over') {
    const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winLine = winnerLine(r); v.of = r.length;
    if (s.phase === 'finalResult') { v.fgain = s.final.gain?.[pid] || 0; v.fvotes = s.final.count?.[pid] || 0; }
  }
  return v;
}
// The phone's payoff card after a result: what happened to your line or your vote.
function payOf(v) {
  const word = { fair: 'Fair point', nope: 'Not buying it', split: 'Split room' }[v.verdict];
  const ddSub = v.dd > 0 ? ` · Double down +${v.dd}` : v.dd < 0 ? ` · Double down −${-v.dd}` : '';
  const guessSub = v.myGuess ? (v.guessRight ? ` · You called it +${PTS.guess}` : ' · Wrong call') : '';
  if (v.role === 'def') return { key: `fp${v.n}${v.round}`, head: v.verdict === 'fair' ? 'They bought your case!' : v.verdict === 'split' ? 'A split room' : 'They did not buy it', pts: v.gain, good: v.verdict !== 'nope', sub: `${v.y} Fair point${v.y === 1 ? '' : 's'}${guessSub}${ddSub}` };
  if (v.role === 'atk') return { key: `fp${v.n}${v.round}`, head: v.verdict === 'nope' ? 'Your comeback won!' : v.verdict === 'split' ? 'A split room' : 'They bought the case anyway', pts: v.gain, good: v.verdict !== 'fair', sub: `${v.n2} Not buying it${guessSub}${ddSub}` };
  return { key: `fp${v.n}${v.round}`, head: word + '!', pts: 0, good: (v.myVote === 'y') === (v.verdict === 'fair'), sub: v.myVote ? `You said ${v.myVote === 'y' ? 'Fair point' : 'Not buying it'}` : 'You did not vote' };
}

// ---------- TV ----------
const VERDICT = { fair: 'FAIR POINT', nope: 'NOT BUYING IT', split: 'SPLIT ROOM' };
const roster = list => `<div class="roster">${list.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>`;
const scoresHtml = v => `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
const clock = left => `<p class="clock ${left <= 10 ? 'hurry' : ''}">${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</p>`;
// The opinion as a headline on a strip of newsprint, the way an op-ed page runs it.
const headline = (op, cls = '') => `<div class="fphead ${cls}"><small>Opinion</small><b>${esc(op)}</b></div>`;
let drawnHear = '';
export function renderTV(v, el) {
  if (v.phase === 'hear') knock('ball', 'bin');
  let h = '';
  if (v.phase === 'write') h = `<p class="cat">Round ${v.round} of ${v.rounds}</p><h2 class="fpbig">Defend the indefensible</h2><div class="fpsteps"><div><i>1</i><b>Your phone deals you a ridiculous opinion.</b><span>Write the best one-line case for it.</span></div><div><i>2</i><b>Then you get someone else's.</b><span>Write a one-line comeback.</span></div><div><i>3</i><b>The room decides.</b><span>Fair point, or not buying it?</span></div></div>${clock(v.left)}${roster(v.roster)}${twTvHtml(v.tw, false)}<button class="btn ghost" data-host="next">Stop writing</button>`;
  if (v.phase === 'hear') {
    // While votes come in, only the meter moves: rebuilding the cards would replay their entrance every tap.
    const key = `${v.round}.${v.n}`, bar = el.querySelector('.fpmeter span');
    if (bar && drawnHear === key) { bar.style.width = `${v.need ? (100 * v.votesIn) / v.need : 0}%`; const t = el.querySelector('.fpvotes'); if (t) t.textContent = `${v.votesIn} of ${v.need} voted`; return; }
    drawnHear = key;
    h = `<p class="cat">Opinion ${v.n} of ${v.of} · Round ${v.round}</p>${headline(v.op, 'in')}<div class="fpduel hear"><div class="fpline fc"><small>The case</small><p>“${esc(v.case)}”</p>${v.houseCase ? '<em class="fphouse">Out of time: the house wrote this one</em>' : ''}</div><div class="fpline fb"><small>The comeback</small><p>“${esc(v.back)}”</p>${v.houseBack ? '<em class="fphouse">Out of time: the house wrote this one</em>' : ''}</div></div><div class="fpmeter"><span style="width:${v.need ? (100 * v.votesIn) / v.need : 0}%"></span></div><p class="say center"><span class="fpvotes">${v.votesIn} of ${v.need} voted</span> · Fair point, or not buying it? Vote on your phone.</p>${roster(v.roster)}${twTvHtml(v.tw, false)}<button class="btn ghost" data-host="next">Close voting</button>`;
  } else drawnHear = '';
  if (v.phase === 'result') {
    // The votes land in two piles under the case and the comeback, one or two at a time; then the stamp, the names and the points.
    const per = perBeat(v.nVoters), last = Math.ceil(v.landed.length / per) + 1;
    const face = (x, i) => `<i class="sfmini fpvote" data-face="${esc(x.name)}" data-beat="${Math.floor(i / per) + 1}" data-beat-snd="thud@560" title="${esc(x.name)}"></i>`;
    const pile = side => v.landed.map((x, i) => (x.side === side ? face(x, i) : '')).join('');
    const ddTag = dd => (dd === null ? '' : `<span class="fpdd ${dd > 0 ? 'ok' : 'no'}">⚡ ${dd > 0 ? `Doubled: +${dd}` : dd < 0 ? `Double down lost ${-dd}` : 'Doubled down'}</span>`);
    const who = (name, g, dd, k) => `<div class="fpwho" data-beat="${last}"><i class="sfmini" data-face="${esc(name)}"></i><b>${esc(name)}</b>${g ? `<em data-beat="${last}" data-gain="${g > 0 ? '+' : '−'}${Math.abs(g)}" data-gain-key="fp${v.round}.${v.n}.${k}" ${g < 0 ? 'data-gain-tone="bad"' : ''}>${g > 0 ? '+' : '−'}${Math.abs(g).toLocaleString()}</em>` : ''}${ddTag(dd)}</div>`;
    const stamp = extra => `<i class="fpstamp ${extra} ${v.verdict}" data-beat="${last}"${v.verdict === 'fair' ? ' data-shout="crowd-fairpoint"' : ''}>${VERDICT[v.verdict]}</i>`;
    // The losing line is crumpled and binned (22 Dec, css/knock.css), one beat after the stamp; its place keeps the words, faint.
    const binned = (side, text) => (v.verdict !== 'split' && v.verdict !== side ? `<div class="fpbin" aria-hidden="true" data-beat="${last + 1}" data-beat-class="go" data-beat-snd="page@450"><p>“${esc(text)}”</p><span class="fpfly"><i></i></span><i class="fpcan"></i></div>` : '');
    const won = side => (v.verdict === side ? 'won' : v.verdict === 'split' ? 'tie' : 'lost');
    h = `<p class="cat">Opinion ${v.n} of ${v.of} · Round ${v.round}</p>${headline(v.op)}<div class="fpduel res${v.landed.length > 9 ? ' many' : ''}"><div class="fpline fc" data-beat="${last}" data-beat-class="${won('fair')}"><small>The case</small><p>“${esc(v.case)}”</p><div class="fppile y"><span class="fptag">👍 Fair point <b data-beat="${last}">${v.y}</b></span><div class="fpfaces">${pile('y')}</div></div>${who(v.def, v.gDef, v.ddDef, 'd')}${v.verdict === 'fair' ? stamp('oncard') : binned('fair', v.case)}</div><div class="fpline fb" data-beat="${last}" data-beat-class="${won('nope')}"><small>The comeback</small><p>“${esc(v.back)}”</p><div class="fppile n"><span class="fptag">👎 Not buying it <b data-beat="${last}">${v.n2}</b></span><div class="fpfaces">${pile('n')}</div></div>${who(v.atk, v.gAtk, v.ddAtk, 'a')}${v.verdict === 'nope' ? stamp('oncard') : binned('nope', v.back)}</div>${v.verdict === 'split' ? stamp('') : ''}</div><p class="say center fpafter" data-beat="${last}">${v.landed.length ? '' : 'Nobody voted. '}${v.right.length ? `${esc(nameList(v.right))} called it: +${PTS.guess}` : v.verdict === 'split' ? 'Nobody wins the call on a split room.' : 'Nobody called it.'}${v.aud ? ` · Audience: ${v.aud.y} bought it, ${v.aud.n} did not` : ''}</p><button class="btn" data-host="next">Next</button>`;
  }
  if (v.phase === 'finalWrite') h = `<p class="cat">The final</p>${headline(v.op, 'in big')}<p class="say">Everyone defends this one. Write your best case on your phone. The most convincing case wins.</p>${clock(v.left)}${roster(v.roster)}<button class="btn ghost" data-host="next">Stop writing</button>`;
  if (v.phase === 'finalVote') h = `<p class="cat">The final</p>${headline(v.op)}<div class="fpgrid n${Math.min(v.list.length, 10)}">${v.list.map((a, i) => `<div class="fpcard" style="animation-delay:${i * 0.08}s">“${esc(a.text)}”</div>`).join('')}</div><p class="say center">Vote for the most convincing case on your phone (not your own).</p>${roster(v.roster)}<button class="btn ghost" data-host="next">Close voting</button>`;
  if (v.phase === 'finalResult') {
    const tally = vs => vs.map(n => `<i class="sfmini" data-face="${esc(n)}"></i>`).join('');
    const cards = v.list.map(a => `<div class="fpcard res" data-beat="${a.beat}"><p>“${esc(a.text)}”</p><b>${esc(a.name)}</b><div class="fpfaces">${tally(a.voters)}</div>${a.pts ? `<em>+${a.pts.toLocaleString()}</em>` : ''}</div>`).join('');
    const one = v.wins.length === 1;
    const top = v.wins.length ? `<div class="fpwin" data-beat="${v.at}"><small>${one ? 'Most convincing' : 'Tied for most convincing'}</small>${v.wins.map((w, k) => `<div class="fpwinrow"><p>“${esc(w.text)}”</p><div class="fpwho"><i class="sfmini" data-face="${esc(w.name)}"></i><b>${esc(w.name)}</b><em data-gain="+${w.pts}" data-gain-key="fpfin${k}">+${w.pts.toLocaleString()}</em></div><div class="fpfaces">${tally(w.voters)}</div></div>`).join('')}<i class="fpstamp fair">FAIR POINT</i></div>` : '<p class="say center">No votes, no winner.</p>';
    h = `<p class="cat">The final</p>${headline(v.op)}<div class="fpfinal">${cards ? `<div class="fpgrid n${Math.min(v.list.length, 10)}" ${v.wins.length ? `data-beat="${v.at}" data-beat-class="fold"` : ''}>${cards}</div>` : ''}${top}</div><button class="btn" data-host="next">Finish</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} makes a fair point!`))}</h2>${v.quote ? `<div class="quip"><small>Line of the night · ${esc(v.quote.op)}</small><b>“${esc(v.quote.text)}”</b><span>${esc(v.quote.by)}</span></div>` : ''}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage fpstage ${v.fresh ? 'enter' : ''}"><div class="panel fp ${v.phase}">${h}</div>${scoresHtml(v)}</div>`;
}

// Characters react (js/tv.js MOMENTS reads this): the side that won the room beams, the other sulks.
export function moments(v) {
  if (v.phase !== 'result') return [];
  const at = 650 + (beatsOf(v.nVoters) - 1) * 1100;
  if (v.verdict === 'split') return [[v.def, 'wow', 0, at], [v.atk, 'wow', 0, at]];
  const winner = v.verdict === 'fair' ? v.def : v.atk, loser = v.verdict === 'fair' ? v.atk : v.def;
  return [[winner, 'happy', 1, at], [loser, 'sad', 0, at]];
}

// ---------- phone ----------
export function phoneHelp(v) {
  if (v.phase === 'write') return v.task === 'case' ? { now: 'Defend your opinion in one line.' } : v.task === 'back' ? { now: 'Write a comeback to their case.' } : { wait: true };
  if (v.phase === 'hear') return v.role === 'voter' ? (v.voted ? { wait: true, calm: true } : { now: 'Fair point, or not buying it?' }) : v.guessed ? { wait: true } : { now: 'Will the room buy it?' };
  if (v.phase === 'result') return { wait: true };
  if (v.phase === 'finalWrite') return v.sent ? { wait: true } : { now: 'Defend this opinion in one line.' };
  if (v.phase === 'finalVote') return v.voted ? { wait: true, calm: true } : { now: 'Vote for the most convincing case.' };
  return null;
}
let draft = { key: '', t: '' }, ddOpen = false, ideaAt = 0;
// The double down on the phone: once a line is written, stake one still to come up.
function stakeHtml(v) {
  const t = v.tw; if (!t) return '';
  if (v.staked) return `<p class="twused">You doubled down on “${esc(v.staked.text)}”.<small>${v.staked.done ? esc((t.mine[0] || '').replace('⚡ ', '')) : 'If it wins the room, its points double. If not, you lose 100.'} ${twLeftLine('down', t.down)}</small></p>`;
  if (t.used || !v.stakes?.length) return '';
  if (!t.down) return `<div class="twbar slim">${twBtn('⚡', 'Double down', 0)}</div>`;
  if (!ddOpen) return `<div class="twbar slim">${twBtn('⚡', 'Double down', t.down, 'data-ddopen')}</div>`;
  return `<div class="twlist"><small>Pick one of your lines. If it wins the room, its points double. If not, you lose 100. No taking it back.</small>${v.stakes.map(m => `<button data-opt class="twt go" data-dd="${m.i}">⚡ ${m.role === 'case' ? 'Your case' : 'Your comeback'}: “${esc(m.text)}”</button>`).join('')}<button data-opt class="twt" data-ddopen>Not now</button></div>`;
}
const opCard = (op, kick = 'Your opinion') => `<div class="fpop"><small>${esc(kick)}</small><b>${esc(op)}</b></div>`;
function writeForm(el, v, key, starts, ideas, placeholder, send, type) {
  if (draft.key !== key) draft = { key, t: '' };
  el.insertAdjacentHTML('beforeend', `<form id="fpf"><textarea id="fpt" maxlength="${MAXLEN}" rows="2" placeholder="${esc(placeholder)}">${esc(draft.t)}</textarea><div class="fpstarts">${starts.map(x => `<button type="button" class="fpst" data-st="${esc(x)}">${esc(x)}</button>`).join('')}</div><p class="lose" id="fperr"></p><button class="btn" type="submit">Send</button><button class="btn ghost" id="fpidea" type="button">💡 Stuck? Give me one</button></form>`);
  const f = el.querySelector('#fpf'), t = el.querySelector('#fpt');
  t.oninput = () => (draft.t = t.value);
  el.querySelectorAll('[data-st]').forEach(b => (b.onclick = () => { t.value = b.dataset.st + ' '; draft.t = t.value; t.focus(); }));
  el.querySelector('#fpidea').onclick = () => { t.value = ideas[(ideaAt++ + Math.floor(Math.random() * ideas.length)) % ideas.length]; draft.t = t.value; };
  f.onsubmit = e => { e.preventDefault(); const r = cleanLine(t.value); if (!r.ok) { f.querySelector('#fperr').textContent = r.why; return; } askSpelling(f, r.text, x => { f.querySelector('button[type=submit]').disabled = true; draft = { key: '', t: '' }; send({ type, text: x }); }); };
}
export function renderPhone(v, el, send) {
  let h = '';
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'write') {
    if (v.task === 'case') { el.innerHTML = `${opCard(v.op)}<p class="say">Make the room say “fair point”. One line.</p>`; writeForm(el, v, v.key, CASE_STARTS, BOT_CASES, 'Your case…', send, 'case'); return; }
    if (v.task === 'back') { el.innerHTML = `${opCard(v.target.op, 'Their opinion')}<p class="fpthem">“${esc(v.target.case)}”</p><p class="say">Shoot it down. One line.</p>`; writeForm(el, v, v.key, BACK_STARTS, BOT_BACKS, 'Your comeback…', send, 'back'); return; }
    h = v.task === 'wait' ? `${opCard(v.op)}<h2>Case sent</h2><p class="say">Next, a comeback. Waiting for the case you'll answer…</p>` : `<h2>All done!</h2><p class="say">Waiting for everyone else…</p>`;
    h += stakeHtml(v);
  } else if (v.phase === 'hear') {
    const lines = `${opCard(v.op, 'Opinion')}<p class="fpthem fc"><small>The case</small>“${esc(v.case)}”</p><p class="fpthem fb"><small>The comeback</small>“${esc(v.back)}”</p>`;
    if (v.role === 'voter') h = `${lines}${stakeHtml(v)}${thumbs('data-vote', v.voted, 'Fair point', 'Not buying it')}${v.voted ? '<p class="muted small center">Tap the other one to change your mind.</p>' : ''}`;
    else h = `${lines}<h2>${v.role === 'def' ? 'Your case is up!' : 'Your comeback is up!'}</h2><p class="say">Will the room buy the case? Call it for +${PTS.guess}.</p>${stakeHtml(v)}${thumbs('data-guess', v.guessed, 'They\'ll buy it', 'They won\'t')}`;
  } else if (v.phase === 'result') h = `${opCard(v.op, 'Opinion')}${payCard(v.pay.key, v.pay.head, v.pay.pts, v.pay.good, v.pay.sub)}<p class="muted">${v.score.toLocaleString()} points</p>${stakeHtml(v)}`;
  else if (v.phase === 'finalWrite') {
    if (!v.sent) { el.innerHTML = `${opCard(v.op, 'The final: everyone defends')}<p class="say">The most convincing case wins.</p>`; writeForm(el, v, v.key, CASE_STARTS, BOT_CASES, 'Your case…', send, 'case'); return; }
    h = `${opCard(v.op, 'The final')}<h2>Case sent</h2><p class="say">“${esc(v.mine)}”</p><p class="muted">Waiting for everyone…</p>`;
  } else if (v.phase === 'finalVote') h = `${opCard(v.op, 'The final')}${v.options.length > 4 ? '' : '<h2>Most convincing?</h2>'}<div class="opts fpfv ${v.options.length > 4 ? 'many' : ''}">${v.options.map(o => `<button class="opt ${v.voted === o.pid ? 'on' : ''}" data-pick="${esc(o.pid)}">${esc(o.text)}</button>`).join('')}</div>`;
  else if (v.phase === 'finalResult' || v.phase === 'over') h = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winLine)}</h2>${v.phase === 'finalResult' && v.fvotes ? `<p class="say">Your final case got ${v.fvotes} vote${v.fvotes === 1 ? '' : 's'}: +${v.fgain.toLocaleString()}</p>` : ''}<p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-vote]').forEach(b => (b.onclick = () => { try { navigator.vibrate?.(10); } catch {} send({ type: 'vote', pick: b.dataset.vote }); }));
  el.querySelectorAll('[data-guess]').forEach(b => (b.onclick = () => send({ type: 'guess', pick: b.dataset.guess })));
  el.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => send({ type: 'vote', pick: b.dataset.pick })));
  el.querySelectorAll('[data-ddopen]').forEach(b => (b.onclick = () => { ddOpen = !ddOpen; renderPhone(v, el, send); }));
  el.querySelectorAll('[data-dd]').forEach(b => (b.onclick = () => { ddOpen = false; b.disabled = true; send({ type: 'twist', kind: 'down', on: +b.dataset.dd }); }));
}

// The audience (past the player cap) votes on each case too. Their votes show on the result but score nothing.
export function audienceView(s, pid) {
  if (s.phase !== 'hear') return null;
  const c = s.cards[s.k];
  return { q: `${OPINIONS[c.op]} The case: “${c.case}” The comeback: “${c.back}”`, options: [{ v: 'y', label: '👍 Fair point' }, { v: 'n', label: '👎 Not buying it' }], picked: c.aud[pid] || null };
}
export function audienceAct(s, pid, a) { if (s.phase === 'hear' && a?.type === 'aud' && (a.pick === 'y' || a.pick === 'n')) s.cards[s.k].aud[pid] = a.pick; }
export function audienceTv(s) { return s.phase === 'hear' ? 'Audience: fair point or not? Vote on your phones' : ''; }

// The highlight reel (js/reel.js): the comeback and the case that won the most of the room, best last, by two different players if possible.
export function reelPicks(s) {
  const all = [...(s.reel || [])].sort((a, b) => b.got.length / b.of - a.got.length / a.of || b.got.length - a.got.length), top = all[0];
  return [top && all.find(x => x !== top && x.by !== top.by && x.got.length * 2 > x.of), top].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => quote({ kick: x.side === 'y' ? 'You have to admit, fair point' : 'What a comeback', ask: OPINIONS[x.op], text: x.text, by: [nameOf(s, x.by)], byLine: x.side === 'y' ? 'Argued by' : 'Answered by', crowd: x.got.map(p => nameOf(s, p)), foot: `${x.got.length} of ${x.of} votes`, end: x.side === 'y' ? 'cheer' : 'laugh' }));
}
