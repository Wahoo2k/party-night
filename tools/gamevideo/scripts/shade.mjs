// Hue Knew?: a toucan's beak matched by eye, then the blank school bus everybody has to know.
export default {
  title: 'Hue Knew?', facts: '2 to 20 players  ·  about 10 minutes', music: 'theme-shade',
  edit: [
    { from: 'title', a: 0.4, d: 2.0, cam: 'full' },
    { from: 'match1', a: 0, to: 'reveal1', cam: [[0, 'tv'], [3.9, 'phone'], [10.2, 'both']], vo: [[0.1, 'A drawing appears on the TV and one part of it is named.'], [4.5, 'Mix that exact color on your phone with the color wheel and the light slider, then lock it in.']] },
    { from: 'reveal1', a: 0, d: 10.2, cam: [[0, 'tv'], [8.2, 'both']], vo: [[0.7, 'The closer your color, the more you score.'], [7.6, 'The closest match gets a bonus.']] },
    { from: 'match2', a: 0, to: 'reveal2', cam: [[0, 'tv'], [2.2, 'both'], [2.9, 'phone'], [7.6, 'both']], vo: [[0.1, 'Some rounds you match it by eye, some are from memory, and some show a blank school bus or flamingo: you just have to know.']] },
    { from: 'reveal2', a: 0, d: 8.4, cam: 'tv' },
  ],
  me: 'Nora', others: ['Ben', 'Cleo', 'Eli'], seed: 3,
  patch: [['js/games/shade.js', 'function ask(s, now, rnd) {', `function ask(s, now, rnd) { if (!s.fixed) { s.fixed = 1; s.deck = [57, ...s.deck.filter(i => i !== 57)]; const b = KNOWN.findIndex(k => k.id === 'bus'); s.kdeck = [b, ...s.kdeck.filter(i => i !== b)]; s.one = 1; }`],
    ['js/games/shade.js', 's.colors = palette(rnd); s.target = Math.floor(rnd() * 3); }', 's.colors = [{ h: 222, s: 45, l: 30 }, { h: 24, s: 92, l: 56 }, { h: 52, s: 85, l: 72 }]; s.target = 1; }']],
  async play(F) {
    const round = async (picks, film) => {
      const [wx, wy, ww] = await F.box('#shw');
      const at = (h, s) => [wx + (s / 100) * (ww / 2) * Math.sin(h * Math.PI / 180), wy - (s / 100) * (ww / 2) * Math.cos(h * Math.PI / 180)];
      const ev = (t, x, y) => F.ph.evaluate(([t, x, y]) => { const W = document.querySelector('#shw'); W.setPointerCapture = () => {}; W.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true })); }, [t, x, y]);
      const p0 = at(...film.path[0]); await F.to(...p0, 0.5); await ev('pointerdown', ...p0); await F.ph.evaluate(() => __finger(null, null, true));
      for (let i = 1; i < film.path.length; i++) { const [h0, s0, d = 0.6] = [film.path[i - 1][0], film.path[i - 1][1], film.path[i][2]], [h1, s1] = film.path[i], n = Math.round(d * 30);
        for (let k = 1; k <= n; k++) { const e = k / n, u = e < 0.5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2, q = at(h0 + (h1 - h0) * u, s0 + (s1 - s0) * u); F.pos = q; await F.ph.evaluate(([x, y]) => __finger(x, y), q); await ev('pointermove', ...q); await F.run(0.034); } }
      await ev('pointerup', ...F.pos); await F.ph.evaluate(() => __finger(null, null, false)); await F.run(0.3);
      const [lx, ly, lw] = await F.box('#shl'), X = l => lx - lw / 2 + 14 + ((l - 5) / 90) * (lw - 28); await F.to(X(film.l0 ?? 55), ly, 0.45); await F.ph.evaluate(() => __finger(null, null, true));
      const n = 24; for (let k = 1; k <= n; k++) { const l = (film.l0 ?? 55) + (film.l - (film.l0 ?? 55)) * (1 - (1 - k / n) ** 2); F.pos = [X(l), ly]; await F.ph.evaluate(([x, y, l]) => { __finger(x, y); const L = document.querySelector('#shl'); L.value = l; L.dispatchEvent(new Event('input')); }, [X(l), ly, Math.round(l)]); await F.run(0.034); }
      await F.ph.evaluate(() => __finger(null, null, false)); await F.run(0.35);
      await F.tap('#shgo', 0.5); F.mark('locked' + film.n); await F.run(0.5); F.hideFinger();
      const L = Object.entries(picks); for (const [i, [who, c]] of L.entries()) { if (i === L.length - 1) { F.mark('reveal' + film.n); } await F.act(who, { type: 'pick', ...c }); await F.run(0.35); }
    };
    await F.tv.click('[data-host=start]'); await F.run(0.03);
    F.mark('title'); F.roll(true); await F.run(2.4); F.roll(false);
    await F.skip(11.5); F.mark('match1'); F.roll(true); await F.run(4.2);
    await round({ Ben: { h: 8, s: 95, l: 52 }, Cleo: { h: 32, s: 80, l: 66 }, Eli: { h: 345, s: 80, l: 60 } }, { n: 1, l: 57, l0: 80, path: [[150, 60], [70, 80, 0.8], [12, 86, 0.7], [23, 91, 0.6]] });
    await F.run(11); F.roll(false);
    for (let i = 0; i < 80 && (await F.phase()) === 'reveal'; i++) await F.skip(0.3);
    await F.skip(6); F.mark('match2'); F.roll(true); await F.run(2);
    await round({ Ben: { h: 62, s: 100, l: 50 }, Eli: { h: 130, s: 60, l: 45 }, Cleo: { h: 38, s: 100, l: 52 } }, { n: 2, l: 51, l0: 55, path: [[200, 50], [90, 80, 0.7], [47, 97, 0.7]] });
    await F.run(9.5); F.roll(false);
  } };
