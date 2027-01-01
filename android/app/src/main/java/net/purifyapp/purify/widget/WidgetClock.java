package net.purifyapp.purify.widget;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.SystemClock;

import java.util.Calendar;
import java.util.Locale;

/**
 * Today, as a widget sees it, and the one alarm that turns a widget over.
 *
 * <p>Today is YYYY-MM-DD in the DEVICE'S LOCAL time, matching what the app
 * shows. The table's keys are UTC dates, and that is the intended pairing:
 * lib/calendar/useToday.ts resolves the reader's own civil day on the device
 * and the lookups run in a UTC-noon frame, so local date to UTC key is the
 * same mapping the app makes. Stepping a civil date forward (the week's seven
 * days) is plain calendar counting, not the Church's reckoning, which the
 * table already holds.
 *
 * <p>updatePeriodMillis is 0 in every widget's info file. The system clamps
 * that setting to 30 minutes at best and wakes the app to honour it, which is
 * waste for content that changes once a day. Each widget kind sets one
 * inexact alarm instead: the next local midnight, or the next hour its look
 * changes at, when it names any (Pray now the three hours the prayer turns
 * at, the Verse the hour its picture does).
 */
public final class WidgetClock {

    static final String ACTION_TICK = "net.purifyapp.purify.WIDGET_MIDNIGHT";

    /**
     * The one clock for the day's prayers, lib/prayers/ruleForHour.ts said again for a launcher that has no web page to
     * ask: the morning prayers from 4:00, the midday prayers from 11:00, the evening prayers from 17:00 until 4:00.
     * lib/prayers/__tests__/oneClock.test.ts holds the two to each other.
     */
    static final int MORNING_HOUR = 4;
    static final int MIDDAY_HOUR = 11;
    static final int EVENING_HOUR = 17;

    private WidgetClock() {}

    static String key(Calendar c) {
        return String.format(
                Locale.US, "%04d-%02d-%02d",
                c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH));
    }

    /** Today's key in the device's local time. */
    static String today() {
        return key(Calendar.getInstance());
    }

    /** The key `days` civil days after today (negative for before). */
    static String plusDays(int days) {
        Calendar c = Calendar.getInstance();
        c.add(Calendar.DAY_OF_MONTH, days);
        return key(c);
    }

    /** The prayer an hour calls for, by its name in what the app hands over. */
    static String prayerAt(int hour) {
        if (hour >= EVENING_HOUR || hour < MORNING_HOUR) return "evening";
        return hour < MIDDAY_HOUR ? "morning" : "midday";
    }

    /** The prayer this hour calls for. */
    static String prayer() {
        return prayerAt(Calendar.getInstance().get(Calendar.HOUR_OF_DAY));
    }

    /** Whether the day's verse wears its evening picture: until midnight, when the next day's verse comes. */
    static boolean isEvening() {
        return Calendar.getInstance().get(Calendar.HOUR_OF_DAY) >= EVENING_HOUR;
    }

    private static PendingIntent tickIntent(Context context, Class<?> provider) {
        Intent intent = new Intent(context, provider);
        intent.setAction(ACTION_TICK);
        return PendingIntent.getBroadcast(
                context, provider.getName().hashCode(), intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** The next change after `now`: midnight, or the first of `hours` still to come today. */
    static Calendar nextTurn(Calendar now, int... hours) {
        Calendar next = at(now, 0);
        next.add(Calendar.DAY_OF_MONTH, 1);
        for (int hour : hours) {
            Calendar turn = at(now, hour);
            if (turn.after(now) && turn.before(next)) next = turn;
        }
        return next;
    }

    /** That hour on that day, a few seconds in, so the clock has turned when the widget reads it. */
    private static Calendar at(Calendar day, int hour) {
        Calendar c = (Calendar) day.clone();
        c.set(Calendar.HOUR_OF_DAY, hour);
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 5);
        c.set(Calendar.MILLISECOND, 0);
        return c;
    }

    /** One alarm for the next change: midnight, or the nearest of the hours this family turns at. */
    static void scheduleNext(Context context, Class<?> provider, int... hours) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;

        long delay = nextTurn(Calendar.getInstance(), hours).getTimeInMillis() - System.currentTimeMillis();
        // setExact needs a permission on Android 12+ that this app does not
        // hold and does not need: a saint's name arriving a few minutes late
        // is not worth asking a reader for an exact-alarm grant. set() is
        // inexact and allowed to everyone.
        alarms.set(
                AlarmManager.ELAPSED_REALTIME,
                SystemClock.elapsedRealtime() + Math.max(delay, 60_000L),
                tickIntent(context, provider));
    }

    /** The last widget of a kind is gone: stop waking the phone for it. */
    static void cancel(Context context, Class<?> provider) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms != null) alarms.cancel(tickIntent(context, provider));
    }
}
