package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.RectF;

import org.json.JSONObject;

/**
 * The Countdown family (docs/WIDGETS.md): the days to what is coming, as
 * large as the card.
 *
 * <p>Next fast, the default, and Next feast: the next fast season to begin or
 * the next great feast, from the day table in the reader's own reckoning. The
 * table counts the days, so this never subtracts one date of the Church's
 * calendar from another. A feast that has its icon in the app shows it whole
 * in its frame; the fast has the lamp of the prayer corner, lit. A tap opens
 * the Calendar.
 *
 * <p>Next Purify update: the name and version the app hands over (`update`)
 * and the days to its date, plain calendar counting, with the last thirty
 * days as a line that fills. With no date set it says "Soon". A tap opens
 * What's New.
 */
public class CountdownWidgetProvider extends PurifyWidgetProvider {

    /** How many days the update's line stands for. */
    private static final int DAYS = 30;

    static final String LAMP = "public/art/rule.v2.webp";

    @Override
    protected String family() {
        return "countdown";
    }

    @Override
    WidgetFace face(Context context, int id, String variant) {
        return "update".equals(variant) ? update(context) : church(context, !"feast".equals(variant));
    }

    /** The next fast or great feast, from today's entry in the day table. */
    static WidgetFace church(Context context, boolean fast) {
        JSONObject day = WidgetData.day(context, WidgetClock.today());
        JSONObject next = day == null ? null : day.optJSONObject(fast ? "nextFast" : "nextFeast");
        int days = next == null ? -1 : next.optInt("days", -1);
        if (days < 0) return null;
        return new ComingFace("calendar", context, days, WidgetData.text(next, "name"), WidgetFaces.date(context, WidgetData.text(next, "date")),
                WidgetIcon.of(next), fast ? Drawing.LAMP : Drawing.CHURCH, -1);
    }

    /** The next Purify update, from what the app handed over. */
    private static WidgetFace update(Context context) {
        JSONObject update = WidgetData.handed(context, "update");
        if (update == null) return null;
        String name = WidgetData.text(update, "name");
        String version = WidgetData.text(update, "version");
        Integer days = WidgetPieces.daysFromToday(WidgetData.text(update, "date"));
        // A date gone by means the app has newer word than this phone: until
        // it is opened, the update is coming "soon", as when no date is set.
        boolean known = days != null && days >= 0;
        String title = name.isEmpty() ? WidgetData.label(context, "nextUpdate", "Next update") : name;
        return new ComingFace("whats-new", context, known ? days : -1, title, version, WidgetIcon.of(null), Drawing.DOOR,
                known ? Math.max(0f, Math.min(1f, 1f - days / (float) DAYS)) : -1f);
    }

    /** A drawing of the app that stands for what is coming, and the place in it that is never cut. */
    private enum Drawing {
        LAMP(CountdownWidgetProvider.LAMP, 0.53f, 0.42f),
        CHURCH("public/art/parish.v2.webp", 0.56f, 0.4f),
        DOOR("public/art/start.v2.webp", 0.5f, 0.5f);

        final String asset;
        final float x;
        final float y;

        Drawing(String asset, float x, float y) {
            this.asset = asset;
            this.x = x;
            this.y = y;
        }
    }

    static final class ComingFace extends WidgetFace {
        private final String figure;
        private final String unit;
        private final boolean counted;
        private final String name;
        private final String under;
        private final WidgetIcon icon;
        private final Drawing drawing;
        /** How far the thirty days have run, 0 to 1, or below 0 for a face without the line. */
        private final float run;

        ComingFace(String target, Context context, int days, String name, String under, WidgetIcon icon, Drawing drawing, float run) {
            super(target, name, figure(context, days) + (days > 0 ? " " + WidgetPieces.daysWord(context, days) : ""), under);
            this.figure = figure(context, days);
            this.unit = days > 0 ? WidgetPieces.daysWord(context, days) : "";
            this.counted = days > 0;
            this.name = name;
            this.under = under;
            this.icon = icon;
            this.drawing = drawing;
            this.run = run;
        }

        private static String figure(Context context, int days) {
            return days > 0 ? String.valueOf(days)
                    : days == 0 ? WidgetData.label(context, "today0", "Today")
                    : WidgetData.label(context, "soon", "Soon");
        }

        @Override
        void picture(WidgetPen pen) {
            if (!icon.none()) return;
            if (WidgetFaces.wide(pen)) {
                float w = pen.w * 0.58f;
                WidgetArt.drawing(pen, drawing.asset, pen.box(pen.w - w, 0, w, pen.h), drawing.x, drawing.y, WidgetArt.MELT_START, 0.12f, 0.66f);
            } else {
                float h = pen.h * (WidgetFaces.large(pen) ? 0.7f : 0.62f);
                WidgetArt.drawing(pen, drawing.asset, new RectF(0, 0, pen.w, h), drawing.x, drawing.y, WidgetArt.MELT_FOOT, 0.36f, 0.92f);
            }
        }

