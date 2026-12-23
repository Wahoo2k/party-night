// Long words shrink to fit, never split (Tom, 9 Dec: "Before Thanksgiving" broke as "Thanksgivin / g" on a Hot Take
// reveal card). Big TV text keeps overflow-wrap:anywhere as a last resort, but before the browser has to break a word
// the text box's font shrinks until its longest word fits on one line. Only text with a word of 8+ letters is measured,
// so most redraws cost nothing (smoothness first). fitWords(root) runs after every TV redraw and on the answer cards.
const MIN_LEN = 8, FLOOR = 0.45;
let ctx = null;
const sized = new WeakSet();   // boxes this file has given a size
const isInline = d => d.startsWith('inline') || d === 'contents';
function wordWidth(word, cs) {
  ctx ||= document.createElement('canvas').getContext('2d');
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const w = cs.textTransform === 'uppercase' ? word.toUpperCase() : cs.textTransform === 'lowercase' ? word.toLowerCase() : word;
  const ls = parseFloat(cs.letterSpacing) || 0;
  return ctx.measureText(w).width + ls * w.length;
}
// How much the box's font must shrink so every long word inside it fits its width (1 = it already fits). A box as wide as
// its own word reports a rounded width, up to half a pixel less than the word: that counts as a fit.
function need(box) {
  const bs = getComputedStyle(box), avail = box.clientWidth - (parseFloat(bs.paddingLeft) || 0) - (parseFloat(bs.paddingRight) || 0);
  if (avail <= 0) return 1;
  let k = 1;
  const tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  for (let t = tw.nextNode(); t; t = tw.nextNode()) {
    const long = t.data.replace(/-/g, '- ').split(/\s+/).filter(w => w.length >= MIN_LEN);
    if (!long.length || !t.parentElement) continue;
    const cs = getComputedStyle(t.parentElement);
    for (const w of long) { const ww = wordWidth(w, cs); if (ww > avail + Math.max(1.5, ww * 0.015)) k = Math.min(k, avail / ww); }
  }
  return k;
}
// parts: the elements a redraw built new (js/keepdom.js); the rest was measured when it was first drawn.
export function fitWords(root, parts) {
  if (!root || typeof document === 'undefined' || (parts && !parts.length)) return;
  const boxes = new Set();
  for (const part of parts || [root]) {
    const tw = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
    for (let t = tw.nextNode(); t; t = tw.nextNode()) {
      if (!/\S{8}/.test(t.data)) continue;
      let el = t.parentElement;
      while (el && el !== root && isInline(getComputedStyle(el).display)) el = el.parentElement;
      if (el) boxes.add(el);
    }
  }
  // Everything is measured first and changed after: a change between two measurements makes the browser lay the whole
  // screen out again for the next one (23 Dec, a third of a redraw on a slowed computer).
  for (const [box, base, k0] of [...boxes].map(box => [box, parseFloat(getComputedStyle(box).fontSize), need(box)])) {
    const was = box.style.fontSize;
    let k = k0;
    for (let pass = 0; pass < 3 && k < 1; pass++) {
      const now = parseFloat(getComputedStyle(box).fontSize), width = box.clientWidth, next = Math.max(base * FLOOR, 12, Math.floor(now * k * 0.97));
      if (next >= now) break;
      box.style.fontSize = next + 'px'; sized.add(box);
      const w0 = box.clientWidth, k2 = need(box);
      if (k2 <= k || (k2 < 1 && w0 < width * (next / now) * 1.02)) { box.style.fontSize = was; break; }   // the long word sits in a child with its own size, or the box is only as wide as its word: leave it
      k = k2;
    }
  }
}

// A stylesheet or a font that arrives after a screen was drawn changes every size on it: the words fitted before are
// measured again. Without this "Benjamin", squeezed for a moment before the game's own styles came, stayed at 14 px where
// 34 fits, for as long as that part of the screen was kept (23 Dec). Call once, with the element that is redrawn.
export function refitLate(root) {
  let due = 0;
  const again = () => { clearTimeout(due); due = setTimeout(() => {
    const old = [...root.querySelectorAll('[style*="font-size"]')].filter(b => sized.has(b));
    for (const b of old) b.style.fontSize = '';
    fitWords(root);
  }, 60); };
  document.addEventListener('load', e => { if (e.target?.rel === 'stylesheet') again(); }, true);
  document.fonts?.addEventListener?.('loadingdone', again);
}
