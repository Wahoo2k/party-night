// Who Said That?: everyone privately answers a few questions about themselves,
// then the TV shows each answer and everyone guesses who wrote it. 5 Dec (Tom: Two Truths & a Lie merged in as a
// round): everyone also answers one more question with a lie, and the game ends on a Two Truths & a Lie round: a few
// players' two real answers and their lie side by side, and the room finds the lie. 14 Dec (Tom, flag 167): the last
// round asks for its own two truths and a lie, three new questions, since the first answers were already on the TV.
import { seat } from './seat.js';
import { esc } from '../ui.js';
import { spotRowAttrs } from '../reveal.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { isRude } from '../names.js';
import { deal, winnerLine, topNames } from './say.js';
import { freshFirst, remember } from './cards.js';
import { knock } from '../knock.js';
import { quote } from '../reel.js';
import { twInit, twRound, twAct, twClose, twSettle, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, DOWN_ONLY } from '../twists.js';

export const meta = {
  noBots: true,   // this game is about knowing the people in the room, which a bot can't do (Tom, 22 Dec)
  how: ['Everyone answers a few questions about themselves on their phone.', 'The TV shows one answer at a time, without a name. Guess who said it on your phone.', 'Last round: Two Truths and a Lie. Three new questions, the last one answered with a lie. Find each player\'s lie.', 'Score for each right guess, and for keeping the room guessing about yours.'],
  id: 'whosaid',
  name: 'Who Said That?',
  min: 4,   // three was too thin: two names to choose from (Tom, 25 Dec)
  max: 12,
  blurb: 'Answer questions about yourselves, then guess whose answer is whose. Then spot the lie.',
};

