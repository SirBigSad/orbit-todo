package com.sirbigsad.orbittodo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** The phone restarted, the app updated or the clock changed: set the reminders again and redraw the widget. */
public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        Alarms.schedule(c);
        TodoWidget.refresh(c);
        Geo.sync(c);
    }
}
