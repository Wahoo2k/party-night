// Little celebrations on the TV, in the spirit of platform games (Tom, 30 Nov): points you can see, a hype meter the
// room fills with reactions, prize hats. Our own look and sounds; nothing from any other game.

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Coins burst out of a player's character and get pulled into their score, one rising "ding" each.
export function coinBurst(row, d, play) {
  if (!row || !row.isConnected || reduce() || !(d > 0)) return;
  const from = (row.querySelector('[data-who]') || row).getBoundingClientRect(), to = (row.querySelector('b') || row).getBoundingClientRect();
  const n = Math.max(3, Math.min(9, Math.round(Math.log10(d + 1) * 2.4)));
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'fxcoin';
    const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;
    const ang = (Math.PI * 2 * i) / n + Math.random() * 0.6, r = 50 + Math.random() * 40;
    c.style.left = x0 + 'px'; c.style.top = y0 + 'px';
    document.body.append(c);
    const mid = [Math.cos(ang) * r, Math.sin(ang) * r - 40];
    const a = c.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
      { transform: `translate(calc(-50% + ${mid[0]}px), calc(-50% + ${mid[1]}px)) scale(1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0}px)) scale(.5)`, opacity: 0.9 },
    ], { duration: 900 + i * 70, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
    a.onfinish = () => { c.remove(); if (i < 6) play?.('coin' + (i + 1)); if (i === n - 1) { row.classList.remove('fxcatch'); void row.offsetWidth; row.classList.add('fxcatch'); } };
  }
}

// The hype meter: every reaction from a phone fills it a little; it drains slowly. Full: onFull() (confetti, a word
// from the host) and it empties again.
const hype = { v: 0, el: null, at: 0 };
export function hypeAdd(amount, onFull) {
  if (!hype.el) {
    hype.el = document.createElement('div'); hype.el.id = 'hype'; hype.el.innerHTML = '<span>HYPE</span><div><i></i></div>';
    document.body.append(hype.el);
    setInterval(() => { if (hype.v > 0) { hype.v = Math.max(0, hype.v - 1.2); draw(); } }, 500);
  }
  hype.v = Math.min(100, hype.v + amount); hype.at = Date.now(); draw();
  if (hype.v >= 100) { hype.el.classList.add('full'); setTimeout(() => { hype.v = 0; hype.el.classList.remove('full'); draw(); }, 2200); onFull?.(); }
}
function draw() {
  if (!hype.el) return;
  hype.el.querySelector('i').style.setProperty('--h', hype.v + '%');
  hype.el.classList.toggle('on', hype.v > 0);
}

// Prize hats from the capsule machine. A class per hat (css/app.css .hp0 … ) draws it on the character.
export const PRIZE_HATS = ['🎩', '🧢', '🎓', '⛑️', '🪖', '👒', '🤠', '🎉', '🌸', '🍕', '🦄', '⭐', '🐙', '🍩', '🔥', '🌈'];
export const PRIZE_NAMES = ['Top hat', 'Ball cap', 'Grad cap', 'Rescue helmet', 'Army helmet', 'Sun hat', 'Cowboy hat', 'Party popper', 'Flower crown', 'Pizza slice', 'Unicorn', 'Gold star', 'Octopus', 'Donut', 'Flame', 'Rainbow'];

// Victory poses the winner can pick on their phone; the TV's podium plays it.
export const POSES = [['dance', '💃', 'Dance'], ['flex', '💪', 'Flex'], ['mic', '🎤', 'Mic drop'], ['spin', '🌀', 'Spin'], ['clap', '👏', 'Slow clap'], ['bow', '🙇', 'Take a bow']];
