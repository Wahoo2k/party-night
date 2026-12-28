// Sketch Sprint: one player draws a word on their phone and the drawing appears live on the TV. Everyone else races to
// type what it is. The faster you get it, the more you score, and the artist scores for every player who gets it.
// Everyone draws once, or twice with 3 or 4 players (C133; at 9-12 players the turns are 45 s). A finder who got it bets +50 on whether the whole room
// gets it too (C134), so nobody sits idle.
import { esc } from '../ui.js';
import { winnerLine } from './say.js';
import { freshFirst, remember } from './cards.js';
import { isRude } from '../names.js';
import { svgFor, cleanStrokes, botDoodle, mountPad } from './sketch.js';
import { botArt, artFor } from './bot-art.js';
import { pick2 } from '../pick2.js';

export const WIPE_TO = ['pick'];   // this step opens a new round: the curtain may close here (roundWipe in js/tv.js)
export const meta = {
  noBots: true,   // this game is about drawing, which a bot can't do (Tom, 22 Dec)
  id: 'dash',
  name: 'Sketch Sprint',
  min: 3,
  max: 12,
  blurb: 'One draws, live on the TV. Everyone else races to guess the word.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

export const WORDS = [
  'cat', 'dog', 'fish', 'bird', 'snake', 'spider', 'elephant', 'giraffe', 'penguin', 'butterfly', 'turtle', 'octopus', 'shark', 'rabbit', 'snail', 'bee', 'owl', 'frog', 'whale', 'dinosaur',
  'pizza', 'banana', 'ice cream', 'hamburger', 'hot dog', 'cupcake', 'donut', 'apple', 'carrot', 'cheese', 'egg', 'popcorn', 'taco', 'cookie', 'watermelon', 'pineapple', 'sandwich', 'pancakes', 'lollipop', 'spaghetti',
  'house', 'car', 'bicycle', 'airplane', 'rocket', 'boat', 'train', 'bus', 'helicopter', 'tractor', 'castle', 'bridge', 'lighthouse', 'tent', 'igloo', 'windmill', 'ladder', 'fence', 'door', 'chimney',
  'sun', 'moon', 'star', 'cloud', 'rainbow', 'lightning', 'tree', 'flower', 'mountain', 'volcano', 'island', 'waterfall', 'snowman', 'tornado', 'cactus', 'mushroom', 'leaf', 'river', 'beach', 'campfire',
  'hat', 'shoe', 'sock', 'glasses', 'crown', 'umbrella', 'backpack', 'watch', 'ring', 'scarf', 'glove', 'tie', 'belt', 'boot', 'dress', 'mask', 'necklace', 'helmet', 'pajamas', 'button',
  'chair', 'table', 'bed', 'lamp', 'clock', 'key', 'book', 'phone', 'television', 'guitar', 'drum', 'piano', 'scissors', 'pencil', 'toothbrush', 'candle', 'balloon', 'kite', 'robot', 'ghost',
  'pirate', 'mermaid', 'dragon', 'unicorn', 'wizard', 'vampire', 'astronaut', 'clown', 'king', 'ninja', 'cowboy', 'chef', 'baby', 'skeleton', 'alien', 'zombie', 'angel', 'knight', 'witch', 'superhero',
  'soccer ball', 'basketball', 'skateboard', 'trophy', 'swing', 'slide', 'fishing rod', 'treasure map', 'anchor', 'hammer', 'saw', 'bucket', 'broom', 'envelope', 'camera', 'magnet', 'flashlight', 'bathtub', 'toilet', 'fireworks',
  // 5 Dec, content depth run
  'monkey', 'lion', 'pig', 'cow', 'horse', 'duck', 'mouse', 'crab', 'bat', 'parrot', 'camel', 'zebra', 'kangaroo', 'flamingo', 'squirrel', 'hedgehog', 'jellyfish', 'ladybug', 'caterpillar', 'peacock',
  'bread', 'pear', 'grapes', 'strawberry', 'cherry', 'lemon', 'corn', 'pie', 'pretzel', 'french fries', 'milkshake', 'sushi', 'burrito', 'cake', 'broccoli', 'truck', 'motorcycle', 'submarine', 'hot air balloon', 'sailboat',
  'scooter', 'sled', 'canoe', 'ambulance', 'fire truck', 'roller coaster', 'ferris wheel', 'barn', 'skyscraper', 'pyramid', 'snowflake', 'planet', 'comet', 'palm tree', 'pumpkin', 'acorn', 'nest', 'spider web', 'puddle', 'cave',
  'desert', 'iceberg', 'cape', 'wig', 'bow tie', 'mittens', 'sunglasses', 'flip-flops', 'apron', 'earmuffs', 'couch', 'mirror', 'fridge', 'toaster', 'bathtub duck', 'ladder truck', 'light bulb', 'alarm clock', 'paintbrush', 'trumpet',
  'violin', 'microphone', 'telescope', 'treasure chest', 'magic wand',
  // 18 Dec (Tom: reuse parts of the cut games): drawable words from Slip of the Tongue's cards
  'pancake', 'mailbox', 'scarecrow', 'marshmallow', 'popsicle', 'parachute', 'mosquito', 'trampoline', 'garage',
  'lemonade', 'surfboard', 'window', 'coffee', 'passport', 'elevator', 'sunrise', 'wallet', 'sandcastle', 'carousel',
  'hammock', 'blanket', 'juggler', 'ketchup', 'honey', 'avocado', 'compass', 'koala', 'sloth', 'beaver', 'dolphin',
  'lobster', 'hamster', 'goldfish', 'chopsticks', 'blender', 'microwave', 'doorbell', 'stapler', 'calculator',
  'newspaper', 'calendar', 'suitcase', 'taxi', 'fountain', 'playground', 'aquarium', 'circus', 'parade', 'drummer',
  'ballet', 'medal', 'bowling', 'golf', 'hockey', 'yoga', 'lawnmower', 'garden', 'sprinkler', 'barbecue', 'picnic',
  'snorkel', 'seashell', 'snowball', 'icicle', 'fireplace', 'gingerbread man', 'ornament', 'stocking',
  "jack-o'-lantern", 'haunted house', 'mummy', 'fairy', 'giant', 'princess', 'throne', 'sword', 'shield', 'cannon',
  'jungle', 'earthquake', 'eclipse', 'satellite', 'battery', 'lantern', 'screwdriver', 'crayon', 'keyboard',
  'headphones', 'wheelbarrow', 'orange', 'potato', 'onion', 'noodles', 'waffle', 'tiger', 'bear', 'fox', 'deer',
  'sheep', 'chicken', 'turkey', 'eagle', 'swan', 'lizard', 'crocodile', 'starfish', 'ant', 'worm', 'gorilla', 'hippo',
  'rhino', 'moose', 'skunk', 'raccoon', 'polar bear', 'stairs', 'sink', 'shower', 'toothpaste', 'slippers', 'jeans',
  'sneakers', 'lunchbox', 'school bus', 'yo-yo', 'teddy bear', 'dice', 'seesaw', 'roller skates', 'sleeping bag',
  'pirate ship', 'queen', 'money', 'sneeze', 'haircut', 'selfie', 'sunburn',
  // 24 Dec: more to draw, grouped by kind because the wrong choices come from a word's neighbors
  'goat', 'wolf', 'seal', 'squid', 'panda', 'leopard', 'ostrich', 'pelican', 'toucan', 'rooster', 'donkey', 'llama', 'otter', 'walrus', 'porcupine', 'scorpion', 'grasshopper', 'dragonfly', 'chameleon', 'seahorse', 'stingray', 'clownfish', 'pufferfish', 'narwhal', 'anteater', 'armadillo', 'hummingbird', 'woodpecker', 'vulture', 'robin',
  'croissant', 'bagel', 'fried egg', 'meatball', 'hot pepper', 'peas', 'eggplant', 'coconut', 'peach', 'blueberry', 'garlic', 'celery', 'peanut', 'candy cane', 'gumball machine', 'cinnamon roll', 'jelly beans', 'chocolate bar', 'snow cone', 'banana split', 'soup', 'salad', 'bacon', 'steak', 'chicken leg', 'corn dog', 'shrimp', 'juice box', 'teapot', 'soda can', 'milk carton', 'salt shaker',
  'bulldozer', 'crane', 'dump truck', 'garbage truck', 'forklift', 'race car', 'monster truck', 'jeep', 'wagon', 'unicycle', 'tricycle', 'stroller', 'wheelchair', 'snowmobile', 'jet ski', 'raft', 'tugboat', 'blimp', 'hang glider', 'cable car', 'flying saucer',
  'hut', 'log cabin', 'treehouse', 'greenhouse', 'doghouse', 'birdhouse', 'gas station', 'water tower', 'tunnel', 'gate', 'wishing well', 'statue', 'stop sign', 'traffic light', 'park bench', 'fire hydrant',
  'vase', 'kettle', 'frying pan', 'rolling pin', 'spoon', 'fork', 'whisk', 'oven', 'washing machine', 'vacuum cleaner', 'iron', 'ceiling fan', 'chandelier', 'bookshelf', 'desk', 'stool', 'rocking chair', 'bunk bed', 'pillow', 'curtains', 'rug', 'trash can', 'picture frame', 'remote control', 'radio', 'laptop', 'record player', 'clothes hanger', 'clothespin', 'safety pin', 'zipper', 'sponge', 'soap', 'comb', 'hair dryer', 'lipstick', 'toilet paper', 'plunger',
  'wrench', 'drill', 'shovel', 'rake', 'axe', 'pitchfork', 'paint roller', 'tape measure', 'nail', 'screw', 'chain', 'rope', 'padlock', 'hourglass', 'whistle', 'bell', 'megaphone', 'thermometer', 'stethoscope', 'bandage', 'crutches', 'binoculars', 'microscope', 'globe', 'ruler', 'paper clip', 'scroll', 'briefcase', 'present', 'party hat',
  'tennis racket', 'baseball bat', 'boxing gloves', 'bow and arrow', 'dartboard', 'bowling pin', 'skis', 'snowboard', 'basketball hoop', 'jump rope', 'hula hoop', 'pogo stick', 'slingshot', 'boomerang', 'playing cards', 'doll', 'jack-in-the-box', 'rocking horse', 'spinning top', 'beach ball', 'pinwheel', 'bubble wand',
  'saxophone', 'harp', 'flute', 'accordion', 'harmonica', 'banjo', 'tambourine', 'xylophone', 'maracas', 'bagpipes', 'cymbals', 'trombone', 'gong',
  'top hat', 'baseball cap', 'cowboy hat', 'tiara', 'sweater', 'raincoat', 'vest', 'shorts', 'skirt', 'swimsuit', 'bathrobe', 'high heels', 'earrings', 'bracelet', 'eye patch', 'overalls', 'tuxedo', 'football helmet',
  'bush', 'rose', 'sunflower', 'tulip', 'seaweed', 'coral', 'log', 'tree stump', 'pine cone', 'feather', 'bone', 'raindrop', 'wave', 'cliff',
  'elf', 'gnome', 'genie', 'leprechaun', 'centaur', 'sea monster', 'bigfoot', 'werewolf', 'caveman', 'viking', 'sailor', 'firefighter', 'police officer', 'doctor', 'farmer', 'magician', 'scuba diver',
  'christmas tree', 'wreath', 'easter egg', 'snow globe', 'crystal ball', 'cauldron', 'magic carpet', 'potion', 'beanstalk', 'snow angel',
  'hand', 'foot', 'eye', 'ear', 'nose', 'tooth', 'mustache', 'beard', 'heart', 'brain', 'skull', 'footprint',
  'wind', 'shadow', 'dream', 'nightmare', 'echo', 'gravity', 'electricity', 'black hole', 'galaxy', 'solar system', 'space station', 'time machine',
  'birthday party', 'wedding', 'concert', 'movie theater', 'traffic jam', 'car wash', 'school', 'hospital', 'airport', 'library', 'zoo', 'farm', 'museum', 'restaurant', 'bakery', 'hotel', 'factory', 'train station', 'subway', 'harbor', 'grocery store', 'barbershop',
  'lemonade stand', 'garage sale', 'sleepover', 'food fight', 'pillow fight', 'tug-of-war', 'hide-and-seek', 'hopscotch', 'leapfrog', 'scavenger hunt', 'tic-tac-toe', 'crossword puzzle', 'maze', 'origami', 'snow day', 'field trip', 'graduation', 'homework',
  'cartwheel', 'handstand', 'karate', 'wrestling', 'skydiving', 'rock climbing', 'gymnastics', 'marathon', 'relay race', 'swimming', 'tightrope', 'trapeze', 'breakdancing', 'karaoke', 'magic trick', 'orchestra',
  'snoring', 'yawning', 'laughing', 'crying', 'sleepwalking', 'hiccups', 'brain freeze', 'goosebumps', 'whisper', 'high five', 'handshake', 'hug', 'applause', 'sunscreen',
  'avalanche', 'flood', 'fog', 'hail', 'hurricane', 'tidal wave', 'quicksand', 'oasis', 'swamp', 'canyon', 'north pole',
  'invisible man', 'jetpack', 'trapdoor', 'secret passage', 'message in a bottle', 'disco ball', 'camouflage', 'hibernation', 'recipe', 'receipt', 'password', 'photo booth',
  'dentist', 'plumber', 'babysitter', 'waiter', 'mechanic', 'scientist', 'detective', 'twins', 'grandma', 'toddler', 'tourist', 'fortune teller', 'mime', 'lifeguard', 'judge', 'mad scientist',
];
// The hard ones to draw (24 Dec, Tom's pick): one of the artist's three words is always from here, and pays them double.
export const HARD = new Set([
  'treasure map', 'magnet', 'cave', 'desert', 'iceberg', 'comet', 'puddle', 'eclipse', 'earthquake', 'satellite', 'battery', 'jungle', 'sunrise', 'river', 'waterfall',
  'sneeze', 'haircut', 'selfie', 'sunburn', 'yoga', 'circus', 'parade', 'aquarium', 'playground', 'fountain', 'carousel', 'picnic', 'barbecue', 'garden', 'sprinkler',
  'calendar', 'passport', 'wallet', 'coffee', 'garage', 'elevator', 'money', 'newspaper', 'calculator', 'stapler', 'doorbell', 'blender', 'microwave', 'compass',
  'juggler', 'drummer', 'ballet', 'hockey', 'bowling', 'golf', 'trampoline', 'parachute', 'hammock', 'blanket', 'lawnmower', 'snorkel', 'roller coaster', 'submarine', 'telescope', 'violin',
  'zombie', 'vampire', 'wizard', 'knight', 'superhero', 'chef', 'ninja', 'cowboy', 'astronaut', 'mummy', 'fairy', 'giant', 'princess', 'queen', 'throne', 'haunted house', 'pirate ship',
  'pajamas', 'wig', 'apron', 'cape', 'earmuffs', 'slippers', 'toothpaste', 'shower', 'sleeping bag', 'burrito', 'milkshake', 'avocado', 'honey', 'ketchup', 'lemonade', 'noodles', 'onion', 'potato',
  'mosquito', 'beaver', 'sloth', 'koala', 'hamster', 'hedgehog', 'peacock', 'raccoon', 'skunk', 'moose', 'gorilla', 'rhino', 'hippo', 'swan', 'eagle', 'turkey', 'scarecrow',
  'wind', 'shadow', 'dream', 'nightmare', 'echo', 'gravity', 'electricity', 'black hole', 'galaxy', 'solar system', 'space station', 'time machine',
  'birthday party', 'wedding', 'concert', 'movie theater', 'traffic jam', 'car wash', 'school', 'hospital', 'airport', 'library', 'zoo', 'farm', 'museum', 'restaurant', 'bakery', 'hotel', 'factory', 'train station', 'subway', 'harbor', 'grocery store', 'barbershop',
  'lemonade stand', 'garage sale', 'sleepover', 'food fight', 'pillow fight', 'tug-of-war', 'hide-and-seek', 'hopscotch', 'leapfrog', 'scavenger hunt', 'tic-tac-toe', 'crossword puzzle', 'maze', 'origami', 'snow day', 'field trip', 'graduation', 'homework',
  'cartwheel', 'handstand', 'karate', 'wrestling', 'skydiving', 'rock climbing', 'gymnastics', 'marathon', 'relay race', 'swimming', 'tightrope', 'trapeze', 'breakdancing', 'karaoke', 'magic trick', 'orchestra',
  'snoring', 'yawning', 'laughing', 'crying', 'sleepwalking', 'hiccups', 'brain freeze', 'goosebumps', 'whisper', 'high five', 'handshake', 'hug', 'applause', 'sunscreen',
  'avalanche', 'flood', 'fog', 'hail', 'hurricane', 'tidal wave', 'quicksand', 'oasis', 'swamp', 'canyon', 'north pole',
  'invisible man', 'jetpack', 'trapdoor', 'secret passage', 'message in a bottle', 'disco ball', 'camouflage', 'hibernation', 'recipe', 'receipt', 'password', 'photo booth',
  'dentist', 'plumber', 'babysitter', 'waiter', 'mechanic', 'scientist', 'detective', 'twins', 'grandma', 'toddler', 'tourist', 'fortune teller', 'mime', 'lifeguard', 'judge', 'mad scientist',
]);
// What kind of thing it is, shown to everyone while they guess (Tom's flag 230, 25 Dec). A new word needs a line here (test/dash.test.js).
export const KINDS = {
  Animal: 'cat dog fish bird snake spider elephant giraffe penguin butterfly turtle octopus shark rabbit snail bee owl frog whale dinosaur monkey lion pig cow horse duck mouse crab bat parrot camel zebra kangaroo flamingo squirrel hedgehog jellyfish ladybug caterpillar peacock mosquito koala sloth beaver dolphin lobster hamster goldfish tiger bear fox deer sheep chicken turkey eagle swan lizard crocodile starfish ant worm gorilla hippo rhino moose skunk raccoon polar_bear goat wolf seal squid panda leopard ostrich pelican toucan rooster donkey llama otter walrus porcupine scorpion grasshopper dragonfly chameleon seahorse stingray clownfish pufferfish narwhal anteater armadillo hummingbird woodpecker vulture robin',
  'Food or drink': 'pizza banana ice_cream hamburger hot_dog cupcake donut apple carrot cheese egg popcorn taco cookie watermelon pineapple sandwich pancakes lollipop spaghetti bread pear grapes strawberry cherry lemon corn pie pretzel french_fries milkshake sushi burrito cake broccoli pumpkin pancake marshmallow popsicle lemonade coffee ketchup honey avocado gingerbread_man orange potato onion noodles waffle croissant bagel fried_egg meatball hot_pepper peas eggplant coconut peach blueberry garlic celery peanut candy_cane cinnamon_roll jelly_beans chocolate_bar snow_cone banana_split soup salad bacon steak chicken_leg corn_dog shrimp juice_box soda_can milk_carton',
  'Gets you around': 'car bicycle airplane rocket boat train bus helicopter tractor truck motorcycle submarine hot_air_balloon sailboat scooter sled canoe ambulance fire_truck ladder_truck taxi school_bus pirate_ship elevator skateboard parachute race_car dump_truck garbage_truck monster_truck jeep wagon unicycle tricycle stroller wheelchair snowmobile jet_ski raft tugboat blimp hang_glider cable_car flying_saucer skis snowboard magic_carpet jetpack space_station time_machine bulldozer crane forklift',
  'Building or place': 'house castle bridge lighthouse tent igloo windmill barn skyscraper pyramid garage fountain playground aquarium circus haunted_house garden hut log_cabin treehouse greenhouse doghouse birdhouse gas_station water_tower tunnel gate wishing_well statue movie_theater car_wash school hospital airport library zoo farm museum restaurant bakery hotel factory train_station subway harbor grocery_store barbershop lemonade_stand secret_passage trapdoor maze photo_booth',
  'Out in nature': 'sun moon star cloud rainbow lightning tree flower mountain volcano island waterfall snowman tornado cactus mushroom leaf river beach campfire snowflake planet comet palm_tree acorn nest spider_web puddle cave desert iceberg sunrise seashell snowball icicle jungle earthquake eclipse bush rose sunflower tulip seaweed coral log tree_stump pine_cone feather raindrop wave cliff wind shadow black_hole galaxy solar_system avalanche flood fog hail hurricane tidal_wave quicksand oasis swamp canyon north_pole gravity electricity echo beanstalk hibernation',
  'Something you wear': 'hat shoe sock glasses crown scarf glove tie belt boot dress mask necklace helmet pajamas button watch ring cape wig bow_tie mittens sunglasses flip-flops apron earmuffs slippers jeans sneakers headphones snorkel top_hat baseball_cap cowboy_hat tiara sweater raincoat vest shorts skirt swimsuit bathrobe high_heels earrings bracelet eye_patch overalls tuxedo football_helmet party_hat boxing_gloves camouflage',
  'Person or character': 'ghost robot pirate mermaid dragon unicorn wizard vampire astronaut clown king ninja cowboy chef baby skeleton alien zombie angel knight witch superhero juggler drummer mummy fairy giant princess queen scarecrow elf gnome genie leprechaun centaur sea_monster bigfoot werewolf caveman viking sailor firefighter police_officer doctor farmer magician scuba_diver invisible_man dentist plumber babysitter waiter mechanic scientist detective twins grandma toddler tourist fortune_teller mime lifeguard judge mad_scientist orchestra',
  'Around the house': "ladder fence door chimney chair table bed lamp clock key book phone television scissors pencil toothbrush candle bucket broom flashlight bathtub toilet couch mirror fridge toaster bathtub_duck light_bulb alarm_clock paintbrush mailbox window blanket hammock chopsticks blender microwave doorbell stapler calculator newspaper calendar lawnmower sprinkler fireplace ornament stocking jack-o'-lantern lantern screwdriver crayon keyboard hammer saw stairs sink shower toothpaste teapot salt_shaker vase kettle frying_pan rolling_pin spoon fork whisk oven washing_machine vacuum_cleaner iron ceiling_fan chandelier bookshelf desk stool rocking_chair bunk_bed pillow curtains rug trash_can picture_frame remote_control radio laptop record_player clothes_hanger clothespin safety_pin sponge soap comb hair_dryer lipstick toilet_paper plunger wrench drill shovel rake axe pitchfork paint_roller tape_measure nail screw padlock thermometer christmas_tree wreath snow_globe recipe",
  'Fun and games': 'guitar drum piano balloon kite soccer_ball basketball trophy swing slide fishing_rod fireworks roller_coaster ferris_wheel trumpet violin microphone trampoline surfboard sandcastle carousel parade ballet medal bowling golf hockey yoga barbecue picnic yo-yo teddy_bear dice seesaw roller_skates magic_wand tennis_racket baseball_bat bow_and_arrow dartboard bowling_pin basketball_hoop jump_rope hula_hoop pogo_stick slingshot boomerang playing_cards doll jack-in-the-box rocking_horse spinning_top beach_ball pinwheel bubble_wand saxophone harp flute accordion harmonica banjo tambourine xylophone maracas bagpipes cymbals trombone gong snow_angel birthday_party wedding concert garage_sale sleepover food_fight pillow_fight tug-of-war hide-and-seek hopscotch leapfrog scavenger_hunt tic-tac-toe crossword_puzzle origami snow_day field_trip cartwheel handstand karate wrestling skydiving rock_climbing gymnastics marathon relay_race swimming tightrope trapeze breakdancing karaoke magic_trick disco_ball easter_egg',
  'Something you do or get': 'sneeze haircut selfie sunburn traffic_jam graduation homework snoring yawning laughing crying sleepwalking hiccups brain_freeze goosebumps whisper high_five handshake hug applause dream nightmare',
  'Part of the body': 'bone hand foot eye ear nose tooth mustache beard heart brain skull footprint',
  'An object': 'umbrella backpack treasure_map anchor envelope camera magnet telescope treasure_chest passport wallet compass suitcase throne sword shield cannon satellite battery wheelbarrow lunchbox sleeping_bag money gumball_machine stop_sign traffic_light park_bench fire_hydrant zipper chain rope hourglass whistle bell megaphone stethoscope bandage crutches binoculars microscope globe ruler paper_clip scroll briefcase present crystal_ball cauldron potion sunscreen message_in_a_bottle receipt password',
};
const KIND_OF = Object.fromEntries(Object.entries(KINDS).flatMap(([k, l]) => l.split(' ').map(w => [w.replace(/_/g, ' '), k])));
export const kindOf = w => KIND_OF[w] || '';
export const TIMES = { pick: 12000, draw: 70000, settle: 2400, after: 6000 };
export const CHOICE_AT = 20000, GALLERY_MS = 25000;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = t => String(t || '').toLowerCase().replace(/[^a-z]/g, '');
const stem = t => norm(t).replace(/(es|s)$/, '');
function near(a, b) {   // one letter out (added, missing or wrong), for words long enough that this means "close"
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false;
  let i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return d + (a.length - i) + (b.length - j) <= 1;
}
// Another everyday name for the same thing is right too (24 Dec: "bike" for bicycle was a flat no, and "plane" for airplane
// said "check your spelling").
export const ALSO = {
  bicycle: ['bike', 'push bike'], television: ['tv', 'telly'], airplane: ['plane', 'aeroplane', 'jet'], hamburger: ['burger', 'cheeseburger'], donut: ['doughnut'],
  'soccer ball': ['soccer', 'football'], 'french fries': ['fries', 'chips'], couch: ['sofa', 'settee'], fridge: ['refrigerator'], motorcycle: ['motorbike'],
  phone: ['telephone', 'cell phone', 'smartphone', 'mobile', 'mobile phone', 'iphone'], rabbit: ['bunny', 'bunny rabbit'], pajamas: ['pyjamas', 'pjs'],
  'fire truck': ['fire engine'], 'ladder truck': ['fire truck', 'fire engine'], 'bathtub duck': ['rubber duck', 'rubber ducky', 'bath duck', 'rubber duckie'], bathtub: ['bath', 'tub'],
  toilet: ['potty', 'loo'], boat: ['ship'], taxi: ['cab', 'taxi cab'], barbecue: ['bbq', 'barbeque', 'grill'], lawnmower: ['mower'], dinosaur: ['dino', 't rex', 'tyrannosaurus'],
  lightning: ['lightning bolt', 'thunderbolt'], 'flip-flops': ['sandals'], sneakers: ['running shoes', 'tennis shoes', 'trainers'], glasses: ['eyeglasses', 'spectacles', 'specs'],
  suitcase: ['luggage'], popsicle: ['ice pop', 'ice lolly'], lollipop: ['sucker', 'lolly'], money: ['cash', 'dollar', 'dollar bill'], 'treasure chest': ['treasure', 'chest'],
  'magic wand': ['wand'], 'light bulb': ['bulb'], flashlight: ['torch'], 'spider web': ['web', 'cobweb'], mailbox: ['letterbox', 'post box'], 'teddy bear': ['teddy'],
  "jack-o'-lantern": ['pumpkin', 'carved pumpkin', 'halloween pumpkin'], hippo: ['hippopotamus'], rhino: ['rhinoceros'], sled: ['sleigh', 'toboggan'], tornado: ['twister', 'cyclone'],
  'gingerbread man': ['gingerbread', 'gingerbread cookie'], 'fishing rod': ['fishing pole'], stairs: ['staircase', 'steps'], crocodile: ['alligator', 'croc', 'gator'], turtle: ['tortoise'],
  'roller skates': ['skates', 'rollerskate', 'rollerblades'], jeans: ['pants', 'trousers'], mittens: ['gloves'], glove: ['mitten'], watch: ['wristwatch'], seesaw: ['teeter totter'],
  carousel: ['merry go round'], canoe: ['kayak'], vampire: ['dracula'], elevator: ['lift'], garage: ['car garage'], ladybug: ['ladybird'], microphone: ['mic'], 'ferris wheel': ['big wheel'],
  boot: ['wellies'], 'ice cream': ['ice cream cone'], cupcake: ['muffin'], skeleton: ['bones'], beach: ['seaside'], sword: ['blade'], picnic: ['picnic basket'], stocking: ['christmas stocking'],
  'magnet': ['horseshoe magnet'], envelope: ['letter', 'mail'], bee: ['bumblebee', 'honeybee'], moon: ['crescent moon', 'crescent'], comet: ['shooting star', 'meteor'], spaghetti: ['pasta', 'noodles'],
  noodles: ['ramen', 'spaghetti'], coffee: ['coffee cup'], medal: ['gold medal'], island: ['desert island'], leaf: ['maple leaf'], cannon: ['canon'], saw: ['hand saw'], broom: ['broomstick'],
  'hot pepper': ['pepper', 'chili', 'chili pepper', 'chilli'], 'chicken leg': ['drumstick', 'turkey leg'], 'soda can': ['soda', 'can', 'pop can'], 'milk carton': ['milk'],
  'salt shaker': ['salt'], 'juice box': ['juice'], 'jelly beans': ['jellybean'], 'snow cone': ['shaved ice', 'snowcone'], 'candy cane': ['candy'],
  peas: ['pea pod', 'peas in a pod'], eggplant: ['aubergine'], shrimp: ['prawn'], crane: ['construction crane'], bulldozer: ['digger'],
  'garbage truck': ['trash truck', 'bin lorry', 'rubbish truck'], stroller: ['baby carriage', 'pram', 'pushchair'], 'jet ski': ['waverunner'], blimp: ['airship', 'zeppelin'],
  'race car': ['racecar', 'race car driver'], 'flying saucer': ['ufo', 'spaceship'], 'cable car': ['gondola', 'ski lift'], 'log cabin': ['cabin'],
  hut: ['grass hut', 'straw hut'], doghouse: ['dog house', 'kennel'], 'wishing well': ['well'], 'gas station': ['gas pump', 'petrol station'],
  'traffic light': ['stoplight', 'traffic lights'], 'park bench': ['bench'], 'fire hydrant': ['hydrant'], treehouse: ['tree house'], 'frying pan': ['pan', 'skillet'],
  oven: ['stove', 'cooker'], 'washing machine': ['washer'], 'vacuum cleaner': ['vacuum', 'hoover'], 'ceiling fan': ['fan'], bookshelf: ['bookcase', 'shelf'],
  'bunk bed': ['bunk beds'], rug: ['carpet', 'mat'], 'trash can': ['garbage can', 'bin', 'trash', 'dustbin'], 'picture frame': ['frame', 'picture', 'painting'],
  'remote control': ['remote', 'tv remote'], 'record player': ['turntable'], 'clothes hanger': ['hanger', 'coat hanger'], clothespin: ['clothes peg', 'peg'],
  soap: ['bar of soap'], 'hair dryer': ['blow dryer', 'hairdryer'], comb: ['hair comb'], 'toilet paper': ['toilet roll', 'tp'], plunger: ['toilet plunger'],
  vase: ['flower vase'], kettle: ['tea kettle'], iron: ['clothes iron'], stool: ['bar stool'], curtains: ['drapes'], wrench: ['spanner'], shovel: ['spade'],
  axe: ['ax', 'hatchet'], pitchfork: ['trident'], 'tape measure': ['measuring tape'], padlock: ['lock'], hourglass: ['sand timer', 'timer'], bandage: ['band aid', 'plaster'],
  globe: ['world globe'], megaphone: ['bullhorn'], present: ['gift', 'gift box'], briefcase: ['case'], drill: ['power drill'], 'paint roller': ['roller'],
  bell: ['jingle bell'], 'tennis racket': ['tennis racquet', 'racket'], 'boxing gloves': ['boxing glove', 'boxing'], 'bow and arrow': ['archery', 'bow', 'arrow'],
  dartboard: ['darts', 'target', 'bullseye'], 'bowling pin': ['pin'], skis: ['skiing'], 'basketball hoop': ['hoop', 'basketball net'], 'jump rope': ['skipping rope'],
  'playing cards': ['cards', 'deck of cards'], 'beach ball': ['ball'], 'spinning top': ['top'], 'bubble wand': ['bubbles', 'blowing bubbles'], pinwheel: ['paper windmill'],
  slingshot: ['catapult'], saxophone: ['sax'], tambourine: ['tamborine'], maracas: ['shakers'], cymbals: ['cymbal'], 'baseball cap': ['cap', 'ball cap'],
  tiara: ['princess crown'], sweater: ['jumper', 'pullover'], raincoat: ['rain jacket'], swimsuit: ['bathing suit'], bathrobe: ['robe', 'dressing gown'],
  'eye patch': ['pirate patch'], overalls: ['dungarees'], tuxedo: ['suit', 'tux'], 'high heels': ['heels', 'high heel'], 'top hat': ['magician hat'],
  'pine cone': ['pinecone'], raindrop: ['rain', 'water drop', 'drop'], bush: ['shrub', 'hedge'], log: ['wood'], 'tree stump': ['stump'], coral: ['coral reef'],
  cliff: ['cliff edge'], bigfoot: ['sasquatch', 'yeti'], 'sea monster': ['loch ness monster', 'nessie', 'kraken'], genie: ['genie in a bottle', 'magic lamp'],
  gnome: ['garden gnome'], 'police officer': ['policeman', 'cop', 'police'], firefighter: ['fireman'], doctor: ['dr'], magician: ['magic show'],
  'scuba diver': ['diver', 'scuba diving'], sailor: ['sailor man'], 'christmas tree': ['xmas tree'], cauldron: ['witch pot'], potion: ['magic potion'],
  'magic carpet': ['flying carpet'], 'crystal ball': ['fortune teller ball'], hand: ['palm'], tooth: ['teeth'], mustache: ['moustache'], skull: ['skeleton head'],
  footprint: ['footprints', 'foot print'], heart: ['love'], wind: ['windy', 'breeze'], dream: ['dreaming'], nightmare: ['bad dream'], electricity: ['electric'],
  galaxy: ['milky way'], 'solar system': ['planets'], 'movie theater': ['cinema', 'movies', 'movie'], 'traffic jam': ['traffic'], school: ['schoolhouse'],
  restaurant: ['dinner'], subway: ['underground', 'metro'], harbor: ['port', 'marina', 'dock'], 'grocery store': ['supermarket', 'grocery shopping'],
  barbershop: ['barber', 'barber shop'], 'garage sale': ['yard sale'], 'tug-of-war': ['tug a war'], 'hide-and-seek': ['hide n seek'], 'crossword puzzle': ['crossword'],
  maze: ['labyrinth'], graduation: ['graduate'], homework: ['home work'], 'snow day': ['no school'], 'tic-tac-toe': ['noughts and crosses'],
  karate: ['martial arts', 'kung fu'], handstand: ['hand stand'], skydiving: ['sky diving', 'parachuting'], 'rock climbing': ['climbing', 'rock climber'],
  gymnastics: ['gymnast'], marathon: ['running', 'race'], 'relay race': ['relay'], swimming: ['swimmer', 'swim'], tightrope: ['tightrope walker'],
  trapeze: ['trapeze artist'], breakdancing: ['break dance'], karaoke: ['singing'], 'magic trick': ['magic'], snoring: ['snore', 'sleeping'], yawning: ['yawn', 'tired'],
  laughing: ['laugh'], crying: ['cry', 'sad'], sleepwalking: ['sleep walking', 'sleepwalker'], hiccups: ['hiccup'], whisper: ['whispering', 'secret'],
  handshake: ['shaking hands'], hug: ['hugging'], applause: ['clapping', 'clap'], 'high five': ['hi five'], sunscreen: ['sun cream', 'sunblock'], flood: ['flooding'],
  fog: ['foggy', 'mist'], hail: ['hailstorm'], 'tidal wave': ['tsunami', 'big wave'], swamp: ['marsh', 'bog'], canyon: ['grand canyon'], hurricane: ['storm'],
  'invisible man': ['invisible person', 'invisible'], jetpack: ['jet pack'], trapdoor: ['trap door'], 'secret passage': ['secret door', 'secret tunnel'],
  'message in a bottle': ['bottle'], 'disco ball': ['mirror ball', 'disco'], hibernation: ['hibernating', 'hibernate'], receipt: ['bill'], 'photo booth': ['photobooth'],
  babysitter: ['nanny', 'baby sitter'], waiter: ['waitress', 'server'], mechanic: ['car mechanic'], detective: ['sherlock holmes', 'investigator'], twins: ['twin'],
  grandma: ['grandmother', 'granny', 'old lady'], toddler: ['little kid', 'child'], 'fortune teller': ['psychic'], lifeguard: ['life guard'],
  'mad scientist': ['crazy scientist'], tourist: ['traveler'], dentist: ['tooth doctor'],
};
// 'right', 'close' or 'wrong'
export function judge(guess, word) { const g = norm(guess), w = norm(word); if (!g) return 'wrong'; if (g === w || stem(g) === stem(w) || (ALSO[word] || []).some(x => stem(x) === stem(g))) return 'right'; return near(g, w) || (g.length >= 4 && (w.includes(g) || g.includes(w))) ? 'close' : 'wrong'; }
// Points for a right guess: 300 at the start, falling to 100 as the time runs out.
export const pointsAt = (ms, total = TIMES.draw) => 100 + Math.round(200 * Math.max(0, 1 - ms / total) / 10) * 10;
export const ARTIST_EACH = 50, ARTIST_HARD = 100;
export const halfOf = pts => Math.round(pts / 20) * 10;
const eachFor = w => (HARD.has(w) ? ARTIST_HARD : ARTIST_EACH);
export const BET = 50;
export const SMALL = 4;   // up to 4 players everyone draws twice, except in a Short game (Tom, 24 Dec)
export const BIG = 9, BIG_DRAW = 45000;   // from 9 players every turn is 45 s, so everyone can draw (C133)
export const REV = '2026-12-25-kind';   // the category on the phone; was '2026-12-25-half'   // the four words wait behind a "half points" button
// The word as blanks. A letter is filled in at half time and another at three quarters.
export function hint(word, frac) {
  const idx = [...word].map((ch, i) => (ch === ' ' ? -1 : i)).filter(i => i >= 0), show = new Set();
  const n = frac >= 0.75 ? 2 : frac >= 0.5 ? 1 : 0, len = idx.length;
  if (n >= 1 && len > 2) show.add(idx[Math.floor(len / 3)]);
  if (n >= 2 && len > 4) show.add(idx[len - 1]);
  return [...word].map((ch, i) => (ch === ' ' ? ' ' : show.has(i) ? ch : '_'));
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const once = shuffle(players.map(p => p.pid), rnd).slice(0, opts.short ? Math.min(players.length, 4) : players.length);
  const order = !opts.short && players.length <= SMALL ? [...once, ...once] : once;
  // a new deck puts the words this TV hasn't offered first, then the ones offered longest ago (14 Dec)
  const usedWords = (prev?.usedWords || []).filter(i => i < WORDS.length);
  let deck = (prev?.deck || []).filter(i => i < WORDS.length); const hard = deck.filter(i => HARD.has(WORDS[i])).length;
  if (hard < order.length || deck.length - hard < order.length * 2) deck = freshFirst(WORDS.map((_, i) => i), usedWords, rnd);
  const s = {
    game: 'dash', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    order, i: 0, deck, usedWords, choices: [], word: null, strokes: [], feed: [], got: {}, startAt: 0, result: null, settled: false, settleAt: 0,
    phase: 'pick', deadline: 0, drawMs: players.length >= BIG ? BIG_DRAW : TIMES.draw, bets: {},
  };
  toPick(s, Date.now());
  return s;
}
const artist = s => s.order[s.i];
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
function toPick(s, now) {
  const take = ok => { const k = s.deck.findIndex(i => ok(WORDS[i])); return s.deck.splice(Math.max(0, k), 1)[0]; };
  const dealt = [take(w => !HARD.has(w)), take(w => !HARD.has(w)), take(w => HARD.has(w))];   // two everyday ones, then the hard one
  s.usedWords = remember(s.usedWords, dealt, WORDS.length);
  s.choices = dealt.map(i => WORDS[i]); s.word = null; s.strokes = []; s.feed = []; s.got = {}; s.bets = {}; s.result = null; s.settled = false;
  s.phase = 'pick'; s.round++; s.deadline = now + TIMES.pick;
}
function toDraw(s, now, word) {
  s.word = word; s.phase = 'draw'; s.round++; s.startAt = now; s.deadline = now + (s.drawMs || TIMES.draw);
  // Four choices (review 19 Dec, Tom's pick): after CHOICE_AT, anyone still guessing may see four words, one pick. They stay
  // hidden until the player taps to agree to half points (Tom, 25 Dec: showing them to everyone gave the word away); from
  // then on a right answer is worth half, picked or typed. Three other words from near it in the list, which is grouped by kind, so a cat is
  // offered with other animals (24 Dec: "cat, passport, volcano, yoga" gave it away). Never another name for the same thing.
  let h = 0; for (const c of word) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const at = WORDS.indexOf(word), others = [], ring = []; for (let k = 1; k <= 24; k++) ring.push(at + k, at - k);
  const near8 = ring.map(i => WORDS[i]).filter(w => w && judge(w, word) === 'wrong' && judge(word, w) === 'wrong').slice(0, 8);
  for (let k = 0; others.length < 3 && near8.length; k++) others.push(near8.splice((h >> (k * 4)) % near8.length, 1)[0]);
  const four = [word, ...others]; s.four = four.map((w, i) => [w, (h >> (i * 3)) & 7]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  s.fourOpen = false; s.picked4 = {}; s.half = {};
}
function result(s, now) {
  const before = { ...s.scores }, n = Object.keys(s.got).length;
  Object.entries(s.got).forEach(([pid, g]) => (s.scores[pid] += g.pts));
  s.scores[artist(s)] += n * eachFor(s.word);
  const all = s.players.every(p => p.pid === artist(s) || s.got[p.pid]);
  const won = Object.entries(s.bets || {}).filter(([, b]) => b === all).map(([pid]) => pid);
  won.forEach(pid => (s.scores[pid] += BET));
  (s.gallery ||= []).push({ pid: artist(s), word: s.word, strokes: s.strokes });   // for the end gallery (review 19 Dec)
  s.result = { before, artistPts: n * eachFor(s.word), hard: HARD.has(s.word), all, betWon: won, betLost: Object.keys(s.bets || {}).filter(pid => !won.includes(pid)) };
  s.settled = false; s.settleAt = now + TIMES.settle;
  s.phase = 'result'; s.round++; s.deadline = s.settleAt + TIMES.after;
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'pick' && a.type === 'word' && pid === artist(s)) { const w = s.choices[Number(a.i)]; if (w) toDraw(s, now, w); return s; }
  if (s.phase === 'gallery' && a.type === 'gvote') {
    const i = Number(a.i); if (s.gallery[i] && s.gallery[i].pid !== pid && s.gvotes[pid] === undefined) s.gvotes[pid] = i;
    if (s.players.every(p => s.gvotes[p.pid] !== undefined || s.gallery.every(g => g.pid === p.pid))) endGallery(s);
    return s;
  }
  if (s.phase !== 'draw') return s;
  if (pid === artist(s)) { if (a.type === 'draft' || a.type === 'draw') s.strokes = cleanStrokes(a.strokes); return s; }
  if (a.type === 'bet' && s.got[pid] && s.bets[pid] === undefined && typeof a.all === 'boolean') { s.bets[pid] = a.all; return s; }
  if (a.type === 'half') { if (s.fourOpen && !s.got[pid]) (s.half ||= {})[pid] = true; return s; }
  if (a.type === 'pick4' && s.half?.[pid] && !s.got[pid] && s.picked4[pid] === undefined) {
    const i = Number(a.i); if (!s.four?.[i]) return s;
    s.picked4[pid] = i;
    if (s.four[i] === s.word) { s.got[pid] = { ms: now - s.startAt, pts: halfOf(pointsAt(now - s.startAt, s.drawMs)), easy: true }; s.feed.push({ pid, ok: true }); }
    else s.feed.push({ pid, text: null, pick: true });
    if (s.players.every(p => p.pid === artist(s) || s.got[p.pid])) result(s, now);
    return s;
  }
  if (a.type !== 'guess' || s.got[pid]) return s;
  const text = String(a.text || '').replace(/\s+/g, ' ').trim().slice(0, 24); if (!text || isRude(text)) return s;
  const j = judge(text, s.word);
  if (j === 'right') { const pts = pointsAt(now - s.startAt, s.drawMs); s.got[pid] = { ms: now - s.startAt, pts: s.half?.[pid] ? halfOf(pts) : pts }; s.feed.push({ pid, ok: true }); }
  else s.feed.push({ pid, text: j === 'close' ? null : text, close: j === 'close' });   // a near miss is never shown, so it cannot give the word away
  if (s.feed.length > 40) s.feed = s.feed.slice(-40);
  if (s.players.every(p => p.pid === artist(s) || s.got[p.pid])) result(s, now);
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'pick') toDraw(s, now, s.choices[Math.floor(rnd() * s.choices.length)]);
  else if (s.phase === 'draw') result(s, now);
  else if (s.phase === 'result') { if (s.i + 1 >= s.order.length) toGallery(s, now); else { s.i++; toPick(s, now); } }
  else if (s.phase === 'gallery') endGallery(s);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'result' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  if (s.phase === 'draw' && !s.fourOpen && now >= s.startAt + CHOICE_AT) { s.fourOpen = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

// The end gallery (review 19 Dec, Tom's pick): every drawing in a strip; each player votes for one that isn't theirs.
// The most-voted gets the "Best drawing" award in the ceremony (no points: the scores are already final).
function toGallery(s, now) {
  const art = (s.gallery || []).filter(g => g.strokes?.length);
  if (art.length < 2 || s.players.length < 3) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  s.gallery = art; s.gvotes = {}; s.phase = 'gallery'; s.round++; s.deadline = now + GALLERY_MS;
}
function endGallery(s) {
  const n = s.gallery.map((_, i) => Object.values(s.gvotes || {}).filter(x => x === i).length), top = Math.max(0, ...n);
  s.bestArt = top && n.filter(x => x === top).length === 1 ? n.indexOf(top) : null;
  s.phase = 'over'; s.round++; s.deadline = 0;
}
export function endAwards(s) { const g = s.bestArt != null ? s.gallery?.[s.bestArt] : null; return g ? [['🖼️ Best drawing', nameOf(s, g.pid), `“${g.word}”, the room's favorite`]] : []; }
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'pick') return s.i === 0 ? 'Welcome to Sketch Sprint! One of you draws, and everyone else races to guess the word.' : say(['New artist!', 'Next up.', 'Pencils ready.', 'Someone new at the easel.'], s.i);
  if (s.phase === 'draw') return say(['Go!', 'Draw!', 'What is it? Start guessing!', 'Off you go!'], s.i);
  if (s.phase === 'result') { const n = Object.keys(s.got).length, all = s.players.length - 1; return `The word was ${s.word}.${!n ? ' Nobody got it!' : n === all ? ' Everyone got it!' : ''}`; }
  if (s.phase === 'gallery') return 'The gallery! Vote for your favorite drawing on your phone.';
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'pick') return s.i === 0 ? { sound: 'fanfare', wait: 1500, title: 'Sketch Sprint', sub: 'Draw it. Guess it. Fast.' } : { sound: 'join', wait: 600 };
  if (s.phase === 'draw') return { sound: 'scribble', wait: 0 };
  if (s.phase === 'result') return s.settled ? null : { sound: 'stamp', wait: TIMES.settle - 400 };
  if (s.phase === 'gallery') return { sound: 'fanfare', wait: 1200, title: 'The gallery', sub: 'Vote for your favorite' };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) { const f = s.feed[s.feed.length - 1]; return s.phase === 'draw' && f?.ok ? { id: 'g' + s.i + '.' + Object.keys(s.got).length, sound: 'points' } : null; }

