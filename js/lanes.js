// Private lines (23 Dec): a channel of its own between the TV and each phone. Everyone in a room used to share one
// channel, and Supabase bills every delivery, so a press by one of eight phones cost nine messages, and so did each
// phone's screen. On a private line it costs two. OFF unless LANES in js/config.js, ?lanes on the TV, or Settings →
// Testing says otherwise. Only the TV has a switch: a phone just says it could use a line and waits to be offered one.
//
//   phone → room   hello { lane: 1 }        "I know about private lines"
//   TV    → room   { t: 'lane', to: pid }   the TV is listening on that phone's line (older phone pages ignore this)
//   phone → line   hello                    from here both sides use the line, and the phone leaves the room channel
// An older phone or an older TV never says its half, and everything stays on the room channel as before. A phone whose
// line goes quiet for 5 s after it asked something goes back to the room channel by itself.
const lineName = (code, pid) => `${code}~v~${String(pid).replace(/[^\w-]/g, '').slice(0, 60)}`;

// The TV's side. `up` for each phone: '' (use the room), 'maybe' (just reloaded, or the phone was heard on the room: use
// both), 'yes' (use the line only). onLive(pid): the line is ready.
export const MAX_LINES = 60;   // one connection may hold 100 channels; anyone past this stays on the room channel
export function tvLines({ open, code, onMessage, onLive }) {
  const lines = new Map(); let shut = false;
  const closeOne = e => { e.gone = true; try { e.r?.close(); } catch { /* already closed */ } };
  return {
    want(pid, up = '') {
      const had = lines.get(pid);
      if (had) { if (had.live) onLive(pid, had.up); return true; }
      if (shut || lines.size >= MAX_LINES) return false;
      const e = { r: null, live: false, up, gone: false }; lines.set(pid, e);
      Promise.resolve(open(lineName(code, pid), m => {
        if (e.gone || !m || m.pid !== pid) return;   // a line carries its own phone's messages and nobody else's
        e.up = 'yes'; onMessage(m);
      }, s => { const was = e.live; e.live = s === 'live'; if (e.live && !was && e.r && !e.gone) onLive(pid, e.up); }))
        .then(r => { e.r = r; if (e.gone) return closeOne(e); if (e.live) onLive(pid, e.up); }).catch(() => { if (lines.get(pid) === e) lines.delete(pid); });
      return true;
    },
    // True when the line alone is enough; false means send it on the room channel (too).
    send(pid, msg) { const e = lines.get(pid); if (!e?.live || !e.r || !e.up) return false; e.r.send(msg); return e.up === 'yes'; },
    heardOnRoom(pid) { const e = lines.get(pid); if (e?.up) e.up = 'maybe'; },
    all(msg) { for (const e of lines.values()) if (e.live && e.up) e.r.send(msg); },
    drop(pid) { const e = lines.get(pid); if (e) { lines.delete(pid); closeOne(e); } },
    close() { shut = true; lines.forEach(closeOne); lines.clear(); },
    state: pid => lines.get(pid)?.up || '',
  };
}

// The phone's side: the same { send, close } as openRoom, moving between the room channel and the line by itself.
const ANSWER_MS = 5000, GRACE_MS = 1500, TRIES = 3;
export async function phoneLine({ open, code, pid, onMessage, onStatus = () => {} }) {
  let room = null, roomLive = false, line = null, up = false, asked = 0, askTimer = 0, tries = 0, okTimer = 0, last = null, shut = false, queue = [];
  const fromTv = m => m && ((m.to === pid && (m.t === 'view' || m.t === 'ok')) || m.t === 'move');
  const hi = to => { if (last) to.send({ ...last, q: undefined }); };
  async function enter(again) {
    const mine = {}; room = mine; roomLive = false;
    const r = await open(code, m => {
      if (shut || room !== mine) return;
      if (m?.t === 'lane') { if (m.to === pid) takeLine(); return; }
      onMessage(m);
    }, s => { if (shut || room !== mine) return; roomLive = s === 'live'; if (!up) onStatus(s); if (roomLive && mine.r) ready(); });
    mine.r = r; if (shut || room !== mine) return r.close();
    let first = true;
    function ready() { if (again && first) { first = false; hi(r); } const q = queue; queue = []; q.forEach(m => r.send(m)); }
    mine.ready = ready; if (roomLive || !again) ready();
  }
  const leaveRoom = () => { const m = room; room = null; roomLive = false; try { m?.r?.close(); } catch { /* already closed */ } };
  async function takeLine() {
    if (line || shut || tries >= TRIES) return;
    const e = { r: null, live: false }; line = e;
    const ready = () => { hi(e.r); if (!up) wait(); };
    try {
      const r = await open(lineName(code, pid), m => {
        if (shut || line !== e || !fromTv(m)) return;
        asked = 0;
        if (!up) { up = true; onStatus('live'); clearTimeout(okTimer); okTimer = setTimeout(() => { if (up) tries = 0; }, 120000); setTimeout(() => { if (up && line === e) leaveRoom(); }, GRACE_MS); }
        onMessage(m);
      }, s => { if (shut || line !== e) return; const was = e.live; e.live = s === 'live'; if (up) onStatus(s); if (e.live && !was && e.r) ready(); });
      e.r = r; if (shut || line !== e) return r.close();
      if (e.live) ready();
    } catch { if (line === e) line = null; }
  }
  // Something was asked on the line: no answer in time means nobody is there.
  function wait() { if (asked) return; const at = (asked = Date.now()); clearTimeout(askTimer); askTimer = setTimeout(() => { if (asked === at && !shut) giveUp(); }, ANSWER_MS); }
  function giveUp() {
    const e = line; line = null; asked = 0; clearTimeout(okTimer);
    if (e?.live) tries++;
    try { e?.r?.close(); } catch { /* already closed */ }
    const was = up; up = false;
    if (was && !room) { onStatus('connecting'); enter(true).catch(() => {}); } else if (room?.r) hi(room.r);
  }
  await enter(false);
  return {
    send(msg) {
      if (shut) return;
      if (msg.t === 'hello') { msg = { ...msg, lane: tries < TRIES ? 1 : undefined }; last = msg; if (up && !msg.q) wait(); }
      if (up && line?.r) return line.r.send(msg);
      if (room?.r) return room.r.send(msg);
      if (msg.t !== 'hello' && queue.length < 20) queue.push(msg);
    },
    close() { shut = true; clearTimeout(askTimer); clearTimeout(okTimer); try { line?.r?.close(); } catch { /* already closed */ } leaveRoom(); },
    get line() { return up; },
  };
}
