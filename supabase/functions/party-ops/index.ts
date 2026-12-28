// Couch Commotion operations: usage counts from the TV, phones and website; the switches the admin page controls
// (games turned off, a banner message); and the admin page's own numbers. Counts hold no names and no email: an
// event is a kind, a time, a random id for the screen it came from, and a few short labels. "team" marks our own
// testing (screens linked to an admin account, phones in their rooms, devices marked from the admin page), so the
// admin page can show customers only.
import postgres from "npm:postgres@3.4.5";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2 });
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const STRIPE = Deno.env.get("PARTY_STRIPE_SECRET_KEY") || "";
const TZ = "America/New_York";
const ORIGINS = ["https://couchcommotion.com", "https://www.couchcommotion.com", "https://wahoo2k.github.io", "https://toolshedapps.com", "https://www.toolshedapps.com"];
const KINDS = ["view", "click", "signin", "unlock", "checkout", "bought", "tv_open", "start", "end", "quit", "try", "lock", "join", "error", "report", "fps", "cliplab", "lag", "ticket"];   // cliplab: the clip test's results per clip (js/cliplab.js), admin-linked screens only; lag: Pie Panic's phone-to-TV round trips (js/games/pie.js); ticket: a phone's count of play tickets it could not use (js/play.js)
const PACKS = ["gamenight", "family", "bignight", "mystery", "showtime", "quiet", "stakes", "wild"];
const CENTS: Record<string, number> = { gamenight: 1199, family: 1199, bignight: 1199, bundle: 2999, pass_night: 499, pass_year: 3999 };

const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });
const short = (v: unknown, n: number) => (v === undefined || v === null ? null : String(v).replace(/[\u0000-\u001f]/g, " ").slice(0, n) || null);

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
const EVENTS_MB = 60;   // the most room usage counts may take

