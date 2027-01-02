package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/**
 * The Streak family (docs/WIDGETS.md): the reader's flame, the days in a row
 * and the week, seen without opening the app.
 *
 * <p>Two looks. Number, the default: the flame the reader has come to, the
 * count beside it as large as it will go, and the last seven days, each kept
 * day filled and checked. Ring: the flame inside a ring of seven, one part
 * for each of those days. A day not kept yet shows the flame's empty shape
 * with a small fire low in it.
 *
 * <p>Only the app keeps the streak, so the widget repeats the app's last
 * word and never works one out: the count the app wrote today, or
 * yesterday's when yesterday was kept, since that streak stands until
 * tonight (its week then moves on a day, today not kept yet). Anything older
 * may have broken or been saved, and the widget says plainly to open the app.
 * A tap opens Today.
 */
public class StreakWidgetProvider extends PurifyWidgetProvider {

    @Override
    protected String family() {
        return "streak";
    }

    @Override
    WidgetFace face(Context context, int id, String variant) {
        Shown streak = Shown.read(context);
        if (streak == null) return new PlainFace("today", WidgetData.label(context, "openForStreak", "Open Purify to see your streak"));
        String words = WidgetData.label(context, "dayStreak", "day streak");
        String line = streak.kept
                ? WidgetData.label(context, "keptToday", "Kept today.")
                : WidgetData.label(context, "keepIt", "Pray or read today to keep it.");
        return new StreakFace(context, streak, words, line, "ring".equals(variant));
    }

    static final class StreakFace extends WidgetFace {
        private final Context context;
        private final Shown streak;
        private final String label;
        private final String line;
        private final boolean ring;

        StreakFace(Context context, Shown streak, String label, String line, boolean ring) {
            super("today", streak.count + " " + label, line);
            this.context = context;
            this.streak = streak;
            this.label = label;
            this.line = line;
            this.ring = ring;
        }

        @Override
        void words(WidgetPen pen) {
            if (ring) ring(pen);
            else number(pen);
        }

        private void number(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            boolean wide = WidgetFaces.wide(pen);
            float room = pen.w - 2 * pad;
            float foot = pen.h - pad;
            float week = week(pen, pad, foot, room, wide || WidgetFaces.large(pen));
            foot -= week + (wide ? 12 : 9);
            String count = String.valueOf(streak.count);

            // The flame and the count stand on one line, as tall as what is left lets them.
            WidgetPen.Words says = pen.stand(label, WidgetFaces.large(pen) ? 24 : wide ? 20 : 17, 12, WidgetPen.STRONG, pen.look.ink, wide ? room * 0.5f : room, wide ? 48 : 34, wide ? 2 : 1);
            float tall = wide ? foot - pad : foot - pad - says.height() - 2;
            float flame = Math.min(tall, wide ? 92 : pen.w * 0.5f);
            float across = WidgetArt.flameWidth(flame);
            float top = pad + (tall - flame) / 2;
            WidgetArt.flame(pen, streak.flame, streak.kept, pen.rtl ? pen.w - pad - across : pad - across * 0.05f, top, flame);
            float start = pad + across + flame * 0.12f;
            float size = flame * 0.94f;
            float most = wide ? room * 0.36f : pen.w - pad - start;
            while (size > 18 && pen.wide(count, size, WidgetPen.STRONG) > most) size -= 1;
            WidgetPen.Words number = pen.set(count, size, WidgetPen.STRONG, pen.look.red, pen.wide(count, size, WidgetPen.STRONG) + 4, 1);
            // A figure has no tail: it stands on the flame's own foot.
            float base = top + flame * 0.965f;
            pen.put(number, start, base - number.layout.getLineBaseline(0));
            if (wide) {
                float beside = start + number.width + 12;
                WidgetPen.Words name = pen.stand(label, 20, 12, WidgetPen.STRONG, pen.look.ink, pen.w - pad - beside, Math.min(48, tall + 2), 2);
                WidgetPen.Words keep = pen.fit(line, 14, 11, WidgetPen.REGULAR, pen.look.quiet, pen.w - pad - beside, 38, 2);
                boolean keeps = keep.whole() && name.height() + 3 + keep.height() <= tall + 2;
                float both = name.height() + (keeps ? 3 + keep.height() : 0);
                float from = pad + Math.max(0, (tall - both) / 2);
                pen.put(name, beside, from);
                if (keeps) pen.put(keep, beside, from + name.height() + 3);
            } else {
                pen.put(says, pad, foot - says.height());
            }
        }

        /** The last seven days, today last: kept is filled and checked, today not kept yet is a ring. Gives back its height. */
        private float week(WidgetPen pen, float pad, float foot, float room, boolean named) {
            float step = room / 7f;
            float size = Math.min(named ? 26f : 20f, step * 0.82f);
            float names = named ? 15 : 0;
            for (int i = 0; i < 7; i++) {
                // The first mark begins where the words do, the last ends where the card's room does.
                float start = pad + i * (room - size) / 6f;
                RectF box = pen.box(start, foot - size, size, size);
                if (streak.week[i]) {
                    pen.block(box, size / 2, pen.look.red);
                    WidgetArt.check(pen, box.left, box.top, size, size * 0.09f, pen.look.ground);
                } else if (i == 6) {
                    box.inset(0.9f, 0.9f);
                    pen.edge(box, size / 2, 1.8f, pen.look.red);
                } else {
                    pen.block(box, size / 2, pen.look.fill);
                }
                if (named) {
                    Calendar day = Calendar.getInstance();
                    day.add(Calendar.DAY_OF_MONTH, i - 6);
                    String name = WidgetFaces.weekday(context, day);
                    float s = Math.min(12f, step * 0.34f);
                    pen.middle(name, s, WidgetPen.REGULAR, i == 6 ? pen.look.ink : pen.look.quiet, box.centerX(), foot - size - 6);
                }
            }
            return size + names;
        }

