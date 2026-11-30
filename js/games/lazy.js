// A phone only downloads the game being played, not all of them. (The TV still loads every game: its launcher
// shows them all.) Each game is one file named after its id, so it can be fetched on its own.
import { INFO } from './list.js';
const mods = {}, pending = {};
export const known = id => Object.prototype.hasOwnProperty.call(INFO, id);
export const info = id => (known(id) ? { name: INFO[id][0], min: INFO[id][1], max: INFO[id][2] } : null);
// A game can carry a REV. The TV sends its REV with every view; a phone holding a different copy of the game (a page
// left open across a release, or a cached file) fetches the TV's version once, with ?v= so no cache can answer.
const tried = {};
export const loaded = (id, rev) => { const m = mods[id]; return m && (!rev || m.REV === rev || tried[id + '|' + rev]) ? m : null; };
export function load(id, rev) {
  if (!known(id)) return Promise.resolve(null);
  if (loaded(id, rev)) return Promise.resolve(mods[id]);
  const fresh = !!mods[id] && !!rev, key = id + '|' + (fresh ? rev : '');
  return (pending[key] = pending[key] || import(`./${id}.js${fresh ? '?v=' + encodeURIComponent(rev) : ''}`).then(m => { if (fresh) tried[key] = true; return (mods[id] = m); }).finally(() => { delete pending[key]; }));
}
