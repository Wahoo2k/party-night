// The account page: sign in by email, see what you own, buy a pack, the bundle or a weekend pass through Stripe, and link a TV.
// A TV sends people here with its id in the address (?tv=…); once signed in, that TV is linked to the account.
import { SUPABASE_URL, SUPABASE_KEY } from '../js/config.js';
import { ON_SALE as PACKS, LAUNCH_PACKS, PRICES, NIGHT_DAYS, IN_APP, PASS_ON_SALE } from '../js/packs.js';
import { track } from '../js/track.js';

const FN = SUPABASE_URL + '/functions/v1/party';
let signedHere = /[#&?](access_token|code|token_hash)=/.test(location.href);   // came back from the sign-in email just now
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storageKey: 'party-night-account' } });
const box = document.querySelector('#acct'), title = document.querySelector('#acctitle');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + n.toFixed(2);
// "today", "yesterday", "3 days ago", or the date for anything older than a month.
const ago = d => { const t = new Date(d), days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 31 ? days + ' days ago' : t.toLocaleDateString(); };
const here = location.origin + location.pathname;

// The TV's id and the pack someone came for survive the trip out to email and back.
const q = new URLSearchParams(location.search);
const keep = k => { const v = q.get(k); try { if (v) sessionStorage.setItem('pn-' + k, v), localStorage.setItem('pn-' + k, v); return v || sessionStorage.getItem('pn-' + k) || localStorage.getItem('pn-' + k); } catch { return v; } };
const keepNow = k => { try { localStorage.setItem('pn-' + k, String(Date.now())); } catch { /* private window */ } };
const drop = k => { try { sessionStorage.removeItem('pn-' + k); localStorage.removeItem('pn-' + k); } catch { /* fine */ } };
let tv = keep('tv'); if (q.has('tv')) keepNow('tv-at');
// Someone who signs in to link a screen gets it linked at once. Someone who was signed in already, or whose code is from
// earlier, is asked first: the screen in the address may not be theirs.
const tvFresh = () => { try { return Date.now() - Number(localStorage.getItem('pn-tv-at') || 0) < 30 * 60000; } catch { return false; } };
let tvYes = false;
const tvName = keep('name'); const want = keep('want'), bought = q.get('bought');
// Counts for the admin page: someone arrived from a locked game's code, or came back from paying.
if (q.has('tv') && (q.has('want') || q.has('g'))) track('unlock', { g: (q.get('g') || '').slice(0, 24) || undefined, label: (q.get('want') || '').slice(0, 24) });
if (bought) track('bought', { label: bought.slice(0, 24) });
let signinSeen = false, wantShown = false;
// Link-only: someone came from a code shown by one of our store apps (or is inside one). They can sign in to an
// account they already have and link the screen; nothing is offered for sale and no new account is made, because
// the app stores do not allow an app to lead to a purchase outside their own billing. Lasts half an hour, so it
// survives the trip out to the sign-in email and back.
const quiet = IN_APP || (() => { try { if (q.get('applink') === '1') localStorage.setItem('pn-applink', String(Date.now())); return Date.now() - Number(localStorage.getItem('pn-applink') || 0) < 30 * 60000; } catch { return q.get('applink') === '1'; } })();
if (quiet) document.body.classList.add('applink');
if (q.has('tv') || q.has('want') || q.has('applink')) history.replaceState(null, '', here + (bought ? '?bought=' + bought : ''));

async function call(action, extra = {}) {
  const { data } = await sb.auth.getSession();
  const r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: 'Bearer ' + (data.session?.access_token || SUPABASE_KEY) }, body: JSON.stringify({ action, ...extra }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong. Try again.');
  return j;
}
let note = '';
const say = (t, bad) => { note = t ? `<p class="note ${bad ? 'bad' : ''}" role="status">${esc(t)}</p>` : ''; };