export function botAct(v, rnd = Math.random) {
  // A bot artist picks a word it can draw when it has the choice, and draws it stroke by stroke.
  if (v.phase === 'pick' && v.choices) { const can = v.choices.findIndex(w => artFor(w)); return { type: 'word', i: can >= 0 ? can : Math.floor(rnd() * 3) }; }
  if (v.phase === 'draw' && v.artist) { const full = botArt(v.word, () => 0.5) || null; if (!full) return rnd() < 0.3 ? { type: 'draft', strokes: botDoodle(rnd) } : null; const n = Math.min(full.length, (v.botStep || 0) + 1); return { type: 'draft', strokes: full.slice(0, n) }; }
  if (v.phase === 'gallery' && v.gvote === null) { const c = v.gallery.filter(g => !g.mine); return c.length ? { type: 'gvote', i: c[Math.floor(rnd() * c.length)].i } : null; }
  if (v.phase === 'draw' && v.got && v.bet === null && !v.artist) return rnd() < 0.3 ? { type: 'bet', all: rnd() < 0.5 } : null;
  if (v.phase === 'draw' && !v.got && rnd() < 0.12) return { type: 'guess', text: rnd() < 0.5 ? v._a : ['potato', 'a blob', 'spaghetti?', 'my uncle'][Math.floor(rnd() * 4)] };
  return null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, artist: nameOf(s, artist(s)), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'draw') {
    v.strokes = s.strokes; v.kind = kindOf(s.word); v.hint = hint(s.word, (now - s.startAt) / (s.drawMs || TIMES.draw));
    v.feed = s.feed.slice(-6).map(f => ({ name: nameOf(s, f.pid), ok: !!f.ok, close: !!f.close, text: f.text || '' }));
    const last = Object.entries(s.got).sort((a, b) => b[1].ms - a[1].ms)[0]; if (last) v.lastGot = { name: nameOf(s, last[0]), pts: last[1].pts, first: Object.keys(s.got).length === 1 };
    v.got = Object.keys(s.got).length; v.guessers = s.players.length - 1; v.worth = pointsAt(now - s.startAt, s.drawMs); v.bets = Object.keys(s.bets || {}).length;
  }
  if (s.phase === 'gallery') { v.gallery = s.gallery.map(g => ({ name: nameOf(s, g.pid), word: g.word, strokes: g.strokes })); v.voted = Object.keys(s.gvotes || {}).length; }
  if (s.phase === 'result') {
    v.settled = !!s.settled; v.word = s.word; v.strokes = s.strokes; v.artistPts = s.result.artistPts; v.hard = !!s.result.hard;
    v.rows = Object.entries(s.got).sort((a, b) => a[1].ms - b[1].ms).map(([pid, g]) => ({ name: nameOf(s, pid), secs: Math.round(g.ms / 100) / 10, pts: g.pts }));
    v.missed = s.players.filter(p => p.pid !== artist(s) && !s.got[p.pid]).map(p => p.name);
    v.betWon = (s.result.betWon || []).map(p => nameOf(s, p)); v.betLost = (s.result.betLost || []).length; v.all = s.result.all;
    if (!s.settled) v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.result.before[p.pid] })).sort((a, b) => b.score - a.score);
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const mine = pid === artist(s), v = { phase: s.phase, n: s.i + 1, of: s.order.length, artist: mine, artistName: nameOf(s, artist(s)), score: s.scores[pid] };
  if (s.phase === 'pick' && mine) { v.choices = s.choices; v.hard = s.choices.map(w => HARD.has(w)); }
  if (s.phase === 'draw') {
    if (mine) { v.word = s.word; v.gotN = Object.keys(s.got).length; if (String(pid).startsWith('bot-')) v.botStep = s.strokes.length; }
    else { v.kind = kindOf(s.word); v.got = s.got[pid] ? s.got[pid].pts : 0; v.bet = s.bets?.[pid] ?? null; const last = [...s.feed].reverse().find(f => f.pid === pid); v.last = last ? (last.close ? 'close' : last.ok ? 'right' : last.pick ? 'pick' : 'wrong') : ''; if (!s.got[pid]) { if (s.half?.[pid]) { v.half = true; if (s.picked4?.[pid] === undefined) v.four = s.four; } else if (s.fourOpen) v.offer = true; } v.tries = s.feed.filter(f => f.pid === pid).length; if (String(pid).startsWith('bot-')) v._a = s.word; }
  }
  if (s.phase === 'result') { v.settled = !!s.settled; if (s.settled) { v.word = s.word; v.pts = mine ? s.result.artistPts : s.got[pid]?.pts || 0; v.betWon = (s.result.betWon || []).includes(pid); if (v.betWon) v.pts += BET; } else v.score = s.result.before[pid]; }
  if (s.phase === 'gallery') { v.gallery = s.gallery.map((g, i) => ({ i, word: g.word, by: nameOf(s, g.pid), mine: g.pid === pid })); v.gvote = s.gvotes?.[pid] ?? null; }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); }
  return v;
}

