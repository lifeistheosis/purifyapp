package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.RectF;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;

/**
 * The Today family (docs/WIDGETS.md): the day's saint and fast, the week, or
 * the verse, the saint and what is coming, turning by themselves.
 *
 * <p>The day is led by its saint: the icon whole in its frame, as on the
 * Today screen, the name large, the date over it and the fast under it. On a
 * day whose saint has no icon in the app the date itself stands there, as a
 * leaf of a calendar.
 *
 * <p>Everything it shows comes from the day table, in the reader's own
 * reckoning, and the words the app hands over; nothing here works out the
 * Church's calendar.
 */
public abstract class TodayWidgetProvider extends PurifyWidgetProvider {

    @Override
    protected String family() {
        return "today";
    }

    @Override
    WidgetFace face(Context context, int id, String variant) {
        JSONObject day = WidgetData.day(context, WidgetClock.today());
        if (day == null) return null;
        return "week".equals(variant) ? new WeekFace(context, day) : new DayFace(context, day);
    }

    @Override
    List<WidgetFace> faces(Context context, int id, String variant) throws Exception {
        if (!"rotating".equals(variant)) return super.faces(context, id, variant);
        List<WidgetFace> turns = new ArrayList<>();
        WidgetFace[] each = {face(context, id, "day"), VerseWidgetProvider.of(context, true), CountdownWidgetProvider.church(context, true)};
        for (WidgetFace one : each) if (one != null) turns.add(one);
        return turns;
    }

    // ── The day ─────────────────────────────────────────────────────────

    static final class DayFace extends WidgetFace {
        private final Context context;
        private final JSONObject day;
        private final Calendar now = Calendar.getInstance();
        private final String saint;
        private final WidgetIcon icon;

        DayFace(Context context, JSONObject day) {
            super("calendar", WidgetFaces.weekdayLong(context, Calendar.getInstance()) + ", " + WidgetFaces.date(context, Calendar.getInstance()),
                    WidgetData.text(day, "saint"), WidgetData.text(day, "note"), WidgetData.fastBadge(context, day));
            this.context = context;
            this.day = day;
            this.saint = WidgetData.text(day, "saint");
            this.icon = WidgetIcon.of(day);
        }

        @Override
        void words(WidgetPen pen) {
            if (WidgetFaces.large(pen)) large(pen);
            else if (WidgetFaces.wide(pen)) wide(pen);
            else small(pen);
        }

        /** The saint's icon in its frame, or the day as a calendar's leaf. */
        private void plate(WidgetPen pen, RectF box) {
            if (WidgetArt.icon(pen, icon, box, 0.3f)) return;
            pen.block(box, Math.min(14f, box.width() * 0.16f), pen.look.fill);
            float number = Math.min(box.height() * 0.46f, box.width() * 0.62f);
            float small = Math.max(10f, number * 0.25f);
            float middle = box.centerY() + number * 0.35f;
            pen.middle(String.valueOf(now.get(Calendar.DAY_OF_MONTH)), number, WidgetPen.STRONG, pen.look.ink, box.centerX(), middle);
            pen.middle(WidgetFaces.weekday(context, now), small, WidgetPen.STRONG, pen.look.red, box.centerX(), middle - number * 0.92f);
        }

