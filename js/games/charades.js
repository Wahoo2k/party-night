// Picture Charades: the actor's phone shows a picture card. Act it out, no talking! When someone guesses,
// the actor taps their name and both get a point. Pictures mean kids who can't read yet can play too.
import { esc, resultBeat } from '../ui.js';
import { quote } from '../reel.js';
import { typedMatch, logTyped, typeHtml, wireType, tickerHtml } from './watch.js';

import { freshFirst, remember } from './cards.js';
import { line, toName, winnerLine, winnerSay } from './say.js';
export const meta = {
  noBots: true,   // this game is about moving, miming or talking aloud, which a bot can't do (Tom, 22 Dec)
  id: 'charades',
  name: 'Picture Charades',
  min: 3,
  max: 20,
  blurb: 'Act out the picture on your phone. Great for kids who can\'t read yet.',
  kids: true,
};

export const CARDS = [
  ['🐘', 'Elephant'], ['🐒', 'Monkey'], ['🐍', 'Snake'], ['🐸', 'Frog'], ['🐧', 'Penguin'], ['🦀', 'Crab'], ['🐔', 'Chicken'], ['🐶', 'Dog'], ['🐱', 'Cat'], ['🐰', 'Bunny'],
  ['🦁', 'Lion'], ['🐻', 'Bear'], ['🦘', 'Kangaroo'], ['🐟', 'Fish'], ['🦋', 'Butterfly'], ['🐝', 'Bee'], ['🐢', 'Turtle'], ['🦖', 'Dinosaur'], ['🐴', 'Horse'], ['🦆', 'Duck'],
  ['⚽', 'Soccer'], ['🏀', 'Basketball'], ['🏊', 'Swimming'], ['🚴', 'Riding a bike'], ['⛷️', 'Skiing'], ['🎳', 'Bowling'], ['🥊', 'Boxing'], ['🏄', 'Surfing'], ['🎣', 'Fishing'], ['🧗', 'Climbing'],
  ['🎸', 'Guitar'], ['🥁', 'Drums'], ['🎺', 'Trumpet'], ['🎻', 'Violin'], ['🎹', 'Piano'], ['🎤', 'Singing'], ['💃', 'Dancing'], ['👻', 'Ghost'], ['🧟', 'Zombie'], ['🤖', 'Robot'],
  ['🦸', 'Superhero'], ['🧙', 'Wizard'], ['🧜', 'Mermaid'], ['🏴‍☠️', 'Pirate'], ['👑', 'King'], ['🤡', 'Clown'], ['👨‍🚀', 'Astronaut'], ['👩‍🍳', 'Chef'], ['👮', 'Police officer'], ['🧑‍🚒', 'Firefighter'],
  ['🍦', 'Ice cream'], ['🍕', 'Pizza'], ['🍌', 'Banana'], ['🍝', 'Spaghetti'], ['🍿', 'Popcorn'], ['🌭', 'Hot dog'], ['🍉', 'Watermelon'], ['🥞', 'Pancakes'], ['🍋', 'Lemon'], ['🎂', 'Birthday cake'],
  ['🚗', 'Driving'], ['✈️', 'Airplane'], ['🚀', 'Rocket'], ['🚂', 'Train'], ['🚁', 'Helicopter'], ['⛵', 'Sailboat'], ['🛹', 'Skateboard'], ['🚲', 'Bicycle'], ['🛸', 'Flying saucer'], ['🚒', 'Fire truck'],
  ['🪥', 'Brushing teeth'], ['😴', 'Sleeping'], ['🧹', 'Sweeping'], ['📸', 'Taking a photo'], ['🎁', 'Opening a present'], ['🛁', 'Taking a bath'], ['📞', 'Phone call'], ['🪁', 'Flying a kite'], ['🧊', 'Freezing cold'], ['🔥', 'Too hot'],
  ['☔', 'Rain'], ['⛄', 'Snowman'], ['🌋', 'Volcano'], ['🌪️', 'Tornado'], ['🌈', 'Rainbow'], ['🎈', 'Balloon'], ['🪄', 'Magic trick'], ['🎢', 'Roller coaster'], ['🤧', 'Sneezing'], ['🥶', 'Shivering'],
  ["🦒", "Giraffe"], ["🦓", "Zebra"], ["🐊", "Crocodile"], ["🦅", "Eagle"], ["🦉", "Owl"], ["🐌", "Snail"], ["🕷️", "Spider"], ["🐙", "Octopus"], ["🦈", "Shark"], ["🐳", "Whale"], ["🐷", "Pig"], ["🐮", "Cow"], ["🐑", "Sheep"], ["🐓", "Rooster"], ["🦩", "Flamingo"], ["🐿️", "Squirrel"], ["🦇", "Bat"], ["🐛", "Caterpillar"], ["🦍", "Gorilla"], ["🐘", "Baby elephant"],
  ["🏈", "Football"], ["⚾", "Baseball"], ["🎾", "Tennis"], ["🏐", "Volleyball"], ["⛳", "Golf"], ["🏹", "Archery"], ["🤸", "Cartwheel"], ["🏋️", "Lifting weights"], ["🧘", "Yoga"], ["⛸️", "Ice skating"], ["🚣", "Rowing a boat"], ["🤿", "Snorkeling"], ["🪂", "Parachute"], ["🥋", "Karate"], ["🤹", "Juggling"],
  ["👨‍⚕️", "Doctor"], ["🧑‍🏫", "Teacher"], ["🧑‍🌾", "Farmer"], ["🕵️", "Detective"], ["👷", "Builder"], ["🧑‍🔧", "Mechanic"], ["🦷", "Dentist"], ["📮", "Mail carrier"], ["💇", "Haircut"], ["🧑‍🎨", "Painter"],
  ["🧺", "Folding laundry"], ["🧽", "Washing dishes"], ["🍳", "Cooking eggs"], ["🥪", "Making a sandwich"], ["☕", "Drinking hot coffee"], ["🛒", "Grocery shopping"], ["🚿", "Taking a shower"], ["🎮", "Playing video games"], ["📚", "Reading a book"], ["🧶", "Knitting"], ["🪴", "Watering plants"], ["🐕", "Walking the dog"], ["🔨", "Hammering"], ["🧳", "Packing a suitcase"], ["🏕️", "Camping"], ["🎆", "Fireworks"], ["🎃", "Carving a pumpkin"], ["🎄", "Decorating a tree"], ["🏰", "Building a sandcastle"], ["🪥", "Flossing"],
  ["🐉", "Dragon"], ["🧚", "Fairy"], ["🧛", "Vampire"], ["🧞", "Genie"], ["🦄", "Unicorn"], ["👽", "Alien"], ["🤠", "Cowboy"], ["🥷", "Ninja"], ["👸", "Princess"], ["🎅", "Santa"], ["🤴", "Knight"], ["🧜‍♂️", "Sea monster"],
  ["🍔", "Eating a burger"], ["🌮", "Taco"], ["🍩", "Donut"], ["🥨", "Pretzel"], ["🌽", "Corn on the cob"], ["🍭", "Lollipop"], ["🥤", "Milkshake"], ["🧀", "Cheese"], ["🥕", "Carrot"], ["🍇", "Grapes"],
  ["🚜", "Tractor"], ["🚌", "School bus"], ["🏍️", "Motorcycle"], ["🛶", "Canoe"], ["🚤", "Speedboat"], ["🛷", "Sledding"], ["🎈", "Hot air balloon"], ["🚑", "Ambulance"],
  ["🤧", "Having a cold"], ["😂", "Laughing"], ["😱", "Scared"], ["🥱", "Yawning"], ["🤫", "Being quiet"], ["🤒", "Feeling sick"], ["😎", "Being cool"], ["🤔", "Thinking hard"],
  // 5 Dec, content depth run
  ['🐎', 'Riding a horse'], ['🦜', 'Parrot'], ['🦔', 'Hedgehog'], ['🐪', 'Camel'], ['🦥', 'Sloth'], ['🦚', 'Peacock'],
  ['🐺', 'Wolf howling'], ['🦭', 'Seal'], ['🐁', 'Mouse'], ['🦌', 'Deer'], ['🐜', 'Ant'], ['🐠', 'Goldfish'],
  ['🦎', 'Lizard'], ['🐐', 'Goat'], ['🦃', 'Turkey'], ['🏓', 'Ping pong'], ['🏒', 'Hockey'], ['🥅', 'Goalkeeper'],
  ['🤾', 'Dodgeball'], ['🏇', 'Horse race'], ['🛼', 'Roller skating'], ['🤺', 'Sword fight'], ['🪃', 'Boomerang'], ['🥏', 'Frisbee'],
  ['🎯', 'Darts'], ['🪘', 'Bongo drums'], ['🎷', 'Saxophone'], ['🪗', 'Accordion'], ['🎼', 'Conductor'], ['🩰', 'Ballerina'],
  ['🧑‍✈️', 'Pilot'], ['🧑‍🚀', 'Floating in space'], ['🧑‍🔬', 'Scientist'], ['💂', 'Royal guard'], ['🧑‍⚖️', 'Judge'], ['🤵', 'Waiter'],
  ['🧑‍🌾', 'Milking a cow'], ['🧙', 'Casting a spell'], ['🧌', 'Troll'], ['🤖', 'Robot dance'], ['🥚', 'Cracking an egg'], ['🧁', 'Cupcake'],
  ['🍜', 'Slurping noodles'], ['🥢', 'Chopsticks'], ['🧃', 'Juice box'], ['🫖', 'Pouring tea'], ['🍗', 'Drumstick'], ['🥜', 'Peanut butter'],
  ['🛏️', 'Making the bed'], ['🪟', 'Washing a window'], ['🧴', 'Sunscreen'], ['🪒', 'Shaving'], ['💤', 'Snoring'], ['⏰', 'Alarm clock'],
  ['🪞', 'Looking in a mirror'], ['🧦', 'Putting on socks'], ['👔', 'Tying a tie'], ['🪮', 'Combing hair'], ['🧼', 'Washing hands'], ['🚪', 'Knocking on a door'],
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  ['🐆', 'Cheetah'], ['🦏', 'Rhino'], ['🦛', 'Hippo'], ['🐨', 'Koala'], ['🐼', 'Panda'], ['🦝', 'Raccoon'], ['🦨', 'Skunk'], ['🦦', 'Otter'],
  ['🦫', 'Beaver'], ['🐬', 'Dolphin'], ['🦞', 'Lobster'], ['🐡', 'Puffer fish'], ['🦑', 'Squid'], ['🐞', 'Ladybug'], ['🦟', 'Mosquito'],
  ['🦂', 'Scorpion'], ['🦗', 'Cricket'], ['🐥', 'Baby chick'], ['🦢', 'Swan'], ['🕊️', 'Dove'], ['🦙', 'Llama'], ['🐀', 'Rat'], ['🐂', 'Bull'],
  ['🐈', 'Cat stretching'], ['🐕‍🦺', 'Dog begging'], ['🏸', 'Badminton'], ['🏏', 'Batting in cricket'], ['🏉', 'Rugby'], ['🥌', 'Curling'],
  ['🛝', 'Playground slide'], ['🪢', 'Jump rope'], ['🎠', 'Merry-go-round'], ['🎡', 'Ferris wheel'], ['🪕', 'Banjo'], ['🪈', 'Flute'], ['📯', 'Bugle'],
  ['🎶', 'Humming'], ['👏', 'Clapping'], ['🫡', 'Saluting'], ['🤝', 'Shaking hands'], ['🙌', 'High five'], ['👋', 'Waving goodbye'],
  ['💪', 'Showing muscles'], ['🙈', 'Peekaboo'], ['🤗', 'Big hug'], ['😭', 'Crying'], ['😡', 'Angry'], ['😋', 'Yummy'], ['😵‍💫', 'Dizzy'],
  ['🤭', 'Giggling'], ['🧑‍🍼', 'Rocking a baby'], ['🍼', 'Drinking a bottle'], ['👓', 'Putting on glasses'], ['🧢', 'Putting on a hat'],
  ['🧤', 'Putting on gloves'], ['👢', 'Pulling on boots'], ['🎒', 'Backpack'], ['👜', 'Purse'], ['💍', 'Putting on a ring'], ['💄', 'Lipstick'],
  ['⏱️', 'Stopwatch'], ['🔔', 'Ringing a bell'], ['🔦', 'Flashlight'], ['🕯️', 'Blowing out a candle'], ['🪓', 'Chopping wood'], ['🪚', 'Sawing'],
  ['🪛', 'Screwdriver'], ['🧲', 'Magnet'], ['🔭', 'Telescope'], ['🔬', 'Microscope'], ['💡', 'Good idea'], ['✏️', 'Writing'], ['🖍️', 'Coloring'],
  ['✂️', 'Cutting paper'], ['📏', 'Measuring'], ['📖', 'Turning a page'], ['💌', 'Sending a letter'], ['🗺️', 'Reading a map'],
  ['🚦', 'Traffic light'], ['🛑', 'Stop'], ['⚓', 'Dropping an anchor'], ['🚸', 'Crossing the street'], ['🛗', 'Elevator'], ['🪜', 'Climbing a ladder'],
  ['🌳', 'Tree'], ['🌻', 'Smelling a flower'], ['🍎', 'Picking apples'], ['🌙', 'Moon'], ['⭐', 'Reaching for a star'], ['☀️', 'Sunny day'],
  ['🌬️', 'Windy day'], ['⚡', 'Lightning'], ['🌊', 'Big wave'], ['🍞', 'Bread'], ['🥧', 'Pie in the face'], ['🍯', 'Sticky honey'],
  ['🥣', 'Eating cereal'], ['🍟', 'French fries'], ['🌶️', 'Hot pepper'], ['🥥', 'Coconut'], ['🍍', 'Pineapple'], ['🥦', 'Yucky broccoli'],
  ['🍫', 'Chocolate bar'], ['🍬', 'Unwrapping candy'], ['🍜', 'Hot soup'], ['🐣', 'Hatching from an egg'], ['🗽', 'Statue'], ['🎪', 'Circus'],
  ['🪆', 'Doll'], ['🧸', 'Teddy bear'], ['🫧', 'Blowing bubbles'], ['⛏️', 'Digging a hole'], ['🛶', 'Paddling'],
  // 24 Dec
  ["🐅", "Tiger"], ["🐆", "Leopard"], ["🐗", "Wild boar"], ["🦬", "Bison"], ["🦡", "Badger"], ["🐩", "Fancy poodle"], ["🪰", "Fly"],
  ["🪱", "Wiggly worm"], ["🦣", "Woolly mammoth"], ["🦕", "Long-necked dinosaur"], ["🦐", "Shrimp"], ["🙈", "Covering your eyes"],
  ["🙉", "Covering your ears"], ["🙊", "Covering your mouth"], ["🐈‍⬛", "Black cat"], ["🐾", "Following paw prints"], ["🤼", "Wrestling"],
  ["🏂", "Snowboarding"], ["🚶", "Walking"], ["🏃", "Running"], ["🤾", "Throwing a ball"], ["🥾", "Hiking"], ["🥏", "Throwing a disc"],
  ["🏆", "Winning a trophy"], ["🥇", "Gold medal"], ["🏁", "Finish line"], ["🎧", "Listening to music"], ["📺", "Watching TV"], ["🧩", "Jigsaw puzzle"],
  ["🎲", "Rolling dice"], ["♟️", "Playing chess"], ["🃏", "Playing cards"], ["🪀", "Yo-yo"], ["🪅", "Hitting a piñata"], ["🎉", "Party popper"],
  ["🎊", "Throwing confetti"], ["🎬", "Making a movie"], ["🎨", "Mixing paint"], ["🧣", "Putting on a scarf"], ["👗", "Twirling in a dress"],
  ["🎩", "Tipping your hat"], ["🕶️", "Sunglasses"], ["👠", "High heels"], ["🩰", "On your tiptoes"], ["👖", "Pulling up your pants"],
  ["🧥", "Buttoning a coat"], ["👑", "Trying on a crown"], ["🪣", "Carrying a bucket"], ["🧼", "Soap"], ["🧻", "Toilet paper"],
  ["🚽", "Flushing the toilet"], ["💅", "Painting your nails"], ["💊", "Taking medicine"], ["🩹", "Putting on a bandage"],
  ["🩺", "Listening to a heartbeat"], ["🌡️", "Taking your temperature"], ["🔑", "Unlocking a door"], ["🚪", "Opening a door"], ["🪑", "Sitting down"],
  ["🛋️", "Relaxing on the couch"], ["📦", "Carrying a heavy box"], ["🧱", "Building a wall"], ["🔧", "Fixing a pipe"], ["🧭", "Following a compass"],
  ["💰", "Counting money"], ["💎", "Finding a diamond"], ["📻", "Turning up the radio"], ["🥗", "Eating salad"], ["🌯", "Burrito"], ["🍣", "Sushi"],
  ["🍪", "Dunking a cookie"], ["🧇", "Waffle"], ["🍓", "Strawberry"], ["🍒", "Cherries"], ["🍑", "Juicy peach"], ["🥑", "Avocado"], ["🧄", "Garlic"],
  ["🥛", "Drinking milk"], ["🧂", "Shaking salt"], ["🧋", "Bubble tea"], ["🍗", "Chicken leg"], ["🥚", "Balancing an egg"], ["🍅", "Squishing a tomato"],
  ["🧊", "Ice cube down your back"], ["🚕", "Taxi"], ["🛴", "Scooter"], ["🚢", "Big ship"], ["🚡", "Cable car"], ["🛻", "Pickup truck"],
  ["🚜", "Plowing a field"], ["🏰", "Castle"], ["⛺", "Sleeping in a tent"], ["⛲", "Fountain"], ["🌉", "Crossing a bridge"], ["🗼", "Very tall tower"],
  ["🏚️", "Haunted house"], ["🌵", "Cactus"], ["🍄", "Mushroom"], ["🌴", "Palm tree"], ["🍁", "Falling leaves"], ["🌹", "Rose"],
  ["🔥", "Warming up by the fire"], ["❄️", "Snowflake"], ["☁️", "Cloud"], ["☄️", "Comet"], ["🪐", "Planet with rings"], ["🌍", "Spinning globe"],
  ["🌱", "Growing plant"], ["🪨", "Pushing a big rock"], ["👂", "Listening closely"], ["👃", "Smelling something"], ["👀", "Looking around"],
  ["👅", "Sticking out your tongue"], ["👍", "Thumbs up"], ["👎", "Thumbs down"], ["✌️", "Peace sign"], ["👉", "Pointing"], ["🤞", "Fingers crossed"],
  ["🙏", "Saying thank you"], ["🤷", "No idea"], ["🤦", "Oh no, I forgot"], ["🙋", "Raising your hand"], ["🙅", "No way"], ["😘", "Blowing a kiss"],
  ["😉", "Winking"], ["🥳", "Celebrating"], ["😇", "Angel"], ["🤯", "Mind blown"], ["🫣", "Peeking through your fingers"], ["😬", "Uh-oh"],
  ["😵‍💫", "Seeing stars"], ["🧝", "Elf"], ["🦹", "Villain"], ["🧑‍🎤", "Rock star"], ["🧑‍🎓", "Graduating"], ["🧑‍💻", "Typing"],
  ["📚", "Carrying a stack of books"], ["📝", "Taking notes"], ["🧑‍🌾", "Feeding the chickens"], ["🕴️", "Floating off the ground"],
];
// The tricky deck: actions and scenes for older kids and grown-ups.
const EASY_N = CARDS.length;
CARDS.push(
  ['🧟', 'Zombie at a buffet'], ['🧗', 'Rock climbing'], ['🎤', 'Karaoke gone wrong'], ['🧘', 'Yoga class'], ['🚿', 'Cold shower'], ['🛗', 'Stuck in an elevator'],
  ['🕺', 'Disco dancing'], ['🧑‍🚀', 'Walking on the moon'], ['🎢', 'Front seat of a roller coaster'], ['🚪', 'Stuck in a revolving door'], ['🧵', 'Threading a needle'], ['🪤', 'Walking through spider webs'],
  ['📦', 'Building flat-pack furniture'], ['🛒', 'Shopping cart with a bad wheel'], ['🧊', 'Brain freeze'], ['🕺', 'Dad at a wedding'], ['🪰', 'Chasing a fly'], ['🧳', 'Late for a flight'],
  ['🪜', 'Changing a lightbulb'], ['🎣', 'Catching a huge fish'], ['🧽', 'Washing a car'], ['🐕', 'Walking a dog that pulls'], ['📱', 'Phone with no signal'], ['🧹', 'Sweeping up glitter'],
  ['🥶', 'Stepping on a cold floor'], ['🍝', 'Eating spaghetti'], ['🧗', 'Crossing a rope bridge'], ['🎭', 'Mime in a box'], ['🪂', 'Skydiving'], ['🧑‍🍳', 'Flipping a pancake'],
  ['🦞', 'Eating a lobster'], ['🚣', 'Canoe going in circles'], ['🤹', 'Juggling flaming torches'], ['🧛', 'Vampire in sunlight'], ['🏋️', 'Lifting something too heavy'], ['🪥', 'Brushing a dog\'s teeth'],
  // 5 Dec, content depth run
  ['🛏️', 'Fitted sheet that will not fit'], ['🧦', 'Looking for the other sock'], ['🚗', 'Parallel parking'], ['🧃', 'Straw that will not go in'],
  ['📺', 'Lost the remote'], ['🧅', 'Chopping onions'], ['🌶️', 'Ate something too spicy'], ['🍦', 'Ice cream melting too fast'],
  ['🥤', 'Hiccups that will not stop'], ['🍝', 'One very long noodle'], ['🍕', 'Pizza that is too hot'], ['🥡', 'Chopsticks for the first time'],
  ['🫙', 'Jar that will not open'], ['🧈', 'Butter that is too cold to spread'], ['🍳', 'Flipping an egg and missing'], ['🧁', 'Blowing out candles that relight'],
  ['🎂', 'Carrying a cake very carefully'], ['☕', 'Coffee that is too hot'], ['🫖', 'Fancy tea party'], ['🍿', 'Sneaking popcorn before the movie'],
  ['🎬', 'Scary movie in the dark'], ['📽️', 'Someone tall sits in front of you'], ['🎟️', 'Lost the tickets'], ['🎤', 'Forgot the words on stage'],
  ['🎻', 'First violin lesson'], ['🥁', 'Drum solo'], ['🎸', 'Air guitar hero'], ['🪩', 'Last one on the dance floor'],
  ['🕺', 'Dancing with two left feet'], ['💃', 'Flash mob'], ['🧍', 'Living statue'], ['🤳', 'Selfie with a long arm'],
  ['📸', 'Family photo, someone blinks'], ['🖼️', 'Hanging a picture crooked'], ['🪑', 'Chair that wobbles'], ['🛋️', 'Moving a couch upstairs'],
  ['📦', 'Box that is way too heavy'], ['🚪', 'Push door that says pull'], ['🔑', 'Wrong key'], ['🧳', 'Suitcase that will not close'],
  ['✈️', 'Middle seat on a plane'], ['🛂', 'Very long airport line'], ['🧭', 'Lost tourist with a map'], ['🚕', 'Hailing a taxi in the rain'],
  ['🚌', 'Running for the bus'], ['🚇', 'Standing on a crowded train'], ['🛴', 'Scooter over a bump'], ['🚲', 'Bike with a flat tire'],
  ['🛼', 'First time on roller skates'], ['⛸️', 'First time on ice'], ['🎿', 'Stuck on the ski lift'], ['🏂', 'Snowboard wipeout'],
  ['🛷', 'Sled that will not stop'], ['☃️', 'Snowball fight'], ['🧤', 'Lost a glove'], ['🌂', 'Umbrella inside out'],
  ['🌬️', 'Walking into the wind'], ['🌧️', 'Stepped in a puddle'], ['⚡', 'Scared by thunder'], ['🔦', 'Power cut'],
  ['🕯️', 'Carrying a candle in the dark'], ['🏕️', 'Putting up a tent'], ['🦟', 'Mosquito in the tent'], ['🔥', 'Roasting a marshmallow that catches fire'],
  ['🐻', 'Bear at the campsite'], ['🎣', 'Fishing line stuck in a tree'], ['🛶', 'Tipping the canoe'], ['🏊', 'Water is colder than expected'],
  ['🤿', 'Mask full of water'], ['🏄', 'Wipeout'], ['🏖️', 'Hot sand on bare feet'], ['🦀', 'Crab on your toe'],
  ['🪁', 'Kite stuck in a tree'], ['🐦', 'Seagull stole my lunch'], ['🐕', 'Dog shaking off water'], ['🐈', 'Cat ignoring you'],
  ['🐹', 'Hamster on the loose'], ['🦜', 'Parrot that repeats everything'], ['🐴', 'Horse that will not move'], ['🐄', 'Cow that will not be milked'],
  ['🐓', 'Chasing a chicken'], ['🐝', 'Chased by a bee'], ['🕷️', 'Spider in the bathtub'], ['🐍', 'Snake charmer'],
  ['🦖', 'Dinosaur with tiny arms'], ['🦍', 'Gorilla beating its chest'], ['🦘', 'Boxing kangaroo'], ['🐧', 'Penguin waddle'],
  ['🦩', 'Standing on one leg'], ['🐒', 'Monkey stealing a hat'], ['🧙', 'Wizard whose spell backfires'], ['🧛', 'Vampire at the dentist'],
  ['🧟', 'Zombie on a treadmill'], ['👻', 'Ghost who is scared'], ['🤖', 'Robot running out of battery'], ['👽', 'Alien meeting a human'],
  ['🦸', 'Superhero whose cape is stuck'], ['🥷', 'Ninja stepping on a toy'], ['🤠', 'Cowboy with no horse'], ['🏴‍☠️', 'Pirate who gets seasick'],
  ['🧜', 'Mermaid on land'], ['👑', 'King who lost his crown'], ['🤴', 'Knight in heavy armor'], ['🧚', 'Tooth fairy on the job'],
  ['🎅', 'Santa stuck in the chimney'], ['🧝', 'Elf wrapping presents'], ['🐰', 'Easter bunny hiding eggs'], ['🎃', 'Trick-or-treater'],
  ['👶', 'Baby learning to walk'], ['🧒', 'Kid who does not want to go to bed'], ['👵', 'Grandma on a video call'], ['👴', 'Grandpa asleep in his chair'],
  ['🧑‍🍳', 'Chef tossing pizza dough'], ['🧑‍🔧', 'Plumber with a burst pipe'], ['🧑‍🚒', 'Firefighter with a hose'], ['👮', 'Directing traffic'],
  ['🧑‍⚕️', 'Doctor with a cold stethoscope'], ['🧑‍🏫', 'Teacher with a noisy class'], ['🧑‍🎨', 'Painter on a ladder'], ['💇', 'Bad haircut'],
  ['💅', 'Wet nail polish'], ['🧖', 'Face mask and cucumber eyes'], ['🧘', 'Yoga pose gone wrong'], ['🏋️', 'Leg day'],
  ['🏃', 'Last mile of a marathon'], ['🤸', 'Cartwheel on a hill'], ['🤾', 'Dodging a water balloon'], ['🏌️', 'Golf swing and a miss'],
  ['🎳', 'Gutter ball'], ['🏓', 'Epic ping pong rally'], ['🥊', 'Shadow boxing'], ['🤼', 'Thumb war'],
  ['🏹', 'Bullseye'], ['🎯', 'Darts in the dark'], ['♟️', 'Chess player thinking'], ['🃏', 'Building a house of cards'],
  ['🧩', 'Last puzzle piece is missing'], ['🪀', 'Yo-yo tangle'], ['🪅', 'Blindfolded at a piñata'], ['🎈', 'Balloon animal'],
  ['🎪', 'Tightrope walker'], ['🤡', 'Clown car'], ['🎩', 'Rabbit out of a hat'], ['🪄', 'Sawing someone in half'],
  ['🎭', 'Dramatic fainting scene'], ['📱', 'Dropped phone, cracked screen'], ['💻', 'Computer froze'], ['🖨️', 'Paper jam'],
  ['⌨️', 'Typing with two fingers'], ['🎧', 'Singing with headphones on'], ['🔋', 'Phone at one percent'], ['📞', 'On hold forever'],
  ['⏰', 'Hit snooze again'], ['🛒', 'Self checkout trouble'], ['🧾', 'Very long receipt'], ['💸', 'Dropped money in the wind'],
  ['🎁', 'Present you do not like'], ['🛍️', 'Too many shopping bags'], ['👟', 'Shoes that are too small'], ['👖', 'Jeans that are too tight'],
  ['🧥', 'Coat zipper is stuck'], ['👔', 'Cannot tie a tie'], ['🕶️', 'Looking for glasses on your head'], ['🧴', 'Empty ketchup bottle'],
  ['🧻', 'Out of toilet paper'], ['🪠', 'Blocked sink'], ['🧹', 'Vacuum cleaner with a mind of its own'], ['🧺', 'Carrying too much laundry'],
  ['🌱', 'Talking to a plant'], ['🌵', 'Sat on a cactus'], ['🍂', 'Raking leaves in the wind'], ['🪜', 'Cat stuck in a tree'],
  ['🚿', 'Shower turns cold'], ['🛁', 'Bubble bath overflow'], ['😴', 'Sleepwalking'], ['🥱', 'Trying to stay awake'],
  ['🤧', 'Sneeze that never comes'], ['😖', 'Stubbed toe'], ['🤐', 'Trying not to laugh'],
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  ['🧃', 'Carrying six drinks at once'], ['🚗', 'Passenger pressing an imaginary brake'], ['🅿️', 'Forgot where I parked'],
  ['🧊', 'Walking on an icy sidewalk'], ['🪳', 'Bug in my shirt'], ['🧇', 'Waffle stuck in the toaster'], ['🍇', 'Stomping grapes'],
  ['🍉', 'Spitting watermelon seeds'], ['🧀', 'Very stretchy pizza cheese'], ['🌮', 'Taco falling apart'], ['🍔', 'Burger too big to bite'],
  ['🥨', 'Eating with your hands full'], ['🦴', 'Dog burying a bone'], ['🐙', 'Octopus tying its shoes'], ['🐌', 'Snail in a hurry'],
  ['🦒', 'Giraffe under a low ceiling'], ['🐘', 'Elephant taking a shower'], ['🦀', 'Crab playing the piano'], ['🦉', 'Owl who just woke up'],
  ['🐿️', 'Squirrel hiding nuts'], ['🐫', 'Riding a camel for the first time'], ['🦈', 'Shark with a toothache'],
  ['🐋', 'Whale watching and seeing nothing'], ['🦚', 'Peacock showing off'], ['🙋', 'Teacher will not call on me'],
  ['📚', 'Falling asleep while reading'], ['🤓', 'Taking a hard test'], ['🏫', 'Late for class'], ['🎓', 'Tripping at graduation'],
  ['🧪', 'Science experiment goes wrong'], ['🧑‍🔬', 'Mad scientist'], ['🧑‍💻', 'Boss walks by your desk'], ['☎️', 'Wrong number'],
  ['📷', 'Photo with the flash on'], ['🖱️', 'Mouse that will not click'], ['📡', 'Holding the antenna just right'], ['🎥', 'Movie director'],
  ['🎙️', 'Sports announcer'], ['📰', 'News reporter in a storm'], ['🌡️', 'Checking for a fever'], ['💉', 'Getting a shot'],
  ['🩹', 'Pulling off a bandage'], ['🩼', 'First day on crutches'], ['🦷', 'Loose tooth'], ['👁️', 'Something in my eye'],
  ['👃', 'Bad smell in the fridge'], ['👅', 'Tongue stuck to a frozen pole'], ['🦶', 'My foot fell asleep'], ['💪', 'Arm wrestling'],
  ['🪢', 'Tug-of-war'], ['🥚', 'Egg-and-spoon race'], ['🥔', 'Potato sack race'], ['🏃', 'Three-legged race'], ['🏒', 'Air hockey'],
  ['🎱', 'Pool shark'], ['⛳', 'Ball in the water hazard'], ['🧗', 'Do not look down'], ['🚵', 'Biking up a steep hill'],
  ['🚁', 'Rescued by helicopter'], ['🛟', 'Lifeguard to the rescue'], ['🐎', 'Rodeo'], ['🏜️', 'Lost in the desert'],
  ['🏝️', 'Stuck on a desert island'], ['🌋', 'The floor is lava'], ['🕳️', 'Falling down a hole'], ['🕸️', 'Stuck in a spider web'],
  ['🧲', 'Pulled by a giant magnet'], ['🫥', 'Invisible person'], ['⏳', 'Stuck in slow motion'], ['🔁', 'Rewinding a video'],
  ['🪆', 'Puppet on strings'], ['🗿', 'Museum statue comes to life'], ['🖼️', 'Sneaking past a laser alarm'], ['🕵️', 'Spy following someone'],
  ['💎', 'Cracking a safe'], ['👮', 'Caught red-handed'], ['🧨', 'Which wire do I cut?'], ['🛸', 'Beamed up by aliens'],
  ['🧑‍🚀', 'Eating in zero gravity'], ['🧟', 'Mummy with an itch'], ['🐺', 'Turning into a werewolf'], ['🧌', 'Troll guarding a bridge'],
  ['🫅', 'Queen waving to the crowd'], ['⚔️', 'Pulling a sword from a stone'], ['🏹', 'Cupid missing the target'],
  ['🪄', 'Pulling an endless scarf from a sleeve'], ['💍', 'Proposing and dropping the ring'], ['👰', 'Bride throwing the bouquet'],
  ['🥂', 'Best man giving a speech'], ['🕺', 'Teaching Grandpa to dance'], ['👯', 'Dance partner steps on your foot'],
  ['🎵', 'Song stuck in your head'], ['🔊', 'Neighbors are too loud'], ['🤫', 'Closing a creaky door quietly'],
  ['🍪', 'Caught with a hand in the cookie jar'], ['🧴', 'Last bit of toothpaste'], ['🧼', 'Slippery soap'], ['💨', 'Hair dryer turned to full blast'],
  ['🧥', 'Arm stuck in a sleeve'], ['👕', 'Shirt on backwards'], ['👠', 'Walking in high heels for the first time'], ['🎽', 'Sweater that shrank'],
  ['🛏️', 'Falling out of bed'], ['⏰', 'Overslept'], ['🌅', 'Not a morning person'], ['🚿', 'Singing in the shower'], ['🪑', 'Musical chairs'],
  ['🧑‍🌾', 'Tractor will not start'], ['🥕', 'Pulling up a stubborn carrot'], ['🪵', 'Carrying a very long board'], ['🧱', 'Wet paint'],
  ['🪣', 'Leaky bucket'], ['🧯', 'Fire extinguisher'], ['🎈', 'Letting go of a balloon by accident'], ['🎁', 'Wrapping an oddly shaped gift'],
  ['🗺️', 'Folding a big map'], ['⛽', 'Pumping gas on a cold day'], ['🚙', 'Pushing a broken-down car'], ['🛞', 'Changing a tire'],
  ['🚨', 'Pulled over for speeding'], ['🍭', 'Winning a giant stuffed bear'],
  // 24 Dec
  ["🐈", "Giving a cat a bath"], ["🐕", "Teaching a dog to shake hands"], ["🐢", "Racing a turtle"], ["🦆", "Duck who thinks it's a dog"],
  ["🐐", "Goat eating your homework"], ["🐟", "Fish that got away"], ["🐦", "Bird landed on your head"], ["🦋", "Butterfly landed on your nose"],
  ["🐜", "Ants in your pants"], ["🦝", "Raccoon in the trash can"], ["🐘", "Elephant tiptoeing"], ["🐻", "Bear scratching its back on a tree"],
  ["🦥", "Sloth running late"], ["🐓", "Rooster with a sore throat"], ["🐎", "Horse stealing a carrot"], ["🐍", "Snake in a sleeping bag"],
  ["🦀", "Crab in a dance contest"], ["🦭", "Seal balancing a ball"], ["🐔", "Chicken crossing the road"], ["🦉", "Owl trying to nap at noon"],
  ["🍌", "Slipping on a banana peel"], ["🍿", "Popcorn stuck in your teeth"], ["🍋", "Tasting a lemon"], ["🥫", "Can opener that will not work"],
  ["🍦", "Ice cream falls off the cone"], ["🥣", "Eating cereal with a fork"], ["🧁", "Icing a cake with shaky hands"],
  ["🍝", "Spaghetti sauce on a white shirt"], ["🥕", "Feeding a picky baby"], ["🍜", "Slurping soup too loudly"], ["🍳", "Smoke alarm while cooking"],
  ["🍔", "Ketchup shoots everywhere"], ["🧀", "Grating cheese and your knuckles"], ["🥥", "Trying to open a coconut"], ["🍪", "Last cookie on the plate"],
  ["🥚", "Carrying too many eggs"], ["🫖", "Teapot with a loose lid"], ["🥞", "Tall stack of pancakes tipping over"], ["🚗", "Car with a squeaky brake"],
  ["🚗", "Backseat driver"], ["🛣️", "Are we there yet?"], ["⛽", "Running out of gas"], ["🧳", "Wrong suitcase at the airport"], ["✈️", "Bumpy flight"],
  ["🚢", "Seasick on a cruise"], ["🚲", "Bike chain fell off"], ["🛶", "Paddle floated away"], ["🚂", "Running after a train"],
  ["🏍️", "Riding in a sidecar"], ["🅿️", "Squeezing out of a tiny parking spot"], ["🗺️", "Map is upside down"], ["🚌", "Falling asleep on the bus"],
  ["🎈", "Hot air balloon coming down too fast"], ["🧹", "Broom that is too short"], ["🪴", "Forgot to water the plants"], ["🛏️", "Pillow fight"],
  ["🧦", "Hole in your sock"], ["🧺", "One red sock in the white laundry"], ["🪞", "Practicing a speech in the mirror"],
  ["🪟", "Bird flew into the window"], ["🧽", "Scrubbing a very burnt pan"], ["🪥", "Brushing your teeth half asleep"],
  ["🚪", "Locked out in your pajamas"], ["🛁", "Rubber duck won't float"], ["🛋️", "Remote is under the couch"], ["🧱", "Hammer hits your thumb"],
  ["🖌️", "Painting yourself into a corner"], ["🪚", "Table with one short leg"], ["💡", "Lamp that only works if you hit it"], ["🧯", "Fire drill"],
  ["🔔", "Doorbell that will not stop"], ["📦", "Opening a box inside a box inside a box"], ["🪤", "Trying to catch a mouse"],
  ["🏋️", "First day at the gym"], ["🎳", "Bowling ball stuck on your fingers"], ["🎾", "Tennis ball stuck in the fence"], ["⛳", "Golf cart race"],
  ["🏊", "Belly flop"], ["🥅", "Goalie who fell asleep"], ["🏀", "Missing the winning shot"], ["⚽", "Soccer player pretending to be hurt"],
  ["🧘", "Meditating with an itchy nose"], ["🚴", "Riding a bike with no hands"], ["🤸", "Splitting your pants"],
  ["🏓", "Playing table tennis against yourself"], ["🎿", "Skis pointing different ways"], ["🥋", "Karate-chopping a board"],
  ["🏆", "Very long acceptance speech"], ["🏃", "Running with untied shoelaces"], ["🪂", "Parachute caught in a tree"], ["🏄", "Surfing in a bathtub"],
  ["🎤", "Microphone is not on"], ["🎹", "Playing the piano with your elbows"], ["🎺", "Trumpet with something stuck in it"],
  ["🎻", "Conductor who lost the beat"], ["🎭", "Wrong costume for the play"], ["🎬", "Movie stunt gone wrong"], ["📸", "Trying not to blink in a photo"],
  ["💃", "Tango with a mop"], ["🪩", "Dancing when nobody else is"], ["🎵", "Clapping at the wrong time"], ["🎪", "Lion tamer with a sleepy lion"],
  ["🎩", "Magician who forgot the trick"], ["🤹", "Juggling and dropping everything"], ["🎠", "Too tall for the merry-go-round"],
  ["🎡", "Stuck at the top of the Ferris wheel"], ["🎟️", "Winning the raffle"], ["👻", "Ghost who can't go through walls"],
  ["🧛", "Vampire who faints at ketchup"], ["🤖", "Robot learning to hug"], ["👽", "Alien trying pizza for the first time"],
  ["🧙", "Witch whose broom won't start"], ["🧜", "Mermaid trying on shoes"], ["🐉", "Dragon with a cold"], ["🧞", "Genie stuck in the bottle"],
  ["🦸", "Superhero stuck in traffic"], ["🧑‍🚀", "Astronaut who needs to sneeze"], ["🏴‍☠️", "Pirate with two eye patches"],
  ["👸", "Princess who can feel the pea"], ["🧟", "Zombie in a hurry"], ["🤠", "Cowboy riding a cow"], ["🗿", "Caveman discovering fire"],
  ["🫅", "King on a very itchy throne"], ["🧌", "Giant in a tiny house"], ["🕵️", "Detective with no clues at all"],
  ["🦹", "Villain with a squeaky evil laugh"], ["🥷", "Ninja with noisy shoes"], ["☔", "Sharing a tiny umbrella"],
  ["❄️", "Tongue out, catching snowflakes"], ["⛄", "Hugging a snowman"], ["🌊", "Wave knocks you over"], ["🏖️", "Buried in the sand"],
  ["☀️", "Funny sunburn lines"], ["💨", "Hat blown off by the wind"], ["🌩️", "Counting seconds until thunder"], ["🌧️", "Dancing in the rain"],
  ["🍂", "Jumping into a pile of leaves"], ["🌳", "Hugging a tree"], ["🌻", "Allergic to flowers"], ["🪵", "Splinter in your finger"],
  ["🕯️", "Telling a ghost story"], ["🔥", "Smoke keeps blowing at you"], ["⭐", "Wishing on a star"], ["😅", "Laughing at a joke you didn't get"],
  ["🤐", "Keeping a big secret"], ["😴", "Head nodding off in a meeting"], ["🥱", "Yawn that spreads around the room"],
  ["🤧", "Sneezing with your hands full"], ["🙈", "Walking into the wrong room"], ["👋", "Waving back by mistake"],
  ["🤝", "Handshake that goes on too long"], ["🫂", "Hug or handshake?"], ["🪑", "Chair pulled out from under you"],
  ["😎", "Trying to look cool and tripping"], ["📱", "Texting while walking into a pole"], ["🔋", "Hunting for a charger"],
  ["🤳", "Accidentally turned on the front camera"], ["💻", "Video call on mute"], ["⌨️", "Cat on the keyboard"], ["🎮", "Losing on the last level"],
  ["🧮", "Counting on your fingers"], ["📖", "Reading a very sad book"], ["🔍", "Looking for a contact lens"], ["👶", "Changing a wriggly baby"],
  ["👶", "Baby spits out peas"], ["🧒", "Asking for one more story"], ["👴", "Grandpa telling a fishing story"], ["👵", "Grandma pinching your cheeks"],
  ["💇", "Giving yourself a haircut"], ["🦷", "Tooth fairy forgot"], ["🩺", "Doctor says \"say aah\""], ["🧑‍🏫", "Chalk that squeaks"],
  ["🧑‍🍳", "Chef tasting something awful"], ["🧑‍🌾", "Scarecrow with a crow on its arm"], ["🧑‍🚒", "Rescuing a very grumpy cat"],
  ["🚓", "Police chase on foot"], ["💂", "Royal guard who needs to laugh"], ["🧑‍⚖️", "Judge who lost the gavel"],
  ["🧑‍🔬", "Two test tubes that should not mix"], ["📰", "Newspaper blowing away"], ["💐", "Fighting over the bouquet"],
  ["🎂", "Surprise party for the wrong person"], ["🎁", "Guessing a present by shaking it"],
);
const deckIdx = kind => CARDS.map((_, i) => i).filter(i => kind === 'hard' ? i >= EASY_N : kind === 'mix' ? true : i < EASY_N);

