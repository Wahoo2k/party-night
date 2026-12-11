// Fill in the Funny reads the players' answers aloud in a robot voice (Tom, 11 Dec 2026: a trial in this one game).
// The TV sends the answers on screen (up to 10, each up to 45 characters); each is checked by the same word filter the
// phones use, spoken by Google's text-to-speech, made robotic (robot.js) and sent back as a WAV. Nothing typed is kept:
// no text is stored or logged. One usage row per request holds only the number of characters, so the month can be
// capped below the free tier (VOICE_CAP). Secret: GOOGLE_TTS_KEY (Tom's; the switch in js/robovoice.js stays off
// until it is set and this is deployed).
import postgres from "npm:postgres@3.4.5";
import { isRude } from "./names.js";
import { robotWav } from "./robot.js";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2 });
const KEY = Deno.env.get("GOOGLE_TTS_KEY") || "";
const VOICE = Deno.env.get("VOICE_NAME") || "en-US-Standard-B";
const CAP = Number(Deno.env.get("VOICE_CAP") || 3_500_000);   // characters a month; Google's free tier is 4 million
const ORIGINS = ["https://couchcommotion.com", "https://www.couchcommotion.com", "https://wahoo2k.github.io"];
const MAX_TEXTS = 10, MAX_LEN = 45;

const allowed = (o: string) => ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o) || /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(o);
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": allowed(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" } });
// The same tidying the game does to an answer (cleanAnswer in js/games/funny.js).
const tidy = (t: unknown) => String(t ?? "").normalize("NFKC").replace(/[\p{Cc}\p{Cf}]/gu, "").replace(/[<>{}\[\]\\`]/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_LEN);

// A light brake per caller, so the function can't be used as a free speech service (each server copy keeps its own).
const seen = new Map<string, number[]>();
function busy(ip: string) {
  const now = Date.now(), t = (seen.get(ip) || []).filter(x => now - x < 600_000);
  t.push(now); seen.set(ip, t);
  if (seen.size > 5000) seen.clear();
  return t.length > 80;   // a 10-player game asks about 21 times in 25 minutes
}

const b64 = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function speak(text: string) {
  const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(KEY)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input: { text }, voice: { languageCode: "en-US", name: VOICE }, audioConfig: { audioEncoding: "LINEAR16", sampleRateHertz: 16000, pitch: -4, speakingRate: 0.95 } }),
  });
  if (!r.ok) throw new Error("tts " + r.status);
  const { audioContent } = await r.json();
  return b64(robotWav(unb64(audioContent)));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "POST only" }, 405);
  if (!allowed(req.headers.get("origin") || "")) return json(req, { error: "Not allowed" }, 403);
  if (!KEY) return json(req, { error: "Voice not set up" }, 503);
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  if (busy(ip)) return json(req, { error: "Too many" }, 429);
  // deno-lint-ignore no-explicit-any
  let b: any = {};
  try { b = JSON.parse(await req.text()); } catch { /* empty */ }
  const texts = (Array.isArray(b.texts) ? b.texts : []).slice(0, MAX_TEXTS).map(tidy);
  // The word filter runs here before anything is voiced, even though the phones already ran it.
  const ok = texts.map((t: string) => !!t && /[\p{L}\p{N}]/u.test(t) && !isRude(t));
  const chars = texts.reduce((n: number, t: string, i: number) => n + (ok[i] ? t.length : 0), 0);
  if (!chars) return json(req, { clips: texts.map(() => null) });
  try {
    const [{ used }] = await sql`select coalesce(sum(n), 0)::int as used from party.events where kind = 'voice' and at >= date_trunc('month', now())`;
    if (used + chars > CAP) return json(req, { error: "Monthly limit" }, 429);
    await sql`insert into party.events (kind, game, n, team) values ('voice', 'funny', ${chars}, false)`;
    const clips = await Promise.all(texts.map((t: string, i: number) => (ok[i] ? speak(t).catch(e => { console.error(String(e)); return null; }) : null)));
    return json(req, { clips });
  } catch (e) {
    console.error(String(e));
    return json(req, { error: "Server error" }, 500);
  }
});
