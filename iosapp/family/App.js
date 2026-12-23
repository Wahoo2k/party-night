// Couch Commotion for iPhone and iPad: the FAMILY edition (TestFlight only, never the App Store). It can also be the
// game screen and send a game to an Apple TV. The App Store edition is ../App.js. See ../README.md, "Two editions".
// The game itself lives on couchcommotion.com, so game updates reach the app without a new App Store version.
// What the app adds over the browser: the whole screen (no browser bars), vibration (web pages on iOS cannot
// vibrate), sound even with the ringer switch off, a camera button to scan the code on the TV, and a screen that
// stays awake while a game is on. And AirPlay: with Screen Mirroring on, the TV shows the game's TV page (modules/tv-screen)
// while this phone joins as a player and works as the TV's remote.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Modal, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { setAudioModeAsync } from 'expo-audio';
import { CameraView, useCameraPermissions } from 'expo-camera';
import TvScreen from '../modules/tv-screen';

const HOSTS = ['couchcommotion.com', 'www.couchcommotion.com'];
const START = 'https://couchcommotion.com/start.html?app=ios';
const TV = 'https://couchcommotion.com/tv.html?app=ios-tv';
const ours = url => { try { return HOSTS.includes(new URL(url).host); } catch { return false; } };

// A vibration pattern from the page: one number (ms) or [on, off, on, …]. Each "on" becomes one tap, stronger when longer.
function buzz(p) {
  const list = Array.isArray(p) ? p : [p];
  let at = 0;
  list.slice(0, 12).forEach((ms, i) => {
    ms = Math.max(0, Math.min(1000, +ms || 0));
    if (i % 2 === 0) {
      const style = ms >= 150 ? Haptics.ImpactFeedbackStyle.Heavy : ms >= 70 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light;
      setTimeout(() => { Haptics.impactAsync(style).catch(() => {}); }, at);
    }
    at += ms;
  });
}

// Zoom shortcuts beside the pinch. expo-camera's zoom runs 0 to 1 across the lens's whole range, which on
// recent iPhones goes far past what is useful for a QR code, so it is capped.
const MAX_ZOOM = 0.6;
const ZOOM_STEPS = [['1×', 0], ['2×', 0.15], ['4×', 0.35]];

