// No Copy / Look Up / Translate menu over a game (Tom, 26 Dec, Draw What I Say): nothing on a phone can be selected by
// a double tap, a drag or "select all", on the join page and in a game, while boxes you type in still work normally.
import { chromium, CHROME } from '../tools/pw.mjs';
import { ownEverything, listened, pickGame } from './_setup.mjs';
const base = process.env.BASE || 'http://localhost:8765/', errors = [], ok = (c, m) => { if (!c) errors.push(m); };
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await ownEverything(ctx);
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code'); const code = (await tv.textContent('.code')).trim();
const me = await ctx.newPage(), [W, H] = (process.env.PHONE || '390x780').split('x').map(Number);
await me.setViewportSize({ width: W, height: H }); me.on('pageerror', e => errors.push('phone ' + e.message));
const sel = () => me.evaluate(() => getSelection().toString().trim());
// Double-click and drag across every piece of text on the screen, then select all.
const tryAll = async where => {
  const boxes = await me.evaluate(() => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { if (!n.nodeValue.trim() || n.parentElement.closest('button,a,script,style,select,input,textarea,[onclick]')) continue; const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(); if (q.width > 8 && q.height > 8 && q.top > 0 && q.bottom < innerHeight) out.push([q.left, q.top, q.width, q.height, n.nodeValue.trim().slice(0, 30)]); }
    return out.slice(0, 12); });
  ok(boxes.length, where + ': no text found to try');
  for (const [x, y, w, h, t] of boxes) {
    await me.mouse.dblclick(x + w / 2, y + h / 2); ok(!await sel(), `${where}: double tap selected "${await sel()}" (${t})`);
    await me.mouse.move(x + 2, y + h / 2); await me.mouse.down(); await me.mouse.move(x + w, y + h + 60, { steps: 4 }); await me.mouse.up(); ok(!await sel(), `${where}: drag selected "${(await sel()).slice(0, 60)}"`);
  }
  await me.evaluate(() => { document.activeElement?.blur(); document.execCommand('selectAll'); }); ok(!await sel(), where + ': select all took text');
  return boxes.length;
};
await me.goto(base + 'play.html?local=1'); await me.waitForSelector('#code');
let n = await tryAll('join page');
await me.fill('#code', code); await me.click('#name'); await me.keyboard.type('Tom');
await me.keyboard.press('ControlOrMeta+a'); ok(await me.evaluate(() => { const i = document.querySelector('#name'); return i.selectionEnd - i.selectionStart; }) === 3, 'the name box no longer lets you select what you typed');
await me.keyboard.type('Tim'); ok(await me.inputValue('#name') === 'Tim', 'typing over the name failed');
await me.click('#join'); await me.waitForSelector("text=You're in");
for (let i = 0; i < 4; i++) await tv.click('[data-host=addbot]');
await pickGame(tv, 'describe'); await tv.click('[data-host=start]');
await me.waitForSelector('canvas', { timeout: 90000 }); await listened(me);
n += await tryAll('Draw What I Say');
if (process.env.SHOT) await me.screenshot({ path: process.env.SHOT });
console.log(errors.length ? 'FAIL\n' + errors.join('\n') : `ok noselect-e2e (${n} pieces of text tried)`); await b.close(); process.exit(errors.length ? 1 : 0);
