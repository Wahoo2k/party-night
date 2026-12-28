// Screen access codes: a code typed on the TV that opens every game on that screen for a while, with no account.
// Used for app-store reviewers and demos. "use" spends a code for a screen; "check" says whether a screen has a pass.
import postgres from "npm:postgres@3.4.5";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2 });
const ORIGINS = ["https://couchcommotion.com", "https://www.couchcommotion.com", "https://wahoo2k.github.io"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const ALL_TRIES = 2000;   // wrong and right codes from everyone, in an hour
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

// These addresses are open to the whole internet, and the database is shared with our other apps, so nobody may fill it.
// Two brakes: a count per caller, kept only in this function's memory (never stored), and a size past which nothing more is saved.
// The caller is the address our host's front door saw (x-forwarded-for can hold anything the caller wrote). Without one, only the size counts.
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  // deno-lint-ignore no-explicit-any
  let b: any = {};
  try { b = JSON.parse(await req.text()) || {}; } catch { /* empty body */ }
  const tv = String(b.tv || "").slice(0, 60);
  if (!/^[A-Za-z0-9]{20,60}$/.test(tv)) return json(req, { error: "Unknown screen." }, 400);
  try {
    if (b.action === "check") {
      const [p] = await sql`select until from party.tv_passes where tv_id = ${tv} and until > now()`;
      return json(req, { pass: !!p, until: p?.until || null });
    }
    if (b.action === "use") {
      // A screen gets ten tries an hour, so codes cannot be guessed. The screen's id is whatever the caller says it is, so
      // the place the call comes from gets a limit too, and all callers together get one.
      if (over("c:" + from(req), 30, 60)) return json(req, { error: "Too many tries. Wait an hour and try again." }, 429);
      await sql`delete from party.code_tries where at < now() - interval '1 day'`;
      const [{ all }] = await sql`select count(*)::int as all from party.code_tries where at > now() - interval '1 hour'`;
      if (all >= ALL_TRIES) return json(req, { error: "Too many tries. Wait an hour and try again." }, 429);
      const [{ n }] = await sql`select count(*)::int as n from party.code_tries where tv_id = ${tv} and at > now() - interval '1 hour'`;
      if (n >= 10) return json(req, { error: "Too many tries. Wait an hour and try again." }, 429);
      await sql`insert into party.code_tries (tv_id) values (${tv})`;
      const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 40);
      if (code.length < 6) return json(req, { error: "That code is not right." }, 400);
      const out = await sql.begin(async (tx) => {
        const [c] = await tx`select code, days, max_uses, uses, expires_at from party.screen_codes where code = ${code} for update`;
        if (!c || (c.expires_at && new Date(c.expires_at).getTime() < Date.now())) return { error: "That code is not right." };
        const [had] = await tx`select until from party.tv_passes where tv_id = ${tv} and code = ${code} and until > now()`;
        if (had) return { until: had.until };
        if (c.uses >= c.max_uses) return { error: "That code has been used up." };
        await tx`update party.screen_codes set uses = uses + 1 where code = ${code}`;
        const [p] = await tx`insert into party.tv_passes (tv_id, until, code) values (${tv}, now() + make_interval(days => ${c.days}), ${code})
                             on conflict (tv_id) do update set until = greatest(party.tv_passes.until, excluded.until), code = excluded.code returning until`;
        return { until: p.until };
      });
      if (out.error) return json(req, { error: out.error }, 400);
      return json(req, { pass: true, until: out.until });
    }
    return json(req, { error: "Unknown action." }, 400);
  } catch (e) {
    console.error(e);
    return json(req, { error: "Something went wrong. Try again." }, 500);
  }
});
