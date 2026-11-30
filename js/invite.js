// "Host this at your place": shown on guests' phones after a game. Sharing uses the phone's own share menu, so the
// link goes out from the guest's own number or account and we learn nothing about who it went to.
// "Email me the link" sends one email to the address the guest typed, through the party-mail function. It stays
// hidden until EMAIL_ON is true (the sending service needs Tom's account and key first).
// Never shown inside a store app (IN_APP): the website it links to sells, and store apps must not point there.
import { IN_APP } from './packs.js';
import { SUPABASE_URL } from './config.js';
import { track } from './track.js';

export const EMAIL_ON = false;
const SITE = 'https://couchcommotion.com/';
const MAIL = SUPABASE_URL + '/functions/v1/party-mail';
const okEmail = s => /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 120;

let card = null;   // one card, moved between screens, so a half-typed email survives the phone redrawing
export function inviteCard() {
  if (IN_APP) return null;
  if (card) return card;
  card = document.createElement('div');
  card.className = 'invite';
  card.innerHTML = `<h3>🛋️ Host this at your place</h3>
    <p class="muted small">Put it on any TV with a browser. Everyone plays on their phones. A few games are free.</p>
    <button class="btn" type="button" data-inv="share">Share the link</button>
    ${EMAIL_ON ? `<form class="invmail" novalidate>
      <label for="invem" class="small">Grown-ups: email me the link for later</label>
      <div class="row"><input id="invem" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="you@example.com"><button class="btn ghost small" type="submit">Send</button></div>
      <label class="invnews small"><input type="checkbox" id="invnews"> Also tell me when new games come out (a few emails a year)</label>
      <p class="invmsg small" aria-live="polite"></p>
      <p class="muted tiny">We send one email. Your address is deleted within a week unless you ticked the box. <a href="${SITE}site/privacy.html" target="_blank" rel="noopener">Privacy</a></p>
    </form>` : ''}`;
  const sb = card.querySelector('[data-inv="share"]');
  sb.onclick = async () => {
    const url = SITE + '?from=invite';
    track('click', { page: 'phone', label: 'invite:share' });
    try {
      if (navigator.share) await navigator.share({ title: 'Couch Commotion', text: 'Party games on the TV, phones are the controllers. Try it on yours:', url });
      else { await navigator.clipboard.writeText(url); sb.textContent = 'Link copied ✓'; }
    } catch { /* closed the share menu */ }
  };
  const f = card.querySelector('.invmail');
  if (f) f.onsubmit = async e => {
    e.preventDefault();
    const msg = f.querySelector('.invmsg'), btn = f.querySelector('button'), em = f.querySelector('#invem').value.trim();
    if (!okEmail(em)) { msg.textContent = 'That email doesn\'t look right.'; return; }
    btn.disabled = true; msg.textContent = 'Sending…';
    try {
      const r = await fetch(MAIL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'send', email: em, news: f.querySelector('#invnews').checked, from: 'game' }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'not sent');
      track('click', { page: 'phone', label: 'invite:email' });
      f.innerHTML = '<p class="invmsg small">✉️ Sent. Check your inbox (and spam, just in case).</p>';
    } catch (x) { btn.disabled = false; msg.textContent = x?.message && x.message !== 'not sent' ? x.message : 'Couldn\'t send right now. Try Share instead.'; }
  };
  return card;
}
