// Brain Teasers: a mix of quick puzzles on the TV. Word pictures (rebus: "STAND over I" = "I understand"), emoji
// phrases, anagrams, say-it-out-loud sound-alikes, and mystery pictures that start blurred or zoomed in and slowly
// clear. Everyone types the answer. Faster is worth more. A hint appears halfway through.
export const REV = '2026-12-24-close';   // a close guess costs nothing (was '2026-12-19-out')   // three wrong guesses, full points in 10 s (phones show "out")
import { esc, burnPts } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, winnerSay, topNames } from './say.js';
import { freshFirst, remember } from './cards.js';
import { twDone, twInit, twRound, twAct, twFrozen, twSettle, twSayAsk, twSayReveal, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, twFrozenLeft } from '../twists.js';
import { own, knows, any } from './bot-brain.js';

export const meta = {
  id: 'rebus', name: 'Brain Teasers', min: 1, max: 20, blurb: 'Word pictures, emoji phrases, anagrams, sound-alikes and mystery pictures. Fastest answer wins.' };

// Word-layout puzzles: h is trusted markup written here (never player text). a is the answer, alt other accepted wordings.
const L = (h, a, ...alt) => ({ k: 'rebus', ask: 'What does it say?', h, a, alt });
const E = (e, a, ...alt) => ({ k: 'emoji', ask: 'Put them together', h: `<div class="rb-emoji">${e}</div>`, a, alt, pic: true });
// Emoji phrase: a movie, saying or thing told in emoji.
const EP = (e, cat, a, ...alt) => ({ k: 'emoji', ask: cat, h: `<div class="rb-emoji">${e}</div>`, a, alt });
// Anagram: the letters are scrambled the same way every time (so the TV and phones match).
const scramble = w => { const a = [...w]; let h = 7; for (let i = a.length - 1; i > 0; i--) { h = (h * 31 + w.charCodeAt(i % w.length) + i) % 9973; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.join('') === w ? a.reverse().join('') : a.join(''); };
const AN = (w, cat) => ({ k: 'anagram', ask: `Unscramble: ${cat}`, h: `<div class="rb-tiles">${[...scramble(w)].map(c => `<i>${c}</i>`).join('')}</div>`, a: w[0] + w.slice(1).toLowerCase(), alt: [] });
// Sound-alike: read the nonsense out loud and listen to what you're saying.
const SA = (t, a, ...alt) => ({ k: 'sound', ask: 'Say it out loud', h: `<span class="rb-say">${t}</span>`, a, alt });
// Mystery picture: starts blurred or zoomed right in, and clears as the clock runs.
const MP = (e, how, a, ...alt) => ({ k: how, ask: how === 'zoom' ? 'Zoomed in. What is it?' : 'What is it?', h: `<div class="rb-pic rb-${how}"><span><img src="art/mp-${a.toLowerCase()}.jpg" alt="" onerror="this.replaceWith('${e}')"></span></div>`, a, alt, pic: true });
const over = (x, y) => `<div class="rb-stack"><span>${x}</span><span>${y}</span></div>`;
export const PUZZLES = [
  L(over('STAND', 'I'), 'I understand'), L(over('MIND', 'MATTER'), 'Mind over matter'), L(over('HEAD', 'HEELS'), 'Head over heels'), L(over('MAN', 'BOARD'), 'Man overboard'),
  L(over('COVERS', 'HIDING'), 'Hiding under the covers', 'under the covers', 'hide under the covers'), L(over('ONCE', 'A TIME'), 'Once upon a time'),
  L(over('TRAVEL', 'CCCCCCC'), 'Travel overseas', 'travel over seas', 'overseas travel'), L(over('WEAR', 'LONG'), 'Long underwear'), L(over('KNEE', 'LIGHTS'), 'Neon lights', 'neon light'),
  L(over('ARREST', 'YOU\'RE'), 'You\'re under arrest', 'you are under arrest', 'under arrest'), L(over('EGGS', 'EASY'), 'Eggs over easy'), L(over('THE WEATHER', 'FEELING'), 'Feeling under the weather', 'under the weather'),
  L('<span class="rb-big">DICE DICE</span>', 'Paradise', 'pair of dice', 'pair o dice'), L('<span class="rb-big">CYCLE CYCLE CYCLE</span>', 'Tricycle'), L('<span class="rb-big">NOON GOOD</span>', 'Good afternoon'),
  L('<span class="rb-big">ECNALG</span>', 'Backward glance', 'a backward glance', 'backwards glance', 'glance backward', 'glance backwards', 'look back'), L('<span class="rb-big">HIJKLMNO</span>', 'Water', 'h2o', 'h to o'),
  L('<span class="rb-big">GET IT GET IT<br>GET IT GET IT</span>', 'Forget it'), L('<span class="rb-big">YOU JUST ME</span>', 'Just between you and me', 'just between you & me', 'between you and me'),
  L('<span class="rb-big">BAN&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;ANA</span>', 'Banana split'), L('<span class="rb-big">MILL1ON</span>', 'One in a million', '1 in a million'), L('<span class="rb-big">BJAOCKX</span>', 'Jack in the box', 'jack in a box'),
  L('<span class="rb-big">STA4NCE</span>', 'For instance'), L('<span class="rb-big">TIM&nbsp;&nbsp;&nbsp;&nbsp;ING</span>', 'Split second timing', 'split timing', 'split-second timing'),
  L('<span class="rb-big">GIVE GET GIVE GET<br>GIVE GET GIVE GET</span>', 'Forgive and forget', 'forgive & forget'), L('<span class="rb-big">HISTORY HISTORY HISTORY</span>', 'History repeats itself', 'history repeating', 'history repeats'),
  L('<span class="rb-big">STEP PETS PETS</span>', 'One step forward two steps back', 'one step forward, two steps back', '1 step forward 2 steps back'),
  L('<span class="rb-huge">DEAL</span>', 'Big deal', 'a big deal'), L('<span class="rb-tiny">TALK</span>', 'Small talk'), 
  L('<span class="rb-vert">T<br>O<br>W<br>N</span>', 'Downtown', 'down town'), L('<div class="rb-top">SECRET</div>', 'Top secret'), L('<div class="rb-top">CHAIR</div>', 'High chair', 'highchair'),
  L('<span class="rb-grow"><i>P</i><i>A</i><i>I</i><i>N</i><i>S</i></span>', 'Growing pains'), L('<span class="rb-big">M<b class="rb-blue">ONCE</b>OON</span>', 'Once in a blue moon'),
  L('<span class="rb-lines">R|E|A|D|I|N|G</span>', 'Reading between the lines', 'read between the lines'),
  E('🐝 ➕ 🍃', 'Belief', 'beleaf'), E('☀️ ➕ 🌼', 'Sunflower'), E('🔥 ➕ 🪰', 'Firefly'), E('🌧️ ➕ 🎀', 'Rainbow'), E('🦶 ➕ ⚽', 'Football'), E('⭐ ➕ 🐟', 'Starfish'), E('🧈 ➕ 🪰', 'Butterfly'),
  E('🍯 ➕ 🌙', 'Honeymoon'), E('🐴 ➕ 👟', 'Horseshoe'), E('🥚 ➕ 🌱', 'Eggplant'), E('🚪 ➕ 🔔', 'Doorbell'), E('📖 ➕ 🪱', 'Bookworm'), E('☕ ➕ 🍰', 'Cupcake'), E('🌽 ➕ 🐕', 'Corn dog', 'corndog'),
  E('🐱 ➕ 🐟', 'Catfish'), E('🌊 ➕ 🐴', 'Seahorse', 'sea horse'), E('👂 ➕ 💍', 'Earring', 'ear ring', 'earrings'), E('🖐️ ➕ 👜', 'Handbag', 'hand bag'), E('🏠 ➕ 🌱', 'Houseplant', 'house plant'),
  EP('🦁👑', 'Movie', 'The Lion King', 'lion king'), EP('🐠🔍', 'Movie', 'Finding Nemo'), EP('🦈🌊', 'Movie', 'Jaws'), EP('🚢🧊💔', 'Movie', 'Titanic', 'the titanic'), EP('🧸🤠🚀', 'Movie', 'Toy Story'),
  EP('🐀👨‍🍳', 'Movie', 'Ratatouille'), EP('🦖🏞️', 'Movie', 'Jurassic Park'), EP('⭐⚔️', 'Movie', 'Star Wars'), EP('🏠🎈🎈🎈', 'Movie', 'Up'), EP('👸❄️⛄', 'Movie', 'Frozen'),
  EP('🌧️🐱🐶', 'Saying', 'Raining cats and dogs', 'its raining cats and dogs', 'it\'s raining cats and dogs'), EP('🐘🛋️', 'Saying', 'Elephant in the room', 'the elephant in the room'), EP('⏰✈️', 'Saying', 'Time flies'),
  EP('🐦🐦🪨', 'Saying', 'Two birds with one stone', 'kill two birds with one stone', 'two birds one stone', '2 birds 1 stone'), EP('🧠🌩️', 'One word', 'Brainstorm', 'brain storm'), EP('🌙🚶', 'One word', 'Moonwalk', 'moon walk'),
  EP('🍎👁️', 'Saying', 'Apple of my eye', 'the apple of my eye', 'apple of your eye'), EP('🔥🚒', 'Two words', 'Fire truck', 'firetruck', 'fire engine'), EP('💤👸', 'Fairy tale', 'Sleeping Beauty'), EP('🐺🌕', 'Creature', 'Werewolf', 'were wolf'),
  AN('PIZZA', 'a food'), AN('GUITAR', 'an instrument'), AN('DOLPHIN', 'an animal'), AN('VOLCANO', 'in nature'), AN('BIRTHDAY', 'a celebration'), AN('SANDWICH', 'a food'), AN('ELEPHANT', 'an animal'),
  AN('PYRAMID', 'a landmark'), AN('KITCHEN', 'a room'), AN('BLANKET', 'on a bed'), AN('PENGUIN', 'an animal'), AN('MUSTARD', 'on a hot dog'), AN('TORNADO', 'weather'), AN('LIBRARY', 'a place'),
  AN('POPCORN', 'a snack'), AN('DIAMOND', 'a gem'), AN('SOCCER', 'a sport'), AN('CAMPFIRE', 'outdoors'), AN('UMBRELLA', 'for rain'), AN('BACKPACK', 'for school'),
  SA('KEN TUCK HE', 'Kentucky'), SA('PEN SILL', 'Pencil'), SA('HAM BURR GURR', 'Hamburger'), SA('TUBE OR KNOT<br>TWO BEE', 'To be or not to be'),
  SA('AWE STRAY LEE UH', 'Australia'), SA('GNOME ATTER WATT', 'No matter what'), SA('MUSH RUM', 'Mushroom', 'mushrooms'),
  SA('ISLE OF VIEW', 'I love you'), SA('PEA NUT BUDDER<br>ANNE JELLY', 'Peanut butter and jelly', 'peanut butter & jelly', 'pb and j', 'pbj'), SA('HOLE EEK OW', 'Holy cow'), SA('MAY DINN<br>CHAI NAH', 'Made in China'),
  SA('SUM WEAR OH VERDE<br>RAIN BEAU', 'Somewhere over the rainbow'), SA('HAPPY BIRD DAY<br>TWO EWE', 'Happy birthday to you', 'happy birthday'), SA('TEA WRECKS', 'T. rex', 't rex', 'trex', 'tyrannosaurus rex', 't-rex'),
  SA('PLEA STUMP<br>EAT CHEW', 'Pleased to meet you', 'please to meet you'), SA('CHEWS DAY', 'Tuesday'), SA('GRAY TMINDS<br>THIN CALLOW HIKE', 'Great minds think alike'),
  SA('LEMON EIGHT', 'Lemonade'), SA('MACK A RONY<br>ANN CHEESE', 'Macaroni and cheese', 'mac and cheese', 'macaroni & cheese', 'mac n cheese'), SA('APE EASE<br>UH CAKE', 'A piece of cake', 'piece of cake'),
  SA('BUCK ALL UP', 'Buckle up'), SA('KNOT MY<br>PROB LIMB', 'Not my problem'), SA('BREAK FUSSED<br>INN BED', 'Breakfast in bed'), SA('EYE SCREAM<br>SUN DAY', 'Ice cream sundae', 'icecream sundae', 'ice cream sunday'),
  SA('SHOCK LIT<br>CHIP COOK EASE', 'Chocolate chip cookies', 'chocolate chip cookie'), SA('GOOD KNIGHT<br>SLEEP TIE TEA', 'Good night sleep tight', 'goodnight sleep tight'),
  MP('🦒', 'blur', 'Giraffe'), MP('🍍', 'zoom', 'Pineapple'), MP('🚁', 'blur', 'Helicopter', 'chopper'), MP('🦀', 'zoom', 'Crab'), MP('🦉', 'blur', 'Owl'), MP('🚜', 'zoom', 'Tractor'), MP('🍩', 'blur', 'Donut', 'doughnut'),
  MP('🎻', 'zoom', 'Violin', 'fiddle'), MP('🦓', 'blur', 'Zebra'), MP('🌵', 'zoom', 'Cactus'), MP('🛴', 'blur', 'Scooter'), MP('🦜', 'zoom', 'Parrot'), MP('🍓', 'blur', 'Strawberry'), MP('⛵', 'zoom', 'Sailboat', 'boat', 'sail boat', 'yacht'),
  MP('🐙', 'blur', 'Octopus'), MP('🥨', 'zoom', 'Pretzel'), MP('🚂', 'blur', 'Train', 'locomotive', 'steam train'), MP('🦔', 'zoom', 'Hedgehog', 'porcupine'), MP('🍉', 'blur', 'Watermelon'), MP('🧲', 'zoom', 'Magnet'),
  MP('🪁', 'blur', 'Kite'), MP('🐢', 'zoom', 'Turtle', 'tortoise'), MP('🔭', 'blur', 'Telescope'), MP('🥁', 'zoom', 'Drum', 'drums'), MP('🦩', 'blur', 'Flamingo'), MP('🛶', 'zoom', 'Canoe', 'kayak'),
  E('🐍 ➕ 👀', 'Snake eyes'), E('🧊 ➕ 🍦', 'Ice cream', 'icecream'), E('🌙 ➕ 💡', 'Moonlight', 'moon light'), E('🍞 ➕ 🏆', 'Breadwinner', 'bread winner'), E('🔑 ➕ 🪵', 'Keyboard', 'key board'),
  // 5 Dec, content depth run
  E('🍯 ➕ 🐝', 'Honeybee'), E('🔥 ➕ 🏠', 'Firehouse'), E('🐶 ➕ 🏠', 'Doghouse'), E('🌳 ➕ 🏠', 'Treehouse'),
  E('🐦 ➕ 🏠', 'Birdhouse'), E('💡 ➕ 🏠', 'Lighthouse'), E('❄️ ➕ ⚽', 'Snowball'), E('❄️ ➕ 👨', 'Snowman'),
  E('🐉 ➕ 🪰', 'Dragonfly'), E('🗡️ ➕ 🐟', 'Swordfish'), E('🚀 ➕ 🚢', 'Rocket ship'), E('🧺 ➕ ⚽', 'Basketball'),
  E('👁️ ➕ ⚽', 'Eyeball'), E('🍖 ➕ ⚽', 'Meatball'), E('🌧️ ➕ 🧥', 'Raincoat'), E('🌧️ ➕ 💧', 'Raindrop'),
  E('☀️ ➕ 👓', 'Sunglasses'), E('☀️ ➕ 🔥', 'Sunburn'), E('🦷 ➕ 🪥', 'Toothbrush'), E('🦷 ➕ 🧚', 'Tooth fairy'),
  E('🥜 ➕ 🧈', 'Peanut butter'), E('🍎 ➕ 🥧', 'Apple pie'), E('🐻 ➕ 🤗', 'Bear hug'), E('🔑 ➕ ⛓️', 'Keychain'),
  E('🖐️ ➕ 🫨', 'Handshake'), E('🌊 ➕ 🦁', 'Sea lion'), E('🐅 ➕ 🦈', 'Tiger shark'), E('🐂 ➕ 🐸', 'Bullfrog'),
  E('🥚 ➕ 🐚', 'Eggshell'), E('💧 ➕ 🍂', 'Waterfall'),
  E('🔥 ➕ 🧨', 'Firecracker'), E('🧀 ➕ 🍰', 'Cheesecake'), E('🍳 ➕ 🍰', 'Pancake'), E('🧠 ➕ 🌊', 'Brainwave'),
  AN('BANANA', 'a food'), AN('COOKIE', 'a food'), AN('NOODLES', 'a food'), AN('AVOCADO', 'a food'),
  AN('LASAGNA', 'a food'), AN('BROCCOLI', 'a food'), AN('SPAGHETTI', 'a food'),
  AN('CHOCOLATE', 'a food'), AN('KANGAROO', 'an animal'), 
  AN('HAMSTER', 'an animal'), AN('LEOPARD', 'an animal'), AN('PELICAN', 'an animal'), AN('RACCOON', 'an animal'), AN('GORILLA', 'an animal'),
  AN('CHEETAH', 'an animal'), AN('SQUIRREL', 'an animal'), AN('CROCODILE', 'an animal'), AN('TRUMPET', 'an instrument'),
  AN('UKULELE', 'an instrument'), AN('AIRPORT', 'a place'), AN('HOSPITAL', 'a place'), AN('MUSEUM', 'a place'), AN('STADIUM', 'a place'),
  AN('ISLAND', 'a place'), AN('DESERT', 'a place'), AN('JUNGLE', 'a place'), AN('CASTLE', 'a place'), AN('PILLOW', 'something in a house'),
  AN('MIRROR', 'something in a house'), AN('CURTAIN', 'something in a house'), AN('TOASTER', 'something in a house'), AN('LAUNDRY', 'something in a house'), AN('BATHTUB', 'something in a house'),
  AN('STAIRCASE', 'something in a house'), AN('TENNIS', 'a sport'), AN('HOCKEY', 'a sport'), AN('BASEBALL', 'a sport'),
  AN('SWIMMING', 'a sport'), AN('ARCHERY', 'a sport'), AN('BOWLING', 'a sport'), AN('TEACHER', 'a job'), AN('DENTIST', 'a job'),
  AN('PLUMBER', 'a job'), AN('FARMER', 'a job'), AN('PAINTER', 'a job'), AN('ASTRONAUT', 'a job'), AN('THUNDER', 'weather'),
  AN('BLIZZARD', 'weather'), AN('SUNSHINE', 'weather'), AN('LIGHTNING', 'weather'), AN('BICYCLE', 'a thing'),
  AN('CAMERA', 'a thing'), AN('LANTERN', 'a thing'), AN('PUZZLE', 'a thing'), AN('TREASURE', 'a thing'), AN('SUITCASE', 'a thing'),
  AN('ROCKET', 'a thing'), AN('BALLOON', 'a thing'),
  SA('SAND TACK LAWS', 'Santa Claus'),
  SA('AISLE HOE SHOE', 'I\'ll show you'),
  SA('SUE PURR MARK IT', 'Supermarket'), SA('HOLLOW WEAN', 'Halloween'),
  SA('WASH SHIN<br>MASH SHEEN', 'Washing machine'),
  SA('LAY TEA BUG', 'Ladybug'), SA('CAT TURF PILL HER', 'Caterpillar'),
  SA('SPY DOOR WEB', 'Spider web'), SA('FOUR TUNE COOK KEY', 'Fortune cookie'),
  SA('MOW TORSO EYE KILL', 'Motorcycle'), 
  SA('SIP PURR', 'Zipper'), 
  SA('PIZZA DELI VERY', 'Pizza delivery'), SA('WONDER FULL WHIRLED', 'Wonderful world'),
  SA('HAPPILY EVE RAFTER', 'Happily ever after'), SA('NEVER MINED', 'Never mind', 'nevermind'),
  SA('SEA YULE ATE HER<br>ALLEY GATE HER', 'See you later, alligator', 'see you later alligator', 'see ya later alligator'), 
  SA('PRINTS CHARM MING', 'Prince Charming'), SA('BAY BEE SIT HER', 'Babysitter', 'baby sitter'),
  SA('RUB BURR DUCK KEY', 'Rubber ducky', 'rubber duckie', 'rubber duck'),
  
  SA('PARA CHEW T', 'Parachute'),
  SA('SNOW BORE DING', 'Snowboarding'), 
  SA('TOUCH TOWN', 'Touchdown'), SA('HAIR PLAIN', 'Airplane'),
  SA('SON DAY MOURNING', 'Sunday morning'), SA('TREASURE CHESS T', 'Treasure chest'),
  SA('PIE RAT SHIP', 'Pirate ship'),
  // 5 Dec late, second depth pass
  L(over('COVER', 'COP'), 'Undercover cop', 'under cover cop'), L(over('GET', 'IT'), 'Get over it'),
  L(over('PRESSURE', 'WORKING'), 'Working under pressure', 'under pressure'), L(over('CONTROL', 'EVERYTHING'), 'Everything under control', 'everything is under control', 'everythings under control'), L(over('THE STARS', 'SLEEPING'), 'Sleeping under the stars'),
  L(over('WATER', 'SWIMMING'), 'Swimming underwater', 'swimming under water'), L(over('JUMP', 'THE MOON'), 'Jump over the moon', 'jumped over the moon'), L(over('THE BRIDGE', 'WATER'), 'Water under the bridge'),
  L(over('BEND', 'BACKWARDS'), 'Bend over backwards', 'bending over backwards', 'bend over backward'), L('<span class="rb-vert">P<br>O<br>U<br>R</span>', 'Downpour', 'down pour'), 
  L('<span class="rb-vert">S<br>I<br>T</span>', 'Sit down', 'sitdown'), L('<span class="rb-big">LOOK KOOL</span>', 'Look both ways'),
  L('<span class="rb-big">NAFISH NAFISH</span>', 'Tuna fish', 'tuna', 'two na fish'), L('<span class="rb-big">YYY MEN</span>', 'Three wise men', '3 wise men', 'wise men'), L('<span class="rb-big">XQQQME</span>', 'Excuse me'),
  L('<span class="rb-big">ME QUIT</span>', 'Quit following me', 'stop following me'), L('<span class="rb-big">TOMORROW DAY</span>', 'The day after tomorrow', 'day after tomorrow'), L('<span class="rb-big">T_RN</span>', 'No U-turn', 'no u turn', 'no uturn'),
  L('<span class="rb-big">MOMANON</span>', 'Man in the moon', 'the man in the moon'), L('<span class="rb-big">DO12"OR</span>', 'A foot in the door', 'foot in the door'), L('<span class="rb-big">NEFRIENDED</span>', 'Friend in need', 'a friend in need'),
  L('<span class="rb-tiny">PRINT</span>', 'Small print', 'fine print', 'the small print'),
  L('<span class="rb-huge">FOOT</span>', 'Bigfoot', 'big foot'), L('<span class="rb-huge">TOP</span>', 'Big top', 'the big top'), L('<span class="rb-huge">APPLE</span>', 'Big Apple', 'the big apple'),
  L('<div class="rb-top">HAT</div>', 'Top hat'),
  L('<div class="rb-top">FIVE</div>', 'High five'), 
  
  L('<span class="rb-big"><b class="rb-blue">WHALE</b></span>', 'Blue whale'), L('<span class="rb-big"><b class="rb-blue">FEELING</b></span>', 'Feeling blue'), 
  L('<span class="rb-big">DRAY</span>', 'Backyard', 'back yard'), L('<span class="rb-big">ENOB</span>', 'Backbone', 'back bone'),
  L('<span class="rb-big">TROUBLE TROUBLE</span>', 'Double trouble'),
  L('<span class="rb-big">VISION VISION</span>', 'Double vision'), L('<span class="rb-big">ANGLE ANGLE ANGLE</span>', 'Triangle'),
  L('<span class="rb-big">HE\'S HIMSELF</span>', 'He\'s beside himself', 'he is beside himself', 'beside himself'), L('<span class="rb-big">NEC<b>PAIN</b>K</span>', 'Pain in the neck', 'a pain in the neck'),
  L('<span class="rb-big" style="font-size:.7em;white-space:nowrap">CLOUD CLOUD CLOUD<br>CLOUD CLOUD CLOUD<br>CLOUD CLOUD CLOUD</span>', 'On cloud nine', 'cloud nine', 'cloud 9', 'on cloud 9'),
  L('<span class="rb-big" style="color:#e8423a">TOWN</span>', 'Paint the town red', 'painting the town red', 'painted the town red'),
  L(over('HANDS HANDS HANDS', 'DECK'), 'All hands on deck', 'hands on deck'), L('<span class="rb-big">SK<b>PIE</b>Y</span>', 'Pie in the sky'),
  L('<span class="rb-big">HO1LE</span>', 'Hole in one', 'hole in 1'), L('<span class="rb-tiny">LATE LATE</span>', 'Too little too late', 'too little, too late'),
  L('<span class="rb-big" style="border:6px solid currentColor;padding:0 .3em">MEAL</span>', 'Square meal', 'a square meal'),
  L('<span class="rb-big">HE&nbsp;&nbsp;&nbsp;&nbsp;ART</span>', 'Broken heart', 'a broken heart', 'heartbreak'), L('<span class="rb-big">FEELNIGS</span>', 'Mixed feelings'),
  L('<span class="rb-big">SPELING</span>', 'Bad spelling', 'misspelling', 'spelling mistake'), L('<span class="rb-big">MCE MCE MCE</span>', 'Three blind mice', '3 blind mice'),
  L('<span class="rb-big" style="display:inline-block;transform:rotate(90deg)">KICK</span>', 'Sidekick', 'side kick'),
  
  SA('ACHE OLD SHOW HER', 'A cold shower', 'cold shower'), SA('THUMB OWN AH LEES AH', 'The Mona Lisa', 'mona lisa'),
  SA('FOUGHT TOE GRAPH', 'Photograph'), SA('CANNED HE CAIN', 'Candy cane'),
  SA('TREE SHORE ISLE AND', 'Treasure island'), SA('JIN GULL BELLS', 'Jingle bells'),
  SA('HIDE ANNE SEEK', 'Hide and seek', 'hide & seek'), SA('TICK TACK TOW', 'Tic tac toe', 'tic-tac-toe'),
  SA('MERRY GOAL ROUND', 'Merry-go-round', 'merry go round'), SA('FAIR EAST WHEEL', 'Ferris wheel'),
  SA('BUB BULL GUM', 'Bubble gum', 'bubblegum'), SA('POP SICK HULL', 'Popsicle'),
  SA('SUE PURR HE ROW', 'Superhero', 'super hero'), SA('DINE OH SORE', 'Dinosaur'),
  SA('ROLL HER COAST HER', 'Roller coaster', 'rollercoaster'), SA('KNIGHT MAYOR', 'Nightmare'),
  SA('TOW TALLY AWE SUM', 'Totally awesome'), 
  SA('GRAND MASK COOK EASE', 'Grandma\'s cookies', 'grandmas cookies'), SA('SLEEP HOVER', 'Sleepover', 'sleep over'),
  SA('WHY FIE PASS WORD', 'Wi-Fi password', 'wifi password'), SA('TELL A VISION', 'Television'),
  SA('HOT CHALK LIT', 'Hot chocolate'), SA('SNOW BAWL FIGHT', 'Snowball fight'),
  SA('FRENCH FRIGHTS', 'French fries'), SA('BEE HIVE YORE SELF', 'Behave yourself'),
  SA('EYE MISS SHOE', 'I miss you'), SA('AWE TOE MAT TICK', 'Automatic'),
  SA('PLAY GROWN D', 'Playground'), SA('LIE BRAIRIE CARD', 'Library card'),
  SA('SIGH ANTS FAIR', 'Science fair'),
];
export const TIMES = { ready: 2500, solve: 40000, reveal: 7000 };
export const FULL_MS = 10000, MAX_WRONG = 3;   // 19 Dec review picks: full points in the first 10 s; three wrong guesses a puzzle
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const norm = t => String(t || '').toLowerCase().normalize('NFKD').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
// 24 Dec: a thumb slip cost one of the three guesses ("once upon a tme"), and so did an answer one word short. Now one slip in
// a word of 7 letters or more counts as right (two from 14), and so do a plural and a missing "the". "Close" costs no guess.
const small = t => norm(String(t || '').toLowerCase().replace(/\b(the|a|an|my|your|of)\b/g, ' '));
function slips(a, b, max) {   // letters missed, added, wrong or two swapped
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Other everyday names for a few pictures and phrases.
const ALSO = { Firehouse: ['fire station'], Doghouse: ['kennel'], 'Rocket ship': ['spaceship', 'rocket'], Airplane: ['aeroplane'], 'Long underwear': ['long johns'], Scooter: ['moped'], Honeybee: ['bee'], Sailboat: ['sailing boat'], 'Fire truck': ['fire engine'], Drum: ['snare drum'], Donut: ['donuts', 'doughnuts'], 'Man overboard': ['overboard'], 'Sleeping under the stars': ['sleep under the stars'], 'Reading between the lines': ['reading in between the lines'], 'Working under pressure': ['work under pressure'], 'Growing pains': ['growing pain'], 'Mixed feelings': ['mixed emotions'], 'Broken heart': ['heartbroken'] };
const ways = p => [p.a, ...(p.alt || []), ...(ALSO[p.a] || [])];
export function judge(p, text) {
  const n = norm(text), m = small(text); if (!n) return 'no';
  if (ways(p).some(x => { const a = norm(x), b = small(x); return n === a || (m && m === b) || (a.length > 3 && (n === a + 's' || a === n + 's')); })) return 'right';
  // Another puzzle's answer is a real answer, not a slip ("sea lion" for "sea line").
  const other = PUZZLES.some(q => q !== p && norm(q.a) === n);
  if (!other && ways(p).some(x => { const a = norm(x), max = a.length >= 14 ? 2 : a.length >= 7 ? 1 : 0; return max && slips(n, a, max) <= max; })) return 'right';
  // Close: one slip in a shorter word, or most of a longer phrase.
  if (!other && norm(p.a).length >= 4 && norm(p.a).length < 7 && n.length > 3 && p.k !== 'anagram' && slips(n, norm(p.a), 1) <= 1) return 'close';
  const cut = t => String(t).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(w => w.length > 2 && !['the', 'and', 'you', 'your'].includes(w)), want = cut(p.a), got = cut(text);
  return want.length > 1 && want.filter(w => got.includes(w)).length >= Math.max(1, Math.ceil(want.length / 2)) && want.length <= 5 ? 'close' : 'no';
}
export const isRight = (p, text) => judge(p, text) === 'right';
// The hint: first letter of each word, the rest as blanks.
const hint = a => a.split(' ').map(w => w[0] + w.slice(1).replace(/[A-Za-z0-9]/g, '_')).join('   ');

// A puzzle's family: the shared part of its answer (house, ball, small, under…), so a game never deals two alike.
const STEMS = ['house', 'ball', 'rain', 'sun', 'fire', 'fly', 'fish', 'cake', 'honey', 'tooth', 'key', 'moon', 'snow', 'small', 'big',
  'top', 'high', 'blue', 'back', 'double', 'tri', 'down', 'under', 'over', 'cookie', 'treasure', 'ice', 'lemon', 'alligator', 'water',
  'star', 'egg', 'sea', 'apple', 'time', 'sleep', 'night', 'chocolate', 'pizza', 'split', 'light', 'bread', 'cheese', 'butter', 'birthday'];
export const family = p => { const w = String(p.a).toLowerCase().replace(/[^a-z ]/g, '').split(' '); return STEMS.filter(t => w.some(x => x.startsWith(t) || (x.length > t.length + 2 && x.endsWith(t)))); };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const seen = new Set(prev?.seen || []);
  const want = { pics: p => p.pic, words: p => p.k === 'rebus', anagram: p => p.k === 'anagram', sound: p => p.k === 'sound', emoji: p => p.k === 'emoji' }[opts.kind] || (() => true);
  let pool = PUZZLES.map((_, i) => i).filter(i => want(PUZZLES[i]));
  const n = opts.short ? 5 : opts.long ? 12 : 8;
  // the least recently shown first: everything this TV hasn't shown, then the oldest
  pool = freshFirst(pool, prev?.seen, rnd); const fresh = pool.filter(i => !seen.has(i));
  pool = fresh.length >= n ? fresh : pool.slice(0, n * 3);
  // Deal one of each kind in turn, so a mixed game really is mixed.
  // Never two of one family in a game (C126): no Firehouse after Doghouse, no Small print after Small talk.
  const byKind = {}, said = new Set();
  shuffle(pool, rnd).forEach(i => { const a = norm(PUZZLES[i].a); if (said.has(a)) return; said.add(a); (byKind[PUZZLES[i].k] = byKind[PUZZLES[i].k] || []).push(i); });
  const kinds = shuffle(Object.keys(byKind), rnd), list = [], fams = new Set();
  for (let k = 0; list.length < n && kinds.some(x => byKind[x].length); k++) {
    const pile = byKind[kinds[k % kinds.length]];
    while (pile.length) { const i = pile.pop(), f = family(PUZZLES[i]); if (f.some(x => fams.has(x))) continue; f.forEach(x => fams.add(x)); list.push(i); break; }
  }
  if (list.length < n) pool.filter(i => !list.includes(i)).slice(0, n - list.length).forEach(i => list.push(i));   // a tiny filtered pool
  const s = { game: 'rebus', players: players.map(p => ({ pid: p.pid, name: p.name })), list, r: 0, round: 0, scores: {} };
  s.seen = remember(prev?.seen, s.list, PUZZLES.length);
  s.players.forEach(p => (s.scores[p.pid] = 0));
  twInit(s, opts, rnd, s.list.length, 200, { bar: 'solve it', jam: { name: 'Smudge', icon: '🖍️', verb: 'smudged', look: 'fog', what: 'Their puzzle is smudged for a few seconds.' } });   // no side bets (Tom, 14 Dec, flag 175): a bet is a tap away from a race
  ready(s, Date.now());
  return s;
}
const P = s => PUZZLES[s.list[Math.min(s.r, s.list.length - 1)]];
function ready(s, now) { s.solved = []; s.gained = {}; s.tries = {}; s.wrong = {}; s.near = {}; s.phase = 'ready'; s.round++; s.deadline = now + TIMES.ready; }
function reveal(s, now) {
  // The puzzle's own points went in as each player solved it; the twists are settled on top of those here.
  const extra = twSettle(s, Object.fromEntries(s.players.map(p => [p.pid, { right: s.solved.includes(p.pid), pts: s.gained[p.pid] || 0 }])));
  s.players.forEach(p => { if (extra[p.pid]) s.gained[p.pid] = (s.gained[p.pid] || 0) + extra[p.pid]; });
  (s.reel ||= []).push({ p: s.list[Math.min(s.r, s.list.length - 1)], got: s.solved.slice(), of: s.players.length, miss: Object.keys(s.wrong || {}).filter(p => !s.solved.includes(p)) });   // for the highlight reel
  s.phase = 'reveal'; s.round++; s.deadline = now + TIMES.reveal;
}

export function act(s, pid, a, now = Date.now()) {
  if (s.phase === 'solve' && s.scores[pid] !== undefined && twAct(s, pid, a, s.solved.includes(pid), now)) return s;
  if (!a || s.phase !== 'solve' || a.type !== 'guess' || s.scores[pid] === undefined || s.solved.includes(pid) || twFrozen(s, pid, now)) return s;
  if ((s.wrong?.[pid] || 0) >= MAX_WRONG) return s;
  s.tries[pid] = (s.tries[pid] || 0) + 1;
  const call = judge(P(s), a.text);
  s.near = { ...s.near, [pid]: call === 'close' };
  if (call === 'close') { s.miss = { pid, n: (s.miss?.n || 0) + 1 }; return s; }   // most of it: try again, no guess lost
  if (call === 'right') {
    const left = Math.min(1, Math.max(0, s.deadline - now) / TIMES.solve);   // capped: Relaxed or Timers Off stretch the deadline
    const pts = burnPts(worth(s), s.deadline - now);
    if (!s.solved.length) s.fastFirst = left > 0.82;   // solved in the first few seconds: the host teases them (2 Dec, Tom)
    twDone(s, pid); s.solved.push(pid); s.gained[pid] = pts; s.scores[pid] += pts; s.eventId = (s.eventId || 0) + 1;
    if (s.solved.length === s.players.length) reveal(s, now);
  } else {
    s.miss = { pid, n: (s.miss?.n || 0) + 1 }; s.wrong = s.wrong || {}; s.wrong[pid] = (s.wrong[pid] || 0) + 1;
    if (s.players.every(p => s.solved.includes(p.pid) || (s.wrong[p.pid] || 0) >= MAX_WRONG)) reveal(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') { s.phase = 'solve'; s.round++; s.start = now; s.deadline = now + TIMES.solve; twRound(s, s.r + 1, now); }
  else if (s.phase === 'solve') reveal(s, now);
  else if (s.phase === 'reveal') { s.r++; if (s.r >= s.list.length) { s.phase = 'over'; s.round++; s.deadline = 0; } else ready(s, now); }
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
// What a right answer is worth: 1,000 falling to 400 as the clock runs down, +200 for the first. The TV and phones show
// it counting down (Tom, 14 Dec, flag 177), from this same spec (js/ui.js burnPts).
// Full points for anyone right in the first FULL_MS, then the worth burns down (Tom, 19 Dec: review pick, so careful
// thinkers aren't beaten by milliseconds). The span is the time left when the burn starts.
const worth = s => `400,1000,${TIMES.solve - FULL_MS},${s.solved.length ? 0 : 200}`;
const hinted = (s, now) => s.phase === 'solve' && now - s.start > TIMES.solve / 2;
export function narration(s) {
  if (s.phase === 'ready') return s.r === 0 ? 'Brain Teasers! A different kind of puzzle every round. Type your answer. Faster is better.' : '';
  if (s.phase === 'solve') return `${twSayAsk(s)} ${P(s).ask}.`.trim();
  if (s.phase === 'reveal') return `${P(s).a}!${s.solved.length ? ` ${nameOf(s, s.solved[0])} got it first.` : ' Nobody got that one.'}`;
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');   // a line with a name is never recorded
  return '';
}
export function cue(s) {
  if (s.phase === 'ready') return { sound: 'join', wait: 500, title: s.r === 0 ? 'Brain Teasers' : `Puzzle ${s.r + 1}`, sub: s.r === 0 ? 'A new kind of puzzle every round' : '' };
  if (s.phase === 'solve') return { sound: 'whoosh', wait: 200 };
  if (s.phase === 'reveal') return { sound: 'drumroll', after: s.solved.length ? 'win' : 'lose', wait: 1300, react: s.solved.length ? 'cheer' : 'groan' };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) { return s.eventId && s.phase === 'solve' ? { id: s.eventId, sound: 'points', say: s.solved.length === 1 ? (s.fastFirst ? FAST[(s.r + s.eventId) % FAST.length] : `${nameOf(s, s.solved[0])} has it!`) : '' } : null; }
export const EXTRA_LINES = [];   // filled below
const FAST = ['Look at the overachiever!', 'Already? Show-off.', 'Somebody had their coffee this morning.', 'That was fast. Suspiciously fast.', 'Teacher\'s pet, right there.'];
// A wrong guess a person might make: another picture it could be, or a phrase that shares a word with the right one.
function nearMiss(v, rnd) {
  const mine = PUZZLES.find(p => p.a === v._answer && p.h === v.h); if (!mine) return null;
  const long = a => a.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3 && !['your', 'with', 'from', 'over', 'under'].includes(w)), words = long(mine.a);
  const near = PUZZLES.filter(p => norm(p.a) !== norm(mine.a) && (mine.k === 'blur' || mine.k === 'zoom' ? p.k === mine.k : p.k !== 'anagram' && long(p.a).some(w => words.includes(w))));
  return near.length ? any(near, rnd).a : null;
}
export function botAct(v, rnd = Math.random) {
  const tw = v.phase === 'solve' && !v.solved ? twBot(v.tw, rnd) : null; if (tw) return tw;
  if (v.tw?.frozenMs > 0 || v.phase !== 'solve' || v.solved || v.out || rnd() > 0.12) return null;
  if (knows(v, v.h, 0.55, rnd) || (v.hint && knows(v, v.h + '|hint', 0.5, rnd))) return { type: 'guess', text: v._answer };   // the hint helps some of them
  const guess = rnd() < 0.4 && !v.tries ? own(v, 'near|' + v.h, () => nearMiss(v, rnd)) : null;
  return guess ? { type: 'guess', text: guess } : null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r + 1, of: s.list.length, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), eventId: s.eventId || 0 };
  if (s.phase !== 'ready' && s.phase !== 'over') { v.h = P(s).h; v.ask = P(s).ask; v.start = s.start; v.solved = s.solved.map(p => ({ name: nameOf(s, p), pts: s.gained[p] })); v.total = s.players.length; v.hint = hinted(s, now) ? hint(P(s).a) : null; v.misses = s.miss?.n || 0; }
  if (s.phase === 'solve') v.worth = worth(s);
  if (s.phase === 'reveal') v.answer = P(s).a;
  if (s.phase === 'solve' || s.phase === 'reveal') v.tw = twTv(s, now);
  return v;
}
export function phoneView(s, pid, now = Date.now()) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, score: s.scores[pid], solved: s.solved.includes(pid), gained: s.gained[pid] || 0, tries: s.tries[pid] || 0, out: (s.wrong?.[pid] || 0) >= MAX_WRONG, wrongLeft: MAX_WRONG - (s.wrong?.[pid] || 0), near: !!s.near?.[pid] };
  if (s.phase === 'solve') { v.h = P(s).h; v.ask = P(s).ask; v.start = s.start; v.hint = hinted(s, now) ? hint(P(s).a) : null; v.worth = worth(s); if (pid.startsWith('bot-')) v._answer = P(s).a; }
  if (s.phase === 'reveal') v.answer = P(s).a;
  if (s.phase === 'over') { const r = ranking(s); v.first = r[0].score === s.scores[pid] && r[0].score > 0; v.tied = v.first && topNames(r).length > 1; v.winLine = winnerLine(r); }
  if (s.phase === 'solve' || s.phase === 'reveal') v.tw = twPhone(s, pid, now, s.solved.includes(pid) || s.phase === 'reveal');
  return v;
}

