package net.purifyapp.purify.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.RectF;
import android.os.Build;
import android.os.Bundle;
import android.util.ArrayMap;
import android.util.DisplayMetrics;
import android.util.SizeF;
import android.widget.RemoteViews;

import net.purifyapp.purify.R;

import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * What every Purify widget family shares: when it draws, which size it draws
 * for, and what it shows when it cannot draw.
 *
 * <p>A family says its name and hands over its face (WidgetFace); everything
 * else is here. It draws when the phone asks (placed, resized, the phone
 * restarted), when the app hands over something new (WidgetRefresh), at the
 * next local midnight, and when the phone's idea of today moves without the
 * alarm firing: a flight across a timezone, or the clock set by hand. Without
 * those a reader sees yesterday's saint.
 *
 * <p>A face is drawn at the widget's own size, in the sizes the launcher says
 * it will show it at (upright and on its side), so its letters are as large
 * as the room allows and nothing is stretched.
 */
public abstract class PurifyWidgetProvider extends AppWidgetProvider {

    /** The corner on the phones that do not round a widget themselves, the app's own card corner (Android 11 and older). */
    private static final float CORNER = 22f;
    /** A drawing is soft and needs fewer points than letters do. */
    private static final float PICTURE_SHARE = 0.6f;

    /** The family this provider draws, as docs/WIDGETS.md names it. */
    protected abstract String family();

    /** The family's face in one look, or null when there is nothing true to show. May throw; the reader then sees a plain line, never an empty card. */
    abstract WidgetFace face(Context context, int appWidgetId, String variant) throws Exception;

    /** The faces a widget turns between by itself: one for every family but Today's third look. */
    List<WidgetFace> faces(Context context, int appWidgetId, String variant) throws Exception {
        WidgetFace one = face(context, appWidgetId, variant);
        return one == null ? Collections.emptyList() : Collections.singletonList(one);
    }

