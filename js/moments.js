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