// ---------- renderers ----------
let resKey = '', gotSeen = '';
// Somebody got it (Tom's flag 163, 14 Dec: "should be more exciting"): their name bursts onto the TV with the points and
// a cheer, a bigger one for the first. Never the word: the others are still guessing.
function gotBurst(v) {
  const k = `${v.n}:${v.got}`; if (k === gotSeen) return; const was = gotSeen; gotSeen = k;
  if (!v.lastGot || !was.startsWith(v.n + ':')) return;
  const g = v.lastGot, t = document.createElement('div'); t.className = 'gotfly ddgot' + (g.first ? ' first' : '');
  t.innerHTML = `<small>${g.first ? 'First to get it!' : 'Got it!'}</small><b>${esc(g.name)}</b><em>+${g.pts}</em>`;
  document.body.append(t); setTimeout(() => t.remove(), 2500);
  import('../sfx.js').then(m => { m.play(g.first ? 'fanfare' : 'lockin'); if (g.first) setTimeout(() => m.play('cheer'), 350); }).catch(() => {});
}
export function renderTV(v, el) {
  if (v.phase === 'draw') gotBurst(v);
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'gallery') h = `<p class="cat">The gallery · vote on your phone <span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span></p><div class="ddgal">${v.gallery.map((g, i) => `<div class="ddgcard" style="--i:${i}"><div class="ddgpic">${svgFor(g.strokes)}</div><b>${i + 1}. ${esc(g.word)}</b><small>${esc(g.name)}</small></div>`).join('')}</div><p class="muted center">${v.voted} voted</p><button class="btn ghost" data-host="next">Finish</button>`;
  if (v.phase === 'pick') h = `<p class="cat">Drawing ${v.n} of ${v.of}</p><div class="owbig"><b>${esc(v.artist)} is choosing a word…</b><span>Everyone else: get ready to guess on your phone.</span></div>`;
  if (v.phase === 'draw') h = `<p class="cat">Drawing ${v.n} of ${v.of} · ${esc(v.artist)} is drawing <span class="clock small ${v.left <= 10 ? 'hurry' : ''}">${v.left}</span></p>
    <div class="ddrow"><div class="ddpic">${svgFor(v.strokes)}</div><div class="ddside">${v.kind ? `<p class="ddkind">${esc(v.kind)}</p>` : ''}<div class="ddhint">${v.hint.map(ch => (ch === ' ' ? '<i class="sp"></i>' : `<i>${ch === '_' ? '' : esc(ch.toUpperCase())}</i>`)).join('')}</div>
      <p class="ddmeta"><b>${v.got} of ${v.guessers}</b> got it · worth <b>${v.worth}</b> now${v.bets ? ` · ${v.bets} bet${v.bets === 1 ? '' : 's'} in` : ''}</p>
      <div class="ddfeed">${v.feed.map(f => `<div class="${f.ok ? 'ok' : f.close ? 'close' : ''}"><b>${esc(f.name)}</b> ${f.ok ? 'got it! ✓' : f.close ? 'is so close…' : `“${esc(f.text)}”`}</div>`).join('')}</div></div></div>
    <button class="btn ghost" data-host="next">Show the word</button>`;
  if (v.phase === 'result') {
    const key = 'r' + v.n;
    if (resKey !== key) { resKey = key; import('../sfx.js').then(m => { v.rows.forEach((_, i) => setTimeout(() => m.play(i === 0 ? 'win' : 'points'), 700 + i * 350)); if (!v.rows.length) setTimeout(() => m.play('groan'), 700); }).catch(() => {}); }
    h = `<p class="cat">Drawing ${v.n} of ${v.of} · by ${esc(v.artist)}</p><div class="ddrow"><div class="ddpic">${svgFor(v.strokes)}</div><div class="ddside"><h2 class="ddword">${esc(v.word)}</h2>
      <div class="ddrows ${v.rows.length > 5 ? 'many' : ''}">${v.rows.map((r, i) => `<div class="pdrow ${i === 0 ? 'best' : ''}" style="animation-delay:${700 + i * 350}ms"><b>${esc(r.name)}</b><span>${r.secs}s</span><em>+${r.pts}</em></div>`).join('') || '<p class="tsrule"><b>Nobody got it!</b></p>'}
      ${v.artistPts ? `<div class="pdrow art" style="animation-delay:${700 + v.rows.length * 350}ms"><b>🎨 ${esc(v.artist)}</b><span>for drawing ${v.hard ? 'a hard one' : 'it'}</span><em>+${v.artistPts}</em></div>` : ''}</div>
      ${v.missed.length && v.rows.length ? `<p class="ddmeta">Stumped: ${v.missed.map(esc).join(', ')}</p>` : ''}
      ${v.betWon.length || v.betLost ? `<div class="pdrow bet" style="animation-delay:${900 + (v.rows.length + 1) * 350}ms"><b>🎲 ${v.betWon.length ? v.betWon.map(esc).join(', ') : 'Nobody'}</b><span>${v.all ? 'bet the whole room gets it' : 'bet someone is stumped'}</span><em>${v.betWon.length ? `+${BET}` : '–'}</em></div>` : ''}</div></div><button class="btn" data-host="next">${v.n < v.of ? 'Next drawing' : 'Finish'}</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel dd">${h}</div>${scores}</div>`;
}

