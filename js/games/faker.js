// Odd Hand Out: every phone shows the same instruction except one, which gets a close twin of it, and nobody knows
// whose (Tom, 11 Dec). On "GO!" everyone does theirs at once, for real, in the room: stand up or stay seated, look at
// someone, thumb up, sideways or down. Then the TV shows the room's instruction, phones say privately whether yours
// matched, and the odd one tries to blend in while everyone talks and votes. One instruction per round.
import { acted, away, awayRound } from './away.js';
import { esc, resultBeat, peekChip, payCard, nameList } from '../ui.js';
import { voterFaces, spotRowAttrs, SPOT_GAP } from '../reveal.js';
import { line, winnerLine, winnerSay, nth } from './say.js';
import { quote } from '../reel.js';
import { freshFirst, remember } from './cards.js';
import { knock } from '../knock.js';

export const meta = {
  noBots: true,   // this game is about moving, miming or talking aloud, which a bot can't do (Tom, 22 Dec)
  id: 'faker', name: 'Odd Hand Out', min: 4, max: 12, readyPhases: ['talk'], room: true, blurb: 'One phone gets a different instruction, and nobody knows whose. Stand or sit, look, thumbs. Spot the odd one!' };

// kind, what the TV calls it, and twin instructions (Tom, 11 Dec: "nobody knows" rebuild). Each pair is two close
// instructions of one kind; a round deals one side to every phone but one, and the other side to that one phone.
// Our own three kinds (Tom, 8 Dec, C010): Thumbs, Stand or Sit and Look At.
export const TASKS = {
  sit: { name: 'Stand or Sit', icon: '🧍', list: [["Stand up if you have ever fallen asleep in a movie theater","Stand up if you have fallen asleep on a plane"],
    ["Stand up if you have eaten dessert before dinner this week","Stand up if you have skipped breakfast this week"],
    ["Stand up if you can whistle","Stand up if you can do a cartwheel"],
    ["Stand up if you have ever broken a bone","Stand up if you have ever had stitches"],
    ["Stand up if you sing in the shower","Stand up if you sing in the car"],
    ["Stand up if you have been on TV","Stand up if you have been on the radio"],
    ["Stand up if you are a morning person","Stand up if you are a night owl"],
    ["Stand up if you have ever locked yourself out","Stand up if you have ever lost your keys for a whole day"],
    ["Stand up if you can touch your toes","Stand up if you can do a push-up"],
    ["Stand up if you have re-gifted a present","Stand up if you have ever forgotten a friend's birthday"],
    ["Stand up if you talk to your pets","Stand up if you talk to your plants"],
    ["Stand up if you have cried at a cartoon","Stand up if you have cried at a commercial"],
    ["Stand up if you like pineapple on pizza","Stand up if you like olives on pizza"],
    ["Stand up if you have ever forgotten your own phone number","Stand up if you have ever forgotten where you parked"],
    ["Stand up if you have ever sent a text to the wrong person","Stand up if you have ever replied to everyone by mistake"],
    ["Stand up if you have ever eaten a whole pizza alone","Stand up if you have ever eaten a whole tub of ice cream alone"],
    ["Stand up if you can roll your tongue","Stand up if you can wiggle your ears"],
    ["Stand up if you have ever been on a roller coaster","Stand up if you have ever been on a zip line"],
    ["Stand up if you have ever won a trophy","Stand up if you have ever won a raffle"],
    ["Stand up if you drink coffee every day","Stand up if you drink tea every day"],
    ["Stand up if you have ever walked into a glass door","Stand up if you have ever tripped going up the stairs"],
    ["Stand up if you know all the words to at least one song","Stand up if you know all the words to a whole movie"],
    ["Stand up if you have ever fallen asleep in class or a meeting","Stand up if you have ever fallen asleep on the couch with guests over"],
    ["Stand up if you have ever been camping","Stand up if you have ever slept in a car"],
    ["Stand up if you can ride a bike with no hands","Stand up if you can juggle"],
    ["Stand up if you have ever cooked a meal that went badly wrong","Stand up if you have ever set off the smoke alarm cooking"],
    ["Stand up if you have ever met someone famous","Stand up if you have ever had your photo in a newspaper"],
    ["Stand up if you still sleep with a nightlight or the TV on","Stand up if you sleep with socks on"],
    ["Stand up if you have ever lost a phone","Stand up if you have ever cracked a phone screen"],
    ["Stand up if you can say hello in three languages","Stand up if you can count to ten in another language"],
    ["Stand up if you have ever had a pet fish","Stand up if you have ever had a pet hamster"],
    ["Stand up if you have ever cried laughing","Stand up if you have ever snorted while laughing"],
    ["Stand up if you have ever been stung by a bee","Stand up if you have ever been chased by a goose"],
    ["Stand up if you would eat a bug for a hundred dollars","Stand up if you would shave your head for a thousand dollars"],
    ["Stand up if you have ever built a snowman","Stand up if you have ever had a snowball fight"],
    ["Stand up if you have ever forgotten someone's name right after hearing it","Stand up if you have ever called a teacher Mom or Dad"],
    ["Stand up if you have ever stayed up all night","Stand up if you have ever slept past noon"],
    ["Stand up if you like the crust more than the pizza","Stand up if you eat the crust first"],
    ["Stand up if you have ever worn two different socks by mistake","Stand up if you have ever worn a shirt inside out by mistake"],
    ["Stand up if you have ever been lost in a store as a kid","Stand up if you have ever been lost at an airport"],
    // 24 Dec
    ["Stand up if you have ever had a bug fly into your mouth","Stand up if you have ever had a bird land on you"],
    ["Stand up if you have ever built a fort out of blankets","Stand up if you have ever built a treehouse"],
    ["Stand up if you have ever eaten snow","Stand up if you have ever eaten sand by accident"],
    ["Stand up if you have ever worn two different socks all day","Stand up if you have ever put your shirt on backwards and not noticed"],
    ["Stand up if you have ever caught a fish","Stand up if you have ever caught a frog"],
    ["Stand up if you have ever seen a shooting star","Stand up if you have ever seen a rainbow with two arches"],
    ["Stand up if you can touch your nose with your tongue","Stand up if you can snap with both hands"],
    ["Stand up if you have ever fallen out of bed","Stand up if you have ever woken up facing the wrong end of the bed"],
    ["Stand up if you have ever broken something and not told anyone","Stand up if you have ever blamed someone else for a mess"],
    ["Stand up if you have ever ridden a horse","Stand up if you have ever ridden a camel or an elephant"],
    ["Stand up if you have ever been in a school play","Stand up if you have ever sung in a choir"],
    ["Stand up if you like the crust on your bread","Stand up if you like the corner piece of the brownies"],
    ["Stand up if you have ever grown a vegetable","Stand up if you have ever killed a houseplant"],
    ["Stand up if you have ever lost a tooth in food","Stand up if you have ever lost a tooth in a funny place"],
    ["Stand up if you have ever hidden food so nobody else would eat it","Stand up if you have ever eaten food that belonged to someone else"],
    ["Stand up if you have ever waved at someone who was not waving at you","Stand up if you have ever walked right past a friend without noticing"],
    ["Stand up if you have ever fallen off a bike","Stand up if you have ever fallen off a chair"],
    ["Stand up if you have ever chased a pet around the house","Stand up if you have ever been licked by a cow"],
    ["Stand up if you have ever made a snow angel","Stand up if you have ever made a sand angel"],
    ["Stand up if you have ever cooked dinner for the whole family","Stand up if you have ever set off a smoke alarm"],
    ["Stand up if you have a hidden talent","Stand up if you have a collection of something"],
    ["Stand up if you have ever dyed your hair a bright color","Stand up if you have ever cut your own hair"],
    ["Stand up if you have ever laughed so hard that you cried","Stand up if you have ever laughed at the worst possible moment"],
    ["Stand up if you have ever been scared by your own shadow","Stand up if you have ever been scared by your own reflection"],
    ["Stand up if you have ever won a contest","Stand up if you have ever entered a contest and forgotten about it"],
    ["Stand up if you have ever danced in the rain","Stand up if you have ever danced in a store"],
    ["Stand up if you like the window seat","Stand up if you like the aisle seat"],
    ["Stand up if you have ever jumped into a pool with your clothes on","Stand up if you have ever jumped into a very cold lake"],
    ["Stand up if you have ever been on a boat this year","Stand up if you have ever been on a train this year"],
    ["Stand up if you have ever talked in your sleep","Stand up if you have ever walked in your sleep"],
    ["Stand up if you have ever seen the sun come up on purpose","Stand up if you have ever watched the sun set over water"],
    ["Stand up if you have ever read a book in one day","Stand up if you have ever watched a whole series in one weekend"],
    ["Stand up if you can say a tongue twister without a mistake","Stand up if you can spell your full name backwards"],
    ["Stand up if you have a favorite mug or cup","Stand up if you have a favorite spoon"],
    ["Stand up if you have ever dropped a phone in water","Stand up if you have ever dropped food on your phone"],
    ["Stand up if you have ever pretended to be asleep","Stand up if you have ever pretended to like a present"],
    ["Stand up if you have ever been to another country","Stand up if you have ever been to a desert"],
    ["Stand up if you like peanut butter from the spoon","Stand up if you like whipped cream straight from the can"],
    ["Stand up if you have ever had a nickname you liked","Stand up if you have ever had a nickname you did not like"],
    ["Stand up if you have ever spilled a drink on someone else","Stand up if you have ever spilled a drink on a computer"],
    ["Stand up if you have ever found money on the ground","Stand up if you have ever found money in an old pocket"],
    ["Stand up if you have ever worn a costume when it was not Halloween","Stand up if you have ever worn pajamas to a store"],
    ["Stand up if you have ever been up in a hot air balloon or a helicopter","Stand up if you have ever been to the top of a skyscraper"],
    ["Stand up if you have a sibling","Stand up if you have more than five cousins"],
    ["Stand up if you have ever eaten a bug by accident","Stand up if you have ever eaten something you dropped on the floor"],
    ["Stand up if you have ever screamed on a ride","Stand up if you have ever screamed at a movie"],
    ["Stand up if you have ever learned a magic trick","Stand up if you have ever learned to juggle, even badly"],
    ["Stand up if you have ever written a letter by hand this year","Stand up if you have ever sent a postcard"],
    ["Stand up if you like the smell of rain","Stand up if you like the smell of a new book"],
    ["Stand up if you have ever run a race","Stand up if you have ever finished last in a race"],
    ["Stand up if you have a song stuck in your head right now","Stand up if you have hummed a song today"],
    ["Stand up if you have ever made a stranger laugh","Stand up if you have ever high-fived a stranger"],
    ["Stand up if you have ever been the tallest person in the room","Stand up if you have ever been the youngest person in the room"],
    ["Stand up if you have ever put salt in something instead of sugar","Stand up if you have ever put something strange in the fridge"],
    ["Stand up if you have ever jumped off a swing","Stand up if you have ever jumped off a diving board"],
    ["Stand up if you have ever milked a cow","Stand up if you have ever fed a goat"],
    ["Stand up if you drink milk straight from the carton","Stand up if you eat cereal without milk"],
    ["Stand up if you have ever missed a bus","Stand up if you have ever gotten on the wrong bus"],
    ["Stand up if you have ever named a car","Stand up if you have ever named a houseplant"],
    ["Stand up if you have ever stayed in the bath until it went cold","Stand up if you have ever sung a whole song in the bath"]] },
  look: { name: 'Look At', icon: '👀', list: [["Look at the person most likely to survive in the wild","Look at the first person who would go home from a camping trip"],
    ["Look at the person who would be the worst spy","Look at the person best at keeping a secret"],
    ["Look at the person with the best laugh","Look at the person with the loudest sneeze"],
    ["Look at the person most likely to talk their way out of a ticket","Look at the person most likely to get a parking ticket"],
    ["Look at the person who takes the longest to get ready","Look at the person who gets ready the fastest"],
    ["Look at the person most likely to win a game show","Look at the person most likely to freeze on a game show"],
    ["Look at the person who would last longest without their phone","Look at the person who checks their phone the most"],
    ["Look at the best cook in the room","Look at the person most likely to burn toast"],
    ["Look at the person most likely to get lost","Look at the person with the best sense of direction"],
    ["Look at the person who gives the best advice","Look at the person who asks for the most advice"],
    ["Look at the person most likely to adopt ten cats","Look at the person most likely to adopt a pet snake"],
    ["Look at the loudest person in the room","Look at the quietest person in the room"],
    ["Look at the person most likely to become famous","Look at the person most likely to write a famous book"],
    ["Look at the best dancer in the room","Look at the person most likely to dance when nobody asked"],
    ["Look at the person who would win a staring contest","Look at the person who would blink first"],
    ["Look at the person most likely to laugh first","Look at the person who would keep a straight face the longest"],
    ["Look at the person who tells the longest stories","Look at the person who sends the shortest texts"],
    ["Look at the person who would survive longest on a desert island","Look at the person who would build the best sandcastle"],
    ["Look at the person most likely to be early","Look at the person most likely to forget the plan"],
    ["Look at the person most likely to be late","Look at the person most likely to leave a party early"],
    ["Look at the person who has the best poker face","Look at the person who is worst at hiding a surprise"],
    ["Look at the person who would make the best teacher","Look at the person who would be the class clown"],
    ["Look at the person who would eat the strangest thing on a dare","Look at the person most likely to dare someone else"],
    ["Look at the person most likely to start singing for no reason","Look at the person most likely to hum without noticing"],
    ["Look at the person who would be the best at a talent show","Look at the person who would host the talent show"],
    ["Look at the person who knows the most useless facts","Look at the person who knows the most song lyrics"],
    ["Look at the person most likely to fall asleep first tonight","Look at the person most likely to stay up latest tonight"],
    ["Look at the person who would be the best superhero","Look at the person who would be the best sidekick"],
    ["Look at the person who would be the funniest villain","Look at the person who would be the scariest villain"],
    ["Look at the person who takes the most photos","Look at the person most likely to be in the background of photos"],
    ["Look at the person most likely to win an argument","Look at the person most likely to apologize first"],
    ["Look at the person who has the neatest handwriting","Look at the person with the messiest handwriting"],
    ["Look at the person most likely to lose their phone tonight","Look at the person most likely to lose their keys tonight"],
    ["Look at the person who would be the best boss","Look at the person most likely to quit and start a farm"],
    ["Look at the person most likely to cry at a movie","Look at the person most likely to cheer during a movie"],
    ["Look at the person who is the pickiest eater here","Look at the person who would eat anything"],
    ["Look at the person who would be the best detective","Look at the person who would be the best getaway driver"],
    ["Look at the person most likely to go skydiving","Look at the person who would never leave the ground"],
    ["Look at the person who gives the best hugs","Look at the person who gives the best high fives"],
    ["Look at the person most likely to win this whole game","Look at the person most likely to finish last in this game"],
    // 24 Dec
    ["Look at the person most likely to talk to a stranger in an elevator","Look at the person most likely to take the stairs to avoid small talk"],
    ["Look at the person most likely to have snacks on them right now","Look at the person most likely to steal a snack from someone else"],
    ["Look at the person who would make the best pirate captain","Look at the person who would make the best ship's cook"],
    ["Look at the person who would make the best king or queen","Look at the person who would make the best court jester"],
    ["Look at the person most likely to win a pie-eating contest","Look at the person most likely to bake the winning pie"],
    ["Look at the person who would find the hidden treasure","Look at the person who would lose the treasure map"],
    ["Look at the person most likely to befriend a ghost","Look at the person most likely to run from a ghost first"],
    ["Look at the person who would be the best tour guide","Look at the person who would wander off from the tour"],
    ["Look at the person who would be calmest in an emergency","Look at the person who would scream the loudest in an emergency"],
    ["Look at the person most likely to have a secret talent","Look at the person worst at keeping their own secret"],
    ["Look at the person who would build the best snowman","Look at the person who would throw the first snowball"],
    ["Look at the person who would win a sprint across the yard","Look at the person who would win a pogo stick contest"],
    ["Look at the person most likely to read the instructions","Look at the person most likely to have parts left over"],
    ["Look at the person most likely to adopt a stray robot","Look at the person most likely to take over the world with robots"],
    ["Look at the person who would name a dog something silly","Look at the person who would let the dog sleep in the bed"],
    ["Look at the person most likely to be found dancing in the kitchen","Look at the person most likely to be found asleep on the couch"],
    ["Look at the person who would be the best weather presenter","Look at the person who would be the best sports announcer"],
    ["Look at the person who would be the first to volunteer for a magic show","Look at the person who would work out how the trick is done"],
    ["Look at the person who would write the best song","Look at the person who would sing it the loudest"],
    ["Look at the person most likely to wear the wildest outfit","Look at the person most likely to be overdressed"],
    ["Look at the person most likely to order dessert first","Look at the person most likely to share their dessert"],
    ["Look at the person who would invent something brilliant","Look at the person who would invent something completely useless"],
    ["Look at the person most likely to start a food fight","Look at the person most likely to clean up after a food fight"],
    ["Look at the person most likely to bring a tent and forget the poles","Look at the person most likely to bring too much luggage"],
    ["Look at the person who would be the best movie director","Look at the person who would be the most dramatic actor"],
    ["Look at the person most likely to befriend a dragon","Look at the person most likely to try to ride a dragon"],
    ["Look at the person most likely to say \"I told you so\"","Look at the person most likely to say \"this will be fine\""],
    ["Look at the person who would make the best astronaut","Look at the person who would get lost in space"],
    ["Look at the person most likely to win at musical chairs","Look at the person most likely to fall off the chair"],
    ["Look at the person most likely to have the messiest backpack or bag","Look at the person most likely to have a bandage when you need one"],
    ["Look at the person most likely to talk to animals","Look at the person most likely to be followed home by a cat"],
    ["Look at the person who gives the best presents","Look at the person worst at wrapping presents"],
    ["Look at the person who would be the best at living without electricity","Look at the person who would miss the Wi-Fi first"],
    ["Look at the person most likely to run a marathon","Look at the person most likely to cheer with a homemade sign"],
    ["Look at the person most likely to laugh at their own joke","Look at the person most likely to explain the joke"],
    ["Look at the person who would be the best babysitter for a baby dinosaur","Look at the person who would be chased by the baby dinosaur"],
    ["Look at the person who would win a hot sauce contest","Look at the person who would drink all the milk afterward"],
    ["Look at the person who would be the best librarian","Look at the person who would be asked to leave the library"],
    ["Look at the person who would host the best party","Look at the person who would be the last to leave the party"],
    ["Look at the person most likely to break a world record","Look at the person most likely to break a lamp"],
    ["Look at the person most likely to find a four-leaf clover","Look at the person most likely to step in a puddle"],
    ["Look at the person who would be the best lighthouse keeper","Look at the person who would be the best lifeguard"],
    ["Look at the person most likely to have an imaginary friend","Look at the person most likely to argue with a talking parrot"],
    ["Look at the person who would be a famous inventor","Look at the person who would be a famous chef"],
    ["Look at the person most likely to do a cartwheel right now","Look at the person most likely to pull a muscle doing a cartwheel"],
    ["Look at the person best at giving nicknames","Look at the person with the best nickname"],
    ["Look at the person who would eat breakfast at any time of day","Look at the person who would eat pizza at any time of day"],
    ["Look at the person most likely to win a rock-skipping contest","Look at the person most likely to fall in the lake"],
    ["Look at the person who would be the best circus clown","Look at the person who would be the best tightrope walker"],
    ["Look at the person best at doing impressions","Look at the person best at making silly faces"],
    ["Look at the person who would find the way out of a maze","Look at the person who would walk in circles in a maze"],
    ["Look at the person who would be the best at a scavenger hunt","Look at the person who would make up the best clues"],
    ["Look at the person most likely to put ketchup on everything","Look at the person most likely to put cheese on everything"],
    ["Look at the person who would keep a plant alive for ten years","Look at the person who would forget they own a plant"],
    ["Look at the person most likely to be picked by aliens","Look at the person most likely to ask the aliens for a ride"],
    ["Look at the person who would be the best wizard","Look at the person whose spells would always backfire"],
    ["Look at the person most likely to know a shortcut","Look at the person most likely to miss the turn"],
    ["Look at the person who would be the best goalie","Look at the person who would be the best team mascot"],
    ["Look at the person most likely to come home with a new pet","Look at the person most likely to teach a pet a trick"],
    ["Look at the person who would stay calm on a scary ride","Look at the person who would keep their eyes shut on a scary ride"]] },
  thumbs: { name: 'Thumbs', icon: '👍', list: [["Thumbs up, sideways or down: how you feel about scary movies","Thumbs up, sideways or down: how you feel about cartoons"],
    ["Thumbs up, sideways or down: how you feel about spicy food","Thumbs up, sideways or down: how you feel about sour candy"],
    ["Thumbs up, sideways or down: how you feel about mornings","Thumbs up, sideways or down: how you feel about afternoon naps"],
    ["Thumbs up, sideways or down: how you feel about karaoke","Thumbs up, sideways or down: how you feel about singing in the car"],
    ["Thumbs up, sideways or down: how you feel about camping","Thumbs up, sideways or down: how you feel about fancy hotels"],
    ["Thumbs up, sideways or down: how you feel about roller coasters","Thumbs up, sideways or down: how you feel about Ferris wheels"],
    ["Thumbs up, sideways or down: how you feel about pineapple on pizza","Thumbs up, sideways or down: how you feel about anchovies on pizza"],
    ["Thumbs up, sideways or down: how you feel about board games","Thumbs up, sideways or down: how you feel about card games"],
    ["Thumbs up, sideways or down: how you feel about surprises","Thumbs up, sideways or down: how you feel about planning everything ahead"],
    ["Thumbs up, sideways or down: how you feel about cold weather","Thumbs up, sideways or down: how you feel about hot weather"],
    ["Thumbs up, sideways or down: how you feel about dancing in public","Thumbs up, sideways or down: how you feel about dancing at home"],
    ["Thumbs up, sideways or down: how you feel about long road trips","Thumbs up, sideways or down: how you feel about long flights"],
    ["Thumbs up, sideways or down: how you feel about puzzles","Thumbs up, sideways or down: how you feel about crosswords"],
    ["Thumbs up, sideways or down: how you feel about reality TV","Thumbs up, sideways or down: how you feel about the news"],
    ["Thumbs up, sideways or down: how you feel about cooking for a crowd","Thumbs up, sideways or down: how you feel about washing up after a party"],
    ["Thumbs up, sideways or down: how you feel about going to the gym","Thumbs up, sideways or down: how you feel about going for a long walk"],
    ["Thumbs up, sideways or down: how you feel about waiting in long lines","Thumbs up, sideways or down: how you feel about crowded stores"],
    ["Thumbs up, sideways or down: how you feel about spiders","Thumbs up, sideways or down: how you feel about snakes"],
    ["Thumbs up, sideways or down: how you feel about the beach","Thumbs up, sideways or down: how you feel about the pool"],
    ["Thumbs up, sideways or down: how you feel about musicals","Thumbs up, sideways or down: how you feel about opera"],
    ["Thumbs up, sideways or down: how you feel about cats","Thumbs up, sideways or down: how you feel about dogs"],
    ["Thumbs up, sideways or down: how you feel about sushi","Thumbs up, sideways or down: how you feel about tacos"],
    ["Thumbs up, sideways or down: how you feel about early flights","Thumbs up, sideways or down: how you feel about red-eye flights"],
    ["Thumbs up, sideways or down: how you feel about group chats","Thumbs up, sideways or down: how you feel about voicemail"],
    ["Thumbs up, sideways or down: how you feel about video calls","Thumbs up, sideways or down: how you feel about phone calls"],
    ["Thumbs up, sideways or down: how you feel about staying up late","Thumbs up, sideways or down: how you feel about getting up early"],
    ["Thumbs up, sideways or down: how you feel about breakfast for dinner","Thumbs up, sideways or down: how you feel about leftovers for breakfast"],
    ["Thumbs up, sideways or down: how you feel about gardening","Thumbs up, sideways or down: how you feel about mowing the lawn"],
    ["Thumbs up, sideways or down: how you feel about doing laundry","Thumbs up, sideways or down: how you feel about folding laundry"],
    ["Thumbs up, sideways or down: how you feel about escape rooms","Thumbs up, sideways or down: how you feel about haunted houses"],
    ["Thumbs up, sideways or down: how you feel about horror video games","Thumbs up, sideways or down: how you feel about racing video games"],
    ["Thumbs up, sideways or down: how you feel about bowling","Thumbs up, sideways or down: how you feel about mini golf"],
    ["Thumbs up, sideways or down: how you feel about mushrooms on anything","Thumbs up, sideways or down: how you feel about onions on anything"],
    ["Thumbs up, sideways or down: how you feel about rainy days","Thumbs up, sideways or down: how you feel about windy days"],
    ["Thumbs up, sideways or down: how you feel about waking up to an alarm","Thumbs up, sideways or down: how you feel about waking up without an alarm"],
    ["Thumbs up, sideways or down: how you feel about putting furniture together","Thumbs up, sideways or down: how you feel about hanging pictures on the wall"],
    ["Thumbs up, sideways or down: how you feel about fireworks","Thumbs up, sideways or down: how you feel about parades"],
    ["Thumbs up, sideways or down: how you feel about olives","Thumbs up, sideways or down: how you feel about pickles"],
    ["Thumbs up, sideways or down: how you feel about snow","Thumbs up, sideways or down: how you feel about sand in your shoes"],
    ["Thumbs up, sideways or down: how you feel about singing in front of people","Thumbs up, sideways or down: how you feel about speaking in front of people"],
    // 24 Dec
    ["Thumbs up, sideways or down: how you feel about bubble gum ice cream","Thumbs up, sideways or down: how you feel about black licorice"],
    ["Thumbs up, sideways or down: how you feel about swimming in the ocean","Thumbs up, sideways or down: how you feel about swimming in a lake"],
    ["Thumbs up, sideways or down: how you feel about getting up to see a sunrise","Thumbs up, sideways or down: how you feel about staying out to see the stars"],
    ["Thumbs up, sideways or down: how you feel about matching family outfits","Thumbs up, sideways or down: how you feel about wearing a costume to a party"],
    ["Thumbs up, sideways or down: how you feel about clowns","Thumbs up, sideways or down: how you feel about puppets"],
    ["Thumbs up, sideways or down: how you feel about trampolines","Thumbs up, sideways or down: how you feel about water slides"],
    ["Thumbs up, sideways or down: how you feel about the smell of popcorn","Thumbs up, sideways or down: how you feel about the smell of fresh paint"],
    ["Thumbs up, sideways or down: how you feel about peanut butter and jelly","Thumbs up, sideways or down: how you feel about grilled cheese"],
    ["Thumbs up, sideways or down: how you feel about broccoli","Thumbs up, sideways or down: how you feel about Brussels sprouts"],
    ["Thumbs up, sideways or down: how you feel about getting a haircut","Thumbs up, sideways or down: how you feel about going to the dentist"],
    ["Thumbs up, sideways or down: how you feel about snow days","Thumbs up, sideways or down: how you feel about the first day of summer"],
    ["Thumbs up, sideways or down: how you feel about the window seat","Thumbs up, sideways or down: how you feel about the middle seat"],
    ["Thumbs up, sideways or down: how you feel about playing hide-and-seek","Thumbs up, sideways or down: how you feel about playing tag"],
    ["Thumbs up, sideways or down: how you feel about magic shows","Thumbs up, sideways or down: how you feel about circus shows"],
    ["Thumbs up, sideways or down: how you feel about hot chocolate","Thumbs up, sideways or down: how you feel about hot soup"],
    ["Thumbs up, sideways or down: how you feel about going barefoot","Thumbs up, sideways or down: how you feel about wearing flip-flops"],
    ["Thumbs up, sideways or down: how you feel about 1,000-piece jigsaws","Thumbs up, sideways or down: how you feel about huge brick building sets"],
    ["Thumbs up, sideways or down: how you feel about brushing your hair","Thumbs up, sideways or down: how you feel about brushing your teeth"],
    ["Thumbs up, sideways or down: how you feel about sleeping on the top bunk","Thumbs up, sideways or down: how you feel about sleeping in a sleeping bag"],
    ["Thumbs up, sideways or down: how you feel about loud music","Thumbs up, sideways or down: how you feel about total silence"],
    ["Thumbs up, sideways or down: how you feel about pet snakes","Thumbs up, sideways or down: how you feel about pet rats"],
    ["Thumbs up, sideways or down: how you feel about climbing trees","Thumbs up, sideways or down: how you feel about climbing rocks"],
    ["Thumbs up, sideways or down: how you feel about being sung to on your birthday","Thumbs up, sideways or down: how you feel about opening presents in public"],
    ["Thumbs up, sideways or down: how you feel about being tickled","Thumbs up, sideways or down: how you feel about being hugged"],
    ["Thumbs up, sideways or down: how you feel about crunchy peanut butter","Thumbs up, sideways or down: how you feel about smooth peanut butter"],
    ["Thumbs up, sideways or down: how you feel about coconut","Thumbs up, sideways or down: how you feel about raisins"],
    ["Thumbs up, sideways or down: how you feel about carnival games","Thumbs up, sideways or down: how you feel about carnival rides"],
    ["Thumbs up, sideways or down: how you feel about ice in your drink","Thumbs up, sideways or down: how you feel about a straw in your drink"],
    ["Thumbs up, sideways or down: how you feel about wearing a hat","Thumbs up, sideways or down: how you feel about wearing a scarf"],
    ["Thumbs up, sideways or down: how you feel about museums","Thumbs up, sideways or down: how you feel about zoos"],
    ["Thumbs up, sideways or down: how you feel about yellow mustard","Thumbs up, sideways or down: how you feel about ketchup"],
    ["Thumbs up, sideways or down: how you feel about pumpkin pie","Thumbs up, sideways or down: how you feel about apple pie"],
    ["Thumbs up, sideways or down: how you feel about knock-knock jokes","Thumbs up, sideways or down: how you feel about riddles"],
    ["Thumbs up, sideways or down: how you feel about bubble baths with toys","Thumbs up, sideways or down: how you feel about cold showers"],
    ["Thumbs up, sideways or down: how you feel about thunderstorms","Thumbs up, sideways or down: how you feel about foggy mornings"],
    ["Thumbs up, sideways or down: how you feel about bugs that glow","Thumbs up, sideways or down: how you feel about bugs that jump"],
    ["Thumbs up, sideways or down: how you feel about playing in the mud","Thumbs up, sideways or down: how you feel about playing in the leaves"],
    ["Thumbs up, sideways or down: how you feel about taking group photos","Thumbs up, sideways or down: how you feel about taking selfies"],
    ["Thumbs up, sideways or down: how you feel about crust on sandwiches","Thumbs up, sideways or down: how you feel about crust on pizza"],
    ["Thumbs up, sideways or down: how you feel about sleeping with a night light","Thumbs up, sideways or down: how you feel about sleeping by an open window"],
    ["Thumbs up, sideways or down: how you feel about sharing your fries","Thumbs up, sideways or down: how you feel about sharing your drink"],
    ["Thumbs up, sideways or down: how you feel about going down a fire pole","Thumbs up, sideways or down: how you feel about going down a spiral slide"],
    ["Thumbs up, sideways or down: how you feel about wearing sunscreen","Thumbs up, sideways or down: how you feel about wearing a raincoat"],
    ["Thumbs up, sideways or down: how you feel about spotty bananas","Thumbs up, sideways or down: how you feel about slightly soft apples"],
    ["Thumbs up, sideways or down: how you feel about riding in a boat","Thumbs up, sideways or down: how you feel about riding in a tiny plane"],
    ["Thumbs up, sideways or down: how you feel about silly hats","Thumbs up, sideways or down: how you feel about silly socks"],
    ["Thumbs up, sideways or down: how you feel about playing dodgeball","Thumbs up, sideways or down: how you feel about playing kickball"],
    ["Thumbs up, sideways or down: how you feel about being the first to go","Thumbs up, sideways or down: how you feel about being the last to go"],
    ["Thumbs up, sideways or down: how you feel about movies that make you cry","Thumbs up, sideways or down: how you feel about movies that make you jump"],
    ["Thumbs up, sideways or down: how you feel about cotton candy","Thumbs up, sideways or down: how you feel about candy apples"],
    ["Thumbs up, sideways or down: how you feel about running through sprinklers","Thumbs up, sideways or down: how you feel about having a water balloon fight"],
    ["Thumbs up, sideways or down: how you feel about the sound of rain on a roof","Thumbs up, sideways or down: how you feel about the sound of a ticking clock"],
    ["Thumbs up, sideways or down: how you feel about eating outside","Thumbs up, sideways or down: how you feel about eating in bed"],
    ["Thumbs up, sideways or down: how you feel about getting mail","Thumbs up, sideways or down: how you feel about getting a phone call"],
    ["Thumbs up, sideways or down: how you feel about chocolate with nuts","Thumbs up, sideways or down: how you feel about chocolate with fruit"],
    ["Thumbs up, sideways or down: how you feel about glitter","Thumbs up, sideways or down: how you feel about slime"],
    ["Thumbs up, sideways or down: how you feel about learning a dance","Thumbs up, sideways or down: how you feel about learning a tongue twister"],
    ["Thumbs up, sideways or down: how you feel about warm milk","Thumbs up, sideways or down: how you feel about cold pizza"],
    ["Thumbs up, sideways or down: how you feel about playing charades","Thumbs up, sideways or down: how you feel about playing word games"],
    ["Thumbs up, sideways or down: how you feel about long bus rides","Thumbs up, sideways or down: how you feel about long walks"]] },
};

