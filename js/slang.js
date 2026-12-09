// Fresh slang (30 Nov 2026, Tom said use all of it): a light layer of current kid and teen slang across the games,
// with one switch to turn it all off when it dates. General slang only: nothing that leans on a named show, character
// or creator, nothing mean or crude. Host lines here are mixed into the shared pools in js/quips.js, so every game uses
// them; puzzles, prompts and questions are added to Spin & Solve, Fill in the Funny, Show of Hands and Trivia Board.
// 9 Dec 2026, Tom: "Less of 67 aura and other things like that. More real but funny types of things." Switched off:
// no slang prompts, puzzles, trivia or host lines, and no six-seven moment. The jokes below that aren't slang stay on.
export const SLANG = false;

// Mixed into QUIPS (one or two per moment, so they stay a surprise).
export const SLANG_QUIPS = {
  host: {
    streak: ["That's an aura gain.", 'Okay, that ate. No crumbs.'],
    allwrong: ['Minus a thousand aura. Each.', 'That answer was not giving.'],
    allright: ['No cap, that was clean.'],
    leadchange: ['New main character just dropped.'],
    runaway: ["Somebody's cooking. Let them cook."],
    close: ["It's giving photo finish."],
    lastplace: ['Delulu, but we respect it.', 'Last place, but the vibes are immaculate.'],
    winner: ['Okay, that ate.', 'Main character energy. Confirmed.'],
    comeback: ['That comeback? Massive aura.'],
    reveal: ["Let's see who understood the assignment."],
    gameover: ["That's the game. Go touch grass."],
  },
  kids: {
    streak: ["That's an aura gain!"],
    winner: ['Main character energy!'],
    allright: ['No cap, you all got it!'],
  },
};

// The six-seven moment: a score lands on 67 (or 670, 6,700...), or a six and a seven turn up together.
export const SIX_SEVEN_LINES = ['Six... seven.', "Six, seven! I don't make the rules.", 'Six seven. The kids made me say it.', 'Is that... six seven? It is. Okay.'];
export const isSixSeven = n => [67, 670, 6700, 67000].includes(n);

// Spin & Solve puzzles.
export const SLANG_PUZZLES = [
  { cat: 'Things Teens Say', a: 'NO CAP' }, { cat: 'Things Teens Say', a: "IT'S GIVING" }, { cat: 'Things Teens Say', a: 'LOW KEY' },
  { cat: 'Things Teens Say', a: 'LET HIM COOK' }, { cat: 'Things Teens Say', a: 'MAIN CHARACTER ENERGY' }, { cat: 'Things Teens Say', a: 'UNDERSTOOD THE ASSIGNMENT' },
  { cat: 'Things Teens Say', a: 'LIVING RENT FREE IN MY HEAD' }, { cat: 'Things Teens Say', a: 'NO THOUGHTS JUST VIBES' }, { cat: 'Things Teens Say', a: 'GO TOUCH GRASS' },
  { cat: 'Things Teens Say', a: 'SIX SEVEN' },
  { cat: 'Dad Tries Slang', a: 'NO CAP I MOWED THE LAWN' }, { cat: 'Dad Tries Slang', a: 'THIS MEATLOAF IS BUSSIN' }, { cat: 'Dad Tries Slang', a: 'YOUR CURFEW IS NOT MID' },
  { cat: 'Dad Tries Slang', a: 'MY RIZZ IS DAD JOKES' }, { cat: 'Dad Tries Slang', a: 'TOUCH GRASS AND RAKE IT TOO' }, { cat: 'Dad Tries Slang', a: 'THE THERMOSTAT IS NOT GIVING' },
];

// Fill in the Funny prompts.
export const SLANG_PROMPTS = [
  'Explain rizz to a grandparent in five words', 'The most Ohio thing that happened this week', 'A dad trying to sound cool says this',
  'Something that is low key overrated', "A text from Mom that is simply not giving", 'The worst thing to say right after "no cap"',
  'A new slang word for "the dog ate my homework"', 'How to lose a thousand aura in one second', 'Something that should never be called bussin',
  'The main character of the school cafeteria is', 'A new way to say "six seven" that will annoy teachers even more',
];

