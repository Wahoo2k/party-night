// Don't Say It (once called Taboo Talk; renamed because the old name used another company's trademark): two teams. The clue-giver describes the word on their phone without saying any of the
// forbidden words; their team shouts guesses. The other team watches the card and can buzz a slip.
import { esc } from '../ui.js';
import { isRude } from '../names.js';
import { typedMatch, logTyped, callLine, settleCall, callHtml, wireCall, callResultHtml, typeHtml, wireType, tickerHtml } from './watch.js';

export const meta = {
  id: 'taboo',
  teams: true,   // players choose their side on the join screen
  name: "Don't Say It",
  min: 4,
  max: 16,
  blurb: 'Describe the word without saying the forbidden ones.',
};

export const CARDS = [
  ['Pizza', 'cheese', 'slice', 'pepperoni', 'Italian'], ['Beach', 'sand', 'ocean', 'waves', 'sun'], ['Birthday', 'cake', 'party', 'candles', 'presents'],
  ['Dog', 'bark', 'pet', 'puppy', 'cat'], ['Snowman', 'snow', 'carrot', 'winter', 'build'], ['Teacher', 'school', 'class', 'student', 'homework'],
  ['Basketball', 'hoop', 'dribble', 'court', 'NBA'], ['Rainbow', 'colors', 'rain', 'sky', 'arc'], ['Pirate', 'ship', 'treasure', 'parrot', 'captain'],
  ['Moon', 'night', 'sky', 'space', 'full'], ['Pancake', 'syrup', 'breakfast', 'flip', 'batter'], ['Dentist', 'teeth', 'cavity', 'drill', 'floss'],
  ['Airplane', 'fly', 'pilot', 'airport', 'wings'], ['Vampire', 'blood', 'bite', 'Dracula', 'fangs'], ['Popcorn', 'movie', 'butter', 'pop', 'kernel'],
  ['Library', 'books', 'quiet', 'read', 'borrow'], ['Tornado', 'wind', 'storm', 'twister', 'Kansas'], ['Guitar', 'strings', 'play', 'music', 'rock'],
  ['Penguin', 'bird', 'ice', 'Antarctica', 'tuxedo'], ['Camping', 'tent', 'fire', 'outdoors', 'marshmallow'], ['Superhero', 'cape', 'powers', 'save', 'villain'],
  ['Volcano', 'lava', 'erupt', 'mountain', 'hot'], ['Thanksgiving', 'turkey', 'November', 'pie', 'thankful'], ['Halloween', 'costume', 'candy', 'October', 'pumpkin'],
  ['Toothbrush', 'teeth', 'brush', 'paste', 'morning'], ['Elephant', 'trunk', 'big', 'gray', 'ears'], ['Zoo', 'animals', 'cage', 'visit', 'keeper'],
  ['Rocket', 'space', 'launch', 'NASA', 'fly'], ['Cookie', 'chocolate chip', 'bake', 'sweet', 'jar'], ['Soccer', 'ball', 'kick', 'goal', 'field'],
  ['Ice cream', 'cone', 'cold', 'scoop', 'flavor'], ['Doctor', 'hospital', 'sick', 'nurse', 'medicine'], ['Alarm clock', 'wake', 'morning', 'ring', 'snooze'],
  ['Swimming pool', 'water', 'swim', 'dive', 'lifeguard'], ['Grandma', 'grandmother', 'old', 'family', 'cookies'], ['Bicycle', 'pedal', 'wheels', 'ride', 'bike'],
  ['Spider', 'web', 'legs', 'eight', 'bug'], ['Hamburger', 'bun', 'beef', 'grill', 'fries'], ['Castle', 'king', 'queen', 'princess', 'moat'],
  ['Magician', 'magic', 'trick', 'rabbit', 'wand'], ['Fireworks', 'July', 'boom', 'sky', 'colors'], ['Sunglasses', 'sun', 'eyes', 'wear', 'shades'],
  ['Umbrella', 'rain', 'wet', 'open', 'cover'], ['Robot', 'machine', 'metal', 'beep', 'computer'], ['Shark', 'teeth', 'ocean', 'fish', 'fin'],
  ['Chocolate', 'candy', 'sweet', 'brown', 'cocoa'], ['Train', 'tracks', 'choo', 'station', 'ride'], ['Homework', 'school', 'teacher', 'study', 'assignment'],
  ['Mirror', 'reflection', 'look', 'glass', 'see'], ['Cereal', 'milk', 'breakfast', 'bowl', 'spoon'], ['Football', 'ball', 'touchdown', 'quarterback', 'NFL'],
  ['Kangaroo', 'hop', 'pouch', 'Australia', 'joey'], ['Christmas', 'Santa', 'December', 'tree', 'presents'], ['Pumpkin', 'orange', 'Halloween', 'pie', 'carve'],
  ['Bubble', 'soap', 'blow', 'pop', 'bath'], ['Cowboy', 'horse', 'hat', 'ranch', 'Western'], ['Telephone', 'call', 'ring', 'talk', 'phone'],
  ['Bee', 'honey', 'sting', 'buzz', 'hive'], ['Pajamas', 'sleep', 'bed', 'night', 'wear'], ['Wedding', 'marry', 'bride', 'groom', 'ring'],
  ["Giraffe", "neck", "tall", "Africa", "spots"], ["Spaghetti", "pasta", "noodles", "sauce", "Italian"], ["Snow", "white", "cold", "winter", "flake"],
  ["Sandwich", "bread", "lunch", "meat", "peanut butter"], ["Dragon", "fire", "wings", "knight", "breathe"], ["Astronaut", "space", "rocket", "moon", "NASA"],
  ["Banana", "yellow", "fruit", "monkey", "peel"], ["Firefighter", "fire", "truck", "hose", "rescue"], ["Thunder", "lightning", "storm", "loud", "rain"],
  ["Butterfly", "wings", "caterpillar", "fly", "insect"], ["Bedtime", "sleep", "night", "pajamas", "story"], ["Skateboard", "wheels", "ride", "tricks", "ramp"],
  ["Zebra", "stripes", "horse", "black", "white"], ["Jellyfish", "sting", "ocean", "tentacles", "float"], ["Toaster", "bread", "kitchen", "pop", "burn"],
  ["Mailbox", "letter", "post", "deliver", "stamp"], ["Scarecrow", "crows", "farm", "straw", "field"], ["Treasure", "pirate", "gold", "chest", "map"],
  ["Waterfall", "river", "cliff", "falls", "Niagara"], ["Marshmallow", "campfire", "white", "s'more", "roast"], ["Dinosaur", "extinct", "T-rex", "fossil", "Jurassic"],
  ["Lighthouse", "ships", "beam", "coast", "tower"], ["Popsicle", "frozen", "stick", "summer", "lick"], ["Parachute", "jump", "plane", "sky", "fall"],
  ["Mosquito", "bite", "itch", "bug", "buzz"], ["Trampoline", "jump", "bounce", "backyard", "flip"], ["Piano", "keys", "music", "play", "black"],
  ["Kite", "fly", "wind", "string", "sky"], ["Recess", "school", "playground", "break", "play"], ["Octopus", "eight", "arms", "ocean", "ink"],
  ["Vacation", "trip", "travel", "beach", "holiday"], ["Backpack", "school", "carry", "bag", "books"], ["Mountain", "climb", "high", "peak", "hill"],
  ["Movie theater", "film", "popcorn", "screen", "tickets"], ["Hiccup", "breath", "scare", "sound", "drink"], ["Sunburn", "skin", "red", "sunscreen", "beach"],
  ["Yawn", "tired", "mouth", "sleepy", "open"], ["Mermaid", "tail", "sea", "Ariel", "fish"], ["Garage", "car", "park", "door", "house"],
  ["Lemonade", "drink", "sour", "stand", "sugar"], ["Detective", "mystery", "clue", "solve", "Sherlock"], ["Rollercoaster", "ride", "park", "loop", "scream"],
  ["Sneeze", "nose", "achoo", "tissue", "bless"], ["Karate", "kick", "belt", "martial", "chop"], ["Igloo", "ice", "snow", "house", "Arctic"],
  ["Tooth Fairy", "pillow", "money", "lose", "night"], ["Popstar", "sing", "famous", "concert", "music"], ["Surfboard", "waves", "ocean", "ride", "beach"],
  ["Window", "glass", "open", "look", "house"],
  // 5 Dec, content depth run
  ['Coffee', 'drink', 'morning', 'caffeine', 'cup'], ['Passport', 'travel', 'country', 'airport', 'stamp'], ['Elevator', 'floor', 'button', 'up', 'lift'],
  ['Sunrise', 'morning', 'east', 'dawn', 'sky'], ['Dishwasher', 'plates', 'clean', 'kitchen', 'machine'], ['Lifeguard', 'pool', 'swim', 'whistle', 'save'],
  ['Wallet', 'money', 'cards', 'pocket', 'leather'], ['Haircut', 'scissors', 'barber', 'salon', 'trim'], ['Traffic', 'cars', 'jam', 'road', 'rush hour'],
  ['Selfie', 'photo', 'phone', 'camera', 'yourself'], ['Password', 'secret', 'login', 'computer', 'remember'], ['Sandcastle', 'beach', 'bucket', 'build', 'shovel'],
  ['Carousel', 'horses', 'ride', 'spin', 'fair'], ['Hammock', 'swing', 'trees', 'nap', 'rope'], ['Fridge', 'cold', 'food', 'kitchen', 'door'],
  ['Remote', 'TV', 'channel', 'buttons', 'control'], ['Receipt', 'store', 'paper', 'buy', 'total'], ['Blanket', 'warm', 'bed', 'cover', 'cozy'],
  ['Chimney', 'smoke', 'roof', 'Santa', 'fireplace'], ['Skeleton', 'bones', 'body', 'Halloween', 'skull'], ['Wizard', 'magic', 'wand', 'spell', 'hat'],
  ['Juggler', 'balls', 'circus', 'throw', 'catch'], ['Ketchup', 'tomato', 'fries', 'red', 'bottle'], ['Honey', 'bee', 'sweet', 'sticky', 'jar'],
  ['Avocado', 'green', 'toast', 'guacamole', 'pit'], ['Cactus', 'desert', 'spikes', 'plant', 'prickly'], ['Compass', 'north', 'direction', 'needle', 'map'],
  ['Anchor', 'ship', 'boat', 'heavy', 'chain'], ['Submarine', 'underwater', 'ship', 'yellow', 'periscope'], ['Telescope', 'stars', 'look', 'space', 'lens'],
  ['Camel', 'desert', 'hump', 'sand', 'ride'], ['Flamingo', 'pink', 'bird', 'leg', 'stand'], ['Hedgehog', 'spikes', 'small', 'ball', 'prickly'],
  ['Parrot', 'bird', 'talk', 'pirate', 'repeat'], ['Koala', 'Australia', 'bear', 'eucalyptus', 'tree'], ['Sloth', 'slow', 'tree', 'lazy', 'hang'],
  ['Beaver', 'dam', 'teeth', 'wood', 'tail'], ['Peacock', 'feathers', 'bird', 'colorful', 'tail'], ['Owl', 'night', 'bird', 'hoot', 'wise'],
  ['Dolphin', 'ocean', 'smart', 'jump', 'fin'], ['Lobster', 'claws', 'red', 'seafood', 'ocean'], ['Squirrel', 'nuts', 'tree', 'tail', 'acorn'],
  ['Hamster', 'wheel', 'pet', 'cage', 'small'], ['Goldfish', 'bowl', 'pet', 'orange', 'swim'], ['Chopsticks', 'eat', 'sushi', 'sticks', 'two'],
  ['Blender', 'smoothie', 'kitchen', 'mix', 'blades'], ['Microwave', 'heat', 'kitchen', 'popcorn', 'minute'], ['Doorbell', 'ring', 'door', 'visitor', 'button'],
  ['Stapler', 'paper', 'office', 'staples', 'press'], ['Calculator', 'numbers', 'math', 'buttons', 'add'], ['Dictionary', 'words', 'meaning', 'book', 'spell'],
  ['Newspaper', 'news', 'read', 'paper', 'headline'], ['Calendar', 'dates', 'months', 'year', 'days'], ['Envelope', 'letter', 'mail', 'stamp', 'seal'],
  ['Postcard', 'mail', 'vacation', 'picture', 'stamp'], ['Souvenir', 'trip', 'gift', 'shop', 'remember'], ['Suitcase', 'pack', 'travel', 'luggage', 'clothes'],
  ['Airport', 'planes', 'fly', 'gate', 'security'], ['Hotel', 'room', 'stay', 'bed', 'check in'], ['Taxi', 'cab', 'yellow', 'driver', 'ride'],
  ['Subway', 'train', 'underground', 'station', 'city'], ['Bridge', 'river', 'cross', 'over', 'cars'], ['Skyscraper', 'tall', 'building', 'city', 'floors'],
  ['Fountain', 'water', 'coins', 'wish', 'park'], ['Playground', 'swings', 'slide', 'kids', 'park'], ['Museum', 'art', 'history', 'exhibit', 'old'],
  ['Aquarium', 'fish', 'tank', 'water', 'glass'], ['Circus', 'clown', 'tent', 'acrobat', 'ring'], ['Carnival', 'rides', 'games', 'fair', 'cotton candy'],
  ['Parade', 'floats', 'march', 'street', 'band'], ['Concert', 'music', 'band', 'stage', 'tickets'], ['Karaoke', 'sing', 'microphone', 'song', 'lyrics'],
  ['Orchestra', 'instruments', 'conductor', 'violin', 'symphony'], ['Drummer', 'sticks', 'band', 'beat', 'drums'], ['Ballet', 'dance', 'tutu', 'toes', 'swan'],
  ['Opera', 'sing', 'theater', 'loud', 'Italian'], ['Comedian', 'jokes', 'funny', 'laugh', 'stand-up'], ['Photographer', 'camera', 'pictures', 'flash', 'smile'],
  ['Plumber', 'pipes', 'leak', 'sink', 'fix'], ['Electrician', 'wires', 'power', 'lights', 'shock'], ['Pilot', 'fly', 'plane', 'cockpit', 'captain'],
  ['Farmer', 'crops', 'tractor', 'barn', 'animals'], ['Chef', 'cook', 'kitchen', 'restaurant', 'hat'], ['Waiter', 'restaurant', 'order', 'serve', 'tip'],
  ['Mechanic', 'car', 'fix', 'engine', 'garage'], ['Librarian', 'books', 'quiet', 'shelves', 'read'], ['Lawyer', 'court', 'judge', 'law', 'case'],
  ['Nurse', 'hospital', 'doctor', 'care', 'patient'], ['Referee', 'whistle', 'game', 'rules', 'stripes'], ['Lifeboat', 'ship', 'rescue', 'sink', 'row'],
  ['Marathon', 'run', 'race', 'miles', 'long'], ['Trophy', 'win', 'gold', 'cup', 'prize'], ['Medal', 'gold', 'win', 'Olympics', 'neck'],
  ['Goalkeeper', 'soccer', 'net', 'save', 'gloves'], ['Touchdown', 'football', 'score', 'end zone', 'six'], ['Home run', 'baseball', 'bat', 'fence', 'bases'],
  ['Bowling', 'pins', 'ball', 'strike', 'lane'], ['Golf', 'club', 'hole', 'green', 'tee'], ['Tennis', 'racket', 'ball', 'court', 'net'],
  ['Hockey', 'puck', 'ice', 'stick', 'goal'], ['Yoga', 'stretch', 'mat', 'pose', 'breathe'], ['Gym', 'workout', 'weights', 'exercise', 'treadmill'],
  ['Treadmill', 'run', 'gym', 'machine', 'belt'], ['Sauna', 'hot', 'steam', 'sweat', 'wood'], ['Sleepover', 'pajamas', 'friends', 'night', 'pillow'],
  ['Babysitter', 'kids', 'watch', 'parents', 'night'], ['Allowance', 'money', 'chores', 'weekly', 'kids'], ['Chores', 'clean', 'house', 'work', 'allowance'],
  ['Laundry', 'clothes', 'wash', 'dry', 'fold'], ['Vacuum', 'clean', 'carpet', 'suck', 'dust'], ['Lawnmower', 'grass', 'cut', 'yard', 'loud'],
  ['Garden', 'plants', 'flowers', 'grow', 'dirt'], ['Sprinkler', 'water', 'lawn', 'spray', 'summer'], ['Barbecue', 'grill', 'meat', 'summer', 'sauce'],
  ['Picnic', 'blanket', 'basket', 'park', 'ants'], ['Campfire', 'wood', 'marshmallow', 'flames', 'stories'], ['Fishing', 'rod', 'hook', 'lake', 'bait'],
  ['Canoe', 'paddle', 'boat', 'river', 'row'], ['Snorkel', 'mask', 'breathe', 'underwater', 'fins'], ['Seashell', 'beach', 'ocean', 'collect', 'sand'],
  ['Sunscreen', 'lotion', 'burn', 'beach', 'SPF'], ['Flip-flops', 'sandals', 'beach', 'feet', 'summer'], ['Snowball', 'winter', 'throw', 'fight', 'cold'],
  ['Sled', 'snow', 'hill', 'slide', 'winter'], ['Icicle', 'ice', 'hang', 'cold', 'drip'], ['Mittens', 'hands', 'warm', 'winter', 'gloves'],
  ['Scarf', 'neck', 'warm', 'winter', 'knit'], ['Fireplace', 'logs', 'warm', 'chimney', 'flames'], ['Hot chocolate', 'cocoa', 'marshmallows', 'warm', 'drink'],
  ['Gingerbread', 'cookie', 'house', 'man', 'spice'], ['Ornament', 'tree', 'hang', 'Christmas', 'decorate'], ['Stocking', 'fireplace', 'Christmas', 'hang', 'sock'],
  ['Easter', 'bunny', 'eggs', 'basket', 'spring'], ['Valentine', 'heart', 'love', 'February', 'card'], ['New Year', 'midnight', 'January', 'countdown', 'resolution'],
  ['Costume', 'dress up', 'Halloween', 'wear', 'mask'], ['Jack-o\'-lantern', 'pumpkin', 'carve', 'candle', 'Halloween'], ['Haunted house', 'ghost', 'scary', 'spooky', 'Halloween'],
  ['Werewolf', 'moon', 'howl', 'fur', 'monster'], ['Mummy', 'Egypt', 'wrap', 'bandages', 'tomb'], ['Zombie', 'undead', 'brains', 'walk', 'monster'],
  ['Alien', 'space', 'UFO', 'green', 'planet'], ['Unicorn', 'horn', 'horse', 'magic', 'rainbow'], ['Fairy', 'wings', 'magic', 'wand', 'tiny'],
  ['Giant', 'big', 'tall', 'beanstalk', 'huge'], ['Knight', 'armor', 'sword', 'horse', 'castle'], ['Princess', 'crown', 'castle', 'royal', 'prince'],
  ['Throne', 'king', 'chair', 'royal', 'sit'], ['Crown', 'king', 'queen', 'head', 'gold'], ['Sword', 'blade', 'knight', 'fight', 'sharp'],
  ['Shield', 'protect', 'knight', 'arm', 'block'], ['Cannon', 'pirate', 'fire', 'ball', 'boom'], ['Map', 'directions', 'treasure', 'paper', 'roads'],
  ['Island', 'water', 'palm', 'beach', 'desert'], ['Jungle', 'trees', 'monkey', 'vines', 'rain'], ['Desert', 'sand', 'hot', 'dry', 'camel'],
  ['Iceberg', 'ice', 'ocean', 'Titanic', 'float'], ['Glacier', 'ice', 'slow', 'mountain', 'melt'], ['Canyon', 'grand', 'deep', 'rocks', 'river'],
  ['Cave', 'dark', 'bats', 'rock', 'underground'], ['Earthquake', 'shake', 'ground', 'fault', 'rumble'], ['Hurricane', 'storm', 'wind', 'eye', 'rain'],
  ['Blizzard', 'snow', 'storm', 'wind', 'white'], ['Fog', 'cloud', 'see', 'thick', 'gray'], ['Puddle', 'rain', 'jump', 'water', 'splash'],
  ['Lightning', 'thunder', 'storm', 'flash', 'strike'], ['Eclipse', 'sun', 'moon', 'shadow', 'dark'], ['Comet', 'space', 'tail', 'ice', 'sky'],
  ['Galaxy', 'stars', 'space', 'Milky Way', 'far'], ['Satellite', 'orbit', 'space', 'signal', 'dish'], ['Gravity', 'fall', 'apple', 'weight', 'Earth'],
  ['Magnet', 'stick', 'metal', 'fridge', 'attract'], ['Battery', 'power', 'charge', 'dead', 'energy'], ['Flashlight', 'light', 'dark', 'batteries', 'beam'],
  ['Candle', 'wax', 'flame', 'wick', 'light'], ['Lantern', 'light', 'camping', 'carry', 'glow'], ['Ladder', 'climb', 'steps', 'tall', 'roof'],
  ['Hammer', 'nail', 'tool', 'hit', 'build'], ['Screwdriver', 'tool', 'turn', 'screw', 'fix'], ['Paintbrush', 'paint', 'art', 'bristles', 'color'],
  ['Glue', 'stick', 'paste', 'bottle', 'craft'], ['Scissors', 'cut', 'paper', 'sharp', 'blades'], ['Eraser', 'pencil', 'mistake', 'rub', 'pink'],
  ['Crayon', 'color', 'wax', 'draw', 'box'], ['Backyard', 'grass', 'house', 'fence', 'play'], ['Driveway', 'car', 'park', 'house', 'garage'],
  ['Attic', 'top', 'house', 'storage', 'stairs'], ['Basement', 'downstairs', 'house', 'under', 'dark'], ['Closet', 'clothes', 'hang', 'door', 'store'],
  ['Pillow', 'sleep', 'bed', 'soft', 'head'], ['Ticket', 'movie', 'concert', 'paper', 'entry'], ['Keyboard', 'type', 'computer', 'keys', 'letters'],
  ['Headphones', 'music', 'ears', 'listen', 'wireless'], ['Wheelbarrow', 'garden', 'push', 'wheel', 'dirt'], ['Scooter', 'ride', 'wheels', 'kick', 'handle'],
];
export const TEAMS = ['Team Sun', 'Team Moon'];
const T = s => s.teamNames || TEAMS;   // the names the players gave their teams on the join screen, if they did
const TURNS_PER_TEAM = 3;
export const REV = '2026-12-05-ban';
export const TIMES = { ready: 20000, turn: 60000, turnEnd: 7000 };

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 5 Dec (Tom, to move it away from the board game it resembles): each card shows three forbidden words, and before
// every turn the other team bans one more word of their own for the whole turn (four in all, never five).
export const PRINTED = 3;
const cardOf = (s) => (s.card === null ? null : [...CARDS[s.card].slice(0, 1 + PRINTED), ...(s.turnBan ? [s.turnBan] : [])]);
export function cleanBan(t) { const w = String(t || '').trim().replace(/[^A-Za-z'-]/g, ''); return w.length >= 2 && w.length <= 16 && !isRude(w) ? w.toLowerCase() : null; }
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const sameCrowd = prev?.teamOf && players.every(p => prev.teamOf[p.pid] !== undefined) && Math.abs(players.filter(p => prev.teamOf[p.pid] === 0).length * 2 - players.length) <= 1;
  const teamOf = {};
  // Teams the players chose on the join screen win, as long as each side has at least two people.
  const chosen = opts?.teams && players.every(p => opts.teams[p.pid] === 0 || opts.teams[p.pid] === 1) && [0, 1].every(t => players.filter(p => opts.teams[p.pid] === t).length >= 2);
  if (chosen) players.forEach(p => (teamOf[p.pid] = opts.teams[p.pid]));
  else if (sameCrowd) players.forEach(p => (teamOf[p.pid] = prev.teamOf[p.pid]));
  else shuffle(players.map(p => p.pid), rnd).forEach((pid, i) => (teamOf[pid] = i % 2));
  return {
    game: 'taboo',
    teamNames: Array.isArray(opts?.teamNames) && opts.teamNames.length === 2 ? opts.teamNames.map((n, i) => String(n || TEAMS[i]).slice(0, 18)) : null, perTeam: opts.short ? 2 : TURNS_PER_TEAM,
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    teamOf, teamScore: [0, 0],
    // The deck carries on from the last game on this TV (the TV keeps `deck`), so a card doesn't come back until the whole deck has been played.
    deck: Array.isArray(prev?.deck) && prev.deck.length >= 12 ? prev.deck.filter(i => i < CARDS.length) : shuffle(CARDS.map((_, i) => i), rnd),
    turn: 0, giverIdx: [0, 0],
    phase: 'ready', deadline: Date.now() + TIMES.ready,
    card: null, log: [], eventId: 0, lastEvent: null, hist: [], calls: {}, typed: [],
  };
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const team = (s, t) => s.players.filter(p => s.teamOf[p.pid] === t).map(p => p.pid);
const playing = s => s.turn % 2;
const giver = s => { const t = team(s, playing(s)); return t[s.giverIdx[playing(s)] % t.length]; };
const event = (s, name) => { s.eventId++; s.lastEvent = name; };

function draw(s, rnd) {
  if (!s.deck.length) s.deck = shuffle(CARDS.map((_, i) => i), rnd);
  s.card = s.deck.pop();
}

function mark(s, result, rnd, by) {
  s.log.push({ word: CARDS[s.card][0], result, by });
  s.teamScore[playing(s)] += result === 'got' ? 1 : result === 'taboo' ? -1 : 0;
  event(s, result);
  draw(s, rnd);
}

function endTurn(s, now) {
  s.phase = 'turnEnd';
  s.deadline = now + TIMES.turnEnd;
  const got = s.log.filter(l => l.result === 'got').length, other = 1 - playing(s);
  const call = settleCall(s.calls, team(s, other), got, callLine(s.hist));
  if (call.right) { s.teamScore[other]++; (s.callPts ||= [0, 0])[other]++; }
  (s.hist ||= []).push(got);
  s.lastTurn = { team: playing(s), giver: nameOf(s, giver(s)), log: s.log, call };
}

function nextTurn(s, now) {
  s.giverIdx[playing(s)]++;
  s.turn++;
  if (s.turn >= s.perTeam * 2) { s.phase = 'over'; return; }
  s.log = []; s.calls = {}; s.typed = []; s.ban = null; s.turnBan = null;
  s.card = null;
  s.phase = 'ready';
  s.deadline = now + TIMES.ready;
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a) return s;
  if (s.phase === 'ready' && a.type === 'start' && pid === giver(s)) { s.turnBan = s.ban?.word || null; s.phase = 'turn'; s.deadline = now + TIMES.turn; s.log = []; draw(s, rnd); event(s, 'start'); }
  else if (s.phase === 'ready' && a.type === 'ban' && s.teamOf[pid] !== playing(s) && !s.ban) { const w = cleanBan(a.text); if (w) s.ban = { word: w, by: pid }; }
  else if (s.phase === 'turn' && pid === giver(s) && ['got', 'skip', 'taboo'].includes(a.type)) mark(s, a.type, rnd, pid);
  else if (s.phase === 'turn' && a.type === 'buzz' && s.teamOf[pid] !== playing(s) && a.card === s.card) mark(s, 'taboo', rnd, pid);
  else if (s.phase === 'ready' && a.type === 'call' && s.teamOf[pid] !== playing(s)) (s.calls ||= {})[pid] = !!a.over;
  else if (s.phase === 'turn' && a.type === 'guess' && s.teamOf[pid] === playing(s) && pid !== giver(s) && s.card !== null) {
    const ok = typedMatch(a.text, CARDS[s.card][0]);
    logTyped(s, nameOf(s, pid), a.text, ok);
    if (ok) mark(s, 'got', rnd, pid);
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a === 'overturn') {
    // The room disagrees with a buzz: take it back and return the point.
    const log = s.phase === 'turn' ? s.log : s.lastTurn?.log, team = s.phase === 'turn' ? playing(s) : s.lastTurn?.team;
    const e = log && [...log].reverse().find(l => l.result === 'taboo');
    if (e && team !== undefined) { e.result = 'overturned'; s.teamScore[team] += 1; s.eventId++; s.lastEvent = 'overturn'; }
    return s;
  }
  if (a !== 'next') return s;
  if (s.phase === 'ready') act(s, giver(s), { type: 'start' }, now, rnd);
  else if (s.phase === 'turn') endTurn(s, now);
  else if (s.phase === 'turnEnd') nextTurn(s, now);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

export function narration(s) {
  if (s.phase === 'ready') return `${s.turn === 0 ? "Welcome to Don't Say It! " : ''}${T(s)[playing(s)]}, you're up. ${nameOf(s, giver(s))}, you're giving clues. Press start on your phone when your team is ready.`;
  if (s.phase === 'turnEnd') return `Time! ${T(s)[s.lastTurn.team]} got ${s.lastTurn.log.filter(l => l.result === 'got').length}.`;
  if (s.phase === 'over') return s.teamScore[0] === s.teamScore[1] ? 'It\'s a tie!' : `${T(s)[s.teamScore[0] > s.teamScore[1] ? 0 : 1]} wins Don't Say It!`;
  return '';
}

export function cue(s) {
  if (s.phase === 'ready') return { sound: 'join', wait: 800, title: T(s)[playing(s)], sub: `${nameOf(s, giver(s))} gives the clues` };
  if (s.phase === 'turn') return { sound: 'vote', wait: 200 };
  if (s.phase === 'turnEnd') return { sound: 'drumroll', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1600, title: 'Game Over', sub: s.teamScore[0] === s.teamScore[1] ? 'It\'s a tie!' : `${T(s)[s.teamScore[0] > s.teamScore[1] ? 0 : 1]} wins!`, tone: 'dawn', fx: 'confetti' };
  return null;
}

export function cueEvent(s) {
  if (!s.eventId) return null;
  if (s.lastEvent === 'got') return { id: s.eventId, sound: 'safe', say: '' };
  if (s.lastEvent === 'taboo') return { id: s.eventId, sound: 'stamp', react: 'groan', say: 'You said it!' };   // no buzzer (5 Dec)
  if (s.lastEvent === 'skip') return { id: s.eventId, sound: 'tick', say: '' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'ready' && v.canBan && rnd() < 0.3) return { type: 'ban', text: ['thing', 'like', 'stuff', 'big', 'eat'][Math.floor(rnd() * 5)] };
  if (v.phase === 'ready' && v.callLine && v.myCall === null) return { type: 'call', over: rnd() < 0.5 };
  if (v.phase === 'ready' && v.isGiver) return { type: 'start' };
  if (v.phase === 'turn' && v.isGiver) { const r = rnd(); return { type: r < 0.65 ? 'got' : r < 0.9 ? 'skip' : 'taboo' }; }
  return null;
}

// ---------- views ----------
export function tvView(s, now = Date.now()) {
  const v = {
    phase: s.phase, turn: s.turn + 1, turns: s.perTeam * 2, playing: playing(s),
    teams: T(s).map((name, t) => ({ name, score: s.teamScore[t], members: team(s, t).map(p => nameOf(s, p)) })),
    giver: nameOf(s, giver(s)), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    got: s.log.filter(l => l.result === 'got').length, eventId: s.eventId, lastEvent: s.lastEvent,
    typed: s.phase === 'turn' ? s.typed || [] : [], callLine: callLine(s.hist), callsIn: Object.keys(s.calls || {}).length, ban: s.phase === 'ready' ? s.ban?.word || null : s.phase === 'turn' ? s.turnBan || null : null,
    lastGot: s.phase === 'turn' ? (l => (l && l.result === 'got' ? { word: l.word, n: s.log.length } : null))(s.log[s.log.length - 1]) : null,   // shown big when guessed (3 Dec)
  };
  if (s.phase === 'turnEnd' || s.phase === 'over') v.lastTurn = s.lastTurn ? { ...s.lastTurn, log: s.lastTurn.log.map(l => ({ word: l.word, result: l.result })) } : null;
  v.canOverturn = !!(s.phase === 'turn' ? s.log : s.lastTurn?.log)?.some(l => l.result === 'taboo') && ['turn', 'turnEnd'].includes(s.phase);
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const t = s.teamOf[pid];
  const v = { phase: s.phase, team: T(s)[t], teamIdx: t, playing: playing(s), isGiver: pid === giver(s), giver: nameOf(s, giver(s)), scores: [...s.teamScore], got: s.log.filter(l => l.result === 'got').length };
  // The card goes to the clue-giver and to the other team (who watch for slips), never to the guessers.
  if (s.phase === 'turn' && (v.isGiver || t !== playing(s)) && s.card !== null) { v.card = cardOf(s); v.cardId = s.card; v.banned = s.turnBan; }
  if (s.phase === 'ready' && t !== playing(s)) { v.canBan = !s.ban; v.ban = s.ban ? { word: s.ban.word, by: nameOf(s, s.ban.by) } : null; }
  if (s.phase === 'ready' && t !== playing(s)) { v.callLine = callLine(s.hist); v.myCall = s.calls?.[pid] ?? null; }
  if (s.phase === 'turn' && t === playing(s) && !v.isGiver) { v.canType = false;   // out loud only, like Salad Bowl and Picture Charades (Tom, 3 Dec)
    v.myLast = [...(s.typed || [])].reverse().find(x => x.name === nameOf(s, pid)) || null; }
  if (s.phase === 'turn' && v.isGiver) v.typed = s.typed || [];
  if (s.phase === 'over') v.won = s.teamScore[t] > s.teamScore[1 - t];
  return v;
}

// ---------- renderers ----------
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const teams = `<div class="side">${v.teams.map((t, i) => `<div class="scores team t${i} ${v.playing === i && v.phase !== 'over' ? 'ctl' : ''}"><h3>${esc(t.name)}</h3><div class="tscore">${t.score}</div><p class="muted small">${t.members.map(esc).join(', ')}</p></div>`).join('')}</div>`;
  let h = `<p class="cat">Turn ${v.turn} of ${v.turns}</p>`;
  if (v.phase === 'ready') h += `<h2><span class="tc${v.playing}">${esc(v.teams[v.playing].name)}</span> is up</h2><p class="say"><b>${esc(v.giver)}</b> gives clues. Their team guesses out loud. The other team watches the card on their phones and buzzes any forbidden word.</p><p class="say center">📣 ${esc(v.teams[1 - v.playing].name)}: call Over or Under ${Math.floor(v.callLine)}½ on your phones${v.callsIn ? ` (${v.callsIn} in)` : ''}</p><p class="muted">Waiting for ${esc(v.giver)} to press Start…</p><button class="btn ghost" data-host="next">Start now</button>`;
  if ((v.phase === 'ready' || v.phase === 'turn') && v.ban) h += `<p class="say center banline">🚫 ${esc(v.teams[1 - v.playing].name)} banned <b>${esc(v.ban)}</b> for this turn</p>`;
  if (v.phase === 'turn') h += `<h2>${esc(v.giver)} is describing…</h2><div class="tabooclock ${v.left <= 10 ? 'hurry' : ''}"><span class="clock">${v.left}</span></div>${v.lastGot ? `<div class="gotfly" data-k="${v.lastGot.n}"><small>Got it!</small><b>${esc(v.lastGot.word)}</b></div>` : ''}<p class="say center">Got so far: <b class="win">${v.got}</b></p><p class="muted center">Shout your guesses out loud. No pointing, no "sounds like," no forbidden words.</p>${tickerHtml(v.typed)}<button class="btn ghost" data-host="next">End turn</button>`;
  if (v.phase === 'turnEnd') h += `<h2><span class="tc${v.lastTurn.team}">${esc(v.teams[v.lastTurn.team].name)}</span> got ${v.lastTurn.log.filter(l => l.result === 'got').length}</h2><div class="history">${v.lastTurn.log.map(l => `<span class="${l.result === 'got' ? 'win' : l.result === 'taboo' ? 'lose' : 'muted'}">${esc(l.word)}${l.result === 'taboo' ? ' ✕' : l.result === 'skip' ? ' (skip)' : ' ✓'}</span>`).join('') || '<span>No words this turn</span>'}</div>${callResultHtml(v.lastTurn.call, v.teams[1 - v.lastTurn.team].name)}<button class="btn" data-host="next">Next team</button>`;
  if (v.phase === 'over') h = `<h2 class="win">${v.teams[0].score === v.teams[1].score ? 'It\'s a tie!' : `${esc(v.teams[v.teams[0].score > v.teams[1].score ? 0 : 1].name)} wins!`}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  if (v.canOverturn) h += '<button class="btn ghost" data-host="overturn">Overturn the last buzz</button>';
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${teams}</div>`;
}

export function renderPhone(v, el, send) {
  let h = `<p class="muted"><b class="tc${v.teamIdx}">${esc(v.team || '')}</b> · Sun ${v.scores?.[0] ?? 0} · Moon ${v.scores?.[1] ?? 0}</p>`;
  const card = () => `<div class="tcard2"><div class="tword">${esc(v.card[0])}</div><div class="tban">${v.card.slice(1).map(w => `<span class="${v.banned && w === v.banned ? 'teamban' : ''}">${esc(w)}${v.banned && w === v.banned ? ' <small>(their ban)</small>' : ''}</span>`).join('')}</div></div>`;
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2>';
  else if (v.phase === 'over') h += `<h2 class="${v.won ? 'win' : ''}">${v.won ? 'Your team won!' : v.scores[0] === v.scores[1] ? 'It\'s a tie!' : 'Your team lost'}</h2>`;
  else if (v.phase === 'ready') h += v.isGiver ? `<h2>You're giving clues!</h2><p class="say">Describe each word without saying it or any word on the red list. Your team guesses out loud.</p><button class="btn" data-start>Start (60 seconds)</button>` : v.teamIdx === v.playing ? `<h2>Get ready to guess!</h2><p class="say">${esc(v.giver)} is giving clues. Shout out guesses.</p>` : `<h2>Watch for slips</h2><p class="say">You'll see the card. Buzz if ${esc(v.giver)} says a forbidden word!</p>`;
  else if (v.phase === 'turn' && v.isGiver) h += `${card()}${tickerHtml(v.typed)}<div class="tbtns"><button class="btn" data-got>Got it! +1</button><button class="btn ghost" data-skip>Skip</button><button class="btn ghost" data-oops>Oops, I said one −1</button></div><p class="muted center">${v.got} so far</p>`;
  else if (v.phase === 'turn' && v.card) h += `${card()}<button class="buzz live" data-buzz>THEY SAID IT!</button><p class="muted center">Buzz if ${esc(v.giver)} says the word or a red word.</p>`;
  else if (v.phase === 'turn') h += `<h2>Guess out loud!</h2><p class="say">${esc(v.giver)} is describing. ${v.got} so far.</p>${typeHtml(v)}`;
  else if (v.phase === 'turnEnd') h += '<h2>Time!</h2><p class="say">Check the TV.</p>';
  if (v.phase === 'ready' && v.teamIdx !== v.playing && v.canBan) h += `<form id="banf" class="banform"><label for="banw">🚫 Ban one word for their whole turn (like "thing" or "like")</label><input id="banw" maxlength="16" autocomplete="off" placeholder="One word"><button class="btn small" type="submit">Ban it</button></form>`;
  else if (v.phase === 'ready' && v.teamIdx !== v.playing && v.ban) h += `<p class="say center">🚫 ${esc(v.ban.by)} banned <b>${esc(v.ban.word)}</b> for this turn.</p>`;
  if (v.phase === 'ready' && v.callLine) h += callHtml(v);
  el.innerHTML = h;
  wireCall(el, send); wireType(el, send);
  el.querySelector('[data-start]')?.addEventListener('click', () => send({ type: 'start' }));
  const bf = el.querySelector('#banf'); if (bf) bf.onsubmit = e => { e.preventDefault(); const w = cleanBan(bf.querySelector('input').value); if (w) { bf.querySelector('button').disabled = true; send({ type: 'ban', text: w }); } };
  el.querySelector('[data-got]')?.addEventListener('click', () => { try { navigator.vibrate?.(30); } catch {} send({ type: 'got' }); });
  el.querySelector('[data-skip]')?.addEventListener('click', () => send({ type: 'skip' }));
  el.querySelector('[data-oops]')?.addEventListener('click', () => send({ type: 'taboo' }));
  el.querySelector('[data-buzz]')?.addEventListener('pointerdown', e => { e.preventDefault(); try { navigator.vibrate?.(80); } catch {} send({ type: 'buzz', card: v.cardId }); });
}
