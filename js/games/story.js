// Silly Story: everyone is asked for a few words (an animal, a food, a describing word…) without knowing what they
// are for. The TV then tells a story with those words dropped into the blanks. Afterwards everyone votes for the
// funniest word, and its writer scores.
import { seat } from './seat.js';
import { audPick, audMine, audFav, audCount } from './aud.js';
import { esc } from '../ui.js';
import { winnerLine } from './say.js';
import { quote } from '../reel.js';
import { isRude } from '../names.js';
import { freshFirst, remember } from './cards.js';

export const meta = {
  id: 'story',
  name: 'Silly Story',
  min: 2,
  max: 12,
  blurb: 'Give a few words without knowing why. Then watch the TV tell the story they ruined.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

// What each kind of blank asks for, with an example, and what is used if nobody answers in time.
export const REV = '2026-12-19-sneak';   // 19 Dec: phones vote for the story (type 'story'); the sneak's secret word (type 'guess')
export const KINDS = {
  adjective: ['A describing word', 'slimy', ['wobbly', 'sparkly', 'grumpy', 'enormous']],
  noun: ['A thing', 'toaster', ['bucket', 'umbrella', 'trampoline', 'sock']],
  plural: ['Things (more than one)', 'socks', ['pancakes', 'spoons', 'pigeons', 'shoelaces']],
  animal: ['An animal', 'llama', ['penguin', 'goat', 'walrus', 'hamster']],
  food: ['A food', 'spaghetti', ['pickles', 'waffles', 'nachos', 'broccoli']],
  place: ['A place', 'the dentist', ['the moon', 'the mall', 'a swamp', 'the attic']],
  body: ['A body part', 'elbow', ['knee', 'ear', 'big toe', 'eyebrow']],
  verb: ['An action word', 'wiggle', ['dance', 'sneeze', 'yodel', 'tiptoe']],
  ing: ['An action word ending in -ing', 'juggling', ['hopping', 'snoring', 'giggling', 'moonwalking']],
  number: ['A number', '17', ['3', '42', '900', '7']],
  color: ['A color', 'purple', ['orange', 'green', 'pink', 'gold']],
  job: ['A job', 'plumber', ['clown', 'dentist', 'pirate', 'astronaut']],
  sound: ['A silly sound', 'boing', ['honk', 'splat', 'whoosh', 'meep']],
  person: ['Someone in this room', '', ['the tallest person here', 'whoever has the remote']],
};

// Each story: a title and its text. {kind} marks a blank; the same kind can appear more than once (each is its own blank).
export const STORIES = [
  ['The Worst Sleepover', 'Last night {person} had a sleepover at {place}. For dinner everyone ate {adjective} {food} with a side of {plural}. At midnight a {color} {animal} knocked on the door and said "{sound}!" Nobody slept, because {person} kept {ing} until sunrise. In the morning we counted {number} missing {plural}.'],
  ['My New Pet', 'For my birthday I got a {adjective} {animal} named {person}. It only eats {food} and sleeps in a {noun}. Every morning it likes {ing} on my {body}. The vet, who is also a {job}, says it will grow to be {number} feet tall. I am going to need a bigger {noun}.'],
  ['The Big Game', 'It was the final minute and the score was {number} to {number}. {person} grabbed the {noun} and started {ing} down the field. The crowd yelled "{sound}!" and threw {plural} in the air. Then a {adjective} {animal} ran onto the grass and stole the {food} from the coach. We still won, thanks to {person}\'s lucky {body}.'],
  ['Field Trip', 'Our class took a bus to {place}. The bus driver, a retired {job}, made everyone sing about {plural}. At the gift shop {person} bought a {color} {noun} for {number} dollars. Then we had to {verb} past a very {adjective} {animal}. Best field trip ever, even though my {body} still smells like {food}.'],
  ['The Recipe', 'To make my famous {food}, start with {number} cups of {plural}. Stir with your {body} until it looks {adjective}. Add one {color} {noun} and {verb} for ten minutes. Serve it to {person} while {ing}. If it goes "{sound}", it is ready. If the {animal} will not eat it, order pizza.'],
  ['Breaking News', 'Good evening. Tonight a {adjective} {noun} was spotted {ing} above {place}. Witnesses say it was {color} and smelled like {food}. Local {job} {person} tried to catch it with {number} {plural}. "It just went {sound} and flew away," said a nearby {animal}. More at eleven.'],
  ['First Day at Work', 'Today I started my new job as a {job}. My boss, {person}, gave me a {adjective} {noun} and told me to {verb}. By lunch I had spilled {food} on {number} customers. Then the office {animal} started {ing} on my desk. I was sent home with a {color} {body} and a box of {plural}.'],
  ['The Haunted House', 'Nobody goes near the old house at {place}. They say a {adjective} {job} lives there with {number} {plural}. One night {person} went in holding only a {noun}. From the basement came a loud "{sound}!" It turned out to be a {color} {animal} {ing} in a bowl of {food}.'],
  ['Vacation Postcard', 'Dear {person}, greetings from {place}! The weather is {adjective} and the hotel pool is full of {plural}. Yesterday we went {ing} with a {job} and saw a {color} {animal}. I hurt my {body} trying to {verb}. Wish you were here. P.S. I am bringing you {number} pounds of {food}.'],
  ['The Science Fair', 'For the science fair I built a {adjective} robot out of a {noun} and {number} {plural}. When you press its {body}, it says "{sound}" and starts {ing}. The judge, a famous {job}, fed it {food} by mistake. It turned {color} and chased {person} all the way to {place}. I got second place, behind a {animal}.'],
  ['Superhero Origin', 'By day, {person} is a mild-mannered {job}. But after a lab accident with a {adjective} {animal}, everything changed. Now they can {verb} faster than a runaway {noun} and shoot {plural} from their {body}. Their only weakness is {color} {food}. Their catchphrase? "{sound}!" The city of {place} is safe, {number} percent of the time.'],
  ['The Wedding', 'It was a beautiful wedding at {place}. The bride wore a {color} {noun} and the groom wore {plural}. The cake was {number} layers of {food}. During the first dance, {person} started {ing} and knocked over the {adjective} {job}. A {animal} caught the bouquet and everyone shouted "{sound}!"'],
  ['The School Play', 'This year\'s school play was about a {adjective} {animal} who wanted to be a {job}. Our star, {person}, forgot every line and just said "{sound}" instead. The scenery was made of {number} {plural} and a {color} {noun}. In the big finale everyone started {ing}, and the principal fainted into a bowl of {food}.'],
  ['Camping Trip', 'We pitched our tent near {place}. {person} packed only {plural} and one {adjective} {noun}. At night we heard a "{sound}" outside. It was a {color} {animal} {ing} in our cooler. We survived on {food} for {number} days, and my {body} has never been the same.'],
  ['The Talent Show', 'First up was {person}, who can {verb} while balancing a {noun} on their {body}. Next, a {adjective} {job} juggled {number} {plural}. The crowd shouted "{sound}!" when a {color} {animal} started {ing} on stage. The winner got a lifetime supply of {food}.'],
  ['Lost at the Mall', 'I only looked away for a second at {place}. When I turned back, {person} was {ing} in the fountain with a {adjective} {animal}. A {job} ran over waving a {color} {noun}. We were banned for {number} years, but we did get free {food} and a bag of {plural}.'],
  ['The Road Trip', 'We drove {number} miles in a {color} van that smelled like {food}. {person} would not stop {ing}. Every hour we stopped so the {animal} could {verb}. The radio only played "{sound}". When we finally reached {place}, we had lost the {noun} and gained {plural}.'],
  ['My Invention', 'I have invented a {adjective} machine that turns {plural} into {food}. You pull the {noun}, it goes "{sound}", and out comes dinner. {person} tested it and their {body} turned {color}. A {job} offered me {number} dollars for it. I said no. It is {ing} in my garage right now.'],
  ['The Birthday Party', 'For my birthday we went to {place}. The clown was really a {adjective} {job} who kept {ing}. The cake had {number} candles and tasted like {food}. {person} gave me a {color} {noun} wrapped in {plural}. Then a {animal} popped out of the piñata and yelled "{sound}!"'],
  ['Space Mission', 'Mission control, this is {person}. We have landed on a {adjective} planet made of {food}. The locals look like {color} {plural} and greet us by {ing}. Our {noun} is broken, so we will {verb} home. Tell the {job} I left {number} sandwiches in the fridge. Over and "{sound}".'],
  ['The Dentist Visit', 'Today the dentist, who is also a {job}, looked in my mouth and gasped. Inside was a {adjective} {noun} and at least {number} {plural}. The cure was to eat {food} twice a day. I walked home {ing} and holding my {body}. Next time I am going to {place} instead.'],
  ['The Pet Show', 'Welcome to the annual pet show at {place}. First up is a {color} {animal} that can {verb} on command. The judge, a {adjective} {job}, gave it {number} points. Second place went to {person} and a bowl of {food}. The grand prize is a golden {noun}.'],
  ['Weather Report', 'Good evening. Tomorrow expect {adjective} skies and a shower of {plural}. Winds will blow from {place} at {number} miles an hour. If you go outside, cover your {body} and bring a {noun}. A {color} {animal} was seen {ing} downtown. Back to you, {person}.'],
  ['The Restaurant Review', 'Last night we ate at a new place called The {adjective} {animal}. The special was {food} served on a {noun}. Our waiter, {person}, kept {ing} at the table. The bill came to {number} {plural}. I give it one {body} up.'],
  ['The School Dance', 'The gym was decorated with {color} {plural} for the big dance. The DJ was a {job} who only played songs about {food}. Then {person} started to {verb} and everybody copied. A {adjective} {animal} won best dancer. I went home with a sore {body}.'],
  ['The Yard Sale', 'We held a yard sale to get rid of our {plural}. The first customer was a {adjective} {job} who bought a {noun} for {number} dollars. Then {person} traded us a {color} {animal} for some {food}. By noon the whole yard was {ing}. Next year we are having it at {place}.'],
  ['Pirate Adventure', 'Captain {person} sailed the {adjective} seas looking for treasure. The map said to {verb} past {place} and dig under a {noun}. The crew found {number} {plural} and one {color} {animal}. They celebrated by {ing} and eating {food}. The parrot just said "{sound}!"'],
  ['The Dream', 'Last night I dreamed I was a {job} living in {place}. My best friend was a {adjective} {animal} with a giant {body}. We spent all day {ing} and counting {plural}. Then a {color} {noun} fell from the sky and yelled "{sound}!" I woke up hungry for {food}.'],
  ['The Fitness Class', 'Welcome to class. First, {verb} for {number} minutes. Now grab a {noun} and lift it over your {body}. Remember to breathe like a {adjective} {animal}. Our coach, {person}, trained at {place} by {ing} every day. After class, reward yourself with {food}.'],
  ['Movie Night', 'Tonight\'s movie is called The {adjective} {noun}. It stars {person} as a {job} who must save {place}. The villain is a {color} {animal} with {number} {plural}. Halfway through, everyone in the theater started {ing}. Critics say it is best watched with {food}.'],
  // 19 Dec, review content batch: 30 more stories.
  ['The Lemonade Stand', 'This summer {person} opened a lemonade stand at {place}. Instead of lemons we used {plural}, so it tasted {adjective}. Our first customer was a {job} who paid us {number} {plural}. Then a {animal} knocked over the table and yelled "{sound}!" We made {number} dollars and one {adjective} enemy.'],
  ['The Snow Day', 'School was closed because of {number} feet of {color} snow. {person} built a snowman with a {noun} for a nose and {plural} for eyes. We spent all day {ing} down the hill on a {noun}. A {adjective} {animal} joined in. By dinner my {body} was frozen solid, so Mom made hot {food}.'],
  ['Grandma\'s Visit', 'Grandma came to stay for {number} weeks. She brought a {adjective} suitcase full of {plural} and a pet {animal} named {person}. Every morning she likes {ing} in the kitchen while singing about {food}. Before she left she gave me a {color} {noun} and said "{sound}!"'],
  ['The Magic Show', 'Tonight the great {person} performed at {place}. First they pulled a {adjective} {animal} out of a {noun}. Then they made {number} {plural} disappear. For the big finish they tried to {verb} while wearing a {color} cape, but their {body} got stuck. The crowd shouted "{sound}!"'],
  ['The Bake Sale', 'Our school bake sale was a {adjective} success. {person} baked {number} cookies shaped like {plural}. The best seller was {food} cake with {color} frosting. A {job} bought everything that was left, then started {ing} on the table. We raised enough for a new {noun}.'],
  ['The Lost Sock', 'My favorite {color} sock has been missing for {number} days. I looked under the {noun}, behind the {noun} and inside a box of {plural}. Then I saw a {adjective} {animal} {ing} in the laundry room, wearing my sock on its {body}. I let it keep it.'],
  ['The Garden', 'This spring {person} planted {plural} in the backyard. We watered them with {food} juice every morning. After {number} days a {adjective} {color} plant grew as tall as a {noun}. Now a family of {plural} lives in it, and it says "{sound}" when you walk past.'],
  ['Picture Day', 'On picture day {person} wore a {adjective} {color} shirt covered in {plural}. Right before the flash, a {animal} landed on their {body}. The photographer, a part-time {job}, yelled "{sound}!" The photo is now hanging in the hallway at {place}.'],
  ['The New Neighbor', 'A new neighbor moved in next door. They own {number} {plural} and a {adjective} {animal}. Every night they practice {ing} in the driveway. Yesterday they brought us a plate of {food} and a {noun}. {person} thinks they are a secret {job}.'],
  ['The Fishing Trip', 'Dad took us fishing at {place}. For bait we used {food}. After {number} hours {person} caught a {adjective} {noun}, a boot full of {plural} and one very surprised {animal}. On the way home we stopped for {food} and sang about our {body}.'],
  ['Haircut Day', 'I went to get a haircut from a {adjective} barber who used to be a {job}. I asked for a little off the top. Instead they gave me a {color} cut shaped like a {animal}. It has {number} spikes and smells like {food}. It goes "{sound}" when I nod my {body}. {person} says it suits me.'],
  ['The Zoo', 'At the zoo we saw a {adjective} {animal} eating {plural} for lunch. The zookeeper, {person}, let us {verb} with the penguins. The gift shop sold {color} {plural} for {number} dollars. On the way out a monkey stole my {noun} and yelled "{sound}!"'],
  ['Game Night', 'Game night at {place} got serious. {person} was winning by {number} points until they started {ing}. Then the dog ate the {noun}. The dice rolled under the {noun} and somebody yelled "{sound}!" The loser has to eat {adjective} {food} and wear a {color} hat all week.'],
  ['The Car Wash', 'To raise money we held a car wash at {place}. The first car was covered in {plural}. We used {food} instead of soap and a {noun} instead of a sponge. {person} got so wet their {body} turned {color}. We earned {number} dollars and one {adjective} review.'],
  ['The Library', 'The library at {place} is very {adjective}. The librarian, a retired {job}, shushes anyone who says "{sound}." Yesterday {person} checked out {number} books about {plural} and one about a {animal} who loved {food}. They are all due back on Tuesday.'],
  ['The Treasure Map', '{person} found a {adjective} treasure map inside a jar of {food}. It said to walk {number} steps from the {noun}. Then dig under the {color} rock. We dug all afternoon with a {noun}. We found a box full of {plural}, a rubber {animal} and a note that said "{sound}."'],
  ['The Spelling Bee', 'In the final round of the spelling bee, {person} had to spell {adjective}. They took a deep breath, scratched their {body} and started {ing}. The judge, a {job}, hit the bell and shouted "{sound}!" The prize was a trophy shaped like a {animal} and {number} {plural}.'],
  ['The Power Outage', 'Last night the power went out at {place}. We lit {number} candles that smelled like {food}. {person} told a {adjective} story about a {animal} that lives in the {noun}. Then something in the kitchen went "{sound}!" It was just the cat, wearing a {color} {noun}.'],
  ['The Big Move', 'We are moving to {place}. The moving truck is {color} and smells like {plural}. {person} packed {number} boxes of {food}. Somehow they forgot the {noun}. Our new house has a {adjective} attic where a {animal} has been {ing} for years.'],
  ['The Marathon', '{person} ran a marathon dressed as a {adjective} {food}. At mile {number} they stopped to {verb} with a {animal}. Fans threw {plural} and cheered "{sound}!" They crossed the finish line on one {body} and won a {color} medal.'],
  ['The Babysitter', 'Our babysitter last night was a {adjective} {job}. They let us eat {food} for dinner and build a fort out of {plural}. At bedtime they told a story about a {color} {animal} who could {verb}. When Mom came home, {person} was still {ing} on the roof.'],
  ['Class Pet', 'This week I get to take the class pet home. It is a {adjective} {animal} named {person}. It eats {number} {plural} a day and sleeps in a {noun}. On the first night it escaped. We found it {ing} in the {food}, wearing my {color} {noun} on its {body}.'],
  ['The Costume Party', 'For the costume party I went as a {adjective} {noun}. {person} came as a {color} {animal} with {number} legs. Everyone else had to {verb} to get in. The prize for best costume was a year of free {food}. It went to the {job} who came dressed as a pile of {plural}.'],
  ['The Inventor\'s Diary', 'Day {number}: My {adjective} invention is almost ready. It can {verb} faster than a {animal}. It runs on {food} and is made of {plural} and an old {noun}. Today it went "{sound}" and flew to {place}. {person} is helping me find it.'],
  ['The Talent Agent', 'A famous talent agent, who used to be a {job}, came to {place} looking for stars. {person} sang a song about {plural} while {ing}. Then a {adjective} {animal} did a dance with a {noun}. The agent shouted "{sound}!" The agent signed the {animal} for {number} years.'],
  ['Breakfast in Bed', 'For Mother\'s Day, {person} made breakfast in bed. It had {number} pancakes, a bowl of {food} and a glass of {color} juice. They carried it on a {noun}. Halfway up the stairs they tripped over a {adjective} {animal}. Mom ended up with syrup on her {body} and said "{sound}!"'],
  ['The Volcano', 'For science class {person} built a {adjective} volcano out of {plural}. It was supposed to fizz. Instead it went "{sound}!" and covered the classroom in {color} {food}. The class {animal} hid under a {noun}. The teacher, a former {job}, gave it {number} out of ten.'],
  ['The Ice Rink', 'We went skating at {place}. {person} spun around {number} times and landed on their {body}. A {adjective} {animal} skated past {ing}. Then the lights turned {color}. We warmed up with mugs of hot {food} and a plate of {plural}.'],
  ['The Robot Butler', 'Our new robot butler is {adjective} and {color}. It was supposed to make {food}, but it keeps {ing} and calling everyone {person}. Yesterday it put {number} {plural} in the washing machine. Then it said "{sound}" and hugged the {animal}. We are keeping it anyway.'],
  ['The Parade', 'The town parade went past {place}. First came a marching band playing {plural}. Then a float shaped like a {adjective} {food}, driven by a {job}. {person} rode a {color} {animal}. They waved their {body} at the crowd, who threw {number} {plural}.'],
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  ['The Food Truck', 'Come and get it! {person}\'s food truck is parked outside {place} today. The special is {food} wrapped in {plural}, and it costs {number} dollars. The line is full of {adjective} people {ing} to stay warm. A {animal} took over the grill and now everything comes out {color}. Every order comes with a free {noun}.'],
  ['The Swim Lesson', 'My swim teacher is a {adjective} {job} named {person}. On day one we learned to {verb} in the shallow end. Then a {color} {animal} jumped off the diving board and yelled "{sound}!" I swallowed so much water that my {body} turned {adjective}. The pool is closed until they find all the {plural}.'],
  ['The Family Reunion', 'Every year {number} of my cousins meet at {place}. Uncle {person} always brings {food} and nobody eats it. This year we had a three-legged race, and my {body} got tied to a {animal}. Grandpa won a {adjective} {noun} for {ing} the longest. We took a photo, but everyone was looking at the {plural}.'],
  ['The Hot Air Balloon', '{person} built a hot air balloon out of {plural} and a very big {noun}. We floated over {place}, {ing} at everyone below. At {number} feet a {adjective} {animal} landed on the basket and ate our {food}. We had to {verb} to stay in the air. We landed in a {color} swimming pool.'],
  ['The Museum Heist', 'Last night somebody stole the {adjective} {noun} from {place}. The guard, a former {job}, was busy {ing}. The only clues were {number} {plural} and a trail of {food}. The police have drawn a picture of the thief: tall, with a {color} {body}. {person} says they were home all night.'],
  ['The Magic Shoes', '{person} found a pair of {color} shoes behind a {noun}. They made a "{sound}" with every step. When {person} tried to walk, the shoes started {ing} all the way to {place}. A crowd of {plural} followed along. A {adjective} {job} offered {number} dollars for them, but they only fit a {animal}.'],
  ['The Farm', 'Welcome to the {adjective} farm. We grow {plural} in the field and {food} in the barn. Every morning the {animal} wakes us up by shouting "{sound}!" {person} is in charge of the tractor, which is really a {noun} with {number} wheels. Please do not {verb} near the {color} cow.'],
  ['The Cooking Show', 'Today on the show, {person} is making {food} with only a {noun} and {number} {plural}. First, {verb} until the pan is {color}. Next, add something {adjective}. The judge, a {job} from {place}, took one bite and started {ing}. The {animal} in the front row asked for seconds.'],
  ['The Broken Elevator', 'We got stuck in the elevator at {place} for {number} hours. With us were a {job}, a {adjective} {animal} and {person}. All we had to eat was {food}. To pass the time we tried {ing} and told stories about {plural}. When the doors opened, a {color} {noun} rolled in and the elevator went "{sound}!"'],
  ['The New Teacher', 'Our new teacher, {person}, used to be a {job}. The first lesson was how to {verb} with a {noun}. For homework we have to collect {number} {plural} and bring them to {place}. If you are late, you have to wear the {color} hat and act like a {adjective} {animal}. The class snack is {food}.'],
  ['The Time Machine', '{person} built a time machine out of a {noun} and some {plural}. It took us {number} years into the past, to a {adjective} village near {place}. Everyone there was {ing}. The king, who was also a {job}, had never seen {food} before and made it his crown. A {animal} pushed the {color} button, and we heard "{sound}!"'],
  ['The Lost Luggage', 'The airline lost my suitcase on the way to {place}. They gave me someone else\'s instead. It had {number} {plural}, a {adjective} {noun} and half a plate of {food}. The tag said it belonged to a {job} named {person}. I spent the whole trip wearing a {color} cape and {ing}.'],
  ['The Pet Dragon', 'Do not tell anyone, but {person} has a pet dragon. It is {color}, about the size of a {animal}, and sleeps on a pile of {plural}. When it sneezes it goes "{sound}" and burns the {noun}. It has eaten all the {food} at {place}. The vet says it needs {ing} lessons and {number} baths a day.'],
  ['The Dance Contest', 'The finals of the big dance contest were held at {place}. {person} came out in a {color} suit made of {plural}. Their best move was to {verb} while holding a {noun} over their {body}. A {adjective} {animal} got a perfect {number}. The judges cried, and one of them, a {job}, threw {food}.'],
  ['The Secret Tunnel', 'Behind the {noun} in our basement there is a secret tunnel. {person} went first, because {person} is very {adjective}. It was full of {plural} and smelled like {food}. After {number} steps we heard somebody {ing}. It was a {animal} with a {color} flashlight. The tunnel comes out at {place}.'],
  ['The Awards Night', 'Good evening from {place}. The award for Best {noun} goes to {person}! In their speech they thanked {number} {plural}, a {adjective} {job} and their own {body}. Then the band played "{sound}" and a {animal} walked them off the stage. Dinner was {food}, served by people {ing}.'],
  ['The Snowy Mountain', 'Our ski trip to {place} was very {adjective}. {person} went down the hill on a {noun} and could not stop for {number} miles. They knocked over a {job}, a {color} {animal} and a stand that sold {food}. At the bottom they yelled "{sound}!" and wanted to go again. My {body} is still full of snow.'],
  ['The Garage Band', 'Our band is called The {adjective} {plural}. {person} plays the {noun}, and a {animal} is on drums. Our first song is about {food}, and the chorus is just "{sound}" {number} times. We played at {place}, and the crowd started {ing}. A {job} asked us, very nicely, to stop.'],
  ['The Submarine', 'Captain {person} took us under the sea in a {color} submarine. Through the window we saw a {adjective} {animal} {ing} with some {plural}. Then the engine went "{sound}" because somebody left {food} in it. We plugged the hole with a {noun}. After {number} days we came up in the middle of {place}.'],
  // 24 Dec
  ["The Dog Walker","{person} got a job walking {number} dogs at once. The biggest one, a {adjective} {animal} in disguise, ran straight to {place}. The leash wrapped around a {job}, a {noun} and somebody's {body}. {person} shouted \"{sound}!\" and threw {food} in the air. It worked. Now every dog in town walks by {ing}."],
  ["The Elevator","The elevator stopped between floors with me, {person} and a very {adjective} {job}. After {number} minutes we ate the {food} from my bag. Then the {job} started {ing} to pass the time. The speaker said \"{sound},\" and the doors opened at {place}. A {color} {animal} was waiting to get in."],
  ["The Tree House","We built a tree house out of {plural} and one {color} {noun}. The rules were simple: no {ing}, and bring {food}. The password was \"{sound}.\" {person} forgot it {number} times and had to talk to a {adjective} {animal} instead. From the top you can see all the way to {place}."],
  ["The Museum Night","{person} got locked in the museum overnight. At {number} o'clock the statue of a {job} came to life and asked for {food}. The mummy was {ing} in the gift shop with a {adjective} {animal}. {person} hid behind a {color} {noun} and whispered \"{sound}.\" By morning everything was back, except for one missing {body}."],
  ["The School Lunch","Today's lunch was {adjective} {food} on a bed of {plural}. {person} poked it with a {noun}, and it said \"{sound}!\" The cook, who used to be a {job}, told us the secret is {ing} on it for {number} hours. I traded mine for a {color} {animal} sticker. Best trade of my life."],
  ["The Talking Car","{person}'s new car can talk. It says \"{sound}\" when it wants gas, and it only drinks {food}. Yesterday it refused to go to work and took us to {place} instead. On the way we picked up a {job} and {number} {plural}. The car likes {ing}, hates my {noun}, and wants to be painted {color}."],
  ["The Snowman","We built a snowman with a {food} nose and {plural} for buttons. {person} gave him a {color} {noun} to wear. That night he started {ing} across the yard with a {adjective} {animal}. He told the neighbors \"{sound}!\" and asked for directions to {place}. In spring he sent us a postcard. He is a {job} now."],
  ["The Lucky Socks","{person} never plays without the lucky {color} socks. They have not been washed in {number} years and smell like {food}. Before every game you must touch your {body}, say \"{sound}\" and start {ing}. Once a {adjective} {animal} stole them, and the team lost to a group of {plural}. We do not talk about that day."],
  ["The Sandwich Contest","The world's tallest sandwich was made at {place}. It had {number} layers of {food}, some {plural} and one {adjective} {noun}. {person} climbed to the top on the back of a {animal}. The judge, a famous {job}, took one bite, said \"{sound}\" and fell over. First prize was a lifetime of {ing}."],
  ["The Family Band","On Sundays the whole family plays music. {person} blows into a {noun}, Grandpa hits the {plural}, and the {animal} sings \"{sound}\" in the background. Our biggest hit is called \"{adjective} {food}.\" We practice by {ing}. A {job} once paid us {number} dollars to play at {place}, and ten more to stop."],
  ["The Weather Machine","{person} built a weather machine from a {noun} and {number} {plural}. The first test made it rain {food}. The second turned the sky {color}, and a {adjective} {animal} floated past {ing}. The mayor, a part-time {job}, said \"{sound}!\" Now it only snows at {place}, and nobody knows why."],
  ["The Missing Homework","Dear teacher, I did my homework, but a {adjective} {animal} ate it. It was {number} pages long and all about {plural}. {person} saw everything. We chased it past {place}, but it was too good at {ing}. All that is left is a {color} {noun} and the smell of {food}. Please ask the {job} next door."],
  ["The Beach Day","We packed {food}, {number} towels and a {adjective} {noun}. {person} spent the morning {ing} in the waves until a {animal} asked for some quiet. We buried the {job} in the sand, all but one {body}. Then somebody yelled \"{sound}!\" and the {color} umbrella flew away to {place}. Same time next year?"],
  ["The Royal Visit","The queen of {place} is coming to our house! We put out the good {plural} and hid the {adjective} {noun}. {person} practiced {ing} politely. When she arrived on a {color} {animal}, she shook my {body} and said \"{sound}.\" Then she ate {number} plates of {food} and fell asleep on the couch."],
  ["The Night Shift","{person} works nights as a {job} at {place}. Around {number} a.m. the {plural} start moving by themselves. Last night a {adjective} {animal} came in, ordered {food} and paid with a {noun}. It said \"{sound},\" winked, and left {ing}. The boss wants to hire it."],
  ["The Mystery Box","A {color} box arrived with {number} holes in it and a note that said \"Do not {verb}.\" Something inside went \"{sound}.\" {person} thought it was {food}. I thought it was a {adjective} {animal}. We called a {job}, who opened it with a {noun}. Inside was a smaller box, and it was {ing}."],
];

export const TIMES = { choose: 15000, fill: 70000, perLine: 3200, vote: 22000, after: 9000 };
// The sneak (review pick 21, 19 Dec): from SNEAK_AT players, one player a story (in turn) gets a secret word to sneak into
// one of their answers. After the funniest-word vote everyone else guesses who the sneak was. A right guess +CATCH;
// the sneak +PLANT for getting the word in, and +PLANT more if most guessers missed them.
export const SNEAK_AT = 4, CATCH = 50, PLANT = 100;
export const SECRETS = ['pickle', 'banana', 'wizard', 'noodle', 'hamster', 'pancake', 'robot', 'penguin', 'sock', 'cupcake', 'dragon', 'spaghetti', 'unicorn', 'potato', 'jellyfish', 'trombone'];
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
// A story's text cut into plain pieces and blanks, in order.
export function parse(text) { const out = []; let k = 0; text.split(/(\{[a-z]+\})/).forEach(p => { const m = p.match(/^\{([a-z]+)\}$/); if (m) out.push({ blank: k++, kind: m[1] }); else if (p) out.push({ text: p }); }); return out; }
const blanksOf = text => parse(text).filter(p => p.blank !== undefined);
// The story split into sentences (so the TV can tell it one line at a time), each a list of pieces.
// A word that opens a sentence gets a capital ("the tallest person here built a hot air balloon", play-test 23 Dec).
const opens = (l, i) => i === 0 || /[.!?]"?\s+$/.test(l[i - 1].text || ''), capital = t => t.charAt(0).toUpperCase() + t.slice(1);
export function lines(text) { const out = [[]]; for (const p of parse(text)) { if (p.text === undefined) { out[out.length - 1].push(p); continue; } const bits = p.text.split(/(?<=[.!?]"?)\s+(?=[A-Z"])/); bits.forEach((b, i) => { if (i) out.push([]); if (b) out[out.length - 1].push({ text: b + (i < bits.length - 1 ? ' ' : '') }); }); } return out.filter(l => l.length); }

