// House Divided: finish a what-if question so the room splits the way the TV asks. Each round the TV deals a target
// split ("about three quarters say YES"); the closer the room's vote lands on it, the more the writer scores (C047).
// "You can fly, but ____. Do you take the power?" While the room votes, the writer predicts the yes count (C132).
import { askSpelling } from '../tidy.js';
import { voterFaces } from '../reveal.js';
import { esc } from '../ui.js';
import { winnerLine, winnerSay, nth } from './say.js';
import { isRude } from '../names.js';

import { freshOrder } from './cards.js';
import { audPick, audMine, audMark, audQuiz, audQuizLine, audCount, audFav, audTally } from './aud.js';
export const meta = {
  id: 'split',
  name: 'House Divided',
  min: 3,
  max: 16,
  blurb: 'The TV deals a target split. Finish the what-if so the room votes the way it asks.',
};

export const PROMPTS = [
  'You can fly, but ____. Do you take the power?', 'You win a free vacation, but ____. Do you go?', 'You can eat any food without gaining weight, but ____. Deal?',
  'You get a pet dragon, but ____. Do you keep it?', 'You can read minds, but ____. Do you want it?', 'You get $10,000 right now, but ____. Do you take it?',
  'You can talk to animals, but ____. Do you accept?', 'You never have to sleep again, but ____. Do you sign up?', 'You can be invisible whenever you want, but ____. Yes or no?',
  'You get the best seats at any game, forever, but ____. Do you take them?', 'You can live in a castle for free, but ____. Do you move in?', 'You get to meet your hero, but ____. Do you go?',
  'You can time travel once, but ____. Do you do it?', 'You get unlimited pizza for life, but ____. Deal?', 'You become famous overnight, but ____. Do you want it?',
  'You can teleport anywhere, but ____. Do you use it?', 'You get a robot that does all your chores, but ____. Do you buy it?', 'You can speak every language, but ____. Yes or no?',
  'You can retire tomorrow with plenty of money, but ____. Do you do it?', 'You get to be a kid again for a week, but ____. Do you go back?', 'You can breathe underwater, but ____. Do you take it?',
  'You get a lifetime supply of your favorite candy, but ____. Deal?', 'You can control the weather, but ____. Do you want the job?', 'You get to live on the Moon for a year, but ____. Do you go?',
  'You get a personal chef, but ____. Do you hire them?', 'You can pause time whenever you like, but ____. Do you take it?', 'You never get stuck in traffic again, but ____. Deal?', 'You get a free house, but ____. Do you move in?', 'You can eat dessert for every meal, but ____. Deal?', 'You win front-row concert tickets for life, but ____. Do you take them?', 'You never have to do chores again, but ____. Do you accept?', 'You get a robot that does your work, but ____. Do you keep it?', 'You can teleport anywhere, but ____. Do you want it?', 'You always find a parking spot, but ____. Deal?', 'You get to be on your favorite TV show, but ____. Do you go?', 'You can breathe underwater, but ____. Yes or no?', 'You get an extra hour every day, but ____. Do you take it?', 'You never lose your keys or phone again, but ____. Deal?', 'You get free flights forever, but ____. Do you sign up?', 'You can remember everything you read, but ____. Do you want it?', 'You get to be the boss tomorrow, but ____. Do you accept?', 'You win a year off work, paid, but ____. Do you take it?', 'You get a puppy that never grows up, but ____. Do you keep it?', 'You can always tell when someone is lying, but ____. Do you want it?', 'You get the perfect singing voice, but ____. Deal?', 'You never feel cold again, but ____. Yes or no?', 'You get a treehouse mansion, but ____. Do you move in?',
  // 5 Dec, content depth run
  'You can fly, but only ____. Do you take the power?', 'You get a private jet, but ____. Do you keep it?', 'You can eat anything and it is always delicious, but ____. Deal?',
  'You get a butler for life, but ____. Do you hire him?', 'You win a mansion, but ____. Do you move in?', 'You get a talking dog, but ____. Do you keep it?',
  'You are the best in the world at one sport, but ____. Do you want it?', 'You never have to wait in line again, but ____. Deal?', 'You get a second home at the beach, but ____. Do you take it?',
  'You can see one day into the future, but ____. Do you look?', 'You get a week off every month, but ____. Deal?', 'You can run as fast as a car, but ____. Do you want it?',
  'You get free groceries for life, but ____. Deal?', 'You become the world\'s best cook, but ____. Do you take it?', 'You can stop aging at any age you pick, but ____. Do you do it?',
  'You get a theme park all to yourself for a day, but ____. Do you go?', 'You can instantly learn any instrument, but ____. Yes or no?', 'You get a car that drives itself, but ____. Do you keep it?',
  'You get a swimming pool in the backyard, but ____. Do you say yes?', 'You can redo one day of your life, but ____. Do you do it?', 'You get a dinosaur as a pet, but ____. Do you keep it?',
  'You always win at rock paper scissors, but ____. Deal?', 'You get every streaming service free forever, but ____. Deal?', 'You can grow or shrink to any size, but ____. Do you want it?',
  'You get to name a new country, but ____. Do you accept?', 'You never need to charge your phone again, but ____. Deal?', 'You get a rocket trip to space, but ____. Do you go?',
  'You are given a restaurant of your own, but ____. Do you run it?', 'You can make anyone laugh on command, but ____. Do you want it?', 'You get a closet that restocks with new clothes every week, but ____. Deal?',
  'You never get a cold again, but ____. Yes or no?', 'You get your own island, but ____. Do you move there?', 'You can talk to your younger self for one hour, but ____. Do you do it?',
  'You find a genie with one wish, but ____. Do you make the wish?', 'You get a horse, but ____. Do you keep it?', 'You win a lifetime of free haircuts, but ____. Deal?',
  'You get to host your own TV show, but ____. Do you do it?', 'You can always find the thing you lost, but ____. Do you want it?', 'You get a bed that is always the perfect temperature, but ____. Deal?',
  'You can skip every Monday, but ____. Do you skip them?', 'You get a magic fridge that is always full, but ____. Do you keep it?', 'You become ten years younger, but ____. Do you take it?',
  'You get an elephant-sized allowance of ice cream, but ____. Deal?', 'You can understand babies, but ____. Do you want it?', 'You win a cruise around the world, but ____. Do you go?',
  'You get paid double, but ____. Do you take the job?', 'You get a new kitchen, but ____. Do you say yes?', 'You can jump as high as a house, but ____. Do you want it?',
  'You get a personal driver, but ____. Do you hire them?', 'You are never late again, but ____. Deal?', 'You get a trampoline room, but ____. Do you build it?',
  'You can change your hair just by thinking, but ____. Yes or no?', 'You get a lifetime pass to every museum and zoo, but ____. Do you take it?', 'You wake up fluent in one new language, but ____. Deal?',
  'You get to design your dream house, but ____. Do you build it?', 'You can make it snow whenever you want, but ____. Do you want it?', 'You get a monkey as a helper, but ____. Do you keep it?',
  'You always get the window seat, but ____. Deal?', 'You win a year of free restaurant meals, but ____. Do you accept?', 'You can turn any food into your favorite food, but ____. Deal?',
  'You get a hot tub, but ____. Do you keep it?', 'You become a famous singer, but ____. Do you want it?', 'You can nap anywhere and wake up fresh, but ____. Yes or no?',
  'You get a giant treehouse, but ____. Do you live in it?', 'You never have to cook again, but ____. Deal?', 'You get a camper van and a year to travel, but ____. Do you go?',
  'You get a statue of yourself in the town square, but ____. Do you allow it?', 'You can walk through walls, but ____. Do you take it?', 'You get a front-row parking space everywhere, but ____. Deal?',
  'You get a pet penguin, but ____. Do you keep it?', 'You get to live in any year you choose, but ____. Do you go?', 'You can always pick the fastest checkout line, but ____. Deal?',
  'You get to swap lives with a celebrity for a week, but ____. Do you swap?', 'You get a game room with every game ever made, but ____. Do you take it?', 'You get a never-ending birthday cake, but ____. Deal?',
  'You win a boat, but ____. Do you keep it?', 'You can hear any song just by thinking of it, but ____. Do you want it?', 'You never have to fold laundry again, but ____. Deal?',
  // 6 Dec: deeper lists the host never reads aloud (no recording needed)
  'You get free pizza for life, but ____. Deal?', 'You never have to do laundry again, but ____. Deal?', 'You get an extra hour every day, but ____. Deal?',
  'You get every weekend as a long weekend, but ____. Deal?',
  'You never forget a name again, but ____. Deal?', 'Your phone never breaks again, but ____. Deal?',
  'You get free flights anywhere, but ____. Deal?', 'You never have a bad hair day again, but ____. Deal?', 'You get a lifetime of free movie tickets, but ____. Deal?',
  'You wake up rested every single day, but ____. Deal?', 'You never have to wash dishes again, but ____. Deal?', 'You get free coffee or cocoa forever, but ____. Deal?',
  'You win every board game from now on, but ____. Deal?', 'You always get the last slice, but ____. Deal?', 'You never lose your keys again, but ____. Deal?',
  'Your house cleans itself, but ____. Deal?', 'You get free concert tickets for life, but ____. Deal?', 'Your favorite snack is always in the cupboard, but ____. Deal?',
  'You never stub your toe again, but ____. Deal?', 'You get a snow day whenever you want, but ____. Deal?', 'Every traffic light turns green for you, but ____. Deal?',
  'You never have to wait for a table, but ____. Deal?', 'You get a pet tiger, but ____. Do you keep it?', 'You get a robot that does your homework or your paperwork, but ____. Do you keep it?',
  'You get a giant trampoline in the living room, but ____. Do you keep it?', 'You get a talking parrot, but ____. Do you keep it?', 'You find a suitcase that refills with snacks, but ____. Do you keep it?',
  'You get a baby elephant, but ____. Do you keep it?', 'You get a car that can fly, but ____. Do you keep it?', 'You get a pet dragon the size of a cat, but ____. Do you keep it?',
  'You are given a magic carpet, but ____. Do you keep it?', 'You get a helper robot, but ____. Do you keep it?', 'You win a hot air balloon, but ____. Do you keep it?',
  'You get a pet owl that delivers your mail, but ____. Do you keep it?', 'You find a ring that makes you invisible, but ____. Do you keep it?',
  'You get a jetpack, but ____. Do you keep it?', 'You get a pet unicorn, but ____. Do you keep it?', 'You win a giant teddy bear the size of a room, but ____. Do you keep it?',
  'You get a couch that floats, but ____. Do you keep it?', 'You get a kitten that can talk, but ____. Do you keep it?', 'You are given a crystal ball, but ____. Do you keep it?',
  'You can breathe underwater, but ____. Do you want it?', 'You can talk to animals, but ____. Do you want it?', 
  'You never need to sleep, but ____. Do you want it?', 'You can turn invisible, but ____. Do you want it?',
  'You have a perfect memory, but ____. Do you want it?', 'You can speak every language, but ____. Do you want it?', 'You can freeze time, but ____. Do you want it?',
  'You can change the weather, but ____. Do you want it?', 'You are the fastest runner alive, but ____. Do you want it?', 'You can jump over buildings, but ____. Do you want it?',
  'You can sing better than anyone on Earth, but ____. Do you want it?', 'You can draw anything perfectly, but ____. Do you want it?', 'You can cook any dish from memory, but ____. Do you want it?',
  'You are the funniest person in every room, but ____. Do you want it?', 'You can fix anything that is broken, but ____. Do you want it?', 'You can see in the dark, but ____. Do you want it?',
  'You always know when someone is fibbing, but ____. Do you want it?', 'You can make plants grow instantly, but ____. Do you want it?', 'You can be in two places at once, but ____. Do you want it?',
  'You can lift a car, but ____. Do you want it?', 'You always know the right answer on a quiz show, but ____. Do you want it?', 'You can dance like a professional, but ____. Do you want it?',
  'You can stretch like rubber, but ____. Do you want it?', 'You are offered a year of travel, all paid, but ____. Do you take it?', 'You are handed a million dollars, but ____. Do you take it?',
  'You are offered the lead role in a movie, but ____. Do you take it?', 'You are offered a seat on a rocket, but ____. Do you take it?', 'You are offered a free house, but ____. Do you take it?',
  'You win a lifetime supply of your favorite food, but ____. Do you take it?', 'You are offered a brand-new car, but ____. Do you take it?', 'You are offered a job tasting ice cream, but ____. Do you take it?',
  'You are offered a private chef, but ____. Do you take it?', 'You win a shopping spree, but ____. Do you take it?', 'You are offered a castle, but ____. Do you take it?',
  'You win a year off with pay, but ____. Do you take it?', 'You are offered a spot in a famous band, but ____. Do you take it?', 'You are given a golden ticket to any event on Earth, but ____. Do you take it?',
  'You are offered a library with every book ever written, but ____. Do you take it?', 'You are offered a boat, but ____. Do you take it?', 'You win a private zoo, but ____. Do you take it?',
  'You are offered a full-time job testing video games, but ____. Do you take it?', 'You win front-row seats for life, but ____. Do you take it?', 'You are offered a spare bedroom the size of a gym, but ____. Do you take it?',
  'You are invited to dinner with your favorite celebrity, but ____. Do you go?', 'You win a trip to the bottom of the ocean, but ____. Do you go?', 'You are invited to a party on a yacht, but ____. Do you go?',
  'You get a ticket to the first hotel in space, but ____. Do you go?', 'You are invited to a royal wedding, but ____. Do you go?', 'You win a safari, but ____. Do you go?',
  'You are invited to tour a chocolate factory, but ____. Do you go?', 'You win a week at a theme park with no lines, but ____. Do you go?', 'You are invited on a treasure hunt, but ____. Do you go?',
  'You win a trip back to the age of the dinosaurs, but ____. Do you go?', 'You are invited to a wizard school open day, but ____. Do you go?', 'You win a camping trip on a mountain top, but ____. Do you go?',
  'You are invited on a submarine ride, but ____. Do you go?', 'You win a weekend in a haunted castle, but ____. Do you go?', 'You are invited to a cooking class with a famous chef, but ____. Do you go?',
  'You win a trip around the world in a balloon, but ____. Do you go?', 'You are invited to a sleepover at the museum, but ____. Do you go?', 'You win a visit to the North Pole, but ____. Do you go?',
  'You are invited to a party a hundred years in the future, but ____. Do you go?', 'You win a cruise to an island nobody has heard of, but ____. Do you go?', 'You can know what your pet is thinking, but ____. Yes or no?',
  'You can have any one superpower for a day, but ____. Yes or no?', 'You can see how any movie ends before you watch it, but ____. Yes or no?', 'You can swap jobs with anyone for a week, but ____. Yes or no?',
  'You can trade your bedroom for a treehouse, but ____. Yes or no?', 'You can have a twin, but ____. Yes or no?', 'You can learn what your friends really think of your cooking, but ____. Yes or no?',
  'You can be famous for one year, but ____. Yes or no?', 'You can go back and redo one test, but ____. Yes or no?', 'You can live to be 150, but ____. Yes or no?',
  'You can have a theme song that plays when you walk in, but ____. Yes or no?', 'You can make one food disappear from the world, but ____. Yes or no?', 'You can have your face on a coin, but ____. Yes or no?',
  'You can relive your favorite day, but ____. Yes or no?', 'You can become a cartoon character, but ____. Yes or no?', 'You can have a zoo animal for a roommate, but ____. Yes or no?',
  'You can skip winter every year, but ____. Yes or no?', 'You can have a robot double go to work or school for you, but ____. Yes or no?', 'You can see a list of every lie you were ever told, but ____. Yes or no?',
  'You can know the score of every game before it starts, but ____. Yes or no?', 'You can jump into any painting, but ____. Do you do it?', 'You can swap lives with your pet for a day, but ____. Do you do it?',
  'You can send one message to the whole world, but ____. Do you do it?', 'You can shrink to the size of a mouse for an afternoon, but ____. Do you do it?', 'You can go on live TV tonight, but ____. Do you do it?',
  'You can enter a hot dog eating contest with a sure win, but ____. Do you do it?', 'You can sing the anthem at the big game, but ____. Do you do it?', 'You can ride a rocket strapped to a skateboard, but ____. Do you do it?',
  'You can dye your hair any color and it will look amazing, but ____. Do you do it?', 'You can perform one song in front of a stadium, but ____. Do you do it?', 'You can go down the world\'s tallest water slide, but ____. Do you do it?',
  'You can ride a dinosaur, but ____. Do you do it?', 'You can be the first person to walk on Mars, but ____. Do you do it?', 'You can run across a rainbow, but ____. Do you do it?',
  'You can ring a bell that makes everyone dance, but ____. Do you do it?', 'You are asked to be president of the world for a day, but ____. Do you accept?', 'You are offered a starring role in a commercial, but ____. Do you accept?',
  'You are made mayor of your town, but ____. Do you accept?', 'You are asked to name a new planet, but ____. Do you accept?', 'You are offered a lifetime supply of socks, but ____. Do you accept?',
  'You are asked to host a game show, but ____. Do you accept?', 'You are offered a medal for being the nicest person alive, but ____. Do you accept?', 'You are asked to judge a pie contest, but ____. Do you accept?',
  'You are named captain of a pirate ship, but ____. Do you accept?', 'You are offered the job of zookeeper, but ____. Do you accept?', 'You are given a lighthouse, but ____. Do you move in?',
  'You win a house made of candy, but ____. Do you move in?', 'You are given a houseboat, but ____. Do you move in?', 'You win a penthouse with a slide, but ____. Do you move in?',
  'You are given a cabin in the woods, but ____. Do you move in?', 'You win an igloo with a hot tub, but ____. Do you move in?', 'You are given a house on the Moon, but ____. Do you move in?',
  'You win a castle with a moat, but ____. Do you move in?', 'You are given an apartment above a bakery, but ____. Do you move in?', 'You win a treehouse village, but ____. Do you move in?',
  'A stranger offers you a magic bean, but ____. Do you say yes?', 'Your boss or teacher offers you a day off, but ____. Do you say yes?', 'A wizard offers to make you taller, but ____. Do you say yes?',
  'A genie offers you one extra wish, but ____. Do you say yes?', 'A scientist offers to clone your pet, but ____. Do you say yes?', 'A chef offers to name a dish after you, but ____. Do you say yes?',
  'A robot asks to be your best friend, but ____. Do you say yes?', 'A film crew asks to follow you for a year, but ____. Do you say yes?', 'An alien offers you a ride home, but ____. Do you say yes?',
  'A neighbor offers you their pool for the summer, but ____. Do you say yes?',
  'You get a personal ice cream machine, but ____. Deal?', 'You never get a paper cut again, but ____. Deal?', 'You always win the coin toss, but ____. Deal?', 'You get a goldfish that grants small wishes, but ____. Do you keep it?', 'You can walk on water, but ____. Do you want it?', 'You can talk to plants, but ____. Do you want it?',
];
const FILL = ['you have to wear a clown nose every day', 'you can only eat soup', 'you must sing everything you say', 'a goose follows you everywhere', 'you lose your sense of taste', 'you have to move to Antarctica', 'your phone only plays polka music', 'you sneeze glitter', 'you have to wear socks on your hands', 'every Tuesday you turn into a frog', 'you can never use the internet again', 'your hair turns bright green'];
// Read a friend (Tom, 30 Nov): after voting, guess how one other voter voted (a different one each question). Right: +READ.
export const READ = 200;
export const PREDICT = 200;   // the writer calls the yes count exactly (C132)
export const REV = '2026-12-08-target';
// The target splits the TV deals, as the share of the vote that says YES (C047).
export const TARGETS = [25, 33, 50, 67, 75];
export const TARGET_WORDS = { 25: 'about a quarter', 33: 'about a third', 50: 'half', 67: 'about two thirds', 75: 'about three quarters' };
export const targetCount = (pct, n) => Math.round((pct * n) / 100);
// 1,000 for landing on the target count, down to nothing when the vote is half the room away from it.
export const hitScore = (yes, no, pct) => { const n = yes + no; return n ? Math.round(Math.max(0, 1000 * (1 - (2 * Math.abs(yes - targetCount(pct, n))) / n))) : 0; };
const voters = s => s.players.filter(p => p.pid !== item(s).pid).map(p => p.pid);
export function friendOf(s, pid) {
  const v = voters(s), i = v.indexOf(pid);
  if (v.length < 3 || i < 0) return null;
  return v[(i + 1 + (s.round % (v.length - 1))) % v.length];
}
const doneFor = (s, pid) => (pid === item(s).pid ? s.pred?.[pid] !== undefined : s.votes[pid] !== undefined && (!friendOf(s, pid) || s.reads[pid] !== undefined));
export const TIMES = { write: 70000, vote: 20000, result: 6500 };
const ROUNDS = 2;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function cleanFill(t) {
  const x = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 70);
  if (x.length < 2) return { ok: false, why: 'Fill in the blank.' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: x };
}

