import { tap } from './tap.js';
import { claimFx } from './fxgate.js';
import { rec, clipLines, voiceFor } from './recorded.js';
// Shared helpers for the TV and phone pages.

// Points that count down with the clock (Tom, 14 Dec, flag 177): an element marked data-burn="lo,hi,span,plus" shows
// what a right answer is worth right now, hi with span ms or more left, falling to lo at zero, plus a flat bonus. The
// TV and phone shells rewrite its text in place each tick, so the screen is never redrawn for it.
export const burnPts = (spec, left) => { const [lo, hi, span, plus = 0] = String(spec).split(',').map(Number); return Math.round((lo + (hi - lo) * Math.min(1, Math.max(0, left) / span)) / 10) * 10 + plus; };
export const burnTick = (root, left) => root.querySelectorAll('[data-burn]').forEach(e => { const t = burnPts(e.dataset.burn, left).toLocaleString(); if (e.textContent !== t) e.textContent = t; });
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// A secret on a phone, under a hold (8 Dec, Tom: decision C129). Every phone shows the same chip, so a glance across the
// couch gives nothing away; holding it shows what's inside until the finger lifts. js/play.js wires it after each draw.
export const peekChip = (label, secretHtml, cls = '') => `<div class="peekchip ${cls}" role="button" tabindex="0" data-peek="${esc(secretHtml)}"><span class="pklabel">👁 ${esc(label)}</span></div>`;
export function wirePeeks(root = document) {
  root.querySelectorAll('.peekchip:not([data-wired])').forEach(c => {
    c.dataset.wired = 1; const shut = c.innerHTML;
    const show = e => { e?.preventDefault?.(); c.classList.add('on'); c.innerHTML = c.dataset.peek; };
    const hide = () => { if (!c.classList.contains('on')) return; c.classList.remove('on'); c.innerHTML = shut; };
    c.addEventListener('pointerdown', show);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => c.addEventListener(k, hide));
    c.addEventListener('keydown', e => (e.key === ' ' || e.key === 'Enter') && show(e));
    c.addEventListener('keyup', hide);
    c.addEventListener('contextmenu', e => e.preventDefault());
  });
}

