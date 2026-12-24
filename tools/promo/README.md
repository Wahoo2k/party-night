# The promo video

`promo.html` draws the 21-second promo one frame at a time (`frame(t)`); `shoot.mjs` photographs it with Playwright.
Needs the local server (`python3 -m http.server 8765` in the repo root) and the brand fonts: `fontroute.mjs` serves
them from `@fontsource/*` packages installed beside it (`npm i @fontsource/outfit @fontsource/rubik`), because a
cloud container cannot reach Google Fonts.

1. Key frames to look at first: `node shoot.mjs keys <out dir>`
2. Each scene: `node shoot.mjs frames f1 0 3` (then 3-7, 7-11, 11-15, 15-18, 18-21), and
   `ffmpeg -framerate 30 -i f1/%05d.jpg -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p s1.mp4`
3. Join with the concat demuxer and `-c copy`; add sound with `-c:v copy` (music-lobby at 0.42, logo.mp3 at 0,
   pop.mp3 at 8.0/8.35/8.7 s, fanfare.mp3 at 18.5 s, all from `audio/sfx/`).
4. Website copy: `ffmpeg -i promo.mp4 -vf scale=1280:720 -crf 25 -preset slow -movflags +faststart site/media/promo.mp4`

The screens in it are `tools/promo/screens/*.jpg`. If the game's look has changed, shoot them again first with
`node tools/promo/screens.mjs <out dir>` and copy the good ones over. Check the number of free games it names.
The sound does not change: copy it from the old `site/media/promo.mp4` (`-map 1:a -c:a copy`).

## The front page's pictures (site/shots/)
Real screens from the two filmed games, so they follow the game's look. With the local server running:
1. `NOFINGER=1 KEYS=6 node tools/gamevideo/film.mjs funny /tmp/f1` and the same for `pindrop /tmp/f2` (about 3 minutes, both at once is fine).
2. Pick frames from `/tmp/f1/tv`, `/tmp/f1/ph` and so on: the TV at 1280x720 (`tv.jpg`), the laptop at 960x540 (`laptop.jpg`), three phones at
   468 wide (`phone-1.jpg` writing, `phone-2.jpg` voting, `phone-3.jpg` the map).
3. `node tools/promo/share.mjs` draws `share.jpg` (the picture a shared link shows) from them.
4. Raise the `?v=` numbers in `site/index.html` (and `share.jpg` in the root `index.html`).
The live game on the front page and "Watch it play live" are the real game, so they never need retaking.
