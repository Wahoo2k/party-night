// Runs the server functions (supabase/functions/*/index.ts) on this computer against a throwaway Postgres made from
// supabase/party-schema.sql, with stand-ins for sign-in, Stripe and Resend. Nothing here can reach the live project.
// Needs Postgres's own programs (Linux: /usr/lib/postgresql/<n>/bin) and the "postgres" package the functions use:
//   npm i --prefix /tmp/lab postgres@3.4.5     (or set PGLIB=<folder>/node_modules/postgres/src/index.js)
import { execFileSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, ROOT), 'utf8');
const LIB = process.env.PGLIB || '/tmp/lab/node_modules/postgres/src/index.js';
const BIN = process.env.PGBIN || (fs.existsSync('/usr/lib/postgresql') ? `/usr/lib/postgresql/${fs.readdirSync('/usr/lib/postgresql').sort((a, b) => b - a)[0]}/bin` : '');
export const canRun = () => fs.existsSync(LIB) && !!BIN && fs.existsSync(BIN + '/initdb');

export async function startServer(from = process.env.FUNCS || new URL('supabase/functions/', ROOT).pathname) {
  const postgres = (await import(LIB)).default, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ccpg-')), port = 40000 + Math.floor(Math.random() * 20000);
  const root = process.getuid?.() === 0, run = (cmd, args) => execFileSync(root ? 'runuser' : cmd, root ? ['-u', 'postgres', '--', cmd, ...args] : args, { stdio: 'pipe', cwd: '/' });
  if (root) execFileSync('chown', ['postgres', dir]);
  run(BIN + '/initdb', ['-D', dir + '/d', '-U', 'postgres', '-A', 'trust', '--no-sync']);
  run(BIN + '/pg_ctl', ['-D', dir + '/d', '-o', `-p ${port} -k ${dir} -c listen_addresses=127.0.0.1 -c fsync=off`, '-l', dir + '/log', '-w', 'start']);
  const url = `postgres://postgres@127.0.0.1:${port}/postgres`, db = postgres(url, { max: 4, onnotice() {} });
  await db.unsafe('create schema auth; create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);');
  for (const f of ['party-schema.sql', 'party-mail.sql', 'party-survey.sql', 'tester_flags.sql', 'word_seen.sql']) if (fs.existsSync(new URL('supabase/' + f, ROOT))) await db.unsafe(read('supabase/' + f));
  const people = new Map(), out = { mail: [], stripe: [] }, env = { SUPABASE_DB_URL: url, SUPABASE_URL: 'http://auth.test', SUPABASE_ANON_KEY: 'anon', PARTY_STRIPE_SECRET_KEY: 'stand-in', PARTY_STRIPE_WEBHOOK_SECRET: 'stand-in-secret', RESEND_API_KEY: 'stand-in', PARTY_MAIL_ADDRESS: '1 Test Street' };
  const srv = { db, out, env, onStripe: null, onMail: null };
  const real = globalThis.fetch;
  globalThis.fetch = async (u, o = {}) => {
    u = String(u); const say = (b, status = 200) => new Response(JSON.stringify(b), { status });
    if (u.startsWith('http://auth.test')) { const p = people.get((o.headers.Authorization || '').slice(7)); return p ? say(p) : say({}, 401); }
    if (u.startsWith('https://api.stripe.com/')) { out.stripe.push([u.slice(26), Object.fromEntries(o.body)]); return srv.onStripe?.(u) || say({ id: 'x', url: 'https://checkout.test/' }); }
    if (u.startsWith('https://api.resend.com/')) { out.mail.push(JSON.parse(o.body)); await new Promise(r => setTimeout(r, 30)); return srv.onMail?.() || say({ id: 'm' }); }
    throw new Error('a test may not call ' + u);
  };
  const handlers = {};
  for (const slug of ['party', 'party-stripe', 'party-ops', 'party-mail', 'party-code', 'party-words', 'party-testflags']) {
    let src = fs.readFileSync(path.join(from, slug, 'index.ts'), 'utf8').replace(/import postgres from "npm:postgres@[\d.]+";/, 'const postgres = globalThis.__pgjs;');
    const folder = path.join(dir, slug); fs.mkdirSync(folder); for (const f of fs.readdirSync(path.join(from, slug))) if (f !== 'index.ts') fs.copyFileSync(path.join(from, slug, f), path.join(folder, f));
    fs.writeFileSync(path.join(folder, 'package.json'), '{"type":"module"}'); fs.writeFileSync(path.join(folder, 'index.ts'), src);
    globalThis.__pgjs = (u, o) => { const s = postgres(u, { ...o, onnotice() {} }); (srv.pools ||= []).push(s); return s; };
    globalThis.Deno = { env: { get: k => env[k] }, serve: h => { handlers[slug] = h; } };
    await import(path.join(folder, 'index.ts'));
  }
  // call('party', { action: 'me' }, { as: token, ip: '1.2.3.4' }) → { status, body, headers }
  srv.call = async (slug, body, { as, ip = '203.0.113.1', headers = {}, raw } = {}) => {
    const r = await handlers[slug](new Request('http://fn.test/' + slug, { method: 'POST', headers: { 'cf-connecting-ip': ip, 'x-forwarded-for': ip, ...(as ? { authorization: 'Bearer ' + as } : {}), ...headers }, body: raw ?? JSON.stringify(body) }));
    const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
    return { status: r.status, body: j, headers: r.headers };
  };
  // A signed-in person; confirmed: false is someone who never proved the address is theirs.
  srv.person = async (email, { confirmed = true, admin = false } = {}) => {
    const id = randomUUID(), token = 'token-' + id, at = confirmed ? new Date().toISOString() : null;
    await db`insert into auth.users (id, email, email_confirmed_at) values (${id}, ${email}, ${at})`;
    if (admin) await db`insert into party.admins (email) values (${email.toLowerCase()}) on conflict do nothing`;
    people.set(token, { id, email, email_confirmed_at: at }); return { id, email, token };
  };
  // A message from Stripe, signed the way Stripe signs it.
  srv.stripe = (type, object, { id = 'evt_' + randomUUID(), secret = env.PARTY_STRIPE_WEBHOOK_SECRET, at = Math.floor(Date.now() / 1000), livemode = true, created = at } = {}) => {
    const raw = JSON.stringify({ id, type, created, livemode, data: { object } }), sig = createHmac('sha256', secret).update(`${at}.${raw}`).digest('hex');
    return srv.call('party-stripe', null, { raw, headers: { 'stripe-signature': `t=${at},v1=${sig}` } });
  };
  srv.stop = async () => {
    globalThis.fetch = real; await Promise.all([db, ...(srv.pools || [])].map(s => s.end({ timeout: 1 }).catch(() => {})));
    try { run(BIN + '/pg_ctl', ['-D', dir + '/d', '-m', 'immediate', 'stop']); } catch { /* gone already */ } fs.rmSync(dir, { recursive: true, force: true });
  };
  return srv;
}
