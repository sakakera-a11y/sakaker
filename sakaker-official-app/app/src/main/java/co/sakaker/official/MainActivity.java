package co.sakaker.official;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsIntent;

/**
 * Keeps a real, visible app home screen beneath the branded Custom Tab.
 * When the user closes the tab, Android returns to this screen instead of
 * an empty native template. Chrome Custom Tabs remain the website/sign-in mode.
 */
public class MainActivity extends Activity {
    private static final String SITE_URL = "https://sakaker1.pages.dev/";
    private static final int EMERALD = 0xFF075E54;
    private static final int DEEP_EMERALD = 0xFF04191C;
    private static final int GOLD = 0xFFE5C76B;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(DEEP_EMERALD);
        getWindow().setNavigationBarColor(DEEP_EMERALD);
        showHomeScreen();
        if (state == null) {
            openInAppFrame();
        }
    }

    private void showHomeScreen() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_LOCALE);
        root.setPadding(dp(28), dp(32), dp(28), dp(32));
        root.setBackgroundColor(DEEP_EMERALD);

        TextView title = new TextView(this);
        title.setText(getString(R.string.app_title));
        title.setTextColor(GOLD);
        title.setTextSize(30);
        title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        title.setGravity(Gravity.CENTER);
        root.addView(title, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        TextView subtitle = new TextView(this);
        subtitle.setText(getString(R.string.app_subtitle));
        subtitle.setTextColor(0xFFFFFFFF);
        subtitle.setTextSize(19);
        subtitle.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams subtitleParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        subtitleParams.topMargin = dp(12);
        root.addView(subtitle, subtitleParams);

        TextView description = new TextView(this);
        description.setText(getString(R.string.home_description));
        description.setTextColor(0xFFDCE8E5);
        description.setTextSize(15);
        description.setGravity(Gravity.CENTER);
        description.setLineSpacing(dp(5), 1.0f);
        LinearLayout.LayoutParams descriptionParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        descriptionParams.topMargin = dp(22);
        descriptionParams.bottomMargin = dp(28);
        root.addView(description, descriptionParams);

        Button open = new Button(this);
        open.setText(getString(R.string.open_in_app));
        open.setAllCaps(false);
        open.setTextColor(0xFFFFFFFF);
        open.setBackgroundTintList(android.content.res.ColorStateList.valueOf(EMERALD));
        open.setOnClickListener(view -> openInAppFrame());
        root.addView(open, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        Button external = new Button(this);
        external.setText(getString(R.string.open_external));
        external.setAllCaps(false);
        external.setOnClickListener(view -> openExternalBrowser());
        LinearLayout.LayoutParams externalParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        externalParams.topMargin = dp(12);
        root.addView(external, externalParams);

        setContentView(root);
    }

    private void openInAppFrame() {
        try {
            String browserPackage = CustomTabsClient.getPackageName(this, null);
            if (browserPackage == null) {
                Toast.makeText(this, getString(R.string.custom_tab_unavailable), Toast.LENGTH_LONG).show();
                return;
            }

            CustomTabsIntent customTab = new CustomTabsIntent.Builder()
                    .setShowTitle(true)
                    .setToolbarColor(EMERALD)
                    .setSecondaryToolbarColor(DEEP_EMERALD)
                    .setColorScheme(CustomTabsIntent.COLOR_SCHEME_DARK)
                    .setUrlBarHidingEnabled(false)
                    .setShareState(CustomTabsIntent.SHARE_STATE_ON)
                    .build();

            customTab.intent.setPackage(browserPackage);
            customTab.launchUrl(this, Uri.parse(SITE_URL));
            // Do not finish this Activity: its populated home screen stays
            // underneath the Custom Tab and is restored when the tab closes.
        } catch (Exception error) {
            Toast.makeText(this, getString(R.string.open_failed), Toast.LENGTH_LONG).show();
        }
    }

    private void openExternalBrowser() {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(SITE_URL));
            startActivity(intent);
        } catch (ActivityNotFoundException error) {
            Toast.makeText(this, getString(R.string.browser_unavailable), Toast.LENGTH_LONG).show();
        }
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