function signedOut(sentTo) {
  title.textContent = quiet ? 'Sign in to link your screen' : tv ? 'Sign in to unlock your TV' : 'Sign in';
  box.innerHTML = `${note}<form class="card" id="f1"><label for="em">Your email</label>
      <input id="em" type="email" autocomplete="email" inputmode="email" required placeholder="you@example.com" value="${esc(sentTo || '')}">
      <button class="btn" type="submit">${sentTo ? 'Send it again' : 'Email me a sign-in link'}</button>
      <p class="fine">${quiet ? 'No password. Use the email of the account you already have; we email you a link and a code.' : `No password. We email you a link${sentTo ? '' : ' and a code'}; purchases are tied to this email.`}</p></form>
    ${sentTo ? `<form class="card" id="f2"><label for="cd">Check ${esc(sentTo)}. Tap the link in the email, or type the code from it here.</label>
      <input id="cd" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" maxlength="8" placeholder="Code from the email" required>
      <button class="btn ghost" type="submit">Sign in with the code</button></form>` : ''}`;
  box.querySelector('#f1').onsubmit = async e => {
    e.preventDefault(); const email = box.querySelector('#em').value.trim(); const b = e.target.querySelector('button'); b.disabled = true;
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: here, shouldCreateUser: !quiet } });
    say(error ? (quiet && /not allowed|not found|signups/i.test(error.message) ? 'There is no account with that email.' : /rate|seconds/i.test(error.message) ? 'Too many emails just now. Wait a minute and try again.' : error.message) : '', !!error); signedOut(error ? '' : email);
  };
  const f2 = box.querySelector('#f2');
  if (f2) f2.onsubmit = async e => {
    e.preventDefault(); signedHere = true; const { error } = await sb.auth.verifyOtp({ email: sentTo, token: box.querySelector('#cd').value.trim(), type: 'email' });
    if (error) { signedHere = false; say('That code did not work. Check it, or ask for a new email.', true); signedOut(sentTo); }
  };
}

