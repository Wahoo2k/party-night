// Couch Commotion website: the shared top bar and footer, plus the game catalog and pricing, all drawn from the
// same game list and pack list the app uses, so the site never falls out of date.
import { boxV } from '../js/boxv.js';
import { track, watchErrors, flags } from '../js/track.js';
import { HOLIDAY } from '../js/season.js';
import { FREE, COUNTED, ON_SALE as PACKS, OUT, LAUNCH_PACKS, PACKS as ALL_PACKS, PRICES, SELLING, IN_APP, MODES, LAB_GAMES, packOf as packOfAny, packState, saleDay } from '../js/packs.js';
// Games out today: the free ones and every pack that is out (on sale, or new and open with a Party Pass).
const LATER = ALL_PACKS.filter(p => !OUT.includes(p) && !p.lab), OUT_NOW = FREE.filter(COUNTED).length + OUT.reduce((n, p) => n + p.games.length, 0);
const LATER_WORD = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][LATER.length] || String(LATER.length);
// Games in packs that are not out yet are shown as coming later.
const packOf = id => { const p = packOfAny(id); return !p || p.id === 'free' || (p.id === 'anypack' && p.out) || OUT.some(x => x.id === p.id) ? p : { id: 'later', name: 'Coming later' }; };
const onDay = d => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

const page = document.body.dataset.page;
// A phone held in the hand is a controller, not the shared screen: its "Play free" goes to the page on getting the game
// onto a TV. Tablets and computers go straight to the game.
const PHONE = matchMedia('(pointer: coarse) and (max-width: 600px)').matches;
const PLAY = PHONE ? 'tv-setup.html' : '../tv.html';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + n.toFixed(2);