async function userOf(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token || token === ANON) return null;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: `Bearer ${token}`, apikey: ANON } });
  if (!r.ok) return null;
  const u = await r.json();
  const email = String(u?.email || "").toLowerCase();
  return u?.id && email ? { id: u.id as string, email, sure: !!u.email_confirmed_at } : null;
}
async function adminOf(req: Request) {
  const u = await userOf(req);
  if (!u || !u.sure) return null;   // admins are matched by email, so the email must be proved
  const [adm] = await sql`select 1 from party.admins where email = ${u.email}`;
  return adm ? u : null;
}
async function flags() {
  const rows = await sql`select key, value from party.flags where key in ('off', 'banner')`;
  const f: Record<string, unknown> = { off: [], banner: null };
  for (const r of rows) f[r.key] = r.value;
  return f;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  // deno-lint-ignore no-explicit-any
  let b: any = {};
  try { b = JSON.parse(await req.text()) || {}; } catch { /* empty body */ }
  try {
    // Anyone: what is switched off, and the banner.
    if (b.action === "flags") return json(req, await flags());
    // Anyone: usage counts. At most 25 events a call, every field cut short, unknown kinds dropped.
    if (b.action === "ev") {
      const sid = short(b.sid, 40);
      let list = Array.isArray(b.events) ? b.events.slice(0, 25) : [];
      // The busiest minute so far had 42 counts from all screens together and the busiest day 657 (27 Dec).
      if (list.length && (over("m:" + from(req), 400, 1, list.length) || over("d:" + from(req), 8000, 1440, list.length) || (await full("events", EVENTS_MB)))) list = [];
      for (const e of list) {
        if (!KINDS.includes(e?.k)) continue;
        let data = e.d && typeof e.d === "object" && !Array.isArray(e.d) && JSON.stringify(e.d).length <= 600 ? e.d : null;
        // The admin page's queries read these as numbers; one text value would break the whole page, so drop them.
        if (data && Object.keys(data).some((k) => ["f", "ms", "low", "st", "secs"].includes(k) && data[k] !== null && !(typeof data[k] === "number" && Math.abs(data[k]) < 1e9))) data = null;
        if (data && data.st != null && !Number.isInteger(data.st)) data = null;
        await sql`insert into party.events (kind, sid, game, n, dev, os, app, page, label, data, team)
                  values (${e.k}, ${sid}, ${short(e.g, 24)}, ${Number.isFinite(+e.n) ? Math.round(+e.n) : null}, ${short(e.dev, 12)}, ${short(e.os, 16)}, ${short(e.app, 16)}, ${short(e.page, 40)}, ${short(e.label, e.k === "report" ? 500 : 160)}, ${data ? sql.json(data) : null}, ${e.t === 1})`.catch(() => {});
      }
      return json(req, { ok: true, flags: await flags() });
    }

    // A signed-in person opened the Couch Commotion account page. The sign-in system is shared with our other apps,
    // so this is how we know which accounts are Couch Commotion's.
    if (b.action === "hello") {
      const u = await userOf(req);
      if (u) await sql`insert into party.members (user_id) values (${u.id}) on conflict (user_id) do update set seen_at = now()`;
      return json(req, { ok: !!u });
    }

    const admin = await adminOf(req);
    if (!admin) return json(req, { error: "Not allowed." }, 403);

    if (b.action === "overview") {
      const days = Math.min(90, Math.max(1, Number(b.days) || 30));
      const since = sql`now() - make_interval(days => ${days})`;
      const day = sql`(at at time zone ${TZ})::date`;
      // Whose counts: customers only (the default), our own testing only, or everyone. Purchases by admin accounts
      // count as ours.
      const who = ["all", "team"].includes(b.who) ? b.who : "customers";
      const ev = who === "team" ? sql`and team` : who === "customers" ? sql`and not team` : sql``;
      const mine = sql`(select u.id from auth.users u join party.admins a on lower(u.email) = a.email where u.email_confirmed_at is not null)`;
      const pu = who === "team" ? sql`and user_id in ${mine}` : who === "customers" ? sql`and user_id not in ${mine}` : sql``;
      const us = who === "team" ? sql`where m.user_id in ${mine}` : who === "customers" ? sql`where m.user_id not in ${mine}` : sql``;
      const [funnelE, salesDay, items, games, bought, tvDev, phoneDev, pages, clicks, share, errors, reports, users, purchases, fl, totals, fps] = await Promise.all([
        sql`select ${day} as day, count(distinct sid) filter (where kind = 'view') as visitors, count(distinct sid) filter (where kind = 'tv_open') as screens,
                   count(distinct sid) filter (where kind = 'signin') as signins, count(*) filter (where kind = 'checkout') as checkouts
            from party.events where at > ${since} ${ev} and kind in ('view','tv_open','signin','checkout') group by 1 order by 1 desc`,
        sql`select (created_at at time zone ${TZ})::date as day, count(*) as paid, coalesce(sum(case when status = 'refunded' then 0 else case item when 'bundle' then 2999 when 'pass_night' then 499 when 'pass_year' then 3999 else 1199 end end), 0) as cents
            from party.purchases where livemode and stripe_session is not null and created_at > now() - make_interval(days => ${days}) ${pu} group by 1 order by 1 desc`,
        sql`select item, count(*) as n, count(*) filter (where status = 'refunded') as refunded from party.purchases where livemode and stripe_session is not null and created_at > now() - make_interval(days => ${days}) ${pu} group by 1 order by 2 desc`,
        sql`select game, count(*) filter (where kind = 'start') as starts, round(avg(n) filter (where kind = 'start'), 1) as players, count(*) filter (where kind = 'end') as finished,
                   count(*) filter (where kind = 'quit') as quit, count(*) filter (where kind = 'try') as tries, count(*) filter (where kind = 'lock') as locks,
                   count(distinct sid) filter (where kind = 'unlock') as unlocks, count(*) filter (where kind = 'error') as errors,
                   round(avg((data->>'secs')::numeric) filter (where kind = 'end') / 60, 1) as minutes
            from party.events where at > ${since} ${ev} and game is not null and kind in ('start','end','quit','try','lock','unlock','error') group by 1 order by 2 desc`,
        // Phones that scanned a locked game's code and then paid: which game sent them.
        sql`select u.game, count(distinct u.sid) as n from party.events u join party.events p on p.sid = u.sid and p.kind = 'bought' and p.at > u.at
            where u.kind = 'unlock' and u.game is not null and u.at > ${since} ${who === "team" ? sql`and u.team` : who === "customers" ? sql`and not u.team` : sql``} group by 1`,
        sql`select coalesce(dev,'?') as dev, coalesce(os,'?') as os, coalesce(app,'?') as app, count(distinct sid) as n from party.events where kind = 'tv_open' and at > ${since} ${ev} group by 1,2,3 order by 4 desc`,
        sql`select coalesce(dev,'?') as dev, coalesce(os,'?') as os, coalesce(app,'?') as app, count(distinct sid) as n from party.events where kind = 'join' and at > ${since} ${ev} group by 1,2,3 order by 4 desc`,
        sql`select coalesce(page,'?') as page, count(*) as views, count(distinct sid) as visitors from party.events where kind = 'view' and at > ${since} ${ev} group by 1 order by 2 desc limit 30`,
        sql`select coalesce(label,'?') as label, count(*) as n, count(distinct sid) as visitors from party.events where kind = 'click' and at > ${since} ${ev} group by 1 order by 2 desc limit 40`,
        sql`select count(distinct sid) as n from party.events where kind = 'view' and at > ${since} ${ev} and data->>'from' = 'share'`,
        sql`select coalesce(label,'?') as message, coalesce(page,'?') as place, game, coalesce(os,'?') as os, coalesce(app,'?') as app, count(*) as n, count(distinct sid) as screens, max(at) as last
            from party.events where kind = 'error' and at > ${since} ${ev} group by 1,2,3,4,5 order by max(at) desc limit 60`,
        sql`select at, label as text, game, page as place, os, app from party.events where kind = 'report' and at > ${since} ${ev} order by at desc limit 60`,
        sql`select u.id, u.email, m.first_at as created_at, m.seen_at as last_sign_in_at,
                   (select coalesce(json_agg(json_build_object('id', p.id, 'item', p.item, 'status', p.status, 'at', p.created_at, 'ends', p.period_end, 'gift', p.gift_code is not null or p.stripe_session is null, 'live', p.livemode, 'stripe', p.stripe_payment_intent is not null) order by p.created_at), '[]'::json) from party.purchases p where p.user_id = u.id) as purchases,
                   (select count(*) from party.tvs t where t.user_id = u.id and t.removed_at is null) as screens,
                   (select max(t.playing_at) from party.tvs t where t.user_id = u.id) as last_played
            from party.members m join auth.users u on u.id = m.user_id ${us}
            order by m.first_at desc limit 500`,
        sql`select count(*) as n from party.purchases where livemode and stripe_session is not null ${pu}`,
        flags(),
        sql`select count(*) as events, min(at) as first, count(*) filter (where team) as team, pg_total_relation_size('party.events') > ${EVENTS_MB * 1048576}::bigint as full from party.events`,
        // Frame rates from our own test screens (js/fpsmeter.js): each game step on each kind of box, slowest first.
        // Only admin-linked screens send these, so the "whose counts" switch doesn't apply.
        sql`select game, page as step, coalesce(data->>'m', os, '?') as box, app,
                   round(sum((data->>'f')::numeric) * 1000 / nullif(sum((data->>'ms')::numeric), 0)) as avg,
                   min((data->>'low')::numeric) as low, sum((data->>'st')::numeric) as freezes,
                   round(sum((data->>'ms')::numeric) / 1000) as secs, count(distinct sid) as screens, max(at) as last
            from party.events where kind = 'fps' and at > ${since} and (data->>'ms')::numeric > 0
            group by 1, 2, 3, 4 order by 6 asc nulls last, 5 asc limit 300`,
      ]);
      // Old counts are dropped after a year.
      sql`delete from party.events where at < now() - interval '365 days'`.catch(() => {});
      return json(req, { days, who, email: admin.email, funnel: funnelE, salesDay, items, games, bought, tvDev, phoneDev, pages, clicks, share: share[0]?.n || 0, errors, reports, users, allSales: purchases[0]?.n || 0, flags: fl, totals: totals[0], fps, stripe: STRIPE ? (/_test_/.test(STRIPE) ? "test" : "live") : "off", packs: PACKS, cents: CENTS });
    }

    if (b.action === "setflags") {
      if (Array.isArray(b.off)) { const off = b.off.map((x: unknown) => String(x).slice(0, 24)).filter((x: string) => /^[a-z0-9]+$/.test(x)).slice(0, 100); await sql`insert into party.flags (key, value) values ('off', ${sql.json(off)}) on conflict (key) do update set value = excluded.value, updated_at = now()`; }
      if (b.banner !== undefined) { const text = short(b.banner, 140); await sql`insert into party.flags (key, value) values ('banner', ${sql.json(text ? { text } : null)}) on conflict (key) do update set value = excluded.value, updated_at = now()`; }
      return json(req, { ok: true, flags: await flags() });
    }

    // Give an account a pack, the bundle, or a pass for a number of days. The person must have signed in once.
    if (b.action === "grant") {
      const email = String(b.email || "").trim().toLowerCase(), what = String(b.what || "");
      const [u] = await sql`select id from auth.users where lower(email) = ${email}`;
      if (!u) return json(req, { error: "No account with that email yet. Ask them to sign in once on the account page, or make a gift code." }, 400);
      if (what === "pass") {
        const d = Math.min(3660, Math.max(1, Number(b.days) || 365));
        await sql`insert into party.purchases (user_id, item, status, livemode, period_end) values (${u.id}, 'pass_gift', 'active', true, now() + make_interval(days => ${d}))`;
      } else if ([...PACKS, "bundle", "everything"].includes(what)) {
        await sql`insert into party.purchases (user_id, item, status, livemode) values (${u.id}, ${what}, 'paid', true)`;
      } else return json(req, { error: "Unknown thing to give." }, 400);
      await sql`insert into party.members (user_id) values (${u.id}) on conflict (user_id) do nothing`;
      return json(req, { ok: true });
    }

    // Take something away that was given (not bought), or refund a one-time payment through Stripe.
    if (b.action === "revoke" || b.action === "refund") {
      const [p] = await sql`select id, item, status, stripe_payment_intent, stripe_session, stripe_subscription from party.purchases where id = ${Math.round(Number(b.id)) || 0}`;
      if (!p) return json(req, { error: "That purchase is gone." }, 400);
      if (b.action === "revoke") {
        if (p.stripe_session) return json(req, { error: "That one was paid for. Refund it instead." }, 400);
        await sql`delete from party.purchases where id = ${p.id}`;
        return json(req, { ok: true });
      }
      if (!STRIPE) return json(req, { error: "Stripe is not connected." }, 503);
      if (p.stripe_subscription || !p.stripe_payment_intent) return json(req, { error: "Subscriptions are refunded and cancelled in the Stripe dashboard." }, 400);
      if (p.status === "refunded") return json(req, { error: "Already refunded." }, 400);
      const r = await fetch("https://api.stripe.com/v1/refunds", { method: "POST", headers: { Authorization: `Bearer ${STRIPE}`, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ payment_intent: p.stripe_payment_intent }) });
      const j = await r.json();
      if (!r.ok) return json(req, { error: j?.error?.message || "Stripe refused the refund." }, 400);
      await sql`update party.purchases set status = 'refunded', updated_at = now() where id = ${p.id} and status = 'paid'`;
      return json(req, { ok: true });
    }
    return json(req, { error: "Unknown action." }, 400);
  } catch (e) {
    console.error(e);
    return json(req, { error: "Something went wrong. The function's log in Supabase says what." }, 500);
  }
});
