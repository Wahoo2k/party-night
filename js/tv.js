// TV / host page: owns the room, the player list and the game state.
import { boxV } from './boxv.js';
import { AUDIO } from './media.js';
import { SLANG, isSixSeven } from './slang.js';
import { QUESTIONS as SURVEY_QS } from './games/crowd-bank.js';
import { GAMES, COMING_SOON, SHELVES, LATER_SHELVES, NIGHTS, FOR_TWO, NO_TV } from './games/index.js';
import { hiddenHere } from './packs.js';
import { openRoom } from './net.js';
import { tvLines } from './lanes.js';
import { LANES } from './config.js';
import { SHOP, locked, canTry, markTried, ownedGames, refreshOwn, owned, accountUrl, tooMany, isPaid, useCode, IN_APP, PARTY_FN, PARTY_KEY, tvId, TICKET_MODE, ticketFor, ticketReady, ticketMissing } from './own.js';
import { ON_SALE as PACKS, LAUNCH_PACKS, PRICES, packOf, FREE, saleDay, packState, PASS_ON_SALE } from './packs.js';
import { track, watchErrors, flags, markTeam } from './track.js';
import { setVoiceRate, captions, vol, setVol } from './ui.js';
import { smooth, watchFrames, nextMode } from './smooth.js';
import { startMeter, model } from './fpsmeter.js';
import { HOLIDAY } from './season.js';
import { esc, burnTick, store, DEMO, newCode, say, sayLow, hushVoice, endSentence, voiceContext, fitScreen, stageFit, keepFitted, voice, voices, voiceBusy, enableDpad, autofocus, drawScene, titleCard, confetti, clawMarks } from './ui.js';
import { art, thumb, wideArt } from './art.js';
import { REMIND } from './games/guide.js';
import { SAMPLES } from './games/samples.js';
import { SPOT_GAP } from './reveal.js';
import { buildReel, warmReel } from './reel.js';
import { SPOT_MOVES } from './knock.js';
import { warmTheme, warmSounds, play, sfx, startAmbient, stopAmbient, startBed, stopBed, stopBedOnly, gameMusic, endMusic, stopTheme, hasTheme, startLoop, stopLoop, quiet, onAudioReady, relevel, holdMusic, loadClip, playClipAt, engineOn, hasSound, preload } from './sfx.js';
import { newKeys, cleanPub, samePub, sharedKey, seal, unseal } from './secure.js';
import { cleanAct, textsIn, maskView, maskLine } from './content.js';
import { settleName, cleanName, isRude, uniqueName, funName, MAX_NAME } from './names.js';
import { tap } from './tap.js';
import { avatarUrl, colorOf, nameOf, SPECIAL_COUNT } from './avatars.js';
import { REACTIONS, isReaction, reactPic, reactClass, warmReactions } from './reactions.js';
import { quip } from './quips.js';
import { setAlone } from './games/say.js';
import { TW_ICON, TWIST_GAMES, twHow } from './twists.js';
import { momentOf, SHARE_GAMES } from './moments.js';
import { newStats, bump, noteTwist, noteRound, pickAwards, hatsFor } from './extras.js';
import { calloutPlan, calloutBox } from './callouts.js';
import { fitWords, refitLate } from './fitwords.js';
import { remember, redraw, swapNodes } from './keepdom.js';
import { loadBots, botView } from './games/bot-brain.js';
import { absentWait } from './absent.js';
import { takeFx } from './fxgate.js';
import { replayClass, coinBurst, coinsFrom, hypeAdd, PRIZE_HATS, PRIZE_NAMES, POSES, fireworks, discoBall, balloons, spotlight, celebrate } from './fx.js';
const fxPlay = n => sfx.on && play(n);
window.__ccUp = true;   // the code linked and started (the page's reload-once guard checks this)

// A game with two lengths on one card: the join screen switches between them. None now (Werewolf's Quick Night was
// removed, Tom 8 Dec).
const GAME_MODES = {};
const app = document.getElementById('app');
refitLate(app);
const statusEl = document.getElementById('status');
keepFitted(app);
// Host buttons on the TV fade away after a few seconds without a key press or mouse move, so the screen shows only the game.
// 17 Dec (Tom's photo: two menu tiles outlined at once): a resting pointer (the TV app's, or a mouse left still) kept
// the tile under it in its hover look while the remote moved the focus elsewhere. While the remote is in use the page
// ignores the pointer (body.byremote), so only the focused tile is outlined; a real pointer move gives it back.
addEventListener('keydown', e => { if (/^Arrow|^Enter$|^ $/.test(e.key)) document.body.classList.add('byremote'); }, true);
addEventListener('pointermove', e => { if (e.movementX || e.movementY) document.body.classList.remove('byremote'); }, { passive: true });
addEventListener('pointerdown', () => document.body.classList.remove('byremote'), { passive: true });
{ let qt = 0; const wake = () => { document.body.classList.remove('quiet'); clearTimeout(qt); qt = setTimeout(() => document.body.classList.add('quiet'), 5000); }; ['keydown', 'pointermove', 'pointerdown'].forEach(e => addEventListener(e, wake, { passive: true })); wake(); }
drawScene(document.getElementById('sky'));
// A phone that opens the TV page (usually from "Play free" on the website) gets a choice first: the TV page is built
// for a big screen and is cramped on a phone held upright. Tablets, TVs, the website demo and phone hosting skip this.
{
  const qs = new URLSearchParams(location.search);
  const phoneish = matchMedia('(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-height: 500px) and (max-width: 950px)').matches;
  let seen = false; try { seen = sessionStorage.getItem('cc-phone-tv') === '1'; } catch {}
  if (phoneish && !seen && !qs.has('phonehost') && !qs.has('demo') && !qs.has('local') && parent === window) {
    const d = document.createElement('div'); d.className = 'phonegate';
    d.innerHTML = `<div class="pgcard"><img src="art/couch.svg" alt="" width="72" height="46"><h2>This is the TV page</h2>
      <p>It goes on the big screen everyone can see. On a phone you probably want one of these:</p>
      <a class="btn" href="play.html">🎮 Join a game</a>
      <a class="btn ghost" href="play.html?host=1">📱 Host from this phone (no TV)</a>
      <a class="btn ghost" href="site/tv-setup.html">📺 How to put it on the TV</a>
      <button class="linkbtn" data-pgok>Use this phone as the screen anyway (turn it sideways)</button></div>`;
    document.body.append(d);
    d.querySelector('[data-pgok]').onclick = () => { try { sessionStorage.setItem('cc-phone-tv', '1'); } catch {} d.remove(); };
  }
}
enableDpad();

// Saved so a TV refresh doesn't lose the game.
let host = store.get('pg-host') || { code: newCode(), players: [], gameId: 'funny', state: null };
// Tonight's standings are for tonight (Tom, 6 Dec: "automatically reset the leader board after a while. Mine was from
// yesterday"). Six hours after the last game that counted, the next night starts from nothing. Never during a game.
const NIGHT_GAP = 6 * 3600e3;
function freshNight() {
  const t = host.tally; if (!t || host.state) return false;
  if (!t.at) t.at = host.at || Date.now();   // a table saved before this existed: dated by the TV's last save
  if (Date.now() - t.at < NIGHT_GAP) return false;
  host.tally = null; return true;
}
freshNight();
// Hosting from a phone with no TV: a new game night always gets a new, empty room.
if (/[?&]phonehost\b/.test(location.search) && /[?&]newroom\b/.test(location.search)) host = { code: newCode(), players: [], gameId: 'fib', state: null, settings: host.settings };
// A room left over from another day starts fresh: new code, empty seats, same settings.
if (host.at && Date.now() - host.at > 12 * 3600 * 1000) host = { ...host, code: newCode(), players: [], audience: [], state: null, queue: [], night: null, hats: null, fans: {}, screen: 'menu', paused: 0 };
// A TV saved in the middle of a game that has since been shelved (Pie Panic, 22 Dec) opens to the menu.
if (!GAMES[host.gameId]) host = { ...host, gameId: 'funny', state: null, intro: null, queue: [], night: null, screen: 'menu', paused: 0 };
host.audience = host.audience || [];
host.settings = { relaxed: false, howto: true, kids: false, music: true, ...(host.settings || {}) };
host.hidden = host.hidden || [];
let recentTexts = [], typedNow = false;   // typedNow: someone typed an answer in this game (shows "Hide an answer")
let vetoOpen = false;
// _listen: the host is still giving the opening directions and the game's clock waits (Pattern Parrot holds its pattern).
// While a title card covers the screen the game's clock has been pushed back by the card's length; the clock on show
// stays at the phase's own time until the card clears (Tom, 10 Dec: Fill in the Funny's 1:50 showed as 1:53).
let coverUntil = 0;
// A game's own round intro in place of the shared one (16 Dec): Tile Trail's letters drop into a new grid.
const ROUND_CLIP = { grid: 'newgrid' };
// Round breaks in the longer games (17 Dec, on trial): the same round intro, played over that game's own painted scene.
const RB_GAMES = ['pindrop', 'shade', 'quick', 'potato', 'charades', 'whosaid', 'trivia', 'faker', 'rebus', 'bluff', 'fib', 'sketch', 'crowd', 'funny', 'sound', 'control', 'agents', 'crew', 'meld', 'split', 'estimate'];
RB_GAMES.forEach(id => (ROUND_CLIP[id] = 'rb-' + id));
// New-style round breaks (19 Dec): the game's title scene with a plaque for the round's words, at the top or beside the
// fun. RB_AT: the plaque's middle in % of the picture, and its size (the same places as RB_AT in tools/clips/titles.py).
const RB_OWN = ['hunt', 'copycat', 'memory', 'rps', 'sound', 'thinice'];
const RB_AT = { straight: [50, 82, .85], charades: [29.2, 25.9, .85], tower: [29.2, 25.9, .85], cookiejar: [67.7, 27.8, .85], caption: [71.4, 25.9, .85], monster: [69.3, 25.9, .85], wordhunt: [50, 31.5, 1] };
RB_OWN.forEach(id => (ROUND_CLIP[id] = 'rb-' + id));
// Signs between rounds (19 Dec, Tom: "Just do them all"): a sign in the game's own material drops into the game's place, or
// comes up from below where the top of the scene is the good part (RB_LOW, the same list as LOW in tools/clips/podium.py).
const RB_SIGN = ['medals', 'bumpoff', 'lob', 'groan', 'bridge', 'agents', 'alibi', 'auction', 'bluff', 'bluffcards', 'bowl', 'bracket', 'charades', 'clock', 'control', 'cookiejar', 'copycat', 'crew', 'crowd', 'dares', 'dash', 'debate', 'deepcut', 'describe', 'ducks', 'estimate', 'fairpoint', 'faker', 'fib', 'freeze', 'funny', 'gold', 'grid', 'haunted', 'hide', 'hunt', 'imposter', 'knockout', 'letters', 'lineup', 'meld', 'memory', 'monster', 'mystery', 'pindrop', 'potato', 'quick', 'rebus', 'rps', 'shade', 'sketch', 'sound', 'spin', 'split', 'story', 'straight', 'thinice', 'tower', 'trivia', 'werewolf', 'whosaid', 'wordhunt'], RB_LOW = new Set('lob bridge werewolf fairpoint trivia bracket mystery clock potato monster straight cookiejar rebus haunted quick split debate faker tower auction bowl fib lineup sketch spin control ducks freeze copycat hide imposter charades describe pindrop estimate knockout gold'.split(' '));
RB_SIGN.forEach(id => (ROUND_CLIP[id] = 'rb-' + id));
// Games that play over their own looping backdrop clip instead of their painted background (admin TVs, on trial).
const GAME_BG = { bracket: 'arena', grid: 'tiles', bluff: 'noir' };
// …paused (still showing its frame) while a step of the game plays clips of its own: Nice Try's stamps.
const BG_REST = { bluff: ['reveal'] };
// Rendered clips on trial (momentClip, loungeBg, roundWipe below): declared early because render() checks them.
// Crowd shouts (Tom, 20 Dec): a layered crowd calls out a game's big verdict word (A LIE!, BUSTED!, GUILTY!) as its stamp
// lands. Recorded voices only (audio/CROWD.json, tools/crowdmix.py), one moment per game, never at someone knocked out.
// On trial: admin-linked screens (and ?clips) only until Tom has heard them on the TV. A cue or cueEvent names one with
// `shout` and when, in ms from now, with `shoutAt`; a stamp that lands on a reveal beat carries data-shout instead.
const SHOUTS = { bluff: ['crowd-lie', 'crowd-nicetry'], straight: ['crowd-busted'], bluffcards: ['crowd-liar'], fib: ['crowd-fib'], alibi: ['crowd-guilty', 'crowd-notguilty'], cookiejar: ['crowd-guilty', 'crowd-innocent'], fairpoint: ['crowd-fairpoint'], faker: ['crowd-oddone'], bingo: ['crowd-bingo'] };
// A game's own timed moment (Stone Face's bust card) asks for one with a cc-shout event: { name, at }.
document.addEventListener('cc-shout', e => shout(e.detail?.name, e.detail?.at || 0));
let lastShout = { name: '', at: 0 };
function shout(name, at = 0) {
  if (!sfx.on || !trialOn() || !hasSound(name)) return;
  const due = Date.now() + Math.max(0, at); if (lastShout.name === name && Math.abs(due - lastShout.at) < 900) return;   // two winners' stamps at once: one shout
  lastShout = { name, at: due };
  const id = host.gameId; setTimeout(() => { if (host.gameId === id && host.state) play(name, { loud: true, wait: 1500 }); }, Math.max(0, at));
}
// The new look (24 Dec, Tom: "Turn on"): the rendered scenes, titles, clips, winners' stages and highlight reels are for every TV.
// Set LOOK_OUT to false to put customers back on the drawn look. A customer who picks Less motion, or Smooth mode "Always",
// keeps the drawn look. The website demo shows the new look too (it shows what a buyer gets). ?oldlook shows the drawn look on any screen that isn't admin-linked.
// Still admin-linked screens only, until Tom has judged them: the crowd shouts and the rendered wipes between rounds (trialOn).
const LOOK_OUT = true;
// Out You Go's trapdoors are on the attorney list (22 Dec): customers keep its drawn look, and no reel, until that is settled.
const LOOK_HOLD = new Set(['knockout']);
const lookOut = () => LOOK_OUT && !LOOK_HOLD.has(host?.gameId) && !tq.has('oldlook') && smooth.mode !== 'on' && !host?.settings?.calm && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const trialOn = () => (owned().admin || tq.has('clips')) && clipsOn();
const celebOn = () => (owned().admin || tq.has('celeb') || lookOut()) && !tq.has('noceleb');
const clipsOn = () => (owned().admin || tq.has('clips') || lookOut()) && !tq.has('noclips') && !document.body.classList.contains('calm') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
let momEl = null;
let lounge = null;
let fxEl = null;
const wipe = { el: null, hold: 0, ready: false, at: 0, game: '', from: '' };
const viewNow = () => Math.max(Date.now(), coverUntil);
const tvView = () => { const v = maskView(game().tvView(host.state, viewNow()), host.hidden); if (openHold && v && typeof v === 'object') v._listen = true; return v; };
let room = null;
let lines = null;   // private lines, one per phone (js/lanes.js); null while the switch is off
const linesOn = () => host.settings.lanes ?? (LANES || tq.has('lanes'));
const toPhone = (pid, msg) => { if (!lines?.send(pid, msg)) room?.send(msg); };
let lastSent = {};
const sentN = {};   // the number of the last screen sent to each phone: it says that number when it checks in
// The TV's key pair for private messages (kept across refreshes and new rooms).
let hostKeys = store.get('pg-host-keys');
if (!hostKeys) newKeys().then(k => { hostKeys = k; if (k) store.set('pg-host-keys', k); sendViews(true); if (k && SHOP && TICKET_MODE !== 'off') refreshOwn(); }).catch(() => {});
const sendQ = {};
const lastActN = {};
let viewSeq = Date.now();
let lastPhase = '';

// New versions arrive by themselves whenever no game is running (the menu, choosing a game, waiting for players), not
// only on the menu (Tom, 30 Nov: he had to quit the TV app to get changes). Never mid-game or during the podium.
// Not while someone is using the menu (Tom, 5 Dec: the menu sometimes reloaded, music starting over): the remote has
// to have been left alone for 10 minutes.
let lastTouch = Date.now();
['keydown', 'pointerdown', 'wheel'].forEach(t => addEventListener(t, () => (lastTouch = Date.now()), { passive: true, capture: true }));
const restful = () => Date.now() - lastTouch > 600000;
const freshMod = import('./fresh.js');
let verState = {};   // Settings → Version (below)
freshMod.then(m => m.watchFresh(() => restful() && (!!document.querySelector('.hub') || (!host.state && !host.intro && !walk.on && !document.querySelector('.ceremony'))))).catch(() => {});
const game = () => GAMES[host.gameId];
// A host line for a moment, in the right voice for the game on screen (kids' games get the gentle set).
const hostLine = m => quip(m, { game: host.gameId, kids: !!host.settings.kids || !!game()?.meta.kids });
// Banter: an optional host line that never interrupts the game's own narration.
const banter = (m, chance = 1) => { if (host.settings.banter !== false && !host.paused && Math.random() < chance) sayLow(hostLine(m)); };
let saidLead = false, lastInput = Date.now(), lastIdle = 0;
['keydown', 'pointerdown'].forEach(e => addEventListener(e, () => (lastInput = Date.now()), { passive: true }));
const save = () => { host.at = Date.now(); store.set('pg-host', host); };
setInterval(() => { if (freshNight()) { save(); render(); } }, 60000);   // a TV left on overnight
const joinUrl = () => {
  const u = new URL('play.html', location.href);
  u.search = '';
  u.searchParams.set('code', host.code);
  if (new URLSearchParams(location.search).has('local')) u.searchParams.set('local', '1');
  return u.toString();
};

// Every player gets a village character and a color that follow them through every game.
// Player characters: twenty clay figures and a dozen odd ones (a devil, a werewolf…) from js/avatars.js. New players
// are given a plain figure; the odd ones are there to be picked on the phone. A face is ['~<number>', its color]; older rooms may still
// hold an emoji or symbol in the first slot, which is shown as text.
const PLAIN = 20, FACES = [...Array.from({ length: PLAIN }, (_, i) => i), ...Array.from({ length: SPECIAL_COUNT }, (_, k) => 1000 + k)].map(n => ['~' + n, colorOf(n)]);
// A face the player drew on their phone (Tom, 30 Nov): ['✏️', color, path], the path in a 100×100 box.
const DRAW_OK = /^[ML0-9 .,-]{4,3000}$/;
const drawnFace = d => DRAW_OK.test(d) ? `<svg class="av dface" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff4e0"/><path d="${d}" fill="none" stroke="#14123a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>` : '🙂';
const avNum = f => (typeof f?.[0] === 'string' && f[0][0] === '~' ? +f[0].slice(1) : null);
// How a character feels right now, by player name: { m: mood, until, at, how: 'avpop' (swells large) or 'avhop' (a small jump) }.
const moods = {}, feelT = {};
// A character shows a feeling for a moment: points won or lost, a turn starting, an answer locked in, a wave.
// A character twirls all the way round (wins, streaks, the podium, and now and then for no reason at all).
function twirl(name) {
  document.querySelectorAll('[data-who]').forEach(i => { if (i.dataset.who !== name) return; replayClass(i, 'avspin'); setTimeout(() => i.classList.remove('avspin'), 1100); });
}
// Every few seconds someone on screen does a little turn, so the room never looks frozen; each character sways out of
// step with the others (--k3).
setInterval(() => {
  const all = [...document.querySelectorAll('[data-who]')].filter(i => i.offsetParent);
  all.forEach((i, k) => { if (!i.style.getPropertyValue('--k3')) i.style.setProperty('--k3', String(k % 5)); });
  document.body.classList.toggle('crowd', all.length > 10);   // lots of characters on screen: they stand still between twirls (2 Dec, lag with many players)
  if (all.length && Math.random() < 0.5 && !(matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'))) twirl(all[Math.floor(Math.random() * all.length)].dataset.who);
}, 7000);
// The whole row reacts as a result's points land (22 Dec, from the other party games Tom looked at: their characters are
// big and answer every result; ours were small and still). Whoever scored leaps up, whoever lost points droops, and so
// does anyone left out when at least half the room scored. A game's own moment (MOMENTS) wins over this.
function roomReacts(cur, dOf) {
  if (!REVEALISH.test(host.state?.phase || '') || game().meta.teams) return;
  const up = cur.filter(c => dOf(c) > 0).length, best = Math.max(...cur.map(dOf));
  cur.forEach((c, i) => {
    const d = dOf(c), m = d > 0 ? (d === best && up > 1 && up < cur.length ? 'wow' : 'happy') : d < 0 || (up * 2 >= cur.length && up) ? 'sad' : '';
    if (!m || (moods[c.name]?.how === 'avpop' && Date.now() - moods[c.name].at < 1500)) return;
    setTimeout(() => feel(c.name, m, 5200, m === 'sad' ? 'avdroop' : 'avleap'), Math.min(i, 8) * 70);
  });
}
// Two teams: the team whose number moved leaps, the other droops at a result (after the last beat, when the points land).
let teamWas = { game: '', s: [] };
function teamsReact(v) {
  const ts = v?.teams; if (!Array.isArray(ts) || ts.length !== 2 || !ts[0]?.members || v.phase === 'over') return;
  const now = ts.map(t => (typeof t.score === 'number' ? t.score : typeof t.left === 'number' ? -t.left : 0)), was = teamWas;
  teamWas = { game: host.gameId, s: now }; if (was.game !== host.gameId) return;
  const d = now.map((n, i) => n - was.s[i]), best = Math.max(...d); if (best <= 0) return;
  setTimeout(() => ts.forEach((t, i) => { const m = d[i] === best ? 'happy' : d[i] > 0 || !RESULTISH.test(v.phase) ? '' : 'sad'; if (m) [t.captain, ...t.members].filter(Boolean).forEach(n => feel(n, m, 5200, m === 'sad' ? 'avdroop' : 'avleap')); }), Math.max(0, beats.last - Date.now()) + 150);
}
function feel(name, m, ms = 2000, how = 'avhop') {
  const now = Date.now(), f = [...host.players, ...host.audience].find(p => p.name === name)?.face;
  moods[name] = { m, until: now + ms, at: now, how };
  if (how === 'avpop' && host.state) charSound(name, 300);
  if (avNum(f) === null) return;
  const paint = () => document.querySelectorAll('[data-who]').forEach(i => {
    if (i.dataset.who !== name) return;
    const img = i.querySelector('img.av'), live = moods[name].until > Date.now(); if (!img) return;
    const src = avatarUrl(avNum(f), live ? moods[name].m : 'neutral'); if (img.getAttribute('src') !== src) img.src = src;   // the same picture again made the box load and draw it again
    // A face still waiting for its own entrance (a picker slamming onto a reveal card later) keeps that entrance: a hop
    // here cleared its delay and showed it before its card's turn (Tom's flag 149, 13 Dec: Nice Try's small cards
    // showed who was fooled before the big reveal). It only changes expression.
    if (i.classList.contains('fa-slam')) return;
    i.classList.remove('avpop', 'avhop', 'avleap', 'avdroop');
    if (live) replayClass(i, moods[name].how);
  });
  paint(); clearTimeout(feelT[name]); feelT[name] = setTimeout(paint, ms + 20);
}
// Moments that belong to one game: robbed in Nugget Hunt, a time missed in Inner Clock, voted out in Werewolf…
// Each entry reads the game's TV view and returns [name, mood, big?] rows; a row plays once, just after the result
// has landed (so it wins over the plain "gained points" smile).
const MOMENTS = {
  gold: v => v.phase === 'reveal' && v.settled && v.events.flatMap(e => (e.kind === 'jackpot' ? [[e.name, 'wow', 1]] : e.kind === 'hole' ? [[e.name, 'sad', 1]] : e.kind === 'steal' ? [[e.name, 'happy', 1], [e.target, 'sad', 1]] : e.kind === 'swap' ? [[e.name, 'happy', 1], [e.target, 'wow', 1]] : [])),
  auction: v => v.phase === 'sold' && v.to && [[v.to, 'wow', 1]],
  fib: v => v.phase === 'reveal' && v.settled && [...[...v.yes, ...v.no].filter(p => p.got && p.streak >= 3).map(p => [p.name, 'wow', 1]), ...[...v.yes, ...v.no].filter(p => p.broke).map(p => [p.name, 'sad', 0])],   // a streak of 3+ broken: they slump (review 7 Dec)
  clock: v => v.phase === 'result' && v.settled && v.rows.flatMap(r => (r.spot ? [[r.name, 'wow', 1]] : r.off === null ? [[r.name, 'sad', 0]] : [])),
  dash: v => v.phase === 'result' && v.settled && [...v.rows.slice(0, 1).map(r => [r.name, 'wow', 1]), ...v.missed.map(n => [n, 'sad', 0])],
  potato: v => v.lanes ? (b => b.length && b)(v.lanes.filter(L => L.phase === 'boom' && L.out).map(L => [L.out.name, 'sad', 1])) : v.phase === 'boom' && v.out && [[v.out.name, 'sad', 1]],
  werewolf: v => (v.phase === 'day' || v.phase === 'verdict') && v.reveal?.name && [[v.reveal.name, 'sad', 1]],
  midnight: v => v.phase === 'over' && v.result?.out?.map(n => [n, 'sad', 1]),
  imposter: v => v.phase === 'guess' && v.imposterName && [[v.imposterName, 'wow', 1]],
  bluffcards: v => v.settled && v.steps?.length && v.steps.flatMap(st => st.lied ? [[st.name, 'sad', 1], ...st.by.map(n => [n, 'happy', 0])] : [[st.name, 'happy', 0], ...st.by.map(n => [n, 'sad', 1])]),
  blackjack: v => v.seats.flatMap(x => (x.done === 'bust' ? [[x.name, 'sad', 1]] : x.done === 'bj' ? [[x.name, 'wow', 1]] : [])),
  // 7 Dec review: these games had no moments, so their characters never reacted.
  bluff: v => v.phase === 'reveal' && v.items?.[v.current] && (it => (it.truth ? it.fooled.map(n => [n, 'happy', 0]) : it.fooled.length ? [...it.authors.map(n => [n, 'wow', 1]), ...it.fooled.map(n => [n, 'sad', 0])] : it.authors.map(n => [n, 'sad', 0])))(v.items[v.current]),
  hearts: v => (v.phase === 'trick' ? v.seats.filter(x => x.won).map(x => [x.name, 'wow', 0]) : v.phase === 'handEnd' && v.moon ? [[v.moon, 'wow', 1]] : []),
  gofish: v => v.phase === 'play' && v.last?.who ? (v.last.kind === 'set' ? [[v.last.who, 'wow', 1], ...(v.last.fished ? [] : [[v.last.from, 'sad', 0]])] : v.last.kind === 'got' ? [[v.last.who, 'happy', 0], [v.last.from, 'sad', 0]] : v.last.kind === 'lucky' ? [[v.last.who, 'wow', 0]] : [[v.last.who, 'sad', 0]]) : [],
  bingo: v => v.phase === 'roundEnd' && v.winners.map(n => [n, 'wow', 1]),   // 7 Dec review: a BINGO had no reaction
  thinice: v => v.phase === 'result' && v.settled && v.steps.flatMap(st => st.names.map(n => [n, st.cracked ? 'sad' : 'happy', 0])),
  rps: v => v.phase === 'result' && v.settled && (c => (c ? c.names.map(n => [n, 'happy', 0]) : []))(v.cols.filter(c => c.each && c.names.length).sort((a, b) => b.each - a.each)[0]),   // the throw that earned most
  grid: v => v.phase === 'result' && v.settled && v.rows?.length && [...(v.rows[0].pts > 0 ? [[v.rows[0].name, 'wow', 1]] : []), ...v.rows.filter(r => !r.pts).map(r => [r.name, 'sad', 0])],
  freeze: v => (v.phase === 'freeze' || v.phase === 'result' ? [...v.taps.slice(0, 3).map((n, i) => [n, i ? 'happy' : 'wow', i ? 0 : 1]), ...(v.phase === 'result' ? v.early.map(n => [n, 'sad', 0]) : [])] : v.phase === 'dance' ? v.early.map(n => [n, 'sad', 0]) : []),
  hunt: v => (v.phase === 'go' || v.phase === 'done') && v.found.map((n, i) => [n, i ? 'happy' : 'wow', i ? 0 : 1]),
  copycat: v => v.phase === 'result' && v.players.flatMap(p => (p.ok ? [[p.name, 'happy', 0]] : p.failed ? [[p.name, 'sad', p.hearts <= 0 ? 1 : 0]] : [])),
  memory: v => (v.phase === 'play' || v.phase === 'result') && (v.race || []).flatMap(p => (p.first ? [[p.name, 'wow', 1]] : p.done ? [[p.name, 'happy', 0]] : [])),
  quick: v => v.phase === 'reveal' && [...(v.kind === 'mlt' || v.kind === 'duel' ? (v.winners || []).map(i => [v.options[i], 'wow', 1]) : []), ...(v.reads || []).map(r => [r.name, r.right ? 'happy' : 'sad', 0])],
};
let momentSeen = { key: '', rows: new Set() };
function moments(v) {
  let rows; try { rows = (MOMENTS[host.gameId] || game().moments)?.(v); } catch { rows = null; }   // a newer game exports its own moments(v)
  const key = scoreKeyOf(host.state);
  if (momentSeen.key !== key) momentSeen = { key, rows: new Set() };
  // A row can say when (ms from the start of the result). Without a time it waits until the points show, so a face never
  // gives a result away early (26 Dec: Fair Point's winner beamed before the votes had landed).
  const held = Math.max(0, phoneHold - Date.now());
  for (const [name, mood, big, at] of rows || []) {
    const id = name + '|' + mood; if (!name || momentSeen.rows.has(id)) continue;
    momentSeen.rows.add(id);
    setTimeout(() => feel(name, mood, big ? 3000 : 1800, big ? 'avpop' : 'avhop'), 250 + (at === undefined ? held : coLeft() + at));
  }
}
// Voters fly up from their own place in the score row and land on what they voted for (Tom, 26 Dec, Fair Point: "easier to
// see who votes for what"). It starts when a voter's small face makes its entrance (voterFaces in js/reveal.js), or when the
// beat it belongs to lands (runBeats), so every game that shows who voted has it. A copy makes the trip above everything;
// the real face appears as it lands.
const FLY_MS = 620, flown = new WeakSet();
function flyVoter(el, wait = 0) {
  const who = el.dataset.face, b = document.body.classList;
  if (!who || !el.animate || flown.has(el) || b.contains('calm') || b.contains('lite') || b.contains('calling') || document.querySelector('.vspot')) return;
  const from = [...document.querySelectorAll('.stage > .scores [data-who]')].find(x => x.dataset.who === who)?.getBoundingClientRect(), box = el.parentElement, br = box.getBoundingClientRect();
  if (!from?.width || !el.offsetWidth || from.top < br.bottom) return;   // no score row below it: the plain drop plays
  flown.add(el);
  const hide = el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: wait + FLY_MS });
  setTimeout(() => {
    if (!el.isConnected) return;
    // Its resting place, measured with the entrance's own movement taken off.
    const anims = el.getAnimations().filter(a => a !== hide), m = new DOMMatrix(getComputedStyle(el).transform), r = el.getBoundingClientRect(), k = br.width / (box.offsetWidth || br.width), w = el.offsetWidth * k;
    const x = r.left + r.width / 2 - m.e * k, y = r.top + r.height / 2 - m.f * k, cs = getComputedStyle(el); anims.forEach(a => { try { a.finish(); } catch { /* endless */ } });
    const f = document.createElement('i'); f.className = 'sfmini vfly'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = el.innerHTML;
    f.style.cssText = `left:${x - w / 2}px;top:${y - w / 2}px;width:${w}px;background:${cs.background};overflow:${cs.overflow}`;
    document.body.appendChild(f);
    const dx = from.left + from.width / 2 - x, dy = from.top + from.height / 2 - y, s0 = Math.min(1.4, from.width / w);
    f.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${s0})`, easing: 'cubic-bezier(.3,.1,.3,1)' },
      { transform: `translate(${dx * .35}px,${dy * .45 - 30}px) scale(1.7) rotate(-8deg)`, offset: .5, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { transform: 'scale(.86)', offset: .88 }, { transform: 'none' }], { duration: FLY_MS, fill: 'both' });
    setTimeout(() => f.remove(), FLY_MS + 20);
  }, wait);
}
document.addEventListener('animationstart', e => { if (e.animationName === 'faslam' && e.target.dataset?.face && !e.target.closest('.beat-off')) flyVoter(e.target); });
// The odd characters each have a short sound of their own: when picked, when they swell for a big moment (not more
// than once in 40 seconds each), and for the leader on the standings screen.
const charSaid = {};
function charSound(name, delay = 0, force = false) {
  const f = [...host.players, ...host.audience].find(p => p.name === name)?.face, n = avNum(f), kind = n === null ? '' : nameOf(n) || 'p' + (((n % 20) + 20) % 20);   // the twelve odd ones have a name; the twenty plain ones go by number
  if (!kind || !sfx.on || (!force && Date.now() - (charSaid[name] || 0) < 40000)) return;
  charSaid[name] = Date.now(); setTimeout(() => play('char-' + kind), delay);
}
const REACT_MOOD = { '👏': 'happy', '😂': 'happy', '🔥': 'happy', '❤️': 'happy', '👋': 'happy', '😱': 'wow', '🍅': 'sad', '💩': 'sad', '🤮': 'sad', '💀': 'wow', '🤡': 'sad' };
const moodOf = name => (moods[name] && moods[name].until > Date.now() ? moods[name].m : 'neutral');
// Selfie characters (Tom, 1 Dec): a player can use a photo (or a cartoon of it) as their character. The picture lives
// only in this page's memory for tonight: never saved, never sent on to other phones, never in share pictures.
const photos = {};
const PHOTOS_ON = () => host.settings?.photos === true;   // off unless the host turns it on (Tom, 11 Dec: kids' privacy)
const faceHtml = (f, fallback = '🙂', mood = 'neutral') => { if (f?.[3]) return PHOTOS_ON() && photos[f[3]] ? `<img class="av photo" alt="" src="${photos[f[3]]}">` : fallback; if (typeof f?.[2] === 'string' && f[2]) return drawnFace(f[2]); const n = avNum(f); return n === null ? f?.[0] || fallback : `<img class="av" alt="" src="${avatarUrl(n, mood)}">`; };
function ensureFaces() {
  const everyone = [...host.players, ...host.audience];
  for (const p of everyone) {
    if (p.face?.[3] && !(PHOTOS_ON() && photos[p.face[3]])) p.face = null;   // a selfie from before a reload, or photos switched off
    if (p.face) continue;
    const used = new Set(everyone.map(x => x.face?.[0]));
    const want = FACES.find(f => f[0] === host.wantFace?.[p.pid] && !used.has(f[0]));
    if (want) { p.face = want; continue; }
    if (host.wantDraw?.[p.pid]) { p.face = ['✏️', colorOf(everyone.indexOf(p) % PLAIN), host.wantDraw[p.pid]]; continue; }
    p.face = FACES.slice(0, PLAIN).find(f => !used.has(f[0])) || FACES.find(f => !used.has(f[0])) || FACES[Math.floor(Math.random() * FACES.length)];
  }
}
// After a game draws its screen, put each player's character beside their name in the shared score, podium and roster parts.
// Between rounds: a short standings screen, so the race is felt all game and not only at the podium. It works for
// every game that keeps points: when a result has been shown and the game is about to move on, the standings come
// up first (at most about once a minute, only if the scores have changed, and never just before the podium).
// Rows start in the order from the last time it was shown, then slide to the new order.
// (?standgap=<seconds> sets the wait; the ?local=1 test mode shows none unless it is given, so tests run undisturbed.)
const sq = new URLSearchParams(location.search), STAND_GAP = (+sq.get('standgap') || (sq.has('local') ? 1e9 : 70)) * 1000, STAND_MS = 5000;
let stand = { game: '', at: 0, order: [], scores: {}, el: null, timer: 0 };
// Hearts is won by the lowest score (meta.lowWins): its final count-up, the places on phones and the photo finish all
// read upside down before (play-through, 5 Dec: the winner's phone said "4th of 4").
const lowWins = () => !!game().meta.lowWins;
// Games that end on their own result with no podium, no places and no single winner (meta.ownEnd): first built for a
// whole-room team game, removed 11 Dec. Category Crasher plays
// several rounds and ends on the podium since 8 Dec (C046).
const ownEnd = () => !!game().meta.ownEnd;
// Games that end on the team podium: the games where players pick sides, and any that plays in teams without it (meta.teamEnd).
const teamEnd = () => !!game().meta.teams || !!game().meta.teamEnd;
const ahead = (a, b) => (lowWins() ? a < b : a > b);   // is score a better than score b?
// A final table, best first (review 7 Dec: night points, podium places and the dunce cap went by list position, so tied
// players got different points and an unordered list crowned whoever came first). A game's own list stays as it is
// when it is already in order. placeOf: tied players share a place, the next place is skipped (1, 2, 2, 4).
const NUMK = ['score', 'chips', 'hearts', 'books', 'burns'];
const numOf = p => { const k = NUMK.find(x => typeof p?.[x] === 'number'); return k ? p[k] : null; };
function bestFirst(list) {
  if (!list || list.length < 2 || list.some(p => numOf(p) === null)) return list;
  const n = list.map(numOf);
  return n.every((x, i) => !i || !ahead(x, n[i - 1])) ? list : [...list].sort((a, b) => (lowWins() ? numOf(a) - numOf(b) : numOf(b) - numOf(a)));
}
const placeOf = (list, i) => { const x = numOf(list[i]); return x === null ? i + 1 : list.filter(p => ahead(numOf(p), x)).length + 1; };
const sortedStand = () => { const l = standList(); return l ? [...l].sort((a, b) => (lowWins() ? a.score - b.score : b.score - a.score)) : null; };
// The podium's three. The third step stays empty when third place has nothing (Tom, 23 Dec: a small room put somebody on it with 0),
// unless they are level with second.
const podTop = list => { const n = list.map(numOf); return list.slice(0, list.length > 2 && !lowWins() && n[2] === 0 && n[1] !== 0 ? 2 : 3); };
// The final order for the podium and the end screen. Games with no score chips along the bottom (the card tables:
// Blackjack, Go Fish) ended with no podium at all (play-through, 5 Dec); they use the game's own ranking.
const endList = () => {
  if (!host.state) return null;
  let sc; try { sc = game().tvView(host.state, Date.now()).scores; } catch { sc = null; }
  // The game's own order first (Hearts ranks lowest first; sorting by points put its loser on top of the end screen).
  if (!Array.isArray(sc) || sc.length < 2 || !sc[0]?.name || game().meta.teams) return sortedStand();
  const out = sc.map(p => { const k = ['score', 'chips', 'hearts', 'books'].find(x => typeof p[x] === 'number'); return { name: p.name, score: k ? p[k] : 0, label: typeof p.label === 'string' ? p.label : k ? p[k].toLocaleString() : '' }; });
  const up = out.every((r, i) => !i || r.score >= out[i - 1].score), down = out.every((r, i) => !i || r.score <= out[i - 1].score);
  return up || down ? out : out.sort((a, b) => b.score - a.score);   // a list in no order at all is sorted, best first
};
let preOver = {};
// "Final scores": everyone's score counts up from where it stood before the last move to where it ended. Returns how
// long it runs (0 when nothing changed at the very end).
// The end screen comes back (under the ceremony) once the last moment and the final count have both left the TV.
function endUnwait() {
  if (host.state?.phase === 'over' && document.querySelector('.finalcount, .ceremony.endbeat')) return setTimeout(endUnwait, 150);
  setTimeout(() => document.body.classList.remove('endwait'), host.state?.phase === 'over' ? 300 : 0);
}
function finalCount() {
  const list = ownEnd() ? null : sortedStand(); if (!list || list.length < 2) return 0;
  const rows = list.slice(0, 21).map(r => ({ ...r, from: preOver[r.name] ?? r.score }));   // three columns of seven is what fits
  if (rows.every(r => r.from === r.score)) return 0;
  const faceOf = n => host.players.find(p => p.name === n)?.face;
  // A full room doesn't fit in one column (play-through, 6 Dec: ten players ran off the top and bottom): two or three columns, read downwards.
  const cols = rows.length > 12 ? 3 : rows.length > 6 ? 2 : 1;
  const el = document.createElement('div'); el.className = 'finalcount' + (cols > 1 ? ' many' : ''); el.style.setProperty('--fcn', Math.ceil(rows.length / cols)); el.style.setProperty('--fcc', cols);
  if (worldOn()) { el.classList.add('inplace'); el.style.background = `linear-gradient(#05071ab8,#05071a99 45%,#05071ae0),url(${worldArt()}) center/cover`; }
  // In a lowest-wins game (Hearts) points gained are bad news: red and a sad face (review 7 Dec: "+24" showed teal and happy).
  el.innerHTML = `<h2>Final scores</h2><div class="fcrows">${rows.map(r => { const f = faceOf(r.name), d = r.score - r.from, good = lowWins() ? d < 0 : d > 0; return `<div class="fcrow ${d ? 'moved' : ''}"><i style="--pc:${f?.[1] || '#232a5c'}">${faceHtml(f, '🙂', d ? (good ? 'wow' : 'sad') : 'happy')}</i><b>${esc(r.name)}</b><span data-from="${r.from}" data-to="${r.score}">${r.from.toLocaleString()}</span>${d ? `<em class="${good ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${Math.abs(d).toLocaleString()}</em>` : ''}</div>`; }).join('')}</div>`;
  shots.length = 0; document.querySelectorAll('.twban, .twfly').forEach(x => x.remove());   // nor does a late twist announcement (23 Dec)
  document.body.append(el); coverUp(el);   // the game underneath isn't drawn while the count is up (16 Dec)
  const t0 = performance.now() + 500, dur = 1600;
  const step = now => { const k = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
    el.querySelectorAll('[data-to]').forEach(n => { const a = +n.dataset.from, b = +n.dataset.to; n.textContent = Math.round(a + (b - a) * e).toLocaleString(); });
    if (k < 1 && el.isConnected) requestAnimationFrame(step); else if (sfx.on) play('ding'); };
  requestAnimationFrame(step);
  if (sfx.on) play('drumroll');
  // The count stays under the ceremony until that has faded in, and the end screen stays hidden (endwait) until then:
  // it flashed between the two for half a second (play-test, 23 Dec).
  setTimeout(() => { if (document.querySelector('.ceremony')) { el.style.zIndex = 44; setTimeout(() => el.remove(), 600); } else { el.remove(); uncover(); } }, 3820);
  return 3800;
}
function standList() {
  const l = scoreList(); if (l) return l;
  // The score chips along the bottom, at what they really hold: a chip still held for a reveal (GOAT Toss's last bank)
  // put the podium and the awards one step behind (review 7 Dec).
  const vals = scoreShow.game === host.gameId ? Object.entries({ ...scoreShow.vals, ...(scoreShow.real || {}) }) : [];
  return vals.length >= 2 && vals.every(([n]) => host.players.some(p => p.name === n)) ? vals.map(([name, score]) => ({ name, score })) : null;
}
function standingsDue() {
  const s = host.state, G = game(), now = Date.now();
  if (stand.game !== host.gameId) stand = { game: host.gameId, at: now, order: [], scores: {}, el: null, timer: 0 };
  // A game can ask for the standings at a moment of its own (Spin & Solve: after every puzzle), whatever the gap.
  const asked = !!G.standingsNow?.(s);
  if (!s || host.paused || host.intro || G.meta.standings === false || G.meta.teams || (!asked && (!REVEALISH.test(s.phase) || now - stand.at < STAND_GAP)) || s.phase === 'over' || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const list = standList();
  if (!list || list.length < 2 || !list.some(p => p.score) || !list.some(p => p.score !== (stand.scores[p.name] || 0))) return null;
  try { const c = JSON.parse(JSON.stringify(s)); G.hostAct(c, 'next', now); if (c.phase === 'over') return null; } catch { return null; }   // the podium is next: no need
  return list;
}
function standings(list, then) {
  const now = [...list].sort((a, b) => b.score - a.score).slice(0, 8), before = [...now].sort((a, b) => (stand.order.indexOf(a.name) + 1 || 99) - (stand.order.indexOf(b.name) + 1 || 99));
  const max = Math.max(1, now[0].score), face = n => host.players.find(p => p.name === n)?.face;
  const row = (p, i) => { const f = face(p.name), gain = p.score - (stand.scores[p.name] || 0); return `<div class="strow${i ? '' : ' stlead'}" data-n="${esc(p.name)}" style="--i:${i}"><i class="${hatOf(p.name)}" style="--pc:${f?.[1] || '#232a5c'}">${faceHtml(f, '🙂', gain > 0 ? 'happy' : gain < 0 ? 'sad' : 'neutral')}</i><b>${esc(p.name)}</b><div class="stbar"><span style="width:${Math.max(3, (100 * Math.max(0, p.score)) / max)}%"></span></div><em>${p.score.toLocaleString()}</em>${gain ? `<small>${gain > 0 ? '+' : '−'}${Math.abs(gain).toLocaleString()}</small>` : '<small></small>'}</div>`; };
  const el = document.createElement('div'); el.className = 'standings'; el.dataset.theme = THEME_OF[host.gameId] || ''; el.dataset.game = host.gameId;
  el.innerHTML = `<h2>The standings</h2><div class="strows" style="--n:${now.length}">${before.map(row).join('')}</div>`;
  // On trial screens (momentClip) a rendered backdrop plays behind the rows: rays, falling confetti, rising sparkles.
  let sv = null;
  if (worldOn()) el.classList.add('world'), el.style.backgroundImage = `linear-gradient(#070a2099,#070a20cc),url(${worldArt()})`;
  else if (clipsOn()) { sv = Object.assign(document.createElement('video'), { poster: NO_POSTER, muted: true, playsInline: true, preload: 'auto', src: 'art/clips/standings.mp4?v=1', className: 'stvid' }); el.prepend(sv); sv.addEventListener('canplay', () => sv.play().then(() => el.classList.add('vidon'), () => {}), { once: true }); }
  document.body.append(el);
  tap.fn?.('ceremony', ['standings', el.dataset.theme, `<h2>The standings</h2><div class="strows" style="--n:${now.length}">${now.map(row).join('')}</div>`, 0, STAND_MS]);
  if (sfx.on) { play('rise'); play('drumroll'); if (host.settings.music) startLoop('music-standings'); }
  setTimeout(() => { now.forEach((p, i) => { const r = el.querySelector(`[data-n="${CSS.escape(p.name)}"]`); r?.style.setProperty('--i', i); r?.classList.toggle('stlead', !i); }); if (sfx.on && el.isConnected) { play(before[0].name !== now[0].name ? 'lead' : 'pop'); charSound(now[0].name, 600); } }, 1300);
  // The game stands still while the standings are up: its clocks are pushed back by however long they showed, so
  // nothing runs out (or moves on) behind them and the 'next' that follows lands on the same moment it was pressed for.
  const shownAt = Date.now(), key = host.state ? host.state.phase + '|' + host.state.round : '';
  const done = () => { if (stand.el !== el) return; stopLoop('music-standings'); clearTimeout(stand.timer); stand.el = null; el.classList.add('out'); setTimeout(() => { if (sv) freeVideo(sv); el.remove(); }, 450); if (host.state) { shiftTimes(host.state, Date.now() - shownAt); save(); } if (!host.state || host.state.phase + '|' + host.state.round === key) then(); else changed(); };
  if (now.length >= 4 && now[now.length - 1].score < now[now.length - 2].score) setTimeout(() => { if (stand.el === el) banter('lastplace', 0.3); }, 2200);
  stand.el = el; stand.timer = setTimeout(done, STAND_MS); stand.skip = done;
  el.onclick = done;
  stand.at = Date.now(); stand.order = now.map(p => p.name); stand.scores = Object.fromEntries(list.map(p => [p.name, p.score]));
}

// After the podium: one clear choice of what happens next, instead of two small buttons inside the game's last screen.
const joinHost = () => { try { const u = new URL(joinUrl()); return (u.host + u.pathname).replace(/\/play\.html$/, '').replace(/\/$/, ''); } catch { return location.host; } };
function suggestNext() {
  if (host.queue?.length) return host.queue[0];
  const n = host.players.length, ok = id => id !== host.gameId && GAMES[id] && !hiddenHere(id) && n >= GAMES[id].meta.min && n <= GAMES[id].meta.max && !(host.settings.kids && GAMES[id].meta.kids === false);
  // The game's own row first, then every other row (the "Good first games" row it used to fall back on is gone, 1 Dec).
  const shelf = SHELVES.find(s => s.games?.includes(host.gameId)) || {};
  const pool = [...new Set([...(shelf.games || []), ...SHELVES.filter(s => s.games && !s.later).flatMap(s => s.games)])].filter(ok);
  return pool.find(id => !host.played?.[id]) || pool[0] || null;
}
function afterParty() {
  runEnded();
  openVote();
  const html = afterHtml();
  if (html.startsWith('<div class="after full')) showEnd(html); else app.insertAdjacentHTML('beforeend', html);
  focusAfter();
}
// The full end screen sits on the page itself, over everything, not inside the game area (which is scaled to fit).
function showEnd(html) {
  let d = document.getElementById('endscreen');
  // Fades in once; a redraw with nothing new is skipped, and one with new votes swaps the content without the fade
  // (it used to flash the game behind it, Tom 30 Nov).
  if (!d) { d = document.createElement('div'); d.id = 'endscreen'; d.className = 'new'; document.body.append(d); setTimeout(() => d.classList.remove('new'), 700); }
  else if (d.dataset.html === html) return;
  d.dataset.html = html;
  d.innerHTML = html;
  d.querySelectorAll('[data-host]').forEach(b => (b.onclick = () => hostAction(b.dataset.host)));
  fitEnd(); setTimeout(fitEnd, 400); setTimeout(fitEnd, 1500);   // again once pictures have loaded and changed the height
  const ai = d.querySelector('.aftin'); if (endRO && ai) { endRO.disconnect(); endRO.observe(ai); }
}
// Everything on the end screen fits the TV: the content shrinks to the screen's height (the cards were below the edge).
function fitEnd() {
  const inn = document.querySelector('#endscreen .aftin'); if (!inn) return;
  inn.style.transform = 'none';
  const k = Math.min(1.3, (innerHeight * 0.9) / inn.scrollHeight, (innerWidth * 0.94) / inn.scrollWidth);   // shrink to fit, or grow a little to fill
  inn.style.transform = Math.abs(k - 1) > 0.02 ? `scale(${k})` : '';
}
addEventListener('resize', () => fitEnd());
// Votes and pictures can grow the end screen later on (review 8 Dec: at 16 players Prize capsules ended up below the TV's edge).
const endRO = typeof ResizeObserver === 'function' ? new ResizeObserver(() => requestAnimationFrame(fitEnd)) : null;
// The end cards, with the phones' votes on them (next-game vote, below).
function afterHtml() {
  const t = host.tally, night = t?.games.length > 1 ? Object.entries(t.by).filter(e => e[1].pts).sort((a, b) => b[1].pts - a[1].pts).slice(0, 5) : [];
  const nv = nextVote, tally = voteTally(), votes = id => tally[id] ? `<i class="vcount">${tally[id]} vote${tally[id] > 1 ? 's' : ''}</i>` : '';
  const ids = nv ? nv.options : [host.gameId, suggestNext()].filter(Boolean);
  const card = (id, i) => id === host.gameId
    ? `<button class="endcard" data-host="again"><span class="aart">${thumb(id, ICONS[id])}</span><span class="atext"><small>Same game</small><b>Play again</b></span>${votes(id)}</button>`
    : `<button class="endcard ${i === 1 ? 'next' : ''}" data-host="playnext:${id}"><span class="aart">${thumb(id, ICONS[id])}</span><span class="atext"><small>${i === 1 ? 'Up next' : 'Suggested'}</small><b>${esc(GAMES[id].meta.name)}</b></span>${votes(id)}</button>`;
  const picker = nv?.picker && host.players.find(p => p.pid === nv.picker);
  const line = nv && realPlayers() ? `<p class="nvline">📱 Vote on your phones for what's next.${picker ? ` 👑 <b>${esc(picker.name)}</b> has the final say.` : ''}${nv.until ? ` <span id="nvclock"></span>` : ''}</p>` : '';
  // The top three stay on a small podium on the end screen after the ceremony (Tom, 30 Nov).
  const sl = !ownEnd() && !teamEnd() && !coopOn() ? endList() : null, solo = !!sl && sl.length === 1 && host.players.length === 1, top = sl && (sl.length >= 2 || solo) ? podTop(sl) : [];
  const faceOf = n => host.players.find(p => p.name === n)?.face, lab = r => r.label || (typeof r.score === 'number' ? r.score.toLocaleString() : '');
  const rk = i => top.findIndex(p => lab(p) === lab(top[i])) + 1;   // tied players share a step here too (play-through, 5 Dec: a tie for first showed one of them on the second step)
  const tp = !top.length && teamEnd() ? teamPods(tvView()) : null;
  const pod = tp ? `<div class="minipod teams">${[tp[1], tp[0]].filter(Boolean).map(t => `<div class="mp m${t.place}"><div class="tfaces" style="--tc:${t.who.length < 5 ? 2 : t.who.length < 7 ? 3 : t.who.length < 13 ? 4 : 5}">${t.who.map(n => { const f = faceOf(n); return `<i style="--pc:${f?.[1] || '#232a5c'}">${faceHtml(f, '🙂', t.place === 1 ? 'happy' : 'neutral')}</i>`; }).join('')}</div><b>${t.place === 1 ? '🏆 ' : ''}${esc(t.name)}</b><span>${esc(t.label)}</span><em>${t.place}</em></div>`).join('')}</div>` : top.length ? `<div class="minipod">${[1, 0, 2].filter(i => top[i]).map(i => { const f = faceOf(top[i].name); return `<div class="mp m${rk(i)}"><i class="${host.prize?.[top[i].name] >= 0 ? ` hat hp${host.prize[top[i].name]}` : ''}${i === 0 ? poseOf(top[i].name) : ''}" ${i === 0 ? `data-pose-of="${esc(top[i].name)}"` : ''} style="--pc:${f?.[1] || '#232a5c'}">${faceHtml(f, '🏅', i === 0 ? 'happy' : 'wow')}</i><b>${rk(i) === 1 && !solo ? '👑 ' : ''}${esc(top[i].name)}</b><span>${esc(lab(top[i]))}</span>${solo ? '' : `<em>${rk(i)}</em>`}</div>`; }).join('')}</div>` : '';
  const canCrank = host.players.some(p => !p.bot && ticketsOf(p.name) >= TICKET_COST);
  const recapBtn = (host.tally?.games.length || 0) >= 2 ? '<button class="endcard" data-host="recap"><span class="aart all">🎬</span><span class="atext"><small>The night so far</small><b>Recap</b></span></button>' : '';
  const cards = `${ids.map(card).join('')}${recapBtn}${canCrank ? '<button class="endcard" data-host="prizes"><span class="aart all">🎁</span><span class="atext"><small>Spend your tickets</small><b>Prize capsules</b></span></button>' : ''}<button class="endcard" data-host="lobby"><span class="aart all">🎲</span><span class="atext"><small>Browse</small><b>All games</b></span></button>`;
  // With a podium, the end screen covers the game board after the ceremony (Tom, 30 Nov: the podium is the last thing
  // shown): this game's top three, tonight's standings for everyone, and what's next.
  if (pod) {
    countNight();
    const tn = host.tally ? Object.entries(host.tally.by).filter(([n]) => host.players.some(p => p.name === n) || host.tally.by[n].pts).sort((a, b) => (b[1].pts || 0) - (a[1].pts || 0) || b[1].wins - a[1].wins).slice(0, 20) : [];   // everyone, in two columns past 8 (review 8 Dec: 16 players showed 8)
    // In two columns the list reads down the left column, then down the right one (the grid fills row by row).
    const half = Math.ceil(tn.length / 2), tnOrder = tn.length > 8 ? Array.from({ length: tn.length }, (_, j) => (j % 2 ? half + (j - 1) / 2 : j / 2)).filter(i => i < tn.length) : tn.map((_, i) => i);
    const tnr = i => tn.findIndex(([, r]) => (r.pts || 0) === (tn[i][1].pts || 0) && (r.wins || 0) === (tn[i][1].wins || 0)) + 1;   // level players share a place
    const games = host.tally?.games.length || 0;
    const board = tn.length && !solo ? `<div class="tonight ${tn.length > 5 ? 'many' : ''} ${tn.length > 8 ? 'two' : ''}"><h3>Tonight <small>${games} game${games === 1 ? '' : 's'}</small></h3>${tnOrder.map(i => { const [n, r] = tn[i], f = faceOf(n); return `<div class="tnrow ${tnr(i) === 1 ? 'lead' : ''}"><em>${tnr(i)}</em><i style="--pc:${f?.[1] || '#232a5c'}">${faceHtml(f, '🙂', 'happy')}</i><b>${tnr(i) === 1 && tn.length <= 5 ? '👑 ' : ''}${esc(n)}</b><span>${r.pts || 0} pt${(r.pts || 0) === 1 ? "" : "s"}${r.wins ? `<small> · 🏆${r.wins}</small>` : ''}</span></div>`; }).join('')}<p class="muted small">Points: 3 for a win, 2 for second, 1 for third. Each award adds 1.</p></div>` : '';
    const mom = (host.tally?.moments || []).slice(-2).reverse(), moms = mom.length ? `<div class="moments">${mom.map(m => `<div class="mom"><small>${esc(m.label)} · ${esc(m.game)}</small><b>${esc(m.text)}</b><span>${esc(m.by)}</span></div>`).join('')}</div>` : '';
    // Kept calm (Tom, 5 Dec: "this screen really busy"): podium and tonight's table, the next-game choices, and the
    // recap and prizes as two small buttons underneath. Tonight's best moments live in the Recap.
    void moms;
    const extra = `${recapBtn ? '<button class="btn ghost small" data-host="recap">🎬 Recap of the night</button>' : ''}${canCrank ? '<button class="btn ghost small" data-host="prizes">🎁 Prize capsules</button>' : ''}`;
    const main = `${ids.map(card).join('')}<button class="endcard" data-host="lobby"><span class="aart all">🎲</span><span class="atext"><small>Browse</small><b>All games</b></span></button>`;
    return `<div class="after full${worldOn() ? ' inplace' : ''}"${worldOn() ? ` style="background:linear-gradient(#05071acc,#05071a99 45%,#05071ae0),url('${worldArt()}') center/cover"` : ''}><div class="aftin"><h2 class="afttitle">${esc(game().meta.name)}: ${solo ? 'your score' : 'final results'}</h2><div class="aftgrid">${pod}${board}</div>${line}<div class="aftcards four">${main}</div>${extra ? `<div class="aftextra">${extra}</div>` : ''}</div></div>`;
  }
  return `<div class="after">${line}${cards}
    ${night.length ? `<p class="anight"><b>Tonight</b> ${night.map(([n, r], i) => `${i ? '· ' : '👑 '}${esc(n)} <b>${r.pts}</b>`).join(' ')}</p>` : ''}</div>`;
}

// Next-game vote (Tom, 30 Nov): after a game, every phone shows what's next: play again, two suggestions, or any other
// game this TV can play. Votes show on the TV as they come in. One player, taking turns game to game, is the Picker
// (a crown on their phone): they see the votes and make the final call. The first vote starts a 20-second clock; if
// the Picker hasn't chosen by then, the most votes win (a tie goes the Picker's way, then to the first card).
const NEXT_MS = 20000;
let nextVote = null;
// Only games this screen shows on its menu (later-release rows are shown to admins only, as on the launcher).
// What a phone hosting with no TV may pick: the no-TV games that are on this screen's menu. (5 Dec: the list used to be
// every no-TV game, so a phone host could start games from the held-back packs, and Blackjack inside a store app.)
const noTvGames = () => NO_TV.filter(id => GAMES[id] && onMenu(id) && !COMING_SOON.includes(id) && !hiddenHere(id) && !flags().off.includes(id));
const onMenu = id => [...SHELVES, ...(owned().admin ? LATER_SHELVES : [])].some(sh => sh.games?.includes(id));
const canNext = id => { const n = host.players.length, G = GAMES[id]; return !!G && onMenu(id) && !COMING_SOON.includes(id) && !hiddenHere(id) && n >= G.meta.min && n <= G.meta.max && !(host.settings.kids && G.meta.kids === false) && !(IN_APP && locked(id) && !canTry(id)); };
function openVote() {
  if (nextVote?.st === host.state) return;   // one vote per finished game
  const humans = host.players.filter(p => !String(p.pid).startsWith('bot-'));
  host.pickerTurn = ((host.pickerTurn ?? -1) + 1) % Math.max(1, humans.length);
  const sug = suggestNext(), others = Object.keys(GAMES).filter(id => canNext(id) && id !== host.gameId && id !== sug && !host.played?.[id]);
  const extra = others[Math.floor(Math.random() * others.length)] || Object.keys(GAMES).find(id => canNext(id) && id !== host.gameId && id !== sug);
  nextVote = { st: host.state, options: [host.gameId, sug, extra].filter((id, i, a) => id && a.indexOf(id) === i), votes: {}, picker: humans[host.pickerTurn]?.pid || null, until: 0 };
}
function voteTally() { const t = {}; for (const id of Object.values(nextVote?.votes || {})) t[id] = (t[id] || 0) + 1; return t; }
// Waiting-room survey (Tom, 30 Nov): while people wait in the lobby, each phone gets broad survey questions from Crowd
// Says' bank, one at a time (skip any). Answers stay on this TV for the night, with no names, and Crowd Pleaser plays the
// questions the room answered first and shows "Your room said…". Sending them to our server to build boards over time
// is off (SURVEY_SEND) until the privacy page says so.
const SURVEY_SEND = false, SURVEY_MAX = 6;
function surveyFor(pid) {
  if (host.state || String(pid).startsWith('bot-')) return {};
  host.survey ||= {}; host.surveyDone ||= {};
  if (!host.surveyOrder?.length) {
    // Tom's kind of question first (favorites and how-many), then a random mix.
    const first = SURVEY_QS.map((q, i) => i).filter(i => /pizza topping|ice cream flavor|hours of sleep|hit snooze/i.test(SURVEY_QS[i].q)).sort(() => Math.random() - 0.5);
    host.surveyOrder = [...first, ...SURVEY_QS.map((q, i) => i).filter(i => !first.includes(i)).sort(() => Math.random() - 0.5)].slice(0, 40);
  }   // the same order for everyone tonight, so answers pile up
  const done = host.surveyDone[pid] || [];
  if (done.length >= SURVEY_MAX) return { _survey: { done: true } };
  const i = host.surveyOrder.find(k => !done.includes(k));
  return i == null ? {} : { _survey: { i, q: SURVEY_QS[i].q, n: done.length + 1, of: SURVEY_MAX } };
}
function surveyAct(pid, a) {
  if (host.state || !host.players.some(p => p.pid === pid) || !Number.isInteger(a.i) || !SURVEY_QS[a.i]) return;
  host.surveyDone ||= {}; host.survey ||= {};
  const done = host.surveyDone[pid] ||= [];
  if (done.includes(a.i)) return;
  done.push(a.i);
  const t = String(a.text || '').trim().slice(0, 40);
  if (t && !isRude(t)) host.survey[a.i] = [...(host.survey[a.i] || []), t].slice(-40);
  lastSent[pid] = null; save(); changed();
}
function nextFor(pid) {
  if (!nextVote || host.state?.phase !== 'over' || String(pid).startsWith('bot-')) return {};
  if (revealHold) return {};   // a last card still to turn (Crooked Crew's traitors): the vote comes after it (8 Dec)
  const nv = nextVote;
  return { _next: { opts: nv.options, ok: Object.keys(GAMES).filter(canNext), mine: nv.votes[pid] || null, picker: nv.picker === pid, pickerName: host.players.find(p => p.pid === nv.picker)?.name || '', tally: voteTally(), until: nv.until, same: host.gameId } };
}
function nextAct(pid, a) {
  if (!nextVote || host.state?.phase !== 'over' || !canNext(a.id) || !host.players.some(p => p.pid === pid)) return;
  if (a.type === 'nextPick' && pid === nextVote.picker) return decideNext(a.id);
  if (a.type !== 'nextVote') return;
  nextVote.votes[pid] = a.id;
  if (!nextVote.options.includes(a.id) && nextVote.options.length < 6) nextVote.options.push(a.id);   // a game someone suggested gets its own card
  if (!nextVote.until) nextVote.until = Date.now() + NEXT_MS;
  if (sfx.on) play('pop');
  repaintAfter(); lastSent = {}; changed();
}
function decideNext(id) {
  const nv = nextVote; if (!nv) return;
  if (!id) {
    const t = voteTally(), top = Math.max(0, ...Object.values(t)), tied = nv.options.filter(o => t[o] === top);
    id = top ? (tied.includes(nv.votes[nv.picker]) ? nv.votes[nv.picker] : tied[0]) : null;
  }
  nextVote = null;
  if (!id) return;
  flash('gold');
  hostAction(id === host.gameId ? 'again' : 'playnext:' + id);
}
function repaintAfter() { const es = document.getElementById('endscreen'); if (es) { const had = es.contains(document.activeElement); showEnd(afterHtml()); if (had) focusAfter(); return; } const el = app.querySelector('.after'); if (!el) return; const had = el.contains(document.activeElement); el.outerHTML = afterHtml(); if (had) focusAfter(); }
setInterval(() => {
  if (!nextVote?.until || host.state?.phase !== 'over') return;
  const left = Math.max(0, Math.ceil((nextVote.until - Date.now()) / 1000)), c = document.getElementById('nvclock');
  if (c) c.textContent = `0:${String(left).padStart(2, '0')}`;
  if (!left && !host.paused) decideNext();
}, 250);
// The end cards must hold the remote's focus: "Up next" only looked selected, so OK on a TV remote pressed nothing.
function focusAfter() { const w = document.querySelector('#endscreen .after') || app.querySelector('.after'); if (w && !w.contains(document.activeElement)) (w.querySelector('.endcard.next') || w.querySelector('.endcard'))?.focus({ preventScroll: true }); }

// Reveal beats. A game marks parts of a result with data-beat="1", "2", ... and they appear one at a time, each with
// a sound, instead of all at once. data-beat-class adds a class at that moment instead (to color a row that is already
// showing). The timing is kept per phase, so a redraw in the middle doesn't restart or skip the sequence.
const BEAT_FIRST = 900, BEAT_GAP = 1100;
let beats = { key: '', start: 0, timers: [], last: 0 };
function runBeats() {
  const els = host.state ? [...app.querySelectorAll('[data-beat]')] : [];
  if (!els.length) { beats.last = 0; return; }
  const s = host.state, key = [host.gameId, s.phase, s.round, s.n, s.step, s.turn, s.idx, s.q, s.i, s.k].join('|');
  if (key !== beats.key) { beats.timers.forEach(clearTimeout); beats = { key, start: Date.now() + coLeft(), timers: [], last: 0 }; }   // after any answer cards
  beats.timers.forEach(clearTimeout); beats.timers = [];
  const top = Math.max(...els.map(e => +e.dataset.beat || 1));
  // A beat with a spotlit row (data-spot) gets the time to play it before the next beat lands (beatSpan).
  const dueOf = n => beats.start + beatSpan(els, n), spotAt = new Set(els.filter(e => e.hasAttribute('data-spot')).map(e => +e.dataset.beat || 1));
  beats.last = dueOf(top);
  for (const el of els) {
    const n = +el.dataset.beat || 1, due = dueOf(n), cls = el.dataset.beatClass;
    const show = fresh => { if (cls) el.classList.add(...cls.split(' ')); else el.classList.remove('beat-off'); if (fresh) { el.classList.add('beat-in'); if (el.classList.contains('fpvote')) flyVoter(el); else if (!el.hasAttribute('data-spot')) el.querySelectorAll('.vslam [data-face]').forEach((f, j) => flyVoter(f, Math.min(j * 130, 900))); if (el.dataset.shout && !el.hasAttribute('data-spot')) shout(el.dataset.shout); if (el.dataset.beatSnd && sfx.on) { const [snd, at] = el.dataset.beatSnd.split('@'); setTimeout(() => { if (el.isConnected) play(snd); }, +at || 0); }   /* a sound of its own, that many ms into the beat (Bracket Battle's punch) */ if (el.hasAttribute('data-spot')) spotRow(el); else if (sfx.on && !spotAt.has(n)) play(n === top ? 'reveal' : 'pop');   /* a spotlit beat has its own sounds; 'reveal' is the game's own (js/sfx.js) */ shareScreen(); } if (el.dataset.gain) fresh ? gainFx(el) : gained.add(gainKey(el));
      if (!cls && fresh) el.querySelectorAll('[data-gain]:not([data-beat])').forEach(gainFx); };   // points inside a hidden part rise when it shows, not before
    if (Date.now() >= due) { show(false); continue; }
    if (!cls) el.classList.add('beat-off');
    beats.timers.push(setTimeout(() => { if (el.isConnected) show(true); }, due - Date.now()));
  }
}

// Vote spotlight (Tom, 10 Dec, Faker: "it just shows those small avatars. I thought we had that reveal be more exciting
// across all games"). A result row marked data-spot takes the middle of the screen as its beat lands: who (or what)
// was voted for, big, then each voter's character slams in with their name, the count, and a stamp if the row has
// one (data-spot-stamp, data-spot-tone="good|bad"). Then it shrinks back into its row. Shared by every voting game:
// mark the rows with spotRowAttrs() from js/reveal.js.
// How long a spotlit row holds the middle of the screen: SPOT_GAP, or its own data-spot-hold (ms) for a game whose
// results need longer to read (Fill in the Funny's answers, 11 Dec: each result holds at least 3.5 s).
const spotHold = el => Math.max(SPOT_GAP, +el?.dataset?.spotHold || 0) + (SPOT_MOVES[el?.dataset?.spotMove]?.extra || 0);
// Milliseconds from the start of a reveal to beat n (the last beat when n is left out), with each spotlit beat's hold.
// The score chips and the phones wait for this too, so the points never land before the last spotlight has played.
function beatSpan(els, n) {
  const top = Math.max(0, ...els.map(e => +e.dataset.beat || 1)); if (!top) return 0;
  const gap = k => { const sp = els.filter(e => (+e.dataset.beat || 1) === k && e.hasAttribute('data-spot')); return sp.length ? Math.max(...sp.map(spotHold)) : BEAT_GAP; };
  let t = BEAT_FIRST; for (let k = 1; k < (n ?? top); k++) t += gap(k); return t;
}
function spotRow(el) {
  const d = el.dataset, voters = [...el.querySelectorAll('.vslam [data-face], .fa-voters [data-face], [data-spot-voter]')].map(x => x.dataset.face || x.dataset.spotVoter).filter(Boolean);
  if (sfx.on) play('whoosh');
  if (document.body.classList.contains('calm')) return;
  document.querySelectorAll('.vspot').forEach(x => x.remove());
  // data-spot-ink: the game's own vote marks (Fill in the Funny's ink dots, 11 Dec) instead of the voters' characters,
  // and a longer line of text (an answer) that wraps. data-spot-sub: a small line under the title (who wrote it).
  const ink = 'spotInk' in d, hold = spotHold(el);
  const box = document.createElement('div'); box.className = 'vspot ' + (d.spotTone || '') + (ink ? ' ink' : ''); box.setAttribute('aria-hidden', 'true');
  if (d.spotGame) box.dataset.game = d.spotGame;
  const step = Math.min(260, 1100 / Math.max(1, voters.length));
  box.innerHTML = `${d.spotFace ? `<i class="vspface" data-face="${esc(d.spotFace)}"></i>` : ''}<b class="vsptitle">${esc(d.spot || '')}</b>${d.spotSub ? `<small class="vspsub">${esc(d.spotSub)}</small>` : ''}
    <div class="vspvoters">${voters.map((n, k) => `<span style="animation-delay:${350 + k * step}ms">${ink ? '<i class="vspink"></i>' : `<i class="sfmini" data-face="${esc(n)}"></i>`}<em>${esc(n)}</em></span>`).join('') || '<span class="none">No votes</span>'}</div>
    <p class="vspcount" style="animation-delay:${450 + voters.length * step}ms">${d.spotUnit ? `${voters.length} ${esc(d.spotUnit)}` : voters.length === 1 ? '1 vote' : voters.length + ' votes'}</p>${d.spotStamp ? `<div class="vspstamp" style="animation-delay:${700 + voters.length * step}ms">${esc(d.spotStamp)}</div>` : ''}`;
  const mv = SPOT_MOVES[d.spotMove], stampAt = 700 + voters.length * step;   // the game's own big move on this card (js/knock.js)
  if (mv) {
    box.classList.add('mv-' + d.spotMove); box.style.setProperty('--mv', stampAt + 'ms'); box.insertAdjacentHTML('beforeend', mv.html);
    const st = box.querySelector('.vspstamp'); if (st) st.style.animationDelay = stampAt + mv.stamp + 'ms';
    for (const [n, t] of mv.snd) setTimeout(() => { if (box.isConnected && sfx.on) play(n); }, stampAt + t);
  }
  document.body.appendChild(box);
  box.querySelectorAll('[data-face]').forEach(f => { const p = host.players.find(x => x.name === f.dataset.face); if (!p) return; f.innerHTML = faceHtml(p.face, '🙂', 'wow'); f.style.setProperty('--pc', p.face?.[1] || '#232a5c'); });
  voters.forEach((n, k) => setTimeout(() => { if (box.isConnected && sfx.on) play(k === voters.length - 1 ? 'stamp' : 'thud'); }, 625 + k * step));   // as each one lands
  if (d.spotStamp) setTimeout(() => { if (box.isConnected) { if (d.shout) shout(d.shout); if (sfx.on) play(d.spotTone === 'bad' ? 'lose' : 'reveal'); flash(d.spotTone === 'bad' ? 'shake' : 'gold'); } }, stampAt + (mv?.stamp || 0));
  setTimeout(() => { box.classList.add('out'); setTimeout(() => box.remove(), 350); }, hold - 350);
}

// Self-running rounds. When the TV is showing a "Next" button and nobody has anything left to do on their phone,
// the game moves on by itself after a short read. The host can still press Next sooner, or pause.
// Phases where a real person has to get ready (a new actor, a new team, a talk) are left to the host.
const HOLD = /turn|ready|brief|setup|choose|talk|day|discuss|pass|lobby|roles/i;
let auto = { key: '', at: 0, quiet: 0 }, refitA = 0, refitB = 0;
function autoNext() {
  const btn = host.state && !host.intro ? app.querySelector('.stage [data-host=next]') : null, s = host.state, G = btn && game();
  const hold = !btn || host.settings.auto === false || host.paused || s.phase === 'over' || s.deadline > Date.now() ||
    (G.meta.hold ? G.meta.hold.includes(s.phase) : HOLD.test(s.phase)) ||
    host.players.some(p => { if (p.away) return false; try { return G.botAct?.(G.phoneView(s, p.pid, Date.now())); } catch { return false; } });   // nobody waits for a player who has left
  if (hold) { auto.quiet = 0; if (btn) delete btn.dataset.count; return; }
  const key = [host.gameId, s.phase, s.round, s.n, s.step, s.turn, s.idx, s.q, s.show ? JSON.stringify(s.show) : ''].join('|');   // s.show: Sketch Telephone's reveal card (Tom, 10 Dec: the Next count jumped about)
  if (key !== auto.key) { const words = app.querySelector('.stage .panel')?.textContent.length || 0; auto = { key, quiet: 0, at: Date.now() + Math.min(14000, 6500 + Math.max(0, words - 120) * 30) * (host.settings.relaxed ? 1.5 : 1) }; }
  if (beats.last) auto.at = Math.max(auto.at, beats.last + 3500);
  const own = G.autoAt?.(s, host.settings.relaxed ? 1.5 : 1);   // a game that knows better when its step has been seen (Sketch Telephone)
  if (own) { auto.at = own.at; if (Date.now() < own.from) { auto.quiet = 0; delete btn.dataset.count; return; } }
  if (typeof s.minAt === 'number') auto.at = Math.max(auto.at, s.minAt + 500);   // the game's own shortest look at this step
  if (document.getElementById('bigreveal')) auto.at = Math.max(auto.at, Date.now() + 2500);   // a full-screen reveal is still up (or waiting to be turned)
  if (co.box) auto.at = Math.max(auto.at, co.start + co.total + 2500);   // nor before the answer cards have played   // never move on before the reveal has finished
  const left = Math.ceil((auto.at - Date.now()) / 1000);
  btn.dataset.count = Math.max(0, left);
  if (left <= 0 && ++auto.quiet >= 2) { auto.key = ''; hostAction('next'); }   // two checks in a row, so one slow phone isn't cut off
}
setInterval(() => { if (host.state && !host.paused && !openHold) autoNext(); }, 500);
// Someone left mid-game (23 Dec, js/absent.js): once only they are left to play, the step ends after a few seconds, the way
// it does when time runs out, instead of the whole room watching their clock. Sooner for someone who tapped Leave than for
// a phone that has gone quiet, whose owner may be about to pick it up.
let gone4 = 0;
function skipAbsent() {
  const s = host.state;
  if (!s || host.intro || host.paused || openHold || stand.el || co.box || document.getElementById('bigreveal') || !host.players.some(p => p.away)) { gone4 = 0; return; }
  // A talk-it-over step ends when everyone still here has tapped Ready, never by itself.
  const talk = !!readyStep(), who = talk ? readyWhoNow() : [], talked = talk && readyStep() === readyKey && who.some(x => readySet.has(x)) && who.every(x => readySet.has(x) || String(x).startsWith('bot-'));
  const G = game(), up = G.skipTurn && G.turnOf?.(s);   // one person's turn, and they have left: straight to the next one
  if (up?.length && up.every(pid => host.players.find(p => p.pid === pid)?.away) && !host.players.every(p => p.away)) {
    if (++gone4 >= (up.every(pid => host.players.find(p => p.pid === pid).left) ? 4 : 8)) { gone4 = 0; G.skipTurn(s, Date.now()); changed(); }
    return;
  }
  const w = talk ? (talked ? 'next' : 'none') : absentWait(game(), s, host.players);
  if (w === 'none') { gone4 = 0; return; }
  if (++gone4 < (host.players.every(p => !p.away || p.left) ? 4 : 8)) return;
  gone4 = 0; if (talk) readyKey = '';
  if (w === 'next') return hostAction('next');
  s.deadline = stretchedFor = Date.now(); changed();   // the next tick ends the step (Relaxed and no-timers leave this clock alone)
}
setInterval(skipAbsent, 1000);

// Answers one at a time (js/callouts.js). The first time a reveal with callouts is drawn, the game's clock (and any
// held "settle" moment) moves later by the time the cards take, the scores wait for them, and each card's points fly
// into that player's chip and count up there.
let co = { key: '', box: null, start: 0, total: 0, early: {}, timers: [], tick: 0 };
function endCallouts() { co.timers.forEach(clearTimeout); clearInterval(co.tick); if (co.box) document.dispatchEvent(new CustomEvent('cc-callout-end')); co.box?.remove(); document.body.classList.remove('calling'); co = { key: '', box: null, start: 0, total: 0, early: {}, timers: [], tick: 0 }; }
const coLeft = () => (co.box ? Math.max(0, co.start + co.total - Date.now()) : 0);
function runCallouts(v) {
  const G = game(), s = host.state;
  let items = null;
  try { items = s && !host.intro && G.callouts ? G.callouts(v) : null; } catch { items = null; }
  const key = s ? scoreKeyOf(s) : '';
  if (!items?.length) { if (co.key && co.key !== key) endCallouts(); return; }
  if (co.key === key) return;
  endCallouts();
  const plan = calloutPlan(items), now = Date.now();
  co.key = key; co.start = now; co.total = plan.total;
  if (s.deadline) { if (s.deadline === stretchedFor) stretchedFor += plan.total; s.deadline += plan.total; }
  if (typeof s.settleAt === 'number' && !s.settled) s.settleAt += plan.total;
  const face = name => { const p = host.players.find(x => x.name === name); return p?.face ? `<i class="coface">${faceHtml(p.face, '', 'happy')}</i>` : ''; };
  // A card can carry several players who gave the same answer (who: [names], pts: { name: points }).
  const whoOf = it => (Array.isArray(it.who) ? it.who : [it.who]), ptsOf = (it, n) => (typeof it.pts === 'object' && it.pts ? it.pts[n] || 0 : it.pts || 0);
  co.box = calloutBox(plan, face); document.body.append(co.box); fitWords(co.box); document.body.classList.add('calling');
  plan.items.forEach((it, i) => {
    if (!it.sub) co.timers.push(setTimeout(() => { if (sfx.on && !host.paused) play('whoosh'); }, it.start));   // one whoosh per page
    co.timers.push(setTimeout(() => {
      if (sfx.on && !host.paused && !it.quiet) play(it.ok === false ? (it.smash ? 'noise-glass' : 'buzzer') : it.ok === true ? 'ding' : 'pop');
      if (typeof it.ok === 'boolean' && !it.quiet && !host.paused && !(it.smash && !it.ok)) fxClip(it.ok ? 'right' : 'wrong');   // the rendered sting on trial screens
      document.dispatchEvent(new CustomEvent('cc-callout', { detail: { who: whoOf(it), i } }));   // a game can move its own pieces as each card is read (Top Floor's climbers)
      for (const who of whoOf(it)) {
        if (it.ok !== false) feel(who, it.ok ? 'happy' : 'wow', 1800, 'avpop'); else feel(who, 'sad', 1800);
        const pts = ptsOf(it, who), card = co.box?.querySelector(`[data-i="${i}"]`), row = [...app.querySelectorAll('.stage > .scores .srow')].find(r => r.querySelector(`[data-who="${CSS.escape(who)}"]`));
        if (pts > 0 && card && row) { coinsFrom(card, row, Math.min(8, 3 + Math.round(pts / 300)), fxPlay); co.early[who] = { pts, at: Date.now() + 650 }; }
      }
    }, it.x));
  });
  co.timers.push(setTimeout(() => { co.box?.remove(); co.box = null; document.body.classList.remove('calling'); document.dispatchEvent(new CustomEvent('cc-callout-end')); }, plan.total + 200));
  co.tick = setInterval(() => { holdScores(); if (!co.box) clearInterval(co.tick); }, 60);   // the chips count up as coins land
  setTimeout(sendViews, 0);   // after this draw has held the scores back (holdScores): sent from here, every phone had the result under the first card (24 Dec)
}

// Design rules 2 and 3 (see DESIGN.md), for every game at once.
// Nothing gives the result away early: when a reveal starts, the score chips keep showing what everyone had until
// the reveal has played out (its last beat, or a few seconds), and phones are not told the outcome before then.
// Points are an event: when the new scores land, each chip that changed counts to its new number, shows "+N" and
// the points sound plays. Outside a reveal (points scored mid-turn) the same thing happens straight away.
const REVEALISH = /reveal|result|score|answer|roundEnd|handEnd|tally|show/i;   // handEnd: Hearts (review 7 Dec)
let scoreShow = { game: '', key: '', vals: {}, until: 0, gains: {}, timer: 0 };
const scoreKeyOf = s => [host.gameId, s.phase, s.round, s.n, s.step, s.turn, s.idx, s.q, s.k, s.m].join('|');
function holdScores() {
  const rows = host.state ? [...app.querySelectorAll('.stage > .scores .srow')] : [];
  if (!rows.length) return;
  const nmOf = r => (r.querySelector('span') || r).textContent.replace(/^[^\p{L}\p{N}]+/u, '').trim();
  const read = r => { const b = r.querySelector('b'); if (!b) return null; b.querySelectorAll('small').forEach(x => x.remove());   /* a game's own small "+N" gives way to the shared one */ const t = [...b.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.nodeValue)); const m = t?.nodeValue.match(/[-−]?[\d,]+/); if (!m) return null; const shownNow = +m[0].replace(/,/g, '').replace('−', '-'); if (b.dataset.real === undefined || +b.dataset.shown !== shownNow) { b.dataset.real = shownNow; b.dataset.fmt = m[0].includes(',') ? ',' : ''; b.dataset.minus = m[0].startsWith('−') ? '−' : '-'; } return { r, b, t, raw: m[0], v: +b.dataset.real, name: nmOf(r) }; };   // the chip's true score is remembered on it, since the number on screen may be the held one
  const cur = rows.map(read).filter(Boolean);
  if (!cur.length) return;
  const now = Date.now(), key = scoreKeyOf(host.state), ss = scoreShow;
  ss.real = Object.fromEntries(cur.map(c => [c.name, c.v]));   // what the chips really hold (the podium and awards read these, not the held numbers)
  if (ss.game !== host.gameId || !Object.keys(ss.vals).length || (cur.every(c => c.v === 0) && !Object.keys(co.early).length)) { clearTimeout(ss.timer); if (ss.game !== host.gameId) for (const k in fire) delete fire[k]; scoreShow = { game: host.gameId, key, vals: Object.fromEntries(cur.map(c => [c.name, c.v])), until: 0, gains: {}, timer: 0, all: allScores(), real: ss.real }; return; }
  // A chip that wasn't on screen before (a list that shows only the top dozen) starts from the score it had when points
  // last landed, so it can't show this round's points early either (review 7 Dec: Hands Up at 20).
  for (const c of cur) if (ss.vals[c.name] === undefined && ss.all?.[c.name] !== undefined) ss.vals[c.name] = ss.all[c.name];
  const changed = cur.filter(c => ss.vals[c.name] !== undefined && c.v !== ss.vals[c.name]);
  if (changed.length && !ss.until) {
    // A reveal that runs to its own plan says how long it takes (data-scorewait, ms): Flicker Phrase's letters light up call by
    // call, and the scores used to land after 2.6 s, before most of them (Tom's flag 128, 5 Dec).
    const wait = key !== ss.key && REVEALISH.test(host.state.phase) && !game().meta.ownReveal ? (() => { const own = +app.querySelector('[data-scorewait]')?.dataset.scorewait || 0; if (own) return coLeft() + own; const els = [...app.querySelectorAll('[data-beat]')], last = els.find(e => +e.dataset.beat === Math.max(...els.map(x => +x.dataset.beat || 1)) && e.hasAttribute('data-spot')); return els.length ? coLeft() + beatSpan(els) + (last ? spotHold(last) - 400 : 500) : 2600; })() : 0;   // the beats start after any answer cards: without coLeft() a phone named who said it before the TV did (Who Said That?, 24 Dec)
    // Something on screen is still moving (GOAT Toss's goats in the air: a view's busyUntil), or a title card covers the
    // screen: the points wait for it, in any phase (review 7 Dec: the chips and "takes the lead" came before the goats landed).
    let busy = 0; try { const bu = +game().tvView(host.state, now)?.busyUntil || 0; if (bu > now) busy = bu - now + 400; } catch {}
    if (document.querySelector('.tcard')) busy = Math.max(busy, 2600);
    ss.until = now + Math.max(wait, busy, coLeft() ? coLeft() + 900 : 0);
    if (ss.until > now) { phoneHold = ss.until; heldPhase = host.state.phase; clearTimeout(ss.timer); ss.timer = setTimeout(() => { phoneHold = 0; holdScores(); sendViews(); }, ss.until - now + 30);
      // Phones keep their last screen while the TV plays the reveal. A game that asks (meta.busyFlag) gets that screen
      // sent once more marked `_tvBusy`, so a button that can't be used right now can show it (Flicker Phrase's Solve it
      // looked live and did nothing; Tom, 6 Dec).
      // Everyone else's vote and answer buttons close at once (26 Dec, Tom, Fair Point: the voting stayed up on the phones
      // after voting closed and could still be tapped). One small message for the whole room; js/play.js shutScreen.
      if (!game().meta.busyFlag) { room?.send({ t: 'shut' }); lines?.all({ t: 'shut' }); }
      if (game().meta.busyFlag) for (const p of [...host.players, ...host.audience]) { if (p.bot || !lastSent[p.pid]) continue; try { sendView(p, { ...JSON.parse(lastSent[p.pid]), _tvBusy: true }); sentN[p.pid] = 0; } catch {} }
    }
  }
  ss.key = key;
  if (ss.until && now >= ss.until) {
    const coined = new Set(Object.keys(co.early)); co.early = {};
    let any = false, up = 0, down = 0;
    const top = get => { const l = [...cur].sort((x, y) => get(y) - get(x)); return l.length > 1 && get(l[0]) > get(l[1]) ? l[0].name : ''; }, led = top(c => ss.vals[c.name] ?? 0), hadPoints = cur.some(c => ss.vals[c.name]);
    for (const c of cur) { const was = ss.vals[c.name]; if (was !== undefined && was !== c.v) { ss.gains[c.name] = { d: c.v - was, at: now, burst: coined.has(c.name) ? 1 : 0, burst0: coined.has(c.name) }; any = true; if (c.v > was) up++; else down++; } ss.vals[c.name] = c.v; }
    ss.until = 0; ss.all = allScores();
    if (any) {
      noteRound(host.stats, cur.map(c => ({ name: c.name, score: c.v })), Object.fromEntries(Object.entries(ss.gains).filter(([, g]) => g.at === now).map(([k, g]) => [k, g.d])));
      // The same player scoring the most three rounds running gets noticed.
      const best = [...cur].map(c => [c.name, ss.gains[c.name]?.at === now ? ss.gains[c.name].d : 0]).sort((a, b) => b[1] - a[1]);
      const hot = best[0] && best[0][1] > 0 && best[0][1] > (best[1]?.[1] || 0) ? best[0][0] : '';
      roll = hot && hot === roll.name ? { name: hot, n: roll.n + 1 } : { name: hot, n: hot ? 1 : 0 };
      if (roll.n === 3 && cur.length >= 3) setTimeout(() => banter('streak', 0.8), 3000);
      // Streaks: scoring in three updates running sets a player on fire (until they miss one).
      // In games where everyone scores every round (Map Dart, Hue Knew?), scoring isn't enough: you have to be in the
      // top half of the round (Tom, 1 Dec: in Map Dart everybody caught fire). One announcement at a time.
      const ds = cur.map(c => (ss.gains[c.name]?.at === now ? ss.gains[c.name].d : 0)), allScored = cur.length >= 3 && ds.every(d => d > 0), mid = [...ds].sort((x, y) => y - x)[Math.ceil(ds.length / 2) - 1];
      let lit = null;
      cur.forEach((c, i) => { const d = ds[i], hit = d > 0 && (!allScored || d >= mid); fire[c.name] = hit ? (fire[c.name] || 0) + 1 : 0; if (hit && fire[c.name] === 3 && cur.length >= 3 && (!lit || d > lit.d)) lit = { name: c.name, d }; });
      if (lit) setTimeout(() => onFire(lit.name), 1600);
      // The biggest score of the update: that phone celebrates.
      if (hot) { const p = host.players.find(x => x.name === hot); if (p) roundWins[p.pid] = ++winId; setTimeout(() => twirl(hot), 900); }
    }
    // The count-up (Smooth mode: 5 steps a second instead of 20; every step restyles the score row on a slow box).
    if (any) { const lite = document.body.classList.contains('lite'); let n = 0; const t = setInterval(() => { holdScores(); if (++n > (lite ? 6 : 24)) clearInterval(t); }, lite ? 200 : 50); }
    if (any) roomReacts(cur, c => (ss.gains[c.name]?.at === now ? ss.gains[c.name].d : 0));
    if (any && sfx.on) play('points');
    if (any && up && twistNow() === 'confetti') confetti();
    // The room reacts: a new leader gets a sting and a moment in the light; otherwise the crowd cheers when everyone
    // scored, sighs when points were only lost, and is impressed when one player alone scored.
    const leads = top(c => c.v), n = cur.length;
    if (any && hadPoints && leads && led !== leads && n >= 3 && !game().meta.teams && game().meta.standings !== false) setTimeout(() => { if (sfx.on) play('lead'); feel(leads, 'wow', 3000, 'avpop'); flashLead(leads); if (host.stats?.by[leads]?.low) banter('comeback', 0.8); else banter('leadchange', 0.35); }, 900);
    else if (any && sfx.on && n >= 3) { const snd = up === n ? 'cheer' : !up && down ? 'crowd-aww' : up === 1 && n >= 4 ? 'crowd-ooh' : ''; if (snd && Math.random() < 0.6) setTimeout(() => play(snd), 500); }
  }
  for (const c of cur) {
    const held = ss.vals[c.name], e = co.early[c.name], k = e ? Math.min(1, Math.max(0, (now - e.at) / 700)) : 0;
    // Landed points count up on the chip as the coins arrive (Tom, 1 Dec), unless the answer cards already did it.
    const lg = ss.gains[c.name], lel = lg ? now - lg.at : 9e9, lk = Math.min(1, Math.max(0, (lel - 300) / 800)), rolling = lg && !lg.burst0 && lel < 1200 && held === c.v ? Math.round(lg.d * (1 - lk) ** 3) : 0;
    const show = (held === undefined ? c.v : held) - rolling + (e ? Math.round(e.pts * (1 - (1 - k) ** 3)) : 0), txt = (show < 0 ? c.b.dataset.minus : '') + (c.b.dataset.fmt || Math.abs(show) >= 1000 ? Math.abs(show).toLocaleString() : String(Math.abs(show)));
    if (txt !== c.raw) c.t.nodeValue = c.t.nodeValue.replace(c.raw, txt);
    c.b.dataset.shown = show;
    const g = ss.gains[c.name], el = g ? now - g.at : 9e9;
    // The "+300" tag stays the same element while it shows (16 Dec, traced on the onn 4K Pro: taking it off and putting it
    // back on every chip, 20 times a second through the count-up, restyled the score row on almost every frame).
    const had = c.r.querySelector('.sgain'), gtxt = g ? (g.d > 0 ? '+' : '−') + Math.abs(g.d).toLocaleString() : '', gcls = 'sgain ' + (g?.d < 0 ? 'neg' : '');
    if (had && !(el < 2600 && had.dataset.at === String(g.at) && had.textContent === gtxt && had.className === gcls)) had.remove();
    if (el < 2600 && g.d > 0 && !g.burst && !game().OWN_COINS) { g.burst = 1; const row = c.r; const many = cur.filter(x => ss.gains[x.name]?.at === g.at && ss.gains[x.name].d > 0).length; setTimeout(() => coinBurst(row, g.d, n => sfx.on && play(n), many), 120); }
    if (el < 2600) { if (!had?.isConnected) { const tag = document.createElement('small'); tag.className = gcls; tag.dataset.at = g.at; tag.textContent = gtxt; tag.style.animationDelay = `-${el}ms`; c.r.append(tag); c.r.style.setProperty('--bump', `-${el}ms`); } c.r.classList.add('sbump'); if (gainSeen[c.name] !== g.at) { gainSeen[c.name] = g.at; feel(c.name, g.d < 0 ? 'sad' : 'happy', 3000, 'avpop'); } }
    else c.r.classList.remove('sbump');
  }
  holdOrder(cur);
}
// Every player's score as points last landed, for chips that come on screen later.
function allScores() { try { const l = scoreList(); return l ? Object.fromEntries(l.map(r => [r.name, r.score])) : {}; } catch { return {}; } }
// The chips keep the order of the numbers they show (review 7 Dec: held numbers in the new order gave the result away,
// "Ben 570" above "Eli 820"). Only for a list the game draws in score order; a list in seat order is left as it is.
function holdOrder(cur) {
  const rows = cur.map(c => c.r), par = rows[0]?.parentElement;
  if (rows.length < 2 || rows.some((r, i) => r.parentElement !== par || (i && rows[i - 1].nextElementSibling !== r))) return;
  if (rows.some(r => r.dataset.gi === undefined)) rows.forEach((r, i) => (r.dataset.gi = i));   // the game's own order, as drawn
  const gi = c => +c.r.dataset.gi, byGame = [...cur].sort((a, b) => gi(a) - gi(b)).map(c => c.v);
  const dir = byGame.every((v, i) => !i || v <= byGame[i - 1]) ? -1 : byGame.every((v, i) => !i || v >= byGame[i - 1]) ? 1 : 0;
  if (!dir) return;
  const want = [...cur].sort((a, b) => dir * (+a.b.dataset.shown - +b.b.dataset.shown) || gi(a) - gi(b)).map(c => c.r);
  if (want.every((r, i) => r === rows[i])) return;
  const after = rows[rows.length - 1].nextSibling; want.forEach(r => par.insertBefore(r, after));
  slideScores();
}
const gainSeen = {}; let roll = { name: '', n: 0 };
const fire = {}, roundWins = {}; let winId = 0;
function onFire(name) {
  markFire(); twirl(name);
  feel(name, 'wow', 3000, 'avpop'); if (sfx.on) play('whoosh');
  document.querySelector('.leadflag')?.remove();
  const el = document.createElement('div'); el.className = 'leadflag fireflag'; el.innerHTML = '🔥 <b></b> is on fire!'; el.querySelector('b').textContent = name;
  document.body.append(el); setTimeout(() => el.remove(), 2600);
}
const fireOf = name => ((fire[name] || 0) >= 3 ? ' onfire' : '');
// "Ana takes the lead!" slides in over the score chips for a moment.
function flashLead(name) {
  document.querySelector('.leadflag')?.remove();
  const el = document.createElement('div'); el.className = 'leadflag'; el.innerHTML = '<b></b> takes the lead!'; el.querySelector('b').textContent = name;
  document.body.append(el); setTimeout(() => el.remove(), 2600);
}
let phoneHold = 0, heldPhase = ''; window.__ss = () => ({ ...scoreShow, now: Date.now(), phoneHold });
window.__st = () => host.state;   // tests and screenshots read the phase
window.__sent = pid => sentN[pid];   // tests compare it with the phone's window.__view()
// A game that moves its own players between updates (Pie Panic) asks for a full update when something only it saw
// happens (the pie changed hands), and stops its clock while the game is paused or the host is still explaining.
document.addEventListener('cc-changed', () => { if (host.state && !host.paused) changed(); });
window.__held = () => !!(host.paused || stand.el || openHold);

// Design rule 6: when play passes to someone else, say so. Any game whose heading reads "Name's turn" gets a banner
// sweeping across the screen and a sound when the name changes. (GOAT Toss draws its own over the table.) A game that
// shows the turn another way (seats round a table) marks the seat with data-turn="Name" (review 7 Dec: Go Fish had none).
let turnSeen = { game: '', who: '' }, turnSounds = 0, turnShown = false;
function turnBanner() {
  if (!host.state || host.gameId === 'ducks') return;
  const dt = app.querySelector('.stage [data-turn]')?.dataset.turn;
  const m = dt ? [dt, dt] : [...app.querySelectorAll('.stage h2')].map(h => h.textContent.trim().match(/^(.{1,24})'s turn$/)).find(Boolean);
  turnShown = !!m;
  if (!m) return;
  const who = m[1], first = turnSeen.game !== host.gameId;
  if (!first && who === turnSeen.who) return;
  turnSeen = { game: host.gameId, who };
  feel(who, 'wow', 2200, 'avpop');
  if (first) return;   // the opening turn is already announced by the game's title card
  document.querySelector('.turnflag')?.remove();
  const el = document.createElement('div'); el.className = 'turnflag'; el.innerHTML = '<div class="gturn in"><small>Up next</small><b></b></div>'; el.querySelector('b').textContent = who;
  document.body.append(el); setTimeout(() => el.remove(), 2000);
  if (sfx.on) play(['join', 'lockin'][turnSounds++ % 2]);
}

// Survey games: when a round ends, the answers real players typed are sent (as text only, no names, no room) so the
// boards can be rebuilt from what people really say. Off in test mode, in the website demo, or when the host turns it off.
let surveySent = '';
function shareSurvey() {
  const G = game(), s = host.state;
  if (!s || !G.surveyLog || host.settings.share === false || tq.has('local') || DEMO) return;
  let r = null; try { r = G.surveyLog(s); } catch { return; }
  if (!r || !r.answers.length) return;
  const key = [host.gameId, host.code, s.round, r.key].join('|');
  if (key === surveySent) return;
  surveySent = key;
  const answers = r.answers.filter(a => a.t && !isRude(a.t)).slice(0, 40);
  if (answers.length) fetch(PARTY_FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: PARTY_KEY }, body: JSON.stringify({ action: 'survey', q: r.q, answers }) }).catch(() => {});
}

let doneSeen = { key: '', names: new Set() };
const hatOf = name => (host.hats?.crown === name ? ' hat hcrown' : host.hats?.cap === name ? ' hat hcap' : host.prize?.[name] >= 0 ? ` hat hp${host.prize[name]}` : twistNow() === 'hats' ? ` hat hp${[...String(name)].reduce((a, c) => a + c.charCodeAt(0), 0) % 16}` : '');
const poseOf = name => { const p = host.players.find(x => x.name === name)?.pose; return POSES.some(x => x[0] === p) ? ` pose-${p}` : ''; };
// Only the biggest few characters on screen sway (2 Dec, smoothness pass): each swaying character costs the TV a
// little every frame, and a screen full of them (a vote, a lineup) was among the slowest in the sweep. The rest
// stand still and still twirl now and then.
const SWAY_MAX = 4;
function pickSwayers() {
  const all = [...app.querySelectorAll('[data-who]')].filter(e => e.offsetParent && !e.closest('.scores'));
  const big = all.map(e => [e, e.offsetWidth * e.offsetHeight]).sort((a, b) => b[1] - a[1]).slice(0, SWAY_MAX).map(x => x[0]);
  all.forEach(e => e.classList.toggle('sway', big.includes(e)));
}
// Full-screen reveals (.ipstage, js/reveal.js) are lifted out of the game panel so they really cover the screen, and
// each one plays once: a redraw of the same result doesn't start it again.
let stageKey = '';
// The small reveal card that stays on the result screen turns over once. A redraw (a vote for the next game, a tick)
// used to build it face down again (8 Dec: Category Crasher showed a face-down card next to "It was Gus"): it carries on from
// where it was instead.
const cardSeen = {};
function settleCards() {
  for (const c of app.querySelectorAll('.ipreveal:not(.big)')) {
    const k = host.gameId + '|' + (host.state?.round ?? '') + '|' + (c.querySelector('.ipback > b')?.textContent || '') + '|' + (c.querySelector('.ipstamp')?.textContent || ''), now = Date.now(), at = cardSeen[k] ??= now;
    if (now - at > 50) c.getAnimations({ subtree: true }).forEach(a => { try { a.currentTime = now - at; } catch { /* not a timed animation */ } });
  }
}
function hoistStages() {
  settleCards();
  for (const st of app.querySelectorAll('.ipstage')) {
    const key = host.gameId + '|' + (host.state?.round ?? '') + '|' + st.textContent;
    st.remove();
    if (key === stageKey) continue;
    stageKey = key;
    document.getElementById('bigreveal')?.remove();
    const box = document.createElement('div'); box.id = 'bigreveal'; box.append(st); document.body.append(box);
    if (st.classList.contains('vsslam')) { if (sfx.on) { setTimeout(() => play('whoosh'), 1300); setTimeout(() => play('thud'), 1950); } setTimeout(() => box.remove(), 4800); continue; }
    // The Mole and the mallet (js/games/wordhunt.js): plays by itself, with its own sounds. data-snds: name@ms, …
    if (st.dataset.snds) { for (const x of st.dataset.snds.split(',')) { const [n, t] = x.split('@'); setTimeout(() => { if (box.isConnected && sfx.on) play(n); }, +t); } setTimeout(() => box.remove(), +st.dataset.ms || 5400); continue; }
    if (holdReveal(box, st)) continue;
    if (sfx.on) { setTimeout(() => play('drumroll'), 300); setTimeout(() => play('stamp'), 2800); }
    setTimeout(() => box.remove(), 6000);
  }
}
// The Odd Sock (5 Dec): a silly giant sock that goes to whoever stands
// alone (the only one to pick an answer, the only one whose coins all fell…) and stays on their character, game after
// game, until someone else stands alone. A game says who with oddOne(state). Whoever has it when a game ends loses a
// night point. Settings → Odd Sock turns it off.
function oddSock() {
  if (host.settings.sock === false) { app.querySelectorAll('.oddsock').forEach(e => e.classList.remove('oddsock')); return; }
  const o = host.state && game().oddOne?.(host.state);
  if (o && o.key !== host.sockKey && host.players.some(p => p.name === o.name)) {
    host.sockKey = o.key;
    if (o.name !== host.sock) {
      const was = host.sock; host.sock = o.name; save();
      setTimeout(() => { flag(`🧦 <b>${esc(o.name)}</b> ${was ? `takes the Odd Sock from ${esc(was)}` : 'gets the Odd Sock'}!`); if (sfx.on) play('noise-boing'); feel(o.name, 'sad', 2000); }, 1800);
      lastSent = {};
    }
  }
  app.querySelectorAll('[data-who]').forEach(e => { if (!e.__tv) e.classList.toggle('oddsock', !!host.sock && e.dataset.who === host.sock && !e.closest('.ipstage')); });   // not on the score chips (__tv: decorate() put it there)
}
// Spotlight (5 Dec): during a tense pick the TV dims and a soft spotlight falls on the player on the spot (a game says
// who with spotlight(state)). One fade in and out; nothing moves while it's up.
function spotDim() {
  const name = host.state && game().spotlight?.(host.state), old = document.getElementById('spotdim');
  if (!name) { if (old) { old.classList.add('off'); setTimeout(() => old.remove(), 500); } return; }
  const sel = `[data-who="${CSS.escape(name)}"]`, el = [...app.querySelectorAll(`.panel ${sel}`), ...app.querySelectorAll(sel)].filter(e => e.offsetParent && !e.closest('.scores'))[0];
  if (!el) return;
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, rad = Math.max(r.width, r.height) * 1.2;
  const d = old && !old.classList.contains('off') ? old : Object.assign(document.createElement('div'), { id: 'spotdim' });
  d.style.background = `radial-gradient(circle ${Math.round(rad)}px at ${Math.round(x)}px ${Math.round(y)}px, #0000 70%, #000000b8 100%)`;
  if (!d.isConnected) { old?.remove(); document.body.append(d); if (sfx.on) play('drumroll'); [700, 1600, 3000].forEach(t => setTimeout(spotDim, t)); }   // again once the screen has settled
}
// Hold to reveal (5 Dec, from looking at other TV party games): the big card waits face down while one player, picked at
// random from the real phones in the room, holds a button on their phone for about a second to turn it. Nobody holds
// within 9 s and it turns by itself. Not for the quick back-to-back reveals, the
// website demo, or a table of bots.
let revealHold = null, revealShown = 0, fitJoinedT = 0;
const HOLD_MAX = 9000;
function holdReveal(box, st) {
  const real = host.players.filter(p => !p.bot && !String(p.pid).startsWith('bot-'));
  if (st.classList.contains('quick') || DEMO || !real.length || (tq.has('local') && !tq.has('autoplay') && !tq.has('hold'))) return false;
  const p = real[Math.floor(Math.random() * real.length)];
  revealHold = { pid: p.pid, name: p.name, box, q: (st.querySelector('.ipq')?.textContent || 'Reveal').slice(0, 40), at: Date.now(), state: host.state };
  // The game's clocks wait while the card is face down (play-through, 5 Dec: Odd Hand Out moved on to the next round, and
  // to the podium, with the card never turned), and phones show "Watch the TV" instead of the result (partyFor).
  shiftTimes(host.state, HOLD_MAX);
  box.classList.add('held');
  st.insertAdjacentHTML('beforeend', `<p class="ipholdme"><i class="sfmini" data-face="${esc(p.name)}"></i><span><b>${esc(p.name)}</b>, hold the button on your phone!</span></p>`);
  document.dispatchEvent(new CustomEvent('cc-faces', { detail: box }));
  if (sfx.on) play('drumroll');
  lastSent = {}; sendViews(true);
  revealHold.timer = setTimeout(releaseReveal, HOLD_MAX);
  return true;
}
function releaseReveal() {
  const h = revealHold; if (!h) return;
  revealHold = null; clearTimeout(h.timer);
  if (h.state && h.state === host.state) shiftTimes(host.state, -Math.max(0, HOLD_MAX - (Date.now() - h.at)));   // give back the part of the wait that wasn't used
  const box = h.box; box.classList.remove('held'); box.classList.add('go');
  const card = box.querySelector('.ipreveal.big .ipcard'), stamp = box.querySelector('.ipreveal.big .ipstamp');
  if (card) card.style.animation = 'ipflip 1s .15s cubic-bezier(.5,0,.3,1.2) both';
  if (stamp) { stamp.style.animationDelay = '1.25s'; stamp.style.animationPlayState = 'running'; }
  if (sfx.on) { play('whoosh'); setTimeout(() => play('stamp'), 1250); }
  if (h.then) setTimeout(h.then, 1700);   // the line held back while the card was face down, once the stamp has landed
  setTimeout(() => box.remove(), 4200);
  lastSent = {}; sendViews(true);   // the picked phone loses its button now; the result reaches phones when the card has turned
  revealShown = Date.now() + 1500; setTimeout(() => { lastSent = {}; sendViews(true); }, 1550);
}
// A game's own overlay outside the game screen asks for its characters with this event (Last One Standing's lost lives).
// A game can ask for a redraw the moment its view changes with time (GOAT Toss: the goats come to rest), instead of
// waiting up to a second for the tick.
document.addEventListener('cc-redraw', () => { if (host.state && !host.paused && viewKey(tvView()) !== lastViewKey) render(); });
// Faces dropped in by a game (cards landing on a wall, pickers on a reveal): each player's face is built once and copied
// after that, instead of parsed again for every card (16 Dec: the onn box stalled as each batch of cards landed).
const faceTpl = new Map();
document.addEventListener('cc-faces', e => { try { (e.detail || document).querySelectorAll('[data-face]').forEach(el => { const p = host.players.find(x => x.name === el.dataset.face); if (!p) return; const html = faceHtml(p.face, '🙂', el.dataset.mood || 'sad'); let t = faceTpl.get(html); if (!t) { if (faceTpl.size > 60) faceTpl.clear(); t = document.createElement('template'); t.innerHTML = html; faceTpl.set(html, t); } el.replaceChildren(t.content.cloneNode(true)); el.style.setProperty('--pc', p.face?.[1] || '#232a5c'); }); } catch {} });
// Does this box already show this character with this feeling? feel() may have changed its picture since it was drawn.
const sameFace = (el, html) => { const im = el.firstElementChild; return !!im && el.__face !== undefined && (im.matches('img.av') ? html.includes(`src="${im.getAttribute('src')}"`) : el.__face === html); };
function decorate() {
  // A game can put a player's character on its own screen: an empty element with data-face="their name" is filled in here.
  // One kept from the last draw (js/keepdom.js) already has its character: only a new look or feeling is drawn.
  app.querySelectorAll('[data-face]').forEach(el => { const p = host.players.find(x => x.name === el.dataset.face); if (!p) return; const html = faceHtml(p.face, '🙂', moodOf(p.name)); if (!sameFace(el, html)) { el.innerHTML = html; el.__face = html; } if (el.dataset.who !== p.name) el.dataset.who = p.name; const pc = p.face?.[1] || '#232a5c'; if (el.style.getPropertyValue('--pc') !== pc) el.style.setProperty('--pc', pc); });
  holdScores(); turnBanner(); shareSurvey(); pickSwayers(); hoistStages(); spotDim(); oddSock();
  const list = [...host.players].sort((a, b) => b.name.length - a.name.length);
  // A list of names that only says who has finished does not need the middle of the screen: on the stage, each
  // player's score chip at the bottom gets a tick (or a pencil while they are still busy) and the list is hidden.
  const sc = app.querySelector('.stage > .scores');
  const mark = new Map();   // score chip -> 'sdone' or 'swait'
  if (sc && host.state) app.querySelectorAll('.stage .roster, .stage .pickrow').forEach(r => {
    if (r.__badge) { r.__badge = false; r.classList.remove('asbadge'); }
    const chips = [...r.querySelectorAll('.chip')], nm = el => el.textContent.replace(/[✓🔒]|✏️?/gu, '').replace(/^[^\p{L}\p{N}]+/u, '').trim();
    if (!chips.length || r.closest('.mwwin')) return;
    const info = chips.map(c => { const t = c.textContent, done = /[✓🔒]/u.test(t) || c.classList.contains('skdone') || c.classList.contains('locked'); return { name: nm(c), done, mark: done || /✏/u.test(t) || c.classList.contains('waiting') }; });
    const rows = [...sc.querySelectorAll('.srow')], find = n => rows.find(x => nm(x.querySelector('span') || x) === n);
    if (!info.some(x => x.mark) || !info.every(x => find(x.name))) return;
    const dk = scoreKeyOf(host.state); if (doneSeen.key !== dk) doneSeen = { key: dk, names: new Set() };
    info.forEach(x => { mark.set(find(x.name), x.done ? 'sdone' : 'swait'); if (x.done && !doneSeen.names.has(x.name)) { doneSeen.names.add(x.name); if (!(moods[x.name]?.until > Date.now())) feel(x.name, 'happy', 1300); } });
    r.classList.add('asbadge'); r.__badge = true;
  });
  // Set and cleared together: a chip kept from the last draw still carries its old mark.
  if (sc) sc.querySelectorAll('.srow').forEach(r => { const m = mark.get(r); r.classList.toggle('sdone', m === 'sdone'); r.classList.toggle('swait', m === 'swait'); });
  app.querySelectorAll('.srow > span:first-child, .pod > b, .roster .chip, .ccseat > b, .gfseat > b, .hseat > b, .bjseat > b, .mmcast b, .ccplayers b, .rpnames span:not(.none)').forEach(el => {
    const had = el.querySelector('.pface');
    if (had) {
      // Kept from the last draw: same character, brought up to date.
      const p = had.__tv && host.players.find(x => x.name === had.dataset.who); if (!p?.face) return;
      el.classList.toggle('away', !!(p.away && host.state));
      const hat = hatOf(p.name); if (hat !== had.__hat) { had.classList.remove(...had.__hat.split(' ').filter(Boolean)); had.classList.add(...hat.split(' ').filter(Boolean)); had.__hat = hat; }
      const pod = el.parentElement?.classList.contains('pod'), html = faceHtml(p.face, '', pod ? 'happy' : moodOf(p.name)); if (!sameFace(had, html)) { had.innerHTML = html; had.__face = html; had.style.setProperty('--pc', p.face[1]); }
      if (!pod && avNum(p.face) !== null) had.classList.toggle('avturn', !(moods[p.name]?.until > Date.now()) && !!host.state && turnSeen.game === host.gameId && turnSeen.who === p.name && turnShown);
      return;
    }
    const text = el.textContent.replace(/^[^\p{L}\p{N}]+/u, '');
    const p = list.find(x => text === x.name || text.startsWith(x.name + ' ') || text.startsWith(x.name));
    if (!p?.face) return;
    if (p.away && host.state) el.classList.add('away');
    const i = document.createElement('i');
    // On the podium the winners beam and the champion keeps bouncing; whoever's turn it is stands a little taller.
    const pod = el.parentElement?.classList.contains('pod') ? el.parentElement : null, live = moods[p.name]?.until > Date.now();
    i.className = 'pface' + hatOf(p.name); i.dataset.who = p.name; i.innerHTML = i.__face = faceHtml(p.face, '', pod ? 'happy' : moodOf(p.name)); i.style.setProperty('--pc', p.face[1]); i.__tv = true; i.__hat = hatOf(p.name);
    if (avNum(p.face) !== null) {
      if (pod) i.classList.add(pod.classList.contains('p1') ? 'avwin' : 'avcheer');
      else if (live) { i.classList.add(moods[p.name].how || 'avpop'); i.style.animationDelay = `-${Date.now() - moods[p.name].at}ms`; }
      else if (host.state && turnSeen.game === host.gameId && turnSeen.who === p.name && turnShown) i.classList.add('avturn');
    }
    // Score chips cut long names short; only the name is clipped, never the character (Tom, 1 Dec: tops cut off).
    if (el.matches('.srow > span:first-child')) { const n = document.createElement('em'); n.className = 'sname'; n.append(...[...el.childNodes].filter(x => x.nodeType === 3)); el.prepend(n); }   // only the name: a game's own small note under it stays on its own line
    el.prepend(i);
  });
  markFire();
}
// A player on a streak keeps the flame on their character (Tom, 1 Dec: the "on fire" banner showed but the flame
// didn't: this used to run before the characters were put on the chips, so a redraw lost it).
// Every game's score list, wherever it sits (Tom's flag, 1 Dec: Trivia's phone said "on fire" but its board didn't).
function markFire() {
  app.querySelectorAll('.scores .srow, .stage .srow').forEach(r => { const w = r.querySelector('[data-who]')?.dataset.who; if (w) r.classList.toggle('onfire', (fire[w] || 0) >= 3); });
  app.querySelectorAll('.stage [data-who]').forEach(i => { if (!i.closest('.srow')) i.classList.toggle('onfire', (fire[i.dataset.who] || 0) >= 3); });
}

// Phones say hello every few seconds while their page is open. A player who goes quiet is marked away after half a
// minute; in the lobby they lose their seat after two minutes (they get it back the moment their phone returns).
const tq = new URLSearchParams(location.search);
// Testers only: phones get a 🚩 button when this TV is linked to an admin account, or with ?flag on the TV page.
// The Settings row that turns flags on is for testers only (5 Dec, Tom): admin-linked screens or ?flag.
const FLAG_ROW = () => !!owned().admin || tq.has('flag');
const FLAG_ON = () => !!owned().admin || (!!host?.settings?.flags && FLAG_ROW()) || tq.has('flag');
const flagLog = (() => { try { return store.get('pg-flags') || []; } catch { return []; } })();
// No-TV play: this page is running unseen inside a player's phone, which hosts the game for a small group.
const PHONE_HOST = tq.has('phonehost') && parent !== window;   // ?away= and ?gone= (seconds) shorten the waits for tests
const lastSeen = {}, AWAY_MS = (+tq.get('away') || 30) * 1000, GONE_MS = (+tq.get('gone') || 120) * 1000, bootAt = Date.now();
const idleFor = p => Date.now() - (lastSeen[p.pid] || bootAt - GONE_MS + Math.min(20000, GONE_MS));   // after a TV restart, 20 seconds to check back in
let sweptAt = Date.now();
setInterval(() => {
  let ch = false; const slept = Date.now() - sweptAt > 30000; sweptAt = Date.now();
  // This TV was asleep, not the phones: everyone gets time to check in. (On private lines a phone checks in every 10 s at
  // most, where it used to ask every 2.5 s through a reveal, so a waking TV removed players more often.)
  if (lines && slept) for (const p of [...host.players, ...host.audience]) if (!p.left) lastSeen[p.pid] = sweptAt;
  for (const p of [...host.players]) {
    if (p.bot) continue;
    const idle = idleFor(p), away = idle > AWAY_MS;
    if (!!p.away !== away) { p.away = away; ch = true; }
    if (!host.state && idle > GONE_MS) { host.players = host.players.filter(x => x !== p); ch = true; }
  }
  const n = host.audience.length;
  host.audience = host.audience.filter(a => idleFor(a) <= GONE_MS);
  if (ch || n !== host.audience.length) changed();
}, 5000);
setTimeout(warmReactions, 4000);   // their pictures are ready before the first one is sent
const isAudience = pid => host.audience.some(a => a.pid === pid);
// The rules each game shows on the TV, kept so every phone can open them at any time.
const howCache = {}, twHowCache = {};
// A game's steps, and one more for its twists while they are on (22 Dec: no How-to mentioned them).
function rulesFor(id) {
  const own = stepsFor(id); if (!TWIST_GAMES.has(id) || host.settings.twists === false) return own;
  const gentle = host.settings.sharp === false, k = id + gentle;
  if (twHowCache[k] === undefined) { try { twHowCache[k] = twHow(GAMES[id].setup(Array.from({ length: 6 }, (_, i) => ({ pid: 'r' + i, name: 'P' + i })), Math.random, null, { sharp: !gentle }).tw); } catch { twHowCache[k] = ''; } }
  return twHowCache[k] ? [...own, twHowCache[k]] : own;
}
function stepsFor(id) {
  if (howCache[id]) return howCache[id];
  if (GAMES[id].meta.how) return (howCache[id] = GAMES[id].meta.how);   // a game can spell out its own steps
  try {
    const G = GAMES[id], n = Math.max(G.meta.min, Math.min(G.meta.max, host.players.length || G.meta.min));
    const ps = Array.from({ length: n }, (_, i) => ({ pid: 'r' + i, name: host.players[i]?.name || 'Player ' + (i + 1) }));
    const tmp = document.createElement('div'), cls = document.body.className;
    G.renderTV({ ...G.tvView(G.setup(ps, Math.random, null, {}), Date.now()), fresh: false }, tmp);
    document.body.className = cls;
    const li = [...tmp.querySelectorAll('.how li')].map(x => x.textContent.trim()).filter(Boolean);
    if (li.length) howCache[id] = li;
  } catch {}
  return howCache[id] || [GAMES[id].meta.blurb];
}
// The intro: before the first game of a title, the TV explains it and waits for every phone to tap Ready.
// Team games stop before every start so players can pick sides on their phones (Tom, 30 Nov: Name Jar went
// straight in from the next-game vote with random teams; 25 Dec: also for one person with bots). A first play gets the rules too; later plays only the teams.
const teamsStep = () => !!game().meta.teams && host.players.length >= 4 && host.players.some(p => !p.bot) && (!tq.has('local') || tq.has('intro'));
function teamsFor(pid) {
  if (!game().meta.teams) return {};
  const t = teamPick();
  return { _teams: TEAM_NAMES.map((name, k) => ({ name, members: host.players.filter(p => t[p.pid] === k).map(p => p.name) })), _myTeam: t[pid], _teamName: teamName(t[pid]), _teamShort: [0, 1].some(k => host.players.filter(p => t[p.pid] === k).length < 2) && host.players.length >= 4 };
}
// Each side needs two or more: before the game starts, move the last-listed players off a crowded side.
function balanceTeams() {
  if (!game().meta.teams || host.players.length < 4) return;
  const t = teamPick();
  for (let k = 0; k < 2; k++) while (host.players.filter(p => t[p.pid] === k).length < 2) { const from = [...host.players].reverse().find(p => t[p.pid] === 1 - k); if (!from) break; t[from.pid] = k; }
}
// The ready screen (Tom, 20 Dec: the title went by too fast and "jumps right into game. What if user wanted an overview";
// he said yes to this): Start → the title, held for a moment → a screen that waits, with Start and Play a sample round on
// the TV and on every phone. The sample round never runs by itself (Tom, 20 Dec, after trying it before every game: "just
// hold on that screen and give user option to play the sample round"). Play again stops here too; bots alone see neither.
// Games with sides keep the Ready buttons, so one quick tap can't cut off the picking.
const TITLE_HOLD = 0;   // 21 Dec (Tom, Stone Face and Crowd Pleaser): pausing the title near its end looked like lag; it plays straight through now
const readyWanted = () => !DEMO && host.players.some(p => !p.bot) && (!tq.has('local') || tq.has('intro'));
let titled = false;   // this game's title was shown before its ready screen
if (host.intro?.titling) { host.intro.titling = false; host.intro.at = Date.now(); }   // reloaded during the title
const introOpen = () => !!host.intro && !host.state && !host.intro.titling && !walk.on && Date.now() - host.intro.at > 700;   // 700 ms: a double press on Skip or Start
// The newer games live in no theme family, so their titles borrowed the night village's sting (Werewolf's). Each gets one
// that fits until it has its own (22 Dec). OWN_CARD: games whose box picture already carries the name.
const OWN_STING = { boat: 'teams', stunt: 'show', medals: 'show', bumpoff: 'comic', lob: 'kids', groan: 'noir', flashlight: 'noir', bridge: 'teams', getaway: 'noir', pie: 'comic', hide: 'kids', thinice: 'kids' };
const OWN_CARD = new Set(['boat', 'stunt', 'medals', 'bumpoff', 'lob', 'groan', 'flashlight', 'bridge', 'getaway', 'story', 'alibi']);
function introTitle() {
  const I = host.intro, G = game(), id = host.gameId, th = THEME_OF[id] || 'night';
  const done = () => { if (host.intro !== I || !I.titling) return; I.titling = false; I.at = Date.now(); lastSent = {}; changed(); };
  if (document.body.classList.contains('phone') || document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
  // The game family's sting starts with the picture (20 Dec, Tom: title screens seemed silent). It used to start at
  // the press, while the title clip was still loading on a TV box, and was dropped when it wasn't in memory within
  // 450 ms; the quiet music under the ready screen also started at the same moment and covered it. Now it waits for
  // the clip (or the drawn card), may take up to 2.5 s to load, and the music waits until the title is over.
  const sting = () => { if (sfx.on && host.intro === I) play('sting-' + (OWN_STING[id] || th), { wait: 2500 }); };
  // A game with no title clip yet shows its own box picture on a plain dark card (22 Dec, Tom: the newer games opened on
  // the night village, moon and Werewolf sting, the look of games with no world of their own).
  const card = () => { sting(); if (OWN_CARD.has(id)) titleCard('', '', `own tg-${id}`, `<img src="art/box/${id}.jpg?v=${boxV(id)}" alt="">`); else titleCard(G.meta.name, '', `th-${th} tg-${id}`, art(id, ICONS[id])); setTimeout(done, 3000); };
  if (!momentClip('title:' + id, '', sting, card, TITLE_HOLD, done)) card();
}
const introReady = () => host.players.filter(p => !p.bot && !p.away).every(p => host.intro?.ready[p.pid]);
// A walkthrough for the games that are hard to explain in words (Werewolf and friends). It shows a sample round on
// the real game screens: a made-up group of players is run through the real rules by the bots, and the TV stops at
// each step the game's `meta.walk` names, with a caption the narrator reads. Because it runs the real game, it stays
// right when the game changes. It plays once, before a room's first game of that title, and any button skips it.
let walk = { on: false, i: -1, s: null, t: 0, timer: 0, players: [] };
const WALK_NAMES = ['Ava', 'Ben', 'Cleo', 'Dax', 'Eli', 'Fay', 'Gus', 'Hana'];
// "Show me a round" (Tom's flags 143 and 145, 6 Dec: "all games have an optional demo type of thing", "an actual demo
// here showing what an example round would look like"): the same sample game for every title. A game without its own
// `meta.walk` steps gets them made here: the title card, then each new screen of the sample game in turn up to the
// end of its first round (six screens at most), with the How-to lines as captions.
// A game can also write its own sample round (`meta.sample`, 9 Dec: the auto-made one stopped on title cards and
// half-drawn screens, captioned with How-to lines that didn't match). Same steps as `meta.walk` (`phase` stops at a
// phase; `stay` plays that many more beats inside it, so a reveal shows its answers), but it only plays on request.
const walkSteps = () => walk.steps || SAMPLES[host.gameId]?.filter(b => !b.twist || host.settings.twists !== false && (b.twist !== 'jam' || host.settings.sharp !== false)) || game().meta.walk || game().meta.sample || [];
// The phone a step shows: the sample player whose screen tells that step best (`ph`, default the first).
const walkPh = () => walk.players[walkSteps()[walk.i]?.ph || 0]?.pid;
function walkStart() {
  const G = game(), n = Math.max(G.meta.min, Math.min(G.meta.max, 6));
  walk = { on: true, i: -1, t: Date.now(), timer: 0, players: WALK_NAMES.slice(0, n).map((name, k) => ({ pid: 'bot-w' + k, name })), steps: null, seen: [] };
  const opts = { ...(G.meta.teams ? { teams: Object.fromEntries(walk.players.map((p, k) => [p.pid, k % 2])), teamNames: [teamName(0), teamName(1)] } : {}), walk: true };   // walk: a game may count only what the sample round shows as seen
  // The sample round draws from what this TV hasn't shown, and what it shows counts as shown (14 Dec: it picked from the
  // whole list, so the real game could open on the same question).
  try { walk.s = G.setup(walk.players, Math.random, seenPrev(host.gameId, host.state?.game === host.gameId ? host.state : host.lastByGame?.[host.gameId]), opts); rememberSeen(host.gameId, walk.s); } catch { walk.on = false; return false; }
  walk.sample = true;
  if (!SAMPLES[host.gameId] && !G.meta.walk && !G.meta.sample) { const r = rulesFor(host.gameId); walk.steps = [{ text: r[0] || G.meta.blurb || '', title: 'A quick look at how a round goes' }, ...Array.from({ length: 6 }, (_, k) => ({ auto: true, text: r[k + 1] || '' }))]; }
  walkNext(); return true;
}
// The next new screen of the sample game: false when its first round is over (the first screen came round again), the
// game ended, or nothing moved.
function walkAuto() {
  const G = game(), s = walk.s; if (!s) return false;
  // a "screen" is the phase plus the step inside it, for the games that keep one phase all round (GOAT Toss)
  const key = () => [s.phase, s.step ?? '', s.tg?.step ?? '', s.sub ?? ''].join('|');
  const from = key(); let guard = 0;
  try {
    if (walk.seen.length) while (key() === from && s.phase !== 'over' && guard++ < 400) {
      for (const p of walk.players) { const a = G.botAct?.(botView(G, s, p.pid, walk.t), Math.random); if (a) { const { _now, ...act } = a; G.act(s, p.pid, act, walk.t, Math.random); } }
      walk.t += 1500; G.tick?.(s, walk.t, Math.random); if (guard % 40 === 39) G.hostAct?.(s, 'next', walk.t, Math.random);
    }
  } catch { return false; }
  if (s.phase === 'over' || (walk.seen.length && (key() === from || walk.seen.includes(key())))) return false;
  walk.seen.push(key()); return true;
}
function walkTo(phase) {
  const G = game(), s = walk.s; let guard = 0, last = '', stuck = 0;
  try {
    while (s.phase !== phase && s.phase !== 'over' && guard++ < 4000) {
      const key = s.phase + s.round; if (key !== last) { last = key; stuck = 0; } else stuck++;
      for (const p of walk.players) { const a = G.botAct?.(botView(G, s, p.pid, walk.t), Math.random); if (a) { const { _now, ...act } = a; G.act(s, p.pid, act, walk.t, Math.random); } }
      walk.t += 1500; G.tick?.(s, walk.t, Math.random); if (stuck > 40) { G.hostAct?.(s, 'next', walk.t, Math.random); stuck = 0; }
    }
  } catch { return false; }
  return s.phase === phase;
}
// A few more beats inside the phase the sample game is in, so the screen shows the step under way (votes in, pins down).
function walkStay(n) {
  const G = game(), s = walk.s, ph = s.phase;
  try {
    // A beat that would leave the phase is taken back, so a step never shows the next round (19 Dec: a reveal ran on
    // into the next question).
    for (let k = 0; k < n && s.phase === ph; k++) {
      const before = structuredClone(s), t0 = walk.t;
      for (const p of walk.players) { const a = G.botAct?.(botView(G, s, p.pid, walk.t), Math.random); if (a) { const { _now, ...act } = a; G.act(s, p.pid, act, walk.t, Math.random); } }
      walk.t += 1500; G.tick?.(s, walk.t, Math.random);
      if (s.phase !== ph) { for (const key of Object.keys(s)) delete s[key]; Object.assign(s, before); walk.t = t0; break; }
    }
  } catch {}
}
function walkNext() {
  clearTimeout(walk.timer);
  const W = walkSteps();
  walk.i++;
  if (!walk.on || walk.i >= W.length) return walkEnd();
  const b = W[walk.i];
  walk.t = Math.max(walk.t, Date.now());   // the sample game's clock never falls behind the TV's, or a reveal has already played out (and paged away) before it is drawn
  if (b.auto && !walkAuto()) return walkEnd();
  if (b.phase && !walkTo(b.phase)) return walkNext();   // that step did not come up in this sample game: move on
  if (b.stay) walkStay(b.stay);
  render(); lastSent = {}; sendViews(true);
  if (sfx.on) play(walk.i ? 'page' : 'join');
  // The narrator starts once the step's screen has faded in (19 Dec audit: he was talking over a half-drawn screen).
  const was = walk.i; if (b.text) setTimeout(() => walk.on && walk.i === was && say(b.text), 650);
  // The next step waits for the narrator to finish this one (Tom's flag, 1 Dec: lines were cut off), up to 8 s more.
  const at = Date.now() + 650 + (b.ms || Math.max(b.auto ? 4200 : 5000, 2200 + b.text.length * 62)), give = at + 8000;
  const wait = () => { if (!walk.on) return; if (Date.now() < at || (voiceBusy() && Date.now() < give)) { walk.timer = setTimeout(wait, 250); return; } setTimeout(() => walk.on && walkNext(), 500); };
  walk.timer = setTimeout(wait, 250);
}
function walkEnd() {
  clearTimeout(walk.timer);
  const was = walk.on; walk.on = false; walk.s = null;
  document.querySelector('.walkbar')?.remove(); document.body.classList.remove('walking');
  if (host.intro) { host.intro.walked = true; host.intro.ready = {}; host.intro.at = Date.now(); if (host.intro.demoOnly) host.intro = null; }   // asked for from the join screen: back to it
  if (was) { hushVoice(); render(); lastSent = {}; sendViews(true); }
}
function renderWalk() {
  const G = game(), W = walkSteps(), b = W[walk.i];
  // The TV redraws whenever a phone checks in; the sample step on screen stays as it is (drawing it again restarted its
  // entrance, so a step could sit see-through for as long as phones kept talking).
  if (walk.drawn === walk.i && app.querySelector('.stage')) return;
  walk.drawn = walk.i;
  if (b.phase || b.auto) { try { const v = G.tvView(walk.s, walk.t); v.fresh = true; G.renderTV(v, app); } catch { return walkEnd(); } }
  else app.innerHTML = `<div class="stage"><div class="panel walkcard">${G.WALK_ART || art(host.gameId, ICONS[host.gameId])}<h2>${esc(G.meta.name)}</h2><p class="say">${esc(b.title || 'A quick look at how a round goes')}</p></div></div>`;
  app.querySelectorAll('[data-host]').forEach(x => x.remove());   // the sample game's own buttons do nothing here
  let bar = document.querySelector('.walkbar');
  if (!bar) { bar = document.createElement('div'); bar.className = 'walkbar'; document.body.append(bar); document.body.classList.add('walking'); }
  bar.innerHTML = `<small>Sample round · ${walk.i + 1} of ${W.length}</small><p></p><button class="btn small" data-host="skipwalk">Skip ▶</button>`;
  bar.querySelector('p').textContent = b.text;
  const sk = bar.querySelector('button'); sk.onclick = () => hostAction('skipwalk'); sk.focus?.();
}
// One player on the ready screen: face, name and a tick once they are ready.
const introChip = p => `<span class="introchip ${host.intro.ready[p.pid] ? 'ok' : ''} ${p.away ? 'away' : ''}"><i style="--pc:${p.face?.[1] || '#232a5c'}">${faceHtml(p.face, '🙂', host.intro.ready[p.pid] ? 'happy' : 'neutral')}</i>${esc(p.name)}${host.intro.ready[p.pid] ? ' ✅' : ''}</span>`;
function introTeams() {
  const t = teamPick(), short = host.players.length >= 4 && [0, 1].some(k => host.players.filter(p => t[p.pid] === k).length < 2);
  return `<div class="introteams">${TEAM_NAMES.map((name, k) => `<div class="itm tb${k}"><b>${esc(name)}</b><div class="introchips">${host.players.filter(p => t[p.pid] === k).map(introChip).join('') || '<span>Nobody yet</span>'}</div></div>`).join('')}</div>${short ? '<p class="introhint warn">Each team needs at least 2. Uneven teams get evened out when the game starts.</p>' : ''}`;
}
function renderIntro() {
  if (host.intro.titling) { if (!app.querySelector('.introblank')) app.innerHTML = '<div class="introblank"></div>'; return; }
  // The sample round, when someone asked for it: on the TV and on every phone, then back to this card. Any button skips it.
  if (!host.intro.walked && !walk.on && !game().meta.side) { if (walkStart()) return; host.intro.walked = true; }
  if (walk.on) return renderWalk();
  const id = host.intro.id, m = GAMES[id].meta, line = introLine(id), first = !host.intro.shown, sides = teamsStep();
  host.intro.shown = true;
  // One short line, said by the host and shown big (Tom, 10 Dec: "too many words"). The full steps are on every phone.
  // A game that just ran its walkthrough has already been explained out loud.
  if (first && host.intro.known) { const was = host.intro; setTimeout(() => host.intro === was && !walk.on && say(line), 700); }
  const humans = host.players.filter(p => !p.bot);
  // The whole screen is this card's (Tom, 26 Dec: "a lot of wasted space and text kinda small"). The join code sits inside it,
  // so nothing has to shrink to keep clear of the corner badge. Long names, long lines and full rooms take a smaller size.
  const teams = !!game().meta.teams, n = teams ? host.players.length : humans.length;
  const size = [m.name.length > 13 ? 'longname' : '', line.length > 95 ? 'longline' : line.length > 62 ? 'midline' : '', n > 12 ? 'crowd' : n > 6 ? 'many' : '', teams ? 'sided' : ''].join(' ');
  app.innerHTML = `<div class="intro ${size} ${first ? 'enter' : ''}">
    <div class="introart">${art(id, ICONS[id])}</div>
    <div class="introtext"><p class="introkick">${sides ? 'Pick your teams' : 'Ready to play?'}</p><h2>${esc(m.name)}</h2><p class="introfacts">${m.best ? `<span>⭐ Best with ${m.best}</span>` : ''}${m.mins ? `<span>⏱ About ${m.mins} min</span>` : ''}${m.mood ? `<span>${esc(m.mood)}</span>` : ''}</p><p class="introline">${esc(line).replace(/\w+-\w+/g, '<span>$&</span>')}</p></div>
    ${teams ? introTeams() : `<div class="introchips">${humans.map(introChip).join('')}</div>`}
    <div class="introfoot">${host.settings.streamer ? '' : `<div class="introjoin"><div class="qr">${qr(joinUrl())}</div><span>Join or rejoin<b>${host.code}</b></span></div>`}
      <div class="introready"><div class="row"><button class="btn" data-host="start">▶ Start</button><button class="btn ghost" data-host="demo">Play a sample round</button><button class="btn ghost" data-host="lobby">← Back</button></div>
      <p class="introhint">${sides ? 'Pick your side on your phone, then tap <b>✅ Ready</b>.' : 'Start here or on any phone.'}</p></div></div>
  </div>`;
}
// What a sample player's phone shows at this step of the sample round, for every phone in the room (Tom, 19 Dec:
// "Plays itself, phones too"). The phone draws it with taps switched off and a Skip button.
function walkView() {
  if (!walk.on || !walk.s) return {};
  const W = walkSteps(), b = W[walk.i] || {}, pid = walkPh();
  let view = null; try { if (pid && (b.phase || b.auto)) view = game().phoneView(walk.s, pid, walk.t); } catch { view = null; }
  return { _sample: { view, step: walk.i + 1, of: W.length, text: b.text || '', as: walk.players.find(p => p.pid === pid)?.name || '' } };
}
// The one line that explains a game on its How-to screen: the host's reminder line, or the first step.
const introLine = id => REMIND[id] || rulesFor(id)[0] || GAMES[id].meta.blurb || '';
function howFor() {
  const li = [...app.querySelectorAll('.how li')].map(x => x.textContent.trim()).filter(Boolean);
  if (li.length) howCache[host.gameId] = li;
  return howCache[host.gameId] || [game().meta.blurb];
}
// The funny bit on screen right now, if this game has one worth sharing (js/moments.js). Worked out once per
// screen, not once per phone. Kids' games and anything with drawings hidden for streaming never offer one.
let momentAt = '', momentNow = null;
function moment() {
  const s = host.state; if (!s || host.blurDraw || game().meta.kids) return null;
  const k = host.gameId + '|' + s.phase + '|' + s.round + '|' + (host.awards?.length || 0);
  if (k !== momentAt) { momentAt = k; momentNow = (SHARE_GAMES.includes(host.gameId) || s.phase === 'over') ? momentOf(host.gameId, game().meta.name, tvView(), { awards: s.phase === 'over' ? host.awards : null }) : null; }
  return momentNow;
}
// The play ticket that goes with a paid game's screens (js/ticket.js). One ticket stays with a game from start to
// finish, so a newer one arriving mid-game does not send every phone its screen again.
let tkPin = null, tkAsk = '', tkNote = '';
function tkView() {
  if (TICKET_MODE === 'off') return {};
  if (tkPin?.id !== host.gameId) tkPin = { id: host.gameId, tk: '' };
  if (!tkPin.tk) tkPin.tk = ticketFor(host.gameId);
  return tkPin.tk ? { _tk: tkPin.tk } : {};
}
// Phones in a room hosted on an admin-linked screen are marked as our own testing in the admin page's counts.
function viewFor(pid) { const v = viewFor0(pid); if (owned().admin && v && typeof v === 'object') { markTeam(); v._team = 1; } return v; }
function viewFor0(pid) {
  if (isAudience(pid)) {
    const me = host.audience.find(a => a.pid === pid);
    return { phase: 'audience', me: me.name, game: game().meta.name, playing: !!host.state, over: host.state?.phase === 'over' || undefined, soon: seatSoon() || undefined, players: host.players.map(p => p.name), fan: host.fans?.[pid] || '', reactions: REACTIONS, ask: host.state && game().audienceView ? maskView(game().audienceView(host.state, pid) || null, host.hidden) : null };
  }
  if (!host.state && host.intro) {
    const me = host.players.find(p => p.pid === pid) || {};
    return { phase: 'intro', ...walkView(), game: host.intro.id, _name: GAMES[host.intro.id].meta.name, _how: rulesFor(host.intro.id), _line: introLine(host.intro.id), ready: !!host.intro.ready[pid], _me: me.face, ...teamsFor(pid), ...(host.intro.titling ? { _titling: true } : {}), ...(teamsStep() ? { _sides: true } : {}), ...(pid === remotePid() ? { _remote: true } : {}) };
  }
  if (!host.state) {
    const me = host.players.find(p => p.pid === pid) || {};
    return { ...sideFor(pid), ...surveyFor(pid), phase: 'lobby', _gameId: host.gameId, ...teamsFor(pid), ...partyFor(pid), ...(PHOTOS_ON() ? { _photos: 1 } : {}), faces: FACES.map(f => f[0]), taken: host.players.filter(p => p.pid !== pid).map(p => p.face?.[0]), ...(host.tally?.games.length ? { _night: nightCard() } : {}), _reacts: REACTIONS, players: host.players.map(p => p.name), game: game().meta.name, me: me.name, fixed: !!me.fixed, byHost: !!me.locked, _me: me.face, ...(pid === remotePid() ? { _remote: true, canStart: host.players.length >= game().meta.min } : {}), ...(PHONE_HOST ? { _noTv: true, _code: host.code, _need: game().meta.min, _picks: noTvGames() } : {}), ...(game().meta.id === 'funny' ? { canPrompt: true, myPrompts: (host.custom || []).filter(c => c.pid === pid).map(c => c.text) } : {}) };
  }
  return { ...sideFor(pid), ...(openHold ? { _listen: true } : {}), ...readyFor(pid), ...clockFor(), ...nextFor(pid), ...placeFix(maskView(game().phoneView(host.state, pid), host.hidden), pid), game: host.gameId, ...tkView(), ...(game().REV ? { _rev: game().REV } : {}), _name: game().meta.name, _how: howFor(), _as: host.players.find(p => p.pid === pid)?.name, _me: host.players.find(p => p.pid === pid)?.face?.slice(0, 2), ...(game().CAST ? { _cast: Object.fromEntries(host.players.map(p => [p.pid, (p.face || []).slice(0, 2)])) } : {}), ...(host.paused ? { _paused: true } : {}), ...(gains[pid] ? { _gain: gains[pid] } : {}), ...(flats[pid] ? { _flat: flats[pid] } : {}), ...(places[pid] ? { _place: places[pid] } : {}), ...(stands[pid] && !game().meta.secret ? { _stand: stands[pid] } : {}), _theme: THEME_OF[host.gameId] || '', ...(worldOn() ? { _world: WORLD_V } : {}), _reacts: REACTIONS, ...(finalRound ? { _final: game().FINAL ? `Final round! ×${game().FINAL} points` : true } : {}), ...(host.blurDraw ? { _nodraw: true } : {}), ...(pid === remotePid() ? { _remote: true, ...(holdOn() ? { _holdNext: true } : {}) } : {}), ...partyFor(pid), ...(moment() ? { _moment: moment() } : {}), ...(FLAG_ON() ? { _flag: 1 } : {}), ...(host.settings.calm ? { _calm: 1 } : {}), ...(clockHeld() ? { _noclock: 1 } : {}) };
}

// Each phone hears about its own points the moment they land, and its finishing place at the end.
const coinDone = new Set();
let thirtySaid = 0;
let sixSeven = {};   // who has had the six-seven moment this game
// A game's own "you came Nth" uses its list order; at the end, tied players get the same place as on the TV.
const placeFix = (v, pid) => { if (v?.phase !== 'over' || !places[pid]?.n) return v; const o = { ...v }; if (typeof v.place === 'number') o.place = places[pid].n; if (typeof v.rank === 'number') o.rank = places[pid].n; return o; };
let gains = {}, flats = {}, places = {}, stands = {}, lastScore = {}, gainId = 0, finalRound = false, finalSaid = false, marquee = false;   // marquee: the final round's sign has been up; later cards in that round are the game's own sign (23 Dec: Who Said That? showed it before every player)
function scoreList() {
  const v = game().tvView(host.state, Date.now());
  return Array.isArray(v.scores) && v.scores[0]?.name && typeof v.scores[0].score === 'number' ? v.scores : null;
}
function sixSevenMoment(name) {
  if (!host.state || host.state.phase === 'over') return;
  const d = document.createElement('div'); d.className = 'sixseven';
  d.innerHTML = `<b>6</b><span>🤲</span><b>7</b><small>${esc(name)}</small>`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 3200);
  if (sfx.on) play('pop');
  banter('sixseven');
}
// A game can mark elements with data-ding="<ms>" inside an element carrying data-dingkey: the TV plays a ding at each
// time, once per key (Flicker Phrase's letter tiles lighting up one by one). data-dingsound on the box names another
// sound (Flicker Phrase's own neon flicker, C018).
let dingKey = '';
function dings() {
  const box = app.querySelector('[data-dingkey]'); if (!box || box.dataset.dingkey === dingKey) return;
  dingKey = box.dataset.dingkey;
  box.querySelectorAll('[data-ding]').forEach(t => setTimeout(() => { if (sfx.on && !host.paused) play(box.dataset.dingsound || 'ding'); }, +t.dataset.ding || 0));
  // Any sound at a set moment: data-sfx="name" data-sfxat="ms" (and data-sfx2 / data-sfxat2), anywhere on the screen.
  app.querySelectorAll('[data-sfx],[data-sfx2]').forEach(t => ['', '2'].forEach(k => { const n = t.dataset['sfx' + k]; if (n) setTimeout(() => { if (sfx.on && !host.paused) play(n); }, +t.dataset['sfxat' + k] || 0); }));
  // Money flying from a tile to whoever earned it (Tom, 1 Dec: Spin & Solve): data-coin="<name>|<name>" with data-coinat.
  box.querySelectorAll('[data-coin]').forEach(t => setTimeout(() => {
    if (!t.isConnected) return;
    if (t.dataset.ck) { const k = t.dataset.coin + '|' + t.dataset.ck; if (coinDone.has(k)) return; coinDone.add(k); }   // each payout flies once (GOAT Toss banks)
    t.dataset.coin.split('|').filter(Boolean).forEach(n => { const row = [...app.querySelectorAll('.srow')].find(r => r.querySelector(`[data-who="${CSS.escape(n)}"]`) || r.textContent.trim().startsWith(n)); if (row) coinsFrom(t, row, 4, fxPlay); });
  }, +t.dataset.coinat || 0));
}
let kidBoosted = false;
function trackScores() {
  if (!host.state) return;
  const list = scoreList();
  if (!list) return;
  const over = host.state.phase === 'over';
  // Someone scored in a reveal and you didn't: your phone says so (js/play.js youCard). `most`: most of the room scored.
  if (!over && list.length > 2 && !game().meta.secret && !game().meta.teams && REVEALISH.test(host.state.phase)) {
    const pidOf = r => host.players.find(x => x.name === r.name)?.pid, up = list.filter(r => r.score > lastScore[pidOf(r)]).length;
    if (up) for (const r of list) { const id = pidOf(r); if (id && r.score === lastScore[id]) flats[id] = { id: ++gainId, ...(up * 2 >= list.length ? { most: 1 } : {}) }; }
  }
  list.forEach((row, i) => {
    const p = host.players.find(x => x.name === row.name);
    if (!p) return;
    if (lastScore[p.pid] !== undefined && row.score > lastScore[p.pid]) {
      gains[p.pid] = { n: row.score - lastScore[p.pid], id: ++gainId };
      // Kid mode (Tom, 30 Nov; like a racing game's assist): a younger player's points count half again as much.
      const sc = host.state.scores;
      if (p.kid && !over && !game().meta.teams && sc && typeof sc[p.pid] === 'number' && sc[p.pid] === row.score) { const bonus = Math.round((row.score - lastScore[p.pid]) * 0.5 / 10) * 10; if (bonus > 0) { sc[p.pid] += bonus; row.score += bonus; gains[p.pid].n += bonus; kidBoosted = true; } }
    }
    else if (lastScore[p.pid] !== undefined && row.score < lastScore[p.pid] && !over) gains[p.pid] = { n: row.score - lastScore[p.pid], id: ++gainId };   // a loss buzzes the phone twice (sweep, 1 Dec)
    // A score that lands on 67 (or 670, 6,700...): the six-seven moment, now and then, at most once a game (2 Dec, Tom).
    if (SLANG && lastScore[p.pid] !== undefined && row.score !== lastScore[p.pid] && isSixSeven(row.score) && !sixSeven.done && !host.state?.sixSevenDone && Math.random() < 0.4) { sixSeven.done = true; setTimeout(() => sixSevenMoment(p.name), 1400); }
    lastScore[p.pid] = row.score;
    if (list.some(x => x.score)) stands[p.pid] = { n: list.filter(x => ahead(x.score, row.score)).length + 1, of: list.length, score: row.score };   // shown on the idle phone
    // Tied players share a place (review 5 Dec: the TV said "dead heat" while a phone said 2nd); a game where nobody
    // pulled ahead tells every phone so instead of crowning each of them "1st with 0 points".
    // One player alone gets no place (7 Dec: a solo Real or Rubbish phone said "A dead heat! Everyone finished level.").
    if (over && !coopOn() && !ownEnd() && list.length > 1) places[p.pid] = list.some(x => x.score !== list[0].score)
      ? { n: list.filter(x => ahead(x.score, row.score)).length + 1, of: list.length, ...(list.filter(x => x.score === row.score).length > 1 ? { tie: true } : {}) }
      : { even: true, ...(list[0].score ? {} : { zero: true }) };
  });
}
// Which round is the last one, for the games that count rounds on screen.
const ROUNDS_OF = { hide: v => [v.r, v.of], cookiejar: v => [v.n, v.of], describe: v => [v.n, v.of], tower: v => [v.n, v.of], trapdoor: v => [v.n, v.of], pindrop: v => [v.n, v.of], caption: v => [v.n, v.of], shade: v => [v.r, v.of], quick: v => [v.n, v.total], potato: v => [v.r, v.of], hunt: v => [v.r, v.of], freeze: v => [v.r, v.of], meld: v => [v.turn, v.turns], charades: v => [v.turn, v.turns], dontsay: v => [v.turn, v.turns], crew: v => [v.card, v.cards], doodle: v => [v.k, v.of], whosaid: v => [v.i + 1, v.total], bingo: v => [v.round, v.rounds], trivia: v => [v.n, v.total], copycat: () => null, faker: v => [v.r, v.of], rebus: v => [v.r, v.of] };
// Werewolf's night (16 Dec, on trial with the other moment clips): the sun sets over the village as night begins.
let nightKey = '';
// A reveal's spotlight (16 Dec, on trial with the other clips): two beams swing in and meet on the answer with a burst
// of light, a black clip screen-blended over the game, so the game itself stays live and readable under it. It lands
// on the beat the host says the answer (the cue's sayAt), or the moment Nice Try stamps THE TRUTH.
const BEAM_AT = {
  faker: (s, c) => s.phase === 'result' ? c?.sayAt ?? 0 : null,
  // Not on a right answer (Tom, 17 Dec playtest: the beams came after the "Nailed it!" sting as a second celebration;
  // the answer card already shows who got it and flies their coins into the score).
  trivia: (s, c) => s.phase === 'reveal' && !s.everyRes && !s.revealRight ? c?.sayAt ?? 0 : null,
  spin: s => s.phase === 'reveal' && s.result?.solved ? 300 : null,
  bluff: s => { const t = s.phase === 'lastCallReveal' && document.querySelector('.ybspot.truth'); return t ? parseFloat(t.style.getPropertyValue('--stamp')) || 0 : null; },
};
let beamKey = '', beamT = 0;
function beamClip() {
  const s = host.state, f = s && BEAM_AT[host.gameId];
  const k = f ? host.gameId + ':' + s.phase + ':' + (s.round ?? '') + ':' + (s.lc?.i ?? '') : '';
  if (k === beamKey) return;
  beamKey = k; clearTimeout(beamT); document.getElementById('beamfx')?.remove();
  if (!f || !clipsOn()) return;
  let at = null; try { at = f(s, game().cue?.(s)); } catch {}
  if (at == null || at < 0) return;
  beamT = setTimeout(() => {
    if (beamKey !== k) return;
    const v = Object.assign(document.createElement('video'), { poster: NO_POSTER, id: 'beamfx', muted: true, playsInline: true, src: 'art/clips/beam.mp4?v=1' });
    const done = () => { try { v.pause(); v.removeAttribute('src'); v.load(); } catch {} v.remove(); };
    v.onended = done; v.onerror = done; setTimeout(done, 3000);
    document.body.append(v); v.play().catch(done);
  }, Math.max(0, at - 450));   // the beams meet 0.47 s in
}
function nightClip() {
  const s = host.state;
  if (!s || host.gameId !== 'werewolf') { nightKey = ''; return; }
  const k = host.gameId + ':' + s.phase + ':' + (s.round ?? s.night ?? '');
  if (k === nightKey || momEl) return;   // another clip playing: try again on the next change
  nightKey = k;
  if (s.phase === 'night') momentClip('nightfall', '<b>Night falls</b><span>Everyone, look at your own phone</span>', holdFor);
  // …and rises on the morning (the same clip backwards), with the morning's card drawn live.
  if (s.phase === 'day') { const c = game().cue?.(s); momentClip('sunrise', `<b>${esc(c?.title || 'Morning')}</b>${c?.sub ? `<span>${esc(c.sub)}</span>` : ''}`, holdFor); }
}
function checkFinal() {
  const f = host.state && ROUNDS_OF[host.gameId], r = f ? f(game().tvView(host.state, Date.now())) : null;
  finalRound = !!(r && r[1] > 2 && r[0] === r[1] && host.state.phase !== 'over');
  document.body.classList.toggle('finalround', finalRound);
  document.body.classList.toggle('finaldouble', finalRound && game().FINAL === 2);
  if (host.state && /^final/.test(host.state.phase) && ['funny', 'trivia', 'spin'].includes(host.gameId) && !host.comeback && !finalSaid) { finalSaid = true; setTimeout(offerComeback, 3000); }   // games with their own final (Fill in the Funny, Trivia, Spin & Solve)
  if (finalRound && !finalSaid) { finalSaid = true; if (sfx.on) play('fanfare'); setTimeout(() => say(hostLine('final')), 300); flash('gold'); setTimeout(offerComeback, 4500); marquee = momentClip('showcard', `<small>${esc(game().meta.name)}</small><b>Final round!</b>${game().FINAL ? `<span>×${game().FINAL} points</span>` : ''}`, holdFor); }
}

// Extra buttons beside Pause: End game (press twice), and Hide drawing in the drawing games.
let endArmed = 0;
function vetoExtras() {
  const vbar = document.getElementById('vetobar');
  if (!vbar || !host.state) return;
  if (!vbar.querySelector('[data-host=endgame]')) vbar.insertAdjacentHTML('afterbegin', `<button class="btn ghost small ${Date.now() - endArmed < 4000 ? 'armed' : ''}" data-host="endgame">${Date.now() - endArmed < 4000 ? 'Press Back or OK again to end' : '✕ End game'}</button>`);
  skipBtn(true);
  if (['sketch', 'doodle', 'dash'].includes(host.gameId) && !vbar.querySelector('[data-host=blurdraw]')) vbar.insertAdjacentHTML('afterbegin', `<button class="btn ghost small" data-host="blurdraw">🙈 ${host.blurDraw ? 'Show' : 'Hide'} drawing</button>`);
}
// The phone remote: one player's phone (the first to join, unless turned off) can press Next, Pause and Start for the TV.
const remotePid = () => (host.settings.remote === false ? null : host.players.find(p => !p.bot)?.pid || null);

function sendViews(force) {
  if (!room) return;
  // Next pressed in the middle of a reveal: the phones are needed for the next question, so nothing holds them back.
  { const ph = host.state?.phase; if (phoneHold && ph && ph !== heldPhase && ph !== 'over' && !REVEALISH.test(ph)) phoneHold = 0; }
  if (!force && phoneHold && Date.now() < phoneHold && !host.paused) return;   // a reveal is still playing on the TV: phones hear the outcome when it has finished
  try { trackScores(); } catch (e) { reportFault(e); }
  if (kidBoosted) { kidBoosted = false; setTimeout(changed, 30); }   // the TV shows the kid bonus too
  for (const p of [...host.players, ...host.audience]) {
    if (p.bot) continue;
    let v; try { v = JSON.stringify(viewFor(p.pid)); } catch (e) { reportFault(e); continue; }   // one phone's trouble must not cost the others their screens
    if (force || lastSent[p.pid] !== v) {
      lastSent[p.pid] = v;
      sendView(p, JSON.parse(v));
    }
  }
}

// Views go out encrypted for that one phone whenever both sides have keys.
function sendView(p, view) {
  if (!p.pub || !hostKeys) return toPhone(p.pid, { t: 'view', to: p.pid, view });
  const n = (sentN[p.pid] = ++viewSeq);
  sendQ[p.pid] = (sendQ[p.pid] || Promise.resolve()).then(async () => {
    const key = await sharedKey(hostKeys.priv, p.pub);
    toPhone(p.pid, { t: 'view', to: p.pid, hpub: hostKeys.pub, enc: await seal(key, { n, view, mv: 1 }) });   // mv: this TV seals "we are moving to a new room" as well
  }).catch(() => {});
}

// Volume rows in Settings: Off, Low, Medium, Full, one step up at a time and round again.
const stepLevel = (on, k) => (!on ? 'low' : { low: 'medium', medium: 'full', full: '' }[vol[k]] ?? '');
const levelAt = (on, k) => (on ? Math.max(1, ['', 'low', 'medium', 'full'].indexOf(vol[k])) : 0);

// ---- Settings (23 Dec: pages down the left, one short page at a time, instead of 25 cards in three columns) ----
// Each page fits a TV without scrolling. Moving down the list on the left shows each page; Right or OK goes into it.
// A row's choices are all in view and OK steps to the next one, in the order shown (hostAction has to step the same way).
const SETI = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const SET_TABS = [
  ['sound', 'Sound', SETI('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>')],
  ['games', 'Games', SETI('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01"/>')],
  ['twists', 'Twists', SETI('<path d="M13 3 5 13.5h6L10 21l9-11h-6.5z"/>')],
  ['room', 'Room', SETI('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>')],
  ['screen', 'Picture', SETI('<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20h7"/>')],
  ['about', 'This screen', SETI('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>')],
  ['test', 'Testing', SETI('<path d="M9.5 3.5h5M10.5 3.5v6L5.5 18a1.8 1.8 0 0 0 1.6 2.5h9.8a1.8 1.8 0 0 0 1.6-2.5l-5-8.5v-6M8 15h8"/>')],
];
let setTab = 'sound';
// Testing tools are ours: admin-linked screens, ?flag, ?cliplab and local test pages. A customer adds bots on the join screen.
const TEST_TAB = () => FLAG_ROW() || tq.has('cliplab') || tq.has('local');
const setOnOff = (id, name, note, on, off = '') => `<button class="setrow ${on && !off ? 'on' : ''}" data-host="${id}" ${off ? 'disabled' : ''}><span><b>${name}</b><i>${off || note}</i></span><em class="setsw">${on && !off ? 'On' : 'Off'}</em></button>`;
const setPick = (id, name, note, list, i) => `<button class="setrow" data-host="${id}"><span><b>${name}</b><i>${note}</i></span><em class="setseg">${list.map((x, k) => `<u data-i="${k}" class="${k === i ? 'on' : ''}">${x}</u>`).join('')}</em></button>`;
const setOpen = (id, name, note, label) => `<button class="setrow" data-host="${id}"><span><b>${name}</b><i>${note}</i></span><em class="setgo">${label}</em></button>`;
const VOLS = ['Off', 'Low', 'Medium', 'Full'];
const SET_PAGES = {
  sound: () => setPick('voice', 'Host voice', 'The voice that runs the show', VOLS, levelAt(voice.on, 'voice'))
    + setPick('music', 'Music', 'In the menu and during games', VOLS, levelAt(host.settings.music, 'music'))
    + setPick('sfx', 'Sound effects', 'Buzzers, drumrolls and cheers', VOLS, levelAt(sfx.on, 'fx'))
    + setOnOff('banter', 'Host jokes', 'Extra one-liners between rounds', host.settings.banter !== false)
    + setOnOff('captions', 'Captions', "The host's words on screen", captions.on),
  games: () => setOnOff('kids', 'Kids mode', 'Family-safe prompts only', host.settings.kids)
    + setPick('short', 'Game length', 'How many rounds each game runs', ['Short', 'Normal', 'Long'], host.settings.short ? 0 : host.settings.long ? 2 : 1)
    + setPick('relaxed', 'Timers', host.settings.notimers ? 'Waits for everyone. Fast games keep their clock' : host.settings.relaxed ? 'Half again as long for every answer' : 'A clock on every answer', ['Normal', 'Relaxed', 'Off'], host.settings.notimers ? 2 : host.settings.relaxed ? 1 : 0)
    + setOnOff('autonext', 'Move on automatically', host.settings.auto === false ? 'Someone presses Next after each round' : 'The next round starts without pressing Next', host.settings.auto !== false)
    + setOnOff('noUS', 'U.S. trivia', 'Questions mostly Americans would know', !host.settings.noUS)
    + setOnOff('howto', 'First-game tips', 'Short reminders while a game is new to you', host.settings.howto),
  twists: () => setOnOff('twists', 'Twists', 'Double rounds and other surprises during games', host.settings.twists !== false)
    + setOnOff('sharp', 'Slow down a rival', "Twists that jam another player's phone for a moment", host.settings.sharp !== false, host.settings.twists === false ? 'Needs Twists turned on' : '')
    + setOnOff('nighttwist', 'Twist of the night', twistNow() ? `Tonight: ${NIGHT_TWISTS[twistNow()][1]}` : 'One silly change that lasts all night', host.settings.nightTwist !== false)
    + setOnOff('sock', 'Odd Sock', 'Answer alone and wear the sock: 1 night point off', host.settings.sock !== false)
    + setOnOff('coop', 'Everyone vs. the TV', "One team, playing to beat this TV's past scores", host.settings.coop),
  room: () => { const r = remotePid(), n = r && host.players.find(p => p.pid === r)?.name; return setOnOff('remote', 'Phone remote', n ? `${esc(n)} can press Next and Pause` : 'The first player to join can press Next and Pause', host.settings.remote !== false)
    + setOnOff('photos', 'Selfie characters', 'Play as a photo of yourself. Never saved or shared', PHOTOS_ON())
    + setOpen('newcode', 'New room code', "Everyone's phone follows by itself", 'Change'); },
  screen: () => setPick('smooth', 'Smooth mode', smooth.mode === 'auto' ? `Turns on if this TV can't keep up${smooth.on ? ' (it is on now)' : ''}` : smooth.mode === 'on' ? 'Fewer effects, smoother play' : 'Every effect, even on a slow TV', ['Auto', 'Always', 'Off'], { auto: 0, on: 1, off: 2 }[smooth.mode] ?? 0)
    + setOnOff('calm', 'Less motion', 'No flying, shaking or spinning', host.settings.calm)
    + setOnOff('streamer', 'Hide the room code', 'For when you share this screen online', host.settings.streamer),
  about: () => (host.tally?.games.length ? setOpen('awards', "Tonight's awards", 'Who has earned what so far', 'Open') : '')
    + setOpen('trophies', 'Trophies', 'Records and past winners on this screen', 'Open')
    + (SHOP ? setOpen('code', owned().screen ? 'Access code' : 'Enter an access code', owned().screen ? 'A code is in use on this screen' : 'If you were given one', owned().screen ? 'In use' : 'Enter') : '')
    + setOpen('update', 'Version', esc(verNote()), verState.same === false ? 'Update' : 'Reload')
    + setOnOff('share', 'Help improve survey games', 'Sends typed answers, never names', host.settings.share !== false)
    + setOpen('privacy', 'Privacy', 'What we collect and how it is used', 'Read'),
  test: () => setOpen('testvoice', 'Test voice', 'Plays one of the host\'s lines', 'Play')
    + setOpen('addtestbot', 'Add a test bot', `Fills a seat in any game. In the room now: ${host.players.filter(p => p.bot).length}`, 'Add')
    + (host.players.some(p => p.bot) ? setOpen('clearbots', 'Remove bots', 'Sends every bot home', 'Remove') : '')
    + (owned().admin || tq.has('cliplab') ? setOpen('cliplab', 'Clip test', 'Measures how smoothly this screen plays clips', 'Run') + setOpen('kicklab', 'Shoot-out test', 'Medal Rush penalties: pictures against live 3D', 'Run') : '')
    + (owned().admin ? setOnOff('lanes', 'Private lines', 'Each phone gets its own line to this TV: far fewer messages', linesOn()) : '')
    + (FLAG_ROW() ? setOnOff('flags', 'Flag button on phones', 'Phones can flag a moment, with a note', host.settings.flags) : ''),
};
const settingsTabs = () => SET_TABS.filter(t => t[0] !== 'test' || TEST_TAB());
function settingsHtml() {
  const tabs = settingsTabs(); if (!tabs.some(t => t[0] === setTab)) setTab = 'sound';
  return `<div class="lobby one setlobby"><section class="panel settings">
    <nav class="setnav" data-navcol><h2>Settings</h2>${tabs.map(([id, name, icon]) => `<button class="settab ${id === setTab ? 'on' : ''}" data-host="set:${id}" ${id === setTab ? 'aria-current="page"' : ''}>${icon}<span>${name}</span></button>`).join('')}
      <button class="settab setback" data-host="menu">${SETI('<path d="M19 12H5M11 6l-6 6 6 6"/>')}<span>Back to games</span></button></nav>
    <div class="setpage" data-navcol>${SET_PAGES[setTab]()}</div>
  </section></div>`;
}
// Changes the page without redrawing the list on the left, so the remote's highlight glides down it.
function showSetTab(id) {
  const page = app.querySelector('.setpage'); if (!page || !SET_PAGES[id]) return;
  setTab = id; page.innerHTML = SET_PAGES[id](); page.scrollTop = 0;
  app.querySelectorAll('.setnav .settab').forEach(b => { const on = b.dataset.host === 'set:' + id; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  bindSettings();
}
function bindSettings() {
  app.querySelectorAll('.setpage [data-host]').forEach(b => (b.onclick = () => hostAction(b.dataset.host)));
  app.querySelectorAll('.settab[data-host^="set:"]').forEach(b => (b.onfocus = () => { const id = b.dataset.host.slice(4); if (id !== setTab) showSetTab(id); }));
  // A mouse or a finger can press the very choice it wants.
  app.querySelectorAll('.setseg').forEach(seg => { const all = [...seg.children], row = seg.closest('.setrow').dataset.host; all.forEach((u, i) => (u.onclick = e => { e.stopPropagation(); const at = all.findIndex(x => x.classList.contains('on')); for (let k = (i - at + all.length) % all.length; k > 0; k--) hostAction(row); })); });
}

// Relaxed timers: every new countdown gets 50% longer.
// No timers (5 Dec, Tom's step 3): while people are answering, the clock is held (pushed an hour out and hidden), so
// the screen waits until everyone is in (the game moves on by itself then) or someone presses Next. Only the first
// clock of each screen is held: when a game sets a short one because everyone has answered, that one runs.
// Games where the clock is the game (a fuse, a dance, a race, a clue-giver's turn) keep their clocks.
const CLOCK_GAMES = ['boat', 'stunt', 'getaway', 'groan', 'flashlight', 'lob', 'hide', 'potato', 'freeze', 'shake', 'clock', 'copycat', 'memory', 'bowl', 'dontsay', 'charades', 'dash', 'grid', 'letters', 'hunt', 'bomb', 'rps', 'thinice', 'medals', 'pie', 'bumpoff', 'bridge', 'control', 'describe', 'debate', 'trivia', 'crowd', 'auction', 'ducks', 'spin', 'bingo', 'blackjack', 'hearts', 'gofish'];
const HELD = 3600e3;
let heldKey = '', stretchedFor = 0, hurrySaid = 0;
const noTimersHere = () => { const s = host.state; return !!(host.settings.notimers && s && !CLOCK_GAMES.includes(host.gameId) && !SECRET.includes(host.gameId) && s.phase !== 'turn' && timesUpFits(s.phase)); };
const clockHeld = () => !!(host.settings.notimers && host.state?.deadline && host.state.deadline - Date.now() > HELD / 2);
function stretch() {
  const s = host.state;
  if (s?.deadline && noTimersHere()) {
    const k = [host.gameId, s.phase, s.round ?? '', s.n ?? '', s.t ?? '', s.day ?? '', s.q?.q ?? ''].join('|');
    if (k !== heldKey) { heldKey = k; s.deadline = Date.now() + HELD; stretchedFor = s.deadline; return; }
  }
  const f = (host.settings.relaxed ? 1.5 : 1) * (twistNow() === 'speed' && timesUpFits(s?.phase) ? 0.7 : 1);
  if (f === 1 || !s?.deadline || s.deadline === stretchedFor) return;
  const now = Date.now();
  if (s.deadline > now) s.deadline = Math.round(now + (s.deadline - now) * f);
  stretchedFor = s.deadline;
}

let fresh = false;
let lastEventId = 0;
let lastViewKey = '';
const viewKey = v => JSON.stringify({ ...v, left: 0 });
// Games that talk to our server from the TV (A to Boom's word bank): they get a way to call it. Never from test pages.
const LOCAL_TV = /[?&](local|demo)\b/.test(location.search) || /^(localhost|127\.)/.test(location.hostname);
const wordsFn = body => fetch(PARTY_FN + '-words', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: PARTY_KEY }, body: JSON.stringify({ ...body, ...(body.action === 'add' ? { tv: tvId() } : {}) }) }).then(r => (r.ok ? r.json() : null));
// "Ready" on the phones for talk-it-over steps (Tom, 3 Dec, from Category Crasher to the other hidden-role games): a game lists
// the steps in meta.readyPhases; once every player who is still in has tapped Ready, the game moves on as if the
// remote's Next had been pressed. A game can say who counts with readyWho(s) (Werewolf: the living).
let readyKey = '', readySet = new Set();
function readyStep() { const s = host.state, G = s && game(); return s && G?.meta?.readyPhases?.includes(s.phase) ? `${host.gameId}|${s.phase}|${s.round ?? ''}|${s.day ?? ''}|${s.r ?? ''}|${s.t ?? ''}` : ''; }
function readyWhoNow() { const s = host.state, G = game(), here = x => !host.players.some(p => p.pid === x && p.away); try { const w = G.readyWho?.(s); if (Array.isArray(w)) return w.filter(here); } catch {} return host.players.map(p => p.pid).filter(here); }   // nobody waits for a Ready from someone who has left
function readyFor(pid) {
  const k = readyStep(); if (!k) return {};
  if (k !== readyKey) { readyKey = k; readySet = new Set(); }
  const who = readyWhoNow(); if (!who.includes(pid)) return {};
  return { _ready: { mine: readySet.has(pid), n: who.filter(x => readySet.has(x) || String(x).startsWith('bot-')).length, of: who.length, label: game().meta.readyLabel || '' } };   // readyLabel: a game's own wording (Letter Lists: Looks good)
}
function readyTap(pid) {
  const k = readyStep(); if (!k) return;
  if (k !== readyKey) { readyKey = k; readySet = new Set(); }
  readySet.add(pid);
  const who = readyWhoNow();
  if (who.length && who.every(x => readySet.has(x) || String(x).startsWith('bot-'))) { readyKey = ''; hostAction('next'); }
  else sendViews();
}
// One "already asked" memory for the games that share questions: every question any of them asks is remembered on this
// TV, so the next one doesn't ask it again soon (review #13). Trivia Board and Closest Wins joined on 25 Dec, because
// Trivia Board's newer categories reuse questions from the shared quiz bank and from Closest Wins, so a family that
// played Trivia Board and then one of the others could meet the same question twice in a night.
const QBANK = ['gold', 'haunted', 'trivia', 'estimate'];   // Haunted Quiz draws from the same bank since 7 Dec
let lastAsked = '';
function noteAsked() {
  const s = host.state; if (!s || !QBANK.includes(host.gameId)) return;
  // Each of these games says what it is asking right now (askedNow); the old shapes stay as a fallback.
  const q = game()?.askedNow?.(s) || s.q?.q || (Array.isArray(s.qs) ? s.qs[s.n]?.q : '') || s.asking || '';
  if (!q || q === lastAsked) return; lastAsked = q;
  const list = (store.get('pg-asked') || []).filter(x => x !== q); list.push(q); store.set('pg-asked', list.slice(-300));
}
// Somebody who arrives mid-game (23 Dec): a game that says when a newcomer fits (seatNow, js/games/seat.js) seats them at the
// next such moment; until then they watch, and their phone says so.
const canSeat = () => { try { return !game().seatNow || !!game().seatNow(host.state); } catch { return false; } };
const seatSoon = () => !!host.state && host.state.phase !== 'over' && !!game()?.seatNow && host.players.length < game().meta.max;
function seatLate() {
  if (!host.audience.length || !seatSoon() || !canSeat()) return false;
  const p = host.audience.shift(); host.players.push(p); ensureFaces();
  game().addPlayer(host.state, { pid: p.pid, name: p.name });
  play('join'); say(hostLine('join')); lastSent[p.pid] = null; changed();
  return true;
}
function changed() {
  try { beforeDraw(); } catch (e) { gameFault(e, 'draw'); save(); }
  render();
  fresh = false;
  sendViews();
}
function beforeDraw() {
  noteAsked();
  try { if (host.state) game()?.onTv?.(host.state, { wordsFn, local: LOCAL_TV }); } catch {}
  // Scores as they stood before this update: if this update ends the game, the count-up starts from them.
  if (host.state && host.state.phase !== 'over') { const l = sortedStand(); if (l) preOver = Object.fromEntries(l.map(r => [r.name, r.score])); }
  ensureFaces();
  applyTwist();
  stretch();
  save();
  if (host.state) {
    const key = host.state.phase + host.state.round;
    if (key !== lastPhase) {
      wipe.from = lastPhase; lastPhase = key; fresh = true; host.blurDraw = false;
      holdMusic(1);   // a game's own music level (Spin a Yarn's reveal) lasts one screen
      if (/reveal|result|scores/.test(host.state.phase)) {
        // Once a game, the host remarks on a runaway leader or a very close race; otherwise an occasional lead-in.
        const l = scoreList(), a = l?.[0]?.score, b = l?.[1]?.score;
        if (!saidLead && l && l.length >= 3 && a >= 4 && (a - b) / a > 0.45) { saidLead = true; banter('runaway'); }
        else if (!saidLead && l && l.length >= 3 && a >= 6 && (a - b) / a < 0.05 && a !== b) { saidLead = true; banter('close'); }
        else banter('reveal', 0.3);
      }
      announce();
    }
    const ce = game().cueEvent?.(host.state);
    if (ce && ce.id !== lastEventId) {
      lastEventId = ce.id;
      // A game's own rendered moment (The Cookie Jar's jar): the clip covers the screen, the clock waits, and the
      // sound lands on the clip's hit (`clipDelay`) instead of at once. With clips off the game's drawn version shows.
      const clipWait = ce.clip && momentClip(ce.clip, ce.live || '', holdFor) ? ce.clipDelay || 0 : 0;
      if (ce.shout) shout(ce.shout, ce.shoutAt ?? ((ce.delay || 0) + clipWait));
      setTimeout(() => { if (sfx.on) { if (ce.sound) play(vary(ce.sound), { loud: !!ce.loud }); if (ce.react) setTimeout(() => play(ce.react), 350); } if (ce.fx) flash(ce.fx); if (ce.say) say(maskLine(ce.say, host.hidden), false, !!ce.low); if (ce.shot) shot(ce.shot); }, (ce.delay || 0) + clipWait);
    }
  }
  twWatch();
  checkFinal(); nightClip(); beamClip();
  countNight();
}

// A mistake in one game must not take the game night with it (Tom, 23 Dec). Before this, an error while drawing left the
// TV on an old screen while the phones went on, and an error in the clock came back every second with no way forward.
// Now the error is still reported (thrown again on its own, so the admin page and the browser tests see it, once each),
// the phones keep getting their screens, and a bar on the TV offers Next, or the way back to the games if Next fails too.
// test/fault-e2e.mjs plants each kind of error.
const faultsSaid = new Set(); let trouble = null, tickFails = 0;   // trouble: { kind: 'draw' | 'tick' | 'next', at: the step it happened on }
const stepKey = () => [host.gameId, host.state?.phase, host.state?.round ?? '', host.state?.n ?? ''].join('|');
function reportFault(e) {
  const k = host.gameId + '|' + (e?.message || e);
  if (faultsSaid.has(k)) return; faultsSaid.add(k);
  setTimeout(() => { throw e; });
}
function gameFault(e, kind) { reportFault(e); if (host.state) { const at = stepKey(); if (!(trouble?.kind === 'next' && trouble.at === at)) trouble = { kind, at }; troubleBar(); } }
function troubleBar() {
  if (trouble && (!host.state || trouble.at !== stepKey())) trouble = null;
  let el = document.getElementById('gamefault');
  if (!trouble) return el?.remove();
  const out = trouble.kind === 'next' || host.state.phase === 'over', act = out ? 'lobby' : 'next';
  if (el?.dataset.act === act) return;
  el?.remove();
  el = Object.assign(document.createElement('div'), { id: 'gamefault' }); el.dataset.act = act; el.setAttribute('role', 'status');
  el.innerHTML = `<span>${out ? 'This game hit a problem.' : 'This screen hit a problem. Scores are safe.'}</span><button class="btn" data-host="${act}">${out ? 'All games' : 'Next'}</button>`;
  el.querySelector('button').onclick = () => hostAction(act);
  document.body.append(el);
}
// What the TV shows now, as a key: 'fault' when the game can't say, so the screen isn't redrawn every second for it.
const viewKeyNow = () => { try { return viewKey(tvView()); } catch (e) { gameFault(e, 'draw'); return 'fault'; } };

// ---------- twists, made impossible to miss ----------
// When a player uses a twist on someone, its icon flies across the TV from their character to the victim's, lands
// with a thump, and a banner says who did what to whom. Shots queue up, so several in one round each get their moment.
const shots = []; let shooting = false; const twSeen = new Set(), twCalls = new Map();
function shot(x) { if (document.querySelector('.ceremony')) return;   // the game is over: a twist is no longer news
  shots.push(x); if (!shooting) nextShot(); }
function nextShot() {
  // A twist being played is news only until its round is scored: one still waiting by then is dropped, not shown over the results.
  let x = shots.shift(); while (x?.play !== undefined && (host.state?.tw?.n !== x.play || twSeen.has('e' + x.play))) x = shots.shift();
  if (!x) { shooting = false; document.body.classList.remove('twhold'); return; }
  if (x.names) { const n = x.names.length > 3 ? [...x.names.slice(0, 2), `${x.names.length - 2} more`] : x.names; x.text = `${n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0]} played a twist too!`; }
  shooting = true;
  const who = n => n && document.querySelector(`.stage [data-who="${CSS.escape(n)}"], .roster [data-who="${CSS.escape(n)}"], [data-who="${CSS.escape(n)}"]`);
  const A = who(x.from), B = who(x.to), mid = { x: innerWidth / 2, y: innerHeight * 0.42 };
  const at = el => { if (!el) return mid; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const a = at(A), b = x.to ? at(B) : mid;
  // A twist being played stops the clock for a moment: every deadline moves back by the length of the announcement.
  if (x.hold && host.state?.deadline > Date.now() && !host.paused) { shiftTimes(host.state, x.hold); coverUntil = Math.max(coverUntil, Date.now() + x.hold); save(); sendViews(); }   // the TV's clock stands still meanwhile (viewNow), so the pause is seen
  const faceOf = n => { const p = n && host.players.find(q => q.name === n); return p ? `<b class="twface" style="--pc:${p.face?.[1] || '#232a5c'}">${faceHtml(p.face, '🙂', 'happy')}</b>` : ''; };
  const ban = document.createElement('div'); ban.className = 'twban ' + (x.tone || '') + (x.call ? ' call' : '');
  ban.innerHTML = x.call ? `<div class="twcallrow">${faceOf(x.from)}<i class="twslot">${x.icon}</i>${x.to ? faceOf(x.to) : ''}</div><span>${esc(x.text)}</span>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}` : `<i>${x.icon}</i><span>${esc(x.text)}</span>`;
  document.body.appendChild(ban);
  if (x.call) return callShot(x, ban);
  const fly = document.createElement('div'); fly.className = 'twfly'; fly.textContent = x.icon; fly.style.left = a.x + 'px'; fly.style.top = a.y + 'px'; document.body.appendChild(fly);
  if (sfx.on) play('twist');
  if (x.from && !x.self) feel(x.from, 'happy', 2200, 'avpop');
  const dx = b.x - a.x, dy = b.y - a.y, lift = Math.min(-120, -Math.abs(dx) * 0.25);
  const anim = fly.animate([
    { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', offset: 0 },
    { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 + lift}px)) scale(1.7) rotate(360deg)`, offset: 0.55 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${x.miss ? 0.9 : 1.15}) rotate(${x.spin === false ? 720 : 1080}deg)`, offset: 1 },
  ], { duration: document.body.classList.contains('calm') ? 1 : 1100, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' });
  anim.onfinish = () => {
    if (x.miss) fly.animate([{ opacity: 1, transform: getComputedStyle(fly).transform }, { opacity: 0, transform: `translate(calc(-50% + ${dx + 160}px), calc(-50% + ${dy - 200}px)) rotate(1400deg)` }], { duration: 500, fill: 'forwards' });
    else { fly.classList.add('hit'); if (B) replayClass(B, 'twhit'); if (x.to) feel(x.to, x.tone === 'win' ? 'wow' : 'sad', 2400, 'avhop'); if (x.self && x.from) feel(x.from, x.tone === 'win' ? 'happy' : 'sad', 2400, 'avpop'); if (sfx.on) play(x.land || 'stamp'); flash(x.tone === 'win' ? 'gold' : 'shake'); }
    setTimeout(() => { fly.remove(); ban.classList.add('out'); setTimeout(() => ban.remove(), 400); nextShot(); }, x.miss ? 900 : 1300);
  };
}
// A twist being played, in three beats (Tom, 10 Dec: "the game should sort of pause, then the twist should move from
// the player who sent it to the receiving player, and announce what it means"): the game dims and its clock stops;
// the two faces come up and the twist's icon flies from the sender's face to the target's (or pops onto a player's
// own face for a double down); as it lands, the host calls it and the words say what it will do. Reading time after.
const CALL_FLY = 1100, CALL_READ = 3400;
function callShot(x, ban) {
  document.body.classList.add('twhold');
  const calm = document.body.classList.contains('calm');
  const faces = ban.querySelectorAll('.twface'), slot = ban.querySelector('.twslot');
  const from = x.both ? slot : faces[0], to = x.to && !x.both ? faces[1] : slot;   // both: two players, one outcome; neither did it to the other
  setTimeout(() => {
    const ctr = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const a = from ? ctr(from) : ctr(slot), b = to ? ctr(to) : a;
    const fly = document.createElement('div'); fly.className = 'twfly'; fly.textContent = x.icon; fly.style.left = a.x + 'px'; fly.style.top = a.y + 'px'; document.body.appendChild(fly);
    if (sfx.on) play('twist');
    if (x.from && !x.self) feel(x.from, 'happy', 2200, 'avpop');
    const dx = b.x - a.x, dy = b.y - a.y, lift = x.self ? -180 : Math.min(-140, -Math.abs(dx) * 0.4);
    const anim = fly.animate([
      { transform: 'translate(-50%,-50%) scale(.5) rotate(0deg)', offset: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 + lift}px)) scale(1.6) rotate(360deg)`, offset: 0.55 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9) rotate(720deg)`, offset: 1 },
    ], { duration: calm ? 1 : CALL_FLY, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' });
    anim.onfinish = () => {
      fly.classList.add('hit'); if (to) replayClass(to, 'twhit');
      if (x.to) feel(x.to, x.tone === 'win' ? 'wow' : 'sad', 2400, 'avhop'); if (x.from && (!x.to || x.both)) feel(x.from, x.tone === 'win' ? 'happy' : 'sad', 2400, 'avpop');
      if (sfx.on) play(x.land || 'stamp'); flash(x.tone === 'win' ? 'gold' : 'shake');
      ban.classList.add('told'); if (x.line) say(x.line);
      setTimeout(() => fly.remove(), 500);
      setTimeout(() => { ban.classList.add('out'); setTimeout(() => ban.remove(), 400); if (!shots.some(y => y.call)) document.body.classList.remove('twhold'); nextShot(); }, x.read || CALL_READ);
    };
  }, 450);
}
// The shared twist kit keeps its choices secret until they land, so the TV watches the game's state for the two
// moments to show: a freeze taking hold as a round opens, and steals and double downs when a round is scored.
// Whoever has played a twist this round wears its mark on their character until the round is over.
function twBadges() {
  const t = host.state?.tw, by = {}; if (t && !t.rights) for (const pl of t.plays || []) { const n = host.state.players.find(p => p.pid === pl.pid)?.name; if (n) by[n] = pl.kind === 'jam' && t.jamCfg ? t.jamCfg.icon : TW_ICON[pl.kind]; }
  document.querySelectorAll('[data-who]').forEach(el => { const m = by[el.dataset.who]; if (m) el.dataset.tw = m; else delete el.dataset.tw; });
}
function twWatch() {
  const s = host.state, t = s?.tw; if (!t || !s.players) return;
  const nm = pid => s.players.find(p => p.pid === pid)?.name;
  const fk = 'f' + t.n;
  if (Object.keys(t.frozen || {}).length && !twSeen.has(fk)) { twSeen.add(fk); for (const [pid, by] of Object.entries(t.frozen)) { noteTwist(host.stats, { kind: 'freeze', from: nm(by), to: nm(pid) }); shot({ from: nm(by), to: nm(pid), icon: '🧊', text: `${nm(by)} froze ${nm(pid)}!`, land: 'thud' }); } }
  // A twist the moment it is played: named out loud, with both characters, while the clock waits.
  const U = t.unit || 100, CALL = {
    // Says what the stake needs in this game (Tom, 10 Dec: "they animate well but I have no idea what they are doing").
    down: (A) => ({ text: `${A} doubles down!`, sub: `If they ${t.bar}, their points double. If not, they lose ${U}.`, line: 'Double down!' }),
    steal: (A, B) => ({ text: `${A} is out to steal from ${B}!`, sub: `If ${A} can ${t.bar} and ${B} can't, ${A} takes ${U} from ${B}.`, line: 'A steal is on!' }),
    freeze: (A, B) => ({ text: `${A} freezes ${B}!`, sub: 'Five seconds on ice at the start of the next round.', line: 'Somebody is getting frozen!' }),
    jam: (A, B) => ({ text: `${A} ${t.jamCfg?.verb || 'jammed'} ${B}!`, sub: t.jamCfg?.what || '', line: '' }),
    bet: (A, B) => ({ text: `${A} is backing ${B}!`, sub: `${B} tops the round: +${U}. If not: −${Math.round(U / 2)}.`, line: 'A side bet is in!' }),
  };
  for (const pl of t.plays || []) {
    const k = 'p' + t.n + '.' + pl.pid; if (twSeen.has(k)) continue; twSeen.add(k);
    const A = nm(pl.pid), B = pl.target ? nm(pl.target) : '';
    // Two get the full announcement; everyone after that shares one short one (play-test, 23 Dec: with 20 players eleven double
    // downs in a row stopped the clock for a minute). Each still wears the mark on their character.
    const ck = 'c' + t.n, calls = twCalls.get(ck) || 0; twCalls.set(ck, calls + 1);
    if (calls >= 2) { const sum = shots.find(y => y.names && y.play === t.n); if (sum) sum.names.push(A); else if (!twSeen.has(ck)) { twSeen.add(ck); shot({ play: t.n, names: [A], hold: 1600, self: true, icon: TW_ICON[pl.kind] || '🎲', land: 'stamp', tone: 'win' }); } continue; }
    shot({ play: t.n, call: true, hold: 5300, from: A, to: B || undefined, self: !B, icon: pl.kind === 'jam' && t.jamCfg ? t.jamCfg.icon : TW_ICON[pl.kind], ...CALL[pl.kind](A, B), land: 'stamp', tone: 'win' });
  }
  // How a double down came out, with the player's face and the goal they staked on, in words.
  const downShot = e => ({ call: true, hold: 5300, from: nm(e.pid), self: true, icon: '⚡', text: e.ok ? `${nm(e.pid)}'s double down paid: +${e.n}!` : e.n ? `${nm(e.pid)}'s double down missed: −${e.n}` : `${nm(e.pid)}'s double down missed`, sub: e.ok ? `They had to ${t.bar}, and they did. Points doubled.` : `They had to ${t.bar}.${e.n ? '' : ' Nothing to lose yet.'}`, tone: e.ok ? 'win' : 'lose', land: e.ok ? 'coins' : 'lose' });
  const uk = 'u' + t.n;
  if (t.underdog && !twSeen.has(uk)) { twSeen.add(uk); noteTwist(host.stats, { kind: 'underdog', from: nm(t.underdog) }); shot({ from: nm(t.underdog), self: true, icon: '🎁', text: `A boost for ${nm(t.underdog)}: +1 ${t.jamCfg || t.sharp ? 'of each twist' : 'Double down'}!`, tone: 'win', land: 'coins' }); }
  // A game that settles stakes one answer at a time (t.each): each outcome is announced on its own, after the reveal.
  if (t.each) (t.events || []).forEach((e, i) => { const k = 'e' + t.n + '.' + i; if (twSeen.has(k)) return; twSeen.add(k); noteTwist(host.stats, { ...e, from: nm(e.pid) }); setTimeout(() => shot(downShot(e)), t.each); });
  const ek = 'e' + t.n;
  if (!t.each && ((t.events || []).length || t.rights) && s.settled !== false && !twSeen.has(ek)) {
    twSeen.add(ek);
    // Everyone right or everyone wrong earns a remark from the host (when the twists themselves had nothing to say).
    if (t.rights && t.rights.of >= 3 && !t.events.length && ((t.rights.right === 0 && !t.rights.scored) || t.rights.right === t.rights.of)) { const line = t.rights.right ? 'allright' : 'allwrong'; setTimeout(() => banter(line, 0.7), 2600); }   // read now: the next round clears t.rights before the timer fires
    // At most two announcements over a reveal (8 Dec, Tom: decision C069; at 20 players they piled up over the answer).
    // The biggest swing goes first; past two, the second slot sums up the rest. Every twist still counts in the stats.
    for (const e of t.events) noteTwist(host.stats, { ...e, from: nm(e.pid), to: nm(e.target) });
    const big = [...t.events].sort((x, y) => (y.n || 0) - (x.n || 0) || (y.ok ? 1 : 0) - (x.ok ? 1 : 0));
    const show = big.length > 2 ? big.slice(0, 1) : big;
    // Two double downs that went the same way share one card, and a second card is shorter: two full ones hid the answer for ten seconds (24 Dec).
    const pair = show.length === 2 && show.every(e => e.kind === 'down' && e.ok === show[0].ok) ? show : null;
    if (pair) { const [a, b] = pair, amt = e => `${nm(e.pid)} ${e.n ? (e.ok ? '+' : '−') + e.n : '0'}`; shot({ ...downShot(a), to: nm(b.pid), both: true, text: a.ok ? 'Two double downs paid!' : 'Two double downs missed', sub: `They had to ${t.bar}. ${a.n || b.n ? `${amt(a)}, ${amt(b)}.` : 'Nothing to lose yet.'}` }); }
    for (const [i, e] of (pair ? [] : show).entries()) {
      if (e.kind === 'bet') shot({ hold: 2300, from: nm(e.pid), to: nm(e.target), icon: '🎲', text: e.ok ? `${nm(e.pid)} backed ${nm(e.target)}: +${e.n}!` : (e.n ? `${nm(e.pid)} backed ${nm(e.target)} and lost ${e.n}` : `${nm(e.pid)} backed the wrong horse`), tone: e.ok ? 'win' : 'lose', miss: !e.ok, land: 'coins' });
      else if (e.revenge) shot({ hold: 2300, from: nm(e.pid), to: nm(e.target), icon: '🔥', text: `Revenge! ${nm(e.pid)} took ${e.n} back from ${nm(e.target)}!`, land: 'coins' });
      else if (e.kind === 'down') shot(i ? { ...downShot(e), hold: 3700, read: CALL_READ - 1600 } : downShot(e));
      else shot({ hold: 2300, from: nm(e.pid), to: nm(e.target), icon: '🎯', text: e.ok && !e.n ? `${nm(e.pid)} beat ${nm(e.target)}, who had nothing to steal` : e.ok ? `${nm(e.pid)} stole ${e.n} from ${nm(e.target)}!` : `${nm(e.pid)}'s steal on ${nm(e.target)} missed!`, miss: !e.ok, land: 'coins' });
    }
    if (big.length > 2) shot({ hold: 1600, self: true, icon: '🎲', text: `…and ${big.length - 1} more twists settled. Check the scores!`, land: 'coins' });
  }
}

// Design rule 8: the same moment never sounds the same twice running. A cue's sound is swapped for one of its
// stand-ins, in turn. Title cards and the big game-over fanfare keep their own sound.
const SOUND_KIN = { join: ['join', 'pop', 'lockin'], vote: ['vote', 'stamp', 'pop'], safe: ['safe', 'points', 'lockin'], stamp: ['stamp', 'pop', 'lockin'], tick: ['tick', 'pop'], lose: ['lose', 'death', 'sting-comic'], lockin: ['lockin', 'stamp', 'pop'] };
const kinTurn = {};
const vary = (name, title) => { const kin = !title && SOUND_KIN[name]; if (!kin) return name; kinTurn[name] = ((kinTurn[name] ?? -1) + 1) % kin.length; return kin[kinTurn[name]]; };
// Sound effect first, then the narrator once it has played.
let sayTimer = null;
// The game's opening line ("Welcome to Stone Face! ...") is not cut short by the next line when everyone answers in a
// few seconds (19 Dec review: six games lost the end of their welcome); the next line waits behind it instead.
let openerDue = false;
function announce() {
  const g = game(), s = host.state;
  let c = g.cue ? g.cue(s) : null;
  // The title was shown before the ready screen: it doesn't come twice. A first card with words of its own ("Fact 1") stays.
  if (introArt && titled) { introArt = false; if (c?.title === g.meta.name) c = { ...c, title: undefined }; }
  clearTimeout(sayTimer);
  stopAmbient();
  // At game over the winners' ceremony brings its own drumroll and music, so the game's own end fanfare is left out
  // (Tom's flag, 1 Dec: lots of overlapping music at the end of Fill in the Funny).
  const willCeremony = s.phase === 'over' && (!ownEnd() || squadOn()) && !matchMedia('(prefers-reduced-motion: reduce)').matches && (endList() || teamEnd() || squadOn());
  if (c && sfx.on) {
    if (c.sound && !willCeremony) play(vary(c.sound, c.title));
    if (c.after) setTimeout(() => play(vary(c.after)), c.wait - 500);
    if (c.ambient) setTimeout(startAmbient, c.wait);
  }
  const line = g.narration(s);
  if (openHold?.pending) { if (line) { openHold.pending = false; openHold.at = Date.now(); openHold.min = Date.now() + ((c && sfx.on ? c.wait : 0) || 0) + 1500; } else openHold = null; }
  // Game over with a score table: the shared winners' ceremony replaces the game's own title card.
  // First the last points land: a short "Final scores" count-up (Tom, 30 Nov: a big last roll jumped straight to the
  // winner), then the ceremony.
  const ending = s.phase === 'over' && (!ownEnd() || squadOn()) && !matchMedia('(prefers-reduced-motion: reduce)').matches && (endList() || teamEnd() || squadOn());
  if (ending) {
    const counted = () => { if (host.state?.phase !== 'over') return; const wait = finalCount(); if (wait) setTimeout(go, wait); else go(); };
    const go = () => { if (host.state?.phase !== 'over') return; if (!ceremony()) { say(maskLine(line, host.hidden)); return; }
      sayTimer = setTimeout(() => say(maskLine(line, host.hidden)), 4200);
      const l = bestFirst(scoreList()); setTimeout(() => { if (host.state?.phase === 'over' && !squadOn()) banter(l && numOf(l[0]) === numOf(l[1]) ? 'tie' : 'winner'); }, 8000); };
    // The last big card (Werewolf's "Who were the wolves?", Crooked Crew's traitors) turns and clears before anything
    // else covers it (8 Dec, Tom: decision C143). It waits for the hold, then for the card to leave; 25 s at most.
    // The end screen (drawn under it all) stays hidden until the next overlay has faded in, or it would show in the gap.
    const t0 = Date.now(); document.body.classList.add('endwait');
    const afterCard = () => { if (host.state?.phase !== 'over') return document.body.classList.remove('endwait'); if ((revealHold || document.getElementById('bigreveal')) && Date.now() - t0 < 25000) return setTimeout(afterCard, 300); if (!endBeat(counted)) counted(); setTimeout(endUnwait, 700); };
    setTimeout(afterCard, 80);   // the card is hoisted by the render that follows this announcement
    return;
  }
  if (s.phase === 'over') setTimeout(() => { if (host.state?.phase === 'over') banter('gameover'); }, 4500);
  if (c?.title && introArt && sfx.on) play('sting-' + (THEME_OF[host.gameId] || 'night'));   // each game family opens with its own short theme
  // One player alone (6 Dec): nobody "wins", so the card and the end screen show the score instead.
  const solo1 = s.phase === 'over' && host.players.length === 1 && /wins!?$/.test(c?.sub || '') ? (() => { const r = endList()?.[0]; return r ? `${r.label || (typeof r.score === 'number' ? r.score.toLocaleString() : '')} points`.trim() : 'Nice game!'; })() : null;
  if (g.WIPE_FROM?.includes(s.phase) && trialOn()) { wipeGame(); if (!wipe.el) loadWipe(); }   // the step before the wipe has a title card, which skips roundWipe: fetch it now
  // A round's title card is the rendered round intro on trial screens (momentClip), the drawn card if that can't play.
  // On admin TVs the drawn card (a clip that wasn't ready in time) is the game's own dark place too (23 Dec).
  const card = () => { titleCard(c.title, solo1 ?? c.sub, `${c.tone || ''} th-${THEME_OF[host.gameId] || 'night'} tg-${host.gameId}`, introArt ? art(host.gameId, ICONS[host.gameId]) : ''); const k = worldOn() && document.querySelector('.tcard'); if (k) { k.classList.add('inplace'); k.style.background = `linear-gradient(#05071a99,#05071a66 45%,#05071acc),url(${worldArt()}) center/cover`; } };
  // The final round's card is the marquee (also started by checkFinal; whichever comes first plays).
  if (c?.title) checkFinal();
  const lastSign = finalRound && !(marquee && ROUND_CLIP[host.gameId]);
  const cardLive = `<b class="momtitle">${esc(c?.title || '')}</b>${c?.sub ? `<span>${esc(c.sub)}</span>` : ''}`;
  const gameLive = `<div class="momgt"><b>${esc(c?.title || '')}</b>${c?.sub ? `<span>${esc(c.sub)}</span>` : ''}</div>`;
  // Bracket Battle (16 Dec, on trial): every match opens with the versus slam, the two answers drawn on its panels
  // (the stage's name above them on its first match); the champion rises with a trophy.
  // Both cover the screen from the first moment (Tom, 26 Dec: the match showed, then the clip, then the same match again).
  let bk = null; if (host.gameId === 'bracket' && !introArt && (s.phase === 'vote' || s.phase === 'champ')) try { bk = g.tvView(s, Date.now()); } catch {}
  const bkClip = bk && (s.phase === 'vote' ? bk.match?.length === 2 && momentClip('versus', `${c?.title ? `<small class="momstage">${esc(c.title)}</small>` : ''}<div class="momvs"><b>${esc(bk.match[0].text)}</b><b>${esc(bk.match[1].text)}</b></div>`, holdFor, undefined, 0, undefined, true)
    : bk.champ && momentClip('bkchamp', `<div class="momchamp"><small>Champion</small><b>${esc(bk.champ.text)}</b><span>by ${esc(bk.champ.name)}</span></div>`, holdFor, undefined, 0, undefined, true));
  // Werewolf's night and morning play their own clips (nightClip), drawn with the card's words, in place of the title card.
  const ownClip = host.gameId === 'werewolf' && !introArt && (s.phase === 'night' || s.phase === 'day') && clipsOn();
  if (bkClip || ownClip) {}
  else if (c?.title && introArt && s.phase !== 'over') { if (!momentClip('title:' + host.gameId, gameLive, null, card, TITLE_HOLD)) card(); else if (!openHold && s.deadline > Date.now()) shiftTimes(s, TITLE_HOLD); }
  // The last card before the podium ("Final scores") is the game's round sign on admin TVs (23 Dec), as every round's card is.
  else if (c?.title && !introArt && s.phase === 'over' && worldOn() && ROUND_CLIP[host.gameId] && momentClip(ROUND_CLIP[host.gameId], `<b class="momtitle">${esc(c.title)}</b>${solo1 ?? c.sub ? `<span>${esc(solo1 ?? c.sub)}</span>` : ''}`, null, card, 0, undefined, true)) {}
  else if (c?.title && (introArt || s.phase === 'over' || (!['showcard', 'nightfall', 'sunrise'].includes(momEl?.dataset.clip) && !momentClip(c.clip || (lastSign ? 'showcard' : ROUND_CLIP[host.gameId] || 'roundintro'), cardLive, () => { if (lastSign) marquee = true; }, card, lastSign ? 0 : readHold(c), undefined, true)))) card(); if (c?.title) introArt = false;
  else if (s.phase !== 'over') roundWipe();
  // A drawn round card sweeps in over 0.45 s: the old screen stays under it until it covers, so the new screen isn't
  // seen first and then again (Tom, 20 Dec, Nice Try's answer cards).
  if (c?.title && s.phase !== 'over' && !momEl && document.querySelector('.tcard')) { wipe.hold = Date.now() + 450; setTimeout(render, 470); }
  // A title card covers the screen for about three seconds, so the phase's clock doesn't start until it clears.
  if (c?.title && s.deadline > Date.now()) { const ms = 2600 + (momEl?.style.getPropertyValue('--hold') ? readHold(c) : 0); shiftTimes(s, ms); coverUntil = Date.now() + ms; }
  // A cue's listen (ms): the clock waits that long for its line, which says what the step is ("Team Moon, scramble!"),
  // so nobody loses seconds while the host is still talking (19 Dec review). The TV's clock stands still meanwhile.
  if (c?.listen && s.deadline > Date.now()) { shiftTimes(s, c.listen); coverUntil = Math.max(coverUntil, Date.now()) + c.listen; }
  // Nothing falls or flashes behind a clip that covers the screen: nobody sees it and a slow TV stutters (Bracket Battle's champion, 26 Dec).
  if (c?.fx === 'confetti') setTimeout(() => momEl ? 0 : (c.title === 'Game Over' ? confetti() : fxClip('right') || celebrate(fxPlay, confetti, document.querySelector('#app .scores, #app .standings') ? ['confetti', 'streamers', 'confetti'] : ['confetti', 'streamers', 'balloons', 'confetti'])), c.fxAt || 900);   // no balloons over a standings list (6 Dec: they covered the names); fxAt: on a later reveal beat
  if (c?.flash) setTimeout(() => momEl ? 0 : (c.flash === 'buzz' && fxClip('wrong')) || flash(c.flash), c.flashAt || 0);
  else if (c?.sound === 'lose') setTimeout(() => fxClip('wrong'), (c.wait || 300) + 100);
  if (c?.fx === 'claws') setTimeout(clawMarks, 600);
  // The reaction beat: the villagers cheer, gasp or groan a moment after the reveal.
  const react = c?.react || (c?.fx === 'confetti' ? 'cheer' : c?.fx === 'claws' ? 'gasp' : c?.sound === 'lose' ? 'groan' : null);
  if (react && sfx.on) setTimeout(() => play(react), (c.wait || 600) + 250);
  if (c?.shout) shout(c.shout, c.shoutAt ?? (c.wait || 0));
  // A cue can mark its line as one that waits for the narrator to finish instead of cutting in (a prompt that
  // follows quickly on a longer line, like Spin & Solve's "call a letter" right after the category).
  // A cue marked afterCards holds its line until the answer cards have been read (Top Floor: "The answer was…" was
  // said while the wrong answers were still being shown; flag 147).
  // A full-screen card waiting for a player to hold the button (holdReveal) keeps its line until it has turned: the host
  // said "The imposter got away!" over a face-down card (8 Dec).
  const opener = !!line && openerDue && s.phase !== 'over'; if (opener) openerDue = false;
  const speak = () => { if (revealHold) { const k = lastPhase; revealHold.then = () => { if (lastPhase === k) speak(); }; return; } say(maskLine(line, host.hidden), false, !!c?.waitTurn, opener); };
  // Since 7 Dec every line waits for the cards (review: the host said the answer before the cards showed it); a cue
  // with afterCards: false speaks over them.
  const wait4 = c?.afterCards !== false;
  // sayAt (ms) holds the line for a later reveal beat (Hearts: "Somebody shot the moon!" lands with its own beat).
  sayTimer = setTimeout(() => { const more = wait4 ? coLeft() : 0; if (more > 0) sayTimer = setTimeout(speak, more + 200); else speak(); }, Math.max(wait4 ? 150 : 0, c && sfx.on ? c.wait || 0 : 0, +c?.sayAt || 0));
}

// A game's own last moment before the podium (review 7 Dec: Sketch Telephone's most-loved drawing sat on its end
// screen, which the ceremony covers). A game exports endBeat(view) → { title, html, ms }: it fills the screen for a few
// seconds with its own sound, then the final scores and the ceremony follow. Any button moves on.
function endBeat(then) {
  let b = null; try { b = game().endBeat?.(tvView()); } catch {}
  if (!b?.html) return false;
  shots.length = 0; document.querySelectorAll('.twban, .twfly').forEach(x => x.remove());   // a late twist announcement never covers it (23 Dec)
  const el = document.createElement('div'); el.className = 'ceremony endbeat'; el.dataset.theme = THEME_OF[host.gameId] || ''; el.dataset.game = host.gameId;
  if (worldOn()) { el.classList.add('placescene'); el.style.backgroundImage = `linear-gradient(#05071a99,#05071a59 45%,#05071acc),url(${worldArt()})`; }   // the game's own dark place (23 Dec, admin TVs)
  el.innerHTML = `${b.title ? `<h2>${esc(b.title)}</h2>` : ''}<div class="ebody">${b.html}</div>`;
  document.body.append(el); document.dispatchEvent(new CustomEvent('cc-faces', { detail: el }));
  if (sfx.on) { play('drumroll'); setTimeout(() => { if (el.isConnected) { play('stamp'); play('cheer'); } }, 1100); }
  const ms = Math.max(2500, Math.min(9000, b.ms || 5500));
  let shut = false; const close = () => { if (shut) return; shut = true; removeEventListener('keydown', key, true); el.classList.add('out'); setTimeout(() => el.remove(), 450); setTimeout(then, 250); };
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); close(); };
  setTimeout(() => { if (!shut) addEventListener('keydown', key, true); }, 1200); el.onclick = close; setTimeout(close, ms);
  return true;
}
// A phone that knows about private lines is given one; the line is ready → tell it (and give it its screen if it is on it).
function offerLine(m) {
  const pid = m.pid, p = lines && [...host.players, ...host.audience].find(x => x.pid === pid);
  if (!p || (p.pub && !samePub(p.pub, cleanPub(m.pub)))) return;
  if (!p.lane) { p.lane = 1; save(); }   // kept, so a TV that reloads opens the lines again at once
  lines.want(pid);
}
function lineLive(pid, up) {
  const p = up && lastSent[pid] && [...host.players, ...host.audience].find(x => x.pid === pid);
  if (p) sendView(p, JSON.parse(lastSent[pid]));   // only this phone's: a room of 20 coming back at once must not redraw everyone's 20 times
  if (up !== 'yes') room?.send({ t: 'lane', to: pid });
}
function fromRoom(m) {
  if (typeof m?.pid === 'string') lines?.heardOnRoom(m.pid);
  onMessage(m);
  if (m?.t === 'hello' && m.lane && typeof m.pid === 'string') offerLine(m);
}
const MAX_AUDIENCE = 100;
// People arriving to watch are drawn together, a few times a second at most, not one full redraw for each.
let crowdTimer = 0;
const crowdSoon = () => { crowdTimer ||= setTimeout(() => { crowdTimer = 0; changed(); }, 150); };
function onMessage(m, line = false) {
  // Only ids a phone makes for itself (js/ui.js uid): letters and numbers. "bot-…" ids are the TV's own.
  if (!m || typeof m !== 'object' || typeof m.pid !== 'string' || !/^[a-z0-9]{3,40}$/i.test(m.pid) || Object.prototype[m.pid] !== undefined) return;
  lastSeen[m.pid] = Date.now();
  if (m.t !== 'bye') { const back = host.players.find(p => p.pid === m.pid && p.away); if (back) { back.away = back.left = false; changed(); } }   // back again: at once, not at the next check
  lastHuman = Date.now();   // a real phone spoke (bots never send messages)
  const raw = String(m.name || '').slice(0, 60);
  if (m.t === 'hello') {
    // A room holds the players and MAX_AUDIENCE others, so a TV never has to draw and save more people than it can.
    if (host.audience.length >= MAX_AUDIENCE && ![...host.players, ...host.audience].some(x => x.pid === m.pid) && (host.state || !seatFree())) return toPhone(m.pid, { t: 'view', to: m.pid, view: { phase: 'full' } });
    // The character this phone had last time (Tom, 30 Nov): it gets it back if nobody here has it.
    if (m.face && FACES.some(f => f[0] === m.face)) (host.wantFace ||= {})[m.pid] = m.face;
    if (typeof m.draw === 'string' && DRAW_OK.test(m.draw)) (host.wantDraw ||= {})[m.pid] = m.draw;
    if (kicked.has(m.pid)) return toPhone(m.pid, { t: 'view', to: m.pid, view: { phase: 'kicked' } });
    let p = host.players.find(x => x.pid === m.pid);
    const aud = host.audience.find(x => x.pid === m.pid);
    const pub = cleanPub(m.pub);
    const known = p || aud;
    // A hello for an existing player must carry that player's own key; anything else is someone else using their id.
    if (known?.pub && !samePub(known.pub, pub)) return;
    if (known && !known.pub && pub && !host.state) known.pub = pub;
    // On a private line a phone checks in with the number of the screen it has: nothing new costs one small answer, or none.
    if (line && known) {
      const same = m.h && lastSent[m.pid] && m.h === sentN[m.pid], settled = aud ? host.state || !seatFree() : p.face && (host.state || p.locked || raw === p.asked);
      if (!m.q && (same || Date.now() < phoneHold)) toPhone(m.pid, { t: 'ok', to: m.pid });
      if (same && settled) return;
    }
    const others = [...host.players, ...host.audience].filter(x => x !== p && x !== aud).map(x => x.name);
    // Someone in the audience gets a seat as soon as there's room in the lobby.
    if (aud && !host.state && seatFree()) {
      host.audience = host.audience.filter(x => x !== aud);
      host.players.push((p = aud));
      play('join');
    } else if (aud) { lastSent[aud.pid] = null; return crowdSoon(); }
    if (!p && host.state && game().addPlayer && canSeat() && host.state.phase !== 'over' && host.players.length < game().meta.max) {
      const { name, changed: fixedName } = settleName(raw, others);
      host.players.push((p = { pid: m.pid, name, asked: raw, fixed: fixedName, pub }));
      ensureFaces();
      game().addPlayer(host.state, { pid: p.pid, name });
      play('join'); say(hostLine('join'));
      lastSent[p.pid] = null;
      return changed();
    }
    if (!p && (host.state || !seatFree())) {
      const { name, changed: fixedName } = settleName(raw, others);
      host.audience.push({ pid: m.pid, name, asked: raw, fixed: fixedName, pub });
      play('join');
      lastSent[m.pid] = null;
      return crowdSoon();
    }
    let news = !!aud || !p?.face;
    if (!p && !host.state && host.players.length < game().meta.max) {
      const { name, changed } = settleName(raw, others);
      host.players.push((p = { pid: m.pid, name, asked: raw, fixed: changed, pub }));
      play('join'); feel(name, 'wow', 2400, 'avpop'); news = true;
    } else if (p && !host.state && !p.locked && raw !== p.asked) {
      const { name, changed } = settleName(raw, others);
      Object.assign(p, { name, asked: raw, fixed: changed }); news = true;
    }
    // A phone already in the room says hello every few seconds when it hasn't heard from the TV (always in a quiet
    // lobby, and all through a reveal while phones wait). That hello changes nothing on the TV: answer it with the
    // phone's view only. It used to redraw the whole screen, one phone after another: on the onn box a freeze every
    // couple of seconds on the join screen and during reveals (frame-rate log, 9 Dec).
    if (p && !news) { lastSent[p.pid] = null; sendViews(); }
    else if (p) { lastSent[p.pid] = null; changed(); }
    else room.send({ t: 'view', to: m.pid, view: { phase: host.state ? 'spectate' : 'full' } });
  } else if (m.t === 'suggest') {
    // A player-written prompt, offered from the lobby. Three each, cleaned like any typed answer.
    const p = host.players.find(x => x.pid === m.pid);
    const text = cleanAct({ type: 'answer', text: String(m.text || '').slice(0, 70) }, host.settings.kids)?.text?.replace(/[<>{}\[\]\\`]/g, '').trim();
    if (p && !host.state && text && text.length > 5 && !isRude(text) && (host.custom = host.custom || []).filter(c => c.pid === m.pid).length < 3 && host.custom.length < 24) { host.custom.push({ pid: m.pid, text }); lastSent[m.pid] = null; changed(); }
  } else if (m.t === 'bye') {
    lines?.drop(m.pid);
    host.audience = host.audience.filter(x => x.pid !== m.pid);
    if (!host.state) host.players = host.players.filter(x => x.pid !== m.pid);
    else { const p = host.players.find(x => x.pid === m.pid); if (p) { p.away = p.left = true; lastSeen[p.pid] = 1; } }   // their seat and score wait for them; the room doesn't
    changed();
  } else if (m.t === 'teamname') {
    // A player names their own team (join screen only). Same family filter as player names.
    const k = teamPick()[m.pid], name = String(m.name || '').replace(/\s+/g, ' ').trim().slice(0, 16);
    if (!host.state && game().meta.teams && (k === 0 || k === 1) && name.length >= 2 && !isRude(name) && teamName(k) !== name) { (host.teamNames ||= [null, null])[k] = name; lastSent = {}; if (sfx.on) play('lockin'); changed(); }
  } else if (m.t === 'team') {
    // A player picks a side for a team game. They can switch freely until the game starts.
    if (!host.state && game().meta.teams && host.players.some(x => x.pid === m.pid) && (m.team === 0 || m.team === 1) && teamPick()[m.pid] !== m.team) { host.teamPick[m.pid] = m.team; lastSent = {}; if (sfx.on) play('pop'); changed(); }
  } else if (m.t === 'face') {
    // A player picks their own animal in the lobby (first come, first served).
    const p = host.players.find(x => x.pid === m.pid), f = FACES[m.i | 0];
    if (p && f && !host.state && !host.players.some(x => x !== p && x.face?.[0] === f[0])) { p.face = f; lastSent[m.pid] = null; if (sfx.on) play('pop'); charSound(p.name, 200, true); feel(p.name, 'happy', 1500); changed(); }
  } else if (m.t === 'fan' && isAudience(m.pid)) {
    // Someone watching picks who they are rooting for: their cheers rise from that player, and the favourite gets an award.
    const to = host.players.find(p => p.name === m.name);
    host.fans = { ...(host.fans || {}) }; if (to) host.fans[m.pid] = to.name; else delete host.fans[m.pid];
    if (to) { feel(to.name, 'happy', 1800); if (sfx.on) play('pop'); }
    lastSent[m.pid] = null; save(); sendViews(true);
  } else if (m.t === 'react' && isReaction(m.e)) {
    const who = [...host.players, ...host.audience].find(x => x.pid === m.pid);
    const now = Date.now();
    if (!who || now - (lastReact[m.pid] || 0) < 700) return;
    lastReact[m.pid] = now;
    const to = typeof m.to === 'string' && m.to !== who.name && host.players.find(x => x.name === m.to);
    if (to && host.state) aimReaction(m.e, who.name, to.name); else floatReaction(m.e, who.name, isAudience(m.pid) ? host.fans?.[m.pid] : '');
    bump(host.stats, who.name, 'reacts'); if (m.e === '🍅') bump(host.stats, who.name, 'tomatoes');
    // A burst from the whole room gets a word from the host, at most once every few minutes.
    reactTimes.push(now); while (reactTimes[0] < now - 6000) reactTimes.shift();
    if (host.state) hypeAdd(9, () => { discoBall(fxPlay); if (sfx.on) play('cheer'); if (now - reactSaid > 60000) { reactSaid = now; banter('crowd'); } });
    if (reactTimes.length >= 8 && now - reactSaid > 240000 && host.state) { reactSaid = now; banter(reactTimes.tomato >= 4 ? 'tomato' : 'crowd'); }
    reactTimes.tomato = m.e === '🍅' ? (reactTimes.tomato || 0) + 1 : Math.max(0, (reactTimes.tomato || 0) - 0.5);
    if (!(moods[who.name]?.until > now && moods[who.name].how === 'avpop')) feel(who.name, REACT_MOOD[m.e] || 'happy', 1500);
  } else if (m.t === 'act') {
    const actor = host.players.find(p => p.pid === m.pid) || host.audience.find(p => p.pid === m.pid);
    if (!actor) return;
    if (actor?.pub && hostKeys) {
      // Encrypted action: decrypt, and ignore replays of old ones.
      if (!m.enc) return;
      sharedKey(hostKeys.priv, actor.pub).then(k => unseal(k, m.enc)).then(d => {
        if (!d || !(d.n > (lastActN[m.pid] || 0))) return;
        lastActN[m.pid] = d.n;
        handleAct(m.pid, d.a);
      }).catch(e => console.warn('phone press', e));
      return;
    }
    handleAct(m.pid, m.a);
  }
}

function handleAct(pidFrom, rawAct) {
  const m = { pid: pidFrom, a: rawAct };
  if (rawAct?.type === '_skipwalk') { if (walk.on && host.players.some(p => p.pid === pidFrom)) walkEnd(); return; }   // any phone can skip the sample round
  if (rawAct?.type === '_start' || rawAct?.type === '_howto') { if (introOpen() && host.players.some(p => p.pid === pidFrom)) { if (rawAct.type === '_howto') hostAction('demo'); else if (!teamsStep()) startGame(); } return; }   // the ready screen's two buttons, on any phone
  if (rawAct?.type === '_ready') { if (host.intro && !host.intro.titling && !walk.on && host.players.some(p => p.pid === pidFrom)) { host.intro.ready[pidFrom] = 1; if (introReady()) startGame(); else changed(); } return; }
  if (rawAct?.type === '_host' && PHONE_HOST && String(rawAct.a).startsWith('pick:')) { const id = String(rawAct.a).slice(5); if (pidFrom === remotePid() && !host.state && !host.intro && noTvGames().includes(id)) { host.gameId = id; save(); changed(); } return; }
  if (rawAct?.type === '_host') { if (pidFrom === remotePid() && (['next', 'pause', 'start', 'again', 'lobby'].includes(rawAct.a) || (host.state && (game().meta.remoteActs || []).includes(rawAct.a)))) hostAction(rawAct.a); return; }
  if (rawAct?.type === 'nextVote' || rawAct?.type === 'nextPick') return nextAct(pidFrom, rawAct);
  if (rawAct?.type === 'survey') return surveyAct(pidFrom, rawAct);
  if (rawAct?.type === '_side') { if (host.side && host.players.some(p => p.pid === pidFrom) && rawAct.a && typeof rawAct.a === 'object') { SIDE().act(host.side, pidFrom, { type: String(rawAct.a.type), m: Number(rawAct.a.m), id: Number(rawAct.a.id) }, Date.now()); save(); lastSent[pidFrom] = null; changed(); } return; }
  if (['_pose', '_drawface', '_photo', '_comeback', '_crank', '_kid', '_flag', '_talkready', '_reveal'].includes(rawAct?.type)) return partyAct(pidFrom, rawAct);
  if (!host.state || host.paused || openHold) return;
  if (isAudience(pidFrom)) { if (game().audienceAct) { game().audienceAct(host.state, pidFrom, rawAct); changed(); } return; }
  {
    const a = cleanAct(m.a, host.settings.kids);
    const who = host.players.find(p => p.pid === m.pid);
    if (a?.type !== 'draft' && a?.type !== 'solveType') for (const t of textsIn(a)) { typedNow = true; recentTexts = [{ t, name: who?.name || '' }, ...recentTexts.filter(x => x.t.toLowerCase() !== t.toLowerCase())].slice(0, 30); }
    if (game().liveAct?.(host.state, m.pid, a, Date.now())) return;   // a live count the game draws itself (Medal Rush, Pie Panic): no full update
    try { game().act(host.state, m.pid, a, Date.now()); } catch (e) { reportFault(e); return changed(); }
    if (sfx.on && !['draft', 'dial', 'tap', 'flip', 'toss', 'solveType'].includes(a?.type) && Date.now() - lastLock > 150) { lastLock = Date.now(); play('lockin'); }
    changed();
  }
}
let lastLock = 0;

const lastReact = {}, reactTimes = []; let reactSaid = 0;
// A reaction rises from the sender's own character when it is on the screen (so the room sees who is cheering or
// booing), and from somewhere along the bottom when it is not.
// A reaction aimed at someone (Tom, 30 Nov; like emotes in online games): it flies from the sender's character to
// theirs and lands with a bump.
// Some have a silly noise of their own, at most one every few seconds; a pile-on gets a plain splat or pop.
let rudeAt = 0;
const landSound = e => {
  if (e === '🍅') return 'stamp';
  const own = { '💩': 'noise-fart', '🤮': 'noise-squelch', '💀': 'noise-slidedown', '🤡': 'noise-nosehonk' }[e];
  if (!own) return 'pop';
  if (Date.now() - rudeAt < 5000) return e === '💩' || e === '🤮' ? 'splat' : 'pop';
  rudeAt = Date.now(); return own;
};
function aimReaction(e, from, to) {
  const find = n => [...document.querySelectorAll(`.stage [data-who="${CSS.escape(n)}"]`)].find(x => x.offsetParent)?.getBoundingClientRect();
  const a = find(from), b = find(to);
  if (!a || !b || (matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'))) return floatReaction(e, from + ' → ' + to, to);
  const el = document.createElement('div'); el.className = 'aimreact'; el.innerHTML = `<span>${reactPic(e)}</span><small>${esc(from)} → ${esc(to)}</small>`;
  el.style.left = a.left + a.width / 2 + 'px'; el.style.top = a.top + 'px';
  document.body.append(el);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top - a.top;
  el.animate([{ transform: 'translate(-50%,-50%) scale(.6)' }, { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 - 120}px)) scale(1.4)`, offset: 0.5 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)` }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' })
    .onfinish = () => { feel(to, REACT_MOOD[e] || 'wow', 1800, 'avpop'); if (sfx.on) play(landSound(e)); if (reactClass(e)) el.classList.add('landed'); setTimeout(() => el.remove(), 900); };
}
function floatReaction(e, name, at = '') {
  tap.fn?.('react', [e, name]);
  const el = document.createElement('div');
  el.className = 'react';
  const me = [...document.querySelectorAll(`.stage [data-who="${CSS.escape(at || name)}"]`)].find(x => x.offsetParent), r = me?.getBoundingClientRect();
  if (r && r.width) { el.classList.add('from'); el.style.left = r.left + r.width / 2 + (Math.random() * 30 - 15) + 'px'; el.style.bottom = Math.max(0, innerHeight - r.top - 6) + 'px'; }
  else el.style.left = 8 + Math.random() * 84 + 'vw';
  if (reactClass(e)) el.classList.add(reactClass(e));
  el.innerHTML = `<span>${reactPic(e)}</span><small>${esc(name)}</small>`;
  document.body.append(el);
  setTimeout(() => el.remove(), 3200);
}

// Pausing: every clock time stored in the game (deadlines and the like) moves later by the time spent paused.
function shiftTimes(x, ms) {
  if (!x || typeof x !== 'object') return;
  // A clock already stretched (Relaxed, the speed-round twist) moves with it; otherwise stretch() took the moved deadline
  // for a new one and squeezed it again (Tom, 10 Dec: Sketch Telephone's 1:20 dropped to 0:52 and bounced about).
  if (x === host.state && x.deadline && x.deadline === stretchedFor) stretchedFor += ms;
  for (const k of Object.keys(x)) {
    if (typeof x[k] === 'number' && x[k] > 1e12 && x[k] < 1e13) x[k] += ms;
    else if (typeof x[k] === 'object') shiftTimes(x[k], ms);
  }
}

// Full-screen punctuation for a moment: a red buzzer flash, a frost flash, a gold flash, or a screen shake.
function flash(kind, inner) {
  if (!inner) tap.fn?.('flash', [kind]);
  if ((matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'))) return;
  if (kind === 'shake') { replayClass(app, 'shake'); return setTimeout(() => app.classList.remove('shake'), 700); }
  if (kind === 'boom') flash('shake', true);
  const el = Object.assign(document.createElement('div'), { className: 'fxflash ' + kind });
  document.body.append(el); setTimeout(() => el.remove(), 1000);
}
// Anything a game marks with data-pop="key" punches in (with a sound) the first time that key shows up mid-phase.
const popped = new Set();
let lastPop = 0;
function pops(isFresh) {
  app.querySelectorAll('[data-pop]').forEach(el => {
    const k = host.gameId + ':' + el.dataset.pop;
    if (popped.has(k)) return;
    popped.add(k);
    if (isFresh && !el.dataset.always) return;
    el.classList.add('popin');
    if (sfx.on && Date.now() - lastPop > 120) { lastPop = Date.now(); play(el.dataset.snd || 'pop'); }
  });
}

// Points that land on a seat (review 7 Dec: the card tables have no score strip, so a win was one line of small text).
// A game marks the thing that earned them with data-gain="+10" (data-gain-key: what makes this moment unique;
// data-gain-tone: up, down, or bad for a gain that hurts, like Hearts' points). A big number rises off it with a sound,
// once. On an element with data-beat (or data-beat-class) it lands with that beat.
const gained = new Set();
let lastGainSnd = 0;
const gainKey = el => host.gameId + ':' + (el.dataset.gainKey || '') + ':' + el.dataset.gain;
function gainFx(el) {
  const k = gainKey(el); if (gained.has(k)) return; gained.add(k);
  // Measured once the stage has been fitted to the screen; data-gain-delay waits for a move to finish (Hearts' cards
  // sliding to the seat that took them). A redraw in between leaves a twin with the same key to measure.
  const ms = +el.dataset.gainDelay || 0, sel = `[data-gain-key="${CSS.escape(el.dataset.gainKey || '')}"]`;
  // Points wait for a big reveal on top to finish (8 Dec: Category Crasher's would have risen behind the card).
  // …and for a moment clip covering the screen (16 Dec: Bracket Battle's +500 rose over the trophy).
  const go = () => document.getElementById('bigreveal') || momEl ? setTimeout(go, 400) : gainFly(el.isConnected || !el.dataset.gainKey ? el : app.querySelector(sel) || el);
  ms ? setTimeout(go, ms) : requestAnimationFrame(go);
}
function gainFly(el) {
  const r = el.isConnected ? el.getBoundingClientRect() : null; if (!r?.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tone = el.dataset.gainTone || (/^[−-]/.test(el.dataset.gain) ? 'down' : 'up');
  const f = Object.assign(document.createElement('div'), { className: 'seatgain ' + tone, textContent: el.dataset.gain });
  f.setAttribute('aria-hidden', 'true');
  f.style.left = (r.left + r.width / 2).toFixed(0) + 'px'; f.style.top = (r.top + r.height * 0.4).toFixed(0) + 'px';
  document.body.append(f); setTimeout(() => f.remove(), 2100);
  replayClass(el, 'gainbump');
  if (sfx.on && Date.now() - lastGainSnd > 150) { lastGainSnd = Date.now(); play(el.dataset.gainSnd || (tone === 'up' ? 'points' : 'thud')); }
}
const seatGains = () => app.querySelectorAll('.stage [data-gain]:not([data-beat])').forEach(el => { if (!el.closest('.beat-off')) gainFx(el); });   // Fair Point's +500 rose before its winner was up (23 Dec)

// A first-game coach: the first time a room plays one of the trickier games, a tip sits on screen for each step.
function guideTip() {
  const g = game();
  if (!g.guide || !host.settings.howto || (host.played?.[host.gameId] || 0) > 1) return;
  const tip = g.guide(host.state);
  const p = app.querySelector('.panel'), html = `<b>💡 First game</b> ${esc(tip || '')}`, old = p?.querySelector(':scope > .guide');
  if (tip && old && old === p.lastElementChild && old.__tip === html) return;   // kept from the last draw
  old?.remove(); p?.closest('.stage')?.classList.toggle('tipped', !!tip); if (!tip || !p) return;
  p.insertAdjacentHTML('beforeend', `<div class="guide">${html}</div>`); p.lastElementChild.__tip = html;
}

// Card games: when a pile or hand on the TV gains cards mid-phase (a hit, a draw, a card played), the new ones fly in.
let cardCounts = [];
function cardPops(isFresh) {
  const groups = [...new Set([...app.querySelectorAll('.pc')].map(c => c.parentElement))];
  const counts = groups.map(g => g.querySelectorAll(':scope > .pc').length);
  if (!isFresh && counts.length === cardCounts.length) groups.forEach((g, i) => { const kids = g.querySelectorAll(':scope > .pc'); for (let k = cardCounts[i]; k < counts[i]; k++) kids[k]?.classList.add('dealt'); });
  cardCounts = counts;
}
// Scoreboards re-sort with a slide: rows glide to their new places instead of jumping.
let rowAt = {};
function slideScores() {
  // Measuring the rows forces a layout (20-50 ms on the onn TV, after every redraw): only when the order changed.
  const rows0 = [...app.querySelectorAll('.scores .srow')], order = rows0.map(el => el.firstElementChild?.textContent || '').join('|') + '|' + (app.querySelector('.scores')?.parentElement?.className || '');
  if (order === rowAt.__order) return;
  const next = {}, list = app.querySelector('.scores'), shape = list ? `${list.offsetWidth}x${list.querySelectorAll('.srow').length}x${list.parentElement?.className}` : '';
  const same = rowAt.__shape === shape; next.__shape = shape;
  app.querySelectorAll('.scores .srow').forEach(el => {
    // Position inside the score list itself, so moving or rescaling the whole stage doesn't count as a rank change.
    const k = el.firstElementChild?.textContent || '', x = el.offsetLeft, y = el.offsetTop;
    next[k] = [x, y];
    const was = rowAt[k], dx = was ? was[0] - x : 0, dy = was ? was[1] - y : 0;
    // Only a real change of rank slides, and only the position moves (an animated glow repainted every card each
    // frame). When the list itself changed shape (another layout, a player joined) the rows just take their places:
    // that was cards flying across the whole screen at the start of a reveal (3 Dec smoothness check).
    if (same && (Math.abs(dy) > 4 || Math.abs(dx) > 4) && el.animate && !document.body.classList.contains('calm')) { el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.9,.3,1)' }); el.classList.remove('slid'); void el.offsetWidth; el.classList.add('slid'); }
  });
  next.__order = order;
  rowAt = next;
}
let menuAt = null;   // the card in focus on the hub: { row, game }
try { menuAt = JSON.parse(sessionStorage.getItem('pg-menu-at')); } catch {}   // survives the page reloading itself for a new version
let introArt = false;   // the first title card of each game carries its cover art
let ceremonyOff = null;
// The winners' ceremony, shared by every game that ends with a score table: third, second, then a drumroll and first.
// ---------- Everyone vs. the TV (Tom, 30 Nov; everyone on one team) ----------
// A launcher switch. The whole room's points add up to one team total, racing a target the TV sets from this TV's
// past totals for the game at this table size (10% above the average); the first time, the room sets the record.
// No podium: the room wins or the TV does. A win is +2 night points for everyone.
const COOP_KEY = 'pg-coop';
const coopOn = () => !!host.settings.coop && !game().meta.teams && !['imposter'].includes(host.gameId) && !SECRET.includes(host.gameId);
function coopTarget() {
  const rec = (store.get(COOP_KEY) || {})[host.gameId]?.[host.players.length] || [];
  return rec.length ? Math.max(10, Math.round((rec.reduce((a, b) => a + b, 0) / rec.length) * 1.1 / 10) * 10) : 0;
}
function coopTotal() { const sc = host.state?.scores; if (sc && typeof sc === 'object' && !Array.isArray(sc)) { const v = host.players.map(p => sc[p.pid]).filter(x => typeof x === 'number'); if (v.length) return v.reduce((a, b) => a + b, 0); } const l = scoreList() || sortedStand(); return l ? l.reduce((a, r) => a + (typeof r.score === 'number' ? r.score : 0), 0) : 0; }
function coopRecord(total) { try { const all = store.get(COOP_KEY) || {}, g = (all[host.gameId] ||= {}), r = (g[host.players.length] ||= []); r.push(total); g[host.players.length] = r.slice(-8); store.set(COOP_KEY, all); } catch {} }
function coopBar() {
  let b = document.getElementById('coopbar');
  if (!host.state || !coopOn() || host.state.phase === 'over') { b?.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'coopbar'; document.body.append(b); }
  const total = coopTotal(), tgt = host.coop?.target || 0, pct = tgt ? Math.min(100, (100 * total) / tgt) : 0;
  b.innerHTML = `<span>🤝 Team</span><div><i style="width:${tgt ? pct : 0}%"></i></div><b>${total.toLocaleString()}</b><small>${tgt ? `/ ${tgt.toLocaleString()} to beat the TV 📺` : 'Set the record!'}</small>`;
  b.classList.toggle('beat', tgt > 0 && total > tgt);
}
setInterval(coopBar, 1000);
const COOP_SCENE = true;
function coopCeremony() {
  const total = coopTotal(), tgt = host.coop?.target || 0, win = !tgt || total > tgt;
  host.counted = true;
  const t = (host.tally = host.tally || { games: [], by: {} }); t.at = Date.now();
  t.prev = Object.fromEntries(Object.entries(t.by).map(([n, r]) => [n, r.pts || 0]));
  host.players.forEach(p => { const r = (t.by[p.name] ||= { wins: 0, podiums: 0, games: 0, last: 0 }); r.games++; if (win) { r.pts = (r.pts || 0) + 2; r.tickets = (r.tickets || 0) + 2; } });
  t.games.push({ game: game().meta.name + ' (team)', winners: [win ? 'Everyone' : 'The TV'] });
  coopRecord(total); save();
  shots.length = 0; document.querySelectorAll('.twban, .twfly').forEach(x => x.remove());   // a late twist announcement never covers the ending
  const el = document.createElement('div'); el.className = 'ceremony coopend';
  el.innerHTML = `<h2>${!tgt ? 'New team record!' : win ? 'You beat the TV!' : 'The TV wins this time'}</h2><div class="coopnum"><b>${total.toLocaleString()}</b>${tgt ? `<span>vs 📺 ${tgt.toLocaleString()}</span>` : '<span>the score to beat next time</span>'}</div><p>${win ? 'Everyone +2 tonight' : 'So close. Rematch?'}</p><p class="muted">Press any button to continue</p>`;
  // The set itself gives up, or gloats (23 Dec, admin TVs, on trial; tools/clips/coop.py): it stands at the left, the score beside it.
  const base = `art/celeb/scene/coop-${win ? 'win' : 'lose'}`, scene = COOP_SCENE && celebOn() && !document.body.classList.contains('lite');
  let vid = null;
  if (scene) {
    el.classList.add('cscene'); el.style.backgroundImage = `url(${base}.jpg?v=1)`; const box = document.createElement('div'); box.className = 'cwords'; box.append(...el.childNodes); el.append(box);
    vid = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: `${base}.mp4?v=1` }); vid.setAttribute('muted', ''); el.prepend(vid);
    vid.onerror = () => { vid.remove(); el.style.backgroundImage = `url(${base}-end.jpg?v=1)`; }; vid.onplaying = () => vid.classList.add('on'); setTimeout(() => vid.play().catch(() => vid.onerror()), 500);
  }
  document.body.append(el); coverUp(el);
  const highlights = reelOf();   // a team's evening has its moments too
  if (win) { setTimeout(() => { if (!scene) fireworks(fxPlay, 6); if (sfx.on) { play('fanfare'); play('cheer'); } }, 400); } else if (sfx.on) play('lose');
  const close = () => { if (el.classList.contains('out') || !el.isConnected) return; const more = highlights && host.state?.phase === 'over'; if (!more) uncover(); el.classList.add('out'); setTimeout(() => { if (vid) freeVideo(vid); el.remove(); }, 500); removeEventListener('keydown', key, true); if (more) playReel(highlights); else focusAfter(); };
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); close(); };
  setTimeout(() => addEventListener('keydown', key, true), 1500); el.onclick = close; setTimeout(close, 9000);
  return true;
}

// Team games (Tom's flag, 1 Dec: Agents ended with no podium): the winning side stands on the top step together,
// the other side beside it, each player's character in a row.
function teamPods(v) {
  if (!teamEnd() || !Array.isArray(v.teams) || v.teams.length < 2) return null;
  const memb = t => [...new Set([t.captain, ...(t.members || []), ...(t.players || []).map(x => x.name || x)].filter(n => typeof n === 'string' && n))];
  let order; const win = typeof v.teamWin === 'number' ? v.teamWin : v.winner;   // teamWin: a game whose own winner field isn't an index (Werewolf's 'V'/'W')
  if (typeof win === 'number' && v.teams[win]) order = [win, ...v.teams.map((_, i) => i).filter(i => i !== win)];
  else if (v.teams.every(t => typeof t.score === 'number')) order = v.teams.map((_, i) => i).sort((a, b) => v.teams[b].score - v.teams[a].score);
  else return null;
  // Tied teams share a step (8 Dec: a 0–0 Crowd Pleaser crowned the first team listed while the host said "It's a tie!").
  const placeOf = (i, k) => typeof win === 'number' ? k + 1 : 1 + v.teams.filter(t => t.score > v.teams[i].score).length;
  return order.map((i, k) => ({ name: v.teams[i].name, who: memb(v.teams[i]), place: placeOf(i, k), label: typeof v.teams[i].score === 'number' ? v.teams[i].score.toLocaleString() : k === 0 ? 'Winners' : '' }));
}
function teamCeremony(v) {
  const pods = teamPods(v); if (!pods || !pods[0].who.length) return false;
  const face = n => host.players.find(p => p.name === n)?.face;
  const el = document.createElement('div'); el.className = 'ceremony teamcer'; el.dataset.theme = THEME_OF[host.gameId] || ''; el.dataset.game = host.gameId;
  const pod = (t, i) => `<div class="tpod t${t.place}"><div class="tfaces">${t.who.map(n => { const f = face(n); return `<i style="--pc:${f?.[1] || '#232a5c'}" data-who="${esc(n)}">${faceHtml(f, '🙂', t.place === 1 ? 'happy' : 'sad')}</i>`; }).join('')}</div><b>${esc(t.name)}</b><small>${esc(t.who.join(', '))}</small><div class="tstep">${t.place === 1 ? '🏆' : t.place}</div></div>`;
  const tie = pods.filter(t => t.place === 1).length > 1;
  el.innerHTML = `<h2>${tie ? 'It\'s a tie!' : `${esc(pods[0].name)} win${/s$/i.test(pods[0].name) ? '' : 's'}!`}</h2><div class="tpods">${[pods[1], pods[0], ...pods.slice(2)].filter(Boolean).map(pod).join('')}</div>`;
  document.body.append(el); coverUp(el);
  const clip = winClip(el, tie || pods.length !== 2);   // 19 Dec: team games never played their winner scene
  if (sfx.on) { play('drumroll'); setTimeout(() => { if (el.isConnected) { play('fanfare'); play('cheer'); } }, 1400); if (host.settings.music) setTimeout(() => play('music-win'), 2600); }
  setTimeout(() => { if (el.isConnected && !clip?.play(() => fireworks(fxPlay, 5))) fireworks(fxPlay, 5); }, 1300);
  const highlights = reelOf();   // team games have a highlight reel too (23 Dec)
  const close = () => { if (el.classList.contains('out') || !el.isConnected) return; const more = highlights && host.state?.phase === 'over'; if (!more) uncover(); el.classList.add('out'); setTimeout(() => { clip?.free(); el.remove(); }, 500); removeEventListener('keydown', key, true); if (more) playReel(highlights); else focusAfter(); };
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); close(); };
  setTimeout(() => addEventListener('keydown', key, true), 1500); el.onclick = close; setTimeout(close, 8000);
  return true;
}
// 16 Dec (onn, celebration: 5 freezes in its first 4 s): the winners' backdrop picture is decoded during the game, not
// as the ceremony opens, and the winner clip is fetched ahead on screens that play it. Once per game.
var warmed = '';
var END_ART = { comic: 'comic', paper: 'paper', sketch: 'sketch', show: 'show', noir: 'noir', teams: 'teams', felt: 'felt', kids: 'table' };
// Each game's own winner moment (17 Dec, on trial): the same celebration over that game's painted scene, darkened.
const WIN_OWN = new Set(['mystery', 'wordhunt', 'story', 'haunted', 'tower', 'gold', 'auction', 'lineup', 'letters', 'debate', 'hide', 'thinice', 'cookiejar', 'knockout', 'deepcut', 'imposter', 'bluffcards', 'dares', 'caption', 'describe', 'monster', 'control', 'agents', 'crew', 'meld', 'split', 'estimate', 'blackjack', 'bluff', 'bowl', 'bracket', 'charades', 'clock', 'copycat', 'crowd', 'dash', 'ducks', 'faker', 'fib', 'freeze', 'funny', 'grid', 'hunt', 'memory', 'pindrop', 'potato', 'quick', 'rebus', 'rps', 'shade', 'sketch', 'sound', 'spin', 'straight', 'trivia', 'werewolf', 'whosaid']);
// Winner scenes with the podium built in (19 Dec, samples for Tom; tools/clips/podium.py): the steps are part of the picture,
// so the page only puts the characters, names and scores on them ('.ceremony.podscene' in css/app.css). Not for ties: the steps
// are at fixed heights. The opening picture shows from the start, the clip plays as first place arrives.
const WIN_SCENE = new Set(['lob', 'bumpoff', 'bridge', 'getaway', 'medals', 'groan', 'agents', 'alibi', 'auction', 'bluff', 'bluffcards', 'bowl', 'bracket', 'charades', 'clock', 'control', 'cookiejar', 'copycat', 'crowd', 'dares', 'dash', 'debate', 'deepcut', 'describe', 'ducks', 'estimate', 'fairpoint', 'faker', 'fib', 'freeze', 'funny', 'gold', 'grid', 'haunted', 'hide', 'hunt', 'imposter', 'knockout', 'letters', 'lineup', 'meld', 'memory', 'monster', 'mystery', 'pindrop', 'potato', 'quick', 'rebus', 'rps', 'shade', 'sketch', 'sound', 'spin', 'split', 'story', 'straight', 'thinice', 'tower', 'trivia', 'werewolf', 'whosaid', 'wordhunt']), SCENE_V = 1;
const sceneOn = () => WIN_SCENE.has(host.gameId) && celebOn();
const SCENE_ART = () => ['', '-end'].map(k => `art/celeb/scene/${host.gameId}${k}.jpg?v=${SCENE_V}`);
// Winner scenes that keep moving (Tom's flag 208, 21 Dec: "loop the video where it makes sense instead of stopping it"): the
// file runs on into its own movement played backwards, so from this second (the scene's stage lights at full) to the end is a
// seamless loop. Only scenes whose movement after the rise is ambient (sweeping lights), not a one-time story (a punch, a fall).
const LOOP_SCENE = { crowd: 1.0 };
const winSrc = () => sceneOn() ? `art/celeb/scene/${host.gameId}.mp4?v=${SCENE_V}${LOOP_SCENE[host.gameId] ? 'l' : ''}` : WIN_OWN.has(host.gameId) ? `art/celeb/win/${host.gameId}.mp4?v=2` : 'art/celeb/winner.mp4?v=1';
const oldWin = () => WIN_OWN.has(host.gameId) ? `art/celeb/win/${host.gameId}.mp4?v=2` : 'art/celeb/winner.mp4?v=1';
function warmEnd() {
  if (warmed === host.gameId) return; warmed = host.gameId;
  const a = END_ART[THEME_OF[host.gameId]];
  if (a) { const im = new Image(); im.src = `art/win-${a}.jpg`; im.decode?.().catch(() => {}); warmEnd.img = im; }
  if (sceneOn()) SCENE_ART().forEach(u => { const i = new Image(); i.src = u; i.decode?.().catch(() => {}); });
  if (celebOn()) fetch(winSrc()).then(r => r.blob()).catch(() => {});
}
// Once the ceremony covers the screen, the game underneath stops being drawn (cerfull), so the box only draws the
// ceremony; it comes back as the ceremony starts to fade out.
function coverUp(el) { setTimeout(() => { if (el.isConnected && !el.classList.contains('out')) document.body.classList.add('cerfull'); }, 600); }
function uncover() { document.body.classList.remove('cerfull'); }
// The highlight reel (js/reel.js), between the podium and the final results. On trial on admin-linked screens, or ?reel;
// ?noreel turns it off. reelOf() is called as the podium opens, so its pictures are there when the podium closes.
const reelOn = () => (owned().admin || tq.has('reel') || lookOut()) && !tq.has('noreel');
// A reel is worth watching when it brings back what people wrote, drew or answered. In these games the best moment is an
// action, and all the reel could show was a number on a card (Tom, 26 Dec, Tucked Away and Crowded Floe: "Highlights
// don't work"), so they go straight from the podium to the results. Each still has its reel(s), ready for a real replay.
const NO_REEL = new Set(['boat', 'stunt', 'hide', 'thinice', 'bumpoff', 'bridge', 'bluffcards', 'bowl', 'clock', 'cookiejar', 'copycat', 'ducks', 'freeze', 'getaway', 'gold', 'groan', 'flashlight', 'hunt', 'lob', 'medals', 'memory', 'rps']);
function reelOf() {
  if (!reelOn() || !game().reel) return null;
  if (NO_REEL.has(host.gameId)) return null;
  try { const r = buildReel(game().reel(host.state)); if (r) warmReel(r); return r; } catch (e) { console.warn('reel', e); return null; }
}
function playReel(r) {
  const el = document.createElement('div'); el.className = 'ceremony reel'; el.dataset.game = host.gameId;
  if (worldOn()) { el.classList.add('inworld'); el.style.background = `linear-gradient(#0a0920b8,#0a0920d9),url(${worldArt()}) center/cover`; }   // in front of the game's own place, darkened
  el.innerHTML = r.html;
  shots.length = 0; document.querySelectorAll('.twban, .twfly').forEach(x => x.remove());   // a late twist announcement never covers the reel
  document.body.append(el); document.dispatchEvent(new CustomEvent('cc-faces', { detail: el })); coverUp(el);
  tap.fn?.('ceremony', [el.className, '', el.innerHTML, 0, r.ms]);
  const t0 = Date.now(), timers = r.beats.map(([ms, name]) => setTimeout(() => { if (sfx.on) play(name); }, ms));
  const stop = () => { timers.forEach(clearTimeout); removeEventListener('keydown', key, true); if (ceremonyOff === off) ceremonyOff = null; tap.fn?.('ceremonyOff', []); uncover(); };
  const close = () => { if (el.classList.contains('out')) return; stop(); el.classList.add('out'); setTimeout(() => el.remove(), 500); focusAfter(); };
  // The press that closed the podium must not skip the reel as well.
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && Date.now() - t0 > 700) close(); };
  const off = () => { stop(); el.remove(); };   // the next game was picked on a phone
  addEventListener('keydown', key, true); el.onclick = close; ceremonyOff = off; timers.push(setTimeout(close, r.ms));
}
// A game the whole room plays as one squad (Hint Squad, squadEnd in the game): no podium, everyone on one wide stage, the score
// in the light above them (23 Dec, admin TVs, on trial; c_crewend in tools/clips/coop.py).
const squadOn = () => !!game().squadEnd && !coopOn() && celebOn() && !document.body.classList.contains('lite');
function squadCeremony() {
  const end = game().squadEnd(tvView()), base = `art/celeb/scene/${host.gameId}`; if (!end) return false;
  ceremonyOff?.(); stopBed(); shots.length = 0; document.querySelectorAll('.twban, .twfly').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'ceremony squadend'; el.dataset.game = host.gameId; el.style.backgroundImage = `url(${base}.jpg?v=1)`;
  const n = host.players.length;
  el.innerHTML = `<div class="sqpool"><h2>${esc(end.title)}</h2><b>${esc(end.score)}</b><span>${esc(end.sub)}</span>${end.note ? `<em>${esc(end.note)}</em>` : ''}</div><div class="sqrow" style="--n:${n}">${host.players.map((q, i) => `<div style="--i:${i}"><i>${faceHtml(q.face, '🙂', end.good ? 'wow' : 'happy')}</i><small>${esc(q.name)}</small></div>`).join('')}</div><p class="muted">Press any button to continue</p>`;
  const vid = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: `${base}.mp4?v=1` }); vid.setAttribute('muted', ''); el.prepend(vid);
  vid.onerror = () => { vid.remove(); el.style.backgroundImage = `url(${base}-end.jpg?v=1)`; }; vid.onplaying = () => vid.classList.add('on'); setTimeout(() => vid.play().catch(() => vid.onerror()), 400);
  document.body.append(el); coverUp(el);
  const highlights = reelOf(), T = [];
  if (sfx.on) { for (let i = 0; i < 5; i++) T.push(setTimeout(() => play('lockin'), 870 + i * 233)); T.push(setTimeout(() => { play('fanfare'); if (end.good) play('cheer'); }, 2500)); }
  const close = () => { if (el.classList.contains('out') || !el.isConnected) return; T.forEach(clearTimeout); const more = highlights && host.state?.phase === 'over'; if (!more) uncover(); el.classList.add('out'); setTimeout(() => { freeVideo(vid); el.remove(); }, 500); removeEventListener('keydown', key, true); if (more) playReel(highlights); else focusAfter(); };
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); close(); };
  setTimeout(() => addEventListener('keydown', key, true), 1500); el.onclick = close; T.push(setTimeout(close, 10000)); ceremonyOff = () => { T.forEach(clearTimeout); removeEventListener('keydown', key, true); freeVideo(vid); el.remove(); uncover(); };
  return true;
}
function ceremony() {
  if (coopOn()) return coopCeremony();
  if (squadOn()) return squadCeremony();
  const v = tvView();
  if (teamEnd() && teamPods(v)) { stopBed(); return teamCeremony(v); }
  let list = Array.isArray(v.scores) && v.scores.length >= 2 && v.scores[0]?.name ? v.scores : null;
  // Games that don't list scores (GOAT Toss, Tom 30 Nov) use the score chips along the bottom of their screen.
  if (ownEnd()) return false;
  if (!list && !game().meta.teams) list = sortedStand();
  if (!list && Array.isArray(v.teams) && typeof v.teams[0]?.score === 'number') list = [...v.teams].sort((a, b) => b.score - a.score);
  list = bestFirst(list);
  if (!list || list.length < 2 || (matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'))) return false;   // one player alone: no "And the winner is…" (6 Dec)
  ceremonyOff?.();
  stopBed(); stopLoop('music-standings'); stopLoop('bed-intro');   // one piece of music at a time
  if (stand.el) stand.skip?.();
  const el = document.createElement('div');
  el.className = 'ceremony';
  el.dataset.theme = THEME_OF[host.gameId] || ''; el.dataset.game = host.gameId;
  const face = n => host.players.find(p => p.name === n)?.face;
  const val = p => { if (typeof p.label === 'string') return p.label; const k = ['score', 'chips', 'hearts', 'books'].find(x => typeof p[x] === 'number'); return k ? p[k].toLocaleString() : typeof p.burns === 'number' ? p.burns + ' 🔥' : ''; };
  const tie = list.length > 1 && val(list[0]) !== '' && val(list[0]) === val(list[1]);
  const flat = tie && list.every(p => val(p) === val(list[0]));   // nobody pulled ahead at all
  const rankOf = i => list.findIndex(p => val(p) === val(list[i])) + 1;   // tied players share a step
  const top = podTop(list);
  // Photo finish: the top two within a whisker get a slow-motion zoom and a second drumroll first.
  const num = p => { const k = ['score', 'chips', 'hearts', 'books'].find(x => typeof p[x] === 'number'); return k ? p[k] : null; }, a0 = num(list[0]), a1 = list[1] ? num(list[1]) : null;
  const none = flat && a0 === 0;   // nobody scored at all: no gold podium and no "dead heat" (review, 5 Dec)
  const photo = !tie && a0 > 0 && a1 !== null && a1 > 0 && Math.abs(a0 - a1) / Math.max(a0, a1) <= 0.05, PF = photo ? 2200 : 0;
  countNight();
  const aw = (host.awards || []).filter(a => host.players.some(p => p.name === a[1])), LONG = aw.length ? 9500 + aw.length * 1100 : 0;
  el.innerHTML = `<h2>${none ? 'Nobody scored this time' : flat ? 'A dead heat!' : tie ? "It's a tie!" : 'And the winner is…'}</h2><div class="cpods">${[1, 0, 2].filter(i => top[i]).map(i => { const f = face(top[i].name); return `<div class="cpod c${i + 1} r${rankOf(i)}"><i class="${hatOf(top[i].name)}${rankOf(i) === 1 && !tie ? poseOf(top[i].name) : ''}" data-pose-of="${esc(top[i].name)}" data-who="${esc(top[i].name)}" style="--pc:${f?.[1] || '#232a5c'}">${faceHtml(f, '🏅', i === 0 ? 'happy' : i === 2 ? 'sad' : 'wow')}</i><b>${esc(top[i].name)}</b><span>${val(top[i])}</span><em>${rankOf(i)}</em></div>`; }).join('')}</div>${aw.length ? `<div class="cawards">${aw.map(([title, n, note, own], i) => { const f = face(n); return `<div class="caward" style="animation-delay:${6.2 + PF / 1000 + i * 1.1}s"><i style="--pc:${f?.[1] || '#232a5c'}">${faceHtml(f, '🏅', 'happy')}</i><div><small>${esc(title)}</small><b>${esc(n)}</b><span>${esc(note)}</span></div>${own === 'own' ? '' : '<em class="awpt">+1 tonight</em>'}</div>`; }).join('')}</div>` : ''}<p>Press any button to continue</p>`;
  if (none) el.classList.add('none');
  document.body.append(el); coverUp(el);
  tap.fn?.('ceremony', [el.className, el.dataset.theme, el.innerHTML, 3300, LONG ? 5000 + LONG : 11000]);
  const clip = winClip(el, tie || (top[2] && rankOf(2) < 3)), highlights = reelOf();
  const liveFx = () => { takeFx(); celebrate(fxPlay, confetti, ['fireworks', 'disco', 'balloons', 'streamers', 'confetti']); setTimeout(() => { if (el.isConnected) spotlight(el.querySelector('.cpod.c1'), 3600); }, 400); };
  if (aw.length) { el.classList.add('hasawards'); setTimeout(() => { if (el.isConnected) { banter('awards'); if (sfx.on) play('rise'); } }, 5600 + PF); aw.forEach((a, i) => setTimeout(() => { if (el.isConnected) { if (sfx.on) play('stamp'); charSound(a[1], 200); } }, 6300 + PF + i * 1100)); }
  if (sfx.on && host.settings.music) setTimeout(() => play('music-win'), 3600 + PF);
  if (sfx.on) setTimeout(() => { if (el.isConnected) play('applause'); }, 4300 + PF);
  // While the ceremony is up it swallows remote presses, so OK closes it instead of also pressing Play again underneath.
  const t0 = Date.now();
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); if (Date.now() - t0 > 4500) close(); };
  const close = () => { if (el.classList.contains('out') || !el.isConnected) return; const more = highlights && host.state?.phase === 'over'; tap.fn?.('ceremonyOff', []); if (!more) uncover(); el.classList.add('out'); setTimeout(() => { clip?.free(); el.remove(); }, 500); removeEventListener('keydown', key, true); if (more) playReel(highlights); else focusAfter(); };
  el.onclick = close; addEventListener('keydown', key, true); ceremonyOff = () => { tap.fn?.('ceremonyOff', []); uncover(); clip?.free(); el.remove(); removeEventListener('keydown', key, true); ceremonyOff = null; };
  if (sfx.on) { setTimeout(() => play('pop'), 700); setTimeout(() => play('pop'), 1700); play('drumroll'); setTimeout(() => play('drumroll'), 1500); setTimeout(() => { play('fanfare'); play('cheer'); }, 3300 + PF); }
  if (photo) { el.classList.add('photo'); setTimeout(() => { if (el.isConnected && sfx.on) play('drumroll'); }, 3000); setTimeout(() => el.classList.remove('photo'), 3300 + PF); }
  setTimeout(() => { el.classList.add('first'); /* one finale, a different one each game: fireworks, disco ball, balloons, streamers or confetti, with the spotlight on the winner (Tom, 10 Dec: more end celebrations, and never two at once) */ if (!clip?.play(liveFx)) liveFx(); if (top[0] && !tie) [300, 2600, 4900].forEach(t => setTimeout(() => el.isConnected && twirl(top[0].name), t)); }, 3300 + PF);
  setTimeout(close, (LONG ? 5000 + LONG : 11000) + PF);
  return true;
}
// The rendered winner backdrop (14 Dec, on trial like the logo sting): a clip made ahead of time in Blender
// (tools/celeb/) plays behind the podium from the moment first place rises, in place of the live finale (fireworks,
// disco ball, balloons…) and the spotlight. The podium, names and avatars are still drawn live on top, and the clip
// keeps the middle clear for them. A looks upgrade, not a frame-rate fix (the onn box's podium already ran smoothly). Admin-linked
// screens and ?celeb only (?noceleb turns it off) until Tom approves it. The game's own winners' backdrop shows while
// third and second rise; the clip fades in over it as first place rises. If the clip isn't ready to play by then, or
// fails, the live finale runs instead and the backdrop stays.
// A video taken off the page keeps its decoder until the browser gets round to collecting it, and a TV box has only a
// few (15 Dec: on the onn box the 17th and 18th clips of the clip test would not load). Let go of it straight away.
function freeVideo(v) { if (!v) return; try { v.pause(); v.removeAttribute('src'); v.load(); } catch {} }
// Rendered moment clips (16 Dec, on trial on admin-linked screens, or ?clips; ?noclips off): Blender clips from
// tools/clips/ played over the game at three shared moments: a 3, 2, 1, GO! countdown when the host has finished
// explaining a game, a ringing alarm clock when a timer runs out, and the marquee card for the final round. They
// passed the clip test on the onn box (15–16 Dec). Today's version still happens underneath; if a clip isn't ready to
// play within 0.9 s it's skipped. While one plays the game's clock stands still, so nobody loses time to it.
// Each game's own title card (16 Dec, on trial): its painted picture lands on a gold-framed card (tools/clips/scenes.py
// gametitle); the name and line under it are drawn live. The launch packs' games and the main free ones so far.
const TITLE_CLIPS = ['knockout', 'debate', 'monster', 'describe', 'dares', 'wordhunt', 'hide', 'thinice', 'gold', 'haunted', 'cookiejar', 'mystery', 'imposter', 'bluffcards', 'clock', 'blackjack', 'rps', 'freeze', 'hunt', 'copycat', 'memory', 'bluff', 'trivia', 'sketch', 'faker', 'grid', 'bowl', 'dash', 'crowd', 'charades', 'straight', 'sound', 'shade', 'whosaid', 'spin', 'bracket', 'werewolf', 'rebus', 'pindrop', 'funny', 'ducks', 'quick', 'potato', 'fib', 'control', 'agents', 'crew', 'meld', 'split', 'estimate', 'auction', 'deepcut', 'letters', 'lineup', 'tower', 'alibi', 'fairpoint', 'story', 'medals', 'bumpoff', 'lob', 'groan', 'bridge', 'getaway'];
// New-style titles (19 Dec, Tom: "Let's go with your recs"): a scene that acts out the game and ends on its name, built
// into the picture (tools/clips/titles.py), so no words are drawn over it.
const TITLE_OWN = new Set(['knockout', 'debate', 'monster', 'describe', 'dares', 'wordhunt', 'hide', 'thinice', 'control', 'gold', 'haunted', 'cookiejar', 'mystery', 'imposter', 'bluffcards', 'rebus', 'clock', 'bowl', 'dash', 'crowd', 'charades', 'sound', 'shade', 'whosaid', 'spin', 'bracket', 'werewolf', 'blackjack', 'rps', 'freeze', 'hunt', 'copycat', 'memory', 'bluff', 'trivia', 'sketch', 'faker', 'grid', 'straight', 'funny', 'ducks', 'quick', 'potato', 'fib', 'agents', 'auction', 'crew', 'deepcut', 'estimate', 'letters', 'lineup', 'meld', 'pindrop', 'split', 'tower', 'alibi', 'fairpoint', 'story', 'medals', 'bumpoff', 'lob', 'groan', 'bridge', 'getaway']), TITLE_NEW = new Set(['spin', 'alibi', 'fairpoint', 'story', 'copycat', 'ducks', 'freeze', 'hide', 'hunt', 'memory', 'rps', 'sound', 'thinice', 'medals', 'bumpoff', 'lob', 'groan', 'bridge', 'getaway']);   // TITLE_NEW: rendered again since v 6
const MOMENT_CLIPS = { roundintro: { src: 'art/clips/roundintro.mp4', ms: 2600 }, countdown: { src: 'art/clips/countdown.mp4', ms: 3500, v: 2 }, timesup: { src: 'art/clips/timesup.mp4', ms: 2800, v: 2 }, showcard: { src: 'art/clips/showcard.mp4', ms: 3500, v: 2 }, twist: { src: 'art/clips/twist.mp4', ms: 3200 }, nightfall: { src: 'art/clips/nightfall.mp4', ms: 4000 }, prize: { src: 'art/clips/prize.mp4', ms: 4000 }, sunrise: { src: 'art/clips/sunrise.mp4', ms: 4000 }, versus: { src: 'art/clips/versus.mp4', ms: 1800, v: 3 }, newgrid: { src: 'art/clips/newgrid.mp4', ms: 2000 }, bkchamp: { src: 'art/clips/bkchamp.mp4', ms: 3500, v: 2 }, jarsmash: { src: 'art/clips/jarsmash.mp4', ms: 2200 }, jarsafe: { src: 'art/clips/jarsafe.mp4', ms: 2000 }, knkduel: { src: 'art/clips/knkduel.mp4', ms: 1800 }, knkchamp: { src: 'art/clips/knkchamp.mp4', ms: 2200 }, floecrack: { src: 'art/clips/floecrack.mp4', ms: 2000, v: 2 }, floechamp: { src: 'art/clips/floechamp.mp4', ms: 2200 } };
RB_GAMES.forEach(id => (MOMENT_CLIPS['rb-' + id] = { src: `art/clips/rb/${id}.mp4`, ms: 2600 }));
RB_OWN.forEach(id => (MOMENT_CLIPS['rb-' + id] = { src: `art/clips/rb/${id}.mp4`, ms: 2600, v: 2, at: RB_AT[id] || [50, 24.1, 1] }));
RB_SIGN.forEach(id => (MOMENT_CLIPS['rb-' + id] = { src: `art/clips/rb/${id}-sign.mp4`, ms: 2600, at: [50, RB_LOW.has(id) ? 75 : 24.1, 1] }));
// The clips themselves are pictures only, and several played in silence (26 Dec, Tom: "3…2…1… and others like that are all
// just silent"). What is heard and when, in ms from the clip's first frame. A clip whose game or moment already plays a
// sound of its own (round cards, the final sign, the hat prize, night and morning, the ice) is not listed.
const CLIP_SND = { countdown: [['count', 230], ['count', 1230], ['count', 2230], ['countgo', 3010]], timesup: [['whoosh', 150], ['buzzer', 500]], versus: [['whoosh', 0], ['stamp', 240]], twist: [['whoosh', 100]], newgrid: [['whoosh', 100]], title: [['whoosh', 80]] };
const clipSounds = (id, el) => { if (sfx.on) for (const [n, ms] of CLIP_SND[id.startsWith('title:') ? 'title' : id] || []) setTimeout(() => { if (momEl === el && !host.paused) play(n); }, ms); };
// hold (ms): a round card whose words carry a rule (Crowded Floe's "Golden Floe: double, if you are alone on it") lingers
// on its plaque for that long, so the words can be read (Tom's flag 184, 17 Dec: the rule cards left in 1.4 s).
const HOLD_AT = c => (c.title ? 2.85 : c.at ? 1.95 : 2.1);   // seconds in: the last moment the plaque is still up (new-style round breaks lift it a little sooner)
// How much longer a round card's plaque stays to be read: its words at about 3.5 a second, beyond the 1.4 s it shows anyway.
const readHold = c => { if (!c?.sub || c.clip) return 0; const words = (c.title + ' ' + c.sub).split(/\s+/).length; return Math.min(3000, Math.max(0, Math.round((words / 3.5 * 1000 + 600 - 1400) / 100) * 100)); };
const clipOf = id => MOMENT_CLIPS[id] || (TITLE_CLIPS.includes(id.slice(6)) && id.startsWith('title:') ? TITLE_OWN.has(id.slice(6)) ? { src: `art/clips/title/${id.slice(6)}.mp4`, ms: 3000, v: id === 'title:thinice' || id === 'title:bracket' ? 8 : TITLE_NEW.has(id.slice(6)) ? 7 : 6, bare: true } : { src: `art/clips/title/${id.slice(6)}.mp4`, ms: 2800 } : null);
// The chosen game's title and round card are fetched while the room gathers, so they are there when it starts (19 Dec,
// Tom: no new title in Nice Try on a TV playing it for the first time: it was still downloading, so the drawn card showed).
// 20 Dec (Tom: Nice Try "jumped right into gameplay", no clip): on the onn the clip took longer than its 1.5 s to get going,
// and the game showed meanwhile. Now the title's video is made ready in the join screen from a copy held in memory, the
// screen is covered from the first moment, and a TV that still can't start it in 2.5 s shows the title's still picture.
const clipsWarm = new Set();
let titleReady = null;   // { id, v, url, still }: the next game's title, loaded and waiting
const titleStill = id => `art/clips/title/${id.slice(6)}.jpg?v=${clipOf(id).v || 1}`;
async function readyTitle(id) {
  if (titleReady?.id === id || !clipOf(id)) return;
  dropTitle(); const me = titleReady = { id }, c = clipOf(id);
  me.still = new Image(); me.still.src = titleStill(id);
  try {
    const r = await fetch(`${c.src}?v=${c.v || 1}`); if (!r.ok) throw 0;
    const b = await r.blob(); if (titleReady !== me) return;
    me.url = URL.createObjectURL(b); me.v = Object.assign(document.createElement('video'), { poster: NO_POSTER, muted: true, playsInline: true, preload: 'auto', src: me.url });
  } catch { if (titleReady === me) titleReady = null; }
}
function dropTitle() { const t = titleReady; titleReady = null; if (t?.v) freeVideo(t.v); if (t?.url) URL.revokeObjectURL(t.url); }
async function warmClips(id) {
  if (!id || !clipsOn()) return;
  if (!host.state) readyTitle('title:' + id);
  for (const k of ['title:' + id, ROUND_CLIP[id] || 'roundintro', 'timesup']) { const c = clipOf(k), u = c && `${c.src}?v=${c.v || 1}`; if (!u || clipsWarm.has(u)) continue; clipsWarm.add(u); try { await (await fetch(u)).blob(); } catch { clipsWarm.delete(u); return; } }
}
// cover: the clip's dark frame covers the screen from the first moment, before the video has loaded (round cards; Tom,
// 20 Dec: in Nice Try the answer cards showed, then the card's clip faded in over them, then the same answers again).
function momentClip(id, live = '', onStart, onFail, hold = 0, onEnd, cover = false) {
  let c = clipOf(id); if (c && id.startsWith('title:')) c = { ...c, title: true };
  if (!c || !clipsOn() || momEl) return false;
  const words = live; if (c.bare) live = '';
  // Someone far away (watch.html) has no clips: they get the drawn card with the same words, once the clip is really playing.
  const remoteCard = () => {
    if (!words) return; const t = document.createElement('template'); t.innerHTML = words;
    const b = [...t.content.querySelectorAll('b')].map(x => x.textContent.trim()).filter(Boolean); if (!b.length) return;
    tap.fn?.('titleCard', [b.join(' vs '), t.content.querySelector('span')?.textContent || '', `th-${THEME_OF[host.gameId] || 'night'} tg-${host.gameId}`, id.startsWith('title:') ? art(host.gameId, ICONS[host.gameId]) : '']);
  };
  const el = document.createElement('div');
  el.className = 'momclip'; el.dataset.clip = id;
  // The clip and its live text sit in one 16:9 frame that fits inside any window (Tom, 16 Dec: in a desktop browser
  // window Time's up ran off the screen); the rest of the window is dark.
  if (hold > 0) el.style.setProperty('--hold', hold + 'ms');
  el.innerHTML = `<div class="momframe"><video poster="${NO_POSTER}" muted playsinline preload="auto" src="${c.src}?v=${c.v || 1}"></video>${live ? `<div class="momlive">${live}</div>` : ''}</div>`;
  if (c.at) { el.classList.add('rbown'); ['--rx', '--ry', '--rk'].forEach((k, i) => el.style.setProperty(k, c.at[i])); }
  const title = id.startsWith('title:');
  let v = el.querySelector('video'), got = null;
  if (cover && !title) el.classList.add('now', 'on');
  if (title) {
    el.classList.add('now', 'on'); if (titleReady?.id === id && titleReady.v) { got = titleReady; titleReady = null; v.replaceWith(got.v); v = got.v; }
  }
  const t0 = performance.now(), note = how => { if (title && owned().admin) try { track('cliplab', { page: 'title', label: how, game: id.slice(6), n: Math.round(performance.now() - t0), d: { m: model(), ready: got ? 1 : 0 } }); } catch {} };
  document.body.append(el); momEl = el; lounge?.pause();   // one video plays at a time
  // A game that opens on a "VS" card (Rope a Point) holds it until its title is over, then shows it at once.
  if (title) document.body.classList.add('titling');
  const vsGo = () => { if (!title) return; document.querySelectorAll('.vsslam').forEach(o => o.getAnimations?.({ subtree: true }).forEach(a => { a.currentTime = 1200; })); document.body.classList.remove('titling'); };
  let started = false;
  const end = () => { if (momEl !== el) return; if (!started) onFail?.(); else onEnd?.(); momEl = null; if (title) el.classList.remove('now'); vsGo(); lounge?.play().catch(() => {}); el.classList.remove('on'); setTimeout(() => { freeVideo(v); if (got) URL.revokeObjectURL(got.url); el.remove(); }, 350); };
  const go = () => { if (started || momEl !== el) return; started = true; v.play().then(() => { el.classList.add('on'); clipSounds(id, el); remoteCard(); onStart?.(c.ms + hold); if (title) { note('played'); setTimeout(end, c.ms + 1500 + hold); }
    // The plaque waits on a still picture, once the confetti has fallen (19 Dec, Tom: slowed down, as it was, the confetti
    // moved twice a second and looked like lag).
    if (hold > 0) { const rest = () => { if (momEl !== el) return; if (v.currentTime < HOLD_AT(c)) return setTimeout(rest, 30); v.pause(); setTimeout(() => v.play().catch(() => {}), hold); }; setTimeout(rest, HOLD_AT(c) * 1000 - 100); }
  }, () => { if (momEl !== el) return; started = false; title ? still() : end(); }); };
  // The title that can't play: its still picture for as long as the clip, then the drawn card if that is missing too.
  const still = () => {
    if (started || momEl !== el) return; started = true;
    const im = new Image(); im.className = 'momstill'; im.alt = '';
    im.onload = () => { if (momEl !== el) return; v.replaceWith(im); note('still'); remoteCard(); onStart?.(c.ms); setTimeout(end, Math.max(c.ms, c.ms + hold - 1500)); };
    im.onerror = () => { started = false; note('failed'); end(); }; im.src = titleStill(id);
    setTimeout(() => { if (momEl === el && !im.isConnected) { started = false; note('failed'); end(); } }, 2500);
  };
  if (v.readyState >= 3) go();
  else v.addEventListener('canplay', go, { once: true });   // starts as soon as it can (15 Dec, onn box: 0.2–0.3 s)
  v.addEventListener('error', title ? still : end, { once: true });
  v.addEventListener('ended', end);
  if (title) setTimeout(still, 2500);
  else { setTimeout(() => { if (!started) end(); }, 900); setTimeout(end, c.ms + 1500 + hold); }
  return true;
}
// The game's clock stands still while a moment clip covers the screen.
// The menu and lobby background (16 Dec, on trial with the moment clips): soft lights drifting in a 10 s loop
// (art/clips/lounge.mp4) in place of the drifting shapes. It lets go of its video during a game.
// Bracket Battle plays over its own looping arena (art/clips/arena.mp4: sweeping spotlights, 16 Dec).
// 17 Dec (Tom's photos from the onn, this morning): after the box slept, the background video came back as a solid blue
// sheet over the menu. A video's decoder doesn't survive the box sleeping, so the video is let go while the page is
// hidden and made again when it comes back; a video that errors or stalls is dropped too (the painted backdrop shows).
let loungeWant = null;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { const w = lounge?.dataset.src || loungeWant; loungeBg(null); loungeWant = w; }
  else if (loungeWant) setTimeout(() => { if (!document.hidden && !lounge && loungeWant) loungeBg(loungeWant); }, 1200);
});
// One place per game (19 Dec, Tom: "just do them all"): the title's scene without its name is the background during play
// and behind the standings, and a strip of it heads the phones. Still pictures (art/world/), so nothing moves. Admin TVs only.
const WORLD = new Set(['fairpoint', 'flashlight', 'agents', 'alibi', 'auction', 'bluff', 'bluffcards', 'bowl', 'bracket', 'charades', 'clock', 'control', 'cookiejar', 'copycat', 'crew', 'crowd', 'dares', 'dash', 'debate', 'deepcut', 'describe', 'ducks', 'estimate', 'faker', 'fib', 'freeze', 'funny', 'gold', 'grid', 'haunted', 'hide', 'hunt', 'imposter', 'knockout', 'letters', 'lineup', 'meld', 'memory', 'monster', 'mystery', 'pindrop', 'potato', 'quick', 'rebus', 'rps', 'shade', 'sketch', 'sound', 'spin', 'split', 'story', 'straight', 'thinice', 'tower', 'trivia', 'whosaid', 'wordhunt', 'werewolf', 'bridge', 'medals', 'lob', 'groan', 'bumpoff', 'getaway']), WORLD_V = 4, PLATES_V = 16;
const worldOn = () => WORLD.has(host.gameId) && clipsOn();
const worldArt = () => new URL(`art/world/${host.gameId}.jpg?v=${WORLD_V}`, location.href).href;
let worldAt = '';
const RESULTISH = /reveal|result|score|roundEnd|handEnd|tally|verdict|sold|boom/i;   // unlike REVEALISH: not 'answer' or 'show', where people are still playing in some games
const LIGHTSUP = /End$|^(end|done|champ|debrief|after)$/i;   // a turn or the game just finished: lights up too, but nobody sulks (the other team was only watching)
// House lights (22 Dec): the set is dim while people think and lights up while a result is shown, and the board turns to
// glass so the set shows through. A class on the page, set as each screen is drawn; css/app.css fades one still picture.
const lights = () => document.body.classList.toggle('lit', !!(host.state && !host.intro && worldOn() && host.state.phase !== 'over' && (RESULTISH.test(host.state.phase) || LIGHTSUP.test(host.state.phase) || (host.gameId === 'sound' && host.state.phase === 'show'))));
function worldBack(on) {
  const id = on && worldOn() ? host.gameId : ''; if (id === worldAt) return;
  worldAt = id; const b = document.body; b.style.removeProperty('--pat'); b.classList.toggle('world', !!id); document.getElementById('worldbg')?.remove(); if (!id) return;
  if (!document.getElementById('css-world')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-world', rel: 'stylesheet', href: `css/world.css?v=${WORLD_V}` }));
  if (!document.getElementById('css-plates')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-plates', rel: 'stylesheet', href: `css/plates.css?v=${PLATES_V}` }));   // each game's score plates, answer plates and board frame (22 Dec)
  // A layer of its own, not the page's background: the lobby's picture stayed on the top of the screen in two games.
  const el = Object.assign(document.createElement('div'), { id: 'worldbg' }); el.style.background = `var(--wash,linear-gradient(#070a2073,#070a2033 38%,#070a20a6)),url(${worldArt()}) center/cover`; b.prepend(el);
  // The same place with the house lights up (tools/worldlit.py), over it: seen while a result is on screen (lights()).
  const lit = document.createElement('i'); lit.style.background = `url(${new URL(`art/world/${id}-lit.jpg?v=${WORLD_V}`, location.href).href}) center/cover`; el.append(lit);
}
function loungeBg(on) {
  if (!document.hidden) loungeWant = on;
  if (document.hidden) on = null;
  on = on && clipsOn() ? on : null;
  if (lounge && lounge.dataset.src !== on) { freeVideo(lounge); lounge.remove(); lounge = null; document.body.classList.remove('bgvid'); }
  if (!on) { if (lounge) { freeVideo(lounge); lounge.remove(); lounge = null; document.body.classList.remove('bgvid'); } return; }
  if (lounge) return;
  lounge = Object.assign(document.createElement('video'), { poster: NO_POSTER, id: 'loungebg', muted: true, loop: true, playsInline: true, preload: 'auto', src: `art/clips/${on}.mp4?v=${on === "lounge" ? 2 : 1}` }); lounge.dataset.src = on;
  document.body.prepend(lounge);
  const v = lounge;
  const drop = () => { if (lounge !== v) return; freeVideo(v); v.remove(); lounge = null; document.body.classList.remove('bgvid'); };
  v.addEventListener('error', drop, { once: true }); v.addEventListener('emptied', () => { if (v.isConnected && !v.getAttribute('src')) drop(); });
  v.addEventListener('canplay', () => { if (momEl) { document.body.classList.add('bgvid'); return; } v.play().then(() => { if (lounge === v) document.body.classList.add('bgvid'); }, () => {}); }, { once: true });
}
// The wipe between rounds, on trial (trialOn): something from the game's own set covers the screen, the new round is drawn
// behind it, and it leaves (WIPES: still pictures that css/wipes.css slides, so it costs a TV little). Without clips it is
// the light streak (flash 'wipe').
// 22 Dec (Tom: only after a round, and somewhat infrequent): a wipe plays only where a game says a new round opens (WIPE_TO:
// the steps that open one), only coming from the last round's result, never next to a round card or the standings, and at
// most once every 3 minutes, counted from the start of the game. A game without WIPE_TO never wipes.
// 24 Dec (Tom: "more customized to each game"): one of its own for each game that has WIPE_TO. A game with WIPE_TO and no row
// here closes the red curtain. `i` marks pictures that travel together. snd: [stage, sound, ms after the stage starts].
// ?wipegap=5 for testing (seconds).
const WIPE_GAP = (+tq.get('wipegap') || 180) * 1000, WIPES_V = 1;
const WIPES = {
  bluff: { pics: ['file', 'mark', 'stamp'], group: 2, snd: [['in', 'whoosh', 0], ['mid', 'stamp', 190]] },
  fib: { pics: ['real', 'rubbish'], snd: [['in', 'whoosh', 80], ['mid', 'thud', 0]] },
  deepcut: { pics: ['0', '1', '2', '3', '4'], snd: [['in', 'whoosh', 0], ['mid', 'thud', 0]] },
  gold: { pics: ['fall'], snd: [['in', 'stampede', 120]] },
  dash: { pics: ['0', '1', '2', '3'], snd: [['in', 'scribble', 0]] },
};
function dropWipe() { wipe.el?.remove(); wipe.el = null; wipe.ready = false; }
function loadWipe() {
  const el = document.createElement('div'), id = host.gameId, own = WIPES[id], curtain = '<img src="art/clips/wipes/curtain.webp?v=2" alt="">';
  const pics = own?.pics.map((n, i) => `<img class="p${i}" style="--i:${i}" src="art/clips/wipes/${id}-${n}.webp?v=${WIPES_V}" alt="">`);
  el.className = own ? 'gamewipe' : 'wipeclip'; wipe.el = el;
  el.innerHTML = own ? `<div class="gw gw-${id}">${own.group ? `<i>${pics.slice(0, own.group).join('')}</i>` : ''}${pics.slice(own.group || 0).join('')}</div>` : curtain + curtain;
  document.body.append(el);
  let css = document.getElementById('css-wipes'), styled = 1;
  if (own && !css) {
    css = Object.assign(document.createElement('link'), { id: 'css-wipes', rel: 'stylesheet', href: `css/wipes.css?v=${WIPES_V}` });
    styled = new Promise((ok, no) => { css.onload = ok; css.onerror = () => { css.remove(); no(); }; }); document.head.append(css);
  }
  if (own) warmSounds(own.snd.map(x => x[1]));
  Promise.all([styled, ...[...el.querySelectorAll('img')].map(m => m.decode())]).then(() => { if (wipe.el === el) wipe.ready = true; }, () => { if (wipe.el === el) dropWipe(); });
}
function wipeGame() { if (wipe.game !== host.gameId) { wipe.game = host.gameId; wipe.at = Date.now(); dropWipe(); } }
function roundWipe() {
  const s = host.state, to = game().WIPE_TO, now = Date.now();
  wipeGame();
  // WIPE_FROM (Tom, 25 Dec, Fill in the Funny: a wipe after everyone has written, before the first answers): the steps a game
  // names here open with a wipe every time, not only after a result, and without the 3-minute gap.
  const from = game().WIPE_FROM, opens = from ? from.some(p => wipe.from.startsWith(p)) : REVEALISH.test(wipe.from);
  if (!to || (!from && now - wipe.at < WIPE_GAP)) return;
  if (trialOn() && !wipe.el) loadWipe();   // fetched a step or more ahead; not ready in time means no wipe this round
  if (!to.includes(s.phase) || !opens || momEl || document.querySelector('.tcard, .standings, .ceremony')) return;
  if (!trialOn()) { wipe.at = now; return flash('wipe'); }
  if (!wipe.ready) return;
  // Each stage waits for the one before: the page redraws when the screen is really covered, and the wipe leaves when the new
  // round is really on screen. It used to run on a fixed clock (redraw at 0.32 s, gone from 0.5 s), so on a slow TV the old
  // screen came back from behind the wipe and then changed.
  const el = wipe.el, own = WIPES[host.gameId]; wipe.at = now; wipe.hold = now + 1500;
  // Start a stage; `then` runs when its last picture has stopped, or after `most` ms on a page whose animations don't run.
  const stage = (name, most, then) => {
    let done = false; const go = () => { if (!done) { done = true; if (wipe.el === el) then(); } };
    el.classList.add(name);
    own?.snd.forEach(([at, id, ms]) => { if (at === name) setTimeout(() => { if (sfx.on && wipe.el === el) play(id); }, ms); });
    const run = el.getAnimations?.({ subtree: true }) || [];
    if (run.length) Promise.all(run.map(a => a.finished)).then(go, go);
    setTimeout(go, most);
  };
  const drawn = () => { wipe.hold = 0; render(); requestAnimationFrame(() => requestAnimationFrame(() => stage('mid', 1200, () => stage('out', 1500, dropWipe)))); };
  stage('in', 1500, drawn);
}
// Right and wrong answer stings (16 Dec, on trial): rendered on black and laid over the game with 'screen' blending,
// so black is see-through and the reveal stays readable. 'right' replaces the drawn confetti and streamers of a
// winning reveal (page animation that strains the onn box), 'wrong' the red buzzer flash. One at a time.
function fxClip(id) {
  if (!clipsOn() || fxEl || momEl) return false;
  const el = document.createElement('video'); el.poster = NO_POSTER;
  Object.assign(el, { muted: true, playsInline: true, preload: 'auto', src: `art/clips/${id}.mp4?v=1`, className: 'fxclip' });
  el.dataset.clip = id;
  document.body.append(el); fxEl = el;
  const end = () => { if (fxEl !== el) return; fxEl = null; freeVideo(el); el.remove(); };
  el.addEventListener('canplay', () => el.play().catch(end), { once: true });
  el.addEventListener('ended', end); el.addEventListener('error', end);
  setTimeout(end, 3000);
  return true;
}
// A game can ask for one of its own clips part-way through a screen (Out You Go's champion, on the reveal's last beat):
// window.dispatchEvent(new CustomEvent('cc-clip', { detail: { id, live } })). Nothing happens where clips are off.
addEventListener('cc-clip', e => { const d = e.detail || {}; if (host.state && typeof d.id === 'string') momentClip(d.id, d.live || '', holdFor); });
function holdFor(ms) { if (!host.state || openHold) return;   // before play starts the clock is held anyway
  // A reveal that has just opened under the clip waits for it too (Tom, 26 Dec: the ringing clock covered the next part). Its
  // beats and score chips ran on their own clock, so the first two seconds of them were never seen.
  if (beats.last && Date.now() < beats.start + BEAT_FIRST) {
    beats.start += ms; runBeats();
    const ss = scoreShow; if (ss.until > Date.now()) { ss.until += ms; phoneHold = ss.until; clearTimeout(ss.timer); ss.timer = setTimeout(() => { phoneHold = 0; holdScores(); sendViews(); }, ss.until - Date.now() + 30); }
  }
  shiftTimes(host.state, ms); coverUntil = Math.max(coverUntil, Date.now() + ms); save(); sendViews(); }
function winClip(el, plain = false) {
  if (!celebOn()) return null;
  // The scenes' steps are at fixed heights, so tied players (and three or four teams) stand on drawn dark steps in the game's own
  // place instead (23 Dec; before, they got the old bright podium), with the live finale.
  if (plain && sceneOn() && worldOn()) { el.classList.add('placescene'); el.style.backgroundImage = `linear-gradient(#05071ab3,#05071a4d 45%,#05071ae6),url(${worldArt()})`; return null; }
  const v = document.createElement('video'); v.poster = NO_POSTER;
  v.className = 'cervid'; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.poster = NO_POSTER;
  const scene = sceneOn() && !plain;
  v.src = plain && WIN_SCENE.has(host.gameId) ? oldWin() : winSrc();
  if (scene) { el.classList.add('podscene'); el.style.backgroundImage = `url(${SCENE_ART()[0]})`; }
  let bad = false;
  const drop = () => { bad = true; freeVideo(v); v.remove(); el.classList.remove('vid'); if (scene) el.style.backgroundImage = `url(${SCENE_ART()[1]})`; };
  v.addEventListener('error', drop, { once: true });
  const loopAt = scene ? LOOP_SCENE[host.gameId] : undefined;
  if (loopAt !== undefined) v.addEventListener('ended', () => { if (!bad && el.isConnected) { v.currentTime = loopAt; v.play().catch(() => {}); } });
  el.prepend(v); el.classList.add('vid');
  // 16 Dec: Smooth mode briefly started the clip the moment it could play, to cover the podium build. On the onn it
  // measured worse (12 freezes in 16 s, worst second 3 fps, against 4-11 before), so the clip waits for first place again.
  const early = false;
  return {
    free: () => freeVideo(v),
    play(fallback) {
      if (early) return true;   // already running (Smooth mode)
      if (bad || !el.isConnected || v.readyState < 3) { drop(); return false; }
      const p = v.play();
      el.classList.add('vidon');
      if (p?.catch) p.catch(() => { if (!bad) { drop(); fallback?.(); } });
      return true;
    },
  };
}

// ---------- Game Show Night (5 Dec, from looking at TV game shows; our own format) ----------
// A ready-made night of three short rounds from different games, then the Big Final. Each round pays into everyone's
// bank by finishing place, and the stakes rise every round (×1, ×2, ×3). The finale game was removed on 11 Dec, so the
// third round is the final and the bank decides (the finale code below stays dormant: it runs only if GAMES.trapdoor exists).
const SHOW_POOL = ['trivia', 'crowd', 'spin', 'fib', 'rebus', 'quick', 'funny', 'bracket', 'whosaid', 'pindrop', 'tower', 'debate', 'lineup', 'describe'];
const SHOW_PAY = [3000, 2000, 1000];
// Back in the lobby, people who joined during the game get their seats straight away (5 Dec, joining test pass: they
// used to wait in the audience until the next game started).
function seatAudience() { let n = 0; while (host.audience.length && seatFree()) { host.players.push(host.audience.shift()); n++; } if (n) { lastSent = {}; save(); } }
function startShow() {
  const n = host.players.length, ok = id => GAMES[id] && !hiddenHere(id) && !locked(id) && !flags().off.includes(id) && (!n || (n >= GAMES[id].meta.min && n <= GAMES[id].meta.max));
  const pool = SHOW_POOL.filter(ok).sort(() => Math.random() - 0.5), list = pool.slice(0, 3);
  if (list.length < 2) { flag('🎤 Game Show Night needs a few more games unlocked on this screen.'); return; }
  const finale = ok('trapdoor') || (!n && GAMES.trapdoor && !hiddenHere('trapdoor') && !locked('trapdoor'));
  host.show = { round: 0, rounds: list.length, games: [...list], finale, bank: {}, done: false };
  if (finale) list.push('trapdoor');
  host.queue = list.slice(1); host.night = 'show'; host.gameId = list[0]; host.screen = 'gather'; save();
  if (sfx.on) play('fanfare');
  setTimeout(() => { flag(`🎤 <b>Game Show Night!</b> ${host.show.rounds} rounds, rising stakes${finale ? ', then the Big Final' : ''}.`); say(quip('showStart')); }, 400);
  return changed();
}
const showFinal = () => host.night === 'show' && host.show?.finale && host.gameId === 'trapdoor' && host.show.round >= host.show.rounds;
// What the next game is told: rounds are short; the final gets everyone's bank as coins.
function showOpts() {
  if (host.night !== 'show' || !host.show) return {};
  if (showFinal()) return { finale: { coins: Object.fromEntries(host.players.map(p => [p.pid, Math.round((host.show.bank[p.name] || 0) / 1000)])) } };
  return { short: true, long: false };
}
function showBank(list) {
  const sh = host.show; if (host.night !== 'show' || !sh || sh.done) return;
  const bank = sh.bank;
  if (showFinal()) {
    // The final replaces each bank with what survived.
    const s = host.state; for (const p of host.players) bank[p.name] = s.scores?.[p.pid] || 0;
    sh.done = true;
  } else if (list) {
    const k = sh.round + 1;
    list.forEach((p, i) => { bank[p.name] = (bank[p.name] || 0) + (SHOW_PAY[i] || 500) * k; });
    sh.round++;
    if (!sh.finale && sh.round >= sh.rounds) sh.done = true;
  } else sh.round++;
  const top = Object.entries(bank).sort((a, b) => b[1] - a[1]);
  if (sh.done && top.length) setTimeout(() => { flag(`🏆 <b>${esc(top[0][0])}</b> wins Game Show Night with $${top[0][1].toLocaleString()}!`); flash('gold'); if (sfx.on) play('applause'); sayLow(quip('showWin')); }, 6000);
  else if (!sh.done) setTimeout(() => { if (host.night !== 'show') return; const k = sh.round; say(quip(showFinal() || (sh.finale && k >= sh.rounds) ? 'showFinal' : k === 1 ? 'showRound2' : 'showRound3')); }, 9000);   // the next round announced on the way back to the lobby
  save();
}
let twoRowUp = false;   // the two-player row is on the launcher (js: drawn in render's menu branch)
let roomRowUp = false;   // has the "Good for the N of you" row been shown to this room yet?
// ---------- Night for Two (5 Dec): three games head to head, best of three ----------
// The count of games won this night is kept per name; a tied game counts for nobody.
function startTwo(n) {
  host.two = { wins: {}, played: 0, of: n, done: false };
  setTimeout(() => { if (host.night !== 'two') return; flag(`💞 <b>Night for Two!</b> ${n} games, head to head.`); say(quip('twoStart')); }, 400);
}
function twoScore(winners) {
  const tw = host.two; if (host.night !== 'two' || !tw || tw.done) return;
  tw.played++;
  if (winners.length === 1) tw.wins[winners[0]] = (tw.wins[winners[0]] || 0) + 1;
  if (host.queue?.length) return save();
  tw.done = true;
  const top = Object.entries(tw.wins).sort((a, b) => b[1] - a[1]), tie = !top.length || (top[1] && top[1][1] === top[0][1]);
  setTimeout(() => {
    if (tie) { flag('💞 <b>All square!</b> Night for Two ends level.'); sayLow(quip('twoTie')); }
    else { flag(`🏆 <b>${esc(top[0][0])}</b> takes Night for Two, ${top[0][1]} to ${top[1]?.[1] || 0}!`); flash('gold'); if (sfx.on) play('applause'); sayLow(quip('twoWin')); }
  }, 6000);
  save();
}
const twoTally = () => { const tw = host.two; if (host.night !== 'two' || !tw) return ''; const ps = host.players.slice(0, 4).map(p => `<i class="${(tw.wins[p.name] || 0) === Math.max(0, ...Object.values(tw.wins)) && tw.played ? 'lead' : ''}">${esc(p.name)} <b>${tw.wins[p.name] || 0}</b></i>`).join(''); return `<span class="showbank">${ps}</span>`; };
function showBar() {
  const sh = host.show, top = Object.entries(sh.bank).sort((a, b) => b[1] - a[1]), fin = showFinal();
  const stage = sh.done ? 'Show over' : fin ? 'The Big Final' : `Round ${sh.round + 1} of ${sh.rounds} · stakes ×${sh.round + 1}`;
  return `<div class="nightbar showbar"><b>🎤 Game Show Night</b><span><b>${stage}</b>${!sh.done ? ` · ${esc(game().meta.name)}` : ''}${host.queue?.length ? ` · then ${host.queue.map(id => esc(GAMES[id].meta.name)).join(' → ')}` : ''}</span>${top.length ? `<span class="showbank">${top.slice(0, 4).map(([n, b], i) => `<i class="${i === 0 ? 'lead' : ''}">${esc(n)} <b>$${b.toLocaleString()}</b></i>`).join('')}</span>` : ''}${fin ? '<small>Your bank is your coins: one per $1,000 (three at least). Right answer doubles.</small>' : ''}</div>`;
}

// Tonight's tally: who won what, for the awards at the end of the night.
function countNight() {
  const s = host.state;
  if (!s || s.phase !== 'over' || host.counted) return;
  host.counted = true;
  const v = game().tvView(s, Date.now());
  const t = (host.tally = host.tally || { games: [], by: {} }); t.at = Date.now();
  const row = n => (t.by[n] = t.by[n] || { wins: 0, podiums: 0, games: 0, last: 0 });
  t.prev = Object.fromEntries(Object.entries(t.by).map(([n, r]) => [n, r.pts || 0]));   // for the night board's hops
  host.players.forEach(p => row(p.name).games++);
  let winners = [];
  const list = bestFirst((Array.isArray(v.scores) && v.scores[0]?.name ? v.scores : null) || (!game().meta.teams ? sortedStand() : null));
  // One player alone is a score, not a win (review 7 Dec: a one-player Blackjack counted as a night win).
  const alone = !list || list.length < 2 || host.players.length < 2;
  const place = list ? list.map((p, i) => placeOf(list, i)) : [], key = list && NUMK.find(k => typeof list[0][k] === 'number');
  const nobody = !!key && key !== 'hearts' && !lowWins() && list.every(p => p[key] === 0);   // nobody scored at all: nobody gets a win for it
  if (list && !ownEnd()) {
    winners = alone || nobody ? [] : list.filter((p, i) => place[i] === 1).map(p => p.name);
    if (!alone && !nobody) {
      list.forEach((p, i) => { if (place[i] <= 3) row(p.name).podiums++; });
      const worst = Math.max(...place); if (worst > 1) list.forEach((p, i) => { if (place[i] === worst) row(p.name).last++; });   // everyone tied at the bottom, or nobody when all are level
    }
  } else if (Array.isArray(v.teams) && typeof v.teams[0]?.score === 'number') {
    const top = Math.max(...v.teams.map(x => x.score));
    winners = v.teams.filter(x => x.score === top).flatMap(x => x.members || []);
    const w = v.teams.findIndex(x => x.score === top);
    if (v.teams.filter(x => x.score === top).length === 1) { host.teamFlash = { id: Date.now(), c: ['#ffcf6b', '#a9b8ff'][w] || '#FFC83D', label: (n => n + (/^team\b/i.test(n) ? ' wins!' : ' win!'))(v.teams[w].name || teamName(w)) }; setTimeout(() => { lastSent = {}; sendViews(true); }, 1200); }
  } else if (game().meta.teams && teamPods(v)) winners = teamPods(v)[0].who.filter(n => host.players.some(p => p.name === n));   // a team game that names its winning team without scores (Word Turf): the whole team gets the night points
  else if (typeof v.winner === 'string' && host.players.some(p => p.name === v.winner)) winners = [v.winner];
  else if (Array.isArray(v.winners)) winners = v.winners.filter(n => host.players.some(p => p.name === n));
  winners.forEach(n => { row(n).wins++; row(n).pts = (row(n).pts || 0) + 3; });
  if (Array.isArray(v.nightBonus)) v.nightBonus.filter(n => host.players.some(p => p.name === n)).forEach(n => { row(n).pts = (row(n).pts || 0) + 1; });   // a game's small extra (Werewolf's right ghost guesses, C142)
  if (host.sock && t.by[host.sock] && host.settings.sock !== false) t.by[host.sock].pts = Math.max(0, (t.by[host.sock].pts || 0) - 1);   // the Odd Sock costs a night point
  if (list && !ownEnd() && !alone && !nobody) list.forEach((p, i) => { if (!winners.includes(p.name) && place[i] <= 3 && place[i] > 1 && (lowWins() || !(p.score <= 0))) row(p.name).pts = (row(p.name).pts || 0) + (place[i] === 2 ? 2 : 1); });   // tied places share the points; scoring nothing is not a place (four people on 0 each got one, 23 Dec)
  t.games.push({ game: game().meta.name, winners });
  showBank(list);
  twoScore(winners);
  // The game's best moment (a lie, a drawing, an answer the room loved) for tonight's recap.
  const top = s.top; if (top?.text && host.players.some(p => p.name && String(top.by || '').includes(p.name))) t.moments = [...(t.moments || []), { game: game().meta.name, label: top.label, text: top.text, by: top.by }].slice(-8);
  // The crown and the dunce cap go to this game's winner and its last place, and stay on into the next game.
  const hk = list && ['score', 'chips', 'hearts', 'books', 'burns'].find(k => typeof list[0][k] === 'number');
  host.hats = (list && !hk) ? { crown: winners.length === 1 ? winners[0] : null, cap: null } : hatsFor(list && !alone ? list.map(p => ({ name: p.name, val: p[hk] })) : null, winners);
  // The silly awards, from what everyone got up to. They also go on tonight's keepsake.
  if (list && !ownEnd() && host.stats) {
    host.stats.fans = Object.fromEntries(host.audience.filter(a => host.fans?.[a.pid]).map(a => [a.pid, host.fans[a.pid]]));
    // A game's own awards come first (Hands Up' "most likely to…" titles; review 7 Dec: they were drawn on the
    // game's end screen, which the ceremony covers). A game exports endAwards(state) → [[title, name, note]]; they are
    // shown with the shared ones but carry no night point (one per player, the shared ones fill up to three).
    let own = []; try { own = (game().endAwards?.(s) || []).filter(a => Array.isArray(a) && host.players.some(p => p.name === a[1])).map(a => [String(a[0]), a[1], String(a[2] || ''), 'own']); } catch {}
    const mine = []; for (const a of own) if (mine.length < 3 && !mine.some(x => x[1] === a[1])) mine.push(a);
    host.awards = [...mine, ...pickAwards(host.stats, list.map(p => p.name)).filter(a => !mine.some(x => x[1] === a[1]))].slice(0, Math.max(3, mine.length + 1));
    t.titles = [...(t.titles || []), ...host.awards.map(a => [a[0], a[1]])].slice(-12);
    // Bonus awards count (in the spirit of end-of-game bonus stars): each is worth a night point, so tonight's
    // standings can still change hands at the very end.
    host.awards.forEach(a => { if (t.by[a[1]] && a[3] !== 'own') t.by[a[1]].pts = (t.by[a[1]].pts || 0) + 1; });
  }
  // Prize-machine tickets: 1 for playing, 1 more for a podium, 2 more for a win.
  host.players.filter(p => !p.bot).forEach(p => { const r = row(p.name), i = list ? list.findIndex(x => x.name === p.name) : -1; r.tickets = (r.tickets || 0) + 1 + (winners.includes(p.name) ? 2 : 0) + (i >= 0 && place[i] <= 3 && !alone && !nobody ? 1 : 0); });
  if (realPlayers() && !DEMO) {
    const real = n => host.players.some(p => p.name === n && !p.bot);
    // The finishing order (best first) for rivalries; team games and no-table games keep just winners first.
    const order = (list && !game().meta.teams ? list.map(p => p.name) : [...winners, ...host.players.map(p => p.name).filter(n => !winners.includes(n))]).filter(real);
    const before = badgesOf();
    addTrophy(game().meta.name, winners.filter(real), s.top?.text ? { label: s.top.label, text: s.top.text, by: s.top.by } : null, order, last => list && !game().meta.teams && list.length >= 3 ? list[list.length - 1].name : null);
    newBadges(before);
  }
  save();
}
// What a phone needs to draw tonight's results as a picture to keep.
function nightCard() {
  const t = host.tally, face = n => { const f = host.players.find(p => p.name === n)?.face; return avNum(f) === null ? f?.[0] || '' : ''; };
  const top = Object.entries(t.by).sort((a, b) => (b[1].pts || 0) - (a[1].pts || 0) || b[1].wins - a[1].wins).map(([n, r]) => [n, r.pts || 0, face(n)]);
  return { date: new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), top, games: t.games.map(g => [g.game, g.winners.join(' & ')]), titles: (t.titles || []).slice(-5), moments: (t.moments || []).slice(-3).map(m => [m.label, m.text, m.by]), count: t.games.length };
}
function nightAwards() {
  const t = host.tally;
  if (!t?.games.length) return;
  const names = Object.keys(t.by), top = k => names.slice().sort((a, b) => (t.by[b].pts || 0) - (t.by[a].pts || 0) || t.by[b][k] - t.by[a][k])[0];
  const face = n => host.players.find(p => p.name === n)?.face;
  const awards = [];
  const champ = top('wins');
  if (t.by[champ].pts) awards.push(['🏆 Champion of the night', champ, `${t.by[champ].pts || 0} night points · ${t.by[champ].wins} win${t.by[champ].wins === 1 ? '' : 's'}`]);
  const pod = names.filter(n => n !== champ).sort((a, b) => t.by[b].podiums - t.by[a].podiums)[0];
  if (pod && t.by[pod].podiums) awards.push(['🥈 Always in the mix', pod, `${t.by[pod].podiums} top-three finish${t.by[pod].podiums === 1 ? "" : "es"}`]);
  const sport = names.filter(n => n !== champ && n !== pod).sort((a, b) => t.by[b].last - t.by[a].last || t.by[b].games - t.by[a].games)[0];
  if (sport) awards.push(['💛 Best sport', sport, `played ${t.by[sport].games} game${t.by[sport].games === 1 ? '' : 's'} and kept smiling`]);
  ceremonyOff?.();
  const el = document.createElement('div');
  el.className = 'ceremony first nightawards';
  el.innerHTML = `<h2>Tonight's awards</h2><div class="nawards">${awards.map(([title, n, note], i) => { const f = face(n); return `<div class="naward" style="animation-delay:${0.4 + i * 0.9}s"><small>${title}</small><i style="--pc:${f?.[1] || '#232a5c'}">${faceHtml(f, '🏅', 'happy')}</i><b>${esc(n)}</b><span>${esc(note)}</span></div>`; }).join('')}</div><div class="nlist">${t.games.map(g => `<span><b>${esc(g.game)}</b> ${g.winners.length ? esc(g.winners.join(' & ')) : '—'}</span>`).join('')}</div><p>📸 Everyone can save tonight's results from their phone, back on the menu. Press any button to close.</p>`;
  document.body.append(el);
  tap.fn?.('ceremony', [el.className, '', el.innerHTML, 0, 0]);
  const t0 = Date.now();
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); if (Date.now() - t0 > 1500) close(); };
  const close = () => { tap.fn?.('ceremonyOff', []); el.remove(); removeEventListener('keydown', key, true); };
  el.onclick = close; addEventListener('keydown', key, true); ceremonyOff = () => { el.remove(); removeEventListener('keydown', key, true); ceremonyOff = null; };
  if (sfx.on) { play('fanfare'); setTimeout(() => play('cheer'), 600); }
  setTimeout(confetti, 500);
  say(hostLine('awards') + ' ' + awards.map(a => `${a[0].replace(/^\S+ /, '')}: ${a[1]}.`).join(' '));
}

// Team games: everyone has a side from the moment they sit down (alternating, so the sides start even) and can
// change it on their phone until the game starts.
const TEAM_DEFAULT = ['Team Sun', 'Team Moon'], TEAM_ICON = ['☀️', '🌙'];
// A team can give itself a name on the join screen; until it does it is Team Sun or Team Moon.
const teamName = k => host.teamNames?.[k] || TEAM_DEFAULT[k];
const TEAM_NAMES = { map: fn => [0, 1].map(k => fn(`${TEAM_ICON[k]} ${teamName(k)}`, k)) };
function teamPick() {
  const t = (host.teamPick ||= {});
  for (const pid of Object.keys(t)) if (!host.players.some(p => p.pid === pid)) delete t[pid];
  for (const p of host.players) if (t[p.pid] !== 0 && t[p.pid] !== 1) { const c = [0, 1].map(k => host.players.filter(x => t[x.pid] === k).length); t[p.pid] = c[0] <= c[1] ? 0 : 1; }
  return t;
}
// Counts for the admin page: a game started, was finished, or was left part-way. One run at a time.
let run = null;
const lockSeen = new Set();
const realPlayers = () => host.players.filter(p => !String(p.pid).startsWith('bot-')).length;
function runStarted(freeTry) {
  const n = realPlayers(); run = null;
  if (!n) return;   // a table of bots is a test, not a game night
  run = { g: host.gameId, at: Date.now() };
  track('start', { g: run.g, n });
  if (freeTry) track('try', { g: run.g });
}
let tryTimer = 0;
function runEnded() { if (run) markTried(run.g); else if (host.gameId) markTried(host.gameId); if (!run) return; track('end', { g: run.g, n: realPlayers(), d: { secs: Math.round((Date.now() - run.at) / 1000) } }); run = null; }
function runLeft() { if (!run || !host.state || host.state.phase === 'over') { run = null; return; } track('quit', { g: run.g, n: realPlayers(), d: { secs: Math.round((Date.now() - run.at) / 1000), phase: String(host.state.phase).slice(0, 20) } }); run = null; }
const GAME_IDS_HIDDEN = () => Object.keys(GAMES).filter(hiddenHere);
// ---------- Pull It Off, the all-night side game (5 Dec, Tom) ----------
// Started from its launcher card, it runs behind every other game until the host ends it: phones keep their three
// secret missions behind a 🕵️ button, claims show in a small corner box on the TV for a few seconds to cry foul.
let sideEv = 0;
const SIDE = () => GAMES.dares;
function sideToast(text) { const t = document.createElement('div'); t.className = 'sidetoast'; t.textContent = text; document.body.append(t); setTimeout(() => t.remove(), 5200); }
function startSide() {
  host.side = SIDE().setup(host.players.filter(p => !p.bot || tq.has('local') || allBots()), Math.random, host.sidePrev || null, {});
  host.side.deadline = Date.now() + 12 * 3600e3; sideEv = host.side.eventId;
  host.screen = 'menu'; save(); if (sfx.on) play('fanfare');
  lastSent = {}; changed();
  // It runs behind the other games, so this is the only moment its own title can play (19 Dec, admin TVs).
  setTimeout(() => sideToast('🕵️ Secret missions are on for the night. Check your phones!'), momentClip('title:' + SIDE().meta.id) ? 3000 : 0);
}
function endSide() {
  if (!host.side) return;
  SIDE().hostAct(host.side, 'next', Date.now());
  const all = SIDE().ranking0(host.side), top = all[0], tops = all.filter(p => top && p.score === top.score).map(p => p.name);   // a tie names everyone on top (8 Dec)
  host.sidePrev = { seenIdx: host.side.seenIdx }; host.side = null; save();
  sideToast(top && top.score ? `🕵️ Missions over. Top agent${tops.length > 1 ? 's' : ''}: ${tops.length > 3 ? `${tops.length} tied` : tops.join(' & ')}, ${top.score} point${top.score === 1 ? '' : 's'}!` : '🕵️ Secret missions are over.');
  if (sfx.on) play('win'); document.getElementById('sidebox')?.remove(); lastSent = {}; changed();
}
const sideFor = pid => (host.side?.hands?.[pid] ? { _side: SIDE().phoneView(host.side, pid) } : {});
function sideTick() {
  if (!host.side) return;
  const now = Date.now();
  host.players.forEach(p => { if ((!p.bot || allBots()) && !host.side.hands[p.pid]) SIDE().addPlayer(host.side, p); });
  if (allBots() && host.players.some(p => !p.bot && !p.away)) for (const p of host.players) {   // bots claim and cry foul now and then
    if (!p.bot || !host.side.hands[p.pid]) continue;
    const a = SIDE().sideBot(SIDE().phoneView(host.side, p.pid)); if (a) SIDE().act(host.side, p.pid, a, now);
  }
  SIDE().tick(host.side, now);
  if (host.side.eventId !== sideEv) {
    sideEv = host.side.eventId;
    const ce = SIDE().cueEvent(host.side);
    if (ce) { if (sfx.on) play(host.side.lastOk === null ? 'pop' : host.side.lastOk ? 'ding' : 'groan'); }
    save(); changed();
  }
  // The corner box: claims still open to a foul, and the last result for a few seconds.
  let box = document.getElementById('sidebox');
  const claims = host.side.claims.map(c => ({ name: host.side.players.find(p => p.pid === c.pid)?.name || '', text: SIDE().MISSIONS[c.m][1], left: Math.max(0, Math.ceil((c.until - now) / 1000)), fouls: c.foul.length }));
  const last = host.side.feed[0], fresh = last && host.side.lastAt && now - host.side.lastAt < 6000;
  if (host.side.feed[0] && host.side.feed[0] !== host.side._lastFeed) { host.side._lastFeed = host.side.feed[0]; host.side.lastAt = now; }
  if (!claims.length && !fresh) { box?.remove(); return; }
  if (!box) { box = document.createElement('div'); box.id = 'sidebox'; document.body.append(box); }
  box.innerHTML = `<b>🕵️ Secret missions</b>${claims.map(c => `<div class="sbclaim"><b>${esc(c.name)}</b> says they did it: <i>${esc(c.text)}</i><small>Cry foul on your phone · ${c.left}s${c.fouls ? ` · ${c.fouls} foul${c.fouls === 1 ? '' : 's'}` : ''}</small></div>`).join('')}${!claims.length && fresh ? `<div class="sbres ${last.ok ? 'ok' : 'no'}">${last.ok ? '✓' : '✕'} <b>${esc(last.name)}</b> ${last.ok ? `pulled it off! +${last.pts}` : 'got called out!'}</div>` : ''}`;
}
setInterval(sideTick, 1000);

function putAway() { if (!host.state) return; runLeft(); rememberSeen(host.gameId, host.state); host.lastByGame = { ...(host.lastByGame || {}), [host.gameId]: host.state }; host.state = null; stopAmbient(); document.body.classList.remove('day'); }
// A game saved by an older version of its code may not open in the new one (22 Dec, Tom's onn: Bump Off was changed
// while his TV was off, and every start stopped on "Connecting…" drawing the old save). It is let go and the menu opens:
// room, players and settings stay. Not kept in lastByGame, so the next game can't trip over it either.
function dropGame(e) {
  track('error', { page: 'tv', label: `Saved game dropped: ${e?.message || e}`.slice(0, 150), g: host.gameId });
  Object.assign(host, { state: null, intro: null, queue: [], screen: 'menu', paused: 0 }); stopAmbient(); save();
}
// Games about drawing, miming or talking have no use for a bot (meta.noBots): bots from another game sit out and come back
// for the next one that fits (Tom, 22 Dec). Bots added under Settings, Testing tools, always play.
// At most BOT_MAX bots fill seats in a real game, they can win, and a person always comes first (Tom, 22 Dec).
const BOT_MAX = 3;
// A TV linked to an admin account is for testing: bots in every game, as many as it seats (Tom, 25 Dec).
const allBots = () => !!owned().admin;
const botless = () => !!game().meta.noBots && !allBots();
const fillers = () => host.players.filter(p => p.bot && !p.test);
const botRoom = () => (tq.has('local') || DEMO || allBots() ? true : fillers().length < BOT_MAX) && host.players.length < game().meta.max;
// Is there a seat for a person? Between games a bot gives up its own.
function seatFree() {
  if (host.players.length < game().meta.max) return true;
  const out = !host.state && fillers().pop(); if (!out) return false;
  host.players = host.players.filter(p => p !== out); return true;
}
function benchBots() {
  if (host.state) return;
  const max = game().meta.max, over = host.players.length - max;
  // Out: every filler where bots have no place; otherwise only the ones a smaller game has no seat for.
  const out = botless() ? fillers() : over > 0 ? host.players.filter(p => p.bot).slice(-over) : [];
  if (out.length) { host.bench = [...(host.bench || []), ...out]; host.players = host.players.filter(p => !out.includes(p)); save(); }
  else if (!botless() && over < 0 && host.bench?.length) { host.players.push(...host.bench.splice(0, -over)); save(); }
}
function startGame(again) {
  if (hiddenHere(host.gameId)) { host.gameId = 'funny'; host.screen = 'menu'; return changed(); }   // not offered in the store apps
  stand.game = ''; twSeen.clear(); twCalls.clear(); shots.length = 0;
  ceremonyOff?.(); uncover();   // Play again pressed on a phone while the podium was up: it left the podium over the new game (17 Dec sweep)
  if (walk.on) { clearTimeout(walk.timer); walk.on = false; walk.s = null; document.querySelector('.walkbar')?.remove(); document.body.classList.remove('walking'); }
  if (locked(host.gameId)) { putAway(); host.screen = 'gather'; return changed(); }   // not bought: the join screen shows how to unlock it (20 Dec: Play again after the free try did nothing, the end screen stayed)
  if (game().meta.side) { host.intro = null; return host.side ? endSide() : startSide(); }   // Pull It Off runs behind the other games
  // A paid game goes out with its play ticket. One that is here already costs nothing; a free try asks the server once.
  // 'watch' never waits for it. 'on' waits for the answer, and says so on the join screen if there is none.
  if (ticketMissing(host.gameId) && tkAsk !== host.gameId + '!') {
    const id = host.gameId, scr = host.screen;
    if (tkAsk === id) return;   // already asking
    tkAsk = TICKET_MODE === 'on' ? id : id + '!';
    ticketReady(id).then(why => {
      if (TICKET_MODE !== 'on') return changed();
      if (tkAsk !== id) return;
      tkAsk = '';
      if (host.gameId !== id || host.screen !== scr) return;   // they went somewhere else meanwhile
      if (!why) { tkAsk = id + '!'; return startGame(again); }
      tkNote = why === 'used' ? '' : id; render();
    });
    if (TICKET_MODE === 'on') return;
  }
  tkNote = '';
  if (host.intro && !introOpen() && !host.intro.demoOnly) return;   // the title is still up
  // Somebody left, and the room is now below the game's minimum (Play again, or while the ready screen was up): back to the
  // join screen, which says how many more it needs. A game already going carries on with whoever is left.
  if (host.players.filter(p => !p.left).length + host.audience.length < game().meta.min) {
    putAway(); host.intro = null; host.players = host.players.filter(p => !p.left); seatAudience(); host.screen = 'gather'; return changed();
  }
  // The title, then the ready screen; the game starts from there.
  if (!host.intro && readyWanted()) {
    putAway();   // Play again: the finished game is put away first
    host.intro = { id: host.gameId, ready: {}, at: Date.now(), titling: true, ...(again ? { again: true } : {}), walked: true, known: true }; changed(); return introTitle(); }
  // A room that skips the How-to (it has played this game before) gets one sentence of reminder instead.
  again = again || !!host.intro?.again;
  const explained = !!host.intro; titled = explained && !host.intro.demoOnly;
  if (!explained && !again && REMIND[host.gameId] && host.settings.howto !== false && host.players.some(p => !p.bot)) say(REMIND[host.gameId], false, false, true);   // kept: the opener waits behind it instead of cutting it off
  else endSentence();   // Start pressed while he was still talking on the ready screen
  host.intro = null;
  balanceTeams();
  host.paused = 0;
  const freeTry = canTry(host.gameId);
  // A game that isn't bought gets one free play on this TV. It counts once the game is finished or has run three
  // minutes, so a mistaken start, a crash or someone leaving in the first round doesn't use it up.
  if (freeTry) { const id = host.gameId; clearTimeout(tryTimer); tryTimer = setTimeout(() => { if (host.state && host.gameId === id) markTried(id); }, 3 * 60000); }
  // The audience gets promoted into open seats for the next game.
  while (host.audience.length && host.players.length < game().meta.max) host.players.push(host.audience.shift());
  const prev0 = host.state && host.state.game === host.gameId ? host.state : host.lastByGame?.[host.gameId];
  // What this TV has shown before in this game (questions, facts, puzzles…), kept apart from the room so it survives
  // new rooms and resets (Tom, 30 Nov: a Spin a Yarn fact came back a few games later).
  const prev = seenPrev(host.gameId, prev0);
  tkPin = null; tkAsk = '';
  host.state = game().setup(host.players, Math.random, prev, { room: host.survey || {}, noUS: !!host.settings.noUS, ...(QBANK.includes(host.gameId) ? { asked: store.get('pg-asked') || [] } : {}), short: !!host.settings.short, kidsOn: !!host.settings.kids, long: !!host.settings.long && !host.settings.short, twists: host.settings.twists !== false, sharp: host.settings.sharp !== false, ...(host.opts?.[host.gameId] || {}), ...(game().meta.teams ? { teams: { ...teamPick() }, teamNames: [teamName(0), teamName(1)] } : {}), kids: host.players.filter(p => p.kid).map(p => p.pid), custom: (host.custom || []).map(c => c.text), ...showOpts() });
  rememberSeen(host.gameId, host.state);
  openerDue = true;   // the game's first spoken line is its opener (see announce)
  if (host.gameId === 'funny') host.custom = [];
  runStarted(freeTry);
  introArt = true;
  host.comeback = null;
  host.coop = coopOn() ? { target: coopTarget() } : null;
  announceRivalry();
  { const k = twistNow(); if (k && host.twist && !host.twist.said) { host.twist.said = true; const [e, n, d] = NIGHT_TWISTS[k]; setTimeout(() => { flag(`${e} Tonight's twist: <b>${n}</b>! ${d}`); momentClip('twist', `<small>Tonight's twist</small><b>${e} ${esc(n)}</b><span>${esc(d)}</span>`, holdFor); }, 1500); } }
  lastEventId = 0; typedNow = false; popped.clear(); gains = {}; flats = {}; places = {}; stands = {}; lastScore = {}; sixSeven = {}; finalRound = false; finalSaid = false; marquee = false;
  host.played = { ...(host.played || {}), [host.gameId]: (host.played?.[host.gameId] || 0) + 1 }; host.counted = false;
  host.stats = newStats(); host.awards = null; roll = { name: '', n: 0 };
  lastPhase = ''; saidLead = false;
  openHold = { at: Date.now(), pending: true };
  changed();
  const hatted = host.players.some(p => p.name === host.hats?.crown || p.name === host.hats?.cap);
  setTimeout(() => banter(hatted && Math.random() < 0.5 ? (host.hats.cap && Math.random() < 0.5 ? 'cap' : 'crown') : again ? 'again' : 'start'), 400);
}

// Listen first (Tom, 30 Nov: the game started while the host was still explaining the rules): on a game's first
// screen the clock waits and phones' taps are ignored until the host's opening line is done (25 s at most), like a
// pause. Phones show "Listen to the host".
let openHold = null;
const OWN_GO = new Set(['boat', 'stunt', 'groan', 'flashlight', 'lob', 'faker', 'bumpoff', 'knockout']);   // games with their own 3, 2, 1 or opening moment (Groan Town turns somebody green): no opening countdown clip
// Games that open on a screen you only read while the host talks. Its clock was held for the talk and then ran again in
// full, so the first round took twice as long to start (26 Dec, Tom, Out You Go: "first rounds take way too long to load";
// The Moon Diamond: "too much time after seeing secret card"). This much of it is left once he has finished, in ms.
const OPEN_LEFT = { knockout: 1500, potato: 4500, control: 7000, auction: 7000, mystery: 8000 };
setInterval(() => {
  if (!openHold || openHold.pending || !host.state) return;
  const now = Date.now();
  if (!openHold.skip && (now < openHold.min || voiceBusy()) && now - openHold.at < 25000 && !host.paused) return;
  // Before play starts: the rendered 3, 2, 1, GO! on trial screens (momentClip), phones still waiting meanwhile.
  if (!openHold.cd && momEl && now - openHold.at < 25000) return;   // let a round card finish first
  // Not in a game whose first step is reading a secret and that counts down to its own GO (Tom, 21 Dec, Odd Hand Out:
  // a countdown, then a wait on the phone, then another countdown; the first GO! read as "do it now").
  if (!openHold.cd && OWN_GO.has(host.gameId)) openHold.cd = 1;
  if (!openHold.cd) { openHold.cd = now + 900; if (momentClip('countdown', '', ms => { if (openHold) openHold.cd = Date.now() + ms - 300; })) return; openHold.cd = 1; }
  if (now < openHold.cd && !host.paused) return;
  shiftTimes(host.state, now - openHold.at);
  { const keep = OPEN_LEFT[host.gameId], s = host.state; if (keep && (now - openHold.at > 5000 || openHold.skip) && s.deadline > now + keep) shiftTimes(s, now + keep - s.deadline); }
  openHold = null; lastSent = {}; save(); changed();
}, 300);
// The host's opening directions can be skipped (Tom's flag 143, 6 Dec): while he explains, "Skip the directions ▶"
// sits beside Pause with the remote's focus on it; OK stops him and starts the clock.
const skipWanted = () => !!openHold && !openHold.pending && !openHold.skip && !!host.state && !host.paused && Date.now() - openHold.at > 900;
function skipBtn(focus) {
  const vbar = document.getElementById('vetobar'); let b = document.getElementById('skiphold');
  if (!vbar || !skipWanted()) { b?.remove(); return; }
  if (!b) {
    vbar.insertAdjacentHTML('beforeend', '<button id="skiphold" class="btn small" data-host="skiphold">Skip the directions ▶</button>');
    b = document.getElementById('skiphold'); b.onclick = () => { hostAction('skiphold'); b.remove(); };
  }
  // OK on the remote means Skip while he talks: the focus comes here unless the host has moved it to Pause or End game
  if (focus && !vbar.contains(document.activeElement) && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) b.focus?.({ preventScroll: true });
}
setInterval(() => skipBtn(true), 300);

// How many past questions the TV remembers per game: about 60% of each game's list, so there's always fresh material
// (measured 30 Nov; games not listed keep 30).
// 5 Dec: raised with the bigger lists, and games that kept only the default 30 now have their own number: each is the
// list's size less what one long game with a full room draws, so nothing returns until nearly the whole list has been seen.
const SEEN_CAP = { pindrop: 200, topspot: 47, lineup: 95, crew: 600, imposter: 300, bluff: 110, whosaid: 62, trivia: 190, spin: 120, crowd: 68, funny: 480,
  deepcut: 70, estimate: 80, tower: 42, split: 270, dares: 240, charades: 170, quick: 200, rebus: 330, faker: 90, potato: 240, trapdoor: 200, debate: 240, bracket: 66,
  haunted: 76, hunt: 80, meld: 110, agents: 360, sound: 270, doodle: 290 };
// Which parts of a game's state say what this TV has already shown (Tom, 30 Nov: no repeat questions in any game).
const SEEN_UNION = /^(used([A-Z]\w*)?|seen|seenIdx)$/, SEEN_LAST = /^(deck|kdeck|decks)$/;
// 14 Dec (Tom: repeat questions): these games pick the least recently shown first and never start the list over,
// so the TV remembers their whole list.
const FRESH_FIRST = new Set(['bluff', 'whosaid', 'spin', 'crowd', 'bracket', 'rebus', 'faker', 'sound', 'charades', 'dash', 'shade', 'bowl', 'doodle', 'dares', 'hunt', 'tower', 'haunted', 'letters', 'alibi', 'fairpoint', 'story', 'wordhunt', 'auction', 'agents', 'estimate', 'split', 'meld']);
const seenKeep = (id = host.gameId) => FRESH_FIRST.has(id) ? 1000 : SEEN_CAP[id] || 30;
// What the game is handed as "last time": the last game's state, with this TV's lists of what it has shown merged in.
function seenPrev(id, prev0) {
  const mine = (store.get('pg-seen') || {})[id] || {}, prev = { ...(prev0 || {}) };
  // Lists of what was shown are merged; a game's remaining deck is only brought back when this TV has nothing newer.
  for (const [k, arr] of Object.entries(mine)) if (Array.isArray(arr)) { if (SEEN_UNION.test(k)) prev[k] = lastUniq([...arr, ...(Array.isArray(prev[k]) ? prev[k] : [])]).slice(-seenKeep(id)); else if (SEEN_LAST.test(k) && !prev0) prev[k] = arr; }
  return prev0 || Object.keys(mine).length ? prev : null;
}
// Saved when a game starts and again when it is left (14 Dec: several games deal more during play, and only the
// start was kept), and for the sample round of the how-to.
function rememberSeen(id, st) {
  if (!id || !st || st.game !== id) return;
  const seen = store.get('pg-seen') || {}, mine = seen[id] || {}, keep = {};
  for (const [k, arr] of Object.entries(st)) if (Array.isArray(arr)) { if (SEEN_UNION.test(k)) keep[k] = lastUniq([...(mine[k] || []), ...arr]).slice(-seenKeep(id)); else if (SEEN_LAST.test(k) && JSON.stringify(arr).length < 20000) keep[k] = arr; }
  if (Object.keys(keep).length) { seen[id] = keep; try { store.set('pg-seen', seen); } catch {} }
}
// One of each, in the order last seen (something shown again moves to the newest end, so it is forgotten last).
const lastUniq = a => { const had = new Set(), out = []; for (let i = a.length - 1; i >= 0; i--) { const k = typeof a[i] === 'object' ? JSON.stringify(a[i]) : a[i]; if (!had.has(k)) { had.add(k); out.push(a[i]); } } return out.reverse(); };
let standPass = false;
function hostAction(a) {
  if (a.startsWith('mode:') && GAME_MODES[host.gameId]?.to === a.slice(5)) { host.gameId = a.slice(5); return changed(); }
  if (a === 'skipwalk') return walkEnd();
  if (a === 'demo' && !host.state && !walk.on && !host.intro?.titling) { if (!host.intro) host.intro = { id: host.gameId, ready: {}, at: Date.now(), walked: true, shown: true, demoOnly: true }; if (!walkStart() && host.intro.demoOnly) host.intro = null; return; }
  if (a === 'skiphold') { if (openHold && !openHold.pending) { openHold.skip = true; hushVoice(); } return; }
  if (walk.on && (a === 'next' || a === 'start')) return walkEnd();   // any go-ahead button skips the walkthrough
  if (a === 'start') return startGame();
  if (a === 'again') return startGame(true);
  if (a === 'night:show') return startShow();
  if (a.startsWith('night:')) { const nt = NIGHTS.find(x => x.id === a.slice(6)), list = nt?.games.filter(id => !hiddenHere(id)); if (list?.length) { host.queue = list.slice(1); host.night = nt.id; host.gameId = list[0]; host.screen = 'gather'; if (nt.id === 'two') startTwo(list.length); save(); } return changed(); }
  if (a === 'endnight') { host.queue = []; host.night = null; save(); return render(); }
  if (a === 'lobby' && host.intro && !host.state) { if (walk.on) { clearTimeout(walk.timer); walk.on = false; document.querySelector('.walkbar')?.remove(); document.body.classList.remove('walking'); } if (momEl?.dataset.clip.startsWith('title:')) { momEl.remove(); momEl = null; document.body.classList.remove('titling'); } host.intro = null; host.screen = 'gather'; save(); return changed(); }
  if (a.startsWith('playnext:') && GAMES[a.slice(9)]) { runLeft(); rememberSeen(host.gameId, host.state); host.lastByGame = { ...(host.lastByGame || {}), [host.gameId]: host.state }; host.state = null; ceremonyOff?.(); if (host.queue?.[0] === a.slice(9)) host.queue.shift(); host.gameId = a.slice(9); host.screen = 'gather'; stopAmbient(); document.body.classList.remove('day'); return changed(); }
  if (a === 'lobby') { runLeft(); rememberSeen(host.gameId, host.state); /* the menu comes back on the row and card last in focus (Tom, 5 Dec) */ host.lastByGame = { ...(host.lastByGame || {}), [host.gameId]: host.state }; host.state = null; ceremonyOff?.(); seatAudience(); if (host.queue?.length) { host.gameId = host.queue.shift(); host.screen = 'gather'; } else { host.night = null; host.screen = 'menu'; } stopAmbient(); document.body.classList.remove('day'); return changed(); }
  if (a === 'newcode') {
    // Same players again: tell every phone the new code so nobody has to rejoin by hand.
    const next = newCode(), keep = { settings: host.settings, tally: host.tally, played: host.played, opts: host.opts, lastByGame: host.lastByGame, shelf: host.shelf, prize: host.prize };
    for (const p of [...host.players, ...host.audience]) if (p.pub && !p.bot) sendView(p, { phase: 'move', code: next });   // sealed; the open one below is for phones that can't read it
    try { room?.send({ t: 'move', code: next }); lines?.all({ t: 'move', code: next }); } catch {}
    host = { ...keep, code: next, players: [], audience: [], gameId: host.gameId, state: null };
    save(); return setTimeout(connect, 400);
  }
  // Sound rows step up Off → Low → Medium → Full → Off, with a sample at the new level.
  if (a === 'voice') { const l = stepLevel(voice.on, 'voice'); voice.on = !!l; if (l) { setVol('voice', l); say('Good luck!', true); } else hushVoice(); return render(); }
  if (a === 'calm') { host.settings.calm = !host.settings.calm; document.body.classList.toggle('calm', host.settings.calm); save(); lastSent = {}; sendViews(true); return render(); }
  if (a === 'noUS') { host.settings.noUS = !host.settings.noUS; save(); return render(); }
  if (a === 'photos') { host.settings.photos = !PHOTOS_ON(); if (!PHOTOS_ON()) for (const k in photos) delete photos[k]; save(); lastSent = {}; sendViews(true); return render(); }
  if (a === 'captions') { captions.on = !captions.on; return render(); }
  if (a === 'smooth') { nextMode(); return render(); }
  if (a === 'testvoice') return say('Night falls on the village. Somewhere in the dark, the wolves are hungry.', true);
  if (a === 'relaxed') { const was = host.settings.notimers ? 'off' : host.settings.relaxed ? 'relaxed' : 'normal', next = { normal: 'relaxed', relaxed: 'off', off: 'normal' }[was]; host.settings.relaxed = next === 'relaxed'; host.settings.notimers = next === 'off'; heldKey = ''; save(); return render(); }   // Normal → Relaxed → Off
  if (a === 'lanes') { host.settings.lanes = !linesOn(); save(); connect(); return render(); }
  if (a === 'flags') { host.settings.flags = !host.settings.flags; save(); sendViews(); return render(); }
  if (a === 'sock') { host.settings.sock = host.settings.sock === false; save(); return render(); }
  if (a === 'nighttwist') { host.settings.nightTwist = host.settings.nightTwist === false; save(); applyTwist(); return render(); }
  if (a === 'twists') { host.settings.twists = host.settings.twists === false; save(); return render(); }
  if (a === 'sharp') { host.settings.sharp = host.settings.sharp === false; save(); return render(); }
  if (a === 'howto') { host.settings.howto = !host.settings.howto; save(); return render(); }
  if (a === 'pause' && host.state) {
    if (!host.paused) { host.paused = Date.now(); stopAmbient(); say(hostLine('pause')); }
    else { const ms = Date.now() - host.paused; shiftTimes(host.state, ms); host.paused = 0; say(hostLine('resume')); }
    save(); render(); return sendViews();
  }
  if (a.startsWith('opt:')) { const o = (game().meta.options || []).find(x => x.id === a.slice(4)); if (o) { const mine = (host.opts = host.opts || {})[host.gameId] = host.opts[host.gameId] || {}; const i = o.choices.findIndex(c => c[0] === (mine[o.id] ?? o.choices[0][0])); mine[o.id] = o.choices[(i + 1) % o.choices.length][0]; save(); } return render(); }
  if (a === 'endgame') { if (Date.now() - endArmed < 4000) { endArmed = 0; stopBed(); endMusic(); return hostAction('lobby'); } endArmed = Date.now(); setTimeout(render, 4100); return render(); }
  if (a === 'blurdraw') { host.blurDraw = !host.blurDraw; save(); return changed(); }
  if (a === 'remote') { host.settings.remote = host.settings.remote === false; save(); return changed(); }
  if (a === 'streamer') { host.settings.streamer = !host.settings.streamer; save(); return render(); }
  if (a === 'clearprompts') { host.custom = []; save(); return changed(); }
  if (a.startsWith('set:')) { showSetTab(a.slice(4)); return app.querySelector('.setpage .setrow:not([disabled])')?.focus({ preventScroll: true }); }   // OK on a page's name goes into the page
  if (a === 'menu' || a === 'settings') { if (a === 'settings') setTab = 'sound'; host.screen = a; save(); if (a === 'settings') checkVersion(); return render(); }
  if (a === 'cliplab') return clipLab();
  if (a === 'kicklab') return kickLab();
  if (a === 'awards') return nightAwards();
  if (a === 'linktv') return linkSheet();
  if (a === 'code') return codeSheet();
  if (a === 'privacy') { location.href = new URL('site/privacy.html', location.href).href; return; }
  if (a === 'surprise') {   // a game that fits the people in the room, from the rows on screen, favouring ones this TV has not played
    const n = host.players.length, pool = [...new Set(SHELVES.filter(f => f.games && !f.later).flatMap(f => f.games))].filter(id => GAMES[id] && id !== host.gameId && !locked(id) && !flags().off.includes(id) && !hiddenHere(id) && (!n || (n >= GAMES[id].meta.min && n <= GAMES[id].meta.max)) && !(host.settings.kids && GAMES[id].meta.kids === false));
    const fresh = pool.filter(id => !host.played?.[id]), from = fresh.length ? fresh : pool;
    if (!from.length) return;
    host.gameId = from[Math.floor(Math.random() * from.length)];
    const r = SHELVES.find(f => f.games?.includes(host.gameId) && f.id !== 'featured'); menuAt = r ? { row: r.id, game: host.gameId } : null;
    if (sfx.on) play('whoosh');
    return changed();
  }
  if (a === 'cleartally') { host.tally = null; save(); return render(); }
  if (a === 'prizes') return openPrizes();
  if (a === 'retwist') return rerollTwist();
  if (a === 'trophies') return openShelf();
  if (a === 'update') { verState = { checking: true }; render(); return freshMod.then(m => m.freshReload()).catch(() => location.reload()); }
  if (a === 'recap') return playRecap();
  if (a === 'sideoff') return endSide();
  if (a === 'coop') { host.settings.coop = !host.settings.coop; save(); if (sfx.on) play('lockin'); return render(); }
  if (a === 'autonext') { host.settings.auto = host.settings.auto === false; save(); return render(); }
  if (a === 'share') { host.settings.share = host.settings.share === false; save(); return render(); }
  if (a === 'banter') { host.settings.banter = host.settings.banter === false; save(); return render(); }
  if (a === 'music') { const l = stepLevel(host.settings.music, 'music'); host.settings.music = !!l; if (l) { setVol('music', l); relevel(); } else stopBed(); save(); return render(); }
  if (a === 'short') { const was = host.settings.short ? 'short' : host.settings.long ? 'long' : 'full', next = { short: 'full', full: 'long', long: 'short' }[was]; host.settings.short = next === 'short'; host.settings.long = next === 'long'; save(); return render(); }   // Short → Normal → Long (5 Dec, Tom: games end too fast)
  if (a === 'kids') { host.settings.kids = !host.settings.kids; save(); return render(); }
  if (a === 'veto') { vetoOpen = !vetoOpen; return render(); }
  if (a.startsWith('hide:')) {
    const t = recentTexts[Number(a.slice(5))]?.t;
    if (t) host.hidden = host.hidden.some(h => h.toLowerCase() === t.toLowerCase()) ? host.hidden.filter(h => h.toLowerCase() !== t.toLowerCase()) : [...host.hidden, t];
    lastViewKey = ''; return changed();
  }
  if (a === 'sfx') { const l = stepLevel(sfx.on, 'fx'); sfx.on = !!l; if (l) { setVol('fx', l); play('join'); } return render(); }
  if (!host.state && (a === 'addbot' ? botRoom() : a === 'addtestbot' && host.players.length < game().meta.max)) {
    const plain = DEMO || new URLSearchParams(location.search).has('plainbots');   // demos and screenshots show first names only
    const used = new Set(host.players.map(p => (plain ? 'Bot ' : '') + p.name));
    const name = BOT_NAMES.find(n => !used.has(n)) || 'Bot ' + (host.players.length + 1);
    host.players.push({ pid: 'bot-' + Math.random().toString(36).slice(2, 8), name: plain ? name.replace(/^Bot /, '') : name, bot: true, ...(a === 'addtestbot' || DEMO || tq.has('local') ? { test: true } : {}) });
    loadBots();
    return changed();
  }
  if (a.startsWith('edit:')) { editing = a.slice(5); return render(); }
  if (a === 'canceledit') { editing = null; return render(); }
  if (a === 'kick' && editing) {
    const p = host.players.find(x => x.pid === editing);
    if (p && !p.bot) { kicked.add(p.pid); toPhone(p.pid, { t: 'view', to: p.pid, view: { phase: 'kicked' } }); setTimeout(() => lines?.drop(p.pid), 1500); }
    host.players = host.players.filter(x => x.pid !== editing);
    editing = null;
    return changed();
  }
  if ((a === 'rename' || a === 'randomname') && editing) {
    const p = host.players.find(x => x.pid === editing);
    if (!p) { editing = null; return render(); }
    const others = host.players.filter(x => x !== p).map(x => x.name);
    let n = a === 'randomname' ? funName(others) : cleanName(app.querySelector('#rename')?.value);
    if (!n) return;
    n = uniqueName(n, others);
    Object.assign(p, { name: n, locked: true, fixed: false });
    editing = null;
    lastSent[p.pid] = null;
    return changed();
  }
  if (a === 'clearbots' && !host.state) { host.bench = []; host.players = host.players.filter(p => !p.bot); return changed(); }
  if (!host.state) return;
  // Moving on from a result: the standings come up first when they are due. A second press skips them.
  // A second Next right after the standings opened (the auto-advance and a press landing together) used to close them
  // after a tenth of a second (17 Dec flash sweep). The standings take a press only once they've been up a moment.
  if (a === 'next' && stand.el) { if (Date.now() - stand.at < 1500) return; return stand.skip(); }
  if (a === 'next' && !standPass) { const due = standingsDue(); if (due) return standings(due, () => { standPass = true; try { hostAction('next'); } finally { standPass = false; } }); }
  const was = JSON.stringify(host.state);
  try { game().hostAct(host.state, a, Date.now()); } catch (e) { host.state = JSON.parse(was); gameFault(e, 'next'); }
  changed();
}

const BOT_NAMES = ['Bot Ava', 'Bot Ben', 'Bot Cleo', 'Bot Dax', 'Bot Eli', 'Bot Fay', 'Bot Gus', 'Bot Hana', 'Bot Ivo', 'Bot Jo', 'Bot Kit', 'Bot Lu', 'Bot Max', 'Bot Nia', 'Bot Oz', 'Bot Pip'];

// Bots act a few seconds after a phase starts, at a human-ish pace.
let botWait = {};
let pickTimer = 0, pvTimer = 0;
function runBots() {
  const g = game();
  if (!host.state || !g.botAct) return;
  const now = Date.now();
  let acted = false;
  for (const p of host.players) {
    if (!p.bot) continue;
    const a = g.botAct(botView(g, host.state, p.pid));
    const key = host.state.phase + host.state.round;
    // Some bots only act on a coin flip. A 'no' must not restart the wait, before or after it is up (review 7 Dec: a
    // restart after each failed roll made bots miss whole moves on a 10 s clock); a new screen starts a new wait.
    if (!a) { if (botWait[p.pid] && botWait[p.pid].key !== key) delete botWait[p.pid]; continue; }
    if (a._now) { const { _now, ...act } = a; g.act(host.state, p.pid, act, now); delete botWait[p.pid]; acted = true; continue; }   // a move that is all about timing (stop the clock, copy the pattern) can't wait for a bot's thinking pause
    if (!botWait[p.pid] || botWait[p.pid].key !== key) {
      let at = now + (DEMO ? 1200 + Math.random() * 2600 : 2000 + Math.random() * 6000);
      if (typeof a.text === 'string' && !DEMO) at += a.text.length * 120;   // it has to type that
      const dl = host.state.deadline; if (dl > now) at = Math.max(now, Math.min(at, dl - 1500 - Math.random() * 1000));   // thinks, but beats the clock
      botWait[p.pid] = { key, at };
    }
    if (now >= botWait[p.pid].at) { g.act(host.state, p.pid, a, now); delete botWait[p.pid]; acted = true; }
  }
  if (acted) changed();
}

// One drawing per address: the lobby redraws whenever a phone checks in, and building the code each time cost the
// onn box a noticeable stall as the menu opened (16 Dec).
const qrMade = new Map();
function qr(text) {
  if (qrMade.has(text)) return qrMade.get(text);
  const svg = qrDraw(text); if (svg) { if (qrMade.size > 8) qrMade.clear(); qrMade.set(text, svg); }
  return svg;
}
function qrDraw(text) {
  try {
    const q = window.qrcode(0, 'M');
    q.addData(text);
    q.make();
    return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  } catch { return ''; }
}

const seen = new Set();
const kicked = new Set();
let editing = null;
// A glyph for each game in the menu.
// Inside the TV app there is only a remote, so the menu says which button starts a game. With a mouse or a finger,
// clicking the game's picture is obvious and the hint only gets in the way.
const TV_APP = /PartyNightTV/.test(navigator.userAgent) || new URLSearchParams(location.search).get('app') === 'android';
// A touch screen with no mouse or remote: an iPad or phone used as the shared screen.
const TOUCH = typeof matchMedia === 'function' && navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches && matchMedia('(hover: none)').matches;
const ICONS = { stunt: '🎪', alibi: '⚖️', agents: '🌱', crew: '🤝', meld: '📏', estimate: '🎯', split: '✂️', hide: '🦎', knockout: '🥊', cookiejar: '🍪', thinice: '⛸️', medals: '🏅', pie: '🥧', bumpoff: '🌃', lob: '⛄', boat: '🛥️', groan: '🧟', flashlight: '🔦', getaway: '🚐', bridge: '🌉', straight: '😐', deepcut: '🤿', sound: '📢', caption: '💬', dash: '✏️', gold: '💰', rps: '✊', auction: '🔨', grid: '🔠', fib: '🤔', clock: '⏱️', shake: '📳', story: '📖', oneword: '🤝', pindrop: '📍', lineup: '🔢', werewolf: '🐺', imposter: '🕵️', bluff: '🤥', whosaid: '💬', ducks: '🐐', trivia: '🧠', spin: '🎡', crowd: '📊', bingo: '🎱', quick: '⚡', cases: '💼', funny: '😂', letters: '🔤', sketch: '✏️', bowl: '🥗', charades: '🎭', clash: '🃏', blackjack: '♠️', gofish: '🐟', bluffcards: '🎴', hearts: '♥️', shade: '🎨', truths: '🤞', wordhunt: '🔎', midnight: '🌙', dares: '😈', doodle: '🖼️', memory: '🧩', copycat: '🐱', hunt: '🌈', freeze: '🧊', haunted: '👻', potato: '🥔', mystery: '💎', bracket: '🏆', faker: '🤫', meter: '📈', rebus: '🧩' };
ICONS.fairpoint = '📰';   // Fair Point (19 Dec)

// Each game lives in its own visual world: a color scheme, a background and a headline typeface. Games not listed keep the night village.
const THEME_OF = {};
Object.entries({
  comic: ['debate', 'funny', 'bracket', 'split', 'dares', 'bluffcards', 'topspot', 'lineup', 'story', 'grid', 'caption'], paper: ['bluff', 'truths', 'whosaid', 'meter', 'letters', 'pindrop'], sketch: ['monster', 'describe', 'sketch', 'doodle', 'shade', 'dash'],
  kids: ['hunt', 'freeze', 'copycat', 'memory', 'ducks', 'bingo', 'gofish', 'shake', 'rps', 'sound'], show: ['control', 'estimate', 'knockout', 'cookiejar', 'tower', 'charades', 'trivia', 'spin', 'crowd', 'deepcut', 'cases', 'quick', 'rebus', 'fib', 'clock', 'gold', 'auction'],
  noir: ['alibi', 'straight', 'imposter', 'faker', 'wordhunt', 'missions', 'mystery', 'bomb'], teams: ['agents', 'dontsay', 'bowl', 'crew', 'meld', 'oneword'], felt: ['clash', 'blackjack', 'hearts'], fuse: ['potato'],
}).forEach(([t, ids]) => ids.forEach(id => (THEME_OF[id] = t)));
THEME_OF.fairpoint = 'paper';   // Fair Point (19 Dec): the opinion page of a newspaper
// The color washed over the bottom of a game's cover, behind its name, by the world the game lives in.
const TINT = { night: '#1b2a6b', comic: '#b0185a', paper: '#a8231c', sketch: '#0a6f7a', kids: '#1c6b46', show: '#4a1ba8', noir: '#1c2433', teams: '#a04c08', felt: '#14532d', fuse: '#6b3410' };
// Headlines arrive a word at a time.
function wordsIn() {
  app.querySelectorAll('.stage.enter .panel > h2, .stage.enter .panel > .cq').forEach(el => {
    if (el.children.length || el.textContent.length > 140) return;
    el.innerHTML = el.textContent.split(' ').map((w, i) => `<span class="wd" style="--i:${i}">${esc(w)}</span>`).join(' ');
  });
}

// The menu's live preview: bots really play the highlighted game, sped up, on a small stage.
let pv = null;
function previewGame(id) {
  if (!GAMES[id]) return;
  if (pv?.id !== id) pv = { id, s: null, now: Date.now(), stuck: 0, last: '', over: 0, players: ['Ava', 'Ben', 'Cleo', 'Dax', 'Eli', 'Fay'].slice(0, Math.max(GAMES[id].meta.min, Math.min(5, GAMES[id].meta.max))).map((n, i) => ({ pid: 'bot-pv' + i, name: n })) };
  const m = GAMES[id].meta, q = x => app.querySelector(x);
  const stageEl = q('.pvstage'); if (stageEl) { stageEl.dataset.theme = THEME_OF[id] || ''; stageEl.parentElement.dataset.theme = THEME_OF[id] || ''; stageEl.dataset.game = id; stageEl.parentElement.dataset.game = id; }
  if (q('#pvname')) { q('#pvname').textContent = m.name; q('#pvicon').innerHTML = thumb(id, ICONS[id]); q('#pvblurb').textContent = m.blurb; q('#pvtags').innerHTML = `<span>👥 ${m.min === m.max ? m.min : `${m.min}–${m.max}`} players</span>${m.best ? `<span>⭐ Best with ${m.best}</span>` : ''}${m.mins ? `<span>⏱ About ${m.mins} min</span>` : ''}${m.mood ? `<span>${esc(m.mood)}</span>` : ''}${m.kids ? '<span>🧒 Little kids</span>' : ''}${m.room ? '<span>🛋️ Same room only</span>' : ''}`; }
  previewStep(true);
}
function previewStep(first) {
  const el = app.querySelector('.pvstage');
  if (!el || !pv || host.state) return;
  if (!el.offsetParent) return;   // the preview box isn't shown on this screen size: don't play a game nobody can see
  const G = GAMES[pv.id];
  try {
    if (!pv.s || pv.over > 4) { pv.s = G.setup(pv.players, Math.random, null, { short: true }); pv.over = 0; pv.now = Math.max(pv.now, Date.now()); }
    const s = pv.s;
    if (!first) {
      pv.now += 2600;
      if (s.phase === 'over') pv.over++;
      else {
        for (const p of pv.players) { if (Math.random() < 0.6) { const a = G.botAct?.(botView(G, s, p.pid, pv.now), Math.random); if (a) G.act(s, p.pid, a, pv.now, Math.random); } }
        G.tick?.(s, pv.now, Math.random);
        const k = s.phase + s.round + (s.eventId || '');
        pv.stuck = k === pv.last ? pv.stuck + 1 : 0; pv.last = k;
        if (pv.stuck > 5 && G.hostAct) { G.hostAct(s, 'next', pv.now, Math.random); pv.stuck = 0; }
      }
    }
    const was = ['day', 'night'].map(c => document.body.classList.contains(c));
    G.renderTV({ ...G.tvView(s, pv.now), fresh: false }, el);
    ['day', 'night'].forEach((c, i) => document.body.classList.toggle(c, was[i]));
    el.querySelectorAll('.how').forEach(h => h.remove());
  } catch (e) { el.innerHTML = `<div class="pvfall">${ICONS[pv.id] || '🎲'}</div>`; pv.s = null; }
  // Fit the whole game screen inside the box: lay it out at a fixed width, measure how tall it came out, and scale to fit both ways.
  const box = el.parentElement;
  // The box is shaped like a TV (16:9) and sits at the right of its space: on a wide, short hero it used to stretch
  // into a flat strip with the game shrunk to a sliver in the middle (Tom, 30 Nov).
  box.style.width = ''; { const bw = box.clientWidth, bh = box.clientHeight; if (bh && bw / bh > 16 / 9 * 1.05) box.style.width = Math.round(bh * 16 / 9) + 'px'; }
  el.style.transform = 'none'; el.style.width = '1040px'; el.style.height = 'auto';
  const h = Math.max(300, el.scrollHeight), k = Math.min(box.clientWidth / 1040, box.clientHeight / h);
  el.style.transform = `translate(${Math.max(0, (box.clientWidth - 1040 * k) / 2)}px, ${Math.max(0, (box.clientHeight - h * k) / 2)}px) scale(${k})`;
}
setInterval(() => previewStep(false), 900);

// Players in the menu's top bar: only whole names are shown; the rest become a "+3" count, so a name is never cut off by the buttons.
let hubRowsKey = '';
// The menu's box pictures are fetched ahead (Tom, 21 Dec: boxes seen loading on the onn). They are marked lazy, and the
// rows are clipped, so the browser only asked for a box once it had slid on screen. Now the ones on screen come first,
// then the rest a few at a time, nearest row first. BOXES holds on to the small files (about 3 MB in all, not the
// unpacked pictures), so the menu has them at once when it is drawn again after a game.
const BOXES = new Map();
let boxRun = 0, nearT = null;
function loadBoxes() {
  const run = ++boxRun, imgs = [...app.querySelectorAll('#grows img.art')];
  imgs.forEach(m => { if (BOXES.get(m.src)?.naturalWidth) m.loading = 'eager'; });
  const rows = [...app.querySelectorAll('#grows .grow')], rowOf = new Map(imgs.map(m => [m, rows.indexOf(m.closest('.grow'))]));
  const left = new Set(imgs);
  const next = () => {
    if (run !== boxRun || !left.size || !left.values().next().value.isConnected) return;
    const at = rows.findIndex(r => r.querySelector('.gcard.on')); let m = null, best = Infinity;
    for (const x of left) { const d = Math.abs(rowOf.get(x) - at); if (d < best) { best = d; m = x; } }
    left.delete(m); m.loading = 'eager';
    if (BOXES.has(m.src)) return next();
    const im = new Image(), done = () => { im.onload = im.onerror = null; if (!im.naturalWidth) BOXES.delete(im.src); next(); };
    BOXES.set(m.src, im); im.onload = im.onerror = done; im.src = m.src;
  };
  setTimeout(() => { for (let i = 0; i < 4; i++) next(); }, 400);
}
// The rows next to the chosen one are painted before they slide in; rows further off stay unpainted, to save memory.
function nearRows(row) {
  clearTimeout(nearT);
  nearT = setTimeout(() => { const rows = [...app.querySelectorAll('#grows .grow')], at = rows.indexOf(row); if (at >= 0) rows.forEach((r, i) => r.classList.toggle('near', Math.abs(i - at) <= 2)); }, 420);
}
function fitJoined() {
  // Trim the row of players to what fits, with a "+N". Done again a moment later: with a full room the first measure ran
  // before the faces and names had their real widths, and the row was cut mid-face with the "+10" off the screen (play-through, 6 Dec).
  const fitJoined = () => { const jd = app.querySelector('.joined'); if (!jd) return; jd.querySelector('.jmore')?.remove(); jd.querySelectorAll('.jface[hidden]').forEach(f => (f.hidden = false)); const edge = jd.getBoundingClientRect().right, faces = [...jd.querySelectorAll('.jface')]; let hid = 0; faces.forEach(f => { if (f.getBoundingClientRect().right > edge - 1) { f.hidden = true; hid++; } }); if (hid) { let k = faces.length - hid; const more = document.createElement('span'); more.className = 'jmore'; jd.append(more); const fit = () => { more.textContent = `+${faces.length - k}`; return more.getBoundingClientRect().right <= edge; }; while (!fit() && k > 0) faces[--k].hidden = true; } };
  // The buttons too: when they don't all fit beside the faces, Surprise goes first, then the twist chip. Settings,
  // ending missions and the rest stay (Tom, 6 Dec: Settings was off the screen on the onn box).
  const fitBtns = () => { const hb = app.querySelector('.hub .herobtns'); if (!hb) return; hb.querySelectorAll('.btn[hidden]').forEach(b => (b.hidden = false)); for (const k of ['surprise', 'retwist']) { if (hb.scrollWidth <= hb.clientWidth + 1) break; const b = hb.querySelector(`[data-host="${k}"]`); if (b) b.hidden = true; } };
  const both = () => { fitBtns(); fitJoined(); };
  both(); clearTimeout(fitJoinedT); fitJoinedT = setTimeout(() => { both(); fitJoinedT = setTimeout(both, 1500); }, 350);
}
function renderLobby() {
  const g = game();
  if (host.screen === 'gather') benchBots();
  const n = host.players.length;
  const need = Math.max(0, g.meta.min - n);
  const url = joinUrl();
  const screen = host.screen || 'menu';
  const nightbar = host.night === 'show' && host.show ? showBar() : (() => { const nt = NIGHTS.find(x => x.id === host.night); return nt ? `<div class="nightbar"><b>${nt.icon} ${esc(nt.name)}</b><span>Now: <b>${esc(g.meta.name)}</b>${host.queue?.length ? ` · Then: ${host.queue.map(id => esc(GAMES[id].meta.name)).join(' → ')}` : ' · last game'}</span>${twoTally()}</div>` : ''; })();
  if (screen === 'menu') {
    // The hub: a big hero for the game in focus (its painted cover behind, a live preview beside), and rows of cover
    // cards underneath, one row per kind of game. The remote moves through the cards; rows slide, nothing scrolls by hand.
    if (!GAMES[host.gameId]) host.gameId = 'funny';
    const offNow = new Set([...flags().off, ...GAME_IDS_HIDDEN()]);   // games switched off from the admin page
    const rows = [...SHELVES, ...(owned().admin ? LATER_SHELVES : [])].filter(f => f.games).map(f => ({ id: f.id, name: f.name, sub: f.sub || '', later: !!f.later, games: f.games.filter(id => GAMES[id] && !offNow.has(id)) })).filter(r => r.games.length);
    const seats = host.players.length, fits = m => !seats || (seats >= m.min && seats <= m.max);   // with people in the room, games that do not fit them are dimmed and say why
    // The games this TV has played most, first in line, so favorites are never a hunt. Shown once two games have been played.
    { const mine = ownedGames().filter(id => GAMES[id]); if (mine.length) rows.unshift({ id: 'yours', name: '✅ Yours', games: mine }); }
    { const most = Object.entries(host.played || {}).filter(([id, n]) => GAMES[id] && n > 0).sort((x, y) => y[1] - x[1]).slice(0, 8).map(e => e[0]); if (most.length >= 2) rows.unshift({ id: 'most', name: '🔁 Played most here', games: most }); }
    // Two people in the room (Tom, 5 Dec): the games that play well head to head come first, in a row of their own.
    // The moment the second player joins, a card that needs more people hands the highlight to that row, so the row is
    // on screen; after that the remote is free to roam.
    // Three or more in the room (Tom, 6 Dec, the launcher review: rows were by what we sell, not by what the room
    // wants): one row of the six games that suit this many people best, first in line. A game suits the room when the
    // head count is inside its "best with" range; the narrower the range and the nearer its middle, the higher it goes.
    // Fillers, card classics and kids' games stay out of it, and so does anything locked.
    if (seats >= 3) {
      const suit = id => { const m = GAMES[id].meta, b = /(\d+)\D+(\d+)/.exec(m.best || '') || /(\d+)/.exec(m.best || ''); if (!b || !fits(m)) return -1; const lo = +b[1], hi = +(b[2] || b[1]); return seats < lo || seats > hi ? -1 : 100 - (hi - lo) * 3 - Math.abs(seats - (lo + hi) / 2) * 2 + Math.min(3, host.played?.[id] || 0); };
      const pool = [...new Set(rows.filter(r => !r.later && !['classics', 'quickgames', 'kidscorner', 'yours', 'most'].includes(r.id)).flatMap(r => r.games))].filter(id => !locked(id));
      const good = pool.map((id, i) => [suit(id), i, id]).filter(x => x[0] >= 0).sort((x, y) => y[0] - x[0] || x[1] - y[1]).slice(0, 6).map(x => x[2]);
      if (good.length >= 3) {
        rows.unshift({ id: 'room', name: `👥 Good for the ${seats} of you`, sub: 'These play best with a room your size', later: false, games: good });
        // The first time the row shows (the third player has just joined) the highlight moves onto it, so it is on
        // screen; after that the remote is free to roam and later joins leave the highlight alone.
        if (!roomRowUp) { const at = good.includes(host.gameId) ? host.gameId : good[0]; host.gameId = at; menuAt = { row: 'room', game: at }; }
        roomRowUp = true;
      }
    } else roomRowUp = false;
    if (seats === 2) { const two = FOR_TWO.filter(id => GAMES[id] && !offNow.has(id)); if (two.length) { rows.unshift({ id: 'two', name: '👥 Just the two of us', sub: 'These play well head to head', later: false, games: two }); if (!twoRowUp && !fits(GAMES[menuAt?.game || host.gameId].meta)) { host.gameId = two[0]; menuAt = { row: 'two', game: two[0] }; } twoRowUp = true; } } else twoRowUp = false;
    if (!menuAt || !rows.some(r => r.id === menuAt.row && r.games.includes(menuAt.game))) { const r = rows.find(x => x.games.includes(host.gameId)) || rows[0]; menuAt = { row: r.id, game: r.games.includes(host.gameId) ? host.gameId : r.games[0] }; }
    const card = (id, row) => { const m = GAMES[id].meta, alt = !fits(m) && GAME_MODES[id] && fits(GAMES[GAME_MODES[id].to].meta) ? GAMES[GAME_MODES[id].to].meta : null; return `<button class="gcard ${menuAt.row === row && menuAt.game === id ? 'on' : ''} ${fits(m) || alt ? '' : 'nofit'}" data-game="${id}" data-row="${row}"><span class="gimg">${thumb(id, ICONS[id])}<i class="gwash" style="--t:${TINT[THEME_OF[id]] || TINT.night}"></i><em class="gname ${m.name.length > 15 ? 'long' : m.name.length > 10 ? 'mid' : ''}">${esc(m.name)}</em></span><b class="gunder">${esc(m.name)}</b><small class="gfacts">${alt ? `Quick night for ${alt.min}+` : fits(m) ? `👥 ${m.min === m.max ? m.min : `${m.min}–${m.max}`}${m.mins ? ` · ${m.mins} min` : ''}` : seats < m.min ? `needs ${m.min}+ players` : `up to ${m.max} players`}</small>${locked(id) ? '<small class="glock" title="Locked">🔒</small>' : canTry(id) ? '<small class="gtry">Free try</small>' : SHOP && FREE.includes(id) ? '<small class="gtry gfree">Free</small>' : ''}${m.kids ? '<small class="gbadge">🧒</small>' : ''}${watching() && ROOM_NOTE[id] ? `<small class="sameroom">${ROOM_NOTE[id][0]}</small>` : ''}</button>`; };
    const barHtml = `<div class="joinbox">${host.settings.streamer ? '' : `<div class="qr">${qr(joinUrl())}</div>`}<div class="jtext"><small>${n ? 'Join on your phone' : 'Scan to join, or go to'}</small><span class="jurl">${esc(joinHost())}</span><b class="code mini">${host.settings.streamer ? '••••' : host.code}</b>${SHOP && !owned().linked ? `<button class="jlink" data-host="linktv">${IN_APP ? 'Have an account?' : 'Already bought?'} Link this screen</button>` : ''}</div></div>
        <div class="joined">${host.players.length ? host.players.map(p => `<span class="jface ${p.away ? 'away' : ''} ${seen.has(p.pid) ? '' : 'jnew'}" style="--pc:${p.face?.[1] || '#232a5c'}"><i data-who="${esc(p.name)}" class="${moods[p.name]?.until > Date.now() ? moods[p.name].how : ''}">${faceHtml(p.face, '🙂', moodOf(p.name))}</i><em>${esc(p.name)}</em></span>`).join('') : `<span class="jwait">${host.settings.streamer ? 'Join on your phone' : '📱 Grab your phones and join in'}</span>`}</div>
        <div class="herobtns"><button class="btn ghost small" data-host="settings">⚙ Settings</button>${twistChip()}${host.settings.coop ? '<button class="btn ghost small on" data-host="coop">🤝 Vs. the TV: On</button>' : ''}${host.players.some(p => !p.bot && ticketsOf(p.name) >= TICKET_COST) ? '<button class="btn ghost small" data-host="prizes">🎁 Prizes</button>' : ''}<button class="btn ghost small" data-host="surprise">🎲 Surprise</button>${host.side ? '<button class="btn ghost small on" data-host="sideoff" title="Secret missions are on: press to end them">🕵️ End missions</button>' : ''}${tq.has('local') ? '<button class="btn ghost small" data-host="addbot">🤖 Add a bot</button>' : ''}</div>`;
    const rowHtml = r => `<div class="grow ${r.later ? 'later' : ''}" data-row="${r.id}"><h3>${esc(r.name)}${r.sub ? ` <small>${esc(r.sub)}</small>` : ''}${r.games.length > 6 ? ` <small class="gcount">${r.games.length} games</small>` : ''}</h3><div class="railbox"><div class="rail">${r.games.map(id => card(id, r.id)).join('')}</div></div></div>`;
    // A ready-made night's card shows the boxes of the games it plays, fanned out (Tom, 1 Dec: new icons, and the row
    // moved below the packs).
    const nightsHtml = `<div class="grow" data-row="nights"><h3>🌙 Ready-made nights <small>A few games in a row, picked for you</small></h3><div class="railbox"><div class="rail">${NIGHTS.map(x => { const gs = x.games.filter(id => GAMES[id] && !hiddenHere(id)).slice(0, 4); return `<button class="gcard night" data-host="night:${x.id}"><span class="gimg nightimg">${gs.map((id, i) => `<span class="nfan" style="--i:${i};--n:${gs.length}">${thumb(id, ICONS[id])}</span>`).join('')}<em class="ncount">${gs.length} games</em></span><b>${esc(x.name)}</b><small class="nightsub">${esc(x.blurb)}</small></button>`; }).join('')}</div></div></div>`;
    // Ready-made nights are the second row (Tom, 6 Dec: the easiest choice, picking nothing, was the eighth and last
    // row; on 1 Dec it had gone below the packs).
    const cut = Math.min(1, rows.length);
    const note = flags().banner, rowsHtml = (note ? `<p class="hubbanner">📣 ${esc(note)}</p>` : '') + rows.slice(0, cut).map(rowHtml).join('') + nightsHtml + rows.slice(cut).map(rowHtml).join('');
    // Someone joining, leaving or dozing off only changes the top bar. If the game rows are the same as what is on
    // screen, just the bar is swapped: the rows keep their place, their pictures and the highlight (no jump to the top).
    const rowsKey = rowsHtml.replace(/class="gcard on"/g, 'class="gcard "');
    const oldBar = app.querySelector('.hub .herobar');
    if (oldBar && hubRowsKey === rowsKey) {
      const had = document.activeElement?.closest?.('.herobar') ? document.activeElement.dataset.host : null;
      oldBar.innerHTML = barHtml; fitJoined();
      if (had) (oldBar.querySelector(`[data-host="${had}"]`) || app.querySelector('.gcard.on'))?.focus({ preventScroll: true });
      host.players.forEach(p => seen.add(p.pid));
      return;
    }
    hubRowsKey = rowsKey;
    app.innerHTML = `<div class="hub">
    <section class="hero" id="hero">
      <div class="heroinfo">
        <div id="pvtags" class="pvtags"></div>
        <h2 id="pvname"></h2>
        <p id="pvblurb"></p>
        <div class="heroact">${TV_APP ? '<span class="playhint">▶ Press OK to play</span>' : ''}<span id="pvicon" hidden></span></div>
      </div>
      <div class="pvbox"><div class="pvstage" inert aria-hidden="true"></div><span class="pvlabel">Live preview</span></div>
      <div class="herobar">
      ${barHtml}</div>
    </section>
    <section class="grows" id="grows"><div class="growtrack">
      ${rowsHtml}
    </div></section>
  </div>`;
    loadBoxes();
    const hero = app.querySelector('#hero');
    // One highlight on the menu (Tom, 17 Dec): while the remote is on the top panel's buttons, the chosen game's card
    // below stays chosen (the panel still shows it) but isn't lit.
    hero.addEventListener('focusin', () => app.querySelector('.hub')?.classList.add('atbar'));
    app.querySelector('#grows').addEventListener('focusin', () => app.querySelector('.hub')?.classList.remove('atbar'));
    // Bring a card's row to the top of the rows area and the card itself toward the middle of its row.
    // The row glides on the graphics chip (Tom, 17 Dec: "like my Stremio app… they go super smooth and the selected one
    // gets a little bigger"): the row of cards is one layer moved with a transform, not a scroll box the browser scrolls
    // and repaints. Its frame (.railbox) clips the sides only, so the grown card isn't cut at the top or bottom.
    const slide = (el, x, smooth, down) => {
      x = Math.round(x); if (el._x === x) return; el._x = x;
      const tf = down ? `translate3d(0,${-x}px,0)` : `translate3d(${-x}px,0,0)`;
      if (!smooth) { el.style.transition = 'none'; el.style.transform = tf; el.offsetWidth; el.style.transition = ''; }
      else el.style.transform = tf;
      if (!down && el.classList.contains('rail')) edges(el);
    };
    // A row with more games than fit says so (22 Dec: Tom, on the onn and in a browser on his Mac, took Lob Squad for the
    // last New Kinds game; three more sat past the edge with nothing to show it). Each side with games out of view gets
    // an arrow with how many; a mouse clicks it to slide a screenful, the remote just keeps going (the arrows are not
    // stops for the remote). The row's title also says how many games it holds.
    function edges(rail) {
      const bx = rail.parentElement, w = bx.clientWidth, x = rail._x || 0; let l = 0, r = 0;
      for (const c of rail.children) { const mid = c.offsetLeft + c.offsetWidth / 2; if (mid < x) l++; else if (mid > x + w) r++; }
      const set = (el, n) => { if (!el) return; el.hidden = !n; el.querySelector('b').textContent = '+' + n; };
      set(bx.querySelector('.railarrow.l'), l); set(bx.querySelector('.railarrow.r'), r);
    }
    // Clicking an arrow moves the highlight to the nearest game out of view on that side; the row slides to it the same
    // way it does for the remote.
    const pageRail = (rail, d) => {
      const w = rail.parentElement.clientWidth, x = rail._x || 0, cards = [...rail.children];
      const out = cards.filter(c => { const mid = c.offsetLeft + c.offsetWidth / 2; return d > 0 ? mid > x + w : mid < x; });
      const to = d > 0 ? out[0] : out[out.length - 1]; to?.focus();
    };
    app.querySelectorAll('.railbox').forEach(bx => {
      const rail = bx.firstElementChild; if (!rail || rail.children.length < 2) return;
      bx.insertAdjacentHTML('beforeend', '<span class="railarrow l" role="button" aria-label="Earlier games" hidden><i>‹</i><b></b></span><span class="railarrow r" role="button" aria-label="More games" hidden><i>›</i><b></b></span>');
      bx.querySelector('.railarrow.l').addEventListener('click', e => { e.stopPropagation(); pageRail(rail, -1); });
      bx.querySelector('.railarrow.r').addEventListener('click', e => { e.stopPropagation(); pageRail(rail, 1); });
      edges(rail);
    });
    const show = (c, smooth) => {
      const row = c.closest('.grow'), rail = c.closest('.rail'); nearRows(row);
      // Up and Down glide the same way: the rows' column is one layer moved up or down, the chosen row at the top.
      const box = app.querySelector('#grows'), track = box.firstElementChild, maxY = Math.max(0, track.offsetTop + track.offsetHeight + 12 - box.clientHeight);
      slide(track, Math.min(maxY, Math.max(0, row.offsetTop - 2)), smooth, true);
      // Whole cards only: the row starts on a card's edge, with the focused card as near the middle as fits.
      const cards = [...rail.children], i = cards.indexOf(c), step = (cards[1]?.offsetLeft ?? c.offsetLeft + c.offsetWidth) - (cards[0]?.offsetLeft ?? 0) || c.offsetWidth;
      const fit = Math.max(1, Math.floor((rail.clientWidth - 12) / step + 0.04)), first = Math.max(0, Math.min(i - Math.floor((fit - 1) / 2), cards.length - fit));
      slide(rail, first > 0 ? Math.max(0, cards[first].offsetLeft - 12) : 0, smooth);
      cards.forEach((x, j) => { x.classList.toggle('atleft', j === first); x.classList.toggle('atright', j === first + fit - 1); });
    };
    // A mouse wheel or trackpad still moves a row sideways (it was a scroll box before), a card at a time.
    app.querySelectorAll('.railbox').forEach(bx => bx.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) && !e.shiftKey) return;
      const rail = bx.firstElementChild, cards = [...rail.children]; if (cards.length < 2) return;
      e.preventDefault();
      const step = cards[1].offsetLeft - cards[0].offsetLeft, max = Math.max(0, rail.scrollWidth - rail.clientWidth), d = Math.sign(e.deltaX || e.deltaY);
      if (Date.now() - (rail._wt || 0) < 180) return; rail._wt = Date.now();
      slide(rail, Math.max(0, Math.min(max, (rail._x || 0) + d * step)), true);
    }, { passive: false }));
    // A mouse wheel moves the rows up and down (the column was a scroll box before).
    app.querySelector('#grows')?.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX) || e.shiftKey) return;
      const box = e.currentTarget, track = box.firstElementChild, maxY = Math.max(0, track.offsetTop + track.offsetHeight + 12 - box.clientHeight);
      e.preventDefault();
      slide(track, Math.max(0, Math.min(maxY, (track._x || 0) + e.deltaY * (e.deltaMode ? 40 : 1))), true, true);
    }, { passive: false });
    // A finger moves the menu too (25 Dec, Tom's iPad: only the first rows could be reached, so every pack below Free looked
    // gone). The rows stopped being scroll boxes on 17 Dec and only the remote and a mouse wheel moved them since. Up and
    // down moves the column, sideways the row under the finger; a flick glides on, and a row comes to rest on a whole card.
    { const grows = app.querySelector('#grows'); let d = null, dragged = false;
      const xNow = (el, down) => { const m = getComputedStyle(el).transform; if (m === 'none') return 0; const t = new DOMMatrixReadOnly(m); return -(down ? t.m42 : t.m41); };
      const put = (el, x, down) => { el.style.transition = 'none'; el._x = null; slide(el, x, true, down); };
      const rest = (el, x, down) => { const still = document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.style.transition = still ? 'none' : 'transform .5s cubic-bezier(.2,.75,.25,1)'; el._x = null; slide(el, x, true, down); clearTimeout(el._rt); el._rt = setTimeout(() => (el.style.transition = ''), 520); };
      grows.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' || !e.isPrimary) return;
        dragged = false; d = { id: e.pointerId, x: e.clientX, y: e.clientY, rail: e.target.closest('.railbox')?.firstElementChild, el: null, pts: [] };
      });
      grows.addEventListener('pointermove', e => {
        if (!d || e.pointerId !== d.id) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.el) {
          if (Math.hypot(dx, dy) < 10) return;
          d.down = !d.rail || Math.abs(dy) >= Math.abs(dx); d.el = d.down ? grows.firstElementChild : d.rail; dragged = true;
          d.max = Math.max(0, d.down ? d.el.offsetTop + d.el.offsetHeight + 12 - grows.clientHeight : d.el.scrollWidth - d.el.clientWidth);
          clearTimeout(d.el._rt); d.at = xNow(d.el, d.down); d.from = d.down ? e.clientY : e.clientX;
          try { grows.setPointerCapture(d.id); } catch { /* the finger is already up */ }
        }
        const p = d.down ? e.clientY : e.clientX; d.pts.push([performance.now(), p]); if (d.pts.length > 6) d.pts.shift();
        put(d.el, Math.max(0, Math.min(d.max, d.at + d.from - p)), d.down);
      });
      const up = e => {
        if (!d || e.pointerId !== d.id) return; const g = d; d = null; if (!g.el) return;
        const [t0, p0] = g.pts[0], [t1, p1] = g.pts[g.pts.length - 1], v = t1 > t0 && performance.now() - t1 < 80 ? (p0 - p1) / (t1 - t0) : 0;
        let to = Math.max(0, Math.min(g.max, g.el._x + v * 260));
        if (!g.down) { const stops = [...g.el.children].map(c => Math.min(g.max, Math.max(0, c.offsetLeft - 12))); if (stops.length) to = stops.reduce((a, b) => (Math.abs(b - to) < Math.abs(a - to) ? b : a)); }
        rest(g.el, to, g.down);
        if (g.down) nearRows([...grows.querySelectorAll('.grow')].reduce((a, r) => (Math.abs(r.offsetTop - to) < Math.abs(a.offsetTop - to) ? r : a)));
      };
      grows.addEventListener('pointerup', up); grows.addEventListener('pointercancel', up);
      grows.addEventListener('click', e => { if (dragged) { dragged = false; e.preventDefault(); e.stopPropagation(); } }, true);   // letting go after a swipe must not start the game under the finger
    }
    const pickNow = (id, now0) => { hero.style.setProperty('--tint', TINT[THEME_OF[id]] || TINT.night); hero.style.setProperty('--art', `url("${new URL(`${wideArt(id)}?v=${boxV(id)}`, location.href).href}")`); if (pv?.id !== id || !app.querySelector('.pvstage').firstChild) { host.gameId = id; clearTimeout(pvTimer);
      // On a slow TV (Smooth mode) the live preview waits until the highlight has rested a second: drawing it took
      // 0.2-0.3 s on the onn box and made the next press of the remote stick (5 Dec).
      if (document.body.classList.contains('lite') && !now0) pvTimer = setTimeout(() => { if (app.contains(hero) && host.gameId === id) previewGame(id); }, 1000); else previewGame(id); } };
    // Moving along a row: the highlight answers at once; the big picture and the live preview wait until the
    // highlight rests, so holding an arrow key never queues up a dozen picture loads. Moving is silent, with the
    // remote too (Tom, 15 Dec: "On the main menu I thought we got rid of sounds when scrolling"); choosing a game
    // still makes its sound.
    const pick = (id, now) => { clearTimeout(pickTimer); if (now) return pickNow(id, true);
       pickTimer = setTimeout(() => { if (app.contains(hero)) pickNow(id); }, 240); };
    app.querySelectorAll('.gcard[data-game]').forEach(c => {
      c.onfocus = () => { menuAt = { row: c.dataset.row, game: c.dataset.game }; try { sessionStorage.setItem('pg-menu-at', JSON.stringify(menuAt)); } catch {} app.querySelectorAll('.gcard.on').forEach(x => x.classList.remove('on')); c.classList.add('on'); show(c, true); pick(c.dataset.game); };
      c.onmousemove = () => { if (pv?.id !== c.dataset.game) pick(c.dataset.game); };   // a real mouse move only: a row scrolling under a resting pointer must not change the game shown
    });
    app.querySelectorAll('.gcard.night').forEach(c => (c.onfocus = () => { app.querySelectorAll('.gcard.on').forEach(x => x.classList.remove('on')); c.classList.add('on'); show(c, true); }));   // one highlight on the menu (Tom, 17 Dec: back up on Ready-made nights, two boxes were lit)
    pick(menuAt.game, true);
    const cur = app.querySelector('.gcard.on');
    if (cur) { show(cur, false); const ae = document.activeElement; if (!ae?.closest?.('.hub') || !ae.offsetParent) cur.focus({ preventScroll: true }); }   // back from a game: land on the game's card, not on whatever was last pressed
    // Measure again once render() has put the menu's page classes back (hubmode, inlobby): coming back from a game,
    // the first measure ran with the game screen's layout and slid the rows off the top, so the menu was blank until
    // an arrow was pressed (Tom's photo, 19 Dec). This runs before the first paint.
    if (cur) requestAnimationFrame(() => { const c = app.querySelector('.gcard.on'); if (c && app.contains(hero)) show(c, false); });
    fitJoined();
    host.players.forEach(p => seen.add(p.pid));
    return;
  }
  if (screen === 'settings') {
    if (!verState.done && !verState.pending && !verState.checking && !verState.err) checkVersion();
    // Redrawn after every change: keep the place on a small screen that scrolls (it used to jump to the top and leave
    // the row just changed off the screen).
    const was = [app.querySelector('.setlobby')?.scrollTop || 0, app.querySelector('.setpage')?.scrollTop || 0];
    app.innerHTML = settingsHtml();
    app.querySelector('.setlobby').scrollTop = was[0]; app.querySelector('.setpage').scrollTop = was[1];
    host.players.forEach(p => seen.add(p.pid));
    return;
  }
  // A game this TV hasn't unlocked: say what it belongs to and how to get it. The QR opens the account page on a
  // phone with this TV's id in it, so paying there unlocks it here. The TV checks every few seconds while this shows.
  if (locked(host.gameId) && tooMany() && isPaid(host.gameId)) {
    // Bought, but the account is already playing on as many screens as one purchase covers.
    app.innerHTML = `<div class="lobby gather unlock"><section class="panel unlockinfo" style="grid-column:1/-1"><div class="unlockhead"><span class="unlockart">${art(host.gameId, ICONS[host.gameId])}</span>
        <div><p class="introkick">⏳ In use elsewhere</p><h2>${esc(game().meta.name)}</h2><p class="lead">This account is already playing on two other screens. One account covers two screens at a time.</p></div></div>
        <p class="muted">When a game ends on one of them, this screen unlocks by itself. The free games are always open.</p>
        <div class="row"><button class="btn" data-host="menu">← Back to games</button></div></section></div>`;
    watchUnlock();
    return;
  }
  if (locked(host.gameId)) {
    if (!lockSeen.has(host.gameId)) { lockSeen.add(host.gameId); track('lock', { g: host.gameId }); }
    const m = game().meta, pack = packOf(host.gameId), money = n => '$' + n.toFixed(2), own = owned(), onSale = PACKS.some(p => p.id === pack?.id);   // a game in a pack that is not out yet can only be opened with a pass
    // In a store app: no prices and nowhere to buy, only how to link an account that already has the game.
    if (IN_APP) {
      app.innerHTML = `<div class="lobby gather unlock"><section class="panel join">
        <h2>Link this screen</h2><div class="qr">${qr(accountUrl())}</div>
        <p class="muted">If your account has this game, scan to sign in.<br>This screen opens it by itself a few seconds later.</p>
        ${own.linked ? '<p class="muted small">This screen is linked to an account that doesn\'t have this game.</p>' : ''}
      </section>
      <section class="panel unlockinfo"><div class="unlockhead"><span class="unlockart">${art(host.gameId, ICONS[host.gameId])}</span>
        <div><p class="introkick">🔒 ${esc(pack?.name || 'Locked')}</p><h2>${esc(m.name)}</h2><p class="lead">${esc(m.blurb)}</p></div></div>
        <p class="muted">You have had your free play of this game on this screen. It is not part of what this screen has.</p>
        <p class="muted small">The free games are always open.</p>
        <div class="row"><button class="btn" data-host="menu">← Back to games</button></div>
      </section></div>`;
      watchUnlock();
      return;
    }
    app.innerHTML = `<div class="lobby gather unlock"><section class="panel join">
        <h2>Unlock on your phone</h2><div class="qr">${qr(accountUrl(onSale ? pack?.id : pack?.id === 'anypack' ? '' : 'pass', host.gameId))}</div>
        <p class="muted">Scan to sign in and buy, or to use a gift code.<br>This TV unlocks by itself a few seconds later.</p><p class="muted small">You have had your free play of this game.</p>
        ${own.linked ? '<p class="muted small">This TV is linked to an account that doesn\'t have this game yet.</p>' : ''}
      </section>
      <section class="panel unlockinfo"><div class="unlockhead"><span class="unlockart">${art(host.gameId, ICONS[host.gameId])}</span>
        <div><p class="introkick">🔒 ${esc(pack?.name || 'Locked')}</p><h2>${esc(m.name)}</h2><p class="lead">${esc(m.blurb)}</p></div></div>
        <div class="unlockways">
          ${onSale ? `<div><b>${money(PRICES.pack)}</b><span>${esc(pack?.name || 'This pack')}: ${pack?.games.length || ''} games, one payment</span></div>
          ${LAUNCH_PACKS.some(p => p.id === pack?.id) && !LAUNCH_PACKS.some(p => own.packs?.includes(p.id)) ? `<div><b>${money(PRICES.bundle)}</b><span>Launch bundle: all ${LAUNCH_PACKS.length} launch packs, one payment</span></div>` : ''}` : pack?.id === 'anypack' ? `<p class="muted">Free with any pack: buy any pack and this one comes with it.</p><div><b>${money(PRICES.pack)}</b><span>Any pack, and this one comes with it</span></div>` : packState(pack || {}) === 'pass' ? `<p class="muted">A new pack: a pass opens it now. On sale as a pack from ${saleDay(pack).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.</p>` : `<p class="muted">This game is in a pack that is not out yet. A pass opens it now.</p>`}
          <div><b>${money(PRICES.passNight)}</b><span>Weekend pass: every game for three days</span></div>
          ${PASS_ON_SALE ? `<div><b>${money(PRICES.passYearFirst)}<small> first year</small></b><span>Party Pass: every game, plus new ones (then ${money(PRICES.passYear)}/year)</span></div>` : ''}
        </div>
        <p class="muted small">Only the host buys. Players never pay.</p>
        <div class="row"><button class="btn" data-host="menu">← Back to games</button></div>
      </section></div>`;
    watchUnlock();
    return;
  }
  app.innerHTML = `<div class="lobby gather">
    <section class="panel join">
      <h2>Join on your phone</h2>
      <p class="muted">Go to <b class="url">${esc(url.replace(/\?.*/, '').replace(/^https?:\/\//, '').replace(/\/play\.html$/, ''))}</b><br>and enter room code</p>
      <div class="code">${host.code}</div>
      <p class="muted">or scan</p>
      <div class="qr">${qr(url)}</div>
      <p class="muted remoteline">Someone far away? They join the same way, then tap <b>📺 Show TV</b>, or open <b>${esc(watchUrl().replace(/\?.*/, '').replace(/^https?:\/\//, ''))}</b> on a laptop.${watching() && ROOM_NOTE[host.gameId] ? ` <b>${ROOM_NOTE[host.gameId][1]}</b>` : ''}</p>
    </section>
    <section class="panel gmain ${g.meta.options?.length || GAME_MODES[host.gameId] ? 'gopts' : ''} ${host.tally?.games.length ? 'gnight' : ''}">
      <div class="pitch"><h2>${esc(g.meta.name)}</h2><span class="pfacts">${[g.meta.mins ? `⏱ About ${g.meta.mins} min` : '', `👥 ${g.meta.min === g.meta.max ? g.meta.min : `${g.meta.min}–${g.meta.max}`} players`, g.meta.mood || ''].filter(Boolean).map(t => `<i>${esc(t)}</i>`).join('')}</span><p>${esc(g.meta.pitch || g.meta.blurb)}</p></div>
      ${(() => {
        // Seats around the campfire: everyone who has joined, plus open seats waiting to be filled.
        const total = Math.max(n, Math.min(g.meta.max, 8));
        // Seats sit in two arcs, left and right, so none lands on the game's name and button in the middle (Tom, 1 Dec:
        // "Everybody's in" was covered and cut off).
        const side = Math.ceil(total / 2), spot = i => { const right = i % 2 === 0, j = Math.floor(i / 2), m = right ? side : total - side, t = m > 1 ? j / (m - 1) : 0.5, ang = (-58 + 116 * t) * Math.PI / 180;
          // Four or more on a side stand in staggered columns, so nobody's name sits behind the next face (25 Dec, the row got shorter)
          if (m > 3) { const cols = m > 6 ? 3 : 2, out = m > 6 ? [23, 33, 43] : [26, 42]; return [50 + (right ? 1 : -1) * out[j % cols], 20 + 60 * t]; }
          return [50 + (right ? 1 : -1) * 41 * Math.cos(ang), 50 + 40 * Math.sin(ang)]; };
        const seat = (i, inner, cls, attrs = '') => { const [sx, sy] = spot(i); return `<${attrs ? 'button' : 'div'} class="seat ${cls}" ${attrs} style="left:${sx.toFixed(1)}%;top:${sy.toFixed(1)}%;--d:${(i * 0.37) % 2}s">${inner}</${attrs ? 'button' : 'div'}>`; };
        return `<div class="ring n${Math.min(total, 12)}" data-naventer="[data-host=start]" data-game="${esc(host.gameId || '')}" data-theme="${esc(THEME_OF[host.gameId] || '')}"><div class="fireflies">${Array.from({ length: 14 }, (_, k) => `<i style="left:${(k * 37) % 100}%;top:${(k * 53) % 100}%;animation-delay:${-(k * 0.9)}s"></i>`).join('')}</div>
          <div class="ringmid ${g.meta.teams && n ? 'gteams' : ''}">${art(host.gameId, ICONS[host.gameId])}<p>${n ? `${n} player${n === 1 ? '' : 's'} in` : 'Grab a seat!'}${need ? ` · need ${need} more` : ''}</p>${tkNote === host.gameId ? '<p class="trynote">📡 This game needs the internet to start. Check the connection, then start again.</p>' : canTry(host.gameId) ? '<p class="trynote">🎟️ Free try: one full game on this screen, on the house.</p>' : ''}<button class="btn" data-host="start" ${need ? 'disabled' : ''}>${need ? 'Waiting…' : g.meta.teams ? 'Lock teams and start' : "Everybody's in!"}</button>${g.meta.teams && n ? `<div class="teamline">${TEAM_NAMES.map((nm, k) => `<span class="tl${k}">${esc(nm)} <b>${host.players.filter(p => teamPick()[p.pid] === k).length}</b></span>`).join('')}<small>Pick sides on your phone</small></div>` : ''}</div>
          ${Array.from({ length: total }, (_, i) => { const p = host.players[i]; return p
            ? seat(i, `<i data-who="${esc(p.name)}" class="${moods[p.name]?.until > Date.now() ? moods[p.name].how : ''}${hatOf(p.name)}" style="--pc:${p.face?.[1] || '#232a5c'}">${faceHtml(p.face, '🙂', moodOf(p.name))}</i><b>${esc(p.name)}</b>${i === 0 ? '<em title="Holds the remote">🎮</em>' : ''}`, `taken ${g.meta.teams ? 'tm' + teamPick()[p.pid] : ''} ${p.bot ? 'bot' : ''} ${p.away ? 'away' : ''} ${seen.has(p.pid) ? '' : 'pop'} ${editing === p.pid ? 'on' : ''}`, `data-host="edit:${esc(p.pid)}" title="Rename or remove"`)
            : seat(i, '<i>Join!</i>', 'open'); }).join('')}</div>`;
      })()}
      <div class="row gfoot"><button class="btn ghost small" data-host="menu">← Games</button>${locked(host.gameId) || game().meta.side ? '' : '<button class="btn ghost small" data-host="demo">▶ Show me a round</button>'}${(botless() && !tq.has('local')) || !botRoom() ? '' : '<button class="btn ghost small" data-host="addbot">🤖 Add a bot</button>'}${host.players.some(p => p.bot) ? '<button class="btn ghost small" data-host="clearbots">Remove bots</button>' : ''}<span class="muted small">${host.bench?.length ? (botless() ? 'Bots sit this one out. ' : 'Extra bots sit this one out. ') : ''}Tap a seat to change it.</span></div>
      ${GAME_MODES[host.gameId] ? `<div class="row gameopts"><span class="muted">${esc(GAME_MODES[host.gameId].say)}</span><button class="btn ghost" data-host="mode:${GAME_MODES[host.gameId].to}">${esc(GAME_MODES[host.gameId].label)}</button></div>` : ''}
      ${g.meta.options?.length ? `<div class="row gameopts"><span class="muted">${esc(g.meta.name)} options</span>${g.meta.options.map(o => { const cur = host.opts?.[host.gameId]?.[o.id] ?? o.choices[0][0]; return `<button class="btn ghost" data-host="opt:${o.id}">${esc(o.name)}: ${esc((o.choices.find(c => c[0] === cur) || o.choices[0])[1])}</button>`; }).join('')}${(h => h ? `<span class="opthint">${esc(h)}</span>` : '')(g.meta.optHint?.(host.players, host.opts?.[host.gameId] || {}, host.settings) || '')}</div>` : ''}
      ${host.gameId === 'funny' ? `<p class="muted">✍️ Players can add their own prompts from their phones: <b>${(host.custom || []).length}</b> added.${(host.custom || []).length ? ' <button class="btn ghost small" data-host="clearprompts">Clear</button>' : ''}</p>` : ''}
      ${host.audience.length ? `<p class="muted">Audience (${host.audience.length}): ${host.audience.map(a => esc(a.name)).join(', ')}. They join automatically when a seat opens.</p>` : ''}
      ${(() => { const p = host.players.find(x => x.pid === editing); return p ? `<div class="editbox"><label for="rename">Rename ${esc(p.name)}</label><div class="row"><input id="rename" maxlength="${MAX_NAME}" value="${esc(p.name)}" autocomplete="off"><button class="btn" data-host="rename">Save</button><button class="btn ghost" data-host="randomname">Random name</button><button class="btn ghost" data-host="kick">Remove player</button><button class="btn ghost" data-host="canceledit">Cancel</button></div></div>` : ''; })()}
      ${nightbar}
      ${host.tally?.games.length ? `<div class="nightbar tonight"><b>Tonight</b><span>${Object.entries(host.tally.by).filter(e => e[1].pts).sort((a, b) => b[1].pts - a[1].pts).slice(0, 6).map(([n, r]) => `${esc(n)} <b>${r.pts}</b>`).join(' · ') || `${host.tally.games.length} game${host.tally.games.length === 1 ? '' : 's'} played`}</span><button class="btn ghost small" data-host="awards">Tonight's awards</button><button class="btn ghost small" data-host="cleartally">Reset</button></div>` : ''}
    </section>
  </div>`;
  host.players.forEach(p => seen.add(p.pid));
}

// Remote screens: anyone far away can open watch.html with the room code and see this TV. The picture travels as the
// drawn page plus the sounds and effects, on its own channel so phones in the room never carry it.
let screenRoom = null, lastScreen = '', screenTimer = null, screenSeq = 0;
// A game that gives the audience something to do can say one line about it under its panel.
function audLine() {
  if (!host.audience.length || !host.state || !game().audienceTv) return app.querySelector('.panel > .audline')?.remove();
  let t = ''; try { t = game().audienceTv(host.state) || ''; } catch { t = ''; }
  const p = app.querySelector('.stage .panel'); if (!t || !p) return p?.querySelector(':scope > .audline')?.remove();
  const old = p.querySelector(':scope > .audline'); if (old && old === p.lastElementChild) { if (old.textContent !== '👥 ' + t) old.textContent = '👥 ' + t; return; } old?.remove();
  const el = document.createElement('p'); el.className = 'audline'; el.textContent = '👥 ' + t; p.append(el);
}
const watchers = {};
const watching = () => { const now = Date.now(); return Object.values(watchers).filter(t => now - t < 25000).length; };
tap.fn = (name, args) => { if (screenRoom && watching()) screenRoom.send({ t: 'fx', name, args }); };
function shareScreen(force) {
  if (!screenRoom || !watching()) return;
  clearTimeout(screenTimer);
  screenTimer = setTimeout(() => {
    const clone = app.cloneNode(true);
    clone.querySelectorAll('.unlock .qr').forEach(e => (e.innerHTML = ''));   // the code for the TV's owner stays on the TV
    clone.querySelectorAll('.pvstage').forEach(e => (e.innerHTML = ''));   // the lobby's moving preview stays on the TV
    clone.querySelectorAll('.clock').forEach(c => (c.textContent = ''));     // each screen runs its own clock from the deadline
    const b = document.body;
    const meta = { cls: b.className, theme: b.dataset.theme || '', game: b.dataset.game || '', deadline: host.state?.deadline || 0, paused: !!host.paused, hold: openHold || host.paused ? app.querySelector('.clock')?.textContent || '' : '', bar: !document.getElementById('tbar')?.hidden, status: statusEl.textContent,
      css: [...document.querySelectorAll('link[rel=stylesheet]')].map(l => /\/css\/([a-z]+)\.css/.exec(l.href)?.[1]).filter(n => n && !['app', 'fonts', 'reel', 'world', 'plates', 'wipes'].includes(n)) };   // the games' own styles, by name
    const html = clone.innerHTML, key = html + JSON.stringify(meta);
    if (!force && key === lastScreen) return;
    lastScreen = key;
    screenRoom.send({ t: 'screen', n: ++screenSeq, now: Date.now(), html, ...meta });
  }, force ? 0 : host.state ? 120 : 900);
}
function onScreenMsg(m) {
  if (!m || m.t !== 'watch' || typeof m.pid !== 'string') return;
  const isNew = !watchers[m.pid] || Date.now() - watchers[m.pid] > 25000;
  watchers[m.pid.slice(0, 40)] = Date.now();
  if (isNew && !host.state) render();
  if (isNew || m.need) shareScreen(true);
}
setInterval(() => shareScreen(), 1000);
const watchUrl = () => { const u = new URL('watch.html', location.href); u.search = ''; u.searchParams.set('code', host.code); if (new URLSearchParams(location.search).has('local')) u.searchParams.set('local', '1'); return u.toString(); };
// Games that need more than a voice call for far-away players (Tom, 9 Dec): shown on the game card and in the lobby
// once a remote screen is connected. [card tag, lobby line]. Everything else works with the TV shared and a call for
// the voices (Color Fetch: they find something in their own house; Pull It Off: it is all talk).
const ROOM_NOTE = {
  faker: ['📹 video call', '📹 Far away? Join on a video call and tap your poses on your phone.'],
  freeze: ['🏠 same room', '🏠 This game needs everyone in the same room.'],
  charades: ['📹 cameras on', '📹 Far away? Turn your camera on for this one.'],
  bowl: ['📹 cameras on', '📹 Far away? Turn your camera on: round 3 is acting.'],
};

// Load-ahead (Tom, 1 Dec): once a game is chosen and the room is gathering (or the next game of a night is known), get
// what it will need first onto this screen: its picture, its opening sting and thinking music, its theme (chosen,
// downloaded and unpacked) and anything large the game keeps in a file of its own (the map, the word list). The fonts
// the game looks use come along too. Nothing plays; the start of the game just doesn't wait.
const warmedGames = new Set();
let warmTimer = null, warmFor = '';
function warmGame(id) {
  if (!id || !GAMES[id] || warmedGames.has(id) || warmFor === id) return;
  clearTimeout(warmTimer); warmFor = id;
  warmTimer = setTimeout(() => {
    warmFor = '';
    warmedGames.add(id);
    const th = THEME_OF[id] || 'night';
    try { const i = new Image(); i.src = `${wideArt(id)}?v=${boxV(id)}`; } catch {}
    warmSounds(['sting-' + (OWN_STING[id] || th), ...(hasTheme(id) ? [] : ['bed-think-' + th, 'bed-think', 'bed-hurry'])]);
    if (SHOUTS[id] && trialOn()) preload(SHOUTS[id]);
    warmTheme(id);
    try { GAMES[id].warm?.(); } catch {}
    try { ['Pirata One', 'Bangers', 'Special Elite', 'Righteous', 'Anton', 'Fredoka'].forEach(f => document.fonts?.load?.(`700 40px "${f}"`).catch(() => {})); } catch {}
  }, 700);
}
// A redraw inside the same step (a vote came in, a count went up) rebuilds the screen, which used to replay every
// card's entrance: cards blinked, drawings snapped down again (Tom, 3 Dec: Bracket, Line Up, Sketch Telephone).
// Anything that was already on screen before the redraw skips straight to the end of its entrance; only what is new
// animates in. Sequenced reveals (a delay set on purpose) and looping animations are left alone.
const sigOf = e => `${e.tagName}|${e.getAttribute('class') || ''}|${(e.textContent || '').slice(0, 48)}`;
// Each element's place in its entrance is noted before the redraw and carried over to its twin afterwards: one that
// had finished skips to the end, one part-way through (a card waiting its turn in a staggered row) carries on from
// the same moment instead of starting again (Tom, 5 Dec: Line Up's cards kept redrawing; the 4 later cards of a row
// have a delay and used to replay). Reveals that work out their own delay from the time already passed are left alone.
// The running entrances are read in one call for the whole screen (10 Dec, frame-rate log: asking each of a few hundred
// elements for its own was a large part of every redraw during reveals on the onn box).
function sigsOf(root, parts) {
  const m = new Map(), own = new Map();
  if (parts && !parts.length) return m;
  try { for (const a of root.getAnimations({ subtree: true })) { const t = a.effect?.target; if (!t || a.effect.pseudoElement || own.has(t) || a.effect.getTiming?.()?.iterations === Infinity) continue; own.set(t, a); } } catch {}
  for (const e of parts ? parts.flatMap(x => x.nodeType === 1 ? [x, ...x.querySelectorAll('*')] : []) : root.querySelectorAll('*')) {
    const k = sigOf(e); let st = null;
    try { const a = own.get(e); if (a) st = { t: a.currentTime, d: a.effect.getTiming().delay || 0, name: a.animationName || '' }; } catch {}
    if (!m.has(k)) m.set(k, []); m.get(k).push(st);
  }
  return m;
}
function settleRedraw(seen, parts) {
  if (parts && !parts.length) return;
  try {
    const left = new Map([...seen].map(([k, v]) => [k, [...v]]));
    for (const a of app.getAnimations({ subtree: true })) {
      const t = a.effect?.target, tm = a.effect?.getTiming?.();
      if (!t || !(t instanceof Element) || !tm || tm.iterations === Infinity) continue;
      if (parts && !parts.some(x => x.contains(t))) continue;   // kept from the last draw: it carries on by itself
      if (t.closest('[data-owntime]')) continue;   // keeps its own time across redraws (Flicker Phrase's reveal)
      const list = left.get(sigOf(t)); if (!list || !list.length) continue;
      const old = list.shift(), d = tm.delay || 0;
      if (d < 0) continue;   // works out its own place from the time already passed (GOAT Toss goats, the cup): leave it (Tom, 6 Dec: goats stopped tumbling)
      if (!old) { a.finish(); continue; }   // its entrance had already finished (a waiting one still shows up as running)
      if (old.d === d && old.t != null) a.currentTime = old.t;   // same entrance, part-way through: carry on
    }
  } catch {}
}
// A heavy drawing marked data-keep (the Map Dart world map) that comes out of a redraw exactly the same is put back
// as the same element, so the TV does not draw it all over again each time someone locks in (3 Dec smoothness check).
function keepHeavy() { const m = new Map(); app.querySelectorAll('[data-keep]').forEach(e => m.set(e.outerHTML, e)); return m.size ? m : null; }
function putBackHeavy(m) { app.querySelectorAll('[data-keep]').forEach(n => { const o = m.get(n.outerHTML); if (o && o !== n) n.replaceWith(o); }); }
// The last game screen as the game wrote it, for js/keepdom.js: a redraw inside a step replaces only what differs.
// `added`: what the last redraw built new (null: everything). ?nokeep draws the old way, to compare.
let drawn = null, added = null;
const keepOn = () => !tq.has('nokeep');
const HTML = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
function writing(keep, draw) {
  Object.defineProperty(app, 'innerHTML', { configurable: true, get() { return HTML.get.call(app); }, set(html) {
    html = String(html);
    let seen = null, heavy = null, out = null;
    if (keep) try {
      out = redraw(app, html, drawn?.rec, gone => { seen = sigsOf(app, gone); heavy = new Map(); for (const g of gone) if (g.nodeType === 1) for (const e of [...(g.matches('[data-keep]') ? [g] : []), ...g.querySelectorAll('[data-keep]')]) heavy.set(e.outerHTML, e); });
    } catch (e) { console.warn('keepdom', e); out = null; }
    if (!out) { const s = keep && !seen ? sigsOf(app) : null, k = keep && !heavy ? keepHeavy() : null; HTML.set.call(app, html); added = null; if (k) putBackHeavy(k); drawn = keepOn() ? { rec: remember(app, html), at: stepKey() } : null; if (s) settleRedraw(s); return; }
    drawn.rec = out.rec; added = [...(added || []), ...out.added, ...out.touched];
    if (heavy?.size) for (const g of out.added) for (const n of [...(g.matches('[data-keep]') ? [g] : []), ...g.querySelectorAll('[data-keep]')]) { const o = heavy.get(n.outerHTML); if (o) { swapNodes(out.rec, n, o); n.replaceWith(o); if (n === g) added[added.indexOf(g)] = o; } }
    settleRedraw(seen, out.added);
  } });
  try { draw(); } finally { delete app.innerHTML; }
}
function render() {
  try { render0(); } catch (e) { if (!host.state) throw e; gameFault(e, 'draw'); }
  troubleBar();
}
// The game's own screen. If the game can't draw it, a plain one stands in, so an old question isn't left up.
function drawGame() {
  let v;
  try { v = tvView(); lastViewKey = viewKey(v); v.fresh = fresh; if (game().keepTV?.(v, app)) { runCallouts(v); dings(); audLine(); moments(v); return; } /* the game patched its own screen (bluff's reveal) */ }
  catch (e) { if (!v) lastViewKey = 'fault'; return plainStage(e); }
  app.classList.toggle('redraw', !fresh);
  const keep = keepOn() && !fresh && v.phase !== 'over' && drawn?.at === stepKey();
  const seen = fresh || keep ? null : sigsOf(app), kept = fresh || keep ? null : keepHeavy();
  added = null;
  try { writing(keep, () => game().renderTV(v, app)); } catch (e) { drawn = null; return plainStage(e); }
  railScores();
  if (kept) putBackHeavy(kept); if (seen) settleRedraw(seen); fmtClocks(); runCallouts(v); dings(); audLine(); if (fresh) wordsIn(); if (v.phase === 'over') afterParty(); else if (fresh) warmEnd(); if (!document.querySelector('.ceremony')) uncover(); decorate(); fitWords(app, added); twBadges(); pops(fresh); guideTip(); slideScores(); cardPops(fresh); moments(v);
}
function plainStage(e) { gameFault(e, 'draw'); app.innerHTML = `<div class="stage"><div class="panel"><h1>${esc(game().meta.name)}</h1><p>Keep playing on your phones.</p></div></div>`; }
// Scores sit along the bottom as a row of players when the game has a plain score list beside its panel. Done as soon as a
// game has drawn, before anything is measured: added later, it made the TV lay the whole screen out a second time.
function railScores() {
  const stg = app.querySelector('.stage'), sc = stg && stg.children.length === 2 && stg.lastElementChild.matches('.scores') && !stg.lastElementChild.querySelector('.tscore') ? stg.lastElementChild : null;
  if (sc) { stg.classList.add('railed'); const n = sc.querySelectorAll('.srow').length; sc.classList.toggle('many', n > 8); sc.classList.toggle('many15', n > 14); }
  return sc;
}
function render0() {
  if (wipe.hold > Date.now()) return;   // a wipe is covering the screen; it redraws once it covers (roundWipe)
  sfx.game = host.state ? host.gameId : '';   // the game's own reveal and points sounds, once recorded (check 3)
  if (sfx.game) warmSounds([sfx.game + '-reveal', sfx.game + '-points']);
  // The control the remote is on keeps the focus through a redraw (5 Dec: changing a setting sent the focus to
  // "Back to games" at the bottom of Settings, off the screen).
  const hadFocus = app.contains(document.activeElement) ? document.activeElement.dataset?.host || null : null;
  try { if (!host.state && host.screen !== 'menu') warmClips(host.gameId); else if (host.state && host.queue?.[0]) warmClips(host.queue[0]); } catch {}
  try { if (!host.state && host.screen !== 'menu') warmGame(host.gameId); else if (host.state && host.queue?.[0]) warmGame(host.queue[0]); } catch {}
  if (host.state?.phase !== 'over') document.getElementById('endscreen')?.remove();
  voiceContext(host.players.map(p => p.name), host.state ? host.gameId : '');
  if (host.intro && host.state) host.intro = null;
  if (!host.state && host.intro) renderIntro();
  else if (!host.state) renderLobby();
  else drawGame();
  document.body.classList.toggle('night', host.state?.phase === 'night');
  nightLine();
  // How-to screens show in full the first time a room plays a game, then get out of the way.
  quiet.on = !host.state;
  const onStage = host.state || host.intro;
  document.body.dataset.theme = onStage ? THEME_OF[host.gameId] || '' : '';
  document.body.dataset.game = onStage ? host.gameId : '';
  worldBack(onStage);
  lights();
  document.documentElement.style.overflow = onStage ? 'hidden' : '';   // a game screen never scrolls or widens the page
  document.body.classList.toggle('inlobby', !onStage);
  document.body.classList.toggle('clipson', clipsOn());   // games' own rendered pieces (Nice Try's stamps) check this
  loungeBg(document.body.classList.contains('phone') || document.body.classList.contains('lite') ? null : !onStage ? 'lounge' : worldOn() ? null : host.state && GAME_BG[host.gameId] && host.state.phase !== 'over' ? GAME_BG[host.gameId] : null);
  if (lounge && !momEl) BG_REST[host.gameId]?.includes(host.state?.phase) ? lounge.pause() : lounge.paused && lounge.play().catch(() => {});
  document.body.classList.toggle('onstage', !!onStage); document.documentElement.classList.toggle('onstage', !!onStage);
  document.body.classList.toggle('hubmode', !onStage && (host.screen || 'menu') === 'menu');
  document.body.classList.toggle('setmode', !onStage && host.screen === 'settings');
  // Lobby music plays on the menu and the join screen, and stops when a game starts.
  // Held while the 3D logo sting plays, so its own sound is heard (20 Dec).
  if (!onStage && host.settings.music && sfx.on && !document.body.classList.contains('logohold')) startLoop('music-lobby'); else stopLoop('music-lobby');
  // Under the ready screen and the sample round: the game's own theme, so each game sounds like itself from the start
  // and the music carries on into the game (Tom, 20 Dec: "the same one in all the games"; it was one shared piece,
  // bed-intro, now only for games without a theme of their own).
  const im = introMusic();
  if (im && hasTheme(im)) { stopLoop('bed-intro'); gameMusic(im, null, { menu: true }); }
  else if (im) startLoop('bed-intro'); else { stopLoop('bed-intro'); if (!host.state) stopTheme(); }   // back to the join screen: the lobby music only
  document.body.classList.toggle('streamer', !!host.settings.streamer);
  document.body.classList.toggle('nodraw', !!host.blurDraw);
  document.body.classList.toggle('nohow', !host.settings.howto || (host.played?.[host.gameId] || 0) > 1);
  const badge = document.getElementById('aud') || Object.assign(document.createElement('div'), { id: 'aud' });
  if (!badge.isConnected) document.body.append(badge);
  badge.textContent = [host.audience.length ? `👥 ${host.audience.length} watching` : '', watching() ? `📺 ${watching()} remote screen${watching() === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ');
  // The join code stays on screen all game, so anyone can join late or get back in after a dropped connection.
  let jq = document.getElementById('joinqr');
  if (!jq) { jq = Object.assign(document.createElement('div'), { id: 'joinqr' }); document.body.append(jq); }
  jq.hidden = !onStage || !!host.settings.streamer || !!app.querySelector('.introjoin');   // the ready screen has its own, bigger
  // During play it shrinks to a small corner tag, so the game can use the room it took (Tom, 10 Dec: "use more of the
  // full screen"). Full size again at the end, when people come and go.
  jq.classList.toggle('mini', !!host.state && host.state.phase !== 'over');
  if (!jq.hidden && jq.dataset.code !== host.code) { jq.dataset.code = host.code; jq.innerHTML = `<div class="qr">${qr(joinUrl())}</div><span>Join or rejoin<b>${host.code}</b></span>`; }
  // Who is watching goes under the join code during a game: on its own at the top right it covered the clock and the last
  // player's points (GOAT Toss, play-test 23 Dec).
  let wn = jq.querySelector('.jwatch'); if (!wn) { wn = Object.assign(document.createElement('small'), { className: 'jwatch' }); jq.querySelector('span')?.append(wn); }
  if (wn.textContent !== badge.textContent) wn.textContent = badge.textContent;
  badge.hidden = !badge.textContent || (!!host.state && !jq.hidden);
  let vb = document.getElementById('vetobar');
  if (!vb) { vb = Object.assign(document.createElement('div'), { id: 'vetobar' }); document.body.append(vb); }
  vb.hidden = !host.state;
  vb.classList.toggle('over', host.state?.phase === 'over');   // at game over the end cards are the way out: Pause and End game step aside (they covered "All games" under a mouse)
  host.hidden = host.hidden || [];
  const isHidden = t => host.hidden.some(h => h.toLowerCase() === t.toLowerCase());
  vb.innerHTML = vetoOpen && host.state ? `<div class="vetopanel"><h3>Hide an answer</h3><p class="muted small">Tap anything players typed to hide it from the TV, phones and narrator. Tap again to show it.</p><div class="vetolist">${recentTexts.map((x, i) => `<button class="btn ghost ${isHidden(x.t) ? 'on' : ''}" data-host="hide:${i}">${isHidden(x.t) ? '🙈 ' : ''}${esc(x.t)} <small class="muted">${esc(x.name)}</small></button>`).join('') || '<p class="muted">Nothing typed yet.</p>'}</div><button class="btn" data-host="veto">Done</button></div>` : `<button class="btn ghost vetobtn" data-host="pause">${host.paused ? '▶ Resume' : '⏸ Pause'}</button>${typedNow || host.hidden.length ? '<button class="btn ghost vetobtn" data-host="veto">🙈 Hide an answer</button>' : ''}${host.paused ? '<div class="pausecover"><b>Paused</b><span>Press Resume when everyone is back</span></div>' : ''}`;
  vetoExtras();
  vb.querySelectorAll('[data-host]').forEach(b => (b.onclick = () => hostAction(b.dataset.host)));
  app.querySelectorAll('[data-host]').forEach(b => (b.onclick = () => hostAction(b.dataset.host)));
  if (app.querySelector('.settings')) bindSettings();
  runBeats();
  if (host.state && !host.intro) try { teamsReact(tvView()); } catch {}
  if (host.state) seatGains();
  autoNext();
  // Only the game cards: the join screen's ring carries data-game too (for its look), and a press inside it used to
  // choose the game again: Pull It Off never left the join screen, and starting a night dropped its other games (19 Dec).
  app.querySelectorAll('button[data-game]').forEach(b => (b.onclick = () => { host.gameId = b.dataset.game; host.screen = 'gather'; host.queue = []; host.night = null; if (sfx.on) play('lockin'); changed(); }));
  app.querySelectorAll('[data-shelf]').forEach(b => (b.onclick = () => { host.shelf = b.dataset.shelf; save(); render(); }));
  if (!app.querySelector('.hub')) { const again = hadFocus && [...app.querySelectorAll('[data-host]')].find(b => b.dataset.host === hadFocus && !b.disabled && b.offsetParent && !b.matches('.ghost[data-host=next]')); if (again) { if (document.activeElement !== again) again.focus({ preventScroll: true }); } else autofocus(app); }
  const sc = onStage ? railScores() : null;
  setAlone(host.players.length === 1);
  document.body.classList.toggle('few', !!onStage && host.players.length <= 4);   // a small room: short screens are drawn larger (js/ui.js)
  stageFit(app, !!onStage, `${host.gameId}|${host.state?.phase ?? host.screen}|${host.state?.round ?? ''}`);
  if (sc) evenRows(sc);   // after the fit, which picks the stage's width and so how many cards a row holds
  // Entrance animations and late-loading fonts change the height a moment after drawing: fit again once they settle.
  clearTimeout(refitA); clearTimeout(refitB);
  if (onStage) { refitA = setTimeout(() => stageFit(app, true), 700); refitB = setTimeout(() => stageFit(app, true), 3600); }
  // Off the stage (menu, game lobby, settings) the screen was fitted once, as drawn. With Less motion on, the lobby grew a
  // moment later and stayed too big, its right half off the screen (play-through, 6 Dec). Looked at again; refitted only if it sticks out.
  else refitA = setTimeout(() => { const r = app.getBoundingClientRect(); if (r.bottom > innerHeight - 4 || r.right > innerWidth + 1) fitScreen(app); }, 400);
  shareScreen();
}

// Score cards that don't fit one row split evenly: 16 players stood as 15 and one alone underneath (play-test, 23 Dec).
function evenRows(sc) {
  const all = [...sc.querySelectorAll(':scope>.srow')]; if (all.length < 9) return;
  const tops = all.map(r => r.offsetTop), first = tops.filter(t => t === tops[0]).length, last = tops.filter(t => t === tops[tops.length - 1]).length;
  if (first === all.length || last >= first - 1) return;
  const per = Math.ceil(all.length / new Set(tops).size);   // as many rows as before, so the height stays the same
  for (let i = per; i < all.length; i += per) all[i].insertAdjacentHTML('beforebegin', '<i class="srbreak"></i>');
}

// AirPlay (22 Dec): the iPhone app puts this page on the TV and keeps the phone for playing. The page tells the app which
// room it is, and the app's on-screen remote presses keys here (there is no touch or remote on that screen).
const tellApp = m => { try { window.webkit?.messageHandlers?.ccTv?.postMessage(m); } catch { /* not in the app */ } };
// Older browsers (iPads before Safari 16) have no requestSubmit; our forms all listen for 'submit'.
const submitForm = f => (f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
window.ccKey = key => {
  if (key === 'Back') { window.partyBack(); return; }
  const at = document.activeElement || document.body;
  const free = at.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  // A made-up Enter doesn't press a button by itself, so press it here, unless the page already dealt with it.
  if (key === 'Enter' && free && at.isConnected && at !== document.body) { if (at.tagName === 'INPUT' && at.form && at.type !== 'checkbox') submitForm(at.form); else at.click(); }
  at.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
};
async function connect() {
  room?.close(); lines?.close(); lines = null;
  lastSent = {};
  try { render(); } catch (e) { if (!host.state) throw e; dropGame(e); render(); }   // a saved game that can't be drawn must not keep the TV off the air
  screenRoom?.close(); screenRoom = null;
  openRoom(host.code + '-tv', onScreenMsg).then(r => (screenRoom = r)).catch(() => {});
  if (PHONE_HOST) { try { parent.postMessage({ pg: 'host', code: host.code }, location.origin); } catch {} }
  tellApp({ t: 'room', code: host.code });
  if (linesOn()) {
    lines = tvLines({ open: openRoom, code: host.code, onMessage: m => onMessage(m, true), onLive: lineLive });
    for (const p of [...host.players, ...host.audience]) if (p.lane && !p.bot) lines.want(p.pid, 'maybe');
  }
  room = await openRoom(host.code, fromRoom, s => {
    statusEl.textContent = s === 'live' ? `Room ${host.code} · connected` : s === 'connecting' ? 'Connecting…' : 'Connection lost, retrying…';
    statusEl.dataset.s = s;
    if (s === 'live') sendViews(true);
  });
}

// A living backdrop behind every game: slow drifting shapes, tinted per game, so the screen is never still.
const backdrop = Object.assign(document.createElement('div'), { id: 'backdrop' });
backdrop.innerHTML = Array.from({ length: 16 }, (_, i) => `<i class="b${i % 4}" style="left:${(i * 61) % 100}%;--s:${40 + ((i * 37) % 90)}px;--t:${18 + ((i * 7) % 16)}s;animation-delay:${-(i * 2.3)}s"></i>`).join('');
document.body.prepend(backdrop);
function tintBackdrop() {
  if (document.body.classList.contains("lite")) return;   // the backdrop is hidden on TVs
  let h = 0; for (const ch of host.gameId || '') h = (h * 31 + ch.charCodeAt(0)) % 360;
  backdrop.style.setProperty('--hue', host.state ? h : 45);
  backdrop.classList.toggle('busy', !!host.state);
}
setInterval(tintBackdrop, 1500);

// One shared countdown bar across the top of the TV for every game, plus thinking music while a timer runs.
const tbar = Object.assign(document.createElement('div'), { id: 'tbar' });
tbar.innerHTML = '<span></span>';
document.body.append(tbar);
// Every on-screen clock reads m:ss from the moment a screen is drawn (Tom's flag, 1 Dec: Stone Face's clock flipped
// between "28" and "0:28").
function fmtClocks() {
  const s = host.state; if (!s?.deadline) return;
  const left = Math.max(0, Math.ceil((s.deadline - viewNow()) / 1000));
  app.querySelectorAll('.clock').forEach(c => { if (/^\d+$/.test(c.textContent.trim())) c.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; });
}
let barFor = 0, barTotal = 1, barKey = '';
const OWN_AUDIO = ['freeze', 'copycat', 'sound'], SECRET = ['freeze'];
// The game whose ready screen (or sample round) is up, when music should play under it.
const introMusic = () => (host.intro && !host.intro.titling && !host.state && host.settings.music && sfx.on && !OWN_AUDIO.includes(host.intro.id) ? host.intro.id : '');   // Hot Potato's fuse is on show since 1 Dec
function timerBar() {
  const s = host.state, now = Date.now();
  const vbar = document.getElementById('vetobar'); if (vbar) vbar.style.display = s ? '' : 'none';
  vetoExtras();
  // Only timers the game itself shows on screen: a hidden fuse (Hot Potato, Freeze Dance) must stay hidden.
  const live = s && !host.paused && !openHold && s.phase !== 'over' && s.deadline > now && !SECRET.includes(host.gameId) && !!app.querySelector('.clock');
  tbar.hidden = !live;
  // Music runs under the whole game, not only while a clock is counting: a turn-based game (GOAT Toss) or a screen
  // without a timer used to fall silent. Night scenes keep their own sounds; a few games make their own music.
  const wantsBed = s && !host.paused && s.phase !== 'over' && host.settings.music && sfx.on && !OWN_AUDIO.includes(host.gameId) && !document.body.classList.contains('night');
  // One piece of music at a time: a game with its own theme keeps it on screens without a clock too (the sound trace,
  // 5 Dec, found the family bed starting on top of the theme on every reveal and vote screen).
  if (!s && introMusic()) return;   // the ready screen's music (see render)
  if (s?.phase === 'over') endMusic();
  // js/tunes.js: which tune, a new one as rounds go by, a livelier one for the last. A game may pick its own (`music`).
  const tune = (mode, push) => { stopBedOnly(); const own = game().music?.(s); gameMusic(host.gameId, s, own ? { pick: 'bed-think-' + own } : { mode, push, final: finalRound }); };
  if (!live) { barFor = 0; if (wantsBed && hasTheme(host.gameId)) tune(game().tense?.(s) ? 'intense' : 'calm', false); else if (wantsBed) { stopTheme(); startBed('think', THEME_OF[host.gameId] || 'night'); } else stopBed(); return; }
  // The bar glides: one straight run from where it is now to empty at the deadline, instead of a hop every second.
  // A new screen starts it full; a clock that was only moved (a pause, a twist being announced) carries on from
  // where it stood rather than jumping back to full.
  const left = s.deadline - now, key = host.gameId + '|' + s.phase + '|' + (s.n ?? '') + '|' + (s.round ?? '');
  if (s.deadline !== barFor) {
    const fresh = key !== barKey; barFor = s.deadline; barKey = key;
    barTotal = fresh ? Math.max(1000, left) : Math.max(barTotal, left);
    // Drawn as a scale, not a width, so the TV's graphics chip runs it on its own: a width change waits for the page's
    // busy moments (a redraw every second on a slow TV box) and stutters.
    const bar = tbar.firstChild; bar.style.transition = 'none'; bar.style.transform = `scaleX(${Math.min(1, left / barTotal)})`; void bar.offsetWidth;
    bar.style.transition = `transform ${Math.max(0, left)}ms linear`; bar.style.transform = 'scaleX(0)';
  }
  tbar.classList.toggle('hurry', left <= 10000);
  // A game can ask for the tense music for a moment of its own (Spin & Solve while someone is solving).
  const tense = !!game().tense?.(s);
  // A flagship game with its own theme plays that (calm → intense of the same tune); the others use the family beds.
  // The end of a clock no longer speeds the music up or swaps it for a faster piece (26 Dec, Tom: "I'm not sure I like the
  // sound of the music when it is sped up", on all the games): the alarm at ten seconds and the ticks say it. Only a
  // game's own tense moment changes the music.
  if (wantsBed && hasTheme(host.gameId)) tune(tense ? 'intense' : 'calm', false);
  else if (wantsBed) { stopTheme(); startBed(tense ? 'hurry' : 'think', THEME_OF[host.gameId] || 'night'); } else stopBed();
}
setInterval(timerBar, 1000);

// ---------- Twist of the night (Tom, 30 Nov; in the spirit of party games' event modes) ----------
// One per night (the TV's date), picked at random; the launcher shows it and can roll another, Settings can turn it off.
const NIGHT_TWISTS = { speed: ['⚡', 'Speed round', 'Every clock runs 30% faster'], bigheads: ['🎈', 'Giant heads', 'Everyone\'s character is huge'], hats: ['🎩', 'Hat night', 'Everyone gets a hat'], confetti: ['🎊', 'Confetti cannon', 'Every point fires confetti'] };   // a 'helium host' (faster, higher voice) was tried and dropped on 1 Dec: Tom found it too weird
function twistNow() {
  if (host.settings.nightTwist === false || (tq.has('local') && !tq.has('twist')) || DEMO) return null;
  const now = new Date(), d = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  if (host.twist?.d !== d || !NIGHT_TWISTS[host.twist.k]) { const ks = Object.keys(NIGHT_TWISTS); host.twist = { d, k: ks[Math.floor(Math.random() * ks.length)] }; }
  return host.twist.k;
}
document.body.classList.toggle('holiday', HOLIDAY);   // December snow (js/season.js)
document.body.classList.toggle('calm', !!host.settings.calm);   // Less motion (Settings → Screen)
const noTimerTag = Object.assign(document.createElement('div'), { id: 'notimer', textContent: 'No timers · Next moves on' }); document.body.append(noTimerTag);
setInterval(() => document.body.classList.toggle('noclock', !!host.state && clockHeld() && !host.paused), 500);
watchFrames();   // smooth mode on a TV that can't keep up (js/smooth.js)
// Frame-rate readout and log, on screens linked to an admin account only (js/fpsmeter.js; 9 Dec, Tom). ?fps shows the
// readout without recording. The link can arrive after the page opens, so look again now and then until it does.
// The clip test (js/cliplab.js, 14 Dec): rendered clips played one by one on admin-linked screens or with ?cliplab,
// counted in the frame-rate log under 'cliplab' and the clip's name.
let clipOn = null;
function clipLab() { stopBed(); import('./cliplab.js').then(m => m.runLab({ setWhere: id => { clipOn = id; }, onClose: () => { clipOn = null; render(); } })).catch(() => {}); }
if (tq.has('cliplab')) setTimeout(clipLab, 1500);
// The shoot-out test (js/kicklab.js, 23 Dec): Medal Rush's penalties as pictures and in live 3D, one after the other.
function kickLab() { stopBed(); import('./kicklab.js').then(m => m.runKickLab({ setWhere: id => { clipOn = id; }, onClose: () => { clipOn = null; render(); } })).catch(() => {}); }
if (tq.has('kicklab')) setTimeout(kickLab, 1500);
// The winner celebration sits over the game's last step; it gets a row of its own (Tom, 15 Dec: "how was the frame rate
// in the celebration part"), and so does the rendered winner clip when it plays.
{ const where = () => { if (clipOn) return ['cliplab', clipOn]; if (!host.state) return ['menu', String(host.screen || 'menu')]; const c = document.querySelector('.ceremony'); return [host.gameId, c ? (c.classList.contains('vidon') ? 'celebration clip' : 'celebration') : String(game()?.fpsStep?.(host.state) || host.state.phase || '?')]; };
  const tryMeter = () => { if (owned().admin) startMeter(where, true); else if (tq.has('fps')) startMeter(where, false); return startMeter.on; };
  if (!tryMeter()) { const iv = setInterval(() => { if (tryMeter()) clearInterval(iv); }, 10000); } }
function applyTwist() {
  const k = twistNow();
  document.body.classList.toggle('bigheads', k === 'bigheads');
  setVoiceRate(k === 'helium' ? 1.22 : 1);
}
function rerollTwist() { const ks = Object.keys(NIGHT_TWISTS).filter(k => k !== host.twist?.k); host.twist = { ...host.twist, k: ks[Math.floor(Math.random() * ks.length)] }; save(); applyTwist(); render(); if (sfx.on) play('twist'); }
const twistChip = () => { const k = twistNow(); if (!k) return ''; const [e, n, d] = NIGHT_TWISTS[k]; return `<button class="btn ghost small twistchip" data-host="retwist" title="${esc(d)}: press to roll another">${e} <b>${n}</b></button>`; };

// ---------- Party extras (Tom, 30 Nov: "Do all of these") ----------
// What each phone needs: a round win to celebrate, a streak, the comeback box, the prize machine, a victory pose.
function partyFor(pid) {
  const p = host.players.find(x => x.pid === pid), out = {};
  if (!p) return out;
  if (roundWins[pid]) out._win = roundWins[pid];
  if (revealHold?.pid === pid) out._revealHold = revealHold.q;
  if (revealHold || Date.now() < revealShown) out._revealWait = 1;
  if (host.teamFlash && Date.now() - host.teamFlash.id < 8000) out._teamFlash = host.teamFlash;
  if (host.sock === p.name && host.settings.sock !== false) out._sock = 1;
  if ((fire[p.name] || 0) >= 3) out._fire = fire[p.name];
  if (host.comeback?.pid === pid && !host.comeback.done && host.state?.phase !== 'over' && calmNow()) out._comeback = { leader: host.comeback.leaderName };
  if (prizeOpen && ticketsOf(p.name) >= TICKET_COST) out._crank = ticketsOf(p.name);
  if (badgeNews[pid]) out._badge = badgeNews[pid];
  if (!host.state) out._kid = !!p.kid;
  if (host.state) out._others = host.players.filter(x => x.pid !== pid).map(x => x.name).slice(0, 12);
  if (host.state?.phase === 'over' && places[pid]?.n === 1 && !places[pid].tie) out._pose = { poses: POSES, mine: p.pose || null };
  return out;
}
// A picture of the TV goes with each flag from a tester's screen (linked to an admin account), so Claude can see what
// the room saw. Drawn at half size from the page itself; the drawing library loads only on the first flag.
const needShot = () => (window.html2canvas ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'js/vendor/html2canvas-pro.min.js'; s.onload = res; s.onerror = rej; document.head.append(s); }));
async function flagShot(f) {
  try {
    await needShot();
    const k = Math.min(1, 960 / innerWidth);
    const c0 = await window.html2canvas(document.body, { scale: k, backgroundColor: '#14123a', logging: false, useCORS: true, x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, windowWidth: innerWidth, windowHeight: innerHeight, ignoreElements: el => el.classList?.contains('flagtoast'),
      // the drawing can't play animations: show everything in its settled state
      onclone: d => d.head.append(Object.assign(d.createElement('style'), { textContent: [...document.styleSheets].map(sh => { try { return [...sh.cssRules].map(r => r.cssText).join('\n'); } catch { return ''; } }).join('\n') + '\n*,*::before,*::after{animation:none!important;transition:none!important}' })) });   // the page's styles copied in, so a slow stylesheet can't leave the picture unstyled
    // The phone's own screen, when it sent one, goes to the right of the TV's, so one picture shows both.
    let c = c0;
    if (typeof f.phone === 'string' && f.phone.startsWith('data:image/jpeg;base64,')) {
      try {
        const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = f.phone; });
        const pw = Math.round(im.width * c0.height / im.height);
        c = Object.assign(document.createElement('canvas'), { width: c0.width + pw + 8, height: c0.height });
        const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.drawImage(c0, 0, 0); g.drawImage(im, c0.width + 8, 0, pw, c0.height);
      } catch {}
    }
    delete f.phone;
    let img = c.toDataURL('image/jpeg', 0.7);
    if (img.length > 690000) img = c.toDataURL('image/jpeg', 0.45);
    await fetch(PARTY_FN + '-testflags', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: PARTY_KEY }, body: JSON.stringify({ action: 'add', tv: tvId(), ...f, img }) });
  } catch (e) { console.warn('flag picture', e); }
}
function partyAct(pid, a) {
  const p = host.players.find(x => x.pid === pid);
  if (!p) return;
  if (a.type === '_talkready') return readyTap(pid);
  if (a.type === '_reveal') { if (revealHold?.pid === pid) releaseReveal(); return; }
  // 🚩 Flag this (Tom, 1 Dec): a tester marks a moment. The TV adds where the game was and saves it with the player
  // reports (admin page); no names are sent, only what they typed and the game's step.
  if (a.type === '_flag' && FLAG_ON()) {
    const st = host.state, tags = Array.isArray(a.tags) ? a.tags.filter(t => typeof t === 'string').slice(0, 4).map(t => t.slice(0, 20)) : [];
    const text = String(a.text || '').replace(/\s+/g, ' ').trim().slice(0, 380);
    const where = st ? `${st.phase}${st.round != null ? ' r' + st.round : ''}${typeof st.n === 'number' ? ' n' + st.n : st.i != null ? ' i' + st.i : ''}` : host.screen || 'menu';
    track('report', { label: `🚩 ${tags.length ? '[' + tags.join(', ') + '] ' : ''}${text}`.slice(0, 480), g: st ? host.gameId : undefined, page: ('flag ' + where).slice(0, 40) });
    if (owned().admin) flagShot({ game: st ? host.gameId : null, step: where, tags, note: text, phone: typeof a.shot === 'string' && a.shot.length < 120000 ? a.shot : null });
    flagLog.push({ at: new Date().toISOString(), game: host.gameId, where, tags, text }); try { store.set('pg-flags', flagLog.slice(-40)); } catch {}
    const t = document.createElement('div'); t.className = 'flagtoast'; t.textContent = '🚩 Flag saved'; document.body.append(t); setTimeout(() => t.remove(), 2200);
    return;
  }
  if (a.type === '_pose' && POSES.some(x => x[0] === a.k)) { p.pose = a.k; lastSent[pid] = null; save(); feel(p.name, 'happy', 2000, 'avpop'); repaintPose(); changed(); }
  else if (a.type === '_drawface' && typeof a.d === 'string' && DRAW_OK.test(a.d) && !host.state) { p.face = ['✏️', p.face?.[1] || '#232a5c', a.d]; lastSent[pid] = null; if (sfx.on) play('pop'); feel(p.name, 'happy', 1500); save(); changed(); }
  else if (a.type === '_photo' && PHOTOS_ON() && !host.state && typeof a.img === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(a.img) && a.img.length < 40000) { photos[pid] = a.img; p.face = ['📷', p.face?.[1] || '#232a5c', '', pid]; lastSent[pid] = null; if (sfx.on) play('pop'); feel(p.name, 'happy', 1500); save(); changed(); }
  else if (a.type === '_kid' && !host.state) { p.kid = !p.kid; lastSent[pid] = null; save(); changed(); }
  else if (a.type === '_comeback') takeComeback(pid, a.i | 0);
  else if (a.type === '_crank') crank(p);
}
function repaintPose() { document.querySelectorAll('[data-pose-of]').forEach(el => { el.className = el.className.replace(/ ?pose-\w+/g, '') + poseOf(el.dataset.poseOf); }); }

// Comeback box (in the spirit of a last-place mini-game): when the final round starts, the player alone in last
// place picks one of three boxes on their phone for 10, 20 or 30% of the leader's score. Once a game.
const COMEBACK_PCT = [10, 20, 30];
// The box opens only on a screen where nothing is at stake (a reveal, the scores, between rounds), never over a secret
// card or a turn against the clock (review 7 Dec: it covered Odd Hand Out's secret and Hot Potato's bomb turn).
const CALM_PHASE = /reveal|result|score|tally|recap|debrief|verdict|(round|hand|turn|duel)End|^(done|end)$/i;
const calmNow = () => !!host.state && CALM_PHASE.test(host.state.phase || '');
function offerComeback(tries = 0) {
  const s = host.state;
  if (!s || host.comeback || coopOn() || s.phase === 'over' || game().meta.teams || ['imposter'].includes(host.gameId) || SECRET.includes(host.gameId)) return;
  if (!calmNow()) { const g = host.gameId; if (tries < 90) setTimeout(() => { if (host.gameId === g) offerComeback(tries + 1); }, 2000); return; }
  const sc = s.scores;
  if (!sc || typeof sc !== 'object' || Array.isArray(sc)) return;
  const rows = host.players.filter(p => typeof sc[p.pid] === 'number').map(p => ({ p, v: sc[p.pid] })).sort((a, b) => a.v - b.v);
  if (rows.length < 3 || rows[0].v === rows[1].v || rows[rows.length - 1].v <= 0 || rows[0].p.bot) return;
  const lead = rows[rows.length - 1];
  host.comeback = { game: host.gameId + s.round, pid: rows[0].p.pid, name: rows[0].p.name, leaderName: lead.p.name, base: lead.v, boxes: [...COMEBACK_PCT].sort(() => Math.random() - 0.5), at: Date.now() };
  flag(`🎁 Comeback chance! <b>${esc(rows[0].p.name)}</b>, pick a box on your phone`);
  if (sfx.on) play('twist');
  lastSent[rows[0].p.pid] = null; sendViews();
  const shut = (n = 0) => { if (!host.comeback || host.comeback.done || host.comeback.pid !== rows[0].p.pid) return; if (!calmNow() && host.state?.phase !== 'over' && n < 6) return setTimeout(() => shut(n + 1), 8000); host.comeback.done = true; lastSent[rows[0].p.pid] = null; sendViews(); };
  setTimeout(shut, 25000);
}
function takeComeback(pid, i) {
  const c = host.comeback, s = host.state;
  if (!c || c.done || c.pid !== pid || !s?.scores || typeof s.scores[pid] !== 'number') return;
  c.done = true;
  const pct = c.boxes[Math.max(0, Math.min(2, i))], step = c.base >= 1000 ? 50 : 10, gain = Math.max(step, Math.round((c.base * pct) / 100 / step) * step);
  s.scores[pid] += gain;
  flag(`🎁 <b>${esc(c.name)}</b> opened the ${pct}% box: +${gain.toLocaleString()}!`);
  if (sfx.on) play('capsule');
  feel(c.name, 'happy', 3000, 'avpop');
  changed();
}
function flag(html) {
  document.querySelector('.leadflag')?.remove();
  const el = document.createElement('div'); el.className = 'leadflag partyflag'; el.innerHTML = html;
  document.body.append(el); setTimeout(() => el.remove(), 3800);
}

// The capsule machine: every game earns tickets (1 for playing, 1 more for a podium, 2 more for a win). Three tickets
// crank the machine for a prize hat, worn in every game after. Opened from the end screen or the launcher.
const TICKET_COST = 3;
let prizeOpen = null;
const ticketsOf = n => host.tally?.by?.[n]?.tickets || 0;
function openPrizes() {
  if (prizeOpen) return;
  prizeOpen = document.createElement('div'); prizeOpen.className = 'prizes';
  document.body.append(prizeOpen);
  drawPrizes(); lastSent = {}; sendViews();
  const key = e => { if (['Escape', 'Backspace', 'GoBack', 'BrowserBack'].includes(e.key) || e.keyCode === 4) { e.preventDefault(); e.stopImmediatePropagation(); closePrizes(); } };
  addEventListener('keydown', key, true); prizeOpen._key = key;
  prizeOpen._idle = setTimeout(closePrizes, 90000);
}
function closePrizes() { if (!prizeOpen) return; removeEventListener('keydown', prizeOpen._key, true); clearTimeout(prizeOpen._idle); prizeOpen.remove(); prizeOpen = null; lastSent = {}; sendViews(); }
function drawPrizes(won) {
  if (!prizeOpen) return;
  const rows = host.players.filter(p => !p.bot).map(p => `<div class="prow ${ticketsOf(p.name) >= TICKET_COST ? 'can' : ''}"><i class="${hatOf(p.name)}" style="--pc:${p.face?.[1] || '#232a5c'}">${faceHtml(p.face)}</i><b>${esc(p.name)}</b><span>🎟 ${ticketsOf(p.name)}</span></div>`).join('');
  prizeOpen.innerHTML = `<div class="pbox"><h2>🎁 Prize capsules</h2><p class="say">Three tickets for a capsule. Turn the handle on your phone!</p><div class="pmachine ${won ? 'spin' : ''}"><div class="pglobe">${PRIZE_HATS.slice(0, 9).map((h, i) => `<span style="left:${8 + ((i * 37) % 72)}%;top:${12 + ((i * 53) % 58)}%">${h}</span>`).join('')}</div><div class="pslot">${won ? `<div class="pcap"><em>${PRIZE_HATS[won.k]}</em><b>${esc(won.name)}</b><small>${esc(PRIZE_NAMES[won.k])}!</small></div>` : ''}</div></div><div class="prows">${rows}</div><p class="muted">Tickets: 1 for playing a game, 1 more for the podium, 2 more for a win. Press Back to close.</p></div>`;
}
function crank(p) {
  if (!prizeOpen || ticketsOf(p.name) < TICKET_COST) return;
  host.tally.by[p.name].tickets -= TICKET_COST;
  const have = host.prize?.[p.name], pool = PRIZE_HATS.map((_, i) => i).filter(i => i !== have), k = pool[Math.floor(Math.random() * pool.length)];
  (host.prize ||= {})[p.name] = k;
  const clip = momentClip('prize', `<div class="momprize"><i>${PRIZE_HATS[k]}</i><b>${PRIZE_NAMES[k]}</b><span>${esc(p.name)}</span></div>`);
  if (sfx.on) { play('crank'); setTimeout(() => play('capsule'), clip ? 1500 : 1300); setTimeout(() => play('cheer'), clip ? 2950 : 1500); }
  drawPrizes(); prizeOpen.querySelector('.pmachine')?.classList.add('spin');
  setTimeout(() => { drawPrizes({ name: p.name, k }); balloons(fxPlay); feel(p.name, 'happy', 3000, 'avpop'); }, 1300);
  clearTimeout(prizeOpen._idle); prizeOpen._idle = setTimeout(closePrizes, 90000);
  save(); lastSent = {}; sendViews();
}

// Rivalries (sports games' rivals): every pair of players who have finished 3+ games together, with who finished
// higher how often. Closest records first among the most-played.
function rivalries(t = store.get(TROPHY_KEY) || []) {
  const pairs = {};
  for (const x of t) { const r = x.r || []; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const [a, b] = [r[i], r[j]].sort(), k = a + '\u0000' + b, p = (pairs[k] ||= { a, b, wa: 0, wb: 0, n: 0 }); p.n++; if (r[i] === a) p.wa++; else p.wb++; } }
  return Object.values(pairs).filter(p => p.n >= 3).sort((x, y) => y.n - x.n || Math.abs(x.wa - x.wb) - Math.abs(y.wa - y.wb));
}
// At the start of a game: the best rivalry in the room gets announced (once a night per pair).
function announceRivalry() {
  const here = new Set(host.players.filter(p => !p.bot).map(p => p.name));
  const day = new Date().toDateString(); if (host.rivalSaid?.d !== day) host.rivalSaid = { d: day, list: [] };
  const r = rivalries().find(p => here.has(p.a) && here.has(p.b) && !host.rivalSaid.list.includes(p.a + '|' + p.b));
  if (!r) return;
  host.rivalSaid.list.push(r.a + '|' + r.b);
  const [lead, wl, trail, wt] = r.wa >= r.wb ? [r.a, r.wa, r.b, r.wb] : [r.b, r.wb, r.a, r.wa];
  setTimeout(() => flag(wl === wt ? `⚔️ Rivalry! <b>${esc(r.a)}</b> and <b>${esc(r.b)}</b> are tied ${wl}–${wt}` : `⚔️ Rematch! <b>${esc(lead)}</b> leads <b>${esc(trail)}</b> ${wl}–${wt}`), 5200);
}

// Badges (achievements), worked out from this TV's trophy log. New ones are announced when a game ends.
const BADGES = {
  first: ['🥇', 'First win'], hat: ['🎩', 'Hat trick'], ten: ['🔟', '10 games'], fifty: ['🏅', '50 games'], regular: ['📅', 'Regular'],
  allround: ['🎯', 'All-rounder'], moment: ['😂', 'Crowd favorite'], sport: ['💛', 'Good sport'], five: ['🏆', '5 wins'],
};
function badgesOf(t = store.get(TROPHY_KEY) || []) {
  const by = {}, get = n => (by[n] ||= { games: 0, wins: 0, nights: new Set(), gamesWon: new Set(), perNight: {}, moments: 0, lasts: 0 });
  for (const x of t) {
    for (const n of x.r || x.w) { const b = get(n); b.games++; b.nights.add(x.d); }
    for (const n of x.w) { const b = get(n); b.wins++; b.gamesWon.add(x.g); b.perNight[x.d] = (b.perNight[x.d] || 0) + 1; }
    if (x.m?.by) for (const n of String(x.m.by).split(' & ')) get(n).moments++;
    if (x.l) get(x.l).lasts++;
  }
  const out = {};
  for (const [n, b] of Object.entries(by)) out[n] = [b.wins >= 1 && 'first', b.wins >= 5 && 'five', Object.values(b.perNight).some(k => k >= 3) && 'hat', b.games >= 10 && 'ten', b.games >= 50 && 'fifty', b.nights.size >= 3 && 'regular', b.gamesWon.size >= 3 && 'allround', b.moments >= 1 && 'moment', b.lasts >= 3 && 'sport'].filter(Boolean);
  return out;
}
let badgeNews = {};
function newBadges(before) {
  const after = badgesOf();
  const fresh = Object.entries(after).flatMap(([n, ks]) => ks.filter(k => !(before[n] || []).includes(k)).map(k => [n, k])).filter(([n]) => host.players.some(p => p.name === n));
  fresh.forEach(([n, k], i) => setTimeout(() => { flag(`${BADGES[k][0]} <b>${esc(n)}</b> earned a badge: ${esc(BADGES[k][1])}!`); if (sfx.on) play('capsule'); }, 14000 + i * 4200));
  for (const [n, k] of fresh) { const p = host.players.find(x => x.name === n); if (p) badgeNews[p.pid] = { id: Date.now() + Math.random(), t: `${BADGES[k][0]} New badge: ${BADGES[k][1]}` }; }
}

// Off since 1 Dec (Tom: "I do not really like the board game map thing"). Kept here in case it comes back.
// The night board (Tom, 30 Nov; in the spirit of party board games): after the podium, from the second game on, every
// player's character hops along a winding path to tonight's points. First to the flag at the end wins the night's
// bragging rights; the path grows as the night goes on.
function nightBoard() {
  const t = host.tally; if (!t || document.querySelector('.nboard') || document.querySelector('.ceremony')) return;
  const ppl = host.players.filter(p => !p.bot || DEMO || tq.has('local')).map(p => ({ p, now: t.by[p.name]?.pts || 0, was: t.prev?.[p.name] ?? (t.by[p.name]?.pts || 0) }));
  if (!ppl.length) return;
  const goal = Math.max(15, Math.ceil((Math.max(...ppl.map(x => x.now)) + 4) / 5) * 5), N = goal + 1;
  // A snake path: rows of 8 spaces, alternating direction.
  const rows = N > 24 ? 4 : 3, COLS = Math.ceil(N / rows), pos = i => { const r = Math.floor(i / COLS), c = r % 2 ? COLS - 1 - (i % COLS) : i % COLS; return [6 + (c * 88) / Math.max(1, COLS - 1), 16 + (r * 68) / Math.max(1, rows - 1)]; };
  const line = Array.from({ length: N }, (_, i) => pos(i).join(',')).join(' ');
  const spaces = Array.from({ length: N }, (_, i) => { const [x, y] = pos(i); return `<i class="nsp ${i === goal ? 'goal' : i % 5 === 0 ? 'five' : ''}" style="left:${x}%;top:${y}%">${i === goal ? '🏁' : i % 5 === 0 && i ? i : ''}</i>`; }).join('');
  const el = document.createElement('div'); el.className = 'nboard';
  el.innerHTML = `<div class="nbin"><h2>Tonight's board <small>first to ${goal} takes the night</small></h2><div class="nbpath"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${line}" fill="none" stroke="#ffc83d55" stroke-width="1.2" vector-effect="non-scaling-stroke" style="stroke-width:10px" stroke-linejoin="round"/></svg>${spaces}${ppl.map((x, k) => { const [px, py] = pos(Math.min(goal, x.was)); return `<b class="ntok" data-n="${esc(x.p.name)}" style="left:${px}%;top:${py}%;--k:${k};--pc:${x.p.face?.[1] || '#232a5c'}"><i class="${hatOf(x.p.name)}">${faceHtml(x.p.face)}</i><small>${esc(x.p.name)}</small></b>`; }).join('')}</div><p class="muted">Press any button to continue</p></div>`;
  document.body.append(el);
  const toks = [...el.querySelectorAll('.ntok')];
  ppl.forEach((x, k) => { let at = Math.min(goal, x.was); const to = Math.min(goal, x.now); const hop = () => { if (!el.isConnected || at >= to) return; at++; const [px, py] = pos(at); toks[k].style.left = px + '%'; toks[k].style.top = py + '%'; toks[k].classList.remove('hop'); void toks[k].offsetWidth; toks[k].classList.add('hop'); if (sfx.on && k === 0) play('pop'); setTimeout(hop, 260); if (at === goal && sfx.on) { play('fanfare'); fireworks(fxPlay, 4); } }; setTimeout(hop, 900 + k * 120); });
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 400); removeEventListener('keydown', key, true); };
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); close(); };
  setTimeout(() => addEventListener('keydown', key, true), 500); el.onclick = close;
  setTimeout(close, 9000);
}

// Tonight's recap on the TV: the same reel the phones can save (js/clip.js nightScene), played full height.
async function playRecap() {
  if (!host.tally?.games.length || document.querySelector('.recap')) return;
  const { nightScene } = await import('./clip.js');
  const sc = nightScene({ ...nightCard(), kind: 'night' }, true), el = document.createElement('div'); el.className = 'recap';
  const c = Object.assign(document.createElement('canvas'), { width: 720, height: 1280 }); el.append(c); document.body.append(el);
  const x = c.getContext('2d'), t0 = performance.now(), said = new Set();
  if (sfx.on && host.settings.music) play('music-win');
  const close = () => { el.remove(); removeEventListener('keydown', key, true); };
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); close(); };
  setTimeout(() => addEventListener('keydown', key, true), 400); el.onclick = close;
  const step = () => { if (!el.isConnected) return; const t = (performance.now() - t0) / 1000; sc.sounds.forEach(([at, n], i) => { if (t >= at && !said.has(i)) { said.add(i); if (sfx.on) play(n); } }); sc.draw(x, Math.min(t, sc.len)); if (t < sc.len + 2) requestAnimationFrame(step); else close(); };
  requestAnimationFrame(step);
}

// The trophy shelf: kept on this TV across nights (not per room). Every finished game adds a line.
const TROPHY_KEY = 'pg-trophies';
function addTrophy(game, winners, moment, order = [], lastOf = () => null) {
  try {
    const t = store.get(TROPHY_KEY) || [];
    if (!winners.length && !moment && order.length < 2) return;
    const now = new Date(), day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;   // the TV's own date, not UTC
    const last = lastOf(); t.push({ d: day, g: game, w: winners.slice(0, 4), ...(order.length >= 2 ? { r: order.slice(0, 12) } : {}), ...(last ? { l: last } : {}), ...(moment ? { m: moment } : {}) });
    store.set(TROPHY_KEY, t.slice(-400));
  } catch {}
}
function openShelf() {
  const t = store.get(TROPHY_KEY) || [];
  const wins = {}; t.forEach(x => x.w.forEach(n => (wins[n] = (wins[n] || 0) + 1)));
  const top = Object.entries(wins).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const nights = {}; t.forEach(x => { const n = (nights[x.d] ||= {}); x.w.forEach(w => (n[w] = (n[w] || 0) + 1)); });
  const champs = Object.entries(nights).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 6).map(([d, by]) => { const b = Object.entries(by).sort((x, y) => y[1] - x[1])[0]; return b ? [d, b[0], b[1]] : null; }).filter(Boolean);
  const moms = t.filter(x => x.m).slice(-6).reverse();
  const rivals = rivalries(t).slice(0, 4), bad = badgesOf(t), people = Object.keys(bad).filter(n => bad[n].length).sort((a, b) => bad[b].length - bad[a].length).slice(0, 8);
  const fmt = d => { try { return new Date(d + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); } catch { return d; } };
  const el = document.createElement('div'); el.className = 'shelf';
  el.innerHTML = `<div class="sbox"><h2>🏆 Trophy shelf</h2>${t.length ? `<div class="scols"><div><h3>Most wins, all time</h3>${top.map(([n, k], i) => `<div class="trow"><em>${['🥇', '🥈', '🥉'][i] || i + 1}</em><b>${esc(n)}</b><span>${k} win${k === 1 ? '' : 's'}</span></div>`).join('')}</div><div><h3>Champions by night</h3>${champs.map(([d, n, k]) => `<div class="trow"><em>🏆</em><b>${esc(n)}</b><span>${fmt(d)} · ${k} win${k === 1 ? '' : 's'}</span></div>`).join('')}</div></div>${rivals.length ? `<h3>Rivalries</h3>${rivals.map(r => `<div class="trow"><em>⚔️</em><b>${esc(r.a)} vs ${esc(r.b)}</b><span>${r.wa}–${r.wb} in ${r.n} games</span></div>`).join('')}` : ''}${people.length ? `<h3>Badges</h3><div class="badgegrid">${people.map(n => `<div class="bperson"><b>${esc(n)}</b><span>${bad[n].map(k => `<i title="${esc(BADGES[k][1])}">${BADGES[k][0]} ${esc(BADGES[k][1])}</i>`).join('')}</span></div>`).join('')}</div>` : ''}${moms.length ? `<h3>Best moments</h3><div class="moments">${moms.map(x => `<div class="mom"><small>${esc(x.m.label)} · ${esc(x.g)} · ${fmt(x.d)}</small><b>${esc(x.m.text)}</b><span>${esc(x.m.by)}</span></div>`).join('')}</div>` : ''}` : '<p class="say">Nothing on the shelf yet. Finish a game and the winners land here.</p>'}<p class="muted">Kept on this TV. Press any button to close.</p></div>`;
  document.body.append(el);
  const close = () => { el.remove(); removeEventListener('keydown', key, true); };
  const key = e => { e.preventDefault(); e.stopImmediatePropagation(); close(); };
  setTimeout(() => { addEventListener('keydown', key, true); el.onclick = close; }, 300);
}

// Reveals the room should get to laugh at (Tom, 30 Nov): once a HOLD screen's clock runs out, the TV waits for the
// remote player to tap Next on their phone (or Next on the TV), and moves on by itself after HOLD_MS.
const HOLD_MS = 20000;
let holdKey = '', holdUntil = 0;
function holding() {
  const s = host.state, rp = remotePid();
  if (!s || !rp || !game().HOLD?.includes(s.phase) || (tq.has('local') && !tq.has('hold'))) return false;
  const key = [host.gameId, s.phase, s.round, s.n, s.deadline].join('|');
  if (key !== holdKey) { holdKey = key; holdUntil = Date.now() + HOLD_MS; lastSent = {}; sendViews(); holdBar(); }
  return Date.now() < holdUntil;
}
const holdOn = () => !!host.state && holdKey.startsWith(host.gameId + '|' + host.state.phase + '|') && Date.now() < holdUntil && host.state.deadline && Date.now() >= host.state.deadline;
function holdBar() {
  let b = document.getElementById('holdbar');
  if (!holdOn()) { b?.remove(); return; }
  const who = host.players.find(p => p.pid === remotePid())?.name || 'The remote';
  if (!b) { b = document.createElement('div'); b.id = 'holdbar'; document.body.append(b); }
  b.innerHTML = `▶ <b>${esc(who)}</b> taps <b>Next</b> on their phone when you're done laughing <span>${Math.max(0, Math.ceil((holdUntil - Date.now()) / 1000))}</span>`;
}
setInterval(holdBar, 1000);
// "Time's up" only when players were racing a clock: a game can list those phases (TIMESUP); otherwise skip phases
// that only show something (a reveal, reading a clue, scores), where the clock running out is just the show moving on.
// Screens that only show something even though their names don't say so (checked game by game, 30 Nov).
const QUIET_PHASES = { auction: ['sold', 'inspect'], bingo: ['calling', 'bingo'], blackjack: ['dealer'], cases: ['dealt', 'open', 'finale'], freeze: ['dance', 'freeze'],
  hearts: ['trick'], potato: ['boom', 'live', 'check'], spin: ['spinning', 'spin'], sound: ['play'], story: ['story'], letters: ['review'],
  topspot: ['sweep'], clock: ['run'], shake: ['go'], rps: ['throw'], thinice: ['jump'], bomb: ['brief', 'defuse'], werewolf: ['night', 'day', 'verdict'], midnight: ['night', 'morning', 'day'],
  mystery: ['act'], crowd: ['play', 'scramble'], grid: ['play'], copycat: ['input'], hunt: ['go', 'get', 'done'], bumpoff: ['go'], lob: ['site', 'go', 'best'], boat: ['go'], stunt: ['go'], groan: ['go'], flashlight: ['go'], getaway: ['go'] };
// "Still waiting on a few of you" only while people are answering, not while someone acts or gives clues.
const nudgeFits = () => !!host.state && host.state.phase !== 'turn' && timesUpFits(host.state.phase);
// The time left on the phones too (Tom, 1 Dec: carried over from Hue Knew? to every game where people are answering
// against a clock). Sent once per screen as a fixed number, so the phone's view doesn't change every second; each phone
// counts down from when it got it. Games that show their own clock on the phone are left alone.
const OWN_PHONE_CLOCK = ['shade', 'potato', 'straight', 'spin', 'freeze', 'shake', 'clock', 'copycat'];
// Quiet for "Time's up" (the game says its own ending) but still a race against the clock: the phones show the time.
const PHONE_CLOCK = { grid: ['play'], rps: ['throw'], thinice: ['jump'] };
const clockSeen = {};
function clockFor() {
  const s = host.state;
  if (!s?.deadline || clockHeld() || openHold || host.paused || OWN_PHONE_CLOCK.includes(host.gameId) || SECRET.includes(host.gameId) || !(timesUpFits(s.phase) || PHONE_CLOCK[host.gameId]?.includes(s.phase))) return {};
  const k = [host.gameId, s.phase, s.round ?? '', s.n ?? '', s.deadline].join('|');
  if (!(k in clockSeen)) { for (const x in clockSeen) delete clockSeen[x]; clockSeen[k] = Math.max(0, s.deadline - Date.now()); }
  return clockSeen[k] > 3000 ? { _tl: { k, ms: clockSeen[k] } } : {};
}
let fullClock = { k: '', at: 0 };   // the latest end this step's clock has had
// A game can play the Time's up clip on fewer of those phases (TIMESUP_CLIP) and keep the phone clock and nudges on all.
const timesUpFits = ph => game().TIMESUP ? game().TIMESUP.includes(ph) : !(QUIET_PHASES[host.gameId] || []).includes(ph) && !/reveal|read|show|score|result|intro|step|recap|end|wait|look/i.test(ph || '');

setInterval(() => {
  if (!host.state || host.paused || stand.el || openHold) return;   // paused, the standings are up, or the host is still explaining
  try { runBots(); } catch (e) { reportFault(e); }
  try { seatLate(); } catch (e) { reportFault(e); }
  const before = JSON.stringify(host.state), expired = host.state.deadline && Date.now() >= host.state.deadline && !SECRET.includes(host.gameId), wasPhase = host.state.phase;
  // A game that asks for the standings at this moment gets them when the clock runs out too, not only on Next.
  if (expired && game().standingsNow?.(host.state)) { const due = standingsDue(); if (due) return standings(due, () => { standPass = true; try { hostAction('next'); } finally { standPass = false; } }); }
  if (expired && holding()) return;   // a reveal waits for the remote's Next (or HOLD_MS)
  // Time ran out only if the clock got to its own end. A game may cut it short because everyone has answered (Nice Try's
  // Last Call), and then nobody was late: no alarm clock (Tom, 19 Dec).
  const ck = host.gameId + '|' + wasPhase, dl = host.state.deadline || 0;
  if (fullClock.k !== ck || dl > fullClock.at) fullClock = { k: ck, at: dl };
  const ranOut = expired && dl > fullClock.at - 400;
  try { game().tick(host.state, Date.now()); if (tickFails) { tickFails = 0; if (trouble?.kind === 'tick') { trouble = null; troubleBar(); } } }
  catch (e) { host.state = JSON.parse(before); reportFault(e); if (++tickFails > 1) gameFault(e, 'tick'); }   // back to how it stood, not half moved on
  if (JSON.stringify(host.state) !== before) { if (ranOut && host.state.phase !== wasPhase && host.state.phase !== 'over' && timesUpFits(wasPhase) && (!game().TIMESUP_CLIP || game().TIMESUP_CLIP.includes(wasPhase))) { banter('timesup', 0.5); momentClip('timesup', '', holdFor, undefined, 0, undefined, true); } return changed(); }
  stretch();
  // Some views change with time alone (e.g. an animation finishing): redraw only when the view itself changes.
  if (viewKeyNow() !== lastViewKey) render();
  sendViews();
  // Small countdowns inside a screen (data-until = when they end) tick in place, so the screen isn't redrawn for them.
  app.querySelectorAll('[data-until]').forEach(e => { const t = String(Math.max(0, Math.ceil((+e.dataset.until - Date.now()) / 1000))); if (e.textContent !== t) e.textContent = t; });
  if (host.state.deadline) burnTick(app, host.state.deadline - viewNow());   // points that count down with the clock
  if (host.state.deadline) {
    const clock = app.querySelector('.clock');
    const left = Math.max(0, Math.ceil((host.state.deadline - viewNow()) / 1000));
    // Running out (Tom, 10 Dec): an alarm at ten seconds, then a tick a second, louder for the last five. On every
    // timed answering step, whether or not the game draws a clock of its own.
    const timed = clock || timesUpFits(host.state.phase);
    if (timed && left === 10 && hurrySaid !== host.state.deadline && barTotal >= 20000) { hurrySaid = host.state.deadline; play('hurry'); }
    else if (timed && left > 0 && (left <= 10 || (clock && game().tense?.(host.state)))) play(left <= 5 ? 'tickhi' : 'tick');   // a tense moment ticks all the way down
    if (clock) {
      // In the game's own format: many games draw plain seconds ("38"); writing "0:38" over them made the clock, and the
      // box around it, change size every second (Tom, 10 Dec: Name Jar's box "did change size a bit").
      clock.textContent = /:/.test(clock.textContent) ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : String(left);
      clock.classList.toggle('hurry', left <= 10);
      // "Thirty seconds" once per clock, and only for a long clock (Tom, 3 Dec: Color Clash's turns kept getting it).
      if (left === 30 && barTotal >= 60000 && thirtySaid !== host.state.deadline) { thirtySaid = host.state.deadline; say(hostLine('thirty')); }
      if (left === 5) app.querySelectorAll('.stage > .scores .srow.swait [data-who]').forEach(i => feel(i.dataset.who, 'wow', 4500));   // still not in with five seconds to go: panic
      if (left === 14 && nudgeFits() && barTotal >= 40000) banter('waiting', 0.35);
      if (left === 50 && nudgeFits() && barTotal >= 80000) banter('waiting', 0.5);   // a long writing time gets a nudge in the middle too
    }
  }
}, 1000);

try { speechSynthesis.addEventListener('voiceschanged', () => { if (!host.state) render(); }); } catch {}

if (host.state) lastPhase = host.state.phase + host.state.round;
// What this TV owns: asked once at start, again whenever the menu is opened, and every few seconds on the unlock screen.
let unlockTimer = 0;
function watchUnlock() {
  if (unlockTimer) return;
  unlockTimer = setInterval(async () => {
    if (!(host.screen === 'gather' && !host.state && locked(host.gameId))) { clearInterval(unlockTimer); unlockTimer = 0; return; }
    await refreshOwn();
    if (!locked(host.gameId)) { clearInterval(unlockTimer); unlockTimer = 0; if (sfx.on) play('fanfare'); render(); }
  }, 4000);
}
if (SHOP) refreshOwn().then(() => { if (!host.state) render(); });
// The logo intro: once per sitting, when the screen first opens on the menu. The couch drops in and tips, the name
// lands, confetti pops, the tagline settles in; about four seconds once loaded. A button skips it after the name lands. No voice: the sound is one recorded sting (audio/sfx/logo.mp3) and it
// stays silent until that exists or when sound effects are off.
function logoIntro() {
  const qs = new URLSearchParams(location.search);
  let seen = false; try { seen = !!sessionStorage.getItem('cc-intro'); sessionStorage.setItem('cc-intro', '1'); } catch {}
  if (seen || host.state || host.intro || qs.has('demo') || qs.has('nointro') || document.body.classList.contains('demo')) return;
  const el = document.createElement('div'); el.className = 'logointro'; el.setAttribute('aria-hidden', 'true');
  // The 3D version (14 Dec, on trial): a clip rendered ahead of time in Blender (tools/sting/), so the TV only plays a
  // video, no live 3D. Admin-linked screens and ?sting only until Tom approves it. If the clip isn't ready to play
  // within the same 2.5 s wait, or fails, the drawn version below runs instead.
  if ((owned().admin || qs.has('sting') || lookOut()) && !qs.has('nosting') && !matchMedia('(prefers-reduced-motion: reduce)').matches) return logoSting(el, qs);
  logoDrawn(el);
}
function logoDrawn(el) {
  const bits = Array.from({ length: 34 }, (_, i) => `<i style="--x:${(Math.random() * 2 - 1).toFixed(2)};--y:${(-0.3 - Math.random()).toFixed(2)};--r:${Math.round(Math.random() * 720 - 360)}deg;--d:${(Math.random() * 0.25).toFixed(2)}s;--c:${['#FF5A4E', '#FFC83D', '#2ED3B7', '#FFF4E0'][i % 4]}"></i>`).join('');
  el.innerHTML = `<div class="lis"><img class="licouch" src="art/couch.svg" alt=""><div class="liname"><b>Couch</b><b class="g">Commotion</b></div><div class="litag">Dignity optional.</div><div class="liconf">${bits}</div></div>`;
  document.body.append(el);
  let snd = null, done = false, started = 0;
  const sound = () => { if (snd || !sfx.on) return; try { snd = new Audio(AUDIO + 'sfx/logo.mp3'); snd.volume = 0.8; snd.play().catch(() => { snd = null; }); } catch { snd = null; } };
  const end = () => { if (done) return; done = true; el.classList.add('out'); removeEventListener('keydown', skip, true); removeEventListener('pointerdown', skip, true); setTimeout(() => el.remove(), 500); };
  // The animation waits (on the dark backdrop) until the couch picture and the title font are in, so a slow first
  // launch on a TV doesn't spend the intro on an empty screen. Never more than 2.5 s of waiting.
  const go = () => { if (started || done) return; started = Date.now(); el.classList.add('go'); sound(); setTimeout(end, 4300); };
  const img = el.querySelector('.licouch');
  Promise.race([
    Promise.all([img.complete ? 0 : new Promise(r => { img.onload = img.onerror = r; }), document.fonts?.load ? document.fonts.load('900 80px Rubik').catch(() => {}) : 0]),
    new Promise(r => setTimeout(r, 2500)),
  ]).then(go);
  // The first press only starts the sound where the browser was holding it back; once the name has landed, a press skips.
  const skip = e => { if (!started || Date.now() - started < 1700) return sound(); if (snd) { try { snd.pause(); } catch {} } e.stopPropagation(); e.preventDefault(); end(); };
  addEventListener('keydown', skip, true); addEventListener('pointerdown', skip, true);
}
// A transparent poster: without one, Android TV's WebView shows a big grey play button until the first frame is in
// (Tom's onn box, 14 Dec).
const NO_POSTER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function logoSting(el, qs) {
  el.innerHTML = `<video class="lisvid" muted playsinline autoplay preload="auto" poster="${NO_POSTER}" src="art/intro/sting.mp4?v=1"></video>`;
  document.body.append(el);
  const v = el.querySelector('video');
  let snd = null, done = false, started = 0, fell = false;
  // The sound is made for this clip (audio/sfx/logo-sting.mp3: whoosh as the couch falls, a thump as it lands, two
  // bounces, a hit as each word lands, the confetti pop, a short brass button). It is decoded while the video loads
  // and started at the video's own position once frames move, so it lines up even when the box is slow.
  const SND = AUDIO + 'sfx/logo-sting.mp3?v=1', buf = sfx.on ? loadClip(SND) : null;
  let tag = null;
  const sound = () => {
    if (snd || done || !sfx.on || !started) return;
    snd = 'wait';
    Promise.resolve(buf).then(b => {
      if (done) return;
      const at = v.currentTime || 0;
      const stop = b && engineOn() ? playClipAt(b, at, 0.8) : null;
      if (stop) { snd = { pause: stop }; return; }
      // No sound engine (a browser before the first press): an audio player, put at the same spot.
      try { tag = new Audio(SND); tag.volume = 0.8; tag.currentTime = at; snd = tag; tag.play().catch(() => { snd = null; }); } catch { snd = null; }
    });
  };
  // The lobby music waits until the sting is over (it used to start under it and cover it).
  document.body.classList.add('logohold'); stopLoop('music-lobby');
  const release = () => { if (!document.body.classList.contains('logohold')) return; document.body.classList.remove('logohold'); if (!host.state && !host.intro && host.settings.music && sfx.on) startLoop('music-lobby'); };
  const off = () => { removeEventListener('keydown', skip, true); removeEventListener('pointerdown', skip, true); release(); };
  const end = () => { if (done) return; done = true; off(); el.classList.add('out'); setTimeout(() => { freeVideo(v); el.remove(); }, 500); };
  const fallBack = why => { if (started || done || fell) return; fell = true; off(); note('drawn: ' + why); try { v.pause(); v.removeAttribute('src'); v.load(); } catch {} el.innerHTML = ''; el.remove(); logoDrawn(el); };
  // Start playing straight away instead of waiting for the box to say it has the whole clip: on the onn box that
  // signal hadn't come within 2.5 s at launch, so the drawn intro ran every time. The clip's first moments are the
  // empty backdrop, so starting early costs nothing. The video stays hidden until frames actually move.
  // How each opening went, for the admin page's clip table (admin-linked screens only; no names): 'intro' with
  // played or fell back, and how long the box took to start the clip.
  const t0 = performance.now(), note = how => { if (owned().admin) try { track('cliplab', { page: 'intro', label: how, n: Math.round(performance.now() - t0), d: { m: model() } }); } catch {} };
  v.addEventListener('playing', () => {
    if (started || done || fell) return;
    started = Date.now(); el.classList.add('go'); note('played');
    // 'playing' can come before the first frame actually moves on Android TV: start the sound when the clock does.
    const t = performance.now(), moving = () => { if (done) return; if (v.currentTime > 0 || performance.now() - t > 1500) sound(); else requestAnimationFrame(moving); };
    moving();
    v.onended = () => setTimeout(end, 250);
    setTimeout(end, 5000);   // never longer than this, whatever the video does
  }, { once: true });
  v.addEventListener('error', () => fallBack('error'), { once: true });
  // A cold start of the TV app (17 Dec, Tom: "sometimes the rendered one, sometimes the old one"): the box runs at 2-3
  // fps while the app boots and its first video decoder takes a while, so the clip sometimes missed the old 3 s
  // limit and the drawn intro ran; once warm the same clip starts in 0.3 s. Wait on the dark backdrop up to 9 s, and
  // retry play() once a second, since a WebView still booting can refuse or ignore the first call.
  const tryPlay = () => { if (started || done || fell) return; const p = v.play(); if (p?.catch) p.catch(() => {}); };
  tryPlay();
  const retry = setInterval(() => { if (started || done || fell) clearInterval(retry); else tryPlay(); }, 1000);
  setTimeout(() => { clearInterval(retry); if (!started) fallBack(v.readyState < 2 ? 'not loaded' : 'would not start'); }, 9000);
  // Before the name lands a press only lets a browser start the sound (at the clip's current spot); after, it skips.
  const skip = e => { if (!started || Date.now() - started < 1700) { if (snd === null) setTimeout(sound, 50); return; } if (snd?.pause) { try { snd.pause(); } catch {} } e.stopPropagation(); e.preventDefault(); end(); };
  addEventListener('keydown', skip, true); addEventListener('pointerdown', skip, true);
}
if (owned().admin) markTeam();
watchErrors('tv', () => (host.state ? host.gameId : null));   // before the first drawing, so a crash while starting is reported
if (host.state) { try { game().tvView(host.state, Date.now()); for (const p of host.players) game().phoneView(host.state, p.pid, Date.now()); } catch (e) { dropGame(e); } }
logoIntro();
// When sound becomes allowed (straight away in the TV app, at the first press in a browser), start whatever music the
// screen wants right then, without waiting for the next redraw.
onAudioReady(() => { try { render(); } catch (e) { console.error(e); } });   // never stops the start-up below; connect() draws again
// Counts and switches for the admin page (js/track.js): this screen opened, uncaught errors, games turned off.
freshMod.then(m => track('tv_open', { label: m.runningLabel() })).catch(() => track('tv_open')); flags(() => { if (!host.state) render(); });
// While a paid game runs here, tell the server once a minute, so it can count how many of the account's screens are
// playing at the same moment.
if (SHOP) setInterval(() => { if (host.state && host.state.phase !== 'over' && isPaid(host.gameId)) refreshOwn(true); }, 60000);

// An access code (given to app-store reviewers, or for a demo) opens every game on this screen without an account.
function codeSheet() {
  document.querySelector('.linksheet')?.remove();
  const el = document.createElement('div'); el.className = 'linksheet';
  el.innerHTML = `<form class="panel linkbox codebox"><h2>Enter an access code</h2><p class="lead">If you were given a code for this screen, type it here.</p><input id="codein" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" aria-label="Access code"><p class="muted small" id="codemsg" role="status"></p><div class="row"><button class="btn" type="submit">Use code</button><button class="btn ghost" type="button" data-linkclose>Close</button></div></form>`;
  document.body.append(el);
  const close = () => el.remove(), inp = el.querySelector('#codein'), msg = el.querySelector('#codemsg');
  el.querySelector('[data-linkclose]').onclick = close; inp.focus();
  el.querySelector('form').onsubmit = async e => {
    e.preventDefault(); if (!inp.value.trim()) return; msg.textContent = 'Checking…';
    const r = await useCode(inp.value.trim());
    if (r.error) { msg.textContent = r.error; inp.focus(); return; }
    close(); if (sfx.on) play('fanfare'); render();
  };
}
// "Already bought? Link this TV": the same code a locked game shows, offered up front on the launcher.
let linkTimer = 0;
function linkSheet() {
  document.querySelector('.linksheet')?.remove();
  const el = document.createElement('div'); el.className = 'linksheet';
  el.innerHTML = `<div class="panel linkbox"><h2>Link this screen to your account</h2><div class="qr">${qr(accountUrl())}</div><p class="lead">Scan with your phone and sign in with ${IN_APP ? 'your account email' : 'the email you bought with'}. This screen unlocks by itself a few seconds later.</p><p class="muted small">${IN_APP ? 'Nothing to type here.' : 'Nothing to type here. Not bought yet? The same page lets you buy or use a gift code.'}</p><button class="btn" data-linkclose>Close</button></div>`;
  document.body.append(el);
  const close = () => { el.remove(); clearInterval(linkTimer); linkTimer = 0; };
  el.querySelector('[data-linkclose]').onclick = close; el.querySelector('[data-linkclose]').focus();
  clearInterval(linkTimer);
  linkTimer = setInterval(async () => { if (!el.isConnected) return close(); await refreshOwn(); if (owned().linked) { close(); if (sfx.on) play('fanfare'); render(); } }, 4000);
}

// The TV app's Back button asks this first. True means "handled": we stepped back a screen. During a game, and on the
// menu, it answers false and the app shows its own "press Back again to leave".
window.partyBack = () => {
  const ls = document.querySelector('.linksheet [data-linkclose]'); if (ls) { ls.click(); return true; }
  if (vetoOpen) { hostAction('veto'); return true; }
  if (!host.state && !host.intro && host.screen && host.screen !== 'menu') { hostAction('menu'); return true; }
  // In a game, Back is the way out: the first press asks ("Press Back again to end"), a second within four seconds ends it.
  if (host.state) { hostAction('endgame'); return true; }
  if (host.intro) { hostAction('lobby'); return true; }
  return false;
};
// A keyboard's Escape (a laptop, a TV's own browser) steps back a screen the same way, outside a game.
addEventListener('keydown', e => { if (e.key !== 'Escape' || host.state || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return; if (window.partyBack()) e.preventDefault(); });

// TV boxes and smart TVs have weak graphics chips. On them the page drops its most expensive effects (blurs, soft
// shadows on moving pieces, the drifting background shapes); the games look the same otherwise.
if (/PartyNightTV|Android TV|GoogleTV|AFT[A-Z]|BRAVIA|SmartTV|SMART-TV|Tizen|Web0S|webOS|Roku|CrKey/i.test(navigator.userAgent) || tq.has('lite')) document.body.classList.add('lite');

connect();

// Demo mode for the website: bots play one game on a loop, with no host. See DEMO in ui.js.
if (DEMO && GAMES[DEMO]) {
  document.body.classList.add('demo');
  Object.assign(host, { gameId: DEMO, screen: 'gather', players: [] });
  Object.assign(host.settings, { howto: false, music: false });
  const m = GAMES[DEMO].meta, n = Math.max(m.min, Math.min(m.max, 6, (+String(m.best || '').match(/\d+/)?.[0] || 4) + 1));
  for (let i = 0; i < n; i++) hostAction('addbot');
  setTimeout(() => hostAction('start'), 500);
  let key = '', since = Date.now();
  setInterval(() => {
    const s = host.state, now = Date.now();
    if (!s) return;
    const k = s.phase + '|' + s.round + '|' + (s.eventId || '') + '|' + (s.deadline || 0);
    if (k !== key) { key = k; since = now; return; }
    if (s.phase === 'over') { if (now - since > 9000) { since = now; hostAction('again'); } return; }
    // A screen that waits for the host (a Ready button, a new turn) is moved on after a short read.
    const waiting = app.querySelector('.stage [data-host=next]') && !(s.deadline > now);
    if ((waiting && now - since > 7000) || now - since > 14000) { since = now; hostAction('next'); }   // long talks and timers are cut short
  }, 1000);
}

// A quiet lobby gets an occasional nudge from the host.
setInterval(() => { const now = Date.now(); if (!host.state && host.players.length && now - lastInput > 90000 && now - lastIdle > 240000) { lastIdle = now; banter('lobby'); } }, 20000);

// The ready screen waits for the room (Tom, 20 Dec). Only a planned night of games moves on by itself, after 75 seconds;
// a screen left alone for ten minutes goes back to the join screen, so the screensaver can run.
setInterval(() => { if (!introOpen()) return; const t = Date.now() - host.intro.at; if (host.night && t > 75000) startGame(); else if (t > 600000) hostAction('lobby'); }, 3000);

// Settings → Version: whether this screen runs the newest version, and a button that loads it (keeps the room, the
// linked account and everything else saved on the TV). 22 Dec.
function verNote() {
  if (verState.checking) return 'Loading the newest version…';
  if (verState.err) return "Couldn't check just now";
  const when = verState.at ? new Date(verState.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
  if (verState.same === true) return `Newest version${when ? ' (from ' + when + ')' : ''}`;
  if (verState.same === false) return `A newer version is ready${when ? ' (from ' + when + ')' : ''}. Press to load it`;
  return verState.done ? 'Press to load the newest version' : 'Checking…';
}
function checkVersion() {
  verState = { pending: true };
  freshMod.then(m => m.newest()).then(v => { verState = { at: v.at, same: v.known ? v.same : undefined, done: true }; }).catch(() => { verState = { err: true }; }).finally(() => { if (host.screen === 'settings' && !host.state) render(); });
}
// Back after time away (Tom, 20 Dec: he pressed Home or turned the TV off at a game's end screen, came back hours later
// and it was still on that end screen, on the old version). The TV app stops the page's timers while it is in the
// background, and a TV that sleeps stops them too, so time away is measured from the clock when the page wakes up.
// Away 15 minutes from anywhere but a game in progress, or an hour from a game in progress: back to the menu, the
// logo intro once more, and a fresh copy of the newest version, as if the app had just been opened. The room code and
// the players stay. A short break mid-game (a snack, a phone call) changes nothing.
const AWAY_IDLE = 15 * 60e3, AWAY_GAME = 60 * 60e3;
let awayAt = document.hidden ? Date.now() : 0, tickAt = Date.now(), homing = false;
const playing = () => !!host.state && host.state.phase !== 'over';
function goneFor() { const t = awayAt || tickAt; return Date.now() - t; }
function homeAgain() {
  if (homing || DEMO) return; homing = true;
  if (host.state) putAway();
  Object.assign(host, { intro: null, night: null, queue: [], screen: 'menu', paused: 0 });
  save();
  try { sessionStorage.removeItem('cc-intro'); } catch {}
  freshMod.then(m => m.freshReload()).catch(() => location.reload());
}
function cameBack() {
  const gone = goneFor(); awayAt = 0; tickAt = Date.now();
  if (gone >= (playing() ? AWAY_GAME : AWAY_IDLE)) homeAgain();
}
const wentAway = () => { if (!awayAt) awayAt = Date.now(); };
// Opened again after the app was closed (or the TV box restarted it) while it sat on a game: the same rule, by the
// time of the last save.
if (!DEMO && host.at && (host.state || host.intro || (host.screen && host.screen !== 'menu')) && Date.now() - host.at >= (playing() ? AWAY_GAME : AWAY_IDLE)) {
  if (host.state) putAway();
  Object.assign(host, { intro: null, night: null, queue: [], screen: 'menu', paused: 0 });
  save(); render();
}
document.addEventListener('visibilitychange', () => (document.hidden ? wentAway() : cameBack()));
{ const hush = window.partyHush; if (hush) window.partyHush = on => { if (on) wentAway(); else cameBack(); return hush(on); }; }
// Timers that stopped without a word (a TV box asleep with the page still "showing"): a long gap between ticks.
setInterval(() => { if (document.hidden || awayAt) return; if (Date.now() - tickAt > AWAY_IDLE) cameBack(); else tickAt = Date.now(); }, 15000);
// Left on, with nobody touching it: a finished game's end screen goes back to the menu after 15 minutes with no remote
// press and no phone moving the game on, so the menu's own update check can run and the next person finds the menu.
setInterval(() => {
  const s = host.state;
  if (!s || s.phase !== 'over' || document.querySelector('.ceremony') || document.hidden) return;
  const now = Date.now();
  if (now - lastTouch > AWAY_IDLE && now - (host.at || 0) > AWAY_IDLE) { host.queue = []; host.night = null; hostAction('lobby'); }
}, 30000);

// A tablet or phone standing in for the TV: keep its screen on, where the browser allows it (TVs never sleep mid-app).
let wake = null;
async function stayAwake() { try { if (!wake && 'wakeLock' in navigator && document.visibilityState === 'visible') { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => (wake = null)); } } catch { wake = null; } }
stayAwake(); document.addEventListener('visibilitychange', stayAwake); addEventListener('pointerdown', stayAwake);

// Tonight's standings across games, in the bar at the top of the menu: 3 points for a win, 2 for second, 1 for third.
// It scrolls like a ticker only when it is too long to fit.
addEventListener('resize', () => nightLine());
function nightLine() {
  const el = document.getElementById('nightline'); if (!el) return;
  // Off (Tom, 5 Dec: the launcher was busy; tonight's standings already show after every game and in Settings → Tonight's awards).
  el.hidden = true; el.dataset.key = ''; return;
  // Start just after the logo, whatever its width (it overlapped "Commotion" on some screens).
  const place = () => { const logo = document.querySelector('.scene .title'), r = logo?.getBoundingClientRect(); if (r?.width) el.style.left = Math.round(r.right + 16) + 'px'; };
  place(); requestAnimationFrame(place); setTimeout(place, 600);   // the logo may not be laid out yet (2 Dec: the bar sat on top of it)
  // ...and stop short of the room pill on the right (Tom, 1 Dec: it ran under "Room · connected").
  if (statusEl?.isConnected) { const r = statusEl.getBoundingClientRect(); if (r.width) el.style.right = Math.round(innerWidth - r.left + 12) + 'px'; }
  const t = host.tally, rows = t?.games.length ? Object.entries(t.by).filter(e => e[1].pts).sort((a, b) => b[1].pts - a[1].pts || b[1].wins - a[1].wins) : [];
  if (host.state || host.intro || !rows.length) { el.hidden = true; el.dataset.key = ''; return; }
  const last = t.games[t.games.length - 1], medals = ['🥇', '🥈', '🥉'];
  const html = `<b>Tonight</b>${rows.map(([n, r], i) => `<span>${medals[i] || ''} ${esc(n)} <em>${r.pts}</em>${r.wins ? `<small>${r.wins} win${r.wins === 1 ? '' : 's'}</small>` : ''}</span>`).join('')}<span class="nlast">${t.games.length} game${t.games.length === 1 ? '' : 's'} · last: ${esc(last.game)}${last.winners.length ? `, won by ${esc(last.winners.join(' & '))}` : ''}</span>`;
  el.hidden = false;
  if (el.dataset.key === html) return;
  el.dataset.key = html; el.classList.remove('roll'); el.innerHTML = `<div class="nlrun">${html}</div>`;
  const run = el.firstChild;
  // measured a frame later, once the menu's layout is in place
  requestAnimationFrame(() => { if (el.dataset.key === html && el.clientWidth && run.offsetWidth > el.clientWidth + 4) { run.innerHTML = html + html; el.classList.add('roll'); run.style.animationDuration = Math.max(18, run.offsetWidth / 90) + 's'; } });
}

// A room nobody is using starts over. With no game on and no real phone heard from for six hours (a TV left on
// overnight, or a room holding only test bots), the page reloads into a new room: new code, empty seats, same
// settings and tallies of games played. A game in progress is never interrupted.
let lastHuman = Date.now();
// Screensaver (16 Dec, on trial with the moment clips): on the menu or in the lobby, with no game on and nobody
// pressing anything or using a phone for 5 minutes (?saver=<seconds> to try it sooner), the rendered couch drifts
// in a loop. Any press, tap or phone message ends it, and the press does nothing else.
let saver = null, lastPress = Date.now();
const SAVER_MS = (+tq.get('saver') || 300) * 1000;
addEventListener('keydown', e => { lastPress = Date.now(); if (saver) { e.preventDefault(); e.stopImmediatePropagation(); endSaver(); } }, true);
addEventListener('pointerdown', () => { lastPress = Date.now(); if (saver) endSaver(); }, true);
function endSaver() { if (!saver) return; const el = saver; saver = null; lounge?.play().catch(() => {}); el.classList.remove('on'); setTimeout(() => { freeVideo(el.querySelector('video')); el.remove(); }, 350); }
setInterval(() => {
  if (saver) { if (host.state || host.intro || Date.now() - lastHuman < 2000) endSaver(); return; }
  if (!clipsOn() || host.state || host.intro || momEl || document.querySelector('.cliplab, .ceremony, .logointro') || Date.now() - Math.max(lastPress, lastHuman) < SAVER_MS) return;
  const el = document.createElement('div');
  el.className = 'momclip saver';
  el.innerHTML = `<div class="momframe"><video poster="${NO_POSTER}" muted playsinline loop preload="auto" src="art/clips/screensaver.mp4?v=1"></video><div class="momlive"><span>Press OK to play</span></div></div>`;
  document.body.append(el); saver = el; lounge?.pause();   // one video at a time
  const v = el.querySelector('video');
  v.addEventListener('canplay', () => v.play().then(() => el.classList.add('on'), endSaver), { once: true });
  v.addEventListener('error', endSaver, { once: true });
}, 1000);
const IDLE_MS = (+tq.get('idle') || 6 * 3600) * 1000;
setInterval(() => {
  if (host.state || host.intro || Date.now() - lastHuman < IDLE_MS) return;
  try { store.set('pg-host', { ...host, at: 1 }); } catch {}
  location.reload();
}, 60000);
