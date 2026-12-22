# Sound effects and music to replace

Every sound today is synthesized in `js/sfx.js`. Each row is one recorded file to generate; the name is the one the code already uses, so a file named `<name>.mp3` in `audio/sfx/` can replace it directly. "Uses" is how many places in the code play it.

## Effects
| Name | Uses | What it is for | Prompt to generate |
|---|---|---|---|
| logo | 1 | The logo intro when the screen first opens | Playful cartoon sting: a soft springy couch thud and two cushion bounces, then a bright party horn with a confetti pop and a short happy brass button, about 2.5 seconds, no voice |
| join | 56 | A player joins; a new phase starts | Short bright two-note chime, friendly, like a doorbell ding for a game show, under 1 second |
| win | 53 | A win or a correct result | Short triumphant brass sting with sparkle, game show winner, about 1.5 seconds |
| vote | 40 | Voting or a question phase opens | Short suspenseful rising synth whoosh into a soft hit, about 1 second |
| drumroll | 33 | Before a reveal | Snare drumroll building for 2 seconds ending in a cymbal crash |
| safe | 15 | Good news, nobody lost | Gentle warm harp glissando upward, relief, about 1.5 seconds |
| stamp | 10 | A result stamped on screen | Heavy rubber stamp thud on paper, single hit |
| tick | 9 | Last ten seconds of a clock | Single dry clock tick, wooden, very short |
| death | 9 | Someone is out; a bomb goes off | Low dramatic orchestral hit with a short falling tail, cartoonish not scary, about 1.5 seconds |
| lose | 7 | A loss or wrong answer | Comedic descending trombone "wah wah", about 1.5 seconds |
| gasp | 6 | Crowd reaction to a shock | Small studio audience gasping in surprise, 1 second |
| groan | 4 | Crowd reaction to bad luck | Small studio audience groaning "ohhh" in sympathy, 1.5 seconds |
| cheer | 3 | Crowd reaction to a win | Small studio audience cheering and clapping, 3 seconds, fades out |
| laugh | 1 | Crowd reaction to a joke | Small studio audience laughing warmly, 2 seconds |
| night | 4 | Night falls (night games) | Soft wind, a distant owl hoot and a low drone, 3 seconds |
| dawn | 3 | Morning comes (night games) | A rooster crow with gentle morning birdsong, 2.5 seconds |
| whoosh | 3 | Something flies across the screen | Quick airy whoosh, left to right, under half a second |
| pop | 3 | Items pop onto the screen | Soft cartoon bubble pop, very short |
| cup-shake | 1 | GOAT Toss: the cup is shaken before a toss | Small wooden game pieces rattling in a leather dice cup, quick shake, under 1 second |
| thud | 1 | GOAT Toss: a goat bounces on the table | Small wooden toy knocking once on a wooden table, dry single hit, very short |
| bleat | 1 | GOAT Toss: a goat lands | Single short goat bleat, friendly cartoonish baa, under 1 second |
| ice-crack | 1 | Thin Ice: an overloaded floe cracks | A thick sheet of lake ice cracking sharply in two with a short creak, then a small splash, cartoonish not scary, about 1 second, no voice |
| ice-splash | 1 | Thin Ice: skaters go in the water (second take, so two cracks in a row differ) | A quick ice snap followed by a big comic splash and a few drips, about 1 second, no voice |
| fanfare | 3 | Final round, the winner revealed | Short royal trumpet fanfare, bright, 2 seconds |
| boom | 2 | A to Boom: the bomb goes off on someone | A big punchy cartoon bomb explosion: a sharp blast, a deep boom and a short rumbling tail with a little debris clatter, fun not scary, about 1.5 seconds, no voice |
| flicker | 2 | Flicker Phrase: each letter tile lighting up (its own sound in place of a bell ding) | A neon sign tube striking on: two or three quick electrical clicks, then a warm low hum and a soft bright glow tone, no bell, under 1 second, no voice |
| board-ding | 1 | Word games: a big find lands | A loud bright game-show answer-board ding: a big bell chime with a punchy flip clack underneath, triumphant, about 1 second, no voice |
| points | 2 | Points landing on a phone | Quick ascending coin-collect sparkle, under 1 second |
| lockin | 2 | An answer locked in | Soft satisfying click with a tiny chime, very short |

