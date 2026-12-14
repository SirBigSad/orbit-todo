package com.sirbigsad.orbittodo;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;
import java.util.HashSet;
import java.util.Set;

/** Reminders: sets the phone's alarms from the list the screens handed over, and shows each reminder when its time comes. */
final class Alarms {
    private Alarms() { }

    static final String PKG = "com.sirbigsad.orbittodo";
    private static final int FLAGS = PendingIntent.FLAG_IMMUTABLE;

    private static PendingIntent alarm(Context c, String id, int flags) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(PKG + ".REMIND")
                .setData(Uri.parse("orbit://rem/" + Uri.encode(id))).putExtra("id", id);
        return PendingIntent.getBroadcast(c, 0, i, flags | FLAGS);
    }

    /** Clears the alarms set last time and sets them again from the current list. */
    static synchronized void schedule(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (am == null) return;
        SharedPreferences p = Store.prefs(c);
        for (String id : p.getStringSet("alarms", new HashSet<String>())) {
            PendingIntent old = alarm(c, id, PendingIntent.FLAG_NO_CREATE);
            if (old != null) { am.cancel(old); old.cancel(); }
        }
        Set<String> set = new HashSet<>();
        JSONArray rem = Store.sync(c).optJSONArray("rem");
        long now = System.currentTimeMillis();
        if (rem != null) {
            for (int k = 0; k < rem.length() && k < 80; k++) {
                JSONObject r = rem.optJSONObject(k);
                if (r == null || r.optString("id").isEmpty() || r.optBoolean("fired")) continue;
                String id = r.optString("id");
                long at = Math.max(r.optLong("at"), now + 1500);
                PendingIntent pi = alarm(c, id, PendingIntent.FLAG_UPDATE_CURRENT);
                boolean exact = false;
                try {
                    if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) {
                        am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                        exact = true;
                    }
                } catch (SecurityException ignored) { }
                if (!exact) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                set.add(id);
            }
        }
        p.edit().putStringSet("alarms", set).apply();
    }

    /** When a can't-miss reminder should buzz next: after "every" minutes, but not through the night. */
    static long nextNag(JSONObject r) {
        long next = System.currentTimeMillis() + Math.max(1, r.optInt("every", 5)) * 60000L;
        int quiet = 22 * 60;
        try {
            String[] q = r.optString("quiet", "22:00").split(":");
            quiet = Integer.parseInt(q[0]) * 60 + Integer.parseInt(q[1]);
        } catch (Exception ignored) { }
        Calendar cal = Calendar.getInstance();
        cal.setTimeInMillis(next);
        int mins = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE);
        int wake = 7 * 60;
        if (quiet > wake && (mins >= quiet || mins < wake)) {
            if (mins >= quiet) cal.add(Calendar.DAY_OF_YEAR, 1);
            cal.set(Calendar.HOUR_OF_DAY, 7);
            cal.set(Calendar.MINUTE, 0);
            cal.set(Calendar.SECOND, 0);
            next = cal.getTimeInMillis();
        }
        return next;
    }

    private static void channels(NotificationManager nm) {
        NotificationChannel a = new NotificationChannel("remind", "Reminders", NotificationManager.IMPORTANCE_HIGH);
        a.setDescription("A task's reminder, once");
        a.enableVibration(true);
        NotificationChannel b = new NotificationChannel("nag", "Can't-miss reminders", NotificationManager.IMPORTANCE_HIGH);
        b.setDescription("Keeps buzzing every few minutes until you act");
        b.enableVibration(true);
        b.setVibrationPattern(new long[] { 0, 350, 180, 350, 180, 600 });
        // Plays as an alarm, so it is heard even when the phone is on silent.
        NotificationChannel l = new NotificationChannel("nagloud", "Can't-miss, with sound on silent", NotificationManager.IMPORTANCE_HIGH);
        l.setDescription("Keeps buzzing, and plays the alarm sound even on silent");
        l.enableVibration(true);
        l.setVibrationPattern(new long[] { 0, 350, 180, 350, 180, 600 });
        l.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        nm.createNotificationChannel(a);
        nm.createNotificationChannel(b);
        nm.createNotificationChannel(l);
    }

    private static Notification.Action action(Context c, String id, String what, String label) {
        Intent i = new Intent(c, ActionReceiver.class).setAction(PKG + ".ACT")
                .setData(Uri.parse("orbit://act/" + what + "/" + Uri.encode(id))).putExtra("id", id).putExtra("act", what);
        PendingIntent p = PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | FLAGS);
        return new Notification.Action.Builder((Icon) null, label, p).build();
    }

    static PendingIntent openTask(Context c, String id, boolean nag) {
        Intent open = new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW)
                .setData(Uri.parse("orbit://task/" + Uri.encode(id)))
                .putExtra("open", "{\"task\":" + JSONObject.quote(id) + ",\"nag\":" + nag + "}")
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | FLAGS);
    }

    /** Shows one reminder, with Done, +1 hour and Tomorrow buttons. */
    static void show(Context c, JSONObject r) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        channels(nm);
        String id = r.optString("id"), sub = r.optString("sub");
        boolean nag = r.optBoolean("nag");
        Notification.Builder b = new Notification.Builder(c, nag ? (r.optBoolean("loud") ? "nagloud" : "nag") : "remind")
                .setSmallIcon(R.drawable.ic_notify)
                .setContentTitle(r.optString("title"))
                .setContentText(nag ? "Can't-miss · " + sub : sub)
                .setColor(Store.colors(c)[4])
                .setAutoCancel(true)
                .setShowWhen(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(openTask(c, id, nag))
                .addAction(action(c, id, "done", "Done"))
                .addAction(action(c, id, "snooze", "+1 hour"))
                .addAction(action(c, id, "tomorrow", "Tomorrow"));
        try { nm.notify(id.hashCode(), b.build()); } catch (Exception ignored) { }
    }

    static void clear(Context c, String id) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm != null) nm.cancel(id.hashCode());
    }
}
