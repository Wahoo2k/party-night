// A stand-in for Supabase Realtime inside a browser test, so the real connection code (js/net.js and js/vendor/supabase.js)
// runs with no network and nothing reaches the live project. It counts messages the way Supabase bills them: one for
// each message sent plus one for each phone or TV it is delivered to.
//   const rt = fakeRealtime({ lat: 40 });  await rt.attach(ctx, 'phone1');   // before any page opens; ?local=1 pages use it too
// rt.log: every message { t, who, topic, kind, n (billed), bytes, to: [who…] }.  rt.cut(who, ms): that device loses its connection for ms.
// rt.drop = (from, to, topic, msg) => true loses one delivery.  rt.on(who): the topics that device is on.
// The library sends broadcasts as binary: kind 3, five lengths, the encoding (1 = JSON), then join_ref, ref, topic, event, meta, payload.
function unpack(buf) {
  if (buf[0] !== 3 || buf[6] !== 1) throw new Error('fakert: unknown binary frame');
  let at = 7; const next = n => buf.subarray(at, (at += n)).toString('utf8');
  const [j, r, t, e] = [2, 3, 4, 5].map((_, i) => next(buf[i + 1])); next(buf[5]);
  return [j, r, t, 'broadcast', { type: 'broadcast', event: e, payload: JSON.parse(buf.subarray(at).toString('utf8')) }];
}
export function fakeRealtime({ lat = 0 } = {}) {
  const socks = new Set(), log = [], down = {}, rt = { log, lat, drop: null, joins: 0, refuse: null };
  const later = fn => (rt.lat ? setTimeout(fn, rt.lat) : fn());
  const say = (s, topic, event, payload, ref = null, join_ref = null) => later(() => { if (!s.dead) { try { s.ws.send(s.arr ? JSON.stringify([join_ref, ref, topic, event, payload]) : JSON.stringify({ topic, event, payload, ref, join_ref })); } catch { /* page closed */ } } });
  function connect(ws, who) {
    if (down[who] > Date.now()) return void ws.close({ code: 1011, reason: 'cut' });
    const s = { ws, who, topics: new Map(), arr: /vsn=2/.test(ws.url()), dead: false };
    socks.add(s); ws.onClose((code, reason) => { s.dead = true; socks.delete(s); try { ws.close({ code, reason }); } catch { /* gone */ } });
    ws.onMessage(raw => { if (!s.dead) later(() => take(s, raw)); });
  }
  function take(s, raw) {
    if (s.dead) return;
    const p = typeof raw === 'string' ? JSON.parse(raw) : unpack(raw), m = Array.isArray(p) ? { join_ref: p[0], ref: p[1], topic: p[2], event: p[3], payload: p[4] } : p;
    const ok = (status = 'ok', response = {}) => say(s, m.topic, 'phx_reply', { status, response }, m.ref, m.join_ref);
    if (m.event === 'phx_join') { rt.joins++; if (rt.refuse?.(s.who, m.topic)) return ok('error', { reason: 'refused' }); s.topics.set(m.topic, m.join_ref ?? m.ref); return ok('ok', { postgres_changes: [] }); }
    if (m.event === 'phx_leave') { s.topics.delete(m.topic); return ok(); }
    if (m.event !== 'broadcast') return ok();
    if (!s.topics.has(m.topic)) return;
    const msg = m.payload.payload, to = [...socks].filter(o => o !== s && o.topics.has(m.topic));
    log.push({ t: Date.now(), who: s.who, topic: m.topic.replace(/^realtime:\w+:/, ''), kind: msg?.t || Object.keys(msg || {})[0], n: 1 + to.length, bytes: raw.length * (1 + to.length), to: to.map(o => o.who), msg });
    for (const o of to) if (!rt.drop?.(s.who, o.who, m.topic, msg)) say(o, m.topic, 'broadcast', m.payload, null, null);
  }
  rt.attach = async (ctx, who) => {
    await ctx.routeWebSocket(/\/realtime\/v1\/websocket/, ws => connect(ws, who));
    await ctx.route('**/realtime/v1/api/broadcast*', r => r.abort());
    // ?local=1 pages normally talk through the browser itself; here they use the real library against this stand-in.
    await ctx.route('**/js/net.js*', async r => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace("return q.has('local') || q.has('demo');", 'return false;') }); });
  };
  rt.cut = (who, ms) => { down[who] = Date.now() + ms; for (const s of [...socks]) if (s.who === who) { s.dead = true; socks.delete(s); try { s.ws.close({ code: 1011, reason: 'cut' }); } catch { /* gone */ } } };
  rt.on = who => [...socks].filter(s => s.who === who).flatMap(s => [...s.topics.keys()].map(t => t.replace(/^realtime:\w+:/, '')));
  rt.sum = (from = 0, to = Infinity) => { const l = log.filter(x => x.t >= from && x.t < to), by = {}; let n = 0, bytes = 0; for (const x of l) { n += x.n; bytes += x.bytes; by[x.kind] = (by[x.kind] || 0) + x.n; } const sec = {}; for (const x of l) { const k = Math.floor(x.t / 1000); sec[k] = (sec[k] || 0) + x.n; } return { n, bytes, by, peak: Math.max(0, ...Object.values(sec)) }; };
  return rt;
}
