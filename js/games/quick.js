// Hands Up (was Show of Hands, renamed 11 Dec; before that Quick Games; the id is still `quick`): a mixed pack of fast opinion rounds.
//   Hot Take:          pick your answer, then guess how your friend for the round answered.
//   Would You Rather:  pick a side, then guess your friend's side. (Read a friend, Tom 30 Nov: the friend changes
//                      every round, and the TV shows who read who.)
//   Most Likely To:    vote for the player most likely to... and score for reading the room.
//   Room Meter:        (5 Dec, merged in from its own game) answer yes or no about yourself, nobody sees it, then
//                      guess what share of the room said yes.
import { esc, resultBeat } from '../ui.js';
import { winnerLine } from './say.js';
import { quote } from '../reel.js';
import { versusStage } from '../reveal.js';
import { twInit, twRound, twAct, twSettle, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, DOWN_ONLY } from '../twists.js';
import { SLANG, SLANG_HOT, SLANG_WYR, SLANG_MLT } from '../slang.js';
import { HOLIDAY, WINTER_HOT, WINTER_WYR, WINTER_MLT } from '../season.js';
import { QUESTIONS as METER } from './meter-bank.js';
import { pick2 } from '../pick2.js';
import { knock } from '../knock.js';
export const BUCKETS = ['0 to 20%', '21 to 40%', '41 to 60%', '61 to 80%', '81 to 100%'];
export const bucketOf = p => (p <= 20 ? 0 : p <= 40 ? 1 : p <= 60 ? 2 : p <= 80 ? 3 : 4);

export const meta = {
  noBots: true,   // this game is about knowing the people in the room, which a bot can't do (Tom, 22 Dec)
  id: 'quick',
  name: 'Hands Up',
  min: 4,
  max: 20,
  blurb: 'Head-to-heads about the people in the room, hot takes, Most Likely To and the Room Meter. Read the room and your friends to score.',
};