        /** The feast's icon at the card's end, or at its start over the words, so tall. Gives back its width, or 0 when it could not be read. */
        private float icon(WidgetPen pen, float pad, float tall, boolean first) {
            float across = tall * WidgetArt.SHAPE;
            return WidgetArt.icon(pen, icon, pen.box(first ? pad : pen.w - pad - across, pad, across, tall), 0.42f) ? across : 0;
        }

        @Override
        void words(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            boolean wide = WidgetFaces.wide(pen);
            boolean large = WidgetFaces.large(pen);
            float room = pen.w - 2 * pad;
            float beside = room;
            if (!icon.none() && wide) {
                room = beside = room - icon(pen, pad, pen.h - 2 * pad, false) - 16;
            } else if (wide) {
                room = beside = pen.w * 0.58f - pad;
            }

            float foot = pen.h - pad;
            if (run >= 0) {
                float tall = 5;
                pen.block(pen.box(pad, foot - tall, room, tall), tall / 2, pen.look.line);
                if (run > 0) pen.block(pen.box(pad, foot - tall, Math.max(tall, room * run), tall), tall / 2, pen.look.accent);
                foot -= tall + (wide || large ? 10 : 7);
            }
            boolean drawn = icon.none() && !wide;
            // On a card far taller than wide the icon stands over the figure, which has no room beside it.
            boolean slim = !icon.none() && WidgetFaces.slim(pen);
            boolean stands = drawn || slim;
            float most = pen.h * (large ? 0.3f : drawn ? 0.25f : 0.34f);
            float letters = large ? 28 : wide ? Math.min(21, pen.h * 0.15f) : 18;
            WidgetPen.Words title = pen.fit(name, letters, 11.5f, WidgetPen.STRONG, pen.look.ink, room, most, large ? 4 : 3);
            // A long name takes its date's room too, and the smallest card has the name alone.
            boolean dated = !under.isEmpty() && title.whole() && !WidgetFaces.tiny(pen);
            if (!dated) title = pen.fit(name, letters, 10.5f, WidgetPen.STRONG, pen.look.ink, room, most + 17, 4);
            if (!title.whole()) title = pen.fit(name, letters, 9.5f, WidgetPen.STRONG, pen.look.ink, room, foot - pad - (wide ? 30 : 24), 6);
            if (dated) {
                WidgetPen.Words says = pen.fit(under, large ? 17 : wide ? 14 : 13, 11, WidgetPen.REGULAR, pen.look.quiet, room, 36, 2);
                pen.put(says, pad, foot - says.height());
                foot -= says.height() + 2;
            }
            pen.put(title, pad, foot - title.height());
            foot -= title.height();
            if (stands) foot -= large ? 8 : 5;
            // Under a drawing the figure stands on its title; beside one, or by an icon, it takes the card's head.
            float size = slim ? Math.min(66, pen.h * 0.2f)
                    : stands ? pen.h * (large ? 0.24f : counted ? 0.3f : 0.2f)
                    : Math.min(large ? 120 : 84, (foot - pad) * (counted ? 1.06f : 0.62f));
            if (slim) {
                icon(pen, pad, Math.min(room / WidgetArt.SHAPE, foot - pad - size * 0.72f - 12), true);
            } else if (!icon.none() && !wide) {
                // The icon stands clear above the name, and gives way to it where there is no room for both, and to the figure half the card.
                float tall = Math.min(Math.min(pen.h * (large ? 0.52f : 0.46f), room * 0.5f / WidgetArt.SHAPE), foot - pad - 6);
                if (tall >= 34) beside = room - icon(pen, pad, tall, false) - 8;
            }

            while (size > 14 && pen.wide(figure, size, WidgetPen.STRONG) > beside) size -= 1;
            WidgetPen.Words big = pen.set(figure, size, WidgetPen.STRONG, pen.look.ink, pen.wide(figure, size, WidgetPen.STRONG) + 4, 1);
            // A figure has no tail and little head, so its own height is what stands in the room, and not its line's.
            float cap = size * 0.7f;
            float base = stands ? foot - (counted ? 0 : size * 0.2f) : pad + cap + Math.max(0, (foot - pad - cap) * (counted ? 0.3f : 0.4f));
            pen.put(big, pad - size * 0.045f, base - big.layout.getLineBaseline(0));
            if (unit.isEmpty()) return;
            float start = pad + pen.wide(figure, size, WidgetPen.STRONG) + 5;
            float s = Math.max(12f, Math.min(large ? 20f : 15f, size * 0.25f));
            float left = pad + beside - start;
            if (pen.wide(unit, s, WidgetPen.REGULAR) > left + 2) return;
            // Over the drawing's foot the quiet color would be too faint.
            WidgetPen.Words word = pen.set(unit, s, WidgetPen.REGULAR, drawn ? pen.look.ink : pen.look.quiet, left + 6, 1);
            pen.put(word, start, base - word.layout.getLineBaseline(0));
        }
    }
}
