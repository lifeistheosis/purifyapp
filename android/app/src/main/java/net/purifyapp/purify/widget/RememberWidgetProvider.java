package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.ReplacementSpan;

import org.json.JSONObject;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Remember the verse (1.9, docs/WIDGETS.md, the `remember` entry): one of
 * the reader's saved verses a day, at its step, as the card on Today asks
 * it: its longer words covered, each word as its first letter, or no words at
 * all once it is said from memory. A covered word is a quiet plate as wide as
 * the word, so the verse keeps its shape, and three marks say which step it
 * is. The words are checked on the card, so a tap opens Today.
 *
 * <p>The app works out the next seven days' faces (lib/widget/remember.ts),
 * since a widget cannot run the schedule; this looks up today's and draws
 * it. Every word arrives finished, in the app's language. A day with
 * nothing due has a face too: the verse that comes back first, by its
 * reference, and when (build 89, note 18). A day with no face (the app not
 * opened for a week) is the plain line every widget has for that, and no
 * verse saved asks for one.
 */
public class RememberWidgetProvider extends PurifyWidgetProvider {

    @Override
    protected String family() {
        return "remember";
    }

    @Override
    WidgetFace face(Context context, int id, String variant) {
        JSONObject entry = WidgetData.handed(context, "remember");
        if (entry == null) return null;
        if (entry.optBoolean("none", false)) {
            return new PlainFace("today", WidgetData.label(context, "rememberNone", "Save a verse to remember it here."));
        }
        JSONObject days = entry.optJSONObject("days");
        JSONObject face = days == null ? null : days.optJSONObject(WidgetClock.today());
        if (WidgetData.text(face, "ref").isEmpty()) return null;
        return new VerseToRemember(WidgetData.label(context, "rememberTitle", "Remember the verse"), face);
    }

    static final class VerseToRemember extends WidgetFace {
        private final String eyebrow;
        private final String ref;
        private final String words;
        private final String line;
        private final int step;
        private final boolean done;

        VerseToRemember(String eyebrow, JSONObject face) {
            super("today", eyebrow, WidgetData.text(face, "ref"), WidgetData.text(face, "words").replaceAll("_+", "…"), WidgetData.text(face, "line"));
            this.eyebrow = eyebrow;
            this.ref = WidgetData.text(face, "ref");
            this.words = WidgetData.text(face, "words").trim();
            this.line = WidgetData.text(face, "line");
            this.step = face.optInt("step", 0);
            this.done = face.optBoolean("done", false);
        }

        @Override
        void words(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            boolean wide = pen.w >= 240f;
            boolean large = WidgetFaces.large(pen);
            float room = pen.w - 2 * pad;

            // The head: the verse's place, and how far the reader has come with it.
            float marks = 0;
            float headSize = large ? 24 : wide ? 18 : 16;
            if (done) {
                marks = headSize * 1.5f;
                WidgetFaces.round(pen, pen.rtl ? pad + marks / 2 : pen.w - pad - marks / 2, pad + marks / 2, marks, true);
            } else if (step > 0 && !words.isEmpty() && fits(pen, room, false)) {
                marks = wide ? 60 : 34;
                float each = (marks - 8) / 3;
                for (int i = 0; i < 3; i++) {
                    pen.block(pen.box(pen.w - pad - marks + i * (each + 4), pad + headSize * 0.5f, each, 4), 2, i < step ? pen.look.accent : pen.look.line);
                }
            }
            float top = pad;
            if (words.isEmpty() || !fits(pen, room, false)) {
                fromMemory(pen, pad, room);
                return;
            }
            WidgetPen.Words head = pen.stand(ref, headSize, 11.5f, WidgetPen.STRONG, pen.look.ink, room - marks - 8, headSize * 2.8f, 2);
            pen.put(head, pad, top);
            top += head.height() + (wide ? 8 : 6);

            float foot = pen.h - pad;
            CharSequence verse = covered(words, pen.look);
            WidgetPen.Words body = null;
            if (wide && !line.isEmpty() && fits(pen, room, true)) {
                WidgetPen.Words says = pen.fit(line, large ? 15 : 13, 11, WidgetPen.REGULAR, pen.look.quiet, room, 32, 2);
                body = pen.fit(verse, large ? 32 : 26, 13, WidgetPen.REGULAR, pen.look.ink, room, foot - says.height() - 8 - top, 30);
                // The line gives way where it would leave the verse too small to read, or cut.
                if (says.whole() && body.whole()) pen.put(says, pad, foot - says.height());
                else body = null;
            }
            if (body == null) body = pen.stand(verse, large ? 32 : 26, 10.5f, WidgetPen.REGULAR, pen.look.ink, room, foot - top, 30);
            pen.put(body, pad, top);
        }

