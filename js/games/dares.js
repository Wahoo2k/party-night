// Pull It Off: a game that runs in the background of your party. Since 5 Dec (Tom) it is an all-night side game: the TV
// starts it from the launcher and it keeps running behind whatever else is played (js/tv.js, "side game"); phones
// reach their missions from a 🕵️ button. Each phone holds three secret missions
// ("Get someone to say 'pineapple'"). Pull one off, tap Done, and the TV announces it. Everyone else has a
// few seconds to cry foul. Most points when the clock runs out wins.
import { esc } from '../ui.js';
import { quote } from '../reel.js';

import { freshOrder } from './cards.js';
import { nth } from './say.js';
export const meta = {
  noBots: true,   // this game is about talking it over, which a bot can't do (Tom, 22 Dec)
  id: 'dares',
  name: 'Pull It Off',
  min: 3,
  max: 20,
  blurb: 'Secret missions on your phone, all night long, behind every other game. Pull them off without getting caught!',
  side: true,   // runs behind other games instead of on its own
};

export const MISSIONS = [
  [1, 'Get someone to say the word "pineapple"'], [1, 'Get someone to give you a high five'], [1, 'Get someone to tell you their favorite movie'], [1, 'Get two people to say "cheers" at the same time'],
  [1, 'Get someone to tell you what they had for breakfast'], [1, 'Get someone to say your name three times'], [1, 'Get someone to show you a photo on their phone'], [1, 'Get someone to say "absolutely"'],
  [1, 'Get someone to fist-bump you'], [1, 'Get someone to name a vegetable'], [2, 'Get someone to sing at least one line of a song'], [2, 'Get someone to do a little dance'],
  [2, 'Get someone to tell you a joke'], [2, 'Get someone to say "I agree with you"'], [2, 'Get someone to stand on one foot'], [2, 'Get someone to compliment your shoes'],
  [2, 'Get someone to say a word that rhymes with "orange"'], [2, 'Get someone to do an animal impression'], [2, 'Get someone to spell their name out loud'], [2, 'Get someone to hum a tune'],
  [2, 'Use the word "magnificent" three times in one conversation'], [2, 'Get someone to tell you their birthday month'], [3, 'Get two people to switch seats'], [3, 'Get someone to do their best robot voice'],
  [3, 'Get the whole room to clap at the same time'], [3, 'Get someone to share a childhood nickname'], [3, 'Start a conversation about pirates and keep it going for a minute'], [3, 'Get someone to say "you\'re a genius"'],
  [3, 'Get someone to try a tongue twister'], [3, 'Get someone to do a slow-motion replay of something they just did'],
  [1, 'Get someone to say the word "banana"'], [1, 'Get someone to tell you their favorite food'], [1, 'Get someone to say "no way"'], [1, 'Get someone to show you their best dance move'], [1, 'Get someone to name three colors'], [1, 'Get someone to tell you what time it is'], [1, 'Get someone to say "that is hilarious"'], [1, 'Get someone to wave at you from across the room'], [1, 'Get someone to tell you their favorite song'], [1, 'Get someone to say "thank you" twice in a row'], [2, 'Get someone to do an impression of a famous person'], [2, 'Get someone to whistle'], [2, 'Get someone to tell you about their first pet'], [2, 'Get someone to count backward from ten'], [2, 'Get someone to say "I was wrong"'], [2, 'Get someone to make up a word and define it'], [2, 'Get someone to recommend a TV show'], [2, 'Get someone to take a selfie with you'], [2, 'Use the word "spectacular" three times in one conversation'], [2, 'Get someone to guess your favorite color'], [3, 'Get three people to say the same word at once'], [3, 'Get someone to do their best pirate voice'], [3, 'Get someone to tell an embarrassing story'], [3, 'Start a conversation about dinosaurs and keep it going for a minute'], [3, 'Get someone to say "you should be on TV"'], [3, 'Get two people to high five each other'], [3, 'Get someone to sing the alphabet'], [3, 'Get someone to bow to you'], [3, 'Get the room to start laughing with you'], [3, 'Get someone to speak in slow motion'],
  // 5 Dec, content depth run
  [1, 'Get someone to say the word "wonderful"'], [1, 'Get someone to say the word "exactly"'],
  [1, 'Get someone to say the word "awesome"'], [1, 'Get someone to say "good point"'],
  [1, 'Get someone to say "tell me more"'], [1, 'Get someone to say "I love that"'],
  [1, 'Get someone to say "are you serious"'], [1, 'Get someone to say "of course"'],
  [1, 'Get someone to name a fruit'], [1, 'Get someone to name a country'],
  [1, 'Get someone to name an animal that swims'], [1, 'Get someone to name a song'],
  [1, 'Get someone to name a color that isn\'t in the rainbow'], [1, 'Get someone to tell you their favorite ice cream flavor'],
  [1, 'Get someone to tell you their favorite season'], [1, 'Get someone to tell you their favorite holiday'],
  [1, 'Get someone to tell you what they would name a boat'], [1, 'Get someone to tell you their middle name'],
  [1, 'Get someone to tell you the last thing they ate'], [1, 'Get someone to tell you what they wanted to be as a kid'],
  [1, 'Get someone to give you a thumbs up'], [1, 'Get someone to shake your hand'],
  [1, 'Get someone to point at the ceiling'], [1, 'Get someone to look at their own shoes'],
  [1, 'Get someone to clap twice'], [1, 'Get someone to check their phone because you asked a question'],
  [1, 'Get someone to hand you something'], [1, 'Get someone to laugh at one of your jokes'],
  [1, 'Get someone to ask you a question about yourself'], [1, 'Get someone to say your name without being asked'],
  [1, 'Get someone to tell you which superpower they would pick'], [1, 'Get someone to tell you their favorite pizza topping'],
  [1, 'Get someone to agree that it is cold in here'], [1, 'Get someone to agree that it is warm in here'],
  [1, 'Get someone to say a number bigger than a hundred'], [1, 'Get someone to tell you what day of the week it is'],
  [1, 'Get someone to say "me too"'], [1, 'Get someone to tell you their favorite sport'],
  [1, 'Get someone to touch their own nose'], [1, 'Get someone to cross their arms'],
  [2, 'Get someone to do a drum roll on the table'], [2, 'Get someone to tell you about their best vacation'],
  [2, 'Get someone to show you how they would walk on the moon'], [2, 'Get someone to do a British accent'],
  [2, 'Get someone to do a cowboy voice'], [2, 'Get someone to name five animals in ten seconds'],
  [2, 'Get someone to say the alphabet backward from G'], [2, 'Get someone to tell you a fun fact'],
  [2, 'Get someone to describe their dream house'], [2, 'Get someone to teach you a word in another language'],
  [2, 'Get someone to give you a nickname'], [2, 'Get someone to guess your age'],
  [2, 'Get someone to guess your middle name'], [2, 'Get someone to rate your outfit out of ten'],
  [2, 'Get someone to explain the rules of a sport'], [2, 'Get someone to act out their morning routine'],
  [2, 'Get someone to tell you their most-used emoji'], [2, 'Get someone to pretend to be a waiter'],
  [2, 'Get someone to make a sound effect'], [2, 'Get someone to do a magic trick, or try to'],
  [2, 'Get someone to draw something in the air'], [2, 'Get someone to tell you their favorite dessert'],
  [2, 'Get someone to tell you what their pet would say if it could talk'], [2, 'Get someone to rename a household object'],
  [2, 'Get someone to play rock paper scissors with you'], [2, 'Get someone to do a superhero pose'],
  [2, 'Get someone to tell you a food they can\'t stand'], [2, 'Get someone to say "that makes total sense"'],
  [2, 'Get someone to say "wait, what?"'], [2, 'Get someone to say "I can\'t believe it"'],
  [2, 'Get someone to finish your sentence'], [2, 'Get someone to give you a compliment'],
  [2, 'Get someone to ask what you are up to'], [2, 'Get someone to tell you their favorite word'],
  [2, 'Get someone to tell you their go-to karaoke song'], [2, 'Get someone to pretend to take your order'],
  [2, 'Get someone to mime opening a jar'], [2, 'Get someone to tell you the plot of a movie in one sentence'],
  [2, 'Get someone to describe the weather like a TV forecaster'], [2, 'Use the word "tremendous" three times in one conversation'],
  [2, 'Use the word "suspicious" three times in one conversation'], [2, 'Use the word "delightful" three times in one conversation'],
  [2, 'Work the word "llama" into a normal conversation'], [2, 'Work the word "submarine" into a normal conversation'],
  [2, 'Work the word "spaghetti" into a normal conversation'], [2, 'Get someone to yawn'],
  [2, 'Get someone to stretch'], [2, 'Get someone to stand up and sit back down'],
  [2, 'Get someone to look out the window'], [2, 'Get someone to tell you about the last thing that made them laugh'],
  [3, 'Get two people to say "jinx"'], [3, 'Get two people to shake hands'],
  [3, 'Get two people to disagree about pizza toppings'], [3, 'Get three people to name their favorite snack'],
  [3, 'Get someone to tell a story with a surprise ending'], [3, 'Get someone to give a ten-second speech'],
  [3, 'Get someone to do an opera voice'], [3, 'Get someone to announce something like a sports commentator'],
  [3, 'Get someone to sing "Happy Birthday" to nobody in particular'], [3, 'Get someone to do their best villain laugh'],
  [3, 'Get someone to teach you a dance move'], [3, 'Get someone to act like a statue for five seconds'],
  [3, 'Get someone to tell everyone a fun fact'], [3, 'Get someone to say "you\'re right, I\'m wrong"'],
  [3, 'Get someone to say "I owe you one"'], [3, 'Get someone to say "best night ever"'],
  [3, 'Get the whole room to look at the same thing'], [3, 'Get the room to say "ooooh" together'],
  [3, 'Get two people to do the same pose at once'], [3, 'Get someone to swap seats with you'],
  [3, 'Start a conversation about space and keep it going for a minute'], [3, 'Start a conversation about sandwiches and keep it going for a minute'],
  [3, 'Start a conversation about robots and keep it going for a minute'], [3, 'Start a debate about whether a hot dog is a sandwich'],
  [3, 'Start a debate about cats versus dogs'], [3, 'Get someone to talk like a pirate and someone else to answer like one'],
  [3, 'Get someone to make up a song about the snacks'], [3, 'Get someone to do an impression of someone in the room'],
  [3, 'Get someone to tell you their most embarrassing ringtone or alarm'], [3, 'Get someone to act out a movie scene'],
  [3, 'Get someone to invent a handshake with you'], [3, 'Get someone to give the weather report for this room'],
  [3, 'Get someone to pretend the floor is lava'], [3, 'Get someone to speak in rhyme for one sentence'],
  [3, 'Get someone to describe you in three words'], [3, 'Get someone to say what animal you would be'],
  [3, 'Get someone to tell you a secret talent, then show it'], [3, 'Get someone to do ten seconds of slow-motion running'],
  [3, 'Get someone to narrate what another person is doing'], [3, 'Get someone to say "this is the best snack I have ever had"'],
  [3, 'Get someone to pretend to be a tour guide of this room'], [3, 'Get someone to whisper something to another person'],
  [3, 'Get two people to do a high five that misses'], [3, 'Get someone to tell a joke that makes someone groan'],
  [3, 'Get someone to hold a pose like a museum statue'], [3, 'Get someone to salute you'],
  [3, 'Get someone to say goodbye and then not leave'], [3, 'Get someone to ask "what are you up to?" twice'],
  [3, 'Get someone to cheer for no reason'], [3, 'Get someone to count to five in another language'],
  // 5 Dec late, second depth pass
  [1, 'Get someone to say the word "fantastic"'], [1, 'Get someone to say the word "honestly"'],
  [1, 'Get someone to say "wait for it"'], [1, 'Get someone to say "good question"'],
  [1, 'Get someone to say "not a chance"'], [1, 'Get someone to say "that reminds me"'],
  [1, 'Get someone to say "lucky you"'], [1, 'Get someone to say "fair enough"'],
  [1, 'Get someone to name a planet'], [1, 'Get someone to name a breakfast food'],
  [1, 'Get someone to name a superhero'], [1, 'Get someone to name a city they want to visit'],
  [1, 'Get someone to name something in the fridge'], [1, 'Get someone to tell you their shoe size'],
  [1, 'Get someone to tell you their favorite cereal'], [1, 'Get someone to tell you the last show they watched'],
  [1, 'Get someone to tell you their favorite smell'], [1, 'Get someone to tell you their favorite day of the week'],
  [1, 'Get someone to tell you a word they always misspell'], [1, 'Get someone to tell you what they would do with a free day'],
  [1, 'Get someone to point at a door'], [1, 'Get someone to point at their own elbow'],
  [1, 'Get someone to show you the time on their phone'], [1, 'Get someone to look behind them'],
  [1, 'Get someone to rub their hands together'], [1, 'Get someone to wave at you from across the room'],
  [1, 'Get someone to nod three times'], [1, 'Get someone to pass you a napkin or a cup'],
  [1, 'Get someone to tell you how they take their coffee or tea'], [1, 'Get someone to tell you which animal they would be'],
  [1, 'Get someone to say "you first"'], [1, 'Get someone to say "I\'m starving"'],
  [1, 'Get someone to repeat something you just said'], [1, 'Get someone to ask you what you said'],
  [2, 'Get someone to describe their perfect sandwich'], [2, 'Get someone to do a robot dance move'],
  [2, 'Get someone to name four things that are yellow'], [2, 'Get someone to tell you their favorite teacher\'s name'],
  [2, 'Get someone to do a movie-trailer voice'], [2, 'Get someone to say the months backward from December to September'],
  [2, 'Get someone to tell you the best thing they ate this week'], [2, 'Get someone to guess what you had for lunch'],
  [2, 'Get someone to make a fish face'], [2, 'Get someone to pretend to answer a phone'],
  [2, 'Get someone to tell you the best gift they ever got'], [2, 'Get someone to draw a circle in the air with their foot'],
  [2, 'Get someone to tell you a word in a language they don\'t speak'], [2, 'Get someone to say what they would name a pet dragon'],
  [2, 'Get someone to do a slow clap'], [2, 'Get someone to tell you their favorite board game'],
  [2, 'Get someone to explain how to make toast, step by step'], [2, 'Get someone to tell you what superpower you should have'],
  [2, 'Get someone to rate this party out of ten'], [2, 'Get someone to give a nickname to someone else'],
  [2, 'Get someone to act surprised'], [2, 'Get someone to tell you which chore they hate most'],
  [2, 'Get someone to make a drum sound with their mouth'], [2, 'Get someone to shrug'],
  [2, 'Get someone to pretend to be asleep'], [2, 'Get someone to tell you a rule they would make if they were in charge'],
  [2, 'Get someone to pat their head and rub their tummy'], [2, 'Get someone to say "that\'s my favorite"'],
  [2, 'Get someone to say "I have no idea"'], [2, 'Get someone to say "let me think"'],
  [2, 'Use the word "marvelous" three times in one conversation'], [2, 'Use the word "peculiar" three times in one conversation'],
  [2, 'Work the word "penguin" into a normal conversation'], [3, 'Get two people to say "same" at the same time'],
  [3, 'Get two people to fist-bump each other'], [3, 'Get three people to tell you their favorite color'],
  [3, 'Get someone to give a toast to the snacks'], [3, 'Get someone to tell a story that starts "Once upon a time"'],
  [3, 'Get someone to do a news-reader voice for ten seconds'], [3, 'Get someone to sing a line from a holiday song'],
  [3, 'Get someone to do a slow-motion high five with you'], [3, 'Get someone to show you how they whistle'],
  [3, 'Get someone to act out brushing a giant\'s teeth'], [3, 'Get someone to explain the plot of a movie badly'],
  [3, 'Get someone to make up a name for a band'], [3, 'Get someone to tell everyone the time in a dramatic voice'],
  [3, 'Get someone to say "I was just about to say that"'], [3, 'Get someone to say "you win"'],
  [3, 'Get the whole room to say "aww"'], [3, 'Get the whole room to point at one person'],
  [3, 'Get two people to stand up at the same time'], [3, 'Start a conversation about breakfast and keep it going for a minute'],
  [3, 'Start a conversation about the weather and keep it going for a minute'], [3, 'Start a debate about the right way to eat corn on the cob'],
  [3, 'Start a debate about whether cereal is soup'], [3, 'Get someone to interview you like a reporter'],
  [3, 'Get someone to introduce you to the room'], [3, 'Get someone to do a magic word and a wave of the hand'],
  [3, 'Get someone to describe someone else\'s outfit like a fashion show'], [3, 'Get someone to act like a robot waiter'],
  [3, 'Get someone to make up a secret password with you'], [3, 'Get someone to pretend they are on a tightrope'],
  [3, 'Get someone to give directions to the kitchen like a pilot'], [3, 'Get someone to say "mission accomplished"'],
  [3, 'Get someone to count down from five and say "blast off"'], [3, 'Get someone to do an echo of what you say'],
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  [1, 'Get someone to say the word "brilliant"'], [1, 'Get someone to say the word "probably"'], [1, 'Get someone to say the word "weird"'],
  [1, 'Get someone to say the word "Tuesday"'], [1, 'Get someone to say "never mind"'], [1, 'Get someone to say "I knew it"'],
  [1, 'Get someone to say "hold on a second"'], [1, 'Get someone to say "you\'re kidding"'], [1, 'Get someone to name a kind of cheese'],
  [1, 'Get someone to name a dinosaur'], [1, 'Get someone to name a musical instrument'], [1, 'Get someone to name something with wheels'],
  [1, 'Get someone to name a kind of tree'], [1, 'Get someone to name something you\'d find at the beach'],
  [1, 'Get someone to tell you their favorite number'], [1, 'Get someone to tell you what they\'d eat every day if they could'],
  [1, 'Get someone to tell you the best thing about today'], [1, 'Get someone to tell you if they are a morning person'],
  [1, 'Get someone to tell you their dream vacation'], [1, 'Get someone to tell you their favorite kind of sandwich'],
  [1, 'Get someone to tell you how many pillows they sleep with'], [1, 'Get someone to tell you what is in their pocket'],
  [1, 'Get someone to tell you their favorite animal'], [1, 'Get someone to scratch their head'], [1, 'Get someone to touch their ear'],
  [1, 'Get someone to look at the ceiling'], [1, 'Get someone to cover their mouth'], [1, 'Get someone to hold up exactly two fingers'],
  [1, 'Get someone to roll up their sleeves'], [1, 'Get someone to take a big, loud sip'], [2, 'Get someone to tell you about a dream they had'],
  [2, 'Get someone to tell you the weirdest food they have tried'], [2, 'Get someone to tell you about their first job'],
  [2, 'Get someone to tell you about the worst haircut they ever had'], [2, 'Get someone to tell you what they\'d do with a million dollars'],
  [2, 'Get someone to tell you about a teacher they still remember'], [2, 'Get someone to show you their lock screen'],
  [2, 'Get someone to show you how they\'d sneak past a guard'], [2, 'Get someone to show you their best surprised face'],
  [2, 'Get someone to name three kinds of pasta'], [2, 'Get someone to name four things you\'d pack for the moon'],
  [2, 'Get someone to name three words that rhyme with "cat"'], [2, 'Get someone to give you advice about your hair'],
  [2, 'Get someone to give you directions to the bathroom'], [2, 'Get someone to explain what a cloud is'],
  [2, 'Get someone to explain how to ride a bike'], [2, 'Get someone to pretend to drive a bus'],
  [2, 'Get someone to pretend to conduct an orchestra'], [2, 'Get someone to pretend it is raining indoors'], [2, 'Get someone to do an owl'],
  [2, 'Get someone to do an elephant'], [2, 'Get someone to snap their fingers to a beat'], [2, 'Get someone to walk across the room for no reason'],
  [2, 'Get someone to straighten something that was already straight'], [2, 'Get someone to correct your grammar'],
  [2, 'Get someone to say "it wasn\'t me"'], [2, 'Get someone to say "that\'s not how it works"'], [2, 'Get someone to say "back in my day"'],
  [2, 'Use the word "outrageous" three times in one conversation'], [2, 'Use the word "technically" three times in one conversation'],
  [2, 'Work the word "trombone" into a normal conversation'], [2, 'Work the word "volcano" into a normal conversation'],
  [2, 'Work the word "badger" into a normal conversation'], [2, 'Work the word "pudding" into a normal conversation'],
  [3, 'Get two people to argue about which month is best'], [3, 'Get two people to compare the size of their hands'],
  [3, 'Get two people to do the wave'], [3, 'Get three people to laugh at the same time'], [3, 'Get three people to look at the same shoe'],
  [3, 'Get four people to say hello to you by name'], [3, 'Get someone to toast to something ridiculous'], [3, 'Get someone to tell a ghost story'],
  [3, 'Get someone to sing a commercial jingle'], [3, 'Get someone to act out their favorite animal eating dinner'],
  [3, 'Get someone to do a dramatic exit from the room'], [3, 'Get someone to walk like a model on a runway'], [3, 'Get someone to pretend to be you'],
  [3, 'Get someone to pretend a banana or a remote is a phone'], [3, 'Get someone to sell you something in the room'],
  [3, 'Get someone to give an award to another person'], [3, 'Get someone to invent a holiday'],
  [3, 'Get someone to make up a rule for the rest of the night'], [3, 'Get someone to thank you for something you didn\'t do'],
  [3, 'Get someone to promise you a slice of cake'], [3, 'Get someone to say "I trust you completely"'],
  [3, 'Get someone to read something out loud in a serious voice'], [3, 'Get someone to balance something on their head'],
  [3, 'Get someone to clap along to a song that isn\'t playing'], [3, 'Get someone to guess what you\'re thinking three times'],
  [3, 'Start a conversation about spoons and keep it going for a minute'], [3, 'Start a conversation about elevators and keep it going for a minute'],
  [3, 'Start a conversation about squirrels and keep it going for a minute'], [3, 'Start a debate about how many pillows is too many'],
  [3, 'Start a debate about whether socks belong in bed'], [3, 'Get the whole room to go quiet'], [3, 'Get the whole room to say the same word'],
  [3, 'Get the whole room to look up'],
];
export const TIMES = { game: 15 * 60000, check: 12000 };
const HAND = 3, SWAPS = 2;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null) {
  const fo = freshOrder(MISSIONS.length, prev, Math.min(MISSIONS.length, players.length * 5), rnd);
  const s = { seenIdx: fo.seenIdx, game: 'dares', players: players.map(p => ({ pid: p.pid, name: p.name })), deck: fo.order, hands: {}, swaps: {}, scores: {}, claims: [], feed: [], phase: 'play', round: 0, deadline: Date.now() + TIMES.game, nextId: 1, eventId: 0 };
  s.players.forEach(p => { s.hands[p.pid] = []; s.swaps[p.pid] = SWAPS; s.scores[p.pid] = 0; for (let i = 0; i < HAND; i++) draw(s, p.pid, rnd); });
  return s;
}

