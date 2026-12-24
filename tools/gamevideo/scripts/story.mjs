import { E } from '../kit.mjs';
const WORDS = { adjective: 'soggy', noun: 'plunger', plural: 'meatballs', animal: 'hippo', food: 'cold gravy', place: 'the car wash', body: 'left nostril', verb: 'yodel', ing: 'burping', number: '9,000', color: 'beige', job: 'magician', sound: 'sploosh', person: "Ben's mom" };
const BOTS = { adjective: ['crunchy', 'suspicious'], noun: ['leaf blower', 'waffle iron'], plural: ['toenails', 'garden gnomes'], animal: ['angry goose', 'llama'], food: ['tuna casserole', 'nachos'], place: ['the dentist', 'Ohio'], body: ['belly button', 'big toe'], verb: ['moonwalk', 'sneeze'], ing: ['line dancing', 'snoring'], number: ['47', '3'], color: ['neon green', 'purple'], job: ['mall Santa', 'plumber'], sound: ['honk', 'boing'], person: ['the loudest person here', 'whoever has the remote'] };
let n = 0;
export default { bots: `(name, s, v, a) => { const W = ${JSON.stringify(BOTS)}; if (a && a.type === 'word' && v.ask) { const l = W[v.ask.kind]; window.__wn = (window.__wn || 0) + 1; return { ...a, text: l[window.__wn % l.length] }; } return a; }`,
  tick: async (F, step, el) => { if (!step.startsWith('fill') || el < 3.5) return false; const ask = await F.ph.evaluate(() => (__P.v?.phase === 'fill' && document.querySelector('#swi') ? __P.v.ask : null)); if (!ask) return false;
    const w = WORDS[ask.kind]; await F.run(0.9); await F.type('#swi', w, 3); await F.run(0.4); await F.tap('#swf button[type=submit]', 0.35); await F.run(0.5); F.hideFinger(); return true; }, edit: E(`
  choose:1 .5 2.5 full quiet
  choose:1 3 2 both
  fill:1 3.2 7.8 both,1:phone | .2 Your phone asks for a few words: an animal, a food, a describing word. | 6.1 It will not say what they are for.
  story:1 .4 19.6 full,1.9:tv | 6.4 When everyone is done, the TV tells a story with your words dropped into the blanks.
  vote:1 .9 5.6 both,.8:phone | .2 Then everyone votes for the funniest word.
  result:1 .2 9.6 tv,6:both big | 3 Each vote is worth 100 points to whoever wrote it.
  over:1 .6 10.5 tv
`) };
