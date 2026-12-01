// Holiday season (Tom, 30 Nov): from 1 December to 2 January the TV gets snow and winter touches, and a winter set
// of prompts is mixed into a few games, a couple per game so they feel seasonal without taking over.
// Winter and the holidays in general: no single holiday's religious side, no brand or character names.
const now = new Date(), m = now.getMonth(), d = now.getDate();
const forced = typeof location !== 'undefined' && /[?&]holiday=(1|0)/.exec(location.search);
export const HOLIDAY = forced ? forced[1] === '1' : m === 11 || (m === 0 && d <= 2);

// Put up to k of the seasonal entries (indices from `from` on) among the first few of an order.
export function seasonFirst(order, from, k = 2, rnd = Math.random) {
  if (!HOLIDAY) return order;
  const pick = order.filter(i => i >= from).slice(0, k);
  if (!pick.length) return order;
  const rest = order.filter(i => !pick.includes(i));
  pick.forEach(i => rest.splice(Math.floor(rnd() * Math.min(rest.length, 4)), 0, i));
  return rest;
}

// Fill in the Funny
export const WINTER_PROMPTS = [
  'The worst gift to get from a coworker',
  'What the snowman is actually thinking',
  'A terrible name for a reindeer',
  'The real reason the holiday lights don\'t work',
  'What you should never put in a stocking',
  'A new rule for the family gift swap',
  'The worst flavor of hot chocolate',
  'What the leftovers would say if they could talk',
  'A bad excuse for regifting',
  'The worst thing to find under the couch after a party',
  'A New Year\'s resolution nobody will keep',
  'What the penguins do when nobody\'s watching',
  'The worst song to play at a holiday party',
  'A terrible idea for a winter sport',
  'The one thing missing from every family photo',
  'What the dog really thinks of the holiday sweater',
  'The worst way to wake up on a snow day',
  'A text you should never send at midnight on New Year\'s',
  'The secret ingredient in Grandma\'s cookies',
  'What goes wrong when the elves unionize',
];

// Show of Hands
export const WINTER_HOT = [
  { q: 'Best part of the holidays?', o: ['The food', 'Time off', 'The gifts', 'Family time'] },
  { q: 'Best winter drink?', o: ['Hot chocolate', 'Apple cider', 'Coffee', 'Eggnog'] },
  { q: 'When should decorations go up?', o: ['Before Thanksgiving', 'Right after Thanksgiving', 'Mid-December', 'The night before'] },
  { q: 'Best holiday cookie?', o: ['Sugar cookie', 'Gingerbread', 'Chocolate chip', 'Snickerdoodle'] },
  { q: 'Best snow day activity?', o: ['Sledding', 'Snowball fight', 'Building a snowman', 'Staying in bed'] },
];
export const WINTER_WYR = [
  ['Get a snow day every week', 'Never have to shovel again'],
  ['Wrap every present for the family', 'Untangle every string of lights'],
  ['Only eat leftovers until New Year\'s', 'Skip the holiday dinner entirely'],
  ['Wear a full snowsuit to dinner', 'Wear shorts in a blizzard'],
  ['Open one gift a day all month', 'Open them all at once'],
];
export const WINTER_MLT = [
  'Who is most likely to open a present early?',
  'Who is most likely to fall asleep before midnight on New Year\'s?',
  'Who is most likely to eat the cookies left out?',
  'Who is most likely to wear an ugly sweater on purpose?',
  'Who is most likely to lose a glove in the first week of winter?',
];

// Hot Potato
export const WINTER_CATS = ['Name something you see in winter', 'Name a holiday food', 'Name something you wrap', 'Name a winter sport', 'Name something that\'s cold', 'Name a gift for a grown-up', 'Name something you do on a snow day', 'Name a party snack'];
