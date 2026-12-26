// House Divided: finish a what-if question so the room splits the way the TV asks. Each round the TV deals a target
// split ("about three quarters say YES"); the closer the room's vote lands on it, the more the writer scores (C047).
// "The offer: you can fly. The catch: ____." (18 Dec: every prompt is an offer and a catch, in our own words, instead
// of the "but ____. Do you…?" what-ifs.) While the room votes, the writer predicts the yes count (C132).
import { askSpelling } from '../tidy.js';
import { knock } from '../knock.js';
import { voterFaces } from '../reveal.js';
import { esc } from '../ui.js';
import { winnerLine, winnerSay, nth } from './say.js';
import { quote } from '../reel.js';
import { isRude } from '../names.js';

import { freshOrder } from './cards.js';
import { audPick, audMine, audMark, audQuiz, audQuizLine, audCount, audFav, audTally } from './aud.js';
import { pick2 } from '../pick2.js';
import { bank, own, any, skill } from './bot-brain.js';
export const meta = {
  id: 'split',
  name: 'House Divided',
  min: 4,
  max: 16,
  blurb: 'The TV deals a target split. Write the catch to an offer so the room votes the way it asks.',
};

export const PROMPTS = [
  'The offer: you can fly. The catch: ____.', 'The offer: you win a free vacation. The catch: ____.', 'The offer: you can eat any food without gaining weight. The catch: ____.',
  'The offer: you get a pet dragon. The catch: ____.', 'The offer: you can read minds. The catch: ____.', 'The offer: you get $10,000 right now. The catch: ____.',
  'The offer: you can talk to animals. The catch: ____.', 'The offer: you never have to sleep again. The catch: ____.', 'The offer: you can be invisible whenever you want. The catch: ____.',
  'The offer: you get the best seats at any game, forever. The catch: ____.', 'The offer: you can live in a castle for free. The catch: ____.', 'The offer: you get to meet your hero. The catch: ____.',
  'The offer: you can time travel once. The catch: ____.', 'The offer: you get unlimited pizza for life. The catch: ____.', 'The offer: you become famous overnight. The catch: ____.',
  'The offer: you can teleport anywhere. The catch: ____.', 'The offer: you get a robot that does all your chores. The catch: ____.', 'The offer: you can speak every language. The catch: ____.',
  'The offer: you can retire tomorrow with plenty of money. The catch: ____.', 'The offer: you get to be a kid again for a week. The catch: ____.', 'The offer: you can breathe underwater. The catch: ____.',
  'The offer: you get a lifetime supply of your favorite candy. The catch: ____.', 'The offer: you can control the weather. The catch: ____.', 'The offer: you get to live on the Moon for a year. The catch: ____.',
  'The offer: you get a personal chef. The catch: ____.', 'The offer: you can pause time whenever you like. The catch: ____.', 'The offer: you never get stuck in traffic again. The catch: ____.', 'The offer: you get a free house. The catch: ____.', 'The offer: you can eat dessert for every meal. The catch: ____.', 'The offer: you win front-row concert tickets for life. The catch: ____.', 'The offer: you never have to do chores again. The catch: ____.', 'The offer: you get a robot that does your work. The catch: ____.', 'The offer: you can teleport anywhere. The catch: ____.', 'The offer: you always find a parking spot. The catch: ____.', 'The offer: you get to be on your favorite TV show. The catch: ____.', 'The offer: you can breathe underwater. The catch: ____.', 'The offer: you get an extra hour every day. The catch: ____.', 'The offer: you never lose your keys or phone again. The catch: ____.', 'The offer: you get free flights forever. The catch: ____.', 'The offer: you can remember everything you read. The catch: ____.', 'The offer: you get to be the boss tomorrow. The catch: ____.', 'The offer: you win a year off work, paid. The catch: ____.', 'The offer: you get a puppy that never grows up. The catch: ____.', 'The offer: you can always tell when someone is lying. The catch: ____.', 'The offer: you get the perfect singing voice. The catch: ____.', 'The offer: you never feel cold again. The catch: ____.', 'The offer: you get a treehouse mansion. The catch: ____.',
  // 5 Dec, content depth run
  'The offer: you never lose a sock again. The catch: ____.', 'The offer: you get a private jet. The catch: ____.', 'The offer: you can eat anything and it is always delicious. The catch: ____.',
  'The offer: you get a butler for life. The catch: ____.', 'The offer: you win a mansion. The catch: ____.', 'The offer: you get a talking dog. The catch: ____.',
  'The offer: you are the best in the world at one sport. The catch: ____.', 'The offer: you never have to wait in line again. The catch: ____.', 'The offer: you get a second home at the beach. The catch: ____.',
  'The offer: you can see one day into the future. The catch: ____.', 'The offer: you get a week off every month. The catch: ____.', 'The offer: you can run as fast as a car. The catch: ____.',
  'The offer: you get free groceries for life. The catch: ____.', 'The offer: you become the world\'s best cook. The catch: ____.', 'The offer: you can stop aging at any age you pick. The catch: ____.',
  'The offer: you get a theme park all to yourself for a day. The catch: ____.', 'The offer: you can instantly learn any instrument. The catch: ____.', 'The offer: you get a car that drives itself. The catch: ____.',
  'The offer: you get a swimming pool in the backyard. The catch: ____.', 'The offer: you can redo one day of your life. The catch: ____.', 'The offer: you get a dinosaur as a pet. The catch: ____.',
  'The offer: you always win at rock paper scissors. The catch: ____.', 'The offer: you get every streaming service free forever. The catch: ____.', 'The offer: you can grow or shrink to any size. The catch: ____.',
  'The offer: you get to name a new country. The catch: ____.', 'The offer: you never need to charge your phone again. The catch: ____.', 'The offer: you get a rocket trip to space. The catch: ____.',
  'The offer: you are given a restaurant of your own. The catch: ____.', 'The offer: you can make anyone laugh on command. The catch: ____.', 'The offer: you get a closet that restocks with new clothes every week. The catch: ____.',
  'The offer: you never get a cold again. The catch: ____.', 'The offer: you get your own island. The catch: ____.', 'The offer: you can talk to your younger self for one hour. The catch: ____.',
  'The offer: you find a genie with one wish. The catch: ____.', 'The offer: you get a horse. The catch: ____.', 'The offer: you win a lifetime of free haircuts. The catch: ____.',
  'The offer: you get to host your own TV show. The catch: ____.', 'The offer: you can always find the thing you lost. The catch: ____.', 'The offer: you get a bed that is always the perfect temperature. The catch: ____.',
  'The offer: you can skip every Monday. The catch: ____.', 'The offer: you get a magic fridge that is always full. The catch: ____.', 'The offer: you become ten years younger. The catch: ____.',
  'The offer: you get an elephant-sized allowance of ice cream. The catch: ____.', 'The offer: you can understand babies. The catch: ____.', 'The offer: you win a cruise around the world. The catch: ____.',
  'The offer: you get paid double. The catch: ____.', 'The offer: you get a new kitchen. The catch: ____.', 'The offer: you can jump as high as a house. The catch: ____.',
  'The offer: you get a personal driver. The catch: ____.', 'The offer: you are never late again. The catch: ____.', 'The offer: you get a trampoline room. The catch: ____.',
  'The offer: you can change your hair just by thinking. The catch: ____.', 'The offer: you get a lifetime pass to every museum and zoo. The catch: ____.', 'The offer: you wake up fluent in one new language. The catch: ____.',
  'The offer: you get to design your dream house. The catch: ____.', 'The offer: you can make it snow whenever you want. The catch: ____.', 'The offer: you get a monkey as a helper. The catch: ____.',
  'The offer: you always get the window seat. The catch: ____.', 'The offer: you win a year of free restaurant meals. The catch: ____.', 'The offer: you can turn any food into your favorite food. The catch: ____.',
  'The offer: you get a hot tub. The catch: ____.', 'The offer: you become a famous singer. The catch: ____.', 'The offer: you can nap anywhere and wake up fresh. The catch: ____.',
  'The offer: you get a giant treehouse. The catch: ____.', 'The offer: you never have to cook again. The catch: ____.', 'The offer: you get a camper van and a year to travel. The catch: ____.',
  'The offer: you get a statue of yourself in the town square. The catch: ____.', 'The offer: you can walk through walls. The catch: ____.', 'The offer: you get a front-row parking space everywhere. The catch: ____.',
  'The offer: you get a pet penguin. The catch: ____.', 'The offer: you get to live in any year you choose. The catch: ____.', 'The offer: you can always pick the fastest checkout line. The catch: ____.',
  'The offer: you get to swap lives with a celebrity for a week. The catch: ____.', 'The offer: you get a game room with every game ever made. The catch: ____.', 'The offer: you get a never-ending birthday cake. The catch: ____.',
  'The offer: you win a boat. The catch: ____.', 'The offer: you can hear any song just by thinking of it. The catch: ____.', 'The offer: you never have to fold laundry again. The catch: ____.',
  // 6 Dec: deeper lists the host never reads aloud (no recording needed)
  'The offer: you get free pizza for life. The catch: ____.', 'The offer: you never have to do laundry again. The catch: ____.', 'The offer: you get an extra hour every day. The catch: ____.',
  'The offer: you get every weekend as a long weekend. The catch: ____.',
  'The offer: you never forget a name again. The catch: ____.', 'The offer: your phone never breaks again. The catch: ____.',
  'The offer: you get free flights anywhere. The catch: ____.', 'The offer: you never have a bad hair day again. The catch: ____.', 'The offer: you get a lifetime of free movie tickets. The catch: ____.',
  'The offer: you wake up rested every single day. The catch: ____.', 'The offer: you never have to wash dishes again. The catch: ____.', 'The offer: you get free coffee or cocoa forever. The catch: ____.',
  'The offer: you win every board game from now on. The catch: ____.', 'The offer: you always get the last slice. The catch: ____.', 'The offer: you never lose your keys again. The catch: ____.',
  'The offer: your house cleans itself. The catch: ____.', 'The offer: you get free concert tickets for life. The catch: ____.', 'The offer: your favorite snack is always in the cupboard. The catch: ____.',
  'The offer: you never stub your toe again. The catch: ____.', 'The offer: you get a snow day whenever you want. The catch: ____.', 'The offer: every traffic light turns green for you. The catch: ____.',
  'The offer: you never have to wait for a table. The catch: ____.', 'The offer: you get a pet tiger. The catch: ____.', 'The offer: you get a robot that does your homework or your paperwork. The catch: ____.',
  'The offer: you get a giant trampoline in the living room. The catch: ____.', 'The offer: you get a talking parrot. The catch: ____.', 'The offer: you find a suitcase that refills with snacks. The catch: ____.',
  'The offer: you get a baby elephant. The catch: ____.', 'The offer: you get a car that can fly. The catch: ____.', 'The offer: you get a pet dragon the size of a cat. The catch: ____.',
  'The offer: you are given a magic carpet. The catch: ____.', 'The offer: you get a helper robot. The catch: ____.', 'The offer: you win a hot air balloon. The catch: ____.',
  'The offer: you get a pet owl that delivers your mail. The catch: ____.', 'The offer: you find a ring that makes you invisible. The catch: ____.',
  'The offer: you get a jetpack. The catch: ____.', 'The offer: you get a pet unicorn. The catch: ____.', 'The offer: you win a giant teddy bear the size of a room. The catch: ____.',
  'The offer: you get a couch that floats. The catch: ____.', 'The offer: you get a kitten that can talk. The catch: ____.', 'The offer: you are given a crystal ball. The catch: ____.',
  'The offer: you can breathe underwater. The catch: ____.', 'The offer: you can talk to animals. The catch: ____.', 
  'The offer: you never need to sleep. The catch: ____.', 'The offer: you can turn invisible. The catch: ____.',
  'The offer: you have a perfect memory. The catch: ____.', 'The offer: you can speak every language. The catch: ____.', 'The offer: you can freeze time. The catch: ____.',
  'The offer: you can change the weather. The catch: ____.', 'The offer: you are the fastest runner alive. The catch: ____.', 'The offer: you can jump over buildings. The catch: ____.',
  'The offer: you can sing better than anyone on Earth. The catch: ____.', 'The offer: you can draw anything perfectly. The catch: ____.', 'The offer: you can cook any dish from memory. The catch: ____.',
  'The offer: you are the funniest person in every room. The catch: ____.', 'The offer: you can fix anything that is broken. The catch: ____.', 'The offer: you can see in the dark. The catch: ____.',
  'The offer: you always know when someone is fibbing. The catch: ____.', 'The offer: you can make plants grow instantly. The catch: ____.', 'The offer: you can be in two places at once. The catch: ____.',
  'The offer: you can lift a car. The catch: ____.', 'The offer: you always know the right answer on a quiz show. The catch: ____.', 'The offer: you can dance like a professional. The catch: ____.',
  'The offer: you can stretch like rubber. The catch: ____.', 'The offer: you are offered a year of travel, all paid. The catch: ____.', 'The offer: you are handed a million dollars. The catch: ____.',
  'The offer: you are offered the lead role in a movie. The catch: ____.', 'The offer: you are offered a seat on a rocket. The catch: ____.', 'The offer: you are offered a free house. The catch: ____.',
  'The offer: you win a lifetime supply of your favorite food. The catch: ____.', 'The offer: you are offered a brand-new car. The catch: ____.', 'The offer: you are offered a job tasting ice cream. The catch: ____.',
  'The offer: you are offered a private chef. The catch: ____.', 'The offer: you win a shopping spree. The catch: ____.', 'The offer: you are offered a castle. The catch: ____.',
  'The offer: you win a year off with pay. The catch: ____.', 'The offer: you are offered a spot in a famous band. The catch: ____.', 'The offer: you are given a golden ticket to any event on Earth. The catch: ____.',
  'The offer: you are offered a library with every book ever written. The catch: ____.', 'The offer: you are offered a boat. The catch: ____.', 'The offer: you win a private zoo. The catch: ____.',
  'The offer: you are offered a full-time job testing video games. The catch: ____.', 'The offer: you win front-row seats for life. The catch: ____.', 'The offer: you are offered a spare bedroom the size of a gym. The catch: ____.',
  'The offer: you are invited to dinner with your favorite celebrity. The catch: ____.', 'The offer: you win a trip to the bottom of the ocean. The catch: ____.', 'The offer: you are invited to a party on a yacht. The catch: ____.',
  'The offer: you get a ticket to the first hotel in space. The catch: ____.', 'The offer: you are invited to a royal wedding. The catch: ____.', 'The offer: you win a safari. The catch: ____.',
  'The offer: you are invited to tour a chocolate factory. The catch: ____.', 'The offer: you win a week at a theme park with no lines. The catch: ____.', 'The offer: you are invited on a treasure hunt. The catch: ____.',
  'The offer: you win a trip back to the age of the dinosaurs. The catch: ____.', 'The offer: you are invited to a wizard school open day. The catch: ____.', 'The offer: you win a camping trip on a mountain top. The catch: ____.',
  'The offer: you are invited on a submarine ride. The catch: ____.', 'The offer: you win a weekend in a haunted castle. The catch: ____.', 'The offer: you are invited to a cooking class with a famous chef. The catch: ____.',
  'The offer: you win a trip around the world in a balloon. The catch: ____.', 'The offer: you are invited to a sleepover at the museum. The catch: ____.', 'The offer: you win a visit to the North Pole. The catch: ____.',
  'The offer: you are invited to a party a hundred years in the future. The catch: ____.', 'The offer: you win a cruise to an island nobody has heard of. The catch: ____.', 'The offer: you can know what your pet is thinking. The catch: ____.',
  'The offer: you can have any one superpower for a day. The catch: ____.', 'The offer: you can see how any movie ends before you watch it. The catch: ____.', 'The offer: you can swap jobs with anyone for a week. The catch: ____.',
  'The offer: you can trade your bedroom for a treehouse. The catch: ____.', 'The offer: you can have a twin. The catch: ____.', 'The offer: you can learn what your friends really think of your cooking. The catch: ____.',
  'The offer: you can be famous for one year. The catch: ____.', 'The offer: you can go back and redo one test. The catch: ____.', 'The offer: you can live to be 150. The catch: ____.',
  'The offer: you can have a theme song that plays when you walk in. The catch: ____.', 'The offer: you can make one food disappear from the world. The catch: ____.', 'The offer: you can have your face on a coin. The catch: ____.',
  'The offer: you can relive your favorite day. The catch: ____.', 'The offer: you can become a cartoon character. The catch: ____.', 'The offer: you can have a zoo animal for a roommate. The catch: ____.',
  'The offer: you can skip winter every year. The catch: ____.', 'The offer: you can have a robot double go to work or school for you. The catch: ____.', 'The offer: you can see a list of every lie you were ever told. The catch: ____.',
  'The offer: you can know the score of every game before it starts. The catch: ____.', 'The offer: you can jump into any painting. The catch: ____.', 'The offer: you can swap lives with your pet for a day. The catch: ____.',
  'The offer: you can send one message to the whole world. The catch: ____.', 'The offer: you can shrink to the size of a mouse for an afternoon. The catch: ____.', 'The offer: you can go on live TV tonight. The catch: ____.',
  'The offer: you can enter a hot dog eating contest with a sure win. The catch: ____.', 'The offer: you can sing the anthem at the big game. The catch: ____.', 'The offer: you can ride a rocket strapped to a skateboard. The catch: ____.',
  'The offer: you can dye your hair any color and it will look amazing. The catch: ____.', 'The offer: you can perform one song in front of a stadium. The catch: ____.', 'The offer: you can go down the world\'s tallest water slide. The catch: ____.',
  'The offer: you can ride a dinosaur. The catch: ____.', 'The offer: you can be the first person to walk on Mars. The catch: ____.', 'The offer: you can run across a rainbow. The catch: ____.',
  'The offer: you can ring a bell that makes everyone dance. The catch: ____.', 'The offer: you are asked to be president of the world for a day. The catch: ____.', 'The offer: you are offered a starring role in a commercial. The catch: ____.',
  'The offer: you are made mayor of your town. The catch: ____.', 'The offer: you are asked to name a new planet. The catch: ____.', 'The offer: you are offered a lifetime supply of socks. The catch: ____.',
  'The offer: you are asked to host a game show. The catch: ____.', 'The offer: you are offered a medal for being the nicest person alive. The catch: ____.', 'The offer: you are asked to judge a pie contest. The catch: ____.',
  'The offer: you are named captain of a pirate ship. The catch: ____.', 'The offer: you are offered the job of zookeeper. The catch: ____.', 'The offer: you are given a lighthouse. The catch: ____.',
  'The offer: you win a house made of candy. The catch: ____.', 'The offer: you are given a houseboat. The catch: ____.', 'The offer: you win a penthouse with a slide. The catch: ____.',
  'The offer: you are given a cabin in the woods. The catch: ____.', 'The offer: you win an igloo with a hot tub. The catch: ____.', 'The offer: you are given a house on the Moon. The catch: ____.',
  'The offer: you win a castle with a moat. The catch: ____.', 'The offer: you are given an apartment above a bakery. The catch: ____.', 'The offer: you win a treehouse village. The catch: ____.',
  'The offer: a stranger offers you a magic bean. The catch: ____.', 'The offer: your boss or teacher offers you a day off. The catch: ____.', 'The offer: a wizard offers to make you taller. The catch: ____.',
  'The offer: a genie offers you one extra wish. The catch: ____.', 'The offer: a scientist offers to clone your pet. The catch: ____.', 'The offer: a chef offers to name a dish after you. The catch: ____.',
  'The offer: a robot asks to be your best friend. The catch: ____.', 'The offer: a film crew asks to follow you for a year. The catch: ____.', 'The offer: an alien offers you a ride home. The catch: ____.',
  'The offer: a neighbor offers you their pool for the summer. The catch: ____.',
  'The offer: you get a personal ice cream machine. The catch: ____.', 'The offer: you never get a paper cut again. The catch: ____.', 'The offer: you always win the coin toss. The catch: ____.', 'The offer: you get a goldfish that grants small wishes. The catch: ____.', 'The offer: you can walk on water. The catch: ____.', 'The offer: you can talk to plants. The catch: ____.',
];
const FILL = ['you have to wear a clown nose every day', 'you can only eat soup', 'you must sing everything you say', 'a goose follows you everywhere', 'you lose your sense of taste', 'you have to move to Antarctica', 'your phone only plays polka music', 'you sneeze glitter', 'you have to wear socks on your hands', 'every Tuesday you turn into a frog', 'you can never use the internet again', 'your hair turns bright green',
  'you can never sit in the front seat again', 'you have to give a speech every morning', 'everything you drink is lukewarm', 'you have to walk backward on weekends', 'a marching band follows you to work', 'you can only whisper', 'you have to answer every phone call you get', 'your shoes are always a little wet', 'you have to hug everyone you meet', 'your alarm goes off at 4 a.m. every day', 'you can never have dessert again', 'you have to share your bed with three big dogs', 'every song you hear is the birthday song', 'you must tell everyone your age right away', 'you can only wear one outfit for the rest of your life', 'your neighbor gets twice as much', 'you have to eat breakfast in the shower', 'you always smell a little like onions', 'you must do a cartwheel before every meal', 'a parrot repeats everything you say', 'you have to give up pizza', 'you can only leave the house at night', 'your mom reads all your messages', 'you have to do everyone\'s dishes for a year', 'you always have one sock missing', 'you can never use an elevator again', 'you laugh whenever someone is sad', 'you have to wear a cape in public', 'you can only watch one movie, forever', 'a stranger picks your haircuts', 'you have to take the stairs on your hands', 'it rains on you once a day', 'you can never win a board game again', 'you have to name your next pet Kevin', 'you must dance whenever a door opens', 'your chair always squeaks'];
