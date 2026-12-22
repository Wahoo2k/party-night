// Shared bits for the clue games (Name Jar, Picture Charades), so nobody just sits and watches
// (Tom, 30 Nov):
//   Typed guesses: guessers can type on their phone as well as shout. A typed guess that matches the card counts as
//                  "got it" by itself, which also lets remote players join in.
//   Call it:       while a team gets ready, the other team calls Over or Under on how many they'll get. If the
//                  calling team's majority is right, their team takes a point.
import { pick2 } from '../pick2.js';
import { esc } from '../ui.js';

export const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, '');

function lev(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
  }
  return d[b.length];
}

// Right answer, give or take a typo (none for short words, one from 5 letters, two from 9) or a missing "the".
export function typedMatch(guess, answer) {
  const g = norm(guess), a = norm(answer);
  if (!g || !a) return false;
  if (g === a) return true;
  const tol = a.length >= 9 ? 2 : a.length >= 5 ? 1 : 0;
  return tol > 0 && Math.abs(g.length - a.length) <= tol && lev(g, a) <= tol;
}

// The last few typed guesses, for the TV ticker and the clue-giver's phone.
export function logTyped(s, name, text, ok) {
  s.typed = [...(s.typed || []), { name, text: String(text || '').slice(0, 30), ok }].slice(-5);
}

// Over/under line: the average so far (half a point past it, so there are no ties), 2½ to start.
export function callLine(hist) {
  return Math.max(1, hist?.length ? Math.round(hist.reduce((x, y) => x + y, 0) / hist.length) : 2) + 0.5;
}

// calls: pid -> true (over) / false (under). Majority of the callers decides; a tie is no call.
export function settleCall(calls, callers, got, line) {
  const votes = callers.map(pid => calls?.[pid]).filter(x => x === true || x === false);
  const over = votes.filter(Boolean).length, under = votes.length - over;
  if (!votes.length || over === under) return { line, got, call: null, right: false };
  const call = over > under;
  return { line, got, call, right: (got > line) === call };
}

export const lineText = l => `${Math.floor(l)}½`;

// ---------- phone pieces ----------
// The Over/Under buttons for the calling team (during "ready").
export function callHtml(v) {
  if (!v.callLine) return '';
  return `<div class="callit"><p class="muted">📣 Call it for your team</p><h3>Will they get more than ${lineText(v.callLine)}?</h3>${pick2([{ d: 'data-call="1"', pic: 'arrow-up', t: 'Over', tone: 'warm', on: v.myCall === true }, { d: 'data-call="0"', pic: 'arrow-down', t: 'Under', tone: 'cool', on: v.myCall === false }])}<p class="muted small">If most of your team calls it right, your team gets a point.</p></div>`;
}
export function wireCall(el, send) {
  el.querySelectorAll('[data-call]').forEach(b => (b.onclick = () => send({ type: 'call', over: b.dataset.call === '1' })));
}
export function callResultHtml(r, teamName) {
  if (!r || r.call === null) return '';
  return `<p class="say callres ${r.right ? 'win' : ''}">📣 ${esc(teamName)} called ${r.call ? 'Over' : 'Under'} ${lineText(r.line)}: ${r.right ? 'right! +1' : 'wrong'}</p>`;
}

// A type-your-guess box that keeps what you typed (and the keyboard) through the phone's redraws.
let draft = '', keep = false;
export function typeHtml(v) {
  if (!v.canType) return '';
  return `<form class="typeguess" autocomplete="off"><input maxlength="30" placeholder="…or type your guess" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(draft)}"><button class="btn" type="submit">Guess</button></form>${v.myLast ? `<p class="muted small center">${v.myLast.ok ? '✓' : '✗'} “${esc(v.myLast.text)}”</p>` : ''}`;
}
export function wireType(el, send) {
  const f = el.querySelector('.typeguess');
  if (!f) { draft = ''; keep = false; return; }
  const inp = f.querySelector('input');
  inp.oninput = () => (draft = inp.value);
  inp.onfocus = () => (keep = true); inp.onblur = () => setTimeout(() => (keep = document.activeElement === inp), 0);
  if (keep) { inp.focus(); try { inp.setSelectionRange(draft.length, draft.length); } catch {} }
  f.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; send({ type: 'guess', text: t }); draft = ''; inp.value = ''; keep = true; inp.focus(); };
}
export function tickerHtml(typed) {
  return typed?.length ? `<div class="typedticker">${typed.map(t => `<span class="${t.ok ? 'win' : ''}">${esc(t.name)}: “${esc(t.text)}”${t.ok ? ' ✓' : ''}</span>`).join('')}</div>` : '';
}
