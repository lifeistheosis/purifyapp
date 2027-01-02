package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.RectF;

import org.json.JSONObject;

import java.text.DateFormatSymbols;
import java.util.Calendar;

/**
 * What the faces have in common: the room at a card's edges, the day's names
 * in the app's language, the line that says the fast, the row of marks, and
 * the round mark that says "done" or "go on".
 */
final class WidgetFaces {

    private WidgetFaces() {}

    /** The space inside a card's edge: a tenth of its short side, within reason. */
    static float pad(WidgetPen pen) {
        return Math.max(12f, Math.min(20f, Math.min(pen.w, pen.h) * 0.1f));
    }

    /** Whether a face is so small that it says its one thing and leaves the rest: about two cells by two on the smallest phones. */
    static boolean tiny(WidgetPen pen) {
        return Math.min(pen.w, pen.h) < 132f && !wide(pen);
    }

    /** Whether a face has room for a picture beside its words, and not only over them. */
    static boolean wide(WidgetPen pen) {
        return pen.w >= 240f && pen.w > pen.h * 1.25f;
    }

    /** Whether a face is a column, far taller than it is wide: an icon then takes the column's width, over the words. */
    static boolean slim(WidgetPen pen) {
        return pen.h > pen.w * 1.6f;
    }

    /** Whether a face is as tall as it is wide, and large: four cells by four. */
    static boolean large(WidgetPen pen) {
        return pen.h >= 250f && pen.w >= 240f;
    }

    // ── The day's names ─────────────────────────────────────────────────

    /** One of a "|"-joined list of names the app hands over, or the one given when absent. */
    private static String fromList(Context context, String key, int index, String fallback) {
        String joined = WidgetData.label(context, key, "");
        String[] names = joined.isEmpty() ? new String[0] : joined.split("\\|");
        return index >= 0 && index < names.length && !names[index].isEmpty() ? names[index] : fallback;
    }

    /** "Wed", in the app's language. */
    static String weekday(Context context, Calendar day) {
        int index = day.get(Calendar.DAY_OF_WEEK) - 1;
        return fromList(context, "weekdaysShort", index, new DateFormatSymbols().getShortWeekdays()[index + 1]);
    }

    /** "W", the language's own shortest name for the day: in Arabic every longer one begins with the same letter. */
    static String weekdayLetter(Context context, Calendar day) {
        String whole = weekday(context, day);
        return fromList(context, "weekdaysNarrow", day.get(Calendar.DAY_OF_WEEK) - 1,
                whole.isEmpty() ? "" : whole.substring(0, whole.offsetByCodePoints(0, 1)));
    }

    /** "Wednesday", in the app's language. */
    static String weekdayLong(Context context, Calendar day) {
        int index = day.get(Calendar.DAY_OF_WEEK) - 1;
        return fromList(context, "weekdaysLong", index, new DateFormatSymbols().getWeekdays()[index + 1]);
    }

    /** "October", in the app's language. */
    static String month(Context context, Calendar day) {
        int index = day.get(Calendar.MONTH);
        return fromList(context, "monthsLong", index, new DateFormatSymbols().getMonths()[index]);
    }

    /** "October 17" as the app's language writes a day of a month: its own order, and its own form of the month's name. */
    static String date(Context context, Calendar day) {
        int number = day.get(Calendar.DAY_OF_MONTH);
        String pattern = fromList(context, "monthDays", day.get(Calendar.MONTH), "");
        return pattern.contains("{d}") ? pattern.replace("{d}", String.valueOf(number)) : month(context, day) + " " + number;
    }

    /** "October 17" for a YYYY-MM-DD key, or "" for no date. */
    static String date(Context context, String key) {
        Calendar day = WidgetPieces.civil(key);
        return day == null ? "" : date(context, day);
    }

    // ── The fast ────────────────────────────────────────────────────────