// Read a friend (Tom, 30 Nov): after voting, guess how one other voter voted (a different one each question). Right: +READ.
export const READ = 200;
export const PREDICT = 200;   // the writer calls the yes count exactly (C132)
export const REV = '2026-12-24-ideas';   // 19 Dec: two writers per offer above 8 players
// Above PAIR_AT players two writers get the same offer and the room votes on both catches side by side (review pick
// 48: 12 players took about 9 minutes). No friend reads and no audience in that mode: two votes is enough per screen.
export const PAIR_AT = 8;
// The target splits the TV deals, as the share of the vote that says YES (C047).
export const TARGETS = [25, 33, 50, 67, 75];
export const TARGET_WORDS = { 25: 'about a quarter', 33: 'about a third', 50: 'half', 67: 'about two thirds', 75: 'about three quarters' };
export const targetCount = (pct, n) => Math.round((pct * n) / 100);
// Only the targets a room this size can come close to: with two people voting, "about a quarter" was really one of two (23 Dec).
export const targetsFor = n => { const f = TARGETS.filter(t => Math.abs(targetCount(t, n) / n - t / 100) < 0.075); return f.length ? f : [50]; };
// 1,000 for landing on the target count, down to nothing when the vote is half the room away from it.
export const hitScore = (yes, no, pct) => { const n = yes + no; return n ? Math.round(Math.max(0, 1000 * (1 - (2 * Math.abs(yes - targetCount(pct, n))) / n))) : 0; };
const voters = s => s.players.filter(p => p.pid !== item(s).pid).map(p => p.pid);
export function friendOf(s, pid) {
  if (s.pairs) return null;
  const v = voters(s), i = v.indexOf(pid);
  if (v.length < 3 || i < 0) return null;
  return v[(i + 1 + (s.round % (v.length - 1))) % v.length];
}
const doneFor = (s, pid) => s.pairs ? cur(s).every((it, side) => (it.pid === pid ? s.pred?.[pid] !== undefined : s.pv[side][pid] !== undefined)) : (pid === item(s).pid ? s.pred?.[pid] !== undefined : s.votes[pid] !== undefined && (!friendOf(s, pid) || s.reads[pid] !== undefined));
export const TIMES = { write: 70000, vote: 20000, result: 8700 };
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
  const s = { seenIdx: fo.seenIdx, game: 'split', pairs: players.length > PAIR_AT, players: players.map(p => ({ pid: p.pid, name: p.name })), scores: Object.fromEntries(players.map(p => [p.pid, 0])), r: 0, round: 0, deck: fo.order.slice().reverse() };
  startRound(s, Date.now(), rnd);
  return s;
}
function startRound(s, now, rnd) {
  const draw = () => { if (!s.deck.length) s.deck = shuffle([...PROMPTS.keys()], rnd); return s.deck.pop(); };
  if (s.pairs) {   // two writers to an offer; with an odd count the last one writes alone
    const order = shuffle(s.players.map(p => p.pid), rnd);
    s.items = []; for (let i = 0; i < order.length; i += 2) { const prompt = draw(), g = i / 2; order.slice(i, i + 2).forEach(pid => s.items.push({ pid, prompt, fill: null, g })); }
  } else s.items = s.players.map(p => ({ pid: p.pid, prompt: draw(), fill: null }));
  const fair = targetsFor(s.players.length - 1), other = fair.filter(t => t !== s.target), pool = other.length ? other : fair;
  s.target = pool[Math.floor(rnd() * pool.length)];
  // Three ready-made catches each, dealt so no two players hold the same one. Every phone used to pick from a list of 12
  // on its own, and two identical catches could meet on one offer (24 Dec).
  const deal = shuffle(FILL.filter(f => !s.dealt?.includes(f)), rnd), each = Math.min(3, Math.floor(deal.length / s.players.length)) || 1;
  s.ideas = Object.fromEntries(s.players.map((p, i) => [p.pid, deal.slice(i * each, i * each + each)])); s.dealt = Object.values(s.ideas).flat();
  s.k = 0; s.votes = {}; s.result = null;
  s.phase = 'write'; s.round++; s.deadline = now + TIMES.write;
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const item = s => (s.pairs ? cur(s)[0] : s.items[s.k]);
// The catches on screen now: one, or (pairs) the two written to the same offer.
const cur = s => (s.pairs ? s.items.filter(it => it.g === s.groups[s.k]) : [s.items[s.k]]);
const full = (s, it) => PROMPTS[it.prompt].replace('____', it.fill);

function toVote(s, now, rnd) {
  s.items.forEach(it => { if (!it.fill) { it.fill = s.ideas?.[it.pid]?.[0] || any(FILL, rnd); it.auto = true; } });
  if (s.pairs) s.groups = shuffle([...new Set(s.items.map(it => it.g))], rnd); else s.items = shuffle(s.items, rnd);
  s.k = 0;
  vote(s, now);
}
function vote(s, now) { s.votes = {}; s.pv = [{}, {}]; s.reads = {}; s.pred = {}; s.result = null; s.phase = 'vote'; s.round++; s.deadline = now + TIMES.vote; }
function resultPairs(s, now) {
  s.result = { pair: true, sides: cur(s).map((it, side) => {
    const yes = Object.values(s.pv[side]).filter(Boolean).length, no = Object.values(s.pv[side]).filter(v => v === false).length;
    const pts = hitScore(yes, no, s.target), hit = yes + no > 0 && yes === targetCount(s.target, yes + no), pred = s.pred?.[it.pid], called = pred === yes;
    if (hit && !it.auto) (s.reel ||= []).push({ by: it.pid, text: full(s, it), aim: s.target, yes: Object.keys(s.pv[side]).filter(p => s.pv[side][p]), n: yes, of: yes + no, called });   // for the highlight reel
    s.scores[it.pid] += pts + (called ? PREDICT : 0);
    return { pid: it.pid, yes, no, pts, hit, aim: targetCount(s.target, yes + no), pred: pred ?? null, said: yes, called };
  }) };
  const best = s.result.sides.reduce((a, x) => (x.pts > a.pts ? x : a));
  Object.assign(s.result, { pts: best.pts, hit: s.result.sides.some(x => x.hit), reads: [] });
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result + 2000;
}
function result(s, now) {
  if (s.pairs) return resultPairs(s, now);
  const af = audFav(s, 'h' + s.round);   // the audience's side counts as one more vote
  const yes = Object.values(s.votes).filter(Boolean).length + (af === 'y' ? 1 : 0), no = Object.values(s.votes).filter(v => v === false).length + (af === 'n' ? 1 : 0);
  const pts = hitScore(yes, no, s.target), hit = yes + no > 0 && yes === targetCount(s.target, yes + no);
  const w = item(s).pid, said = Object.values(s.votes).filter(Boolean).length, pred = s.pred?.[w], called = pred === said;
  if (hit && !item(s).auto) (s.reel ||= []).push({ by: w, text: full(s, item(s)), aim: s.target, yes: Object.keys(s.votes).filter(p => s.votes[p]), n: yes, of: yes + no, called });   // for the highlight reel
  s.scores[w] += pts + (called ? PREDICT : 0);
  const reads = voters(s).map(pid => { const f = friendOf(s, pid); return f && s.reads?.[pid] !== undefined && s.votes[f] !== undefined ? { pid, f, right: s.reads[pid] === s.votes[f] } : null; }).filter(Boolean);
  reads.forEach(r => { if (r.right) s.scores[r.pid] += READ; });
  s.result = { yes, no, pts, reads, hit, aim: targetCount(s.target, yes + no), pred: pred ?? null, said, called };
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
function next(s, now, rnd) {
  s.k++;
  if (s.k < (s.pairs ? s.groups.length : s.items.length)) return vote(s, now);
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
  } else if (s.pairs && s.phase === 'vote') {
    const c = cur(s);
    if (a.type === 'pred' && c.some(it => it.pid === pid) && s.pred[pid] === undefined && Number.isInteger(a.n) && a.n >= 0 && a.n <= s.players.length - 1) s.pred[pid] = a.n;
    else if (a.type === 'vote' && (a.side === 0 || a.side === 1) && c[a.side] && c[a.side].pid !== pid && typeof a.yes === 'boolean') s.pv[a.side][pid] = a.yes;
    else return s;
    if (s.players.every(p => doneFor(s, p.pid))) result(s, now);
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
  if (s.phase === 'write') return s.r === 0 ? 'Welcome to House Divided! The screen deals a target split. Write the catch so the room votes the way it asks.' : 'Round two. A new target.';
  if (s.phase === 'vote') return s.pairs ? '' : full(s, item(s));
  if (s.phase === 'result') return s.result.hit ? nth(['Perfect.', 'Spot on!', 'Nailed it!'], s.round) : s.result.pts || !(s.result.yes + s.result.no) ? '' : 'Way off. No points!';
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');   // a line with a name is never recorded
  return '';
}
export function cue(s) {
  if (s.phase === 'write') return { sound: 'join', wait: 700, title: s.r === 0 ? 'House Divided' : 'Round 2', sub: `Target: ${TARGET_WORDS[s.target]} say YES` };
  if (s.phase === 'vote') return { sound: 'vote', wait: 400 };
  // The line and the confetti wait for the points beat (data-beat 2), not the start of the reveal (8 Dec).
  if (s.phase === 'result') return { sound: 'whoosh', wait: 500, sayAt: 4200, fx: s.result.hit ? 'confetti' : null, fxAt: 4200 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
// Bots write a catch that should split the room about where the target is, and vote on each other's the way most people
// would (22 Dec). CATCH: [share who would say yes, the catch].
const ONLY = ['on rainy Tuesdays', 'two inches off the ground', 'while you are singing', 'backwards', 'in your pajamas'];
const saidYes = fill => (bank().CATCH || []).find(c => c[1] === fill)?.[0] ?? 0.5;
export function botAct(v, rnd = Math.random) {
  const yes = fill => own(v, 'yes|' + fill, () => rnd() < saidYes(fill) + skill(v)), guess = fill => Math.max(0, Math.min(v.voters, Math.round(v.voters * saidYes(fill) + (rnd() - 0.5) * 2)));
  if (v.pair && v.phase === 'vote') { const m = v.sides.find(x => x.mine); if (m && v.pred === null) return { type: 'pred', n: guess(m.fill) }; const o = v.sides.findIndex(x => !x.mine && x.voted === null); return o >= 0 ? { type: 'vote', side: o, yes: yes(v.sides[o].fill) } : null; }
  if (v.phase === 'write' && !v.sent) return { type: 'fill', text: own(v, 'fill|' + v.parts.join(), () => {
    if (/only\s*$/.test(v.parts[0])) return any(ONLY, rnd);
    const want = v.voters ? v.aim / v.voters : 0.5, near = (bank().CATCH || []).filter(c => Math.abs(c[0] - want) <= 0.2 && !lately.includes(c[1]));
    const pick = near.length ? any(near, rnd)[1] : v.ideas?.[0] || any(FILL, rnd);
    lately.push(pick); if (lately.length > 16) lately.shift();
    return pick;
  }) };
  if (v.phase === 'vote') { const fill = (bank().CATCH || []).find(c => v.text?.includes(c[1]))?.[1];
    if (v.mine) return v.pred === null ? { type: 'pred', n: guess(fill) } : null;
    if (v.voted === null) return { type: 'vote', yes: yes(fill || v.text) };
    if (v.friend && v.read === null) return { type: 'read', yes: rnd() < saidYes(fill) }; }
  return null;
}
const lately = [];

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r + 1, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), target: s.target, tword: TARGET_WORDS[s.target], voters: s.players.length - 1, aim: targetCount(s.target, s.players.length - 1) };
  if (s.phase === 'write') { v.done = s.items.filter(i => i.fill).map(i => nameOf(s, i.pid)); v.waiting = s.items.filter(i => !i.fill).map(i => nameOf(s, i.pid)); }
  if (s.pairs && (s.phase === 'vote' || s.phase === 'result')) {
    v.pair = true; v.parts = PROMPTS[item(s).prompt].split('____'); v.k = s.k + 1; v.of = s.groups.length; v.total = s.players.length;
    v.sides = cur(s).map((it, side) => ({ fill: it.fill, by: nameOf(s, it.pid), n: Object.keys(s.pv[side]).length, ...(s.phase === 'result' ? { r: s.result.sides[side], yesBy: s.players.filter(p => s.pv[side][p.pid] === true).map(p => p.name), noBy: s.players.filter(p => s.pv[side][p.pid] === false).map(p => p.name) } : {}) }));
    v.n = v.sides.reduce((a, x) => a + x.n, 0); v.by = v.sides.map(x => x.by).join(' & ');
    if (s.phase === 'result') v.result = s.result;
    return v;
  }
  if (s.phase === 'vote' || s.phase === 'result') { const it = item(s); v.parts = PROMPTS[it.prompt].split('____'); v.fill = it.fill; v.by = nameOf(s, it.pid); v.k = s.k + 1; v.of = s.items.length; v.n = Object.keys(s.votes).length; v.total = s.players.length - 1; }
  if (s.phase === 'vote') v.predIn = s.pred?.[item(s).pid] !== undefined;
  if (s.phase === 'result') { v.yesBy = s.players.filter(p => s.votes[p.pid] === true || s.votes[p.pid] === 'yes').map(p => p.name); v.noBy = s.players.filter(p => s.votes[p.pid] === false || s.votes[p.pid] === 'no').map(p => p.name); v.result = s.result; v.reads = (s.result.reads || []).map(r => ({ name: nameOf(s, r.pid), friend: nameOf(s, r.f), right: r.right })); }
  return v;
}
export function phoneView(s, pid) {
  if (!s.scores.hasOwnProperty(pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, score: s.scores[pid], tword: TARGET_WORDS[s.target], aim: targetCount(s.target, s.players.length - 1), voters: s.players.length - 1 };
  if (s.phase === 'write') { const it = s.items.find(x => x.pid === pid); v.parts = PROMPTS[it.prompt].split('____'); v.sent = !!it.fill; v.ideas = s.ideas?.[pid] || []; }
  if (s.pairs && (s.phase === 'vote' || s.phase === 'result')) {
    v.pair = true; v.parts = PROMPTS[item(s).prompt].split('____');
    v.sides = cur(s).map((it, side) => ({ fill: it.fill, mine: it.pid === pid, voted: s.pv[side][pid] ?? null, ...(s.phase === 'result' ? { r: s.result.sides[side] } : {}) }));
    if (v.sides.some(x => x.mine)) v.pred = s.pred?.[pid] ?? null;
    return v;
  }
  if (s.phase === 'vote') { v.mine = item(s).pid === pid; v.text = full(s, item(s)); v.voted = s.votes[pid] ?? null; if (v.mine) v.pred = s.pred?.[pid] ?? null; const f = friendOf(s, pid); if (f) { v.friend = nameOf(s, f); v.read = s.reads?.[pid] ?? null; } }
  if (s.phase === 'result') { v.mine = item(s).pid === pid; v.result = s.result; const r = (s.result.reads || []).find(x => x.pid === pid); if (r) v.myRead = { friend: nameOf(s, r.f), right: r.right }; }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.of = r.length; }
  return v;
}

// The house splits (22 Dec, Tom, after Bracket Battle's glove). The room's vote goes up on a house, YES on one half and NO on
// the other; it cracks down the middle, the smaller side slides away, and the bar with the target takes its place. A tie
// cracks and stays. The first beat is the house, so the bar comes on beat 3 and the result on beat 4. Styles: css/knock.css.
const houseHtml = r => { if (!(r.yes + r.no)) return ''; const off = r.yes > r.no ? 'n' : r.no > r.yes ? 'y' : ''; return `<div class="sphouse ${off ? 'off-' + off : 'even'}" data-beat="1" data-beat-class="go" data-beat-snd="ice-crack@420"><i class="spwhole"></i>${[['y', 'YES', r.yes], ['n', 'NO', r.no]].map(([k, w, n]) => `<div class="sph ${k}"><i></i><p>${w} <b>${n}</b></p></div>`).join('')}</div>`; };
// The vote as one split bar with the target marked on it.
const barHtml = r => (r.yes + r.no) ? `<div class="spbar" data-beat="3"><div class="yes" style="flex:${r.yes || 0.001}">YES ${r.yes}</div><div class="no" style="flex:${r.no || 0.001}">NO ${r.no}</div><i class="spaim" style="left:${(100 * r.aim) / (r.yes + r.no)}%"><b>🎯 ${r.aim}</b></i></div>` : '<p class="say center" data-beat="3">Nobody voted this time.</p>';
export function renderTV(v, el) {
  if (v.phase === 'vote') knock('house', 'house-y', 'house-n');
  document.body.classList.toggle('day', v.phase === 'result' || v.phase === 'over');
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">Round ${Math.min(v.r, ROUNDS)} of ${ROUNDS}</p>`;
  if (v.phase === 'write') h += `<h2>Write the catch</h2><div class="sptgt big">🎯 Target: <b>${esc(v.tword)}</b> of the room say YES</div><p class="say">Land the room's vote on the target and score 1,000.</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p><div class="roster">${v.done.map(n => `<div class="chip skdone">✓ ${esc(n)}</div>`).join('')}${v.waiting.map(n => `<div class="chip">✏️ ${esc(n)}</div>`).join('')}</div><button class="btn ghost" data-host="next">Start voting</button>`;
  if (v.pair && (v.phase === 'vote' || v.phase === 'result')) {
    // Two catches to one offer, side by side (review pick 48).
    const col = (x, i) => { const r = x.r;
      return `<div class="sppair"><div class="cq"><span class="spfill">${esc(x.fill)}</span></div><p class="muted">by ${esc(x.by)}</p>${r ? `<div class="spstage">${houseHtml(r)}${barHtml(r)}<h3 class="center ${r.pts ? 'win' : 'lose'}" data-beat="4">+${r.pts.toLocaleString()}${r.hit ? ' · On target!' : ''}</h3><p class="small center" data-beat="4">${r.pred === null ? 'No call' : `Called ${r.pred}: ${r.called ? `<b class="win">right! +${PREDICT}</b>` : 'missed'}`}</p></div>` : `<p class="small center">${x.n} voted</p>`}</div>`; };
    h += `<p class="muted">${v.k} of ${v.of} · two catches to one offer</p><div class="cq" style="text-wrap:balance">${esc(v.parts[0].trim())}</div><div class="sppairs">${v.sides.map(col).join('')}</div><div class="sptgt">🎯 Target: <b>${esc(v.tword)}</b> say YES</div>`;
    h += v.phase === 'vote' ? `<p class="say center">Vote YES or NO on both. <span class="clock">${v.left}</span></p><button class="btn ghost" data-host="next">Close voting</button>` : '<button class="btn" data-host="next">Next</button>';
  } else if (v.phase === 'vote' || v.phase === 'result') {
    h += `<p class="muted">${v.k} of ${v.of} · by ${esc(v.by)}</p><div class="cq">${esc(v.parts[0])}<span class="spfill">${esc(v.fill)}</span>${esc(v.parts[1] || '')}</div><div class="sptgt">🎯 Target: <b>${esc(v.tword)}</b> say YES (${v.aim} of ${v.voters})</div>`;
    if (v.phase === 'vote') h += `<p class="say center">Vote on your phone! ${esc(v.by)} is calling how many say yes. <span class="clock">${v.left}</span></p><div class="meter"><span style="width:${v.total ? (100 * v.n) / v.total : 0}%"></span></div><button class="btn ghost" data-host="next">Close voting</button>`;
    else h += `<div class="spstage">${houseHtml(v.result)}${barHtml(v.result)}<div class="spwho"><div>${voterFaces(v.yesBy, '3.5s')}</div><div>${voterFaces(v.noBy, '3.5s')}</div></div><h2 class="center ${v.result.pts ? 'win' : 'lose'}" data-beat="4" data-beat-snd="${v.result.hit ? 'win' : v.result.pts ? 'safe' : 'lose'}">${esc(v.by)} +${v.result.pts.toLocaleString()}${v.result.hit ? ' · On target!' : ''}</h2><p class="say center" data-beat="4">${v.result.pred === null ? `${esc(v.by)} made no call` : `${esc(v.by)} called ${v.result.pred} yes: ${v.result.called ? `<b class="win">right! +${PREDICT}</b>` : `${v.result.said} said yes`}`}</p></div><button class="btn" data-host="next">Next</button>`;
  }
  if (v.phase === 'result' && v.reads?.length) h += `<div class="reads" data-beat="4">${v.reads.map(r => `<span class="read ${r.right ? 'win' : 'miss'}">${r.right ? '✓' : '✗'} ${esc(r.name)} read ${esc(r.friend)}</span>`).join('')}</div>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} splits the room best!`))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

