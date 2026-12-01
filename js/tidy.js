// Tidy typed answers (Tom, 30 Nov): answers shouldn't stand out for their typing. Two helpers:
//   matchCase(text, model): the same capitalization style as a model answer (all lowercase, Title Case or as typed).
//   suggest(text): a spelling suggestion for words that look misspelled, or null. Only a suggestion: the player taps to
//   use it, so a joke or a made-up word on purpose stays as typed. The word list (js/games/grid-dict.js, ~44,000
//   words) loads the first time it's needed.
export function matchCase(text, model) {
  const t = String(text || '').trim().replace(/[.!]+$/, '');
  const m = String(model || '');
  if (!t) return t;
  if (m && m === m.toLowerCase()) return t.toLowerCase();
  if (m && m.split(/\s+/).every(w => !/[a-z]/i.test(w[0]) || w[0] === w[0].toUpperCase())) return t.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
  return t;
}

let words = null;
async function dict() {
  if (!words) words = import('./games/grid-dict.js').then(m => new Set(m.default.split(' '))).catch(() => new Set());
  return words;
}
const ABC = 'abcdefghijklmnopqrstuvwxyz';
function fix(w, known) {
  // Every word one edit away (drop, swap, change or add a letter); the first one in the list wins.
  // Swapped letters first (the commonest typo), then a missing or extra letter, then a wrong one.
  const swaps = [], drops = [], adds = [], subs = [];
  for (let i = 0; i <= w.length; i++) {
    if (i < w.length - 1) swaps.push(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
    if (i < w.length) drops.push(w.slice(0, i) + w.slice(i + 1));
    for (const c of ABC) { adds.push(w.slice(0, i) + c + w.slice(i)); if (i < w.length) subs.push(w.slice(0, i) + c + w.slice(i + 1)); }
  }
  const out = [...swaps, ...adds, ...drops, ...subs];
  return out.find(x => x !== w && known.has(x)) || null;
}
export async function suggest(text) {
  const known = await dict();
  if (!known.size) return null;
  let changed = false;
  const fixed = String(text).replace(/[A-Za-z]+/g, w => {
    const lw = w.toLowerCase();
    if (lw.length < 4 || known.has(lw) || known.has(lw.replace(/s$/, ''))) return w;
    const f = fix(lw, known);
    if (!f) return w;
    changed = true;
    return w[0] === w[0].toUpperCase() ? f[0].toUpperCase() + f.slice(1) : f;
  });
  return changed ? fixed : null;
}

// The "Did you mean…?" step for a phone form: if the text looks misspelled, show the suggestion with "Use it" and
// "Keep mine"; otherwise (or on the second submit of the same text) go straight on. `go(text)` sends the answer.
export function askSpelling(form, text, go) {
  const btn = form.querySelector('button[type=submit], button:not([type])');
  if (form.dataset.asked === text) { form.querySelector('.sug')?.remove(); return go(text); }
  if (btn) btn.disabled = true;
  suggest(text).then(sug => {
    if (btn) btn.disabled = false;
    if (!sug) return go(text);
    form.dataset.asked = text;
    form.querySelector('.sug')?.remove();
    const box = document.createElement('div'); box.className = 'sug';
    box.innerHTML = '<p>Did you mean <b></b>?</p><div class="row"><button type="button" class="btn" data-use>Use it</button><button type="button" class="btn ghost" data-keep>Keep mine</button></div>';
    box.querySelector('b').textContent = sug;
    form.append(box);
    box.querySelector('[data-use]').onclick = () => { box.remove(); go(sug); };
    box.querySelector('[data-keep]').onclick = () => { box.remove(); go(text); };
  });
}

// One look for answers shown side by side: SHOUTING becomes normal case, and the first letter is a capital.
export function tidyCase(text) {
  let t = String(text || '').trim();
  const letters = t.replace(/[^a-z]/gi, '');
  if (letters.length > 3 && letters === letters.toUpperCase()) t = t.toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
