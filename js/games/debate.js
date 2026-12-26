// Rope a Point (5 Dec, from the "Hot Takes" idea; renamed because Hot Takes is already a pack): two players argue a
// silly topic one typed line at a time, both writing at once. After each pair of lines, everyone else picks the line
// they liked in secret, then pulls a tug-of-war rope that way, tapping as fast as they like (22 Dec, Tom took the advice: picking
// while the rope moved meant the best play was to wait and join the side that was winning). The rope's position after three lines decides it.
// Pairs take turns, one debate per pair, at most five from nine players (23 Dec, Tom: 16 players took about 20 minutes with
// eight, his 8 Dec choice). So up to ten players all debate; in a bigger room whoever sat out goes first in the next game.
// While two debate, everyone else is pulling, so nobody just watches.
import { esc } from '../ui.js';
import { knock } from '../knock.js';
import { isRude } from '../names.js';
import { versusStage } from '../reveal.js';
import { winnerLine } from './say.js';
import { quote } from '../reel.js';
import { bank, fresh } from './bot-brain.js';

export const meta = {
  id: 'debate',
  name: 'Rope a Point',
  min: 4,
  max: 16,
  blurb: 'Two players argue something silly. Everyone else pulls the rope.',
};
export const REV = '2026-12-22-pick';   // a secret pick before the pull; was '2026-12-08-ties'
export const LINES = 3;
export const DEBATES = 5;   // the most debates in one game from nine players
export const MUD_MS = 1700;   // the losing side goes through the mud before the verdict is read out
export const TIMES = { topic: 6000, write: 40000, pick: 10000, pull: 8000, after: 4000, verdict: 8500 };
export const PTS = { line: 200, win: 500, crowd: 100 };
export const TIMESUP_CLIP = ['write'];   // the pull always runs out: a full-screen clock hid who won it, up to nine times a game (24 Dec)

