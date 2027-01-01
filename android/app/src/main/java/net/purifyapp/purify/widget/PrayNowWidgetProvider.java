package net.purifyapp.purify.widget;

import android.content.Context;
import android.widget.RemoteViews;

import net.purifyapp.purify.R;

import org.json.JSONObject;

/**
 * The Pray now family (docs/WIDGETS.md, the mock's section 4): the prayer of
 * the hour, by the one clock every screen of the app keeps (WidgetClock): the
 * morning prayers from 4:00, the midday prayers from 11:00, the evening
 * prayers from 17:00 until 4:00. The Mosaic picture of the hour (a rising
 * light by day, a moon over deep blue from 17:00), the hour and the minutes in
 * small capitals, the prayer's name, and a round paper button with an arrow. A
 * tap opens the prayer, ready to begin.
 *
 * <p>Once that prayer is said today (the app hands over the day each was last
 * finished, `prayed`) the card goes quiet: the picture dimmed, "Prayed today",
 * when the next one is, and a check instead of the arrow.
 *
 * <p>A reader with a rule of their own sees that, under the same three names:
 * the app hands over its words, its minutes and its marks (lib/widget/labels.ts,
 * lib/widget/state.ts), and opens it from the same tap (lib/widget/open.ts).
 */
public class PrayNowWidgetProvider extends PurifyWidgetProvider {

    @Override
    protected String family() {
        return "pray";
    }

    @Override
    protected int[] turnsAt() {
        return new int[] {WidgetClock.MORNING_HOUR, WidgetClock.MIDDAY_HOUR, WidgetClock.EVENING_HOUR};
    }

    @Override
    protected RemoteViews draw(Context context, int id, String variant, boolean wide) {
        String prayer = prayer(context);
        String hour;
        String minutes;
        String name;
        String next;
        switch (prayer) {
            case "midday":
                hour = WidgetData.label(context, "midday", "Midday");
                minutes = WidgetData.label(context, "middayMinutes", "");
                name = WidgetData.label(context, "middayPrayers", "Midday prayers");
                next = WidgetData.label(context, "afterMidday", "Evening prayers at 5 pm");
                break;
            case "evening":
                hour = WidgetData.label(context, "evening", "Evening");
                minutes = WidgetData.label(context, "eveningMinutes", "");
                name = WidgetData.label(context, "eveningPrayers", "Evening prayers");
                next = WidgetData.label(context, "afterEvening", "Morning prayers tomorrow");
                break;
            default:
                hour = WidgetData.label(context, "morning", "Morning");
                minutes = WidgetData.label(context, "morningMinutes", "");
                name = WidgetData.label(context, "morningPrayers", "Morning prayers");
                next = WidgetData.label(context, "afterMorning", "Midday prayers at 11 am");
        }
        JSONObject prayed = WidgetData.handed(context, "prayed");
        String prayedOn = WidgetData.text(prayed, prayer);
        boolean quiet = !prayedOn.isEmpty() && prayedOn.equals(WidgetClock.today());

        RemoteViews views = new RemoteViews(context.getPackageName(), wide ? R.layout.widget_pray : R.layout.widget_pray_small);
        views.setImageViewResource(R.id.pray_art, picture("evening".equals(prayer), quiet, wide));
        views.setTextViewText(R.id.pray_title, quiet ? WidgetData.label(context, "prayedToday", "Prayed today") : name);
        if (wide) {
            views.setTextViewText(R.id.pray_tag, quiet || minutes.isEmpty() ? hour : hour + " · " + minutes);
            WidgetFaces.line(views, R.id.pray_after, quiet ? next : "");
        } else {
            views.setTextViewText(R.id.pray_tag, hour);
            views.setTextViewText(R.id.pray_meta, quiet ? next : minutes);
        }
        views.setInt(R.id.pray_button, "setBackgroundResource", quiet ? R.drawable.widget_play_done : R.drawable.widget_play);
        views.setImageViewResource(R.id.pray_button, quiet ? R.drawable.widget_check : R.drawable.widget_arrow);

        views.setOnClickPendingIntent(R.id.widget_root, WidgetOpen.tap(context, id, "pray/" + prayer));
        return views;
    }

    /**
     * The prayer this hour calls for. What an app from before the midday prayers handed over has no word for them, and
     * stays on the phone after an update until the app is opened once: until then the morning stands until the evening, as
     * it did, and the card keeps the reader's language.
     */
    private static String prayer(Context context) {
        String prayer = WidgetClock.prayer();
        boolean before = "midday".equals(prayer)
                && !WidgetData.label(context, "morningPrayers", "").isEmpty()
                && WidgetData.label(context, "middayPrayers", "").isEmpty();
        return before ? "morning" : prayer;
    }

    /** The hour's picture, square or wide, and its dimmed copy once the prayer is said (baked, not filtered here). */
    private static int picture(boolean evening, boolean quiet, boolean wide) {
        if (evening) {
            if (quiet) return wide ? R.drawable.mosaic_dusk_quiet_wide : R.drawable.mosaic_dusk_quiet_square;
            return wide ? R.drawable.mosaic_dusk_wide : R.drawable.mosaic_dusk_square;
        }
        if (quiet) return wide ? R.drawable.mosaic_dawn_quiet_wide : R.drawable.mosaic_dawn_quiet_square;
        return wide ? R.drawable.mosaic_dawn_wide : R.drawable.mosaic_dawn_square;
    }
}
