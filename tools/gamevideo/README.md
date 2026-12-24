# Game videos for the website (22 Dec 2026, longer since 24 Dec)

About 75 seconds a game: a real game on the real TV page with a real phone page beside it, filmed frame by frame on a clock
we step (`shim.js`). No footage is drawn by hand, and nothing is spoken that was not already recorded for the game (no
ElevenLabs credits). The other players are the game's own bots; the phone in the picture is Nora, played with a visible finger.

1. `python3 tools/serve.py`, then `node tools/gamevideo/film.mjs <id> /tmp/gv/<id>` (3 to 5 minutes a game; `KEYS=15` keeps
   every 15th frame, about a minute, for a first look). `MISSED` in its output is a shot whose step never came.
2. `FONTS=<dir> python3 tools/gamevideo/cut.py /tmp/gv/<id> <id>.mp4` (about a minute; `--stills <dir>` makes one picture a
   second instead). FONTS holds `o800.ttf`, Outfit 800 from Google Fonts. Needs Pillow, numpy and ffmpeg.

`scripts/<id>.mjs` is one game (played by `auto.mjs`):
- `patch` fixes what the game deals; `nora`, `bots`, `do` and `tick` say who answers what. Whatever is left out, the bots decide.
- `edit` is the cut, one shot a line (`kit.mjs`): `<step>:<nth> <seconds in> <length> <camera>` and the host lines over it.
  Cameras: `full`, `tv`, `both`, `phone`, `corner` (the bottom right of the TV, for the small box Pull It Off shows). A host line must be word for word one with a clip (audio/record-list.csv).
- The game plays out the same way every time until its hands or patches change; then the cut needs another look.
- A game with no tune of its own can say `tunes` (step: recording, `title`, `*`) and `loud` (step: how much louder its own sounds are).
- The host's hello runs over a dark curtain from about 6 seconds in: cut from the title to the first real step.

On the site: `site/media/gamevids/<id>.mp4` with a still as `site/media/games/<id>.jpg`, and the game's id in `VIDEO` in `site/site.js` (raise the
number when a video is replaced). The stills are part of the site; the videos are too big for its package, so
`.github/workflows/media.yml` copies them to media.couchcommotion.com and the site plays them from there.
A game that is not out yet: keep its script and video out of this repo (everything here is public).
