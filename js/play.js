// Phone controller page: joins a room, shows whatever the TV sends for this player.
import { nowDo } from './nowdo.js';
import { boxV } from './boxv.js';
import { known, info, loaded, load } from './games/lazy.js';
import { track, watchErrors, teamRoom } from './track.js';
import { NO_TV } from './games/notv.js';
import { openRoom } from './net.js';
import { TICKETS } from './config.js';
import { phoneLine } from './lanes.js';
import { esc, burnTick, store as localStore, uid, cleanCode, drawScene, wirePeeks } from './ui.js';
import { buzz, toApp } from './sfx.js';
import { avatarUrl } from './avatars.js';
import { reactPic } from './reactions.js';
import { newKeys, cleanPub, samePub, sharedKey, seal, unseal } from './secure.js';
import { cleanName, isRude, funName, MAX_NAME } from './names.js';
import { inviteCard } from './invite.js';
import { twoBig } from './pick2.js';
window.__ccUp = true;   // the code linked and started (the page's reload-once guard checks this)

const app = document.getElementById('app');
const statusEl = document.getElementById('status');
drawScene(document.getElementById('sky'));

const params = new URLSearchParams(location.search);
// In ?local test mode several "phones" are tabs of one browser, so each tab keeps its own details.
const tabStore = {
  get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { sessionStorage.removeItem(k); } catch {} },
};
const store = params.has('local') || params.has('tab') ? tabStore : localStore;   // ?tab: on the live site too, each browser tab is its own player (for testing)
let code = cleanCode(params.get('code') || store.get('pg-code'));
let name = store.get('pg-name') || '';
// The App Store iPhone app is a controller only: it asks for the code and the name on a start screen of its own, hands
// them over here, and takes over again when the player leaves. No join form, no hosting on the phone. (iosapp/App.js)
const ccApp = window.ccApp?.controller && window.ReactNativeWebView ? window.ccApp : null;
let appNote = '';
if (ccApp) {
  const n = cleanName(ccApp.name), rude = !!n && isRude(n);
  if (n && !rude) { name = n; store.set('pg-name', n); }
  else { name = ''; appNote = rude ? 'Let\'s keep it family-friendly. Try another name.' : 'Add a name with at least one letter or number.'; }
}
let appRoom = '';   // the room the app was last told about, for its "Back to room" button
let pid = null;
let room = null;
let lastView = '', autoV = null, autoG = null, autoT = 0;   // autoV/G/T: ?autoplay test phones
window.__view = () => lastN;   // tests: the number of the last screen this phone got
// Phones pick up a new version by themselves too, between games: on the join screen, in the lobby or after a game,
// never while someone is typing. Checked every few minutes and when the phone comes back to the app. A reloaded
// phone rejoins its room by itself.
import('./fresh.js').then(m => m.watchFresh(() => { const ph = (() => { try { return JSON.parse(lastView || '{}').phase; } catch { return ''; } })(); return !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) && (!lastView || ph === 'lobby' || ph === 'over'); })).catch(() => {});
let heard = 0;
let hello = null;
let myFace = null;

// The host is still explaining: the card says so, and its controls wait.
function listenMark(wrap) {
  wrap.classList.add('listening');
  if (!wrap.querySelector('.listenbar')) wrap.insertAdjacentHTML('afterbegin', '<p class="listenbar">🎙 Listen to the host…<span class="lbmore"> you can play when he’s done.</span></p>');
  wrap.querySelectorAll('button, input, select').forEach(b => (b.disabled = true));
  // A game that fills its card a moment later (Map Dart loads its map first) wipes the notice: put it back.
  if (!wrap._listenWatch) { wrap._listenWatch = new MutationObserver(() => { if (wrap.classList.contains('listening') && !wrap.querySelector('.listenbar')) listenMark(wrap); }); wrap._listenWatch.observe(wrap, { childList: true }); }
}
// The TV has moved on to the reveal and this phone's next screen comes when the reveal is over (js/tv.js phoneHold). Until
// then nothing here counts any more, so the buttons go, the one you picked stays, and the phone says so (26 Dec, Tom).
function shutScreen() {
  const p = app.firstElementChild;
  if (!document.body.classList.contains('ingame') || !p?.classList.contains('panel') || p.matches('.shut, .listening, .psample, .pintro')) return;
  if (!p.querySelector('button:not(:disabled), input, textarea, select, canvas, [data-drag], [data-grow]') || p.querySelector('.holdreveal, .holdnext')) return;
  document.activeElement?.blur?.();
  p.querySelectorAll('.picked, .opt.on, [data-vote].on, [data-guess].on, [data-pick].on').forEach(b => b.classList.add('shutkeep'));
  const voting = /vote|hear|judge/i.test((() => { try { return JSON.parse(lastView).phase; } catch { return ''; } })());
  p.classList.add('shut'); p.inert = true;
  p.insertAdjacentHTML('afterbegin', `<p class="shutbar">${voting ? 'Voting is closed. ' : ''}Watch the TV.</p>`);
}
function joinForm(err = '', hosting = params.has('host') && !code, left = false) {
  if (ccApp) { app.innerHTML = ''; return toApp({ t: 'home', note: err, left }); }
  app.innerHTML = `<form class="panel ${hosting ? 'hosting' : ''}" id="f">
    <h2>${hosting ? 'Host a game on this phone' : 'Join the game'}</h2>
    ${window.ReactNativeWebView && !hosting ? '<button class="btn ghost" id="scan" type="button">📷 Scan the code on the TV</button>' : ''}
    <label for="code">Room code from the TV</label>
    <input id="code" class="big" maxlength="4" autocomplete="off" autocapitalize="characters" value="${esc(code)}" required>
    <label for="name">Your name</label>
    <div class="namebox"><input id="name" maxlength="${MAX_NAME}" autocomplete="nickname" placeholder="Or tap 🎲" value="${esc(name)}" required><button type="button" class="btn ghost dice" id="dice" aria-label="Pick a random name">🎲</button></div>
    ${err ? `<p class="lose">${esc(err)}</p>` : ''}
    <button class="btn" id="join" type="submit">Join</button>
    <div class="notv"><p class="muted small">No TV handy?</p><button class="btn ghost" id="hosthere" type="button">📱 Host on this phone</button>${hosting || !window.ReactNativeWebView ? '<p class="muted small">Everyone plays on their own phone. Keep this phone awake while you play.</p>' : ''}</div>
  </form>`;
  const scan = app.querySelector('#scan'); if (scan) scan.onclick = () => { try { window.ReactNativeWebView.postMessage(JSON.stringify({ t: 'scan' })); } catch {} };   // the app opens the camera and comes back with the room
  app.querySelector('#hosthere').onclick = () => {
    name = cleanName(app.querySelector('#name').value);
    if (!name) return joinForm('Add your name first, then tap Host on this phone.');
    if (isRude(name)) { name = ''; return joinForm('Let\'s keep it family-friendly. Try another name, or tap 🎲.'); }
    store.set('pg-name', name);
    startHost(true);
  };
  app.querySelector('#dice').onclick = () => { const i = app.querySelector('#name'); i.value = funName(); i.focus(); };
  app.querySelector('#f').onsubmit = e => {
    e.preventDefault();
    code = cleanCode(app.querySelector('#code').value);
    name = cleanName(app.querySelector('#name').value);
    if (code.length !== 4) return joinForm('Room codes are 4 letters.');
    if (!name) return joinForm('Add a name with at least one letter or number.');
    if (isRude(name)) { name = ''; return joinForm('Let\'s keep it family-friendly. Try another name, or tap 🎲.'); }
    store.set('pg-code', code);
    store.set('pg-name', name);
    join();
  };
}

// Private messages: this phone's key pair, and the TV's public key once we've heard from it.
let keys = store.get('pg-keys');
let hostPub = null;
// A phone listens to one TV for as long as it is in a room: the first it hears, known by its key. If that TV is silent for
// half a minute (it may have lost its key), the phone will take a new one.
let trueAt = 0, opened = null, movesSealed = false;   // when it last sent a sealed screen, that screen, and whether it seals a move too
const stranger = hp => !!hostPub && Date.now() - trueAt < 30000 && !samePub(hp, hostPub);
let lastN = 0;
let inQ = Promise.resolve();
async function send(a) {
  if (!room) return;
  if (keys && hostPub) {
    try { const k = await sharedKey(keys.priv, hostPub); return room.send({ t: 'act', pid, enc: await seal(k, { n: Date.now(), a }) }); } catch {}
  }
  room.send({ t: 'act', pid, a });
}

const OUTSIDE_ROOM = ['kicked', 'full'];
function moveTo(to) {
  if (!room || !/^[A-Z]{4}$/.test(to || '')) return;
  store.del('pg-pid-' + code); code = to; store.set('pg-code', code); try { room.close(); } catch {} room = null; lastView = ''; heard = 0; setTimeout(join, 900);
}
function onMessage(m) {
  // The TV moved to a new room and is taking everyone with it.
  if (m && m.t === 'move') return void (movesSealed || moveTo(m.code));   // a TV that seals this too is only believed when it does
  if (m?.t === 'ok' && m.to === pid) { heard = Date.now(); return; }   // the TV is there and this screen is up to date
  if (m?.t === 'shut') { inQ = inQ.then(shutScreen); return; }   // in turn with the sealed screens before it
  if (!m || m.t !== 'view' || m.to !== pid) return;
  if (m.enc) {
    // Decrypt in arrival order; drop anything older than what we've already shown.
    inQ = inQ.then(async () => {
      const hp = cleanPub(m.hpub);
      if (!keys || !hp || stranger(hp)) return;
      const d = await unseal(await sharedKey(keys.priv, hp), m.enc);
      if (!d || d.n < lastN) return;
      trueAt = Date.now(); opened = d.view; if (d.mv) movesSealed = true;
      if (d.view?.phase === 'move') return moveTo(d.view.code);
      lastN = d.n; hostPub = hp;
      viaKey = hp; try { onMessage({ t: 'view', to: pid, view: d.view }); } finally { viaKey = null; }
    }).catch(() => {});
    return;
  }
  if (m.view !== opened && m.view?.phase !== 'kicked' && stranger(null)) return;
  heard = Date.now();
  if (ccApp && appRoom !== code && !OUTSIDE_ROOM.includes(m.view?.phase)) { appRoom = code; toApp({ t: 'room', code, name }); }
  const s = JSON.stringify(m.view);
  if (s === lastView) return;
  lastView = s;
  show(m.view);
}
// A game's code is fetched the first time it is needed. The screen before it stays up for the moment that takes.
const OUTSIDE = ['lobby', 'audience', 'kicked', 'full'];
let waitingView = null, loadTries = 0, updating = false;
// The TV is on a game this page has never heard of: the page was opened before that game went live (21 Dec, Tom: Bump Off
// came up as "One moment…" with no controls). Fetch the newest version and reload; the phone then rejoins its own seat.
// Right after a release the site can still answer with old files, so it tries again after 15 s and 45 s, then leaves a button.
const UPDATE_WAITS = [0, 15000, 45000];
let updateTimer = 0;
function updateFor(id, now = false) {
  if (updating) return true;
  const was = store.get('pg-update'), u = was?.id === id && Date.now() - was.at < 600000 ? was : { id, n: 0, at: 0 };
  const go = () => { updating = true; store.set('pg-update', { id, n: u.n + 1, at: Date.now() }); setTimeout(() => location.reload(), 9000); import('./fresh.js').then(m => m.freshReload()).catch(() => location.reload()); };
  if (now) { go(); return true; }
  if (u.n >= UPDATE_WAITS.length) return false;
  const wait = u.at + UPDATE_WAITS[u.n] - Date.now();
  if (wait <= 0) go(); else { clearTimeout(updateTimer); updateTimer = setTimeout(() => { let v = null; try { v = JSON.parse(lastView); } catch {} if (v && (v._gameId || v.game) === id && !(v.phase === 'lobby' && typingNow())) go(); }, wait); }
  return true;
}
function updateCard(id) {
  const more = updateFor(id);
  app.innerHTML = `<div class="panel"><h2>Getting this game…</h2><p class="say">${more ? 'It\'s new, so your phone is updating. You keep your seat and your points.' : 'Your phone couldn\'t update by itself.'}</p>${more ? '' : '<button class="btn" id="updnow" type="button">Update now</button>'}</div>`;
  const b = app.querySelector('#updnow'); if (b) b.onclick = () => { b.disabled = true; updateFor(id, true); };
}
const typingNow = () => ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
// Play tickets (js/ticket.js): a paid game's screens come with the server's signed note that this TV may play it, and
// the phone reads it once, when the game starts. Free games carry none and are never held. 'watch' only counts.
let tk = null;   // the ticket code, fetched only while tickets are in use
if (TICKETS !== 'off') import('./ticket.js').then(m => { if (m.MODE !== 'off') tk = m; }).catch(() => {});
let viaKey = null, tkOk = '', tkNo = '', tkBusy = '', tkWait = null;
const tkTold = new Set();
function ticketGate(v, from) {
  const g = v && typeof v.game === 'string' && known(v.game) && !OUTSIDE.includes(v.phase) && v.phase !== 'intro' ? v.game : '';
  if (!g || v.phase === 'over' || !tk.needsTicket(g)) { tkOk = ''; tkNo = ''; tkWait = null; return true; }
  const key = g + '|' + code, t = typeof v._tk === 'string' ? v._tk : '', ask = key + '|' + t + '|' + (from ? from.x : '');
  if (tkOk === key) return true;
  if (tkNo === ask) return false;   // the same answer as a moment ago: the card is already up
  tkWait = v;
  if (tkBusy === ask) return false;
  tkBusy = ask;
  (async () => {
    const f = t ? await tk.checkTicket(t) : null, hk = from ? await tk.hostPrint(from) : '';
    return !t ? 'none' : !f ? 'sign' : !hk ? 'plain' : tk.whyNot(f, g, hk);
  })().catch(() => 'error').then(why => {
    if (tkBusy !== ask) return;
    tkBusy = '';
    if (why && !tkTold.has(g + why)) { tkTold.add(g + why); track('ticket', { g, label: why }); }
    const w = tkWait; tkWait = null;
    if (!why || tk.MODE !== 'on') { tkOk = key; if (w) show(w); return; }
    tkNo = ask;
    app.innerHTML = '<div class="panel"><h2>Not ready on this screen</h2><p class="say">The TV has to check in before it can play this game. Ask the host to go back to the games list and start it again.</p></div>';
  });
  return false;
}
function show(v) {
  if (tk && !ticketGate(v, viaKey)) return;
  const pick = v._gameId || v.game;
  if (v.phase === 'lobby') { if (v._gameId && !known(v._gameId) && !typingNow()) updateFor(v._gameId); }   // picked but not started: the best moment to update
  else if (v.game && !known(v.game) && !OUTSIDE.includes(v.phase)) { waitingView = null; return updateCard(v.game); }
  if (pick && known(pick) && !loaded(pick)) load(pick).catch(() => {});   // get the chosen game ready while everyone is still in the lobby
  if (!v.game || !known(v.game) || loaded(v.game, v._rev) || OUTSIDE.includes(v.phase)) { waitingView = null; return render(v); }
  const first = !waitingView; waitingView = v;
  if (!first) return;
  const go = () => load((waitingView || v).game, (waitingView || v)._rev).then(() => { loadTries = 0; const w = waitingView; waitingView = null; if (w) render(w); }).catch(() => {
    if (!waitingView) return;
    if (++loadTries >= 2) app.innerHTML = '<div class="panel"><h2>Loading the game…</h2><p class="say">This is taking a while. Check your connection.</p></div>';
    setTimeout(go, Math.min(4000, 800 * loadTries));
  });
  go();
}

