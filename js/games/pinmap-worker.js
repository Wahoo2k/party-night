// Draws Map Dart's map pictures away from the page, so pinching never waits for one (js/games/pinmap.js asks for them).
import * as MAP from './worldmap.js';
import { shapes, paintMap } from './pinmap.js';
const geo = shapes(MAP); let cv = null;
onmessage = e => {
  const { id, job } = e.data;
  try { if (!cv) cv = new OffscreenCanvas(job.w, job.h); if (cv.width !== job.w) cv.width = job.w; if (cv.height !== job.h) cv.height = job.h; paintMap(cv.getContext('2d', { alpha: false }), geo, job); const bmp = cv.transferToImageBitmap(); postMessage({ id, bmp }, [bmp]); }
  catch { postMessage({ id, bmp: null }); }
};
