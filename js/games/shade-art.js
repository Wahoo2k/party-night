// Drawings for Spot the Shade. Our own flat cartoon art: each drawing has three named parts whose colors are chosen
// fresh every round, so there is nothing to memorize between games. fill(k) gives the paint for part k: its color,
// or the grey "?" hatch when that part is the one being hidden.
const INK = '#221a3a';
const o = `stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
const eye = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${o} stroke-width="5"/><circle cx="${x + 2}" cy="${y + 1}" r="${r * 0.45}" fill="${INK}"/>`;

export const ART = [
  { id: 'cone', name: 'ice cream', parts: ['top scoop', 'bottom scoop', 'cone'], draw: f => `
    <path d="M150 215 L200 370 L250 215 Z" fill="${f(2)}" ${o}/>
    <path d="M165 250 L235 250 M178 290 L222 290" ${o} fill="none" stroke-width="4"/>
    <circle cx="200" cy="185" r="62" fill="${f(1)}" ${o}/>
    <circle cx="200" cy="105" r="52" fill="${f(0)}" ${o}/>
    <circle cx="200" cy="50" r="13" fill="#e2473b" ${o} stroke-width="5"/>` },
  { id: 'robot', name: 'robot', parts: ['head', 'body', 'arms'], draw: f => `
    <rect x="70" y="190" width="45" height="110" rx="20" fill="${f(2)}" ${o}/><rect x="285" y="190" width="45" height="110" rx="20" fill="${f(2)}" ${o}/>
    <rect x="115" y="170" width="170" height="170" rx="24" fill="${f(1)}" ${o}/>
    <rect x="150" y="215" width="100" height="60" rx="10" fill="#fff" ${o} stroke-width="5"/><path d="M165 245 h20 l10 -15 l15 30 l10 -15 h15" ${o} fill="none" stroke-width="5"/>
    <rect x="125" y="55" width="150" height="110" rx="26" fill="${f(0)}" ${o}/>
    ${eye(170, 105, 14)}${eye(230, 105, 14)}<path d="M200 55 V28" ${o}/><circle cx="200" cy="22" r="10" fill="#ffd60a" ${o} stroke-width="5"/>
    <rect x="140" y="340" width="40" height="40" rx="8" fill="#8a8fb8" ${o}/><rect x="220" y="340" width="40" height="40" rx="8" fill="#8a8fb8" ${o}/>` },
  { id: 'rocket', name: 'rocket', parts: ['nose', 'body', 'fins'], draw: f => `
    <path d="M130 250 L80 340 L140 310 Z" fill="${f(2)}" ${o}/><path d="M270 250 L320 340 L260 310 Z" fill="${f(2)}" ${o}/>
    <path d="M140 130 Q140 320 150 320 H250 Q260 320 260 130 Z" fill="${f(1)}" ${o}/>
    <path d="M140 132 Q200 -10 260 132 Z" fill="${f(0)}" ${o}/>
    <circle cx="200" cy="195" r="32" fill="#bfe6ff" ${o}/>
    <path d="M165 322 Q200 400 235 322 Z" fill="#ffb347" ${o}/>` },
  { id: 'fish', name: 'fish', parts: ['body', 'tail', 'fins'], draw: f => `
    <path d="M290 200 L370 130 L360 200 L370 270 Z" fill="${f(1)}" ${o}/>
    <path d="M170 135 Q210 70 250 140 Z" fill="${f(2)}" ${o}/><path d="M180 262 Q210 320 240 258 Z" fill="${f(2)}" ${o}/>
    <ellipse cx="185" cy="200" rx="135" ry="80" fill="${f(0)}" ${o}/>
    ${eye(105, 185, 15)}<path d="M62 225 Q85 240 105 228" ${o} fill="none" stroke-width="5"/>
    <path d="M165 150 Q190 200 165 250" ${o} fill="none" stroke-width="5"/>` },
  { id: 'house', name: 'house', parts: ['roof', 'walls', 'door'], draw: f => `
    <rect x="95" y="180" width="210" height="170" fill="${f(1)}" ${o}/>
    <path d="M65 190 L200 60 L335 190 Z" fill="${f(0)}" ${o}/>
    <rect x="175" y="250" width="56" height="100" rx="6" fill="${f(2)}" ${o}/><circle cx="218" cy="302" r="5" fill="${INK}"/>
    <rect x="115" y="215" width="44" height="44" fill="#bfe6ff" ${o} stroke-width="5"/><rect x="246" y="215" width="44" height="44" fill="#bfe6ff" ${o} stroke-width="5"/>
    <rect x="255" y="85" width="28" height="55" fill="#8a8fb8" ${o}/>` },
  { id: 'car', name: 'car', parts: ['body', 'roof', 'bumpers'], draw: f => `
    <rect x="30" y="250" width="40" height="30" rx="8" fill="${f(2)}" ${o}/><rect x="330" y="250" width="40" height="30" rx="8" fill="${f(2)}" ${o}/>
    <path d="M115 195 Q130 120 180 120 H240 Q285 120 300 195 Z" fill="${f(1)}" ${o}/>
    <path d="M140 190 Q150 142 182 142 H200 V190 Z M215 190 V142 H238 Q268 142 278 190 Z" fill="#bfe6ff" ${o} stroke-width="5"/>
    <rect x="50" y="190" width="300" height="95" rx="30" fill="${f(0)}" ${o}/>
    <circle cx="125" cy="290" r="36" fill="${INK}"/><circle cx="125" cy="290" r="15" fill="#c9cde0"/><circle cx="280" cy="290" r="36" fill="${INK}"/><circle cx="280" cy="290" r="15" fill="#c9cde0"/>
    <circle cx="335" cy="225" r="11" fill="#ffe38a" ${o} stroke-width="5"/>` },
  { id: 'cupcake', name: 'cupcake', parts: ['frosting', 'wrapper', 'cherry'], draw: f => `
    <path d="M105 215 L135 360 H265 L295 215 Z" fill="${f(1)}" ${o}/>
    <path d="M150 220 L162 358 M200 220 V358 M250 220 L238 358" ${o} fill="none" stroke-width="4"/>
    <path d="M95 220 Q70 160 130 150 Q120 95 190 95 Q200 60 240 95 Q300 100 280 155 Q330 170 305 220 Z" fill="${f(0)}" ${o}/>
    <circle cx="205" cy="68" r="24" fill="${f(2)}" ${o}/><path d="M210 46 Q225 20 250 22" ${o} fill="none" stroke-width="5"/>` },
  { id: 'bird', name: 'bird', parts: ['body', 'wing', 'beak'], draw: f => `
    <path d="M300 170 L365 185 L300 205 Z" fill="${f(2)}" ${o}/>
    <path d="M90 250 Q20 250 35 300 Q70 300 110 275 Z" fill="${f(0)}" ${o}/>
    <ellipse cx="195" cy="215" rx="125" ry="105" fill="${f(0)}" ${o}/>
    <path d="M120 215 Q160 150 235 215 Q200 290 120 215 Z" fill="${f(1)}" ${o}/>
    ${eye(255, 165, 16)}
    <path d="M170 318 V365 M150 365 H190 M225 318 V365 M205 365 H245" ${o} fill="none"/>` },
  { id: 'cactus', name: 'cactus', parts: ['cactus', 'pot', 'flower'], draw: f => `
    <path d="M120 200 Q85 200 85 165 V140 Q85 120 105 120 Q125 120 125 140 V160 H165 V200 Z" fill="${f(0)}" ${o}/>
    <path d="M280 220 Q315 220 315 185 V170 Q315 150 295 150 Q275 150 275 170 V182 H235 V220 Z" fill="${f(0)}" ${o}/>
    <path d="M160 290 V100 Q160 55 200 55 Q240 55 240 100 V290 Z" fill="${f(0)}" ${o}/>
    <path d="M182 110 V250 M218 110 V250" ${o} fill="none" stroke-width="4"/>
    <path d="M125 285 H275 L255 375 H145 Z" fill="${f(1)}" ${o}/><rect x="115" y="270" width="170" height="30" rx="8" fill="${f(1)}" ${o}/>
    <circle cx="200" cy="48" r="22" fill="${f(2)}" ${o}/><circle cx="200" cy="48" r="7" fill="#ffd60a"/>` },
  { id: 'balloon', name: 'hot air balloon', parts: ['balloon', 'stripe', 'basket'], draw: f => `
    <path d="M150 265 L170 320 M250 265 L230 320" ${o} fill="none" stroke-width="5"/>
    <path d="M200 30 Q60 30 70 160 Q80 235 150 270 H250 Q320 235 330 160 Q340 30 200 30 Z" fill="${f(0)}" ${o}/>
    <path d="M200 32 Q140 60 150 268 H250 Q260 60 200 32 Z" fill="${f(1)}" ${o}/>
    <rect x="160" y="318" width="80" height="55" rx="8" fill="${f(2)}" ${o}/><path d="M160 340 H240" ${o} fill="none" stroke-width="4"/>` },
  { id: 'monster', name: 'monster', parts: ['fur', 'horns', 'belly'], draw: f => `
    <path d="M120 105 Q95 40 135 30 Q150 70 160 95 Z" fill="${f(1)}" ${o}/><path d="M280 105 Q305 40 265 30 Q250 70 240 95 Z" fill="${f(1)}" ${o}/>
    <path d="M90 360 Q55 220 95 140 Q130 70 200 70 Q270 70 305 140 Q345 220 310 360 Q280 380 250 360 Q225 380 200 360 Q175 380 150 360 Q120 380 90 360 Z" fill="${f(0)}" ${o}/>
    <ellipse cx="200" cy="280" rx="62" ry="58" fill="${f(2)}" ${o}/>
    ${eye(165, 150, 22)}${eye(238, 150, 22)}
    <path d="M160 205 Q200 235 240 205" ${o} fill="none"/><path d="M178 212 l8 14 l8 -12 M210 214 l8 13 l8 -14" ${o} fill="#fff" stroke-width="4"/>` },
  { id: 'umbrella', name: 'umbrella', parts: ['left panel', 'middle panel', 'handle'], draw: f => `
    <path d="M200 170 V330 Q200 365 235 365 Q262 365 262 335" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
    <path d="M200 170 V330 Q200 365 235 365 Q262 365 262 335" fill="none" stroke="${f(2)}" stroke-width="9" stroke-linecap="round"/>
    <path d="M40 180 Q60 50 200 45 Q340 50 360 180 Q330 150 285 180 Q245 150 200 180 Q155 150 115 180 Q70 150 40 180 Z" fill="${f(0)}" ${o}/>
    <path d="M200 45 Q130 80 115 180 Q155 150 200 180 Q245 150 285 180 Q270 80 200 45 Z" fill="${f(1)}" ${o}/>
    <path d="M200 45 V22" ${o}/>` },
  { id: 'guitar', name: 'guitar', parts: ['body', 'neck', 'pick guard'], draw: f => `
    <rect x="182" y="30" width="36" height="200" rx="6" fill="${f(1)}" ${o}/><rect x="172" y="18" width="56" height="42" rx="10" fill="${f(1)}" ${o}/>
    <path d="M200 190 Q120 185 125 240 Q95 260 95 305 Q95 380 200 380 Q305 380 305 305 Q305 260 275 240 Q280 185 200 190 Z" fill="${f(0)}" ${o}/>
    <path d="M225 285 Q270 280 268 320 Q262 350 225 345 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    <circle cx="200" cy="270" r="30" fill="${INK}"/><rect x="170" y="325" width="60" height="14" rx="4" fill="${INK}"/>
    <path d="M192 40 V330 M208 40 V330" stroke="#f4e9c1" stroke-width="2.5"/>` },
  { id: 'sneaker', name: 'sneaker', parts: ['shoe', 'sole', 'stripe'], draw: f => `
    <path d="M45 290 Q40 180 110 150 Q135 150 150 190 Q190 215 250 220 Q350 235 365 290 Z" fill="${f(0)}" ${o}/>
    <path d="M150 225 L180 285 H215 L190 222 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M110 150 Q95 110 125 100 Q150 105 150 190" fill="${f(0)}" ${o}/>
    <path d="M160 200 l22 -14 M185 210 l22 -14 M212 216 l22 -14" ${o} fill="none" stroke-width="5"/>
    <rect x="35" y="285" width="335" height="40" rx="18" fill="${f(1)}" ${o}/>` },
  { id: 'donut', name: 'donut', parts: ['icing', 'dough', 'plate'], draw: f => `
    <ellipse cx="200" cy="320" rx="175" ry="42" fill="${f(2)}" ${o}/>
    <circle cx="200" cy="195" r="135" fill="${f(1)}" ${o}/>
    <path d="M200 75 Q300 70 318 170 Q330 215 300 240 Q290 285 245 280 Q215 320 170 290 Q110 300 100 245 Q60 215 85 160 Q105 80 200 75 Z" fill="${f(0)}" ${o}/>
    <circle cx="200" cy="190" r="42" fill="#2b2f55" ${o}/>
    <path d="M140 130 l14 10 M250 120 l10 14 M275 190 l14 -8 M150 235 l10 -12 M235 250 l12 8 M120 185 l12 6" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` },
  { id: 'planet', name: 'planet', parts: ['planet', 'ring', 'moon'], draw: f => `
    <circle cx="320" cy="85" r="34" fill="${f(2)}" ${o}/><circle cx="310" cy="78" r="7" fill="#0003"/>
    <path d="M60 235 Q200 330 345 185" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="M60 235 Q200 330 345 185" fill="none" stroke="${f(1)}" stroke-width="20" stroke-linecap="round"/>
    <circle cx="200" cy="210" r="115" fill="${f(0)}" ${o}/>
    <path d="M100 170 Q200 200 300 165 M95 235 Q200 270 310 230" stroke="#0002" stroke-width="12" fill="none"/>
    <path d="M57 232 Q120 285 215 268" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="M57 232 Q120 285 215 268" fill="none" stroke="${f(1)}" stroke-width="20" stroke-linecap="round"/>` },
  { id: 'mug', name: 'mug', parts: ['mug', 'drink', 'saucer'], draw: f => `
    <ellipse cx="190" cy="345" rx="165" ry="30" fill="${f(2)}" ${o}/>
    <path d="M280 170 Q360 165 355 230 Q350 290 275 285" fill="none" stroke="${INK}" stroke-width="36"/><path d="M280 170 Q360 165 355 230 Q350 290 275 285" fill="none" stroke="${f(0)}" stroke-width="22"/>
    <path d="M90 130 H290 V290 Q290 340 240 340 H140 Q90 340 90 290 Z" fill="${f(0)}" ${o}/>
    <ellipse cx="190" cy="130" rx="100" ry="26" fill="${f(1)}" ${o}/>
    <path d="M160 85 Q145 60 165 40 M205 90 Q190 60 212 35" ${o} fill="none" stroke-width="5" opacity=".5"/>` },
  { id: 'kite', name: 'kite', parts: ['top half', 'bottom half', 'bows'], draw: f => `
    <path d="M200 300 Q240 330 215 370" ${o} fill="none" stroke-width="5"/>
    <path d="M200 30 L310 150 L90 150 Z" fill="${f(0)}" ${o}/>
    <path d="M90 150 H310 L200 300 Z" fill="${f(1)}" ${o}/>
    <path d="M200 30 V300" ${o} fill="none" stroke-width="5"/>
    <path d="M205 318 l-22 -12 v24 Z M235 340 l22 -14 v26 Z M217 366 l-22 -10 v22 Z" fill="${f(2)}" ${o} stroke-width="5"/>` },
];