function draw(s, pid, rnd = Math.random) {
  const held = new Set(Object.values(s.hands).flat());
  if (!s.deck.length) s.deck = shuffle([...MISSIONS.keys()].filter(i => !held.has(i)), rnd);
  // Big groups: missions can repeat across players, just never twice in one hand.
  if (!s.deck.some(i => !s.hands[pid].includes(i))) s.deck = shuffle([...MISSIONS.keys()].filter(i => !s.hands[pid].includes(i)), rnd);
  for (let i = s.deck.length - 1; i >= 0; i--) {
    if (!s.hands[pid].includes(s.deck[i])) { s.hands[pid].push(s.deck.splice(i, 1)[0]); return; }
  }
}
// Someone who joins the party later gets a hand too.
export function addPlayer(s, p, rnd = Math.random) { if (s.hands[p.pid]) return; s.players.push({ pid: p.pid, name: p.name }); s.hands[p.pid] = []; s.swaps[p.pid] = SWAPS; s.scores[p.pid] = 0; for (let i = 0; i < HAND; i++) draw(s, p.pid, rnd); }
export const ranking0 = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const isP = (s, pid) => s.players.some(p => p.pid === pid);

function settle(s, now) {
  for (const c of s.claims.filter(c => !c.done && now >= c.until)) {
    c.done = true;
    const others = s.players.length - 1;
    c.ok = c.foul.length * 2 < others || others === 0;   // it counts unless at least half the others cry foul
    if (c.ok) s.scores[c.pid] += MISSIONS[c.m][0];
    s.feed.unshift({ name: nameOf(s, c.pid), text: MISSIONS[c.m][1], pts: MISSIONS[c.m][0], ok: c.ok });
    s.feed = s.feed.slice(0, 6);
    (s.reel ||= []).push({ pid: c.pid, m: c.m, ok: c.ok, foul: c.foul.slice() });   // for the highlight reel
    s.eventId++; s.lastOk = c.ok;
  }
  s.claims = s.claims.filter(c => !c.done);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !isP(s, pid) || s.phase !== 'play') return s;
  if ((a.type === 'done' || a.type === 'swap') && s.hands[pid].includes(a.m)) {
    if (a.type === 'swap' && s.swaps[pid] <= 0) return s;
    s.hands[pid] = s.hands[pid].filter(x => x !== a.m);
    if (a.type === 'swap') { s.swaps[pid]--; s.deck.unshift(a.m); }
    else { s.claims.push({ id: s.nextId++, pid, m: a.m, until: now + TIMES.check, foul: [] }); s.eventId++; s.lastOk = null; }
    draw(s, pid, rnd);
  } else if (a.type === 'foul') {
    const c = s.claims.find(x => x.id === a.id);
    if (c && c.pid !== pid && !c.foul.includes(pid)) c.foul.push(pid);
  }
  return s;
}

