# Couch Commotion: working notes for Claude

Party games for the TV: `tv.html` is the host screen, `play.html` the phone, `site/` the marketing site. Live at
https://couchcommotion.com (GitHub Pages from `main`: a push is a release once its tests pass). Owner: Tom, Toolshed Apps LLC.

Start with `git pull -q --rebase`: a local checkout can be far behind `main` (on 7 Dec Tom's Mac was 344 commits
behind). Then read the end of `BACKLOG.md`: it is the dated log of what changed and what was and was not verified.
Add an entry there for anything you ship.

## Rules
- Our own names and art; no trademark imitation or known characters. Never "One Night" or "Ultimate Werewolf" in
  listings or marketing. Not a lawyer: name, terms and privacy need an attorney.
- Narration is recorded clips only; never browser speech synthesis. No recorded line holds a player's name or the
  product name. Unrecorded lines are silent.
- Sign-ups, passwords, 2FA, API keys and purchases are Tom's. Never create, read or paste a key.
- `tvapp/test-signing.jks` is public on purpose and must never sign a store release.
- Bots (Tom, 22 Dec): a host may fill up to three seats with bots in a real game. They keep "Bot" in their name, they can
  win, and a person takes a bot's seat when the room is full. The website does not mention them. They answer like a person:
  right some of the time, plausibly wrong the rest, never filler. How: `js/games/bot-brain.js`; the answers are in
  `js/games/bot-answers.js` (only the TV fetches it). A new question needs its believable wrong answer there
  (`test/bots.test.js`). A game about drawing, miming, talking or knowing the people sets `meta.noBots`.
  A TV linked to an admin account has bots in every game, `noBots` ones too, and no limit of three (Tom, 25 Dec, for his testing);
  so every game still needs a working `botAct`.
- App stores: the apps play, the website sells. Inside a store app (`IN_APP` in `js/packs.js`) no prices, no buy
  buttons, nothing that leads to checkout. Read `tvapp/STORE.md` before touching the lock screen or the apps.

## Commands
- Tests: `bash tools/unit.sh` (about a minute; all must pass before a push). GitHub runs them again on every push to `main`
  (`.github/workflows/release.yml`) and publishes the site only if they pass: after a push, check that the Release run is green.
- Server tests: `test/server.test.js` runs every function in `supabase/functions/` against a throwaway Postgres made from
  `supabase/party-schema.sql`, with stand-ins for sign-in, Stripe and email (needs `npm i --prefix /tmp/lab postgres@3.4.5` and Postgres's own
  programs; without them, as on GitHub, only its first part runs). Run it after any change to a function, and keep party-schema.sql in step with the database.
- Browser tests for rooms and the account page: `node test/room-e2e.mjs`, `node test/account-e2e.mjs` (local server).
- play.html, watch.html and the account and admin pages list the scripts they may run (Content-Security-Policy). No code inside tags on them
  (`onclick=`, `onerror=`): a picture that may not load gets `data-miss` (js/ui.js). After editing a script written in one of those pages, `test/csp.test.js` prints the new line.
