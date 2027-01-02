package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;

import androidx.core.graphics.PathParser;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;

/**
 * What a face shows besides its words: the app's own drawings printed in the
 * look's two colors, an icon whole in its frame, the streak's flame, and the
 * few small marks.
 *
 * <p>Every picture is a file the app already carries (public/ in the APK's
 * assets), so a widget shows what the app shows and adds nothing to it.
 */
final class WidgetArt {

    private WidgetArt() {}

    // ── The drawings ────────────────────────────────────────────────────

    /** Where a drawing falls away into the ground, so that words can stand there. */
    static final int MELT_NONE = 0;
    static final int MELT_START = 1;
    static final int MELT_FOOT = 2;

    /**
     * A drawing of the app in the look's own two colors: what is dark in it
     * takes the ground, what is light takes the ink, and in a light look the
     * other way round, its light lifted (system.md, "Pictures"). It fills
     * `box`, `focus` being the place of the drawing (0 to 1, across and down)
     * that stays in the middle where it must be cut, and melts away on one side.
     */
    static void drawing(WidgetPen pen, String asset, RectF box, float focusX, float focusY, int melt, float from, float to) {
        Bitmap file = read(pen.context, asset, 1400);
        if (file == null) return;
        Canvas canvas = pen.canvas;
        WidgetLook look = pen.look;
        RectF room = new RectF(box);
        room.inset(-1f, -1f);
        int layer = canvas.saveLayer(room, null);
        Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.DITHER_FLAG | Paint.ANTI_ALIAS_FLAG);
        paint.setColorFilter(print(look));
        canvas.drawBitmap(file, cut(file, box, focusX, focusY, 0f), box, paint);
        if (melt != MELT_NONE) {
            Paint away = new Paint();
            away.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.DST_IN));
            int[] shades = {0x00000000, 0x1C000000, 0x8C000000, 0xE6000000, 0xFF000000};
            float[] stops = {0f, 0.2f, 0.52f, 0.8f, 1f};
            LinearGradient g;
            if (melt == MELT_FOOT) {
                g = new LinearGradient(0, box.top + box.height() * to, 0, box.top + box.height() * from, shades, stops, Shader.TileMode.CLAMP);
            } else {
                float x0 = pen.rtl ? box.right - box.width() * from : box.left + box.width() * from;
                float x1 = pen.rtl ? box.right - box.width() * to : box.left + box.width() * to;
                g = new LinearGradient(x0, 0, x1, 0, shades, stops, Shader.TileMode.CLAMP);
            }
            away.setShader(g);
            // A little past the box: a layer's last row of points is half a point wide, and would stay as a hairline.
            RectF over = new RectF(box);
            over.inset(-2f, -2f);
            canvas.drawRect(over, away);
        }
        canvas.restoreToCount(layer);
    }

    /** The two inks as one filter: each channel runs from the one color to the other with the drawing's light. */
    private static ColorMatrixColorFilter print(WidgetLook look) {
        int dark = look.light ? look.ink : look.ground;
        int lit = look.light ? look.ground : look.ink;
        // A light look lifts the drawing's light, or the page would turn to mud; a dark one leaves it a little under white.
        float gain = look.light ? 1.9f : 0.94f;
        float lift = look.light ? 0.1f : 0f;
        float[] m = new float[20];
        row(m, 0, Color.red(dark), Color.red(lit), gain, lift);
        row(m, 1, Color.green(dark), Color.green(lit), gain, lift);
        row(m, 2, Color.blue(dark), Color.blue(lit), gain, lift);
        m[18] = 1f;
        return new ColorMatrixColorFilter(new ColorMatrix(m));
    }

    private static void row(float[] m, int channel, int dark, int lit, float gain, float lift) {
        float span = (lit - dark) / 255f * gain;
        int at = channel * 5;
        m[at] = 0.299f * span;
        m[at + 1] = 0.587f * span;
        m[at + 2] = 0.114f * span;
        m[at + 4] = dark + (lit - dark) * lift;
    }

    /** The part of a picture that fills a box of this shape, with its focus kept as near the middle as its edges allow. */
    private static Rect cut(Bitmap file, RectF box, float focusX, float focusY, float from) {
        float aspect = box.width() / Math.max(1f, box.height());
        int w = file.getWidth();
        int head = Math.round(file.getHeight() * from);
        int h = file.getHeight() - head;
        int cutW = Math.min(w, Math.round(h * aspect));
        int cutH = Math.min(h, Math.round(w / aspect));
        int x = Math.max(0, Math.min(w - cutW, Math.round(w * focusX - cutW / 2f)));
        int y = Math.max(0, Math.min(h - cutH, Math.round(h * focusY - cutH / 2f)));
        return new Rect(x, head + y, x + cutW, head + y + cutH);
    }

    // ── Icons ───────────────────────────────────────────────────────────

    /** The line round an icon and the dark breath inside it, as round the day's saint on Today. */
    private static final float FRAME = 1.5f;
    private static final float BREATH = 3f;

    /** A frame's width for its height, at the least: four to five, which holds the face in every icon the app has of one saint. */
    static final float SHAPE = 0.8f;

    /**
     * An icon in its frame, as it is: never toned, never melted, nothing ever
     * written on it. Cut to the frame's shape it keeps its upper part, where
     * the face is, and never loses its sides, where a face can stand too: in
     * a room too narrow for its height the frame is lower, and begins where
     * the room does. False when the app has no such file.
     */
    static boolean icon(WidgetPen pen, WidgetIcon icon, RectF room, float focusY) {
        Bitmap file = icon.none() ? null : read(pen.context, icon.path, 900);
        if (file == null) return false;
        RectF frame = framed(room, file.getWidth() / (file.getHeight() * (1f - icon.from)));
        float corner = Math.min(14f, frame.width() * 0.16f);
        RectF line = new RectF(frame);
        line.inset(FRAME / 2, FRAME / 2);
        pen.edge(line, corner, FRAME, pen.look.ink);
        RectF inside = new RectF(frame);
        inside.inset(FRAME + BREATH, FRAME + BREATH);
        float round = Math.max(4f, corner - FRAME - BREATH + 1f);
        Path hole = new Path();
        hole.addRoundRect(inside, round, round, Path.Direction.CW);
        Canvas canvas = pen.canvas;
        // A clip's edge is not smoothed, so the picture is laid down first and its corners are taken off after.
        int layer = canvas.saveLayer(inside, null);
        Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.DITHER_FLAG | Paint.ANTI_ALIAS_FLAG);
        canvas.drawBitmap(file, cut(file, inside, 0.5f, focusY, icon.from), inside, paint);
        Paint off = new Paint(Paint.ANTI_ALIAS_FLAG);
        Path outside = new Path();
        outside.addRect(inside, Path.Direction.CW);
        outside.op(hole, Path.Op.DIFFERENCE);
        off.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.CLEAR));
        canvas.drawPath(outside, off);
        canvas.restoreToCount(layer);
        return true;
    }

    /** The frame in its room. A picture wider than it is tall is of several saints side by side, and keeps its whole width. */
    private static RectF framed(RectF room, float picture) {
        float tall = room.width() / SHAPE;
        if (picture > 1.1f) tall = (room.width() - 2 * (FRAME + BREATH)) / picture + 2 * (FRAME + BREATH);
        return new RectF(room.left, room.top, room.right, Math.min(room.bottom, room.top + tall));
    }

    // ── Files ───────────────────────────────────────────────────────────

    private static String lastPath;
    private static Bitmap last;

    /** A picture of the app's bundle, read no larger than it is needed, or null. The last one read is kept for the next size. */
    static synchronized Bitmap read(Context context, String path, int longest) {
        if (path == null || !path.startsWith("public/") || path.contains("..")) return null;
        if (path.equals(lastPath) && last != null) return last;
        Bitmap decoded = null;
        try {
            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            try (InputStream in = context.getAssets().open(path)) {
                BitmapFactory.decodeStream(in, null, bounds);
            }
            BitmapFactory.Options options = new BitmapFactory.Options();
            options.inSampleSize = 1;
            while (Math.max(bounds.outWidth, bounds.outHeight) / (options.inSampleSize * 2) >= longest) options.inSampleSize *= 2;
            try (InputStream in = context.getAssets().open(path)) {
                decoded = BitmapFactory.decodeStream(in, null, options);
            }
        } catch (Exception | OutOfMemoryError e) {
            // A picture missing from this build is a face without one, never an empty widget.
        }
        lastPath = path;
        last = decoded;
        return decoded;
    }

    // ── The flame ───────────────────────────────────────────────────────

    /** The flame's own box, and where its inner fires stand from (lib/streak/flames.ts). */
    private static final float FLAME_W = 32f;
    private static final float FLAME_H = 40f;
    private static final float FOOT_X = 16f;
    private static final float FOOT_Y = 38.4f;

    /** The first flame, for a phone the app has not handed the reader's own to yet. */
    private static final String SPARK = "{\"outer\":\"M16 1.5C17.4 7.4 21.6 10.9 24.9 15.2C27.9 19.1 29.5 22.6 29.5 26.6C29.5 34.1 23.5 39 16 39C8.5 39 2.5 34.1 2.5 26.6C2.5 21.9 4.4 18.3 7.6 15.3C7.9 18.5 9.4 20.6 11.8 21.9C11 14.7 12.6 7.6 16 1.5Z\","
            + "\"outerStops\":[[0,\"#ff6a4d\"],[0.55,\"#e8322b\"],[1,\"#a3161d\"]],"
            + "\"core\":{\"d\":\"M16.6 17.5C17.5 21 20.8 23.1 20.8 27.6C20.8 31.2 18.6 33.6 16 33.6C13.4 33.6 11.2 31.4 11.2 28.2C11.2 25.8 12.4 24.2 13.9 22.8C14.1 24.3 14.8 25.3 15.9 25.8C15.4 22.9 15.6 20.1 16.6 17.5Z\",\"stops\":[[0,\"#ffe1d6\"],[1,\"#ff7a66\"]]}}";

    /**
     * The reader's flame, as the app draws it. Kept today it burns whole. Not
     * kept yet, its shape stands empty in the flame's own line with a small
     * fire low in it, which says what is missing and that it can be had.
     */
    static void flame(WidgetPen pen, JSONObject own, boolean kept, float left, float top, float height) {
        JSONObject paint = own;
        try {
            if (paint == null) paint = new JSONObject(SPARK);
            Canvas canvas = pen.canvas;
            canvas.save();
            canvas.translate(left, top);
            canvas.scale(height / FLAME_H, height / FLAME_H);
            if (kept) {
                fire(canvas, paint);
            } else {
                Path shape = PathParser.createPathFromPathData(WidgetData.text(paint, "outer"));
                Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
                p.setColor(pen.look.fill);
                canvas.drawPath(shape, p);
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(1.4f);
                p.setStrokeJoin(Paint.Join.ROUND);
                p.setColor(pen.look.red);
                canvas.drawPath(shape, p);
                canvas.scale(0.5f, 0.5f, FOOT_X, FOOT_Y - 1.2f);
                fire(canvas, paint);
            }
            canvas.restore();
        } catch (Exception e) {
            // No flame is better than no widget: the count still stands.
        }
    }

    static float flameWidth(float height) {
        return height * FLAME_W / FLAME_H;
    }

    private static void fire(Canvas canvas, JSONObject paint) throws Exception {
        String outer = WidgetData.text(paint, "outer");
        layer(canvas, outer, paint.getJSONArray("outerStops"), 1f, FOOT_Y);
        JSONObject mid = paint.optJSONObject("mid");
        if (mid != null) layer(canvas, outer, mid.getJSONArray("stops"), (float) mid.getDouble("scale"), FOOT_Y);
        JSONObject core = paint.getJSONObject("core");
        layer(canvas, WidgetData.text(core, "d"), core.getJSONArray("stops"),
                (float) core.optDouble("scale", 1), (float) core.optDouble("footY", FOOT_Y));
    }

    private static void layer(Canvas canvas, String d, JSONArray stops, float scale, float foot) throws Exception {
        Path path = PathParser.createPathFromPathData(d);
        if (scale != 1f) {
            Matrix m = new Matrix();
            m.setScale(scale, scale, FOOT_X, foot);
            path.transform(m);
        }
        RectF box = new RectF();
        path.computeBounds(box, true);
        int[] colors = new int[stops.length()];
        float[] at = new float[stops.length()];
        for (int i = 0; i < colors.length; i++) {
            at[i] = (float) stops.getJSONArray(i).getDouble(0);
            colors[i] = Color.parseColor(stops.getJSONArray(i).getString(1));
        }
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.DITHER_FLAG);
        p.setShader(new LinearGradient(0, box.top, 0, box.bottom, colors, at, Shader.TileMode.CLAMP));
        canvas.drawPath(path, p);
    }

    // ── The marks ───────────────────────────────────────────────────────

    /** A check in a box of `size`, its corner at left and top. */
    static void check(WidgetPen pen, float left, float top, float size, float width, int color) {
        Path p = new Path();
        p.moveTo(left + size * 0.27f, top + size * 0.53f);
        p.lineTo(left + size * 0.43f, top + size * 0.68f);
        p.lineTo(left + size * 0.74f, top + size * 0.35f);
        pen.stroke(p, width, color);
    }

    /** An arrow onward, in the language's own direction. */
    static void arrow(WidgetPen pen, float cx, float cy, float size, float width, int color) {
        float s = pen.rtl ? -1 : 1;
        Path p = new Path();
        p.moveTo(cx - s * size / 2, cy);
        p.lineTo(cx + s * size / 2, cy);
        p.moveTo(cx + s * size * 0.08f, cy - size * 0.42f);
        p.lineTo(cx + s * size / 2, cy);
        p.lineTo(cx + s * size * 0.08f, cy + size * 0.42f);
        pen.stroke(p, width, color);
    }

    /** The Orthodox cross, whole, in one color, its foot bar slanting one way in every language (components/ui/icons/tab/OrthodoxCross.tsx). */
    static void cross(WidgetPen pen, float cx, float top, float height, float weight, int color) {
        float u = height / 17.2f;
        Path p = new Path();
        p.moveTo(cx, top);
        p.lineTo(cx, top + height);
        p.moveTo(cx - 2.7f * u, top + 3.7f * u);
        p.lineTo(cx + 2.7f * u, top + 3.7f * u);
        p.moveTo(cx - 6.2f * u, top + 7.4f * u);
        p.lineTo(cx + 6.2f * u, top + 7.4f * u);
        p.moveTo(cx - 3.4f * u, top + 12.1f * u);
        p.lineTo(cx + 3.4f * u, top + 14.3f * u);
        pen.stroke(p, weight, color);
    }
}