export function hostAct(s, a, now = Date.now()) {
  if (a === 'next' && s.phase === 'play') { s.claims.forEach(c => (c.until = now)); settle(s, now); s.phase = 'over'; s.round++; s.deadline = 0; }
  return s;
}
// A nudge every 10 minutes (review pick #10, 19 Dec: people forget it runs behind the other games). The phones show
// "3 missions waiting" when nudge goes up.
export const NUDGE_MS = 10 * 60000;
export function tick(s, now = Date.now()) {
  if (s.phase !== 'play') return s;
  settle(s, now);
  const n = Math.max(0, Math.floor((now - (s.deadline - TIMES.game)) / NUDGE_MS)); if (n !== (s.nudge || 0)) s.nudge = n;
  if (now >= s.deadline) hostAct(s, 'next', now);
  return s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function narration(s) {
  if (s.phase === 'play' && !s.feed.length && !s.claims.length) return 'Pull It Off has begun! Check your phone for three secret missions. Pull them off without getting caught. Keep partying!';
  if (s.phase === 'over') return `Time's up! ${ranking(s)[0].name} completed the most missions!`;
  return '';
}
export function cue(s) {
  if (s.phase === 'play') return { sound: 'join', wait: 700, title: 'Pull It Off', sub: '15 minutes. Go!' };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: "Time's up!", sub: `${ranking(s)[0].name} wins`, tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) {
  if (!s.eventId) return null;
  if (s.lastOk === null) { const c = s.claims[s.claims.length - 1]; return c ? { id: s.eventId, sound: 'drumroll', say: `${nth(['Mission claimed! Did anybody catch it?', 'Mission claimed!', 'Did anybody catch it?', 'A mission is claimed. Any witnesses?', 'Somebody says they pulled one off.', 'Mission claimed! Speak now if you saw it.'], s.eventId)} ${nameOf(s, c.pid)} says it is done.` } : null; }
  return { id: s.eventId, sound: s.lastOk ? 'win' : 'lose', say: s.lastOk ? 'Mission accepted!' : 'Foul! That one doesn\'t count.' };
}

export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'play') return null;
  const c = v.claims.find(x => !x.mine && !x.fouled);
  if (c && rnd() < 0.15) return { type: 'foul', id: c.id };
  if (rnd() < 0.04 && v.missions.length) return { type: 'done', m: v.missions[0].m };
  if (rnd() < 0.01 && v.swaps) return { type: 'swap', m: v.missions[1].m };
  return null;
}

