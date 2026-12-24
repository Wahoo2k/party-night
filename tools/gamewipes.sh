#!/bin/sh
# The pictures of the wipes made for one game each: tools/clips/gamewipes.py -> art/clips/wipes/<game>-<part>.webp
# (needs Blender, ffmpeg and cwebp). Usage: tools/gamewipes.sh <work dir> [scene ...], for example fib_real. A still already
# in the work dir is not drawn again. One Blender at a time: two run this Mac's graphics out of memory.
# After changing a picture raise WIPES_V in js/tv.js.
cd "$(dirname "$0")/.." && T=$1 && shift || exit 1
[ $# -gt 0 ] || set -- bluff_file bluff_mark bluff_stamp fib_real fib_rubbish deepcut_0 deepcut_1 deepcut_2 deepcut_3 deepcut_4 gold_fall dash_0 dash_1 dash_2 dash_3
for c in "$@"; do
  p=$T/$c/still_000.png
  [ -f "$p" ] || blender -b -P tools/clips/scenes.py -- --clip s_$c --out "$T/$c" --bg none --samples 16 --still 0 > "$T/$c.log" 2>&1
  [ -f "$p" ] || { echo "MISSING $c"; continue; }
  case $c in   # each rock layer keeps only its own strip; css/wipes.css has where it goes
    deepcut_0) crop="0 0 2060 279";; deepcut_1) crop="0 151 2060 343";; deepcut_2) crop="0 366 2060 353";; deepcut_3) crop="0 591 2060 343";; deepcut_4) crop="0 806 2060 274";; *) crop=;;
  esac
  cwebp -quiet -q 80 -alpha_q 90 -m 6 ${crop:+-crop $crop} "$p" -o "art/clips/wipes/$(echo $c | tr _ -).webp" && echo "ok $c"
done
