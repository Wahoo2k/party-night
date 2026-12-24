# Party Night design rules

Ten rules every game is held to. Tall Tales is the reference game. Each rule says where it is enforced: "shared"
means one piece of code does it for every game; "per game" means each game has to do it itself.

1. **A reveal is a sequence, never a single frame.** Show the answer, pop in who picked it one at a time, then the
   verdict, then the points. Each beat has its own sound. *Per game.* Use `data-beat="1..n"` on elements (the TV
   shows them in order, 1.1 s apart) or time them yourself as Tall Tales does.
2. **Nothing gives the result away early.** Score chips, captions, phones and the narrator wait for the last beat.
   *Shared* for score chips and phones (`holdScores` in js/tv.js: in any phase named reveal/result/score/answer/
   roundEnd/tally/show, chips keep the old totals and phones are not updated until the beats finish). *Per game* for
   captions and narration. A game that times its own reveal sets `meta.ownReveal`.
3. **Points are an event.** Big type on the thing that earned them, then they land on the player's chip: the chip
   bumps, "+N" rises off it, the points sound plays. *Shared* for the chip (`holdScores`); *per game* for the big
   call on the thing that earned them.
4. **The screen never changes size or rebuilds while you look at it.** Reserve room for what is coming (empty
   slots), draw pop-ups over the layout, update only the part that changed. *Shared*: the stage fit measures layout
   height only. *Per game*: slots and partial updates.
5. **The question gets the room.** Who has finished is a tick on each score chip, not a list mid-screen; what people
   must read from the couch is the biggest thing on the TV. *Shared* (`decorate` in js/tv.js turns status lists into
   ticks).
6. **Turn changes are announced.** *Shared* for any game whose heading reads "Name's turn" (`turnBanner`). Games
   that show turns another way (seats round a table) do it themselves.
7. **The phone always says exactly what to do now.** One plain sentence, with an example where it helps. Never
   "nothing to do" above "your turn". *Per game.*
8. **No sound plays the same way twice running.** *Shared*: cue sounds rotate through stand-ins (`SOUND_KIN`), short
   effects shift in pitch, and recorded extra takes (`name-2.mp3`…) are picked at random. Inside a game, rotate
   between sounds for a repeated moment.
9. **Bots never decide for a person.** They wait and follow, or stay out. *Per game* (`botAct`).
10. **Don't start with a blank page.** Offer ideas to tap, with "write your own" as the option. *Per game.*

Also (standard practice, see AUDIT.md for status): readable from three metres; every wait shows who we are waiting
for; a player who drops can rejoin where they were; a round never stalls on one person (timers and host skip);
nothing needs colour alone; safe area for TV overscan; input answers within a tenth of a second; first game
playable in under a minute.

## Phone screens (5 Dec 2026, Tom: "same design principles across all")

Every game's phone screen follows these, and all are *shared* (js/play.js, the last block of css/app.css), so a new
game gets them without doing anything.

11. **Read at the top, tap at the bottom.** The card fills the screen. The prompt and status are at the top; the first
    thing that can be tapped, and everything after it, sits at the bottom in thumb reach (`fitReach` opens `.reachgap`
    above it). A map grows to fill the room instead (`.pdpad`, or mark an element `data-grow`). While the keyboard is
    up the screen stays compact. Per game: put what is read before what is tapped in `renderPhone`.
12. **Nothing floats over the game.** No floating buttons on a player's phone. "How to play" is the first thing in the
    ⋯ menu. The host's crown, the testers' flag and the side game's button sit in one bar at the bottom (`#hostbar`);
    a phone with none of them has no bar.
13. **One message per screen.** The bar at the top says "Your move" or "Watch the TV" and at most one short line. If
    the screen already says the same thing, the line goes; if the screen's own heading says "Watch the TV", the bar is
    the calm one even when something optional can be tapped.
14. **Thumb-sized.** Anything tapped during play is at least 44 px tall (every `.btn` in a game, color keys, brush
    sizes); choices in a `.row` share the width equally.
15. **The header clears the notch.** Menu, game name, room chip and the time-left clock all start below it.
16. **Lobby: you first.** Your character, then who is here, then extras (survey, prompts). The remote player's Start
    button stays at the bottom of the screen. It fits one screen: extras are folded to one line (`.lfold`) and rows close up (`fitLobby`).
