// The cheer buttons: which reactions there are and their clay pictures (drawn by tools/reactions.mjs into art/react/). A reaction
// still travels as its emoji, so an older phone or TV page shows the plain one. First row cheers, second row boos.
export const REACT_V = 1;   // bump after redrawing
const PIC = { '👏': 'clap', '😂': 'laugh', '😱': 'shock', '🔥': 'fire', '❤️': 'love', '🍅': 'tomato', '💩': 'poop', '🤮': 'sick', '💀': 'skull', '🤡': 'clown', '👋': 'wave' };
export const REACTIONS = Object.keys(PIC).filter(e => e !== '👋');   // the wave is the lobby's own button
export const isReaction = e => typeof e === 'string' && Object.prototype.hasOwnProperty.call(PIC, e);
export const reactUrl = e => `art/react/${PIC[e]}.webp?v=${REACT_V}`;
export const reactPic = e => (isReaction(e) ? `<img class="reactpic" src="${reactUrl(e)}" alt="${e}" draggable="false">` : String(e).replace(/[&<>"]/g, ''));
// How each one moves on the TV (css/app.css .react.<name>); the rest just rise.
export const reactClass = e => ({ '🍅': 'tomato', '💩': 'poop', '🤮': 'sick', '💀': 'skull', '🤡': 'clown' })[e] || '';
export const warmReactions = () => Object.keys(PIC).forEach(e => { new Image().src = reactUrl(e); });
