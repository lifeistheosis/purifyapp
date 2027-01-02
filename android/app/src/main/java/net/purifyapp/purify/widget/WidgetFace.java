package net.purifyapp.purify.widget;

/**
 * One face of a widget: what it shows at any size it is given, what a screen
 * reader says of it, and where a tap on it leads (lib/widget/open.ts names
 * each target).
 *
 * <p>A face is drawn in two sheets. `picture` is the one that may run to the
 * widget's edges and be cut there; `words` is the one that must always stand
 * whole, so the phone may set it in the middle but never cut it. Both are
 * given the same size.
 */
abstract class WidgetFace {

    final String target;
    final String says;

    WidgetFace(String target, String... says) {
        this.target = target;
        StringBuilder all = new StringBuilder();
        for (String part : says) {
            if (part == null || part.isEmpty()) continue;
            if (all.length() > 0) all.append(Character.isLetterOrDigit(all.charAt(all.length() - 1)) ? ". " : " ");
            all.append(part);
        }
        this.says = all.toString();
    }

    /** What runs to the edges: a drawing that melts into the ground. Nothing for most. */
    void picture(WidgetPen pen) {}

    /** Everything that must stand whole: the words, an icon in its frame, the marks. */
    abstract void words(WidgetPen pen);
}
