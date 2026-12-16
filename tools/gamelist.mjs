// node tools/gamelist.mjs  : writes js/games/list.js, the short list of games (name and player counts) that a
// phone needs before it has downloaded any game. Run it after adding a game or changing a name; a test checks it.
import fs from 'node:fs';
import { tvGraph, preloadBlock } from './tvgraph.mjs';
import { GAMES } from '../js/games/index.js';
const rows = Object.values(GAMES).map(G => `  ${G.meta.id}: [${JSON.stringify(G.meta.name)}, ${G.meta.min}, ${G.meta.max}],`).sort();
fs.writeFileSync(new URL('../js/games/list.js', import.meta.url), `// Every game's name and player counts, without the game itself. Made by tools/gamelist.mjs. Do not edit by hand.\nexport const INFO = {\n${rows.join('\n')}\n};\n`);
console.log(rows.length + ' games listed');

{
  const tvPath = new URL('../tv.html', import.meta.url), html = fs.readFileSync(tvPath, 'utf8'), block = preloadBlock(tvGraph());
  const next = /<!-- preload:start[\s\S]*?<!-- preload:end -->/.test(html) ? html.replace(/<!-- preload:start[\s\S]*?<!-- preload:end -->/, block) : html.replace('<link rel="stylesheet" href="css/app.css">', '<link rel="stylesheet" href="css/app.css">\n' + block);
  fs.writeFileSync(tvPath, next); console.log(tvGraph().length + ' modules preloaded in tv.html');
}
