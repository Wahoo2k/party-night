// The effects canvases have the class "fx". A bare .fx{…} rule anywhere in the styles paints all of them (6 Dec: a
// yellow pill label named .fx covered the TV with a yellow oval whenever confetti or fireworks played).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
for (const f of readdirSync(new URL('../css/', import.meta.url)).filter(f => f.endsWith('.css'))) {
  const css = readFileSync(new URL('../css/' + f, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/([^{}]+)\{/g)) for (const sel of m[1].split(',')) {
    const last = sel.trim().split(/[\s>+~]+/).pop() || '';
    assert.ok(!/(^|[^\w-])\.fx(?![\w-])/.test(last) || /canvas\.fx/.test(last), `${f}: "${sel.trim()}" would style the effects canvases; use another class name`);
  }
}
console.log('ok fxcanvas');
