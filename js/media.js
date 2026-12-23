// Where sound files come from. The recordings (audio/sfx and audio/voice, about 18,000 files) are served from
// Cloudflare R2; audio/manifest.json and the other lists stay on the site. Set R2 to '' to read sounds from this site
// (local runs always do, and so does ?local=1). The bucket is filled from main by .github/workflows/media.yml.
const R2 = 'https://media.couchcommotion.com/';

const loc = typeof location === 'undefined' ? null : location;
const local = !loc || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(loc.hostname) || /[?&]local=1/.test(loc.search);
// Sounds start on this site and move to R2 once it answers, so a network that can't reach R2 (a blocker, or old domain
// settings) still has its sound. AUDIO is a live value: read it when a sound is asked for, don't keep a copy.
// Before the recordings are left out of the site (tools/pages-build.sh), this has to start on R2 instead.
export let AUDIO = 'audio/';
export const mediaReady = R2 && !local ? probe() : Promise.resolve(false);
async function probe() {
  const stop = typeof AbortController === 'undefined' ? null : new AbortController(), t = setTimeout(() => stop && stop.abort(), 8000);
  try {   // HEAD: sw.js leaves it alone, so the answer is never a kept copy
    const r = await fetch(R2 + 'audio/sfx/applause.mp3', { method: 'HEAD', cache: 'no-store', signal: stop ? stop.signal : undefined });
    if (r.ok) AUDIO = R2 + 'audio/';
    return r.ok;
  } catch { return false; } finally { clearTimeout(t); }
}
