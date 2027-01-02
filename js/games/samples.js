// The sample round for every game (Tom, 19 Dec: one standard, "Plays itself, phones too"). Before a room's first game of
// a title the TV runs a made-up group through the real rules and stops at each step below; every phone shows a sample
// player's phone at that step (`ph`: which sample player, default the first). js/tv.js walkStart/walkNext play it.
// The standard: 3 to 6 steps, about half a minute; each step names the phase it stops at (`stay`: that many more 1.5 s
// beats inside it, so a reveal shows its answers); one short sentence or two about what is on screen right now; the
// last step lands on points or a winner. No title card (the How-to card follows), no player names in the captions.
// Captions are spoken from recorded clips, one per sentence; a sentence with no clip yet is shown and stays silent.
// The twists' step, the same words in every game that has them (22 Dec: no sample round mentioned twists). `twist` says
// which kind, so the TV leaves the step out when Settings has it off.
const TWO_TWISTS = 'You also have two twists on your phone: Double down, for when you feel sure, and one that slows down a rival.';
const ONE_JAM = 'You also have one twist on your phone, which slows down a rival.';
const DOUBLE_DOWN = 'Feeling sure? Double down on your phone, and your points for it double.';
export const SAMPLES = {
  alibi: [
    { phase: 'draw', text: 'Your phone gives you a silly charge against another player. Draw the evidence.' },
    { phase: 'alibi', ph: 1, text: 'Then write an alibi for the charge against you, before anyone has seen the evidence.' },
    { phase: 'case', stay: 2, ph: 2, text: 'The TV shows the charge, the evidence and the alibi. Everyone else votes: guilty, or not guilty?' },
    { phase: 'result', stay: 3, ph: 2, text: 'The artist scores for every guilty vote, and the accused for every not guilty.' },
  ],
  agents: [
    { phase: 'clue', text: 'There are two teams. Each team has a captain, who can see on their phone which words belong to their team.' },
    { phase: 'clue', stay: 1, text: 'The captain gives one word and a number. Ocean, two, means two of our words have to do with the ocean.' },
    { phase: 'guess', stay: 3, text: 'Teammates talk it over and tap the words they think the clue means. A right word keeps your turn going.' },
    { phase: 'clue', text: 'The first team to find all its words wins. Tap the trap word, and your team loses its next turn.' },
  ],
  control: [
    { phase: 'brief', text: 'The show is live, and your phone is a panel of very important controls.' },
    { phase: 'shift', stay: 2, text: 'You also get orders, but they are for controls on other people\'s phones. Shout them out!' },
    { phase: 'shift', stay: 6, text: 'If you hear your control, do it fast. Every order done in time scores for you both.' },
    { phase: 'debrief', text: 'Too slow, and a blooper goes out live: the ratings drop. Three shifts, each one busier.' },
  ],
  crew: [
    { phase: 'clue', text: 'Everyone is on the same team. One player is the guesser and must not look at anyone\'s phone.' },
    { phase: 'clue', stay: 3, ph: 1, text: 'Everyone else sees a secret word and types ONE word as a clue.' },
    { phase: 'guess', text: 'Clues that match merge into one echo, and every echo costs the team a point, so the obvious clue is risky.' },
    { phase: 'result', text: 'The guesser sees the clues and guesses, while everyone else calls whether they will get it. The room shares one score.' },
  ],
  meld: [
    { phase: 'clue', text: 'One player gives the clue. They see two scales, like Cold to Hot, each with a secret spot, and pick one.' },
    { phase: 'guess', ph: 1, text: 'Everyone else talks it over out loud and slides a pin on their phone to where they think the spot is.' },
    { phase: 'reveal', stay: 2, ph: 1, text: 'The closer you get, the more you score: 10 for dead on. The clue giver scores when the room gets close.' },
  ],
  estimate: [
    { phase: 'answer', text: 'Everyone guesses a number nobody knows exactly, like "How many bones are in a cat?"' },
    { phase: 'bet', text: 'All the guesses go up on the board, lowest to highest.' },
    { phase: 'bet', stay: 2, text: 'Bet on the guess you think is closest, over or under. The fewer people back a guess, the more it pays (2 to 8).' },
    { phase: 'reveal', stay: 2, text: 'You also score if your own guess turns out to be the closest.' },
  ],
  split: [
    { phase: 'write', text: 'Your phone gives you an offer, like "you can fly". You write the catch.' },
    { phase: 'vote', text: 'Everyone votes yes or no on each offer, then guesses how one friend voted (200 if right).' },
    { phase: 'result', stay: 2, text: 'The closer the vote lands on the target, the more the writer scores.' },
  ],
  hide: [
    { phase: 'hide', text: 'Everyone gets the same busy picture on their phone. Tap a spot to hide your critter there. It takes on the colors around it.' },
    { phase: 'search', stay: 2, text: 'Then hunt for everyone else\'s. Drag to look around, pinch to zoom in, and tap a critter when you spot one. Faster finds score more.' },
    { phase: 'reveal', stay: 1, text: 'The TV shows where each one was hiding. Your critter scores for every player who missed it.' },
  ],
  knockout: [
    { phase: 'ready', text: 'Every stage is one quick challenge on your own phone, like stopping a pointer on gold or tapping an exact count with nothing counting for you.' },
    { phase: 'play', stay: 2, text: 'Everyone plays it at the same time.' },
    { phase: 'reveal', stay: 2, text: 'The TV shows the results from best to worst. The bottom of the line-up is knocked out, and the prize jar grows.' },
    { phase: 'ready', text: 'Knocked out? You are a Heckler now. The last two play a best-of-three duel. The winner takes the jar.' },
  ],
  thinice: [
    { phase: 'jump', text: 'Five ice floes. Each is worth points, and each holds only so many skaters.' },
    { phase: 'jump', stay: 2, text: 'Pick one on your phone, in secret.' },
    { phase: 'result', stay: 2, text: 'Everyone jumps at once. A floe with too many skaters cracks, and they score nothing. Everyone on a safe floe scores its points.' },
  ],
  deepcut: [
    { phase: 'answer', text: 'The TV names a category, like "Name a bird".' },
    { phase: 'answer', stay: 3, text: 'Type one answer on your phone. It has to be on our list, but spelling does not need to be perfect.' },
    { phase: 'answer', stay: 2, text: 'Your phone shows how deep you got. Keep it, or dig again: miss the list and you lose it all.' },
    { phase: 'answer', twist: 'jam', text: ONE_JAM },
    { phase: 'reveal', stay: 3, text: 'Every answer digs. The one everybody gives scratches the Topsoil (10 points). The rarer your answer, the deeper you go.' },
    { phase: 'reveal', stay: 6, text: 'If someone else gives the same answer, you both get half. Deepest digger wins.' },
  ],
  pindrop: [
    { phase: 'place', text: 'The TV names a place, like the Eiffel Tower.' },
    { phase: 'place', stay: 2, text: 'On your phone, tap the map where you think it is. Pinch to zoom in, drag to move the map, then lock it in.' },
    { phase: 'place', twist: 'jam', text: TWO_TWISTS },
    { phase: 'reveal', stay: 3, text: 'Everyone\'s pins land on the TV, then the real spot is shown. The closer your pin, the more points: up to 1,000 for a bullseye.' },
  ],
  lineup: [
    { phase: 'order', text: 'The TV shows five things and a rule, like "oldest to newest".' },
    { phase: 'order', stay: 2, text: 'On your phone, move them into the right order with the arrows, then lock it in. Then star the one you are surest of.' },
    { phase: 'order', twist: 'jam', text: ONE_JAM },
    { phase: 'reveal', stay: 3, text: 'The TV turns the real order over one at a time.' },
    { phase: 'reveal', stay: 6, text: 'Each one in exactly the right spot scores 200, or 400 if you starred it. A perfect line earns 500 more.' },
  ],
  story: [
    { phase: 'fill', text: 'Your phone asks for a few words: an animal, a food, a describing word. It will not say what they are for.' },
    { phase: 'story', stay: 2, text: 'When everyone is done, the TV tells a story with your words dropped into the blanks.' },
    { phase: 'vote', text: 'Then everyone votes for the funniest word.' },
    { phase: 'result', stay: 1, text: 'Each vote is worth 100 points to whoever wrote it. Two stories make a game.' },
  ],
  fib: [
    { phase: 'ask', text: 'The TV shows a statement. Is it true or false?' },
    { phase: 'ask', stay: 2, text: 'Tap TRUE or FALSE on your phone. One tap, no changing.' },
    { phase: 'ask', twist: 'jam', text: TWO_TWISTS },
    { phase: 'reveal', stay: 1, text: 'A right answer scores 100. Two right in a row scores 200, and three or more in a row scores 300 each.' },
  ],
  clock: [
    { phase: 'ready', text: 'The TV names a time, like 9 seconds. A clock starts, then vanishes.' },
    { phase: 'run', stay: 2, text: 'Count in your head and tap STOP on your phone as close to that time as you can.' },
    { phase: 'result', stay: 1, text: 'Closest scores 300, then 200, then 100. Within a tenth of a second is spot on: 200 extra.' },
  ],
  dash: [
    { phase: 'pick', text: 'One player picks a word and draws it on their phone.' },
    { phase: 'draw', stay: 4, ph: 1, text: 'The drawing appears on the TV as they draw. Everyone else types guesses on their phone.' },
    { phase: 'result', stay: 1, ph: 1, text: 'The faster you get it, the more you score: 300 at the start, falling to 100. The artist scores 50 for every player who gets it. A hard word pays the artist double.' },
  ],
  gold: [
    { phase: 'ask', text: 'Answer the question on your phone.' },
    { phase: 'pan', stay: 1, text: 'Everyone who gets it right swirls the gold pan.' },
    { phase: 'reveal', stay: 2, text: 'The pan might turn up a nugget, the mother lode, or fool\'s gold. Most gold after the last question wins.' },
  ],
  rps: [
    { phase: 'throw', text: 'Everyone picks rock, paper or scissors on their phone at the same time.' },
    { phase: 'result', stay: 2, text: 'You score 100 for every player your throw beats. So think about what the whole room will throw, and throw what beats it. The hot throw pays double.' },
  ],
  auction: [
    { phase: 'brief', text: 'Everyone gets $1,000 and the same job: build a pool, a team, a pizza, a heist crew. The TV shows what the client wants.' },
    { phase: 'bid', stay: 1, text: 'Lots come up one at a time and the bidding is live. Tap to raise, or tap "I\'m out".' },
    { phase: 'sold', text: 'When nobody raises: going once, going twice, sold.' },
    { phase: 'bid', stay: 1, text: 'At the end the client inspects each build: stars for quality and for each thing they asked for. Stars, votes, wins and leftover cash make your score.' },
  ],
  grid: [
    { phase: 'ready', text: 'A grid of letters appears on the TV and on your phone.' },
    { phase: 'play', stay: 6, text: 'Make words by dragging or tapping through letters that touch, in any direction. Use each tile once per word.' },
    { phase: 'result', stay: 2, text: 'Three letters or more. Longer words score more. A word that nobody else found scores double, or triple if you starred it when time was up.' },
  ],
  sound: [
    { phase: 'pick', text: 'Everyone gets a secret situation on their phone. Make yours out of two sounds from your hand, in order.' },
    { phase: 'guess', stay: 2, text: 'The TV plays each player\'s sounds. Everyone else picks which of four situations it was.' },
    { phase: 'show', stay: 2, text: 'Right guesses score, and you score for everyone who gets yours.' },
  ],
  caption: [
    { phase: 'write', text: 'A silly picture appears on the TV and on your phone. Write a caption for it. Funniest wins.' },
    { phase: 'vote', text: 'Then everyone votes for the best caption that is not their own.' },
    { phase: 'result', stay: 1, text: 'Each vote is worth 100 to the writer. The favorite gets 100 more.' },
  ],
  werewolf: [
    { phase: 'roles', text: 'Everyone gets a secret role on their phone. Most of you are villagers. A few are werewolves. Tell nobody.' },
    { phase: 'night', text: 'At night, everyone looks at their own phone. The wolves quietly choose a villager.' },
    { phase: 'day', text: 'In the morning the village learns who the wolves got. Now talk. Who is acting strange?' },
    { phase: 'vote', text: 'Then everyone votes on their phone. Whoever gets the most votes leaves the village, wolf or not.' },
    { phase: 'verdict', text: 'The village wins by voting out every wolf. The wolves win when they match the villagers in number.' },
  ],
  imposter: [
    { phase: 'roles', text: 'Everyone gets the same secret word on their phone. Everyone except one player. The imposter only sees the category.' },
    { phase: 'clues', stay: 3, text: 'Take turns typing a one-word clue. Show you know the word, without giving it away to the imposter.' },
    { phase: 'discuss', text: 'Then talk it over. Whose clue sounded like a guess?' },
    { phase: 'vote', stay: 2, text: 'Everyone votes for who they think is faking.' },
    { phase: 'result', stay: 1, text: 'If the imposter is caught, they get one guess at the secret word for points. Then a new round, with a new imposter.' },
  ],
  bluff: [
    { phase: 'write', text: 'The TV shows a strange fact with a word missing. Make up a fake answer on your phone that sounds real.' },
    { phase: 'pick', text: 'All the fakes are shown with the truth mixed in. Pick the one you think is real.' },
    { phase: 'reveal', stay: 9, text: 'Finding the truth scores 300, and every player your lie fools scores you 200.' },
  ],
  whosaid: [
    { phase: 'answer', text: 'Everyone answers the same questions about themselves on their phone.' },
    { phase: 'guess', text: 'The TV shows one answer at a time, without a name. Guess who said it on your phone.' },
    { phase: 'reveal', stay: 2, text: 'Score for each right guess, and for keeping the room guessing about yours.' },
  ],
  ducks: [
    { phase: 'turn', text: 'Swipe up on your phone to toss three goats onto the table.' },
    { phase: 'turn', stay: 4, text: 'How they land scores points: hooves up 3, on all fours 6, a nose dive 12, a horn stand 25.' },
    { phase: 'turn', stay: 8, text: 'Keep tossing to build your turn, or bank your points to keep them. After the first toss you can throw just two goats, which is safer. First to 120 is the G.O.A.T.' },
  ],
  trivia: [
    { phase: 'pick', text: 'Question cards are pinned to the board. Pick a category and a point value. Harder questions are worth more.' },
    { phase: 'buzz', stay: 1, text: 'Race to buzz in on your phone, then type your answer.' },
    { phase: 'reveal', text: 'Right adds the points. Wrong costs nothing, and someone else can buzz.' },
  ],
  spin: [
    { phase: 'spin', text: 'A hidden phrase is on the TV, an unlit neon sign. Each turn one player swipes sideways to send the light around the value tiles.' },
    { phase: 'call', stay: 1, text: 'Then everyone at once calls a consonant on their phone: you earn the points for each time your letter appears.' },
    { phase: 'reveal', stay: 2, text: 'Two people can call the same letter.' },
    { phase: 'spin', text: 'Know it? Hit Solve it any time. Everything stops and the room watches you type.' },
  ],
  crowd: [
    { phase: 'open', text: 'Two teams. Each round is a sentence to finish. Its popular answers hide as bars on the board.' },
    { phase: 'play', stay: 1, text: 'Everyone types one answer at once. The team with the better-ranked answer takes the board.' },
    { phase: 'play', stay: 4, text: 'That team keeps guessing, one player at a time.' },
    { phase: 'roundEnd', stay: 1, text: 'Each team keeps the points for the answers it found. The last round is worth double.' },
  ],
  quick: [
    { phase: 'vote', text: 'Every round is a quick question for the whole room.' },
    { phase: 'vote', stay: 2, text: 'Head to Head: two to four players are named. Vote for the one who fits best.' },
    { phase: 'vote', twist: 'down', text: DOUBLE_DOWN },
    { phase: 'reveal', stay: 1, text: 'You score for reading your friends and the room, not for being right.' },
  ],
  funny: [
    { phase: 'write', text: 'Your phone gives you three silly prompts. Fill in the blank as funny as you can.' },
    { phase: 'vote', text: 'Three answers to the same prompt go up on the TV, and everyone votes for the funniest (never your own).' },
    { phase: 'result', stay: 1, text: 'Every vote is 100 points. Feeling bold? Double down on one of your answers.' },
  ],
  letters: [
    { phase: 'write', text: 'The TV shows one letter and six categories. You have ninety seconds.' },
    { phase: 'write', stay: 3, text: 'Type one answer for each category, starting with that letter. When you are done, star your best answer. It counts double.' },
    { phase: 'review', stay: 1, text: 'Then the whole board goes up at once. If someone else wrote the same answer, neither of you scores it.' },
    { phase: 'scores', stay: 1, text: 'First to the target score wins.' },
  ],
  sketch: [
    { phase: 'write', text: 'Everyone picks something to draw, like "a cat driving a bus".' },
    { phase: 'draw', text: 'Then everyone draws theirs on their phone.' },
    { phase: 'guess', text: 'The next person only sees the drawing and guesses what it is.' },
    { phase: 'draw', text: 'Then that guess gets drawn, and so on down the line.' },
    { phase: 'reveal', stay: 4, text: 'At the end the TV replays each chain. When one is done, heart your favorite step and say if it made it.' },
  ],
  bowl: [
    { phase: 'submit', text: 'Everyone adds a few names to the bowl: people, places, characters, anything the room will know.' },
    { phase: 'turn', stay: 5, text: 'Teams take turns. The clue-giver gets names one at a time and their team guesses as many as they can.' },
    { phase: 'roundEnd', text: 'Round 1: describe it. Round 2: one word only. Round 3: act it out, no talking.' },
  ],
  charades: [
    { phase: 'ready', text: 'The actor\'s phone shows a picture, like a monkey or someone brushing their teeth.' },
    { phase: 'turn', stay: 3, text: 'Act it out. No talking, no sounds, and no pointing at things in the room.' },
    { phase: 'turnEnd', text: 'Everyone else shouts guesses. When someone gets it, the actor taps that player\'s name and both score a point.' },
  ],
  blackjack: [
    { phase: 'bet', text: 'Everyone plays their own hand against the TV dealer, for points and never for money.' },
    { phase: 'play', text: 'Place a bet, then get as close to 21 as you can without going over.' },
    { phase: 'play', stay: 3, text: 'Hit takes another card. Stand keeps what you have.' },
    { phase: 'results', stay: 1, text: 'Beat the dealer to win your bet. Most points after six hands wins.' },
  ],
  bluffcards: [
    { phase: 'play', text: 'Each round the TV names a rank, like Sevens. Everyone at once puts 1 to 4 cards face down and says they are all Sevens.' },
    { phase: 'call', text: 'Then everyone calls one player a liar, or trusts them all. Called players turn their cards over. You get three calls a game.' },
    { phase: 'reveal', stay: 5, text: 'Points for cards you get rid of and liars you catch. Empty your hand for a bonus.' },
  ],
  shade: [
    { phase: 'match', stay: 1, text: 'A drawing appears on the TV and one part of it is named. Mix that exact color on your phone with the color wheel and the light slider, then lock it in.' },
    { phase: 'match', twist: 'jam', text: TWO_TWISTS },
    { phase: 'reveal', stay: 2, text: 'The closer your color, the more you score. The closest match gets a bonus.' },
  ],
  wordhunt: [
    { phase: 'pick', text: 'One player is the Host. They pick a secret word and answer every question by tapping Yes or No.' },
    { phase: 'ask', stay: 2, text: 'Everyone asks yes-or-no questions out loud to find the word before time runs out.' },
    { phase: 'vote', text: 'One player, the Mole, secretly knows the word too. When someone says the word, everyone votes on who the Mole was.' },
    { phase: 'end', stay: 1, text: 'Catch the Mole and everyone else scores. If the Mole gets away, they score big.' },
  ],
  memory: [
    { phase: 'look', text: 'The TV shows the animal cards face up for a few seconds. Remember where they are.' },
    { phase: 'play', stay: 3, text: 'Tap two cards to flip them. A matching pair is a point. No match and they flip back.' },
    { phase: 'result', stay: 1, text: 'Clear your board first for two more points. Two rounds make a game.' },
  ],
  copycat: [
    { phase: 'show', text: 'The TV lights up a pattern of animals, each with its own call.' },
    { phase: 'input', text: 'Copy it on your phone in the same order. Frog, duck, frog.' },
    { phase: 'result', stay: 1, text: 'A mistake costs a heart. Every round the pattern gets one longer.' },
  ],
  hunt: [
    { phase: 'get', text: 'The TV calls out something to find, like "Find something RED!"' },
    { phase: 'go', stay: 2, text: 'Run and touch something that matches, anywhere in the room. Tap your phone when you are touching it.' },
    { phase: 'done', stay: 1, text: 'The first three back score the most.' },
  ],
  bridge: [
    { phase: 'build', stay: 1, text: 'Everyone gets the same gap. Drag pieces into place on your phone to hold up every joint in the road. Steel is twice as strong as wood.' },
    { phase: 'bolt', stay: 0, text: 'Then loosen one bolt on someone else\'s bridge, and tighten one of your own.' },
    { phase: 'drive', text: 'The truck crosses every bridge. Watch for the loose bolt.' },
    { phase: 'result', stay: 1, text: 'Getting across scores, and so does money you didn\'t spend.' },
  ],
  medals: [
    { phase: 'event', text: 'Every round is a different event, from free throws and darts to penalty kicks, high dive and slalom.' },
    { phase: 'play', stay: 3, text: 'Everyone plays the event at once on their own phone. The TV shows all of you together.' },
    { phase: 'result', stay: 2, text: 'The best three get gold, silver and bronze. The last event counts double.' },
  ],
  getaway: [
    { phase: 'pick', text: 'Everyone races to the van. On your phone, play a card from 1 to 6. Nobody else can see it.' },
    { phase: 'go', stay: 4, text: 'If two people play the same card, only the one furthest back gets through. Then the lowest card goes first.' },
    { phase: 'pick', stay: 1, text: 'Land on somebody and they go back three spaces. The first one to the van wins.' },
  ],
  flashlight: [
    { phase: 'pick', text: 'You are in a dark mansion with a flashlight. On your phone, pick a spot to sneak to and point your light. Nobody else can see it.' },
    { phase: 'go', stay: 6, text: 'Then everyone moves in the dark, and all the lights come on at once.' },
    { phase: 'result', stay: 1, text: 'You score for everyone in your light, and for not being caught. Hold on to the ruby and it pays you every turn.' },
  ],
  groan: [
    { phase: 'pick', text: 'One neighbor is a zombie. On your phone, pick to stay put or go one street over. Nobody else can see it.' },
    { phase: 'go', stay: 3, text: 'Then the whole town moves at once.' },
    { phase: 'result', stay: 1, text: 'If you end up with a zombie, you become one and hunt. Survivors score every hour, and zombies score for every bite.' },
  ],
  boat: [
    { phase: 'aim', text: 'Two teams share one deck. On your phone, pick where to run. Presents near the rails are worth more, but the further out you stand, the more you tip the boat.' },
    { phase: 'go', stay: 3, text: 'Then everybody runs at once, the deck leans to the heavy side, and everything loose slides.' },
    { phase: 'result', stay: 1, text: 'Stay dry next to a present and you keep it. Everyone who goes overboard is 100 for the other team, and climbs back on next turn.' },
  ],
  lob: [
    { phase: 'build', stay: 2, text: 'One against one. Your snow fort has a weapon in every room. On your phone, move them around and add some blocks.' },
    { phase: 'aim', text: 'Then pick a weapon and drag to aim. Nobody else can see it. Throw through the ring and your snowball gets better.' },
    { phase: 'go', stay: 3, text: 'All the snowballs fly at once, in every battle. Knock out the bottom and the top comes down.' },
    { phase: 'result', stay: 1, text: 'You score for blocks, for hitting your rival and for burying weapons. Bring the whole fort down for a lot more. Nobody is ever out.' },
  ],
  stunt: [
    { phase: 'aim', text: 'You are a human cannonball. On your phone, put one prop on the stage, then aim yourself at the cushion. Nobody else can see it.' },
    { phase: 'go', stay: 4, text: 'Then all the new props appear, and everybody gets fired at once.' },
    { phase: 'result', stay: 1, text: 'You score for ending up on the cushion, more in the middle. If you miss, whoever touched you last gets the points, even if it was only their prop.' },
  ],
  bumpoff: [
    { phase: 'aim', text: 'Everyone is on one float. Tap where you want to charge on your phone, or brace. Nobody else can see it.' },
    { phase: 'go', stay: 3, text: 'Then everyone goes at once, and nobody knows what will happen until it does.' },
    { phase: 'result', stay: 1, text: 'You score for everyone you knock in. If you go in, you throw water balloons at the others until the next float. Last one standing wins it.' },
  ],
  pie: [
    { phase: 'ready', text: 'Eyes on the TV. Put your thumb anywhere on your phone and drag to move your character.' },
    { phase: 'play', stay: 3, text: 'One player has a hot pie. Bump into someone to hand it over.' },
    { phase: 'burst', stay: 1, text: 'Nobody knows when it bursts. Whoever is holding it gets nothing, and everyone else scores.' },
  ],
  freeze: [
    { phase: 'dance', text: 'Music plays on the TV. Everybody dance!' },
    { phase: 'freeze', stay: 1, text: 'When the music stops, freeze and tap your phone as fast as you can.' },
    { phase: 'result', stay: 1, text: 'The fastest freezers score the most. Tap while the music is still playing and you sit that round out.' },
  ],
  haunted: [
    { phase: 'question', text: 'Answer the question on your phone. A right answer lights your lantern, and faster is worth more.' },
    { phase: 'search', text: 'Then everyone searches a room of the house: pick one of four spots.' },
    { phase: 'searchReveal', stay: 2, text: 'Two spots hide treasure, shared by everyone who picks the same one. A ghost waits in the last and costs you points.' },
  ],
  potato: [
    { phase: 'ready', text: 'Each round has a category, like "Food & drink".' },
    { phase: 'live', stay: 2, text: 'Whoever holds the bomb types something in the category starting with the next letter: A, then B, then C…' },
    { phase: 'boom', stay: 1, text: 'Miss it and you are out of the round. The last one standing gets a bonus.' },
  ],
  mystery: [
    { phase: 'roles', text: 'Everyone plays a guest at the manor. One of you is secretly the thief.' },
    { phase: 'act', text: 'There are three acts. In each one the TV shows clues for everyone, and your phone shows clues only you know.' },
    { phase: 'act', stay: 2, text: 'Share what you know out loud. Careful. The thief will lie.' },
    { phase: 'accuse', text: 'At the end, everyone accuses on their phone: who took it, what they hid it in, and when.' },
    { phase: 'reveal', text: 'Get it right and the guests win. Get it wrong and the thief gets away.' },
  ],
  bracket: [
    { phase: 'write', text: 'Everyone answers the same prompt, like "The worst thing to say at a wedding."' },
    { phase: 'predict', text: 'Predict which answer will win the whole bracket. You can\'t pick your own.' },
    { phase: 'vote', stay: 1, text: 'Answers face off two at a time and the room votes. Winners move on.' },
    { phase: 'result', stay: 1, text: 'Score for every vote your answer gets.' },
    { phase: 'champ', stay: 1, text: 'A bonus for the champion, and a big bonus for predicting it.' },
  ],
  faker: [
    { phase: 'read', text: 'Every phone shows the same instruction except one, which says something a little different. Nobody knows whose.' },
    { phase: 'go', text: 'On GO, everyone does what their phone says, at the same time, out in the open.' },
    { phase: 'talk', text: 'Then the TV shows the room\'s instruction. Talk it over and vote.' },
    { phase: 'result', stay: 2, text: 'Far away? Join on a video call, and pose on your phone.' },
  ],
  rebus: [
    { phase: 'solve', stay: 2, text: 'Every round is a different puzzle: a word picture, emoji, scrambled letters, or a picture that slowly clears.' },
    { phase: 'solve', stay: 4, text: 'Type what it says on your phone. You get three wrong guesses a puzzle.' },
    { phase: 'solve', twist: 'jam', text: TWO_TWISTS },
    { phase: 'reveal', stay: 1, text: 'Faster answers score more.' },
  ],
  straight: [
    { phase: 'claim', text: 'Your phone shows your secret number, one to nine. Claim any number you like. A bigger claim scores more.' },
    { phase: 'call', text: 'Now every claim is on the TV. Think someone is lying? Call them. Or trust everyone.' },
    { phase: 'reveal', stay: 2, text: 'The real numbers flip over. A liar who gets called scores nothing, and the callers get paid.' },
  ],
  tower: [
    { phase: 'type', text: 'Every round is a top-ten list, like the ten biggest moons in the solar system.' },
    { phase: 'type', stay: 4, text: 'Type as many answers as you can on your phone, all at the same time. Three wrong guesses and you are out for that list.' },
    { phase: 'reveal', stay: 3, text: 'Then the trail lights up from camp ten, at the foot of the mountain. Camps lower down pay more.' },
    { phase: 'result', text: 'An answer only you found pays double. Stop before three strikes, and the ones you have left pay too.' },
  ],
  debate: [
    { phase: 'topic', text: 'Two players argue something silly, like whether cereal is soup.' },
    { phase: 'write', stay: 2, text: 'The two debaters type one line each, at the same time. Short and punchy wins.' },
    { phase: 'pick', ph: 2, text: 'Then everyone else secretly picks the line they liked.' },
    { phase: 'pull', stay: 3, ph: 2, text: 'Now tap as fast as you can to pull the rope your way. Win the pull and you score too.' },
    { phase: 'after', text: 'Three lines each, then the rope decides.' },
  ],
  describe: [
    { phase: 'describe', text: 'One player gets a picture of a few shapes, and nobody else can see it.' },
    { phase: 'describe', stay: 4, ph: 1, text: 'They describe it out loud. Everyone else draws what they hear on their phone. No peeking, no pointing.' },
    { phase: 'vote', ph: 1, text: 'Then the real picture goes up next to every copy. Vote for the closest one.' },
    { phase: 'result', stay: 1, ph: 1, text: 'Votes score for each copy\'s artist, and the describer scores for the best one.' },
  ],
  monster: [
    { phase: 'head', text: 'Everyone draws a head, then a body, then some legs, without seeing anyone else\'s.' },
    { phase: 'name', text: 'The TV stitches parts from three different players into one monster each. Give a name to a monster you didn\'t draw.' },
    { phase: 'vote', stay: 2, text: 'Then the monsters parade across the screen. Vote for your favorite.' },
    { phase: 'result', stay: 1, text: 'Votes score for the namer and for all three artists.' },
  ],
  fairpoint: [
    { phase: 'write', text: 'Everyone gets a ridiculous opinion and writes one line to defend it. Then you answer someone else\'s with a comeback.' },
    { phase: 'hear', text: 'Each opinion goes up with its case and its comeback. Everyone else taps Fair point or Not buying it.' },
    { phase: 'result', stay: 1, text: 'The case scores for every Fair point, the comeback for every Not buying it.' },
  ],
  cookiejar: [
    { phase: 'pass', text: 'Three cookies each. On your turn, only you see how many are left. Take your three, or sneak one or two extra.' },
    { phase: 'claim', ph: 1, text: 'Some cookies went missing. Everyone says how many they found. You can lie.' },
    { phase: 'vote', stay: 2, text: 'The TV shows where the numbers stop adding up. Argue it out, then vote for the Cookie Thief.' },
    { phase: 'result', stay: 2, text: 'Every vote for a thief takes back what they sneaked. Sneak two, and each vote costs you two.' },
  ],
};