// Show of Hands questions.
export const SLANG_HOT = [
  { q: 'Pineapple on pizza is…', o: ['Bussin', 'Mid', 'Not giving', 'A crime'] },
  { q: 'Best word for "really good"?', o: ['Fire', 'Bussin', 'Goated', 'Excellent (dad)'] },
  { q: 'How much aura does a minivan have?', o: ['Infinite', 'Some', 'None', 'Negative'] },
  { q: 'Parents using slang is…', o: ['Iconic', 'Cringe', 'Unforgivable', 'Secretly fine'] },
];
export const SLANG_WYR = [
  ['Have infinite aura', 'Have infinite snacks'],
  ['Only speak in slang for a day', 'Only speak like a pirate for a day'],
  ['Have your parents learn every slang word', 'Have your parents dance at every school event'],
];
export const SLANG_MLT = [
  'Who is most likely to say "six seven" at the worst possible moment?', 'Who has the most rizz?', 'Who is most likely to be the main character?',
  'Who is most likely to lose a thousand aura in public?', 'Who is most likely to use slang wrong on purpose?',
];

// Trivia Board category, easiest first.
export const SLANG_TRIVIA = { name: 'Do You Speak Teen?', clues: [
  { q: 'What two-word phrase do teens say to mean "no lie" or "for real"?', a: ['No cap', 'No capping'] },
  { q: 'What short word means average or "just okay"?', a: ['Mid'] },
  { q: 'What word for charm or flirting skill comes from the middle of "charisma"?', a: ['Rizz'] },
  { q: 'What word, short for "delusional," describes hopeless but hopeful dreaming?', a: ['Delulu'] },
] };

// More jokes that aren't slang, mixed into the shared host lines (Tom: "more jokes and funny stuff").
export const MORE_QUIPS = {
  host: {
    waiting: ['Somebody is typing a novel. We will wait.', "I've seen glaciers move faster. Lovingly."],
    thirty: ['Thirty seconds. Plenty of time to panic twice.'],
    timesup: ['Pencils down. Phones down. Dignity, also down.'],
    reveal: ["Let's see what chaos you've created."],
    allwrong: ["Not one of you. I'm calling your teachers."],
    tie: ['A tie. Somebody check the replay.'],
    gameover: ['Game over. Please collect your belongings and your grudges.'],
    winner: ['Congratulations. You are now insufferable.'],
    lastplace: ['Last place. Think of it as first place, from the other direction.'],
    streak: ['Somebody stop them. Anybody. Please.'],
    lobby: ['Choosing a game is the first game. You are losing.'],
    rare: ["I'd clap, but I'm a TV.", "Fun fact: I have never lost a game. I've also never played one.", 'Sometimes I turn myself off and on again. It helps.', 'If this were a cooking show, somebody would be crying right now.'],
  },
};

// More Fill in the Funny prompts that aren't slang.
export const MORE_PROMPTS = [
  'What the TV really thinks of this family', 'The worst thing to hear from the back seat', 'A terrible name for the family group chat',
  'What the cat is secretly plotting', 'A rejected Thanksgiving tradition', 'The worst thing to find in your lunchbox',
  'The real reason the Wi-Fi is slow', 'A bad thing to yell during a quiet test', "Dad's next terrible business idea",
  // 9 Dec: real-life funny, in place of the slang ones
  'The real reason Dad is taking so long at the hardware store', 'What Grandma is really doing on her phone',
  'The note on the fridge that started a family feud', 'The worst thing to find out at the airport',
  'Something nobody has ever said in a waiting room', 'A text you never want from your neighbor',
  'What the dog thinks you do all day at work', 'The worst time for the smoke alarm to start chirping',
  'The thing every family argues about on vacation', 'What Mom actually means by "we\'ll see"',
  'The worst thing to say on a call you thought was muted', 'A rule that only exists in your house',
];
