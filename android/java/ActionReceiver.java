package com.sirbigsad.orbittodo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * A button on a reminder, or a circle on the widget: Done, +1 hour or Tomorrow.
 * The change is noted for the app to apply to the task the next time it opens (or right away if it is open),
 * and the reminders and the widget are put right straight away.
 */
public class ActionReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        String id = i.getStringExtra("id"), act = i.getStringExtra("act");
        if (id == null || act == null) return;
        long at = 0;
        Alarms.clear(c, id);
        if ("done".equals(act)) {
            Store.afterDone(c, id);
        } else if ("snooze".equals(act)) {
            at = System.currentTimeMillis() + 3600000L;
            Store.moveRem(c, id, at);
        } else if ("tomorrow".equals(act)) {
            Store.afterTomorrow(c, id);
        } else return;
        Store.pushAction(c, id, act, at);
        Alarms.schedule(c);
        TodoWidget.refresh(c);
        MainActivity.poke();
    }
}