// Behind other games all night (js/tv.js, admin-linked TVs only) a bot is asked every second, so it takes its time: a
// claim every few minutes, and a foul on about one claim in five.
export function sideBot(v, rnd = Math.random) {
  if (v.phase !== 'play') return null;
  const c = v.claims.find(x => !x.mine && !x.fouled);
  if (c && rnd() < 0.02) return { type: 'foul', id: c.id };
  return rnd() < 0.006 && v.missions.length ? { type: 'done', m: v.missions[0].m } : null;
}

export function tvView(s, now = Date.now()) {
  return {
    phase: s.phase, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s), feed: s.feed,
    claims: s.claims.map(c => ({ name: nameOf(s, c.pid), text: MISSIONS[c.m][1], until: c.until, fouls: c.foul.length })),
  };
}
export function phoneView(s, pid) {
  if (!isP(s, pid)) return { phase: 'spectate' };
  return {
    phase: s.phase, score: s.scores[pid], swaps: s.swaps[pid], nudge: s.nudge || 0, place: s.phase === 'over' ? ranking(s).findIndex(x => x.pid === pid) + 1 : 0,
    missions: s.hands[pid].map(m => ({ m, pts: MISSIONS[m][0], text: MISSIONS[m][1] })),
    claims: s.claims.map(c => ({ id: c.id, name: nameOf(s, c.pid), text: MISSIONS[c.m][1], mine: c.pid === pid, fouled: c.foul.includes(pid) })),
  };
}

