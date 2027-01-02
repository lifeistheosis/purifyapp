package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.RectF;

import org.json.JSONObject;

import java.util.regex.Pattern;

/**
 * The My saint family (docs/WIDGETS.md): the reader's own patron saint, as
 * the app hands it over (`patron`): the icon as large as the card lets it be,
 * whole in its frame, the name on the ground beside it or under it, and the
 * days to the name day, which says so on the day itself.
 *
 * <p>The icon is drawn only when the app sends one, which it does only for an
 * icon whose rights are cleared (lib/saints/iconRights.ts); otherwise the
 * name takes the whole card. With no patron chosen it asks the reader to
 * choose one in Purify, and a tap opens the picker on the reader's own page
 * (build 89, note 17); with one, a tap opens that saint's page.
 */
public class MySaintWidgetProvider extends PurifyWidgetProvider {

    /** A saint's slug as the app's registry spells one; anything else opens Today. */
    private static final Pattern SLUG = Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");

    @Override
    protected String family() {
        return "mysaint";
    }

    @Override
    WidgetFace face(Context context, int id, String variant) {
        JSONObject patron = WidgetData.handed(context, "patron");
        String name = WidgetData.text(patron, "name");
        if (name.isEmpty()) {
            // It asks the reader to choose a saint, so a tap opens the picker
            // (lib/widget/open.ts, "patron"), not Today (build 89, note 17).
            return new PlainFace("patron", WidgetData.label(context, "chooseSaint", "Choose your saint in Purify"));
        }
        String nameDay = WidgetData.text(patron, "nameDay");
        Integer days = WidgetPieces.daysFromToday(nameDay);
        if (days != null && days < 0) {
            // The name day has gone by and the app has not been opened since.
            // The app handed over the one after it too (lib/widget/state.ts),
            // so count to that rather than ask for the app (note 85).
            String after = WidgetData.text(patron, "nameDayAfter");
            Integer daysAfter = WidgetPieces.daysFromToday(after);
            if (daysAfter != null && daysAfter >= 0) {
                nameDay = after;
                days = daysAfter;
            }
        }
        String slug = WidgetData.text(patron, "slug");
        return new SaintFace(context, SLUG.matcher(slug).matches() ? "saint/" + slug : "today", name,
                WidgetIcon.of(patron), line(context, days), days == null || days < 0 ? "" : WidgetFaces.date(context, nameDay), days != null && days == 0);
    }

    /**
     * "Name day in 57 days", or "Name day today" on the day; nothing when the
     * app knows no name day. A name day gone by with the one after it gone by
     * too (the app not opened for a year, or an entry from a build before it
     * handed over nameDayAfter) asks for the app, which knows the next one.
     */
    private static String line(Context context, Integer days) {
        if (days == null) return "";
        if (days < 0) return WidgetData.label(context, "openToRefresh", "Open Purify to refresh");
        if (days == 0) return WidgetData.label(context, "nameDayToday", "Name day today");
        String english = days == 1 ? "Name day in {n} day" : "Name day in {n} days";
        String form = WidgetPieces.form(context, "nameDayForms", days);
        return (form.isEmpty() ? WidgetData.label(context, "nameDayIn", english) : form).replace("{n}", String.valueOf(days));
    }

    static final class SaintFace extends WidgetFace {
        /** Under this height a wide card has room for the name and the count alone. */
        private static final float LOW = 132f;

        private final String eyebrow;
        private final String name;
        private final WidgetIcon icon;
        private final String line;
        private final String date;
        private final boolean today;

        SaintFace(Context context, String target, String name, WidgetIcon icon, String line, String date, boolean today) {
            super(target, WidgetData.label(context, "mySaint", "My saint"), name, line);
            this.eyebrow = WidgetData.label(context, "mySaint", "My saint");
            this.name = name;
            this.icon = icon;
            this.line = line;
            this.date = date;
            this.today = today;
        }

