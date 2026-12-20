# bash tools/clips/stills.sh [id ...]: the still picture of each title clip (art/clips/title/<id>.jpg), shown when a TV is
# too slow to start the clip. Run it after adding or replacing a title; test/titles.test.js fails if one is missing.
cd "$(dirname "$0")/../.."; [ $# -gt 0 ] || set -- $(ls art/clips/title/*.mp4 | sed 's/.*\///;s/\.mp4//')
for i in "$@"; do ffmpeg -v error -y -ss 2.7 -i art/clips/title/$i.mp4 -frames:v 1 -vf scale=1280:-2 -q:v 5 art/clips/title/$i.jpg; done