export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase === 'over');
  const scores = `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'play') h = `<h2>🕵️ Pull It Off</h2><p class="clock ${v.left <= 60 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p>${v.claims.map(c => `<div class="dclaim"><b>${esc(c.name)}</b> says they did it: <i>${esc(c.text)}</i><small>Did they? Tap 👎 on your phone if not. ${c.fouls ? `${c.fouls} 👎 · ` : ''}<span data-until="${c.until}">${Math.max(0, Math.ceil((c.until - Date.now()) / 1000))}</span>s</small></div>`).join('')}<div class="dfeed">${v.feed.map(f => `<div class="${f.ok ? 'ok' : 'no'}">${f.ok ? '✅' : '❌'} <b>${esc(f.name)}</b>: ${esc(f.text)} ${f.ok ? `<b class="win">+${f.pts}</b>` : '<span class="lose">foul!</span>'}</div>`).join('') || '<p class="say">Keep partying! Missions pop up here when someone pulls one off.</p>'}</div><button class="btn ghost" data-host="next">End the game</button><div class="how"><h3>How to play</h3><ol><li>Your phone has three secret missions, like "Get someone to say pineapple".</li><li>Pull one off sneakily during the party, then tap Done.</li><li>Everyone else gets a few seconds to tap 👎 if it didn't really happen.</li><li>You get a new mission each time. Most points at the end wins.</li></ol></div>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(v.scores[0].name)} is the top secret agent!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'Top secret agent!' : `You came #${v.place}`}</h2><p class="muted">${v.score} point${v.score === 1 ? "" : "s"}</p>`; return; }
  const others = v.claims.filter(c => !c.mine);
  el.innerHTML = `<p class="muted">${v.score} point${v.score === 1 ? "" : "s"} · ${v.swaps} swap${v.swaps === 1 ? '' : 's'} left · keep this screen hidden!</p>
    ${others.length ? '<div class="dclaims">' : ''}${others.map(c => `<div class="dclaim"><span><b>${esc(c.name)}</b>: ${esc(c.text)}</span>${c.fouled ? '<p class="muted">You called foul.</p>' : `<button class="btn ghost" data-foul="${c.id}">👎 That didn't happen</button>`}</div>`).join('')}${others.length ? '</div>' : ''}
    <h2>Your secret missions</h2>${v.missions.map(m => `<div class="dmission"><span class="dpts">${'★'.repeat(m.pts)}</span><p>${esc(m.text)}</p><div class="row"><button class="btn" data-done="${m.m}">Done!</button>${v.swaps ? `<button class="btn ghost" data-swap="${m.m}">Swap</button>` : ''}</div></div>`).join('')}`;
  el.querySelectorAll('[data-done]').forEach(b => (b.onclick = () => { b.disabled = true; try { navigator.vibrate?.(40); } catch {} send({ type: 'done', m: Number(b.dataset.done) }); }));
  el.querySelectorAll('[data-swap]').forEach(b => (b.onclick = () => { b.disabled = true; send({ type: 'swap', m: Number(b.dataset.swap) }); }));
  el.querySelectorAll('[data-foul]').forEach(b => (b.onclick = () => send({ type: 'foul', id: Number(b.dataset.foul) })));
}

