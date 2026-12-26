// The rules behind page.js, without React, so a plain test can run them. See page.js for what they are for.
const TIMES = {
  quiet: 8000,     // no page at all by now: build it again, once, without a word
  slow: 20000,     // a page is there but has drawn nothing: say so and offer to try again
  answer: 3000,    // a living page answers a question at once
  cover: 500,      // reopened and no answer by now: show the couch while waiting for the rest of that
  again: 8000,     // offline: keep trying behind the message
};
const REBUILDS = 1;   // quiet ones in a row before the player is told

// Runs inside every page. The game pages draw into #app; the others are plain pages. Text can be there a second or two before iOS
// paints any of it (it waits for the style sheets), so the first paint counts too.
const PAINTED = `(!window.PerformanceObserver||(PerformanceObserver.supportedEntryTypes||[]).indexOf('paint')<0||performance.getEntriesByName('first-contentful-paint').length>0)`;
const DRAWN = `(function(){var a=document.getElementById('app')||document.body;return !!a&&${PAINTED}&&((a.innerText||'').trim().length>0||(a.id==='app'&&!!a.querySelector('iframe,canvas,img,svg,video')))})()`;
const SAY = t => `window.ReactNativeWebView.postMessage(JSON.stringify({t:'${t}',url:location.href,drawn:${DRAWN}}))`;
// Goes in before the page's own code: says "up" the moment something is drawn.
const PROBE = `(function(){if(window.top!==window)return;var n=0,i=setInterval(function(){try{if(${DRAWN}){clearInterval(i);${SAY('up')}}else if(++n>1200)clearInterval(i)}catch(e){}},100)})();true;`;
const ASK = `try{${SAY('here')}}catch(e){};true;`;
const real = url => /^https:/.test(url || '');   // the empty page before the first load can answer too

function makeWatch({ show, ask, rebuild, set = setTimeout, clear = clearTimeout }) {
  let state = 'loading', timer = null, tries = 0, broken = false, dead = false, finished = false, away = false, asking = null;
  const to = s => { if (s !== state) { state = s; show(s); } };
  const off = () => { clear(timer); timer = null; asking = null; };
  const after = (ms, f) => { clear(timer); timer = set(f, ms); };
  const make = () => { off(); dead = broken = finished = false; rebuild(); begin(); };
  const quietly = () => { if (tries >= REBUILDS) return to('slow'); tries++; to(state === 'failed' ? 'failed' : 'loading'); make(); };
  // Ask the page; no answer means there is none, or it is frozen.
  const question = (yes, no, ms) => { asking = yes; ask(ASK); after(ms || TIMES.answer, () => { if (!ms) asking = null; no(); }); };
  function begin() {
    after(TIMES.quiet, () => question(m => { if (m.drawn) return up(); after(TIMES.slow - TIMES.quiet, () => to('slow')); }, () => (finished ? up() : quietly())));
  }
  const up = () => { if (broken) return; off(); tries = 0; to('up'); };
  return {
    begin,
    stop: off,
    // The page went to another address (a tap, or a link): the old picture stays until the new page is there.
    moving() { finished = false; if (!broken && !dead) begin(); },
    // iOS says the page has loaded. If it then can't talk to the app at all, show it anyway: never cover a page that may be fine.
    loaded() { finished = true; },
    // What the page says. True when the message was for this file.
    heard(m) {
      if (m?.t !== 'up' && m?.t !== 'here') return false;
      if (!real(m.url)) return true;
      if (m.t === 'up') up();
      else if (asking) { const f = asking; off(); f(m); }
      return true;
    },
    // No connection, or the website is having trouble.
    failed() { broken = true; to(tries ? 'failed' : 'loading'); after(tries ? TIMES.again : 1500, () => { tries++; make(); }); },
    // iOS ended the page. In the background a new one could be ended again, so that waits until the app is back.
    ended() { dead = true; off(); if (away) to('loading'); else quietly(); },
    retry() { tries = 0; to('loading'); make(); },
    app(s) {
      if (s === 'background') { away = true; return off(); }
      if (s !== 'active') return;
      const was = away; away = false;
      if (dead || (was && broken)) { tries = 0; to('loading'); return make(); }
      if (!was) return;   // a pulled-down Control Center or a permission question is not a real absence
      if (state !== 'up') return begin();
      // Reopened (Tom, 25 Dec: "it was more about reopening it"). A page that is fine answers before anyone sees a difference.
      const slow = () => { to('loading'); after(TIMES.answer - TIMES.cover, () => { asking = null; make(); }); };
      question(m => { if (m.drawn) return up(); to('loading'); begin(); }, slow, TIMES.cover);
    },
  };
}
module.exports = { makeWatch, PROBE, TIMES };