export function cleanWord(t) {
  const x = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 24);
  if (!x) return { ok: false, why: 'Type something.' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: x };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  // Stories this TV hasn't told come first, then the ones it told longest ago (23 Dec).
  const used = (prev?.usedStories || []).filter(i => i < STORIES.length), n = opts.short ? 1 : opts.long ? 3 : 2;
  const order = freshFirst(STORIES.map((_, i) => i), used, rnd).slice(0, n);
  const s = {
    game: 'story', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    order, i: 0, usedStories: used,
    owner: [], words: [], votes: {}, result: null, settled: false, settleAt: 0,
    sneakFrom: Math.floor(rnd() * players.length), secrets: shuffle([...SECRETS], rnd),
    phase: 'fill', deadline: Date.now() + TIMES.fill,
  };
  toChoose(s, Date.now(), rnd);
  return s;
}
// Pick the story (review pick #22, 19 Dec): the room votes between three titles, then the words are asked for. The
// words still never say what they are for. With fewer than three stories left to offer, it goes straight to the words.
function toChoose(s, now, rnd) {
  const extra = freshFirst(STORIES.map((_, i) => i).filter(i => !s.order.includes(i)), s.usedStories, rnd).slice(0, 2);
  if (extra.length < 2) { deal(s, rnd); s.phase = 'fill'; s.round++; s.deadline = now + TIMES.fill; return; }
  s.offer = shuffle([s.order[s.i], ...extra], rnd); s.tvotes = {};
  s.phase = 'choose'; s.round++; s.deadline = now + TIMES.choose;
}
function chosen(s, now, rnd) {
  const n = s.offer.map(k => Object.values(s.tvotes).filter(x => x === k).length), top = Math.max(...n);
  const win = s.offer.filter((k, i) => n[i] === top);
  s.order[s.i] = win.includes(s.order[s.i]) ? s.order[s.i] : win[Math.floor(rnd() * win.length)];
  s.usedStories = remember(s.usedStories, s.offer, STORIES.length);   // all three titles were on show
  deal(s, rnd); s.phase = 'fill'; s.round++; s.deadline = now + TIMES.fill;
}
const story = s => STORIES[s.order[s.i]];
// Blanks are handed round the table in turn, so everyone gets about the same number.
function deal(s, rnd) {
  const b = blanksOf(story(s)[1]), seats = shuffle(s.players.map(p => p.pid), rnd);
  s.owner = shuffle(b.map((_, k) => k), rnd).reduce((o, blank, k) => { o[blank] = seats[k % seats.length]; return o; }, []);
  s.words = b.map(() => null); s.votes = {}; s.guess = {}; s.result = null; s.settled = false;
  s.sneak = s.players.length >= SNEAK_AT ? s.players[((s.sneakFrom || 0) + s.i) % s.players.length].pid : null;
  s.secret = s.sneak ? (s.secrets || SECRETS)[s.i % (s.secrets || SECRETS).length] : null;
  if (s.sneak && !mine(s, s.sneak).length) s.sneak = s.secret = null;   // more players than blanks: they had no word to write
}
const planted = s => !!s.sneak && mine(s, s.sneak).some(k => s.words[k] && !s.words[k].auto && s.words[k].text.toLowerCase().includes(s.secret));
const voteDone = s => s.players.every(p => s.votes[p.pid] !== undefined && (!s.sneak || p.pid === s.sneak || s.guess[p.pid] !== undefined));
const mine = (s, pid) => s.owner.map((o, k) => (o === pid ? k : -1)).filter(k => k >= 0);
const allIn = s => s.words.every(w => w !== null);