// q = question, s = sample answers (bots use them; phones show one as a hint).
export const QUESTIONS = [
  { q: 'What snack could you eat every single day?', s: ['Cheese crackers', 'Popcorn', 'Cheese and crackers', 'Gummy bears'] },
  { q: 'What did you want to be when you grew up, when you were little?', s: ['Astronaut', 'Veterinarian', 'Firefighter', 'A dinosaur'] },
  { q: 'What chore do you hate the most?', s: ['Folding laundry', 'Dishes', 'Cleaning the bathroom', 'Taking out the trash'] },
  { q: 'If you could live anywhere in the world, where?', s: ['Hawaii', 'Paris', 'A cabin in the mountains', 'Japan'] },
  { q: 'What\'s a food you refuse to eat?', s: ['Olives', 'Mushrooms', 'Brussels sprouts', 'Sushi'] },
  { q: 'What would you do with a free Saturday and no plans?', s: ['Sleep in', 'Video games all day', 'Go for a hike', 'Binge a show'] },
  { q: 'What\'s your hidden talent?', s: ['I can juggle', 'Wiggling my ears', 'Perfect parallel parking', 'Whistling loud'] },
  { q: 'What animal would you be?', s: ['A sloth', 'An eagle', 'A house cat', 'A dolphin'] },
  { q: 'What\'s the best gift you ever got?', s: ['My first bike', 'A puppy', 'A trip to a theme park', 'A guitar'] },
  { q: 'What\'s your go-to karaoke song?', s: ['Don\'t Stop Believin\'', 'Sweet Caroline', 'Bohemian Rhapsody', 'I don\'t sing'] },
  { q: 'What\'s the weirdest thing you\'ve ever eaten?', s: ['Frog legs', 'Alligator', 'Pickle ice cream', 'Squid'] },
  { q: 'What would you name a pet goldfish?', s: ['Bubbles', 'Sir Swims-a-lot', 'Steve', 'Fishy McFishface'] },
  { q: 'What superpower would you pick?', s: ['Teleporting', 'Flying', 'Invisibility', 'Reading minds'] },
  { q: 'What\'s your biggest pet peeve?', s: ['Loud chewing', 'People who are late', 'Slow walkers', 'Wet socks'] },
  { q: 'What\'s your favorite holiday tradition?', s: ['Pie for breakfast', 'Matching pajamas', 'The big family game', 'Watching football'] },
  { q: 'What would you buy first if you won the lottery?', s: ['A beach house', 'A sports car', 'A private chef', 'Pay off the house'] },
  { q: 'What\'s a movie you could watch over and over?', s: ['Home Alone', 'The Princess Bride', 'Star Wars', 'Elf'] },
  { q: 'What\'s the most embarrassing thing that happened to you at school?', s: ['Tripped on stage', 'Called the teacher Mom', 'Fell asleep in class', 'Sneezed during a test'] },
  { q: 'What\'s your favorite smell?', s: ['Fresh cut grass', 'Cookies baking', 'Rain', 'New car'] },
  { q: 'What\'s the first thing you do in the morning?', s: ['Check my phone', 'Coffee', 'Hit snooze', 'Feed the dog'] },
  { q: 'If you had to eat one meal forever, what would it be?', s: ['Tacos', 'Pizza', 'Mac and cheese', 'Steak and potatoes'] },
  { q: 'What\'s a skill you wish you had?', s: ['Playing piano', 'Speaking French', 'Cooking', 'Drawing'] },
  { q: 'What\'s your dream vacation?', s: ['Safari in Africa', 'Road trip out West', 'Beach in Mexico', 'Europe by train'] },
  { q: 'What\'s something you\'re secretly scared of?', s: ['Spiders', 'Clowns', 'The dark', 'Deep water'] },
  { q: 'What would your autobiography be called?', s: ['Five More Minutes', 'Snacks and Naps', 'Always Late', 'It Wasn\'t Me'] },
  { q: 'What\'s the best pizza topping?', s: ['Pepperoni', 'Pineapple', 'Just cheese', 'Sausage'] },
  { q: 'What\'s your favorite thing about winter?', s: ['Hot chocolate', 'Snow days', 'Cozy blankets', 'Nothing'] },
  { q: 'What\'s a word or phrase you say way too much?', s: ['Literally', 'Honestly', 'Awesome', 'Anyway'] },
  { q: 'What did you get in trouble for most as a kid?', s: ['Talking back', 'Fighting with my sibling', 'Not cleaning my room', 'Staying up late'] },
  { q: 'Which kind of movie character are you most like?', s: ['The loyal sidekick', 'The grumpy one', 'The know-it-all', 'The comic relief'] },
  { q: 'What\'s your favorite candy?', s: ['Peanut butter cups', 'Sour gummies', 'Plain chocolate', 'Licorice'] },
  { q: 'If you were famous, what would you be famous for?', s: ['Cooking show', 'Pro athlete', 'Movie star', 'Inventing something'] },
  { q: 'What\'s the best sound in the world?', s: ['Rain on the roof', 'A baby laughing', 'Ice cream truck', 'Silence'] },
  { q: 'What\'s one thing you can\'t leave the house without?', s: ['My phone', 'Sunglasses', 'Chapstick', 'Earbuds'] },
  { q: 'What would you do if you were invisible for a day?', s: ['Sneak into a concert', 'Prank my family', 'Raid the bakery', 'Nap at work'] },
  { q: 'What\'s your favorite board or card game?', s: ['Chess', 'Charades', 'Go Fish', 'Checkers'] },
  { q: "What's the worst haircut you ever had?", s: ["A bowl cut", "Bangs I cut myself", "A mullet", "Shaved by accident"] },
  { q: "What would your superhero name be?", s: ["Captain Snooze", "The Snackmaster", "Doctor Late", "Mega Mom"] },
  { q: "What's the last thing you searched for on your phone?", s: ["How to boil an egg", "Weather tomorrow", "Is a hot dog a sandwich", "Pizza near me"] },
  { q: "What food did you hate as a kid but like now?", s: ["Mushrooms", "Brussels sprouts", "Onions", "Fish"] },
  { q: "What's the weirdest thing in your room right now?", s: ["A rock collection", "Three empty mugs", "A giant stuffed shark", "Old concert tickets"] },
  { q: "What's a smell that takes you right back to childhood?", s: ["Fresh-cut grass", "Crayons", "Grandma's kitchen", "Sunscreen"] },
  { q: "If you had a boat, what would you name it?", s: ["Seas the Day", "The Leaky Lady", "Boaty", "Mom's Day Off"] },
  { q: "What's the most useless thing you know how to do?", s: ["Wiggle my ears", "Solve a puzzle cube", "Recite movie lines", "Juggle two things"] },
  { q: "What's your perfect pizza?", s: ["Just cheese", "Pepperoni and mushroom", "Pineapple, no regrets", "Everything on it"] },
  { q: "What job would you be terrible at?", s: ["Surgeon", "Waiter", "Air traffic controller", "Kindergarten teacher"] },
  { q: "What was your first job, or what would you want it to be?", s: ["Babysitting", "Mowing lawns", "Ice cream shop", "Lifeguard"] },
  { q: "What's a small thing that makes your day better?", s: ["A good parking spot", "Coffee", "A dog saying hi", "Clean sheets"] },
  { q: "What's the first thing you'd buy for a brand new house?", s: ["A giant couch", "A trampoline", "A good bed", "A pizza oven"] },
  { q: "What's your most-used emoji?", s: ["The laughing one", "Thumbs up", "The eye roll", "Heart"] },
  { q: "Which animal would you most like as a sidekick?", s: ["A wolf", "A parrot", "An otter", "A very loyal goose"] },
  { q: "What's the best vacation you've ever had?", s: ["The beach", "Camping", "A theme park", "A road trip"] },
  { q: "What's something you're weirdly competitive about?", s: ["Board games", "Parking", "Mini golf", "Loading the dishwasher"] },
  { q: "What's your comfort movie?", s: ["Home Alone", "The Princess Bride", "Shrek", "Anything with a dog"] },
  { q: "What would you bring to a potluck?", s: ["Chips", "Mac and cheese", "Cookies", "Something from the store"] },
  { q: "What's your least favorite household sound?", s: ["The smoke alarm", "Someone chewing", "The vacuum", "An alarm clock"] },
  { q: "What's a food you could never give up?", s: ["Cheese", "Bread", "Chocolate", "Tacos"] },
  { q: "If you could instantly master one instrument, which?", s: ["Piano", "Drums", "Violin", "Banjo"] },
  { q: "What's the longest you've gone without sleep, and why?", s: ["A whole night for a test", "A long flight", "A new baby", "A video game"] },
  { q: "What's your signature dance move?", s: ["The robot", "Finger guns", "The sprinkler", "Standing still"] },
  { q: "What's the best thing about the town you grew up in?", s: ["The pizza place", "The lake", "Nothing much", "Friday night football"] },
  { q: "What would you add to the Olympics?", s: ["Napping", "Extreme hide and seek", "Speed grocery shopping", "Dad jokes"] },
  { q: "Which three words would your best friend use to describe you?", s: ["Loud, loyal, late", "Calm, kind, hungry", "Funny, stubborn, fun", "Always running behind"] },
  { q: "What's a tradition you'd love to start?", s: ["Pancake Sundays", "A yearly camping trip", "Game night", "Backwards dinner"] },
  { q: "What's your most irrational fear?", s: ["Moths", "Deep water", "Clowns", "Stepping on a toy brick"] },
  { q: "What's the best thing you know how to cook?", s: ["Grilled cheese", "Chili", "Pancakes", "Cereal"] },
  { q: "If animals could talk, which would be the rudest?", s: ["Cats", "Geese", "Seagulls", "Llamas"] },
  { q: "What would you put on a billboard for everyone to see?", s: ["Be kind", "Use your turn signal", "Call your mom", "Free tacos here"] },
  { q: "Where's the strangest place you've fallen asleep?", s: ["In class", "At a concert", "On a bus", "At the dinner table"] },
  { q: "What would you want your last meal to be?", s: ["Steak and fries", "Mom's lasagna", "Sushi", "Breakfast for dinner"] },
  { q: "What's a nickname you've had?", s: ["Shorty", "Champ", "Bug", "Speedy"] },
  // 19 Dec, review content batch: 60 family-friendly questions.
  { q: 'What\'s your favorite ice cream flavor?', s: ['Mint chocolate chip', 'Cookie dough', 'Plain vanilla', 'Rocky road'] },
  { q: 'What would you do with a robot helper for a day?', s: ['Make it do my homework', 'Clean my room', 'Cook pancakes', 'Walk the dog'] },
  { q: 'What\'s your favorite thing to do on a rainy day?', s: ['Build a blanket fort', 'Read a book', 'Puzzles', 'Nap'] },
  { q: 'If you could shrink to the size of an ant for a day, what would you do?', s: ['Ride a bee', 'Explore the backyard', 'Hide in a pocket', 'Sneak into a movie'] },
  { q: 'What\'s the best thing to dip french fries in?', s: ['Ketchup', 'Ranch', 'A milkshake', 'Honey mustard'] },
  { q: 'What would you name a pet dragon?', s: ['Sparky', 'Toast', 'Gerald', 'Blaze'] },
  { q: 'What\'s your favorite season and why?', s: ['Fall, for the leaves', 'Summer, no school', 'Winter, snow days', 'Spring, flowers'] },
  { q: 'What would you put in a time capsule?', s: ['A photo of my family', 'My favorite toy', 'A newspaper', 'A letter to myself'] },
  { q: 'If you could swap lives with an animal for a day, which one?', s: ['A cat', 'An eagle', 'A dolphin', 'A sloth'] },
  { q: 'What\'s the funniest word you know?', s: ['Kerfuffle', 'Pickle', 'Bumfuzzle', 'Noodle'] },
  { q: 'What\'s your favorite breakfast?', s: ['Pancakes', 'Waffles', 'Eggs and toast', 'Cold pizza'] },
  { q: 'What would your dream treehouse have in it?', s: ['A slide', 'A snack bar', 'A zip line', 'A telescope'] },
  { q: 'If you could make one new rule for your house, what would it be?', s: ['Dessert first', 'No chores on weekends', 'Pajamas all day', 'Pets on the couch'] },
  { q: 'What\'s the best thing to find in your pocket?', s: ['Money', 'Candy', 'A lost ring', 'A note'] },
  { q: 'Which cartoon-style sidekick would you want: a talking hat, a talking shoe or a talking sandwich?', s: ['The hat', 'The shoe', 'The sandwich', 'All three'] },
  { q: 'What\'s a sound that makes you happy?', s: ['Rain on the roof', 'A cat purring', 'The ice cream truck', 'Laughing'] },
  { q: 'If you opened a restaurant, what would it serve?', s: ['Only breakfast', 'Tacos', 'Fancy grilled cheese', 'Desserts'] },
  { q: 'What would you do first on the moon?', s: ['Jump really high', 'Plant a flag', 'Take a selfie', 'Look for aliens'] },
  { q: 'What\'s your favorite thing to build?', s: ['Block towers', 'Sandcastles', 'Pillow forts', 'Model planes'] },
  { q: 'What\'s the silliest thing you\'ve ever worn?', s: ['A banana costume', 'Socks on my hands', 'A paper crown', 'Two different shoes'] },
  { q: 'If your pet could talk, what would it say first?', s: ['Feed me', 'Where were you?', 'Pet me', 'Get off my bed'] },
  { q: 'What\'s your favorite thing about summer?', s: ['Swimming', 'Late nights', 'Popsicles', 'No school'] },
  { q: 'What would you invent if you could invent anything?', s: ['A homework machine', 'Shoes that fly', 'Never-melting ice cream', 'A teleporter'] },
  { q: 'What\'s the best game to play at recess or on a break?', s: ['Tag', 'Four square', 'Hide and seek', 'Kickball'] },
  { q: 'What would your perfect birthday cake look like?', s: ['A giant cupcake', 'Ten layers', 'Shaped like a dinosaur', 'All frosting'] },
  { q: 'What\'s a food you\'d like to try someday?', s: ['Sushi', 'Escargot', 'Durian', 'Real Italian pizza'] },
  { q: 'If you could have any animal as a pet, what would it be?', s: ['A penguin', 'A red panda', 'A horse', 'A tiny pig'] },
  { q: 'What\'s your favorite way to get around?', s: ['Bike', 'Scooter', 'Car with music on', 'Walking'] },
  { q: 'What would you do if you found a secret door in your house?', s: ['Go right in', 'Tell everyone', 'Lock it again', 'Make it my room'] },
  { q: 'What\'s the best smell in a kitchen?', s: ['Fresh bread', 'Bacon', 'Cookies baking', 'Coffee'] },
  { q: 'What\'s your favorite thing to draw?', s: ['Animals', 'Cars', 'Faces', 'Houses'] },
  { q: 'If you were a color, which one would you be?', s: ['Blue', 'Orange', 'Green', 'Purple'] },
  { q: 'What would you do with a day with no rules?', s: ['Eat candy for dinner', 'Stay up all night', 'Jump on the bed', 'Go to the zoo'] },
  { q: 'What\'s the bravest thing you\'ve ever done?', s: ['Jumped off the high dive', 'Sang in front of people', 'Rode a roller coaster', 'Held a snake'] },
  { q: 'What\'s your favorite fruit?', s: ['Strawberries', 'Mango', 'Watermelon', 'Grapes'] },
  { q: 'If you could talk to one kind of animal, which?', s: ['Dogs', 'Dolphins', 'Birds', 'Cats'] },
  { q: 'What\'s the best thing to do at the beach?', s: ['Build a sandcastle', 'Swim', 'Look for shells', 'Nap in the sun'] },
  { q: 'What would you name a new planet?', s: ['Planet Pizza', 'Zorbon', 'Sparkle', 'Bob'] },
  { q: 'What\'s your favorite holiday food?', s: ['Turkey', 'Pie', 'Cookies', 'Mashed potatoes'] },
  { q: 'What would you take on a trip to space?', s: ['My pillow', 'Snacks', 'A camera', 'My dog'] },
  { q: 'What\'s something that always makes you laugh?', s: ['My dad\'s jokes', 'Funny videos', 'Tickles', 'My little brother'] },
  { q: 'What\'s your favorite thing to do with your family?', s: ['Game night', 'Road trips', 'Movie night', 'Cooking together'] },
  { q: 'If you could be any age for a week, what age?', s: ['Five', 'Sixteen', 'Thirty', 'A hundred'] },
  { q: 'What would your dream bedroom have?', s: ['A slide', 'A trampoline', 'A candy wall', 'A secret room'] },
  { q: 'What would you do if you were the boss for a day?', s: ['Give everyone a day off', 'Pizza party', 'Fire the alarm clock', 'Nap break'] },
  { q: 'What\'s the best topping for pancakes?', s: ['Maple syrup', 'Chocolate chips', 'Blueberries', 'Whipped cream'] },
  { q: 'What\'s your favorite outdoor game?', s: ['Capture the flag', 'Frisbee', 'Tag', 'Hopscotch'] },
  { q: 'If you had a magic wand, what\'s the first thing you\'d do?', s: ['Clean my room', 'Make a pizza appear', 'Fly', 'Turn my sister into a frog'] },
  { q: 'What would you do on a snow day with no power?', s: ['Snowball fight', 'Board games', 'Build a snowman', 'Sleep'] },
  { q: 'What\'s the weirdest food combo you like?', s: ['Fries in a milkshake', 'Pickles and peanut butter', 'Apples and cheese', 'Cereal with juice'] },
  { q: 'What\'s your favorite thing in your fridge right now?', s: ['Leftover pizza', 'Cheese', 'Juice', 'Chocolate pudding'] },
  { q: 'Which would you rather explore: a jungle, the ocean or a cave?', s: ['Jungle', 'Ocean', 'Cave', 'None, I\'m staying home'] },
  { q: 'What\'s the best thing to do when you\'re bored?', s: ['Draw', 'Bug my family', 'Go outside', 'Make a snack'] },
  { q: 'If you could change your name for a day, what would it be?', s: ['Captain Awesome', 'Max', 'Princess Pizza', 'Steve'] },
  { q: 'What\'s your favorite thing to do at a sleepover?', s: ['Stay up late', 'Scary stories', 'Pillow fights', 'Movies'] },
  { q: 'What would you want in your lunchbox every day?', s: ['Chips', 'A cookie', 'A sandwich', 'A note from home'] },
  { q: 'What\'s your favorite animal sound?', s: ['A cat\'s meow', 'A lion\'s roar', 'A duck\'s quack', 'A cow\'s moo'] },
  { q: 'What would you do with a giant box?', s: ['Make a fort', 'Make a robot costume', 'Slide down stairs', 'Hide in it'] },
  { q: 'What\'s the best thing about weekends?', s: ['Sleeping in', 'Pancakes', 'No alarm', 'Family time'] },
];