export const REV = '2026-12-19-hand';   // "I got it!" hands up (was '2026-12-08-pairs')   // pairs act together at 13+ (C113)
export const PAIRS_AT = 13;
export const SMALL = 4;   // up to 4 players everyone acts twice, except in a Short game (Tom, 24 Dec)
export const TIMES = { ready: 25000, turn: 50000, turnEnd: 8000 };   // 8 Dec: the turn's result plays in beats

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Passes allowed per turn.
export const PASSES = 3;
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const order = shuffle(players.map(p => ({ pid: p.pid, name: p.name })), rnd);
  // Who acts each turn: one player, or at 13+ a pair (an odd one out joins the last pair), so everyone acts (C113).
  const groups = order.length >= PAIRS_AT ? order.reduce((g, p, i) => (i % 2 ? g[g.length - 1].push(p.pid) : g.push([p.pid]), g), []) : order.map(p => [p.pid]);
  if (groups.length > 1 && groups[groups.length - 1].length === 1 && order.length >= PAIRS_AT) groups[groups.length - 2].push(groups.pop()[0]);
  const kind = ['hard', 'mix'].includes(opts.deck) ? opts.deck : 'pictures';
  // Cards this TV hasn't shown first, then the ones shown longest ago; a card counts as shown when it is drawn
  // (14 Dec: it used to mark a guess at the first cards of the whole list, other decks included).
  const had = (prev?.seenIdx || []).filter(i => i < CARDS.length), fo = { order: freshFirst(deckIdx(kind), had, rnd), seenIdx: had };
  return {
    seenIdx: fo.seenIdx, deckKind: kind,
    game: 'charades', players: order, groups, turns: !opts.short && order.length <= SMALL ? groups.length * 2 : Math.min(groups.length, opts.short ? 5 : 12), turn: 0, round: 0,
    scores: Object.fromEntries(order.map(p => [p.pid, 0])),
    deck: fo.order.slice().reverse(), card: null, log: [], lastTurn: null,
    phase: 'ready', deadline: Date.now() + TIMES.ready, eventId: 0, lastEvent: null,
  };
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const group = s => s.groups ? s.groups[s.turn % s.groups.length] : [s.players[s.turn % s.players.length].pid];
const actor = s => group(s)[0];
const acting = (s, pid) => group(s).includes(pid);
const actorNames = s => group(s).map(p => nameOf(s, p));
const both = names => names.length > 1 ? names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1] : names[0];
const draw = (s, rnd) => { s.hands = []; if (!s.deck.length) s.deck = freshFirst(deckIdx(s.deckKind), s.seenIdx, rnd).reverse(); s.card = s.deck.pop(); s.seenIdx = remember(s.seenIdx, [s.card], CARDS.length); };
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);