document.querySelector('#top').innerHTML = `<div class="wrapw">
  <a class="logo" href="./"><img src="../art/couch.svg" alt="" width="52" height="33">Couch <span>Commotion</span></a>
  <nav class="nav" aria-label="Site">${[['games.html', 'Games', 'games'], ['pricing.html', 'Pricing', 'pricing'], ['faq.html', 'Questions', 'faq'], ['account.html', 'Account', 'account']].map(([h, t, k]) => `<a href="${h}" ${page === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="btn small" href="${PLAY}">Play free</a></div>`;
document.querySelector('#foot').innerHTML = `<div class="wrapw">
  <span class="sp">© ${new Date().getFullYear()} Toolshed Apps LLC</span>
  <a href="games.html">Games</a><a href="pricing.html">Pricing</a><a href="faq.html">Questions</a><a href="tv-setup.html">On your TV</a><a href="far-away.html">Far-away family</a><a href="holiday.html">Holiday party</a><a href="compare.html">Compare</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a>
  <a href="mailto:support@toolshedapps.com">support@toolshedapps.com</a></div>`;

// The game list is the app's own module. It expects to run inside the game pages, so it is loaded on demand and a
// failure only costs the catalog, never the rest of the page.
async function games() {
  const { GAMES, SHELVES, FOR_TWO } = await import('../js/games/index.js');
  return { FOR_TWO, list: Object.entries(GAMES).filter(([id]) => !MODES[id] && !packOfAny(id)?.lab && !LAB_GAMES.includes(id)).map(([id, G]) => ({ id, ...G.meta, pack: packOf(id) })), SHELVES };   // a mode (Quick Night) is part of its game's card
}
const facts = g => `<span class="tag">${g.min === g.max ? g.min : `${g.min} to ${g.max}`} players</span>${g.mins ? `<span class="tag">About ${g.mins} min</span>` : ''}${g.mood ? `<span class="tag">${esc(g.mood)}</span>` : ''}${g.kids ? '<span class="tag">All ages</span>' : ''}${g.room ? '<span class="tag">Same room only</span>' : ''}`;
// A paid game that is out: every one has one free try (js/own.js), said wherever the site shows a price or a way to buy.
const tryable = g => SELLING && !!g.pack && g.pack.id !== 'free' && g.pack.id !== 'later';
const card = g => `<article class="game" data-id="${g.id}" data-pack="${g.pack?.id || ''}" tabindex="0" role="button" aria-label="${esc(g.name)}: watch it play">
  <span class="gshot"><img src="../art/thumb/${g.id}.jpg?v=${boxV(g.id)}" alt="" loading="lazy" decoding="async" width="400" height="300"><em>▶ Watch it play</em></span>
  <div class="gbody"><h3>${esc(g.name)}</h3><p>${esc(g.blurb)}</p>
  <div class="tags">${facts(g)}<span class="tag ${g.pack?.id === 'free' ? 'free' : 'inpack'}">${esc(g.pack?.name || '')}</span>${tryable(g) ? '<span class="tag try">Try free</span>' : ''}</div></div></article>`;

if (page === 'home') {
  const HEAD = ['funny', 'ducks', 'werewolf', 'bluff', 'sketch', 'trivia', 'whosaid', 'spin'];
  games().then(({ list }) => {
    document.querySelector('#count').textContent = OUT_NOW;
    document.querySelector('#headliners').innerHTML = HEAD.map(id => list.find(g => g.id === id)).filter(Boolean).map(card).join('');
    const name = id => list.find(g => g.id === id)?.name || id;
    document.querySelector('#homepacks').innerHTML = OUT.map(p => packCard(p, name)).join('');
    document.querySelectorAll('[data-p=laterword]').forEach(el => (el.textContent = LATER_WORD));
    document.querySelector('#homelater').closest('section').hidden = !LATER.length;
    document.querySelector('#homelater').innerHTML = LATER.map(p => `<div class="soon"><b>${esc(p.name)}</b><span>${esc(p.blurb)}</span></div>`).join('');
    document.querySelectorAll('[data-n=free]').forEach(el => (el.textContent = FREE.filter(COUNTED).length));
    document.querySelector('#homefree').textContent = FREE.filter(COUNTED).map(name).join(', ') + ', plus quick games and a Kids\' corner';
  }).catch(() => {});
}

if (page === 'games') {
  games().then(({ list, FOR_TWO }) => {
    // Out now first: the free games and the packs on sale. The packs still to come have their own filter.
    const groups = [['out', 'Out now'], ['free', 'Free'], ...OUT.map(p => [p.id, p.name.replace(' Pack', '')]), ['two', 'Two players'], ['later', 'Coming later'], ['all', 'All']];
    const bar = document.querySelector('#filters'), grid = document.querySelector('#grid');
    let on = new URLSearchParams(location.search).get('pack') || 'out';
    const draw = () => {
      bar.innerHTML = groups.map(([id, n]) => `<button aria-pressed="${on === id}" data-f="${id}">${esc(n)}</button>`).join('');
      const show = list.filter(g => on === 'all' || (on === 'two' ? FOR_TWO.includes(g.id) && g.pack && g.pack.id !== 'later' : on === 'out' ? g.pack && g.pack.id !== 'later' : g.pack?.id === on)).sort((a, b) => on === 'free' ? FREE.indexOf(a.id) - FREE.indexOf(b.id) : a.name.localeCompare(b.name));   // free games: our best first
      grid.innerHTML = show.map(card).join('');
      // The site counts full games ("24 party games"); the quick games and the Kids' corner are said beside that number.
      const full = show.filter(g => COUNTED(g.id)).length, extra = show.length - full;
      document.querySelector('#shown').textContent = `${full} game${full === 1 ? '' : 's'}${extra ? ` + ${extra} quick and kids' games` : ''}`;
    };
    bar.addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (f) { on = f.dataset.f; draw(); } });
    draw();
  }).catch(() => { document.querySelector('#grid').innerHTML = '<p class="note">The game list could not load. Try a refresh.</p>'; });
}

// A pack as a card: its name, what kind of night it is for, all six covers and the game names.
// A pack in its Party Pass window says so and when it goes on sale.
const packCard = (p, name, later) => { p = { ...p, games: p.games.filter(id => !LAB_GAMES.includes(id)) }; const pass = !later && packState(p) === 'pass'; return `<div class="pack ${later ? 'later' : ''}"><div><h3>${esc(p.name)}${later ? ' <span class="tag">Coming later</span>' : pass ? ' <span class="tag inpack">New with the Party Pass</span>' : ''}</h3><p class="lead" style="font-size:16px">${esc(p.blurb)}</p></div>
  <div class="thumbs six">${p.games.map(id => `<img src="../art/thumb/${id}.jpg?v=${boxV(id)}" alt="" loading="lazy" decoding="async">`).join('')}</div>
  <ul>${p.games.map(id => `<li>${esc(name(id))}</li>`).join('')}</ul>
  ${later ? '' : pass ? `<div class="cta"><span class="fine">Yours now with a Party Pass. On sale as a pack from ${onDay(saleDay(p))}.</span><a class="btn ghost small" href="games.html?pack=${p.id}">See the ${p.games.length} games</a></div>` : `<div class="cta"><b class="price" style="font-size:30px">${money(PRICES.pack)}</b><a class="btn ghost small" href="games.html?pack=${p.id}">See the ${p.games.length} games</a></div><p class="trynote">Try each game free first</p>`}</div>`; };

if (page === 'pricing') {
  const total = LAUNCH_PACKS.length * PRICES.pack, bundleCount = FREE.filter(COUNTED).length + LAUNCH_PACKS.reduce((n, p) => n + p.games.length, 0);   // the bundle is the launch packs
  const best = document.querySelector('.plan.best'); if (best) best.hidden = total <= PRICES.bundle;   // a bundle that saves nothing is not offered (the page starts with it hidden, so nothing flashes)
  for (const [k, v] of Object.entries({ pack: money(PRICES.pack), bundle: money(PRICES.bundle), night: money(PRICES.passNight), year: money(PRICES.passYear), yearfirst: money(PRICES.passYearFirst), save: money(total - PRICES.bundle), sep: money(total), packs: PACKS.length, launch: LAUNCH_PACKS.length, bundlecount: bundleCount, laterword: LATER_WORD, free: FREE.filter(COUNTED).length }))
    document.querySelectorAll(`[data-p=${k}]`).forEach(el => (el.textContent = v));
  games().then(({ list }) => {
    const name = id => list.find(g => g.id === id)?.name || id;
    document.querySelectorAll('[data-p=count]').forEach(el => (el.textContent = OUT_NOW));
    const later = document.querySelector('#later'); if (later) { later.innerHTML = LATER.map(p => packCard(p, name, true)).join(''); later.closest('section').hidden = !LATER.length; }
    document.querySelector('#freelist').textContent = FREE.filter(COUNTED).map(name).join(', ') + ', plus quick games and a Kids\' corner';
    document.querySelector('#packs').innerHTML = OUT.map(p => packCard(p, name)).join('');
  }).catch(() => {});
}

// Watch a game play: the real game, run by bots, in a frame. Opened from any game card; the frame is removed on close
// so nothing keeps running in the background.
const demoUrl = id => `../tv.html?local=1&demo=${encodeURIComponent(id)}`;
// Games with a finished video (22 Dec, Tom): it opens first, with sound, and the live game is one press away. Made by
// tools/gamevideo; raise a game's number when its video is replaced, so nobody is shown the old one.
const VIDEO = { fib: 1, rps: 1, quick: 1, sound: 1, clock: 1, story: 1, copycat: 1, potato: 1, bluff: 2, hunt: 1, ducks: 1, sketch: 1, memory: 1, trivia: 1, grid: 1, bowl: 1, funny: 1, faker: 1, freeze: 1, charades: 1, dash: 1, straight: 2, crowd: 1, control: 1, shade: 2, whosaid: 1, bracket: 2, spin: 1, werewolf: 1, auction: 1, pindrop: 1 };
// The videos come from the media bucket, like the recordings (js/media.js): together they are too big for the site's
// package. .github/workflows/media.yml copies them there; tools/site-exclude.txt leaves them out here.
const VSRC = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'media/gamevids/' : 'https://media.couchcommotion.com/site/media/gamevids/';
const liveHtml = g => `<iframe src="${demoUrl(g.id)}" title="${esc(g.name)} playing" loading="eager" tabindex="-1"></iframe><span class="live">Playing live</span>`;
const videoHtml = g => `<video controls playsinline preload="auto" poster="media/games/${g.id}.jpg?v=${VIDEO[g.id]}" src="${VSRC}${g.id}.mp4?v=${VIDEO[g.id]}" aria-label="${esc(g.name)}: one round, explained"></video>`;
let dlg = null;
async function watch(id) {
  const { list } = await games(), g = list.find(x => x.id === id);
  if (!g) return;
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.className = 'watch'; document.body.append(dlg);
    dlg.addEventListener('close', () => { dlg.querySelector('video')?.pause(); dlg.innerHTML = ''; });   // a video taken off the page keeps talking unless it is paused
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  }
  dlg.innerHTML = `<div class="winner"><button class="wclose" data-close aria-label="Close">×</button>
    <div class="wshow"><div class="screen">${VIDEO[id] ? videoHtml(g) : liveHtml(g)}</div>${VIDEO[id] ? '<button class="btn ghost wswap">Watch it play live</button>' : ''}</div>
    <div class="wtext"><p class="kick">${esc(g.pack?.name || '')}</p><h2>${esc(g.name)}</h2><p class="lead">${esc(g.blurb)}</p>
      <div class="tags">${facts(g)}${g.best ? `<span class="tag">Best with ${esc(g.best)}</span>` : ''}</div>
      ${g.how ? `<ol class="how">${g.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol>` : ''}
      ${tryable(g) ? '<p class="trynote">Your first full game is free. No account and no card.</p>' : ''}
      <div class="cta"><a class="btn" href="${PLAY}">${tryable(g) ? 'Try it free' : g.pack?.id === 'free' ? 'Play free' : 'Play the free games'}</a><button class="btn ghost" data-close>Close</button></div></div></div>`;
  if (!dlg.open) dlg.showModal();
  if (!VIDEO[id]) return;
  // Some browsers refuse sound without another press: the picture and its play button are there then.
  // A network that can't reach the bucket gets the live game instead of an empty player.
  const start = () => { const v = dlg.querySelector('video'); if (!v) return; v.onerror = () => { if (!v.isConnected) return; const b = dlg.querySelector('.wswap'); dlg.querySelector('.screen').innerHTML = liveHtml(g); b?.remove(); }; v.play()?.catch(() => {}); };
  start();
  dlg.querySelector('.wswap').onclick = e => { const scr = dlg.querySelector('.screen'), v = scr.querySelector('video'); v?.pause(); scr.innerHTML = v ? liveHtml(g) : videoHtml(g); e.target.textContent = v ? 'Watch the video' : 'Watch it play live'; if (!v) start(); };
}
document.addEventListener('click', e => { const c = e.target.closest('.game[data-id]'); if (c) watch(c.dataset.id); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.game[data-id]')) { e.preventDefault(); watch(e.target.dataset.id); } });

// Home page: one game playing by itself, with a few to switch between. It starts when scrolled into view.
const live = document.querySelector('#live');
if (live) {
  const PICK = ['funny', 'ducks', 'bluff', 'sketch', 'trivia', 'werewolf'];
  games().then(({ list }) => {
    const tabs = live.querySelector('.livetabs'), frame = live.querySelector('.screen');
    const show = id => { frame.querySelector('iframe')?.remove(); frame.insertAdjacentHTML('afterbegin', `<iframe src="${demoUrl(id)}" title="A game playing" tabindex="-1"></iframe>`); tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); };
    tabs.innerHTML = PICK.map(id => list.find(g => g.id === id)).filter(Boolean).map(g => `<button data-id="${g.id}" aria-pressed="false">${esc(g.name)}</button>`).join('');
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) show(b.dataset.id); });
    new IntersectionObserver((en, io) => { if (en.some(x => x.isIntersecting)) { io.disconnect(); show(PICK[0]); } }, { rootMargin: '200px' }).observe(live);
  }).catch(() => live.remove());
}

// The pages about an occasion (far-away play, the holidays, the comparison) show the same live numbers as the rest.
if (['faraway', 'holiday', 'compare'].includes(page)) {
  document.querySelectorAll('[data-n=free]').forEach(el => (el.textContent = FREE.filter(COUNTED).length));
  document.querySelectorAll('[data-n=count]').forEach(el => (el.textContent = OUT_NOW));
  for (const [k, v] of Object.entries({ pack: money(PRICES.pack), bundle: money(PRICES.bundle), night: money(PRICES.passNight), year: money(PRICES.passYear), yearfirst: money(PRICES.passYearFirst) }))
    document.querySelectorAll(`[data-pr=${k}]`).forEach(el => (el.textContent = v));
}
// A line that only belongs in the holiday season (js/season.js: 1 December to 2 January).
document.querySelectorAll('[data-season]').forEach(el => (el.hidden = !HOLIDAY));

// One switch (SELLING in js/packs.js) opens the shop everywhere: "Coming soon" buttons become links to the account
// page, and anything marked data-shop="open" or "closed" is shown to match.
if (IN_APP && page === 'pricing') location.replace('./');   // nothing to buy inside a store app, so no pricing page
if (IN_APP) { document.body.classList.add('applink'); window.partyBack = () => { history.back(); return true; }; }   // the app's Back button returns to the game   // inside a store app: nothing for sale, no way to the shop
document.querySelectorAll('[data-shop]').forEach(el => (el.hidden = (el.dataset.shop === 'open') !== SELLING));
if (SELLING) document.querySelectorAll('a[data-buy]').forEach(a => { a.textContent = a.dataset.buy; a.removeAttribute('aria-disabled'); a.href = 'account.html'; });

if (PHONE) document.querySelectorAll('a[href="../tv.html"]').forEach(a => (a.href = 'tv-setup.html'));
if (page === 'tvsetup') {
  document.querySelector('.onphone').hidden = !PHONE;
  document.querySelector('.oncomputer').hidden = PHONE;
  document.querySelector('#sharelink')?.addEventListener('click', async e => {
    const url = 'https://couchcommotion.com', b = e.currentTarget;
    try { if (navigator.share) await navigator.share({ title: 'Couch Commotion', text: 'Party games for the TV. Open this on the big screen:', url }); else { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } } catch {}
  });
}

// Counts for the admin page (js/track.js): a page was seen, and which of the main buttons were pressed. No names.
{
  const from = new URLSearchParams(location.search).get('from');
  if (page !== 'admin') track('view', { page, d: from ? { from: from.slice(0, 20) } : undefined });
  watchErrors('site:' + page);
  document.addEventListener('click', e => {
    const a = e.target.closest('a, button'); if (!a) return;
    const href = a.getAttribute('href') || '';
    const label = a.dataset.buy ? 'buy:' + a.dataset.buy : /tv\.html/.test(href) ? 'play' : /pricing\.html/.test(href) ? 'pricing' : /account\.html/.test(href) ? 'account' : /games\.html/.test(href) ? 'games' : /faq\.html/.test(href) ? 'questions' : /tv-setup\.html/.test(href) ? 'tvsetup' : /far-away\.html/.test(href) ? 'faraway' : /holiday\.html/.test(href) ? 'holiday' : /compare\.html/.test(href) ? 'compare' : a.dataset.id ? 'demo:' + a.dataset.id : '';
    if (label) track('click', { page, label: label.slice(0, 60) });
  });
  // A message set on the admin page shows as a strip under the top bar.
  const strip = f => { let el = document.querySelector('#sitebanner'); if (!f.banner) { el?.remove(); return; } if (!el) { el = document.createElement('p'); el.id = 'sitebanner'; el.style.cssText = 'margin:0;padding:10px 16px;text-align:center;background:#ffcf6b;color:#14123a;font:700 15px/1.35 Outfit,sans-serif'; document.querySelector('#top').after(el); } el.textContent = f.banner; };
  strip(flags(() => strip(flags())));
}
