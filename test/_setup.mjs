// Shared setup for the browser tests (5 Dec 2026).
// ownEverything(ctx): the TV behaves like one linked to an admin account with a pass: the held-back packs are on the
// launcher and nothing locks after its free try. Needed by any test that starts a game from a held pack. The server
// call that would correct it is blocked, so the test is the same with or without a network.
export async function ownEverything(ctx) {
  await ctx.addInitScript(() => { try { localStorage.setItem('pg-own', JSON.stringify({ linked: true, admin: true, packs: [], pass: true, screen: false, at: Date.now() })); } catch { /* about:blank */ } });
  await ctx.route(/\/functions\/v1\/party(-code)?$/, r => r.abort());
}
// freshCustomer(ctx): a screen nobody has linked, with the server out of reach: free games open, paid games on their
// free try. This is what a new customer's TV looks like.
export async function freshCustomer(ctx) { await ctx.route(/\/functions\/v1\/party(-code)?$/, r => r.abort()); }
// setOption(tv, id, value): on the join screen of the chosen game, press the game's option button until it shows the
// value wanted (Bingo's Cards, Top Floor's Mode, Trivia's Questions…).
export async function setOption(tv, id, value) {
  const cur = () => tv.evaluate(o => { const h = JSON.parse(localStorage.getItem('pg-host')); return h.opts?.[h.gameId]?.[o] ?? null; }, id);
  for (let i = 0; i < 8 && (await cur()) !== value; i++) { await tv.click(`[data-host="opt:${id}"]`); await tv.waitForTimeout(150); }
  if ((await cur()) !== value) throw new Error(`option ${id} would not go to ${value}`);
}
// listened(page): wait until the host has finished explaining. While he talks (the first screen of a game, up to 25 s)
// phones show "Listen to the host…" and keep their answer buttons hidden.
export async function listened(page, ms = 40000) {
  const t0 = Date.now(); await page.waitForTimeout(600);
  while (Date.now() - t0 < ms && await page.$('.listenbar')) await page.waitForTimeout(250);
}
// pickGame(tv, id): choose a game on the launcher. A mode that lives inside another game's card (Werewolf's Quick
// Night, id "midnight") is reached through that card's switch on the join screen.
const MODE_OF = { midnight: 'werewolf' };
export async function pickGame(tv, id) {
  const card = MODE_OF[id] || id;
  await tv.waitForSelector(`.gcard[data-game=${card}]`, { state: 'attached', timeout: 15000 });
  await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`).click(), card); await tv.waitForTimeout(400);
  if (MODE_OF[id]) { await tv.click(`[data-host="mode:${id}"]`); await tv.waitForTimeout(300); }
}
