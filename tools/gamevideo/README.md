# One-minute game videos (22 Dec 2026)

A real game, filmed frame by frame on a clock we step (`shim.js`), with a real phone page beside the TV. No footage is
drawn by hand, and nothing is spoken that was not already recorded for the game (no ElevenLabs credits).

1. `python3 tools/serve.py`, then `node tools/gamevideo/film.mjs <id> /tmp/gv/<id>` (about 3 minutes; `KEYS=15` keeps every
   15th frame, about 20 seconds, for a first look).
2. `FONTS=<dir> python3 tools/gamevideo/cut.py /tmp/gv/<id> <id>.mp4` (about a minute; `--stills <dir>` makes one picture a
   second instead). FONTS holds `o800.ttf`, Outfit 800 from Google Fonts. Needs Pillow, numpy and ffmpeg.

`scripts/<id>.mjs` is one game: `patch` fixes what the game deals, `play(F)` says who answers what and which moments to
keep (`F.roll`, `F.mark`), `edit` cuts them together: camera (`full`, `tv`, `both`, `phone`) and host lines. A host line must be
word for word one with a clip (audio/record-list.csv). When a game's look changes, film it again.

On the site: `site/media/games/<id>.mp4` with a still as `<id>.jpg`, and the game's id in `VIDEO` in `site/site.js` (raise the
number when a video is replaced). Three so far: Nice Try, Bracket Battle, Hue Knew?. The rest wait until the games settle (Tom, 22 Dec).
