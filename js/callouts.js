// Answers one at a time (Tom, 1 Dec: "show what each person guesses... one by one", first in Crowd Says and Spin &
// Solve, then the whole portfolio). A game exports callouts(v) for a reveal: a list of
//   { who: name, text: the answer in big letters, ok: true | false | null, res: the result line, pts: points won }
// and the TV shows each as a card in turn: the answer lands, then the result (a hit dings, a miss shakes red with the
// buzzer), and points fly from the card into that player's score, which counts up as they land. The game's clock and
// any held scores wait for the cards (js/tv.js runCallouts).
export const CO = { first: 500, show: 950, hit: 1150, miss: 1450, gap: 180 };
export function calloutPlan(items) {
  const k = items.length > 6 ? 0.75 : 1;   // a big room moves faster
  let t = CO.first;
  const list = items.map(it => {
    const o = { ...it, start: t, x: t + CO.show * k };
    o.end = o.x + (it.ok === false ? CO.miss : CO.hit) * k;
    t = o.end + CO.gap;
    return o;
  });
  return { items: list, total: t };
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Several names on one card (players who gave the same answer): "Ana, Ben & Cy".
const names = w => { const l = Array.isArray(w) ? w : [w]; return l.length < 2 ? l[0] || '' : l.slice(0, -1).join(', ') + ' & ' + l[l.length - 1]; };
// One card element per item, all timed by CSS from the moment the box is added (so a redraw can't restart them).
export function calloutBox(plan, face) {
  const box = document.createElement('div');
  box.className = 'callouts';
  box.innerHTML = plan.items.map((it, i) => `<div class="co ${it.ok === true ? 'hit' : it.ok === false ? 'miss' : 'meh'}" data-i="${i}" style="--t:${it.start}ms;--x:${it.x}ms;--e:${it.end}ms"><small>${(Array.isArray(it.who) ? it.who : [it.who]).map(face).join('')}<span>${esc(names(it.who))}</span></small><b>${esc(it.text || '—')}</b>${it.res ? `<span class="cores">${esc(it.res)}</span>` : ''}</div>`).join('');
  return box;
}
