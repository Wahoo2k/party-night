// A short video of a funny moment, for TikTok, Reels and the like. The phone cannot film the TV, so it redraws the
// moment as a few seconds of animation on a hidden canvas and records that, with our own sound effects mixed in.
// TRIAL: only the "winning answer" moment is animated so far. The point of the trial is to learn which phones can
// record at all and in which file format (the apps want MP4).
import { F, T, wrap, fitText, SHOWN } from './sharecard.js';
const W = 720, H = 1280, FPS = 30, NAVY = '#14123A', CORAL = '#FF5A4E', MUSTARD = '#FFC83D', MINT = '#2ED3B7', POP = '#FFF4E0';
const clamp = t => Math.max(0, Math.min(1, t)), span = (t, a, b) => clamp((t - a) / (b - a));
const outBack = t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, outCubic = t => 1 - Math.pow(1 - t, 3);

// Which recording format this phone offers, best for sharing first.
export function clipFormat() {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
  for (const type of ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']) { try { if (MediaRecorder.isTypeSupported(type)) return { type, ext: type.startsWith('video/mp4') ? 'mp4' : 'webm' }; } catch {} }
  return null;
}

// The winning answer: prompt drops in, the answer slams down, the votes count up, confetti, then where to get the game.
function quoteScene(m, names) {
  const LEN = 7.6, bits = Array.from({ length: 70 }, (_, i) => ({ a: (i * 2.399) % 6.283, v: 380 + (i * 53) % 420, col: [CORAL, MUSTARD, MINT, POP][i % 4], s: 8 + (i % 4) * 4, r: i * 0.7 }));
  const votes = parseInt(m.foot, 10) || 0;
  return { len: LEN, sounds: [[0.05, 'whoosh'], [1.75, 'stamp'], [3.0, 'points'], [4.1, 'cheer'], [5.9, 'whoosh']], draw(x, t) {
    x.fillStyle = NAVY; x.fillRect(0, 0, W, H);
    x.globalAlpha = 0.5; [[70, 150, 20, CORAL], [650, 230, 14, MINT], [660, 1010, 24, MUSTARD], [60, 1060, 12, MINT]].forEach(([cx, cy, r, col], i) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy + Math.sin(t * 1.3 + i) * 10, r, 0, 7); x.fill(); }); x.globalAlpha = 1;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const end = span(t, 5.8, 6.4);
    // header
    const hy = -80 + 180 * outCubic(span(t, 0, 0.5));
    x.font = F(900, 38); const a = 'COUCH ', b = 'COMMOTION', wa = x.measureText(a).width, wb = x.measureText(b).width, x0 = (W - wa - wb) / 2;
    x.textAlign = 'left'; x.fillStyle = POP; x.fillText(a, x0, hy); x.fillStyle = MUSTARD; x.fillText(b, x0 + wa, hy); x.textAlign = 'center';
    x.font = T(700, 24); const gw = x.measureText(m.game).width + 44; x.fillStyle = '#2A2766'; x.beginPath(); x.roundRect((W - gw) / 2, hy + 22, gw, 44, 22); x.fill(); x.fillStyle = '#D9D4F5'; x.fillText(m.game, W / 2, hy + 52);
    x.save(); x.globalAlpha = 1 - end;
    // the prompt card
    const p = span(t, 0.4, 1.1); if (p > 0) { const y = -260 + (260 + 230) * outBack(p); x.save(); x.translate(W / 2, y + 100); x.rotate((1 - p) * -0.12); x.fillStyle = POP; x.beginPath(); x.roundRect(-300, -100, 600, 200, 28); x.fill(); x.fillStyle = NAVY; const q = fitText(x, m.ask, 800, 44, 26, 520, 3, T); x.font = T(800, q.px); q.lines.forEach((l, i) => x.fillText(l, 0, -((q.lines.length - 1) * q.px * 0.6) + i * q.px * 1.2 + q.px * 0.35)); x.restore(); }
    // the answer
    const s = span(t, 1.75, 2.15); if (s > 0) { const k = 2.6 - 1.6 * outCubic(s), shake = s < 1 ? 0 : Math.max(0, 1 - (t - 2.15) * 4) * Math.sin(t * 90) * 8; x.save(); x.translate(W / 2 + shake, 700); x.scale(k, k); x.globalAlpha *= clamp(s * 3); x.fillStyle = MUSTARD; const a2 = fitText(x, `“${m.text}”`, 900, 92, 44, 600, 5); x.font = F(900, a2.px); const th = a2.lines.length * a2.px * 1.12; a2.lines.forEach((l, i) => x.fillText(l, 0, -th / 2 + a2.px * 0.85 + i * a2.px * 1.12)); x.restore(); }
    // the votes
    const v = span(t, 3.0, 4.0); if (v > 0) { const n = Math.round(votes * outCubic(v)); x.fillStyle = POP; x.font = T(800, 40); x.globalAlpha *= clamp(v * 4); x.fillText([names && m.by ? m.by : '', `${n} vote${n === 1 ? '' : 's'}`].filter(Boolean).join('  ·  '), W / 2, 1010); }
    x.restore();
    // confetti
    const c = t - 4.1; if (c > 0 && c < 2.2) for (const bt of bits) { const px = W / 2 + Math.cos(bt.a) * bt.v * c, py = 760 + Math.sin(bt.a) * bt.v * c + 520 * c * c; x.save(); x.translate(px, py); x.rotate(bt.r + c * 6); x.globalAlpha = clamp(2.2 - c) * (1 - end); x.fillStyle = bt.col; x.fillRect(-bt.s / 2, -bt.s / 4, bt.s, bt.s / 2); x.restore(); }
    // the end card
    if (end > 0) { x.save(); x.globalAlpha = end; const k = 0.9 + 0.1 * outBack(end); x.translate(W / 2, 700); x.scale(k, k); x.fillStyle = CORAL; x.beginPath(); x.roundRect(-300, -210, 600, 420, 40); x.fill(); x.fillStyle = '#2A0906'; x.font = T(800, 36); wrap(x, 'Party games for your TV. Phones are the controllers.', 500, 3).forEach((l, i) => x.fillText(l, 0, -110 + i * 46)); x.fillStyle = '#fff'; x.font = F(900, 48); x.fillText(SHOWN, 0, 80); x.fillStyle = '#2A0906'; x.font = T(700, 30); x.fillText('Dignity optional.', 0, 140); x.restore(); }
  } };
}
const SCENES = { quote: quoteScene };
export const canClip = m => !!SCENES[m?.kind];

