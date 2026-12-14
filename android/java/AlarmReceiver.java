package com.sirbigsad.orbittodo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONObject;

/** A reminder's time has come: show it. A can't-miss reminder is set to buzz again; any other is finished with. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        String id = i.getStringExtra("id");
        if (id == null) return;
        JSONObject r = Store.rem(c, id);
        if (r == null) return;
        Alarms.show(c, r);
        if (r.optBoolean("nag")) Store.moveRem(c, id, Alarms.nextNag(r));
        else Store.markFired(c, id);
        Alarms.schedule(c);
    }
}