export const HOT = [
  { q: 'Best pizza topping?', o: ['Pepperoni', 'Plain cheese', 'Pineapple', 'Veggies'] },
  { q: 'Best season?', o: ['Spring', 'Summer', 'Fall', 'Winter'] },
  { q: 'Best way to eat a cookie?', o: ['Dunked in milk', 'Warm from the oven', 'Raw dough', 'Ice cream sandwich'] },
  { q: 'Best holiday?', o: ['Thanksgiving', 'Halloween', 'Christmas', 'Fourth of July'] },
  { q: 'Best pet?', o: ['Dog', 'Cat', 'Fish', 'No pets'] },
  { q: 'Best potato?', o: ['French fries', 'Mashed', 'Baked', 'Tater tots'] },
  { q: 'Best breakfast?', o: ['Pancakes', 'Eggs and bacon', 'Cereal', 'Skip it'] },
  { q: 'Best vacation?', o: ['Beach', 'Mountains', 'Big city', 'Theme park'] },
  { q: 'Best pie?', o: ['Pumpkin', 'Apple', 'Pecan', 'Pizza (it counts)'] },
  { q: 'Worst chore?', o: ['Dishes', 'Laundry', 'Bathrooms', 'Yard work'] },
  { q: 'Best ice cream flavor?', o: ['Chocolate', 'Vanilla', 'Cookie dough', 'Mint chip'] },
  { q: 'Best way to spend a rainy day?', o: ['Movie marathon', 'Board games', 'Nap', 'Cook something big'] },
  { q: 'Worst thing a coworker can do?', o: ['Loud phone calls', 'Reply all', 'Microwave fish', 'Book a meeting at 5'] },
  { q: 'Best sandwich?', o: ['Grilled cheese', 'PB&J', 'Turkey club', 'BLT'] },
  { q: 'How do you squeeze the toothpaste?', o: ['From the bottom', 'From the middle', 'Whatever works', 'Someone else buys it'] },
  { q: 'Best Thanksgiving side?', o: ['Stuffing', 'Mashed potatoes', 'Mac and cheese', 'Cranberry sauce'] },
  { q: 'Best road trip snack?', o: ['Chips', 'Candy', 'Beef jerky', 'Fruit'] },
  { q: 'Best cheese?', o: ['Cheddar', 'Mozzarella', 'Swiss', 'Fancy and smelly'] },
  { q: 'Best board game night pick?', o: ['Strategy game', 'Party game', 'Card game', 'Puzzle'] },
  { q: 'Best seat in the car?', o: ['Driver', 'Front passenger', 'Back window', 'Way back'] },
  { q: 'Best movie snack?', o: ['Popcorn', 'Candy', 'Nachos', 'Nothing, just watch'] },
  { q: 'Best chore, if you had to pick?', o: ['Dishes', 'Laundry', 'Vacuuming', 'Yard work'] },
  { q: 'Best kind of weather?', o: ['Sunny and hot', 'Crisp and cool', 'Thunderstorm', 'Snow day'] },
  { q: 'Best thing at a cookout?', o: ['Burgers', 'Hot dogs', 'The sides', 'Dessert'] },
  { q: 'Best fast food side?', o: ['Fries', 'Onion rings', 'Tater tots', 'Mozzarella sticks'] },
  { q: 'Best way to eat eggs?', o: ['Scrambled', 'Fried', 'Omelet', 'No eggs, thanks'] },
  { q: 'Your group chat style?', o: ['Replies at once', 'Reads and vanishes', 'Sends voice notes', 'Muted forever'] },
  { q: 'Best day of the week?', o: ['Friday', 'Saturday', 'Sunday', 'Any day off'] },
  { q: 'Best place to sit at the movies?', o: ['Front', 'Middle', 'Back row', 'Aisle'] },
  { q: 'Worst vegetable?', o: ['Brussels sprouts', 'Beets', 'Mushrooms', 'Okra'] },
  { q: 'Best pancake topping?', o: ['Maple syrup', 'Butter only', 'Fruit', 'Chocolate chips'] },
  { q: 'Best taco filling?', o: ['Beef', 'Chicken', 'Fish', 'Veggie'] },
  { q: 'Best way to travel?', o: ['Plane', 'Train', 'Road trip', 'Boat'] },
  { q: 'Best time to wake up?', o: ['Before sunrise', 'Around eight', 'Around ten', 'Noon counts'] },
  { q: 'Best soup?', o: ['Chicken noodle', 'Tomato', 'Chili', 'Ramen'] },
  { q: 'Best party snack?', o: ['Chips and dip', 'Pizza rolls', 'Cheese board', 'Wings'] },
  { q: 'Toilet paper: over or under?', o: ['Over', 'Under', 'Whatever fits', 'Never noticed'] },
  { q: 'Best dip for fries?', o: ['Ketchup', 'Ranch', 'Mayo', 'Nothing'] },
  { q: 'How do you answer an unknown number?', o: ['Pick up', 'Let it ring', 'Text: who is this?', 'Block it'] },
  { q: 'Best part of a day off?', o: ['Sleeping in', 'A long lunch', 'Doing nothing at all', 'Getting chores done'] },
  { q: 'Best kind of movie?', o: ['Comedy', 'Action', 'Scary', 'Animated'] },
  { q: 'Best bagel?', o: ['Plain', 'Everything', 'Cinnamon raisin', 'Blueberry'] },
  { q: 'Best thing about fall?', o: ['Leaves', 'Sweaters', 'Football', 'Pumpkin everything'] },
  { q: 'Best hot drink?', o: ['Coffee', 'Tea', 'Hot chocolate', 'Cider'] },
  { q: 'Best game night snack?', o: ['Popcorn', 'Pretzels', 'Candy', 'Nachos'] },
  // 9 Dec, Tom: real-life funny, no slang
  { q: 'The last slice of pizza is…', o: ['Fair game', 'Split it', 'For whoever paid', 'Nobody dares'] },
  { q: 'Leftovers are best…', o: ['Cold from the fridge', 'Reheated', 'For breakfast', 'Forgotten in the back'] },
  { q: 'Worst sound in the morning?', o: ['Alarm clock', 'Leaf blower', 'Garbage truck', 'Loud cereal chewing'] },
  { q: 'Who controls the thermostat?', o: ['Whoever pays the bill', 'Whoever is cold', 'Nobody touch it', 'Majority vote'] },
  { q: 'How many snoozes is normal?', o: ['Zero', 'One', 'Three', 'I lost count'] },
  { q: 'Loading the dishwasher?', o: ['There is one right way', 'Just cram it in', 'Rinse first, always', 'Wait for someone else'] },
  { q: 'Socks with sandals?', o: ['Never', 'Comfy, so yes', 'Only at home', 'Only grandpas'] },
  { q: 'Worst move at a restaurant?', o: ['Sending food back', 'Splitting the check 8 ways', 'Chatting up the waiter', 'Ordering for everyone'] },
  { q: 'Where do lost socks go?', o: ['The dryer eats them', 'Under the bed', 'The dog', 'Another dimension'] },
  { q: 'Too late to call someone?', o: ['8 at night', '9 at night', '10 at night', 'Just text'] },
  // 19 Dec, review content batch
  { q: 'Best cereal for breakfast?', o: ['Something with marshmallows', 'Plain flakes', 'Oatmeal instead', 'Granola'] },
  { q: 'Best burger topping?', o: ['Cheese', 'Bacon', 'Pickles', 'Onion rings'] },
  { q: 'Best way to watch a movie?', o: ['At the theater', 'On the couch', 'In bed', 'At a drive-in'] },
  { q: 'Best kind of cake?', o: ['Chocolate', 'Vanilla', 'Carrot', 'Cheesecake'] },
  { q: 'Best birthday dinner?', o: ['Pizza', 'Tacos', 'Steak', 'Breakfast for dinner'] },
  { q: 'Best amusement park ride?', o: ['Roller coaster', 'Bumper cars', 'Ferris wheel', 'Log flume'] },
  { q: 'Best thing to find in the couch cushions?', o: ['Money', 'The remote', 'A snack', 'Your lost phone'] },
  { q: 'Best car color?', o: ['Black', 'White', 'Red', 'Blue'] },
  { q: 'Best fruit?', o: ['Strawberries', 'Watermelon', 'Mango', 'Grapes'] },
  { q: 'Best candy?', o: ['Chocolate bar', 'Gummy bears', 'Sour candy', 'Licorice'] },
  { q: 'Best cookie?', o: ['Chocolate chip', 'Oatmeal raisin', 'Peanut butter', 'Sugar cookie'] },
  { q: 'Best pizza crust?', o: ['Thin', 'Thick', 'Stuffed', 'Whatever\'s cheapest'] },
  { q: 'Best sound to fall asleep to?', o: ['Rain', 'A fan', 'Waves', 'Total silence'] },
  { q: 'Best camping meal?', o: ['Hot dogs', 'S\'mores', 'Foil packet dinner', 'Canned beans'] },
  { q: 'Best way to spend a Sunday morning?', o: ['Sleep in', 'Big breakfast', 'Go for a walk', 'Lazy TV'] },
  { q: 'Best way to eat a sandwich?', o: ['Cut in triangles', 'Cut in rectangles', 'Not cut at all', 'Crusts off'] },
  { q: 'Best potato chip flavor?', o: ['Plain salted', 'Barbecue', 'Sour cream and onion', 'Salt and vinegar'] },
  { q: 'Best nut?', o: ['Peanut', 'Cashew', 'Almond', 'Pistachio'] },
  { q: 'Best sport to watch?', o: ['Football', 'Basketball', 'Soccer', 'Baseball'] },
  { q: 'Best sport to play?', o: ['Basketball', 'Soccer', 'Tennis', 'Bowling'] },
  { q: 'Best thing to do at the beach?', o: ['Swim', 'Build sandcastles', 'Read', 'Nap'] },
  { q: 'Best pasta shape?', o: ['Spaghetti', 'Macaroni', 'Bow ties', 'Ravioli'] },
  { q: 'Best pizza night drink?', o: ['Soda', 'Water', 'Lemonade', 'Milk'] },
  { q: 'Best kind of shoes?', o: ['Sneakers', 'Sandals', 'Boots', 'Slippers'] },
  { q: 'Best fair food?', o: ['Funnel cake', 'Corn dog', 'Cotton candy', 'Turkey leg'] },
  { q: 'Best breakfast drink?', o: ['Coffee', 'Orange juice', 'Milk', 'Tea'] },
  { q: 'Best thing about summer?', o: ['No school', 'Long days', 'Swimming', 'Ice cream'] },
  { q: 'Best way to cool off?', o: ['Pool', 'Air conditioning', 'Ice pop', 'Sprinkler'] },
  { q: 'Best gift to get?', o: ['Something handmade', 'Money', 'A gadget', 'An experience'] },
  { q: 'Best way to celebrate good news?', o: ['Dinner out', 'Dance party', 'Tell everyone', 'Cake'] },
  { q: 'Best way to say goodbye?', o: ['Hug', 'Wave', 'High five', 'Just leave'] },
  { q: 'Best smell?', o: ['Fresh bread', 'Cut grass', 'Rain', 'Campfire'] },
  { q: 'Best kind of pet name?', o: ['A human name like Steve', 'A food name', 'A tough name', 'A silly name'] },
  { q: 'Best night of the week?', o: ['Friday', 'Saturday', 'Sunday', 'Wednesday'] },
  { q: 'Best way to eat a sandwich cookie?', o: ['Twist it open', 'Dunk it', 'Whole', 'Just the cream'] },
  { q: 'Best salad dressing?', o: ['Ranch', 'Italian', 'Caesar', 'Blue cheese'] },
  { q: 'Best toast topping?', o: ['Butter', 'Jam', 'Peanut butter', 'Avocado'] },
  { q: 'Best way to eat corn?', o: ['On the cob', 'Off the cob', 'Popcorn', 'Corn chips'] },
  { q: 'Best dessert at a party?', o: ['Cake', 'Cupcakes', 'Cookies', 'Brownies'] },
  { q: 'Best donut?', o: ['Glazed', 'Chocolate frosted', 'Jelly filled', 'Sprinkles'] },
  { q: 'Best ice pop flavor?', o: ['Cherry', 'Grape', 'Orange', 'Blue raspberry'] },
  { q: 'Best thing in a lunchbox?', o: ['Sandwich', 'Chips', 'Fruit', 'Cookie'] },
  { q: 'Best way to travel a long way?', o: ['Plane', 'Train', 'Car', 'Cruise ship'] },
  { q: 'Best room in the house?', o: ['Kitchen', 'Living room', 'Bedroom', 'Backyard'] },
  { q: 'Best thing about winter?', o: ['Snow', 'Hot cocoa', 'Holidays', 'Cozy blankets'] },
  { q: 'Best type of weekend?', o: ['Packed with plans', 'Totally lazy', 'Half and half', 'Surprise trip'] },
  { q: 'Best way to eat watermelon?', o: ['Slices', 'Cubes', 'Spit the seeds', 'Juice'] },
  { q: 'Best dinosaur?', o: ['T. rex', 'Triceratops', 'Stegosaurus', 'Velociraptor'] },
  { q: 'Best superpower?', o: ['Flying', 'Invisibility', 'Super strength', 'Teleporting'] },
  { q: 'Best kind of music for a road trip?', o: ['Sing-along hits', 'Rock', 'Country', 'Podcasts'] },
  { q: 'Best place to eat dinner at home?', o: ['Dinner table', 'Couch', 'Kitchen counter', 'Outside'] },
  { q: 'Best hot sauce level?', o: ['None', 'Mild', 'Medium', 'Burn my face off'] },
  { q: 'Best way to wake up?', o: ['Alarm clock', 'Sunlight', 'A pet', 'Smell of breakfast'] },
  { q: 'Best part of a birthday?', o: ['Cake', 'Presents', 'The song', 'Being the boss for a day'] },
  { q: 'Best kind of tea?', o: ['Black', 'Green', 'Herbal', 'Iced sweet tea'] },
  { q: 'Best muffin?', o: ['Blueberry', 'Chocolate chip', 'Banana nut', 'Corn'] },
  { q: 'Best place to read?', o: ['In bed', 'On the couch', 'At the beach', 'In the bath'] },
  { q: 'Best way to cook a steak?', o: ['Rare', 'Medium', 'Well done', 'I don\'t eat steak'] },
  { q: 'Best grilled cheese cheese?', o: ['American', 'Cheddar', 'Swiss', 'Mozzarella'] },
  { q: 'Best restaurant kind?', o: ['Mexican', 'Italian', 'Chinese', 'Diner'] },
  { q: 'Best way to get dressed in winter?', o: ['Lots of layers', 'One big coat', 'Shorts anyway', 'Stay inside'] },
  { q: 'Best farm animal?', o: ['Goat', 'Pig', 'Cow', 'Chicken'] },
  { q: 'Best bird?', o: ['Owl', 'Penguin', 'Parrot', 'Eagle'] },
  { q: 'Best ocean animal?', o: ['Dolphin', 'Octopus', 'Shark', 'Sea turtle'] },
  { q: 'Best kind of bread?', o: ['White', 'Wheat', 'Sourdough', 'Rye'] },
  { q: 'Best cheese for a party?', o: ['Cheddar', 'Brie', 'Pepper jack', 'Spray cheese'] },
  { q: 'Best way to share a pizza?', o: ['Squares', 'Triangles', 'Everyone gets their own', 'Fight for it'] },
  { q: 'Best time for dessert?', o: ['Right after dinner', 'Way after dinner', 'Before dinner', 'Midnight'] },
  { q: 'Best kind of rain?', o: ['Gentle drizzle', 'Big thunderstorm', 'Warm summer rain', 'No rain'] },
  { q: 'Best thing to do at a sleepover?', o: ['Movies', 'Games', 'Stay up talking', 'Pillow fort'] },
  { q: 'Best emoji?', o: ['Laughing face', 'Thumbs up', 'Heart', 'Eye roll'] },
  { q: 'Best thing to win at a fair?', o: ['Giant stuffed animal', 'Goldfish', 'Ribbon', 'Candy'] },
  { q: 'Best number?', o: ['7', '3', '10', '42'] },
  { q: 'Best bedtime?', o: ['Before 10', 'Around 11', 'After midnight', 'Whenever I fall asleep'] },
  { q: 'Best kind of cheesecake?', o: ['Plain', 'Strawberry', 'Chocolate', 'Pumpkin'] },
  { q: 'Best way to spend a snow day?', o: ['Sledding', 'Movies', 'Baking', 'Sleeping'] },
  { q: 'Best kind of shower?', o: ['Hot', 'Lukewarm', 'Cold', 'Bath instead'] },
  { q: 'Best thing to put on popcorn?', o: ['Butter', 'Salt', 'Caramel', 'Cheese'] },
  { q: 'Best parking spot?', o: ['Closest to the door', 'In the shade', 'Far away to walk', 'Wherever\'s empty'] },
  { q: 'Best fruit pie?', o: ['Apple', 'Cherry', 'Blueberry', 'Peach'] },
  { q: 'Best time of day?', o: ['Morning', 'Afternoon', 'Evening', 'Late night'] },
  { q: 'Best way to listen to music?', o: ['Headphones', 'Speakers', 'In the car', 'Live'] },
  { q: 'Best family movie night snack?', o: ['Popcorn', 'Candy', 'Pizza', 'Nachos'] },
  { q: 'Best way to celebrate a holiday?', o: ['Big family dinner', 'Quiet day at home', 'Travel', 'Party with friends'] },
  { q: 'Best soda?', o: ['Cola', 'Lemon-lime', 'Root beer', 'Orange'] },
  { q: 'Best vegetable?', o: ['Corn', 'Broccoli', 'Carrots', 'Potatoes'] },
  { q: 'Best type of house?', o: ['Cozy cottage', 'Big modern house', 'Apartment in the city', 'Farmhouse'] },
  { q: 'Best yard game?', o: ['Cornhole', 'Croquet', 'Frisbee', 'Tag'] },
  { q: 'Best thing to bring to a picnic?', o: ['Sandwiches', 'Fried chicken', 'Fruit', 'Lemonade'] },
  { q: 'Best way to make a decision?', o: ['Flip a coin', 'Make a list', 'Ask someone', 'Go with my gut'] },
  { q: 'Best time to open presents?', o: ['Night before', 'First thing in the morning', 'After breakfast', 'Whenever'] },
];

