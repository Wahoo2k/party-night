// The admin page: customers, sales, what gets played, devices, site traffic, problems, gift codes, and the switches
// (turn a game off, show a message). Only emails in the server's admin list get any data; everyone else sees a
// sign-in box and then "Not allowed".
import { SUPABASE_URL, SUPABASE_KEY } from '../js/config.js';
import { INFO } from '../js/games/list.js';
import { PACKS as ALL_PACKS, FREE } from '../js/packs.js';
import { isTeam, markTeam } from '../js/track.js';

const TFLAGS = SUPABASE_URL + '/functions/v1/party-testflags';
const OPS = SUPABASE_URL + '/functions/v1/party-ops', FN = SUPABASE_URL + '/functions/v1/party';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storageKey: 'party-night-account' } });
const box = document.querySelector('#adm'), title = document.querySelector('#admtitle');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = c => '$' + (c / 100).toFixed(2);
const gname = id => (INFO[id] ? INFO[id][0] : id || '?');
const packOfGame = id => (FREE.includes(id) ? 'Free' : ALL_PACKS.find(p => p.games.includes(id))?.name || 'Extra');
const ITEM = { gamenight: 'Game Night', family: 'Family Night', bignight: 'Big Night In', bundle: 'Launch bundle', everything: 'Every pack', pass_night: 'Weekend pass', pass_year: 'Party Pass (year)', pass_gift: 'Gift pass', pass_month: 'Party Pass (month)' };
const iname = id => ITEM[id] || ALL_PACKS.find(p => p.id === id)?.name || id;
// Fire TV model codes we know for sure; anything else shows its code as sent.
const BOX = { AFTM: 'Fire TV Stick (1st gen)', AFTT: 'Fire TV Stick (2nd gen)', AFTMM: 'Fire TV Stick 4K', AFTSSS: 'Fire TV Stick (3rd gen)', AFTSS: 'Fire TV Stick Lite' };
const boxName = m => (BOX[m] ? `${BOX[m]} <span class="dim">${m}</span>` : esc(m));
const when = t => (t ? new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const dayOf = t => (t ? new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '');
const pct = (a, b) => (b ? Math.round((100 * a) / b) + '%' : '–');
const DEV = { tv: 'TV', phone: 'Phone', tablet: 'Tablet', computer: 'Computer' }, APP = { 'ios-app': 'iPhone app', 'android-app': 'Android / TV app', browser: 'Browser' };

async function call(url, action, extra = {}) {
  const { data } = await sb.auth.getSession();
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: 'Bearer ' + (data.session?.access_token || SUPABASE_KEY) }, body: JSON.stringify({ action, ...extra }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong. Try again.'), { status: r.status });
  return j;
}
let msg = '';
const say = (t, bad) => { msg = t ? `<p class="note ${bad ? 'bad' : ''}" role="status">${esc(t)}</p>` : ''; };
const here = location.origin + location.pathname;

function signedOut(sentTo) {
  title.textContent = 'Sign in';
  box.innerHTML = `${msg}<form class="card" id="f1" style="max-width:520px"><label for="em">Admin email</label>
      <input id="em" type="email" autocomplete="email" required placeholder="tom@toolshedapps.com" value="${esc(sentTo || '')}">
      <button class="btn" type="submit">${sentTo ? 'Send it again' : 'Email me a sign-in code'}</button></form>
    ${sentTo ? `<form class="card" id="f2" style="max-width:520px"><label for="cd">Type the code sent to ${esc(sentTo)}</label>
      <input id="cd" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Code from the email" required>
      <button class="btn ghost" type="submit">Sign in</button></form>` : ''}`;
  box.querySelector('#f1').onsubmit = async e => {
    e.preventDefault(); const email = box.querySelector('#em').value.trim();
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: here } });
    say(error ? error.message : '', !!error); signedOut(error ? '' : email);
  };
  const f2 = box.querySelector('#f2');
  if (f2) f2.onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.verifyOtp({ email: sentTo, token: box.querySelector('#cd').value.trim(), type: 'email' }); if (error) { say('That code did not work.', true); signedOut(sentTo); } };
}