function toStory(s, now, rnd) {
  const b = blanksOf(story(s)[1]);
  s.words = s.words.map((w, k) => w ?? { text: KINDS[b[k].kind][2][Math.floor(rnd() * KINDS[b[k].kind][2].length)], auto: true });
  s.phase = 'story'; s.round++; s.deadline = now + 1500 + lines(story(s)[1]).length * TIMES.perLine + 1500;
}
function toVote(s, now) { s.phase = 'vote'; s.round++; s.deadline = now + TIMES.vote; }
function result(s, now) {
  const before = { ...s.scores }, tally = s.words.map(() => 0);
  Object.values(s.votes).forEach(k => tally[k]++);
  const ak = audFav(s, 'st' + s.i), crowd = ak !== null && s.words[Number(ak)] ? Number(ak) : null; if (crowd !== null) tally[crowd]++;   // the audience's favorite is one more vote
  tally.forEach((n, k) => { if (n && !s.words[k].auto) s.scores[s.owner[k]] += n * 100; });
  s.result = { tally, before, crowd };
  { const n = Math.max(...tally), k = tally.indexOf(n); if (n > 0 && !s.words[k].auto) (s.reel ||= []).push({ st: s.order[s.i], k, text: s.words[k].text, by: s.owner[k], got: Object.keys(s.votes).filter(p => s.votes[p] === k), votes: n, of: tally.reduce((a, b) => a + b, 0) }); }   // for the highlight reel
  if (s.sneak) {
    const guessers = Object.keys(s.guess || {}), caught = guessers.filter(pid => s.guess[pid] === s.sneak), put = planted(s);
    caught.forEach(pid => (s.scores[pid] += CATCH));
    const got = put ? PLANT + (caught.length * 2 < guessers.length ? PLANT : 0) : 0; s.scores[s.sneak] += got;
    s.result.sneak = { pid: s.sneak, secret: s.secret, planted: put, caught: caught.length, of: guessers.length, got, catchers: caught };
  }
  s.settled = false; s.settleAt = now + 3200;
  s.phase = 'result'; s.round++; s.deadline = s.settleAt + TIMES.after;
}
function next(s, now, rnd) {
  if (s.i + 1 >= s.order.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  s.i++; toChoose(s, now, rnd);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'choose' && a.type === 'story' && s.offer.includes(Number(a.k))) {
    s.tvotes[pid] = Number(a.k);
    if (s.players.every(p => s.tvotes[p.pid] !== undefined)) chosen(s, now, rnd);
  } else if (s.phase === 'fill' && a.type === 'word') {
    const k = Number(a.blank);
    if (s.owner[k] !== pid || s.words[k]) return s;
    const r = cleanWord(a.text); if (!r.ok) return s;
    s.words[k] = { text: r.text };
    if (allIn(s)) toStory(s, now, rnd);
  } else if (s.phase === 'vote' && a.type === 'vote' && s.votes[pid] === undefined) {
    const k = Number(a.blank);
    if (!Number.isInteger(k) || !s.words[k] || s.owner[k] === pid) return s;
    s.votes[pid] = k;
    if (voteDone(s)) result(s, now);
  } else if (s.phase === 'vote' && a.type === 'guess' && s.sneak && pid !== s.sneak && s.guess[pid] === undefined && a.pid !== pid && s.players.some(p => p.pid === a.pid)) {
    s.guess[pid] = a.pid;
    if (voteDone(s)) result(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'choose') chosen(s, now, rnd);
  else if (s.phase === 'fill') toStory(s, now, rnd);
  else if (s.phase === 'story') toVote(s, now);
  else if (s.phase === 'vote') result(s, now);
  else if (s.phase === 'result') next(s, now, rnd);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'result' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'fill') return s.i === 0 ? 'Welcome to Silly Story! Your phone wants a few words. Don\'t ask why.' : say(['Another story. More words, please.', 'Round two. Be even sillier.', 'New story. Same nonsense.'], s.i);
  if (s.phase === 'story') return say(['Here is the story you wrote. Read along!', 'And now, the masterpiece.', 'Settle in. Story time.'], s.i);
  if (s.phase === 'vote') return say(['Which word was the funniest? Vote on your phone.', 'Tap the word that made the story.', 'Pick your favorite word.'], s.i);
  if (s.phase === 'result') return say(['And the best words were…', 'The room has voted.', 'Those words did the heavy lifting.'], s.i);
  if (s.phase === 'over') return 'The end. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'choose') return { sound: 'join', wait: 500, title: s.i === 0 ? 'Silly Story' : 'Another Story', sub: 'Pick the story on your phone' };
  if (s.phase === 'fill') return { sound: 'join', wait: 700, title: s.i === 0 ? 'Silly Story' : 'Another Story', sub: 'Your phone wants some words' };
  if (s.phase === 'story') return { sound: 'fanfare', wait: 900, title: story(s)[0], sub: 'A story by all of you' };
  if (s.phase === 'vote') return { sound: 'vote', wait: 300 };
  if (s.phase === 'result') return s.settled ? null : { sound: 'drumroll', wait: 0 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'The End', sub: winnerLine(ranking(s), undefined, n => `${n} had the best words`), tone: 'dawn', fx: 'confetti' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'choose' && v.offer && v.picked === null) return { type: 'story', k: v.offer[Math.floor(rnd() * v.offer.length)].k };
  if (v.phase === 'fill' && v.ask) return { type: 'word', blank: v.ask.blank, text: v.ask.fill[Math.floor(rnd() * v.ask.fill.length)] };
  if (v.phase === 'vote' && v.voted === null && v.options?.length) return { type: 'vote', blank: v.options[Math.floor(rnd() * v.options.length)].blank };
  if (v.phase === 'vote' && v.suspects && v.guessed === null) return { type: 'guess', pid: v.suspects[Math.floor(rnd() * v.suspects.length)].pid };
  return null;
}

