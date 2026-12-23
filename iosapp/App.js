// Couch Commotion for iPhone and iPad: the App Store edition. It is a controller for a game that runs on a TV or a
// computer: scan the TV's code, type your name, play. It cannot run a game, open the shop or link an account
// (rules.js holds the list of what may open). The TestFlight-only family edition is family/App.js.
// The start screen, scanner, vibration and links are the app's own; the controls themselves come from
// couchcommotion.com, so a new game reaches players without a new App Store version.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Image, Keyboard, KeyboardAvoidingView, Linking, Modal, Pressable, SafeAreaView, ScrollView, Settings, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { setAudioModeAsync } from 'expo-audio';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { where, roomIn, isOurs, roomUrl, cleanCode, PRIVACY } from './rules';

const REJOIN_MS = 6 * 3600 * 1000;   // offer the last room for one evening
const MAX_ZOOM = 0.6;                // expo-camera zoom runs 0 to 1; past this it is no use for a code on a TV
const ZOOM_STEPS = [['1×', 0], ['2×', 0.15], ['4×', 0.35]];
const load = k => { try { return Settings.get(k); } catch { return undefined; } };
const save = o => { try { Settings.set(o); } catch {} };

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

export default function App() {
  const [room, setRoom] = useState('');            // the room being played; '' shows the start screen
  const [code, setCode] = useState('');
  const [name, setName] = useState(() => String(load('name') || ''));
  const [note, setNote] = useState('');
  const [last, setLast] = useState(() => { const c = cleanCode(load('room')); return c.length === 4 && Date.now() - (+load('roomAt') || 0) < REJOIN_MS ? c : ''; });
  const [scanning, setScanning] = useState(false);
  const nameBox = useRef(null);
  const now = useRef({}); now.current = { room, name };

  const forget = () => { save({ room: '', roomAt: 0 }); setLast(''); };
  const join = useCallback((c, n) => {
    c = cleanCode(c); n = String(n || '').trim();
    setCode(c);
    if (c.length !== 4) return setNote('The code is the four letters shown on the TV.');
    if (!n) { setNote('Add your name and you\'re in.'); setTimeout(() => nameBox.current?.focus(), 350); return; }
    Keyboard.dismiss(); setNote(''); save({ name: n }); setRoom(c);
  }, []);

  // The TV's code, scanned with the phone's own camera, or couchcommotion://join?code=ABCD.
  const openLink = useCallback(url => { const c = roomIn(url); if (c && c !== now.current.room) join(c, now.current.name); }, [join]);
  useEffect(() => {
    Linking.getInitialURL().then(openLink).catch(() => {});
    const sub = Linking.addEventListener('url', e => openLink(e.url));
    return () => sub.remove();
  }, [openLink]);
  // Game sounds play even when the ringer switch is off, and the screen stays on while a game is.
  useEffect(() => { setAudioModeAsync({ playsInSilentMode: true }).catch(() => {}); }, []);
  useEffect(() => { if (!room) return; activateKeepAwakeAsync('game').catch(() => {}); return () => { deactivateKeepAwake('game').catch(() => {}); }; }, [room]);

  const inRoom = useCallback((c, n) => { save({ room: c, roomAt: Date.now(), ...(n ? { name: n } : {}) }); setLast(c); if (n) setName(n); }, []);
  const home = useCallback((msg, left) => { setRoom(''); setCode(''); setNote(msg || ''); if (left) forget(); }, []);

  return (
    <View style={styles.fill}>
      <StatusBar hidden={!!room} barStyle="light-content" />
      {room ? <Game key={room} code={room} name={name} onRoom={inRoom} onHome={home} /> : (
        <SafeAreaView style={styles.fill}>
          <KeyboardAvoidingView style={styles.fill} behavior="padding">
            <ScrollView contentContainerStyle={styles.home} keyboardShouldPersistTaps="handled" bounces={false}>
              <View style={styles.col}>
                <Image source={require('./assets/couch.png')} style={styles.couch} accessible={false} />
                <Text style={styles.title} accessibilityRole="header">COUCH <Text style={styles.gold}>COMMOTION</Text></Text>
                <Text style={styles.lead}>Your phone is the controller. The game is on the TV.</Text>
                {!!last && <Pressable testID="rejoin" accessibilityRole="button" style={({ pressed }) => [styles.btn, styles.rejoin, pressed && styles.down]} onPress={() => join(last, name)}><Text style={styles.btnText}>Back to room {last}</Text></Pressable>}
                <Text style={styles.label}>Your name</Text>
                <TextInput testID="name" ref={nameBox} style={styles.input} value={name} onChangeText={setName} maxLength={12} placeholder="What should the TV call you?" placeholderTextColor="#9A94CF" autoCorrect={false} autoCapitalize="words" textContentType="nickname" returnKeyType="done" onSubmitEditing={() => code.length === 4 && join(code, name)} accessibilityLabel="Your name" />
                <Pressable testID="scan" accessibilityRole="button" style={({ pressed }) => [styles.btn, pressed && styles.down]} onPress={() => { Keyboard.dismiss(); setNote(''); setScanning(true); }}><Text style={styles.btnText}>Scan the code on the TV</Text></Pressable>
                <Text style={styles.label}>Or type the four letters</Text>
                <View style={styles.row}>
                  <TextInput testID="code" style={[styles.input, styles.code]} value={code} onChangeText={t => { setCode(cleanCode(t)); setNote(''); }} maxLength={4} placeholder="ABCD" placeholderTextColor="#6E68AD" autoCorrect={false} autoCapitalize="characters" autoComplete="off" returnKeyType="join" onSubmitEditing={() => join(code, name)} accessibilityLabel="Room code from the TV" />
                  <Pressable testID="join" accessibilityRole="button" style={({ pressed }) => [styles.btn, styles.joinBtn, code.length !== 4 && styles.dim, pressed && styles.down]} onPress={() => join(code, name)}><Text style={styles.btnText}>Join</Text></Pressable>
                </View>
                {!!note && <Text style={styles.note} accessibilityLiveRegion="polite">{note}</Text>}
                <Text style={styles.small}>No code yet? The host opens Couch Commotion on a TV or computer, and the code appears there.</Text>
                <Pressable accessibilityRole="link" hitSlop={12} onPress={() => Linking.openURL(PRIVACY).catch(() => {})}><Text style={styles.link}>Privacy</Text></Pressable>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      )}
      <Scanner visible={scanning} onClose={() => setScanning(false)} onRoom={c => { setScanning(false); join(c, name); }} />
    </View>
  );
}

