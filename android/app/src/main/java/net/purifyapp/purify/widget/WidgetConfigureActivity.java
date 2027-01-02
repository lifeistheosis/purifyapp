package net.purifyapp.purify.widget;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Shader;
import android.graphics.RectF;
import android.graphics.Paint;
import android.graphics.BitmapShader;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.SizeF;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import androidx.core.content.res.ResourcesCompat;

import net.purifyapp.purify.R;

import java.util.List;

/**
 * The small screen that asks which look a widget should wear, for the
 * families that have more than one (WidgetVariants). Each look is shown as
 * itself, drawn with the reader's own day, and a tap on it chooses it. The
 * phone opens it when a reader places such a widget; on Android 12 and newer
 * the widget is placed with its first look and this opens again from the
 * widget's settings.
 *
 * <p>Its colors are the reader's look, its words the app's, in their language,
 * from what the app hands over; Dark and English until the app has been opened
 * once.
 */
public class WidgetConfigureActivity extends Activity {

    private int appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Backing out without choosing must not place the widget on old phones,
        // where the configure screen is part of placing it.
        setResult(RESULT_CANCELED);

        Bundle extras = getIntent() == null ? null : getIntent().getExtras();
        if (extras != null) {
            appWidgetId = extras.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        }
        if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish();
            return;
        }

        PurifyWidgetProvider provider = providerOf(appWidgetId);
        if (provider == null || WidgetVariants.of(provider.family()).size() < 2) {
            done();
            return;
        }
        setContentView(screen(provider));
        getWindow().setBackgroundDrawable(new ColorDrawable(0));
    }

    /** The title, and one picture of each look with its name under it. */
    private View screen(PurifyWidgetProvider provider) {
        WidgetLook look = WidgetLook.of(this);
        String family = provider.family();
        List<String> looks = WidgetVariants.of(family);
        String current = WidgetVariants.get(this, family, appWidgetId);

        LinearLayout list = new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        list.setPadding(dp(20), dp(22), dp(20), dp(20));
        list.addView(words(WidgetData.label(this, "chooseLook", "Choose a look"), 22, true, look.ink));
        for (String one : looks) {
            boolean chosen = one.equals(current);
            String name = WidgetData.label(this, "variant." + family + "." + one, WidgetVariants.english(family, one));
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.VERTICAL);
            row.setPadding(0, dp(18), 0, 0);
            row.setContentDescription(name);
            row.setSelected(chosen);
            row.setOnClickListener(v -> {
                WidgetVariants.set(this, appWidgetId, one);
                done();
            });
            View picture = picture(provider, one, look, chosen);
            if (picture != null) row.addView(picture);
            TextView label = words(name, 15, chosen, chosen ? look.ink : look.quiet);
            label.setPadding(0, dp(8), 0, 0);
            row.addView(label);
            list.addView(row, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        }

        ScrollView scroll = new ScrollView(this);
        GradientDrawable ground = new GradientDrawable();
        // The sheet is the look's other ground, so a widget's own can be seen on it.
        ground.setColor(look.ground == look.page ? look.card : look.page);
        ground.setCornerRadius(dp(28));
        scroll.setBackground(ground);
        scroll.addView(list);
        return scroll;
    }

    /** One look as the widget would show it today, four cells wide. */
    private View picture(PurifyWidgetProvider provider, String variant, WidgetLook look, boolean chosen) {
        SizeF size = new SizeF(280f, 140f);
        Bitmap shown;
        try {
            List<WidgetFace> faces = provider.faces(this, appWidgetId, variant);
            if (faces.isEmpty()) return null;
            float sharp = Math.min(3f, getResources().getDisplayMetrics().density);
            Bitmap under = PurifyWidgetProvider.paint(this, faces.get(0), size, sharp, look, true);
            Bitmap over = PurifyWidgetProvider.paint(this, faces.get(0), size, sharp, look, false);
            shown = Bitmap.createBitmap(under.getWidth(), under.getHeight(), Bitmap.Config.ARGB_8888);
            Canvas on = new Canvas(shown);
            RectF card = new RectF(0, 0, shown.getWidth(), shown.getHeight());
            float corner = 17 * sharp;
            Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
            paint.setColor(look.ground);
            on.drawRoundRect(card, corner, corner, paint);
            for (Bitmap sheet : new Bitmap[] {under, over}) {
                paint.setShader(new BitmapShader(sheet, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP));
                on.drawRoundRect(card, corner, corner, paint);
            }
        } catch (Exception e) {
            return null;
        }
        ImageView image = new ImageView(this);
        image.setImageBitmap(shown);
        image.setAdjustViewBounds(true);
        image.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        FrameLayout frame = new FrameLayout(this);
        GradientDrawable line = new GradientDrawable();
        line.setCornerRadius(dp(22));
        line.setStroke(dp(2), chosen ? look.accent : 0);
        frame.setBackground(line);
        frame.setPadding(dp(5), dp(5), dp(5), dp(5));
        frame.addView(image, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER));
        return frame;
    }

    private TextView words(String says, float size, boolean strong, int color) {
        TextView view = new TextView(this);
        view.setText(says);
        view.setTextSize(size);
        view.setTextColor(color);
        try {
            view.setTypeface(ResourcesCompat.getFont(this, strong ? R.font.dm_sans_semibold : R.font.dm_sans_regular));
        } catch (RuntimeException e) {
            // The phone's own sans, then.
        }
        return view;
    }

    private int dp(float dp) {
        return Math.round(dp * getResources().getDisplayMetrics().density);
    }

    private void done() {
        WidgetRefresh.one(this, appWidgetId);
        Intent result = new Intent();
        result.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
        setResult(RESULT_OK, result);
        finish();
    }

    /** The provider of the widget being configured, by its own class, or null when the phone names none of ours. */
    private PurifyWidgetProvider providerOf(int id) {
        AppWidgetProviderInfo info = AppWidgetManager.getInstance(this).getAppWidgetInfo(id);
        String name = info == null || info.provider == null ? "" : info.provider.getClassName();
        for (Class<?> family : WidgetRefresh.FAMILIES) {
            if (!family.getName().equals(name)) continue;
            try {
                return (PurifyWidgetProvider) family.getDeclaredConstructor().newInstance();
            } catch (ReflectiveOperationException e) {
                return null;
            }
        }
        return null;
    }
}
