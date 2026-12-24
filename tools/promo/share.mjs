// Draws site/shots/share.jpg, the picture a shared link shows, from the front page's own screens (share.html).
// Usage, from the repo root with the local server running: node tools/promo/share.mjs
import { chromium, CHROME } from '../pw.mjs';
import { fonts } from './fontroute.mjs';
const b = await chromium.launch({ executablePath: CHROME }), ctx = await b.newContext({ viewport: { width: 1200, height: 630 } }); await fonts(ctx);
const p = await ctx.newPage(); await p.goto('http://localhost:8765/tools/promo/share.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'site/shots/share.jpg', type: 'jpeg', quality: 86 }); await b.close();
