import fs from 'fs'; import path from 'path';
const ROOT = path.dirname(new URL(import.meta.url).pathname) + '/fonts/node_modules/@fontsource';
const HAVE = fs.existsSync(ROOT); // not installed (a Mac): Google Fonts answers for itself
let css = '';
if (HAVE) for (const pkg of fs.readdirSync(ROOT)) for (const f of fs.readdirSync(`${ROOT}/${pkg}`)) if (/^\d{3}\.css$/.test(f)) css += fs.readFileSync(`${ROOT}/${pkg}/${f}`, 'utf8').replace(/url\(\.\/files\//g, `url(https://fonts.gstatic.com/local/${pkg}/`);
export async function fonts(ctx) {
  if (!HAVE) return;
  await ctx.route(/fonts\.googleapis\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', headers: { 'access-control-allow-origin': '*' }, body: css }));
  await ctx.route(/fonts\.gstatic\.com\/local\//, r => { const m = r.request().url().match(/local\/([^/]+)\/(.+)$/); const p = `${ROOT}/${m[1]}/files/${m[2]}`; fs.existsSync(p) ? r.fulfill({ status: 200, contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(p) }) : r.abort(); });
  await ctx.route(/supabase\.co/, r => r.abort());
}