// Signing in can announce itself twice in a row (the saved session, then the fresh one). Two runs at once linked the
// TV twice and the second wiped the first one's message ("Your TV is linked…"), so a run in progress is not doubled.
async function signedIn() { if (signedIn.busy) return; signedIn.busy = true; try { await signedInNow(); } finally { signedIn.busy = false; } }
async function signedInNow() {
  title.textContent = 'Your account';
  if (!signinSeen) { signinSeen = true; track('signin'); fetch(SUPABASE_URL + '/functions/v1/party-ops', { method: 'POST', headers: { 'Content-Type': 'text/plain', Authorization: 'Bearer ' + ((await sb.auth.getSession()).data.session?.access_token || '') }, body: JSON.stringify({ action: 'hello' }) }).catch(() => {}); }
  let me;
  try {
    if (tv && (tvYes || (signedHere && tvFresh()))) { await call('link', { tv, label: tvName || '' }); drop('name'); say('Your TV is linked. Anything you own is unlocking on it now.'); drop('tv'); tv = null; }
    me = await call('me');
  } catch (e) { box.innerHTML = `<p class="note bad">${esc(e.message)}</p><p><button class="btn ghost" id="out">Sign out</button></p>`; box.querySelector('#out').onclick = () => sb.auth.signOut(); return; }
  if (bought && !note) say(me.pass || me.packs.length ? (me.tvs.length ? 'Thank you! Your games are unlocked.' : 'Thank you! One step left: on your TV, choose “Already bought? Link this screen” and scan the code it shows. Your games open there by themselves.') : 'Thank you! Your payment is being confirmed; this page will update in a moment.');
  const has = id => me.packs.includes(id), missing = LAUNCH_PACKS.filter(p => !has(p.id)), apart = missing.length * PRICES.pack;
  // Someone who already owns a launch pack can pay less by adding the missing ones than by buying the bundle, so the
  // bundle is not offered to them.
  const skipBundle = missing.length > 0 && missing.length < LAUNCH_PACKS.length && apart <= PRICES.bundle;
  const all = PACKS.every(p => has(p.id)), allLaunch = LAUNCH_PACKS.every(p => has(p.id));
  if (bought) history.replaceState(null, '', here);   // a refresh should not thank them again
  const buy = (item, label, disabled, why) => `<button class="btn ${disabled ? 'ghost' : ''}" data-buy="${item}" ${disabled ? 'disabled' : ''}>${esc(disabled ? why : label)}</button>`;
  const closed = !me.selling;
  const tryNote = off => off || closed ? '' : '<p class="trynote">Try each game free first</p>';   // every paid game has one free try; said beside each Buy button until it is owned
  const askTv = tv ? `<div class="card" id="asktv"><b>Link this screen to your account?</b><p class="fine">${tvName ? `“${esc(tvName)}”. ` : ''}It will play what you own. Say yes only if you just scanned the code on a screen of yours.</p>
      <div class="cta"><button class="btn" id="tvyes">Link it</button><button class="btn ghost" id="tvno">Not mine</button></div></div>` : '';
  box.innerHTML = `${note}${askTv}
    <div class="card row"><div><b>${esc(me.email)}</b><p class="fine">${me.pass ? (me.passItem === 'pass_gift' ? 'Gift pass active' : me.passItem === 'pass_night' ? 'Weekend pass active' : 'Party Pass active') + (me.passEnds ? (me.passItem === 'pass_gift' || me.passItem === 'pass_night' ? ', until ' : ', renews or ends ') + new Date(me.passEnds).toLocaleDateString() : '') : all ? 'You own every pack.' : PACKS.some(p => has(p.id)) ? `You own ${PACKS.filter(p => has(p.id)).length} of ${PACKS.length} packs.` : 'Nothing bought yet. The free games are yours to play.'}</p></div>
      <div class="cta">${me.manage ?? (me.pass || me.packs.length) ? `<button class="btn ghost small" id="manage">${me.passItem === 'pass_year' || me.passItem === 'pass_month' ? 'Receipts & subscription' : 'Receipts'}</button>` : ''}<button class="btn ghost small" id="out">Sign out</button></div></div>
    ${me.test ? '<p class="note">Test mode: no real money moves. Use card 4242 4242 4242 4242 with any future date and any CVC.</p>' : ''}
    ${closed ? '<p class="note shopnote">Buying opens soon. Your account is ready for when it does.</p>' : ''}
    <div id="shop"><h2 class="h">Get more games</h2>
    <div class="plans two">
      ${skipBundle ? `<div class="plan"><h3>Finish the launch packs</h3><div class="price">${money(apart)}</div><p class="fine">You own ${LAUNCH_PACKS.length - missing.length} of the ${LAUNCH_PACKS.length} launch packs. Add ${esc(missing.map(p => p.name).join(' and '))} below${missing.length > 1 ? `, ${money(PRICES.pack)} each` : ''}. That costs less than the bundle.</p></div>` : `<div class="plan ${allLaunch ? '' : 'toppick'}"><h3>Launch bundle</h3><div class="price">${money(PRICES.bundle)} <small><s>${money(LAUNCH_PACKS.length * PRICES.pack)}</s></small></div><p class="fine">One payment, no subscription. All ${LAUNCH_PACKS.length} launch packs, ${money(LAUNCH_PACKS.length * PRICES.pack - PRICES.bundle)} less than buying them one by one.</p><div class="buy">${tryNote(allLaunch)}${buy('bundle', 'Buy the bundle', allLaunch || closed, allLaunch ? 'You own this' : 'Coming soon')}</div></div>`}
      <div class="plan"><h3>Weekend pass</h3><div class="price">${money(PRICES.passNight)}</div><p class="fine">Every game for ${NIGHT_DAYS} days. One payment, nothing renews.</p>
        <div class="buy">${tryNote(me.pass || all)}<div class="cta">${buy('pass_night', 'Get the weekend pass', me.pass || all || closed, me.pass ? 'Active' : all ? 'You have every game' : 'Coming soon')}${PASS_ON_SALE && !me.pass && !closed ? buy('pass_year', `Party Pass ${money(PRICES.passYearFirst)} first year`) : ''}</div></div></div>
    </div>
    <h2 class="h">Or one pack at a time</h2>
    <div class="packs">${PACKS.map(p => `<div class="pack ${want === p.id ? 'want' : ''}"><div><h3>${esc(p.name)}</h3><p class="fine">${esc(p.blurb)} ${p.games.length} games.</p></div>
      <div class="cta"><b class="price" style="font-size:28px">${money(PRICES.pack)}</b>${buy(p.id, 'Buy', has(p.id) || closed, has(p.id) ? 'Owned' : 'Coming soon')}<a class="btn ghost small" href="games.html?pack=${p.id}">See games</a></div>${tryNote(has(p.id) || me.pass)}</div>`).join('')}</div>
    <p class="fine" style="margin-top:14px">A pack or the bundle is a license to play on your account. The games need our online service; we promise it for at least three years from the day you buy. Packs and passes are sold in the United States for now. <a href="terms.html">Terms</a>.</p>
    </div><h2 class="h">Have a gift code?</h2>
    <form class="card" id="gift"><label for="gc">Type the code you were given. No card needed.</label>
      <input id="gc" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="30" placeholder="PARTY-XXXX-XXXX" required>
      <button class="btn ghost" type="submit">Use the code</button></form>
    ${me.admin ? `<h2 class="h">Gift codes (only you see this)</h2>
    <form class="card" id="mint"><label>Make codes</label>
      <div class="row" style="flex-wrap:wrap;gap:8px">
        <select id="mg">${[['pass', 'Every game for…'], ['bundle', 'Launch bundle, to keep'], ['everything', 'Every pack ever, to keep'], ...PACKS.map(p => [p.id, p.name + ', to keep'])].map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select>
        <label class="fine">days <input id="md" type="number" min="1" max="3660" value="365" style="width:5.5em"></label>
        <label class="fine">how many <input id="mc" type="number" min="1" max="200" value="1" style="width:4.5em"></label>
        <label class="fine">uses each <input id="mu" type="number" min="1" max="100000" value="1" style="width:5.5em"></label>
        <label class="fine">expires <input id="me" type="date"></label>
      </div>
      <input id="mn" maxlength="80" placeholder="Note for yourself (who it is for)">
      <button class="btn" type="submit">Make codes</button>
      <div id="made"></div><div id="codes" class="fine">Loading codes…</div></form>` : ''}
    <h2 class="h">Your screens <small style="font-weight:600;opacity:.7">${me.tvs.length} of ${me.maxScreens || 4}</small></h2>
    <div class="card">${me.tvs.length ? me.tvs.map(t => `<div class="row tvrow"><span>📺 <b>${esc(t.label || 'Screen ' + t.id.slice(0, 4).toUpperCase())}</b><br><small class="fine">Linked ${new Date(t.linked_at).toLocaleDateString()}${t.seen_at ? ' · last used ' + ago(t.seen_at) : ''}</small></span><span>${'seen_at' in t ? `<button class="btn ghost small" data-rename="${esc(t.id)}" data-name="${esc(t.label || '')}">Rename</button> ` : ''}<button class="btn ghost small" data-unlink="${esc(t.id)}">Remove</button></span></div>`).join('') : `<p class="fine">No screen linked yet. On the TV, choose “${quiet ? '' : 'Already bought? '}Link this screen”, or pick a locked game, and scan the code it shows.</p>`}
      <p class="fine">A linked screen (a TV, laptop or tablet) plays what you own. You can link up to ${me.maxScreens || 4}, and ${me.atOnce || 2} can play paid games at the same time. Remove one to free its place.</p></div>`;
  if (quiet) box.querySelectorAll('#shop, #manage, .note.shopnote').forEach(el => el.remove());
  box.querySelector('#out').onclick = () => sb.auth.signOut();
  if (tv) { box.querySelector('#tvyes').onclick = e => { e.target.disabled = true; tvYes = true; signedIn(); }; box.querySelector('#tvno').onclick = () => { drop('tv'); drop('name'); tv = null; signedIn(); }; }
  const mg = box.querySelector('#manage'); if (mg) mg.onclick = async () => { try { location.href = (await call('portal', { back: here })).url; } catch (e) { say(e.message, true); signedIn(); } };
  box.querySelectorAll('[data-buy]').forEach(b => (b.onclick = async () => { track('checkout', { label: b.dataset.buy }); b.disabled = true; b.textContent = 'Opening checkout…'; try { location.href = (await call('checkout', { item: b.dataset.buy, back: here })).url; } catch (e) { say(e.message, true); signedIn(); } }));
  box.querySelector('#gift').onsubmit = async e => {
    e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true;
    try { const r = await call('redeem', { code: box.querySelector('#gc').value }); say(r.pass ? 'Code accepted. Every game is open' + (r.passEnds ? ' until ' + new Date(r.passEnds).toLocaleDateString() : '') + '.' : 'Code accepted. Your games are unlocked.'); }
    catch (err) { say(err.message, true); }
    signedIn();
  };
  if (me.admin) {
    const pretty = c => c.replace(/^PARTY(....)(....)$/, 'PARTY-$1-$2'), list = box.querySelector('#codes');
    const what = c => (c.grants === 'pass' ? `Pass, ${c.days} days` : c.grants === 'everything' ? 'Every pack' : c.grants === 'bundle' ? 'Launch bundle' : (PACKS.find(p => p.id === c.grants)?.name || c.grants));
    const load = async () => { try { const r = await call('gifts'); list.innerHTML = r.codes.length ? `<table style="width:100%;border-collapse:collapse"><tr><th align="left">Code</th><th align="left">Gives</th><th align="left">Used</th><th align="left">Expires</th><th align="left">Note</th></tr>${r.codes.map(c => `<tr><td><code>${esc(pretty(c.code))}</code></td><td>${esc(what(c))}</td><td>${c.uses} of ${c.max_uses}</td><td>${c.expires_at ? new Date(c.expires_at).toLocaleDateString() : 'never'}</td><td>${esc(c.note || '')}</td></tr>`).join('')}</table>` : 'No codes made yet.'; } catch (err) { list.textContent = err.message; } };
    load();
    box.querySelector('#mint').onsubmit = async e => {
      e.preventDefault(); const v = id => box.querySelector(id).value, made = box.querySelector('#made');
      try { const r = await call('mint', { grants: v('#mg'), days: +v('#md'), count: +v('#mc'), uses: +v('#mu'), expires: v('#me') ? v('#me') + 'T23:59:59' : '', note: v('#mn') }); made.innerHTML = `<p class="note">Made ${r.made.length}:<br><code style="user-select:all">${r.made.map(pretty).map(esc).join('<br>')}</code></p>`; load(); }
      catch (err) { made.innerHTML = `<p class="note bad">${esc(err.message)}</p>`; }
    };
  }
  // Rename a screen in place: the row turns into a box with Save, Enter saves, Escape puts it back.
  box.querySelectorAll('[data-rename]').forEach(b => (b.onclick = () => {
    const row = b.closest('.tvrow');
    row.innerHTML = `<form class="row" style="gap:8px;flex:1"><input maxlength="40" value="${esc(b.dataset.name)}" placeholder="Living room TV" aria-label="Screen name" style="flex:1;min-width:0"><button class="btn small" type="submit">Save</button></form>`;
    const f = row.querySelector('form'), inp = f.querySelector('input'); inp.focus(); inp.select();
    inp.onkeydown = e => { if (e.key === 'Escape') signedIn(); };
    f.onsubmit = async e => { e.preventDefault(); try { await call('rename', { id: b.dataset.rename, label: inp.value.trim() }); } catch (err) { say(err.message, true); } signedIn(); };
  }));
  box.querySelectorAll('[data-unlink]').forEach(b => (b.onclick = async () => { await call('unlink', { id: b.dataset.unlink }).catch(() => {}); say('Screen removed.'); signedIn(); }));
  if (want && !wantShown) { wantShown = true; drop('want'); box.querySelector('.pack.want')?.scrollIntoView({ block: 'center' }); }   // once, not on every later visit
  // Just paid: the confirmation from Stripe can take a few seconds to land.
  if (bought && !(me.pass || me.packs.length) && (signedIn.tries = (signedIn.tries || 0) + 1) < 8) setTimeout(signedIn, 2500);
  note = '';
}

sb.auth.onAuthStateChange((_e, session) => { setTimeout(() => (session ? signedIn() : signedOut()), 0); });
