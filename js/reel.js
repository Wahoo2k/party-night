// The highlight reel (22 Dec, Tom: "is there anything we can show/replay on screen afterwards?"): after the winner's podium
// and before the final results, two or three moments from the game just played, redrawn from what happened (no recorded
// video). It plays by itself, never longer than REEL_MAX, and any button on the remote ends it (js/tv.js playReel).
//
// A game keeps what it needs as it goes (s.reel) and exports reel(s) → [{ kind, ms, html, beats }], best moment last.
// Everything moves by CSS (css/reel.css): --s is when the moment starts, and at(ms) starts a piece that long into it, so the
// whole reel is one still page the box only has to composite. beats: [[ms into the moment, sound], …].
import { esc } from './ui.js';
export const REEL_MAX = 15000, LEAD = 1000;
const CSS_V = '2026-12-22-reel1';

export const at = ms => `--d:calc(var(--s) + ${Math.round(ms)}ms)`;
export const face = (name, mood = 'happy', cls = '', style = '') => `<i class="rface ${cls}" data-face="${esc(name)}" data-mood="${mood}" style="${style}"></i>`;
export const kicker = t => `<h3 class="rkick rin" style="${at(100)}">${esc(t)}</h3>`;

// Lays the moments end to end. Too long for REEL_MAX: the earliest go first, because the best one is last.
export function buildReel(moments) {
  const list = (moments || []).filter(m => m?.html && m.ms > 0);
  while (list.length && LEAD + list.reduce((t, m) => t + m.ms, 0) > REEL_MAX) list.shift();
  if (!list.length) return null;
  let t = LEAD; const beats = [[0, 'whoosh']], parts = [], bars = [];
  for (const m of list) {
    parts.push(`<section class="rm rm-${m.kind}" style="--s:${t}ms;--len:${m.ms}ms">${m.html}</section>`);
    bars.push(`<i style="--s:${t}ms;--len:${m.ms}ms;flex:${m.ms}"><b></b></i>`);
    for (const [ms, name] of m.beats || []) beats.push([t + ms, name]);
    t += m.ms;
  }
  return { ms: t, beats, html: `<div class="rbox"><h2 class="rlead">Highlights</h2><div class="rbars">${bars.join('')}</div>${parts.join('')}<p class="rskip">Press any button to skip</p></div>` };
}
// The stylesheet, and any pictures the reel needs, fetched while the podium is still up.
export function warmReel(reel) {
  if (typeof document === 'undefined') return;
  if (!document.getElementById('css-reel')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-reel', rel: 'stylesheet', href: new URL('../css/reel.css?v=' + CSS_V, import.meta.url).href }));
  warmReel.keep = [...new Set([...(reel?.html || '').matchAll(/src="(art\/[^"]+)"/g)].map(m => m[1]))].map(u => { const im = new Image(); im.src = u; im.decode?.().catch(() => {}); return im; });
}