const KINDS = Object.keys(TASKS);
// When to act, said plainly (Tom, 21 Dec: "super clear around when people do the action"). Each kind has a start pose
// everyone takes while reading, and the action everyone does at once on GO. "Freeze" for keeping the pose, never
// "hold", which on the phone means pressing the card chip.
export const WHEN = {
  sit: { start: 'Everyone sit down first.', go: 'Stand up or stay seated' },
  look: { start: 'Eyes on the TV for now.', go: 'Look at your person' },
  thumbs: { start: 'Hands in your lap for now.', go: 'Thumbs up, sideways or down' },
};
// Players who aren't in the room (Tom, 25 Dec, decision card): people in the room still do it for real; a player who has
// said "I'm not in the room" taps the same action on the phone, and the TV shows it once everyone is frozen (not before:
// the poses must not be copied). It lasts for the game and for the next one. Bots, which can't move either, do the same.
export const POSES = {
  sit: [['up', '🧍', 'Stand up'], ['down', '🪑', 'Stay seated']],
  thumbs: [['up', '👍', 'Thumbs up'], ['side', '👉', 'Sideways'], ['down', '👎', 'Thumbs down']],
};
const DID = { sit: { up: '🧍 stood up', down: '🪑 stayed seated' }, thumbs: { up: '👍 up', side: '👉 sideways', down: '👎 down' } };
const isBot = pid => String(pid).startsWith('bot-');
const posable = (s, pid, pose) => (s.kind === 'look' ? pose !== pid && s.scores[pose] !== undefined : POSES[s.kind].some(x => x[0] === pose));
const remotes = s => s.players.filter(p => s.remote?.[p.pid]);
// Remote players the card waits for: not somebody who has walked away.
const posing = s => remotes(s).filter(p => !s.pose?.[p.pid] && !away(s, p.pid));
const didOf = (s, pid) => { const x = s.pose?.[pid]; return !x ? 'no pose' : s.kind === 'look' ? `👀 ${nameOf(s, x)}` : DID[s.kind][x]; };
export const REV = '2026-12-25-remote';   // a remote player's pose; was '2026-12-21-clear'   // per-kind start pose and GO action (Tom, 21 Dec: family unsure when to act); was '2026-12-14-show'   // Show the card after GO (flag 156); was '2026-12-11-final'   // the phone's own payoff card; the audience votes   // twin instructions, nobody knows; one instruction a round, a round per player up to 8
// go: 3 s of Ready, then GO waits for a player to tap Show the card (Tom's flag 156, 14 Dec), up to 20 s.
export const TIMES = { read: 9000, go: 23000, talk: 30000, vote: 22000, result: 8000 };   // 30 Nov: talk 45→30 s, vote 30→22 s (a full game ran past 20 minutes)
// Talk time grows with the room (19 Dec review pick): 20 s at 4 to 5, 25 s at 6 to 7, 30 s from 8. Everyone tapping Ready ends it sooner.
export const talkMs = s => (s.players.length <= 5 ? 20000 : s.players.length <= 7 ? 25000 : TIMES.talk);
export const MAX_ROUNDS = 8;   // a round per player, so everyone gets a turn as the odd one, up to 8 (Tom, 8 Dec, C110: was 4)
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'faker', players: players.map(p => ({ pid: p.pid, name: p.name })), rounds: Math.min(players.length, opts.short ? 4 : MAX_ROUNDS), r: 0, round: 0, scores: {}, seen: (prev?.seen || []).slice(-400), fakers: shuffle(players.map(p => p.pid), rnd) };
  s.players.forEach(p => (s.scores[p.pid] = 0));
  if (opts.kidsOn) s.kidsOn = true;
  s.remote = {}; s.players.forEach(p => { if (isBot(p.pid) || prev?.remote?.[p.pid]) s.remote[p.pid] = true; });
  newRound(s, Date.now(), rnd);
  return s;
}
// One instruction a round (11 Dec): once the TV shows the room's instruction the odd one knows, so a second try
// would be the old guess-and-blend game again.
const tasksFor = () => 1;
// The final round (Tom, 11 Dec, decision card): the last round of a game of three or more, with five or more players,
// gives the twin to two phones, and every point in it counts double. Nobody is told how many are odd.
export const isFinal = s => s.rounds >= 3 && s.players.length >= 5 && s.r === s.rounds - 1;
export const FINAL_X = 2;
const oddOf = s => s.odd || [s.faker];
function newRound(s, now, rnd) {
  awayRound(s);
  // The odd card never goes to somebody who walked away (nobody would do anything odd): they swap turns with the next one here.
  const len = s.fakers.length;
  for (let i = s.r; i < s.r + (isFinal(s) ? 2 : 1); i++) if (away(s, s.fakers[i % len])) { const j = Array.from({ length: len - 1 }, (_, k) => (i + 1 + k) % len).find(k => !away(s, s.fakers[k]) && !(i > s.r && k === s.r % len)); if (j !== undefined) [s.fakers[i % len], s.fakers[j]] = [s.fakers[j], s.fakers[i % len]]; }
  s.faker = s.fakers[s.r % len];
  s.odd = isFinal(s) ? [s.faker, s.fakers[(s.r + 1) % s.fakers.length]] : [s.faker];
  s.t = 0; s.caught = false; s.pend = {}; task(s, now, rnd);
}
// Kids on (review 19 Dec): pairs about grown-up life (work, flights, coffee, parking) swap for ones a kid can answer.
export const KID_SWAP = {
  sit9: ['Stand up if you have ever made a present for someone', 'Stand up if you have ever wrapped a present all by yourself'],
  sit13: ['Stand up if you have ever forgotten your lunch', 'Stand up if you have ever forgotten your homework'],
  sit14: ['Stand up if you have ever called someone by the wrong name', 'Stand up if you have ever waved at someone who was waving at someone else'],
  sit19: ['Stand up if you drink milk every day', 'Stand up if you drink juice every day'],
  sit22: ['Stand up if you have ever fallen asleep in the car', 'Stand up if you have ever fallen asleep at the dinner table'],
  look3: ['Look at the person most likely to talk their way out of bedtime', 'Look at the person most likely to get caught sneaking a snack'],
  look33: ['Look at the person who would be the best team captain', 'Look at the person most likely to run away and join the circus'],
  look36: ['Look at the person who would be the best detective', 'Look at the person who would be the sneakiest cookie thief'],
  thumbs13: ['Thumbs up, sideways or down: how you feel about cartoons', 'Thumbs up, sideways or down: how you feel about nature shows'],
  thumbs22: ['Thumbs up, sideways or down: how you feel about bedtime', 'Thumbs up, sideways or down: how you feel about bath time'],
  thumbs23: ['Thumbs up, sideways or down: how you feel about bubble baths', 'Thumbs up, sideways or down: how you feel about showers'],
  thumbs24: ['Thumbs up, sideways or down: how you feel about homework', 'Thumbs up, sideways or down: how you feel about spelling tests'],
  thumbs27: ['Thumbs up, sideways or down: how you feel about cleaning your room', 'Thumbs up, sideways or down: how you feel about making your bed'],
  thumbs30: ['Thumbs up, sideways or down: how you feel about racing video games', 'Thumbs up, sideways or down: how you feel about building video games'],
  thumbs35: ['Thumbs up, sideways or down: how you feel about building with blocks', 'Thumbs up, sideways or down: how you feel about jigsaw puzzles'],
};
function task(s, now, rnd) {
  const kind = KINDS[Math.floor(rnd() * KINDS.length)], list = TASKS[kind].list;
  const i = freshFirst(list.map((_, k) => k), s.seen.filter(x => x.startsWith(kind)).map(x => +x.slice(kind.length)), rnd)[0];   // the least recently shown pair
  // Either side of a pair can be the room's: the same pair plays two ways.
  const flip = rnd() < 0.5 ? 1 : 0;
  const pair = (s.kidsOn && KID_SWAP[kind + i]) || list[i];
  s.seen = remember(s.seen, [kind + i], 400); s.kind = kind; s.text = pair[flip]; s.twin = pair[1 - flip]; s.votes = {}; s.aud = {}; s.pose = {}; s.result = null;
  s.phase = 'read'; s.round++; s.deadline = now + TIMES.read;
}
// The result plays in beats on the TV (rule 1): each suspect with who voted for them, fewest votes first; then the top
// suspect's verdict; then who scored and the points. The phones and the narrator wait for it (s.result.at).
export const BEAT_FIRST = 900, BEAT_GAP = 1100;
// Suspects with the same number of votes land together (a 12-player room had 11 one-vote suspects, 1.1 s each).
const levels = r => [...new Set(r.counts.map(c => c.n))].sort((a, b) => a - b);
export const beatsOf = r => (r.counts.length ? levels(r).length + 1 : 0) + (r.last ? (r.pts ? 3 : 2) : 1);
// When the last beat lands (ms from the start): every suspect row is spotlit (js/tv.js holds each for SPOT_GAP), the
// beats after them come BEAT_GAP apart. The host's line and the phones wait for this (11 Dec: they came ~4 s early).
export const lastBeatAt = r => { const lv = r.counts.length ? levels(r).length : 0; return BEAT_FIRST + lv * SPOT_GAP + Math.max(0, beatsOf(r) - 1 - lv) * BEAT_GAP; };
const pay = (s, pid, n) => { s.pend[pid] = (s.pend[pid] || 0) + n; };
function tally(s, now) {
  const n = {}; Object.values(s.votes).forEach(v => (n[v] = (n[v] || 0) + 1));
  const top = Math.max(0, ...Object.values(n)), leaders = Object.keys(n).filter(k => n[k] === top);
  const odd = oddOf(s), x = odd.length > 1 ? FINAL_X : 1, last = true;
  // Who the room settled on: the one clear leader; in the final, the top two (a tie for a place catches nobody there).
  let sus = leaders.length === 1 ? leaders : [];
  if (odd.length > 1) { const desc = Object.keys(n).sort((a, b) => n[b] - n[a]), cut = desc.length > 1 ? n[desc[1]] : n[desc[0]] || 0; sus = desc.filter(k => n[k] >= cut); if (sus.length > 2) sus = desc.filter(k => n[k] > cut); }
  const caughtIds = odd.filter(p => sus.includes(p)), caught = caughtIds.length === odd.length;
  const right = Object.entries(s.votes).filter(([, v]) => odd.includes(v)).map(([p]) => p);
  // Points are kept aside until the verdict (review 7 Dec: a chip that jumped early gave the odd one away). A right
  // vote pays 2 when that odd one is caught, 1 when not; an odd one who isn't caught earns 5 (if anyone voted).
  s.pend ||= {};
  right.forEach(p => pay(s, p, (caughtIds.includes(s.votes[p]) ? 2 : 1) * x));
  if (Object.keys(s.votes).length) odd.filter(p => !caughtIds.includes(p)).forEach(p => pay(s, p, 5 * x));
  const got = { ...s.pend };
  const pts = caught ? 2 * x : Math.max(0, ...odd.map(p => got[p] || 0));
  for (const [pid, k] of Object.entries(s.pend)) s.scores[pid] = (s.scores[pid] || 0) + k; s.pend = {};
  s.caught = caught;
  const by = pid => Object.entries(s.votes).filter(([, v]) => v === pid).map(([p]) => nameOf(s, p));
  s.result = { caught, caughtN: caughtIds.length, oddN: odd.length, final: odd.length > 1, got, counts: s.players.map(p => ({ name: p.name, n: n[p.pid] || 0, by: by(p.pid), top: sus.includes(p.pid), faker: caughtIds.includes(p.pid) })).filter(c => c.n).sort((a, b) => a.n - b.n), tie: !sus.length && leaders.length > 1, right: right.map(p => nameOf(s, p)), rightIds: right, last, pts };
  // For the highlight reel: one odd hand, and how many saw it.
  if (odd.length === 1 && Object.keys(s.votes).length > 1) (s.reel ||= []).push({ odd: odd[0], room: s.text, card: s.twin, caught, right, wrong: Object.keys(s.votes).filter(p => p !== odd[0] && !right.includes(p)) });
  const aud = Object.values(s.aud || {});
  s.result.aud = aud.length ? { right: aud.filter(v => oddOf(s).includes(v)).length, of: aud.length } : null;
  s.result.at = now + lastBeatAt(s.result) + 500;
  s.result.shown = false;
  s.phase = 'result'; s.round++; s.deadline = s.result.at + TIMES.result - 2000;
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || s.scores[pid] === undefined) return s;
  acted(s, pid);
  // GO is held until somebody taps Show the card (flag 156): the room's card stays hidden while people are still moving.
  // It waits for the remote players' poses too, and nobody has to tap it when the whole table is remote.
  if (s.phase === 'read' && a.type === 'remote') { if (a.on) (s.remote ||= {})[pid] = true; else if (s.remote) delete s.remote[pid]; return s; }
  if (s.phase === 'go' && s.goNow && a.type === 'pose' && s.remote?.[pid] && !s.pose[pid] && posable(s, pid, a.pose)) {
    s.pose[pid] = a.pose;
    if (remotes(s).length === s.players.length && !posing(s).length) hostAct(s, 'next', now);
    return s;
  }
  if (s.phase === 'go' && s.goNow && a.type === 'show') { if (!posing(s).length) hostAct(s, 'next', now); return s; }
  if (s.phase === 'vote' && a.type === 'vote' && a.pick !== pid && s.scores[a.pick] !== undefined) {
    s.votes[pid] = a.pick;
    if (s.players.every(p => s.votes[p.pid])) tally(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'read') { s.phase = 'go'; s.round++; s.goAt = now + 3000; s.goNow = false; s.deadline = now + TIMES.go; }
  else if (s.phase === 'go') { s.phase = 'talk'; s.round++; s.deadline = now + talkMs(s); }
  else if (s.phase === 'talk') { s.phase = 'vote'; s.round++; s.deadline = now + TIMES.vote; }
  else if (s.phase === 'vote') tally(s, now);
  else if (s.phase === 'result') {
    if (!s.result.last) { s.t++; task(s, now, rnd); }
    else { s.r++; if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else newRound(s, now, rnd); }
  }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  // Phones say GO with the TV (review 7 Dec: they said "Do it NOW" during the TV's 3 s of "Ready…").
  if (s.phase === 'go' && !s.goNow && now >= s.goAt) { s.goNow = true; return s; }
  if (s.phase === 'result' && s.result && !s.result.shown && now >= s.result.at) { s.result.shown = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function narration(s) {
  const T = TASKS[s.kind];
  if (s.phase === 'read' && isFinal(s)) return `Final round! Double points. This time, nobody knows how many phones are different. ${T.name}. ${line('secret')}`;
  if (s.phase === 'vote' && isFinal(s)) return 'Vote for an odd one.';
  if (s.phase === 'read') return `${s.r === 0 ? 'Odd Hand Out! One phone says something a little different. Nobody knows whose. ' : 'New round. '}${T.name}. ${s.r === 0 ? 'Read your phone, and keep it secret.' : line('secret')}`;
  if (s.phase === 'go') return 'Three. Two. One. Go!';
  if (s.phase === 'talk') return `Hold it! The instruction was: ${s.text}. Who did something else?`;
  if (s.phase === 'vote') return 'Vote for the odd one.';
  if (s.phase === 'result') return resultSay(s);   // said on the last beat (cue sayAt); never a name
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');
  return '';
}
// The host's word on the verdict (11 Dec, gap review check 4), by how it went. No names; silent until recorded.
export const SAY = {
  all: ['Everyone saw that.', 'Caught by the whole room.', 'Not even a little bit subtle.'],
  caught: ['Caught!', 'Got you.', 'The room has a sharp eye.', 'Spotted. No hiding that one.'],
  none: ['Got away with it!', 'Nobody suspected a thing.', 'A perfect disguise.', 'Smooth. Not one vote.'],
  tie: ['A tie lets them slip away.', 'Split votes. The odd one walks.'],
  away: ['Wrong suspect. The odd one walks free.', 'So close, and so wrong.', 'The room fell for it.'],
  // The final round's two odd ones.
  both: ['Two odd ones, and the room caught both.', 'Both caught. Nowhere to hide.'],
  half: ['One caught, one got away.', 'Half right. One slipped through.'],
  neither: ['Two odd ones, and both got away.', 'Both of them blended right in.'],
};
export const EXTRA_LINES = Object.values(SAY).flat();
function resultSay(s) {
  const r = s.result, k = s.r * 3 + s.round, onOdd = r.rightIds.length, others = s.players.length - 1;
  if (r.final) return nth(r.caught ? SAY.both : r.caughtN ? SAY.half : SAY.neither, k);
  if (r.caught) return nth(onOdd >= others && others >= 3 ? SAY.all : SAY.caught, k);
  return nth(!onOdd ? SAY.none : r.tie ? SAY.tie : SAY.away, k);
}
// Music by step (11 Dec, check 2): the theme's tense part while the room votes; the verdict keeps it low (renderTV).
export const tense = s => s.phase === 'vote';
export function cue(s) {
  const T = TASKS[s.kind];
  if (s.phase === 'read') return isFinal(s) ? { sound: 'drumroll', wait: 1400, title: 'Final round', sub: 'Double points. How many phones are different?', tone: 'night' } : { sound: 'join', wait: 700, title: s.r === 0 ? 'Odd Hand Out' : T.name, sub: `Round ${s.r + 1}: one phone is different` };
  if (s.phase === 'go') return { sound: 'drumroll', after: 'stamp', wait: 3000, flash: 'gold', flashAt: 3000 };
  if (s.phase === 'talk') return { sound: 'whoosh', wait: 500 };   // rule 8: the vote's own sound comes next
  if (s.phase === 'vote') return { sound: 'vote', wait: 400, title: 'Vote!', sub: 'Who had the odd one?' };
  if (s.phase === 'result') { const at = lastBeatAt(s.result); return s.result.caught ? { sound: 'drumroll', after: 'win', wait: at + 500, fx: 'confetti', fxAt: at, sayAt: at } : { sound: 'drumroll', after: s.result.last ? 'lose' : 'gasp', wait: at + 500, sayAt: at }; }
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) { if (v.phase === 'go' && v.goNow && v.remote) return v.posed ? null : { type: 'pose', pose: v.poses[Math.floor(rnd() * v.poses.length)][0] }; if (v.phase === 'go' && v.goNow) return !v.waitFor && rnd() < 0.15 ? { type: 'show' } : null; return v.phase === 'vote' && !v.voted ? { type: 'vote', pick: v.others[Math.floor(rnd() * v.others.length)].pid } : null; }

export function tvView(s, now = Date.now()) {
  const T = TASKS[s.kind];
  const v = { phase: s.phase, r: s.r + 1, of: s.rounds, final: isFinal(s), t: s.t + 1, tasks: tasksFor(s), kind: T.name, k: s.kind, icon: T.icon, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (['talk', 'vote', 'result'].includes(s.phase)) v.text = s.text;
  if (s.phase === 'vote') { v.n = Object.keys(s.votes).length; v.total = s.players.length; }
  if (s.phase === 'result') { const r = s.result; v.result = { caught: r.caught, caughtN: r.caughtN, final: r.final, counts: r.counts, tie: r.tie, right: r.right, last: r.last, pts: r.pts, aud: r.aud }; if (r.last) { v.faker = nameList(oddOf(s).map(p => nameOf(s, p))); v.odd = oddOf(s).map(p => nameOf(s, p)); v.twin = s.twin; } if (!r.shown) v.busyUntil = r.at; }   // the points wait for the reveal: phones showed +2 under "Here it comes…" (8 Dec)
  if (s.phase === 'go') { v.goNow = !!s.goNow; if (remotes(s).length) v.waitFor = nameList(posing(s).map(p => p.name)); }
  if (['talk', 'vote'].includes(s.phase) && remotes(s).length) v.poses = remotes(s).map(p => ({ name: p.name, did: didOf(s, p.pid) }));
  return v;
}
// Your own verdict on your phone (11 Dec, check 6), once the TV's last beat has landed: caught or not and by whom, or
// whether your vote found the odd one, with the points.
function payFor(s, pid) {
  const r = s.result, key = `fk${s.r}`, odd = oddOf(s), fake = odd.includes(pid), by = Object.entries(s.votes).filter(([, v]) => v === pid).map(([p]) => nameOf(s, p));
  const caughtMe = r.counts.some(c => c.faker && c.name === nameOf(s, pid)), x2 = r.final ? ' (double)' : '';
  if (fake) return caughtMe ? { key, head: 'You got caught!', sub: by.length ? `Spotted by ${nameList(by)}` : '' } : { key, head: 'You got away with it!', pts: r.got?.[pid] || 0, good: true, sub: (by.length ? `Only ${nameList(by)} suspected you` : 'Nobody suspected you') + x2 };
  const pick = s.votes[pid]; if (!pick) return null;
  if (odd.includes(pick)) return { key, head: 'You spotted an odd one! 🎯', pts: r.got?.[pid] || 0, good: true, sub: (r.counts.some(c => c.faker && c.name === nameOf(s, pick)) ? '' : 'The room voted for someone else') + x2 };
  return { key, head: 'Not them.', sub: `It was ${nameList(odd.map(p => nameOf(s, p)))}. You voted for ${nameOf(s, pick)}.` };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const T = TASKS[s.kind], fake = oddOf(s).includes(pid);
  const v = { phase: s.phase, round: s.round, kind: T.name, k: s.kind, icon: T.icon, score: s.scores[pid] };
  if (s.phase === 'result' || s.phase === 'over') v.fake = fake;   // never before the result: a phone view is not a secret
  // Nobody is told before GO (11 Dec): the odd one simply reads a different instruction. From the talk on, each phone
  // can show privately (under the hold chip) whether yours matched the room's.
  if (['read', 'go'].includes(s.phase)) v.text = fake ? s.twin : s.text;
  if (['talk', 'vote'].includes(s.phase)) v.mine = fake ? s.twin : null;
  if (s.remote?.[pid]) v.remote = true;
  if (s.phase === 'go') {
    v.goNow = !!s.goNow;
    if (v.goNow && v.remote) { v.poses = s.kind === 'look' ? s.players.filter(p => p.pid !== pid).map(p => [p.pid, '', p.name]) : POSES[s.kind]; v.posed = s.pose[pid] ? didOf(s, pid) : null; }
    const wait = posing(s).filter(p => p.pid !== pid); if (v.goNow && wait.length) v.waitFor = nameList(wait.map(p => p.name));
  }
  if (s.phase === 'vote') { v.voted = s.votes[pid] || null; v.others = s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name })); }
  if (s.phase === 'result') { v.shown = !!s.result.shown; if (v.shown) { v.caught = s.result.caught; v.caughtN = s.result.caughtN; v.final = s.result.final; v.last = s.result.last; v.spotted = s.result.last && s.result.rightIds.includes(pid); v.pts = s.result.last ? (fake ? (s.result.caught ? 0 : s.result.pts) : 0) : 0; v.pay = payFor(s, pid); } }
  return v;
}