function endTurn(s, now) {
  if (s.card !== null) s.deck.unshift(s.card);
  s.card = null;
  { const got = s.log.filter(l => l.by); if (got.length > 1) (s.reel ||= []).push({ who: actorNames(s), words: got.map(l => l.word).slice(0, 3), n: got.length, by: [...new Set(got.map(l => l.by))] }); }   // for the highlight reel
  s.lastTurn = { actor: both(actorNames(s)), actors: actorNames(s), log: s.log };
  s.phase = 'turnEnd'; s.round++;
  s.deadline = now + TIMES.turnEnd;
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'ready' && a.type === 'start' && acting(s, pid)) {
    s.phase = 'turn'; s.round++; s.log = []; s.typed = []; draw(s, rnd); s.deadline = now + TIMES.turn; s.eventId++; s.lastEvent = 'start';
  } else if (s.phase === 'turn' && a.type === 'guess' && !acting(s, pid) && s.card !== null) {
    // Typed guesses (Tom, 30 Nov: remote players can play too): a match counts like the actor tapping your name.
    const ok = typedMatch(a.text, CARDS[s.card][1]);
    logTyped(s, nameOf(s, pid), a.text, ok);
    if (ok) return act(s, actor(s), { type: 'got', by: pid, card: s.card }, now, rnd);
  } else if (s.phase === 'turn' && a.type === 'hand' && !acting(s, pid) && s.card !== null) {
    // "I got it!" (review 19 Dec, Tom's pick): a guesser's face goes up on the TV and to the top of the actor's list.
    s.hands ||= []; if (!s.hands.includes(pid)) { s.hands.push(pid); s.eventId++; s.lastEvent = 'hand'; }
  } else if (s.phase === 'turn' && acting(s, pid) && a.card === s.card) {
    if (a.type === 'got' && !acting(s, a.by) && s.players.some(p => p.pid === a.by)) {
      group(s).forEach(p => s.scores[p]++); s.scores[a.by]++;   // every actor and the guesser score
      s.log.push({ word: CARDS[s.card][1], emoji: CARDS[s.card][0], by: nameOf(s, a.by) });
      s.eventId++; s.lastEvent = 'got';
      draw(s, rnd);
    } else if (a.type === 'skip' && s.log.filter(l => !l.by).length < PASSES) {
      s.log.push({ word: CARDS[s.card][1], emoji: CARDS[s.card][0], by: null });
      s.eventId++; s.lastEvent = 'skip';
      draw(s, rnd);
    }
  }
  return s;
}

