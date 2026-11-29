// Turns a shareable moment (js/moments.js) into a picture on the phone: brand colors, the funny bit, and where to
// find the game. Loaded only when someone taps "Share this", so it costs nothing until then.
const W = 1080, H = 1350, NAVY = '#14123A', CORAL = '#FF5A4E', MUSTARD = '#FFC83D', MINT = '#2ED3B7', POP = '#FFF4E0';
export const LINK = 'https://couchcommotion.com/site/?from=share', SHOWN = 'couchcommotion.com';
const INK = ['#fffdf6', '#1d1f2e', '#e2473b', '#f2a81d', '#3fa34d', '#2f6fd8', '#8a4fd1', '#8b5a2b'], PEN = [3, 7, 16];   // Sketch Telephone's pens
export const F = (w, px) => `${w} ${px}px Rubik, Outfit, system-ui, sans-serif`;
export const T = (w, px) => `${w} ${px}px Outfit, system-ui, sans-serif`;

export function wrap(x, text, max, maxLines) {
  const words = String(text).split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines.length = maxLines; let l = lines[maxLines - 1]; while (l.length > 2 && x.measureText(l + '…').width > max) l = l.slice(0, -1); lines[maxLines - 1] = l.trimEnd() + '…'; }
  return lines;
}
// The biggest size (from `from` down to `to`) at which the text fits in `lines` lines.
export function fitText(x, text, weight, from, to, max, lines, font = F) { for (let px = from; px >= to; px -= 4) { x.font = font(weight, px); const l = wrap(x, text, max, 99); if (l.length <= lines) return { px, lines: l }; } x.font = font(weight, to); return { px: to, lines: wrap(x, text, max, lines) }; }
const fit1 = (x, t, max) => { t = String(t); while (t.length > 3 && x.measureText(t).width > max) t = t.slice(0, -2).trimEnd() + '…'; return t; };
const img = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
function qrCells(text) { try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); return { n, on: (r, c) => q.isDark(r, c) }; } catch { return null; } }
const needQr = () => (window.qrcode ? Promise.resolve() : new Promise(res => { const s = document.createElement('script'); s.src = 'js/vendor/qrcode.js'; s.onload = s.onerror = () => res(); document.head.append(s); }));

function sketch(x, strokes, bx, by, size) {
  x.save(); x.beginPath(); x.roundRect(bx, by, size, size, 18); x.fillStyle = INK[0]; x.fill(); x.clip();
  const k = size / 256; x.lineCap = 'round'; x.lineJoin = 'round';
  for (const st of strokes || []) { const p = st.p || []; if (p.length < 2) continue; x.strokeStyle = INK[st.c] || INK[1]; x.lineWidth = (PEN[st.w] || 7) * k; x.beginPath(); x.moveTo(bx + p[0] * k, by + p[1] * k); for (let i = 2; i < p.length; i += 2) x.lineTo(bx + p[i] * k, by + p[i + 1] * k); if (p.length === 2) x.lineTo(bx + p[0] * k + 0.1, by + p[1] * k); x.stroke(); }
  x.restore();
}