// Records the scene. onProgress(0..1) is called as it goes. Resolves { blob, type, ext, seconds }.
export async function makeClip(m, { names = true, onProgress } = {}) {
  const fmt = clipFormat(); if (!fmt) throw new Error('no-recorder');
  await Promise.all([document.fonts?.load?.('900 60px Rubik').catch(() => {}), document.fonts?.load?.('700 40px Outfit').catch(() => {})]);
  const scene = SCENES[m.kind](m, names), canvas = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = canvas.getContext('2d');
  scene.draw(x, 0);
  const stream = canvas.captureStream(FPS);
  // sound: our own effects, decoded up front and scheduled against the same clock as the picture
  let ac = null, started = 0;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); await ac.resume?.();
    const dest = ac.createMediaStreamDestination(), gain = ac.createGain(); gain.gain.value = 0.9; gain.connect(dest); gain.connect(ac.destination);
    const bufs = {}; await Promise.all([...new Set(scene.sounds.map(s => s[1]))].map(async n => { try { bufs[n] = await ac.decodeAudioData(await (await fetch(`audio/sfx/${n}.mp3`)).arrayBuffer()); } catch {} }));
    dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
    started = ac.currentTime + 0.15;
    for (const [at, n] of scene.sounds) if (bufs[n]) { const src = ac.createBufferSource(); src.buffer = bufs[n]; src.connect(gain); src.start(started + at); }
  } catch { ac = null; }
  const rec = new MediaRecorder(stream, { mimeType: fmt.type, videoBitsPerSecond: 3_500_000 }), chunks = [];
  rec.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
  const done = new Promise((res, rej) => { rec.onstop = res; rec.onerror = e => rej(e.error || new Error('record-failed')); });
  rec.start(250);
  const t0 = performance.now() + 150;
  await new Promise(res => { const step = () => { const t = Math.max(0, (performance.now() - t0) / 1000); scene.draw(x, Math.min(t, scene.len)); onProgress?.(clamp(t / scene.len)); if (t >= scene.len + 0.25) res(); else requestAnimationFrame(step); }; step(); });
  rec.stop(); await done; stream.getTracks().forEach(tr => tr.stop()); try { ac?.close(); } catch {}
  const blob = new Blob(chunks, { type: fmt.type.split(';')[0] });
  return { blob, type: fmt.type, ext: fmt.ext, seconds: scene.len };
}
export async function shareClip({ blob, ext }) {
  const file = new File([blob], `couch-commotion.${ext}`, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Couch Commotion', text: `From our game night. ${SHOWN}` }); return 'shared'; }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000);
  return 'saved';
}
