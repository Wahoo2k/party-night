// Who has walked away (23 Dec play-test: a player who had left for good won Stone Face on automatic claims). A game marks
// every tap with acted(), calls awayRound() as each round starts, and away() is true for somebody who did nothing in the
// whole round before and nothing yet in this one. One tap and they are back in. Never anybody in the first round, or when
// nobody at all is tapping, so a game always ends.
export const acted = (s, pid) => { (s.did ||= {})[pid] = true; };
export const awayRound = s => { s.here = s.did && Object.keys(s.did).length ? s.did : null; s.did = {}; };
export const away = (s, pid) => !!s.here && !s.here[pid] && !s.did?.[pid];
