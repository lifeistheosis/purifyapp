package net.purifyapp.purify.widget;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.SizeF;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

import java.io.File;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Iterator;

/** Every day of the widgets' table, one after another: the clock is moved by the file libfaketime reads. Says only what the probe finds. */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = 36)
public class Days {
    @Test
    public void draw() throws Exception {
        JSONObject job = new JSONObject(new String(Files.readAllBytes(new File(System.getProperty("rig.job")).toPath()), "UTF-8"));
        File clock = new File(System.getProperty("rig.clock"));
        RuntimeEnvironment.setQualifiers("w411dp-h891dp-hdpi");
        JSONArray days = job.getJSONArray("days"), shots = job.getJSONArray("shots");
        RuntimeEnvironment.setFontScale((float) job.optDouble("letters", 1));
        Context context = RuntimeEnvironment.getApplication();
        int n = 0;
        for (int d = 0; d < days.length(); d++) {
            String day = days.getString(d);
            Files.write(clock.toPath(), ("@" + day + " " + job.optString("hour", "09:30:00") + "\n").getBytes());
            for (int k = 0; k < 200; k++) { if (day.equals(WidgetClock.key(java.util.Calendar.getInstance()))) break; Thread.sleep(5); }
            if (!day.equals(WidgetClock.key(java.util.Calendar.getInstance()))) { System.out.println("PROBE CLOCK " + day + " is " + WidgetClock.key(java.util.Calendar.getInstance())); return; }
            for (int i = 0; i < shots.length(); i++) {
                JSONObject s = shots.getJSONObject(i);
                SharedPreferences.Editor prefs = context.getSharedPreferences("PurifyWidget", 0).edit().clear();
                JSONObject handed = s.optJSONObject("handed");
                if (handed != null) for (Iterator<String> it = handed.keys(); it.hasNext(); ) { String k = it.next(); prefs.putString(k, String.valueOf(handed.get(k))); }
                prefs.putString("variant.7", s.optString("variant", "default")).commit();
                PurifyWidgetProvider p = (PurifyWidgetProvider) Class.forName(s.getString("provider")).getDeclaredConstructor().newInstance();
                Bundle options = new Bundle();
                ArrayList<SizeF> sizes = new ArrayList<>();
                sizes.add(new SizeF((float) s.getDouble("w"), (float) s.getDouble("h")));
                options.putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, sizes);
                p.views(context, options, 7);
                n++;
                System.out.println("SHOT " + day + " " + s.getString("name"));
            }
        }
        System.out.println("DREW " + n);
    }
}
