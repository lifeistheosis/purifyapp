package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.RectF;

import org.json.JSONObject;

/**
 * The Verse family (docs/WIDGETS.md): the Verse of the Day, the verse the
 * Today screen shows, from the day table.
 *
 * <p>Two looks. Words: the verse alone, as large as the widget lets it stand,
 * with its place under it. With a picture: the open book by the window,
 * printed in the look's two colors, and the verse on the ground beside it or
 * under it. A tap opens the verse in the Bible.
 */
public class VerseWidgetProvider extends PurifyWidgetProvider {

    static final String BOOK = "public/art/bible.v2.webp";

    @Override
    protected String family() {
        return "verse";
    }

    @Override
    WidgetFace face(Context context, int id, String variant) {
        return of(context, "mosaic".equals(variant));
    }

    static WidgetFace of(Context context, boolean picture) {
        JSONObject verse = WidgetData.verse(context, WidgetClock.today());
        String text = WidgetData.text(verse, "text").trim();
        return text.isEmpty() ? null : new VerseFace(context, verse, text, picture);
    }

    static final class VerseFace extends WidgetFace {
        private final String text;
        private final String ref;
        /** A machine-translated verse's own label (TEMPORARY, lib/today/machineVerse.ts). */
        private final String note;
        private final String name;
        private final boolean picture;

        VerseFace(Context context, JSONObject verse, String text, boolean picture) {
            super(WidgetOpen.verseTarget(WidgetData.text(verse, "href")),
                    WidgetData.label(context, "verseOfTheDay", "Verse of the Day"), text,
                    WidgetData.text(verse, "ref"), WidgetData.text(verse, "note"));
            this.text = text;
            this.ref = WidgetData.text(verse, "ref");
            this.note = WidgetData.text(verse, "note");
            this.name = WidgetData.label(context, "verseOfTheDay", "Verse of the Day");
            this.picture = picture;
        }

        /**
         * How much of the face the picture takes: its end side when wide, its
         * head when not. A long verse takes the room from it, and the longest
         * all of it, so that the verse always stands whole and can be read.
         */
        private float share(WidgetPen pen) {
            if (!picture) return 0;
            boolean wide = WidgetFaces.wide(pen);
            for (float share : wide ? new float[] {0.48f, 0.42f, 0.36f} : new float[] {0.4f, 0.34f, 0.28f}) {
                if (verse(pen, share, wide ? 15f : 12.5f).whole()) return share;
            }
            return 0;
        }

        /** The verse in the room a picture of this share leaves it, never under `least`. */
        private WidgetPen.Words verse(WidgetPen pen, float share, float least) {
            float pad = WidgetFaces.pad(pen);
            boolean wide = WidgetFaces.wide(pen);
            float room = pen.w - 2 * pad - (wide ? pen.w * share : 0);
            float foot = pen.h - pad - place(pen, room).height() - Math.max(6, pad * 0.5f) - (note.isEmpty() ? 0 : note(pen, room).height() + 1);
            return pen.fit(text, WidgetFaces.large(pen) ? 34 : 27, least, WidgetPen.STRONG, pen.look.ink, room, foot - top(pen, share), 30);
        }

        private float top(WidgetPen pen, float share) {
            float pad = WidgetFaces.pad(pen);
            if (named(pen)) return pad + 25;
            return WidgetFaces.wide(pen) ? pad : Math.max(pad, pen.h * share);
        }

        /** The day's line over the verse, where the card is wide and nothing else stands on it. */
        private boolean named(WidgetPen pen) {
            return WidgetFaces.wide(pen) && !picture && pen.h >= 140 && text.length() < 200;
        }

        private WidgetPen.Words place(WidgetPen pen, float room) {
            return pen.stand(ref, 14, 12, WidgetPen.STRONG, pen.look.quiet, room, 36, 2);
        }

        /** The verse's place alone, as large as it goes, where the verse itself has no room to stand whole. */
        private void place(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            float room = pen.w - 2 * pad;
            WidgetPen.Words over = pen.stand(name, 13, 11, WidgetPen.REGULAR, pen.look.quiet, room, pen.h * 0.36f, 3);
            pen.put(over, pad, pad);
            WidgetPen.Words big = pen.stand(ref, 40, 12, WidgetPen.STRONG, pen.look.ink, room, pen.h - 2 * pad - over.height() - 6, 3);
            pen.put(big, pad, pen.h - pad - big.height());
        }

        private WidgetPen.Words note(WidgetPen pen, float room) {
            return pen.set(note, 11, WidgetPen.REGULAR, pen.look.quiet, room, 1);
        }

        @Override
        void picture(WidgetPen pen) {
            float share = share(pen);
            if (share <= 0) return;
            if (WidgetFaces.wide(pen)) {
                float w = pen.w * Math.min(0.72f, share + 0.16f);
                WidgetArt.drawing(pen, BOOK, pen.box(pen.w - w, 0, w, pen.h), pen.rtl ? 0.7f : 0.57f, 0.5f, WidgetArt.MELT_START, 0f, 0.55f);
            } else {
                float h = pen.h * Math.min(0.62f, share + 0.14f);
                WidgetArt.drawing(pen, BOOK, new RectF(0, 0, pen.w, h), 0.64f, 0.5f, WidgetArt.MELT_FOOT, 0.5f, 1f);
            }
        }

        @Override
        void words(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            float share = share(pen);
            if (share <= 0 && !verse(pen, 0, 10.5f).whole()) {
                place(pen);
                return;
            }
            float room = pen.w - 2 * pad - (WidgetFaces.wide(pen) ? pen.w * share : 0);
            float foot = pen.h - pad;
            if (!note.isEmpty()) {
                WidgetPen.Words says = note(pen, room);
                pen.put(says, pad, foot - says.height());
                foot -= says.height() + 1;
            }
            WidgetPen.Words place = place(pen, room);
            pen.put(place, pad, foot - place.height());
            foot -= place.height() + Math.max(6, pad * 0.5f);

            if (named(pen)) {
                WidgetArt.cross(pen, pen.rtl ? pen.w - pad - 5 : pad + 5, pad + 1, 14, 1.3f, pen.look.ink);
                pen.put(pen.set(name, 13, WidgetPen.REGULAR, pen.look.quiet, room - 20, 1), pad + 18, pad);
            }
            WidgetPen.Words verse = verse(pen, share, 10.5f);
            // The verse stands on its place, as a title stands on its line; without a picture over it, it begins at the top.
            pen.put(verse, pad, share > 0 ? foot - verse.height() : top(pen, share));
        }
    }
}
