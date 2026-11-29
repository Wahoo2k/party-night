// A phone only downloads the game being played, not all of them. (The TV still loads every game: its launcher
// shows them all.) Each game is one file named after its id, so it can be fetched on its own.
import { INFO } from './list.js';
const mods = {}, pending = {};
export const known = id => Object.prototype.hasOwnProperty.call(INFO, id);
export const info = id => (known(id) ? { name: INFO[id][0], min: INFO[id][1], max: INFO[id][2] } : null);
export const loaded = id => mods[id] || null;
export function load(id) {
  if (!known(id)) return Promise.resolve(null);
  if (mods[id]) return Promise.resolve(mods[id]);
  return (pending[id] = pending[id] || import(`./${id}.js`).then(m => (mods[id] = m)).finally(() => { delete pending[id]; }));
}
