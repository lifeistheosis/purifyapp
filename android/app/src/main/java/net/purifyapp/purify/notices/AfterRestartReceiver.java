package net.purifyapp.purify.notices;

import android.content.Context;
import android.content.Intent;

import com.capacitorjs.plugins.localnotifications.LocalNotification;
import com.capacitorjs.plugins.localnotifications.LocalNotificationRestoreReceiver;
import com.capacitorjs.plugins.localnotifications.LocalNotificationSchedule;
import com.capacitorjs.plugins.localnotifications.NotificationStorage;

import java.util.Date;

/**
 * Feasts and fasts after the phone was off (N55, lib/push/churchDays.ts).
 *
 * Android drops every alarm when it restarts, and the plugin's own receiver
 * lays them again. But it also says, fifteen seconds after the start, each
 * one whose hour passed in the meantime, however long ago: a phone that lay
 * in a drawer from September to January would wake with ten feasts at once,
 * each "on Wednesday". So what is more than four hours past is taken out
 * first, and the plugin does the rest. Four, so that a phone turned on late
 * says nothing after ten at night either.
 *
 * It stands in the manifest in the plugin's place, which is removed there.
 */
public class AfterRestartReceiver extends LocalNotificationRestoreReceiver {

    private static final long STILL_TOLD_MS = 4 * 60 * 60 * 1000L;

    @Override
    public void onReceive(Context context, Intent intent) {
        NotificationStorage laid = new NotificationStorage(context);
        long since = System.currentTimeMillis() - STILL_TOLD_MS;
        for (String id : laid.getSavedNotificationIds()) {
            LocalNotification notice = laid.getSavedNotification(id);
            LocalNotificationSchedule when = notice == null ? null : notice.getSchedule();
            Date at = when == null ? null : when.getAt();
            if (at != null && at.getTime() < since) laid.deleteNotification(id);
        }
        super.onReceive(context, intent);
    }
}