export const TIMES = { answer: 120000, guess: 25000, reveal: 6000, liewrite: 100000, lie: 30000, liereveal: 10000 };
export const REV = '2026-12-22-down';   // Double down on a guess; was '2026-12-14-lies'
const LIE_MAX = 5;          // players in the Two Truths & a Lie round
const PER_PLAYER = 2;       // questions each player answers
const LIE_QS = 3;           // the last round's questions: two truths, then the lie
const MAX_ITEMS = 12;       // answers shown per game
const SHOWN_MS = 5300;      // the TV's announcement of a Double down: the answer waits for it (kept as a string, so the TV's pause doesn't move it)
const GUESS_PTS = 100, FOOL_PTS = 50;

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function cleanAnswer(text) {
  const t = String(text || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[<>{}\[\]\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!t) return { ok: false, why: 'Answer both questions.' };
  if (isRude(t)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: t };
}

const TOPICS = [/pizza/, /vacation/, /movie/, /smell/, /scared|fear/, /superhero/, /refuse to eat|hate as a kid/, /eat one meal|never give up|last meal/];
// Settings → Kids (review pick #30, 19 Dec): questions a kid can answer about themselves. These are left out: they
// look back on childhood, ask about grown-up life (jobs, houses, sleep, phones) or use words a young kid won't know.
const KID_SKIP = /when you were little|as a kid|childhood|grew up in|first job|brand new house|without sleep|last meal|lottery|pet peeve|autobiography|word or phrase|irrational|searched for on your phone|most-used emoji|potluck|first thing you do in the morning|small thing that makes|billboard|karaoke|embarrassing/i;
export const kidOk = q => !KID_SKIP.test(q.q);
const topic = q => { const i = TOPICS.findIndex(t => t.test(q.toLowerCase())); return i < 0 ? q : 'topic' + i; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const recent = prev?.usedQs || [];
  // Everyone answers the same questions, so answers are comparable and fun to guess.
  // One question per topic: the list has near twins (two pizza questions, two vacation questions), so a game never
  // asks the same thing twice.
  const seenTopic = new Set(), picked = freshFirst(QUESTIONS.map((q, i) => i).filter(i => !opts.kidsOn || kidOk(QUESTIONS[i])), recent, rnd).filter(i => { const t = topic(QUESTIONS[i].q); if (seenTopic.has(t)) return false; seenTopic.add(t); return true; });
  // The last round's three questions are new ones (Tom, 14 Dec): two answered truly, the third with a lie.
  const qs = picked.slice(0, PER_PLAYER), lqs = picked.slice(PER_PLAYER, PER_PLAYER + LIE_QS);
  const scores = {};
  players.forEach(p => (scores[p.pid] = prev?.scores?.[p.pid] || 0));
  const s = {
    game: 'whosaid',
    phase: 'answer',
    round: (prev?.round || 0) + 1,
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    qs, lqs,
    answers: {},        // pid -> [text, text]
    lieAns: {},         // pid -> [truth, truth, lie], for lqs
    liars: [], j: 0, lies: {}, lpicks: {},
    items: [],          // {q, text, pid}
    i: 0,
    guesses: {},        // pid -> author pid, for the current item
    history: [],        // {pid, right:[pids], wrong:[pids]}
    scores,
    gained: {},
    usedQs: remember(recent, [...qs, ...lqs], QUESTIONS.length),
    deadline: Date.now() + TIMES.answer,
  };
  // Double down on a guess (Tom, 22 Dec). Not in the last round, Two Truths & a Lie.
  twInit(s, opts, rnd, Math.min(MAX_ITEMS, players.length * PER_PLAYER), GUESS_PTS, { ...DOWN_ONLY, bar: 'guess who wrote it' });
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const item = s => s.items[s.i];

function startGuessing(s, now, rnd) {
  const all = [];
  for (const [pid, list] of Object.entries(s.answers)) list.slice(0, PER_PLAYER).forEach((text, k) => text && all.push({ q: s.qs[k], text, pid }));
  // Spread authors out: one answer from each person before anyone's second.
  const byP = {};
  shuffle(all, rnd).forEach(a => (byP[a.pid] = byP[a.pid] || []).push(a));
  const order = [];
  for (let k = 0; k < PER_PLAYER; k++) shuffle(Object.keys(byP), rnd).forEach(pid => byP[pid][k] && order.push(byP[pid][k]));
  s.items = order.slice(0, MAX_ITEMS);
  s.i = 0;
  if (!s.items.length) return startLieWrite(s, now);
  openGuess(s, now);
}
function openGuess(s, now) {
  s.phase = 'guess';
  s.guesses = {}; s.guessLeft = {};
  s.gained = {};
  s.deadline = now + TIMES.guess;
  twRound(s, s.i + 1, now);
}

function reveal(s, now) {
  twClose(s);
  const it = item(s);
  const right = [], wrong = [];
  for (const [pid, g] of Object.entries(s.guesses)) (g === it.pid ? right : wrong).push(pid);
  const g = {};
  // Speed bonus (3 Dec): a right guess earns up to half again, more the sooner it came in.
  right.forEach(pid => (g[pid] = (g[pid] || 0) + GUESS_PTS + Math.round((GUESS_PTS * 0.5 * ((s.guessLeft || {})[pid] || 0)) / 10) * 10));
  if (wrong.length) g[it.pid] = (g[it.pid] || 0) + FOOL_PTS * wrong.length;
  Object.entries(g).forEach(([pid, n]) => (s.scores[pid] = (s.scores[pid] || 0) + n));
  const extra = twSettle(s, Object.fromEntries(s.players.map(p => [p.pid, { right: right.includes(p.pid), pts: right.includes(p.pid) ? g[p.pid] : 0 }])));
  Object.entries(extra).forEach(([pid, n]) => n && (g[pid] = (g[pid] || 0) + n));
  s.settled = !s.tw; s.settleAt = now + 3200;   // how the doubles came out waits for the name
  s.gained = g;
  s.history.push({ pid: it.pid, right, wrong });
  audMark(s, 'w' + s.i, s.players.findIndex(p => p.pid === it.pid));
  s.phase = 'reveal';
  s.deadline = now + TIMES.reveal;
}

function next(s, now, rnd = Math.random) {
  if (s.i + 1 >= s.items.length) return startLieWrite(s, now);
  s.i++;
  openGuess(s, now);
}

// Two Truths & a Lie, the last round. First everyone answers three new questions: two truly, the third with a lie.
function startLieWrite(s, now) {
  if (!s.lqs || s.lqs.length < LIE_QS) { s.phase = 'over'; return; }
  s.phase = 'liewrite'; s.gained = {}; s.deadline = now + TIMES.liewrite;
}
// Then up to five players, each with their two truths and their lie, shuffled.
function startLies(s, now, rnd) {
  const ok = s.players.filter(p => (s.lieAns[p.pid] || []).length === LIE_QS && s.lieAns[p.pid].every(Boolean)).map(p => p.pid);
  s.liars = shuffle(ok, rnd).slice(0, LIE_MAX);
  if (!s.liars.length) { s.phase = 'over'; return; }
  s.liars.forEach(pid => { s.lies[pid] = shuffle([0, 1, 2], rnd); });   // order of [answer 1, answer 2, lie] on screen
  s.j = 0; return toLie(s, now);
}
const liar = s => s.liars[s.j];
const lieAt = s => s.lies[liar(s)].indexOf(LIE_QS - 1);
const stmts = s => s.lies[liar(s)].map(k => ({ q: QUESTIONS[s.lqs[k]].q, text: s.lieAns[liar(s)][k] }));
function toLie(s, now) { s.lpicks = {}; s.gained = {}; s.phase = 'lie'; s.deadline = now + TIMES.lie; }
function lieReveal(s, now) {
  const at = lieAt(s), g = {}; let fooled = 0;
  for (const [pid, i] of Object.entries(s.lpicks)) { if (i === at) g[pid] = GUESS_PTS; else fooled++; }
  if (fooled) g[liar(s)] = FOOL_PTS * fooled;
  Object.entries(g).forEach(([pid, n]) => (s.scores[pid] = (s.scores[pid] || 0) + n));
  (s.reel ||= []).push({ pid: liar(s), q: s.lqs[LIE_QS - 1], text: s.lieAns[liar(s)][LIE_QS - 1], got: Object.keys(s.lpicks).filter(p => s.lpicks[p] !== at), of: Object.keys(s.lpicks).length });   // for the highlight reel
  s.gained = g; s.phase = 'liereveal'; s.deadline = now + TIMES.liereveal;
}
function nextLie(s, now) { if (s.j + 1 >= s.liars.length) { s.phase = 'over'; return; } s.j++; toLie(s, now); }

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a) return s;
  if (a.type === 'twist') {   // whoever wrote it has nothing to guess
    if (s.phase === 'guess') { const n = s.tw?.plays.length || 0; twAct(s, pid, a, pid === item(s).pid, now); if (s.tw && s.tw.plays.length > n) s.shownAt = String(Math.max(now, +s.shownAt || 0) + SHOWN_MS); }
    return s;
  }
  if (s.phase === 'answer' && a.type === 'answers' && Array.isArray(a.list)) {
    const list = s.qs.map((_, k) => cleanAnswer(a.list[k]));
    if (list.some(r => !r.ok)) return s;
    s.answers[pid] = list.map(r => r.text);
    if (s.players.every(p => s.answers[p.pid])) startGuessing(s, now, rnd);
  } else if (s.phase === 'liewrite' && a.type === 'lies' && Array.isArray(a.list)) {
    const list = s.lqs.map((_, k) => cleanAnswer(a.list[k]));
    if (list.some(r => !r.ok)) return s;
    s.lieAns[pid] = list.map(r => r.text);
    if (s.players.every(p => s.lieAns[p.pid])) startLies(s, now, rnd);
  } else if (s.phase === 'guess' && a.type === 'guess' && pid !== item(s).pid && P(s, a.who)) {
    s.guesses[pid] = a.who; (s.guessLeft ||= {})[pid] = Math.min(1, Math.max(0, (s.deadline || now) - now) / TIMES.guess);   // for the speed bonus
    if (s.players.every(p => p.pid === item(s).pid || s.guesses[p.pid])) { if (now >= (+s.shownAt || 0)) reveal(s, now); else s.deadline = Math.min(s.deadline, +s.shownAt); }
  } else if (s.phase === 'lie' && a.type === 'lie' && pid !== liar(s) && [0, 1, 2].includes(Number(a.i))) {
    s.lpicks[pid] = Number(a.i);
    if (s.players.every(p => p.pid === liar(s) || s.lpicks[p.pid] !== undefined)) lieReveal(s, now);
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'answer') startGuessing(s, now, rnd);
  else if (s.phase === 'guess') reveal(s, now);
  else if (s.phase === 'reveal') next(s, now, rnd);
  else if (s.phase === 'liewrite') startLies(s, now, rnd);
  else if (s.phase === 'lie') lieReveal(s, now);
  else if (s.phase === 'liereveal') nextLie(s, now);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'reveal' && s.settled === false && now >= s.settleAt) { s.settled = true; return s; }
  if (now < s.deadline) return s;
  if (s.phase === 'answer') startGuessing(s, now, rnd);
  else if (s.phase === 'guess') reveal(s, now);
  else if (s.phase === 'reveal') next(s, now, rnd);
  else if (s.phase === 'liewrite') startLies(s, now, rnd);
  else if (s.phase === 'lie') lieReveal(s, now);
  else if (s.phase === 'liereveal') nextLie(s, now);
  return s;
}

