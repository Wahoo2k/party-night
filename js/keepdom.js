// Redraws that keep what didn't change (23 Dec, Tom: use the day to make the games faster on the real TV). A game draws
// its TV screen by writing the whole screen's HTML; every vote, answer or lock-in used to throw all of it away and
// build it again, which on the onn box took 100 to 250 ms each time (measured there on 23 Dec: nearly every freeze in a
// game was one of these). Here the new HTML is compared with the HTML of the last draw, and only the parts that
// differ are replaced. Everything else stays the same element: no new styles, layout, pictures or paint for it, and an
// animation that is running on it carries on.
//
// The comparison is between the two pieces of HTML as the game wrote them, never the live screen, because the TV adds
// to the live screen afterwards (characters, ticks, held scores). `rec` remembers, for each node of the last HTML, the
// live node it became.
//
// Used by js/tv.js drawGame() for redraws inside a step; the first draw of a step is always built new.

const walk = root => { const out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_ALL); while (w.nextNode()) out.push(w.currentNode); return out; };
const parse = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };
const sameTag = (a, b) => {
  if (a.nodeType !== 1 || b.nodeType !== 1 || a.localName !== b.localName || a.attributes.length !== b.attributes.length) return false;
  for (const x of a.attributes) if (b.getAttribute(x.name) !== x.value) return false;
  return true;
};
// The frame of the screen may change its classes (the stage's "enter") without being built again.
const FRAME = /(^|\s)(stage|panel|scores)(\s|$)/;
const frame = (a, b) => a.nodeType === 1 && b.nodeType === 1 && a.localName === b.localName && FRAME.test(a.className) && FRAME.test(b.className) && a.className.match(FRAME)[2] === b.className.match(FRAME)[2] && !a.closest('svg');

// Remember a screen that was just written with el.innerHTML = html (call before anything else touches it).
export function remember(el, html) { return { html, nodes: walk(el) }; }

// Draw `html` into `el`, keeping what didn't change since `rec`. Returns the new record and the elements that are new
// (`added`; `touched`: boxes that only got new words), or null when the screen can't be compared (something else has drawn there): then write it the usual way.
// `before(removed)` is called with the live nodes about to go, while they are still on screen.
export function redraw(el, html, rec, before) {
  if (!rec || !rec.nodes.length || !rec.nodes[0].isConnected || rec.nodes[0].parentNode !== el) return null;
  if (html === rec.html) return { rec, added: [], removed: [], touched: [] };
  const old = parse(rec.html), oldNodes = walk(old), fresh = parse(html), newNodes = walk(fresh);
  if (oldNodes.length !== rec.nodes.length) return null;
  const live = new Map(oldNodes.map((n, i) => [n, rec.nodes[i]])), to = new Map(), plan = [];
  // The same piece in both: every node inside it stands for the same live node as before.
  const same = (o, n) => { to.set(n, live.get(o)); const a = walk(o), b = walk(n); for (let i = 0; i < b.length; i++) to.set(b[i], live.get(a[i])); };
  const kids = (o, n, L) => {
    const A = [...o.childNodes], B = [...n.childNodes], keep = new Set(), at = new Array(B.length);
    const here = x => live.get(x)?.parentNode === L;
    const pair = (a, b, i) => { keep.add(live.get(a)); at[i] = live.get(a); };
    // Equal pieces from the top and from the bottom; what is left in the middle is matched in order.
    let s = 0, e = 0;
    while (s < A.length && s < B.length && here(A[s]) && A[s].isEqualNode(B[s])) { same(A[s], B[s]); pair(A[s], B[s], s); s++; }
    while (e < A.length - s && e < B.length - s && here(A[A.length - 1 - e]) && A[A.length - 1 - e].isEqualNode(B[B.length - 1 - e])) { same(A[A.length - 1 - e], B[B.length - 1 - e]); pair(A[A.length - 1 - e], B[B.length - 1 - e], B.length - 1 - e); e++; }
    let i = s; const Ae = A.length - e, Be = B.length - e;
    for (let j = s; j < Be; j++) {
      const b = B[j]; let k = -1;
      for (let q = i; q < Ae; q++) if (here(A[q]) && A[q].isEqualNode(b)) { k = q; break; }
      if (k >= 0) { same(A[k], b); pair(A[k], b, j); i = k + 1; continue; }
      const a = A[i];
      // Not the same, but the same kind of box in the same place: look inside it. Not when a later new piece is this old
      // one (something was added above it).
      if (i < Ae && here(a) && b.nodeType === 1 && a.nodeType === 1 && a.childNodes.length && (sameTag(a, b) || frame(a, b)) && !(j + 1 < Be && B.slice(j + 1, Be).some(x => x.isEqualNode(a)))) {
        const la = live.get(a); to.set(b, la); pair(a, b, j); i++;
        plan.push(() => dress(a, b, la)); kids(a, b, la); continue;
      }
      at[j] = null; if (i < Ae && !(j + 1 < Be && B.slice(j + 1, Be).some(x => a.isEqualNode(x)))) i++;
    }
    // The kept ones go back into the game's own order: the TV may have moved score chips (holdOrder), and notes that order in
    // data-gi, which it works out again.
    plan.push(() => {
      for (const c of [...L.childNodes]) if (!keep.has(c)) { removed.push(c); }
      return () => { for (const c of [...L.childNodes]) if (!keep.has(c)) c.remove(); let ref = L.firstChild; for (let j = 0; j < B.length; j++) { const x = at[j]; if (x) { if (x.dataset?.gi) delete x.dataset.gi; if (x === ref) ref = x.nextSibling; else L.insertBefore(x, ref); continue; } const n2 = B[j]; L.insertBefore(n2, ref); if (n2.nodeType === 1) added.push(n2); else if (n2.data.trim() && L !== el) touched.add(L); } };
    });
  };
  const removed = [], added = [], touched = new Set();   // touched: a box that only got new words
  kids(old, fresh, el);
  const steps = plan.map(f => f()).filter(Boolean);
  before?.(removed);
  steps.forEach(f => f());
  return { rec: { html, nodes: newNodes.map(n => to.get(n) || n) }, added, removed, touched: [...touched] };
}

// A box that stays while something inside it changes: bring its own attributes up to date, and take back the size the TV
// gave its words (js/fitwords.js works it out again for the new ones).
function dress(a, b, L) {
  if (a.className !== b.className && typeof b.className === 'string') { const was = new Set(a.classList), now = new Set(b.classList); for (const c of was) if (!now.has(c)) L.classList.remove(c); for (const c of now) if (!was.has(c)) L.classList.add(c); }
  for (const x of b.attributes) if (x.name !== 'class' && (a.getAttribute(x.name) !== x.value)) L.setAttribute(x.name, x.value);
  for (const x of a.attributes) if (x.name !== 'class' && !b.hasAttribute(x.name)) L.removeAttribute(x.name);
  if (L.style?.fontSize && !b.style.fontSize) L.style.fontSize = '';
}

// A heavy drawing (data-keep) inside a new part was put back as the element it was before: the record follows.
export function swapNodes(rec, n, old) {
  const a = [n, ...walk(n)], b = [old, ...walk(old)]; if (a.length !== b.length) return;
  const m = new Map(a.map((x, i) => [x, b[i]])); rec.nodes = rec.nodes.map(x => m.get(x) || x);
}