export function tvView(s, now = Date.now()) {
  const [title, text] = story(s);
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'fill') v.players = s.players.map(p => ({ name: p.name, done: mine(s, p.pid).every(k => s.words[k]) }));
  if (s.phase === 'choose') { v.offer = s.offer.map(k => ({ title: STORIES[k][0], n: Object.values(s.tvotes).filter(x => x === k).length })); v.voted = Object.keys(s.tvotes).length; v.total = s.players.length; }
  if (['story', 'vote', 'result'].includes(s.phase)) {
    v.title = title;
    v.lines = lines(text).map(l => l.map((p, i) => (p.text !== undefined ? { text: p.text } : { blank: p.blank, word: opens(l, i) ? capital(s.words[p.blank].text) : s.words[p.blank].text })));
  }
  if (s.phase === 'vote') { v.voted = Object.keys(s.votes).length; v.total = s.players.length; v.sneaky = !!s.sneak; }
  if (s.phase === 'result') {
    v.settled = !!s.settled;
    v.top = s.result.tally.map((n, k) => ({ n, k })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 4).map(x => ({ blank: x.k, word: s.words[x.k].text, votes: x.n, by: s.words[x.k].auto ? null : nameOf(s, s.owner[x.k]), pts: s.words[x.k].auto ? 0 : x.n * 100 }));
    v.authors = s.words.map((w, k) => (w.auto ? null : nameOf(s, s.owner[k])));
    if (s.settled && s.result.sneak) { const r = s.result.sneak; v.sneak = { name: nameOf(s, r.pid), secret: r.secret, planted: r.planted, caught: r.caught, of: r.of, got: r.got }; }
    if (!s.settled) v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.result.before[p.pid] })).sort((a, b) => b.score - a.score);
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const b = blanksOf(story(s)[1]);
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, score: s.scores[pid] };
  if (s.phase === 'choose') { v.offer = s.offer.map(k => ({ k, title: STORIES[k][0] })); v.picked = s.tvotes[pid] ?? null; }
  if (s.phase === 'fill') {
    const todo = mine(s, pid).filter(k => !s.words[k]), all = mine(s, pid).length;
    v.done = all - todo.length; v.all = all;
    // One request at a time, and never the story it is for.
    if (s.sneak === pid) v.secret = s.secret;
    if (todo.length) { const k = todo[0], kind = b[k].kind; v.ask = { blank: k, label: KINDS[kind][0], eg: KINDS[kind][1], kind }; if (String(pid).startsWith('bot-')) v.ask.fill = KINDS[kind][2]; }
  }
  if (s.phase === 'vote' && s.sneak) { if (pid === s.sneak) v.isSneak = true; else { v.guessed = s.guess[pid] ?? null; v.suspects = s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name })); } }
  if (s.phase === 'vote') { v.voted = s.votes[pid] ?? null; v.options = s.words.map((w, k) => ({ blank: k, word: w.text, mine: s.owner[k] === pid })).filter(o => !o.mine); }
  if (s.phase === 'result') { v.settled = !!s.settled; if (s.settled) { v.got = mine(s, pid).reduce((a, k) => a + (s.words[k].auto ? 0 : s.result.tally[k]), 0); v.best = mine(s, pid).filter(k => !s.words[k].auto).sort((a, c) => s.result.tally[c] - s.result.tally[a]).map(k => s.words[k].text)[0] || null; const r = s.result.sneak; if (r) v.sneakPts = r.pid === pid ? r.got : r.catchers.includes(pid) ? CATCH : 0; } }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); }
  return v;
}