export function setup(players, rnd = Math.random, prev = null) {
  const fo = freshOrder(PROMPTS.length, prev, 8, rnd);
  const s = { seenIdx: fo.seenIdx, game: 'split', players: players.map(p => ({ pid: p.pid, name: p.name })), scores: Object.fromEntries(players.map(p => [p.pid, 0])), r: 0, round: 0, deck: fo.order.slice().reverse() };
  startRound(s, Date.now(), rnd);
  return s;
}
function startRound(s, now, rnd) {
  s.items = s.players.map(p => { if (!s.deck.length) s.deck = shuffle([...PROMPTS.keys()], rnd); return { pid: p.pid, prompt: s.deck.pop(), fill: null }; });
  const pool = TARGETS.filter(t => t !== s.target);
  s.target = pool[Math.floor(rnd() * pool.length)];
  s.k = 0; s.votes = {}; s.result = null;
  s.phase = 'write'; s.round++; s.deadline = now + TIMES.write;
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const item = s => s.items[s.k];
const full = (s, it) => PROMPTS[it.prompt].replace('____', it.fill);

function toVote(s, now, rnd) {
  s.items.forEach(it => { if (!it.fill) { it.fill = FILL[Math.floor(rnd() * FILL.length)]; it.auto = true; } });
  s.items = shuffle(s.items, rnd); s.k = 0;
  vote(s, now);
}
function vote(s, now) { s.votes = {}; s.reads = {}; s.pred = {}; s.result = null; s.phase = 'vote'; s.round++; s.deadline = now + TIMES.vote; }
function result(s, now) {
  const af = audFav(s, 'h' + s.round);   // the audience's side counts as one more vote
  const yes = Object.values(s.votes).filter(Boolean).length + (af === 'y' ? 1 : 0), no = Object.values(s.votes).filter(v => v === false).length + (af === 'n' ? 1 : 0);
  const pts = hitScore(yes, no, s.target), hit = yes + no > 0 && yes === targetCount(s.target, yes + no);
  const w = item(s).pid, said = Object.values(s.votes).filter(Boolean).length, pred = s.pred?.[w], called = pred === said;
  s.scores[w] += pts + (called ? PREDICT : 0);
  const reads = voters(s).map(pid => { const f = friendOf(s, pid); return f && s.reads?.[pid] !== undefined && s.votes[f] !== undefined ? { pid, f, right: s.reads[pid] === s.votes[f] } : null; }).filter(Boolean);
  reads.forEach(r => { if (r.right) s.scores[r.pid] += READ; });
  s.result = { yes, no, pts, reads, hit, aim: targetCount(s.target, yes + no), pred: pred ?? null, said, called };
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
function next(s, now, rnd) {
  s.k++;
  if (s.k < s.items.length) return vote(s, now);
  s.r++;
  if (s.r >= ROUNDS) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  startRound(s, now, rnd);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.scores.hasOwnProperty(pid)) return s;
  if (s.phase === 'write' && a.type === 'fill') {
    const it = s.items.find(x => x.pid === pid);
    const r = cleanFill(a.text);
    if (!it || it.fill || !r.ok) return s;
    it.fill = r.text;
    if (s.items.every(x => x.fill)) toVote(s, now, rnd);
  } else if (s.phase === 'vote' && a.type !== 'read' && pid !== item(s).pid && typeof a.yes === 'boolean') {
    s.votes[pid] = a.yes;
    if (s.players.every(p => doneFor(s, p.pid))) result(s, now);
  } else if (s.phase === 'vote' && a.type === 'pred' && pid === item(s).pid && s.pred[pid] === undefined && Number.isInteger(a.n) && a.n >= 0 && a.n <= s.players.length - 1) {
    s.pred[pid] = a.n;
    if (s.players.every(p => doneFor(s, p.pid))) result(s, now);
  } else if (s.phase === 'vote' && a.type === 'read' && friendOf(s, pid) && s.votes[pid] !== undefined && typeof a.yes === 'boolean') {
    (s.reads ||= {})[pid] = a.yes;
    if (s.players.every(p => doneFor(s, p.pid))) result(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') toVote(s, now, rnd);
  else if (s.phase === 'vote') result(s, now);
  else if (s.phase === 'result') next(s, now, rnd);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function narration(s) {
  // New lines for the target split (C047), silent until the next recording run.
  if (s.phase === 'write') return s.r === 0 ? 'Welcome to House Divided! The screen deals a target split. Finish your what-if so the room votes the way it asks.' : 'Round two. A new target.';
  if (s.phase === 'vote') return full(s, item(s));
  if (s.phase === 'result') return s.result.hit ? nth(['Perfect.', 'Spot on!', 'Nailed it!'], s.round) : s.result.pts ? '' : 'Way off. No points!';
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');   // a line with a name is never recorded
  return '';
}
export function cue(s) {
  if (s.phase === 'write') return { sound: 'join', wait: 700, title: s.r === 0 ? 'House Divided' : 'Round 2', sub: `Target: ${TARGET_WORDS[s.target]} say YES` };
  if (s.phase === 'vote') return { sound: 'vote', wait: 400 };
  // The line and the confetti wait for the points beat (data-beat 2), not the start of the reveal (8 Dec).
  if (s.phase === 'result') return { sound: s.result.pts >= 1600 ? 'win' : s.result.pts ? 'safe' : 'lose', wait: 500, sayAt: 2000, fx: s.result.hit ? 'confetti' : null, fxAt: 2000 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'write' && !v.sent) return { type: 'fill', text: FILL[Math.floor(rnd() * FILL.length)] };
  if (v.phase === 'vote' && v.mine && v.pred === null) return { type: 'pred', n: Math.floor(rnd() * (v.voters + 1)) };
  if (v.phase === 'vote' && !v.mine && v.voted === null) return { type: 'vote', yes: rnd() < 0.5 };
  if (v.phase === 'vote' && !v.mine && v.friend && v.read === null) return { type: 'read', yes: rnd() < 0.5 };
  return null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r + 1, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), target: s.target, tword: TARGET_WORDS[s.target], voters: s.players.length - 1, aim: targetCount(s.target, s.players.length - 1) };
  if (s.phase === 'write') { v.done = s.items.filter(i => i.fill).map(i => nameOf(s, i.pid)); v.waiting = s.items.filter(i => !i.fill).map(i => nameOf(s, i.pid)); }
  if (s.phase === 'vote' || s.phase === 'result') { const it = item(s); v.parts = PROMPTS[it.prompt].split('____'); v.fill = it.fill; v.by = nameOf(s, it.pid); v.k = s.k + 1; v.of = s.items.length; v.n = Object.keys(s.votes).length; v.total = s.players.length - 1; }
  if (s.phase === 'vote') v.predIn = s.pred?.[item(s).pid] !== undefined;
  if (s.phase === 'result') { v.yesBy = s.players.filter(p => s.votes[p.pid] === true || s.votes[p.pid] === 'yes').map(p => p.name); v.noBy = s.players.filter(p => s.votes[p.pid] === false || s.votes[p.pid] === 'no').map(p => p.name); v.result = s.result; v.reads = (s.result.reads || []).map(r => ({ name: nameOf(s, r.pid), friend: nameOf(s, r.f), right: r.right })); }
  return v;
}
export function phoneView(s, pid) {
  if (!s.scores.hasOwnProperty(pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, score: s.scores[pid], tword: TARGET_WORDS[s.target], aim: targetCount(s.target, s.players.length - 1), voters: s.players.length - 1 };
  if (s.phase === 'write') { const it = s.items.find(x => x.pid === pid); v.parts = PROMPTS[it.prompt].split('____'); v.sent = !!it.fill; }
  if (s.phase === 'vote') { v.mine = item(s).pid === pid; v.text = full(s, item(s)); v.voted = s.votes[pid] ?? null; if (v.mine) v.pred = s.pred?.[pid] ?? null; const f = friendOf(s, pid); if (f) { v.friend = nameOf(s, f); v.read = s.reads?.[pid] ?? null; } }
  if (s.phase === 'result') { v.mine = item(s).pid === pid; v.result = s.result; const r = (s.result.reads || []).find(x => x.pid === pid); if (r) v.myRead = { friend: nameOf(s, r.f), right: r.right }; }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.of = r.length; }
  return v;
}

export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase === 'result' || v.phase === 'over');
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">Round ${Math.min(v.r, ROUNDS)} of ${ROUNDS}</p>`;
  if (v.phase === 'write') h += `<h2>Finish your what-if</h2><div class="sptgt big">🎯 Target: <b>${esc(v.tword)}</b> of the room say YES</div><p class="say">Land the room's vote on the target and score 1,000.</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p><div class="roster">${v.done.map(n => `<div class="chip skdone">✓ ${esc(n)}</div>`).join('')}${v.waiting.map(n => `<div class="chip">✏️ ${esc(n)}</div>`).join('')}</div><button class="btn ghost" data-host="next">Start voting</button>`;
  if (v.phase === 'vote' || v.phase === 'result') {
    h += `<p class="muted">${v.k} of ${v.of} · by ${esc(v.by)}</p><div class="cq">${esc(v.parts[0])}<span class="spfill">${esc(v.fill)}</span>${esc(v.parts[1] || '')}</div><div class="sptgt">🎯 Target: <b>${esc(v.tword)}</b> say YES (${v.aim} of ${v.voters})</div>`;
    if (v.phase === 'vote') h += `<p class="say center">Vote on your phone! ${esc(v.by)} is calling how many say yes. <span class="clock">${v.left}</span></p><div class="meter"><span style="width:${v.total ? (100 * v.n) / v.total : 0}%"></span></div><button class="btn ghost" data-host="next">Close voting</button>`;
    else { const t = v.result.yes + v.result.no || 1; h += `<div class="spbar" data-beat="1"><div class="yes" style="flex:${v.result.yes || 0.001}">YES ${v.result.yes}</div><div class="no" style="flex:${v.result.no || 0.001}">NO ${v.result.no}</div><i class="spaim" style="left:${(100 * v.result.aim) / t}%"><b>🎯 ${v.result.aim}</b></i></div><div class="spwho"><div>${voterFaces(v.yesBy, '1.3s')}</div><div>${voterFaces(v.noBy, '1.3s')}</div></div><h2 class="center ${v.result.pts ? 'win' : 'lose'}" data-beat="2">${esc(v.by)} +${v.result.pts.toLocaleString()}${v.result.hit ? ' · On target!' : ''}</h2><p class="say center" data-beat="2" ${v.result.called ? `data-gain="+${PREDICT}" data-gain-key="sp${v.k}-${v.r}"` : ''}>${v.result.pred === null ? `${esc(v.by)} made no call` : `${esc(v.by)} called ${v.result.pred} yes: ${v.result.called ? `<b class="win">right! +${PREDICT}</b>` : `${v.result.said} said yes`}`}</p><button class="btn" data-host="next">Next</button>`; }
  }
  if (v.phase === 'result' && v.reads?.length) h += `<div class="reads" data-beat="2">${v.reads.map(r => `<span class="read ${r.right ? 'win' : 'miss'}">${r.right ? '✓' : '✗'} ${esc(r.name)} read ${esc(r.friend)}</span>`).join('')}</div>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} splits the room best!`))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