export const WYR = [
  ['Be able to fly', 'Be able to breathe underwater'],
  ['Work four ten-hour days', 'Work five eight-hour days'],
  ['Only eat pizza forever', 'Never eat pizza again'],
  ['Live where it\'s always summer', 'Live where it\'s always winter'],
  ['Be really fast', 'Be really strong'],
  ['Talk to animals', 'Speak every language'],
  ['Never do laundry again', 'Never do dishes again'],
  ['Go to the past', 'Go to the future'],
  ['Be a famous singer', 'Be a famous athlete'],
  ['Live in the city with no car', 'Live in the country with no internet'],
  ['Never use your phone again', 'Never watch TV again'],
  ['Know what your friends really think of you', 'Never find out'],
  ['Have a rewind button for life', 'Have a pause button for life'],
  ['Always be 10 minutes late', 'Always be 20 minutes early'],
  ['Have a personal chef', 'Have a personal driver'],
  ['Only whisper', 'Only shout'],
  ['Explore space', 'Explore the deep ocean'],
  ['Give a wedding toast with no notes', 'Sing at the wedding'],
  ['Never be cold again', 'Never be hot again'],
  ['Be invisible', 'Read minds'],
  ['Have your dream job with a long commute', 'Have an okay job next door'], ['Never wait in a line again', 'Never hit a red light again'],
  ['Live on a houseboat', 'Live in a lighthouse'],
  ['Eat only breakfast foods', 'Eat only dinner foods'], 
  ['Give up dessert', 'Give up pizza'],
  ['Have a robot that cooks', 'Have a robot that cleans'],
  ['Always have to sing instead of talk', 'Always have to dance instead of walk'],
  ['Be the funniest person in the room', 'Be the smartest person in the room'],
  ['Have free ice cream for life', 'Have free tacos for life'],
  ['Live on the beach', 'Live in the mountains'],
  ['Meet a dinosaur', 'Meet an alien'],
  ['Retire at 40 with a little', 'Retire at 70 with a lot'],
  ['Never need to sleep', 'Never need to eat'],
  ['Be your own boss', 'Have a great boss'],
  ['Have hiccups for a week', 'Sneeze every ten minutes for a day'],
  ['Know every song by heart', 'Know every movie line by heart'],
  ['Give up cheese', 'Give up chocolate'],
  ['Always know the right thing to say', 'Always know when to stay quiet'],
  ['Have a house with a great kitchen', 'Have a house with a great yard'],
  ['Win a gold medal', 'Win a best actor award'],
  ['Only ever text', 'Only ever call'],
  ['Plan every detail of a trip', 'Wing the whole trip'],
  ['Be able to teleport', 'Be able to stop time'],
  ['Only eat sweet food', 'Only eat salty food'],
  ['Camp in a tent', 'Stay in a fancy hotel'],
  ['Have dinner with your hero', 'Have dinner with your great-grandparents'],
  ['Lose your phone for a week', 'Lose your shoes for a week'],
  ['Host the party', 'Be the last guest to leave'],
  ['Sleep perfectly every night', 'Never catch a cold again'],
  // 9 Dec, Tom: real-life funny, no slang
  ['Always have a full phone battery', 'Always have a full tank of gas'],
  ['Step on a toy brick every morning', 'Stub your toe every night'],
  ['Accidentally text your boss', 'Accidentally like a photo from five years ago'],
  ['Wear wet socks for a day', 'Have a pebble in your shoe for a day'],
  ['Sit in the middle seat on every flight', 'Sit by the bathroom on every flight'],
  ['Have a neighbor who mows at 7 in the morning', 'Have a neighbor who parties every Friday'],
  ['Build furniture with no instructions', 'Build it with half the screws missing'],
  ['Always get stuck behind a slow walker', 'Always pick the slowest checkout line'],
  ['Have your search history read aloud', 'Have your texts shown on the TV'],
  ['Have a dog that talks', 'Have a cat that listens'],
  // 19 Dec, review content batch
  ['Have a pet dragon', 'Have a pet unicorn'],
  ['Live in a treehouse', 'Live in a castle'],
  ['Eat only cold food', 'Eat only hot food'],
  ['Be a famous chef', 'Be a famous artist'],
  ['Never have to brush your teeth', 'Never have to shower'],
  ['Have a pool in your backyard', 'Have a movie theater in your basement'],
  ['Be able to jump really high', 'Be able to run really fast'],
  ['Always be a little too hot', 'Always be a little too cold'],
  ['Have a magic carpet', 'Have a time machine'],
  ['Eat a bug', 'Eat a spoonful of hot sauce'],
  ['Live without music', 'Live without movies'],
  ['Have a giant mouse', 'Have a tiny elephant'],
  ['Be the oldest kid', 'Be the youngest kid'],
  ['Go to the moon', 'Go to the bottom of the ocean'],
  ['Be stuck in an elevator', 'Be stuck on a Ferris wheel'],
  ['Have super hearing', 'Have super smell'],
  ['Only wear pajamas', 'Only wear fancy clothes'],
  ['Have a talking car', 'Have a flying bike'],
  ['Have spaghetti for hair', 'Have meatballs for eyes'],
  ['Visit every country', 'Visit every planet'],
  ['Be really good at one thing', 'Be pretty good at everything'],
  ['Swim with dolphins', 'Ride an elephant'],
  ['Never eat candy again', 'Never eat chips again'],
  ['Live in a world with no cars', 'Live in a world with no phones'],
  ['Have a snowball fight', 'Have a water balloon fight'],
  ['Wake up at 5 every day', 'Go to bed at 8 every night'],
  ['Have eyes in the back of your head', 'Have a nose that glows'],
  ['Always have to hop', 'Always have to skip'],
  ['Be able to shrink', 'Be able to grow giant'],
  ['Have a lifetime supply of cookies', 'Have a lifetime supply of pizza'],
  ['Get a new puppy', 'Get a new bike'],
  ['Be a pirate', 'Be a ninja'],
  ['Have breakfast in bed every day', 'Have a picnic every day'],
  ['Only speak in rhymes', 'Only speak in questions'],
  ['Live in a house made of candy', 'Live in a house made of pillows'],
  ['Win a talent show', 'Win a spelling bee'],
  ['Fight one giant chicken', 'Fight ten tiny chickens'],
  ['Have a pet that never grows up', 'Have a houseplant that talks'],
  ['Know how every movie ends', 'Know how every book ends'],
  ['Travel by hot air balloon', 'Travel by submarine'],
  ['Eat pizza with a fork', 'Eat cereal with a fork'],
  ['Live in the past with dinosaurs', 'Live in the future with robots'],
  ['Be famous on TV', 'Be famous in history books'],
  ['Have rainbow hair', 'Have glow-in-the-dark teeth'],
  ['Wear a cape every day', 'Wear a crown every day'],
  ['Be the best at video games', 'Be the best at sports'],
  ['Have a robot best friend', 'Have an alien best friend'],
  ['Laugh every time someone sneezes', 'Sneeze every time someone laughs'],
  ['Only eat soup', 'Only eat sandwiches'],
  ['Never get a mosquito bite again', 'Never get a sunburn again'],
  ['Have every day be your birthday', 'Have every day be a snow day'],
  ['Live next to a theme park', 'Live next to a beach'],
  ['Have a slide in your house', 'Have a trampoline floor'],
  ['Find a treasure chest', 'Find a secret room'],
  ['Ride a giant turtle', 'Ride a giant eagle'],
  ['Paint like an artist', 'Sing like a star'],
  ['Never be bored', 'Never be tired'],
  ['Have no homework ever', 'Have no chores ever'],
  ['Speak to plants', 'Speak to fish'],
  ['Be a detective', 'Be a spy'],
  ['Go on a road trip', 'Go on a cruise'],
  ['Have a never-ending bag of chips', 'Have a never-ending glass of juice'],
  ['Be the captain of a ship', 'Be the pilot of a plane'],
  ['Have a zoo in your backyard', 'Have an aquarium in your bedroom'],
  ['Live in a snow globe', 'Live in a dollhouse'],
  ['Always know what time it is', 'Always know which way is north'],
  ['Get to name a new animal', 'Get to name a new star'],
  ['Only use a spoon', 'Only use chopsticks'],
  ['Be a giant in a world of tiny people', 'Be tiny in a world of giants'],
  ['Do your chores with your feet', 'Do your homework with your nose'],
  ['Have a door to anywhere', 'Have a phone that calls anyone in history'],
  ['Have a cloud you can ride', 'Have a rainbow you can slide down'],
  ['Be a superhero with a silly power', 'Be a regular person with a cool car'],
  ['Have a sock drawer that\'s always full', 'Have a fridge that\'s always full'],
  ['Eat a whole lemon', 'Eat a whole onion'],
  ['Live with no TV for a month', 'Live with no sweets for a month'],
  ['Clean your room every day', 'Clean the whole house once a month'],
  ['Have a bedroom with a skylight', 'Have a bedroom with a secret tunnel'],
  ['Go to school on a boat', 'Go to school by zip line'],
  ['Be able to stop sneezes', 'Be able to stop hiccups'],
  ['Have the biggest snowman on the block', 'Have the scariest Halloween house'],
  ['Watch only cartoons', 'Watch only nature shows'],
  ['Play in the rain', 'Play in the snow'],
  ['Have a twin', 'Have a clone'],
  ['Never have to wait for anything', 'Never have to rush for anything'],
];

