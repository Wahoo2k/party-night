// Couch Commotion for Fire TV devices with Vega OS: the website's TV screen, full screen, driven by the remote.
import {WebView} from '@amazon-devices/webview';
import * as React from 'react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {AppState, BackHandler, StyleSheet, Text, View} from 'react-native';
import {
  useHideSplashScreenCallback,
  usePreventHideSplashScreen,
} from '@amazon-devices/react-native-kepler';
import {
  askBack,
  DARK,
  HELLO,
  hush,
  isOurs,
  nameFor,
  PAGE,
  readMessage,
  RETRY_MS,
} from './page';

export const App = () => {
  const web = useRef<any>(null);
  const [ua, setUa] = useState<string | null>(null); // null: still asking the TV's browser for its name
  const [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const broken = useRef(false); // this attempt has failed, whatever finishes loading after it
  const back = useRef({id: 0, timer: 0 as any}); // the Back press waiting for the page's answer

  usePreventHideSplashScreen();
  const hideSplash = useHideSplashScreenCallback();

  // If the first page never answers, go on under the TV's plain name: ?app=vega still tells the site it is an app.
  useEffect(() => {
    if (ua !== null) {
      return;
    }
    const t = setTimeout(() => setUa(''), 5000);
    return () => clearTimeout(t);
  }, [ua]);

  const fail = useCallback(
    (why: string) => {
      console.warn(`[cc] load failed: ${why}`);
      broken.current = true;
      setFailed(true);
      hideSplash();
    },
    [hideSplash],
  );

  useEffect(() => {
    if (!failed) {
      return;
    }
    const t = setInterval(() => {
      broken.current = false;
      setAttempt(n => n + 1);
    }, RETRY_MS);
    return () => clearInterval(t);
  }, [failed]);

  // Back: the page goes back a screen if it can; otherwise the app closes.
  useEffect(() => {
    const leave = () => BackHandler.exitApp();
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!shown || failed || !web.current) {
        return false;
      }
      const id = back.current.id + 1;
      clearTimeout(back.current.timer);
      // A page that doesn't answer must not trap anyone in the app.
      back.current = {id, timer: setTimeout(leave, 1500)};
      web.current.injectJavaScript(askBack(id));
      return true;
    });
    return () => sub.remove();
  }, [shown, failed]);

  // Another app in front: silence the page. Coming back undoes it.
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => {
      console.info(`[cc] app is ${s}`);
      web.current?.injectJavaScript(hush(s !== 'active'));
    });
    return () => sub.remove();
  }, []);

  const onMessage = useCallback((data: string) => {
    const m = readMessage(data);
    if (m?.cc === 'ua') {
      setUa(was => (was === null ? nameFor(m.ua) : was));
    } else if (m?.cc === 'back' && m.id === back.current.id) {
      clearTimeout(back.current.timer);
      if (!m.handled) {
        BackHandler.exitApp();
      }
    }
  }, []);

  const asking = ua === null;
  return (
    <View style={styles.screen}>
      <WebView
        key={asking ? 'hello' : `page${attempt}`}
        ref={web}
        style={styles.web}
        hasTVPreferredFocus
        javaScriptEnabled
        domStorageEnabled
        mediaPlaybackRequiresUserAction={false}
        allowsDefaultMediaControl={false}
        userAgent={ua || undefined}
        source={{uri: asking ? HELLO : PAGE}}
        onShouldStartLoadWithRequest={e => isOurs(e.url)}
        onMessage={e => onMessage(e.nativeEvent.data)}
        onLoad={e => {
          console.info(`[cc] loaded ${e.nativeEvent.url}`);
          if (asking || broken.current) {
            return;
          }
          setShown(true);
          setFailed(false);
          hideSplash();
        }}
        onError={e => {
          const {code, url, description} = e.nativeEvent;
          if (!asking) {
            fail(`${code} ${description} ${url}`);
          }
        }}
        onHttpError={e => {
          const {statusCode, url, isMainFrame} = e.nativeEvent;
          if (isMainFrame && !asking) {
            fail(`HTTP ${statusCode} ${url}`);
          }
        }}
      />
      {(!shown || failed) && (
        <View style={styles.cover} focusable={false}>
          {failed && (
            <>
              <Text style={styles.title}>Can't reach Couch Commotion</Text>
              <Text style={styles.text}>
                Check the TV's internet connection. Trying again…
              </Text>
            </>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: DARK},
  web: {flex: 1, backgroundColor: DARK},
  cover: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: DARK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {color: '#F3F1FF', fontSize: 52, fontWeight: 'bold'},
  text: {color: '#C9C5EE', fontSize: 32, marginTop: 20},
});