export function narration(s) {
  switch (s.phase) {
    case 'answer': case 'liewrite': return 'Answer the questions on your phone. Be honest, or be sneaky. Nobody will know it\'s you... yet.';   // one recorded line for both
    case 'guess': return s.i === 0 ? `${QUESTIONS[item(s).q].q} Someone answered: ${item(s).text}. Who said that?` : `Someone said: ${item(s).text}. ${deal('whosaid:who', ['Who was it?', 'Who said that?', 'Who is it?', 'Whose answer is this?', 'Any guesses?', 'Who would say that?'])}`;
    case 'reveal': { const h = s.history[s.history.length - 1] || { right: [], wrong: [] }; return `${!h.right.length && h.wrong.length ? 'Nobody saw that coming.' : !h.wrong.length && h.right.length > 1 ? 'Too easy.' : ''} It was…`.trim(); }   // a sting without the name, just before the name lands on the TV (C128; recorded with the next run)
    case 'lie': return ['Which one is the lie?', 'Two of these are true. Which one is the lie?', 'Spot the lie!', 'One of these never happened. Which one?'][s.j % 4];
    case 'liereveal': return 'Here it comes.';
    case 'over': return 'That\'s the game! Turns out you don\'t know each other as well as you thought.';
  }
  return '';
}