// The phone's half of the game.
function Game({ code, name, onRoom, onHome }) {
  const web = useRef(null);
  const [life, setLife] = useState(0);     // bumping this throws away the web view and makes a fresh one
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const at = useRef(code);                 // the TV can move everyone to a new room
  const dead = useRef(false), pong = useRef(0);
  const [uri, setUri] = useState(roomUrl(code));
  const revive = useCallback(() => { dead.current = false; setFailed(false); setReady(false); setUri(roomUrl(at.current)); setLife(n => n + 1); }, []);
  // iOS may end the page while the app is in the background, which leaves an empty screen. Rebuild it when iOS says so,
  // and on every real return check that the page still answers. The page then takes the player back to their seat.
  useEffect(() => {
    let wait, away = false;
    const sub = AppState.addEventListener('change', s => {
      clearTimeout(wait);
      if (s === 'background') away = true;
      if (s !== 'active') return;
      if (dead.current) { away = false; return revive(); }
      if (!away) return;   // a pulled-down Control Center or a permission question is not a real absence
      away = false;
      const asked = Date.now();
      web.current?.injectJavaScript("try{window.ReactNativeWebView.postMessage('{\"t\":\"pong\"}')}catch(e){};true;");
      wait = setTimeout(() => { if (pong.current < asked) revive(); }, 3000);
    });
    return () => { clearTimeout(wait); sub.remove(); };
  }, [revive]);
  const onMessage = e => {
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m?.t === 'pong') pong.current = Date.now();
    else if (m?.t === 'buzz') buzz(m.p);
    else if (m?.t === 'room' && /^[A-Z]{4}$/.test(m.code || '')) { at.current = m.code; onRoom(m.code, typeof m.name === 'string' ? m.name.slice(0, 24) : ''); }
    else if (m?.t === 'home') onHome(typeof m.note === 'string' ? m.note.slice(0, 160) : '', !!m.left);
  };
  return (
    <View style={styles.fill}>
      <WebView
        key={life}
        ref={web}
        source={{ uri }}
        style={styles.fill}
        // js/play.js reads this instead of showing its own join form (search it for ccApp).
        injectedJavaScriptBeforeContentLoaded={`window.ccApp=${JSON.stringify({ controller: 1, name }).replace(/</g, '\\u003c')};true;`}
        originWhitelist={['*']}                     // every address goes through onShouldStartLoadWithRequest below
        onShouldStartLoadWithRequest={req => {
          const w = where(req.url, req.isTopFrame !== false);
          if (w === 'out') Linking.openURL(req.url).catch(() => {});
          return w === 'in';
        }}
        limitsNavigationsToAppBoundDomains          // app.json WKAppBoundDomains: also lets the page keep art and sounds between nights
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        bounces={false}
        overScrollMode="never"
        pullToRefreshEnabled={false}
        contentInsetAdjustmentBehavior="never"      // the page handles the notch and home bar itself
        automaticallyAdjustContentInsets={false}
        setSupportMultipleWindows={false}
        applicationNameForUserAgent="CouchCommotionApp/3 PartyNightPhone"
        onMessage={onMessage}
        onError={() => setFailed(true)}
        onHttpError={e => { if (e.nativeEvent.statusCode >= 500) setFailed(true); }}
        onLoad={() => { setFailed(false); setReady(true); }}
        onContentProcessDidTerminate={() => { dead.current = true; if (AppState.currentState === 'active') revive(); }}
      />
      {!ready && !failed && <View style={styles.cover} pointerEvents="none"><ActivityIndicator size="large" color="#FFC83D" /><Text style={styles.lead}>Joining {code}…</Text></View>}
      {failed && (
        <View style={styles.cover}>
          <Text style={styles.big}>Couch Commotion can't reach the internet.</Text>
          <Text style={styles.lead}>Check your Wi-Fi or mobile data, then try again.</Text>
          <Pressable accessibilityRole="button" style={styles.btn} onPress={revive}><Text style={styles.btnText}>Try again</Text></Pressable>
          <Pressable accessibilityRole="button" hitSlop={12} onPress={() => onHome('')}><Text style={styles.link}>Back to the start</Text></Pressable>
        </View>
      )}
    </View>
  );
}

