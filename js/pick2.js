// The big two-way choice on phones (22 Dec): two picture cards side by side, as tall as the room left (fitReach in
// js/play.js sets --ph). One look for every game that asks one thing or the other. The pictures are art/pick/, made by
// tools/clips/pickkit.py. A list of exactly two answers in words (.opts) gets the same size by itself: twoBig().
//   pick2([{ d: 'data-v="1"', pic: 'diamond', t: 'TRUE', tone: 'good', on: false, off: false, sub: '' }, {...}])
const V = 1;
const src = p => (p.includes('/') ? p : `art/pick/${p}.webp?v=${V}`);
export const pick2 = two => `<div class="pick2${two.some(x => x.on) ? ' chosen' : ''}">${two.map(x => `<button class="p2 ${x.tone || ''}${x.on ? ' on' : ''}" ${x.d} aria-pressed="${!!x.on}"${x.off ? ' disabled' : ''}>${x.pic ? `<i style="background-image:url(${src(x.pic)})" aria-hidden="true"></i>` : ''}<b${String(x.t).length > 34 ? ' class="long"' : ''}>${x.t}</b>${x.sub ? `<small>${x.sub}</small>` : ''}</button>`).join('')}</div>`;
export const thumbs = (attr, on, yes, no) => pick2([{ d: `${attr}="y"`, pic: 'thumb-up', t: yes, tone: 'good', on: on === 'y' }, { d: `${attr}="n"`, pic: 'thumb-down', t: no, tone: 'bad', on: on === 'n' }]);
// Exactly two answers in a list: side by side and big.
export function twoBig(root) {
  root.querySelectorAll('.opts').forEach(o => { const k = [...o.children]; o.classList.toggle('duo', k.length === 2 && k.every(b => b.matches('button.opt:not(.small)') && b.textContent.length <= 90)); });
}