        private void wide(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            float tall = pen.h - 2 * pad;
            float across = Math.min(tall * 0.8f, pen.w * 0.34f);
            plate(pen, pen.box(pad, pad, across, tall));
            float start = pad + across + Math.max(14f, pad);
            float room = pen.w - start - pad;
            WidgetPen.Words date = date(pen, room);
            float foot = pen.h - pad - 1;
            WidgetPen.Words badge = WidgetFaces.fastWords(pen, day, room, 13, 2);
            float fast = badge == null ? 0 : badge.height();
            float top = pad + 1;
            top += date.height() + 4;
            WidgetPen.Words name = pen.fit(saint, 23, 13, WidgetPen.STRONG, pen.look.ink, room, foot - fast - 8 - top, 5);
            if (!name.whole()) name = pen.fit(saint, 13, 10.5f, WidgetPen.STRONG, pen.look.ink, room, foot - fast - 3 - top, 5);
            if (!name.whole()) {
                WidgetPen.Words line = WidgetFaces.fastWords(pen, day, room, 12, 1);
                if (line != null && line.whole()) {
                    badge = line;
                    fast = line.height();
                    name = pen.fit(saint, 15, 10.5f, WidgetPen.STRONG, pen.look.ink, room, foot - fast - 3 - top, 5);
                }
            }
            // No room for both in words: the fast keeps its mark, beside the date, and the name stands whole.
            if (!name.whole() && badge != null) {
                badge = null;
                fast = 0;
                name = pen.fit(saint, 19, 10.5f, WidgetPen.STRONG, pen.look.ink, room, foot - top, 5);
            }
            if (badge != null) {
                WidgetFaces.fast(pen, day, badge, start, foot, 13);
            } else if (!WidgetData.fastBadge(pen.context, day).isEmpty()) {
                float mark = 8;
                date = date(pen, room - mark - 7);
                pen.block(pen.box(start + Math.min(date.reach() + 7, room - mark), pad + 1 + (date.height() - mark) / 2, mark, mark), mark / 2, WidgetFaces.fastColor(pen.look, day));
            }
            pen.put(date, start, pad + 1);
            pen.put(name, start, top);
            note(pen, 13.5f, start, top + name.height() + 3, room, foot - fast - 8);
        }

        /** "Sunday · January 3" in one line, the weekday's name shorter where the line has no room, and left out at the last. */
        private WidgetPen.Words date(WidgetPen pen, float room) {
            String date = WidgetFaces.date(context, now);
            WidgetPen.Words line = null;
            for (String day : new String[] {WidgetFaces.weekdayLong(context, now) + " · ", WidgetFaces.weekday(context, now) + " · ", ""}) {
                line = pen.fit(day + date, 13, 11, WidgetPen.REGULAR, pen.look.quiet, room, 20, 1);
                if (line.whole()) break;
            }
            return line;
        }

        private void small(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            float room = pen.w - 2 * pad;
            float foot = pen.h - pad;
            WidgetPen.Words says = WidgetFaces.fastWords(pen, day, room, 12, 2);
            float fast = says == null ? 0 : says.height();
            // The head gives a long name its room, and at the least says the day in one line.
            float tall = 24;
            WidgetPen.Words name = null;
            for (float share : WidgetFaces.tiny(pen) ? new float[0] : new float[] {0.44f, 0.37f, 0.3f}) {
                // The icon takes half the card's width at the most, so that the day's number has the other half.
                tall = Math.min((pen.h - 2 * pad) * share, room * 0.5f / WidgetArt.SHAPE);
                name = name(pen, room, foot - fast - 5 - (pad + tall + 8), 12);
                if (name.whole()) break;
            }
            boolean tiny = name == null || !name.whole();
            if (tiny) {
                tall = 24;
                WidgetPen.Words line = WidgetFaces.fastWords(pen, day, room, 11, 1);
                if (line != null && line.whole()) says = line;
                fast = says == null ? 0 : says.height();
                name = name(pen, room, foot - fast - 4 - (pad + tall + 2), 10f);
                // No room for both in words: the fast keeps its mark, beside the date, and the name stands whole.
                if (!name.whole()) {
                    says = null;
                    name = name(pen, room, foot - (pad + tall), 8.5f);
                }
            }
            if (says != null) WidgetFaces.fast(pen, day, says, pad, foot, 12);
            float across = tall * WidgetArt.SHAPE;
            String number = String.valueOf(now.get(Calendar.DAY_OF_MONTH));
            if (tiny) {
                // One line for the day, so that the name has the rest.
                WidgetPen.Words figure = pen.set(number, 22, WidgetPen.STRONG, pen.look.ink, room, 1);
                pen.put(figure, pad, pad - 4);
                float start = pad + pen.wide(number, 22, WidgetPen.STRONG) + 5;
                WidgetPen.Words when = pen.set(WidgetFaces.weekday(context, now), 13, WidgetPen.REGULAR, pen.look.quiet, room - start + pad, 1);
                float base = pad - 4 + figure.layout.getLineBaseline(0);
                pen.put(when, start, base - when.layout.getLineBaseline(0));
                if (says == null) {
                    float mark = 8;
                    pen.block(pen.box(pen.w - pad - mark, base - mark - 1, mark, mark), mark / 2, WidgetFaces.fastColor(pen.look, day));
                }
            } else {
                WidgetPen.Words figure = pen.figure(number, tall * 0.72f, pen.look.ink, room - across - 6);
                pen.put(figure, pad, pad - figure.size * 0.11f);
                WidgetPen.Words when = pen.fit(WidgetFaces.weekday(context, now), 13, 10, WidgetPen.REGULAR, pen.look.quiet, room - across - 6, 16, 1);
                pen.put(when, pad, pad + tall - when.height());
                if (says == null && !WidgetData.fastBadge(pen.context, day).isEmpty()) {
                    float mark = 8;
                    pen.block(pen.box(pad + when.reach() + 6, pad + tall - (when.height() + mark) / 2, mark, mark), mark / 2, WidgetFaces.fastColor(pen.look, day));
                }
                if (!icon.none()) plate(pen, pen.box(pen.w - pad - across, pad, across, tall));
            }
            pen.put(name, pad, pad + tall + (tiny ? 2 : 8));
        }

