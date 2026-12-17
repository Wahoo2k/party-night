// Tucked Away: the twelve critters (drawn in code, our own) and the colours they take on. A hidden critter
// wears two colours picked up from the picture where it sits (tintAt in hide-scenes.js); out in the open it wears
// its own.
const clamp = n => Math.max(0, Math.min(255, Math.round(n)));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = a => '#' + a.map(n => clamp(n).toString(16).padStart(2, '0')).join('');
// k < 0 darkens toward black, k > 0 lightens toward white.
export const shade = (h, k) => hex(rgb(h).map(n => (k < 0 ? n * (1 + k) : n + (255 - n) * k)));
export const colorGap = (a, b) => { const x = rgb(a), y = rgb(b); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]); };

// Each critter is drawn on a 100×100 square from three colours: c1 (body), c2 (markings) and dk (limbs, a darker c1).
// e: the eye colour, a very dark c1, so the eyes blend in too.
const eye = (x, y, r, e, lt) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${e}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.32}" fill="${lt}"/>`;
const mirror = d => `<g transform="translate(100 0) scale(-1 1)">${d}</g>`;
const both = d => d + mirror(d);
export const KINDS = {
  gecko: { name: 'gecko', own: ['#7ed957', '#ffe066'], draw: (a, b, dk, e, lt) => `<path d="M50 62Q50 84 68 87Q80 87 77 77" fill="none" stroke="${a}" stroke-width="8" stroke-linecap="round"/>
    ${both(`<path d="M40 38L24 30M41 60L25 70" stroke="${dk}" stroke-width="6" stroke-linecap="round"/><circle cx="22" cy="29" r="4.5" fill="${dk}"/><circle cx="23" cy="71" r="4.5" fill="${dk}"/>`)}
    <ellipse cx="50" cy="50" rx="13" ry="21" fill="${a}"/><ellipse cx="50" cy="24" rx="12.5" ry="11.5" fill="${a}"/><circle cx="50" cy="42" r="4" fill="${b}"/><circle cx="46" cy="54" r="3.5" fill="${b}"/><circle cx="54" cy="62" r="3" fill="${b}"/>${eye(43, 21, 3.2, e, lt)}${eye(57, 21, 3.2, e, lt)}` },
  snail: { name: 'snail', own: ['#ff9f43', '#ffe3b8'], draw: (a, b, dk, e, lt) => `<path d="M12 80Q8 60 22 58Q30 58 32 68L86 68Q94 74 86 80Z" fill="${b}"/><path d="M19 60L15 43M27 59L29 42" stroke="${b}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="58" cy="48" r="25" fill="${a}"/><circle cx="58" cy="48" r="15" fill="none" stroke="${dk}" stroke-width="4.5"/><circle cx="58" cy="48" r="5.5" fill="${dk}"/>${eye(15, 41, 3.6, e, lt)}${eye(29, 40, 3.6, e, lt)}` },
  frog: { name: 'frog', own: ['#2ecc71', '#d8f5a2'], draw: (a, b, dk, e, lt) => `${both(`<ellipse cx="22" cy="82" rx="13" ry="5.5" fill="${dk}"/>`)}<ellipse cx="50" cy="62" rx="32" ry="22" fill="${a}"/>${both(`<circle cx="34" cy="40" r="11.5" fill="${a}"/>`)}
    <ellipse cx="50" cy="71" rx="18" ry="10" fill="${b}"/><path d="M36 58Q50 66 64 58" fill="none" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>${eye(34, 39, 5.2, e, lt)}${eye(66, 39, 5.2, e, lt)}` },
  owl: { name: 'owl', own: ['#a77bd6', '#f1e3ff'], draw: (a, b, dk, e, lt) => `${both(`<path d="M24 32L30 12L42 28Z" fill="${a}"/><ellipse cx="42" cy="88" rx="7" ry="3.5" fill="${dk}"/>`)}<ellipse cx="50" cy="56" rx="27" ry="32" fill="${a}"/>
    <ellipse cx="50" cy="68" rx="15" ry="17" fill="${b}"/>${both(`<circle cx="40" cy="43" r="9.5" fill="${b}"/>`)}<path d="M45 51h10l-5 9z" fill="${dk}"/>${eye(40, 43, 4.4, e, lt)}${eye(60, 43, 4.4, e, lt)}` },
  mouse: { name: 'mouse', many: 'mice', own: ['#9aa4b8', '#f4b6c2'], draw: (a, b, dk, e, lt) => `<path d="M78 64Q98 62 92 42" fill="none" stroke="${dk}" stroke-width="4" stroke-linecap="round"/><ellipse cx="54" cy="64" rx="28" ry="18" fill="${a}"/>
    <circle cx="46" cy="42" r="10" fill="${a}"/><circle cx="46" cy="42" r="5.5" fill="${b}"/><path d="M12 64Q14 46 32 46Q46 48 44 64Q40 76 24 74Q14 72 12 64Z" fill="${a}"/><circle cx="29" cy="40" r="11.5" fill="${a}"/><circle cx="29" cy="40" r="6.5" fill="${b}"/>
    <circle cx="12" cy="63" r="3.5" fill="${dk}"/><ellipse cx="40" cy="82" rx="7" ry="3.5" fill="${dk}"/><ellipse cx="66" cy="82" rx="7" ry="3.5" fill="${dk}"/>${eye(25, 57, 3.2, e, lt)}` },
  crab: { name: 'crab', own: ['#ff5d5d', '#ffc9a8'], draw: (a, b, dk, e, lt) => `${both(`<path d="M30 52L17 38" stroke="${dk}" stroke-width="6" stroke-linecap="round"/><path d="M14 20a11 11 0 1 0 10 6l-9 4z" fill="${a}"/><path d="M31 66L14 71M33 71L17 82M37 75L27 89" stroke="${dk}" stroke-width="4.5" stroke-linecap="round"/><path d="M42 46L40 33" stroke="${a}" stroke-width="3.5" stroke-linecap="round"/>`)}
    <ellipse cx="50" cy="60" rx="27" ry="17" fill="${a}"/><circle cx="42" cy="62" r="4" fill="${b}"/><circle cx="56" cy="57" r="3" fill="${b}"/><circle cx="60" cy="67" r="3.5" fill="${b}"/>${eye(40, 31, 4, e, lt)}${eye(60, 31, 4, e, lt)}` },
  beetle: { name: 'beetle', own: ['#e63946', '#2b2d42'], draw: (a, b, dk, e, lt) => `${both(`<path d="M30 46L12 38M28 58L9 60M31 70L14 82" stroke="${dk}" stroke-width="4.5" stroke-linecap="round"/><path d="M45 18L37 6" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>`)}
    <ellipse cx="50" cy="26" rx="13" ry="10.5" fill="${dk}"/><ellipse cx="50" cy="58" rx="24" ry="28" fill="${a}"/><path d="M50 31V86" stroke="${dk}" stroke-width="2.6"/>${both(`<circle cx="39" cy="48" r="5" fill="${b}"/><circle cx="37" cy="67" r="4.2" fill="${b}"/>`)}${eye(45, 23, 2.8, e, lt)}${eye(55, 23, 2.8, e, lt)}` },
  fish: { name: 'fish', many: 'fish', own: ['#3fa9f5', '#ffd166'], draw: (a, b, dk, e, lt) => `<path d="M70 52L95 34V70Z" fill="${dk}"/><path d="M34 37L52 22L60 38Z" fill="${dk}"/><path d="M42 66L52 78L58 66Z" fill="${dk}"/><ellipse cx="46" cy="52" rx="31" ry="18.5" fill="${a}"/>
    <path d="M42 36Q49 52 42 68M56 37Q63 52 56 67" fill="none" stroke="${b}" stroke-width="6" stroke-linecap="round"/>${eye(27, 48, 4.2, e, lt)}` },
  bat: { name: 'bat', own: ['#6c5ce7', '#c8b6ff'], draw: (a, b, dk, e, lt) => `${both(`<path d="M42 46Q22 28 4 44Q13 48 13 60Q21 55 26 66Q32 59 42 64Z" fill="${dk}"/><path d="M42 31L39 14L49 25Z" fill="${a}"/>`)}
    <ellipse cx="50" cy="56" rx="11.5" ry="17" fill="${a}"/><circle cx="50" cy="36" r="11.5" fill="${a}"/><ellipse cx="50" cy="60" rx="6" ry="9.5" fill="${b}"/>${eye(45.5, 35, 2.8, e, lt)}${eye(54.5, 35, 2.8, e, lt)}` },
  hedgehog: { name: 'hedgehog', own: ['#b5835a', '#f3d9b1'], draw: (a, b, dk, e, lt) => `<path d="M22 68L17 52L28 54L25 39L38 44L40 29L50 38L57 25L63 38L74 31L73 45L84 42L80 55L90 60L82 70Z" fill="${a}"/><ellipse cx="55" cy="68" rx="30" ry="13" fill="${a}"/>
    <path d="M10 70Q14 56 30 56Q44 60 44 72Q36 82 22 80Q12 78 10 70Z" fill="${b}"/><circle cx="10" cy="69" r="3.6" fill="${e}"/><ellipse cx="42" cy="83" rx="7" ry="3.8" fill="${dk}"/><ellipse cx="68" cy="83" rx="7" ry="3.8" fill="${dk}"/>${eye(25, 66, 3.1, e, lt)}` },
  bird: { name: 'bird', own: ['#ffd23f', '#ff8a3d'], draw: (a, b, dk, e, lt) => `<path d="M66 50L93 38L90 58L70 64Z" fill="${dk}"/><path d="M44 76V89M55 76V89" stroke="${dk}" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="49" cy="57" rx="25" ry="20" fill="${a}"/>
    <circle cx="30" cy="38" r="14.5" fill="${a}"/><path d="M17 34L3 40L17 45Z" fill="${dk}"/><ellipse cx="55" cy="59" rx="15" ry="9.5" fill="${b}" transform="rotate(-14 55 59)"/>${eye(27, 36, 3.3, e, lt)}` },
  turtle: { name: 'turtle', own: ['#1abc9c', '#f9e79f'], draw: (a, b, dk, e, lt) => `${both(`<ellipse cx="24" cy="38" rx="11" ry="6.5" fill="${dk}" transform="rotate(-38 24 38)"/><ellipse cx="26" cy="74" rx="10" ry="6" fill="${dk}" transform="rotate(38 26 74)"/>`)}<path d="M46 76h8l-4 12z" fill="${dk}"/>
    <ellipse cx="50" cy="22" rx="9.5" ry="11" fill="${dk}"/><ellipse cx="50" cy="55" rx="27" ry="23" fill="${a}"/><path d="M50 43l10 6v12l-10 6l-10-6V49z" fill="none" stroke="${b}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M50 43V33M60 49l11-6M60 61l11 6M50 67v10M40 61l-11 6M40 49l-11-6" stroke="${b}" stroke-width="3" stroke-linecap="round"/>${eye(46, 19, 2.5, shade(a, -0.82), lt)}${eye(54, 19, 2.5, shade(a, -0.82), lt)}` },
};
export const KIND_IDS = Object.keys(KINDS);
// A critter as SVG. With no colours given it wears its own.
export function critterSvg(kind, c1, c2, cls = '') {
  const K = KINDS[kind] || KINDS.gecko, a = c1 || K.own[0], b = c2 || K.own[1];
  return `<svg class="hpcrit ${cls}" viewBox="0 0 100 100" aria-hidden="true">${K.draw(a, b, shade(a, -0.3), shade(a, -0.72), shade(a, 0.55))}</svg>`;
}
