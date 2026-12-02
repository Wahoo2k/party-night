// A to Boom's word bank (Tom, 2 Dec). "add": a TV sends the words the room let stand in one round (no names, no game
// details). "list": the words of one category that two or more TVs have used. The TV id is only kept as a short
// one-way scrambled code, so the table can count TVs but not point back to one.
import postgres from "npm:postgres@3.4.5";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2 });
const ORIGINS = ["https://couchcommotion.com", "https://www.couchcommotion.com", "https://wahoo2k.github.io"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
};
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" } });
const tidy = (v: unknown, n: number) => String(v ?? "").toLowerCase().normalize("NFKC").replace(/[^a-z0-9 '&.-]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
async function scramble(tv: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("cc-words:" + tv));
  return [...new Uint8Array(d)].slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  // deno-lint-ignore no-explicit-any
  let b: any = {};
  try { b = JSON.parse(await req.text()); } catch { /* empty */ }
  try {
    const cat = tidy(b.cat, 60);
    if (!cat) return json(req, { error: "No category" }, 400);
    if (b.action === "list") {
      const rows = await sql`select word from party.word_seen where cat = ${cat} group by word having count(*) >= 2 order by count(*) desc limit 3000`;
      return json(req, { words: rows.map(r => r.word) });
    }
    if (b.action === "add") {
      const tv = String(b.tv ?? "").slice(0, 80);
      if (tv.length < 8) return json(req, { error: "No TV" }, 400);
      const words = [...new Set((Array.isArray(b.words) ? b.words : []).slice(0, 40).map((w: unknown) => tidy(w, 40)).filter((w: string) => w.length >= 2 && /[a-z]/.test(w) && !/(https?|www\.|\.com)/.test(w)))];
      if (!words.length) return json(req, { ok: true, n: 0 });
      const code = await scramble(tv);
      await sql`insert into party.word_seen ${sql(words.map(w => ({ cat, word: w, tv: code })), "cat", "word", "tv")} on conflict do nothing`;
      return json(req, { ok: true, n: words.length });
    }
    return json(req, { error: "Unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json(req, { error: "Server error" }, 500);
  }
});
