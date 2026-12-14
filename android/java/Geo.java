package com.sirbigsad.orbittodo;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import com.google.android.gms.location.Geofence;
import com.google.android.gms.location.GeofencingClient;
import com.google.android.gms.location.GeofencingRequest;
import com.google.android.gms.location.LocationServices;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/** Reminders by place: asks the phone to tell the app when you arrive somewhere a task is waiting. */
final class Geo {
    private Geo() { }

    private static PendingIntent intent(Context c) {
        Intent i = new Intent(c, GeoReceiver.class).setAction(Alarms.PKG + ".GEO");
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        return PendingIntent.getBroadcast(c, 1, i, flags);
    }

    static boolean fine(Context c) {
        return c.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    /** Arriving somewhere is noticed while the app is closed, so location has to be allowed all the time. */
    static boolean allowed(Context c) {
        return fine(c) && (Build.VERSION.SDK_INT < 29
                || c.checkSelfPermission(Manifest.permission.ACCESS_BACKGROUND_LOCATION) == PackageManager.PERMISSION_GRANTED);
    }

    /** Clears the places set last time and sets them again from the current list of tasks that have a place. */
    @SuppressLint("MissingPermission")
    static void sync(Context c) {
        try {
            final Context app = c.getApplicationContext();
            final GeofencingClient gc = LocationServices.getGeofencingClient(app);
            final List<Geofence> list = new ArrayList<>();
            JSONArray geo = Store.sync(app).optJSONArray("geo");
            if (geo != null && allowed(app)) {
                for (int i = 0; i < geo.length() && i < 90; i++) {
                    JSONObject g = geo.optJSONObject(i);
                    if (g == null || g.optString("id").isEmpty() || !g.has("lat") || !g.has("lng")) continue;
                    list.add(new Geofence.Builder().setRequestId(g.optString("id"))
                            .setCircularRegion(g.optDouble("lat"), g.optDouble("lng"), 150f)
                            .setExpirationDuration(Geofence.NEVER_EXPIRE)
                            .setTransitionTypes(Geofence.GEOFENCE_TRANSITION_ENTER).build());
                }
            }
            gc.removeGeofences(intent(app)).addOnCompleteListener(done -> {
                if (list.isEmpty()) return;
                try {
                    GeofencingRequest req = new GeofencingRequest.Builder().setInitialTrigger(0).addGeofences(list).build();
                    gc.addGeofences(req, intent(app));
                } catch (Throwable ignored) { }
            });
        } catch (Throwable ignored) { }
    }
}