let draft = { round: -1, text: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = `<p class="muted">${v.score.toLocaleString()} points</p>`;
  if (v.phase === 'write') {
    if (v.sent) h += '<h2>Sent!</h2><p class="say">Waiting for the others…</p>';
    else {
      if (draft.round !== v.round) draft = { round: v.round, text: '' };
      h += `<h2>Make it a tough call</h2><p class="tq small">${esc(v.parts[0])}<b>______</b>${esc(v.parts[1] || '')}</p><form id="spf"><input id="spt" maxlength="70" autocomplete="off" placeholder="…the catch" value="${esc(draft.text)}"><p class="lose" id="err"></p><button class="btn" type="submit">Send</button></form><button class="btn ghost" id="safety" type="button">💡 Stuck? Give me one</button><p class="muted small">🎯 Target: ${esc(v.tword)} of the room say YES (${v.aim} of ${v.voters}).</p>`;
    }
  }
  if (v.phase === 'vote') h += v.mine ? (v.pred === null ? `<h2>That's yours! How many say YES?</h2><p class="muted small">Call it exactly for +${PREDICT}. 🎯 Target: ${v.aim} of ${v.voters}.</p><div class="sppred">${Array.from({ length: v.voters + 1 }, (_, n) => `<button class="btn ghost" data-pred="${n}">${n}</button>`).join('')}</div>` : `<h2>You called ${v.pred} yes</h2><p class="say">Fingers crossed. 🎯 Target: ${v.aim} of ${v.voters}.</p>`) : `<p class="tq small">${esc(v.text)}</p><div class="row"><button class="btn ${v.voted === true ? '' : 'ghost'}" data-y="1">YES</button><button class="btn ${v.voted === false ? '' : 'ghost'}" data-y="0">NO</button></div>${v.friend && v.voted !== null ? `<h3>Did <span class="win">${esc(v.friend)}</span> say yes?</h3><div class="row"><button class="btn ${v.read === true ? '' : 'ghost'}" data-r="1">They said YES</button><button class="btn ${v.read === false ? '' : 'ghost'}" data-r="0">They said NO</button></div><p class="muted small">+${READ} if you read them right</p>` : ''}`;
  if (v.phase === 'result') h += `<h2>${v.result.yes} yes · ${v.result.no} no</h2>${v.mine ? `<p class="say win">+${(v.result.pts + (v.result.called ? PREDICT : 0)).toLocaleString()}${v.result.called ? ` (your call was right: +${PREDICT})` : ''}</p>` : ''}${v.myRead ? `<p class="say ${v.myRead.right ? 'win' : ''}">${v.myRead.right ? `+${READ}! You read ${esc(v.myRead.friend)}.` : `${esc(v.myRead.friend)} fooled you.`}</p>` : ''}`;
  if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : `You came ${v.place}${v.tied ? ' (tied)' : ''} of ${v.of}`}</h2>`;
  el.innerHTML = h;
  const f = el.querySelector('#spf');
  if (f) { const inp = f.querySelector('#spt'); inp.oninput = () => (draft.text = inp.value); el.querySelector('#safety').onclick = () => { inp.value = FILL[Math.floor(Math.random() * FILL.length)]; draft.text = inp.value; }; f.onsubmit = e => { e.preventDefault(); const r = cleanFill(inp.value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { f.querySelector('button').disabled = true; send({ type: 'fill', text: t }); }); }; }
  el.querySelectorAll('[data-y]').forEach(b => (b.onclick = () => send({ type: 'vote', yes: b.dataset.y === '1' })));
  el.querySelectorAll('[data-r]').forEach(b => (b.onclick = () => send({ type: 'read', yes: b.dataset.r === '1' })));
  el.querySelectorAll('[data-pred]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-pred]').forEach(x => { x.disabled = true; x.classList.toggle('picked', x === b); }); send({ type: 'pred', n: +b.dataset.pred }); }));
}

// The audience (5 Dec): they vote yes or no too; their majority counts as one more vote.
export function audienceView(s, pid) { return s.phase === 'vote' && item(s) ? { q: 'Would you take it?', options: [{ v: 'y', label: 'Yes' }, { v: 'n', label: 'No' }], picked: audMine(s, 'h' + s.round, pid) } : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'vote' && a?.type === 'aud' && (a.pick === 'y' || a.pick === 'n')) audPick(s, 'h' + s.round, pid, a.pick); }
export function audienceTv(s) { const n = audCount(s, 'h' + s.round); return s.phase === 'vote' ? (n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones') : ''; }
