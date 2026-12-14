// Where sound files come from. The recordings (audio/sfx and audio/voice, about 15,000 files) are served from
// Cloudflare R2 so the site stays under Cloudflare Pages' file limit; audio/manifest.json and the other lists stay on
// the site. Leave R2 empty to read sounds from this site (local runs always do, and so does ?local=1).
// The bucket is filled from main by .github/workflows/media.yml.
const R2 = '';   // 'https://media.couchcommotion.com/' once the bucket is filled

const loc = typeof location === 'undefined' ? null : location;
const local = !loc || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(loc.hostname) || /[?&]local=1/.test(loc.search);
export const AUDIO = (R2 && !local ? R2 : '') + 'audio/';
export const MEDIA_ORIGIN = R2 ? new URL(R2).origin : '';
