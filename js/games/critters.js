// Flat animal faces drawn in code (8 Dec, decisions C012 and C100): simple shapes, a few flat colours and the same dark
// eyes on every animal, so they read as one family. Used by Pattern Parrot's pads and Match Mates' cards. Each one is
// drawn on a 100×100 square with no background (the pad or card gives the colour behind it).
const INK = '#1d1f2e';
const eye = (x, y, r = 5.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;
const eyes = (y = 50, dx = 13, r = 5.5) => eye(50 - dx, y, r) + eye(50 + dx, y, r);
const smile = (y, w = 7) => `<path d="M${50 - w} ${y}q${w} ${w * 0.8} ${w * 2} 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
const cheeks = (y = 62, dx = 24, c = '#ff8fa3') => `<circle cx="${50 - dx}" cy="${y}" r="5" fill="${c}" opacity=".55"/><circle cx="${50 + dx}" cy="${y}" r="5" fill="${c}" opacity=".55"/>`;

export const CRITTERS = {
  fox: { name: 'fox', svg: `<path d="M16 20l20 14-14 14zM84 20L64 34l14 14z" fill="#e8763a"/><path d="M20 26l10 8-7 7zM80 26l-10 8 7 7z" fill="#fde7cf"/>
    <path d="M14 40Q50 18 86 40L50 88z" fill="#e8763a"/><path d="M14 40l36 48-20-14zM86 40L50 88l20-14z" fill="#fde7cf"/>${eyes(52, 14)}<circle cx="50" cy="80" r="5" fill="${INK}"/>` },
  owl: { name: 'owl', svg: `<path d="M20 22l14 12h32l14-12-4 26H24z" fill="#7a5a9e"/><circle cx="50" cy="56" r="34" fill="#7a5a9e"/><path d="M28 70q22 22 44 0q-4 18-22 18t-22-18z" fill="#b79ad6"/>
    <circle cx="36" cy="50" r="14" fill="#fde7cf"/><circle cx="64" cy="50" r="14" fill="#fde7cf"/>${eyes(50, 14, 7)}<path d="M44 62h12l-6 9z" fill="#f2a33a"/>` },
  frog: { name: 'frog', svg: `<circle cx="32" cy="34" r="13" fill="#6dbb4a"/><circle cx="68" cy="34" r="13" fill="#6dbb4a"/><ellipse cx="50" cy="60" rx="40" ry="28" fill="#6dbb4a"/>
    <circle cx="32" cy="34" r="8" fill="#fff"/><circle cx="68" cy="34" r="8" fill="#fff"/>${eye(32, 35, 4.5)}${eye(68, 35, 4.5)}<path d="M28 64q22 16 44 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>${cheeks(64, 28)}` },
  cat: { name: 'cat', svg: `<path d="M18 16l24 20-22 12zM82 16L58 36l22 12z" fill="#8a97b8"/><path d="M23 25l11 10-10 6zM77 25L66 35l10 6z" fill="#f4b6c2"/><circle cx="50" cy="56" r="34" fill="#8a97b8"/>
    ${eyes(52, 14)}<path d="M45 63h10l-5 5z" fill="#f08aa0"/><path d="M50 68v3M50 71q-5 4-9 1M50 71q5 4 9 1" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M12 60l20 2M12 68l20-2M88 60l-20 2M88 68l-20-2" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".55"/>` },
  pig: { name: 'pig', svg: `<path d="M18 22l20 8-14 16zM82 22L62 30l14 16z" fill="#e889a3"/><circle cx="50" cy="54" r="34" fill="#f4a6bb"/>${eyes(46, 15, 5)}
    <ellipse cx="50" cy="66" rx="15" ry="11" fill="#e8799a"/><ellipse cx="45" cy="66" rx="3" ry="4.5" fill="${INK}"/><ellipse cx="55" cy="66" rx="3" ry="4.5" fill="${INK}"/>` },
  cow: { name: 'cow', svg: `<path d="M26 22q-6-10 2-14M74 22q6-10-2-14" fill="none" stroke="#e6d3a8" stroke-width="6" stroke-linecap="round"/><ellipse cx="16" cy="40" rx="12" ry="7" fill="#f4f0e8" transform="rotate(-20 16 40)"/><ellipse cx="84" cy="40" rx="12" ry="7" fill="#f4f0e8" transform="rotate(20 84 40)"/>
    <rect x="22" y="18" width="56" height="70" rx="26" fill="#f4f0e8"/><path d="M22 44q0-26 22-26q6 14-4 24t-18 2z" fill="#3a3340"/>${eyes(44, 13, 5)}
    <ellipse cx="50" cy="72" rx="22" ry="14" fill="#f4b6a8"/><ellipse cx="42" cy="72" rx="3" ry="4" fill="${INK}"/><ellipse cx="58" cy="72" rx="3" ry="4" fill="${INK}"/>` },
  duck: { name: 'duck', svg: `<circle cx="50" cy="48" r="32" fill="#f7cf4a"/><path d="M44 14q6-8 12 0q-6-2-12 0z" fill="#f7cf4a"/>${eyes(42, 14, 5)}
    <path d="M28 62q22-12 44 0q-6 14-22 14t-22-14z" fill="#f28a3a"/><path d="M30 64q20 4 40 0" fill="none" stroke="#c9602a" stroke-width="2.5"/>${cheeks(54, 26)}` },
  bear: { name: 'bear', svg: `<circle cx="24" cy="26" r="12" fill="#9a6a44"/><circle cx="76" cy="26" r="12" fill="#9a6a44"/><circle cx="24" cy="26" r="6" fill="#d9a77a"/><circle cx="76" cy="26" r="6" fill="#d9a77a"/>
    <circle cx="50" cy="54" r="34" fill="#9a6a44"/>${eyes(48, 14, 5)}<ellipse cx="50" cy="68" rx="16" ry="12" fill="#d9a77a"/><ellipse cx="50" cy="63" rx="6" ry="4.5" fill="${INK}"/>${smile(70, 5)}` },
  rabbit: { name: 'rabbit', svg: `<ellipse cx="36" cy="22" rx="8" ry="20" fill="#e9e4ef"/><ellipse cx="64" cy="22" rx="8" ry="20" fill="#e9e4ef"/><ellipse cx="36" cy="22" rx="4" ry="14" fill="#f4b6c2"/><ellipse cx="64" cy="22" rx="4" ry="14" fill="#f4b6c2"/>
    <circle cx="50" cy="60" r="30" fill="#e9e4ef"/>${eyes(56, 12, 5)}<path d="M46 66h8l-4 4z" fill="#f08aa0"/><path d="M50 70v4M50 74q-4 3-7 0M50 74q4 3 7 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>${cheeks(70, 20)}` },
  penguin: { name: 'penguin', svg: `<circle cx="50" cy="52" r="36" fill="#2b3550"/><path d="M50 30q-22-6-26 18q-2 24 26 36q28-12 26-36q-4-24-26-18z" fill="#f4f0e8"/>${eyes(50, 11, 5)}
    <path d="M42 60h16l-8 9z" fill="#f2a33a"/>${cheeks(64, 18)}` },
  lion: { name: 'lion', svg: `<circle cx="50" cy="52" r="40" fill="#c9722e"/><circle cx="50" cy="54" r="28" fill="#f2b84a"/><circle cx="28" cy="32" r="7" fill="#f2b84a"/><circle cx="72" cy="32" r="7" fill="#f2b84a"/>
    ${eyes(50, 11, 4.8)}<path d="M44 62h12l-6 6z" fill="${INK}"/><path d="M50 68v3M50 71q-5 4-9 1M50 71q5 4 9 1" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` },
  mouse: { name: 'mouse', svg: `<circle cx="24" cy="32" r="17" fill="#a5a9b8"/><circle cx="76" cy="32" r="17" fill="#a5a9b8"/><circle cx="24" cy="32" r="10" fill="#f4b6c2"/><circle cx="76" cy="32" r="10" fill="#f4b6c2"/>
    <path d="M50 30q28 0 26 30q-4 22-26 26q-22-4-26-26q-2-30 26-30z" fill="#a5a9b8"/>${eyes(52, 11, 4.8)}<circle cx="50" cy="72" r="4.5" fill="#f08aa0"/>
    <path d="M20 66l18-2M20 74l18-4M80 66l-18-2M80 74l-18-4" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".5"/>` },
  panda: { name: 'panda', svg: `<circle cx="24" cy="26" r="11" fill="#2e2a33"/><circle cx="76" cy="26" r="11" fill="#2e2a33"/><circle cx="50" cy="54" r="34" fill="#f4f0e8"/>
    <ellipse cx="36" cy="50" rx="9" ry="12" fill="#2e2a33" transform="rotate(25 36 50)"/><ellipse cx="64" cy="50" rx="9" ry="12" fill="#2e2a33" transform="rotate(-25 64 50)"/>
    <circle cx="37" cy="50" r="3.6" fill="#fff"/><circle cx="63" cy="50" r="3.6" fill="#fff"/><ellipse cx="50" cy="64" rx="6" ry="4.5" fill="#2e2a33"/>${smile(70, 5)}` },
  elephant: { name: 'elephant', svg: `<circle cx="18" cy="48" r="17" fill="#8fa3c4"/><circle cx="82" cy="48" r="17" fill="#8fa3c4"/><circle cx="18" cy="48" r="10" fill="#c3cfe2"/><circle cx="82" cy="48" r="10" fill="#c3cfe2"/>
    <circle cx="50" cy="46" r="28" fill="#a6b7d4"/>${eyes(42, 12, 4.8)}<path d="M44 56q-2 22 10 30q8 2 8-4q-8-4-6-26z" fill="#a6b7d4"/>${cheeks(54, 20)}` },
  koala: { name: 'koala', svg: `<circle cx="20" cy="36" r="16" fill="#9aa0ad"/><circle cx="80" cy="36" r="16" fill="#9aa0ad"/><circle cx="20" cy="36" r="9" fill="#e6e2ea"/><circle cx="80" cy="36" r="9" fill="#e6e2ea"/>
    <circle cx="50" cy="54" r="32" fill="#9aa0ad"/>${eyes(48, 14, 4.8)}<ellipse cx="50" cy="62" rx="9" ry="12" fill="#3a3340"/>` },
};
export const CRITTER_IDS = Object.keys(CRITTERS);
export const critter = (id, cls = '') => (CRITTERS[id] ? `<svg class="critter ${cls}" viewBox="0 0 100 100" aria-label="${CRITTERS[id].name}" role="img">${CRITTERS[id].svg}</svg>` : '');
