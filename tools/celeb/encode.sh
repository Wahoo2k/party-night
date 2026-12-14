#!/bin/sh
# Frames from tools/celeb/winner.py -> art/celeb/winner.mp4 (H.264, 1080p30, no sound: the page plays the fanfare,
# cheer and music itself). With a 4th argument, also a preview with a
# mock podium on top (a 1920x1080 see-through PNG) and the ceremony's sounds, for checking by eye and ear.
# Usage: tools/celeb/encode.sh /tmp/celeb/frames out.mp4 [podium.png preview.mp4]
set -e
F=$1; OUT=$2; POD=$3; PRE=$4
S="$(dirname "$0")/../../audio/sfx"
ffmpeg -v error -y -framerate 30 -i "$F/f_%04d.png" -vf format=yuv420p -an \
  -c:v libx264 -profile:v high -level 4.0 -preset slow -crf 25 -tune animation -movflags +faststart "$OUT"
if [ -n "$PRE" ]; then
  ffmpeg -v error -y -i "$OUT" -loop 1 -i "$POD" -i "$S/fanfare.mp3" -i "$S/cheer.mp3" -i "$S/music-win.mp3" -i "$S/applause.mp3" \
    -filter_complex "[0][1]overlay=shortest=1,tpad=stop_mode=clone:stop_duration=2[v];[4]adelay=300|300,volume=0.6[m];[5]adelay=1000|1000,volume=0.7[ap];[2][3][m][ap]amix=inputs=4:normalize=0,atrim=0:9[a]" \
    -map "[v]" -map "[a]" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 128k -shortest "$PRE"
fi
ls -la "$OUT" $PRE
