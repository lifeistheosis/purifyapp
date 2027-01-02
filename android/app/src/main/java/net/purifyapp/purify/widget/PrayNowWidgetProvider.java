package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.RectF;

import org.json.JSONObject;

/**
 * The Pray now family (docs/WIDGETS.md): the prayer of the hour, by the one
 * clock every screen of the app keeps (WidgetClock): the morning prayers from
 * 4:00, the midday prayers from 11:00, the evening prayers from 17:00 until
 * 4:00. It is the first screen of Today made small: the drawing of the hour,
 * the prayer's name, its minutes, and Begin. A tap opens the prayer, ready to
 * begin.
 *
 * <p>Once that prayer is said today (the app hands over the day each was last
 * finished, `prayed`) the button gives way to a check, "Prayed today", and
 * when the next one is.
 *
 * <p>A reader with a rule of their own sees that, under the same three names:
 * the app hands over its words, its minutes and its marks (lib/widget/labels.ts,
 * lib/widget/state.ts), and opens it from the same tap (lib/widget/open.ts).
 */
public class PrayNowWidgetProvider extends PurifyWidgetProvider {

    @Override
    protected String family() {
        return "pray";
    }

    @Override
    protected int[] turnsAt() {
        return new int[] {WidgetClock.MORNING_HOUR, WidgetClock.MIDDAY_HOUR, WidgetClock.EVENING_HOUR};
    }

    @Override
    WidgetFace face(Context context, int id, String variant) {
        String prayer = prayer(context);
        String minutes;
        String name;
        String next;
        switch (prayer) {
            case "midday":
                minutes = WidgetData.label(context, "middayMinutes", "");
                name = WidgetData.label(context, "middayPrayers", "Midday prayers");
                next = WidgetData.label(context, "afterMidday", "Evening prayers at 5 pm");
                break;
            case "evening":
                minutes = WidgetData.label(context, "eveningMinutes", "");
                name = WidgetData.label(context, "eveningPrayers", "Evening prayers");
                next = WidgetData.label(context, "afterEvening", "Morning prayers tomorrow");
                break;
            default:
                minutes = WidgetData.label(context, "morningMinutes", "");
                name = WidgetData.label(context, "morningPrayers", "Morning prayers");
                next = WidgetData.label(context, "afterMorning", "Midday prayers at 11 am");
        }
        String prayedOn = WidgetData.text(WidgetData.handed(context, "prayed"), prayer);
        boolean done = !prayedOn.isEmpty() && prayedOn.equals(WidgetClock.today());
        return new PrayFace(prayer, done ? WidgetData.label(context, "prayedToday", "Prayed today") : name,
                done ? next : minutes, done ? "" : WidgetData.label(context, "begin", "Begin"), done);
    }

    /**
     * The prayer this hour calls for. What an app from before the midday prayers handed over has no word for them, and
     * stays on the phone after an update until the app is opened once: until then the morning stands until the evening, as
     * it did, and the card keeps the reader's language.
     */
    private static String prayer(Context context) {
        String prayer = WidgetClock.prayer();
        boolean before = "midday".equals(prayer)
                && !WidgetData.label(context, "morningPrayers", "").isEmpty()
                && WidgetData.label(context, "middayPrayers", "").isEmpty();
        return before ? "morning" : prayer;
    }

    static final class PrayFace extends WidgetFace {
        private final boolean evening;
        private final String title;
        private final String line;
        private final String begin;
        private final boolean done;

        PrayFace(String prayer, String title, String line, String begin, boolean done) {
            super("pray/" + prayer, title, line);
            this.evening = "evening".equals(prayer);
            this.title = title;
            this.line = line;
            this.begin = begin;
            this.done = done;
        }

        /** The drawing Today has at this hour: the monk at first light, turned where the words are on his other side, or the church at night. */
        private String art(WidgetPen pen) {
            if (evening) return "public/today/evening.v2.webp";
            return pen.rtl ? "public/today/morning-wide.v2.webp" : "public/today/morning-wide-rtl.v2.webp";
        }