        @Override
        void words(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            if (WidgetFaces.wide(pen)) {
                float tall = pen.h - 2 * pad;
                float across = Math.min(tall * 0.8f, pen.w * 0.4f);
                float start = pad;
                if (WidgetArt.icon(pen, icon, pen.box(pad, pad, across, tall), 0.28f)) start = pad + across + Math.max(14f, pad);
                float room = pen.w - start - pad;
                float top = pad + 1;
                if (pen.h >= LOW) {
                    WidgetPen.Words over = pen.set(eyebrow, 13, WidgetPen.REGULAR, pen.look.quiet, room, 1);
                    pen.put(over, start, top);
                    top += over.height() + 4;
                }
                float foot = pen.h - pad - 1 - day(pen, start, pen.h - pad - 1, room, 14);
                WidgetPen.Words says = pen.stand(name, 26, 13, WidgetPen.STRONG, pen.look.ink, room, foot - 6 - top, 5);
                pen.put(says, start, top);
                return;
            }
            boolean slim = WidgetFaces.slim(pen);
            if (WidgetFaces.tiny(pen) && !slim) {
                // The smallest card is the icon itself, as one hangs on a wall. Its name is heard, and is a tap away.
                float across = Math.min(pen.w - 2 * pad, (pen.h - 2 * pad) * 0.84f);
                if (WidgetArt.icon(pen, icon, pen.box((pen.w - across) / 2, pad, across, pen.h - 2 * pad), 0.28f)) return;
            }
            boolean large = WidgetFaces.large(pen);
            float room = pen.w - 2 * pad;
            float foot = pen.h - pad;
            foot -= day(pen, pad, foot, room, large ? 17 : 13) + 2;
            WidgetPen.Words says = pen.stand(name, large ? 30 : 19, 12, WidgetPen.STRONG, pen.look.ink, room, pen.h * (icon.none() ? 0.6f : 0.27f), icon.none() ? 5 : 2);
            pen.put(says, pad, foot - says.height());
            foot -= says.height() + (large ? 16 : 8);
            // The icon stands upright, as icons do, at the end of the card's head; what the card is for stands before it.
            float tall = foot - pad;
            if (slim) {
                WidgetPen.Words over = pen.fit(eyebrow, 13, 9.5f, WidgetPen.REGULAR, pen.look.quiet, room, 20, 1);
                float head = over.height() + 8;
                // What the card is for goes before the icon does.
                if (!over.whole() || tall - head < room / WidgetArt.SHAPE) head = 0;
                float across = Math.min(room, (tall - head) * WidgetArt.SHAPE);
                if (WidgetArt.icon(pen, icon, pen.box(pad, pad + head, across, tall - head), 0.28f) && head == 0) return;
                if (over.whole()) pen.put(over, pad, pad);
                return;
            }
            float across = Math.min(tall * 0.82f, room * 0.62f);
            float left = room;
            if (WidgetArt.icon(pen, icon, pen.box(pen.w - pad - across, pad, across, tall), 0.28f)) left = room - across - 8;
            if (left < 30) return;
            WidgetPen.Words over = pen.fit(eyebrow, large ? 17 : 13, 9.5f, WidgetPen.REGULAR, pen.look.quiet, left, tall, 4);
            if (over.whole()) pen.put(over, pad, pad);
        }

        /** The name day, its foot on `foot`: the count, or on the day itself the accent's own plate. Gives back its height. */
        private float day(WidgetPen pen, float start, float foot, float room, float size) {
            if (line.isEmpty()) return 0;
            if (today) {
                float tall = size * 2.1f;
                float s = size;
                while (s > 9 && pen.wide(line, s, WidgetPen.STRONG) > room - tall) s -= 0.5f;
                RectF box = pen.box(start, foot - tall, Math.min(room, pen.wide(line, s, WidgetPen.STRONG) + tall), tall);
                pen.block(box, tall * 0.34f, pen.look.accent);
                pen.middle(line, s, WidgetPen.STRONG, pen.look.on, box.centerX(), box.centerY() + s * 0.345f);
                return tall;
            }
            String whole = date.isEmpty() || !WidgetFaces.wide(pen) || pen.h < LOW ? line : date + "\n" + line;
            WidgetPen.Words says = pen.fit(whole, size, 10.5f, WidgetPen.REGULAR, pen.look.quiet, room, size * 3.9f, WidgetFaces.wide(pen) && pen.h >= LOW ? 3 : 1);
            // One line of its own if it stands whole so; else as many as it takes.
            if (!says.whole()) says = pen.stand(whole, size, 10.5f, WidgetPen.REGULAR, pen.look.quiet, room, size * 3.9f, 3);
            pen.put(says, start, foot - says.height());
            return says.height();
        }
    }
}
