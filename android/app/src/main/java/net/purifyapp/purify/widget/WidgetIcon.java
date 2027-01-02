package net.purifyapp.purify.widget;

import org.json.JSONObject;

/**
 * An icon the app hands over or the day table names: its file in the app's
 * bundle, and how much of the file's height is an empty headroom to leave out
 * (lib/widget/pictures.ts). The app names one only where its rights are
 * recorded, so a face that has one may show it.
 */
final class WidgetIcon {

    final String path;
    final float from;

    private WidgetIcon(String path, float from) {
        this.path = path;
        this.from = from;
    }

    static WidgetIcon of(JSONObject o) {
        String path = WidgetData.text(o, "icon");
        float from = o == null ? 0f : (float) o.optDouble("from", 0);
        return new WidgetIcon(path, from > 0f && from < 0.5f ? from : 0f);
    }

    boolean none() {
        return path.isEmpty();
    }
}
