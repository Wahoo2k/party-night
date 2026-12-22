// Nice Try, one fact: Nora's fake fools two people, and she finds the truth.
const LIES = { Ben: 'wheeze', Cleo: 'loaf', Eli: 'pudding', Fay: 'squish' };
export default {
  title: 'Nice Try', facts: '3 to 12 players  ·  about 10 minutes', music: 'theme-bluff',
  edit: [
    { from: 'title', a: 0.4, d: 2.2, cam: 'full' },
    { from: 'write', a: 0, to: 'pick', cam: [[0, 'tv'], [6.0, 'phone'], [10.0, 'both']], vo: [[0.1, 'The TV shows a strange fact with a word missing.'], [4.05, 'A group of pugs is called a blank.'], [6.75, 'Make up a fake answer on your phone that sounds real.']] },
    { from: 'pick', a: 0.3, d: 6.2, cam: [[0, 'tv'], [3.4, 'both']], vo: [[0.5, 'All the fakes are shown with the truth mixed in.'], [3.85, 'Pick the one you think is real.']] },
    { from: 'reveal', a: 0, d: 2.4, cam: 'tv' },
    { from: 'fooled', a: 0, d: 5.6, cam: [[0, 'tv'], [3.1, 'both']] },
    { from: 'truth', a: 0, d: 6.4, cam: [[0, 'tv'], [4.6, 'both']] , vo: [[4.7, 'Finding the truth scores 300, and every player your lie fools scores you 200.']] },
    { from: 'scores', a: 0, d: 4.7, cam: 'both' },
  ],
  me: 'Nora', others: ['Ben', 'Cleo', 'Eli', 'Fay'], seed: 4,
  patch: [['js/games/bluff.js', 'const picks = freshFirst(FACTS.map((f, i) => i), recent, rnd).slice(0, want);', "const picks = [FACTS.findIndex(f => f.q === 'A group of pugs is called a ____.'), 1, 2, 5, 6].slice(0, want);"]],
  async play(F) {
    await F.tv.click('[data-host=start]'); await F.run(0.03);
    F.mark('title'); F.roll(true); await F.run(2.6); F.roll(false);
    await F.skip(11); F.mark('write'); F.roll(true); await F.run(6.6);
    const inp = await F.ph.evaluate(() => { const e = document.querySelector('#app input:not([type=hidden])'); e.id ||= 'xin'; const b = e.closest('form')?.querySelector('button.btn') || document.querySelector('#app button.btn'); b.id ||= 'xgo'; return [e.id, b.id]; });
    await F.type('#' + inp[0], 'snortle', 4); await F.run(0.5); await F.tap('#' + inp[1]); F.mark('sent'); await F.run(0.3);
    for (const n of ['Cleo', 'Fay', 'Ben']) { await F.act(n, { type: 'lie', text: LIES[n] }); await F.run(0.4); }
    F.hideFinger(); await F.run(0.3); await F.act('Eli', { type: 'lie', text: LIES.Eli });
    F.log(await F.phase()); await F.skip(0.2); 
    F.mark('pick'); await F.run(4.5);
    const o = await F.state(() => Object.fromEntries(__st().options.map(o => [o.text.toLowerCase(), o.id])));
    F.log(JSON.stringify(o));
    await F.ph.evaluate(() => { for (const b of document.querySelectorAll('#app button')) if (/grumble/i.test(b.textContent)) b.id = 'xtruth'; });
    await F.tap('#xtruth', 0.8); await F.run(1.2); F.hideFinger(); F.roll(false);
    for (const [n, k] of [['Ben', 'snortle'], ['Cleo', 'snortle'], ['Eli', 'wheeze'], ['Fay', 'grumble']]) await F.act(n, { type: 'pick', id: o[k], pick: o[k], option: o[k] });
    for (let i = 0; i < 30 && await F.phase() === 'pick'; i++) await F.skip(0.2);
    F.mark('reveal'); F.roll(true); await F.run(2.45); F.roll(false); await F.run(6.4);   // Ben's fake is not kept
    F.mark('fooled'); F.roll(true); await F.run(5.7); F.roll(false); await F.run(1.15);
    F.mark('truth'); F.roll(true); await F.run(6.5); F.roll(false); for (let i = 0; i < 300 && await F.phase() === 'reveal'; i++) await F.run(0.034);
    await F.run(0.4); F.mark('scores'); F.roll(true); await F.run(4.8); F.roll(false);
  } };