export const MLT = [
  'Who is most likely to become famous?',
  'Who is most likely to survive a zombie apocalypse?',
  'Who is most likely to forget their own birthday?',
  'Who is most likely to laugh at the wrong moment?',
  'Who is most likely to win a reality TV show?',
  'Who is most likely to get lost in a grocery store?',
  'Who is most likely to adopt ten cats?',
  'Who is most likely to eat dessert first?',
  'Who is most likely to fall asleep during a movie?',
  'Who is most likely to become a millionaire?',
  'Who is most likely to start a dance party?',
  'Who is most likely to cry at a commercial?',
  'Who is most likely to be late to their own wedding?',
  'Who is most likely to talk their way out of trouble?',
  'Who is most likely to try the weirdest food?',
  'Who is most likely to break something by accident?',
  'Who is most likely to win at this game?',
  'Who is most likely to sing in the shower?',
  'Who is most likely to burn toast?',
  'Who is most likely to win a dance-off?',
  'Who is most likely to lose their keys?',
  'Who is most likely to befriend a stranger in line?',
  'Who is most likely to stay up way too late?',
  'Who is most likely to cheat at a board game?',
  'Who is most likely to take the last slice of pizza?',
  'Who is most likely to tell a story that goes nowhere?',
  'Who is most likely to trip over nothing?',
  'Who is most likely to plan the whole vacation?',
  'Who is most likely to forget why they walked into a room?',
  'Who is most likely to have a secret talent?',
  'Who is most likely to send a text to the wrong person?',
  'Who is most likely to win a hot dog eating contest?',
  'Who is most likely to scream on a roller coaster?',
  'Who is most likely to go viral by accident?',
  'Who is most likely to name a pet something ridiculous?',
  'Who is most likely to fall for a prank?',
  'Who is most likely to get way too competitive tonight?',
  'Who is most likely to bring snacks for everyone?',
  // 5 Dec, content depth run
  'Who is most likely to spend an hour picking something to watch?',
  'Who is most likely to laugh until they cry tonight?',
  'Who is most likely to argue with a referee from the couch?',
  'Who is most likely to keep a plant alive for ten years?',
  'Who is most likely to get recognized at the grocery store?',
  'Who is most likely to show up with the wrong day in their calendar?',
  'Who is most likely to tell the same story twice tonight?',
  'Who is most likely to finish everyone else\'s fries?',
  'Who is most likely to win an argument they were wrong about?',
  'Who is most likely to pack three days early for a trip?',
  'Who is most likely to pack ten minutes before leaving?',
  'Who is most likely to talk to a dog before talking to its owner?',
  'Who is most likely to read the instructions last?',
  'Who is most likely to give a speech nobody asked for?',
  'Who is most likely to be the last one to leave a party?',
  'Who is most likely to start a business selling something strange?',
  'Who is most likely to remember everyone\'s birthday?',
  'Who is most likely to get a song stuck in everyone\'s head?',
  'Who is most likely to dance when nobody else is dancing?',
  'Who is most likely to quote a movie at the wrong time?',
  'Who is most likely to have fifty browser tabs open?',
  'Who is most likely to fall off a chair while sitting still?',
  'Who is most likely to take a nap in the middle of a party?',
  'Who is most likely to know a fact about absolutely everything?',
  'Who is most likely to read the last page of a book first?',
  'Who is most likely to ask for directions and then ignore them?',
  'Who is most likely to get into a staring contest with a cat?',
  'Who is most likely to eat breakfast food for dinner?',
  'Who is most likely to still be awake at sunrise?',
  'Who is most likely to narrate their own life out loud?',
  'Who is most likely to bring a board game to a restaurant?',
  'Who is most likely to wave at a stranger by mistake?',
  // 9 Dec, Tom: real-life funny, no slang
  'Who is most likely to push a door that says pull?',
  'Who is most likely to fake laugh at a joke they didn\'t hear?',
  'Who is most likely to put back a container with one bite left?',
  'Who is most likely to have a thousand unread emails?',
  'Who is most likely to rehearse a phone call before making it?',
  'Who is most likely to pretend to be on the phone to avoid someone?',
  'Who is most likely to forget a name two seconds after hearing it?',
  'Who is most likely to say sorry to a piece of furniture?',
  'Who is most likely to circle the parking lot for a closer spot?',
  'Who is most likely to take a hundred photos of the same sunset?',
  'Who is most likely to buy something just because it was on sale?',
  'Who is most likely to leave a voicemail longer than a minute?',
  'Who is most likely to say "five minutes away" while still at home?',
  'Who is most likely to sing the wrong lyrics with total confidence?',
  'Who is most likely to keep the box for every gadget they own?',
  'Who is most likely to argue with the GPS?',
  'Who is most likely to clap when the plane lands?',
  'Who is most likely to make the bed in a hotel room?',
  'Who is most likely to open the oven every two minutes to check?',
  'Who is most likely to have a junk drawer that is really three drawers?',
  // 19 Dec, review content batch
  'Who is most likely to become a famous chef?',
  'Who is most likely to adopt a pet without asking anyone?',
  'Who is most likely to win a game of hide and seek?',
  'Who is most likely to eat the last cookie and blame the dog?',
  'Who is most likely to build a giant blanket fort?',
  'Who is most likely to win a pie-eating contest?',
  'Who is most likely to forget where they parked?',
  'Who is most likely to become a teacher?',
  'Who is most likely to wear pajamas all weekend?',
  'Who is most likely to wake up first on a holiday?',
  'Who is most likely to sneak a snack before dinner?',
  'Who is most likely to cheer the loudest at a game?',
  'Who is most likely to get the giggles in a quiet room?',
  'Who is most likely to make up a new dance?',
  'Who is most likely to have the messiest room?',
  'Who is most likely to have the cleanest car?',
  'Who is most likely to be the first to try a new ride?',
  'Who is most likely to win a staring contest?',
  'Who is most likely to know all the words to every song?',
  'Who is most likely to fall asleep in the car?',
  'Who is most likely to tell the best bedtime story?',
  'Who is most likely to get lost in their own neighborhood?',
  'Who is most likely to build a robot?',
  'Who is most likely to win a trophy?',
  'Who is most likely to become an astronaut?',
  'Who is most likely to forget their lunch?',
  'Who is most likely to make everyone laugh at dinner?',
  'Who is most likely to collect something strange?',
  'Who is most likely to keep a secret the longest?',
  'Who is most likely to spill a drink tonight?',
  'Who is most likely to win a cooking contest?',
  'Who is most likely to talk to their plants?',
  'Who is most likely to hum without noticing?',
  'Who is most likely to break a world record?',
  'Who is most likely to wear socks that don\'t match?',
  'Who is most likely to eat dessert for breakfast?',
  'Who is most likely to be the first one in the pool?',
  'Who is most likely to find something everyone else lost?',
  'Who is most likely to win a game of charades?',
  'Who is most likely to sleep through an alarm?',
  'Who is most likely to plan a surprise party?',
  'Who is most likely to ruin a surprise party?',
  'Who is most likely to teach the dog a new trick?',
  'Who is most likely to cry at a happy ending?',
  'Who is most likely to wear a costume when it isn\'t Halloween?',
  'Who is most likely to eat something off the floor?',
  'Who is most likely to win at rock paper scissors?',
  'Who is most likely to say they\'re not hungry and then eat everything?',
  'Who is most likely to become a famous inventor?',
  'Who is most likely to have a pet named after a food?',
  'Who is most likely to clap at the end of a movie?',
  'Who is most likely to sing in the car the whole trip?',
  'Who is most likely to forget to turn off the lights?',
  'Who is most likely to lose a shoe?',
  'Who is most likely to win a race to the car?',
];