export function cue(s) {
  switch (s.phase) {
    case 'answer': return { sound: 'join', wait: 700, title: 'Who Said That?', sub: 'Answer about yourself' };
    case 'guess': return s.i === 0 ? { sound: 'vote', wait: 600, title: 'Who Said That?', sub: 'Guess on your phone' } : { sound: 'vote', wait: 300 };
    case 'reveal': return { sound: 'drumroll', after: 'stamp', wait: 1800, react: 'laugh' };
    case 'liewrite': return { sound: 'join', wait: 900, title: 'Two Truths and a Lie', sub: 'Last round · new questions' };
    case 'lie': return { sound: 'vote', wait: s.j === 0 ? 700 : 500, title: nameOf(s, liar(s)), sub: s.j === 0 ? 'First up · find the lie' : 'Find the lie' };
    case 'liereveal': return { sound: 'drumroll', after: 'stamp', wait: 1500, react: 'laugh' };
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'Who knows who best?', tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

export function botAct(v, rnd = Math.random) {
  const any = a => a[Math.floor(rnd() * a.length)];
  if ((v.phase === 'answer' || v.phase === 'liewrite') && !v.done) return { type: v.phase === 'answer' ? 'answers' : 'lies', list: v.questions.map(q => any(QUESTIONS.find(x => x.q === q)?.s || ['Not sure'])) };
  const t = v.phase === 'guess' && !v.mine && !v.guessed ? twBot(v.tw, rnd) : null; if (t) return t;
  if (v.phase === 'guess' && !v.mine && !v.guessed && v.options?.length) return { type: 'guess', who: any(v.options).pid };
  if (v.phase === 'lie' && !v.mine && v.picked === null) return { type: 'lie', i: Math.floor(rnd() * 3) };
  return null;
}

// ---------- views ----------
const board = s => s.players.map(p => ({ name: p.name, score: s.scores[p.pid] || 0, gained: s.gained[p.pid] || 0 })).sort((a, b) => b.score - a.score);

function awards(s) {
  const tally = {};
  s.players.forEach(p => (tally[p.pid] = { right: 0, seen: 0 }));
  s.history.forEach(h => { if (!tally[h.pid]) return; tally[h.pid].right += h.right.length; tally[h.pid].seen += h.right.length + h.wrong.length; });
  const rated = Object.entries(tally).filter(([, t]) => t.seen).map(([pid, t]) => ({ name: nameOf(s, pid), rate: t.right / t.seen }));
  if (rated.length < 2) return [];
  rated.sort((a, b) => b.rate - a.rate);
  return [
    { title: 'Open book', name: rated[0].name, note: 'easiest to guess' },
    { title: 'Mystery person', name: rated[rated.length - 1].name, note: 'hardest to guess' },
  ];
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, left: Math.max(0, Math.ceil(((s.deadline || 0) - now) / 1000)), scores: board(s), total: s.items.length, i: s.i };
  if (s.phase === 'answer') { v.questions = s.qs.map(k => QUESTIONS[k].q); v.writers = s.players.map(p => ({ name: p.name, done: !!s.answers[p.pid] })); }
  if (s.phase === 'liewrite') { v.questions = s.lqs.map(k => QUESTIONS[k].q); v.writers = s.players.map(p => ({ name: p.name, done: !!s.lieAns[p.pid] })); }
  if (s.phase === 'guess' || s.phase === 'reveal') {
    const it = item(s);
    v.q = QUESTIONS[it.q].q;
    v.text = it.text;
    const voters = s.players.filter(p => p.pid !== it.pid);
    v.done = voters.filter(p => s.guesses[p.pid]).length;
    v.need = voters.length;
    if (s.tw) { v.tw = twTv(s, now); v.settled = s.phase === 'guess' || !!s.settled; }
  }
  if (s.phase === 'reveal') {
    const it = item(s);
    v.author = nameOf(s, it.pid);
    v.guesses = Object.entries(s.guesses).map(([pid, g]) => ({ name: nameOf(s, pid), guess: nameOf(s, g), right: g === it.pid }));
    v.fooled = FOOL_PTS * Object.values(s.guesses).filter(g => g !== it.pid).length;
  }
  if (s.phase === 'lie' || s.phase === 'liereveal') {
    v.liar = nameOf(s, liar(s)); v.j = s.j; v.of = s.liars.length; v.stmts = stmts(s);
    v.done = Object.keys(s.lpicks).length; v.need = s.players.length - 1;
    if (s.phase === 'liereveal') { v.lieAt = lieAt(s); v.pickers = [0, 1, 2].map(i => Object.entries(s.lpicks).filter(([, x]) => x === i).map(([pid]) => nameOf(s, pid))); v.fooled = s.gained[liar(s)] || 0; }
  }
  if (s.phase === 'over') v.awards = awards(s);
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, score: s.scores[pid] || 0, total: s.items.length, i: s.i };
  if (s.phase === 'answer') {
    v.questions = s.qs.map(k => QUESTIONS[k].q);
    v.hints = s.qs.map(k => QUESTIONS[k].s[0]);
    v.done = !!s.answers[pid];
  }
  if (s.phase === 'liewrite') {
    v.questions = s.lqs.map(k => QUESTIONS[k].q);
    v.hints = s.lqs.map(k => QUESTIONS[k].s[0]);
    v.done = !!s.lieAns[pid];
  }
  if (s.phase === 'guess' || s.phase === 'reveal') {
    const it = item(s);
    v.q = QUESTIONS[it.q].q;
    v.text = it.text;
    v.mine = it.pid === pid;
    v.options = s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name }));
    v.guessed = s.guesses[pid] || null;
    if (s.tw && s.phase === 'guess' && !v.mine) v.tw = twPhone(s, pid, Date.now(), false);
    if (s.tw && s.phase === 'reveal') v.twMine = twPhone(s, pid)?.mine || [];
  }
  if (s.phase === 'reveal') {
    const it = item(s);
    v.author = nameOf(s, it.pid);
    v.right = s.guesses[pid] === it.pid;
    v.gained = s.gained[pid] || 0;
  }
  if (s.phase === 'lie' || s.phase === 'liereveal') {
    v.liar = nameOf(s, liar(s)); v.mine = liar(s) === pid; v.stmts = stmts(s); v.picked = s.lpicks[pid] ?? null;
    if (s.phase === 'liereveal') { v.lieAt = lieAt(s); v.right = s.lpicks[pid] === v.lieAt; v.gained = s.gained[pid] || 0; }
  }
  if (s.phase === 'over') {
    const ranked = board(s);
    v.rank = ranked.findIndex(r => r.name === nameOf(s, pid)) + 1;
    v.of = ranked.length; v.tied = v.rank === 1 && topNames(ranked).length > 1; v.winLine = winnerLine(ranked);
  }
  return v;
}