## Game-specific effects
| Name | Uses | What it is for | Prompt to generate |
|---|---|---|---|
| pp-frog | 1 | Pattern Parrot: the frog pad | One short friendly frog croak, "ribbit", clean and close, under 0.4 seconds, no music |
| pp-duck | 1 | Pattern Parrot: the duck pad | One short duck quack, bright and clear, under 0.4 seconds, no music |
| pp-owl | 1 | Pattern Parrot: the owl pad | A soft two-note owl hoot, "hoo-hoo", warm, under 0.45 seconds, no music |
| pp-cow | 1 | Pattern Parrot: the cow pad | One short low cow moo, friendly, under 0.45 seconds, no music |
| pp-pig | 1 | Pattern Parrot: the pig pad | One short pig oink, cheerful, under 0.4 seconds, no music |
| pp-cat | 1 | Pattern Parrot: the cat pad | One short cat meow, sweet and clear, under 0.4 seconds, no music |
| gavel | 1 | Going Once: a lot is sold | A wooden auction gavel banging twice on a block, sharp and dry, 1 second |
| coins | 2 | Gold Rush: gold found | A handful of gold coins pouring and jingling into a pile, bright, 1.5 seconds |
| chest | 1 | Gold Rush: chests appear | A heavy wooden treasure chest lid creaking open with a soft magical shimmer, 2 seconds |
| buzzer | 3 | A wrong answer | A short low game-show wrong-answer buzzer, single hit, under 1 second |
| scribble | 1 | Doodle Dash: drawing starts | A pencil scribbling quickly on paper, 1.5 seconds |
| heartbreak | 1 | Last One Standing: a life is lost | A short cartoon glass crack with a sad descending two-note tone, 1 second |
| swoosh-steal | 1 | Gold Rush: someone is robbed | A quick cartoon swipe whoosh followed by a cheeky cash-register ding, 1 second |
| splat | 1 | Rock Paper Showdown: throws land | Three quick hand slaps on a table in a row, 1 second |
| bluff-reveal | 1 | Nice Try: a fact is revealed (its own reveal sound, check 3) | A rubber stamp thumping onto a paper case file, then a short low upright-bass pluck, about 0.8 seconds, no voice |
| bluff-points | 1 | Nice Try: points land (its own points sound) | A few coins sliding into a paper envelope with a soft paper rustle, under 1 second, no voice |
| funny-reveal | 1 | Fill in the Funny: the funniest answer lands (its own reveal sound, check 3) | A quick felt-pen scribble on paper ending in a bright cartoon boing and a light snare rimshot, about 1 second, no voice |
| funny-points | 1 | Fill in the Funny: points land (its own points sound) | A soft ink stamp tap followed by a short bright rising xylophone run, under 1 second, no voice |
| faker-reveal | 1 | Odd Hand Out: the odd one is named (its own reveal sound, check 3) | A single plucked double-bass note under a crisp finger snap and a short sly clarinet trill, about 1 second, no voice |
| faker-points | 1 | Odd Hand Out: points land (its own points sound) | Two quick hand claps and a soft warm chime, under 1 second, no voice |
| bowl-reveal | 1 | Name Jar: a turn or round result (its own reveal sound, check 3) | A glass jar lid unscrewing and popping off, then a bright glass clink, about 0.8 seconds, no voice |
| bowl-points | 1 | Name Jar: points land (its own points sound) | Folded paper slips dropping into a glass jar with a soft clink, under 1 second, no voice |
| sketch-reveal | 1 | Sketch Telephone: a chain card is shown (its own reveal sound, check 3) | A fast pencil swoosh across paper and a crisp sketchbook page flip, about 0.8 seconds, no voice |
| sketch-points | 1 | Sketch Telephone: hearts land (its own points sound) | A felt-tip marker squeak and a bright single harp pluck, under 1 second, no voice |
| crowd-reveal | 1 | Crowd Pleaser: a popular answer is shown (its own reveal sound, check 3) | A quick rising whoosh ending in a bright wooden marimba hit, about 0.8 seconds, no voice, no bell |
| crowd-points | 1 | Crowd Pleaser: points land (its own points sound) | A mechanical tally counter clicking three times and a cheerful two-note marimba, under 1 second, no voice |
| pindrop-reveal | 1 | Map Dart: the real place is shown (its own reveal sound, check 3) | A dart thunking into a cork board with a short paper rustle, about 0.6 seconds, no voice |
| pindrop-points | 1 | Map Dart: points land (its own points sound) | A paper map unfolding briefly and a small bright compass-like chime, under 1 second, no voice |
| straight-reveal | 1 | Stone Face: a card is turned over (its own reveal sound, check 3) | A heavy flat stone tile flipped over onto a wooden table, a deep solid knock, about 0.6 seconds, no voice |
| straight-points | 1 | Stone Face: points land (its own points sound) | A handful of small smooth pebbles clicking into a little pile, under 1 second, no voice |
| grid-reveal | 1 | Tile Trail: the word wall lands (its own reveal sound, check 3) | Four water droplets plinking in a rising scale, clean and bright, about 0.8 seconds, no voice |
| grid-points | 1 | Tile Trail: points land (its own points sound) | A small raindrop splash and a bright glass chime, under 1 second, no voice |
| ducks-reveal | 1 | GOAT Toss: the round result (its own reveal sound, check 3) | A small brass goat bell ringing twice, cheerful, about 0.8 seconds, no voice |
| ducks-points | 1 | GOAT Toss: points land (its own points sound) | Small wooden tokens clacking into a wooden cup with a tiny goat bell jingle, under 1 second, no voice |

