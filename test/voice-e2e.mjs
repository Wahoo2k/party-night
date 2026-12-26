// Recorded narrator: with clips available the TV plays them sentence by sentence and never uses the browser voice;
// sentences with a player's name are skipped; with no clips at all the narrator is silent.
import { chromium, CHROME } from '../tools/pw.mjs';
import { pickGame } from './_setup.mjs';
import fs from 'node:fs';
const rows = fs.readFileSync('audio/record-list.csv', 'utf8').split('\n').slice(1).filter(Boolean).map(l => { const m = l.match(/^([^,]+),([^,]+),([^,]*),([^,]*),"(.*)"$/); return m && { id: m[1], voice: m[2], game: m[3], text: m[5].replace(/""/g, '"') }; }).filter(Boolean);
const b = await chromium.launch({ executablePath: CHROME });
const errors = []; const ok = (c, m) => { if (!c) errors.push(m); };
async function run(have, gameId) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route('**/audio/manifest.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ have, sfx: [] }) }));
  await ctx.addInitScript(() => {
    window.__clips = []; window.__tts = 0;
    // The sound engine plays clips itself; without one the narrator uses Audio, which this test can listen to.
    window.AudioContext = window.webkitAudioContext = undefined;
    window.Audio = function (src) { window.__clips.push(src); const a = { play() { setTimeout(() => a.onended?.(), 30); return Promise.resolve(); }, pause() {} }; return a; };
    try { const sp = window.speechSynthesis; const orig = sp.speak.bind(sp); sp.speak = u => { window.__tts++; }; } catch {}
  });
  const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push(e.message));
  await tv.goto((process.env.BASE || 'http://localhost:8765/') + 'tv.html?local=1'); await tv.waitForSelector('.code');
  for (let i = 0; i < 5; i++) await tv.click('[data-host=addbot]');
  await pickGame(tv, gameId);   // its row can sit below the screen, where a mouse click can't reach it
  await tv.click('[data-host=start]');
  await tv.waitForTimeout(9000);
  // Sound effects and music are Audio too (the logo sting since 30 Nov): only the narrator's clips are counted here.
  const r = await tv.evaluate(() => ({ clips: window.__clips.filter(c => !/\/(sfx|music)\//.test(c)), tts: window.__tts }));
  await ctx.close(); return r;
}
const all = rows.map(r => r.id);
const a = await run(all, 'potato');
const texts = a.clips.map(c => rows.find(r => c.endsWith(r.id + '.mp3'))?.text);
ok(a.clips.length >= 2, 'clips played: ' + JSON.stringify(texts));
ok(a.tts === 0, 'browser voice must stay silent when recordings exist, spoke ' + a.tts);
ok(texts.every(t => t && !/Bot /.test(t)), 'no clip carries a player name: ' + JSON.stringify(texts));
ok(texts.some(t => /^Name /.test(t)), 'the category is voiced: ' + JSON.stringify(texts));
const n = await run(all, 'werewolf');
ok(n.clips.length && n.clips.every(c => rows.find(r => c.endsWith(r.id + '.mp3'))?.voice === 'night'), 'night games use the night narrator clips');
const z = await run([], 'potato');
ok(z.clips.length === 0 && z.tts === 0, 'with nothing recorded the narrator is silent, never the browser voice: ' + JSON.stringify(z));
// Start pressed while the host is still on the ready screen's line (Tom, 25 Dec, Hue Knew?): he finishes his sentence, drops
// the rest of that line, and the game's welcome follows; no clip is ever stopped partway.
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route('**/audio/manifest.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ have: all, sfx: [] }) }));
  await ctx.addInitScript(() => {
    window.__log = []; window.AudioContext = window.webkitAudioContext = undefined;
    window.Audio = function (src) { let t = 0; const v = /\/voice\//.test(src), log = k => v && window.__log.push([k, src.match(/([^/]+)\.mp3/)?.[1]]); const a = { play() { log('play'); t = setTimeout(() => { t = 0; log('end'); a.onended?.(); }, 2600); return Promise.resolve(); }, pause() { if (t) log('cut'); clearTimeout(t); t = 0; } }; return a; };
  });
  const base = process.env.BASE || 'http://localhost:8765/';
  const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push(e.message));
  await tv.goto(base + 'tv.html?local=1&intro=1'); await tv.waitForSelector('.gcard');
  await tv.click('[data-host=addbot]'); await tv.click('[data-host=addbot]');
  const code = await tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).code);
  const p = await ctx.newPage(); await p.goto(base + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', 'Ann'); await p.click('#join'); await p.waitForSelector("text=You're in");
  await tv.bringToFront(); await pickGame(tv, 'shade'); await tv.click('[data-host=start]');
  const said = async () => (await tv.evaluate(() => window.__log)).map(([k, id]) => [k, rows.find(r => r.id === id)?.text]);
  await tv.waitForFunction(() => window.__log.length && document.querySelector('.intro'), null, { timeout: 20000 });
  await tv.waitForTimeout(300); await tv.click('.intro [data-host=start]'); await tv.waitForTimeout(16000);
  const log = await said(), played = log.filter(x => x[0] === 'play').map(x => x[1]);
  ok(!log.some(x => x[0] === 'cut'), 'the host is cut off mid-sentence at the start: ' + JSON.stringify(log));
  ok(played[0] === 'Mix the color as close as you can.' && /^Welcome to Hue Knew/.test(played[1]) && played.length >= 4, 'his sentence, then the whole welcome: ' + JSON.stringify(played));
  await ctx.close();
}
console.log(errors.length ? 'FAIL\n' + errors.join('\n') : 'ok voice-e2e ' + JSON.stringify(texts)); await b.close(); process.exit(errors.length ? 1 : 0);