// ---------- renderers ----------
const mmss = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
const pts = n => n.toLocaleString();

// The lie goes through the shredder (22 Dec, css/knock.css): the paper slides down behind it and comes out in strips; its
// place keeps the words, struck out. One beat after the stamp.
const shredHtml = st => { const page = `<small>${esc(st.q)}</small><b>“${esc(st.text)}”</b>`; return `<div class="wsshred" aria-hidden="true" data-beat="3" data-beat-class="go" data-beat-snd="guess-sharpener@450"><div class="wsin"><div class="wspage">${page}</div></div><div class="wsbox"><div class="wsout"><i></i></div></div></div>`; };
export function renderTV(v, el) {
  if (v.phase === 'lie') knock('shredder');
  document.body.classList.toggle('day', ['reveal', 'over'].includes(v.phase));
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${pts(p.score)}${p.gained && v.phase === 'reveal' ? `<small> ${p.gained < 0 ? '−' : '+'}${pts(Math.abs(p.gained))}</small>` : ''}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'answer') h = `<h2>Answer on your phone</h2><p class="say">Everyone answers the same ${v.questions.length} questions about themselves. Then we guess who said what.</p><ol class="qlist">${v.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ol><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p><div class="roster">${v.writers.map(w => `<div class="chip ${w.done ? '' : 'waiting'}">${esc(w.name)}${w.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Stop answering</button>`;
  if (v.phase === 'liewrite') h = `<p class="cat">Last round</p><h2>Two Truths and a Lie</h2><p class="say">Three new questions. Answer the first two truly and the last one with a lie. Then the room finds each player's lie.</p><ol class="qlist">${v.questions.map((q, k) => `<li>${esc(q)}${k === v.questions.length - 1 ? ' <b class="wslietag">LIE</b>' : ''}</li>`).join('')}</ol><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p><div class="roster">${v.writers.map(w => `<div class="chip ${w.done ? '' : 'waiting'}">${esc(w.name)}${w.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Stop answering</button>`;
  if (v.phase === 'guess' || v.phase === 'reveal') {
    h = `<p class="cat">Answer ${v.i + 1} of ${v.total}</p><p class="muted qline">${esc(v.q)}</p><div class="quote">“${esc(v.text)}”</div><div class="roster suspects">${v.scores.map(p => `<div class="chip" ${v.phase === 'reveal' && p.name === v.author ? `data-beat="2" data-beat-class="it" ${spotRowAttrs(p.name, `It was ${p.name}!`, { stamp: v.fooled ? `Fooled ${v.fooled / FOOL_PTS}` : 'Spotted!', good: true }, 'guessed it')}` : ''}>${esc(p.name)}${v.phase === 'reveal' ? `<span class="fa-voters" data-beat="1">${(v.guesses || []).filter(g => g.guess === p.name).map((g, j) => `<i class="sfmini fa-slam" style="--j:${j}" data-face="${esc(g.name)}" title="${esc(g.name)}"></i>`).join('')}</span>` : ''}</div>`).join('')}</div>`;
    if (v.phase === 'guess') h += `<p class="say">Who said that? Guess on your phone.</p>${twTvHtml(v.tw, false)}<p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p><div class="meter"><span style="width:${v.need ? (100 * v.done) / v.need : 0}%"></span></div><button class="btn ghost" data-host="next">Reveal now</button>`;
    else h += `<div class="author" data-beat="2" ${v.fooled ? `data-gain="+${pts(v.fooled)}" data-gain-key="ws${v.i}"` : ''}>It was <b>${esc(v.author)}</b>!${v.fooled ? ` <small>fooled ${v.fooled / FOOL_PTS}</small>` : ''}</div><div class="tally" data-beat="1">${v.guesses.map(g => `<div class="${g.right ? 'win' : ''}">${esc(g.name)} → ${esc(g.guess)} ${g.right ? '✓' : ''}</div>`).join('') || '<div>No guesses</div>'}</div>${v.settled ? twTvHtml(v.tw, true) : ''}<button class="btn" data-host="next">Next answer</button>`;
  }
  if (v.phase === 'lie' || v.phase === 'liereveal') {
    const rev = v.phase === 'liereveal';
    h = `<p class="cat">Two Truths and a Lie · ${v.j + 1} of ${v.of}</p><div class="wslier"><i class="wsface" data-face="${esc(v.liar)}"></i><h2>${esc(v.liar)}</h2></div><div class="wsstmts">${v.stmts.map((st, i) => `<div class="wsst" ${rev ? `data-beat="2" data-beat-class="${i === v.lieAt ? 'lie' : 'truth'}"` : ''} style="animation-delay:${i * 0.12}s"><small>${esc(st.q)}</small><b>“${esc(st.text)}”</b>${rev ? `<span class="wsstamp" data-beat="2" ${i === v.lieAt && v.fooled ? `data-gain="+${pts(v.fooled)}" data-gain-key="wl${v.j}"` : ''}>${i === v.lieAt ? 'LIE' : 'TRUE'}</span><span class="fa-voters" data-beat="1">${v.pickers[i].map((n, k) => `<i class="sfmini fa-slam" style="--j:${k}" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('')}</span>${i === v.lieAt ? shredHtml(st) : ''}` : ''}</div>`).join('')}</div>`;
    h += rev ? `<button class="btn" data-host="next">${v.j + 1 < v.of ? 'Next player' : 'Finish'}</button>` : `<p class="say">Two are true. Which one is the lie? Pick on your phone.</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p><div class="meter"><span style="width:${v.need ? (100 * v.done) / v.need : 0}%"></span></div><button class="btn ghost" data-host="next">Reveal now</button>`;
  }
  // The shared end screen draws the podium (review 8 Dec: the game's own sat hidden underneath and crowned one of a tie).
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, p => p.score, n => `${n} knows everyone best!`))}</h2>${v.awards.length ? `<div class="awards">${v.awards.map(a => `<div><small>${esc(a.title)}</small><b>${esc(a.name)}</b><span>${esc(a.note)}</span></div>`).join('')}</div>` : ''}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ${v.phase === 'liereveal' ? 'wsrev" data-scorewait="5600' : ''}">${h}</div>${scores}</div>`;
}