// ---------- renderers ----------
let storyKey = '', storyAt = 0, storyTimers = [];
const WORDC = ['#ff4d6d', '#ff9f1c', '#06d6a0', '#4cc9f0', '#b5179e', '#4361ee'];
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'choose') h = `<p class="cat">Story ${v.n} of ${v.of}</p><div class="tshead"><span class="tsmode">Silly Story</span><b>Which story should we ruin?</b><em class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</em></div><div class="stchoose">${v.offer.map(o => `<div><b>${esc(o.title)}</b><span>${o.n ? '🗳️'.repeat(Math.min(o.n, 8)) : ''}</span></div>`).join('')}</div><p class="tsrule"><b>Vote on your phone.</b><span>${v.voted} of ${v.total} voted</span></p><button class="btn ghost" data-host="next">Pick for us</button>`;
  if (v.phase === 'fill') {
    h = `<p class="cat">Story ${v.n} of ${v.of}</p><div class="tshead"><span class="tsmode">Silly Story</span><b>Your phone wants a few words.</b><em class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</em></div>
      <div class="owbig"><b>Don't ask what they are for. Just make them good.</b><span>The story comes after.</span></div>
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Tell the story</button>`;
  }
  if (v.phase === 'story' || v.phase === 'vote' || v.phase === 'result') {
    const key = 's' + v.n, first = v.phase === 'story' && key !== storyKey;
    if (first) { storyKey = key; storyAt = Date.now(); storyTimers.forEach(clearTimeout); storyTimers = []; }
    const playing = v.phase === 'story' && storyKey === key, el0 = playing ? Date.now() - storyAt : 1e7;   // a redraw part-way through carries on
    const top = v.phase === 'result' ? Object.fromEntries(v.top.map(t => [t.blank, t])) : {};
    const word = (p, at) => `<mark class="sw ${top[p.blank] ? 'top' : ''}" style="--c:${WORDC[p.blank % WORDC.length]};animation-delay:${at - el0}ms">${esc(p.word)}${v.phase === 'result' && v.settled && v.authors[p.blank] ? `<small>${esc(v.authors[p.blank])}</small>` : ''}${top[p.blank] ? `<em>❤️ ${top[p.blank].votes}</em>` : ''}</mark>`;
    const body = v.lines.map((l, i) => { const t0 = 1500 + i * 3200; let w = 0; return `<p class="sline" style="animation-delay:${t0 - el0}ms">${l.map(p => (p.text !== undefined ? esc(p.text) : word(p, t0 + 500 + (w++) * 450))).join('')}</p>`; }).join('');
    const foot = v.phase === 'story' ? '<button class="btn ghost" data-host="next">Skip to the vote</button>'
      : v.phase === 'vote' ? `<p class="tsrule"><b>Tap the funniest word on your phone.${v.sneaky ? ' Then: who snuck in a secret word?' : ''}</b><span>${v.voted} of ${v.total} voted · <span class="clock">${v.left}</span></span></p><button class="btn ghost" data-host="next">Close voting</button>`
        : `${v.sneak ? `<p class="stsneak">🤫 Secret word <b>“${esc(v.sneak.secret)}”</b>: ${esc(v.sneak.name)} ${v.sneak.planted ? `snuck it in · ${v.sneak.caught} of ${v.sneak.of} caught them${v.sneak.got ? ` · +${v.sneak.got}` : ''}` : 'never got it in'}</p>` : ''}<div class="stop">${v.top.map((t, k) => `<div class="pdrow ${k === 0 ? 'best' : ''}" style="animation-delay:${600 + k * 500}ms"><b>“${esc(t.word)}”</b><span>${t.by ? esc(t.by) : 'nobody (time ran out)'} · ❤️ ${t.votes}</span><em>${t.pts ? '+' + t.pts : ''}</em></div>`).join('')}</div><button class="btn" data-host="next">${v.n < v.of ? 'Next story' : 'Finish'}</button>`;
    h = `<p class="cat">Story ${v.n} of ${v.of}</p><h2 class="stitle">${esc(v.title)}</h2><div class="sbody ${playing ? 'play' : ''} n${Math.min(8, v.lines.length)}">${body}</div>${foot}`;
    if (first) import('../sfx.js').then(m => {
      const later = (ms, fn) => storyTimers.push(setTimeout(fn, ms));
      v.lines.forEach((l, i) => { let w = 0; l.forEach(p => { if (p.blank !== undefined) later(1500 + i * 3200 + 500 + (w++) * 450, () => m.play(['pop', 'stamp', 'lockin'][p.blank % 3])); }); });
      v.lines.forEach((_, i) => { if (i % 2 === 1) later(1500 + i * 3200 + 2300, () => m.play(['laugh', 'gasp', 'sting-comic'][i % 3])); });
    }).catch(() => {});
    if (v.phase === 'result' && storyKey !== key + 'r') { storyKey = key + 'r'; import('../sfx.js').then(m => { v.top.forEach((_, k) => setTimeout(() => m.play(k === 0 ? 'win' : 'points'), 600 + k * 500)); if (v.top.length) setTimeout(() => m.play('cheer'), 1100); }).catch(() => {}); }
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} had the best words!`))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ts">${h}</div>${scores}</div>`;
}