        private WidgetPen.Words name(WidgetPen pen, float room, float height, float least) {
            return pen.fit(saint, 19, least, WidgetPen.STRONG, pen.look.ink, room, height, 6);
        }

        private void large(WidgetPen pen) {
            float pad = 20f;
            float foot = pen.h - pad;
            float fast = WidgetFaces.fast(pen, day, pad, foot, pen.w - 2 * pad, 15);
            // The icon is half the card, and lower where the day's name is long: as low as the day's own words beside it.
            float tall = 0;
            WidgetPen.Words name = null;
            for (float share : new float[] {0.5f, 0.45f, 0.4f}) {
                tall = Math.min(pen.h * 0.5f, Math.max(104f, pen.h * share));
                name = pen.fit(saint, 28, share == 0.5f ? 15 : 12, WidgetPen.STRONG, pen.look.ink, pen.w - 2 * pad, foot - fast - 10 - (pad + tall + 14), 4);
                if (name.whole()) break;
            }
            String number = String.valueOf(now.get(Calendar.DAY_OF_MONTH));
            String says = WidgetFaces.weekdayLong(context, now) + "\n" + WidgetFaces.month(context, now);
            if (icon.none()) {
                // Without an icon the day's number takes its place: a calendar's leaf beside it would say the day twice.
                float room = pen.w - 2 * pad;
                WidgetPen.Words when = pen.fit(says, 17, 12, WidgetPen.REGULAR, pen.look.quiet, room, 60, 3);
                WidgetPen.Words figure = pen.figure(number, (tall - when.height()) * 0.94f, pen.look.ink, room);
                pen.put(figure, pad, pad - figure.size * 0.11f);
                pen.put(when, pad, pad + tall - when.height());
            } else {
                float across = Math.min(tall * 0.8f, pen.w * 0.44f);
                plate(pen, pen.box(pad, pad, across, tall));
                float start = pad + across + 16;
                float room = pen.w - start - pad;
                pen.put(pen.figure(number, 72, pen.look.ink, room), start, pad - 8);
                pen.put(pen.fit(says, 17, 12, WidgetPen.REGULAR, pen.look.quiet, room, 60, 3), start, pad + 66);
            }
            float top = pad + tall + 14;
            pen.put(name, pad, top);
            note(pen, 15, pad, top + name.height() + 4, pen.w - 2 * pad, foot - fast - 10);
        }

        /** Who the saint was, "last of the Twelve", where the card has room for the whole of it. */
        private void note(WidgetPen pen, float size, float start, float top, float room, float foot) {
            String note = WidgetData.text(day, "note");
            if (note.isEmpty() || foot - top < 18) return;
            WidgetPen.Words says = pen.fit(note, size, 12, WidgetPen.REGULAR, pen.look.quiet, room, foot - top, 2);
            if (says.whole()) pen.put(says, start, top);
        }
    }

