# Party Night backlog

Things decided to do later, in rough priority order within each group. Updated 26 Nov 2026.

## Needs Tom
- **Playtest on the onn box** with real phones. Check: TV text size, music and reaction volume, timer bar at the top edge, the campfire lobby from the couch, wake lock and reconnect on real phones.
- **Recorded narrator.** Sign up for a voice service, record the 260 lines in `audio/script.json` and `audio/script-games.json`, then wire them in.
- **Dedicated Supabase project** on a paid plan (currently shares the free "mixwise" project).
- **Attorney review** of names, look and kids' privacy before any store listing.
- **Renames to decide:** Bluff → "Tall Tales", Quick Games → "Show of Hands", Missions → "Inside Job".

## Platform
- **Phone apps (iPhone and Android)** as an optional extra to the browser, wrapped from the same code. Main gains: vibration on iPhones, steadier connection, no browser bars. The phone page can already be added to the home screen.
- **Google TV app** wrapper and Play Store listing; then other TV platforms.
- **Purchases:** free tier plus a one-time unlock paid by the host only.
- **Louder animated backgrounds** per game, if the current drifting shapes feel too quiet on the TV.
- **Joining mid-game** in more games (now: Quick Games, Hot Potato, Color Hunt, Freeze Dance).
- **Double points on the last round** in more games (now: Quick Games; Funny Answers already escalates).
- **More game options** using the lobby options row (house rules for more card games, round counts).

## Games
- **Balance of the hidden-role games** (Midnight Wolves, Missions, Word Hunt, Mystery) once real players have tried them. Bot results are not a guide.
- **Split the Room:** keep separate from Quick Games unless playtests say otherwise.
- **Content:** more prompts everywhere; Word Hunt, Truths, Shade and Ladder don't yet remember what a room has seen.
- **Bluff facts:** five were checked against web results; the rest were reviewed from general knowledge only.
- **Illustrated card art** in place of emoji.
- **Clue Crew** hard mode; **Color Clash** stacking rule; **Salad Bowl** funny-misses recap.
- **Second half of the narrator script** added to the Narration Script doc.

## From the evaluation report, still open
- **New games for the gaps:** Two of a Kind (two players), Name That Noise (sound game for kids), Village Fair (a 30-minute mixed playlist with one score).
- **Game Show pack rebuild** on one shared trivia bank.
- **Written cases for Mystery Manor;** more Bomb Squad modules and Haunted Quiz mini-games.
- **Translation readiness:** move game text out of the code; screen-reader labels; high-contrast mode.
- **Content:** the six bank-driven launch games were expanded but not confirmed at three times their original size.
- **Player-written prompts** for Quick Games (Funny Answers has them).
- **Recap card** for Who Said That (Sketch Telephone can save a drawing and a whole chain).
- **A short web address.**
- **The report's nine open questions** (launch size, family or adult lead, hours, budget, testers, cross-store accounts, Mystery Manor theme, Blackjack and Hearts, final name).

## Puzzle ideas parked
- **Real photos** for the mystery-picture puzzles (blurred, pixelated, zoomed). Today they use emoji; photos need licensed images.
- **Art auction game** and **live drawing duel** (the last two of the gaps from the favorites review).

## Painted art
- **Done:** painted covers for 24 games (all featured games plus Bracket Battle, Act Natural, Room Meter, Brain Teasers), and the full Werewolf set (backdrop, four role portraits, two ending scenes). Files are in `art/` at about 1600 px.
- **Covers still to make (23):** bluff, trivia, spin, crowd, ladder, cases, letters, agents, blackjack, gofish, bluffcards, hearts, shade, estimate, truths, wordhunt, missions, dares, split, memory, haunted, bomb, mystery.
- **In-game art still to make:** a backdrop for each game world, role cards for Midnight Wolves, picture cards for Charades / Memory Match / Go Fish / Bingo, photo-style images for the Brain Teasers mystery pictures, and ending scenes.
- **How it's done:** generate in Canva through the connector, then move the full-size files into `art/` through Chrome. Prompts and file names are in `art/PROMPTS.md`.

## Art still to do (Nov 27, after the full art pass)
- Done: covers for all 47 games, theme backdrops, Midnight Wolves role cards, animal picture cards (Memory Match, Go Fish), 26 mystery photos (Brain Teasers), winner scenes per theme.
- Not done: picture cards for Charades and Bingo (they are word and number games; would need a new picture mode), and a matched-style redo of the Midnight Wolves portraits.
- Check all art on a real TV and phones (only seen in desktop screenshots so far). art/ is about 23 MB; consider WebP if loading is slow on the onn box.

## Remote play (added Nov 27)
- Done: remote screen page (watch.html, mirrors the TV picture, sounds, title cards, clock), "📺 Show TV" on the phone page, same-room labels for Charades, Act Natural, Freeze Dance, Scavenger Hunt, Secret Missions once a remote screen is connected.
- Not done: built-in voice chat (decided against for now; use a video call), per-game phone layouts, hiding same-room games (they are labelled, not hidden).
- Not tested over the real network (only in local test mode); screen frames with drawings may be large. Move to a dedicated Supabase project before promoting it.

## Recorded audio (plan, Nov 27)
- Decision: one host voice for all games, a second "night narrator" for Werewolf, Midnight Wolves and Haunted Quiz. Generate once (ElevenLabs), ship files with the app, no live generation.
- Script: audio/SCRIPT.md (readable) and audio/lines.json (data), rebuilt by `node test/narration-script.mjs`.
- To do: re-word lines that need a player name; decide whether question banks get recorded; list of sound effects to replace; wire recorded files in with the browser voice as fallback.
- Nov 27: host lines written (js/quips.js, audio/QUIPS.md); name lines given a first automatic re-wording (audio/SCRIPT.md, needs a read-through: some leftovers are thin, e.g. "They were a Seer."); sound and music list with prompts in audio/SFX.md. Fifteen quip moments still need wiring, together with a recorded-audio player that queues lines and falls back to the browser voice.
- Nov 27 (later): narrator now plays recorded clips only, one clip per sentence (js/recorded.js, queue in js/ui.js). The browser voice has been removed entirely (Tom, Nov 27): no clip means no speech, so narration is silent until recordings ship. Recording list: audio/record-list.csv (about 4,000 clips, about 106,000 characters; host and night narrator). Not voiced: sentences with a player's name or typed text. Pick a Case, Crowd Says and Hot Take lists were still growing at 2,000 bot games, so a few rare sentences may be missing. Quip moments wired except everyone-right, everyone-wrong and last place (need per-game knowledge). Music loops still synthesized.
- Music plan (audio/SFX.md): lobby loop, thinking and hurry beds, night ambience, winner music, nine intro stings. All are wired to play when their file exists and to drop in volume under the narrator; none exist yet.
- Nov 27: TV page and remote screen always fit one screen (fitScreen in js/ui.js: compact layout first, then scale; test/fit-e2e.mjs measures all 47 games at four window sizes). On short laptop windows a few busy screens scale to about half size (Secret Missions, Trivia Board game over, Mystery Manor); those want their own tighter layouts. The All games list still scrolls inside its own panel.

## Full review and polish plan (Nov 27)
- Plan doc: https://claude.ai/artifact/EHzsA2u9oRpwcrL8E3GeuR (verdict, findings, bug list, six phases, twelve headliners, audio changes, open decisions).
- Capture script: `SHOTS=<folder> node test/review-shots.mjs funny,werewolf` plays each game with 4 bots and one phone and saves TV and phone pictures per phase.
- Recording stays on hold until the reveal sequencer and new intros exist.

## Polish plan, first pass built (Nov 27)
- Decisions (Tom): plan approved; 24 games at launch, all at headliner polish; self-running rounds by default; TV apps first, browser kept; no balloons anywhere; Ducky Toss becomes a legged animal (goats proposed) with better art.
- Built: full-screen stage (`stageFit` in js/ui.js: design widths 1040/1260/1500, scaled to fill, vw/vh sizes follow the design size through `--vw`/`--vh`), player rail (`.stage.railed`), TV host buttons fade after 5 s idle, self-running rounds (`autoNext` in js/tv.js; setting "Rounds move on by themselves"; per-game `meta.hold` lists phases that wait for the host), phone remote can send a game's own host choices (`meta.remoteActs`, used by Bingo), Funny Answers comic face-off with staged reveal, all-ages table theme replacing balloons.
- Fixed: Bluff phone spoiler, Ducky Toss phone bar, Bingo mode choice on the host phone, tie podium and "1st of 5" on a dead heat, join name field width. How-to sheet no longer pops up in automated tests unless `&help=1`.
- Waiting on Chrome: `art/bg-table.jpg` and `art/win-table.jpg` are generated in Canva (media MAHcIJ_sFnQ and MAHcIN_OemU) but not uploaded; a wood-tone gradient shows until they are.
- Next: reveal sequencer as a shared part (Funny Answers does it in CSS only), between-round scoreboard, end-of-game flow, then headliners 2 to 12; phone polish; goats rework. Self-running rounds need a real-people playtest (it relies on the bots' idea of "nothing left to do").
- Not rechecked after the stage change: the per-game browser tests other than funny, bluff, bingo, ducks, kids, intro, away, watch, remote.

## Polish plan, second pass (Nov 27)
- Table backdrop and winner scene uploaded (art/bg-table.jpg, art/win-table.jpg).
- Reveal beats (shared): mark result parts with `data-beat="1..n"` (or `data-beat-class` to add a class at that moment); `runBeats` in js/tv.js reveals them one at a time with a sound and holds the self-running countdown until 3.5 s after the last beat. Used by Funny Answers, Bracket Battle, Split the Room, Two Truths & a Lie, Who Said That?.
- Between-round standings (`standings` in js/tv.js): full-screen rank list for about 5 s when a game's round number goes up and it has a plain score list; rows slide to the new order. Mirrored to the remote screen as a still list.
- End of game (`afterParty`): Play again / Up next (night playlist first, then an unplayed game from the same shelf that fits the player count) / All games, plus tonight's leaders once two games are done. The games' own Play again and Back buttons are hidden on the stage.
- To do next: headliners 2 to 12 get their own screens; games' own last-screen podiums are now redundant with the rail and can go; standings only fire for games that expose `round` and `scores`.

## Headliners, first three plus GOAT Toss (Nov 27)
- Bluff: index-card answers, stamped lies, the truth lit last. Who Said That?: speech bubble over a line-up; the author's face lifts on the second beat. Both are CSS on the shared stage plus small markup.
- Ducky Toss is now GOAT Toss (id and file stay `ducks`). One painted goat piece (art/goat.png, cut out from a green-screen render) turned to six landings: spot side, plain side, hooves up (5), on all fours (5), nose dive (10), horn stand (15); same side twice 1; two alike x4; different sides "butt heads" and lose the turn; touching "goat pile" loses everything. Slower 2.6 s tumble with bounces across a table. Win line: "<name> is the G.O.A.T.!". New cover (art/ducks.jpg).
- A game can spell out its intro steps with `meta.how` (done for GOAT Toss, Funny Answers, Bluff, Who Said That?) and ask for one stage width with `--stage-w` on its `.stage`.
- Still to do from the twelve: Act Natural, Sketch Telephone, Doodle Bluff, Werewolf, Secret Agents, Taboo Talk, Trivia Board, Spin & Solve. Then twelve more for the launch 24, phone polish, and audio.
- GOAT Toss odds were kept from Ducky Toss (bust about 19%, average 5.7 points a toss, about 30 turns a game with bots); worth a feel-check with real players.

## Headliners 5 to 12 (Nov 27)
- Own screens for Act Natural (cue cards), Sketch Telephone (film strip), Doodle Bluff (gallery wall, brass plaques), Werewolf (a house per player; the window goes dark when they fall), Secret Agents (bigger grid), Taboo Talk (big clock and tally), Trivia Board (category board, full-stage clue), Spin & Solve (full-height wheel). All twelve headliners now have a screen of their own. These eight are CSS only on the shared stage.
- In-game "How to play" boxes are hidden on the stage (the intro screen covers it). Sketch-theme title card size fixed.
- Bug fixed: the end-screen cards reused the class name of Secret Agents' word tiles and broke that grid for about an hour on the live site; the end cards are now `.endcard`.
- Test notes: test/e2e.mjs (full Werewolf game) updated for the hub and end screen and passes. test/audience.mjs, imposter-e2e.mjs and phone-e2e.mjs still click the old in-game Play again / Back buttons and need the same update. The local test server can no longer be left running in the background here; scratch script with-server.sh starts and stops it per command.
- Not yet given a phase-by-phase look: Act Natural vote and result, Werewolf vote and verdict, Trivia Board wager and final, Spin & Solve round end. Needs a pass with real players or slower bots.

## Second twelve (Nov 27)
- Couch-size type for every game on the stage (headings, prompts, clocks, chips), plus own touches for Hot Potato, Quick Games, Bracket Battle (comic face-off), Two Truths & a Lie, Mind Meld, Room Meter, Crowd Says, Brain Teasers, Color Clash, Salad Bowl, Imposter, Memory Match. CSS only.
- Score rows now slide by their place in the list, so rescaling the stage no longer makes them fly.
- Tests brought up to date for the hub and end screen: e2e (Werewolf), audience (now on Funny Answers, since Quick Games lets late joiners play), imposter-e2e, phone-e2e.
- Lighter than the headliners: these twelve got size and styling, not new layouts. Bracket Battle's result and Imposter's vote were not seen on screen (bots too fast).

## Phone polish (Nov 27)
- In a game the phone header is one slim line with the game's name; the phone takes the game's theme colors (`_theme` in the view).
- Host controls moved from a strip under the play buttons to a crown button in the bottom-right corner that opens Next / Pause (Play again / All games at the end).
- Idle phones show your place and points (hidden while everyone is on zero, and in games marked `meta.secret`) and a cheer pad that floats reactions on the TV.
- A two-note chime plays when it becomes your move (after the first tap on the page; phones block sound before that).
- Lobby: pick your animal (first come, first served; message `face`) and wave at the TV.
- Not done: per-game art on the phone header (the cover is set as the header background but mostly hidden under the dark overlay), and a buzz on iPhones (the browser doesn't allow it; needs the phone app wrapper).
- Check on real phones: the bright comic theme background behind the panel, and the header on narrow screens.

## Remaining 23 games (Nov 27)
- Bigger boards, cards and type on the stage for Bingo, Blackjack, Liar's cards, Bomb Squad, Pick a Case, Picture Charades, Copy Cat, Clue Crew, Secret Missions, Estimate & Bet, Freeze Dance, Go Fish, Haunted Quiz, Hearts, Color Hunt, Million Ladder, Letter Lists, Midnight Wolves, Missions, Mystery Manor, Spot the Shade, Split the Room, Secret Word Hunt. Playing cards are one size up on the TV in every card game. CSS only.
- Split the Room's yellow highlight now wraps cleanly.
- Every one of the 47 games has now been through the stage work. Depth differs: 12 headliners with their own layouts, 12 with their own touches, 23 with size and styling.
- Not seen on screen for these 23: Bingo while calling, and most vote/result phases beyond the one or two captured per game.
- Still open from the review bug list: Missions name chip showing an id (not reproduced), Midnight Wolves ending without a winners' moment, Copy Cat heading wrap.

## Join moment, settings, renames (Nov 27)
- Hub: a join box with QR, web address and a large room code along the bottom of the hero, and players' animals popping in as they join. "Add a bot" only shows in local test mode or once a bot exists (it lives under Settings > Testing tools).
- Settings regrouped into Sound, Pace and Room with a one-line hint each; test tools folded away.
- Renames approved by Tom and applied: Bluff is Tall Tales, Quick Games is Show of Hands, Missions is Inside Job. Ids and file names unchanged (`bluff`, `quick`, `missions`). The audio script needs a rebuild before recording (`node test/narration-script.mjs`).
- Next asked for by Tom: a website with game overviews and a way to buy; pricing with a subscription, single games and bundles (see the pricing notes in the plan doc when written).

## Intros, game cards, shelves, keepsake, rough spots, live demos (Nov 27)
- Intros: every game now has written intro steps with an example. They live in one file, `js/games/guide.js` (`HOW`), and are folded into `meta.how` by `js/games/index.js`. The four games that already set their own `meta.how` keep it.
- Game cards: `FACTS` in the same file gives each game a best player count, rough minutes and a mood. Shown on the menu cards (players and minutes), the hero tags, the intro screen and the website. The minutes and best counts are estimates and need a playtest.
- Shelves: `LAUNCH` (24 games) in index.js. Rows are Start here (12 headliners), Party, Game shows & puzzles, Secret roles, Family & all ages, Little kids, then More games (the other 23). Little kids keeps six games from outside the 24 (Picture Charades, Bingo, Go Fish, Copy Cat, Color Hunt, Freeze Dance) because families with small children need them up front. Cards and Drawing rows are gone.
- Keepsake: once a game has been played, phones in the lobby get "Save tonight's results": a picture drawn on the phone (champion, standings, who won what) that goes to the share sheet or downloads. Test: test/keepsake-e2e.mjs.
- Rough spots:
  - Vote and result screens checked on slowed captures: Act Natural, Werewolf, Bracket Battle, Spin & Solve, Imposter, Inside Job, Trivia Board wager, Midnight Wolves ending, Copy Cat. Fixed: Act Natural round tag sat beside the result banner; Bracket Battle "ADVANCES" stamp was unreadable and the champion's name was bigger than the winning answer; Spin & Solve's round end left half the screen empty (the wheel now stays); Imposter's board sat in a narrow column (now two-up across the stage). Not captured: Trivia Board's final bet, Imposter's last-chance guess.
  - Bots that act on a coin flip (Bracket Battle votes, others) almost never acted, because each "no" restarted their wait. Fixed in `runBots`.
  - Name chip showing an id: Werewolf and Inside Job use `me` for the player's id and the phone header printed it. The TV now sends the name as `_as`.
  - Midnight Wolves ending names the winners; they also count toward the night's tally (`winners` in the TV view).
  - Copy Cat heading stays on one line.
- Demo mode: `tv.html?local=1&demo=<game id>` plays that game with bots on a loop, saves and reads nothing in the browser, and is silent (`DEMO` in js/ui.js). The website uses it in a frame: a "See it play" section on the home page and a "Watch it play" window on every game card with the intro steps beside it.
- Narration script rebuilt after the renames and GOAT Toss: 3,992 clips, about 105,000 characters. No "duck" lines remain. Intro steps are on screen only and are not narrated.
- Stale test fixed: away-e2e expected role names on the first how-to sheet, but the sheet hides role tips until the player has looked at their card.

## ElevenLabs set-up (Nov 27)
- `tools/eleven.mjs` makes the narration clips (audio/voice/<id>.mp3), sound effects, stings and music (audio/sfx/<name>.mp3) and rewrites audio/manifest.json. Commands: estimate, voices, audition, voice, sfx, music. It skips files that exist, so a run that stops can be continued. Key comes from ELEVENLABS_API_KEY only.
- `audio/voices.json`: which voice reads the host and night lines (name or voice id; both are still SET-ME), model, voice settings, audition lines.
- `.github/workflows/audio.yml`: "Audio" workflow, run by hand from the Actions tab; uses the repository secret ELEVENLABS_API_KEY and commits the files.
- One clean pass is about 113,000 credits (narration 104,798 characters; 31 effects and stings at about 200 each; 3 music pieces). Credit figures for effects and music are from third-party pages, not ElevenLabs' own.
- Tested only against a stand-in server here; the sandbox can't reach ElevenLabs. The music endpoint (/v1/music with prompt and music_length_ms) is from memory and unverified.

## GOAT Toss in 3D (Nov 27)
- The table is a plane in a CSS 3D scene (`.gtable.g3d`), with a leather cup that shakes and pours. The goats' paths are worked out in js/games/ducks.js (`tossPlan`): gravity, three or four bounces that get lower and slower, spin tied to distance travelled, a small rock as they settle. The path is seeded by the toss id, so a redraw mid-toss continues in place. Toss time is now 3.0 s (was 2.6 s).
- The remote screen (watch.html) mirrors still frames, so it shows the cup and then the result, not the flight.
- Voice auditions: audio/audition/index.html (host: Charlie, Liam, Jessica, Callum, Laura; night: George, Brian, Callum, Lily, Bill). The key has no user-read permission, so runs can't report the credit balance.

## Narration recorded; GOAT Toss painted landings (Nov 27)
- Narration: all 3,992 clips are recorded and in audio/voice/ (103 MB). Host is Callum with the "lively" settings in audio/voices.json; night narrator is Brian. Model eleven_multilingual_v2. Sound effects and music are not made yet.
- GOAT Toss: art/goats.png is one sheet of six painted landings seen from the table's camera (spot side up, plain side up, hooves up, on all fours, nose dive, horn stand), cut out from a green-screen render. In the air the piece flips through the faces and leans; on the last stretch it shows the face it lands on. The legend and the phone use the same sheet. art/goat.png (the old single cutout) is no longer used.
- Join screen no longer scrolls; the corner join badge shows only during games; the drifting background shapes show over every game (fireflies in the night games).

## Audio complete; full test pass (Nov 27)
- All 31 sound effects and stings and 3 music pieces are in audio/sfx/. With the narration, every sound has a recorded file. Nobody has listened to the full set in play yet.
- Full pass: all unit tests and all 52 browser tests pass. Two were stale and were updated, not the app: namesflow (names are managed on the join screen's seats) and veto-e2e (kids switch is under Settings; the TV now has a Pause button beside Hide an answer).
- Stripe: Tom's existing Stripe account (shown as "BlockBundlRVA", not yet activated: business details, statement descriptor and representative are incomplete) is to be used, ultimately under Toolshed Apps.

## Accounts, checkout and locks, built in test mode (Nov 27)
- Database: no new project (the free plan allows two and both are used). Party Night has its own schema, `party`, in the shared "mixwise" project, like the other Toolshed apps: `party.purchases`, `party.tvs`, `party.stripe_events`. Row level security is on with no policies; only the two edge functions touch them. Sign-in uses the project's shared email sign-in.
- Edge functions (source in supabase/functions/): `party` (what an account owns, link or remove a TV, start a Stripe Checkout, open the billing portal) and `party-stripe` (the Stripe listener; checks the signature, records each event once). Prices are set in the function, mirroring js/packs.js. Secrets they read: PARTY_STRIPE_SECRET_KEY, PARTY_STRIPE_WEBHOOK_SECRET, PARTY_STRIPE_TAX ("on" to collect tax). None are set yet, so buying answers "not open yet".
- Website: site/account.html (sign in by emailed link or code, buy, receipts and subscription, linked TVs).
- App: js/own.js. Each TV has a private id; a locked game's join screen becomes an unlock screen with a QR to the account page carrying that id, and the TV checks every 4 s until it unlocks. A TV offline keeps what it last knew for 7 days. `SELLING` in js/packs.js is false, so nothing is locked for anyone; `tv.html?shop=1` turns the locks on for a try.
- Not yet tested end to end: sign-in email, checkout, the Stripe listener, TV unlock. The sandbox can't reach the database or Stripe.
- Before real sales: Stripe account activation (Tom), live keys, custom email sender for sign-in mail (the built-in one is limited to a few emails an hour), Stripe Tax settings, privacy and terms, then set SELLING to true.

## Google TV app, first test build (Nov 27)
- tvapp/: a small Android app (package com.toolshedapps.partynight) with one full-screen web view on tv.html?app=android. Shows on the TV home row with its own banner; keeps the screen awake; sound starts without a click; the remote's arrows and OK reach the page as arrow keys and Enter; Back asks the page first (`window.partyBack` in js/tv.js) and needs a second press to leave; an offline screen retries every 6 s. The user agent ends with "PartyNightTV/<version>".
- Built by the "TV app" job on GitHub on every change under tvapp/, and published as a download: release "tv-test", file party-night-tv.apk. Short address: wahoo2k.github.io/party-night/get
- Test builds are signed with tvapp/test-signing.jks, which is in the repository on purpose so each build installs over the last. It must never be used for a store release.
- Not tested on any device. The same file should install on Fire TV. No store billing yet; with the shop off, nothing is locked.

## First night on the onn box: fixes (Nov 27)
- Whole picture re-zooming on the TV (background and game together): the app's web view was in "wide viewport / overview" mode, which re-zooms the page whenever anything reaches past an edge. The shell now lays the page out at the screen's exact width with zoom off (needs the new app build). The TV page also locks its own zoom (viewport min and max scale 1) and never lets a game screen scroll or widen the document; GOAT Toss's 3D scene is contained.
- Stage breathing: the stage no longer re-zooms for small changes in content height (it grows only for 7% or more extra room, shrinks whenever it must). It still changes size between phases whose content differs a lot.
- Lag: "lite" mode on TV boxes and smart TVs (by user agent, or ?lite=1): no drifting background shapes, no blurs, no soft shadows on moving pieces. Not yet confirmed on the box.
- Phone: holding a picture (Werewolf's role card) no longer opens the browser's save-image menu. While the on-screen keyboard is up, host controls, "How to play", the "Your move" banner and the Show TV button hide; they return when it closes.
- Menu speed: cards (menu, end screen, website) now use small copies of the covers, art/thumb/ (520 px, made by tools/thumbs.py; re-run it when a cover changes). Before, every menu card held a 1400 px picture in memory. Cards load lazily. Moving the highlight answers at once; the hero picture and live preview wait 240 ms for it to rest. The live preview no longer plays when its box is hidden (as it is at the TV app's size). On TV boxes the menu scrolls without the smooth-scroll animation.
- Sounds and music loops can have several takes on file (name-2, name-3…), picked at random; `node tools/eleven.mjs sfx|music --takes fanfare:3,…` makes them. None made yet.
- GOAT Toss smoothness: the screen is not redrawn while a toss is in the air; the tabletop is clipped by a plain box instead of a clip-path over the whole scene; moving pieces are on their own layers.
- Menu at the TV app's size (960x540): the top panel was too short, so the game name was cut off and the join box covered the play button. Under 700 px tall the panel is now taller with smaller type, one row of joined players, and nothing overlapping.

## 27 Nov, evening: Copy Cat pattern, bot clues, self-update
- Copy Cat: the pattern now starts after the "Round N" title has gone (it was flashing behind it), and each flash finds its pad when it fires, so a redraw cannot lose the rest of the pattern.
- Mind Meld: bots give a real clue for every scale (js/games/meld-clues.js, five per scale), never "pretty far left".
- Menu: a row scrolling under a resting mouse pointer no longer changes the game shown.
- js/fresh.js: on the menu the TV page checks every 3 minutes for a new version and reloads itself.
- Tall Tales reveal plays in beats: answer, who picked it one by one, then the stamp (lie or truth), a rotating reaction sound, and the points in big type. Scores stay at their old values until the reveal ends. Picking shows a lock on each name. Reveal holds one size.
- Sketch Telephone reveal holds one size (empty slots for cards to come).
- Room Meter: the reveal lists who said yes and who said no; the wording no longer promises answers stay secret.
- Menu: returning from a game lands on that game's card (was Settings); player names that don't fit become "+N".
- Settings: bots labelled as test bots.
- To do: same reveal treatment for Doodle Bluff and Two Truths; Back on the remote during a game should open pause, not exit.

## 27 Nov, late: live play-through in Chrome (Doodle Bluff, Two Truths)
- play.html?tab=1: each browser tab is its own player on the live site (testing).
- Doodle Bluff reveal in beats (pickers pop in, stamp, points); scores and phones wait for the end; phones no longer receive which option is real or who wrote which fake (option ids are positions now).
- Two Truths: scores, the "fooled" caption and phone results wait until the lie is out; each card names who picked it; the player on show no longer sees "Nothing to do" above "Your turn".
- "1 point" (was "1 points") on every phone.
- Intro title readable in the sketch theme; join screen shows the short address; returning to the menu always lands on the game just played.
- Tall Tales reveal resumes mid-card on a redraw.
- Seen, not fixed: menu top panel clips in a wide, short desktop window (about 1900×870); hidden browser tabs show as "away" (expected).
- Menu no longer jumps to the top: a player joining, leaving or going "away" now swaps only the top bar (rows, pictures and highlight stay put); non-animated scrolls are instant; the highlighted game survives the page reloading itself.

## 27 Nov, night: gameplay polish from TV play
- Stage fit measures layout height, not scroll height: a stamp slamming in or a score chip changing places no longer makes the whole picture shrink and jump for a frame (seen in GOAT Toss; likely the cause in other games too).
- GOAT Toss: big call over the table for every scoring toss, bank, bust and pile; "Up next" banner when the turn changes hands; banked points shown on the player's score; sounds rotate.
- Funny Answers: cards no longer rebuild on every vote; the result builds (names, voter chips, then the winner pops with big points); sounds rotate; result lasts 8.5 s.
- Still to do: hold score rows at their old values until the reveal ends in Funny Answers; same treatment for the remaining games; extra recorded takes for sounds (needs credits).
- "Who has finished" is a tick or pencil on each score chip instead of a list of names mid-screen (any game with a score row); other name lists are a row of small chips. Who Said That shows its questions large.
- Back on the remote during a game: first press arms ("Press Back or OK again to end"), second ends. Back on the how-to-play screen returns to the join screen.
- Short sound effects vary a little in pitch and speed each time they play.

## 27 Nov, late night
- Sketch Telephone: each player picks one of three ideas (or writes one) and draws it; the next player guesses, the next draws that, and so on. Narration lines for the old first step need re-recording.
- Secret Agents: a real person is always the spymaster when a team has one; bots never choose for real guessers (they back the person's pick); phones and TV say in plain words what to do.
- Team games (Taboo, Salad Bowl, Secret Agents): players choose their side on the join screen, can switch until Start, seats show team colours. test/teams-e2e.mjs.
- Sound stops when the TV app is in the background (page hides: music, effects and narrator pause). Needs the new app build for Android TV.

## 27 Nov, midnight: design rules
- DESIGN.md: ten rules plus standard practice. Shared in js/tv.js: holdScores (scores and phones wait for a reveal; "+N" lands on the chip), turnBanner, rotating cue sounds.
- Bracket Battle and Room Meter reveals staged in beats; Quick vote counts wait for the bars.
- Bingo: board and ball letter enlarged on the TV. Letters and numbers re-recorded from spelled-out text (tools/eleven.mjs `spoken`): "B." was read as "bay", "45." as "four-dee".
- All 53 browser tests passed after the shared changes.
- GOAT Toss: a "butt heads" toss now always lands head to head (it could land tail to tail and look like two goats napping the same way).

## 28 Nov: team names, Pin Drop
- Teams can name themselves on the join screen (family filter applies); the name carries into Taboo, Salad Bowl and Secret Agents. Narration lines that say a team's name are silent for custom names.
- New game: Pin Drop (js/games/pindrop.js). The TV names a place, everyone drops a pin on a world map on their phone (tap, drag, zoom), pins land on the TV farthest first, then the real spot; up to 1,000 points by distance, shown in miles. 272 places. Map from Natural Earth (public domain) via tools/worldmap.mjs. Not in the launch list until people have played it. Narration lines not recorded yet. Cover picture is a rendered map, not painted art.
- Music now runs under the whole game (was only while a clock counted, so turn-based games were silent).
- Brain Teasers: puzzle drawn about four times larger on the TV. Removed the "Phones down" time's-up joke.
- GOAT Toss: cup rattle, table knocks on each bounce and goat bleats (audio/SFX.md: cup-shake, thud, bleat), varied in pitch.
- Survey bank (js/games/crowd-bank.js): 16 to 60 questions; the 44 new ones have eight answers each. Still our own judgment, not poll data.
- New game: Top Spot (js/games/topspot.js). Everyone answers a survey question at once. Rounds: Top Spot (one guess, popular pays), Deep Cut (one guess, obscure pays), Top Spot, Deep Cut, then Sweep (45-second race to find answers; first finder 150, later 50). Board of big colour tiles that flip. Not in the launch list until people have played it; narration not recorded; cover is rendered, not painted.
- Trivia Board bank: 12 to 48 categories (192 clues), finals 5 to 15. Facts need a human skim before launch.

## 28 Nov: real survey answers
- Top Spot and Crowd Says send what real players typed at the end of each round (text only; no names, room or TV). Backend: party function action `survey`, table party.survey_answers (counts per question and answer; supabase/party-survey.sql). Off in test mode and the website demo; Settings, Room, "Improve the surveys" turns it off.
- Still to do: a tool that rebuilds the boards from the counts once there are enough; a line in the privacy policy (attorney); two test rows ('ZZ TEST…') to delete.
- New game: Line Up (js/games/lineup.js). Five things and a rule; order them on the phone with arrows; 100 per pair the right way round, 250 bonus for a perfect line. 40 sets. Phones are sent the cards by seat, never by true place. Not in the launch list; narration not recorded; cover rendered.
- Still to build from the "missing types" list: caption-this, co-operative clue game, trivia survival, motion mini-games, sound guessing, fill-in-the-blank story.
- New game: One Word (js/games/oneword.js), the first co-operative game. One guesser; everyone else types a one-word clue for a secret word; matching clues cancel out; the room shares one score. 3 to 12 players, 6 to 10 words. The TV and the guesser's phone never show the word before the result. Bots can only type filler, so it needs real people. Not in the launch list; narration not recorded; cover rendered.
- New game: Silly Story (js/games/story.js), fill-in-the-blank. Phones ask for words without saying why; the TV tells one of 12 stories a line at a time with the words popping in; everyone votes for the funniest word (100 per vote to its writer). 2 to 10 players, two stories a game. Not in LAUNCH; narration not recorded; cover is rendered, not painted. More stories would be cheap to add.
- New game: Last One Standing (js/games/survive.js), trivia survival. Three lives; a wrong or missing answer costs one; out players keep answering as ghosts for half points; if nobody standing is right nobody is hurt; last one standing +1,000 (or the most lives after 12 questions share +400 each). Uses the Million Ladder bank, now 120 questions. Not in LAUNCH; narration not recorded; rendered cover.
- Question banks grown: Million Ladder 60 to 120, Estimate 42 to 84, Room Meter 30 to 60, Haunted 36 to 74, Doodle Bluff titles 30 to 70.
- New games: Fact or Fib (js/games/fib.js, 96 true/false statements in fib-bank.js, streaks pay x2 and x3) and Inner Clock (js/games/clock.js, stop a hidden clock at a target time; Blind and Decoy rounds; stop times are measured on the TV). Not in LAUNCH; narration not recorded; rendered covers. test/_open.mjs is a shared opening for new browser tests.
- New games: Doodle Dash (dash.js, live draw-and-guess), Gold Rush (gold.js, trivia with treasure chests: gold, jackpot, hole, steal, swap), Rock Paper Showdown (rps.js), Going Once (auction.js, sealed bids with a secret insider), Word Storm (grid.js; word list js/games/grid-dict.js built by tools/griddict.mjs from SCOWL via the MIT wordlist-english package, copyright notice in tools/SCOWL-Copyright.txt). Sketch Telephone has a Twist option: redraw from memory, invisible ink, start from a squiggle. mountPad takes opts {live, ink, start}.
- Menu: tonight's standings ticker in the top bar (nightLine in tv.js); mouse hover over cards is silent; touch devices say 'Tap a game to play'; the TV page keeps a tablet's screen awake.
- Menu covers now carry the game's name: a wash of the game's theme color (TINT in tv.js) along the bottom of the picture with the name in Anton over it; the small name under the card is hidden. The nine code-drawn covers that had titles baked in were re-rendered without them.
- No-TV play: the join page has 'Host on this phone'. It loads tv.html?phonehost=1 unseen in a 2px frame (startHost in play.js), which makes a room and posts the code back; the phone then joins as a normal player and is the remote. Lobby shows the code, a share button and a picker limited to NO_TV (games/index.js, 28 games). Every phone shows the board picture (watch.html embed) once a game starts. Reloading the host phone resumes the game. Known limit: if the host phone locks or leaves the page, the game stalls.
- Phone apps: start.html is a three-way start page (join / be the screen / no shared screen). tvapp/ now builds two flavors, tv and phone (phone opens start.html, any orientation, app id com.toolshedapps.partynight.phone); CI publishes party-night-phone.apk next to the TV one; /getphone downloads it. iosapp/ holds App.js (Expo + WebView) and the steps to build with EAS; it has never been built.
- New game: Name That Sound (sound.js, sound-bank.js): 28 everyday sounds recorded as audio/sfx/guess-*.mp3 (prompts in audio/SFX.md), four choices, faster pays more, the sound replays every 5.5 s. Nobody has listened to the clips yet. Caption This (caption.js) is written and tested but not in GAMES: it needs art/cap-01.jpg to cap-12.jpg; one picture is generated in Canva (media MAHcNoFr7Sc), none are in the repo. .github/workflows/fetch-art.yml can pull a picture into art/ from a web address.
- Caption This is in the menu with three pictures (cap-01 to cap-03). Tom found the fourth (dog in a convertible) too childish; the remaining nine are planned in a drier gag-cartoon style (list in caption.js PLANNED). Pictures come from Canva, downloaded through Chrome to Tom's Takeout folder (connected to the session), then resized to 1200 px into art/.
- Player badges are plain symbols on colored discs (FACES in tv.js; Noto Sans Symbols fonts added) in place of animal emoji. The menu shows 'Press OK to play' only inside the TV app. A 'Played most here' row leads the menu once two games have been played. A room with no game on and no real phone heard for six hours reloads into a new room (?idle=seconds to test). Bots draw from a sketchbook of 26 simple drawings matched to the words they are given (js/games/bot-art.js); in Doodle Dash a bot artist picks a word it can draw and draws it stroke by stroke.
- Player characters are clay figures drawn in code (js/avatars.js: 10 shapes x 12 colors x 6 faces, moods neutral/happy/sad/wow, SVG lighting filters, served as cached data: images). face = ['~n', color]; faceHtml() in tv.js renders them; a character turns happy (or sad) and swells for about 3 s when its player's score changes (moods map set in holdScores). Phones pick a character in the lobby.

## Characters: the odd ones, and reactions (28 Nov)
- Twelve odd characters added (devil, werewolf, alien, vampire, robot, skull, ghost, pumpkin, zombie, pirate, ninja, cyclops), each with four moods. New players still get a plain figure; the odd ones are picked on the phone ("Pick your character", now with a "Surprise me" button).
- Reactions, all from one helper (`feel` in js/tv.js): points won or lost (swell, happy or sad), a turn starting (swell, wide eyes, then stands taller while it is their turn), an answer locked in (small hop), a wave or emoji from the phone (hop with the matching mood), joining (swell), the winner bouncing on the podium, a gentle bob in the lobby.
- Not done: per-game moments (robbed in Gold Rush, losing a life in Last One Standing, being voted out), the phone showing its own character's mood, draw-your-own. Not yet seen on the onn box — the bobbing is many small animations at once.

## Standings between rounds, for every points game (28 Nov)
- Before: the standings screen only appeared in games whose TV view had a `round` number (in practice Funny Answers and Letter Lists).
- Now: when a result has been shown and the game is about to move on (the Next press, the auto-advance or the phone remote), the standings come up first for 5 seconds. Rules: at most about once every 70 seconds, only if scores changed, never just before the podium, a second press skips. Scores come from the game's score list or the score chips.
- Not covered: turn games with no result screen (GOAT Toss, Go Fish, Memory Match, Color Clash…), team games, hidden-role games, Hearts (lowest wins; opted out with `meta.standings: false`). They keep the score strip only.
- `?standgap=<seconds>` sets the wait; `?local=1` shows none unless it is given. Test: test/standings-e2e.mjs.

## Character moments per game (28 Nov)
- `MOMENTS` in js/tv.js: Gold Rush (jackpot, hole, robbed, swapped), Last One Standing (life lost, out), Going Once (bargain or overpaid), Fact or Fib (streak of 3+), Inner Clock (spot on, never stopped), Doodle Dash (fastest, missed), Million Ladder (wrong answer), Hot Potato (burned), Werewolf and Midnight Wolves (killed or voted out), Imposter (unmasked), Liar's Deck (caught), Blackjack (bust, blackjack). Only the Last One Standing one has a browser test (test/moments-e2e.mjs); the others were written from each game's TV view and not watched.
- Music now asks for ElevenLabs `music_v2_5` (was the retiring default `music_v1`); lobby, win and night music re-recorded with it.
- Music per game family (28 Nov): nine thinking-music loops, `bed-think-<theme>` (comic, paper, sketch, kids, show, noir, teams, felt, night), 75 s each from Music v2.5; a game plays its family's loop, falling back to the shared `bed-think`. The hurry music and lobby music stay shared. The music model does not promise a seamless loop, so listen for a bump every 75 s. The phone "Show TV" mirror still uses the shared loop.
- Midnight Wolves (28 Nov): the two role names shared with a commercial one-night werewolf game were changed: Robber is now Pickpocket, Troublemaker is now Meddler (internal ids `robber` and `trouble` unchanged). How-to and coach text read through; nothing else echoed. Never use "One Night" or "Ultimate Werewolf" in listings or marketing.
- Narration models (28 Nov): auditions of Callum and Brian on eleven_v4 and eleven_v3 are on audio/audition/index.html beside the current eleven_multilingual_v2 ones, for Tom to compare by ear before any re-recording.

## Shop changes from the road-to-launch plan (28 Nov)
- **Gift codes** (built, not yet tried by a signed-in person): tables party.gift_codes, party.gift_redemptions, party.admins (migration party_gift_codes); the `party` function has `redeem` (any signed-in account), `mint` and `gifts` (only emails in party.admins; Tom's is in). A pass code adds days to a `pass_gift` purchase row; a pack code adds a paid row. The account page has "Have a gift code?" for everyone and a "Gift codes" maker and list for admins. Codes look like PARTY-XXXX-XXXX.
- **One free play** of any game that isn't bought, per TV (`canTry`/`markTried` in js/own.js, kept in `pg-tried`); cards show "Free try", then a lock. **Funny Answers is free** now (four free games). A "Yours" row leads the menu when some but not all packs are owned. Test: test/shop-e2e.mjs.
- Website says one purchase works on any screen; the FAQ covers screens and gift codes.
- Still off: `SELLING` in js/packs.js. Stripe secrets are still to be pasted by Tom.
- Sounds (28 Nov): 15 new effects in audio/SFX.md ("Crowd, leaders and characters"): `lead` (first place changes hands, with a "takes the lead!" banner and the new leader's character swelling), `crowd-aww`, `crowd-ooh`, and a `char-<name>` sound for each of the twelve odd characters (on picking it, on a big moment at most every 40 s, and for the leader on the standings screen). The standings screen now opens with the drum roll. Nobody has listened yet.

## Review of all 63 games with bots (28 Nov)
How: tools/review.mjs opens each game on a 1280x720 TV page with five bots, lets it run for up to 5.5 minutes and saves a picture of each new screen (4 seconds in, after the title card). Run it with the test server up: `node tools/review.mjs <folder> <game ids>`.
- No page errors in any of the 63. 41 reached the podium inside 5.5 minutes; the rest are simply longer or need a human (Bingo waits for the host to pick number or picture bingo).
- Fixed from it: answer tiles sat half-faded during any vote with a countdown (the entrance animation restarted every second; Show of Hands was the worst); the drifting background shapes read as grey smudges over painted scenes (now much fainter); Mystery Manor never reached its ending (no podium choices, not counted in tonight's tally) and showed werewolf claw marks; bots never stopped the clock in Inner Clock and scored nothing in Copy Cat (timing moves now skip the bots' thinking pause, `_now` on a bot action).
- Still open: tiny text in Pin Drop map labels (5 px), Estimate & Bet and Spot the Shade (10 px), Mind Meld (11 px); Gold Rush shrinks the question to small print once the chests appear; Word Storm bots find one word each; talking games (Secret Word Hunt, Taboo Talk, Picture Charades, Salad Bowl) cannot be judged with bots.
- Not judged at all: whether each game is fun, and all audio.

## Polishing the next games: batch one (28 Nov)
The bar for "launch worthy" and the batch order are in the road-to-launch doc. Batch one is the twelve proposed promotions.
- **Host voice** for eight games that only had a welcome and a goodbye: Fact or Fib (reads every statement, gives the verdict and the note), Last One Standing (reads the question, the answer and what it cost), Name That Sound (names the sound after the reveal; silent while it plays), Rock Paper Showdown, Doodle Dash, One Word, Caption This, Going Once (announces each lot, reacts to bargains and overpaying). Lines rotate so the host doesn't repeat; none carry a player's name. Result lines are spoken as the reveal lands (the reveal cue's wait is the settle time).
- **Banks**: Fact or Fib 152 statements (was 96), Going Once 48 lots (was 24), Name That Sound 44 sounds (was 28; 16 new recordings).
- New host lines record on eleven_v4 (Tom's choice); existing clips stay.
- Still to do for batch one: Picture Charades, Midnight Wolves, Inside Job, Mystery Manor (already have full host lines; need a content check), tiny-text fixes, one game night each.

## Polishing: batch two started, Game Show pack (28 Nov)
- Checked and left alone: Gold Rush's small question during the chest step is deliberate (it has been answered) and reads fine at full size; Pin Drop's "5 px" was the map's own units, not screen pixels.
- Host voice for six more: Pin Drop (asks each place, says where it is and how close the room got), Top Spot (reads each question, names the mode), Line Up (reads each set), Inner Clock (names the twist and the target), Gold Rush (reads the question, gives the answer, reacts to thieves, swaps, jackpots, holes), Word Storm.
- The shared question bank (Million Ladder, Last One Standing, Gold Rush) is 180 questions (was 120).
- **Lines the host could never say** (28 Nov): a sentence with a player's name in it has no recording and is skipped, so whole moments were silent. Reworded so the news is in a name-free sentence and the name follows in its own: Mystery Manor's reveal (place and tool), Spot the Shade, Secret Word Hunt, Inside Job (mission and team size), GOAT Toss ("Banked!"), Pick a Case, Liar's Deck, Room Meter (the question and the guess are now spoken), Bingo. The script's stand-in player names were also hiding real lines ('Vlad' hid Vladivostok in Pin Drop, 'Jeff' any Jefferson); they are now made-up names.
- More content: Letter Lists 72 categories (was 36), Color Hunt 36 hunts (was 18), Line Up 44 sets.
- More name-free host lines (28 Nov): Hearts (two of clubs leads, the Queen is taken, shooting the moon), Color Hunt, Bomb Squad, Clue Crew. Word Storm bots now find a believable number of words (their coin flip kept restarting their thinking pause).
- Every game was run headless with bots at its smallest size, 3, 5, 8 and its largest (8 games each): all finish, no errors at any size.
- Draft of packs by occasion (Party, Family, Game Show, Mystery Night, Game Table; six launch games each) is in the road-to-launch doc for Tom to edit; nothing changed in js/packs.js yet.

## GOAT Toss: readable key and twists (28 Nov, from Tom's photo)
- The key to the landings is a row of eight tall tiles (picture, name, points) and the tiles that just happened light up once the goats land. Names match what the game calls: "Butt heads" (was "Different sides"), "Nap time" (was "Same side"); "Goat pile: back to 0" was missing and is added.
- Twists: **Double or nothing** (22% of turns, never a player's first): banking doubles the turn, butting heads also costs 10 from the bank. **One more!**: once a game, any other player can make the thrower toss again before they may bank (button on the watchers' phones; a dared thrower who walks away has the toss made for them). Bots use both. Tests in test/ducks.test.js.
- Tom's idea to carry twists into other games is not started: candidates are a double-points round, a steal token and a "swap scores" token in the quiz games.

## Walkthroughs and more twists (28 Nov)
- **Skippable walkthrough** before the first game of Werewolf and Midnight Wolves: the TV plays a sample round with made-up players while the host explains six beats ("How to play · n of 6", Skip button on the TV; the host's Start also skips). Scripts live in each game's `meta.walk`; test in test/walk-e2e.mjs. Captions are not recorded yet. Not done: Inside Job, Secret Agents, Mystery Manor, Imposter, Bomb Squad, Hearts (waiting for Tom's view of the format).
- **Fact or Fib twists**: about one statement in five is worth double (never the first); each player gets two "double downs" a game (tick the box before answering: right pays double, wrong costs 100).
- **Trivia Board twist**: one more hidden tile pays double for a right answer (a miss costs face value); the wager tile is unchanged.
- **GOAT Toss, everyone at once** (Tom's idea, 28 Nov): with four or more players everybody tosses at the same time. The TV shows a pen per player; after each toss, players still standing secretly choose to toss again or bank, and the choices play out together until everyone has banked or butted heads. The game ends at the end of a round in which somebody has reached 100: highest score wins, a tie plays on. Double-or-nothing applies to a whole round; "One more!" is turn-by-turn only. Two and three players still take turns. Not yet played by people; host lines for it not recorded yet.
- **Thin games** (28 Nov): rotating, name-free host lines for Color Clash (action cards are called), Freeze Dance, Two Truths & a Lie, Liar's Deck, Doodle Bluff, Sketch Telephone, Blackjack, Copy Cat, Secret Agents, Secret Missions, Spin & Solve, Hearts.
- **Content** (28 Nov): Show of Hands 45/49/38 (was 26/30/18, with repeats), Secret Missions 60 (30), Hot Potato 56 (28), Doodle Bluff 100 titles (70), Sketch Telephone 90 prompts (60), Crowd Says/Top Spot 77 surveys (57 distinct), Room Meter 90 (60). Repeats removed from Show of Hands, Crowd Says and Who Said That.
- Walkthroughs added for Inside Job, Secret Agents, Mystery Manor, Imposter, Bomb Squad and Hearts (28 Nov). Tall Tales 82 facts, Silly Story 30 stories. Per-game scorecard is in the road-to-launch doc ("Scorecard before people play"). Still owed: small print in Mind Meld, Spot the Shade, Estimate & Bet; more Caption This pictures (12) and Color Hunt hunts (36).
- Small print fixed (28 Nov): Mind Meld's name pins, Spot the Shade's markers (now names, not two letters) and result row, Estimate & Bet's bet chips (names) and guesser names. Color Hunt 60 hunts (36). Fact or Fib's double-down box sits above the buttons. Still owed: more Caption This pictures (12); they need Tom's eye on style.

## More music and sounds (28 Nov)
- New effects are made with ElevenLabs' newest sound-effects model (`eleven_text_to_sound_v3`, falls back to v2 if refused; `ELEVEN_SFX_MODEL` overrides). Existing effects are untouched. Music stays on `music_v2_5`.
- New effects: twist (double rounds and bonus tiles), applause (podium), stampede (GOAT Toss group landing), page (walkthrough steps), rise (standings). Each falls back to an older sound until its file exists.
- New music: a second track for each of the nine thinking-music families, bed-intro (under the how-to card and walkthrough), music-standings (under the standings).
- Name That Sound: 56 sounds (44).

## 28 Nov evening
- **Spot the Shade rebuilt** (Tom: "more like the Roblox game where you match the color of a drawing"). A drawing of ours on the TV (18 in js/games/shade-art.js, three named parts each, colors random every round); one part is named and everyone mixes that color on the phone with three sliders. Odd rounds are matched by eye, even rounds from memory (look for 7 s, then the part goes grey). Score = % match, +25 for the closest; 85% counts as "right" for twists. The old clue-giver version is in git history (before this commit). No known characters: we cannot use them.
- **Twist kit** (js/twists.js): double round, double down, steal, freeze, shared by Fact or Fib, Name That Sound and Spot the Shade. Settings: "Twists" and "Steal and Freeze" switches. Not yet in Brain Teasers, Line Up, Pin Drop, Top Spot, Crowd Says. New host lines ("A steal!", "The steal comes up empty!", "Somebody starts this one frozen!") are unrecorded: ElevenLabs credits ran out.
- **Standings bug fixed** (Tom saw it in Trivia Board): the game kept running behind the standings, so the "next" that followed skipped a step. The game now stands still while they show and its clocks are pushed back.
- Asked about "Krillion" (rarest-answer game): a fit as a new game; not built.
- **Pin Drop upgrade** (Tom, 28 Nov): the map now has US state and Canadian province lines, Australian and Brazilian states, and the big lakes (tools/worldmap-extra.mjs, Natural Earth 1:50m, public domain); country borders are darker. New "Map" option in the lobby: the whole world, United States only, Europe only. Region games zoom the TV and phone to the region, ask four landmarks and four states or countries (48 states, 30 countries; Alaska and Hawaii are world-only), and score on a tighter scale (nothing beyond about 1,000 miles in the US, 800 in Europe). The phone map is bigger and square, and supports pinch to zoom (plus the + and − buttons and drag). Checked in a browser with a synthetic two-finger pinch (test/pindrop-e2e.mjs); not yet on a real phone. Ideas from similar games not done: place-name labels after the reveal, a photo of the place, a magnifier under the finger.
- **Spot the Shade, third round type** (28 Nov): Tom's son's Roblox round was a known character with one part blank. Our version of that: "you know this one" rounds show a blank school bus, stop sign, flamingo and 13 more things with a well-known color (KNOWN in shade-art.js); rounds go eye, known, memory, known, eye, memory. Scoring is kinder in those rounds.
- **Every avatar has a sound** (Tom): the twenty plain clay characters now play their own sound when picked and on a big moment. Until recordings exist (SFX.md rows char-p0 to char-p19 are written; no ElevenLabs credits) each gets a three-note voice made in the browser from its number.
- **Twists made obvious** (Tom: "its icon should fly from one player to another"): when a twist lands, its icon flies across the TV from the user's character to the victim's, the victim shakes, and a big banner says who did what ("Ana froze Ben!", "Ana stole 50 from Ben!", "Ana makes Ben toss again!"). Freeze shows as the round opens; steal and double down show when the round is scored. GOAT Toss's "One more!" is now a 🔩 and flies too. Phones always show every twist button with how many are left; a spent one is greyed out with a 0. Code: shot() and twWatch() in tv.js.
- **New game: Deep Cut** (Tom asked about "Krillion", a rarest-answer game; this is our own take, name, lists and look). The TV names a category ("Name a bird"); everyone types one answer; it must be on our list (typos, plurals and "a/the" are forgiven). Six rarity bands score 10, 20, 40, 60, 80, 100; two players with the same answer get half. Answers come up one at a time, most obvious first; how rare yours is stays secret until then. 26 categories, about 3,300 answers (js/games/deepcut-bank.js). The rarity bands are our judgement, not survey data: expect arguments, and fix the list when someone is right. In the Game Show pack and menu row; uses the twist kit ("Rare" or better counts as right). No cover art yet (framed emoji); host lines unrecorded (no ElevenLabs credits). Not played by people.
- 28 Nov evening, after Tom added credits: everything queued was made. 179 host lines (4,637 credits), 20 recorded avatar voices (char-p0 to p19), extra takes, bed-intro, music-standings, a second thinking track for all nine families, two more lobby and two more winner tracks. All 7,368 host lines on the list are recorded. Nobody has listened yet. The API key cannot read the credit balance (missing user_read).
- **Deep Cut restyled as a dig** (Tom expected it to look more like Krillion's dive): same play (type one answer, rarer scores more), now with a depth theme of our own. Points are feet; the TV shows a slice of ground with a shaft per player and their character sinking as they score; bands are Topsoil 10, Pebble 20, Old boot 40, Fossil 60, Gem 80, Buried treasure 100. Earth, not ocean, and clay characters, not pixel art, on purpose: Krillion's sea, boat and creature names are theirs. Games can now show player characters on their own screens (an element with data-face="name" is filled in by tv.js decorate()). Host lines still say "deep cut", so nothing needed re-recording.
- **12 more odd characters** (Tom, 28 Nov): clown, witch, mummy, dragon, reaper, monster, yeti, shark, punk, viking, wizard, bat. 24 in all beside the 20 plain ones. Each has four moods and its own sound (SFX.md char-<name>).
- Twist kit added to Brain Teasers, Line Up and Top Spot's one-guess rounds (not The Sweep). Crowd Says is left out: it is played in teams, and the kit is per player. Deep Cut has a drawn cover (js/art.js). Note: Top Spot has a round called "Deep Cut" (aim for the least popular answer); same idea, different game.

## 28 Nov, late: awards, hats, side bets, revenge, underdog
- After the podium, up to three silly awards from what happened in the game (js/extras.js). Needs people: are they funny, and is the ceremony now too long (about 17 s with three awards)?
- Crown on the last winner, striped cone on last place, carried into the next game (TV only; phones do not show them yet).
- Twist kit: side bets (3 a game, can be placed after answering), revenge steals take double, underdog boost just past halfway.
- Reactions rise from the sender's character; 🍅 added. Audience can pick who they root for.
- Host: new moments (streak, lead change, comeback, crowd, tomato, crown, cap) and a 1-in-50 rare line. allright/allwrong were written but never used; now wired to the twist games.
- The lobby's 👑 on the first seat (holds the remote) is now 🎮, so the crown means one thing.
- Not done: awards on phones; hats on phones; audience votes in more games (only Funny has one).

## 28 Nov, night: nine packs of six (agreed with Tom)
- js/packs.js is the plan: Game Night, Family Night, Big Night In at launch; Mystery Night, Showtime, Kids' Table, Quiet Night, High Stakes, Hot Takes later; nine free games (four plus five classics); Haunted Quiz held for October.
- Launcher rows now follow the packs. SHOW_LATER in js/packs.js hides the six later packs when set to false (do this for the public release).
- With people in the room, games that do not fit the head count are dimmed and say why. "Surprise me" picks a fitting game.
- NOT DONE: prices were agreed for the old five packs; "everything $39.99" is now more than the three launch packs ($29.97). The server functions (supabase/functions/party, party-stripe) still use the old five pack ids. Both wait for Tom's price decision.
- NOT DONE: browsing and searching the game list from the remote holder's phone.

## Idea (28 Nov): play with strangers online — post-launch
Tom asked. Not for launch: moderation of free text and drawings, store rules for user content, and an empty lobby at launch. Order to try: (1) polish playing with far-away friends by link; (2) open tables for games with no typing or drawing, preset names, emoji-only reactions; (3) scheduled open nights.

## 28 Nov, night: a look of its own for each launch game
- tools/looks.py writes the LOOKS block at the end of css/app.css: for 21 launch games (Werewolf already has its own), the backdrop is the game's cover under a wash of its own color, and panel, border and headline colors are hand-picked so no two match. Layout, scores, timer and twists are unchanged. Phones take the same colors.
- Not done: a signature motion and opening sound per game; title cards still use the family style; the 42 later games still share family looks.

## 28 Nov, late night: the product is now Couch Commotion (was Party Night)
- Tom chose the name and logo A (the tipping couch) and bought couchcommotion.com at Namecheap.
- Renamed everywhere people see it: TV, phone, remote screen, website, manifest, keepsake picture, TV and phone app shells. The repo, the Android package (com.toolshedapps.partynight) and storage keys keep the old name.
- Logo: art/couch.svg plus the name in Rubik Black; icon.svg is the couch on coral. In-game headings still use the older display fonts.
- Domain: CNAME file in the repo; DNS at Namecheap has four A records for GitHub Pages and www as a CNAME. The front page sends computers with no room code to the website; phones and TVs get the join/host choice.
- Blackjack's opening line no longer says the product name, so no recorded line contains it.
- Still to do: new store icons inside the Android/iOS shells; the name needs a trademark attorney's check.

## 28 Nov, late night: the rest of the old look replaced
- Headings everywhere use the brand face (Rubik, kept in art/fonts, SIL Open Font License); Werewolf, Midnight Wolves and Haunted Quiz keep their storybook lettering. Game families keep their own theme faces.
- The header art is now a confetti sky; the village, moon and wolf are gone.
- Android TV and phone shells: new icon and TV banner; downloads are couch-commotion-tv.apk and couch-commotion-phone.apk. The package id is still com.toolshedapps.partynight.
- Not checked on a real TV or phone. Outfit (body text) still loads from Google Fonts.

## 28 Nov, late night: iPhone and iPad app
- iosapp/ is now a complete Expo project (SDK 58): full screen, stays awake, vibration through the app, sound with the ringer off, camera scan of the TV's code (start page and join screen), couchcommotion:// links. Bundle id com.toolshedapps.couchcommotion. Expo project @wahoo2k/couch-commotion created.
- It bundles for iOS but has never been built or run. The first build needs Tom at a computer for Apple sign-in (iosapp/README.md); later builds: Actions → "iPhone app" (needs the EXPO_TOKEN secret in this repo).
- Web side: buzz() goes to the app when inside it; "Scan the code" buttons appear only inside the app.
- Not done: Universal Links (so the phone camera's own QR scan opens the app) need the Apple team id.

## 29 Nov: color game renamed, slower reveal
- "Spot the Shade" is now **Hue Knew?** (title, title card, welcome line; the recording needs redoing).
- Reveal: players appear one at a time, furthest off first. Each match counts up from 0% with a rising tick and a filling bar; the closest counts twice as slowly and lands with a cheer and confetti. A "Closest: NAME with N%" line follows.
- Checked in a bot game on the TV page. Not checked: the sound itself (no speakers here), real phones.

## 29 Nov: Pin Drop map and place kinds; end-screen focus
- New map (tools/worldmap2.mjs, Natural Earth 1:10m): small islands kept (Hawaii, Caribbean, Canaries), finer coasts and Great Lakes, big rivers drawn. File is about 1 MB (335 KB zipped), loaded only when Pin Drop opens. Not yet tried on a Fire TV stick: watch for slow drawing.
- New "Places" option: everything, landmarks, cities, national parks and nature, rivers lakes and seas, islands. 62 new places added (parks, rivers, lakes). Falls back to everything when a map has too few of a kind (islands on the USA map).
- End screen: "Up next" only looked selected; nothing held the remote's focus, so OK did nothing. Fixed.
- Auction game ("Going Once"): Tom found it flat and sent a TikTok of an idea to replace it; the link could not be opened from here.

## 29 Nov: Sketch Telephone reveal
- Slower reveal (words 6.5 s, drawings 9 s) and a 9 s "Vote now!" hold at the end of each chain; the TV names who has not voted yet. Phones say hearts decide the winner. End screen: "NAME wins with N hearts" plus one line saying how the winner is chosen. Opening reveal line no longer has a player name, so it can be recorded.
- Hue Knew?: twist results now wait until the count-up is over.
- Not seen in a browser: the "Vote now" state itself and the phone wording.

## 29 Nov: Noise Complaint replaces Name That Sound; Pin Drop lag
- The sound game (id still `sound`) is now **Noise Complaint**: a prompt, six sound cards each, pick two in order, the TV plays every pair, everyone votes for the funniest (100 a vote, +100 for the favorite). 3+ players, no twists, and the background music is off for the whole game. 55 everyday sounds reused as cards plus 60 new funny ones (rows in audio/SFX.md, `noise-*`); 60 prompts. Removed from the "Just the kids" night because it needs reading.
- An unfinished copy went live for about 20 minutes (a background commit swept it in); the pair screen was squashed. Fixed.
- Pin Drop stutter: the whole map (1 MB of path text) was written into the page on every redraw. It is now placed once and each map points at it; the data is also lighter (710 KB, fewer minor rivers). Not timed on a real TV.
- Pin Drop: no more "where is this state / country" questions on the USA and Europe maps; every stop is a city, landmark, park or water. 28 more American cities added.
- Act Natural now needs 4 players (was 3).

## 29 Nov: Going Once rebuilt (build for a client)
- Same $1,000 each; one theme per game (backyard pool, pickup basketball team, outfit, haunted house, birthday party, rock band; six in js/games/auction-bank.js). A client wants three of five things, picked fresh each game. 8 to 14 lots by sealed bid; must-have lots (the pool, the point guard, the shoes) are scarce; some lots are junk in disguise (−2 stars); two pairs per theme score +2 together; no must-have −3. Then inspection per player, people's-choice vote (150 a vote), leftover cash $10 = 1 point.
- The old "one insider knows the worth" game is gone. Removed from the play-without-a-TV list.
- Seen in a browser with bots: bidding, sold, inspection, vote, final. Not balanced by real play; numbers are first guesses.
- Performance ideas noted for Tom (not done): load only the game being played, cache art and sound on the device, lighter effects in the TV app, smaller cover pictures.

## 29 Nov: speed pass
- Phones download only the game being played (js/games/lazy.js, list.js, notv.js). Code fetched at join: about 100 KB, was about 2.8 MB. The chosen game is fetched while people are still in the lobby. After adding a game or renaming one, run `node tools/gamelist.mjs` (a test fails if you forget).
- sw.js keeps art, fonts and sound on the device after first use (checked again after a day). Code and pages are never kept, so updates show at once. Safari audio slices handled.
- 79 cover and backdrop pictures re-saved at 1280 px: 22 MB down to 13.7 MB.
- TVs already had a light mode (no blur, no moving backdrop); the backdrop timer now stops there too.
- Not done: the TV still redraws the whole game screen every second while a clock runs. Changing that safely means touching how all 64 games draw; left for a separate pass if TVs still feel slow.

## 29 Nov: twists reworked
- One twist per player per round; playing it is final and public. The TV dims, holds the clock about 3 s and announces it with both characters; results hold the clock too. A mark sits on the player's character for the round (not yet seen working in a browser).
- Simpler rules: Steal = out-score them this round; Side bet = back them to top the round (+unit, −half; needs 3+ players, 2 a game); Double down names the bar per game on the phone and asks to confirm.
- Still to do: listen for host lines running into each other.
- Fill in the Funny bots now answer the actual prompt (three written answers per prompt, six per final; js/games/funny-bots.js). A test fails if a new prompt has none.

## 29 Nov: share a moment
- Phones show "📸 Share this moment" when the TV has something worth posting: the winning answer in Fill in the Funny, the favorite caption, a finished Sketch Telephone chain, a Going Once inspection, and the awards after any game. A preview opens with a "Show players' names" switch, then the phone's share menu (or a download). The picture carries couchcommotion.com and a QR code to couchcommotion.com/site/?from=share. Nothing counts those visits yet.
- js/moments.js decides what the moment is (tested); js/sharecard.js draws it, loaded only on tap. Off for kids' games and when drawings are hidden for streaming.
- Seen in desktop Chrome: all five cards and the sheet. Not tried: a real phone's share menu, the iOS app shell.
- Video clips for TikTok/Reels: scoped, not built (see chat of 29 Nov): redraw the moment as a 6 to 10 second vertical animation on a canvas and record it with MediaRecorder; iPhone needs MP4 support checked on a real device first.
- Video clip trial (js/clip.js): in the share sheet, "🎬 Make a video clip (trial)" for the Fill in the Funny winning answer only. 720x1280, about 8 s, sound effects mixed in, recorded on the phone and passed to the share menu; the sheet shows the file type and size. Desktop Chrome records MP4 (H.264), 1.1 MB. To learn from Tom's test: does iPhone Safari and the iPhone app record at all, in what format, and do TikTok and Instagram accept the file from iPhone and from Android.

## 29 Nov: site hero shows real devices; Fill in the Funny cover
- Site hero: a TV, a laptop and three phones with real screenshots from the game (site/shots/, taken with bots named plainly via tv.html?plainbots=1). Retake them when the Fill in the Funny cover changes, since it shows behind the TV shot. Small-screen header no longer overlaps the menu.
- Fill in the Funny cover: Tom dislikes the four people on a couch. Two candidates made in Canva, not yet in the repo: objects bursting from a speech bubble (media MAHcUDWQpI4) and a laughing speech-bubble mascot (MAHcUGUSQis). Waiting for his pick. What other party games do: each game gets its own mascot or motif and logo (an owl, a potato, flies), rarely people.
- Fill in the Funny cover is now a drawn game box (tools/boxcover.html renders it: open it in a browser at 1280x965 and screenshot; add ?bg=1 for the flat backdrop). art/funny-bg.jpg is the in-game backdrop. If Tom likes it, the same template can make a box for every game.

## 29 Nov: every cover is a game box
- All 64 covers are drawn game boxes (title lettering, tagline, logo, spine) with the old painting as the picture on the front. `node tools/boxes.mjs [id...]` redraws them from tools/boxcover.html and tools/boxes.json (titles, taglines, colors). The paintings moved to art/<id>-art.jpg and are still what shows behind a game and in the launcher's big panel.
- The launcher no longer writes the game's name over the picture (the box carries it). Player counts stay off the boxes on purpose so they can change without redrawing.
- "Funny Answers" is renamed Fill in the Funny (name, title card, welcome line; needs recording).
- Taglines on the boxes are first drafts, written quickly; Tom has not read them all.
- TV timer bar now glides to the deadline in one run; GOAT Toss heading row keeps one height.
- Site no longer mentions bots (Tom, 29 Nov): the live demo is described as the real game playing itself.

## 29 Nov: buying made easier, sharing limits, and an outage
- OUTAGE: the TV page did not load on the live site from about 11:50 to 13:45 ET. A comment added to the end of a line in js/tv.js swallowed the rest of that line. Fixed; test/extras.test.js now checks that every page script parses.
- Launcher (when selling is on): "Already bought? Link this screen" shows a QR to the account page and unlocks by itself.
- Server (function `party` v5): 4 screens per account (was 10); 2 screens may play paid games at the same moment. A third finishes its game and is told the account is in use elsewhere. Tom said not to add the cool-down on swapping screens. Columns added to party.tvs: playing_at (used), removed_at (unused).
- Checkout already offers whatever wallets Stripe has switched on (no payment method is forced); the phone stays signed in on the account page already. Neither was checked in Stripe or on a phone today.
- Not tested against the real server from here (the container cannot reach it): the playing heartbeat, the "in use elsewhere" screen, the 4-screen refusal.
- Old covers kept showing after the box art went up: the device cache (sw.js) held pictures for a day. Cache emptied (cc-media-2) and pictures are now re-checked after an hour.
- Renamed (29 Nov, Tom chose): Split the Room → House Divided (another party game has that exact name); Taboo Talk → Don't Say It (another company's trademark). In-game shout is now "You said it!" and the buzz button "THEY SAID IT!". Boxes redrawn; welcome lines need recording. No trademark search has been run on any game name.
- Site numbers no longer change after the page opens: the pages now start with the right values (27 games, 9 free, 3 packs) and the Everything plan starts hidden. A test checks the free count.

## 2026-11-29: Going Once gets live bidding, head-to-head and seven new things to build
- Bidding is live: raise buttons on the phone (+$10, +$50, +$100), "I'm out", and the TV calls "Going once… going twice… sold".
  In-phase events use `s.ev` and `cueEvent` (bumping `s.round` made the TV treat each bid as a new screen).
- After the inspection, builds go head to head (each build in two matchups; one matchup with two players). The pair cannot vote.
  A matchup's total is the client's stars plus votes × 2. Final score: stars, votes and wins × 100 each, plus cash ÷ 10.
- Basketball team now uses made-up named players. No real people anywhere in the bank.
- New themes: dream house, Thanksgiving dinner, zombie survival crew, heist crew, superhero squad (invented heroes),
  dream vacation, blockbuster movie (invented actors), ultimate pizza. Fourteen themes in all.
- How-to text and blurb updated.
- Checked: all tests; in a browser, one game with three bots through bidding and a matchup result.
- Not checked: the matchup total number appearing (third beat), every new theme in play, a real game with people.
  The new lines ("Going once!", lot names, matchup lines) are silent until the recording job finishes.

## 2026-11-29: Million Ladder, everyone climbs at once
- Tom: one player at a time was boring for the rest, and the questions did not get harder.
- No more hot seat. All players answer every question; each has their own place on the ladder, shown as characters on the rungs.
  Right: up a rung. Wrong: down to the last safe rung (5,000 / 50,000). "Hold my spot" keeps your place. No answer by the bell holds.
- Lifelines are per player, one use each, one per question: 50:50, Safety net (a wrong answer does not drop you), Double climb
  (right goes up two). Ask the Room and Swap are gone (they made no sense with a shared question).
- Ten questions over five levels, two per level (Warm-up, Easy, Tricky, Hard, Expert). The bank was re-sorted by hand:
  questions like "Which planet do we live on?" had been filed as medium. 64 new hard and expert questions written.
  Old exports EASY/MEDIUM/HARD remain for Survive and Gold.
- Checked: all tests; one browser game with four bots (question, result, phone screens).
- Not checked: the new questions by a second source (written from general knowledge), a game with people, the end screen.

## 2026-11-29 (evening): Pick a Case for everyone, audience, prices, six-wide rows, host pauses
- **Pick a Case** rebuilt: everybody keeps a case; the rest are opened in batches (players take turns choosing); one
  offer to everyone still holding, decided in secret; sellers find out at the end whether they sold too soon. Cases
  scale with the group (players + 10, at least 16).
- **GOAT Toss**: two players take turns head to head; three or more toss together (was four or more).
- **Deep Cut**: no side bets (`twInit` cfg `bets: false`).
- **Audience** (`js/games/aud.js`): favorite counts as one more vote in Caption This, Noise Complaint and Going Once
  matchups (Fill in the Funny already had its own bonus); play-along with a personal score in Million Ladder, Fact or
  Fib and Last One Standing. The TV shows one line under the panel (`audienceTv`). Not done: the other voting and quiz
  games, raising player caps, team mode.
- **Prices** (Tom agreed): pack 9.99, launch bundle 24.99 (three launch packs), Party Pass 19.99 a year, weekend pass
  4.99 (every game for three days, one payment). `js/packs.js`, pricing page, account page, TV unlock screen.
  Server: `party` v6 and `party-stripe` v2 deployed with the new item ids; table checks widened (both tables were empty).
  `SELLING` is still false, so every game is open to everyone and nothing can be bought.
- **Launcher**: a row of six fits across with nothing cut off; longer rows scroll.
- **Host voice**: 320 ms between sentences, 550 ms between lines.
- Checked: all tests; Pick a Case in a browser with four bots; launcher and pricing page screenshots.
- Not checked: audience on real phones (unit tests only), a purchase end to end, the pauses by ear, the twist badge
  on a character (still open).

## 2026-11-29 (night): Stripe live, sign-in email from Toolshed Apps
- Stripe account for Toolshed Apps LLC verified and live. Public name "Toolshed Apps", statement descriptor
  TOOLSHED APPS, support phone is a Google Voice number, address is the registered agent's. Radar Lite (free),
  tax monitoring on (free until a registration is added), no climate contribution.
- Live webhook to `party-stripe` imported from the sandbox. Tom created a restricted live key ("full access except
  sensitive operations", so it starts `rk_live_`) and put it and the live signing secret into the Supabase secrets.
- One sandbox test purchase (Game Night, 4242 card) worked end to end, then was deleted from `party.purchases`.
- Sign-in emails: sender is now Toolshed Apps <support@toolshedapps.com> through iCloud SMTP (smtp.mail.me.com:587);
  subject "Your Toolshed Apps sign-in code", neutral body shared with YardShelf. Tom confirmed one arrived.
- The account page's Buy buttons now take real cards for anyone signed in. `SELLING` in `js/packs.js` is still
  false, so every game is open and the TV shows no locks. Flip it only on Tom's word. (Flipped later that night after a real purchase went through.)
- Not done: payout bank account (Tom), a real-card purchase, checking the checkout page shows "Toolshed Apps",
  refund policy text on the site, the "Confirm sign up" email template (still Supabase's default wording).
- The Supabase org shows an over-quota warning: projects restricted from 14 Dec 2026 unless usage drops or the
  plan changes. This project runs accounts and buying.
- Later the same night: **Terms** and **Privacy** pages written (they were placeholders while live buying was on).
  First drafts by Claude, not reviewed by an attorney. Refund policy first drafted as: full refund on request within 14
  days of any payment (Tom has not confirmed this). FAQ corrected (9 free games, 4 screens / 2 at once, launch
  bundle, refunds). `SELLING` now also opens the shop on the site: pricing buttons link to the account page and
  `data-shop="open|closed"` blocks swap. "Confirm sign up" email reworded with a code and a link.
- Supabase usage: last cycle went over on egress (5 GB free). This cycle 2.34 GB by day 13. Rooms run on Supabase
  Realtime in the same project, so play adds to egress. Pro plan is the fix if it stays over; Tom's call.
- **Shop is on** (`SELLING = true`), after Tom's real Game Night purchase was recorded with `livemode` true. Paid
  games show "Free try", then lock with the buy screen. A locked game from a pack that is not out yet offers only
  the passes (its pack cannot be bought). Checked: launcher and pricing page in a local browser. Not checked: the
  lock screen on a real TV after a free try, linking a TV to the live purchase.
- Refunds reworded after Tom worried a 14-day refund could be abused: purchases are final because every paid game
  has a free try; if something does not work, email within 14 days for a fix or refund. Tom's account
  (tomniemas@gmail.com) has a 20-year gift pass so nothing locks during his own testing.

## 2026-11-29: admin page and usage counts
- **Admin page** at `/site/admin.html` (not linked from the site, `noindex`). Sign in with an email in `party.admins`
  (tom@toolshedapps.com, tomniemas@gmail.com). Shows: sales funnel by day (site visitors, screens opened, sign-ins,
  checkouts, purchases, close rate), what sold, customers (what they own, linked screens, last played; give a pack
  or pass, remove a given one, refund a one-time pack payment through Stripe), games (started, average players,
  finished, left early, minutes, free tries, lock screens, scanned to buy, then bought, errors), devices (TV, phone,
  tablet, computer; system; iPhone app vs Android/TV app vs browser), website pages and button presses, arrivals
  from shared pictures, errors and player reports, gift codes, and two switches: turn games off, and a banner
  message on the TV menu and site. Supabase usage cannot be read by the function, so the page links to it.
- **Usage counts** (`js/track.js` -> edge function `party-ops` -> `party.events`): kind, time, random browser id
  (`cc-sid` in local storage), game, a number, device/system/app, page, a short label. No names, emails, or game
  content; no cookies. Off in `?local`, `?demo` and on localhost. Deleted after a year. Privacy page says so.
  Phones have a "Report a problem" link in the lobby. `party.members` records accounts that opened the Couch
  Commotion account page, since sign-in is shared with YardShelf.
- Passes (weekend and year) are refunded in the Stripe dashboard, not from the admin page.
- Checked: all tests; admin page drawn from sample numbers at 1280 and 400 wide with no script errors; site, TV and
  phone pages load with the counting code. Not checked in the container (it cannot reach Supabase): real counts
  arriving, the refund button against Stripe, a game being switched off on a real TV.

## 2026-11-29 (night): app stores: the apps play, the website sells
- Researched Google Play, Amazon Appstore and Roku billing rules (summary and sources in `tvapp/STORE.md`). Chosen
  approach, to owe no store a commission and stay inside every store's rules: inside a store app nothing is sold and
  nothing leads to a purchase. `IN_APP` (`js/packs.js`) is true when the page runs in one of our apps.
  In an app: the lock screen has no prices and no buy code, only "Link this screen"; that code opens the account
  page link-only (`?applink=1`, remembered 30 minutes): existing accounts only, no shop, no site menu. Site pages
  opened inside an app hide prices and the shop. The browser version is unchanged.
- Android: one app instead of two (TV and phone flavors merged; it picks the TV page or the start page by device).
  Package renamed to `com.toolshedapps.couchcommotion` (test builds: `.test` suffix, so **the old test app must be
  uninstalled once**). Targets API 36. Store build job added to the "TV app" workflow (needs Tom's upload key in
  secrets `PLAY_UPLOAD_KEYSTORE_B64`, `PLAY_UPLOAD_PASSWORD`). Listing text and data-safety answers drafted in STORE.md.
- Roku: not a fit (no web view, Roku Pay and on-device sign-in required). Newest Fire TV sticks run Vega OS and do
  not take Android apps.
- Checked: tests; in a local browser the lock screen with and without `?app=android`, the link-only account page,
  pricing hidden in-app. Not checked: the Android build on a device (only that it compiles in GitHub, see next
  entry if it failed), back button and full-screen layout under API 36, store images (not made yet).

## 29 Nov 2026 — iPhone app: zoom on the QR scanner
- The scan screen in iosapp/App.js now zooms: pinch with two fingers, or tap the 1× / 2× / 4× buttons above "Type the code instead". Zoom resets each time the scanner opens and is capped at 60% of the lens range (past that the image is too blurry to read a code). The hint under the title says "Too far away? Pinch to zoom."
- Verified: the iOS bundle builds (`npx expo export --platform ios`). Not verified: on a real iPhone. Needs a new EAS build and TestFlight to try, and the pinch feel (speed) may need tuning.
- Built and uploaded to TestFlight from Tom's Mac with xcodebuild (Expo credits used up; the GitHub workflow has no EXPO_TOKEN). The copy-paste command is now in iosapp/README.md under "Later builds".

## 2026-11-29 (late): fixes from the end-to-end review (`claude/04-review-2026-11-29.md` in the Claude project)
- **Phones and the TV page:** on a phone, "Play free" on the website now goes to a new page, `site/tv-setup.html` ("Put it on your TV": laptop and HDMI, casting from Chrome, AirPlay, the TV's browser, a tablet, Google TV app coming, and a "Send me the link" button). A phone that still opens `tv.html` gets a choice first: Join a game, Host from this phone, How to put it on the TV, or use it as the screen anyway. Tablets, the demo and phone hosting skip it. The footer links the new page; the FAQ no longer says Roku is planned.
- **Launcher:** joined players have their own line beside the join box (before this, the buttons left room for only "+4"). A new TV opens on Fill in the Funny (was Werewolf). "Good first games" starts with the three free games, and free games carry a green "Free" tag. Rows scroll to whole cards, so the left card is no longer cut off. The 🧒 badge moved off the "Free try" tag.
- **Free try:** the join screen says when a game is the screen's free try. The free try now counts only once the game finishes or has run three minutes, so a mistaken start or an early quit doesn't use it up.
- **Fill in the Funny:** a player who runs out of time gets a house answer marked "Out of time: the house wrote this one". It earns that player nothing and can't sweep; the other player still gets the forfeit. During writing, a green ✓ chip pops up for each player who finishes, and long writing times get a host nudge halfway through.
- **Phone:** the TV button is just 📺 on phones, so it no longer covers the game title or the name pill. Vote buttons are bigger.
- **Website:** the games page opens on the 27 games that are out now, with "Coming later" and "All" as filters; on a phone the cards are compact and two across (page height went from about 33,000 px to about 6,000). The home page ties the coming packs to the Party Pass. Outfit is served from our own files on the site (no Google Fonts on the website pages; the game pages still use them, and the privacy page already says so). Site headings use Rubik Black, per the brand. The hero phone screenshots show the current header ("Fill in the Funny").
- `/get` and `/getphone` are noindex; a `robots.txt` keeps them and the admin page out of search.
- Checked: all tests; in a local browser, the launcher at 960×540 and 1600×900 with five players, row scrolling, the free-try note, the phone gate and setup page on an iPhone-size screen, the games page on phone and desktop, the house answers and done chips in a game. Not checked: a real TV, a real phone, sound, the iPhone and Android apps.

## 2026-11-29 (late): Google Play account, store build, access codes
- Google Play developer account "Toolshed Apps" (organization, owner tom@toolshedapps.com) created and verified
  (identity, website via a DNS TXT record on toolshedapps.com, trader status, phones). App created:
  Couch Commotion, `com.toolshedapps.couchcommotion`, free game. Privacy URL and "no ads" saved as drafts.
- Tom's upload key is in GitHub secrets; the store build job produced a signed bundle and APK (run 46345558027).
- **Access codes**: Settings > "Enter an access code" opens every game on that screen for a while with no account
  (edge function `party-code`, tables `party.screen_codes`, `party.tv_passes`). One code exists for app-store
  reviewers (90 days per screen); it goes in the store's reviewer notes, not in this repo.
- Settings has a Privacy button (Google requires a policy link inside the app); the phone start page links it too.
  Inside an app the site's Back returns to the game.
- Store images are in `tvapp/store/`.
- Checked: access-code flow in a local browser against a stand-in server. Not checked: the real `party-code`
  function end to end, typing a code with a TV remote, the Android build on a device.

## 2026-11-30: Tom's picks from the review (renames, Werewolf modes, a new game) and a smoother countdown bar
- **Renames:** Secret Agents → **Word Turf** (spymaster → captain, agents → words, in the game, guide and box). Secret Missions → **Pull It Off**. Secret Word Hunt → **Yes, No, Maybe**, and its secret role is now **the Mole** (it was "the Insider", another company's game name). Ids are unchanged, so nothing saved or bought breaks.
- **Werewolf has two lengths in one card.** Midnight Wolves is now **Werewolf: Quick Night**: no card of its own in the launcher or on the website. Werewolf's join screen has a "🌙 Quick night: 10 min, 3+ players" button, and Quick Night has a "🐺 Full night" button back. With 3–4 players the Werewolf card is no longer greyed out; it says "Quick night for 3+". Quick Night belongs to Werewolf's pack (Big Night In) and shares its free try (`MODES` and `baseOf` in `js/packs.js`).
- **New game, Straight Face** (`js/games/straight.js`, Mystery Night, 3–10 players, about 10 minutes), in Quick Night's old slot. Everyone gets a secret number from 1 to 9 and claims any number at once. Then everyone at once calls one player's bluff or trusts them all. Not called: claim × 100. Caught lying: 0, and each caller +300. Called while honest: claim × 100 + 200 per caller, and each caller −100. The last round doubles. Bots bluff with low numbers and call big claims. Typographic box (no painting yet). Rules tests in `test/straight.test.js`.
- **Boxes redrawn:** Word Turf, Pull It Off, Yes, No, Maybe, Werewolf Quick Night, Straight Face.
- **Countdown bar:** it now shrinks with a scale (run by the graphics chip) instead of a width change, which stuttered whenever the page redrew on a slow TV box. In the last ten seconds the whole strip blinks; the bar's own size no longer pulses (that pulse fought the glide and made it jerk).
- **Fill in the Funny:** the audience's vote buttons show the house answer too.
- Checked: all tests; in a local browser, Werewolf ↔ Quick Night switching with 4 players, the launcher (no Quick Night card, Straight Face listed), and a Straight Face game with a phone and 3 bots through two rounds. Not checked: a real TV (the bar's smoothness there), a real phone, sound. Straight Face and the renamed lines are silent until the new host lines are recorded.
- **Pricing (Tom chose option A, 30 Nov):** the Party Pass carries "Best value" and the filled button; the launch bundle carries "Yours forever, no subscription". On the account page the Pass is listed first. Prices unchanged.
- Host lines: narration list regenerated (68 new lines: Straight Face and the renamed games); recording started from GitHub Actions.

## 2026-11-30: "Host this at your place" on guests' phones (share now, email later)
- After a game, and back in the lobby once a game has been played tonight, each guest's phone shows a card: **Host this at your place**, with **Share the link** (the phone's own share menu, or copy where there is none). The link is `couchcommotion.com/?from=invite`, so arrivals show up as `from: invite` on page views; presses count as clicks `invite:share` (and `invite:email`). Not shown on the phone that hosts the game itself, and never inside a store app (`IN_APP`): the website sells, and store apps must not point to it. Code: `js/invite.js`, `showInvite` in `js/play.js`, `.invite` styles at the end of `css/app.css`.
- **Email me the link** is built but hidden (`EMAIL_ON = false` in `js/invite.js`). Grown-ups type their own email; an optional box asks to hear about new games. Server: new edge function `party-mail` (deployed, version 1), tables `party.mail_list` and `party.mail_tries` (`supabase/party-mail.sql`, applied). One email per address per week, 5 tries an hour per internet address (stored scrambled, one day), 90 a day overall. Addresses without the new-games box are deleted a week after sending. Every email has an unsubscribe link to `site/unsubscribe.html` (noindex) that deletes the row.
- To turn email on: Tom makes a Resend account, verifies toolshedapps.com there (DNS records at Namecheap), and puts two Supabase secrets in: `RESEND_API_KEY` and `PARTY_MAIL_ADDRESS` (postal address for the email footer, e.g. the registered agent's). Then set `EMAIL_ON = true`. Until both secrets exist the function answers "Email isn't available yet".
- Privacy page: new section on "email me the link", Resend listed as a provider, date 30 Nov.
- Not done: admin page tiles for invite and email arrivals and the list size (party-ops change written, not deployed; clicks already show `invite:*`). A double opt-in for the new-games list (today someone could tick the box for another person's address; they get the one email with an unsubscribe link).
- Checked: all tests; in a local browser, the card at game end and in the lobby on a 390 px phone, a half-typed email surviving redraws and the move to the lobby, the bad-email message. Not checked: the share menu on a real phone, the live `party-mail` function from a browser, any real email (no key yet).

## 2026-11-30: logo intro
- When the TV page first opens (once per sitting, not in the website demo, not when a game is resuming): the couch
  drops in and tips, the name lands, confetti pops; about three seconds, any button skips it. `logoIntro()` in
  `js/tv.js`, `?nointro` turns it off.
- Sound: one recorded sting, `audio/sfx/logo.mp3` (row "logo" in `audio/SFX.md`), no voice. Silent until the file
  exists; in a browser the sound waits for the first press, in the TV app it plays straight away.
- Checked in a local browser: plays once, skips on a key, gone after about three seconds. Not checked: on a real
  TV, the sound.

## 2026-11-30: lobby music starts on its own; Straight Face's look
- **Lobby music sometimes didn't play until someone pressed a button.** The sound engine was only made at the first
  key press, and the music was only started at the next redraw after that. The engine is now made as the page opens
  (the TV and phone apps allow sound straight away), and the moment sound becomes allowed the screen redraws so the
  music for that screen starts. A music file the browser refuses to start (or that fails to load) is forgotten, so the
  next redraw tries again instead of thinking it is already playing. `onAudioReady` in `js/sfx.js`.
- Straight Face now uses the noir theme (it fell back to the night theme: moon and night music).
- `test/taboo.test.js` failed once in 7 runs (random draw); left as is, noted here.
- Checked: all tests. Not checked: on the real TV app (can't hear it).
- **Blank "Connecting…" screen right after a release.** On the live site, a TV page opened just after the push above sat
  on "Connecting…" with nothing else on screen (the next load was fine, 0.25 s). Most likely cause: the browser's
  short-term store handed over the old `sfx.js` next to the new `tv.js`, and a page built from mismatched files
  doesn't start. Two fixes: the service worker now always checks code and pages with the server (`cache: 'no-cache'`,
  a cheap "has it changed?" request; pictures and sounds are kept as before), and `tv.html`, `play.html` and
  `watch.html` reload once by themselves if their code hasn't started after 12 seconds (`window.__ccUp`).

## 2026-11-30: Blackjack and Bingo left out of the store apps
- Google Play's age-rating questionnaire counts playable casino games and bingo as simulated gambling, which rates
  the app 18+ in Europe (PEGI 18), Australia and other regions. Tom chose to leave them out of the store apps.
- `STORE_HIDDEN` and `hiddenHere()` in `js/packs.js`. Inside a store app (`IN_APP`) the launcher, Surprise me, the
  suggested next game and ready-made nights skip them, and `startGame` sends a hidden game back to the menu. The
  website and browser play are unchanged.
- Checked: all tests. Not checked: in a browser with `?app=1`, or on the TV and phone apps (the local browser check
  was not allowed in this session).
## 2026-11-30: launch-game review (all 27 played end to end) and fixes
- Played every launch game in a local browser, start to finish: one phone playing as a person plus bots, with the
  clock sped up. All 27 reached the end except Hearts, which was still going at the test's time limit (it is the
  longest game, 4 hands). No code errors in any game. Plus a live check on couchcommotion.com in Tom's Chrome: the TV
  page loads in about 0.25 s, and a phone's move reaches the TV and back in about 0.1 s.
- **Hearts and Color Clash: the phone said "Watch the TV, nothing to do" on your own turn** (cards you can tap are not
  buttons, so the phone didn't count them). It now does: the banner says "Your move" and the phone buzzes.
- **The "Your move" banner no longer says "Everyone is waiting on you!"** That was false in most games (Bingo, Show of
  Hands…), where nobody waits on you. It now says "Do the step below."
- **Act Natural ran past 20 minutes** (up to 5 rounds of 3 tries, 45 s of holding and 30 s of voting each). Now 4
  rounds, 30 s holding, 22 s voting.
- **Side bets that cost nothing:** "Tom backed Dax and lost 0" now reads "Tom backed the wrong horse" (TV) and
  "Your bet on Dax missed (nothing was riding on it)" (phone).
- **Bingo pictures:** the word under a called picture ("Penguin") ran off the ball on the big stage; it now fits.
- Not checked: a real TV or phone, sound. The review's player can't swipe (GOAT Toss) or tap a map (Pin Drop), so
  those were checked by the bots only.

## 2026-11-30: Spin & Solve rebuilt so everyone plays every turn; more music
- **Spin & Solve** (Tom said yes): one player spins (the spinner rotates each turn), and the wheel's value is for
  everybody. Then everyone at once, on their own phone, calls a consonant (earns the value for each time it appears;
  two people can call the same letter), buys a vowel (250), solves (+2,000, wrong costs 500), or passes. 20 seconds,
  or as soon as everyone has picked. The reveal lists what each person did and won. **Wipeout** now pays 1,000 a letter
  but a miss loses your cash for this puzzle; the old Skip wedges are **Bonus** (1,000 a letter). At the end of each
  puzzle everybody banks what they won. Puzzles, wheel and look are unchanged. How-to-play text rewritten. Tests
  rewritten (`test/spin.test.js`, 800 bot games).
- **Music:** recorded (all 9 files are in `audio/sfx/`): two more tracks each for comic, game-show, kids and paper games
  (`bed-think-comic-3`/`-4` and so on) and a second standings jingle (`music-standings-2`). They join the rotation by
  themselves (each time music starts it picks a different take).
- Checked: all tests; in a local browser, a Spin & Solve game with a phone and 3 bots through spin, spinning, call and
  reveal. Not checked: a real TV or phone, the new music by ear, a whole game played by people.
- Spin & Solve's new host lines (everyone-at-once wording) recorded the same morning (voice job).

## 2026-11-30: Spin & Solve wheel redrawn
- The wheel is the game's centerpiece, so it now looks the part: a gold rim with 32 bulbs that twinkle (chase fast
  while it spins, flash when it lands), shaded wedges with gold borders and pegs, bigger values with a small "$", a
  gold ★ BONUS wedge and a glossy black WIPEOUT wedge, a glass shine over the top, and a red pointer flap that ticks
  fast and then slower as the wheel slows. The hub stays upright and shows SPIN, then pops up the value it landed on
  (black for a wipeout), and the winning wedge glows for a moment. Slight motion blur at full speed. The spinner's
  phone uses the same wheel, and its banner now says "Your move" (the swipe pad counts as something to do).
- Checked: all tests; in a local browser at TV size, the wheel waiting, mid-spin and landed (hub showing $600, pointer
  on the $600 wedge), and the spinner's phone. Not checked: a real TV (smoothness of the spin and bulbs on the box).
- **Peg clicks** (Tom said yes): the TV plays a click each time a peg passes the pointer, timed to the wheel's own
  slow-down (`pegTimes` in `js/games/spin.js` follows the CSS curve). A fast rattle at the start (clicks closer than
  40 ms are dropped), then slower, deeper and a bit louder as it stops; about 34 clicks a spin. Synthesized, so no
  file to record. The drumroll at the start of a spin is now a short whoosh, so the clicks carry it. Silent in the
  lobby preview. Checked: a spin in a local browser made 34 clicks with no errors. Not heard by ear.

## 2026-11-30 (morning): sign-in emails moved from iCloud to Resend
- Problem: Tom's sign-in codes arrived about six minutes late (Supabase handed them to iCloud's mail server at once;
  iCloud held them). iCloud is a personal mailbox, not a sender for automated mail.
- Fix: Supabase Auth custom SMTP now uses Resend (smtp.resend.com, port 465, user `resend`, Tom's API key).
  Sender unchanged: Toolshed Apps <support@toolshedapps.com>. toolshedapps.com is verified in Resend (team
  "toolshedapps"); DNS at Namecheap gained TXT `resend._domainkey` and CNAMEs `send` and `rsend`. iCloud's MX, SPF
  and DKIM records are untouched, so normal mail still goes through iCloud. Resend's optional receiving MX record
  was NOT added (it would divert incoming mail).
- This Supabase project is shared with YardShelf, so its sign-in emails moved too.
- Checked: a code requested after the switch arrived at once and Resend's log shows it Delivered.
- The code box on the account and admin pages now says "Code from the email" (codes are 8 digits, it said 6).
- Yesterday's Google site-verification TXT record on toolshedapps.com must stay (Play Console website check).

## 2026-11-30: promo video on the home page
- Tom approved the 21-second promo (logo intro, TV menu, phones joining, a Fill in the Funny vote, box art, end
  card; real game screens, music and stings from the game's own sounds). It is on the home page in "How it works"
  (`site/media/promo.mp4`, 1280x720, 2.3 MB, loads only when played; poster `site/media/promo.jpg`).
- The full-HD original is not in the repo. To rebuild it: `tools/promo/` (scene page, frame script, README);
  the screens came from `tvapp/store/`.
- Checked: the page at 1280 and 400 wide, no sideways scroll, poster loads. Not checked: playback on a phone, the
  sound (Tom approved it by ear).

- 2026-11-30: Promo video now says "Nine are free forever" (was four). Games page Free filter shows best first (Fill in the Funny, GOAT Toss) in FREE order instead of A-Z.
## 2026-11-30: Spin & Solve "Solve it" stops the game; clocks; tense music
- **Solve it** (Tom asked): a big gold **Solve it** button sits on every phone screen of a turn (while someone spins,
  while the wheel turns, while picking letters, after you've picked). Tapping it **stops everything**: the turn's clock
  freezes, nobody else can pick, the TV shows "Tom is solving!" with **what they type, live**, and every other phone
  shows it too. The solver has **15 seconds** (`TIMES.solve`). Right: +2,000 and the puzzle ends. Wrong or out of time:
  −500 (never below zero), the TV and phones say what was tried, and the turn picks up where it stopped (at least 7 s
  left to pick, 5 s to spin; a solve during the spin goes on to picking). That player can't solve again until the next
  turn; everyone else can. If time runs out with the right answer typed, it counts. One solver at a time. The TV's
  "Time's up" button ends a solve like the clock does.
- The solver's typing box isn't redrawn while they type (new `patchPhone` hook in `js/play.js`, used only by Spin &
  Solve), so the keyboard stays up. Letters go to the TV at most every 150 ms.
- **Clocks** (Tom asked): the TV now shows a running clock (and the shared bar across the top) on the spin and letter
  screens; phones show a small clock beside the category, and a big one while solving.
- **Music** (Tom asked): while someone solves, the TV switches to the tense "hurry" music and ticks every second
  (`tense` hook read by `timerBar` in `js/tv.js`). A buzzer and a gold flash mark the start; a groan sound a miss.
- Host lines (recorded by the voice job): "Hands off, everybody. We have a solver!", "Somebody thinks they know it!
  Everybody else, hands off.", "Not quite! It's still anyone's puzzle." and "Time's up! ..." (already recorded).
- Bots now hit Solve it and type their answer a few letters a second (about one in five is wrong); they wait a turn
  after a miss.
- How-to-play text updated. Tests: `test/spin.test.js` (solve rules); `test/spin-solve-e2e.mjs` (local browser: TV and
  two phones; wrong solve, then right solve).
- Checked: all tests; in a local browser, the TV and both phones during a solve, typing shown live, focus kept, wrong
  answer back to the turn, right answer ends the puzzle; no page errors. Not checked: a real TV and phones (iPhone
  keyboard staying up), the music and new lines by ear.
- Host lines for Solve it recorded the same morning (voice job, Tom said yes): all six sentences are in the manifest.
  Not heard by ear.

## 2026-11-30: Spin & Solve host no longer cut off at the start of a puzzle
- Tom: the host was cut off while reading the category. Cause: a quick spin moved the game to letter picking, and that
  screen's "Call a letter on your phone" line cut in over the longer opening line. Game lines always replace the one
  playing. Now a cue can say `waitTurn: true`, and the line waits for the host to finish (it is dropped if it can't
  start within 5 seconds); Spin & Solve's letter prompt uses it. "We have a solver!" and "Not quite!" still cut in, on
  purpose. `announce` in `js/tv.js` also accepts a cue with no sound.
- Checked: all tests. Not checked: by ear on the TV.

## 2026-11-30: Phones pick up the TV's version of a game; Solve it typing fixes
- Tom: Solve it "didn't actually stop" the game, and next turn a solve went through without the stop; not sure the
  tense music played. Most likely cause: the phone (or TV) still had the game from before the release (a page left
  open keeps the game it loaded; GitHub Pages also lets browsers reuse files for 10 minutes). An old phone's Solve it
  opens a typing box without stopping anyone and sends the whole answer at once, which the new TV scores straight away:
  exactly what Tom saw, and no solving screen means no tense music. Not proven: there is no way to see which copy his
  devices ran.
- Fix for next time: a game can export `REV` (Spin & Solve does). The TV sends it with every phone view; a phone with
  another REV fetches the game file again with `?v=<REV>` (no cache can answer), once, and uses it. Checked in Node:
  a mismatch refetches, and is then accepted (no loop). Only helps phones already on this release, so phones and TV need
  one reload now. Noted in CLAUDE.md.
- Each typed letter no longer plays the TV's lock-in sound or lands in the host's "hide an answer" list.
- Checked: all tests; the local browser run of Solve it again (wrong then right, no errors). Not checked: real devices.

## 2026-11-30: Spin & Solve standings after every puzzle
- Tom asked for leaderboards between rounds. The shared standings screen now comes up after every puzzle in Spin &
  Solve (new game hook `standingsNow`; `js/tv.js` also shows the standings when that screen's clock runs out, not
  only on Next). Spin & Solve's `tvView` now gives `scores` (banked plus this puzzle's money), so the standings and the
  end-of-game podium use money. Shown as plain numbers (2,000), no "$".
- Checked: all tests; in a local browser, the standings came up after a solved puzzle and the next puzzle followed.
  Not checked: a real TV.

## 2026-11-30: Spin & Solve final round
- Tom chose: **own letters** and **bet up to everything**. After the third puzzle (and its standings), the final round:
  a new puzzle (one where six given letters show less than half the letters). Everyone gets six given letters; on their phone each
  secretly picks 3 more consonants and a vowel (only their own phone fills those in), then bets any part of their
  money (up to $1,000 of house money if they have less; you can't go below $0). 35 seconds for both, or as soon as
  everyone is locked in; anyone not locked in plays with six given letters only and bets nothing. Then 20 seconds to solve on
  their own phone, nobody sees anyone else's typing; tense music and ticking. Then the TV reveals each player, lowest
  money first: their letters, their answer, right or wrong and the bet won or lost (5 seconds each; the board fills in
  at the first right answer or the last reveal). Then the podium.
- TV scoreboard shows totals in the final. `REV` bumped to `2026-11-30-final`. How-to-play text updated.
- Host lines (to record): the final-round intro, "Your letters are on your phone. Solve it!", "Let's see how you did."
  and short right/wrong verdicts ("Got it!", "So close." and so on). None hold a name.
- Checked: all tests (new final-round test: letters rules, bet limits, house money, reveal order, totals); in a local
  browser (`test/spin-final-e2e.mjs`), a phone picking letters, betting all in, solving, and the TV reveal with a bot.
  Not checked: a real TV and phones, the lines by ear.

## 2026-11-30: Launcher fixes from Tom's screenshots
- **Tonight bar overlapped the logo** ("COMMOTION" under "TONIGHT"): the bar had a fixed left edge. It now starts
  16 px after the logo, measured, and again on resize.
- **Player count cut off under a card** at the left edge of a row: the chosen card grows 7% from its middle, so at the
  row's edge it grew past the row and was clipped. Cards at a row's visible edges now grow inward (first/last card,
  and the edge cards after the row scrolls).
- **Straight Face showed an emoji, not its box**: it was missing from `PAINTED` in `js/art.js`. Added; the hero
  background uses the box too (no `-art` painting yet), like Deep Cut.
- **Live preview stretched into a flat strip** on a wide, short hero: the box is now TV-shaped (16:9), at the right of
  its space.
- **Blank space after the last row**: the rows area had 60vh of empty space after it, so D-pad focus could bring the
  last rows to the top. Now 12 px; scrolling stops at the end.
- Also listed (not recorded): Spin & Solve final-round host lines in `audio/record-list.csv`.
- Checked: all tests; screenshots of the launcher at 1920×1080 and 1000×620 (`test/launcher-shots.mjs`). Not checked:
  the real TV.
- Spin & Solve final-round host lines recorded (voice job, Tom said "record it"): all nine new sentences are in the
  manifest. Not heard by ear.

## 2026-11-30: logo intro waits for its pieces, holds longer, tagline
- Tom on the Play test build: the opening logo went by so fast he barely saw it. Its clock started when the page
  opened, so on a slow first launch on the TV most of it ran before the couch picture and title font had loaded.
- Now the intro waits on its dark backdrop until the couch picture and the Rubik font are in (at most 2.5 s), then
  plays: couch drops and tips, name lands, confetti, then **"Dignity optional."** fades in. About 4.3 s from the start
  of the animation; the logo sting starts with the animation, not before. A button skips it only after the name has
  landed (1.7 s), so the OK press that opened the app can't cut it short.
- Web-only change: live on the TV app without a new Play upload.
- Checked: all tests; in a local browser with the couch picture slowed down, screenshots through the intro (name and
  tagline shown, gone after the end). Tom on the onn 4K (Play internal test build, 30 Nov 11:06): "works great".

## 2026-11-30: later packs hidden for the public, kept for admin screens
- Before sending the Play app to review, Tom chose "hide for public, keep for me". `SHOW_LATER = false` in
  `js/packs.js`: the six held-back packs and Seasonal no longer show on the launcher or the website.
- A screen linked to an admin account (`party.admins`) still shows them: `LATER_SHELVES` in `js/games/index.js`,
  added in `js/tv.js` when `owned().admin`; the TV's `tv` call to the `party` function now returns `admin`
  (repo change in `supabase/functions/party/index.ts`, one query).
- `party` function deployed with Tom's okay (version 9, 30 Nov 11:24); a smoke call for an unlinked screen answers
  as before. The new Play app's screen is also not linked yet (fresh app
  storage), so Tom links it once ("Have an account? Link this screen").
- Checked: all tests; in a local browser, the launcher rows without and with `admin` (later rows only with it).
  Not checked: a linked admin screen on the real TV. Tom: Blackjack and Bingo do not appear in the Play app on the TV.

## 2026-11-30: screens on the account page get names
- Tom: "Your screens" only said "Linked 11/30/2026" twice. The TV now sends a plain description of itself in the
  link code's address (`screenName()` in `js/own.js`, from the browser's own description: "onn. 4K Pro Streaming
  Device, TV app", "Chrome on a Mac", "Fire TV, TV app"; no personal data), and the account page stores it as the
  screen's label when linking. Rows show the name, the linked date and "last used today / 3 days ago".
- Rename button (inline box, Enter saves, Escape cancels), "last used", re-linking keeps or replaces the label:
  `party` function v10, deployed with Tom's okay (30 Nov 11:34).
- Screens linked before this name themselves: each TV check-in sends its description, and the server fills it in
  only where no name is set (a name the owner chose is never overwritten).
- Checked: all tests; `screenName()` against sample TV, Fire TV, iPhone app, Mac and Windows descriptions. Tom
  (11:37): removed the old screens, linked the Play app on the onn; the account page shows "onn. Streaming Device 4K
  pro, TV app · last used today" with Rename and Remove.

## 2026-11-30: Android phones get what the iPhone app has
- Tom asked for an Android phone companion like the iPhone app. The Android app (in Play review as 1.0.12) already
  runs on phones full screen; it now also matches the iPhone app on phones and tablets:
  - **Vibration**: the page's buzz reaches the phone (VIBRATE permission, no prompt). The Android app answers the
    same `window.ReactNativeWebView.postMessage` door the iPhone app uses, so the website has no Android-only code.
    TVs don't get the door.
  - **Scan the TV**: the button on the start and join pages opens Google's code scanner (auto-zoom; no camera
    permission for us). Only our own couchcommotion.com codes open; anything else gets a note. Devices without
    Google Play services (Fire tablets) get "type the four letters".
  - **Join links**: `couchcommotion://join?code=ABCD` opens straight into the room.
  - Phones add `CouchCommotionPhone/` to the browser description: the account page names them "Pixel 8, Android app"
    instead of "TV app". Admin counts already split phone from TV.
- Web change for both apps: the games' own `navigator.vibrate` calls now go to the app too (in `js/sfx.js`), so
  iPhones in our app feel the buzzes in Hot Potato, Trivia buzzers, Spin & Solve and others, not just the turn buzz.
- Privacy page: Google Play services listed for the Android scanner (Google gets basic device details for its
  diagnostics). Play Data safety checked the same day: it already declares Diagnostics and Device or other IDs, so
  nothing changed there. Not a lawyer.
- Hold the Play upload of 1.0.13 until Google approves 1.0.12, so the review doesn't restart.
- Checked: all tests; `screenName` and `device` against an Android phone description with the new token.
  Not checked: the Android build on a real phone (vibration, scanner, links); iPhone buzzes in games by hand.
  The test build compiled on GitHub. Tom has no Android phone to try it on for now.

## 2026-11-30: phone start and join screens fit without scrolling
- Tom asked for the iPhone (and Android) companion to fit on one screen. Measured at iPhone SE, 14, 15, 15 Pro Max
  and a 360x740 Android, with the notch and home bar the iPhone app draws under: the start page ran over by 20-270px
  and the join screen by 25-310px.
- Start page: couch, title and cards size to the screen height; card descriptions cut to one short line each
  ("Point your camera at the code to jump in.", "Type the room code from the TV.", "Prop this up where everyone can
  see it.", "Host from this phone. Everyone plays on theirs.").
- Join screen: shorter sky header on that screen only (title now clears the notch there), tighter spacing, the
  "Up to 12 characters" hint replaced by the placeholder "Or tap 🎲", "No TV handy?" beside its button, and the
  "keep this phone awake" note dropped inside the apps (they keep the screen on) but kept in browsers and on the
  host form.
- Web-only: live in both apps without a new build. `test/fit-shots.mjs` repeats the check.
- Checked: all tests; every size above fits with no scroll on start, join and host-on-this-phone, screenshots looked
  at. Not checked: on a real iPhone (the keyboard opening still scrolls the page, as it should).

## 2026-11-30 (evening): Spin & Solve host talks less, waits his turn, repeats less
- Tom: the host rushes, lines follow each other too closely, and the same lines repeat a lot. Causes: a line on almost
  every phase (about 3 per turn), reveal lines cutting straight into the one playing, and 2–3 variants picked in a
  fixed order by turn number.
- Now: the letter prompt only on a puzzle's first turn, special wedges, and about one turn in four; reveal lines for a
  miss (most of the time), a big turn (3+ of a letter) or now and then; reveal lines wait for the current line instead
  of cutting in; reveal screen 6.5 s (was 5). Bigger pools (7 letter prompts, 8 hit lines, 5 miss lines, 4 solver
  lines, more wipeout/bonus/bank/final verdicts), picked by a scramble of the round number so they look random and
  spread evenly. Simulated: lines per turn 2.97 → 2.08.
- All games: the quiet between queued host lines is 0.9 s (was 0.55 s) in `js/ui.js`.
- New lines need recording.
- Checked: all tests; simulation of 40 bot games (counts above, even spread). Not checked: by ear.
- Tom hit the final round's submit by mistake. Now "Lock in my answer" (final round and Solve it) stays off until at
  least 2 letters are typed, and the bet box starts empty with "Lock in my bet" off until there's an amount (typed, or
  Nothing / Half / All in). Off buttons look clearly off (faded, grey). Checked in a local browser: both start off and
  turn on.

## 2026-11-30 (evening): Fresh slang and more jokes, across the games
- Tom: use all of the slang ideas, across all the games, plus more jokes and funny moments. New `js/slang.js` holds
  it all with one switch (`SLANG`), so the slang can be turned off when it dates. General slang only (no named shows,
  characters or creators), nothing mean or crude.
- **Shared host lines** (`js/quips.js`, used by every game): slang reactions added to streak, all wrong, all right,
  lead change, runaway, close, last place, winner, comeback, reveal and game over (one or two per moment, about 1 in
  7–9 lines). Plus ~18 new non-slang jokes across waiting, thirty seconds, time's up, reveal, all wrong, tie, game
  over, winner, last place, streak, lobby, and 4 new "rare" lines; rare lines now come about 1 in 30 (was 1 in 50).
- **Six-seven moment** (all games that keep score): when a player's score lands on 67, 670, 6,700 or 67,000, once per
  player per game, a big seesawing "6 🤲 7" with their name pops up on the TV, a pop sound, and the host says one of
  4 six-seven lines. In Straight Face, a 6 and a 7 claimed in the same round gets its own call-phase line.
- **Spin & Solve**: 16 new puzzles in "Things Teens Say" and "Dad Tries Slang". `REV` bumped.
- **Fill in the Funny**: 11 slang prompts and 9 new non-slang prompts, each with 3 bot answers.
- **Show of Hands**: 4 slang "hot take" polls, 3 would-you-rathers, 5 most-likely-tos.
- **Trivia Board**: new category "Do You Speak Teen?" (no cap, mid, rizz, delulu).
- New lines need recording.
- Checked: all tests; the six-seven pop-up in a local browser. Not checked: a real game reaching 67, by ear.

## 2026-11-30 (evening): Spin & Solve longer solve clock; letters light up like the show
- Tom: more time to solve, especially long phrases. Solve it is now 20 s plus about 0.65 s per letter (up to a minute):
  NO CAP 23 s, PIECE OF CAKE 27 s, TIME FLIES WHEN YOU'RE HAVING FUN 38 s. The final round's solve is 25 s plus the same
  (28–43 s). `solveTime()` in spin.js. How-to-play text updated.
- Tom: reveal letters like the TV show. Each new tile lights up blue in reading order, 0.8 s apart, with a ding, then
  turns to show its letter. The reveal screen stays up long enough for all of them (0.8 s a tile + 2.5 s, at least
  6.5 s). At the end of a puzzle the rest of the board turns over quickly without dings. The dings come from a new
  TV hook (`data-ding` times inside a `data-dingkey` element, played once per key; `dings()` in `js/tv.js`) and a new
  synthesized `ding` sound in `js/sfx.js`.
- Checked: all tests; in a local browser, two tiles lit up and turned in order. Not checked: the ding by ear, a real TV.

## 2026-11-30 (evening): Next-game vote (built)
- Tom finished a game and saw no next-game choice: the vote was decided this morning but not built until now.
- After a game, every (non-bot) phone shows **What's next?**: Play again, the "Up next" suggestion, one more suggested
  game, and "Or suggest another" (any game this screen can play; a suggested game gets its own card, up to 6). The TV's
  end cards show each card's votes live and a line "Vote on your phones… 👑 <name> has the final say". One player is
  the **Picker**, taking turns game to game among the people (bots skipped); their phone shows the votes and their tap
  decides at once. The first vote starts a 20-second clock on the TV and phones; when it runs out, the most votes win
  (a tie goes the Picker's way, then to the first card). The TV remote's end cards still work as before.
- Only games on this screen's menu are offered (later-release rows only for admins, as on the launcher), that fit the
  player count, kids setting, and, inside store apps, aren't locked.
- Code: `openVote`, `nextFor`, `nextAct`, `decideNext`, `afterHtml` in `js/tv.js`; `nextPanel` in `js/play.js`.
  `test/nextvote-e2e.mjs`.
- Checked: all tests; in a local browser with two phones and a bot: options, the Picker's crown, a vote showing on
  the TV with the clock, and the Picker's tap moving the TV to that game. Not checked: real phones, a full 20-second
  run-out.

## 2026-11-30 (evening): Podium stays on the end screen; Spin & Solve scores show totals
- Tom's photo of a finished Spin & Solve: no podium. The shared podium ceremony does run (checked in a local browser:
  "And the winner is…" with steps 1–2–3), for about 11 s, then the end screen; OK on the remote closes it early, and his
  TV may have had a copy from before Spin & Solve passed its scores (09:30). Now the end screen keeps a small top-3
  podium (faces, names, scores, 1-2-3 steps) above the next-game cards, for every game with scores (`afterHtml`). The
  ceremony and podium show a game's own score label when it gives one (Spin & Solve: "$5,000").
- Tom: people were confused when scores went to $0 between puzzles. Spin & Solve's scoreboard, the TV's score chips
  and phones now show each player's **total** (banked + this puzzle); this puzzle's money is a small "+$700 this
  puzzle" beside it on the TV and phone.
- Checked: all tests; the ceremony, the end-screen podium and the scoreboard in a local browser. Not checked: a real TV.

## 2026-11-30 (evening): Waiting-room survey on phones (built, tonight-only)
- Tom never saw survey questions: they were decided this morning but not built until now.
- While people wait in the lobby, each phone (not bots) shows **Quick survey**, right under the player list: one broad
  question at a time from Crowd Says' bank, with Send (off until something is typed) and Skip, up to 6 per person.
  Tom's kind first (pizza topping, ice cream flavor, and two new "how many" questions added to the bank: hours of
  sleep on a school night, times you hit snooze), then a random mix, in the same order for everyone so answers pile up.
  Typing survives the lobby redrawing when someone joins.
- Answers stay on the TV for the night (`host.survey`, no names, a rude-word filter, 40 characters). **Crowd Says**
  plays questions with 2+ room answers first and, at the end of each round, shows "📋 Your room said: Pepperoni ×2 ·
  Cheese (3 answers)".
- **Sending answers to our server is built as a switch and off** (`SURVEY_SEND = false` in `js/tv.js`; nothing is
  sent): Tom chose to collect anonymous answers to build boards over time, which needs a server table and a privacy
  page update first.
- Top Spot's test skipped its "no answer on the TV" check for number answers (an "8" appears in clocks and scores).
- Checked: all tests; in a local browser, two phones answered, the TV kept the answers, Crowd Says opened with that
  question. Not checked: "Your room said" on a real TV.

## 2026-11-30 (evening): End screen after the podium, for every game with scores
- Tom: the podium should be the last thing shown, not the game's board; tonight's running standings after it are
  welcome. After the ceremony, every game that keeps scores now shows a full end screen over everything (a new
  `#endscreen` on the page, not inside the scaled game area): "<Game>: final results", the top-3 podium (faces, names,
  scores, 1-2-3 steps), **Tonight** standings for everyone (points: 3 for a win, 2 for second, 1 for third; trophies
  for wins; up to 8 rows), the vote line and the next-game cards. Games without scores keep the old cards under their
  own end screen. The remote's arrow keys stay on the end screen (and the host bar) while it is up (`enableDpad`).
- Checked: all tests; in a local browser, the ceremony then the end screen (Spin & Solve), and the next-game vote
  still working from it. Not checked: a real TV with the remote; other games' end screens by eye.

## 2026-11-30 (evening): Listen first; slower letter reveal
- Tom: the game started while the host was still explaining the rules. All games: on a game's first screen the
  clock waits and phones' taps are ignored until the host's opening line has finished (`openHold` in `js/tv.js`; at
  least the cue's wait + 1.5 s, at most 25 s; works like a pause: the clock is shifted, bots and auto-advance wait).
  Phones show "🎙 Listen to the host… your turn starts when he's done." with their buttons off. New `voiceBusy()` in
  `js/ui.js`. The browser test scripts wait for it too.
- Tom: the letters lit up and flipped far too fast compared to the show. Now every matching tile lights up blue with a
  ding 0.95 s apart and stays lit; after 0.9 s they turn over one by one, 0.65 s apart (`LIGHT_MS`, `TURN_PAUSE`,
  `TURN_MS` in spin.js). The reveal screen waits for all of it (+3 s).
- Checked: all tests; in a local browser, the listen banner showed and lifted when the opening line ended (~16 s),
  and two tiles lit up, held, then turned in order. Not checked: a real TV, by ear.

## 2026-11-30 (evening): Solve box steady, final bet safety, end screen fit and flicker, smart bet
- **Solve box kept resizing** while someone typed: it replayed its pop-in animation on every redraw (every letter).
  It now pops in once (`.solvebox.pop` only when fresh) and, on the TV, sits in the wheel's spot at a fixed size
  (400×430), text area 3 lines. Measured in a local browser: the same size for every letter.
- **Tom's all-in final bet scored $0** after a right answer. Not reproduced (a locked bet pays in the browser test);
  most likely the letters-and-bet clock ran out first (no bet = $0), or an older copy. Now: 50 s for letters and bet
  (was 35); what's in the bet box (typed, or a button tapped) is sent as a draft and counts if time runs out
  (`finalBetDraft`); the reveal and phone say "no bet locked in" instead of "+$0"; the solve screen shows "Your bet".
- **End screen flicker and cut-off cards** (Tom's video on the real TV): the screen faded in again on every redraw,
  flashing the game behind; and it was taller than the TV, so the cards were below the edge. Now it fades in once,
  skips redraws with nothing new, and scales its content to fit the screen (`fitEnd`).
- **Smart bet** (Tom asked): on the bet screen, the leader gets "🛡 Cover 2nd place: $X" (bet just enough that if
  second bets it all and is right, you still win by $1 when right), or "🔒 Play it safe: $0" when nobody can catch
  them; anyone behind gets "🚀 Pass the leader: $X" (finish $1 ahead of the leader's current total if right). The
  bet box takes any dollar amount (step 1).
- Checked: all tests; local browser runs of Solve it, the final round with a bet, the end screen and the vote. Not
  checked: the real TV.

## 2026-11-30 (evening): New versions arrive by themselves (TV and phones)
- Tom had to quit the TV app or phone app to get changes. The TV already checked for a new release every 3 minutes
  (`js/fresh.js`) but reloaded only while the menu (`.hub`) was showing, and phones never checked.
- TV: now also reloads whenever no game is running (choosing a game, waiting for players), never mid-game, during an
  intro or walkthrough, or while the podium is up.
- Phones: the same check (every 3 minutes and when the phone comes back to the app), reloading only on the join
  screen, in the lobby or after a game, and never while something is focused for typing. A reloaded phone rejoins its
  room by itself (saved code and name).
- The check also watches `js/play.js` and `js/games/list.js`.
- Not checked: the reload itself (the checker is off in local mode); watch for a phone or TV reloading at a bad moment.

## 2026-11-30 (evening): GOAT Toss podium, final count-up, looser word filter, no flashing redraws
- **GOAT Toss had no podium or end screen** (Tom's photo): it shows scores as chips, not a score list, so the
  ceremony, the end screen and tonight's points found nothing. They now fall back to the score chips along the
  bottom, like the standings do (`sortedStand()`), for every game without a list (not team games, not Imposter).
  Checked: a bot game of GOAT Toss to the end shows the ceremony and then the end screen.
- **Final scores count-up** (Tom: his big last roll jumped straight to the winner): when the game's last move changed
  the scores, a "Final scores" screen counts everyone up from before that move to the end (+N badges, drumroll, a
  ding) for ~3.8 s, then the ceremony. Scores before each update are kept in `changed()`. Not seen in a browser (the
  test games didn't end on a scoring move).
- **Word filter** (Tom: "cat poop" was refused): poop, butt, crap and damn are allowed in names and answers; swearing,
  slurs and sexual words still blocked. Kids' games still swap the silly ones out.
- **Flashing on the TV** (Tom: would-you-rather answers kept flashing): a TV redraw that's only an update (a vote came
  in) no longer replays entrance animations on question and answer content (`#app.redraw`); new screens still
  animate.

## 2026-11-30 (evening): Hot Potato typed with used letters; phones remember their character
- **Hot Potato** (Tom chose typed + letters): the holder types an answer and taps who to toss to. Every answer must
  start with a letter nobody has used this round; the TV shows an A–Z board (used letters crossed out) and the last
  four answers with names; the phone shows taken letters, keeps the toss buttons off until the answer starts with a
  free letter, and explains a refusal ("A is taken…"). Rude words refused. If all 26 go, the board starts over.
  Longer fuse (24–46 s, shrinking 5% a round, was 12–30 s). The old "hold it 1.2 s" guard is gone (typing takes
  time; it silently swallowed a quick toss and left the phone stuck). Bots answer with a free letter shown as "G…"
  (no made-up words). `REV` added. How-to-play and the opening line updated (the line needs recording).
- **Characters remembered** (Tom asked): a phone saves the character it last had and asks for it when it joins; the
  TV gives it back unless someone in the room already has it (`wantFace`).
- Checked: all tests (potato test updated for typed rules); in a local browser: a taken letter keeps the toss off, a
  free one turns it on, the toss lands, the TV board and answers update; a phone joining a new room got its
  character back. Not checked: real phones, by ear.

## 2026-11-30 (evening): Questions remembered per TV, not per room
- Tom: a Tall Tales fact came back a few games later. Games already skip their recent questions, but only via the
  last game's saved state (room data), which a new room, a reset or another browser/app loses. Now the TV keeps its
  own list of what each game has shown (`pg-seen`, every `used…` list a game's state carries), merged into the game's
  "recent" before setup and saved after. Each game remembers about 60% of its list (`SEEN_CAP`, measured: Tall Tales
  49 of 82 facts, Spin & Solve 80 of 134 puzzles, Crowd Says 47 of 79, Fill in the Funny 87 of 146, …), so there is
  always fresh material and the game's own fallback never kicks in.
- Checked: all tests; a local game starts normally. Not checked: across many real games.

## 2026-11-30 (evening): Tall Tales final round and best lie; tidy typed answers
- Tom chose: **6 facts + the Final Tale** (was 4; short games 4): the last fact is worth triple and everyone picks
  **two** answers (either being the truth scores; each lie picked pays its writer). Picks are now a list per player.
- **Best lie bonus** (Tom chose): during the reveal and scores, each phone can give one heart to another player's lie
  (not house lies, not your own; tap again to take it back). Hearts show on the reveal cards; when the game moves on,
  each heart pays the writer 100 × the fact's multiplier, and the next fact's write screen shows "❤ Best lie last
  time". Scores screen 10 s (was 8). Bots give an occasional heart.
- **Tidy answers** (Tom chose case + spelling suggestions), new `js/tidy.js`: in Tall Tales every lie takes the
  truth's capitalization style on the TV (`matchCase`), so none stands out; on the phone, a word that looks misspelled
  (one edit from a word in the 44,000-word list, which loads only when needed) gets "Did you mean …?" with Use it /
  Keep mine (`askSpelling`) in Tall Tales and Fill in the Funny. Nothing changes without a tap.
- New host lines (Final Tale) need recording.
- Checked: all tests (new: 6 facts, two picks, triple, hearts paying, no heart for your own lie); spelling suggestions
  in Node (flamingoe→flamingo, recieve→receive, wierd→weird; made-up words left alone); the Tall Tales browser test.
  Not checked: the "Did you mean" box on a real phone.

## 2026-11-30 · Sketch Telephone: tap to continue, podium
- Reveal no longer races: each step shows at least 3 s (5 s for a drawing), then waits for the chain's owner to tap
  **Next** on their phone (or Next on the TV remote); moves on by itself after 20 s if nobody taps. TV says who taps.
- Scores now carry `score` (= hearts), so the shared ceremony, podium and tonight's standings appear after Sketch.
  End screen podium shows even when everyone ends on 0.
- Checked: unit run (early tap ignored, non-owner ignored, owner advances, safety timeout ends the game); all tests.
  Not checked on a real TV/phone.

## 2026-11-30 · Trivia Board: fewer "Time's up", Put someone on the spot
- "Time's up" was said whenever any clock ran out, including when a clue finished reading (buzzers opening) and when a
  reveal moved on. Now a game can list the phases where it fits (`TIMESUP`); Trivia uses buzz, answer and the final.
  Games without a list skip reveal/read/score-type phases.
- New: once a game each player can skip the buzzers and put someone on the spot from their phone. That player must
  answer; right scores as usual, wrong costs them nothing and the caller gets half the clue. TV shows who called it.
  Overrule on a spot miss gives the points back properly. How-to-play updated.
- Checked: unit run, browser run (phone picker, TV card), all tests. Not on a real TV. No new recorded lines.

## 2026-11-30 · Show of Hands: Read a friend
- Hot Take and Would You Rather: after your own pick, your phone names a friend for the round ("How did Ava
  answer?"); 100 for reading them right (double on the last round). The friend rotates each round and everyone is
  read by exactly one player. TV reveal shows "✓ Tom read Ava" chips; the phone says what the friend picked.
  Most Likely To unchanged. How-to-play and blurb updated. REV bumped.
- Checked: new unit test, browser run (phone question, TV chips), all tests. Not on a real TV.

## 2026-11-30 · Team games: pick your side before every start
- Salad Bowl (and every `meta.teams` game: Taboo, Crew, Meld, One Word…) now stops before each start (not only the
  first) so phones can pick a side and name their team. First play: rules + team picker; later plays (e.g. from the
  next-game vote) a short "Pick your teams" screen. TV shows both teams live. Ready on every phone (or Start now, or
  the 75 s fallback) starts it; Play again keeps teams and skips the step.
- Each side needs 2+: the TV and phones warn, and uneven sides are evened out at start (latest-listed players move).
- Checked: browser run (phone picker in the intro, TV team boxes, teams carried into the game), bowl e2e, all tests.

## 2026-11-30 · Reveals wait for a tap (shell HOLD)
- A game can list screens in `HOLD`. When such a screen's clock runs out, the TV waits for the remote player's phone
  (big Next ▶ button) or the TV's Next, up to 20 s, with a bar on the TV saying who taps. Off in `?local` unless
  `&hold=1`. On: Fill in the Funny (results, final result), Caption, Doodle, Noise Complaint and Two Truths reveals,
  Tall Tales scores. Sketch Telephone has its own.
- Checked: browser run (Fill in the Funny final result held, phone Next advanced it), all tests.

## 2026-11-30 · Final rounds count double in more games
- Pin Drop (last place), Hue Knew? (last color) and Caption This (last picture) pay double; games export `FINAL = 2`.
  The TV's corner ribbon says "FINAL · DOUBLE" and phones toast "Final round! ×2 points". Crowd Says already doubled
  its last round; Million Ladder already builds to the top rung; Spin & Solve, Trivia and Tall Tales have their own.
- Checked: all tests. Not seen in a browser run to the last round.

## 2026-11-30 · House Divided: Read a friend
- After voting yes/no, each voter guesses how one other voter voted (rotates each question; needs 3+ voters).
  +200 for a right read. TV result shows "✓ Tom read Ava" chips; phones say who fooled you. REV bumped.
- Not added to Room Meter (its answers are meant to stay anonymous; a right read would give a friend's answer away),
  Crowd Says (team faceoff) or Two Truths (already guessing a person). Would You Rather / Hot Take have it.
- Checked: unit run (reads wait for both taps, all right reads paid), all tests.

## 2026-11-30 · Clue games: type your guess, call it (js/games/watch.js)
- Don't Say It, Salad Bowl, Picture Charades: guessers can type on their phones as well as shout; a typed guess that
  matches the card (a typo allowed from 5 letters, two from 9, "the" ignored) counts as got by itself, credited to
  the typist. Remote players can play. The TV and clue-giver's phone show the last few typed guesses.
- Don't Say It, Salad Bowl: while a team gets ready, the other team calls Over/Under on how many they'll get (line =
  their average so far, ½ past it, at least 1½). Majority of the calling team right → +1 for their team; a split
  team makes no call. Shown on the turn-end screen. Yes, No, Maybe left as is (everyone already asks questions).
- Checked: new test/watch.test.js, bowl invariant adjusted for call points, browser run on Salad Bowl (call buttons,
  typed guess on phone and TV ticker), all tests. Not on a real TV/phone.

## 2026-11-30 · Typing polish and no repeats in every game
- "Did you mean…?" spelling check (tap to use, or keep yours) now also in Caption This, Sketch Telephone (titles and
  guesses), House Divided and Doodle fakes. Not in Mad-Libs style word blanks (silly words are the point) or
  multi-line forms (Two Truths, Who Said It).
- Fill in the Funny and Caption This: SHOUTED answers are lowered and the first letter capitalized so nobody's
  answer stands out (`tidyCase` in js/tidy.js).
- No repeats across reloads now covers every game: the TV keeps `used`, `seen`, `seenIdx` lists (merged) and a game's
  remaining `deck`/`kdeck`/`decks` (brought back only on a fresh load), not just keys named usedX. That adds Show of
  Hands, Room Meter, Deep Cut, Bracket, Faker, Rebus, Caption, Hue Knew?, Gold, Fib, Dash, Survive and the card-deck
  games (House Divided, Charades, Dares, Estimate).
- Checked: all tests. Not checked on a phone.

## 2026-11-30 · Host line audit across games
- "Time's up" now skips screens that only show something even though their names don't say so, checked game by game
  (`QUIET_PHASES` in js/tv.js: auction sold/inspect, bingo calling, blackjack dealer, cases, freeze dance, potato, spin
  spinning, Noise Complaint playback, werewolf/midnight narration, crowd's buzzer rounds, and others).
- "Still waiting on a few of you" nudges only while people are answering: not during an acting or clue-giving turn,
  and not on those show-only screens.
- Checked: all tests. By ear on the TV: not checked.

## 2026-11-30 · Best of tonight
- Games keep their best moment (`s.top`): Tall Tales' most-hearted lie, Fill in the Funny's most-voted answer,
  Caption This's favorite caption, Sketch Telephone's most-loved line or drawing. When a game ends it joins tonight's
  tally (last 8); the end screen shows the latest two under the podium, and the phones' "Save tonight's results"
  picture gets a BEST OF TONIGHT section (two moments). Only moments by players in the room.
- Checked: browser run of Fill in the Funny (moment on the end screen), all tests. The keepsake picture not opened.

## 2026-11-30 · Party extras: celebrations and comeback (Tom: "Do all of these")
Our own look, sounds and names throughout; borrowed only the feel of platform/party-game celebrations.
- Coins: points burst out of the player's character and fly into their score, a rising coin ding each (js/fx.js).
- Your phone celebrates: the round's top scorer gets a full-screen "YOU!" burst with a buzz.
- Streaks: scoring three updates running sets you 🔥 on fire (flag on the TV, flame on your chip, toast on your phone)
  until you miss one. Visual only; no extra points.
- Victory pose: the winner picks Dance / Flex / Mic drop / Spin / Slow clap / Bow on their phone; the podium and end
  screen play it; it's remembered for later wins.
- Photo finish: top two within 5% → slow zoom, grey "📸 Photo finish!", second drumroll, then the reveal.
- Bonus awards count: each end-of-game award is +1 tonight point (can flip the night's lead), shown on the stamp.
- Comeback box: when a final round starts, the player alone in last (not a bot) picks 1 of 3 boxes on their phone:
  10/20/30% of the leader's score. Once a game; games with a `scores` object; not team or secret games.
- Draw your own character: lobby "✏️ Draw my own" → finger drawing becomes the face everywhere; remembered on rejoin.
  The path only goes in lobby/intro views (it's ~1–3 KB).
- Hype meter: phone reactions during a game fill a meter on the right; full → confetti, cheer, a host line.
- Prize capsules: tickets per game (1 play, +1 podium, +2 win); 3 tickets = a capsule with a random prize hat worn
  from then on. Opened from the end screen or the launcher. Capsule wording, not a slot machine (store ratings).
- Trophy shelf (launcher button): kept on the TV across nights: most wins, champions by night, best moments. Real
  players only; not in demo.
- Checked: browser runs (drawn face on launcher, coins flying, comeback box on phone and TV flag, end screen, prize
  capsule, trophy shelf, hype meter filling), all tests. Not seen: victory pose on a real win, photo finish, YOU! burst.

## 2026-11-30 · Twist of the night; slower drawing replays
- One twist per night (TV's date), random: ⚡ Speed round (input clocks ×0.7), 🎈 Giant heads, 🎩 Hat night (everyone
  gets a prize hat), 🎊 Confetti cannon (every scoring update), 🎈 Helium host (host clips 1.22× faster/higher). A
  launcher chip shows it (tap to roll another); announced when the first game starts; Settings → Twist of the night
  to turn off. Off in ?local unless &twist=1, and in the demo. Stored as host.twist (host.night is the ready-made nights).
- Sketch Telephone / Doodle replays now redraw line by line at the drawer's pace (~7 s), not all within 4 s; the
  reveal waits at least 7.5 s on a drawing.
- Checked: browser run (chip, reroll, announcement, giant heads in a game), all tests.

## 2026-11-30 · Holiday season (1 Dec – 2 Jan)
- js/season.js: `HOLIDAY` (forced with ?holiday=1/0). TV gets gentle snow. Winter sets mixed in a little per game:
  20 Fill in the Funny prompts (with bot answers), 5 Hot Takes, 5 Would You Rather, 5 Most Likely To, 8 Hot Potato
  categories. A couple per game come first in December. General winter/holiday, no single holiday's religious side.
- Checked: all tests (incl. bot answers for every prompt). Snow not seen on the TV.

## 2026-11-30 · Aimed reactions
- On a waiting phone, under the reaction buttons: "Aim at: Everyone / Ava / Ben…". An aimed reaction flies on the TV
  from the sender's character to the target's (with "Tom → Ava") and the target's character reacts. Not seen in a
  browser yet; all tests pass.

## 2026-11-30 · Rivalries and badges
- The trophy log now keeps each game's finishing order (real players). Rivalries: pairs with 3+ games together and
  who finished higher; the best one in the room is announced when a game starts ("⚔️ Rematch! Liam leads Tom 3–1"),
  once a night per pair. Trophy shelf lists the top rivalries.
- Badges from the log: First win, 5 wins, Hat trick (3 wins in a night), 10 games, 50 games, Regular (3 nights),
  All-rounder (won 3 different games), Crowd favorite (a best moment), Good sport (last 3 times). New badges are
  announced on the TV after a game and toasted on that player's phone; listed on the trophy shelf.
- Checked: shelf with a seeded log (rivalries, badges), all tests. The live announcements not seen.

## 2026-11-30 · More celebrations than confetti (Tom: fireworks, disco ball…)
- js/fx.js: fireworks (rockets, bursts, a boom each), disco ball (drops, spins, colored light spots, a synth disco
  groove), balloons, streamers, spotlight. Our own drawing and synth sounds.
- Where: the podium winner gets fireworks + a spotlight after the confetti; a full hype meter drops the disco ball; a
  prize capsule releases balloons; in-game big moments that used confetti now rotate confetti / streamers / balloons
  (game over keeps confetti so it doesn't stack with the podium's fireworks).
- Checked: each effect in a browser over the launcher; all tests. Not seen over a real ceremony.

## 2026-11-30 · Kid mode per player
- Lobby phone: "🧒 Kid mode" toggle. A kid's points count half again as much (shell adds +50% of each gain, rounded
  to 10s, in games that keep a per-player `scores` object; not team games), and no minus points in Trivia Board.
  Games get `opts.kids` (pids) at setup for anything game-specific later.
- Checked: browser (toggle sets the player, game runs, no errors), all tests. The bonus amount itself not confirmed
  on screen.

## 2026-11-30 · Tonight's recap reel
- js/clip.js `nightScene`: a ~18–30 s vertical reel: title (date, games played), a card per game with its winner (last
  6), the night's best moments (last 2), then the champion with confetti and the standings. Sounds: whoosh, stamps,
  drumroll, fanfare, cheer.
- TV: "🎬 Recap" card on the end screen once 2+ games are done (plays full height, any button closes).
- Phones: "🎬 Save tonight's recap video" in the lobby once 2+ games are done; recorded on the phone (same recorder
  as the moment clips; phones that can't record are told to use the picture).
- Checked: the reel's frames rendered in a browser; all tests. The phone recording not tried on a real phone.

## 2026-11-30 · Tonight's board
- From the second game of the night, after the podium closes: a winding board path (15 spaces, growing in 5s past the
  leader); each player's character hops from last game's night points to now, a pop per hop; reaching the 🏁 sets
  off fireworks. 9 s or any button. Night points as before (3/2/1 + bonus awards).
- Checked: browser run of two games (board appears, tokens move), all tests.

## 2026-11-30 · Everyone vs. the TV (co-op)
- Launcher switch "🤝 Everyone vs. the TV". In games with per-player scores (not team, secret or Imposter): a bar at
  the top shows the team total against the TV's target (10% above this TV's average total for this game and table
  size, last 8 plays kept in `pg-coop`); the first time, the room sets the record. At the end: "You beat the TV!"
  (fireworks, +2 night points and 2 tickets each) or "The TV wins this time"; no podium; comeback box off.
- Checked: browser run of Show of Hands in co-op (bar, end screen with the total), all tests.

## 2026-12-01 · Leave from any phone screen; helium host dropped; giant heads not cut off
- Phones: a small ⋯ button (top left) on every game and intro screen opens "🚪 Leave this party" (tap twice). Leaving
  forgets the room code (also strips ?code= from the address) and shows the join form empty, so you can join another
  TV. The lobby keeps its own Leave button. Checked in a browser mid-game.
- Twist of the night: "Helium host" removed (Tom: the voice was "really weird"). A TV that rolled it re-rolls.
- Giant heads twist: avatars on the score chips were clipped at the top (Tom's photo); the chip's inner wrapper now
  lets them overflow. Checked in a browser.

## 2026-12-01 · Spin & Solve: money flies from the tile to the player
- As each matching tile lights up, coins fly from that tile down to the character of every player who called the
  letter (with gain), a coin ding each and a bump on their chip (`data-coin` on tiles, handled in js/tv.js; fx.js
  `coinsFrom`). Spin skips the shell's generic coin burst (`OWN_COINS`).
- Checked: browser run of a reveal (coins seen flying from tiles to chips), all tests.

## 2026-12-01 · Hot Potato rebuilt: the Alphabet Ladder, late-night game show look (Tom's picks)
- Rules: 4 rounds (3 short), one broad category each ("Food & drink", "Movies & TV shows"…; 3 winter ones in
  December). The bomb goes round in order; the holder types something starting with the next letter (A, B, C…), no
  repeats, then passes it. Fuse 16 s at A, −0.45 s per letter, never under 6 s, +3 s on Q X Z J K V Y U. Miss the
  fuse: out of the round, and the next player takes the SAME letter. Last one standing +500; every answer scores
  100 + 20 × letter index. Points (not burns) decide the winner, so podium / tonight / co-op / kid mode work.
- Look: dark stage with a warm spotlight (no cartoon art), a drawn bomb whose fuse burns down with a spark, a big
  letter, a ticking clock that turns red and shakes the bomb under 4 s, the A–Z ladder (hard letters in red), the
  turn order with outs struck through, a BOOM with a flash and shake. Tense music bed and ticks while the bomb is
  held (`tense`), noir theme, synth boom. Not secret any more (the clock shows).
- Phone: big letter, text box, "Pass it on ▶"; checks the first letter and repeats before sending.
- Bots answer `<letter>x` and miss more often further down and on hard letters (one roll per turn).
- Still kiddie: the game's box cover (cartoon potato). Needs a new painting for the box.
- Checked: new test/potato.test.js (ladder rules, same letter after a boom, last one standing, fuse), 300 bot games,
  browser run (TV ready/live/boom, phone reject message). New host lines to be recorded.

## 2026-12-01 · Bigger moments in Crowd Says and Spin & Solve (Tom)
- Crowd Says: each guess (both face-off answers at once) hangs in a big card for 1.6 s, then the board answers: the
  slot flips in and the card turns green, or a giant red ✕ (one per strike so far, up to 3) slams down with the
  buzzer and "Strike n!". Sounds wait for the moment (`delay` on cueEvent). Redraws during the wait keep the slot
  hidden until its moment.
- Spin & Solve: the reveal goes call by call (`callPlan`): "Ava calls N" in a big card, then that letter's tiles light
  one by one with the coins, or the card shakes red with "✕ No N" and a buzzer; then the next call (players who
  called the same letter share a card). Solve attempts get a card too. Reveal time grows to fit. The list below
  stays as the summary. Generic `data-sfx`/`data-sfxat` sounds on TV screens (js/tv.js).
- Checked: browser runs of both (cards, flips, red X, tile timing), all tests.

## 2026-12-01 · Hot Potato: steady clock, answers in big letters (Tom's video)
- The clock flickered between "7" and "0:07": the shell rewrites every `.clock` each second while the game updated
  its own. The game's clock is now `.pclock` (only the game writes it); a hidden `.clock` stays so the shell still
  ticks and runs the bar.
- Answers: the latest one in big letters under the ladder with who said it, the ones before it as large chips.
- Checked: browser run (clock steady, big answer), all tests.

## 2026-12-01 · Signature themes for six flagship games (Tom: go with the recommendation)
- audio/THEMES.json: Spin & Solve, Crowd Says, Trivia Board, Hot Potato, Tall Tales, Fill in the Funny each get one
  original composition in four fixed parts (intro 6 s, calm 56 s, build 6 s, intense 28 s), 2 takes each, made with
  the ElevenLabs music composition plan (`node tools/eleven.mjs themes`, workflow job `themes`). Negative styles keep
  out vocals and any imitation of TV show themes.
- js/sfx.js `startTheme`: Web Audio with exact loop points; the calm part loops while people think, and near the end of
  a timer (or a `tense` moment) it crossfades into the intense part of the same tune. Ducks under the host like the
  other music. Games without a theme keep the family beds.
- Licensing (Tom is on the ElevenLabs Creator plan): Creator allows commercial use except "Studio Games"; a game
  that has earned under $500k since release (and a developer under $1M last year) counts as an Indie Game, which the
  exclusion doesn't name. If Couch Commotion ever passes that, ElevenLabs gives 60 days to move to a plan that allows
  Studio Games (only Enterprise Music does). Not legal advice; an attorney should confirm.

## 2026-12-01 · Characters with depth (Tom chose "make the current characters feel 3D")
- TV: every character ([data-who]) sways in 3D (turning about ±14°, a small bob, out of step with each other) on a soft
  shadow that breathes with it; `twirl(name)` spins one all the way round with the back half darkened. Twirls: the
  round's top scorer, a player going on fire, the podium winner (three times), and a random character every ~7 s
  (half the time). Transform-only animations; off with reduced motion. Phones unchanged.
- Checked: browser (sway frames, a twirl mid-turn), all tests. Not seen on the onn TV box (watch for stutter).

## 2026-12-01 · Game themes recorded (10 of 12)
- First themes run failed: music_v2_5 wants `composition_plan.chunks` (text, duration_ms, positive_styles,
  negative_styles, context_adherence), not the music_v1 sections. `tools/eleven.mjs themes` now sends chunks
  (sections kept for `ELEVEN_MUSIC_MODEL=music_v1`).
- Recorded two takes each for Spin & Solve, Crowd Says, Trivia, Hot Potato and Bluff (96 s each; every part has
  sound). The account then hit 0 credits, so Funny has no theme yet and keeps its old bed music. When credits renew:
  `job=themes` (it only makes what is missing).
- Checked: a Spin & Solve game in the browser fetches and plays a theme take; levels per part. Not heard by anyone
  yet: Tom should judge the takes and whether calm and intense sound different enough.

## 2026-12-01 · Hot Potato answers, score-chip characters
- Tom: "still not seeing what words people are guessing". Test and demo players only sent "A…", so a game with them
  showed no words. They now give real answers per category (`js/games/potato-bots.js`, 23 categories; a letter with
  nothing listed is a miss) and answer a little sooner. Real players' typed answers already showed big; a TV still
  running the pre-8:06 copy would not have the new layout.
- Tom: "avatars are being clipped by the box". The score chip's name box cut off anything past its edge (for long
  names), which now includes the character popping and turning. Only the name is cut short now (`.sname`).
- Checked: browser (words big on the TV, a character popping past its chip), a clip check over the lobby and six
  games, all tests. Not seen on the real TV.

## 2026-12-01 · Score row in front (Tom's photo, Hot Potato)
- The score row sat under the game panel, so the +100 badge was dimmed and cut by the panel's edge, and a scoring
  character (scaled 2×) covered both the badge and its name. Now the row is above the panel, the badge sits at the
  chip's top-right corner in front of the character, and a scoring character grows 1.35× up out of its chip.
- Checked: browser at 1920×1080 during a Hot Potato pass, all tests. Not seen on the real TV.

## 2026-12-01 · Answers one at a time, coins from the source, scores that count up (portfolio, Tom: "Do 1-6 across the full portfolio")
- Shared kit `js/callouts.js` + `runCallouts` in tv.js: a game exports `callouts(v)` for its reveal; the TV shows each
  player's answer in a big card, then the verdict (hit dings, miss shakes red with the buzzer), and points fly from
  the card into that player's chip, which counts up as they land. The game's clock, any held "settle" moment, reveal
  beats and the self-advance all wait for the cards; the game's own result is blurred underneath while they play.
- Added to Million Ladder, Estimate & Bet, Room Meter, Mind Meld, Who Said That?, Top Spot, Line Up, Last One
  Standing, Inner Clock, Fact or Fib, One Word, Gold Rush (Crowd Says and Spin & Solve already had their own).
  Not added where the reveal already goes one player at a time: Deep Cut, Hue Knew?, Pin Drop, Trivia's final.
- Crowd Says: coins fly from the slot that flips to whoever guessed it.
- Every game: a chip's new score counts up after the coins arrive instead of jumping (skipped where the cards
  already counted it).
- Checked: browser screenshots of the cards in all 12 games, chips counting (Spin & Solve), all tests. Not on the
  real TV.
- Hot Potato box: new picture in the late-night look (`tools/potato-art.html` → art/potato-art.jpg: dark stage,
  spotlight, the game's own bomb with a lit fuse), brown spine and top instead of bright blue. Other boxes that may
  read young (painted, so not redrawn in code): Blackjack, Picture Charades, Color Hunt, Imposter, Don't Say It,
  Caption This, Liar's Deck, Hue Knew?, Last One Standing.
- Themes written for 14 more games (Sketch Telephone, Act Natural, Fact or Fib, Salad Bowl, Doodle Bluff, Picture
  Charades, Color Clash, Hue Knew?, Who Said That?, Bracket Battle, Brain Teasers, Pin Drop, GOAT Toss, Show of
  Hands) in audio/THEMES.json; recorded when ElevenLabs credits renew (job `themes`, about 1,300 credits a take,
  2 takes each ≈ 37k). Until then those games keep their current music.

## 2026-12-01 · Grown-up boxes (Tom: "do the remaining ones you listed there in grown up looks")
- Nine boxes redrawn in the Hot Potato late-night style (`tools/boxart.html` + `tools/boxart.mjs` → art/<id>-box.jpg,
  dark spines): Blackjack (cards and chips on green felt light), Picture Charades (clapperboard), Color Hunt
  (magnifier over swatches), Imposter (a row of figures, one glowing red), Don't Say It (bleeped speech bubble),
  Caption This (three instant photos), Liar's Deck (two face-down cards and an ace), Hue Knew? (paint-chip fan), Last
  One Standing (one red heart between two dark ones). The old paintings stay as files (charades-art and shade-art
  are still those games' backgrounds).
- Checked: every box image looked at. Not seen on the TV.

## 2026-12-01 · A to Boom (was Hot Potato), letters called, points burn down; Crowd Says card fades first
- Tom chose the new name **A to Boom** (game id stays `potato`): game name, box ("A TO / BOOM!", "Climb the alphabet.
  Don't hold it at boom."), pricing page, store notes. The Play listing text still says Hot Potato until the next
  listing update. Attorney check of the name still to come, like the others.
- The host calls each letter ("Letter C.", and "Still on F." after a boom): 52 clips via the game's EXTRA_LINES, which
  the narration list now always includes.
- Points burn down with the fuse (Tom: "less points as time runs out… show points counting down"): an answer is worth
  its letter's full points at the start of the turn, down to 40% at the last moment; the TV's "+N" and the holder's
  phone count down live. How-to text updated.
- Crowd Says: on a right guess the guess card fades away before the slot turns over (Tom: it sometimes sat over the
  answer); misses keep the card and the big red X.
- GOAT Toss theme: the first wording was refused by ElevenLabs; reworded.
- Checked: browser (Crowd Says card then a clear board), all tests. Letter clips and the new themes not heard.

## 2026-12-01 · Shake It: four new events (Tom chose all four)
- **Waiter**: phone flat on your palm is a tray of drinks; every 4 s the host gives an order (arm's length, one leg,
  switch hands, turn around, crouch, eyes closed). Tipping past 35° from flat (from gravity, so any phone) for a
  quarter second drops the tray. Still holding beats dropped (least wobble first), droppers by how long they lasted.
- **Simon Says**: 7 calls, 3.2 s each, spoken and on the TV and phones; poses from the phone's tilt (face up, face
  down, stand it up, tip left, tip right); first right 5 points, then 4, 3…; about a third are traps (−3).
  Phones without a tilt sensor get pose buttons.
- **Exactly…**: shake exactly 7/10/12/13/15 times with no counter; closest wins. No sensor: tap with no counter.
- **Tilt Maze**: the same maze for everyone (from a seed) on each phone; tilt to roll the ball to the exit; the TV
  races everyone's progress. No tilt sensor: drag the ball.
- A game is now Shake Race plus a shuffled mix (Statue or Waiter, Quick Draw, Simon Says, Exactly…, Tilt Maze); short
  games take two of them. iPhones are asked for motion and orientation in the same tap.
- Fixed: the results list restarted its slide-in on every clock redraw, so only one row showed for a while.
- Host lines for the new events recorded with the rest (job voice).
- Checked: rules tests for each event, a 4-bot game through all six events (TV screenshots), phone views in a
  browser with pretend tilt (maze ball rolls and reports progress). Not tried on a real phone: the tilt directions,
  the 35° tray limit and the shake counting need a real hand.

## 2026-12-01 · Launcher rows; A to Boom phone no longer blinks
- Launcher (Tom): the "Good first games" row is gone; Ready-made nights moved below the packs and Classics; each
  night's card now shows its games' boxes fanned out with "4 games", instead of an emoji.
- A to Boom (Tom: "my phone screen is blinking"): the holder's view carried the time left, which changed on every
  send, so the phone redrew (and the answer box flickered) all turn. The view is steady for the turn now; the
  countdown runs on the phone from when it saw the turn. REV bumped.
- Checked: launcher screenshot, tests. Phone fix not seen on a real phone.

## 2026-12-01 · Tom's 11:25–11:31 notes
- Shake It · Waiter: the host and screens now say "Everybody stand up!" first (11 s to get ready; line recorded).
- Shake It · Tilt Maze: four maze kinds picked at random (zigzag gaps, a snake, a field of pegs, rooms with two doors
  and pockets).
- Shake It · Simon Says: the phone buzzes and says "Simon didn't say! −3" when you fall for a trap.
- Shake It · counts and wobble (Tom wasn't sure they were right): Shake Race now counts real shakes (a jolt, then a
  calm moment, max 12 a second; taps where there's no sensor), so "23 shakes" means 23. Statue now measures how much
  the phone turns, from the gyroscope, which feels a hand tremor far better than movement did; wobble shows as a whole
  number. Waiter keeps movement (its orders make you turn around).
- Trivia Board: a number answer opens the phone's number pad (19 of 196 clues, and finals with number answers).
- Lobby ring (Tom's photo, giant-heads night): seats now sit in two arcs, left and right, clear of the game's name and
  "Everybody's in!"; the ring no longer cuts off the button; giant heads stay modest in the lobby.
- REV bumped for Shake It and Trivia. Checked: rules tests, the four mazes drawn, lobby screenshots at 1280 and 1600
  wide. Not on real phones: shake counting, gyroscope wobble, the buzz, the number pad.
- Launcher (Tom's photo, 11:38): on the TV app's small layout the hero's buttons were forced onto one line, so with
  the twist chip and Awards they piled on top of each other and pushed the page sideways. They wrap onto a second
  line now, with shorter labels (Vs. the TV, Trophies, Surprise), and the page can't scroll sideways. The "Tonight"
  ticker at the top stops before the room pill. Checked at 960×540 with seven buttons.
- On fire (Tom: the "on fire" banner showed but not on his character): the flame mark was set before the characters
  were put on the score chips, so every redraw dropped it. It's set after now (and right when the banner shows).
  Not seen on the TV.
- **Fix, end of every game** (Tom's photo, Brain Teasers ended on a bare "wins!" box): removing the "Good first
  games" row this morning broke the next-game suggestions (they fell back on that row), so the end screen never
  appeared. The suggestions now draw from all the launcher's rows. Checked: Brain Teasers to its end screen in the
  browser.
- Spin & Solve final round (Tom: "should have to wager for final round before the clue is given"): new first step
  `finalBet`. Everyone bets with the board dark and no category; then the puzzle appears with six given letters and
  everyone picks letters. A bet left in the box counts when the clock runs out. Two new host lines. REV bumped.

## 2026-12-01 · Pin Drop phone map (Tom chose ideas 1–4)
- Smoother: the map is built once per place; taps, drags and pinches only move the view, the pin and the labels.
  The zoom buttons, double-tap and shortcuts glide (240 ms).
- Detail as you zoom: country names, then states and provinces (US, Canada, Australia, Brazil, India, China), most
  important first and never overlapping (`js/games/maplabels.js`, made by `tools/maplabels.mjs` from Natural Earth).
  No city names (they'd give answers away), and any name inside the question is left off.
- Close-up: hold a finger on the map for a quarter second and a magnifier bubble shows the spot four times closer;
  slide to fine-tune the pin, let go to drop it. A quick tap still drops the pin.
- Shortcuts: double-tap zooms in there; continent chips (N. America, S. America, Europe, Africa, Asia, Oceania, World;
  "Whole map" on the US and Europe maps); a small buzz when the pin drops. REV added.
- Checked: phone view in a browser (labels at world, Europe and US zoom; chips; double-tap; hold-and-drag close-up;
  lock sends the pin), tests. Not on a real phone: pinch feel and the buzz.
- On fire (Tom: "isn't really working right" in Pin Drop): in games where everyone scores every round, everyone
  caught fire after three rounds. Now, when all players scored, a streak needs a top-half round; and only one player
  is announced at a time (the best that round).
- Pin Drop phone (Tom had to scroll to lock in): one short question line, the hint inside the map (gone after the
  first pin), the map sized to the space left, and "Lock it in" floating on the map. Checked at 390×700 and 375×620:
  no scrolling.
- End screen (Tom's photo: "really small standings and podium"): with six cards in one row the whole screen shrank to
  fit the width. The cards now wrap (two per row with four, three per row with five or six), and the screen may grow up
  to 1.3× to fill a big TV. "1 pt" not "1 pts". Checked at 960×540.
- Pin Drop phone (Tom: the first pinch often took a few tries): every update from the TV during a turn (other
  players pinning) rebuilt the map and dropped the gesture in progress. The map now stays put unless the place or a
  twist on that phone changes (checked: 10 updates in 3 s, built once). REV bumped.

## 2026-12-01 · Quality sweep, part 1 (Tom: "Do all eight")
- New check `test/steady.test.js`: every game played by bots with one idle person; a phone view that keeps changing
  with time alone fails (that's what made A to Boom blink). Found one more: a frozen player's view (twists) carried a
  ticking time-left, so a frozen phone redrew every send in every game with twists. It's steady now.
- Pin Drop: the phone shell rebuilds a game's screen on any view change (standings, others pinning), so the earlier
  "keep the map" fix didn't reach real phones. Pin Drop now uses `patchPhone` to keep the map while you place.
- Phone shell: one-line "Your move" / "Watch the TV" bar, and none while "Listen to the host" shows (two stacked bars
  pushed buttons a screen down); the game's name moves aside for the ⋯ menu; room at the bottom for the floating
  buttons. Points lost now show "−N" and buzz twice; points won keep their happy buzz.
- Number pad: Crowd Says guesses and lobby survey answers that ask "How many / how much / how old / how long / what
  year". (Trivia done earlier; bets and Estimate already used it.)
- Bets before reveals: checked every game with bets or wagers; only Spin & Solve's final was wrong (fixed earlier).
- Test players: Word Turf clues were "Beep/Zap"; Two Truths facts were robot jokes. Both read like people now.
- `tools/sweep.mjs`: plays every game at the TV app's size with a small phone (which plays along with ?autoplay) and
  reports text off screen / cut short / overlapping, phone screens that scroll, phones redrawn over and over, and
  whether the end screen appears.

## 2026-12-01 · Quality sweep, part 2: what the full run found
- Ran `tools/sweep.mjs` over all 65 games (TV app size 960×540, phone 375×667, the phone playing along). No script
  errors in any game; no phone redrawn over and over; every game that finished showed its end screen (team and
  secret-role games end on their own result screen with the next-game cards, as designed).
- Fixed from it:
  - Twist row on phones: spent twists drop out, the row is slimmer, the "Optional: one twist a round" note shows on
    the first round only (it took a third of the screen in every game with twists).
  - Pin Drop: the map takes exactly the room left above the floating buttons, so Lock it in is always on screen.
  - Score chips: a game's small note under a name (Going Once's "nothing yet") stays on its own line instead of
    being squeezed into the name and cut short.
  - Million Ladder: names hide when three or more share a rung (they overlapped).
  - Picture Charades: long answers wrap instead of "Watering …".
- Flagged but fine on inspection: playing-card corners and inline story words "overlapping" (by design), a podium
  mid-animation, callout cards over the blurred result.
- Still scrolls a little on a small phone (content runs under the floating buttons until you scroll): long idle
  screens with cheers, Word Turf's captain screen, Going Once's "I'm out". Left as is.

## 2026-12-01 · 🚩 Flag this (Tom: "Flag this button would be great - can I caption it")
- Phones show a small 🚩 button (bottom middle) when the TV has the new Settings switch "🚩 Flag button on phones" on,
  is linked to an admin account, or has ?flag. Tap it: pick quick tags (Bug, Confusing, Too slow, Too fast, Not fun,
  Looks off, Love this), type or dictate a note, Send. The TV adds the game and exact step (phase, round, question)
  and saves it as a player report (admin page, `kind='report'`, page 'flag …'), plus the last 40 on the TV itself
  (`pg-flags`). No names are sent.
- Checked: browser, phone flag saved on the TV with game and step. Not on Tom's TV.
- Follow-up (Tom: "that's where you would capture it"): on a TV linked to an admin account, each flag also takes a
  picture of the TV (drawn from the page at half size with `js/vendor/html2canvas-pro.min.js`, MIT, loaded on the
  first flag; animations shown settled) and sends it to a new function `party-testflags`, which accepts only screens
  linked to an admin and keeps the last 300 in `party.tester_flags` (`supabase/tester_flags.sql`). Admin page: new
  "Tester flags" list; open a row to see its picture. Pictures can show player names, so only admin-linked TVs send
  them and only admins can read them. Checked locally: picture matches the TV (Crowd face-off), ~0.8 s to draw here;
  slower on a TV box. Table and function not created yet: waiting for Tom's okay.

## 2026-12-01 · Speed, fonts and captions (Tom: "really good optimization things that we should do"; "probably captions")
- Load-ahead: once a game is chosen and the room is gathering (or the next game of a night is queued), the TV fetches
  its picture, sting and thinking music, chooses its theme take and downloads and unpacks it, and fetches any big file
  of its own (Pin Drop's map, Word Grid's word list: new `warm` export). Checked: Pin Drop's theme and map now load in
  the lobby, not at the start. Phones already fetched the chosen game's code in the lobby.
- Fonts now come from our own site (`css/fonts.css`, `art/fonts/`, from @fontsource, OFL; text fonts Latin only) instead
  of Google; kept on the device by sw.js like art. Checked on screen: same look, emoji fine.
- Captions: the host's words at the top of the TV, a sentence at a time, matching the clip being played (Settings →
  Captions, on by default). With the narrator off, lines still show as captions. TV only. Checked in Crowd Says,
  Fact or Fib and Pin Drop. Not checked: every game's top edge.
- Not done: phones in the iPhone app (Expo WebView) can't use the service worker without app-bound domains, so they
  rely on the browser cache; changing that needs an app update. Not timed on a cheap TV stick.
- Flag pictures: table and `party-testflags` not created; the database change was refused by this session's safety
  check, so it needs Tom to approve in the typed chat (or run `supabase/tester_flags.sql` and deploy the function).
- Ideas for later (Tom, voice, not prioritized): Spanish pack of 6–10 games that translate well, after launch;
  "Know your people" games from the lobby survey; guest-of-honor/birthday night; selfie avatars with a cartoon filter
  (photo kept on the TV that night only, never stored; attorney to check wording for kids); host-typed inside-joke
  prompts; a year-in-review slideshow; "Give a game night" gift page and a New Year's Eve lineup page.
- "On your TV" page (site/tv-setup.html) now covers Apple TV (AirPlay from iPhone/iPad/Mac), Roku (AirPlay or
  mirroring, Windows + K), Android phones (Cast / Screen Cast / Smart View), Chromecast/Google TV from Chrome, the TV's
  own browser, laptop and HDMI, plus a note that the mirroring device becomes the screen. The phone start screen links
  to it (not inside the store apps, since the site links to pricing).
- Selfie characters (Tom: "use their own picture as their avatar… add the cartoon thing as an option"): lobby button
  "📸 Use my photo" opens the camera (or photo library), drag and pinch/slide to fit the circle, optional 🎨 Cartoon
  (flatter colors with dark outlines, drawn on the phone), sends a 128 px JPEG (~6–10 KB) once. The TV keeps it in
  memory only (`photos`, not in the saved room), shows it wherever characters appear, never sends it to other phones;
  after a TV reload the player gets an animal back. Settings → "Selfie characters" (on by default) turns it off and
  clears them. Privacy page updated (attorney still to review, esp. children's photos). Checked: browser, photo and
  cartoon on the phone, picture on the TV lobby. Not on a real phone camera.
- Flag pictures live (Tom typed the okay, 16:05): `party.tester_flags` created, `party-testflags` v1 deployed (own auth,
  verify_jwt off). Smoke test from couchcommotion.com: an unknown screen gets 403 "Not a tester screen", a list without
  an admin sign-in gets 403. Three screens are linked to an admin account (the onn TV app, Chrome on a Mac, Chrome on
  Linux), so flags from those carry a picture. Not yet seen: a real flag with a picture from the onn.

## 2026-12-01 · Even sound levels (Tom: yes, resume)
- Measured every sound effect against the host voice (loudest 0.4 s, `tools/loudness.py`). Voice clips were already
  even (most within 3 dB, around -19). Sound effects spread about 25 dB: crowd groans, fanfares, stings and some
  character and Guess That Sound clips were up to 10 dB louder than the voice; stamps, lock-ins, ticks, thuds and
  several game sounds were 15–40 dB quieter.
- 183 files in `audio/sfx/` re-encoded with a gain (and a soft limiter where a boost would clip) toward a target per
  kind: cues -16, characters -15, stings -12, Guess That Sound -14, Noise Complaint -16. Sharp clicks (stamps, page
  turns) are raised only as far as their peaks allow. Themes, thinking music and loops untouched. Middle 80% of
  effects now within about 10 dB (was 25). Looping music volume 0.5 → 0.42 to sit just under the voice.
- Not heard by ear: Tom to say if anything now sounds too loud, too quiet or squashed (Guess That Sound and Noise
  Complaint especially, since the sounds are the question).

## 2026-12-01 evening · Tom's first 34 tester flags (5:05–6:29 pm, all with TV pictures)
Fixed:
- GOAT Toss: phones keep the points, the last toss and "bust" until the goats land on the TV (`s.pre`). The whoosh on
  release is gone (Tom disliked the roll sound); turn changes and Trivia's board no longer use the whoosh either.
- A to Boom: "❌ Doesn't fit" on the other phones for the latest word; if half the others call it, the word is struck
  on the TV and its points taken back (donut for "things with a motor"). Phone end screens are tighter (smaller place
  badge, the game's own "X wins" line hidden when the badge says it, tighter vote rows, one-row pose pick).
- Fill in the Funny (all games): at game over the game's own fanfare is skipped when the ceremony runs, and the
  ceremony stops the theme, the standings music and the intro bed first.
- Tall Tales: 42 more facts (124), facts don't come back until most are used; "boo-boo" no longer counts as rude
  ('boob' is now a whole-word match). Phones in the light looks (paper, sketch, comic, kids, teams) get a dark
  version of the pattern, so yellow and cream never sit on cream ("yellow in cream", "don't like the paper").
- End screen: "Best of tonight" cards side by side instead of a tall stack.
- Trivia: the flame shows on every game's score list (Trivia's wasn't found); the picker line varies and is skipped
  a third of the time.
- Noise Complaint: pick time 50→40 s and bots pick right away (Bot Ben held everyone up); 🔄 New sounds once a round;
  15 new gross/silly sounds listed in audio/SFX.md (recording job started).
- Emoji: our self-hosted emoji font is gone (it drew nothing on the onn TV: Noise Complaint icons, Rock Paper
  Scissors); the device's own emoji are used again.
- Hue Knew?: no "nobody was close / no points" lines when points are still paid; the phone shows the time left, turns
  red and buzzes in the last five seconds, and locks in a color you've started mixing just before time is up.
- Rock Paper Scissors: drawn rock, paper and scissors (TV and phones), and the winner acts it out (scissors snip the
  paper in two, rock drops on scissors, paper wraps rock).
- Team games (Agents, etc.): a team podium ceremony and a team podium on the end screen.
- The rules walkthrough waits for the narrator to finish each step (up to 8 s more).
- Straight Face (all games): clocks read m:ss from the first draw (it flipped between "28" and "0:28").
- Liar's Deck: tapping a card only lifts that card; the Play button says what it will do and stays at the bottom.
- Imposter: characters on the clue rows, a hooded imposter drawing on the rules screen and walkthrough, and a reveal
  card that flips from the imposter to who it was, stamped CAUGHT / ESCAPED / STOLE IT.
- Flags: the phone now sends a picture of its own screen too; the TV puts it beside the TV's picture. Pictures copy
  the page's styles in first (four of Tom's pictures came out unstyled).
Checked in the browser: GOAT hold logic, RPS fight, Imposter reveal, flag picture with phone. Not on Tom's TV.

## 2026-12-01 late · Tom's design picks
- Show of Hands, "about the room": every set of three now opens with a Face-off between two players in the room
  ("Who is more likely to…: Ava or Tom?"; everyone votes, even the two in it), then a Hot Take or Would You Rather,
  then Most Likely To. The reveal lines up each voter's character under the side they picked; Most Likely To shows
  voters' characters too. Everyone gets a turn in a Face-off. REV 2026-12-01-duel.
- Straight Face, all four: chips (back a call with 1–3: catch +300 each, wrong −100 each, the honest player +200
  each); special cards most rounds (Wild: your claim can't be wrong; Double; Peek: see one real number); a final-round
  Showdown where only the biggest claim can be called; poker face (+100 for claiming within 5 s unless caught).
  Tests cover each. REV 2026-12-01-chips.
- Tall Tales: the Final Tale is one pick at triple points (no more two picks).
- The night board ("board game map") after the podium is off.
Not checked on Tom's TV.

## 2026-12-01 night · Liar's Deck feels like a card game (Tom: "go with your rec", vs. Straight Face being similar)
- Kept both. Straight Face stays the fast everyone-at-once bluffing game; Liar's Deck leans into being a card game:
  the TV is a felt table with everyone seated round it (character, fanned hand, card count); played cards fly face
  down from the player to the pile with the claim in big letters; a bluff call flips the cards face up one by one,
  stamps LIAR! or TRUTH!, and the pile slides over to whoever takes it. Two jokers in the deck, wild (a joker is never
  a lie); they glow on the phone like real matches. Reveal 4.5 → 5.5 s; the title card no longer covers the reveal.
- Tests: card count 54, joker test. Checked in the browser (window and reveal). Not on Tom's TV.

## 2026-12-01 night · Carrying fixes across games (Tom: "do all")
- Time left on every answering phone, with auto send just before time runs out (earlier commit), and newer emoji swapped.
- Characters next to names in Agents, Werewolf and Faker's vote count; Faker and Missions end on the same flip card as
  Imposter (js/reveal.js).
- Bots no longer flip a coin before a move they must make (Auction, Bracket, Meter, Faker) — they were stalling rounds.
- Fill in the Funny: one "New prompt" swap per game, only before anyone has answered it.
- Go Fish, Hearts and Blackjack sit on the same felt table look; the player whose turn it is stays readable.
- Already there, not changed: Word Storm has a veto; Salad Bowl checks guesses. Caption This has no swap (pictures).
- Hot Potato: 16 more categories (39 in all) and a category doesn't come back until most have been played.
  Caption This already rotates through all 18 pictures before repeating.
Tests pass. Not checked on Tom's TV.

## 2026-12-02 morning · Tom's flags 35–47
- Smoother TV (flags 36, 41, 45: lag). On a computer slowed to TV speed, a GOAT Toss screen with 9 players went from
  about 11 to 31 frames a second: game panels no longer blur what's behind them (slightly more solid instead), the
  faint drifting shapes stay off during games (fireflies stay in night games), the December snow slides as one layer
  instead of repainting the screen, and with more than 10 characters on screen they stand still between twirls.
- Straight Face reveal one player at a time (flag 35): smallest claim first; the claim, then who called it (faces),
  then the real card turns over, then CAUGHT / GOT AWAY / HONEST and the points. 2.8 s each.
- Liar's Deck: "1 Ace" not "1 Ac" (also Fives, Threes) (flag 37); the host says "Honest all along!" instead of
  "Nope, that was the truth" right after "Is that the truth?" (flag 38); shorter games (flag 39): 7 cards each with
  the rest set aside unseen, and last call after 36 turns, fewest cards wins (the TV warns 6 turns out).
- End screen: long game names wrap inside the card ("Fill in the Funny" ran out of it) (flag 36).
- Pin Drop: place names on the phone map are off unless the player taps 🏷️ Names (remembered on that phone) (flag 40).
- Brain Teasers: solving in the first 7 seconds gets a tease ("Look at the overachiever!") (flag 43). Typing on any
  phone now survives a redraw of the same screen, e.g. when someone plays a twist (flag 44); sending clears it.
- GOAT Toss: the small butt-heads pictures now show the goats head to head (they were drawn tail to tail) (flag 46).
- A to Boom: phones show how many turns until the bomb reaches them, "You're next!" when it's one (flag 47). REV.
New host lines to record: overachiever teases, "Honest all along!", "Last call!", "Fewest cards wins."
Checked in the browser: Straight Face reveal, GOAT legend, frame rates. Not on Tom's TV. Not fixed: two of today's
phone pictures in flags came out unstyled (Liar's Deck, while picking cards); cause not found yet.

## 2026-12-02 · Remote: Up and Down move one game row at a time (Tom)
- On the launcher, Up from a few rows down sometimes jumped to the menu buttons at the top (the card right above could
  be scrolled sideways, so the remote judged the menu closer). Up and Down now go to the next game row in the list,
  to the card nearest the one you're on; the menu is reached from the top row. Checked with the arrow keys in the
  browser; not on Tom's remote.

## 2026-12-02 · Flags 48–50
- Straight Face reveal: the callers' characters fly up onto the card they called; tiles stay uncoloured until their
  verdict lands (the caught one had a red edge from the start).
- Six-seven: at most once a game, and only now and then (Straight Face's six-and-seven line, and the score landing
  on 67/670/6,700, which used to fire once per player).
- Liar's Deck still too long: 6 cards each, last call after 24 turns (was 36), 20 s to play (was 35), 6 s to call
  bluff (was 9). Tom's flag showed yesterday's first change had reached his TV.
Not checked on Tom's TV; the flying callers not seen (bots didn't call in the test run).

## 2026-12-02 · Smoothness pass (Tom: "prioritize a smooth and lag free experience")
- New frame-rate sweep `tools/perf.mjs`: every game's TV with 8 players on a computer slowed 6×, frames counted at
  two moments. Before → after: median 46.5 → 54.6 frames a second; screens under 40: 35 → 7; under 30: 15 → 2.
  (Software drawing exaggerates; numbers are for comparison, not the TV's real rate.)
- What cost the most, and what changed:
  - Snow over a game being played (a full-screen moving layer): snow now only on menus, lobby and between games.
  - Frosted-glass blur behind panels, and the faint drifting shapes under them: gone during games (morning fix).
  - Blur over the result while answer cards play (Fact or Fib, Who Said That?, Spin & Solve...): dimmed instead.
  - Spin & Solve wheel shadow was a filter over the whole wheel: now a soft disc under it.
  - Characters swaying: only the 4 biggest on screen sway; the score row holds still between twirls.
  - TV screens that rebuilt themselves every tick (GOAT Toss during the toss, Pull It Off's claim timers, my own
    Straight Face reveal from this morning): now steady; new test `test/tvsteady.test.js` keeps it that way.
- Smooth mode (`js/smooth.js`, Settings → Screen): Auto by default: the TV counts its own frames and, after two slow
  stretches (under 40 a second), drops decoration (all swaying, shapes, fireflies, snow, glows) and remembers it.
  Always / Off by hand. Not tested on a real slow TV.
- TV app (next build, not live): the web view no longer draws into an extra full-screen hardware layer.
Not checked on Tom's TV.

## 2026-12-02 midday · Flags 51–61
- GOAT Toss: numbers keep their width and the result line under each pen stays one line, so the screen doesn't shift
  a few pixels when text changes (51); banking sends coins from the pen down into that player's score (52).
- Straight Face: the player you call lights up on your phone at once with "✓ your call" (54).
- End screen with many players: tonight's standings in two columns so the screen doesn't shrink; it re-fits once the
  pictures load (55). Menu: tonight's bar no longer sits on top of the logo.
- A to Boom: phones explain "Doesn't fit" under the button, and the host's opening line mentions it (56, 58). Answers
  are not checked by the game; the room judges. New theme asked for (57): uptempo ticking-bomb instead of dark jazz.
- Hue Knew?: gentler scoring curve (a light blue against a dark blue was 0%), and the phone says what was off
  ("Yours was too light") (59).
- Noise Complaint: your own pair isn't on your phone when voting (60).
- Flags: a phone picture that comes out unstyled (nearly all background) is taken again once.
Not checked on Tom's TV. Noise Complaint "how to make it more fun" (61) and keeping players' answers: asked Tom.

## 2026-12-02 afternoon · Tom's picks: Noise Complaint "shorter and punchier", A to Boom word bank
- Noise Complaint: three prompts, then the Mash-up (three sounds, double points). Voting has two steps: 😂 the
  funniest, then 🍅 one tomato at the pair you liked least (−50 each). Your own pair is never on your phone.
  REV 2026-12-02-mash. Checked the scores screen in the browser; not on Tom's TV.
- A to Boom word bank (Tom chose "A to Boom words" over all answers or none): after each round the TV sends the words
  the room let stand (people only, not struck) to the new function `party-words`; table `party.word_seen` keeps the
  category, the word and a scrambled 16-character TV code (no names, no room). Words used on 2+ TVs come back as
  known; an answer the game has never seen gets "🤔 new one on us" on the TV and phones. Nothing is refused for being
  new. Marks start only once a category has 40 known words, so it learns over time. Off on test pages and localhost.
  Migration and function deployed 2 Dec with Tom's choice in chat. Privacy page updated (attorney still to review).
- New host line to record: the Mash-up announcement and the tomato vote lines.

## 2026-12-03 morning · Tom's flags 62–96 (35 flags)
- End screen "small again" (64, 75): the best-moment cards sit beside the podium and tonight's standings and the
  next-game cards are shorter, so it fills the TV instead of shrinking. Checked at TV-app size with 8 players.
- Blinking and redrawing (62, 74, 85, 96): when a screen is redrawn within the same step (a vote or guess came in),
  anything already showing skips straight to the end of its entrance, on the TV and phones; only new things animate.
  Line Up's answer cards before its own reveal are gone (its order already turns over one by one, then the scores).
- Announcer over himself (65): a clip that failed to play could move the narrator on twice; now once.
- "Thirty seconds" (79): only for clocks of a minute or more, once per clock.
- Phones: the time-left bar no longer covers text (83); a tapped choice lights up and the rest dim (84, Bracket);
  while the host is still talking the answer buttons are hidden, not greyed (91).
- Sketch Telephone: no hearts on the starting prompt (63); long words wrap in the cards.
- Salad Bowl: the guessed name shows big and drops into the bowl (70); names nobody got are turned over at the end
  (72); the name card and Got it button look different (69). Picture Charades: the guessed word shows big (76).
- Bracket Battle: entrants as big cards while predicting (87); voters' characters slam onto the answer they picked
  (86); bots draw from a bigger list of answers (88).
- Imposter: "Ready to vote" on phones; voting starts when everyone taps it (89, REV). The reveal plays full screen
  first, "Who was the imposter?", the card turns over, the stamp lands, then settles into place (90); same for Act
  Natural and Pull It Off (js/reveal.js).
- Last One Standing: speed bonus up to +50% for a quick right answer (92); KNOCKED OUT stamp and shake (93).
- Line Up: drag names to reorder on the phone (94).
- Act Natural: "same room only" in the how-to (66); with 4 or fewer players each faker gets one task (67).
- Color Clash: what just happened is a big banner by the pile, and "Play a Sun card or a 5" spells out the rule (80).
- Doodle Bluff / Tall Tales: the fooled sound no longer uses the slide-whistle sting (82).
Not done: Picture Charades' look (78, needs new art), typing vs saying it out loud (71, 77: asked Tom), Salad Bowl
boxes shifting (73) not reproduced. Not checked on Tom's TV.
- Tom's picks (3 Dec): Salad Bowl and Picture Charades are out loud only (phones no longer take typed guesses; the
  clue-giver taps who got it). Don't Say It still takes typed guesses. Picture Charades has the late-night stage look
  (dark stage, warm spotlight, gold) instead of the painted family room.

## 2026-12-03 · Today's principles carried to more games (Tom: "do 1-8")
1. Full-screen reveal (js/reveal.js revealStage / momentStage): Werewolf and Quick Night end ("Who were the wolves?"),
   Yes, No, Maybe's Mole, each case opened in Pick a Case's finale (a quicker version), Going Once's winner.
   Spin & Solve's final and Million Ladder already have their own one-at-a-time reveals; left as they are.
2. Voters' characters slam onto what they picked: Fill in the Funny, Caption This, Doodle Bluff, Tall Tales,
   Noise Complaint, House Divided (under YES / NO), Who Said That? (on the suspect they guessed). Show of Hands
   already had it.
3. Every phone: a tapped answer in a list lights up and the others dim (lists where several can be tapped, like
   Sketch Telephone's hearts, are left alone).
4. "Ready to vote" on phones for talk steps: Werewolf and Quick Night (living players), Act Natural. Shared in
   js/tv.js (meta.readyPhases, readyWho); the TV moves on when everyone still in is ready. Yes, No, Maybe has no
   talk step.
5. Speed bonus: Fact or Fib and Who Said That? (up to +50%), Hue Knew? (up to +25% for a 70%+ match). Million
   Ladder left out: its rungs are fixed amounts.
6. Knocked out: A to Boom's BOOM shows the player's character with an OUT stamp; Werewolf's role card gets an OUT
   stamp. Million Ladder's falls already show in its answer cards.
7. Drag to reorder: no other game orders a list (Top Spot is typed answers), so nothing to add.
8. The guessed word shows big: Don't Say It; Word Turf shows the card just turned (team card, bystander, the trap).
Checked in the browser: Fill in the Funny voters, Act Natural's Ready button. Not on Tom's TV.

## 2026-12-03 · Hue Knew? pictures, Don't Say It out loud
- Hue Knew?: ten more drawings to color (sailboat, teapot, owl, lighthouse, turtle, apple tree, snail, train engine,
  mushroom, cat; 28 in all) and ten more "you know this color" things (banana, pumpkin, lime, traffic cone,
  cherries, grapes, jeans, pine tree, fire truck, peach; 26 in all). Drawings checked as pictures.
- Don't Say It is out loud only now too (Tom's yes), like Salad Bowl and Picture Charades.

## 2026-12-03 · Smoothness check (after the 1–8 batch)
- Full frame-rate sweep (`tools/perf.mjs`, 6× slowed, 8 players): median 54.6 → 56.8 fps, screens under 40 fps 7 → 2.
- Fixed what it found: the join-code badge in the corner had a background blur on every game screen (removed);
  Rebus picture un-blur now steps instead of redrawing every frame (38 → 59 fps); night-game fireflies 16 → 8;
  scoreboard rows only slide on a real rank change and no longer animate a glow (cards were flying across the
  screen at the start of a reveal when the layout changed); Pin Drop's world map sits on its own layer and is kept
  as the same element across redraws (place phase 16 → ~45 fps), and reveal pins are drawn on a see-through layer.
- Still the slowest moment: Pin Drop's reveal opening (map drawn at the new zoom + pins dropping), ~20–30 fps at 6×
  for about 4 seconds. Not checked on Tom's TV.

## 2026-12-03 · Admin page: our own testing kept apart (Tom: "do all that")
- Every count now carries a yes/no "team" mark (`party.events.team`, new column). Team = a screen linked to an admin
  account (marks that device for good), any phone while it is in a room hosted by such a screen (`_team` in the
  phone view; only for that room), a browser that opened the admin page while signed in as an admin, or any page
  opened with `?team` (`?team=off` undoes it; use it for private windows and phones). No IP addresses, nothing new
  stored about customers; privacy page has one added sentence.
- Admin page: Customers only (default) / Us (testing) / Everyone switch over every table; purchases and accounts of
  `party.admins` emails count as ours. "This device is ours / Count it as a customer" button. `party-ops` v3 deployed.
- Old counts (29 Nov–3 Dec) re-tagged: every device that signed in, sent a 🚩 flag, joined or hosted a game, or ran
  our apps = ours (12 devices, 544 of 574 counts). Left as customers: 25 one-off site visits and 4 single "TV opened"
  from Windows/other browsers (not known to be us).
- Tests pass. Not checked: the admin page drawn while signed in (checked by Tom's eye or Claude in Chrome next).

## 2026-12-05 · Sound checks: a stand-in for ears (Tom: "a better way to test end to end?")
- `tools/audiocheck.py`: measures every clip (loudness, peaks, length, silence at start/end, gaps) and, with `--stt`,
  transcribes host lines and compares them with `audio/record-list.csv`. GitHub workflow **Sound check** runs it with
  speech-to-text (4 shards) after every Audio run, or by hand; report in the run summary and the `soundcheck` artifact.
  Speech-to-text cannot run in the cloud container (model host blocked); it runs on GitHub.
- `tools/soundtrace.mjs` + `tools/soundmix.py`: play a game on the TV page with sound on and bots, note every sound
  started/stopped/turned down, rebuild the mix from the real files at the code's levels, and write `mix.mp3` (to
  listen to), `timeline.png` and `check.md` (voice under music/effects, two music tracks at once, the narrator over
  himself, dead air, overload, missing files). No game code changes; it watches the browser's audio calls.
- **Fixed, found by the trace:** in the 20 games with their own theme, every screen without a clock (reveals, votes,
  scores) also started the family thinking music on top of the theme, so two pieces played together for most of a
  game (Fill in the Funny: 56 s of 2 min). Now the theme carries on alone (`timerBar` in js/tv.js).
- **Fixed, found by the clip scan:** Room Meter "past 2 a.m." was split at "a." into two clips, the second silent.
  Prompt now "past midnight" (not recorded yet: silent until the next voice run).
- Clip scan (9,667 files): host lines clean (none cut short, padded or with gaps). 43 short shouts recorded 7–8 dB
  louder than the usual line ("Again!", "Bluff!", "Nobody got it."); 22 Noise Complaint guess sounds 10–17 dB under the
  other effects (clock, stapler, chewing…); 1,467 voice files (47 MB) no longer in the script. Left for Tom to decide.
- Trace also shows drumrolls, stings and pops landing as loud as host lines (effects are not turned down while the
  narrator speaks; music is). Not changed: Tom to listen to mix.mp3 first.
- TV helper for the onn box: `~/couch-commotion/.tvbridge/tvbridge.sh` on Tom's Mac (outside git; runs adb for a fixed
  list of actions: screenshot, short recording, error log, frame stats, a few remote keys). Waiting on Tom to start it
  with pm2 and give the TV's address.
- Checked: all tests; the trace on Fill in the Funny before and after the fix. Not checked: by ear; on the real TV.

## 2026-12-05 · First measurements on Tom's real TV (onn 4K Pro, Play app 1.0.12)
- Reached through the Mac helper (`.tvbridge`, adb over the home network, approved on the TV 5 Dec).
- Spin & Solve, 2 bots, Smooth mode already on by itself: 90 s of play = 2,464 frames (~27 fps). Median frame 32 ms,
  90th percentile 150 ms, 95th 200 ms; 633 missed frame deadlines. A 15 s screen recording: 47 hitches over 100 ms,
  bunched around the wheel spin and the clock screens. Memory ~265 MB; no script errors in the log.
- So the laptop frame-rate sweep (6× slowed, ~57 fps median) is far kinder than the onn box. Next: profile the wheel
  spin and the clock screens on the TV (needs a test build with WebView debugging), and calibrate the sweep against
  these numbers.
- TV store app hides "Add a bot" except in the seat screen; adding a bot moves focus into its rename panel each time.

## 2026-12-05 · Profiling on the real TV (test app with page inspection)
- Test builds (debuggable only) now allow page inspection; the Mac helper (v2) installs the test build from the
  `tv-test` release, runs scripts in its page and records Chrome traces. Store builds unchanged.
- Spin & Solve demo on the onn: 33–41 fps, p90 frame 50–85 ms, 30–55 frames a minute over 100 ms.
- Cause found: the 1-second host tick (tv.js `setInterval` ~line 2604). On a state change it rebuilds the whole TV screen
  with innerHTML (~250 elements) and the next measurement forces style + layout: 90–145 ms per tick on the onn
  (style ~0.2 ms per element). Test players act nearly every second, so this lands almost every second.
- Tried and measured, no gain: choosing the stage width once per screen (reverted); removing the page-wide `:has()`
  rules (tried in the page only). Rule matching is ~8 ms/s, not the cause. 25–55 animations run at once on game screens.
- Next: patch the screen in place (only changed parts) instead of rebuilding it; then fewer always-running animations.

## 2026-12-05 · Real-TV smoothness: the fix that worked (measured on the onn 4K Pro)
- The cost was not our code's redraws (only 14 full redraws a minute) but looping animations that repaint every frame.
  Spin & Solve's 32 rim bulbs (fill + drop-shadow, forever) alone: switched off in the page, 35 → 52.5 fps.
- **Shipped (Smooth mode / `body.lite`, which the onn turns on by itself):** the bulbs stand still (two shades), the
  win blink stays; also stopped the first-place ceremony glow loop, the art glow/lit/draw loops, the disco ball's colour
  loop (it still drops in). Measured live after deploy: **35 → 53 fps, p90 frame 68 → 18 ms, frames over 50 ms 305 → 45
  a minute.** Full-size screens (not lite) unchanged.
- Helper `sweep`: plays each game's website demo on the TV for 40 s and lists looping animations that change anything
  but position/opacity. First sweep (launch + free games) running.

## 2026-12-05 · Host voice: short lines and numbers (Tom: all 17 flagged lines "sound weird, other accents")
- `tools/eleven.mjs`: every number is written out before it is sent to the voice ("2,500" → "two thousand five
  hundred"; 4-digit numbers without a comma from 1100–2099 as years); short lines (≤ 4 words) use steadier settings
  (`voices.json` host.short: stability 0.6, style 0.35); `voice --ids a,b --redo` re-records chosen lines.
- Re-recorded 16 lines (239 credits): Pick a Case amounts, Crowd Says team totals, two Estimate answers, three
  "Nope, it was…", "Name a chore kids hate.", "16 for Team Moon." Tom kept "You caught the Mole!" as is.
- The speech-to-text check (all 7,837 lines): no line cut off; 261 flags, nearly all transcriber quirks. Short lines
  and numbers are where the voice goes wrong; if Tom prefers the new takes, redo all short host lines the same way.

## 2026-12-05 · Room glow on phones (from looking at Game City, Netflix party games, AirConsole)
- When the TV lands a player's points, their phone's whole screen washes with colour for about a second: warm gold for
  points, brighter gold for best of the round, a faint red for a loss, and a long gold pulse on the winner's phone at
  game over. In a dim room the phones light up faces. `roomGlow()` in js/play.js, `.roomglow` in css/app.css. Opacity
  only; off with reduced motion. Rides on the existing `_gain`, `_win` and `_place` signals, so it works in every game.
- Checked: all tests. Not checked: on a real phone, or how it feels in a dark room.
- Ideas logged in the project's open items (5 Dec): Game Show Night mode, more dramatic reveals, a joining/rejoin test
  pass, and new game concepts (Draw What I Say, Trapdoor, Control Room, Mix-Up Monster, Hot Takes). Game City's
  Scattergories-style grid (whole board at once, a bonus column, play to a target) noted for Letter Lists.

## 2026-12-05 · Real-TV sweep of the launch and free games (onn 4K Pro, Smooth mode on, website demo with bots)
- Sweep 1 (before), fps over 40 s: Fill in the Funny 49.5, Barnyard 56, Quick Draw 37.9, **A to Boom 22.2**, Bingo 59.8,
  Go Fish 57.6, Blackjack 59.8, Hearts 54.9, Rock Paper 49, Bluff 46.2, Trivia 51.7, Sketch 52.7, Faker 47.1, Fact or Fib
  50.5, Salad Bowl 57.9, Doodle 52.3, Crowd Says 55.3, Charades 43.3, Color Clash 55.8, Noise Complaint 56.4, Hue Knew
  54.8, Who Said That 41.6, Spin & Solve 50.7, Bracket 50, Werewolf 51.7, Rebus 56.5, **Pin Drop 30.5**.
- Fixed: A to Boom's blurred glows off in Smooth mode (bomb shadow, spark, fuse; potato heat filter); the stage width
  chosen once per screen again (re-applied: every refit after a redraw, a picture loading, or the 0.7 s / 3.6 s timers
  measured the screen 3–4 times; on Pin Drop's map 80–250 ms each).
- Sweep 2 (after): Pin Drop 43.1, A to Boom 49.6, Quick Draw 45.6, Who Said That 47.2, Charades 47.4, Spin & Solve 52.1.
- Not swept yet: the six later packs (hidden from the public). Remaining hitches are mostly the 1 s host tick and
  redraws (100–250 ms on the onn); patching the screen in place instead of rebuilding is the next step if needed.
- 5 Dec (later): Tom: "in general the voices are good, just a few weird ones", so no bulk redo. Re-recorded the 137
  host lines with numbers of 100+ the new way (Tom took Claude's recommendation): 34 Estimate answers, 8 Pick a Case
  amounts, 85 team totals of 100+, 10 Salad Bowl team counts. The speech check afterwards flags 5 of the 137, all the
  transcriber writing the number differently ("3600" for "3,600"). Not heard by Tom yet except a 15-line sample.
- 5 Dec (Tom: "yes for both"): 40 loud short host shouts ("Again!", "Bluff!"…) turned down to about 1 dB above the
  usual line (files re-encoded, measured); effects that start while the host talks play at 0.4 instead of 0.8 (js/sfx.js).
  Sound trace, Fill in the Funny: host lines with effects as loud as him 6 → 4 (the rest are stings started just before
  he speaks). Not heard by ear.

## 2026-12-05 · Tom's flags 99–120 (morning playtest)
- **Redraws no longer replay entrances** (Line Up cards "redrawing", Crowd Says "second animation", Bracket/Sketch
  before): js/tv.js `settleRedraw` now carries each element's place in its entrance over to its twin after a redraw
  (finished ones skip to the end, staggered ones part-way through carry on); before, anything with a delay over 60 ms
  replayed. Crowd Says: slots turned over earlier stand still (`.cslot.still`), the leftover answers at round end turn
  over one by one after the last guess, face-off answers turn over one at a time, lower one first, each with a loud
  `board-ding` (new sound row; falls back to the synth ding until recorded). `play(name, { loud })` in js/sfx.js.
- **Last One Standing**: answer cards grouped, one per answer with everyone on it, wrong answers first, the right one
  last (callouts accept `who: [names]`, `pts: { name: n }`). A lost life is its own moment after the cards
  (`#lolost`): characters big, a heart cracks and falls, KNOCKED OUT stamp for anyone out. Tonight's table on the end
  screen is one column (two columns jumbled the points).
- **Straight Face**: a called player's turn becomes a full-screen moment (`#sfbust`): character, "said 8", the card
  turns over to the real number, BUSTED! (or TRUTH! for an honest player wrongly called), callers pile in.
- **Doodle Bluff reveal**: titles wait dimmed, the one being revealed comes forward big, voters' characters bigger.
- **End screen calmer**: podium + tonight, four choices in a row; recap and prizes as small buttons; moments box off.
- **Tall Tales**: no wait for the remote after the scores (HOLD off); the clock sits as a fixed chip next to the line.
  124 facts (6 a game).
- **Who Said That?**: no speech-bubble tail (it pointed at whoever stood in the middle); a "?" badge instead.
- **Phone between games**: your character as one row with "Change character" (opens the picker as a sheet) and Wave.
- **Menu**: back from a game, the menu returns to the row and card last in focus. Self-update reloads (js/fresh.js)
  now need the remote untouched for 10 minutes and the same new version seen twice in a row (Tom: "the screen
  refreshes, music starts over" on the menu; our pushes this morning were the likely trigger).
- A to Boom: `boom` added to audio/SFX.md for recorded explosions (4 takes).
- Checked: all tests. Not checked: any of it on screen (no local browser run in this session), on the TV, or by ear.

## 2026-12-05 · Explaining games again (Tom chose option 1; button now, reminders for launch and free games only)
- **📖 Explain it** on the join screen of any game the room has played before: the How-to (and the sample round for
  the 9 walkthrough games) plays at the next start, even with How-to screens off. Checked in a browser: button shows,
  toggles, the How-to plays.
- **One-line reminder** when a game starts without its How-to: `REMIND` in js/games/guide.js, 27 launch/free games;
  said only when How-to screens are on. Later packs get theirs once each game is polished. Recorded with the other
  94 new lines (3,306 chars; includes Room Meter "past midnight" and new Hue Knew? lines). Not heard by ear.
## 2026-12-05 · Letter Lists grid, and per-game looks for the later packs (Tom: "do all the newer ones… per game looks")
- **Letter Lists** (from Game City's grid): after writing, the whole board goes up at once, one player's row landing at a
  time with their character; each answer gets an icon (✓ point, = match, ✗ wrong letter, 👎 thumbs down). One
  starred category per round counts double. Play to a target (15; 10 short, 25 long) instead of three rounds, at most
  5 letters; bars toward the target on the scores screen. Phones judge every category at once (tabs 1–6), 30 s.
- **Per-game looks for the later packs**: `tools/looks.py` now colors 38 more games (every later pack plus Haunted Quiz,
  Bingo, Rock Paper), hues spread so no two games in a pack share one. Left out on purpose: the felt card tables and
  Werewolf/Quick Night. Games with only a lettered box (Straight Face, Deep Cut) take the colors and keep their family
  backdrop.
- `tools/shots.mjs <outdir> <id> [bots] [secs]`: screenshots of a game phase by phase, TV and phone.
- Checked: all tests; screenshots of Letter Lists with 5, 8 and 10 players, Estimate's new look. Not checked: on the
  real TV; the later packs only show on admin-linked screens.

## 2026-12-05 · Tom's picks after flags 99–120
- **Line Up scoring** (Tom: yes): 200 for each thing in exactly the right spot, +500 for a perfect line (max 1,500).
  Was 100 a pair + 250, which left everyone within a few hundred. TV, phone, callouts and how-to text updated.
- **Sketch Telephone** needs 4 players (was 3); how-to says 4 to 8. Game list rebuilt.
- **Last One Standing comeback**: a player who is out comes back with one life after three right answers in a row.
  Their card shows "👻 out · 2/3", the phone says how many to go, and a "Back in the game!" card plays with the answer
  cards. Bot games: about 0.8 comebacks a game, game length unchanged when nobody is out.
- A to Boom: three more explosion takes started (Audio workflow, `--takes boom:4`).
- Checked: all tests. Not checked on screen or on the TV.
## 2026-12-05 · New games: Trapdoor and Ten Tower (new held-back pack "Wild Night")
- New pack **Wild Night** (`wild` in js/packs.js, not a launch pack, so only admin-linked screens show it). Not in the
  server's pack list yet (`supabase/functions/party`), so gift codes for "every pack" don't cover it until that
  function is updated (needs Tom's okay to deploy).
- **Trapdoor**: a question, four answers on trapdoors. Everyone spreads 10 coins on their phone at once and must leave
  one door empty; the wrong doors drop one at a time (fewest coins first), the coins fall through, coins on the right
  answer score 100 each; last question double. Questions borrowed from Million Ladder levels 1–3. Audience answers along.
- **Ten Tower**: a top-ten list; everyone types answers at once; a right answer lights its floor without showing what it
  was; three wrong guesses and you're out for that list. The tower lights from floor 10 up with the answers and who found
  them; lower floors pay more (100–550), an answer only you found pays double, last list double. 11 lists; the four that
  can change were checked against a second source on 5 Dec (states by area, 2020 census states and cities, moons).
- Long game setting is read already (`opts.long`): 12 questions / 7 lists; short 5 / 3.
- Checked: all tests (new trapdoor and tower tests: scoring, hidden answers, bots finish 250+ games); screenshots at
  TV size and on a small phone. Not checked: on the real TV and phones; no host lines recorded yet (silent); no box art.

## 2026-12-05 · Game chooser on the onn TV (Tom: "did you review the landing page / game chooser?")
- Measured with the test app, remote presses simulated (20 moves along and between rows), 45 s.
- Found: (1) after each move the live preview was drawn 0.25 s later (0.2–0.3 s on the onn) while the remote was still
  moving; (2) every picture loading in a card set off a full-screen re-fit; (3) the "Waiting for the first player…"
  pulse made the TV restyle the whole menu every frame (idle 8 s: 479 restyles, main thread 31% busy; without: 8, 13%).
- Fixed (Smooth mode where noted): preview waits until the highlight rests 1 s (Smooth); card/preview pictures no longer
  re-fit; the waiting text holds still (Smooth).
- Result: presses followed by a freeze over 0.15 s 6 → 3 of 20; frames over 100 ms 15 → 10; 52.7 → 54.8 fps.
  Still ~0.1 s on a typical move (restyling the cards when the highlight moves). Not seen on Tom's TV by eye.

## 2026-12-05 · Liar's Deck and Noise Complaint rebuilt (Tom: "your recs for both")
- **Liar's Deck, everyone at once.** Each round the TV names a rank; every player at the same time puts 1–3 cards face
  down claiming that rank (jokers wild); then everyone calls one player or trusts them all. Called players are revealed
  one at a time as a full-screen moment (`#ldbust`): character, "said 3 Sevens", the cards turn over, LIAR!/TRUTH!, the
  callers' characters. Caught liar takes the cards back plus one per caller (max 2); a wrong call costs the caller a
  card; uncalled stacks turn over together with "Got away!"/"Honest". Points: 100 per card got rid of, 200 per liar
  caught, 500 for emptying your hand (ends the game). 8 rounds (short: 6), 7 cards each (fewer with 8 players).
  New look: rank card in the middle, players in a row with face-down stacks (no felt table). Bot games ~5 rounds.
- **Noise Complaint, guessing version.** Everyone gets a secret situation (the old prompts) and makes it from two of
  their sounds at once; the TV plays each player's sounds and everyone else picks which of four situations it was
  (decoys are other players' secrets first). 100 per right guess, 100 to the maker per right guesser; the second round
  is the Mash-up (three sounds, double). Tomatoes, funniest votes and the audience vote are gone. 3–10 players.
- How-to text, list and taglines updated. Box tagline image not rebuilt (needs the local server).
- New host lines need recording (narration list run after this). Checked: all tests. Not checked: on screen, on the TV.
## 2026-12-05 · Wild Night pack complete: Point Taken, Draw What I Say, Mix-Up Monster, Control Room, and six boxes
- **Point Taken** (the "Hot Takes" idea; renamed because Hot Takes is a pack): two players argue a silly topic (40
  topics), both typing a line at once; then everyone else taps for the line they liked and the rope moves; three lines,
  the rope decides (+500), +200 a line, +100 for pulling for the line that won. Phones count taps and send about once a
  second. The audience picks a side (5 taps). Everyone debates once (cap 5 debates; 2 short, 8 long).
- **Draw What I Say**: one player gets a picture of 3–5 shapes (made fresh every round from 13 shapes on a 3×3 grid)
  and describes it out loud; everyone else draws on their phone; the original goes up beside every copy; vote for the
  closest (+100 a vote; the describer +100 per vote of the best copy).
- **Mix-Up Monster**: everyone draws a head, then a body, then legs (marks show where the neck and waist join); each
  monster is three different players' parts; everyone names one they had no hand in; the parade walks in; votes pay the
  namer +100 and each artist +50.
- **Control Room**: each phone is a panel of silly controls (switch, button, lever, dial; 50 names); orders on your
  phone are for someone else's panel, so the room shouts; done in time +100 each, missed costs hull; three shifts with
  4/5/6 controls and 15/12.5/10.5 s orders; the hull running out ends a shift early.
- Six grown-up boxes (tools/boxart.html emblems) and looks for the six games; their boxes double as the backdrop.
- Checked: all tests (a new test per game: rules, hidden information, bots finish 150–250 games); screenshots of each
  game at TV size and on a small phone. Not checked: real TV and phones; host lines not recorded yet (silent).

## 2026-12-05 · Game Show Night, a Long game setting, and Trapdoor's Big Final
- **Game Show Night** (ready-made nights row, first card): the TV picks three different games this screen can play and
  that fit the room, from a show list (Trivia, Crowd Says, Spin & Solve, Fact or Fib, Estimate, Rebus, Show of Hands,
  Fill in the Funny, Bracket, Who Said That, Pin Drop, Ten Tower, Point Taken, Top Spot, Line Up, Million Ladder, Room
  Meter, Draw What I Say), each played short. Each round pays into a bank by finishing place ($3,000 / $2,000 / $1,000,
  then $500) times the round (×1, ×2, ×3). Then **the Big Final**: one hard Trapdoor question where your bank is your
  coins (one per $1,000, at least three); coins on the right door double, the rest fall; biggest bank wins the show.
  Without Trapdoor (Wild Night not owned / hidden) the third round is the last and the bank decides. A purple bar on
  the join screen shows the round, the stakes and the top banks. Champion banner + applause at the end. No host lines
  of its own yet (text banners only).
- **Game length: Full → Short → Long** (Settings). Long: more rounds in 17 games (Fact or Fib 15, Rebus 12, Hue Knew 9,
  Caption 6, Gold Rush 14, Rock Paper 12, Last One Standing 18, Straight Face 8, Room Meter 12, Deep Cut 10, Act Natural
  6, Mind Meld 12, Doodle Bluff 14, Tall Tales/Story 3, Noise Complaint 3, Word Grid 3, Bracket 3) and all Wild Night
  games and Letter Lists. Trivia, Crowd Says, Spin & Solve, Fill in the Funny and Million Ladder keep their own length.
- Checked: all tests; a whole Game Show Night with 4 bots and an autoplay phone in the browser (Rebus, Estimate, Bracket,
  then the final; banks added up as designed, no page errors). Not checked: on the real TV.

## 2026-12-05 · Calmer launcher (Tom: "is the launcher too busy?", picked 1, 3, 4)
- **Two buttons in the bar**: Settings and Surprise. Vs. the TV and Trophies moved into Settings → Room (Vs. the TV
  still shows in the bar while it is on). "Already bought? / Have an account? Link this screen" is now a small link
  under the room code. Twist, Prize capsules and Awards chips still appear only when they apply; Add a bot only on
  `?local` test pages or with bots in the room.
- **Players are the star**: bigger faces and names; only a player who just joined pops in (no re-pop of everyone when
  the bar redraws). Empty room: "📱 Grab your phones and join in" in large type.
- **Less decoration**: no drifting shapes behind the menu (`body.hubmode #backdrop`); the coloured dots taken off all
  71 game boxes (`tools/boxcover.html`, redrawn with `node tools/boxes.mjs`).
- Not changed (Tom wants to see it on the TV first): the live preview in the hero.
- Checked: all tests; screenshots at 1920×1080 (empty, 4 players, 8 players) and 960×540 with 8 players (six faces,
  then +2); Settings toggles Vs. the TV; the link opens the link sheet; no page errors. Not checked: the real TV, the
  remote moving focus to the new link.

## 2026-12-05 · The once-a-second host tick on the onn TV (Tom: "let's do your recommendation")
- Measured on Pin Drop (demo, test app, page instrumented): the tick blocks 10 times in 40 s, 0.1–0.3 s each, ~80%
  forced style + layout.
- Fixed: score rows are measured only when their order changes (`slideScores` read every row's position after every
  redraw: 20–50 ms each); animations are replayed without forcing a layout (`replayClass` in fx.js: coins landing,
  twirls, twist hits, screen shakes; was remove + offsetWidth + add).
- Result: those two costs are gone; the tick itself barely moved (worst 0.29 → 0.22 s; Pin Drop 45.9 → 46.1 fps).
- Tried in the TV page only, no gain: patching the screen in place instead of rebuilding; also measured as cheap (< 6 ms):
  re-setting body markers, changing the map, text or stage width in isolation. The remaining ~0.1 s per update only
  shows inside the real update; left for later.
- Helper: a 3-minute limit on page scripts, and reload detection. Lesson: the onn sleeps after a while without input
  and pauses the app; wake it (`key WAKEUP`) before measuring.
## 2026-12-05 · More dramatic reveals and effects
- **Hold to reveal**: the big face-down card (Act Natural, Inside Job, Werewolf, Yes No Maybe, Going Once, the hidden-role
  games) now waits, and one real player picked at random gets a big "Hold to reveal" button on their phone; holding it
  about a second turns the card (9 s fallback). The waiting screen is fully dark so the result behind doesn't show.
  Not for Pick a Case's quick back-to-back cases, the website demo or a table of bots; on `?local` only with `&hold`.
- **Face-off slam**: two characters slam in from each side and VS lands (Crowd Says face-offs, Show of Hands Face-offs,
  Point Taken debates), after the round's title card. `versusStage()` in js/reveal.js.
- **Stadium flash**: when a team game is won, every phone flashes the winning team's color together (gentle, under two
  pulses a second) with "<team> win!".
- **Spotlight**: the TV dims around the player on the spot (Straight Face Showdown, Spin & Solve solver, Trivia's
  player put on the spot, Imposter's last guess). A game opts in with `spotlight(state)`.
- **Slow-motion replay** of a close finish: Freeze Dance (top two within 0.15 s; the round waits 6 s for it) and Inner
  Clock (within 0.12 s of each other): the two characters glide to a finish line, "X by 0.08s!". `slowmoHtml()`.
- Checked: all tests; screenshots of the hold, the slam and the spotlight in the browser. Not checked: on the real TV
  and phones (hold on a real phone, the flash in a dark room, smoothness of the slam on the onn box).
- Same day: sw.js media cache bumped to `cc-media-3` so TVs drop the old box pictures (with dots) at once instead of
  showing them for another visit. Tom's TV photo at 11:16 still showed the old launcher: the code updates only after
  10 minutes without the remote, or when the app is reopened.

## 2026-12-05 · The Odd Sock, and more lists and topics
- **The Odd Sock** (our version of Game City's pink cow): a giant sock 🧦 sits on the character of whoever stands alone,
  and stays on them game after game until someone else does. Who stands alone: the only one to pick an answer in a Show
  of Hands Hot Take / Would You Rather (4+ players), the only one whose Trapdoor coins all fell, the only one who found
  nothing on a Ten Tower list, the only one who scored nothing in a Letter Lists round (3+ players). A game opts in
  with `oddOne(state)`. Banner + boing when it changes hands; the holder's phone gets a toast; it costs a night point
  at the end of each game. Settings → 🧦 Odd Sock turns it off.
- New content: Ten Tower 17 lists (+6 fixed-fact lists: Canadian provinces, first ten states A–Z, radio spelling
  alphabet, Roman numerals, multiples of 7, cube numbers); Point Taken 60 topics (+20).
- Checked: all tests; the sock forced onto a player in the browser (state, three characters marked). Not checked: how
  it looks on the real TV.
- Same day (Tom's TV photo, 11:19): the bar wrapped to two lines. Twist chip now just its emoji and name (the
  description is its tooltip); **Add a bot** only on `?local` test pages (Settings → Testing tools otherwise);
  **Tonight's awards** moved to a Settings → Room row (shown once a game has been played tonight). Bar is now
  Settings, the twist chip if any, Surprise. Checked: tests; 960×540 with two bots and a night tally; the Awards row opens.
- Same day (Tom: "Let's remove it"): the scrolling "Tonight" standings strip in the top bar of the menu is off
  (`nightLine()` hides it). Tonight's standings still show after every game and in Settings → Tonight's awards.
  Checked: tests; with a night tally on the menu the strip stays hidden; no page errors.

## 2026-12-05 · Audience in more games, bigger rooms, and a joining test pass
- **Audience** (people beyond a game's player limit) now plays along in Tall Tales and Doodle Bluff (find the real
  answer/title, own count), Who Said That (guess who, own count), Bracket Battle (their favorite in each matchup counts
  as one more vote) and Pick a Case (advice on each offer, shown on the TV, no points). Plus the new Trapdoor and Point
  Taken.
- **Bigger caps**: Trivia, Tall Tales, Doodle Bluff, Straight Face, Sketch Telephone, Story 10 → 12; Spin & Solve 8 → 10.
  Checked Trivia and Tall Tales full rooms in the browser (10 seats: test bots stop at the menu game's cap). Not checked at
  12 on the real TV.
- **Joining test pass** (`test/joining-e2e.mjs`, run by hand with the local server): two phones and two bots in Fact or
  Fib; a phone dropping and coming back gets the same seat with no code to type; a phone reloading mid-question is back on
  the game; a late joiner goes to the audience and is told so; the TV reloading mid-game keeps the game, its players and
  the phones; no duplicate names. One fix from it: people who joined mid-game now get their seats as soon as the room is
  back in the lobby (they used to wait for the next game to start). Not checked: real phones locking, switching apps or
  losing wifi (the test drops the page, not the network).

## 2026-12-05 · Word Storm: Word Wall, word pop-ups, Classic / Quick / Big (Tom's flags 121–123)
- **Word Wall** after every grid (flag 121; Tom approved the preview at 11:37): the TV goes full width; columns by word
  length (only lengths that get a card), every word the room found lands as a card, longest first, with its finders'
  characters and points; its path lights on the grid and the finders' scores tick up beside it. Gold ×2 cards for words
  only one player found; 7+ letters land big with a ding. Then the longest few words nobody found (5+ letters) drop in
  dashed, and the longest gets a spotlight ("Everyone missed…"). Round winner's chip gets the crown; long columns keep
  rolling slowly until Next (not in Smooth mode). The cards take at most about 16 s however many words were found;
  phones wait for the wall (`wallMs`) before showing their own result. The wall is one element carried across TV
  redraws, so a redraw mid-reveal doesn't replay it. Replaces the per-player rows.
- **Word pop-up on phones** (flag 122): every word entered shows a big pop-up at the top: green with the points and a
  pop/ding and a short buzz, or a red shake with the reason. The small line under the buttons stays.
- **Difficulty** (flag 123; Tom: "yes for options"): Word Storm options in the lobby, "Grid": Classic · 4×4 (as before,
  75 s), Quick · 4×4, 60 s, Big · 5×5, 4+ letters, 90 s. 5×5 grids have 8–12 vowels and at least 40 words of 4+.
  `REV` added so phones fetch the new copy.
- Checked: all tests (new ones for the wall order, finders and double points, the wall's length cap, the three levels,
  5×5 neighbours, "Four letters or more"); the TV wall drawn in a headless browser with 6 players on Classic and Big,
  including a redraw 4 s in (it carried on); the phone pop-ups on a 5×5. Not checked: the full TV page with real
  characters (a local web server wasn't allowed in this session, so `grid-e2e` and the frame-rate sweep didn't run),
  sounds by ear, the real TV and phones.

## 2026-12-05 · Word Storm fixes from Tom's flags 124–126 and "goes really fast"
- **124, repeated rule**: the first grid's host line is now only "Welcome to Word Storm!" (the How-to already explains
  tracing; the old second sentence repeated it). Both clips were already recorded.
- **125, bad board** (a row of four E's): every grid now passes `fair()`: no letter more than twice on a 4×4 (three times
  on a 5×5), never three of the same letter side by side in a row or column, at most one hard letter (j k v w x y z;
  two on a 5×5). Boards still average about 62 words on a 4×4.
- **126, who found it**: one or two finders show their names next to their characters (bigger now); a word everyone
  found says "Everyone"; three or more show characters and "+N". The finders' name tags beside the grid light up mint
  as each card lands.
- **Too fast** (Tom, 12:03): the wall had been squeezed into about 16 s. Now every card gets its own beat (8+ letters
  1.3 s, 7: 1 s, 6: 0.7 s, 5: 0.55 s, gold short words 0.5 s, others 0.35 s) when the haul fits in about 30 s; a bigger
  haul lands cards of the same length (gold with gold) a few at a time, never many more than 40 beats. About 18 s for 25
  words, 30 s for 45, 28 s for anything bigger. Phones wait for it (`wallMs`).
- Checked: all tests (fair boards, batching rules, length cap); the wall in a headless browser with 6 players. Not
  checked: the real TV with characters and sound, the full page (no local server in this session).

## 2026-12-05 · Host lines for the new games recorded (Tom: "Sure you can record those new lines")
- Voice run: 126 clips, 3,455 ElevenLabs credits, none failed (Wild Night games, Letter Lists, the Trapdoor Big Final).
  Live now. Not heard by ear. (The run could not read the account balance: the key lacks user_read; harmless.)

## 2026-12-05 · Finishing the list (Tom: "you can finish the rest of these")
- **Game Show Night host lines**: the host opens the show, announces round two (×2), round three (×3) and the Big Final
  on the way back to the lobby, and closes the show (15 lines in js/quips.js `show*`).
- **Long game for the big five**: Trivia a six-category board (checked on screen: it fits), Crowd Says 6 rounds (last
  still double), Spin & Solve 5 puzzles before the final, Fill in the Funny 3 matchup rounds (×1, ×2, ×3) before the
  final. Million Ladder stays at 10 questions: its ten rungs are the game.
- **Audience in five more games**: Straight Face (call the bluffer, own count), Room Meter (higher or lower, own count),
  House Divided (their majority is one more vote), Trivia (will the buzzer get it right, own count), Crowd Says (which
  team takes the round, own count). Not added: Spin & Solve, Story, One Word (no natural audience pick).
  `test/audience-more.test.js` plays 12 audience games with bots and three audience members.
- **Letter Lists bots** type real words for 12 common categories (fruit, animal, country, state, city, names, color,
  food, sport, vegetable, instrument) and leave other categories blank; every word checked to start with its letter.
- **12-player check** in the browser (bots added after picking the game): Tall Tales with 13 answers, Straight Face,
  Doodle Bluff at 12, Spin & Solve at 10 all fit the TV. Not checked: Sketch Telephone and Story at 12.
- Checked: all tests. Not checked: on the real TV; new host lines by ear.
- Recorded the same day: 28 clips (Game Show Night lines and lines from the longer games), 760 credits, none failed.

## 2026-12-05 · Polish review: fixes from playing every game in the browser (Tom: "run that prompt")
Every game played twice with bots and one phone that plays along (smallest room to the end, then a full room of up to
12 for the first rounds), 1280×720 TV and a 360×740 phone, a picture of each step, host clips timed. No code errors and
no missing files in any game. The full review is the project doc `claude/09-polish-review-2026-12-05.md`.
- **Werewolf's night and 13 title cards**: the old ready-made-nights rule `.night{…}` in app.css also matched
  `<body class="night">` (Werewolf and Quick Night's night phase: a border, padding, a gradient and a pointer on the
  whole TV page and on phones, where the header got squeezed out) and every title card with the `night` tone (Pick a
  Case "The Offer", Mystery Manor's acts, "Night 1": flush left and small). The rule now only matches the launcher's
  night cards (`:where(.gcard).night`, same weight as before, so those cards are unchanged).
- **Face-off slam**: a long line under the VS (a Point Taken topic) sat flush left and ran under the names; centered now.
- **Small playing cards** (Blackjack seats, Hearts trick on phones): the corner pips ran into the middle pip; small cards
  show the rank in the corners and one pip.
- **How-to text** for Salad Bowl, Don't Say It and Picture Charades still said guesses can be typed (out loud only since
  3 Dec); those sentences are gone. No new clips needed.
- **Going Once**: "The mayor, hiding wants…", "The in-laws… wants…": the brief now reads "The client: … The job: …".
- **Account page**: an Android visitor on 2 Dec got "Loading…" forever (the sign-in library hadn't loaded). After 9 s
  the page now says it didn't load, with Try again and the support address.
- **iPhone app error reports** ("Failed to start the audio device", 11 of them): the refused sound start is caught.
- Checked: all tests; Werewolf night (TV and phone), the Offer card, the slam and Blackjack's cards seen in the browser
  on the fixed copy; launcher night cards measured the same before and after. Not checked: a real TV, real phones, sound
  by ear. Game Show Night was only played through its first round.

## 2026-12-05 · Fixes from the polish review (Tom's 15:30 picks: "fixes first")
- **Full rooms reveal in pages of six**: Doodle Bluff (more than 6 titles), Gold Rush (more than 6 chest results) and
  Caption This (more than 6 captions) split the reveal into even pages (12 → 6+6, 8 → 4+4) in the same spot, "1 of 2"
  in the corner. Doodle Bluff: fakes nobody fell for get a quick stamp on the first page, the real title is last on the
  last page. Caption This: the lowest votes first, the favorite's page last. Gold Rush: in the order the chests opened.
  Timing per item is unchanged; Doodle Bluff adds 0.6 s per page turn. The 12-player caps stay. `pageOf()` in reveal.js.
- **Testing Flag row hidden from customers**: Settings shows "🚩 Flag button on phones" only on admin-linked screens or
  with `?flag`; a customer TV that had it on no longer shows the flag button.
- **Ties**: tied players get the same place on their phones (the game's own "You came #2" and the place badge, which now
  says "Tied 1st"); no victory pose for a shared first. Nobody pulled ahead: phones say "A dead heat!" / "Everyone
  finished level."; nobody scored at all: the TV says "Nobody scored this time" on grey steps and phones say so too.
- **Phone screens that scrolled on a 360×740 phone**: on short phones (≤820 tall) answers, the buzzer, the hold-to-see
  card, the drawing pad (colours on one row, canvas sized to the screen), Mix-Up Monster's naming picture, Don't Say It's
  card and the cheer row are tighter; "Aim at" stays on one line and slides sideways. Werewolf ghosts: names two to a row
  and a small role card. Sweep (`PHONE=360x740 node tools/sweep.mjs …`, new PHONE setting) before → after: Mix-Up
  Monster 3 → 0, Million Ladder 3 → 0, Trivia 1 → 0, Hearts, Spin & Solve, Blackjack, Imposter, Noise Complaint,
  Trapdoor, Don't Say It 1–2 → 0. Doodle Dash, Line Up and Bomb Squad showed none in this run either. Werewolf's day
  screen for a ghost was re-checked after the change only by code, not by the sweep.
- **Bingo**: Numbers or Pictures is a lobby option ("Cards"), like Word Storm's Grid; the game starts calling straight
  after the how-to. (The old pick-on-the-TV screen stays only for tests that set up without options.)
- **Settings in three even columns**: Sound + Screen (Room code and Selfie characters moved there) | Games (the old Pace
  rows plus Twist of the night and Odd Sock) | Room. Seen at 960×540 and 1280×720: three equal columns.
- Checked: all tests (a new Doodle Bluff paging test); the three paged reveals drawn at 1280×720 with 12/12/10 players;
  Settings with and without `?flag`. Not checked: a real TV, real phones (the sweep's phone is Chrome at 360×740), sound.

## 2026-12-05 · Content: Ten Tower, Deep Cut, Fill in the Funny, Trivia levels, quiz fact-check (Tom's list from the polish review)
Done in a separate session from the merges and settings work; js/tv.js, js/play.js, css/app.css, js/packs.js and the
games being merged were not touched.
- **Ten Tower: 61 lists** (was 17; 44 new). Measured rankings (highest mountains, biggest lakes, smallest countries,
  biggest countries in Africa and South America, Canada's provinces by 2021 population and by area) were checked against
  two sources (Wikipedia's list pages plus Britannica, WorldAtlas, Statistics Canada or National Geographic). Dropped
  because sources disagreed: biggest islands (8th and 9th swap), EU countries by area, Canadian cities. Fixed sequences
  (elements 11–30, Greek and radio alphabets, number series, metric prefixes, Mohs scale, geological periods, Roman
  emperors, the Bible's first books, Olympic and World Cup hosts, UK and Canadian prime ministers from 1979, U.S.
  presidents) were checked against one reference page each. Lists only someone who grew up in the U.S. would know carry
  `us: true` (9), and `setup(..., { noUS: true })` leaves them out. Matching quirk: "George W. Bush" typed first is
  credited to the H. W. Bush floor (one letter apart); typing it again finds the right one.
- **Deep Cut: 82 prompts** (was 26; 56 new, ~11,000 accepted answers). The tiers are our own judgement of what comes
  to mind first, as before. The answers were written from knowledge and pruned for anything doubtful; they were NOT
  each checked against a source (too many). Worth a skim of the deepest tier by a person.
- **Fill in the Funny: 407 prompts** (was 162; 245 new, each with three bot answers). Repeats in the old list (4) are
  now dropped at load. Note: the prompts were pushed a few minutes before their bot answers, so for that window one test
  (extras: bot answers) failed on the live code; nothing a player sees depended on it.
- **Trivia Board levels.** Every clue now carries `lv` ('easy' | 'standard' | 'hard') and `us` (true/false). The 49 old
  categories are the Easy set; 14 U.S.-only clues in mixed categories were swapped for international ones (Celsius, the
  Swiss and Irish flags, Colosseum, Amundsen, tennis and golf, Christmas and Easter, candy floss…), leaving four
  U.S. categories marked (U.S. Geography, U.S. Presidents, U.S. States, Money) plus Body of Water. New: **20 Standard
  and 16 Hard categories** for adults (capitals, elements, literature, painting, composers, history, science, money,
  myths…), every clue checked against a second source (Wikipedia, one page per fact). Lobby option "Questions:
  Standard / Easy · family / Hard / Mixed"; **the default is now Standard** (was the family board). Setup also takes
  `opts.level`, `opts.noUS` (drops any category or final holding a `us` clue) and `opts.kidsMode` (easy). Finals marked too.
- **For the settings work (other session):** pass the US-content filter into game setup as `noUS: true` — Trivia and
  Ten Tower read it now; `js/games/ladder-bank.js` exports `US_ONLY` (16 questions) for Million Ladder / Gold Rush /
  Trapdoor to skip; Kids mode could pass `kidsMode: true` to Trivia.
- **Fact-check of the unchecked quiz items.** All 84 Million Ladder Hard and Expert questions (L4, L5) and the 42
  newer Tall Tales facts, one source page per fact. Reworded: Sweden's islands (now "its own 2013 count", the "most
  islands" claim is disputed), Angel Falls (tallest *uninterrupted*), starfish (no brain; they do have a blood-like
  fluid), Mpemba ("seems to"), berries (bananas first; avocados are berry or drupe by source), hummingbirds (not "the
  only" backward flyers; Trivia's final reworded too), M&M's (sold only to the military in WWII), lobster (colonial
  New England; the prison-law story is a myth), snails (dormant, not asleep). Kangaroo joey also accepts "lima bean".
- Checked: all 80 tests (new ones for Trivia levels/US marks and Ten Tower's filter); each new Ten Tower list finds every
  floor from its own answer; Deep Cut's own test over all 82 prompts. Not checked: on the real TV, the lobby option drawn
  on screen, how hard the Standard board feels to a real room, Deep Cut's deep tiers by a person.

## 2026-12-05 · Pack swaps, Color Clash removed, free Kids' corner (Tom's 15:30 picks, step 2 part 1)
- **Game Night**: Word Storm in, Fact or Fib out (now free). **Family Night**: Straight Face in, Color Clash out.
- **Color Clash removed from the product**: game file and its tests deleted, gone from the launcher, the game list,
  how-to text and the no-TV list. Its box, theme music and recorded lines are still in `art/` and `audio/` (unused).
- **Kids' corner (free)**: Freeze Dance, Color Hunt, Copy Cat, Memory Match on their own launcher row
  (`KIDS_CORNER` in packs.js). The paid Kids' Table now holds only Shake It and Doodle Dash and stays held back.
- Held packs after the moves: Mystery Night 5 (Two Truths and Last One Standing will merge away), Quiet Night 5, Kids'
  Table 2. Re-dealing them is Tom's call.
- Website: free count 14, games out today 32 (the page works these out; the plain-text fallbacks updated too).
- The server's pack list is unchanged (pack ids only), so no redeploy was needed.
- Checked: all tests; the launcher rows in the browser as a customer. Not checked: a real TV.

## 2026-12-05 · Clue Crew and One Word merged (Tom's 15:30 pick, step 2)
- One game, **Clue Crew** (id `crew`), built on One Word's engine (answer cards one at a time, held reveal, recorded
  lines with no names) with both games' secret words (about 290 once). The old Clue Crew rules file and One Word's file
  are gone; `test/crew.test.js` and `test/crew-e2e.mjs` are One Word's tests renamed. `REV = 2` so old phones refetch.
- Opening line now "Welcome to Clue Crew! Everyone is on the same team. Give one-word clues, but matching clues cancel
  out." Every sentence was already recorded; no new clips.
- Quiet Night is down to 4: Mind Meld, Clue Crew, Letter Lists, Yes No Maybe.
- Checked: all tests; Clue Crew played through clue, guess and result in the browser with bots. Not checked: a real TV.
  `test/crew-e2e.mjs` needs an admin-linked screen to see the held pack (it fails to find the card as a customer).

## 2026-12-05 · Room Meter is a round in Show of Hands (Tom's 15:30 pick, step 2)
- Each set of three in Show of Hands now runs Face-off, then the middle round (Hot Take, then **Room Meter**, then Would
  You Rather), then Most Likely To; still 9 rounds. Room Meter round: every phone answers yes or no about themselves
  ("Is this you?", nobody sees it), then guesses what share of the room said yes in five bands. Right band +100, one
  band off +50 (last round doubles as before). The TV fills a bar to the real share and shows how many guessed each
  band. Who said yes is never shown; the Odd Sock skips this round.
- Lines: "Room Meter! Answer honestly. Nobody sees your answer. Is this you? People who … Yes or no." All 90 questions'
  sentences were already recorded; the reveal says "So close!" or "Way off!" (recorded). No new clips.
- Room Meter's own game is gone (its 90 questions live in `js/games/meter-bank.js`). Hot Takes is down to 5.
- Checked: all tests (a new Room Meter round test: 75% yes, the right band and half points, no names in the view);
  the vote and reveal screens on the TV at 1280×720 and the guess screen on a 360×740 phone. Not checked: a real TV.
## 2026-12-05 · Hue Knew?: 49 more pictures (Tom: "More Hue Knew")
- **31 new drawings** (59 in all) for the mix-the-color rounds, our own flat cartoon art with three named parts each:
  tulip, lollipop, backpack, crayon, bicycle, dog, truck, tent, castle, butterfly, present, mitten, paint can, couch,
  lamp, alarm clock, octopus, whale, crab, jellyfish, airplane, hot dog, burger, ice pop, headphones, sock, tractor,
  dinosaur, snake, toucan, teddy bear.
- **18 new "you know this one" pictures** (44 in all): lemon, ripe tomato, broccoli, the sun in a child's drawing, the
  inside of a watermelon, cucumber, ladybug, goldfish, fried-egg yolk, red apple, red fire hydrant, bar of gold, ketchup,
  sunflower petals, tiger's fur, swimming-pool water, ear of corn, red rose.
- A full 6-round game now goes about 10 games before a drawing repeats (was about 5). `REV` added to shade.js so phones
  holding the old copy fetch the new pictures.
- Checked: all tests; every new picture drawn in a headless browser with colors and with each kind of hidden part
  (contact sheet looked over). Not checked: on the real TV and phones; whether the "known" colors feel fair to a room.

## 2026-12-05 · Two Truths & a Lie is the last round of Who Said That? (Tom's 15:30 pick, step 2)
- Phones answer the two questions as before, plus one more question answered with a **lie**. After the who-said-it
  answers, the game ends on **Two Truths & a Lie**: up to five players in turn, their two real answers and their lie
  side by side (question above each), everyone else picks the lie on their phone. Spot it +100; the liar +50 for each
  person fooled. TRUE / LIE stamps with the pickers' characters on each card.
- Lines: "Which one is the lie?" and the other three openers were already recorded; the reveal says "Here it comes."
  (recorded). The title card says "Two Truths & a Lie". No new clips.
- An older phone that sends only two answers just sits out the last round. `REV` bumped.
- The Two Truths game itself is gone. Mystery Night is down to 4 (Imposter, Word Turf, Liar's Deck, Last One Standing).
- Checked: all tests; 200 bot games to the end; the lie round and its reveal on the TV at 1280×720 and the pick on a
  360×740 phone. Not checked: a real TV.

## 2026-12-05 · Million Ladder becomes Top Floor, with Last One Standing as a mode (Tom's picks, step 2)
- **Top Floor** (id still `ladder`): a tower climbed floor by floor for points (100 … 5,000 on floor 10), safe floors 3
  and 6, +10 per right answer to split ties. **Cross one out** replaces 50:50: removes one wrong answer, usable twice;
  Safety net and Double climb once each. The side panel is a tower (roof, lit windows on occupied floors, safe floors
  marked, "Lobby" at the foot). New box (TOP FLOOR, drawn tower emblem); the game's background uses it instead of the
  ladder-and-coins painting. All wording says floors and points, no money. The name needs the attorney's check.
- **Mode in the lobby**: "Climb the tower" or **"Last one standing"** (the old game's engine, `js/games/survive.js`,
  now only a mode; its own card is gone). Mystery Night is down to 3 (Imposter, Word Turf, Liar's Deck).
- Host: the old intro named Million Ladder and rungs, so it now says only "Everyone climbs at once. Not sure? Hold your
  spot." (recorded); the end says "That's the game." **New intro lines for Top Floor need a recording run (Tom's okay).**
- Checked: all tests (Cross one out twice, the floor scores, 40 bot games of the Last one standing mode to the end);
  the tower drawn at 1280×720; the box. Not checked: a real TV.

## 2026-12-05 · Memory Match rebuilt so everyone plays at once (Tom's 15:30 pick, step 2)
- The TV shows the animal cards face up for 6 seconds ("Look closely!"), then every phone gets the same cards face
  down and everyone finds pairs on their own phone at the same time (75 s). The TV shows the race: each player's
  character and a bar of pairs found; 🏆 for the first to clear. Two rounds (6 pairs, then 8; Short: one round). A pair
  is a point, clearing first is two more. Nobody waits for a turn any more.
- Host: "Let's play Memory Match! Find two animals that are the same.", "Go!", "Time's up!", "Every pair is found!
  What a memory!" (all recorded). It is in the free Kids' corner.
- Checked: all tests (two phones flipping at once on their own boards, the first-to-clear bonus, no pictures leaking);
  a browser run with bots through look, play and result at 360×740, no scrolling. Not checked: real phones with kids.

## 2026-12-05 · Pull It Off runs all night behind the other games (Tom's 15:30 pick, step 2)
- Starting Pull It Off from its card no longer opens a 15-minute screen: it switches secret missions **on for the
  night** and goes back to the launcher ("🕵️ Secret missions are on for the night"). Every phone, in the lobby and in
  any game, gets a 🕵️ button (above How to play) with its three missions (Done / Swap) and a badge when someone claims
  one; the sheet has "Foul! I saw that" for open claims. The TV shows claims and results in a small box in the corner
  for a few seconds. Latecomers get missions when they join. The launcher shows "🕵️ Missions on · End them"; ending (or
  tapping the card again) names the top agent. Points stay in the side game (not in each game's scores).
- No voice for the side game yet (it plays a pop, a ding or a groan); its lines would need recording.
- Checked: all tests; in the browser with three phones: missions on, a claim from one phone shows on the TV and pings
  the others, the button stays during a Show of Hands game, points counted, no errors. Not checked: a real TV/phones
  over a whole evening.

## 2026-12-05 · Crowd Says moved away from the TV show (Tom's 16:03/16:10 picks: poll bars, Nope stamp, two misses)
- **Two misses**, then the other team may steal (was three strikes). The host no longer says "Strike one"; the steal
  line is "Team Moon, put your heads together. One guess to steal the points." (recorded).
- **Poll bars**: the board is one column of bars, each as long as its share of the top answer. Hidden bars show their
  length (dashed, numbered, "?"), so the length is a hint; a found answer fills its bar in gold with its points.
- **NOPE stamp**: a miss stamps NOPE across the guess card (no red X); the two miss marks under the board say NOPE.
- How-to text updated. Checked: all tests; the board and the stamp drawn at 1280×720. Not checked: a real TV.

## 2026-12-05 · Spin & Solve: light chase, free half-pay vowels, five dealt final letters (Tom's picks)
- **Light chase replaces the wheel**: 16 value tiles in a loop beside the board (down one column, up the other); the
  spinner swipes sideways on the phone, the light starts where it last stopped, runs round two or three times (a harder
  swipe, one more lap), slows and stops; the tile it stops on is for everybody. One tile lit at a time; a soft click per
  step. The phone's pad shows a little row of tiles. New box (a row of tiles with one lit, no wheel) and the game's
  background uses it. No wheel words left on the TV, phones or how-to.
- **Vowels**: free, pay half the tile for each one (125 each when only vowels are left). No more buying.
- **Final round**: after the bets, each player is dealt five random letters of their own (four consonants and a
  vowel), shown only on their phone; nothing is given to everyone (no six given letters). A "Got it" moves on.
- Host: lines that named the wheel or six given letters now stop before that sentence ("Here is the puzzle.", "Every
  consonant is up."). **A line about the five dealt letters and the light chase would need a recording run.**
- Checked: all tests (the light lands on the tile it pays, half-pay vowels, the deal); the chase, the call screen and
  the spinner's phone drawn in the browser. Not checked: a real TV, the click sound by ear, the swipe on real phones.
- Crowd Says box redrawn (poll bars and the NOPE stamp; the studio host painting is gone); its game background uses it.

## 2026-12-05 · Pick a Case: safes and an appraiser (Tom's 16:10 pick)
- Numbered **safes** instead of cases (steel safes with a dial; yours in gold), "safe" in every TV, phone and how-to
  line. The offer is a **written note the appraiser slides across** (no phone ringing); the title card says "The
  Appraisal". The value list is plain (no blue/gold columns). New box (three safes and a written offer).
- Host: the lines about cases, the buyer and the phone are silent now; only "Welcome to Pick a Case!" and the deal
  lines play. **Lines about safes and the appraiser need a recording run.** The game's name still says "Case": a rename
  is Tom's call (and the attorney's).
- Checked: all tests; the offer screen at 1280×720. Not checked: a real TV.

## 2026-12-05 · Word Turf light changes (Tom's 16:10 pick)
- The TV's team cards said "Spymaster": now "Captain" everywhere. **The trap word costs a turn** instead of the game:
  the turn ends and that team sits out its next turn ("🕳️ The trap! … loses a turn"; host: "Oh no, the trap!",
  recorded). How-to and walkthrough text updated (the walkthrough sentence about the trap would need a new clip).
- Own colours: Sun cards gold, Moon cards violet (no red/blue), the trap a dark teal pit with 🕳️ (no skull). Moon's
  team colour is a lighter violet everywhere.
- Checked: all tests. Not checked: a real TV.

## 2026-12-05 · The smaller look-alike changes (accepted as proposed, Tom 16:10)
- **Trivia Board**: our own point steps, 150 / 300 / 450 / 600 (was 100–400), and our own names: the hidden bet tile
  is the **Hot Tile** and the final is **Last Call** (TV, phones, how-to). The two host lines that named them are
  silent until a recording run.
- **Trapdoor**: already keeps coins and four doors on every question; nothing to change (comment updated).
- **Don't Say It**: cards show three forbidden words; before each turn the other team **bans one word of their own**
  for the whole turn (typed on their phones while the turn gets ready; first one in counts), shown on the clue-giver's
  card as "(their ban)" and on the TV. Four in all, never five. A slip plays a stamp, no buzzer.
- **Mind Meld**: scores by distance (10 for dead on, one less for every 2 off, nothing past 20) instead of 4-3-2
  bands; the reveal shows one glow fading from the target instead of numbered bands. A mind meld is everyone on 6+.
- Checked: all tests (updated for the new numbers). Not checked: a real TV.

### 5 Dec, evening: sweep after the merges and look-alike changes
- Re-swept the changed games at TV size and on a 360×740 phone. Fixed: Pick a Case owner names cut short on the safes (dial moved to the corner, names shortened with "…"); a sold safe now wears a red "Sold" tag instead of " · sold" after the name; Top Floor's phone no longer scrolls (shorter header line "Q1 · Warm-up · Floor 0 · 0 pts", lifelines on one row, tighter answers on short phones) and a wrong pick now shows ✗ in red instead of a ✓.
- Left as is: Don't Say It "Got it!" card and Mind Meld's reveal card sit over the board on purpose; Agents' 5×5 grid still scrolls a little on a small phone at guess/over (as before).
- Checked: all tests; sweep clean on Top Floor and Pick a Case. Not seen on a real TV or phone.

### 5 Dec, evening: step 3 settings, Crack the Safe, Quick games (Tom: "Yes and do step 3", "Ok with 24a", "Yes rename pick a case")
- **Volume levels**: Narrator, Music and Sound effects rows in Settings now step Full → Medium → Low → Off (Full is the old loudness; levels only turn down). Kept per TV (`pg-vol`, js/ui.js `vol`/`setVol`); applied to host clips, effects, synth tones, music loops and themes (`relevel()` in sfx.js).
- **Less motion** (Settings → Screen): `body.calm` on the TV and every phone (`_calm` in the view). Every CSS animation and transition finishes in 1 ms, so things still appear and land but don't move; backdrop and snow off; confetti, fireworks, balloons, aimed reactions, the twist flight and score-row slides skipped. The podium ceremony still runs (only the device's own reduced-motion setting skips it, as before).
- **No timers**: the old "Relaxed timers" row is now **Timers: Normal / Relaxed / Off**. Off holds the first clock of each answering screen (an hour out, clocks hidden on TV and phones, a small "No timers · Next moves on" tag top right); the screen moves on when everyone has answered or on Next. Games where the clock is the game keep theirs (`CLOCK_GAMES` in js/tv.js: A to Boom, Freeze Dance, Salad Bowl, Don't Say It, Charades, Trivia buzzers, Crowd Says, Spin & Solve and others), and clue-giver turns.
- **U.S. questions: Included / Left out** (Settings → Games) passes `noUS` to every game: Trivia and Ten Tower (already), and now Top Floor (both modes), Gold Rush and Trapdoor skip `US_ONLY` questions (`usOk`/`usIdx` in ladder-bank.js). Pin Drop, Line Up and Estimate & Bet still have no U.S. marks. New test/usfilter.test.js.
- **Spin & Solve is now Light It Up** (Tom, 17:59; id stays `spin`; new box lettering; "Bonus wedge" became "Bonus tile"; welcome and winner lines name the new game).
- **Pick a Case is now Crack the Safe** (id stays `cases`; new box lettering). Narration no longer names the game in its welcome line; "That's the end of Crack the Safe!" is new.
- **Quick games shelf** (free): Rock Paper Showdown and Inner Clock (Inner Clock left Hot Takes). The website counts real games only: 9 free (plus quick games and a Kids' corner), 27 out now.
- New host lines written for the step 2 changes: Top Floor welcome, Crack the Safe's safes, appraiser offers and finale, Spin & Solve's five dealt letters.
- Small review items: "doubled down, with nothing to lose" instead of "lost 0" (#43); the site no longer flashes "Buying opens soon" before its script runs (#44).
- Checked: all tests; Settings drawn at 960×540; in the browser, No timers held Fact or Fib's question for 65 s with one idle phone (clocks hidden on TV and phone), moved on at Next, and moved on by itself once everyone answered; Less motion on TV and phone. Not seen on a real TV or phone; volume levels not heard.
- **Audience in five more games** (review item 31, Tom: "Let's do 30&31"): Gold Rush and Haunted Quiz answer along (own score, "Audience: 3 of 4 right"); Silly Story, Mix-Up Monster and Draw What I Say let the audience vote, their favorite counting as one more vote. Now in 22 games. test/audience-more.test.js covers them (and now checks audience prompts before the bots answer).
- **Theme tunes (review item 30)**: written for 41 more games in audio/THEMES.json (all but Freeze Dance, Copy Cat and Noise Complaint, which keep their own sound, Werewolf and Quick Night, which keep the night ambience, and the Pull It Off side game). Not recorded: about 1,300 ElevenLabs credits a take, so roughly 53,000 for one take each; waits on credits (Tom's purchase).

### 5 Dec, about 18:50: content recording, themes, more review fixes (Tom: "do the themes and the other lines from content batch… continue with the remainder of fixes. I added more elevenlabs credits")
- Recorded: the 590 read-aloud content lines (20,447 credits, none failed) and 35 of the 41 new theme tunes (one take each). The account then ran out (398 credits left): **Straight Face, Don't Say It, Top Spot, Ten Tower, Trapdoor and Yes, No, Maybe still have no theme** (about 7,900 credits). Not heard by ear.
- **One "already asked" memory** across Top Floor (both modes), Gold Rush and Trapdoor (review #13): the TV keeps the last 300 questions any of them asked (`pg-asked`) and passes them as `opts.asked`; each game puts them at the back of its deck (Trapdoor skips them). Tested in test/usfilter.test.js.
- **Host talks more** (review #41): Hearts has a line on most tricks ("Hearts are broken!", "That one hurts.", "A clean trick."); Noise Complaint comments on each reveal; Mystery Manor nudges a minute before each act ends. No names in any of them; they wait for a recording run.
- **Estimate & Bet** (review #11): 27 harder questions (Hastings, UN members, speed of light, Beethoven's symphonies…), the planets one gone; its 17 U.S.-only questions are marked and skipped with "U.S. questions: Left out" (#12). **Pin Drop**'s world map keeps only 16 world-famous U.S. places with the filter on (a third of the world list is American); **Line Up** drops its U.S.-history set.
- **Werewolf ghost screen** on a 360×740 phone: the role card is a slim "Hold to see your role" bar for ghosts, so the screen fits with 8 players (was 935 px tall).
- Trapdoor's walkthrough (review #40): re-measured the game's own screens on a 6× slowed computer: 47–60 frames a second in placing and dropping (the review saw 25–36 in the walkthrough). The walkthrough itself didn't come up in the scripted run, so it is not re-measured.
- Caption This pictures (#8): not done. A test picture from Canva came back as a small preview in a different (3D) style; full-size files need exporting through Canva and downloading in Chrome. Left for a session with Chrome.
- Checked: all tests. Not seen on a real TV or phone.
- 18:40, after Tom added credits: the last 6 themes (Straight Face, Don't Say It, Top Spot, Ten Tower, Trapdoor, Yes No Maybe) and 72 new host lines (Hearts tricks, Noise Complaint reveals, Mystery Manor nudges, Estimate & Bet questions; 2,161 credits) recorded, none failed. Every game except Freeze Dance, Copy Cat, Noise Complaint, Werewolf/Quick Night and the side game now has a theme. Not heard by ear.
- 19:00 (Tom: "do all the small items"): **quiz bank grown** to 337 questions (was 244): L1 85, L2 91, L3 54, L4 62, L5 45 (93 new questions, none U.S.-only, checked for duplicates and four distinct answers). **tvapp/STORE.md** listing draft updated (3 to 12 players, new settings, free shelves; note to paste it and retake the screenshots after 1.0.12 is approved). **Trapdoor's walkthrough re-measured** on a 6× slowed computer with a phone in the room: 49–60 frames a second through the whole walkthrough (the review saw 25–36), so no change needed; the how-to screen after it 34–41.

### 5 Dec, about 20:15: flags 127–131 (Word Storm, Light It Up) and a phone-screen review (Tom: "review the most recent flags and fix where appropriate"; "how are all the user views on the phones?")
- **Flag 127, Word Storm wall too fast**: one word per beat again, slower: 0.85–1.0 s for short words, 1.1 s for 5 letters, up to 1.9 s for 8+. About 15 s for 12 words, 28 s for 25, 49 s for 45. Only a haul over 75 s lands its short shared words a few at a time. (`DELAY`, `CAP` in js/games/grid.js; REV bumped.)
- **Flags 128/129, Light It Up reveal**: three causes, all fixed.
  - Scores landed 2.6 s into the reveal whatever its length (the shared score hold only knew `data-beat` reveals). A reveal can now say how long it runs with `data-scorewait="<ms>"` (js/tv.js `holdScores`); Light It Up sets it to the end of its last call. Measured before: totals at 2.9 s of a 9–18 s reveal; after: at the end.
  - Any redraw during the reveal (someone reacts, a phone drops, a lock-in changes) hid the remaining call cards (`#app.redraw .scall` rule) and could replay the letters. Every delay in the reveal now counts from when it began (`s.revAt`, `gone` in renderTV), the rule is gone, and `[data-owntime]` tells the shell's redraw settle to leave those animations alone. Checked by forcing a redraw 3 s into a reveal: cards, tiles and money carried on.
  - The result lines under the board showed everyone's outcome at once at the start; each now appears as its own call is settled. The chips keep their order until the next turn.
- **Flag 130, this puzzle and total**: each chip shows total money (big) and "this puzzle" under it; in a reveal the puzzle line swaps to the new amount when the letters are done.
- **Flag 131, the final's letters** (Tom's design: same five for everyone, then pick a few): five random letters (four consonants and a vowel) turn over on the TV for everyone; each player then picks **three more, any letters**, on their own phone (tap to choose, tap again to take back, "Lock in A B C"); they fill in only on that phone. 30 s to pick; out of time: what was tapped counts, topped up with common letters. Replaces the five dealt letters each. The two recorded final lines still fit ("Everyone gets five free letters…", "Your letters are on your phone"). How-to text updated (its final sentence has no clip). This is a step back toward shared-letters-then-picks; random letters and three of any kind are the difference from the TV show. For the attorney's list.
- Also in Light It Up: the bet buttons Nothing / Half / All in sit on one row on phones; the solve box placeholder fits ("Type the answer"); the five letters fit on one line on the TV.
- **Phone header and the notch**: the iPhone app draws under the notch and Dynamic Island. The in-game header (⋯ menu, game name, room chip) and the lobby header did not move down for it, while the time-left clock did, so in the app the clock sat on the "Your move" bar and the header sat beside or behind the notch. All of it now starts below the notch (css, last block). Seen in a browser with the notch's numbers put in; **not seen on a real iPhone**.
- "Aim at" chips on waiting screens: 36 px tall (were 27).
- The rest of the phone review (thumb reach, the lobby's order, drawing tools) is in the chat for Tom to pick from; nothing else changed.
- Checked: all 78 tests; Light It Up played in the browser through two reveals with a forced redraw, then the whole final from a phone; the notch header at 393×852 with and without the notch's numbers. Not checked: a real TV or phone, sound. test/spin-final-e2e.mjs still drives an older final and was not updated.

## 5 Dec 2026, about 20:40: three new website pages (Tom: "Do 1&2" after looking at Ottie Games, Luna, Volley and others)
- **`site/far-away.html`** "Play with people in another house": the steps for what the game already does (join by code, 📺 Show TV on the phone, or `watch.html` on a laptop; a video call for voices; the four same-room games). Linked from the home page's Far-away family card, a new FAQ entry and the footer.
- **`site/holiday.html`** "Party games for a full house": a lineup from games that exist today (Show of Hands, Fill in the Funny, Kids' corner, Bingo, Crowd Says, Werewolf, A to Boom), the winter touches, far-away family, and the weekend pass / Party Pass line (inside `data-shop`, so hidden in store apps). Names Christmas gatherings and New Year's Eve as occasions only. The home page shows a link to it during the holiday season (`[data-season]`, js/season.js).
- **`site/compare.html`** "Party games for the TV, compared": a five-row table (cost, what runs it, joining, games, players) against other kinds of TV party games (names since removed), with "pick this one if…" cards that say where the others are better. Facts about the others are from their own sites and news as of 5 Dec, kept general, with a dated note and a not-connected line. No logos, no prices for the others. **For the attorney's list** (naming other companies' products).
- Footer: Far-away family, Holiday party, Compare. `sitemap.xml` added and named in robots.txt. Live numbers (free count, games out, prices) filled by site.js on these pages.
- Checked: all three pages plus home and FAQ in a browser at 1280 and 390 wide: no sideways scroll, no console errors, numbers filled, footer links present. 77 of 78 tests pass; **`test/spin.test.js` fails about 1 run in 6 with or without this change** (line 90: a bot on a fresh Light It Up setup sometimes returns no move); not looked into further. Not checked: far-away play on real devices in two houses (the page describes the code as written; the "runs a moment behind" line is from how the picture is sent, not measured).
- Research notes: project docs `claude/10-competitors-2026-12-05.md` and the Ottie section of `claude/06-ideas-from-other-games.md`.
### 5 Dec, about 21:45: phone screens, one set of rules for every game (Tom: "Do all these changes. Would like to have same design principles across all.")
All five picks from the phone review, built in the phone shell (js/play.js, the last block of css/app.css) so every game follows them. Written up as rules 11–16 in DESIGN.md ("Phone screens").
- **Read at the top, tap at the bottom** (`fitReach`, `.reachgap`): the card fills the screen; a gap opens above the first thing that can be tapped, so buttons, answer lists, keyboards, drawing pads and the reactions row sit in thumb reach. Pin Drop's map grows to fill the room instead (`.pdpad`; any element marked `data-grow`). Keyboard up: the screen stays compact. Recomputed when the card's content or the screen size changes.
- **Nothing floats over the game**: the floating "How to play" button is gone; it is the first thing in the ⋯ menu (and still opens by itself the first time a phone plays a game; the sheet says where to find it). The host's crown, the testers' flag and the side-game button sit on a bar of their own (`#hostbar`), so nothing scrolls under them half-covered. A phone with none of them has no bar and 50 px more room.
- **One message per screen** (`polish`): the bar's second line is dropped when the screen already says the same thing (Werewolf night); a screen whose own heading says "Watch the TV" gets the calm bar even when hearts can be tapped (Tall Tales).
- **Lobby**: character first, then who is here, then the survey and extras; the remote player's "Start the game" stays at the bottom of the screen. Survey Send and Skip on one row.
- **Drawing tools** (all five drawing games share one pad): color keys 75×42 in two rows of four (one row of eight on phones under 740 px tall), brush sizes and Undo/Clear 44 px.
- Fixed on the way: test/spin.test.js had two checks that failed by chance (a puzzle with punctuation; a bot check added at 20:15 that depended on whose turn it was). 40 runs in a row pass now.
- Checked: all 78 tests; every game (66) swept in a browser with a small phone for errors and scrolling screens: no errors. At 360×740 three screens scroll (Word Turf guess, Hue Knew? reveal, a Werewolf ghost's day; all three did before). At 375×667 (iPhone SE) about 15 more screens run 10–60 px long depending on the question's length; they did before too (Blackjack measured 695 px before, 724 after with different cards). Looked at in pictures at 390×844: Trivia, Sketch Telephone, Pin Drop, Line Up, Tall Tales, Werewolf, Fill in the Funny, the lobby, the ⋯ menu, a host phone and an ordinary player's phone.
- Not checked: a real phone (thumb reach, the keyboard coming up, the notch), the iPhone app, a phone turned sideways.

## 5 Dec 2026, about 21:00: two players (Tom chose option 3: website filter, a TV shelf, and a ready-made night)
- **`FOR_TWO`** (js/games/index.js): ten games picked by hand as good head to head: GOAT Toss, Trivia Board, Light It Up, Word Storm, Pin Drop, Hue Knew?, Brain Teasers, Fact or Fib, Go Fish, Blackjack. Not everything that allows two (Bingo and Crowd Says are left out).
- **TV: "👥 Just the two of us" row** at the top of the launcher while exactly two players are in the room. When the second player joins and the highlighted game needs more people, the highlight moves to that row's first game once; after that the remote roams freely. The row goes away when a third joins.
- **Night for Two** (💞, second card in Ready-made nights): GOAT Toss → Fact or Fib → Trivia Board, best of three. The night bar shows games won; after the last game the TV says who took it ("takes Night for Two, 2 to 1") or "All square". Named "Night for Two" instead of "Date night" so it also fits a parent and child or two friends (Claude's call; easy to change). Trivia Board is in the Game Night pack, so a screen without it uses its free try.
- **Host lines written, not recorded** (silent until Tom okays the recording): `twoStart` ×3, `twoWin` ×3, `twoTie` ×2 in js/quips.js.
- **Website:** a "Two players" filter on the Games page (`games.html?pack=two`).
- `test/spin.test.js` failed at random (a fixed seat asked for the first bot move; an apostrophe on the dark final board counted as a letter). Another session fixed the same test at the same time; its version is the one kept.
- Checked: all 78 tests; in the browser, the row appears at two players and not at one or three, the highlight moves once and stays where the remote puts it; Night for Two started from its card, the first game played through with the count on the bar, and a last game from 1–1 ended with the winner announced; the website filter lists the ten games. Not checked: a real TV and phones; the middle game inside a full night; the tie ending; sound.

## 2026-12-05 · New prices, held packs re-dealt, Shake It grows up (Tom: "Ok go with your new recs")
- **Prices** (replacing 29 Nov): pack **$11.99**, launch bundle **$29.99**, Party Pass **$39.99 a year with the first
  year $29.99** (launch offer), weekend pass $4.99. `PRICES` in js/packs.js (new `passYearFirst`), pricing page, account
  page, TV unlock screen, holiday page; terms now say a first-year offer applies to the first year only (updated date).
  Server: `supabase/functions/party` charges 1199 / 2999 / 3999 / 499; the yearly pass gets a one-time Stripe coupon
  `cc-first-1000` (made on first use, `duration: once`), so its first invoice is $29.99. Promotion codes can't be combined
  with it in Checkout, so the pass checkout no longer offers a promo-code box (packs and bundle still do).
  `party-ops` revenue figures use list prices, so they overstate a first-year pass by $10 and older $9.99 sales by $2.
- **Held packs re-dealt** (Kids' Table and Hot Takes closed): Mystery Night = Imposter, Secret Agents, Liar's Deck, Split
  the Room, Dares, Doodle Dash; Quiet Night = Mind Meld, Clue Crew, Letter Lists, Yes No Maybe, Silly Story, Top Spot;
  **Shake It moves to Wild Night (7 games)**. Five held packs, 31 games. Server pack lists updated (`wild` added, `kids`
  and `hottakes` gone; no purchases or codes used them). Website "Five more packs" headings.
- **Shake It: three new events and Duels** (Tom: "not just a kids game"). `REV` bumped.
  - **Long Drive** 🏌️: swing the phone like a club; peak force = distance (80–320 yd), the sideways share of the swing =
    aim; past 0.55 it lands in the rough at 60%. No sensor: tap a swinging power bar. TV shows every ball on a fairway.
  - **Steady Pour** 🥤: tip the phone forward like a bottle (orientation beta), it pours in glugs; stop on the line
    (60–85%); over 100% spills and ranks last. No sensor: hold to pour. TV shows everyone's glass filling live.
    Server caps filling at 0.5 a second and a glass never empties.
  - **Poker Face** 😐: phone on your chest, three awkward questions (15 in the list, one every 5 s), least movement wins.
  - A game is now Shake Race plus five of the seven others (one of Statue / Waiter / Poker Face).
  - **Duels** (lobby option Format): pairs each event, winner +200, bye +100, losers watch; last one standing +500 and
    the game ends. Needs 3+ players (2 play the normal way). Extra events are added if no champion yet.
  - How-to text updated. **New host lines (event intros, the 15 Poker Face questions, duel welcome/finish) are
    unrecorded and silent** until a recording run.
- Checked: all tests (new ones for each event and duels); TV screens at 1280×720 (fairway with 6 balls, glasses, Poker
  Face question, duel pairs and results) and the phone pour and swing screens at 390 wide, rendered from the game module.
  **Not checked:** real phones (swing power and aim, pour angle on iPhone vs Android), the Stripe coupon on a real
  checkout, the full TV shell (Shake It is in a held pack, so it needs an admin-linked screen).
- Deployed: `party` function v11 (new prices, coupon, pack list). **Not redeployed: `party-ops`** (admin page): the repo
  has the new pack list and prices, the live one still lists Kids' Table/Hot Takes and old prices for its figures.
  Deploy it with the next admin-page change.

## 2026-12-05 · Game cards on the phone site cropped the boxes; "A TO" read as "ATO" (Tom, screenshot)
- **Site game cards**: the `<img>` height attribute (300) beat the CSS 4:3 ratio, so on a phone (cards 167 px wide) each
  box picture was a tall crop: "COUCH" cut to "OUCH", the box edges gone. Now `height:auto`, and on phones the picture is
  square (trims the empty sides, keeps the whole box). Seen at 390 wide.
- **A to Boom box**: the small line had almost no gap between "A" and "TO". `tools/boxcover.html` now adds word spacing
  to every small line; only `potato` was re-drawn (art/potato.jpg and its thumb). Other boxes pick it up when next drawn.
### 5 Dec, about 23:15: every game's phone screens looked at; a "give way before scrolling" rule (Tom: "Go")
Follow-up to the 21:45 entry: the 58 games not yet looked at were played in a browser with one phone and bots, and every step's phone picture looked at (390×844 with the notch's numbers in). The tool is now in the repo: `node tools/phoneshots.mjs <outdir> <id...>`.
- **New shared rule (DESIGN.md rule 17)**: a screen that would run past the bottom tightens in steps before it scrolls (`fitReach` adds `.tight` / `.tighter` / `.tightest` to the card): closer spacing, shorter buttons, a smaller picture and one row of color keys; then no standing and no "Aim at" row; then no cheer row. This fixed, without per-game work: Word Turf's guess grid, Trivia's "Out on this one", a Werewolf ghost's day, Caption This's vote, Liar's Deck's and Straight Face's call lists, Draw What I Say's and Mix-Up Monster's drawing screens.
- **Every in-game button is at least 44 px tall** (`.btn`, including `.btn.small`: Going Once "I'm out", A to Boom "Doesn't fit" were 34); choices in a `.row` share the width (House Divided's YES / NO were two small pills); Trapdoor's − and All are 44 px.
- Nothing else needed a per-game change: card hands (Hearts, Liar's Deck, Blackjack), grids (Word Storm, Bingo, Memory Match), sliders (Mind Meld, Hue Knew?), the buzzer, tilt and shake screens and hold-to-see cards all sit in the bottom half with the prompt at the top.
- Checked: all 78 tests; all 66 games swept at 375×667 (the smallest phone) with no errors. Seven screens still scroll there, by 6 to 98 px (Word Turf guess 45, Going Once bid 34, Picture Charades turn 6, Draw What I Say 34, GOAT Toss 20, Mix-Up Monster 16, Hue Knew? reveal 98); about 17 did before. At 390×844 two still run long on the host's phone only, where the host bar takes 50 px: Estimate & Bet's bet list (30 px) and Line Up's order (22 px), measured before the last tightening and not re-measured.
- Not checked: a real phone, the iPhone app, sideways, games past their first minute (later rounds and end screens of long games), audience and spectator screens.

## 5 Dec 2026, about 22:30: content depth and correctness (launch-readiness run 3)
Counted how many standard games (six players) every question, prompt and word list lasts, grew the thin ones to ten games' worth, and fixed a shared cause that made lists repeat long before they ran out. Full table: project doc `claude/13-content-depth-2026-12-05.md`.
- **Shared cause: the TV forgot too soon.** `SEEN_CAP` in js/tv.js keeps what each game has shown; any game not listed kept only the last 30, so Estimate & Bet (110 questions) could repeat after 4 games, Deep Cut after 4, Ten Tower after 6, Show of Hands after 3. Every game with a list now has its own number (the list's size less one long full-room game). The merge also keeps the order last seen (`lastUniq`), so something shown again is forgotten last.
- **No memory at all, now added** (state key `seenIdx`, `usedCats`, `usedPrompts` or the carried `deck`): Haunted Quiz, Color Hunt, Mind Meld, Word Turf, Doodle Bluff, Letter Lists (also: no category twice in one game), Noise Complaint situations, Don't Say It (the deck carries on from the last game).
- **Show of Hands**: a Face-off and a Most Likely To no longer reuse each other's questions from recent games. **Trivia Board**: when fresh categories run short it takes the ones played longest ago instead of any at random; remembers 70.
- **Grown** (was → now): Trivia Board Standard categories 20 → 54 (136 new clues; a Standard board was 4 games); House Divided 47 → 125; Don't Say It 109 → 304; Picture Charades pictures 193 → 253 and tricky 36 → 215; Noise Complaint situations 60 → 150; Pull It Off missions 60 → 200; Mind Meld scales 52 → 90 (each with bot clues); Color Hunt 60 → 90; Most Likely To 48 → 80; Act Natural tasks 40 → 120; Word Turf words 208 → 262; Doodle Dash 160 → 245; Line Up 44 → 57; Haunted Quiz 74 → 86 (three repeated questions replaced); A to Boom categories 39 → 47; Letter Lists categories 72 → 120; Shake It's Poker Face questions 15 → 36; Brain Teasers emoji 44 → 78, anagrams 20 → 78, say-it-out-loud 20 → 50.
- **U.S. questions: Left out** now also covers Haunted Quiz (6 questions), Line Up (7 sets by name; the old check only caught titles containing "U.S.", so First president, Smallest state, the coin and dollar-bill sets and West to east slipped through) and Letter Lists ("A U.S. state"). Line Up's two identical coin sets: one replaced.
- **Fact check** of the quiz questions added since 1 Dec (95 in the shared quiz bank, 27 in Estimate & Bet): three changed. "Which planet has a day longer than its year?" listed Mercury as a wrong answer (its solar day is also longer than its year): now Saturn. "Which planet was reclassified as a dwarf planet in 2006?" listed Ceres (also made a dwarf planet that year): now Mercury and Uranus. "Which country has the largest number of active volcanoes?" is now "Which of these countries…" (by one common count the United States has more volcanoes). Checked on the web: Saturn's moon lead, the 100 m record holder, France's time zones, the volcano counts. The rest read against what is well established, not each looked up.
- **How-to text**: Memory Match still described taking turns (rebuilt 5 Dec as a race): rewritten. Show of Hands' how-to now mentions the Face-off. The rest read against today's rules: no other mismatch found.
- **Recording list rebuilt** (audio/SCRIPT.md, audio/record-list.csv): 843 lines have no clip, 30,747 characters, about 30,750 credits for one pass (the tool says allow a third more for retakes). Not started: waits for Tom's yes. Until then those lines are silent.
- New test/depth.test.js: list sizes against ten games, ten games in a row with nothing twice (Haunted Quiz, Color Hunt, Mind Meld, Word Turf, Trivia Board, Line Up with and without U.S. sets, Doodle Bluff), the U.S. filter in the three games, Show of Hands' shared list, Don't Say It's deck.
- Checked: all 79 tests; each changed game played 24 times in a row by bots in Node, each handed the last game's state, with U.S. questions left out, Long and Short (no errors; Word Turf and Memory Match can't be finished by that script, before or after). **Not checked: in a browser at all** (the session could not start the local server), a real TV or phone, sound. Not done: Caption This pictures (18, about 4 games; needs drawn art), Brain Teasers picture puzzles (26) and word pictures (36), Shake It and Going Once content.

## 5 Dec 2026, about 23:45: second depth pass, and the host was silent on whole boards (Tom: "Yes", then "add the additional depth per the findings… let's make all these improvements")
- **Recorded** (Tom's yes, 22:36): the 843 lines from the first pass, 30,747 credits, none failed. Not heard by ear.
- **More depth**: Trivia Board Hard categories 15 → 50 (140 new clues; an all-Hard board now lasts ten games); Pull It Off missions 200 → 300; Brain Teasers word pictures 36 → 87 and say-it-out-loud 50 → 80. test/depth.test.js covers them (ten Hard boards in a row, nothing twice).
- **Found: the recording list only ever played each game's default lobby choice.** `test/narration-script.mjs` set every game up with no options, and the manifest (`audio/manifest.json`) only names clips that are in the list. So anything said only under another choice was silent, recorded or not: Trivia's **Easy board (183 clues had clips on disk that the game no longer knew about)** and **Hard board (never recorded)**, Top Floor's Last one standing mode, Pin Drop's Europe and U.S. maps, picture Bingo. The script now also plays every choice of every lobby option (the plain game keeps its full 2,000 runs, each other choice gets 1,000).
- **Found: each rebuild dropped recorded lines by chance.** A line the bots happened not to say in a run fell out of the list and so out of the manifest (98 this time, 162 across today's two rebuilds). The script now keeps any line from the previous list that has a clip (`FRESH=1` rebuilds from nothing).
- **Manifest rebuilt in this commit** from the files on disk: 8,625 → 9,148 clips. 523 lines that were recorded but silent are back (Trivia Easy 270, Top Floor 87, Show of Hands 81, Crowd Says 19 and others) at no cost.
- **Waiting on Tom:** 669 lines have no clip, about 20,850 credits: Trivia 348 (the Hard board, old and new), Pin Drop's Europe and U.S. place names 189, Brain Teasers answers 81, picture Bingo calls 24, Top Floor 20, 7 others. Not started.
- Checked: all 79 tests; the list tool's own count. **Not checked: in a browser, on a TV or phone, by ear.** The new Hard clues are from well-established facts, not each looked up. Still not done: Caption This pictures (art), Brain Teasers picture puzzles (art), more Mystery Manor settings (a design job).

## 2026-12-06 · Play every game to the end: first batch of fixes (Tom: "Play every game to the end… fixes what is a fix and lists design choices")
New tool: `node tools/playthrough.mjs <outdir> <players|min|max> [ids]` plays a game from the lobby to the end screen and the next-game vote with real phones that play like bots, and keeps a picture of the TV and each phone at every step, with measurements (text off screen, phones that scroll, small or covered buttons, page errors, missing files, host lines with no recording). Env: `REAL` phones, `SET` settings, `OPT` game options, `INTRO=1`, `SIDE=1`.
First pass: every game at five players (two real phones, 390×844 and 375×667, with the walkthrough), full length, to the podium and beyond. Fixed from it:
- **No podium at all in Blackjack and Go Fish** (the shell only knew scores shown as chips along the bottom); **Crowd Says ended on a bare "Game Over"** with no team podium or final results (`meta.teamEnd`). Both now end like every other game (`endList`, `teamEnd` in js/tv.js).
- **Hearts ranked upside down** everywhere outside the game: the "Final scores" count-up put the loser on top, the end screen's podium showed the loser in first, the winner's phone said "4th of 4", and a made-up "Photo finish!" fired (`meta.lowWins`).
- **Hold to reveal**: when the picked player didn't hold the button, the game moved on anyway. Act Natural went to the next round, and to the podium, with the card never turned; every phone already showed the result underneath the button. The game's clocks now wait while the card is face down, the self-running Next waits for the reveal, and phones show "Watch the TV" until it has turned (Act Natural, Imposter, Inside Job, Werewolf, Crack the Safe, Going Once).
- **Comeback box** was offered during Going Once's and Crack the Safe's last reveal (their step is named "final…"), when no points are left to play for; and an unopened box stayed on the phone over the end screen. Now only in real final rounds, and gone at game over.
- **Ties** on the final results screen: two players tied for first stood on steps 1 and 2 (the big podium was right). Tied players share a step there too.
- **Podium**: the caption strip printed over "And the winner is…"; with three awards or a photo finish the heading ran off the top and the awards off the bottom. The podium starts below the captions, the awards sit closer, "Photo finish!" has a line of its own.
- **Word Turf**: the captain's phone still said the trap "loses the game" (it costs a turn since 5 Dec); the winning team got no night points.
- **Mystery Manor's last screen** was a stack of tiny lines (shared score-chip styles); now rows with faces, "2 votes against" and points.
- **Bracket Battle's prediction bracket** and **Point Taken's topic** were squeezed into a column seven characters wide: a style meant for the room-code box (`.big`) hit anything with that class. It now applies to the code box only.
- **Title cards on the lined-paper and squared-paper looks** (Tall Tales, Who Said That?, Pin Drop, Letter Lists, the drawing games): the per-game heading color is a pale tint made for dark panels and all but vanished on cream ("Two Truths & a Lie", "Fact 1"). They keep the look's own ink.
- Bingo on a short phone: the card gives way (shorter squares) so BINGO! stays on screen. Letter Lists' judging tabs are 44 px. Bomb Squad's host said "defused 1 bombs" (the new line "The squad defused 1 bomb." has no recording yet).
- Checked: all tests; each fix seen in a second play-through of the game it came from (Blackjack, Hearts, Act Natural, Crack the Safe, Mystery Manor, Pin Drop, Bracket Battle, Crowd Says), except Bingo's card, the Letter Lists tabs and the title-card ink, which are being checked in the full-room pass. Not checked: a real TV, a real phone, sound.
## 2026-12-05/06 · Launch-readiness run 2: everything around the games (Tom: "Everything around the games…")
Went through the product as a new customer in a private browser (computer and phone size, local server): every website
page, joining, audience and spectator, the launcher and Settings with arrow keys only, the free try, the lock screen,
"Link this screen", the account and pricing pages up to the hand-off to payment (server stood in for), and a browser
set up like a store app. Then every scripted browser test was brought up to date. Summary doc in the Project:
`claude/14-around-the-games-2026-12-06.md`.

**Fixed (shared code unless a game is named)**
- **Settings could not be used with a remote.** It opened with the focus on "Back to games", which is below the bottom
  of a 960×540 screen; Up did nothing, because the nearest control was "Test voice" inside the closed Testing tools
  line (newer Chrome gives hidden `<details>` content a box, so it won the search and then could not take focus); and
  every change sent the focus back to "Back to games". Now: `enableDpad` skips anything not really shown; Settings
  opens on its first row; a redraw keeps the focus on the control it was on (`render`, by `data-host`); Escape steps
  back a screen outside a game (same as the TV app's Back). (js/ui.js, js/tv.js)
- **Pin Drop: no Lock button on the first question.** A game that keeps its phone screen between updates
  (`patchPhone`: Pin Drop, Light It Up's solve box) stayed marked "listening" after the host finished, so its buttons
  stayed hidden; and the "Listen to the host" notice was wiped when the map loaded. Now the kept screen is redrawn
  when listening ends, and the notice is put back if a game fills its card late. (js/play.js)
- **Speed bonuses with stretched clocks.** Fact or Fib, Hue Knew?, Top Floor's Last one standing, Brain Teasers and Who
  Said That? pay a bonus by the share of the clock left, and that share was not capped. Relaxed timers made it 1.5; the
  listen-first hold a little more; **Timers: Off (an hour on the clock) made one right answer in Fact or Fib worth
  about 9,000 and a Brain Teaser about 72,000.** Capped at 1 in all five. New `test/speedcap.test.js`.
- **Phone host with no TV could start held-back games** (Gold Rush, Top Floor, Imposter, Line Up… and Blackjack inside
  a store app): its game list was every no-TV game. Now only no-TV games on this screen's menu (`noTvGames`).
- **Lock screen and "Link this screen" on a 960×540 TV**: the pack name was cut off the top and "Back to games" /
  "Close" off the bottom. Both fit now; the TV app's Back closes the link sheet; the arrows stay inside it.
- **End screen under a mouse**: on Werewolf's end screen the host bar (Pause, End game) woke on top of "All games",
  so the click never arrived. At game over the bar keeps only "Hide an answer", and its empty box no longer takes clicks.
- **Spectator screen (watch.html)**: a wrong code sat on "Finding room…" for good (now "No answer from XXXX" with
  Change code after 6 s); its clock kept counting while the TV's stood still (host explaining, or paused) and ran up
  to 25 s ahead (the TV now sends the time it is holding).
- **Phone joining**: a wrong code said so after 12 s, now 6; "Change code" left the old "name · code" chip over the
  form; a late joiner at the end screen was told the game "is in progress" (now "just finished").
- **Account page**: signing in ran its start-up twice at once (linked the TV twice; the second run could wipe "Your TV
  is linked…"); "Best value" tag sat on the "Get everything" heading.
- **A late timer threw an error on the TV** between rounds in the quiz games ("reading 'right'" of null: the
  all-right/all-wrong host remark read the round after it had been cleared).
- Wording and labels: Hearts "4 to 4 players" (site) / "4–4" (TV) → "4 players"; Salad Bowl's launcher card said
  "undefined min" (Salad Bowl 20, Imposter 15, Memory Match 5 minutes added: estimates from the rules, not timed);
  audience buttons in Fact or Fib said Fact / Fib while the TV says True / False; FAQ had "another house" twice.
- **Privacy page**: the Google Fonts line removed (fonts have come from our own site since 1 Dec; no page loads Google's
  any more); date 5 Dec. `tvapp/STORE.md`: three data-safety points to check at the next submission (selfie photos,
  typed answers kept without names, tester flags).

**Browser tests** (71 scripts; 31 passed before, the rest were stale). New shared `test/_setup.mjs`: `ownEverything`
(held packs on the launcher, nothing locked), `freshCustomer`, `setOption`, `pickGame` (knows Quick Night is a switch
on Werewolf's card), `listened` (waits for the host). Held-pack games now use `ownEverything`. Rewritten:
`spin-final-e2e` (bets, five dealt letters plus three of your own, the solve; it asserts now), `shop-e2e` (a new
customer's screen in a browser and in a store app), `dares-e2e` (Pull It Off as the all-night side game). Updated for
5 Dec changes: Bingo's lobby option, Top Floor's Last one standing (was `survive`), Clue Crew, Line Up's 1,500, Shake
It's counted shakes, the walkthrough before the rules, awards under Settings, the podium waiting for a press, Light It
Up, Show of Hands with the Room Meter round. Several scripts that only printed now pass or fail. New:
`around-e2e` (Settings with a remote, joining edge cases).
- **Checked:** all 79 unit tests; all 71 browser scripts in a final pass after the last code change (70 passed two at
  a time; `kit-e2e` needs about 13 minutes and was run by itself). Everything above seen in a browser at 960×540 or
  1280×720 and phones at 390×844.
- **Not checked:** a real TV or remote; a real phone; sound; the live site's sign-in email, Stripe's checkout page and
  the real server's answers (this session could not reach them: the account page was driven with a stand-in server);
  the installed store app. `test/e2e.mjs` and a few long scripts are sensitive to a busy machine: run them one at a time.
- **For Tom** (not changed): the Games page says "33 games" under Out now while the home page says 27 (the 33 counts
  quick games and the Kids' corner); home page "2 to 20 players" (Bingo takes 40, several games 1); with the remote on
  Settings the launcher shows two cream rings (the button in focus and the chosen game); the podium stays until
  someone presses a button; `party-ops` (admin page figures) still not redeployed with the new prices.
- 6 Dec, later: **"Final scores" with a full room** ran off the top and bottom (ten players in GOAT Toss); it now splits into two or three columns. Drawn for 10 and 20 players at 960×540. The play-through tool now adds its bots after the game is picked (before, a room was capped at the size of whichever game was highlighted, so "full room" runs had ten players), starts Werewolf's Quick Night, turns the side game on with `SIDE=1`, and takes a picture every 45 s of a step that never changes name (GOAT Toss).
## 6 Dec 2026, overnight: more pictures for Caption This (Tom, 5 Dec 19:05; scheduled run)
- **New pictures cap-19 onward**, drawn with Canva's image generator in the same gag-cartoon style as cap-13/14 (ink
  outlines, watercolor colour, no words), each looked at full size before it went in. Listed in `PICS` in
  js/games/caption.js with a one-line description. The game deals from its own shuffled deck, so nothing else changed.
- Download path changed from the 5 Dec one: Canva cools down after every call, so instead of making a design and
  exporting it, the generated picture is saved straight from its Canva media page in Tom's Chrome (1599×1205), then
  resized here to 1200 wide, JPEG under 300 KB. Half the Canva calls per picture.
- **Result: 39 new pictures, cap-19 to cap-57** (Caption This now has 57, about 13 games before one comes back).
  One scene dropped: the tiny dog walking a large man (both tries drew the man on all fours with the leash at his neck,
  wrong for a family game). Four came out with words or numbers on a second look and were redrawn once (goat's
  newspaper, wizard's clock and book, mosh-pit amplifiers) and the redraws kept. Small touch-ups by hand: a sparkle
  mark in a corner (cap-35), a signature-like squiggle (cap-49), lettering on two amp heads (cap-46) and on the
  conductor's score (cap-56), all painted out. Every picture 1200×904, 220–305 KB.
- Checked: each picture looked at full size and zoomed into anything that could be lettering; all tests.
  **Not checked: on the TV or a phone**, or how players caption them.
- 6 Dec, full-room pass (every game at its largest size; 42 of 64 played so far): **Bingo with more than 12 players** put three people who never won on the podium and gave everyone the night points (the shell read winners from the 12 score chips; the game now hands over everyone's bingos). **A game where nobody scored** no longer gives every player a win. **Show of Hands' Most Likely To** with 20 players drew 20 bars and shrank the screen to a strip: the eight most-voted names now. **Estimate & Bet's guesses** ran off the right edge at 20 players; they wrap. **Deep Cut's dig** shows faces only past eight players (names ran into each other). **The launcher's row of players** was cut mid-face with its "+10" off the screen in a full room; it is measured again once the faces have their size. Checked: all tests; "Final scores" drawn for 10 and 20. The others are being seen in the next play-throughs.

## 2026-12-06 · Run 4: the never-started titles on the real TV overnight, and two fixes from it (Tom: "Fix all issues")
- Run (5 Dec 22:08 to 6 Dec 03:20, no code changed): each title from the review's "never started on a real TV" list, as
  it stands after the merges, opened fresh in the test app on the onn 4K Pro (`tv.html?local=1&plainbots=1&nointro=1`),
  5 bots, up to 5 minutes, Next pressed every 7 s, through the Mac helper's request queue. Table of every game: project
  doc `claude/16-real-tv-overnight-2026-12-06.md`; raw results on the Mac in `.tvbridge/out/q*` and `.tvbridge/run4/`.
- 33 of 36 started and played; 30 reached the end screen (Bomb Squad, Go Fish, Hearts still mid-game). No page errors,
  no sound that failed to start, no missing files, no crash. First game screen ~2 s after Start. 42–58 fps.
  Bingo (left out of the apps) and Pull It Off (a side game now) can't be started there.
- **Fixed: the seat screen froze every time somebody joined.** The seat screen is taller than a 960×540 TV, so
  `fitScreen` (js/ui.js) searched for a scale: 16 full layouts, and it ran twice per change (the redraw, then a picture
  arriving). On the onn that was two stalls of about 1.3 s for every player who joined (seen as ~6 s of blocked timers
  in ui.js while the test added five bots; first written up, wrongly, as "the menu stalls after opening"). It now tries
  the scale the same screen had last time and only searches again if that no longer fits or there is clearly room to
  grow: 33 measurements per join down to 5, same scale as before (0.864 at 960×540).
- **Fixed: a player on fire dragged quiz games down** (Fact or Fib 41.9 fps on the TV, Estimate & Bet 45.8, Haunted
  Quiz 47.7). The 🔥 bobbed forever inside a face that carried a blurred glow (`filter:drop-shadow`), so the glow was
  redrawn every frame. In Smooth mode (`body.lite`) the glow is off and the flame stands still. On a 6× slowed
  computer, Fact or Fib's question screen with someone on fire: 40 → 48 fps (50 without fire).
- **Not a bug after all:** "Ava wins!" with every score at 0, and a winner named on a tie. That text sits in the
  game's own end view underneath the shared ceremony; what the room sees is "Nobody scored this time" / "It's a tie!"
  (seen in a browser, Memory Match with bots).
- **Not fixed:** graphics memory on some end screens (Haunted Quiz 408 MB total, 338 MB of it graphics; Clue Crew 334;
  Bomb Squad 298; others 190–255). It is graphics layers, not pictures (no art file is over 5 MB unpacked). Needs a
  measurement on the TV screen by screen before changing anything.
- Seen in passing, not changed: the seat screen needs to shrink to 86% on a TV at all; at five players two seat
  labels on the right overlap a little.
- Helper lessons: a page load sent while the app is still opening is lost (wait ~15 s after `launch`); the box can
  fall asleep between a wake and the next step; requests added while a pass is running are handled after everything
  already queued; leaving a restored game with `playnext:` uses that game's free try on an unlinked screen.
- Checked: all 80 tests; the seat screen drawn and measured in a browser at the TV's size with the TV app's settings;
  Fact or Fib's frame rate by phase on a slowed computer. Not checked: either fix on the real TV; anything by ear.

## 6 Dec 2026, about 08:30: deeper lists that need no recording (Tom: "focus on the ones that don't request additional narration… boost those above industry standards. Would 50 be crazy?")
Reading taken: 50 games where a game draws only a few items; 25 where it draws a dozen; the big card deck to about 18. All at six players, standard length.
- **50 games' worth**: A to Boom categories 47 → 248; Point Taken topics 60 → 251; Doodle Bluff titles 100 → 306.
- **25 games' worth**: House Divided prompts 125 → 300 (every new one ends in a question the host already has a clip for); Noise Complaint situations 150 → 300.
- **About 18 games**: Don't Say It cards 304 → 528.
- The TV's memory raised to match (`SEEN_CAP`: split, potato, debate, doodle, sound; also rebus, dares and trivia for last night's second pass). test/depth.test.js checks the new sizes.
- **No new lines to record**: the recording list was rebuilt after the changes; none of the new content appears in it. The count still to record is 667, about 20,800 credits, unchanged from last night and still waiting on Tom.
- Not grown: Picture Charades (10 games each deck), Pull It Off (10 nights), Letter Lists (by design), Silly Story (30 stories, 15 games; each is a hand-written story), Sketch Telephone and Salad Bowl (players write their own).
- Checked: all 80 tests. Not checked: in a browser, on a TV or phone. Bots have no ready answers for the new A to Boom categories (they pass), which only matters in testing and the website demo.

## 6 Dec 2026, 08:35: the remaining host lines recorded (Tom: "Yes", 08:30)
667 clips, 20,792 credits, none failed: Trivia's Hard board (old and new clues), Pin Drop's Europe and U.S. place names, Brain Teasers answers, picture Bingo calls, Top Floor's Last one standing lines. Nothing is left on the recording list (9,851 clips, all on disk and in the manifest). Not heard by ear.
- 6 Dec, play-through, modes and settings: **Less motion: the game lobby was half off the screen** (the seats and
  the start button ran past the bottom of the TV). Less motion gives every change a 1 ms transition, the play area's
  size included, so the screen fit measured the size from before each try. `body.calm #app{transition:none}` plus one
  late re-fit for screens that never go on stage. Drawn at 960×540 (fits, bottom at 536). Also played: Last one
  standing, Trivia Easy and Hard, Word Storm Quick and Big, Timers Off, U.S. questions left out (none seen in six
  games), Long (House Divided, Fill in the Funny, Trivia, Spin & Solve) and the side game behind Fact or Fib: all to
  the end, no errors. Notes for Tom, not changed: Spin & Solve on Long ran 28 minutes with five; Game length Short
  changes nothing in about 20 games. The play-through tool's `SIDE=1` now adds the players first.

## 6 Dec 2026, about 09:15: a service promise instead of "yours to keep" (Tom: "Lets go with your recommendations here")
Tom asked how long he must host a game someone bought. Decision: packs and the bundle carry a written promise of at least three years of the online service from the day of purchase, and 90 days' notice before any shutdown (was 30).
- **Terms** (`site/terms.html`, dated 6 Dec): a pack or the bundle is a license to play on the account; the games need our online service; three years at least from purchase. Closing: 90 days' notice on the site and by email, selling and pass renewals stop at the notice, and a pack bought less than three years before is kept playable another way or refunded.
- **Pricing page, account page, TV lock screen**: "Yours to keep" is gone. Pricing and account say "One payment. No subscription." with a line next to the buy buttons about the license, the online service and the three years; the lock screen says "one payment".
- **FAQ**: new question "What if Couch Commotion ever closes?".
- End-of-life plan and running costs: project doc `claude/17-service-promise-2026-12-06.md`.
- Not a lawyer: the license wording, the three-year promise, the refund-or-keep-playable line and what a Party Pass holder gets if we close mid-year go on the attorney list.
- Checked: all 80 tests (test/topspot.test.js fails about one run in three with or without this change; not looked into). Not checked: the pages drawn in a browser, the lock screen on a TV.

## 2026-12-06 · Light It Up: the last puzzle is now "Last Light" (Tom, 08:56: "ok - do the first one")
Tom asked how to remove any likeness to the TV show's bonus round; he chose the rebuild over two smaller changes.
- **What it is now.** Bets first, as before (any part of your money, or up to $1,000 of house money, before the
  category shows). Then the board lights itself: one letter (every place it appears) every 3.4 s, in a shuffled order,
  leaving the last two letters dark, then 9 s more. Each player types one answer on their phone whenever they dare.
  Locked in during the first third of the lights the bet pays ×3, the middle third ×2, after that ×1. Wrong, or no
  answer, loses the bet once. Answers stay secret until the reveal (lowest money first); the TV shows who has locked
  in and at what pay. **Nobody is given a letter and nobody picks one**: the five dealt letters and the three own
  picks are gone, with their phone screen (`finalPick`).
- On screen it is "Last Light", not "the final round". The host's recorded bet line still says "The final round!".
- TV: the box sits in the light chase's column with the pay steps (×3 ×2 ×1, the live one lit), the board beside it,
  player chips under the board; the bets screen uses the whole panel. (The old final's box sat in one grid row and
  pushed the board to the bottom.) Phone: the typing box is kept while letters light (`patchPhone`), so the keyboard
  and what was typed stay; only the pattern and the pay change.
- A light is an event (a ding), not a new step, so the host does not speak again. Bots answer now and then early and
  all by the last light. Final puzzles need six different letters or more.
- How-to text updated. `REV` bumped. `test/spin.test.js` and `test/spin-final-e2e.mjs` rewritten for it.
- **Host lines:** three new ones are silent until recorded ("Lock in your answer when you dare.", "The board lights
  itself, one letter at a time.", "The sooner you do, the more your bet pays."); "Here is the puzzle." is already
  recorded. The record list is rebuilt: 7 lines unrecorded in all (4 are Trivia's), 227 characters. Not recorded: the
  run needs Tom's yes.
- **Also fixed, found by a test that failed one run in 25:** Top Spot refused one-digit answers as "too short", so
  the boards "How many hours of sleep…" and "How many times do you hit snooze…" could not be guessed (8, 7, 6…).
  A new check types every answer on every board.
- **Checked:** all 80 unit tests (800 bot games of Light It Up finish); the final in a browser at TV size 960×540 and
  1280×720 and phones 390×800 and 375×667 (no scrolling; typing kept while three letters lit); `spin-e2e`,
  `spin-solve-e2e`, `spin-final-e2e`, `topspot-e2e`. No real phone was used.
- **Not checked:** a real TV; a real phone's keyboard while letters light; the ding by ear; whether 3.4 s a letter feels
  right to a room (one number, `TIMES.finalLight`).
- **For the attorney list:** this moves the game away from the show, not toward it. The main game is still "guess
  letters in a phrase for values", so the whole game still wants the attorney's look. Not legal advice.

## 2026-12-06 · Last Light's host lines recorded (Tom, 09:51: "yes")
The 7 unrecorded lines went through the voice workflow (run 47663367693, success): Light It Up's three ("Lock in your
answer when you dare.", "The board lights itself, one letter at a time.", "The sooner you do, the more your bet
pays.") and four Trivia answers left by another session. 227 characters. All 7 clips are in `audio/voice/` and in the
manifest. Not heard by ear. The bet line still says "The final round!" (recorded earlier; not replaced).

## 6 Dec 2026, about 10:30: shared host lines, so games stop repeating themselves (Tom: "lets go with your recommendation… use the entire pool that we have… get some more cross game usage").
Measured first (bots, six players, standard length, 40 games each, recorded lines only): the shared banter never repeats inside a pool, but about 20 games said one fixed sentence every round ("You said it!" 23 times a game, "Correct!" 16, "Answers are in." 10, Estimate & Bet's long betting rule 7).
- **New `js/games/say.js`: shared game moments.** One pool per moment for every game (go, answers in, right, wrong, next, your turn, secret, bet, found, ready, time), dealt like a deck across the whole night. 67 of its 95 lines were already recorded for some other game and play today. `line('go')` in `narration`; `nth(pool, s.eventId)` in `cueEvent`, which is read on every redraw; `deal(key, pool)` for a game's own pool.
- **A line with no recording is never dealt**, in the shared moments and now in the banter too (`quip`): new wordings join the deck the day they are recorded, and nothing goes quiet in the meantime.
- **Wired, 18 games**: Don't Say It, Trivia Board, Act Natural, Who Said That?, Top Floor, Color Hunt, Estimate & Bet, Picture Charades, Blackjack, Letter Lists, Tall Tales, Mind Meld, Ten Tower, Bomb Squad, Go Fish, Going Once, Yes, No, Maybe, Pull It Off.
- **Rules in full on round one only**: Estimate & Bet's betting rule, Letter Lists' "Six categories, ninety seconds…", Act Natural's "Read your phone, and keep it secret.", Color Hunt, Tall Tales, Top Floor, Bomb Squad, Yes, No, Maybe. "Press start…" in Don't Say It and Picture Charades is said for the first two turns only (the button is on the phone).
- **Kids' banter**: 50 → 94 lines, 5 to 7 a moment, built from sentences the host voice already has clips for; all but one play today.
- **Night narrator's banter**: 33 → 81 lines, and it gains the scoring moments (all right, all wrong, winner, streak, lead change, last place, runaway, close, comeback, again) that used to fall through to host wording the night voice has no clips for (the quiet host in Haunted Quiz, play-through choice 6). All new; silent until recorded.
- **Repeats per game today, before → after, with only what is recorded now**: Top Floor 26 → 12, Color Hunt 32 → 11, Picture Charades 17 → 6, Letter Lists 17 → 6, Tall Tales 12 → 4, Trivia Board 19 → 13, Don't Say It 41 → 32, Bomb Squad 22 → 15, Ten Tower 8 → 5. Waiting on the recording to improve: Estimate & Bet, Mind Meld, Going Once, Blackjack.
- **To record (waiting on Tom): 159 clips, about 3,000 characters** (host 69 lines, 1,275 characters; night narrator 90 lines, 1,696). The list is in `audio/record-list.csv` (rows not marked recorded).
- The recording-list tool now lists every shared line whether or not a bot game drew it. New test `test/say.test.js`.
- Checked: all 81 unit tests; the repeat measurement run again after the change. Not checked: in a browser, on a TV or phone, by ear; the scripted browser tests were not run (none asserts a changed line as far as a search of `test/` shows).

## 6 Dec 2026, 10:05: shared host lines recorded (Tom: "Yes - proceed", 09:51)
152 clips, 2,744 credits, none failed: the 28 new shared game-moment lines, the games' own new wordings, one kids' line and the night narrator's 90 new banter sentences. Every shared line (95 of 95) and every night banter line (81 of 81) now has a clip; nothing is left on the recording list. The shared-lines change and the clips are live (say.js and two of the new clip ids seen on couchcommotion.com). Not heard by ear; not seen on a TV.
## 6 Dec 2026, afternoon: 30 more Caption This pictures (Tom: "Add more")
- **cap-58 to cap-87**, same style and path as the overnight run (Canva image, saved full size from Tom's Chrome,
  1200 wide). Scenes written fresh (canoe parallel parking, tortoise speed dating, scarecrow at a bus stop, sloth
  cashier, knight at a drive-through, dog driving the family car, igloo in summer, hedgehog at a balloon party, and so
  on). Caption This now has **87 pictures**, about 20 games before one comes back. None dropped.
- Redrawn once and the redraw kept: hedgehog party (first was all animals, read as a children's book), armour on the
  beach (rusty puddle read as grim), self-checkout (packaging covered in pseudo-lettering), raccoon dinner (floor of
  newspaper text), museum dinosaur (readable EXIT sign, and the skeleton still on its plinth).
- Painted out by hand: corner sparkle marks (cap-62, cap-84), lettering on a mower hood (cap-65), on two ski boots
  (cap-70) and a monitor (cap-81), step numbers on a flat-pack box (cap-75), a door plaque (cap-82), and three side
  stripes on a jogger's shorts that looked like a sportswear brand (cap-78).
- A gallery of every picture for Tom is a private Claude artifact ("Caption This pictures").
- Checked: every picture full size and zoomed into anything that could be lettering; all tests. **Not seen on the TV.**
- 6 Dec, play-through closed. Quality sweep (all 66): no page errors, no phone screen rebuilt over and over; the
  "off screen" reports looked at (rows sliding in). Frame-rate sweep (6× slowed, 8 players): median 53.4 fps over 132
  screens (56.8 on 3 Dec), 3 under 40 (was 2), 1 under 30; the three slowest (Copy Cat, Straight Face reveal, Clue
  Crew) measured 44–59 when run again alone, so no new slow screen. Report with the design choices for Tom and minutes
  per game at three room sizes: project doc `claude/15-play-through-2026-12-06.md`. Not checked: a real TV, a real
  phone, sound.

## 2026-12-06 · Light It Up: the host says "Time for Last Light!" (Tom, 11:58: "correct - record")
The bet line was "The final round! First, make your bet…"; its first sentence is now "Time for Last Light!", to match
the name on screen. One new clip, recorded with one Trivia answer another session had left ("The answer was Tango."):
41 characters. The shared "Final round!" remarks other games use are unchanged.

## 6 Dec 2026, about 16:30: Tom's flags 132–142 (and two asks in chat)
- **The giant yellow oval over the TV (flags 133, 134, 135, 137; Tom: "the biggest issue").** Cause: this morning's
  Last Light change styled a small yellow "×2" label as `.fx`; every effects canvas (confetti, fireworks, streamers)
  also has the class `fx`, so each one was painted mustard with fully rounded corners over the whole screen, on and off
  ("screen was flashing"). The label is now `.xmult`; `canvas.fx` is forced see-through; new `test/fxcanvas.test.js`
  fails on any bare `.fx` rule. Flag 134's picture shows the oval.
- **Tonight's standings start fresh by themselves** (Tom, in chat: "automatically reset the leader board after a
  while. Mine was from yesterday"): six hours after the last game that counted (`NIGHT_GAP` in js/tv.js), never during
  a game; also checked once a minute on a TV left on. Claude picked six hours.
- **Hue Knew? (139, Tom: "if in between it should just take last color you have"):** phones send the color on the
  sliders as it changes (at most once a second, and when a slider is let go); when time runs out an unlocked player
  scores that color, without the speed bonus. Sliders never touched still score nothing. `REV` bumped.
- **Light It Up (142, "more time in the final"):** 20 s to answer after the last letter lights (was 9). The pace of the
  lights and the pay steps are unchanged.
- **Fill in the Funny (136, "supposed to be a picture?"):** "Describe this group in three words" is now "Describe the
  people in this room in three words". Its clip is not recorded, so the host is silent on that prompt until it is.
- Flag step labels: Shake It's said "n[object Object]"; they now give the event number.
- 138, 140, 141: jokes typed from the menu and Crowd Says; nothing to fix.
- **Shake It (132 "shaking didn't register"; Tom in chat: "didn't register many shakes", "instructions were very
  long").** Cause of the low counts: a shake only counted after the phone went calm (under 5 m/s²), which never happens
  in a hard non-stop shake. Shake Race now counts each swing (past 11 after falling under 60% of the last swing's top,
  at most nine a second; `shakeStep`); "Exactly…" keeps the calm moment so one jolt is one. The how-to is four lines
  (was thirteen): each event already explains itself on the TV just before it starts. `REV` bumped.
- **Checked:** all 83 unit tests (new: fxcanvas, shade-draft, shake counting with made-up movement); in a browser at
  960×540, fireworks, streamers and confetti together with see-through canvases; `shake-e2e`, `shade-e2e`,
  `spin-final-e2e`, `funny-e2e`. **Not checked:** a real TV; a real phone's shaking (the counting is tuned on made-up
  numbers, not a phone in a hand); the standings reset after a real six hours; phone pictures were not retaken (no
  phone layout changed).
- **Waiting on Tom:** one host line to record ("Describe the people in this room in three words."); whether six hours
  and 20 seconds are the right numbers; how Shake Race counts on the family's phones.
- 6 Dec, about 16:45 (Tom: "Sure"): recorded "Describe the people in this room in three words." (run 47705314812, success), together with one Show of Hands line another session had left ("Most of you picked Nachos and Nothing, just watch!"). Both clips are in `audio/voice/`. Not heard by ear.
## 6 Dec 2026, afternoon: the play-through's design choices, built (Tom 12:39: "Go with all you recommendations")
The ten choices in project doc `claude/15-play-through-2026-12-06.md`. Each was played again in a browser afterwards.
- **Game length Short now cuts the long games**: Bingo two rounds (line, four corners), Hearts two hands, Light It Up
  two puzzles, Trivia a three-category board, Estimate & Bet five questions, Blackjack four hands, Haunted Quiz five
  questions, Show of Hands two sets, Crowd Says three rounds. With five players on Short: Bingo 21 → 8 minutes,
  Hearts 17 → 9, Trivia 12 → 8, Light It Up reached Last Light in under 10 (was 17 for the whole game).
  **Top Floor left alone**: ten floors need ten questions, and the 5 Dec decision keeps the tower at ten.
- **Bingo calls faster in rounds 2 and 3** (0.65× and 0.5× of the chosen speed, never under 3 seconds a call).
- **Salad Bowl** holds at most 30 names (every name is played three times); they go in a round at a time, so everyone
  has at least one of theirs in. **Sketch Telephone** from nine players: six steps instead of eight, and the reveal
  shows eight chains picked at random; everyone still draws and guesses every round.
- **Clue Crew ends on the crew's result** ("6 of 10 words guessed"), no podium, no single winner. Night points: none.
- **One player alone**: no "And the winner is…", the title card shows the score instead of "Tom wins!", the end
  screen says "your score" without the Tonight table.
- **No balloons while a standings list is up** (they covered the names in Light It Up).
- **Ten Tower**: at most one U.S.-only list a game.
- **End screens**: Werewolf's "How it happened" in bigger type under a shorter picture; Quick Night's table in two
  columns from seven players; Letter Lists' review grid tighter with bigger names from nine players; Silly Story's
  lines a little closer.
- **Phones (shared)**: long lists of names go two across from the ninth and three across from the fifteenth; after a
  game the next-game vote comes first and what the game left under it gives way before the screen scrolls; with
  20 names it fits a 390×844 phone and is 20 px over on 375×667 with a three-line question. **Not changed after
  trying**: Light It Up's letter keys (40 wide on a 375 phone) and the drawing color keys (38 tall on short phones):
  bigger keys made both screens scroll more.
- **Left as they are, on purpose**: the six games with their own ending instead of a podium (Imposter, Werewolf, Quick
  Night, Inside Job, Mystery Manor, Bomb Squad). The night voice's banter was already recorded this morning by the
  host-lines session, so nothing was recorded here.

## 6 Dec 2026, about 18:15: A to Boom, "Does it fit?" (Tom: "should we have a list of potential answers? My kids would just put random words in there"; he picked option 1 of three)
- **Answer lists for every category**: new `js/games/potato-words.js`, 7,834 answers over 239 of the 248 categories
  (about 33 each; the first 53 categories have 60 to 150, the narrow ones 10 to 30). Written by Claude from general
  knowledge and not checked against a source. Loaded on the TV when a game starts, never on phones. The bots' short
  lists, words two or more TVs let stand (the server bank) and words this TV's rooms have voted in (kept on the TV,
  `pg-boom-ok`) count as on the list too. Plurals, "a/the", spacing and one slip of the thumb (two in long words) match.
- **A word on the list goes straight through. Any other word is put to the room**: the fuse stops, the TV shows the
  word and "Does it fit?", every other phone gets ✓ Fits / ✗ Doesn't fit (8 s, or as soon as everyone has voted).
  More "doesn't" than "fits": struck, a fine of half the letter's points, and the same player keeps the bomb on the
  same letter with the fuse where it stopped (never under 5 s). A tie or silence lets it stand, so one sibling can't
  strike a good answer alone. Players who are out for the round vote too.
- **Not questioned** (anything goes): Names for a pet, Names for a boat, Made-up superhero names, Action words; these
  keep the old "Doesn't fit" call-out button, which is gone everywhere else. "Words with double letters" is checked by
  rule. Movies & TV shows, Famous people, Brands, Songs & bands have only the bots' 22 to 25 answers, so most answers
  there go to the room.
- The 🤔 "new one on us" mark is gone (the room check replaces it). Bots answer from the big lists too, so they now
  play all categories instead of going out at once in the ones with no bot list; in a vote they say "fits" 85% of the time.
- No new host lines: the check is a sound and words on the screen. How-to has one more line. `REV` bumped.
- **Checked:** all 85 unit tests (new `test/potato-check.test.js`: matching, strike, tie, silence, 30 whole bot games);
  new `test/potato-e2e.mjs` with three phones in a browser (struck, voted in, straight through); TV at 960×540 and phones
  at 390×844 looked at (two buttons 50 px tall on one line, no scrolling); `tools/phoneshots.mjs potato`.
- **Not checked:** a real TV or phone; how often good answers get put to the room in the narrow categories (the lists
  there are short); smaller phones than 390×844. During the vote the score row sits beside the panel, not under it as
  during a turn.
- **6 Dec, about 18:45: a struck word sets the bomb off** (Tom: "if person puts bad word in and gets called out, will
  the bomb not explode? Is that an easy way for them to continue without getting knocked out?"). It was: the vote
  stopped the fuse and a struck word gave it back with at least five seconds, for a fine. Now a word the room strikes
  means BOOM: that player is out for the round and the next takes the same letter; the TV says "“word” doesn't fit.
  Name is out on A". No fine (out is the cost). **Longer lists** (Tom: "Yes") for Movies & TV shows, Famous people,
  Brands, Songs & bands: 75 to 100 answers each, from general knowledge; 8,194 answers over 243 categories now.
  Checked: all 85 unit tests, `potato-e2e` (three phones; the struck TV screen looked at, 960×540). Not checked: a real
  TV or phone.

## 6 Dec 2026, about 19:45: launcher, Left and Right stay in the row
- Tom: "if I scroll all the way right, it goes to next row which is confusing. Don't let it move between rows." With
  the remote, Right at the end of a game row jumped to whatever was nearest (in a browser at 960×540: "Add a bot" in
  the hero; on the TV another row). Left and Right now move to the next card in the same row, and do nothing at
  either end (`enableDpad`, js/ui.js). Up and Down are unchanged; Settings, Surprise and "Link this screen" are still
  reached with Up from the top row.
- Checked: all unit tests; arrow keys in a browser at 960×540 (nine Rights and twelve Lefts stay in the row; Up from
  the top row reaches Settings). Not checked: the real TV and its remote.

## 6 Dec 2026, about 20:15: the launcher shows two rows (Tom: "do option 1" of Claude's launcher review)
Tom asked whether the launcher's format is the best for casual players. Claude's view: keep rows of boxes under a
preview, but one row on screen, rows named for packs, Ready-made nights as the eighth row and tiny player counts work
against a casual host. Three options (tune it, a wall of games, ask first); Tom took the first.
- **Two rows on screen.** The top panel is under a third of the screen (132 px of 540 on the TV app's screen; it was
  243): name and one-line pitch top left, who's in and the buttons under them, the join box at the right edge. The
  logo strip is 38 px on a short screen (was 54). No live preview box at any size (already hidden at 960×540; the
  preview still runs unseen, as before). Boxes are 136 px wide on the TV screen (were 150), still six across.
- **"👥 Good for the N of you"**, the first row once three or more are in: the six unlocked games whose "best with"
  range holds the head count, narrowest and best-centred first (free, Game Night, Family Night, Big Night In; no card
  classics, quick games or kids' corner). The highlight moves onto it the first time it shows; later joins leave the
  highlight alone. "Played most here" and "Yours" already existed and follow it.
- **Ready-made nights is the second row** (it had been below the packs since 1 Dec).
- **Player counts readable from the couch**: "👥 3–10 · 15 min", bigger and brighter (12.5 px on the TV screen, was 10).
  Games the room is too small or too big for were already dimmed with the reason.
- **Left and Right stay in the top panel too** (Right from "Link this screen" used to jump to a game box).
- Checked: all 85 unit tests; `remote-e2e`; pictures at 960×540 (empty, 5 and 9 players, and as the TV app with
  "Press OK to play"), 1366×768 and 1920×1080; arrow keys through the new order at 960×540. Not checked: the real TV
  and remote; the other scripted browser tests; frame rate with two rows on screen.
- **Same evening, from Tom's photo of the TV** ("some overlapping at top… the image of the game looks zoomed in and
  can't really see anything… detracts more than it adds"; then "the vertical row spacing is still pretty tight. Seems
  squeezed in"). On the TV's short screen (≤700 px high):
  - With four buttons in the strip (Settings, Hat night, Surprise, "Missions on · End them") "Grab your phones and join
    in" was squeezed onto four lines over the pitch and the tags were pushed off the top. Nothing in the strip wraps
    now: the line is gone (the join box already says "Scan to join"), the buttons are a little smaller, faces fold
    into "+N".
  - The cropped painting behind the strip is gone; the strip takes the game's colour (`--tint`). Bigger screens keep
    the painting, where the panel is tall enough to show it.
  - Rows have a clear gap under the player counts before the next row's name, and the bottom fade covers only the
    last sliver. Strip 128 px, boxes 134 px wide.
  - Checked at 960×540 as the TV app, with nobody in and with six players plus four buttons: nothing in the strip
    outside it or overlapping (measured), pictures looked at; 1920×1080 unchanged. All 85 unit tests. Not checked: the
    real TV.

## 2026-12-06 night · Tom on the onn box: launcher buttons, Hue monster
- TV launcher: with Hat night, Prize capsules and Missions showing, the button row pushed ⚙ Settings off the left edge
  and squeezed out every player's face. The row now starts from Settings (never the one cut), labels are shorter
  ("🎁 Prizes", "🕵️ End missions"), and when it is still too wide Surprise and then the twist chip step aside. Faces keep
  room for one or two plus "+N". Checked at 960×540 and 1920×1080 in a browser, not on the TV.
- Match the Shade monster: the "belly" was a round blue oval right under the teeth and read as an open mouth. It is now
  a wide belly patch low on the body with two faint fold lines, the mouth moved up and clear of it.
- GOAT Toss: the goats had stopped tumbling on every TV since 3 Dec. The "don't replay entrances on a redraw" rule
  took the new flying goats for ones already on screen and skipped them to the end. Animations that set their own
  place from the time passed (negative delay) are now left alone, and GOAT's pens and cup are marked `data-owntime`.
  Checked in a browser with 6 players: the goats now spin and drop through the 2.6 s toss. Not seen on the onn box.
- Scripted browser tests: 41 of them clicked a hidden copy of the game card (the launcher's preview box, hidden since
  today's launcher change) and timed out; they now click the card itself. GOAT Toss e2e passes again.
- Crowd Says: Tom, 6 Dec 22:04: "pretty good to go".
- Light It Up: money now moves after the letters are seen. Each tile turns over, then its coins fly (was: coins flew
  while the tile was still blue and the chips still said $0); the chips change once the last coin lands.
- Light It Up: the light chase runs from one frame loop instead of a timer per step, so a busy moment on a slow TV
  skips a tile instead of bunching up and stuttering. Tests and spin e2e pass; not seen on the onn box.
- Light It Up: the results under the board are one big card per player (Tom picked this, 6 Dec 22:23): the letter in a
  tile, how many were found, the money in gold; misses red. Looked at with 4 players at 960×540 and 1920×1080.
- Line Up: Tom, 6 Dec 22:23: "pretty ready to go".
- Gold Rush phone: after you pick a chest the phone shows what it held, big, and says the gold counts when everyone's
  chests open on the TV; the pick screen says the chest opens on the phone (Tom, 6 Dec: unclear where it opens and
  what happens next). Looked at 390×844 in a browser, no real phone.
- Flag 146 (Top Floor phone): "Cross one out ×2" ran past its button; lifeline labels now wrap inside the button.
  Looked at 390×844. Flags 143, 145, 147 (skip the narrator / a demo round for every game; avatars climbing as Top
  Floor's answers are read, wrong-answer cards first) are not built yet. Flag 144's goats are fixed above; the dots on
  the goat pictures are still there.

## 2026-12-07 morning · Tom: "Go with your recommendations"
- Light It Up phone: Solve it no longer vanishes or sits there dead while the letters are shown. Phones keep their last
  screen during a TV reveal; a game with `meta.busyFlag` now gets that screen once more marked `_tvBusy`, and the button
  is greyed with "Solve after the letters". Same on the result screen until the puzzle is solved. Seen at 390×844.
- Top Floor reveal (flag 147): one card per answer with everyone who chose it (holds, then each wrong answer, the right
  answer last). Climbers stay where they were on the tower and climb or fall as their card is read (`cc-callout` event
  from js/tv.js). The panel behind doesn't show the right answer until the cards are done, the cards sit over the
  question clear of the tower, and "The answer was…" waits for the cards (`afterCards` on a cue). Seen with 6 players at
  960×540; not on the TV, not heard.
- Haunted Quiz rebuilt (Tom, 6 Dec: "the doors are very similar to another game… how else can we differentiate"; he
  took option 1, "everyone plays the house, every round"). Gone: the basement, the doors and sums, becoming a ghost,
  the survivors' bonus. Now every round is a question (right = 100 + speed and a lit lantern) and then the whole room
  searches one room of the house: four spots, two with treasure (300 and 150, shared by everyone at the same spot), one
  empty, one with the ghost (−100, never below zero). A lantern shows you where the ghost is; without one you search
  blind. Ten rooms with their own spots; the Attic is always last and pays double. The TV opens the spots one at a
  time, the ghost's last. Nobody is ever out.
- Haunted Quiz questions get harder as it goes: from the shared quiz bank (ladder-bank.js), levels 2,2,2,3,3,3,4,4 of 5
  (one level lower all through when a child is in the room; Short: 2,3,3,4,4). Settings → Kids keeps the house's old
  easy list. It joined the shared "asked lately" list with Top Floor, Gold Rush and Trapdoor.
- New host lines for it are written and NOT recorded (silent, captions only): the welcome, the three lantern lines, the
  ten room lines, "Everything up here is worth double.", "Pick a spot to search.", the two ghost lines, and "The answer
  is …" for the bank's questions in the night narrator's voice. Old basement lines are no longer used.
- Box cover tagline: "Light your lantern. Search the house." Guide text rewritten.
- Checked: unit tests (new haunted test: lantern, shared treasure, ghost, levels); haunted e2e to the end with a phone;
  TV at 960×540 and 1920×1080; phone at 390×844 (no scrolling, nothing covered). Not checked: the TV, a real phone,
  whether the emoji for every spot show on the onn box.
- "▶ Show me a round" for every game (flags 143, 145): on the join screen and on the How-to screen. It runs the sample
  round the hard games already had (`meta.walk`); a game without its own steps gets them made: title card, then each
  new screen of a sample game played by made-up players up to the end of its first round (six at most), with the
  How-to lines as captions ("Sample round" bar, Skip ▶). Run without a browser for all 51 games without their own
  steps: none failed; Go Fish and Dare or Dodge show one screen. Seen in a browser: House Divided, GOAT Toss, Don't Say
  It, Trapdoor, Sketch Telephone, Go Fish. Captions that have no recording are silent.
- "Skip the directions ▶" (flag 143): while the host explains a game's first screen the button sits beside Pause with
  the remote's focus on it; OK stops him, starts the clock and frees the phones. Tried with Enter in a browser.
- GOAT Toss (flag 144): the brown spot is painted out of all six goat pictures (art/goats.png, loaded as ?v=2 so TVs
  don't keep the old one). A faint smudge is left on the horn-stand goat's side at full size. Nothing in the rules or
  text mentioned the spots.
- Host-line list rebuilt (audio/SCRIPT.md, audio/record-list.csv): 358 lines have no clip, 357 of them Haunted Quiz in
  the night narrator's voice (11,344 characters: the new lines and the shared bank's questions and "The answer is…").
  The recording was NOT started; it waits for Tom's yes.

## 2026-12-07 evening · Tom: "sure" (taste rules in one place)
- DESIGN.md gets rules 18–29, Tom's standing look, play and sound rules gathered from claude/02-decisions.md
  (never childish, own look per game, smoothness over decoration, drawn game boxes, nobody watches, min/max/remote,
  reveals wait for Next, twists, character reactions, podium, recorded host lines, own format / attorney list).
  CLAUDE.md points to all of DESIGN.md. The cc-polish-check, cc-new-game and cc-playtest-fixes skills now point here
  instead of keeping their own copies. Docs only; no code changed. Unit tests run before the push.

## 7 Dec 2026: polish review of the free games and Game Night; review tools run on a Mac
- **Review only, nothing in the games changed** (Tom: "Don't fix anything yet"). 21 games (the free shelf, Quick games,
  Kids' corner, classics and Game Night) played to the podium at their minimum and maximum counts on Tom's Mac, one
  reviewer per game against cc-polish-check and the cc-new-game checklist. Report: `polish/review-2026-12-07.md`
  on Tom's Mac only (verdict table, shared issues to fix once, decisions waiting on Tom, attorney list, each game's
  must-fixes). It was pushed, then taken off the site the same night on Tom's word ("Remove it"): GitHub Pages serves
  every file in the repo, so `polish/` is now in .gitignore and review reports stay local.
  None at the headliner bar; 11 close, 10 not yet. Not checked: a real TV, sound by ear, real phones, 1920×1080,
  tester flags and usage (the database read was blocked). The frame-rate sweep gave 57–60 fps for all 21, but this
  Mac is too fast for the 6× slowdown to stand in for the onn box: rerun it in the cloud container.
- **Browser scripts run on a Mac too.** `tools/pw.mjs` finds Playwright and Chrome in the cloud container or on a Mac
  (`npm i` once; `playwright-core` is now a dev dependency; it uses the installed Google Chrome). All 82 scripts that
  had the container's paths written in (e2e tests, playthrough, phoneshots, perf, covers, promo) import it.
  Checked on the Mac: `test/quick-e2e.mjs` passes, playthrough/perf ran all 21 games, all 85 unit tests pass.
  Not checked: the cloud container after the change (it should take the `/opt/npm-tools` path first, as before).
- **`tools/serve.py`** replaces `python3 -m http.server` for local runs: that server queues only 5 connections and
  reset pages when several play-throughs loaded at once. `.claude/launch.json` starts it as "couch-local".
- The local checkout had been 344 commits behind `main`; CLAUDE.md now says to pull first.

## 7 Dec 2026, late · Distance review: Crowd Says, Light It Up, Trivia Board (report local; small clean-ups shipped)
- **Review** of how close the three game-show games still sit to the shows they resemble, with a fresh-eyes test (a
  reader with no context, two TV pictures each, no titles). All three were still recognised at once. Report, sketches
  and the attorney packet: `polish/ip-distance.md`, `polish/attorney-packet.md`, `polish/sketches/` (Tom's Mac only).
  Renames, new looks and rule changes are proposed there and **wait for Tom**; nothing in how the games play changed.
- **Shipped without a design change:**
  - Light It Up: the unused wheel drawing (SVG, bulbs, pegs, pointer, hub) is gone from `js/games/spin.js` and its
    styles from `css/app.css` (nothing on screen used them since the 5 Dec light chase). Comments no longer describe
    buying vowels or wedges. Unused `VOWEL_COST` removed.
  - Light It Up wording left over from the wheel: TV "Tom spins" → "Tom's turn", "Tom spins…" → "The light runs…";
    phone "Tom is spinning" → "Tom is sending the light".
  - Top Spot: the reveal no longer says "The survey says…" (a registered catchphrase); its two other recorded lines
    remain.
- **Checked:** all 85 unit tests; `spin-e2e`, `spin-solve-e2e`, `spin-final-e2e`, `topspot-e2e` (the first run of
  spin-e2e caught a removed helper the chase still used; put back); the chase screens in the e2e pictures; play-throughs
  of all three at 2 players. Not checked: a real TV or phone. No visual change, so no perf run.
- Note: macOS has no `timeout`, so the test loop in CLAUDE.md fails every test there; `perl -e 'alarm 200; exec @ARGV' node $t` works.

## 7 Dec 2026, night · Trivia Board reworked (Tom's picks): cork pinboard, Everybody card, Last Card
- **Look:** the board is now a cork pinboard. Categories are white cards with coloured tape, and values are typed on
  lined index cards held by pins at slight tilts. The clue is a lined index card. The backdrop is warm (hue 24) instead
  of blue, and the box, thumbnail and launcher picture are redrawn (`art/trivia-box.jpg`, `tools/boxart.html`).
- **Everybody card** replaces the hidden bet card. One card per game, never in the cheapest row. When it is picked,
  everyone answers on their phone within 20 s. A right answer scores the card's value and a wrong one costs nothing.
  The fastest right answer picks next. The reveal shows each answer in turn.
- **Last Card** replaces the old final. Everyone answers first (35 s), then bets on how sure they are (25 s): None,
  Half or All, up to their score or 600, whichever is higher. A player who didn't answer bets 0. The reveal fills
  reserved rows one by one and shows the answer last.
- Unchanged: picking any category and value, buzz-in, and minus points for a wrong buzz.
- **Launcher pictures:** `art/trivia-art.jpg`, `art/crowd-art.jpg` and `art/spin-art.jpg` now use the box art, which
  retires three old paintings that looked too much like the shows' sets.
- `REV` bumped, so phones with an older copy fetch the new one. Guide text is rewritten, and its player count now
  reads 2 to 12, as the game allows.
- **Host lines:** four new lines are listed in `audio/SCRIPT.md` but not recorded yet, so they stay silent until Tom
  says go. They are the Everybody-card and Last Card openers and "How sure are you?".
- **Checked:**
  - all 85 unit tests;
  - `trivia.test.js`, including 1,500 bot games (0 stuck) and new Everybody-card and Last Card tests;
  - `trivia-e2e`, which now fails if any new step is never seen;
  - phoneshots of the new phone steps (bet buttons are 44 px);
  - a 12-player play-through to the podium and vote with 0 errors;
  - perf: 60.4 and 60.2 fps on this Mac.
- **Known flag:** the play-through flags overlaps on the end screens. They come from the game screen hidden under the
  ceremony and appear in older runs of this game and of Crowd Says too.
- **Not checked:** a real TV, real phones, sound by ear, and perf on the slow onn box.
## 7 Dec 2026, night · Shared fixes from the 7 Dec review (TV shell, phone shell, sounds, how-to facts)
- **Scores and ties:**
  - Held chips keep their old order until the points land.
  - A chip that comes on screen late is held too.
  - Points also wait for a view's `busyUntil` and a title card.
  - Phones no longer get the result before the TV lands it (the release timer fired at the wait, not the hold's end).
  - Night points, podium steps, the last-place cap and hats go by rank: equal scores share the place and points.
  - A one-player game, or one where nobody scored, crowns nobody.
  - The ceremony and awards read real final scores.
  - Comeback award only for a real comeback: 4+ players, 3+ rounds, top finish.
- **Tie lines:**
  - `winnerLine`/`winnerSay` in say.js ("A and B tie!"; the narrator's "It's a tie!" has a clip).
  - Used in Fill in the Funny, Act Natural, Sketch Telephone, Copy Cat, Rock Paper Showdown, Memory Match, A to Boom,
    Tall Tales and Blackjack.
  - The hidden podiums under the shared ending are gone from the last four.
- **Ceremony hooks:**
  - A game can add its own awards (`endAwards`): Show of Hands' "Most likely…" titles.
  - A game can add a full-screen moment before the podium (`endBeat`): Sketch Telephone's most-loved drawing.
- **Result in beats:** shared `resultBeat()` (js/ui.js): character large, then the line, then big points, then the
  chip. Used in A to Boom's round end and Memory Match's round result.
- **Answer cards in big rooms:**
  - Past six they come up to six at a time. A 20-player Fact or Fib went from about 33 s of cards to about 14 s.
  - The narrator waits for the cards by default (`afterCards: false` to speak over them).
- **TV:**
  - The corner QR no longer covers the first chip at 10+ players (stage fit used the wrong vertical offset).
  - "Hide an answer" shows only once someone has typed.
  - End-vote box art keeps its 4:3 shape.
  - Coloured emoji circles no longer draw as white symbols (fonts.css).
  - Turn banner reads `data-turn` (Go Fish).
  - More avatar moments: Tall Tales, Hearts, Go Fish, Word Grid, Freeze Dance, Hunt, Copy Cat, Memory Match, Show of
    Hands.
  - The remote's focus never lands on a ghost "End/Stop the round".
- **Phones:**
  - Lobby: survey under the team picker, tighter, and the sticky Start steps aside while typing.
  - Team name: Rename beside the box at 44 px.
  - Cheer buttons 44 px. A game can turn the cheer pad off (`_nocheer`): Memory Match while memorising.
  - "1 pt".
  - Optional buttons don't make "Your move". No second "Watch the TV" heading under the bar.
  - Phones get the time left in Word Grid and Rock Paper Showdown.
  - No "Time's up" or clock after a BINGO.
  - The comeback box opens only on a calm screen (a reveal, scores, round end), never over a secret card or a bomb
    turn.
  - Tight phones: the BINGO! bar keeps its width; long answer lists wrap to two lines instead of "…"; Bingo's letter
    row stays on its card; after a game the vote no longer hides your drawing or Save buttons.
- **Bots and sound:**
  - A bot's failed coin flip no longer restarts its wait, and bots act before the clock runs out.
  - Made sounds (ding and others) vary in pitch, and event sounds rotate like cue sounds.
- **How-to facts:**
  - Player counts and lengths fixed for nine games.
  - New `test/guidefacts.test.js`: "Best with" must sit inside each game's own player range.
- **Changes how Crowd Says, Light It Up and Trivia Board behave** (shared code only, none of their files touched):
  - Held chips.
  - Narration waiting for answer cards.
  - Cards paged past six.
  - Ties by rank.
  - Comeback box timing at their finals.
  - Bots beating the clock.
- **Checked:**
  - All 86 unit tests.
  - e2e, one at a time where possible: fib, funny, bluff, bowl, bingo, hearts, potato, rps, clock, quick, ducks,
    sketch, grid. All passed with no page errors. Bowl, bingo, hearts and potato also had one overlapping run, which
    passed too. bluff-e2e ends mid-game on the old code as well.
  - Fact or Fib at 20 players: the paged cards.
  - A to Boom at 4: the round result in beats, then the chip landing.
  - The Rock Paper Showdown end screen: tied 2nd place shares the step and points; the box art.
  - Phone pictures of the lobby and Memory Match at 375×667 and 390×844: the cheer pad is gone while memorising and
    the cheer buttons are 44 px tall. Bingo phone pictures at 390×844 (only the opening screens).
  - Frame rate after: potato, fib and memory at 60 fps. Not compared with before, since 60 is the most it measures.
- **Not checked:** a real TV or phone; Sketch Telephone's end beat on screen (the sketch e2e ends before the end of
  the game); Show of Hands' awards on the ceremony; a 20-player Crowd Says, Light It Up or Trivia Board with paged cards.

## 8 Dec 2026 · Crowd Pleaser (was Crowd Says) and Light It Up moved further onto their own ground (Tom: all recommendations)
- **Trivia Board host lines recorded:** the four new lines (Everybody card, Last Card, "How sure are you?") are now
  clips: 85 credits, run `voice --game trivia`.
- **Crowd Says is now Crowd Pleaser.**
  - Each round opens with **everyone answering at once** (20 s). Each team's best-ranked answer goes up on the board,
    and the better one takes the board. There is no two-player opener; if nobody matches, everyone gets one more try.
  - After two misses the other team gets a **Scramble**: 15 s to type as many of the answers left as they can.
    Phones keep the box open for one answer after another.
  - **Each team banks the points of the answers it found**, which replaces the one-guess steal for the whole pot. A thin
    stripe on each bar shows which team found it.
  - Our own sounds: a pop when an answer lands and the stamp on a miss.
  - Bars fill from the left in coral on teal, instead of turning over in gold on navy. The box, backdrop, thumbnail and
    launcher picture are redrawn.
  - **77 of 79 prompts are now open sentences** ("At the beach, people bring…"). The two "How many" questions stay as
    questions so the number keypad still shows. Top Spot and the waiting-room survey use the same bank.
  - REV bumped. Guide text and the game list are updated.
- **Light It Up:**
  - The puzzle is a **neon sign on a brick wall**: a letter's tube warms up, then the letter flickers on once. There
    are no white tiles and no turning over.
  - **Points, not dollars:** no "$" anywhere in the game, and the "cash" and "money" wording is gone.
  - **Our own categories:** Saying, Object, Somewhere, On the Menu, Big Day, Playtime, Creature.
  - **Daredevil** replaces Wipeout, and the final is now the **Final Glow**.
  - Box and launcher picture redrawn. REV bumped. The game's name is unchanged and goes to the attorney.
- **Host lines:** new and changed lines (category names, Daredevil, Final Glow, Crowd Pleaser openers, Scramble, the
  prompt sentences) are listed in `audio/SCRIPT.md` but not recorded yet, so they stay silent until Tom says go.
- **Checked:**
  - all 85 unit tests;
  - `crowd.test.js`: 2,000 bot games, 0 stuck, teams win about equally; new tests for the opener, the Scramble, a tie
    on the same answer, and nobody matching;
  - the e2e tests `crowd-e2e` (every step seen, including the opener and the Scramble), `spin-e2e`, `spin-final-e2e`,
    `spin-solve-e2e` and `topspot-e2e`;
  - the TV and phone pictures from those runs.
- **Not checked:** a real TV, real phones, sounds by ear, and the slow onn box.
- **Recorded 8 Dec (Tom: yes):** the 103 new host lines (83 rewritten prompts shared with Top Spot, 8 Crowd Pleaser, 12
  Light It Up) in two runs filtered to `--game crowd` and `--game spin`, 2,807 credits, 0 failed. All 103 are in the live
  manifest and two clips fetched from couchcommotion.com match the committed files. Not heard by ear.
## 7 Dec 2026, night · Free light games: per-game fixes from the 7 Dec review (Fill in the Funny, GOAT Toss, Show of Hands, A to Boom, Fact or Fib)

- **Fill in the Funny:**
  - The final result comes in beats. The answers come up lowest first (writer, voter faces, "+N"), then clear, and
    the funniest answer (or a tie) fills the screen with a big "+N" before the chips land. Drumroll under the lower
    answers; win sound, confetti and a gold flash as the winner lands. The host says "The room has spoken." or "It's
    a tie!".
  - Round 3 of a long game says "triple points" (it said "double" and "Round two"), with the recorded line "Round
    three, triple stakes. Get writing!".
  - Writing screens: ✓/✏️ ticks on the score chips instead of a "Still writing" list and a meter.
  - A tied matchup gets a TIE! stamp on both cards.
  - "Stuck? Give me one" gives an answer written for that prompt.
  - The phone says "Tied for funniest!" to everyone tied at the top.
  - The final vote with 9 answers shows whole answers without scrolling: one column on tall phones, two columns on
    short ones.
  - Bots have 10 answers for each final prompt.
- **GOAT Toss:**
  - The result waits for the goats to land, in both modes. The chips, "This turn" and the phones keep the
    before-toss numbers while the goats fly, and the TV redraws the moment they land (the call used to come 1–2 s
    late, or show early).
  - 2-player podium shows the real final score (it showed the score before the winning bank).
  - "This turn" is the biggest number on screen.
  - The ready chip sits under the name in the pens.
  - Phone: no second "Your turn!", the rules line shows only before the first toss, and a smaller toss pad and turn
    bar on short phones (it scrolled at 375×667).
- **Show of Hands:**
  - The reveals come in beats with a big "+N". The Face-off and Most Likely reveals use recorded lines without names
    ("The room has spoken.", "Dead even. The room can't decide!").
  - The reveal holds for Next.
  - ✓ ticks on the chips while voting (the meter is gone).
  - Most Likely bars in result order.
  - The chips keep a steady order in big rooms (a 20-player game leaked a score).
  - The phone reveal says "The room picked…" and drops the duplicate points line.
  - The blurb fits Hot Take, and the end screen no longer reads "Most likely more likely…".
- **A to Boom:**
  - Bigger word lists: 195 categories grown, none under 30 answers (142 were); the median category covers 21 letters
    (was 13). Every category has words for A to D (18 had no A word, so those rounds opened with a chain of booms).
  - Bots don't vote in the room check.
  - One boom sound, not two at once.
  - The letter ladder stays on one line.
- **Fact or Fib:**
  - In order: the answer cards, then the drumroll, then the tiles turn with a FACT!/FIB! stamp while the host says the
    verdict (the drumroll played under the cards and the host spoke before the tiles turned).
  - The statement is bigger than the TRUE/FALSE tiles.
  - After you answer, the phone says "Answer locked", with "you can bet…" when the side bet is open, instead of
    "Your move".
  - "Worth N, more if you're quick."
  - A broken streak gets 💔 on the TV.
  - A one-player game ends with "N of 10 right · best streak N", on the TV (an end beat) and the phone.
- **Shared:**
  - `resultBeat` takes `at` (start beat) and `sub` (markup shown with the line).
  - A cue can time its confetti (`fxAt`).
  - A game can ask the TV to redraw now (the `cc-redraw` event).
  - `tools/phoneshots.mjs` takes `BOTS`.
  - A player alone gets no place on the phone at the end (every one-player game said "A dead heat! Everyone finished
    level.").
  - Crowd Pleaser, Light It Up and Trivia Board: unchanged (the new options are opt-in, and they need 2 or more
    players, so the one-player change never reaches them).
- **Checked:**
  - All 86 unit tests.
  - e2e for funny, ducks, quick, potato and fib (fib again after the reveal-order change): all passed, no page
    errors.
  - Whole games at the smallest and largest counts, to the podium and the next-game vote: Fill in the Funny 3 and 10,
    GOAT Toss 2 and 10, Show of Hands 3 and 20, A to Boom 3 and 12, Fact or Fib 1 and 20. No errors and no missing
    clips. The only silent lines are GOAT Toss's winner and dare lines (not recorded yet).
  - Pictures of the reveals, scores and podiums, including:
    - Fill in the Funny's final at 3 and 10 (a tie and a single winner); a three-way tie shares the top step.
    - GOAT Toss's 2-player podium score.
    - Show of Hands' "Most likely to…" titles on the ceremony.
    - A to Boom's ladder at 960×540.
    - Fact or Fib's order measured on the TV: cards about 8 s, drumroll, the stamp 3.6 s later.
  - Phone pictures at 375×667 for all five games (390×844 for Fill in the Funny): every game step 0 px of scrolling.
  - Frame rate after: all five at 60 fps. No before numbers for funny, ducks or quick (the server here serves only
    the new code); potato and fib were 60 before too.
- **Not checked:**
  - A real TV or phone.
  - GOAT Toss's goats-in-the-air moment frame by frame in together mode (seen only in play-through pictures).
  - Fact or Fib's one-player end beat on screen (the code path, and the phone's line, only).
  - The play-throughs' real phone can't answer in A to Boom categories that have no bot list, so it always booms
    there (the test phone only; the TV has the full lists).

## 7 Dec 2026, night · Classics and Quick games: per-game fixes from the 7 Dec review (Bingo, Go Fish, Hearts, Blackjack, Rock Paper Showdown, Inner Clock)

- **Bingo:**
  - The win is a reveal: each winner's card comes up on the TV, the winning squares light one at a time, then a BINGO
    stamp, then the line. The winners' characters react.
  - The pattern is shown as a small 5×5 picture beside its name, and the pattern, the call count and "N players are
    one away!" are big. The one-away gasp plays at most twice a round, not on every call.
  - The host says "Bingo! Well done!" when two or more win (the line with two names was silent), "Nobody takes the
    points this round." when nobody does, and "Not quite, X." on a false call ("Keep playing!" and "Out of calls!"
    had no clip). The end line ties.
  - Phone: a "what to do now" line (which square to tap, when to tap BINGO!, "Watch the TV" while it is decided); the
    squares can't be tapped outside the calling; "Me too!" only for players who have the pattern; marks survive a
    reload; late joiners are told they get a card in the next game (they were promised one next round).
  - The selected speed button has dark text.
- **Go Fish:**
  - Every ask is two beats over the table: the asker's face, "Any Turtles?" with the card big, then the answer: the
    cards handed over, GO FISH!, a lucky catch, or a SET! stamp with all four. The next turn is called after it.
  - A set is a "+1 set" that rises off the seat, and the seats show the set count big. Sets in the opening hand are
    announced.
  - An empty pond says so ("The pond is empty", with "Nope." / "Not this time.") instead of "Go fish!".
  - A set made from the pond gets the set sound and line.
  - Bots remember who asked for what (they ask that player most of the time), so the empty-pond endgame is shorter.
  - Phone: a "what to do now" line; "Ava took your Frogs!" big with a buzz when you are robbed; "1 card"; four
    columns of animals (the hand scrolled at 375×667 with 8 or more).
  - "an Octopus"; the host button says "Skip: ask at random"; tied places share first.
- **Hearts:**
  - A trick is held 2.8 s, the cards slide to whoever took it, then "+N ♥" (or "+13 ♠Q") rises off that seat in red.
    A "led" tag on the first card, "takes it" and "to play" tags on the seats (the turn mark, lighter than a banner).
  - The cards sit inside the table, so they no longer cover the north and south seats, and the ♥ status is in the
    top line.
  - End of a hand: the seats come up one at a time, this hand's points big, worst hand last, and shooting the moon
    gets its own beat (the confetti and the line wait for it).
  - The fourth hand opens with a "Hand 4 · No passing this hand" card. "Hand 4." has a clip; "No passing this hand."
    is silent until recorded.
  - "after N hands" follows Short; pass shows ✓ or …; the phone labels the trick "On the table".
  - Final scores: in a lowest-wins game a gain is red with a sad face (shared).
- **Blackjack:**
  - Seats settle one at a time with a big stamp (Bust, Win, Push, Blackjack, Lose) and the chips won or lost
    rising off the seat; the results hold longer with more seats.
  - Seats keep their place: a fixed grid (4×2 at 5–8 players) with the cards fanned inside. A ring marks who is still
    deciding.
  - One player: "You beat the house by N!" / "The house wins by N" / "Even with the house", on the TV, the host's
    card and the phone (it said "You won the table!" whatever happened).
  - Results phone: the dealer's cards next to yours and why ("Tie: you keep your 5"). Play phone: "Hit takes another
    card. Stand keeps 19." in the top bar, and the dealer's cards beside yours; smaller chips on short phones (the
    play and bet screens scrolled 18–94 px at 375×667).
  - With fewer than 5 chips you can bet them all (every chip button was disabled). The bet line no longer deals "Who
    do you trust?". When everyone busts, the host says "Ouch." or similar (the "Dealer has N." lines had no clip).
- **Rock Paper Showdown:**
  - Bots always throw (a third of them skipped every round).
  - The fight acts out the throw that earned most ("and everybody beats somebody" when all three scored); it always
    showed rock at 20 players. The TV says "crushes", like the clip.
  - A big "+N" lands on each winning column in turn with a sound; the names show faces and the winners react.
  - "Last time: …" is readable. A tie no longer crowns one player.
- **Inner Clock:**
  - The round ends 6 s after the target, or 4 s after everyone but one has stopped (one player who never tapped held
    everyone up to 24 s).
  - The host's round lines come from the shared recorded pools (five of the game's own lines had no clip).
  - One set of sounds on the result (the game played its own over the answer cards).
  - A full room's result reads in two or three columns and fills in about 2.5 s.
  - Phone: "Get your thumb over STOP. Wait for GO." then "Count to N in your head, then tap STOP."; a buzz on STOP;
    the end line ties.
  - The game's own hidden podium is gone (the shared end screen draws it).
- **Shared:**
  - Seat gain: a game marks what earned points with `data-gain="+10"` and a big number rises off it with a sound,
    once (with its reveal beat when it has one). Used by Blackjack, Hearts and Go Fish.
  - A cue can hold its line for a later beat (`sayAt`).
  - Avatar reactions for Bingo and Rock Paper Showdown; Go Fish no longer makes the asked player sad when the set
    came from the pond.
  - Crowd Pleaser, Light It Up and Trivia Board: unchanged (the new options are opt-in; the final-score colour change
    applies only to lowest-wins games).
- **Checked:**
  - All 86 unit tests (Rock Paper Showdown's test now covers which throw the fight shows).
  - e2e for bingo, gofish, hearts, blackjack, rps and clock: all passed, no page errors (gofish again after its last
    change: bots wait for the ask to finish).
  - Whole games to the podium and the next-game vote: Bingo 40, Go Fish 6, Hearts 4 (four hands), Blackjack 8 and 1,
    Rock Paper Showdown 20, Inner Clock 20. No errors and no missing clips. The only silent line is Hearts' "X wins
    with the lowest score!" (it holds a name). Inner Clock at 20 needed no Next (it needed 8 before).
  - Pictures of the results and podiums, including Bingo's winning card at 40 players, Blackjack's stamps at 8 and
    its one-player end, Hearts' trick taken and hand end, Go Fish's ask, the 20-player Rock Paper Showdown result
    and Inner Clock's 20-player result.
  - Phone pictures at 390×844 and 375×667 for all six: every game step 0 px of scrolling, except the Hearts pass step
    at 375×667 (17 px while the two-line "Listen to the host" bar shows).
  - Frame rate after: all six at 59–60 fps (8 players, computer slowed 6×; no before numbers: the server here serves
    only the new code).
- **Not checked:**
  - A real TV or phone, sound by ear, 1920×1080.
  - Hearts' shoot-the-moon beat on screen (no moon came up).
  - Bingo and Go Fish mid-game phones in phoneshots (it only catches the first step of a one-phase game); seen in the
    play-throughs' 390×844 phone instead.

## 7 Dec 2026, night · Kids' corner: per-game fixes from the 7 Dec review (Freeze Dance, Color Hunt, Copy Cat, Memory Match)

- **Freeze Dance:**
  - Each freeze now has a result: third, second and first place come up one beat at a time with the character big,
    the medal and +3/+2/+1 (a photo finish is replayed first), everyone else who froze gets "+1", and early tappers
    wobble under "Too early". The points are added when the result comes up, so the chips land on it (they landed
    under the next round's title card).
  - Who has frozen is a tick on their score chip instead of a list that grew in the middle.
  - Phone: "Dance! Don't tap yet." over the wait button (it said "Your move" and chimed), "Get ready to dance!",
    "Too early! Sit this one out.", and a result card with your medal and points.
  - One panel size on every screen of a round; DANCE! is bigger. Ties are called as ties; the game's own hidden podium
    is gone (the shared end screen has one).
- **Color Hunt:**
  - Three medal places wait under the call; the first three back drop in big with 🥇+3 / 🥈+2 / 🥉+1 and their own
    sound, and come up again a beat at a time when the hunt ends. Later finds tick their score chips.
  - The find that ends the round is called then (it came out at the next hunt as a chime and "Someone").
  - Colour hunts show a big swatch with a white ring on a dark card (black and blue were hard to see); picture cards in white and yellow have dark writing. Once three are back the rest get 10 s.
  - Stop, the clock and undo share one row, so nothing moves. The big phone button gives way on short phones.
  - Five pictures that were used twice are replaced. The end line is recorded ("Great hunting! We have a champion.")
    then the name; ties; hidden podium removed.
- **Copy Cat:**
  - The pattern waits for the host: its start is in the game state, so the title card, the opening directions and a
    pause all move it (round 1 played under the welcome).
  - The screen keeps one size for the pattern, the copying and the result. Pads dim their colour, not the pictures, and keep their full width.
  - The result comes in beats (pattern, who lost a heart, the line). A wrong tap buzzes. Watching the pattern is a
    calm phone screen (no cheer pad). Ties on the phone; hidden podium removed.
- **Memory Match:**
  - Bots pace their own flips and remember some cards (all bots ended every round on 0 pairs before).
  - A pair pops the animal onto that player's row on the TV and their face hops; the first to clear gets a fanfare, a
    line and a big +2 on the result.
  - "All matched!" only when every board was cleared. Amber striped card backs; the phone shows the animals you've
    matched (the star was both the card back and the count) and buzzes on a miss. The 16-card board gets 8 s to look.
- **Shared:** the TV's game view says when the opening directions are still holding the clock (`_listen`); the phone's
  "Listen to the host" bar drops its second half when the screen has to give way.
- **Checked:**
  - All 86 unit tests (kids test: Freeze Dance points land with the result; Color Hunt's last find is called in
    'done' and not again at the next hunt).
  - The kids' e2e test, no page errors.
  - Whole games to the podium and the next-game vote at the most and fewest players: Freeze Dance 20 and 1, Color Hunt
    20 and 1, Copy Cat 20 and 1, Memory Match 8 and 1. No errors, no missing clips; the only silent lines hold names.
    Memory Match's harness pressed Next twice after 30 s of play (its rounds run 75 s; not a stall).
  - Copy Cat round 1: the first pad lit after the directions finished. Panel size measured the same in every phase of
    Copy Cat and Freeze Dance at 960×540.
  - Phones at 390×844 and 375×667: every game step 0 px of scrolling, Hearts' pass step included.
  - Frame rate before and after (8 players, computer slowed 6×): 59-60 fps and a slow frame of 17 ms in every game,
    before and after.
- **Not checked:** a real TV or phone, sound by ear, 1920×1080, Copy Cat team mode on screen, Memory Match with no TV.

## 8 Dec 2026 · Naming clean-up in comments and one label
- Naming clean-up in code comments (js/games/ducks.js header, js/tv.js section comment).
- Fill in the Funny's end screen: the best-answer card is now headed "Line of the night" (same card, same meaning).
- **Checked:** all unit tests. **Not checked:** the end screen in a browser (one word in a label; no layout change
  expected), a real TV.

## 7 Dec 2026, night · Game Night: per-game fixes from the 7 Dec review (Tall Tales, Salad Bowl, Sketch Telephone, Word Storm, Act Natural)

- **Tall Tales:**
  - Phones no longer give the reveal away: during the cards they say "The lies come out first…" then "Here comes the
    truth…"; whether you found the truth, who your lie fooled and your points come with the scores.
  - Hearts only for lies already turned over on the TV. They pay at the start of the scores as their own beat (the
    best lie in large type with its +N), and the chips land after it. The small "best lie last time" line is gone.
  - Room is kept for the scores' Next button and the best-lie line, so the fact no longer jumps when they come. The
    game uses the shared score hold again.
  - A lie written by three or more players says "Lie by N players" and "+500 each".
  - Every fact has 7–9 decoys (was 3): 110 facts have 9, 12 have 8, 2 have 7. Decoys that might be true or didn't fit
    the sentence were taken out. The writing screen offers three ideas to tap (different per player); a tap fills the
    box. Bots use a stock lie nobody else picked, so a 12-player game no longer merges their lies.
  - Short phones: the pick puts short answers in two columns, and the pick's heading and the ideas' hint give way.
  - The reveal opens with a recorded "answers are in" line. Phone help lines for each step.
- **Word Storm:**
  - The Word Wall keeps a column for every length that has a card; a small haul is padded to three columns with the
    nearest lengths (the padding pushed out the long columns, so long words and missed words had nowhere to go).
  - Solo: no "double for a word nobody else finds" rule, and "You missed…".
  - Wall chips fit 12 players; card points are bigger and never pushed off the card; finder names shrink first.
  - While the clock runs, each score chip shows the words found; the 12-row list is gone and the grid is bigger.
  - The verdict is said when the wall has finished. Ties on the end title, line and phone. "No words yet".
  - Phone: the letter grid sizes to the screen's height, so Enter stays on a 375×667 screen (it scrolled 101 px).
- **Act Natural:**
  - Points wait for the faker's last try (no chip moves between tries, which gave the faker away). A faker nobody voted
    for earns nothing for that try.
  - Every phone's card is the same colour; the faker's says so in small type.
  - The phone says "Do it NOW" when the TV says GO, not three seconds early.
  - Vote: two columns of 48 px buttons.
  - The result in beats: suspects land with the faces of who voted for them, one beat per vote count, the top suspect
    gets a stamp (at the card's foot; a tie's stamps wrap to fit), then the spotters (or the faker) big with the line
    and +N. Drumroll, win or lose sound, confetti and the host's line on the last beat. Phones say "Here it comes…" until then.
  - "Try 1 of 1" hidden at 4 players; the talk step has its own sound; phone help lines; hidden podium removed.
- **Salad Bowl:**
  - The round card only on a round's first turn.
  - The turn result in beats: the names, the Over/Under call (its point lands on that team's score), then the
    clue-giver big with "<team> got N" and +N. A round's end shows each team's tally for the round. Result screens
    stay 8 s (turn) and 10 s (round).
  - "Team Sun, you're up." (recorded) in place of a line with the clue-giver's name, which was silent.
  - The phone header uses the teams' names. Start waits for the other team's call (all in, or 8 s); the host's "Start
    now" still works. The clue-giver's face beside their name.
- **Sketch Telephone:**
  - Phone reveal buttons show a small picture of each drawing; the chain owner's Next sits at the bottom.
  - Ties: "It's a tie!" and "Tied for most loved!" on the phone.
  - The guess screen's drawing sizes to the screen's height (375×667 scrolled 147 px).
  - Pad colour keys 44 px tall; reveal text no longer breaks words with hyphens, and the heart count never wraps.
- **Shared:** the team win flash says "Team Sun wins!" (was "win!") for team names that start with "Team".
- **Checked:**
  - All 87 unit tests (new faker test: no points before the last try, phones wait for the beats; bluff test: hearts
    only for shown lies, paid at the scores).
  - The e2e tests of all five, no page errors; bluff-e2e now plays to the end (it stopped after 200 polls).
  - Whole games to the podium and the next-game vote at the most and fewest players: Word Storm 12 and 1, Tall
    Tales 12 and 3, Sketch Telephone 12 and 4, Act Natural 12 and 4, Salad Bowl 20 and 4. No errors, no missing
    clips; silent lines: "Plenty of words got away." (no clip) and lines that hold a name. Harness Nexts only where
    a game waits on a person (Sketch's chain owner, Salad Bowl's 45 s turns).
  - Pictures of the reveals, results and podiums of all five, including the best-lie beat, the Word Wall at 12 and
    solo, Sketch's most-loved drawing before the podium, Act Natural's result beats and Salad Bowl's turn and round
    results at 20.
  - Phones at 390×844 and 375×667 with 4 and 12 players: every step 0 px of scrolling except Sketch's drawing pad
    at 375×667 (81 px; about the same before).
  - Frame rate after: all five at 59.6–60.4 fps (8 players, computer slowed 6×; no before numbers: the server here
    serves only the new code).
- **Not checked:** a real TV or phone, sound by ear, 1920×1080, a Sketch tie on screen, Salad Bowl's call wait with
  real people.

## 8 Dec 2026 · Naming clean-up in comments and internal names (held games)
- Code comments in Top Floor, Crack the Safe, Trapdoor, Word Turf, Don't Say It, Mind Meld, Letter Lists and House
  Divided, and CSS comments, now use only the games' current names.
- Internal names: Word Turf's clue-giver is `captain` in the code (was a different word), and Mind Meld's is `reader`,
  matching what players already see ("Captain", "mind reader"). The team podium in js/tv.js reads the new key. Both
  games' `REV` bumped so phones with an older copy fetch the TV's.
- Nothing a player sees or hears changed.
- **Checked:** all unit tests; whole games at 5 players in the browser, start to podium and next-game vote with no
  page errors, for Word Turf, Mind Meld, Top Floor, Crack the Safe, Trapdoor and Don't Say It; Mind Meld's and Word Turf's browser tests.
- **Not checked:** a real TV or phone; a game in progress on a TV during the update (a held game resumed mid-game from
  before this change would not find its clue-giver: admin screens only).

## 7 Dec 2026, night · Family Night: first polish pass (Doodle Bluff, Picture Charades, Straight Face, Noise Complaint, Hue Knew?)
- **All five:** ties on the end screen, the Game Over card and phones ("A and B tie!", "Tied for first!", "You came 2
  (tied) of 5"); the host says "It's a tie!" on a tie. Doodle Bluff and Picture Charades ended on a line with a name
  (never recorded, so silent): now "We have a winner." (recorded). The games' own hidden podiums are gone (the
  ceremony covers that screen).
- **Doodle Bluff:** writing the exact title (+500) landed on the chip while everyone was still voting; it now lands
  with the reveal. Naming clean-up in a comment.
- **Straight Face:**
  - The chips and phones showed the round's points 2.6 s into the reveal, before most tiles had turned. The reveal now
    tells the TV when its last tile and BUSTED moment are done.
  - The host's round line ("Caught red-handed!") waits for the last tile instead of coming as the reveal starts.
  - Short phones: the secret number, the claim pad and the special card give way before scrolling (81 px at 375×667);
    the three chip choices share one row.
- **Noise Complaint:** the reveal comes in beats: the guesses' faces slam onto the options, then the right one lights up
  with its own ding or groan, then whose noise it was with their character, then the points. The line waits for the
  right answer, the panel keeps the guessing screen's size and the voters' faces sit off the text. The Mash-up's pick
  screen (124 px too long on a 390×844 phone) puts the sounds three across and shrinks the secret first.
- **Hue Knew?:**
  - Past 8 players the matches come six at a time (furthest off first, the closest six last), one column, each page
    over the last. At 20 they were 20 small rows in two columns. The reveal is about 19 s at 20 (was 29).
  - "The cushions were" (was "was") for parts named in the plural; "A sunflower's petals?" (was "A Sunflower's Petals?").
  - The mixing screen gives way on short phones (title, swatch, slider labels, the hint, the double-points note).
- **Shared:** a played twist's note on the phone gives way on a short phone (every twist game).
- **Checked:**
  - All unit tests.
  - Whole games to the podium and next-game vote at the fewest and most players (3/12 Doodle Bluff, 3/20 Charades,
    3/12 Straight Face, 3/10 Noise Complaint, 2/20 Hue Knew?), and again at the most after the fixes for Straight
    Face, Noise Complaint and Hue Knew?. No errors, no missing clips; the only silent lines held names (now replaced).
  - Phones at 390×844 and 375×667 (12 players): every game step 0 px of scrolling after the fixes (the lobby is the
    shared one).
  - Frame rate after (8 players, computer slowed 6×); no "before" numbers.
- **Not checked:** a real TV or phone, sound by ear, 1920×1080, a remote player, the audience past the cap.

## 8 Dec 2026 · Naming clean-up in comments (more held games); Bomb Squad's first-game tips
- Code comments in Estimate & Bet, Inside Job, Bomb Squad, Deep Cut, Ten Tower, Haunted Quiz and Letter Lists, and the
  Odd Sock's comment in js/tv.js, now describe only our own games (no other products' names, no notes on where an idea
  came from).
- Bomb Squad's first-game tips on the TV described a different setup (some phones see the bomb, others read; swap who
  describes). They now match the game: one bomb on the TV for everyone, each phone holds a few rules, read them out in
  order, only the cutter cuts, the cutter changes every bomb. Not recorded lines (shown only).
- **Checked:** all unit tests. Whole games at 5 players in the browser (before these edits, comments only since) for
  Bomb Squad, Liar's Deck, Imposter, Inside Job, Mystery Manor, Gold Rush and others in the held packs.
- **Not checked:** the new Bomb Squad tips on a screen (same length as before); a real TV or phone.

## 8 Dec 2026 · Big Night In: first polish pass (Who Said That?, Bracket Battle, Werewolf, Quick Night, Brain Teasers, Pin Drop)
- **All:** ties on the end screen, the Game Over card and phones ("A and B tie!", "Tied for first!") from the shared
  winner lines. Bracket Battle and Brain Teasers ended on a line with the winner's name (never recorded, so silent):
  now "We have a winner." (recorded). The games' own podiums, hidden under the shared end screen, are gone. Phone help lines on every step.
- **Who Said That?:**
  - At 12 players the answer cards (11, over two pages) covered the quote and held the reveal: now one card per name
    guessed (with everyone who guessed it), wrong names first, the right one last, one page.
  - Two Truths and a Lie: the lie card was tinted before its beat; TRUE/LIE now land on beat 2.
  - The author line and the lie stamp carry +N and "fooled N" (the points moment). Awards on the end screen.
  - One question per topic in a game; a duplicate question removed from the bank.
- **Bracket Battle:**
  - Past 8 players only 8 answers are drawn, but every phone said "In the bracket!". Now "Sent in!", an undrawn
    player is told so on the predict screen, and the TV says "N of M answers drawn". The draw prefers different answers.
  - Vote counts and the champion carry +N; the tie line has its own beat; each result says a recorded line (was silent).
  - The end phone no longer shows the last prompt.
- **Werewolf:**
  - At 16 players the first night's directions ran into the morning: night 1 now lasts at least 26 s.
  - The verdict landed in one frame: the tally on beat 1, the verdict on beat 3, the line with it.
  - The end story ran to 25 lines at 16 players and shrank the screen: past 8 lines the quiet nights and days drop
    and it splits into two columns.
  - How-to: everyone looks only at their own phone at night (it said all eyes close).
- **Quick Night:** with no wolf in play and an innocent voted out, the TV said "The werewolves win!": now "Nobody
  wins" with a one-line why ("Nobody expected that." recorded; "Nobody wins." has no clip, silent). The role card
  gives way on a short phone (the vote scrolled 14 px at 375×667 with 10 players).
- **Brain Teasers:** two puzzles with the same answer could come up in one game: never now. The answer lands on its
  own beat (was in one frame with the board). The guess screen gives way on a short phone (scrolled 10 px).
- **Pin Drop:** the placing screen scrolled 33 px when the question took two lines: the map is measured again after
  the phone's "Your move" bar goes in, and on a short phone the map gives way (it scrolled up to 114 px at 375×667
  with a twist row). The phone said "2nd" when tied for first.
- **Shared:** js/play.js's give-way step (fitReach) now also shrinks a growing map when the screen would scroll (only
  Pin Drop has one).
- **Checked:**
  - All unit tests. e2e of Who Said That?, Quick Night and Pin Drop, no page errors.
  - Whole games to the podium and the next-game vote at the most and fewest players (Who Said That? 12/3, Bracket
    16/3, Werewolf 16/5, Quick Night 10/3, Brain Teasers 20/1, Pin Drop 20/2), and again after the fixes (all at the
    most; Quick Night, Brain Teasers and Pin Drop at the fewest too). No errors, no missing clips; silent lines only
    ones that hold a name.
  - Phones at 390×844 and 375×667: every game step 0 px of scrolling after the fixes (the lobby is the shared one).
  - Frame rate after (8 players, computer slowed 6×): 56–60 fps, Pin Drop's placing step the lowest (56.4).
- **Not checked:** a real TV or phone, sound by ear, 1920×1080, a 16-player game with real people.

## 7 Dec 2026, night · Held games, first polish pass (Top Floor, Crack the Safe, Trapdoor, Word Turf, Don't Say It, Mind Meld)
- **Ties (Top Floor, Crack the Safe, Trapdoor, Mind Meld):** the end screen crowned whoever was listed first. Now the
  shared `winnerLine` ("A and B tie!") on the end screen and the Game Over card; phones say "Tied for first!" or
  "(tied)". The games' own hidden podiums are gone (the ceremony covers that screen).
- **Mind Meld:**
  - Content clean-up: 16 scales replaced by new ones, with bot clues (plain opposites like Cold/Hot stay). Their
    "X to Y" lines have no clip yet, so they are silent until recorded.
  - The end line held a name (never recorded, so silent): now "We have a winner." or "It's a tie!". A dial dead on
    gets a recorded "Spot on!" / "Nailed it!" / "Exactly right." instead of a line with names.
- **Word Turf:**
  - Content clean-up: a new board word list (416 concrete words, many with two meanings). REV bumped.
  - A three-letter board word (Ant, Ink) blocks only itself and its plural, so clues like "giant" or "pink" go through.
  - The captain's phone ran 220 px past a 390×844 phone and split long words mid-word: seven- and eight-letter words
    get a smaller size, and the help gives way (closer, then only the trap warning, then none) before scrolling.
- **Don't Say It:** the phone's score line says the teams' own names (it said Sun/Moon whatever they were called). The
  watching team's card + buzzer (166 px too long on 390×844) and the ban + Over/Under screen (61 px) now fit at 390×844
  and 375×667.
- **Shared:** a round buzzer, the Over/Under call box and the ban box give way before a phone scrolls (only when the
  screen would otherwise scroll). The play-through and phone-shot scripts keep the TV's test admin link so held games
  can be played through.
- **Checked:**
  - All unit tests.
  - Whole games to the podium and next-game vote at the fewest players (2 Top Floor, 2 Crack the Safe, 1 Trapdoor,
    4 Word Turf, 4 Don't Say It, 2 Mind Meld; a Mind Meld tie came out as "It's a tie!" and "Ava and Tom tie!") and at
    the most. No errors. Silent lines: the safe values "1" and "5", and the host reading a Word Turf clue aloud.
  - Phones for Word Turf and Don't Say It at 390×844 and 375×667: 0 px of scrolling in play after the fixes.
- **Not checked:** a real TV or phone, sound by ear, frame rate (no TV change), the e2e tests of these games.

## 8 Dec 2026 · Trivia Board, Crowd Pleaser, Light It Up: polish pass after the 7–8 Dec rework
- **Trivia Board:**
  - Reveals come in beats. The guess that ends a clue is an answer card (character, guess, ✓/✗, points flying to the
    chip), then the answer as the biggest line; "Nobody got it." first when nobody did. The host's line waits for
    its beat. The Everybody card and each Last Card row reveal the same way; Last Card rows are larger, two columns
    past six players, Next inside the card, 3 s a step.
  - A wrong buzz shows on the card while the buzzers reopen: character, guess, ✗ and the points lost; a recorded
    "wrong" line and a sound that rotates with its kin.
  - The buzzers open with a rising sting and a recorded "go" line, after the host has read the clue.
  - On the spot: 🎯 flies from the caller to the target; the phone says how many are left and greys out once used;
    the target's phone says "Ava put you on the spot!" (was "You buzzed!").
  - Ties use the shared tie line; the end says "We have a winner." (recorded; was a line with a name, silent). REV bumped.
- **Crowd Pleaser:** a round's points land in beats: the missed answers turn over, then "Team Sun +68 · Team Moon +32"
  big, then each team box swaps to its new total with "+68" rising off it (the boxes jumped at once while answers were
  still turning, and the host said the points early). Round end 7 → 9.5 s. The opener's second try now gets its cue
  (the game counts steps); its line "Nobody matched. One more try, everyone." has no clip yet (silent). Team boxes list
  their players' characters; the guess card shows the guesser's.
- **Light It Up:**
  - The puzzle's letters were at 60% with a grey pill behind each row (the prize rows' `.prow` style also matched the
    board); full brightness now.
  - Final Glow: the verdict and points are their own beat after the answer, with the sound and flash.
  - Ties use the shared tie line on TV, phone and narration; the end says "We have a winner." (recorded); no hidden own
    podium under the shared ending. REV bumped.
  - The phone's letter pad gives way before scrolling (calling after a missed solve on a Daredevil tile scrolled
    70–88 px at 390×844).
- **Checked:**
  - All unit tests.
  - Whole games to the podium and next-game vote at the fewest (2) and most players (Trivia Board 12, Crowd Pleaser
    16, Light It Up 10) after the fixes: no errors, no missing clips. Silent lines: names, the Crowd Pleaser retry
    line above, and "The answer was Iran.": 91 of Trivia Board's 627 nobody-got-it lines ("The answer was …") have
    no clip yet (the questions all do but one).
  - Frame rate before and after (8 players, computer slowed 6×): all about 60 fps, p95 17 ms, both times.
- **Not checked:** a real TV or phone, sound by ear, the slow TV box, 1920×1080.

## 8 Dec 2026 · Mystery Night polish: Imposter, Liar's Deck, House Divided, Pull It Off, Doodle Dash
- **Imposter:**
  - The end card waits face down until a player holds their button, but the "Caught!"/"Got Away!" title card, the
    win or lose sound and the host's line all came over the face-down card. Now the card is the moment, and the line
    waits until it has turned (shared, below).
  - The guess screen ("Caught: …") now shows the caught player's character, so the spotlight has someone to land on.
  - Phone discuss screen at 12 players (216 px past the bottom on a 390×844 phone): the clue list closes up, then goes
    two to a row, before the screen scrolls. On a 375×667 phone the vote puts names three to a row (was 55 px too long).
- **Liar's Deck:**
  - During the reveal, phones showed the new points and the cards a caught liar takes back while the TV was still
    turning the first stack. Phones keep the points and hand from before the reveal until the TV is done.
  - Ties: fewer cards left still breaks a points tie; the same points and cards now read "A and B tie!" on the TV and
    title card, "Tied for first!" on phones.
  - The call list (170 px too long at 7-8 players) puts the buttons two to a row once the screen has to give way; on a
    375×667 phone the text gets smaller, then the siren and your own hand give way (your hand isn't needed to call).
  - "1 Ace" (was "1 Aces") on phones. REV bumped.
  - Called players now keep "Caught!" or "Honest" on their seat after their moment (only uncalled ones kept a tag).
  - How-to, guide and a comment: a caught liar takes one card per caller, two at most (as the code does).
- **House Divided:** the end line held a name (silent) and ties crowned whoever was listed first: now "We have a
  winner."/"It's a tie!" (recorded), ties named on the TV and title card, "Tied for first!" / "You came 2 (tied) of 3"
  on phones; its own podium under the ceremony is gone. The perfect-split line deals from four (three recorded), and it,
  the confetti and the friend reads land with the points instead of before the YES/NO bar. New line to record:
  "A perfect split!".
- **Doodle Dash:** ties on the TV, title card and phones; its own podium under the ceremony is gone. From six finders
  the result rows sit two to a row so 12 players fit the panel.
- **Pull It Off:** the end message names everyone on top in a tie ("Top agents: A & B").
- **Shared (js/tv.js):** a held full-screen card (hold to reveal) keeps the host's line until it has turned, about
  1.7 s after. Every game whose full-screen reveal card waits for a hold (Imposter, Act Natural and 16 others).
- **Checked:**
  - All unit tests.
  - Whole games to the podium and next-game vote at the fewest and most players (4/12 Imposter, 3/8 Liar's Deck,
    3/16 House Divided, 3/12 Doodle Dash), the most again after the fixes: no errors, no missing clips, no silent lines.
    An Imposter round forced to a catch: the line comes after the card turns, the character shows on the guess screen.
  - The browser tests for Imposter, Liar's Deck, Doodle Dash and Pull It Off (House Divided has none).
  - Phones at 390×844 and 375×667: every game step 0 px of scrolling after the fixes (the lobby is
    the shared one).
  - Frame rate before and after (8 players, computer slowed 6×) at the moments that changed (Liar's Deck reveal,
    Doodle Dash result, Imposter guess screen): 60 fps both, no change.
- **Not checked:** a real TV or phone, sound by ear, TV pictures at 1920×1080, a remote player, a Liar's Deck tie on screen (code
  only), an Imposter round where the imposter steals it.

## 8 Dec 2026: GOAT Toss says how the goats butt heads (Tom)
- The goats have no painted spot (the pieces never had one; only the code's names for the two lying-down landings
  did). The rule now reads by which way they face: two goats lying face to face butt heads and lose the turn, two
  facing the same way nap (1). How-to step 4 and both phone hints say so; the code's landing names are "Lying, facing
  left/right" (never shown to players). Scores, odds and pictures unchanged.
- **Verified:** unit tests 87/87; the GOAT Toss browser test; phone pictures at 390×844 and 375×667 (0 px of
  scrolling in play; the lobby is the shared one).
- **Not checked:** a real TV or phone; the two-player turn screen's hint was checked in code only.

## 8 Dec 2026 · Showtime (held): first polish pass (Deep Cut, Caption This, Mystery Manor, Line Up)
- **All four:** ties on the end screen, the Game Over card and phones ("A and B tie!", "Tied for first!") from the
  shared winner lines; the games' own podiums, hidden under the shared end screen, are gone. Phone help lines on
  every step.
- **Deep Cut:** at 20 players the reveal listed a row per player (16 rows): the panel grew so tall the whole TV screen
  shrank to half size, and the same answer came up again and again for 15 s. Now one row per answer with everyone who
  said it ("Dax, Lu, Oz", "3 said it: half", "+5 each"), two columns past 7 answers, one beat per answer.
- **Caption This:** the vote phone at 10 players scrolled (up to 147 px at 375×667): "Not your own." moved to the top
  bar; the heading, then the picture, give way on a short phone. The host says "Final round, double points!"
  (recorded) on the last picture.
- **Mystery Manor:**
  - The accuse phone ran 262 px past the bottom at 390×844 at 10 players: the character card steps aside and all three
    lists are three across (44 px buttons); on a short phone the characters' titles, then rooms and tools already
    ruled out, give way. The act screens' clue list tightens too.
  - It ended with no podium (the game listed no scores): the end screen now gets each player's points.
  - The reveal in beats: the truth, then the votes against each guest, then the points landing.
- **Line Up:** the ordering phone scrolled 10–17 px at 375×667 with the twist row and long names: the list, then the
  round line, then the type size give way. "Time's up!" (recorded) when nobody sent a line (the old line had no clip).
- **Checked:**
  - All unit tests; the e2e tests of all four, no page errors.
  - Whole games to the podium and the next-game vote at the most players (Deep Cut 20, Caption This 10, Mystery Manor
    10, Line Up 20) before and after the fixes, and at the fewest (2, 3, 4, 2) after. No errors, no missing clips, no
    silent lines after the fixes.
  - Phones at 390×844 and 375×667 (10 players): game steps 0 px of scrolling after the fixes (the lobby is the shared one).
  - Frame rate before and after (8 players, computer slowed 6×): 59.6–60.4 fps both times. The frame-rate script now
    keeps the TV's test admin link, so held games can be measured (it measured the lobby before).
- **Not checked:** a real TV or phone, sound by ear, 1920×1080 pictures, a remote player, Mystery Manor with real
  people talking.

## 8 Dec 2026 · Quiet Night: first polish pass (Clue Crew, Letter Lists, Yes No Maybe, Silly Story, Top Spot)
- **Ties (Letter Lists, Yes No Maybe, Silly Story, Top Spot):** the end screen crowned whoever was listed first (Letter
  Lists' phones also ranked by name). Now the shared `winnerLine` on the end screen and the Game Over card; phones say
  "Tied for first!" or "(tied)". Yes No Maybe's end line held a name (silent): now "We have a winner." or "It's a tie!".
  The games' own hidden podiums are gone.
- **Clue Crew:**
  - The host said "Every clue cancelled out! Take a wild guess." before every guess, even with clues on the board.
    Now only when every clue cancelled.
  - The guess phase was silent (no clip for its lines): recorded wordings joined the pool ("What is it?", "Moment of
    truth."), and "A pass." became a recorded "Good try." / "Not this time." until it is recorded.
  - The result card (the guess, "It was …") came up before a single clue had turned; it now waits for the game's own
    reveal (clues, the guess, then the word).
- **Letter Lists:** the answer sheet ran 97 px past a 390×844 phone; the letter, labels, boxes and Done button give way
  in three steps (0 px at 390×844 and 375×667).
- **Shared:** a game name longer than 12 characters gets a smaller size in the phone header instead of being cut
  ("Yes, No, Ma…"). tools/perf.mjs can open held games and stops if a game did not start (it measured the menu).
- **Checked:**
  - All unit tests; e2e for all five games.
  - Whole games to the podium and next-game vote at the fewest and most (Clue Crew 3/12, Letter Lists 2/12, Yes No
    Maybe 4/12, Silly Story 2/12, Top Spot 2/20). No errors, no missing files.
  - Phones at 390×844 and 375×667: 0 px of scrolling in play after the fixes.
  - Frame rate before and after (8 players, computer slowed 6×): 59-60 fps and a slow frame of 17 ms in every game,
    before and after.
- **Not checked:** a real TV or phone, sound by ear, a remote player.

## 8 Dec 2026 · Quiet Night end checks; the 3 a.m. prompt; sweep tool
- **Crowd Pleaser / Top Spot:** the host's sentence splitter cut "Wide awake at 3 a.m., you…" at "a.", so it played as
  three clips ("Wide awake at 3 a." / "m." / ", you…"). Now "Wide awake at 3 in the morning, you…": no clip yet, so it
  is silent until recorded. Every other a.m., Jr. or Mt. in the banks is only shown (bot answers, secret situations,
  accepted spellings), never spoken; Mr., Mrs., Ms., Dr., St. and vs. were already kept whole.
- **Letter Lists:** on the TV board a long answer ran under its corner badge (✓ = ✗ 👎); it now stops short of it.
- **tools/sweep.mjs:**
  - Held games had no launcher card, so the sweep reported them clean with no phase played. It now keeps the test
    admin link (as perf, phoneshots and play-through do) and lists "did not start" or "stopped at the cap".
  - The next-game menu drawn in the game page (Clue Crew) counts as the end screen.
  - Overlaps are measured on visible text, line by line: text still faded out before its entrance, or a sentence that
    wraps, no longer counts. A real overlap is still caught.
- **Checked:** sweep of Clue Crew, Letter Lists, Yes No Maybe, Silly Story, Top Spot (CAP 10 min): every game to the
  end screen; no TV text off screen, cut or overlapping at 960×540; no phone scrolling at 375×667; no repeated redraws;
  no errors. All unit tests.
- **Not checked:** a real TV or phone, sound by ear.

## 8 Dec 2026 · Wild Night and Haunted Quiz polish: Shake It, Ten Tower, Point Taken, Draw What I Say, Mix-Up Monster, Control Room, Haunted Quiz
- **Ends, all seven:** the end screen, title card and phones crowned whoever was listed first in a tie. Now "A and B
  tie!" (or "A three-way tie!") on the TV and title card, "Tied for first!" / "You finished 2nd (tied)" on phones. In
  Shake It's Duels the last one standing is still the winner. The games' own podiums under the ceremony are gone.
  REV bumped in all seven.
- **Haunted Quiz:**
  - Phones showed what you found (treasure, dust, BOO!) and the new points as the TV started opening the spots one at
    a time, the ghost's last. Phones now say "Watch the TV…" and keep the old points until the last spot has opened.
  - The end line held a name (silent): now "The night is over. A winner." / "A tie." (recorded in the night voice).
  - On a 375×667 phone the four spots ran 114 px past the bottom: they go two to a row when the screen has to give way.
- **Control Room:** after a shift where the ship fell apart, every later shift was called "Hull breach!" and got the
  broken-ship line, however it went. Each shift starts with a whole ship again. The phone panel at six controls gives
  way before it scrolls (closer controls, then levers and dials with their name beside the buttons). "We survived.
  Barely." had no clip: now a recorded wording.
- **Ten Tower:**
  - The answer box was squeezed to a sliver beside Go on every phone (the shared full-width form button): the box now
    takes the row and Go sits at its end.
  - On a 375×667 phone the list of ten packs closer and the "three wrong guesses" reminder steps aside (the three ✕
    stay).
  - "Not a single floor. The tower is embarrassed for you." had no clip (silent): a list nobody found anything on now
    gets a recorded line from the shared pool.
- **Draw What I Say:** with one or two copies, each copy was drawn bigger than the real picture; copies now take a
  third of the row at most. The describer's picture gets smaller in steps on a short phone (102 px too long at 375×667).
- **Mix-Up Monster:** three host lines with no clip switched to recorded wordings. On a 375×667 phone the drawing
  pad's tip and canvas give way (body and legs ran 78-103 px past the bottom).
- **Point Taken:** "Next debate. New topic, new victims." had no clip: now "Fresh topic." The how-to said everyone gets
  a turn to debate; a game has up to five debates, so past ten players not everyone does. The how-to and a comment
  now say so.
- **Shake It:** Tilt Maze's board gets smaller in steps on a short phone (125 px too long at 375×667).
- **Shared (css/app.css):** the drawing pad (Draw What I Say, Mix-Up Monster, Doodle Dash, Doodle Bluff, Sketch
  Telephone) gets a smaller canvas and tip only at the last give-way step, when a screen would otherwise scroll.
- **Checked:**
  - All unit tests (Haunted Quiz's test now checks the phone waits for the TV); the browser tests for Shake It and
    Haunted Quiz.
  - Whole games to the podium and next-game vote at the fewest and most players (Shake It 2/10, Ten Tower 1/16, Point
    Taken 3/16, Draw What I Say 3/10, Mix-Up Monster 3/10, Control Room 2/8, Haunted Quiz 2/10): no errors, no missing
    clips; silent lines only Haunted Quiz's night voice (not recorded yet). Again on a 375×667 phone after the fixes:
    Draw What I Say 3, Shake It 2 with Tilt Maze, Control Room 8 (six controls in the third shift).
  - Phones at 390×844 and 375×667: every game step 0 px of scrolling after the fixes, except Mix-Up Monster's vote for
    a moment while the host speaks (0 once he is done).
  - Frame rate before and after (8 players, computer slowed 6×): 58-60 fps and a slow frame of 17 ms in every game,
    before and after.
- **Not checked:** a real TV or phone, sound by ear, real phone motion in Shake It (the tools send made-up readings),
  TV pictures at 1920×1080, a remote player.
- **Seen, not changed (shared):** the winner's phone on a 375×667 phone scrolls 34 px at the end (pose picker plus
  next-game list).

## 8 Dec 2026 · Phones: the end of a game gives way before it scrolls
- On a 375×667 phone the winner's end screen (victory pose, standing, next-game vote, share button) ran 84 px past
  the bottom; Word Turf's end board 60 px and Sketch Telephone's drawing 134 px under the vote. The end screen now
  gives way in the usual steps: closer cards and shorter vote buttons (still 44 px), then the standing goes (the pose
  card already says you won; rule 17's "no standing"), then the game's own board or drawing under the vote gets
  smaller. Every game's end screen (css/app.css, next to the next-vote rules).
- Sweep of Shake It, Ten Tower, Point Taken, Draw What I Say, Mix-Up Monster, Control Room, Haunted Quiz (CAP 10 min):
  every game reached its end screen; no TV text off screen, cut or overlapping at 960×540; the only phone scroll was
  this end screen (Shake It's winner); no errors. Shake It's "go" showed 0.9 redraws a second: the test phone plays
  (its own shake count); an idle phone in each of the ten events redraws 0-0.3 times a second.
- **Checked:** the end screens of Shake It (the real phone made the winner), Word Turf, Sketch Telephone and Crowd
  Pleaser at 375×667 and 390×844: 0 px of scrolling (whole games to the next-game vote with a phone of each size). All
  unit tests.
- **Not checked:** a real phone; TV frame rate (phone-only change).

## 8 Dec 2026 · End checks: free shelf and sold packs (34 games)
- **Bingo:** the BINGO! +1 stamp covered the winner's name over the card; it now sits on the card's top edge, under the
  name.
- **Phones at 375×667 that ran past the bottom, now 0 px:**
  - Picture Charades, the actor's screen: 6 px with 4 players to tap, much more with up to 19. The picture shrinks,
    then steps aside (the word stays); the names go three across from 7 and four across from 13, each 44 px tall.
  - Sketch Telephone's reveal (up to 7 steps to heart, plus Next on your own chain): 65 px. Smaller drawings, then
    two across, then the hint lines step aside.
  - Brain Teasers, a photo puzzle with the twist row: 13 px. The photo gives way with the card.
  - Fill in the Funny's final vote with four two-line headlines: 9 px. Shared: on the last give-way step a screen's
    title drops to 24 px (any game, only when it would otherwise scroll).
- **Host lines at the end of a game held a player's name, so they played silent:** Sketch Telephone ("Ava got the most
  hearts!"), Blackjack, Act Natural, Hearts and Go Fish. Each now says the recorded "We have a winner." ("It's a tie!"
  on a tie as before); Blackjack keeps "The table is closed!" and Go Fish "All the sets are made!".
- **Crowd Pleaser:** "Nobody matched. One more try, everyone." had no clip and played silent; the host now says the
  recorded "One more try." (the TV still says nobody matched).
- **Checked:**
  - tools/sweep.mjs (CAP 10 min, 25 for the long ones) on bingo blackjack bluff bowl bracket charades clock copycat
    crowd doodle ducks faker fib freeze funny gofish grid hearts hunt memory pindrop potato quick rebus rps shade sketch
    sound spin straight trivia werewolf whosaid: every game reached its end screen. The other TV overlaps it lists are
    stamps, flips and pops that are meant to sit on top. Light It Up's watching phones redraw while someone types a
    solve, which is meant to happen.
  - e2e for every one of those games that has one; all unit tests.
  - Each fix measured on a phone at 375×667 (19 names put in by hand for Picture Charades, 7 steps and Next for Sketch
    Telephone). Phone pictures at 390×844 of Picture Charades, Fill in the Funny, Brain Teasers and GOAT Toss: 0 px.
- **Not checked:** a real TV or phone, sound by ear, a real 20-player game of Picture Charades. Werewolf: Quick Night
  can't be swept on its own: it is a mode on the Werewolf card, so the sweep has no card to start. Its e2e passes.

## 8 Dec 2026 · End checks of 15 held games (lane B sweep)
Imposter, Liar's Deck, House Divided, Pull It Off, Doodle Dash, Word Turf, Deep Cut, Caption This, Mystery Manor, Line Up, Top Floor,
Don't Say It, Mind Meld, Crack the Safe, Trapdoor.
- **Reveal card:** on the small card that stays on screen (Imposter, and every game that uses the shared reveal card)
  the stamp sat over the name and hid "was the imposter" at every TV size. Face and name now sit higher and the stamp
  lands below them; the big reveal is unchanged.
- **Phones, the winner who is also the host:** pose, place and the next-game picker together ran past a 375×667 phone
  (Crack the Safe, Mystery Manor); closed by the shared end-of-game give-way above (83ba60a1).
- **Top Floor:** two players on one floor had their names run into each other ("Bot ABot Cleo"). Names hide from two
  players on a floor (was three); faces stay.
- **Word Turf phones:** words broke mid-word on the board ("HAMMOC / K", "WINDO / W"). All 416 words fit on one line at
  360–390 px. (The end screen running past the phone is closed by 83ba60a1.)
  The captain's clue screen ran 80 px past a 375×667 phone once the host stopped talking (board, word box, number box,
  Send): the word and number share a row, and at the last step the captain's tiles (read, not tapped) get shorter. 0 px,
  Send in reach. The host reading the clue ("Ocean, 2.") stays silent: players type the clue, so it has no recording.
- **tools/sweep.mjs:** text lines are measured inside their own box (a big word under a small label is not an overlap).
- **Checked:** sweep of all 15 with CAP 10 min (TV 960×540, phone 375×667), then the six with findings again after the
  fixes: every game to its end screen, no TV text off screen, cut or overlapping, no phone scrolling, no repeated
  redraws, no errors. Pull It Off is a side game (it never starts on its own), so the sweep cannot play it; its e2e
  test covers it. e2e tests of the ten games that have one, one at a time. All unit tests.
- **Not checked:** a real TV or phone, sound by ear, 1920×1080 by eye.

## 8 Dec 2026 · Crowd Pleaser, Imposter and Clue Crew: fresh-eyes fixes (lane B)
- **Team podium, every team game (Word Turf, Salad Bowl, Don't Say It, Crowd Pleaser):** tied teams share the top
  step and the title reads "It's a tie!" (a 0–0 game crowned the first team listed while the host said it was a tie).
- **Crowd Pleaser:**
  - Round end: phones keep the old totals until the next round (they showed the new score while the TV box still read
    0), and the header's running "This round" tally leaves at the round's end, so the points first appear on their beat.
  - Scramble: the 15 s clock starts after the "Scramble!" title card (it covered about 3 s of it).
  - Team member names on the TV are bigger (about 7 px at 960×540 with 16 players).
- **Imposter:**
  - With 7 or more players, a phone that had sent its clue showed "Clue sent!" over "Get your clue ready": the sent
    clue now counts as given.
  - The vote result comes in steps: the tally, then "Caught: …", then the line and clock.
  - The end shows the vote tally (it was never on the TV when the imposter escaped) and the points rise from each
    player's row once the big reveal has gone. No podium is on purpose (6 Dec).
  - The small reveal card stayed face down after the big reveal (a redraw built it again): a redraw now carries on from
    where it was. Shared: every game with the small reveal card.
- **Clue Crew:**
  - Everyone guesses at least once: 11 and 12 players get 11 and 12 words (was 10, so two never guessed); about 2–3
    minutes more at 12 players.
  - When every clue cancels, one card says so ("Every clue cancelled out!" with "All 4 matched each other"), not that
    card plus a second "4 clues cancelled out" line.
  - More room between the clue cards and the "The word was" card.
- **Checked:** play-throughs at the fewest and most players of all three (2 and 16, 4 and 12, 3 and 12; two real
  phones at the most): every game to its end, no errors, Clue Crew at 12 ran 12 words, Imposter's card stays face up
  to the end and its points rise after the reveal. Phone pictures at 375×667 of Crowd Pleaser and Imposter: no game
  screen scrolls. e2e of all three; all unit tests.
- **Not checked:** a real 0–0 Crowd Pleaser end (code only; no tie came up), a real TV or phone, sound by ear.
## 8 Dec 2026 · Fresh-eyes review fixes: Werewolf, Quick Night, Mystery Manor, end screen, cheers (lane A)
- **Werewolf, role at a glance:** the morning tip ("Your job as Villager" in the role's colour) is a neutral "Your tip"
  box that shows the role and advice only while held, like the role card. The vote says the same line to everyone (the
  wolf's "Never vote for your packmate" is gone). **Quick Night:** the starting card (a wolf's is dark red) and what you
  learned sit behind the same kind of hold in the morning, day and vote.
- **Werewolf, verdict:** the voted-out player's chip stays as it was, role hidden, until the card turns (beat 3); their
  phone says "The verdict" with everyone else's and only turns to "You're out" at the next night.
- **Werewolf, vote clock:** the vote has no clock now (it showed the day's leftover 2:33 and then waited for the host).
  It ends when everyone has voted, or with the host's Close the vote.
- **Werewolf:** the day bar no longer says "Nothing to tap yet" above Ready to vote. A night with no attack says
  "Everyone survived!" (recorded; "A quiet night." was not). Everyone on the winning side now gets tonight's points (no
  one did). At the end with a big village the story spans the screen and the roles under the houses are bigger.
- **Werewolf and Quick Night phones:** name lists go two across from 5 names and three across from 11 (night, vote,
  ghost guess). 8 players at 375×667: night and vote 0 px (were 84 and 199). The ghost screen drops its own "watch
  quietly" line (the bar says it) and the hint gives way: 16 players, 0 px (was 224).
- **Mystery Manor:** the thief's own card looks like everyone's (it was red). The title card says "The truth" with no
  name or outcome; each guest's accusation comes as answer cards, six at a time; then the truth and "Case closed!" or
  "The thief got away!", then the votes, then the points. Phones wait during the reveal (they showed +N and the answer
  first). Accuse and My clues share a row: 10 players at 375×667, 0 px (was 71). Clue cards on the TV are bigger.
- **End screen (every scored game):** tonight's standings list everyone up to 16 (was 8), in two columns past 8, read
  down each column; level players share a place (1, 1, 3). The end screen refits when it grows later (votes, pictures).
- **Phones (every game):** the cheer buttons are 44 px wide at 375 (were 39).
- **Considered, not done:** the team podium for Werewolf. The ceremony would cover the "Who were the wolves?" card and
  the story; it needs the ceremony to wait for the held card first.

## 8 Dec 2026 · Five more games: ties, reveals that wait for the TV, phones that fit
- Gold Rush, Going Once, Estimate & Bet: a tie at the end crowned whoever was listed first. Now "A and B tie!" on the
  TV and the "Game Over" card, "Tied for first!" or "2nd (tied)" on phones (REV bumped). Gold Rush's and Estimate &
  Bet's own podium under the ceremony is gone. Going Once's final card shows every tied builder with a "Tie" stamp.
- Estimate & Bet: phones said the answer and the points while the TV was still turning the guesses. They now say
  "Watch the TV…" and keep the old score until the TV's cards have played; the TV's score list waits too (REV
  bumped; the unit test checks it). The winner's line had no clip; now "We have a winner." or "It's a tie!".
- Gold Rush: each reveal line shows the player's character; a hole in an empty bag no longer reads "−0".
- Inside Job: the traitor's role card had no style (its class had no rule): now the purple card beside the crew's
  blue one. The leader's pick at 9-10 players ran 18 px past a 390×844 phone: the role card gives way first.
- Going Once's bid screen (108-115 px) and Estimate & Bet's bet at 5-8 players (89 px) ran past a 375×667 phone:
  the three raises go side by side, the bets two across (buttons stay 48 px).
- Bomb Squad: with 2-3 players one phone holds all five rules and ran 41-82 px past a 390×844 phone; the rules give
  way (wire buttons keep their size). "Three strikes" after 4-5 bombs had no clip: now "So close!".
- Shared: a phone's standing waits while the TV still has a hold-to-reveal card to turn (Going Once's phone said
  "3rd" under the winner card), and the next-game vote waits for the last card (Inside Job's "Who was it?") (js/play.js,
  js/tv.js). Only games with hold-to-reveal cards are affected.
- **Checked:**
  - All unit tests (Estimate & Bet's test now checks the phone waits for the TV); the browser tests for Gold Rush,
    Estimate & Bet, Inside Job and Bomb Squad (Going Once has none).
  - Whole games to the end and the next-game vote at the fewest and most players (Gold Rush 2/12, Going Once 3/8,
    Estimate & Bet 2/20, Inside Job 5/10, Bomb Squad 2/8): no errors, no missing or silent lines. A tie seen on
    screen in Estimate & Bet. The Estimate & Bet phone seen waiting 12 s through four cards, then "+3" for 8 s.
  - Sweep of all five (CAP 10 min): every game reached its end screen, no phone scroll, no redraws, no errors.
  - Phones at 390×844 and 375×667 for every step the tools reach: 0 px of scrolling after the fixes (the lobby's
    survey aside). Inside Job's pick as leader (crew and traitor) checked by rebuilding the screen at both sizes.
  - Frame rate before and after (8 players, computer slowed 6×): 59-60 fps and a slow frame of 17 ms in every game,
    before and after.
- **Not checked:** a real TV or phone, sound by ear, a remote player, TV pictures at 1920×1080.
- **Seen, not changed (shared):** the reveal card's big stamp covers the names when there are 3-4 of them (Inside
  Job's traitors; Imposter uses the same card).
## 8 Dec 2026 · Werewolf: the turned card no longer covers text (lane A)
- The OUT stamp on Werewolf's turned card (morning and verdict) sat over the player's name; it now lands on the picture.
  The heading, story and clock beside the card keep to their side of it (their boxes ran under it, which the sweep
  counted as overlaps). Werewolf's own card only; the shared reveal card (Imposter, Inside Job, the wolves at the end) is
  a different one and is unchanged.
- **Checked:** 8 and 16 players at 960×540 and 1920×1080, morning and verdict: stamp, name, role and the text beside
  the card no longer meet. Frame rate the same before and after (perf, werewolf). Werewolf e2e; all unit tests.
- **Not checked:** a real TV.

## 8 Dec 2026 · Secret games: phones that gave a role or a verdict away (lane B)
Checked Act Natural, Pull It Off, Liar's Deck, House Divided, Word Turf and Don't Say It with two real phones each, for
a phone that shows a role or secret at a glance after the secret is dealt, and a TV or phone that shows who was caught
before the reveal.
- **Act Natural:** after the card, the faker's phone said "Stay calm. Blame someone else." (everyone else: "Look around.
  Who is faking?"), and after a missed vote a green "Still hidden…" (everyone else: "Not yet… one more try"). Every
  phone now reads the same until the TV shows the result; the top line while reading the card is the same too.
  At the faker's last try the points reached phones under "Here it comes…" (a right vote's +2 told the voter the
  faker was caught): the points now wait for the reveal on the TV and on phones.
- **Liar's Deck:** the play line said "You have none. Time to bluff!" on a hand with no real cards. Every hand now gets
  the same line.
- **Word Turf:** the captain's phone showed the whole colour key all game, also while teammates guessed beside them.
  The colours now show while the captain gives the clue (and at the end); the rest of the time they sit under a
  "Hold to see the colours" button (not a move: the top line still says to watch the TV).
- **No change needed:** Pull It Off (missions only inside the 🕵️ sheet, which closes), House Divided (no roles; votes
  appear on the result), Don't Say It (guessers never get the card; the giver and the other team do, by design).
  Verdicts: the TV rosters and phones held the result until the reveal in all six.
- **Checked:** play-throughs with two real phones of all six (Act Natural, Liar's Deck and Word Turf again after the
  fixes); phone pictures at 375×667 of the three changed games; their e2e tests; all unit tests.
- **Not checked:** a real phone across a real couch; Pull It Off's play-through (a side game never starts on its own;
  its e2e covers it).
## 8 Dec 2026 · Shared reveal card: the stamp clears three or four names (lane A)
- On the small reveal card that stays on screen (Inside Job's traitors; every game using js/reveal.js), three or four
  names ran down into the stamp and hid "were the traitors". With three or more faces the names and line are smaller
  and start higher, so they end above the stamp. The stamp can use the card's width (it had half, so "GOT AWAY" broke
  in two and stood twice as tall) and on the small card it is a little smaller, one line, inside the card. The big
  full-screen card is unchanged; it already cleared the names.
- **Checked:** the card alone with 1–4 names (short and long) at 960×540 and 1920×1080: stamp clear of faces, names and
  the line in every case. Inside Job at 10 players (4 traitors), Imposter at 12, Werewolf's "Who were the wolves?" at 16
  (3 wolves), each at both sizes: clear. Frame rate the same before and after (perf, missions). e2e of Inside Job,
  Imposter and Werewolf; all unit tests.
- **Not checked:** a real TV.

## 8 Dec 2026 · Decisions batch, lane 0: copy and pack lists
From Tom's 8 Dec decisions (158 picks; build plan in the ignored polish/ folder).
- **Packs:** Inside Job moves to Mystery Night (hidden traitors fit "someone at the table is lying") and Doodle Dash to
  High Stakes (C135). Neither pack is on sale yet.
- **Family Night blurb:** "Mixed ages around one TV. Draw it, act it, hear it, guess it." ("Little reading needed" fit
  Doodle Bluff and Noise Complaint less well; C118.)
- **Top Spot:** a blurb and box tag of our own ("Play it safe or chase a long shot."; C053). The box picture is redrawn
  with the renames.
- **site/compare.html:** no other company or product is named; the columns are kinds of service (C022).
- **CLAUDE.md** opens with "Party games for the TV" (C015).
- **Checked:** all unit tests (87/87). **Not checked:** the compare page in a browser; the Top Spot box (not redrawn yet).

## 8 Dec 2026 · Decisions batch, lane 1: shared code
- **Lobby (C065):** the survey folds to one line, "📋 Quick survey · tap to answer", until tapped; once opened it stays
  open for the next questions. Its footnote said "Crowd Says" (an old name): now Crowd Pleaser.
- **Twists (C069):** at most two announcements over a reveal. With three or more twists settled in a round, the biggest
  swing flies, then one line sums up the rest ("…and 4 more twists settled"). Every twist still counts in the stats.
- **Hold-to-peek chip (C129, C125):** `peekChip` / `wirePeeks` in js/ui.js (wired after every phone draw). The same
  dashed chip on every phone; the secret shows only while held. Used for Imposter's word (clues, your turn, discuss),
  Act Natural's card (read and go) and Quick Night's first look. Also in Imposter: the role card had a red border for
  the imposter before it was held, and only the imposter's vote screen had an extra line; both gone.
- **Werewolf's end (C143):** Werewolf now ends on the team podium (Village / Wolves). The shared ending waits for the
  last big card ("Who were the wolves?", any held card) to turn and clear, then the story ("How it happened") gets its
  own beat, then the podium, then the final results. The end screen stays hidden until the next overlay is up.
- **Hue Knew? (C117):** the phone's clock follows the TV's deadline (it counted the full time from when the phone saw
  the round, so a title card or a twist made it end 2-3 s early). REV bumped.
- **Checked:** all unit tests (87/87); e2e of the survey (updated for the fold), Imposter, Quick Night, Hue Knew? and
  Inside Job; phone pictures at 390×844 of the folded survey and of the chip closed and held in Imposter, Act Natural
  and Quick Night; Hue Knew?'s phone and TV clocks side by side for two rounds (same second); whole Werewolf games at
  5 players three times (card, story beat, podium, final results, next-game vote) and Inside Job at 5.
- **Not checked:** a real TV or phone; Werewolf at 16; a twist-heavy round at 20 players on screen (the cap is by code
  only). The play-through's overlap check counts Werewolf's board under the end screen (which covers it); not real.

## 8 Dec 2026 · Decisions batch, lane 2: renames
- **New names** (distance from look-alikes, Tom's picks in the decisions batch): Tall Tales → Spin a Yarn, Act Natural →
  Odd Hand Out, Copy Cat → Pattern Parrot, Word Storm → Tile Trail, Light It Up → Flicker Phrase, Mind Meld → Dial It
  In, Don't Say It → Slip of the Tongue, Pin Drop → Map Dart, Liar's Deck → Face Down, Doodle Dash → Sketch Sprint, Clue
  Crew → Hint Squad, Inside Job → Crooked Crew, Bomb Squad → Snip Snip, Mystery Manor → The Moon Diamond, Yes, No,
  Maybe → Warmer Colder, Ten Tower → Top of the List, Caption This → Picture Punchline, Point Taken → Rope a Point, Fact
  or Fib → Real or Rubbish, Color Hunt → Color Fetch, Memory Match → Match Mates, Trapdoor → Cold Feet, Imposter →
  Category Crasher (the role is still "the imposter"). Show of Hands' Face-off round is now Head to Head; Top Spot's Deep
  Cut round is now Long Shot (the Showtime game Deep Cut keeps its name). Crowd Pleaser keeps its name.
- **Id:** `taboo` is now `dontsay` (file, tests, art, theme music, CSS, packs). Saved data on TVs and phones (host
  settings, tried games, trophies, seen walkthrough) is moved to the new id on first load (js/ui.js). Inside the game
  the "said a banned word" result is `bust`. REV bumped.
- **Boxes:** the 24 renamed boxes are redrawn with the new lettering; new tags for Warmer Colder, Cold Feet and Hint
  Squad. Drawn with macOS `sips` in place of PIL (not on this Mac), same sizes as before.
- **Narration:** recorded lines that say an old name ("Welcome to Mind Meld…") no longer match the text, so they are
  silent until the next recording (after the per-pack builds). audio/SCRIPT.md and record-list.csv are regenerated then.
- **Attorney:** every new name still needs the attorney's clearance before launch.
- **Checked:** all unit tests (87/87); e2e of Slip of the Tongue, teams, no-TV menu, Face Down, Spin a Yarn, Show of Hands, Top Spot, Map Dart, Tile
  Trail, Hint Squad, Snip Snip, The Moon Diamond, Warmer Colder, Picture Punchline, Real or Rubbish, Category Crasher,
  Dial It In, Sketch Sprint and Flicker Phrase (all pass); the Slip of the Tongue, Category Crasher, Top of
  the List and Picture Punchline boxes by eye. fit-e2e fails on Spin a Yarn's reveal at 8 players (over by 40-250 px at
  1366×625, 1280×720 and 1024×600, depending on the bots' tales); the pushed version before this change fails the same
  way, so it is not from the renames. Lane 5 rebuilds that reveal and must fix it. **Not checked:** a real TV or phone; the saved-data move on a TV that
  played Don't Say It (by code only).

## 2026-12-08 · Chopping block: Crack the Safe and Werewolf: Quick Night removed; Bingo, Go Fish and Hearts shelved (Tom)
- **Removed from the product:** Crack the Safe (`cases`, High Stakes; look-alike of a TV show, mostly luck) and
  Werewolf: Quick Night (`midnight`; the "one night" look-alike risk). Game files and their tests deleted; gone from the
  game list, how-to text and Werewolf's join screen (no Quick night switch; Werewolf's how-to no longer points to it;
  `MODES` and `GAME_MODES` are empty). Boxes, art, CSS and recorded clips are left in place, unused.
  **High Stakes is down to five** (held pack, not on sale); re-dealing it is Tom's call.
- **Shelved:** Bingo, Go Fish and Hearts. New `SHELVED` list in js/packs.js: the code and unit tests stay, but the games
  are left out of `GAMES` (so the launcher, website, game list and free count) and of Night for Two's filter. Take an
  id out of `SHELVED` (and run `node tools/gamelist.mjs`) to bring a game back. Their e2e scripts say so on line 1.
  Classics shelf is now Blackjack alone; in the store apps (no Blackjack) the row is gone (checked with `?app=1`).
- "Just the kids" night: Freeze Dance in for Bingo. around-e2e drops the full-room check (it used Hearts, the only
  four-seat game). guidefacts skips shelved games.
- **Website:** 6 free games (was 9), 24 out now (was 27); the plain-text fallbacks and the pricing free list match.
  holiday.html: Show of Hands in for Bingo ("Grandparents too"), and no "ten-minute Quick Night" on Werewolf.
- **Checked:** all unit tests (85/85); in the browser as a customer: launcher rows (none of the five, Classics shows
  Blackjack), Werewolf's join screen with no mode button and no console errors, pricing (6 free, 24) and the games page.
  **Not checked:** a real TV or phone; e2e scripts not run.

## 8 Dec 2026 · Decisions batch, lane 6: Family Night
- **Doodle Bluff (C009, C111, C112):** points as decided: finding the real title +300 (writing the exact title too),
  each player your fake fools +200, the artist +100 per finder. While the others pick, the artist's phone asks two
  things: which fake will fool the most (+250 if it fooled the most, ties count, and fooled someone), then their
  favourite fake, the Curator's pick, shown last on the TV after the real title (+100 to whoever wrote it; the points
  for the pick were not in the decision, so it is small, our call). The reveal waits for the artist as well as the
  pickers (the clock still ends it). Every drawing is shown (two never came up at 11-12; Short still shows 4).
  How-to on the TV and in the guide. REV bumped.
- **Picture Charades (C113, C114):** at 13+ players pairs act together (an odd one out makes the last a trio), so
  everyone acts: both phones show the card, either can tap who got it, every actor and the guesser score. The turn's
  end is the shared result beat (the cards, then the actor or pair large, "N guessed!", +N); turnEnd is 8 s for the
  beats. REV bumped.
- **Noise Complaint (C116):** the three wrong situations are one other player's secret and two from the pool (was: as
  many of the room's secrets as fit), so a small room doesn't see the same decoys every turn.
- **Crowd Pleaser (C119, C061):** while one team guesses, the other team's phones show the hidden slots (number and bar
  length): call the one that stays hidden longest. The team's call is the slot most of them picked (a tie goes to the
  earliest); right if it is still hidden when the round ends, or, when every answer is found, the last one found:
  +10 (+20 in the double round), counted with the round's points and shown under them on the TV. REV bumped.
  **Backdrop (C061):** the painted answer board and NOPE stamp are gone; the new picture (art/crowd-box.jpg, drawn in
  code in tools/boxart.html) is a cluster of speech bubbles on the same teal stage. The box (art/crowd.jpg, thumb) is
  redrawn with it. No painting needed from Tom unless he wants a richer one.
- **Straight Face (C115):** tiles nobody called flip fast (1 s each, their beats squeezed in); called tiles keep the
  full 2.8 s moment with BUSTED/TRUTH. A 12-player round with few calls drops from about 38 s to under 20. The
  walkthrough's last line and the guide now say each chip multiplies what a call wins or costs.
- **Silent until the recording:** the Straight Face walkthrough's last line (changed text); Doodle Bluff and Crowd
  Pleaser add no narration. No new sound effects.
- **Checked:** all unit tests (new ones for each change); e2e of Doodle Bluff (with the artist's bet and pick),
  Picture Charades and Crowd Pleaser; whole games at min and max players for all five (3/12, 3/20, 3/10, 2/16, 3/12;
  AT_ONCE=2 on a Mac shared with seven other lanes): every game reaches the podium and the next-game vote with no
  errors. Looked at: the artist's bet screen, the Curator's pick landing last, the pair's result beat at 20, the
  waiting team's phone and the call under the round's points, the new Crowd backdrop and box. Flagged overlaps are the
  card flip (? / number), the big-moment overlays and the shared end screen, as before this lane; the only phone that
  scrolls is the shared lobby at 10+.
- **Not checked:** a real TV or phone; a frame-rate before/after (the only visual change is a still backdrop and two
  lines of text); Straight Face timings on a real TV (by the play-through's step times: a 12-player reveal-to-next-claim
  is about 20 s). Lines with players' names (a pair's "Hana & Lu, you're up!") are silent by rule, as single
  names were.
## 8 Dec 2026 · Decisions batch, lane 8: Showtime
- **Top Floor (C027):** no safe floors: a wrong answer drops two floors (to the lobby from floors 1–2); Safety net still
  stops a fall. The four answers are copper lift buttons on a brass plate (TV and phone; the letter is the button, the
  right one lights up gold). Lifelines are now **Boosts** and Cross one out is **Clear one** (still twice). The tower
  shows floor numbers only, no values beside it; the phone's header says the floor ("Floor 4" or "Lobby"), not points,
  and "Hold my spot on floor 4". Scores are unchanged (floor value + 10 per right answer). REV bumped.
- **Deep Cut (C049):** five named layers, Topsoil, Clay, Bones, Fossils, Gems, each shown with one to five gems (◆) in
  place of feet. The bank keeps its six lists per prompt; the middle two share Clay (`LAYER` in deepcut-bank.js).
  Points: 10, 25, 50, 75, 100 (was 10, 20, 40, 60, 80, 100). No "ft" anywhere; scores are points. REV added.
- **Slip of the Tongue (C031):** the buzzer dome and the hourglass are painted out of `art/dontsay-art.jpg` (in code: the
  table's grain carried across, the sweater filled and given its knit, the shelf carried in behind the hourglass). The
  TV's line during a turn is "No pointing, no rhymes, none of the red words." C144 (the word on the other team's
  phones) stays as it is, Tom's pick.
- **The Moon Diamond (C048, C137, C140):** the accusation is **who took it, what they hid it in (Teapot, Hatbox,
  Flowerpot, Birthday cake, Piano, Fishbowl) and when (Soup, Toast, Song, Magic trick, Dessert, Fireworks)**; no room
  or weapon. The manor's rooms are our own (Boathouse, Music Room, Attic, Sun Porch, Map Room, Boot Room) and appear only
  in alibis and the thief's cover story. Points ×100: thief 500 for getting away; 300 for who, 100 each for what and
  when. Every phone has a **notebook** during the acts: the other guests as chips, tap to cross one off; private (kept
  on the TV, never shown there), and the accuse screen dims whoever is crossed off. The thief has one too. Bots use it.
  Written cases stay on hold (C136). REV 3.
- **Line Up** kept as is (C138, C139); Picture Punchline was rename only (lane 2).
- **Silent until the recording:** Top Floor's welcome line; The Moon Diamond's opening, accuse and reveal lines (36
  moment × hiding-place sentences), the walkthrough lines that changed, and the guide text. No new sound effects.
- **Checked:** all unit tests (Top Floor: drop two, lobby from floor 1, Boosts; Deep Cut: five layers, no feet; The Moon
  Diamond: truth never ruled out, notebook private and read by the accuse screen, points in hundreds, bots use the
  notebook); e2e of The Moon Diamond (a notebook mark shows on the phone) and Slip of the Tongue; phone pictures at 390×844
  of Top Floor, Deep Cut, The Moon Diamond and Slip of the Tongue, looked at; whole games to the podium and next-game vote
  at the fewest and most players (Top Floor 2 and 12, Deep Cut 2 and 20, The Moon Diamond 4 and 10, Slip of the Tongue 4
  and 16): no errors, no phone scrolls in the games. Frame rate before/after (8 players, 6× slower), back to back on a
  machine shared with seven other lanes: Top Floor 59–60 both; Deep Cut 57 → 57–60; The Moon Diamond 60 → 56–60.
- **Found and fixed:** at 20 players Deep Cut's two-column reveal cut answers short once the gems were added to the
  layer label; in two columns the gems now give way (the picture and the layer's name stay).
- **Not checked / open:** a real TV or phone. Deep Cut at 20 still cuts a few long answers or name lists short in the
  two-column reveal ("Ben, Cleo, Max, 18", "Grasshopper"); not compared with the version before this change. The
  play-through's end-screen overlaps are the board under the end screen, as before. Slip of the Tongue's "Team Sun
  wins Slip of the Tongue!" is silent (from the rename, lane 2). The painted-out backdrop is an edit in code of the
  existing picture: from close up the sweater behind the old buzzer is smoother than the rest; a repaint is Tom's
  call, not needed for the decision.

## 8 Dec 2026 · Decisions batch, lane 9: Quiet Night
- **Dial It In (C032):** a dial dead on (10 points) says "Dead on!": on its callout, on the reveal line ("Dead on:
  Ava!") and on the player's phone. The room-wide bonus line said "Mind meld!" (the game's old name): now "Everyone
  was close!" (recorded). The host's "Dead on!" has no clip yet, so until the recording the host says one of the
  recorded "Spot on!" / "Nailed it!".
- **Hint Squad (C050, C155, C156, C147):** a rule of our own. Matching clues no longer cancel: they merge into one
  echo card (×2, the names of everyone who typed it) and each echo costs the room a point. The room now scores points:
  a word guessed is 3, less one per echo, never below 1 ("2 points · 1 of 8 guessed"). While the clues are typed the
  guesser picks one of three face-down hint cards (Category, First letter, Length); the TV and the guesser's phone show
  it. While the guesser thinks, everyone else calls it on their phone ("They'll get it" / "They'll miss"); a right call
  is a point on Helped most, and the TV names who called it after the word turns. Categories for the 416 Crooked Crew
  board words are in the new js/games/crew-cats.js (Category Crasher's words keep their own lists). Short stays at
  6 words (C156). "The word was X." is gone from the narration (C147). REV 3.
- **Letter Lists (C051, C148):** our own letter set: Y is in (21 letters), and the third round is a wild round with
  two letters ("B or T"; an answer may start with either). The painted hourglass is gone from the backdrop
  (art/letters-art.jpg, painted out in Chrome's canvas: wall and table carried across, a light wood grain) and the box
  is redrawn from it. Bots answer every category: js/games/letters-bank.js, about 18 of 21 letters per category with
  2-3 answers a letter, picked at random per bot (no brands; generic answers for TV shows, movies, board games, famous
  people). REV added.
- **Warmer Colder (C052, C146):** the Host answers Yes, No, Warmer or Colder (Maybe, So close and Way off are gone).
  The TV shows the answers as a log of numbered tiles, the newest big, older ones smaller and fainter, with a count
  line under them. The guide and the TV's how-to said "tapping Warmer Colder, So close or Way off" (the rename had
  replaced "Yes, No, Maybe"): fixed. REV added.
- **Top Spot (C060):** the painted answer board is out of the backdrop: art/topspot-art.jpg is now the same sunburst
  with nothing on it (redrawn in canvas from the old colours). The box is redrawn from it.
- **Silly Story (C149):** the painted story on the backdrop's card is blurred and faded into the card in the file
  (art/story-art.jpg; no live blur), so only the real story card reads. The box keeps its sharp picture.
- **Silent until the recording:** "Dead on!"; Hint Squad's new welcome ("…matching clues cost a point."), "Great minds
  think alike. That costs a point." / "An echo! That costs a point."; Letter Lists' "Wild round! Two letters this
  time: B or T." and "Your letter is Y."; the changed guide lines of all four games.
- **Checked:** all unit tests; e2e of Hint Squad (hint card on the TV, echo ×2 card, 2 points, the caller named),
  Dial It In, Warmer Colder and Letter Lists; phone pictures at 390×844 of all four (and of the hint card, the
  prediction and the guess screens) and TV pictures of the Warmer Colder log and the wild round; the three images and
  two boxes by eye; play-throughs of all six games at min and max players (Hint Squad 3 and 12, Dial It In 2 and 20,
  Letter Lists 2 and 12, Warmer Colder 4 and 12, Top Spot 2 and 20, Silly Story 2 and 12): every one reached the end
  and the next-game vote with no page errors. The Mac was shared with seven other lanes.
- **Seen in the play-throughs, not from this lane:** Silly Story's story card overlaps its own lines on the TV at 2 and
  12 players (the overlap check, same before the art change); Dial It In at 20 players stacks pins over the reveal line
  (the pins were already crowded). Hint Squad's word list (Category Crasher's) has "Super bowl", a trademark: worth a
  swap by the lane that owns those words.
- **Boxes:** tools/boxes.mjs needs PIL, which this Mac has not; the Letter Lists and Top Spot boxes were drawn with the
  same page and saved with `sips`.
- **Not checked:** a real TV or phone; perf before and after (only static images and small TV elements changed).
## 8 Dec 2026 · Decisions batch, lane 4: Classics, Quick, Kids
From Tom's 8 Dec decisions (rows C083–C100, C012). Bingo and Go Fish were shelved by Tom during the lane (SHELVED in
js/packs.js, another session): their changes landed with passing unit tests, in case they come back, but were not
played in a browser.
- **Bingo (shelved):** a false BINGO! locks that player's button for the next 2 calls (C083); rounds are worth 1, 2 and 3
  points and the side panel reads Points (C084); four players or fewer hear calls 25% faster, floor 2.5 s (C085). REV.
- **Go Fish (shelved):** each seat shows small "asked for" tiles: animals that player asked for and still holds (C086); a
  player with no cards guesses who makes the next set, a right guess scores like a set (C087). REV.
- **Blackjack:** once your hand is done you can back the hand of a player beside you for 5 chips; you win or lose with
  them (a blackjack pays 8). Shown on the seat and in the result (C089). REV.
- **Rock Paper Showdown / Inner Clock:** Short by default (C090): Full now plays 5 throws / 4 rounds; Long plays the old
  full game (8 throws / 6 rounds). Guide minutes 6 → 4.
- **Freeze Dance:** one identical phone button all game (C091): the phone's view is the same step ('move', same round)
  while the music plays and after it stops, so nothing on the phone changes at the stop; bots read a hidden stop flag.
  The room's own characters bop on the TV and stop dead, frosted, at FREEZE; early tappers sit down; ten at most move
  (C092). The music plays even with sound effects switched off, at the music level (C093; js/sfx.js `bus:'music'`).
  Three dance tracks are listed for the sound-effects job in audio/SFX.md (music-dance, -2, -3); the code plays them
  once they exist, synth until then.
- **Color Fetch:** the playroom painting is replaced by a backdrop drawn in code in the box's style (art/hunt-bg.svg:
  navy, dot grid, the box's swatches and magnifying glass; C094). tools/looks.py now prefers art/<id>-bg.svg with a
  light wash (PIL is not on this Mac, so the two CSS lines were edited to match by hand). The "I found it!" button
  unlocks 3 s after GO while a runner crosses the phone; the TV refuses a find in the first 2.5 s (C095). REV.
- **Pattern Parrot:** six animal pads (frog, duck, owl, cow, pig, cat) drawn flat in code (js/games/critters.js), on
  coral, teal, apricot, plum, lime and rose, each with its animal's call (C012). Recorded calls pp-<animal> are listed
  in audio/SFX.md; until then each has a made-up call shaped like the animal (js/sfx.js `animal`). Kids (players
  marked as kids) get 5 hearts and a 1.5× copying clock; anyone out of hearts keeps copying and a right copy wins a
  heart back (not in team mode; it doesn't count as a best) (C096). The result stamps each tile in with its call, then a
  heart cracks for each miss and grows back for each earn-back, then the words (C097). REV.
- **Silent until the recording run:** none of this lane's new lines are narrated; the changed how-to texts (Bingo, Go
  Fish, Blackjack, Color Fetch, Pattern Parrot) no longer match their clips. New sound files to make: music-dance ×3,
  pp-frog/duck/owl/cow/pig/cat (audio/SFX.md).
- **Tom's art:** the RPS box redraw (C001): a new painting art/rps-art.jpg, 1280×965, then `node tools/boxes.mjs rps`.
  Content: a rock, a sheet of paper and a pair of scissors flying at each other mid-throw, in the flat style of the
  in-game throws (grey stone, cream paper, silver scissors with a coloured handle), on the box's teal-to-navy; keep the
  three objects in the top 40% (the title panel covers the middle); no hands, no emoji look.
## 8 Dec: Game Night lane (Spin a Yarn, Odd Hand Out, Tile Trail, Salad Bowl, Sketch Telephone, Trivia Board)
- **Spin a Yarn** (C008/C101/C102 partly): points are now truth 300, each player fooled 200, each heart 50 (no
  round multiplier). The last round is **Bet the Tale**: pick the truth, then bet 0 to 3 chips (200 each) on it; a right
  bet wins the chips, a wrong one loses them (a score never goes below 0). The reveal is rebuilt in the Doodle Bluff
  style: every tale stays on the board, untouched lies are stamped first and quickly, then picked lies from fewest
  pickers, the truth last; with more than 6 tales they go in pages of 6. fit-e2e passes (it failed at 8 players before).
  **Double down** (C102, lane 3's shared kit in js/twists.js, `DOWN_ONLY`): once your lie is in, while the room writes
  or picks, stake it. If it fools at least one player its fooled points pay again; if it fools nobody you lose 200.
  Twice a game, not in Bet the Tale; the TV shows who staked and the outcome on the scores screen, and the card wears ⚡.
- **Odd Hand Out** (C010/C110): the three kinds are now Thumbs (40 new "thumbs up, sideways or down" prompts), Stand or
  Sit, and Look At. One round per player, up to 8 (short games 4).
- **Tile Trail** (C013/C109): every word scores 100 per letter past two (3 letters 100, 5 letters 300, 8 letters 600);
  the boards are 5×4 and 6×5 (were 4×4 and 5×5). Raindrop tiles and a cloud that hides a tile for a moment. Each grid has
  a par (a quarter of all its points, to the nearest 100) and the TV keeps a personal best per board size. The phone ticks
  your words up one by one on the result. New backdrop art in code (the old one spelled the old name).
- **Salad Bowl** (C104/C105): a "Toughest names tonight" beat at the end shows the three most skipped names. Bots never
  give clues when a person is on the team; they only guess.
- **Sketch Telephone** (C062/C106/C107/C108): after each chain, the room votes on where it went wrong (a 💥 on the
  link that broke); the newest card shows large; one heart per chain; no "Add a bot" on a real night (bots stay in
  `?local` for testing).
- **Trivia Board** (C017/C120/C121/C122/C016): a wrong answer costs nothing (it took the value away). While one
  player picks, everyone else calls which category it will be: a right call is +50 ("Called it" on the TV). Past 6
  players two Last Card rows turn over each step. 30 more Last Cards (45 in all: 18 easy, 13 standard, 14 hard) and the
  Last Card now matches the board's level. Every clue is rewritten as a question (627; answers unchanged; none gives
  its answer away). The "The answer was…" lines are kept.
- **REV** bumped in bluff, faker, grid, bowl, sketch, trivia.
- **Narration, silent until the next recording:** Bet the Tale lines ("Last one. This time you bet on it…", "Pick the
  truth, then bet on it."); Odd Hand Out's new instructions and kind names; Sketch Telephone's verdict lines; every
  Trivia Board clue and the 30 new Last Cards (the rewritten clues no longer match their clips). No audio job started.
- **Checked:** all unit tests (the Top of the List test fails about 1 run in 10 on its own, before and after this; not
  touched here); e2e of Spin a Yarn, Trivia Board, Salad Bowl and Sketch Telephone (pass); fit-e2e for all six (nothing
  overflows; Sketch Telephone's reveal at 8 players shrinks to 0.51 at 1024×600); phone shots of all six (no phone
  scrolls; looked at the bet row, raindrop tiles, the category call, the chain vote); play-throughs at min and max for
  all six (podium and next-game vote reached, no errors; the only phone that scrolls is the shared lobby at 12+). The
  play-through's overlap flags on the Spin a Yarn reveal are cards caught mid-stamp; the podium flags are the shared end
  screen. Tile Trail backdrop and box redrawn (macOS `sips`, as PIL is not on this Mac).
- **Not checked:** a real TV or phone; frame rate (the machine was shared by other lanes' play-throughs all evening, so
  numbers would not compare; the new animations are one-shot transforms and opacity, no filters).
- **Art for Tom:** none needed.

## 2026-12-08 · Lane 3, the Free shelf: double down twist, Fill in the Funny, GOAT Toss, Show of Hands, A to Boom, Real or Rubbish
- **Twists (js/twists.js):** `DOWN_ONLY` gives a game the double down on its own (C073, C077; Spin a Yarn uses it in
  lane 5). Also `twClose` (shuts a round's window), `each` + `twSettleOne` (settle one stake when its answer comes up;
  the TV announces it `each` ms later) and `on` (which answer a down is staked on).
- **Fill in the Funny:** trios instead of pairs, everyone votes (never their own), 100 a vote in every round (no ×2/×3),
  a clean sweep +100, the crowd favourite +50 (C007). Encore final: the top answer of the night comes back with a
  follow-up prompt (46 of them) and everyone writes again (C072). Double down on one answer not yet up (C073). 4 to 10
  players (C071). Its own trio vote screen with A/B/C cards, ink tallies and a stamp.
- **GOAT Toss:** three goats; two alike +10, three alike a Herd +30; new odds (C011), first to 120. "One more!" (C075):
  at 3+ players anyone can send a player who just banked back in for one forced toss, once a game.
- **Show of Hands:** faces slam onto the bars, then the reads come up one card at a time, six at a time (C076). Double
  down per round kind (C077). Head to Head rounds take 2 to 4 players at once; 14 childish Would You Rather and 5 Hot
  Take prompts replaced with grown-up ones (C078).
- **A to Boom:** a letter that goes off twice is skipped (C079). At 7+ two bombs go round two tables at once, each with
  its own ladder and its own last one standing (+500 each); players already out judge the words put to the room, once
  there are two of them (C080). Its own look family `fuse` (C081): out of the spy-desk family, title card with a
  burning fuse, ceremony and colors drawn in CSS from the box. "Hand it on" on the phone and "hand the bomb on" in the
  how-to (C014). REV bumped.
- **Real or Rubbish:** one reveal card per answer, wrong ones first, the right one last with each player's points (C082).
- **Commits:** 36b70447 (twists), 6b883ae8 (Fill in the Funny), fce0c4d7 (GOAT Toss), f1fc631f (Show of Hands),
  8270a3c8 (Real or Rubbish), then A to Boom with this entry.
- **Checked:** all unit tests before each push (new: test/potato-lanes.test.js; more in twists, funny, ducks, quick, fib);
  e2e for funny, ducks, quick, fib and potato (all ok, no page errors); phoneshots for funny, ducks, quick and potato,
  looked at; play-throughs at min and max for each game (funny 4/10, ducks 2/10, quick 3/20, fib 1/20, potato 3/12,
  plus potato at 8 short): all reached the podium and the next-game vote with 0 errors. Flags left: overlaps on the
  shared end screens (same in every game, not this lane) and the host phone's lobby scrolling at 10+ (shared lobby).
  Fixed from what the runs showed: Funny's stamp off the answer text, GOAT Toss legend on one row with Herd, Head to
  Head faces fitting 3 or 4 cards, A to Boom's title-card fuse below the text and both survivors' faces at round end.
- **Silent until the recording:** Fill in the Funny's new how-to and round lines and the Encore lines (narration reads
  the follow-up prompt; 46 of them); GOAT Toss's how-to line, "First to 120" lines and the two "One more toss!" lines;
  the Show of Hands and A to Boom how-to lines ("hand the bomb on", C014). A to Boom's skip calls the next letter with
  the "Letter X." clips already recorded. New sound in `audio/SFX.md`: `sting-fuse` (plays sting-show until made).
- **Art:** none for Tom; A to Boom's look is drawn in CSS.
- **Not checked:** a real TV or phone; frame-rate (perf.mjs) not run, the machine was shared with up to six other
  lanes' browsers all session; Show of Hands' 3- and 4-way Head to Head card fix seen only in code after the 20-player
  run (the run before the fix showed the faces too big for the cards).
## 8 Dec 2026 · Decisions batch, lane 7: Big Night In + Mystery Night
- **Bracket Battle:** a real two-sided bracket drawn in code (columns of slots joined by one line drawing, the match
  being voted lit), 16 slots above 8 players (4 up to 4, 8 up to 8), byes spread over both halves so no match is empty.
  Underdog bonus: the winner with fewer predictions than the loser earns +250 for its writer ("Underdog" and "Favorite"
  tags on the face-off). Predict list in two columns above 7 entries. REV bumped.
- **Brain Teasers:** content pass. 23 near-duplicates out (High noon/High score, Top dog, Blue jeans, Back door, Small
  world, Big idea, Download…); 15 new word pictures and 7 new sound-alikes in (He's beside himself, On cloud nine, Pie in
  the sky, Sidekick, Kentucky, To be or not to be…). A game never deals two puzzles of one family (High five + High
  chair, Big top + Big deal): `family()` in rebus.js. 2000 dealt games: none with a pair.
- **Flicker Phrase:** each letter lights with its own sound, `flicker` (a neon tube striking on), in place of the ding.
  Synth in js/sfx.js now; listed in audio/SFX.md for the next sound-effects job.
- **Who Said That:** the reveal line ends "It was…" with no name, for the sting (silent until recorded).
- **Werewolf:** every dead player may make a ghost guess; dead wolves guess who the Seer is. A right guess earns one
  night point at the end ("+1 night point" on the end screen; tv.js countNight reads `nightBonus`). REV 3.
- **Category Crasher:** several rounds (2 short, 3, 5 long), a new imposter each round. A caught imposter picks the
  word from six on the phone for points (escaped 3, guessed 2, crew 1 each, +1 for a right vote). Points add up over the
  rounds to its own podium. REV bumped. Everyone already types at once from 5 players (C130: unchanged).
- **Face Down:** play 1 to 4 cards; one joker, wild. REV bumped.
- **House Divided:** the TV deals a target split (25/33/50/67/75 % yes); the writer scores for how close the room comes
  (marker on the bar). The writer also calls how many will say yes: right is +200. REV bumped.
- **Sketch Sprint:** everyone draws (each player one turn); 45 s turns at 9 players and up. After guessing, a one-tap bet
  "everyone gets it / someone misses" for +50. REV bumped.
- **Cut by Tom:** Werewolf: Quick Night (C033) is not built.
- **C070 (each look-alike pair its own twist):** this lane's halves are Category Crasher's word-from-six guess over
  several rounds and Face Down's shared rank with 1–4 cards and a joker. Straight Face (lane 6, landed) already plays
  apart: secret numbers and chips. Odd Hand Out (lane 5, landed) now plays with bodies (thumbs, stand or sit, look at)
  where Category Crasher plays with words and a guess from six, so that pair is apart too; nothing more added to faker.js.
- **Silent until recorded:** Who Said That "It was…"; House Divided target and call lines; Category Crasher round,
  guess and final-score lines; the new Brain Teasers answers' reveal lines ("Hamburger! … got it first"). The `flicker` sound effect (synth until the job runs).
- **Painting for Tom (C131):** a new Category Crasher picture to replace `art/imposter-art.jpg` (and the box art
  `art/imposter-box.jpg`, same picture): 1280×965 JPG, our own characters. A rain-soaked city street at night in film
  noir style: three or four ordinary party guests in trench coats and hats lined up under one street lamp like a police
  line-up, all holding the same thing (say, a slice of pizza) except one in the middle who holds a rubber duck and
  sweats, trying to look casual. Deep shadows, venetian-blind light stripes on a brick wall, wet cobbles, red and teal
  neon glow, a little comic, no text or signs, nothing known. Leave the centre third calm (the TV darkens it with a red
  tint and puts the game on top). Then `node tools/boxes.mjs imposter` redraws the box.
- **Checked:** all unit tests (after each rebase); e2e of Category Crasher, Face Down, Sketch Sprint, Who Said That,
  Flicker Phrase (three) and kit (all pass); play-throughs at min and max of all nine lane games (Bracket 3 and 16, Brain
  Teasers 1 and 20, Flicker Phrase 2 and 10, Who Said That 3 and 12, Werewolf 5 and 16, Category Crasher 4 and 12, Face
  Down 3 and 8, House Divided 3 and 16, Sketch Sprint 3 and 12): every one reaches the podium and the next-game vote with
  no errors; TV issues only the shared end screen and Who Said That's TRUE/LIE stamps (as before). Phone pictures of
  Category Crasher, House Divided, Sketch Sprint, Face Down and Werewolf (no game screen scrolls). Bracket TV at 3, 7,
  12 and 16 by eye; the new word pictures on TV and phone by eye. Live on couchcommotion.com (bracket.js).
- **Frame rate** (perf.mjs, 8 players, 6× slower; before = main just before this lane, back to back on a shared Mac
  with other sessions running): Bracket predict 60.2 → 56.4 fps, vote 60.2 → 60.2, p95 17 ms both; House Divided vote
  59 → 60.2, p95 17 ms both.
- **Fixed on the way:** House Divided's target chip said "about a third" at 3 players where a third of 2 voters rounds
  to 1 (half): it now gives the count too ("4 of 11").
- **Not checked:** a real TV or phone; the writer's yes-count buttons in House Divided by picture (the play-through's
  phone was never the writer on a vote step; unit test only); Bracket's 16-slot small map cuts long entries short with
  "…" (full text is on the face-off).
## 8 Dec 2026 · Decisions batch, lane 10: High Stakes + Wild Night
Pushed game by game. The machine was shared with seven other lanes running browsers, so no perf numbers here.
- **Gold Rush (C054, C157):** a gold pan (drawn in CSS) in place of three chests: one tap swirls it. Our own finds:
  a nugget (+120/170/230/310, 45%), the mother lode (+650, 10%), fool's gold (−15%, 10%), a claim to jump (take a
  fixed 150 from someone you pick, 20%) and a rich seam to share (you and a partner +150 each, 15%). Swap and the
  quarter-steal are gone. Whoever got the question wrong makes a side bet while the others pan: who comes out of the
  pan richest (+50 if right; only when two or more pan). The bet is the last line of the reveal. REV. Box tag "Pan
  for gold. Jump a friend's claim." (box redrawn; the box picture and the TV backdrop still show a red chest and a
  pirate flag: **painting for Tom**, below).
- **Estimate & Bet (C055):** crowd odds instead of a fixed board: each guess pays all bets ÷ bets on it (2× to 8×),
  shown live on phones ("pays 4× now · 2 backing"); the TV shows "–" for a guess nobody has backed until the
  reveal. The closest guess wins, over or under; a tie pays both. The "lower than all" slot is gone. REV.
- **Crooked Crew (C056):** our own team sizes per job (5 players 2-2-3-3-3 up to 10 players 4-4-4-5-5; at 8+ the
  last job needs two sabotage cards). The board is a vault door with five bolts. The Fixer: one player holds a
  wrench and may swap one person on a proposed team once per team (before the vote ends); the wrench passes to
  whoever was swapped out. REV.
- **Snip Snip (C057):** our own device: an orange, grey or olive casing, a dial (1–9) and a sticker (star, moon,
  ring), all on the TV and each phone; 4–8 wires; seven new rule shapes that read those facts; phones say "rules",
  never "manual". REV. The new rules are not recorded (they are read, not narrated).
- **Going Once (C158):** 12 lots at 7–8 players and each builder meets every other once at most; with an odd
  number the leftover builder plays a rematch that only counts for them (the TV says so). REV.
- **Top of the List (C058):** the tower is a mountain trail: camps zig-zag up a drawn mountain with a dashed trail
  and a pennant at the top. Narration lines changed (silent until the recording).
- **Cold Feet (C029):** ice floes and penguins instead of trapdoors and coins (drawn in CSS). Leave-one-empty is
  gone: a spread bonus pays ×3 with all penguins on one floe, ×2 on two, ×1 on three or four. REV. Box tag
  "Penguins out. Mind the thin ice."; TV icon 🧊.
- **Control Room (C059, C152):** a live TV studio: the hull is Ratings with an ON AIR lamp, new studio panel names
  (Laugh Track, Spin Stage…), "Off the air!" and bloopers; the caller who reads out a panel's order gets 100, the
  doer 50. REV.
- **Word Turf (C030):** a 4×5 board of 20: 7 for the side that starts, 6 for the other, 6 "Nobody's", 1 trap. The
  TV backdrop is drawn in code (mown stripes, halfway line and circle in Sun and Moon tints) instead of the old
  picture. REV.
- **Rope a Point (C150):** one debate per pair up to 8 debates (2 with Short games).
- **Draw What I Say (C151):** everyone describes; at 7+ players a picture gets 60 seconds.
- **Shake It (C153):** knocked-out players keep playing every event in a shadow league: the best three of them get
  60/40/20. Shadow points never bring anyone back into the duels; the TV marks their rows "shadow". REV.
- **Silent until the recording:** the changed narration in Gold Rush, Cold Feet, Control Room, Top of the List,
  Crooked Crew and Estimate & Bet. No audio job was started.
- **Paintings for Tom** (the current pictures stay until then):
  - `art/gold-art.jpg` (TV backdrop, 1920×1080) and `art/gold.jpg` box art: a gold pan by a mountain river with
    nuggets glinting, a pickaxe and a claim post; no chest, no pirate flag.
  - `art/agents-art.jpg` (the Word Turf box picture; the TV no longer uses it): a grass pitch seen from above with
    word cards on it in Sun (gold) and Moon (blue) colours; no cats in hats, no spies.
- **Boxes drawn in code:** Cold Feet (penguins on floes, ×3), Top of the List (camps up a mountain trail) and
  Control Room (ON AIR lamp) in `tools/boxart.html`; boxes rebuilt. Crooked Crew's and Snip Snip's paintings (a crew
  at a round vault doorway; a cartoon device with wires) still fit.
- **Checked:** all unit tests; e2e of Gold Rush, Estimate & Bet, Crooked Crew, Snip Snip, Word Turf and Shake It;
  phoneshots of eight changed games (looked at; nothing in a game scrolls); play-throughs at min and max players for
  every changed game (Shake It's max pass in the duel format, so the shadow league ran). All reached the end and the
  next-game vote with no errors. Fixed from them: Gold Rush's side bet scrolled at 12 players (now two columns),
  Crooked Crew's door labels were unreadable, Cold Feet's penguins drew as coins and spilled off the floe.
- **Not checked:** a real TV or phone; frame-rate (perf.mjs) not run, the machine was shared with other lanes;
  Crack the Safe dropped (cut from main on 8 Dec).

## 8 Dec 2026 · Old pictures kept on devices (Tom: the goats still had spots)
- Tom's TV showed GOAT Toss's goats with the brown spot, which was painted out of `art/goats.png` on 7 Dec. The live
  file is the spot-free one; the device's service worker had kept the old picture, because `sw.js` stored pictures
  and sounds by their path alone, so the `?v=2` meant to fetch the new one was ignored.
- `sw.js` now keeps media by the whole address (a new `?v=` fetches fresh), and the cache is `cc-media-4`, so every
  device throws away its kept pictures and sounds once and fetches them again. This also covers the pictures the
  lanes changed in place today (backdrops, boxes).
- **Checked:** unit tests; nothing in the code asks for media with a changing `?` (only `goats.png?v=2`), so nothing
  is kept twice. **Not checked:** a real TV picking up the new worker (it should on its next page load).

## 8 Dec 2026 · After the lanes: sweep and frame-rate sweep of every game, fixes
- **Frame rate** (`tools/perf.mjs`, 8 players, computer slowed 6×, all 60 games it measures): every game 55+ fps with
  the slowest frames at 25 ms or less after lanes 3–10. No game lost smoothness.
- **Quality sweep** (`tools/sweep.mjs`, all 61): fixed what it found.
  - Bracket Battle: the small tree under a match cut entries short ("A sneeze in c…"); entries now wrap to two lines
    (slightly taller rows in the small tree).
  - Tile Trail: a word card with one finder cut the name to "Bot…"; the points move to a second line before the name
    is cut.
  - Letter Lists: the review screen scrolled on a 375×667 phone when several answers matched. Only answers that could
    still score are buttons now; matches and wrong letters fold into one line ("No points anyway: Nougat ×4 ·
    match"), since a thumbs down on them changed nothing.
  - Flicker Phrase: phones watching a solve were rebuilt on every letter typed; the letters are now written in place
    (`patchPhone`).
  - Sweep checker: stamps (they sit on the cards on purpose: Blackjack's Lose) and the hidden face of a flip card
    (Straight Face's "?") no longer count as overlaps.
  - A to Boom's "+500" overlap was the number mid-slam; at rest it clears. Pull It Off is a side game the sweep can't
    start; its e2e passes.
- **Small leftovers from the polish review:** the "Aim at" chips under the cheers are 44 px (were 34); Map Dart's header
  comment no longer describes it by another game's title.
- **Test:** grid-e2e expected the old Tile Trail points (Raj 300); since C013 a lone four-letter word is 400, so 500.
- **Painting for Tom (Picture Charades backdrop, open since 3 Dec):** `art/charades-art.jpg`, 1280×965 JPG, replacing
  the storybook family with a toddler in pyjamas (it reads young next to the grown-up clapperboard box). A living room
  at night, warm lamp light: three or four adults on a sofa and floor cushions laughing and pointing, guessing, while
  one person mimes in front of a home-made curtain (a bedsheet on a string), mid-gesture; popcorn, a coffee table.
  Painterly, warm, our own characters, no text, nothing known. Leave the middle third calm (the TV puts the game
  over it).
- **Checked:** unit tests; e2e of Tile Trail, Letter Lists, A to Boom, Flicker Phrase (spin, solve, final) and Pull It
  Off; a re-sweep of Bracket Battle, Tile Trail, Letter Lists, Straight Face and Blackjack (clean to the end screen);
  Letter Lists phone pictures at 390×844. **Not checked yet:** the 36 games that ran past the sweep's 4-minute cap
  (re-run with a longer cap next), every other e2e after the lanes, a real TV or phone.

## 8 Dec night: full e2e run and the long sweep
- All 71 e2e tests run after the lanes. Bingo, Go Fish and Hearts fail as expected (shelved). keepsake-e2e now checks the
  download path with the share menu turned off (Chrome on a Mac can share files, so it opened the share menu instead).
  kit-e2e no longer starts Werewolf: Quick Night (removed). trivia-e2e and fit-e2e failed once while the sweep ran
  beside them and passed alone (random bot games; fit 0 screens still overflowing).
- Long sweep (CAP 30 min) of the games the first sweep capped: Spin a Yarn's pick screen scrolled at 375×667 after
  locking in (five answers pushed Double down off screen). Its answers now give way at tighter/tightest (46 px, 6 px
  gap); re-swept clean. The rest of the long sweep is still running.
- Not checked: a real TV, real phones, sound by ear.

## 9 Dec 2026 · Google Play listing brought up to date
- The live Play full description still had the 30 Nov text ("Hot Potato", "card classics", "2 to 10 players"). Replaced
  with the text now in `tvapp/STORE.md`: 23 party games (what the store app shows: the free games and the three
  launch packs, without Blackjack), the five free games by current name, quick games, Kids' corner, Kid mode and
  settings, and "other games open on a screen linked to your account". No prices or buying words. Name and short
  description unchanged. Sent for Google's review from Publishing overview (review can take up to 7 days).
- **Not done:** the four TV screenshots still show the launcher before the 5 Dec "calmer launcher".

## 2026-12-09 · Haunted Quiz host lines recorded (Tom: "Let's do 3-5", item 3)
- Recorded the 357 Haunted Quiz lines in the night narrator's voice (`voice --game haunted`): the welcome, lantern,
  room, Attic, search and ghost lines, and the shared quiz bank's questions and "The answer is…" lines. 11,344
  characters, 357 made, none failed. Clips are found by their words and voice, so no game code changed.
- Sound check (speech-to-text): 9 of 357 read differently, 7 of them spelling only (U.S./US, $20, Morningstar, "R."
  heard as "are"). Two sounded wrong and were recorded again: "The answer is Sargasso Sea." and "The answer is
  Brasília." The retake of Brasília now reads right; Sargasso Sea still reads as "our gas O.C." to the checker, so
  give it a listen. Loudness, length and silence: nothing flagged in the 357.
- Correction: the "104 other lines without a clip" were a misread of the list's stale "recorded" column; they had
  clips. The real gap was bigger: the list hadn't been rebuilt since the 8 Dec renames. Tom: "Yes" to recording all of
  it. Rebuilt (`node test/narration-script.mjs`): 1,337 lines without a clip, 59,556 characters, none with a name.
- Recorded 691 of them (every renamed game's welcome, GOAT Toss, Fill in the Funny, Who's Faking, Letter Lists, Quick
  Picks, Moon Diamond and more) before ElevenLabs ran out: quota 351,000 credits, 5 left. Also Quick Picks' three-way
  tie line, and Sargasso Sea retaken twice (now reads right to the checker).
- Still silent, 646 lines, about 31,100 credits: Trivia Board's 600 clues, Cold Feet 25, Top of the List 9, a few in
  Split, Straight Up, Top Spot, Sketch Telephone, Flicker Phrase, Who Said That and Warmer Colder. To finish once
  credits are back: dispatch audio.yml with job=voice (it skips what exists).
- Sound check of the 691: loudness, length, silence all fine. Speech-to-text: 33 differ, nearly all spelling
  ("Hornstand", "+" read as "plus", "Ropa Point"). Worth a listen: "Encore!" (heard "Uncle"), "Odd Hand Out!" (heard
  "On hand out"), "Claim jumped!", "Quarter-final.", "Hooves up + Horn stand + On all fours!".
- Checked: unit tests; files and list seen on couchcommotion.com. Not checked: by ear, on the TV.

## 9 Dec 2026 · Held packs: Party Pass first, one a month (Tom picked option A)
- **Release switch** in `js/packs.js`: `RELEASE` (pack id → 'YYYY-MM-DD') and `SALE_DAYS` (30). On its release day
  (midnight U.S. Eastern) a held pack is out on every screen: a launcher row of its own ("New: yours now with a Party
  Pass"; a store app shows the plain blurb), free tries as usual, and a lock screen that offers the weekend pass and
  Party Pass with "On sale as a pack from <date>". Thirty days later it is in `ON_SALE` and sells at `PRICES.pack`.
  New exports: `packState`, `saleDay`, `OUT`, `PASS_FIRST`, `LAUNCH_PACKS`. **Nothing is released**: `RELEASE` is empty,
  so customers see no change. Tom names the first pack after a TV night.
- Website: packs that are out show on the home, pricing and games pages; a pass-first pack has a "New with the Party
  Pass" tag and its sale date instead of a price. "Five more packs" now counts itself and the section hides when none
  are left. The bundle is always the three launch packs (TV lock screen, pricing and account pages said "all N packs",
  which would have been wrong once a fourth pack went on sale).
- Server (`supabase/functions/party`): ITEMS lists the five held packs, sold only from their date in `SALE_FROM`
  (empty). **Not deployed**: live behaviour is the same (held packs were already unknown items). Releasing a pack =
  set its date in `RELEASE`, the matching sale date in `SALE_FROM`, deploy `party` (Tom's okay).
- **Test:** new `test/release.test.js` (states and dates, server lists every pack, server sale dates match). All unit
  tests; shop-e2e. With Wild Night released for a local run: TV launcher row, lock screen (web and `?app=1`), home,
  pricing and games pages checked by picture and text, then set back. **Not checked:** a real TV or phone.

## 9 Dec 2026 · Cold Feet to High Stakes (Tom)
- Cold Feet (`trapdoor`) moves from Wild Night to High Stakes, so both held packs have six games. Not released yet.
- **Test:** all unit tests. **Not checked:** a real TV.

## 9 Dec 2026 · Call it, and sample rounds for 16 games (Tom: "Good with all this")
- **Call it** (`js/outcall.js`, shared): a player who is out of the round taps who goes out next on their phone. A to
  Boom: who goes boom next, +100 if right (a call made after the bomb reached that player earns nothing). GOAT Toss:
  who butts heads or piles next, +5; calls on someone who banks are dropped. The TV shows "🎯 Called it: names +pts" on
  the boom / bust. Both games `REV='2026-12-09-call-it'`. Bots call too. Shake It duels needed no change (nobody sits
  out there). New how-to lines in guide.js for both.
- **Sample rounds** (`meta.sample`, played only from "▶ Show me a round"): bluff, trivia, sketch, faker, grid, bowl,
  doodle, crowd, charades, sound, shade, whosaid, spin, bracket, rebus, pindrop. Steps are `{ phase, stay?, text }`;
  `stay` lets the bots act for a few ticks. Bar reads "Sample round". Pull It Off has no button on purpose (no round).
- Sample-round engine fixes in `js/tv.js`: the virtual clock now catches up with real time at each step (reveals were
  paging away before they were drawn), and the panel no longer restarts its entrance animation on every redraw (it was
  stuck invisible). `test/narration-script.mjs` now lists sample captions too. They are **silent until recorded**.
- **Test:** all unit tests (new `test/outcall.test.js`: right call, late call, players still in can't call, 60 A to
  Boom and 40 GOAT Toss bot games); walk, intro, potato and ducks e2e. Every sample round screenshotted at 1280×720
  and looked at. Phoneshots for potato and ducks at 390×844 (call card at the bottom, 44 px buttons). **Not checked:**
  a real TV or phone, by ear.
## 9 Dec: the five paintings (Tom: "Do the paintings")
- Drawn with Canva's image generator in Tom's account, saved full size from each picture's Canva page (Chrome saves to
  the Takeout folder on the Samsung drive), sized here with ffmpeg:
  - `art/rps-art.jpg` (C001): a stone, a sheet of paper and red-handled scissors colliding mid-air on teal-to-navy, in
    the top 40%; no hands. Box `art/rps.jpg` redrawn.
  - `art/imposter-art.jpg` and `art/imposter-box.jpg` (C131): four men in trench coats under a street lamp on wet
    cobbles, three holding pizza, the third from the left a rubber duck. Box redrawn.
  - `art/gold-art.jpg` (C054, 1920×1080): a gold pan with nuggets on river stones, pickaxe, rope and claim post, a
    mountain river behind. The box (`art/gold.jpg`) shows the mountains; its title panel covers the pan.
  - `art/agents-art.jpg` (C030): a grass pitch from above in chalk squares with blank Sun (gold) and Moon (blue) cards.
    Box redrawn.
  - `art/charades-art.jpg`: grown-ups on a sofa and cushions guessing while one mimes in front of a bedsheet curtain
    hung with pegs; popcorn on the table. The book spines (made-up lettering) are softened.
- Checked each at full size and zoomed into anything that could be lettering (scissors blade, book spines): none
  readable. tools/boxes.mjs's last step needs Pillow, which this Mac lacks; the JPEG and thumb were made from its PNG with
  ffmpeg instead. **Not checked:** on the TV or a phone.

## 9 Dec 2026 · Sound effects on iPad and iPhone (Tom: few effects on an iPad TV with AirPods, GOAT Toss and Map Dart)
- Cause (shared, `js/sfx.js`), most likely two things together: (1) Safari puts the sound engine in an "interrupted"
  state when the sound route changes (AirPods connecting or switching, a notification, Siri) and it was only ever woken
  from "suspended", so after one interruption every effect stayed silent; every effect, recorded ones too, waited for
  the engine. (2) Recorded effects each started a new audio player that loaded its file then; iOS Safari can refuse a
  player started by something other than a tap, and over Bluetooth a late one comes after the moment.
- Fix: the engine is woken from any state but running (next press, page back in front, any effect asked for, and three
  tries after an interruption). Recorded effects play from memory through the engine (22 everyday ones loaded as soon
  as sound starts, others the first time they are used; short ones only, about 90 s of sound in all). When the engine
  is down, an effect is still tried the old way instead of skipped. Safari 16.4+: `audioSession.type = 'playback'`
  so made sounds are not muted by the ring switch. Both games only use shared effects (pop, stamp, cheer, points, win,
  lose, death, cup-shake, stampede, bleat…); nothing was missing for them.
- **Test:** all unit tests; ducks and pindrop e2e; a Chrome check that effects play from memory on the second use and
  that a suspended engine wakes when an effect is asked for. **Not checked:** a real iPad, iPhone or AirPods, by ear.
  Narration and music loops still use audio players (not changed).
## 9 Dec: long words no longer split on the TV (Tom's photo: "Thanksgivin / g" on a Hot Take reveal card)
- New `js/fitwords.js` `fitWords(root)`: any TV text box holding a word of 8+ letters is measured, and if its longest
  word is wider than the box, the box's font shrinks until it fits (down to 45% at most; `overflow-wrap:anywhere`
  stays as the very last resort). Runs after every TV redraw (`render` in js/tv.js) and on the answer cards
  (`runCallouts`), so every game's big text is covered from one place.
- Checked every game played by bots at 960×540 and 1920×1080, with the answer cards forced to "Before Thanksgiving" and
  "Extraordinarily Uncomfortable": without the fix 12 games split words on the cards (topspot, fib, clock, gold, whosaid,
  trivia, quick, ladder, meld, estimate, mystery, plus Fill in the Funny's vote cards at 1920×1080); with it, none.
  Card screenshots at both sizes looked at. **Test:** all unit tests, e2e and quick e2e. **Not checked:** a real TV.

## 9 Dec 2026 · GOAT Toss boxes no longer change size (Tom, TV)
- The goat boxes in the everyone-at-once game grew and shrank between tossing and landing. Cause: the waiting goats
  had the class `idle`, which a shared rule (`.idle`, meant for phone footers) gave 14 px of margin and 12 px of
  padding; the "deciding… / ✓ ready" chip and the clock also came and went. Now `gpidle`, the chip's row and the
  clock's space are kept (hidden), and the goat row has a fixed height. Not caused by Call it (no TV change there).
- **Test:** measured every box every 150 ms over a minute of play with 3, 4, 6 and 8 players: one size each, and the
  board no longer moves up and down. The sideways jolt on a head-butt is the existing screen shake, left as is. All
  unit tests, ducks-e2e. **Not checked:** on the TV.
## 9 Dec 2026 · No trend slang, real-life funny instead (Tom: "Less of 67 aura... More real but funny types of things.")
- `SLANG = false` in `js/slang.js`: no slang Fill in the Funny prompts, Show of Hands questions, Spin & Solve slang
  puzzles, "Do You Speak Teen?" trivia category, slang host reactions or six-seven moment. The non-slang extra jokes
  (MORE_QUIPS, MORE_PROMPTS) stay on. Swept the other banks for slang and meme references: only a bot answer
  ("Traps are sus") needed changing.
- Added real-life prompts: Show of Hands 10 Hot Takes, 10 Would You Rathers, 20 Most Likely To (quick.js); Fill in the
  Funny 12 prompts with bot answers (slang.js MORE_PROMPTS, funny-bots.js).
- Narration list rebuilt: 148 new host lines for these (136 Show of Hands, 12 Fill in the Funny, about 7,700
  characters) are **silent until recorded**; ElevenLabs credits are out.
- **Test:** all unit tests. **Not checked:** phoneshots (text only, options no longer than existing ones), a real TV or
  phone, by ear.

## 9 Dec 2026 · More screens for admin accounts (Tom: "Allow just me to have more screens.")
- `party` function: accounts in `party.admins` may link 50 screens (was 4) and play paid games on 20 at once (was 2).
  Customers keep 4 and 2. The account page already shows whatever the server sends (`maxScreens`, `atOnce`).
- Deploying `party` also ships the held-pack `SALE_FROM` gate from the earlier 9 Dec entry (no live change: nothing
  is released).
- **Test:** all unit tests.
## 9 Dec 2026 · Narrator on iPad (Tom: Map Dart's host spoke once all game, Real or Rubbish not at all, same iPad)
- Not missing recordings: all 802 Map Dart and 322 Real or Rubbish host lines are on file, and a Chrome run of Map Dart
  speaks every round. The lines are dropped on the iPad. Each narrator sentence started a new audio player; iPad
  Safari can refuse one that no tap started, and another player starting (thinking music, an effect) can pause it.
  The reveal line, which comes when the thinking music stops, was the one that got through.
- Fix (`js/sfx.js` `tap.clip`, used by the narrator in `js/ui.js`): when the sound engine runs, each clip is loaded
  and played through it (pause, resume, volume, speed and "ended" work as before; nothing is kept once played). With
  the engine down it falls back to an audio player as before.
- **Test:** all unit tests; fib, pindrop and intro e2e; a Chrome run of Map Dart with bots logging every clip: every
  sentence plays through the engine, in order, none through an audio player. **Not checked:** a real iPad, by ear.

## 9 Dec 2026 · Real or Rubbish answer cards sometimes silent on the iPad (Tom)
- The cards' whoosh and buzzer were the first use of a second or third take, which was not in memory yet and fell back
  to an audio player (which the iPad can refuse). Now an effect not in memory waits up to 0.45 s to load and plays
  through the sound engine; only after that, or with the engine down, an audio player. Buzzer, thud, bleat and
  cup-shake joined the effects loaded up front; memory cap 120 s of sound (`js/sfx.js`).
- **Test:** all unit tests; fib e2e; Chrome check (first use of a take plays through the engine). **Not checked:** iPad.

## 9 Dec 2026 · Tom's iPad playtest notes: GOAT Toss narrator, Survey Says bars and last miss, Hue Knew? part
- **GOAT Toss, everybody-at-once mode** (Tom: lines collided, naming one player's roll among several was overload;
  his choice "just say one of them (the highest one) or none"): on a landing the host names only the best roll, and
  only for a double or herd ("Herd: hooves up!", no points number); ordinary landings are silent (sounds stay).
  "Toss again, or bank?" only the first time it comes up. Bust and goat-pile lines unchanged.
- **Survey board bars** (`crowd`): each bar grew to fit its words, so a lower answer could be longer than the one above.
  Now the coloured fill is exactly the answer's share (min 5%) and the words and number sit on the row over it
  (`css/app.css`, answer bars block). Hidden bars min 14%.
- **Second miss** (`crowd`, REV bumped): the last miss is shown and stamped NOPE like the first before the Scramble card
  (it went straight to the other team). `s.toScramble` holds the play phase SHOUT_MS + 1.7 s; nobody can guess then.
- **Hue Knew? by eye** (Tom: "not clear what leaves are"; the colors aren't the real ones): the part to match has a
  dashed white edge and a still glow on the TV picture (`drawing(..., mark)` in shade-art.js). Not in memory or
  "you know this one" rounds.
- **Test:** all unit tests (crowd and ducks tests updated); playthroughs of crowd and shade at 4 players; pictures of the
  survey reveal and 12 drawings with each part marked looked at. **Not checked:** the iPad or a real TV.

## 9 Dec 2026 · Straight Face: no pile-ups on one secret number
- Tom asked whether the starting numbers should avoid repeating. Each number was rolled on its own, so three or four
  players could hold the same one. Now they come off a shuffled deck with two of each of 1 to 9 (`dealCards`,
  `COPIES = 2` in `js/games/straight.js`); 12 players still fit. Tom picked two-of-each over all-different: with every
  number different, the holder of a number knows for sure any other claim of it is a lie, which hands out free catches.
- **Test:** all unit tests (new deck check in `test/straight.test.js`: no number more than twice, 3 to 12 players).
  **Not checked:** a real TV or phone. Only dealing changed; screens and what phones send are the same (REV unchanged).

## 9 Dec 2026 · Trivia Board two Everybody cards, Noise Complaint 3 rounds, Hue Knew? 50 more pictures (Tom: "I'm good with all of these")
- **Trivia Board:** two hidden Everybody cards a board (was one), in different categories, never on the cheapest row
  or the double card (`every2` in setup; `isEvery` checks both). The how-to says "Two hidden cards". REV bumped.
  Fast buzzers took most clues, so slower players sat (the last "everyone busy" 3 among the launch games).
- **Noise Complaint:** 3 rounds by default (was 2), Long 4 (was 3), Short still 1; only the last is the Mash-up. Middle
  rounds open with "Round two." / "New round." and the recorded "Everyone has a secret situation…" lines, and a
  "Round N" title card. A bot game ran under 2 minutes.
- **Hue Knew?:** 32 new drawings (91 in all: watering can, sun hat, mailbox, piggy bank, rain boot, scooter, daisy,
  bee, party hat, layer cake, skateboard, dragon, pencil, helicopter, submarine, T-shirt, milkshake, pizza slice,
  crown, drum, caterpillar, hedgehog, baby chick, rainbow, windmill, hammer, paintbrush, necktie, sled, alien, lunch
  box, sandwich) and 18 new "you know this one" things (62 in all: grass, pea pod, green pear, avocado, gingerbread
  cookie, clear sky, cardboard box, brick wall, lavender, bubble gum, mustard, elephant, red fox, mint chip ice cream,
  salmon, green traffic light, deep blue sea, butter). A standard game now goes about 20 games before a drawing comes
  back (was about 10). Every part is its own filled shape, so the dashed "this part" edge works. REV bumped.
- **Silent until recorded:** the changed Trivia Board how-to line. No other new narration.
- **Checked:** all unit tests (new: two Everybody cards over 900 boards, the second plays as one; Noise Complaint round
  counts); trivia-e2e and shade-e2e pass (trivia-e2e failed once at the lobby click before the game, on main too, then
  passed); a contact sheet of every new drawing, plain and with each part marked, looked at (taco swapped for crown,
  dragon wings, sandwich and fox redrawn). **Not checked:** a real TV or phone; Noise Complaint in a browser (unit
  test plays whole 3-round games with bots).

## 2026-12-09 evening · the rest of the silent host lines (Tom added 50k ElevenLabs credits)
- List rebuilt from main (after the sample-round captions and how-to lines): 890 silent lines, 43,594 credits. All
  recorded, none failed: Trivia Board's clues, Cold Feet, Top of the List, the sample-round captions and the rest.
- The speech check caught Quick Picks cutting "8 p.m." and "7 a.m." in half ("Most of you picked 10 p."). The choices
  now read "8 at night" and "7 in the morning"; 25 lines recorded for them.
- Hue Knew? said "What color was the wings?" for plural parts (TV, phone and host): now "were" (cactus stays "was").
  The list was rebuilt again (also picks up the 19:00 Trivia Board and Noise Complaint changes, which already had
  clips): 146 more lines, about 4,400 credits. Phone picture at 390×844 looked at (match step).
- Sound check of the 890: loudness, length, silence fine. Speech-to-text: 18 differ, all spelling except the p.m. lines.
- Quick Picks' "Most of you picked X and Y!" ties are endless combinations; a rebuild finds a few new ones each time.
- Checked: unit tests; clips, list and quick.js seen on couchcommotion.com. Not checked: by ear, TV, real phone.

## 9 Dec 2026 · Frame-rate log and readout on our own test screens (Tom: "record the frame rates when I'm playing")
- Before this nothing was recorded: Smooth mode measured frames every 4 s only to decide whether to turn itself on.
- New `js/fpsmeter.js`, started from `js/tv.js` only on a screen linked to an admin account (`owned().admin`; looked
  for again every 10 s until the link arrives). `?fps` shows the readout without recording. Customers' screens run
  nothing.
- Readout: top-left corner, "58 fps · low 41" (now, and the worst one-second stretch of this game), green/yellow/red.
  `contain: strict`, one text change a second; no blur, no animation.
- Log: every frame counts toward the game and step on screen (`host.state.phase`, or the menu/lobby). Each step's
  totals go out as `fps` events in `party.events`: game, `page` = step, `n` = average, `d` = frames `f`, time `ms`,
  lowest one-second rate `low`, freezes `st` (a single frame over 100 ms) and the box model `m` (Fire TV code like
  AFTMM, or the Android model name like "onn. 4K Pro"). Sent when the game changes, every 3 minutes, and when the
  page hides. No names, nothing typed, no game content. Customers' counts are unchanged, so the privacy page stays true.
- Admin page: new "Frame rate" table (each game step on each box, slowest first). `party-ops` v4 deployed with the
  new kind and query; this also brought the live function up to the repo's pack list and prices (v3 still had the
  old ones, see 5 Dec).
- To rank stutter later: `select game, page, data->>'m' box, sum((data->>'f')::numeric)*1000/sum((data->>'ms')::numeric) avg,
  min((data->>'low')::numeric) low, sum((data->>'st')::int) freezes from party.events where kind='fps' group by 1,2,3 order by low`.
- **Checked:** all unit tests (new `test/fpsmeter.test.js`: model from four browser descriptions, the totals sent);
  the readout in local Chrome at 1280×720 with `?fps`, and no readout without it; the admin query run on the database.
  **Not checked:** a real TV box (onn or Fire TV), the readout's cost there, events arriving from a live admin screen.

## 10 Dec 2026 · How-to screen cut to one spoken line (Tom: "In some games, the narrator starts explaining the directions, others there is a bunch of words (spin a yarn). Too many words")
- The shared How-to screen before a room's first game of a title showed every step (Spin a Yarn: five long ones,
  about 90 words) and nobody read them out. Games with a walkthrough (`meta.walk`, 14 games) were narrated instead.
- Now every game's How-to screen shows the cover, the name and **one short line** in big type, and the host says it
  (`introLine` in `js/tv.js`: the game's `REMIND` line from `js/games/guide.js`, else its first step). A game that just
  ran its walkthrough is not explained a second time. Hint under the chips: "Tap ✅ Ready on your phone. All the steps
  are there too." "▶ Show me a round" stays.
- Phones: the same line, and every step behind a "📖 All the steps" button (still under ⋯ during the game too).
- `REMIND` now covers every game: 31 new lines for the games that had none (Category Crasher, Word Turf, Crooked Crew,
  Snip Snip, The Moon Diamond, Straight Face, Tile Trail, Top Floor, Letter Lists, Slip of the Tongue, Dial It In, Hint
  Squad, Face Down, Estimate & Bet, Warmer Colder, Pull It Off, House Divided, Match Mates, Pattern Parrot, Color Fetch,
  Freeze Dance, Haunted Quiz, Top Spot, Line Up, Silly Story, Shake It, Deep Cut, Inner Clock, Sketch Sprint, Gold
  Rush, Going Once, Picture Punchline). They are also the reminder said when a room plays them again.
- **Silent until recorded:** the 31 new lines (the list has 59 silent lines now, 2,725 characters, about 2,700 ElevenLabs credits; only a few hundred were left on 9 Dec). Recording not started.
  The screen shows them either way.
- In-game first screens were checked for the same problem (text on the first screen of every game, and pictures of
  Top Floor, Tile Trail, A to Boom, Hint Squad): they are short and the host reads them. Top Floor still opens with its
  own rules table after the How-to; left as is.
- **Checked:** all unit tests; intro-e2e and walk-e2e (updated: one line on the TV, the steps behind the button on the
  phone); Spin a Yarn's How-to on the TV at 1280×720; the phone How-to closed and open for Spin a Yarn and Flicker Phrase
  (390×844), Trivia Board (375×667) and GOAT Toss (360×740): no scrolling closed, 44 px button, open scrolls for long
  rules. **Not checked:** a real TV or phone, by ear.

## 10 Dec 2026 · Tom's final-check notes: Spin a Yarn, Sketch Telephone, Trivia Board
- **Spin a Yarn reveal** ("very uneventful, just shows small avatars"): each answer anyone picked now takes the middle of
  the screen in turn: the answer big, the pickers' characters slamming on with their names, then a stamp (A LIE! / THE
  TRUTH!) with whose lie it was, how many it fooled and what it paid; then it settles back into the grid. A little longer
  per answer (`SPOT_AFTER`). The host now opens the reveal ("Let's see who got fooled." etc.; it was silent: the line
  only came at step 0, after the phase had been announced) and reacts to stamps with lines already recorded for other
  games ("That one fooled the room.", "Ouch.", "Nobody got that one!", "Everybody got it!"), via a new `cueEvent`.
- **Twists explained** ("they animate well but I have no idea what they are doing"): the double down banner now says the
  game's goal in words ("Goal: fool at least one player. Made it: points double. Missed: −200.") and stays up about a
  second longer; its result is a banner with the player's face and the goal ("Goal made: … Points doubled."). In Spin a
  Yarn the result banner waited for nothing and flew over the first reveal cards, giving lies away: it now comes when the
  scores show (`s.settled`).
- **Sketch Telephone**: the clock that dropped from 1:20 to 0:52 and jumped about: a stretched clock (Relaxed, or the
  speed-round night twist) was squeezed again every time something else moved the deadline (standings, the reveal hold,
  answer cards). `shiftTimes` now moves the stretched mark with it. The first drawing that "gets drawn then reloads":
  any redraw during the line-by-line replay showed it finished; the replay now carries on from where it was. "It went
  wrong here" hid behind the next drawing (z-index); its line now says "Most of you say the message got lost at this
  step", and the vote asks "Where did the message get lost?". The Next count that jumped and vanished: the auto-next key
  never changed between cards of a chain, and bots' coin-flip hearts made it hold and release; it now resets per card,
  waits for the card's minimum, and bots heart/blame every time. Bots' drawings: Tom chose "teach bots better
  drawings" (10 Dec, over sitting them out); that is a follow-up.
- **Trivia Board**: "Correct!" out of nowhere after the standings: an Everybody card's right/wrong (which says nothing
  itself) was still the last event when the board came back; right/wrong now only speak during buzz/answer/reveal.
  Easier: Standard boards are half easy-shelf categories, and the Last Card can be an easy one. Pick screens: the likely cause of
  "sometimes I pick the category and sometimes the point level": while the host talked, the shared listening rule hid
  every button, so the picker's board showed only category names; the values now stay, dimmed. Picker: "Your pick: tap
  a value"; everyone else: "Name picks this one. Guess which category they'll choose". How-to hint
  points to ▶ Show me a round.
- **Checked:** all unit tests; Spin a Yarn and Sketch Telephone played through with 5 players; the spotlight at 1280×720
  with 1, 3 and 12 pickers and the truth. **Not checked:** a real TV or phone, by ear, the speed-round clock on a real TV.
- **Tile Trail** (Tom's photo, 10 Dec: "the name boxes get cut off a bit"): on the word wall, a scoring chip's ring and
  bump were cut by the chip list's hidden overflow; the list now has 5 px of room around it.
## 2026-12-09 · Far-away players: which games need one room (Tom)
- Tom asked whether same-room games should be separate packs. Decided: no pack changes; per-game labels, made accurate.
- `ROOM_NOTE` in js/tv.js replaces `SAME_ROOM`. With a remote screen connected the game card and lobby say
  🏠 same room for Odd Hand Out and Freeze Dance, 📹 cameras on for Picture Charades and Salad Bowl (round 3 acts).
  Color Fetch and Pull It Off lost the same-room tag (they work over a call).
- How-to: Control Room and Draw What I Say no longer say "play in the same room" (both are voice only).
- site/far-away.html: "Two games need one room" with the new lists.
- Not done: speed-scored games (Trivia buzz-ins, Sketch Sprint, Inner Clock, A to Boom) give a far-away player up to
  about a second of lag from the mirrored picture. Not measured.
- **Checked:** all unit tests; watch-e2e (new check: faker tagged same room, charades cameras on, Color Fetch untagged).
  **Not checked:** a real TV, phone or video call.
- **Tile Trail** (Tom's notes, 10 Dec): "Welcome to Tile Trail" twice: the word-list check bumped the round, which
  announced the ready step again; it no longer does. Popping after "Show me a round": the demo's word wall kept its
  timers after it left the screen; a wall that has left the screen stops. "Bogan": the word list now takes SCOWL's
  shared and American lists only (was also Australian, British, Canadian): 42,936 words.
- **Every game's clock changed size each second** (Tom: Salad Bowl's box "did change size a bit"). Correction to the
  first guess above: the clock's text format was already kept by `fmtClocks`; the real cause is the last ten seconds,
  when `.clock.hurry` and `.ringclock.hurry` pulsed by scaling (6% each, so Salad Bowl's ring grew from 152 to 161 px
  every second). They now stay one size: the ring turns red and the numbers fade in and out (`hurryblink`, opacity
  only). Measured: Salad Bowl, 4 bots, every 150 ms for 2.5 min: ring and clock one size each (were 19 and 30 sizes).
  `fmtClocks` also reads the clock as of `viewNow()` (it showed 5 s too many for a moment after a twist).
- **Running out of time** (Tom: "there should be some sort of audible warning"): at ten seconds a two-note alarm
  (`hurry`, twice), then a tick a second, louder for the last five (`tickhi`); on every timed answering step, also
  where a game draws no clock of its own. Clocks under 20 s skip the alarm.
- **One celebration at a time** (Tom: Faker's frame rate dipped with two on the TV): `js/fxgate.js`: confetti,
  fireworks, disco ball, balloons and streamers each claim the screen while they run; another that starts meanwhile
  is skipped. The podium used to fire confetti and fireworks together: it now plays one finale, different each game
  (fireworks, disco ball, balloons, streamers or confetti), with the spotlight on the winner.
- **Clock shown during a title card**: the deadline moves 2.6 s later for the card, so Fill in the Funny's 1:50 showed
  as 1:53; the TV's clocks now read as if the card had already cleared.
- **Sample rounds with no voice** (Tom: Fill in the Funny's): 32 games without their own sample captions use their
  How-to steps, which were never on the recording list. Added to `test/narration-script.mjs`; silent until recorded.
- **Twists: pause, fly, explain** (Tom: "the game should sort of pause, then the twist should move from the player
  who sent it to the receiving player, and announce what it means"). A twist call is now three beats (`callShot` in
  tv.js): the game dims and the TV's clock visibly stops (it used to keep counting while the deadline moved back);
  the two faces come up and the twist's icon flies from the sender's face to the target's (onto the player's own face
  for a double down); as it lands the host calls it and the words say what it does. 5.3 s in all, added to the
  clock. Seen in Two Truths (fib) with 4 players: steal and double down, pictures at each beat. Not seen on a TV.
- **Vote spotlight** (Tom, Faker: "it just shows those small avatars. I thought we had that reveal be more exciting
  across all games"). Shared: a result row marked with `spotRowAttrs()` (js/reveal.js) takes the middle of the TV as
  its beat lands (tv.js `spotRow`): the player voted for, big; each voter's character slams in with their name; the
  count; a stamp on the deciding row (FAKER! / NOT THE FAKER). Beats with a spotlight get 2.6 s instead of 1.1 s. On in
  Faker (each suspect, fewest votes first) and Who Said That? (the author, with who guessed right). Spin a Yarn has
  its own (10 Dec). Seen in Faker with 5 bots at 960×540. Not seen: Who Said That? (its e2e test was already stuck in
  the answer step before this change, on main too; to look at), and on a TV.

## 10 Dec 2026 · Frame-rate fixes from the onn log (menu, lobby, Tile Trail, reveals)
- First evening of real-TV frame rates (onn 4K Plus): menu and lobby averaged 50–59 fps but froze often (lobby 71
  freezes in 11 min, low 12); Tile Trail's word wall averaged 43 fps with more than one freeze a second; reveals and
  scoreboards in Spin a Yarn, Faker and Trivia Board dipped to the low 20s.
- **Main cause, every screen:** a phone already in the room says hello every 2.5 s whenever it hasn't heard from the
  TV for 8 s (always in a quiet lobby, and all through a reveal while phones are held). Each hello redrew the whole TV
  screen. With 4 idle phones (measured locally): lobby 12 full redraws in 30 s, now 0; in a game 23 a minute, now 1.
  A repeat hello now only resends that phone's view; a new player, a rename or a seat from the audience still redraws.
- **Tile Trail word wall:** each card measured its column and restarted a chip's bump by measuring the page again; a
  step now measures once, and the bump runs on its own (Web Animations). The columns' slow roll at the end runs down
  and back once instead of forever (six masked columns were redrawn every frame until the next grid).
- **Every game redraw:** the "carry entrances over" step asked each element on screen for its animations one by one;
  it now reads them in one call.
- New tool: `tools/frametrace.mjs <menu|lobby|load|game:<id>:<phase>>` records a Chrome trace at the TV app's size
  (960×540 at 2×), slowed down, and prints the slow tasks and what filled them. `CSS='…'` tries a style change.
- Looked at and left: the holiday snow and lobby shapes (the lobby's average was already 57–59 fps, so they are not
  the freezes); the menu's live preview (no longer shown on the menu).
- **Checked:** all unit tests; grid-e2e, bluff-e2e, joining-e2e (its "back on the game screen" check looked for "Fact|Fib",
  which Real or Rubbish no longer shows; now also TRUE/FALSE), dropin-e2e, away-e2e, e2e, launcher-shots. **Not checked:**
  the real onn box. Tom's next play on it will show in the admin page's Frame rate table whether the freezes dropped.
- **Better bot drawings** (Tom picked "Teach bots better drawings" for Sketch Telephone, 10 Dec). `js/games/bot-art.js`:
  58 new sketchbook drawings (pig, cow, horse, giraffe, dragon, octopus, crab, mummy, taco, hat, skateboard, bathtub…)
  and about 70 more words that point at them. A bot now draws both things a prompt names: the first big, the second
  beside it, or worn on its head (hat, crown, sunglasses, mustache: "a pig in a fancy hat"). 90 of the 90 bot prompts
  now get a drawing (was 52). Looked at all 90 as pictures. Shared by Sketch Telephone, Doodle Bluff and Draw Dash.

## 10 Dec 2026 · iPhone app: all blue after sitting in the background
- Tom: left open and come back later, "the screen will be all blue and can't do anything", force close needed. Cause:
  iOS ends a web view's page process while the app is in the background (memory). The app had no handler for that, so
  only its navy backdrop showed. `iosapp/App.js` now rebuilds the page when iOS reports it ended (right away if the
  app is in front, otherwise on return), and on every return from the background asks the page to answer; no answer
  in 3 s rebuilds it. It lands on the last page that loaded; play.html keeps the room code and name, so a player
  rejoins. A pulled-down Control Center or permission alert does not trigger the check.
- Native change: needs a new TestFlight build (iosapp/README.md "Later builds"). Checked: the file compiles, unit
  tests pass. Not checked: a real iPhone (none here); the fault can't be made on purpose without one.

## 10 Dec 2026 · Menu rows slide on slow TVs
- **Menu rows slide in Smooth mode too** (Tom, 10 Dec, on the onn: "rather than a blip change"): Smooth mode moved
  the rows in one jump; they now slide like everywhere else (the browser scrolls them, off the page's main work). In
  Smooth mode the fade at the bottom of the rows is dropped, so the slide draws the rows once. The tick sound per move
  stays: it plays a sound already in memory and costs nothing visible. Frame-rate rows now carry `lite: 1` when Smooth
  mode was on, so readings from the plain look and the full look can be told apart. Checked: unit tests, launcher-shots,
  a 6×-slowed trace of moving through the rows in both modes. Not checked: the onn.
- **Salad Bowl: foggy turn** (Tom chose "yes, about one turn in eight", 10 Dec). About one turn in eight (never the
  night's first) the clue-giver's phone shows each name with about a third of its letters hidden (each word keeps
  its first letter: "Ab_ah_m Lin_ol_"). The TV says "Foggy turn!" under the giver's name with a twist sound and a
  shake; teammates' phones say it too. Chosen from the bowl's names and the turn number, so no random draw moves.
  REV bumped. No host line (none recorded). Seen: the giver's card in a browser at 390 px; bowl-e2e, phoneshots.
- **Games use more of the TV** (Tom chose "shrink the join bar during play", 10 Dec). During a game the join badge is
  a small corner tag (`#joinqr.mini`); full size again at the end. stageFit's safe margin went from 3.5%/5% to
  2.5%/3.5% at the sides/top. Two Truths at 960×540: the board scales 0.81 (was 0.775). The badge still keeps a
  little room clear at the bottom left.
- **Reveal spotlights, more dramatic** (Tom, video of Spin a Yarn: "just a pop out of the same screen… not really any
  better for showing a larger avatar/name and slamming down"). Spin a Yarn's answer spotlight and the shared vote
  spotlight (Faker, Who Said That?): the rest of the TV goes dark (the card's own spread shadow, nothing animated
  behind it), the card is larger and lands with a tilt and bounce, each picker's character drops from above at
  about twice the old size and slams down with a thud, names larger, and the stamp crashes in from 3× size. Seen in
  Faker and Spin a Yarn with 5 bots at 960×540 (in that Spin a Yarn run nobody picked the bots' answers, so no
  faces); not on a TV.
- **Trivia Board's Last Card finale** (Tom: "shows a random board behind the scoring. The scoring itself doesn't look
  good"). Cause: each Last Card row came as an answer card, and answer cards fade the game to 14% while they play, so
  the game's backdrop art (a board of tiles) showed through. Now the Last Card has no answer cards; it has its own
  finale board: one row per player (face, name, answer, ✓/✗ and the bet, score), lowest score first. The row turning
  over is big: its answer lands, then it turns green or red with the bet, the points fly to the score chip, and the
  score updates. The answer lands last. Seen at 960×540 with 5 bots through the whole Last Card. trivia.test updated.
  Not run: trivia-e2e (it runs past 400 s in this container before and after this change).

## 10 Dec 2026 · Spin a Yarn: full pass toward headliner-level reveals (Tom: "give spin a yarn the full work up")
- Pilot for closing the gap on timing, sound, host and look, before the same approach goes to other games.
- **Pacing.** The reveal opens on its own beat: "Who got fooled?" on a manila slip over the dimmed answers, a drumroll,
  then a page flip into the first card (`LEAD` 2.6 s; the first card used to turn 0.9 s in, over the host's line). The
  truth gets a held drumroll before its stamp (`TRUTH_HOLD` 1.5 s): "And the truth is…" over the card, the answer
  slowly grows, the music drops out, the drumroll ends on the stamp. The lie that fooled the most (two or more) is
  stamped "WHAT A YARN!" in amber with a crowd "ooh".
- **Music per step.** Writing on the theme's calm part, picking on its tense part (`tense` hook), the reveal with the
  music low (45%), silent for the truth's drumroll, back to full on the truth's stamp. New `holdMusic(k)` in js/sfx.js
  (a game's own music level; js/tv.js puts it back to 1 on every new screen).
- **Host reactions.** 20 new Spin a Yarn lines in its pools (fooled the room, one fooled, our own lie fooled someone,
  nobody found the truth, everybody did, a truth tease said as the truth's card comes up). `EXTRA_LINES` puts every
  wording on the recording list. Only recorded wordings are dealt, so they stay silent until recorded (417 characters).
- **Its own look: the case file**, from the game's painting (a detective's desk at night). Title cards: a manila folder
  under a lamp instead of the shared lined notebook. Fact: a manila folder with its tab. Answers while picking: index
  cards with a red pin. Spotlight: a ruled index card; stamps in typewriter rubber-stamp type. Colors: walnut, manila,
  lamp amber, stamp red. Phones: the desk backdrop, a manila fact slip, answers on index cards (picked one in amber).
  Static backgrounds, transforms and opacity only.
- **Checked:** all unit tests; bluff-e2e; phoneshots (390×844, every step: no scrolling, buttons 44 px+); TV pictures
  every 0.35 s through a whole reveal with 6 bots at 960×540; frametrace of the reveal (slowed 4×): 57.6 fps before and
  after, worst frame 117 ms both. **Not checked:** a real TV or phone, and by ear (the music levels and the drumroll
  timing are set from file lengths, not heard). New lines need a recording run (credits).
- **Tom's notes (10 Dec, after the TV test):** "don't like What a yarn", "not hearing drumroll", "don't see anything for
  the lie that fooled the most", "don't hear the music by step". Changes: the stamp reads "FOOLED THE MOST!" and goes to
  the lie that fooled the most players whenever one lie clearly did (one player is enough; a tie gets none; it was two
  or more, which a small family game rarely reaches); that card keeps a gold ring and 🏆 on the board after its stamp.
  Drumroll: likely cause, a sound not yet in memory is dropped if it takes more than 450 ms to load (slow TV box), and
  effects play at half volume under the host's line; the reveal's sounds (every take) are now decoded at each fact's
  write step (`preload` in js/sfx.js, the game's `warm`), and the drumrolls, the truth's stamp and the top lie's
  "ooh" play at full volume over the host. Music: the opening beat now has no music at all (only the drumroll), back
  at 45% for the cards; the truth's drumroll is silent too. Note: the theme's tense part is only 1–2 dB louder than its
  calm part (measured), so writing → picking may still be hard to hear; if so, a different recording for picking needs
  ElevenLabs credits. Checked: unit tests, bluff-e2e, TV pictures through a reveal (the three drumroll and "ooh" takes
  are fetched before the reveal starts). Not heard.
- **Reveals stay up longer** (Tom, 10 Dec morning: "they barely show up and then disappear too soon"). Each answer's
  spotlight now stays 3.6 s after its stamp (was 1.9 s), the truth's 4.6 s; pickers land 0.6 s in and up to 0.55 s
  apart (was 0.5 s and 0.38 s); 1.1 s from the last picker to the stamp (was 0.8 s); unpicked lies 0.9 s each (was
  0.65 s). A lie's spotlight is now on screen about 5.5 s in all (was about 3.5 s). Checked: unit tests, bluff-e2e,
  TV pictures through a reveal with 5 bots. Not seen on a TV.
- **Spin a Yarn, the next five (Tom, 10 Dec: "Go for all").**
  - **Facts:** 18 flat or duplicate facts cut, 139 stranger ones added (bank 245). Each has one blank, decoys pass the
    lie filter, none is a truth. Unsure ones checked by web search (Levi Hutchins' 4 a.m. alarm, Doritos at
    Disneyland, Ding Dong TX, Boring and Dull). New fact texts are silent until recorded.
  - **Payoff on your own phone:** once your lie is stamped, your phone says who it fooled and the points ("You fooled
    X and Y! +400" or "Your lie fooled nobody."); once the truth is stamped, "You found the truth! +300" or "The truth
    got away." One buzz per moment. `REV` bumped.
  - **Standings after every fact:** `standingsNow` asks for the shared moving standings (rows slide, lead-change
    sting) on each fact's scores screen except the last one.
  - **Final round:** the last fact scores double (truth and fooling points), with the bet. Red-lamp look, a "Final
    case · ×2" stamp, its own title card, the truth plays a fanfare and applause. Scores screen shortened to 8 s.
  - **Reveal music:** `bed-reveal-bluff` added to audio/SFX.md (music table). Once recorded (job `sfx`, music run;
    credits) it plays under the lies and stops for the truth's drumroll; until then the theme stays on low as before.
  - Checked: unit tests, bluff-e2e, phone pictures at 390×844 of the payoff cards, TV pictures of a forced final.
    Not checked: a real TV or phone, and nothing heard.
- **Spin a Yarn top-lie stamp renamed** (Tom, 10 Dec: "total whopper"): the lie that fooled the most now gets
  "TOTAL WHOPPER!" (was "FOOLED THE MOST!"). TV only; no phone or host line used the old words. Checked: unit tests.
- **Spin a Yarn facts that gave away their answer** (Tom, 10 Dec: the pound cake fact). Removed 25: pound cake,
  sandwich, German chocolate cake, Gorilla gorilla, moonquakes, Pig War, pink bubble gum, M&M's soldiers, Pringles can,
  Rubik's Magic Cube, jiffy (time), sea otters holding hands, rabbits' eyes open, Saturn floating in a bathtub,
  squirrels planting trees, dog nose print, frogs frozen solid, limes sink, Popsicle by accident, "typewriter" top row,
  stomach digesting itself, taller in the morning, rainbow circle, "bookkeeper" double letters, Alaska easternmost
  (also northernmost, so a lie could be true), mammoths and the Great Pyramid. Reworded 4: jeans pocket watch ("tiny
  extra pouch"), Frisbee ashes ("a famous backyard toy"), dolphins sleep with half their brain, bats (no longer names
  the porcupine answer). Bank 219. Reworded texts are silent until recorded. Checked: one blank each, no decoy is a
  truth, no duplicates, unit tests.
- **Reveals hide the board underneath** (Tom, 10 Dec: "blur out the cards underneath, hide them completely or blur
  them"). Shared: Spin a Yarn's spotlight and the vote spotlight (Faker, Who Said That?) now darken the rest of the
  screen to 96% (was 72%); the answer-card call-outs (Real or Rubbish, Trivia and the rest using `body.calling`) hide
  the result panel completely (was 14%). No blur, which costs frames on the onn box: still one shadow and one opacity.
  Checked: unit tests, TV pictures through a Spin a Yarn reveal (60 fps on the corner readout, desktop). Not checked:
  a real TV.
- **Spin a Yarn is now Nice Try** (Tom, 11 Dec, picked from three; "Fact or Fib" was turned down because it was
  retired on 8 Dec and "Fib" sits close to other games' names). Name in bluff.js, js/games/list.js
  (`tools/gamelist.mjs`), box cover redrawn (`tools/boxes.mjs bluff`, "NICE / TRY"), tracker page. The id stays
  `bluff`. No recorded line says the name. A web search found no party game called Nice Try; not a trademark
  search (attorney list).
- **Fill in the Funny reads answers aloud: built, switched off** (Tom, 11 Dec, decision card: a trial in this game
  only; a clearly robotic second voice made on our server per answer; never the host's voice or the browser's).
  `supabase/functions/party-voice` (not deployed): takes up to 10 answers of up to 45 characters, runs the same word
  filter as the phones (`names.js`, a copy of js/names.js that a test keeps identical), speaks each with Google
  text-to-speech (Standard voice, secret `GOOGLE_TTS_KEY`, not set), makes it robotic (`robot.js`: ring modulator and a
  tin-can echo), returns WAVs. Nothing typed is stored or logged; one `party.events` row per request (kind `voice`, the
  character count only) caps the month at `VOICE_CAP` (3.5 million, under the 4 million free). TV: `js/robovoice.js`
  (`ROBOT_VOICE = false`; `?robot=1` for one page) asks for the trio on each vote screen and the Encore's answers, and
  queues them after the host reads the prompt (`sayClips` in js/ui.js, through the sound engine on iPad, host volume,
  off with the narrator switch, never in the demo; answers the host hid are not sent). Game side is one export,
  `readAloud(view)` in funny.js. Checked: unit tests (new `robovoice.test.js`), funny-e2e. Not checked: nothing heard,
  nothing deployed, no real TV. To turn on: Tom's key and okay, deploy, privacy page lines, flip the switch.

## 11 Dec 2026 · Fill in the Funny pair-up round; Odd Hand Out "nobody knows" (Tom's picks)
- **Fill in the Funny:** round two is now the **pair-up round**: a sentence with two blanks (60 of them, `PAIRS`),
  each card's halves filled by two different players who can't see each other's; cards for one sentence go up in
  twos or threes, the room votes on the finished sentences, and a card's votes pay both writers (a half the house
  wrote pays its player nothing). No double down in that round. Trio rounds show each prompt with a blank to fill. The
  clean-sweep bonus is gone (every vote is worth the same). Long game: trio, pair-up, trio, then the Encore. REV bumped.
- **Odd Hand Out:** one phone gets a close twin of the room's instruction (120 twin pairs, either side can be the
  room's), and nobody is told whose. On GO everyone does their own; the TV then shows the room's instruction, and each
  phone's hold chip says privately whether yours matched. One instruction a round, a round per player up to 8. The
  result shows what the odd one's phone said. How-to, guide and phone text updated. REV bumped.
- **Silent until recorded (waits for Tom's yes):** Fill in the Funny's pair-up lines ("Pair-up round! …", "Which
  sentence is funniest?"); Odd Hand Out's new intro, how-to line, "Vote for the odd one.", "Got away with it!" and the
  120 new twin instructions where the host reads the room's instruction.
- **Checked:** all unit tests (new pair-up and nobody-knows tests); funny-e2e; phoneshots of both (390×844, no
  scrolling in game); play-throughs of Fill in the Funny at 6 and Odd Hand Out at 5 to the podium and next-game vote,
  0 errors; the pair-up TV result, the pair-up write phone, Odd Hand Out's talk phone (hold chip) and result with the
  twin line looked at. **Not checked:** a real TV or phone; 10 players on the pair-up TV; audio.
- **Robot read-aloud removed** (Tom, 11 Dec: "leave out voice and leave written"). The switched-off code from
  24b555d is taken out (js/robovoice.js, the party-voice server function, sayClips, readAloud, its test); it was never
  deployed or turned on. Fill in the Funny's answers stay written only; narration is recorded clips only, no exception.

## 11 Dec 2026 · Three hero games scored against the 16-check bar; the clear gaps closed
Scored Nice Try, Fill in the Funny and Odd Hand Out against "The fixed bar" in the gap review (Claude Doc "Couch
Commotion vs the best party games: every gap, ranked"; the scores are in its table). Fixed what needed no decision:
- **Shared: your own result on your phone** (`payCard` in js/ui.js, from Nice Try's): a card with what happened to you
  and your points; js/play.js buzzes once per new card (happy when good, one firm buzz otherwise) and the points toast
  no longer buzzes on top of it. Used by Fill in the Funny and Odd Hand Out.
- **Shared: spotlight timing.** A spotlit row can hold longer (`data-spot-hold`), can show the game's own vote marks
  instead of faces (`data-spot-ink`) and a small line under the title (`data-spot-sub`). Score chips and phones now wait
  for the whole spotlight sequence (`beatSpan` in js/tv.js): they used to land after 1.1 s a beat while each spotlit row
  takes 2.6 s, so in Odd Hand Out and Who Said That? the points came before the last spotlights. Inner beat elements
  stay quiet on a spotlit beat (one whoosh instead of a whoosh and three pops). `SPOT_GAP` now lives in js/reveal.js.
- **Fill in the Funny:** the result is a spotlight per answer, fewest votes first and the funniest last, in its own
  look (cream card, navy ink dots with the voters' names, the red FUNNIEST / TIED stamp); no faces piling onto answers
  (our own look, C007). Each answer holds 3 s, the winner 3.8 s; the result clock grows to fit.
  Double-down outcomes wait until the last spotlight has played (they covered it). Phone payoff: "Yours won! Votes from
  Ava and Ben +200", "Ben voted for yours", "Your pick won!" / "Your pick lost. The room went for …", pair-up partner
  named. 26 host reactions said as the funniest answer lands, picked by what happened (tie, by one vote, clear win, no
  votes, double down paid or lost, pair-up), no clean-sweep line (C007). Music: tense part while
  voting, low under the reveal. REV bumped.
- **Odd Hand Out:** phone payoff with points ("You got away with it! +5 · Nobody suspected you", "You spotted the odd
  one! +2", "Not them. It was Eli. You voted for Dax."). The verdict's host line and the phones now wait for the TV's
  last beat (they came about 4 s early because each suspect row's spotlight takes 2.6 s). 16 host reactions by how the
  vote went. The audience (past 12) votes too; the verdict says how many of them spotted it. Music: tense while voting,
  low under the verdict. Share moment: what the odd one's phone said against the room's. REV bumped.
- **Nice Try:** share moment: the lie that fooled the most people on a fact, with the truth.
- **Silent until recorded:** the 42 new host lines above (waits for Tom's top-up and yes).
- **Checked:** all 89 unit tests; funny, bluff, moments and whosaid browser tests; TV and phone pictures through Fill in
  the Funny and Odd Hand Out results with 5 bots (spotlight order, stamps, payoff cards); phoneshots of both at 390×844
  (no scrolling, nothing covered). **Not checked:** a real TV or phone, any sound by ear, 10 players on Fill in the
  Funny's pair-up spotlight, frame rate on the onn (the spotlight is the shared one already measured in other games).

### 11 Dec 2026: Odd Hand Out final round (Tom's pick)
- With 5+ players and 3+ rounds, the last round gives two phones the twin instruction and every point counts double. Nobody is told how many phones differ ("Final round! Double points…"). Voters may name one or two suspects; ties at the cut are dropped. Per-row NOT THEM / CAUGHT stamps; lines "Both caught!", "One caught, one got away!", "Both got away!". Phone headings and payoff card have final variants; how-to and guide rule added. REV 2026-12-11-final.
- Verified: all unit tests (new "ok faker final"), TV + phone screenshots of the final round's read and result steps (4 bots + 1 phone). Not verified: real TV, real phones, audio (new final lines are silent until recorded).
- Odd Hand Out backdrop (Tom said yes to the recommendation, 11 Dec): `art/faker-art.jpg` is now an illustration (Canva generator; brought in with the Fetch art workflow, commit 663e699): a living room where five friends clutch their heads and one in an orange sweater stands arms crossed, grinning. It replaces the photo-style dancers. Box `art/faker.jpg` and its thumb were redrawn. Checked: TV result screen at 960×540 (text reads over it), box picture. Not checked: a real TV.

## 11 Dec 2026 · Smaller attorney list (Tom: "All recommendations, US only")
- **Doodle Bluff shelved** (added to `SHELVED` in js/packs.js; code and tests kept). Sketch Sprint moves from High Stakes
  (held) into Family Night in its place, and into its spot on the launcher's front row and the Family night ready-made
  night. High Stakes is down to five. `test/doodle-e2e.mjs` says on line 1 how to run it again.
- **Selfie characters are off unless the host turns them on** (`PHOTOS_ON` in js/tv.js now needs `photos === true`;
  a TV that never touched the switch goes from on to off). Privacy page says so; dated 11 Dec.
- **Refund wording:** "purchases are final" becomes "we do not give refunds if you simply change your mind"; a
  purchase that doesn't work still gets a fix or refund within 14 days (terms and FAQ). Terms dated 11 Dec.
- **US only for now:** terms and the pricing page say packs and passes are sold only in the United States and the free
  games play anywhere. Nothing in the checkout changed; non-US cards are to be blocked in Stripe's settings.
- **Other companies' names out of current public files:** comments in css/app.css and bluff.js, and older entries in
  this log, now say "headliner" or "another party game" instead. Git history still has them.
- **Category Crasher:** the title card says "One of you only knows the category" and the talk step "Who's the imposter?"
  (was "faking it"); the guide blurb changed with it. The recorded walkthrough line "votes for who they think is
  faking" is unchanged so it doesn't go silent; re-word it at the next recording run.
- **Checked:** all unit tests; imposter, shop and dash browser tests (dash failed once on which bot's guess came first,
  then passed twice). **Not checked:** a real TV or phone; the launcher row on the TV by eye.

## 11 Dec 2026 · Held games: 12 deleted, 3 renamed (Tom: "fix or pull any unreleased game with concerns")
- **Deleted** (code, tests, guide text, boxes and art): Word Turf, Crooked Crew, Snip Snip, Control Room, Estimate & Bet,
  Hint Squad, Dial It In, House Divided, Top Floor (with its Last one standing mode, `survive.js`), Cold Feet, Top Spot,
  Slip of the Tongue. Each stayed too close to one other product's core idea to move far enough. None was released.
  The shared quiz bank (`ladder-bank.js`) stays: Nugget Hunt and Haunted Quiz use it.
- **Game Show Night** now picks three rounds from Trivia Board, Crowd Pleaser and Spin to Win and ends on the bank (its
  Big Final game is gone; the finale code stays dormant behind `GAMES.trapdoor`).
- **Renamed** (name conflicts found in a US search): Gold Rush → **Nugget Hunt**, Line Up → **Sort It Out**,
  Shake It → **Shake Break**. Ids unchanged. Boxes redrawn. Their changed host lines are silent until recorded.
- **Held packs are uneven now** and need re-dealing before any of them ships: Mystery 3, Showtime 4, Quiet 3, High
  Stakes 2, Wild 5.
- Leftover per-game colours for the deleted ids remain in css/app.css (generated by tools/looks.py; unused).
- **Checked:** all unit tests; gold, lineup, shake, notv, shop and moments browser tests (moments now uses Inner Clock).
  **Not checked:** a real TV or phone; the held games by eye after the renames.

## 11 Dec 2026 · Held packs re-dealt (Tom: three themed packs, park one)
- **Mystery Night** (5): Category Crasher, Face Down, The Moon Diamond, Warmer Colder, Pull It Off.
- **Showtime** (5): Picture Punchline, Draw What I Say, Mix-Up Monster, Silly Story, Rope a Point.
- **Quiet Night** (6): Deep Cut, Sort It Out, Letter Lists, Top of the List, Nugget Hunt, Going Once.
- High Stakes and Wild Night closed. **Shake Break shelved** (needs motion permission on iPhone, fits no pack);
  `test/shake-e2e.mjs` line 1 says how to run it again. Haunted Quiz stays seasonal. Launch packs unchanged.
- **Checked:** all unit tests (release test now uses Quiet Night), shop and notv browser tests.

## 11 Dec 2026 · Three launch games renamed (Tom picked the names)
- Salad Bowl → **Name Jar** (the bowl is a jar in every on-screen line), Straight Face → **Stone Face**,
  Show of Hands → **Hands Up**. Ids unchanged. Boxes redrawn; pricing, holiday and far-away pages, and the store
  listing text in tvapp/STORE.md updated.
- Host lines that say the new names ("Welcome to Name Jar!", "The jar is empty!", "Welcome to Stone Face!", "Stone Face
  takes a minute to learn.") are silent until recorded. Name Jar's backdrop still shows a wooden bowl under the label.
- **Checked:** all unit tests; bowl and quick browser tests. **Not checked:** a real TV or phone; phone screens by eye.

## 11 Dec 2026 · Content fact-check, launch and free games (closes check 9's "not read by a person")
- **Read in full:** Nice Try (219 facts and their decoys), Trivia Board (608 clues + 45 Last Cards), Odd Hand Out,
  Name Jar's suggestions, Sketch prompts, Doodle Dash words, Crowd Pleaser (79), Picture Charades (both decks),
  Noise Complaint (130 cards, 300 prompts), Who Said That?, Flicker Phrase, Bracket Battle prompts, Brain Teasers, Map Dart
  (440 places and coordinates), Fill in the Funny (prompts, finals, encores, pair-ups, bot answers), Hands Up,
  Real or Rubbish (152), Color Fetch, Hot Potato categories.
- **Facts fixed (Nice Try):** Iceland had its first wild mosquitoes in Oct 2025 ("Until 2025…"); New Zealand is
  about 4.5 sheep a person now, not five; cornea is "one of the few" parts with no blood vessels, not the only one;
  babies are born without *bony* kneecaps; the first computer "bug" and the first ice cream cones are dated claims now
  (1947 moth, 1904 World's Fair). Decoys: "hobbits" (a known character) and "shells" (half true for sea otters) swapped.
- **Trivia Board duplicates:** a standard board is half easy categories, so 38 clues could come up twice on one board
  (Titanic three times, the Mona Lisa, Olympic rings, the largest organ…). Each repeat replaced with a new clue in
  the same category (checked: Brazil still has the most men's World Cups after Spain won in 2026; Bolt's 100 m record
  stands). New clues are silent until recorded.
- **Tile Trail word list:** the result screen shows the longest words nobody found, unasked, and the SCOWL list held
  words like ORGASM, SODOMY, STRIPPER, slurs and drug names. 229 kept out (`js/games/grid-keepout.js`, also used by
  `tools/griddict.mjs`). Silly bathroom words stay, per Tom's 30 Nov rule.
- **Not family-friendly or other companies' characters/brands, swapped:** Crowd Pleaser's superhero, cartoon-animal and
  board-game surveys (answers were Superman, Mickey Mouse, Monopoly…) replaced with three new surveys; Who Said That?
  suggestions (Garfield/SpongeBob, candy brands, "Bruh", "the skull"); Flicker Phrase puzzles SWISS ARMY KNIFE, LAVA LAMP, BUBBLE
  WRAP (registered marks); Brain Teasers "six feet under" and "life after death"; Fill in the Funny's hotel nightstand
  and two funeral prompts; charades "dramatic death scene".
- **Repeats cut:** 19 near-duplicate Fill in the Funny prompts, 8 Noise Complaint prompts, 2 Odd Hand Out pairs, 1 Hands Up
  question, 1 charades card. Crowd Pleaser answer cards now read as answers ("Cold", not "It is cold").
- Map Dart: Jerusalem's caption says "the Middle East" (its status is political).
- **Checked:** all unit tests. **Not checked:** a TV or phone by eye; any sound. Changed host-read lines are silent until
  recorded.
## 11 Dec 2026 · Security and payments review (fixes)
- **Demo pages never open a real room.** `tv.html?demo=<anything>` turned the shop off, so `?demo=x` on the live
  site was a full TV with every paid game open to real phones. `?demo` now always uses the in-browser channel like
  `?local` (js/net.js); the website's bot demos already did.
- **Admin page can't be broken from outside.** `party-ops` took any text in usage-count numbers; one `fps` event with
  `ms: "x"` would have made the admin overview fail for good. Number fields that aren't numbers are now dropped.
- **Admin by email needs a proved email** (`party-ops`, `party-testflags`): an account whose email was never
  confirmed doesn't count as an admin. `party` (gift codes, TV admin flag) still checks email only; low risk because
  sign-in is by emailed code, change it with the next deploy of that function.
- **Delayed payments unlock.** `party-stripe` also records `checkout.session.async_payment_succeeded` (a bank debit
  pays after checkout). Only matters if that event is turned on for the webhook in Stripe.
- Deployed: party-ops v5, party-stripe v5, party-testflags v2. **Checked:** unit tests, deno type check, live calls
  (flags, counts with a bad number dropped, admin calls refused without sign-in, webhook refuses an unsigned call).
  **Not checked:** the admin page signed in, a real Stripe payment.


## 11 Dec 2026 · Content fact-check, held packs (Mystery Night, Showtime, Quiet Night) and Haunted Quiz
- **Read:** Pull It Off missions (300), Rope a Point topics and bot lines (~250), Silly Story stories (30), Category Crasher words
  (150, also Warmer Colder), Top of the List (61 lists, every order checked), Going Once (14 builds, 280 lots), Letter
  Rush categories and bot words, Picture Punchline pictures and bot lines, Mix-Up Monster bot names, Deep Cut (82 prompts, deep tiers),
  Nugget Hunt / Haunted Quiz ladder (337), Sort It Out sets, winter season prompts.
- **Facts fixed:** Sort It Out snail (about 0.03 mph) and giant tortoise (about 0.2 mph) speeds, US population (about 340
  million), Mont Blanc (about 15,770 ft). Nugget Hunt: "frozen rain" clue now asks for hail; chameleon clue says what it
  is known for, not what it does to hide; three ladder repeats replaced. Top of the List: typed spellings for 125–729
  ("one hundred twenty five") were broken ("undefined five").
- **Brands, known characters, real people:** Category Crasher "Garfield" and "Super Bowl" swapped; Rope a Point "pop-tart";
  Going Once "Jordan Michaels, point guard with a famous-sounding name" (a real athlete's name flipped) replaced;
  Silly Story's superhero story no longer uses the spider-bite and "speeding bullet" lines; Picture Punchline bot line "This is fine"
  (a known comic) swapped; Deep Cut's TV-shown deep answers lose Priapus and show Hymenaios, not Hymen.
- **Repeats cut:** 6 Pull It Off missions, 4 Rope a Point topics, 2 Letter Lists categories (new ones have bot words).
  Winter prompt "elves unionize" swapped (politics).
- **Checked:** all unit tests. **Not checked:** a TV or phone by eye; any sound.
## 12 Dec 2026 · Hero games brought toward the 16-check bar (Name Jar, Sketch Telephone, Crowd Pleaser, Map Dart, Stone Face, Tile Trail, GOAT Toss, Nice Try)
- **Nice Try: Last Call** (check 7, a final of a different shape): after Bet the Tale, five quick statements from
  tonight's facts, some true and some the room's own lies. Everyone calls Truth or Nice try on their phone (the lie's
  authors sit out); right +200, and each wrong caller gives the liar +100. Needs 3+ players and 3 earlier facts.
  Its host lines are silent until recorded. Test in `test/bluff.test.js`.
- **Each game's own reveal and points sounds** (check 3, all games): `sfx.js` plays `<game>-reveal` / `<game>-points`
  when that file is recorded, else the shared sound. 20 rows added to `audio/SFX.md` for the ten hero games; **not
  recorded** (needs Tom's yes: credits).
- **Join screen wears the game's look** (check 1, all games): the lobby ring takes the game's backdrop and colours
  (`.ring[data-game]`, generated by tools/looks.py).
- **Idle time measured** (check 8): `tools/playthrough.mjs` records per real phone the seconds per minute with nothing
  to tap and the longest stretch (`idle` in run.json). Bots answer at once, so it overstates waiting in writing games.
- **Phone payoff cards** (check 6): Name Jar (your team's got/call), Crowd Pleaser (round won, bet), Map Dart (miles,
  rank), Stone Face (caught / got away / paid), Tile Trail (your haul), Sketch Telephone (blamed or hearts).
- **Tense music on the deciding step** (check 2) for all seven; reveal music held low. **Host reactions** (check 4,
  silent until recorded): Name Jar turns, Crowd Pleaser rounds, Tile Trail hauls. **Share moments** (check 16): Name
  Jar, Map Dart, Stone Face, Tile Trail, GOAT Toss.
- Crowd Pleaser's format is unchanged (attorney list); only polish.
- **Checked:** all unit tests; whole games at 6 players for all ten hero games (all finish, no errors); phone shots at
  390×844 for the seven changed games. **Not checked:** a real TV, phone or any audio; 10 and 12 player rooms.
## 13 Dec 2026 · Tom's flags 148–152 (morning playtest: Nice Try, Trivia Board)
- **Nice Try: faces on the small cards before the big reveal (149, "still").** Cause, shared: when a character
  reacts (`feel` in js/tv.js: sad when fooled, happy at a lock-in) it cleared the inline `animation-delay` on every
  face of that player and gave it a hop, so a picker's face that was waiting to slam onto a later card showed at once.
  Faces marked `fa-slam` (waiting for their own entrance) now only change expression. Covers every reveal that slams
  faces in later: Nice Try, Doodle Bluff, Bracket Battle, Who Said That?, the shared vote slam.
- **Nice Try: Last Call deals fresh facts (150; Tom picked "new facts nobody saw tonight").** Five facts not played
  tonight, each with the truth or one of its decoys (at least one of each). Nobody sits out; no fooled-again pay.
  Host lines reworded (silent until recorded); how-to updated. REV bumped.
- **Nice Try: number keypad (148, 10 Dec)** when the fact's answer is a number.
- **Trivia Board: choosing who goes on the spot stops the clock (151, Tom's design in the flag).** Opening the
  "Put someone on the spot" list sends `spotHold`: the clock stands still, buzzers and other spot picks wait, TV and
  phones say who is choosing. Closing the list gives the clock back; the hold lets go by itself after 15 s. REV bumped.
- **Trivia Board: "isobar" was a 150 (152).** Weather Watch now runs barometer, ozone, typhoon, isobar. A pass over all
  152 categories' order (easiest first) also fixed Oceans & Seas, Colors, Tech Time, The Elements, Science Basics,
  Units of Measure, Kitchen Chemistry. A judgment call, not tested on people.
- **Checked:** all unit tests; a 6-player Nice Try game watched step by step (no face shows before its card's turn);
  phone shots at 390×844 for both games. **Not checked:** a real TV or phone; any sound.

## 13 Dec 2026 · Website says what sets us apart (Tom said yes to idea 1 of the "stand apart" review)
- **Home page:** a new band under the top, "One night, not a stack of separate games": No ads (free games too); One payment,
  no subscription (the 6 Dec service-promise wording: at least three years of service, nothing implies forever; no Party Pass mention); The night
  keeps score (standings and the crown carry across games); Old rivals, called out (the rematch announcement).
- **Compare page:** new rows "Ads" and "From one game to the next"; boxed packs' cost notes one maker is testing a free
  TV app with ads (checked 13 Dec); "Pick Couch Commotion if…" says no ads and the whole night keeps score; as-of date
  13 Dec. Comparative claims stay on the attorney list (the compare page is already there).
- Review doc: https://claude.ai/artifact/Tw4cRWWCvn5GtBsFQUE1fi
- **Checked:** all unit tests; both pages in a browser at 1280 and 390 wide. **Not checked:** a real phone.

## 13 Dec 2026 · Yearly Party Pass off sale (Tom: "Ok let's do that")
- **Shop is all one-payment now:** packs $11.99, the launch bundle $29.99, the weekend pass $4.99. The yearly Party Pass
  ($39.99, first year $29.99) is off sale: `PASS_ON_SALE = false` in js/packs.js, `OFF_SALE` in supabase/functions/party
  (checkout refuses `pass_year`). Kept working in code and Stripe for anyone holding one, so it can return later with
  monthly new games. Nobody had paid for one (party.purchases, 13 Dec: one pack, one admin gift pass).
- **Held packs:** `SALE_DAYS` 30 → 0. A released pack goes on sale the day it comes out (there is no Pass-only window).
- **Pages:** pricing (Party Pass card → Weekend pass card; the bundle is "Best value" with $35.97 struck through), home
  ("On the way" text, button "See pricing"; "Pay once, keep it" → "Pay once, nothing renews", per the 6 Dec service
  promise), holiday, compare, FAQ (bundle vs weekend pass), terms (Party Pass paragraph and "stop renewing" removed,
  dated 13 Dec), account page (bundle and weekend pass; pass status names the kind of pass; "Receipts" unless a
  subscription), TV lock screen (no Party Pass row), admin gift-code label. Privacy page needed no change.
- **Checked:** all unit tests; test/shop-e2e.mjs (now also fails if the lock screen offers the Party Pass); pricing
  page at 1300 wide. **Not checked:** a real TV or phone; a real checkout.

## 14 Dec 2026 · Tom's flags 153–166 (13 Dec evening playtest)
- **Nice Try: typing the truth (153, Tom's design).** `act` records `tooTrue`/`truthHits`; the phone shows "That's the real
  answer" at once (the 4 s guess timer is gone), the TV plays crowd-ooh with a note, and a clock under `TRUTH_LOW` (15 s)
  goes back to 15 s, once per player per fact. REV bumped. Settles the 13 Dec tracker question: it was Nice Try.
- **Nice Try: reveal spoiled before the first card (154).** `beats()` stamped answers nobody picked first, on a bright
  board, with their writers. They now come after the truth. Test updated.
- **Nice Try: Last Call is three facts (155, Tom).** `LC.n` 5 → 3; how-to updated.
- **Odd Hand Out: Show the card (156, Tom).** GO holds until a player taps "Show the card" (`show`), up to 20 s
  (`TIMES.go` 23 s). Bots tap now and then. REV bumped.
- **Odd Hand Out: the getaway (157, Tom).** An uncaught odd one runs across the TV big, a searchlight misses them, then
  they peek in from the edge (`.fkesc`, plays once on `.beat-in`).
- **Name Jar (158, 159).** The giver's card is one size and Skip keeps its slot, so the buttons never move. Skip reads
  "Skip · back in the jar"; the one-word round tells the giver to skip once they've said their word.
- **Graph paper gone (160, Tom).** `art/bg-sketch2.jpg` is the crayon art with the grid taken out; the sketch look's
  pattern, title card and phone background lost their grid lines. Every game on the sketch look.
- **Sketch Telephone reveal (161, 162, Tom's design).** Anyone taps Next; shorter minimum waits. "Where did it go
  wrong" removed. Hearts only on a chain's last card. "Did it make it?" (✅/❌) on the last card; a majority yes pays
  `MADE_PTS` to everyone who worked on the chain, stamped as its own beat. Score = hearts + made it. Only the newest card
  animates (every card used to replay its entrance on each new card: the flash). REV bumped; test rewritten.
- **Sketch Sprint (163).** A burst with the finder's name and points when someone gets it (bigger for the first), high
  on the screen; the word stays hidden until the round ends (already so).
- **Crowd Pleaser (164, 165).** "A holiday everyone gets excited for…", plus ice cream flavor and crayon color prompts.
  `audio/sfx/stamp.mp3` was ~20 dB quieter than stamp-2/3 (the NOPE sound); boosted. No other sfx file is that quiet.
- **Stone Face: bluff bonus (166, Tom).** An uncalled lie pays claim × 100 plus `BLUFF` (100) per step between card and
  claim. REV bumped; test added.
- **Checked:** all unit tests; scripted browser tests for the changed games; phone shots at 390×844 for the changed
  games. **Not checked:** a real TV or phone; any sound. Flag pictures' TV half renders unstyled, so it was no help.

## 14 Dec 2026 · Carrying the 13–14 Dec fixes to other games (Tom: "should any of these changes carry over")
- **Quiet sounds (from flag 165).** Every sfx file and all 15,096 voice clips measured. Boosted: `splat` (Rock Paper
  Showdown's reveal, Silly Story) and `guess-clock` (Noise Complaint, a sound you have to hear to guess) by 11 dB,
  `noise-rimshot` (Noise Complaint) by 7 dB, `bed-night` (night ambience) by 10 dB to match its second take, which was
  ~15 dB louder. Voice clips are even (median −23 dB); the only silent one is a stray "m." fragment.
- **Number keypad (from flag 148).** Top of the List's eleven number lists (primes, squares, leap years…) open the
  number keypad. Phone-only change; no REV bump (an older TV just leaves the normal keyboard).
- **Card stays one size (from flag 158).** Picture Charades' actor card keeps room for three lines (words run up to 40
  letters), so the "Who guessed it?" buttons don't move from word to word.
- **Got-it burst (from flag 163).** Brain Teasers: a solver's name and points burst onto the TV, bigger for the first
  (with a cheer); never the answer. Same look as Sketch Sprint.
- **Looked at and not needed:** typing the truth (Doodle Bluff pays it on purpose and is shelved; no other game has a
  truth to type); unpicked-first reveal order (only Doodle Bluff's full-room pages, shelved); anyone taps Next (no other
  game has phones step through a replay); hold the clock while choosing (no other game picks a player against the clock);
  faces early (already shared); graph paper (already every sketch game); question order (ladder games already climb by level).
- **Checked:** all unit tests (tower.test.js failed once of 44 runs, a random-list flake, not this change);
  charades-e2e; phone shots at 390×844 for Picture Charades and Top of the List; Brain Teasers' TV burst in a browser.
  **Not checked:** a real TV or phone; any sound by ear (levels measured only).

## 14 Dec 2026 · Tom's flags 167–178 (14 Dec morning playtest)
- **Who Said That?: the last round has its own questions (167, Tom).** Two Truths & a Lie used to replay the two
  answers everyone had already seen, plus a lie. Now the first form asks only the two questions, and after the last
  guess a new step (`liewrite`, 100 s) asks three new questions: two truths, then a lie (`lqs`, `lieAns`). The TV lists
  them with the lie marked. REV bumped; test added.
- **Flicker Phrase: more time to solve (169).** `solveTime` is now 25 s plus a second a letter (was 20 s plus two
  thirds of a second): BACK TO THE DRAWING BOARD went from 34 s to 46 s. How-to updated.
- **Flicker Phrase: Final Glow (171, my reading of Tom's note).** Every letter but two lit itself, so waiting for ×1 was
  safe and the ×3/×2 choice meant nothing. A third of the letters (at least two) now never light (`darkLeft`), so waiting
  is still a guess. Test updated.
- **Bracket Battle: the bracket (173).** Bigger words on bigger cards (fixed sizes on the stage look), a pink edge on
  the left half and teal on the right, bolder lines, the live match glows gold, a 🏆 in the final's empty slot, and later
  rounds' columns a little wider (the small tree under a match cut answers off).
- **Brain Teasers: no side bets (175).** `twInit(..., { bets: false })`: a bet is a tap away from a typing race. Double
  down, Steal and Freeze stay.
- **Brain Teasers: points count down (177, Tom).** The TV shows "Worth 1,000" beside the clock, falling to 400, and the
  phone's Guess button reads "Guess for 870". Shared: `data-burn="lo,hi,span,plus"` with `burnPts`/`burnTick` in
  js/ui.js, ticked in place by the TV's one-second loop and the phone's time bar, so nothing redraws. The score uses the
  same spec.

## 14 Dec: repeat questions (Tom: "I've gotten some repeat questions")
- **Cause.** Games remembered what the TV had shown, but: (1) when a list ran low most games started it over with a
  full random shuffle, so something seen last game could come straight back (Who Said That? hit this after about 12
  games); (2) Noise Complaint showed two decoy situations per turn picked at random from the whole list, about 36 a
  game, never remembered, so situations repeated from the second game; (3) the Trivia Board Last Card only skipped the
  previous game's card (about 15 per level); (4) Picture Charades marked a guess at the first cards of the whole list as
  seen instead of the cards drawn; (5) the how-to sample round picked from the whole list, ignoring memory, so the real
  game could open on the same question; (6) the TV saved its memory only when a game started, so anything dealt during
  play was lost if the last game's state was; (7) Sketch Telephone ideas/bot prompts and Name Jar's top-up names were
  random draws with no memory.
- **Fix (shared).** `freshFirst`/`remember`/`nextOf` in js/games/cards.js: unseen first, then the longest ago, never
  a restart. `freshOrder` uses it. js/tv.js `seenPrev`/`rememberSeen`: memory saved at start and when a game is left,
  the sample round uses and adds to it, and games in `FRESH_FIRST` keep their whole list (1000).
- **Games changed:** Nice Try, Who Said That?, Flicker Phrase, Crowd Pleaser, Bracket Battle, Brain Teasers, Odd Hand
  Out, Noise Complaint, Picture Charades, Sketch Sprint, Hue Knew?, Name Jar, Sketch Telephone, Trivia Board (Last
  Card). Doodle Bluff, Pull It Off, Color Fetch, Top of the List and Haunted Quiz get it through `freshOrder`.
- **Thin lists (content is a separate job):** Noise Complaint 300 situations at about 54 shown a game with six
  players (about 5 games before any repeat); Sketch Telephone 90 ideas; Name Jar 50 top-up names; Who Said That? 71
  questions (about 14 games); Crowd Pleaser 79 (about 16); Trivia Last Card 45 across three levels.
- **Checked:** new test/fresh.test.js and all unit tests; e2e walk, intro, bluff, crowd, sketch, bowl, charades,
  whosaid, shade; a headless 15-game bot run per game counting repeats. Not checked: a real TV; the TV app and a
  browser on the same TV keep separate memories (unchanged).

## 14 Dec: moving to Cloudflare (Tom: make the repo private)
- **Why.** GitHub Pages on the free plan serves only public repos, and its terms don't cover a site that sells. The
  site moves to Cloudflare Pages (free, works from a private repo) and the recordings to Cloudflare R2, because Pages
  allows 20,000 files per site and audio/ alone is about 15,600.
- **Sounds.** Every sound file address now comes from `js/media.js` (`AUDIO`). With `R2 = ''` nothing changes: sounds
  load from this site, as before. Once the bucket is filled, set `R2` to `https://media.couchcommotion.com/`; local
  runs and `?local=1` keep using the files here. `sw.js` keeps files from media.couchcommotion.com like its own.
- **Bucket.** `.github/workflows/media.yml` copies audio/sfx and audio/voice (mp3 only, new or changed, never deletes)
  to the `couchcommotion-media` bucket after every push that changes them. Needs secrets R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY (Tom).
- **Site build.** Cloudflare Pages runs `bash tools/pages-build.sh` and publishes `dist/`: the repo minus .git, .github,
  node_modules, polish, tvapp and iosapp, and minus the recordings once `R2` is set. `_headers` sets the APK type.
- **Android test build.** /get and /getphone now download `get/couch-commotion.apk` from the site; the TV app workflow
  commits each test build there (it still updates the tv-test release too). Release downloads need a GitHub sign-in
  once the repo is private.
- **Checked:** all unit tests; the build script (16,446 files with sounds included). Not checked yet: anything on
  Cloudflare (account being set up).
## 14 Dec: 3D logo sting from Blender (on trial, Tom to approve)
- Tom: "let's try the logo first" (Blender for animation). `tools/sting/sting.py` builds the scene in Blender from
  script (the tipping couch from art/couch.svg as soft rounded 3D shapes, the name in Rubik 900, confetti, the
  tagline in Outfit) and renders it with Cycles; `tools/sting/encode.sh` puts the frames on the intro's backdrop and
  makes `art/intro/sting.mp4` (1080p30 H.264, 4.2 s, 0.7 MB, no sound: the page still plays audio/sfx/logo.mp3).
  Same timing as the drawn intro (couch lands at 0.57 s, name at 0.95/1.15 s, confetti 1.2 s, tagline 1.9 s).
  Needs `pip install bpy fonttools brotli` (Python 3.13) or Blender itself: `blender -b -P tools/sting/sting.py -- --out DIR`.
  Blender 5.3.1 is on Tom's Mac mini (Homebrew), with the M4 GPU visible to Cycles. In the cloud: ~10 s a frame on CPU.
- `logoIntro()` plays the clip only on admin-linked screens or with `?sting` (`?nosting` turns it off); everyone else
  keeps the drawn intro. If the clip can't play within the same 2.5 s wait, or errors, the drawn intro runs. sw.js now
  caches .mp4 under art/.
- Checked: unit tests; headless Chrome at 1280×720: the clip plays with `?sting`, a blocked clip falls back to the
  drawn intro, the default is unchanged. Not checked: a real TV (onn 4K Pro, Fire TV Stick), sound sync by ear.

## 14 Dec: onn frame-rate review (Tom: "see where framerates dropped to a bad level")
- **Data.** The onn box logged only on 9–10 Dec (291 rows); every session since (13–14 Dec flags) was the iPad. Worst
  onn steps, freezes (frames over 100 ms) a minute, after 52cb146 and with Smooth mode on: Tile Trail result 73, Nice
  Try reveal 39 (23 before the 10 Dec spotlight/slam reveal), Tile Trail play 32, Trivia Board pick 24, menu 20, Nice
  Try scores 13. Steps that sit still (over, write) were near 0. iPad: 60/120 fps nearly everywhere.
- **Cause 1: `:has()` on the page root.** `html:has(body.onstage)` and `body:has(.walkbar) …` made every DOM change
  anywhere re-check style for the whole page. Now `html.onstage` (set with body's) and `body.walking` (set when the
  walk-through bar is added, cleared where it is removed).
- **Cause 2: faces re-fit the stage.** keepFitted's load listener re-fitted the stage (a full layout) whenever any
  picture loaded; every redraw and every Word Wall card puts face images (`img.av`) back. Faces have fixed-size boxes,
  so their loads are now ignored; real height changes still go through the ResizeObserver.
- **Measured** (tools/frametrace.mjs, CPU slowed 10×, Smooth mode, before → after): Nice Try reveal 37–46 → 55 fps,
  18 → 3 frames over 50 ms; Tile Trail result 50 → 56 fps, tasks over 100 ms 6 → 0; Trivia Board pick 8 → 0 slow
  frames; menu walk 45 → 55 fps, tasks over 100 ms 8 → 1.
- **Checked:** all unit tests; walk, intro, fit, grid and bluff e2e. **Not checked:** the real onn box (a desktop
  can't copy its graphics chip; paint-heavy frames like the reveal spotlight are untested there).
## 14 Dec: rendered winner celebration from Blender (on trial, Tom to approve)
- Tom said yes to one pre-rendered celebration, the end-of-game winner moment, judged on the onn box next to the logo
  sting before any more are made. `tools/celeb/winner.py` builds it in Blender from script: spotlights swing in from the
  top corners and cross on first place, gold rays open behind the winner with a soft halo, confetti cannons fire from
  the bottom corners (the sting's chips) and fireworks pop in the top corners. The middle stays clear for the live
  podium, names and avatars; the last frame is calm and the video stops on it. Rendered over the ceremony's own
  gradient; `tools/celeb/encode.sh` makes `art/celeb/winner.mp4` (1080p30 H.264, 7 s, 2.3 MB, no sound).
  Blender 5.3.1 on the Mac mini crashed in Metal's background kernel build after 15 frames; the script now turns
  kernel optimisation off (`--gpu`). About 6 s a frame on the M4 GPU at 20 samples.
- `ceremony()` → `winClip(el)`: admin-linked screens or `?celeb` only (`?noceleb` off). The game's own winners' backdrop
  shows while third and second rise; the clip fades in over it as first place rises and replaces the live finale
  (fireworks/disco/balloons/streamers/confetti) and the spotlight. If it isn't ready by then or fails, the live finale
  runs. The winner's pulsing glow is off over the clip. Team and Vs. the TV endings are unchanged.
- This is a looks change, not a frame-rate fix: the onn box's podium already ran without freezes (frame-rate review,
  14 Dec). Not measured on the box.
- Checked: unit tests; headless Chrome 1920×1080 with bots in Trivia: the clip plays (`vidon`, playing at 3.1 s), the
  podium sits clear of the effects; with the clip missing the live finale runs. Not checked: a real TV, sound by ear,
  ties and "nobody scored" endings with the clip (they play it too, as they played the live finale).
## 14 Dec: seven test clips and a clip test on admin TVs (Tom: "try one of each to gauge performance")
- `tools/clips/scenes.py` (helpers in `tools/clips/kit.py`) builds seven short clips in Blender from script, same family
  as the logo sting and winner celebration: countdown (3, 2, 1, GO!), Time's up (ringing alarm clock), twist (gift box
  pops, rays open), show round card (marquee frame with chasing bulbs), night falls (village at sunset to moonrise, flat
  illustration), prize machine (turns, shakes, drops a capsule that bursts), screensaver (the couch drifting, 8 s loop).
  `tools/clips/encode.sh` → `art/clips/<id>.mp4` (1080p30 H.264, 0.1–0.4 MB each, 2 MB in all). About 4–6 s a frame on
  the M4 GPU at 12 samples; fonts need `fonttools brotli` (converted once into /tmp/clip-fonts).
- None of them is wired into a game yet. `js/cliplab.js`: Settings → 🎬 Clip test (admin-linked screens or `?cliplab`)
  plays each clip plus the logo sting and winner celebration, with the kind of live text the real moment would draw on
  top, and shows a table: frames a second, slowest second, freezes, video frames dropped, load time. Results go to
  the counts as `cliplab` events (clip, numbers, box model) and the frame-rate log counts it under game `cliplab`.
- Checked: unit tests; headless Chrome 1920×1080: every clip loads and plays, the table shows (numbers there mean
  nothing: Blender was rendering at the same time). Not checked: a real TV.

## 15 Dec: 3D logo didn't play on the onn box (Tom's video)
- **What Tom saw:** at launch a big grey play button for about a second, then the old drawn intro. So the clip never
  played: the code waited for the box to say it had the whole clip ("can play through") and gave up after 2.5 s; the
  onn box at launch (3 fps while the page boots) never got there in time. The grey button is Android WebView's
  default poster for a video with no frame yet.
- **Fix:** the clip starts playing at once (its first moments are the empty backdrop) and stays hidden until frames
  actually move; the sound starts with them. If it isn't moving within 3 s, or fails, the drawn intro runs as before.
  A transparent poster on every clip (logo, winner celebration, clip test) so the grey play button never shows.
- **Checked:** unit tests, intro e2e, headless Chrome with the default autoplay rules: plays, plays with a 1.8 s slow
  load, a blocked clip falls back, the default screen keeps the drawn intro. Not checked: the onn box itself.

## 15 Dec: onn 4K Pro first game after the frame-rate fix
- **Tonight's rows** (new box "onn. Streaming Device 4K pro", one Tile Trail game, Smooth mode on): play 20 freezes a
  minute (32 on the older onn on 10 Dec), result 81 (73), menu 55 (the logo clip's failed start is in it). One game
  on a different box: a hint, not a verdict.
- **The end step never logged.** The meter's last bucket went to track()'s 1.5 s timer when the TV app was sent to the
  background; WebView timers stop there, so it was lost. `flushNow()` in js/track.js sends at once (beacon) when the
  page is hidden.
- **Celebration rows.** While the winner ceremony is up the step is logged as `celebration`, or `celebration clip`
  when the rendered winner clip plays (`.ceremony.vidon`), instead of folding into the game's `over`.
- **Word Wall in Smooth mode.** Stacks stay their own layers (`will-change`), lit tiles switch at once (no half-second
  gradient animation), ×2 cards lose the blurred glow, chips change without transitions. Main-thread numbers on a
  slowed desktop are unchanged; the point is paint work on the box's graphics chip. Not confirmed on the box.
- **Checked:** all unit tests, grid e2e, frametrace grid result. **Not checked:** the real onn.

## 15 Dec 2026 · Menu moves are silent
- **No sound when moving around the main menu** (Tom, 15 Dec, on the onn with the remote: "On the main menu I thought
  we got rid of sounds when scrolling"). Moving the highlight along or between the game rows played a `pop`. Only mouse
  hover had been made silent earlier (Nov); the remote's sound was kept on purpose on 10 Dec ("The tick sound per move
  stays"), so this was not a regression. Now silent for remote, keyboard and mouse. Still making sound on the menu:
  lobby music (if Music is on), a sound when a player joins, and the sounds when a game is chosen and starts.
- **Checked:** all unit tests, remote-e2e; in a local browser, six arrow presses on the launcher started no sounds
  (two before the change). **Not checked:** the onn (can't hear it from here).
## 15 Dec: Clip test scoring fixed, and videos let go of their decoder
- Tom ran Clip test on the onn 4K Pro twice: it looked smooth, but run 1 failed 8 of 9 clips and run 2 failed Time's up
  and could not load the logo sting and winner clips. Causes: (1) the pass rule failed a clip for any page freeze, and
  every clip had one in the moment it started; (2) a video taken off the page kept its hardware decoder until garbage
  collection, and the box ran out on the 17th and 18th video of the second run. The same leak would have hit the
  winner clip after enough games in one night (it would have fallen back to the live finale).
- `freeVideo()` in js/tv.js lets go of the decoder when the logo sting ends and when the podium closes; the clip test
  does the same after each clip and shows the browser's error code if one fails to load.
- Scoring: the first half second is a start hitch (shown, not failed); video frames dropped while starting are shown
  apart. A clip passes with at most 3% of video frames dropped, no page freeze after the start, at least 50 frames a
  second and no second under 40. The screensaver now loops for real instead of jumping back to the start.
- On run 2's saved numbers under the new rule: countdown, twist, round card, night falls, prize, screensaver pass;
  Time's up dropped 3 of 84 (needs a re-run to see if they were at the start). Logo sting run 1: 45 fps and 3 freezes
  but 0 video frames dropped (the page stuttered, the video didn't); run 2 didn't load (the decoder leak).
- Checked: unit tests; headless Chrome, two runs back to back: all 18 load and play. Not checked: the onn box.
## 16 Dec: Clip test, third onn run
- Run 3 on the onn 4K Pro after the decoder fix: all nine loaded in 0.2–0.3 s and the video dropped 0 frames on every
  clip, but seven failed on one page freeze about 0.9 s in (Countdown at 2.1 s, screensaver also at 11.5 s). The 0.9 s
  matches the last clip's teardown and its numbers being sent (track flushes 1.5 s after a call). Now: 1.5 s between
  clips and the numbers are sent once at the end. Pass rule: video drops ≤3%, page ≥50 frames a second, at most one
  page freeze per 8 s of clip (the video plays on its own layer; a short page freeze only shows if live text on top
  is moving then). Under that rule run 3 passes all nine. Not checked on the box yet.

## 16 Dec: onn 4K Pro replay (Tile Trail + Nice Try)
- **Rows** (freezes a minute, Smooth mode on): Tile Trail result 78 and 90 (81 on 15 Dec): the Smooth-mode wall trims
  did not help. Tile Trail play 24. Nice Try reveal 50 and 44, scores 38 and 20. Celebration, live part before the
  clip: 27 fps, 96 a minute (3 s); rendered winner clip under the podium: 37 fps, 0 freezes; clip test page: winner
  clip 59 fps. Idle menu 60 fps, 0 freezes. Steps that build many new elements freeze; video and still screens don't.
- **Lost rows.** The last two minutes of Nice Try (final, over, celebration) never arrived: the TV app pauses its
  WebView timers in onPause, so the hidden-page send of 15 Dec did not get out. Now each step is sent as soon as the
  screen moves on, and the app's pause hook (`partyHush`, js/sfx.js) sends first (`window.__fpsFlush`).
- **Tom's pick (16 Dec): fewer, bigger drops on slow boxes.** Smooth mode only (`body.lite`): the Word Wall merges
  cards of one column into batches of 2–4 s (same total time, so phone ticks still line up), and Nice Try's reveal lands
  an answer's pickers together (no per-face stagger). Fast screens unchanged. Checked: unit tests, grid and bluff e2e,
  pictures of both steps in Smooth mode. Not checked: the real onn.
- **16 Dec evening replay:** Tile Trail result 41 and 39 freezes a minute (78–90 the night before): the column batches
  helped. Nice Try reveal 50 (50 and 44): landing faces together did not. Celebration before the clip: 152 a minute
  for 3 s; winner clip 37–43 fps, no freezes.
- **Nice Try spotlight in Smooth mode:** the 96% dark surround was a 200vmax box-shadow on the card that zooms in, so
  every spotlight scaled a screen-sized layer. In `body.lite` the card has no shadow and a plain `.ybdim` layer
  (same colour, opacity fade only, z-index 6 before the card) sits behind it. Same look. Desktop trace shows no
  difference (it can't copy the box's graphics chip). Checked: unit tests, bluff e2e, picture.
- **Nice Try replay after the spotlight layer:** reveal 38 freezes a minute (50 before), Last Call reveal 52, scores 26,
  celebration before the clip 100. Better, not fixed.
- **Tom (16 Dec): yes to simpler motion on slow boxes and an early winner clip.** Smooth mode only:
  `tameZooms` in js/smooth.js rewrites every keyframe that starts at scale 1.6 or more to start at 1.1 (faces, stamps,
  spotlight cards, in every game), and puts the originals back when Smooth mode is off. The winner clip (`winClip`)
  starts on `canplay` instead of when first place rises, covering the podium build; podium faces stop bobbing.
  Checked: unit tests, bluff e2e, keyframes before/after in a browser, a Tile Trail celebration (clip running from
  0.0 s). Not checked: the real onn.
## 16 Dec: three rendered clips in the games, on trial (admin-linked screens, ?clips)
- After the onn box passed the clip test, `momentClip()` in js/tv.js plays three clips over the game: the 3, 2, 1, GO!
  countdown when the host finishes explaining a game (phones keep waiting until GO), the ringing alarm clock when a
  timer runs out (with the existing "time's up" line), and the marquee card for the final round with the game's name,
  "Final round!" and the points multiplier drawn live inside. The game's clock stands still while a clip covers the
  screen. If a clip isn't ready within 0.9 s it's skipped and today's version runs as before. `?noclips` turns them off;
  calm mode and reduced motion skip them. Customers see nothing new.
- Checked: unit tests; headless Chrome with bots: Trivia played the countdown and Time's up, Quick Draw the countdown and
  the final-round card. Not checked: the onn box, how it feels in a real game night.
- Later on 16 Dec (Tom picked "also render new shared moments"): on the same trial screens the twist box opens for
  tonight's twist, the sun sets on the village when Werewolf's night begins, the prize machine plays when a capsule
  is won (prize drawn live), and the drifting-couch screensaver starts after 5 minutes idle on the menu or lobby
  (any press or phone ends it; `?saver=<s>`). Two new clips (tools/clips/scenes.py): `roundintro` (ribbons sweep,
  a gold plate lands; a round's title card is drawn on it live; the final round uses the marquee instead) and
  `standings` (a backdrop behind the standings rows). Both are in Clip test for an onn run. Clips start on `canplay`.
  Checked: headless Chrome with bots (Quick Draw: round intros, countdown, final card, standings; Werewolf: night
  falls); Clip test headless, all 11 at 60. Not checked: the onn box.

## 16 Dec: Flags 179–182 (Nice Try, onn 4K Pro)
- **179 "I don't like the lines on cards for this one":** Nice Try's cards are plain now. Gone: the ruled lines on the
  reveal spotlight card, the red margin line on the pinned answer cards, and the thick red/green top stripes on the
  reveal board, the spotlight and the phone's answer buttons. The red/green tag ("Lie by…", "The truth") and the
  truth's green glow still say which is which. Trivia Board's lined index cards are unchanged.
- **180 polar bear skin "many times":** the same fact was in Nice Try, Real or Rubbish and Trivia. Kept only in
  Trivia (hard). Cause found: about 25 Nice Try facts also appear in Real or Rubbish (and a few in Trivia), and each
  game remembers only its own. Not fixed tonight; see the flags doc.
- **181 pistol shrimp "flash of ____" was too easy to guess:** moved out of Nice Try into Real or Rubbish as a true
  statement (Tom's suggestion), in the polar bear's place.
- **182 Slinky "working on ____ for ships" pointed at springs:** rewritten: the Slinky got its name from the
  inventor's wife (Betty James found the word in a dictionary).
- Checked: all unit tests, bluff e2e, phoneshots for bluff at 390×844 (pick, reveal, scores). Not checked: the onn, a real phone.

## 16 Dec: No fact shared between Nice Try, Real or Rubbish and Trivia
- Cause behind flag 180: 38 Real or Rubbish statements were the same facts as Nice Try's (octopus hearts and blood,
  Venus day, ostrich eye, flamingos, honey, Eiffel Tower in summer, Australia and the Moon, and more), and 9 Trivia
  questions matched Nice Try facts. Each game remembers only what it showed, so a family playing both saw repeats.
- Real or Rubbish: those 38 swapped in place for new facts (35 true, 3 false, so the true/false mix is unchanged).
  Trivia: 9 questions swapped for new ones at the same level and category (octopus hearts, Scotland's unicorn,
  philtrum, octothorpe, fear of 13, hummingbird, Antarctica desert, Venus day, koala fingerprints). Nice Try unchanged.
- Checked: a word-overlap script finds no remaining shared fact (the hits left are different facts); all unit tests.
- **Fact check of the 47 new facts (same night):** each Real or Rubbish fact and Trivia question looked up. One was
  wrong and is replaced: "Russia is bigger than the whole surface of Pluto" is false with New Horizons' measured size
  (Pluto about 17.7 million square km, Russia 17.1 million); now "The oldest known living tree is more than 4,000
  years old" (bristlecone pine, about 4,800). One note corrected: a Mars day is about 24 h 40 min (was 24 h 37 min,
  the star-day figure). The rest hold up (Amazon has no bridge across the main river; Baikal about 22–23% of fresh
  surface water; Saturn 274 moons since March 2025; Netherlands about 23 million bikes; etc.).
## 16 Dec: clips fit any window; menu background and screen wipes on trial
- Tom saw Time's up run off the screen in a desktop browser window. Moment clips now sit in one 16:9 frame
  (`.momframe`) that fits inside any window, with their live text sized to that frame (cq units); the rest is dark.
  Checked at 1920×1080, 1280×950 and 900×900. Clip test shows clips whole too.
- Two new clips (tools/clips/scenes.py), on the same trial screens: `lounge`, soft lights drifting in a seamless 10 s
  loop behind the menu and lobby (replaces the drifting CSS shapes there, lets go of its video when a game starts,
  pauses under the screensaver; skipped in Smooth mode), and `wipe`, a band of colours that slides across slanted at
  each step change that has no title card; the new step is drawn while it covers (render waits 0.32 s). Both in
  Clip test. Checked: headless Chrome with bots in Trivia (wipes at every step, background off during the game),
  Clip test headless at 60. Not checked: the onn box.
## 16 Dec: right and wrong answer stings on trial (admin-linked screens, ?clips)
- Two clips rendered on black (tools/clips/scenes.py `right`, `wrong`) and laid over the game with mix-blend-mode:
  screen, so black is see-through and the reveal stays readable (`fxClip` in js/tv.js). `right`: confetti cannons,
  sparkle bursts, a flash of rays; `wrong`: the screen's edges pulse red twice. They play on each judged answer card
  (callouts with ok true/false, with the ding or buzzer), a cue's red buzzer flash, a cue with the 'lose' sound, and a
  cue's confetti (not Game Over) in place of the drawn confetti and streamers. One at a time. Both in Clip test, shown
  over a sample answer.
- Checked: headless Chrome with bots in Fib (1 right, 10 wrong stings), Clip test headless at 60, unit tests.
  Not checked: the onn box.
## 16 Dec: game title cards on trial (admin-linked screens, ?clips)
- 23 games (the three launch packs plus Fill in the Funny, ducks, Quick Draw, potato, Fib) have a rendered opening card
  (tools/clips/scenes.py `gametitle --art art/<id>-art.jpg`, art/clips/title/<id>.mp4, 9 MB in all, each loaded only
  when its game starts): the game's painted picture on a gold-framed card tumbles in, lands with rays and confetti and
  lifts away. The card's title and line are drawn live under it; if the clip can't play the drawn card shows as before.
  Bluff's card is in Clip test. Checked: headless Chrome with bots (Quick Draw), unit tests. Not checked: the onn box.
## 16 Dec: menu opening stalls on the onn; Clip test results not saved
- onn rows at 13:38 and 13:39 UTC: the menu step logged 28-30 fps with a worst second of 2-5 fps, only in the few
  seconds after a game or the Clip test ended. Cause: the menu is rebuilt on entry (lobby, preview game, join code).
  The join code's QR was redrawn on every lobby render (147 ms at 10x slowdown); it is now cached (`qr` in js/tv.js).
  The Smooth-mode zoom taming (5fad5a07) walked every stylesheet rule at load (~330 ms at 10x); it now reads the
  stylesheet text once and injects one `<style id="cc-tame">` with the tamed keyframes (`tameZooms` in js/smooth.js),
  ~30 ms at 10x.
- The Clip test's `cliplab` events were dropped by party-ops (not in KINDS). Added; deployed as party-ops v6.
- Checked: unit tests, e2e, joining-e2e, grid-e2e, a headless load profile at 10x slowdown, keyframes tamed in Smooth
  mode and untouched without it. Not checked: the onn box.
## 16 Dec: onn "buttery smooth" pass (Tom: fine with a new TV app, lower resolution, new layouts)
- TV app 1.0.26 (test build, couchcommotion.com/get): the page can ask for a smaller drawing (`CouchTV.renderScale`).
  In Smooth mode the app paints 720 lines and the TV stretches them (2.25x fewer pixels on a 1080 screen); the page
  keeps its usual 960x540 layout through the viewport tag (wide viewport on while scaled). `?rs=1|1.5|2` sets it by
  hand on a screen and is remembered (`?rs=auto` goes back). 1.0.25 is skipped by the page (no layout keeping).
  Frame-rate rows now carry `px` (the page's pixel size) and `rs` (the drawing scale) to compare.
- Nice Try reveal: the board was rebuilt at every stamp and every heart (the view changes for the characters' faces).
  New optional game hook `keepTV(v, el)`: bluff patches the heart counts and keeps the board. Slowed local trace
  (10x, Smooth mode): stalls over 100 ms 8 -> 1.
- Tile Trail results wall, Smooth mode: no fade mask on the columns (each was drawn off-screen and blended back while its
  stack slid), columns lay out on their own (`contain:content`), and columns follow their newest card through a
  ResizeObserver instead of measuring the wall after each batch. Faces dropped in by games (`cc-faces`) are copied
  from a per-player template instead of parsed again.
- Celebration: the early winner clip in Smooth mode (5fad5a07) is undone: it measured worse on the onn (12 freezes in
  16 s, worst second 3 fps, against 4-11 before).
- `tools/frametrace.mjs`: `PROFILE=1` also lists script time by function.
- Checked: unit tests, e2e, grid-e2e, bluff-e2e, the page at a reduced drawing in phone emulation (960x540 layout,
  1280x720 pixels). Not checked: the onn box, and the new app on any real device.
## 16 Dec: reduced drawing pulled back (test app 1.0.26 froze on the onn)
- On Tom's onn, 1.0.26 stuck on "Connecting…" with an empty menu once Smooth mode shrank the drawing (the web view in a
  scaled hardware layer stopped showing new frames; not seen in emulation). The page no longer asks for it (needs an
  app reporting v>=3, none does), and the app's screen code is back to 1.0.24's (test build 1.0.28). The idea stays
  open; it needs a way that works with the web view, tried on the real box first.
## 16 Dec: measured on the real onn (TV helper back), coins and score count-up
- TV helper: macOS Local Network privacy blocks Homebrew's adb from the LAN (node and nc are allowed). `.tvbridge/relay.mjs`
  relays 127.0.0.1:15555 to the TV's 192.168.86.29:5555; helper actions `relay` (start it and connect), `net`,
  `adbreset`. Box: onn Streaming Device 4K pro, 1920x1080 window, page 960x540 at dpr 2.
- Probe on the box (website demo of Nice Try, Smooth mode, frames over 50/100 ms): before today's fixes reveal 49 fps
  92/22 in 73 s, scores 45 fps 63/19 in 36 s. After coins (378007eb) and count-up (edd0815c): reveal 49.5 fps 95/17 in
  79 s, scores 49 fps 47/13. Tile Trail results wall traced: 2 frames over 40 ms in 15 s.
- Real-box trace causes: a score step's coins (each a WAAPI animation removing itself) and the score chips' "+N" tags
  removed and rebuilt 20x a second during the count-up restyled the row almost every frame for ~2 s (style ~0.6 ms per
  element on the box). Smooth mode: coins become a catch + ding; tags kept; count-up 5 steps a second.
- Reduced drawing (app 1.0.26 bridge, applied by hand): drew and updated fine on the box, mid-game and at start;
  reveal frames over 50 ms 76 -> 54 a minute. Tom's freeze at 16:18 is not explained; it stays off.
- Still slow on the box: each step change (full rebuild, 450-750 elements) costs 0.2-0.6 s; spotlight cards paint
  40-140 ms as they appear; Tile Trail's word check at the start of play ~0.2 s.
## 16 Dec: step changes and faces in Smooth mode
- `stageFit` (js/ui.js): each design width tried is a full restyle + layout (0.2 s+ on the onn), three at every step
  change. Smooth mode remembers the width a game's step got (game|phase) and reuses it in later rounds; --vw/--vh are
  only written when they change.
- Faces (js/avatars.js): the clay filter (blur, diffuse lighting, fractal noise) made every face expensive to draw at
  each new size or mood. On TV screens in Smooth mode each avatar is baked once per mood into a 264x280 PNG (blob URL)
  in the background; `avatarUrl` hands it out once ready. Looks the same (checked side by side). `feel` no longer
  re-sets an unchanged face src.
- Checked: unit tests, e2e, bluff-e2e, a side-by-side picture of baked and live faces.
- Measured on Tom's onn 4K Pro (Nice Try demo with bots, Smooth mode, 150 s): reveal 49.5 -> 54.6 fps, frames over
  100 ms 13 -> 6 a minute; scores 49.3 -> 54.0 fps, 7 a minute. Write and pick 53-54 fps, 12-13 a minute.
## 16 Dec: the celebration's first seconds (onn: 5 freezes in its first 4 s in Tom's Tile Trail game)
- The game under a full-screen celebration (winners, team and co-op endings) is no longer drawn once the celebration
  has faded in (`body.cerfull #app{visibility:hidden}`); it comes back as the celebration starts to fade out.
- The winners' backdrop picture is decoded during the game (first step of each game), and the winner clip is fetched
  ahead on screens that play it, instead of both starting as the celebration opens.
- Checked: unit tests, e2e (the game is hidden during the celebration and back after).
- Measured on Tom's onn (Rock Paper Scissors demo with bots, Smooth mode, winner clip on), game hidden vs drawn:
  podium build 58 vs 56.5 fps, no freezes either way; clip 55.5 fps with 1 frame over 100 ms in 12.8 s vs 52.8 fps
  with 3 in 8.2 s. Tom's own game before the fix: 5 freezes in the first 4 s, clip 34 fps (one game each, small samples).
- Found: when the onn's screen sleeps, the test app's page stops (hidden; timers paused, a fresh page sits on
  "Connecting…"). Waking the box and relaunching brings it back.
## 16 Dec: Tile Trail word check
- `allWords` (js/games/grid.js) walked all 42,700 words for every board (up to 13 boards as a round starts). It now
  walks the board's paths and stops when no word starts with the letters so far (binary search in the sorted list):
  1.2 ms against 14.5 ms a board on desktop, same words (checked on 60 random boards). The last board is no longer
  checked twice.
- Checked: unit tests, grid-e2e.
## 16 Dec: TV cold start
- tv.html now lists every module js/tv.js imports as `<link rel=modulepreload>` (written by `node tools/gamelist.mjs`
  via tools/tvgraph.mjs; extras.test.js fails if the list is stale), so the browser asks for all 105 files at once
  instead of discovering them three imports deep.
- Desktop, slowed 6x with 150 ms network delay: 6.1 s to the menu without, 5.6-6.0 s with. Small; with the CPU slowed
  but no network delay the menu is up in 1.6 s, so on a slow connection the time is in the downloads (2.9 MB of code,
  106 files, rechecked after 10 minutes). Not measured on the onn yet (Tom: TV not free).
- Checked: unit tests, e2e.

## 16 Dec: Bracket Battle clips (admin-linked TVs only, on trial)
- Three Blender clips (tools/clips/scenes.py): `arena` (8 s loop of sweeping spotlights, 348K) plays behind the whole
  game in place of the menu background; `versus` (1.8 s) opens every match, the two answers drawn live on its panels and
  the stage's name above on a stage's first match; `bkchamp` (3.5 s) raises a trophy, the champion and author drawn live
  under it. All three are in Clip test. The drawn cards stay as the fallback when clips are off or don't start.
- The background loop pauses while a moment clip plays (one video at a time); points that rise off the screen wait for
  a moment clip to clear (the champion's +500 rose over the trophy).
- Checked: a bot game at 1920×1080 in desktop Chrome (20 versus slams, the champion clip, the arena behind the bracket,
  no errors). Not checked: the onn, sound.
## 16 Dec: flash before the final results (Tom)
- Filmed on the onn (Rock Paper Showdown demo): the game's own end screen ("Ava wins!", Play again) showed for ~0.4 s
  between the last reveal and the winners' ceremony. `body.endwait` now hides #app as well as #endscreen until the
  ceremony is up, and the "Final scores" count-up hides the game under it like the ceremony does (`coverUp`).
- Checked on desktop (rps demo, sampled every 40 ms from game over): end screen uncovered at 0-400 ms before, never
  after. Unit tests, e2e.
- Same filming: a screen change on the onn now costs ~0.1 s (traced Nice Try: tick + render ~90 ms; stageFit,
  decorate, fitWords the largest parts). Cold start timed on the onn: page response 0.5 s, all code in at ~2.6-4 s
  (every code file is rechecked with the server through sw.js on each start), menu at 4.0 s, "connected" at 6.4 s.

## 16 Dec: more clips on trial (admin-linked TVs only): Nice Try, Tile Trail, Werewolf
- Spots picked from the onn's frame-rate logs (Tom: "Yeah" to ten spots, admin TVs only, measure on the onn after).
- Nice Try: each spotlight's stamp (A LIE!, TOTAL WHOPPER!, THE TRUTH!) is a short Blender clip of a rubber block
  inking the label (art/clips/stamp/, 23-44K each, multiplied onto the paper label; bluff.js `stampClips`). The game
  plays over `noir`, an 8 s loop of its own office picture with rain on the window, the candle and smoke moving; the loop
  rests on its frame while stamps play (`BG_REST` in tv.js).
- Tile Trail: `tiles`, an 8 s loop of soft letter bubbles, behind the game; each grid opens with `newgrid` (2 s): sixteen
  bubbles drop into a 4x4 and scatter, the round's title drawn under them (`ROUND_CLIP`).
- Werewolf: the morning opens with `sunrise` (nightfall backwards) with the morning's card drawn live, and night and
  morning no longer also show the drawn title card on clip screens.
- `body.clipson` marks a screen that plays clips; all new clips are in Clip test.
- Checked: bot games in desktop Chrome at 1920×1080 (stamps land on the label, new grid and sunrise play with their
  words, no errors), unit tests. Not checked: the onn, sound.
## 17 Dec: Crowded Floe (new game, admin-linked TVs only; built as Thin Ice, id `thinice`)
- Renamed the same evening (Tom picked): THIN ICE is a registered US mark for tabletop and parlor games (Reg. 6251497).
  Name on the TV, phones, box and host intro changed; no line had been recorded.
- `js/games/thinice.js`, `css/thinice.css` (its own stylesheet, loaded by the game module), box and backdrop drawn in
  code (`art/thinice-art.svg` -> jpg, `art/thinice-bg.svg`). In the held `newkinds` pack (`lab: true`: no server item,
  left off the website's pack and game lists in site/site.js), so only admin-linked screens show it.
- Rules: 3 to 12 players, 8 rounds (6 on Short). Five floes worth 100/200/300/500/800, each with a weight limit of 1
  to 4; limits add up to about one place per skater. Everyone picks one in secret (15 s). Over the limit: the floe
  cracks and everyone on it scores nothing. Rounds add a gold floe (double if alone on it), a melted floe (four left),
  a tight squeeze (one place fewer than skaters, rooms of 6+), and the last jump pays double. No twists, no audience.
- Rule 29: five floes scattered on a pond, everyone at once. Never a path, a bridge or a left-or-right choice.
- Reveal: floes cheapest first, skaters land, then the floe holds (+points) or cracks; scores and the host wait for
  the last floe. The reveal keeps its own time across redraws (`data-owntime`; the shared redraw otherwise finished
  its delayed steps at once).
- Smoothness: still pictures; one-shot transforms only. tools/perf.mjs (8 players, 6x slowdown): result 60 fps, jump
  56 fps (Rock Paper Showdown on the same run: 57 and 54).
- Checked: thinice.test.js (400 bot games at every room size, a hand-built round), all unit tests, thinice-e2e, e2e,
  play-throughs with 3, 9 and 12 players in desktop Chrome, phoneshots at 390x844. Not checked: a real phone, the onn,
  sound. test/gofish.test.js failed once in the full run ("stuck") and passed three reruns; not touched here.
- Open: 23 host lines are silent until recorded; two sound rows added to audio/SFX.md (ice-crack, ice-splash; a
  splat/thud stands in). The box is a code drawing, not a painting. A Blender crack clip could replace the drawn crack.

## 17 Dec: The Cookie Jar (new game, admin-linked TVs only)
- New game `cookiejar` (3 to 12 players, about 10 minutes) in the held "New Kinds" pack (`lab: true`: not sold, not on the
  payment server, shows only on admin-linked screens). One shared jar: the room talks for 30 s and each phone can make a
  public promise; then everyone secretly takes 0 to 10. The TV counts the takes one player at a time in shuffled order.
  Within the jar: everyone keeps theirs (100 a cookie). Over: the jar smashes, nobody scores. Leftovers go into the next
  jar, one jar a game is a mystery (a range, opened after the count), the last jar counts double. 6 jars (4 short, 8 long).
- Our own format: a whole-room common pot (the old "shared pot" puzzle). Minimum three players and no two-player
  share-or-take ending, on purpose (16 Dec avoid list). No twists: every take is secret, so steals and bets don't fit.
- Its own stylesheet (`css/cookiejar.css`, loaded by the game module) with its colours and a drawn pantry backdrop
  (`art/cookiejar-art.jpg`); drawn box cover. The jar is one SVG, one element a cookie; the only motion is the count
  and a one-second smash. A game can now export `moments(v)` for character reactions (js/tv.js falls back to it).
- Bots promise about an even share and mostly keep it (about one jar in three smashes). Audience guesses "survives or
  smashes". Host lines are on the recording list (65 rows for this game) and NOT recorded yet: the host is silent on them.
- No glass-smash sound exists: the smash uses the shared boom and groan.
- Checked: unit tests (test/cookiejar.test.js, 400 bot games), a three-phone browser test (test/cookiejar-e2e.mjs), whole
  bot games at 5, 7, 10 and 12 players in desktop Chrome at TV-app size, phone pictures at 390×844 (no scrolling, pad
  buttons 52 px). Not checked: a real TV, a real phone, sound, tools/perf.mjs, the mystery jar's opening by eye.
## 16 Dec: Bracket Battle bracket in the arena look (admin-linked TVs only, on trial; Tom: "Ok")
- When the arena clip plays behind Bracket Battle, the bracket's answer plates (navy with a teal or coral cap, gold for
  the champion and the newest winner), the face-off panels, the VS and the cup are rendered stills from Blender
  (tools/clips/pieces.py, art/bracket/*.webp, 42K in all) laid on with border-image; lines are lilac, the winning path
  gold. Nothing in it animates. Other screens keep the drawn look.
- Checked: before/after screenshots at 1920×1080 in desktop Chrome, unit tests. Not checked: the onn.
## 17 Dec: Heckle Row (new game, built as "Knockout Night"; admin-linked TVs only, in the held "New Kinds" lab pack)
- Name: "Knockout Night" was the working name. A quick web search (17 Dec, not a legal search) found KNOCKOUT crowded in
  games (several registered KNOCKOUT marks, a well-known video game with the word, a boxing event called "Knockout
  Night at the D"), and nothing for "Heckle Row". The id and file names stay `knockout`.
- `js/games/knockout.js` (rules, TV, phone) and `js/games/knockout-play.js` (nine phone challenges, each timed on the
  phone itself: Blind Count, Gold Stop, Odd One Out, Steady Hand, Flash Grid, Quick Count, In Order, Star Snatch, Fill
  Line). 3 to 12 players. After each stage the bottom one (two from six up) is knocked out and becomes a Heckler: still
  plays every challenge (+50 for beating the lowest survivor), bets on who goes next (+150), and once a game drops a
  hazard (Wobble, Shrink, Smudge) on a survivor's phone. Last two: best-of-three duel, winner takes the jar.
  Lobby option Partner Pick: secret picks, pairs share a score, only mutual picks are ever shown.
- The game loads its own `css/knockout.css` (kept out of app.css). Backdrop `art/knockout-bg.svg` and the box emblem
  are drawn in code. One design width on the TV (`--stage-w:1500`), results land on the line-up's seats in beats.
- Shared: `js/tv.js` reads a game's own `moments(v)` when MOMENTS has no entry, and a moment row may carry a delay
  (4th item, ms). `js/packs.js`: held pack `newkinds` with `lab: true` (never on sale, not in the server's items;
  test/release.test.js skips lab packs in that one check).
- Our own format (DESIGN rule 29): elimination by rounds with our characters on a bright stage. No numbered players,
  uniforms, playground games, endurance or quit-for-cash offers; the jar holds points and sits on the floor at the side.
- Not done: host lines are unrecorded (about 35 sentences; the list is not rebuilt, so the four new games can share one
  rebuild and one recording run), no knockout Blender clip yet (the tumble is one CSS transform), no audience mode,
  no e2e script of its own.
- Checked: unit tests (new test/knockout.test.js: rules, both modes, bot games at 3-12 players), whole games in desktop
  Chrome with bots at 3, 6, 8 and 10 players (TV pictures at 960×540 and 1280×720), every challenge on a 390×844 phone
  page incl. the three hazards, the game's phone steps with tools/phoneshots.mjs, "Show me a round". Not checked: a
  real phone, the onn, sound.
## 17 Dec: stray-screen sweep (Tom: "are there any other bugs like that")
- Every game's demo with bots, the top screen layer logged every 40 ms, anything shown under 0.6 s listed.
- Fixed: a second Next right after the standings opened closed them after ~0.1 s (auto-advance and a press landing
  together); the standings now take a press only after 1.5 s. Play again sent while the podium was up left the podium
  over the new game (Match Mates); startGame now clears it. Menu (Tom's photo): a resting pointer kept the tile under
  it in its hover outline while the remote moved focus, so two tiles looked selected; while the remote is in use the
  page ignores the pointer (`body.keys`), a real pointer move gives it back. The fps readout moved to the bottom-right
  corner (it sat on the logo).
- Left as is: a 0.1-0.25 s plain backdrop between the last results and the podium fading in (the old "wins!" flash
  is gone; the game screen is hidden until the podium is up). Count-ups and twist-banner label changes are by design.
- Checked: unit tests, e2e, around-e2e, secure-e2e, standings-e2e, the sweep rerun on Match Mates.

## 17 Dec: Crowded Floe in rendered pictures (Tom: "leverage Blender to maximize the looks")
- `tools/clips/floe.py` (Blender from script, Cycles on CPU in the cloud; `pip install bpy shapely`): the five floes,
  plain and gold, whole and as the two halves of a crack, a splash, the pond, the backdrop and the box picture.
  Pictures in `art/thinice/` (31 WebP, 464 KB in all), `art/thinice-bg.jpg`, `art/thinice-art.jpg`.
- Stills only, no video: a crack is the two rendered halves sliding apart with a splash picture, one-shot CSS.
  tools/perf.mjs after: result 60 fps, jump 58 fps (before: 60 and 56).
- Host lines in the recording list; recording started for this game only (`--game thinice`) and the two ice sounds.
- Checked: unit tests, thinice-e2e, phoneshots at 390x844 (no scroll, nothing small), pictures looked at on desktop.
  Not checked: the onn, a real phone, sound.
## 17 Dec: Tucked Away (new game, built as "Hide in Plain Sight"; admin-linked TVs only, in the held "New Kinds" lab pack)
- Name: the working name was one word from "Hidden in Plain Sight", a same-couch party game on sale on Steam, Switch
  and Xbox. Tom picked "Tucked Away" (17 Dec). A quick web search found no game with that name (not a legal search).
  The id and file names stay `hide`.
- `js/games/hide.js` (rules, TV, phone), `hide-art.js` (twelve critters drawn in code), `hide-scenes.js` (the pictures
  and an 80×45 colour grid for each, written by `tools/hidescenes.py`), `css/hide.css` (loaded by the game itself).
  2 to 12 players; two critters each with four or fewer. Everyone hides at once (40 s): tap a spot on the phone and
  the critter takes two colours from the picture there. Then everyone hunts at once (90 s) on their own phone: drag,
  pinch, tap. A find pays 100 plus up to 100 for speed; a wrong tap freezes that phone for a moment. The TV then zooms
  to each hiding place, most-found first. A critter pays its hider up to 300, shared by how many missed it, plus 100
  if nobody found it; one the game had to place pays its hider nothing. 2, 4 or 6 pictures (short, full, long).
- Pictures: eight scenes (`art/hide-<scene>.jpg`, 2560×1440), made in Canva's image generator and brought in with the
  Fetch art workflow. No people, animals, words or logos in them. The box emblem is drawn in code.
- The TV shows one still picture and a side rail; nothing moves during hiding and hunting except the count chips. The
  reveal is one CSS zoom of the picture per critter.
- Not done: host lines are unrecorded (list rebuilt, recording not started), no audience mode, no twists (none fit: a
  twist that moves or shows a critter breaks the game), no e2e script of its own, no Blender clip.
- Checked: unit tests (new test/hide.test.js: rules, scoring, bot games at 2-12 players), whole games in desktop Chrome
  at 2, 4 (short, with the walkthrough) and 12 players, phone steps with tools/phoneshots.mjs at 390×844, tools/perf.mjs
  for hiding and hunting (59 fps at 6× slowdown). Not checked: a real phone (pinch and drag were only driven by a
  mouse), the onn (the reveal zoom of a large picture is the step to watch), sound. In the 12-player run one phone
  picture during the first hiding step came out empty; a second run watching that step every half second did not
  show it again.
## 17 Dec: The Cookie Jar: payback, running totals, the jar bursts in a Blender clip (admin-linked TVs only)
- Payback (Tom: "Ok" to all three, 17 Dec). Take more than your public promise and you get a crumb mark. Before the
  next jar a short Payback step runs: everyone who promised and kept it secretly picks a marked player and swipes one
  cookie (100 points). Players who made no promise get no swipe and no mark. The TV shows who is choosing, then every
  swipe at once. Claude's additions, one constant each: a marked player loses at most double what they sneaked over
  their promise (`PAYBACK_CAP`; swipes land in shuffled order, a late one is "too slow"), because in a nine-player test
  one extra cookie cost a player all 600 points; and the step is skipped when the marked have nothing to give.
- Takes stay secret while choosing and are always shown in the count (unchanged).
- Running totals: each player's tile shows their total while the room talks, after each jar and in Payback.
- Blender: `tools/clips/cookiejar.py` builds the jar (glass, red lid, cookies) on the pantry shelf. `jarsmash`
  (art/clips/jarsmash.mp4, 2.2 s) plays full screen when a jar smashes, with "Smashed!" as live text. A game's
  `cueEvent` can now name a clip (`clip`, `live`, `clipDelay`; js/tv.js). With clips off the drawn jar smashes as
  before. `jarsafe` (lid lands, confetti) is rendering and follows.
- css/cookiejar.css had a stray copy of 1,345 lines of css/app.css in it (my mistake on the first push): removed.
- New host lines (payback, paid, one walkthrough line, one how-to line) are unrecorded.
- Checked: unit tests, test/cookiejar-e2e.mjs (now plays a payback: Raj swipes from Ana, Mia can't), TV pictures at
  960×540 with 3, 6 and 9 players, phone pictures at 390×800 and 375×667 of every payback screen, the clip starting in
  desktop Chrome. Not checked: the onn, a real phone, sound, how smooth the clip plays (this machine was rendering).
- Later the same day: `jarsafe` (art/clips/jarsafe.mp4, 2 s: the lid drops on, rays and confetti) plays when a jar
  survives, and both jar clips are in Settings → Clip test. audio/SCRIPT.md and record-list.csv rebuilt with the
  payback lines (77 Cookie Jar rows); nothing recorded.

## 17 Dec: reveal spotlight (admin-linked TVs only, on trial)
- `beam` (1.6 s Blender clip on black, screen-blended over the game, so the game stays live under it): two spotlights
  swing in and meet with a burst of light. It lands on the beat the host says the answer (the cue's `sayAt`): Odd Hand
  Out's result, Trivia Board's answer, Flicker Phrase when a puzzle is solved, Nice Try's Last Call when it's the truth
  (on THE TRUTH stamp). `beamClip` in tv.js; in Clip test.
- Checked: Odd Hand Out and Trivia Board in desktop Chrome (the clip plays on the beat, no errors), unit tests. Flicker
  Phrase solved and Last Call truth not seen in a run (they need a solve or a truth). Not checked: the onn, sound.
## 17 Dec: Tucked Away gets rendered art (Blender stills; admin-linked TVs only, Tom: "Yes")
- `tools/clips/tucked.py` (Blender from script, Cycles on CPU; `pip install bpy pillow`) renders three stills: a brass
  magnifying glass on a clear background (`art/hide/glass.webp`, 43K), a green baize desk with the glass and three
  critters at the edges (`art/hide-bg.jpg`, the TV backdrop), and a patterned rug with critters under the glass
  (`art/hide-art.jpg` behind the launcher, `art/hide-box.jpg` on the box).
- On the TV the reveal's ring is now the glass, landing on each hiding place with the same one-shot CSS as before.
  The desk sits on one fixed layer over the night sky. The sky and drifting shapes are covered, not hidden: hiding
  them (display or visibility) made the first seconds of a round drop to a few frames a second in desktop Chrome.
- No video and nothing new that moves. The hidden critters stay drawn in code, because they must take the picture's
  colours; a rendered critter cannot.
- Checked: unit tests, a whole short game in desktop Chrome, tools/perf.mjs (59.6 and 57.2 fps for hiding and hunting
  at 6× slowdown), the TV's own readout through the first 18 s of a round (60). Not checked: the onn.
## 17 Dec: Heckle Row gets Blender art (admin-linked TVs only, like the game)
- Tom said yes (17 Dec) to rendered art for the new games. `tools/clips/knockout.py` builds a show stage (arch of
  bulbs, a row of lit podiums, spotlight beams) and a glass jar of gold stars with the shared kit.
- Stills: the stage is the game's backdrop (`art/knockout-art.jpg`, in place of the drawn `knockout-bg.svg`, removed);
  the jar at the side of the TV is one of four pictures as it fills (`art/knockout/jar-0..3.webp`; the drawn jar shows
  if a picture can't load); the box and menu picture is the full jar on the stage (`art/knockout-box.jpg`, box rebuilt).
- Clips (1440×810, on screens with clips; both are in Settings → Clip test): `knkduel` (1.8 s: two podiums slide in and
  the jar lands between them) is the title card of the final duel, and `knkchamp` (2.2 s: the lid pops and the stars
  fountain out) plays after the last result of the deciding duel, with the champion's name as live text. With clips off
  the drawn card and the reveal are as before.
- js/tv.js: a game's `cue` can name its own title-card clip (`clip`), and a game can ask for a clip part-way through a
  screen with a `cc-clip` window event (the clock is held while it plays).
- No motion was added to the game screens themselves: the stage and the jar are still pictures.


## 17 Dec 2026: Crowded Floe: two rendered clips (Tom: yes to clips like the other new games have)
- `tools/clips/floe.py --what crack|champ` (Blender, Cycles on CPU, about 20 s a frame, 1920×1080, 30 a second) →
  `art/clips/floecrack.mp4` (2 s: the big floe shudders, splits and tips apart, water jumps, the hat lands in the pond)
  and `art/clips/floechamp.mp4` (2.2 s: a gold floe rises with the dry hat on it, a flag pops, gold sparks).
- On screens with clips only (admin-linked): the crack plays when the last, biggest floe of a round cracks with a crowd
  on it (at least two skaters and a third of the room), with "Crack! N in the water" as live text; the winner clip plays
  after the last round's floes have landed, with the leader's name. Both go through the shell's `cc-clip` event, so the
  clock is held. With clips off the game is as before. Both are in Settings → Clip test.
- The game screens themselves are unchanged (still pictures moved by one-shot CSS), so the frame test was not re-run.
- Checked: unit tests, `test/thinice-e2e.mjs` (now also expects the crack clip on an admin-linked screen), both clips
  seen playing in the TV page in headless Chrome. Not checked: the onn, sound against the clip.

## 17 Dec: each game's own winner moment and round breaks (admin-linked TVs only, on trial; Tom picked both)
- Winner: the winner celebration (tools/celeb/winner.py) rendered once on black and screen-blended in ffmpeg over each
  game's own painted scene (art/<id>-art.jpg, darkened with a vignette): art/celeb/win/<id>.mp4 for 22 games (~2 MB
  each). `winSrc()` in tv.js picks it; other games keep art/celeb/winner.mp4.
- Round breaks: the round intro rendered over that game's scene for 15 longer games (art/clips/rb/<id>.mp4, `RB_GAMES`
  in tv.js; ~320K each), in place of the shared one.
- Checked: bot games of Odd Hand Out in desktop Chrome (its own round intro on every card, its own winner scene under the
  live podium, no errors), unit tests. Not checked: the onn, sound, every game's picture in a game (each looked at as a
  frame).

## 17 Dec: a different winner moment for each game (admin-linked TVs only; Tom: "something more unique for each")
- Each game gets its own 5 s Blender scene over its painted picture (tools/clips/scenes.py `w_<id>`), the middle left
  clear for the live podium: Nice Try's stamp seals a gold star while case files fly, Werewolf's wolf howls (rings,
  moon glow, fireflies), Map Dart's darts pin a spinning globe, Tile Trail's bubbles spell WINNER and pop, A to Boom's
  fuse burns to a bomb that pops into fireworks. ~350K each (art/celeb/win/<id>.mp4, same paths as before). The other
  17 follow as they render (ideas posted in the thread).
- Checked: each as frames; unit tests. Not checked: the onn, sound.

## 17 Dec: blue sheet over the menu after the onn slept (Tom's photos; admin-linked TVs)
- Tom's onn showed the menu squeezed into a corner under a solid blue sheet in the morning. The likely cause is the
  background video (admin-linked TVs only): a video's decoder does not survive the box sleeping. The background video is
  now let go while the page is hidden and made again 1.2 s after it comes back; one that errors is dropped and the
  painted backdrop shows.
- Checked in desktop Chrome by faking hidden/visible (the video goes and comes back, no errors), unit tests. Not
  reproduced on the onn: not sure this was the whole cause (the squeezed menu may be its own problem).
## 17 Dec: hotfix: the first remote press squashed the menu and lobby into a thin column (Tom's photos this morning)
- This morning's resting-pointer fix put the class `keys` on `<body>` at the first arrow press. An old rule for the
  letter keyboard (`.keys{display:grid;grid-template-columns:repeat(7,…)}` in css/app.css) then matched the body and
  laid the whole page out as a 7-column grid. The body class is now `byremote`; nothing else changed.
- Checked: unit tests; in headless Chrome at 1280×720, the lobby before and after arrow presses (whole width again).
  Not checked: the onn.

## 17 Dec: remote arrows move by rows; the menu glides (Tom: end screen and seat screen arrows were confusing; "like my Stremio app")
- js/ui.js enableDpad: outside the menu rows, Up and Down go to the next row of buttons wholly above or below, to the
  one nearest across, and do nothing when there is none (on the end screen a card a few pixels lower counted as
  "below", so Down slid sideways along the cards). Left and Right stay level and stop at the end of a row.
- Seat screen: the ring of seats is one stop (`data-naventer` on .ring): Up from the buttons under it lands on the
  start button ("Everybody's in!"), not on a bot's seat; from Start, Down leaves the ring and Left/Right reach the
  seats. If Start can't be pressed yet, Up goes to the nearest seat as before.
- Menu: Down from Settings/Surprise goes back to the chosen game, not the card under the button.
- Menu glide: each row (.railbox > .rail) and the column of rows (#grows > .growtrack) are moved with a transform
  (0.36 s ease-out) instead of being scrolled; the chosen card grows to 1.1× and its gold ring fades in (opacity),
  also in Smooth mode. The strip's colour no longer fades (that repainted the strip on every frame). A mouse wheel
  still moves rows (a card at a time sideways). test/launcher-shots.mjs reaches the bottom by focusing the last card.
- Checked: unit tests; around, nextvote, remote, joining e2e; arrow walks in headless Chrome on the seat screen,
  end screen, Settings and menu. frametrace menu WALK (SLOW=10 LITE=1) is the same within noise (52-54 fps both),
  as expected: the gain is on the graphics side, which desktop can't show. Not checked: the onn.
- 17 Dec (Tom's photo): back up on Ready-made nights, two boxes were lit (the night card focused and the last game
  card still marked chosen). A night card now takes the highlight from the game cards when it is focused. Checked in
  headless Chrome (Down, Down, Up: one highlight); unit tests.
- 17 Dec (Tom's photos): the menu's top buttons (Settings, Surprise…) had their focus ring cut off, because the row
  clips anything sticking out; the row now has room for the ring inside it. And while the remote is on those buttons,
  the chosen game's card below is no longer lit (it stays chosen; `.hub.atbar`). Checked in headless Chrome at
  960×540; unit tests. Not checked: the onn.

## 17 Dec: logo intro sometimes the old drawn one (Tom: "sometimes the rendered sting, others the old one")
- **Cause (most likely, from the numbers):** the onn box's clip test starts the logo clip in 0.3 s once the app is
  warm, but on a cold start of the TV app the box runs at 2-3 fps (15 Dec video) and the intro gave the clip only 3 s
  to start before switching to the drawn intro. So warm opens got the 3D clip and cold opens the old one.
- **Fix:** wait up to 9 s on the dark backdrop (the drawn intro now runs only on a load error or after 9 s), and
  call play() again each second in case a booting WebView ignored the first call. Each opening is logged on
  admin-linked screens as a `cliplab` event with page `intro`, label `played` or `drawn: <why>`, n = ms to start, and
  the box model, so the next report says which it was and how long it took.
- **Checked:** unit tests, intro e2e; headless Chrome: normal (starts at 0.5 s), clip held 5 s (3D plays at 5.4 s),
  held 12 s (drawn at 9.3 s), blocked (drawn at once). Not checked: the onn box.

## 17 Dec: Trivia playtest on admin TVs: play icons on clips, too many transitions (Tom's video)
- Every clip video on the TV now has a see-through poster, so the TV's web view no longer draws its grey play icon
  on a clip that hasn't started (celebrations, wipes, beam, standings, stamps, menu background, screensaver).
- The colour-band wipe between screens plays at most once every 40 s; changes in between just redraw. In a bot game of
  Trivia Board it went from every screen change to 12 in the whole game.
- Checked: desktop Chrome bot game (no errors), unit tests. Not checked on the onn.

## 17 Dec: playtest fixes: Trivia's second celebration, Floe's crack before the names (Tom's notes)
- **Trivia Board, right answer:** after the "Nailed it!" sting (answer card, confetti, coins into the score) the reveal
  spotlight clip (`beam`) swung in on the answer as a second celebration. Trivia's beam now plays only when the
  answer wasn't right (`BEAM_AT.trivia` in tv.js). Nothing moved: the beam drew no score and named nobody; the answer
  card already shows who got it, and its coins count the score up.
- **Crowded Floe, crack before the names:** a floe that was going to crack showed its crack seam from the start of
  the reveal, before anyone landed on it (the two cracked halves sat over the whole floe, kept visible by the
  animation's `both` fill). The halves are now hidden until the crack (css/thinice.css; REV bumped so TVs fetch it).
  The rendered crack clip on admin TVs now starts on the floe's own crack, 0.9 s after the names land (was 0.45 s).
- Checked: unit tests; play-throughs in desktop Chrome with an admin TV, Trivia at 2 and 12 players (9 right answers,
  each with the sting only, no beam) and Floe at 3 and 12 (frame strips: the 800 floe whole while four names land,
  then the crack clip). Not checked: the onn.
- **Golden floe (Tom said yes):** with 3-4 players every floe held 1, so "double if alone" was just double (also 91%
  of gold rounds at 5 players, 48% at 8). The gold floe now always holds at least 2: alone on it pays double, two
  share it safely at its plain worth, three crack it. Its extra place comes from the roomiest other floe, so the room
  stays the same; where every other floe holds 1 it is one place more. No new text: the floe already shows "holds 2"
  and "×2 alone". Checked: test/thinice.test.js (6,300 deals at 3-12 players), all unit tests, play-throughs at 3 and
  12 to the podium (no errors; at 3 the gold 300 held 2 while the rest held 1). Not checked: the onn.

## 17 Dec: Match Mates look (lane 4, C098-C100), Tom's OK
- Our own flat animals (js/games/critters.js, 15) in place of the storybook paintings; cream cards on a card table
  drawn in code (art/memory-bg.svg: wood, green mat, spare cards); the box redrawn without the wine picnic
  (art/memory-box.svg). Once someone clears their board the rest get 15 s (C098). A kid's board starts with 2 pairs
  (round 2: 3) found and counted (C099). REV '2026-12-08-critters'. Tom approved the look (pictures sent 8 Dec).
- Checked: unit tests, play-through at min and max players on 17 Dec's main.

## 17 Dec: winner moments, batch 3 (admin TVs only)
- Own rendered winner clips for Sound Off, Bowl, Bracket, Crowded Floe, Doodle Dash, Ducks, Trivia Board, Flicker
  Phrase, Picture Charades and Shade (`art/celeb/win/<id>.mp4`, 5 s, 150 frames each). Checked: frame counts and
  stills. Not checked on the onn. Still to render: Faker, Fib, Funny, Quick, Rebus, Sketch, Who Said.

## 17 Dec: winner moments, batch 4 (admin TVs only)
- Own rendered winner clips for Faker, Fib, Funny, Quick and Rebus (5 s, 150 frames). Checked: frame counts and
  stills. Not on the onn. Sketch and Who Said still rendering.

## 17 Dec evening: Tom's flags 183–187 (onn playtest: Real or Rubbish, Crowded Floe, Nice Try)
- **Real or Rubbish, no answer cards (flag 187, Tom's design: "just use the final true false that gets stamped").** The
  reveal is the two tiles: during the drumroll everyone's name sits on the side they picked, then FACT!/FIB! is
  stamped on the right tile, the names turn right or wrong and the points land. The cards told the answer ("Fooled:
  all 3") before the drumroll and the stamp, with the game hidden behind them. The verdict and its note now sit in a
  space kept from the question on, so the stage no longer shrinks when the stamp lands.
- **Real or Rubbish, statement hidden during the directions (flag 185).** While the host explains (the first screen's
  hold, up to the 3-2-1), the TV and phones show "First statement coming up…" instead of the statement.
- **Flag 186 ("something weird before the reveal"):** the onn's log shows that reveal (statement 2) at its worst second
  1 fps, 9 freezes in 10 s, while the cards and their two rendered stings played. Filmed on desktop: a wipe, then a card
  over an empty board saying the answer, then the plain tiles for 5 s, then the stamp. Gone with the cards.
- **Rule cards readable (flag 184, Crowded Floe: "a couple of the rules leave screen too fast").** On clip screens the
  round card (Golden Floe, The Thaw, Tight Squeeze…) showed its words for 1.4 s. A round card with a line under its
  title now slows its clip on the plaque until the words have been up about 3.5 words a second (Golden Floe 3.1 s, The
  Thaw 2.4 s, at most 3 s more); the clock waits for it. Shared: every game's rendered round card with a sub line.
- **Nice Try Last Call voice (flag 183):** the Last Call lines ("Nice try! That was a lie.", "That one is true!", …) are
  in the recording list but were never recorded (237 silent lines in all, ~9,500 characters, 84 of them Real or Rubbish
  notes). Recording waits for Tom's OK.
- Checked: unit tests; fib, thinice, intro and clock e2e; desktop Chrome films of a Real or Rubbish reveal and two Crowded
  Floe rule cards on an admin TV; phoneshots for fib (390×844). Not checked: the onn, sound.
## 18 Dec: The Cookie Jar rebuilt as pass-the-jar (Tom's design; admin-linked TVs only)
- Tom: "good bones but needs some strategy". New rules, his design plus Claude's fill-ins he was shown: (1) everyone
  types a promise, shown on the TV; no tap means an even share. (2) The jar goes round in a random order (revealed
  after the promises). Only the phone at the jar shows how many are left; 10 s a turn (8 s from seven players); nobody
  can take more than double an even share. (3) The jar is opened: the TV shows how many are gone against how many were
  promised, the room argues and every phone votes for one Cookie Thief or for nobody. (4) The TV names the suspect (most
  votes, at least a third of the room, no tie), then shows every take. Guilty (took more than promised): this jar's
  cookies go round the players who voted for them. Innocent: each of those players pays them a cookie. Nobody broke a
  promise: a cookie for everyone. Leftovers still carry over; the last jar counts double.
- Gone: the smash, the mystery jar and the separate payback step. art/clips/jarsmash.mp4 is no longer played by the
  game (still in Clip test); jarsafe plays when nobody cheated.
- Closeness: one-at-a-time secret takes from a shared pot is also a Beast Games challenge. Tom was told and chose to
  build it; noted on the attorney list (knowledge doc 36) and at the top of js/games/cookiejar.js.
- Host lines: the pools for vote, suspect, guilty, innocent and the new intro are unrecorded (silent). Lines for the
  smash and payback are no longer used.
- Checked: unit tests (rewritten test/cookiejar.test.js, 400 bot games), test/cookiejar-e2e.mjs (three phones: only
  the phone at the jar sees what is left, the TV never does, Ana is voted thief and pays), TV pictures at 960×540 with
  3 and 9 players, phone pictures at 390×800 and tools/phoneshots.mjs (no scrolling). Not checked: the onn, a real
  phone, sound, the vote list on a phone with 10 or more players, how the waiting feels in a big room.

## 18 Dec: last winner moments + GOAT Toss goats (admin TVs only)
- Own rendered winner clips for Sketch and Who Said: all 22 games now have their own.
- GOAT Toss winner (`ducks.mp4`): Tom said the animals read as ducks. They were white blobs seen from above; now
  side-on brown goats with horns, beard, ears, tail and hooves, crown on the winner's head (`goat()` in
  tools/clips/scenes.py). Checked: frame counts and stills. Not on the onn.
## 18 Dec: The Cookie Jar after Tom's first play on the onn (admin-linked TVs only)
- The cover while the jar goes round is a checked tea towel over the whole jar (the old cover sat inside the glass and
  "looks like juice").
- Turns at the jar: 20 s (15 s from seven players), up from 10 and 8. "Need more time to decide."
- Phones show who went before you (never how many they took): on your turn, while you wait, and in the vote.
- "The confetti seems to be slowing frame rate": his onn's log (party.events, kind fps) showed this game's result step
  at 52-53 fps with dips to 30 while the other steps ran 56-58. The night's confetti twist fires on every score, and
  `confetti()` (js/ui.js, shared) cleared a full 1080p canvas each frame. In Smooth mode it now uses a half-size canvas
  and 70 pieces instead of 180. Not measured on the onn after the change; read the next play's fps rows.
- Checked: unit tests, test/cookiejar-e2e.mjs, pictures of the covered jar and the three phone screens (390×800).
  Not checked: the onn, a real phone.

## 18 Dec: Control Room and Word Turf back on admin TVs (Tom: "let's do what you suggested")
- Tom asked for a second look at the games deleted on 11 Dec (commit 3cb8ae6) under his 17 Dec rule (shared rules are
  fine; name, look, wording and marketing are what count). Review: https://claude.ai/artifact/MizUcwvJbApx7zZfRKZxhM.
  He took the recommendation: bring back only Control Room and Word Turf for now; hold Hint Squad, Dial It In, House
  Divided and Estimate & Bet (each needs a box, tagline or name change first); leave out Slip of the Tongue, Crooked
  Crew and Snip Snip.
- Restored from 3cb8ae6^ as they were: js/games/control.js and agents.js, their tests (control.test, agents.test,
  agents-e2e), boxes, art, how-to text, icons and the Word Turf depth checks. Host lines and theme music were never
  deleted, so nothing new to record. Both sit in a new lab pack `comeback` ("Back for a Look"): admin-linked TVs only,
  off the website and the shop, like New Kinds.
- Changes on the way back: Word Turf moves from the spy "noir" family (radar and briefcase end screen, typewriter
  headings) to the team-game family, so nothing about it reads as secret agents; its fallback icon is a sprout, not
  sunglasses. Control Room says "Time's up" only when a shift runs out (it played as the first shift began).
- Still open: Control Room's box picture is a bare panel and wants a real studio picture; Word Turf's waiting team has
  little to do (55 s a minute idle in a 5-player bot run): an Over/Under call like Name Jar's is the likely fix (Tom's call).
- Checked: all unit tests; agents-e2e; tools/phoneshots.mjs for both (390×844, nothing scrolls; Word Turf's 20 word
  cards use 11 px text on the phone, readable but small); tools/playthrough.mjs with 5 players for both, start to podium,
  no errors. Not checked: the onn, a real phone, sound.

## 18 Dec: The Cookie Jar, Tom's Friday-morning flags 188–191 (admin-linked TVs only)
- At your turn (188): the phone shows in bold what you promised and how many should be left if everyone before you
  kept their word, turning red with "N cookies missing" when the jar is short. The TV shows the same "should be left"
  number and the player's promise while they are at the jar (public anyway: promises and order are on screen). The
  real count still shows only on that player's phone.
- While the room talks (189): the TV shows a live count of cookies promised so far and how many players have
  promised, red with "More than the jar holds!" once it passes the jar. The phone says "N of M promised so far".
- Narrator cut off (190): two places in this game started a new line before the last ended. "No verdict. If there is
  a thief, they walk free." runs 4.2 s but the count started 3.2 s later; it now waits 4.9 s when nobody is accused.
  And when every vote came in within a few seconds, the suspect line cut off the vote question; the vote now stays
  open at least 4.5 s. Measured from the clip files with ffprobe; not heard.
- 191 (promise the max every time) is a design question, sent to Tom with options; nothing changed yet.
- Checked: all unit tests, test/cookiejar-e2e.mjs, tools/phoneshots.mjs (390×844, nothing scrolls), and pictures of
  the TV talk and pass screens (1280×720) and the at-the-jar phone screen from a small test page. Not checked: the
  at-the-jar phone inside the real phone shell, the onn, a real phone, sound.

## 18 Dec: The Cookie Jar, smallest promise goes to the jar first (Tom's pick, flag 191)
- Promising the most allowed had no downside (you can never break it, and accusers pay you). Tom picked: the jar goes
  round smallest promise first, ties in random order, so a big promise sends you to the back of the line. TV hint,
  phone promise screen, walkthrough text and how-to say so. The recorded host lines are unchanged.
- Checked: all unit tests (new order checks), test/cookiejar-e2e.mjs, tools/phoneshots.mjs (390×844, nothing
  scrolls). Not checked: the onn, a real phone, how it plays with people.

## 18 Dec evening: four more cut games back on admin TVs, with changes; Word Turf call; Control Room box
- Tom: "Ok you can restore them but let's do the other suggested work." Restored from 3cb8ae6^ into the lab pack
  `comeback` (admin-linked TVs only, off the website and the shop), each with the change the second look asked for
  (knowledge doc 54, review https://claude.ai/artifact/MizUcwvJbApx7zZfRKZxhM):
  - **Hint Squad** (`crew`): box tagline "One word each. Matching clues cost you." (was "Twins cancel", the other game's
    rule we don't use); the reminder line says echoes cost a point.
  - **House Divided** (`split`): all 300 prompts are now "The offer: … The catch: ____." instead of "…, but ____. Do you…?";
    tagline "Write the catch. Hit the target."; write screen "Write the catch"; audience asks "Take the offer?".
  - **Somewhere Between** (`meld`, was Dial It In): new name; the clue giver (was "mind reader"); pins and a straight
    line, never a dial; new box picture drawn in tools/boxart.html (a straight track, cold to hot), also its hero art.
  - **Closest Wins** (`estimate`, was Estimate & Bet): new name and box.
  - Name check: web search only (USPTO is not reachable from the cloud session). "Ballpark" was dropped (an estimation
    app "Ballpark: Guessing game" exists); "Close Call" too (a number-guessing youth game). No game hit found for
    "Somewhere Between" or "Closest Wins". Not a clearance.
- **Word Turf**: the team that is not guessing calls "All N" or "Fewer" (one clue word: "They get it" / "They miss")
  once the clue is in. If most of them call it right, their team gets one bonus guess on its next clue. TV shows the
  calls and the result. 5-player bot run: waiting time 24 s a minute, was 55. REV bumped.
- **Control Room**: new box picture (ON AIR lamp, studio camera, lights, the desk), also used as its hero art.
- Silent until recorded (needs Tom's yes): the new pin lines in Somewhere Between, "Welcome to Closest Wins!", House
  Divided's new welcome and reminder, and the how-to lines that changed. Lines with player names stay silent as always.
- Checked: all unit tests (gofish failed once on a random deal, passed on rerun; untouched); agents, crew, meld and
  estimate e2e; tools/phoneshots.mjs for all five (390×844; only the shared lobby scrolls 26 px); playthroughs with 5
  for Word Turf and House Divided, no errors. Not checked: the onn, a real phone, sound. "Somewhere Between" is cut
  short in the phone's top bar (shared header).
## 18 Dec: Parts of the cut games reused (Tom: "Do all of your recommendations")
- Review: https://claude.ai/artifact/5PDBTPWH79rwLruSwXPyuG. Nothing was brought back whole; these pieces moved.
- **Themes:** Crowded Floe, The Cookie Jar, Tucked Away and Heckle Row had no theme music. They now borrow finished
  themes recorded for cut games (`THEME_FROM` in js/sfx.js): Cold Feet's tuba cabaret (written for penguins on ice),
  Crooked Crew's office-heist groove, Crack the Safe's late-night lounge, Top Spot's countdown pop. No new recording.
- **Category Crasher and Warmer Colder:** 331 more secret words (150 → 481), from Slip of the Tongue's cards, sorted
  into the existing ten categories with three bot hints each (js/games/imposter-more.js). Existing words and close forms
  left out; brand and character names dropped from the hints. New categories avoided because each category name is
  spoken. "The word was …" stays silent for the new words in Warmer Colder until recorded.
- **Sketch Telephone:** Doodle Bluff's 306 titles join its idea list (90 → 389, duplicates dropped). The titles moved
  to js/games/doodle-titles.js; Doodle Bluff (shelved) still uses them.
- **Sketch Sprint:** 137 drawable words from Slip of the Tongue's cards (245 → 382).
- **Crowd Pleaser: the Sweep** (from Top Spot): after the last round, a bonus round where both teams type at once for
  40 seconds and each answer goes to the team that finds it first (plain points). The longest board left is used.
  Spoken lines reuse recorded clips ("The Sweep!", "Everyone, find as many answers as you can.", "Here is what was
  left."). Older phones draw it as a Scramble. REV bumped.
- **Nugget Hunt: the Last Claim** (from Cold Feet): after the last pan, one more question. Everyone spreads ten coins
  over the four answers; each coin on the right answer pays 40, times 3 if all on one answer, times 2 on two. The wrong
  answers go dark one at a time, then each player's haul. Narration is Cold Feet's recorded lines. REV bumped.
- Left out on purpose: Quick Night's roles, Color Clash, Snip Snip, Crooked Crew's rules, Top Floor's boosts, old box art.

## 19 Dec (night): the six restored lab games brought up to the others' moments (Tom: "add some transitions, celebrations")
- They already had the shared round intro, countdown, time's up, standings, family theme sting and winner clip. Added:
  - Character reactions: each exports `moments(v)` (players' characters cheer or slump at reveals): Control Room's best
    worker after a shift (everyone slumps when the shift failed), Word Turf's found words, right calls and winning team,
    Hint Squad's guesser and those who called it, Somewhere Between's closest pin, House Divided's on-target catch,
    Closest Wins' closest guess and winning bets (after the cards; tvView gained `settled`).
  - Own round break: the shared round intro rendered once in Blender with a see-through background, laid over each
    game's darkened scene with ffmpeg (art/clips/rb/<id>.mp4, `RB_GAMES`).
  - Own opening title card: tools/clips/scenes.py `gametitle` per game (art/clips/title/<id>.mp4, `TITLE_CLIPS`).
  - Control Room's and Somewhere Between's scene pictures (art/<id>-art.jpg) cropped to the drawing; they were mostly
    black (the box layout leaves room at the bottom).
  - Not added: each game's own winner scene (5 s custom Blender scene, about an hour each); they use the shared one.
- Recorded on Tom's OK: 19 new or changed host lines (Somewhere Between, Closest Wins, House Divided, Hint Squad);
  sound check found no mismatch for them. Tom chose to wait on House Divided's 293 "The offer: …" lines (~13,700
  credits) until he decides whether it stays.
- Checked: all unit tests; each clip looked at as frames. Not checked: the onn, sound, the clips inside a real game.

## 2026-12-19: Google TV app is live on Google Play
- Google approved the Android TV opt-in on 17 Dec (submitted 10 Dec), so Couch Commotion is now in the Google TV store
  (US, Canada, UK, Ireland, Australia, New Zealand). Production is still 1.0.12.
- Website: the TV setup page leads with the Google TV app and links to Google Play; the FAQ and the comparison page
  no longer say "coming soon". Fire TV is still "next".
- Checked: all unit tests; the three pages live on couchcommotion.com. Not checked: the Play page on a real TV.

## 2026-12-19: Android app 1.0.22 would have dropped every TV from Google Play
- Uploading 1.0.22 to internal testing, Play's preview said it would no longer support 3,115 of 3,122 TVs. Cause: Google's
  code scanner (added for "Scan the TV") brings a portrait-only screen, which Play reads as "needs a portrait screen".
  Not published. Fix: the manifest now says a portrait screen is not required. Next store build replaces 1.0.22.
- Checked: all unit tests. Not checked yet: Play's device count for the new build (read it on the release preview
  before publishing: TVs must stay about 3,100).
- 19 Dec, later: store build 29 (1.0.29, with the fix) uploaded and published to internal testing. Play's preview kept
  every device: TV 3,122, phones 12,734, tablets 7,003. Production is still 1.0.12. Next: Tom tries 1.0.29 on the onn,
  then it goes to production.

## 19 Dec (night): The Cookie Jar, Tom's three flags from Friday's play (flags 192–194)
- **Live accusations:** while the room votes, each player's tile on the TV shows "N accusing" as votes come in (in the
  slot where the take shows later), and an accused tile gets an orange edge. Votes stay final once cast.
- **Tiles in jar order:** once the order is set (the jar going round, the vote, the count, the result), the TV's
  player tiles stand in the order players go to the jar, so the line and the count read left to right.
- **Fewer jars:** 3–4 players get 5 jars, 5 or more get 4 (was 6 for everyone); Settings' short takes one off, long
  adds two (`jarsFor`). Tom said 6 felt like too many with 6 players; the exact numbers are Claude's pick.
- REV bumped (the TV view changed). Checked: all unit tests; cookiejar e2e (now also checks the live count and the
  tile order); TV pictures of the jar going round and the vote. Phone screens unchanged. Not checked: the onn, a real
  phone, sound.

## 19 Dec (night): Repack into packs of six (Tom picked "Four packs of six")
- Mystery Night gains The Cookie Jar; Showtime gains Heckle Row; Quiet Night unchanged. The lab pack "Back for a Look"
  becomes **Team Night** (id `team`, still lab: admin-linked TVs only). Tucked Away and Crowded Floe stay in the lab pack
  New Kinds and wait for a seventh pack. Launch packs untouched (already sold).
- New `LAB_GAMES` in js/packs.js: a game in a held, non-lab pack that stays off the website until Tom clears it
  (The Cookie Jar, Heckle Row). The website's game list and "Coming later" pack cards skip them.
- Free games unchanged (five counted). Recommendation to Tom: add none; the free try on every paid game is the sampler.
- Checked: all unit tests; website games, pricing and home pages show neither game and no errors; an admin TV shows
  Team Night and New Kinds rows. Not checked: the onn, a real phone.
## 19 Dec (night): blank menu after a game (Tom's photo, onn) and Tucked Away's reveal (flag 195)
- **Blank menu:** back from a game, the menu showed the top panel but no rows until an arrow was pressed. Cause: the
  menu measured where to slide its rows before render() put the menu's page classes back (`hubmode`, `inlobby`), so it
  used the game screen's layout and slid the rows off the top. Worst for games low on the menu (Heckle Row is in New
  Kinds). Now it measures again on the next frame, before anything is painted. Reproduced and checked in headless
  Chrome (rows slid 2,880 px before, card on screen after).
- Also: a pack row without an icon in PACK_ICON showed "undefined" before its name (seen on "Back for a Look"); now
  it shows just the name.
- **Tucked Away reveal:** each critter's turn is longer (4.4 → 5.6 s; 3.3 → 4.4 s with 7+ players; last 5.4 → 6.6 s),
  and the players who found it show bigger, with their names, popping in one at a time after the critter is shown.
- Checked: all unit tests; headless Chrome pictures of the menu after a game and of the reveal with finders. Not
  checked: the onn, a real phone, sound.
## 2026-12-19: five more screen wipes (Tom: "Yes do all those wipes"), admin TVs only
- Besides the band of colours: sofa cushions, popcorn, theater curtains, a paint roller, and tiles that flip. Dealt like
  cards (`WIPES` in js/tv.js), so none repeats until all six have played; still at most one every 40 s. Each is one or
  two rendered pictures (tools/clips/wipes.py → art/clips/wipes/, 600 KB in all) moved by css/app.css, not a video, and
  only the next one is kept loaded. `?clips&wipe=popcorn` plays one only.
- Also in: the scripts for 29 more winner scenes (tools/clips/winners.py) and the new-style title sample
  (titles.py). Their clips are not in the site yet. Clip fonts are now kept in ~/.cache/clip-fonts (a restart cleared /tmp).
- Checked: each wipe filmed at 1920×1080 (covers the whole screen when the page redraws) and played in bot games of
  Trivia at 1280×720, no errors; unit tests. Not checked: the onn, other screen shapes.
## 2026-12-19: six new boxes from 3D scenes, live for everyone (Tom: "All are good")
- Stone Face, Fill in the Funny, Goat Toss, Hands Up, A to Boom, Real or Rubbish. The name is part of the scene, so no
  title plate. `"scene"` in tools/boxes.json points at `art/box/<id>.jpg`, rendered by tools/clips/titles.py with
  `--text box`; `node tools/boxes.mjs <id>` then draws the box as before. Menu, ready-made nights, website and the
  link picture (art/funny.jpg) all use them.
- The scripts for seven more (Blackjack, Rock Paper Showdown, Inner Clock, Freeze Dance, Color Fetch, Pattern Parrot,
  Match Mates) are in titles.py; their boxes wait for Tom's yes.
- Checked: unit tests; the menu and the website home page at 1280×720. Not checked: a real TV or phone.
## 2026-12-19: eight more winner scenes (admin TVs only)
- Stone Face (the faces crack up), Blackjack, Rock Paper Showdown, Inner Clock, Freeze Dance, Color Fetch, Pattern
  Parrot and Match Mates have their own clip behind the podium (`WIN_OWN` in js/tv.js, art/celeb/win/). 21 more are rendering.
- Checked: three frames of each clip; unit tests; each clip plays in headless Chrome. Not checked: the onn.
- Also: Stone Face's new-style title (the name is carved into the block; `TITLE_OWN` in js/tv.js, no words drawn over it)
  replaces its old title card, admin TVs only. The other games' follow in batches.
## 19 Dec (morning): own winner scenes for the six restored lab games (Tom: "Do all of these")
- tools/clips/winners.py `w_control|w_agents|w_crew|w_meld|w_split|w_estimate` (5 s each, middle left for the podium),
  art/celeb/win/<id>.mp4, listed in `WIN_OWN`: Control Room's ON AIR sign blinks, lights swing in, faders slide up and
  the red button throws sparks; Word Turf's edge cards flip gold in a wave and flowers pop up; Hint Squad's clue cards
  stack into two towers that burst; Somewhere Between's gold pin lands on a cold-to-hot track, warmth runs along it,
  rings spread; House Divided's YES and NO bars slide in and lock with a burst at the seam; Closest Wins' number reel
  stops on a bullseye while betting chips rain down the sides. Backdrop: each game's picture, darkened.
- Gotcha: kit.rbox bakes its location into the mesh; an rbox you animate by location must be made at (0, 0, 0).
- Checked: unit tests; each scene as frames. Not checked: the onn, sound, playing under a real podium.
## 2026-12-19: new-style titles for the five free games (admin TVs only)
- Fill in the Funny, Goat Toss, Hands Up, A to Boom and Real or Rubbish: each scene acts out the game and ends on its
  name (`TITLE_OWN` in js/tv.js, scenes in tools/clips/titles.py), matching their new boxes.
- Checked: frames of each; each title in a bot game in headless Chrome (name shown once); unit tests. Not checked: the onn.
## 2026-12-19: six more winner scenes (admin TVs only)
- Category Crasher (masks flip, one is the odd one), Face Down (cards turn over, a jester springs out), Pull It Off (dare
  envelopes open, DONE stamps rain), Picture Punchline (framed animals laugh), Draw What I Say (a pencil draws a trophy
  that turns real) and Mix-Up Monster (two monsters put themselves together). `WIN_OWN`, art/celeb/win/. 15 more are rendering.
- New-style titles, boxes and round breaks are built for every game (tools/clips/titles.py, `t_<id>`, `--text box`,
  `r_<id>`). The boxes wait for Tom's yes; titles and round breaks turn on (admin TVs) as their clips finish, by adding
  the id to `TITLE_OWN` (and `TITLE_CLIPS`) and `RB_OWN` in js/tv.js.
- Checked: frames of each scene; unit tests. Not checked: the onn.
## 2026-12-19: six more winner scenes (admin TVs only)
- Rope a Point (tug of war), Tucked Away (animals pop out of the furniture), Crowded Floe (penguins twirl under the
  northern lights), The Cookie Jar (jars tip cookies into piles), Heckle Row (tomatoes turn to roses) and Deep Cut
  (drills uncover gems). `WIN_OWN`, art/celeb/win/. 9 more are rendering.
- Checked: frames of each; unit tests. Not checked: the onn.
## 2026-12-19: new boxes for the other 51 games, live for everyone (Tom: "Yes")
- Every game on sale or free now has a box made from its own 3D title scene, on a bright background, with the name built
  into the picture (art/box/<id>.jpg, `"scene"` in tools/boxes.json). Shelved games keep their old boxes.
- A device that already has the old pictures shows them once more, then the new ones on its next visit (sw.js).
- Checked: all 51 boxes looked at as thumbnails; unit tests; the menu at 1280×720. Not checked: a real TV or phone.
## 2026-12-19: old boxes kept showing on the website (Tom, on his phone)
- Cause: sw.js shows a kept picture first and only checks for a new one afterwards (and only after an hour), so anyone who
  had visited before kept the old boxes. Fix: box pictures now carry `?v=` from js/boxv.js. Raise `BOX_V` whenever
  boxes change, with the new pictures in the same push.
## 2026-12-19: promo video remade with the new boxes; five more winner scenes (admin TVs only)
- The home page video still showed the old boxes, games no longer sold and "Nine are free". Now: the current menu, join, vote
  and result screens, boxes of games that are out, "Six are free forever". Same scenes and sound. tools/promo/screens.mjs
  shoots the screens from a real game.
- `WIN_OWN` gains tower, gold, auction, lineup, letters (53 of 57). haunted, mystery, wordhunt, story are rendering.
- Checked: frames of all; unit tests. Not checked: the onn, sound. tvapp/store/ pictures still show the old boxes.
## 2026-12-19: "forever" is off the site (the 6 Dec service promise: three years at least, nothing implies forever)
- "Free forever" became "free" on the home, questions and pricing pages and in the promo video ("Six are free to play"); the
  questions page also said nine free games and now takes the number from the game list. Holiday page: "Want them after that?"
- The Stripe checkout text in supabase/functions/party said "yours to keep" for every pack and the bundle: changed in the
  repo to "One payment, no subscription." Deployed as party v14 (Tom: "Ok").
- Checked: the pages at phone size, the video's frames, unit tests.
## 2026-12-19: full internal review of every game; host lines no longer cut off or run over (Tom: fix clear problems)
- New tools: `tools/gamesim.mjs` plays every game with no browser (real game code, a fake clock that follows tv.js:
  title cards, auto Next, hold steps; newcomer, regular, sharp and chaos players; min, 5 and max rooms) and measures
  length, waits, who leads and wins, and each host line against its clip length (cut off by another line, or still
  talking when the screen moves on). Clip lengths come from an ffprobe list (`DUR=`). `tools/gamedigest.mjs` makes a
  one-page digest per game. The review itself is a private page (not in the repo).
- Shared: a game's first spoken line is its opener and finishes before any other line (up to 14 s) (js/ui.js `keep`,
  js/tv.js `openerDue`). Fast rooms were cutting welcomes short in most games. A game's `cueEvent` can now say a line
  `low` (it waits its turn).
- Per game: Trivia Board reads at 70 ms a letter (was 45; buzzers opened mid-question). Heckle Row: ready lasts as long as
  the how-to. Control Room: first briefing 12.5 s. A to Boom: first round's ready 17 s. Nugget Hunt: the Last Claim
  waits for its rules. Going Once: brief 10.8 s. Closest Wins: first bets wait for the odds rule. GOAT Toss: "Bank it,
  or risk it?" waits for the welcome. Real or Rubbish: reveal lasts as long as the verdict. Blackjack: the dealer's flip
  takes 2.7 s. Inner Clock and Freeze Dance: longer first ready. Freeze Dance: only the first two early taps a round are
  spoken. Pattern Parrot: the copy step lasts at least 2.2 s. Haunted Quiz: answer reveal 7 s.
- Checked: unit tests; browser tests for Inner Clock, A to Boom, Blackjack, Closest Wins, Real or Rubbish, Nugget Hunt,
  Haunted Quiz, GOAT Toss; the simulator before and after each fix. A browser sweep covered 17 games before it was
  stopped. Not checked: hearing it on a real TV; the onn.
## 2026-12-19: new titles for 11 more games, and Haunted Quiz's winner scene (admin TVs only)
- `TITLE_OWN` gains Blackjack, Rock Paper Showdown, Freeze Dance, Color Fetch, Pattern Parrot, Match Mates, Nice Try, Trivia
  Board, Sketch Telephone, Odd Hand Out and Tile Trail (17 of 57). Inner Clock is rendering again: the host's caption
  covered the top of "INNER". `WIN_OWN` gains haunted (54 of 57; mystery, story and wordhunt to come).
- Checked: frames of each; each title played in a bot game at 1280×720; unit tests. Not checked: the onn.
## 2026-12-19: Heckle Row is now Out You Go (Tom picked the name; still admin-linked TVs only)
- Web search on "Out You Go" in games, toys and apps found nothing in use; the only marks are two cancelled ones for
  cable TV (not legal clearance). Code id stays `knockout`.
- Renamed: game name, title card, clip test names, box words, the Blender title scene's letters (t_knockout, OUT YOU / GO),
  the box picture (art/box/knockout.jpg, re-rendered in the cloud) and the 3D box. Not on the website (lab game).
- The opening line is now "Welcome to Out You Go!". Silent until recorded: ElevenLabs credits ran out today.
- Checked: unit tests; the box picture and 3D box by eye. Not checked: a real TV or phone.
- `BOX_V` is 3, so Out You Go's new box shows straight away on screens that kept the Heckle Row one.
## 2026-12-19: Out You Go comes off the hold list (Tom: "We can make it live")
- Out of LAB_GAMES, so it shows like the rest of Showtime: on the pricing page under Showtime "Coming later", and
  playable once Showtime is out. Showtime itself is still held.
- Checked: unit tests; local pricing page lists it with Showtime; the website demo (`tv.html?local=1&demo=knockout`)
  plays with bots. Not checked: a real TV or phone.
## 2026-12-19: twists cut to Double down and Steal (Tom: "Double down and steal are good")
- The shared twist kit (Real or Rubbish, Map Dart, Sort It Out, Hue Knew?, Deep Cut, Brain Teasers; Nice Try, Fill in
  the Funny and Hands Up already had Double down only) now offers Double down and Steal. Freeze, Side bet and Revenge are
  off (still in js/twists.js, a game can ask for them in cfg.kinds). Steal now pays when you make the round's goal and
  your target doesn't (it was "out-score them", hard to see). The TV banner and phone say the goal.
- Checked: unit tests; Real or Rubbish and screen-fit browser tests. Not checked: a real TV or phone.
## 2026-12-19: Blackjack shelved (Tom: "I'm good cutting blackjack")
- A casino card game reads as gambling in a family product, and store ratings count it as simulated gambling. Added to
  `SHELVED` in js/packs.js (same as Bingo, Go Fish, Hearts): off the launcher, the website, the game list and the free
  count. Code, art and tests stay for now (take the id out of SHELVED to bring it back). The Classics row is empty and
  drops off the launcher.
- Website numbers: 5 free games (was 6), 23 party games (was 24), bundle "23 games with the free ones". Store listing
  counts were already without Blackjack, so they don't change.
- Not done (not asked yet): the word "bet" in wagers elsewhere (side bets were already turned off today).
- Checked: unit tests; shop browser test; local pricing, home, games pages and TV launcher show no Blackjack and no
  Classics row. Not checked: a real TV or phone.
## 2026-12-19: twists are Double down plus each game's own jam (Tom: "double down and then the custom one for each game")
- Steal is off. The six twist games each get one jam that hits a rival's phone at once, before they answer: Real or
  Rubbish Fog (blur), Map Dart Lights out (dark), Sort It Out Shuffle (order scrambled, light blur), Hue Knew? Fade
  (grey), Deep Cut Cave-in (dark), Brain Teasers Smudge (blur). One jam each a game (the last-place player gets one
  more), one jam per target per round, never on someone who has already answered. The TV calls it with both names and
  what it does ("Raj fogged Ana! Their statement is fogged over for a few seconds."); the target's phone says who did
  it and counts down; it wears off 9 s after the play. Config is `jam:{...}` in each game's twist setup; `twDone`
  marks who has answered. No spoken line yet (voice credits ran out).
- Checked: unit tests; new test/jam-e2e.mjs on all six games (banner, target's line and look, wears off, no errors),
  390×844 phone picture of Real or Rubbish. Not checked: a real TV or phone.
## 2026-12-19: service promise moved to fine print (Tom didn't like "Yours for as long as we run, three years at least" up front)
- Pricing page: that bullet is off both plan cards. Home page "One payment, no subscription" card: the three-year sentence is off.
- The promise itself is unchanged (6 Dec: three years from purchase, 90 days' notice) and stays in the fine print: the
  questions page ("What if Couch Commotion ever closes?"), the terms, the small note under the pricing cards, and the
  small license line beside the buy buttons on the account page (that line also carries the license notice, so it stays).
- Checked: unit tests; no other page says it. Not checked: a real phone.
## 2026-12-19: home page Twists card matches today's twists
- Was "steal from the leader, freeze a rival, or bet on who else got it right" (cut today). Now Double down plus the jam
  on a rival's phone. No other site page named the old twists.
- Checked: unit tests. Not checked: a real phone.
## 2026-12-19: new titles for 10 more games (admin TVs only)
- `TITLE_OWN` gains Name Jar, Sketch Sprint, Crowd Pleaser, Picture Charades, Noise Complaint, Hue Knew?, Who Said That?,
  Flicker Phrase, Bracket Battle and Werewolf (27 in all).
- Checked: frames of each; each title played in a bot game at 1280x720; unit tests. Not checked: the onn.
## 2026-12-19: promo video without Blackjack; Top of the List scored "2 Samuel" as "1 Samuel"
- Video: Blackjack's box is out (Odd Hand Out's is in) and it says "Five are free to play".
- Top of the List: an answer typed exactly now counts as itself before a one-letter slip is forgiven. It was wrong for 2 Samuel,
  2 Corinthians and George W. Bush, and failed the unit test about once in 75 runs.
- Checked: unit tests, tower's 150 times; the video's frame. Not checked: a real TV or phone.
## 2026-12-19: one walkthrough for every game, on the TV and the phones (Tom: "Plays itself, phones too")
- Audit first (every game's How-to and sample round, pictures of each step): 11 games played a walkthrough by themselves,
  45 only on "Show me a round", and about 20 stopped before anyone scored, ended on the title card or had captions that
  didn't match the screen. Phones only ever showed the rules card.
- Now every game's sample round plays by itself before a room's first game of that title, then the How-to card with
  Ready (silent, as the sample already explained it). Any TV button or any phone's "Skip the sample" skips it;
  "Show me a round" and "Explain it" replay it.
- Phones show what a sample player's phone shows at each step, drawn by the game itself with taps off, the caption under
  it and Skip at the bottom (js/play.js `psample`, js/tv.js `walkView`).
- All samples live in js/games/samples.js (one standard: 2 to 5 steps, short captions, ends on points or a winner, no
  title card). The old `meta.walk`/`meta.sample` arrays are gone from the games. A step's `stay` no longer runs on into
  the next round (js/tv.js walkStay takes back a beat that leaves the phase). The narrator starts once the step's screen
  has faded in; the caption shows once, in the bottom bar.
- 14 new caption sentences (about 720 characters) are silent until the next recording run.
- `tools/walkshots.mjs <dir> [ids]` (local server): pictures of the TV and phone at every sample step, with captions.
- Checked: unit tests; intro-e2e (phone sees the sample, phone Skip works) and walk-e2e; every game's sample shot on TV
  (960×540) and one phone (390×844). Not checked: a real TV or phone, the onn, sound.
## 2026-12-19: review rework, batch 1: host lines no longer cut off in seven launch and free games (Tom: "Sure" to the plan)
- Working through the 19 Dec review's suggestions, launch packs and free games first. Design changes wait for Tom's picks
  (a private list); this batch is timing only.
- Shared: a cue can carry `listen` (ms): the step's clock waits that long for its line (js/tv.js announce), like a title card.
- GOAT Toss: only the first dare of a toss is spoken, and it waits its turn (dares were cutting each other and the landing
  line about four times a game at 10 players); round end lasts 3.8 s so "Everybody is done..." finishes.
- Nice Try: Last Call's opener is shorter ("Some are true. Some are fakes." dropped; the title card says it) and the first
  reveal waits for it; "Pick the truth" waits for the fact line when everyone writes fast.
- Trivia Board: questions get 0.8 s more before the buzzers open (the line starts after the cue's sound); the Last Card bet
  line waits for the question.
- Crowd Pleaser: the Scramble clock waits 3 s for "Team X, scramble!"; round end 10.5 s so the result line finishes.
- Noise Complaint: "What are we hearing?" waits for the round's line. Fill in the Funny: the final vote line waits for the
  Encore line. Freeze Dance: one short early-tap line a round, none in the 2 s before the music stops.
- tools/gamesim.mjs now copies the TV's "listen first" hold on a game's first screen (taps and clock wait for the opener)
  and cue `listen`. Some cut-offs the review counted at the start of games were the simulator, not the game.
- Simulator, cut-off lines per game before → after: GOAT Toss 3.5 → 0.1, Nice Try 2.4 → 0, Trivia Board 3.4 → 2.7 (lines
  over their screen 8.1 → 3.0), Crowd Pleaser 1.5 → 0.6, Noise Complaint 0.75 → 0, Fill in the Funny 0.7 → 0, Freeze Dance
  2.8 → 0. Game lengths within 0.2 min.
- Checked: unit tests; browser tests for GOAT Toss, Nice Try, Trivia Board, Crowd Pleaser, Fill in the Funny. Not
  checked: hearing it on a real TV; the onn.
## 2026-12-19: review rework, batch 2: rule tweaks Tom picked (Tom: "I'm good with these picks")
- Stone Face: chips unlock from round 2 (round one's calls count one chip; the phone says chips come next round).
- Noise Complaint: one more round at 3 to 4 players (small games ran about two minutes).
- Brain Teasers: anyone right in the first 10 s scores full points (the worth burns down after that; the first solver's
  +200 stays); three wrong guesses a puzzle, then "Out of guesses"; the answer shows once everyone is solved or out.
- Match Mates: a tie for most pairs goes to whoever cleared their boards faster (+1).
- Trivia Board: with 9 or more players every third card picked is an Everybody card.
- Odd Hand Out: talk time 20 s at 4 to 5, 25 s at 6 to 7, 30 s from 8 (everyone tapping Ready still ends it sooner;
  that button already existed).
- Bracket Battle: two answers each at 3 to 4 players (asked for 3 to 5; at 5 it made a 16-slot bracket and a 9-minute
  game), and house answers fill brackets of up to 8, so small rooms have no byes. House answers score nobody.
  Simulator minutes: 3 players 1.9 → 4.5, 5 players 3.1 → 4.7, 12 unchanged.
- Not built: Hands Up already doubles its last round. Fill in the Funny's Encore double waits for Tom (8 Dec he chose
  100 a vote in every round, no ×2/×3).
- Checked: unit tests (new test/rework.test.js); phone pictures for Stone Face, Brain Teasers and Bracket Battle at
  390×844 (the two-answer form only by test). Not checked: a real TV or phone.

### 19 Dec: review rework batch 3 (held packs and lab, timing)
- Simulator baseline for the 27 held-pack and lab games (tools/gamesim.mjs). Most cut-offs there come from bots acting
  instantly; fixed the ones a quick real player can also cause, so a line queues instead of being cut:
  Word Turf hit/miss lines are `low`; Warmer Colder's category line and result wait for the line before;
  Category Crasher's result waits for "But wait..."; Somewhere Between's "The clue is" waits for the reader line;
  Going Once's Head to Head clock waits 3 s for its line.
- Sim cuts per game before → after: agents 5.08 → 0.21, wordhunt 4.04 → 0, imposter 1.04 → 0.04, meld 0.83 → 0,
  auction 1.58 → 1.54 (left: "Going once!" being cut by a new bid is how an auction sounds).
- Pull It Off's 89 cuts are not real: as a side game the TV plays only sounds for its claims, not lines.
- Checked: unit tests, simulator. Not checked: browser e2e for these games, real TV, audio.
- Small fixes, no pick: Letter Lists' review ends once everyone taps "👍 Looks good" (meta.readyPhases + new
  meta.readyLabel, shown by the shared Ready button in js/play.js); Rope a Point's how-to says up to eight debates.
  Already there, nothing to build: Warmer Colder lists the answers on the TV; Out You Go shows the challenge on the
  TV during ready; Somewhere Between shows the clue big. Phone picture: Letter Lists review at 390×844.
- Batch 4 awards (Tom's picks): Nice Try gives "🤥 Best liar" (most players fooled) and "🔎 Truth finder" (most
  truths found) to the shared ceremony via endAwards; Freeze Dance gives "🗿 Statue award" (never early, froze every
  round, quickest on average). Who Said That? already had "Mystery person". Ties give nothing. Checked: unit tests
  (test/rework.test.js), simulator, bluff e2e. Not checked: the ceremony on a real TV.
- Name Jar (Tom's picks 1-3): "Skip, let the TV pick" on the naming screen (the jar is topped up from the bank);
  the waiting team types silent guesses during a turn, first right one per name scores their team +1 ("snipe");
  when the jar empties, the round's best turn is spotlighted (a clear best of 2+). REV '2026-12-19-skip'.
  Checked: unit tests, bowl e2e, phone pictures at 390×844 (turn with guess-along; naming screen with Skip in a
  stand-alone render, since phoneshots catches it during listen-first). Not checked: real phones or TV.
- Tile Trail (Tom's pick 8): the last grid's result ends with "Best words tonight": each player's longest word of the
  game, one card a beat (1.1 s, the step waits for them), longest last in gold with a "Longest!" stamp (only when
  it is longer than the rest). TV checked in a stand-alone render at 1280×720. Werewolf picks 24/25 were already
  there (ghost guesses, day clock + Ready to vote).
- Picture Charades (Tom's pick 13): guessers get "🙋 I got it!"; their face shows on the TV and they move to the top
  of the actor's who-got-it list (gold). Clears on each new picture. REV '2026-12-19-hand'. Phone pictures 390×844.
- Crowd Pleaser (Tom's pick 12): after its call, the waiting team types silent guesses during play (12 each a round);
  every answer they had that nobody found by the end scores them 5 (× the round's multiplier), shown under the call
  at round end. REV '2026-12-19-silent'. Checked: unit test, crowd e2e, phone form in a stand-alone render 390×844.
- Sketch Sprint (Tom's picks 14, 15): 20 s into a drawing, anyone still guessing gets four word choices (the word and
  three others picked by a hash of it), one pick, half points; typing still works. After the last drawing, a
  25 s gallery: every drawing in a strip, phones vote for one not their own; the clear favorite gets "🖼️ Best
  drawing" in the ceremony (no points). Gallery line "The gallery! Vote for your favorite drawing on your phone."
  is unrecorded (silent until the next recording run). REV '2026-12-19-four'. Checked: unit test, dash e2e, TV
  gallery and phone vote in stand-alone renders (1280×720, 390×844).
- Hue Knew? (Tom's pick 20): the phone mixer is a color wheel (around = color, middle-out = strength) plus a light
  slider, in place of three sliders. Same messages (h, s, l), so no REV bump. How-to and the sample caption say
  "color wheel and the light slider" (that caption is now silent until re-recorded). Checked: phone pictures
  390×844 (no scroll), shade e2e. Not checked: dragging on a real phone.
- Map Dart kid mode (pick 28): with Settings → Kids on, only about 60 famous places (KID_PLACES) and a wider
  bullseye (×2) with points reaching farther (×1.4). Falls back to all places if a map has too few.
- Who Said That? (pick 30): with Kids on, questions about childhood, jobs, houses, phones or hard words are left out
  (KID_SKIP; 49 of 71 stay).
- A to Boom (pick 34): a player who is out gets "👍 Nice one +10" beside the newest word (thumbs down is the
  existing "Doesn't fit"). The TV shows the thumbs count. REV '2026-12-19-thumbs'. Phone picture 390×844 checked.
- Pattern Parrot (pick 39): the TV lobby suggests "Mode: work together" when kids and grown-ups are in the room
  (shared `meta.optHint` under a game's options). Unit tests for all four in test/rework.test.js.
## 2026-12-19: Nice Try on a new TV (Tom, flags 196 to 198)
- "Didn't see the new clips": his onn 4K Plus was not linked to the admin account until 8:36 PM, so the first game had none. In the
  second the title was still downloading when its 0.9 s was up, so the drawn card showed. The chosen game's title, round card and
  alarm clock are now fetched while the room gathers (`warmClips`), and a title gets 1.5 s.
- Laggy confetti (197, 198): a round card held for reading ran its video at a sixteenth speed, two pictures a second. It now plays at
  full speed and waits on a still picture just before the plaque leaves (`HOLD_AT`).
- Alarm clock with nobody late: Last Call cuts its clock short once everyone has answered, which counted as time running out. The alarm
  and its line now need the clock to reach its own end (`fullClock`), in every game.
- 196 "my answer was a lie and the truth": the author of a lie can also have found the truth, and their face was on both cards with no
  reason. The spotlight says "Picked by" over the faces, and names a lone finder. A guess at what he saw.
- Checked: a game with every clip 1.5 s late, Last Call with everyone in, a phone that never answers (alarm still shows), unit tests.
  Not checked: the onn, sound.

## 2026-12-19: planned nights keep their games; 9 more titles (titles on admin TVs only)
- Bug, for everyone, since 17 Dec (e0346049): the join screen's ring carries `data-game`, so a press on its start button also ran
  "choose this game". Starting a planned night from the TV dropped the rest of its games, and Pull It Off never left the join
  screen (pressing again ended the missions). Only `button[data-game]` chooses a game now.
- Titles (`?v=6`) in the Stone Face look: Name Jar, Sketch Sprint, Hue Knew?, Warmer Colder, Pull It Off, Draw What I Say, Mix-Up
  Monster, Rope a Point, Out You Go. Pull It Off's plays as the missions are switched on (it has no game screen of its own). A game
  that opens on a "VS" card holds it until its title is over (`body.titling`).
- Checked: each title played in a game with 7 bots, a planned night before and after the fix, dares-e2e, unit tests. Not checked: the
  onn, sound.

## 2026-12-19: 9 more titles and 6 new round breaks (admin TVs only)
- Titles (`?v=5`): Nugget Hunt, Control Room, Fill in the Funny, Hands Up, Sketch Telephone, Odd Hand Out and Tile Trail in the
  Stone Face look; Crowded Floe and Tucked Away stay bright (kids' games). Round breaks of their own (`RB_OWN`): Color Fetch,
  Pattern Parrot, Match Mates, Rock Paper Showdown, Noise Complaint, Crowded Floe.
- GOAT Toss, Freeze Dance and Tucked Away round breaks held back and redrawn (goats floated, icicles hung in the air, nothing to
  hide behind); they follow when rendered.
- Checked: frames looked at, each clip played in a game with 7 bots on the Mac, unit tests. Not checked: the onn, sound.

## 2026-12-19: 8 more titles in the Stone Face look (admin TVs only); scenes drawn for the rest
- On TVs: Face Down (kitchen table, no casino look), Bracket Battle, Nice Try, Werewolf, Category Crasher, The Moon Diamond, The
  Cookie Jar, Haunted Quiz. Titles are now fetched at `?v=4`.
- `tools/clips/stone.py` holds the scenes for every other grown-up game; they go in as they finish rendering. Picture Punchline has
  none (it becomes a round of Fill in the Funny) and Silly Story keeps a bright one (Kids' corner).
- Checked: frames of each clip, each title in a bot game at 1280x720 (60 fps on the Mac), unit tests. Not checked: the onn, sound.
## 2026-12-19: titles in the Stone Face look for grown-up games, first 8; last 3 winner scenes (admin TVs only)
- Tom found some of the bright titles childish, liked Stone Face best and said yes to redoing every grown-up game that way:
  dark places, real materials, the name made of something. Kids' games stay bright. No casino props (felt, chips).
- New scenes live in `tools/clips/stone.py`. On TVs now: Brain Teasers, Who Said That?, Crowd Pleaser, Picture Charades, Real or
  Rubbish, Trivia Board, A to Boom, Inner Clock. Titles are fetched at `?v=3` so kept copies of the bright ones are replaced.
- Winner scenes for The Moon Diamond, Warmer Colder and Silly Story: every game now has its own.
- Checked: frames of each clip; each title played in a bot game at 1280x720 with the host's caption on; unit tests. Not checked:
  the onn, sound.
## 2026-12-19: review picks, on-screen info and batch 6 part 1
- On-screen info (review 19 Dec suggestions): Trivia Board's pick screen shows the leader's lead and the cards and
  points left before the Last Card. Inner Clock's result shows everyone's stop as dots on one line around the target
  (two-column list from 4 players to make room). Tile Trail's phone names up to three words only you found. Werewolf
  phones show "In this game" (roles dealt, one line each) during the day. Nice Try's sample-lie hint needs nothing:
  the "Stuck? Tap an idea" list is already there. Checked: TV renders 1280×720 (trivia, clock), phone pictures 390×844
  (werewolf day, Tile Trail result). Not checked: real TV, real phones.
- Batch 6 part 1 (held + lab picks, Tom 19 Dec): Fake Out pays a vote for the imposter even when they escape.
  Bluff Cards uses two decks and 9-card hands from 6 players. Mystery Night: each act ends on a shared Ready
  ("✋ Done with this act"), and each guest may ask one other guest one yes/no question per act (the asked phone
  shows only the question until answered); REV 4. Word Hunt: secret guesses on the phone, one a minute; a right one
  scores +1 at the end and is named. Dares: after 10 min phones get a "secret missions waiting" nudge. Cookie Jar:
  "🍪 Biggest cookie monster" award. Describe It: everyone describes twice at 3-4 players; shapes grow 3 → 5;
  "🙃 Most creative copy" award. Monster Mash: two rounds (one in Short), round 2 has a theme; the top namer wins
  ties. Silly Story: phones vote on one of three titles first (15 s); REV '2026-12-19-choose'. Debate: rope wins
  break ties; the verdict shows the winner's "🎤 MIC DROP" line. Deep Cut shows the most common answer (or "Nobody
  said …"). Line Up pays 50 for one place off. Letter Lists from 7 players: answers worth double, a pair (exactly
  two of you) scores half. Checked: all unit tests; e2e for clock, grid, trivia, story, mystery, wordhunt,
  bluffcards, cookiejar, imposter, lineup; TV renders 1280×720 (story choose, debate verdict); mystery phone
  pictures 390×844. dares-e2e fails at picking a game (also fails on the code before this batch; not fixed here).
  Not checked: real TV, real phones; Monster theme lines and Silly Story title line unrecorded.
- Sketch Telephone from 9 players (Tom's pick on the review card): each chain shows whole at once (one card, then
  hearts and "Did it make it?") instead of step by step. 9 s before Next works. The first chain still opens with the
  big-reveal title and line. Checked: unit test (10 bots play to the end), sketch e2e (5 players, unchanged), TV
  render 1280×720 of a 6-step chain. Not checked: real TV; the reveal line still says "see each step".
- Batch 6 part 2a (held + lab picks): Going Once flashes a banner on your phone when a must-have comes up and you
  have none (pick 36). Somewhere Between at 2 players: the clue giver gets half, so games stop tying (46). Tucked
  Away above 6 players: the easiest half shows at once in a quick list, then the best hidden one by one (51); the
  found-by faces (52) were already there. Control Room: up to 10 players (12 more control names), a blooper reel of
  three missed orders at the end, and Best ears / Loudest awards (38-40). Hint Squad: the TV keeps its best team
  score per word count and shows "team best" and "New team best!" (44). Word Turf: the waiting team marks the words
  it thinks the clue means (replaces the all/fewer call; reading it better than the guessers earns the bonus guess),
  and a new captain gives each clue (41, 42); REV '2026-12-19-marks'; the how-to line changed (now silent until
  re-recorded). Already there, nothing built: Top of the List "I'm out of ideas" (33), Nugget Hunt own pan result
  first (35). Checked: unit tests, agents/crew/meld e2e, phone pictures 390×844 (Going Once bid, Word Turf captain;
  the marking screen in a stand-alone render), TV renders 1280×720 (Control Room 10 players, blooper reel, Tucked
  Away quick list). Not checked: real TV and phones.
- House Divided above 8 players (pick 48): two writers get the same offer and the room votes YES/NO on both catches
  on one screen, side by side; each writer predicts their own yes count. No friend reads or audience vote in that
  mode. 12 players: 6 vote screens a round instead of 12. REV '2026-12-19-pairs'. Checked: unit test (10 bots),
  bot games at 5/9/12, TV renders 1280×720 (vote, result), phone vote 390×844. Not checked: real TV and phones.
- Silly Story (picks 21, 23): moved from Showtime to the free Kids' corner (js/packs.js; shelf line now "Short, easy
  games for little ones"; holiday page lists it). Showtime is down to five (Picture Punchline also leaves when it
  folds into Fill in the Funny). From 4 players, one player a story (in turn) gets a secret word on their phone to
  sneak into one of their answers; after the funniest-word vote everyone else guesses who the sneak was (+50 right;
  the sneak +100 for getting it in and +100 more if most missed them). TV result names the word and the sneak.
  REV '2026-12-19-sneak'. Checked: unit tests, story e2e (3 players, unchanged), bot games at 3/4/6/12, phone
  pictures 390×844 (mission, guess at 12 players), TV result in a stand-alone render. No new spoken lines.
- Picture Punchline folded into Fill in the Funny (review picks 13/14, Tom 19 Dec): in round one every third prompt is
  one of Picture Punchline's cartoons ("Caption this picture"), so about two pictures per player; the spotlight reveal is
  Fill in the Funny's own. TV shows the picture beside the prompt, phones above it. The vote line is silent for a
  picture (no clip). REV '2026-12-19-pics'. `caption` added to SHELVED and taken out of Showtime (now 4 games: ask Tom
  whether to fill it). Checked: unit tests, funny-e2e, phoneshots, stand-alone TV/phone renders of a picture prompt
  (write, vote, result). Not checked: a real TV or phone.
- The Cookie Jar, two jars at once from 8 players (review pick #11, Tom 19 Dec): the line (smallest promise first)
  splits in turn into Jar A and Jar B, each with half the cookies and its own 15 s clock, so the pass takes about half
  as long. Phones say which jar you're at and what it started with; the TV shows who is at each jar. Vote, count and
  scoring are unchanged (one room, one thief). REV '2026-12-19-twojars'. The jar count per room (5 at 3–4, 4 at 5+,
  flag 194) stays as built. Checked: unit tests (new two-jar test), cookiejar-e2e, stand-alone TV and phone renders at
  10 players. Not checked: a real TV or phone, a full 8+ player browser game.
- Launch packs re-dealt (Tom 19 Dec evening: nothing sold outside his own test buys, so launch packs may change):
  Going Once moves from Quiet Night (held) to Big Night In, Brain Teasers from Big Night In to Quiet Night. Free shelf
  unchanged (Fill in the Funny stays free). Only js/packs.js changed; the server sells packs by id, so no deploy.
  Checked: all unit tests. Not checked: Tom's own test purchase of Big Night In on a real TV.
## 2026-12-19: Fair Point, a new Showtime game (admin TVs only)
- Tom picked "Hot Take" for Showtime on a card today. Renamed Fair Point: HOT TAKES is a What Do You Meme party card game
  ("the party game of spicy opinions"), and "Hot Take" is already a round in Show of Hands. Fair Point also sits beside
  Rope a Point in the same pack; easy to rename if Tom wants.
- How it plays (4 to 10): your phone deals you a ridiculous opinion; write a one-line case. Then you get someone else's
  opinion and case; write a one-line comeback (it opens once their case is in; missing cases are written by the house at
  70 s so the comeback writer always has time). Each opinion goes up with both lines; the others tap Fair point or Not
  buying it (100 a vote to the case or the comeback); the two writers call which way the room goes (+50). Two rounds up to
  six players, one from seven. Final: everyone defends one opinion, the room votes the most convincing (200 a vote, +100).
  Double down on one of your lines a round (shared twist kit). Starter phrases and "Stuck? Give me one" on the phone.
  201 opinions, 18 finals. Audience votes show on the result, score nothing. Bots play for testing.
- Look: opinion page of a newspaper (cream headline strip, red-ink stamp), paper theme, css/fairpoint.css. Music borrows the
  cut Don't Say It theme (not heard). Drawn box (tools/boxart.html, tools/boxes.json); no Blender title scene yet.
- In Showtime (js/packs.js) and LAB_GAMES, so only admin-linked TVs see it and the website doesn't list it.
- 9 host lines are silent until the next ElevenLabs top-up and recording run (intro, round two, first up, final, vote,
  winner, outro, how-to line, three sample-round captions; verdict lines fall back to recorded ones like "Point taken!").
- Checked: unit tests (test/fairpoint.test.js, all others), test/fairpoint-e2e.mjs (4 phones), bot play-throughs at 5 and
  8 players to the podium, phone pictures 390×844, frame rate 54 to 60 fps (tools/perf.mjs). Not checked: real TV, real
  phones, sound.
- Sketchy Alibi (new game, id `alibi`, 19 Dec; concept "Doodle Court", Tom's pick): renamed because "Doodle Court"
  is a party drawing app on Google Play; "Sketchy Alibi" found nothing (web search only, not legal advice). 3–10
  players. Each round everyone draws evidence (60 s) for a silly charge against a player picked from a shuffled ring,
  then writes an alibi for the charge against them without seeing it (3 tap ideas + own words). The TV tries each
  case: charge, exhibit, alibi, then the jury (everyone but the accused and the artist; audience majority = one vote)
  says Guilty or Not guilty. Artist +100 a guilty vote, accused +100 a not-guilty vote, +100 to the verdict's winner.
  Two rounds up to 5 players, one above. Final: the leader is charged, everyone else draws, the leader writes one
  alibi; players pick the most damning exhibit (+200 to its artist) and vote (+200 to the leader per Not guilty).
  Twists: Double down (on your evidence or your alibi) and Ink Spill (locks a player's pad). 147 charges, 78 alibi
  ideas (js/games/alibi-bank.js). Own case-file look in css/alibi.css; Blender box (tools/clips/titles.py t_alibi,
  art/box/alibi.jpg) and menu backdrop art/alibi-art.jpg. In Showtime and in LAB_GAMES (admin TVs only, off the
  site) until Tom plays it. About 30 host lines are written but not recorded (silent; recording waits on an
  ElevenLabs top-up). No title clip or winner scene, no e2e script. Checked: unit tests (incl. 200 bot games at
  3–10), browser play-throughs at 4 and 5 players to the podium (TV 1280×720 and phones), phoneshots 390×844.
  Not checked: a real TV or phone, any sound.

## 19 Dec night: review clear fixes (13)
- Nice Try: first-fact tip on the write screen. Hint Squad: a guess in the first 2.6 s is held until the clue beat ends
  (`GUESS_HOLD`). Copycat: house record on the end screen (localStorage on the TV). Bracket Battle: 👠 Cinderella award
  (a player's answer nobody backed that won at least one match). Picture Charades: best guesser's face under the turn's
  cards. Odd Hand Out: `meta.room` → "Same room only" tag in the picker and on the site. Out You Go: the challenge
  instruction big and yellow on the TV during ready. Letter Lists: "★ Only X thought of …" callout for a unique answer
  in the double category. Mix-Up Monster: end gallery beat (`endBeat`, top 8 by votes). Brain Teasers: reveal shows who
  solved in order with faces and points. Rock Paper Showdown: room split bar after each throw. Stone Face: each claim
  button shows its points if nobody calls it.
- Checked: unit tests; phoneshots 390×844 for bluff, crew, straight; stand-alone TV renders (1280×720) of charades,
  letters, monster gallery, rebus, rps, knockout ready, and the Stone Face claim pad. Not checked: a real TV or phone,
  sound; Charades best-guesser line and Letter Lists callout not seen on screen (bots never produced them in the render).

## 19 Dec night: review content batch
- Fill in the Funny +179 prompts (564, each with 3 bot answers in funny-bots.js). Hands Up: Hot Takes 60→151, Would You
  Rather 64→149, Most Likely To 95→150. Flicker Phrase +100 puzzles (220, max 3 rows). Haunted Quiz +97 Kids-mode
  questions (183). Who Said That? +59 family questions (130). Silly Story +30 stories (60). Somewhere Between +40 scales
  (130). Top of the List +11 family lists (`family: true`, dealt first with Kids on). Category Crasher: 4 new categories
  (Music, School, Vehicles, Clothes) and recent categories are skipped across games (`usedCats`). Trivia Board: 6 world
  categories on the Standard board. Hue Knew?: 6 more known colors (REV bump). Kids on: Closest Wins (`kidQ`), Sort It
  Out (`KID_SETS`), Hot Potato (`KID_HARD` to the back) and Odd Hand Out (`KID_SWAP`, 15 pairs) pick kid-friendly content.
- Not done: Tucked Away scenes and Heckle Row challenge types (art/design work, not content); Scavenger soft/round hunts
  were already there. New spoken lines are silent until the recording run.
- Checked: unit tests, the six new Hue Knew? drawings rendered. Facts in the new trivia were checked from memory of
  well-known facts, not looked up. Not checked: a real TV or phone.

## 20 Dec: last review items
- Word Turf: 291 common clue words now have their own spoken line (`EXTRA_LINES` in agents.js); the guess line says the
  word only when it is one of them, otherwise stays silent (it used to say "word, number" with no clip). Noise Complaint:
  each reaction pool (all, some, none got it) grows from 3 to 6 lines. Hot Potato: plainer ready line.
- Checked: unit tests. New lines silent until the recording run. Not checked: a real TV or phone, sound.

## 20 Dec: one place per game (admin TVs only)
- Tom: "just do them all". Every game except Werewolf now plays in its title's place: a still picture behind play and
  the standings (`art/world/<id>.jpg`, `worldBack()` in js/tv.js, a layer of its own `#worldbg`), panels and trim in the
  place's colors (`css/world.css`, written by `tools/worldlooks.py`), and a strip of it on top of the phones
  (`<id>-s.jpg`). Still pictures only, so nothing new moves during a game.
- Tom on Color Fetch's sunburst: "Far too childish". The 11 bright games were redone dark in `tools/clips/night.py`
  (previews: "Yes much better"). Their titles on TVs are still the old ones until the new clips are rendered.
- Winner scenes for Nice Try, Trivia Board and Werewolf (`art/celeb/scene/`, `WIN_SCENE`): a podium in the game's place.
  `tools/clips/podium.py` holds these for every game, and the signs between rounds (`RB_SIGN`, empty until rendered).
- Checked: unit tests; two moments of play at 1280x720 in nearly every game; standings in a real Trivia Board game and
  over four other games with made-up scores; phones at 390x844 with the notch's numbers in about a dozen games.
  Not checked: Pull It Off's background in play, a real TV or phone, frame rates on the slow TV, sound.

## 20 Dec: 36 more winner scenes and 12 dark titles (admin TVs only)
- Winner scenes now in 39 games (`WIN_SCENE`). The headline sits a little lower so the host's caption no longer covers it.
- New titles: Word Turf, Going Once, Hint Squad, Deep Cut, Closest Wins, Letter Lists, Sort It Out, Somewhere Between,
  Map Dart, House Divided, Top of the List, and Flicker Phrase rendered again in the dark look.
- Checked: unit tests; Going Once and A to Boom played to the end; every winner scene with made-up players on the steps.
  Not checked: the new titles inside a game, a real TV, sound, frame rates on the slow TV.

## 20 Dec: last four winner scenes of the first batch, tables under the backgrounds (admin TVs only)
- Winner scenes for Closest Wins, Brain Teasers, Who Said That? and Stone Face: 43 games now.
- In about 12 backgrounds the things hung in the air (the block with the carved name was left out with the name). The
  block is back, plain (`blank()` in tools/clips/podium.py). `WORLD_V` 2. Pull It Off has a winner scene design now, to
  be rendered with the dark redos.
- Checked: unit tests, the 16 backgrounds redone, two of them in play, six new titles inside their games, the four
  scenes with made-up players. Not checked: a real TV or phone, sound, frame rates on the slow TV.

## 20 Dec: Tom's last three review calls ("Ok with all those open items")
- The Cookie Jar keeps its name and is off `LAB_GAMES`: it now lists on the website with Mystery Night (still "Coming
  later"). Pull It Off leaves Mystery Night (now five games) and becomes free with any pack (`ANY_PACK` in js/packs.js):
  any owned pack or a pass opens it, others get the usual free try, lock screen says "Free with any pack". Held like a
  later pack until `ANY_PACK_OUT` is turned on (admin-linked screens only; website "Coming later"). Rock Paper Showdown:
  lobby option Throws: normal / best of 7 (seven throws, last one double).
- shop-e2e's held-back check used Going Once, which is in Big Night In since 19 Dec; it now checks Pull It Off.
- Checked: unit tests, rps-e2e, shop-e2e, mystery-e2e. Not checked: the new lock-screen wording on screen, a real TV or
  phone.

## 20 Dec: titles always show (Tom: Nice Try "jumped right into gameplay. No clip or intro") (admin TVs only)
- The title clip had 1.5 s to start or it was dropped, and the game showed while it tried. On the onn 4K Pro that
  same clip needed 0.85 s in the clip test with nothing else going on (18 Dec); with a game being built at the same
  moment it can run over. Made to happen here by holding the file back: game on screen for 1.5 s, then the plain card.
- Now the join screen gets the next title's video ready from memory (`readyTitle`), the screen is covered from the first
  moment, and after 2.5 s the title's still picture shows instead (`art/clips/title/<id>.jpg`, made by
  `tools/clips/stills.sh`; `test/titles.test.js` fails if one is missing). It was the same code for every game.
- Admin TVs record how each title went (`cliplab` events, page `title`: played / still / failed, with the ms).
- Checked: Nice Try at normal and 6x slower speed, with the clip 12 s late and never arriving; five more games at 6x
  slower; unit tests. Not checked: the onn itself.

## 20 Dec: the title holds, then a ready screen in every game; 44 signs between rounds (signs on admin TVs only)
- Decided (Tom, 20 Dec; "does really fast and jumps right into the game ... hold it on that screen for a bit", "What if
  user wanted an overview", and yes to the design): Start → title, held 2.5 s on its last picture → the sample round by
  itself the first time → a ready screen with Start and How to play, on the TV and on every phone. It waits; only a
  planned night moves on after 75 s, and ten minutes alone goes back to the join screen. Any phone's Start starts the
  game; games with sides keep Ready for everyone. Play again skips it. Customers get this too (with the drawn title card).
- The title is no longer shown again when the game starts; a first card with its own words ("Fact 1") still comes.
- Signs between rounds (`art/clips/rb/<id>-sign.mp4`, `RB_SIGN`) in 44 games, admin TVs only.
- Reports from Tom's onn: the title started 1.0 s and 0.2 s after Start, so the fix from this morning works there.
- Checked: intro-e2e (rewritten), walk, notv, nextvote, remote, thinice, watch, shop, bluff; unit tests; the ready screen on
  the TV at 960x540 and on phones at 390x844 and 375x667 in several games (Word Turf's team picking scrolls 19 px at
  375x667); title clip missing; six signs in real games and all the others as pictures. `INTRO=1 node
  tools/phoneshots.mjs` takes these screens. Not checked: a real TV or phone, sound.
- Failing before and after, not from this: teams-e2e (picks a game that was removed) and moments-e2e.

## 20 Dec: the sample round plays before every game; phones that only watch are no longer marked away
- Decided (Tom, 20 Dec: "Why only the first time? It should be every time"): the sample round runs before every game,
  with Skip on the TV and every phone. Settings → Sample round turns it off (was "How-to screens: first time").
- Play again now also stops on the ready screen, without the sample round (it used to go straight in). My choice, told Tom.
- Found while testing: a phone said hello only after the TV had been silent for 8 s, so on a busy step a phone that only
  watched was marked away after 30 s (and in a game with sides one Ready could start it). Phones now check in at least every
  10 s (js/play.js). Reproduced before, gone after.
- Checked: intro-e2e (three runs), walk, nextvote, notv; unit tests. Not checked: a real TV or phone.

## 20 Dec: the sample round is a button on the ready screen, never by itself
- Decided (Tom, 20 Dec: "Or do we just hold on that screen and give user option to play the sample round"), replacing the
  entry above, which was live for about an hour: title → ready screen, which waits, with Start and Play a sample round on
  the TV and every phone. Play again stops there too. Settings: "Sample round" is now "First-game tips" (the on-screen tips).
- "Explain it" on the join screen is gone (the ready screen does it); "Show me a round" stays.
- The host's caption no longer repeats the line the ready screen already shows.
- Fixed, old: Play again on a paid game whose free try was used up did nothing and left the end screen up. It now goes to
  the join screen with the unlock code (`putAway` in js/tv.js; `test/again-e2e.mjs`).
- Errors while handling a phone's press are logged to the console (they were swallowed).
- Known: test/bluff.test.js fails about 1 run in 30 by chance (a short answer that also appears in ordinary text).
- Checked: intro-e2e (three runs), again, walk, notv, shop, away; unit tests; pictures of the TV and phones at 390x844 and
  375x667 (Word Turf scrolls 19 px at 375x667). Not checked: a real TV or phone, sound.
## 20 Dec: Nice Try flags 199-202 and the jump on the first fact
- Tom: "in the first question it may have showed everyone's answers then did a quick transition and then back to the
  answers". That was the Time's up clip: when the Pick clock ran out it played between the answer list and the reveal of
  the same answers (later facts, everyone picked before the clock). Nice Try now plays Time's up only when the writing
  clock runs out (`TIMESUP_CLIP` in the game, read in js/tv.js; phone clock and nudges unchanged). Same fix for flag 202
  (the clock clip between 9 s Last Call calls).
- Flag 199: the "Next fact · 14" count on the scores button is gone (meta.hold; the scores clock moves on first, so it
  only flashed). The "Fact 3 · Write a convincing lie" card between facts is gone too; Fact 1 and Bet the Tale keep theirs.
- Flag 201: the five number facts written in words (octopus hearts, pineapple years, snails, giraffe neck, crayons) now
  use digits for the truth and the ideas, so the number keypad shows; '6:30' and 'a million' ideas are digits too. A lie
  typed as digits gets commas (1,000), a small number word becomes digits.
- Flag 200 (honey fact seen several times): the sample round, which now plays before every game, marked all six of its
  facts as seen while showing one, so each game used up 11 of the 186 facts. It now marks only the one it shows
  (`opts.walk` passed by js/tv.js to every game's setup; only Nice Try reads it so far). Other games with a sample round
  may do the same; not checked.
- Checked: unit tests, bluff-e2e, intro-e2e, a full local 4-player game. Not checked: a real TV or phone, sound.

## 20 Dec: the TV picks up new versions, and goes back to the menu after time away
- Tom: updates often didn't show up on the TV, and after pressing Home or turning the TV off on a game's end screen, it
  was still on that end screen hours later.
- Why updates were missed: the update check (js/fresh.js) only ran on the menu-type screens after 10 minutes without a
  remote press, so a TV left on an end screen never updated, and coming back and picking up the remote held it off
  again. Also, its starting point was the server's answer at its first check, so a page that opened from the browser's
  10-minute cache just after a push took the new version as its own and never reloaded. It now starts from the copy
  the page runs (the browser's cached file); after an update reload it keeps the server's answer, so it can never loop.
- Back after time away (js/tv.js): away 15 minutes from anything but a game in progress, or an hour from a game in
  progress (TV app in the background, TV off or asleep, or the app closed and reopened): back to the menu with a fresh
  copy of the newest version and the logo intro, as if just opened. Room code and players stay. My thresholds, told Tom.
- A finished game's end screen left on with no remote press and no phone moving it on goes back to the menu after 15
  minutes, so the menu's own update check can run.
- Checked: unit tests; new test/backlater-e2e.mjs (20 and 70 min away mid-game, 16 min from the end screen, the end
  screen left alone, reopened after 20 min); a local check that a changed file reloads the page once and not again.
  Not checked: the onn or a Fire TV (whether the TV app reports its pause the same way there), couchcommotion.com's own file labels.
## 2026-12-20 · Logo sting sound in step; title stings start with the picture
- Tom (voice call): the 3D logo sting had no sound while it animated, only at the very end. Cause: the sound was a new
  audio player that only began loading once the video was already playing (seconds on a TV box), and the lobby music
  started on top of it. Now a sound made for this clip (`audio/sfx/logo-sting.mp3`: whoosh as the couch falls, thump on
  landing, two bounces, a hit as each word lands, confetti pop, short brass button; mixed from our own effects to the
  clip's frames) is decoded while the video loads and started at the video's own position once frames move
  (`loadClip`/`playClipAt` in js/sfx.js). Lobby music waits until the sting ends. Still admin-linked TVs and `?sting` only.
- Title screens already play their family sting, but it started at the press while the title clip was still loading and
  was dropped if not in memory within 450 ms; the ready-screen music started at the same moment. Now the sting starts with
  the clip (or the still or drawn card), may wait 2.5 s to load, and the music waits until the title is over.
- Checked in desktop Chrome only (sound start times logged against the video clock, incl. a 2 s slow download). Not heard
  (Claude can't hear audio) and not on a real TV. Preview with sound: project files `sound-previews/logo-sting-new-sound.mp4`.
- Crowd shouts for signature callouts: list sent to Tom for his pick; nothing built.

## 2026-12-20 · Crowd shouts on big verdict stamps (admin TVs only)
- Tom picked the list: a layered crowd calls out A LIE! (Nice Try, a lie that fooled someone), NICE TRY! (Last Call lie),
  BUSTED! (Stone Face bust card), LIAR! (Face Down), FIB! (Real or Rubbish, a fib that fooled someone), GUILTY / NOT
  GUILTY (Sketchy Alibi), GUILTY / INNOCENT (Cookie Jar), FAIR POINT, ODD ONE! (Odd Hand Out catch), BINGO!. Not on
  "Out", TIED, NOT THEM or plain TRUE.
- Made by `node tools/eleven.mjs crowd` (audio.yml job `crowd`): each line in audio/CROWD.json said by 7 voices (never the
  host's or the night narrator's), takes in audio/crowd/; `python3 tools/crowdmix.py` layers them (small offsets and
  pitch shifts, a small room) into audio/sfx/crowd-*.mp3. 77 takes, about 580 credits.
- Wiring: `shout()` in js/tv.js, on admin-linked screens (and ?clips) only. A stamp on a reveal beat carries
  `data-shout`; a spotlit row shouts when its stamp lands; a cue/cueEvent can name `shout`/`shoutAt`; a game's own timed
  moment sends a `cc-shout` event. Same shout twice within 0.9 s plays once.
- Checked: unit tests; e2e for bluff, bluffcards, cookiejar, fairpoint, fib pass. bingo-e2e fails before reaching this
  (Bingo is shelved, so its card isn't on the launcher). Not heard (Claude can't hear) and not on a real TV.
  Preview: project files sound-previews/crowd-shouts.mp4. Known overlap: Cookie Jar's host also says "Guilty!" there.

## 2026-12-20 · Gum Shy: pilot quick-tap game with live 2D on the TV (admin TVs only)
- Tom picked one pilot quick-tap game with live on-TV animation (after the Taparoo trailer look) to prove the onn draws
  ~20 moving characters smoothly and that tap lag feels fine. Built as Gum Shy (id `gum`, js/games/gum.js, css/gum.css),
  in the lab pack New Kinds: admin-linked TVs only, not on the website.
- Rules: everyone taps at once to blow a bubble (one tap, one puff). Each player gets a hidden limit inside the round's
  range ("pops between 18 and 40"); one puff past it pops, gum on the face, 0 that round. Otherwise 10 a puff, biggest
  bubble left standing +100 (shared on a tie). The phone wobbles 3 to 8 puffs before your limit. 5 gums (3 short), the
  last pays double. Awards: Steady Nerves, Pop Star. 2 to 12 players.
- How it draws: one canvas on the TV, moved between screens, never rebuilt. Characters are the players' own clay
  avatars painted once into bitmaps; bubble, splat, "POP!" and name tags are pre-drawn bitmaps; nothing is redrawn when
  nothing moves. Backing store capped at 960 px wide (×1.5 on a high-density screen).
- Tap path: the phone counts its own taps and knows its own limit, so its bubble and the pop never wait on the network.
  It sends its count at once after a pause, then every 0.25 s. New shell hook `liveAct` (js/tv.js handleAct): a game
  can take a live count without the full update (no save, no redraw, no views sent); a pop goes the normal way.
  Bots puff once a second (the shell's bot beat), so a bot room looks chunkier than real phones.
- Checked: unit tests; new test/gum.test.js and test/gum-e2e.mjs (three phones: tap reaches the TV in 50 to 70 ms on one
  computer, pop, points); phoneshots at 390×844 (no scrolling after a fix); tools/perf.mjs with 8 bots on a 6× slowed
  computer: 30 to 44 fps while blowing (Crowded Floe 52 to 56 while picking, about 43 in its reveal), 53 to 58 fps
  unslowed with 12. Not checked: the onn (the real test), a real phone, real network lag, sound (Claude can't hear).
  Host lines are written (SAY in gum.js) but not recorded, so silent. No box art yet; no Blender art yet.

## 2026-12-20 · Medal Rush: a sports day of skill events (admin TVs only)
- Tom played Gum Shy on the onn (53-57 fps while blowing: tech fine) but didn't love it (luck). He picked a sports day
  with a different solo event each round, everyone at once on their own phone, all shown together on the TV. Built as
  Medal Rush (id `medals`, js/games/medals.js + js/games/medals-events.js, css/medals.css), New Kinds lab pack.
- Events: Free Throws (swipe up, the hoop drifts after 8 s; baskets), Bullseye (six darts, wobbling sight; ring points),
  Long Jump (tap RUN, JUMP before the board; three tries, best; over the board is a foul), Tower Stack (drop blocks,
  overhang chopped, near-centre snaps), Hurdles (same 100 m for all, tap to jump, clip one and stumble; time).
  Gold 300, silver 200, bronze 100, anyone who scored 50; ties share a medal; last event double. Short: 3 events.
- The phone runs each event itself and sends a small summary (4/s, at once after a shot); the TV scores it from the
  summary (scoreOf), not from a number the phone claims. TV draws every player's attempt on one canvas: every ball at
  one hoop, every dart on one board, every runner on one runway/track. Uses the `liveAct` lane from Gum Shy.
- Checked: unit tests incl. new test/medals.test.js; test/medals-e2e.mjs (three phones, swipes, medals); phone
  pictures of all five events at 390×844 (fixed a THROW button pushed off screen and old drawings left on the canvas
  between events); perf.mjs 6× slowed: 43-47 fps while playing. Not checked: the onn, real phones (touch feel, swipe
  tuning), sound. Host lines written, not recorded. Name "Medal Rush": quick web search only. No box art.

## 20 Dec (evening): Medal Rush after Tom's onn play: play on the phone, replay on the TV, Blender scenery
- Tom on the onn: basketball too hard and "said I made 5" when he saw none go in; graphics hard to follow on TV and
  phone at once; idea: play on the phone, then watch the combined race on the TV; hold scores until the replay (yes).
- Free throws: the score was right, the drawing was wrong (a make flew to the aim point while the hoop had moved).
  Now a make goes through the hoop, misses read as short / long / left / right, wider aim (±11°) and power window,
  hoop still for 10 s then a gentler sway, power bar and aim line while swiping, next shot as soon as one lands.
- New phase `replay`: during play the TV shows only who has finished (no scores); after it, everyone's attempt is
  replayed together from small traces the phones send (times in tenths: ht, pt, bt, ja, xs/jt/hit), sped up
  (×2, stack ×2.5, hurdles real speed up to 16 s), then the podium. Points land only at the podium.
- Hurdles TV was 32 fps on the onn: the hurdles in every lane are now part of the static background.
- Blender stills (tools/clips/medals.py, art/medals/*.webp, 220 KB): night stadium, arena stands, pub wall,
  dartboard (rings at the scoring radii). Your own character is the runner's head on the phone.
- Checked: unit tests; medals-e2e; pictures of every event on phone and TV replay; phoneshots (no scroll in the game);
  perf.mjs. Not checked: the onn, real phones. Characters still have no Blender bodies (offered to Tom next).

## 2026-12-21 · Pie Panic: the "eyes on the TV, phone as a blind controller" test (admin TVs only)
- Tom said yes to Hot Potato from the arcade ideas list as the test of steering on the TV by thumb. "Hot Potato" is
  already our A to Boom's code id and an old generic game name, so it is built as Pie Panic (id `pie`, js/games/pie.js,
  css/pie.css), in the lab pack New Kinds. Name: quick web and trademark search only, no PIE PANIC mark seen. Not an
  attorney check. The burst splats on the kitchen floor, not cream in a face, to stay clear of a known pie-face game.
- Rules: everyone is on one kitchen floor on the TV. Thumb down anywhere on the phone and drag to move (no need to look
  down; the phone buzzes when you get the pie and when it bursts). One player holds a hot pie; bump into someone to
  hand it over, never straight back within 1 s. A hidden fuse (9 to 20 s) bursts it: the holder gets 0, everyone else
  100. 10 pies (5 short), last one double. The holder is a little faster, so a chase can end. Awards: Quick Hands, Pie
  Magnet. Bots and the sample round are steered on the TV.
- How it runs: the TV owns the floor and steps it 60 times a second in its frame loop (and in the shell's tick). Phones
  send only where the thumb points (16 directions, 3 speeds, only on change, at most 10 a second) on their own lane
  (js/net.js `openLane`: a channel just for that phone and the TV). Reason: Supabase counts every delivery, and the
  project is on the free plan (100 messages a second for the whole project). On the room channel 6 steering phones
  would be about 400 a second; on lanes about 60 to 80. Lanes carry only sticks and pings, not encrypted.
- Shell hooks (js/tv.js): `cc-changed` event asks for a full update (the pie changed hands or burst between ticks);
  `window.__held()` says when the game is paused or the host is explaining, so the floor stops. Gotcha: the shell's
  shiftTimes moves every timestamp in the state later during a title card, so `simAt` can be in the future; advance
  clamps it to now.
- Delay measuring: each phone pings the TV on its lane every 1.5 s and times the answer. At each burst and at the end
  the phone sends its numbers; the TV logs one row per phone when the game ends (party.events kind `lag`: n = middle
  round trip in ms, page = phone's system, label = browser or app, data p90/max/n/players) and shows them on the end
  screen. party-ops v7 accepts kind `lag` (deployed by hand). Privacy page now says test screens send how long
  messages take between phones and TV.
- Checked: unit tests incl. new test/pie.test.js; test/pie-e2e.mjs (three phones, a real drag reaches the TV and moves
  the player, pad not rebuilt when the pie changes hands, burst pays, pings reach the TV); phoneshots at 390x844 (no
  scrolling after shortening the pad); perf.mjs 8 bots 6x slowed: 33 to 43 fps while playing (Gum Shy 30 to 44).
  Not checked: the onn, real phones, real Wi-Fi delay (that is the point of Tom's test), sound. Host lines written
  (SAY), not recorded. No box art.
## 21 Dec: Medal Rush athletes (Blender bodies), Tom: "Ok do the blender work"
- tools/clips/medalbody.py renders one rubber-hose athlete with no head in 14 poses (8-frame run, air, stand, stumble,
  front idle/shoot/cheer) plus a shirt-only mask: art/medals/body.webp, shirt.webp, body.json (head spot per pose).
  The game tints the shirt to each player's colour (half-size strip per colour, cached) and draws the player's own
  character as the head: TV replay of free throws, darts, long jump, hurdles; phone long jump and hurdles.
- Free-throw ball, rim and net are cached pictures now; replay canvas capped at 960 px wide.
- Checked: unit tests, medals-e2e, pictures of each event; replay alone with 8 players on a 6x slowed computer: hoops
  50, darts 55, jump 55, stack 60, hurdles 60 fps. Not checked: the onn, real phones. Tower stack keeps heads only.

## 20 Dec night: Nice Try answer cards no longer show, get covered, and show again
- Tom (family night): "It would show the cards to choose. Then the wipe would come on then back to those same cards."
  The 20 Dec afternoon fix (Time's up only after writing) wasn't the whole cause. The Pick step's round card ("Find
  the Truth") drew the answer cards first, then covered them: on admin TVs the round clip stayed see-through until its
  video loaded; on other TVs the drawn card took 0.45 s to sweep in over the new screen.
- Shared (js/tv.js, every game with round cards): a round clip's dark frame now covers from the first moment (`cover`
  in momentClip, as titles already did), and with a drawn card the old screen stays until the card covers.
- Nice Try: no screen wipe into the scores or a Last Call answer (`NO_WIPE`), where the same cards stay on screen.
- Two "Our lie" answers (Tom asked): by design. The game fills the list to at least min(5, players) answers with its
  own fakes when players' lies are fewer (two people sent the same lie, often the same tapped idea, or someone sent none).
- Checked: unit tests, bluff-e2e, intro-e2e; a local timing probe (cards hidden until the card covers). Not checked: the
  onn's slow clip load itself.
## 2026-12-20 · Ready screen plays the game's own theme
- Tom (TV, evening): "mostly playing music I hadn't heard before and was playing that same one in all the games". Cause:
  the ready screen and the sample round played one shared piece (bed-intro, added 19 Dec) for every game, and since
  the ready screen now waits for Start it was heard a lot. Now a game with its own theme (51 of 60) plays that theme
  there, and it carries on into the game without restarting; the 9 without one (Sketchy Alibi, Werewolf, Dares…) keep
  bed-intro. Back to the join screen stops it at once. `startTheme(id, mode, menu)` plays off a game screen on purpose
  (render keeps made sounds quiet there).
- Checked in desktop Chrome (theme starts on the ready screen, keeps playing into the game, stops on Back); unit tests
  and intro-e2e pass. Not heard; not on a real TV. The in-game theme itself did start in the browser; if the TV still
  plays no theme in games, the next suspect is decoding a 96 s theme on the box.

## 21 Dec: Map Dart reveal looks across the date line (Tom)
- Tom: for Guam, a pin near Hawaii was drawn going east across the whole map. The score was already the short way
  round (great-circle distance, about 3,800 mi Guam to Honolulu); only the TV's reveal drew it the long way.
- World reveal now moves each pin by a whole turn when that puts it nearer the answer (`nearLon`, `wrapPoints`), draws
  the world once more past each edge only when a pin lands there, and lets the zoom box sit past the edge.
- Checked: unit tests (new date-line cases in pindrop.test.js); a TV screenshot of a Guam reveal with a Hawaii pin
  shows Hawaii just east of Guam with a short line. Phone map unchanged (it still stops at the edges). Not on a real TV.

## 21 Dec 2026 · Odd Hand Out: when to act (Tom: family confused about when to do the action)
- Each kind now has a start pose and a GO action, said on the TV and phones (`WHEN` in js/games/faker.js): Stand or Sit
  "Everyone sit down first" / "Stand up or stay seated"; Look At "Eyes on the TV for now" / "Look at your person";
  Thumbs "Hands in your lap for now" / "Thumbs up, sideways or down".
- TV while reading: a red "Don't do it yet. Wait for GO!" strip and "On GO: <action>, all at once. Then freeze."
  The 3 s before GO shows a big 3, 2, 1 (CSS only) with "Get ready to <action>"; GO shows "GO! <action>. Now!" and a
  blue "Then freeze like that." strip. Talk says "Stay frozen!", vote says "Relax!".
- "Hold it!" is gone from the TV and phones: "hold" now only means pressing the card chip; keeping still is "freeze".
- Phone at GO: big "GO! <action> now" heading, the card chip, "Everyone frozen? Show the card". REV bumped.
- Narration unchanged (no new clips). How-to and guide say "then freezes. Not before GO."
- Checked: unit tests; phoneshots of faker at 390×844 (read, go, talk); TV read/countdown/GO screens at 1280×720 in a
  test page. Not checked: a real TV or real phone, a full play-through.
## 21 Dec: game titles no longer look frozen during their hold (Tom, Stone Face)
- Tom: "not sure if it actually lags or just gives the appearance when it is holding on that screen for a few seconds."
  It was the look, not a stall. Tonight's onn log: the title started from memory in 0.15 s and the first Stone Face
  step ran at 58 fps. But since 20 Dec the title video pauses at 2.85 s for 2.5 s (TITLE_HOLD) so the name can be read,
  and that stopped the floating dust and stars dead mid-air, which reads as a frozen TV.
- Now the held picture drifts in slowly (scale 1 to 1.045 over the hold, `.momclip.held`), so something always moves.
  All titles in the carved-stone look (TITLE_OWN) get it; round breaks unchanged.
- Checked: unit tests, intro-e2e; desktop Chrome: video pauses at 2.85 s and the drift runs through the hold. Not on the onn.
- Replaced the same night: Tom saw it on Crowd Pleaser too and said "just don't do whatever we are doing right at end of
  the clip". TITLE_HOLD is 0: titles play straight through (3 s) and fade, no pause and no drift. Round-break plaque
  holds are unchanged. Checked: unit tests, intro-e2e; desktop Chrome on Crowd Pleaser (no pause, ends at 3.0 s).
## 20 Dec night: Double down taken out of Nice Try
- Decided (Tom, 20 Dec, picked "Take it out"): players thought Double down was about finding the truth (a second bet
  beside Bet the Tale), and some never saw the button (it only showed after sending a lie). The twist kit is no longer
  set up in Nice Try (no button, no TV lines); the code stays in bluff.js in case it comes back. How to play loses its line.
- Checked: unit tests (bluff.test.js now checks there is none), bluff-e2e, phone screenshots at 390x844. Not checked: a
  real phone.

## 21 Dec 2026 · Odd Hand Out: one countdown, not two (Tom)
- Tom: the first round had a countdown on the TV, then a wait on the phone, then another countdown. The first was the
  shared "3, 2, 1, GO!" clip that plays when the host finishes the directions (admin/trial screens); in Odd Hand Out the
  next step is reading the card, so that GO! read as "do it now". Games in `OWN_GO` (js/tv.js; only `faker`) skip it,
  so the only countdown is the game's own, right before the action.
- Checked: unit tests. Not checked: a real TV (the clip plays only on admin-linked or ?clips screens).

## 21 Dec 2026 · Tucked Away: three pictures, longer hunt (Tom)
- Tom: only 3 rounds, and 30 more seconds each round. A normal game is now 3 pictures (was 4; short stays 2, long 6).
  The hunt is 2 minutes (was 90 s); hiding stays 40 s. Speed points still scale with the share of the clock left.
  Rough length on the game card 12 → 11 minutes.
- Checked: unit tests. Not checked: a real TV or phone (no layout changed).

## 21 Dec 2026 · Crowd Pleaser flags 203–208 (Tom, Sunday night play)
- No screen wipe inside a round (flag 203): `NO_WIPE` covers open, play, roundEnd and sweepEnd, so the board stays put from
  the opener to the result. Rounds still open on their sign.
- The team that is up stands out (204): a thick ring and glow in its own colour, a "Guessing" / "Scrambling" tag, the other
  team dimmed. The ring is shared (`.team.ctl`, also Agents and Bowl); the tag and dimming are Crowd Pleaser's.
- The crayon question is replaced in the same slot by "Stuck in a long line, people…" (205).
- An answer too long for its bar puts its words just past the bar instead of half in, half out (206, `.lout`).
- NOPE now sounds the buzzer, then the crowd's "aww" (207; was a stamp and a low tone).
- The winner scene keeps moving (208): `LOOP_SCENE` in js/tv.js. crowd.mp4 now runs on into its own movement played
  backwards, and from 1.0 s to the end loops seamlessly (sweeping stage lights). Only Crowd Pleaser: the other scenes are
  one-time stories (a punch, falling papers), which a loop would replay or run backwards.
- Phones: a sheet open over the game (flag, how to play, missions) keeps the keyboard; a game's redraw no longer moves
  focus to its own answer box. Tom's flag note "Don't know we need wipes" went in as his round 2 answer.
- Checked: unit tests, crowd-e2e with TV pictures of play (tag, ring, dimmed team) and the round's end (long answer past its
  bar); frames of the new loop at its turn points. Not checked: a real TV or phone, any sound (can't hear).
## 21 Dec 2026 · Crowded Floe: the crack clip no longer looks frozen at the end (Tom)
- Tom: "the clip of the penguins falling off the floe seems like it freezes or lags at same point each time."
  The onn's log for tonight's game shows the result step (where the clip plays) at about 55 fps with few long frames,
  so the box was fine; the clip itself stopped. By frame 46 of 60 the halves had stopped, the hat had landed, the drops
  were gone and a ripple ring blinked off, so the last half second was a still picture before the fade.
- Re-rendered `floecrack` (tools/clips/floe.py --what crack): a slow camera push for the whole clip, halves keep
  drifting apart, ripples fade out instead of popping, the hat's landing throws a second splash and a ripple and it
  keeps bobbing and turning, and the opening shudder is bigger so it reads as a shake. Frame-to-frame change over the
  last 14 frames is now 0.5–1.9 (was 0.2–0.9) and never drops to near zero mid-clip. `v: 2` so TVs fetch the new file.
- Checked: unit tests; frames looked at. Not checked: the onn (Tom's TV), a real game.

## 21 Dec: Medal Rush, six more events (Tom: "add the other events to medal game")
- js/games/medals-more.js: Penalty Kick (swipe, keeper dives at random, 5 kicks), Javelin (tap RUN on the beat, hold
  THROW for the angle, 2 throws), High Dive (hold TUCK to spin, enter head first, 3 dives), Curling Slide (power bar,
  swipe to steer, 4 stones), Ski Slalom (thumb steers through 12 flag pairs, +3 s a miss), Weightlifting (thumb
  against the wobble, heavier every 5 s). Each has a bot, a trace and its own TV replay with the Blender athletes.
- A game now plays 5 of the 11 events (3 when short), avoiding last game's events where it can; last one double.
  Hold buttons send press and release. medals-e2e forces Free Throws first.
- Checked: unit tests, medals-e2e, pictures of each new event on the phone (390x800, no scroll) and the TV replay;
  replay alone with 8 bots on a 6x slowed computer 54-60 fps. Not checked: the onn, real phones (feel and tuning of
  every new event is a first guess). Host lines for the new events written, not recorded.

## 21 Dec: Bump Off, a new game of queued charges (admin-linked TVs only)
- Tom's idea and his yes: everyone secretly picks a direction and distance (or braces) on their phone, then all go at once
  on the TV. In the held New Kinds pack (`lab: true`), 3 to 12 players, about 4 minutes. "Bump Off" is a working name:
  two quick web searches found no party game or trademark by that name, which is not an attorney's check.
- Rules: 3 floats (The Big Float, The Donut with a hole, Sun Cream where bumps throw further and points double), 4 turns
  each, the float shrinks every turn. +100 for each person you knock in (a chain of shoves credits whoever started it),
  +50 for staying dry. Bracing holds you still and bounces chargers off; never two turns running. Nobody is out: whoever
  went in is back next turn. An arrow you drew but didn't lock still counts when time runs out. Short game: two floats.
- `js/games/bumpoff-sim.js` works a whole turn out in one go with no clock or page in it; `js/games/bumpoff.js` plays it on
  one canvas. New shell hook: a game that exports `CAST = true` has everyone's character and colour sent to the phones.
- Art: Blender stills from `tools/clips/pool.py` (`--what pool,big,donut,cream,body,splash,box`), box included.
- The TV canvas paints the pool and float as one ready-made picture between shrinks. Bare page, 8 players, computer slowed
  6x: 60 fps while aiming, about 42 to 47 in the crash (it was 25 before that change). Smooth mode uses a smaller canvas.
- Checked: all unit tests, `test/bumpoff-e2e.mjs` (three phones), pictures of the TV at 6 and 11 players and of the
  phone at 390x844 and 375x667. Not checked: a real TV or phone, sounds by ear, the feel. Host lines are not recorded.
## 21 Dec: Gum Shy removed; Medal Rush extra Start button fixed
- Tom: "Get rid of gum shy." gum.js, its css, tests, sample, how-to, icon and lab-pack entry gone. The shell's
  liveAct lane stays (Medal Rush and Pie Panic use it).
- Tom: Medal Rush "has too many start button on phone screen as seems like delay". Cause: the game's own
  between-event phase was called 'intro', the name the shell uses for its Ready screen, so every event showed the
  phones "Ready to play? / Start" again. Renamed to 'event' (REV bumped); the event wait is now 7 s first, 5 s after.
- Checked: unit tests, medals-e2e, a phone filmed through two events (no Start button). Not checked: the onn, real phones.


## 21 Dec: Game boxes no longer load late on the TV menu (Tom: "can we cache the game boxes")
- Cause: box pictures were marked lazy inside clipped rows, so the browser asked for a box only once it had slid on
  screen; each was also left unpainted until then, and after a game the menu could ask for them all again.
- Now js/tv.js (`loadBoxes`) gets the boxes on screen first, then the rest four at a time, nearest row first, and holds
  the small files (about 3 MB) so the menu has them at once after a game. The two rows either side of the chosen one are
  painted before they slide in (`nearRows`); rows further off stay unpainted, to save memory.
- `BOX_V` is gone: js/boxv.js holds a fingerprint per box (`node tools/boxv.mjs`), so changing one box no longer makes
  every TV download all of them. sw.js never re-asks for a fingerprinted picture (GitHub Pages calls every file changed
  after each release, so each hourly check downloaded the boxes again) and drops a picture's older versions.
- Every screen downloads the boxes once more after this release, because their addresses changed.
- Checked: unit tests; in Chrome at 1280x720 with all games: 75 of 75 menu pictures ready before any scrolling (was 33);
  moving through the menu on a 6x slowed computer, frame times about the same as before; sw.js against a stand-in cache.
  Not checked: the onn itself, its memory use.
## 21 Dec: Bridge Out, a bridge-building game (New Kinds lab pack, admin TVs only)
- Tom: "I like bridge out." Everyone gets the same gap and money and builds on their phone (110 s, then 90 s), then the TV
  drives a truck over every bridge. 2 to 12 players, 3 bridges (short 2, long 5), last one double. Eight gaps.
- The loose bolt is our addition, not Tom's ask yet: each player loosens one bolt on one other bridge and tightens one of
  their own. Every bridge gets exactly one visitor. Off switch: the lobby option "Loose bolts", or `BOLTS` in bridge.js.
- Points: across 200 + up to 100 for money left; a fall up to 80 by distance; +100 if your bolt is what brought it down
  (the bridge is re-run without it to be sure); +50 for tightening the bolt they picked.
- `bridge-kit.js` (gaps, prices, physics: fixed steps, so the TV scores a run first and then plays the same run),
  `bridge-draw.js` (art), `bridge.js` (the game), `css/bridge.css`. Art: `tools/clips/bridge.py` (Blender stills), box too.
  Music: Go Fish's banjo tune (`THEME_FROM` in js/sfx.js).
- Up to 4 players cross one at a time, 5 to 8 in pairs, 9+ up to four at once. When four at once run slow, two of the four
  are redrawn each frame, turn about. Bare page, computer slowed 6x: 55 fps for one, 50 for two, 48 to 54 for four.
- The phase before each bridge is called 'site', never 'intro': that is the shell's Ready screen, and phones would show
  Start again every bridge (the Medal Rush fault). The unit test checks it.
- Checked: all unit tests, `test/bridge-e2e.mjs` (three phones), the sample round, phone pictures at 390x844 and 375x667.
  Not checked: a real TV or phone, sounds by ear, the feel. Host lines are not recorded, and the record list isn't rebuilt.
  Quick searches found no game with this name; not an attorney's check.
## 21 Dec: Medal Rush hurdles turbo, smoother replay
- Tom: "Hurdles should probably have a speed/turbo button. The physics could probably be improved on the tv replay".
  Phone: TURBO (hold) beside JUMP; 11.5 m/s vs 8.5 while the bar lasts (2.5 s from full, ~4.5 s to refill); speed
  eases up and down; a clip at full speed stumbles longer. Speed lines and a turbo bar on the phone.
- TV replay: positions logged every 0.2 s (was 0.5) on a smooth curve; strides follow the distance run (no skating);
  a jump is a real arc; runners lean forward at speed, with speed lines; a stumble tips forward and back.
- Checked: unit tests (new turbo test), medals-e2e, pictures of the phone and the TV replay with 4 phones. Not
  checked: the onn, real phones, frame rate after the change (a few extra lines a runner).

## 21 Dec: a phone opened before a release gets new games by itself (Tom: "I could not figure out how to actually move")
- Cause: his phone's page was older than Bump Off, so its game list didn't have it and it sat on "One moment… refresh the
  page". Phones only took a new version after seeing it on two checks three minutes apart, and never during a game.
- `js/play.js` (`updateFor`): when the TV is on a game the phone doesn't know, it fetches the newest version and reloads
  at once, in the lobby as soon as the game is picked or in the middle of a game. It comes back to the same seat with its
  points. Tries again after 15 s and 45 s (the site can answer with old files right after a release), then shows an Update
  now button. The TV now tells every phone in the lobby which game is picked (`_gameId`), which also loads it early.
  A reload always comes back to the room you are in, not the one in an old link.
- A phone opened before this change still needs one refresh by hand.
- Bump Off aiming: tap where you want to charge, or drag. Until you aim, a see-through arrow with a finger shows how.
- Checked: unit tests, new `test/newgame-e2e.mjs`, bumpoff-e2e, joining-e2e (its "TV reloads" check failed when it looked
  while the answers were showing; it now accepts that screen), phone pictures at 390x800 and 375x667. Not a real phone.

## 21 Dec: Bump Off, off means off, and new scoring (Tom: "should they either stay off or be a penalty?")
- Knocked in = off until the next float, but still playing: each turn you pick a spot from the water and splash it the
  moment everyone sets off, which shoves whoever stands there outward (`splashPush` in bumpoff-sim.js). The float shrinks
  each turn; the last one standing wins it. If everyone goes in, the last to go in wins. After 6 turns whoever is up shares it.
- Scoring (Tom's yes): 100 a knock-in, 200 last one standing, 50 a splash knock-in, nothing for staying dry, last float double.
- Tuned with bots, 150 games a size: at 5 to 12 players a float is usually won on turn 2 to 4, 3 to 8% on turn 1, and
  everyone goes in at once in 20 to 35%. With 3 players a third of floats end on turn 1 whatever its size, so rooms of 3
  or 4 play four floats, not three. A game is about 3 to 4 minutes.
- Checked: unit tests, bumpoff-e2e, pictures of TV and phone over three turns. Not a real TV or phone.
## 21 Dec: Medal Rush graphics pass, first step
- Tom: "the graphics can be further improved and polished". Three new Blender stills from tools/clips/medals.py
  (`--what aquatic,ice,snow`): an indoor diving hall behind High Dive (dimmed so the divers stand out), pebbled and
  scratched curling ice with boards (rings still drawn in code), a groomed slope for Ski Slalom. Slalom flags are
  bigger on the TV, with outlines and shadows. Code-drawn versions show until the pictures load.
- Checked: unit tests, medals-e2e, TV and phone pictures of dive, curling and slalom. Not checked: the onn.


## 21 Dec: Lob Squad, a snowball fight (New Kinds lab pack, admin TVs only)
- Tom's "You can queue it" (after liking the snowball idea): a hillside with a snow fort each. Drag on the phone to aim, pick
  one of three snowballs, lock in; everyone throws at once and the TV shows every ball together. 3 to 12 players, two hills
  of four throws (short game: one), about 4 minutes, the last throw double. "Lob Squad" is a working name: a quick web
  search found no game or mark by that name, which is not an attorney's check.
- Snowballs: Big Splat (wide, 50 a hit), Bouncer (skips once, 50 a hit, can hit two), Ice Ball (small, 150, freezes).
  Far targets +50 or +100. Tuned by simulation so no snowball is the obvious pick at 3, 5, 8 or 12 players.
- Changed from the design Tom saw: a frozen player does not miss a turn (DESIGN.md rule 22). They throw as usual but
  without the dotted line. Also ours: two hills instead of one, wind that changes every throw and is stronger on the
  second hill, and a faint line on the phone of where your last throw went.
- `js/games/lob-sim.js` (the hill from a seed, so phones draw the same one; a whole throw in one call), `js/games/lob.js`,
  `css/lob.css`. Art: `tools/clips/snow.py` (Blender stills), box too. Music: `THEME_FROM` dash.
- Bare page, 8 players, computer slowed 6x: 60 fps aiming, 33 in the throws, 36 on the points; Bump Off measured the same way
  that evening gave 27, 20 and 28.
- Bump Off fix: its float intro was a phase called 'intro', the shell's Ready screen, so phones showed Start again before
  every float. Renamed 'site', with a test, in both games.
- Aiming takes a tap too, and a moving example shows how until you've aimed (the lesson from Bump Off the same night).
- Checked: all unit tests, `test/lob-e2e.mjs` and `test/bumpoff-e2e.mjs` (three phones), the sample round, TV pictures at 3,
  5, 10 and 12 players, phone pictures at 390x844 and 375x667. Not checked: a real TV or phone, sounds by ear, the feel.
  Host lines are not recorded, and the record list isn't rebuilt.
## 21 Dec: Bridge Out made easier and clearer (Tom: "pretty hard though and lots of pieces to connect", materials unclear)
- The road now comes in planks two squares long (`STEP`), so only the joints between planks need holding up: two in Goose
  Creek, four in the last gaps. A working bridge takes 2 to 5 pieces (it was 4 to 13). Dots are twice as far apart, a drag
  snaps from much further off and only to places the piece can go, and joints nothing holds are ringed until they are.
- Flat prices per piece: wood $50 (weak), steel $100 (twice as strong), cable $50 (only pulls, hangs from above). Cable is
  left out of the first bridges, where there is nothing to hang it from. Each piece shows its own look with a ✓, ! or ✕ on
  it (a dash on a slack cable) instead of being painted over. The TV shows the price list before and while people build.
- Bridge 1: one wood prop under each ringed joint gets across. Bridge 2: one support each, one gap needs steel. Bridge 3:
  wood alone falls. `test/bridge.test.js` checks all of that. A plank left hanging snaps under the truck (`BEND`), or a
  sagging road held by itself. A loose bolt now leaves 60% strength (was 68%); a piece marked ✓ still survives one.
- Building time 90 s, then 75 s (was 110 and 90).
- Checked: all unit tests, bridge-e2e, phone pictures at 390x844 and 375x667, bare pictures of five gaps on the TV (not The Long Drop).
  Not checked: a real phone or TV. In 3,600 random Goose Creek builds the phone passed, 65 still fell, all of them
  working at 80% or more with spare arms hanging off the bridge.
## 21 Dec: Bracket Battle's championship board and the knockout punch
- Tom: "the actual bracket and boxes in them still seem kind of plain. I want them to look fancier somehow", then "Could we
  have the punching animation knock the losing card off the top large cards?"
- The look is the title's boxing ring. New Blender stills (`tools/clips/bracketkit.py` -> `art/bracket/`): red and blue
  leather plates with brass rims, gold plates for the two finalists and the champion, brass-rimmed empty slots, two big
  fight cards, a metal VS, a trophy, two gloves. Each match is red corner against blue corner, on the cards and in the
  bracket. The game has its own stylesheet now (`css/bracket.css`); the old rules left `css/app.css`.
- The stage is laid out wide (`--stage-w:1500`), so the bracket fills the screen's width. `plateFont` in bracket.js picks
  the biggest size at which an answer fits its plate: nothing is cut off with "…" any more.
- Result: names, votes, then (4.2 s in) the winner's glove comes out from behind its card and knocks the loser off the
  screen. An empty mount keeps the loser's name and votes. Then the gold line lights and the winner's plate slides into
  its next slot. A tie spins a red and blue coin first. Points sit beside the votes ("+200" used to cover the name and votes).
  The result step is 10 s, was 8 s. `data-beat-snd="name@ms"` (js/tv.js) gives any reveal beat a sound of its own.
- The versus clip before each match (admin-linked TVs) is re-rendered in the same red, blue and brass (`v: 2` in js/tv.js).
- On for every TV, not only admin-linked ones. Frame rate on a computer slowed 6x, old and new: votes 57 and 58 fps, the
  reveal 45 to 54 and 54 to 55.
- Checked: all unit tests (new: plate text, punch, coin), pictures at 3, 5 and 10 players, 1920x1080 and 960x540, with and
  without the admin look. Not checked: the onn, sounds by ear, a full room of 16. Phone screens did not change.



## 21 Dec: Bump Off's new look, a rooftop pool at night
- Tom: it "still seems a bit childish"; he picked the rooftop pool at night. Hotel roof, city skyline, string lights, a pool
  lit from below, glossy floats with a light strip, splashes that catch the light, a new box. Everyone rides a sleek tube in
  their own colour. The donut, the swim rings, the beach balls and the cartoon "BUMP!" words are gone.
- Floats are now The Big Float, The Ring and Ice Bucket (ids still big, donut, cream).
- The hardest hits (up to three a turn) play in slow motion, with a stronger camera shake.
- The phone's aiming screen shows the same float from above, and the players as tubes in their colours.
- Blender stills from `tools/clips/pool.py`: scenes, then `--webp` for the sheets. Bump `REV` when they change.
- Bare page, 8 players, computer slowed 6x: 60 fps aiming, 58 in the lead-up, 50 in the crash.
- Checked: all unit tests, `test/bumpoff-e2e.mjs`, TV pictures of all three floats with 8 players, phone pictures at 390x844.
  Not checked: a real TV or phone, sounds by ear. Host lines are not recorded.

## 21 Dec: Groan Town, zombies in a small town (New Kinds lab pack, admin TVs only)
- Tom's "Could we do something with zombies", then "Ok" to the design: ten linked places, everyone secretly picks to stay or
  go one street over, all move at once, end up with a zombie and you hunt from the next hour. 4 to 12 players, three nights
  of up to six hours (short game: two), about 5 to 6 minutes. "Groan Town" is a working name: a quick web search found no
  game or mark by that name, which is not an attorney's check.
- Balance first, with bots, before any art. The design as written was too slow in small rooms: with one zombie and all ten
  places, about a third of four-player nights had no bite at all. So 4 to 6 players get six places, 7 get seven, 8 or more
  get all ten and two zombies; the closed places change each night. Nights now last about 5.5 of 6 hours at every size, and
  starting as the zombie pays about the same as starting human.
- Also ours: meeting a zombie on the same street is a bite; a bite's 100 points are shared by the zombies who were there; the
  sunrise bonus goes to everyone still human, or to the last ones caught. Survivors 25 an hour, supplies 50.
- `js/games/groan-town.js` (map, rules, bots; tools/clips/town.py reads the map from it, so art and game can't drift apart),
  `js/games/groan.js`, `css/groan.css`. Art is Blender stills: the town by night, boarded up and at sunrise, bathrobe bodies,
  hats, box. Music: `THEME_FROM` clash. No opening countdown (`OWN_GO`): somebody turns green instead.
- town.py makes its meshes directly instead of with Blender's add commands: a draft town takes 12 s instead of 3 minutes.

## 21 Dec: Medal Rush broadcast replays, Hurdles and Ski Slalom first
- Tom: "Are you able to step up the quality of the replays on medal game on TV?" Two events done to the new
  standard so he can judge before the other nine (js/games/medals-cam.js):
  - The replay fills the whole TV (a layer on the page itself, `#mdfullhost`, shown only while the game's
    placeholder is on screen), with a slim running order, the event name and the replay speed drawn in the canvas.
  - Hurdles: side-on track camera with depth (far lanes higher and smaller), following the race leader; big
    athletes with shadows, jump arcs, knocked hurdles fall over; a long Blender strip of stands scrolls behind.
  - Ski Slalom: chase camera behind and above the leader looking down the course; gates, pines and the finish arch
    in perspective; Blender skier seen from behind (lean left, straight, lean right, arms up) tinted to the player's
    colour with their character as the head; snow spray on turns; mountains behind; a course map at the bottom.
  - Both: the winner's crossing in slow motion (0.8 s before to 0.5 s after, at quarter speed) with bars and a push
    in, then a card "X wins, by 0.42 s", then the rest at replay speed. The state adds that time to the replay.
- Art: tools/clips/medalski.py -> art/medals/{skier,skiershirt,pine,alps,standswide}.webp, skier.json.
- Frame rate: bare replay page, 8 players, computer slowed 6x: old replay 60 fps; new about 30-36 (main-thread cost
  per frame about 4.5 ms against 2 ms, mostly pixels: a full-screen picture plus big athletes). Smooth mode (slow TV)
  draws the full-screen replays at 640 px wide instead of 960. Not seen on the onn.
- Checked: unit tests (new: slow-motion timing, winner and margin), medals-e2e, both replays in the real TV page.

## 22 Dec: Lob Squad, no more lost throws, and wind you can see
- Tom: "I saw the arrow already in the screen and thought it was good to go. But no snowball was thrown." and "I didn't even
  notice wind being displayed or a factor".
- The arrow Tom saw was either the moving example or the faint line of the last throw; both are gone. Your last aim is now
  loaded for real, and whatever is on your phone is thrown when time runs out. The phone says "Not thrown yet" or "Thrown",
  and the button is Throw! (was Lock in). An X marks where your last one came down.
- Until a player has aimed on a hill, their aim starts at open snow, so not aiming pays next to nothing.
- Wind: one arrow, longer when stronger, big in the middle of the TV as each turn starts and then top right; the same arrow
  on the phone's aiming picture; streaks of snow on both. Each step pushes 70% harder, it is never calm, and it changes by
  at least two steps every throw. Hill one up to 2 steps, hill two up to 3.
- Bots, 6 players, points a throw: aiming fresh about 136, repeating the last aim 97, throwing at random 56, never aiming 3.
  In big rooms (8+) repeating still hits somebody most of the time, because the hill is crowded.

### 22 Dec 2026: Medal Rush replays keep running under the winner card
- Tom: in Hurdles some runners stopped at the finish line. The picture froze while the "X wins" card showed, so runners still near the line looked parked. The race now carries on in slow motion under the card; athletes stand only well past the line. Slalom already glided past. Checked on stills of the bench replay; not seen on the onn.


## 22 Dec: Bump Off, three fixes from Tom's play
- He was knocked in at the bottom of the screen and it hardly showed: the float now sits higher and a little smaller, with as
  much water in front of it as beside it (new pool picture, camera moved in `tools/clips/pool.py`).
- Whoever is off the float is greyed, with a small red X by their head; their own colour still shows through.
- From the water they now throw a water balloon in their colour: held up during the count, thrown on "1", bursting on GO.
  Same rules and points as the splash (still `splash` in the code). Phone, how-to, sample round and award wording match.
- The phone's aiming hint is now a sliding finger with dots, not an arrow, and says "No move yet": in Lob Squad Tom took a
  waiting arrow for his own move and lost the turn.
- Checked: all unit tests, `test/bumpoff-e2e.mjs`, TV pictures with 3 and 8 players, phone pictures at 390x844. Frame rates
  match the version before, measured side by side with the computer slowed 6x. Not checked: a real TV or phone, sounds by ear.
- Same day, Tom "Give the other games same treatment": the other nine Medal Rush events now replay on the whole TV with the running order top left, a slow-motion push-in on the winner's deciding shot (best jump, throw or dive, last basket, goal, dart or block, best stone, end of the lift) and the "X wins / by …" card (`BIG`, `decide`, `camOn` in medals-cam.js). Event drawings are still the earlier ones, bigger; per-event cameras come next. Checked: unit tests, medals-e2e, bench stills of long jump and high dive. Not seen on the onn.
- Same day, Tom said yes to speed you earn, "very clear to user via visual indicators on their phone": Hurdles turbo starts empty; a green JUMP zone before each hurdle (0.5 to 1.7 m out) gives PERFECT (+40% turbo, a short burst, streak count), earlier take-offs say EARLY and cost 14% speed; TURBO button grey until earned, glows when ready (`btnState`, `data-st`). Long jump RUN taps count on the beat (a ring closes on a target ring; on beat +1.7 m/s, off +0.3, faster than 0.16 s nothing). Slalom: a gold line in the middle of every gate (`GOLD` 0.06) gives a 1.2 s boost. Traces carry `pf` and `bz`; the TV replay shows PERFECT, gold speed streaks, gold lines and BOOST. Checked: unit tests (new ones for each rule), medals-e2e, phone pictures at 390x844 mid-event (no real phone), bench stills. Bots still use the old coarse traces.


## 22 Dec: The onn's menu froze about once a second (coordinator, from the frame-rate log)
- The log: the menu at 59-60 fps with no freezes up to 19 Dec 05:25 UTC, then 47-49 fps with one freeze a second even
  when left alone (20 Dec 12:41: 187 freezes in 180 s), and 10-30 fps while moving about.
- Cause: the jam twist (a28e35bd, 19 Dec) added four rules starting with a bare `:has(> .twjam…)`. Those make the browser
  re-check every element on every change anywhere. The fps readout's own once-a-second text change was enough to freeze
  the box; on TVs without the readout every other change (moving the highlight, a game's screens) paid the same cost.
- Now `twBind` in js/twists.js puts `jam-<look>` on the box around the jam's mark. The Giant heads rule lost its `*:has`
  too. New test/hasrule.test.js fails on a bare or page-wide `:has()`.
- Checked: all games' menu at 1920x1080 in Smooth mode on a 6x slowed computer: idle frames over 50 ms 54 a minute -> 0,
  while moving 111 -> 11, style work about halved; jam-e2e in all six games (the look shows, then clears); unit tests.
  Memory with the boxes loaded ahead (21 Dec) against without, after walking the whole menu: 550 against 559 MB in the
  page, no real difference. Not checked: the onn.
- Same day: long jump and javelin replays get the hurdles-style side-on camera (`fieldCam`): a lane each with depth, sand pit and distance lines or the throwing field, camera following whoever is running or whose javelin is flying, slow motion rides the winner's jump or throw, landing marks and distances. Checked on bench stills; not on the onn.
- Same day, Tom on the javelin video: "the slo mo is good. But let's not go back to the players. Maybe just have the top 3 avatars go to the javelin ending spots." After the winner's throw the camera stays on the field; the top three appear by their best javelin (🥇🥈🥉, distance), the winner cheering; the result card sits up over the stands for javelin. Checked on bench stills.


## 22 Dec: Slow Getaway, a no-dice race board game (admin TVs only)
- Tom: "Is there some type of board game we could make?", then "Yeah I'm good with the heist." New Kinds lab pack, 3 to 8
  players. Everyone's character is a thief on a 30-space carpet through a museum at night; first into the van wins.
- Each turn everyone secretly plays a card from 1 to 6; a card comes back only when all six are used. The TV shows which cards
  each player has left. Lowest card moves first. Landing on somebody sends them back 3. Vents skip ahead 4, trick paintings swap
  you with the leader (each works once a game), mop buckets leave a puddle and the next thief through slips back 3.
- Changed from the design Tom saw, because of the bots: with 35 spaces and "same card = neither moves", games ran 21 turns with
  3 players and 42 with 8, where only 17% of cards moved anyone. Now it is 30 spaces, the matching player furthest back gets
  through, and whoever is stuck keeps the card and gets a key that always gets them through next turn. 12 to 15 turns at every
  size; the halfway leader wins 37 to 46%; whoever is last at halfway wins 24% (3 players) down to about 5% (6 to 8).
- Phone: one tap plays, another tap changes it until everyone is in; "Not played yet" / "You played 4"; each card says where it
  lands, who it bumps and how many others could match it. Out of time = your lowest card goes, and the phone said so beforehand.
- Files: `js/games/getaway.js`, `getaway-rules.js` (board, rules, bots; the art script reads the spaces from it, so moving a
  space means rendering `hall` again), `css/getaway.css`, `art/getaway/`, `tools/clips/museum.py`, both getaway tests.
- Every game's side list: a player on a hot streak had their score fall out of its row (`.srow.onfire`, css/app.css). Fixed.
- Checked: all unit tests, `test/getaway-e2e.mjs`, TV pictures with 3 and 8 players (1920, 1280 and 960 wide), phone pictures at
  390x844 and 375x667. With the computer slowed 6x the moves ran at 47 frames a second (Groan Town 28), one run each. Not checked:
  a real TV or phone, sounds by ear, how long a game takes real people. Host lines are not recorded. Name not checked by an attorney.


## 22 Dec: The website says the free try beside every price and Buy button
- Tom said yes to showing the free try beside the price. The pricing page never mentioned it; it was only in the home page's
  small print, the FAQ, the terms and the holiday page.
- Pricing page: a strip above the plans ("Try any game free before you pay", "Try one now") and "Try each game free first" by
  every paid plan's button. The same line is by the price on each pack card (home and pricing pages) and by each Buy button on
  the account page, until that pack is owned or a pass is active.
- Games page: paid games that are out get a "Try free" tag, and their pop-up says the first full game is free ("Try it free").
  The pop-up of a game not out yet used to say "Play free", which it can't; it now says "Play the free games".
- Compare page mentions the one free try too. Prices, refund wording and terms unchanged. All of it is hidden when the site is
  reached from a store app (`.applink`).
- Checked: all unit tests, `test/shop-e2e.mjs` (now also fails if a price on the home or pricing page lacks the line), pictures
  at 1280, 390 and 360 wide; the account page with a made-up signed-in account. Not checked: a real phone.

## 22 Dec: Three games open with a one-minute video on the website
- Tom liked the three samples and said to put them on the site: Nice Try, Bracket Battle and Hue Knew? (42 to 45 s, 3 to 4 MB
  each, `site/media/games/`). Tapping one opens the video first, with sound; "Watch it play live" swaps to the live game and
  back. Every other game opens as before. The free-try tags and pop-up text are unchanged.
- `VIDEO` in `site/site.js` lists the games that have one. How they are filmed and cut: `tools/gamevideo/README.md`. The other
  games wait until they have had more changes (Tom).
- Checked in Chrome at 1366×800, 390×844 and 360×740: all three play, swap and stop when closed, no page errors; all unit
  tests. Not checked: a real phone, Safari (it may want a press on play first), and the voice/music balance by ear.
- Fill in the Funny goes paid (Tom 22 Dec: "too good for a free game"; card "Family Night, swap one"): it joins Family
  Night and Noise Complaint moves to the free shelf in its place. Still 5 free games and six a launch pack. FREE order
  now Hands Up, GOAT Toss, A to Boom, Real or Rubbish, Noise Complaint. Also changed: pricing page's built-in free list,
  holiday page (Fill in the Funny: Family Night, free try, 4 to 10 players; it said 3), tvapp/STORE.md listing text
  (new free five; Kids' corner is five games since Silly Story joined), shop-e2e checks Noise Complaint as free and
  Fill in the Funny on its free try. A new TV still opens on Fill in the Funny (now on its free try).
  Checked: unit tests, shop-e2e, and a copy of shop-e2e run on Fill in the Funny (free try starts, leaving early keeps
  it, a finished game locks it, unlock screen; store app shows only "Link this screen"). Not checked: a real TV.
  Store listings in the consoles still name Fill in the Funny as free: Tom's call to update.
  Family Night blurb: "Write it, draw it, act it, guess it" (was "hear it", which was Noise Complaint).


## 22 Dec: One screen wipe, only between rounds
- Tom: "some of the screen wipes aren't working well. Probably should only be used after a round and somewhat infrequent. The
  popcorn one doesn't really match the games."
- When: a wipe could play on nearly any step, every 40 s, plus a light streak on most other steps and when a game was picked
  from the menu (that part on every TV). Now a game names the steps that open a new round (`WIPE_TO`), and a wipe plays only
  there, straight after a result, never beside a round card or the standings, at most once every 3 minutes, the first no sooner
  than 3 minutes in. Five games use it: Nice Try, Real or Rubbish, Deep Cut, Nugget Hunt, Sketch Sprint. The others open rounds on a round card, or
  don't have rounds, and never wipe. `NO_WIPE` is gone. TVs without clips get the light streak under the same rule.
- Which: only the curtain is left, in a deeper red. Popcorn, cushions, paint roller, picture tiles and the striped band are
  deleted (the scripts that render them stay in tools/clips/wipes.py).
- Why some looked broken: the wipe ran on a fixed clock (redraw at 0.32 s, leaving from 0.5 s). With the computer slowed 6x the
  popcorn was at 283 ms, not yet covering, when the page redrew, and it was leaving while the new screen was still being drawn.
  Now the redraw waits until the curtain has closed, and the curtain opens once the new screen is drawn.
- Checked: all unit tests incl. new test/wipes.test.js; bluff-e2e and fib-e2e; the curtain filmed at 1920x1080 and timed on a 6x
  slowed computer (`?clips&wipegap=8` plays it often). Not checked: the onn.

## 22 Dec: TV stuck on "Connecting…" after a game's code changed (Tom, onn)
- The onn had a Bump Off game saved at 22:14 UTC on 21 Dec. Bump Off was then rewritten; the new code could not draw the old
  save, and the crash came before the room connected, so every start (and force stop) ended on "Connecting…" with Bump Off's
  music. The 60-minute "back to the menu" rule sits after the crash, so it never ran.
- Now a saved game is tried out as the page starts: if it can't be drawn it is dropped and the menu opens (room, players and
  settings kept). `connect()` has the same safety, and a failed drawing no longer stops the rest of the start-up. Covers every game.
- Errors while starting are now reported (watchErrors runs before the first drawing); a dropped save logs "Saved game dropped".
- Also fixed: the screensaver never started (`hold is not defined`, in the error log since 18 Dec).
- Checked: the crash reproduced with a real save made by the old Bump Off code, then gone with the fix; new
  `test/oldsave-e2e.mjs`, `backlater-e2e`, all unit tests. Not checked: the onn itself.
- Same day, Tom: curling "should go one by one on tv - and the pucks should be solid and bounce off each other and knock into the others". Phones still throw at once; the TV slides every stone in turn (round by round, whoever is behind goes last), with solid stones that bounce and knock (`curlRun`, fixed 1/240 s steps, same on the state and every TV). Points now come from where stones end up after the last one (the state overwrites the phone's own count at the replay). New top-down sheet camera that pushes in on the house, KNOCK bursts, whose stone and how many to go, slow-motion last stone. Phone hint says stones can be knocked. About 0.9 s a stone (8 players: about 30 s). Checked: unit tests (new knock test), medals-e2e, bench stills.
- Same day, Tom on the penalty replay: "can't see full goal. Should be one player at a time. And goalie is terrible." Now a shoot-out on the TV (everyone's first kick, then their second, about 1 s a kick), filmed from behind the spot with the whole goal in view, the kicker's run-up, GOAL/SAVED/WIDE/OVER, net bulge, slow-motion on the winner's last goal (`kickCam`). New keeper (green kit, cap, gloves, full-stretch dive or jump) on phone and TV. The phone keeper now reads the side a third of the time and reaches higher (save if within 0.34 and below 0.85 of the bar), so top corners are the way to score; the TV replays the recorded dive, so they agree. `athlete()` with a rotation now returns the real head position.
- Penalty shoot-out on the TV at 0.8 s a kick (8 players about 33 s).


## 22 Dec: Sort It Out gets a final round, The Long Line
- Tom: "Sort it out is very good. Maybe we need a final round or something as it is kind of short."
- After the five rounds: two things are in order, a new one turns up, everyone secretly picks the gap it belongs in, and the TV
  shows who picked which gap and drops it into place. Six new things (four in a short game), so the line ends at eight. The right
  gap pays 300, then 500, up to 1,300; one gap off pays 100. Nobody is knocked out. No twists in this round.
- Why those points: with bots of equal skill, the leader after five rounds goes on to win 56% of five-player games. At 200 to 700
  it was 72%. A game with bots goes from about 1.9 to 3.4 minutes.
- `js/games/lineup-bank.js`: 21 lists of 8 to 11 things, dealt eight at a time, no list twice until all are used (`usedLong`);
  things already seen in the five rounds are dealt last. Three lists are U.S.-only, nine are for kids.
- Facts: the U.S. state areas, country areas and populations, several toys, five of the cartoons, seven of the nine video games, most of
  the websites, speeds, temperatures, food calories, shark age, Machu Picchu, microwave oven and Golden Gate Bridge were looked up
  22 Dec (Wikipedia, Worldometer, USDA, GameSpot, Pingdom, History.com). New York distances are calculated. The rest are common
  dates and sizes, many already in this game, not looked up again; any "about" number is far from its neighbours.
- Phone: a button in every gap; tap to place, tap again (or time runs out) to lock in. Also fixed: the small-phone styles for this
  game never applied (they looked for `data-game`; phones carry `data-g`).
- Silent until recorded: "One long line." and "Tap the gap where each new thing belongs."
- Checked: unit tests, lineup-e2e (now plays into the final), the final at 4, 5, 8 and 10+ players on a 1280×720 TV, phones at
  390×844, 375×667 and 360×740. Not checked: a real TV or phone, sound.
## 22 Dec: Settings shows the TV's version, with a button to load the newest
- Tom's onn showed New Kinds ending at Lob Squad after several force closes. No version of js/packs.js ever ended the row
  there (Bridge Out came after Lob Squad from the start), and the current code shows all nine on a 1920x1080 and a
  960x540 screen with the remote reaching the last card, so the cause is not proven yet: old files, a mix, or
  something on the onn itself.
- Settings → Version: "Newest version (from <date>)" or "A newer version is ready", and a button that fetches fresh
  copies of every file and reloads (the room, linked account and everything saved on the TV stay).
- Each "TV opened" count now carries the sizes of js/tv.js, js/packs.js and js/games/index.js as loaded (label
  `tv <bytes> packs <bytes> games <bytes>`, plus "cached" if any came from the browser's store). Those sizes match the
  files' sizes in git, so the admin data shows which version a screen runs. A tv_open with no label is older code.
- Checked: unit tests, backlater-e2e, the Version row both ways locally (newest; a file changed after load → "newer
  version is ready" → press → reload → newest). Not checked: the onn.



## 22 Dec: Letter Lists' answer board in the title's typewriter look (Tom: "better looking? See what we did in the bracket game")
- Answers are typed slips: cream counts, gold is the double category, dark with a strike doesn't count (= matched, ✗ wrong letter, thumb voted
  out, ½ two of you). Category names on green and brass plates, the letter on a typewriter key, round points on plates, and everyone's
  character on a paper rail towards the target, with a bell at the end (in place of the top four's bars). The writing screen matches: key,
  clock, list on a sheet of paper. On every TV, not only admin ones.
- Rendered stills: `tools/clips/letterskit.py` -> `art/letters/`; styles `css/letters.css`; the board is built in cqw by `boardHtml`.
- Also fixed: long answers were cut off or hidden by the badge (type now shrinks to fit, `typeFont`); the answers landed behind the round
  sign, unseen, because the sign's pause was ignored. Now rows land once it has gone, then the verdict goes across column by column.
- Whole rows move (5 to 12 pieces instead of up to 84); the verdict changes in place. Slowed 10x in Smooth mode: 56.3 frames a second against 57.5
  before, 3 frames over 50 ms against 4.
- Checked: all unit tests, letters-e2e, pictures at 1920x1080 with 2, 5 and 12 players, with and without the admin backdrops, and the reveal
  filmed at 960x540. Phone screens unchanged. Not checked: the onn, sound.

## 22 Dec: newer games get their own opening, boxes and music (titles admin TVs only)
- Tom: "Missing box for medal rush, sketchy alibi. For medal rush and some of the newer games, I think we are just using the
  werewolf into." Games with no title clip and no theme family drew the night-village card: moon, village and Werewolf's
  sting. Now they show their own box picture on a plain dark card (`OWN_CARD`) with a fitting sting (`OWN_STING`).
- Boxes: Sketchy Alibi's existed but was missing from `PAINTED`; Medal Rush gets one made from its new title (art/box/medals.jpg).
- Dark titles (tools/clips/night.py) for Medal Rush, Bump Off and Lob Squad (new), and installed from 20 Dec: Sketchy Alibi,
  Fair Point, Silly Story and the darker Pattern Parrot, Goat Toss, Freeze Dance, Tucked Away, Color Fetch, Match Mates,
  Rock Paper Showdown, Noise Complaint, Crowded Floe. Winner scenes and round signs from that batch too (56 scenes, 57 signs).
- Music (js/sfx.js THEME_FROM, picked from tracks we have; Tom said yes): Sketchy Alibi Doodle's, Tucked Away Caption's,
  Groan Town Bomb's, Lob Squad Ladder's.
- Checked: unit tests, intro and again e2e, every new title and scene as pictures, four titles playing in their games.
  Not checked: the onn, sound.
## 2026-12-22 · Pie Panic shelved (Tom: "get rid of Pie panic")
- `pie` added to SHELVED in js/packs.js and taken out of the New Kinds lab pack: off every shelf, the game list, the
  website and random picks; code and tests kept, like the other shelved games (take it out of SHELVED to bring it back).
- New shell guard (js/tv.js): a TV saved with a game that is no longer in GAMES (shelved since) opens to the menu
  with no game running, instead of trying to draw it. Checked by loading a TV saved mid Pie Panic: menu, no errors.
- Kept: the per-phone lane (js/net.js openLane) and the `cc-changed` / `__held` hooks, used only by Pie Panic now;
  party-ops still accepts kind `lag`. No delay numbers were logged from a real room before it was shelved.
- Checked: unit tests. Not checked: on the onn.
## 22 Dec: boxes past the sixth in a row were invisible
- Tom (onn and Mac browser): New Kinds seemed to end at Lob Squad; pressing right changed the big picture to Groan Town,
  Bridge Out and Slow Getaway, but no boxes appeared. Cause: a row with seven or more games got a fade on its right edge
  (css "A longer row scrolls as before", 19 Dec), drawn on the row itself. Since 17 Dec the row slides by transform, so
  the fade slid with it and everything past the sixth box sat outside it, fully faded. Fixed in css/app.css.
- Only New Kinds (9, admin screens) has more than six today; customer rows are all six or fewer.
- A row with games out of view now has an arrow on that side with how many ("› +3"); a mouse click moves the
  highlight to the next hidden game. The remote passes over the arrows. Rows of seven or more say "9 games" by the title.
- Checked: unit tests, remote-e2e; pictures at 1440x900 of the row before and after pressing right and after clicking
  the arrow (all nine boxes show). Not checked: the onn.

## 22 Dec: every game's boards, answers and score plates in its own material (Tom: "review across all games for similar polish to make the visuals top notch", after Bracket Battle's board)
- Reviewed 57 games from about 240 TV pictures. The 3D places are strong; the same flat things sat on top of every one of them:
  navy score boxes on a coloured bar, a thin line round the board, navy answer boxes, a flat progress bar.
- `tools/clips/platekit.py` renders a square score plate, a wide answer plate and a board frame for 56 games (`art/plates/`), each
  game in its own metal and material (table `SETS`), plus shared right, wrong, gold, dark, coral and cream plates.
  `css/plates.css` stretches them with border-image, so nothing extra moves. Bigger characters, no bar behind them, and the board
  lets the place show through a little. Letter Lists, Sort It Out, Bracket Battle and Map Dart keep their own boards; Medal Rush,
  Werewolf and the newest canvas games are untouched.
- Boards with new pieces: Name Jar's real glass jar that empties (`tools/clips/jarkit.py`, `art/bowl/`), Crowd Pleaser and
  Hands Up bars, Real or Rubbish verdict plates, Flicker Phrase rungs, Going Once lot card, Who Said That quote cards.
- Only on `body.world` screens (admin-linked TVs, `?clips`). Everyone else sees no change. Bump `PLATES_V` in js/tv.js for
  plates.css and `?v=` in it for a picture.
- Don't run `tools/looks.py` as it stands: it moves its block in css/app.css past later rules and drops two hand-written lines.
- Checked: pictures of every step of the games it touches at 1920x1080 with 6 players, one step each with up to 12 players at 960x540, no page errors;
  frame rate with and without the plates on a 4x slowed computer (about the same); all unit tests; bowl-e2e. Not checked: a real TV.


## 22 Dec: your character on your phone after every round
- From looking at other party games (Tom: review "game, style, presentation" of the ones viewed). Their phones answer each round
  with your character and your points; ours showed text over an empty screen.
- Shared (`youCard`, js/play.js; last block of css/app.css): on a screen with nothing to tap, your character jumps beside a big
  "+N", droops for a loss, or shows "No points this time" when others scored in a reveal and you didn't (`_flat` from js/tv.js;
  sad only when at least half the room scored). It replaces the small points toast there. With a game's own result card the
  character stands on the card. On the end screen it sits beside your place. Phones still hear the result only after the
  TV's reveal. It grows into the free room and gives way first on a small phone (`fitReach`). Off for team totals without a card.
- The "sad" face had its eyebrows upside down and looked angry, on the TV and the podium too. Fixed in js/avatars.js.
- House Divided: the floating "+200" covered the "+1,000 on target" line. Removed; the line under it already says "right! +200".
- Same day, Tom liked all three sporty tracks: Medal Rush now plays drumline funk, marching band and 70s TV groove in turn, one per event, changing only between events (`music(s)` game hook in js/tv.js, `startBed(kind, theme, exact)` plays that exact recording; no hurry-music switch, so nothing is cut off mid-event). Quick look fixes: the winner card sits low on penalties and curling, GOAL/SAVED drawn outside the push-in so it is never cut off, javelin shows only the athlete running or throwing (no column of waiting throwers), bots throw at different moments.
## 22 Dec: the losing side goes, three games (knockout moves, part 1)
- Tom liked Bracket Battle's glove knocking the losing card off and said yes to seven more. One move per game, about two seconds,
  only when something is decided. These three replace a weaker moment each; four more follow (House Divided, Going Once, Rope a
  Point, Trivia Board).
- Fill in the Funny: after the winner's spotlight a stage hook yanks the losing jokes off (`HOOK_MS`). The empty place keeps
  the joke struck out with its writer, votes and points.
- Real or Rubbish: rubbish is crushed into a bale that drops away and FIB! lands; real gets a gold FACT! stamp. This took over from
  the stamp on the tile. Points, names and phones wait for it (`verdictAt`, `busyUntil`), and score chips keep their order until
  the next statement, because they gave the answer away.
- Nice Try: a trapdoor opens under each fake answer; under the truth it rattles and holds. Same timing as before.
- Shared: `js/knock.js`, `css/knock.css`, `art/knock/` (rendered by `tools/clips/knockkit.py`). Film any of them frame by frame:
  `node tools/knockfilm.mjs <funny|fib|bluff> <dir>` (local server).
- Checked: unit tests, funny, fib and bluff e2e, films at 1280x720 with 6 players. Not checked: a real TV, the sounds by ear, frame rate.

## 22 Dec: a board of their own for Werewolf, Hands Up and Sketch Telephone (admin TVs only)
- Werewolf now plays in a rendered village (`p_village` in `tools/clips/podium.py`, `tools/clips/village.py`, in `WORLD`), on a wooden
  notice board. Every player is a house: their character in the lit window, or a dark house with boards across it once they
  are out. The character used to show twice on each house. The blur behind the board is gone there. Its phones get the
  village strip and colors like the other games.
- Hands Up: a bronze hand per answer rises with the votes, the most votes in gold (was a bar chart), voters below. The winner's
  face under the chart is left out there, the gold hand says it. `--p` on the bar's span is its share of the tallest.
- Sketch Telephone: the write, draw and guess steps stand on a spiral sketch pad (`.skpad`), the chain hangs from clips in the
  game's frame. Fixed for everyone: the "It made it!" stamp sat right of the middle (its landing animation dropped the centering).
- With the house lights at results (`body.lit`): Werewolf has its lit picture (`tools/worldlit.py werewolf`), and the lines under
  Sketch Telephone's chain stand on dark strips, since the lit desk washed them out.
- Pieces: `tools/clips/threekit.py` (`art/werewolf`, `art/quick`, `art/sketch`); the page part is the end of `css/plates.css`.
- Checked: all unit tests, the Hands Up and Sketch Telephone browser tests, pictures of every step with 6 and up to 12
  players and at 960x540, every kind of Hands Up question, the customers' view unchanged, frame rates as before,
  Werewolf's phones at 390x844. Not checked: a real TV or phone, sound.
## 22 Dec: phone screens in each game's own material, and none that scroll (Tom: "do the same for all the phone screens"; "a couple of them have material that scrolls to multiple pages")
- The look: `plates()` in js/play.js + `css/phone-plates.css`: the game's metal rim round the card, its 3D place behind, answers on the TV's
  plates (`art/plates/`), the question on a paper card, gold for the main button and your pick. Seven newer games with no set of their own borrow
  one (`PLATE_KIN`). Werewolf keeps its own look. Only on phones joined to an admin-linked TV (`v._world`), like the TV look. The seven
  borrowed ones are lab games. Bump `PHONE_PLATES_V` for the css; `PLATES_V` must match css/plates.css (test/phoneplates.test.js).
- For everyone: a card still too tall after the three tightening steps shrinks to 95, 90 or 84% before it scrolls (`fitReach`). Bracket Battle's
  pick list, Stone Face, Sketchy Alibi, Sort It Out, Moon Diamond, Hands Up and Flicker Phrase scrolled on a small phone. Sketch Telephone's pad
  was stuck at 136 px on a tall phone and Hue Knew?'s Lock button fell off a short one: both now take the room left. Warmer Colder's typing box
  was 30 px wide. Long game names shrink instead of ending in "…". Hands Up said "+-100" after a missed double. "colours" -> "colors" in Word Turf.
- `tools/phonelook.mjs` redraws saved phone screens with the current styles in seconds; `phoneshots.mjs` got SMALL, CLIPS and HTML.
- Checked: pictures of the steps reached in 90 to 110 seconds of every game at 390x844 and 375x667 with 5 players, 31 games with 10 players at 375x667, nine games again
  with the character card, Sort It Out's Long Line; all unit tests; e2e for quick, agents, sketch, shade, wordhunt. Not checked: a real phone,
  later rounds that look different from the first ones. The lobby still scrolls (26 px at 390x844, about 140 at 375x667).

## 22 Dec: Medal Rush penalties in a Blender stadium, TV-sports scoreboard on every event
- Tom asked how Medal Rush could look more like a commercial game; penalties are the sample. tools/clips/medalkick.py renders a lit
  night stadium from behind the spot (art/medals/kickbg.webp), a 3D keeper with a real head in four poses (keeper.webp) and a
  ball; `--pack` prints the goal-corner numbers pasted as KICKART in js/games/medals.js. kickCam draws on it: keeper sprite
  (dives flipped for the left), ball shrinking into the goal, net bulge, camera flashes on goals, confetti under the card,
  lower-third "X to shoot".
- overlays() (all 11 replays) is now a TV-sports scoreboard: event header, colour stripe, round face, score; penalties show
  each kick as a dot. Winner card is a lower third with the winner's face and colour.
- Checked: unit tests pass; pictures of kick, hurdles, darts at 1280x720; bench 6x slowdown kick about the same as before
  (noisy, 21-38 fps both). Not checked: onn, real phone.
## 22 Dec: flags 209 to 211 (phone flashing, Closest Wins scoring)
- 209, "iPhone screen flashing" in Sort It Out: shared, any game. A redraw of the same step (someone else locked in) replayed the
  whole card's entrance, so the phone went blank and faded back. `settleRedraw` (js/play.js) was meant to stop that but matched the
  card by its text, which never matched. Now the card always counts as seen. Measured frame by frame before and after.
  `keepBar` also puts "Your move" back when a game redraws its own card (it vanished on the first arrow tap).
- 210 and 211, Closest Wins: "5×" was points, not a multiplier. Cards now say "Bet wins +5"; the TV and phone say +3 for the closest
  guess and +2 to +8 for a right bet while people choose; the result lists what the guess and the bet each paid. Scoring unchanged.
  The TV's cards no longer fade in again on every bet.  Years show without a comma (1889); the host caption still has one, because its clip is found by that text.
- Checked: unit tests, lineup-e2e (now fails if the phone blanks or loses its bar), estimate-e2e, pictures at 390x844 with 6 players and
  375x667 with 10, TV at 1280x720. Not checked: a real iPhone or TV.

## 22 Dec: Medal Rush shaded heads
- Every player face on the Medal Rush TV is lit like a 3D head once when it loads (headShell in js/games/medals.js): key light
  top left, shade bottom right, shine, cool rim, inside the face's own outline; square selfies are cut round first. No per-frame
  cost. Checked in pictures (emoji characters and a square photo standing in for a selfie); no real selfie, no onn.
## 22 Dec: Go Fish, a turn with nobody to ask
- Found from test/gofish.test.js failing once with "stuck". That failure was the test: its bots waited on the real clock, so only 30 s
  timeouts moved the game and a very long one passed the step limit. 300,000 six-player games on timeouts alone all end.
- Looking turned up a real fault: take someone's last card while nobody else holds any and you go again, but the phone listed no
  names to ask. It waited out the turn (30 s), or with "No timers" on, until the host pressed Next. About 6 in 100 two-player games.
  Now the next player draws a card from the pond at once and you carry on. The test runs on its own clock and checks this every step.
- Go Fish is shelved (js/packs.js), so no player can start it today; the fix is there for when it comes back.
- Checked: unit tests, 3,000 two-player and 1,000 six-player games. Not checked: a real phone.
## 22 Dec: phone screens, part two: later rounds, final screens and the lobby
- `tools/phoneall.mjs`: bots play whole games in node, and every step's phone view goes to the real play.html. 64 games in about 4 minutes.
- For everyone: later screens that ran past a small phone now fit. Pull It Off's missions (up to 518 px over in a big room), Medal Rush's
  events, Crowded Floe, Nice Try's hearts, Bump Off, Map Dart, Sketchy Alibi. A playing field gives up height in `fitReach` (`field`).
- Rope a Point's typing box was 55 px wide: textareas now fill the card.
- The lobby fits one screen: low header, prompts and team name folded to one line, Leave and Report side by side, and rows that close up
  (`fitLobby`). A half-typed prompt or team name survives someone joining.
- Admin-linked TVs: the final screen's vote and victory poses use the game's plates.
- Checked: every game to its final screen at 390x844 (5 players) and 375x667 (5 and 10 players); lobby for three games with 5 and 10
  players, as the remote, after a game, with the extras open. Not checked: a real phone, screens with the keyboard up.
- `test/teams-e2e.mjs` works again: it picked a removed game (now Name Jar) and opens the folded team name.
## 22 Dec: the room reacts big, the set lights up, and picture buttons for one-or-the-other choices (every game)
- Tom okayed all five ideas from the Sizzle or Fizzle look, "across the board". The phone character went out earlier; the fifth
  (the result acted out by the game's own scene) is the knockout-moves work (js/knock.js).
- TV, characters (`roomReacts`, `teamsReact` in js/tv.js; "The room reacts" in css/app.css): as points land on a result, everyone
  who scored leaps to about twice the size off their plate, a loss droops, and so does anyone left out when at least half the
  room scored. Two-team games react by team; Name Jar's team boxes now show the characters. A game's own moment still wins. It
  waits for the points, so nothing is given away. The "+N" badge moved to the plate's bottom edge so no face covers it.
- TV, light (`lights()` in js/tv.js, `body.lit`): each set has a lit version (art/world/<id>-lit.jpg, from tools/worldlit.py; run
  it after changing a set). A result fades to it and the board turns to 70% glass. Not on steps called "answer" or "show",
  where people still play. Top of the List keeps a darker board: its own drawing is the same shape as its set.
- Phones (`js/pick2.js`): two picture cards as tall as the room left (`--ph`, fitReach). Real or Rubbish, Nice Try's Last Call,
  House Divided, Fair Point, Sketchy Alibi, Hint Squad, Hands Up, Name Jar, Bracket Battle, Sketch Sprint, A to
  Boom, The Moon Diamond. Any list of exactly two answers (`.opts`) gets the size by itself. Pictures: tools/clips/pickkit.py.
- Checked: pictures of the results in 42 games at 960x540; the choice screens at 390x844, 375x667 and 360x740; frames while
  points land on a slowed computer, before and after (same). Not checked: a real TV or phone; the "mixed" sad face in a real room.

## 22 Dec: Medal Rush curling in the commercial look
- tools/clips/medalcurl.py renders the curling hall straight down to the TV's exact sheet mapping (art/medals/curlbg.webp:
  glossy pebbled ice, painted house, lines, side boards, the neighbouring sheets in shadow) and a granite stone plus a white
  handle (stone.webp, handle.webp). curlCam draws the hall once per size; each colour's stone (shadow, granite, tinted
  handle) is put together once. Who is throwing is a lower third (shared lowerThird with penalties).
- Checked: unit tests; pictures at 1280x720 mid-game and on the card. Bench at 6x slowdown: about 16 fps vs 17 before
  (noise range); curling was already the slowest replay on the bench (the zoomed full-screen sheet). Not on the onn.
## 22 Dec: result screens nobody had looked at after the reveal change
- Noise Complaint: the floating "+200" landed on the right answer; gone (the line under it and the score row both say it). Its answer step (`show`) now lights the set too.
- Groan Town, Lob Squad, Bump Off, Slow Getaway, Bridge Out: characters piled up in the side score list; they bounce small on the spot there (`avsmall`), and the "+N" is back at the right of its row.
- A first-game tip under the board: the row bounces small so no face covers it. Somewhere Between: the third row of pin names no longer touches the line below.
- Looked at on the TV at 960x540: the games above except Bridge Out, plus Draw What I Say, Mix-Up Monster, The Moon Diamond, Tucked Away, Medal Rush, Warmer Colder, Control Room; as a customer sees them Noise Complaint, GOAT Toss, Trivia Board, Map Dart, Werewolf. The Moon Diamond's private-question buttons at 390x844, 375x667 and 360x740. Not on a real TV or phone.

## 22 Dec: Medal Rush track events in the commercial look
- Hurdles, long jump and javelin share new surfaces: seamless track rubber, grass and sand tiles (tools/clips/medaltiles.py
  -> art/medals/tile-*.webp), lanes finer toward the back, floodlight falling off toward the stands, crisper lines. All
  baked into the cached track layer; javelin's grass is a cached layer clipped at the throwing line (a pattern fill every
  frame cost about 3 fps on the bench).
- Bench, 8 players, 6x slowdown, before/after: hurdles 11.9/12.6, jump 12.7/12.4, javelin 17.3,20.7,15.8/16.1,17.1
  (noisy cloud numbers; no change). Not on the onn.

## 22 Dec: Medal Rush last events in the commercial look
- tools/clips/medalarena.py: an indoor arena with a lit stage (art/medals/arena.webp) behind stacking and weightlifting
  (lifters now stand on wooden platforms), and a glass backboard (backboard.webp) for free throws. medaltiles.py adds
  court planks (tile-wood.webp) for the free-throw floor. All in the cached background, nothing per frame.
- Numbers at the top of diving, weightlifting and stacking collided with the scoreboard: dive totals dropped (the
  scoreboard has them), lift times above each lifter, stack names above each tower.
- Darts (Blender board and pub) and slalom (Blender skier and alps) were already rendered; unchanged.
- Bench, 6x slowdown, before/after: hoops 14.9/14.2, stack 20.9/21.5, lift 10.1/12.9, dive 20.1/35.8 (noisy). Not on the onn.

## 22 Dec: the losing side goes, four more games (knockout moves, part 2)
- Tom on the first three: "Those all look great. Continue and find more across rest of games." These are the last four of his seven.
- House Divided: the house cracks down the middle and the smaller side slides away. It carries the vote (YES n / NO n), so it took
  over from the bar as the first beat. Two catches at once show two houses; there the smaller side tips and drops instead.
- Going Once: the gavel lands and the bids that lost fly off (`sold.lost`, five at most); the winning paddle turns gold.
- Rope a Point: a tug of war over a mud pit; the losing argument goes in and comes back muddy (`MUD_MS`). A tie keeps the old layout.
- Trivia Board: a wrong answer breaks like glass (`shatter` in js/knock.js; `smash: true` on a callout card) with a glass sound
  in place of the buzzer. Last Card's wrong rows break too, in fewer pieces.
- Films: `node tools/knockfilm.mjs <split|auction|debate|trivia> <dir>` (split and debate need `ADMIN=1`; `N=10` for two houses).

## 22 Dec: big moves in seven more games (knockout moves, part 3)
- Tom: "Continue and find more across rest of games." One per game, only where somebody or something loses.
- Who Said That?, last round: the lie goes through a shredder; its place keeps the words struck out. The chips wait for it.
- Fair Point: the losing line is crumpled and thrown into a wastebasket.
- Odd Hand Out: a claw lifts the odd one out off the vote spotlight's card. Only when caught; the escape keeps its own moment.
- Sketchy Alibi: a cell door slams on the accused on a guilty verdict.
- Hands Up, head to head with two friends: a seesaw; the votes land on the winner's end and the other one is launched. Ties and
  three or four friends keep the cards.
- A to Boom: the blast throws the player's card at the screen and leaves a scorch mark (was a card with a stamp).
- Warmer Colder: the Mole pops out of a molehill and the mallet lands, or misses and the Mole turns up two holes along (was the
  shared card flip).
- Shared: `data-spot-move="bars|claw"` on a spotlit vote row (SPOT_MOVES in js/knock.js, spotRow in js/tv.js); `data-snds` on an
  `.ipstage` plays its own sounds and closes itself after `data-ms`.
- Left alone on purpose: games that already act it out (Bracket Battle, The Cookie Jar, Heckle Row, the arcade games, Face Down,
  Category Crasher's card flip) and games where nobody is knocked out at a reveal (Map Dart, Hue Knew?, Name Jar and the like).

## 22 Dec 2026: Map Dart and Picture Charades get boards of their own (admin-linked TVs only)
- Picture Charades: a small rendered theater (`art/charades/`: set, curtain, arch). Curtain closed with the next actor's
  character in front, open on them in the spotlight during the turn, guessed cards on the stage afterwards.
- Map Dart: larger map in a wood and brass frame, gold land on a dark sea with grid lines, a push pin per player color and
  a gold dart at the right spot (`art/pindrop/`). Each pin is its own element, so a pin dropping no longer repaints the map layer.
  Up to 7 rows in the distance list. Its plates went from stitched to screwed (dashes ran through the scores).
- Everything sits behind `body.world:not(.phone)` (end of `css/plates.css`; `real()` in pindrop.js, `house` in charades.js).
  Rendered by `tools/clips/threekit.py`.
- For everyone: the U.S. and Europe maps no longer ask for places outside them (Havana, Toronto, Tunis, Baghdad and others sat in
  the same box); and the score row no longer turns into a side list when the map finishes loading after the first drawing.
- Checked: all unit tests, pindrop-e2e, charades-e2e, pictures with 6 and 12 players, two actors, 16 cards, all three maps, 960×540,
  customers' view; frame rate at a 4× slowed computer about the same as before. Not checked: a real TV, sound.

## 22 Dec 2026: Color Fetch and Freeze Dance get boards of their own (admin-linked TVs only)
- Color Fetch: the hunt is on a paper sign with a paint bucket in that color, or a magnifying glass over the thing to find; the
  first three back stand on a podium. Freeze Dance: large characters on a light-up dance floor that ices over at FREEZE, each
  frozen character in a block of ice, winners on the podium. Pictures in `art/kids/`, rendered by `tools/clips/threekit.py`;
  styles at the end of `css/plates.css`.
- `test/kids-e2e.mjs` had stopped working before this (the menu shelf slides, so its mouse click missed the box); it presses the box itself now.
- Checked: all unit tests, the browser test's Color Fetch and Freeze Dance parts (customers' look), pictures of every step with 6
  and 12 players, customers' view unchanged, frame rate at a 4× slowed computer the same as before. Not checked: a real TV, sound.
## 22 Dec: The Cookie Jar, rebuilt with half the rules
- A flat game night, and Tom: people got lost "largely around why they would not just bet max". They were right: promising the
  max and taking it was the best line. Typed promises, smallest-promise-first order and the "lose the whole jar" verdict are gone.
- Now: three cookies each. One at a time, in random order, you privately see what is left and take 3, 4 or 5. Then everyone
  says how many they found (lies allowed), the TV marks where the numbers stop adding up, and the room argues and votes.
- Every vote for a thief moves what they sneaked from the thief to the voter, up to their whole take. Wrong votes cost
  nothing. The last jar counts double. Eight or more players split into two jars.
- Balance, scripted players, 1,000 games each: at 4 players always-max wins about 23% (even is 25%), always-fair 28 to 37%.
  Weak spots: six people voting purely at random (always-max 26%, even 17%), and three sharp players, where fair play wins half.
  test/cookiejar.test.js fails if always-max reaches 30% at four players.
- 13 new host sentences (434 characters) recorded the same day on Tom's yes, 0 failed.

## 22 Dec: The Cookie Jar, the lid comes down on "Guilty!"
- Tom said yes to a knockout-style move for the new verdict. The thief reaches into the jar, the lid slams on the arm, the
  thief wriggles free. Full screen for 4.3 s, only when the room names a real thief; an innocent or no verdict plays as before.
- The boom and the crowd wait for the lid (`SLAM_AT`). The last player's take now gets its own moment before any verdict.
- Art: `tools/clips/knockkit.py --only jar,jar-lid,jar-arm`. Film: `ADMIN=1 node tools/knockfilm.mjs cookiejar <dir>`.
- Checked: unit tests, the game's browser test, a film frame by frame. Not checked: a real TV, the sounds by ear.

## 22 Dec: Control Room and Somewhere Between get their own TV boards (admin-linked TVs only)
- Control Room: a wall of monitors over a lit mixing desk. Each crew member works at their own monitor (character, name, who they
  need, time left); the ON AIR sign, the ratings as lamps, and done, clock and bloopers in the desk's three windows. Before and
  after a shift: a big screen between four small ones, which go dead when the show goes off the air.
- Somewhere Between: a brass rail with an enamel strip in a wooden case, a plaque for each end. While the room guesses, a pearl
  marble rolls to where the room stands; at the reveal a gold slide marks the secret spot and everyone's tag hangs over theirs
  with their points. `tagSpots` keeps tags apart when the whole room guesses the same place (tested with 11 on one spot).
- A straight rail on purpose, not a half-round dial, which would look like another product's.
- Pieces: `tools/clips/threekit.py` (art/control, art/meld); styles at the end of css/plates.css.
- Checked: unit tests, meld's browser test, every step at 3, 6, 10 and 12 players, the longest words, both ends of the rail,
  customers' view against main (unchanged), frame rate against main (same). Not checked: a real TV, sound.

## 22 Dec: game music varies, and stops starting over
- Tom: "some games may need a bit more exciting music - or at least vary at times". Measured all 107 recordings first. Causes found:
  most games looped one tune; after each clock's last ten seconds the tune went back to its first second, so a game of short
  questions played the same opening all night; the "tense" half of most themes measures about the same as the calm half, so finals
  did not lift; loops jumped back off the beat; some tunes were 10 dB quieter than others.
- Now (js/tunes.js): each game has two or three tunes; a new round brings the next one once the last has had a minute, and the
  last round or final brings a livelier one. The end of a clock plays the tune 7% faster where it is. A tense moment and back
  carries on where the music was. Loop points and volumes are measured (tools/tuneloops.py -> js/tune-data.js). Nothing new was
  recorded: themes of cut games and the old family tracks. Pack mates never share a tune (test/tunes.test.js).
- `THEME_FROM` and `startTheme` in js/sfx.js are gone: a new game gets its music by a row in `TUNES` (and `LAST` for its final).
  Medal Rush still picks its own per event (`music`). Freeze Dance, Pattern Parrot and Noise Complaint unchanged. Only two unpacked
  tunes are kept in memory (about 35 MB each; before, every game's stayed for the night).
- Checked: unit tests; tunes, fib, intro and medals browser tests; sound traces of Real or Rubbish and Fill in the Funny; bots through
  every game to see which tunes play when (Word Turf, Name Jar, Category Crasher and Flicker Phrase did not reach their finals that
  way). Not checked: by ear, the onn, an iPad.

## 22 Dec: Warmer Colder and Out You Go get their own TV boards (admin-linked TVs only)
- Warmer Colder: a tall thermometer that climbs a step for every "Warmer", drops for every "Colder" and fills when the word is
  found, next to a plank board where the Host's answers hang as signs (the newest big, the seven before it small). The Host,
  the finder and the Mole show as large characters on their steps.
- Out You Go: the challenge's name on a bulb-lit marquee, every player on their own trapdoor with their name on its front, and the
  Hecklers in a balcony. A knocked-out player's trapdoor opens and they drop through.
- `tools/clips/threekit.py` can now render several pieces with words in one run (it kept a font from the scene before).
- Pieces: art/wordhunt, art/knockout; styles at the end of css/plates.css.
- Checked: unit tests, Warmer Colder's browser test, every step at 6 to 12 players, partner stages,
  customers' view against main (unchanged), frame rate against main (same). Not checked: a real TV, sound.

## 22 Dec: dark titles for Groan Town, Bridge Out, Slow Getaway (admin TVs only)
- Tom ("do those now"): the last three newer games with no title. tools/clips/night.py t_groan (diner at night, flickering
  lamp, green hands up from the lawn), t_bridge (a truck stops at the canyon edge as the plank bridge drops into the river),
  t_getaway (museum after hours, red lasers sweep past a gold frame on a plinth). Checked: frames of all three, unit tests.
  Not checked: the onn, sound.

## 22 Dec: an Amazon version of the Android app, and what Apple TV would take
- Tom asked to cover Apple TV and Amazon. `CC_AMAZON=1` builds the Android app without Google's code scanner (Fire devices have no
  Google services). The store build now makes `app-release.aab` for Google and `couch-commotion-amazon.apk` for Amazon.
- `tvapp/STORE.md`: Amazon steps, form answers and reviewer instructions; Vega OS (newest Fire sticks) can show our web page; Apple's
  rule 3.1.3(b) wants in-app purchases for anything a game unlocks, which also affects the iPhone app.
- TV store screenshots retaken with today's look (`tvapp/store/tv-1..5`); Google Play still has the older ones.
- Checked: unit tests; both store files build, and the build confirms Google's scanner is absent from Amazon's. Not checked: a real Fire TV.

## 22 Dec: bots that play like people, for filling a seat
- Tom: "I think they can be leveraged in real games to fill in a few slots for people. However I think the bot needs to be more
  like a real person in how it answers." He picked: up to three, named as bots, and they can win.
- Answers: js/games/bot-brain.js (each bot has its own skill for the night and keeps its answer to a question) and
  js/games/bot-answers.js (believable wrong answers for every question in Trivia Board, Crowd Pleaser, Top of the List, Deep Cut; lines
  for every prompt in Bracket Battle, Fair Point and Rope a Point; hints for all 809 Hint Squad and Word Turf words). Only the TV fetches it.
  Changed bots: trivia, crowd, tower, deepcut, rebus, spin, crew, agents, bracket, split, fairpoint, debate, pindrop, grid,
  estimate. Bracket Battle's house answers now fit the prompt too.
- No bots (`meta.noBots`): sketch (already), dash, monster, alibi, describe, bowl, charades, hunt, freeze, faker, control, wordhunt,
  werewolf, mystery, dares, whosaid, quick. Bots from the last game sit out and come back. Settings, Testing tools still adds any number.
- A person joining a full lobby takes a bot's seat. During a game they wait, as before.
- Checked: test/bots.test.js (whole games of the 15, no filler, wrong answers judged wrong by each game's own rules),
  test/botseat-e2e.mjs. Not checked: a real game night with people and bots together.

## 22 Dec: every game's rules made clear, twists that explain themselves
- Tom: "I want it to be very clear around what each person is supposed to do", and twists "very obvious on their phone of how to use
  them (and how many they have to use/left)".
- Twists: every twist game's How-to gets a step for them by itself (`twHow`, `TWIST_GAMES` in js/twists.js; a test fails when a twist
  game is missing), and seven sample rounds mention them. Buttons say "2 left" or "none left"; each opens and says what wins, what
  a miss costs, then asks. `bar` in twInit must follow "if you …".
- Settings: "Steal and Freeze" controlled two twists that are gone. It is now "Slow down a rival" and turns those twists off.
- "Your move" says what to do in 18 games (js/nowdo.js, for games with no line of their own in phoneHelp). `help.must` forces the bar
  on when the phone has no button (Map Dart's map).
- Results that say why you scored: Bracket Battle, Category Crasher, The Moon Diamond, Fair Point, Fill in the Funny. Draw What I Say
  says how the describer scores.
- Not changed, waiting on Tom's picks: Face Down, Stone Face, Rope a Point and Nugget Hunt's last question.
- Four new sample-round sentences recorded (Tom's yes on the card).
- Checked: unit tests, the browser tests of the games touched, phone screens at 375x667 in a browser. Not on a real phone.

## 22 Dec: 16 new tunes
- Tom liked the first pass ("These are all great - ok creating some more if needed to fill out more games"). Recorded for the
  thinnest lists: second or third tunes for Tile Trail, Sketch Sprint, Hands Up, A to Boom; own finals for Tile Trail, Sketch
  Sprint, A to Boom, Real or Rubbish, Top of the List, Nugget Hunt, Out You Go, Lob Squad, Bump Off; own openers for The Cookie Jar,
  Slow Getaway, Groan Town. Files `tune-<game>[-final]`, prompts in audio/SFX.md, about 1,030 credits each (17 takes, one a redo).
- Checked: unit tests, the tunes browser test, measured energy and loop points. Not checked: by ear, the onn.

## 22 Dec: a highlight reel after the podium (admin TVs only)
- Tom: "is there anything we can show/replay on screen afterwards?" and yes to starting with three games. Between the winner's podium and
  the final results the TV replays two or three moments, 15 seconds at most; it plays by itself and any button ends it.
- Shared: js/reel.js, css/reel.css, `playReel` in js/tv.js (`?reel` shows it on any screen, `?noreel` turns it off). A game keeps `s.reel` as it
  plays and exports `reel(s)`, best moment last. Pieces move by opacity and transform only.
- Out You Go: every trapdoor in order, then the duel's last fall in slow motion. Nice Try: the truth nobody believed (or the boldest
  bet), then the two best lies. Map Dart: the biggest comeback, the closest pin, the worst miss.
- Not shown in Everyone vs. the TV, or where the podium itself is off (calm mode, reduced motion).
- Checked: all unit tests (test/reel.test.js is new), test/reel-e2e.mjs, the Nice Try and Map Dart browser tests, pictures at 2 to 20 players,
  60 fps in Chrome slowed 6x. Not checked: a real TV, sound. No host lines (nothing recorded fits yet).

## 22 Dec: Amazon's newest Fire sticks (Vega OS), and AirPlay groundwork
- `vegaapp/`: an app for Vega OS that shows the TV page full screen (Amazon's WebView). Built and run on Amazon's virtual TV on Tom's Mac:
  menu, arrows, OK, Back, a sample round, going Home and back, retry when the internet drops. Not checked: a real stick, sound by ear,
  whether the stick's screensaver starts during a slow game (no documented way to hold it off was found), speed.
- Website half of AirPlay from the iPhone app (`ccTvOn`, `ccTvRoom`, `ccKey`, `tellApp`; test/airplay-e2e.mjs). Customers see no change: it
  only acts inside the next iPhone app, which is on the branch `airplay`.
- Join screen: the "Someone far away?" line was cut off on a 1080p TV and tiny. It is a little bigger and always whole; the QR code is
  8% smaller there to make room. Checked in a browser at 1920x1080, 1280x720 and 960x540.

## 22 Dec: the bot test no longer fails now and then
- `test/bots.test.js` failed about one run in five: it banned words like "Banana" and "Socks" even where they are a fair answer
  (Banana for a vegetable). It now allows one where it fits the question. The bots were right and are unchanged. 400 runs, 0 failed.

## 22 Dec: iPhone app sends the game to an Apple TV (AirPlay)
- Tom chose this over a separate Apple TV app. With Screen Mirroring on, the TV shows the game's TV page and the phone joins that room
  and works as the TV remote. `iosapp/modules/tv-screen`, `iosapp/plugins/tv-screen.js`, `iosapp/App.js`; how it works: `iosapp/README.md`.
- Not in any released build. It goes out with the next iPhone build (new native code: the Xcode project has to be made again).
- `.github/workflows/ios-check.yml` compiles it on GitHub's Mac (Xcode 27.2) and opens it in the simulator with a stand-in TV; pictures on
  the branch `ios-check-shots`.
- Checked: compiles; in the simulator (iOS 27.2) the TV page and the phone page load side by side and the phone is offered the TV's room.
  Not checked: a real iPhone with a real Apple TV, sound, the remote pad's buttons inside the app (their web side has a browser test).
- Start page: five choices fit one phone screen in that app.

## 22 Dec: Map Dart's phone map, smoother pinch and zoom (everyone)
- Tom: "make it as smooth as possible when pinching and zooming". Cause: every finger move made the phone redraw the whole world's
  coastline (a 700 KB drawing). Now the phone slides and stretches a ready-made picture and a helper on another thread draws a sharp one
  when the map rests or has moved far (`js/games/pinmap.js`, `js/games/pinmap-worker.js`; phones without that draw it on the page).
- Feel: the spot between the fingers stays there (it used to slide); lifting one finger lets the other go on dragging; a flick runs on and
  slows down; past the edge the map gives and springs back; a slow second finger no longer leaves a pin; a pinch may start on + − or
  Lock it in without pressing it; quick taps on + add up; Safari's own page zoom is blocked on the map. Any spot can come to the middle,
  so southern places are no longer stuck under the Lock button. The close-up is 2.5 times bigger (it was about 1.3) and moves beside the
  finger near the top edge.
- Checked: all unit tests (test/pinmap.test.js is new), test/pindrop-e2e.mjs with real touches on the world, US and Europe maps, with and
  without the helper; phone pictures at 390x780 and 375x667. Safari's engine (WebKitGTK, in the container): the same pinch went from
  28-43 ms a frame to 16-17. Not checked: a real iPhone, the iPhone app, the buzz.

## 22 Dec: Tom's picks from the rules pass: four scoring changes, and Double down in two more games (everyone)
Tom took all the recommendations ("Go with your recs").
- Face Down: a wrong call costs 200 points (it was a card) and catching a liar pays 100 (was 200). The phone shows both before you call.
  In simulated games, calling the biggest pile every round now wins about 45% at 4 players (it was 60 to 75%) and 25% at 7 (38 to 40%).
  Still the best simple habit; a higher price (300, 400) made no difference.
- Stone Face: the chips are gone. Every call is worth what three chips were: +900 for a liar, −300 for a wrong call, and +600 to the honest
  player. The strongest dull line (claim 7 or more, always call the top claim) went from 57% to 51% at 4 players and 47% to 33% at 8.
- Rope a Point: a 10-second secret pick after each pair of lines (it ends once everyone has picked), then one big button that pulls only for
  that side. The TV shows who has picked, never which side. Picking once the rope is moving still pulls but doesn't score. The phone's
  "your side won" line never showed for people before; it does now.
- Nugget Hunt: on the last question every coin on the right answer pays 100. No more triple for all on one.
- Who Said That?: Double down on a guess (two a game, not in Two Truths & a Lie, and not on your own answer). If the last guess comes in while
  the TV is still announcing a Double down, the answer waits for it.
- Inner Clock: Double down before GO: within half a second doubles the round, otherwise −100 (−200 in the last round, where points double too).
  One a game, two in a Long game. The wait before GO is 8 s (was 5) and 11 s in round one (was 8).
- How-to pages, practice rounds, bots and phone hints match. New sentences without a recording are silent.

## 23 Dec: iPhone app for the App Store: a controller and nothing else
- Tom's pick (22 Dec). The App Store edition can't be the game screen, host on the phone, link an account or use AirPlay; those parts moved to
  `iosapp/family/` (TestFlight only) and are left out of the App Store build altogether. How the two are switched: `iosapp/README.md`.
- New in the app: its own start screen (name, scan, type the code, "Back to room"), a list of what may open (`iosapp/rules.js`), and links that
  open the app from the TV's code (off until Apple finishes the account move). Fixed on the way: "Save Image" from a share picture had
  no photo permission text, which makes iOS close an app; the camera text now mentions selfies.
- Website half (nothing changes outside that app): js/play.js hands joining and leaving to the app; watch.html inside a store app leaves out the
  locked-game screen, which showed prices when the TV was a browser; `.well-known/apple-app-site-association`.
- App Store text, reviewer notes, privacy answers: `iosapp/STORE.md`. Nothing submitted.

## 23 Dec: the last six games without a place of their own (admin TVs only)
Tom: "Let's do numbers 2 and 3 across every game that lacks a tv look. Don't limit to the released games."
- Medal Rush, Bridge Out, Lob Squad, Groan Town, Bump Off and Slow Getaway now play in their title's place like every other game (`WORLD` in
  js/tv.js, art/world/, tools/worldlooks.py), with their own frame, score plates (tools/clips/platekit.py) and matching phones.
- Medal Rush: the event's name on the stadium's hanging board, medals swinging while you read the rules, and the result is the medal winners
  on their steps wearing the medals, everyone else beside them (a tie for a medal keeps the plain list). Bridge Out: the plans taped to a drafting
  table, players in hard hats, a wrench and a loose bolt, result rows green or red. Pieces: `tools/clips/restkit.py`, css/plates.css.
- threekit.py can now be used by other scripts. PLATES_V 7 and WORLD_V 4 in js/tv.js. TVs without the 3D sets are unchanged.
- Checked: unit tests; every step at 3, 6 and 12 players; every phone screen at 375x667 (nothing scrolls); frame rate the same as before in five
  of the six. Not checked: a real TV, sound.

## 23 Dec: 37 more games play on an object of their own (admin TVs only)
Same ask from Tom. Every game that had only a metal frame round dark glass now has its own thing on the TV.
- Boards: jigsaw table (Brain Teasers), guest list on a clipboard (Category Crasher), case file (The Moon Diamond), laboratory (Mix-Up Monster),
  fairground wall with a real rope (Rope a Point), card table (Face Down), sale room with a gilded frame (Going Once), studio and easel (Sketch Sprint,
  Hue Knew?), gallery (Draw What I Say), split wall (House Divided), kitchen tiles and glass jar (The Cookie Jar), felt tray (Match Mates), temple wall
  (Pattern Parrot), marble and a stone bust (Stone Face), pegboard and notes (Hint Squad), bowling green (Closest Wins), field (Word Turf), evidence
  wall (Sketchy Alibi), stage truss (Crowd Pleaser), mission case (Pull It Off), layers of earth (Deep Cut), barn (GOAT Toss), newspaper (Fair Point),
  truth machine with two push buttons (Real or Rubbish), mine and pan (Nugget Hunt), carved floor and sandstone tiles (Tile Trail), crypt (Haunted
  Quiz), sorting rack (Sort It Out), amplifier (Noise Complaint), lamp board (Flicker Phrase), open book (Silly Story).
- One main thing: a stopwatch with the time on its dial (Inner Clock), a card held by two gloved hands (Odd Hand Out), signs up a mountain (Top of the
  List), a 3D rock, paper and scissors (Rock Paper Showdown), cue cards (Who Said That?).
- Pieces: `tools/clips/restkit.py` (one picture each, `--only name`), styles at the end of css/plates.css. The TV views of nine games gained a class
  with the step's name; nothing else in the games changed. PLATES_V 8.
- Bigger boards had made the words smaller. Boards with room now show their contents larger and rooms of up to eight get larger score plates; in the
  main step of each game the words are mostly 80 to 105% of their size before (Inner Clock 70%, its time is on the dial).
- Checked: unit tests; every step with 6 players, main steps with 3 and full rooms; frame rate the same as before; the phone screens that scroll at
  375x667 with 8 players (Stone Face, Mix-Up Monster, Who Said That?) scroll the same on main; customers' screens compared in ten games, no change.
  Not checked: a real TV, sound.

- Checked: all unit tests, `test/iosapp.test.js` (new), `test/iphoneapp-e2e.mjs` (new), airplay, joining, notv and watch browser tests; both
  editions bundle; the App Store edition compiles (Xcode 27.2) and holds none of the family parts. In the simulator an iPhone, a small iPhone
  and an iPad opened a link to a real room on the live site, joined as "Tom" and followed the TV to "Ready to play". A link that arrives in the
  first seconds while the app is still opening can be lost (seen once on a slow machine). Not checked: a real iPhone or iPad, the camera, taps
  inside the app, vibration, sound, lock and unlock, "Back to room", the family edition's new folder in the simulator.

## 23 Dec: more on-screen content for 12 games, and lists that no longer come back early (everyone)
Tom: more questions and prompts for every game, "prioritize ones that won't require more credit". Everything here is only shown, never read
aloud, so nothing needs recording and nothing goes silent.
- Old → new: Letter Lists 120 → 236 categories (with bot answers), Noise Complaint 300 → 565, Sketchy Alibi 147 → 296 charges and 78 → 182
  alibis, Fair Point 201 → 315 opinions and 18 → 38 finals (with bot lines), Name Jar 50 → 205, Fill in the Funny 60 → 110 two-blank lines,
  Silly Story 60 → 79, Pull It Off 300 → 397, Sketch Telephone 389 → 532, Picture Charades 468 → 702, Control Room 62 → 100 names,
  Sort It Out 57 → 124 sets of five and 21 → 32 long lines.
- Sort It Out: the host reads only the rule, so the new sets of five reuse the old rules word for word (`MORE` in `lineup-bank.js`). Two sets
  with the same rule don't meet in one game. Planet sizes and temperatures checked against NASA's fact sheet; the other dates and
  measurements were not looked up one by one, only the doubtful ones.
- What a TV remembers: Sketchy Alibi and Warmer Colder had no memory at all, Fair Point kept 30 opinions, Category Crasher 40 words, Letter
  Lists 72, Hands Up 100, Sort It Out 44. They now go through (nearly) the whole list first (`FRESH_FIRST` and `SEEN_CAP` in js/tv.js; checks in
  `test/depth.test.js`).
- Checked: all unit tests; browser tests for the eleven changed games that have one; phone pictures at 390x844 and 375x667 for Letter Lists,
  Sketchy Alibi, Fair Point and Sort It Out. No new line is longer than the longest old one in its game. Not checked: a real phone or TV.
## 23 Dec: five safety fixes (Tom: "Do all five", from the architecture review, project doc 85)
- **A game that hits an error no longer leaves the TV stuck.** `gameFault` in js/tv.js: an error in a game's clock, drawing, Next or a phone's
  screen is caught, reported once to the admin page as before, and the TV shows a bar with Next (All games if Next fails too). A clock step that
  fails is put back as it stood. The error is thrown again on its own, so browser tests still fail on it. `test/fault-e2e.mjs` plants each kind.
- **Older iPads** (Safari before 16) lost a typed answer when time ran out: they have no `requestSubmit`. `submitForm` in js/play.js and js/tv.js.
- **Pack lists:** `test/packs-server.test.js` compares js/packs.js with the three server functions and the database's own list
  (`supabase/party-items.sql`, a copy) for every pack on sale or with a release date. Give a pack a date and it lists what is missing.
- **Tests before release:** `.github/workflows/release.yml` runs `tools/unit.sh` and publishes only if it passes. Works once GitHub's
  Settings > Pages > Source says "GitHub Actions".
- **Error log:** a scheduled task reads new errors every day.

## 23 Dec: recordings play from Cloudflare (Tom: "Yes, switch it")
- **Domain.** Cloudflare (free plan) now runs couchcommotion.com's DNS; Namecheap only holds the name. Records are
  edited at Cloudflare. All site records are "DNS only", so visitors still go straight to GitHub Pages. Undo: choose
  "Namecheap BasicDNS" at Namecheap.
- **Sounds.** The `couchcommotion-media` bucket holds all 18,469 recordings (the media workflow now checks each one by
  checksum) and answers at media.couchcommotion.com; any site may read it (GET, HEAD). `js/media.js` starts on this
  site and moves to the bucket once it answers, so a network that can't reach it keeps its sound. `AUDIO` is a live
  value now. test/media.test.js.
- **Left.** The recordings are still published with the site as the backup. Before they are left out, `js/media.js` has
  to start on the bucket. Moving the pages themselves to Cloudflare Pages is the next step.

## 23 Dec: poop and throw-up join the cheer buttons (everyone)
Tom: "I think we at least need a poop and throw up one."
- `REACTIONS` in js/tv.js is now nine: five cheers on the first row, four boos (👎 🍅 💩 🤮) centered on the second. Poop plops, throw-up heaves
  and drips (css `.react.poop`, `.react.sick`; also on the remote screen). Aimed at someone, they land with a squash and a rude noise
  (`landSound`: noise-fart, noise-squelch, at most one every 5 s, otherwise the plain splat). Both make the sender's and target's character sad.
- They are the device's own emoji like the other seven; a TV or phone on Android 7 has no 🤮 and may show an empty box.
- Checked: unit tests; every phone screen of all games at 375x667 (none with cheer buttons scrolls); pictures of phone and TV in Hands Up.
  Not checked: a real phone or TV, the sound by ear, the "You're in the audience" screen.

## 23 Dec: Settings rebuilt as pages (everyone; Tom: "a lot of stuff could be more polished")
- **Was:** about 25 cards in three columns, cut off above the bottom of the screen, small words, three kinds of button that looked alike.
  Changing anything below the first screenful jumped the page to the top and left the remote's highlight off the screen.
- **Now:** a list on the left (Sound, Games, Twists, Room, Picture, This screen) and one short page beside it; no page scrolls on a TV. Moving down
  the list shows each page, Right or OK goes in, Left comes back (`data-navcol` in `enableDpad`, js/ui.js). On/off rows are switches; rows with
  several choices show them all, and a mouse or finger can press the one it wants. The row in focus is cream. December snow stays off it.
- Volumes and Game length step in the order shown (Off, Low, Medium, Full; Short, Normal, Long). Changing Host voice plays a line at the new level.
- Wording: Narrator → Host voice; "Rounds move on by themselves" → Move on automatically; Room code Shown/Hidden → Hide the room code; "New room:
  Everyone has to join again" was wrong (phones follow by themselves) → New room code. Game length "Full" → Normal.
- **Testing page** (test bots, voice, clips, flags): admin-linked screens, `?flag`, `?cliplab` and `?local` only. Customers add bots on the join screen.
- The access code moved from the bottom row to This screen (reviewer note in tvapp/STORE.md updated).
- Code: `SET_PAGES`, `settingsHtml` in js/tv.js; the last block of css/app.css. `test/around-e2e.mjs` walks every page with the arrows.
## 23 Dec: the cheer buttons are our own clay pictures (everyone)
Tom: "let's redraw them - and can rationalize them or further optimize the rest", with the skull and the clown added.
- Ten in two even rows: 👏 😂 😱 🔥 ❤️ / 🍅 💩 🤮 💀 🤡. 👎 is gone (the tomato says it better). The lobby's Wave uses its own drawing too.
- `tools/reactions.mjs` draws them with the player characters' clay filter into `art/react/` (11 files, 97 KB); `js/reactions.js` is the one list
  (phone, TV, remote screen). Bump `REACT_V` after redrawing. A reaction still travels as its emoji. No more empty box for 🤮 on Android 7.
- The skull rattles, the clown wobbles; aimed at someone they land with noise-slidedown and noise-nosehonk (same one-in-5-s limit).
- Checked: unit tests; every phone screen of all games at 375x667 (none with cheer buttons scrolls); pictures of the phone, audience screen and TV.
  Not checked: a real phone or TV, the sounds by ear.
## 23 Dec: two Going Once rounds from old recordings, and the unused clips removed (everyone)
Tom: "Can we re use any of those old clips anywhere else?", then picked "Build rounds, remove the rest".
- New sales: a wizard's tower and a museum of odd things (16 sales now). All 40 lot names were already recorded for the first version of the game,
  so the text must stay word for word. The rows are back in `audio/record-list.csv` as recorded.
- Not recorded: "Today you are building a wizard's tower." and "Today you are building a museum of odd things." The host skips that sentence; the job is on the TV and phones.
- Removed 1,969 clips (54 MB) that no line in the game can play. Git history and the R2 bucket still have them.
- Checked: unit tests; pictures of the TV for both sales and of the phone for the museum at 390x844, with 375x667 measured (nothing scrolls). Not checked: the clips by ear, a real phone or TV.

## 23 Dec: Medal Rush's penalty shoot-out in live 3D, a speed test (admin-linked TVs only; Tom: "Sure")
- **The question:** can the onn 4K Pro draw real 3D smoothly? If not, the idea is dropped; it is not to be extended to other events before then.
- `js/games/medals-3d.js` draws a small stadium with WebGL 2, all made in code (no models or pictures to download): five cameras that change
  every few kicks, a slow-motion chase of the winning goal, then the winner and everyone's characters. Same kicks, clock, points and
  scoreboard as before; phones unchanged. The kicks after the winner card start 0.7 s later than in the pictures (out of the 2.5 s hold).
- **The pictures stay.** They take over by themselves, in the same replay, when there is no WebGL 2, when the 3D is lost, or when it is too slow:
  under 45 frames a second it draws smaller (1280, 960, 640 wide), under 30 twice at the smallest it gives up (`js/games/medals-3d-rules.js`).
- **Switch and compare:** Settings → Testing → Shoot-out test (`js/kicklab.js`, or `?kicklab`) plays the same 32 kicks as pictures, then in 3D,
  and shows both frame rates; "Games use" picks one for real games. Saved as 'cliplab' events 'shoot-out pictures' / 'shoot-out 3d'; in games the
  frame-rate log counts 'replay kick 3d' and 'replay kick pictures' apart (a game can export `fpsStep`).
- Measured here: script work per frame, 8 players, computer slowed 6x: pictures 1.4 to 1.8 ms, 3D 2.8 to 3.1 ms; about 120,000 to 150,000
  triangles a frame. The cloud computer has no graphics chip, so it says nothing about the onn's.
- Checked: unit tests, `test/shootout-e2e.mjs` (a real game in 3D, then the 3D killed half way: the pictures finish it), pictures of every camera.
  On a Mac with a real graphics chip it draws correctly (one frame about 1 ms). Not checked: any real TV.

## 23 Dec: Sketch Telephone's reveal is read out loud (everyone)
Tom, after seeing how Big Potato's Scrawl gets its laughs: "Yes do that."
- Each chain has a reader: the player who started it. The TV names them with their character ("Grandma Jo, read it out loud!", or "tell us what
  you see!" on a drawing), and their phone shows the words big. Anyone can still tap Next (flag 161), and it still moves on by itself.
- The host no longer speaks between steps, so he doesn't talk over the reader. He opens with "Read them out loud." (an old recording).
- "Watch it change…" is gone from the TV; the chain count sits beside the reader's name. Turn order and scoring are unchanged.
- Checked: unit tests (new ones for the reader), `test/sketch-e2e.mjs`, pictures of the TV (both looks, 1280x720) and phones at 390x844 and
  375x667 (nothing scrolls). Not checked: a real TV or phone, the clip by ear, nine or more players in pictures.

## 23 Dec: private lines between the TV and each phone (OFF for everyone; Tom: "My TV only, then decide")
Every message used to go to everyone in the room, and Supabase bills each delivery. `js/lanes.js` gives each phone a channel of its own.
- **Off:** `LANES` in js/config.js is false. Only the TV has a switch: Settings → Testing → Private lines (admin-linked screens), or `?lanes`. Phones follow it.
- A phone says it can use a line, the TV offers one, and the phone leaves the room channel. No answer on the line for 5 s: back to the room channel. An old phone or an
  old TV page stays on the room channel. A TV that reloads opens the lines again at once. At most 60 lines a TV; anyone past that stays on the room channel.
- On a line, a check-in says the number of the screen the phone has; an unchanged screen isn't sent again. Same encryption as before.
- With lines on, a TV waking from sleep gives everyone time to check in before it removes anyone.
- Messages a minute, 8 phones playing (shared → lines): Trivia Board 2,905 → 629, Crowd Pleaser 2,890 → 647, Nice Try 2,195 → 444, Letter Lists 1,840 → 388,
  Map Dart 1,209 → 248. Medal Rush 2,527 → 601 (another run with a busier event: 1,595 on lines). Crowd Pleaser with 16: 10,853 → 1,262. Busiest second with 8,
  outside Medal Rush: 126 to 243 → 28 to 54. The free plan allows 100 a second for the whole project.
- Delay on the live service, from a page on Tom's Mac with 9 test connections: press to answer 38 ms either way (slowest 5%: 55 → 48 ms).
- Tools: `tools/fakert.mjs` (a stand-in for Supabase Realtime for browser tests), `tools/msgmeter.mjs` (counts messages), `test/lanes-e2e.mjs`.
- Checked: unit tests; `lanes-e2e` (14 cases: the Settings switch, lost connections, reloads, late join, old pages, refused line, lost messages, new code, 20 phones); 12 joining and
  reconnecting browser tests, off and on; two whole games on lines. Not checked: a real phone or TV, a phone locked in a pocket, a night on the live service.
## 23 Dec: the room no longer waits for someone who has left (every game, everyone)
Found while play-testing the unreleased games: when a player left mid-game the TV waited out their clock on every step, and a step with no
clock sat there until someone pressed Next. In the simulator Category Crasher took 13 minutes in place of 3, Closest Wins 11 in place of 3.
- Tapping Leave during a game now marks the player as gone at once (it was ignored); a phone that goes quiet still counts as gone after 30 s.
- Once only absent players are left to play, the step ends by itself: 4 s after a Leave, 8 s for a quiet phone. `js/absent.js` asks the game in
  a copy: the absent players make their moves there, and if that ends the step nobody else was being waited for. Anyone still thinking keeps
  their whole clock. "Ready" steps (Letter Lists, The Moon Diamond, Odd Hand Out, Werewolf) count only the people still here.
- Their seat, score and turn order stay; a phone that comes back plays on at once.
- Word Turf: a captain who gave no clue in time kept the job, so a team whose captain left never got another turn. The job now passes on every turn.
- Medal Rush: joining while an event's medals were up broke the new phone. It now says they play from the next event.
- Checked: unit tests (`test/absent.test.js`), `test/absent-e2e.mjs` (leave, keep thinking, come back) and every game in the simulator with one and
  two people gone. Not checked: real phones.

## 23 Dec: the website walked as a first-time customer (everyone)
Every page at 390x844, 360x640 and 1280x800; a live room, a phone joining it, the lock screen and Stripe's page (stopped before paying).
- couchcommotion.com on a phone: "Join a game" comes first, then "No shared screen" (host on this phone), then the TV. The setup page told people to pick
  "No shared screen" there, but it was not on that page; and to press "Play free" on a phone or TV, where the button is "This is the TV".
- The address had no title line or picture when shared: now `site/shots/share.jpg`. A wrong address gets our own page (`404.html`).
- Account page: an owner of one or two launch packs is no longer offered the bundle, there or on the TV's lock screen (the missing packs cost less one by one); an owner of every pack is
  no longer sold a weekend pass; after paying with no screen linked it says how to link one; the pack someone came for is highlighted once, not forever.
- Home page pictures and the promo video were old (Map Dart as "Pin Drop", Fill in the Funny marked Free, "Dozens of games"). Drawn again.
- Games page says "23 games + 7 quick and kids' games", so it agrees with the home page.
- Inside a store app the pricing page sends people back, and the questions about buying are hidden.
- `test/site.test.js` checks the numbers written in the pages, and in the promo, against js/packs.js; `test/shop-e2e.mjs` checks the account page.
- Not checked: a real phone or TV, paying, the sign-in email. Prices, terms, privacy and server untouched.

## 23 Dec: highlight reels for Fill in the Funny, Who Said That?, Real or Rubbish and Sketch Telephone (admin TVs only)
Only four games had a reel before the podium. Four more now play one, in front of the game's own rendered place.
- `quote()` in js/reel.js draws the shared card (a line, who wrote it, a picture, the crowd, a verdict), so the next game's reel is a few lines.
- Fill in the Funny: the answers the room liked most. Who Said That?: the lie that fooled the most people. Real or Rubbish: the best fooled room, with the
  FACT or FIB verdict held back until after the claim. Sketch Telephone: two chains from first words to last with the drawings on the way.
- The reel plays in front of the game's rendered place (darkened) instead of a flat color; the older reels get this too.
- `tools/reelshots.mjs` takes pictures of any game's reel at any player count.
- Checked: unit tests (`test/reel.test.js` for 3, 5, 8 and 12 players and for a game with nothing to show), `test/reel-e2e.mjs`, the four games' browser tests,
  pictures with 6 players. Not checked: a real TV, the sounds, frame rate.
## 23 Dec: 227 new host-read questions, fact-checked and recorded (everyone)
- Checked before recording. Real or Rubbish: 34 of 72 new statements repeated a Nice Try or Trivia Board fact, so they are out; eight more were
  turned from rubbish into facts to keep the two about even (190 statements). Closest Wins lost two repeats. Fixed: Hell is a village,
  the Edison note, the Netherlands' population, "total area" for the smallest states, Roman numerals no longer accept 100, 200…
  Deep Cut accepts more fairy tales, songs, drinks and ice creams. Color Fetch and Crowd Pleaser: three lines made kinder or safer.
- Recorded (361 lines, 12,286 characters, 0 failed): everything new in Real or Rubbish, Color Fetch, Crowd Pleaser, Bracket Battle, Going Once, Deep Cut and
  Top of the List, 38 Closest Wins questions, and the two missing Going Once openings.
- Second recording the same day (204 lines, none failed): the other 56 Closest Wins questions (204 in all) and 40 Somewhere Between scales (170).
  Nothing is left waiting on the branch more-content-spoken.
- The host now says a year in Closest Wins as a year ("nineteen sixty-seven"), not as a plain number; the 24 older year answers were recorded again.
## 23 Dec: fact check of the on-screen questions added since 11 December (everyone)
- Read all of about 1,580 screen-only items plus the 19 Dec batch. Doubtful facts in the host-read ones were looked up; plain ones were judged by reading.
- Sort It Out: the ant is now smaller than the ladybug on paper too, the Space Station is 17,500 mph everywhere, "The original King Kong" and
  "The first Ghostbusters" (both have remakes). Haunted Quiz: "Sleet" was arguably a second right answer for hail, now "Dew".
- Flicker Phrase: TOOTHBRUSH, SEAHORSE, DENTIST'S OFFICE; a board-game brand and "koala bear" replaced.
- Fill in the Funny: seven prompts out: two hotel ones (one had been removed on 11 Dec as not family-friendly and came back), five near-repeats
  about boats, ships and roller coasters. U.S. spelling: canceled, mustache. Letter Lists: "Afro wig" is now "Antlers".

## 23 Dec: highlight reels for Closest Wins, Sketchy Alibi, Draw What I Say and Groan Town (admin TVs only)
- Closest Wins: the wildest guess, a winning bet only one player made, the closest guess. Sketchy Alibi: an alibi nobody bought and the one that worked,
  beside the drawing. Draw What I Say: the real picture next to the best copy. Groan Town: the biggest bite, and a sunrise only one or two people saw.
- `quote()` can show a drawing, and a question above a picture. A late twist announcement no longer covers a reel.
- Checked: unit tests (3 to 10 players), browser tests, pictures with 6 players. Not checked: a real TV, the sounds, frame rate.
## 23 Dec: privacy page names Cloudflare (everyone)
- Tom approved the line: Cloudflare serves the game's sounds and runs the web address. "Last updated" is 23 December. An attorney has not read the wording.

## 23 Dec: play-test of every game a customer can get, batch 1 (everyone)
The 30 games on sale or free, played by bots on the real pages as a customer sees them (not admin-linked).
- Watching from a phone with no seat: the vote now comes first and fits the screen; "Who are you rooting for?" is folded underneath (it had
  pushed the voting buttons up to 557 px down on a small phone).
- The game's picture behind the phone header was missing on every phone (its address was read from the css folder). Fixed.
- TV wording: the "Tonight" points line says the award point too; the end card "Something else" is now "Browse" (the dice sat on the words).
- Readability on the TV: Trivia Board's clock and hints, Fill in the Funny's pair-up blanks (yellow on yellow), Crowd Pleaser's misses.
- The host's captions may be wider, so long ones stay on one line and stop covering "Round 2 of 4".
- After a team game with big teams (Werewolf with 16, Name Jar with 20) the faces stood two across and pushed the next-game cards off the bottom
  of the TV. They stand up to five across now.
- Sketch Telephone: the winner's last phone screen scrolled 10 px on a small phone.
- `tools/playthrough.mjs`: `CUSTOMER=1` plays as someone who owns the packs; `LEAVE=1` has one phone drop and return, one leave, one join late.
- Checked: unit tests, all 30 in the simulator at three room sizes (no stalls or errors), every phone screen at 375x667, whole games in the browser.
  Not checked: a real phone, the sound.

## 23 Dec 2026: play-test of the unreleased games, batch 2 (big rooms readable, five clear fixes)
- Score strip on the new-look TVs with nine or more players: names went from about 7 to 10 px at 960×540 and points from 9 to 12.
- The Cookie Jar with 9 to 12 players: smaller jar, bigger cards, votes and points on one line, the two people at the jars side by side.
- Bridge Out with 7 to 12: bigger names on the building cards (a green card means done), result rows a third bigger, the "Bridge 1 of 3" line
  no longer sits on the board's edge, and the splash picture (a missing file) uses Crowded Floe's.
- Medal Rush: when places are tied and more than six play, the results are two columns. Before, twelve rows ran under the scores and off the screen.
- Control Room: "Off the air!" broke into three lines and ran off its screen; one line now. A shift with no orders at all is no longer "perfect".
- Word Turf: guesses left, words left and the captain's name are readable. Category Crasher: the category line clears the clipboard's clip.
- Warmer Colder: the end card says "The Mole was …", also when nobody found the word. Sort It Out: the 6 px scroll at 375×667 with a round note is gone.
- Checked: every phone screen of all 33 unreleased games at 375×667 with 10 players (only Sort It Out scrolled; nothing now); pictures at 960×540
  with 10 bots of each changed game. Not checked: a real TV or phone.
- Bump Off has its own rendered winner scene (`tools/clips/podium2.py`; Groan Town, Lob Squad, Bridge Out, Slow Getaway and Medal Rush are rendering).

## 23 Dec: highlight reels for six more games (admin TVs only)
Eighteen games now have one. Rope a Point: the lines that moved the rope furthest. Silly Story: the favorite words, in their sentence. Odd Hand Out:
the only one who saw it, and the odd one out who fooled the most. House Divided: offers that split the room exactly on target. Hands Up: what the room
agreed on most. Category Crasher: the clues of the imposter nobody suspected.
- Checked: unit tests (3 to 10 players), browser tests, pictures with 6 and 12 players. Not checked: a real TV, the sounds, frame rate.
## 23 Dec: play-test of every game a customer can get, batch 2 (everyone)
- Score cards that need two rows split evenly (16 players stood as 15 and one alone underneath). `evenRows` in js/tv.js, for every game.
- Going Once: "Your mom, who is being supportive, takes a look" (a comma). Hands Up: the TV said "If they read your friend right"; now "a friend".
- GOAT Toss with 5 or more: three different landings ("Hooves up + Nose dive + On all fours") were cut off at both ends; two lines now.
- Freeze Dance: all 20 dancers are on the floor (it showed 10 and "+10"), and the panel sits in the middle above a wide score row.
- Twists in a big room: the first two players of a round get the full announcement, the rest share one short line. With 20 players eleven
  "doubles down!" in a row stopped the clock for a minute, and the last ones covered the results. One still waiting when the round is scored is dropped.
- Silly Story: the stock word "whoever is holding the remote" was longer than the 24 letters allowed and showed cut off.
- End screen: a long winner's name wraps instead of ending in "...".
- Checked: unit tests; pictures of the TV at 960x540 with 4 to 20 players. Not checked: a real TV.

## 23 Dec: three spoken wordings fixed, Sort It Out's facts checked against sources (everyone)
- Haunted Quiz: a garbled question about seeing red in the night sky is out (the bank already asks which planet is the Red Planet).
- Who Said That?: "What would you do on a snow day with no power?". Quick picks: "Best way to eat a sandwich cookie?". Both recorded; "It is Rabat." retaken.
- Sort It Out: air fryer 2006 (was 2010), France about 69 million, Indonesia almost 290 million, "First rover drives on Mars" (Soviet rovers got
  there in 1971 without driving), emperor penguin about 3.5 feet (was nearly 4), diving falcon "well over 100 mph" (200 is disputed). No order changed.
- Checked: most of the 23 Dec sets against Wikipedia; everyday sizes, weights and times were judged by reading. Unit tests and Sort It Out in the browser.
- Bridge Out has its own rendered winner scene: the bridge holds and the truck drives across.
## 23 Dec 2026 (play-test of the unreleased games, batch 3: rooms of 10 to 20)
- Closest Wins with ten or more different guesses: wider lanes in rows, bettors shown as their characters, the repeated rule hidden. Deep Cut with many
  answers: the whole answer shows (long ones on two lines) with bigger names. Top of the List with seven or more: the player list is two columns, so
  the board is no longer tall and tiny. Hint Squad and House Divided: bigger small text; score strip readable at 15 to 20.
- House Divided phone with 13 or more players: the player buttons go six across, so a small phone no longer scrolls; "NO 2" stays on one line.
- Checked: all unit tests, crew and estimate e2e, TV pictures at 960×540, real pages with bots. Closest Wins' and Deep Cut's full boards were checked with
  made-up answers. Not seen on a real TV or phone. Admin TVs only (none of these games is on sale).
- Nugget Hunt, The Last Claim with seven or more players: the results are two columns, so the board stays wide (names were about 5 px at 960×540).
- Brain Teasers with seven or more solvers: names and points about twice as big, in rows. Captions no longer show doubled punctuation
  ("What is it?.", "Washington, D.C.."); the recorded clips keep their spelling, so the voice is unchanged.

## 23 Dec: highlight reels, six more (admin TVs only)
Hue Knew?: the picture in the color that was furthest off, then the best match. Going Once: the lot with a catch, the longest bidding war. Inner Clock:
the worst and the closest stop. Crowded Floe: alone on a floe, the biggest splash. The Cookie Jar: caught, and got away with it. Pull It Off: the hardest
missions, and one the room would not allow.
- Checked: unit tests (3 to 10 players), browser tests, pictures with 6 players. Not checked: a real TV, the sounds, frame rate.
- Slow Getaway has its own rendered winner scene: the alarm lasers go dark when the winner lands. shade-e2e.mjs now uses the color wheel (it pressed buttons of the old screen and only passed by waiting).
## 23 Dec 2026: TV redraws keep what didn't change
- Cause of most freezes measured on the onn 4K Pro: every vote, answer or lock-in rebuilt the whole TV screen (100–250 ms).
  `js/keepdom.js` now compares the new HTML with the last HTML the game wrote and replaces only the parts that differ, for
  redraws inside a step. A new step is still drawn from nothing. `tv.html?nokeep` turns it off, for before/after numbers.
- `fitWords` measures every box first and writes afterwards. Bridge Out's canvas goes into a kept box without doubling.
- Checked: kept against full redraw for all 63 games (same picture); `test/keepdom-e2e.mjs` (3,000 random screens); all unit
  tests; browser tests spin, crowd, trivia (one timeout with three browsers at once, then two clean runs), survey, rps,
  letters. `pie-e2e` and `bridge-e2e` fail, and fail the same way without this change.
- Slowed computer (20×), Crowd Says: redraw time 1,834 → 958 ms in 25 s. Flicker Phrase: no gain; its slow moments are new
  steps. Not yet measured on the onn. On the onn, removing 97% of the CSS rules did not make a redraw faster, so
  splitting app.css would not help there.

## 23 Dec: play-test of the customer games, batch 3
- The final results (with the next-game vote) flashed for about half a second between the final count and "And the winner is…".
  The end screen now stays hidden until the podium has faded in (`endUnwait` and `finalCount` in js/tv.js).
- Hands Up: a tie on the last "Most likely to" gave two or three players the same award. Each title is now given once.
- Podium: the first award covered the bottom of the podium for three seconds (the podium shrank too late). It makes room first now.
- Title cards: a two-line title under a picture ran into the host's words and the buttons (A to Boom, Rock Paper Showdown). It shrinks to fit.
- Noise Complaint: the four answers are a third larger on the TV.
- `test/reel.test.js` failed about one run in six (a stock alibi starts with "Someone stole my identity"), which can stop a release; fixed.
- Checked: unit tests, frame-by-frame at the end of GOAT Toss, Real or Rubbish, Werewolf and four others, pictures at 960x540.
  Not checked on the real TV.
- Phones in rooms of 13 to 20 at 375×667: Closest Wins' betting step scrolled 17 px (now three columns, "no bets" left out) and House Divided's vote
  8 px. `tools/phoneall.mjs` now has 20 names, so NP=20 checks full rooms; at 390×844 with 10 players no unreleased game scrolls.

## 23 Dec: highlight reels, six more, and Medal Rush's winner scene (admin TVs only)
Stone Face: the honest player nobody believed, the worst liar, the biggest lie that worked. Bracket Battle: the upset, the champions. Noise Complaint:
the sounds nobody got and the ones everybody did. Letter Lists: the answer most people had, the one that just survived, the one thrown out. Nugget Hunt:
fool's gold, the claim jumper, the biggest find. Sort It Out: the list furthest off, the one hardly anyone got perfect.
- Checked: unit tests (3 to 10 players), browser tests, pictures with 6 players. Not checked: a real TV, the sounds, frame rate.
- Medal Rush: rendered winner scene with gold, silver and bronze numbers (a tie for a place keeps the plain podium, as in every game).
- Crowded Floe's title: the northern lights ended in a hard-edged box behind the name; the clip and its still now fade out at the sides and top
  (retouched frame by frame, not rendered again; a new render from the Blender scene needs a wider light curtain).

## 23 Dec: highlight reels, six more (admin TVs only)
Deep Cut: the answer most players shared, the deepest finds. Fair Point: the best case and the best comeback. Trivia Board: a confident wrong answer, the
most valuable right one. Brain Teasers: the one nobody cracked, the one the fewest did. A to Boom: the word the room threw out, the best word, the last one
standing. Flicker Phrase: a solve that was not, the most one letter earned.
- Checked: unit tests (3 to 10 players), browser tests, pictures with 6 players. Not checked: a real TV, the sounds, frame rate.

## 23 Dec: highlight reels, six more, team games included, and Groan Town's new winner scene (admin TVs only)
Bump Off, Lob Squad, Name Jar, Picture Charades, Bridge Out and Werewolf. A team win (`teamCeremony` in js/tv.js) now hands over to the reel like a player's
win does. Groan Town: a roadside DINER sign stands at the left and nothing sits behind the winner's face any more.
- Checked: unit tests, browser tests, pictures with 6 players. Not checked: a real TV, the sounds, frame rate.
## 23 Dec: play-test of the customer games, batch 4
- Silly Story: a player's word that opens a sentence gets a capital; the phone keyboard no longer capitalizes words that land mid-sentence.
- Fill in the Funny (partner prompts): same for a blank in the middle ("we got Interpretive dance"). Name Jar: the keyboard capitalizes each word of a name.
- Hands Up showed 12 of 20 players' scores, and tonight's table 16 of 20; both show everyone now.
- Checked: unit tests, pictures at 960x540 with 20 players. Not checked: a real phone's keyboard.
- Out You Go: the bar at the top of the phone said "Watch the TV" while the player was in the middle of a challenge (nothing to tap during 3-2-1, and the
  screen isn't redrawn after it); it says "Your move" now. The Moon Diamond: the same bar says "Your secret card" and "Talk it out" (new `bar` in a
  game's `phoneHelp`). Tucked Away: bigger side text, and "Easy finds" only when somebody found them. Sketchy Alibi: the accused's face no longer covers
  "The case against", round line bigger. Fair Point: the round line no longer sits on the newspaper's rule while writing.

## 23 Dec: highlight reels, seven more (admin TVs only), and a Tile Trail fix for everyone
Crowd Pleaser, Tile Trail, Medal Rush, Slow Getaway, Tucked Away, Haunted Quiz and Top of the List.
- Fixed for everyone: Tile Trail's Word Wall threw an error on a redraw, because the new "keep what has not changed" drawing (js/keepdom.js) leaves the wall in
  place and its empty spot is gone.
- Checked: unit tests, browser tests, pictures with 6 players. Not checked: a real TV, the sounds, frame rate.
## 23 Dec: play-test of the customer games, batch 5
- Tile Trail: the letters are a third bigger on the TV while the clock runs.
- Title cards of the team games: the title is white (Name Jar's was peach on orange).
- Name Jar: "(2 in)" no longer splits over two lines.
- Rope a Point: writing line, earlier lines and tap count bigger. New-look TVs: the host's quiet button (Skip, Next) went from about 8 to 10 px at 960×540.
- Face Down with 7 or 8: four seats a row with the name beside the face; names went from about 9 to 14 px at 960×540 and the card backs are bigger.

## 23 Dec: highlight reels, seven more (admin TVs only)
The scavenger hunt, the goat toss, the copy-the-pattern game, rock paper scissors, the freeze game, the clue-and-dial game and the card bluffing game
(`hunt`, `ducks`, `copycat`, `rps`, `freeze`, `meld`, `bluffcards`).
- Checked: unit tests, browser tests, pictures with 6 players. Not checked: a real TV, the sounds, frame rate.
- 23 Dec, small rooms on admin-linked TVs (batch 10 of the unreleased-games play-test): bigger cards and text in The Cookie Jar and Face Down with few players, bigger copies in Draw What I Say when there are one or two, its "Picture 1 of 6" line moved off the board's top rail, bigger names in Mix-Up Monster with up to five monsters, and Category Crasher's face no longer touches the line under it. Checked in pictures at 960×540; the one-or-two-copies size was not seen with real drawings, and no real TV was used.

## 23 Dec: play-test of the customer games, batch 6
- Who Said That?, Two Truths and a Lie: the TRUE stamp hung out of the bottom of its card; it is centered and tilted like the LIE stamp.
- GOAT Toss: a player who had walked away still got a free first toss every round and won a test game. After one whole round without a
  choice they sit out ("Sitting out" on their pen) until they toss again. `s.idle` in js/games/ducks.js.
- "1 watching" sat at the top right over the clock and the last player's points; during a game it is a line in the join badge.
- Read the Room, Head to Head: the two faces on the seesaw sat on top of the question.
- The TV's "Underdog boost" promised an extra Steal in every game whose twist is Double down only; no game has a Steal since 19 Dec. It
  says what they get (test/twists.test.js).

## 23 Dec 2026: the TV clock no longer restyles the panel; one layout less at each new step
- `:has()` rules on `.panel`, `.stage` and `.scores` made any text change inside them (the clock, once a second) restyle the
  whole box. They are classes now: `hasfinal` (spin), `hasstory`/`hastwo`/`hascard` (werewolf), `haspens` (ducks), `tipped`
  (first-game tip) and `many15` (15+ score chips), the last two set in `js/tv.js`. `test/hasrule.test.js` fails a new one.
- The score row's `railed` class goes on right after the game draws (`railScores`), before anything is measured; it used to
  go on later and the whole screen was laid out twice.
- Computer slowed 10×, Flicker Phrase: styling and layout per new step about 170-200 → 45-60 ms; once-a-second panel passes gone.
- Checked: text size and place on 247 screens of all 63 games, old against new, in Smooth mode (242 the same; 5 with small
  moves in the middle of an animation), 42 screens with the admin look or 16 players (the same); all unit tests; spin and
  letters browser tests. Werewolf's end screen was not compared. Not yet measured on the onn.
- onn, Crowd Says demo, 50 s twice each, for the earlier change (keepdom) on against off: blocked time 478/805 against
  1286/1057 ms, frames over 50 ms 24/35 against 56/38; average frame rate the same (54).

## 23 Dec: highlight reels for Word Turf, Match Mates and the word hunt; the room against the TV; five new round signs (admin TVs only)
- Reels: `agents`, `memory`, `wordhunt`.
- A game played as one team against the TV (`coopCeremony`) ends on a rendered scene (tools/clips/coop.py): an old wooden TV cracks, droops and waves a
  white flag when the room wins, or grins and gets a crown when it wins; then the game's highlight reel. Everyone else keeps the plain ending. A late twist
  announcement no longer covers that ending (everyone).
- Lob Squad has its own winner scene (snowballs hit the lower steps). Checked in a browser with pictures; not on a real TV, no sound check.
- Round signs: Medal Rush, Bump Off, Lob Squad, Groan Town and Bridge Out. Pictures of a sign in the real game: `tools/signshots.mjs`.
## 23 Dec: a lighter site package, and the release that failed at 12:02 PM Eastern
- The package was near GitHub's 1 GB limit (1,073,741,824 bytes; GitHub's publish step only warns above it). It now leaves out about 22 MB the site never
  serves: `tools/site-exclude.txt` (tests, tools, app sources, server code, recording lists, old voice tryouts). All of it stays in the repo.
- `test/site-package.test.js` fails if anything the site runs asks for a file on that list. Add new non-site folders to the list.
- The failed release was not about size: GitHub didn't list the package in the second after the upload, and the re-run then found two. The Release
  workflow now waits until it is listed and replaces the old one on a re-run. It also prints the size and room left on every run.
- The recordings (736 MB) still go out with the site until 26 Dec.
## 23 Dec 2026: fitting a step to the TV takes fewer layouts
- `stageFit` tried three design widths at a game's first visit to each step, a full layout each. It now stops when a wider
  one can't be drawn bigger than the best so far, so the result is the same. Nice Try, Trivia Board and Tile Trail did
  three tries and now mostly do none extra. Checked: same size on 247 screens of all 63 games, unit tests. `fit-e2e` covers `fitScreen`, not this, and was not finished.

- 23 Dec, points no longer give away a reveal (js/tv.js, every TV): a "+500" inside a part of the screen that had not come up yet rose early (Fair Point's final showed the winner's points before the winner; Sketchy Alibi's artist points had the same fault). It now rises when its part appears. Fair Point's final: the winner's name is readable on its card, and the board keeps its size in a small room and is three columns wide in a big one. Checked with 4 and 10 made-up final rounds and the Fair Point and Trivia browser tests.
- 23 Dec, batch 12 of the unreleased-games play-test: Control Room's numbered phone buttons are 44 px tall (were 38; nothing scrolls with 10 players at 375×667), and on admin-linked TVs Medal Rush's and Bridge Out's waiting cards are bigger with few players.
- 23 Dec, House Divided in small rooms: the target is one the room can really reach. With three players only two people vote, so "about a quarter say YES (1 of 2)" was really half; now two voters always get half, three get a third or two thirds, and so on up (`targetsFor` in js/games/split.js, tested for 2 to 15 voters).

## 23 Dec: play-test of the customer games, batch 7 (somebody watching)
- A spectator's vote ran off a small phone when one answer was long (Silly Story, 11 words) or was a whole sentence (Fill in the
  Funny's two-blank round, which now lists only the two halves). `AUD=1 node tools/phoneall.mjs` checks a spectator's phone: all 30
  customer games at 5 and 12 players, 375x667, nothing scrolls.
- 23 Dec, batch 14 of the unreleased-games play-test: on admin-linked TVs the rungs of Top of the List and the lines of Sort It Out's final are bigger, and its round line is off the board's frame. Phones: taller "Here" gaps in Sort It Out's final (38 px, were 30, with up to six gaps; 30 with seven or more), "I'm out of ideas" is a 44 px target, and a doubled-down note no longer makes Sort It Out scroll by 12 px. Checked at 375×667, 4 players; no real phone.
- Hints cut off inside the answer box on a 390 px phone (Nice Try "Match the style: a number for a nu", A to Boom "Something starting
  with M"): shorter. `tools/phoneall.mjs` now reports any; checked for every game. Nice Try's full stop stays with its blank.
- A to Boom, admin look: the name you picked in "Call it" was dark on dark; it is yellow again (css/phone-plates.css).
- 23 Dec, Closest Wins on admin-linked TVs: the answer is now the biggest thing on its reveal (it was smaller than the question).
- 23 Dec, Word Turf ends by itself after six turns in a row without a guess (with four players and one gone from each team it never ended); the team with more words found wins. Tested in the unit tests. Its new end line has no recording, so the host is silent there.
- 23 Dec, Face Down with five or six players on admin-linked TVs: three seats a row, so names went from about 8 to 14 px at 960×540.
- 23 Dec, Out You Go on admin-linked TVs: the "1 watching" note no longer covers the host's Next button; the stage line and "in the jar" are a little bigger. Nobody gets the best-of-the-stage points in a stage nobody played.

## 23 Dec: play-test of the customer games, batch 9 (somebody who left for good)
- One of six players never touching their phone, 24 games of each customer game: they scored 120% of an average player in Bracket Battle
  (stock answers scored for them; blanks are now the house's), 72% in Stone Face (won one), 57% in Odd Hand Out, 53% in Noise Complaint.
  Now 0 to 15%. js/games/away.js: nothing tapped for a whole round and nothing yet in this one = away; one tap and they are back.
  Stone Face: their automatic claim pays nothing. Noise Complaint: their noise is skipped. Odd Hand Out: never gets the odd card.
- 23 Dec, Fair Point on admin-linked TVs: the audience line is readable (it was yellow on newsprint).

## 23 Dec 2026, part 3: Hint Squad's ending, ties in the dark look
Admin TVs only (`?celeb`, `?clips`):
- Hint Squad has an ending of its own: no podium, the whole squad on one stage, five flashlights meet on the wall and the score is
  read in their light (`squadEnd` in js/games/crew.js, `squadCeremony` in js/tv.js, `c_crewend` in tools/clips/coop.py). It has a
  highlight reel too (59 games now).
- Ties, and games with three or four teams, used to fall back to the old bright podium. They now stand on dark steps in the game's own
  place (`placescene` in winClip). The last moment before the podium (`endBeat`: "Most loved drawing" and six more) sits there too.
- `m_` clips in tools/clips/moments2.py: the shared 3-2-1, Time's up, final round, versus and champion in the dark look (not in the
  games yet).
For everyone:
- Mix-Up Monster's gallery ran off the top and bottom of the TV with eight monsters: now one row.
- A late twist card can no longer cover that last moment before the podium.
Tools: `TIE=n` and `BEAT=1` in tools/reelshots.mjs. Looked at on this Mac at 1280x720 with 3, 6 and 10 players; not on a real TV, and
the sounds were not heard.
## 23 Dec: play-test of the customer games, batch 10
- Tonight's points: everybody on 0 "tied for third" (or second) and each got points, even someone who had left. No points for 0.

## 23 Dec: play-test of the unreleased games, batch 20
- Control Room: a player who left kept getting orders nobody could do, and the room lost ratings. After two untouched orders in a row they are skipped until they tap a control (unit test added; the rest checked by simulation only). Orders that run out together count as one miss (the first version of this failed its own test now and then).
- Medal Rush: bigger "Playing" on the waiting cards.

## 23 Dec: play-test of the unreleased games, batch 21
- House Divided: the target marker on the vote bar no longer covers the target line (admin TVs), and a vote with no votes says "Nobody voted this time." instead of a stub of a bar. Seen in the browser with bots at six players.

## 23 Dec: play-test of the unreleased games, batch 22
- Closest Wins on admin TVs: the guesses are bigger with five or fewer on the board, and a long number shrinks to fit its slot (415,000 and 1,250,000 ran together). Looked at 3, 5 and 16 guesses.

## 23 Dec: people who arrive mid-game get a seat at the next round, in 15 more games
- Tom's pick on a card: seated at the next round, from zero points. Before, they watched until the game ended. Now also in ducks, clock, grid,
  shade, pindrop, rps, fib, bluff, trivia, sound, funny, story, whosaid, bracket and copycat (20 of the 30 customer games; `addPlayer` was in 5).
- How: `js/games/seat.js` (`seat(s, p)` fills the per-player parts), each game's `seatNow(s)` says when it is safe and `addPlayer` seats them; the TV
  (`canSeat`, `seatLate` in js/tv.js) tries at every step. The phone says "You play as soon as a new round starts, or in
  the next game". Somebody who arrives once the last round is running waits for the next game.
- Checked: `test/lateseat.test.js` (all 15 games, simulated), joining-e2e, and whole games in the browser with 5 players and one arriving late.
  No real phone.

## 23 Dec 2026: the admin look no longer restyles the screen at every fit
- Rules like `.crcrew[style*="--n:5"] .crmate b` (Control Room, admin look) and `.strow[style*="--i:0"] em` (standings,
  everyone) made any inline style change in any game recheck every b, small, em and face on the screen. Now classes: `cr5`,
  `crow1`, `stlead`. `test/hasrule.test.js` fails a new one.
- Computer slowed 10×, 30 s, admin look: Nice Try 2,551 → 754 ms of styling and layout, Map Dart 813 → 366. The customer
  look was already at 754-775.
- Measured on the onn before this fix, 50 s each, 8 bots, admin look against customer look: Flicker Phrase 54.5/55.0 fps,
  Nice Try 50.8/53.8, Map Dart 43.9/52.0 (one 1.1 s freeze). Not measured again yet.
- onn, customer look (demo), today's fixes against `?nokeep` with the old clock rules back, blocked time in 50 s: Nice Try
  744/1,397 ms, Flicker Phrase 750/965, Trivia Board 385/464, Crowd Says 854/1,015. All 56-58 fps, one run each.
- Checked: Control Room with 3 and 12 players and 17 screens of three other games, old against new in the admin look: the
  same. The leader's gold number in the standings by style only. All unit tests.

## 23 Dec: play-test of the customer games, batch 11
- Werewolf's final screen crashed on every TV from about 1:35 PM ET ("The game hit a problem", no podium): a variable added in 9243cbe4 hid the
  function that tells the story. Fixed. New `test/tvdraw.test.js` draws all 63 games' TV screens to the end and fails on this kind of mistake.

## 23 Dec 2026, part 4: the shared moments go dark, endings stay in the game's place (admin TVs only, except where noted)

- New clips in the look of the titles (`tools/clips/moments2.py`, same lengths and word places as before): 3-2-1 countdown,
  Time's up, the final round sign, Bracket Battle's versus and champion. They replace the bright files of the same names;
  only `clipsOn()` screens play them.
- The last card before the podium is the game's own round sign, and the "Final scores" count-up and the final results stand
  in the game's own place instead of plain blue (`.inplace`).
- The final round sign shows once a game; later cards in that round use the game's own sign (Who Said That? showed the
  marquee before every player).
- Podiums: awards keep to one low row (4 or more: title and name only), and "Press any button" is in the corner instead of
  behind them.
- Odd Hand Out: the instruction's words are on one line again on its paper.
- Nice Try's round summary: the lies can be read (they were at 55%, also for customers), larger words, the window no longer glares.
- Everyone: a late twist announcement no longer covers the "Final scores" count-up.
- Tools: `reelshots.mjs` takes `LAST=1` (last card and final results) and `AWARDS=n`.
- Checked: whole bot games of the 18 games on sale (6 players), Name Jar and Who Said That? again with the changes, pictures at
  1280x720. Not checked: a real TV, sound, real frame rates.

## 23 Dec 2026, part 5: a living room behind the menu (admin TVs only), and a cap on Picture Charades' cards

- `art/clips/lounge.mp4`: a dark living room with our couch, a lamp and twinkling string lights, behind the menu and the lobby
  instead of drifting dots (`m_lounge` in `tools/clips/moments2.py`; 10 frames a second blended to 30, 8 s loop, 152 KB, was 363).
- Everyone: Picture Charades shows at most 17 cards after a turn, then "N more"; 42 of them ran down over the scores.
- Checked: pictures at 1280x720 of the menu, the lobby and a 42-card turn in both looks. Not checked: a real TV.
## 23 Dec: our name and icon on the Stripe checkout (server)
- Tom said yes. The Stripe account is Toolshed Apps' and may serve other products, so `party` sends "Couch Commotion" and site/icon-512.png with each
  checkout it opens (`BRAND`), and the account's own settings are untouched. If Stripe refuses them, the plain page opens instead.
- Stripe still shows the account's business name in terms and receipts.

## 23 Dec: play-test of the customer games, batch 12 (real TV)
- A to Boom with 7 or more players (two bombs) ran at 13 to 21 fps on Tom's onn; other games there hold 50 or more. The sparks' flicker made a new
  layout and paint every frame. In Smooth mode the spark no longer flickers (it still burns down the fuse), each bomb is its own layer, and
  the clock's text is only written when the number changes. Slowed-down desktop trace: main-thread work 5.6 s to 2.6 s of 8 s. Measured on the onn that evening: 21.5 to 50.3 frames a second with two bombs.

## 23 Dec: five changes from the unreleased-games play-test (Tom: "Yes go ahead")
- Rope a Point: at most five debates (was eight), so with 11 to 16 players up to six people pull all game and debate first in the next one. Reverses C150.
- Draw What I Say: six pictures from seven players (was one each); whoever missed out describes first next game. Reverses C151 for big rooms.
- Mix-Up Monster: six or more monsters parade in groups of at most five that take turns; each group is seen before the count, and the results show the top five.
- The Cookie Jar: while someone is at your jar, guess whether they play fair (+10) or sneak (+30). Paid with the jar result; a side guess never holds up the room when someone has left (`opt` on a bot action, js/absent.js). A tap in the first 0.6 s at the jar is ignored.
- Bridge Out: bridge points come in tens.
- Checked: unit tests, the Cookie Jar browser test, every phone screen of four games at 375x667 with 10 players (nothing scrolls), the parade on the TV page with ten monsters. No real TV or phone.
## 23 Dec: play-test of the customer games, batch 13 (Tom's picks from the design list)
Tom said yes to items 1-5 and 7-9 of the list (knowledge/claude/93); Map Dart's place name stays as it is.
- Two to four people: short TV screens are drawn larger. `stageFit` (js/ui.js) tries design widths 900 and 780 when a screen leaves a
  fifth of the height empty and `body.few` is on (js/tv.js). Crowd Pleaser puts its instructions beside the board in such a room.
- Bracket Battle with 16 answers: round one shows the half its match is in, later rounds drop round one's column (`treeNow`); the
  prediction screen gives the names the width. The same answer from two people ("The Moon!" and "moon") is one entry owned by
  both (`s.co`): both are paid in full, neither votes on it. If every player wrote one of the two answers, everybody votes.
- An empty chair: a game may export `turnOf` and `skipTurn`; when everyone whose turn it is has left, the TV calls it after 4 to 8 s
  (js/tv.js skipAbsent). Picture Charades uses it (the turn moves to the end once, then drops). Sketch Telephone passes the
  chain's last words or drawing on in place of a blank, and somebody who did nothing no longer shares a chain's point.
- Podium: third step stays empty at 0 points (`podTop`). A to Boom's face flies off sideways. Going Once's client line is bigger.
- One person alone: crowd lines ("Nobody saw that coming") are left out of the host's pools (`setAlone` in js/games/say.js).
  "Two Truths and a Lie" is written with "and".
- Checked: all unit tests (new: test/bracket-same.test.js), whole games in the browser at the smallest rooms, pictures of the
  bracket at 16, phones at 375x667. Not checked: a real phone, sound, the onn.

## 23 Dec: play-test of the customer games, batch 14
- Fill in the Funny: a prompt nobody wrote anything for is dropped before the vote (on the onn the room voted between three house
  answers that pay nothing). If nobody wrote anything at all, the round stays as it was.
- Freeze Dance alone says "Not frozen in time!" instead of "Nobody froze in time!".
- Batch 13 replayed in the browser at each game's smallest room (29 games, 1 to 4 players): all reached the end, no page errors.

## 23 Dec: play-test of all games, batch 15 (the 32 unreleased games at their smallest room)
- Every game: a word sized before a late stylesheet or font arrived kept that size ("Benjamin" at 14 px where 34 fits). Fitted
  words are measured again when one arrives (`refitLate`, js/fitwords.js; test/fitwords.test.js). Same cause: 12 score cards
  piled into two heaps when the row break was put in before css/plates.css came; that look now ignores the break.
- Menu: the big backdrop was missing for Bump Off, Slow Getaway, Groan Town, Lob Squad and Medal Rush (`wideArt`, js/art.js;
  test/wideart.test.js checks every game).
- Rope a Point: the flags no longer cover the line above the title. Hint Squad: the last screen is large and centered, and the
  score in the light is readable to its edge. Mystery: the clock clears the paper clip.
- Played in the browser with the fewest players each allows, 32 games: all reached the end, no page errors. Pull It Off:
  test/dares-e2e.mjs passes. Not checked: a real phone, sound. The onn pass of all games is still running.

## 23 Dec: host lines for four unreleased games
- Medal Rush, Bump Off, Bridge Out and Slow Getaway: 160 silent lines recorded, none failed, 2,117 credits (about 0.44 a character) (Tom picked "Four games now"; Groan Town and Lob Squad wait for the credits on 27 Dec).

## 24 Dec: gameplay round on the customer games that score lowest for fun
- Noise Complaint: three hands in four held no sound that said anything about the secret (six random ones out of 130). js/games/sound-fit.js lists
  the sounds that suit each of the 565 situations; every hand, swapped ones included, now holds at least as many as the round asks for, the more telling ones
  first (a scream fits everything). Short in about 1 hand in 100, all in Mash-ups or big rooms. A new situation needs its line there (test/sound.test.js).
- Noise Complaint: when everybody had guessed, the answer came up before the second sound was heard; the noise now plays to its end. After the answer it
  plays once more (3.9 s in, 1.8 s apart), so each noise takes about 2 s longer, the Mash-up 4 s. A bot picks fitting sounds four times in five.
- Sketch Sprint: another everyday name counts ("bike", "plane", "TV", "sofa", "rubber duck": `ALSO`). The four choices after 20 s are words of the same kind
  (cat: giraffe, bird, penguin) in place of any words, which gave the answer away.
- GOAT Toss with three or more: "Need" on the phone counts the score to beat once somebody has banked past 120 (it said 0). The TV says who has it and marks
  who could win by banking; the bank button says when it takes the lead. How the goats landed was 12 px on a 1280 TV, now 15 to 20 as seen; three
  players fill the row.
- Asked Tom: a second turn each in Sketch Sprint and Picture Charades with 3 or 4 players (reverses C133 for small rooms).
- Checked: unit tests, whole four-player games in the browser as a customer with two phones (375x667, 360x740 or 390x844), GOAT Toss's new lines at 3, 4 and 9 players. Not checked:
  a real TV or phone, sound by ear, whether people find the hands easier.

## 23 Dec: play-test of all games, batch 16 (what the onn showed)
- Control Room ran at 34 frames a second through the whole shift with ten players: somebody scored nearly every second, so the
  coins, bouncing faces and places changing never stopped, and they covered the monitors and the clock. Points now wait and
  land together when the shift ends (`s.before`, tvView); phones still show their own score live. The countdown bars start once.
- Every game: a full room scoring at once shares about 30 flying coins instead of 60 (`coinBurst`, js/fx.js).
- Category Crasher: points rise from the player's face, not over their clues. Hint Squad: "on fire" comes up below the score
  line. House Divided: no stray "..." under an offer with two catches.
## 24 Dec: the games accept what people really type
- Crowd Pleaser: of 1,802 everyday answers written for its 114 questions, half got NOPE ("tortilla chips", "it's raining"). About 760 wordings
  added, small words ignored, and the longest fitting answer wins ("mint chocolate chip" was scored as Chocolate). An answer that is already up
  costs no miss: the same player tries again on the same clock. A full board waits 2 s longer so the host finishes the line.
- Trivia Board: kind words are optional ("Nile River", "Mount Everest"), about 50 more accepted answers. A real answer one or two letters away no longer
  passes as a typo (Austria for Australia, North Dakota for South Dakota, Manet for Monet: `OTHERS`).
- Flicker Phrase: one missed, extra or swapped letter is forgiven in a solve of 10 letters or more. Name Jar: last names count in the silent guesses.
  Top of the List: "Mount", "Lake" and "Saint" are optional, two-letter state names count.
- Brain Teasers: a thumb slip counts as right in longer answers; a near miss costs none of the three guesses and the phone says so. Pictures ask
  "What is it?" (it said "What does it say?").
- The boost banner fits on the TV with the player's name in ("A boost for Tom: +1 Double down!"; it was cut off).
- test/typed.test.js. Checked: unit tests, both new phone messages at 375x667. Not checked: a real TV or phone, sound.

## 24 Dec: wipes made for one game each (admin-linked TVs only)
- Tom: the wipes between rounds weren't landing (timing), and "perhaps they could have been more customized to each game". The five games that wipe
  now have their own: Nice Try (a case file slides up and is stamped), Real or Rubbish (the jewel wall and the dented bin meet), Deep Cut (five rock
  layers slide in from both sides), Nugget Hunt (the mine caves in), Sketch Sprint (four pencils race across). The red curtain is only the
  fallback for a game with WIPE_TO and no row in `WIPES`. When a wipe may play has not changed (after a round, at most every 3 minutes).
- Three stages, each waiting for the one before to really finish: covers, the new round is drawn, a short beat, leaves. Still pictures moved by
  css/wipes.css. Pictures: tools/clips/gamewipes.py, tools/gamewipes.sh. `?clips&wipegap=5` to test.
- Customers see what they saw before (the light streak). No other game gets a wipe until Tom has seen the film of these five.
- Checked: unit tests; e2e of Nice Try, Real or Rubbish, Nugget Hunt and Sketch Sprint; real bot games of all five (tools/wipeshots.mjs: the new round is never
  drawn before the screen is covered, 0.45 to 0.75 s to cover, 1.3 to 1.6 s in all); no holes at 1920x1080, 1024x768 and 2560x1080
  (tools/wipefilm.mjs CHECK=1). Not checked: a real TV (the onn), sound by ear.
- Speed on this Mac slowed 6 times: 60 frames a second in four of them; Nice Try an even 30, which its own screen showed before the wipe too (cause not found).
## 24 Dec: gameplay round, the moment of a round reads from across the room
- Freeze Dance: DANCE! and FREEZE! fill the panel (they were 44 px on a 1280 TV) and the dancers are larger.
- Flicker Phrase: the puzzle's letters are as large as the longest row allows, about 1.3 to 1.7 times before.
- Crowd Pleaser: what to do stands beside the board in every room size (it was two to four people only), so the board is about a quarter larger.
- Nice Try: the finished board has the answers about half as large again, with who fell for each beside it.
- Who Said That?, two truths and a lie: larger answers; who picked each stands beside it.
- A to Boom: a round ends with two words for the letters nobody had ("J could have been jog or jump rope"); a player who went out sees theirs on the phone
  (`couldSay`, s.missed, s.could).
- Hue Knew?: "The sun in a child's drawing?" no longer has a capital on every word.
- Checked: unit tests, browser pictures at 1280x720 in the customer look and the admin look. Not checked: a real TV.

## 24 Dec: gameplay round, batch 3 (less waiting, clearer results)
- Warmer Colder: every guesser's phone, the Mole's too, holds a question to ask out loud, a different one each and new every minute (`ASKS`, 14 categories).
  The Mole's phone now says "Your move" and buzzes like everyone else's: before, its silence and "Watch the TV" bar could give the Mole away.
- Top of the List: with three or more playing, once one climber is left the clock drops to 15 s and the TV names them (it could be 50 s of watching).
- Face Down: while the room decides who to call, each seat says the claim in words ("says 2 Kings"); it was a small number in the corner. Result tags larger.
- Somewhere Between: the clue is the biggest thing on the TV, the clock steps down (admin look).
- Fair Point: votes and faces larger; the verdict stamp no longer covers the points or the opinion.
- The Moon Diamond: the case file's clues and lists larger (admin look).
- Customers too: larger inspection lines and lot tags in Going Once, the pattern in Pattern Parrot, suspects in Odd Hand Out (up to four), distances in Map Dart; the first-game tip is larger everywhere.
- Checked: unit tests; browser tests of Warmer Colder, Face Down and Fair Point; pictures at 1280x720 and phones at 375x667. Not checked: a real TV or phone.

## 24 Dec: phones that say what to do, quicker bidding wars, larger results (all-63 round, batch 4)
- The bar at the top of the phone said "Watch the TV" while the game wanted something else. Now: Color Fetch "Your move" from GO (not only once
  "I found it" lights up); Odd Hand Out "Your secret card" and "Talk it out"; Werewolf's day and Category Crasher's talk "Talk it out"; Inner Clock and
  Tile Trail "Get ready"; Name Jar's next clue-giver "You're up next". Fill in the Funny no longer says "the room is still voting" while the result is on the TV.
- Going Once: after 6 raises on one lot the count after each bid is 5 s instead of 7.5 s ("Bidding war! Quick now…"). One lot had run 45 seconds at $10 a time.
- Rope a Point: no full-screen Time's up clip after a pull (it hid who won it, up to nine times a game); verdict names and the mic drop line larger.
- Admin look: Draw What I Say copies, Mix-Up Monster votes and Medal Rush's players (5 to 7) larger. Crowded Floe: names, "holds" and the count that cracked it larger,
  and the names of those who fell stay readable. Mix-Up Monster's bots never reuse a name in a game.
- **Checked:** 118 unit test files; clock, grid, funny and imposter browser tests; phone pictures of Color Fetch and Odd Hand Out at 390x844; TV pictures. Not checked: a real TV or phone, sound.

## 24 Dec: every game clearer and better paced, batch 5
- Letter Lists and Hint Squad with bots: bots no longer say the same word as each other all the time (`apart` in `js/games/bot-brain.js`). In simulated games with 3 bots, Letter Lists boxes that score went from 21% to 53%, so games reach the target instead of running out of rounds. Hint Squad words with an echo went from 78% to about 36%.
- Control Room: the "Shift over" screen names who helped with the most orders and quotes one order that was missed.
- House Divided: 36 more ready-made catches (48 now); "Stuck? Give me one", time-outs and bots deal different ones to each player. Result text larger.
- Top of the List: the climbers' names, counts and points are larger when up to six play. Deep Cut: names and depth labels a size up.
- Double downs, every game: two that end the same way share one card, and a second card is shorter, so the answer is covered for about half as long.
- Checked: unit tests, the browser tests for Hint Squad and Letter Lists, TV pictures at 3 to 6 players in the browser. Not checked: a real TV, a real phone, sound.

## 24 Dec: play-test of all games, batch 17 (last pictures from the onn)
- The Moon Diamond's last page: player names were dark on a dark row, so nobody could read who got what. White now, larger, in two
  columns from six players, with the title on the paper (css/plates.css, PLATES_V 10).
- Name Jar: the turn clock no longer touches its ring.
- Checked on the onn: all 63 games started with ten players (or the game's most), no crashes. Name Jar did not reach its last screen in
  11 minutes with bots; it does in the browser.

## 24 Dec: Map Dart's map is painted once (TV, everyone)
- On the onn (admin look, 8 bots) the screen froze for up to 1.1 s at a time and ran at 42 fps. Cause: the page painted 700 KB of
  map outlines again whenever the map moved or changed size. With the map hidden: 53 fps, longest freeze 0.2 s.
- js/games/mapworker.js now paints the map on a thread of its own; js/games/pindrop.js keeps the picture and shows that. A close-up
  first shows its part of the whole map, a little soft, until its own picture lands. A browser that can't do this keeps the drawing.
- Also measured on the onn (admin look, two runs) after PR 87: Nice Try lost 1.1 to 1.2 s to stalls in 50 s, was 3.1 s.
- Checked: unit tests; text sizes and places the same as main in both looks; world, US and Europe maps look the same side by
  side; the fallback with the worker blocked.
- On the onn after release (50 s, 8 bots): admin look 51.0 and 50.3 fps, longest freeze 0.35 and 0.58 s (was 42 to 44 fps, 0.9 to
  1.1 s). Customer look, one run: 53.5 fps, longest 0.2 s (was 52, 0.45 s).
- Lob Squad on the onn with 8 bots: longest stall 0.3 s in 50 s, so nothing changed there. The 30 fps result step was with ten.

## 24 Dec: a second turn each in small rooms (Tom's pick)
- Sketch Sprint and Picture Charades: with 3 or 4 players everyone draws or acts twice (Short: still once). Reverses C133 for small rooms only.
- How to play for Sketch Sprint no longer says "Everyone draws once": no new recording needed, the other lines are as recorded.
- Checked: unit tests (turn counts, nobody twice running, somebody who left does not cost others their second turn) and both games' browser tests. Not checked: a real TV or phone.

## 24 Dec: the new look is on for customers (Tom: "Turn on")
- Every TV now gets what was on trial on admin-linked TVs: rendered titles and moment clips, each game's own place behind play, the winners' stages, the highlight reels, the opening clip, the living room behind the menu and the screensaver. One switch: `LOOK_OUT` in js/tv.js.
- Customers keep the drawn look with Less motion on, with Smooth mode set to Always, and in the website demo. A clip that isn't ready in time still falls back to the drawn version.
- Not turned on, because Tom hasn't judged them yet: the crowd shouts and the five rendered round wipes (`trialOn`). Out You Go keeps its drawn look for customers (`LOOK_HOLD`; it is in a held pack anyway) until its trapdoors are cleared on the attorney list.
- The clip timing counts for the admin page still come from admin-linked screens only, so nothing new is collected from customers.
- tools/reelshots.mjs takes CUSTOMER=1; test/reel-e2e.mjs checks that a customer gets a reel in Nice Try, none in Out You Go and none with Less motion.
- A remote screen (📺 Show TV, watch.html) gets no clips, so it lost the title and round cards: the TV now sends it the drawn card with the same words when a clip starts. It keeps the drawn look (no rendered place), and now loads the styles of games that keep them in a file of their own (Hands Up's seesaw was unstyled there since 22 Dec, for everyone).
- Checked: unit tests; the browser tests; 16 whole games as a customer with five players (title to next-game vote, no page errors); every customer game's reel and winner screen at 1280x720; the remote screen next to the TV in three games. test/moments-e2e.mjs and test/voice-e2e.mjs failed with the old look too: the tests were out of date, not the games (see below). Not checked: the customer look on a real TV today, a real phone, sound by ear.
## 24 Dec: one more real choice in eleven games (Tom picked all 11 from the strategy list)
- Face Down: three liar calls a game each, shown on the phone and at each seat; "I believe everyone" is free.
- GOAT Toss: before each toss after your first in a turn, throw three goats or only two (safer, smaller).
- Deep Cut: your phone shows how deep the answer dug; keep it or dig again. A second answer that isn't on the list loses the round. Double down is gone here; Cave-in stays.
- Top of the List: each unused strike pays 150 when you tap Done (double on the last list), if you got at least one right.
- Letter Lists: the TV no longer stars a category. Everyone stars their own best answer for double, when done or in 10 seconds after pencils down.
- Sort It Out: after locking in, star the item you are surest of: 400 instead of 200 if it is in the right spot. Double down is gone here; Shuffle stays. The Long Line is unchanged.
- Tile Trail: when time is up, star one of your words (9 s): triple instead of double if nobody else found it. Not when playing alone.
- Rock Paper Showdown: one throw a round is hot and pays double for everyone it beats.
- Sketch Sprint: the third word offered is a hard one and pays the artist 100 a finder instead of 50. Guessers are not told until the result.
- Lob Squad: Big Splat pays 75 (was 50). Somewhere Between: the clue giver sees two scales, each with its own spot, and picks one.
- Shared: `js/games/star.js` (the star screen), `JAM_ONLY` in `js/twists.js` (a game with a jam and no Double down).
- The new host sentences are recorded (24 Dec, Tom: "Yes"), with 26 older silent ones in Lob Squad and Sort It Out: 44 clips. Still silent: five reminder sentences for Pie Panic and Groan Town, on the list for the next recording.
- Tried in simulations first: Face Down, GOAT Toss, Deep Cut, Top of the List, Letter Lists, Sort It Out, Rock Paper, Lob Squad. Not simulated: Tile Trail, Sketch Sprint, Somewhere Between.
- Checked: unit tests; browser tests of the games touched that have one; every phone screen at 375x667 with ten players (nothing scrolls); whole games of all 11 with six players in the browser.
  Not checked: a real TV, a real phone, sound, real people.

## 24 Dec: two browser tests brought up to date (no change to the games)
- test/moments-e2e.mjs looked for the words "avatar sad" in the picture's address, but in Smooth mode faces are baked into plain pictures. The sad face does show.
- test/voice-e2e.mjs clicked a game card that now sits below the screen, and listened for clips the sound engine now plays itself. The recorded lines do play, and never a player's name.

## 24 Dec: a longer video for every customer game on the website (Tom)
- Tom: the first three were "a little short", make one for every game. All 30 customer games open with a video of about 75 to 85 seconds
  now; Nice Try, Bracket Battle and Hue Knew? are filmed again. Longer by showing more of the game (the rules in the host's recorded
  sentences, more than one round, the finish and the podium), not by slowing down. `VIDEO` in site/site.js lists them.
- The videos play from the media bucket (media.couchcommotion.com/site/media/gamevids), copied there by the "Media to R2" run; the site's
  package leaves that folder out (tools/site-exclude.txt) and keeps the stills. A video that can't load gives way to the live game.
- How: `tools/gamevideo/README.md`. The TV's own bots play the others and the filmed phone is played with a finger, so a script only says
  which moments to keep. What is on screen is what a customer sees: no round wipes or crowd shouts that are still on trial.
- Odd Hand Out: the task's name was dark on a dark plate and the verdict stood on the pale hands. Both can be read now (css/plates.css,
  PLATES_V 12). Found while filming.
- Checked: stills of every video, one a second; loudness and silent stretches measured. Not checked: the sound by ear, a real phone.

## 24 Dec: found while filming the unreleased games' videos
- Videos of the 33 unreleased games are made and kept out of this repo (every committed file is public): Tom gets them in the project's files,
  with their scripts. To put one on the site when its game comes out: README of `tools/gamevideo`, then an entry in `VIDEO` in site/site.js.
- Somewhere Between: a long clue broke into one word per line and ran over the clock on the TV. It wraps like a sentence now
  (css/plates.css, PLATES_V 13).
- Phones: a pop-up that is a whole sentence ("Claimed! Others have a few seconds to cry foul.") was set at score size and covered the screen.
  Anything over 22 letters is small now (`toast` in js/play.js, `.ptoast.long` in css/app.css). Scores stay big.
- `tools/gamevideo`: a corner camera, `finish` in a script, and a player's failing script no longer stops the filmed phone.
- Checked: both fixes in the filmed pictures (390 wide phone page, TV page). No real phone.

## 24 Dec: three fixes found while filming the videos
- Real or Rubbish: the host read the first statement while the TV still said "First statement coming up…". It is read when it comes up
  now, after the welcome and the countdown (`tick` and `cueEvent` 'read' in js/games/fib.js).
- Who Said That?: phones had the result under the first answer card, before the TV showed who it was. `runCallouts` (js/tv.js) sent the
  phones their screens before the scores were held back, in every game that turns answer cards (Trivia Board, Somewhere Between, Closest
  Wins…). Phones hear it now when the TV's reveal has played, cards included; pressing Next in the middle of a reveal lets them go at once.
- Pull It Off: the box in the TV's corner is sized to the screen (its text is nearly twice as big on a 1920-wide TV) and covers a score chip or two while a claim is open, css/app.css `#sidebox`.
- Checked: whole games of Real or Rubbish, Who Said That?, Trivia Board, Somewhere Between and the stopwatch game, TV beside phone at each step, and Pull It Off
  filmed again. No real TV or phone.

## 24 Dec: play tickets (built, OFF for everyone; on branch `claude/server-unlock`, not merged, nothing deployed)
- **What.** The server can now put what a screen may play into a short signed note, a play ticket. The TV keeps the newest one
  and sends it with each paid game; a phone reads it before it shows that game. Free games carry none. The fields are listed
  in `supabase/functions/party/ticket.js`; the browser's half is `js/ticket.js`.
- **Off.** `TICKETS` in js/config.js is `'off'` and `TICKET_KEYS` is empty, so no page behaves differently. The `party`
  function only makes tickets once the secret `PARTY_TICKET_KEY` is set, and only for a screen that asks for one.
  `'watch'`: TVs send tickets and phones count the ones they could not use (kind `ticket` in party.events) but hold nothing.
  `'on'`: a phone shows a paid game only with a good ticket. On localhost tickets stay off unless the address has `?tk=1`.
- **Numbers to confirm (Tom).** A screen that cannot reach the server keeps playing what it owns for 7 days (`GRACE_DAYS`,
  the same week as before). A pass that ends mid-game leaves 6 hours to finish (`END_SLACK_HOURS`). A free try is now
  started by the server and stays open on that screen for 12 hours (`TRY_HOURS`); it needs the internet once, at the start.
- **Unchanged.** Screen limits (4 linked, 2 playing), prices, the lock screens and their wording in store apps, the
  account page, gift codes, access codes. A phone that is held says only that the TV has to check in: no prices, no link.
- **New table.** `supabase/party-tries.sql` (`party.tries`: screen id, game, when its free try started). Not applied.
- **Tools.** `tools/ticketkey.mjs` makes the signing key (Tom runs it; the private half never goes in the repo).
  `tools/mockparty.mjs` is a stand-in server for local runs and tests.
- **Turning it on** is several steps in a fixed order (table, key, function, then 'watch', then 'on'); Tom has them.
- Checked: `test/ticket.test.js` (in the normal tests); `node test/ticket-e2e.mjs whole` against the stand-in server; the
  `party` function itself run under Deno against a local database with the same tables. Not checked: the live server, a
  real TV, a real phone.

## 24 Dec: quiz content fact-checked, and six games with much more to play (branch claude/trivia-check)
- Fact check of every bank that states a fact. Nice Try lost three facts that did not hold up; fakes in seven more were swapped because they were
  arguably true. Trivia Board swapped six repeated questions for ones the host already has recorded, and accepts Loft, Glow worm and Acheron. Small
  corrections in the shared quiz bank, Haunted Quiz, Sort It Out and Deep Cut. Real or Rubbish lost one repeat.
- More to play, nothing new to record: Trivia Board 158 → 192 categories and 45 → 60 Last Cards, built from questions already recorded for the shared
  quiz bank and Closest Wins (when Nugget Hunt or Closest Wins comes out, a family with both will meet the same question in both); Sketch Sprint
  382 → 776 words; Picture Charades 702 → 1,025 cards; Odd Hand Out 120 → 300 pairs; Noise Complaint 565 → 681 situations with their fitting sounds;
  Silly Story 79 → 95; Fill in the Funny pairs 110 → 150.
- Trivia Board: a number typed with or without its comma counts the same ("1440", "1,440"), and a wrong one no longer passes as a typo.
- Checked: unit tests. Not checked: a real TV or phone.

## 24 Dec: the website shows the games as they look now (Tom: "Does our website reflect the current look and feel?")
- It didn't. The front page's live game and every "Watch it play live" ran the old drawn look: the website demo was left out when the new
  look went on for customers. It shows the new look now (`lookOut` and `clipsOn` in js/tv.js no longer skip the demo).
- Retaken in the new look: the front page's TV, laptop and three phones, the picture a shared link shows, and the 20-second promo with its still.
  The promo's words, timing and sound are the same. How to do it again: tools/promo/README.md (new: share.html, share.mjs, NOFINGER for film.mjs).
- Already right: the 30 game videos and their stills, the game boxes. The other pages hold no pictures of play.
- Still old: the store screenshots in tvapp/store (the four phone ones most of all) and what Google Play shows.
- Checked: unit tests; all 30 customer games' demos in the browser (no page errors); the front page at 1366, 820 and 390 wide. A demo now fetches
  about 4 to 8 MB of scenes and clips in its first minute. Not checked: a real phone, the promo's sound by ear.

## 25 Dec: app store screenshots retaken (Tom: yes)
- tvapp/store: five TV (menu, join, Fill in the Funny, Map Dart, Trivia Board) and five phone pictures (join, lobby, write, vote, map) in the
  current look. `STORE=1` on tools/promo/screens.mjs and tools/gamevideo/film.mjs takes them; how in tvapp/STORE.md.
- Found while taking them: on the phone's join page a room code with wide letters (WWAU) had its last letter cut off. The box is wider (css/app.css).
- The join page also showed an empty dark pill at the top right (the connection sign with nothing in it); it is hidden while empty.
- Checked: unit tests; the join page with the widest code at 320, 375, 390 and 412 wide in a browser. Not checked: a real phone.

## 25 Dec: the TV menu moves with a finger (Tom, iPad: "I'm only seeing the free games")
- Not a link problem: his iPad was linked. Since 17 Dec the menu's rows glide as one layer and are no longer scroll boxes, and only the
  remote, arrow keys and a mouse wheel moved them, so on a touch screen every row below the first ones was out of reach, for everyone.
- A swipe now moves the rows up and down and a sideways swipe moves the row under the finger; a flick glides on. Letting go after a swipe
  doesn't open a game; a tap does (js/tv.js, "A finger moves the menu too"). Mouse and remote are unchanged.
- Checked: unit tests; new test/menutouch-e2e.mjs (real touches in Chrome at 1180x820, 820x1180 and 1366x1024, linked and new screens);
  the same handlers in Safari's engine with made-up touch events. Not checked: a real iPad.

## 25 Dec: bots in every game on Tom's own TVs (Tom: "for my testing purposes ... bots for all games")
- A TV linked to an admin account can add a bot in every game, the 17 marked `noBots` too, and as many as the game seats (js/tv.js, `allBots`).
  Customers are unchanged: three at most, none in those 17.
- Going on to a smaller game, the extra bots sit out and come back for a bigger one (`benchBots`); before, a small game could start over its limit.
- Pull It Off: bots hold missions, claim one now and then and sometimes cry foul (`sideBot`, js/games/dares.js), on those TVs only.
- Mystery Dinner: bots also ask their private question each act.
- What a bot can't do: mime, talk or guess out loud. In Picture Charades and Name Jar a bot's turn runs by itself with nobody acting.
- Checked: unit tests; test/botseat-e2e.mjs (customer TV and admin TV, all 63 games on the menu); each of the 16 other games played to the end
  in code with one silent person and bots, at a small and a large room. Not checked: a real TV, a real phone.

## 25 Dec: Tom's flags 212-218, and the words cut off in Tile Trail's results
- Tile Trail's result columns cut long words short ("NOT…") on an iPad. Columns are now as wide as their longest word needs, the type
  shrinks to fit (`--fit`, measured on a hidden card), and a full column slides to the top of a card, never half of one (js/games/grid.js).
- Double tap zoomed the page on iPhone (212): `touch-action:manipulation` everywhere by default; a game's own touch rules still win.
- Nice Try, background after the answer (213): every fact has a `note` in bluff-facts.js, on the TV and the phone, on screen only (no clip).
  The truth stays up 3.2 s longer to read it. A new fact needs a note (test/bluff.test.js). Written from general knowledge, not looked up one by one.
- The winner is bigger on the podium, and bigger again while they strike a pose, in every game (214; css/app.css).
- Trivia Board: 13 little kids' categories (`LITTLE`) stay off Standard boards; Easy, Mixed and Kids still have them (215, 217). An answer
  spelled the way it sounds counts (216: Hanukkah); "Diffraction" is still not Refraction.
- Trivia Board, on the spot (218, Tom's pick): a miss moves half the card from the player to the caller, never below zero. The list shows what each
  player could pay. "That should count" gives it back, and now pays a double card in full.
- test/trivia.test.js ended early, so its last block (two Everybody cards) never ran; it does now.
- Checked: unit tests; grid, bluff and trivia browser tests; Tile Trail at 1180x720 and 960x540; phone pictures at 390x844 (Nice Try) and 375x667
  (on the spot). Not checked: a real iPhone, iPad or TV, or any sound.

## 25 Dec: Fill in the Funny's Encore, made clear (Tom: "Don't understand what we are supposed to do here")
- His phone said "Own goals", then "What did the dog think of it?". Now: "Encore! This was tonight's top answer:", the prompt and the answer, "Now answer
  this about it:", and the question names the answer ("Write a slogan for “Own goals”."). `ENCORE_ASK` holds the on-screen wording; the host still reads the
  recorded `ENCORE` wording. A pair-up sentence is too long to repeat, so the question says "this" under it. A caption keeps its picture.
- The follow-up suits the answer: `encoreKind` reads the prompt (name, place, who, title, food, thing, said, any) and `FITS` lists what fits. No AI call.
  Two follow-ups that fit almost nothing are gone (first speech, weather forecast). A new prompt needs nothing: an unknown kind gets the `any` list.
- "Stuck? Give me one" and the bots gave a random line in the Encore; every follow-up now has three ideas of its own (funny-bots.js).
- Checked: unit tests, the Fill in the Funny browser test, pictures of the Encore at 390x844, 375x667 and on a 1280x720 TV. Not checked: a real phone or TV, or sound.

## 25 Dec: The join screen says what the game is
- Tom's iPad photo of Sketch Sprint's join screen: "a better description of game ... so can decide if want to play or not". The screen showed only the name.
- Every game now has its name, length, player range, mood and two or three sentences (what you do, what makes it fun) across the top of the join
  screen: `PITCH` in js/games/guide.js, on screen only, never read aloud. test/guidefacts.test.js fails a game without one or over 150 characters.
- Fifteen games had no length; they do now (tools/gamesim.mjs at five players, rounded up for real people, so estimates). They also show on the
  menu preview, the Ready screen and the website's game cards.
- To make room: the panels use the empty strip under them; four or more seats a side stand in staggered columns, so no name sits behind the next
  face; "Tap a seat to change it" gives way when a game has options or tonight's scores are showing; team counts no longer cover the lowest seats.
- Checked in a browser: all 63 games at 960x540 and 1180x820 (nothing cut off, nothing overlapping), a sample at 1280x720 and 1920x1080, with
  1, 4, 8 and 10 players, with and without tonight's scores. Not checked: a real TV or iPad.

## 25 Dec: Sketch Sprint, the four choices wait behind a button (Tom: "This totally gives it away")
- After 20 s every phone still guessing was shown four words, the right one among them. Now it shows "Stuck? Show 4 choices for half points";
  the words are sent only to a phone whose player tapped it. From then on a right answer is worth half, picked or typed (or the
  list could be opened and the word typed for full points). Still one pick; a wrong pick can still type.
- The button and the choices change without redrawing the guess box, so typing isn't interrupted. On a short phone the choices sit two by two.
- Checked: unit tests, the Sketch Sprint browser test, pictures at 390x760, 375x667 and 375x553. Not checked: a real phone or its keyboard.

## 25 Dec: Crowd Pleaser, the hidden-answer call pays by risk (Tom: "should you get more points for higher numbers?")
- Every call paid +10, and the rarest answer was always the likeliest to stay hidden, so it was the only sensible pick. Now the rarest answer still
  hidden pays 10, the most popular 20 and the rest in between (`betPay`, js/games/crowd.js); each phone button shows what it pays.
- After the guessing team's first miss a call pays half, because by then most answers stay hidden. The first caller's price is the team's.
- Fixed on the way: a call could be made after the second miss, or with one answer left, when it couldn't lose; and the calling team spoiled its own
  call by finding that answer in its Scramble, so typing it could cost them points.
- The amounts come from a simulation of five kinds of guessing team, not from real play.
- Checked: unit tests, the Crowd Pleaser browser test, phone pictures at 390x844 (375x667 measured, the call screens don't scroll) and the TV at 960x540.
  Not checked: a real phone or TV. The walkthrough's recorded line still says "a small bonus if right", which stays true.

## 25 Dec: Nice Try's background lines, fact-checked (part 1)
- The 217 lines under the real answers went out this morning unchecked. Looking each one up; 15 corrected so far (js/games/bluff-facts.js).
  Plain errors: starfish do have a kind of blood; the Statue of Liberty was green by 1906, not 1920; a giraffe's neck bone is 11 inches;
  porcupine quills harden soon after birth, not in hours; alligators can stick their tongues out. The rest claimed more than the sources do.
- On screen only, so nothing to record. Checked: unit tests, the Nice Try browser test.

## 25 Dec: Tom's flags 219-232 (Sketch Telephone, Name Jar, Fill in the Funny, Sketch Sprint, Crowd Pleaser)
- Sketch Telephone (219, 220): the TV's own Next counted down while the picture was still drawing itself. The count now starts when the drawing is
  finished and gives 8 s; a chain's last card gives 15 s, or 4 s once every person has voted (`autoAt`, read by autoNext in js/tv.js).
- Sketch Telephone, "Did it make it?" (221): it was already a vote of the room, but bots voted at random and could decide it. Bots now only count
  when no person has voted, and the TV and phone say the room votes.
- Picking teams (223, 232): it needed two people, so one person with bots never got it; now one is enough. Crowd Pleaser has the same picking step
  and team names as Name Jar. Also: on an admin-linked TV every phone showed Team Moon as its own side (`_team` was used for two things; now `_myTeam`).
- Name Jar's Over/Under number (224): One word opened at 6½, the average of the describing round. `lineFor` allows for the slower rounds, counts
  this round's turns double, and never goes past what is left in the jar.
- Name Jar, One word (225): a skipped name is out for that turn and goes back in the jar for the other team. The other rounds are unchanged.
- Name Jar's foggy turns, names with blank letters (226), are off: `FOG` in js/games/bowl.js.
- Fill in the Funny (227): the red curtain closes after the writing and opens on the first answers, every round (`WIPE_FROM`). Pictures on
  admin-linked TVs; other TVs show the light streak, as with every round wipe.
- Sketch Sprint (230): the TV and the phones show what kind of thing it is ("Animal"); `KINDS` in js/games/dash.js, a new word needs one.
- Sketch Sprint (231, "I didn't type anything"): 120 points is half of what a word pays about 20 s in, just as the four choices appeared, so a tap most
  likely landed on one. They sit behind a button since this morning, and the button ignores a tap in its first 0.7 s.
- Answered, nothing to change: Fill in the Funny has a knockout move (228, the stage hook), and its pair-up round works with any number (229).
  Waiting on Tom: Odd Hand Out for remote players (222).
- Checked: unit tests; the browser tests of the five games; pictures at 1280x720 and 375x667. Not checked: a real phone or TV, or sound.

## 25 Dec: Nice Try's background lines, fact-checked (part 2)
- The rest looked up; 14 more rewritten, 29 of 217 in all. Plain errors: New Mexico has no Z; people have more than six ear muscles.
  The others claimed more than a source backs (Frisbee shouts, a sock on the Moon, cats liking fat, dice "always" adding to seven).
- About 20 simple ones (bats are the only flying mammals, German übermorgen) rest on general knowledge, not a page.
- Questions left alone, because they are recorded, but shaky: ranch dressing "invented on a dude ranch" (the recipe came from Alaska);
  tomb honey "still safe to eat" (no record of anyone tasting it); Napoleon and the rabbits (one memoir). Waiting on Tom.
- On screen only, nothing to record. Checked: unit tests, the Nice Try browser test on part 1 (part 2 changes wording only).

## 25 Dec: Odd Hand Out, players who aren't in the room pose on the phone (Tom's flag 222; his pick on the decision card)
- People in the room still act for real. A player taps "I'm not in the room" on the card screen (kept for the game and the next one), then on GO taps a
  pose: stand or stay seated, a thumb, or the person they look at. The TV shows the poses with the room's instruction, not before, so nobody can copy.
- "Show the card" waits for those poses (not for somebody who walked away, and never past the clock). A table that is all remote moves on by itself.
- Bots pose the same way (admin TVs only; the game stays `noBots`). The game's tag is now "video call" instead of "same room".
- Two new walkthrough sentences are silent until recorded; their rows are in audio/record-list.csv.
- Checked: unit tests, TV pictures at 1280x720 with 4, 5 and 10 players, phone at 375x667 (nothing scrolls), the remote-screen browser test.
  Not checked: a real phone or TV, a real video call.

## 25 Dec: Nice Try, two questions retired
- Ranch dressing (the recipe came from Alaska, before the dude ranch) and the 3,000-year-old tomb honey (no record of anyone tasting it) are no
  longer dealt: `off` in js/games/bluff-facts.js, with the reason. They keep their place and their recordings; delete `off` to bring one back.
- Checked: unit tests (a new one holds that a retired fact is never dealt) and the Nice Try browser test.

## 25 Dec: Stone Face, seven rounds (Tom: "seems a bit short, but overall enjoyable")
- Normal is 7 rounds (was 5), Long 10 (was 8), Short still 3. Same count in every room size.
- Real lengths from the TV's own log (`end` events): five rounds took 2:55 on 25 Dec (Tom with bots) and 3:34 with four people. At seven that works out to
  about 3:50 and 4:45; twelve players about 6:20 (simulator 4.4 min, scaled by how much slower people were than bots). An estimate, not played.
- The how-to card said about 10 minutes, which was never true: now 5.
- The host has more lines so the extra rounds don't repeat; all were recorded already.
- Checked: unit tests (a new one holds the counts and that every line has a clip), 64 simulated games at 3, 5, 8 and 12 players. Not checked: a real TV or sound.
- The website video was filmed again so its end card says about 5 minutes, not 10. Looked at stills and loudness; not heard.

## 26 Dec: Picture Charades is free, Control Room joins Family Night (Tom's message and his pick on the decision card)
- Picture Charades moves to the free shelf (six free games now). Control Room leaves the Team Night test pack (five left) and takes its place in
  Family Night, so every customer sees it, with one free try. 24 party games in all, was 23. Prices and the server are unchanged (it sells packs by id).
- Family Night's line is "Write it, draw it, guess it, shout it" ("act it" was charades). Its music moved with it; no two games in the pack share a tune.
- Website: Control Room has its video and still; the counts, the free list and the 20-second promo ("24 party games", "Six are free to play") are redrawn.
- `tvapp/STORE.md` has the new store text. Google Play itself still shows the old text until it is pasted in. The menu picture in tvapp/store and in
  the promo was taken when Picture Charades had no "Free" tag.
- Control Room has no bots for customers (`noBots`), so it needs two people. It is on the attorney watch-list only (doc 36, 18 Dec).
- Checked: unit tests, the shop browser test, whole games as a customer's TV (Control Room with 2 and 10, Picture Charades with 5), the website pages
  and the video in a browser. Not checked: a real phone or TV today, or sound.

## 25 Dec: Hue Knew?, the cut-off welcome, the yellow that turned green, and boxes changing size (Tom)
- Host cut off at the start, in every game: Start pressed while he was still reading the ready screen's line stopped him mid-word and the welcome began.
  He now finishes that sentence, drops the rest of the line, and the welcome follows (`endSentence` in js/ui.js). The one-line reminder is kept whole too,
  and a waiting welcome can't be dropped by another line.
- Yellow turned green: another player locking in redrew the phone under the finger; the new wheel did not know about the drag, so the color stopped where
  it was. The same redraw left the clock line empty for a moment, so the boxes changed size. js/play.js now holds a redraw and any refit while a finger is
  on a slider or color wheel (`DRAGS`; also Somewhere Between's pin), unless the step moves on. The clock line is drawn at once.
- At the end of the clock a color still being moved is no longer locked in a second early; the TV counts the newest one. Paused: the phone's clock waits.
- While the host explains, the mixer is faded in place with no clock.
- Checked: unit tests; new test/shade-drag-e2e.mjs (fails on the old code) at 375x667, 390x780 and 430x932, mouse and touch; voice, intro, shade and meld
  browser tests; phone pictures. Not checked: a real iPhone, or the sound by ear.
## 26 Dec: Who Said That? needs four players (Tom played it with three: too thin)
- Minimum 4 (was 3), most still 12, "best with 5 to 10" unchanged. The menu, join screen, phones and website all read it from the game; the
  website video's end card had "3 to 12" in the picture, so its last seconds were made again (nothing else in the video changed).
- Any game: somebody leaving on the ready screen, or before Play again, could start a game below its minimum. Now the room goes back to the
  join screen, which says how many more it needs. A game already going carries on with whoever is left.
- Bots: already none in this game on a customer's screen (Tom's own admin TVs have them in every game); test/botseat-e2e.mjs now checks it by name.
- Checked: unit tests, test/minimum-e2e.mjs (new), the whosaid, botseat, intro and again browser tests. Not checked: a real TV or phone.

## 26 Dec: Tom's notes from Friday night's play on the onn 4K Pro (tracker notes, flag 233, the TV's log)
- Going Once: the shared "time's up" clock clip played over the gavel. Gone: the gavel lands alone, with its knock (louder, loaded ahead), and knocks on
  "going once" and "going twice". Prices, tags, bids and paddles are bigger and brighter. The brief says better things earn more stars but some have a hidden catch.
- Bracket Battle: the "next match" clip now comes before the new bracket shows, not after it. More time on each result; the knockout is unchanged. The
  champion screen no longer runs confetti under its clip (the stutter Tom saw). The title clip with the two gloves is being made again.
- Face Down: three calls for the whole game are now shown: on the TV in round 1 and at every call, as tokens by each player, and on the phone.
- Category Crasher: a caught imposter types one guess (small typos count), no list of six (Tom's decision). Clues are dark words on white slips; no yellow.
- Map Dart: after round 1 about 4 in 10 world places are asked as "Where is ...", only where that line is recorded.
- Flicker Phrase: the first turn shows what a consonant, a vowel and solving are worth. A ding as each letter lights. The suggested final bets now count
  double and triple pay (`betTip`). No highlight reel here or in Werewolf (Tom's decision; js/reel.js still serves the rest).
- Stone Face (flag 233): the phone hides the number and the clock until the host has finished explaining.
- Join screen: most of its freezes were the TV drawing four moods of each new player's face. In Smooth mode the faces are now ready-made pictures
  (`art/faces`, `node tools/faces.mjs`, fingerprint `FACES_V`). Slowed-down desktop trace, six players joining: 18 to 45 frames a second.
- Waiting for recording after 27 Dec: "If they can guess the secret word, they still score." and "If the imposter is caught, they get one guess at the
  secret word for points." (silent until then), and "Where is ...?" for about 173 places.
- Checked: unit tests; browser tests for Category Crasher, Flicker Phrase, Face Down and Map Dart; TV pictures at 960x540 and phone pictures at 375x667.
  Not checked: a real TV or phone, or any sound by ear.

## 26 Dec: Bracket Battle's title gloves (Tom: "when hit each other kind of do a mirror thing")
- The red glove now swings in and knocks the hanging blue one away; they hang at different angles and move differently (`t_bracket` in
  tools/clips/stone.py). Same name, light and length, new still, clip version 8. Looked at frames only; not seen on a TV.

## 26 Dec: a higher minimum in 13 games (Tom: "Yes" to the list, after Who Said That? with three)
- To four: Bracket Battle, Hands Up, House Divided, Rope a Point, Sketchy Alibi, Draw What I Say, Mix-Up Monster, Hint Squad (was 3). To three:
  Silly Story, Somewhere Between, Closest Wins (was 2). Werewolf 5 to 6, Warmer Colder 4 to 5. Why: with one fewer, one person decided the
  vote, or there was no real choice to make. test/guidefacts.test.js holds the numbers.
- Left on purpose: Out You Go at 3 (else Showtime has nothing for three), The Cookie Jar and Crowded Floe at 3, Crowd Pleaser at 2, A to Boom at 3
  (with two, one rival can strike any word).
- The menu, join screen, phones and website read it from the game. Also changed: two lines on the holiday page and the last seconds of the four live
  videos, whose end card shows the count (the unreleased games' videos too, outside the repo). A game going on after somebody leaves is unchanged.

## 26 Dec: Next and Pause no longer cover Start on the host's phone (Tom's photo, Warmer Colder's ready screen)
- Cause: the crown's Next and Pause stayed up from the game before, because the ready screen never cleared them. Now the ready screen, the lobby and
  the audience screen have no crown; a game's own screen puts it back, closed (`render0` in js/play.js).
- In every game, Next and Pause now open inside the bottom bar beside the crown, not over the game's buttons; the flag hides while they are open.
- Checked: unit tests, test/remote-e2e.mjs, GOAT Toss pictures at 390, 375 and 320 wide, and ending a game with the menu open then starting the
  next one. Not checked: a real phone.

## 26 Dec: no more Copy / Look Up / Translate menu over a game (Tom's photo, Draw What I Say)
- Cause: only pictures and a few pads on the phone were protected from selection. A finger or palm beside the drawing selected the words around it,
  and the iPhone put its menu over the brushes. Now nothing on a phone screen can be selected, in any game (`body.phone` in css/app.css); boxes
  you type in are left alone.
- Checked: unit tests; test/noselect-e2e.mjs (new; fails on the old styles) at 390x780 and 375x667; the join page in Safari's engine, typing
  included. Not checked: a real iPhone. The TV page is unchanged.

## 26 Dec: the TV's ready screen fills the screen (Tom's photo, Rope a Point: "a lot of wasted space and text kinda small")
- Cause: the card shrank to keep clear of the join code in the corner, and shrank more with every player and team box. Every game had it.
- Now the card is the whole screen (`.intro` in css/app.css, `renderIntro` in js/tv.js) with the join code inside it, bigger. On a TV app's 960x540
  with eight players the game's line, the names, the facts and the buttons are about one and a half to two times larger. Team games show each name once,
  inside its team, with the ready tick. The "New to it?" sentence went: the button beside it says it.
- Long names, long lines and rooms of 7 and 13 or more take a smaller size (`longname`, `midline`, `longline`, `many`, `crowd`).
- Checked: unit tests, intro-e2e, walk-e2e (it seated five for Werewolf, whose minimum is six since today; now six), every game's ready screen measured at
  960x540 with eight players, and pictures of a sample at 1920x1080, 1024x768 and upright 768x1024, 1 to 20 players. Not checked: a real TV.

## 26 Dec: Tom's final game check notes and one flag (234)
In every game:
- The countdown (3, 2, 1, GO), title, Time's Up, twist and versus clips have sound now (`CLIP_SND` in js/tv.js; new `count` and `countgo` in js/sfx.js).
- The music no longer speeds up or changes in the last ten seconds of a clock; only a game's own `tense` moment can lift it.
- When answers or votes close, phones lose their buttons at once and say so ('shut' message, `shutScreen` in js/play.js), instead of showing them until the
  TV's result had played.
- Voters fly up from the score row to what they voted for (`flyVoter` in js/tv.js), wherever a game shows voters' faces (`voterFaces`) and in Fair Point.
- A character's reaction waits for the points, or for the time its game gives it (`moments` rows, 4th value). Before, that time was ignored, so in Fair Point,
  Sketchy Alibi and Out You Go the winner could beam before the result.
- Flag 234: a drawing pad keeps its size once drawn on, and can't be drawn on while the host is explaining (`mountPad`, `fitReach`).
- No highlight reel where it could only show a number on a card (`NO_REEL` in js/tv.js, 19 games). It stays where it brings back words, drawings or answers.
Per game:
- Out You Go: the first screen no longer waits after the host is done (also A to Boom, Control Room, the auction game and The Moon Diamond: `OPEN_LEFT`); bigger STOP and
  HOLD; Gold Stop pays more nearer the middle; Fill Line says the top is covered; in the final duel the TV shows both phones.
- Rope a Point: a rope with the players on it, leaning and heaving. An odd player out debates whoever is last, who gets a second go.
- Draw What I Say: the pictures are silly scenes (js/games/describe-pics.js: a character, a ride, a hat, something held, something in the sky).
- Tucked Away: during the reveal each phone shows the same spot close up, critter still hidden.
- Mix-Up Monster: new host lines for every part, 24 sentences (524 letters) waiting to be recorded; until then the recorded wordings are used.
- Sketchy Alibi: livelier music.
- On hold (Tom): The Cookie Jar, The Moon Diamond, Warmer Colder.
- Checked: unit tests; browser tests for the reel, Fair Point, Crowded Floe, the start flow and The Moon Diamond, and the drawing test up to its reveal; TV pictures at 1280x720 and phone
  pictures at 375x667 (Out You Go also 390x844). Not checked: a real TV or phone, or any sound by ear.

## 27 Dec: a review of the server, the rooms and the account page (branch `claude/server-fixes`)
- Payments (`party-stripe`): a refund or a chargeback closes the pack, a won dispute opens it again, and the order Stripe's messages arrive in no
  longer matters. A message is saved completely or not at all, so a payment is never lost halfway.
- Accounts (`party`): people using gift codes at the same moment no longer wait on each other; two gift passes add up; the screen limit is counted one
  link at a time; the account page's Receipts button shows only for people Stripe keeps a page for (subscribers).
- Limits (`party`, `party-ops`, `party-words`, `party-code`): counts, survey answers, words and code tries are limited per caller and in total, because
  the database is shared with our other apps. The per-caller count lives in the function's memory and is never stored. The admin page says when the
  room set aside for counts is full. The numbers are at the top of each function.
- Email (`party-mail`, still off): one email per address and five an hour per caller, also when requests arrive together.
- Account page: asks "Link this screen to your account?" unless you signed in just now to link it.
- Phone, far-away screen, account and admin pages run only our own script files (`test/csp.test.js`).
- Rooms: a phone keeps to the first TV it hears in a room, and only that TV can move it to a new code; a TV takes 100 watchers at most and draws them
  together; the picture for far-away screens leaves out the code meant for the TV's owner.
- `supabase/party-schema.sql`: the whole `party` schema's structure is in the repo for the first time, for tests. Nothing to run.
- To go live: merge, then deploy all seven functions, and add `charge.dispute.funds_withdrawn` and `charge.dispute.funds_reinstated` to the
  Stripe endpoint's messages. No database change.
- Checked: `test/server.test.js`, `test/csp.test.js`, `room-e2e`, `account-e2e`, `secure-e2e`, `remote-e2e`, two scenes of `lanes-e2e`, and whole games of
  Brain Teasers, Werewolf, Sketch Telephone and Map Dart on the phone page. Not checked: the live server, a real TV, a real phone, our store apps.

## 30 Dec: Lob Squad rebuilt as two big team forts (admin TVs only)
- Tom, 29 Dec, wanted forts you build, crews inside and walls that come down; picked "Two big team forts" over a small fort each. Our own snow art and characters.
- Two teams (picked on the phones, evened out to within one), one fort each, a room per player. First everyone adds ice blocks to their own fort (tap a
  dashed square), then all throw at once. Blocks that nothing holds up fall, so hitting low brings the top down. 10 a block, 50 a person hit or dropped,
  100 a person frozen; the team's score is its players' added up. Two matches of four throws, the last one double. Nobody is ever out.
- One short: that team shares out the same number of blocks, and somebody different throws two each turn, so both sides always get the same.
- Wind is gone (Tom never noticed it). In its place everybody runs to another room between throws, so the same aim again seldom works.
- Bouncer hits twice (then further in), Big Splat is wide but ice blocks stand up to it, Ice Ball breaks ice and freezes.
- Code: `js/games/lob-sim.js` (forts, what falls, a whole turn in one call; the TV plays the same sums again), `js/games/lob.js`, `css/lob.css`,
  `art/lob/blocks.webp` from `tools/clips/snowfort.py`. `test/lob.test.js` runs the same random games every time.
- Bots: forts end a match about 15% standing; the three snowballs pay within 25% of each other; repeating an aim pays about a fifth less; never aiming pays nothing.
- Checked: unit tests, `lob-e2e`, TV pictures at 3, 8, 10 and 12 players, phone pictures at 390x780, every phone step at 375x667 (nothing scrolls).
  Computer slowed 6x, Smooth mode: 46 to 53 fps through the crashes with 8 and 12. Not checked: a real phone, sounds by ear. New host lines are not recorded (silent).

## 31 Dec: Lob Squad gets a hidden crown, avalanches and a giant last snowball (admin TVs only)
- Tom said yes to these three, to give people something to plot and argue about. Not built: patching walls, and the loser picking the next battlefield.
- Crown: a chest in every room, the team's crown in one of them. Anybody on the team can move it while building; only that team's phones show where it is.
  People change rooms between throws, chests never move, so an empty chest is a clue and blocks round the wrong room are a bluff. Finding it pays 300.
  One nobody found is shown on the TV at the end of the match.
- Avalanche: two teammates landing on the same spot in the same turn bring down a lot more, and both score all of it. One a team a turn. "The same spot" is
  tighter for bigger teams, or it happened by luck every turn. Phones show the first half of the throws teammates have locked in. A team of one can't make one.
- Giant snowball: the last throw of the game, in place of double points. Both forts go back up as built, no chests. Each team aims one ball together (the
  average of its players' aims; bots only count if no person aimed) and shares the points evenly.
- Bots, 3 to 12 players: about 6 in 10 crowns get found, most on the second or third throw; 0.3 to 1.3 avalanches a turn over both teams; the giant is worth
  about one to two normal turns.
- Art: `art/lob/crown.webp` from `tools/clips/snowfort.py <folder> crown`.
- Found by `lob-e2e`, which now plays the giant throw too: real phones' aims for the giant snowball were refused, though bots' were not. Fixed.
- Checked: unit tests, `lob-e2e`, TV pictures with 8 and 12, phone pictures at 390x780 and 375x667, every phone step at 375x667 with 10 (nothing scrolls).
  Computer slowed 6x, Smooth mode: 43 to 53 fps. Not checked: a real TV or phone, sounds by ear. The new host lines are not recorded (silent).

## 31 Dec: Stunt Show, a new game (admin TVs only)
- Tom said to build all three new ideas and decide later which to keep. This is the first: everybody is a human cannonball. Meant for the Showtime pack; it sits in New Kinds until he decides.
- Each act everybody secretly puts out one prop (three to pick from: trampoline, wall of pies, fan, drum, ring of fire, magnet, backfire cannon) and aims
  themselves at the cushion. Then every prop appears and everybody is fired at once. Where you END counts, so people can be knocked off the cushion again.
- 50, 100 or 200 on the cushion, 50 a ring of fire. Miss, and whoever touched you last (in person or with a prop) gets 75. Props stay for later acts and break
  on the second hit. Four acts: Opening Night, The High Dive, Moving Target, Grand Finale (double). Another cannon every act. 3 to 12 players.
- Aim shows the first half of your own flight over the props you know about, never the landing. Whatever the phone shows when time runs out counts.
- Code: `js/games/stunt-sim.js` (stage and flights, a whole act in one call), `js/games/stunt.js`, `css/stunt.css`, art from `tools/clips/stunt.py`.
- Bots, 3 to 12 players: about a third of all landings come off, most misses are somebody's doing, a flight takes 7 to 9 seconds.
- Found by the tests: with three players everybody kept the same cannon all show; props moved a hair when two were close. Both fixed.
- Checked: unit tests, `stunt-e2e` (three phones), TV pictures with 5 and 12, phone pictures at 390x844, every phone step at 375x667 with 10 (nothing scrolls).
  Computer slowed 4x: 58 frames a second through the flight in Smooth mode, 36 without it. Not checked: a real TV or phone, sounds by ear.
- Open: host lines are not recorded (silent), the name is not checked, no title clip or winners' stage of its own.

## 31 Dec: Flashlight Tag, a new game (`flashlight`, admin TVs only, New Kinds lab pack)
- Tom, 31 Dec: build all three ideas, decide later which to keep. This one is meant for Mystery Night; 3 to 12 players.
- A dark mansion, seen from above. Each turn everybody secretly picks a square to sneak to and which way to point their flashlight. The lights go out,
  everyone moves, and all the beams snap on at once. 100 for each person in your light, 200 off a mirror, 50 for not being caught. A ruby pays 100 a turn to
  whoever still has it (double on the last floor), slows them by a square, and goes to whoever catches them. Three floors of four turns. Nobody is ever out.
- Walls and furniture block light, mirrors bounce it, it carries 12 squares, and beams are narrower in bigger rooms (or everybody was caught every turn).
- Code: `js/games/flashlight-map.js` (floors, light, reach, bots; the art script reads the floors from it too), `js/games/flashlight.js`,
  `css/flashlight.css`, `art/flashlight/` from `tools/clips/mansion.py` (every floor has a moonlit and a lit picture; a beam shows the lit one).
- Moving a piece of furniture means running `mansion.py` again, or the light and the picture disagree.
- Bots: 1.6 to 6.8 people caught a turn from 3 to 12 players, the ruby changes hands about every other turn, and staying put pays less than moving.
- Checked: unit tests, `flashlight-e2e` (four phones), whole games with 8 (first floor) and 12 (to the podium), TV pictures, phone pictures at
  390x844, every phone step at 375x667 with 10 (nothing scrolls). Computer slowed 6x with 12 players: 39 to 52 fps, 18 while the points are counted;
  Smooth mode 44 to 57. Not checked: a real TV or phone, sounds by ear, the name. Its own host lines are not recorded (silent).

## 31 Dec: Party Boat, a new Team Night game (admin TVs only)
Tom: build all three proposed games, he decides later which to keep. `js/games/boat.js`, sums in `boat-sim.js`, `css/boat.css`, art in `art/boat/`
(`tools/clips/boat.py`). In the Team Night lab pack, so customers can't get it. 4 to 12 players, about 7 minutes (an estimate from the timers, not from people).
- Two teams share one deck of nine places. Each turn everybody secretly picks a place to run to, or something on wheels to shove, or hangs on. Then it all
  happens at once, the deck leans to the heavy side, and everything loose slides. Overboard is 100 to the other team; you climb back on at the rail.
- To keep it from being Bump Off: nobody can push anybody. Weight counts for more the further out it stands. Presents (50 to 200) sit mostly on one side and
  pay everybody who gets there and stays dry, so a crowd round a big present is what sinks it.
- The buffet and piano weigh two and three people, roll a place further than feet slide, and take whoever is in the way. Hanging on stops a slide, not wheels,
  and not two turns running. An odd team has one anchor a turn: that person weighs and counts double.
- Three trips of four turns: calm, the piano, then a wave announced each turn. The last turn is double with a huge wave.
- Phones show the lean if nobody else moved, with teammates who are locked in counted, so a team can plan a tip.
- Bots, 4 to 12 players: about 1 in 5 people overboard a turn, a third of those because of furniture, and neither side wins more.
- Checked: unit tests, `boat-e2e` (four phones, start to winner), TV pictures with 4, 5, 8 and 12, phone pictures at 390x844 and 375x667 (nothing scrolls),
  join screen, sample round. Computer slowed 6x with 8 players: 38 to 48 fps, from 15 before empty parts of the pictures were left out.
- Not checked: a real TV or phone, sounds by ear, the name. Host lines are written but not recorded (silent).

## 2 Jan: Lob Squad is one against one (admin TVs only)
Tom: make it one against one, show every battle on the TV, better boards and weapons, and deal with odd numbers. Third version: the two team forts,
the hidden crown and the avalanche are gone. `js/games/lob.js`, sums in `lob-sim.js`, `css/lob.css`, new art from `tools/clips/snowarms.py`.
- 2 to 12 players. Three battles against three rivals, four throws each, everybody at once. The TV has a tile for each battle (one, two side by side,
  then two rows), and after each turn plays the best throw again full screen. The last battle pairs people by points.
- Four of seven weapons are dealt for each battle, the same to both, one in each room of the fort: Bouncer, Icicle, Triple, Popper, Roller, Boomerang, Ice Ball.
  Phones swap rooms and add ice blocks first. A weapon takes a turn to reload and is gone when its room is hit. Big Splat is always there.
- Battlefields: Sunny Pass, The Ridge (a hill), Ice Cave (a roof), Snow Moon (low gravity). A ring over the snow makes a snowball three, or bigger.
- A fort with no weapons left, or under 36% standing, comes down (200) and a new one goes up. Winning a battle is 300. Last throw: a giant snowball each.
- Odd number: one battle is two against one. The one throws two, both sides' throwing points are halved, and it is somebody else's turn next battle.
  Bots: 195 points a turn alone, 190 for the two.
- Bots, 2 to 12 players: weapons pay 139 to 237 a throw, 2.4 forts down a battle. About 6 minutes (from the timers, not from people).
- Checked: unit tests, `lob-e2e` (three phones, setup to the end), TV pictures with 2, 3, 5, 8, 11 and 12, every phone step at 375x667 (nothing scrolls).
  Computer slowed 6x, Smooth mode: 46 to 52 fps with 8 players, 44 to 54 with 12.
- Not checked: a real TV or phone, sounds by ear. The new host lines are not recorded (silent).
