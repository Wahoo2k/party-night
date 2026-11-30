// Usage counts: device sorting, and that nothing is sent outside a real browser on the real site.
import assert from 'node:assert';
import { device, track, flags } from '../js/track.js';
const d = (ua, touch = 0) => { const x = device(ua, touch); return `${x.dev}/${x.os}/${x.app}`; };
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
assert.equal(d(IPHONE + ' Safari/604.1'), 'phone/iOS/browser');
assert.equal(d(IPHONE + ' CouchCommotionApp/1 PartyNightPhone'), 'phone/iOS/ios-app');
assert.equal(d('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15', 5), 'tablet/iOS/browser', 'an iPad says it is a Mac');
assert.equal(d('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0 Safari/537.36', 0), 'computer/Mac/browser');
assert.equal(d('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'), 'computer/Windows/browser');
assert.equal(d('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36'), 'phone/Android/browser');
assert.equal(d('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36 PartyNightTV/1.4'), 'phone/Android/android-app');
assert.equal(d('Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'), 'tablet/Android/browser');
assert.equal(d('Mozilla/5.0 (Linux; Android 11; AFTKA Build/RS8101) AppleWebKit/537.36 Chrome/118.0 Mobile Safari/537.36 PartyNightTV/1.4'), 'tv/Fire OS/android-app');
assert.equal(d('Mozilla/5.0 (SMART-TV; Linux; Tizen 7.0) AppleWebKit/537.36 Chrome/94.0 TV Safari/537.36'), 'tv/Samsung TV/browser');
assert.equal(d('Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 Chrome/108.0 Safari/537.36 WebAppManager'), 'tv/LG TV/browser');
assert.equal(d('Mozilla/5.0 (X11; CrOS x86_64 15917.71.0) AppleWebKit/537.36 Chrome/127.0 Safari/537.36'), 'computer/ChromeOS/browser');
// No page address here (as in a test or a build tool): counting is off and nothing throws.
let called = 0; const real = globalThis.fetch; globalThis.fetch = () => { called++; return Promise.reject(new Error('no')); };
track('start', { g: 'ducks', n: 4 }); const f = flags(() => {});
await new Promise(r => setTimeout(r, 1700));
assert.equal(called, 0, 'nothing sent'); assert.ok(Array.isArray(f.off)); globalThis.fetch = real;
console.log('track ok');
