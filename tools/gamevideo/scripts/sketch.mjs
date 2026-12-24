import { E } from '../kit.mjs';
const PICK = { Cleo: 'A pig in a fancy hat', Fay: 'A dragon eating a taco', Nora: 'A llama on a skateboard', Ben: 'A penguin on a surfboard', Eli: 'A monkey in a bathtub' };
const GUESS = { Cleo: 'A cow with a crown', Fay: 'A dinosaur who found a burrito', Nora: 'A giraffe on a bicycle', Ben: 'A bird stuck on a banana', Eli: 'An octopus in a cup' };   // by who started the chain
export default { think: { write: 2.5 }, typing: 3, drawSpeed: 34,
  bots: `(name, s, v, a) => { const P = ${JSON.stringify(PICK)}, G = ${JSON.stringify(GUESS)}; if (!a) return a; if (v.phase === 'write') return { ...a, text: P[name] };
    if (v.phase === 'guess') { const c = s.chains.find(c => { const d = c[c.length - 1]; return d.strokes && v.strokes && JSON.stringify(d.strokes) === JSON.stringify(v.strokes); }); const o = c && s.players.find(p => p.pid === c[0].by); if (o) return { ...a, text: G[o.name] }; } return a; }`,
  nora: `(v, a) => { if (a && v.phase === 'write') return { ...a, text: ${JSON.stringify(PICK.Nora)} }; if (a && v.phase === 'guess') return { ...a, text: ${JSON.stringify(GUESS.Fay)} }; return a; }`,
  tick: async (F, step, el) => { if (!step.startsWith('reveal') || el < 3) return false; const v = await F.ph.evaluate(() => ({ last: __P.v.last, verdict: !!__P.v.verdict, k: __P.v.c + '.' + __P.v.entries.length + '.' + !!__P.v.verdict, made: __P.v.madeIt, heart: __P.v.entries.some(e => e.hearted) }));
    if (F.sk !== v.k) { F.sk = v.k; F.skAt = F.vt(); return true; } const t = (F.vt() - F.skAt) / 1000;
    if (v.last && !v.verdict) { if (v.made == null && t > 2.2) { await F.tap('[data-made="0"]', 0.4); await F.run(0.3); } else if (!v.heart && t > 3.4 && await F.ph.$('[data-k]:not([disabled])')) { await F.tap('[data-k]:not([disabled])', 0.4); await F.run(0.3); F.hideFinger(); } return true; }
    if (t > (v.verdict ? 5 : 4) && await F.ph.$('#sknext:not([disabled])')) { await F.tap('#sknext', 0.35); await F.run(0.3); F.hideFinger(); } return true; }, edit: E(`
  write:1 .9 2.4 full quiet
  write:1 9 5.4 tv,1:phone quiet | .1 Everyone picks something to draw, like "a cat driving a bus".
  draw:1 1.6 7.6 both,.4:phone quiet | .2 Then everyone draws theirs on their phone.
  guess:1 1.2 5.2 both,.4:phone quiet | .1 The next person only sees the drawing and guesses what it is.
  draw:2 2.6 6.4 both,.4:phone quiet | .1 Then that guess gets drawn, and so on down the line.
  reveal:1 3 3.2 tv quiet | .1 At the end the TV replays each chain.
  reveal:1 7.4 4.6 tv
  reveal:1 13 2.8 tv
  reveal:1 17.8 6 tv,2.6:both quiet | 1.2 When one is done, heart your favorite step and say if it made it.
  reveal:1 39.4 3.6 tv
  reveal:3 3.2 2 tv
  reveal:3 8 4.2 tv big
  reveal:3 13 2.8 tv big
  reveal:3 17.8 5.4 tv big
  reveal:3 38.2 3.4 tv big
  over:1 1.6 4.4 tv
  over:1 8 6.6 tv
`) };
