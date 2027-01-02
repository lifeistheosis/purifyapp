package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.os.Build;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextDirectionHeuristics;
import android.text.TextPaint;
import android.text.TextUtils;
import android.view.View;

import androidx.core.content.res.ResourcesCompat;

import net.purifyapp.purify.R;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * The hand every face is drawn with: a canvas measured in dp, the reader's
 * look, and the app's own letters.
 *
 * <p>Why a widget's words are drawn here and not set in text views. The phone
 * opens another app's layout with that app's fonts shut out, so a text view in
 * a widget can only ever wear the phone's own face, and it cuts what does not
 * fit with dots. Drawn here the words are in DM Sans, as large as the widget's
 * own size allows and always whole. A screen reader hears them from the
 * widget's description (WidgetFace.says).
 */
final class WidgetPen {

    static final int REGULAR = 400;
    static final int STRONG = 600;

    final Context context;
    final WidgetLook look;
    final Canvas canvas;
    /** The face's size in dp. */
    final float w;
    final float h;
    /** Whether the app's language runs from the right: a face then begins at the right edge. */
    final boolean rtl;
    /** The phone's own letter size, as far as a widget can follow it, and no further than this card has room for (roomFor). */
    private float letters;
    /** While a face is only tried: its words and the size of each. Nothing is drawn. Null when it is drawn. */
    private Map<String, Float> tried;

