// Out You Go's challenges: nine quick skill games played on your own phone and timed by your own phone, so the
// delay between a phone and the TV never matters. Every phone gets the same puzzle (same seed). A challenge ends with
// a score from 0 to 1000 and a few words for the TV ("38 taps").
// Each challenge: name, icon, dur (seconds), params(r) (the puzzle, from a seeded random), how(p) (one sentence for
// the TV and the phone), bot(p, r) (a made-up result for a bot), run(box, p, r, api) (builds the game in `box` and
// returns { result() }; api.snap(m) tells the TV how it stands (the duel shows both phones); api.finish() ends it early, api.buzz(ms) vibrates, api.ping(ok) plays a short note).
export const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (x, lo = 0, hi = 1000) => Math.max(lo, Math.min(hi, Math.round(x)));
const pickInt = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const shuffle = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); fn(e); });

// The wiggly path for Steady Hand, in a 300 x 380 box, top to bottom.
export function pathPoints(p) {
  const pts = [];
  for (let i = 0; i <= 120; i++) { const t = i / 120; pts.push([150 + Math.sin(t * p.a + p.ph) * 78 * Math.min(1, t * 4) + Math.sin(t * p.b) * 34 * Math.min(1, t * 4), 28 + t * 324]); }
  return pts;
}