// names: false leaves every player's name off the picture.
export async function drawCard(m, { names = true } = {}) {
  await Promise.all([needQr(), document.fonts?.load?.('900 60px Rubik').catch(() => {}), document.fonts?.load?.('700 40px Outfit').catch(() => {})]);
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d');
  x.fillStyle = NAVY; x.fillRect(0, 0, W, H);
  x.globalAlpha = 0.5; [[90, 170, 26, CORAL], [980, 250, 18, MINT], [1010, 1010, 30, MUSTARD], [70, 1060, 16, MINT], [930, 120, 10, MUSTARD], [150, 930, 12, CORAL]].forEach(([cx, cy, r, col]) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }); x.globalAlpha = 1;
  // header: the name, and which game this came from
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.font = F(900, 50); const a = 'COUCH ', b = 'COMMOTION', wa = x.measureText(a).width, wb = x.measureText(b).width, x0 = (W - wa - wb) / 2;
  x.textAlign = 'left'; x.fillStyle = POP; x.fillText(a, x0, 104); x.fillStyle = MUSTARD; x.fillText(b, x0 + wa, 104); x.textAlign = 'center';
  x.font = T(700, 32); const gw = x.measureText(m.game).width + 56; x.fillStyle = '#2A2766'; x.beginPath(); x.roundRect((W - gw) / 2, 132, gw, 56, 28); x.fill(); x.fillStyle = '#D9D4F5'; x.fillText(m.game, W / 2, 171);
  const top = 230, bottom = H - 250, mid = (top + bottom) / 2;
  const byLine = n => (names && n ? n : '');

  if (m.kind === 'quote') {
    x.fillStyle = POP; x.beginPath(); x.roundRect(80, top, W - 160, 210, 30); x.fill();
    x.fillStyle = NAVY; const q = fitText(x, m.ask, 800, 52, 32, W - 260, 3, T); x.font = T(800, q.px); q.lines.forEach((l, i) => x.fillText(l, W / 2, top + 105 - (q.lines.length - 1) * q.px * 0.6 + i * q.px * 1.2 + q.px * 0.35));
    const y0 = top + 250, room = bottom - y0 - 110;
    x.fillStyle = MUSTARD; const t = fitText(x, `“${m.text}”`, 900, 120, 52, W - 180, Math.max(2, Math.floor(room / 130))); x.font = F(900, t.px);
    const th = t.lines.length * t.px * 1.12, ty = y0 + (room - th) / 2 + t.px * 0.85; t.lines.forEach((l, i) => x.fillText(l, W / 2, ty + i * t.px * 1.12));
    x.fillStyle = POP; x.font = T(700, 40); x.fillText([byLine(m.by), m.foot].filter(Boolean).join('  ·  '), W / 2, bottom - 30);
  } else if (m.kind === 'caption') {
    const pic = await img(m.pic), ph = 560, pw = W - 200;
    x.save(); x.beginPath(); x.roundRect(100, top, pw, ph, 28); x.clip(); x.fillStyle = '#2A2766'; x.fillRect(100, top, pw, ph);
    if (pic) { const k = Math.max(pw / pic.width, ph / pic.height), dw = pic.width * k, dh = pic.height * k; x.drawImage(pic, 100 + (pw - dw) / 2, top + (ph - dh) / 2, dw, dh); } x.restore();
    const y0 = top + ph + 30, room = bottom - y0 - 70;
    x.fillStyle = POP; const t = fitText(x, `“${m.text}”`, 900, 76, 40, W - 180, Math.max(2, Math.floor(room / 86))); x.font = F(900, t.px);
    const th = t.lines.length * t.px * 1.12, ty = y0 + (room - th) / 2 + t.px * 0.85; t.lines.forEach((l, i) => x.fillText(l, W / 2, ty + i * t.px * 1.12));
    if (byLine(m.by)) { x.fillStyle = MUSTARD; x.font = T(700, 38); x.fillText(byLine(m.by), W / 2, bottom - 20); }
  } else if (m.kind === 'chain') {
    x.fillStyle = POP; const t = fitText(x, m.title, 900, 56, 36, W - 160, 2); x.font = F(900, t.px); t.lines.forEach((l, i) => x.fillText(l, W / 2, top + 50 + i * t.px * 1.1));
    const n = m.steps.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), y0 = top + 60 + t.lines.length * t.px * 1.1, gap = 24, cw = (W - 160 - gap * (cols - 1)) / cols, ch = Math.min(cw + 54, (bottom - y0 - gap * (rows - 1)) / rows), box = Math.min(cw, ch - 54);
    m.steps.forEach((s, i) => {
      const cx = 80 + (i % cols) * (cw + gap) + (cw - box) / 2, cy = y0 + Math.floor(i / cols) * (ch + gap);
      if (s.draw) sketch(x, s.draw, cx, cy, box);
      else { x.fillStyle = '#2A2766'; x.beginPath(); x.roundRect(cx, cy, box, box, 18); x.fill(); x.fillStyle = POP; const w = fitText(x, s.text, 800, 44, 24, box - 40, 5, T); x.font = T(800, w.px); const hh = w.lines.length * w.px * 1.15; w.lines.forEach((l, k) => x.fillText(l, cx + box / 2, cy + box / 2 - hh / 2 + w.px * 0.85 + k * w.px * 1.15)); }
      x.fillStyle = MUSTARD; x.beginPath(); x.arc(cx + 26, cy + 26, 22, 0, 7); x.fill(); x.fillStyle = NAVY; x.font = F(900, 26); x.fillText(String(i + 1), cx + 26, cy + 35);
      if (byLine(s.by)) { x.fillStyle = '#B9B3E6'; x.font = T(600, 28); x.fillText(fit1(x, s.by, box), cx + box / 2, cy + box + 36); }
    });
  } else {   // list: awards, a build
    let y = top + 40;
    const title = names || !m.who ? m.title : m.who.reduce((t, w) => t.split(w + "'s ").join('A ').split(w).join('Someone'), m.title);
    x.fillStyle = POP; const t = fitText(x, title, 900, 76, 44, W - 160, 2); x.font = F(900, t.px); t.lines.forEach((l, i) => x.fillText(l, W / 2, y + t.px * 0.8 + i * t.px * 1.1)); y += t.lines.length * t.px * 1.1 + 24;
    if (m.sub) { x.fillStyle = '#B9B3E6'; x.font = T(600, 32); wrap(x, m.sub, W - 200, 2).forEach(l => { x.fillText(l, W / 2, y + 30); y += 42; }); y += 16; }
    const rh = Math.min(150, (bottom - y - (m.foot ? 100 : 10)) / m.rows.length - 14);
    y += Math.max(0, (bottom - y - (m.foot ? 100 : 10) - m.rows.length * (rh + 14)) / 2);   // a short list sits in the middle, not at the top
    m.rows.forEach(([left, right, note, tone]) => {
      x.fillStyle = tone === 'bad' ? '#4A1420' : '#1B1850'; x.beginPath(); x.roundRect(80, y, W - 160, rh, 22); x.fill();
      const r = !names && m.who?.includes(right) ? '' : right;
      x.textAlign = 'right'; x.fillStyle = tone === 'bad' ? '#FF8377' : MUSTARD; x.font = F(900, 38); const rw = r ? x.measureText(r).width : 0; if (r) x.fillText(r, W - 110, y + (note ? rh * 0.45 : rh / 2 + 13));
      x.textAlign = 'left'; x.fillStyle = POP; x.font = T(800, 38); x.fillText(fit1(x, left, W - 240 - rw), 110, y + (note ? rh * 0.45 : rh / 2 + 13));
      if (note) { x.fillStyle = '#B9B3E6'; x.font = T(500, 28); x.fillText(fit1(x, note, W - 220), 110, y + rh * 0.8); }
      x.textAlign = 'center'; y += rh + 14;
    });
    if (m.foot) { x.fillStyle = MUSTARD; x.font = F(900, 64); x.fillText(m.foot, W / 2, bottom - 20); }
  }

  // footer: where to get it
  x.fillStyle = CORAL; x.beginPath(); x.roundRect(60, H - 220, W - 120, 170, 34); x.fill();
  const q = qrCells(LINK), qs = 130, qx = 86, qy = H - 200;
  if (q) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(qx - 8, qy - 8, qs + 16, qs + 16, 14); x.fill(); x.fillStyle = NAVY; const k = qs / q.n; for (let r = 0; r < q.n; r++) for (let cc = 0; cc < q.n; cc++) if (q.on(r, cc)) x.fillRect(qx + cc * k, qy + r * k, k + 0.4, k + 0.4); }
  x.textAlign = 'left'; const tx = q ? qx + qs + 36 : 110;
  x.fillStyle = '#2A0906'; x.font = T(700, 34); x.fillText('Party games for your TV. Phones are the controllers.', tx, H - 150, W - tx - 90);
  x.fillStyle = '#fff'; x.font = F(900, 58); x.fillText(SHOWN, tx, H - 86);
  return c;
}

export async function shareCard(canvas) {
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png')), file = new File([blob], 'couch-commotion.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Couch Commotion', text: `From our game night. ${SHOWN}` }); return 'shared'; }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'couch-commotion.png' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'saved';
}
