// The short way to write a cut, one shot a line:   <step> <seconds in> <length> <camera[,time:camera...]> [big] [quiet] | <time> <host line> | ...
//   vote:2 1 6 tv,3.5:phone | 0.2 Pick the one you think is real.
// `big`: from here on the livelier last tune. `quiet`: leave out what the host says in the game itself.
export const E = text => text.trim().split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).map(l => {
  const [head, ...vo] = l.split('|').map(x => x.trim()), [at, a, d, cam, ...flags] = head.split(/\s+/);
  return { at, a: +a, d: +d, cam: cam.split(',').map(c => (c.includes(':') ? [+c.split(':')[0], c.split(':')[1]] : [0, c])), vo: vo.map(v => { const m = v.match(/^([\d.]+)\s+(.+)$/); return [+m[1], m[2]]; }), big: flags.includes('big') || undefined, live: flags.includes('quiet') ? 0 : 1 };
});