let typed = { key: '', text: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You had the best words!') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'choose') {
    el.innerHTML = v.picked !== null ? `<h2>Vote in 🗳️</h2><p class="say">${esc(v.offer.find(o => o.k === v.picked)?.title || '')}</p>` : `<h2>Pick a story</h2><div class="opts">${v.offer.map(o => `<button class="opt" data-st="${o.k}">${esc(o.title)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-st]').forEach(b => (b.onclick = () => send({ type: 'story', k: +b.dataset.st })));
    return;
  }
  if (v.phase === 'story') { el.innerHTML = '<h2>Story time 📖</h2><p class="say">Watch the TV and listen for your words.</p>'; return; }
  if (v.phase === 'result') { el.innerHTML = !v.settled ? '<h2>Watch the TV…</h2><p class="say">Whose word was the funniest?</p>' : `<h2 class="${v.got ? 'win' : ''}">${v.got ? `❤️ ${v.got} · +${v.got * 100}` : 'No votes this time'}</h2>${v.best && v.got ? `<p class="say">They loved “${esc(v.best)}”.</p>` : ''}${v.sneakPts ? `<p class="say win">🤫 +${v.sneakPts} for the secret word</p>` : ''}<p class="muted">${v.score.toLocaleString()} point${v.score === 1 ? '' : 's'}</p>`; return; }
  if (v.phase === 'vote' && v.voted !== null && v.suspects && v.guessed === null) {
    el.innerHTML = `<h2>🤫 Who snuck in a secret word?</h2><p class="muted">One of you had a secret word to slip into the story. Right guess: +${CATCH}.</p><div class="opts${v.suspects.length > 5 ? ' fkvote' : ''}">${v.suspects.map(p => `<button class="opt" data-g="${esc(p.pid)}">${esc(p.name)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-g]').forEach(b => (b.onclick = () => send({ type: 'guess', pid: b.dataset.g })));
    return;
  }
  if (v.phase === 'vote') {
    el.innerHTML = v.voted !== null ? `<h2>Vote in ❤️</h2><p class="say">${v.isSneak ? '🤫 Look innocent. Did they spot your word?' : 'Waiting for everyone else…'}</p>` : `<h2>Which word was funniest?</h2><p class="muted">Not your own.</p><div class="opts swopts">${v.options.map(o => `<button class="opt" data-b="${o.blank}">${esc(o.word)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-b]').forEach(b => (b.onclick = () => send({ type: 'vote', blank: +b.dataset.b })));
    return;
  }
  if (!v.ask) { el.innerHTML = v.secret ? `<h2>All done 🤐</h2><p class="say">Did “${esc(v.secret)}” make it in? Keep a straight face.</p>` : '<h2>All done 🤐</h2><p class="say">Waiting for everyone else. No hints about your words!</p>'; return; }
  const key = 'f' + v.n + '.' + v.ask.blank; if (typed.key !== key) typed = { key, text: '' };
  const mission = v.secret ? `<p class="stmission">🤫 Secret mission: sneak the word <b>${esc(v.secret)}</b> into one of your answers. Don't get caught!</p>` : '';
  el.innerHTML = `${mission}<p class="muted">Word ${v.done + 1} of ${v.all}</p><h2>${esc(v.ask.label)}</h2>${v.ask.eg ? `<p class="muted">Like “${esc(v.ask.eg)}”. Anything goes, keep it clean.</p>` : '<p class="muted">Type their name.</p>'}
    <form id="swf"><input id="swi" maxlength="24" autocomplete="off" autocapitalize="${v.ask.kind === 'person' || v.ask.kind === 'place' ? 'sentences' : 'off'}" placeholder="${esc(v.ask.label)}" value="${esc(typed.text)}"><p class="lose" id="err"></p><button class="btn" type="submit">Send</button></form>`;
  const f = el.querySelector('#swf'), inp = f.querySelector('#swi'); inp.oninput = () => { typed.text = inp.value; }; inp.focus();
  f.onsubmit = e => { e.preventDefault(); const r = cleanWord(inp.value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } f.querySelector('button').disabled = true; send({ type: 'word', blank: v.ask.blank, text: r.text }); };
}

