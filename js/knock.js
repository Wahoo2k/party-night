// The "loser goes" moves (22 Dec, Tom liked the glove in Bracket Battle): one physical moment per game, only when something
// is decided. Every game keeps its own markup; the styles are in css/knock.css and the rendered pieces in art/knock/
// (tools/clips/knockkit.py). knock('hook') adds the stylesheet once and fetches the pictures while the room is still
// answering, so the first move never waits for a download.
const CSS_V = '2026-12-26-knock8', ART_V = 1, got = new Set(), keep = [];
if (typeof document !== 'undefined' && !document.getElementById('css-knock')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-knock', rel: 'stylesheet', href: new URL('../css/knock.css?v=' + CSS_V, import.meta.url).href }));
export function knock(...names) {
  if (typeof Image === 'undefined') return;
  for (const n of names) if (!got.has(n)) { got.add(n); const im = new Image(); im.src = new URL(`../art/knock/${n}.webp?v=${ART_V}`, import.meta.url).href; im.decode?.().catch(() => {}); keep.push(im); }
}

// Trivia Board's wrong answers break like a pane of glass: the pane as it stood, and pieces of the same pane cut along the
// cracks (clip-path), which spread, hang a moment and fall. few: four pieces instead of seven, for several panes at once.
const rim = [[18, 0], [62, 0], [100, 15], [100, 78], [66, 100], [24, 100], [0, 48]], corners = { 1: [100, 0], 3: [100, 100], 5: [0, 100], 6: [0, 0] }, hit = [54, 46];
const pieces = few => { const idx = few ? [0, 2, 4, 6] : rim.map((_, i) => i); return idx.map((a, n) => { const b = idx[(n + 1) % idx.length], pts = [hit, rim[a]]; for (let i = a; i !== b; i = (i + 1) % rim.length) { if (i !== a) pts.push(rim[i]); if (corners[i]) pts.push(corners[i]); } pts.push(rim[b]); return pts; }); };
export function shatter(pane, few = false) {
  return `<div class="knpane">${pane}</div>${pieces(few).map((pts, k) => { const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length - hit[0], cy = pts.reduce((t, p) => t + p[1], 0) / pts.length - hit[1];
    return `<div class="knshard" aria-hidden="true" style="clip-path:polygon(${pts.map(p => p.map(n => n + '%').join(' ')).join(',')});--dx:${(cx * 1.5).toFixed(0)}px;--dy:${(cy * 0.9).toFixed(0)}px;--r:${(cx < 0 ? -1 : 1) * (14 + (k * 17) % 40)}deg;--w:${(k * 37) % 90}ms"><div class="knpane">${pane}</div></div>`; }).join('')}`;
}

// Moves on the vote spotlight's card (js/tv.js spotRow, data-spot-move on the deciding row): the cell door that shuts on a
// guilty verdict, the claw that lifts the odd one out. at: ms from the card's start. extra: how much longer the card stays.
export const SPOT_MOVES = {
  bars: { html: '<div class="knbars"></div>', stamp: 420, extra: 700, snd: [['whoosh', 0], ['noise-sword', 330]] },
  claw: { html: '<div class="knclaw"><i></i><i></i></div>', stamp: 0, extra: 1500, snd: [['whoosh', 250], ['lockin', 800], ['noise-slideup', 1050]] },
};
