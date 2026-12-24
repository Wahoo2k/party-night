import { E } from '../kit.mjs';
import { botArt } from '../../../js/games/bot-art.js';
const drawn = new Set();
export default { think: { pick: 1.6, draw: 7.5, 'draw:3': 1.6 }, patch: [['js/games/dash.js', 's.choices = dealt.map(i => WORDS[i]);', "s.choices = [['umbrella', 'library', 'thunder'], ['octopus', 'gravity', 'jealousy'], ['snowman', 'weekend', 'homework'], ['bicycle', 'whisper', 'traffic']][s.i % 4] || dealt.map(i => WORDS[i]);"]], bots: `(name, s, v, a) => (a && a.type === 'guess' && a.text !== v._a ? { ...a, text: ['a blob', 'spaghetti?', 'my uncle', 'modern art'][(window.__g = (window.__g || 0) + 1) % 4] } : a)`,
  nora: `(v, a) => { if (!a || a.type !== 'guess') return a; const k = (window.__gn = window.__gn || {}), w = v._a; if (!w) return a; k[w] = (k[w] || 0); return { ...a, text: k[w]++ < 1 && w.length % 2 ? 'a hat' : w }; }`,
  do: { draft: async F => { const w = await F.ph.evaluate(() => __P.v.word); if (!w || drawn.has(w)) return true; drawn.add(w); await F.run(0.6); await F.draw(botArt(w, () => 0.5), 12, false); return true; } }, edit: E(`
  pick:1 .9 2.2 full quiet
  draw:1 4.4 4.4 tv quiet | .1 One player picks a word and draws it on their phone.
  draw:1 8.9 10 both,.2:phone,6:tv quiet | .1 Everyone else types guesses on their phone. | 3.2 The faster you get it, the more you score: 300 at the start, falling to 100.
  result:1 1.6 6 tv
  draw:2 11 4 tv
  draw:2 35.6 4 tv
  result:2 1.6 5.6 tv
  draw:3 3 7.8 both,.2:phone quiet | .1 The drawing appears on the TV as they draw. | 3.8 The artist scores 50 for every player who gets it.
  result:3 2.7 6 tv
  draw:4 13.6 5 tv big
  result:4 4 5 tv big
  gallery:1 .8 4.2 both big
  over:1 1.2 9.4 tv
`) };