    // ── The week ────────────────────────────────────────────────────────

    /** Seven days from today: today filled, a red mark under each fast day, today's saint and fast beneath. */
    static final class WeekFace extends WidgetFace {
        private final Context context;
        private final JSONObject day;

        WeekFace(Context context, JSONObject day) {
            super("calendar", WidgetData.label(context, "thisWeek", "This week"), WidgetData.text(day, "saint"), WidgetData.fastBadge(context, day));
            this.context = context;
            this.day = day;
        }

        /** The large card: a line for each day, its name and the saint of it, a red mark by each fast. */
        private void list(WidgetPen pen) {
            float side = 12f;
            float pad = 20f;
            float mark = 7f;
            float all = pen.h - 2 * side;
            float step = all / 7f;
            float size = Math.min(24f, step * 0.5f);
            Calendar[] dates = new Calendar[7];
            JSONObject[] days = new JSONObject[7];
            // As wide as the widest day of the seven, number and name.
            float column = 50f;
            for (int i = 0; i < 7; i++) {
                dates[i] = Calendar.getInstance();
                dates[i].add(Calendar.DAY_OF_MONTH, i);
                days[i] = WidgetData.day(context, WidgetClock.key(dates[i]));
                column = Math.max(column, pen.wide(String.valueOf(dates[i].get(Calendar.DAY_OF_MONTH)), size, WidgetPen.STRONG) + 7 + pen.wide(WidgetFaces.weekday(context, dates[i]), 12, WidgetPen.REGULAR));
            }
            column = Math.min(column, pen.w * 0.3f);
            float from = pad + column + 10;
            float room = pen.w - from - pad - mark - 10;
            // A name too long for a seventh of the card takes what shorter ones leave: the Nativity's own has 73 letters.
            WidgetPen.Words[] saints = new WidgetPen.Words[7];
            float[] tall = new float[7];
            for (float[] most : new float[][] {{16, 12}, {16, 10.5f}, {13, 9.5f}, {11.5f, 9.5f}, {10.5f, 8.5f}}) {
                for (int i = 0; i < 7; i++) {
                    String saint = WidgetData.text(days[i], "saint");
                    int ink = i == 0 ? pen.look.on : pen.look.ink;
                    saints[i] = pen.fit(saint, most[0], Math.min(most[0], 11.5f), WidgetPen.STRONG, ink, room, step - 2, 2);
                    if (!saints[i].stands(step)) saints[i] = pen.fit(saint, most[1], Math.min(most[1], 9.5f), WidgetPen.STRONG, ink, room, 64, 4);
                    tall[i] = Math.max(size * 1.25f, saints[i].whole() ? saints[i].height() + 3 : 0);
                }
                if (WidgetFaces.sum(tall) <= all) break;
            }
            // Where not even that stands, the longest is left out, and never today's.
            while (WidgetFaces.sum(tall) > all) {
                int longest = 1;
                for (int i = 2; i < 7; i++) if (tall[i] > tall[longest]) longest = i;
                if (saints[longest] == null) break;
                saints[longest] = null;
                tall[longest] = size * 1.25f;
            }
            WidgetFaces.share(tall, all);
            float top = side;
            for (int i = 0; i < 7; i++) {
                boolean today = i == 0;
                int ink = today ? pen.look.on : pen.look.ink;
                if (today) pen.block(pen.box(side, top, pen.w - 2 * side, tall[i]), 14, pen.look.accent);
                String number = String.valueOf(dates[i].get(Calendar.DAY_OF_MONTH));
                WidgetPen.Words figure = pen.set(number, size, WidgetPen.STRONG, ink, column, 1);
                float base = top + tall[i] / 2 + size * 0.35f;
                pen.put(figure, pad, base - figure.layout.getLineBaseline(0));
                float start = pad + pen.wide(number, size, WidgetPen.STRONG) + 5;
                WidgetPen.Words name = pen.fit(WidgetFaces.weekday(context, dates[i]), 12, 9, WidgetPen.REGULAR, today ? pen.look.on : pen.look.quiet, pad + column - start, 18, 1);
                pen.put(name, start, base - name.layout.getLineBaseline(0));
                if (saints[i] != null && saints[i].whole()) pen.put(saints[i], from, top + (tall[i] - saints[i].height()) / 2);
                if (days[i] != null && WidgetData.isFast(days[i])) {
                    pen.block(pen.box(pen.w - pad - mark, top + (tall[i] - mark) / 2, mark, mark), mark / 2, today ? pen.look.on : pen.look.red);
                }
                top += tall[i];
            }
        }

