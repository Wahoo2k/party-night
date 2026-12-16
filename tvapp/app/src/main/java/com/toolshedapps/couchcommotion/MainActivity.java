package com.toolshedapps.couchcommotion;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.UiModeManager;
import android.content.Context;
import android.content.pm.ActivityInfo;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.webkit.JavascriptInterface;
import com.google.mlkit.vision.barcode.common.Barcode;
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions;
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The whole app: one full-screen web view. On a TV it shows the shared screen; on a phone or tablet, the start
 * page ("join a game" or "use this device as the screen").
 * The remote's arrows and OK button reach the page as arrow keys and Enter, which the page already understands.
 * Back first asks the page whether it has somewhere to go back to; only a second Back at the top level leaves.
 * On a phone or tablet the app also does what the iPhone app does: vibration when the page asks, a "Scan the TV"
 * camera, and couchcommotion://join?code=ABCD links. The page reaches it through the same door the iPhone app
 * uses (window.ReactNativeWebView.postMessage), so the website needs no Android-only code.
 */
public class MainActivity extends Activity {
    private static final java.util.List<String> HOME = java.util.Arrays.asList("couchcommotion.com", "www.couchcommotion.com");
    private static final String TV_URL = "https://couchcommotion.com/tv.html?app=android";
    private static final String PHONE_URL = "https://couchcommotion.com/start.html?app=android-phone";
    private String startUrl = PHONE_URL;
    private WebView web;
    private long lastBack;
    private final Handler main = new Handler(Looper.getMainLooper());
    private boolean tv;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        tv = isTv();
        startUrl = tv ? TV_URL : PHONE_URL;
        setRequestedOrientation(tv ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);   // a party is not a reason to dim the TV
        // Test builds only (debuggable): let the Mac helper inspect and time the page on a real TV. Store builds are
        // not debuggable, so this never runs there.
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(11, 15, 44));
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(11, 15, 44));
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        root.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> { if (r - l != ol - or || b - t != ob - ot) main.post(this::fitScale); });
        setContentView(root);
        immersive();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                    // the room survives the app being closed and reopened
        s.setMediaPlaybackRequiresUserGesture(false);    // narration and music start without a click
        s.setUserAgentString(s.getUserAgentString() + " CouchCommotionTV/" + BuildConfig.VERSION_NAME + " PartyNightTV/" + BuildConfig.VERSION_NAME   // the second name is the one the website already looks for
                + (tv ? "" : " CouchCommotionPhone/" + BuildConfig.VERSION_NAME));   // phones and tablets: "Pixel 8, Android app" on the account page
        s.setSupportZoom(false);
        // The page is laid out at exactly the screen's width and never zoomed by the web view. (With the 'wide
        // viewport' and 'overview' modes on, the view re-zoomed the whole page whenever something reached past an edge.)
        s.setLoadWithOverviewMode(false);
        s.setUseWideViewPort(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100);
        // No extra hardware layer (2 Dec, smoothness pass): it made the web view draw every frame into an offscreen
        // copy of the whole screen first, then draw that copy again. The web view is already GPU-drawn by itself.
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOME.contains(u.getHost())) return false;                 // our own pages stay in the app
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) offline();
            }
        });
        if (!tv) web.addJavascriptInterface(new Door(), "ReactNativeWebView");   // TVs keep the plain page: no camera, no buzz
        else web.addJavascriptInterface(new Screen(), "CouchTV");             // TVs: only the drawing size (below)
        String link = joinLink(getIntent());
        if (link != null) web.loadUrl(link);
        else if (saved != null) web.restoreState(saved); else web.loadUrl(startUrl);
        web.requestFocus();
    }

    /** Messages from our own pages: {t:'buzz', p: ms or [on, off, on…]} and {t:'scan'}. */
    private class Door {
        @JavascriptInterface
        public void postMessage(String msg) {
            main.post(() -> {
                String at = web.getUrl();
                if (at == null || !HOME.contains(Uri.parse(at).getHost())) return;   // only our pages may ask
                try {
                    JSONObject m = new JSONObject(msg);
                    String t = m.optString("t");
                    if ("buzz".equals(t)) buzz(m.opt("p"));
                    else if ("scan".equals(t)) scan();
                } catch (Exception ignored) { }
            });
        }
    }

    /**
     * Drawing size on TVs (16 Dec, Tom: "buttery smooth" on the onn). Slow boxes are held back by how many pixels the
     * web view has to paint, so the page can ask for a smaller drawing that is stretched to fill the screen:
     * scale 1.5 on a 1920x1080 screen paints 1280x720 (2.25x fewer pixels), slightly softer text. The web view is laid
     * out at the small size and drawn into its own layer, which the TV scales up; the page zooms itself out to keep its
     * usual layout. Scale 1 is the normal full drawing.
     */
    private class Screen {
        @JavascriptInterface
        public String info() {
            return "{\"w\":" + rootW + ",\"h\":" + rootH + ",\"scale\":" + scale + ",\"v\":2}";
        }
        @JavascriptInterface
        public void renderScale(float f) {
            main.post(() -> {
                String at = web.getUrl();
                if (at == null || !HOME.contains(Uri.parse(at).getHost())) return;   // only our pages may ask
                float g = Float.isNaN(f) ? 1f : Math.max(1f, Math.min(3f, f));
                if (Math.abs(g - scale) < 0.01f) return;
                scale = g;
                fitScale();
            });
        }
    }
    private FrameLayout root;
    private float scale = 1f;
    private volatile int rootW, rootH;

    private void fitScale() {
        int W = root.getWidth(), H = root.getHeight();
        if (W <= 0 || H <= 0) return;
        rootW = W; rootH = H;
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) web.getLayoutParams();
        int w = scale > 1f ? Math.round(W / scale) : FrameLayout.LayoutParams.MATCH_PARENT;
        int h = scale > 1f ? Math.round(H / scale) : FrameLayout.LayoutParams.MATCH_PARENT;
        if (lp.width != w || lp.height != h) { lp.width = w; lp.height = h; web.setLayoutParams(lp); }
        web.setPivotX(0); web.setPivotY(0);
        web.setScaleX(scale > 1f ? (float) W / w : 1f);
        web.setScaleY(scale > 1f ? (float) H / h : 1f);
        web.setLayerType(scale > 1f ? View.LAYER_TYPE_HARDWARE : View.LAYER_TYPE_NONE, null);
        // The page keeps its usual layout size: at a reduced scale its viewport tag asks for the full width at a zoom
        // of 1/scale (renderScale in js/smooth.js), which the web view only honours with the wide viewport on.
        WebSettings s = web.getSettings();
        s.setUseWideViewPort(scale > 1f);
        s.setLoadWithOverviewMode(scale > 1f);
    }

    private void buzz(Object p) {
        Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
        if (v == null || !v.hasVibrator()) return;
        long[] wave;
        if (p instanceof JSONArray) {
            JSONArray a = (JSONArray) p;
            int n = Math.min(a.length(), 20);
            wave = new long[n + 1];
            for (int i = 0; i < n; i++) wave[i + 1] = Math.max(0, Math.min(2000, a.optLong(i)));   // starts with 0 ms off
        } else {
            long ms = p instanceof Number ? ((Number) p).longValue() : 120;
            wave = new long[] { 0, Math.max(1, Math.min(2000, ms)) };
        }
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(wave, -1));
        else v.vibrate(wave, -1);
    }

    /** Google's own code scanner: no camera permission for us, its own screen with zoom. Not on Fire tablets. */
    private void scan() {
        GmsBarcodeScannerOptions o = new GmsBarcodeScannerOptions.Builder()
                .setBarcodeFormats(Barcode.FORMAT_QR_CODE).enableAutoZoom().build();
        GmsBarcodeScanning.getClient(this, o).startScan()
                .addOnSuccessListener(b -> {
                    String raw = b.getRawValue();
                    Uri u = raw == null ? null : Uri.parse(raw);
                    if (u != null && "https".equals(u.getScheme()) && HOME.contains(u.getHost())) { buzz(40); web.loadUrl(raw); }
                    else Toast.makeText(this, R.string.not_ours, Toast.LENGTH_LONG).show();
                })
                .addOnFailureListener(e -> Toast.makeText(this, R.string.no_scanner, Toast.LENGTH_LONG).show());
    }

    /** couchcommotion://join?code=ABCD (and https://couchcommotion.com/... links) open straight into the room. */
    private String joinLink(Intent i) {
        Uri u = i == null ? null : i.getData();
        if (u == null) return null;
        if ("https".equals(u.getScheme()) && HOME.contains(u.getHost())) return u.toString();
        if ("couchcommotion".equals(u.getScheme()) && "join".equals(u.getHost())) {
            String code = u.getQueryParameter("code");
            if (code != null && code.matches("[A-Za-z]{4}")) return "https://couchcommotion.com/play.html?code=" + code.toUpperCase();
        }
        return null;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String link = joinLink(i);
        if (link != null) web.loadUrl(link);
    }

    /** A TV (Google TV, Android TV, Fire TV) rather than a phone or tablet. */
    private boolean isTv() {
        UiModeManager ui = (UiModeManager) getSystemService(Context.UI_MODE_SERVICE);
        PackageManager pm = getPackageManager();
        return (ui != null && ui.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION)
                || pm.hasSystemFeature(PackageManager.FEATURE_LEANBACK) || pm.hasSystemFeature("amazon.hardware.fire_tv");
    }

    /** No connection: say so plainly and keep trying, so the game appears by itself when the network is back. */
    private void offline() {
        String page = "<html><body style='margin:0;height:100vh;display:grid;place-items:center;background:#0b0f2c;color:#f3f1ff;font:28px sans-serif;text-align:center'>"
                + "<div><div style='font-size:64px'>📡</div><p><b>Couch Commotion can't reach the internet.</b></p><p style='opacity:.7'>Check the TV's connection. Trying again in a few seconds…</p></div></body></html>";
        web.loadDataWithBaseURL(null, page, "text/html", "utf-8", null);
        main.postDelayed(() -> web.loadUrl(startUrl), 6000);
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) immersive(); }

    @Override
    public boolean onKeyDown(int code, KeyEvent e) {
        if (code == KeyEvent.KEYCODE_BACK) {
            // The page answers true if it went back a screen (a game's join screen to the menu, settings to the menu).
            web.evaluateJavascript("(function(){try{return !!(window.partyBack&&window.partyBack())}catch(e){return false}})()", handled -> {
                if ("true".equals(handled)) return;
                long now = System.currentTimeMillis();
                if (now - lastBack < 2500) finish();
                else { lastBack = now; Toast.makeText(this, R.string.back_again, Toast.LENGTH_SHORT).show(); }
            });
            return true;
        }
        return super.onKeyDown(code, e);
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    // Another app in front (or the TV's home screen): silence the page first, then stop its timers, so no music or
    // narration keeps playing behind whatever the person switched to. Coming back undoes both.
    @Override protected void onPause() { web.evaluateJavascript("window.partyHush&&window.partyHush(true)", null); web.onPause(); web.pauseTimers(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.resumeTimers(); web.onResume(); web.evaluateJavascript("window.partyHush&&window.partyHush(false)", null); immersive(); }
    @Override protected void onDestroy() { main.removeCallbacksAndMessages(null); web.destroy(); super.onDestroy(); }
}