// The drawing as an SVG. colors: three css colors; hide: index of the part to grey out (or -1).
export function drawing(i, colors, hide = -1) {
  const a = ART[i]; if (!a) return '';
  const f = k => (k === hide ? 'url(#shq)' : colors[k]);
  return `<svg class="shart" viewBox="0 0 400 400" role="img" aria-label="${a.name}"><defs><pattern id="shq" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="26" height="26" fill="#d9dbe8"/><rect width="13" height="26" fill="#c3c6d8"/></pattern></defs>${a.draw(f)}</svg>`;
}

// "You know this one" rounds: things whose color everybody knows, with that part left blank. The color is the
// usual one for the thing; f is the paint for the blank part (the grey hatch, or the real color at the reveal).
export const KNOWN = [
  { id: 'bus', q: 'a school bus', color: { h: 45, s: 100, l: 50 }, draw: f => `
    <rect x="40" y="110" width="320" height="170" rx="26" fill="${f}" ${o}/><rect x="40" y="225" width="320" height="16" fill="${INK}"/>
    <rect x="70" y="135" width="60" height="60" rx="8" fill="#bfe6ff" ${o} stroke-width="5"/><rect x="145" y="135" width="60" height="60" rx="8" fill="#bfe6ff" ${o} stroke-width="5"/><rect x="220" y="135" width="60" height="60" rx="8" fill="#bfe6ff" ${o} stroke-width="5"/><rect x="295" y="135" width="45" height="110" rx="8" fill="#bfe6ff" ${o} stroke-width="5"/>
    <circle cx="115" cy="285" r="34" fill="${INK}"/><circle cx="115" cy="285" r="14" fill="#c9cde0"/><circle cx="290" cy="285" r="34" fill="${INK}"/><circle cx="290" cy="285" r="14" fill="#c9cde0"/>` },
  { id: 'stop', q: 'a stop sign', color: { h: 0, s: 85, l: 45 }, draw: f => `
    <rect x="188" y="250" width="24" height="130" fill="#8a8fb8" ${o}/>
    <path d="M145 40 H255 L335 120 V230 L255 310 H145 L65 230 V120 Z" fill="${f}" ${o}/>
    <path d="M152 58 H248 L318 128 V222 L248 292 H152 L82 222 V128 Z" fill="none" stroke="#fff" stroke-width="7"/>
    <rect x="120" y="150" width="160" height="50" rx="8" fill="#fff" opacity=".9"/>` },
  { id: 'tennis', q: 'a tennis ball', color: { h: 68, s: 85, l: 55 }, draw: f => `
    <circle cx="200" cy="200" r="150" fill="${f}" ${o}/>
    <path d="M95 95 Q190 200 95 305 M305 95 Q210 200 305 305" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'carrot', q: 'a carrot', color: { h: 28, s: 92, l: 52 }, draw: f => `
    <path d="M250 110 Q230 40 265 30 Q262 75 275 100 Q300 45 335 55 Q305 85 300 120 Q345 100 365 130 Q320 135 290 150 Z" fill="#4caf50" ${o}/>
    <path d="M225 115 Q300 110 300 165 Q250 290 60 370 Q120 190 225 115 Z" fill="${f}" ${o}/>
    <path d="M205 170 l30 18 M165 230 l28 16 M125 290 l24 12" ${o} fill="none" stroke-width="5"/>` },
  { id: 'berry', q: 'a strawberry', color: { h: 354, s: 80, l: 48 }, draw: f => `
    <path d="M200 380 Q40 270 80 150 Q130 90 200 110 Q270 90 320 150 Q360 270 200 380 Z" fill="${f}" ${o}/>
    <path d="M200 115 Q150 60 95 95 Q150 110 165 140 Q200 120 235 140 Q250 110 305 95 Q250 60 200 115 Z" fill="#4caf50" ${o}/><path d="M200 110 V60" ${o}/>
    <path d="M150 190 v12 M200 180 v12 M250 190 v12 M170 250 v12 M230 250 v12 M200 310 v12" stroke="#ffe38a" stroke-width="8" stroke-linecap="round"/>` },
  { id: 'bball', q: 'a basketball', color: { h: 22, s: 82, l: 48 }, draw: f => `
    <circle cx="200" cy="200" r="150" fill="${f}" ${o}/>
    <path d="M50 200 H350 M200 50 V350 M95 95 Q170 200 95 305 M305 95 Q230 200 305 305" fill="none" ${o}/>` },
  { id: 'duck', q: 'a rubber duck', color: { h: 50, s: 100, l: 55 }, draw: f => `
    <path d="M60 250 Q50 180 120 200 Q170 215 190 190 Q150 150 175 100 Q200 55 255 65 Q310 80 305 140 Q300 175 275 195 Q350 215 340 280 Q325 350 200 350 Q75 350 60 250 Z" fill="${f}" ${o}/>
    <path d="M300 120 Q360 115 365 140 Q340 160 300 152 Z" fill="#f28a1d" ${o}/>${eye(255, 115, 13)}
    <path d="M150 265 Q200 300 250 265" ${o} fill="none" stroke-width="5"/>` },
  { id: 'frog', q: 'a frog', color: { h: 110, s: 55, l: 42 }, draw: f => `
    <ellipse cx="200" cy="250" rx="150" ry="105" fill="${f}" ${o}/>
    <circle cx="130" cy="140" r="48" fill="${f}" ${o}/><circle cx="270" cy="140" r="48" fill="${f}" ${o}/>
    ${eye(130, 135, 24)}${eye(270, 135, 24)}
    <path d="M110 255 Q200 330 290 255" ${o} fill="none"/><ellipse cx="200" cy="300" rx="55" ry="30" fill="#fff8" />
    <path d="M60 330 q-25 25 5 40 M340 330 q25 25 -5 40" ${o} fill="none"/>` },
  { id: 'flamingo', q: 'a flamingo', color: { h: 340, s: 90, l: 72 }, draw: f => `
    <path d="M205 270 V375 M175 375 H235" ${o} fill="none"/>
    <path d="M150 80 Q150 30 195 35 Q235 40 235 80 Q235 130 190 160 Q150 190 200 200 Q300 190 320 240 Q310 300 200 290 Q110 285 110 220 Q112 170 160 140 Q190 120 190 85 Q185 70 170 75 L150 80 Z" fill="${f}" ${o}/>
    <path d="M150 80 L105 95 L150 105 Z" fill="${INK}" ${o}/>${eye(190, 65, 8)}` },
  { id: 'eggplant', q: 'an eggplant', color: { h: 285, s: 42, l: 28 }, draw: f => `
    <path d="M250 110 Q330 150 310 250 Q285 370 180 370 Q80 365 90 270 Q100 190 190 150 Q220 135 250 110 Z" fill="${f}" ${o}/>
    <path d="M225 95 Q250 60 285 55 L300 80 Q275 90 268 120 Q300 120 315 150 Q275 150 255 135 Q235 160 200 160 Q215 130 225 95 Z" fill="#4caf50" ${o}/>
    <path d="M130 250 Q135 300 175 325" fill="none" stroke="#fff6" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'blueberry', q: 'a blueberry', color: { h: 225, s: 48, l: 38 }, draw: f => `
    <circle cx="200" cy="215" r="150" fill="${f}" ${o}/>
    <path d="M200 100 l22 30 l36 -8 l-14 34 l26 26 l-36 6 l-12 34 l-22 -30 l-36 8 l14 -34 l-26 -26 l36 -6 Z" fill="${INK}" opacity=".55"/>
    <path d="M95 190 Q105 130 150 105" fill="none" stroke="#fff6" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'choc', q: 'a chocolate bar', color: { h: 22, s: 55, l: 25 }, draw: f => `
    <g transform="rotate(-12 200 200)"><rect x="90" y="60" width="220" height="290" rx="14" fill="${f}" ${o}/>
    <path d="M90 130 H310 M90 200 H310 M90 270 H310 M163 60 V350 M237 60 V350" ${o} fill="none" stroke-width="5"/>
    <rect x="80" y="230" width="240" height="130" rx="10" fill="#c9cde0" ${o}/><path d="M80 262 l30 -22 l30 22 l30 -22 l30 22 l30 -22 l30 22 l30 -22 l30 22" ${o} fill="none" stroke-width="5"/></g>` },
  { id: 'snowman', q: 'a snowman', color: { h: 0, s: 0, l: 97 }, draw: f => `
    <rect x="0" y="0" width="400" height="400" fill="#9ccff0"/>
    <circle cx="200" cy="290" r="95" fill="${f}" ${o}/><circle cx="200" cy="165" r="68" fill="${f}" ${o}/>
    <rect x="150" y="45" width="100" height="65" fill="${INK}"/><rect x="125" y="100" width="150" height="16" rx="6" fill="${INK}"/>
    <circle cx="178" cy="150" r="8" fill="${INK}"/><circle cx="222" cy="150" r="8" fill="${INK}"/><path d="M200 165 L250 178 L200 185 Z" fill="#f28a1d" ${o} stroke-width="5"/>
    <circle cx="200" cy="250" r="8" fill="${INK}"/><circle cx="200" cy="290" r="8" fill="${INK}"/><circle cx="200" cy="330" r="8" fill="${INK}"/>
    <path d="M135 215 Q200 245 265 215 L262 235 Q200 265 138 235 Z" fill="#e2473b" ${o} stroke-width="5"/>` },
  { id: 'eight', q: 'an eight ball', color: { h: 0, s: 0, l: 8 }, draw: f => `
    <rect x="0" y="0" width="400" height="400" fill="#3fa36b"/>
    <circle cx="200" cy="200" r="150" fill="${f}" stroke="#fff" stroke-width="7"/>
    <circle cx="200" cy="165" r="62" fill="#fff"/><text x="200" y="198" font-size="92" font-weight="800" text-anchor="middle" font-family="Outfit,Arial,sans-serif" fill="${INK}">8</text>` },
  { id: 'pig', q: 'a pig', color: { h: 350, s: 78, l: 80 }, draw: f => `
    <path d="M95 110 L70 45 L140 80 Z" fill="${f}" ${o}/><path d="M305 110 L330 45 L260 80 Z" fill="${f}" ${o}/>
    <circle cx="200" cy="210" r="145" fill="${f}" ${o}/>
    <ellipse cx="200" cy="250" rx="62" ry="45" fill="#fff5" ${o}/><ellipse cx="180" cy="250" rx="9" ry="15" fill="${INK}"/><ellipse cx="220" cy="250" rx="9" ry="15" fill="${INK}"/>
    ${eye(145, 170, 15)}${eye(255, 170, 15)}` },
  { id: 'orange', q: 'an orange', color: { h: 30, s: 100, l: 50 }, draw: f => `
    <circle cx="200" cy="225" r="145" fill="${f}" ${o}/>
    <path d="M200 85 Q230 30 290 45 Q265 95 205 90 Z" fill="#4caf50" ${o}/><path d="M200 88 V62" ${o}/>
    <path d="M100 200 Q110 140 155 115" fill="none" stroke="#fff6" stroke-width="12" stroke-linecap="round"/>` },
];
export function knownDrawing(i, color) {
  const a = KNOWN[i]; if (!a) return '';
  return `<svg class="shart" viewBox="0 0 400 400" role="img" aria-label="${a.q}"><defs><pattern id="shq" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="26" height="26" fill="#d9dbe8"/><rect width="13" height="26" fill="#c3c6d8"/></pattern></defs>${a.draw(color || 'url(#shq)')}</svg>`;
}