## Crowd, leaders and characters
| Name | Uses | What it is for | Prompt to generate |
|---|---|---|---|
| twist | 3 | A twist is announced: double points, double or nothing, a bonus tile | A magical sparkling upward chime sweep ending in a bright ding, like a game-show bonus being revealed, 1.5 seconds |
| applause | 1 | The winner steps onto the podium | A small studio audience clapping and cheering warmly, 4 seconds |
| stampede | 1 | GOAT Toss: everyone's goats land at once | Many small wooden game pieces tumbling and clattering onto a wooden table one after another, 1.5 seconds |
| page | 1 | Each step of a how-to-play walkthrough | A single crisp page turn of a large book, under 1 second |
| rise | 1 | The standings slide in between rounds | A short rising whoosh with a soft cymbal swell, like a scoreboard sliding into view, 1.5 seconds |
| lead | 1 | First place changes hands | A quick rising brass and timpani sting that says a new leader has taken over, bright and short, 1.5 seconds |
| crowd-aww | 1 | Points were only lost | A small studio audience saying a sympathetic aww, 2 seconds |
| crowd-ooh | 1 | One player alone scored | A small studio audience going ooh, impressed, 2 seconds |
| char-p0 | 1 | The block clay character is picked or has a big moment | A short gruff cartoon voice going hup, sturdy and cheerful, 1.5 seconds |
| char-p1 | 1 | The star clay character is picked or has a big moment | A sparkly twinkle with a tiny high giggle, 1.5 seconds |
| char-p2 | 1 | The drop clay character is picked or has a big moment | A watery bloop followed by a small cartoon hi, 1.5 seconds |
| char-p3 | 1 | The gem clay character is picked or has a big moment | A bright crystal ting with a short proud hum, 1.5 seconds |
| char-p4 | 1 | The eared clay character is picked or has a big moment | A short cartoon cat-like mrrp, curious and friendly, 1.5 seconds |
| char-p5 | 1 | The moon clay character is picked or has a big moment | A sleepy cartoon yawn that ends in a happy hmm, 1.5 seconds |
| char-p6 | 1 | The mitten clay character is picked or has a big moment | A soft muffled clap and a small cartoon yay, 1.5 seconds |
| char-p7 | 1 | The hexagon clay character is picked or has a big moment | A quick cartoon bee buzz, bzz-bzz, cheeky, 1.5 seconds |
| char-p8 | 1 | The potato clay character is picked or has a big moment | A dopey cartoon voice going duh with a soft plop, 1.5 seconds |
| char-p9 | 1 | The hill clay character is picked or has a big moment | A low friendly cartoon ho-ho, warm and round, 1.5 seconds |
| char-p10 | 1 | The block clay character (second color) is picked or has a big moment | A short gruff cartoon voice going hup, sturdy and cheerful, in a noticeably lower, slower voice, 1.5 seconds |
| char-p11 | 1 | The star clay character (second color) is picked or has a big moment | A sparkly twinkle with a tiny high giggle, in a noticeably lower, slower voice, 1.5 seconds |
| char-p12 | 1 | The drop clay character (second color) is picked or has a big moment | A watery bloop followed by a small cartoon hi, in a noticeably lower, slower voice, 1.5 seconds |
| char-p13 | 1 | The gem clay character (second color) is picked or has a big moment | A bright crystal ting with a short proud hum, in a noticeably lower, slower voice, 1.5 seconds |
| char-p14 | 1 | The eared clay character (second color) is picked or has a big moment | A short cartoon cat-like mrrp, curious and friendly, in a noticeably lower, slower voice, 1.5 seconds |
| char-p15 | 1 | The moon clay character (second color) is picked or has a big moment | A sleepy cartoon yawn that ends in a happy hmm, in a noticeably lower, slower voice, 1.5 seconds |
| char-p16 | 1 | The mitten clay character (second color) is picked or has a big moment | A soft muffled clap and a small cartoon yay, in a noticeably lower, slower voice, 1.5 seconds |
| char-p17 | 1 | The hexagon clay character (second color) is picked or has a big moment | A quick cartoon bee buzz, bzz-bzz, cheeky, in a noticeably lower, slower voice, 1.5 seconds |
| char-p18 | 1 | The potato clay character (second color) is picked or has a big moment | A dopey cartoon voice going duh with a soft plop, in a noticeably lower, slower voice, 1.5 seconds |
| char-p19 | 1 | The hill clay character (second color) is picked or has a big moment | A low friendly cartoon ho-ho, warm and round, in a noticeably lower, slower voice, 1.5 seconds |
| char-devil | 1 | The devil character is picked or has a big moment | A cartoon devil's short mischievous chuckle, playful not scary, 2 seconds |
| char-werewolf | 1 | The werewolf character | A short cartoon wolf howl, comic, 2 seconds |
| char-alien | 1 | The alien character | A friendly cartoon alien warble with a theremin wobble, 2 seconds |
| char-vampire | 1 | The vampire character | A hammy cartoon vampire laugh, blah-ha-ha, with a tiny organ note, 2 seconds |
| char-robot | 1 | The robot character | Cute robot beeps and a servo whirr, 1.5 seconds |
| char-skull | 1 | The skull character | Rattling cartoon bones like a xylophone run, 1.5 seconds |
| char-ghost | 1 | The ghost character | A silly cartoon ghost going ooo, wobbly and friendly, 2 seconds |
| char-pumpkin | 1 | The pumpkin character | A hollow cartoon pumpkin thunk followed by a cheeky giggle, 1.5 seconds |
| char-zombie | 1 | The zombie character | A dopey cartoon zombie groan, funny not scary, 2 seconds |
| char-pirate | 1 | The pirate character | A hearty cartoon pirate arr with a ship's bell ding, 2 seconds |
| char-ninja | 1 | The ninja character | A fast sword swish and a short hi-ya, cartoon style, 1.5 seconds |
| char-cyclops | 1 | The cyclops character | A big goofy cartoon monster saying duh-huh with a low rumble, 2 seconds |
| char-clown | 1 | The clown character | A squeaky clown horn honk followed by a short silly laugh, 2 seconds |
| char-witch | 1 | The witch character | A cackling cartoon witch laugh, playful not scary, 2 seconds |
| char-mummy | 1 | The mummy character | A muffled cartoon mummy moan under bandages, funny, 2 seconds |
| char-dragon | 1 | The dragon character | A small cartoon dragon roar ending in a puff of flame, 2 seconds |
| char-reaper | 1 | The reaper character | A deep hollow cartoon chuckle with a single low bell toll, spooky but comic, 2 seconds |
| char-monster | 1 | The monster character | A big friendly cartoon monster grunt with an electric zap, 2 seconds |
| char-yeti | 1 | The yeti character | A goofy cartoon yeti roar that turns into a shiver, brrr, 2 seconds |
| char-shark | 1 | The shark character | Two ominous low cello notes then a cartoon chomp, 2 seconds |
| char-punk | 1 | The punk character | A short distorted electric guitar power chord and a shouted cartoon hey, 1.5 seconds |
| char-viking | 1 | The viking character | A hearty cartoon viking battle cry with a horn blast, 2 seconds |
| char-wizard | 1 | The wizard character | A magical sparkle swoosh and an old cartoon wizard saying aha, 2 seconds |
| char-bat | 1 | The bat character | Squeaky cartoon bat chirps and a quick flutter of wings, 1.5 seconds |

## Everyday sounds (Noise Complaint cards)
Everyday sounds, first made for a guessing game and now dealt as sound cards. Plain, dry recordings with no music.