const ROUNDS = 9;
const PTS = 100;
export const TIMES = { vote: 25000, reveal: 9000 };
// After the reveal's clock runs out the TV waits for the remote to tap Next (js/tv.js HOLD), so 20 reads can be read.
export const HOLD = ['reveal'];

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const used = new Set(prev?.used || []);
  const pick = (kind, n, list) => {
    const twin = kind === 'duel' ? 'mlt' : kind === 'mlt' ? 'duel' : kind;   // Head to Head and Most Likely To share one list
    let pool = list.map((_, i) => i).filter(i => !used.has(kind + i) && !used.has(twin + i));
    if (pool.length < n) pool = list.map((_, i) => i);
    const order = shuffle(pool, rnd), win = order.filter(i => i >= (WINTER_AT[kind] ?? Infinity));   // December: one seasonal of each kind
    if (HOLIDAY && win.length) { order.splice(order.indexOf(win[0]), 1); order.splice(Math.floor(rnd() * Math.min(n, order.length)), 0, win[0]); }
    return order.slice(0, n).map(i => ({ kind, i }));
  };
  const per = (opts?.short ? 6 : ROUNDS) / 3;   // Short (6 Dec): two sets instead of three
  const hot = pick('hot', per, HOT), wyr = pick('wyr', per, WYR), mlt = pick('mlt', per, MLT), meter = pick('meter', per, METER);
  // About the room (Tom, 1 Dec: the game felt weak): every set opens with a Head to Head between two players in the room,
  // then a Hot Take or Would You Rather, then Most Likely To. Everyone gets their turn in a Head to Head.
  const duel = pick('duel', per * 3, MLT).filter(d => !mlt.some(m => m.i === d.i)).slice(0, per), seats = shuffle(players.map(p => p.pid), rnd);
  // Wider Head to Heads (8 Dec, C078): two players in a small room, up to four in a big one, so more of the room gets
  // its turn on the spot (it reached only six players).
  const size = Math.max(2, Math.min(4, Math.ceil(seats.length / per)));
  const pair = k => [...new Set(Array.from({ length: size }, (_, j) => seats[(size * k + j) % seats.length]))];
  const rounds = [];
  // The middle round of each set: a Hot Take, then a Room Meter, then a Would You Rather (5 Dec).
  for (let k = 0; k < per; k++) rounds.push({ ...duel[k], pids: pair(k) }, k % 3 === 1 ? meter[k] : k % 3 === 2 ? wyr[k] : hot[k], mlt[k]);
  const scores = {};
  players.forEach(p => (scores[p.pid] = prev?.scores?.[p.pid] || 0));
  const s = {
    game: 'quick',
    phase: 'vote',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    rounds, n: 0,
    picks: {}, guesses: {},
    scores, gained: {}, titles: {},
    used: [...used, ...rounds.map(r => r.kind + r.i)].slice(-200),
    deadline: Date.now() + TIMES.vote,
  };
  // Double down on your read (8 Dec, C077): stake a round; score in it and its points double, miss and lose 100.
  twInit(s, opts, rnd, rounds.length, PTS, { ...DOWN_ONLY, bar: barOf(rounds[0].kind), barAny: 'read the room or a friend right' });
  twRound(s, 1, Date.now());
  return s;
}
const barOf = kind => (kind === 'meter' ? 'guess the right share' : kind === 'mlt' || kind === 'duel' ? 'side with the room' : 'read a friend right');

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const round = s => s.rounds[s.n];
export const REV = '2026-12-08-double';
// "Most likely to…" titles go to the shared ceremony (js/tv.js endAwards; review 7 Dec: they were drawn on the game's own
// end screen, which the ceremony covers, and read "Most likely more likely to…"). The most-earned title first, one per player.
export function endAwards(s) {
  const used = new Set();   // a tie gives the same title to two or three people: only the first keeps it (play-test, 23 Dec)
  return Object.entries(s.titles || {}).filter(([, t]) => t?.length).sort((a, b) => b[1].length - a[1].length)
    .map(([pid, t]) => { const mine = [...t].reverse().find(x => !used.has(x)); if (!mine) return []; used.add(mine);
      const what = String(mine).replace(/^(most|more) likely\s+/i, ''); return ['🗳️ Most likely ' + what, s.players.find(p => p.pid === pid)?.name, t.length > 1 ? `the room picked them ${t.length} times` : 'the room has spoken']; })
    .filter(a => a[1]);
}
// Your friend this round: someone else, a different one each round (everyone is read by exactly one player).
export function friendOf(s, pid) {
  const L = s.players.length, i = s.players.findIndex(p => p.pid === pid);
  if (L < 2 || i < 0) return null;
  return s.players[(i + 1 + (s.n % (L - 1))) % L].pid;
}
function prompt(s) {
  const r = round(s);
  if (r.kind === 'hot') return { kind: r.kind, label: 'Hot Take', q: HOT[r.i].q, options: HOT[r.i].o };
  if (r.kind === 'wyr') return { kind: r.kind, label: 'Would You Rather', q: 'Would you rather…', options: WYR[r.i] };
  if (r.kind === 'meter') return { kind: 'meter', label: 'Room Meter', q: `How many of us ${METER[r.i]}?`, options: ['Yes, me', 'Not me'], buckets: BUCKETS, line: METER[r.i] };
  if (r.kind === 'duel') { const ids = r.pids.filter(pid => P(s, pid)); const pids = ids.length >= 2 ? ids : s.players.slice(0, 2).map(p => p.pid); return { kind: 'duel', label: 'Head to Head', q: pids.length === 2 ? MLT[r.i].replace(/^Who is most likely to /, 'Who is more likely to ') : MLT[r.i], options: pids.map(pid => nameOf(s, pid)), pids }; }
  return { kind: r.kind, label: 'Most Likely To', q: MLT[r.i], options: s.players.map(p => p.name), pids: s.players.map(p => p.pid) };
}
const needsGuess = s => !['mlt', 'duel'].includes(round(s).kind);
const doneFor = (s, pid) => s.picks[pid] !== undefined && (!needsGuess(s) || s.guesses[pid] !== undefined);

function counts(s) {
  const n = prompt(s).options.length;
  const c = new Array(n).fill(0);
  Object.values(s.picks).forEach(i => c[i]++);
  return c;
}

