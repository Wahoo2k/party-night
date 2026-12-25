// Makes the signing key for play tickets (js/ticket.js). Tom runs this once, on his own computer:
//   node tools/ticketkey.mjs ~/cc-ticket-key.json [key id, default k1]
// It writes the PRIVATE key to that file (which must be outside this folder: every file here is public) and prints the
// PUBLIC half as the line for js/config.js. The private key is never printed. Next, in a terminal signed in to Supabase:
//   supabase secrets set PARTY_TICKET_KEY="$(cat ~/cc-ticket-key.json)" --project-ref <project>
// then delete the file, or keep it in a password manager. To change keys later: make a second one with a new id, add
// its public half to TICKET_KEYS beside the first, set the secret, and take the old one out of TICKET_KEYS a week later.
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2], kid = process.argv[3] || 'k1';
const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
if (!out) { console.error('Say where to write the private key, outside this folder:  node tools/ticketkey.mjs ~/cc-ticket-key.json'); process.exit(1); }
const file = path.resolve(out.replace(/^~(?=\/)/, process.env.HOME || '~'));
if (file === repo || file.startsWith(repo + path.sep)) { console.error('Not inside the repo: every file here is public. Choose a place outside it.'); process.exit(1); }
if (fs.existsSync(file)) { console.error(file + ' is already there. Move it or choose another name.'); process.exit(1); }
if (!/^[A-Za-z0-9_-]{1,16}$/.test(kid)) { console.error('The key id is 1 to 16 letters or digits.'); process.exit(1); }
const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const priv = await crypto.subtle.exportKey('jwk', kp.privateKey), pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
fs.writeFileSync(file, JSON.stringify({ kty: 'EC', crv: 'P-256', x: priv.x, y: priv.y, d: priv.d, kid }), { mode: 0o600 });
console.log(`Private key written to ${file} (keep it out of the repo and out of chat).\n\nPublic half, for js/config.js:\nexport const TICKET_KEYS = ${JSON.stringify({ [kid]: { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y } })};`);