        private void ring(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            boolean wide = WidgetFaces.wide(pen);
            float foot = pen.h - pad;
            String count = String.valueOf(streak.count);
            WidgetPen.Words name = wide ? null : pen.fit(count + " " + label, WidgetFaces.large(pen) ? 24 : 17, 11, WidgetPen.STRONG, pen.look.ink, pen.w - 2 * pad, 40, 1);
            if (name != null && !name.whole()) name = pen.stand(count + " " + label, WidgetFaces.large(pen) ? 24 : 17, 11, WidgetPen.STRONG, pen.look.ink, pen.w - 2 * pad, 40, 2);
            // Beside the words the ring leaves them half the card, and so stands lower than the card where that is nearly square.
            float size = wide ? Math.min(pen.h - 2 * pad, pen.w * 0.48f) : Math.min(pen.w - 2 * pad, foot - name.height() - 8 - pad);
            float left = wide ? (pen.rtl ? pen.w - pad - size : pad) : (pen.w - size) / 2;
            float weight = Math.max(6f, size * 0.085f);
            float high = wide ? (pen.h - size) / 2 : pad;
            RectF round = new RectF(left + weight / 2, high + weight / 2, left + size - weight / 2, high + size - weight / 2);
            Paint part = new Paint(Paint.ANTI_ALIAS_FLAG);
            part.setStyle(Paint.Style.STROKE);
            part.setStrokeWidth(weight);
            part.setStrokeCap(Paint.Cap.ROUND);
            Canvas canvas = pen.canvas;
            float gap = 17f;
            for (int i = 0; i < 7; i++) {
                part.setColor(streak.week[i] ? pen.look.red : pen.look.line);
                float at = -90f + gap / 2 + i * 360f / 7f;
                float sweep = 360f / 7f - gap;
                canvas.drawArc(round, pen.rtl ? -180f - at - sweep : at, sweep, false, part);
            }
            float flame = size * 0.5f;
            WidgetArt.flame(pen, streak.flame, streak.kept, round.centerX() - WidgetArt.flameWidth(flame) / 2, round.centerY() - flame * 0.53f, flame);
            if (!wide) {
                // The words under the ring stand in its middle, as the flame does.
                float reach = name.reach();
                pen.put(name, pen.rtl ? (pen.w - reach) / 2 : (pen.w - reach) / 2, foot - name.height());
                return;
            }
            float start = pad + size + 18;
            float room = pen.w - pad - start;
            float big = Math.min(64f, pen.h * 0.42f);
            WidgetPen.Words number = pen.figure(count, big, pen.look.red, room);
            WidgetPen.Words says = pen.stand(label, 19, 12, WidgetPen.STRONG, pen.look.ink, room, 44, 2);
            WidgetPen.Words keep = pen.fit(line, 14, 11, WidgetPen.REGULAR, pen.look.quiet, room, 38, 2);
            boolean keeps = keep.whole() && number.height() + says.height() + 2 + keep.height() <= pen.h - 2 * pad + 8;
            float all = number.height() + says.height() + (keeps ? 2 + keep.height() : 0);
            float top = Math.max(pad - 4, (pen.h - all) / 2);
            pen.put(number, start, top);
            pen.put(says, start, top + number.height());
            if (keeps) pen.put(keep, start, top + number.height() + says.height() + 2);
        }
    }

    /** The streak as the widget may show it today. */
    static final class Shown {
        final int count;
        final boolean kept;
        /** The last seven days, oldest first, today last. */
        final boolean[] week;
        /** How the app draws this reader's flame (lib/streak/flames.ts), or null until it has said. */
        final JSONObject flame;

        Shown(int count, boolean kept, boolean[] week, JSONObject flame) {
            this.count = count;
            this.kept = kept;
            this.week = week;
            this.flame = flame;
        }

        /** What the app handed over, if it still holds today; null when absent, unreadable or too old to repeat. */
        static Shown read(Context context) {
            JSONObject handed = WidgetData.handed(context, "streak");
            if (handed == null) return null;
            int count = handed.optInt("count", -1);
            if (count < 0) return null;
            boolean kept = handed.optBoolean("keptToday", false);
            String on = WidgetData.text(handed, "on");
            JSONObject flame = handed.optJSONObject("flame");

            boolean[] week = new boolean[7];
            JSONArray days = handed.optJSONArray("week");
            if (days != null) {
                // The last seven the app sent, set against the end: today is last.
                int from = Math.max(0, days.length() - 7);
                int at = 7 - (days.length() - from);
                for (int i = from; i < days.length(); i++, at++) week[at] = days.optBoolean(i, false);
            }

            if (on.equals(WidgetClock.today())) return new Shown(count, kept, week, flame);
            if (kept && on.equals(WidgetClock.plusDays(-1))) {
                boolean[] moved = new boolean[7];
                System.arraycopy(week, 1, moved, 0, 6);
                return new Shown(count, false, moved, flame);
            }
            return null;
        }
    }
}