function reveal(s, now) {
  const c = counts(s);
  const top = Math.max(...c);
  const winners = c.map((x, i) => (x === top && top > 0 ? i : -1)).filter(i => i >= 0);
  const g = {};
  s.players.forEach(p => (g[p.pid] = 0));
  s.reads = []; s.meter = null;
  if (round(s).kind === 'meter') {
    // Room Meter: the share who said yes, never who. A guess in the right band scores, one band off scores half.
    const ans = Object.values(s.picks), yes = ans.filter(i => i === 0).length, truth = ans.length ? Math.round((100 * yes) / ans.length) : 0, b = bucketOf(truth);
    s.players.forEach(p => { const gu = s.guesses[p.pid]; if (gu === b) g[p.pid] += PTS; else if (gu !== undefined && Math.abs(gu - b) === 1) g[p.pid] += PTS / 2; });
    s.meter = { truth, yes, of: ans.length, bucket: b, guesses: BUCKETS.map((_, i) => Object.values(s.guesses).filter(x => x === i).length) };
  } else if (needsGuess(s)) s.players.forEach(p => {
    const f = friendOf(s, p.pid), guess = s.guesses[p.pid], pick = s.picks[f];
    const right = guess !== undefined && pick !== undefined && guess === pick;
    if (right) g[p.pid] += PTS;
    s.reads.push({ pid: p.pid, friend: f, guess, pick, right });
  });
  else {
    Object.entries(s.picks).forEach(([pid, i]) => { if (winners.includes(i)) g[pid] += PTS; });
    const pr = prompt(s);
    if (winners.length === 1 && top > 1) (s.reel ||= []).push({ q: pr.q, who: pr.pids[winners[0]], by: Object.keys(s.picks).filter(p => s.picks[p] === winners[0]), of: Object.keys(s.picks).length });   // for the highlight reel
    winners.forEach(i => { const pid = pr.pids[i]; s.titles[pid] = [...(s.titles[pid] || []), pr.q.replace(/^Who is /, '').replace(/\?$/, '')]; });
  }
  // The last round is worth double.
  if (s.n === s.rounds.length - 1) Object.keys(g).forEach(pid => (g[pid] *= 2));
  Object.entries(g).forEach(([pid, n]) => (s.scores[pid] = (s.scores[pid] || 0) + n));
  const extra = twSettle(s, Object.fromEntries(s.players.map(p => [p.pid, { right: g[p.pid] > 0, pts: g[p.pid] }])));
  Object.entries(extra).forEach(([pid, n]) => (g[pid] += n));
  s.gained = g;
  // The twists' outcomes wait for the reveal (the shared shell moves settleAt later by the time the answer cards take).
  s.settled = !s.tw; s.settleAt = now + 2600;
  s.winners = round(s).kind === 'meter' ? [] : winners;
  s.phase = 'reveal';
  s.deadline = now + TIMES.reveal;
}

function next(s, now) {
  if (s.n + 1 >= s.rounds.length) { s.phase = 'over'; return; }
  s.n++;
  s.picks = {}; s.guesses = {}; s.gained = {}; s.winners = []; s.reads = [];
  s.phase = 'vote';
  s.deadline = now + TIMES.vote;
  twRound(s, s.n + 1, now); if (s.tw) s.tw.bar = barOf(round(s).kind);
}

export function act(s, pid, a, now = Date.now()) {
  if (s.phase !== 'vote' || !P(s, pid) || !a) return s;
  if (twAct(s, pid, a, false)) return s;
  const pr = prompt(s), n = (a.type === 'guess' && pr.buckets ? pr.buckets : pr.options).length;
  const i = Number(a.i);
  if (!(i >= 0 && i < n)) return s;
  if (a.type === 'pick') {
    if (round(s).kind === 'mlt' && prompt(s).pids[i] === pid && s.players.length > 2) return s;   // no voting for yourself
    s.picks[pid] = i;
  } else if (a.type === 'guess' && needsGuess(s)) s.guesses[pid] = i;
  if (s.players.every(p => doneFor(s, p.pid))) reveal(s, now);
  return s;
}

export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'vote') reveal(s, now);
  else if (s.phase === 'reveal') next(s, now);
  return s;
}

export function tick(s, now = Date.now()) {
  if (s.phase === 'reveal' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  if (now < s.deadline) return s;
  return hostAct(s, 'next', now);
}

export function narration(s) {
  const pr = prompt(s);
  if (s.phase === 'vote' && pr.kind === 'meter') return `${s.rounds.findIndex(r => r.kind === 'meter') === s.n ? 'Room Meter! Answer honestly. Nobody sees your answer. ' : ''}Is this you? People who ${pr.line}. Yes or no.`;
  if (s.phase === 'reveal' && pr.kind === 'meter') return s.meter && s.meter.guesses[s.meter.bucket] ? 'So close!' : 'Way off!';
  if (s.phase === 'vote' && pr.kind === 'duel') return `Head to head! ${pr.q}`;
  if (s.phase === 'vote') return pr.kind === 'wyr' ? `Would you rather ${pr.options[0].toLowerCase()}, or ${pr.options[1].toLowerCase()}?` : pr.q;
  if (s.phase === 'reveal') {
    const w = s.winners.map(i => pr.options[i]);
    if (!w.length) return 'Nobody voted!';
    // No player's name in a line (it can't be recorded): both of these have a clip (review 7 Dec: every Head to Head and
    // Most Likely To reveal was silent).
    if (pr.kind === 'duel' || pr.kind === 'mlt') return w.length > 1 ? 'Dead even. The room can\'t decide!' : pr.kind === 'duel' ? 'The room has spoken.' : 'The room has decided.';
    return `Most of you picked ${w.join(' and ')}!`;
  }
  if (s.phase === 'over') return 'That\'s the pack! Here\'s who read the room best.';
  return '';
}

export function cue(s) {
  const pr = prompt(s);
  if (s.phase === 'vote') return { sound: s.n === 0 ? 'join' : 'vote', wait: 900, title: pr.label, sub: s.n === s.rounds.length - 1 ? 'Final round · double points!' : `Round ${s.n + 1} of ${s.rounds.length}` };
  if (s.phase === 'reveal') return { sound: 'drumroll', after: 'safe', wait: 2000 };
  if (s.phase === 'over') return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'Who read the room best?', tone: 'dawn', fx: 'confetti' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'vote') return null;
  const t = twBot(v.tw, rnd); if (t) return t;
  const choices = v.options.map((_, i) => i).filter(i => !(v.kind === 'mlt' && v.self === i));
  // Bots lean toward the first options, so there's usually a clear majority.
  const lean = () => choices[Math.min(choices.length - 1, Math.floor(rnd() * rnd() * choices.length))];
  if (v.picked === null) return { type: 'pick', i: lean() };
  if (v.kind === 'meter' && v.guessed === null) return { type: 'guess', i: Math.floor(rnd() * v.buckets.length) };
  if (!['mlt', 'duel'].includes(v.kind) && v.guessed === null) return { type: 'guess', i: lean() };
  return null;
}

// ---------- views ----------
// In score order as it stood before this round's points (review 7 Dec: at 20 players the chips are the top dozen, and
// sorting by the new scores changed who was on screen the moment the reveal began).
const board = s => s.players.map(p => ({ name: p.name, score: s.scores[p.pid] || 0, gained: s.gained[p.pid] || 0 })).sort((a, b) => (b.score - b.gained) - (a.score - a.gained) || b.score - a.score);