export const CH = {
  tap: {
    name: 'Blind Count', icon: '👆', dur: 18,
    params: r => ({ n: pickInt(r, 24, 42) }),
    how: p => `Tap exactly ${p.n} times. Nothing counts for you. Then tap Done.`,
    bot: (p, r) => { const n = p.n + pickInt(r, -6, 6); return { score: clamp(1000 - Math.abs(n - p.n) * 80), text: `${n} taps` }; },
    run(box, p, r, api) {
      let n = 0;
      box.innerHTML = `<button class="knkbig" id="knktap">TAP</button><button class="btn knkdone" id="knkdone">Done</button>`;
      tap(box.querySelector('#knktap'), e => { n++; api.snap({ n }); api.buzz(12); e.currentTarget.classList.toggle('alt'); });
      tap(box.querySelector('#knkdone'), () => api.finish());
      return { result: () => ({ score: clamp(1000 - Math.abs(n - p.n) * 80), text: `${n} taps` }) };
    },
  },
  dial: {
    name: 'Gold Stop', icon: '🎯', dur: 20,
    params: r => ({ gold: [0, 1, 2].map(() => pickInt(r, 0, 359)), spin: [0.42, 0.6, 0.8] }),
    // 26 Dec (Tom: "do you get more points for a smaller section on the gold?"): the middle of the gold is worth more, which also
    // splits two players who both hit all three.
    how: () => 'Stop on the gold. The closer to its middle, the more it scores. Three tries, each faster.',
    bot: (p, r) => { const hits = pickInt(r, 0, 3), near = pickInt(r, 0, 83 * hits + 60); return { score: clamp(hits * 250 + near), text: `${hits} of 3 on gold` }; },
    run(box, p, r, api) {
      let k = 0, t0 = performance.now(), sum = 0, hits = 0, offs = 0, raf = 0, locked = false, h = '';
      box.innerHTML = `<div class="knkdial"><i class="knkgold"></i><i class="knkneedle"></i><b id="knktry">1 of 3</b></div><button class="btn knkstop" id="knkstop">STOP</button>`;
      const gold = box.querySelector('.knkgold'), needle = box.querySelector('.knkneedle'), label = box.querySelector('#knktry');
      const ang = () => ((performance.now() - t0) * p.spin[k] * 0.36) % 360;
      const place = () => { gold.style.transform = `rotate(${p.gold[k]}deg)`; };
      const step = () => { if (!needle.isConnected) return; if (!locked) needle.style.transform = `rotate(${ang()}deg)`; raf = requestAnimationFrame(step); };
      place(); raf = requestAnimationFrame(step); api.snap({ k });
      tap(box.querySelector('#knkstop'), () => {
        if (locked || k > 2) return;
        const a = ang(), d = Math.abs(((a - p.gold[k] + 540) % 360) - 180), pts = d <= 14 ? 250 + 83.4 * (1 - d / 14) : Math.max(0, 230 * (1 - (d - 14) / 76));
        sum += pts; if (d <= 14) { hits++; offs += d; } locked = true; h += d <= 14 ? 'y' : 'x'; api.snap({ k, a: Math.round(a), h }); label.textContent = d <= 3 ? 'Dead center!' : d <= 14 ? `${Math.round(d)}° off` : 'Missed'; api.buzz(d <= 14 ? [30, 40, 30] : 60); api.ping(d <= 14);
        needle.classList.add(d <= 14 ? 'hit' : 'miss');
        setTimeout(() => { needle.classList.remove('hit', 'miss'); if (++k > 2) return api.finish(); label.textContent = `${k + 1} of 3`; place(); t0 = performance.now(); locked = false; api.snap({ k, h }); }, 800);
      });
      return { result: () => ({ score: clamp(sum), text: hits ? `${hits} on gold, ${Math.round(offs / hits)}° off` : 'None on gold' }), stop: () => cancelAnimationFrame(raf) };
    },
  },
  odd: {
    name: 'Odd One Out', icon: '🔍', dur: 20,
    params: r => ({ seed: pickInt(r, 1, 1e9) }),
    how: () => 'One shape points the wrong way. Tap it. Find as many as you can.',
    bot: (p, r) => { const n = pickInt(r, 3, 9); return { score: clamp(n * 100), text: `${n} found` }; },
    run(box, p, r, api) {
      let n = 0, lock = 0; const rr = rng(p.seed);
      const board = () => {
        const side = Math.min(6, 4 + Math.floor(n / 3)), cells = side * side, odd = Math.floor(rr() * cells), base = pickInt(rr, 0, 3) * 90, turn = base + (rr() < 0.5 ? 90 : 270);
        api.snap({ g: side, b: base, t: turn, i: odd, n });
        box.innerHTML = `<div class="knkgrid" style="--n:${side}">${Array.from({ length: cells }, (_, i) => `<button class="knkcell" data-i="${i}"><i style="transform:rotate(${i === odd ? turn : base}deg)"></i></button>`).join('')}</div>`;
        box.querySelectorAll('.knkcell').forEach(b => tap(b, () => {
          if (performance.now() < lock) return;
          if (+b.dataset.i === odd) { n++; api.buzz(20); api.ping(true); board(); } else { lock = performance.now() + 700; b.classList.add('bad'); api.buzz(120); api.ping(false); }
        }));
      };
      board();
      return { result: () => ({ score: clamp(n * 100), text: `${n} found` }) };
    },
  },
  path: {
    name: 'Steady Hand', icon: '🖐️', dur: 22,
    params: r => ({ a: 6 + r() * 5, b: 13 + r() * 6, ph: r() * 6.28 }),
    how: () => 'Drag the dot down the path. Slip off the edge and you lose points.',
    bot: (p, r) => { const done = r() < 0.6, slips = pickInt(r, 0, 4), pct = pickInt(r, 40, 95); return done ? { score: clamp(700 + r() * 250 - slips * 60), text: `Made it, ${slips} slip${slips === 1 ? '' : 's'}` } : { score: clamp(7 * pct - slips * 60), text: `${pct}% of the way` }; },
    run(box, p, r, api) {
      const pts = pathPoints(p), TOL = 24; let at = 0, slips = 0, down = false, off = false, t0 = performance.now(), end = 0;
      box.innerHTML = `<svg class="knkpath" viewBox="0 0 300 380"><polyline class="knkroad" points="${pts.map(q => q.map(x => x.toFixed(1)).join(',')).join(' ')}"/><polyline class="knkdonepath" points=""/><circle class="knkgoal" cx="${pts[120][0].toFixed(1)}" cy="${pts[120][1].toFixed(1)}" r="13"/><circle class="knkdot" cx="${pts[0][0].toFixed(1)}" cy="${pts[0][1].toFixed(1)}" r="15"/></svg>`;
      const svg = box.querySelector('svg'), dot = box.querySelector('.knkdot'), done = box.querySelector('.knkdonepath');
      const here = e => { const m = svg.getScreenCTM(); if (!m) return null; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [q.x, q.y]; };
      const move = e => {
        if (!down || end) return; const q = here(e); if (!q) return;
        // The finger must stay near the dot or just ahead of it on the path.
        let best = -1, bd = 1e9; for (let i = at; i <= Math.min(120, at + 10); i++) { const d = Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]); if (d < bd) { bd = d; best = i; } }
        if (bd <= TOL) { off = false; svg.classList.remove('slip'); if (best > at) { at = best; api.snap({ a: at, s: slips }); dot.setAttribute('cx', pts[at][0]); dot.setAttribute('cy', pts[at][1]); done.setAttribute('points', pts.slice(0, at + 1).map(x => x.join(',')).join(' ')); if (at >= 120) { end = performance.now(); api.buzz([30, 40, 60]); api.ping(true); api.finish(); } } }
        else if (!off) { off = true; slips++; api.snap({ a: at, s: slips }); svg.classList.add('slip'); api.buzz(140); api.ping(false); }
      };
      svg.addEventListener('pointerdown', e => { e.preventDefault(); const q = here(e); if (q && Math.hypot(pts[at][0] - q[0], pts[at][1] - q[1]) <= TOL * 1.6) { down = true; off = false; try { svg.setPointerCapture(e.pointerId); } catch {} } });
      svg.addEventListener('pointermove', move);
      const up = () => { down = false; svg.classList.remove('slip'); }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      return { result: () => (end ? { score: clamp(700 + 300 * Math.max(0, 1 - (end - t0) / 22000) - slips * 60), text: `Made it, ${slips} slip${slips === 1 ? '' : 's'}` } : { score: clamp(700 * at / 120 - slips * 60), text: `${Math.round(at / 1.2)}% of the way` }) };
    },
  },
  flash: {
    name: 'Flash Grid', icon: '💡', dur: 24,
    params: r => ({ seed: pickInt(r, 1, 1e9) }),
    how: () => 'Squares light up, then go dark. Tap the ones that were lit.',
    bot: (p, r) => { const n = pickInt(r, 6, 20); return { score: clamp(n * 45), text: `${n} squares` }; },
    run(box, p, r, api) {
      let total = 0, round = 0, timers = []; const rr = rng(p.seed);
      const go = () => {
        const k = Math.min(8, 4 + round), lit = new Set(shuffle([...Array(16).keys()], rr).slice(0, k)); let got = 0, open = false;
        box.innerHTML = `<p class="knknote" id="knknote">Remember…</p><div class="knkgrid" style="--n:4">${Array.from({ length: 16 }, (_, i) => `<button class="knkcell sq ${lit.has(i) ? 'lit' : ''}" data-i="${i}"></button>`).join('')}</div>`;
        const cells = [...box.querySelectorAll('.knkcell')], note = box.querySelector('#knknote');
        api.snap({ k, g: 0, n: total });
        timers.push(setTimeout(() => { api.snap({ k, g: 0, n: total, o: 1 }); cells.forEach(c => c.classList.remove('lit')); note.textContent = 'Tap them!'; open = true; }, 1500));
        const next = () => { open = false; round++; timers.push(setTimeout(go, 600)); };
        cells.forEach(c => tap(c, () => {
          if (!open || c.classList.contains('ok')) return; const i = +c.dataset.i;
          if (lit.has(i)) { c.classList.add('ok'); total++; got++; api.snap({ k, g: got, n: total, o: 1 }); api.buzz(15); if (got === k) { api.ping(true); next(); } }
          else { c.classList.add('bad'); api.buzz(120); api.ping(false); cells.forEach(x => lit.has(+x.dataset.i) && x.classList.add('lit')); next(); }
        }));
      };
      go();
      return { result: () => ({ score: clamp(total * 45), text: `${total} squares` }), stop: () => timers.forEach(clearTimeout) };
    },
  },
  count: {
    name: 'Quick Count', icon: '⭐', dur: 24,
    params: r => ({ seed: pickInt(r, 1, 1e9) }),
    how: () => 'Shapes flash up. Count the stars, then tap how many. Five goes.',
    bot: (p, r) => { const n = pickInt(r, 1, 5); return { score: clamp(n * 200), text: `${n} of 5 right` }; },
    run(box, p, r, api) {
      let right = 0, round = 0, timers = [], h = ''; const rr = rng(p.seed);
      api.snap({ h });
      const go = () => {
        if (round >= 5) return api.finish();
        const stars = pickInt(rr, 4, 8 + round), other = pickInt(rr, 4, 9), all = shuffle([...Array(stars).fill('★'), ...Array(other).fill('●')], rr);
        box.innerHTML = `<div class="knkfield">${all.map(c => `<i class="${c === '★' ? 'st' : 'ci'}" style="left:${6 + rr() * 80}%;top:${6 + rr() * 80}%">${c}</i>`).join('')}</div>`;
        timers.push(setTimeout(() => {
          const opts = shuffle([stars, stars + 1, stars - 1, stars + (rr() < 0.5 ? 2 : -2)], rr);
          box.innerHTML = `<p class="knknote">How many stars?</p><div class="knkopts">${opts.map(o => `<button class="btn" data-o="${o}">${o}</button>`).join('')}</div>`;
          box.querySelectorAll('[data-o]').forEach(b => tap(b, () => { if (box.dataset.lock) return; box.dataset.lock = '1'; const ok = +b.dataset.o === stars; if (ok) right++; api.snap({ h: (h += ok ? 'y' : 'x') }); b.classList.add(ok ? 'ok' : 'bad'); api.buzz(ok ? 20 : 120); api.ping(ok); round++; timers.push(setTimeout(() => { delete box.dataset.lock; go(); }, 450)); }));
        }, 1700));
      };
      go();
      return { result: () => ({ score: clamp(right * 200), text: `${right} of 5 right` }), stop: () => timers.forEach(clearTimeout) };
    },
  },
  order: {
    name: 'In Order', icon: '🔢', dur: 20,
    params: r => ({ seed: pickInt(r, 1, 1e9) }),
    how: () => 'Tap the numbers in order, starting at 1. Go as far as you can.',
    bot: (p, r) => { const n = pickInt(r, 9, 26); return { score: clamp(n * 36), text: `${n} in order` }; },
    run(box, p, r, api) {
      let total = 0, lock = 0; const rr = rng(p.seed);
      const board = () => {
        let want = 1; const tell = () => api.snap({ c: nums.map(n => String.fromCharCode(96 + n)).join(''), w: want - 1, n: total }), nums = shuffle(Array.from({ length: 16 }, (_, i) => i + 1), rr);
        box.innerHTML = `<div class="knkgrid" style="--n:4">${nums.map(n => `<button class="knkcell num" data-n="${n}">${n}</button>`).join('')}</div>`;
        tell();
        box.querySelectorAll('.knkcell').forEach(b => tap(b, () => {
          if (performance.now() < lock || b.classList.contains('ok')) return;
          if (+b.dataset.n === want) { b.classList.add('ok'); want++; total++; tell(); api.buzz(12); if (want > 16) { api.ping(true); board(); } }
          else { lock = performance.now() + 500; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 450); api.buzz(100); api.ping(false); }
        }));
      };
      board();
      return { result: () => ({ score: clamp(total * 36), text: `${total} in order` }) };
    },
  },
  pop: {
    name: 'Star Snatch', icon: '🌟', dur: 20,
    params: r => ({ seed: pickInt(r, 1, 1e9) }),
    how: () => 'Tap the gold stars as they pop up. Leave the grey rocks alone.',
    bot: (p, r) => { const n = pickInt(r, 5, 16); return { score: clamp(n * 55), text: `${n} stars` }; },
    run(box, p, r, api) {
      let net = 0, t = 0, n = 0; const rr = rng(p.seed);
      box.innerHTML = `<div class="knkgrid" style="--n:3">${Array.from({ length: 9 }, (_, i) => `<button class="knkcell hole" data-i="${i}"></button>`).join('')}</div>`;
      const cells = [...box.querySelectorAll('.knkcell')], tell = () => api.snap({ c: cells.map(c => (c.dataset.k || '.')[0]).join(''), n: Math.max(0, net) });
      cells.forEach(c => tap(c, () => { const k = c.dataset.k; if (!k) return; delete c.dataset.k; c.textContent = ''; if (k === 'star') { net++; c.classList.add('ok'); api.buzz(15); api.ping(true); } else { net--; c.classList.add('bad'); api.buzz(120); api.ping(false); } setTimeout(() => c.classList.remove('ok', 'bad'), 250); }));
      const pop = () => {
        if (!cells[0].isConnected) return;
        const free = cells.filter(c => !c.dataset.k), c = free[Math.floor(rr() * free.length)], star = rr() < 0.68, life = Math.max(520, 1000 - n * 16);
        if (c) { c.dataset.k = star ? 'star' : 'rock'; c.textContent = star ? '⭐' : '🪨'; setTimeout(() => { if (c.dataset.k) { delete c.dataset.k; c.textContent = ''; } }, life); }
        tell(); n++; t = setTimeout(pop, Math.max(330, 640 - n * 9));
      };
      t = setTimeout(pop, 300);
      return { result: () => ({ score: clamp(net * 55), text: `${Math.max(0, net)} stars` }), stop: () => clearTimeout(t) };
    },
  },
  fill: {
    name: 'Fill Line', icon: '🫙', dur: 20,
    params: r => ({ lines: [0, 1, 2].map(() => pickInt(r, 45, 88)), speed: [34, 46, 60] }),
    how: () => 'Hold to fill, let go at the dashed line. The top is covered: you won\'t see it land.',
    bot: (p, r) => { const off = pickInt(r, 2, 22); return { score: clamp(1000 - off * 40), text: `Off by ${off}` }; },
    run(box, p, r, api) {
      let k = 0, t0 = 0, raf = 0, sum = 0, offs = 0, busy = false;
      box.innerHTML = `<div class="knktube"><i class="knklevel"></i><i class="knkmark"></i><i class="knkhide">Covered: go by feel</i></div><b class="knknote" id="knktry">1 of 3</b><button class="btn knkstop" id="knkhold">HOLD</button>`;
      const level = box.querySelector('.knklevel'), line = box.querySelector(".knkmark"), label = box.querySelector('#knktry'), btn = box.querySelector('#knkhold');
      const pct = () => Math.min(100, (performance.now() - t0) / 1000 * p.speed[k]);
      const place = () => { api.snap({ k }); line.style.bottom = p.lines[k] + '%'; level.style.height = '0%'; box.querySelector('.knktube').classList.remove('shown'); };
      const step = () => { if (!t0 || !level.isConnected) return; const v = pct(); level.style.height = v + '%'; if (v >= 100) return let_go(); raf = requestAnimationFrame(step); };
      const let_go = () => {
        if (!t0 || busy) return; const v = pct(), off = Math.abs(v - p.lines[k]); t0 = 0; busy = true; cancelAnimationFrame(raf);
        sum += Math.max(0, 334 - off * 14); offs += off; api.snap({ k, v: Math.round(v) }); box.querySelector('.knktube').classList.add('shown'); level.style.height = v + '%'; api.buzz(off <= 4 ? [30, 40, 30] : 60); api.ping(off <= 4);
        setTimeout(() => { if (++k > 2) return api.finish(); label.textContent = `${k + 1} of 3`; place(); busy = false; }, 900);
      };
      place();
      btn.addEventListener('pointerdown', e => { e.preventDefault(); if (busy || t0 || k > 2) return; t0 = performance.now(); api.snap({ k, f: 1 }); raf = requestAnimationFrame(step); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, let_go));
      return { result: () => ({ score: clamp(sum), text: `Off by ${Math.round(offs / Math.max(1, Math.min(3, k + (busy ? 1 : 0))))}` }), stop: () => cancelAnimationFrame(raf) };
    },
  },
};
export const IDS = Object.keys(CH);
export const HAZARDS = { wobble: { name: 'Wobble', icon: '🌀', how: 'Their screen sways.' }, shrink: { name: 'Shrink', icon: '🔬', how: 'Everything gets small.' }, smudge: { name: 'Smudge', icon: '🫧', how: 'Bubbles drift over their screen.' } };

