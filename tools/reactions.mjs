// Draws the cheer buttons' pictures (js/reactions.js) in the player characters' clay and saves them in art/react/.
// Usage: node tools/reactions.mjs [contact-sheet.png]   Each part() is its own lump of clay; what is outside one is flat, like the
// characters' faces. After a change, bump REACT_V in js/reactions.js so kept copies are replaced.
import fs from 'fs';
import { chromium, CHROME } from './pw.mjs';
import { CLAY } from '../js/avatars.js';
const INK = '#221a3a', part = s => `<g filter="url(#clay)">${s}</g>`, line = (d, w = 6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ball = (c, r = 46) => part(`<circle cx="60" cy="62" r="${r}" fill="${c}"/>`);
const eye = (x, y, r, px = 0, py = 0, p = 0.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + px}" cy="${y + py}" r="${r * p}" fill="${INK}"/>`;
const hand = (c, t) => `<g transform="${t}">${part(`${[[-19, -40, -13], [-7, -50, -4], [6, -49, 5], [18, -38, 14]].map(([x, y, r]) => `<rect x="${x - 6.5}" y="${y - 8}" width="13" height="${-y + 14}" rx="6.5" fill="${c}" transform="rotate(${r} ${x} 4)"/>`).join('')}<path d="M-26 -4c0-6 52-6 52 0v18c0 14-11 24-26 24s-26-10-26-24z" fill="${c}"/><path d="M-20 22L-43 2c-6-6 3-15 10-10l16 12z" fill="${c}"/>`)}</g>`;
const ART = {
  clap: hand('#f08a24', 'translate(73 72) rotate(24) scale(-.86 .86)') + hand('#ffc53d', 'translate(49 76) rotate(-14) scale(.92)') + line('M60 14V3M84 14l6-9M36 14l-6-9', 6, '#fff3c4'),
  laugh: ball('#ffcf3f') + line('M26 52q10-13 20 0M74 52q10-13 20 0') + `<path d="M32 64h56c0 21-12 32-28 32S32 85 32 64z" fill="${INK}"/><path d="M44 87q16-13 32 0-16 14-32 0z" fill="#ff7b8a"/><path d="M36 64h48l-2 8H38z" fill="#fff"/>` + part('<path d="M20 58c8 10 12 18 8 26-4 7-16 7-20-1-3-8 4-17 12-25zM100 58c-8 10-12 18-8 26 4 7 16 7 20-1 3-8-4-17-12-25z" fill="#4db8ff"/>'),
  shock: ball('#8fc4ff') + eye(42, 48, 14, 0, 0, 0.36) + eye(78, 48, 14, 0, 0, 0.36) + line('M28 29q10-8 20-3M92 29q-10-8-20-3', 5) + `<ellipse cx="60" cy="84" rx="12" ry="17" fill="${INK}"/><ellipse cx="60" cy="94" rx="7" ry="5" fill="#ff7b8a"/>` + part('<path d="M14 112c-8-14-6-34 4-42 5-4 12 0 10 7-2 8 2 14 8 19 6 6 0 16-6 18zM106 112c8-14 6-34-4-42-5-4-12 0-10 7 2 8-2 14-8 19-6 6 0 16 6 18z" fill="#ffc53d"/>'),
  fire: part('<path d="M62 4c4 16 34 28 36 60 2 28-16 48-39 48S20 94 22 68c1-14 9-22 12-34 6 4 10 10 11 17C56 40 62 24 62 4z" fill="#ff5a2a"/>') + part('<path d="M62 48c2 12 18 18 18 38 0 14-9 22-20 22s-21-8-21-21c0-9 6-13 8-21 4 2 6 5 7 9 5-7 8-16 8-27z" fill="#ffd23f"/>'),
  love: part('<path d="M60 108C34 88 10 70 10 42c0-17 12-28 26-28 11 0 19 6 24 15 5-9 13-15 24-15 14 0 26 11 26 28 0 28-24 46-50 66z" fill="#f0344f"/>') + '<path d="M24 42c0-9 5-14 12-15" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round"/>',
  tomato: part('<path d="M60 26c32-10 50 10 50 36 0 28-20 48-50 48S10 90 10 62c0-26 18-46 50-36z" fill="#e8382c"/>') + part('<path d="M60 34c-6 10-14 14-24 12 4-6 6-10 4-15-6 0-12-2-16-7 10-6 20-6 28-1l2-17c3-4 9-4 12 0l0 17c8-5 20-5 30 1-4 5-10 7-16 7-2 5 0 9 4 15-10 2-18-2-24-12z" fill="#3fa535"/>') + '<path d="M24 62c1-9 5-14 10-17" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/>',
  poop: part('<path d="M22 112C6 112 2 92 16 84h88c14 8 10 28-6 28z" fill="#8a5230"/>') + part('<path d="M30 90C16 88 16 66 32 62h56c16 4 16 26 2 28z" fill="#97592f"/>') + part('<path d="M44 68C32 64 34 46 46 42c10-4 14-12 8-24-3-6 2-12 8-10 16 5 26 20 20 34 8 8 4 24-8 26z" fill="#a66637"/>') + eye(44, 68, 11, 2, 1) + eye(76, 68, 11, -2, 1) + `<path d="M38 86h44c-2 13-11 18-22 18s-20-5-22-18z" fill="${INK}"/><path d="M43 86h34l-2 6H45z" fill="#fff"/>`,
  sick: ball('#a9cf3a') + line('M28 36l18 9-18 9M92 36l-18 9 18 9') + `<ellipse cx="60" cy="74" rx="23" ry="13" fill="${INK}"/>` + part('<path d="M42 74c0-7 36-7 36 0 1 10 8 16 9 27 1 9-9 13-13 6-3 11-17 11-19 1-4 9-17 7-17-5 0-11 4-18 4-29z" fill="#57b52c"/>') + '<circle cx="54" cy="88" r="4" fill="#c5ee6a"/><circle cx="68" cy="97" r="3.5" fill="#ffb13d"/>',
  skull: part('<path d="M60 8c30 0 50 19 50 46 0 15-7 24-14 30v14c0 9-6 14-14 14H38c-8 0-14-5-14-14V84C17 78 10 69 10 54 10 27 30 8 60 8z" fill="#f4eddc"/>') + `<ellipse cx="38" cy="56" rx="15" ry="17" fill="${INK}"/><ellipse cx="82" cy="56" rx="15" ry="17" fill="${INK}"/><path d="M60 70l8 13H52z" fill="${INK}"/>` + line('M45 96v14M60 96v14M75 96v14', 5),
  clown: part('<circle cx="18" cy="42" r="17" fill="#ff7a1f"/><circle cx="13" cy="62" r="13" fill="#ff7a1f"/><circle cx="102" cy="42" r="17" fill="#ff7a1f"/><circle cx="107" cy="62" r="13" fill="#ff7a1f"/>') + part('<circle cx="60" cy="64" r="43" fill="#fff4e6"/>') + '<path d="M42 32l9 18-9 18-9-18zM78 32l9 18-9 18-9-18z" fill="#3d8bff"/>' + `<circle cx="42" cy="50" r="6.5" fill="${INK}"/><circle cx="78" cy="50" r="6.5" fill="${INK}"/><path d="M28 74q32 18 64 0c0 20-14 30-32 30S28 94 28 74z" fill="#e2293b"/><path d="M38 83q22 9 44 0c-3 9-11 13-22 13s-19-4-22-13z" fill="${INK}"/>` + part('<circle cx="60" cy="66" r="12" fill="#f0233c"/>'),
  wave: hand('#ffc53d', 'translate(62 72) rotate(16) scale(1.02)') + line('M14 40q-6 12-2 24M104 84q4 12-4 22', 6, '#fff3c4'),
};
const svg = k => `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="-8 -8 136 136"><defs>${CLAY}</defs>${ART[k]}</svg>`;
const b = await chromium.launch({ executablePath: CHROME }), p = await b.newPage({ viewport: { width: 1200, height: 620 } });
const dir = new URL('../art/react/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
await p.setContent('<body></body>');
for (const k of Object.keys(ART)) {
  const url = await p.evaluate(async s => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(s); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 192; c.getContext('2d').drawImage(i, 0, 0, 192, 192); return c.toDataURL('image/webp', 0.82); }, svg(k));
  const buf = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(new URL(k + '.webp', dir), buf); console.log(k, buf.length);
}
if (process.argv[2]) {
  const im = Object.keys(ART).map(k => `data:image/webp;base64,${fs.readFileSync(new URL(k + '.webp', dir)).toString('base64')}`);
  await p.setContent(`<body style="margin:0;background:#1f2553">${im.map(s => `<img src="${s}" width="190">`).join('')}<br>${im.map(s => `<img src="${s}" width="30" style="margin:8px">`).join('')}</body>`); await p.waitForTimeout(300);
  await p.screenshot({ path: process.argv[2] });
}
await b.close();
