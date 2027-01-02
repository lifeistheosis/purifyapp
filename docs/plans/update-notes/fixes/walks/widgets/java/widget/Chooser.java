package net.purifyapp.purify.widget;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.view.View;

import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.Shadows;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.util.Iterator;

/** Draws the screen on which a placed widget's look is chosen, for the provider, the look and the words of a list's first shot. */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = 36)
public class Chooser {
    @Test
    public void draw() throws Exception {
        JSONObject job = new JSONObject(new String(Files.readAllBytes(new File(System.getProperty("rig.job")).toPath()), "UTF-8"));
        JSONObject s = job.getJSONArray("shots").getJSONObject(0);
        RuntimeEnvironment.setQualifiers("w411dp-h891dp-320dpi");
        RuntimeEnvironment.setFontScale((float) s.optDouble("letters", 1));
        Context context = RuntimeEnvironment.getApplication();
        SharedPreferences.Editor prefs = context.getSharedPreferences("PurifyWidget", 0).edit().clear();
        JSONObject handed = s.getJSONObject("handed");
        for (Iterator<String> it = handed.keys(); it.hasNext(); ) { String k = it.next(); prefs.putString(k, String.valueOf(handed.get(k))); }
        prefs.commit();
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int id = 7;
        android.appwidget.AppWidgetProviderInfo info = new android.appwidget.AppWidgetProviderInfo();
        info.provider = new android.content.ComponentName(context, Class.forName(s.getString("provider")));
        Shadows.shadowOf(manager).addBoundWidget(id, info);
        Intent intent = new Intent(context, WidgetConfigureActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        WidgetConfigureActivity activity = Robolectric.buildActivity(WidgetConfigureActivity.class, intent).create().get();
        View v = ((android.view.ViewGroup) activity.findViewById(android.R.id.content)).getChildAt(0);
        v.measure(View.MeasureSpec.makeMeasureSpec(700, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(1700, View.MeasureSpec.AT_MOST));
        v.layout(0, 0, 700, v.getMeasuredHeight());
        Bitmap b = Bitmap.createBitmap(700, v.getMeasuredHeight(), Bitmap.Config.ARGB_8888);
        v.draw(new Canvas(b));
        File file = new File(System.getProperty("rig.out"), s.getString("name") + "-chooser.png");
        file.getParentFile().mkdirs();
        try (FileOutputStream o = new FileOutputStream(file)) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
    }
}