// Whose counts to show: customers (default), our own testing ("team"), or everyone. This browser is marked as team the
// first time an admin opens this page; the button under the switch changes that.
const WHO = { customers: 'Customers only', team: 'Us (testing)', all: 'Everyone' };
let who = (() => { try { return localStorage.getItem('cc-admin-who') || 'customers'; } catch { return 'customers'; } })();
const teamSet = () => { try { return localStorage.getItem('cc-team') !== null; } catch { return true; } };
let days = 30, find = '', data = null;
const table = (heads, rows, empty = 'Nothing yet.') => (rows.length ? `<div class="tw"><table class="t"><thead><tr>${heads.map(h => `<th class="${h[1] || ''}">${esc(h[0])}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${heads[i][1] || ''}">${c ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="note">${esc(empty)}</p>`);
const tile = (n, label, cls = '') => `<div class="tile"><b class="${cls}">${n}</b><span>${esc(label)}</span></div>`;

async function load() {
  title.textContent = 'Admin';
  if (!data) box.innerHTML = '<p class="note">Loading…</p>';
  try { data = await call(OPS, 'overview', { days, who }); if (!teamSet()) markTeam(); }
  catch (e) {
    title.textContent = e.status === 403 ? 'Not allowed' : 'Admin';
    box.innerHTML = `<p class="note bad">${esc(e.status === 403 ? 'This email is not on the admin list.' : e.message)}</p><p><button class="btn ghost" id="out">Sign out</button></p>`;
    box.querySelector('#out').onclick = () => sb.auth.signOut(); return;
  }
  draw();
}

function draw() {
  const d = data, num = x => Number(x) || 0;
  // ---- funnel
  const dk = r => String(r.day).slice(0, 10), byDay = {}; d.funnel.forEach(r => (byDay[dk(r)] = { ...r, day: dk(r) })); d.salesDay.forEach(r => (byDay[dk(r)] = { ...(byDay[dk(r)] || { day: dk(r) }), paid: r.paid, cents: r.cents }));
  const daysList = Object.values(byDay).sort((a, b) => (a.day < b.day ? 1 : -1));
  const sum = k => daysList.reduce((a, r) => a + num(r[k]), 0);
  const visitors = sum('visitors'), signins = sum('signins'), checkouts = sum('checkouts'), paid = sum('paid'), cents = sum('cents');
  // ---- games
  const boughtBy = Object.fromEntries(d.bought.map(r => [r.game, num(r.n)]));
  const games = d.games.map(g => ({ ...g, starts: num(g.starts), finished: num(g.finished), quit: num(g.quit) }));
  const topStarts = Math.max(1, ...games.map(g => g.starts));
  const off = new Set(d.flags.off || []);
  // ---- customers
  const f = find.toLowerCase(), users = d.users.filter(u => !f || (u.email || '').toLowerCase().includes(f));
  const owns = u => u.purchases.filter(p => ['paid', 'active', 'past_due'].includes(p.status)).map(p => `<span class="pill">${esc(iname(p.item))}${p.gift ? ' · given' : ''}${p.ends && /^pass/.test(p.item) ? ' · to ' + esc(dayOf(p.ends)) : ''} ${p.gift ? `<button class="x" data-revoke="${p.id}" title="Take this away">remove</button>` : p.stripe && !/^pass/.test(p.item) ? `<button class="x" data-refund="${p.id}" data-what="${esc(iname(p.item))}" data-who="${esc(u.email)}">refund</button>` : ''}</span>`).join('') + u.purchases.filter(p => p.status === 'refunded').map(p => `<span class="pill off">${esc(iname(p.item))} · refunded</span>`).join('');
  const buyers = d.users.filter(u => u.purchases.some(p => !p.gift && p.status !== 'refunded')).length;
  const devRows = list => { const total = list.reduce((a, r) => a + num(r.n), 0) || 1; return list.map(r => [DEV[r.dev] || esc(r.dev), esc(r.os), APP[r.app] || esc(r.app), num(r.n), `<span class="bar" style="width:${Math.round((120 * num(r.n)) / total)}px"></span>${pct(num(r.n), total)}`]); };
  const iosApp = d.phoneDev.filter(r => r.app === 'ios-app').reduce((a, r) => a + num(r.n), 0), phones = d.phoneDev.reduce((a, r) => a + num(r.n), 0);

  box.innerHTML = `${msg}
    <div class="ctl"><div class="tabs">${[1, 7, 30, 90].map(n => `<button data-days="${n}" aria-pressed="${days === n}">${n === 1 ? 'Today' : 'Last ' + n + ' days'}</button>`).join('')}</div>
      <div class="tabs">${Object.entries(WHO).map(([k, t]) => `<button data-who="${k}" aria-pressed="${who === k}">${t}</button>`).join('')}</div>
      <button class="btn ghost small" id="reload">Refresh</button><span class="fine">Signed in as ${esc(d.email)} · Stripe: ${esc(d.stripe)} · <a href="#" id="out">Sign out</a></span></div>
    <p class="fine">${who === 'customers' ? 'Leaving out our own testing' : who === 'team' ? 'Only our own testing' : 'Customers and our own testing together'}: screens linked to an admin account, phones that joined their games, devices marked as ours, and purchases by admin accounts. ${num(d.totals?.team).toLocaleString()} of ${num(d.totals?.events).toLocaleString()} counts are ours.
      This device is ${isTeam() ? '<b>ours</b>' : '<b>counted as a customer</b>'} <button class="x" id="mark">${isTeam() ? 'Count it as a customer' : 'Mark it as ours'}</button>
      <span class="dim">To mark a phone, tablet or private window, open any couchcommotion.com page on it with <code>?team</code> at the end of the address (<code>?team=off</code> undoes it).</span></p>

    <h2>Sales <small>website visitors to paying customers</small></h2>
    <div class="tiles">${tile(visitors, 'Site visitors')}${tile(signins, 'Signed in')}${tile(checkouts, 'Checkouts started')}${tile(paid, 'Purchases')}${tile(pct(paid, visitors), 'Visitor → purchase')}${tile(pct(paid, checkouts), 'Checkout → purchase')}${tile(money(cents), 'Sales (before fees)', 'good')}</div>
    ${table([['Day'], ['Site visitors', 'n'], ['TV screens opened', 'n'], ['Signed in', 'n'], ['Checkouts started', 'n'], ['Purchases', 'n'], ['Sales', 'n']], daysList.map(r => [esc(dayOf(r.day + 'T12:00:00')), num(r.visitors), num(r.screens), num(r.signins), num(r.checkouts), num(r.paid), r.cents ? money(num(r.cents)) : '']), 'No visits counted yet. Counting started when this page went live.')}
    ${d.items.length ? table([['What sold'], ['Count', 'n'], ['Refunded', 'n']], d.items.map(r => [esc(iname(r.item)), num(r.n), num(r.refunded) || ''])) : ''}
    <p class="fine">Money, fees, refunds and payouts are in the <a href="https://dashboard.stripe.com/" target="_blank" rel="noopener">Stripe dashboard</a>. All-time purchases: ${num(d.allSales)}.</p>

    <h2>Customers <small>${d.users.length} accounts · ${buyers} have bought</small></h2>
    <div class="ctl"><input id="find" placeholder="Find an email" value="${esc(find)}" style="flex:1;min-width:220px"></div>
    ${table([['Email'], ['First seen'], ['Last seen'], ['Owns'], ['Screens', 'n'], ['Last played']], users.map(u => [esc(u.email), esc(dayOf(u.created_at)), esc(when(u.last_sign_in_at)), owns(u) || '<span class="dim">nothing</span>', num(u.screens), esc(when(u.last_played))]), 'No accounts yet.')}
    <form class="card" id="grant"><label>Give something to a customer</label>
      <div class="ctl"><input id="ge" type="email" placeholder="their@email.com" required style="flex:1;min-width:220px">
        <select id="gw">${[['pass', 'Pass for…'], ['bundle', 'Launch bundle'], ...ALL_PACKS.map(p => [p.id, p.name])].map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select>
        <label class="fine">days <input id="gd" type="number" min="1" max="3660" value="365" style="width:6em"></label>
        <button class="btn small" type="submit">Give</button></div>
      <p class="fine">They need to have signed in once. For someone who has not, make a gift code below.</p></form>

    <h2>Games <small>what gets played, finished and abandoned</small></h2>
    ${table([['Game'], ['Pack'], ['Started', 'n'], ['Avg players', 'n'], ['Finished', 'n'], ['Left early', 'n'], ['Avg minutes', 'n'], ['Free tries', 'n'], ['Lock screens', 'n'], ['Scanned to buy', 'n'], ['Then bought', 'n'], ['Errors', 'n']],
      games.map(g => [`${off.has(g.game) ? '<span class="pill off">off</span>' : ''}${esc(gname(g.game))}`, esc(packOfGame(g.game)), `<span class="bar" style="width:${Math.round((60 * g.starts) / topStarts)}px"></span>${g.starts}`, g.players ?? '', `${g.finished} <span class="dim">${pct(g.finished, g.starts)}</span>`, g.quit ? `<span class="${g.quit / Math.max(1, g.starts) > 0.4 ? 'bad' : ''}">${g.quit} <span class="dim">${pct(g.quit, g.starts)}</span></span>` : '', g.minutes ?? '', num(g.tries) || '', num(g.locks) || '', num(g.unlocks) || '', boughtBy[g.game] || '', num(g.errors) ? `<span class="bad">${num(g.errors)}</span>` : '']),
      'No games counted yet. Games with only bots, and anything in test mode, are not counted.')}
    <p class="fine">"Left early" means the host went back to the menu before the game ended. A game that was started and neither finished nor left (the TV was closed) shows only under Started.</p>

    <h2>Devices</h2>
    <div class="tiles">${tile(phones, 'Phones and tablets joined')}${tile(pct(iosApp, phones), 'of them in the iPhone app')}${tile(d.tvDev.reduce((a, r) => a + num(r.n), 0), 'Screens that hosted')}</div>
    <p class="fine"><b>Players' devices</b> (each device counted once)</p>
    ${table([['Device'], ['System'], ['How'], ['Count', 'n'], ['Share']], devRows(d.phoneDev), 'No players counted yet.')}
    <p class="fine"><b>Host screens</b></p>
    ${table([['Device'], ['System'], ['How'], ['Count', 'n'], ['Share']], devRows(d.tvDev), 'No host screens counted yet.')}

    <h2>Website <small>${num(d.share)} visitors came from a shared picture</small></h2>
    ${table([['Page'], ['Views', 'n'], ['Visitors', 'n']], d.pages.map(r => [esc(r.page), num(r.views), num(r.visitors)]), 'No page views counted yet.')}
    ${table([['Button or link pressed'], ['Presses', 'n'], ['Visitors', 'n']], d.clicks.map(r => [esc(r.label), num(r.n), num(r.visitors)]), 'No clicks counted yet.')}

    <h2>Problems <small>errors on screens and phones, and reports from players</small></h2>
    ${table([['Last seen'], ['Where'], ['Game'], ['Device'], ['Error'], ['Times', 'n'], ['Screens', 'n']], d.errors.map(r => [esc(when(r.last)), esc(r.place), esc(r.game ? gname(r.game) : ''), esc(`${r.os} · ${APP[r.app] || r.app}`), `<code>${esc(r.message)}</code>`, num(r.n), num(r.screens)]), 'No errors reported.')}
    ${table([['When'], ['Report'], ['Game'], ['Device']], d.reports.map(r => [esc(when(r.at)), esc(r.text), esc(r.game ? gname(r.game) : ''), esc(`${r.os || ''} · ${APP[r.app] || r.app || ''}`)]), 'No reports from players.')}

    <h2>Frame rate <small>your linked screens only, each game step on each box, slowest first</small></h2>
    <p class="fine">Frames a second on average, and the worst one-second stretch. A freeze is a single frame stuck over a tenth of a second. 50 or more looks smooth; under 30 looks choppy.</p>
    ${table([['Game'], ['Step'], ['Box'], ['Avg', 'n'], ['Low', 'n'], ['Freezes', 'n'], ['Minutes', 'n'], ['Last']], (d.fps || []).slice(0, 80).map(r => { const lo = num(r.low), av = num(r.avg); return [esc(r.game === 'menu' ? 'Menu' : gname(r.game)), esc(r.step), boxName(r.box), `<span class="${av < 30 ? 'bad' : av >= 50 ? 'good' : ''}">${av}</span>`, `<span class="${lo < 30 ? 'bad' : lo >= 50 ? 'good' : ''}">${r.low ?? ''}</span>`, num(r.freezes) || '', (num(r.secs) / 60).toFixed(1), esc(when(r.last))]; }), 'Nothing yet. Play on a screen linked to an admin account and the numbers show up here a few minutes later.')}

    <h2>Tester flags <small>🚩 from phones on your linked TVs, with a picture of the TV</small></h2>
    <div id="tflags"><p class="dim">Loading…</p></div>

    <h2>Switches</h2>
    <form class="card" id="banner"><label for="bt">Message on the TV menu and the website</label>
      <div class="ctl"><input id="bt" maxlength="140" placeholder="Leave empty for no message" value="${esc(d.flags.banner?.text || '')}" style="flex:1;min-width:260px"><button class="btn small" type="submit">Save message</button></div></form>
    <form class="card" id="offs"><label>Turn games off <span class="fine">(hidden from every TV's menu within about ten minutes; a game already running is not interrupted)</span></label>
      <div class="games-off">${Object.keys(INFO).sort((a, b) => gname(a).localeCompare(gname(b))).map(id => `<label><input type="checkbox" value="${id}" ${off.has(id) ? 'checked' : ''} style="width:auto;min-height:0"> ${esc(gname(id))}</label>`).join('')}</div>
      <div class="ctl"><button class="btn small" type="submit">Save switches</button><span class="fine">${off.size ? off.size + ' off now' : 'All games on'}</span></div></form>

    <h2>Gift codes</h2>
    <form class="card" id="mint"><label>Make codes</label>
      <div class="ctl">
        <select id="mg">${[['pass', 'Every game for…'], ['bundle', 'Launch bundle, to keep'], ['everything', 'Every pack ever, to keep'], ...ALL_PACKS.map(p => [p.id, p.name + ', to keep'])].map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select>
        <label class="fine">days <input id="md" type="number" min="1" max="3660" value="365" style="width:6em"></label>
        <label class="fine">how many <input id="mc" type="number" min="1" max="200" value="1" style="width:5em"></label>
        <label class="fine">uses each <input id="mu" type="number" min="1" max="100000" value="1" style="width:6em"></label>
        <label class="fine">expires <input id="mx" type="date"></label></div>
      <input id="mn" maxlength="80" placeholder="Note for yourself (who it is for)">
      <div class="ctl"><button class="btn small" type="submit">Make codes</button></div><div id="made"></div></form>
    <div id="codes"><p class="fine">Loading codes…</p></div>

    <h2>Running costs</h2>
    <p class="fine">${num(d.totals?.events).toLocaleString()} counts stored${d.totals?.first ? ' since ' + esc(dayOf(d.totals.first)) : ''}; counts older than a year are deleted.${d.totals?.full ? ' <b class="bad">The room set aside for counts is full, so nothing new is being counted.</b>' : ''} Data transfer against the plan limit is on <a href="https://supabase.com/dashboard/org/_/usage" target="_blank" rel="noopener">Supabase's usage page</a> (it cannot be read from here).</p>`;
  testerFlags();
  msg = '';

  box.querySelector('#out').onclick = e => { e.preventDefault(); sb.auth.signOut(); };
  box.querySelector('#reload').onclick = load;
  box.querySelectorAll('[data-days]').forEach(b => (b.onclick = () => { days = +b.dataset.days; load(); }));
  box.querySelectorAll('[data-who]').forEach(b => (b.onclick = () => { who = b.dataset.who; try { localStorage.setItem('cc-admin-who', who); } catch { /* private window */ } load(); }));
  box.querySelector('#mark').onclick = () => { markTeam(!isTeam()); draw(); };
  const fi = box.querySelector('#find'); fi.oninput = () => { find = fi.value; const at = fi.selectionStart; draw(); const n = box.querySelector('#find'); n.focus(); n.setSelectionRange(at, at); };
  const act = async (fn, ok) => { try { await fn(); say(ok); } catch (e) { say(e.message, true); } await load(); scrollTo({ top: 0, behavior: 'smooth' }); };
  box.querySelector('#grant').onsubmit = e => { e.preventDefault(); const em = box.querySelector('#ge').value.trim(), what = box.querySelector('#gw').value; act(() => call(OPS, 'grant', { email: em, what, days: +box.querySelector('#gd').value }), `Given to ${em}.`); };
  box.querySelectorAll('[data-revoke]').forEach(b => (b.onclick = () => { if (b.dataset.sure) act(() => call(OPS, 'revoke', { id: b.dataset.revoke }), 'Removed.'); else { b.dataset.sure = 1; b.textContent = 'sure?'; } }));
  box.querySelectorAll('[data-refund]').forEach(b => (b.onclick = () => { if (b.dataset.sure) act(() => call(OPS, 'refund', { id: b.dataset.refund }), `Refunded ${b.dataset.what} to ${b.dataset.who}.`); else { b.dataset.sure = 1; b.textContent = 'refund for real?'; } }));
  box.querySelector('#banner').onsubmit = e => { e.preventDefault(); act(() => call(OPS, 'setflags', { banner: box.querySelector('#bt').value.trim() }), 'Message saved.'); };
  box.querySelector('#offs').onsubmit = e => { e.preventDefault(); act(() => call(OPS, 'setflags', { off: [...box.querySelectorAll('#offs input:checked')].map(i => i.value) }), 'Switches saved.'); };
  box.querySelector('#mint').onsubmit = async e => {
    e.preventDefault(); const g = id => box.querySelector(id).value;
    try { const j = await call(FN, 'mint', { grants: g('#mg'), days: +g('#md'), count: +g('#mc'), uses: +g('#mu'), expires: g('#mx') || '', note: g('#mn') }); box.querySelector('#made').innerHTML = `<p class="note">New: ${j.made.map(c => `<code>${esc(c)}</code>`).join(' ')}</p>`; codes(); }
    catch (err) { box.querySelector('#made').innerHTML = `<p class="note bad">${esc(err.message)}</p>`; }
  };
  codes();
}
async function codes() {
  const el = box.querySelector('#codes'); if (!el) return;
  try { const j = await call(FN, 'gifts'); el.innerHTML = table([['Code'], ['Gives'], ['Used', 'n'], ['Expires'], ['Note'], ['Made']], j.codes.map(c => [`<code>${esc(c.code)}</code>`, esc(c.grants === 'pass' ? `Pass, ${c.days} days` : iname(c.grants)), `${c.uses} of ${c.max_uses}`, esc(c.expires_at ? dayOf(c.expires_at) : ''), esc(c.note || ''), esc(dayOf(c.created_at))]), 'No gift codes yet.'); }
  catch (e) { el.innerHTML = `<p class="note bad">${esc(e.message)}</p>`; }
}

sb.auth.onAuthStateChange((_e, session) => { if (session) load(); else { data = null; signedOut(); } });
sb.auth.getSession().then(({ data: s }) => { if (!s.session) signedOut(); });

// Tester flags (🚩): newest first; each picture loads when its row is opened.
async function testerFlags() {
  const el = document.getElementById('tflags'); if (!el) return;
  let d; try { d = await call(TFLAGS, 'list'); } catch { el.innerHTML = '<p class="dim">Tester flags are not available yet.</p>'; return; }
  if (!d.flags?.length) { el.innerHTML = '<p class="dim">No flags yet.</p>'; return; }
  el.innerHTML = d.flags.map(f => `<details class="tile" data-id="${f.id}" style="margin-bottom:8px"><summary style="cursor:pointer"><b style="display:inline;font-size:16px">${esc(when(f.at))}</b> · ${esc(f.game ? gname(f.game) : 'menu')} · <span class="dim">${esc(f.step || '')}</span> ${(f.tags || []).map(t => `<span class="pill">${esc(t)}</span>`).join('')}<div>${esc(f.note || '')}</div></summary>${f.pic ? '<p class="dim">Loading picture…</p>' : '<p class="dim">No picture.</p>'}</details>`).join('');
  el.querySelectorAll('details').forEach(dt => dt.addEventListener('toggle', async () => {
    if (!dt.open || dt.dataset.done) return; dt.dataset.done = 1;
    const p = dt.querySelector('p'); if (!p || p.textContent === 'No picture.') return;
    try { const r = await call(TFLAGS, 'img', { id: +dt.dataset.id }); p.outerHTML = r.img ? `<img src="${esc(r.img)}" alt="The TV when this was flagged" style="width:100%;border-radius:10px;margin-top:8px">` : '<p class="dim">No picture.</p>'; } catch { p.textContent = 'Could not load the picture.'; }
  }));
}
