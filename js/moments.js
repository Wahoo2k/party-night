// Moments worth sharing. The TV looks at what is on screen and, for a handful of games, hands every phone a small
// description of the funny bit: the winning answer, a finished drawing chain, a caption, a build, the awards.
// The phone turns it into a picture (js/sharecard.js). Nothing here touches the page, so it can be tested alone.
// A moment only ever holds what was already shown to the whole room on the TV.
const clip = (t, n) => { t = String(t ?? ''); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };

const MAKERS = {
  // Fill in the Funny: the answer that won the matchup, with its prompt.
  funny(v) {
    if (v.phase !== 'result' || !v.answers) return null;
    const a = [...v.answers].sort((x, y) => (y.votes || 0) - (x.votes || 0))[0];
    if (!a || !a.votes || a.text === '(no answer)') return null;
    return { kind: 'quote', ask: v.prompt, text: a.text, by: a.name, foot: `${a.votes} vote${a.votes === 1 ? '' : 's'}` };
  },
  // Nice Try (11 Dec, check 16): the lie that fooled the most people on a fact, once the fact's scores are up.
  bluff(v) {
    if (v.phase !== 'scores' || !v.items) return null;
    const lie = v.items.filter(i => !i.truth && !i.house && i.fooled?.length).sort((a, b) => b.fooled.length - a.fooled.length)[0];
    if (!lie) return null;
    return { kind: 'quote', ask: String(v.q || '').replace(/_{2,}/g, '___'), text: lie.text, by: (lie.authors || []).join(' & '), foot: `Fooled ${lie.fooled.length} · the truth: ${v.answer || ''}` };
  },
  // Odd Hand Out (11 Dec, check 16): what the odd one's phone said against the room's, once the verdict is in.
  faker(v) {
    if (v.phase !== 'result' || v.busyUntil || !v.twin || !v.result) return null;
    return { kind: 'quote', ask: `Everyone else: ${v.text}`, text: v.twin, by: v.faker, foot: v.result.caught ? 'Caught!' : 'Got away with it!' };
  },
  // Name Jar (12 Dec, check 16): a turn with a big haul, every name the clue-giver got in 45 seconds.
  bowl(v) {
    const lt = v.lastTurn; if (!['turnEnd', 'roundEnd'].includes(v.phase) || !lt) return null;
    const got = lt.log.filter(l => l.result === 'got'); if (got.length < 4) return null;
    return { kind: 'list', title: `${lt.giver} got ${got.length} in one turn`, sub: v.rounds?.[lt.round]?.name || '', rows: got.slice(0, 8).map(l => [l.name, '✓', '', '']), foot: got.length > 8 ? `and ${got.length - 8} more` : '', who: [lt.giver] };
  },
  // Map Dart (12 Dec, check 16): the closest pin of a place, once the reveal has played.
  pindrop(v) {
    if (v.phase !== 'reveal' || !v.settled || !v.pins?.length) return null;
    const best = v.pins[v.pins.length - 1]; if (!best || best.mi > 300) return null;
    return { kind: 'quote', ask: `Where is ${v.what}?`, text: best.mi < 1 ? 'Dead on!' : `${best.mi.toLocaleString()} miles away`, by: best.name, foot: `It is in ${v.where}` };
  },
  // Stone Face (12 Dec, check 16): once the numbers have turned, the boldest bluff that got away, or else the catch.
  straight(v) {
    if (v.phase !== 'reveal' || !v.settled || !v.rows?.length) return null;
    const away = v.rows.filter(r => r.lied && !r.callerNames.length).sort((a, b) => (b.claim - b.card) - (a.claim - a.card))[0];
    if (away && away.claim - away.card >= 3) return { kind: 'quote', ask: `Claimed ${away.claim}. The real number: ${away.card}.`, text: 'Nobody called it.', by: away.name, foot: 'Stone face' };
    const caught = v.rows.filter(r => r.lied && r.callerNames.length).sort((a, b) => b.callerNames.length - a.callerNames.length)[0];
    if (caught) return { kind: 'quote', ask: `Claimed ${caught.claim}. The real number: ${caught.card}.`, text: 'Busted!', by: caught.name, foot: `Caught by ${caught.callerNames.slice(0, 3).join(', ')}` };
    return null;
  },
  // Tile Trail (12 Dec, check 16): the longest word found this grid, once the Word Wall has finished.
  grid(v) {
    if (v.phase !== 'result' || !v.settled || !v.wall?.length) return null;
    const c = [...v.wall].sort((a, b) => b.w.length - a.w.length)[0]; if (c.w.length < 6) return null;
    return { kind: 'quote', ask: 'Longest word on this grid', text: c.w.toUpperCase(), by: c.who.join(' & '), foot: `${c.w.length} letters · +${c.pts.toLocaleString()}${c.only ? ' · only one found it' : ''}` };
  },
  // GOAT Toss (12 Dec, check 16): at the end of an everyone-at-once round, who banked what and who butted heads.
  ducks(v) {
    if (v.mode !== 'together' || v.step !== 'roundEnd' || !v.pens?.length) return null;
    const top = Math.max(0, ...v.pens.map(p => p.got || 0)); if (top < 25) return null;
    const rows = [...v.pens].sort((a, b) => (b.got || 0) - (a.got || 0)).slice(0, 6).map(p => [p.name, p.state === 'banked' ? `+${p.got}` : 'butted heads', '', p.state === 'banked' ? '' : 'bad']);
    return { kind: 'list', title: `Round ${v.round}`, sub: 'Bank it, or risk it?', rows, foot: `First to ${v.target}`, who: v.pens.map(p => p.name) };
  },
  // Picture Punchline: the favorite caption on its picture.
  caption(v) {
    if (v.phase !== 'result' || !v.settled || !v.rows?.length || !v.rows[0].votes) return null;
    return { kind: 'caption', pic: `art/${v.pic}.jpg`, text: v.rows[0].text, by: v.rows[0].by };
  },
  // Sketch Telephone: a whole chain, once its last link is on screen.
  sketch(v) {
    if (v.phase !== 'reveal' || !v.last || !v.entries?.length) return null;
    return { kind: 'chain', title: `It started as “${clip(v.entries[0].text, 40)}”`, steps: v.entries.slice(0, 6).map(e => (e.kind === 'draw' ? { draw: (e.strokes || []).slice(0, 400), by: e.name } : { text: clip(e.text, 60), by: e.name })) };
  },
  // Going Once: one player's build, as the client saw it.
  auction(v) {
    if (v.phase !== 'inspect' || !v.result) return null;
    const what = v.brief.build.replace(/^an? /, '');
    return { kind: 'list', title: `${v.who}'s ${what}`, sub: `${v.brief.client} wanted it ${v.brief.wants.map(w => w.text).join(', ')}`, rows: v.result.lines.slice(0, 8).map(l => [`${l.icon} ${l.name}`, `${l.n > 0 ? '+' : '−'}${Math.abs(l.n)} ★`, l.note || '', l.bad ? 'bad' : '']), foot: `${v.result.stars} ★ in total`, who: [v.who] };
  },
};

// tvView is the game's own TV view; extra carries what the TV knows besides (the awards after a game).
export function momentOf(gameId, gameName, tvView, extra = {}) {
  let m = null;
  try {
    if (tvView?.phase === 'over' && extra.awards?.length) m = { kind: 'list', title: 'Tonight\'s awards', rows: extra.awards.slice(0, 4).map(([title, name, note]) => [title, name, note || '', '']), who: extra.awards.map(a => a[1]) };
    else if (MAKERS[gameId]) m = MAKERS[gameId](tvView);
  } catch { m = null; }
  return m ? { game: gameName, ...m } : null;
}
export const SHARE_GAMES = Object.keys(MAKERS);
