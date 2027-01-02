package net.purifyapp.purify.widget;

import android.content.Context;

import java.util.Calendar;
import java.util.TimeZone;
import java.util.regex.Pattern;

/**
 * The small sums of a widget (docs/WIDGETS.md): the days to a date the app
 * handed over, and the word after a count.
 *
 * <p>The only dates counted here are ones the app has already worked out
 * (the next update, the next name day on the reader's own calendar), and the
 * count is plain calendar days between two civil dates. The Church's
 * reckoning stays in the day table.
 */
final class WidgetPieces {

    private WidgetPieces() {}

    private static final Pattern DAY_KEY = Pattern.compile("\\d{4}-\\d{2}-\\d{2}");
    private static final long DAY_MS = 86_400_000L;

    /** A YYYY-MM-DD key as noon of that day in UTC, or null when it names no day (2026-02-30 names none). */
    static Calendar civil(String key) {
        if (key == null || !DAY_KEY.matcher(key).matches()) return null;
        Calendar c = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        c.clear();
        c.setLenient(false);
        try {
            c.set(Integer.parseInt(key.substring(0, 4)), Integer.parseInt(key.substring(5, 7)) - 1,
                    Integer.parseInt(key.substring(8, 10)), 12, 0, 0);
            c.getTimeInMillis();
            return c;
        } catch (RuntimeException e) {
            return null;
        }
    }

    /** Civil days from today to a YYYY-MM-DD key, negative once it has gone by, or null when it is not a date. */
    static Integer daysFromToday(String key) {
        Calendar to = civil(key);
        Calendar from = civil(WidgetClock.today());
        if (to == null || from == null) return null;
        return (int) ((to.getTimeInMillis() - from.getTimeInMillis()) / DAY_MS);
    }

    /** Today as a running number of days, for what turns by one each day. */
    static int dayNumber() {
        Calendar today = civil(WidgetClock.today());
        return today == null ? 0 : (int) (today.getTimeInMillis() / DAY_MS);
    }

    /**
     * The form of a word that this number takes, "4 дня" and "5 дней": one of
     * the "|"-joined forms the app hands over, by the digit it gives each
     * number of days (docs/WIDGETS.md, `forms`), or "" when it gave none.
     */
    static String form(Context context, String key, int count) {
        String each = WidgetData.label(context, "forms", "");
        if (count < 0 || count >= each.length()) return "";
        String[] forms = WidgetData.label(context, key, "").split("\\|");
        int at = each.charAt(count) - '0';
        return at >= 0 && at < forms.length ? forms[at] : "";
    }

    /**
     * The word after a count, in the form the number takes. Labels handed over
     * before the app carried the forms have "day" for exactly one and "days"
     * for any other number, and those before "day" keep their own "days" for
     * one as well, rather than an English word among the reader's own, as the
     * iPhone widgets do.
     */
    static String daysWord(Context context, int count) {
        String form = form(context, "daysForms", count);
        if (!form.isEmpty()) return form;
        String days = WidgetData.label(context, "days", "days");
        if (count != 1) return days;
        return WidgetData.label(context, "day", "days".equals(days) ? "day" : days);
    }
}
