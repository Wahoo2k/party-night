// Tester flags with a picture of the TV (Tom, 1 Dec). Only a screen linked to an admin account (party.admins) can add
// one, so these are the owner's own playtests, never customers'. The picture is the TV as it looked when the flag was
// sent, so it can show player names: it stays here, readable only from the admin page, and only the last 300 are kept.
import postgres from "npm:postgres@3.4.5";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2 });
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const ORIGINS = ["https://couchcommotion.com", "https://www.couchcommotion.com", "https://wahoo2k.github.io"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", Vary: "Origin" };
};
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });
const short = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);

async function adminOf(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token || token === ANON) return false;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: `Bearer ${token}`, apikey: ANON } });
  if (!r.ok) return false;
  const u = await r.json();
  const email = String(u?.email || "").toLowerCase();
  if (!email || !u?.email_confirmed_at) return false;   // admins are matched by email, so the email must be proved
  const [adm] = await sql`select 1 from party.admins where email = ${email}`;
  return !!adm;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  // deno-lint-ignore no-explicit-any
  let b: any = {};
  try { b = JSON.parse(await req.text()) || {}; } catch { /* empty */ }
  try {
    if (b.action === "add") {
      const tv = short(b.tv, 80);
      const [ok] = tv ? await sql`select 1 from party.tvs t join auth.users u on u.id = t.user_id join party.admins a on a.email = lower(u.email) where t.tv_id = ${tv} and u.email_confirmed_at is not null` : [];
      if (!ok) return json(req, { error: "Not a tester screen" }, 403);
      // Only the letters a picture is made of: the admin page puts this in an <img>, and anything else could end the tag.
      const img = typeof b.img === "string" && b.img.length <= 700_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(b.img) ? b.img : null;
      const tags = Array.isArray(b.tags) ? b.tags.slice(0, 4).map((t: unknown) => short(t, 20)).filter(Boolean) : [];
      const [row] = await sql`insert into party.tester_flags (game, step, tags, note, img) values (${short(b.game, 30) || null}, ${short(b.step, 60) || null}, ${tags}, ${short(b.note, 400) || null}, ${img}) returning id`;
      await sql`delete from party.tester_flags where id <= ${row.id} - 300`;
      // 300 of the largest pictures would be 210 MB of a database three apps share. Past 60 MB the oldest pictures go; their notes stay.
      await sql`update party.tester_flags set img = null where img is not null and id in (select id from (select id, sum(length(img)) over (order by id desc) as mb from party.tester_flags where img is not null) x where mb > 60000000)`;
      return json(req, { ok: true, id: row.id });
    }
    if (!(await adminOf(req))) return json(req, { error: "Admins only" }, 403);
    if (b.action === "list") return json(req, { flags: await sql`select id, at, game, step, tags, note, img is not null as pic from party.tester_flags order by id desc limit 60` });
    if (b.action === "img") { const [r] = await sql`select img from party.tester_flags where id = ${Number(b.id) || 0}`; return json(req, { img: r?.img || null }); }
    return json(req, { error: "Unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json(req, { error: "Server error" }, 500);
  }
});
