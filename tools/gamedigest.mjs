// One short page per game for the game review (Tom, 19 Dec): what the game says it is, its how-to, clocks, content
// sizes, which shared moments it uses, art, and the simulator's numbers, so a reviewer can judge a game without
// reading its whole file.
//   node tools/gamedigest.mjs <simdir> <outdir> [ids...]     (simdir from tools/gamesim.mjs; no server needed)
import fs from 'node:fs';
import path from 'node:path';
import { GAMES } from '../js/games/index.js';
import { HOW } from '../js/games/guide.js';
import { PACKS, FREE, QUICK, KIDS_CORNER, EXTRAS, LAB_GAMES } from '../js/packs.js';

const [simDir, out] = process.argv.slice(2);
let ids = process.argv.slice(4); if (!ids.length) ids = Object.keys(GAMES);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
fs.mkdirSync(out, { recursive: true });
const tvSrc = fs.readFileSync(path.join(root, 'js/tv.js'), 'utf8');
const setOf = name => { const m = tvSrc.match(new RegExp(`const ${name} = (?:new Set\\()?\\[([^\\]]*)\\]`)); return new Set(m ? [...m[1].matchAll(/'([a-z0-9]+)'/g)].map(x => x[1]) : []); };
const WIN_OWN = setOf('WIN_OWN'), TITLE_OWN = setOf('TITLE_OWN'), TITLE_CLIPS = setOf('TITLE_CLIPS'), RB_OWN = setOf('RB_OWN');
const backlog = fs.readFileSync(path.join(root, 'BACKLOG.md'), 'utf8').split('\n');
const shelf = id => { const p = PACKS.find(p => p.games.includes(id)); if (p) return `${p.name}${p.launch ? ' (launch, on sale)' : p.lab ? ' (lab, admin TVs only)' : ' (held for later)'}${LAB_GAMES.includes(id) ? ', lab game' : ''}`; if (QUICK.includes(id)) return 'Free, Quick games'; if (KIDS_CORNER.includes(id)) return "Free, Kids' corner"; if (FREE.includes(id)) return 'Free'; if (EXTRAS.includes(id)) return 'Seasonal (held)'; return 'not on a shelf'; };

