// A robot reads the players' answers aloud (Tom, 11 Dec 2026: a trial in Fill in the Funny only). The host stays on
// recorded clips; this is a second, clearly robotic voice made on our server for each answer
// (supabase/functions/party-voice), never the host's voice and never the browser's own speech. The server runs the
// word filter again before voicing anything. The clips go through the narrator's queue (sayClips in ui.js), so they
// play after the host reads the prompt, through the sound engine on iPad (tap.clip), at the host's volume level.
//
// ROBOT_VOICE stays false until Tom has set the voice key and deployed party-voice. `?robot=1` turns it on for one
// page (testing against a deployed function); `?robot=0` turns it off.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { sayClips, DEMO } from './ui.js';

export const ROBOT_VOICE = false;
const FN = SUPABASE_URL + '/functions/v1/party-voice';
const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('robot') : null;
export const robotOn = () => !DEMO && (q === '1' || (q !== '0' && ROBOT_VOICE));

let asked = '';
const urls = [];
// texts: the answers on screen, in the order they show. key: the moment they belong to, so the same screen drawn
// again doesn't ask twice, and an answer that comes back after the screen has moved on is not read. still(key) says
// whether that moment is still on screen.
export async function readAloud(texts, key, still) {
  if (!robotOn() || !texts?.length || key === asked) return;
  asked = key;
  let clips;
  try {
    const r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }, body: JSON.stringify({ texts: texts.slice(0, 10) }) });
    if (!r.ok) return;
    clips = (await r.json()).clips;
  } catch { return; }
  if (!Array.isArray(clips) || !still(key)) return;
  while (urls.length) URL.revokeObjectURL(urls.pop());   // the last screen's clips are done with
  const out = [];
  clips.forEach((b64, i) => {
    if (typeof b64 !== 'string') return;
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const src = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
    urls.push(src); out.push({ src, text: texts[i] });
  });
  sayClips(out);
}
