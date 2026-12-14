package com.sirbigsad.orbittodo;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * What the phone side keeps: the app's own data file, the last list of reminders and widget tasks the screens
 * handed over ("sync"), and what was done from a reminder or the widget while the app was closed ("actions").
 */
final class Store {
    private Store() { }

    static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences("orbit", Context.MODE_PRIVATE);
    }

    // ---------- the app's data ----------

    static String read(InputStream in) throws IOException {
        try (InputStream i = in; ByteArrayOutputStream o = new ByteArrayOutputStream()) {
            byte[] b = new byte[16384];
            int n;
            while ((n = i.read(b)) > 0) o.write(b, 0, n);
            return new String(o.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    static synchronized String loadData(Context c) {
        File f = new File(c.getFilesDir(), "data.json");
        if (!f.exists()) f = new File(c.getFilesDir(), "data.bak");
        if (!f.exists()) return "";
        try { return read(new FileInputStream(f)); } catch (Exception e) { return ""; }
    }

    /** Writes to a spare file first, so a crash mid-save can't damage the real one. Keeps one copy from the day before. */
    static synchronized void saveData(Context c, String s) {
        File dir = c.getFilesDir();
        File f = new File(dir, "data.json"), tmp = new File(dir, "data.tmp"), bak = new File(dir, "data.bak");
        try {
            try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(s.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); }
            if (f.exists() && (!bak.exists() || System.currentTimeMillis() - bak.lastModified() > 86400000L)) {
                try (FileInputStream i = new FileInputStream(f); FileOutputStream o = new FileOutputStream(bak)) {
                    byte[] b = new byte[16384];
                    int n;
                    while ((n = i.read(b)) > 0) o.write(b, 0, n);
                }
            }
            if (!tmp.renameTo(f)) { try (FileOutputStream o = new FileOutputStream(f)) { o.write(s.getBytes(StandardCharsets.UTF_8)); } }
        } catch (Exception ignored) { }
    }

    // ---------- reminders and widget tasks ----------

    static synchronized JSONObject sync(Context c) {
        try { return new JSONObject(prefs(c).getString("sync", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    static synchronized void setSync(Context c, JSONObject o) {
        prefs(c).edit().putString("sync", o.toString()).commit();
    }

    static String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }

    private static int find(JSONArray a, String id) {
        if (a == null) return -1;
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o != null && id.equals(o.optString("id"))) return i;
        }
        return -1;
    }

    static JSONObject rem(Context c, String id) {
        JSONArray a = sync(c).optJSONArray("rem");
        int i = find(a, id);
        return i < 0 ? null : a.optJSONObject(i);
    }

    /** A reminder that has buzzed. It is kept, marked, so "+1 hour" and "Tomorrow" can still move it. */
    static synchronized void markFired(Context c, String id) {
        try {
            JSONObject s = sync(c);
            JSONArray a = s.optJSONArray("rem");
            int i = find(a, id);
            if (i < 0) return;
            a.getJSONObject(i).put("fired", true);
            setSync(c, s);
        } catch (Exception ignored) { }
    }

    static synchronized void moveRem(Context c, String id, long at) {
        try {
            JSONObject s = sync(c);
            JSONArray a = s.optJSONArray("rem");
            int i = find(a, id);
            if (i < 0) return;
            JSONObject r = a.getJSONObject(i);
            r.put("at", at);
            r.remove("fired");
            setSync(c, s);
        } catch (Exception ignored) { }
    }

    /** Done from a reminder or the widget: no more buzzing, off the widget, one more done today. */
    static synchronized void afterDone(Context c, String id) {
        try {
            JSONObject s = sync(c);
            JSONArray a = s.optJSONArray("rem"), w = s.optJSONArray("w");
            int i = find(a, id);
            if (i >= 0) a.remove(i);
            i = find(w, id);
            if (i >= 0) w.remove(i);
            if (!id.startsWith("h:")) { // a habit's reminder is not one of today's tasks
                JSONObject d = s.optJSONObject("done");
                String t = today();
                int n = d != null && t.equals(d.optString("d")) ? d.optInt("n") : 0;
                s.put("done", new JSONObject().put("d", t).put("n", n + 1));
            }
            setSync(c, s);
        } catch (Exception ignored) { }
    }

    /** Pushed to tomorrow from a reminder: the reminder moves a day, and so does the widget's line. */
    static synchronized void afterTomorrow(Context c, String id) {
        try {
            JSONObject s = sync(c);
            JSONArray a = s.optJSONArray("rem"), w = s.optJSONArray("w");
            int i = find(a, id);
            if (i >= 0) {
                JSONObject r = a.getJSONObject(i);
                long at = r.optLong("at"), due = r.optLong("due"), now = System.currentTimeMillis();
                do { at += 86400000L; due += 86400000L; } while (at <= now);
                r.put("at", at).put("due", due);
                r.remove("fired");
            }
            i = find(w, id);
            if (i >= 0) {
                Calendar cal = Calendar.getInstance();
                cal.add(Calendar.DAY_OF_YEAR, 1);
                String tom = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.getTime());
                JSONObject t = w.getJSONObject(i);
                if (t.optString("d").compareTo(tom) < 0) t.put("d", tom);
            }
            setSync(c, s);
        } catch (Exception ignored) { }
    }

    // ---------- done while the app was closed ----------

    static synchronized void pushAction(Context c, String id, String act, long at) {
        try {
            JSONArray a = new JSONArray(prefs(c).getString("actions", "[]"));
            a.put(new JSONObject().put("id", id).put("act", act).put("at", at));
            prefs(c).edit().putString("actions", a.toString()).commit();
        } catch (Exception ignored) { }
    }

    static synchronized String takeActions(Context c) {
        String s = prefs(c).getString("actions", "[]");
        if (!"[]".equals(s)) prefs(c).edit().putString("actions", "[]").commit();
        return s;
    }

    // ---------- this month's colors ----------

    /** bg, chip, chipb, dock, acc, on, soft, muted for the month showing in the app. December's if nothing is known yet. */
    static int[] colors(Context c) {
        int[] out = { 0xFF08140F, 0xFF16211C, 0xFF2D3733, 0xFF1D2823, 0xFFFF5A5F, 0xFF24050A, 0xFFBDB1C1, 0xFF998D9E };
        try {
            JSONObject s = sync(c), th = s.optJSONObject("theme");
            JSONArray pal = s.optJSONArray("pal");
            if (pal == null) return out;
            int m = Calendar.getInstance().get(Calendar.MONTH);
            if (th != null && !th.optBoolean("auto", true) && th.optInt("month") >= 1 && th.optInt("month") <= 12) m = th.optInt("month") - 1;
            JSONArray row = pal.optJSONArray(m);
            if (row == null) return out;
            for (int i = 0; i < out.length && i < row.length(); i++) out[i] = Color.parseColor(row.getString(i));
        } catch (Exception ignored) { }
        return out;
    }
}
