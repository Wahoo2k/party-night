// Is there really a page on the screen? Both editions use this (App.js, family/App.js), so the app never sits on its plain
// blue backdrop: not when it is opened with a slow or missing connection, not when the page's code fails to start, not when
// iOS ends the page. The page says "up" once it has drawn something; until then the app shows its own picture and a clock runs.
// The rules are in makeWatch (plain code, test/iosapp-page.test.js); usePage ties them to React.
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { makeWatch } from './watch';

export function usePage(web, rebuild) {
  const [state, setState] = useState('loading');
  const latest = useRef(rebuild); latest.current = rebuild;
  const w = useRef(null);
  if (!w.current) w.current = makeWatch({ show: setState, ask: js => web.current?.injectJavaScript(js), rebuild: () => latest.current() });
  useEffect(() => {
    w.current.begin();
    const sub = AppState.addEventListener('change', s => w.current.app(s));
    return () => { sub.remove(); w.current.stop(); };
  }, []);
  return [state, w.current];
}