// Whose turn it is, for the TV: when all of them have left, it calls skipTurn after a few seconds (js/tv.js skipAbsent; Tom,
// 23 Dec: the room sat through an empty chair's 50 seconds). Their turn moves to the end once, in case they come back.
export const turnOf = s => (s.phase === 'ready' || s.phase === 'turn' ? group(s) : []);
export function skipTurn(s, now = Date.now()) {
  if (s.phase === 'turn' && s.log.some(l => l.by)) { endTurn(s, now); return s; }   // cards were guessed: show them
  if (s.phase === 'turn' && s.card !== null) { s.deck.unshift(s.card); s.card = null; }
  const g = group(s), i = s.turn % s.groups.length;
  if (!s.moved?.includes(g[0]) && s.turn < s.groups.length - 1) { s.groups.splice(i, 1); s.groups.push(g); (s.moved ||= []).push(g[0]); } else s.turn++;
  return toReady(s, now);
}
function toReady(s, now) {
  if (s.turn >= s.turns) { s.phase = 'over'; s.round++; s.deadline = 0; return s; }
  s.phase = 'ready'; s.round++; s.deadline = now + TIMES.ready;
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') act(s, actor(s), { type: 'start' }, now, rnd);
  else if (s.phase === 'turn') endTurn(s, now);
  else if (s.phase === 'turnEnd') {
    s.turn++; toReady(s, now);
  }
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (!s.deadline || now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

export function narration(s) {
  if (s.phase === 'ready') return `${s.turn === 0 ? 'Welcome to Picture Charades! No talking, just acting. ' : ''}${s.turn === 0 ? `${both(actorNames(s))}, you're up!` : toName(both(actorNames(s)), line('turn'))}${s.turn < 2 ? " Press start when you're ready." : ''}`;
  if (s.phase === 'turnEnd') { const n = s.lastTurn.log.filter(l => l.by).length; return `${line('time')} ${n} guessed.`; }
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');   // a line with a name is never recorded
  return '';
}

export function cue(s) {
  if (s.phase === 'ready') return { sound: 'join', wait: 700, title: both(actorNames(s)), sub: group(s).length > 1 ? 'are acting' : 'is acting' };
  if (s.phase === 'turn') return { sound: 'vote', wait: 200 };
  if (s.phase === 'turnEnd') return { sound: 'drumroll', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}

export function cueEvent(s) {
  if (s.lastEvent === 'got') return { id: s.eventId, sound: 'points', fx: 'gold', say: '' };
  if (s.lastEvent === 'skip') return { id: s.eventId, sound: 'tick', say: '' };
  if (s.lastEvent === 'hand') return { id: s.eventId, sound: 'pop', say: '' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'ready' && v.isActor) return { type: 'start' };
  if (v.phase === 'turn' && !v.isActor && !v.hand && rnd() < 0.08) return { type: 'hand' };
  if (v.phase === 'turn' && v.isActor && v.card) return rnd() < 0.75 ? { type: 'got', card: v.cardId, by: v.others[Math.floor(rnd() * v.others.length)].pid } : { type: 'skip', card: v.cardId };
  return null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, turn: s.turn + 1, turns: s.turns, actor: both(actorNames(s)), actors: actorNames(s), pair: group(s).length > 1, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s), got: s.log.filter(l => l.by).length, typed: s.phase === 'turn' ? s.typed || [] : [],
    lastGot: s.phase === 'turn' ? (l => (l && l.by ? { word: l.word, emoji: l.emoji, by: l.by, n: s.log.length } : null))(s.log[s.log.length - 1]) : null };   // shown big when guessed (Tom, 3 Dec)
  if (s.phase === 'turnEnd') v.lastTurn = s.lastTurn;
  if (s.phase === 'turn') v.hands = (s.hands || []).map(p => nameOf(s, p));
  return v;
}

export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, isActor: acting(s, pid), actor: both(actorNames(s)), pair: group(s).length > 1, partners: acting(s, pid) ? group(s).filter(p => p !== pid).map(p => nameOf(s, p)) : [], score: s.scores[pid], passes: Math.max(0, PASSES - s.log.filter(l => !l.by).length) };
  if (s.phase === 'turn' && v.isActor && s.card !== null) {
    v.card = CARDS[s.card]; v.cardId = s.card;
    const hands = s.hands || [];
    v.others = s.players.filter(p => !acting(s, p.pid)).map(p => ({ pid: p.pid, name: p.name, hand: hands.includes(p.pid) })).sort((a, b) => (hands.indexOf(a.pid) + 1 || 1e3) - (hands.indexOf(b.pid) + 1 || 1e3));
    v.got = s.log.filter(l => l.by).length;
  }
  if (s.phase === 'turn' && !v.isActor) { v.canType = false;   // out loud only (Tom, 3 Dec): the clue-giver taps who got it
    v.myLast = [...(s.typed || [])].reverse().find(x => x.name === nameOf(s, pid)) || null; v.hand = (s.hands || []).includes(pid); v.cardNo = s.log.length; }
  if (s.phase === 'turn' && v.isActor) v.typed = s.typed || [];
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.of = r.length; v.winner = winnerLine(r); }
  return v;
}