| Name | Uses | What it is for | Prompt to generate |
|---|---|---|---|
| guess-dog | 1 | Name That Sound: a dog barking | A medium-sized dog barking three times, close up, clean recording, 2 seconds |
| guess-cat | 1 | Name That Sound: a cat meowing | A house cat meowing twice, clear and close, 2 seconds |
| guess-doorbell | 1 | Name That Sound: a doorbell | A classic two-tone ding-dong doorbell, 2 seconds |
| guess-zipper | 1 | Name That Sound: a zipper | A jacket zipper being zipped up and then down, close up, 2 seconds |
| guess-popcorn | 1 | Name That Sound: popcorn popping | Popcorn popping in a pot, rapid pops, 3 seconds |
| guess-toilet | 1 | Name That Sound: a toilet flushing | A toilet flushing, 3 seconds |
| guess-microwave | 1 | Name That Sound: a microwave beeping | A microwave oven finishing: three electronic beeps, 2 seconds |
| guess-carhorn | 1 | Name That Sound: a car horn | A car horn honking twice, 2 seconds |
| guess-keyboard | 1 | Name That Sound: typing on a keyboard | Fast typing on a computer keyboard, 3 seconds |
| guess-sneeze | 1 | Name That Sound: a sneeze | A person sneezing loudly once, achoo, 1.5 seconds |
| guess-rooster | 1 | Name That Sound: a rooster | A rooster crowing cock-a-doodle-doo once, 3 seconds |
| guess-bowling | 1 | Name That Sound: a bowling strike | A bowling ball rolling down the lane and striking all the pins, 3 seconds |
| guess-basketball | 1 | Name That Sound: a basketball bouncing | A basketball being dribbled on a gym floor, steady bounces, 3 seconds |
| guess-sodacan | 1 | Name That Sound: a soda can opening | A soda can tab being cracked open with a fizz, 2 seconds |
| guess-velcro | 1 | Name That Sound: velcro | A strip of velcro being ripped apart, 1.5 seconds |
| guess-door | 1 | Name That Sound: a creaky door | An old wooden door creaking slowly open, 3 seconds |
| guess-blender | 1 | Name That Sound: a blender | A kitchen blender running at high speed, 3 seconds |
| guess-hairdryer | 1 | Name That Sound: a hair dryer | A handheld hair dryer blowing, switched on then off, 3 seconds |
| guess-cow | 1 | Name That Sound: a cow | A cow mooing once, long and low, 2 seconds |
| guess-frog | 1 | Name That Sound: a frog | A frog croaking ribbit several times by a pond, 3 seconds |
| guess-owl | 1 | Name That Sound: an owl | An owl hooting hoo-hoo at night, 3 seconds |
| guess-train | 1 | Name That Sound: a train horn | A freight train horn blowing two long blasts, 3 seconds |
| guess-alarm | 1 | Name That Sound: an alarm clock | A digital alarm clock beeping insistently, 2 seconds |
| guess-sizzle | 1 | Name That Sound: something frying | Bacon sizzling in a frying pan, 3 seconds |
| guess-horse | 1 | Name That Sound: a horse galloping | A horse galloping on a dirt track, hoofbeats, 3 seconds |
| guess-duck | 1 | Name That Sound: a duck | A duck quacking four times, 2 seconds |
| guess-kettle | 1 | Name That Sound: a kettle whistling | A stovetop kettle whistling as it boils, rising, 3 seconds |
| guess-snore | 1 | Name That Sound: someone snoring | A person snoring loudly in their sleep, two snores, 3 seconds |
| guess-typewriter | 1 | Name That Sound: a typewriter | An old mechanical typewriter, a few keys clacking then the carriage return ding, 3 seconds |
| guess-tape | 1 | Name That Sound: tape pulled off a roll | A long strip of packing tape being pulled off its roll, close up, 2 seconds |
| guess-heartbeat | 1 | Name That Sound: a heartbeat | A steady human heartbeat through a stethoscope, four beats, 3 seconds |
| guess-skateboard | 1 | Name That Sound: a skateboard | A skateboard rolling along a pavement and over cracks, 3 seconds |
| guess-icecubes | 1 | Name That Sound: ice cubes in a glass | Ice cubes dropping into a glass and clinking, 2 seconds |
| guess-pingpong | 1 | Name That Sound: a ping-pong rally | A table tennis ball bouncing back and forth in a fast rally, 3 seconds |
| guess-fireworks | 1 | Name That Sound: fireworks | A firework whistling up and bursting with crackles, 3 seconds |
| guess-toothbrush | 1 | Name That Sound: an electric toothbrush | An electric toothbrush buzzing, switched on then off, 2 seconds |
| guess-swing | 1 | Name That Sound: a playground swing | A squeaky playground swing going back and forth, 3 seconds |
| guess-scissors | 1 | Name That Sound: scissors cutting paper | Scissors snipping through paper several times, close up, 2 seconds |
| guess-lawnmower | 1 | Name That Sound: a lawn mower | A petrol lawn mower being started and running, 3 seconds |
| guess-churchbell | 1 | Name That Sound: a church bell | A single large church bell tolling twice, 3 seconds |
| guess-camera | 1 | Name That Sound: a camera shutter | An old film camera shutter clicking and the film winding on, 2 seconds |
| guess-whistle | 1 | Name That Sound: a referee's whistle | A sports referee blowing a sharp whistle once, 1.5 seconds |
| guess-bubbles | 1 | Name That Sound: blowing bubbles through a straw | Someone blowing bubbles into a drink through a straw, 2 seconds |
| guess-coins | 1 | Name That Sound: coins dropped into a jar | A handful of coins dropped one by one into a glass jar, 2 seconds |
| guess-vacuum | 1 | Name That Sound: a vacuum cleaner | A vacuum cleaner switched on and pushed across a carpet, 3 seconds |
| guess-knock | 1 | Name That Sound: knocking on a door | Knuckles knocking four times on a wooden front door, 2 seconds |
| guess-clock | 1 | Name That Sound: a ticking clock | A wall clock ticking steadily in a quiet room, 3 seconds |
| guess-thunder | 1 | Name That Sound: thunder | A loud clap of thunder rolling away, 3 seconds |
| guess-seagull | 1 | Name That Sound: a seagull | Seagulls calling at the seaside, 3 seconds |
| guess-carstart | 1 | Name That Sound: a car starting | A car engine being started with a key and settling to idle, 3 seconds |
| guess-phonebuzz | 1 | Name That Sound: a phone vibrating on a table | A mobile phone vibrating three times on a wooden table, 2 seconds |
| guess-apple | 1 | Name That Sound: biting into an apple | Someone taking a big crunchy bite of a crisp apple and chewing, 2 seconds |
| guess-sharpener | 1 | Name That Sound: a pencil sharpener | A pencil being turned in a hand-held pencil sharpener, 2 seconds |
| guess-pour | 1 | Name That Sound: pouring a drink | Water being poured from a jug into a tall glass, 3 seconds |
| guess-stapler | 1 | Name That Sound: a stapler | An office stapler pressed three times, 2 seconds |
| guess-dice | 1 | Name That Sound: dice rolling | Two dice shaken in a hand and rolled across a wooden table, 2 seconds |