        @Override
        void words(WidgetPen pen) {
            if (WidgetFaces.large(pen)) {
                list(pen);
                return;
            }
            float pad = WidgetFaces.pad(pen);
            boolean wide = pen.w >= 240f;
            float side = wide ? pad * 0.7f : pad * 0.6f;
            float step = (pen.w - 2 * side) / 7f;
            float number = Math.min(21f, step * 0.5f);
            float name = Math.min(12f, step * 0.3f);
            float top = side;
            float foot = pen.h - pad;
            WidgetPen.Words badge = WidgetFaces.fastWords(pen, day, pen.w - 2 * pad, wide ? 13 : 12, 2);
            float fast = badge == null ? 0 : badge.height();
            // The strip stands lower where the day's name is long.
            float tall = 0;
            float from = 0;
            WidgetPen.Words saint = null;
            for (float share : new float[] {0.52f, 0.46f, 0.4f}) {
                tall = Math.min(pen.h * share, number * 1.3f + name * 1.3f + 30);
                from = top + tall + (share < 0.5f ? 6 : wide ? 10 : 8);
                saint = pen.fit(WidgetData.text(day, "saint"), 19, share < 0.5f ? 10.5f : 12, WidgetPen.STRONG, pen.look.ink,
                        pen.w - 2 * pad, foot - fast - 4 - from, 5);
                if (saint.stands(foot - fast - from)) break;
            }
            number = Math.min(number, tall * 0.34f);
            for (int i = 0; i < 7; i++) {
                Calendar c = Calendar.getInstance();
                c.add(Calendar.DAY_OF_MONTH, i);
                JSONObject that = WidgetData.day(context, WidgetClock.key(c));
                boolean today = i == 0;
                RectF box = pen.box(side + i * step, top, step, tall);
                box.inset(step * 0.05f, 0);
                if (today) pen.block(box, Math.min(14f, step * 0.34f), pen.look.accent);
                String short3 = WidgetFaces.weekday(context, c);
                String says = wide && pen.wide(short3, name, WidgetPen.REGULAR) <= step * 0.94f ? short3 : WidgetFaces.weekdayLetter(context, c);
                float cx = box.centerX();
                float size = wide ? name : Math.min(12f, step * 0.5f);
                pen.middle(says, size, WidgetPen.REGULAR, today ? pen.look.on : pen.look.quiet, cx, top + tall * 0.29f);
                pen.middle(String.valueOf(c.get(Calendar.DAY_OF_MONTH)), number, WidgetPen.STRONG, today ? pen.look.on : pen.look.ink, cx, top + tall * 0.29f + number * (tall < 56 ? 1.12f : 1.25f));
                if (that != null && WidgetData.isFast(that)) {
                    float dot = Math.max(4f, Math.min(6f, step * 0.16f));
                    // On today's own filled plate the mark takes that plate's ink; the words beneath say the fast.
                    pen.block(new RectF(cx - dot / 2, top + tall * 0.83f - dot / 2, cx + dot / 2, top + tall * 0.83f + dot / 2), dot / 2, today ? pen.look.on : pen.look.red);
                }
            }
            if (badge != null) WidgetFaces.fast(pen, day, badge, pad, foot, wide ? 13 : 12);
            // The week is what this face is for: where the name has no room whole, the day's fast stands alone.
            if (saint.stands(foot - fast - from)) pen.put(saint, pad, from);
        }
    }
}