// ---------- the duel: both phones on the TV (26 Dec, Tom: "could we see their phones mirrored on the screen?") ----------
// A phone sends a few numbers when something on it changes, never its picture. The TV draws them on a small phone. It holds
// back whatever would help the other player: the count in Blind Count, the squares in Flash Grid, the level in Fill Line.
export function cleanSnap(m) {
  const o = {}; if (!m || typeof m !== 'object') return o;
  for (const k of ['n', 'k', 'a', 'g', 'b', 't', 'i', 's', 'o', 'w', 'v', 'f']) { const x = Math.round(Number(m[k])); if (m[k] !== undefined && Number.isFinite(x)) o[k] = Math.max(0, Math.min(999, x)); }
  for (const k of ['h', 'c']) if (typeof m[k] === 'string' && /^[a-z.]{0,16}$/.test(m[k])) o[k] = m[k];
  return o;
}
const pips = (n, h = '') => `<p class="mpips">${Array.from({ length: n }, (_, i) => `<i class="${{ y: 'ok', x: 'bad' }[h[i]] || ''}"></i>`).join('')}</p>`;
const MIRROR = {
  tap: (p, m) => `<b class="mtap ${m.n % 2 ? 'alt' : ''}">TAP</b><p>${m.n ? 'Counting…' : ''}</p>`,
  dial: (p, m) => { const k = Math.min(2, m.k || 0), on = m.a !== undefined; return `<div class="knkdial"><i class="knkgold" style="transform:rotate(${p.gold[k]}deg)"></i><i class="knkneedle ${on ? (m.h?.at(-1) === 'y' ? 'hit' : 'miss') : 'spin'}" style="${on ? `transform:rotate(${m.a}deg)` : `animation-duration:${Math.round(1000 / p.spin[k])}ms`}"></i><b>${k + 1}/3</b></div>${pips(3, m.h)}`; },
  odd: (p, m) => { const g = Math.max(4, Math.min(6, m.g || 4)); return `<div class="knkgrid" style="--n:${g}">${Array.from({ length: g * g }, (_, i) => `<span class="knkcell"><i style="transform:rotate(${i === m.i ? m.t : m.b || 0}deg)"></i></span>`).join('')}</div><p>${m.n || 0} found</p>`; },
  path: (p, m) => { const q = pathPoints(p), at = Math.min(120, m.a || 0), s = x => x.map(y => y.map(z => z.toFixed(0)).join(',')).join(' '); return `<svg class="knkpath" viewBox="0 0 300 380"><polyline class="knkroad" points="${s(q)}"/><polyline class="knkdonepath" points="${s(q.slice(0, at + 1))}"/><circle class="knkgoal" cx="${q[120][0].toFixed(0)}" cy="${q[120][1].toFixed(0)}" r="13"/><circle class="knkdot" cx="${q[at][0].toFixed(0)}" cy="${q[at][1].toFixed(0)}" r="17"/></svg><p>${m.s ? `${m.s} slip${m.s === 1 ? '' : 's'}` : ''}</p>`; },
  flash: (p, m) => `<b class="mbig">${m.o ? 'Tap them!' : 'Remember…'}</b>${pips(Math.min(8, m.k || 4), 'y'.repeat(Math.min(8, m.g || 0)))}<p>${m.n || 0} squares</p>`,
  count: (p, m) => `<b class="mbig">★ ?</b>${pips(5, m.h)}<p>${(m.h || '').split('y').length - 1} right</p>`,
  order: (p, m) => `<div class="knkgrid" style="--n:4">${[...(m.c || '').padEnd(16, '.')].map(c => { const n = c === '.' ? 0 : c.charCodeAt(0) - 96; return `<span class="knkcell num ${n && n <= (m.w || 0) ? 'ok' : ''}">${n || ''}</span>`; }).join('')}</div><p>${m.n || 0} in order</p>`,
  pop: (p, m) => `<div class="knkgrid" style="--n:3">${[...(m.c || '').padEnd(9, '.')].slice(0, 9).map(c => `<span class="knkcell hole">${c === 's' ? '⭐' : c === 'r' ? '🪨' : ''}</span>`).join('')}</div><p>${m.n || 0} stars</p>`,
  fill: (p, m) => { const k = Math.min(2, m.k || 0), v = m.v; return `<div class="knktube ${v !== undefined ? 'shown' : ''}"><i class="knklevel" style="height:${v ?? (m.f ? 40 : 0)}%"></i><i class="knkmark" style="bottom:${p.lines[k]}%"></i><i class="knkhide"></i></div><p>${v !== undefined ? `Off by ${Math.abs(v - Math.round(p.lines[k]))}` : m.f ? 'Filling…' : `${k + 1} of 3`}</p>`; },
};
export const mirrorHtml = (ch, p, m) => (m ? MIRROR[ch](p, m) : `<b class="mbig">${CH[ch].icon}</b>`);

