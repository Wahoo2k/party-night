// Fill in the Funny (once called Funny Answers): everyone fills in the blank on silly prompts. Each prompt goes to three
// players, then the room votes for the funniest. Every round pays the same. Round two is the pair-up round (Tom, 11 Dec):
// a sentence with two blanks, each filled by a different player who can't see the other's half; the room votes on the
// finished sentences and both writers score. The Encore final: the night's top answer comes back and everyone writes
// what came of it (8 Dec, C007).
import { seat } from './seat.js';
import { knock } from '../knock.js';
import { quote } from '../reel.js';
import { SLANG, SLANG_PROMPTS, MORE_PROMPTS } from '../slang.js';
import { WINTER_PROMPTS, HOLIDAY, seasonFirst } from '../season.js';
import { BOT_ANSWERS } from './funny-bots.js';
import { esc, resultBeat, payCard, nameList } from '../ui.js';
import { twInit, twRound, twAct, twClose, twSettleOne, twTv, twPhone, twTvHtml, twBtn, twLeftLine, DOWN_ONLY } from '../twists.js';
import { winnerLine, nth } from './say.js';
import { isRude } from '../names.js';
import { askSpelling, tidyCase } from '../tidy.js';
import { PICS } from './caption.js';
import { freshFirst, remember } from './cards.js';

// The red curtain closes on the writing and opens on the first answers (Tom's flag 227, 25 Dec; roundWipe in js/tv.js).
export const WIPE_TO = ['vote'], WIPE_FROM = ['write'];
export const meta = {
  how: ['Your phone gives you three silly prompts. Fill in the blank as funny as you can.', 'Three answers to the same prompt go up on the TV, and everyone votes for the funniest (never your own).', 'Pair-up round: a sentence with two blanks. You fill one, a partner fills the other, and neither sees the other\'s half. Both of you score its votes.', 'Every vote is 100 points. Feeling bold? Double down on one of your answers.', 'Encore: the top answer of the night comes back, and everyone writes what came of it.'],
  id: 'funny',
  name: 'Fill in the Funny',
  min: 4,
  max: 10,
  blurb: 'Answer silly prompts, then the room votes for the funniest.',
};