    private final Typeface regular;
    private final Typeface strong;
    private final boolean joined;
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG | Paint.DITHER_FLAG);

    WidgetPen(Context context, WidgetLook look, Canvas canvas, float w, float h) {
        this.context = context;
        this.look = look;
        this.canvas = canvas;
        this.w = w;
        this.h = h;
        String language = WidgetData.label(context, "language", "en");
        rtl = TextUtils.getLayoutDirectionFromLocale(new Locale(language)) == View.LAYOUT_DIRECTION_RTL;
        joined = rtl;
        letters = Math.max(0.9f, Math.min(1.3f, context.getResources().getConfiguration().fontScale));
        regular = face(context, R.font.dm_sans_regular, Typeface.NORMAL);
        strong = face(context, R.font.dm_sans_semibold, Typeface.BOLD);
    }

    /** DM Sans; a script it has no letters for is drawn in the phone's own sans at the same weight. */
    private static Typeface face(Context context, int font, int style) {
        try {
            Typeface own = ResourcesCompat.getFont(context, font);
            if (own != null) return own;
        } catch (RuntimeException e) {
            // A font that cannot be read is no reason for an empty widget.
        }
        return Typeface.defaultFromStyle(style);
    }

    /**
     * Let the words follow the phone's letters as far as this card has room:
     * as far as nothing on it gets smaller, or has to go, for the rest to
     * grow. A widget's size is fixed, so a fast said in larger letters once
     * took its room from the saint's name, and "Today" under a countdown stood
     * at half its size for a reader who had asked for more.
     */
    void roomFor(WidgetFace face) {
        if (letters <= 1f) return;
        Map<String, Float> plain = tried(face, 1f);
        for (float size = letters; size > 1.01f; size -= 0.05f) {
            if (keeps(plain, tried(face, size))) {
                letters = size;
                return;
            }
        }
        letters = 1f;
    }

    private Map<String, Float> tried(WidgetFace face, float letters) {
        WidgetPen pen = new WidgetPen(context, look, new Canvas(Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888)), w, h);
        pen.letters = letters;
        pen.tried = new HashMap<>();
        face.words(pen);
        return pen.tried;
    }

    private static boolean keeps(Map<String, Float> plain, Map<String, Float> larger) {
        for (Map.Entry<String, Float> words : plain.entrySet()) {
            Float size = larger.get(words.getKey());
            if (size == null || size < words.getValue() - 0.01f) return false;
        }
        return true;
    }

    /** Whether the words are only being tried, and not drawn. */
    private boolean only(CharSequence text, float size) {
        if (tried == null) return false;
        String says = text.toString().replace(TURN, "");
        Float before = tried.get(says);
        tried.put(says, before == null ? size : Math.min(before, size));
        return true;
    }

    // ── Words ───────────────────────────────────────────────────────────

    /** Words set at one size in one width, ready to be put down. */
    static final class Words {
        final StaticLayout layout;
        final float size;
        final float width;
        /** A word wider than the room, which the layout could only break in two. */
        boolean broken;

        Words(StaticLayout layout, float size, float width) {
            this.layout = layout;
            this.size = size;
            this.width = width;
        }

        float height() {
            return layout.getHeight();
        }

        int lines() {
            return layout.getLineCount();
        }

        /** Whether every word is there and in one piece, and the last line does not end in dots. */
        boolean whole() {
            return !broken && layout.getEllipsisCount(layout.getLineCount() - 1) == 0;
        }

        /** Whether the words are all there and no taller than the room they were given. */
        boolean stands(float room) {
            return whole() && height() <= room + 1f;
        }

        /** The widest line, in dp. */
        float reach() {
            float widest = 0;
            for (int i = 0; i < layout.getLineCount(); i++) widest = Math.max(widest, layout.getLineWidth(i));
            return widest;
        }
    }

    TextPaint ink(float size, int weight, int color) {
        TextPaint p = new TextPaint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG | Paint.LINEAR_TEXT_FLAG);
        p.setTypeface(weight >= STRONG ? strong : regular);
        p.setTextSize(size);
        p.setColor(color);
        // A title's letters stand a hair closer, and never where the letters join.
        p.setLetterSpacing(spacing(size, weight));
        return p;
    }

    private float spacing(float size, int weight) {
        return joined || weight < STRONG || size < 15f ? 0f : size >= 30f ? -0.03f : -0.012f;
    }

    /** Words at one size, in as many lines as they need. */
    Words set(CharSequence text, float size, int weight, int color, float width) {
        return set(text, size, weight, color, width, Integer.MAX_VALUE);
    }

    /** Words at one size in at most so many lines; only where even the smallest size is too much do they end in dots. */
    Words set(CharSequence text, float size, int weight, int color, float width, int maxLines) {
        int room = Math.max(1, (int) Math.floor(width));
        boolean right = TextDirectionHeuristics.FIRSTSTRONG_LTR.isRtl(text, 0, text.length());
        StaticLayout.Builder b = StaticLayout.Builder.obtain(text, 0, text.length(), ink(size, weight, color), room)
                .setIncludePad(false)
                .setLineSpacing(0f, size >= 30f ? 0.86f : size >= 20f ? 0.94f : 1f)
                .setTextDirection(TextDirectionHeuristics.FIRSTSTRONG_LTR)
                .setAlignment(right == rtl ? Layout.Alignment.ALIGN_NORMAL : Layout.Alignment.ALIGN_OPPOSITE)
                .setBreakStrategy(Layout.BREAK_STRATEGY_BALANCED)
                .setHyphenationFrequency(Layout.HYPHENATION_FREQUENCY_NONE);
        if (maxLines != Integer.MAX_VALUE) b.setMaxLines(maxLines).setEllipsize(TextUtils.TruncateAt.END);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) b.setUseLineSpacingFromFallbacks(true);
        return new Words(b.build(), size, room);
    }

    /**
     * The largest size between two at which the words stand whole in the room, no word broken in two. Only where one is
     * wider than the room may a line turn after a hyphen, which Android never does by itself: "Equal-to-the-", "Apostles".
     */
    Words fit(CharSequence text, float largest, float smallest, int weight, int color, float width, float height, int maxLines) {
        Words words = fitted(text, largest, smallest, weight, color, width, height, maxLines);
        String parts = text.toString().replace("-", "-" + TURN);
        if (!words.broken || parts.length() == text.length()) return words;
        Words turned = fitted(parts, largest, smallest, weight, color, width, height, maxLines);
        return turned.whole() ? turned : words;
    }

    /** A place where a line may turn, and nothing that is seen. */
    private static final String TURN = "\u200B";

    private Words fitted(CharSequence text, float largest, float smallest, int weight, int color, float width, float height, int maxLines) {
        float longest = 0;
        float spaced = Float.NaN;
        // The same steps at every letter size, so that a word is either as large as before or larger.
        float first = largest + (float) Math.floor(largest * (letters - 1f) * 2f) / 2f;
        for (float size = first; size > smallest; size -= 0.5f) {
            if (spacing(size, weight) != spaced) {
                spaced = spacing(size, weight);
                longest = longestWord(text, weight, color, spaced);
            }
            if (longest * size > width) continue;
            Words words = set(text, size, weight, color, width);
            if (words.height() <= height && words.lines() <= maxLines) return words;
        }
        Words least = set(text, smallest, weight, color, width);
        if (least.height() > height || least.lines() > maxLines) {
            float line = least.height() / Math.max(1, least.lines());
            int lines = Math.max(1, Math.min(maxLines, (int) Math.floor((height + 0.5f) / line)));
            least = set(text, smallest, weight, color, width, lines);
        }
        least.broken = longestWord(text, weight, color, spacing(smallest, weight)) * smallest > width + 0.5f;
        return least;
    }

    /** Words the card is for, when nothing else on it is left to give way: smaller before a word is cut or broken. */
    Words stand(CharSequence text, float largest, float smallest, int weight, int color, float width, float height, int maxLines) {
        Words words = fit(text, largest, smallest, weight, color, width, height, maxLines);
        return words.whole() ? words : fit(text, smallest, 8.5f, weight, color, width, height, maxLines + 1);
    }

    /** A number in one line, as large as its room lets it stand: a number is never cut, and never ends in dots. */
    Words figure(String number, float largest, int color, float width) {
        float size = largest;
        while (size > 9f && wide(number, size, STRONG) > Math.floor(width) - 0.5f) size -= 0.5f;
        return set(number, size, STRONG, color, width, 1);
    }

    /** The longest word's width at a size of one, so a size that would break it is never tried. */
    private float longestWord(CharSequence text, int weight, int color, float spaced) {
        TextPaint p = ink(100f, weight, color);
        p.setLetterSpacing(spaced);
        float longest = 0;
        int start = 0;
        for (int i = 0; i <= text.length(); i++) {
            if (i < text.length() && !Character.isWhitespace(text.charAt(i)) && text.charAt(i) != TURN.charAt(0)) continue;
            if (i > start) longest = Math.max(longest, Layout.getDesiredWidth(text, start, i, p));
            start = i + 1;
        }
        return longest / 100f;
    }

    /** Put words down with their start edge `start` dp in from the side the language begins at. */
    void put(Words words, float start, float top) {
        if (only(words.layout.getText(), words.size)) return;
        canvas.save();
        canvas.translate(rtl ? w - start - words.width : start, top);
        words.layout.draw(canvas);
        canvas.restore();
    }

    /** One line whose middle stands at `x`, measured from the left, its baseline at `baseline`. */
    void middle(String text, float size, int weight, int color, float x, float baseline) {
        if (only(text, size)) return;
        TextPaint p = ink(size, weight, color);
        p.setTextAlign(Paint.Align.CENTER);
        canvas.drawText(text, x, baseline, p);
    }

    float wide(String text, float size, int weight) {
        return ink(size, weight, look.ink).measureText(text);
    }

    // ── Shapes ──────────────────────────────────────────────────────────

    /** A box given by its start edge, in the language's own direction. */
    RectF box(float start, float top, float width, float height) {
        float left = rtl ? w - start - width : start;
        return new RectF(left, top, left + width, top + height);
    }

    void block(RectF box, float corner, int color) {
        paint.setShader(null);
        paint.setStyle(Paint.Style.FILL);
        paint.setColor(color);
        canvas.drawRoundRect(box, corner, corner, paint);
    }

    void edge(RectF box, float corner, float width, int color) {
        paint.setShader(null);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(width);
        paint.setColor(color);
        canvas.drawRoundRect(box, corner, corner, paint);
        paint.setStyle(Paint.Style.FILL);
    }

    /** A line drawn with a round pen: the check, the arrow, the cross. */
    void stroke(Path path, float width, int color) {
        paint.setShader(null);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(width);
        paint.setStrokeCap(Paint.Cap.ROUND);
        paint.setStrokeJoin(Paint.Join.ROUND);
        paint.setColor(color);
        canvas.drawPath(path, paint);
        paint.setStyle(Paint.Style.FILL);
    }
}