// ---------- running one on a phone ----------
// One challenge at a time. `live` survives a redraw of the phone screen: the same stage is never started twice, and a
// phone that reloads part-way gets only the time it had left (the start is kept for the tab).
let live = null;
const startKey = key => 'knk-start-' + key;
export const running = key => !!live && live.key === key && !live.sent && live.root?.isConnected;
export function stopChallenge() { if (!live) return; live.timers.forEach(clearTimeout); try { live.game?.stop?.(); } catch {} live = null; }
export function mount(el, v, send) {
  const key = v.key, c = CH[v.ch]; if (!c) { el.innerHTML = '<h2>Watch the TV</h2>'; return; }
  if (live && live.key === key && live.sent) { el.innerHTML = '<h2>Done ✋</h2><p class="say">Watch the TV.</p>'; return; }
  stopChallenge();
  const hz = v.hazard ? HAZARDS[v.hazard.kind] : null;
  el.innerHTML = `<p class="tq small">${c.icon} <b>${c.name}</b></p><p class="knkhow">${c.how(v.p)}</p>${hz ? `<p class="knkhz">${hz.icon} ${hz.name} from ${String(v.hazard.by).replace(/[&<>"']/g, '')}!</p>` : ''}<div class="knkplay" data-grow><div class="knkbox ${v.hazard ? 'hz-' + v.hazard.kind : ''}"><div class="knkcount">3</div></div>${v.hazard?.kind === 'smudge' ? '<div class="knksmudge"><i></i><i></i><i></i><i></i><i></i></div>' : ''}</div><div class="knkbar"><i></i></div>`;
  const box = el.querySelector('.knkbox'), bar = el.querySelector('.knkbar i');
  const me = live = { key, timers: [], game: null, sent: false, root: box };
  let began = 0; try { began = +sessionStorage.getItem(startKey(key)) || 0; } catch {}
  const again = began > 0, since = again ? Date.now() - began : 0, lead = again ? 0 : 3000, left = c.dur * 1000 - Math.max(0, since - 3000);
  if (!again) try { sessionStorage.setItem(startKey(key), String(Date.now())); } catch {}
  let sfx = null; import('../sfx.js').then(m => (sfx = m)).catch(() => {});
  let snapT = 0, snapM = null, snapAt = 0;   // at most three a second, and always the newest
  const api = {
    snap: m => { if (!v.mirror) return; snapM = m; if (snapT) return; snapT = setTimeout(() => { snapT = 0; snapAt = Date.now(); if (live === me && !me.sent) send({ type: 'live', n: v.n, m: snapM }); }, Math.max(0, 330 - (Date.now() - snapAt))); },
    buzz: ms => { try { sfx ? sfx.buzz(ms) : navigator.vibrate?.(ms); } catch {} },
    ping: ok => { try { sfx?.note(ok ? 880 : 150, ok ? 0.12 : 0.25, 0, ok ? 'triangle' : 'sawtooth', 0.2); } catch {} },
    finish: () => { if (live !== me || me.sent) return; me.sent = true; me.timers.forEach(clearTimeout); let res = { score: 0, text: '' }; try { res = me.game?.result() || res; me.game?.stop?.(); } catch {} send({ type: 'done', score: res.score, text: res.text }); if (box.isConnected) el.innerHTML = '<h2>Done ✋</h2><p class="say">Watch the TV.</p>'; },
  };
  if (left < 1500) { me.game = { result: () => ({ score: 0, text: 'Ran out of time' }) }; return api.finish(); }
  const start = () => {
    if (live !== me) return;
    box.innerHTML = ''; me.game = c.run(box, v.p, rng(v.seed), api);
    bar.style.transition = `transform ${left}ms linear`; requestAnimationFrame(() => (bar.style.transform = 'scaleX(0)'));
    me.timers.push(setTimeout(api.finish, left));
  };
  if (!lead) return start();
  const cd = box.querySelector('.knkcount');
  [1, 2].forEach(i => me.timers.push(setTimeout(() => { if (cd.isConnected) cd.textContent = String(3 - i); api.buzz(15); }, i * 1000)));
  me.timers.push(setTimeout(start, lead));
}
