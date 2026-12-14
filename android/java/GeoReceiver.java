package com.sirbigsad.orbittodo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import com.google.android.gms.location.Geofence;
import com.google.android.gms.location.GeofencingEvent;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.List;

/** You arrived at a place that a task is waiting for: show its reminder. */
public class GeoReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        try {
            GeofencingEvent ev = GeofencingEvent.fromIntent(i);
            if (ev == null || ev.hasError() || ev.getGeofenceTransition() != Geofence.GEOFENCE_TRANSITION_ENTER) return;
            List<Geofence> hit = ev.getTriggeringGeofences();
            JSONArray geo = Store.sync(c).optJSONArray("geo");
            if (hit == null || geo == null) return;
            for (Geofence g : hit) {
                for (int k = 0; k < geo.length(); k++) {
                    JSONObject o = geo.optJSONObject(k);
                    if (o == null || !g.getRequestId().equals(o.optString("id"))) continue;
                    Alarms.show(c, new JSONObject().put("id", o.optString("id")).put("title", o.optString("title"))
                            .put("sub", "You're at " + o.optString("place")).put("nag", false));
                }
            }
        } catch (Throwable ignored) { }
    }
}