17. **Give way before scrolling.** A screen that would run past the bottom tightens in steps, the same way in every
    game (`fitReach` adds `.tight`, `.tighter`, `.tightest` to the card): closer spacing, shorter buttons and a smaller
    picture; then no standing and no "Aim at" row; then no cheer row; then the whole card a little smaller (down to 84%, not
    where a finger draws or drags). Only after that does it scroll. A drawing pad or color wheel takes the room left.

17b. **Your character answers for you.** After a round your own character shows big on your phone with your points:
    jumping when you scored, drooping when you lost some or most of the room scored and you didn't. Shared (`youCard` in
    js/play.js); a game with its own result card (`payCard`) gets the character standing on it. It gives way first.
17c. **One thing or the other: two picture cards.** A choice of two on a phone is two big cards side by side with a picture
    each (`pick2` in js/pick2.js), never two text buttons. Pictures come from tools/clips/pickkit.py.

To look at every phone screen of a game: `node tools/phoneshots.mjs <outdir> <id...>` (pictures step by step at
390×844 with the notch's numbers in, plus measurements in `<id>.json`).

## Look, play and sound (7 Dec 2026, Tom's standing taste rules)

Gathered from Tom's decisions (`claude/02-decisions.md` in the project) so every game and every review uses one list.
The cc-polish-check, cc-new-game and cc-playtest-fixes skills point here.

18. **Family-friendly, never childish.** Adults must want to play. No balloon backgrounds, storybook-cute art or plain
    animal-emoji characters. Grown-up games use the dark stage look. *Per game.*
19. **Each game has its own look.** Its own colours, layout and motion, not a shared frame (`tools/looks.py`). Card
    games share the felt table; Werewolf keeps its own. *Per game.*
20. **Smoothness beats decoration** (Tom, 2 Dec). No blur or full-screen moving layers over a game being played;
    motion belongs to reveals, menus and the time between games. Run `tools/perf.mjs` before and after a visual
    change. *Shared* for Smooth mode (`js/smooth.js`); *per game* for everything else.
    A screen wipe plays only between rounds, at most every 3 minutes (Tom, 22 Dec), and is made from the game's own objects
    (Tom, 24 Dec; `WIPES` in js/tv.js). It covers the whole screen before anything behind it changes. A game opts in
    with `WIPE_TO`, the steps that open a new round without a round card of their own.
21. **Covers are drawn game boxes.** One emblem, the title lettered on the box, a tagline, the logo and a spine
    (`tools/boxes.json`). No player counts, no coloured dots, no name written over the picture in the launcher.
22. **Nobody sits and watches.** Everyone plays at once. If a player has nothing to do for more than a few seconds,
    give them something (a guess, a bet, a vote). *Per game.*
23. **Works for the whole room.** At the game's minimum and maximum player count, for a remote player, and with an
    audience past the cap where it fits. A full-room reveal shows six at a time. *Per game.*
24. **Rounds run themselves.** Big reveals wait for the remote's Next, up to 20 s, so people can laugh. *Shared* for
    the wait; *per game* for marking which screens are reveals.
25. **Twists can't be missed.** When one is played, something flies between characters; the phone shows how many are
    left and greys the button out when they are spent. *Shared* (`js/twists.js`).
26. **Characters react.** Each character reacts to the game's key moments with its own sound. *Per game* for which
    moments count.
27. **Every game ends on the podium.** Top three on stands (a team podium for team games), then tonight's standings.
    The how-to is short and "Show me a round" works. *Shared.*
28. **The host is recorded, and stays in character.** Recorded clips only; no player's name or the product name in a
    line; dry, teasing, never mean. A line said every round comes from `js/games/say.js`. Hover and focus sounds stay
    subtle. *Shared* for the pools; *per game* for its own lines.
29. **Our own format.** A game that drifts toward a TV show's or another product's look, board, prop or name goes on
    the attorney list before it ships. Own names and art only. *Per game.*
30. **Every game waits to be started.** The title plays and holds (2.5 s), then a ready screen with Start and Play a
    sample round on the TV and on every phone; the game starts only from there. The sample round never runs by itself.
    Play again stops there too. Games with sides ask everyone for Ready. (Tom, 20 Dec; `introTitle` and `renderIntro`
    in js/tv.js.)