export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">Turn ${v.turn} of ${v.turns}</p>`;
  if (v.phase === 'ready') h += v.pair ? `<h2>${esc(v.actor)} are up!</h2><p class="say">They act out the picture on their phones together. <b>No talking, no sounds, no pointing at things!</b> Shout out your guesses. When you get it, they tap your name and you all get a point.</p>` : `<h2>${esc(v.actor)} is up!</h2><p class="say">${esc(v.actor)} acts out the picture on their phone. <b>No talking, no sounds, no pointing at things!</b> Shout out your guesses. When you get it, ${esc(v.actor)} taps your name and you both get a point.</p>`;
  if (v.phase === 'ready') h += `<button class="btn ghost" data-host="next">Start now</button>`;
  if (v.phase === 'turn') h += `<h2>🎭 ${esc(v.actor)} ${v.pair ? 'are' : 'is'} acting…</h2><div class="ringclock ${v.left <= 10 ? 'hurry' : ''}"><span class="clock">${v.left}</span></div>${v.lastGot ? `<div class="gotfly" data-k="${v.lastGot.n}"><small>${esc(v.lastGot.by)} got it!</small><b>${v.lastGot.emoji} ${esc(v.lastGot.word)}</b></div>` : ''}<p class="say center">Guessed so far: <b class="win">${v.got}</b></p><p class="muted center">No talking! Shout your guesses out loud.</p>${v.hands?.length ? `<div class="chhands">${v.hands.map(n => `<span class="chhand"><i class="bface" data-face="${esc(n)}"></i>🙋 ${esc(n)}</span>`).join('')}</div>` : ''}${tickerHtml(v.typed)}<button class="btn ghost" data-host="next">End turn</button>`;
  if (v.phase === 'turnEnd') {
    // A long streak ran down over the scores (42 cards, bot game, 23 Dec): the guessed ones first, 17 at most, then how many more.
    const all = v.lastTurn.log, shown = all.length > 18 ? [...all.filter(l => l.by), ...all.filter(l => !l.by)].slice(0, 17) : all, more = all.length - shown.length;
    // The turn's result in beats (C114, the shared result beat): the cards, then the actor(s) large, the line, +N.
    const n = v.lastTurn.log.filter(l => l.by).length, who = v.lastTurn.actors || [v.lastTurn.actor];
    // Best guesser (review 19 Dec): the face of whoever got the most cards this turn, under the row of cards.
    const cnt = {}; for (const l of v.lastTurn.log) if (l.by) cnt[l.by] = (cnt[l.by] || 0) + 1;
    const top = Object.entries(cnt).sort((x, y) => y[1] - x[1]), best = top.length && (top.length === 1 || top[0][1] > top[1][1]) && top[0][1] >= 2 ? top[0] : null;
    h += `<div class="chcards" data-beat="1">${shown.map(l => `<div class="chcard ${l.by ? '' : 'skipped'}"><span>${l.emoji}</span><b>${esc(l.word)}</b><small>${l.by ? `got it: ${esc(l.by)}` : 'skipped'}</small></div>`).join('') || '<p class="muted">No cards this turn</p>'}${more ? `<div class="chcard"><span>＋</span><b>${more} more</b><small>what a turn!</small></div>` : ''}</div>${best ? `<p class="chbest center" data-beat="1"><i class="bface" data-face="${esc(best[0])}"></i> Best guesser: <b>${esc(best[0])}</b> ×${best[1]}</p>` : ''}${resultBeat({ at: 1, who, line: n ? `${n} guessed!` : 'None guessed this time', pts: n })}<button class="btn" data-host="next">Next actor</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  // The TV look with rendered boards (css/plates.css): the same words on a small theater stage. The curtain is closed
  // while the next actor gets ready, and opens on their character in the spotlight.
  const house = v.phase !== 'over' && document.body.classList.contains('world') && !document.body.classList.contains('phone');
  if (house) {
    const who = v.phase === 'turnEnd' ? '' : `<div class="chwho">${v.actors.map(n => `<i data-face="${esc(n)}"></i>`).join('')}</div>`;
    h = `<div class="chhouse ch${v.phase}"><i class="chset"></i><i class="chcur"></i><i class="chcur r"></i><i class="charch"></i>${who}<div class="chsay ${(v.lastTurn?.log.length || 0) > 10 ? 'lots' : ''}">${h}</div></div>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ${house ? 'bare' : ''}">${h}</div>${scores}</div>`;
}