// Silly topics with two sides. Nothing political, religious or mean; both sides should be fun to argue.
export const TOPICS = [
  ['Cereal is soup', 'It is soup', 'It is not soup'], ['A hot dog is a sandwich', 'Sandwich', 'Not a sandwich'],
  ['Pineapple belongs on pizza', 'It belongs', 'It does not'], ['Socks with sandals', 'Fashion', 'Crime'],
  ['Cats are better than dogs', 'Cats', 'Dogs'], ['Breakfast for dinner', 'Best meal ever', 'Wrong all along'],
  ['Toilet paper over or under', 'Over', 'Under'], ['Is a straw one hole or two?', 'One hole', 'Two holes'],
  ['Mornings are the best part of the day', 'Mornings', 'Nights'], ['Ketchup on eggs', 'Delicious', 'Disgusting'],
  ['Summer beats winter', 'Summer', 'Winter'], ['Naps are for quitters', 'Quitters', 'Champions'],
  ['Board games beat video games', 'Board games', 'Video games'], ['Sharks would win against dinosaurs', 'Sharks', 'Dinosaurs'],
  ['Robots will make better chefs than people', 'Robots', 'People'], ['The middle seat gets both armrests', 'It does', 'It doesn\'t'],
  ['Is water wet?', 'Wet', 'Not wet'], ['Unicorns vs. dragons', 'Unicorns', 'Dragons'],
  ['Should pets be allowed to vote on dinner?', 'Pets vote', 'Humans decide'], ['Cake is better than pie', 'Cake', 'Pie'],
  ['Crunchy peanut butter', 'Crunchy', 'Smooth'], ['Waffles beat pancakes', 'Waffles', 'Pancakes'],
  ['A taco is a sandwich', 'Sandwich', 'Not a sandwich'], ['The floor is a valid place to keep clothes', 'Valid', 'Never'],
  ['Spoons are better than forks', 'Spoons', 'Forks'], ['Is a toaster pastry a ravioli?', 'Ravioli', 'Not ravioli'],
  ['Aliens have already visited', 'They have', 'They haven\'t'], ['Mint chocolate chip is the best ice cream', 'Best', 'Toothpaste'],
  ['Elevators should have a no-talking rule', 'Silence', 'Chat away'], ['Clapping when the plane lands', 'Clap', 'Stay quiet'],
  ['It\'s fine to eat pizza with a knife and fork', 'Fine', 'Never'], ['Would you rather fight one horse-sized duck?', 'The duck', 'A hundred duck-sized horses'],
  ['Every house needs a slide', 'Every house', 'Use the stairs'], ['Sandcastles are real architecture', 'Real', 'Just sand'],
  ['Socks are a gift you should be happy to get', 'Happy', 'Disappointed'], ['The car radio belongs to the driver', 'Driver', 'Passenger'],
  ['Penguins are just tuxedo ducks', 'Tuxedo ducks', 'Majestic birds'], ['Popcorn is a breakfast food', 'Breakfast', 'Movie only'],
  ['Brushing your teeth before breakfast', 'Before', 'After'], ['Thumb wars should be an Olympic sport', 'Olympic', 'Backyard only'],
  // 5 Dec, second batch
  ['Is cereal better with or without milk?', 'With milk', 'Dry'], ['Hot dogs: ketchup or mustard?', 'Ketchup', 'Mustard'],
  ['A burrito is a wrap', 'It\'s a wrap', 'It\'s its own thing'], ['Snow days are the best days', 'Best days', 'Overrated'],
  ['The best seat is the window seat', 'Window', 'Aisle'], ['Shower in the morning or at night?', 'Morning', 'Night'],
  ['Pizza crusts should be eaten', 'Eat them', 'Leave them'], ['Should socks have a left and a right?', 'Yes', 'No'],
  ['Would you rather have a pet dragon or a pet dinosaur?', 'Dragon', 'Dinosaur'], ['Jelly beans are the best candy', 'Best', 'Worst'],
  ['Superpower: flying or invisibility?', 'Flying', 'Invisible'], ['Fruit counts as dessert', 'Dessert', 'Not dessert'],
  ['Is a cheeseburger a sandwich?', 'Sandwich', 'Burger'], ['Ghosts would be fun roommates', 'Fun', 'No thanks'],
  ['The ocean is scarier than space', 'Ocean', 'Space'], ['Puns are the highest form of humor', 'Highest', 'Lowest'],
  ['Halloween beats birthdays', 'Halloween', 'Birthdays'], ['Bedtime should be optional', 'Optional', 'Rules are rules'],
  ['Would you rather talk to animals or speak every language?', 'Animals', 'Every language'], ['Is a cookie just a flat cake?', 'Flat cake', 'Its own thing'],
  // 6 Dec: deeper lists the host never reads aloud (no recording needed)
  ['Dessert should come first', 'First, not last', 'Earn your dessert'],
  ['The best pizza is plain cheese', 'Plain cheese', 'Load it up'],
  ['Soup is a drink', 'Drink', 'Food'],
  ['A thumb is a finger', 'Finger', 'Its own thing'],
  ['Stairs beat elevators', 'Stairs', 'Elevator'],
  ['Baths beat showers', 'Bath', 'Shower'],
  ['Is a pickle still a cucumber?', 'Still a cucumber', 'Something new'],
  ['Sweet popcorn or salty popcorn?', 'Sweet', 'Salty'],
  ['The beach beats the mountains', 'Beach', 'Mountains'],
  ['Books are better than the movie', 'Book', 'Movie'],
  ['Early is on time', 'Early', 'Right on time is fine'],
  ['Should every meal come with fries?', 'Every meal', 'Calm down'],
  ['Is a tomato a fruit?', 'Fruit', 'Vegetable'],
  ['The top bunk is the best bunk', 'Top', 'Bottom'],
  ['Cold pizza for breakfast', 'Yes please', 'No thanks'],
  ['Is a muffin just a cupcake without a party hat?', 'Same thing', 'Totally different'],
  ['Dogs should be allowed in every restaurant', 'Let them in', 'Leave them home'],
  ['Singing in the car', 'Sing loud', 'Quiet ride'],
  ['Would you rather be too hot or too cold?', 'Too hot', 'Too cold'],
  ['Cats secretly run the house', 'They do', 'People do'],
  ['Is cheesecake a cake or a pie?', 'Cake', 'Pie'],
  ['Pulp in orange juice', 'Pulp', 'No pulp'],
  ['The crust is the best part of the bread', 'Best part', 'Cut it off'],
  ['Camping is a real vacation', 'Real vacation', 'Just sleeping outside'],
  ['Is a sneaker a formal shoe if it\'s clean?', 'Formal enough', 'Never'],
  ['City life beats country life', 'City', 'Country'],
  ['A phone call beats a text', 'Call', 'Text'],
  ['Would you rather live without music or without movies?', 'Keep music', 'Keep movies'],
  ['Winter holidays beat summer holidays', 'Winter', 'Summer'],
  ['Homework should be banned', 'Ban it', 'Keep it'],
  ['Should kids pick dinner once a week?', 'Kids pick', 'Grown-ups pick'],
  ['Is it okay to recline your seat on a plane?', 'Recline', 'Stay upright'],
  ['Breakfast is the best meal', 'Breakfast', 'Dinner'],
  ['Fruit on a pizza, any fruit', 'Go for it', 'Stop it'],
  ['The oldest sibling has it hardest', 'Oldest', 'Youngest'],
  ['Would you rather be the funniest or the smartest in the room?', 'Funniest', 'Smartest'],
  ['Is glitter fun or a menace?', 'Fun', 'Menace'],
  ['Sprinkles improve everything', 'Everything', 'Almost nothing'],
  ['Surprise parties', 'Love them', 'Please warn me'],
  ['Is a wrap just a lazy sandwich?', 'Lazy sandwich', 'Better sandwich'],
  ['A clean desk or a creative mess?', 'Clean', 'Mess'],
  ['Would you rather time-travel to the past or the future?', 'Past', 'Future'],
  ['Should the birthday person do zero chores?', 'Zero chores', 'Still chores'],
  ['Leftovers taste better the next day', 'Better', 'Worse'],
  ['Is the best part of a road trip the snacks?', 'The snacks', 'The place'],
  ['Rain is cozy', 'Cozy', 'Gloomy'],
  ['The window open at night', 'Open', 'Closed'],
  ['Is a burp a compliment?', 'Compliment', 'Rude'],
  ['Would you rather be a famous singer or a famous athlete?', 'Singer', 'Athlete'],
  ['Eating the frosting first', 'Frosting first', 'All together'],
  ['Movie theater or couch?', 'Theater', 'Couch'],
  ['A zoo or an aquarium?', 'Zoo', 'Aquarium'],
  ['Is a spork a brilliant idea?', 'Brilliant', 'Bad at both jobs'],
  ['Should adults have recess?', 'Recess for all', 'Back to work'],
  ['Crunchy tacos or soft tacos?', 'Crunchy', 'Soft'],
  ['Would you rather explore space or the deep sea?', 'Space', 'Deep sea'],
  ['It\'s fine to put ice in milk', 'Fine', 'Wrong'],
  ['Butter on popcorn', 'Lots', 'None'],
  ['Should you make your bed every day?', 'Every day', 'Why bother'],
  ['Chocolate or vanilla?', 'Chocolate', 'Vanilla'],
  ['Is a hot tub just people soup?', 'People soup', 'Relaxation'],
  ['Is a croissant better than a donut?', 'Croissant', 'Donut'],
  ['Scary movies are fun', 'Fun', 'No way'],
  ['Would you rather have a robot butler or a flying car?', 'Robot butler', 'Flying car'],
  ['The best fries are curly fries', 'Curly', 'Straight'],
  ['Is it a couch or a sofa?', 'Couch', 'Sofa'],
  ['Karaoke: brave or embarrassing?', 'Brave', 'Embarrassing'],
  ['Should pineapple go on a burger?', 'Yes', 'Never'],
  ['Wearing shoes in the house', 'Shoes on', 'Shoes off'],
  ['Is a scooter cooler than a bike?', 'Scooter', 'Bike'],
  ['Would you rather have a giant hamster or a tiny elephant?', 'Giant hamster', 'Tiny elephant'],
  ['Reading the last page first', 'Peek', 'Never peek'],
  ['Is yogurt a dessert?', 'Dessert', 'Breakfast'],
  ['Do fish get thirsty?', 'They do', 'They don\'t'],
  ['Would you rather be invisible or read minds?', 'Invisible', 'Read minds'],
  ['Peanut butter and pickles', 'Try it', 'Never'],
  ['Board the plane first or last?', 'First', 'Last'],
  ['Should dogs wear clothes?', 'Dress them up', 'Let dogs be dogs'],
  ['Is the best cookie chocolate chip?', 'Chocolate chip', 'Something else'],
  ['Lists make life better', 'Lists', 'Wing it'],
  ['Should you open one present early?', 'One early', 'Wait'],
  ['Ice cream in winter', 'Any time', 'Summer only'],
  ['Is a snowball fight a sport?', 'Sport', 'Just chaos'],
  ['Would you rather have a pet owl or a pet otter?', 'Owl', 'Otter'],
  ['Night owls get more done than early birds', 'Night owls', 'Early birds'],
  ['The front seat or the back seat?', 'Front', 'Back'],
  ['Is a banana a good pizza topping?', 'Good', 'Awful'],
  ['Salad is a real meal', 'Real meal', 'A side'],
  ['Would you rather meet a dinosaur or an alien?', 'Dinosaur', 'Alien'],
  ['Is it rude to finish someone\'s sentence?', 'Rude', 'Helpful'],
  ['Cheese makes everything better', 'Everything', 'Not everything'],
  ['Would you rather live in a treehouse or a houseboat?', 'Treehouse', 'Houseboat'],
  ['Should naps be part of the school day?', 'Nap time', 'Stay awake'],
  ['Is a tie game a good ending?', 'Good', 'Play until someone wins'],
  ['Marshmallows: golden or burnt?', 'Golden', 'Burnt'],
  ['Should every day have a dessert?', 'Every day', 'Special days'],
  ['Is whistling music?', 'Music', 'Noise'],
  ['Would you rather give up cheese or chocolate?', 'Give up cheese', 'Give up chocolate'],
  ['Is a hamburger better than a hot dog?', 'Hamburger', 'Hot dog'],
  ['Leaving the party early', 'Leave early', 'Stay late'],
  ['Is it okay to wear pajamas all day?', 'All day', 'Get dressed'],
  ['Rollercoasters: front row or back row?', 'Front', 'Back'],
  ['Should you tell someone there\'s food in their teeth?', 'Tell them', 'Stay quiet'],
  ['The best pet is a fish', 'Low drama', 'Too boring'],
  ['Would you rather have super strength or super speed?', 'Strength', 'Speed'],
  ['Are bubbles in water good?', 'Sparkling', 'Still'],
  ['Is a birthday without cake still a birthday?', 'Still counts', 'Needs cake'],
  ['Would you rather always be ten minutes late or twenty minutes early?', 'Late', 'Early'],
  ['Sandwich: cut in triangles or squares?', 'Triangles', 'Squares'],
  ['Should the remote belong to one person?', 'One person', 'Share it'],
  ['Would you rather explore a castle or a pyramid?', 'Castle', 'Pyramid'],
  ['Is cereal a good dinner?', 'Good dinner', 'Breakfast only'],
  ['Would you rather have a pool or a home cinema?', 'Pool', 'Cinema'],
  ['Is a hug better than a high five?', 'Hug', 'High five'],
  ['Pasta: long noodles or short shapes?', 'Long', 'Short'],
  ['Should you eat the pizza point first?', 'Point first', 'Crust first'],
  ['Would you rather be a wizard or a superhero?', 'Wizard', 'Superhero'],
  ['Is jumping in puddles for all ages?', 'All ages', 'Kids only'],
  ['Are lists of rules made to be bent?', 'Bend them', 'Follow them'],
  ['The best holiday food is the leftovers', 'Leftovers', 'The big meal'],
  ['Would you rather never use a phone again or never watch TV again?', 'No phone', 'No TV'],
  ['Is sand the worst part of the beach?', 'Worst part', 'Best part'],
  ['Should cats be walked on a leash?', 'Walk them', 'Let them be'],
  ['Carrot cake is real cake', 'Real cake', 'A vegetable in disguise'],
  ['Would you rather have a pet monkey or a pet parrot?', 'Monkey', 'Parrot'],
  ['Is a parade fun or just slow traffic?', 'Fun', 'Slow traffic'],
  ['Are roller skates better than ice skates?', 'Roller', 'Ice'],
  ['The aisle or the middle of the movie row?', 'Aisle', 'Middle'],
  ['Would you rather be able to pause time or rewind it?', 'Pause', 'Rewind'],
  ['Is trampolining exercise?', 'Exercise', 'Just fun'],
  ['Is a smoothie a meal?', 'Meal', 'Drink'],
  ['Bubble baths are for everyone', 'Everyone', 'Kids'],
  ['Would you rather only whisper or only shout?', 'Whisper', 'Shout'],
  ['Is a pen better than a pencil?', 'Pen', 'Pencil'],
  ['Should you put the milk in before the cereal?', 'Milk first', 'Cereal first'],
  ['A fort made of blankets beats a real tent', 'Blanket fort', 'Real tent'],
  ['Would you rather have a personal chef or a personal driver?', 'Chef', 'Driver'],
  ['Is it okay to sing happy birthday to yourself?', 'Go for it', 'Too much'],
  ['Are robots going to be good pets?', 'Good pets', 'Stick with dogs'],
  ['Is licorice candy or a punishment?', 'Candy', 'Punishment'],
  ['Would you rather visit every country or go to the Moon?', 'Every country', 'The Moon'],
  ['Does a straw make a drink better?', 'Better', 'Same'],
  ['Is a puzzle a relaxing night?', 'Relaxing', 'Stressful'],
  ['Should every town have a giant slide?', 'Every town', 'Bad idea'],
  ['Would you rather have a tail or wings?', 'Tail', 'Wings'],
  ['Is a waffle cone the only real cone?', 'Only waffle', 'Any cone'],
  ['Dipping fries in a milkshake', 'Delicious', 'Disgusting'],
  ['Is it better to be the driver or the navigator?', 'Driver', 'Navigator'],
  ['Would you rather find a treasure map or a magic lamp?', 'Map', 'Lamp'],
  ['Are mornings better with music?', 'Music', 'Silence'],
  ['Is a backpack better than a suitcase?', 'Backpack', 'Suitcase'],
  ['The best ice cream comes in a cup', 'Cup', 'Cone'],
  ['Would you rather speak to babies or to pets?', 'Babies', 'Pets'],
  ['Is a sunrise better than a sunset?', 'Sunrise', 'Sunset'],
  ['Should grown-ups have to ask before taking a kid\'s candy?', 'Always ask', 'Parent tax'],
  ['Is mayonnaise good on fries?', 'Good', 'Gross'],
  ['Would you rather be a giant or tiny?', 'Giant', 'Tiny'],
  ['Do clowns belong at parties?', 'Yes', 'No clowns'],
  ['Is a paper book better than a screen?', 'Paper', 'Screen'],
  ['Raisins in cookies', 'Welcome', 'Betrayal'],
  ['Would you rather have a slide or a fire pole in your house?', 'Slide', 'Fire pole'],
  ['Is a nap better than a coffee?', 'Nap', 'Coffee'],
  ['The best sandwich is grilled cheese', 'Grilled cheese', 'Something else'],
  ['Would you rather win a gold medal or a talent show?', 'Gold medal', 'Talent show'],
  ['Is it okay to dip pizza in ranch?', 'Dip away', 'Leave it alone'],
  ['Are board games better with teams?', 'Teams', 'Every player for themselves'],
  ['Would you rather sleep in a castle or a spaceship?', 'Castle', 'Spaceship'],
  ['Should pets get birthday parties?', 'Party time', 'It\'s a pet'],
  ['Is the best snack sweet or salty?', 'Sweet', 'Salty'],
  ['A long walk or a short run?', 'Long walk', 'Short run'],
  ['Would you rather never be cold again or never be hot again?', 'Never cold', 'Never hot'],
  ['Is a movie better with subtitles on?', 'On', 'Off'],
  ['Should the last cookie be split?', 'Split it', 'First come, first served'],
  ['Is a high five ever too much?', 'Never', 'Sometimes'],
  ['Would you rather have a dragon that can\'t fly or a horse that can?', 'Dragon', 'Flying horse'],
  ['Are haunted houses fun?', 'Fun', 'No thank you'],
  ['Is it better to give a gift or get one?', 'Give', 'Get'],
  ['Would you rather live on a boat or in a lighthouse?', 'Boat', 'Lighthouse'],
  ['Is breakfast in bed worth the crumbs?', 'Worth it', 'Too messy'],
  ['Spicy food is the best food', 'Bring the heat', 'Keep it mild'],
  ['Would you rather be great at every sport or every instrument?', 'Sports', 'Instruments'],
  ['Is a rainy day better than a windy day?', 'Rainy', 'Windy'],
  ['Should you clap at the end of a movie?', 'Clap', 'Just leave'],
  ['Would you rather own a bakery or a toy shop?', 'Bakery', 'Toy shop'],
  ['Is a robot vacuum a pet?', 'Pet', 'Appliance'],
  ['Does ketchup belong in the fridge?', 'Fridge', 'Cupboard'],
  ['Would you rather have a pet penguin or a pet sloth?', 'Penguin', 'Sloth'],
  ['Is a picnic better than a restaurant?', 'Picnic', 'Restaurant'],
  ['The best part of a sandwich is the bread', 'Bread', 'Filling'],
  ['Would you rather be a kid forever or a grown-up forever?', 'Kid', 'Grown-up'],
  ['Is peanut butter better than jelly?', 'Peanut butter', 'Jelly'],
];
// Lines the bots type, by nothing in particular. Generic enough to fit any topic.
const BOT_LINES = ['My opponent clearly hasn\'t thought this through.', 'I have done the research. It took four minutes.', 'Ask anyone. Literally anyone.', 'That is exactly what someone who is wrong would say.', 'Science agrees with me. Probably.', 'My grandma said so and she is never wrong.', 'I rest my case. Then I pick it back up.', 'Next you\'ll tell me the moon is cheese.', 'Facts don\'t care about your snacks.', 'This is the hill I am happy to stand on.', 'Bold words from someone on the wrong side.', 'The people have spoken. Mostly me.'];

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const sat = p => (prev?.pairs?.length && !prev.pairs.flat().includes(p) ? 0 : 1);   // sat out last game: debates first in this one
  const ps = shuffle(players.map(p => p.pid), rnd).sort((a, b) => sat(a) - sat(b)), pairs = [];
  for (let i = 0; i < ps.length; i += 2) pairs.push([ps[i], ps[i + 1] ?? ps[(i + 2) % ps.length] ?? ps[0]]);
  if (pairs.length && pairs[pairs.length - 1][0] === pairs[pairs.length - 1][1]) pairs[pairs.length - 1][1] = ps.find(p => p !== pairs[pairs.length - 1][0]);
  const cap = opts.short ? 2 : DEBATES;
  const odd = ps.length % 2 ? ps[ps.length - 1] : null;   // an odd number: this one's rival is somebody's second debate (see rival)
  const seen = new Set(prev?.usedTopic || []);
  const order = shuffle([...TOPICS.keys()], rnd).sort((a, b) => seen.has(TOPICS[a][0]) - seen.has(TOPICS[b][0]));
  const s = {
    game: 'debate', players: players.map(p => ({ pid: p.pid, name: p.name })), pairs: pairs.slice(0, cap), topics: order.slice(0, cap), i: 0, round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
  };
  if (odd && s.pairs.at(-1)[0] === odd) s.odd = true;
  s.usedTopic = [...seen, ...s.topics.map(k => TOPICS[k][0])].slice(-200);
  begin(s, Date.now());
  return s;
}
const T = s => TOPICS[s.topics[s.i]];
const pair = s => s.pairs[s.i];
const last = s => s.i === s.pairs.length - 1;
const isDebater = (s, pid) => pair(s).includes(pid);
// An odd number of players leaves one without a rival, so one player debates twice (26 Dec, Tom: "how do we deal with uneven
// number of people?"). It used to be whoever was drawn first. Now it is the last debate, and the second go belongs to the
// debater in last place, as a chance to catch up.
function rival(s) {
  if (!s.odd || s.i !== s.pairs.length - 1 || s.again) return;
  const solo = s.pairs[s.i][0], been = [...new Set(s.pairs.slice(0, s.i).flat())].filter(p => p !== solo);
  if (been.length) { s.again = been.reduce((a, b) => (s.scores[b] < s.scores[a] ? b : a)); s.pairs[s.i][1] = s.again; }
}
function begin(s, now) { rival(s); s.phase = 'topic'; s.line = 0; s.lines = []; s.rope = 0; s.pulls = {}; s.sides = {}; s.late = {}; s.cur = {}; s.won = [0, 0]; s.result = null; s.round++; s.deadline = now + TIMES.topic; }
function toWrite(s, now) { s.phase = 'write'; s.cur = {}; s.round++; s.deadline = now + TIMES.write; }
function toPick(s, now) {
  const [a, b] = pair(s);
  for (const [k, pid] of [[0, a], [1, b]]) if (!s.cur[k]) s.cur[k] = { text: BOT_LINES[(s.i * 3 + s.line + k) % BOT_LINES.length], late: true, by: pid };
  s.lines.push([s.cur[0], s.cur[1]]);
  s.pulls = {}; s.sides = {}; s.late = {}; s.phase = 'pick'; s.round++; s.deadline = now + TIMES.pick;
}
function toPull(s, now) { s.phase = 'pull'; s.round++; s.pullAt = now; s.deadline = now + TIMES.pull; }
const crowd = s => s.players.filter(p => !isDebater(s, p.pid));
// Rope: −100 is all the way to the left debater, +100 to the right. Each line moves it by the share of pulls.
// A tie at the top goes to whoever pulled the rope furthest with their winning lines (review pick #24, 19 Dec): +10.
function tieBreak(s) {
  const top = Math.max(...Object.values(s.scores)), tied = Object.keys(s.scores).filter(p => s.scores[p] === top);
  if (tied.length < 2) return;
  const rw = p => s.ropeWon?.[p] || 0, best = Math.max(...tied.map(rw)), win = tied.filter(p => rw(p) === best);
  if (best > 0 && win.length === 1) { s.scores[win[0]] += 10; s.tieBreak = win[0]; }
}
function settleLine(s, now) {
  let l = 0, r = 0; for (const p of Object.values(s.pulls)) { l += p.l; r += p.r; }
  const move = l + r ? Math.round(((r - l) / (l + r)) * 34) : 0;
  s.rope = Math.max(-100, Math.min(100, s.rope + move));
  const side = l === r ? -1 : r > l ? 1 : 0, gain = {};
  if (side >= 0) { const w = pair(s)[side]; gain[w] = PTS.line; s.won[side]++; }
  // The crowd scores for a side picked in time and pulled for. A pick made once the rope was moving pulls but doesn't score.
  for (const [pid, p] of Object.entries(s.pulls)) if (side >= 0 && s.sides[pid] === side && !s.late[pid] && (side ? p.r : p.l) > 0) gain[pid] = (gain[pid] || 0) + PTS.crowd;
  for (const [pid, g] of Object.entries(gain)) s.scores[pid] = (s.scores[pid] || 0) + g;
  s.lastLine = { l, r, side, gain, move };
  (s.moves ||= []).push(move);
  (s.cheer ||= [])[s.line] = Object.entries(s.pulls).filter(([pid, p]) => (s.sides[pid] ? p.r : p.l) > 0).map(([pid]) => [pid, s.sides[pid]]);   // who pulled which way on this line
  if (side >= 0) { const w = pair(s)[side]; (s.ropeWon ||= {})[w] = (s.ropeWon[w] || 0) + Math.abs(move); }
  s.line++;
  if (s.line < LINES) { s.phase = 'after'; s.round++; s.deadline = now + TIMES.after; }
  else {
    const side2 = s.rope === 0 ? (s.won[0] === s.won[1] ? -1 : s.won[1] > s.won[0] ? 1 : 0) : s.rope > 0 ? 1 : 0;
    if (side2 >= 0) s.scores[pair(s)[side2]] += PTS.win;
    // The mic drop (review pick #25, 19 Dec): the winner's line that swung the rope furthest their way.
    const ms = s.moves.slice(-LINES); let mic = null;
    if (side2 >= 0) ms.forEach((m, k) => { const toward = side2 ? m : -m; if (toward > 0 && (!mic || toward > mic.by)) mic = { k, by: toward }; });
    if (mic && !s.lines[mic.k][side2].late) (s.reel ||= []).push({ topic: s.topics[s.i], side: side2, by: pair(s)[side2], text: s.lines[mic.k][side2].text, swing: mic.by, got: (s.cheer[mic.k] || []).filter(([, d]) => d === side2).map(([pid]) => pid) });   // for the highlight reel
    s.result = { side: side2, mic: mic && { text: s.lines[mic.k][side2].text, name: nameOf(s, pair(s)[side2]) } }; s.phase = 'verdict'; s.verdictAt = now; s.round++; s.deadline = now + TIMES.verdict;
  }
}
export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'write' && a.type === 'line' && isDebater(s, pid)) {
    const k = pair(s).indexOf(pid);
    if (s.cur[k]) return s;
    const t = String(a.text || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}<>{}\[\]\\`]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 90);
    if (!t || isRude(t)) return s;
    s.cur[k] = { text: t, by: pid };
    if (s.cur[0] && s.cur[1]) toPick(s, now);
  } else if ((s.phase === 'pick' || s.phase === 'pull') && a.type === 'side' && !isDebater(s, pid) && s.sides[pid] === undefined && (a.side === 0 || a.side === 1)) {
    s.sides[pid] = a.side; if (s.phase === 'pull') s.late[pid] = true;
    if (s.phase === 'pick' && crowd(s).every(p => s.sides[p.pid] !== undefined)) toPull(s, now);
  } else if (s.phase === 'pull' && a.type === 'pull' && !isDebater(s, pid) && s.sides[pid] !== undefined) {
    // Phones send a running count of taps, about once a second; the newest count wins. Only the picked side counts.
    const l = Math.max(0, Math.min(120, Math.round(Number(a.l) || 0))), r = Math.max(0, Math.min(120, Math.round(Number(a.r) || 0)));
    s.pulls[pid] = s.sides[pid] ? { l: 0, r } : { l, r: 0 };
  }
  return s;
}
// The audience pulls too: a pick counts as five taps for that side.
export function audienceView(s, pid) { if (s.phase !== 'pick' && s.phase !== 'pull') return null; const [a, b] = s.lines[s.lines.length - 1]; const m = s.pulls['aud:' + pid]; return { q: 'Which line wins?', options: [{ v: 'l', label: `${nameOf(s, pair(s)[0])}: ${a.text}` }, { v: 'r', label: `${nameOf(s, pair(s)[1])}: ${b.text}` }], picked: m ? (m.l ? 'l' : 'r') : null }; }
export function audienceAct(s, pid, a) { if ((s.phase === 'pick' || s.phase === 'pull') && a?.type === 'aud' && (a.pick === 'l' || a.pick === 'r')) s.pulls['aud:' + pid] = a.pick === 'l' ? { l: 5, r: 0 } : { l: 0, r: 5 }; }
export function audienceTv(s) { return s.phase === 'pick' || s.phase === 'pull' ? 'Audience: pick a side on your phones' : ''; }
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'topic') toWrite(s, now);
  else if (s.phase === 'write') toPick(s, now);
  else if (s.phase === 'pick') toPull(s, now);
  else if (s.phase === 'pull') settleLine(s, now);
  else if (s.phase === 'after') toWrite(s, now);
  else if (s.phase === 'verdict') { if (last(s)) { tieBreak(s); s.phase = 'over'; s.round++; s.deadline = 0; } else { s.i++; begin(s, now); } }
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const pick = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];
export function narration(s) {
  // The topic is on the screen; the host doesn't read it (one recorded line per topic would be 60+ clips).
  if (s.phase === 'topic') return s.i === 0 ? 'Welcome to Rope a Point! Two debaters, one silly topic. Here it is.' : last(s) ? 'Final debate. Here\'s the topic.' : pick(['Fresh topic.', 'Fresh debaters. Fresh topic.'], s.i);
  if (s.phase === 'write') return s.line === 0 ? 'Debaters, your opening line. Everyone else, get ready to pull.' : s.line === LINES - 1 ? 'Closing arguments. Make it count.' : pick(['Next line. Fight back.', 'Your rebuttal, please.'], s.line + s.i);
  if (s.phase === 'pick') return pick(['Keep it secret!', 'Phones up, faces blank.', 'Check your phones!'], s.line + s.i);
  if (s.phase === 'pull') return pick(['Pull!', 'Tap, tap, tap!'], s.line + s.i);
  if (s.phase === 'verdict') return s.result.side < 0 ? 'Dead even. The rope refuses to choose.' : pick(['Point taken!', 'And the rope has spoken.', 'The room has decided.'], s.i);
  if (s.phase === 'over') return 'That\'s Rope a Point. Thank you, debaters. Nobody changed their mind.';
  return '';
}
export function cue(s) {
  if (s.phase === 'topic') return { sound: s.i === 0 ? 'fanfare' : 'gavel', wait: 1200, title: s.i === 0 ? 'Rope a Point' : `Debate ${s.i + 1}`, sub: T(s)[0] };
  if (s.phase === 'pick') return { sound: 'vote', wait: 300 };
  if (s.phase === 'pull') return { sound: 'whoosh', wait: 300 };
  if (s.phase === 'after') return { sound: s.lastLine?.side >= 0 ? 'cheer' : 'groan', wait: 200 };
  if (s.phase === 'verdict') return s.result.side < 0 ? { sound: 'gavel', wait: 400, react: 'applause' } : { sound: 'whoosh', wait: MUD_MS };   // the mud, the gavel and the applause have their own times (mudHtml)
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'write' && v.debater && !v.sent && rnd() < 0.3) {   // its first line is about the topic, then the all-purpose ones
    const said = (v.said || []).flat(), mine = bank().DEBATE?.[v.topic]?.[v.side];
    return { type: 'line', text: fresh(v, v.topic + v.line, mine && !said.includes(mine) ? [mine] : [], BOT_LINES.filter(l => !said.includes(l)), rnd) };
  }
  if (v.phase === 'pick' && !v.debater && v.pick === null && rnd() < 0.4) return { type: 'side', side: rnd() < 0.5 ? 1 : 0 };
  if (v.phase === 'pull' && !v.debater && v.pick === null) return { type: 'side', side: rnd() < 0.5 ? 1 : 0 };
  if (v.phase === 'pull' && !v.debater && rnd() < 0.6) { const n = 3 + Math.floor(rnd() * 10); return { type: 'pull', l: (v.myPull?.l || 0) + (v.pick ? 0 : n), r: (v.myPull?.r || 0) + (v.pick ? n : 0) }; }
  return null;
}

export function tvView(s, now = Date.now()) {
  const t = T(s), [a, b] = pair(s), v = { phase: s.phase, n: s.i + 1, of: s.pairs.length, topic: t[0], sides: [t[1], t[2]], names: [nameOf(s, a), nameOf(s, b)], line: Math.min(s.line + (s.phase === 'write' || s.phase === 'pick' || s.phase === 'pull' ? 1 : 0), LINES), lines: LINES, rope: s.rope, won: s.won, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.again && s.phase === 'topic' && last(s)) v.again = nameOf(s, s.again);
  if (s.phase === 'pull' || s.phase === 'after') v.teams = [0, 1].map(k => crowd(s).filter(p => s.sides[p.pid] === k).map(p => p.name));   // no secret once the pull is on: a pick is final
  v.said = s.lines.map(([x, y]) => [x.text, y.text]);
  if (s.phase === 'write') v.ready = [!!s.cur[0], !!s.cur[1]];
  if (s.phase === 'pick') v.players = crowd(s).map(p => ({ name: p.name, done: s.sides[p.pid] !== undefined }));   // who has picked, never which side
  if (s.phase === 'pull') { let l = 0, r = 0; for (const p of Object.values(s.pulls)) { l += p.l; r += p.r; } v.live = { l, r }; v.pullers = Object.keys(s.pulls).length; v.crowd = s.players.length - 2; }
  if (s.phase === 'after') v.lastLine = s.lastLine;
  if (s.phase === 'verdict') { v.winner = s.result.side; v.mic = s.result.mic || null; if (s.verdictAt && v.winner >= 0) v.busyUntil = s.verdictAt + MUD_MS; }   // points and phones wait for the mud
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const t = T(s), [a, b] = pair(s), k = pair(s).indexOf(pid);
  const v = { phase: s.phase, topic: t[0], sides: [t[1], t[2]], names: [nameOf(s, a), nameOf(s, b)], line: Math.min(s.line + 1, LINES), lines: LINES, debater: k >= 0, side: k, score: s.scores[pid] };
  if (s.phase === 'write') { v.sent = k >= 0 && !!s.cur[k]; v.mine = k >= 0 ? s.cur[k]?.text || '' : ''; v.said = s.lines.map(([x, y]) => [x.text, y.text]); }
  if (s.phase === 'pick' || s.phase === 'pull') { v.said = s.lines[s.lines.length - 1].map(x => x.text); v.pick = s.sides[pid] ?? null; v.late = !!s.late[pid]; if (String(pid).startsWith('bot-')) v.myPull = s.pulls[pid] || null; v.key = `${s.i}.${s.line}`; }
  if (s.phase === 'after') { v.lastLine = s.lastLine; v.pick = s.sides[pid] ?? null; v.paid = s.lastLine.gain[pid] || 0; }
  if (s.phase === 'verdict') { v.winner = s.result.side; v.rope = s.rope; }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winnerName = winnerLine(r); }
  return v;
}

// ---------- renderers ----------
// 26 Dec (Tom: "animations are kind of weak with the bow on the rope"): a real tug of war. The debaters hold the two ends,
// everyone who picked a side lines up behind them once the pull starts, and all of them move with the rope.
const ropeHtml = (v, live) => {
  const rope = v.rope, won = v.phase === 'after' ? v.lastLine.side : -1;
  // live: the rope moves toward where this line's pulls are heading, on top of where it already is.
  const extra = live && live.l + live.r ? ((live.r - live.l) / (live.l + live.r)) * 34 : 0, x = Math.max(-100, Math.min(100, rope + extra));
  const team = k => `<div class="pttug ${k ? 'r' : 'l'} ${won < 0 ? '' : won === k ? 'up' : 'down'}">${[v.names[k], ...(v.teams?.[k] || [])].map((nm, i) => `<i class="${i ? '' : 'lead'}" style="--i:${i}"><u data-face="${esc(nm)}"></u></i>`).join('')}</div>`;
  return `<div class="ptrope ${live ? 'pulling' : ''}"><b class="ptchalk"></b><div class="ptmove" style="--x:${x.toFixed(1)}"><div class="ptline"></div><div class="ptknot"></div>${team(0)}${team(1)}</div></div>`;
};
// The mud (22 Dec, Tom, after Bracket Battle's glove): the winner's side gives one last pull and the losing side is dragged
// into the pit, where it stays. A tie leaves both on dry land. Styles: css/knock.css.
let dragged = { key: '', at: 0 };
function mudHtml(v, card) {
  const w = v.winner, key = v.n + v.topic; if (dragged.key !== key) { dragged = { key, at: Date.now() }; import('../sfx.js').then(m => { for (const [ms, snd] of [[250, 'swoosh-steal'], [780, 'noise-squelch'], [1150, 'splat'], [MUD_MS, 'gavel'], [MUD_MS + 350, 'applause']]) setTimeout(() => dragged.key === key && m.play(snd), ms); }).catch(() => {}); }
  return `<div class="ptmud w${w}" style="--at:${dragged.at - Date.now()}ms;--dir:${w ? 1 : -1}"><i class="ptpit"></i><div class="ptrp"><i></i></div><div class="ptwin">${card(w, undefined, 'won')}</div><div class="ptlose">${card(1 - w, undefined, 'lost')}<i class="ptsp a"></i><i class="ptsp b"></i></div><i class="ptpit f"></i></div>`;
}
export function renderTV(v, el) {
  if (v.phase === 'write' || v.phase === 'pick' || v.phase === 'pull') knock('mud', 'mudf', 'rope', 'splat1', 'splat2');
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const sideCard = (k, text, cls = '') => `<div class="ptside s${k} ${cls}"><div class="ptwho"><i class="sfmini" data-face="${esc(v.names[k])}"></i><b>${esc(v.names[k])}</b><small>${esc(v.sides[k])}</small></div>${text !== undefined ? `<p class="ptsay">${text ? `“${esc(text)}”` : '<span class="muted">writing…</span>'}</p>` : ''}</div>`;
  const head = `<p class="cat">Debate ${v.n} of ${v.of} · line ${v.line} of ${v.lines}</p><div class="cq ptq">${esc(v.topic)}</div>`;
  let h = '';
  if (v.phase === 'topic') h = `${versusStage(v.names[0], v.names[1], v.topic)}<p class="cat">Debate ${v.n} of ${v.of}${v.again ? ` · odd number tonight, so ${esc(v.again)} gets a second go` : ''}</p><div class="cq ptq ptbig">${esc(v.topic)}</div><div class="ptvs">${sideCard(0)}<b class="ptvsx">VS</b>${sideCard(1)}</div><p class="muted">Debaters write on their phones. Everyone else picks a side and pulls.</p>`;
  if (v.phase === 'write') h = `${head}${ropeHtml(v)}<div class="ptpair">${sideCard(0, '', v.ready[0] ? 'ready' : '')}${sideCard(1, '', v.ready[1] ? 'ready' : '')}</div><p class="muted">${v.ready.map((r, k) => `${esc(v.names[k])} ${r ? '✓ ready' : 'is writing…'}`).join(' · ')} <span class="clock inline ${v.left <= 8 ? 'hurry' : ''}">${v.left}</span></p>${v.said.length ? `<div class="pthist">${v.said.map((p, i) => `<div><small>${i + 1}</small><span>“${esc(p[0])}”</span><span>“${esc(p[1])}”</span></div>`).join('')}</div>` : ''}<button class="btn ghost" data-host="next">Time's up</button>`;
  if (v.phase === 'pick') { const [a, b] = v.said[v.said.length - 1]; h = `${head}${ropeHtml(v)}<div class="ptpair">${sideCard(0, a, 'say')}${sideCard(1, b, 'say')}</div><p class="say center">Which line wins? Pick a side in secret on your phone. Then you pull for it. <span class="clock inline ${v.left <= 3 ? 'hurry' : ''}">${v.left}</span></p><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>`; }
  if (v.phase === 'pull') { const [a, b] = v.said[v.said.length - 1]; h = `${head}${ropeHtml(v, v.live)}<div class="ptpair">${sideCard(0, a, 'say')}${sideCard(1, b, 'say')}</div><p class="ptpull">PULL! <small>${v.live.l} ⟵ taps ⟶ ${v.live.r}</small> <span class="clock inline ${v.left <= 3 ? 'hurry' : ''}">${v.left}</span></p>`; }
  if (v.phase === 'after') { const L2 = v.lastLine; h = `${head.replace(/line \d+/, `line ${v.line}`)}${ropeHtml(v)}<div class="ptpair">${sideCard(0, v.said[v.said.length - 1][0], L2.side === 0 ? 'won' : 'lost')}${sideCard(1, v.said[v.said.length - 1][1], L2.side === 1 ? 'won' : 'lost')}</div><p class="say center">${L2.side < 0 ? 'A dead heat!' : `${esc(v.names[L2.side])} takes that line (${L2.side ? L2.r : L2.l} taps to ${L2.side ? L2.l : L2.r})`}</p>`; }
  if (v.phase === 'verdict') h = `<p class="cat">Debate ${v.n} of ${v.of}</p><div class="cq ptq">${esc(v.topic)}</div>${v.winner < 0 ? `${ropeHtml(v)}<div class="ptvs verdict">${sideCard(0)}<b class="ptvsx">VS</b>${sideCard(1)}</div>` : mudHtml(v, sideCard)}<h2 class="win center ${v.winner < 0 ? '' : 'ptafter'}">${v.winner < 0 ? 'A tie!' : `Point taken: ${esc(v.names[v.winner])}!`}</h2>${v.mic ? `<div class="ptmic ${v.winner < 0 ? '' : 'ptafter'}"><span>🎤 MIC DROP</span><b>“${esc(v.mic.text)}”</b><small>${esc(v.mic.name)}</small></div>` : ''}<button class="btn" data-host="next">${v.n < v.of ? 'Next debate' : 'Finish'}</button>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel pt">${h}</div>${scores}</div>`;
}
// Taps are counted on the phone and sent about once a second, so the TV and the server aren't flooded.
let pull = { key: '', l: 0, r: 0, sentL: 0, sentR: 0, timer: 0 }, draft = { key: '', t: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winnerName)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  const topic = `<p class="tq small">${esc(v.topic)}</p>`;
  if (v.phase === 'topic') { el.innerHTML = `${topic}${v.debater ? `<h2>You're debating!</h2><p class="say">You argue: <b>${esc(v.sides[v.side])}</b>. Against ${esc(v.names[1 - v.side])}.</p>` : `<p class="say">${esc(v.names[0])} (${esc(v.sides[0])}) vs. ${esc(v.names[1])} (${esc(v.sides[1])}). Get ready to pull!</p>`}`; return; }
  if (v.phase === 'write') {
    if (!v.debater) { el.innerHTML = `${topic}<p class="say">The debaters are writing line ${v.line} of ${v.lines}. Get your thumbs ready…</p>`; return; }
    if (v.sent) { el.innerHTML = `${topic}<h2>Line sent</h2><p class="say">“${esc(v.mine)}”</p><p class="muted">Waiting for ${esc(v.names[1 - v.side])}…</p>`; return; }
    const key = v.topic + v.line; if (draft.key !== key) draft = { key, t: '' };
    el.innerHTML = `${topic}<p class="muted">You argue <b>${esc(v.sides[v.side])}</b> · line ${v.line} of ${v.lines}${v.line === v.lines ? ' (closing)' : ''}</p>${v.said.length ? `<p class="muted small">They said: “${esc(v.said[v.said.length - 1][1 - v.side])}”</p>` : ''}<form id="ptf"><textarea id="ptt" maxlength="90" rows="3" placeholder="${v.line === 1 ? 'Your opening line…' : 'Hit back…'}">${esc(draft.t)}</textarea><button class="btn">Send line</button></form>`;
    const f = el.querySelector('#ptf'), t = el.querySelector('#ptt');
    t.oninput = () => (draft.t = t.value);
    f.onsubmit = e => { e.preventDefault(); const x = t.value.trim(); if (!x) return; f.querySelector('button').disabled = true; send({ type: 'line', text: x }); };
    return;
  }
  const sideBtn = (k, attr, count = '') => `<button class="ptbtn ${k ? 'r' : 'l'}" ${attr}><small>${esc(v.names[k])}</small><span>“${esc(v.said[k])}”</span>${count}</button>`;
  if ((v.phase === 'pick' || v.phase === 'pull') && !v.debater && v.pick === null) {
    el.innerHTML = `<p class="muted">${v.phase === 'pick' ? `Which line wins? Pick in secret. If your side wins the pull: +${PTS.crowd}` : 'Too late to score, but you can still help. Pick a side!'}</p><div class="ptbtns">${sideBtn(0, 'data-side="0"')}${sideBtn(1, 'data-side="1"')}</div>`;
    el.querySelectorAll('[data-side]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-side]').forEach(x => (x.disabled = true)); send({ type: 'side', side: Number(b.dataset.side) }); }));
    return;
  }
  if (v.phase === 'pick') { el.innerHTML = `${topic}${v.debater ? '<h2>The room is picking sides</h2><p class="say">Look convincing.</p>' : `<h2>You're with ${esc(v.names[v.pick])}</h2><p class="say">Thumbs ready. When the rope moves, tap as fast as you can!</p>`}`; return; }
  if (v.phase === 'pull') {
    if (v.debater) { el.innerHTML = `${topic}<h2>The room is pulling!</h2><p class="say">Watch the rope on the TV.</p>`; return; }
    const k = v.pick ? 'r' : 'l';
    if (pull.key !== v.key) { clearInterval(pull.timer); pull = { key: v.key, l: v.myPull?.l || 0, r: v.myPull?.r || 0, sentL: 0, sentR: 0, timer: 0 }; }
    el.innerHTML = `<p class="muted">Pull for ${esc(v.names[v.pick])}! Tap as fast as you can${v.late ? '' : `. Win it: +${PTS.crowd}`}</p><div class="ptbtns one">${sideBtn(v.pick, 'data-pl', `<b id="ptn">${pull[k]}</b>`)}</div>`;
    const flush = () => { if (pull.l !== pull.sentL || pull.r !== pull.sentR) { pull.sentL = pull.l; pull.sentR = pull.r; send({ type: 'pull', l: pull.l, r: pull.r }); } };
    const b = el.querySelector('[data-pl]');
    b.onpointerdown = e => { e.preventDefault(); pull[k] = Math.min(120, pull[k] + 1); el.querySelector('#ptn').textContent = pull[k]; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); try { navigator.vibrate?.(8); } catch {} };
    clearInterval(pull.timer); pull.timer = setInterval(() => { if (!el.isConnected || !el.querySelector('.ptbtns')) { clearInterval(pull.timer); flush(); return; } flush(); }, 900);
    return;
  }
  clearInterval(pull.timer);
  if (v.phase === 'after') { const L2 = v.lastLine; el.innerHTML = `${topic}<h2>${L2.side < 0 ? 'Dead heat!' : `${esc(v.names[L2.side])} takes it`}</h2>${v.debater ? '' : `<p class="say">${v.paid ? `Your side won the pull: +${v.paid}` : v.pick !== null && L2.side >= 0 && v.pick !== L2.side ? 'The other side pulled harder. Next line coming up.' : 'Next line coming up.'}</p>`}`; return; }
  if (v.phase === 'verdict') el.innerHTML = `${topic}<h2 class="${v.debater && v.winner === v.side ? 'win' : ''}">${v.winner < 0 ? 'A tie!' : v.debater ? (v.winner === v.side ? 'You won the debate!' : 'The rope went the other way') : `Point taken: ${esc(v.names[v.winner])}`}</h2><p class="muted">${v.score.toLocaleString()} points</p>`;
}

// The highlight reel (js/reel.js): the lines that moved the rope furthest, best last, one per debater while there is a choice.
export function reelPicks(s) {
  const all = [...(s.reel || [])].sort((a, b) => b.swing - a.swing), out = [];
  for (const x of all) if (out.length < 3 && !out.some(o => o.by === x.by)) out.push(x);
  return out.reverse();
}
export function reel(s) {
  const k = reelPicks(s);
  return k.map((x, i) => { const t = TOPICS[x.topic]; return quote({ kick: i === k.length - 1 ? 'The line of the game' : 'This one moved the rope', ask: `${t[0]}${/[?!.]$/.test(t[0]) ? '' : ':'} “${t[1 + x.side]}”`, text: x.text, by: [nameOf(s, x.by)], byLine: 'Argued by', crowd: x.got.map(p => nameOf(s, p)), foot: x.got.length === 1 ? 'One player pulled for it' : `${x.got.length} players pulled for it`, end: 'cheer' }); });
}