// The audience votes too (5 Dec, review item 31); their favorite word counts as one more vote.
export function audienceView(s, pid) {
  if (s.phase !== 'vote') return null;
  return { q: 'Which word made the story?', options: s.words.map((w, k) => ({ v: String(k), label: w?.text || '' })).filter(o => o.label), picked: audMine(s, 'st' + s.i, pid) };
}
export function audienceAct(s, pid, a) { if (s.phase === 'vote' && a?.type === 'aud' && s.words[Number(a.pick)]) audPick(s, 'st' + s.i, pid, Number(a.pick)); }
export function audienceTv(s) {
  if (s.phase === 'vote') { const n = audCount(s, 'st' + s.i); return n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones'; }
  return s.phase === 'result' && s.result?.crowd != null ? `The audience picked "${s.words[s.result.crowd]?.text}": one more vote` : '';
}

// The highlight reel (js/reel.js): each story's favorite word, in the sentence it was written for without seeing it; best last.
const lineWith = (text, k) => { let n = 0; for (const t of text.match(/[^.!?]+[.!?]+/g) || [text]) { const c = blanksOf(t).length; if (k < n + c) return t.trim().replace(/\{[^}]*\}/g, () => (n++ === k ? '____' : '…')); n += c; } return ''; };
export function reelPicks(s) { return (s.reel || []).filter(x => x.votes >= Math.min(2, s.players.length - 1)).sort((a, b) => b.votes / b.of - a.votes / a.of || b.votes - a.votes).slice(0, 3).reverse(); }
export function reel(s) {
  const k = reelPicks(s);
  return k.map((x, i) => quote({ kick: i === k.length - 1 ? 'The word of the game' : 'The room loved this word', ask: lineWith(STORIES[x.st][1], x.k), text: x.text, by: [nameOf(s, x.by)], crowd: x.got.map(p => nameOf(s, p)), foot: `${x.votes} of ${x.of} votes`, end: i === k.length - 1 ? 'laugh' : 'cheer' }));
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'choose';
export function addPlayer(s, p) { seat(s, p); }