    static int fastColor(WidgetLook look, JSONObject day) {
        if (WidgetData.isFast(day)) return look.red;
        return "fast-free".equals(WidgetData.text(day, "fastKind")) ? look.green : look.quiet;
    }

    /**
     * The fast, in words beside a mark of its color, its foot on `foot`. The
     * words say it whole, so the color never says it alone. Gives back its
     * height.
     */
    static float fast(WidgetPen pen, JSONObject day, float start, float foot, float width, float size) {
        WidgetPen.Words words = fastWords(pen, day, width, size, 2);
        return words == null ? 0 : fast(pen, day, words, start, foot, size);
    }

    /** The fast's words, set and not yet put down, or null on a day that says nothing of it and where they do not stand whole. */
    static WidgetPen.Words fastWords(WidgetPen pen, JSONObject day, float width, float size, int lines) {
        String says = WidgetData.fastBadge(pen.context, day);
        if (says.isEmpty()) return null;
        float room = width - size * 0.62f - 7;
        WidgetPen.Words words = pen.fit(says, size, lines == 1 ? 10 : 11, WidgetPen.STRONG, pen.look.ink, room, size * 3f, lines);
        if (lines == 1 || words.whole()) return words;
        // A long fast ("Ayuno de la Natividad, vino y aceite") takes a third line in smaller letters before a word of it is cut.
        WidgetPen.Words small = pen.fit(says, 11, 9.5f, WidgetPen.STRONG, pen.look.ink, room, size * 3.6f, 3);
        return small.whole() ? small : null;
    }

    static float fast(WidgetPen pen, JSONObject day, WidgetPen.Words words, float start, float foot, float size) {
        float mark = size * 0.62f;
        float top = foot - words.height();
        float line = words.height() / words.lines();
        pen.block(pen.box(start, top + (line - mark) / 2, mark, mark), mark / 2, fastColor(pen.look, day));
        pen.put(words, start + mark + 7, top);
        return words.height();
    }

    // ── Rows ────────────────────────────────────────────────────────────

    static float sum(float[] of) {
        float all = 0;
        for (float one : of) all += one;
        return all;
    }

    /** Rows of even height that fill `all` together; one that needs more than its share keeps what it needs. */
    static void share(float[] rows, float all) {
        float even = all / rows.length;
        for (int turn = 0; turn < rows.length; turn++) {
            float taken = 0;
            int free = 0;
            for (float row : rows) {
                if (row > even) taken += row;
                else free++;
            }
            if (free == 0) break;
            float next = (all - taken) / free;
            if (next >= even - 0.01f) break;
            even = next;
        }
        for (int i = 0; i < rows.length; i++) rows[i] = Math.max(rows[i], even);
    }

    // ── Marks ───────────────────────────────────────────────────────────

    /** A round mark of the accent, with a check (done) or an arrow (go on), its middle at cx, cy. */
    static void round(WidgetPen pen, float cx, float cy, float size, boolean done) {
        pen.block(new RectF(cx - size / 2, cy - size / 2, cx + size / 2, cy + size / 2), size / 2, pen.look.accent);
        if (done) WidgetArt.check(pen, cx - size / 2, cy - size / 2, size, size * 0.066f, pen.look.on);
        else WidgetArt.arrow(pen, cx, cy, size * 0.4f, size * 0.058f, pen.look.on);
    }

    /** The app's full button as a widget wears it. Gives back its width. */
    static float button(WidgetPen pen, String says, float start, float top, float height, float most) {
        float size = height * 0.4f;
        float width = Math.min(most, pen.wide(says, size, WidgetPen.STRONG) + height);
        RectF box = pen.box(start, top, width, height);
        pen.block(box, Math.min(14f, height * 0.34f), pen.look.accent);
        while (size > 10 && pen.wide(says, size, WidgetPen.STRONG) > width - 16) size -= 0.5f;
        pen.middle(says, size, WidgetPen.STRONG, pen.look.on, box.centerX(), box.centerY() + size * 0.345f);
        return width;
    }
}