## Noise Complaint
Funny sounds for the players' sound cards. Clean, punchy, comedic recordings with no music under them.

| Name | Uses | What it is for | Prompt to generate |
|---|---|---|---|
| noise-fart | 1 | Noise Complaint card: a short toot | A short comedic fart, whoopee cushion style, 1 second |
| noise-fartlong | 1 | Noise Complaint card: a very long toot | A long drawn-out comedic whoopee cushion fart that sputters at the end, 3 seconds |
| noise-burp | 1 | Noise Complaint card: a big burp | A person doing one big loud burp, 1.5 seconds |
| noise-scream | 1 | Noise Complaint card: a terrified scream | A person screaming in cartoonish terror, one scream, 2 seconds |
| noise-evillaugh | 1 | Noise Complaint card: an evil laugh | A villain doing a deep evil laugh, mwahaha, 3 seconds |
| noise-babylaugh | 1 | Noise Complaint card: a baby giggling | A baby giggling happily, 2.5 seconds |
| noise-babycry | 1 | Noise Complaint card: a baby crying | A baby crying loudly, 2.5 seconds |
| noise-trombone | 1 | Noise Complaint card: a sad trombone | Comedic sad trombone, four descending notes, wah wah wah waaah, 2.5 seconds |
| noise-boing | 1 | Noise Complaint card: a cartoon boing | A cartoon spring boing, single bouncy twang, 1 second |
| noise-slidedown | 1 | Noise Complaint card: a slide whistle going down | A slide whistle sliding from high to low, 1.5 seconds |
| noise-slideup | 1 | Noise Complaint card: a slide whistle going up | A slide whistle sliding from low to high, 1.5 seconds |
| noise-scratch | 1 | Noise Complaint card: a record scratch | A vinyl record scratch stopping the music abruptly, 1 second |
| noise-crickets | 1 | Noise Complaint card: crickets. just crickets | Crickets chirping in an awkward silence, 3 seconds |
| noise-airhorn | 1 | Noise Complaint card: an air horn | A loud stadium air horn blast, 1.5 seconds |
| noise-glass | 1 | Noise Complaint card: glass smashing | A window or glass smashing onto a hard floor, 1.5 seconds |
| noise-kiss | 1 | Noise Complaint card: a big smooch | An exaggerated loud kiss, mwah, 1 second |
| noise-slurp | 1 | Noise Complaint card: a long slurp | Someone slurping the last of a drink through a straw, 2 seconds |
| noise-gulp | 1 | Noise Complaint card: a nervous gulp | A cartoon nervous gulp, single swallow, 1 second |
| noise-yawn | 1 | Noise Complaint card: a huge yawn | A person doing a long loud yawn, 2.5 seconds |
| noise-hiccup | 1 | Noise Complaint card: hiccups | A person hiccuping three times, 2 seconds |
| noise-gargle | 1 | Noise Complaint card: gargling | A person gargling water, 2.5 seconds |
| noise-yodel | 1 | Noise Complaint card: a yodel | A man yodeling a short phrase in the mountains, 3 seconds |
| noise-opera | 1 | Noise Complaint card: an opera singer | A soprano opera singer holding one dramatic high note, 3 seconds |
| noise-chicken | 1 | Noise Complaint card: a panicking chicken | A chicken clucking and squawking in a panic, 2.5 seconds |
| noise-pig | 1 | Noise Complaint card: a pig | A pig oinking and snorting, 2 seconds |
| noise-goat | 1 | Noise Complaint card: a screaming goat | A goat that sounds like a person yelling, one long bleat, 2 seconds |
| noise-donkey | 1 | Noise Complaint card: a donkey | A donkey braying hee-haw twice, 2.5 seconds |
| noise-elephant | 1 | Noise Complaint card: an elephant | An elephant trumpeting loudly once, 2.5 seconds |
| noise-monkey | 1 | Noise Complaint card: excited monkeys | Monkeys screeching and hooting excitedly, 2.5 seconds |
| noise-wolf | 1 | Noise Complaint card: a wolf howl | A lone wolf howling at the moon, 3 seconds |
| noise-catscreech | 1 | Noise Complaint card: an angry cat | A cat screeching and hissing angrily, 1.5 seconds |
| noise-whip | 1 | Noise Complaint card: a whip crack | A single sharp whip crack, 1 second |
| noise-punch | 1 | Noise Complaint card: a cartoon punch | An exaggerated movie punch impact, single hit, 1 second |
| noise-squeak | 1 | Noise Complaint card: a squeaky toy | A rubber squeaky dog toy squeezed three times, 1.5 seconds |
| noise-balloon | 1 | Noise Complaint card: a balloon letting go | A balloon being let go and flying around the room deflating, 3 seconds |
| noise-balloonpop | 1 | Noise Complaint card: a balloon pop | A balloon popping loudly, 1 second |
| noise-register | 1 | Noise Complaint card: a cash register | An old cash register ka-ching with the drawer opening, 1.5 seconds |
| noise-siren | 1 | Noise Complaint card: a police siren | A police siren wailing as it passes, 3 seconds |
| noise-modem | 1 | Noise Complaint card: a dial-up modem | A 1990s dial-up modem connecting, screeches and static, 3 seconds |
| noise-laser | 1 | Noise Complaint card: laser blasts | Three sci-fi laser blaster shots, pew pew pew, 1.5 seconds |
| noise-explosion | 1 | Noise Complaint card: an explosion | A big cartoon explosion with a rumble, 2.5 seconds |
| noise-crash | 1 | Noise Complaint card: a car crash | Tires screeching followed by a car crash with breaking glass, 3 seconds |
| noise-gong | 1 | Noise Complaint card: a gong | A large gong struck once with a long ring, 3 seconds |
| noise-harp | 1 | Noise Complaint card: a dreamy harp | A dreamy harp glissando up and down, flashback style, 2.5 seconds |
| noise-choir | 1 | Noise Complaint card: a choir of angels | A heavenly choir singing one bright ahh chord, 3 seconds |
| noise-boo | 1 | Noise Complaint card: a crowd booing | A crowd booing in disapproval, 2.5 seconds |
| noise-tada | 1 | Noise Complaint card: ta-da! | A short brass ta-da fanfare, two notes, 1.5 seconds |
| noise-rimshot | 1 | Noise Complaint card: ba-dum-tss | A drum rimshot after a joke, ba-dum-tss, 1.5 seconds |
| noise-clownhorn | 1 | Noise Complaint card: a clown horn | A clown bicycle horn honked twice, honk honk, 1.5 seconds |
| noise-kazoo | 1 | Noise Complaint card: a kazoo | A kazoo playing a short silly tune, 2.5 seconds |
| noise-wetsteps | 1 | Noise Complaint card: squelchy footsteps | Wet squelchy footsteps in mud, four steps, 2.5 seconds |
| noise-chewing | 1 | Noise Complaint card: loud chewing | Someone chewing loudly with their mouth open, 2.5 seconds |
| noise-typingmad | 1 | Noise Complaint card: furious typing | Someone hammering a keyboard furiously then hitting enter hard, 2.5 seconds |
| noise-cheerkids | 1 | Noise Complaint card: kids cheering | A group of small children cheering yay, 2 seconds |
| noise-gasp | 1 | Noise Complaint card: a dramatic gasp | One person doing a huge dramatic gasp, 1 second |
| noise-sob | 1 | Noise Complaint card: dramatic sobbing | A person sobbing in an over-the-top comedic way, 2.5 seconds |
| noise-uhoh | 1 | Noise Complaint card: a robot saying uh-oh | A small robot voice saying uh-oh with a sad beep, 1.5 seconds |
| noise-mosquito | 1 | Noise Complaint card: a mosquito in your ear | A mosquito buzzing very close to the microphone, 2.5 seconds |
| noise-sword | 1 | Noise Complaint card: a sword being drawn | A sword being drawn from a metal scabbard with a ring, 1.5 seconds |
| noise-spooky | 1 | Noise Complaint card: a ghost going oooo | A cartoon ghost moaning ooooo, 2.5 seconds |
| noise-squelch | 1 | Noise Complaint card: stepping in something squishy | A shoe squelching into thick wet mud, gross and comedic, 1.5 seconds |
| noise-snort | 1 | Noise Complaint card: a snort laugh | A person laughing so hard they snort loudly like a pig, comedic, 2 seconds |
| noise-sneezebig | 1 | Noise Complaint card: a giant sneeze | A huge exaggerated cartoon sneeze with a big wind-up, aaah-aaah-CHOO, 2.5 seconds |
| noise-tummy | 1 | Noise Complaint card: a rumbling stomach | A loud gurgling, rumbling empty stomach, comedic, 2 seconds |
| noise-slurpbig | 1 | Noise Complaint card: slurping an empty milkshake | Loud slurping through a straw at the bottom of an empty milkshake cup, 2 seconds |
| noise-nosehonk | 1 | Noise Complaint card: a honking nose blow | Someone blowing their nose very loudly into a tissue so it honks like a goose, comedic, 2 seconds |
| noise-toilet | 1 | Noise Complaint card: a toilet flushing | A loud toilet flush with gurgling refill, 3 seconds |
| noise-jelly | 1 | Noise Complaint card: wobbling jelly | A wet comedic wobbling jelly squish sound, cartoon style, 1.5 seconds |
| noise-zipperfail | 1 | Noise Complaint card: pants ripping | The loud comedic rip of trousers tearing at the seam, 1 second |
| noise-goatscream | 1 | Noise Complaint card: a screaming goat | A goat letting out a loud almost human scream, comedic, 1.5 seconds |
| noise-burpabc | 1 | Noise Complaint card: an epic burp | An extremely long, rumbly, comedic burp that goes on and on, 3 seconds |
| noise-squeakyshoe | 1 | Noise Complaint card: squeaky sneakers | Sneakers squeaking repeatedly on a polished gym floor, 2 seconds |
| noise-mouthpop | 1 | Noise Complaint card: a cheek pop | A single loud hollow pop made by pulling a finger out of a cheek, 1 second |
| noise-wilhelm | 1 | Noise Complaint card: a falling whistle and splat | A cartoon slide whistle falling down followed by a wet splat, 2.5 seconds |
| noise-gargoyle | 1 | Noise Complaint card: a monster gargling | A deep growly voice gargling mouthwash loudly and spitting, comedic, 3 seconds |

