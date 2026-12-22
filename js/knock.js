// The "loser goes" moves (22 Dec, Tom liked the glove in Bracket Battle): one physical moment per game, only when something
// is decided. Every game keeps its own markup; the styles are in css/knock.css and the rendered pieces in art/knock/
// (tools/clips/knockkit.py). knock('hook') adds the stylesheet once and fetches the pictures while the room is still
// answering, so the first move never waits for a download.
const CSS_V = '2026-12-22-knock', ART_V = 1, got = new Set(), keep = [];
if (typeof document !== 'undefined' && !document.getElementById('css-knock')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-knock', rel: 'stylesheet', href: new URL('../css/knock.css?v=' + CSS_V, import.meta.url).href }));
export function knock(...names) {
  if (typeof Image === 'undefined') return;
  for (const n of names) if (!got.has(n)) { got.add(n); const im = new Image(); im.src = new URL(`../art/knock/${n}.webp?v=${ART_V}`, import.meta.url).href; im.decode?.().catch(() => {}); keep.push(im); }
}