export function renderPhone(v, el, send) {
  let h = '';
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>';
  else if (v.phase === 'answer' && !v.done) h = `<h2>About you</h2><p class="muted">Answer honestly, or be sneaky. Nobody sees who wrote what until the end.</p><form id="af">${v.questions.map((q, k) => `<label for="a${k}">${esc(q)}</label><input id="a${k}" maxlength="40" autocomplete="off" placeholder="e.g. ${esc(v.hints[k])}" required>`).join('')}<p class="lose" id="err"></p><button class="btn" type="submit">Send answers</button></form>`;
  else if (v.phase === 'liewrite' && !v.done) h = `<h2>Two truths and a lie</h2><p class="muted">Answer the first two truly. Lie on the last one.</p><form id="af" data-t="lies">${v.questions.map((q, k) => k < v.questions.length - 1 ? `<label for="a${k}">${esc(q)}</label><input id="a${k}" maxlength="40" autocomplete="off" placeholder="The truth" required>` : `<label for="a${k}" class="wslie">Now a <b>lie</b>: ${esc(q)}</label><input id="a${k}" maxlength="40" autocomplete="off" placeholder="Make it believable" required>`).join('')}<p class="lose" id="err"></p><button class="btn" type="submit">Send answers</button></form>`;
  else if (v.phase === 'answer' || v.phase === 'liewrite') h = '<h2>Answers in!</h2><p class="say">Waiting for everyone else…</p>';
  else if (v.phase === 'guess' && v.mine) h = `<p class="muted">${esc(v.q)}</p><div class="quote small">“${esc(v.text)}”</div><h2>That's yours!</h2><p class="say">Keep a straight face. You score when people guess wrong.</p>`;
  else if (v.phase === 'guess') h = `<p class="muted">${esc(v.q)}</p><div class="quote small">“${esc(v.text)}”</div><h2>Who said that?</h2>${twPhoneHtml(v.tw)}<div class="opts">${v.options.map(o => `<button class="opt ${v.guessed === o.pid ? 'on' : ''}" data-who="${esc(o.pid)}">${esc(o.name)}</button>`).join('')}</div>`;
  else if (v.phase === 'reveal') h = `<div class="quote small">“${esc(v.text)}”</div><h2>${v.mine ? 'Your answer!' : v.right ? '<span class="win">You got it!</span>' : 'Nope!'}</h2><p class="say">It was ${esc(v.author)}. ${v.gained ? `${v.gained < 0 ? '−' : '+'}${pts(Math.abs(v.gained))}` : ''}</p>${(v.twMine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}<p class="muted">${pts(v.score)} total</p>`;
  else if (v.phase === 'lie' && v.mine) h = `<h2>You're up!</h2><p class="say">Two truths and your lie are on the TV. Keep a straight face. You score for everyone you fool.</p>`;
  else if (v.phase === 'lie') h = `<p class="muted">${esc(v.liar)}</p><h2>Which one is the lie?</h2><div class="opts">${v.stmts.map((st, i) => `<button class="opt ${v.picked === i ? 'on' : ''}" data-lie="${i}"><small class="muted">${esc(st.q)}</small><br>${esc(st.text)}</button>`).join('')}</div>`;
  else if (v.phase === 'liereveal') h = `<h2>${v.mine ? 'Your lie!' : v.right ? '<span class="win">You spotted it!</span>' : 'Fooled!'}</h2><p class="say">The lie: “${esc(v.stmts[v.lieAt].text)}” ${v.gained ? `+${pts(v.gained)}` : ''}</p><p class="muted">${pts(v.score)} total</p>`;
  else if (v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : esc(v.winLine || '')}</h2><p class="say">${pts(v.score)} points</p>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-who]').forEach(b => (b.onclick = () => send({ type: 'guess', who: b.dataset.who })));
  el.querySelectorAll('[data-lie]').forEach(b => (b.onclick = () => send({ type: 'lie', i: Number(b.dataset.lie) })));
  if (v.tw) twBind(el, send, () => renderPhone(v, el, send));
  const af = el.querySelector('#af');
  if (af) {
    af.querySelector('input').focus();
    af.onsubmit = e => {
      e.preventDefault();
      const list = [...af.querySelectorAll('input')].map(i => i.value);
      const bad = list.map(cleanAnswer).find(r => !r.ok);
      if (bad) { af.querySelector('#err').textContent = bad.why; return; }
      af.querySelector('button').disabled = true;
      send({ type: af.dataset.t || 'answers', list });
    };
  }
}

