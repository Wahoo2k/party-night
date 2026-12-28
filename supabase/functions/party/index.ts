// Couch Commotion accounts: what an account owns, linking a TV to it, and starting a Stripe checkout.
// Called from the website (signed in, with the user's token) and from the TV (with only its own TV id).
// Tables live in the "party" schema and are reachable only from here.
import postgres from "npm:postgres@3.4.5";
import { loadKey, makeTicket, okGame, okPrint, ownedFrom } from "./ticket.js";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2 });
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const STRIPE = Deno.env.get("PARTY_STRIPE_SECRET_KEY") || "";

// What is sold. Keep in step with js/packs.js.
// PACKS is every pack that exists (gift codes can grant any of them); LAUNCH is what the bundle holds.
const PACKS = ["gamenight", "family", "bignight", "mystery", "showtime", "quiet", "stakes", "wild"];
const LAUNCH = ["gamenight", "family", "bignight"];
const NIGHT_DAYS = 3;
// The day each held pack goes on sale as a pack ('YYYY-MM-DD', U.S. Eastern): its release day in js/packs.js RELEASE plus
// SALE_DAYS (0 since 13 Dec). Before then it is not sold. Set the date and deploy when Tom releases a pack.
const SALE_FROM: Record<string, string> = {};
const onSale = (item: string) => !PACKS.includes(item) || LAUNCH.includes(item) || (!!SALE_FROM[item] && Date.now() >= Date.parse(SALE_FROM[item] + "T00:00:00-05:00"));
// firstOff: cents taken off the first payment only (the launch offer: first year 29.99, then 39.99), applied as a
// one-time Stripe coupon made on first use.
const ITEMS: Record<string, { name: string; cents: number; every?: "month" | "year"; firstOff?: number; about: string }> = {
  gamenight: { name: "Couch Commotion: Game Night", cents: 1199, about: "Six games for any group. One payment, no subscription." },
  family: { name: "Couch Commotion: Family Night", cents: 1199, about: "Six games for mixed ages. One payment, no subscription." },
  bignight: { name: "Couch Commotion: Big Night In", cents: 1199, about: "Six games for a full room. One payment, no subscription." },
  // Held packs (Tom, 9 Dec): Party Pass first, then on sale SALE_DAYS (js/packs.js) after release. Sold only from their
  // date in SALE_FROM.
  mystery: { name: "Couch Commotion: Mystery Night", cents: 1199, about: "Games for a night of bluffing. One payment, no subscription." },
  showtime: { name: "Couch Commotion: Showtime", cents: 1199, about: "Games with big reveals. One payment, no subscription." },
  quiet: { name: "Couch Commotion: Quiet Night", cents: 1199, about: "Word games for a calmer night. One payment, no subscription." },
  stakes: { name: "Couch Commotion: High Stakes", cents: 1199, about: "Games of bets and nerve. One payment, no subscription." },
  wild: { name: "Couch Commotion: Wild Night", cents: 1199, about: "Loud, fast games for everyone at once. One payment, no subscription." },
  bundle: { name: "Couch Commotion: Launch Bundle", cents: 2999, about: "All three launch packs. One payment, no subscription." },
  pass_night: { name: "Couch Commotion: Weekend Pass", cents: 499, about: "Every game for three days. One payment, no renewal." },
  pass_year: { name: "Couch Commotion: Party Pass (yearly)", cents: 3999, every: "year", firstOff: 1000, about: "Every game, plus new ones, while you subscribe." },
};
// Off sale (Tom, 13 Dec): the yearly Party Pass is not sold for launch, so the shop is all buy-once. Its item stays so
// anyone who holds one keeps it, its renewals still arrive through party-stripe, and it can come back later.
const OFF_SALE = new Set(["pass_year"]);
// Sharing limits: how many screens one account may link, and how many may play paid games at the same moment.
const MAX_SCREENS = 4, PLAY_AT_ONCE = 2;
// Accounts in party.admins (our own testing) get far more of both; customers keep the limits above.
const ADMIN_SCREENS = 50, ADMIN_AT_ONCE = 20;
const SURVEY_MB = 10;   // the most room the survey answers may take
const ORIGINS = ["https://couchcommotion.com", "https://www.couchcommotion.com", "https://wahoo2k.github.io", "https://toolshedapps.com", "https://www.toolshedapps.com", "https://partynight.toolshedapps.com"];