## Music and stings
Nothing here is synthesized except the two thinking beds and the night ambience; the others are silent until a file exists. Loops must be seamless. The game already plays each one at the right moment and lowers music under the narrator.

| File name | When it plays | Prompt to generate |
|---|---|---|
| music-dance | Freeze Dance: while the room dances, looping; cut dead when the music stops (Tom, 8 Dec: one of three tracks) | Bouncy family dance-party pop, funky bass, hand claps, four-on-the-floor kick and a bright synth hook, 120 bpm, steady groove with no breaks, stops or quiet bars (a pause would look like the freeze), no voice, 60 seconds, seamless loop |
| music-dance-2 | Freeze Dance: a second track, so rounds don't repeat one song | Playful disco-funk, wah guitar, slap bass, cowbell, strings stabs and claps, 116 bpm, steady groove with no breaks, stops or quiet bars, no voice, 60 seconds, seamless loop |
| music-dance-3 | Freeze Dance: a third track | Cheerful brass-band party groove, sousaphone bass, snare and tom drumline, trumpets and a bright riff, 124 bpm, steady groove with no breaks, stops or quiet bars, no voice, 60 seconds, seamless loop |
| music-lobby | Game list and join screen, looping | Upbeat playful party lobby music, ukulele, hand claps, light synth bass, cheerful and a bit cheeky, 90 seconds, seamless loop |
| bed-think | While a timer runs, looping | Light quiz-show thinking music, pizzicato strings and soft marimba, 100 bpm, 30 seconds, seamless loop |
| bed-think-comic | While a timer runs in comic-style games, looping | Bouncy cartoon caper music, pizzicato strings, wah-muted trumpet, bongos and a tuba bass line, cheeky and light, 105 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-paper | While a timer runs in writing and guessing games, looping | Warm acoustic cafe music, fingerpicked guitar, upright bass, brushed snare and a little soft whistling, relaxed and friendly, 95 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-sketch | While a timer runs in drawing games, looping | Playful tinkering music, xylophone, ukulele, clarinet and light shaker, curious and gentle, 100 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-kids | While a timer runs in kids' games, looping | Bright toy-box music, glockenspiel, toy piano, hand claps and a bouncy bass, happy and simple, 110 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-show | While a timer runs in game-show games, looping | Retro TV game-show thinking music, Hammond organ, vibraphone, walking bass, light drums and small brass stabs, 110 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-noir | While a timer runs in spy and mystery games, looping | Sneaky spy jazz, upright bass, finger snaps, brushed drums, muted trumpet and vibraphone, sly and quiet, 90 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-teams | While a timer runs in team games, looping | Sporty upbeat funk, drumline snare, hand claps, slap bass and short brass riffs, energetic but not loud, 112 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-felt | While a timer runs in card games, looping | Smooth casino lounge music, piano trio with soft saxophone and brushed drums, easy and classy, 85 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-night | While a timer runs in night games, during the day scenes, looping | Mysterious storybook village music, music box, harp, low strings and a soft clarinet, uneasy but calm, 80 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-comic-2 | A second track for comic-style games, so a long game is not one loop | Goofy circus-lounge music, clarinet, muted trombone, woodblock and plucked bass, silly and light, 100 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-paper-2 | A second track for writing and guessing games, so a long game is not one loop | Cozy coffee-shop music, soft electric piano, nylon guitar, light shaker and a mellow double bass, easygoing, 92 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-sketch-2 | A second track for drawing games, so a long game is not one loop | Whimsical craft-room music, pizzicato strings, glockenspiel, soft accordion and brushes, curious and airy, 96 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-kids-2 | A second track for kids' games, so a long game is not one loop | Sunny playground music, ukulele, recorder, hand drums and a skipping bass line, cheerful and simple, 108 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-show-2 | A second track for game-show games, so a long game is not one loop | Vintage quiz-show countdown music, electric piano, bongos, flute riffs and a pulsing bass, bright and expectant, 108 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-noir-2 | A second track for spy and mystery games, so a long game is not one loop | Cool detective lounge music, baritone guitar twang, soft bongos, flute and brushed snare, sly and hushed, 88 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-teams-2 | A second track for team games, so a long game is not one loop | Bouncy marching-band funk, sousaphone bass, snare rolls, cowbell and short trumpet riffs, peppy but not loud, 110 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-felt-2 | A second track for card games, so a long game is not one loop | Late-night card-room jazz, guitar and vibraphone duo with walking bass and soft ride cymbal, relaxed and smooth, 84 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-night-2 | A second track for night games, so a long game is not one loop | Uneasy fairy-tale village music, celesta, bowed bass, pizzicato cello and a distant flute, quiet and watchful, 78 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-comic-3 | A third track for comic-style games (30 Nov: more variety), looping | Sneaky cartoon chase music, bassoon, pizzicato strings, slide whistle accents kept soft, temple blocks and a bouncing tuba, mischievous and light, 104 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-comic-4 | A fourth track for comic-style games, looping | Breezy sitcom-montage music, ukulele, glockenspiel, finger snaps, muted trumpet and a walking bass, cheerful and cheeky, 108 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-show-3 | A third track for game-show games, looping | Seventies TV quiz-show groove, wah guitar, electric piano, congas, tight drums and short horn stabs, bright and confident, 112 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-show-4 | A fourth track for game-show games, looping | Modern prime-time quiz bed, pulsing synth bass, light electronic drums, plucked synth arps and soft string pads, focused and expectant, 106 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-kids-3 | A third track for kids' games, looping | Happy cartoon picnic music, xylophone, kazoo kept quiet, banjo, hand claps and a bouncy tuba, silly and sunny, 112 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-kids-4 | A fourth track for kids' games, looping | Bright toy-parade music, toy piano, glockenspiel, snare brushes, whistling melody and a skipping bass, playful and simple, 106 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-paper-3 | A third track for writing and guessing games, looping | Easygoing indie-folk music, acoustic guitar strums, soft hand claps, glockenspiel and a round bass, warm and friendly, 98 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| bed-think-paper-4 | A fourth track for writing and guessing games, looping | Mellow lo-fi study music, dusty electric piano, soft vinyl crackle, brushed drums and a warm bass, relaxed and thoughtful, 88 bpm. Background music for people talking and thinking over it: steady, no big build, no intro or outro, starts and ends on the same groove, 75 seconds, seamless loop |
| music-standings-2 | Under the standings between rounds, once (a second jingle, 30 Nov) | A bouncy scoreboard jingle with hand claps, slap bass, bright synth brass and a quick drum fill ending on a punchy hit, 12 seconds |
| bed-intro | Under the how-to-play card and the walkthrough, looping | Light expectant getting-ready music, soft marimba, plucked bass, finger snaps and gentle shaker, friendly and unhurried, 96 bpm. Background music for a host explaining the rules over it: steady, quiet, no big build, no intro or outro, 60 seconds, seamless loop |
| music-standings | Under the standings between rounds, once | A confident mid-tempo scoreboard groove with drums, bass, clavinet and a short brass hook, 12 seconds |
| bed-hurry | Last ten seconds of a timer, looping | Urgent ticking quiz music, faster, rising tension, 15 seconds, seamless loop |
| bed-reveal-bluff | Spin a Yarn's reveal, under the lies being turned over (stops for the truth's drumroll), looping | Low suspenseful noir jazz, plucked upright bass, soft brushed snare, muted trumpet hints and a ticking clock-like rimshot, sly and expectant, 84 bpm. Background music for a host reading answers over it: steady, quiet, no big build, no intro or outro, 45 seconds, seamless loop |
| bed-night | Night phases in the night games, looping | Quiet eerie storybook night ambience, crickets, soft music box, distant wind, 60 seconds, seamless loop |
| tune-grid-final | Tile Trail's last round (22 Dec), looping | Fast word-race electro-pop, driving four-on-the-floor kick, bouncing synth bass, bright plucked synth hook, claps on two and four, 132 bpm, A major, clever and exciting. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-dash-final | Sketch Sprint's last drawing (22 Dec), looping | Frantic cheerful chase music, racing snare train beat, slap upright bass, xylophone and clarinet runs, brass stabs, 150 bpm, C major, breathless and funny but not childish. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-fib-final | Real or Rubbish's last question (22 Dec), looping | High-energy quiz showdown funk, punchy drums, busy slap bass, clavinet riff, tight horn section hits, 126 bpm, A minor, confident and thrilling. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-potato-final | A to Boom's last round (22 Dec), looping | Urgent heist-chase groove, ticking hi-hats, pounding toms, distorted synth bass, staccato strings, 138 bpm, D minor, tense but fun, not scary. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-grid | Tile Trail, a second tune (22 Dec), looping | Breezy nu-disco puzzle music, clean funk guitar, round synth bass, crisp drums, light bell melody, 118 bpm, E major, bright and focused. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-dash | Sketch Sprint, a second tune (22 Dec), looping | Swinging gypsy-jazz guitar romp, fast rhythm guitars, walking bass, violin melody, brushed snare, 138 bpm, G major, lively and witty. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-quick | Hands Up, a third tune (22 Dec), looping | Sunny funk-pop party groove, rhythm guitar, handclaps, electric piano, bouncy bass and tight drums, 116 bpm, F major, friendly and upbeat. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-potato | A to Boom, a third tune (22 Dec), looping | Cool spy-surf rock, twangy tremolo guitar, tom-tom groove, organ stabs, driving bass, 130 bpm, E minor, sneaky and energetic. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-cookiejar | The Cookie Jar's own tune (22 Dec), looping | Sly late-night caper funk, busy fingered bass line, tight drums with a strong backbeat and running hi-hats, bongos, clavinet, bass clarinet and vibraphone melody, 118 bpm, C minor, sneaky, lively and grown-up. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-getaway | Slow Getaway's own tune (22 Dec), looping | Comic museum-heist jazz, baritone saxophone riff, bongos, upright bass, muted brass answers, crisp ride cymbal, 114 bpm, G minor, cool and mischievous. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-groan | Groan Town's own tune (22 Dec), looping | Spooky-fun small-town rockabilly, slapback electric guitar, upright bass, theremin-like synth, shuffling drums, 124 bpm, E minor, creepy but cheerful. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-knockout-final | Out You Go's last two (22 Dec), looping | Huge stage showdown rock, stomping drums and claps, overdriven guitar riff, brass swells, 132 bpm, D minor, triumphant and tense. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-lob-final | Lob Squad's last battle (22 Dec), looping | Rousing snowy battle march turned dance groove, galloping snares, sleigh bells, bold brass melody, electric bass, 136 bpm, G major, playful and heroic. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-tower-final | Top of the List's last list (22 Dec), looping | Soaring synth-rock climb, pulsing arpeggios, big live drums, driving bass, bright lead synth, 128 bpm, F sharp minor, exciting and determined. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-bumpoff-final | Bump Off's last raft (22 Dec), looping | Wild rooftop pool-party dance music, Latin horns, congas, cowbell, deep house kick, 128 bpm, A minor, sweaty, fun and rowdy. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| tune-gold-final | Nugget Hunt's last gamble (22 Dec), looping | Galloping western showdown, twangy lead guitar, train-beat drums, fiddle, stomps and whip-crack percussion, 140 bpm, E minor, daring and rowdy. Original melody. Full energy from the first second: steady beat throughout, no intro, no outro, no breaks, no fade, starts and ends on the same groove, 75 seconds, seamless loop |
| music-win | Under the winners' podium, once | Triumphant celebratory fanfare with drums and brass that settles into a happy groove, 10 seconds |
| sting-comic | First title card of comic-style games | Punchy 3 second cartoon brass and slide-whistle sting |
| sting-paper | Writing and guessing games | Warm 3 second acoustic guitar and typewriter-bell sting |
| sting-sketch | Drawing games | Playful 3 second xylophone and pencil-scribble sting |
| sting-kids | Kids' games | Bright 3 second toy piano and kazoo sting |
| sting-show | Game-show games | Big 3 second game-show brass and drum sting with applause tail |
| sting-noir | Spy and mystery games | Sneaky 3 second upright bass, finger snaps and muted trumpet sting |
| sting-teams | Team games | Sporty 3 second whistle, drumline and crowd-shout sting |
| sting-felt | Card games | Smooth 3 second lounge piano and shuffled-cards sting |
| sting-fuse | A to Boom's title card (its own look, 8 Dec; plays sting-show until recorded) | Tense 3 second sting: a match strike, a fizzing fuse running up a plucked bass line, and a muffled cartoon thump at the end |
| sting-night | Night games | Dark 3 second low strings swell with a wolf howl |
