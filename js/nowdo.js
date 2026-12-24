// What to do right now, in a few words, for the bar at the top of the phone ("👉 Your move  Tap TRUE or FALSE."). For
// the games whose own phoneHelp() gives no line of its own (22 Dec, Tom: "I want it to be very clear around what each
// person is supposed to do"). Shown only while the phone has something to tap; js/play.js drops it when the screen's own
// heading already says the same. Keep each under about 28 letters, so the bar stays one line on a small phone.
export const NOW = {
  agents: { clue: 'Give one word and a number.', guess: 'Tap a word that fits.' },
  alibi: { draw: 'Draw the evidence.', alibi: 'Pick or write your alibi.', case: 'Guilty or not guilty?' },
  auction: { bid: 'Bid, or tap I\'m out.' },
  deepcut: { answer: 'Type one rare answer.' },
  estimate: { answer: 'Type your best guess.', bet: 'Bet on the closest guess.' },
  fib: { ask: 'Tap TRUE or FALSE.' },
  funny: { write: 'Fill in the blank.', vote: 'Tap the funniest.', finalWrite: 'Write a funny answer.' },
  gold: { ask: 'Tap the right answer.', stake: 'Put coins on the answers.' },
  haunted: { question: 'Tap the right answer.', search: 'Tap a place to search.' },
  letters: { write: v => (v.toStar ? 'Tap your best one.' : `Start every word with ${[...v.letter].join(' or ')}.`), star: 'Tap your best one.' },
  lineup: { order: v => (v.toStar ? 'Tap the surest one.' : 'Put them in order.'), star: 'Tap the surest one.' },
  meld: { clue: 'Pick a scale, give a clue.', guess: 'Slide the pin to the clue.' },
  quick: { vote: 'Tap your answer.' },
  shade: { match: 'Mix the color.' },
  sound: { pick: 'Pick two sounds, in order.' },
  split: { write: 'Write the catch.', vote: v => (v.mine ? 'Call how many say yes.' : 'Yes or no?') },
  straight: { claim: 'Tap any number. Lies are fine.', call: 'Tap a liar, or trust them.' },
  thinice: { jump: 'Tap a floe.' },
};
export const nowDo = v => { const x = NOW[v?.game]?.[v?.phase]; return typeof x === 'function' ? x(v) : x || ''; };