const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

async function userOf(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token || token === ANON) return null;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: `Bearer ${token}`, apikey: ANON } });
  if (!r.ok) return null;
  const u = await r.json();
  return u?.id ? { id: u.id as string, email: (u.email || "") as string, sure: !!u.email_confirmed_at } : null;
}
// Our own people are matched by email, so the email must be a confirmed one (the same rule as party-ops and party-testflags).
async function isAdmin(user: { email: string; sure: boolean }) {
  if (!user.sure || !user.email) return false;
  const [adm] = await sql`select 1 from party.admins where email = ${user.email.toLowerCase()}`;
  return !!adm;
}
// What an account can play right now: packs bought outright, and whether a pass is running.
async function owned(userId: string) {
  const rows = await sql`select item, status, period_end from party.purchases where user_id = ${userId} and status in ('paid','active','past_due')`;
  return ownedFrom(rows, PACKS, LAUNCH) as { packs: string[]; pass: boolean; passEnds: string | null; passItem: string | null };
}
// The play ticket (ticket.js): what this screen may play, signed, for the phones in its room. Made only when the
// screen sends the print of its own key (hk) and the signing key is set; older screens get the answer they always got.
const signer = loadKey(Deno.env.get("PARTY_TICKET_KEY") || "");
const MAX_TRIES = 80;   // more games than exist: one screen cannot fill the table
async function ticketFor(tv: string, b: Record<string, unknown>, own: Awaited<ReturnType<typeof owned>> | null) {
  const key = await signer;
  if (!key || !okPrint(b.hk)) return {};
  let screenUntil: string | null = null, tryGame: string | null = null, tryFrom: string | null = null;
  try {
    const [p] = await sql`select until from party.tv_passes where tv_id = ${tv} and until > now()`;
    screenUntil = p?.until || null;
    // A free try: the first ask for a game on a screen starts it; party.tries remembers when.
    if (okGame(b.want) && !own?.pass && !screenUntil) {
      const [{ n }] = await sql`select count(*)::int as n from party.tries where tv_id = ${tv}`;
      if (n < MAX_TRIES) await sql`insert into party.tries (tv_id, game) values (${tv}, ${b.want as string}) on conflict do nothing`;
      const [t] = await sql`select first_at from party.tries where tv_id = ${tv} and game = ${b.want as string}`;
      if (t) { tryGame = b.want as string; tryFrom = t.first_at; }
    }
  } catch (e) { console.error("ticket lookups", e); }
  const now = Date.now();
  const made = await makeTicket(key, { hk: b.hk, own, screenUntil, tryGame, tryFrom, now });
  if (!made) return {};
  // try: "open" while this screen's free try of the game it asked about is running, "used" once it is over.
  return { ticket: made.ticket, now, ...(tryGame ? { try: made.facts.t === tryGame ? "open" : "used" } : {}) };
}
const stripe = async (path: string, form: Record<string, string>, version?: string) => {
  const r = await fetch("https://api.stripe.com/v1/" + path, { method: "POST", headers: { Authorization: `Bearer ${STRIPE}`, "Content-Type": "application/x-www-form-urlencoded", ...(version ? { "Stripe-Version": version } : {}) }, body: new URLSearchParams(form) });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || "Stripe refused the request");
  return j;
};
// The Stripe account belongs to Toolshed Apps and may serve other products, so our name and icon go on each checkout we open,
// not in the account's settings. Stripe takes these fields from this version on.
const BRAND_VERSION = "2025-09-30.clover";
const BRAND = { "branding_settings[display_name]": "Couch Commotion", "branding_settings[icon][type]": "url", "branding_settings[icon][url]": "https://couchcommotion.com/site/icon-512.png" };
// These addresses are open to the whole internet, and the database is shared with our other apps, so nobody may fill it.
// Two brakes: a count per caller, kept only in this function's memory (never stored), and a size past which nothing more is saved.
// The caller is the address our host's front door saw. Without one, only the size counts.
const from = (req: Request) => req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "";
const used = new Map<string, { n: number; until: number }>();
function over(who: string, max: number, minutes: number, add = 1) {
  if (who.endsWith(":")) return false;
  const now = Date.now();
  if (used.size > 5000) for (const [k, v] of used) if (v.until < now) used.delete(k);
  if (used.size > 20000) used.clear();
  const u = used.get(who);
  if (!u || u.until < now) { used.set(who, { n: add, until: now + minutes * 60000 }); return add > max; }
  return (u.n += add) > max;
}
async function full(table: string, mb: number) {
  const [r] = await sql`select pg_total_relation_size(to_regclass(${"party." + table})) > ${mb * 1048576}::bigint as x`;
  return !!r?.x;
}
const okReturn = (u: string) => { try { const x = new URL(u); return ORIGINS.includes(x.origin) || x.hostname === "localhost" ? x.origin + x.pathname : null; } catch { return null; } };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  let b: Record<string, string> = {};
  try { b = (await req.json()) || {}; } catch { /* empty body */ }
  const tv = typeof b.tv === "string" && /^[A-Za-z0-9_-]{20,64}$/.test(b.tv) ? b.tv : null;
  try {
    // The TV asks what it may play. It proves nothing but its own id, which only it and its linked account know.
    if (b.action === "tv") {
      if (!tv) return json(req, { error: "bad tv id" }, 400);
      // "playing" is sent every minute while a paid game is running, so the account's screens can be counted.
      const playing = (b as Record<string, unknown>).playing === true;
      // A screen linked before it could describe itself takes its description now; a name the owner chose stays.
      const name = String((b as Record<string, unknown>).name || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40) || null;
      const [row] = playing
        ? await sql`update party.tvs set seen_at = now(), playing_at = now(), label = coalesce(label, ${name}) where tv_id = ${tv} returning user_id`
        : await sql`update party.tvs set seen_at = now(), label = coalesce(label, ${name}) where tv_id = ${tv} returning user_id`;
      if (!row) return json(req, { linked: false, packs: [], pass: false, ...(await ticketFor(tv, b, null)) });
      // One purchase covers PLAY_AT_ONCE screens playing paid games at the same moment. A screen beyond that is
      // told so; it finishes the game it is in and cannot start another paid one until a screen frees up.
      const [others] = await sql`select count(*)::int as n from party.tvs where user_id = ${row.user_id} and tv_id <> ${tv} and playing_at > now() - interval '3 minutes'`;
      // A screen linked to an admin account also shows the held-back packs (for testing before their release).
      const [adm] = await sql`select 1 from party.admins a join auth.users u on lower(u.email) = a.email where u.id = ${row.user_id} and u.email_confirmed_at is not null`;
      const atOnce = adm ? ADMIN_AT_ONCE : PLAY_AT_ONCE;
      const own = await owned(row.user_id);
      return json(req, { linked: true, admin: !!adm, ...own, busy: others.n >= atOnce, atOnce, ...(await ticketFor(tv, b, own)) });
    }
    // Survey games send what real players typed, so the boards can be rebuilt from real answers. Only counts are
    // kept: the question, the answer as typed (lower case, 30 characters at most), which board answer it matched,
    // and how many times it has been said. Nothing about who said it, which TV, or when beyond the day.
    if (b.action === "survey") {
      const q = String(b.q || "").slice(0, 140).trim();
      const list = Array.isArray((b as Record<string, unknown>).answers) ? ((b as Record<string, unknown>).answers as unknown[]).slice(0, 40) : [];
      if (q.length < 8 || !list.length) return json(req, { ok: false }, 400);
      // A whole evening of one house's answers fits many times over.
      if (over("s:" + from(req), 1500, 60, list.length) || (await full("survey_answers", SURVEY_MB))) return json(req, { ok: false }, 429);
      let n = 0;
      for (const x of list) {
        const t = String((x as Record<string, unknown>)?.t ?? "").toLowerCase().replace(/\s+/g, " ").trim().slice(0, 30);
        const i = Number((x as Record<string, unknown>)?.i);
        if (t.length < 2 || !/^[\p{L}\p{N} '&-]+$/u.test(t)) continue;
        await sql`insert into party.survey_answers (q, answer, hit) values (${q}, ${t}, ${Number.isInteger(i) && i >= 0 && i < 20 ? i : -1})
                  on conflict (q, answer) do update set n = party.survey_answers.n + 1, last_day = current_date, hit = excluded.hit`;
        n++;
      }
      return json(req, { ok: true, n });
    }
    const user = await userOf(req);
    if (!user) return json(req, { error: "Please sign in." }, 401);
    if (b.action === "me") {
      const tvs = await sql`select tv_id, label, linked_at, seen_at from party.tvs where user_id = ${user.id} order by linked_at desc`;
      const adm = await isAdmin(user);
      // Stripe has a page to show only for people it keeps a customer for: those with a subscription, not a one-time buyer.
      const [cust] = await sql`select 1 from party.purchases where user_id = ${user.id} and stripe_customer is not null limit 1`;
      return json(req, { email: user.email, admin: adm, manage: !!cust, ...(await owned(user.id)), tvs: tvs.map((t) => ({ id: t.tv_id.slice(0, 6), label: t.label, linked_at: t.linked_at, seen_at: t.seen_at })), maxScreens: adm ? ADMIN_SCREENS : MAX_SCREENS, atOnce: adm ? ADMIN_AT_ONCE : PLAY_AT_ONCE, selling: !!STRIPE, test: STRIPE.startsWith("sk_test_") || STRIPE.startsWith("rk_test_") });
    }
    if (b.action === "link") {
      if (!tv) return json(req, { error: "bad tv id" }, 400);
      const max = (await isAdmin(user)) ? ADMIN_SCREENS : MAX_SCREENS, label = String(b.label || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40) || null;
      // One at a time for each account, so the count is right.
      const linked = await sql.begin(async (tx) => {
        await tx`select pg_advisory_xact_lock(hashtext(${"party:" + user.id}))`;
        const [{ n }] = await tx`select count(*)::int as n from party.tvs where user_id = ${user.id} and tv_id <> ${tv}`;
        const [mine] = await tx`select 1 from party.tvs where tv_id = ${tv} and user_id = ${user.id}`;
        if (!mine && n >= max) return false;
        await tx`insert into party.tvs (tv_id, user_id, label) values (${tv}, ${user.id}, ${label}) on conflict (tv_id) do update set user_id = excluded.user_id, linked_at = now(), label = coalesce(excluded.label, party.tvs.label)`;
        return true;
      });
      if (!linked) return json(req, { error: `This account already has ${max} screens linked. Remove one on your account page first.` }, 400);
      return json(req, { ok: true });
    }
    // The account page lets people give a screen their own name ("Living room TV").
    if (b.action === "rename") {
      const label = String(b.label || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40) || null;
      await sql`update party.tvs set label = ${label} where user_id = ${user.id} and left(tv_id, 6) = ${String(b.id || "")}`;
      return json(req, { ok: true });
    }
    if (b.action === "unlink") {
      await sql`delete from party.tvs where user_id = ${user.id} and left(tv_id, 6) = ${String(b.id || "")}`;
      return json(req, { ok: true });
    }
    if (b.action === "checkout") {
      const item = Object.hasOwn(ITEMS, String(b.item)) ? ITEMS[b.item] : null;
      if (!item || OFF_SALE.has(b.item)) return json(req, { error: "That is not on sale. Packs, the launch bundle and the weekend pass are." }, 400);
      if (!onSale(b.item)) return json(req, { error: "This pack is not on sale yet." }, 400);
      if (!STRIPE) return json(req, { error: "Buying is not open yet." }, 503);
      const back = okReturn(b.back || "");
      if (!back) return json(req, { error: "bad return address" }, 400);
      const have = await owned(user.id);
      if (PACKS.includes(b.item) && have.packs.includes(b.item)) return json(req, { error: "You already own this pack." }, 400);
      if (b.item === "bundle" && LAUNCH.every((p) => have.packs.includes(p))) return json(req, { error: "You already own every pack in the bundle." }, 400);
      if ((item.every || b.item === "pass_night") && have.pass) return json(req, { error: "You already have a pass that opens every game." }, 400);
      const form: Record<string, string> = {
        mode: item.every ? "subscription" : "payment",
        success_url: back + "?bought=" + b.item, cancel_url: back,
        client_reference_id: user.id, customer_email: user.email,
        "metadata[item]": b.item, "metadata[user_id]": user.id,
        "line_items[0][quantity]": "1",
        "line_items[0][price_data][currency]": "usd",
        "line_items[0][price_data][unit_amount]": String(item.cents),
        "line_items[0][price_data][product_data][name]": item.name,
        "line_items[0][price_data][product_data][description]": item.about,
        "line_items[0][price_data][tax_behavior]": "exclusive",
        allow_promotion_codes: "true",
      };
      if (item.every) { form["line_items[0][price_data][recurring][interval]"] = item.every; form["subscription_data[metadata][item]"] = b.item; form["subscription_data[metadata][user_id]"] = user.id; }
      else { form["payment_intent_data[metadata][item]"] = b.item; form["payment_intent_data[metadata][user_id]"] = user.id; }
      if (item.firstOff) {   // launch offer: a coupon for the first invoice only (Stripe does not allow it with promotion codes)
        const coupon = `cc-first-${item.firstOff}`;
        await stripe("coupons", { id: coupon, amount_off: String(item.firstOff), currency: "usd", duration: "once", name: "Launch offer: first year" })
          .catch((e) => { if (!/already exists/i.test(String(e?.message))) throw e; });
        delete form.allow_promotion_codes;
        form["discounts[0][coupon]"] = coupon;
      }
      if (Deno.env.get("PARTY_STRIPE_TAX") === "on") { form["automatic_tax[enabled]"] = "true"; }
      // A refused name or icon must never cost a sale: the plain page opens instead.
      const s = await stripe("checkout/sessions", { ...form, ...BRAND }, BRAND_VERSION)
        .catch((e) => { console.error("checkout branding refused", e); return stripe("checkout/sessions", form); });
      return json(req, { url: s.url });
    }
    // A gift code: the Party Pass for a set number of days, or a pack (or everything) to keep. No card needed.
    if (b.action === "redeem") {
      const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (code.length < 8 || code.length > 24) return json(req, { error: "That code does not look right. Check it and try again." }, 400);
      // What they own is looked up before the locks below, never in the middle: this function has two database connections,
      // and people using codes at the same moment must not wait for each other.
      const have = await owned(user.id);
      const msg = await sql.begin(async (tx) => {
        await tx`select pg_advisory_xact_lock(hashtext(${"party:" + user.id}))`;   // one code at a time for each account, so two passes add up
        const [g] = await tx`select * from party.gift_codes where code = ${code} for update`;
        if (!g) return "We could not find that code. Check it and try again.";
        if (g.expires_at && new Date(g.expires_at).getTime() < Date.now()) return "That code has expired.";
        const [used] = await tx`select 1 from party.gift_redemptions where code = ${code} and user_id = ${user.id}`;
        if (used) return "You have already used that code.";
        if (g.uses >= g.max_uses) return "That code has already been used.";
        if (g.grants === "pass") {
          const [sub] = await tx`select 1 from party.purchases where user_id = ${user.id} and item in ('pass_month','pass_year') and status in ('active','past_due')`;
          if (sub) return "You already have a Party Pass. Keep this code for when it ends.";
          const [old] = await tx`select id, period_end from party.purchases where user_id = ${user.id} and item = 'pass_gift' and status = 'active' order by period_end desc limit 1`;
          const from = old && new Date(old.period_end).getTime() > Date.now() ? new Date(old.period_end).getTime() : Date.now();
          const end = new Date(from + g.days * 864e5);
          if (old) await tx`update party.purchases set period_end = ${end}, gift_code = ${code}, updated_at = now() where id = ${old.id}`;
          else await tx`insert into party.purchases (user_id, item, status, livemode, period_end, gift_code) values (${user.id}, 'pass_gift', 'active', true, ${end}, ${code})`;
        } else {
          if (g.grants === "everything" ? have.packs.length === PACKS.length : g.grants === "bundle" ? LAUNCH.every((p) => have.packs.includes(p)) : have.packs.includes(g.grants)) return "You already own what this code gives.";
          await tx`insert into party.purchases (user_id, item, status, livemode, gift_code) values (${user.id}, ${g.grants}, 'paid', true, ${code})`;
        }
        await tx`insert into party.gift_redemptions (code, user_id) values (${code}, ${user.id})`;
        await tx`update party.gift_codes set uses = uses + 1 where code = ${code}`;
        return "";
      });
      if (msg) return json(req, { error: msg }, 400);
      return json(req, { ok: true, ...(await owned(user.id)) });
    }
    // Making and listing gift codes: only for the people in party.admins.
    if (b.action === "gifts" || b.action === "mint") {
      if (!(await isAdmin(user))) return json(req, { error: "Not allowed." }, 403);
      if (b.action === "mint") {
        const x = b as Record<string, unknown>;
        const grants = String(x.grants || ""), n = Math.min(200, Math.max(1, Number(x.count) || 1));
        if (!["pass", ...PACKS, "bundle", "everything"].includes(grants)) return json(req, { error: "Unknown gift." }, 400);
        const days = grants === "pass" ? Math.min(3660, Math.max(1, Number(x.days) || 365)) : null;
        const maxUses = Math.min(100000, Math.max(1, Number(x.uses) || 1));
        const exp = x.expires ? new Date(String(x.expires)) : null;
        if (exp && isNaN(exp.getTime())) return json(req, { error: "Bad expiry date." }, 400);
        const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", made: string[] = [];
        for (let i = 0; i < n; i++) {
          const r = new Uint8Array(8); crypto.getRandomValues(r);
          const code = "PARTY" + [...r].map((v) => A[v % A.length]).join("");
          await sql`insert into party.gift_codes (code, grants, days, max_uses, expires_at, note, created_by) values (${code}, ${grants}, ${days}, ${maxUses}, ${exp}, ${String(x.note || "").slice(0, 80) || null}, ${user.email})`;
          made.push(code);
        }
        return json(req, { made });
      }
      const rows = await sql`select code, grants, days, max_uses, uses, expires_at, note, created_at from party.gift_codes order by created_at desc limit 500`;
      return json(req, { codes: rows });
    }
    if (b.action === "portal") {
      const [row] = await sql`select stripe_customer from party.purchases where user_id = ${user.id} and stripe_customer is not null order by created_at desc limit 1`;
      const back = okReturn(b.back || "");
      if (!row || !back) return json(req, { error: "Nothing to manage yet." }, 400);
      const s = await stripe("billing_portal/sessions", { customer: row.stripe_customer, return_url: back });
      return json(req, { url: s.url });
    }
    return json(req, { error: "Unknown action." }, 400);
  } catch (e) {
    console.error(e);
    return json(req, { error: "Something went wrong. Try again in a minute." }, 500);   // the details are for our log, not for whoever asked
  }
});
