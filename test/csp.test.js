// The pages that draw what arrives from a room (play.html, watch.html) or from customers (the account and admin pages) say in their
// head which scripts may run: our own files, and the small scripts written in the page, each by its fingerprint. An edit to one of
// those scripts changes its fingerprint, and the page would then refuse it, so this fails and prints the line to paste.
import assert from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
for (const f of ['play.html', 'watch.html', 'site/account.html', 'site/admin.html']) {
  const s = read(f), got = /<meta http-equiv="Content-Security-Policy" content="([^"]*)">/.exec(s)?.[1];
  const want = `script-src 'self'${[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => ` 'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`).join('')}; object-src 'none'; base-uri 'none'`;
  assert.equal(got, want, `${f}: put this in its Content-Security-Policy:\n${want}`);
  assert.ok(s.indexOf('Content-Security-Policy') < s.indexOf('<script'), f + ': the rule comes before the first script');
  assert.ok(![...s.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].some(m => /^(https?:)?\/\//.test(m[1])), f + ': no script from another website');
}
// Those pages run no code written inside a tag, so shared drawing code may not lean on any (TV-only pictures still can).
for (const f of ['art.js', 'ui.js', 'play.js', 'watch.js', ...readdirSync(new URL('../js/games/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => 'games/' + f)]) {
  const phone = /renderPhone\([\s\S]*?\n}\n/.exec(read('js/' + f))?.[0] ?? (f.startsWith('games/') ? '' : read('js/' + f));
  assert.ok(!/\son(error|click|load|input|change)=["']/.test(phone), `js/${f}: code inside a tag does not run on a phone (use data-miss for a picture that may not load)`);
}
console.log('ok csp');