        @Override
        void picture(WidgetPen pen) {
            if (WidgetFaces.wide(pen)) {
                float w = pen.w * 0.62f;
                WidgetArt.drawing(pen, art(pen), pen.box(pen.w - w, 0, w, pen.h), evening ? 0.6f : pen.rtl ? 0.34f : 0.66f, evening ? 0.47f : 0.42f, WidgetArt.MELT_START, 0f, 0.5f);
            } else {
                float h = pen.h * (WidgetFaces.large(pen) ? 0.78f : 0.7f);
                WidgetArt.drawing(pen, art(pen), new RectF(0, 0, pen.w, h), evening ? 0.62f : pen.rtl ? 0.34f : 0.66f, evening ? 0.44f : 0.36f, WidgetArt.MELT_FOOT, 0.5f, 1f);
            }
        }

        @Override
        void words(WidgetPen pen) {
            if (WidgetFaces.wide(pen)) wide(pen);
            else tall(pen);
        }

        private void wide(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            float room = pen.w * 0.54f - pad;
            float button = Math.max(34f, Math.min(44f, pen.h * 0.26f));
            float foot = pen.h - pad;
            if (done) {
                WidgetFaces.round(pen, pen.rtl ? pen.w - pad - button * 0.45f : pad + button * 0.45f, pad + button * 0.45f, button * 0.9f, true);
                WidgetPen.Words next = pen.fit(line, 14, 11, WidgetPen.REGULAR, pen.look.quiet, room, 36, 2);
                pen.put(next, pad, foot - next.height());
                WidgetPen.Words name = pen.stand(title, 25, 14, WidgetPen.STRONG, pen.look.ink, room, pen.h - 2 * pad - button - next.height() - 10, 3);
                pen.put(name, pad, foot - next.height() - 3 - name.height());
                return;
            }
            WidgetFaces.button(pen, begin, pad, foot - button, button, room);
            float top = pad;
            WidgetPen.Words name = pen.fit(title, 25, 14, WidgetPen.STRONG, pen.look.ink, room, foot - button - 10 - 20 - top, 3);
            // A long name takes the line under it too.
            boolean timed = !line.isEmpty() && name.whole();
            if (!timed) name = pen.stand(title, 25, 14, WidgetPen.STRONG, pen.look.ink, room, foot - button - 6 - top, 3);
            pen.put(name, pad, top);
            if (timed) pen.put(pen.set(line, 14, WidgetPen.REGULAR, pen.look.quiet, room, 1), pad, top + name.height() + 3);
        }

        private void tall(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            boolean large = WidgetFaces.large(pen);
            float mark = large ? 56 : Math.max(32f, Math.min(42f, pen.w * 0.24f));
            float foot = pen.h - pad;
            // The smallest card has no room for the arrow beside the words; the whole of it is a button all the same.
            boolean marked = done || !WidgetFaces.tiny(pen);
            float room = pen.w - 2 * pad - (marked && !WidgetFaces.tiny(pen) ? mark + 8 : 0);
            float cx = pen.rtl ? pad + mark / 2 : pen.w - pad - mark / 2;
            if (marked) WidgetFaces.round(pen, cx, WidgetFaces.tiny(pen) ? pad + mark / 2 : foot - mark / 2, mark, done);
            float under = 0;
            if (!line.isEmpty()) {
                WidgetPen.Words says = pen.fit(line, large ? 17 : 13, 10.5f, WidgetPen.REGULAR, pen.look.quiet, room, large ? 46 : 30, 2);
                pen.put(says, pad, foot - says.height());
                under = says.height() + 1;
            }
            float most = pen.h * (WidgetFaces.tiny(pen) ? 0.52f : 0.4f);
            WidgetPen.Words name = pen.fit(title, large ? 30 : 19, 12, WidgetPen.STRONG, pen.look.ink, room, most - under, 3);
            if (!name.whole()) {
                // A long word has the card's whole width, above the arrow.
                room = pen.w - 2 * pad;
                if (marked && !WidgetFaces.tiny(pen)) under = Math.max(under, mark + 4);
                name = pen.stand(title, large ? 30 : 19, 12, WidgetPen.STRONG, pen.look.ink, room, Math.max(most - under, 34), 3);
            }
            pen.put(name, pad, foot - under - name.height());
        }
    }
}