// Demo mode (?demo=<game> on the TV page, used by the website): bots play one game on a loop. Nothing is saved or
// read from this browser, and it makes no sound, so it can't disturb a real room on the same device.
// A round's result in beats, for any game (review 7 Dec): the winner's character large, then the line, then the points
// in big type. The chips land after the last beat (js/tv.js holdScores waits for data-beat in a reveal-type phase).
// who: a name or up to four names (a tie); line: text; pts: points won (0 for none); kick: a small line above;
// at: beats already used on the screen before this one (its first step is at + 1); sub: markup shown with the line
// (who voted, or the tied answers), already escaped.
export function resultBeat({ who = [], line = '', pts = 0, kick = '', at = 0, sub = '' } = {}) {
  const names = (Array.isArray(who) ? who : [who]).filter(Boolean).slice(0, 4);
  let n = at;
  const faces = names.length ? `<div class="rbwho" data-beat="${++n}">${names.map(x => `<span><i class="rbface" data-face="${esc(x)}"></i><b>${esc(x)}</b></span>`).join('')}</div>` : '';
  const say = line ? `<h2 class="rbline" data-beat="${++n}">${esc(line)}</h2>${sub ? `<div class="rbsub" data-beat="${n}">${sub}</div>` : ''}` : '';
  const big = pts ? `<div class="rbpts ${pts < 0 ? 'neg' : ''}" data-beat="${++n}">${pts > 0 ? '+' : '−'}${Math.abs(pts).toLocaleString()}</div>` : '';
  return `<div class="rbeat ${names.length > 1 ? 'many' : ''}">${kick ? `<p class="rbkick">${esc(kick)}</p>` : ''}${faces}${say}${big}</div>`;
}
// Your own result on your phone as it lands (gap review 10 Dec, check 6; shared since 11 Dec, from Nice Try's): a card
// with what happened to you and your points. js/play.js buzzes once for each new card (data-pay is its key): a happy
// buzz when good, one firm buzz otherwise. head: the line, pts: points (0 shows none), sub: a small line under it.
export function payCard(key, head, pts = 0, good = false, sub = '') {
  return `<div class="ypay ${good ? 'win' : ''}" data-pay="${esc(key)}"${good ? ' data-pay-good' : ''}><b>${esc(head)}${sub ? `<small>${esc(sub)}</small>` : ''}</b>${pts ? `<span>${pts > 0 ? '+' : '−'}${Math.abs(pts).toLocaleString()}</span>` : ''}</div>`;
}
// "Ava", "Ava and Ben", "Ava, Ben and Cleo", "Ava, Ben and 3 more".
export const nameList = a => (a.length > 3 ? `${a.slice(0, 2).join(', ')} and ${a.length - 2} more` : a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0] || '');
export const DEMO = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('demo') : null;
export const store = {
  get(k) { if (DEMO) return null; try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { if (DEMO) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { if (DEMO) return; try { localStorage.removeItem(k); } catch {} },
};
// Saved data from before 8 Dec, when Slip of the Tongue's id changed from 'taboo' to 'dontsay' (decision C021): the
// game in progress, free tries, trophies and "seen the how-to" follow the new id. Runs once, before anything reads them
// (every page loads this file first). Browsers only: Node has a localStorage of its own that warns when touched.
if (typeof document !== 'undefined') try {
  for (const k of ['pg-host', 'pg-tried', 'pg-trophies']) { const raw = localStorage.getItem(k); if (raw && raw.includes('"taboo"')) localStorage.setItem(k, raw.replaceAll('"taboo"', '"dontsay"')); }
  if (localStorage.getItem('pg-seen-taboo')) { localStorage.setItem('pg-seen-dontsay', localStorage.getItem('pg-seen-taboo')); localStorage.removeItem('pg-seen-taboo'); }
} catch {}

// A picture that doesn't load gives way to its data-miss text (an emoji), or just goes when that is empty. A rule here and
// not code inside the picture's tag, because the phone page runs only our own script files (its Content-Security-Policy).
if (typeof document !== 'undefined') document.addEventListener('error', e => { const i = e.target; if (i?.tagName === 'IMG' && i.dataset.miss !== undefined) i.replaceWith(i.dataset.miss); }, true);
export const uid = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const newCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
export const cleanCode = c => String(c || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

// ---------- Narrator voice ----------
// Uses the device's built-in voices. Quality varies a lot by device, so rank them and
// pick the most natural English one, and let the host choose another.
let voiceOn = store.get('pg-voice') ?? true;
// Captions (Tom, 1 Dec): what the host is saying, on the TV, a sentence at a time, for noisy rooms and anyone hard of
// hearing. TV screens only. With the narrator off they still show, so a quiet room can read along.
let captionsOn = store.get('pg-captions') ?? true;
export const captions = { get on() { return captionsOn; }, set on(v) { captionsOn = !!v; store.set('pg-captions', captionsOn); if (!v) caption(''); } };
let capEl = null, capTimer = null;
export function caption(text, ms) {
  const il = document.querySelector('.intro .introline'); if (il && text && il.textContent.trim().startsWith(String(text).trim())) return;   // the ready screen already shows this line, big
  if (typeof document === 'undefined' || !document.body?.classList.contains('tv')) return;
  clearTimeout(capTimer);
  if (!text || !captionsOn) { capEl?.classList.remove('on'); return; }
  text = String(text).replace(/([?!])\.(?!\.)|(?<!\.)\.\.(?!\.)/g, (m, q) => q || ".");   // "What is it?." and "Washington, D.C..": the clips carry that spelling, the screen shouldn't
  if (!capEl || !capEl.isConnected) { capEl = document.createElement('div'); capEl.id = 'caption'; capEl.setAttribute('aria-live', 'polite'); document.body.append(capEl); }
  capEl.textContent = text; capEl.classList.add('on');
  if (ms) capTimer = setTimeout(() => capEl.classList.remove('on'), ms);
}
let chosen = store.get('pg-voice-name') || '';
const synth = () => (typeof speechSynthesis !== 'undefined' ? speechSynthesis : null);

function score(v) {
  const n = v.name.toLowerCase();
  let s = 0;
  if (!/^en/i.test(v.lang)) return -100;
  if (/natural|neural|premium|enhanced|siri/.test(n)) s += 50;          // Edge/Windows neural, Apple premium/enhanced, Siri
  if (/google/.test(n)) s += 30;                                        // Chrome & Android Google voices
  if (/daniel|serena|ava|zoe|evan|nathan|tom|oliver|arthur|jamie|aria|guy|sonia|ryan/.test(n)) s += 15;
  if (/en-gb/i.test(v.lang)) s += 6;                                     // British narrators suit the spooky tone
  if (!v.localService) s += 4;
  if (/compact|espeak|zarvox|albert|bad news|bells|boing|bubbles|cellos|whisper|trinoids|wobble|jester|organ|superstar|grandpa|grandma|rocko|shelley|flo|eddy|reed|sandy/.test(n)) s -= 60; // novelty & low-quality voices
  return s;
}

export function voices() {
  const list = synth()?.getVoices() || [];
  return list.filter(v => score(v) > -100).sort((a, b) => score(b) - score(a));
}
function pickVoice() {
  const list = voices();
  return list.find(v => v.name === chosen) || list[0] || null;
}
try { synth()?.addEventListener?.('voiceschanged', () => {}); } catch {}

// Volume levels (5 Dec, Tom's step 3): host, music and effects each Full, Medium or Low (Off is the on/off switch).
// Full is how loud each was before. A level only turns sound down, so nothing clips.
export const LEVELS = { full: 1, medium: 0.7, low: 0.4 };
export const vol = { voice: 'full', music: 'full', fx: 'full', ...(store.get('pg-vol') || {}) };
export const volOf = k => LEVELS[vol[k]] ?? 1;
export function setVol(k, v) { vol[k] = LEVELS[v] ? v : 'full'; store.set('pg-vol', { voice: vol.voice, music: vol.music, fx: vol.fx }); if (k === 'voice' && window.__voiceNow) try { window.__voiceNow.volume = volOf('voice'); } catch {} }

export const voice = {
  get on() { return voiceOn; },
  set on(v) { voiceOn = v; store.set('pg-voice', v); if (!v) try { synth()?.cancel(); } catch {} },
  get name() { return pickVoice()?.name || ''; },
  set name(n) { chosen = n; store.set('pg-voice-name', n); },
};

// The narrator. Lines play one at a time from a queue: a recorded clip when one exists for the line, the browser voice
// otherwise. Game narration is "high": it replaces anything waiting and cuts off older narration. Host banter is
// "low": it waits its turn, never interrupts, and is dropped if it can't start within a few seconds.
const queue = [];
let current = null;
const SENTENCE_GAP = 320, LINE_GAP = 900;   // LINE_GAP was 550 (Tom, 30 Nov: lines followed each other too closely)   // milliseconds of quiet
function stopCurrent() {
  if (!current) return;
  caption('');
  try { current.audio?.pause(); } catch {}
  current = null; tap.duck?.(false);
}
function pump() {
  if (current) return;
  let item;
  while ((item = queue.shift())) { if (!item.low || Date.now() - item.at < 5000) break; }
  if (!item) return;
  current = item;
  tap.duck?.(true);
  // A breath between sentences and a longer one between lines, so one statement does not run into the next.
  const done = () => { if (current === item) { current = null; tap.duck?.(false); setTimeout(pump, LINE_GAP); } };
  if (item.clips) {
    // One clip per sentence, played back to back.
    item.i = 0;
    const next = () => {
      if (current !== item) return;
      if (item.i >= item.clips.length) { caption(''); return done(); }
      const c = item.clips[item.i++]; caption(c.text);
      const a = (item.audio = tap.clip?.(c.src) || new Audio(c.src));   // through the sound engine when it runs (sfx.js)
      a.volume = volOf('voice');
      if (voiceRate !== 1) { a.preservesPitch = false; a.playbackRate = voiceRate; }
      window.__voiceNow = a;   // so the page can pause the narrator when it is hidden (see hush in sfx.js)
      // One way on from each clip: a clip that both errors and fails to play used to move on twice, starting two
      // sentences at once (Tom, 3 Dec: "the announcer talked over himself").
      let moved = false; const on = gap => { if (moved) return; moved = true; setTimeout(next, gap); };
      a.onended = () => on(item.i < item.clips.length ? SENTENCE_GAP : 0); a.onerror = () => on(0);
      a.play().catch(() => on(0));
    };
    return next();
  }
  done();
}
// Is the narrator talking, or about to (a game line waiting)?
export const voiceBusy = () => !!current || queue.some(q => !q.low);
export function say(text, force, low, keep) {
  if (text) tap.fn?.('say', [String(text), !!low]);
  if (DEMO) return;
  if (!text) return;
  if (!voiceOn && !force) {   // narrator off: the line is still captioned (low lines only when nothing else shows)
    if (captionsOn && (!low || !capEl?.classList.contains('on'))) { const t = String(text).replace(/\s+/g, ' ').trim(); caption(t, Math.min(9000, 1800 + t.length * 55)); }
    return;
  }
  // Recorded clips only: a line with no recording is not spoken. The browser's own voice is never used.
  const clips = clipLines(text);
  if (!clips.length) return;
  const item = { text: String(text), clips, low: !!low, at: Date.now(), keep: !!keep };
  if (low) { if (queue.length < 2) queue.push(item); }
  else {
    queue.splice(0, queue.length, ...queue.filter(q => q.keep));   // a game's opener that is still waiting is not lost
    // A kept line (a game's opener) finishes first, up to 14 s after it started (the longest rules openers run about 14 s); the new line waits behind it.
    if (current && current.keep && Date.now() - current.at < 14000) { queue.push(item); return; }
    if (current && !current.low) stopCurrent();
    queue.push(item);
  }
  pump();
}
// Lets the narrator finish the sentence he is in, drops the rest of that line, and makes the next line wait for him
// (Tom, 25 Dec, Hue Knew?: Start pressed during the ready screen's line cut him off mid-word and he began again).
export function endSentence() {
  queue.length = 0;
  if (!current || current.low) return;
  current.clips.length = Math.min(current.clips.length, current.i); current.keep = true; current.at = Date.now();
}
// Stops the narrator mid-sentence (skipping a walkthrough).
export function hushVoice() { queue.length = 0; if (current) stopCurrent(); }
// Host banter: said only when the narrator is free.
export const sayLow = text => say(text, false, true);

// Arrow-key focus movement so the TV page works with a remote control (D-pad).
export function enableDpad(root = document) {
  root.addEventListener('keydown', e => {
    const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!dir) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) && dir[0]) return;
    const over = document.getElementById('endscreen') || document.querySelector('.linksheet');   // the end screen covers the game: the remote stays on it (and the host bar)
    // Only what can be seen and focused: a control inside a closed <details> still has a
    // box in newer Chrome, so it used to win the search and the focus then went nowhere (5 Dec: with a remote, Up
    // from "Back to games" in Settings did nothing).
    const shown = el => el.offsetParent && !(el.tagName !== 'SUMMARY' && el.closest('details:not([open])')) && (!el.checkVisibility || el.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true }));
    const items = [...document.querySelectorAll('button:not([disabled]), [tabindex="0"], summary, input')].filter(el => shown(el) && (!over || over.contains(el) || el.closest('#vetobar')));
    if (!items.length) return;
    const cur = document.activeElement;
    if (!items.includes(cur)) { items[0].focus(); e.preventDefault(); return; }
    // Game rows on the launcher (2 Dec, Tom: Up from a few rows down jumped to the menu): Up and Down go to the next
    // row in the list, to the card nearest the one you're on, before anything else on the screen.
    const row = dir[1] && cur.closest?.('.grow');
    if (row) {
      const rows = [...document.querySelectorAll('.grow')].filter(r => r.offsetParent && r.querySelector('button:not([disabled])'));
      const next = rows[rows.indexOf(row) + dir[1]];
      if (next) {
        const cx = cur.getBoundingClientRect().left + cur.getBoundingClientRect().width / 2;
        const cards = [...next.querySelectorAll('button:not([disabled])')].filter(el => items.includes(el));
        const pick = cards.reduce((b, el) => { const r = el.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - cx); return !b || d < b.d ? { el, d } : b; }, null)?.el;
        if (pick) { pick.focus({ preventScroll: true }); if (!pick.closest('.railbox')) pick.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); e.preventDefault(); return; }
      }
    }
    // Left and Right stay inside a game row (Tom, 6 Dec: "if I scroll all the way right, it goes to next row which
    // is confusing. Don't let it move between rows"): the next card in the row, and at either end nothing happens.
    const side = dir[0] && cur.closest?.('.grow');
    if (side) {
      const cards = [...side.querySelectorAll('button:not([disabled])')].filter(el => items.includes(el)), next = cards[cards.indexOf(cur) + dir[0]];
      if (next) { next.focus({ preventScroll: true }); if (!next.closest('.railbox')) next.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); }   // the menu's rows glide by themselves (tv.js show)
      e.preventDefault(); return;
    }
    // Side-by-side columns (Settings: the list of pages and the open page): Up and Down stay in the column, Left and Right
    // change column, landing on the open page's name or on the first row.
    const col = cur.closest?.('[data-navcol]');
    if (col) {
      const own = c => [...c.querySelectorAll('button')].filter(el => items.includes(el));
      const cols = [...document.querySelectorAll('[data-navcol]')], mine = own(col), to = cols[cols.indexOf(col) + dir[0]];
      const next = dir[1] ? mine[mine.indexOf(cur) + dir[1]] : to && (own(to).find(el => el.getAttribute('aria-current')) || own(to)[0]);
      if (next) { next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      e.preventDefault(); return;
    }
    // Everything else moves by rows (Tom, 17 Dec: on the end screen and the seat screen the arrows went to unexpected
    // buttons, and Up from "Add a bot" took several presses to reach the start button). Up and Down go to the next row
    // of buttons wholly above or below, to the one nearest across, and do nothing when there is none: a card a few
    // pixels lower used to count as "below", so Down on the end cards slid sideways. Left and Right stay in the row.
    const a = cur.getBoundingClientRect(), mid = r => r.left + r.width / 2, midY = r => r.top + r.height / 2;
    const panel = dir[0] ? cur.closest?.('#hero') : null;   // Left and Right in the launcher's top panel stay in it too
    // A box marked data-naventer (the ring of seats on the join screen) is one stop on the way up or down: arriving
    // from outside lands on its main button (Start), and from that button Up and Down leave the box. Its other
    // buttons (the seats) are reached with Left and Right.
    const box = el => el.closest?.('[data-naventer]'), home = bx => bx && [...bx.querySelectorAll(bx.dataset.naventer)].find(el => items.includes(el));
    const curBox = box(cur), atHome = curBox && home(curBox) === cur;
    const pool = items.filter(el => el !== cur && !(panel && !panel.contains(el)) && !(dir[1] && atHome && curBox.contains(el)));
    let best = null;
    if (dir[1]) {
      const below = el => { const b = el.getBoundingClientRect(), slack = Math.min(a.height, b.height) * 0.3; return dir[1] > 0 ? b.top >= a.bottom - slack : b.bottom <= a.top + slack; };
      const gap = el => { const b = el.getBoundingClientRect(); return dir[1] > 0 ? b.top - a.bottom : a.top - b.bottom; };
      const cands = pool.filter(below);
      if (cands.length) {
        const g0 = Math.min(...cands.map(gap));
        const row = cands.filter(el => gap(el) <= g0 + 24);   // the nearest row (cards of a row differ by a few pixels)
        best = row.reduce((b, el) => { const d = Math.abs(mid(el.getBoundingClientRect()) - mid(a)); return !b || d < b.d ? { el, d } : b; }, null).el;
      }
    } else {
      const ahead = el => { const b = el.getBoundingClientRect(); return dir[0] > 0 ? mid(b) > a.right - 2 : mid(b) < a.left + 2; };
      const same = el => { const b = el.getBoundingClientRect(); return Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) * 0.4; };
      const dist = el => Math.abs(mid(el.getBoundingClientRect()) - mid(a));
      const inRow = pool.filter(el => ahead(el) && same(el));
      // Nothing level with it: the nearest thing wholly that way (seats around Start sit higher and lower; Settings'
      // two columns don't line up). At the end of a row with nothing beyond it (the end cards), Right does nothing.
      const clear = el => { const b = el.getBoundingClientRect(); return (dir[0] > 0 ? b.left >= a.right - 4 : b.right <= a.left + 4) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top); };
      const loose = pool.filter(el => curBox && curBox.contains(el) ? ahead(el) : clear(el));
      const pickFrom = inRow.length ? inRow : loose;
      const score = el => dist(el) + Math.abs(midY(el.getBoundingClientRect()) - midY(a)) * 2;
      best = pickFrom.reduce((b, el) => { const d = score(el); return !b || d < b.d ? { el, d } : b; }, null)?.el || null;
    }
    // Down from the menu's top panel goes back to the game that was chosen, not to whichever card sits under the button.
    if (dir[1] > 0 && best?.closest?.('.grow') && cur.closest?.('#hero')) { const on = document.querySelector('.gcard.on'); if (on && items.includes(on)) best = on; }
    // Coming into a naventer box from outside: its main button, if it can be pressed.
    const bx = best && box(best);
    if (bx && !bx.contains(cur)) best = home(bx) || best;
    if (best) { best.focus(); e.preventDefault(); }
  });
}

