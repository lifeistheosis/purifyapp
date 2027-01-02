package net.purifyapp.purify.widget;

import android.appwidget.AppWidgetManager;
import android.os.Build;
import android.os.Bundle;
import android.util.SizeF;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * The sizes a placed widget is shown at, in dp, as the launcher says: every
 * one it names on Android 12 and newer, and before that the upright size
 * first and the one on its side second.
 */
final class WidgetSizes {

    private WidgetSizes() {}

    /** What is drawn until a launcher has said: two cells square, and four cells wide. */
    private static final SizeF SQUARE = new SizeF(160f, 160f);
    private static final SizeF WIDE = new SizeF(330f, 160f);
    /** No launcher shows one outside of these; a number beyond them is a launcher's mistake. */
    private static final float LEAST = 60f;
    private static final float MOST = 800f;
    /** As many as are drawn: upright and on its side, folded and unfolded. */
    private static final int AS_MANY = 4;

    @SuppressWarnings("deprecation")
    static List<SizeF> of(Bundle options) {
        List<SizeF> sizes = new ArrayList<>();
        if (options != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            ArrayList<SizeF> named = options.getParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES);
            if (named != null) for (SizeF size : named) add(sizes, size.getWidth(), size.getHeight());
        }
        if (sizes.isEmpty() && options != null) {
            int minW = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
            int maxW = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 0);
            int minH = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0);
            int maxH = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
            add(sizes, minW, maxH);
            add(sizes, maxW, minH);
        }
        if (sizes.isEmpty()) {
            return Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? Arrays.asList(SQUARE, WIDE) : Arrays.asList(WIDE);
        }
        return sizes;
    }

    private static void add(List<SizeF> sizes, float w, float h) {
        if (w <= 0 || h <= 0 || sizes.size() >= AS_MANY) return;
        SizeF size = new SizeF(Math.max(LEAST, Math.min(MOST, w)), Math.max(LEAST, Math.min(MOST, h)));
        if (!sizes.contains(size)) sizes.add(size);
    }
}
