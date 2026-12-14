#!/usr/bin/env bash
# Builds what Cloudflare Pages publishes at couchcommotion.com: the repo as it is, minus what the site never serves.
# Cloudflare Pages runs this (build command `bash tools/pages-build.sh`, output folder `dist`).
# Pages allows 20,000 files per site. Once js/media.js points sounds at R2, the recordings (about 15,000 files) are
# left out here; until then they are published as before, so the site never loses its sound.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
skip=(.git .github node_modules dist polish tvapp iosapp)
if grep -q "^const R2 = 'https" js/media.js; then skip+=(audio/sfx audio/voice audio/audition); fi
args=(); for s in "${skip[@]}"; do args+=(--exclude="./$s"); done
mkdir dist
tar -cf - "${args[@]}" . | tar -xf - -C dist
echo "Published $(find dist -type f | wc -l) files (Cloudflare Pages allows 20,000)."