// Focus the first sensible control after a re-render, unless the user is mid-typing.
export function autofocus(el) {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  // Settings opens on the name of the open page, at the top of its list.
  // Never a ghost "Next" ("End the round", "Stop the round"): one OK press on the remote would end it for everyone.
  const b = el.querySelector('.settab.on') || el.querySelector('button.btn:not(.ghost):not([disabled])') || el.querySelector('button:not([disabled]):not(.ghost[data-host=next])');
  b?.focus({ preventScroll: true });
}

export function drawScene(svg) {
  // The header behind the logo: a late-night sky with twinkling stars and a scatter of confetti in the brand colors,
  // over two soft cushions of hill. (The old village and moon belonged to the Party Night name.)
  let seed = 42;
  const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const starGroups = ['', '', ''];
  for (let i = 0; i < 70; i++) starGroups[i % 3] += `<circle cx="${(R() * 1200) | 0}" cy="${(R() * 190) | 0}" r="${(R() * 1.5 + 0.6).toFixed(1)}" fill="#fff" opacity="${(R() * 0.5 + 0.3).toFixed(2)}"/>`;
  const stars = starGroups.map((g, i) => `<g class="tw tw${i}">${g}</g>`).join('');
  const COL = ['#FF5A4E', '#FFC83D', '#2ED3B7', '#FFF4E0'];
  let bits = '';
  for (let i = 0; i < 46; i++) {
    const x = (R() * 1200) | 0, y = (20 + R() * 210) | 0, c = COL[i % 4], rot = (R() * 180) | 0, o = (0.35 + R() * 0.5).toFixed(2), k = i % 3;
    bits += k === 0 ? `<rect x="${x}" y="${y}" width="16" height="7" rx="2" fill="${c}" opacity="${o}" transform="rotate(${rot} ${x + 8} ${y + 3})"/>`
      : k === 1 ? `<circle cx="${x}" cy="${y}" r="5" fill="${c}" opacity="${o}"/>`
      : `<path d="M${x} ${y}q8 -10 16 0t16 0" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity="${o}" transform="rotate(${rot} ${x + 16} ${y})"/>`;
  }
  svg.innerHTML = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient></defs>
  <rect width="1200" height="300" fill="url(#g)"/><g class="stars">${stars}</g><g class="confet">${bits}</g>
  <path d="M0 236Q300 190 600 228T1200 214V300H0Z" style="fill:var(--hill1)"/>
  <path d="M0 268Q400 240 800 262T1200 256V300H0Z" style="fill:var(--hill2)"/>`;
}

// Full-screen title card between phases.
export function titleCard(title, sub = '', tone = '', picture = '') {
  tap.fn?.('titleCard', [title, sub, tone, picture]);
  if ((matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'))) return;
  document.querySelector('.tcard')?.remove();
  const el = document.createElement('div');
  // Each card arrives a different way (iris, sweep, curtain, diagonal), picked by its title so a game feels varied but not random.
  const kinds = ['iris', 'sweep', 'curtain', 'diag'];
  let h = 0; for (const ch of String(title)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  el.className = `tcard ${tone} tc-${kinds[h % kinds.length]}`;
  el.innerHTML = `<i class="tc-s s1"></i><i class="tc-s s2"></i><i class="tc-s s3"></i><div>${picture ? `<div class="tc-art">${picture}</div>` : ''}<h2>${String(title).split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`;
  document.body.append(el);
  // A title that takes two lines under a picture ran into the host's words above it and the buttons below (A to Boom's
  // "Things with a motor", play-test 23 Dec): it gets smaller until the card keeps clear of both.
  const box = el.lastElementChild, h2 = box.querySelector('h2');
  if (picture) for (let f = parseFloat(getComputedStyle(h2).fontSize), k = 0; k < 8 && f > 40 && box.offsetHeight > innerHeight * 0.76; k++) h2.style.fontSize = `${f *= 0.88}px`;
  setTimeout(() => el.remove(), 3200);
}

// Confetti burst over the whole screen.
export function confetti(colors = ['#7fc8a9', '#f4e9c1', '#a9b8ff', '#ffcf6b', '#e2483d']) {
  if ((matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'))) return;
  if (!claimFx(3200)) return;   // another celebration is still on the screen (js/fxgate.js)
  tap.fn?.('confetti', []);
  const c = document.createElement('canvas');
  c.className = 'fx';
  document.body.append(c);
  // Smooth mode (slow TV boxes): a half-size canvas stretched to the screen and fewer pieces. On the onn a full
  // 1080p canvas cleared every frame pulled a results screen to 53 fps with dips to 30 (Tom, 18 Dec, The Cookie Jar).
  const lite = document.body.classList.contains('lite'), k = lite ? 0.5 : 1;
  const W = innerWidth * devicePixelRatio, H = innerHeight * devicePixelRatio; c.width = W * k; c.height = H * k;
  const x = c.getContext('2d'); x.scale(k, k);
  const bits = Array.from({ length: lite ? 70 : 180 }, () => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 22, vy: -Math.random() * 26 - 8, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, s: (6 + Math.random() * 8) * devicePixelRatio, c: colors[Math.floor(Math.random() * colors.length)] }));
  const t0 = performance.now();
  const step = t => {
    x.clearRect(0, 0, W, H);
    for (const b of bits) { b.vy += 0.6; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.c; x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); x.restore(); }
    t - t0 < 4500 ? requestAnimationFrame(step) : c.remove();
  };
  requestAnimationFrame(step);
}

// Three claw slashes across the screen.
export function clawMarks() {
  tap.fn?.('clawMarks', []);
  if ((matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'))) return;
  const d = document.createElement('div');
  d.className = 'claws';
  d.innerHTML = `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">${[0, 1, 2].map(i => `<path d="M${260 + i * 150} 40 Q${330 + i * 150} 300 ${420 + i * 150} 560" style="animation-delay:${i * 0.12}s"/>`).join('')}</svg>`;
  document.body.append(d);
  setTimeout(() => d.remove(), 5000);
}

// The TV tells the narrator who is playing and which game is on, so recorded lines can be matched in the right voice.
export function voiceContext(names, game) { rec.names = names || []; rec.voice = voiceFor(game); }

// One screen, no scrolling: when what's drawn is taller than the window, the whole game area is scaled down just
// enough to fit (text re-wraps into the extra width that gives). Used by the TV page and the remote screen.
let fitLast = null;
export function fitScreen(app) {
  if (!app) return 1;
  const fits = () => { const r = app.getBoundingClientRect(); return r.bottom <= innerHeight - 4 && r.right <= innerWidth + 1; };
  const b = document.body;
  const setZoom = (z, spread) => { app.style.zoom = z; app.style.maxWidth = spread ? 'none' : ''; app.style.width = spread ? 100 / z + '%' : ''; app.style.boxSizing = spread ? 'border-box' : ''; };
  // The same screen drawn again (a player joining the seat screen, a picture arriving) nearly always needs the scale
  // it had: try that first, and only search again if it no longer fits or there is clearly room to grow. The full
  // search lays the screen out 16 times; on the onn TV box that froze the seat screen for over a second, twice, every
  // time somebody joined (measured 6 Dec).
  const key = innerWidth + 'x' + innerHeight + '|' + (app.firstElementChild?.className || '');
  if (fitLast && fitLast.key === key) {
    b.classList.add('compact'); setZoom(fitLast.z, fitLast.spread);
    if (fits()) { setZoom(Math.min(1, fitLast.z * 1.06), fitLast.spread); if (!fits()) { setZoom(fitLast.z, fitLast.spread); return fitLast.z; } }
  }
  fitLast = null;
  app.style.zoom = ''; app.style.maxWidth = ''; app.style.width = ''; app.style.boxSizing = ''; b.classList.remove('compact');
  if (fits()) return 1;
  // First tighten the layout (smaller header, less padding, name lists side by side); only then scale down.
  b.classList.add('compact');
  if (fits()) return 1;
  // Shrinking frees width at the sides: let the game use it, so less shrinking is needed.
  // Then scale. Shrinking frees width at the sides, so try both letting the game spread into it (text and lists
  // re-flow wider and need less shrinking) and keeping its shape (better for boards that grow taller when wider).
  const search = spread => {
    let lo = 0.4, hi = 1;
    for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; setZoom(mid, spread); if (fits()) lo = mid; else hi = mid; }
    return { z: lo, spread };
  };
  const a = search(true), k = search(false), best = a.z >= k.z ? a : k;
  setZoom(best.z, best.spread);
  fitLast = { key, z: best.z, spread: best.spread };
  return best.z;
}
// The stage: during a game the play area is laid out at a fixed design width and then scaled to fill the screen,
// up as well as down, so it looks the same on a TV box, a laptop and a big monitor. A few design widths are tried
// and the one that ends up largest on screen wins (tall boards prefer a wider layout).
let stageH = -1, stageRO = null;
let stageLast = null;
// The design width is chosen once per screen (a game's phase), not on every redraw: each width tried costs a full style
// and layout pass; on the onn TV box each refit of Map Dart's map screen took 80-250 ms (measured on the TV, 5 Dec).
let fitKey = '';
const widthMemo = new Map();   // game|step -> the design width it was given (Smooth mode reuses it)
export function stageFit(app, on, key) {
  if (key !== undefined) fitKey = key;
  const st = app.style;
  // Content that grows or shrinks after it is drawn (a tip fading out, a list filling in) triggers a fresh fit.
  if (!stageRO && typeof ResizeObserver === 'function') { stageRO = new ResizeObserver(() => { if (document.body.classList.contains('onstage') && app.offsetHeight !== stageH) stageFit(app, true); }); stageRO.observe(app); }
  if (!on) { stageLast = null; st.transform = ''; st.width = ''; st.maxWidth = ''; st.position = ''; st.left = ''; st.top = ''; st.transformOrigin = ''; st.removeProperty('--vw'); st.removeProperty('--vh'); return fitScreen(app); }
  document.body.classList.remove('compact');
  st.zoom = ''; st.position = 'absolute'; st.left = '50%'; st.maxWidth = 'none'; st.transformOrigin = '50% 0'; st.transform = 'translateX(-50%)';
  // A small safe margin all round for TVs that crop the edges; the rest is the game's (Tom, 10 Dec: use more of the screen).
  const availW = innerWidth * 0.95, top = innerHeight * 0.035, availH = innerHeight * 0.93;
  // Sizes written in screen units (vw, vh) are measured against the design size inside the stage, not the real screen.
  // Only when they change: a new --vw on the stage restyles everything inside it.
  const setUnits = w => { const vw = w / 93 + 'px', vh = (w / 0.93) * (innerHeight / innerWidth) / 100 + 'px'; if (st.getPropertyValue('--vw') !== vw) st.setProperty('--vw', vw); if (st.getPropertyValue('--vh') !== vh) st.setProperty('--vh', vh); };
  let best = null;
  const few = document.body.classList.contains('few');
  // A narrow stage whose content has since grown taller than the screen goes back to the usual widths.
  const outgrown = w => { if (w >= 1040) return false; setUnits(w); st.width = w + 'px'; return availH / Math.max(app.offsetHeight, 1) < availW / 1040; };
  // A game can ask for one design width (a wide table, say) with --stage-w on its .stage.
  const want = +getComputedStyle(app.firstElementChild || app).getPropertyValue('--stage-w') || 0;
  const same = stageLast && stageLast.key === fitKey && stageLast.iw === innerWidth && stageLast.ih === innerHeight;
  // Smooth mode (16 Dec, traced on the onn 4K Pro): each width tried is a full restyle and layout of the screen, 0.2 s and
  // more there, three times at every step change. The same step in a later round takes the width it got the first time.
  const memoKey = fitKey.replace(/\|[^|]*$/, ''), lite = document.body.classList.contains('lite'), memo = lite && !same && !want ? widthMemo.get(memoKey) : 0;
  for (const w of want ? [want] : same && !outgrown(stageLast.w) ? [stageLast.w] : memo && !outgrown(memo) ? [memo] : [1040, 1260, 1500]) {
    // A wider layout can't be drawn larger than the screen's width allows. When even that wouldn't beat the best so far, it is
    // not tried: each try restyles and lays out the whole screen (23 Dec).
    if (best && availW / w <= best.z * 1.04) break;
    setUnits(w); st.width = w + 'px';
    // Layout height, not scroll height: something flying or popping in (a scaled-up stamp, a score chip changing places)
    // sticks out for a moment and must not make the whole stage shrink and jump for a frame.
    const h = Math.max(app.offsetHeight, 1), z = Math.min(availW / w, availH / h, 2.6);
    if (!best || z > best.z * 1.04) best = { w, h, z };   // biggest on screen wins; ties go to the narrower layout
  }
  // Two to four people leave many screens a third empty (Tom, 23 Dec: make them bigger). A narrower design width is drawn
  // larger; it is taken only when everything still fits inside it, across as well as down.
  if (few && !want && !same && !memo && best.w === 1040 && best.h * best.z < availH * 0.8) for (const w of [900, 780]) {
    setUnits(w); st.width = w + 'px';
    const h = Math.max(app.offsetHeight, 1), z = Math.min(availW / w, availH / h, 2.6);
    if (app.scrollWidth > w + 2 || z <= best.z * 1.04) break;
    best = { w, h, z };
  }
  setUnits(best.w); st.width = best.w + 'px';
  // Small changes in content height (a line of text more or less) don't re-zoom the stage: it only grows when there
  // is clearly more room, and always shrinks when it must, so the picture isn't seen breathing in and out.
  if (stageLast && stageLast.w === best.w && stageLast.iw === innerWidth && stageLast.ih === innerHeight && best.z >= stageLast.z && best.z < stageLast.z * 1.07) best.z = stageLast.z;
  // Keep clear of the join badge in the bottom-left corner: shrink just enough that the two don't overlap.
  const jq = document.getElementById('joinqr'), jr = jq && !jq.hidden ? jq.getBoundingClientRect() : null;
  if (jr && jr.width) {
    const left = (innerWidth - best.w * best.z) / 2, bottom = top + Math.max(0, availH - best.h * best.z) * 0.42 + best.h * best.z;
    // Shrinking also moves the stage down (it sits 42% of the way into the spare room), so the height that clears the
    // badge counts that in (review 7 Dec: the badge still covered the first score chip at 10+ players).
    if (left < jr.right + 8 && bottom > jr.top - 8) best.z = Math.min(best.z, Math.max((innerWidth - 2 * (jr.right + 8)) / best.w, (jr.top - 8 - top - availH * 0.42) / (best.h * 0.58)));
  }
  // Short screens sit a little above the middle: the eye reads that as centered on a TV.
  st.top = Math.round(top + Math.max(0, availH - best.h * best.z) * 0.42) + 'px';
  st.transform = `translateX(-50%) scale(${best.z.toFixed(3)})`;
  stageH = app.offsetHeight;
  stageLast = { w: best.w, z: best.z, iw: innerWidth, ih: innerHeight, key: fitKey };
  if (!same && !want && !memo) { if (widthMemo.size > 200) widthMemo.clear(); widthMemo.set(memoKey, best.w); }
  return best.z;
}
export function keepFitted(app) {
  let t = 0;
  const go = () => { clearTimeout(t); t = setTimeout(() => (document.body.classList.contains('onstage') ? stageFit(app, true) : fitScreen(app)), 30); };
  addEventListener('resize', go);
  // Pictures arriving late change the height. Not those inside fixed-size boxes (game cards, the chooser's big
  // picture, the preview): on the menu each card's picture used to set off a full re-fit (5 Dec, onn TV).
  // Character faces (img.av) sit in boxes of their own fixed size, so they never change the height either; every redraw
  // puts them back and each one's load used to set off a full re-fit of the stage (14 Dec, frame-rate log: reveals,
  // Tile Trail's word wall). A real change in height is still caught by the stage's ResizeObserver.
  app.addEventListener('load', e => { if (e.target?.classList?.contains('av')) return; if (!document.body.classList.contains('onstage') && e.target?.closest?.('.gcard, .gimg, .hero, .pvstage')) return; go(); }, true);
  return go;
}

// Helium night (js/tv.js twist of the night): the host's clips play faster and higher.
let voiceRate = 1;
export function setVoiceRate(r) { voiceRate = r > 0.5 && r < 2 ? r : 1; }