// The highlight reel (js/reel.js): the hardest missions that worked, one per player while there is a choice, and one the room would not allow.
export function reelPicks(s) {
  const all = s.reel || [], out = []; for (const x of all.filter(x => x.ok).sort((a, b) => MISSIONS[b.m][0] - MISSIONS[a.m][0])) if (out.length < 2 && !out.some(o => o.pid === x.pid)) out.push(x);
  const no = all.filter(x => !x.ok && x.foul.length).sort((a, b) => b.foul.length - a.foul.length)[0];
  return [no, ...out.reverse()].filter(Boolean);
}
export function reel(s) {
  const k = reelPicks(s);
  return k.map((x, i) => x.ok ? quote({ kick: i === k.length - 1 ? 'The mission of the night' : 'They never noticed', text: MISSIONS[x.m][1], by: [nameOf(s, x.pid)], byLine: 'Pulled off by', foot: `${MISSIONS[x.m][0]} point${MISSIONS[x.m][0] === 1 ? '' : 's'}`, end: 'cheer' })
    : quote({ kick: 'The room cried foul', text: MISSIONS[x.m][1], by: [nameOf(s, x.pid)], byLine: 'Claimed by', crowd: x.foul.map(p => nameOf(s, p)), mood: 'neutral', foot: 'It did not count' }));
}
