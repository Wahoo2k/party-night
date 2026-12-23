// The published site leaves out tools/site-exclude.txt (test and build files, app sources, recording lists). Nothing
// the site runs may ask for one of those files, and nothing it needs may be on the list.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
const out = fs.readFileSync('tools/site-exclude.txt', 'utf8').trim().split('\n').map(l => l.replace(/^\.\//, ''));
assert.ok(out.includes('.git') && out.every(l => l && !/[*?\s]/.test(l)));
const gone = p => out.some(o => p === o || p.startsWith(o + '/'));
for (const need of ['index.html', 'tv.html', 'play.html', 'sw.js', 'CNAME', '.nojekyll', '_headers', 'js/tv.js', 'css/app.css', 'art', 'site', 'get', 'audio/manifest.json', 'audio/voice', 'audio/sfx', 'audio/crowd']) { assert.ok(!gone(need), need); assert.ok(fs.existsSync(need), need); }
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => { const p = path.posix.join(d, e.name); return gone(p) || e.name === 'node_modules' ? [] : e.isDirectory() ? (/^(art|audio)$/.test(p) ? [] : files(p)) : /\.(js|mjs|html|css|json|txt|xml)$/.test(e.name) ? [p] : []; });
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), asks = new RegExp(`["'\`(=](?:https://couchcommotion\\.com/|\\.{0,2}/)*(${out.map(o => esc(o) + (/.\.[a-z]+$/.test(o) ? '(?=["\'\\`)?#])' : '/')).join('|')})`);
for (const f of files('.')) for (const line of fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '').split('\n')) { if (line.length > 20000) continue; const m = line.replace(/(^|\s)\/\/.*$/, '').match(asks); assert.ok(!m, `${f} asks for ${m && m[1]}, which the published site leaves out: ${m && line.slice(Math.max(0, m.index - 40), m.index + 60)}`); }
console.log('ok site-package');
