// No style rule may use :has() without a class, id or tag of its own, or on html/body of the TV. Such a rule makes the
// browser re-check every element on every change: the onn's menu froze about once a second (14 and 22 Dec).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const dir = new URL('../css/', import.meta.url), bad = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.css'))) {
  const css = fs.readFileSync(new URL(f, dir), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, sel] of css.matchAll(/([^{}]+)\{/g)) if (/(^|[\s>+~,]|\*)(html[^\s>+~,]*|body(?!\.phone)[^\s>+~,]*)?:has\(/.test(sel.trim())) bad.push(f + ': ' + sel.trim().slice(0, 120));
}
// Nor on the frame of the TV screen (.panel, .stage, .scores): then the clock's text, once a second, restyles everything
// in it (found 23 Dec). Give the box a class in the game's HTML instead (.panel.hasfinal, .stage.tipped).
// Rules for body.phone are skipped by the TV and stay.
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.css'))) {
  const css = fs.readFileSync(new URL(f, dir), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, sel] of css.matchAll(/([^{}]+)\{/g)) if (sel.split(/,(?![^(]*\))/).some(s => !/body\.phone/.test(s) && /\.(panel|stage|scores)(?![\w-])[^\s>+~,]*:has\(/.test(s))) bad.push(f + ': ' + sel.trim().slice(0, 120));
}
// Nor may a rule reach inside a box picked by its inline style (.crew[style*="--n:5"] b): then every change of any element's
// style rechecks every b on the screen, and fitting a game to the TV changes styles all the time (23 Dec: the admin look
// restyled the whole screen twice at each fit). Give the box a class.
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.css'))) {
  const css = fs.readFileSync(new URL(f, dir), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, sel] of css.matchAll(/([^{}]+)\{/g)) if (sel.split(/,(?![^(]*\))/).some(s => /\[style[^\]]*\][^\s>+~]*[\s>+~]+\S/.test(s.trim()))) bad.push(f + ': ' + sel.trim().slice(0, 120));
}
assert.deepEqual(bad, [], 'a bare or page-wide :has() slows every screen');
console.log('hasrule ok');
