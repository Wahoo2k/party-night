// Stripe tells us when a Couch Commotion payment succeeds, a subscription changes or ends, or a charge is refunded or disputed.
// The endpoint in the Stripe dashboard has to send: checkout.session.completed, checkout.session.async_payment_succeeded,
// customer.subscription.created, .updated and .deleted, charge.refunded, charge.dispute.funds_withdrawn, charge.dispute.funds_reinstated.
// The signature on every message is checked against the endpoint's signing secret before anything is recorded.
import postgres from "npm:postgres@3.4.5";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2 });
const SECRET = Deno.env.get("PARTY_STRIPE_WEBHOOK_SECRET") || "";
const ITEMS = ["gamenight", "family", "bignight", "bundle", "pass_night", "pass_year"];
const NIGHT_DAYS = 3;   // a weekend pass: every game for this many days from the moment it is paid

async function verified(body: string, header: string) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = parts.t, v1 = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!t || !v1.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${body}`)));
  const hex = [...mac].map((x) => x.toString(16).padStart(2, "0")).join("");
  return v1.some((sig) => sig.length === hex.length && [...sig].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}
const when = (s?: number | null) => (s ? new Date(s * 1000).toISOString() : null);
// "unpaid" is Stripe giving up on the card for this period, so it closes the pass; a later payment sends "active" and opens it again.
const subStatus = (s: string) => (s === "active" || s === "trialing" ? "active" : s === "past_due" ? "past_due" : "canceled");
// Messages can arrive in any order. When money has gone back, or a subscription has ended, a note of it is kept (in the
// same table as the messages, id "gone:<payment or subscription>"), so a purchase or an "active" message that turns up
// afterwards does not open the games again.
const gone = (id: string) => "gone:" + id;

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  if (!SECRET) return new Response("not configured", { status: 503 });
  const body = await req.text();
  if (!(await verified(body, req.headers.get("stripe-signature") || ""))) return new Response("bad signature", { status: 400 });
  const ev = JSON.parse(body), o = ev.data?.object || {};
  try {
    // All or nothing: if this function is stopped halfway, the message is not marked as seen and Stripe's next try counts.
    // It used to be marked first, so a stop between the two steps meant someone had paid and never got their games.
    return await sql.begin(async (tx) => {
    const fresh = await tx`insert into party.stripe_events (id, type) values (${ev.id}, ${ev.type}) on conflict do nothing returning id`;
    if (!fresh.length) return new Response("seen", { status: 200 });   // Stripe repeats messages; each counts once
    // A delayed payment method (a bank debit) completes checkout unpaid and pays later in its own message.
    if ((ev.type === "checkout.session.completed" && o.payment_status !== "unpaid") || ev.type === "checkout.session.async_payment_succeeded") {
      const item = o.metadata?.item, user = o.metadata?.user_id || o.client_reference_id;
      if (ITEMS.includes(item) && user) {
        const sub = typeof o.subscription === "string" ? o.subscription : null;
        const until = item === "pass_night" ? new Date(Date.now() + NIGHT_DAYS * 864e5).toISOString() : null;
        const pay = typeof o.payment_intent === "string" ? o.payment_intent : null;
        await tx`select pg_advisory_xact_lock(hashtext(${gone(sub || pay || o.id)}))`;
        const [back] = await tx`select 1 from party.stripe_events where id = ${gone(sub || pay || o.id)}`;
        await tx`insert into party.purchases (user_id, item, status, livemode, stripe_customer, stripe_session, stripe_subscription, stripe_payment_intent, period_end)
                  values (${user}, ${item}, ${back ? (sub ? "canceled" : "refunded") : sub ? "active" : "paid"}, ${!!ev.livemode}, ${o.customer || null}, ${o.id}, ${sub}, ${pay}, ${until})
                  on conflict (stripe_session) do nothing`;
      }
    } else if (ev.type === "customer.subscription.updated" || ev.type === "customer.subscription.deleted" || ev.type === "customer.subscription.created") {
      const end = o.current_period_end ?? o.items?.data?.[0]?.current_period_end ?? null;
      await tx`select pg_advisory_xact_lock(hashtext(${gone(o.id)}))`;
      if (ev.type === "customer.subscription.deleted") await tx`insert into party.stripe_events (id, type) values (${gone(o.id)}, 'ended') on conflict do nothing`;
      const [ended] = await tx`select 1 from party.stripe_events where id = ${gone(o.id)}`;
      const status = ended ? "canceled" : subStatus(o.status);
      await tx`update party.purchases set status = ${status}, period_end = ${when(end)}, updated_at = now() where stripe_subscription = ${o.id}`;
    } else if (ev.type === "charge.refunded" && o.refunded && o.payment_intent) {
      await tx`select pg_advisory_xact_lock(hashtext(${gone(o.payment_intent)}))`;
      await tx`insert into party.stripe_events (id, type) values (${gone(o.payment_intent)}, 'refund') on conflict (id) do update set type = 'refund'`;
      await tx`update party.purchases set status = 'refunded', updated_at = now() where stripe_payment_intent = ${o.payment_intent} and status = 'paid'`;
    } else if (ev.type === "charge.dispute.funds_withdrawn" && typeof o.payment_intent === "string") {
      // The buyer's bank took the money back (a chargeback): the pack closes, as after a refund. A question from the bank
      // that moves no money sends other messages and changes nothing here.
      await tx`select pg_advisory_xact_lock(hashtext(${gone(o.payment_intent)}))`;
      await tx`insert into party.stripe_events (id, type) values (${gone(o.payment_intent)}, 'dispute') on conflict (id) do nothing`;
      await tx`update party.purchases set status = 'refunded', updated_at = now() where stripe_payment_intent = ${o.payment_intent} and status = 'paid'`;
    } else if (ev.type === "charge.dispute.funds_reinstated" && typeof o.payment_intent === "string") {
      // The dispute was won and the money is ours again: the pack opens again, unless it was refunded as well.
      const won = await tx`delete from party.stripe_events where id = ${gone(o.payment_intent)} and type = 'dispute' returning id`;
      if (won.length) await tx`update party.purchases set status = 'paid', updated_at = now() where stripe_payment_intent = ${o.payment_intent} and status = 'refunded'`;
    }
    return new Response("ok", { status: 200 });
    });
  } catch (e) {
    console.error(e);
    return new Response("error", { status: 500 });   // Stripe will send it again
  }
});
