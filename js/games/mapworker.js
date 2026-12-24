// Paints Map Dart's map for the TV on a thread of its own and hands back a finished picture (24 Dec). The map is 700 KB
// of outlines. As a drawing in the page the onn box painted it all again whenever anything moved or resized it, which
// froze the whole screen for up to a second. A picture is painted once and only moved after that.
import * as MAP from './worldmap.js';

const P = {}, path = k => P[k] ||= new Path2D(MAP[k] || '');
// m: { id, W, H, box: [x, y, w, h] in map units, K, wrap, grid, px, look }. px: picture pixels in one screen pixel, so
// the lines keep their weight whatever the zoom.
self.onmessage = ({ data: m }) => {
  const c = new OffscreenCanvas(m.W, m.H), g = c.getContext('2d', { willReadFrequently: true }), L = m.look;   // drawn here, not by the graphics chip the screen needs
  const sx = m.W / m.box[2], sy = m.H / m.box[3];
  g.fillStyle = L.sea; g.fillRect(0, 0, m.W, m.H); g.lineJoin = 'round';
  const draw = (p, dx, fill, stroke, w, dash = []) => {
    g.setTransform(sx * m.K, 0, 0, sy, (dx * m.K - m.box[0]) * sx, -m.box[1] * sy);
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (stroke) { const u = m.px / Math.sqrt(sx * m.K * sy); g.strokeStyle = stroke; g.lineWidth = w * u; g.setLineDash(dash.map(d => d * u)); g.stroke(p); }
  };
  if (m.grid) draw(new Path2D(m.grid), 0, '', L.grid, 1.2);
  for (const dx of m.wrap ? [-1000, 1000, 0] : [0]) {
    g.lineCap = 'butt'; draw(path('LAND'), dx, L.land, L.edge, .5);
    g.lineCap = 'round'; draw(path('RIVERS'), dx, '', L.river, L.riverW); g.lineCap = 'butt';
    draw(path('STATES'), dx, '', L.state, L.stateW, L.dash);
    draw(path('LAKES'), dx, L.water, L.edge, .4);
    draw(path('BORDERS'), dx, '', L.border, L.borderW);
  }
  const pic = c.transferToImageBitmap(); self.postMessage({ id: m.id, pic }, [pic]);
};
