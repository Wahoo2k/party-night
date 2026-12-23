// A long word shrinks only when it does not fit (js/fitwords.js), and is measured again when a stylesheet arrives late:
// "Benjamin", squeezed before the game's own styles came, used to stay at 14 px where 34 fits.
let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.error('FAIL', m); } };
const EM = 0.55;   // every letter is this wide, in ems
globalThis.NodeFilter = { SHOW_TEXT: 4 };
const heard = [];
globalThis.document = {
  addEventListener: (n, f) => heard.push(f),
  createElement: () => ({ getContext: () => { const c = { font: '', measureText: t => ({ width: t.length * EM * parseFloat(/([\d.]+)px/.exec(c.font)[1]) }) }; return c; } }),
  createTreeWalker: root => { const q = root.texts.slice(); return { nextNode: () => q.shift() || null }; },
};
globalThis.getComputedStyle = e => ({ display: 'block', paddingLeft: '0', paddingRight: '0', letterSpacing: 'normal', textTransform: 'none', fontStyle: 'normal', fontWeight: '800', fontFamily: 'x', fontSize: e.style.fontSize || e.px + 'px' });
const box = (text, px, room) => {   // room: the widest it may be; hug: it is only as wide as its word
  const b = { px, style: { fontSize: '' }, get size() { return parseFloat(this.style.fontSize || px); }, get clientWidth() { return room.fixed ?? Math.min(room.max, Math.floor(text.length * EM * this.size)); } };
  b.texts = [{ data: text, parentElement: b }]; return b;
};
const { fitWords, refitLate } = await import('../js/fitwords.js');
const run = b => { for (let i = 0; i < 6; i++) fitWords({ texts: b.texts }); return b.size; };
ok(run(box('Benjamin', 34, { max: 400 })) === 34, 'a box as wide as its word keeps its size, however often it is redrawn');
ok(run(box('Benjamin', 33.3, { max: 400 })) === 33.3, 'the same at an odd size');
const tight = box('Thanksgiving', 40, { fixed: 200 }), t = run(tight);
ok(t < 40 && 12 * EM * t <= 203 && t > 26, `a word too long for its box shrinks until it fits, and no further (${t})`);
const cap = box('Thanksgiving', 40, { max: 200 }), c = run(cap);
ok(c < 40 && 12 * EM * c <= 203 && c > 26, `the same in a box that hugs its word up to a limit (${c})`);
const room = { fixed: 60 }, late = box('Benjamin', 18, room), root = { texts: late.texts, querySelectorAll: () => (late.style.fontSize ? [late] : []) };
fitWords(root); ok(late.size < 18, 'squeezed before the styles come, the name is small');
refitLate(root); room.fixed = 200; heard.forEach(f => f({ target: { rel: 'stylesheet' } })); await new Promise(r => setTimeout(r, 90));
ok(late.size === 18, `once the styles are there the name is its full size again (${late.size})`);
if (fail) process.exit(1); console.log('ok fitwords');
