// Shoot-out test (23 Dec; admin-linked screens, Settings → Testing, or ?kicklab): Medal Rush's penalty shoot-out as a
// made-up game for eight, once as the pictures used until now and once in live 3D, with the frame rate of each. It
// answers one question: can this TV draw real 3D smoothly? The answer can be set for real games from the same screen.
// Results go to the admin page's counts as 'cliplab' events (numbers and the box's model; no names).
import { track } from './track.js';
import { model } from './fpsmeter.js';
import { avatarUrl } from './avatars.js';

const NAMES = ['Ava', 'Sam', 'Mia', 'Leo', 'Zoe', 'Max', 'Ivy', 'Ben'], COLORS = ['#e8443a', '#2f8cff', '#2fbf71', '#ffb000', '#8a5cff', '#ff6b9a', '#22b8cf', '#ff8a3d'];
// The same 32 kicks every time, so two runs can be compared. g scored, s saved, w missed; [across, up, keeper].
const KICKS = [['ggsg', 'gsgg', 'wgsg', 'gggs', 'sgwg', 'gwgs', 'ggsw', 'sggg'], { g: [[0.72, 0.62, -0.6], [-0.66, 0.3, 0.6], [0.55, 0.85, 0], [-0.8, 0.75, 0]], s: [[0.55, 0.35, 0.6], [-0.62, 0.6, -0.6], [0.1, 0.4, 0]], w: [[1.15, 0.5, 0.6], [-0.3, 1.2, -0.6]] }];
export function sample() {
  return NAMES.map((name, i) => { const g = KICKS[0][i]; return { pid: 'lab' + i, name, fin: true, d: { g, gt: [...g].map((_, j) => 20 + j * 25), gx: [...g].map((c, j) => KICKS[1][c][(i * 3 + j) % KICKS[1][c].length]) } }; });
}
// Frames, slowest whole second and freezes over one replay. The first second (the picture changing over) is left out.
function meter() {
  let on = true, start = 0, last = 0, t0 = 0, n = 0, frames = 0, ms = 0, st = 0, low = Infinity;
  const loop = t => { if (!on) return; requestAnimationFrame(loop); start ||= t; if (t - start < 1000) { last = t0 = t; return; } const dt = t - last; last = t; frames++; n++; ms += dt; if (dt > 100) st++; if (t - t0 >= 1000) { low = Math.min(low, (n * 1000) / (t - t0)); n = 0; t0 = t; } };
  requestAnimationFrame(loop);
  return () => { on = false; return { fps: ms ? Math.round((frames * 1000) / ms) : 0, low: Number.isFinite(low) ? Math.round(low) : 0, st, ms: Math.round(ms) }; };
}
// What the numbers mean for a viewer.
export function verdict(r) {
  if (!r || r.err) return ['bad', r?.err || 'Did not run'];
  if (r.gave) return ['bad', 'Too slow in 3D'];
  if (r.fps >= 50 && r.low >= 40 && r.st <= 1) return ['ok', 'Smooth'];
  if (r.fps >= 40 && r.low >= 28) return ['meh', 'Playable, not smooth'];
  return ['bad', 'Stutters'];
}
export async function runKickLab({ setWhere = () => {}, onClose = () => {} } = {}) {
  if (document.querySelector('.cliplab')) return;
  const G = await import('./games/medals.js'), floor = sample(), el = document.createElement('div');
  el.className = 'cliplab kicklab'; el.innerHTML = `<div class="kl-stage"></div><div class="cl-stage"></div><div class="mdfaces" aria-hidden="true">${floor.map((f, i) => `<i data-pid="${f.pid}" style="--pc:${COLORS[i]}"><img alt="" src="${avatarUrl(i * 3 + 1)}"></i>`).join('')}</div>`;
  document.body.append(el);
  const stage = el.querySelector('.kl-stage'), panel = el.querySelector('.cl-stage'), out = {};
  let closed = false, busy = false, now = null, skip = null;
  const close = () => { if (closed) return; closed = true; now?.stop(); skip?.(); G.drop3d(); setWhere(null); removeEventListener('keydown', key, true); el.remove(); onClose(); };
  const key = e => { if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack' || e.keyCode === 4) { e.preventDefault(); e.stopImmediatePropagation(); if (busy) skip?.(); else close(); return; }
    // The remote moves only among this screen's own buttons, not the menu underneath.
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key], all = [...panel.querySelectorAll('[data-kl]')]; if (!step || !all.length) return;
    e.preventDefault(); e.stopImmediatePropagation(); all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus();
  };
  addEventListener('keydown', key, true);
  const wait = ms => new Promise(r => { const t = setTimeout(r, ms); skip = () => { clearTimeout(t); r('skipped'); }; });
  async function play(look) {
    panel.innerHTML = `<div class="cl-mid"><small>Shoot-out test</small><b>${look === '3d' ? 'Live 3D' : 'Pictures'}</b><span>About half a minute. Back skips it.</span></div>`; panel.classList.add('playing');
    busy = true; let r = null;
    if (look === '3d') { const e = await G.ready3d(true); if (!e) r = { err: 'This TV has no 3D for web pages' }; }
    if (closed) return; if ((await wait(1800)) === 'skipped') r = r || { err: 'Skipped' };
    if (closed) return;
    if (!r) {
      panel.innerHTML = ''; setWhere('shoot-out ' + (look === '3d' ? '3d' : 'pictures'));
      now = G.labShoot(stage, look, floor); const m = meter(), end = await wait(now.ms); if (closed) return; r = { ...m(), ...now.now() };
      if (end === 'skipped') r.err = 'Skipped'; else if (look === '3d' && r.look !== '3d') r.gave = r.why || 'gave up';
      now.stop(); now = null; stage.innerHTML = ''; setWhere(null);
      if (!r.err) track('cliplab', { page: 'shoot-out ' + (look === '3d' ? '3d' : 'pictures'), n: r.fps, d: { low: r.low, st: r.st, ms: r.ms, w: r.w, gave: r.gave || undefined, m: model(), lite: document.body.classList.contains('lite') ? 1 : 0, v: 1 } });
    }
    out[look] = r;
  }
  const show = () => {
    busy = false; if (closed) return; const use = G.kickLook(), row = (k, name) => { const r = out[k], [c, words] = verdict(r); return r ? `<tr class="${c}"><td>${name}</td>${r.err ? '<td colspan="4"></td>' : `<td>${r.fps}</td><td>${r.low}</td><td>${r.st}</td><td>${r.w}</td>`}<td>${words}</td></tr>` : ''; };
    panel.innerHTML = `<div class="cl-res"><h2>Shoot-out test</h2><p class="muted">${model()}. 60 frames a second is perfect, under 40 looks jerky.</p><table><tr><th>Replay</th><th>Frames a second</th><th>Slowest second</th><th>Freezes</th><th>Picture width</th><th></th></tr>${row('2d', 'Pictures')}${row('3d', 'Live 3D')}</table>
      <div class="cl-btns"><button class="btn" data-kl="both">Run both again</button><button class="btn ghost" data-kl="2d">Pictures only</button><button class="btn ghost" data-kl="3d">3D only</button></div>
      <div class="cl-btns"><button class="btn ghost" data-kl="use">Games use: ${use === '3d' ? 'Live 3D' : 'Pictures'}</button><button class="btn ghost" data-kl="close">Close</button></div></div>`;
    panel.querySelectorAll('[data-kl]').forEach(b => (b.onclick = async () => { const k = b.dataset.kl; if (k === 'close') return close(); if (k === 'use') { G.setKickLook(use === '3d' ? '2d' : '3d'); show(); panel.querySelector('[data-kl=use]').focus(); return; } if (k !== '3d') await play('2d'); if (k !== '2d') await play('3d'); show(); }));
    panel.querySelector('[data-kl=both]').focus();
  };
  await play('2d'); if (!closed) await play('3d'); show();
}