// Somebody solved it: their name bursts onto the TV with the points, bigger for the first (carried over from Sketch
// Sprint's flag 163, 14 Dec). High on the screen so the puzzle stays in view; never the answer.
let gotSeen = '';
function gotBurst(v) {
  const n = v.solved?.length || 0, k = `${v.r}:${n}`; if (k === gotSeen) return; const was = gotSeen; gotSeen = k;
  if (!n || !was.startsWith(v.r + ':')) return;
  const g = v.solved[n - 1], first = n === 1, t = document.createElement('div'); t.className = 'gotfly ddgot' + (first ? ' first' : '');
  t.innerHTML = `<small>${first ? 'First to get it!' : 'Got it!'}</small><b>${esc(g.name)}</b><em>+${g.pts}</em>`;
  document.body.append(t); setTimeout(() => t.remove(), 2500);
  if (first) import('../sfx.js').then(m => setTimeout(() => m.play('cheer'), 350)).catch(() => {});
}
export function renderTV(v, el) {
  if (v.phase === 'solve') gotBurst(v);
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">Puzzle ${v.r} of ${v.of}</p>`;
  if (v.phase === 'ready') h += `<div class="rbbox"><span class="rb-big">?</span></div><div class="how"><h3>How to play</h3><ol><li>Every round is a different puzzle: a word picture, emoji, scrambled letters, a phrase to say out loud, or a mystery picture that slowly clears.</li><li>Type what it says on your phone. You get three wrong guesses a puzzle.</li><li>Right in the first 10 seconds scores full points; after that, faster scores more. A hint appears halfway through.</li></ol></div>`;
  const secs = Math.max(0, (Date.now() - (v.start || Date.now())) / 1000).toFixed(1);
  if (v.phase === 'solve' || v.phase === 'reveal') h += `<p class="rbask">${esc(v.ask || '')}</p><div class="rbbox ${v.phase === 'reveal' ? 'done' : ''}" style="--el:${secs}s">${v.h}</div>${v.phase === 'reveal' ? `<div class="rbanswer" data-beat="1">${esc(v.answer)}</div>` : `<p class="rbhint">${v.hint ? esc(v.hint) : '&nbsp;'}</p><p class="center rbclock"><span class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</span><span class="rbworth"><small>Worth</small><b data-burn="${v.worth}">${burnPts(v.worth, v.left * 1000).toLocaleString()}</b></span></p>`}${v.phase === 'reveal' ? `<div class="rborder" data-beat="2">${v.solved.length ? v.solved.map((x, i) => `<span style="--i:${i}"><i class="bface" data-face="${esc(x.name)}"></i><small>${['🥇', '🥈', '🥉'][i] || `#${i + 1}`} ${esc(x.name)}</small><b>+${x.pts}</b></span>`).join('') : '<p class="muted">Nobody solved this one</p>'}</div>` : `<div class="huntfound">${v.solved.map((x, i) => `<span data-pop="rb${v.r}-${i}" data-snd="none">${['🥇', '🥈', '🥉'][i] || '✅'} ${esc(x.name)}</span>`).join('')}</div>`}${twTvHtml(v.tw, v.phase === 'reveal')}${v.phase === 'solve' ? '<button class="btn ghost" data-host="next">Show the answer</button>' : '<button class="btn" data-host="next">Next puzzle</button>'}`;
  // The shared end screen draws the podium (review 8 Dec: the game's own sat hidden underneath and crowned one of a tie).
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel rb-${v.phase}">${h}</div>${scores}</div>`;
}
let wrongAt = 0;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = '';
  if (v.phase === 'ready') h = '<h2>Get ready…</h2>';
  else if (v.phase === 'solve') h = v.solved ? `<h2 class="win">Got it! +${v.gained}</h2>${twPhoneHtml(v.tw)}` : v.out ? `<h2>Out of guesses</h2><p class="say">Three misses on this one. Watch the TV for the answer.</p>${twPhoneHtml(v.tw)}` : `<p class="rbask">${esc(v.ask || '')}</p>${twPhoneHtml(v.tw)}<div class="rbbox small" style="--el:${Math.max(0, (Date.now() - (v.start || Date.now())) / 1000).toFixed(1)}s">${v.h}</div>${v.hint ? `<p class="rbhint">${esc(v.hint)}</p>` : ''}<form id="rf"><input id="ra" maxlength="50" autocomplete="off" autocapitalize="off" placeholder="${/what is it/i.test(v.ask || '') ? 'What is it?' : 'What does it say?'}" required><button class="btn">Guess <small class="rbworth">for <b data-burn="${v.worth}">${burnPts(v.worth, TIMES.solve - (Date.now() - (v.start || Date.now()))).toLocaleString()}</b></small></button></form>${v.tries && (v.near || Date.now() - wrongAt < 2500) ? `<p class="${v.near ? 'win' : 'lose'}">${v.near ? 'So close! Check the spelling, or say the whole thing.' : 'Not that. Try again!'}</p>` : ''}`;
  else if (v.phase === 'reveal') h = `<h2 class="${v.solved ? 'win' : ''}">${esc(v.answer)}</h2><p class="say">${v.solved ? `+${v.gained}` : v.gained < 0 ? `${v.gained}` : 'Next time!'}</p>${(v.tw?.mine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}`;
  else if (v.phase === 'over') h = `<h2 class="${v.first ? 'win' : ''}">${v.first ? (v.tied ? 'Tied for first!' : 'You won!') : esc(v.winLine || 'Thanks for playing!')}</h2>`;
  el.innerHTML = h + `<p class="muted small">Score: ${v.score.toLocaleString()}</p>`;
  const f = el.querySelector('#rf');
  twBind(el, send, () => renderPhone(v, el, send));
  if (f && twFrozenLeft(v.tw) > 0) f.querySelectorAll('input,button').forEach(x => (x.disabled = true));
  if (f) { f.querySelector('input').focus(); f.onsubmit = e => { e.preventDefault(); const t = f.querySelector('input').value.trim(); if (t) { wrongAt = Date.now(); send({ type: 'guess', text: t }); f.querySelector('input').value = ''; } }; }
}
// The bar at the top of the phone (DESIGN rule 7).
export function phoneHelp(v) {
  if (v.phase === 'solve') return v.solved ? { wait: true } : (v.out ? { wait: true, now: 'Out of guesses. Watch for the answer.' } : { now: `Type what the puzzle says. ${v.wrongLeft} wrong ${v.wrongLeft === 1 ? 'guess' : 'guesses'} left.` });
  return v.phase === 'ready' || v.phase === 'reveal' ? { wait: true } : null;
}
meta.options = [{ id: 'kind', name: 'Puzzles', choices: [['mix', 'a bit of everything'], ['pics', 'pictures only (kids)'], ['words', 'word pictures'], ['emoji', 'emoji phrases'], ['anagram', 'anagrams'], ['sound', 'say it out loud']] }];
EXTRA_LINES.push(...FAST);

// The highlight reel (js/reel.js): the puzzle nobody cracked, then the one the fewest did.
export function reelPicks(s) {
  const all = (s.reel || []).filter(x => x.of > 1), one = all.filter(x => x.got.length && x.got.length < x.of).sort((a, b) => a.got.length - b.got.length)[0], none = all.find(x => !x.got.length);
  return [none && { kind: 'none', ...none }, one && { kind: 'one', ...one }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => { const z = PUZZLES[x.p]; return x.kind === 'none'
    ? quote({ kick: 'Nobody cracked this one', ask: z.ask, text: z.a, mid: 'It was right there', crowd: x.miss.map(N), mood: 'sad', foot: x.miss.length ? 'They tried' : '' })
    : quote({ kick: x.got.length === 1 ? `Only ${N(x.got[0])} cracked it` : 'The hardest one anyone cracked', ask: z.ask, text: z.a, mid: 'Solved!', crowd: x.got.map(N), foot: `${x.got.length} of ${x.of} got it`, end: 'cheer' }); });
}