        /** Whether the verse has room to stand whole, at letters that can be read. */
        private boolean fits(WidgetPen pen, float room, boolean lined) {
            float taken = (lined ? 58 : pen.w >= 240f ? 33 : 27) + 2 * WidgetFaces.pad(pen);
            return pen.fit(covered(words, pen.look), 11, 10.5f, WidgetPen.REGULAR, pen.look.ink, room, pen.h - taken, 30).whole();
        }

        /** No words to show, or no room for them: the verse's place alone, as large as it goes, and what to do. */
        private void fromMemory(WidgetPen pen, float pad, float room) {
            WidgetPen.Words over = pen.stand(eyebrow, 13, 11, WidgetPen.REGULAR, pen.look.quiet, room, 34, 2);
            pen.put(over, pad, pad);
            float foot = pen.h - pad;
            WidgetPen.Words says = pen.fit(line, WidgetFaces.large(pen) ? 17 : 14, 11, WidgetPen.REGULAR, pen.look.quiet, room, pen.h * 0.3f, 3);
            // The line asks for what the card shows: with the words left out for want of room it would ask for nothing.
            if (words.isEmpty() && says.whole()) {
                pen.put(says, pad, foot - says.height());
                foot -= says.height() + 4;
            }
            WidgetPen.Words place = pen.stand(ref, 44, 14, WidgetPen.STRONG, pen.look.ink, room, foot - pad - over.height() - 6, 3);
            pen.put(place, pad, foot - place.height());
        }
    }

    /** A run of "_" is a covered word; a letter before it is the one the second step leaves. */
    private static final Pattern COVERED = Pattern.compile("(\\p{L}\\p{M}*)?_+");

    /** The verse with each covered word as a plate. */
    static CharSequence covered(String words, WidgetLook look) {
        SpannableString verse = new SpannableString(words);
        Matcher m = COVERED.matcher(words);
        while (m.find()) verse.setSpan(new Plate(look.fill), m.start(), m.end(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        return verse;
    }

    /** A covered word: as wide as its letters, on the look's own fill, with its first letter where the step leaves it. */
    private static final class Plate extends ReplacementSpan {
        private final int fill;

        Plate(int fill) {
            this.fill = fill;
        }

        @Override
        public int getSize(Paint paint, CharSequence text, int start, int end, Paint.FontMetricsInt fm) {
            if (fm != null) paint.getFontMetricsInt(fm);
            return Math.max(2, Math.round((end - start) * paint.getTextSize() * 0.52f));
        }

        @Override
        public void draw(Canvas canvas, CharSequence text, int start, int end, float x, int top, int y, int bottom, Paint paint) {
            float size = paint.getTextSize();
            int ink = paint.getColor();
            RectF plate = new RectF(x + size * 0.03f, y - size * 0.86f, x + getSize(paint, text, start, end, null) - size * 0.03f, y + size * 0.2f);
            paint.setColor(fill);
            canvas.drawRoundRect(plate, size * 0.24f, size * 0.24f, paint);
            paint.setColor(ink);
            if (text.charAt(start) == '_') return;
            int letters = start;
            while (letters < end && text.charAt(letters) != '_') letters++;
            boolean right = Character.getDirectionality(text.charAt(start)) != Character.DIRECTIONALITY_LEFT_TO_RIGHT;
            float at = right ? plate.right - size * 0.2f - paint.measureText(text, start, letters) : plate.left + size * 0.2f;
            canvas.drawText(text, start, letters, at, y, paint);
        }
    }
}
