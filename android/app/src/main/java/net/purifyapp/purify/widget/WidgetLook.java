package net.purifyapp.purify.widget;

import android.content.Context;
import android.graphics.Color;

import org.json.JSONObject;

/**
 * The look the reader wears in the app, as the eleven colors every look is
 * (lib/looks/roles.json), so a widget is drawn in it too. The app hands them
 * over under the key "look" (lib/widget/state.ts); until it has, a widget
 * wears Dark, which is the app's own first look. A color is named here by its
 * job and by nothing else, as on every screen.
 */
final class WidgetLook {

    final boolean light;
    final int page;
    final int card;
    final int fill;
    final int line;
    final int ink;
    final int quiet;
    final int accent;
    final int on;
    final int red;
    final int green;

    /**
     * What a widget stands on. A widget lies over the wallpaper as a sheet
     * lies over the app, so it takes the sheet's own ground: the page in
     * Dark, True black and Candlelight, the card in every other look
     * (docs/plans/update-notes/system/system.md, "Sheet").
     */
    final int ground;

    private WidgetLook(JSONObject o) {
        light = "light".equals(WidgetData.text(o, "family"));
        page = color(o, "page", 0xFF101013);
        card = color(o, "card", 0xFF1D1D20);
        fill = color(o, "fill", 0xFF2A2A2E);
        line = color(o, "line", 0xFF36363A);
        ink = color(o, "ink", 0xFFFFFFFF);
        quiet = color(o, "quiet", 0xFFA8A8AC);
        accent = color(o, "accent", 0xFFFFFFFF);
        on = color(o, "on", 0xFF101013);
        red = color(o, "red", 0xFFED695E);
        green = color(o, "green", 0xFF5ABB87);
        ground = "card".equals(WidgetData.text(o, "ground")) ? card : page;
    }

    static WidgetLook of(Context context) {
        return new WidgetLook(WidgetData.handed(context, "look"));
    }

    private static int color(JSONObject o, String role, int dark) {
        String hex = WidgetData.text(o, role);
        if (!hex.matches("#[0-9a-fA-F]{6}")) return dark;
        return Color.parseColor(hex);
    }
}
