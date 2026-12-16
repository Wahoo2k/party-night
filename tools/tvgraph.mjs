import fs from 'node:fs';
// 16 Dec (onn: a cold start can sit on "Connecting…" for 10 s+): the TV page asks for all of its code at once instead
// of finding it three imports deep. Writes a <link rel=modulepreload> for every file js/tv.js imports, between the
// preload markers in tv.html. A test checks the list is current.
export function tvGraph(root = new URL('../', import.meta.url)) {
  const seen = new Set(), stack = ['js/tv.js'];
  while (stack.length) {
    const f = stack.pop(); if (seen.has(f)) continue;
    const path = new URL(f, root); if (!fs.existsSync(path)) continue; seen.add(f);
    const src = fs.readFileSync(path, 'utf8');
    for (const m of src.matchAll(/^\s*(?:import|export)\s[^;'"]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]/gm)) {
      const p = (m[1] || m[2]).split('?')[0]; stack.push(new URL(p, new URL(f, 'http://x/')).pathname.slice(1));
    }
  }
  return [...seen].filter(f => f !== 'js/tv.js').sort();
}
export const preloadBlock = files => `<!-- preload:start (tools/gamelist.mjs) -->\n${files.map(f => `<link rel="modulepreload" href="${f}">`).join('\n')}\n<!-- preload:end -->`;
