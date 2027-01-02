package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.RectF;

import org.json.JSONObject;

/**
 * The Picture family (docs/WIDGETS.md; its key is still "mosaic", the name it
 * was placed under): widgets that are there to be looked at.
 *
 * <p>The season, the default: in a season of the Church, its icon whole in
 * its frame with the season's greeting beside it (the app's words in the
 * reader's language when it handed them over, else the table's). On every
 * other day one of the app's own drawings, a new one each day, printed in the
 * look's two colors and filling the card. The cross: the cross alone. The
 * lampada: the lamp of the prayer corner, lit. A tap opens Today.
 */
public class MosaicWidgetProvider extends PurifyWidgetProvider {

    /** The app's drawings in the order they turn, and the place in each that is never cut (across and down). */
    private static final String[] DRAWINGS = {
        "start", "saints", "history", "reading", "walkthroughs", "theology", "parish", "chat", "chants", "calendar", "councils", "plus",
    };
    private static final float[][] FOCUS = {
        {0.5f, 0.52f}, {0.66f, 0.45f}, {0.55f, 0.45f}, {0.6f, 0.55f}, {0.45f, 0.45f}, {0.52f, 0.3f},
        {0.56f, 0.4f}, {0.55f, 0.45f}, {0.5f, 0.5f}, {0.5f, 0.45f}, {0.5f, 0.55f}, {0.5f, 0.5f},
    };

    @Override
    protected String family() {
        return "mosaic";
    }

    @Override
    WidgetFace face(Context context, int id, String variant) {
        if ("cross".equals(variant)) return new CrossFace(WidgetData.label(context, "variant.mosaic.cross", "The cross"));
        if ("lampada".equals(variant)) {
            return new DrawingFace(WidgetData.label(context, "variant.mosaic.lampada", "The lampada"), CountdownWidgetProvider.LAMP, 0.52f, 0.5f);
        }
        JSONObject day = WidgetData.day(context, WidgetClock.today());
        JSONObject season = day == null ? null : day.optJSONObject("season");
        String theme = WidgetData.text(season, "theme");
        if (!theme.isEmpty()) {
            String title = WidgetData.label(context, "season." + theme + ".title", WidgetData.text(season, "title"));
            String line = WidgetData.label(context, "season." + theme + ".line", WidgetData.text(season, "line"));
            return new SeasonFace(title, line, WidgetIcon.of(season), "lent".equals(theme) ? "walkthroughs" : "parish");
        }
        int turn = WidgetPieces.dayNumber() % DRAWINGS.length;
        return new DrawingFace(WidgetData.label(context, "variant.mosaic.season", "The season"),
                "public/art/" + DRAWINGS[turn] + ".v2.webp", FOCUS[turn][0], FOCUS[turn][1]);
    }

    /** One drawing, edge to edge. */
    static final class DrawingFace extends WidgetFace {
        private final String asset;
        private final float x;
        private final float y;

        DrawingFace(String says, String asset, float x, float y) {
            super("today", says);
            this.asset = asset;
            this.x = x;
            this.y = y;
        }

        @Override
        void picture(WidgetPen pen) {
            WidgetArt.drawing(pen, asset, new RectF(0, 0, pen.w, pen.h), x, y, WidgetArt.MELT_NONE, 0, 0);
        }

        @Override
        void words(WidgetPen pen) {}
    }

    /** The cross alone, in the look's ink on its ground. */
    static final class CrossFace extends WidgetFace {
        CrossFace(String says) {
            super("today", says);
        }

        @Override
        void words(WidgetPen pen) {
            float tall = Math.min(pen.h * 0.62f, pen.w * 0.8f);
            WidgetArt.cross(pen, pen.w / 2, (pen.h - tall) / 2, tall, tall * 0.062f, pen.look.ink);
        }
    }

    /** A season of the Church: its icon, and its greeting on the ground beside it or under it. */
    static final class SeasonFace extends WidgetFace {
        private final String title;
        private final String line;
        private final WidgetIcon icon;
        /** What stands for a season that has no icon in the app: the road in Lent, the church on the others. */
        private final String drawing;

        SeasonFace(String title, String line, WidgetIcon icon, String drawing) {
            super("today", title, line);
            this.title = title;
            this.line = line;
            this.icon = icon;
            this.drawing = "public/art/" + drawing + ".v2.webp";
        }

        @Override
        void picture(WidgetPen pen) {
            if (!icon.none()) return;
            if (WidgetFaces.wide(pen)) {
                float w = pen.w * 0.66f;
                WidgetArt.drawing(pen, drawing, pen.box(pen.w - w, 0, w, pen.h), 0.45f, 0.45f, WidgetArt.MELT_START, 0f, 0.5f);
            } else {
                WidgetArt.drawing(pen, drawing, new RectF(0, 0, pen.w, pen.h * 0.74f), 0.45f, 0.45f, WidgetArt.MELT_FOOT, 0.5f, 1f);
            }
        }

        @Override
        void words(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            boolean large = WidgetFaces.large(pen);
            if (WidgetFaces.wide(pen)) {
                float start = pad;
                float room = pen.w * 0.5f - pad;
                if (!icon.none()) {
                    float tall = pen.h - 2 * pad;
                    float across = tall * 0.84f;
                    if (WidgetArt.icon(pen, icon, pen.box(pad, pad, across, tall), 0.45f)) start = pad + across + Math.max(14f, pad);
                    room = pen.w - start - pad;
                }
                WidgetPen.Words under = pen.stand(line, 15, 11, WidgetPen.REGULAR, pen.look.quiet, room, 40, 2);
                WidgetPen.Words over = pen.stand(title, 30, 14, WidgetPen.STRONG, pen.look.ink, room, pen.h - 2 * pad - under.height() - 4, 4);
                float top = (pen.h - over.height() - 4 - under.height()) / 2;
                pen.put(over, start, top);
                pen.put(under, start, top + over.height() + 4);
                return;
            }
            float room = pen.w - 2 * pad;
            WidgetPen.Words under = pen.stand(line, large ? 17 : 13, 11, WidgetPen.REGULAR, pen.look.quiet, room, large ? 44 : 30, 2);
            float foot = pen.h - pad;
            pen.put(under, pad, foot - under.height());
            foot -= under.height() + 1;
            WidgetPen.Words over = pen.stand(title, large ? 32 : 19, 12, WidgetPen.STRONG, pen.look.ink, room, pen.h * 0.28f, 3);
            pen.put(over, pad, foot - over.height());
            foot -= over.height() + (large ? 14 : 8);
            if (icon.none()) return;
            float tall = foot - pad;
            // Smaller than this an icon is a stamp: the words have the card.
            if (tall < 32) return;
            if (WidgetFaces.slim(pen)) {
                WidgetArt.icon(pen, icon, pen.box(pad, pad, Math.min(room, tall * WidgetArt.SHAPE), tall), 0.42f);
                return;
            }
            float across = Math.min(tall * 0.82f, room * 0.7f);
            WidgetArt.icon(pen, icon, pen.box(pen.w - pad - across, pad, across, tall), 0.42f);
            float mark = Math.min(tall * 0.46f, large ? 64 : 34);
            WidgetArt.cross(pen, pen.rtl ? pen.w - pad - mark * 0.37f : pad + mark * 0.37f, pad + 1, mark, mark * 0.062f, pen.look.ink);
        }
    }
}
