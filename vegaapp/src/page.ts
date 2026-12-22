// What the app and the page say to each other, kept apart from the screen code so it can be tested alone.

export const VERSION = '1.0.0';
export const PAGE = 'https://couchcommotion.com/tv.html?app=vega';
export const HELLO = 'file:///pkg/assets/index.html';
export const DARK = '#14123A';
export const RETRY_MS = 6000;

/** The TV's own browser name with ours added. The website looks for the second one. */
export const nameFor = (ua: string) =>
  `${ua} CouchCommotionTV/${VERSION} PartyNightTV/${VERSION}`.trim();

/** Only our own site (and the page packed in the app) may open here. */
export const isOurs = (url: string) =>
  url === HELLO || /^https:\/\/(www\.)?couchcommotion\.com(\/|$)/i.test(url);

/** Asks the page whether it can go back a screen; the answer comes as a message. */
export const askBack = (id: number) =>
  `(function(){var r=false;try{r=!!(window.partyBack&&window.partyBack())}catch(e){}window.ReactNativeWebView.postMessage(JSON.stringify({cc:'back',id:${id},handled:r}))})();true;`;

export const hush = (on: boolean) =>
  `try{window.partyHush&&window.partyHush(${on})}catch(e){};true;`;

export type Message =
  | {cc: 'ua'; ua: string}
  | {cc: 'back'; id: number; handled: boolean};

/** Our own messages only. The page also sends others (a phone's buzz), which a TV ignores. */
export const readMessage = (data: string): Message | null => {
  try {
    const m = JSON.parse(data);
    if (m?.cc === 'ua' && typeof m.ua === 'string') {
      return m;
    }
    if (m?.cc === 'back' && typeof m.id === 'number') {
      return m;
    }
  } catch {
    // not one of ours
  }
  return null;
};
