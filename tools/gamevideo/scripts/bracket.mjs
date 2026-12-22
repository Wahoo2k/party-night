const A = { Nora: 'Tooth Ferry', Ben: 'Floss at Sea', Cleo: 'Gumboat Diplomacy', Eli: 'Open Wide', Fay: 'S.S. Novocaine', Gus: 'The Root Canal', Hana: 'Captain Cavity', Ivo: 'Brace Yourself' };
// The draw, left to right, and who wins each match by how many of the six votes.
const DRAW = ['Eli', 'Cleo', 'Nora', 'Ben', 'Gus', 'Hana', 'Ivo', 'Fay'];
const WINS = { 'Eli|Cleo': ['Cleo', 4], 'Nora|Ben': ['Nora', 5], 'Gus|Hana': ['Gus', 4], 'Ivo|Fay': ['Fay', 4], 'Cleo|Nora': ['Nora', 4], 'Gus|Fay': ['Gus', 5], 'Nora|Gus': ['Gus', 4] };
export default {
  title: 'Bracket Battle', facts: '3 to 16 players  ·  about 15 minutes', music: 'theme-bracket',
  edit: [
    { from: 'title', a: 0.4, d: 2.2, cam: 'full' },
    { from: 'write', a: 0, to: 'predict', cam: [[0, 'both'], [2.6, 'phone'], [6.6, 'both']], vo: [[0.1, 'Everyone answers the same prompt, like "The worst thing to say at a wedding."', 2.15, 'Everyone answers the same prompt.'], [2.3, 'The best name for a boat owned by a dentist.']] },
    { from: 'predict', a: 0, d: 5.4, cam: [[0, 'both'], [3.0, 'phone']], vo: [[0.2, 'Predict which answer will win the whole bracket.'], [3.6, "You can't pick your own."]] },
    { from: 'match', a: 0, d: 3.6, cam: 'both', vo: [[0.2, 'Answers face off two at a time and the room votes.']] },
    { from: 'result', a: 0, d: 7.2, cam: 'tv', vo: [[5.2, 'Winners move on.']] },
    { from: 'final', a: 0, d: 3.0, cam: 'both', vo: [[0.2, 'Score for every vote your answer gets.']] },
    { from: 'finalresult', a: 0, d: 6.5, cam: 'tv' },
    { from: 'champ', a: 0.6, d: 5.0, cam: [[0, 'tv'], [1.6, 'both']], vo: [[0.1, 'A bonus for the champion, and a big bonus for predicting it.']] },
  ],
  me: 'Nora', others: ['Ben', 'Cleo', 'Eli', 'Fay', 'Gus', 'Hana', 'Ivo'], seed: 5,
  patch: [['js/games/bracket.js', 'prompts: freshFirst(', "prompts: [PROMPTS.indexOf('The best name for a boat owned by a dentist'), 3] || freshFirst("]],
  async play(F) {
    const cur = () => F.state(() => { const s = __st(), m = s.queue[s.m], n = e => s.players.find(p => p.pid === e).name; return { a: m.a, b: m.b, na: n(m.a), nb: n(m.b) }; });
    const others = async (m, mine) => { const [w, k] = WINS[m.na + '|' + m.nb], win = w === m.na ? m.a : m.b, lose = w === m.na ? m.b : m.a; const v = Object.keys(A).filter(n => n !== m.na && n !== m.nb && n !== 'Nora'); let left = k - (mine === win ? 1 : 0); return v.map((n, i) => [n, i < left ? win : lose]); };
    await F.tv.click('[data-host=start]'); await F.run(0.03);
    F.mark('title'); F.roll(true); await F.run(2.6); F.roll(false);
    await F.skip(12); F.mark('write'); F.roll(true); await F.run(2.8);
    await F.type('#ba', A.Nora, 3); await F.run(0.5); await F.tap('#bf .btn'); F.mark('sent');
    await F.run(0.3);
    for (const n of ['Cleo', 'Gus', 'Ben', 'Hana', 'Eli', 'Ivo']) { await F.act(n, { type: 'answer', text: A[n] }); await F.run(0.32); }
    await F.run(0.4); F.hideFinger();
    await F.act('Fay', { type: 'answer', text: A.Fay });
    await F.tv.evaluate(D => { const s = __st(), id = n => s.players.find(p => p.name === n).pid; const slots = D.map(id); s.entrants = slots; s.slots = [slots, [null, null, null, null]]; s.live = [...slots]; s.queue = [0, 1, 2, 3].map(k => ({ k, a: slots[2 * k], b: slots[2 * k + 1], votes: {}, win: null })); __changed(); }, DRAW);
    F.mark('predict'); await F.run(3.2);
    const gus = await F.state(() => __st().players.find(p => p.name === 'Gus').pid), nora = await F.state(() => __st().players.find(p => p.name === 'Nora').pid), cleo = await F.state(() => __st().players.find(p => p.name === 'Cleo').pid);
    await F.tap(`[data-pick="${gus}"]`, 0.7); await F.run(1.2); F.roll(false); F.hideFinger();
    for (const [n, p] of [['Ben', nora], ['Cleo', nora], ['Eli', cleo], ['Fay', nora], ['Hana', cleo], ['Ivo', gus]]) await F.act(n, { type: 'pick', pick: p });
    await F.act('Gus', { type: 'pick', pick: nora });
    await F.skip(0.3);
    let k = 0;
    while (true) {
      const m = await cur(), film = k === 0 || k === 6, mine = k === 0 ? m.b : null;
      if (film) { await F.skip(k ? 2.6 : 3.4); F.mark(k ? 'final' : 'match'); F.roll(true); await F.run(1.6); if (k === 0) await F.tap(`[data-vote="${m.b}"]`, 0.6); }
      else if (m.na !== 'Nora' && m.nb !== 'Nora') { await F.skip(0.5); await F.act('Nora', { type: 'vote', pick: WINS[m.na + '|' + m.nb][0] === m.na ? m.a : m.b }); }
      else await F.skip(0.5);
      const vs = await others(m, mine ?? (m.na !== 'Nora' && m.nb !== 'Nora' ? (WINS[m.na + '|' + m.nb][0] === m.na ? m.a : m.b) : null));
      for (const [n, v] of vs) { await F.act(n, { type: 'vote', pick: v }); film ? await F.run(0.22) : await F.skip(0.1); }
      F.hideFinger();
      if (film) { F.mark(k ? 'finalresult' : 'result'); await F.run(k ? 6.6 : 7.4); F.roll(false); }
      await F.state(() => { document.querySelector('[data-host=next]')?.click(); }); await F.skip(0.3);
      for (let i = 0; i < 40 && (await F.phase()) === 'result'; i++) await F.skip(0.5);
      if (++k === 7) break;
    }
    F.log('phase ' + await F.phase()); F.mark('champ'); F.roll(true); await F.run(5.7); F.roll(false);
  } };
