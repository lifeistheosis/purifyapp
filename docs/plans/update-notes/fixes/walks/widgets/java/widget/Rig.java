package net.purifyapp.purify.widget;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.os.Bundle;
import android.util.SizeF;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Iterator;

/** Draws each shot of a list as a launcher would: the provider's own RemoteViews, applied and measured at the widget's size. */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = 36)
public class Rig {
    @Test
    public void draw() throws Exception {
        JSONObject job = new JSONObject(new String(Files.readAllBytes(new File(System.getProperty("rig.job")).toPath()), "UTF-8"));
        File out = new File(System.getProperty("rig.out"));
        out.mkdirs();
        RuntimeEnvironment.setQualifiers(job.optString("screen", "w411dp-h891dp-480dpi"));
        JSONArray shots = job.getJSONArray("shots");
        for (int i = 0; i < shots.length(); i++) {
            JSONObject s = shots.getJSONObject(i);
            RuntimeEnvironment.setFontScale((float) s.optDouble("letters", 1));
            Context context = RuntimeEnvironment.getApplication();
            SharedPreferences.Editor prefs = context.getSharedPreferences("PurifyWidget", 0).edit().clear();
            JSONObject handed = s.optJSONObject("handed");
            if (handed != null) for (Iterator<String> it = handed.keys(); it.hasNext(); ) {
                String k = it.next();
                prefs.putString(k, String.valueOf(handed.get(k)));
            }
            prefs.putString("variant.7", s.optString("variant", "default")).commit();
            PurifyWidgetProvider p = (PurifyWidgetProvider) Class.forName(s.getString("provider")).getDeclaredConstructor().newInstance();
            float w = (float) s.getDouble("w"), h = (float) s.getDouble("h");
            Bundle options = new Bundle();
            if (android.os.Build.VERSION.SDK_INT >= 31) {
                ArrayList<SizeF> sizes = new ArrayList<>();
                sizes.add(new SizeF(w, h));
                options.putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, sizes);
            } else {
                options.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, Math.round(w));
                options.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, Math.round(w));
                options.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, Math.round(h));
                options.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, Math.round(h));
            }
            RemoteViews views = p.views(context, options, 7);
            float d = context.getResources().getDisplayMetrics().density;
            int pw = Math.round(w * d), ph = Math.round(h * d);
            FrameLayout host = new FrameLayout(context);
            View v = views.apply(context, host);
            host.addView(v);
            int turn = s.optInt("turn", 0);
            android.widget.ViewFlipper f = host.findViewById(net.purifyapp.purify.R.id.widget_turns);
            if (f != null) { f.setInAnimation(null); f.setOutAnimation(null); f.stopFlipping(); f.setDisplayedChild(turn); }
            host.measure(View.MeasureSpec.makeMeasureSpec(pw, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(ph, View.MeasureSpec.EXACTLY));
            host.layout(0, 0, pw, ph);
            Bitmap b = Bitmap.createBitmap(pw, ph, Bitmap.Config.ARGB_8888);
            Canvas on = new Canvas(b); android.graphics.Path round = new android.graphics.Path(); round.addRoundRect(0, 0, pw, ph, 22 * d, 22 * d, android.graphics.Path.Direction.CW); on.clipPath(round); host.draw(on);
            File file = new File(out, s.getString("name") + ".png");
            try (FileOutputStream o = new FileOutputStream(file)) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
            View root = host.findViewById(android.R.id.background);
            CharSequence says = f == null ? root.getContentDescription() : f.getCurrentView().getContentDescription();
            System.out.println("SHOT " + s.getString("name") + " " + pw + "x" + ph + " | " + says + " | bitmaps " + (android.os.Build.VERSION.SDK_INT >= 31 ? views.estimateMemoryUsage() : 0));
        }
    }
}