export const PROMPTS = [
  'The worst thing to say on the first day of school', 'A terrible name for a pet goldfish', 'What the dog is really thinking during dinner',
  'The secret ingredient in Grandma\'s famous pie', 'The worst superpower to have', 'A rejected ice cream flavor',
  'Something you should never say to a pirate', 'The real reason the chicken crossed the road', 'A bad name for a theme park ride',
  'The worst thing to find in your sandwich', 'Something you never want to hear your pilot say', 'A terrible slogan for toothpaste',
  'The title of a cat\'s autobiography', 'What aliens think our cereal is for', 'The worst gift to bring to a birthday party',
  'A weird new family tradition', 'The most useless invention ever', 'A bad name for your car',
  'What the Thanksgiving turkey would say if it could talk', 'An unexpected item in Santa\'s sleigh', 'The worst thing to yell in a library',
  'A strange new Olympic sport', 'The worst job for a vampire', 'What your shoes would say about you',
  'A terrible name for a band', 'Something you\'d hate to find under your bed', 'A rejected crayon color',
  'The worst advice a fortune cookie could give', 'What a snowman does in the summer', 'The worst thing to bring on a camping trip',
  'What the moon thinks about all night', 'A weird thing to collect',
  'The real reason dinosaurs went extinct', 'A bad name for a restaurant', 'The worst thing a GPS could say',
  'Something you shouldn\'t do at a job interview', 'The weirdest thing to put on a pizza', 'What babies are secretly plotting',
  'A bad motto for a superhero', 'The worst thing to hear from your dentist', 'A terrible theme for a birthday party',
  'What the fridge light does when the door is closed', 'The worst thing to say when meeting a king', 'A bad name for a hamster',
  "The worst flavor of toothpaste", "What cats talk about when we leave",
  "A terrible slogan for a hotel", "The name of a boy band made of dads", "What the Tooth Fairy does with all the teeth",
  "A bad time to start singing", "The worst thing to find in your shoe", 
  "What aliens think of Earth after one day", "A surprising thing to see at the grocery store", "The worst theme for a birthday party",
  "Something a superhero's mom would say", "The worst advice a coach could give", "What the family dog would post online",
  "A strange thing to be the world champion of", "The least scary monster", "A bad thing to say on an elevator",
  "What's really at the end of the rainbow", "The worst prize on a game show", "A new rule that should exist at school",
  "Something you shouldn't do at a wedding", "The title of a boring superhero movie", "What the snowman said before melting",
  "A terrible name for a sports team", "The worst thing to pack for the beach", "What the moon is made of, really",
  "Something a wizard would complain about", "A bad name for a perfume", "A suspicious thing to hear from a babysitter",
  "A strange item on a kids' menu", "What grandparents do when nobody's watching",
  "The worst mascot for a cereal", "Something you'd find in a giant's pocket",
  "The least useful thing in a toolbox", "A terrible title for a lullaby", "What your pet thinks your job is",
  "The worst thing to bring to show-and-tell", "A rule pirates always follow", 
  "What trees gossip about", "A terrible name for a superhero's sidekick",
  "The worst way to wake someone up", "A holiday that should exist", "Something a robot would be afraid of",
  "The worst song to play at a wedding", "What's really inside a piñata", "A bad invention for the kitchen",
  "The motto of a very lazy army", "The worst present from a grandparent",
  "What squirrels are really planning", "A bad name for a roller coaster", "The first rule of the secret club in the treehouse",
  'A bad name for a roller coaster', 'The least helpful thing to pack for a camping trip',
  'A sign you should not eat at this restaurant', 'What the cat knocked off the table this time', 'A terrible thing to yell at a soccer game',
  'The real reason the WiFi is slow', 'A bad slogan for a dentist', 'What Bigfoot does on weekends', 'The worst song to play at a wedding', 'A rejected name for a superhero',
  'Something you should never put in a blender', 'The strangest thing to find under the couch', 'A bad excuse for being late to dinner',
  'The worst flavor of toothpaste', 'What the school bus driver is really thinking', 'A terrible new rule for the house', 'What a pirate orders at a drive-through',
  
  // 5 Dec 2026: 245 more (Tom: aim for 400). Checked for repeats of the ones above.
  "The worst thing to whisper during a wedding toast", "A terrible name for a self-help book", "What your houseplants say about you behind your back",
  "The least helpful thing a smart speaker could say", "A rejected name for a hurricane", 
  "A suspicious item on a restaurant's secret menu", "What your car is thinking during a traffic jam", "The worst possible flavor of potato chip",
  "An unusual thing to bring to a job interview", 
  "The worst thing to hear from the person cutting your hair", "A bad name for a retirement home", "What the last slice of pizza is thinking",
  "A terrible thing to write on a cake", "The worst thing to say on a first date", "A rejected title for a cookbook",
  "Something that should never be scented", "The worst thing to say to a mime", "A bad name for a yoga pose",
  "What pigeons are really planning", "The worst thing to find in your coat pocket from last winter", "A terrible name for a boat",
  "The worst excuse for being late to work", "A new extreme sport for people over 70", "What your phone would say if it could talk back",
  "The worst thing to hear over a stadium loudspeaker", "A bad thing to say during a eulogy for a goldfish", "A terrible new feature for a toaster",
  "The worst thing to bring to a potluck", "A strange law in a tiny made-up country", "The worst thing a magician could pull out of a hat",
  "What the neighbors actually think of your singing", "A bad name for a tattoo parlor", "The least romantic thing to say on Valentine's Day",
  "A terrible password hint", "What socks do after they disappear in the dryer", "The worst thing to hear from a tour guide",
  "A rejected flavor of breakfast cereal", "The worst possible office party theme", "Something you should never say to a pilot before takeoff",
  "A bad name for a bakery", "A ridiculous thing to be allergic to", "The worst thing to say when someone shows you their baby",
  "A terrible title for a romance novel", "What squirrels are hiding besides nuts", "A rejected name for a new planet",
  "The worst topping for a hot dog", "A bad sign that your vacation rental is not as advertised", "A terrible name for a wifi network",
  "What the GPS lady really thinks of your driving", "A bad thing to say to a police officer who pulled you over", "The worst thing to accidentally reply-all to",
  "A strange item to find in a museum gift shop", "What your dog would put on its résumé", "A terrible thing to name your firstborn",
  "Your biggest weakness, as said in a job interview", "A bad new holiday tradition", "A rejected cookie flavor",
  "The worst thing to find in a fortune cookie", "A terrible name for a law firm", "The worst thing a flight attendant could announce",
  "A suspicious thing to see in a grocery cart", "What your fridge would say about your diet", "The worst prize at the bottom of a cereal box",
  "A bad name for a horse", "The worst thing to say at a family reunion", "A rejected name for a new car model",
  "A terrible way to propose", "What the Mona Lisa is smiling about", "The worst thing to step on barefoot in the dark",
  "A bad thing to hear your surgeon say", "A terrible name for an energy drink", "What a squirrel's diary entry would say",
  "The worst way to end a phone call", "A rejected Olympic mascot", "The worst advice for a first-time parent",
  "A bad thing to find in your salad", "The worst thing to say when meeting your partner's parents", "A new emoji nobody asked for",
  "A terrible name for a candle scent", "What the ocean says to the beach", "The worst thing to text your boss by accident",
  "A bad name for a hair salon", "The worst theme for a wedding", "A rejected TV channel",
  "Something that would make a terrible bedtime story", "The worst question to ask a fortune teller", "A strange thing to keep in your glove box",
  "A bad slogan for a gym", "What goldfish think about all day", "The worst superpower to get at age 90",
  "A terrible name for a soup", "The real reason the ice cream truck plays music", "The worst thing to hear at a car wash",
  "A bad name for a band made up of grandmas", "A ridiculous thing to protest about", "The worst thing to say during a moment of silence",
  "A rejected name for a dance move", "The worst thing to shout on a roller coaster", "What's inside the piñata at the worst party ever",
  "A terrible headline for the local newspaper", "The worst kind of gift card to receive", "A bad thing to find at the bottom of a pool",
  "A terrible job for a sloth", "What the toaster dreams about", "The worst thing to say to a referee",
  "A bad name for a spa treatment", "A rejected Halloween costume idea", "The worst thing to say when your friend gets a new haircut",
  "The worst sound to hear in the middle of the night", "A bad name for a mattress company", "What the scarecrow is really scared of",
  "The worst invention of the 1800s that never caught on", "A bad thing to see on a menu at a fancy restaurant", "The worst rhyme for a love song",
  "The worst thing to hear in a movie theater", "A strange thing to name a street",
  "What dragons do on their day off", "The worst thing to accidentally post online", "A bad name for an airline",
  "The worst thing to discover about your roommate", "A terrible lullaby lyric",
  "What the Eiffel Tower complains about", "The worst thing to hear at the end of a magic show", "A bad mascot for a hospital",
  "The worst thing to say at a baby shower", "A terrible name for a cruise ship",
  "What robots will think is funny", "The worst slogan for an umbrella company",
  "A terrible name for a hiking trail", "What lighthouses gossip about", "The worst thing to say during a job promotion speech",
  "A rejected flavor of bubble gum", "The worst thing to see written in the sand", "A terrible thing to engrave on a trophy",
  "What the stars think when they look at us", "A bad thing to hear from your financial planner", "The worst sequel to a fairy tale",
  "A terrible new board game", "The worst thing to say to someone holding scissors", "A bad name for an ice cream shop",
  "The worst thing to hear from a hot-air balloon pilot", "A rejected title for a national anthem", "What your shadow does when you're not looking",
  "The worst thing a parrot could repeat", "A terrible name for a bridge", "The worst thing to bring to a sleepover",
  "A bad name for a planet's moon", "A ridiculous reason to break up with someone", "The worst thing to be famous for",
  "A terrible slogan for a fire station", "What snowflakes argue about", "The worst thing to say when you win an award",
  "A bad name for a fitness app", "A rejected name for a dinosaur", "The worst thing to find in grandma's attic",
  "A terrible thing to put in a time capsule", "What the tooth fairy's boss is like", "A bad warning label for a pillow",
  "The worst thing to hear from a real estate agent", "A terrible name for a mountain", "What a cactus would say if you hugged it",
  "The worst thing to say after a long silence", "A rejected job title at the North Pole", "A bad thing to see on your doctor's computer screen",
  "The worst subject for a school play", "A terrible name for a garden gnome", "What the sun does on cloudy days",
  "The worst sport to watch on the radio", "A bad name for a podcast", "The worst thing to say to a bride",
  "A rejected nursery rhyme", "A terrible thing to hear on a baby monitor", "What penguins think of tuxedos",
  "The worst instructions for assembling furniture", "A bad name for a rock band made of librarians", "The worst thing to do with a leaf blower",
  "A rejected theme park attraction", "The worst thing to say to a lifeguard", "A terrible thing to put on a billboard",
  "What cows think about all day", "The worst thing to find in a doggy bag", "A bad thing to name a pet snake",
  "The worst complaint to leave a hotel", "A terrible reason to start a band", "The worst thing to hear right after \"Watch this!\"",
  "The worst present to regift", "A rejected motivational poster", "What the moon would say if it could text",
  "The worst thing to discover at the bottom of your bag", "A terrible name for a math textbook", "The worst thing to hear from the airline gate agent",
  "A bad nickname for a grandparent", "The worst thing a vending machine could dispense", "A terrible thing to spell out in fireworks",
  "What your keys are doing when you can't find them", "The worst way to start a speech", "A rejected name for a new country",
  "A bad slogan for a pest control company", "The worst thing to say while skydiving", "A terrible flavor for a birthday cake",
  "What bees complain about at work", "The worst thing to hear on a camping trip", "A bad name for a clown",
  "The worst way to announce a pregnancy... of your cat", "A terrible thing to find in your inbox on Monday", "The worst new word to add to the dictionary",
  "A rejected excuse for not doing homework", "What mice think of mousetraps", "The worst thing to hear from your GPS on a cliff road",
  "A bad thing to say at a library book club", "The worst question to ask at a museum", "A terrible name for a sandwich",
  "What the Statue of Liberty is holding in her other hand", "The worst thing to say to your future self", "A rejected video game title",
  "The worst thing to bring on a first date", "A bad advertisement for a haunted house", "The worst thing to hear from a hotel receptionist",
  "A terrible name for a pet tortoise", "What the vacuum cleaner thinks of the dog", 
  "A rejected flavor of popcorn", "The worst job at a circus", "A bad name for a cheese",
  "The worst thing a weather forecaster could say", "A terrible thing to put in a smoothie", "What your pillow knows about you",
  "The worst thing to say to a ghost", "A bad thing to be stuck in an elevator with", "The worst new ride at the county fair",
  "A rejected name for a constellation", "A terrible thing to hear from a mechanic", "What a snail thinks is fast",
  "The worst thing to see on a hiking trail sign", "A bad name for a museum", "The worst advice from a fortune cookie at a wedding",
  "A terrible thing to ask a genie for", "What the leftovers in the fridge are plotting",
  // 19 Dec, review content batch
  'The worst thing to say at a job interview',
  'A terrible name for a hair salon',
  'The worst thing to hear from your pilot',
  'What the goldfish thinks about all day',
  'A rejected name for a new candy bar',
  'The worst thing to bring to show and tell',
  'What the garden gnome does at night',
  'A terrible theme for a kid\'s birthday party',
  'The worst thing to say when meeting the in-laws',
  'What the microwave is thinking while it spins',
  'The worst thing to hear from a tattoo artist',
  'A rejected flavor of toothpaste',
  'A terrible place for a first date',
  'The worst way to ask someone to the dance',
  'A bad name for a superhero who is really slow',
  'The worst thing to say in a library',
  'What your shoes would say if they could talk',
  'The worst thing to find in your cereal',
  'A rejected name for a dog breed',
  'The worst invention of all time',
  'A terrible name for a gym',
  'What the moon is tired of',
  'The worst thing to say during a magic trick',
  'A bad thing to put on a resume',
  'The worst thing to hear from a dentist',
  'What the squirrels are really up to',
  'A terrible flavor of ice cream',
  'A rejected Olympic sport',
  'What the alarm clock thinks of you',
  'The worst job for someone who hates people',
  'A bad name for a hot sauce',
  'A terrible thing to say at a funeral for a goldfish',
  'What your car does when you\'re not around',
  'The worst thing to hear from your barber',
  'The worst thing to say at a wedding toast',
  'The worst thing to find at the bottom of a pool',
  'A rejected name for a theme park',
  'What the houseplants talk about when you leave',
  'The worst thing to say to a waiter',
  'A terrible thing to name your first child',
  'The worst thing to see on a restaurant menu',
  'A bad excuse for being late to school',
  'What the pigeons think of people',
  'The worst thing to hear from your doctor',
  'A bad name for a law firm',
  'What the mailman is secretly delivering',
  'The worst thing to find in a library book',
  'A terrible name for a perfume',
  'A rejected Halloween costume',
  'What the snail would do with super speed',
  'The worst thing to put in a time capsule',
  'A bad thing to say to a referee',
  'The worst thing to discover about your new house',
  'A terrible slogan for an airline',
  'What the tooth fairy does with all those teeth',
  'The worst ride at a water park',
  'A rejected flavor of soda',
  'The worst thing to hear in a haunted house',
  'A bad name for a band',
  'What the cows are really talking about',
  'A terrible thing to keep in your glove box',
  'The worst thing to hear from a GPS',
  'A rejected name for a holiday',
  'What your phone would say about you',
  'A bad name for a pizza place',
  'The worst thing to say to a genie',
  'What the ducks at the pond are planning',
  'The worst thing to find in your pocket after laundry',
  'A bad thing to teach a parrot',
  'A rejected name for a planet',
  'What the vending machine is hiding',
  'The worst thing to hear at a car dealership',
  'A terrible flavor of gum',
  'The worst thing to find on your windshield',
  'A rejected superhero sidekick',
  'A terrible tagline for a mattress store',
  'What the dinosaurs would think of us',
  'The worst thing to hear on a cruise ship',
  'The worst thing to say during a spelling bee',
  'A rejected name for a new sport',
  'What the sock monster does with all the socks',
  'The worst thing to see in a rearview mirror',
  'A terrible name for a cereal',
  'The worst thing to say to the principal',
  'A bad hobby to pick up in an apartment',
  'What the robot vacuum has seen',
  'The worst thing to put on a pizza',
  'A rejected name for a color of paint',
  'The worst thing to hear from a magician',
  'What the clouds are gossiping about',
  'A bad name for a cat',
  'A rejected name for a car',
  'What the dog dreams about',
  'The worst thing to hear from the chef',
  'A terrible new holiday tradition',
  'A bad thing to put in a piñata',
  'What the hamster thinks while on the wheel',
  'The worst thing to see at a petting zoo',
  'A rejected name for a burger',
  'The worst thing to hear from a lifeguard',
  'The worst thing to find at a garage sale',
  'A bad name for a candle scent',
  'The worst thing to say to your boss',
  'A rejected title for a children\'s book',
  'What the trash can thinks of your diet',
  'The worst thing to hear during surgery',
  'A terrible thing to mail to someone',
  'The worst place to get a flat tire',
  'A bad name for a camp',
  'What the toilet thinks about all day',
  'The worst thing to hear at the zoo',
  'A rejected name for a cookie',
  'A terrible thing to put on a birthday cake',
  'What your teddy bear knows',
  'The worst thing to see on a hotel review',
  'A bad name for a bank',
  'The worst thing to hear from a flight attendant',
  'A rejected name for a yoga pose',
  'What the dentist does after work',
  'The worst thing to find in a sandwich',
  'A terrible name for a soccer team',
  'The worst thing to hear on a ghost tour',
  'What the mirror would say if it could talk',
  'The worst thing to bring to a picnic',
  'A rejected name for a fast food meal',
  'The worst way to apologize',
  'A terrible thing to say to a crying baby',
  'What the lawn mower would do on vacation',
  'The worst thing to find in an attic',
  'A bad name for an ice cream truck',
  'A rejected name for a toy',
  'What the jellyfish think about',
  'The worst thing to see on a camping trip',
  'A terrible thing to say on live TV',
  'The worst way to spend a million dollars',
  'A bad name for a dance move',
  'What the elevator music is trying to tell you',
  'The worst thing to find in your bed',
  'A rejected name for a winter coat brand',
  'The worst thing to hear in the dark',
  'A terrible flavor of potato chip',
  'What the penguin would say about the weather',
  'The worst thing to say to a fortune teller',
  'A bad name for a candy store',
  'The worst thing to hear from your landlord',
  'A rejected name for a reality show',
  'What the ghosts do on their day off',
  'The worst thing to find in a gift bag',
  'A terrible thing to say at a graduation',
  'The worst thing to bring on an airplane',
  'A bad name for a sandwich',
  'What the octopus does with all those arms',
  'The worst thing to see when you open the fridge',
  'A terrible thing to put in a lunchbox',
  'What the coffee maker knows about mornings',
  'The worst way to quit a job',
  'A bad name for a pet rock',
  'The worst thing to hear at a sleepover',
  'A rejected name for a coffee drink',
  'What the bees think of flowers',
  'The worst thing to see in a swimming pool',
  'A terrible thing to say to a new neighbor',
  'A bad name for a pet bird',
  'What the remote control has been through',
  'The worst thing to hear from the moving company',
  'A rejected name for a sneaker',
  'The worst thing to say to a sleepy toddler',
  'What the sun thinks of Mondays',
  'The worst thing to see on a school lunch menu',
  'A bad thing to forget on vacation',
  'The worst thing to hear from a hairdresser',
  'A rejected name for a new fruit',
];
for (let i = PROMPTS.length - 1; i >= 0; i--) if (PROMPTS.indexOf(PROMPTS[i]) < i) PROMPTS.splice(i, 1);   // drop repeats
export const FINALS = [
  'Describe the people in this room in three words', 'The title of a movie about tonight', 'The best excuse for being late to a family dinner',
  'The headline if this group made the news', 'A secret talent nobody here knows you have',
];
// The Encore's follow-ups (8 Dec, C072): each one works after any answer to any prompt, and holds no player's words,
// so every one can be recorded. The setup on screen is the night's top answer; the host reads only the follow-up.
export const ENCORE = [
  'What happened next?', 'Write the newspaper headline the next morning.', 'What did the neighbors say about it?', 'Give it a slogan.',
  'Write the one-star review.', 'Write the five-star review.', 'What is on the warning label?', 'Name the sequel.',
  'What did Grandma say when she heard?', 'How did it end up on the evening news?', 'What is the first rule of it?', 'What went wrong at the grand opening?',
  'Write the apology letter.', 'What did the dog think of it?', 'Sing the first line of its jingle.', 'What does the small print say?',
  'Why did it get banned?', 'What is printed on the souvenir T-shirt?', 'What did the fire department say?', 'Describe the theme park ride based on it.',
  'What is the secret ingredient?', 'What did the judge say?', 'What does the tour guide say about it?', 'What is step one in the instruction manual?',
  'What did the teacher write on the report card?', 'What happened at the family reunion because of it?', 'What is the documentary called?', 'What award did it win?',
  'What did the scientists discover about it?', 'How would a pirate describe it?', 'What is the reality show about it called?', 
  'Tell the bedtime story version.', 'What does the fortune cookie say about it?', 'What holiday celebrates it, and how?',
  'What will the robots of the future make of it?', 'What happened when everyone started copying it?', 'What is printed on the coffee mug?', 'Read the movie trailer line.',
  'How does the late-night TV ad start?', 'What does the museum plaque say?', 'What did the cat do about it?', 'What did the coach yell about it at halftime?',
  'Write the text message that started it all.', 'What is its theme song called?',
];
// The same follow-ups as the screens show them, with the answer itself in place of "it" ({x}): on a phone, "What did the dog
// think of it?" left people asking what "it" was (Tom, 25 Dec). The host still reads the ENCORE wording, which is recorded.
export const ENCORE_ASK = {
  "What happened next?": "Somebody said {x} out loud. What happened next?",
  "Write the newspaper headline the next morning.": "Write the newspaper headline about {x}.",
  "What did the neighbors say about it?": "What did the neighbors say about {x}?",
  "Give it a slogan.": "Write a slogan for {x}.",
  "Write the one-star review.": "Write a one-star review of {x}.",
  "Write the five-star review.": "Write a five-star review of {x}.",
  "What is on the warning label?": "What is on the warning label for {x}?",
  "Name the sequel.": "{x} gets a sequel. What is it called?",
  "What did Grandma say when she heard?": "What did Grandma say when she heard about {x}?",
  "How did it end up on the evening news?": "How did {x} end up on the evening news?",
  "What is the first rule of it?": "What is the first rule of {x}?",
  "What went wrong at the grand opening?": "What went wrong at the grand opening of {x}?",
  "Write the apology letter.": "Write the apology letter for {x}.",
  "What did the dog think of it?": "What did the dog think of {x}?",
  "Sing the first line of its jingle.": "Write the first line of the jingle for {x}.",
  "What does the small print say?": "What does the small print say about {x}?",
  "Why did it get banned?": "Why did {x} get banned?",
  "What is printed on the souvenir T-shirt?": "What is printed on the {x} souvenir T-shirt?",
  "What did the fire department say?": "What did the fire department say about {x}?",
  "Describe the theme park ride based on it.": "Describe the theme park ride based on {x}.",
  "What is the secret ingredient?": "What is the secret ingredient in {x}?",
  "What did the judge say?": "What did the judge say about {x}?",
  "What does the tour guide say about it?": "What does the tour guide say about {x}?",
  "What is step one in the instruction manual?": "What is step one in the instruction manual for {x}?",
  "What did the teacher write on the report card?": "What did the teacher write on the report card about {x}?",
  "What happened at the family reunion because of it?": "What happened at the family reunion because of {x}?",
  "What is the documentary called?": "What is the documentary about {x} called?",
  "What award did it win?": "What award did {x} win?",
  "What did the scientists discover about it?": "What did the scientists discover about {x}?",
  "How would a pirate describe it?": "How would a pirate describe {x}?",
  "What is the reality show about it called?": "What is the reality show about {x} called?",
  "Tell the bedtime story version.": "Tell the bedtime story about {x} in one line.",
  "What does the fortune cookie say about it?": "What does the fortune cookie say about {x}?",
  "What holiday celebrates it, and how?": "What holiday celebrates {x}, and how?",
  "What will the robots of the future make of it?": "What will the robots of the future think of {x}?",
  "What happened when everyone started copying it?": "What happened when everyone started copying {x}?",
  "What is printed on the coffee mug?": "What is printed on the {x} coffee mug?",
  "Read the movie trailer line.": "Write the movie trailer line for {x}.",
  "How does the late-night TV ad start?": "How does the late-night TV ad for {x} start?",
  "What does the museum plaque say?": "What does the museum plaque say about {x}?",
  "What did the cat do about it?": "What did the cat do about {x}?",
  "What did the coach yell about it at halftime?": "What did the coach yell about {x} at halftime?",
  "Write the text message that started it all.": "Write the text message that led to {x}.",
  "What is its theme song called?": "What is the theme song for {x} called?",
};
// Which follow-ups suit which answer (Tom, 25 Dec: "what did the dog think of it?" makes no sense about a team name). The kind
// comes from the prompt the answer was written for, because the prompt says what the answer is: a name, a line somebody
// says, a thing, a food. Anything else (a player's own prompt, a caption, a pair-up sentence) gets the ones that fit any answer.
const FITS = {
  any: ['What happened next?', 'Write the newspaper headline the next morning.', 'What did the neighbors say about it?', 'What did Grandma say when she heard?',
    'How did it end up on the evening news?', 'Write the apology letter.', 'What did the judge say?', 'What happened at the family reunion because of it?',
    'What is the documentary called?', 'What did the fire department say?', 'Read the movie trailer line.', 'What does the fortune cookie say about it?'],
  said: ['What happened next?', 'What did Grandma say when she heard?', 'Write the apology letter.', 'What did the judge say?', 'How did it end up on the evening news?',
    'What happened at the family reunion because of it?', 'What did the teacher write on the report card?', 'What did the coach yell about it at halftime?',
    'What happened when everyone started copying it?', 'Write the text message that started it all.', 'Write the newspaper headline the next morning.'],
  thing: ['What did the neighbors say about it?', 'Give it a slogan.', 'Write the one-star review.', 'Write the five-star review.', 'What is on the warning label?',
    'What did the dog think of it?', 'What did the cat do about it?', 'What does the small print say?', 'Why did it get banned?', 'What did the fire department say?',
    'What did the judge say?', 'What is step one in the instruction manual?', 'What did the scientists discover about it?', 'How would a pirate describe it?',
    'What will the robots of the future make of it?', 'What happened when everyone started copying it?', 'How does the late-night TV ad start?', 'What does the museum plaque say?',
    'What is the first rule of it?', 'What holiday celebrates it, and how?', 'Describe the theme park ride based on it.', 'Sing the first line of its jingle.'],
  food: ['Give it a slogan.', 'Write the one-star review.', 'Write the five-star review.', 'What is on the warning label?', 'What did the dog think of it?', 'What did the cat do about it?',
    'What does the small print say?', 'Why did it get banned?', 'What is the secret ingredient?', 'What did the scientists discover about it?', 'How would a pirate describe it?',
    'How does the late-night TV ad start?', 'Sing the first line of its jingle.', 'What did Grandma say when she heard?'],
  // A brand, a team, a band: something with that name.
  name: ['Give it a slogan.', 'Write the one-star review.', 'Write the five-star review.', 'Sing the first line of its jingle.', 'Why did it get banned?', 'What is printed on the souvenir T-shirt?',
    'What award did it win?', 'What is its theme song called?', 'What is the documentary called?', 'How does the late-night TV ad start?', 'What is printed on the coffee mug?', 'What does the small print say?'],
  place: ['Give it a slogan.', 'Write the one-star review.', 'Write the five-star review.', 'Sing the first line of its jingle.', 'Why did it get banned?', 'What is printed on the souvenir T-shirt?',
    'What went wrong at the grand opening?', 'What does the tour guide say about it?', 'How does the late-night TV ad start?', 'What did the neighbors say about it?', 'What did the fire department say?'],
  // A pet, a person, a character.
  who: ['What award did it win?', 'What is its theme song called?', 'What is the documentary called?', 'What did the neighbors say about it?', 'What did the judge say?', 'What is the reality show about it called?',
    'Tell the bedtime story version.', 'How did it end up on the evening news?', 'What did the teacher write on the report card?', 'Why did it get banned?'],
  title: ['Name the sequel.', 'Write the one-star review.', 'Write the five-star review.', 'Read the movie trailer line.', 'What award did it win?', 'What is its theme song called?', 'Why did it get banned?',
    'What did Grandma say when she heard?', 'What is printed on the souvenir T-shirt?'],
};
export function encoreKind(prompt) {
  const p = String(prompt || '').toLowerCase().replace(/[’]/g, "'");
  if (/show[- ]and[- ]tell/.test(p)) return 'thing';
  if (/\b(name|nickname)\b.*\b(for|of|your|a)\b/.test(p)) {
    if (/pet |goldfish|hamster|horse|snake|tortoise|\bcat\b|\bdog\b(?! breed)|bird|clown|superhero|sidekick|firstborn|first child|grandparent|gnome|dinosaur|reindeer/.test(p)) return 'who';
    if (/restaurant|hotel|park|museum|salon|parlor|bakery|\bbank\b|store|shop|\bgym\b|retirement|pizza place|camp\b|truck|cruise|ride|coaster|trail|bridge|mountain|street|country|planet|moon/.test(p)) return 'place';
    return 'name';
  }
  if (/job title/.test(p)) return 'name';
  if (/\b(title|sequel|video game|tv channel|bedtime story|board game|nursery rhyme)\b/.test(p)) return 'title';
  if (/^(what|the real reason)\b.*\b(thinks?|thinking|plotting)\b|^the real reason|find out|way to|rule|\blaw\b|shouldn't do/.test(p) && !/apologi/.test(p)) return 'any';
  if (/\b(flavou?r|topping|pizza|sandwich|smoothie|potluck|menu|pie\b|cookie recipe|lunchbox|salad)\b/.test(p) && !/\b(say|hear|name)\b/.test(p)) return 'food';
  if (/\b(say|said|hear|yell|shout|whisper|tell|text|excuse|advice|slogan|motto|tagline|announce|apologi[sz]e|speech|rhyme|lyric|warning label|write|complaint|question|instructions|repeat|headline|note|hint|ask|review)\b/.test(p)) return 'said';
  if (/^(the|a|an|something) .*\b(thing to (find|bring|put|see|step|pack|keep|collect|be stuck|discover|mail|get|name|forget|wear)|gift|present|prize|invention|ingredient|item|costume|toy|crayon|sport|job|ride|mascot|superpower|law|rule|tradition|holiday|hobby|theme|feature|emoji|attraction|trophy|song|dance|appliance|topping)\b/.test(p)
    || /^something you'd (hate to )?find/.test(p)) return 'thing';
  return 'any';
}
export const encoreFits = prompt => FITS[encoreKind(prompt)];
// A typed answer goes into the question in quotes. A whole pair-up sentence is too long for that: the question says "this",
// and the sentence stands right above it.
const encoreLong = text => String(text).length > 45;
export const encoreAsk = (follow, text) => { const a = ENCORE_ASK[follow]; if (!a) return follow; const q = a.replace('{x}', () => (encoreLong(text) ? 'this' : `“${text}”`)); return q.charAt(0).toUpperCase() + q.slice(1); };
export const BOT_LINES = [
  'Three raccoons in a trench coat', 'A suspicious amount of glitter', 'Grandma\'s secret recipe', 'Socks with sandals',
  'A very confused goose', 'Mashed potato sculpture', 'An angry pancake', 'Way too many llamas', 'Interpretive dance',
  'A haunted toaster', 'The world\'s smallest piano', 'Whatever is in the back of the fridge', 'Rubber duck army',
];

// The pair-up round's sentences (Tom, 11 Dec): exactly two blanks each, both fit a short noun phrase, so two halves
// written apart still read as one sentence. The host never reads them (they hold blanks), so none need a recording.
export const PAIRS = [
  "My dentist just recommended ___ instead of ___.", "Breaking news: ___ has been replaced by ___.", "The secret to a happy marriage is ___ and ___.",
  "Grandpa's two rules for life: never trust ___, and always carry ___.", "The new phone comes with ___, but you pay extra for ___.", "Tonight's dinner: ___ with a side of ___.",
  "Scientists have proven that ___ is powered entirely by ___.", "The museum's newest exhibit: ___ made out of ___.", "The wedding was going fine until ___ showed up with ___.",
  "My resume lists two skills: ___ and ___.", "The town festival celebrates ___ by throwing ___.", "Our vacation rental came with ___ in the bathtub and ___ in the fridge.",
  "The detective solved the case using only ___ and ___.", "The new theme park ride is called ___ and ends in ___.", "Doctors say you should never mix ___ with ___.",
  "The family group chat exploded when Mom sent a photo of ___ wearing ___.", "The school banned ___ after the incident with ___.", "Step one: buy ___. Step two: hide it inside ___.",
  "The world's worst magic trick: turning ___ into ___.", "My neighbor mows the lawn wearing ___ and holding ___.", "The airline now charges extra for ___ and for ___.",
  "My smart fridge keeps ordering ___ and ___.", "The king declared a holiday for ___ and outlawed ___.", "The cookbook's only recipe: ___ stuffed with ___.",
  "Our team's mascot is ___ riding ___.", "The yard sale sign said: free ___ with every ___.", "My horoscope says to avoid ___ and embrace ___.",
  "The robot learned to love ___ but still fears ___.", "The new reality show: ten strangers, one ___, and a lot of ___.", "Uncle Ray's famous party trick involves ___ and ___.",
  "The hotel's welcome basket held ___ and a note about ___.", "My boss replaced the coffee machine with ___ that only makes ___.", "The superhero's only weakness is ___, and their sidekick is ___.",
  "The guidebook warns tourists about ___ and ___.", "Introducing the luxury car with heated ___ and built-in ___.", "The time traveler brought back ___ and immediately regretted ___.",
  "This year's science fair winner: a volcano full of ___ that erupts ___.", "The new gym class is just ___ while holding ___.", "Our dog's favorite toy is ___, and he's terrified of ___.",
  "The bake-off was ruined when ___ fell into ___.", "Every road trip needs ___ in the trunk next to ___.", "The pirate's treasure chest held ___ and a map to ___.",
  "The first thing the aliens asked about was ___, followed by ___.", "The new self-help book: How ___ Taught Me About ___.", "The game show's grand prize is ___ and a year of ___.",
  "Chapter one of my life story: ___ meets ___.", "The fire alarm went off because of ___ and ___.", "My grandmother's will leaves me ___ and a box of ___.",
  "The new ice cream flavor: ___ swirl with chunks of ___.", "The parade float was shaped like ___ and covered in ___.", "The Olympics just added ___ as a sport, judged on ___.",
  "The babysitter's report: the kids ate ___ and built a fort out of ___.", "Our tiny town is famous for ___ and the yearly ___.", "Warning: this product may contain ___ or traces of ___.",
  "The office party had karaoke, ___, and far too much ___.", "The ghost in our attic only wants ___ and ___.", "At the job interview I accidentally brought up ___ and ___.",
  "My new hobby is collecting ___ shaped like ___.", "Today's weather: cloudy with a chance of ___ and ___.", "The instructions said to add ___, but I added ___.",
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  "The new neighbor traded ___ for ___.", "My doctor says I need less ___ and more ___.",
  "The museum guard dozed off. Now ___ is gone and ___ is in its place.", "Nobody at the potluck touched ___, but they fought over ___.",
  "The kids' lemonade stand now also sells ___ and ___.", "Our family crest shows ___ crossed with ___.",
  "I opened the attic door and found ___ guarding ___.", "The hotel has five stars: one for ___ and four for ___.",
  "The mayor promised ___ on every corner and ___ in every park.", "My suitcase came back from the airline with ___ instead of ___.",
  "The world's longest line is for ___, right next to ___.", "The school lunch today is ___ disguised as ___.",
  "In case of emergency, break the glass and use ___ on ___.", "My car makes a noise like ___ falling onto ___.",
  "The wizard waved his wand and turned ___ into ___.", "The couple met over ___ and split up over ___.",
  "The dog buried ___ in the yard, right beside ___.", "The last page of the instructions just says ___, then ___.",
  "The scientist mixed ___ and ___, and now the lab has no roof.", "Grandma's sweater this year has ___ on the front and ___ on the back.",
  "The museum of bad ideas has two rooms: ___ and ___.", "The new diet is simple: all the ___ you want, but never ___.",
  "The thief left everything except ___ and ___.", "My dream house has a room for ___ and a balcony for ___.",
  "The gym's newest machine is half ___, half ___.", "The world record for juggling ___ was broken by ___.",
  "The town's only traffic light was replaced by ___ holding ___.", "The first rule of camp: never leave ___ alone with ___.",
  "My phone thinks I said ___, but I said ___.", "The restaurant is out of ___, so the chef is using ___.",
  "The love letter began with ___ and ended with ___.", "The class voted: the new pet is ___, and its name is ___.",
  "The treasure was real. It was ___, wrapped in ___.", "The weather balloon came down with ___ attached to ___.",
  "The cruise was perfect until ___ challenged ___ to a dance-off.", "The inventor's garage contains ___, three ladders and ___.",
  "The birthday clown canceled, so we got ___ juggling ___.", "The spa's best treatment is ___ followed by ___.",
  "The new city statue shows ___ shaking hands with ___.", "My sister's secret ingredient is ___. My brother's is ___.",
  "The bank now accepts ___, but only on top of ___.", "The movie was three hours of ___ and one minute of ___.",
  "The parrot only knows two words: ___ and ___.", "The camp song is about ___ falling in love with ___.",
  "The moving truck was full of ___, and the driver was ___.", "The one thing scarier than ___ is ___.",
  "My coach believes in two things: ___ and ___.", "The vending machine gave me ___ and kept ___.",
  "The yearbook called me most likely to marry ___ or become ___.", "The new holiday song is about ___ stuck inside ___.",
  // 24 Dec
  "The escape room has one clue: ___ taped to ___.",
  "The lost-and-found has a whole shelf of ___ and one lonely ___.",
  "My autobiography was turned down for too much ___ and not enough ___.",
  "The tooth fairy left ___ and took ___.",
  "The petting zoo now has ___ and, for a small fee, ___.",
  "The fortune cookie said: beware of ___ near ___.",
  "The orchestra's new instrument is ___ played with ___.",
  "The submarine sank because someone brought ___ and forgot ___.",
  "The mail carrier delivered ___ in a box labeled ___.",
  "The treehouse has two rules: no ___ and plenty of ___.",
  "The snowman came to life and asked for ___ and ___.",
  "I told the genie I wanted ___. He heard ___.",
  "The marathon now has a ___ station right after the ___ station.",
  "The secret tunnel runs from ___ all the way to ___.",
  "The new crossing guard stops traffic with ___ and ___.",
  "The dentist gave me a sticker of ___ eating ___.",
  "Every superhero needs a cape. Mine is made of ___ and smells like ___.",
  "The library is quiet, except for the section on ___ and ___.",
  "The picnic was ruined by ___, but saved by ___.",
  "The dinosaurs vanished because of ___. The crocodiles survived thanks to ___.",
  "The substitute teacher taught us all about ___ using only ___.",
  "The knight rode into battle on ___, waving ___.",
  "My robot vacuum ate ___ and is now chasing ___.",
  "The swim team trains in a pool full of ___ with ___ for goggles.",
  "The mystery meat is part ___, part ___.",
  "The campfire story was about ___ coming back for ___.",
  "The new board game: roll the dice, collect ___, and run from ___.",
  "The talent show ended in a tie between ___ and ___.",
  "I packed ___ for a weekend trip and still forgot ___.",
  "The volcano erupted with ___, and the village smelled like ___.",
  "The spy's disguise was ___ and a pair of ___.",
  "The school bus broke down, so we rode to class on ___ pulled by ___.",
  "The lighthouse keeper's only friends are ___ and ___.",
  "The world's smallest museum has ___ and a photo of ___.",
  "The haircut was meant to look like ___. It looks like ___.",
  "The snack machine at the ski lodge sells ___ and warm ___.",
  "The wizard's school has one class on ___ and six on ___.",
  "The cat brought us ___ and looked very proud of ___.",
  "The new roller coaster goes past ___ and straight through ___.",
  "The restaurant critic wrote: tasted like ___, looked like ___.",
];
// A sentence with its two halves in (null: still blank).
// A half reads inside the sentence: no end stop, and a leading "A", "The", "My"... in lower case.
const SMALL = /^(a|an|the|my|your|our|his|her|their|some|any|no|one|two|three|too|way|very|just|lots|old|new|big|tiny|little|every|this|that)\b/i;
export const halfCase = x => { const t = String(x ?? '').trim().replace(/[.!?]+$/, ''); return SMALL.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
export const fillPair = (t, a, b) => { let k = 0; return t.replace(/___/g, () => { const x = k++ === 0 ? a : b; return x == null ? '___' : halfCase(x); }); };

const ROUNDS = 2;              // trio rounds (the second is the pair-up round); then the Encore final
const PAIR_AT = 1;             // which round is the pair-up round (11 Dec)
const PTS = 100;               // a vote, every round (8 Dec, C007: no ×2/×3 rounds)
export const REV = '2026-12-25-encore';   // the Encore's question names the answer it is about
// After the clock runs out on these screens the TV waits for the remote to tap Next (js/tv.js HOLD), up to 20 s.
export const HOLD = ['result', 'finalResult'];
export const TIMES = { write: 110000, vote: 22000, result: 8500, finalWrite: 60000, finalVote: 30000, finalResult: 9000 };

// The result's spotlight (11 Dec, gap review check 5): one answer at a time in the middle of the screen, fewest votes
// first and the funniest last, with its writer, its ink dots and the stamp. Each one holds the middle this long (ms).
export const SPOT_CARD = 3000, SPOT_WIN = 3800, SPOT_FIRST = 900, HOOK_MS = 1500;
// The answers of a result in the order they are spotlit: [key, ...] (a writer's pid, or a pair-up card's index).
export function spotOrder(m) {
  const keys = m.pair ? m.cards.map((_, ci) => ci) : [...m.w], n = k => (m.count?.[k] || 0), won = k => (m.win || []).includes(k);
  return keys.map((k, i) => ({ k, i })).sort((a, b) => won(a.k) - won(b.k) || n(a.k) - n(b.k) || a.i - b.i).map(x => x.k);
}
// When each spotlight starts, from the start of the result (ms), and how long the whole result needs.
export function spotTimes(m) {
  const order = spotOrder(m), at = {}; let t = SPOT_FIRST;
  for (const k of order) { at[k] = t; t += (m.win || []).includes(k) ? SPOT_WIN : SPOT_CARD; }
  if (m.win?.length && m.win.length < order.length) t += HOOK_MS;   // the stage hook takes the losers off
  return { order, at, end: t };
}
function toResult(s, now) {
  score(s); const m = s.matchups[s.m], end = spotTimes(m).end;
  s.phase = 'result'; s.resAt = now; s.deadline = now + Math.max(TIMES.result, end + 1500);
  // A double down's outcome is announced once the last spotlight has played, not over it (js/tv.js twWatch).
  if (s.tw) s.tw.each = end + 200;
}
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function cleanAnswer(t) {
  const s = String(t || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[<>{}\[\]\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 45);
  if (!s) return { ok: false, why: 'Write something first!' };
  if (isRude(s)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: s };
}

// Prompt text by number: the built-in list first, then any the players wrote in the lobby.
const PT = (s, i) => (i >= PIC_BASE ? 'Caption this picture' : (i >= PROMPTS.length ? s.custom?.[i - PROMPTS.length] : PROMPTS[i]) || PROMPTS[0]);
// Picture prompts (19 Dec, Tom's review pick 13: Picture Punchline folds in here): in the first round every third
// prompt is one of its cartoons to caption. They are numbered from PIC_BASE so they never meet the word prompts.
export const PIC_BASE = 100000, PIC_EVERY = 3;
export const picOf = i => (i >= PIC_BASE ? PICS[i - PIC_BASE]?.[0] || null : null);

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const used = new Set(prev?.usedPrompts || []);
  let pool = PROMPTS.map((_, i) => i).filter(i => !used.has(i));
  const nR = opts.long ? 3 : ROUNDS;   // Long game (5 Dec): three trio rounds, then the Encore
  if (pool.length < players.length * nR) pool = PROMPTS.map((_, i) => i);
  const scores = {};
  players.forEach(p => (scores[p.pid] = 0));
  const s = {
    game: 'funny',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    custom: (opts.custom || []).slice(0, 24),
    pool: [...seasonFirst(shuffle(pool, rnd), WINTER_AT, 2, rnd), ...shuffle((opts.custom || []).slice(0, 24).map((_, i) => PROMPTS.length + i), rnd)], round: 0, scores,
    follow: Math.floor(rnd() * ENCORE.length), fallback: FINALS[Math.floor(rnd() * FINALS.length)], rounds: nR,
    usedPrompts: [...used].slice(-30),
    pairs: freshFirst(PAIRS.map((_, i) => i), prev?.usedPairs, rnd).reverse(), usedPairs: prev?.usedPairs || [],
    pics: shuffle(PICS.map((_, i) => i).filter(i => !(prev?.usedPics || []).includes(i)), rnd), usedPics: (prev?.usedPics || []).slice(-20),
    eventId: 0,
  };
  // Double down on your own answer (8 Dec, C073): stake one answer a round before it comes up; win its vote and its
  // points double, lose it and you lose 100. Settled as each trio's result lands.
  twInit(s, opts, rnd, nR, PTS, { ...DOWN_ONLY, bar: 'win the vote on that prompt', each: 3900 });
  startRound(s, Date.now(), rnd);
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';

// Trios (8 Dec, C007): prompt k goes to players k, k+1 and k+2 round the table, so everyone writes three answers and
// meets a different pair each time. Everyone votes on every prompt, never for their own answer.
export const isPairRound = s => s.round === PAIR_AT;
// Sentence groups for the pair-up round: n cards (writer pairs k, k+1 round the table, so everyone fills two blanks:
// the first of one card and the second of another) in groups of three, or two when the count doesn't divide.
const groupSizes = n => (n % 3 === 0 ? Array(n / 3).fill(3) : n % 3 === 2 ? [...Array((n - 2) / 3).fill(3), 2] : [...Array((n - 4) / 3).fill(3), 2, 2]);
function startRound(s, now, rnd) {
  const order = shuffle(s.players.map(p => p.pid), rnd), n = order.length;
  if (isPairRound(s)) {
    if (!s.pairs?.length) s.pairs = shuffle(PAIRS.map((_, i) => i), rnd);
    let k = 0;
    s.matchups = groupSizes(n).map(size => {
      const sent = s.pairs.pop(); s.usedPairs = remember(s.usedPairs, [sent], PAIRS.length);
      const cards = Array.from({ length: size }, () => { const c = { w: [order[k], order[(k + 1) % n]], fill: [undefined, undefined] }; k++; return c; });
      return { pair: true, sent, cards, w: [], answers: {}, votes: {} };
    });
    s.m = 0; s.phase = 'write'; s.deadline = now + TIMES.write;
    twRound(s, s.round + 1, now);
    return;
  }
  s.matchups = order.map((_, k) => {
    if (s.round === 0 && k % PIC_EVERY === PIC_EVERY - 1 && PICS.length) {   // a picture to caption
      if (!s.pics?.length) s.pics = shuffle(PICS.map((_, i) => i), rnd);
      const pi = s.pics.pop(); s.usedPics = [...(s.usedPics || []), pi];
      return { prompt: PIC_BASE + pi, w: [0, 1, 2].map(j => order[(k + j) % n]), answers: {}, votes: {} };
    }
    const prompt = s.pool.pop() ?? Math.floor(rnd() * PROMPTS.length);
    s.usedPrompts.push(prompt);
    return { prompt, w: [0, 1, 2].map(j => order[(k + j) % n]), answers: {}, votes: {} };
  });
  s.m = 0;
  s.phase = 'write';
  s.deadline = now + TIMES.write;
  twRound(s, s.round + 1, now);
}

const myMatchups = (s, pid) => s.matchups.map((m, i) => ({ ...m, i })).filter(m => m.w.includes(pid));
// The pair-up round's blanks for one player: [{ i: group, c: card, slot }].
const myBlanks = (s, pid) => s.matchups.flatMap((m, i) => (m.pair ? m.cards.flatMap((c, ci) => c.w.map((w, slot) => (w === pid ? { i, c: ci, slot } : null)).filter(Boolean)) : []));
const allWritten = s => s.matchups.every(m => (m.pair ? m.cards.every(c => c.fill.every(f => f !== undefined)) : m.w.every(pid => m.answers[pid] !== undefined)));
// A card a player can vote for: not one they wrote half of, and at least one half written by a player.
const cardReal = c => c.fill.some((f, j) => f && !c.house?.[j]);
// Everyone votes, never for their own answer, and only for an answer somebody wrote (the house's don't count).
const choices = (s, m, pid) => (m.pair ? m.cards.map((c, ci) => (!c.w.includes(pid) && cardReal(c) ? String(ci) : null)).filter(Boolean) : m.w.filter(w => w !== pid));
const voters = (s, m) => s.players.map(p => p.pid).filter(pid => (m.pair ? choices(s, m, pid).length > 0 : choices(s, m, pid).some(w => m.answers[w])));

// Nobody's answer is ever shown as a blank: when time runs out, the house writes one for them, marked as the house's.
// A house answer earns its player nothing (votes for it don't count, and it can't win).
function fillBlanks(s) {
  let k = (s.matchups[0]?.prompt || s.matchups[0]?.sent || 0) + s.round * 7;
  s.matchups.forEach(m => m.pair && m.cards.forEach(c => {
    c.fill.forEach((f, j) => { if (!f) { c.fill[j] = BOT_LINES[k++ % BOT_LINES.length]; (c.house ||= {})[j] = true; } });
    c.text = fillPair(PAIRS[m.sent], c.fill[0], c.fill[1]);
  }));
  s.matchups.forEach(m => m.w.forEach(pid => {
    if (m.answers[pid] === undefined) m.answers[pid] = '';
    if (!m.answers[pid]) { m.house = m.house || {}; m.house[pid] = BOT_LINES[k++ % BOT_LINES.length]; }
  }));
}
const shown = (m, pid) => m.answers[pid] || m.house?.[pid] || '(no answer)';

// A prompt nobody wrote anything for is dropped: the room would vote between three house answers worth nothing (seen on the
// onn, 23 Dec).
const anyReal = m => (m.pair ? m.cards.some(cardReal) : m.w.some(pid => m.answers[pid]));
function startVote(s, now) { fillBlanks(s); if (s.matchups.some(anyReal)) s.matchups = s.matchups.filter(anyReal); s.m = 0; s.phase = 'vote'; s.deadline = now + TIMES.vote; }

function score(s) {
  const m = s.matchups[s.m];
  if (m.pair) return scorePair(s, m);
  const count = Object.fromEntries(m.w.map(pid => [pid, 0]));
  Object.values(m.votes).forEach(v => (count[v] = (count[v] || 0) + 1));
  m.w.forEach(pid => { if (!m.answers[pid]) count[pid] = 0; });
  const total = Object.values(m.votes).length, top = Math.max(0, ...m.w.map(pid => count[pid]));
  const g = Object.fromEntries(m.w.map(pid => [pid, count[pid] * PTS]));
  // No bonus for taking every vote (11 Dec: dropped; every vote is worth the same).
  // The audience's favorite earns a small bonus.
  const aud = Object.values(m.aud || {}), ac = Object.fromEntries(m.w.map(pid => [pid, aud.filter(x => x === pid).length])), atop = Math.max(0, ...Object.values(ac));
  const af = m.w.filter(pid => atop && ac[pid] === atop);
  if (af.length === 1 && m.answers[af[0]]) { m.crowd = af[0]; g[m.crowd] += 50; }
  Object.entries(g).forEach(([pid, n]) => (s.scores[pid] += n));
  m.win = top ? m.w.filter(pid => count[pid] === top) : [];
  m.w.forEach(pid => topMoment(s, m.answers[pid], P(s, pid)?.name, count[pid], 'Funniest answer', total, PT(s, m.prompt), picOf(m.prompt)));
  // A staked answer settles here: it doubles if it won the vote (a tie counts), else its writer loses 100.
  m.dd = {};
  for (const pid of m.w) if (s.tw?.use[pid]?.kind === 'down' && s.tw.use[pid].on === s.m) { const x = twSettleOne(s, pid, { right: m.win.includes(pid), pts: g[pid] }); g[pid] += x; m.dd[pid] = x; }
  m.count = count; m.gained = g;
  keep(s, m.win.filter(pid => m.answers[pid]).slice(0, 1).map(pid => ({ q: m.prompt, text: m.answers[pid], by: [pid], got: fans(m, pid), of: total }))[0]);
}
// For the highlight reel: each vote's winning joke and who voted for it.
const fans = (m, k) => Object.entries(m.votes).filter(([, v]) => v === String(k)).map(([p]) => p);
const keep = (s, x) => { if (x && x.got.length) (s.reel ||= []).push(x); };

// The pair-up round: each card's votes pay both its writers (a half the house wrote earns its player nothing).
function scorePair(s, m) {
  const count = m.cards.map((_, ci) => Object.values(m.votes).filter(v => v === String(ci)).length);
  m.cards.forEach((c, ci) => { if (!cardReal(c)) count[ci] = 0; });
  const total = Object.values(m.votes).length, top = Math.max(0, ...count);
  const aud = Object.values(m.aud || {}), ac = m.cards.map((_, ci) => aud.filter(x => x === String(ci)).length), atop = Math.max(0, ...ac);
  const af = ac.map((n, ci) => (atop && n === atop ? ci : -1)).filter(ci => ci >= 0);
  m.crowd = af.length === 1 && cardReal(m.cards[af[0]]) ? af[0] : null;
  const g = {};
  m.cards.forEach((c, ci) => {
    c.pts = count[ci] * PTS + (m.crowd === ci ? 50 : 0);
    c.w.forEach((pid, j) => { if (!c.house?.[j]) { g[pid] = (g[pid] || 0) + c.pts; s.scores[pid] += c.pts; } });
    topMoment(s, c.text, c.w.map(pid => nameOf(s, pid)).join(' & '), count[ci], 'Funniest answer', total, 'Pair-up round');
  });
  m.count = count; m.gained = g; m.dd = {};
  m.win = top ? m.cards.map((_, ci) => ci).filter(ci => count[ci] === top) : [];
  if (m.win.length) { const c = m.cards[m.win[0]]; keep(s, { pair: true, text: c.text, by: c.w.filter((_, j) => !c.house?.[j]), got: fans(m, m.win[0]), of: total }); }
}

function nextMatchup(s, now, rnd) {
  if (s.m + 1 < s.matchups.length) { s.m++; s.phase = 'vote'; s.deadline = now + TIMES.vote; return; }
  if (s.round + 1 < (s.rounds || ROUNDS)) { s.round++; startRound(s, now, rnd); return; }
  s.round = s.rounds || ROUNDS;
  twClose(s);
  // The Encore (8 Dec, C007): the night's top answer comes back as the setup, and everyone writes what came of it.
  s.final = { answers: {}, votes: {}, encore: s.top ? { text: s.top.text, by: s.top.by, prompt: s.top.prompt, pic: s.top.pic || null, follow: encoreFits(s.top.prompt)[s.follow % encoreFits(s.top.prompt).length] } : null };
  s.phase = 'finalWrite';
  s.deadline = now + TIMES.finalWrite;
}
const finalAsk = s => (s.final?.encore ? encoreAsk(s.final.encore.follow, s.final.encore.text) : s.fallback);

// Tonight's highlights (Tom, 30 Nov): the game's best moment so far, for the end-of-night recap (js/tv.js countNight),
// and the setup for the Encore. The most votes wins; on a tie, the bigger share of the room.
const topMoment = (s, text, by, n, label, of = 0, prompt = '', pic = null) => { const sh = of ? n / of : 0; if (text && n > 0 && (!s.top || n > s.top.n || (n === s.top.n && sh > (s.top.share || 0)))) s.top = { text: String(text).slice(0, 90), by, n, label, share: sh, prompt, pic }; };
// The final's reveal, lowest first (review 7 Dec): answers with the same number of votes come up together, one beat per
// group, then the funniest answer alone and large (two or more if they tie). No votes at all: no winner.
function finalPlan(s) {
  const c = s.final.count || {};
  const list = Object.entries(s.final.answers).filter(([, t]) => t).map(([pid, text]) => ({ pid, text, votes: c[pid] || 0 }));
  const top = Math.max(0, ...list.map(a => a.votes));
  const wins = top ? list.filter(a => a.votes === top) : [];
  const rest = list.filter(a => !wins.includes(a));
  return { wins, rest, levels: [...new Set(rest.map(a => a.votes))].sort((a, b) => a - b) };
}
const ENCORE_WIN = 100;   // the funniest Encore answer earns this on top of its votes
function finalScore(s, now) {
  const count = {};
  Object.values(s.final.votes).forEach(v => (count[v] = (count[v] || 0) + 1));
  Object.entries(count).forEach(([pid, n]) => (s.scores[pid] += n * PTS));
  s.final.count = count;
  const fp = finalPlan(s);
  for (const a of fp.wins) s.scores[a.pid] += ENCORE_WIN;
  for (const [pid, n] of Object.entries(count)) topMoment(s, s.final.answers[pid], P(s, pid)?.name, n, 'Funniest answer');
  if (fp.wins.length) keep(s, { ask: s.final.encore && encoreLong(s.final.encore.text) ? `${s.final.encore.text} ${finalAsk(s)}` : finalAsk(s), text: fp.wins[0].text, by: [fp.wins[0].pid], got: fans(s.final, fp.wins[0].pid), of: Object.keys(s.final.votes).length, last: true });
  s.phase = 'finalResult';
  // The clock covers every beat of the reveal (0.9 s, then 1.1 s a beat) and a few seconds to read the winner.
  s.deadline = now + Math.max(TIMES.finalResult, 900 + (fp.levels.length + (fp.wins.length ? 3 : 0)) * 1100 + 3500);
}

// The answers a player can still stake this round: their own, written, and not yet up for the vote.
const stakeable = (s, pid) => (!isPairRound(s) && (s.phase === 'write' || s.phase === 'vote' || s.phase === 'result') ? myMatchups(s, pid).filter(m => m.answers[pid] && (s.phase === 'write' || m.i > s.m)) : []);

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a) return s;
  if (a.type === 'twist') {
    if (a.kind !== 'down' || !stakeable(s, pid).some(m => m.i === a.on)) return s;
    twAct(s, pid, a, false);
    return s;
  }
  // A new prompt, once a game each (1 Dec, carried over from Noise Complaint's swap): only while nobody has answered it.
  if (s.phase === 'write' && a.type === 'swap') {
    const m = s.matchups[a.m];
    if (!m || m.pair || !m.w.includes(pid) || Object.keys(m.answers).length || (s.swapped ||= {})[pid]) return s;
    s.swapped[pid] = true;
    const fresh = s.pool.pop() ?? Math.floor(rnd() * PROMPTS.length);
    m.prompt = fresh; s.usedPrompts.push(fresh); m.swappedBy = pid;
    return s;
  }
  if (s.phase === 'write' && a.type === 'answer' && s.matchups[a.m]?.pair) {
    const c = s.matchups[a.m].cards[a.c], j = c ? c.w.indexOf(pid) : -1;
    // A player can hold both halves only at the seam of a tiny table; then the slot says which.
    const slot = c && c.w[a.slot] === pid ? a.slot : j;
    if (!c || slot < 0 || c.fill[slot] !== undefined) return s;
    const r = cleanAnswer(a.text);
    if (!r.ok) return s;
    c.fill[slot] = r.text;
    if (allWritten(s)) startVote(s, now);
  } else if (s.phase === 'write' && a.type === 'answer') {
    const m = s.matchups[a.m];
    if (!m || !m.w.includes(pid)) return s;
    const c = cleanAnswer(a.text);
    if (!c.ok) return s;
    m.answers[pid] = tidyCase(c.text);
    if (allWritten(s)) startVote(s, now);
  } else if (s.phase === 'vote' && a.type === 'vote') {
    const m = s.matchups[s.m];
    if (!voters(s, m).includes(pid) || !choices(s, m, pid).includes(a.pick) || (!m.pair && !m.answers[a.pick])) return s;
    m.votes[pid] = a.pick;
    if (voters(s, m).every(v => m.votes[v])) toResult(s, now);
  } else if (s.phase === 'finalWrite' && a.type === 'answer') {
    const c = cleanAnswer(a.text);
    if (!c.ok) return s;
    s.final.answers[pid] = tidyCase(c.text);
    if (s.players.every(p => s.final.answers[p.pid] !== undefined)) { s.phase = 'finalVote'; s.deadline = now + TIMES.finalVote; }
  } else if (s.phase === 'finalVote' && a.type === 'vote' && a.pick !== pid && s.final.answers[a.pick]) {
    s.final.votes[pid] = a.pick;
    if (s.players.every(p => s.final.votes[p.pid] || Object.keys(s.final.answers).filter(x => x !== p.pid && s.final.answers[x]).length === 0)) finalScore(s, now);
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') startVote(s, now);
  else if (s.phase === 'vote') toResult(s, now);
  else if (s.phase === 'result') nextMatchup(s, now, rnd);
  else if (s.phase === 'finalWrite') { s.phase = 'finalVote'; s.deadline = now + TIMES.finalVote; }
  else if (s.phase === 'finalVote') finalScore(s, now);
  else if (s.phase === 'finalResult') s.phase = 'over';
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

export function narration(s) {
  switch (s.phase) {
    case 'write': return s.round === 0 ? 'Welcome to Fill in the Funny! Check your phone and answer your prompts. Funny beats true!' : isPairRound(s) ? "Pair-up round! You each fill one blank, and you can't see your partner's. Get writing!" : 'Round three. One more go. Get writing!';
    case 'vote': { const m = s.matchups[s.m]; return m.pair ? 'Which sentence is funniest?' : picOf(m.prompt) ? '' : `${PT(s, m.prompt)}.`; }
    // The Encore's setup is a player's answer, so only the fixed part is read out (it never holds a player's words).
    case 'finalWrite': return s.final?.encore ? `Encore! The top answer of the night is back. ${s.final.encore.follow}` : `Final round! Everyone answers the same prompt. ${s.fallback}.`;
    case 'finalVote': return 'Vote for your favorite!';
    // Said as the funniest answer lands (the cue waits for it); both lines have a clip.
    case 'finalResult': { const fp = finalPlan(s); return fp.wins.length > 1 ? "It's a tie!" : fp.wins.length ? 'The room has spoken.' : ''; }
    case 'over': return 'That\'s the game!';
  }
  return '';
}

export function cue(s) {
  switch (s.phase) {
    case 'write': return { sound: 'join', wait: 800, title: s.round === 0 ? 'Fill in the Funny' : isPairRound(s) ? 'Pair-up round' : `Round ${s.round + 1}`, sub: s.round === 0 ? 'Three prompts each' : isPairRound(s) ? "One blank each. Your partner can't see yours" : 'New prompts, new rivals' };
    case 'vote': { const k = s.m % 4; return { sound: ['stamp', 'whoosh', 'pop', 'join'][k], after: ['stamp', 'lockin', 'stamp', 'pop'][k], wait: 750 }; }   // each prompt opens with a different pair of sounds
    // The result builds: names, then the votes, and only then the winner (about 3 s in). The win sound and the crowd
    // land on that last beat, and they change from prompt to prompt.
    case 'result': { const m = s.matchups[s.m], k = s.m % 3, tie = (m.win || []).length > 1; return { sound: 'drumroll', after: tie ? 'stamp' : ['points', 'safe', 'win'][k], wait: 3600, react: tie ? 'gasp' : ['laugh', 'cheer', 'gasp'][k] }; }
    case 'finalWrite': return { sound: 'drumroll', wait: 1800, title: s.final?.encore ? 'Encore' : 'Final Round', sub: s.final?.encore ? "One question about tonight's top answer" : 'Everyone answers one prompt', tone: 'night' };
    case 'finalVote': return { sound: 'vote', wait: 400, waitTurn: true };   // waits for the Encore line when everyone writes fast (19 Dec review)
    // The final's reveal runs in beats (finalPlan): a drumroll under the lower answers, then the win sound, confetti
    // and the host's line as the funniest answer lands.
    case 'finalResult': { const fp = finalPlan(s), at = 900 + fp.levels.length * 1100; return fp.wins.length ? { sound: 'drumroll', after: 'win', wait: at + 500, fx: 'confetti', fxAt: at, react: 'cheer', flash: 'gold', flashAt: at } : { sound: 'safe', wait: 900 }; }
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'Funniest in the room', tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

// The host's word on each result (11 Dec, gap review check 4): said as the funniest answer's spotlight lands, picked by
// what happened on that prompt. None holds a name or an answer, so every one can be recorded; silent until it is.
export const SAY = {
  tie: ['A tie. Nobody wants to pick a favorite.', 'Dead level. Share the glory.', 'Split right down the middle.', 'Tied. That never settles anything.'],
  close: ['By a single vote.', "One vote in it. Somebody's sulking.", 'Close. Very close.', 'That one squeaked through.'],
  clear: ['That one landed.', 'Not even close.', 'The room knew right away.', 'Now that is how you fill a blank.', "Somebody's been saving that one."],
  none: ['Not a single vote. Bold choices all round.', "Nobody voted. I'll pretend that was a protest.", "Silence. That's a review in itself."],
  ddWin: ['Doubled down, and it paid off.', 'That gamble just paid double.', 'Big bet, big laugh, big points.'],
  ddLose: ["Doubled down, and it didn't land.", 'That double down did not go to plan.', 'Brave bet. Wrong prompt.'],
  pair: ['Two writers, one sentence, and it worked.', "They never saw each other's half. Somehow it fits.", 'Teamwork, by accident.', "That's a partnership worth keeping."],
};
export const EXTRA_LINES = Object.values(SAY).flat();
export function cueEvent(s, now = Date.now()) {
  if (s.phase !== 'result' || s.resAt == null) return null;
  const m = s.matchups[s.m]; if (!m?.count) return null;
  const counts = Object.values(m.count), total = counts.reduce((a, b) => a + b, 0), sorted = [...counts].sort((a, b) => b - a);
  const dd = Object.values(m.dd || {});
  const pool = !total ? SAY.none : (m.win || []).length > 1 ? SAY.tie : dd.some(x => x > 0) ? SAY.ddWin : dd.some(x => x < 0) ? SAY.ddLose : m.pair ? SAY.pair : sorted[0] - (sorted[1] || 0) <= 1 ? SAY.close : SAY.clear;
  const t = spotTimes(m), last = t.order[t.order.length - 1];
  return { id: `ff${s.round}.${s.m}`, sound: '', say: nth(pool, s.round * 7 + s.m), delay: Math.max(0, s.resAt + t.at[last] + 1700 - now) };
}
// Music by step (11 Dec, check 2): the theme's tense part while the room votes; the reveal keeps it low (renderTV).
export const tense = s => s.phase === 'vote' || s.phase === 'finalVote';

// Bots draw their lines from a shuffled bag, so two bots don't hand in the same answer to one prompt.
let botBag = [];
const general = rnd => { if (!botBag.length) botBag = [...BOT_LINES].sort(() => rnd() - 0.5); return botBag.pop(); };
// An answer written for this prompt when there is one. `seat` is which side of the trio the bot is on (or its
// place at the table in the final), and `turn` moves the starting point from prompt to prompt, so two bots never
// hand in the same line and a bot asked twice says the same thing.
const lastGeneral = {};
const botLine = (rnd, prompt, seat = 0, turn = 0, me = '') => {
  const fits = BOT_ANSWERS[prompt];
  if (fits && seat < fits.length) return fits[(seat + turn) % fits.length];
  const k = me + '|' + prompt; return (lastGeneral[k] = lastGeneral[k] || general(rnd));
};
export function botAct(v, rnd = Math.random) {
  const any = a => a[Math.floor(rnd() * a.length)];
  if (v.stakes?.length && v.tw && !v.tw.used && v.tw.down > 0 && rnd() < 0.08) return { type: 'twist', kind: 'down', on: any(v.stakes).i };
  if (v.phase === 'write') { const todo = v.mine.find(m => m.answer === null); return todo ? { type: 'answer', m: todo.i, c: todo.c, slot: todo.slot, text: todo.pair ? general(rnd) : botLine(rnd, todo.prompt, todo.side, todo.i, v.me) } : null; }
  if (v.phase === 'vote' && v.canVote && !v.voted) return { type: 'vote', pick: any(v.options.filter(o => !o.house)).pid };
  if (v.phase === 'finalWrite' && v.myFinal === null) return { type: 'answer', text: botLine(rnd, v.encore?.follow || v.prompt, v.seat, 0, v.me) };
  if (v.phase === 'finalVote' && !v.voted && v.options?.length) return { type: 'vote', pick: any(v.options).pid };
  return null;
}

// ---------- views ----------
const board = s => s.players.map(p => ({ name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, round: s.round + 1, rounds: s.rounds || ROUNDS, scores: board(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), eventId: s.eventId };
  if (s.tw && s.phase !== 'over') v.tw = twTv(s, now);
  if (s.phase === 'write') { v.pair = isPairRound(s); v.waiting = s.players.filter(p => (v.pair ? myBlanks(s, p.pid).some(b => s.matchups[b.i].cards[b.c].fill[b.slot] === undefined) : myMatchups(s, p.pid).some(m => m.answers[p.pid] === undefined))).map(p => p.name); v.done = s.players.filter(p => !v.waiting.includes(p.name)).map(p => p.name); v.total = s.players.length; }
  if ((s.phase === 'vote' || s.phase === 'result') && s.matchups[s.m].pair) {
    const m = s.matchups[s.m], res = s.phase === 'result';
    v.pair = true; v.prompt = fillPair(PAIRS[m.sent], null, null); v.n = s.m + 1; v.of = s.matchups.length;
    // The halves stand out in each finished sentence; names stay hidden until the result.
    const st = res ? spotTimes(m) : null;
    v.answers = m.cards.map((c, ci) => ({ beat: res ? st.order.indexOf(ci) + 1 : null, text: c.text, halves: c.fill, house: !cardReal(c), name: res ? c.w.map(pid => nameOf(s, pid)).join(' & ') : null, votes: res ? m.count[ci] : null, gained: res ? c.pts : null, win: res && m.win.includes(ci), crowd: res && m.crowd === ci, dd: null, voters: res ? Object.entries(m.votes).filter(([, x]) => x === String(ci)).map(([p]) => nameOf(s, p)) : [] }));
    v.votesIn = Object.keys(m.votes).length; v.need = voters(s, m).length;
  } else if (s.phase === 'vote' || s.phase === 'result') {
    const m = s.matchups[s.m], res = s.phase === 'result';
    // Answers are shown anonymously until the result.
    v.prompt = PT(s, m.prompt); v.pic = picOf(m.prompt); v.n = s.m + 1; v.of = s.matchups.length;
    const st = res ? spotTimes(m) : null;
    v.answers = m.w.map(pid => ({ beat: res ? st.order.indexOf(pid) + 1 : null, text: shown(m, pid), house: !m.answers[pid], name: res ? nameOf(s, pid) : null, votes: res ? m.count[pid] : null, gained: res ? m.gained[pid] : null, win: res && m.win.includes(pid), crowd: res && m.crowd === pid, dd: res ? m.dd?.[pid] ?? null : null, voters: res ? Object.entries(m.votes).filter(([, x]) => x === pid).map(([p]) => nameOf(s, p)) : [] }));
    v.votesIn = Object.keys(m.votes).length; v.need = voters(s, m).length;
  }
  if (s.phase.startsWith('final')) {
    v.prompt = finalAsk(s); v.encore = s.final.encore;
    v.answersIn = Object.keys(s.final.answers).length; v.total = s.players.length;
    if (s.phase === 'finalWrite') { v.done = s.players.filter(p => s.final.answers[p.pid] !== undefined).map(p => p.name); v.waiting = s.players.filter(p => s.final.answers[p.pid] === undefined).map(p => p.name); }
    if (s.phase === 'finalVote') v.list = Object.entries(s.final.answers).filter(([, t]) => t).map(([, text]) => ({ text }));
    if (s.phase === 'finalResult') {
      const fp = finalPlan(s), card = (a, won) => ({ text: a.text, name: nameOf(s, a.pid), votes: a.votes, pts: a.votes * PTS + (won ? ENCORE_WIN : 0), voters: Object.entries(s.final.votes).filter(([, x]) => x === a.pid).map(([p]) => nameOf(s, p)) });
      v.list = fp.rest.sort((a, b) => a.votes - b.votes).map(a => ({ ...card(a), beat: fp.levels.indexOf(a.votes) + 1 }));
      v.wins = fp.wins.map(a => card(a, true)); v.at = fp.levels.length;
    }
  }
  if (s.phase === 'over') {
    // The answer that won its prompt by the biggest share of votes.
    let best = null;
    for (const m of s.matchups) { const tot = Object.keys(m.votes).length; if (m.pair) { m.cards.forEach((c, ci) => { const n = m.count?.[ci] || 0; if (cardReal(c) && tot && (!best || n / tot > best.share || (n / tot === best.share && n > best.n))) best = { share: n / tot, n, text: c.text, name: c.w.map(pid => nameOf(s, pid)).join(' & '), prompt: 'Pair-up round' }; }); continue; }
      for (const pid of m.w) { const n = m.count?.[pid] || 0; if (m.answers[pid] && tot && (!best || n / tot > best.share || (n / tot === best.share && n > best.n))) best = { share: n / tot, n, text: m.answers[pid], name: nameOf(s, pid), prompt: PT(s, m.prompt) }; } }
    if (best && best.n) v.quip = best;
  }
  return v;
}

// Your own result on your phone (11 Dec, check 6; the phones wait for the TV's last spotlight): who voted for yours and
// what it paid, or whether your pick won. Names only of people in the room; the text is what the TV already showed.
function payFor(s, m, pid) {
  const key = `ff${s.round}.${s.m}`, by = k => Object.entries(m.votes).filter(([, x]) => String(x) === String(k)).map(([p]) => nameOf(s, p));
  const won = k => (m.win || []).some(w => String(w) === String(k)), tie = (m.win || []).length > 1, pts = m.gained?.[pid] || 0;
  const dd = m.dd?.[pid], ddSub = dd > 0 ? `Double down paid +${dd}` : dd < 0 ? `Double down lost ${-dd}` : '';
  const mine = m.pair ? m.cards.map((c, ci) => ({ c, ci })).filter(x => x.c.w.includes(pid)) : m.w.includes(pid) ? [{ ci: pid }] : [];
  if (mine.length) {
    const best = mine.map(x => ({ ...x, v: by(x.ci) })).sort((a, b) => won(b.ci) - won(a.ci) || b.v.length - a.v.length)[0];
    const house = m.pair ? best.c.house?.[best.c.w.indexOf(pid)] : !m.answers[pid];
    if (house) return { key, head: m.pair ? 'Out of time: the house wrote your half.' : 'Out of time: the house wrote yours.', pts: 0 };
    const partner = m.pair ? best.c.w.find(w => w !== pid) : null, with_ = partner ? ` with ${nameOf(s, partner)}` : '';
    const head = won(best.ci) ? (m.pair ? `Your sentence${with_} ${tie ? 'tied for funniest' : 'won'}!` : tie ? 'Yours tied for funniest!' : 'Yours won!') : best.v.length ? `${nameList(best.v)} voted for yours.` : 'No votes for yours this time.';
    const sub = [won(best.ci) && best.v.length ? `Votes from ${nameList(best.v)}` : m.pair && partner && !won(best.ci) ? `Written${with_}` : '', ddSub].filter(Boolean).join(' · ');
    return { key, head, pts, good: pts > 0, sub };
  }
  const pick = m.votes[pid]; if (pick == null) return null;
  if (won(pick)) return { key, head: tie ? 'Your pick tied for funniest!' : 'Your pick won!', good: true, sub: 'Good taste.' };
  const w = (m.win || [])[0], wt = w == null ? '' : m.pair ? m.cards[w]?.text : shown(m, w);
  return { key, head: 'Your pick lost.', sub: wt ? `The room went for “${String(wt).slice(0, 60)}”` : '' };
}
export function phoneView(s, pid, now = Date.now()) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const v = { me: pid, seat: s.players.findIndex(p => p.pid === pid), phase: s.phase, score: s.scores[pid], round: s.round + 1 };
  if (s.tw && ['write', 'vote', 'result'].includes(s.phase)) { v.tw = twPhone(s, pid, now, false); v.stakes = stakeable(s, pid).map(m => ({ i: m.i, text: m.answers[pid], prompt: PT(s, m.prompt) })); const on = v.tw?.used?.on; if (on !== null && on !== undefined) v.staked = { text: s.matchups[on]?.answers[pid] || '', done: v.tw.used.done }; }
  if (s.phase === 'write' && isPairRound(s)) { v.pair = true; v.mine = myBlanks(s, pid).map(b => { const m = s.matchups[b.i], c = m.cards[b.c]; return { i: b.i, c: b.c, slot: b.slot, pair: true, prompt: PAIRS[m.sent], answer: c.fill[b.slot] ?? null, open: false }; }); v.canSwap = false; }
  else if (s.phase === 'write') { v.mine = myMatchups(s, pid).map(m => ({ i: m.i, side: m.w.indexOf(pid), prompt: PT(s, m.prompt), pic: picOf(m.prompt), answer: m.answers[pid] ?? null, open: !Object.keys(m.answers).length })); v.canSwap = !(s.swapped || {})[pid]; }
  if (s.phase === 'vote' || s.phase === 'result') {
    const m = s.matchups[s.m];
    v.prompt = m.pair ? fillPair(PAIRS[m.sent], null, null) : PT(s, m.prompt); v.pic = m.pair ? null : picOf(m.prompt);
    v.mineUp = m.pair ? m.cards.some(c => c.w.includes(pid)) : m.w.includes(pid);
    v.canVote = voters(s, m).includes(pid);
    v.voted = m.votes[pid] || null;
    v.options = m.pair ? choices(s, m, pid).map(ci => ({ pid: ci, text: m.cards[+ci].text })) : choices(s, m, pid).map(p => ({ pid: p, text: shown(m, p), house: !m.answers[p] }));
    if (m.pair) v.pair = true;
    if (s.phase === 'result') v.pay = payFor(s, m, pid);
    if (s.phase === 'result' && v.mineUp) { v.gained = m.gained[pid] || 0; v.won = m.pair ? m.cards.some((c, ci) => c.w.includes(pid) && m.win.includes(ci)) : m.win.includes(pid); v.dd = m.dd?.[pid] ?? null; }
  }
  if (s.phase.startsWith('final')) {
    v.prompt = finalAsk(s); v.encore = s.final.encore; v.myFinal = s.final.answers[pid] ?? null; v.voted = s.final.votes[pid] || null;
    if (s.phase === 'finalVote') v.options = Object.entries(s.final.answers).filter(([p, t]) => p !== pid && t).map(([p, text]) => ({ pid: p, text }));
  }
  // Rank by score: equal scores share the place, so everyone tied for the top is "the funniest" (review 7 Dec).
  if (s.phase === 'over' || s.phase === 'finalResult') { const r = board(s); v.rank = r.filter(x => x.score > s.scores[pid]).length + 1; v.of = r.length; v.tied = r.filter(x => x.score === s.scores[pid]).length > 1; }
  return v;
}

// ---------- renderers ----------
// Who has written and who hasn't (DESIGN rule 5): a roster that js/tv.js decorate turns into ticks on the score chips.
const roster = v => (v.done?.length || v.waiting?.length ? `<div class="roster">${[...v.done.map(n => `<span class="chip">✓ ${esc(n)}</span>`), ...v.waiting.map(n => `<span class="chip waiting">✏️ ${esc(n)}</span>`)].join('')}</div>` : '');
// Votes as ink dots with the voters' names written under them (8 Dec, C007: our own vote screen, no faces piling on).
const tally = names => (names.length ? `<span class="tpips">${names.map((_, j) => `<i style="--j:${j}"></i>`).join('')}</span><b>${names.length} vote${names.length === 1 ? '' : 's'}</b><small>${names.map(esc).join(' · ')}</small>` : '<b class="none">no votes</b>');
// A pair-up sentence stands alone; "Pair-up round:" in front of it says nothing.
const encoreLead = e => e.prompt && e.prompt !== 'Pair-up round';
// The Encore's setup: the night's top answer, who wrote it and the prompt it answered.
const encoreBox = e => (e ? `<div class="encore ${e.pic ? 'pic' : ''}">${picImg(e.pic)}<div><small>Tonight's top answer${e.by ? ` · by ${esc(e.by)}` : ''}</small>${encoreLead(e) ? `<span>${esc(e.prompt)}:</span>` : ''}<b>“${esc(e.text)}”</b></div></div>` : '');
const TAGS = ['A', 'B', 'C'];
// A trio prompt is shown with its blank to fill (11 Dec); a pair-up sentence shows its two halves in bold.
// The pair-up sentence on a writer's phone: their blank marked, the partner's hidden.
const mySlot = (t, slot) => { let k = 0; return esc(t).replace(/___/g, () => (k++ === slot ? '<span class="fblank mine"></span>' : '<span class="fother">(partner)</span>')); };
const blankQ = q => `${esc(q)}: <span class="fblank"></span>`;
const picImg = pic => (pic ? `<div class="ffpic"><img src="art/${esc(pic)}.jpg" alt=""></div>` : '');
const halvesHtml = (t, h) => { let k = 0; return esc(t).replace(/___/g, () => `<b class="fhalf">${esc(halfCase(h[k++]))}</b>`); };
let drawnVote = '';
// The stage hook (22 Dec, Tom, after Bracket Battle's glove: "are there opportunities to have any other animations like
// that"). Once the funniest answer has been stamped, a hook reaches in from the wings, catches the losing cards and yanks
// them off, like a bad act at a talent show. Losers between two tied winners go up instead. An empty place with the
// answer, its writer and its points stays, so a late look still tells who wrote what. Styles: css/knock.css.
const hookSide = (list, i) => { const w = list.map((a, k) => (a.win ? k : -1)).filter(k => k >= 0); return !w.length || list[i].win ? '' : i < w[0] ? 'offl' : i > w[w.length - 1] ? 'offr' : 'offt'; };
function hookWrap(list, res, trio) {
  const side = list.map((_, i) => (res ? hookSide(list, i) : '')); if (!side.some(Boolean)) return trio;
  const beat = Math.max(...list.map(a => a.beat)) + 1, n = list.length, one = (s, i) => (i < 0 ? '' : `<i class="fhook ${s}" style="--i:${i}"></i>`);
  const hooks = one('offl', side.lastIndexOf('offl')) + one('offr', side.indexOf('offr')) + side.map((s, i) => (s === 'offt' ? one(s, i) : '')).join('');
  const ghost = (a, i) => `<div>${side[i] ? `<b>${esc(a.text)}</b><span>${esc(a.name || '')} · ${a.votes} vote${a.votes === 1 ? '' : 's'}${a.gained ? ` · ${a.gained > 0 ? '+' : '−'}${Math.abs(a.gained).toLocaleString()}` : ''}</span>` : ''}</div>`;
  return `<div class="fwrap" style="--n:${n}" data-scorewait="${SPOT_FIRST + list.reduce((t, a) => t + (a.win ? SPOT_WIN : SPOT_CARD), 0) + 1200}"><div class="fhooks" data-beat="${beat}" data-beat-class="go" data-beat-snd="swoosh-steal@620">${hooks}<div class="trio fghosts">${list.map(ghost).join('')}</div></div>${trio}</div>`;
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', ['result', 'finalResult', 'over'].includes(v.phase));
  // The reveal keeps the music low so the stamps and the host carry it (11 Dec, check 2); js/tv.js brings it back up on
  // the next screen.
  if (v.phase === 'result' || v.phase === 'finalResult') import('../sfx.js').then(m => m.holdMusic(0.45, 0.6)).catch(() => {});
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  if (v.phase === 'write' || v.phase === 'vote') knock('hook');
  let h = '';
  if (v.phase === 'write') h = `<p class="cat">Round ${v.round} of ${v.rounds}</p><h2>${v.pair ? 'Pair-up round' : 'Fill in your blanks'}</h2><p class="say">${v.pair ? "Check your phone. Each sentence has two blanks and two writers, and you can't see your partner's half." : 'Check your phone. Each prompt goes to three of you, and the room picks the funniest.'}</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p>${roster(v)}${twTvHtml(v.tw, false)}<button class="btn ghost" data-host="next">Stop writing</button>`;
  if (v.phase === 'vote' || v.phase === 'result') {
    // While votes come in, only the progress bar changes: rebuilding the cards made them jump every time someone voted.
    const vkey = `${v.round}.${v.n}`, bar = el.querySelector('.trio.vote ~ .meter span');
    if (v.phase === 'vote' && bar && drawnVote === vkey) { bar.style.width = `${v.need ? (100 * v.votesIn) / v.need : 0}%`; return; }
    drawnVote = v.phase === 'vote' ? vkey : '';
    const res = v.phase === 'result', tie = res && v.answers.filter(a => a.win).length > 1;
    // Three answer cards side by side, lettered. The result in three beats: who wrote each, the votes, then the winner
    // stamped and the points (a staked answer shows its double down on that beat too).
    // In the result each card has its own beat (fewest votes first, the funniest last): it takes the middle of the screen
    // with its writer, its ink dots and, for the winner, the stamp (js/tv.js spotRow), then settles back into its place.
    const spot = a => `data-beat="${a.beat}" data-beat-class="${a.win ? (tie ? 'won tie' : 'won') : 'lost'}" data-spot="${esc(a.text)}" data-spot-ink data-spot-game="funny" data-spot-sub="${esc(a.name || '')}" data-spot-hold="${a.win ? SPOT_WIN : SPOT_CARD}"${a.win ? ` data-spot-stamp="${tie ? 'TIED' : 'FUNNIEST'}" data-spot-tone="good"` : ''}`;
    const card = (a, i) => `<div class="tcard3 ${hookSide(v.answers, i)}" style="--k:${i}" ${res ? spot(a) : ''}>${res ? a.voters.map(n => `<i hidden data-spot-voter="${esc(n)}"></i>`).join('') : ''}<em class="ttag">${TAGS[i]}</em><div class="tt">${a.halves ? halvesHtml(v.prompt, a.halves) : esc(a.text)}</div>${a.house ? '<div class="thouse">Out of time: the house wrote this one</div>' : ''}${res ? `<div class="tby" data-beat="${a.beat}">${esc(a.name)}</div><div class="ttally" data-beat="${a.beat}">${tally(a.voters)}</div><div class="tpts" data-beat="${a.beat}">${a.gained ? `<b>${a.gained > 0 ? '+' : '−'}${Math.abs(a.gained).toLocaleString()}</b>` : ''}${a.crowd ? '<span>👏 Crowd favorite</span>' : ''}${a.dd !== null ? `<span class="tdd ${a.dd > 0 ? 'ok' : 'no'}">⚡ ${a.dd > 0 ? `Doubled: +${a.dd}` : a.dd < 0 ? `Double down lost ${-a.dd}` : 'Doubled down'}</span>` : ''}</div>${a.win ? `<i class="tstamp">${tie ? 'TIED' : 'FUNNIEST'}</i>` : ''}` : ''}</div>`;
    h = `<p class="cat">${v.pair ? 'Pair-up' : 'Prompt'} ${v.n} of ${v.of} · Round ${v.round}</p>${v.pic ? `<div class="ffpicrow">${picImg(v.pic)}<div class="cq">${esc(v.prompt)}</div></div>` : `<div class="cq">${v.pair ? esc(v.prompt) : blankQ(v.prompt)}</div>`}${hookWrap(v.answers, res, `<div class="trio ${v.phase} ${tie ? 'tied' : ''}">${v.answers.map((a, i) => card(a, i)).join('')}</div>`)}`;
    h += v.phase === 'vote' ? `<div class="meter"><span style="width:${v.need ? (100 * v.votesIn) / v.need : 0}%"></span></div><p class="say center">Everyone votes on their phone · not for your own</p><button class="btn ghost" data-host="next">Close voting</button>` : '<button class="btn" data-host="next">Next</button>';
  }
  if (v.phase === 'finalWrite') h = `<p class="cat">${v.encore ? 'Encore' : 'Final round'}</p>${encoreBox(v.encore)}<div class="cq">${esc(v.prompt)}</div><p class="say">${v.encore ? 'Now everyone answers this about it. The funniest wins.' : 'Everyone answers on their phone.'}</p>${roster(v)}<button class="btn ghost" data-host="next">Stop writing</button>`;
  if (v.phase === 'finalVote') h = `<p class="cat">${v.encore ? 'Encore' : 'Final round'}</p>${encoreBox(v.encore)}<div class="cq">${esc(v.prompt)}</div><div class="answers">${v.list.map((a, i) => `<div class="ans" style="animation-delay:${i * 0.08}s">${esc(a.text)}</div>`).join('')}</div><p class="say">Vote for your favorite (not your own!)</p><button class="btn ghost" data-host="next">Close voting</button>`;
  // The final in beats (review 7 Dec): the answers lowest first with who wrote them, who voted for them and their points,
  // then they clear and the funniest answer (or a tie) fills the screen with its writer's character and a big "+N".
  if (v.phase === 'finalResult') {
    const cards = v.list.map(a => `<div class="ffa" data-beat="${a.beat}"><div class="ffa-t">${esc(a.text)}</div><div class="ffa-by">${esc(a.name)}</div><div class="ttally">${tally(a.voters)}</div>${a.pts ? `<b class="ffa-pts">+${a.pts.toLocaleString()}</b>` : ''}</div>`).join('');
    const w = v.wins, one = w.length === 1;
    const sub = one ? `<div class="ttally ffwho">${tally(w[0].voters)}</div>` : `<div class="fftied">${w.map(a => `<span>“${esc(a.text)}” <small>${esc(a.name)}</small></span>`).join('')}</div>`;
    const top = w.length ? resultBeat({ at: v.at, kick: v.encore ? 'Best encore' : 'Funniest answer', who: w.map(a => a.name), line: one ? `“${w[0].text}”` : 'Tied for funniest!', sub, pts: w[0].pts }) : '';
    // The lower answers and the winner share one spot: the cards clear (fold) as the winner comes up in their place.
    h = `<p class="cat">${v.encore ? 'Encore' : 'Final round'}</p><div class="cq ffq">${v.encore && encoreLong(v.encore.text) ? `<small class="ffenc">“${esc(v.encore.text)}”</small>` : ''}${esc(v.prompt)}</div><div class="ffstage">${cards ? `<div class="ffgrid n${Math.min(v.list.length, 9)}" ${w.length ? `data-beat="${v.at + 1}" data-beat-class="fold"` : ''}>${cards}</div>` : ''}${top}</div><button class="btn" data-host="next">See the winner</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} is the funniest!`))}</h2>${v.quip ? `<div class="quip"><small>Line of the night · ${esc(v.quip.prompt)}</small><b>“${esc(v.quip.text)}”</b><span>${esc(v.quip.name)}</span></div>` : ''}<div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score.toLocaleString()}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ${['vote', 'result'].includes(v.phase) ? 'bare' : ''}">${h}</div>${scores}</div>`;
}

// "Stuck? Give me one" (DESIGN rule 10): an answer written for this prompt when there is one, a different one each tap.
let stuckAt = 0, ddOpen = false;
const stuck = prompt => { const fits = BOT_ANSWERS[prompt]; if (fits?.length) return fits[(stuckAt++ + Math.floor(Math.random() * fits.length)) % fits.length]; return BOT_LINES[Math.floor(Math.random() * BOT_LINES.length)]; };
// The double down, on the phone: once your answers are in (and after you vote), stake one still to come.
function stakeHtml(v) {
  const t = v.tw; if (!t) return '';
  if (v.staked) return `<p class="twused">You doubled down on “${esc(v.staked.text)}”.<small>${v.staked.done ? esc((t.mine[0] || '').replace('⚡ ', '')) : 'If it wins its vote, its points double. If not, you lose 100.'} ${twLeftLine('down', t.down)}</small></p>`;
  if (t.used || !v.stakes?.length) return '';
  if (!t.down) return `<div class="twbar slim">${twBtn('⚡', 'Double down', 0)}</div>`;
  if (!ddOpen) return `<div class="twbar slim">${twBtn('⚡', 'Double down', t.down, 'data-ddopen')}</div>`;
  return `<div class="twlist"><small>Pick one of your answers. If it wins its vote, its points double. If not, you lose 100. No taking it back.</small>${v.stakes.map(m => `<button data-opt class="twt go" data-dd="${m.i}">⚡ “${esc(m.text)}”</button>`).join('')}<button data-opt class="twt" data-ddopen>Not now</button></div>`;
}
export function renderPhone(v, el, send) {
  let h = '';
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2>';
  else if (v.phase === 'write') {
    const todo = v.mine.find(m => m.answer === null);
    h = todo ? `<p class="muted">${todo.pair ? 'Blank' : 'Prompt'} ${v.mine.indexOf(todo) + 1} of ${v.mine.length}</p>${picImg(todo.pic)}<p class="tq small">${todo.pair ? mySlot(todo.prompt, todo.slot) : blankQ(todo.prompt)}</p>${todo.pair ? '<p class="muted small">Fill the marked blank. A partner fills the other one.</p>' : ''}<form id="ff"><input id="fa" maxlength="45" autocomplete="off" ${todo.pair && !(todo.slot === 0 && /^\W*___/.test(todo.prompt)) ? 'autocapitalize="off" ' : ''}required placeholder="Make it funny…"><p class="lose" id="err"></p><button class="btn" type="submit">Send</button></form><button class="btn ghost" id="safety" type="button">💡 Stuck? Give me one</button>${v.canSwap && todo.open ? `<button class="btn ghost" id="swapp" type="button">🔄 New prompt (once a game)</button>` : ''}` : `<h2>All done!</h2><p class="say">Waiting for everyone else…</p>${stakeHtml(v)}`;
    if (todo) { el.innerHTML = h; const f = el.querySelector('#ff'); f.querySelector('input').focus(); el.querySelector('#swapp')?.addEventListener('click', e => { e.currentTarget.disabled = true; send({ type: 'swap', m: todo.i }); }); el.querySelector('#safety').onclick = () => { f.querySelector('input').value = stuck(todo.prompt); }; f.onsubmit = e => { e.preventDefault(); const r = cleanAnswer(f.querySelector('input').value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { f.querySelector('button').disabled = true; send({ type: 'answer', m: todo.i, c: todo.c, slot: todo.slot, text: t }); }); }; return; }
  } else if (v.phase === 'vote') {
    const opts = `<div class="opts">${v.options.map(o => `<button class="opt ${v.voted === o.pid ? 'on' : ''}" data-pick="${esc(o.pid)}" ${o.house ? 'disabled' : ''}>${esc(o.text)}${o.house ? '<small class="ohouse">written by the house: no votes</small>' : ''}</button>`).join('')}</div>`;
    h = `${picImg(v.pic)}<p class="tq small">${v.pair ? esc(v.prompt) : blankQ(v.prompt)}</p>${!v.canVote ? '<p class="say">Watch the TV!</p>' : v.voted ? `<h2>Vote in!</h2><p class="say">Now watch the TV for the winner.</p>${stakeHtml(v)}` : v.mineUp ? `<h2>${v.pair ? 'You wrote half of one' : 'One of these is yours'}</h2><p class="say">${v.pair ? 'Vote for the funniest of the others.' : 'Vote for the funnier of the other two.'}</p>${opts}` : `<h2>Which is funniest?</h2>${opts}`}`;
  } else if (v.phase === 'result') h = `${picImg(v.pic)}<p class="tq small">${v.pair ? esc(v.prompt) : blankQ(v.prompt)}</p>${v.pay ? payCard(v.pay.key, v.pay.head, v.pay.pts, v.pay.good, v.pay.sub) : ''}<p class="muted">${v.score.toLocaleString()} points</p>${stakeHtml(v)}`;
  else if (v.phase === 'finalWrite') {
    const setup = v.encore ? `<p class="muted">Encore! This was tonight's top answer:</p>${picImg(v.encore.pic)}<p class="say">${encoreLead(v.encore) ? `${esc(v.encore.prompt)}: ` : ''}<b>“${esc(v.encore.text)}”</b></p><p class="muted">Now answer this about it:</p>` : '<p class="muted">Final round</p>';
    if (v.myFinal === null) { el.innerHTML = `${setup}<p class="tq small">${esc(v.prompt)}</p><form id="ff"><input id="fa" maxlength="45" autocomplete="off" required placeholder="Make it funny…"><p class="lose" id="err"></p><button class="btn" type="submit">Send</button></form><button class="btn ghost" id="safety" type="button">💡 Stuck? Give me one</button>`; const f = el.querySelector('#ff'); f.querySelector('input').focus(); el.querySelector('#safety').onclick = () => { f.querySelector('input').value = stuck(v.encore?.follow || v.prompt); }; f.onsubmit = e => { e.preventDefault(); const r = cleanAnswer(f.querySelector('input').value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { f.querySelector('button').disabled = true; send({ type: 'answer', text: t }); }); }; return; }
    h = '<h2>Answer in!</h2><p class="say">Waiting for everyone…</p>';
  } else if (v.phase === 'finalVote') h = `${v.encore && encoreLong(v.encore.text) ? `<p class="say">“${esc(v.encore.text)}”</p>` : ''}<p class="tq small">${esc(v.prompt)}</p><h2>Vote for your favorite</h2><div class="opts">${v.options.map(o => `<button class="opt ${v.voted === o.pid ? 'on' : ''}" data-pick="${esc(o.pid)}">${esc(o.text)}</button>`).join('')}</div>`;
  else if (v.phase === 'finalResult' || v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? (v.tied ? 'Tied for funniest!' : 'You\'re the funniest!') : `You came ${v.rank}${v.tied ? ' (tied)' : ''} of ${v.of}`}</h2><p class="say">${v.score.toLocaleString()} points</p>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => send({ type: 'vote', pick: b.dataset.pick })));
  el.querySelectorAll('[data-ddopen]').forEach(b => (b.onclick = () => { ddOpen = !ddOpen; renderPhone(v, el, send); }));
  el.querySelectorAll('[data-dd]').forEach(b => (b.onclick = () => { ddOpen = false; b.disabled = true; send({ type: 'twist', kind: 'down', on: +b.dataset.dd }); }));
}

// The audience votes on each prompt too; their favorite gets a small bonus.
export function audienceView(s, pid) {   // a two-blank sentence is the question: its options are only the two halves, or three of them run off a phone
  if (s.phase !== 'vote') return null;
  const m = s.matchups[s.m];
  if (m.pair) { const ok = m.cards.map((c, ci) => (cardReal(c) ? ci : -1)).filter(ci => ci >= 0); return ok.length < 2 ? null : { q: fillPair(PAIRS[m.sent], null, null), options: ok.map(ci => ({ v: String(ci), label: m.cards[ci].fill.map(halfCase).join(' + ') })), picked: m.aud?.[pid] || null }; }
  const ok = m.w.filter(p => m.answers[p]);
  if (ok.length < 2) return null;
  return { q: PT(s, m.prompt), options: ok.map(p => ({ v: p, label: shown(m, p) })), picked: m.aud?.[pid] || null };
}
export function audienceAct(s, pid, a) {
  if (s.phase !== 'vote' || a?.type !== 'aud') return;
  const m = s.matchups[s.m];
  if (m.pair ? cardReal(m.cards[+a.pick] || { fill: [] }) : m.w.includes(a.pick) && m.answers[a.pick]) (m.aud = m.aud || {})[pid] = a.pick;
}
PROMPTS.push(...[...MORE_PROMPTS, ...(SLANG ? SLANG_PROMPTS : [])].filter((p, i, a) => !PROMPTS.includes(p) && a.indexOf(p) === i));   // no repeats
const WINTER_AT = PROMPTS.length; PROMPTS.push(...WINTER_PROMPTS);   // in December, a couple per game come first (js/season.js)

// The highlight reel (js/reel.js): the three jokes that got the biggest share of the room, best last. One per writer while there is a choice.
export function reelPicks(s) {
  const all = [...(s.reel || [])].filter(x => x.got.length >= Math.min(2, s.players.length - 1)).sort((a, b) => b.got.length / b.of - a.got.length / a.of || b.got.length - a.got.length), out = [], seen = new Set();
  for (const x of all) if (out.length < 3 && !x.by.some(p => seen.has(p))) { out.push(x); x.by.forEach(p => seen.add(p)); }
  for (const x of all) if (out.length < 2 && !out.includes(x)) out.push(x);
  return out.reverse();
}
export function reel(s) {
  const picks = reelPicks(s), n = picks.length;
  return picks.map((x, i) => quote({ kick: i === n - 1 ? 'The biggest laugh of the game' : x.got.length === x.of && x.of > 2 ? 'Everybody voted for this one' : 'The room loved this one',
    ask: x.pair ? '' : x.ask || (picOf(x.q) ? '' : PT(s, x.q)), pic: !x.pair && !x.ask && picOf(x.q) ? `art/${picOf(x.q)}.jpg` : '', text: x.text, by: x.by.map(p => nameOf(s, p)), crowd: x.got.map(p => nameOf(s, p)), foot: `${x.got.length} of ${x.of} votes`, end: i === n - 1 ? 'laugh' : 'cheer' }));
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'vote';
export function addPlayer(s, p) { seat(s, p); }