export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = `<p class="muted">${v.score} point${v.score === 1 ? "" : "s"}</p>`;
  if (v.phase === 'ready') h += v.isActor ? `<h2>You're acting${v.partners.length ? ` with ${esc(v.partners.join(' & '))}` : ''}!</h2><p class="say">Act out each picture${v.partners.length ? ' together' : ''}. No talking! When someone gets it, tap their name.</p><button class="btn" data-start>Start (50 seconds)</button>` : `<h2>${esc(v.actor)} ${v.pair ? 'are' : 'is'} up</h2><p class="say">Watch and shout your guesses!</p>`;
  else if (v.phase === 'turn' && v.card) h += `<div class="chbig"><span>${v.card[0]}</span><b>${esc(v.card[1])}</b></div><p class="muted">Who guessed it?</p><div class="chwho">${v.others.map(o => `<button class="btn ${o.hand ? 'chup' : ''}" data-by="${esc(o.pid)}">${o.hand ? '🙋 ' : ''}${esc(o.name)}</button>`).join('')}</div><button class="btn ghost" data-skip ${v.passes ? '' : 'disabled'}>${v.passes ? `Pass (${v.passes} left)` : 'No passes left'}</button>`;
  else if (v.phase === 'turn') h += `<h2>Guess out loud!</h2><p class="say">${esc(v.actor)} ${v.pair ? 'are' : 'is'} acting. No peeking at their ${v.pair ? 'phones' : 'phone'}!</p>${v.hand ? '<p class="win">🙋 Your hand is up. Shout it out!</p>' : '<button class="btn" data-hand>🙋 I got it!</button>'}${typeHtml(v)}`;
  else if (v.phase === 'turnEnd') h += '<h2>Time!</h2><p class="say">Check the TV.</p>';
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : `You came ${v.place}${v.tied ? ' (tied)' : ''} of ${v.of}`}</h2>`;
  el.innerHTML = h;
  wireType(el, send);
  el.querySelector('[data-start]')?.addEventListener('click', () => send({ type: 'start' }));
  el.querySelector('[data-hand]')?.addEventListener('click', e => { e.target.disabled = true; try { navigator.vibrate?.(20); } catch {} send({ type: 'hand' }); });
  el.querySelectorAll('[data-by]').forEach(b => b.addEventListener('click', () => { el.querySelectorAll('[data-by],[data-skip]').forEach(x => (x.disabled = true)); try { navigator.vibrate?.(30); } catch {} send({ type: 'got', card: v.cardId, by: b.dataset.by }); }));
  el.querySelector('[data-skip]')?.addEventListener('click', e => { e.target.disabled = true; send({ type: 'skip', card: v.cardId }); });
}

meta.options = [{ id: 'deck', name: 'Deck', choices: [['pictures', 'Pictures (all ages)'], ['hard', 'Tricky'], ['mix', 'Everything']] }];

// The highlight reel (js/reel.js): the best turns of the game, best last.
export function reelPicks(s) {
  const out = []; for (const x of [...(s.reel || [])].sort((a, b) => b.n - a.n || b.by.length - a.by.length)) if (out.length < 2 && !out.some(o => o.who[0] === x.who[0])) out.push(x);
  return out.reverse();
}
export function reel(s) {
  const k = reelPicks(s);
  return k.map((x, i) => quote({ kick: i === k.length - 1 ? 'The performance of the game' : 'A born actor', text: x.words.join(', ') + (x.n > x.words.length ? '…' : ''), by: x.who, byLine: 'Acted out by', crowd: x.by, foot: `${x.n} guessed in one turn`, end: 'cheer' }));
}