export function tvView(s, now = Date.now()) {
  const pr = prompt(s);
  const v = { phase: s.phase, n: s.n + 1, total: s.rounds.length, kind: pr.kind, label: pr.label, q: pr.q, options: pr.options, buckets: pr.buckets, scores: board(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (s.tw && s.phase !== 'over') { v.tw = twTv(s, now); v.settled = s.phase !== 'reveal' || !!s.settled; }
  if (s.phase === 'vote') { v.done = s.players.filter(p => doneFor(s, p.pid)).length; v.need = s.players.length; v.ticks = s.players.map(p => ({ name: p.name, done: doneFor(s, p.pid) })); }
  if (s.phase === 'reveal') { v.reads = (s.reads || []).map(r => ({ name: nameOf(s, r.pid), friend: nameOf(s, r.friend), guess: r.guess, pick: r.pick, right: r.right })); v.counts = counts(s); v.winners = s.winners; v.meter = s.meter; v.voters = pr.kind === 'meter' ? [] : pr.options.map((_, i) => Object.entries(s.picks).filter(([, x]) => x === i).map(([pid]) => nameOf(s, pid))); v.pts = PTS * (s.n === s.rounds.length - 1 ? 2 : 1); v.scored = Object.values(s.gained || {}).filter(n => n > 0).length; }
  if (s.phase === 'over') v.titles = Object.entries(s.titles).map(([pid, t]) => ({ name: nameOf(s, pid), title: t[t.length - 1], count: t.length })).sort((a, b) => b.count - a.count).slice(0, 4);
  return v;
}

export function phoneView(s, pid, now = Date.now()) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const pr = prompt(s);
  const v = { phase: s.phase, kind: pr.kind, label: pr.label, q: pr.q, options: pr.options, buckets: pr.buckets, picked: s.picks[pid] ?? null, guessed: s.guesses[pid] ?? null, score: s.scores[pid] || 0 };
  if (s.tw && s.phase === 'vote') v.tw = twPhone(s, pid, now, false);
  if (s.tw && s.phase === 'reveal' && s.settled) v.twMine = twPhone(s, pid, now)?.mine || [];
  if (pr.kind === 'mlt' || pr.kind === 'duel') v.self = pr.pids.indexOf(pid);
  else { v.friend = nameOf(s, friendOf(s, pid)); if (s.phase === 'reveal') { const r = (s.reads || []).find(x => x.pid === pid); if (r) v.read = { pick: r.pick ?? null, right: r.right }; } }
  if (s.phase === 'reveal') { v.gained = s.gained[pid] || 0; v.winners = s.winners; if (s.meter) v.meter = { truth: s.meter.truth, bucket: s.meter.bucket }; }
  if (s.phase === 'over') { const r = board(s), me = s.scores[pid] || 0; v.rank = r.filter(x => x.score > me).length + 1; v.of = r.length; v.tied = r.filter(x => x.score === me).length > 1; v.titles = s.titles[pid] || []; }
  return v;
}

// ---------- renderers ----------
const COLORS = ['#e2483d', '#7fc8a9', '#a9b8ff', '#ffcf6b'];
// Most Likely To in a full room: the eight names with the most votes (20 bars shrank the whole screen to a strip).
// Who has answered (DESIGN rule 5): js/tv.js decorate turns this into ticks on the score chips (only the names that have a
// chip: at 20 players the chips are the top dozen).
const ticks = v => { const on = new Set(v.scores.slice(0, 20).map(p => p.name)), t = (v.ticks || []).filter(x => on.has(x.name)); return t.length ? `<div class="roster">${t.map(x => `<span class="chip ${x.done ? '' : 'waiting'}">${x.done ? '✓' : '✏️'} ${esc(x.name)}</span>`).join('')}</div>` : ''; };
const mltShown = v => v.options.map((_, i) => i).filter(i => v.counts[i]).sort((a, b) => v.counts[b] - v.counts[a] || a - b).slice(0, 8);
// Hot Take and Would You Rather (8 Dec, C076): each voter's face slams onto their bar, one at a time; then who read
// whom comes up one card each, six at a time in a full room (callouts below).
const SLAM = { at: 450, span: 2200, max: 230 };
const slamStep = v => Math.min(SLAM.max, SLAM.span / Math.max(1, v.counts.reduce((a, b) => a + b, 0)));
export function callouts(v) {
  if (v.phase !== 'reveal' || !['hot', 'wyr'].includes(v.kind) || !v.reads?.length) return null;
  const n = v.counts.reduce((a, b) => a + b, 0), after = SLAM.at + n * slamStep(v) + 300;
  return v.reads.map((r, i) => ({ ...(i ? {} : { after }), who: r.name, text: r.guess === undefined || r.guess === null ? 'No guess' : v.options[r.guess], ok: r.right, res: r.right ? `✓ Read ${r.friend}: +${v.pts}` : `✕ ${r.friend} picked ${r.pick === undefined || r.pick === null ? 'nothing' : v.options[r.pick]}`, pts: r.right ? v.pts : 0 }));
}
export function renderTV(v, el) {
  if (v.phase === 'vote' && v.kind === 'duel') knock('plank', 'pivot');
  document.body.classList.toggle('day', v.phase !== 'vote');
  const scores = `<div class="scores"><h3>Reading the room</h3>${v.scores.slice(0, 20).map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}${p.gained && v.phase === 'reveal' ? `<small> +${p.gained}</small>` : ''}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">${esc(v.label)} · Round ${v.n} of ${v.total}</p>`;
  if (v.phase === 'vote') {
    h += v.kind === 'wyr'
      ? `<div class="wyr"><div style="--c:${COLORS[0]}">${esc(v.options[0])}</div><b>or</b><div style="--c:${COLORS[1]}">${esc(v.options[1])}</div></div>`
      : v.kind === 'duel' ? `${v.options.length === 2 ? versusStage(v.options[0], v.options[1], 'Head to head!') : ''}<div class="cq">${esc(v.q)}</div><div class="qduel">${v.options.map((o, i) => `<div class="qd" style="--c:${COLORS[i]}"><i class="qdface" data-face="${esc(o)}"></i><b>${esc(o)}</b></div>`).join('<em>or</em>')}</div>`
      : v.kind === 'meter' ? `<div class="cq">${esc(v.q)}</div><div class="qmscale">${v.buckets.map(b => `<span>${esc(b)}</span>`).join('')}</div>`
      : `<div class="cq">${esc(v.q)}</div>${v.kind === 'hot' ? `<div class="answers">${v.options.map((o, i) => `<div class="ans" style="border-left:6px solid ${COLORS[i]}">${esc(o)}</div>`).join('')}</div>` : ''}`;
    h += `<p class="say">${v.kind === 'duel' ? 'Vote on your phone, even if it\'s you. Score if you side with the room!' : v.kind === 'mlt' ? 'Vote on your phone. Score if you pick who the room picks!' : v.kind === 'meter' ? 'Yes or no about you (nobody sees it), then guess what share of the room said yes.' : 'Pick yours, then guess how your friend answered. Your phone says who.'}</p><p class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</p>${ticks(v)}${twTvHtml(v.tw, false)}<button class="btn ghost" data-host="next">Reveal now</button>`;
  }
  // The reveal in beats (review 7 Dec, DESIGN 1–3): the bars or the head to head land first, then who voted, then what it
  // was worth: one big "+N" for everyone who scored, and only then do the chips move (js/tv.js holdScores).
  if (v.phase === 'reveal') {
    const max = Math.max(1, ...v.counts), k = v.scored || 0;
    if (v.kind === 'meter') { const m = v.meter || { truth: 0, bucket: 0, guesses: [] }, gmax = Math.max(1, ...m.guesses); h += `<div class="cq">${esc(v.q)}</div><div class="qmeter"><div class="qmbar"><span style="width:${m.truth}%"></span></div><p class="qmpct">${m.truth}% <small>said yes</small></p></div><div class="bars">${v.buckets.map((b, i) => `<div class="barrow ${i === m.bucket ? 'top' : ''}"><span class="bl">${esc(b)}${i === m.bucket ? ' ✓' : ''}</span><div class="bt"><span class="${m.guesses[i] ? '' : 'none'}" style="--p:${(m.guesses[i] || 0) / gmax};width:${(100 * (m.guesses[i] || 0)) / gmax}%;background:${i === m.bucket ? '#7fc8a9' : '#a9b8ff'}"></span></div><b>${m.guesses[i] || 0}</b></div>`).join('')}</div>${resultBeat({ at: 2, line: k ? `${k} read the room` : 'Nobody read the room', pts: k ? v.pts : 0 })}<button class="btn" data-host="next">Next</button>`; }
    // Two friends, one winner: a seesaw (22 Dec, css/knock.css). The votes land on the winner's end and the other one is off.
    else if (v.kind === 'duel' && v.options.length === 2 && v.winners.length === 1) {
      const side = i => `<div class="qsname qs${i}"><b>${esc(v.options[i])}</b><span class="qdn" data-beat="2">${v.counts[i]}</span><div class="qdvoters">${v.voters[i].map((n, k) => `<i class="qdv" data-face="${esc(n)}" style="animation-delay:${600 + k * 260}ms" title="${esc(n)}"></i>`).join('')}</div></div>`, face = i => `<span class="qsseat qs${i}"><i class="qdface" data-face="${esc(v.options[i])}" style="--c:${COLORS[i]}"></i></span>`;
      h += `<div class="cq">${esc(v.q)}</div><div class="qsaw" style="--w:${v.winners[0] ? 1 : -1}" data-beat="2" data-beat-class="go" data-beat-snd="noise-boing@430"><div class="qsbox"><i class="qspivot"></i><div class="qsboard"><i class="qsplank"></i>${face(v.winners[0])}</div><div class="qsoff">${face(1 - v.winners[0])}</div></div><div class="qsnames">${side(0)}${side(1)}</div></div>${resultBeat({ at: 2, line: k ? `${k} sided with the room` : 'Nobody sided with the room', pts: k ? v.pts : 0 })}<button class="btn" data-host="next">Next</button>`;
    } else if (v.kind === 'duel') h += `<div class="cq">${esc(v.q)}</div><div class="qduel rev">${v.options.map((o, i) => `<div class="qd" data-beat="2" data-beat-class="${v.winners.includes(i) ? 'top' : 'lost'}" style="--c:${COLORS[i]}"><i class="qdface" data-face="${esc(o)}"></i><b>${esc(o)}</b><span class="qdn" data-beat="2">${v.counts[i]}</span><div class="qdvoters">${v.voters[i].map((n, k) => `<i class="qdv" data-face="${esc(n)}" style="animation-delay:${600 + k * 260}ms" title="${esc(n)}"></i>`).join('')}</div></div>`).join('<em>vs</em>')}</div>${resultBeat({ at: 2, line: k ? `${k} sided with the room` : 'Nobody sided with the room', pts: k ? v.pts : 0 })}<button class="btn" data-host="next">Next</button>`;
    else {
      // Most Likely To in vote order, the most votes first (it was in join order: "Tom 4" above "Ava 5").
      const rows = v.kind === 'mlt' ? mltShown(v) : v.options.map((_, i) => i), mine = v.reads?.length, order = rows.flatMap(i => v.voters[i]);
      const split = (() => { const top = [...v.counts].sort((a, b) => b - a); return top[0] && top[0] === top[1]; })();
      const rb = v.kind === 'mlt'
        ? resultBeat({ at: 1, who: v.winners.map(i => v.options[i]).slice(0, 4), line: k ? `${k} sided with the room` : 'Nobody sided with the room', pts: k ? v.pts : 0 })
        : resultBeat({ at: 1, line: k ? `${k} of ${mine} read their friend` : 'Nobody read their friend', pts: k ? v.pts : 0 });   // who read whom: one card each, before this (callouts)
      h += `<div class="cq">${esc(v.kind === 'wyr' ? 'Would you rather…' : v.q)}</div><div class="bars">${rows.map(i => { const o = v.options[i]; return `<div class="barrow ${v.winners.includes(i) ? 'top' : ''}"><span class="bl">${esc(o)}</span><div class="bt"><span class="${v.counts[i] ? '' : 'none'}" style="--p:${v.counts[i] / max};width:${(100 * v.counts[i]) / max}%;background:${v.kind === 'mlt' ? '#ffcf6b' : COLORS[i % 4]}"></span></div><b>${v.counts[i]}</b>${v.kind === 'mlt' ? `<span class="qdvoters small">${v.voters[i].map((n, k) => `<i class="qdv" data-face="${esc(n)}" style="animation-delay:${400 + k * 200}ms"></i>`).join('')}</span>` : `<span class="qdvoters small qslam">${v.voters[i].map(n => `<i class="qdv" data-face="${esc(n)}" title="${esc(n)}" style="animation-delay:${SLAM.at + order.indexOf(n) * slamStep(v)}ms"></i>`).join('')}</span>`}</div>`; }).join('')}</div>${split ? '<p class="say splitroom" data-beat="2">⚡ The room is split!</p>' : ''}${rb}<button class="btn" data-host="next">Next</button>`;
    }
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} read the room best!`))}</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score}</span></div>`).join('')}</div>${v.titles.length ? `<div class="awards">${v.titles.map(t => `<div><small>Most likely ${esc(String(t.title).replace(/^(most|more) likely\s+/i, ''))}</small><b>${esc(t.name)}</b></div>`).join('')}</div>` : ''}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