export default function App() {
  useKeepAwake();                       // a game stalls if the hosting phone goes to sleep
  const web = useRef(null);
  const [uri, setUri] = useState(START);
  const [scanning, setScanning] = useState(false);
  const [scanNote, setScanNote] = useState('');
  const [failed, setFailed] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const scanned = useRef(false);
  const [zoom, setZoom] = useState(0);  // expo-camera zoom: 0 = no zoom, 1 = the camera's maximum
  const pinch = useRef(null);           // { dist, zoom } at the start of a two-finger pinch
  // Coming back after a while. iOS may end the web page's process while the app sits in the background; the app then
  // shows only its blue backdrop and nothing responds (Tom: "the screen will be all blue and can't do anything").
  // So: rebuild the page when iOS says it ended, and on every return to the front check the page still answers.
  const [life, setLife] = useState(0);  // bumping this throws away the web view and makes a fresh one
  const here = useRef(START);           // the last of our pages that loaded, so a rebuild lands back on it
  const dead = useRef(false);
  const pong = useRef(0);
  const revive = useCallback(() => {
    dead.current = false; setFailed(false);
    setUri(here.current || START); setLife(n => n + 1);
  }, []);
  useEffect(() => {
    let wait, away = false;
    const sub = AppState.addEventListener('change', s => {
      clearTimeout(wait);
      if (s === 'background') away = true;
      if (s !== 'active') return;
      if (dead.current) { away = false; return revive(); }
      if (!away) return;  // a pulled-down Control Center or a permission alert is not a real absence
      away = false;
      // A live page answers at once. No answer in 3 s means the page is gone or frozen: rebuild it.
      // (play.html keeps the room code and name, so a player lands back in their game.)
      const asked = Date.now();
      web.current?.injectJavaScript("try{window.ReactNativeWebView.postMessage('{\"t\":\"pong\"}')}catch(e){};true;");
      wait = setTimeout(() => { if (pong.current < asked) revive(); }, 3000);
    });
    return () => { clearTimeout(wait); sub.remove(); };
  }, [revive]);

  // Game sounds play even when the ringer switch is off: people expect a game they opened to make noise.
  useEffect(() => { setAudioModeAsync({ playsInSilentMode: true }).catch(() => {}); }, []);

  // A link like couchcommotion://join?code=ABCD (or a couchcommotion.com link opened in the app) goes straight to that room.
  const openLink = useCallback(url => {
    if (!url) return;
    try {
      if (ours(url)) return setUri(url);
      const m = /^couchcommotion:\/\/join\/?\?(.*)$/i.exec(url);
      const code = m && new URLSearchParams(m[1]).get('code');
      if (code && /^[A-Za-z]{4}$/.test(code)) setUri('https://couchcommotion.com/play.html?code=' + code.toUpperCase());
    } catch {}
  }, []);
  useEffect(() => {
    Linking.getInitialURL().then(openLink).catch(() => {});
    const sub = Linking.addEventListener('url', e => openLink(e.url));
    return () => sub.remove();
  }, [openLink]);

  // The TV. Order matters when it connects: this phone's own page lets go of any game it was hosting unseen, then the TV
  // page loads and picks that game up (both keep it in the same storage), then it tells us its room and the phone joins.
  const [tv, setTv] = useState('');        // '' never, 'on', 'lost'
  const [tvRoom, setTvRoom] = useState('');
  const [joined, setJoined] = useState(true);
  const [remote, setRemote] = useState(false);
  const phone = useCallback(js => web.current?.injectJavaScript(js + ';true;'), []);
  useEffect(() => {
    if (!TvScreen) return;
    let wait;
    const on = () => {
      setTv('on');
      phone('window.ccTvOn&&window.ccTvOn()');
      clearTimeout(wait); wait = setTimeout(() => TvScreen.load(TV).catch(() => {}), 700);
    };
    const subs = [
      TvScreen.addListener('onTv', e => { if (e.on) on(); else { clearTimeout(wait); setRemote(false); setTv('lost'); } }),
      TvScreen.addListener('onRoom', e => { setTvRoom(e.code); phone(`window.ccTvRoom&&window.ccTvRoom('${e.code}')`); }),
      // Another app in front: iOS stops the TV page too, so silence it first.
      AppState.addEventListener('change', s => { if (s === 'background') TvScreen.hush(true).catch(() => {}); else if (s === 'active') TvScreen.hush(false).catch(() => {}); }),
    ];
    TvScreen.start().then(already => { if (already) on(); }).catch(() => {});
    return () => { clearTimeout(wait); subs.forEach(s => s.remove()); };
  }, [phone]);
  const press = k => { Haptics.selectionAsync().catch(() => {}); TvScreen?.key(k).catch(() => {}); };
  const Key = ({ k, label, name, wide }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={() => press(k)} style={({ pressed }) => [styles.key, wide && styles.keyOk, pressed && styles.keyDown]}>
      <Text style={styles.keyText}>{label}</Text>
    </Pressable>
  );

  const startScan = async () => {
    scanned.current = false; setScanNote(''); setZoom(0);
    const ok = permission?.granted || (await requestPermission()).granted;
    if (!ok) setScanNote('Camera access is off. You can still type the four letters shown on the TV.');
    setScanning(true);
  };
  const onMessage = e => {
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m?.t === 'pong') pong.current = Date.now();
    else if (m?.t === 'buzz') buzz(m.p);
    else if (m?.t === 'scan') startScan();
    else if (m?.t === 'tvroom') setJoined(!!m.joined);
  };
  // Pinch to zoom, for a TV across the room. Spread two fingers to zoom in, pinch to zoom out.
  const gap = t => Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);
  const onPinchMove = e => {
    const t = e.nativeEvent.touches;
    if (t.length < 2) { pinch.current = null; return; }
    if (!pinch.current) { pinch.current = { dist: gap(t), zoom }; return; }
    const next = pinch.current.zoom + (gap(t) - pinch.current.dist) / 600;
    setZoom(Math.min(MAX_ZOOM, Math.max(0, next)));
  };
  const onScanned = ({ data }) => {
    if (scanned.current) return;
    if (!ours(data)) return setScanNote("That isn't a Couch Commotion code. Point at the code on the TV.");
    scanned.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setScanning(false); setUri(data);
  };

  return (
    <View style={styles.fill}>
      <StatusBar hidden />
      <WebView
        key={life}
        ref={web}
        source={{ uri }}
        style={styles.fill}
        originWhitelist={['https://*']}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}     // narration and music start without an extra tap
        allowsBackForwardNavigationGestures
        bounces={false}
        overScrollMode="never"
        pullToRefreshEnabled={false}
        contentInsetAdjustmentBehavior="never"      // the pages handle the notch and home bar themselves
        automaticallyAdjustContentInsets={false}
        setSupportMultipleWindows={false}
        applicationNameForUserAgent={`CouchCommotionApp/${TvScreen ? 2 : 1} PartyNightPhone`}
        onMessage={onMessage}
        onError={() => setFailed(true)}
        onLoad={() => setFailed(false)}
        onNavigationStateChange={n => { if (n.url && ours(n.url)) here.current = n.url; }}
        // iOS ended the page's process (memory, or a long time in the background). Rebuild now if the app is in
        // front; otherwise when it comes back, since a page built in the background can be ended again.
        onContentProcessDidTerminate={() => { dead.current = true; if (AppState.currentState === 'active') revive(); }}
        // our own pages stay in the app; anything else opens in the browser
        onShouldStartLoadWithRequest={req => { if (ours(req.url) || req.url.startsWith('about:')) return true; Linking.openURL(req.url).catch(() => {}); return false; }}
      />
      {!!tv && (
        <SafeAreaView style={styles.tvBar}>
          {remote && tv === 'on' && (
            <View style={styles.pad}>
              <Key k="ArrowUp" label="▲" name="Up" />
              <View style={styles.padRow}>
                <Key k="ArrowLeft" label="◀" name="Left" />
                <Key k="Enter" label="OK" name="OK" wide />
                <Key k="ArrowRight" label="▶" name="Right" />
              </View>
              <View style={styles.padRow}>
                <Key k="Back" label="Back" name="Back" wide />
                <Key k="ArrowDown" label="▼" name="Down" />
                <Pressable accessibilityRole="button" onPress={() => setRemote(false)} style={[styles.key, styles.keyOk]}><Text style={styles.keyText}>Close</Text></Pressable>
              </View>
            </View>
          )}
          <View style={styles.tvRow}>
            <Text style={styles.tvText} numberOfLines={2}>{tv === 'lost' ? 'The TV disconnected. Turn Screen Mirroring back on to carry on.' : joined ? 'Playing on the TV' : `The TV has its own room, ${tvRoom}.`}</Text>
            {tv === 'on' && !joined && <Pressable style={styles.tvBtn} onPress={() => phone(`window.ccTvRoom&&window.ccTvRoom('${tvRoom}',1)`)}><Text style={styles.btnText}>Join it</Text></Pressable>}
            {tv === 'on' && !remote && <Pressable accessibilityRole="button" style={styles.tvBtn} onPress={() => setRemote(true)}><Text style={styles.btnText}>TV remote</Text></Pressable>}
            {tv === 'lost' && <Pressable style={styles.tvBtn} onPress={() => setTv('')}><Text style={styles.btnText}>OK</Text></Pressable>}
          </View>
        </SafeAreaView>
      )}
      {failed && (
        <View style={styles.cover}>
          <Text style={styles.big}>Couch Commotion can't reach the internet.</Text>
          <Text style={styles.small}>Check your Wi-Fi or mobile data, then try again.</Text>
          <Pressable style={styles.btn} onPress={() => { setFailed(false); web.current?.reload(); }}><Text style={styles.btnText}>Try again</Text></Pressable>
        </View>
      )}
      <Modal visible={scanning} animationType="slide" onRequestClose={() => setScanning(false)}>
        <View style={styles.scan}>
          {permission?.granted && <CameraView style={StyleSheet.absoluteFill} facing="back" zoom={zoom} barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={onScanned} />}
          <View style={StyleSheet.absoluteFill}
            onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
            onResponderMove={onPinchMove} onResponderRelease={() => { pinch.current = null; }} onResponderTerminate={() => { pinch.current = null; }} />
          <View style={styles.scanTop}><Text style={styles.big}>Point at the code on the TV</Text><Text style={styles.small}>Too far away? Pinch to zoom.</Text>{!!scanNote && <Text style={styles.small}>{scanNote}</Text>}</View>
          {permission?.granted && (
            <View style={styles.zoomRow}>
              {ZOOM_STEPS.map(([label, z]) => (
                <Pressable key={label} onPress={() => setZoom(z)} style={[styles.zoomChip, Math.abs(zoom - z) < 0.03 && styles.zoomOn]}>
                  <Text style={styles.zoomText}>{label}</Text>
                </Pressable>
              ))}
            </View>
          )}
          <Pressable style={[styles.btn, styles.scanClose]} onPress={() => setScanning(false)}><Text style={styles.btnText}>Type the code instead</Text></Pressable>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#14123A' },
  cover: { ...StyleSheet.absoluteFillObject, backgroundColor: '#14123A', alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14 },
  big: { color: '#FFF4E0', fontSize: 24, fontWeight: '800', textAlign: 'center' },
  small: { color: '#D9D4F5', fontSize: 16, textAlign: 'center' },
  btn: { backgroundColor: '#FF5A4E', paddingVertical: 14, paddingHorizontal: 26, borderRadius: 16, minHeight: 48, justifyContent: 'center' },
  btnText: { color: '#2A0906', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  scan: { flex: 1, backgroundColor: '#000' },
  scanTop: { position: 'absolute', top: 70, left: 20, right: 20, backgroundColor: '#14123Acc', borderRadius: 16, padding: 16, gap: 6 },
  scanClose: { position: 'absolute', bottom: 60, alignSelf: 'center' },
  zoomRow: { position: 'absolute', bottom: 140, alignSelf: 'center', flexDirection: 'row', gap: 10 },
  zoomChip: { backgroundColor: '#14123Acc', borderRadius: 22, minWidth: 48, minHeight: 44, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  zoomOn: { backgroundColor: '#FFF4E0' },
  // The TV strip sits under the page, never over it, so it covers none of the game's buttons.
  tvBar: { backgroundColor: '#0B0A24' },
  tvRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 6, minHeight: 56 },
  tvText: { flex: 1, color: '#D9D4F5', fontSize: 15 },
  tvBtn: { backgroundColor: '#FFF4E0', borderRadius: 14, minHeight: 44, paddingHorizontal: 16, justifyContent: 'center' },
  pad: { alignItems: 'center', gap: 8, paddingTop: 12 },
  padRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  key: { width: 76, height: 56, borderRadius: 16, backgroundColor: '#2A2766', alignItems: 'center', justifyContent: 'center' },
  keyOk: { width: 92 },
  keyDown: { backgroundColor: '#FF5A4E' },
  keyText: { color: '#FFF4E0', fontSize: 20, fontWeight: '800' },
  zoomText: { color: '#FF5A4E', fontSize: 16, fontWeight: '800' },
});
