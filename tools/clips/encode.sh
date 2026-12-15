#!/bin/sh
# Frames from tools/clips/scenes.py -> art/clips/<clip>.mp4 (H.264 1080p30, no sound: the page plays its own).
# Usage: tools/clips/encode.sh /tmp/clips/<clip>/frames art/clips/<clip>.mp4
set -e
ffmpeg -v error -y -framerate 30 -i "$1/f_%04d.png" -vf format=yuv420p -an \
  -c:v libx264 -profile:v high -level 4.0 -preset slow -crf 25 -tune animation -movflags +faststart "$2"
ls -la "$2"
