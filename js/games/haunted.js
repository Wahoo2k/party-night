// Haunted Quiz: a quiz in a haunted house where nobody is ever out. Every round has two halves and everyone plays both:
// a question (a right answer lights your lantern), then the whole room searches one room of the house at once. Each
// room has four hiding spots: two hold treasure (shared by everyone who searches the same spot), one is empty and a
// ghost waits in the last. A lantern shows you where the ghost is; without one you search in the dark.
// (7 Dec 2026, Tom: rebuilt so nobody is ever out; the old version sent wrong answers to a basement mini-game. The
// questions also get harder as the night goes on.)
import { audPick, audMark, audQuiz, audQuizLine, audCount, audMine, audFav } from './aud.js';
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { freshOrder } from './cards.js';
import { LEVELS, usIdx, askedLast } from './ladder-bank.js';
import { winnerLine, topNames } from './say.js';

export const meta = {
  id: 'haunted',
  name: 'Haunted Quiz',
  min: 2,
  max: 10,
  blurb: 'A right answer lights your lantern. Then everyone searches the haunted house.',
};

export const QUESTIONS = [
  ['Which planet is known as the Red Planet?', ['Mars', 'Venus', 'Jupiter', 'Mercury']], ['How many legs does an insect have?', ['6', '8', '4', '10']],
  ['What is the largest ocean on Earth?', ['Pacific', 'Atlantic', 'Indian', 'Arctic']], ['What do bees make?', ['Honey', 'Milk', 'Silk', 'Wax paper']],
  ['Which animal is the tallest in the world?', ['Giraffe', 'Elephant', 'Camel', 'Moose']], ['What gas do plants take in from the air?', ['Carbon dioxide', 'Oxygen', 'Helium', 'Nitrogen']],
  ['How many continents are there?', ['7', '5', '6', '8']], ['What is the freezing point of water in Celsius?', ['0°', '32°', '10°', '-10°']],
  ['Which is the smallest planet in our solar system?', ['Mercury', 'Mars', 'Neptune', 'Venus']], ['What color do you get by mixing blue and yellow?', ['Green', 'Purple', 'Orange', 'Brown']],
  ['Which bird is a symbol of the United States?', ['Bald eagle', 'Turkey', 'Robin', 'Hawk']], ['What is the hardest natural substance?', ['Diamond', 'Gold', 'Iron', 'Granite']],
  ['How many sides does a hexagon have?', ['6', '5', '7', '8']], ['Which instrument has 88 keys?', ['Piano', 'Organ', 'Accordion', 'Harp']],
  ['In which country are the ancient pyramids of Giza?', ['Egypt', 'Mexico', 'Peru', 'Greece']],
  ['Which body part has the most bones?', ['Hands and wrists', 'Skull', 'Spine', 'Ribs']], ['What is the capital of Japan?', ['Tokyo', 'Kyoto', 'Osaka', 'Seoul']],
  ['How many hours are in two days?', ['48', '24', '36', '72']], ['Which is NOT a primary color of light?', ['Yellow', 'Red', 'Green', 'Blue']],
  ['What do caterpillars turn into?', ['Butterflies or moths', 'Beetles', 'Bees', 'Spiders']], ['What is the longest river in South America?', ['Amazon', 'Nile', 'Mississippi', 'Danube']],
  ['Which planet has the most famous rings?', ['Saturn', 'Earth', 'Mars', 'Neptune']], ['What is a baby kangaroo called?', ['Joey', 'Kit', 'Cub', 'Calf']],
  ['How many players are on a basketball court for one team?', ['5', '6', '7', '11']], ['Which ocean is between the U.S. and Europe?', ['Atlantic', 'Pacific', 'Indian', 'Southern']],
  ['What is the main ingredient in guacamole?', ['Avocado', 'Lime', 'Tomato', 'Pepper']], ['Which star is closest to Earth?', ['The Sun', 'Polaris', 'Sirius', 'Alpha Centauri']],
  ['What shape is a stop sign?', ['Octagon', 'Hexagon', 'Circle', 'Triangle']], ['Which animal is known for changing its color?', ['Chameleon', 'Iguana', 'Tortoise', 'Hedgehog']],
  ['How many minutes are in an hour and a half?', ['90', '60', '120', '100']], ['What is frozen water called?', ['Ice', 'Steam', 'Dew', 'Fog']],
  ['Which country is famous for the maple leaf flag?', ['Canada', 'USA', 'Sweden', 'Norway']], ['Who wrote "Romeo and Juliet"?', ['William Shakespeare', 'Charles Dickens', 'Mark Twain', 'Jane Austen']],
  ['Which is the largest desert in the world, counting cold deserts?', ['Antarctica', 'Sahara', 'Gobi', 'Kalahari']], ['How many strings does a standard guitar have?', ['6', '4', '5', '8']],
  ['What color do you get by mixing red and white?', ['Pink', 'Purple', 'Orange', 'Brown']], ['How many wheels does a tricycle have?', ['3', '2', '4', '1']],
  ['What is a baby dog called?', ['Puppy', 'Kitten', 'Cub', 'Calf']], ['How many days are in a week?', ['7', '5', '6', '10']],
  ['What is the opposite of north?', ['South', 'East', 'West', 'Up']], ['How many letters are in the English alphabet?', ['26', '24', '25', '28']],
  ['What do you call a shape with three sides?', ['Triangle', 'Square', 'Circle', 'Pentagon']], ['Which meal is usually eaten in the morning?', ['Breakfast', 'Dinner', 'Supper', 'Dessert']],
  ['What is the largest animal on Earth?', ['Blue whale', 'African elephant', 'Giraffe', 'Great white shark']], ['How many months are in a year?', ['12', '10', '11', '13']],
  ['What color is a school bus in the U.S.?', ['Yellow', 'Red', 'Blue', 'Green']], ['Which sport uses a bat, a ball and bases?', ['Baseball', 'Soccer', 'Tennis', 'Golf']],
  ['How many hours are in a day?', ['24', '12', '20', '30']], ['Which animal has a very long neck?', ['Giraffe', 'Zebra', 'Hippo', 'Kangaroo']],
  ['What is the fastest land animal?', ['Cheetah', 'Lion', 'Horse', 'Greyhound']], ['How many colors are in a rainbow?', ['7', '5', '6', '8']],
  ['What do you use to see the stars up close?', ['Telescope', 'Microscope', 'Stethoscope', 'Periscope']], ['In which direction does the Sun rise?', ['East', 'West', 'North', 'South']],
  ['What is the capital of Canada?', ['Ottawa', 'Toronto', 'Vancouver', 'Montreal']], ['How many bones are in the adult human body?', ['206', '186', '226', '306']],
  ['Which planet is known for its Great Red Spot?', ['Jupiter', 'Saturn', 'Mars', 'Neptune']], ['What is the largest country in the world by area?', ['Russia', 'Canada', 'China', 'United States']],
  ['Who was the first person to walk on the Moon?', ['Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'John Glenn']], ['How many stripes are on the U.S. flag?', ['13', '50', '12', '15']],
  ['What is the main language spoken in Egypt?', ['Arabic', 'Egyptian', 'Greek', 'Turkish']], ['How many degrees are in a right angle?', ['90', '45', '180', '360']],
  ['Which part of a plant makes most of its food from sunlight?', ['Leaves', 'Roots', 'Stem', 'Flowers']], ['What is the currency of Japan?', ['Yen', 'Won', 'Yuan', 'Ringgit']],
  ['Who wrote "A Christmas Carol"?', ['Charles Dickens', 'Mark Twain', 'Jane Austen', 'Oscar Wilde']], ['Which U.S. state is the largest by area?', ['Alaska', 'Texas', 'California', 'Montana']],
  ['How many players does a soccer team have on the field?', ['11', '9', '10', '12']], ['At sea level, water boils at what temperature in Fahrenheit?', ['212', '100', '180', '200']],
  ['Which gas do people breathe out more of than they breathe in?', ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium']], ['What is the capital of Italy?', ['Rome', 'Milan', 'Venice', 'Florence']],
  ['How many holes are in a standard round of golf?', ['18', '9', '12', '21']], ['Which famous ship sank on its first voyage in 1912?', ['Titanic', 'Lusitania', 'Britannic', 'Bismarck']],
  ['What is the largest planet in our solar system?', ['Jupiter', 'Saturn', 'Neptune', 'Earth']], ['How many zeros are in one million?', ['6', '5', '7', '9']],
  // 5 Dec, content depth run
  ['What is the tallest mountain on Earth?', ['Mount Everest', 'K2', 'Kilimanjaro', 'Mont Blanc']], ['Which is the largest living reptile?', ['Saltwater crocodile', 'Komodo dragon', 'Anaconda', 'Leatherback turtle']],
  ['How many strings does a violin have?', ['4', '6', '5', '3']], ['What is the capital of France?', ['Paris', 'Lyon', 'Nice', 'Marseille']],
  ['Which planet is closest to the Sun?', ['Mercury', 'Venus', 'Mars', 'Earth']], ['What do you call a scientist who studies fossils?', ['Paleontologist', 'Geologist', 'Botanist', 'Astronomer']],
  ['Which metal is liquid at room temperature?', ['Mercury', 'Iron', 'Silver', 'Tin']], ['What is the largest bone in the human body?', ['Thigh bone', 'Skull', 'Collarbone', 'Shin bone']],
  ['Which continent is the Sahara Desert on?', ['Africa', 'Asia', 'Australia', 'South America']], ['What is the name of the galaxy we live in?', ['The Milky Way', 'Andromeda', 'Orion', 'The Big Dipper']],
  ['Which animal can sleep standing up?', ['Horse', 'Dog', 'Cat', 'Rabbit']], ['Who painted the Mona Lisa?', ['Leonardo da Vinci', 'Pablo Picasso', 'Vincent van Gogh', 'Michelangelo']],
  // 19 Dec, review content batch: 97 more questions for Kids mode.
  ['How many legs does a spider have?', ['8', '6', '10', '4']],
  ['What is a baby cat called?', ['Kitten', 'Cub', 'Pup', 'Calf']],
  ['What is a baby cow called?', ['Calf', 'Foal', 'Kid', 'Lamb']],
  ['What is a baby horse called?', ['Foal', 'Calf', 'Joey', 'Chick']],
  ['What is a baby frog called?', ['Tadpole', 'Froglet egg', 'Minnow', 'Pup']],
  ['Which animal is known as the king of the jungle?', ['Lion', 'Tiger', 'Gorilla', 'Elephant']],
  ['What do pandas mostly eat?', ['Bamboo', 'Fish', 'Berries', 'Grass']],
  ['Which animal carries its house on its back?', ['Snail', 'Ant', 'Frog', 'Mouse']],
  ['How many arms does an octopus have?', ['8', '6', '10', '12']],
  ['Which bird is famous for not being able to fly and living in Antarctica?', ['Penguin', 'Ostrich', 'Puffin', 'Seagull']],
  ['Which is the largest bird alive today?', ['Ostrich', 'Eagle', 'Emu', 'Albatross']],
  ['What do you call a group of wolves?', ['Pack', 'Herd', 'Flock', 'School']],
  ['What do you call a group of fish?', ['School', 'Pack', 'Flock', 'Gang']],
  ['Which animal has black and white stripes?', ['Zebra', 'Tiger', 'Leopard', 'Panda']],
  ['Where does a bear sleep through the winter?', ['A den', 'A nest', 'A burrow in a tree', 'A cave of ice']],
  ['Which insect makes a buzzing sound and lives in a hive?', ['Bee', 'Ant', 'Beetle', 'Moth']],
  ['What color is a ripe banana?', ['Yellow', 'Green', 'Red', 'Orange']],
  ['Which fruit is known for keeping the doctor away?', ['Apple', 'Banana', 'Orange', 'Grape']],
  ['What vegetable is orange and good for your eyes, as the saying goes?', ['Carrot', 'Pumpkin', 'Sweet potato', 'Squash']],
  ['Which food comes from cows\' milk and is often yellow?', ['Cheese', 'Bread', 'Honey', 'Rice']],
  ['What is the main ingredient in french fries?', ['Potato', 'Corn', 'Rice', 'Flour']],
  ['Popcorn is made from which grain?', ['Corn', 'Wheat', 'Rice', 'Oats']],
  ['Which fruit has its seeds on the outside?', ['Strawberry', 'Apple', 'Kiwi', 'Grape']],
  ['What color are most leaves in summer?', ['Green', 'Red', 'Yellow', 'Brown']],
  ['Which season comes after winter?', ['Spring', 'Summer', 'Fall', 'Winter again']],
  ['How many days are in a leap year?', ['366', '365', '364', '367']],
  ['How many seconds are in a minute?', ['60', '100', '30', '90']],
  ['How many days are in a weekend?', ['2', '1', '3', '4']],
  ['How many sides does a square have?', ['4', '3', '5', '6']],
  ['How many sides does a pentagon have?', ['5', '6', '4', '8']],
  ['What shape has no corners?', ['Circle', 'Square', 'Triangle', 'Star']],
  ['What is 10 plus 10?', ['20', '100', '1010', '15']],
  ['What is half of 100?', ['50', '25', '10', '20']],
  ['How many cents are in a U.S. dollar?', ['100', '10', '50', '1,000']],
  ['How many eggs are in a dozen?', ['12', '10', '6', '20']],
  ['How many legs does a cow have?', ['4', '2', '6', '8']],
  ['What is the Moon mostly made of?', ['Rock', 'Cheese', 'Ice', 'Metal']],
  ['Which planet do we live on?', ['Earth', 'Mars', 'Venus', 'Jupiter']],
  ['How many planets are in our solar system?', ['8', '9', '7', '10']],
  ['What do astronauts wear in space?', ['Spacesuits', 'Raincoats', 'Wetsuits', 'Pajamas']],
  ['What is the name of the force that keeps us on the ground?', ['Gravity', 'Magnetism', 'Friction', 'Wind']],
  ['What do we call water falling from clouds?', ['Rain', 'Fog', 'Dew', 'Steam']],
  ['What is a very big, spinning windstorm called?', ['Tornado', 'Breeze', 'Drizzle', 'Hail']],
  ['What do you call frozen rain that falls as balls of ice?', ['Hail', 'Snow', 'Dew', 'Frost']],
  ['Which part of the body pumps blood?', ['Heart', 'Lungs', 'Stomach', 'Brain']],
  ['Which part of the body do you use to smell?', ['Nose', 'Ears', 'Eyes', 'Tongue']],
  ['How many teeth does an adult usually have, including wisdom teeth?', ['32', '20', '28', '40']],
  ['What do you breathe with?', ['Lungs', 'Heart', 'Liver', 'Kidneys']],
  ['What covers the outside of your body?', ['Skin', 'Bones', 'Muscle', 'Hair only']],
  ['Which is the largest organ of the human body?', ['Skin', 'Heart', 'Brain', 'Liver']],
  ['What color is the sky on a clear day?', ['Blue', 'Green', 'Purple', 'White']],
  ['What color do you get by mixing red and yellow?', ['Orange', 'Purple', 'Green', 'Brown']],
  ['What color do you get by mixing red and blue?', ['Purple', 'Green', 'Orange', 'Pink']],
  ['What color is a fire truck usually?', ['Red', 'Blue', 'Green', 'Yellow']],
  ['Which country has a red circle on a white flag?', ['Japan', 'China', 'Canada', 'Brazil']],
  ['In which country would you find the Eiffel Tower?', ['France', 'Italy', 'Spain', 'England']],
  ['Which country is home to kangaroos in the wild?', ['Australia', 'Brazil', 'Canada', 'India']],
  ['What is the biggest city in the United States by population?', ['New York City', 'Los Angeles', 'Chicago', 'Houston']],
  ['What is the capital of England?', ['London', 'Paris', 'Dublin', 'Berlin']],
  ['What is the capital of Spain?', ['Madrid', 'Barcelona', 'Lisbon', 'Rome']],
  ['Which country is shaped like a boot?', ['Italy', 'Greece', 'Spain', 'Chile']],
  ['Which is the largest ocean animal with a spout on its head?', ['Whale', 'Shark', 'Dolphin', 'Seal']],
  ['What do you call a house made of ice blocks?', ['Igloo', 'Hut', 'Tent', 'Cabin']],
  ['Which farm animal says \'oink\'?', ['Pig', 'Cow', 'Goat', 'Duck']],
  ['Which animal gives us wool?', ['Sheep', 'Cow', 'Pig', 'Horse']],
  ['What do chickens lay?', ['Eggs', 'Milk', 'Wool', 'Honey']],
  ['How many wheels does a bicycle have?', ['2', '3', '4', '1']],
  ['What do you call a person who flies a plane?', ['Pilot', 'Captain of the sea', 'Driver', 'Conductor']],
  ['Who delivers letters to your house?', ['Mail carrier', 'Chef', 'Firefighter', 'Dentist']],
  ['What does a thermometer measure?', ['Temperature', 'Weight', 'Time', 'Distance']],
  ['What do you use to measure how long something is?', ['Ruler', 'Scale', 'Clock', 'Thermometer']],
  ['Which tool do you use to cut paper?', ['Scissors', 'Hammer', 'Spoon', 'Stapler']],
  ['What do bees collect from flowers?', ['Nectar', 'Water', 'Leaves', 'Seeds']],
  ['What do plants need from the sky to grow?', ['Sunlight', 'Moonlight', 'Clouds', 'Stars']],
  ['What is the name of a scientist who studies the stars and planets?', ['Astronomer', 'Biologist', 'Geologist', 'Chemist']],
  ['Which instrument do you hit with sticks?', ['Drum', 'Flute', 'Violin', 'Trumpet']],
  ['Which instrument has black and white keys?', ['Piano', 'Guitar', 'Harp', 'Drum']],
  ['In which sport do you score a touchdown?', ['American football', 'Soccer', 'Basketball', 'Tennis']],
  ['Which sport is played at Wimbledon?', ['Tennis', 'Golf', 'Cricket', 'Rugby']],
  ['How many points is a basketball shot from far behind the line worth?', ['3', '2', '1', '4']],
  ['What do you call the person who referees a baseball game?', ['Umpire', 'Coach', 'Captain', 'Pitcher']],
  ['Which holiday is famous for pumpkins and costumes?', ['Halloween', 'Easter', 'Thanksgiving', 'Valentine\'s Day']],
  ['On which holiday do people often give heart-shaped cards?', ['Valentine\'s Day', 'Halloween', 'New Year\'s Day', 'Labor Day']],
  ['Which month has the fewest days?', ['February', 'April', 'June', 'November']],
  ['What comes after Thursday?', ['Friday', 'Wednesday', 'Saturday', 'Monday']],
  ['Which is the coldest continent?', ['Antarctica', 'Asia', 'Europe', 'North America']],
  ['What is the biggest continent?', ['Asia', 'Africa', 'Europe', 'Antarctica']],
  ['What do you call a mountain that can erupt?', ['Volcano', 'Hill', 'Valley', 'Canyon']],
  ['What do caterpillars mostly eat?', ['Leaves', 'Bugs', 'Seeds', 'Fish']],
  ['Which animal is the slowest, known for hanging in trees?', ['Sloth', 'Monkey', 'Koala', 'Bat']],
  ['Which animal is known for its very long trunk?', ['Elephant', 'Giraffe', 'Rhino', 'Hippo']],
  ['What sound does an owl make?', ['Hoot', 'Moo', 'Neigh', 'Quack']],
  ['Which nocturnal animal flies and hangs upside down to sleep?', ['Bat', 'Owl', 'Moth', 'Squirrel']],
  ['Which sea creature has a hard shell and walks sideways?', ['Crab', 'Lobster', 'Shrimp', 'Starfish']],
  ['How many points does a typical star shape have when kids draw one?', ['5', '4', '6', '8']],
  ['Which way does a compass needle point?', ['North', 'South', 'East', 'West']],
  ['What do you call the line that circles the middle of the Earth?', ['The equator', 'The horizon', 'The prime meridian', 'The tropic line']],
];
// Phones with an older copy fetch the TV's (js/games/lazy.js): phones wait for the TV's search reveal (8 Dec).
export const REV = '2026-12-08-settle';
export const PER_GAME = 8;
export const TIMES = { question: 20000, reveal: 7000, search: 16000, searchReveal: 9000, settle: 5200 };   // settle: the TV has opened the last spot
export const SPOTS = 4;
export const LOOT = { big: 300, small: 150, ghost: 100 };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// The rooms of the house, each with four places to look. The Attic is always the last room and pays double.
export const ROOMS = [
  ['The Front Hall', [['🧥', 'Coat rack'], ['🕰️', 'Grandfather clock'], ['☂️', 'Umbrella stand'], ['🛡️', 'Suit of armor']]],
  ['The Library', [['📚', 'Bookshelf'], ['🌍', 'Old globe'], ['✒️', 'Writing desk'], ['🔥', 'Fireplace']]],
  ['The Kitchen', [['🍲', 'Soup pot'], ['🍞', 'Bread box'], ['🍵', 'Teapot'], ['🍽️', 'China cabinet']]],
  ['The Music Room', [['🎹', 'Piano'], ['🎻', 'Violin case'], ['📻', 'Old radio'], ['🥁', 'Drum']]],
  ['The Nursery', [['🧸', 'Toy chest'], ['🎶', 'Music box'], ['🐴', 'Rocking horse'], ['🏠', 'Dollhouse']]],
  ['The Study', [['🔐', 'Safe'], ['🖼️', 'Painting'], ['🔭', 'Telescope'], ['🏆', 'Trophy shelf']]],
  ['The Garden', [['🌹', 'Rose bush'], ['🎃', 'Pumpkin patch'], ['🐝', 'Beehive'], ['🐦', 'Birdhouse']]],
  ['The Dining Room', [['🕯️', 'Candlestick'], ['🎂', 'Cake stand'], ['🥣', 'Punch bowl'], ['💡', 'Chandelier']]],
  ['The Laundry', [['🧺', 'Laundry basket'], ['🛁', 'Washtub'], ['🧦', 'Sock drawer'], ['🧹', 'Broom cupboard']]],
  ['The Attic', [['🧳', 'Old trunk'], ['🎩', 'Hat box'], ['👗', 'Dress-up rack'], ['✉️', 'Box of letters']]],
];
const ATTIC = ROOMS.length - 1;

// Questions only someone who grew up in the U.S. is likely to know: left out with Settings -> U.S. questions (5 Dec).
export const US_ONLY = new Set(['Which bird is a symbol of the United States?', 'Which ocean is between the U.S. and Europe?', 'What color is a school bus in the U.S.?', 'How many stripes are on the U.S. flag?', 'Which U.S. state is the largest by area?', 'At sea level, water boils at what temperature in Fahrenheit?']);
// Harder as the night goes on (Tom, 6 Dec: "the questions should also be somewhat harder"): the shared quiz bank's
// levels (js/games/ladder-bank.js; 0 = a child knows it … 4 = expert), one per round. With children in the room it
// starts a level lower. Settings -> Kids keeps the house's own easy list (QUESTIONS above) for the whole game.
export const PLAN = { 8: [1, 1, 1, 2, 2, 2, 3, 3], 5: [1, 2, 2, 3, 3] }, PLAN_KIDS = { 8: [0, 0, 1, 1, 1, 2, 2, 2], 5: [0, 1, 1, 2, 2] };
// What this game is asking right now, for the TV's shared "already asked" memory (js/tv.js noteAsked).
export const askedNow = s => s?.asking || null;

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const n = opts.short ? 5 : PER_GAME;   // Short (6 Dec): five questions
  let qs, seenIdx = prev?.seenIdx || [];
  if (opts.kidsOn) {
    // No question comes back until most of the list has been asked on this TV (seenIdx is kept by the TV between games).
    const fo = freshOrder(QUESTIONS.length, prev, PER_GAME, rnd), ok = i => !opts.noUS || !US_ONLY.has(QUESTIONS[i][0]);
    const own = fo.order.filter(ok).slice(0, n);
    qs = own.map(i => [-1, i]); seenIdx = [...new Set([...fo.seenIdx.slice(0, -PER_GAME), ...own])];
  } else {
    const plan = (opts.kids?.length ? PLAN_KIDS : PLAN)[n], decks = {}, last = new Set((prev?.game === 'haunted' && prev.usedQ || []).map(String));
    qs = plan.map(lv => {
      // not the ones the shared bank's other games asked lately on this TV, nor the ones the last Haunted Quiz used
      decks[lv] ||= (d => [...d.filter(i => !last.has(lv + ',' + i)), ...d.filter(i => last.has(lv + ',' + i))])(askedLast(shuffle(usIdx(LEVELS[lv], opts.noUS), rnd), i => LEVELS[lv][i][0], opts.asked));
      return [lv, decks[lv].shift()];
    });
  }
  const rooms = [...shuffle(ROOMS.map((_, i) => i).filter(i => i !== ATTIC), rnd).slice(0, n - 1), ATTIC];
  const s = { game: 'haunted', seenIdx, usedQ: qs.filter(q => q[0] >= 0), players: players.map(p => ({ pid: p.pid, name: p.name })), qs, rooms, q: 0, round: 0, scores: {}, frights: {}, answers: {}, lantern: {}, search: null };
  s.players.forEach(p => { s.scores[p.pid] = 0; s.frights[p.pid] = 0; });
  ask(s, Date.now(), rnd);
  return s;
}
// [question, [right, wrong, wrong, wrong]] whichever list it came from.
const Q = s => { const [lv, i] = s.qs[s.q]; if (lv < 0) return QUESTIONS[i]; const [q, ...o] = LEVELS[lv][i]; return [q, o]; };
function ask(s, now, rnd) {
  s.order = shuffle([0, 1, 2, 3], rnd);   // option 0 is always the right one in the bank
  s.answers = {}; s.lantern = {}; s.search = null; s.asking = Q(s)[0];
  s.phase = 'question'; s.round++; s.deadline = now + TIMES.question;
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const lastRoom = s => s.q === s.qs.length - 1;
const mult = s => (lastRoom(s) ? 2 : 1);

function reveal(s, now) {
  audMark(s, 'h' + s.q, s.order.indexOf(0));
  for (const p of s.players) {
    const a = s.answers[p.pid];
    if (a !== undefined && s.order[a] === 0) { s.lantern[p.pid] = true; s.scores[p.pid] += 100 + (s.fast?.[p.pid] || 0); }
  }
  { const by = {}; for (const p of s.players) { const a = s.answers[p.pid]; if (a !== undefined) (by[s.order[a]] ||= []).push(p.pid); }   // for the highlight reel
    const [q, o] = Q(s), ok = by[0] || [], fell = Object.entries(by).filter(([k]) => k !== '0').sort((a, b) => b[1].length - a[1].length)[0];
    if (fell) (s.reel ||= []).push({ q, a: o[0], ok, wrong: o[+fell[0]], fell: fell[1] }); }
  s.phase = 'reveal'; s.round++; s.deadline = now + TIMES.reveal;
}

// Everyone searches the room at once. hold[i] is what spot i hides.
function toSearch(s, now, rnd) {
  s.search = { room: s.rooms[s.q], hold: shuffle(['big', 'small', 'dust', 'ghost'], rnd), picks: {}, out: null };
  s.phase = 'search'; s.round++; s.deadline = now + TIMES.search;
}
function endSearch(s, now) {
  const b = s.search, m = mult(s), out = {};
  b.before = { ...s.scores };
  for (let i = 0; i < SPOTS; i++) {
    const who = s.players.filter(p => b.picks[p.pid] === i).map(p => p.pid), kind = b.hold[i];
    // treasure is shared by everyone at the same spot (to the nearest 10); the ghost scares every one of them
    const each = kind === 'big' || kind === 'small' ? (who.length ? Math.ceil(LOOT[kind] * m / who.length / 10) * 10 : 0) : 0;
    for (const pid of who) {
      if (kind === 'ghost') { const lose = Math.min(s.scores[pid], LOOT.ghost * m); s.scores[pid] -= lose; s.frights[pid]++; out[pid] = { spot: i, kind, pts: -lose }; }
      else { s.scores[pid] += each; out[pid] = { spot: i, kind, pts: each }; }
    }
  }
  b.out = out;
  // Phones keep what was found to themselves until the TV has opened every spot (the ghost's last).
  s.settled = false; s.settleAt = now + TIMES.settle;
  s.phase = 'searchReveal'; s.round++; s.deadline = now + TIMES.searchReveal;
}
function next(s, now, rnd) {
  s.q++;
  if (s.q >= s.qs.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  ask(s, now, rnd);
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || s.scores[pid] === undefined) return s;
  if (s.phase === 'question' && a.type === 'answer' && [0, 1, 2, 3].includes(a.i) && s.answers[pid] === undefined) {
    s.answers[pid] = a.i;
    s.fast = s.fast || {};
    s.fast[pid] = Math.max(0, Math.round((s.deadline - now) / 400));   // up to 50 bonus for speed
    if (s.players.every(p => s.answers[p.pid] !== undefined)) reveal(s, now);
  } else if (s.phase === 'search' && a.type === 'pick' && s.search.picks[pid] === undefined && Number.isInteger(Number(a.v)) && Number(a.v) >= 0 && Number(a.v) < SPOTS) {
    s.search.picks[pid] = Number(a.v);
    if (s.players.every(p => s.search.picks[p.pid] !== undefined)) endSearch(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'question') reveal(s, now);
  else if (s.phase === 'reveal') toSearch(s, now, rnd);
  else if (s.phase === 'search') endSearch(s, now);
  else if (s.phase === 'searchReveal') next(s, now, rnd);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'searchReveal' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const lit = s => s.players.filter(p => s.lantern[p.pid]).length;
const spooked = s => Object.values(s.search?.out || {}).filter(o => o.kind === 'ghost').length;
export function narration(s) {
  if (s.phase === 'question') return `${s.q === 0 ? 'Welcome to the haunted house. A right answer lights your lantern. Then everybody searches a room. ' : ''}${Q(s)[0]}`;
  if (s.phase === 'reveal') return `The answer is ${Q(s)[1][0]}. ${lit(s) === s.players.length ? 'Lanterns for everyone.' : lit(s) ? 'Lanterns for some. The rest go in blind.' : 'No lanterns. Everyone goes in blind.'}`;
  if (s.phase === 'search') return `${ROOMS[s.search.room][0]}. ${lastRoom(s) ? 'Everything up here is worth double. ' : ''}Pick a spot to search.`;
  if (s.phase === 'searchReveal') return spooked(s) ? 'Boo! Somebody found the ghost.' : 'Nobody found the ghost. This time.';
  if (s.phase === 'over') return `The night is over. ${topNames(ranking(s)).length > 1 ? 'A tie.' : 'A winner.'}`;   // recorded in the night voice; a name would be silent
  return '';
}
export function cue(s) {
  if (s.phase === 'question') return { sound: 'join', wait: 500, title: s.q === 0 ? 'Haunted Quiz' : `Question ${s.q + 1}`, tone: 'night', ambient: s.q === 0 ? 'crickets' : null };
  if (s.phase === 'reveal') return { sound: lit(s) ? 'safe' : 'death', wait: 500 };
  if (s.phase === 'search') return { sound: 'night', wait: 1500, title: ROOMS[s.search.room][0], sub: lastRoom(s) ? 'Everything is worth double' : 'Pick a spot to search', tone: 'night' };
  if (s.phase === 'searchReveal') return { sound: 'night', wait: 5200 };   // the line comes once the last spot (the ghost's) has opened
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Dawn breaks', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'question' && v.mine === null) return { type: 'answer', i: rnd() < 0.65 && v._r !== undefined ? v._r : Math.floor(rnd() * 4) };
  if (v.phase === 'search' && v.picked === null) { const ok = [0, 1, 2, 3].filter(i => i !== v.ghostAt); return { type: 'pick', v: ok[Math.floor(rnd() * ok.length)] }; }
  return null;
}

// The order the spots open in on the TV: the empty one, the small treasure, the big one, and the ghost last.
const OPEN = ['dust', 'small', 'big', 'ghost'];
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, q: s.q + 1, of: s.qs.length, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (['question', 'reveal'].includes(s.phase)) { v.question = Q(s)[0]; v.opts = s.order.map(i => Q(s)[1][i]); v.n = Object.keys(s.answers).length; v.total = s.players.length; }
  if (s.phase === 'reveal') { v.right = s.order.indexOf(0); v.lit = s.players.filter(p => s.lantern[p.pid]).map(p => p.name); v.dark = s.players.filter(p => !s.lantern[p.pid]).map(p => p.name); v.picks = v.opts.map((_, i) => s.players.filter(p => s.answers[p.pid] === i).map(p => p.name)); }
  if (['search', 'searchReveal'].includes(s.phase)) { const b = s.search; v.room = ROOMS[b.room][0]; v.spots = ROOMS[b.room][1]; v.double = lastRoom(s); v.done = Object.keys(b.picks).length; v.total = s.players.length; v.lit = s.players.filter(p => s.lantern[p.pid]).map(p => p.name); }
  if (s.phase === 'searchReveal') { const b = s.search; v.hold = b.hold; v.who = b.hold.map((_, i) => s.players.filter(p => b.picks[p.pid] === i).map(p => ({ name: p.name, pts: b.out[p.pid].pts }))); v.frozen = s.players.filter(p => b.picks[p.pid] === undefined).map(p => p.name); }
  return v;
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, score: s.scores[pid] };
  if (s.phase === 'question') { v.opts = s.order.map(i => Q(s)[1][i]); v.mine = s.answers[pid] ?? null; if (String(pid).startsWith('bot-')) v._r = s.order.indexOf(0); }
  if (s.phase === 'reveal') { v.right = !!s.lantern[pid]; }
  if (s.phase === 'search') { const b = s.search; v.room = ROOMS[b.room][0]; v.spots = ROOMS[b.room][1]; v.double = lastRoom(s); v.picked = b.picks[pid] ?? null; v.lantern = !!s.lantern[pid]; if (v.lantern) v.ghostAt = b.hold.indexOf('ghost'); }   // only a lantern shows the ghost
  if (s.phase === 'searchReveal') { const b = s.search, o = b.out[pid]; if (!s.settled) { v.wait = true; v.score = b.before?.[pid] ?? v.score; } else v.out = o ? { kind: o.kind, pts: o.pts, spot: ROOMS[b.room][1][o.spot][1] } : null; }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; }
  return v;
}

const LETTERS = ['A', 'B', 'C', 'D'];
const INSIDE = { big: ['💰', 'Treasure!'], small: ['💍', 'A gold ring'], dust: ['🕸️', 'Just dust'], ghost: ['👻', 'BOO!'] };
const face = n => `<i class="lchip" data-face="${esc(n)}"></i>`;
export function renderTV(v, el) {
  document.body.classList.toggle('night', true);
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">${v.phase === 'search' || v.phase === 'searchReveal' ? `Room ${Math.min(v.q, v.of)} of ${v.of}${v.double ? ' · <b>everything double</b>' : ''}` : `Question ${Math.min(v.q, v.of)} of ${v.of}`}</p>`;
  if (v.phase === 'question' || v.phase === 'reveal') h += `<div class="cq">${esc(v.question)}</div><div class="hqopts">${v.opts.map((o, i) => `<div class="hqopt ${v.phase === 'reveal' ? (i === v.right ? 'right' : 'wrong') : ''}" style="animation-delay:${i * 0.1}s"><b>${LETTERS[i]}</b>${esc(o)}${v.picks ? `<small>${v.picks[i].map(esc).join(', ')}</small>` : ''}</div>`).join('')}</div>${v.phase === 'question' ? `<p class="muted center">${v.n} of ${v.total} answered <span class="clock">${v.left}</span></p>` : `<p class="say center hqlit">${v.lit.length ? `🏮 Lanterns lit: <b>${v.lit.map(esc).join(', ')}</b>` : 'No lanterns this time.'}${v.dark.length && v.lit.length ? `<br><span class="muted">In the dark: ${v.dark.map(esc).join(', ')}</span>` : ''}</p><button class="btn" data-host="next">Into the house</button>`}`;
  if (v.phase === 'search') h += `<h2 class="hroom">${esc(v.room)}</h2><p class="say center">Everyone: pick a spot to search on your phone. Share a spot, share the treasure. A ghost hides in one of them…</p><div class="hspots">${v.spots.map(([e, n]) => `<div class="hspot"><i>${e}</i><b>${esc(n)}</b></div>`).join('')}</div><p class="muted center">${v.done} of ${v.total} are searching <span class="clock">${v.left}</span>${v.lit.length ? ` · 🏮 ${v.lit.map(esc).join(', ')}` : ''}</p>`;
  if (v.phase === 'searchReveal') {
    const beat = k => 1 + OPEN.indexOf(k);
    h += `<h2 class="hroom">${esc(v.room)}</h2><div class="hspots open">${v.spots.map(([e, n], i) => { const k = v.hold[i], w = v.who[i]; return `<div class="hspot k-${k}" data-beat="${beat(k)}" data-beat-class="shown"><i>${e}</i><b>${esc(n)}</b><div class="hsin"><i>${INSIDE[k][0]}</i><em>${INSIDE[k][1]}</em><div class="hswho">${w.length ? w.map(x => `<span>${face(x.name)}<small>${esc(x.name)}</small>${x.pts ? `<u class="${x.pts < 0 ? 'neg' : ''}">${x.pts > 0 ? '+' : '−'}${Math.abs(x.pts)}</u>` : ''}</span>`).join('') : '<em class="hsnone">Nobody looked</em>'}</div></div></div>`; }).join('')}</div>${v.frozen.length ? `<p class="muted center">Too scared to look: ${v.frozen.map(esc).join(', ')}</p>` : ''}<button class="btn" data-host="next">${v.q >= v.of ? 'Final scores' : 'Next question'}</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel hqpanel">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = `<p class="muted">${v.score} point${v.score === 1 ? '' : 's'}</p>`;
  if (v.phase === 'question') h += v.mine !== null ? '<h2>Locked in!</h2>' : `<div class="hqbtns">${v.opts.map((o, i) => `<button class="hqbtn" data-i="${i}"><b>${LETTERS[i]}</b>${esc(o)}</button>`).join('')}</div>`;
  else if (v.phase === 'reveal') h += `<h2 class="${v.right ? 'win' : 'lose'}">${v.right ? '🏮 Correct! Your lantern is lit.' : 'Wrong. No lantern for you.'}</h2><p class="say">${v.right ? 'It will show you where the ghost is hiding.' : 'You search the next room in the dark.'}</p>`;
  else if (v.phase === 'search' && v.picked === null) h += `<h2>${esc(v.room)}</h2><p class="say">${v.lantern ? `🏮 Your lantern shows a ghost in the <b>${esc(v.spots[v.ghostAt][1])}</b>. Search somewhere else!` : 'No lantern: you can\'t see where the ghost is.'}${v.double ? ' Everything is worth double.' : ''}</p><div class="hqbtns hsbtns">${v.spots.map(([e, n], i) => `<button class="hqbtn ${i === v.ghostAt ? 'hsghost' : ''}" data-v="${i}" ${i === v.ghostAt ? 'disabled' : ''}><b>${i === v.ghostAt ? '👻' : e}</b>${esc(n)}</button>`).join('')}</div>`;
  else if (v.phase === 'search') h += `<h2>Searching the ${esc(v.spots[v.picked][1].toLowerCase())}…</h2><p class="say">Watch the TV.</p>`;
  else if (v.phase === 'searchReveal') h += v.wait ? '<h2>Watch the TV…</h2><p class="say">The spots are opening.</p>' : !v.out ? '<h2>You stayed in the doorway.</h2><p class="say">Nothing found, nothing lost.</p>' : v.out.kind === 'ghost' ? `<h2 class="lose">👻 BOO!</h2><p class="say">The ghost was in the ${esc(v.out.spot.toLowerCase())}.${v.out.pts ? ` You dropped ${-v.out.pts} points.` : ''}</p>` : v.out.pts ? `<h2 class="win">💰 +${v.out.pts}</h2><p class="say">Treasure in the ${esc(v.out.spot.toLowerCase())}.</p>` : `<h2>🕸️ Just dust</h2><p class="say">Nothing in the ${esc(v.out.spot.toLowerCase())}.</p>`;
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : `You came #${v.place}${v.tied ? ' (tied)' : ''}`}</h2>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => send({ type: 'answer', i: Number(b.dataset.i) })));
  el.querySelectorAll('[data-v]:not([disabled])').forEach(b => (b.onclick = () => send({ type: 'pick', v: Number(b.dataset.v) })));
}

// The audience answers along (5 Dec, review item 31); they don't search the house.
export function audienceView(s, pid) { return ['question', 'reveal'].includes(s.phase) && s.order ? audQuiz(s, 'h' + s.q, pid, Q(s)[0], s.order.map(i => Q(s)[1][i]), s.phase === 'question') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'question' && a?.type === 'aud' && [0, 1, 2, 3].includes(Number(a.pick))) audPick(s, 'h' + s.q, pid, Number(a.pick)); }
export function audienceTv(s) { return s.phase === 'question' ? `Audience: play along on your phones${audCount(s, 'h' + s.q) ? ` (${audCount(s, 'h' + s.q)} in)` : ''}` : s.phase === 'reveal' ? audQuizLine(s, 'h' + s.q) : ''; }

// The highlight reel (js/reel.js): the wrong answer most of the room fell for, then the question the fewest players knew.
export function reelPicks(s) {
  const all = s.reel || [], fell = all.filter(x => x.fell.length > 1).sort((a, b) => b.fell.length - a.fell.length)[0], knew = all.filter(x => x !== fell && x.ok.length).sort((a, b) => a.ok.length - b.ok.length)[0];
  return [fell && { kind: 'fell', ...fell }, knew && { kind: 'knew', ...knew }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'fell' ? quote({ kick: 'The room walked right into it', ask: x.q, text: x.wrong, tone: 'false', mid: 'Wrong!', crowd: x.fell.map(N), mood: 'sad', foot: `It was ${x.a}`, ms: 5400 })
    : quote({ kick: x.ok.length === 1 ? `Only ${N(x.ok[0])} knew` : 'Not many knew this one', ask: x.q, text: x.a, tone: 'true', mid: 'Right!', crowd: x.ok.map(N), foot: x.ok.length === 1 ? 'Everyone else was in the dark' : `${x.ok.length} players knew`, end: 'cheer', ms: 5400 }));
}
