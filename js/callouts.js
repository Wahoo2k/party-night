// Answers one at a time (Tom, 1 Dec: "show what each person guesses... one by one", first in Crowd Pleaser and Spin &
// Solve, then the whole portfolio). A game exports callouts(v) for a reveal: a list of
//   { who: name, text: the answer in big letters, ok: true | false | null, res: the result line, pts: points won }
// and the TV shows each as a card in turn: the answer lands, then the result (a hit dings, a miss shakes red with the
// buzzer), and points fly from the card into that player's score, which counts up as they land. The game's clock and
// any held scores wait for the cards (js/tv.js runCallouts).
export const CO = { first: 500, show: 950, hit: 1150, miss: 1450, gap: 180 };
// Big rooms (review 7 Dec: 20 cards one at a time ran 30–45 s): past six answers the cards come a page at a time, up to
// six together (DESIGN rule 23). A page lands at once, its results turn over in quick order, then it clears.
export const PAGE = 6;
// An item may carry `smash`: its miss breaks like glass instead of shaking red.
// The first item may carry `after` (ms): the cards wait that long, so a game's own first beat (faces landing on bars)
// plays before them.
export function calloutPlan(items) {
  let t = CO.first + (items[0]?.after || 0);
  if (items.length <= PAGE) {
    const list = items.map(it => {
      const o = { ...it, start: t, x: t + CO.show };
      o.end = o.x + (it.ok === false ? CO.miss : CO.hit);
      t = o.end + CO.gap;
      return o;
    });
    return { items: list, total: t };
  }
  const pages = Math.ceil(items.length / PAGE), per = Math.ceil(items.length / pages), list = [];
  for (let p = 0; p < pages; p++) {
    const page = items.slice(p * per, (p + 1) * per), n = page.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
    const step = Math.max(110, 900 / n), last = t + CO.show + (n - 1) * step, end = last + CO.miss + 300;
    page.forEach((it, j) => {
      const c = j % cols, r = Math.floor(j / cols), inRow = Math.min(cols, n - r * cols);
      list.push({ ...it, start: t + j * 70, x: t + CO.show + j * step, end, sub: j > 0, page: p, cx: c - (inRow - 1) / 2, cy: r - (rows - 1) / 2,
        quiet: j > 0 && it.ok === page[j - 1].ok });
    });
    t = end + CO.gap;
  }
  return { items: list, total: t, paged: true };
}
import { shatter } from './knock.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Several names on one card (players who gave the same answer): "Ana, Ben & Cy".
const names = w => { const l = Array.isArray(w) ? w : [w]; return l.length < 2 ? l[0] || '' : l.slice(0, -1).join(', ') + ' & ' + l[l.length - 1]; };
// One card element per item, all timed by CSS from the moment the box is added (so a redraw can't restart them).
export function calloutBox(plan, face) {
  const box = document.createElement('div');
  box.className = 'callouts' + (plan.paged ? ' paged' : '');
  // smash: a miss breaks like glass (Trivia Board, 22 Dec); its answer stays struck out in the air with the result.
  const who = it => `<small>${(Array.isArray(it.who) ? it.who : [it.who]).map(face).join('')}<span>${esc(names(it.who))}</span></small>`;
  const broken = it => `${shatter(`${who(it)}<b>${esc(it.text || '—')}</b>`, plan.paged)}<div class="coleft">${who(it)}<s>${esc(it.text || '—')}</s>${it.res ? `<span class="cores">${esc(it.res)}</span>` : ''}</div>`;
  box.innerHTML = plan.items.map((it, i) => `<div class="co ${it.smash && it.ok === false ? 'smash' : ''} ${it.ok === true ? 'hit' : it.ok === false ? 'miss' : 'meh'}" data-i="${i}" style="--t:${it.start}ms;--x:${it.x}ms;--e:${it.end}ms${plan.paged ? `;--cx:${it.cx};--cy:${it.cy}` : ''}">${it.smash && it.ok === false ? broken(it) : `${who(it)}<b>${esc(it.text || '—')}</b>${it.res ? `<span class="cores">${esc(it.res)}</span>` : ''}`}</div>`).join('');
  return box;
}
