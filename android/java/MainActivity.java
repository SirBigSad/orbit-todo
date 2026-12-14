package com.sirbigsad.orbittodo;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationAttributes;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;

/** The app's one screen: a WebView showing the Orbit screens (src/), which talk to the phone through "Native". */
public class MainActivity extends Activity {
    static final String ORIGIN = "https://orbit.todo";
    static final int BG = 0xFF08140F;
    private static final int REQ_NOTIF = 21, REQ_EXPORT = 22, REQ_IMPORT = 23;
    private static WeakReference<MainActivity> live = new WeakReference<>(null);

    private WebView web;
    private boolean ready;
    private String pendingOpen;
    private String exportText;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        int bg = Store.colors(this)[0];
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(bg);
        web = new WebView(this);
        web.setBackgroundColor(bg);
        web.setVerticalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(true);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (u.toString().startsWith(ORIGIN)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return serve(r.getUrl());
            }

            @Override public void onPageFinished(WebView v, String url) {
                ready = true;
                flushOpen();
            }
        });
        live = new WeakReference<>(this);
        pendingOpen = getIntent() == null ? null : getIntent().getStringExtra("open");
        web.loadUrl(ORIGIN + "/index.html");
        Alarms.schedule(this);
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        pendingOpen = i == null ? null : i.getStringExtra("open");
        flushOpen();
    }

    private void flushOpen() {
        if (!ready || pendingOpen == null) return;
        String o = pendingOpen;
        pendingOpen = null;
        js("window.App&&App.open(" + JSONObject.quote(o) + ")");
    }

    /** Something changed from a reminder or the widget while the app is showing. */
    static void poke() {
        MainActivity a = live.get();
        if (a != null && a.ready) a.js("window.App&&App.resume()");
    }

    // ---------- files for the WebView ----------

    private WebResourceResponse serve(Uri u) {
        if (!u.toString().startsWith(ORIGIN)) return null;
        String path = u.getPath() == null ? "/" : u.getPath();
        try {
            String name = path.equals("/") ? "index.html" : path.substring(1);
            if (name.contains("..")) throw new IllegalArgumentException();
            InputStream in = getAssets().open(name);
            String mime = name.endsWith(".js") ? "text/javascript" : name.endsWith(".css") ? "text/css"
                    : name.endsWith(".html") ? "text/html" : name.endsWith(".ttf") ? "font/ttf"
                    : MimeTypeMap.getSingleton().getMimeTypeFromExtension(MimeTypeMap.getFileExtensionFromUrl(name));
            return new WebResourceResponse(mime == null ? "application/octet-stream" : mime, "utf-8", in);
        } catch (Exception e) {
            WebResourceResponse res = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            res.setStatusCodeAndReasonPhrase(404, "Not found");
            return res;
        }
    }

    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    // ---------- what the screens can ask the phone to do ----------

    private class Bridge {
        @JavascriptInterface public String load() { return Store.loadData(MainActivity.this); }

        @JavascriptInterface public void save(String json) { Store.saveData(MainActivity.this, json); }

        /** The screens hand over the reminders and the widget's tasks whenever something changes. */
        @JavascriptInterface public void sync(String json) {
            try {
                Store.setSync(MainActivity.this, new JSONObject(json));
                Alarms.schedule(MainActivity.this);
                TodoWidget.refresh(MainActivity.this);
            } catch (Exception ignored) { }
        }

        @JavascriptInterface public String takeActions() { return Store.takeActions(MainActivity.this); }

        @JavascriptInterface public void haptic(String kind, String mode) { runOnUiThread(() -> vibrate(kind, mode)); }

        /** The status and navigation bars take the month's background color. */
        @JavascriptInterface public void bars(String hex) {
            runOnUiThread(() -> {
                try {
                    int c = Color.parseColor(hex);
                    getWindow().setStatusBarColor(c);
                    getWindow().setNavigationBarColor(c);
                    if (web != null) web.setBackgroundColor(c);
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface public boolean canNotify() { return notifAllowed(); }

        @JavascriptInterface public void askNotif() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                        && !Store.prefs(MainActivity.this).getBoolean("askedNotif", false)) {
                    Store.prefs(MainActivity.this).edit().putBoolean("askedNotif", true).apply();
                    requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, REQ_NOTIF);
                } else if (!notifAllowed()) {
                    try {
                        startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
                    } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface public void exportFile(String name, String text) {
            exportText = text;
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE, name);
            runOnUiThread(() -> { try { startActivityForResult(i, REQ_EXPORT); } catch (Exception e) { said("No app on this phone can save the file"); } });
        }

        @JavascriptInterface public void importFile() {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
            runOnUiThread(() -> { try { startActivityForResult(i, REQ_IMPORT); } catch (Exception e) { said("No app on this phone can open files"); } });
        }
    }

    private void said(String msg) { js("window.App&&App.said(" + JSONObject.quote(msg) + ")"); }

    private boolean notifAllowed() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        return nm != null && nm.areNotificationsEnabled();
    }

    @Override public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        super.onRequestPermissionsResult(req, perms, res);
        if (req == REQ_NOTIF) js("window.App&&App.notifResult(" + (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) + ")");
    }

    @Override protected void onActivityResult(int req, int result, Intent data) {
        super.onActivityResult(req, result, data);
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (req == REQ_EXPORT) {
            String text = exportText;
            exportText = null;
            if (u == null || text == null) return;
            try (OutputStream o = getContentResolver().openOutputStream(u)) {
                o.write(text.getBytes(StandardCharsets.UTF_8));
                said("Backup saved");
            } catch (Exception e) { said("Could not save the backup"); }
        } else if (req == REQ_IMPORT && u != null) {
            try {
                String text = Store.read(getContentResolver().openInputStream(u));
                if (text.length() > 20000000) throw new IllegalArgumentException();
                js("window.App&&App.imported(" + JSONObject.quote(text) + ")");
            } catch (Exception e) { said("Could not read that file"); }
        }
    }

    // ---------- vibration ----------

    private void vibrate(String kind, String mode) {
        boolean strong = "strong".equals(mode), success = "success".equals(kind);
        if (!strong && !success && web != null) {
            int c = "heavy".equals(kind) ? HapticFeedbackConstants.LONG_PRESS
                    : "click".equals(kind) ? HapticFeedbackConstants.VIRTUAL_KEY : HapticFeedbackConstants.KEYBOARD_TAP;
            if (web.performHapticFeedback(c, HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING)) return;
        }
        try {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            VibrationEffect ef;
            if (success) {
                ef = VibrationEffect.createWaveform(new long[] { 0, 18, 70, 26, 70, strong ? 70 : 44 }, -1);
            } else {
                long ms = "heavy".equals(kind) ? (strong ? 60 : 35) : "click".equals(kind) ? (strong ? 40 : 22) : (strong ? 26 : 12);
                int amp = strong && v.hasAmplitudeControl() ? 255 : VibrationEffect.DEFAULT_AMPLITUDE;
                ef = VibrationEffect.createOneShot(ms, amp);
            }
            if (Build.VERSION.SDK_INT >= 33) v.vibrate(ef, VibrationAttributes.createForUsage(VibrationAttributes.USAGE_TOUCH));
            else v.vibrate(ef);
        } catch (Exception ignored) { }
    }

    // ---------- coming and going ----------

    @Override protected void onResume() {
        super.onResume();
        if (ready) js("window.App&&App.resume()");
    }

    @Override public void onBackPressed() {
        if (web == null || !ready) { super.onBackPressed(); return; }
        web.evaluateJavascript("window.App?App.back():false", v -> {
            if (!"true".equals(v)) moveTaskToBack(true);
        });
    }

    @Override protected void onDestroy() {
        if (live.get() == this) live = new WeakReference<>(null);
        if (web != null) web.destroy();
        web = null;
        super.onDestroy();
    }
}
