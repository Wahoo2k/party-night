// The star: once your own answers are in, you pick the one you back, and it pays more if it comes good (24 Dec, Tom's yes
// to the strategy list). Letter Lists, Sort It Out and Tile Trail share this phone screen; each game sets what it pays.
import { esc } from '../ui.js';

export const STAR_MS = 10000;   // for whoever has not starred yet once the clock has run out

// items: [{ id, t, note }], in the order to show them.
export const starHtml = (head, how, items, cols = 1) => `<h2>${esc(head)}</h2><p class="say">${esc(how)}</p>
  <div class="starpick" style="--c:${cols}">${items.map(x => `<button type="button" class="opt" data-star="${esc(x.id)}"><i aria-hidden="true">☆</i><b>${esc(x.t)}</b>${x.note ? `<small>${esc(x.note)}</small>` : ''}</button>`).join('')}</div>`;
export function starBind(el, pick) {
  const all = [...el.querySelectorAll('[data-star]')];
  all.forEach(b => (b.onclick = () => { all.forEach(x => (x.disabled = true)); b.classList.add('on'); b.querySelector('i').textContent = '★'; pick(b.dataset.star); }));
}
