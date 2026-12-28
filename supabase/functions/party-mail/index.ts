// "Email me the link": one email to an address a guest typed on their phone after a game (js/invite.js), and the
// unsubscribe page (site/unsubscribe.html). Sending goes through Resend. Needs two settings in Supabase secrets:
//   RESEND_API_KEY      Tom's Resend key (toolshedapps.com verified in Resend)
//   PARTY_MAIL_ADDRESS  the postal address printed at the foot of every email (US law for commercial email)
// Without both, nothing is sent and the phone is told email isn't available.
import postgres from "npm:postgres@3.4.5";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2 });
const KEY = Deno.env.get("RESEND_API_KEY") || "";
const ADDRESS = Deno.env.get("PARTY_MAIL_ADDRESS") || "";
const FROM = "Couch Commotion <support@toolshedapps.com>";
const SITE = "https://couchcommotion.com/";
const PER_IP_HOUR = 5, PER_DAY = 90;   // Resend's free plan sends 100 a day
const ORIGINS = ["https://couchcommotion.com", "https://www.couchcommotion.com", "https://wahoo2k.github.io"];

const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });
const okEmail = (s: string) => /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]+\.[a-z]{2,24}$/i.test(s) && s.length <= 120;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

async function hash(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("party-mail:" + s));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function letter(token: string, news: boolean) {
  const play = SITE + "?from=email", setup = SITE + "site/tv-setup.html?from=email", unsub = SITE + "site/unsubscribe.html?t=" + token;
  const text = [
    "Here's the link you asked for.",
    "",
    "Couch Commotion: party games on the TV, and everyone's phone is the controller.",
    "Open this on a TV, laptop or tablet everyone can see: " + play,
    "Getting it onto your TV: " + setup,
    "",
    "A few games are free, and every other game has one free try.",
    "",
    news ? "You asked to hear when new games come out. We'll write a few times a year at most." : "This is the only email you'll get from us unless you ask for more.",
    "Unsubscribe: " + unsub,
    "",
    "Toolshed Apps LLC, " + ADDRESS,
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#FFF4E0;font-family:Helvetica,Arial,sans-serif;color:#14123A">
<div style="max-width:520px;margin:0 auto;padding:28px 22px">
<p style="font-size:26px;font-weight:900;margin:0 0 4px">Couch <span style="color:#FF5A4E">Commotion</span></p>
<p style="margin:0 0 22px;color:#555">Here's the link you asked for.</p>
<p style="font-size:17px;line-height:1.45;margin:0 0 18px">Party games on the TV, and everyone's phone is the controller. Open it on a TV, laptop or tablet everyone can see.</p>
<p style="margin:0 0 14px"><a href="${play}" style="display:inline-block;background:#FF5A4E;color:#fff;font-weight:700;font-size:17px;padding:14px 26px;border-radius:12px;text-decoration:none">Open couchcommotion.com</a></p>
<p style="margin:0 0 22px"><a href="${setup}" style="color:#14123A">How to get it onto your TV</a></p>
<p style="font-size:15px;line-height:1.45;margin:0 0 26px">A few games are free, and every other game has one free try.</p>
<p style="font-size:12px;line-height:1.5;color:#666;margin:0">${news ? "You asked to hear when new games come out. We'll write a few times a year at most." : "This is the only email you'll get from us unless you ask for more."}
<a href="${unsub}" style="color:#666">Unsubscribe</a>.<br>Toolshed Apps LLC, ${esc(ADDRESS)}</p>
</div></body></html>`;
  return { text, html, unsub };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  // deno-lint-ignore no-explicit-any
  let b: any = {};
  try { b = JSON.parse(await req.text()) || {}; } catch { /* empty body */ }
  try {
    if (b.action === "unsub") {
      const t = String(b.t || "");
      if (!/^[0-9a-f-]{36}$/i.test(t)) return json(req, { error: "That link doesn't look right." }, 400);
      await sql`delete from party.mail_list where token = ${t}`;
      return json(req, { ok: true });   // the same answer whether or not it was there
    }
    if (b.action !== "send") return json(req, { error: "Unknown action." }, 400);
    if (!KEY || !ADDRESS) return json(req, { error: "Email isn't available yet. Use Share instead." }, 503);
    const email = String(b.email || "").trim().toLowerCase();
    if (!okEmail(email)) return json(req, { error: "That email doesn't look right." }, 400);
    const news = b.news === true, source = ["game", "setup"].includes(b.from) ? b.from : "game";

    await sql`delete from party.mail_tries where at < now() - interval '1 day'`;
    await sql`delete from party.mail_list where not news and sent_at < now() - interval '7 days'`;
    // The first name in x-forwarded-for is whatever the caller wrote there; these are filled in on the way to us.
    const ip = await hash(req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop()!.trim() || "none");
    // One request at a time from here to the claim: thirty sent at the same moment used to see the same empty list, and one
    // stranger got 27 emails (27 Dec). The email is marked as sent before it goes out, and put back if it could not go.
    const row = await sql.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(hashtext('party-mail'))`;
      const [{ mine }] = await tx`select count(*)::int as mine from party.mail_tries where ip_hash = ${ip} and at > now() - interval '1 hour'`;
      const [{ sentday }] = await tx`select count(*)::int as sentday from party.mail_list where sent_at > now() - interval '1 day'`;
      if (mine >= PER_IP_HOUR || sentday >= PER_DAY) return null;
      await tx`insert into party.mail_tries (ip_hash) values (${ip})`;
      const [was] = await tx`insert into party.mail_list (email, news, source) values (${email}, ${news}, ${source})
        on conflict (email) do update set news = party.mail_list.news or excluded.news
        returning token, news, sent_at`;
      const again = !!was.sent_at && new Date(was.sent_at).getTime() > Date.now() - 7 * 864e5;
      if (!again) await tx`update party.mail_list set sent_at = now() where email = ${email}`;
      return { token: was.token as string, news: was.news as boolean, before: was.sent_at as Date | null, again };
    });
    if (!row) return json(req, { error: "Too many emails right now. Use Share instead." }, 429);
    // An address already sent to in the last week isn't sent again (stops one person filling someone else's inbox). The
    // answer is the same as for a sent one: whether an address is on our list is nobody else's business.
    if (row.again) return json(req, { ok: true });

    const m = letter(row.token, row.news);
    const undo = () => row.before ? sql`update party.mail_list set sent_at = ${row.before} where email = ${email}` : sql`delete from party.mail_list where email = ${email}`;
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [email], reply_to: "support@toolshedapps.com", subject: "Your Couch Commotion link", text: m.text, html: m.html, headers: { "List-Unsubscribe": `<${m.unsub}>` } }),
    }).catch(async (e) => { await undo(); throw e; });
    if (!r.ok) { console.error("resend", r.status, await r.text()); await undo(); return json(req, { error: "Couldn't send right now. Use Share instead." }, 502); }
    await sql`update party.mail_list set sends = sends + 1 where email = ${email}`;
    return json(req, { ok: true });
  } catch (e) {
    console.error(e);
    return json(req, { error: "Something went wrong. Use Share instead." }, 500);
  }
});
