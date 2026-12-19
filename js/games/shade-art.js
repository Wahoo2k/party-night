// Drawings for Hue Knew?. Our own flat cartoon art: each drawing has three named parts whose colors are chosen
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
    <path d="M128 330 Q120 250 200 250 Q280 250 272 330 Q240 352 200 346 Q160 352 128 330 Z" fill="${f(2)}" ${o}/>
    <path d="M170 288 Q186 280 200 288 Q214 280 230 288 M178 314 Q200 306 222 314" ${o} fill="none" stroke-width="4" opacity=".45"/>
    ${eye(165, 140, 22)}${eye(238, 140, 22)}
    <path d="M165 190 Q200 216 235 190" ${o} fill="none"/><path d="M180 197 l7 12 l7 -10 M208 199 l7 11 l7 -12" ${o} fill="#fff" stroke-width="4"/>` },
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
  // 3 Dec (Tom: "add more for Hue Knew"): ten more drawings.
  { id: 'sailboat', name: 'sailboat', parts: ['sail', 'hull', 'flag'], draw: f => `
    <path d="M195 60 V300" ${o}/>
    <path d="M195 70 L195 280 L90 280 Z" fill="${f(0)}" ${o}/><path d="M205 95 L205 280 L300 280 Z" fill="${f(0)}" ${o}/>
    <path d="M60 300 H340 L300 360 H100 Z" fill="${f(1)}" ${o}/>
    <path d="M195 60 L250 40 L195 22 Z" fill="${f(2)}" ${o}/>
    <path d="M30 375 Q70 360 110 375 T190 375 T270 375 T370 375" fill="none" stroke="#5aa9e6" stroke-width="8" stroke-linecap="round"/>` },
  { id: 'teapot', name: 'teapot', parts: ['lid', 'pot', 'spout and handle'], draw: f => `
    <path d="M105 230 Q40 200 50 150 Q70 140 90 160 Q95 195 120 210 Z" fill="${f(2)}" ${o}/>
    <path d="M290 180 Q370 170 360 240 Q350 290 290 280" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M290 180 Q370 170 360 240 Q350 290 290 280" fill="none" stroke="${f(2)}" stroke-width="16" stroke-linecap="round"/>
    <ellipse cx="200" cy="245" rx="110" ry="100" fill="${f(1)}" ${o}/>
    <path d="M120 160 Q200 110 280 160 Z" fill="${f(0)}" ${o}/><circle cx="200" cy="122" r="16" fill="${f(0)}" ${o}/>
    <path d="M110 250 Q200 280 290 250" fill="none" stroke="#fff" stroke-width="10" opacity=".7"/>` },
  { id: 'owl', name: 'owl', parts: ['body', 'wings', 'belly'], draw: f => `
    <ellipse cx="200" cy="220" rx="120" ry="140" fill="${f(0)}" ${o}/>
    <path d="M85 200 Q40 270 110 330 Q120 260 85 200 Z" fill="${f(1)}" ${o}/><path d="M315 200 Q360 270 290 330 Q280 260 315 200 Z" fill="${f(1)}" ${o}/>
    <ellipse cx="200" cy="265" rx="70" ry="80" fill="${f(2)}" ${o}/>
    <path d="M100 95 L130 135 M300 95 L270 135" ${o}/>
    ${eye(155, 160, 30)}${eye(245, 160, 30)}<path d="M185 195 L200 220 L215 195 Z" fill="#ffb347" ${o} stroke-width="5"/>
    <path d="M165 360 v20 M235 360 v20" ${o} stroke="#ffb347"/>` },
  { id: 'lighthouse', name: 'lighthouse', parts: ['lamp room', 'tower', 'base'], draw: f => `
    <path d="M150 340 L170 130 H230 L250 340 Z" fill="${f(1)}" ${o}/>
    <path d="M163 200 H237 M158 260 H242" stroke="#fff" stroke-width="14"/>
    <rect x="160" y="80" width="80" height="50" rx="6" fill="${f(0)}" ${o}/><path d="M150 80 L200 40 L250 80 Z" fill="${INK}"/>
    <rect x="182" y="92" width="36" height="26" fill="#ffe38a" ${o} stroke-width="5"/>
    <path d="M90 340 H310 L330 380 H70 Z" fill="${f(2)}" ${o}/>
    <path d="M240 105 L370 70 M240 110 L370 150" stroke="#ffe38a" stroke-width="8" opacity=".8"/>` },
  { id: 'turtle', name: 'turtle', parts: ['shell', 'head and legs', 'shell spots'], draw: f => `
    <ellipse cx="320" cy="250" rx="45" ry="35" fill="${f(1)}" ${o}/>${eye(330, 240, 9)}
    <ellipse cx="120" cy="310" rx="28" ry="22" fill="${f(1)}" ${o}/><ellipse cx="270" cy="310" rx="28" ry="22" fill="${f(1)}" ${o}/>
    <path d="M60 290 Q70 150 190 140 Q300 150 300 290 Z" fill="${f(0)}" ${o}/>
    <circle cx="180" cy="210" r="28" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="115" cy="250" r="20" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="250" cy="245" r="20" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M50 290 H310" ${o}/>` },
  { id: 'tree', name: 'apple tree', parts: ['leaves', 'trunk', 'apples'], draw: f => `
    <path d="M175 380 L185 230 H215 L225 380 Z" fill="${f(1)}" ${o}/>
    <path d="M200 40 Q290 40 300 110 Q360 140 330 210 Q320 270 250 260 Q200 290 150 260 Q80 270 70 210 Q40 140 100 110 Q110 40 200 40 Z" fill="${f(0)}" ${o}/>
    <circle cx="140" cy="150" r="17" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="250" cy="120" r="17" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="210" cy="200" r="17" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="285" cy="205" r="17" fill="${f(2)}" ${o} stroke-width="5"/>` },
  { id: 'snail', name: 'snail', parts: ['shell', 'body', 'antennae'], draw: f => `
    <path d="M300 200 L320 130 M330 205 L360 140" ${o} stroke="${f(2)}" stroke-width="10"/><circle cx="320" cy="128" r="12" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="362" cy="138" r="12" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M40 330 Q50 300 120 300 H300 Q350 300 350 240 Q360 200 320 200 Q290 210 300 260 L300 300" fill="${f(1)}" ${o}/>
    <circle cx="175" cy="215" r="105" fill="${f(0)}" ${o}/>
    <path d="M175 215 m0 -15 a15 15 0 1 1 -15 15 a40 40 0 0 1 40 -40 a65 65 0 0 1 65 65 a90 90 0 0 1 -90 90" fill="none" ${o} stroke-width="6"/>
    ${eye(325, 225, 9)}` },
  { id: 'train', name: 'train engine', parts: ['cab', 'boiler', 'wheels'], draw: f => `
    <rect x="230" y="110" width="120" height="170" rx="10" fill="${f(0)}" ${o}/><rect x="255" y="135" width="70" height="55" rx="6" fill="#bfe6ff" ${o} stroke-width="5"/>
    <rect x="60" y="170" width="180" height="110" rx="40" fill="${f(1)}" ${o}/><rect x="90" y="110" width="40" height="65" fill="${INK}"/>
    <path d="M110 105 Q90 70 120 55 Q140 30 175 45" fill="none" stroke="#c9cde0" stroke-width="16" stroke-linecap="round"/>
    <circle cx="110" cy="300" r="38" fill="${f(2)}" ${o}/><circle cx="200" cy="300" r="38" fill="${f(2)}" ${o}/><circle cx="300" cy="300" r="38" fill="${f(2)}" ${o}/>
    <circle cx="110" cy="300" r="10" fill="${INK}"/><circle cx="200" cy="300" r="10" fill="${INK}"/><circle cx="300" cy="300" r="10" fill="${INK}"/>` },
  { id: 'mushroom', name: 'mushroom', parts: ['cap', 'stem', 'spots'], draw: f => `
    <path d="M160 200 Q150 330 140 360 H260 Q250 330 240 200 Z" fill="${f(1)}" ${o}/>
    <path d="M40 220 Q50 60 200 50 Q350 60 360 220 Z" fill="${f(0)}" ${o}/>
    <circle cx="130" cy="140" r="26" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="220" cy="105" r="22" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="290" cy="170" r="24" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="200" cy="180" r="16" fill="${f(2)}" ${o} stroke-width="5"/>
    ${eye(180, 270, 9)}${eye(220, 270, 9)}` },
  { id: 'cat', name: 'cat', parts: ['head', 'body', 'tail'], draw: f => `
    <path d="M270 330 Q360 330 350 240 Q345 200 320 210" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="M270 330 Q360 330 350 240 Q345 200 320 210" fill="none" stroke="${f(2)}" stroke-width="20" stroke-linecap="round"/>
    <ellipse cx="200" cy="290" rx="100" ry="80" fill="${f(1)}" ${o}/>
    <path d="M110 70 L135 140 M290 70 L265 140" ${o}/>
    <path d="M115 60 L150 120 L250 120 L285 60 L300 160 Q300 230 200 230 Q100 230 100 160 Z" fill="${f(0)}" ${o}/>
    ${eye(165, 160, 14)}${eye(235, 160, 14)}<path d="M190 190 L200 200 L210 190" ${o} fill="none" stroke-width="5"/>
    <path d="M150 195 H90 M150 205 L95 220 M250 195 H310 M250 205 L305 220" ${o} stroke-width="4"/>` },
  // 5 Dec: 30 more drawings (Tom: "More Hue Knew").
  { id: 'tulip', name: 'tulip', parts: ['flower', 'leaves', 'pot'], draw: f => `
    <path d="M200 160 V300" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M200 160 V300" stroke="#4caf50" stroke-width="7" stroke-linecap="round"/>
    <path d="M200 290 Q120 260 110 180 Q170 200 200 270 Z M200 290 Q280 260 290 180 Q230 200 200 270 Z" fill="${f(1)}" ${o}/>
    <path d="M130 70 L165 110 L200 55 L235 110 L270 70 Q285 170 200 185 Q115 170 130 70 Z" fill="${f(0)}" ${o}/>
    <path d="M125 290 H275 L255 380 H145 Z" fill="${f(2)}" ${o}/><path d="M115 285 H285 V312 H115 Z" fill="${f(2)}" ${o}/>` },
  { id: 'lollipop', name: 'lollipop', parts: ['candy', 'swirl', 'stick'], draw: f => `
    <rect x="186" y="230" width="28" height="160" rx="12" fill="${f(2)}" ${o}/>
    <circle cx="200" cy="150" r="120" fill="${f(0)}" ${o}/>
    <path d="M200 150 m0 -10 a10 10 0 1 1 -10 10 a25 25 0 0 1 25 -25 a40 40 0 0 1 40 40 a55 55 0 0 1 -55 55 a70 70 0 0 1 -70 -70 a85 85 0 0 1 85 -85" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>
    <path d="M200 150 m0 -10 a10 10 0 1 1 -10 10 a25 25 0 0 1 25 -25 a40 40 0 0 1 40 40 a55 55 0 0 1 -55 55 a70 70 0 0 1 -70 -70 a85 85 0 0 1 85 -85" fill="none" stroke="${f(1)}" stroke-width="13" stroke-linecap="round"/>` },
  { id: 'backpack', name: 'backpack', parts: ['bag', 'pocket', 'straps'], draw: f => `
    <path d="M150 80 Q150 40 200 40 Q250 40 250 80" fill="none" stroke="${INK}" stroke-width="28"/><path d="M150 80 Q150 40 200 40 Q250 40 250 80" fill="none" stroke="${f(2)}" stroke-width="14"/>
    <rect x="95" y="70" width="210" height="300" rx="60" fill="${f(0)}" ${o}/>
    <rect x="70" y="170" width="30" height="150" rx="14" fill="${f(2)}" ${o}/><rect x="300" y="170" width="30" height="150" rx="14" fill="${f(2)}" ${o}/>
    <rect x="130" y="230" width="140" height="110" rx="26" fill="${f(1)}" ${o}/><path d="M145 262 H255" ${o} stroke-width="5"/><circle cx="235" cy="262" r="7" fill="#c9cde0" ${o} stroke-width="4"/>` },
  { id: 'crayon', name: 'crayon', parts: ['wrapper', 'tip', 'stripes'], draw: f => `
    <g transform="rotate(-35 200 200)">
    <path d="M95 160 L40 200 L95 240 Z" fill="${f(1)}" ${o}/>
    <rect x="95" y="160" width="250" height="80" rx="8" fill="${f(0)}" ${o}/>
    <rect x="130" y="160" width="22" height="80" fill="${f(2)}" ${o} stroke-width="5"/><rect x="288" y="160" width="22" height="80" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M175 200 H265" ${o} stroke-width="5"/></g>` },
  { id: 'bicycle', name: 'bicycle', parts: ['frame', 'tires', 'seat'], draw: f => `
    <circle cx="105" cy="270" r="75" fill="none" stroke="${INK}" stroke-width="26"/><circle cx="105" cy="270" r="75" fill="none" stroke="${f(1)}" stroke-width="13"/>
    <circle cx="295" cy="270" r="75" fill="none" stroke="${INK}" stroke-width="26"/><circle cx="295" cy="270" r="75" fill="none" stroke="${f(1)}" stroke-width="13"/>
    <path d="M105 270 L175 160 L280 160 L295 270 M175 160 L200 270 L105 270 M200 270 L280 160 M280 160 L265 110" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M105 270 L175 160 L280 160 L295 270 M175 160 L200 270 L105 270 M200 270 L280 160 M280 160 L265 110" fill="none" stroke="${f(0)}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M240 105 H300" ${o} stroke-width="12"/><path d="M140 140 Q175 125 210 140 Q175 158 140 140 Z" fill="${f(2)}" ${o}/>
    <circle cx="200" cy="270" r="14" fill="#c9cde0" ${o} stroke-width="5"/>` },
  { id: 'dog', name: 'dog', parts: ['head', 'ears', 'body'], draw: f => `
    <ellipse cx="220" cy="300" rx="120" ry="70" fill="${f(2)}" ${o}/><path d="M330 280 Q375 250 360 210" fill="none" ${o} stroke-width="16"/>
    <circle cx="160" cy="165" r="95" fill="${f(0)}" ${o}/>
    <path d="M85 110 Q40 120 45 210 Q75 230 95 180 Z M235 110 Q280 120 275 210 Q245 230 225 180 Z" fill="${f(1)}" ${o}/>
    ${eye(130, 155, 13)}${eye(195, 155, 13)}<ellipse cx="162" cy="200" rx="22" ry="15" fill="${INK}"/><path d="M140 225 Q162 245 184 225" ${o} fill="none" stroke-width="5"/>` },
  { id: 'truck', name: 'truck', parts: ['cab', 'cargo box', 'hubcaps'], draw: f => `
    <rect x="30" y="100" width="220" height="180" rx="10" fill="${f(1)}" ${o}/>
    <path d="M250 160 H320 L365 220 V280 H250 Z" fill="${f(0)}" ${o}/><path d="M265 175 H312 L340 215 H265 Z" fill="#bfe6ff" ${o} stroke-width="5"/>
    <circle cx="100" cy="295" r="40" fill="${INK}"/><circle cx="100" cy="295" r="19" fill="${f(2)}" ${o} stroke-width="4"/>
    <circle cx="305" cy="295" r="40" fill="${INK}"/><circle cx="305" cy="295" r="19" fill="${f(2)}" ${o} stroke-width="4"/>` },
  { id: 'tent', name: 'tent', parts: ['tent', 'door flap', 'flag'], draw: f => `
    <path d="M200 70 V30" ${o}/><path d="M200 32 L255 48 L200 64 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M200 70 L360 340 H40 Z" fill="${f(0)}" ${o}/>
    <path d="M200 120 L270 340 H200 Z" fill="${f(1)}" ${o}/><path d="M200 120 L150 340 H200 Z" fill="${INK}" opacity=".85"/>
    <path d="M20 345 H380" ${o}/>` },
  { id: 'castle', name: 'castle', parts: ['towers', 'wall', 'flags'], draw: f => `
    <path d="M85 80 V40 M315 80 V40" ${o}/><path d="M85 42 L130 56 L85 70 Z M315 42 L360 56 L315 70 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    <rect x="125" y="170" width="150" height="190" fill="${f(1)}" ${o}/><path d="M125 170 v-25 h25 v25 h25 v-25 h25 v25 h25 v-25 h25 v25 h25 v-25" fill="${f(1)}" ${o}/>
    <path d="M45 360 V105 H70 V80 H100 V105 H125 V360 Z M275 360 V105 H300 V80 H330 V105 H355 V360 Z" fill="${f(0)}" ${o}/>
    <path d="M170 360 V285 Q200 250 230 285 V360 Z" fill="${INK}"/><rect x="72" y="160" width="24" height="40" rx="12" fill="${INK}"/><rect x="304" y="160" width="24" height="40" rx="12" fill="${INK}"/>` },
  { id: 'butterfly', name: 'butterfly', parts: ['top wings', 'bottom wings', 'body'], draw: f => `
    <path d="M195 190 Q120 270 120 330 Q160 360 195 260 Z M205 190 Q280 270 280 330 Q240 360 205 260 Z" fill="${f(1)}" ${o}/>
    <path d="M195 180 Q120 50 50 80 Q40 200 195 220 Z M205 180 Q280 50 350 80 Q360 200 205 220 Z" fill="${f(0)}" ${o}/>
    <circle cx="110" cy="140" r="20" fill="#fff8" ${o} stroke-width="4"/><circle cx="290" cy="140" r="20" fill="#fff8" ${o} stroke-width="4"/>
    <ellipse cx="200" cy="215" rx="18" ry="95" fill="${f(2)}" ${o}/><path d="M192 125 Q170 70 150 65 M208 125 Q230 70 250 65" fill="none" ${o} stroke-width="5"/>` },
  { id: 'gift', name: 'present', parts: ['box', 'ribbon', 'bow'], draw: f => `
    <rect x="70" y="160" width="260" height="200" rx="8" fill="${f(0)}" ${o}/><rect x="55" y="125" width="290" height="55" rx="8" fill="${f(0)}" ${o}/>
    <rect x="180" y="125" width="40" height="235" fill="${f(1)}" ${o}/>
    <path d="M200 125 Q120 40 100 90 Q100 125 200 125 Z M200 125 Q280 40 300 90 Q300 125 200 125 Z" fill="${f(2)}" ${o}/><circle cx="200" cy="120" r="16" fill="${f(2)}" ${o}/>` },
  { id: 'mitten', name: 'mitten', parts: ['mitten', 'cuff', 'heart'], draw: f => `
    <path d="M120 290 V140 Q120 50 205 50 Q290 50 290 140 V290 Z" fill="${f(0)}" ${o}/>
    <path d="M120 200 Q60 190 60 140 Q65 100 110 120 L120 150" fill="${f(0)}" ${o}/>
    <rect x="105" y="280" width="200" height="85" rx="14" fill="${f(1)}" ${o}/><path d="M135 290 V355 M165 290 V355 M195 290 V355 M225 290 V355 M255 290 V355" ${o} stroke-width="5"/>
    <path d="M205 230 Q150 190 170 155 Q190 135 205 160 Q220 135 240 155 Q260 190 205 230 Z" fill="${f(2)}" ${o} stroke-width="5"/>` },
  { id: 'bucket', name: 'paint can', parts: ['can', 'paint', 'handle'], draw: f => `
    <path d="M95 160 Q200 20 305 160" fill="none" stroke="${INK}" stroke-width="22"/><path d="M95 160 Q200 20 305 160" fill="none" stroke="${f(2)}" stroke-width="10"/>
    <path d="M90 150 H310 L290 370 H110 Z" fill="${f(0)}" ${o}/>
    <path d="M90 150 H310 V190 Q290 230 270 195 Q255 260 230 200 Q200 240 175 195 Q150 250 130 195 Q110 225 90 190 Z" fill="${f(1)}" ${o}/>
    <ellipse cx="200" cy="150" rx="110" ry="18" fill="${f(1)}" ${o}/>` },
  { id: 'couch', name: 'couch', parts: ['frame', 'cushions', 'legs'], draw: f => `
    <rect x="80" y="320" width="26" height="45" rx="6" fill="${f(2)}" ${o}/><rect x="294" y="320" width="26" height="45" rx="6" fill="${f(2)}" ${o}/>
    <rect x="70" y="110" width="260" height="140" rx="30" fill="${f(0)}" ${o}/>
    <rect x="40" y="190" width="320" height="140" rx="26" fill="${f(0)}" ${o}/>
    <rect x="90" y="205" width="105" height="65" rx="16" fill="${f(1)}" ${o}/><rect x="205" y="205" width="105" height="65" rx="16" fill="${f(1)}" ${o}/>
    <rect x="30" y="170" width="55" height="160" rx="24" fill="${f(0)}" ${o}/><rect x="315" y="170" width="55" height="160" rx="24" fill="${f(0)}" ${o}/>` },
  { id: 'lamp', name: 'lamp', parts: ['shade', 'stand', 'base'], draw: f => `
    <rect x="186" y="190" width="28" height="150" fill="${f(1)}" ${o}/>
    <ellipse cx="200" cy="350" rx="95" ry="28" fill="${f(2)}" ${o}/>
    <path d="M130 60 H270 L320 200 H80 Z" fill="${f(0)}" ${o}/>
    <path d="M150 230 Q200 250 250 230" fill="none" stroke="#ffd60a" stroke-width="8" stroke-linecap="round" opacity=".7"/>` },
  { id: 'clock', name: 'alarm clock', parts: ['clock', 'bells', 'face'], draw: f => `
    <circle cx="110" cy="95" r="50" fill="${f(1)}" ${o}/><circle cx="290" cy="95" r="50" fill="${f(1)}" ${o}/>
    <path d="M130 330 L100 375 M270 330 L300 375" ${o} stroke-width="12"/>
    <circle cx="200" cy="215" r="140" fill="${f(0)}" ${o}/><circle cx="200" cy="215" r="108" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M200 215 V145 M200 215 L250 240" ${o} stroke-width="9"/><circle cx="200" cy="215" r="9" fill="${INK}"/>
    <path d="M200 115 v14 M300 215 h-14 M200 315 v-14 M100 215 h14" ${o} stroke-width="6"/>` },
  { id: 'octopus', name: 'octopus', parts: ['head', 'tentacles', 'spots'], draw: f => `
    <path d="M90 230 Q40 300 70 360 Q100 320 120 270 M140 250 Q110 330 150 380 Q170 320 170 270 M230 270 Q230 320 250 380 Q290 330 260 250 M280 270 Q300 320 330 360 Q360 300 310 230" fill="${f(1)}" ${o}/>
    <path d="M200 40 Q330 40 330 190 Q330 280 200 280 Q70 280 70 190 Q70 40 200 40 Z" fill="${f(0)}" ${o}/>
    <circle cx="140" cy="105" r="16" fill="${f(2)}" ${o} stroke-width="4"/><circle cx="260" cy="95" r="12" fill="${f(2)}" ${o} stroke-width="4"/><circle cx="225" cy="70" r="9" fill="${f(2)}" ${o} stroke-width="4"/>
    ${eye(160, 185, 18)}${eye(240, 185, 18)}<path d="M180 235 Q200 250 220 235" ${o} fill="none" stroke-width="5"/>` },
  { id: 'whale', name: 'whale', parts: ['back', 'belly', 'water spout'], draw: f => `
    <path d="M150 140 Q140 70 110 50 M150 140 Q170 70 200 50 M150 140 Q150 60 155 35" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
    <path d="M150 140 Q140 70 110 50 M150 140 Q170 70 200 50 M150 140 Q150 60 155 35" fill="none" stroke="${f(2)}" stroke-width="10" stroke-linecap="round"/>
    <path d="M40 230 Q40 140 160 140 Q290 140 320 220 L370 160 Q385 230 360 300 L320 260 Q290 320 160 320 Q40 320 40 230 Z" fill="${f(0)}" ${o}/>
    <path d="M45 245 Q80 315 175 315 Q260 315 300 270 Q220 290 45 245 Z" fill="${f(1)}" ${o} stroke-width="5"/>
    ${eye(110, 210, 13)}<path d="M60 250 Q100 262 140 250" ${o} fill="none" stroke-width="5"/>` },
  { id: 'crab', name: 'crab', parts: ['shell', 'claws', 'legs'], draw: f => `
    <path d="M110 230 L40 270 M110 255 L45 310 M290 230 L360 270 M290 255 L355 310" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
    <path d="M110 230 L40 270 M110 255 L45 310 M290 230 L360 270 M290 255 L355 310" stroke="${f(2)}" stroke-width="12" stroke-linecap="round"/>
    <path d="M120 190 L90 130 M280 190 L310 130" ${o} stroke-width="14"/>
    <path d="M90 140 Q30 120 45 70 Q70 40 100 60 L85 85 Q110 90 115 75 Q140 110 90 140 Z M310 140 Q370 120 355 70 Q330 40 300 60 L315 85 Q290 90 285 75 Q260 110 310 140 Z" fill="${f(1)}" ${o}/>
    <ellipse cx="200" cy="240" rx="115" ry="80" fill="${f(0)}" ${o}/>
    <path d="M175 175 V135 M225 175 V135" ${o}/>${eye(175, 130, 14)}${eye(225, 130, 14)}<path d="M175 265 Q200 285 225 265" ${o} fill="none" stroke-width="5"/>` },
  { id: 'jellyfish', name: 'jellyfish', parts: ['bell', 'tentacles', 'spots'], draw: f => `
    <path d="M110 200 Q90 260 120 300 Q150 340 120 380 M160 200 Q150 280 175 330 M200 200 Q215 280 195 380 M240 200 Q255 270 230 330 M290 200 Q320 270 285 300 Q260 330 290 375" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
    <path d="M110 200 Q90 260 120 300 Q150 340 120 380 M160 200 Q150 280 175 330 M200 200 Q215 280 195 380 M240 200 Q255 270 230 330 M290 200 Q320 270 285 300 Q260 330 290 375" fill="none" stroke="${f(1)}" stroke-width="9" stroke-linecap="round"/>
    <path d="M70 210 Q70 50 200 50 Q330 50 330 210 Q300 190 270 210 Q235 190 200 210 Q165 190 130 210 Q100 190 70 210 Z" fill="${f(0)}" ${o}/>
    <circle cx="150" cy="110" r="14" fill="${f(2)}" ${o} stroke-width="4"/><circle cx="255" cy="120" r="18" fill="${f(2)}" ${o} stroke-width="4"/><circle cx="210" cy="85" r="10" fill="${f(2)}" ${o} stroke-width="4"/>
    ${eye(165, 160, 11)}${eye(235, 160, 11)}` },
  { id: 'plane', name: 'airplane', parts: ['body', 'wings', 'tail'], draw: f => `
    <path d="M300 150 L340 60 L370 60 L350 175 Z" fill="${f(2)}" ${o}/>
    <path d="M30 210 Q40 160 110 160 H340 Q370 160 370 190 Q370 220 340 220 H90 Q40 220 30 210 Z" fill="${f(0)}" ${o}/>
    <path d="M150 200 L260 330 H300 L240 200 Z" fill="${f(1)}" ${o}/><path d="M160 170 L250 80 H285 L235 170 Z" fill="${f(1)}" ${o}/>
    <circle cx="140" cy="188" r="10" fill="#bfe6ff" ${o} stroke-width="4"/><circle cx="180" cy="188" r="10" fill="#bfe6ff" ${o} stroke-width="4"/><circle cx="220" cy="188" r="10" fill="#bfe6ff" ${o} stroke-width="4"/>
    <path d="M45 190 Q60 172 85 170 V195 Z" fill="#bfe6ff" ${o} stroke-width="4"/>` },
  { id: 'hotdog', name: 'hot dog', parts: ['bun', 'sausage', 'sauce'], draw: f => `
    <rect x="30" y="160" width="340" height="70" rx="35" fill="${f(1)}" ${o}/>
    <path d="M40 200 Q40 290 120 290 H280 Q360 290 360 200 Q340 240 280 240 H120 Q60 240 40 200 Z" fill="${f(0)}" ${o}/>
    <path d="M60 190 Q90 170 120 190 T180 190 T240 190 T300 190 T345 190" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
    <path d="M60 190 Q90 170 120 190 T180 190 T240 190 T300 190 T345 190" fill="none" stroke="${f(2)}" stroke-width="9" stroke-linecap="round"/>` },
  { id: 'burger', name: 'burger', parts: ['bun', 'patty', 'lettuce'], draw: f => `
    <path d="M60 175 Q60 60 200 60 Q340 60 340 175 Z" fill="${f(0)}" ${o}/>
    <path d="M150 105 l10 -6 M200 90 l10 -6 M250 105 l10 -6 M120 140 l10 -6 M280 140 l10 -6" stroke="#fff6" stroke-width="7" stroke-linecap="round"/>
    <path d="M50 185 Q80 160 110 185 Q140 160 170 185 Q200 160 230 185 Q260 160 290 185 Q320 160 350 185 L345 205 H55 Z" fill="${f(2)}" ${o}/>
    <rect x="55" y="200" width="290" height="55" rx="24" fill="${f(1)}" ${o}/>
    <path d="M60 265 H340 Q340 330 200 330 Q60 330 60 265 Z" fill="${f(0)}" ${o}/>` },
  { id: 'popsicle', name: 'ice pop', parts: ['top', 'bottom', 'stick'], draw: f => `
    <rect x="178" y="290" width="44" height="95" rx="18" fill="${f(2)}" ${o}/>
    <path d="M110 190 H290 V280 Q290 305 265 305 H135 Q110 305 110 280 Z" fill="${f(1)}" ${o}/>
    <path d="M110 190 V110 Q110 30 200 30 Q290 30 290 110 V190 Z" fill="${f(0)}" ${o}/>
    <path d="M150 70 V160" stroke="#fff7" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'headphones', name: 'headphones', parts: ['band', 'ear cups', 'cushions'], draw: f => `
    <path d="M80 240 V200 Q80 60 200 60 Q320 60 320 200 V240" fill="none" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="M80 240 V200 Q80 60 200 60 Q320 60 320 200 V240" fill="none" stroke="${f(0)}" stroke-width="26" stroke-linecap="round"/>
    <rect x="45" y="200" width="70" height="140" rx="30" fill="${f(1)}" ${o}/><rect x="285" y="200" width="70" height="140" rx="30" fill="${f(1)}" ${o}/>
    <rect x="105" y="215" width="35" height="110" rx="16" fill="${f(2)}" ${o}/><rect x="260" y="215" width="35" height="110" rx="16" fill="${f(2)}" ${o}/>` },
  { id: 'sock', name: 'sock', parts: ['sock', 'heel and toe', 'stripes'], draw: f => `
    <path d="M140 40 H270 V230 L330 290 Q370 340 320 375 Q290 390 250 360 L150 270 Q130 250 140 220 Z" fill="${f(0)}" ${o}/>
    <path d="M270 300 L330 290 Q370 340 320 375 Q290 390 250 360 Z" fill="${f(1)}" ${o}/><path d="M140 205 Q175 245 225 235 L220 275 L150 270 Q130 250 140 220 Z" fill="${f(1)}" ${o}/>
    <rect x="140" y="40" width="130" height="30" fill="${f(2)}" ${o} stroke-width="5"/><rect x="140" y="95" width="130" height="24" fill="${f(2)}" ${o} stroke-width="5"/><rect x="140" y="140" width="130" height="24" fill="${f(2)}" ${o} stroke-width="5"/>` },
  { id: 'tractor', name: 'tractor', parts: ['body', 'big wheel', 'small wheel'], draw: f => `
    <path d="M110 110 H210 V230 H110 Z" fill="${f(0)}" ${o}/><path d="M125 125 H195 V190 H125 Z" fill="#bfe6ff" ${o} stroke-width="5"/>
    <path d="M90 230 H340 V290 H90 Z M210 170 H320 V230 H210 Z" fill="${f(0)}" ${o}/><path d="M290 170 V120" ${o} stroke-width="14"/>
    <circle cx="140" cy="290" r="78" fill="${INK}"/><circle cx="140" cy="290" r="45" fill="${f(1)}" ${o}/>
    <circle cx="310" cy="315" r="48" fill="${INK}"/><circle cx="310" cy="315" r="25" fill="${f(2)}" ${o}/>` },
  { id: 'dino', name: 'dinosaur', parts: ['body', 'spikes', 'belly'], draw: f => `
    <path d="M150 120 L170 80 L190 115 L215 75 L235 120 L262 90 L275 140 L305 120 L310 175" fill="${f(1)}" ${o}/>
    <path d="M60 140 Q60 90 110 90 Q160 90 160 140 L170 160 Q280 120 320 200 Q350 250 390 230 Q370 300 300 300 L290 360 H250 L245 310 H180 L175 360 H135 L135 290 Q110 260 115 200 Q60 200 60 140 Z" fill="${f(0)}" ${o}/>
    <path d="M150 210 Q200 300 280 280 Q230 230 150 210 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    ${eye(105, 125, 12)}<path d="M65 160 Q90 170 115 160" ${o} fill="none" stroke-width="5"/>` },
  { id: 'snake', name: 'snake', parts: ['body', 'stripes', 'tongue'], draw: f => `
    <path d="M330 120 L375 110 M375 110 L390 95 M375 110 L392 122" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M330 120 L375 110 M375 110 L390 95 M375 110 L392 122" fill="none" stroke="${f(2)}" stroke-width="6" stroke-linecap="round"/>
    <path d="M60 330 Q60 260 140 270 Q220 280 220 220 Q220 160 280 150" fill="none" stroke="${INK}" stroke-width="66" stroke-linecap="round"/>
    <path d="M60 330 Q60 260 140 270 Q220 280 220 220 Q220 160 280 150" fill="none" stroke="${f(0)}" stroke-width="52" stroke-linecap="round"/>
    <path d="M60 330 Q60 260 140 270 Q220 280 220 220 Q220 160 280 150" fill="none" stroke="${f(1)}" stroke-width="52" stroke-dasharray="14 36"/>
    <ellipse cx="300" cy="135" rx="55" ry="40" fill="${f(0)}" ${o}/>${eye(305, 120, 11)}` },
  { id: 'toucan', name: 'toucan', parts: ['body', 'beak', 'chest'], draw: f => `
    <path d="M150 320 L130 380 M200 320 L210 380" ${o}/>
    <path d="M110 140 Q110 60 180 60 Q230 60 235 120 Q250 220 210 300 Q180 350 140 320 Q90 280 110 140 Z" fill="${f(0)}" ${o}/>
    <path d="M135 120 Q120 210 165 250 Q205 210 205 130 Q170 100 135 120 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M220 90 Q330 70 380 120 Q330 160 225 140 Z" fill="${f(1)}" ${o}/>${eye(190, 100, 13)}` },
  { id: 'teddy', name: 'teddy bear', parts: ['fur', 'tummy', 'bow tie'], draw: f => `
    <circle cx="120" cy="80" r="40" fill="${f(0)}" ${o}/><circle cx="280" cy="80" r="40" fill="${f(0)}" ${o}/>
    <ellipse cx="200" cy="290" rx="115" ry="95" fill="${f(0)}" ${o}/><circle cx="200" cy="140" r="95" fill="${f(0)}" ${o}/>
    <ellipse cx="200" cy="300" rx="65" ry="55" fill="${f(1)}" ${o} stroke-width="5"/>
    <ellipse cx="200" cy="175" rx="40" ry="30" fill="#fff6" ${o} stroke-width="5"/><ellipse cx="200" cy="165" rx="13" ry="9" fill="${INK}"/>
    ${eye(165, 125, 11)}${eye(235, 125, 11)}
    <path d="M200 235 L155 210 V260 Z M200 235 L245 210 V260 Z" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="200" cy="235" r="12" fill="${f(2)}" ${o} stroke-width="5"/>` },
  // 9 Dec (Tom took review item 3): 32 more drawings and 18 more known things: a standard game (4 drawings, 2 known) goes about 20 games before one comes back.
  { id: 'wcan', name: 'watering can', parts: ['can', 'spout', 'handle'], draw: f => `
    <path d="M115 160 Q200 30 285 160 L255 160 Q200 75 145 160 Z" fill="${f(2)}" ${o}/>
    <path d="M285 230 L360 145 L380 165 L305 275 Z" fill="${f(1)}" ${o}/><ellipse cx="370" cy="150" rx="18" ry="28" transform="rotate(40 370 150)" fill="${f(1)}" ${o}/>
    <rect x="95" y="150" width="210" height="210" rx="24" fill="${f(0)}" ${o}/>
    <path d="M130 200 Q200 225 270 200" ${o} fill="none" stroke-width="5"/>` },
  { id: 'sunhat', name: 'sun hat', parts: ['brim', 'crown', 'band'], draw: f => `
    <ellipse cx="200" cy="255" rx="180" ry="62" fill="${f(0)}" ${o}/>
    <path d="M110 255 Q105 105 200 105 Q295 105 290 255 Z" fill="${f(1)}" ${o}/>
    <path d="M110 212 Q200 238 290 212 L291 252 Q200 275 109 252 Z" fill="${f(2)}" ${o}/>
    <circle cx="255" cy="230" r="18" fill="#fff" ${o} stroke-width="5"/><circle cx="255" cy="230" r="7" fill="#ffd60a"/>` },
  { id: 'mailbox', name: 'mailbox', parts: ['box', 'flag', 'post'], draw: f => `
    <rect x="178" y="225" width="44" height="155" fill="${f(2)}" ${o}/>
    <path d="M70 235 V150 Q70 85 150 85 H250 Q330 85 330 150 V235 Z" fill="${f(0)}" ${o}/>
    <path d="M90 230 V155 Q90 110 140 108" ${o} fill="none" stroke-width="5"/>
    <path d="M300 160 V55 H360 V95 H318 V160 Z" fill="${f(1)}" ${o}/>` },
  { id: 'piggy', name: 'piggy bank', parts: ['body', 'ears', 'snout'], draw: f => `
    <rect x="110" y="280" width="40" height="70" rx="12" fill="#8a8fb8" ${o}/><rect x="240" y="280" width="40" height="70" rx="12" fill="#8a8fb8" ${o}/>
    <ellipse cx="195" cy="220" rx="150" ry="110" fill="${f(0)}" ${o}/>
    <path d="M135 140 L125 65 L190 115 Z" fill="${f(1)}" ${o}/><path d="M225 112 L285 65 L280 140 Z" fill="${f(1)}" ${o}/>
    <rect x="160" y="125" width="70" height="14" rx="7" fill="${INK}"/>
    <ellipse cx="342" cy="225" rx="36" ry="44" fill="${f(2)}" ${o}/><ellipse cx="332" cy="215" rx="6" ry="10" fill="${INK}"/><ellipse cx="352" cy="235" rx="6" ry="10" fill="${INK}"/>
    ${eye(280, 180, 13)}<path d="M45 220 Q20 200 40 185" ${o} fill="none" stroke-width="6"/>` },
  { id: 'boot', name: 'rain boot', parts: ['boot', 'sole', 'cuff'], draw: f => `
    <path d="M135 80 H255 V255 Q335 255 345 320 H135 Z" fill="${f(0)}" ${o}/>
    <rect x="120" y="315" width="235" height="48" rx="16" fill="${f(1)}" ${o}/>
    <rect x="122" y="48" width="146" height="56" rx="14" fill="${f(2)}" ${o}/>
    <path d="M165 150 V250" ${o} fill="none" stroke-width="5"/>` },
  { id: 'scooter', name: 'scooter', parts: ['deck', 'handlebar', 'wheels'], draw: f => `
    <path d="M285 285 L245 85 H225 V58 H305 V85 H268 L310 280 Z" fill="${f(1)}" ${o}/>
    <rect x="80" y="262" width="240" height="32" rx="14" fill="${f(0)}" ${o}/>
    <circle cx="105" cy="320" r="42" fill="${f(2)}" ${o}/><circle cx="105" cy="320" r="13" fill="#c9cde0" ${o} stroke-width="4"/>
    <circle cx="310" cy="320" r="42" fill="${f(2)}" ${o}/><circle cx="310" cy="320" r="13" fill="#c9cde0" ${o} stroke-width="4"/>` },
  { id: 'daisy', name: 'daisy', parts: ['petals', 'middle', 'leaves'], draw: f => `
    <path d="M200 230 Q195 310 205 390" fill="none" stroke="#3f8f3a" stroke-width="12" stroke-linecap="round"/>
    <ellipse cx="150" cy="320" rx="50" ry="22" transform="rotate(-25 150 320)" fill="${f(2)}" ${o}/><ellipse cx="255" cy="300" rx="50" ry="22" transform="rotate(25 255 300)" fill="${f(2)}" ${o}/>
    ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse cx="200" cy="80" rx="30" ry="58" transform="rotate(${a} 200 160)" fill="${f(0)}" ${o}/>`).join('')}
    <circle cx="200" cy="160" r="48" fill="${f(1)}" ${o}/>` },
  { id: 'bee', name: 'bee', parts: ['body', 'stripes', 'wings'], draw: f => `
    <ellipse cx="170" cy="120" rx="55" ry="75" transform="rotate(-20 170 120)" fill="${f(2)}" ${o}/><ellipse cx="245" cy="115" rx="50" ry="70" transform="rotate(20 245 115)" fill="${f(2)}" ${o}/>
    <path d="M45 240 L75 225 L75 255 Z" fill="${INK}"/>
    <ellipse cx="195" cy="240" rx="130" ry="92" fill="${f(0)}" ${o}/>
    <path d="M140 155 Q160 240 140 325 L178 330 Q198 240 178 150 Z M220 150 Q240 240 220 330 L256 324 Q276 240 256 156 Z" fill="${f(1)}" ${o}/>
    <circle cx="325" cy="225" r="55" fill="${f(0)}" ${o}/>${eye(340, 210, 13)}<path d="M320 255 Q340 268 358 252" ${o} fill="none" stroke-width="5"/>` },
  { id: 'partyhat', name: 'party hat', parts: ['hat', 'stripes', 'pom-pom'], draw: f => `
    <path d="M200 55 L320 350 H80 Z" fill="${f(0)}" ${o}/>
    <path d="M160 150 H240 L256 190 H144 Z M120 250 H280 L296 290 H104 Z" fill="${f(1)}" ${o} stroke-width="5"/>
    <circle cx="200" cy="52" r="36" fill="${f(2)}" ${o}/>` },
  { id: 'cake', name: 'layer cake', parts: ['top layer', 'bottom layer', 'icing'], draw: f => `
    <ellipse cx="200" cy="355" rx="175" ry="25" fill="#c9cde0" ${o}/>
    <rect x="70" y="240" width="260" height="110" rx="14" fill="${f(1)}" ${o}/>
    <rect x="100" y="150" width="200" height="95" rx="14" fill="${f(0)}" ${o}/>
    <path d="M95 160 Q95 125 130 125 H270 Q305 125 305 160 Q290 190 275 162 Q258 195 240 162 Q220 192 200 162 Q180 195 160 162 Q142 192 125 162 Q110 192 95 160 Z" fill="${f(2)}" ${o}/>
    <rect x="150" y="70" width="16" height="55" rx="4" fill="#fff" ${o} stroke-width="4"/><rect x="234" y="70" width="16" height="55" rx="4" fill="#fff" ${o} stroke-width="4"/>
    <path d="M158 40 Q170 55 158 66 Q146 55 158 40 Z M242 40 Q254 55 242 66 Q230 55 242 40 Z" fill="#ffb347" ${o} stroke-width="4"/>` },
  { id: 'skate', name: 'skateboard', parts: ['board', 'wheels', 'stripe'], draw: f => `
    <rect x="95" y="225" width="50" height="25" fill="#8a8fb8" ${o} stroke-width="5"/><rect x="255" y="225" width="50" height="25" fill="#8a8fb8" ${o} stroke-width="5"/>
    <circle cx="120" cy="275" r="34" fill="${f(1)}" ${o}/><circle cx="280" cy="275" r="34" fill="${f(1)}" ${o}/>
    <path d="M35 190 Q35 150 80 160 H320 Q365 150 365 190 Q365 232 320 222 H80 Q35 232 35 190 Z" fill="${f(0)}" ${o}/>
    <rect x="110" y="178" width="180" height="26" rx="13" fill="${f(2)}" ${o} stroke-width="5"/>` },
  { id: 'dragon', name: 'dragon', parts: ['body', 'wings', 'spikes'], draw: f => `
    <path d="M140 210 Q90 120 40 70 Q95 85 120 110 Q135 60 175 45 Q185 95 215 105 Q245 70 290 80 Q250 140 250 200 Z" fill="${f(1)}" ${o}/>
    <path d="M115 205 l18 -45 l22 40 Z M160 192 l20 -46 l20 42 Z M208 192 l20 -44 l18 46 Z M262 160 l14 -42 l24 30 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M85 275 Q20 290 35 360 Q60 320 105 305 Z" fill="${f(0)}" ${o}/>
    <rect x="120" y="300" width="40" height="60" rx="14" fill="${f(0)}" ${o}/><rect x="220" y="300" width="40" height="60" rx="14" fill="${f(0)}" ${o}/>
    <ellipse cx="190" cy="265" rx="120" ry="72" fill="${f(0)}" ${o}/>
    <circle cx="315" cy="170" r="55" fill="${f(0)}" ${o}/>${eye(325, 155, 13)}<circle cx="355" cy="185" r="5" fill="${INK}"/>
    <path d="M300 215 Q325 228 350 210" ${o} fill="none" stroke-width="5"/>` },
  { id: 'pencil', name: 'pencil', parts: ['body', 'eraser', 'tip'], draw: f => `
    <path d="M305 160 L375 200 L305 240 Z" fill="${f(2)}" ${o}/><path d="M352 187 L375 200 L352 213 Z" fill="${INK}"/>
    <rect x="95" y="160" width="215" height="80" fill="${f(0)}" ${o}/><path d="M95 187 H310 M95 213 H310" ${o} fill="none" stroke-width="4"/>
    <rect x="30" y="160" width="58" height="80" rx="16" fill="${f(1)}" ${o}/>
    <rect x="78" y="154" width="28" height="92" rx="4" fill="#c9cde0" ${o}/>` },
  { id: 'heli', name: 'helicopter', parts: ['body', 'tail', 'rotor'], draw: f => `
    <path d="M240 190 H360 V218 H250 Z" fill="${f(1)}" ${o}/><path d="M345 218 V155 L378 162 V218 Z" fill="${f(1)}" ${o}/>
    <path d="M110 300 V325 M230 300 V325 M70 330 H270" ${o} fill="none"/>
    <ellipse cx="170" cy="225" rx="115" ry="78" fill="${f(0)}" ${o}/>
    <path d="M100 215 Q105 165 160 160 V225 Z" fill="#bfe6ff" ${o} stroke-width="5"/>
    <rect x="160" y="120" width="22" height="30" fill="#8a8fb8" ${o} stroke-width="5"/>
    <rect x="30" y="102" width="290" height="20" rx="10" fill="${f(2)}" ${o}/>` },
  { id: 'sub', name: 'submarine', parts: ['hull', 'tower', 'propeller'], draw: f => `
    <path d="M195 115 V60 H235" ${o} fill="none"/>
    <rect x="150" y="105" width="95" height="85" rx="14" fill="${f(1)}" ${o}/>
    <ellipse cx="42" cy="205" rx="16" ry="38" fill="${f(2)}" ${o}/><ellipse cx="42" cy="275" rx="16" ry="38" fill="${f(2)}" ${o}/>
    <ellipse cx="205" cy="240" rx="165" ry="78" fill="${f(0)}" ${o}/>
    <circle cx="140" cy="240" r="22" fill="#bfe6ff" ${o} stroke-width="5"/><circle cx="210" cy="240" r="22" fill="#bfe6ff" ${o} stroke-width="5"/><circle cx="280" cy="240" r="22" fill="#bfe6ff" ${o} stroke-width="5"/>` },
  { id: 'tshirt', name: 'T-shirt', parts: ['shirt', 'sleeves', 'pocket'], draw: f => `
    <path d="M125 75 L35 150 L85 215 L135 178 Z M275 75 L365 150 L315 215 L265 178 Z" fill="${f(1)}" ${o}/>
    <path d="M125 75 Q200 125 275 75 L292 360 H108 Z" fill="${f(0)}" ${o}/>
    <path d="M160 85 Q200 120 240 85" ${o} fill="none" stroke-width="5"/>
    <rect x="222" y="165" width="48" height="55" rx="6" fill="${f(2)}" ${o} stroke-width="5"/>` },
  { id: 'shake', name: 'milkshake', parts: ['cup', 'whipped cream', 'straw'], draw: f => `
    <path d="M232 20 L256 26 L228 190 L206 186 Z" fill="${f(2)}" ${o}/>
    <path d="M105 165 Q92 115 145 112 Q155 70 200 80 Q245 60 262 112 Q308 112 295 165 Z" fill="${f(1)}" ${o}/>
    <circle cx="178" cy="78" r="20" fill="#e2473b" ${o} stroke-width="5"/>
    <path d="M95 160 H305 L272 372 H128 Z" fill="${f(0)}" ${o}/>
    <path d="M110 215 H290" ${o} fill="none" stroke-width="5"/>` },
  { id: 'pizza', name: 'pizza slice', parts: ['crust', 'cheese', 'toppings'], draw: f => `
    <path d="M200 380 L70 85 H330 Z" fill="${f(1)}" ${o}/>
    <path d="M52 62 Q200 25 348 62 L332 105 Q200 75 68 105 Z" fill="${f(0)}" ${o}/>
    <circle cx="160" cy="150" r="24" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="245" cy="160" r="24" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="200" cy="230" r="22" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="200" cy="305" r="16" fill="${f(2)}" ${o} stroke-width="5"/>` },
  { id: 'crown', name: 'crown', parts: ['crown', 'jewels', 'band'], draw: f => `
    <path d="M80 280 L58 112 L140 195 L200 80 L260 195 L342 112 L320 280 Z" fill="${f(0)}" ${o}/>
    <rect x="72" y="255" width="256" height="62" rx="10" fill="${f(2)}" ${o}/>
    <circle cx="58" cy="106" r="17" fill="${f(1)}" ${o} stroke-width="5"/><circle cx="200" cy="72" r="19" fill="${f(1)}" ${o} stroke-width="5"/><circle cx="342" cy="106" r="17" fill="${f(1)}" ${o} stroke-width="5"/>
    <circle cx="140" cy="286" r="15" fill="${f(1)}" ${o} stroke-width="5"/><circle cx="200" cy="286" r="15" fill="${f(1)}" ${o} stroke-width="5"/><circle cx="260" cy="286" r="15" fill="${f(1)}" ${o} stroke-width="5"/>` },
  { id: 'drum', name: 'drum', parts: ['drum', 'rims', 'sticks'], draw: f => `
    <rect x="80" y="150" width="240" height="185" fill="${f(0)}" ${o}/>
    <path d="M85 200 L140 300 L200 200 L260 300 L315 200" ${o} fill="none" stroke-width="5"/>
    <ellipse cx="200" cy="150" rx="120" ry="34" fill="#f4efe6" ${o}/>
    <rect x="70" y="170" width="260" height="26" rx="10" fill="${f(1)}" ${o}/><rect x="70" y="310" width="260" height="26" rx="10" fill="${f(1)}" ${o}/>
    <path d="M70 45 L88 30 L215 140 L200 155 Z M330 45 L312 30 L185 140 L200 155 Z" fill="${f(2)}" ${o}/>` },
  { id: 'caterpillar', name: 'caterpillar', parts: ['body', 'head', 'legs'], draw: f => `
    ${[70, 130, 190, 250].map(x => `<ellipse cx="${x}" cy="300" rx="12" ry="20" fill="${f(2)}" ${o} stroke-width="5"/>`).join('')}
    ${[70, 130, 190, 250].map(x => `<circle cx="${x}" cy="255" r="46" fill="${f(0)}" ${o}/>`).join('')}
    <path d="M300 160 L280 100 M345 160 L365 100" ${o} fill="none"/><circle cx="280" cy="95" r="10" fill="${INK}"/><circle cx="365" cy="95" r="10" fill="${INK}"/>
    <circle cx="322" cy="215" r="62" fill="${f(1)}" ${o}/>${eye(300, 200, 12)}${eye(345, 200, 12)}<path d="M300 240 Q322 260 345 240" ${o} fill="none" stroke-width="5"/>` },
  { id: 'hedgehog', name: 'hedgehog', parts: ['spikes', 'face', 'nose'], draw: f => `
    <path d="M55 310 L30 260 L68 248 L50 198 L95 200 L88 150 L132 163 L140 115 L178 142 L200 100 L225 142 L258 116 L266 162 L302 152 L292 204 L325 214 L300 262 L320 310 Z" fill="${f(0)}" ${o}/>
    <path d="M195 312 Q205 190 290 198 Q345 210 372 272 Q330 315 195 312 Z" fill="${f(1)}" ${o}/>
    <circle cx="370" cy="270" r="16" fill="${f(2)}" ${o} stroke-width="5"/>${eye(300, 240, 11)}
    <ellipse cx="140" cy="325" rx="22" ry="12" fill="${INK}"/><ellipse cx="250" cy="325" rx="22" ry="12" fill="${INK}"/>` },
  { id: 'chick', name: 'baby chick', parts: ['body', 'beak', 'legs'], draw: f => `
    <path d="M165 320 h16 v34 h22 v14 h-52 v-14 h14 Z M222 320 h16 v34 h22 v14 h-52 v-14 h14 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    <circle cx="200" cy="240" r="100" fill="${f(0)}" ${o}/>
    <circle cx="200" cy="125" r="70" fill="${f(0)}" ${o}/>
    <path d="M120 240 Q150 200 185 250 Q150 290 120 240 Z" fill="${f(0)}" ${o} stroke-width="5"/>
    <path d="M182 135 L230 148 L182 162 Z" fill="${f(1)}" ${o} stroke-width="5"/>${eye(175, 112, 11)}${eye(225, 112, 11)}
    <path d="M195 55 Q200 35 215 45" ${o} fill="none" stroke-width="5"/>` },
  { id: 'rainbow', name: 'rainbow', parts: ['outer stripe', 'middle stripe', 'inner stripe'], draw: f => `
    <path d="M30 300 A170 170 0 0 1 370 300 H325 A125 125 0 0 0 75 300 Z" fill="${f(0)}" ${o}/>
    <path d="M75 300 A125 125 0 0 1 325 300 H280 A80 80 0 0 0 120 300 Z" fill="${f(1)}" ${o}/>
    <path d="M120 300 A80 80 0 0 1 280 300 H240 A40 40 0 0 0 160 300 Z" fill="${f(2)}" ${o}/>
    <path d="M10 320 Q15 280 55 290 Q70 260 100 285 Q135 285 125 320 Z M275 320 Q265 285 300 285 Q330 260 345 290 Q385 280 390 320 Z" fill="#fff" ${o}/>` },
  { id: 'windmill', name: 'windmill', parts: ['tower', 'blades', 'door'], draw: f => `
    <path d="M135 380 L168 150 H232 L265 380 Z" fill="${f(0)}" ${o}/>
    <path d="M160 155 L200 105 L240 155 Z" fill="#8a8fb8" ${o}/>
    ${[45, 135, 225, 315].map(a => `<path d="M193 140 L172 30 H228 L207 140 Z" transform="rotate(${a} 200 140)" fill="${f(1)}" ${o}/>`).join('')}
    <circle cx="200" cy="140" r="15" fill="#c9cde0" ${o} stroke-width="5"/>
    <path d="M178 380 V330 Q200 300 222 330 V380 Z" fill="${f(2)}" ${o}/>` },
  { id: 'hammer', name: 'hammer', parts: ['head', 'handle', 'grip'], draw: f => `
    <rect x="183" y="125" width="34" height="175" fill="${f(1)}" ${o}/>
    <rect x="176" y="280" width="48" height="95" rx="14" fill="${f(2)}" ${o}/>
    <path d="M85 75 H300 Q335 75 335 108 V135 H85 Q45 135 50 100 Q55 75 85 75 Z" fill="${f(0)}" ${o}/>` },
  { id: 'brush', name: 'paintbrush', parts: ['handle', 'bristles', 'metal band'], draw: f => `
    <path d="M183 225 H217 Q226 300 212 380 H188 Q174 300 183 225 Z" fill="${f(0)}" ${o}/>
    <path d="M170 170 Q160 90 200 35 Q240 90 230 170 Z" fill="${f(1)}" ${o}/>
    <rect x="166" y="165" width="68" height="65" rx="8" fill="${f(2)}" ${o}/><path d="M170 190 H230" ${o} fill="none" stroke-width="4"/>` },
  { id: 'necktie', name: 'necktie', parts: ['tie', 'knot', 'stripes'], draw: f => `
    <path d="M180 110 H220 L262 320 L200 385 L138 320 Z" fill="${f(0)}" ${o}/>
    <path d="M172 162 H228 L233 187 H167 Z M160 222 H240 L245 247 H155 Z M148 282 H252 L257 307 H143 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M165 55 H235 L222 112 H178 Z" fill="${f(1)}" ${o}/>
    <path d="M165 55 L120 35 M235 55 L280 35" ${o} fill="none" stroke-width="6"/>` },
  { id: 'sled', name: 'sled', parts: ['seat', 'runners', 'rope'], draw: f => `
    <rect x="95" y="225" width="22" height="60" fill="#8a8fb8" ${o} stroke-width="5"/><rect x="270" y="225" width="22" height="60" fill="#8a8fb8" ${o} stroke-width="5"/>
    <path d="M40 285 H325 Q350 285 352 255 Q355 230 378 238 Q382 300 330 310 H40 Z" fill="${f(1)}" ${o}/>
    <rect x="60" y="190" width="275" height="42" rx="12" fill="${f(0)}" ${o}/>
    <path d="M65 205 Q15 150 55 112 Q75 100 85 118 Q50 145 82 198 Z" fill="${f(2)}" ${o} stroke-width="5"/>` },
  { id: 'alien', name: 'alien', parts: ['head', 'body', 'antennas'], draw: f => `
    <path d="M162 95 L118 30 L130 22 L176 88 Z M238 95 L282 30 L270 22 L224 88 Z" fill="${f(2)}" ${o} stroke-width="5"/>
    <circle cx="122" cy="26" r="15" fill="${f(2)}" ${o} stroke-width="5"/><circle cx="278" cy="26" r="15" fill="${f(2)}" ${o} stroke-width="5"/>
    <path d="M130 255 Q115 380 200 380 Q285 380 270 255 Z" fill="${f(1)}" ${o}/>
    <ellipse cx="200" cy="170" rx="115" ry="98" fill="${f(0)}" ${o}/>
    <ellipse cx="155" cy="165" rx="30" ry="40" fill="${INK}"/><ellipse cx="245" cy="165" rx="30" ry="40" fill="${INK}"/><circle cx="165" cy="150" r="9" fill="#fff"/><circle cx="255" cy="150" r="9" fill="#fff"/>
    <path d="M175 230 Q200 248 225 230" ${o} fill="none" stroke-width="5"/>` },
  { id: 'lunchbox', name: 'lunch box', parts: ['box', 'lid', 'handle'], draw: f => `
    <path d="M148 125 V82 Q148 58 172 58 H228 Q252 58 252 82 V125 H228 V84 H172 V125 Z" fill="${f(2)}" ${o}/>
    <rect x="60" y="170" width="280" height="190" rx="18" fill="${f(0)}" ${o}/>
    <rect x="55" y="115" width="290" height="68" rx="18" fill="${f(1)}" ${o}/>
    <rect x="180" y="168" width="40" height="34" rx="6" fill="#c9cde0" ${o} stroke-width="5"/>` },
  { id: 'sandwich', name: 'sandwich', parts: ['bread', 'lettuce', 'cheese'], draw: f => `
    <rect x="60" y="270" width="280" height="62" rx="24" fill="${f(0)}" ${o}/>
    <path d="M58 242 H342 V264 L312 292 L290 264 H172 L146 298 L124 264 H58 Z" fill="${f(2)}" ${o}/>
    <path d="M48 222 Q74 198 100 222 Q125 198 150 222 Q175 198 200 222 Q225 198 250 222 Q275 198 300 222 Q326 198 352 222 L346 250 H54 Z" fill="${f(1)}" ${o}/>
    <path d="M62 215 V150 Q50 100 100 98 Q130 70 165 92 H235 Q270 70 300 98 Q350 100 338 150 V215 Z" fill="${f(0)}" ${o}/>` },
];

// The drawing as an SVG. colors: three css colors; hide: index of the part to grey out (or -1).
// mark: the part to match glows white round its edge, so "the leaves" can't be mistaken for another part when the
// colors are not the real ones (Tom, 9 Dec: yellow leaves on a green trunk, "not clear what leaves are"). The part is
// drawn again on top in a marker color that app.css shows as a dashed white edge with a still glow; every other
// shape of that copy (other parts, fixed details like windows and wheels) is hidden.
export function drawing(i, colors, hide = -1, mark = -1) {
  const a = ART[i]; if (!a) return '';
  const f = k => (k === hide ? 'url(#shq)' : colors[k]);
  return `<svg class="shart" viewBox="0 0 400 400" role="img" aria-label="${a.name}"><defs><pattern id="shq" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="26" height="26" fill="#d9dbe8"/><rect width="13" height="26" fill="#c3c6d8"/></pattern></defs>${a.draw(f)}${mark >= 0 ? `<g class="shmark">${a.draw(k => (k === mark ? '#fe01fe' : 'none'))}</g>` : ''}</svg>`;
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
  // 3 Dec: ten more things everybody knows the color of.
  { id: 'banana', q: 'a banana', color: { h: 52, s: 95, l: 58 }, draw: f => `
    <path d="M70 120 Q60 300 220 340 Q330 360 345 290 Q250 320 170 260 Q110 200 110 110 Z" fill="${f}" ${o}/>
    <path d="M70 120 L80 85 L108 92 L110 110" fill="#6b4a2b" ${o} stroke-width="5"/><path d="M345 290 l10 10" ${o}/>` },
  { id: 'pumpkin', q: 'a pumpkin', color: { h: 26, s: 92, l: 50 }, draw: f => `
    <path d="M200 110 Q190 70 215 50" fill="none" stroke="#4caf50" stroke-width="18" stroke-linecap="round"/>
    <ellipse cx="200" cy="240" rx="160" ry="130" fill="${f}" ${o}/><ellipse cx="200" cy="240" rx="80" ry="130" fill="none" ${o}/><path d="M200 112 V368" ${o}/>` },
  { id: 'lime', q: 'a lime', color: { h: 85, s: 70, l: 42 }, draw: f => `
    <ellipse cx="200" cy="200" rx="160" ry="125" fill="${f}" ${o}/>
    <path d="M40 200 Q30 185 22 200 Q30 215 40 200 M360 200 Q370 185 378 200 Q370 215 360 200" ${o} fill="${f}"/>
    <circle cx="140" cy="150" r="5" fill="#fff" opacity=".5"/><circle cx="170" cy="130" r="4" fill="#fff" opacity=".5"/>` },
  { id: 'trafficcone', q: 'a traffic cone', color: { h: 20, s: 100, l: 52 }, draw: f => `
    <path d="M60 350 H340 V380 H60 Z" fill="${f}" ${o}/>
    <path d="M175 40 H225 L300 350 H100 Z" fill="${f}" ${o}/>
    <path d="M150 150 H250 L262 200 H138 Z M128 250 H272 L284 300 H116 Z" fill="#fff"/>` },
  { id: 'cherries', q: 'cherries', color: { h: 350, s: 85, l: 38 }, draw: f => `
    <path d="M140 270 Q170 120 250 60 M260 250 Q240 130 250 60" fill="none" stroke="#5d8a3a" stroke-width="10" stroke-linecap="round"/>
    <path d="M250 60 Q300 40 320 80 Q280 95 250 60 Z" fill="#4caf50" ${o} stroke-width="5"/>
    <circle cx="130" cy="290" r="70" fill="${f}" ${o}/><circle cx="270" cy="280" r="70" fill="${f}" ${o}/>
    <circle cx="105" cy="265" r="14" fill="#fff" opacity=".5"/><circle cx="245" cy="255" r="14" fill="#fff" opacity=".5"/>` },
  { id: 'grapes', q: 'a bunch of purple grapes', color: { h: 282, s: 45, l: 38 }, draw: f => `
    <path d="M200 70 V30" ${o} stroke="#6b4a2b"/><path d="M205 55 Q260 20 290 60 Q250 80 205 55 Z" fill="#4caf50" ${o} stroke-width="5"/>
    ${[[150,110],[200,100],[250,110],[125,165],[175,160],[225,160],[275,165],[150,220],[200,215],[250,220],[175,275],[225,275],[200,330]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="34" fill="${f}" ${o} stroke-width="6"/>`).join('')}` },
  { id: 'jeans', q: 'a pair of blue jeans', color: { h: 215, s: 50, l: 38 }, draw: f => `
    <path d="M110 40 H290 L320 370 H220 L200 170 L180 370 H80 Z" fill="${f}" ${o}/>
    <path d="M110 75 H290" ${o}/><circle cx="200" cy="58" r="7" fill="#c9a227"/>
    <path d="M125 90 Q150 130 185 110 M275 90 Q250 130 215 110" fill="none" stroke="#e8c26a" stroke-width="4" stroke-dasharray="8 6"/>` },
  { id: 'pine', q: 'a pine tree', color: { h: 140, s: 50, l: 28 }, draw: f => `
    <rect x="180" y="320" width="40" height="60" fill="#6b4a2b" ${o}/>
    <path d="M200 30 L290 140 H250 L320 230 H270 L350 330 H50 L130 230 H80 L150 140 H110 Z" fill="${f}" ${o}/>` },
  { id: 'firetruck', q: 'a fire truck', color: { h: 2, s: 85, l: 46 }, draw: f => `
    <rect x="30" y="140" width="250" height="150" rx="14" fill="${f}" ${o}/><path d="M280 175 H340 L370 230 V290 H280 Z" fill="${f}" ${o}/>
    <rect x="295" y="190" width="45" height="40" rx="6" fill="#bfe6ff" ${o} stroke-width="5"/>
    <path d="M45 120 H260 M70 105 V135 M110 105 V135 M150 105 V135 M190 105 V135 M230 105 V135 M45 100 H260" ${o} stroke="#c9cde0" stroke-width="8"/>
    <circle cx="90" cy="300" r="34" fill="${INK}"/><circle cx="90" cy="300" r="13" fill="#c9cde0"/><circle cx="310" cy="300" r="34" fill="${INK}"/><circle cx="310" cy="300" r="13" fill="#c9cde0"/>` },
  { id: 'peach', q: 'a peach', color: { h: 22, s: 90, l: 70 }, draw: f => `
    <path d="M200 80 Q195 50 210 35" fill="none" stroke="#6b4a2b" stroke-width="12" stroke-linecap="round"/><path d="M210 60 Q260 30 290 70 Q250 90 210 60 Z" fill="#4caf50" ${o} stroke-width="5"/>
    <path d="M200 95 Q340 80 340 220 Q330 360 200 360 Q70 360 60 220 Q60 80 200 95 Z" fill="${f}" ${o}/>
    <path d="M200 100 Q230 220 205 355" fill="none" ${o} stroke-width="5"/>` },
  // 5 Dec: more things everybody knows the color of (Tom: "More Hue Knew").
  { id: 'lemon', q: 'a lemon', color: { h: 54, s: 95, l: 55 }, draw: f => `
    <path d="M60 210 Q45 200 40 210 Q45 220 60 210 Z M340 190 Q355 180 362 190 Q355 200 340 190 Z" fill="${f}" ${o} stroke-width="5"/>
    <ellipse cx="200" cy="200" rx="145" ry="110" fill="${f}" ${o} transform="rotate(-8 200 200)"/>
    <path d="M110 165 Q130 120 180 105" fill="none" stroke="#fff7" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'tomato', q: 'a ripe tomato', color: { h: 4, s: 85, l: 50 }, draw: f => `
    <path d="M200 105 Q90 85 60 190 Q50 330 200 345 Q350 330 340 190 Q310 85 200 105 Z" fill="${f}" ${o}/>
    <path d="M200 115 L170 70 L195 95 L200 55 L210 95 L240 70 L225 115 Q260 120 270 135 Q230 140 200 125 Q170 140 130 135 Q140 120 175 115 Z" fill="#4caf50" ${o} stroke-width="5"/>
    <path d="M105 200 Q110 160 140 145" fill="none" stroke="#fff6" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'broccoli', q: 'broccoli', color: { h: 115, s: 45, l: 33 }, draw: f => `
    <path d="M170 220 L150 380 H250 L230 220 Z" fill="#9bd36b" ${o}/>
    <circle cx="130" cy="180" r="70" fill="${f}" ${o}/><circle cx="270" cy="180" r="70" fill="${f}" ${o}/><circle cx="200" cy="120" r="80" fill="${f}" ${o}/><circle cx="200" cy="205" r="55" fill="${f}" ${o}/>` },
  { id: 'sun', q: 'the sun in a child\'s drawing', color: { h: 48, s: 100, l: 55 }, draw: f => `
    <rect x="0" y="0" width="400" height="400" fill="#9ccff0"/>
    <path d="M200 30 V75 M200 325 V370 M30 200 H75 M325 200 H370 M80 80 L112 112 M288 288 L320 320 M320 80 L288 112 M112 288 L80 320" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
    <path d="M200 30 V75 M200 325 V370 M30 200 H75 M325 200 H370 M80 80 L112 112 M288 288 L320 320 M320 80 L288 112 M112 288 L80 320" stroke="${f}" stroke-width="10" stroke-linecap="round"/>
    <circle cx="200" cy="200" r="105" fill="${f}" ${o}/>${eye(165, 180, 12)}${eye(235, 180, 12)}<path d="M160 235 Q200 265 240 235" ${o} fill="none" stroke-width="6"/>` },
  { id: 'watermelon', q: 'the inside of a watermelon', color: { h: 355, s: 78, l: 60 }, draw: f => `
    <path d="M30 140 H370 Q370 360 200 360 Q30 360 30 140 Z" fill="#2e8b57" ${o}/>
    <path d="M50 140 H350 Q350 330 200 335 Q50 330 50 140 Z" fill="#e9f5d0"/>
    <path d="M65 140 H335 Q330 310 200 315 Q70 310 65 140 Z" fill="${f}" ${o} stroke-width="5"/>
    <path d="M140 185 l8 16 M200 200 l0 18 M260 185 l-8 16 M170 250 l5 16 M230 250 l-5 16" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` },
  { id: 'cucumber', q: 'a cucumber', color: { h: 110, s: 45, l: 32 }, draw: f => `
    <g transform="rotate(-30 200 200)"><rect x="40" y="140" width="320" height="120" rx="60" fill="${f}" ${o}/>
    <path d="M90 175 l6 0 M150 220 l6 0 M210 170 l6 0 M270 215 l6 0 M310 180 l6 0" stroke="#fff8" stroke-width="9" stroke-linecap="round"/></g>` },
  { id: 'ladybug', q: 'a ladybug', color: { h: 2, s: 85, l: 48 }, draw: f => `
    <path d="M120 230 L60 210 M120 270 L55 290 M280 230 L340 210 M280 270 L345 290" ${o}/>
    <circle cx="200" cy="115" r="60" fill="${INK}"/><path d="M175 65 Q160 25 140 30 M225 65 Q240 25 260 30" fill="none" ${o}/>
    <ellipse cx="200" cy="245" rx="130" ry="125" fill="${f}" ${o}/><path d="M200 125 V370" ${o}/>
    <circle cx="145" cy="200" r="22" fill="${INK}"/><circle cx="255" cy="200" r="22" fill="${INK}"/><circle cx="135" cy="290" r="20" fill="${INK}"/><circle cx="265" cy="290" r="20" fill="${INK}"/>
    ${eye(178, 105, 10)}${eye(222, 105, 10)}` },
  { id: 'goldfish', q: 'a goldfish', color: { h: 30, s: 95, l: 55 }, draw: f => `
    <rect x="0" y="0" width="400" height="400" fill="#bfe6ff"/>
    <path d="M285 200 L370 120 Q350 200 370 280 Z" fill="${f}" ${o}/><path d="M170 130 Q220 70 250 150 Z" fill="${f}" ${o}/>
    <ellipse cx="180" cy="210" rx="120" ry="80" fill="${f}" ${o}/>${eye(110, 195, 15)}
    <circle cx="70" cy="110" r="12" fill="none" stroke="#fff" stroke-width="5"/><circle cx="50" cy="65" r="8" fill="none" stroke="#fff" stroke-width="5"/>` },
  { id: 'yolk', q: 'the yolk of a fried egg', color: { h: 42, s: 100, l: 52 }, draw: f => `
    <path d="M90 120 Q150 50 230 80 Q330 60 345 160 Q380 260 290 320 Q200 380 120 320 Q30 280 60 190 Q55 150 90 120 Z" fill="#fff" ${o}/>
    <circle cx="200" cy="200" r="70" fill="${f}" ${o}/><path d="M165 175 Q175 155 195 150" fill="none" stroke="#fff8" stroke-width="10" stroke-linecap="round"/>` },
  { id: 'apple', q: 'a red apple', color: { h: 358, s: 80, l: 45 }, draw: f => `
    <path d="M200 105 Q205 60 230 40" fill="none" stroke="#6b4a2b" stroke-width="14" stroke-linecap="round"/><path d="M215 75 Q265 45 290 85 Q250 105 215 75 Z" fill="#4caf50" ${o} stroke-width="5"/>
    <path d="M200 110 Q140 70 85 120 Q40 180 70 270 Q110 370 200 345 Q290 370 330 270 Q360 180 315 120 Q260 70 200 110 Z" fill="${f}" ${o}/>
    <path d="M105 180 Q115 140 150 125" fill="none" stroke="#fff6" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'hydrant', q: 'a red fire hydrant', color: { h: 2, s: 80, l: 46 }, draw: f => `
    <rect x="110" y="340" width="180" height="35" rx="8" fill="${f}" ${o}/>
    <path d="M135 150 H265 V345 H135 Z" fill="${f}" ${o}/><path d="M130 150 Q130 70 200 70 Q270 70 270 150 Z" fill="${f}" ${o}/>
    <rect x="80" y="200" width="60" height="55" rx="10" fill="${f}" ${o}/><rect x="260" y="200" width="60" height="55" rx="10" fill="${f}" ${o}/>
    <rect x="185" y="45" width="30" height="30" rx="6" fill="${f}" ${o}/><circle cx="200" cy="245" r="28" fill="#c9cde0" ${o} stroke-width="5"/>` },
  { id: 'gold', q: 'a bar of gold', color: { h: 46, s: 85, l: 52 }, draw: f => `
    <path d="M60 300 L110 170 H290 L340 300 Z" fill="${f}" ${o}/><path d="M110 170 L130 120 H270 L290 170" fill="${f}" ${o}/>
    <path d="M140 140 H200" stroke="#fff8" stroke-width="10" stroke-linecap="round"/><path d="M60 300 H340" ${o}/>
    <path d="M320 70 l8 20 l20 8 l-20 8 l-8 20 l-8 -20 l-20 -8 l20 -8 Z" fill="#fff" ${o} stroke-width="4"/>` },
  { id: 'ketchup', q: 'ketchup', color: { h: 2, s: 80, l: 38 }, draw: f => `
    <path d="M150 60 H250 V100 H150 Z" fill="#f0f0f0" ${o}/><path d="M185 30 H215 V60 H185 Z" fill="#f0f0f0" ${o}/>
    <path d="M140 100 H260 Q300 140 300 220 V350 Q300 375 275 375 H125 Q100 375 100 350 V220 Q100 140 140 100 Z" fill="${f}" ${o}/>
    <rect x="125" y="210" width="150" height="90" rx="12" fill="#fff" ${o} stroke-width="5"/><path d="M150 255 Q200 225 250 255" fill="none" stroke="#4caf50" stroke-width="10" stroke-linecap="round"/>` },
  { id: 'sunflower', q: 'a sunflower\'s petals', color: { h: 46, s: 95, l: 55 }, draw: f => `
    <path d="M200 250 V390" stroke="#4caf50" stroke-width="16" stroke-linecap="round"/>
    ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<ellipse cx="200" cy="80" rx="28" ry="60" fill="${f}" ${o} stroke-width="5" transform="rotate(${a} 200 170)"/>`).join('')}
    <circle cx="200" cy="170" r="65" fill="#5a3a1e" ${o}/>` },
  { id: 'tiger', q: 'a tiger\'s orange fur', color: { h: 28, s: 90, l: 50 }, draw: f => `
    <path d="M90 70 L80 140 L140 110 Z M310 70 L320 140 L260 110 Z" fill="${f}" ${o}/>
    <path d="M200 60 Q340 60 340 200 Q340 340 200 350 Q60 340 60 200 Q60 60 200 60 Z" fill="${f}" ${o}/>
    <path d="M200 60 V120 M70 170 H120 M70 220 H115 M330 170 H280 M330 220 H285 M170 70 L180 115 M230 70 L220 115" ${o} stroke-width="12"/>
    <ellipse cx="200" cy="265" rx="70" ry="55" fill="#fff" ${o} stroke-width="5"/><path d="M180 240 H220 L200 260 Z" fill="${INK}"/>
    ${eye(155, 185, 15)}${eye(245, 185, 15)}` },
  { id: 'pool', q: 'the water in a swimming pool', color: { h: 190, s: 70, l: 60 }, draw: f => `
    <rect x="30" y="80" width="340" height="260" rx="20" fill="#f0e6d2" ${o}/>
    <rect x="60" y="110" width="280" height="200" rx="10" fill="${f}" ${o}/>
    <path d="M90 170 q20 -12 40 0 t40 0 M200 230 q20 -12 40 0 t40 0 M110 270 q20 -12 40 0" fill="none" stroke="#fff9" stroke-width="7" stroke-linecap="round"/>
    <path d="M300 60 V140 M330 60 V140 M300 85 H330 M300 115 H330" ${o} stroke="#c9cde0" stroke-width="10"/>` },
  { id: 'corn', q: 'an ear of corn', color: { h: 48, s: 90, l: 55 }, draw: f => `
    <path d="M200 380 Q120 300 140 160 Q100 260 150 360 Z M200 380 Q280 300 260 160 Q300 260 250 360 Z" fill="#6cbf4a" ${o}/>
    <path d="M200 30 Q280 40 270 200 Q260 330 200 350 Q140 330 130 200 Q120 40 200 30 Z" fill="${f}" ${o}/>
    <path d="M160 80 H240 M150 130 H250 M148 180 H252 M150 230 H250 M160 280 H240 M200 35 V345 M170 40 Q155 200 172 340 M230 40 Q245 200 228 340" fill="none" stroke="${INK}" stroke-width="3" opacity=".5"/>
    <path d="M200 380 Q190 330 175 300 Q200 330 225 300 Q210 330 200 380 Z" fill="#6cbf4a" ${o}/>` },
  { id: 'rose', q: 'a red rose', color: { h: 350, s: 80, l: 38 }, draw: f => `
    <path d="M200 220 Q190 300 205 390" fill="none" stroke="#3f8f3a" stroke-width="12" stroke-linecap="round"/><path d="M200 300 Q140 270 120 300 Q160 330 200 310 Z" fill="#4caf50" ${o} stroke-width="5"/>
    <path d="M200 230 Q100 225 105 140 Q110 80 160 70 Q200 50 240 70 Q295 85 295 145 Q295 225 200 230 Z" fill="${f}" ${o}/>
    <path d="M160 120 Q200 90 240 120 Q245 165 200 180 Q160 170 160 120 Z M185 120 Q200 105 215 125" fill="none" ${o} stroke-width="5"/>` },
  // 9 Dec: 18 more.
  { id: 'grass', q: 'grass', color: { h: 100, s: 55, l: 40 }, draw: f => `
    <path d="M20 380 V250 L40 195 L55 250 L75 175 L95 250 L115 185 L135 250 L155 165 L175 250 L195 190 L215 250 L235 170 L255 250 L275 185 L295 250 L315 175 L335 250 L355 195 L380 250 V380 Z" fill="${f}" ${o}/>
    <circle cx="300" cy="90" r="45" fill="#ffd60a" ${o}/>` },
  { id: 'peapod', q: 'a pea pod', color: { h: 95, s: 55, l: 45 }, draw: f => `
    <path d="M30 230 Q190 90 370 165 Q230 310 30 230 Z" fill="${f}" ${o}/>
    ${[110, 170, 230, 290].map((x, i) => `<circle cx="${x}" cy="${205 - i * 8}" r="28" fill="${f}" ${o} stroke-width="5"/>`).join('')}
    <path d="M368 165 Q385 130 370 110" ${o} fill="none"/>` },
  { id: 'pear', q: 'a green pear', color: { h: 68, s: 60, l: 52 }, draw: f => `
    <path d="M200 95 Q242 95 245 165 Q322 222 302 302 Q272 375 200 375 Q128 375 98 302 Q78 222 155 165 Q158 95 200 95 Z" fill="${f}" ${o}/>
    <path d="M200 98 Q205 60 222 40" fill="none" stroke="#7a4a24" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'avocado', q: 'the inside of an avocado', color: { h: 72, s: 62, l: 66 }, draw: f => `
    <path d="M200 25 Q305 55 325 250 Q325 375 200 380 Q75 375 75 250 Q95 55 200 25 Z" fill="#2f5d2a" ${o}/>
    <path d="M200 52 Q285 80 300 250 Q298 352 200 355 Q102 352 100 250 Q115 80 200 52 Z" fill="${f}"/>
    <circle cx="200" cy="260" r="58" fill="#8a5a2b" ${o}/>` },
  { id: 'gingerbread', q: 'a gingerbread cookie', color: { h: 28, s: 58, l: 45 }, draw: f => `
    <path d="M158 140 H242 L330 178 Q348 200 326 216 L252 202 L272 330 Q272 362 240 362 L200 285 L160 362 Q128 362 128 330 L148 202 L74 216 Q52 200 70 178 Z" fill="${f}" ${o}/>
    <circle cx="200" cy="95" r="58" fill="${f}" ${o}/>
    <circle cx="180" cy="85" r="7" fill="${INK}"/><circle cx="220" cy="85" r="7" fill="${INK}"/><path d="M180 112 Q200 126 220 112" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <circle cx="200" cy="190" r="10" fill="#fff"/><circle cx="200" cy="230" r="10" fill="#fff"/>
    <path d="M92 196 l10 -12 l10 12 l10 -12 M278 184 l10 12 l10 -12 l10 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` },
  { id: 'sky', q: 'a clear sky on a sunny day', color: { h: 205, s: 78, l: 66 }, draw: f => `
    <rect x="20" y="20" width="360" height="360" rx="30" fill="${f}" ${o}/>
    <circle cx="300" cy="100" r="48" fill="#ffd60a" ${o}/>
    <path d="M90 200 q12 -12 24 0 q12 -12 24 0 M170 140 q10 -10 20 0 q10 -10 20 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M20 320 Q120 285 220 315 Q300 295 380 320 V350 Q380 380 350 380 H50 Q20 380 20 350 Z" fill="#4caf50" ${o}/>` },
  { id: 'cardboard', q: 'a cardboard box', color: { h: 33, s: 45, l: 58 }, draw: f => `
    <path d="M60 165 H285 V355 H60 Z" fill="${f}" ${o}/>
    <path d="M285 165 L340 120 V310 L285 355 Z" fill="${f}" ${o}/>
    <path d="M60 165 L115 120 H340 L285 165 Z" fill="${f}" ${o}/>
    <path d="M150 165 L205 120 M205 120 H250" fill="none" stroke="#f4efe6" stroke-width="16" opacity=".8"/>` },
  { id: 'brick', q: 'a brick wall', color: { h: 10, s: 58, l: 42 }, draw: f => `
    <rect x="30" y="60" width="340" height="280" rx="8" fill="${f}" ${o}/>
    <path d="M30 130 H370 M30 200 H370 M30 270 H370 M130 60 V130 M250 60 V130 M80 130 V200 M200 130 V200 M320 130 V200 M130 200 V270 M250 200 V270 M80 270 V340 M200 270 V340 M320 270 V340" fill="none" stroke="#d9d3c7" stroke-width="9"/>` },
  { id: 'lavender', q: 'lavender flowers', color: { h: 268, s: 45, l: 66 }, draw: f => `
    <path d="M140 380 Q150 250 130 130 M200 380 V100 M260 380 Q250 250 272 130" fill="none" stroke="#5f8f4a" stroke-width="8" stroke-linecap="round"/>
    ${[[130, 130], [200, 100], [272, 130]].map(([x, y]) => [0, 1, 2, 3, 4].map(i => `<ellipse cx="${x + (i % 2 ? 9 : -9)}" cy="${y + i * 24}" rx="13" ry="18" fill="${f}" ${o} stroke-width="4"/>`).join('')).join('')}` },
  { id: 'bubblegum', q: 'a bubble-gum bubble', color: { h: 330, s: 78, l: 76 }, draw: f => `
    <circle cx="200" cy="190" r="150" fill="${f}" ${o}/>
    <ellipse cx="140" cy="120" rx="40" ry="22" transform="rotate(-35 140 120)" fill="#fff" opacity=".7"/>` },
  { id: 'mustard', q: 'mustard on a hot dog', color: { h: 48, s: 95, l: 46 }, draw: f => `
    <path d="M40 220 Q40 290 120 300 H280 Q360 290 360 220 Z" fill="#e8b46a" ${o}/>
    <rect x="35" y="175" width="330" height="62" rx="31" fill="#c0503a" ${o}/>
    <path d="M60 205 L95 185 L130 220 L165 185 L200 220 L235 185 L270 220 L305 185 L340 205" fill="none" stroke="${f}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>` },
  { id: 'elephant', q: 'an elephant', color: { h: 215, s: 8, l: 56 }, draw: f => `
    <rect x="95" y="260" width="45" height="95" rx="12" fill="${f}" ${o}/><rect x="210" y="260" width="45" height="95" rx="12" fill="${f}" ${o}/>
    <ellipse cx="170" cy="225" rx="130" ry="95" fill="${f}" ${o}/>
    <path d="M285 210 Q330 260 320 330 Q318 355 340 350 Q360 300 335 230 Z" fill="${f}" ${o}/>
    <circle cx="290" cy="170" r="65" fill="${f}" ${o}/>
    <path d="M250 125 Q180 110 190 200 Q215 245 260 215 Z" fill="${f}" ${o}/>${eye(310, 160, 10)}` },
  { id: 'fox', q: 'a red fox', color: { h: 22, s: 88, l: 50 }, draw: f => `
    <path d="M140 300 Q35 330 35 230 Q80 275 150 268 Z" fill="${f}" ${o}/><path d="M36 236 Q32 270 60 290 L72 262 Z" fill="#fff"/>
    <ellipse cx="235" cy="295" rx="115" ry="62" fill="${f}" ${o}/>
    <path d="M220 110 L235 40 L275 95 L325 95 L365 40 L380 110 L360 190 L300 230 L240 190 Z" fill="${f}" ${o}/>
    <path d="M240 175 Q300 225 360 175 L300 232 Z" fill="#fff"/>${eye(272, 140, 10)}${eye(328, 140, 10)}<circle cx="300" cy="220" r="10" fill="${INK}"/>` },
  { id: 'mint', q: 'mint chocolate chip ice cream', color: { h: 150, s: 48, l: 78 }, draw: f => `
    <path d="M140 210 L200 380 L260 210 Z" fill="#e2b06a" ${o}/>
    <circle cx="200" cy="150" r="95" fill="${f}" ${o}/>
    <path d="M160 120 l14 6 l-6 12 Z M225 105 l14 4 l-8 12 Z M180 180 l14 6 l-6 12 Z M245 160 l12 8 l-10 10 Z M140 160 l12 4 l-6 12 Z" fill="#3b2418"/>` },
  { id: 'salmon', q: 'a piece of salmon', color: { h: 12, s: 82, l: 68 }, draw: f => `
    <ellipse cx="200" cy="230" rx="180" ry="110" fill="#fff" ${o}/>
    <path d="M70 230 Q90 150 200 155 Q320 160 335 230 Q320 300 200 305 Q90 310 70 230 Z" fill="${f}" ${o}/>
    <path d="M130 175 Q120 230 135 290 M190 160 Q178 230 192 302 M250 165 Q240 230 255 298" fill="none" stroke="#fff" stroke-width="7" opacity=".75"/>` },
  { id: 'greenlight', q: 'the green light on a traffic light', color: { h: 135, s: 80, l: 45 }, draw: f => `
    <rect x="125" y="20" width="150" height="360" rx="30" fill="#3b3355" ${o}/>
    <circle cx="200" cy="85" r="42" fill="#5a3a3a" ${o} stroke-width="5"/><circle cx="200" cy="200" r="42" fill="#5a5236" ${o} stroke-width="5"/>
    <circle cx="200" cy="315" r="42" fill="${f}" ${o} stroke-width="5"/>` },
  { id: 'ocean', q: 'the deep blue sea', color: { h: 210, s: 72, l: 36 }, draw: f => `
    <circle cx="300" cy="90" r="40" fill="#ffd60a" ${o}/>
    <path d="M20 200 Q65 175 110 200 Q155 225 200 200 Q245 175 290 200 Q335 225 380 200 V350 Q380 380 350 380 H50 Q20 380 20 350 Z" fill="${f}" ${o}/>
    <path d="M140 190 H250 L230 215 H160 Z" fill="#f4efe6" ${o} stroke-width="5"/><path d="M195 190 V110 L245 175 Z" fill="#fff" ${o} stroke-width="5"/>` },
  { id: 'butter', q: 'a stick of butter', color: { h: 50, s: 85, l: 76 }, draw: f => `
    <path d="M40 200 H290 V300 H40 Z" fill="${f}" ${o}/>
    <path d="M40 200 L100 150 H350 L290 200 Z" fill="${f}" ${o}/>
    <path d="M290 200 L350 150 V250 L290 300 Z" fill="${f}" ${o}/>
    <path d="M240 200 V300 M290 200 L350 150" fill="none" stroke="${INK}" stroke-width="4" opacity=".4"/>` },
  // 19 Dec, review content batch: six more things everybody knows the color of.
  { id: 'ruby', q: 'a ruby', color: { h: 350, s: 85, l: 40 }, draw: f => `
    <path d="M110 120 H290 L350 180 L200 340 L50 180 Z" fill="${f}" ${o}/>
    <path d="M50 180 H350 M110 120 L150 180 L200 120 L250 180 L290 120 M150 180 L200 340 L250 180" fill="none" ${o} stroke-width="5"/>
    <path d="M125 140 L105 165" stroke="#fff9" stroke-width="10" stroke-linecap="round"/>` },
  { id: 'emerald', q: 'an emerald', color: { h: 145, s: 70, l: 38 }, draw: f => `
    <path d="M110 120 H290 L350 180 L200 340 L50 180 Z" fill="${f}" ${o}/>
    <path d="M50 180 H350 M110 120 L150 180 L200 120 L250 180 L290 120 M150 180 L200 340 L250 180" fill="none" ${o} stroke-width="5"/>
    <path d="M125 140 L105 165" stroke="#fff9" stroke-width="10" stroke-linecap="round"/>` },
  { id: 'sapphire', q: 'a sapphire', color: { h: 222, s: 75, l: 40 }, draw: f => `
    <path d="M110 120 H290 L350 180 L200 340 L50 180 Z" fill="${f}" ${o}/>
    <path d="M50 180 H350 M110 120 L150 180 L200 120 L250 180 L290 120 M150 180 L200 340 L250 180" fill="none" ${o} stroke-width="5"/>
    <path d="M125 140 L105 165" stroke="#fff9" stroke-width="10" stroke-linecap="round"/>` },
  { id: 'plum', q: 'a plum', color: { h: 290, s: 45, l: 33 }, draw: f => `
    <ellipse cx="200" cy="225" rx="140" ry="150" fill="${f}" ${o}/>
    <path d="M200 80 Q185 170 205 370" fill="none" stroke="${INK}" stroke-width="5" opacity=".45"/>
    <path d="M200 80 V45" ${o}/><path d="M205 70 Q250 30 300 55 Q260 95 205 75 Z" fill="#4caf50" ${o}/>
    <path d="M105 190 Q115 130 160 110" fill="none" stroke="#fff6" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'coconut', q: 'a coconut', color: { h: 25, s: 45, l: 30 }, draw: f => `
    <circle cx="200" cy="215" r="150" fill="${f}" ${o}/>
    <circle cx="170" cy="130" r="13" fill="${INK}"/><circle cx="230" cy="130" r="13" fill="${INK}"/><circle cx="200" cy="175" r="13" fill="${INK}"/>
    <path d="M90 230 q20 -6 30 6 M260 280 q20 -6 30 6 M150 300 q20 -6 30 6 M280 190 q20 -6 30 6" fill="none" stroke="${INK}" stroke-width="5" opacity=".5"/>` },
  { id: 'chili', q: 'a red chili pepper', color: { h: 4, s: 85, l: 45 }, draw: f => `
    <path d="M120 110 Q300 90 330 190 Q350 300 230 360 Q270 270 210 200 Q160 150 110 160 Z" fill="${f}" ${o}/>
    <path d="M110 110 Q90 130 110 160 Q140 140 125 110 Z" fill="#4caf50" ${o}/><path d="M105 125 Q80 90 95 60" fill="none" ${o} stroke="#2e7d32"/>
    <path d="M190 125 Q270 120 300 180" fill="none" stroke="#fff6" stroke-width="10" stroke-linecap="round"/>` },
];
export function knownDrawing(i, color) {
  const a = KNOWN[i]; if (!a) return '';
  return `<svg class="shart" viewBox="0 0 400 400" role="img" aria-label="${a.q}"><defs><pattern id="shq" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="26" height="26" fill="#d9dbe8"/><rect width="13" height="26" fill="#c3c6d8"/></pattern></defs>${a.draw(color || 'url(#shq)')}</svg>`;
}