function Scanner({ visible, onClose, onRoom }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [note, setNote] = useState('');
  const [zoom, setZoom] = useState(0);
  const pinch = useRef(null), done = useRef(false);
  useEffect(() => {
    if (!visible) return;
    done.current = false; pinch.current = null; setNote(''); setZoom(0);
    if (!permission?.granted) requestPermission().catch(() => {});
  }, [visible]);
  // Pinch to zoom, for a TV across the room.
  const gap = t => Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);
  const onPinchMove = e => {
    const t = e.nativeEvent.touches;
    if (t.length < 2) { pinch.current = null; return; }
    if (!pinch.current) { pinch.current = { dist: gap(t), zoom }; return; }
    setZoom(Math.min(MAX_ZOOM, Math.max(0, pinch.current.zoom + (gap(t) - pinch.current.dist) / 600)));
  };
  const onScanned = ({ data }) => {
    if (done.current) return;
    const c = roomIn(data);
    if (!c) return setNote(isOurs(data) ? 'That code isn\'t for joining. Scan the one under "Join on your phone".' : 'That isn\'t a Couch Commotion code. Point at the code on the TV.');
    done.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onRoom(c);
  };
  const ok = !!permission?.granted, refused = !!permission && !ok && !permission.canAskAgain;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.scan}>
        {ok && <CameraView style={StyleSheet.absoluteFill} facing="back" zoom={zoom} barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={onScanned} />}
        <View style={StyleSheet.absoluteFill}
          onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
          onResponderMove={onPinchMove} onResponderRelease={() => { pinch.current = null; }} onResponderTerminate={() => { pinch.current = null; }} />
        <View style={styles.scanTop}>
          <Text style={styles.big}>{refused ? 'Camera access is off' : 'Point at the code on the TV'}</Text>
          <Text style={styles.lead}>{refused ? 'Turn it on in Settings, or type the four letters shown on the TV.' : 'Too far away? Pinch to zoom.'}</Text>
          {!!note && <Text style={styles.note}>{note}</Text>}
        </View>
        <View style={styles.scanLow}>
          {ok && <View style={styles.row}>{ZOOM_STEPS.map(([label, z]) => (
            <Pressable key={label} accessibilityRole="button" accessibilityLabel={`Zoom ${label}`} onPress={() => setZoom(z)} style={[styles.chip, Math.abs(zoom - z) < 0.03 && styles.chipOn]}><Text style={styles.chipText}>{label}</Text></Pressable>
          ))}</View>}
          {refused && <Pressable accessibilityRole="button" style={styles.btn} onPress={() => Linking.openSettings().catch(() => {})}><Text style={styles.btnText}>Open Settings</Text></Pressable>}
          <Pressable accessibilityRole="button" style={[styles.btn, styles.plain]} onPress={onClose}><Text style={[styles.btnText, styles.plainText]}>Type the code instead</Text></Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#14123A' },
  home: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  col: { width: '100%', maxWidth: 440, gap: 10 },
  couch: { width: 150, height: 95, resizeMode: 'contain', alignSelf: 'center' },
  title: { color: '#FFF4E0', fontSize: 34, fontWeight: '900', textAlign: 'center' },
  gold: { color: '#FFC83D' },
  lead: { color: '#D9D4F5', fontSize: 16, textAlign: 'center' },
  label: { color: '#D9D4F5', fontSize: 15, fontWeight: '600', marginTop: 8 },
  input: { backgroundColor: '#221F55', borderColor: '#5A54A8', borderWidth: 2, borderRadius: 16, color: '#FFF4E0', fontSize: 18, minHeight: 54, paddingHorizontal: 16 },
  code: { flex: 1, fontSize: 26, fontWeight: '800', letterSpacing: 8, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  btn: { backgroundColor: '#FF5A4E', paddingVertical: 14, paddingHorizontal: 26, borderRadius: 16, minHeight: 54, justifyContent: 'center' },
  joinBtn: { minWidth: 110 },
  rejoin: { backgroundColor: '#FFC83D', marginTop: 8 },
  dim: { opacity: 0.55 },
  down: { opacity: 0.8 },
  btnText: { color: '#2A0906', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  plain: { backgroundColor: '#14123AE6' },
  plainText: { color: '#FFF4E0' },
  note: { color: '#FFC83D', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  small: { color: '#B9B3E6', fontSize: 14, textAlign: 'center', marginTop: 8 },
  link: { color: '#D9D4F5', fontSize: 15, textDecorationLine: 'underline', textAlign: 'center', padding: 8 },
  big: { color: '#FFF4E0', fontSize: 24, fontWeight: '800', textAlign: 'center' },
  cover: { ...StyleSheet.absoluteFillObject, backgroundColor: '#14123A', alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14 },
  scan: { flex: 1, backgroundColor: '#000', justifyContent: 'space-between', paddingTop: 70, paddingBottom: 50, paddingHorizontal: 20 },
  scanTop: { width: '100%', maxWidth: 440, alignSelf: 'center', backgroundColor: '#14123AD9', borderRadius: 16, padding: 16, gap: 6 },
  scanLow: { gap: 16, alignItems: 'center' },
  chip: { backgroundColor: '#14123AD9', borderRadius: 22, minWidth: 48, minHeight: 44, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: '#FFF4E0' },
  chipText: { color: '#FF5A4E', fontSize: 16, fontWeight: '800' },
});