export function renderPhone(v, el, send) {
  let h = '';
  const opts = (type, chosen, hide) => `<div class="opts">${v.options.map((o, i) => (hide === i ? '' : `<button class="opt ${chosen === i ? 'on' : ''}" data-${type}="${i}" style="border-left:6px solid ${v.kind === 'mlt' ? '#ffcf6b' : COLORS[i % 4]}">${esc(o)}</button>`)).join('')}</div>`;
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2>';
  else if (v.phase === 'vote') {
    h = `<p class="muted">${esc(v.label)}</p><p class="tq small">${esc(v.q)}</p>${twPhoneHtml(v.tw)}`;
    if (v.kind === 'duel') h += v.picked === null ? `${v.self >= 0 ? '<p class="say">You\'re in this one! Vote honestly…</p>' : ''}${opts('pick', null, -1)}` : `<h2>Voted!</h2><p class="say">${esc(v.options[v.picked])}</p>`;
    else if (v.kind === 'mlt') h += v.picked === null ? opts('pick', null, v.options.length > 2 ? v.self : -1) : `<h2>Voted!</h2><p class="say">${esc(v.options[v.picked])}</p>`;
    else if (v.kind === 'meter') h += v.picked === null ? `<h2>Is this you?</h2><p class="muted">Nobody sees your answer.</p>${pick2([{ d: 'data-pick="0"', pic: 'hand-up', t: 'Yes, me', tone: 'warm' }, { d: 'data-pick="1"', pic: 'hand-down', t: 'Not me', tone: 'cool' }])}` : v.guessed === null ? `<h2>What share of the room said yes?</h2><div class="opts">${v.buckets.map((b, i) => `<button class="opt" data-guess="${i}">${esc(b)}</button>`).join('')}</div>` : `<h2>Locked in</h2><p class="muted">Your guess: <b>${esc(v.buckets[v.guessed])}</b></p>`;
    else if (v.picked === null) h += `<h2>Your pick</h2>${opts('pick', null)}`;
    else if (v.guessed === null) h += `<p class="muted">You picked <b>${esc(v.options[v.picked])}</b></p><h2>How did <span class="win">${esc(v.friend)}</span> answer?</h2>${opts('guess', null)}`;
    else h += `<h2>Locked in</h2><p class="muted">You: <b>${esc(v.options[v.picked])}</b> · ${esc(v.friend)}: <b>${esc(v.options[v.guessed])}</b>?</p>`;
  // The phone's reveal (review 7 Dec): what you scored, bright; what the room picked, labelled; your score is in the
  // shell's header already.
  } else if (v.phase === 'reveal' && v.kind === 'meter') h = `<p class="tq small">${esc(v.q)}</p><h2 class="${v.gained > 0 ? 'qgot' : ''}">${v.gained < 0 ? `${v.gained}: your double missed` : v.gained ? `+${v.gained}! You read the room.` : 'Not this time'}</h2><p class="muted">The room said yes</p><p class="say">${v.meter ? v.meter.truth : 0}%</p>`;
  else if (v.phase === 'reveal') h = `<p class="tq small">${esc(v.q)}</p>${(v.twMine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}<h2 class="${v.gained > 0 ? 'qgot' : ''}">${v.gained < 0 ? `${v.gained}: your double missed` : v.gained ? `+${v.gained}! ${v.friend && v.kind !== 'mlt' && v.kind !== 'duel' ? `You read ${esc(v.friend)}.` : 'You read the room.'}` : 'Not this time'}</h2>${v.read && v.kind !== 'mlt' ? `<p class="muted">${esc(v.friend)} picked <b>${v.read.pick === null ? 'nothing' : esc(v.options[v.read.pick])}</b></p>` : ''}<p class="muted">${v.kind === 'mlt' || v.kind === 'duel' ? 'The room picked' : 'Most of the room picked'}</p><p class="say">${v.winners.map(i => esc(v.options[i])).join(' & ') || 'No votes'}</p>`;
  else if (v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? (v.tied ? 'Tied for reading the room best!' : 'You read the room best!') : `You came ${v.rank}${v.tied ? ' (tied)' : ''} of ${v.of}`}</h2>${v.titles.length ? `<p class="say">The room says you're most likely ${esc(v.titles[v.titles.length - 1].replace(/^(most|more) likely\s+/i, ''))}.</p>` : ''}`;
  el.innerHTML = h;
  el.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => send({ type: 'pick', i: Number(b.dataset.pick) })));
  el.querySelectorAll('[data-guess]').forEach(b => (b.onclick = () => send({ type: 'guess', i: Number(b.dataset.guess) })));
  if (v.phase === 'vote') twBind(el, send, () => renderPhone(v, el, send));
}

// A latecomer can take a seat mid-game, starting from zero.
export function addPlayer(s, p) { if (s.players.some(x => x.pid === p.pid)) return; s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; }
if (SLANG) { HOT.push(...SLANG_HOT); WYR.push(...SLANG_WYR); MLT.push(...SLANG_MLT); }
const WINTER_AT = { hot: HOT.length, wyr: WYR.length, mlt: MLT.length };
HOT.push(...WINTER_HOT); WYR.push(...WINTER_WYR); MLT.push(...WINTER_MLT);

// The Odd Sock (5 Dec): whoever stands alone in a Hot Take or Would You Rather (the only one to pick an answer).
export function oddOne(s) {
  if (s.phase !== 'reveal' || ['mlt', 'duel', 'meter'].includes(round(s).kind) || s.players.length < 4) return null;   // Room Meter answers stay secret
  const by = {}; for (const [pid, i] of Object.entries(s.picks)) (by[i] = by[i] || []).push(pid);
  const alone = Object.values(by).filter(x => x.length === 1);
  return alone.length === 1 && Object.keys(by).length > 1 ? { key: 'q' + s.n, name: nameOf(s, alone[0][0]) } : null;
}

// The highlight reel (js/reel.js): the "most likely to" questions the room agreed on most, best last, one per player while there is a choice.
export function reelPicks(s) {
  const all = [...(s.reel || [])].sort((a, b) => b.by.length / b.of - a.by.length / a.of || b.by.length - a.by.length), out = [];
  for (const x of all) if (out.length < 3 && x.by.length * 2 > x.of && !out.some(o => o.who === x.who)) out.push(x);
  return out.reverse();
}
export function reel(s) {
  const what = q => (t => t[0].toUpperCase() + t.slice(1))(q.replace(/^Who is /, '').replace(/\?$/, ''));
  return reelPicks(s).map(x => quote({ kick: x.by.length === x.of ? 'Everybody agreed' : 'The room has spoken', text: what(x.q), by: [nameOf(s, x.who)], byLine: 'It has to be', crowd: x.by.map(p => nameOf(s, p)), foot: `${x.by.length} of ${x.of} votes` }));
}