let lastPhaseSeen = '';
// Counts for the admin page (js/track.js): one "joined" per visit with the kind of device, and uncaught errors.
let faceOpen = false;
// The game's own materials on the phone (css/phone-plates.css, 22 Dec): only when the TV shows the game's rendered place.
const PLATES_V = 2, PHONE_PLATES_V = 5;   // PLATES_V: the ?v= in css/plates.css; PHONE_PLATES_V: bump when css/phone-plates.css changes
// Games without a rendered place of their own yet borrow the nearest materials (all of them are on admin-linked TVs only).
const PLATE_KIN = { boat: 'freeze', medals: 'freeze', pie: 'potato', bumpoff: 'freeze', lob: 'freeze', stunt: 'auction', groan: 'haunted', flashlight: 'haunted', bridge: 'control', getaway: 'auction' };
let platesFor = '';
function plates(id, wv) {
  if (id === platesFor) return;
  platesFor = id; const b = document.body;
  if (id && !document.getElementById('css-plates')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-plates', rel: 'stylesheet', href: `css/phone-plates.css?v=${PHONE_PLATES_V}` }));
  b.classList.toggle('plated', !!id);
  for (const k of ['plate', 'chip', 'frame']) id ? b.style.setProperty('--' + k, `url(${new URL(`art/plates/${(!wv && PLATE_KIN[id]) || id}-${k}.webp?v=${PLATES_V}`, location.href).href})`) : b.style.removeProperty('--' + k);
  id && wv ? b.style.setProperty('--place', `url(${new URL(`art/world/${id}.jpg?v=${wv}`, location.href).href})`) : b.style.removeProperty('--place');
}
// Your character, small, on the screen between games: a picture, a drawing, or an emoji.
const meFaceHtml = v => { const f = v._me?.[0]; if (!f) return '<span class="meface">🙂</span>'; const src = f[0] === '~' ? avatarUrl(+f.slice(1)) : v._me[2] && /^data:image|^https?:/.test(v._me[2]) ? v._me[2] : ''; return `<span class="meface" style="--pc:${esc(v._me[1] || '#232a5c')}">${src ? `<img alt="" src="${esc(src)}">` : esc(f)}</span>`; };
let reportOpen = false, reportSent = false, joinTracked = false, gameNow = null;
watchErrors('phone', () => gameNow);
// A finger on a slider or a color wheel keeps it (Tom, 25 Dec, Hue Knew?: he dragged to yellow and the TV had green, and the
// boxes changed size meanwhile). Another player locking in redrew the screen under the finger: the new wheel knew nothing of
// the drag, so the color stopped where it was. The redraw now waits until the finger lifts, unless the step itself moves on.
const DRAGS = 'input[type=range], .shwheel, #skc, [data-drag]';
let dragEl = null, heldView = null, fitLate = false, drawnStep = '';
const dragStep = v => [v.game, v.phase, v.round, v.r, v.n, v.i, v.k, v._paused, v._listen, v._revealWait, v.pick, v.tw?.frozenMs, v.tw?.frozenKey, v._gain?.id].join('|');
const dragOn = () => (dragEl && !dragEl.isConnected ? (dragEl = null) : dragEl);
function dragEnd() {
  if (!dragEl) return; dragEl = null;
  setTimeout(() => { if (dragOn()) return; const v = heldView; heldView = null; if (v) render(v); else if (fitLate) fitReach(); }, 0);
}
addEventListener('pointerdown', e => { const t = e.target.closest?.(DRAGS); if (t && !t.disabled && app.contains(t)) dragEl = t; }, true);
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerType !== 'touch') dragEnd(); }, true);
for (const k of ['touchend', 'touchcancel']) addEventListener(k, e => { if (![...e.touches].some(t => dragEl?.contains(t.target))) dragEnd(); }, { capture: true, passive: true });
function render(v) {
  const step = v ? dragStep(v) : '';
  if (dragOn() && step === drawnStep) { heldView = v; return; }
  heldView = null; drawnStep = step; render0(v); afterRender();
}
function render0(v) {
  gameNow = v && typeof v.game === 'string' && known(v.game) ? v.game : gameNow;
  if (v) teamRoom(!!v._team);
  sideButton(v);
  // The crown's Next and Pause belong to a game that is on: the ready screen, the lobby and the audience return early below, and
  // the last game's buttons stayed up over their Start (Tom, 26 Dec). A game's own screen puts them back.
  document.getElementById('hostfab')?.remove();
  if (['intro', 'lobby'].includes(v?.phase)) remoteOpen = false;
  document.body.classList.remove('crownopen');
  if (!joinTracked && v && !['kicked', 'full'].includes(v.phase)) { joinTracked = true; track('join'); }
  document.body.classList.toggle('paused', !!v._paused);
  document.body.classList.toggle('nodraw', !!v._nodraw);
  if (v._me) { if (v._me[0] !== store.get('pg-face')) store.set('pg-face', v._me[0]); if (v._me[2]) store.set('pg-draw', v._me[2]); else if (v._me[0] !== '✏️') store.set('pg-draw', ''); myFace = v._me; document.body.style.setProperty('--me', v._me[1]); if (statusEl.dataset.s === 'live') statusEl.textContent = `${v._me[0][0] === '~' ? '' : v._me[0] + ' '}${v._as || (v.phase === 'lobby' && v.me) || name} · ${code}`; }
  // In a game the header shrinks to one line with the game's name and art, and the phone takes the game's colors.
  const inGame = !!v.game && !['lobby', 'audience', 'kicked', 'full'].includes(v.phase) && known(v.game);
  document.body.classList.toggle('ingame', inGame);
  { const hold = v.phase === 'lobby' && !!v._noTv; if (hold !== tvHold) { tvHold = hold; tvBox(); } }   // with no TV, its picture is only worth the space once a game is on
  document.body.dataset.theme = inGame ? v._theme || '' : '';
  document.body.classList.toggle('calm', !!v._calm);   // Less motion, set on the TV (5 Dec)
  document.body.classList.toggle('noclock', !!v._noclock);   // No timers: this screen waits for everyone (5 Dec)
  document.body.classList.toggle('world', !!(inGame && v._world));
  if (inGame && v._world && !document.getElementById('css-world')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-world', rel: 'stylesheet', href: `css/world.css?v=${v._world}` }));
  plates(inGame && (v._world || PLATE_KIN[v.game]) ? v.game : '', v._world);
  document.body.dataset.g = inGame ? v.game : '';   // each game's own colors (css: LOOKS block)
  const titleEl = document.querySelector('.title');
  if (titleEl) { titleEl.classList.toggle('brand', !(inGame && v._name)); titleEl.classList.toggle('long', !!(inGame && v._name && v._name.length > 12)); if (inGame && v._name) titleEl.textContent = v._name; else titleEl.innerHTML = 'Couch <span>Commotion</span>'; document.querySelector('.scene').style.setProperty('--cover', inGame ? v._world ? `url("${new URL(`art/world/${v.game}-s.jpg?v=${v._world}`, location.href)}")` : `url("${new URL(`art/${v.game}.jpg?v=${boxV(v.game)}`, location.href)}")` : 'none'); }
  const key = v.phase + (v.round || '');
  const isNew = key !== lastPhaseSeen;
  if (isNew) { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); }
  document.body.classList.toggle('night', v.phase === 'night');
  document.body.classList.toggle('day', ['day', 'vote', 'verdict'].includes(v.phase));
  if (key !== lastPhaseSeen) { lastPhaseSeen = key; if (v.alive && ['roles', 'night', 'vote'].includes(v.phase)) buzz([80, 60, 80]); }
  if (v.phase === 'audience') {
    // One screen, no scrolling (23 Dec: 141 to 557 px hung below a small phone): the vote first, then cheering; who you are
    // rooting for folds to one line, and the screen tightens like the lobby does (fitLobby).
    app.innerHTML = `<div class="panel audpanel"><h2>You're in the audience</h2><p class="say">${v.over ? `${esc(v.game)} just finished.` : v.playing ? `A game of ${esc(v.game)} is in progress.` : 'The room is full.'} ${v.soon ? 'You play as soon as a new round starts, or in the next game' : `You'll get a seat in the next game`}${v.ask ? `${v.soon ? '. Until then you can play along' : ', and you can play along now'}` : ''}.</p>
      ${v.ask ? `<div class="audask ${v.ask.options.length >= 6 && v.ask.options.filter(o => String(o.label).length <= 16).length > v.ask.options.length / 2 ? 'pairs' : ''}"><p class="muted">Audience vote</p><p class="tq small">${esc(v.ask.q)}</p>${v.ask.options.map(o => `<button class="btn ${String(o.label).length > 16 ? 'wide' : ''} ${v.ask.picked === o.v ? '' : 'ghost'} ${v.ask.right === o.v ? 'audright' : ''}" data-aud="${esc(o.v)}" ${v.ask.closed ? 'disabled' : ''}>${v.ask.right === o.v ? '✓ ' : ''}${esc(o.label)}</button>`).join('')}${v.ask.note ? `<p class="say center">${esc(v.ask.note)}</p>` : ''}</div>` : ''}
      ${v.players.length ? `<details class="lfold" id="audfold" ${foldOpen.audfold ? 'open' : ''}><summary>${v.fan ? `💖 Rooting for ${esc(v.fan)}` : '💖 Who are you rooting for?'}</summary><div class="audfan">${v.players.map(n => `<button class="btn ${v.fan === n ? '' : 'ghost'}" data-fan="${esc(n)}">${v.fan === n ? '💖 ' : ''}${esc(n)}</button>`).join('')}</div></details>` : ''}
      <p class="muted audcheer">Cheer! Your reactions float across the TV${v.fan ? ` from ${esc(v.fan)}` : ''}.</p>
      <div class="reacts">${v.reactions.map(e => `<button class="reactbtn" data-e="${esc(e)}">${reactPic(e)}</button>`).join('')}</div>
      <button class="btn ghost" id="leave">Leave room</button></div>`;
    const af = app.querySelector('#audfold'); if (af) af.ontoggle = () => { foldOpen.audfold = af.open; fitReach(); };
    app.querySelectorAll('[data-e]').forEach(b => (b.onclick = () => { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); room?.send({ t: 'react', pid, e: b.dataset.e }); }));
    app.querySelectorAll('[data-fan]').forEach(b => (b.onclick = () => { foldOpen.audfold = false; room?.send({ t: 'fan', pid, name: v.fan === b.dataset.fan ? '' : b.dataset.fan }); }));
    app.querySelectorAll('[data-aud]').forEach(b => (b.onclick = () => send({ type: 'aud', pick: b.dataset.aud })));
    app.querySelector('#leave').onclick = leave;
    return;
  }
  if (v.phase === 'kicked') { clearInterval(hello); room?.close(); room = null; app.innerHTML = `<div class="panel"><h2>You were removed</h2><p class="say">The host removed you from this room.</p>${ccApp ? '<button class="btn" id="back">Back to the start</button>' : ''}</div>`; if (ccApp) app.querySelector('#back').onclick = leave; return; }
  if (v.phase === 'full') { app.innerHTML = `<div class="panel"><h2>That room is full</h2><button class="btn" id="back">Try another code</button></div>`; app.querySelector('#back').onclick = leave; return; }
  if (v.phase === 'intro') {
    leaveFab();
    // The sample round is playing (Tom, 19 Dec: "Plays itself, phones too"): this phone shows what a sample player's
    // phone shows at that step, drawn by the game itself with taps switched off, and a Skip button at the bottom.
    if (v._sample) {
      const S = v._sample, G = loaded(v.game);
      app.innerHTML = `<div class="panel psample"><p class="introkick">Sample round · ${S.step} of ${S.of}</p><div class="sampleph" inert></div><p class="samplecap"></p><button class="btn ghost" id="skipwalk">Skip the sample ▶</button></div>`;
      const box = app.querySelector('.sampleph');
      if (S.view && G) { try { const w = document.createElement('div'); w.className = 'panel'; box.append(w); G.renderPhone({ ...S.view, game: v.game, _name: v._name }, w, () => {}); } catch { box.innerHTML = '<p class="say">Watch the TV.</p>'; } }
      else box.innerHTML = '<p class="say">Watch the TV.</p>';
      box.querySelectorAll('input,textarea,button,select,a').forEach(e => { e.tabIndex = -1; });
      app.querySelector('.samplecap').textContent = S.text;
      app.querySelector('#skipwalk').onclick = e => { e.currentTarget.disabled = true; send({ type: '_skipwalk' }); };
      helpOpen = null;
      return;
    }
    if (v._titling) { app.innerHTML = `<div class="panel pintro"><p class="introkick">Coming up</p><h2>${esc(v._name)}</h2><p class="pline">Watch the TV.</p></div>`; helpOpen = null; return; }
    // The ready screen (Tom, 20 Dec): the same one line as the TV, every step one tap away, and the TV's two buttons, Start
    // and How to play, on every phone. A game with sides has Ready in place of Start, so nobody cuts off the picking.
    localStore.set('pg-seen-' + v.game, 1);
    app.innerHTML = `<div class="panel pintro"><p class="introkick">${v._sides ? 'Pick your team' : 'Ready to play?'}</p><h2>${esc(v._name)}</h2>${v._line ? `<p class="pline">${esc(v._line)}</p>` : ''}<details${v._line ? '' : ' open'}><summary>📖 Read the steps</summary><ol>${(v._how || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>${teamPickHtml(v)}<div class="introbtns"><button class="btn ghost" id="howto">Play a sample round</button>${v._sides ? v.ready ? '<div class="actbar wait"><b>✅ You\'re ready</b><span>Waiting for everyone else. Watch the TV.</span></div>' : '<button class="btn big" id="rdy">✅ Ready</button>' : '<button class="btn big" id="rdy">▶ Start</button>'}${v._remote && v._sides && v.ready ? '<button class="btn ghost" data-rm="start">👑 Start now</button>' : ''}</div></div>`;
    wireTeams();
    const r = app.querySelector('#rdy'); if (r) r.onclick = () => { r.disabled = true; setTimeout(() => { r.disabled = false; }, 1500); send({ type: v._sides ? '_ready' : '_start' }); };
    const ht = app.querySelector('#howto'); ht.onclick = () => { ht.disabled = true; setTimeout(() => { ht.disabled = false; }, 1500); send({ type: '_howto' }); };
    app.querySelectorAll('[data-rm]').forEach(b => (b.onclick = () => send({ type: '_host', a: b.dataset.rm })));
    helpOpen = null;
    return;
  }
  if (v.phase === 'lobby') {
    document.getElementById('leavefab')?.remove();   // the lobby has its own Leave button
    const typing = ['pt', 'tn'].includes(document.activeElement?.id) ? document.activeElement : null;   // someone joining redraws the lobby: a half-typed prompt or team name stays
    app.innerHTML = `<div class="panel"><h2>You're in, ${esc(v.me || name)}</h2>${v.byHost ? '<p class="note">The host set your name.</p>' : v.fixed ? `<p class="note">${v.me && name && v.me.toLowerCase().startsWith(name.toLowerCase()) ? 'Someone already had that name, so you got a number.' : 'We tidied up your name.'}</p>` : ''}${v._noTv ? `<div class="notvcode"><small>Friends join at <b>${esc(location.host + location.pathname.replace(/[^/]*$/, ''))}</b> with code</small><b class="code">${esc(v._code)}</b><button class="btn ghost small" id="sharecode" type="button">Share the link</button></div>
      ${v._remote ? `<label for="pickgame">Game</label><select id="pickgame">${(v._picks || NO_TV).filter(known).map(id => `<option value="${id}" ${id === v._gameId ? 'selected' : ''}>${esc(info(id).name)} (${info(id).min}–${info(id).max} players)</option>`).join('')}</select>${v.canStart ? '' : `<p class="note">Needs at least ${esc(v._need)} players.</p>`}` : '<p class="say">The host picks the game and starts it.</p>'}` : '<p class="say">The host starts the game on the TV.</p>'}
      ${v.faces && !faceOpen ? `<div class="mechip">${meFaceHtml(v)}<button class="btn ghost small" id="facechange" type="button">Change character</button><button class="btn ghost small" id="wave" type="button">${reactPic('👋')} Wave</button></div>` : ''}
      <p class="muted">Game: ${esc(v.game)} · ${v.players.length} playing</p>
      <div class="roster">${v.players.map(n => `<div class="chip">${esc(n)}</div>`).join('')}</div>
      ${teamPickHtml(v)}
      ${v.faces && faceOpen ? `<div class="facesheet"><div class="facepick"><div class="fshead"><b>Pick your character</b><button class="btn small" id="facedone" type="button">Done</button></div><div class="faces">${v.faces.map((f, i) => `<button class="facebtn ${v._me && v._me[0] === f ? 'on' : ''}" data-face="${i}" ${v.taken.includes(f) ? 'disabled' : ''}>${f[0] === '~' ? `<img class="av" alt="" src="${avatarUrl(+f.slice(1))}">` : esc(f)}</button>`).join('')}</div><button class="btn ghost" id="drawme">✏️ Draw my own</button>${v._photos ? '<button class="btn ghost" id="photome">📸 Use my photo</button>' : ''}${v._kid !== undefined ? `<button class="btn ghost ${v._kid ? 'on' : ''}" id="kidme">🧒 Kid mode: ${v._kid ? 'On' : 'Off'}</button><p class="muted small">Kid mode: your points count half again as much, and no minus points in Trivia.</p>` : ''}<button class="btn ghost" id="shuffle">🎲 Surprise me</button></div></div>` : ''}
      ${v._night ? `<div class="lnight"><button class="btn" id="keepsake">📸 Save tonight's results</button>${v._night.count >= 2 ? '<button class="btn ghost" id="recapvid">🎬 Save tonight\'s recap video</button>' : ''}</div>` : ''}
      ${v.canPrompt ? `<details class="lfold" id="pfold" ${foldOpen.pfold ? 'open' : ''}><summary>✍️ Add your own prompt <span class="muted small">· ${v.myPrompts.length} of 3</span></summary><form id="pf">${v.myPrompts.map(t => `<p class="small">“${esc(t)}”</p>`).join('')}${v.myPrompts.length < 3 ? '<input id="pt" maxlength="70" placeholder="The worst thing to say at…" autocomplete="off"><button class="btn ghost">Add</button>' : ''}</form></details>` : ''}
      <div class="lobbyend"><button class="btn ghost" id="leave">Leave room</button>${reportOpen ? '' : `<button class="linkbtn" id="repopen">${reportSent ? 'Thanks, report sent. Report something else' : 'Report a problem'}</button>`}</div>
      ${reportOpen ? `<form id="rep" class="audask"><p class="muted">What went wrong? Please don't include names or anything private.</p><textarea id="rept" maxlength="400" rows="3" placeholder="The timer froze on the second question…"></textarea><button class="btn ghost" type="submit">Send report</button></form>` : ''}
      ${v._remote ? `<div class="remote"><p class="muted">🎮 You're the remote</p><button class="btn" data-rm="start" ${v.canStart ? '' : 'disabled'}>🎮 Start the game</button></div>` : ''}</div>`;
    app.querySelector('#leave').onclick = leave;
    app.querySelectorAll('.lfold').forEach(d => (d.ontoggle = () => { foldOpen[d.id] = d.open; fitReach(); }));
    if (typing) { const i = document.getElementById(typing.id); if (i) { i.value = typing.value; try { i.focus({ preventScroll: true }); i.setSelectionRange(typing.selectionStart, typing.selectionEnd); } catch {} } }
    const ro = app.querySelector('#repopen'); if (ro) ro.onclick = () => { reportOpen = true; render(v); };
    const rf = app.querySelector('#rep'); if (rf) rf.onsubmit = e => { e.preventDefault(); const t = rf.querySelector('#rept').value.trim(); if (t.length < 4) return; track('report', { label: t, g: v._gameId || undefined, page: 'phone' }); reportOpen = false; reportSent = true; render(v); };
    const pg = app.querySelector('#pickgame'); if (pg) pg.onchange = () => send({ type: '_host', a: 'pick:' + pg.value });
    const sc = app.querySelector('#sharecode'); if (sc) sc.onclick = async () => { const url = location.origin + location.pathname + '?code=' + v._code; try { if (navigator.share) await navigator.share({ title: 'Couch Commotion', text: 'Join my game: code ' + v._code, url }); else { await navigator.clipboard.writeText(url); sc.textContent = 'Link copied'; } } catch {} };
    if (v._night) showInvite(app.querySelector('.panel'), app.querySelector('#leave'));   // after a game tonight, back in the lobby
    if (v._noTv && !noTvSeen) { noTvSeen = true; tvOn = true; }
   // no TV in the room: show its picture on every phone
    // The character is chosen in a sheet that opens from a button, so the screen between games stays short (Tom, 5 Dec).
    app.querySelectorAll('[data-face]').forEach(b => (b.onclick = () => { room?.send({ t: 'face', pid, i: +b.dataset.face }); faceOpen = false; }));
    const fc = app.querySelector('#facechange'); if (fc) fc.onclick = () => { faceOpen = true; render(v); app.querySelector('.facesheet')?.scrollIntoView({ block: 'start' }); };
    const fd = app.querySelector('#facedone'); if (fd) fd.onclick = () => { faceOpen = false; render(v); };
    wireTeams();
    const ks = app.querySelector('#keepsake'); if (ks) ks.onclick = () => keepsake(v._night, ks);
    const rv = app.querySelector('#recapvid'); if (rv) rv.onclick = async () => {
      // The night as a short video, made on this phone (js/clip.js nightScene). Phones that can't record get the picture.
      try { const clip = await import('./clip.js'); if (!clip.clipFormat()) { rv.textContent = 'This phone can\'t make videos. Try the picture.'; return; }
        rv.disabled = true; const made = await clip.makeClip({ ...v._night, kind: 'night' }, { onProgress: p => (rv.textContent = `Making the video… ${Math.round(p * 100)}%`) });
        rv.textContent = '🎬 Share the video'; rv.disabled = false; rv.onclick = () => clip.shareClip(made).catch(() => {}); await clip.shareClip(made).catch(() => {});
      } catch { rv.textContent = 'Could not make the video'; rv.disabled = false; }
    };
    const sh = app.querySelector('#shuffle'); if (sh) sh.onclick = () => { const free = [...app.querySelectorAll('[data-face]:not([disabled]):not(.on)')]; if (free.length) room?.send({ t: 'face', pid, i: +free[Math.floor(Math.random() * free.length)].dataset.face }); faceOpen = false; };
    const dm = app.querySelector('#drawme'); if (dm) dm.onclick = drawMe;
    const pm = app.querySelector('#photome'); if (pm) pm.onclick = photoMe;
    const km = app.querySelector('#kidme'); if (km) km.onclick = () => send({ type: '_kid' });
    partyBits(v, app.querySelector('.panel'));
    const wv = app.querySelector('#wave'); if (wv) wv.onclick = () => { room?.send({ t: 'react', pid, e: '👋' }); wv.classList.remove('hit'); void wv.offsetWidth; wv.classList.add('hit'); };
    app.querySelector('#pf')?.addEventListener('submit', e => { e.preventDefault(); const t = app.querySelector('#pt')?.value.trim(); if (t) room?.send({ t: 'suggest', pid, text: t }); });
    app.querySelectorAll('[data-rm]').forEach(b => (b.onclick = () => send({ type: '_host', a: b.dataset.rm })));
    surveyCard(v);
    return;
  }
  // A game can keep its screen as it is (Spin & Solve keeps the solver's typing box, so the keyboard stays up).
  // (5 Dec: not across the end of "listen first". A kept screen stayed marked as listening, so Map Dart's Lock button
  // and twists stayed hidden for the whole first question; and a patch that redraws the top put the notice back.)
  { const G0 = loaded(v.game), p0 = app.firstElementChild; if (G0?.patchPhone && p0?.classList.contains('panel') && p0.classList.contains('listening') === !!v._listen && G0.patchPhone(v, p0, send)) { if (v._listen) listenMark(p0); phoneClock(v); return; } }
  // Typing survives a redraw (2 Dec, Tom: someone played Double down and his half-typed answer was wiped): text in a
  // box is put back into the same box after the screen is drawn again, if it's still the same question.
  const typed = keepTyping(v), seenSig = sameStepAs(v) ? sigsOf(app) : null;
  const wrap = document.createElement('div');
  wrap.className = 'panel';
  app.replaceChildren(wrap);
  const G = loaded(v.game);
  if (G) G.renderPhone(v, wrap, send); else wrap.innerHTML = '<h2>One moment…</h2>';
  typed?.(wrap);
  // A big reveal is waiting to be turned over on the TV: no phone shows the result first (js/tv.js holdReveal).
  if (v._revealWait) wrap.innerHTML = '<h2>Here it comes…</h2>';   // the bar above already says Watch the TV
  // "Ready" for a talk-it-over step (the TV moves on once everyone still in has tapped it)
  if (v._ready && !v._listen) wrap.insertAdjacentHTML('beforeend', v._ready.mine ? `<p class="readyline">✓ Ready · ${v._ready.n} of ${v._ready.of}</p>` : `<button class="btn readybtn" id="readybtn">${v._ready.label ? esc(v._ready.label) : '🗳️ Ready to vote'} <small>${v._ready.n} of ${v._ready.of}</small></button>`);
  wrap.querySelector('#readybtn')?.addEventListener('click', e => { e.currentTarget.disabled = true; e.currentTarget.classList.add('picked'); send({ type: '_talkready' }); });
  if (seenSig) settleRedraw(wrap, seenSig);
  // Tests only (?local&autoplay): this phone plays like a bot, so whole games can be run with a real phone in them.
  if (params.has('local') && params.has('autoplay')) { autoV = v; autoG = G; if (!autoT) autoT = setInterval(() => { try { const a = autoG?.botAct?.(autoV, Math.random); if (a) send(a); } catch {} }, 1500); }
  polish(v, wrap, isNew);
  if (seenSig) wrap.querySelector(':scope > .actbar')?.getAnimations().forEach(a => a.finish());   // the bar didn't change either
  // A funny moment on the TV can be sent to friends as a picture.
  if (v._next) nextPanel(v, wrap);
  // The host is still explaining the rules on the TV: buttons wait until he's done (js/tv.js openHold).
  if (v._listen) listenMark(wrap);
  // Hold to reveal (5 Dec): this phone was picked to turn over the big card on the TV.
  if (v._revealHold) {
    const h = document.createElement('div'); h.className = 'holdreveal';
    h.innerHTML = `<p>${esc(v._revealHold)}</p><button class="holdbtn" aria-label="Hold to reveal"><i></i><span>Hold to reveal</span></button>`;
    const b = h.querySelector('.holdbtn'); let t = 0;
    const stop = () => { clearTimeout(t); b.classList.remove('down'); };
    b.onpointerdown = e => { e.preventDefault(); b.classList.add('down'); buzz([10]); t = setTimeout(() => { b.disabled = true; b.classList.add('done'); buzz([30, 30, 120]); send({ type: '_reveal' }); }, 900); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
    wrap.prepend(h);
  }
  if (v._holdNext) { const b = document.createElement('button'); b.className = 'btn solvebig holdnext'; b.textContent = 'Next ▶'; b.onclick = () => { b.disabled = true; send({ type: '_host', a: 'next' }); }; wrap.prepend(b); }
  if (v._moment) { const b = document.createElement('button'); b.className = 'btn ghost small sharebtn'; b.textContent = '📸 Share this moment'; b.onclick = () => shareSheet(v._moment); wrap.append(b); }
  leaveFab();
  if (v._remote) {
    // Host controls live in a corner button, away from the play buttons, so nobody skips a round by mistake.
    const r = document.createElement('div'); r.id = 'hostfab';
    const crown = on => { remoteOpen = on; r.classList.toggle('open', on); document.body.classList.toggle('crownopen', on); };
    crown(remoteOpen);
    r.innerHTML = `<div class="hostmenu">${v.phase === 'over' ? '<button class="btn small" data-rm="again">Play again</button><button class="btn ghost small" data-rm="lobby">All games</button>' : `<button class="btn small" data-rm="next">Next ⏭</button><button class="btn ghost small" data-rm="pause">${v._paused ? 'Resume ▶' : 'Pause ⏸'}</button>`}</div><button class="hostbtn" aria-label="Host controls">👑</button>`;
    document.body.append(r);
    r.querySelector('.hostbtn').onclick = () => crown(!remoteOpen);
    r.querySelectorAll('[data-rm]').forEach(b => (b.onclick = () => { send({ type: '_host', a: b.dataset.rm }); crown(false); }));
  }
}

// A short two-note chime when it becomes your move. Phones only allow sound after a tap, so the first tap anywhere
// (joining counts) unlocks it.
let actx = null;
addEventListener('pointerdown', () => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume?.()?.catch?.(() => {}); } catch {} }, { passive: true });   // iPhone can refuse ("Failed to start the audio device"): no chime then, and no error report
// Tonight's results as a picture to keep or send: drawn on the phone, then handed to the share sheet (or saved).
// It holds only what was on the TV: who won each game and the night's standings.
function keepsakeCanvas(n) {
  const W = 1080, H = 1350, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1b1f5e'); g.addColorStop(1, '#0b0f2c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ffd16622'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 397) % W, (i * 811) % H, 3 + (i % 5) * 3, 0, 7); x.fill(); }
  const fit = (t, max) => { t = String(t); while (t.length > 3 && x.measureText(t).width > max) t = t.slice(0, -2).trimEnd() + '…'; return t; };
  x.textAlign = 'center'; x.fillStyle = '#ffd166'; x.font = '800 44px system-ui,sans-serif'; x.fillText('COUCH COMMOTION', W / 2, 110);
  x.fillStyle = '#b9bfe6'; x.font = '600 34px system-ui,sans-serif'; x.fillText(n.date, W / 2, 162);
  let y = 290;
  if (n.top[0]) {
    x.font = '120px system-ui,sans-serif'; x.fillText(n.top[0][2] || '🏆', W / 2, y); y += 100;
    x.fillStyle = '#fff'; x.font = '800 92px system-ui,sans-serif'; x.fillText(fit(n.top[0][0], W - 160), W / 2, y); y += 62;
    x.fillStyle = '#ffd166'; x.font = '700 40px system-ui,sans-serif'; x.fillText('Champion of the night', W / 2, y); y += 84;
  }
  x.textAlign = 'left';
  n.top.slice(0, 6).forEach(([name, pts], i) => {
    x.fillStyle = i ? '#ffffff14' : '#ffd16633'; x.beginPath(); x.roundRect(120, y - 46, W - 240, 64, 18); x.fill();
    x.fillStyle = '#fff'; x.font = '700 38px system-ui,sans-serif'; x.fillText(`${i + 1}.  ${fit(name, 560)}`, 150, y);
    x.textAlign = 'right'; x.fillStyle = '#ffd166'; x.fillText(`${pts} pts`, W - 150, y); x.textAlign = 'left'; y += 76;
  });
  y += 30; x.fillStyle = '#b9bfe6'; x.font = '800 30px system-ui,sans-serif'; x.fillText('WHO WON WHAT', 120, y); y += 56;
  const moments = (n.moments || []).slice(-2), mRoom = moments.length ? 70 + moments.length * 96 : 0;
  const titles = (n.titles || []).slice(-3), tRoom = titles.length ? 70 + titles.length * 48 : 0;
  const room = Math.max(1, Math.floor((H - 90 - tRoom - mRoom - y) / 52)), games = n.games.slice(-room);
  games.forEach(([game, who]) => {
    x.fillStyle = '#fff'; x.font = '700 34px system-ui,sans-serif'; const gt = fit(game, 420); x.fillText(gt, 120, y);
    x.fillStyle = '#b9bfe6'; x.font = '500 34px system-ui,sans-serif'; x.textAlign = 'right'; x.fillText(fit(who || '—', W - 300 - x.measureText(gt).width), W - 120, y); x.textAlign = 'left'; y += 52;
  });
  if (moments.length) {
    y += 22; x.fillStyle = '#b9bfe6'; x.font = '800 30px system-ui,sans-serif'; x.fillText('BEST OF TONIGHT', 120, y); y += 50;
    moments.forEach(([label, text, who]) => {
      x.fillStyle = '#ffd166'; x.font = '700 28px system-ui,sans-serif'; x.fillText(fit(`${label} · ${who}`, W - 240), 120, y); y += 42;
      x.fillStyle = '#fff'; x.font = 'italic 600 34px system-ui,sans-serif'; x.fillText(fit(`“${text}”`, W - 240), 120, y); y += 54;
    });
  }
  if (titles.length) {
    y += 22; x.fillStyle = '#b9bfe6'; x.font = '800 30px system-ui,sans-serif'; x.fillText('ALSO NOTED', 120, y); y += 50;
    titles.forEach(([title, who]) => { x.fillStyle = '#ffd166'; x.font = '700 32px system-ui,sans-serif'; const tt = fit(title, 560); x.fillText(tt, 120, y); x.fillStyle = '#fff'; x.textAlign = 'right'; x.fillText(fit(who, W - 300 - x.measureText(tt).width), W - 120, y); x.textAlign = 'left'; y += 48; });
  }
  x.textAlign = 'center'; x.fillStyle = '#8a91c4'; x.font = '500 28px system-ui,sans-serif'; x.fillText(`${n.count} game${n.count === 1 ? '' : 's'} played`, W / 2, H - 50);
  return c;
}
async function keepsake(n, btn) {
  try {
    const blob = await new Promise(r => keepsakeCanvas(n).toBlob(r, 'image/png'));
    const file = new File([blob], 'couch-commotion.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Couch Commotion' }); return; }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'couch-commotion.png' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Saved to your downloads');
  } catch (e) { if (e?.name !== 'AbortError') { btn.textContent = 'Could not save the picture'; } }
}
// The share sheet: a preview of the picture, a switch to leave names off, then the phone's own share menu.
let shareOpen = null;
async function shareSheet(m) {
  shareOpen?.remove();
  const el = shareOpen = document.createElement('div'); el.className = 'sharesheet';
  el.innerHTML = '<div class="sharebox"><h3>Share this moment</h3><div class="sharepic"><p class="muted">Making the picture…</p></div><label class="sharenames"><input type="checkbox" id="sn" checked> Show players\' names</label><p class="muted small">Only post names and drawings of people who are happy to be posted.</p><div class="row"><button class="btn" id="sgo" disabled>Share picture</button><button class="btn ghost" id="sx">Close</button></div><div id="clipzone"></div></div>';
  document.body.append(el);
  const close = () => { el.remove(); if (shareOpen === el) shareOpen = null; };
  el.querySelector('#sx').onclick = close; el.onclick = e => { if (e.target === el) close(); };
  try {
    const card = await import('./sharecard.js'); let canvas = null;
    const draw = async () => { canvas = await card.drawCard(m, { names: el.querySelector('#sn').checked }); canvas.className = 'sharecanvas'; el.querySelector('.sharepic').replaceChildren(canvas); el.querySelector('#sgo').disabled = false; };
    await draw(); el.querySelector('#sn').onchange = draw;
    el.querySelector('#sgo').onclick = async () => { try { const how = await card.shareCard(canvas); if (how === 'saved') toast('Saved to your downloads'); close(); } catch (e) { if (e?.name !== 'AbortError') toast('Could not share the picture'); } };
  } catch { el.querySelector('.sharepic').innerHTML = '<p class="muted">Could not make the picture.</p>'; }  // Trial: a short video of the moment. Shown only for moments that have an animation and on phones that can record.
  try {
    const clip = await import('./clip.js'), zone = el.querySelector('#clipzone'), fmt = clip.clipFormat();
    if (!clip.canClip(m)) return;
    if (!fmt) { zone.innerHTML = '<p class="muted small">Video clips are not available on this phone or browser.</p>'; return; }
    zone.innerHTML = '<button class="btn ghost" id="cgo">🎬 Make a video clip (trial)</button>';
    zone.querySelector('#cgo').onclick = async () => {
      zone.innerHTML = '<p class="muted">Recording the clip… <b id="cpct">0%</b></p><div class="clipbar"><i id="cbar"></i></div>';
      try {
        const out = await clip.makeClip(m, { names: el.querySelector('#sn').checked, onProgress: p => { const b = zone.querySelector('#cbar'), t = zone.querySelector('#cpct'); if (b) b.style.width = Math.round(p * 100) + '%'; if (t) t.textContent = Math.round(p * 100) + '%'; } });
        const url = URL.createObjectURL(out.blob);
        zone.innerHTML = `<video class="clipvid" src="${url}" controls playsinline loop></video><p class="muted small">Recorded as <b>${out.ext.toUpperCase()}</b>, ${(out.blob.size / 1048576).toFixed(1)} MB. (Trial: note this line if sharing fails.)</p><button class="btn" id="cshare">Share video</button>`;
        zone.querySelector('#cshare').onclick = async () => { try { const how = await clip.shareClip(out); if (how === 'saved') toast('Saved to your downloads'); } catch (e) { if (e?.name !== 'AbortError') toast('This phone would not share the video'); } };
      } catch (e) { zone.innerHTML = `<p class="muted small">Could not record a clip here (${esc(String(e?.message || e).slice(0, 60))}).</p>`; }
    };
  } catch {}
}
// No long-press menus on the controller: holding is a game gesture here (peek at a role, hold to buzz).
document.addEventListener('contextmenu', e => { if (!e.target.closest?.('input, textarea')) e.preventDefault(); });
document.addEventListener('dragstart', e => e.preventDefault());
// While the on-screen keyboard is up, the phone shows only what the typist needs: the question, the box and the send
// button. The floating extras (host controls, "How to play", the "Your move" banner) step aside until it closes.
// "Keyboard up" means a text box has the cursor AND the visible screen has shrunk; a box that merely has the cursor
// (they often do, as soon as a question appears) changes nothing.
let tallest = 0;
function typingCheck() {
  const vv = window.visualViewport, h = vv ? vv.height : innerHeight;
  tallest = Math.max(tallest, h);
  const box = document.activeElement?.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea');
  const up = !!box && h < tallest - 120;
  if (up && !document.body.classList.contains('typing')) setTimeout(() => (document.activeElement?.closest?.('form') || document.activeElement)?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }), 200);
  const was = document.body.classList.contains('typing');
  document.body.classList.toggle('typing', up);
  if (was !== up) try { fitReach(); } catch {}
}
window.visualViewport?.addEventListener('resize', typingCheck);
addEventListener('resize', typingCheck);
addEventListener('orientationchange', () => { tallest = 0; setTimeout(typingCheck, 400); });
document.addEventListener('focusin', () => setTimeout(typingCheck, 350));
document.addEventListener('focusout', () => setTimeout(typingCheck, 300));
function chime() {
  if (!actx || actx.state !== 'running') return;
  try { [[660, 0], [880, 0.12]].forEach(([f, t]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, actx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.18, actx.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.22); o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.25); }); } catch {}
}

// Phone polish shared by every game: a buzz and a banner when it becomes your turn to do something, a nudge to
// watch the TV when there's nothing to tap, your points the moment you score, and your place at the end.
let aimAt = '', lastBadge = null;   // a reaction aimed at one player (js/tv.js aimReaction)
let couldAct = false, lastGain = 0, lastPay = '', lastPlace = '', remoteOpen = false, lastWin = 0, lastFire = 0;
// A game that redraws its own card between updates (Sort It Out's arrows, a twist list opening) wipes what the shell put on
// it: the "Your move" bar went and the buttons jumped. Put the bar and the gap back before the phone paints.
function keepBar(wrap, bar) {
  new MutationObserver(() => {
    if (app.firstElementChild !== wrap || bar.isConnected) return;
    wrap.prepend(bar); bar.getAnimations().forEach(a => a.finish()); fitReach();
  }).observe(wrap, { childList: true });
}
function polish(v, wrap, isNew) {
  typingCheck();
  // Cards you can tap (Hearts, Color Clash) are not buttons: they carry data-id or role=button only while playable.
  // A button marked data-opt (a side extra, not a move), a link-style button or a cheer is not a reason for "Your move".
  const canAct = !!wrap.querySelector('button:not([disabled]):not(#leave):not([data-opt]):not(.linkbtn):not(.reactbtn):not(.aimchip), input:not([disabled]), textarea, canvas, [data-pad], svg.pad, [data-id]:not(.dim), [role=button]');
  // A bar across the top of every screen says, in one line, whether it is your move and what to do.
  const help = (loaded(v.game) || {}).phoneHelp?.(v) || null;
  const go = help ? !help.wait && (canAct || !!help.must) : canAct;   // must: a move that isn't a button yet (a pin to drop)
  if (go && !couldAct && !v._paused) { buzz([60, 40, 60]); chime(); }
  // One line, and none at all while the host is still talking (the "Listen to the host" bar says it): two stacked
  // bars pushed every game's buttons down a screen (sweep, 1 Dec).
  if (v.phase !== 'over' && v.phase !== 'spectate' && !v._listen) {
    const bar = document.createElement('div');
    let now = help?.now && help.now !== 'Do the step below.' ? help.now : go ? nowDo(v) : '';
    // One message per screen (phone review, 5 Dec): the bar's second line goes when the screen already says the same
    // thing, and a screen whose own heading says "Watch the TV" gets the calm bar even if something can be tapped.
    const words = t => new Set(String(t || '').toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(w => w.length > 3));
    if (now) { const mine = words(now); for (const e of wrap.querySelectorAll(':scope > h2, :scope > p, :scope > .say')) { const w = words(e.textContent); let n = 0; mine.forEach(x => { if (w.has(x)) n++; }); if (mine.size && n >= 3 && n / mine.size >= 0.4) { now = ''; break; } } }
    const soft = go && /^\s*watch the tv/i.test(wrap.querySelector(':scope > h2')?.textContent || '');
    bar.className = 'actbar ' + (go && !soft ? 'go' : 'wait');
    bar.innerHTML = `<b>${go && !soft ? '👉 Your move' : help?.bar || '📺 Watch the TV'}</b>${now ? `<span>${esc(now)}</span>` : ''}`;
    // The card's own heading saying only "Watch the TV" / "Look at the TV!" under the same bar is the message twice.
    if (!(go && !soft)) { const h = wrap.querySelector(':scope > h2'); if (h && /^\W*(watch|look at) the tv\W*$/i.test(h.textContent.replace(/\s+/g, ' ').trim())) h.remove(); }
    wrap.prepend(bar);
    keepBar(wrap, bar);
    // Nothing to tap: show where you stand and let you cheer, instead of an empty screen. A game turns the pad off for
    // a screen with `_nocheer` in its phone view or `calm` from phoneHelp (Match Mates while memorising, 7 Dec).
    if (!go && !v._nocheer && !help?.calm) {
      const st = v._revealWait ? null : v._stand, nth = st && (['', '1st', '2nd', '3rd'][st.n] || st.n + 'th');   // a card still to turn on the TV: no standing yet (8 Dec: Going Once's said "3rd" under the winner card)
      wrap.insertAdjacentHTML('beforeend', `<div class="idle">${st ? `<div class="idlestand"><b>${nth}</b><span>of ${st.of}</span><em>${st.score.toLocaleString()} ${st.score === 1 ? 'pt' : 'pts'}</em></div>` : ''}<p class="muted small">Cheer on the TV</p><div class="reacts">${(v._reacts || []).map(e => `<button class="reactbtn" data-e="${e}">${reactPic(e)}</button>`).join('')}</div></div>`);
      if (v._others?.length) {
        if (!v._others.includes(aimAt)) aimAt = '';
        wrap.querySelector('.idle')?.insertAdjacentHTML('beforeend', `<div class="aimrow"><small>Aim at:</small>${['', ...v._others].map(n => `<button class="aimchip ${aimAt === n ? 'on' : ''}" data-aim="${esc(n)}">${n ? esc(n) : 'Everyone'}</button>`).join('')}</div>`);
        wrap.querySelectorAll('[data-aim]').forEach(b => (b.onclick = () => { aimAt = b.dataset.aim; wrap.querySelectorAll('[data-aim]').forEach(x => x.classList.toggle('on', x === b)); }));
      }
      wrap.querySelectorAll('.idle [data-e]').forEach(b => (b.onclick = () => { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); room?.send({ t: 'react', pid, e: b.dataset.e, ...(aimAt ? { to: aimAt } : {}) }); }));
    }
  }
  helpButton(v, help, isNew);
  phoneClock(v);
  flagButton(v);
  couldAct = canAct;
  if (v._final && isNew) toast(typeof v._final === 'string' ? v._final : 'Final round!', 'gold');
  // Points won: a happy buzz. Points lost: two firm buzzes (sweep, 1 Dec: right and wrong should feel different).
  // Your own result card (payCard in js/ui.js): one buzz the first time each card shows. It carries the points, so the
  // points toast doesn't buzz again on top of it.
  const pay = wrap.querySelector('[data-pay]'), payNew = pay && pay.dataset.pay !== lastPay;
  if (payNew) { lastPay = pay.dataset.pay; buzz(pay.hasAttribute('data-pay-good') ? [30, 30, 30, 30, 140] : [120]); }
  const newGain = !!v._gain && v._gain.id !== lastGain, shownBig = youCard(v, wrap, go, help, newGain, isNew);
  if (newGain) { lastGain = v._gain.id; if (v._gain.n > 0) { if (!shownBig) toast('+' + v._gain.n.toLocaleString(), 'gain'); if (!pay) buzz([30, 30, 30, 30, 120]); roomGlow('up'); } else { if (!shownBig) toast('−' + Math.abs(v._gain.n).toLocaleString(), 'loss'); if (!pay) buzz([160, 90, 160]); roomGlow('down'); } }
  if (v._place?.even && v.phase === 'over') {
    // Nobody pulled ahead: say so, over whatever the game's own end screen said about places.
    const h = wrap.querySelector('h2'), say = wrap.querySelector('h2 ~ p.say, h2 ~ p.muted');
    if (h) { h.className = ''; h.textContent = v._place.zero ? 'Nobody scored this time' : 'A dead heat!'; }
    if (say) say.textContent = v._place.zero ? 'Everyone finished on zero.' : 'Everyone finished level.';
    lastPlace = '';
  } else if (v._place && v.phase === 'over') {
    const key = v._place.n + '/' + v._place.of;
    const nth = ['', '1st', '2nd', '3rd'][v._place.n] || v._place.n + 'th';
    wrap.insertAdjacentHTML('afterbegin', `<div class="myplace p${Math.min(v._place.n, 4)}">${youFace(v, v._place.n <= 3 && v._place.n < v._place.of ? 'happy' : v._place.n === v._place.of ? 'sad' : 'neutral')}<b>${v._place.n === 1 ? '🏆 ' : ''}${v._place.tie ? 'Tied ' : ''}${nth}</b><span>of ${v._place.of}</span></div>`);
    if (key !== lastPlace) { lastPlace = key; if (v._place.n === 1) { buzz([80, 60, 80, 60, 200]); roomGlow('win'); } }
  } else lastPlace = '';
  if (v.phase === 'over') showInvite(wrap);
  partyBits(v, wrap);
}

// Your own character, big, on your phone after every round (22 Dec, from looking at other party games: the phone's
// result was text over an empty screen). It jumps with your points, droops when you lost some or when most of the room
// scored and you didn't, and shrugs it off when only a few did (js/tv.js `_flat`). A game's own result card (payCard) keeps its words and points and the
// character stands on it. Only on a screen with nothing to tap, and it gives way first on a small phone (fitReach).
const youFace = (v, mood) => {
  const f = v._me?.[0]; if (!f) return '';
  const pic = store.get('pg-draw'), src = f[0] === '~' ? avatarUrl(+f.slice(1), mood) : pic && /^data:image|^https?:/.test(pic) ? pic : '';
  return `<i class="youface ${mood}${src ? '' : ' emoji'}${f[0] !== '~' && src ? ' pic' : ''}" aria-hidden="true">${src ? `<img alt="" src="${esc(src)}">` : esc(f)}</i>`;
};
let youNow = { step: '', n: 0, at: 0, id: 0 }, lastFlat = 0;   // the moment on show: the step it belongs to, its points
function youCard(v, wrap, go, help, newGain, isNew) {
  const step = v.game + '|' + v.phase + '|' + (v.round || ''), pay = wrap.querySelector('[data-pay]');
  const flat = v._flat && v._flat.id !== lastFlat; if (flat) lastFlat = v._flat.id;
  if (isNew) youNow = { step, n: 0, at: 0 };
  if (newGain) youNow = { step, n: (youNow.step === step && Date.now() - youNow.at < 12000 ? youNow.n : 0) + v._gain.n, at: Date.now(), fresh: true };
  else if (flat && !youNow.at) youNow = { step, n: 0, at: Date.now(), fresh: true, most: v._flat.most };
  if (v.phase === 'over' || v._listen || v._revealWait || v._nocheer || help?.calm) return false;
  if (pay) {
    pay.insertAdjacentHTML('beforebegin', `<div class="youcard onpay">${youFace(v, pay.hasAttribute('data-pay-good') ? 'happy' : 'sad')}</div>`);
    if (pay.dataset.pay !== youNow.pay) youNow.pay = pay.dataset.pay; else pay.previousElementSibling.classList.add('still');
    return !!pay.querySelector(':scope > span');
  }
  // Points scored mid-turn on a screen that stays (a long guessing step) bow out after a while.
  if (go || !youNow.at || youNow.step !== step || Date.now() - youNow.at > 15000) return false;
  const n = youNow.n, html = `<div class="youcard ${n > 0 ? 'up' : n < 0 ? 'down' : 'flat'}${youNow.fresh ? '' : ' still'}">${youFace(v, n > 0 ? 'happy' : n < 0 || youNow.most ? 'sad' : 'neutral')}<b>${n ? (n > 0 ? '+' : '−') + Math.abs(n).toLocaleString() : 'No points<br>this time'}</b></div>`;
  youNow.fresh = false;
  const idle = wrap.querySelector(':scope > .idle');
  if (idle) idle.insertAdjacentHTML('beforebegin', html); else wrap.insertAdjacentHTML('beforeend', html);
  return true;
}

// Party extras (js/tv.js partyFor): your phone celebrates your round, your streak, the comeback box, the prize
// machine and your victory pose.
function partyBits(v, wrap) {
  if (v._win && v._win !== lastWin) { const first = !lastWin; lastWin = v._win; if (!first) youWon(); }
  // Stadium moment (5 Dec): when a team game is won, every phone in the room flashes the winning team's color at once.
  if (!!v._sock !== hadSock && v.game) { hadSock = !!v._sock; if (hadSock) toast('🧦 You have the Odd Sock! Stop standing alone to pass it on.', 'lose'); }
  if (v._teamFlash && v._teamFlash.id !== lastTeamFlash) { lastTeamFlash = v._teamFlash.id; teamFlash(v._teamFlash); }
  if (v._fire && v._fire !== lastFire) { lastFire = v._fire; if (v._fire >= 3) toast(`🔥 On fire! ${v._fire} in a row`, 'gold'); } else if (!v._fire) lastFire = 0;
  if (v._badge && v._badge.id !== lastBadge) { const first = lastBadge === null; lastBadge = v._badge.id; if (!first || v.phase === 'over') { toast(v._badge.t, 'gold'); buzz([40, 40, 40, 40, 160]); } }
  if (v._comeback) {
    wrap.insertAdjacentHTML('afterbegin', `<div class="comeback"><h2>🎁 Comeback chance!</h2><p class="say">Pick a box. One holds 10%, one 20%, one 30% of ${esc(v._comeback.leader)}'s score.</p><div class="cbboxes">${[0, 1, 2].map(i => `<button class="cbbox" data-cb="${i}">🎁</button>`).join('')}</div></div>`);
    wrap.querySelectorAll('[data-cb]').forEach(b => (b.onclick = () => { wrap.querySelectorAll('[data-cb]').forEach(x => (x.disabled = true)); b.classList.add('open'); buzz([40, 40, 120]); send({ type: '_comeback', i: +b.dataset.cb }); }));
  }
  if (v._crank) {
    wrap.insertAdjacentHTML('afterbegin', `<div class="crankcard"><h2>🎁 Prize capsules</h2><p class="muted">You have 🎟 ${v._crank} tickets. 3 for a capsule.</p><button class="btn solvebig" id="crank">Turn the handle!</button></div>`);
    wrap.querySelector('#crank').onclick = e => { e.currentTarget.disabled = true; buzz([20, 20, 20, 20, 20, 20, 150]); send({ type: '_crank' }); };
  }
  if (v._pose) {
    wrap.insertAdjacentHTML('afterbegin', `<div class="posecard"><p class="muted">🏆 You won! Pick your victory pose for the TV</p><div class="poses">${v._pose.poses.map(([k, e, n]) => `<button class="posebtn ${v._pose.mine === k ? 'on' : ''}" data-pose="${k}"><span>${e}</span><small>${esc(n)}</small></button>`).join('')}</div></div>`);
    wrap.querySelectorAll('[data-pose]').forEach(b => (b.onclick = () => { buzz([30]); send({ type: '_pose', k: b.dataset.pose }); }));
  }
}
// Your round: fireworks on your phone, a buzz and a big YOU!
// Room glow (Tom, 5 Dec, from looking at other TV party games): the phone's whole screen washes with colour the moment
// the TV lands the points, so in a dim room the phones light up the players' faces: warm gold for points, a faint red
// for a loss, a long gold pulse for the night's winner. Opacity only (cheap on any phone); off with reduced motion.
let lastTeamFlash = 0, hadSock = false;
function teamFlash(f) {
  if ((matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'))) return;
  document.querySelector('.teamflash')?.remove();
  const el = document.createElement('div'); el.className = 'teamflash'; el.setAttribute('aria-hidden', 'true'); el.style.setProperty('--c', f.c);
  el.innerHTML = `<b>${esc(f.label || '')}</b>`;
  document.body.append(el); buzz([120, 80, 120, 80, 200]); setTimeout(() => el.remove(), 2800);
}
function roomGlow(kind) {
  if ((matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'))) return;
  document.querySelector('.roomglow')?.remove();
  const el = document.createElement('div'); el.className = 'roomglow ' + kind; el.setAttribute('aria-hidden', 'true');
  document.body.append(el); setTimeout(() => el.remove(), kind === 'win' ? 3400 : 1300);
}
function youWon() {
  document.querySelector('.youwon')?.remove();
  const el = document.createElement('div'); el.className = 'youwon';
  el.innerHTML = '<b>YOU!</b><small>Best of the round</small>' + Array.from({ length: 14 }, (_, i) => `<i style="--a:${(i * 360) / 14}deg;--d:${(i % 3) * 0.12}s"></i>`).join('');
  document.body.append(el); buzz([60, 40, 60, 40, 200]); roomGlow('best');
  try { chime(); } catch {}
  setTimeout(() => el.remove(), 1900);
}

// Waiting-room survey (js/tv.js): a broad question at a time while people join. The answer box keeps what's typed
// when the lobby redraws (someone joins), and keeps the keyboard up.
let surveyText = { i: -1, t: '' };
function surveyCard(v) {
  const sv = v._survey, panel = app.querySelector('.panel'); if (!sv || !panel) return;
  const box = document.createElement('div'); box.className = 'survey';
  // Under who is here (the team picker when there is one, then the players), before the other extras (DESIGN rule 16).
  const put = () => { const r = panel.querySelector('.teampick') || panel.querySelector('.roster'); if (r) r.after(box); else panel.append(box); };
  if (sv.done) { box.innerHTML = '<p class="muted small">📋 Thanks! Your survey answers are in. Watch for them in Crowd Pleaser.</p>'; put(); return; }
  if (surveyText.i !== sv.i) surveyText = { i: sv.i, t: '', open: surveyText.open };
  // Folded to one line you tap to open (8 Dec, Tom: decision C065), so the lobby stays short. It stays open once opened.
  if (!surveyText.open) {
    box.classList.add('closed');
    box.innerHTML = `<button class="svopen" type="button">📋 Quick survey <span class="muted small">· tap to answer</span></button>`;
    put(); box.querySelector('.svopen').onclick = () => { surveyText.open = true; surveyText.focus = true; surveyCard(v); box.remove(); };
    return;
  }
  box.innerHTML = `<p class="svhead">📋 Quick survey <span class="muted small">${sv.n} of ${sv.of} · while we wait</span></p><form id="svf"><label for="svt">${esc(sv.q)}</label><input id="svt" maxlength="40" autocomplete="off" placeholder="Your answer" ${/^(how many|how much|how old|how long|what year|what age)/i.test(sv.q) ? 'inputmode="decimal"' : ''} value="${esc(surveyText.t)}"><div class="row"><button class="btn" type="submit" ${surveyText.t.trim() ? '' : 'disabled'}>Send</button><button class="btn ghost" type="button" data-svskip>Skip</button></div><p class="muted small">No names. Your room's answers turn up in Crowd Pleaser.</p></form>`;
  put();
  const inp = box.querySelector('#svt'), sub = box.querySelector('[type=submit]'), had = surveyText.focus;
  inp.oninput = () => { surveyText.t = inp.value; sub.disabled = !inp.value.trim(); };
  inp.onfocus = () => (surveyText.focus = true); inp.onblur = () => (surveyText.focus = false);
  if (had) { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } catch {} }
  box.querySelector('#svf').onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; surveyText = { i: -1, t: '', open: true }; send({ type: 'survey', i: sv.i, text: t }); };
  box.querySelector('[data-svskip]').onclick = () => { surveyText = { i: -1, t: '', open: true }; send({ type: 'survey', i: sv.i, text: '' }); };
}

// What's next? (next-game vote, js/tv.js): vote for a card or suggest any game this TV can play. The Picker's tap
// decides. A small clock shows once the first vote is in.
let nvTimer = 0;
function nextPanel(v, wrap) {
  const n = v._next, nm = id => info(id)?.name || id, t = n.tally || {};
  const box = document.createElement('div'); box.className = 'nextvote' + (n.picker ? ' picker' : '');
  box.innerHTML = `<h3>${n.picker ? '👑 You pick what\'s next' : 'What\'s next?'}</h3>
    <p class="muted small">${n.picker ? 'See the votes, then tap a game to play it.' : `Vote! ${n.pickerName ? `👑 ${esc(n.pickerName)} has the final say.` : 'Most votes wins.'}`} <span class="nvleft"></span></p>
    <div class="nvopts">${n.opts.map(id => `<button class="nvopt ${n.mine === id ? 'on' : ''}" data-nv="${esc(id)}"><b>${id === n.same ? '🔁 Play again' : esc(nm(id))}</b><small>${t[id] ? `${t[id]} vote${t[id] > 1 ? 's' : ''}` : n.picker ? 'no votes yet' : ''}${n.mine === id ? ' · your vote' : ''}</small></button>`).join('')}</div>
    <label class="nvmore muted small">Or suggest another <select><option value="">Choose a game…</option>${n.ok.filter(id => !n.opts.includes(id)).map(id => [id, nm(id)]).sort((a, b) => a[1].localeCompare(b[1])).map(([id, name]) => `<option value="${esc(id)}">${esc(name)}</option>`).join('')}</select></label>`;
  const go = id => { if (!id) return; buzz(30); send({ type: n.picker ? 'nextPick' : 'nextVote', id }); box.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.nv === id)); };
  box.querySelectorAll('[data-nv]').forEach(b => (b.onclick = () => go(b.dataset.nv)));
  box.querySelector('select').onchange = e => { const id = e.target.value; if (id) send({ type: 'nextVote', id }); if (n.picker && id) send({ type: 'nextPick', id }); };
  clearInterval(nvTimer);
  if (n.until) { const left = box.querySelector('.nvleft'); const tk = () => { const s = Math.max(0, Math.ceil((n.until - Date.now()) / 1000)); left.textContent = `⏱ 0:${String(s).padStart(2, '0')}`; }; tk(); nvTimer = setInterval(tk, 500); }
  const place = wrap.querySelector('.myplace'); if (place) place.after(box); else wrap.prepend(box);
}

// After a game, guests get "Host this at your place" (js/invite.js). Not on the phone that is hosting the game itself.
function showInvite(into, before = null) {
  if (!into || store.get('pg-phonehost') || params.has('local') && !params.has('invite')) return;   // automated tests skip it unless they ask
  const c = inviteCard(); if (!c) return;
  if (before) into.insertBefore(c, before); else into.append(c);
}

// Time left, on every phone (Tom, 1 Dec): a slim bar at the top while people are answering against a clock. The last
// five seconds go red and buzz; just before the end, an answer you've started is sent for you (a game marks its send
// button with data-autolock and keeps it disabled while there's nothing to send).
let tlSeen = { k: '', at: 0, ms: 0, locked: false }, tlTimer = 0;
// Older browsers (iPads before Safari 16) have no requestSubmit: a typed answer was lost when time ran out (20 Dec).
const submitForm = f => (f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
function phoneClock(v) {
  let bar = document.getElementById('phclock');
  document.body.classList.toggle('hasclock', !!v._tl);   // the page moves down to make room for it (3 Dec: it sat on top of text)
  if (!v._tl) { bar?.remove(); clearInterval(tlTimer); tlSeen.k = ''; return; }
  if (tlSeen.k !== v._tl.k) tlSeen = { k: v._tl.k, at: Date.now(), ms: v._tl.ms, locked: false };
  if (!bar) { bar = document.createElement('div'); bar.id = 'phclock'; bar.innerHTML = '<i></i><b></b>'; document.body.append(bar); }
  clearInterval(tlTimer);
  const tick = () => {
    const left = tlSeen.ms - (Date.now() - tlSeen.at), sec = Math.max(0, Math.ceil(left / 1000));
    bar.querySelector('b').textContent = `⏱ ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    bar.querySelector('i').style.width = Math.max(0, Math.min(100, (100 * left) / tlSeen.ms)) + '%';
    bar.classList.toggle('hurry', sec <= 5);
    burnTick(app, left);   // points that count down with the clock (js/ui.js)
    if (sec <= 5 && sec >= 1 && bar.dataset.b !== String(sec)) { bar.dataset.b = sec; buzz(25); }
    if (left < 1300 && !tlSeen.locked) {
      tlSeen.locked = true;
      // A form with something typed in it is sent as it stands; otherwise a game's own lock-in button, if it is ready.
      const f = [...document.querySelectorAll('#app form')].find(f => [...f.querySelectorAll('input:not([type]),input[type=text],input[type=number],input[type=search],textarea')].some(i => i.value.trim()));
      const b = !f && document.querySelector('#app [data-autolock]:not([disabled])');
      if (f) { submitForm(f); toast('⏱ Sent for you', 'gain'); } else if (b) { b.click(); toast('⏱ Sent for you', 'gain'); }
    }
    if (left <= 0) clearInterval(tlTimer);
  };
  tick(); tlTimer = setInterval(tick, 250);
}

// 🚩 Flag this (Tom, 1 Dec): on a tester's TV, every phone gets a small flag button. Tap it the moment something
// feels off: pick a quick tag or two, say or type what happened (the keyboard's microphone works), send. The TV saves
// it with the game and the exact step, for Claude to read on the admin page.
const FLAG_TAGS = ['🐞 Bug', '😕 Confusing', '🐢 Too slow', '⚡ Too fast', '😐 Not fun', '🎨 Looks off', '❤️ Love this'];
// Pull It Off, the all-night side game (5 Dec): a 🕵️ button on every screen while it runs. It opens your three
// secret missions (Done / Swap) and any claim you can cry foul on; it pulses when someone claims one.
let sideV = null, sideClaims = '', sideNudge = -1;   // -1: not seen yet, so a reload doesn't nudge
function sideButton(v) {
  sideV = v?._side && v._side.phase === 'play' ? v._side : null;
  let btn = document.getElementById('sidebtn');
  if (!sideV) { btn?.remove(); document.getElementById('sidesheet')?.remove(); return; }
  const open = sideV.claims.filter(c => !c.mine && !c.fouled);
  if (!btn) { btn = Object.assign(document.createElement('button'), { id: 'sidebtn', title: 'Secret missions' }); btn.setAttribute('aria-label', 'Secret missions'); document.body.append(btn); btn.onclick = () => sideSheet(true); }
  btn.innerHTML = `🕵️${open.length ? `<i>${open.length}</i>` : ''}`;
  const key = open.map(c => c.id).join(',');
  if (key && key !== sideClaims) { btn.classList.remove('ping'); void btn.offsetWidth; btn.classList.add('ping'); buzz(30); }
  sideClaims = key;
  // The 10-minute nudge (review 19 Dec): a reminder that the missions are still waiting.
  if (sideNudge >= 0 && sideV.nudge > sideNudge && sideV.missions.length) { btn.classList.remove('ping'); void btn.offsetWidth; btn.classList.add('ping'); buzz(30); toast(`🕵️ ${sideV.missions.length} secret mission${sideV.missions.length === 1 ? '' : 's'} waiting`); }
  sideNudge = sideV.nudge || 0;
  if (document.getElementById('sidesheet')) sideSheet(false);
}
function sideSheet(fresh) {
  let sh = document.getElementById('sidesheet');
  if (!sideV) { sh?.remove(); return; }
  if (!sh) { if (!fresh) return; sh = document.createElement('div'); sh.id = 'sidesheet'; document.body.append(sh); sh.onclick = e => { if (e.target === sh) sh.remove(); }; }
  const v = sideV, claims = v.claims.filter(c => !c.mine);
  sh.innerHTML = `<div class="sidebox"><h3>🕵️ Secret missions</h3><p class="muted">${v.score} point${v.score === 1 ? '' : 's'} · pull one off without anyone noticing, then tap Done.</p>${claims.length ? `<div class="sidefoul">${claims.map(c => `<div><b>${esc(c.name)}</b> says they did it: <i>${esc(c.text)}</i>${c.fouled ? '<em>Foul called</em>' : `<button class="btn ghost small" data-foul="${c.id}">Foul! I saw that</button>`}</div>`).join('')}</div>` : ''}${v.missions.map(m => `<div class="sidem"><span><b>${'★'.repeat(m.pts)}</b> ${esc(m.text)}</span><div class="row"><button class="btn small" data-done="${m.m}">Done</button>${v.swaps ? `<button class="btn ghost small" data-swap="${m.m}">Swap (${v.swaps})</button>` : ''}</div></div>`).join('')}<button class="btn ghost" id="sideclose">Close</button></div>`;
  sh.querySelector('#sideclose').onclick = () => sh.remove();
  sh.querySelectorAll('[data-done]').forEach(b => (b.onclick = () => { send({ type: '_side', a: { type: 'done', m: Number(b.dataset.done) } }); toast('🕵️ Claimed! Others have a few seconds to cry foul.', 'gain'); sh.remove(); }));
  sh.querySelectorAll('[data-swap]').forEach(b => (b.onclick = () => send({ type: '_side', a: { type: 'swap', m: Number(b.dataset.swap) } })));
  sh.querySelectorAll('[data-foul]').forEach(b => (b.onclick = () => { send({ type: '_side', a: { type: 'foul', id: Number(b.dataset.foul) } }); b.disabled = true; }));
}
// A sheet open over the game (flag, how to play, secret missions) keeps the keyboard: a game's screen that redraws under it
// and focuses its own answer box no longer takes the typing (Tom, 21 Dec: his flag note "Don't know we need wipes" went
// into Crowd Pleaser as his answer).
const ownFocus = HTMLElement.prototype.focus;
HTMLElement.prototype.focus = function (...a) { const sh = document.querySelector('#flagsheet, #helpsheet, #sidesheet'); if (sh && !sh.contains(this)) return; return ownFocus.apply(this, a); };
function flagButton(v) {
  let btn = document.getElementById('flagbtn');
  if (!v._flag || !v.game) { btn?.remove(); return; }
  if (!btn) { btn = Object.assign(document.createElement('button'), { id: 'flagbtn', textContent: '🚩', title: 'Flag this moment' }); btn.setAttribute('aria-label', 'Flag this moment'); document.body.append(btn); }
  btn.onclick = async () => {
    if (document.getElementById('flagsheet')) return;
    // A picture of this phone's screen as it is now, before the flag sheet covers it; sent along with the note.
    let shot = null;
    try {
      if (!window.html2canvas) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'js/vendor/html2canvas-pro.min.js'; s.onload = res; s.onerror = rej; document.head.append(s); });
      const snap = () => Promise.race([window.html2canvas(document.body, { scale: Math.min(1, 360 / innerWidth), logging: false, backgroundColor: '#14123a', x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, windowWidth: innerWidth, windowHeight: innerHeight, ignoreElements: el => el.id === 'flagbtn',
        onclone: d => d.head.append(Object.assign(d.createElement('style'), { textContent: [...document.styleSheets].map(sh => { try { return [...sh.cssRules].map(r => r.cssText).join('\n'); } catch { return ''; } }).join('\n') + '\n*,*::before,*::after{animation:none!important;transition:none!important}' })) }), new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 4000))]);   // the page's styles copied in, so a slow stylesheet can't leave the picture unstyled
      // Some pictures still came out unstyled (2 Dec, two of Tom's flags): an unstyled picture is nearly all one
      // background colour, so it is taken again once.
      const bare = cv => { try { const g = cv.getContext('2d'), { width: w, height: h } = cv, d = g.getImageData(0, 0, w, h).data; let same = 0, n = 0; for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) { const i = (y * w + x) * 4; n++; if (Math.abs(d[i] - 20) < 6 && Math.abs(d[i + 1] - 18) < 6 && Math.abs(d[i + 2] - 58) < 6) same++; } return same / n > 0.85; } catch { return false; } };
      let c = await snap(); if (bare(c)) { await new Promise(r => setTimeout(r, 250)); c = await snap(); }
      shot = c.toDataURL('image/jpeg', 0.6); if (shot.length > 110000) shot = c.toDataURL('image/jpeg', 0.4); if (shot.length > 110000) shot = null;
    } catch {}
    const sh = document.createElement('div'); sh.id = 'flagsheet';
    sh.innerHTML = `<div class="hs"><h2>🚩 Flag this moment</h2><p class="muted small">The TV notes the game and the exact step. Add anything that helps.</p>
      <div class="flagtags">${FLAG_TAGS.map(t => `<button type="button" class="chip" data-tag="${esc(t)}">${t}</button>`).join('')}</div>
      <textarea id="flagt" maxlength="380" rows="3" placeholder="What happened? Tap the 🎤 on your keyboard to say it."></textarea>
      <div class="row"><button class="btn" id="flagsend">Send</button><button class="btn ghost" id="flagno">Cancel</button></div></div>`;
    document.body.append(sh);
    const tags = new Set();
    sh.querySelectorAll('[data-tag]').forEach(b => (b.onclick = () => { const t = b.dataset.tag; if (tags.has(t)) tags.delete(t); else tags.add(t); b.classList.toggle('on', tags.has(t)); }));
    sh.querySelector('#flagno').onclick = () => sh.remove();
    sh.onclick = e => { if (e.target === sh) sh.remove(); };
    sh.querySelector('#flagsend').onclick = () => {
      const text = sh.querySelector('#flagt').value.trim();
      if (!text && !tags.size) { sh.querySelector('#flagt').focus(); return; }
      send({ type: '_flag', tags: [...tags], text, ...(shot ? { shot } : {}) }); sh.remove(); toast('🚩 Sent. Thanks!', 'gain'); buzz(40);
    };
  };
}
// "How to play" is one tap away on every screen, and opens by itself the first time someone plays a game.
let helpOpen = null;
function helpButton(v, help, isNew) {
  // No floating button (phone review, 5 Dec): it sat on top of the last button on full screens. It is the first
  // thing in the ⋯ menu instead, and still opens by itself the first time a phone plays a game.
  document.getElementById('helpbtn')?.remove();
  if (!v.game || !v._how) { helpOpen = null; return; }
  const open = () => {
    document.getElementById('helpsheet')?.remove();
    const sh = document.createElement('div'); sh.id = 'helpsheet';
    sh.innerHTML = `<div class="hs"><h2>${esc(v._name || 'How to play')}</h2>${help?.role ? `<button class="hsrole hid" id="hsrole"><span class="cover">🤫 Tap to show your secret role tips (hide your screen first)</span><span class="secret">${esc(help.role)}${help.goal ? `<br><br>🎯 ${esc(help.goal)}` : ''}</span></button>` : ''}<h3>How a round goes</h3><ol>${(help?.steps || v._how).map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="muted">Your phone always shows a bar at the top: <b>👉 Your move</b> means tap something now. <b>📺 Watch the TV</b> means wait. These steps are always under <b>⋯</b>, top left.</p><button class="btn" id="hsok">Got it</button></div>`;
    document.body.append(sh);
    sh.querySelector('#hsok').onclick = () => sh.remove();
    const hr = sh.querySelector('#hsrole'); if (hr) hr.onclick = () => hr.classList.toggle('hid');
    sh.onclick = e => { if (e.target === sh) sh.remove(); };
  };
  helpOpen = open;
  const key = 'pg-seen-' + v.game;
  if (isNew && !localStore.get(key) && (!params.has('local') || params.has('help'))) { localStore.set(key, 1); open(); }   // automated tests skip the pop-up unless they ask for it
}
function toast(text, cls) {
  const t = Object.assign(document.createElement('div'), { className: 'ptoast ' + cls + (text.length > 22 ? ' long' : ''), textContent: text });
  document.body.append(t); setTimeout(() => t.remove(), 1900);
}

// No-TV play: this phone runs the game itself. The TV page is loaded unseen in a tiny frame, makes a room, and tells
// us the code; then this phone joins that room like any other player.
function startHost(fresh) {
  document.getElementById('pghost')?.remove();
  const f = Object.assign(document.createElement('iframe'), { id: 'pghost', title: 'Game host', allow: 'autoplay' });
  f.src = `tv.html?phonehost=1${fresh ? '&newroom=1' : ''}${params.has('local') ? '&local=1' : ''}`;
  if (fresh) app.innerHTML = '<div class="panel"><h2>Setting up your game…</h2></div>';
  document.body.append(f);
  store.set('pg-phonehost', 1);
}
addEventListener('message', e => {
  if (e.origin !== location.origin || e.data?.pg !== 'host' || !/^[A-Z]{4}$/.test(e.data.code || '') || !document.getElementById('pghost')) return;
  if (room && code === e.data.code) return;
  try { room?.close(); } catch {} room = null; lastView = ''; heard = 0; clearInterval(hello);
  code = e.data.code; store.set('pg-code', code); join();
});
// A way out from any screen (Tom, 1 Dec: stuck in his own TV's party, wanting to join another): a small ⋯ button,
// top left, opens "Leave this party"; the second tap leaves and goes back to the join screen.
// Phone design rules, the same on every game screen (phone review, 5 Dec; DESIGN.md "Phone screens"):
//  1. The card fills the screen. What you read is at the top; what you tap is at the bottom, in thumb reach.
//     A gap opens above the first thing that can be tapped (or a map grows to fill the room).
//  2. Nothing floats over the game. Host and tester buttons sit in a bar of their own at the bottom; other phones
//     have no bar. How to play is in the ⋯ menu.
const REACH = 'button, input, textarea, select, canvas, details, a[href], [data-pad], svg.pad, [data-id], [role=button], .idle';
let reachRO = null, reachRaf = 0;
// The lobby fits one screen too (22 Dec): closer rows, then small name chips, then no game line and no "watch the TV" line.
function fitLobby(panel) {
  if (panel?.classList.contains('audpanel')) {
    document.body.classList.remove('inlobby'); panel.classList.remove('au1', 'au2', 'au3', 'au4', 'au5');
    for (const c of ['au1', 'au2', 'au3', 'au4', 'au5']) { if (document.documentElement.scrollHeight - innerHeight <= 2) break; panel.classList.add(c); }
    return;
  }
  document.body.classList.toggle('inlobby', !!panel?.querySelector(':scope > .lobbyend'));
  if (!document.body.classList.contains('inlobby')) return;
  panel.classList.remove('lb1', 'lb2', 'lb3');
  if (document.body.classList.contains('typing') || panel.querySelector('.facesheet')) return;
  for (const c of ['lb1', 'lb2', 'lb3']) { if (document.documentElement.scrollHeight - innerHeight <= 2) break; panel.classList.add(c); }
}
function fitReach() {
  const panel = app.firstElementChild, inGame = document.body.classList.contains('ingame') && panel?.classList.contains('panel');
  if (inGame && dragOn()) { fitLate = true; return; }   // nothing changes size under a finger that is dragging
  fitLate = false;
  let gap = panel?.querySelector(':scope > .reachgap');
  if (!inGame) { gap?.remove(); fitLobby(panel); return; }
  document.body.classList.remove('inlobby');
  const grow = panel.querySelector('.pdpad, [data-grow]');
  if (grow) { gap?.remove(); gap = null; }
  else {
    // The sample round's frame is a picture of a phone, not buttons to reach: only its Skip button goes to the bottom.
    let anchor = [...panel.children].find(c => !c.matches('.actbar, .listenbar, .reachgap, .myplace, .sampleph') && (c.matches(REACH) || c.querySelector(REACH))) || null;
    // A header row that belongs to the grid under it (Bingo's B-I-N-G-O) moves down with it; the gap goes above both.
    while (anchor?.previousElementSibling?.matches('[class$="-head"], [data-with-next]')) anchor = anchor.previousElementSibling;
    if (!gap) { gap = document.createElement('div'); gap.className = 'reachgap'; gap.setAttribute('aria-hidden', 'true'); }
    if (gap.parentElement !== panel || gap.nextElementSibling !== anchor) panel.insertBefore(gap, anchor);
  }
  if (gap) gap.style.height = '0px'; if (grow) grow.style.height = '';
  // A drawing pad somebody has drawn on keeps its size until the drawing is over (26 Dec, Tom, Sketchy Alibi: "it allowed me
  // to start drawing, then resized the screen"): whatever comes or goes around it, the lines stay under the finger.
  const sq = panel.querySelector('#skc, .shwheel'), kept = sq && +sq.dataset.size <= sq.parentElement.clientWidth ? +sq.dataset.size : 0; if (sq) sq.style.width = sq.style.maxWidth = kept ? kept + 'px' : '';
  const field = panel.querySelector('.mdcv, .bopad, .tipad'); if (field) field.style.height = field.style.width = '';
  panel.classList.remove('tight', 'tighter', 'tightest'); panel.style.zoom = '';
  if (document.body.classList.contains('typing')) return;   // keyboard up: the screen stays compact
  // A screen that would run past the bottom gives way in steps, the same way in every game: closer spacing and a
  // smaller picture; then no standing and no "Aim at" row; then no cheer row at all. Only then does it scroll.
  for (const c of ['tight', 'tighter', 'tightest']) { if (document.documentElement.scrollHeight - innerHeight <= 2) break; panel.classList.add(c); }
  // Last step before scrolling (22 Dec): the whole card a little smaller, down to 84%. Not where a finger draws, aims or
  // drags: older iPhones measure those boxes wrongly while a page is zoomed.
  if (!sq && !grow && !field && !panel.querySelector('canvas, svg.pad, [data-pad], .lulist, .swipe'))
    for (const z of [0.95, 0.9, 0.84]) { if (document.documentElement.scrollHeight - innerHeight <= 2) break; panel.style.zoom = z; }
  // A playing field (Medal Rush, Bump Off, the ice floes) gives up some height too, but stays big enough to aim on.
  if (field) { const o = document.documentElement.scrollHeight - innerHeight, r = field.getBoundingClientRect(); if (o > 2) { const h = Math.max(150, Math.floor(r.height - o - 2)); field.style.height = h + 'px'; if (field.matches('.bopad')) field.style.width = h + 'px'; } }
  // A map that grows also gives way (Map Dart at 375×667 with a twist row scrolled 114 px; review 8 Dec).
  const over0 = document.documentElement.scrollHeight - innerHeight;
  if (grow && over0 > 2) grow.style.height = Math.max(140, Math.floor(grow.getBoundingClientRect().height - over0 - 1)) + 'px';
  // Your character after a round (youCard) takes the free room first, up to about half the width of the phone.
  const you = panel.querySelector('.youcard .youface');
  if (you) {
    you.style.removeProperty('--yf');
    const free = innerHeight - (app.getBoundingClientRect().bottom + scrollY), w = you.offsetWidth, words = you.parentElement.querySelector(':scope > b'), max = Math.min(220, innerWidth * 0.5, you.parentElement.clientWidth - (words ? words.offsetWidth + 26 : 0));
    if (w && free > 24 && w < max) { you.style.setProperty('--yf', Math.floor(Math.min(max, w + free - 16)) + 'px'); if (document.documentElement.scrollHeight - innerHeight > 2) you.style.removeProperty('--yf'); }
  }
  // The two big picture cards (js/pick2.js) are as tall as the room left, up to about square.
  const two = panel.querySelector('.pick2, .opts.duo');
  if (two) {
    panel.style.removeProperty('--ph');
    const h = two.firstElementChild.offsetHeight, sets = panel.querySelectorAll('.pick2, .opts.duo').length, free = Math.floor((innerHeight - (app.getBoundingClientRect().bottom + scrollY)) / sets), to = Math.min(two.clientWidth * (two.matches('.duo') ? .5 : .62), h + free - 4);
    if (h && free > 12 && to > h) { panel.style.setProperty('--ph', Math.floor(to) + 'px'); if (document.documentElement.scrollHeight - innerHeight > 2) panel.style.removeProperty('--ph'); }
  }
  // A drawing pad or color wheel is as big as the room left for it (22 Dec: Sketch Telephone's pad sat at 136 px over an
  // empty half screen on a tall phone, and Hue Knew?'s Lock button fell below the fold on a short one).
  if (sq && !kept) { const w = sq.getBoundingClientRect().width, room = Math.floor(innerHeight - (app.getBoundingClientRect().bottom + scrollY)), cs = getComputedStyle(sq.parentElement), to = Math.min(sq.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), 440, Math.max(88, w + room - 2)); if (Math.abs(to - w) > 4) sq.style.width = sq.style.maxWidth = to + 'px'; }
  const extra = Math.floor(innerHeight - (app.getBoundingClientRect().bottom + scrollY));
  if (extra > 12) {
    const set = n => { if (grow) grow.style.height = Math.max(0, Math.floor(n)) + 'px'; else gap.style.height = Math.max(0, Math.floor(n)) + 'px'; };
    const base = grow ? grow.getBoundingClientRect().height : 0;
    set(base + extra);
    const over = document.documentElement.scrollHeight - innerHeight;   // anything under the card (a margin) must not make the page scroll
    if (over > 0) set(base + extra - over - 1);
  }
  if (!reachRO && 'ResizeObserver' in window) reachRO = new ResizeObserver(() => { cancelAnimationFrame(reachRaf); reachRaf = requestAnimationFrame(fitReach); });
  if (reachRO) { reachRO.disconnect(); reachRO.observe(panel); }
}
function afterRender() {
  const b = document.body;
  const bar = ['hostfab', 'flagbtn', 'sidebtn'].some(id => document.getElementById(id)?.getClientRects().length);
  b.classList.toggle('hasbar', bar);
  let hb0 = document.getElementById('hostbar');   // the strip the host's and testers' buttons sit on, so nothing scrolls under them half-covered
  if (bar && !hb0) { hb0 = document.createElement('div'); hb0.id = 'hostbar'; hb0.setAttribute('aria-hidden', 'true'); b.append(hb0); } else if (!bar) hb0?.remove();
  const lf = document.getElementById('leavefab'), hb = lf?.querySelector('#lfhelp');
  if (hb) { hb.hidden = !helpOpen; hb.onclick = () => { lf.classList.remove('open'); helpOpen?.(); }; }
  wirePeeks(app);
  fitTitle();
  twoBig(app);
  fitReach();
}
// A long game name gets smaller instead of ending in "…" ("Odd Hand …", 22 Dec).
function fitTitle() {
  const t = document.querySelector('.title'); if (!t) return;
  t.style.fontSize = ''; if (!document.body.classList.contains('ingame')) return;
  for (let px = parseFloat(getComputedStyle(t).fontSize); px > 10 && t.scrollWidth > t.clientWidth; px -= 1) t.style.fontSize = px - 1 + 'px';
}
document.fonts?.ready?.then(() => fitTitle());
addEventListener('resize', () => setTimeout(fitReach, 60));
window.visualViewport?.addEventListener('resize', () => setTimeout(fitReach, 60));
function leaveFab() {
  if (document.getElementById('leavefab')) return;
  const f = document.createElement('div'); f.id = 'leavefab';
  f.innerHTML = `<button class="lfbtn" aria-label="Menu">⋯</button><div class="lfmenu"><button class="btn ghost small" id="lfhelp" hidden>❓ How to play</button><p class="muted small">Room <b>${esc(code || store.get('pg-code') || '')}</b></p><button class="btn ghost small" id="lfleave">🚪 Leave this party</button></div>`;
  document.body.append(f);
  f.querySelector('.lfbtn').onclick = () => f.classList.toggle('open');
  const b = f.querySelector('#lfleave');
  b.onclick = () => { if (b.dataset.sure) return leave(); b.dataset.sure = 1; b.textContent = 'Tap again to leave'; b.classList.add('warn'); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '🚪 Leave this party'; b.classList.remove('warn'); } }, 4000); };
}
function leave() {
  document.getElementById('leavefab')?.remove(); document.getElementById('hostfab')?.remove();
  document.getElementById('pghost')?.remove(); store.del('pg-phonehost');
  room?.send({ t: 'bye', pid });
  room?.close();
  clearInterval(hello);
  store.del('pg-code'); code = '';
  try { const u = new URL(location.href); if (u.searchParams.has('code')) { u.searchParams.delete('code'); history.replaceState(null, '', u); } } catch {}
  room = null;
  lastView = '';
  statusEl.textContent = ''; delete statusEl.dataset.s;   // the old room's "name · code" chip stayed over the join form
  appRoom = '';
  joinForm('', undefined, true);
}

// Keep the phone awake during a game, where the browser allows it.
let wake = null;
async function stayAwake() { try { if (!wake && 'wakeLock' in navigator && document.visibilityState === 'visible') { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => (wake = null)); } } catch { wake = null; } }
document.addEventListener('visibilitychange', () => { if (room) stayAwake(); if (document.visibilityState === 'visible') comeBack(); });
addEventListener('online', () => comeBack());
// Unlocking the phone or getting signal back: say hello straight away, and reconnect from scratch if the TV doesn't answer.
let backTimer = 0;
function comeBack() {
  if (!room || !code || !name) return;
  const asked = Date.now();
  room.send({ t: 'hello', pid, name, pub: keys?.pub });
  clearTimeout(backTimer);
  backTimer = setTimeout(() => { if (heard >= asked || !room) return; statusEl.textContent = 'Reconnecting…'; try { room.close(); } catch {} room = null; lastView = ''; join(); }, 4000);
}

// One-phone remote play: a player who can't see the TV can put its picture above their controls.
let tvOn = !!store.get('pg-showtv') || params.has('remote'), noTvSeen = false, tvHold = false;
function tvBox() {
  let btn = document.getElementById('tvbtn');
  if (!room || !code) { btn?.remove(); document.getElementById('tvbox')?.remove(); return; }
  if (!btn) { btn = Object.assign(document.createElement('button'), { id: 'tvbtn' }); btn.onclick = () => { tvOn = !tvOn; store.set('pg-showtv', tvOn); tvBox(); }; document.body.append(btn); }
  btn.innerHTML = `📺<span> ${tvOn ? 'Hide TV' : 'Show TV'}</span>`; btn.title = btn.ariaLabel = tvOn ? 'Hide the TV picture' : 'Show the TV picture';
  let box = document.getElementById('tvbox');
  const want = `watch.html?code=${code}&embed=1${params.has('local') ? '&local=1' : ''}`;
  if (!tvOn || tvHold) { box?.remove(); return; }   // with no TV, the picture only matters once a game is on
  if (box && box.dataset.src !== want) { box.remove(); box = null; }
  if (!box) {
    box = Object.assign(document.createElement('div'), { id: 'tvbox' }); box.dataset.src = want;
    box.innerHTML = `<iframe src="${want}" allow="autoplay" title="The TV screen"></iframe>`;
    app.before(box);
    const fit = () => { const f = box.firstChild; if (f) { f.style.transform = `scale(${box.clientWidth / 1280})`; } };
    fit(); addEventListener('resize', fit); new ResizeObserver(fit).observe(box);
  }
}
setInterval(tvBox, 1500);

async function join() {
  stayAwake();
  const key = 'pg-pid-' + code;
  pid = store.get(key) || uid(); hostPub = null; lastN = 0; movesSealed = false;
  store.set(key, pid);
  // A reload must come back to this room, not to the one in an older link (a typed code, or a TV that changed rooms).
  try { const u = new URL(location.href); if (u.searchParams.has('code') && u.searchParams.get('code') !== code) { u.searchParams.set('code', code); history.replaceState(null, '', u); } } catch {}
  app.innerHTML = `<div class="panel"><h2>Joining ${esc(code)}…</h2><p class="muted">Make sure the TV is showing this room code.</p></div>`;
  room = await phoneLine({ open: openRoom, code, pid, onMessage, onStatus: s => {
    statusEl.textContent = s === 'live' ? `${myFace && myFace[0][0] !== '~' ? myFace[0] + ' ' : ''}${name} · ${code}` : s === 'connecting' ? 'Connecting…' : 'Connection lost, retrying…';
    statusEl.dataset.s = s;
  } });
  if (!keys) { try { keys = await newKeys(); if (keys) store.set('pg-keys', keys); } catch { keys = null; } }
  let said = 0; const ping = () => { said = Date.now(); room?.send({ t: 'hello', pid, name, pub: keys?.pub, face: store.get('pg-face') || undefined, draw: store.get('pg-draw') || undefined,
    h: lastView && lastN ? lastN : undefined, q: heard && Date.now() - heard < 8000 ? 1 : undefined }); };   // h: the number of the screen it has; q: only checking in, no answer needed (private lines only)
  ping();
  clearInterval(hello);
  // Keep saying hello: it re-syncs after either side refreshes. Fast until the TV answers. And at least every 10 s however
  // much the TV is sending (20 Dec): a phone that only watched a busy step never spoke, and was marked away after 30 s.
  hello = setInterval(() => { if (!heard || Date.now() - heard > 8000 || Date.now() - said > 10000) ping(); }, 2500);
  setTimeout(() => {
    if (heard || !room) return;
    app.innerHTML = `<div class="panel"><h2>No answer from ${esc(code)}</h2><p class="say">Check the code on the TV and that the TV page is open. Still trying…</p><button class="btn" id="back">Change code</button></div>`;
    app.querySelector('#back').onclick = leave;
  }, 6000);
}

// A phone that was hosting picks its game back up after a reload (the game itself is saved on this phone).
if (ccApp) { store.del('pg-phonehost'); code && name ? join() : joinForm(appNote); }
else if (store.get('pg-phonehost') && name) startHost(false);
else if (params.has('host') && !code) joinForm('', true);   // came from "No shared screen": just a name is needed
else code && name ? join() : joinForm();

// The team picker: the join screen and the step before a team game starts.
const foldOpen = {};   // the lobby's folded extras this player has opened (prompts, team name)
const teamPickHtml = v => (v._teams ? `<div class="teampick"><p class="muted">Pick your team. You can switch until the game starts.</p><div class="teams2">${v._teams.map((t, k) => `<button class="teambtn tb${k} ${v._myTeam === k ? 'on' : ''}" data-team="${k}"><b>${esc(t.name)}</b><small>${t.members.map(esc).join(', ') || 'Nobody yet'}</small></button>`).join('')}</div><details class="lfold" id="tnfold" ${foldOpen.tnfold ? 'open' : ''}><summary>✏️ Rename your team</summary><form id="tnf" class="row teamname"><input id="tn" maxlength="16" autocomplete="off" placeholder="Name your team" value=""><button class="btn ghost small" type="submit">Rename</button></form></details></div>` : '') + (v._teamShort ? '<p class="note">Each team needs at least 2.</p>' : '');
function wireTeams() {
    app.querySelectorAll('[data-team]').forEach(b => (b.onclick = () => room?.send({ t: 'team', pid, team: +b.dataset.team })));
    const tnf = app.querySelector('#tnf'); if (tnf) tnf.onsubmit = e => { e.preventDefault(); const n = tnf.querySelector('#tn').value.trim(); if (n.length >= 2) room?.send({ t: 'teamname', pid, name: n }); };
}

// Draw your own character (Tom, 30 Nov): a finger drawing in a circle, sent to the TV as one simple path (100×100).
// 📸 A selfie as your character (Tom, 1 Dec): take or pick a photo, drag and zoom it into the circle, optionally turn it
// into a cartoon, and send a small copy (128 px) to the TV. Nothing is kept on this phone or on our server; the TV
// forgets it when the night ends.
function cartoon(c) {
  const x = c.getContext('2d'), W = c.width, H = c.height, im = x.getImageData(0, 0, W, H), d = im.data, L = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) L[i] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
  const out = x.createImageData(W, H), o = out.data, q = v => Math.round(v / 51) * 51;
  for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
    const i = y * W + xx, k = i * 4;
    const gx = xx > 0 && xx < W - 1 && y > 0 && y < H - 1 ? -L[i - W - 1] - 2 * L[i - 1] - L[i + W - 1] + L[i - W + 1] + 2 * L[i + 1] + L[i + W + 1] : 0;
    const gy = xx > 0 && xx < W - 1 && y > 0 && y < H - 1 ? -L[i - W - 1] - 2 * L[i - W] - L[i - W + 1] + L[i + W - 1] + 2 * L[i + W] + L[i + W + 1] : 0;
    const edge = Math.hypot(gx, gy) > 150;
    // brighter, flatter colors, with a dark outline where the picture changes sharply
    for (let ch = 0; ch < 3; ch++) o[k + ch] = edge ? 30 : Math.min(255, q(d[k + ch] * 1.08 + 12));
    o[k + 3] = 255;
  }
  x.putImageData(out, 0, 0);
}
function photoMe() {
  document.querySelector('.drawme')?.remove();
  const box = document.createElement('div'); box.className = 'drawme photome';
  box.innerHTML = `<div class="dmin"><h2>📸 Use my photo</h2><p class="muted">Drag to move, pinch or slide to zoom. Only the TV sees it, and only tonight.</p>
    <canvas width="300" height="300"></canvas><input type="range" min="1" max="3" step="0.01" value="1.2" aria-label="Zoom">
    <div class="row"><button class="btn ghost" data-pm="take">📷 Take a photo</button><button class="btn ghost" data-pm="toon">🎨 Cartoon: off</button></div>
    <div class="row"><button class="btn" data-pm="use" disabled>Use it</button><button class="btn ghost" data-pm="cancel">Cancel</button></div>
    <input type="file" accept="image/*" capture="user" hidden></div>`;
  document.body.append(box);
  const cv = box.querySelector('canvas'), x = cv.getContext('2d'), zoom = box.querySelector('[type=range]'), file = box.querySelector('[type=file]');
  let img = null, ox = 0, oy = 0, toon = false, drag = null;
  const draw = (c, size) => {
    const g = c.getContext('2d'); g.clearRect(0, 0, size, size);
    if (!img) return;
    const z = +zoom.value, s = (size / Math.min(img.width, img.height)) * z, k = size / 300;
    g.save(); g.beginPath(); g.arc(size / 2, size / 2, size / 2, 0, 7); g.clip();
    g.drawImage(img, size / 2 - (img.width * s) / 2 + ox * k, size / 2 - (img.height * s) / 2 + oy * k, img.width * s, img.height * s);
    g.restore();
  };
  const paint = () => { draw(cv, 300); if (toon && img) cartoon(cv); if (!img) { x.fillStyle = '#ffffff14'; x.beginPath(); x.arc(150, 150, 148, 0, 7); x.fill(); x.fillStyle = '#fff8'; x.font = '700 20px Outfit, sans-serif'; x.textAlign = 'center'; x.fillText('No photo yet', 150, 156); } };
  file.onchange = () => {
    const f = file.files?.[0]; if (!f) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { img = im; ox = oy = 0; box.querySelector('[data-pm=use]').disabled = false; paint(); URL.revokeObjectURL(url); };
    im.src = url;
  };
  const pts = new Map(); let pinch0 = 0, zoom0 = 1;
  cv.style.touchAction = 'none';
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = +zoom.value; } drag = [e.clientX, e.clientY, ox, oy]; };
  cv.onpointermove = e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()]; zoom.value = Math.max(1, Math.min(3, zoom0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch0)); return paint(); }
    if (drag && pts.size === 1) { const r = 300 / cv.getBoundingClientRect().width; ox = drag[2] + (e.clientX - drag[0]) * r; oy = drag[3] + (e.clientY - drag[1]) * r; paint(); }
  };
  cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; if (!pts.size) drag = null; };
  zoom.oninput = paint;
  box.querySelectorAll('[data-pm]').forEach(b => (b.onclick = () => {
    const k = b.dataset.pm;
    if (k === 'take') file.click();
    if (k === 'toon') { toon = !toon; b.textContent = '🎨 Cartoon: ' + (toon ? 'on' : 'off'); b.classList.toggle('on', toon); paint(); }
    if (k === 'cancel') box.remove();
    if (k === 'use' && img) {
      const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
      draw(c, 256); if (toon) cartoon(c);
      const out = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), g = out.getContext('2d');
      g.fillStyle = '#232a5c'; g.fillRect(0, 0, 128, 128); g.drawImage(c, 0, 0, 128, 128);
      let q = 0.75, data = out.toDataURL('image/jpeg', q);
      while (data.length > 36000 && q > 0.3) data = out.toDataURL('image/jpeg', (q -= 0.15));
      send({ type: '_photo', img: data }); box.remove();
    }
  }));
  paint(); file.click();
}
function drawMe() {
  document.querySelector('.drawme')?.remove();
  const box = document.createElement('div'); box.className = 'drawme';
  box.innerHTML = '<div class="dmin"><h2>Draw your face</h2><p class="muted">Eyes, a smile, hair… it becomes your character tonight.</p><canvas width="300" height="300"></canvas><div class="row"><button class="btn ghost" data-dm="undo">↩ Undo</button><button class="btn ghost" data-dm="clear">Clear</button></div><div class="row"><button class="btn ghost" data-dm="cancel">Cancel</button><button class="btn" data-dm="use">Use it</button></div></div>';
  document.body.append(box);
  const cv = box.querySelector('canvas'), x = cv.getContext('2d'), lines = [];
  let cur = null;
  const paint = () => {
    x.clearRect(0, 0, 300, 300); x.fillStyle = '#fff4e0'; x.beginPath(); x.arc(150, 150, 144, 0, 7); x.fill();
    x.strokeStyle = '#14123a'; x.lineWidth = 13; x.lineCap = x.lineJoin = 'round';
    for (const l of lines) { x.beginPath(); l.forEach(([a, b], i) => (i ? x.lineTo(a * 3, b * 3) : x.moveTo(a * 3, b * 3))); if (l.length === 1) x.lineTo(l[0][0] * 3 + 0.1, l[0][1] * 3); x.stroke(); }
  };
  const at = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(100, Math.round(((e.clientX - r.left) / r.width) * 100))), Math.max(0, Math.min(100, Math.round(((e.clientY - r.top) / r.height) * 100)))]; };
  cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = [at(e)]; lines.push(cur); paint(); };
  cv.onpointermove = e => { if (!cur) return; const p = at(e), q = cur[cur.length - 1]; if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) >= 2) { cur.push(p); paint(); } };
  cv.onpointerup = cv.onpointercancel = () => (cur = null);
  cv.style.touchAction = 'none';
  paint();
  box.querySelectorAll('[data-dm]').forEach(b => (b.onclick = () => {
    const k = b.dataset.dm;
    if (k === 'undo') { lines.pop(); paint(); }
    if (k === 'clear') { lines.length = 0; paint(); }
    if (k === 'cancel') box.remove();
    if (k === 'use') {
      let d = lines.map(l => 'M' + l.map(p => p.join(' ')).join('L') + (l.length === 1 ? 'L' + (l[0][0] + 0.5) + ' ' + l[0][1] : '')).join('');
      // Keep it small: drop every other point until it fits.
      let ls = lines.map(l => l.slice());
      while (d.length > 2900 && ls.some(l => l.length > 3)) { ls = ls.map(l => (l.length > 3 ? l.filter((_, i) => i % 2 === 0 || i === l.length - 1) : l)); d = ls.map(l => 'M' + l.map(p => p.join(' ')).join('L') + (l.length === 1 ? 'L' + (l[0][0] + 0.5) + ' ' + l[0][1] : '')).join(''); }
      if (d.length >= 4 && d.length <= 3000) send({ type: '_drawface', d });
      box.remove();
    }
  }));
}

// Remember what is typed in the current screen's text boxes; returns a function that puts it back after a redraw.
let typedKey = '';
function keepTyping(v) {
  const key = [v.game, v.phase, v.n ?? '', v.round ?? '', v.i ?? '', v.k ?? ''].join('|'), same = key === typedKey; typedKey = key;
  if (!same) return null;
  const boxes = [...app.querySelectorAll('input[type=text], input:not([type]), input[type=search], input[type=number], textarea')].filter(b => b.value);
  if (!boxes.length) return null;
  const act = document.activeElement, saved = boxes.map((b, k) => ({ id: b.id, name: b.name, k, value: b.value, focus: b === act, sel: b === act ? [b.selectionStart, b.selectionEnd] : null }));
  return wrap => {
    const all = [...wrap.querySelectorAll('input[type=text], input:not([type]), input[type=search], input[type=number], textarea')];
    for (const t of saved) {
      const b = (t.id && wrap.querySelector('#' + CSS.escape(t.id))) || (t.name && wrap.querySelector(`[name="${CSS.escape(t.name)}"]`)) || (!t.id && !t.name ? all[t.k] : null);
      if (!b || b.value || b.disabled) continue;
      b.value = t.value; b.dispatchEvent(new Event('input', { bubbles: true }));
      if (t.focus) { try { b.focus({ preventScroll: true }); if (t.sel) b.setSelectionRange(...t.sel); } catch {} }
    }
  };
}
// Sending something (a form or any button) starts afresh: an answer just sent must not come back into the box.
for (const ev of ['submit', 'click', 'keydown']) document.addEventListener(ev, e => { if (ev === 'submit' || (ev === 'click' && e.target.closest?.('button')) || (ev === 'keydown' && e.key === 'Enter')) typedKey = ''; }, true);

// A redraw of the same step (a guess came in, a count went up) keeps what was already showing still: anything that
// was on screen before skips its entrance animation (Tom, 3 Dec: the phone "looks like it is blinking").
let stepKey = '';
function sameStepAs(v) { const k = [v.game, v.phase, v.n ?? '', v.round ?? '', v.i ?? '', v.k ?? '', v.turn ?? ''].join('|'), same = k === stepKey; stepKey = k; return same; }
const sigOf = e => `${e.tagName}|${e.getAttribute('class') || ''}|${(e.textContent || '').slice(0, 48)}`;
function sigsOf(root) { const m = new Set(); for (const e of root.querySelectorAll('*')) m.add(sigOf(e)); return m; }
function settleRedraw(root, seen) {
  // The card itself always counts as seen. Matching it by its text never worked (the "Your move" bar goes in later), so the
  // whole phone went blank and faded in again each time another player locked in (Tom's flag 209, 22 Dec).
  try { for (const a of root.getAnimations({ subtree: true })) { const t = a.effect?.target, tm = a.effect?.getTiming?.(); if (t instanceof Element && tm && tm.iterations !== Infinity && (tm.delay || 0) <= 60 && (t === root || seen.has(sigOf(t)))) a.finish(); } } catch {}
}

// Every choice on a phone shows it took (3 Dec, Tom): the tapped answer lights up and the others in the same list go
// dim until the screen moves on. A list where several can be tapped (hearts) is marked data-multi and left alone.
document.addEventListener('click', e => {
  const b = e.target.closest?.('#app .opts > button, #app .opts > .opt');
  if (!b || b.disabled) return;
  const list = b.parentElement; if (!list || list.hasAttribute('data-multi')) return;
  list.querySelectorAll(':scope > button, :scope > .opt').forEach(x => { x.classList.toggle('picked', x === b); x.classList.toggle('dimmed', x !== b); });
}, true);

// AirPlay from the iPhone app (22 Dec): the app shows tv.html on the TV and this phone plays. ccTvOn: the TV is about to
// take over, so a game this phone was hosting unseen stops here first (the TV page picks it up from this phone's
// storage, same room). ccTvRoom: the TV's room; join it, unless this phone is already playing in another one.
window.ccTvOn = () => { const f = document.getElementById('pghost'); if (!f) return; f.remove(); store.del('pg-phonehost'); };
window.ccTvRoom = (c, sure) => {
  if (!/^[A-Z]{4}$/.test(c || '')) return;
  const other = !!room && code !== c && !sure;
  toApp({ t: 'tvroom', joined: !other });
  if (other || (room && code === c)) return;
  const u = new URL('play.html', location.href); u.searchParams.set('code', c);
  for (const k of ['local', 'app']) if (params.has(k)) u.searchParams.set(k, params.get(k));
  location.replace(u);
};