for (const id of ids) {
  const G = GAMES[id], src = fs.readFileSync(path.join(root, `js/games/${id}.js`), 'utf8');
  const head = src.split('\n').filter((l, i, a) => i < a.findIndex(x => /^import|^export/.test(x)) && l.startsWith('//')).map(l => l.replace(/^\/\/\s?/, '')).join(' ').slice(0, 1800);
  const times = (src.match(/export const TIMES\s*=\s*\{[^}]*\}/) || src.match(/const TIMES\s*=\s*\{[^}]*\}/) || [''])[0].replace(/\s+/g, ' ').slice(0, 500);
  const has = k => (k in G ? 'yes' : 'no');
  const arrays = Object.entries(G).filter(([, v]) => Array.isArray(v) && v.length >= 8).map(([k, v]) => `${k} ${v.length}`);
  const objs = Object.entries(G).filter(([, v]) => v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(Array.isArray) && Object.keys(v).length >= 3).map(([k, v]) => `${k} ${Object.values(v).reduce((a, x) => a + x.length, 0)} in ${Object.keys(v).length} groups`);
  const banks = [...src.matchAll(/import \{([^}]+)\} from '\.\/([a-z0-9-]+)\.js'/g)].filter(m => /bank|bots|facts|words|deck|cards|prompts|pics/.test(m[2])).map(m => m[2]);
  const name = G.meta.name, bl = backlog.filter(l => l.includes(name)).length;
  const lastDate = (() => { let d = ''; for (const l of backlog) { const m = l.match(/^## (\d{4}-\d\d-\d\d)/); if (m) d = m[1]; if (l.includes(name)) var last = d; } return last || ''; })();
  let sim = null; try { sim = JSON.parse(fs.readFileSync(path.join(simDir, id + '.json'), 'utf8')); } catch {}
  const L = [];
  L.push(`# ${name} (\`${id}\`)`, `Players ${G.meta.min}–${G.meta.max}. Shelf: ${shelf(id)}. Code ${Math.round(src.length / 1024)} KB. BACKLOG mentions ${bl} (last ${lastDate}).`);
  L.push(`Blurb: ${G.meta.blurb || ''}`, `Design notes: ${head}`);
  L.push(`How-to (${(HOW[id] || G.meta.how || []).length} lines): ${(HOW[id] || G.meta.how || []).join(' | ')}`);
  if (G.meta.walk) L.push(`Walkthrough steps: ${G.meta.walk.length}`);
  if (G.meta.options) L.push(`Options: ${G.meta.options.map(o => `${o.id}[${(o.choices || []).map(c => Array.isArray(c) ? c[0] : c).join('/')}]`).join(', ')}`);
  L.push(`Clocks: ${times || 'none exported'}`);
  L.push(`Shared moments: audience ${has('audienceView')}, spotlight ${has('spotlight')}, callouts ${has('callouts')}, endBeat ${has('endBeat')}, cueEvent ${has('cueEvent')}, tense music ${has('tense')}, final multiplier ${G.FINAL || 'no'}, twists ${/twists\.js/.test(src) ? 'yes' : 'no'}, big reveal kit ${/reveal\.js/.test(src) ? 'yes' : 'no'}, share moments ${/moments\.js|moment\(/.test(src) ? 'yes' : 'no'}.`);
  L.push(`Own art: title scene ${TITLE_OWN.has(id) ? 'yes' : TITLE_CLIPS.has(id) ? 'clip' : 'no'}, winner scene ${WIN_OWN.has(id) ? 'yes' : 'no'}, round break ${RB_OWN.has(id) ? 'yes' : 'no'}, box ${fs.existsSync(path.join(root, `art/box/${id}.jpg`)) ? 'yes' : 'no'}.`);
  L.push(`Content: ${[...arrays, ...objs].join('; ') || 'no big lists exported'}${banks.length ? `; banks: ${banks.join(', ')}` : ''}`);
  if (sim) {
    L.push('', '## Simulator');
    for (const [n, m] of Object.entries(sim.sizes)) L.push(`- ${n} players: ${m.finished}/${m.games} finished, ${m.stalled} stalled, ${(+m.minutes).toFixed(1)} min (${m.minutesRange.join('–')}), halfway leader wins ${m.halfwayLeaderWins ?? 'n/a'}%, 3/4 leader wins ${m.threeQuarterLeaderWins ?? 'n/a'}%, last-at-quarter then won ${m.lastAtQuarterThenWon ?? 'n/a'}%, ties ${m.ties ?? 'n/a'}%, margin ${m.medianMarginPct ?? 'n/a'}%, longest wait ${m.longestWaitSec}s (median ${m.medianLongestWaitSec}s), idle ${m.idleSharePct}%, quietest ${m.quietestSec}s, first tap ${m.firstTapSec}s, host presses ${m.hostPressesPerGame}, lines ${m.linesPerGame}, cut-offs ${m.cutOffPerGame} (${m.cutOffNotPlayersPerGame} clock-driven), overruns ${m.overrunPerGame} (${m.overrunNotPlayersPerGame} clock-driven), silent sentences ${m.silentCount}, errors ${m.errors.length}`);
    const mid = Object.values(sim.sizes)[Math.min(1, Object.keys(sim.sizes).length - 1)];
    L.push(`- Step lengths (s): ${Object.entries(mid.phaseSec).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    if (mid.cutOff.length) L.push(`- Lines cut off: ${mid.cutOff.slice(0, 6).map(x => `"${x.text}" (${x.phase}, ${x.times}×, ${Math.round(x.medMs / 100) / 10}s lost, by "${x.cutBy}", ${Object.entries(x.causes).map(([k, v]) => k + ' ' + v).join('/')})`).join('; ')}`);
    if (mid.overrun.length) L.push(`- Lines running past their screen: ${mid.overrun.slice(0, 6).map(x => `"${x.text}" (${x.phase}, ${x.times}×, ${Math.round(x.medMs / 100) / 10}s over)`).join('; ')}`);
    if (mid.silentLines.length) L.push(`- Silent (unrecorded) sentences, e.g.: ${mid.silentLines.slice(0, 8).map(x => `"${x}"`).join(', ')}`);
    const errs = [...new Set(Object.values(sim.sizes).flatMap(m => m.errors).concat(sim.mix?.errors || []))];
    if (errs.length) L.push(`- Errors: ${errs.slice(0, 6).join(' || ')}`);
    if (sim.mix) L.push(`- Mixed room of ${sim.mix.players}: win % sharp ${sim.mix.winPct.sharp ?? '-'}, regular ${sim.mix.winPct.regular ?? '-'}, newcomer ${sim.mix.winPct.newcomer ?? '-'}, chaos ${sim.mix.winPct.chaos ?? '-'} (fair ${sim.mix.fairSharePct}); avg place ${Object.entries(sim.mix.avgPlace).map(([k, v]) => k + ' ' + v).join(', ')}; sharp had ${sim.mix.sharpRealChoicesPerGame} real choices a game; chaos junk ${sim.mix.chaosJunkSent} sent, ${sim.mix.chaosJunkCrashes} crashes.`);
    L.push(`- Replay: ${sim.replay.itemsPerGame} content items a game; first repeat ${sim.replay.firstRepeat ? `in game ${sim.replay.firstRepeat.game} ("${sim.replay.firstRepeat.example}")` : `none in ${sim.replay.games} games`}.`);
  }
  fs.writeFileSync(path.join(out, id + '.md'), L.join('\n') + '\n');
}
console.log('digests', ids.length, '→', out);