// "Open book" and "Mystery person" go to the shared ceremony (js/tv.js endAwards); the game's own end screen is under it.
export function endAwards(s) { return awards(s).map(a => [a.title, a.name, a.note]); }

// The bar at the top of the phone (DESIGN rule 7).
export function phoneHelp(v) {
  if (v.phase === 'answer') return v.done ? { wait: true } : { now: 'Answer about yourself.' };
  if (v.phase === 'liewrite') return v.done ? { wait: true } : { now: 'Two truths, then a lie.' };
  if (v.phase === 'guess') return v.mine ? { wait: true, now: 'Keep a straight face.' } : v.guessed ? { wait: true } : { now: 'Tap who you think wrote it.' };
  if (v.phase === 'lie') return v.mine ? { wait: true, now: 'Keep a straight face.' } : v.picked !== null ? { wait: true } : { now: 'Tap the one you think is the lie.' };
  return v.phase === 'reveal' || v.phase === 'liereveal' ? { wait: true } : null;
}

// Answers one at a time on the TV (js/callouts.js): each player's pick for who wrote it, then right or wrong.
export function callouts(v) {
  if (v.phase !== 'reveal' || !v.guesses) return null;
  // One card per name guessed, with everyone who guessed it on the card (review 8 Dec: twelve players turned eleven
  // cards over the answer, two pages, while the answer itself was hidden). The wrong names first, the right one last.
  const by = new Map();
  v.guesses.forEach(g => { if (!by.has(g.guess)) by.set(g.guess, { who: [], right: g.right }); by.get(g.guess).who.push(g.name); });
  // At most six cards, one page: past four wrong names the least-picked go on one "Someone else" card.
  let rows = [...by].sort((a, b) => a[1].right - b[1].right || a[1].who.length - b[1].who.length);
  const wrong = rows.filter(r => !r[1].right);
  if (wrong.length > 5) { const few = wrong.slice(0, wrong.length - 4); rows = [['Someone else', { who: few.flatMap(r => r[1].who), right: false }], ...rows.filter(r => !few.includes(r))]; }
  return rows.map(([guess, x]) => ({ who: x.who, text: guess, ok: x.right, res: x.right ? '✓ Got it!' : '✕ Nope' }));
}

// The audience (5 Dec): people beyond the player limit guess who said it too, with their own count.
export function audienceView(s, pid) { return (s.phase === 'guess' || s.phase === 'reveal') && item(s) ? audQuiz(s, 'w' + s.i, pid, `Who said “${item(s).text}”?`, s.players.map(p => p.name), s.phase === 'guess') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'guess' && a?.type === 'aud' && s.players[Number(a.pick)]) audPick(s, 'w' + s.i, pid, a.pick); }
export function audienceTv(s) { return s.phase === 'reveal' ? audQuizLine(s, 'w' + s.i) : s.phase === 'guess' ? `Audience: guess on your phones${audCount(s, 'w' + s.i) ? ` (${audCount(s, 'w' + s.i)} in)` : ''}` : ''; }

// The highlight reel (js/reel.js): the two answers that surprised the room most (history follows items, one each), then the best lie.
export function reelPicks(s) {
  const odd = s.history.map((h, i) => ({ kind: 'said', ...h, it: s.items[i] })).filter(h => h.it && h.wrong.length >= 2 && h.wrong.length > h.right.length).sort((a, b) => a.right.length - b.right.length || b.wrong.length - a.wrong.length);
  const lie = [...(s.reel || [])].filter(l => l.got.length).sort((a, b) => b.got.length / b.of - a.got.length / a.of || b.got.length - a.got.length)[0];
  const two = odd.filter((h, i) => i === 0 || h.pid !== odd[0].pid).slice(0, 2);
  return [...two.reverse(), ...(lie ? [{ kind: 'lie', ...lie }] : [])];
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(m => (m.kind === 'lie'
    ? quote({ kick: 'The best lie of the game', ask: QUESTIONS[m.q].q, text: m.text, by: [N(m.pid)], byLine: 'Made up by', crowd: m.got.map(N), mood: 'sad', foot: m.got.length === m.of && m.of > 1 ? 'Everybody believed it' : `Fooled ${m.got.length} of ${m.of}`, end: 'gasp' })
    : quote({ kick: m.right.length ? 'Hardly anybody saw this coming' : 'Nobody saw this coming', ask: QUESTIONS[m.it.q].q, text: m.it.text, by: [N(m.pid)], byLine: 'It was', crowd: m.wrong.map(N), mood: 'wow', foot: m.right.length ? `Only ${m.right.map(N).join(' and ')} knew` : 'Nobody guessed it', end: 'crowd-ooh' })));
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'guess';
export function addPlayer(s, p) { seat(s, p); }
