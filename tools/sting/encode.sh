#!/bin/sh
# Frames from tools/sting/sting.py -> art/intro/sting.mp4 (H.264, 1080p30, no sound: the page plays
# audio/sfx/logo.mp3 itself) and a preview with the sound for checking by eye and ear.
# Usage: tools/sting/encode.sh /tmp/sting/frames /tmp/sting/bg1080.png out.mp4 [preview.mp4]
set -e
F=$1; BG=$2; OUT=$3; PRE=$4
ffmpeg -v error -y -loop 1 -framerate 30 -i "$BG" -framerate 30 -i "$F/f_%04d.png" \
  -filter_complex "[0][1]overlay=shortest=1,format=yuv420p" -an \
  -c:v libx264 -profile:v high -level 4.0 -preset slow -crf 21 -tune animation -movflags +faststart "$OUT"
[ -n "$PRE" ] && ffmpeg -v error -y -i "$OUT" -i "$(dirname "$0")/../../audio/sfx/logo.mp3" -c:v copy -c:a aac -b:a 128k -af apad -shortest "$PRE"
ls -la "$OUT" $PRE