- Local run: `python3 tools/serve.py` (port 8765; the desktop app's "couch-local" in `.claude/launch.json`), then
  `tv.html?local=1` and `play.html?local=1` in the same browser. `&plainbots=1` names bots without "Bot" (for
  screenshots). Not `python3 -m http.server`: it queues only 5 connections and drops pages when several load at once.
- Browser scripts (e2e tests, play-throughs, phoneshots, perf, covers) get Playwright and Chrome from `tools/pw.mjs`,
  which finds them in the cloud container or on a Mac. On a Mac run `npm i` once (playwright-core); it uses the
  installed Google Chrome. On a Mac a play-through can run `AT_ONCE=4` games in one browser, and a min and a max pass
  side by side.
- Quality sweep before a big release: `node tools/sweep.mjs /tmp/sweep [ids]` (local server; ~1 h for all games): text off
  screen/overlapping at TV-app size, phone screens that scroll, phones redrawn over and over, end screens.
  `test/steady.test.js` (in the normal tests) fails any phone view that changes with time alone.
- Whole games, start to finish: `node tools/playthrough.mjs /tmp/pt <players|min|max> [ids]` (local server; real phones that play
  like bots, a picture of the TV and each phone at every step up to the podium and the next-game vote, measurements in
  `<id>-p<n>/run.json`). `REAL=2 INTRO=1` adds a second phone and the walkthrough; `SET='{"short":true}'` Settings;
  `OPT='{"mode":"last"}'` a game's options. A whole pass of every game takes about three hours.
- Smoothness comes first (Tom, 2 Dec). Frame-rate sweep: `node tools/perf.mjs /tmp/perf.json [ids]` (local server,
  ~65 min for all; 8 players, computer slowed 6×). Compare before/after a visual change. `test/tvsteady.test.js` fails
  a TV view that changes with time alone (a full redraw each tick). Avoid: blur filters or `backdrop-filter` over
  anything that moves, full-screen moving layers during games, many infinitely animated elements. Settings → Smooth
  mode (js/smooth.js) turns on by itself on a slow TV and hides decoration (`body.lite`).
- Frame rates from Tom's real TVs: admin-linked screens log every game step (`js/fpsmeter.js`, `party.events where
  kind='fps'`, admin page "Frame rate" table) and show a corner readout (`?fps` shows it anywhere, records nothing). Where a slow step's time goes: `node tools/frametrace.mjs game:<id>:<phase>` (local server).
- The new look (rendered scenes, titles, clips, winners' stages, highlight reels) is for every TV since 24 Dec: `LOOK_OUT` in `js/tv.js`
  (false puts customers back on the drawn look; `?oldlook` shows it). `LOOK_HOLD` lists games customers keep the drawn look in (Out You Go,
  until its trapdoors are cleared). The website's live demo shows it too. When a game's look changes, retake the website's pictures (`tools/promo/README.md`). `trialOn()` is what still runs on admin-linked TVs only: crowd shouts and the rendered round wipes.
- Tester flags (🚩 on phones; Settings switch, admin-linked TVs, or `?flag`): saved as `report` events with
  `page` = 'flag <phase> r<round>'; read them on the admin page or `party.events where kind='report'`.
- After adding a game or changing a name or player count: `node tools/gamelist.mjs` (phones load games one at a
  time from `js/games/list.js`; a test fails if it is stale).
- Every game follows DESIGN.md: rules 1–10 (reveals, points, turns), 11–17 (phone screens) and 18–29 (Tom's look,
  play and sound rules). Check a change against them.
- Phone screens follow DESIGN.md rules 11–17 (read at the top, tap at the bottom; nothing floats over the game; one
  message; 44 px buttons; header below the notch; lobby order; give way before scrolling). They are shared
  (`fitReach`, `afterRender`, `polish` in js/play.js; the last blocks of css/app.css): fix a phone layout problem
  there, not in one game. After changing a phone screen: `node tools/phoneshots.mjs /tmp/shots <id...>` (local server;
  a picture of every step at 390×844 with the notch's numbers in, measurements in `<id>.json`) and look at the pictures.
  With `HTML=1 CLIPS=1` it also saves each step; `node tools/phonelook.mjs /tmp/shots /tmp/sheet.jpg [ids]` then redraws all of
  them with the current styles in seconds (`PHONE=375x667` a small phone) and prints any that scroll.
- Every phone screen of whole games, last rounds and final screen included, in about 4 minutes: `PHONE=375x667 NP=10 node tools/phoneall.mjs
  /tmp/all [ids]` (local server; no TV: bots play at top speed and each view goes to the real play.html). Prints every step that scrolls.
- A push takes three to five minutes to reach couchcommotion.com. "Live" means seen there (fetch a small changed file
  with a new `?v=`), not just pushed.
- Covers (game boxes): `node tools/boxes.mjs [id ...]` from `tools/boxes.json`; needs the local server. After any
  change to a box picture run `python3 tools/thumbs.py`, then `node tools/boxv.mjs` (gives only the changed boxes a new
  address, so TVs fetch just those; `test/boxv.test.js` fails when it is stale).
- Player faces (js/avatars.js): after changing one, `node tools/faces.mjs` (ready-made pictures for slow TVs; `test/faces.test.js` fails when stale).
- Per-game looks: `python3 tools/looks.py`. Map Dart map: `node tools/worldmap2.mjs <data dir> js/games/worldmap.js`.
- Narration list: `node test/narration-script.mjs` (about 8 minutes), then `git checkout audio/manifest.json`, commit
  `audio/SCRIPT.md` and `audio/record-list.csv`, push, and start the recording:
  `gh api -X POST repos/Wahoo2k/party-night/actions/workflows/audio.yml/dispatches -f ref=main -f 'inputs[job]=voice'`
  (`job=sfx` for sound effects listed in `audio/SFX.md`).
- Every committed file is public on couchcommotion.com (Pages serves the whole repo). Polish reports and the
  tracker stay in `polish/`, which is git-ignored (Tom, 7 Dec): never commit them.
- `git pull -q --rebase` before every push. Run one Chromium at a time in a cloud container.

## Map of the code
- A game may export `REV`; bump it when what phones send or expect changes, so phones with an older copy fetch the
  TV's (`js/games/lazy.js`).
- `js/games/<id>.js`: one game each (setup, act, hostAct, tick, tvView, phoneView, renderTV, renderPhone, botAct,
  narration, cue). `js/games/index.js` lists them; `guide.js` holds how-to-play text.
- `js/tv.js` host shell (launcher, beats, twists announcements, ceremony, timer bar). `js/play.js` phone shell.
- `js/games/say.js` shared game moments (go, answers in, right, wrong, next, your turn, vote, bet, time…): one pool per
  moment for every game, dealt without repeats across the night, only wordings that have a clip. A line a game says
  every round comes from here (`line('go')`; `nth(pool, s.eventId)` inside `cueEvent`), not from one fixed string.
- `js/tunes.js` which music each game plays, by round, and its livelier last tune. After adding a recording: `python3 tools/tuneloops.py`.
- `js/twists.js` shared twist kit: one twist per player per round, final and public.
- `js/extras.js` awards and hats. `js/moments.js` + `js/sharecard.js` + `js/clip.js` share a moment.
- `js/packs.js` packs, free games, prices, `SELLING` and `SHOW_LATER` switches.
- `js/ticket.js` + `supabase/functions/party/ticket.js` play tickets: the server's signed note of what a screen may play, sent
  with paid games and read by phones. `TICKETS` in js/config.js ('off', 'watch', 'on'); `test/ticket-e2e.mjs` with `tools/mockparty.mjs`.
- `js/track.js` usage counts (no names; off in `?local`, `?demo`, localhost) and the admin switches (games off, banner).
  `site/admin.html` is the admin page; its data comes from `supabase/functions/party-ops` (emails in `party.admins`).
- `sw.js` caches art and audio only, never code.
- `supabase/functions/` server (accounts, Stripe). `tvapp/` Android TV and phone shells. `iosapp/` Expo iPhone app: a
  controller only in the App Store edition, plus a TestFlight-only family edition (read `iosapp/README.md` before touching it).