let typed = { key: '', text: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'gallery') {
    if (v.gvote !== null) { el.innerHTML = `<h2>Voted!</h2><p class="say">You picked “${esc(v.gallery[v.gvote].word)}” by ${esc(v.gallery[v.gvote].by)}.</p>`; return; }
    el.innerHTML = `<h2>Best drawing?</h2><p class="muted">Look at the TV and pick your favorite.</p><div class="opts">${v.gallery.filter(g => !g.mine).map(g => `<button class="opt" data-gv="${g.i}">${g.i + 1}. ${esc(g.word)}<small> · ${esc(g.by)}</small></button>`).join('')}</div>`;
    el.querySelectorAll('[data-gv]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-gv]').forEach(x => (x.disabled = true)); send({ type: 'gvote', i: +b.dataset.gv }); }));
    return;
  }
  if (v.phase === 'result') { el.innerHTML = !v.settled ? '<h2>Watch the TV…</h2>' : `<h2 class="${v.pts ? 'win' : ''}">It was “${esc(v.word)}”</h2><p class="say">${v.pts ? `+${v.pts}` : v.artist ? 'Nobody got it this time.' : 'No points this time.'}</p><p class="muted">${v.score.toLocaleString()} points</p>`; return; }
  if (v.phase === 'pick') {
    if (!v.artist) { el.innerHTML = `<h2>${esc(v.artistName)} is choosing a word</h2><p class="say">Get ready to guess.</p>`; return; }
    el.innerHTML = `<h2>You're drawing! Pick a word</h2><div class="opts">${v.choices.map((w, i) => `<button class="opt" data-i="${i}">${esc(w)}<small> · ${v.hard?.[i] ? `🔥 Hard: ${ARTIST_HARD}` : ARTIST_EACH} for each player who gets it</small></button>`).join('')}</div><p class="muted">No letters or numbers in your drawing.</p>`;
    el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => send({ type: 'word', i: +b.dataset.i })));
    return;
  }
  if (v.artist) {
    // The pad stays put while guesses come in; only the line above it changes.
    const key = 'dash' + v.n, note = `${v.gotN} got it so far`;
    if (el.querySelector('#skc') && el.dataset.pad === key) { const c = el.querySelector('#ddn'); if (c) c.textContent = note; return; }
    el.dataset.pad = key;
    mountPad(el, key, `<p class="muted">Draw this. It shows on the TV as you go. <span id="ddn">${note}</span></p><p class="tq small skwhat">${esc(v.word)}</p>`, send, { live: 350 });
    return;
  }
  delete el.dataset.pad;
  // A finder bets +50 on the rest of the room (C134): one tap, then wait.
  if (v.got) {
    el.innerHTML = `<h2 class="win">Got it! +${v.got}</h2><p class="say">Shh. Don't give it away.</p>${v.bet === null ? `<h3>Bet +${BET}: will everyone get it?</h3>${pick2([{ d: 'data-bet="1"', pic: 'bulb-on', t: 'Everyone gets it', tone: 'warm' }, { d: 'data-bet="0"', pic: 'bulb-off', t: 'Someone is stumped', tone: 'cool' }])}` : `<p class="muted">🎲 You bet ${v.bet ? 'everyone gets it' : 'someone is stumped'}.</p>`}`;
    el.querySelectorAll('[data-bet]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-bet]').forEach(x => { x.disabled = true; x.classList.toggle('picked', x === b); }); send({ type: 'bet', all: b.dataset.bet === '1' }); }));
    return;
  }
  const key = 'g' + v.n; if (typed.key !== key) typed = { key, text: '', tries: -1 };
  // The help under the box: first only an offer; the four words are not even sent to the phone until the player takes it.
  const help = v.four ? `<p class="muted small">Pick one (one try). A right answer is worth half now.</p><div class="opts">${v.four.map((w, i) => `<button class="opt" data-four="${i}">${esc(w)}</button>`).join('')}</div>`
    : v.half ? '<p class="muted small">A right answer is worth half now.</p>'
      : v.offer ? '<p class="muted small">Stuck?</p><button class="btn ghost" type="button" id="ddhalf" style="width:100%">Show 4 choices for half points</button>' : '';
  const wire = () => {
    el.querySelectorAll('[data-four]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-four]').forEach(x => (x.disabled = true)); send({ type: 'pick4', i: +b.dataset.four }); }));
    const hb = el.querySelector('#ddhalf'); if (hb) { const at = Date.now(); hb.onclick = () => { if (Date.now() - at < 700) return;   // it has only just appeared: that tap was meant for something else (Tom's flag 231)
      hb.disabled = true; el.querySelector('#ddi')?.blur(); send({ type: 'half' }); }; }   // blur: the keyboard would cover the choices
  };
  // redraw only when a guess has come back, so typing is never interrupted; the help changes by itself
  const box = el.querySelector('.ddfour');
  if (el.querySelector('#ddf') && box && typed.tries === v.tries) { if (typed.help !== help) { typed.help = help; box.innerHTML = help; wire(); } return; }
  typed.tries = v.tries; typed.help = help;
  el.innerHTML = `<p class="muted">${esc(v.artistName)} is drawing. Watch the TV.</p><h2>What is it?</h2>${v.kind ? `<p class="ddkind">${esc(v.kind)}</p>` : ''}<form id="ddf"><input id="ddi" maxlength="24" autocomplete="off" autocapitalize="off" placeholder="Type a guess" value="${esc(typed.text)}"><button class="btn" type="submit">Guess</button></form><p class="${v.last === 'close' ? 'win' : 'lose'}" id="ddmsg">${v.last === 'close' ? 'So close! Check the spelling, or say the whole name.' : v.last === 'wrong' ? 'Nope. Try again!' : v.last === 'pick' ? 'Not that one. Keep typing!' : ''}</p><div class="ddfour">${help}</div>`;
  wire();
  const f = el.querySelector('#ddf'), inp = f.querySelector('#ddi'); inp.oninput = () => { typed.text = inp.value; }; if (!v.four) inp.focus();
  f.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; typed.text = ''; inp.value = ''; send({ type: 'guess', text: t }); };
}