let draft = { round: -1, text: '' };
// The two halves of the house: the warm one says yes, the cold one no.
const yesNo = (attr, on, yes, no, more = '') => pick2([{ d: `${attr}="1"${more}`, pic: 'house-y', t: yes, tone: 'warm', on: on === true }, { d: `${attr}="0"${more}`, pic: 'house-n', t: no, tone: 'cool', on: on === false }]);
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
  if (v.pair && v.phase === 'vote') h += `<p class="tq small">${esc(v.parts[0])}…</p>${v.sides.map((x, i) => `<div class="sppcard"><p class="say"><b>${esc(x.fill)}</b></p>${x.mine ? (v.pred === null ? `<p class="small">Yours! How many say YES? Exact: +${PREDICT}</p><div class="sppred">${Array.from({ length: v.voters + 1 }, (_, n) => `<button class="btn ghost" data-pred="${n}">${n}</button>`).join('')}</div>` : `<p class="small">Yours. You called ${v.pred} yes.</p>`) : `${yesNo('data-y', x.voted, 'YES', 'NO', ` data-side="${i}"`)}`}</div>`).join('')}`;
  else if (v.pair && v.phase === 'result') h += v.sides.map(x => `<div class="sppcard"><p class="say"><b>${esc(x.fill)}</b></p><p>${x.r.yes} yes · ${x.r.no} no${x.mine ? ` · <b class="win">+${(x.r.pts + (x.r.called ? PREDICT : 0)).toLocaleString()}</b>` : ''}</p></div>`).join('');
  else if (v.phase === 'vote') h += v.mine ? (v.pred === null ? `<h2>That's yours! How many say YES?</h2><p class="muted small">Call it exactly for +${PREDICT}. 🎯 Target: ${v.aim} of ${v.voters}.</p><div class="sppred">${Array.from({ length: v.voters + 1 }, (_, n) => `<button class="btn ghost" data-pred="${n}">${n}</button>`).join('')}</div>` : `<h2>You called ${v.pred} yes</h2><p class="say">Fingers crossed. 🎯 Target: ${v.aim} of ${v.voters}.</p>`) : `<p class="tq small">${esc(v.text)}</p>${yesNo('data-y', v.voted, 'YES', 'NO')}${v.friend && v.voted !== null ? `<h3>Did <span class="win">${esc(v.friend)}</span> say yes?</h3>${yesNo('data-r', v.read, 'They said YES', 'They said NO')}<p class="muted small">+${READ} if you read them right</p>` : ''}`;
  if (v.phase === 'result' && !v.pair) h += `<h2>${v.result.yes} yes · ${v.result.no} no</h2>${v.mine ? `<p class="say win">+${(v.result.pts + (v.result.called ? PREDICT : 0)).toLocaleString()}${v.result.called ? ` (your call was right: +${PREDICT})` : ''}</p>` : ''}${v.myRead ? `<p class="say ${v.myRead.right ? 'win' : ''}">${v.myRead.right ? `+${READ}! You read ${esc(v.myRead.friend)}.` : `${esc(v.myRead.friend)} fooled you.`}</p>` : ''}`;
  if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : `You came ${v.place}${v.tied ? ' (tied)' : ''} of ${v.of}`}</h2>`;
  el.innerHTML = h;
  const f = el.querySelector('#spf');
  if (f) { const inp = f.querySelector('#spt'); inp.oninput = () => (draft.text = inp.value); el.querySelector('#safety').onclick = () => { const ideas = v.ideas?.length ? v.ideas : FILL; inp.value = ideas[(ideas.indexOf(inp.value) + 1) % ideas.length]; draft.text = inp.value; }; f.onsubmit = e => { e.preventDefault(); const r = cleanFill(inp.value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { f.querySelector('button').disabled = true; send({ type: 'fill', text: t }); }); }; }
  el.querySelectorAll('[data-y]').forEach(b => (b.onclick = () => send({ type: 'vote', yes: b.dataset.y === '1', ...(b.dataset.side ? { side: +b.dataset.side } : {}) })));
  el.querySelectorAll('[data-r]').forEach(b => (b.onclick = () => send({ type: 'read', yes: b.dataset.r === '1' })));
  el.querySelectorAll('[data-pred]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-pred]').forEach(x => { x.disabled = true; x.classList.toggle('picked', x === b); }); send({ type: 'pred', n: +b.dataset.pred }); }));
}

// The audience (5 Dec): they vote yes or no too; their majority counts as one more vote.
export function audienceView(s, pid) { return s.phase === 'vote' && !s.pairs && item(s) ? { q: 'Take the offer?', options: [{ v: 'y', label: 'Yes' }, { v: 'n', label: 'No' }], picked: audMine(s, 'h' + s.round, pid) } : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'vote' && a?.type === 'aud' && (a.pick === 'y' || a.pick === 'n')) audPick(s, 'h' + s.round, pid, a.pick); }
export function audienceTv(s) { const n = audCount(s, 'h' + s.round); return s.phase === 'vote' ? (n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones') : ''; }

// Characters react (18 Dec): a catch that lands right on the target pops its writer; one that misses entirely slumps;
// players who read their friend right smile.
export function moments(v) {
  if (v.phase !== 'result' || !v.result) return [];
  if (v.pair) return v.sides.map(x => (x.r.hit ? [x.by, 'wow', 1] : x.r.pts ? null : [x.by, 'sad', 0])).filter(Boolean);
  return [...(v.result.hit ? [[v.by, 'wow', 1]] : v.result.pts ? [] : [[v.by, 'sad', 0]]), ...(v.reads || []).filter(r => r.right).map(r => [r.name, 'happy', 0])];
}

// The highlight reel (js/reel.js): offers that split the room exactly as asked; one the writer also predicted comes last.
export function reelPicks(s) {
  const all = [...(s.reel || [])].filter(x => x.of > 2).sort((a, b) => b.called - a.called || b.of - a.of), out = [];
  for (const x of all) if (out.length < 2 && !out.some(o => o.by === x.by)) out.push(x);
  return out.reverse();
}
export function reel(s) {
  return reelPicks(s).map(x => quote({ kick: x.called ? `${nameOf(s, x.by)} called it exactly` : 'Split exactly on target', text: x.text, by: [nameOf(s, x.by)], crowd: x.yes.map(p => nameOf(s, p)), foot: `${x.n} of ${x.of} took the deal`, end: 'cheer' }));
}
