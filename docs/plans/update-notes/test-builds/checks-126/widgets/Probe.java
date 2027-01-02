package net.purifyapp.purify.widget;

import android.graphics.RectF;
import java.util.ArrayList;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Map;

/** The checker's probe: says when words end in dots or are broken, leave the card, or run into other words. */
final class Probe {
    private static final Map<WidgetPen, List<Object[]>> seen = new IdentityHashMap<>();

    static void put(WidgetPen pen, WidgetPen.Words words, float start, float top) {
        String text = words.layout.getText().toString().replace('\n', '/');
        if (!words.whole()) System.out.println("PROBE CUT " + text);
        for (int i = 0; i < words.layout.getLineCount(); i++) {
            float l = words.layout.getLineLeft(i), r = words.layout.getLineRight(i);
            float x = pen.rtl ? pen.w - start - words.width : start;
            box(pen, text, new RectF(x + l, top + words.layout.getLineBaseline(i) - words.size * 0.72f, x + r, top + words.layout.getLineBaseline(i) + 1));
        }
    }

    static void middle(WidgetPen pen, String text, float size, int weight, float x, float baseline) {
        float wide = pen.wide(text, size, weight);
        box(pen, text, new RectF(x - wide / 2, baseline - size * 0.72f, x + wide / 2, baseline + 1));
    }

    private static void box(WidgetPen pen, String text, RectF b) {
        if (b.width() < 0.5f) return;
        if (b.left < 1.5f || b.top < 1.5f || b.right > pen.w - 1.5f || b.bottom > pen.h - 1.5f) System.out.println("PROBE OUT " + text + " " + b.toShortString() + " of " + pen.w + "x" + pen.h);
        List<Object[]> list = seen.computeIfAbsent(pen, k -> new ArrayList<>());
        for (Object[] o : list) {
            RectF c = (RectF) o[1];
            float across = Math.min(b.right, c.right) - Math.max(b.left, c.left), down = Math.min(b.bottom, c.bottom) - Math.max(b.top, c.top);
            if (across > 1f && down > 1f) System.out.println("PROBE OVER " + text + " | " + o[0] + String.format(" %.1f by %.1f", across, down));
        }
        list.add(new Object[] {text, b});
        if (seen.size() > 400) seen.clear();
    }
}
