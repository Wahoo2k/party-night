// Checks that the phone start and join screens fit one screen with no scrolling, at common phone sizes with the
// notch and home bar the iPhone app draws under. Needs the local server. Usage: node test/fit-shots.mjs "start.html?app=ios,play.html?app=ios" (saves to /tmp/shots).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = (await import('fs')).mkdirSync('/tmp/shots', { recursive: true }); const b0 = 0; await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
// [w,h,name,insetTop,insetBottom]: real app sizes (iPhone app draws under the notch; status bar hidden)
const sizes = [[375,667,'se',0,0],[390,844,'14',47,34],[393,852,'15',59,34],[360,740,'android',24,24],[430,932,'pro-max',59,34]];
for (const p of process.argv[2].split(',')) for (const [w,h,n,t,bt] of sizes) {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:2, isMobile:true, hasTouch:true,
    userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile CouchCommotionApp/1 PartyNightPhone' });
  await ctx.addInitScript(() => { window.ReactNativeWebView = { postMessage(){} }; });
  const pg = await ctx.newPage(); await pg.goto('http://localhost:8765/'+p);
  // Chrome has no notch: swap env(safe-area-inset-*) for the device's numbers in every stylesheet and inline style.
  await pg.evaluate(([t,bt]) => { const fix = css => css.replace(/env\(safe-area-inset-top(,[^)]*)?\)/g, t+'px').replace(/env\(safe-area-inset-bottom(,[^)]*)?\)/g, bt+'px');
    for (const st of document.querySelectorAll('style')) st.textContent = fix(st.textContent);
    return Promise.all([...document.querySelectorAll('link[rel=stylesheet]')].filter(l=>l.href.startsWith(location.origin)).map(async l => { const s=document.createElement('style'); s.textContent=fix(await (await fetch(l.href)).text()); l.replaceWith(s); })); }, [t,bt]);
  await pg.waitForTimeout(1200);
  const d = await pg.evaluate(() => [document.documentElement.scrollHeight, innerHeight]);
  console.log(p.padEnd(22), n.padEnd(8), d.join(' / '), d[0] > d[1] ? 'SCROLLS by ' + (d[0]-d[1]) : 'fits');
  await pg.screenshot({ path: `/tmp/shots/${p.replace(/\W/g,'_')}-${n}.png` }); await ctx.close();
}
await b.close();
