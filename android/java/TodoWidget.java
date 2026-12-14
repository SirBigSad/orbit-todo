package com.sirbigsad.orbittodo;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/** The home screen widget: how many tasks are left today, the next three (tap a circle to finish one), and a + button. */
public class TodoWidget extends AppWidgetProvider {
    private static final int[] ROWS = { R.id.row1, R.id.row2, R.id.row3 };
    private static final int[] RINGS = { R.id.c1, R.id.c2, R.id.c3 };
    private static final int[] TITLES = { R.id.t1, R.id.t2, R.id.t3 };
    private static final int[] TIMES = { R.id.m1, R.id.m2, R.id.m3 };

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(c));
    }

    static void refresh(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, TodoWidget.class));
            RemoteViews v = ids.length > 0 ? build(c) : null;
            for (int id : ids) m.updateAppWidget(id, v);
        } catch (Exception ignored) { }
    }

    private static String clock(String hm) {
        try {
            String[] p = hm.split(":");
            int h = Integer.parseInt(p[0]);
            return (h % 12 == 0 ? 12 : h % 12) + ":" + p[1] + (h < 12 ? " AM" : " PM");
        } catch (Exception e) { return ""; }
    }

    private static RemoteViews build(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        int[] col = Store.colors(c);
        int text = 0xFFF2F2F5, dock = col[3], acc = col[4], on = col[5], soft = col[6], muted = col[7];
        JSONObject s = Store.sync(c);
        String today = Store.today();

        List<JSONObject> left = new ArrayList<>();
        JSONArray w = s.optJSONArray("w");
        if (w != null) {
            for (int i = 0; i < w.length(); i++) {
                JSONObject t = w.optJSONObject(i);
                if (t != null && !t.optString("d").isEmpty() && t.optString("d").compareTo(today) <= 0) left.add(t);
            }
        }
        JSONObject d = s.optJSONObject("done");
        int done = d != null && today.equals(d.optString("d")) ? d.optInt("n") : 0;

        String next = "";
        for (JSONObject t : left) {
            if (!t.optString("tm").isEmpty() && today.equals(t.optString("d"))) { next = clock(t.optString("tm")); break; }
        }
        v.setInt(R.id.bg, "setColorFilter", dock);
        v.setInt(R.id.addbg, "setColorFilter", acc);
        v.setTextColor(R.id.addplus, on);
        v.setTextColor(R.id.title, text);
        v.setTextColor(R.id.sub, soft);
        v.setTextViewText(R.id.title, left.isEmpty() ? "All clear" : left.size() + " left today");
        v.setTextViewText(R.id.sub, left.isEmpty() ? (done > 0 ? done + " done today" : "Tap + to add a task")
                : !next.isEmpty() ? "Next at " + next : done > 0 ? done + " done today" : "Tap a circle to finish one");

        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent open = new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW).setData(Uri.parse("orbit://open"))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(c, 0, open, flags));
        Intent add = new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW).setData(Uri.parse("orbit://add"))
                .putExtra("open", "{\"add\":true}").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(R.id.add, PendingIntent.getActivity(c, 0, add, flags));

        for (int i = 0; i < ROWS.length; i++) {
            if (i >= left.size()) { v.setViewVisibility(ROWS[i], View.GONE); continue; }
            JSONObject t = left.get(i);
            String id = t.optString("id");
            boolean late = t.optString("d").compareTo(today) < 0;
            v.setViewVisibility(ROWS[i], View.VISIBLE);
            v.setInt(RINGS[i], "setColorFilter", t.optInt("p") == 1 ? acc : soft);
            v.setTextViewText(TITLES[i], t.optString("t"));
            v.setTextColor(TITLES[i], text);
            v.setTextViewText(TIMES[i], late ? "Overdue" : clock(t.optString("tm")));
            v.setTextColor(TIMES[i], late ? acc : muted);
            Intent done1 = new Intent(c, ActionReceiver.class).setAction(Alarms.PKG + ".ACT")
                    .setData(Uri.parse("orbit://act/done/" + Uri.encode(id))).putExtra("id", id).putExtra("act", "done");
            v.setOnClickPendingIntent(RINGS[i], PendingIntent.getBroadcast(c, 0, done1, flags));
            v.setOnClickPendingIntent(TITLES[i], Alarms.openTask(c, id, false));
        }
        return v;
    }
}
