// Couch Commotion for iPhone and iPad.
// The game itself lives on couchcommotion.com, so game updates reach the app without a new App Store version.
// What the app adds over the browser: the whole screen (no browser bars), vibration (web pages on iOS cannot
// vibrate), sound even with the ringer switch off, a camera button to scan the code on the TV, and a screen that
// stays awake while a game is on.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, Modal, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { setAudioModeAsync } from 'expo-audio';
import { CameraView, useCameraPermissions } from 'expo-camera';

const HOSTS = ['couchcommotion.com', 'www.couchcommotion.com'];
const START = 'https://couchcommotion.com/start.html?app=ios';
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

export default function App() {
  useKeepAwake();                       // a game stalls if the hosting phone goes to sleep
  const web = useRef(null);
  const [uri, setUri] = useState(START);
  const [scanning, setScanning] = useState(false);
  const [scanNote, setScanNote] = useState('');
  const [failed, setFailed] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const scanned = useRef(false);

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

  const startScan = async () => {
    scanned.current = false; setScanNote('');
    const ok = permission?.granted || (await requestPermission()).granted;
    if (!ok) setScanNote('Camera access is off. You can still type the four letters shown on the TV.');
    setScanning(true);
  };
  const onMessage = e => {
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m?.t === 'buzz') buzz(m.p);
    else if (m?.t === 'scan') startScan();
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
        applicationNameForUserAgent="CouchCommotionApp/1 PartyNightPhone"
        onMessage={onMessage}
        onError={() => setFailed(true)}
        onLoad={() => setFailed(false)}
        // our own pages stay in the app; anything else opens in the browser
        onShouldStartLoadWithRequest={req => { if (ours(req.url) || req.url.startsWith('about:')) return true; Linking.openURL(req.url).catch(() => {}); return false; }}
      />
      {failed && (
        <View style={styles.cover}>
          <Text style={styles.big}>Couch Commotion can't reach the internet.</Text>
          <Text style={styles.small}>Check your Wi-Fi or mobile data, then try again.</Text>
          <Pressable style={styles.btn} onPress={() => { setFailed(false); web.current?.reload(); }}><Text style={styles.btnText}>Try again</Text></Pressable>
        </View>
      )}
      <Modal visible={scanning} animationType="slide" onRequestClose={() => setScanning(false)}>
        <View style={styles.scan}>
          {permission?.granted && <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={onScanned} />}
          <View style={styles.scanTop}><Text style={styles.big}>Point at the code on the TV</Text>{!!scanNote && <Text style={styles.small}>{scanNote}</Text>}</View>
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
});