// The getaway (Tom's flag 157, 14 Dec: "a bigger avatar/animation of the person who got away"): the odd one's character,
// big, makes a run for it across the screen while a searchlight sweeps after them and misses, then peeks back in from
// the edge. It plays once as its beat lands (.beat-in); a redraw afterwards shows the peek only.
const escape = (name, beat) => `<div class="fkesc" data-beat="${beat}" aria-hidden="true"><span class="fklight"></span><span class="fkrun"><i class="rbface" data-face="${esc(name)}"></i><b class="fkdust">💨</b></span><span class="fkpeek2"><i class="rbface" data-face="${esc(name)}"></i></span></div>`;
export function renderTV(v, el) {
  if (v.phase === 'vote') knock('claw', 'claw-shut');
  document.body.classList.toggle('day', ['talk', 'vote', 'result', 'over'].includes(v.phase));
  if (v.phase === 'result') import('../sfx.js').then(m => m.holdMusic(0.45, 0.6)).catch(() => {});   // the verdict keeps the music low (11 Dec)
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  const W = WHEN[v.k] || WHEN.sit;
  let h = `<p class="cat">${v.final ? 'Final round · double points · ' : ''}Round ${v.r} of ${v.of}${v.tasks > 1 ? ` · try ${v.t} of ${v.tasks}` : ''}</p>`;
  if (v.phase === 'read') h += `<div class="huntbig ready"><span>${v.icon}</span><b>${esc(v.kind)}</b></div><p class="say center">${W.start} Read your phone and keep it secret.</p><p class="fkwait">✋ Don't do it yet. Wait for GO!</p><p class="say center">On GO: <b>${W.go}</b>, all at once. Then freeze.</p><p class="center"><span class="clock">${v.left}</span></p>
    <div class="how"><h3>How to play</h3><p class="inperson">👀 You need to see each other. Far away? Join on a video call and pose on your phone.</p><ol><li>Every phone shows the same instruction except one, which says something a little different. Nobody knows whose.</li><li>On GO, everyone does what their phone says, at the same time, out in the open, and freezes.</li><li>The TV shows the room's instruction. Your phone tells you, in secret, if yours was the odd one.</li><li>Talk it over and vote. The odd one tries to blend in.</li><li>Final round: double points, and nobody knows how many phones are different.</li></ol></div>`;
  if (v.phase === 'go') h += v.goNow ? `<div class="huntbig fkgo"><span>GO!</span><b>${W.go}. Now!</b></div><p class="fkwait now">🧊 Then freeze like that.</p><p class="say center">${v.waitFor ? `Still posing on their phones: <b>${esc(v.waitFor)}</b>` : 'Everyone frozen? Tap <b>Show the card</b> on any phone.'}</p>`
    : `<div class="huntbig ready fkcount"><span><i>3</i><i>2</i><i>1</i></span><b>Get ready to ${W.go.toLowerCase()}</b></div><p class="say center">Not yet… wait for GO!</p>`;
  // What the remote players did, next to the people in the room (25 Dec).
  const poses = v.poses ? `<div class="fkposes" aria-label="Players posing by phone">${v.poses.map(p => `<div><i class="lchip" data-face="${esc(p.name)}"></i><span>${esc(p.name)}<b>${esc(p.did)}</b></span></div>`).join('')}</div>` : '';
  if (v.phase === 'talk') h += `<div class="cq">${esc(v.text)}</div>${poses}<p class="say">Stay frozen! Look around. Who did something else?</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</p><button class="btn ghost" data-host="next">Vote now</button>`;
  if (v.phase === 'vote') h += `<div class="cq">${esc(v.text)}</div>${poses}<p class="say">Relax! Vote for the odd one on your phone. <span class="clock">${v.left}</span></p><div class="meter"><span style="width:${(100 * v.n) / v.total}%"></span></div><button class="btn ghost" data-host="next">Close the vote</button>`;
  if (v.phase === 'result') {
    // In beats (rule 1): each suspect lands with the characters who voted for them, fewest votes first; then the top
    // suspect gets its stamp; then who scored and the points, large (resultBeat). The chips land after the last beat.
    const r = v.result, lv = levels(r), m = lv.length, hit = c => (r.final ? c.faker : r.caught), stamp = c => (hit(c) ? 'ODD ONE!' : r.tie ? 'TIE: NO CATCH' : 'NOT THEM');
    const rows = m ? `<div class="tally fksus${r.tie ? ' tied' : ''}">${r.counts.map((c, i) => `<div data-beat="${lv.indexOf(c.n) + 1}"${c.top && hit(c) ? ' data-shout="crowd-oddone"' : ''} ${spotRowAttrs(c.name, c.name, c.top ? { stamp: stamp(c), good: hit(c) } : null)}${c.top && hit(c) ? ' data-spot-move="claw"' : ''} style="--i:${i}" class="${c.top ? `fktop ${hit(c) ? 'fkis' : 'fknot'}` : ''}"><i class="lchip" data-face="${esc(c.name)}"></i><span><b>${c.n}</b> ${esc(c.name)}</span>${voterFaces(c.by, '0.15s').replace('class="vslam"', 'class="vslam fa-voters"')}${c.top ? `<em class="fkstamp" data-beat="${m + 1}">${stamp(c)}</em>` : ''}</div>`).join('')}</div>` : '<p class="say">No votes!</p>';
    const at = m ? m + 1 : 0;
    // The payoff: what the odd one's phone actually said.
    const sub = (v.twin ? `<p class="fktwin">${esc(v.faker)}'s ${v.odd?.length > 1 ? 'phones' : 'phone'} said: <b>${esc(v.twin)}</b></p>` : '') + (r.aud ? `<p class="fkaud">Audience: ${r.aud.right} of ${r.aud.of} spotted it</p>` : '');
    const beat = r.final ? resultBeat({ at, who: v.odd, line: r.caught ? `Both caught! It was ${v.faker}` : r.caughtN ? `One caught, one got away! It was ${v.faker}` : `Both got away! It was ${v.faker}`, sub, pts: r.pts })
      : r.caught ? resultBeat({ at, who: r.right, line: `Caught! It was ${v.faker}`, sub, pts: r.pts })
      : escape(v.odd?.[0] || v.faker, at + 1) + resultBeat({ at: at + 1, line: `Got away! It was ${v.faker}`, sub, pts: r.pts });
    h += `<div class="fkres">${rows}${beat}</div><button class="btn" data-host="next">Next</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = '';
  const W = WHEN[v.k] || WHEN.sit;
  // Every card is the same colour and sits under a hold (review 7 Dec, C129), so no card can be read over a shoulder.
  const show = v.waitFor ? `<p class="muted">Waiting for ${esc(v.waitFor)} to pose…</p>` : '<button class="btn" data-show>📺 Everyone frozen? Show the card</button>';
  const card = l => peekChip(l, `<div class="fkcard"><p>${esc(v.text)}</p></div>`, 'fkpeek');
  if (v.goNow && v.remote) h = v.posed ? `<h2>You: ${esc(v.posed)}</h2>${show}`
    : `<h2 class="fkgonow">GO! ${v.k === 'look' ? 'Tap who you look at' : 'Tap your pose'}</h2>${card('Hold to see your card again')}<div class="opts fkpose${v.k === 'look' ? ' fkvote' : ''}">${v.poses.map(([id, ic, t]) => `<button class="opt" data-pose="${esc(id)}">${ic ? `<span>${ic}</span> ` : ''}${esc(t)}</button>`).join('')}</div>`;
  else if (v.goNow) h = `<h2 class="fkgonow">GO! ${esc(W.go)} now</h2>${card('Hold to see your card again')}${show}`;
  else if (v.phase === 'read' || v.phase === 'go') h = `<p class="muted">${v.icon} ${esc(v.kind)}</p>${card(v.phase === 'read' ? 'Hold to read your card' : 'Hold to see it again')}<p class="muted">${v.remote ? '✓ Playing from far away. On GO, tap your pose here and the TV shows it.' : `${esc(W.start)} Wait for GO on the TV.`}</p>${v.phase === 'read' ? `<button class="btn ghost" data-remote="${v.remote ? '' : 1}">${v.remote ? "I'm in the room after all" : "📱 I'm not in the room"}</button>` : ''}`;
  // From here every phone looks the same until the TV shows the result (8 Dec: the odd one's own line gave them away
  // to anyone glancing at their phone). Whether yours matched sits under the same hold chip on every phone.
  else if (v.phase === 'talk') h = `<h2>${v.remote ? 'Your pose is on the TV.' : 'Stay frozen! Look around.'}</h2>${peekChip('Hold: was yours the odd one?', v.mine ? `<div class="fkcard"><b>🤫 Yours was the odd one</b><p>Yours said: ${esc(v.mine)}</p><p>Blend in!</p></div>` : '<div class="fkcard"><b>✓ Yours matched</b><p>Find the odd one.</p></div>', 'fkpeek')}`;
  else if (v.phase === 'vote') h = v.voted ? '<h2>Voted ✓</h2>' : `<h2>Who had the odd one?</h2><div class="opts fkvote">${v.others.map(o => `<button class="opt" data-v="${esc(o.pid)}">${esc(o.name)}</button>`).join('')}</div>`;
  else if (v.phase === 'result') h = !v.shown ? '<h2>Here it comes…</h2>' : `<h2 class="${v.fake ? (v.caught ? 'lose' : 'win') : v.caught || v.spotted ? 'win' : ''}">${v.final ? (v.caught ? 'Both odd ones caught!' : v.caughtN ? 'One caught, one got away' : 'Both odd ones got away') : v.caught ? 'Odd one caught!' : 'The odd one got away'}</h2>${v.pay ? payCard(v.pay.key, v.pay.head, v.pay.pts, v.pay.good, v.pay.sub) : ''}`;
  else if (v.phase === 'over') h = '<h2>Thanks for playing!</h2>';
  el.innerHTML = h + `<p class="muted small">Score: ${v.score}</p>`;
  el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => send({ type: 'vote', pick: b.dataset.v })));
  el.querySelectorAll('[data-pose]').forEach(b => (b.onclick = () => send({ type: 'pose', pose: b.dataset.pose })));
  el.querySelectorAll('[data-remote]').forEach(b => (b.onclick = () => send({ type: 'remote', on: !!b.dataset.remote })));
  el.querySelectorAll('[data-show]').forEach(b => (b.onclick = () => { b.disabled = true; send({ type: 'show' }); }));
}
// The line at the top of the phone (DESIGN rule 7): what to do now.
export function phoneHelp(v) {
  if (v.phase === 'read') return { wait: true, calm: true, bar: '🤫 Your secret card', now: "Keep it secret. Don't do it yet." };
  if (v.phase === 'go') return v.goNow ? (v.remote ? (v.posed ? { wait: true } : { now: 'Tap what you would do. No talking yet.' }) : { now: 'Do it now, then freeze.' }) : { wait: true, calm: true, now: 'Get ready… not yet!' };
  if (v.phase === 'talk') return { wait: true, bar: '🗣️ Talk it out', now: v.remote ? 'Who did something else?' : 'Stay frozen. Who did something else?' };
  if (v.phase === 'vote') return v.voted ? { wait: true } : { now: 'Tap who you think had the odd one.' };
  return v.phase === 'result' ? { wait: true } : null;
}

// The audience (11 Dec, check 11): people past the player cap watch the room and vote for the odd one too. Their votes
// score nothing; the verdict says how many of them spotted it.
export function audienceView(s, pid) {
  if (s.phase !== 'vote') return null;
  return { q: 'Who had the odd one?', options: s.players.map(p => ({ v: p.pid, label: p.name })), picked: s.aud?.[pid] || null };
}
export function audienceAct(s, pid, a) {
  if (s.phase !== 'vote' || a?.type !== 'aud' || s.scores[a.pick] === undefined) return;
  (s.aud ||= {})[pid] = a.pick;
}

// The highlight reel (js/reel.js): the best eye (the only one who saw it), and the odd one out who fooled the most people, last.
export function reelPicks(s) {
  const all = s.reel || [], best = all.filter(x => !x.caught && x.wrong.length > 1).sort((a, b) => a.right.length - b.right.length || b.wrong.length - a.wrong.length)[0];
  const eye = all.find(x => x !== best && x.right.length === 1 && x.wrong.length > 1);
  return [eye && { kind: 'eye', ...eye }, best && { kind: 'fooled', ...best }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'eye'
    ? quote({ kick: `Only ${N(x.right[0])} saw it`, ask: `Everyone else: ${x.room}`, text: x.card, by: [N(x.odd)], byLine: 'The odd card went to', crowd: [N(x.right[0])], mood: 'wow', end: 'cheer', ms: 5400 })
    : quote({ kick: x.right.length ? `${N(x.odd)} fooled almost everyone` : `Nobody suspected ${N(x.odd)}`, ask: `Everyone else: ${x.room}`, text: x.card, by: [N(x.odd)], byLine: 'The odd card went to', crowd: x.wrong.map(N), mood: 'wow', foot: `${x.wrong.length} of ${x.wrong.length + x.right.length} voted for the wrong player`, ms: 5400 }));
}
