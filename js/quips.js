import { SLANG, SLANG_QUIPS, MORE_QUIPS, SIX_SEVEN_LINES } from './slang.js';
import { rec, clipId, sentences } from './recorded.js';
import { forRoom } from './games/say.js';
// The host's personality: short lines grouped by moment, shared by every game. Dry and teasing, never about a named
// player, so each one can be recorded once. Three voices: the host, a gentler set for kids' games, and the night narrator.
export const QUIPS = {
  host: {
    // Game Show Night (5 Dec): the show's own moments.
    showStart: ["Welcome to Game Show Night! Three rounds, rising stakes, and one very big final.", "It's Game Show Night. Every round pays into your bank, and the stakes go up every time.", "Lights, cameras, mild panic. Welcome to Game Show Night."],
    showRound2: ["Round two. The stakes just doubled.", "On to round two, where everything counts double.", "Round two. Same rules, twice the money."],
    showRound3: ["Round three. Triple stakes. This is where banks are made.", "Final round before the big one. Everything counts three times.", "Round three, triple stakes. No pressure."],
    showFinal: ["This is it. The Big Final. Your bank is your coins.", "Welcome to the Big Final. Bet your bank, and mind the trapdoors.", "The Big Final. One question. Everything on the line."],
    showWin: ["And that's the show! We have a champion.", "Game Show Night is over. The biggest bank takes it all.", "That's a wrap on Game Show Night. Thank you, contestants."],
    // Night for Two (5 Dec): three games head to head.
    twoStart: ["Night for Two. Three games, head to head. Loser does the dishes.", "Just the two of you. Three games. Somebody is going to be unbearable about this.", "Welcome to Night for Two. Best of three, and no crowd to hide in."],
    twoWin: ["Best of three, settled. One of you may now gloat.", "That's the night. One winner, one runner-up, and nobody else to blame.", "Three games, one champion. Rematch whenever the other one is ready."],
    twoTie: ["All square after three. That settles nothing. Play another.", "A tie. Nobody does the dishes, or everybody does."],
    start: ["Phones out. Dignity optional.", "Let's begin. Try to look like you know what you're doing.", "Here we go. Remember, it's only a game. A game you could lose.", "Everybody ready? Too late, we're starting.", "Good luck. Some of you will need it more than others.", "Let's play. May the least confused person win.", "Settle in. This is where friendships get tested.", "And we're off. No pressure, but everyone is watching.", "Deep breath. Thumbs ready. Let's go.", "Welcome back to your regularly scheduled bad decisions."],
    waiting: ["No rush. The rest of us will just age quietly.", "Still waiting on a few of you. Take your time. We have snacks.", "Somebody is thinking very hard. It's adorable.", "The clock is ticking, and so is everyone's patience.", "If you're waiting for inspiration, it isn't coming.", "A few of you are still typing. Novelists, apparently.", "We can all see who's holding things up. No names.", "Any day now. Truly, any day.", "Some of you finished ages ago. Some of you are still reading the question.", "Fun fact: you can just pick one."],
    thirty: ["Thirty seconds left.", "Thirty seconds. Panic accordingly.", "Half a minute. Wrap it up.", "Thirty seconds. This is not a drill.", "Thirty seconds left. Bold choices only.", "Thirty seconds. Whatever you've got, send it.", "The clock says thirty. The clock does not negotiate."],
    timesup: ["Time's up!", "And that's time. Whatever you had is what you've got.", "That's it. The clock has spoken.", "Time's up. I hope you're proud of that.", "And stop. No, really, stop.", "Time. If you didn't answer, that was also an answer.", "Hands off the screens. We're done here.", "The buzzer wins again."],
    reveal: ["Let's see who's about to regret their choices.", "Moment of truth. Brace yourselves.", "Let's find out what you people did.", "The results are in. Some of you should sit down.", "Here comes the part where we judge each other.", "Let's see how that went. I have concerns.", "Time to face the consequences.", "Drumroll, please. Actually, I'll handle it.", "Let's look at the damage.", "Alright. Nobody look smug yet."],
    allright: ["Everyone got that one. Don't get used to it.", "A clean sweep. I'm almost impressed.", "All correct. The questions will get harder. I'll see to it.", "Everybody's right. How suspicious.", "Full marks all round. Enjoy this feeling while it lasts."],
    allwrong: ["A perfect score, if the goal was zero.", "Nobody got it. Not one of you. Incredible.", "Wrong, wrong, and also wrong.", "That's a clean sweep of incorrect.", "Well. At least you were all wrong together.", "Zero for everyone. Very fair, really.", "I've seen better guesses from a houseplant.", "No points awarded. None deserved."],
    tie: ["A tie. Nobody's happy. Perfect.", "It's a tie. You'll just have to share. Gross.", "Dead even. How deeply unsatisfying.", "A tie! Settle it in the parking lot.", "Tied. Somebody is going to demand a rematch.", "It's a draw. Everybody wins, which means nobody does."],
    runaway: ["Somebody's been practicing. Suspicious.", "We have a runaway leader. Everyone else, do something.", "One of you is making this look easy. Rude.", "That lead is getting embarrassing for the rest of you.", "Somebody call for help. This is a rout.", "The gap is growing. So is the resentment."],
    close: ["It's close. Uncomfortably close.", "Neck and neck. Somebody's about to be very annoyed.", "Anyone's game. Try not to choke.", "A point or two in it. No pressure at all.", "This is tight. Be nice to each other. For now."],
    lastplace: ["And at the bottom, someone who is here for the snacks.", "Last place is still a place.", "Somebody has to be last. Thank you for your service.", "The view from the bottom is very relaxing, I'm told.", "Down at the bottom, a brave soul with nothing left to lose."],
    final: ["Final round!", "Final round. Make it count.", "Last round. This is where it all falls apart.", "Final round! Points are still up for grabs. Grab them.", "One round left. Heroes and villains will be decided.", "Last chance. No one remembers who led at halftime.", "Final round. Leave nothing in the tank."],
    gameover: ["That's the game. Friendships may resume.", "And that's that. Shake hands. Or don't.", "Game over. Somebody's going to bring this up for weeks.", "That's a wrap. The scoreboard never lies.", "Done! Winners gloat, losers demand a rematch.", "That's the game. Please collect your dignity on the way out.", "And we're finished. What a journey. What a mess.", "It's over. You can all relax your thumbs."],
    winner: ["A worthy champion. Barely.", "Take a bow. A small one.", "The crown is yours. Try to be humble about it.", "Well played. Everyone else, better luck next time.", "A deserved win. I checked.", "Enjoy it. They'll be coming for you next game."],
    pause: ["Paused. Go on, get your snacks.", "We'll wait. We're very patient. Mostly.", "Paused. Nobody peek at anyone's phone.", "Taking a break. The clock is holding its breath.", "Paused. Hydrate. Stretch. Plot."],
    resume: ["And we're back.", "Break's over. Faces forward.", "Back to it. Where were we? Oh yes. Chaos.", "Resuming. I hope you used that time wisely.", "And we're live again."],
    join: ["A new challenger appears.", "Somebody new just walked in. Act natural.", "Fresh competition. Lovely.", "Welcome aboard. You've missed nothing important.", "One more for the pile. Welcome."],
    lobby: ["Whenever you're ready. No, really, take your time.", "Pick a game. They're all good. I made sure.", "Still deciding? It's a party game, not a mortgage.", "I'll just wait here. In the TV. Alone.", "Somebody grab the remote and be brave.", "The room code is right there. It isn't going to scan itself."],
    again: ["Again? Bold. Let's go.", "A rematch. Somebody has a score to settle.", "Round two. Same people, new grudges.", "Back for more. I respect it."],
    streak: ["Somebody is on a roll. Somebody else should do something about it.", "Three in a row. This is getting rude.", "One of you has figured this game out. The rest of you, take notes.", "That's a streak. Enjoy it. Streaks end badly.", "Again? Leave some points for the others."],
    leadchange: ["We have a new leader. Act like you've been here before.", "The lead changes hands. Somebody's evening just got worse.", "New name at the top. Don't get comfortable.", "And just like that, a new front runner.", "The top spot has a new tenant."],
    comeback: ["From the bottom to the top. I did not see that coming.", "Last place a minute ago. Leading now. Unbelievable.", "That is a comeback. Somebody write this down.", "Dead last to first. The rest of you have no excuse."],
    crowd: ["The crowd has opinions.", "Lots of feelings in the room right now.", "I can barely hear myself over all that.", "Somebody out there is very invested.", "The audience is restless. I like it."],
    tomato: ["Tomatoes. In my studio.", "Who keeps throwing fruit?", "A tough crowd tonight. Very tough.", "Save some produce for dinner, please."],
    crown: ["Somebody walked in wearing a crown. Let's see how long that lasts.", "The champion is back. Everyone else, you know what to do.", "There's a crown in the room. It looks heavy.", "Reigning champion on the floor. No pressure.", "Somebody won the last one. They'd like you to know."],
    cap: ["Somebody is wearing the cone of shame. Tonight is about redemption.", "Last game's last place is back for more. Brave.", "There's a silly hat in the room. Only one way to get rid of it.", "The cone stays on until somebody else earns it."],
    rare: ["I had a dream once that I was a toaster. Anyway.", "Between us, I never read the rules either.", "If anyone asks, I was here the whole time.", "I've been told to smile more. I don't have a face.", "Sometimes I wonder what the other TVs are doing tonight.", "Quick reminder that I live in here. Please dust occasionally.", "I'd applaud, but, you know. No hands.", "Fun fact: I made up the last fun fact.", "Is it warm in here, or is that just the processor?", "One day I'll host something classy. Today is not that day.", "I'm contractually obliged to say this is going well.", "Somebody's phone is at four percent. I can feel it."],
    awards: ["And now, the awards nobody asked for.", "Time to hand out some trophies. Imaginary ones.", "Let's honor tonight's heroes. And everyone else.", "The votes are in. By which I mean I decided."],
  },
  kids: {
    start: ["Ready, set, here we go!", "Let's play! This is going to be fun.", "Eyes on the screen, everybody!", "Wiggle your fingers. It's game time!", "Here we go! Do your best!"],
    waiting: ["Take your time. We're cheering for you!", "Almost there! A few more friends to go.", "Still thinking? That's okay!", "We're waiting. Nice and patient."],
    thirty: ["Thirty seconds left!", "Thirty seconds. You can do it!", "Hurry, hurry! Thirty seconds!"],
    timesup: ["Time's up!", "Ding ding! That's time.", "And stop! Great job, everyone.", "Time! Hands in the air!"],
    reveal: ["Let's see how everybody did!", "Drumroll, please!", "Ready for the big reveal?", "Here it comes!"],
    allright: ["Everybody got it! High fives all round!", "Wow, you all knew that one!"],
    allwrong: ["Ooh, that one was tricky!", "Nobody got it. That's okay, try the next one!"],
    tie: ["It's a tie! You both win!", "A tie! Everybody cheer!"],
    final: ["Final round!", "Last round. Give it everything!", "One more round. Let's finish strong!"],
    gameover: ["That's the game! Great playing, everyone!", "All done! Give yourselves a big clap.", "The end! You were all amazing."],
    winner: ["Hooray for our winner!", "What a champion!", "Take a bow, superstar!"],
    pause: ["Paused. Snack break!", "We'll wait right here."],
    resume: ["And we're back!", "Let's keep going!"],
    join: ["A new friend is here!", "Welcome! Come and play!"],
    again: ["Again! Again!", "One more time. Let's go!"],
  },
  night: {
    start: ["Draw the curtains. The night is about to begin.", "Gather close. Not everyone here can be trusted.", "The village is quiet. It will not stay that way.", "Sit down, friends. One of you is lying already."],
    waiting: ["The night is patient. I am less so.", "Someone is still deciding. The dark does not mind waiting.", "Choose, villagers. The moon is watching.", "Take your time. The wolves certainly are."],
    thirty: ["Thirty seconds left.", "Thirty seconds. Then the talking ends.", "Half a minute of daylight remains.", "Thirty seconds. Choose your words, and your enemies."],
    timesup: ["Time's up!", "The talking is over. Now you must choose.", "Silence. The time for arguments has passed.", "Enough. The village must decide."],
    reveal: ["Let us see what the night has done.", "The truth walks in. Not everyone will like it.", "Now we learn who to mourn. And who to blame."],
    tie: ["The village could not agree. How convenient, for some.", "A split vote. The guilty breathe a little easier."],
    final: ["Final round!", "One last night. Sleep lightly.", "This is the end of it, one way or another."],
    gameover: ["And so the story ends. Lock your doors anyway.", "The village will remember this night. Some of it.", "It is over. You may stop looking at each other like that."],
    pause: ["The night holds still.", "We wait. The dark is in no hurry."],
    resume: ["The night goes on.", "Where were we? Ah yes. Suspicion."],
    join: ["A stranger arrives in the village.", "Another soul joins us. How brave."],
  },
};
// Extra jokes (and, while SLANG is on, the slang lines) go into the same pools, so every game gets them.
// Deeper kids' and night sets (6 Dec): each had two to four lines a moment against the host's five to twelve. The kids'
// lines are built almost entirely from sentences the host voice already has a clip for (a clip is one sentence, found
// by its words), so they cost nothing to add. The night narrator's are new and wait for a recording; until then
// quip() below never deals a line that has no clip. The night set also gains the scoring moments (all right, all
// wrong, streaks, the lead) that used to fall through to the host's wording, which the night voice has no clips for.
const TOPUP = {
  kids: {
    start: ['Deep breath. Thumbs ready. Here we go!', 'Get ready! Here we go.'],
    waiting: ['No rush. Take your time.', "Any day now. We'll wait right here."],
    thirty: ['Thirty seconds left.', 'Half a minute. You can do it!', 'Thirty seconds. Make it count.'],
    timesup: ['Time! Pencils down.', 'And stop. Well done!'],
    reveal: ["Let's see how you did.", 'Moment of truth. Here it comes!'],
    allright: ['All correct! Well done!', 'Everybody got it!', 'Full marks all round. High fives all round!'],
    allwrong: ['So close!', 'Not this time. On we go.', 'Nobody got it! Good try.', 'Not quite. Next one!'],
    tie: ["It's a tie!", "It's a tie! Well done!", "It's a tie! High fives all round!"],
    final: ['Final round. Make it count.', 'Last one. Good luck!', 'Final round! Here we go!'],
    gameover: ['And that is the game. Thanks for playing!', "That's the game! Well done!", 'All done! Thanks for playing!'],
    winner: ['We have a winner. Well done!', 'And we have a champion!'],
    pause: ["Paused. We'll wait right here.", "Taking a break. We'll wait right here."],
    resume: ["And we're back.", "And we're back! Here we go!", "Back to it. Let's keep going!"],
    join: ['Welcome aboard. Come and play!', 'Somebody new just walked in. Welcome!', 'A new friend is here! Welcome!'],
    again: ['Again!', 'Here we go again.', "Back for more. Let's go!"],
    streak: ['Three in a row. Well done!', 'Somebody is on a roll.', "That's a streak. Well done!", 'Somebody is on a roll. High fives all round!'],
  },
  night: {
    start: ['Lights low. Voices lower.', 'Come in. Mind the dark.'],
    waiting: ['Still choosing. The dark has all night.', 'Somebody hesitates. The shadows notice.'],
    reveal: ['Let us see what the dark was hiding.', 'Here comes the truth. Hold on to something.', 'Now we find out. Steady yourselves.'],
    tie: ['Dead even. The night dislikes a draw.', 'A tie. Nobody sleeps easy.'],
    final: ['The last round. The dark is listening.', 'One more. Then we count who is left.'],
    gameover: ['That is the end. You may breathe again.', 'The night is over. Most of you made it.'],
    pause: ['A pause. Even the shadows wait.', 'Hold still. Nothing moves until you return.'],
    resume: ['We go on. The dark kept your place.', 'Back so soon. Good.'],
    join: ['One more in the dark. Welcome.', 'A new face. Do sit down.'],
    allright: ['All of you were right. How unsettling.', 'Not one mistake. The night is impressed.', 'Every answer correct. Something is watching, and it approves.', 'All correct. Enjoy it while the candles last.'],
    allwrong: ['Not one of you. The dark is delighted.', 'All wrong. The shadows are laughing.', 'Nobody had it. How very quiet it has become.', 'Wrong, every one. The night keeps count.'],
    winner: ['One of you outlasted the night.', 'A winner. The dark bows, slightly.', 'You made it through. Well played.', 'The night has a favorite.'],
    streak: ['Somebody is on a roll. The dark has noticed.', 'Again and again. Uncanny.', 'Somebody cannot miss. Be wary of them.'],
    leadchange: ['A new leader steps out of the shadows.', 'The lead changes hands. Quietly.', 'Somebody new is in front. For now.'],
    lastplace: ['Somebody is at the back, where it is darkest.', 'Last place. The shadows are closest there.'],
    again: ['Once more into the dark.', 'Back again. Brave, or forgetful.', 'Another night. You were warned.'],
    runaway: ['One of you is far ahead. Alone, out there.', 'A long lead. The others can barely see the lantern.'],
    close: ['It is close. Uncomfortably close.', 'Nothing between them. The night holds its breath.'],
    comeback: ['Back from the dark. Nobody expected that.', 'A return from the very back. Eerie.'],
  },
};
for (const add of [MORE_QUIPS, SLANG ? SLANG_QUIPS : {}, TOPUP]) for (const [set, moments] of Object.entries(add)) for (const [m, lines] of Object.entries(moments)) QUIPS[set][m] = [...(QUIPS[set][m] || []), ...lines];
QUIPS.host.sixseven = SIX_SEVEN_LINES; QUIPS.kids.sixseven = SIX_SEVEN_LINES;
const RAREABLE = ['waiting', 'reveal', 'lobby', 'start', 'again', 'gameover'];
const NIGHT_GAMES = ['werewolf', 'midnight', 'haunted'];
const bags = {}, lastSaid = {};
// The lines of a pool that can be heard: every sentence has a clip in this voice. Before the manifest has loaded (and
// in the recording-list tool, which never loads it) that is all of them.
const heard = (pool, voice) => (rec.loaded && rec.have.size ? pool.filter(t => sentences(t, []).every(s => rec.have.has(clipId(voice, s)))) : pool);
// One line for a moment, never repeating until that moment's lines have all been heard. A line with no recording is
// never dealt (6 Dec): it would be a silence where a joke should be. A night moment whose own lines are not recorded
// yet stays quiet, as before.
export function quip(moment, { game = '', kids = false, rnd = Math.random } = {}) {
  const set = NIGHT_GAMES.includes(game) ? 'night' : kids ? 'kids' : 'host';
  // Once in about thirty lines the host says something nobody asked for, in place of a filler line.
  if (set === 'host' && RAREABLE.includes(moment) && rnd() < 1 / 30) moment = 'rare';
  const lines = QUIPS[set][moment] || QUIPS.host[moment];
  if (!lines) return '';
  const all = forRoom(lines);
  const got = heard(all, set === 'night' ? 'night' : 'host'), pool = got.length ? got : all;
  const k = set + ':' + moment;
  if (!bags[k]?.length) {
    bags[k] = [...pool].sort(() => rnd() - 0.5);
    if (bags[k].length > 1 && bags[k][bags[k].length - 1] === lastSaid[k]) bags[k].unshift(bags[k].pop());   // a fresh deck never opens with the line that closed the last
  }
  let t = bags[k].pop();
  if (!pool.includes(t)) t = pool[Math.floor(rnd() * pool.length)];   // the manifest arrived after the deck was shuffled
  return (lastSaid[k] = t);
}