    /** The hours this family's face changes at besides midnight, none for most. */
    protected int[] turnsAt() {
        return new int[0];
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) manager.updateAppWidget(id, views(context, manager.getAppWidgetOptions(id), id));
        WidgetClock.scheduleNext(context, getClass(), turnsAt());
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        manager.updateAppWidget(id, views(context, options, id));
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String action = intent.getAction();
        if (WidgetClock.ACTION_TICK.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || Intent.ACTION_DATE_CHANGED.equals(action)) {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            int[] ids = manager.getAppWidgetIds(new ComponentName(context, getClass()));
            onUpdate(context, manager, ids);
        }
    }

    @Override
    public void onDeleted(Context context, int[] ids) {
        for (int id : ids) WidgetVariants.forget(context, id);
    }

    @Override
    public void onDisabled(Context context) {
        // The last widget of this kind is gone: stop waking the phone for it.
        WidgetClock.cancel(context, getClass());
    }

    // ── Drawing ─────────────────────────────────────────────────────────

    final RemoteViews views(Context context, Bundle options, int id) {
        List<WidgetFace> faces;
        try {
            faces = faces(context, id, WidgetVariants.get(context, family(), id));
        } catch (Exception e) {
            // Fall through to the plain line: a launcher must never crash on us.
            faces = Collections.emptyList();
        }
        if (faces.isEmpty()) {
            faces = Collections.singletonList(new PlainFace("today", WidgetData.label(context, "openToRefresh", "Open Purify to refresh")));
        }

        List<SizeF> sizes = WidgetSizes.of(options);
        float sharpness = sharpness(context, sizes, faces.size());
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Map<SizeF, RemoteViews> each = new ArrayMap<>();
            for (SizeF size : sizes) each.put(size, drawn(context, id, faces, size, sharpness));
            return each.size() == 1 ? each.values().iterator().next() : new RemoteViews(each);
        }
        RemoteViews upright = drawn(context, id, faces, sizes.get(0), sharpness);
        return sizes.size() == 1 ? upright : new RemoteViews(drawn(context, id, faces, sizes.get(1), sharpness), upright);
    }

    /**
     * Points for each dp: the phone's own, or a little under where the
     * pictures together would be more than the phone takes from a widget
     * (one and a half screens of them; this keeps to half of that).
     */
    private static float sharpness(Context context, List<SizeF> sizes, int faces) {
        DisplayMetrics screen = context.getResources().getDisplayMetrics();
        double points = 0;
        for (SizeF size : sizes) points += size.getWidth() * size.getHeight();
        points *= screen.density * screen.density * faces * (1 + PICTURE_SHARE * PICTURE_SHARE);
        double most = 0.75 * screen.widthPixels * screen.heightPixels;
        return points <= most ? screen.density : (float) (screen.density * Math.sqrt(most / points));
    }

    private static RemoteViews drawn(Context context, int id, List<WidgetFace> faces, SizeF size, float sharpness) {
        WidgetLook look = WidgetLook.of(context);
        if (faces.size() == 1) return sheet(context, id, faces.get(0), size, sharpness, look, R.layout.widget_face);
        RemoteViews turning = new RemoteViews(context.getPackageName(), R.layout.widget_turning);
        turning.setInt(R.id.widget_ground, "setColorFilter", look.ground);
        turning.removeAllViews(R.id.widget_turns);
        for (WidgetFace face : faces) {
            turning.addView(R.id.widget_turns, sheet(context, id, face, size, sharpness, look, R.layout.widget_turn));
        }
        return turning;
    }

    private static RemoteViews sheet(Context context, int id, WidgetFace face, SizeF size, float sharpness, WidgetLook look, int layout) {
        RemoteViews views = new RemoteViews(context.getPackageName(), layout);
        if (layout == R.layout.widget_face) views.setInt(R.id.widget_ground, "setColorFilter", look.ground);
        views.setImageViewBitmap(R.id.widget_picture, paint(context, face, size, sharpness * PICTURE_SHARE, look, true));
        views.setImageViewBitmap(R.id.widget_words, paint(context, face, size, sharpness, look, false));
        int root = layout == R.layout.widget_face ? android.R.id.background : R.id.widget_turn;
        views.setContentDescription(root, face.says);
        views.setOnClickPendingIntent(root, WidgetOpen.tap(context, id, face.target));
        return views;
    }

    static Bitmap paint(Context context, WidgetFace face, SizeF size, float sharpness, WidgetLook look, boolean picture) {
        int w = Math.max(1, Math.round(size.getWidth() * sharpness));
        int h = Math.max(1, Math.round(size.getHeight() * sharpness));
        Bitmap bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        canvas.scale(sharpness, sharpness);
        WidgetPen pen = new WidgetPen(context, look, canvas, size.getWidth(), size.getHeight());
        if (!picture) {
            pen.roomFor(face);
            face.words(pen);
        } else {
            face.picture(pen);
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) round(canvas, size);
        }
        return bitmap;
    }

    /** Take the picture's corners off where the phone does not round them. */
    private static void round(Canvas canvas, SizeF size) {
        Path corners = new Path();
        RectF all = new RectF(0, 0, size.getWidth(), size.getHeight());
        corners.addRect(all, Path.Direction.CW);
        Path kept = new Path();
        kept.addRoundRect(all, CORNER, CORNER, Path.Direction.CW);
        corners.op(kept, Path.Op.DIFFERENCE);
        Paint off = new Paint(Paint.ANTI_ALIAS_FLAG);
        off.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.CLEAR));
        canvas.drawPath(corners, off);
    }

    /** One plain line, for a widget with nothing true to show yet: the cross, and what to do. A tap opens where the line asks the reader to go. */
    static final class PlainFace extends WidgetFace {
        private final String line;

        PlainFace(String target, String line) {
            super(target, line);
            this.line = line;
        }

        @Override
        void words(WidgetPen pen) {
            float pad = WidgetFaces.pad(pen);
            float mark = Math.min(34f, pen.h * 0.22f);
            float cx = pen.rtl ? pen.w - pad - mark * 0.37f : pad + mark * 0.37f;
            WidgetArt.cross(pen, cx, pad, mark, 2.2f, pen.look.ink);
            float room = pen.h - 2 * pad - mark - 10;
            WidgetPen.Words words = pen.fit(line, 20, 12, WidgetPen.STRONG, pen.look.ink, Math.min(260, pen.w - 2 * pad), room, 6);
            pen.put(words, pad, pen.h - pad - words.height());
        }
    }
}
