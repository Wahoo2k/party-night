#!/usr/bin/env bash
# Every unit test, four at a time (about a minute). A test that fails gets one more go by itself, because a few play
# random games and miss now and then; one that fails twice fails the run. Used by .github/workflows/release.yml.
cd "$(dirname "$0")/.." || exit 1
out=$(mktemp -d); export out
ls test/*.test.js | xargs -P4 -I{} sh -c 'timeout 200 node {} > "$out/$(basename {}).log" 2>&1 || echo {} >> "$out/again"'
bad=0
for t in $(cat "$out/again" 2>/dev/null); do
  if timeout 200 node "$t" > "$out/second.log" 2>&1; then echo "passed on the second try: $t"
  else bad=1; echo "FAILED $t"; tail -25 "$out/second.log"; fi
done
[ $bad = 0 ] && echo "All $(ls test/*.test.js | wc -l) test files passed."
exit $bad
