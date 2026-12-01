package co.sakaker.official;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsIntent;

/**
 * Opens Sakaker in a branded Chrome Custom Tab, preserving Chrome's browser
 * context for Google/Firebase sign-in. A visible recovery screen is shown if
 * Custom Tabs cannot be resolved or launched.
 */
public class MainActivity extends Activity {
    private static final String SITE_URL = "https://sakaker.co/";
    private static final int EMERALD = 0xFF075E54;
    private static final int DEEP_EMERALD = 0xFF04191C;
    private static final int GOLD = 0xFFE5C76B;
    private boolean customTabLaunched = false;
    private boolean returnedFromBrowser = false;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(DEEP_EMERALD);
        getWindow().setNavigationBarColor(DEEP_EMERALD);
        openInAppFrame();
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (customTabLaunched) returnedFromBrowser = true;
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (returnedFromBrowser) {
            returnedFromBrowser = false;
            customTabLaunched = false;
            showHomeScreen();
        }
    }

    private void openInAppFrame() {
        try {
            String browserPackage = CustomTabsClient.getPackageName(this, null);
            if (browserPackage == null) {
                showRecoveryScreen("لم يتم العثور على خدمة علامات التبويب في Chrome. تأكد من تحديث Chrome وتفعيله، ثم أعد المحاولة.");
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
            returnedFromBrowser = false;
            customTabLaunched = true;
            customTab.launchUrl(this, Uri.parse(SITE_URL));
        } catch (Exception error) {
            customTabLaunched = false;
            returnedFromBrowser = false;
            showRecoveryScreen("تعذر تشغيل نافذة الموقع داخل التطبيق. يمكنك إعادة المحاولة أو فتح الموقع بالمتصفح.");
        }
    }

    private void showHomeScreen() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setPadding(dp(28), dp(32), dp(28), dp(32));
        root.setBackgroundColor(DEEP_EMERALD);

        TextView title = new TextView(this);
        title.setText("قلعة أبو القمر زمرد");
        title.setTextColor(GOLD);
        title.setTextSize(26);
        title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        title.setGravity(Gravity.CENTER);
        root.addView(title, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        TextView description = new TextView(this);
        description.setText("أُغلقت نافذة التصفح. يمكنك العودة إلى القلعة متى شئت.");
        description.setTextColor(0xFFFFFFFF);
        description.setTextSize(16);
        description.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams descriptionParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        descriptionParams.topMargin = dp(20);
        descriptionParams.bottomMargin = dp(28);
        root.addView(description, descriptionParams);

        Button reopen = new Button(this);
        reopen.setText("العودة إلى القلعة");
        reopen.setAllCaps(false);
        reopen.setTextColor(0xFFFFFFFF);
        reopen.setBackgroundTintList(android.content.res.ColorStateList.valueOf(EMERALD));
        reopen.setOnClickListener(view -> openInAppFrame());
        root.addView(reopen, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        setContentView(root);
    }

    private void showRecoveryScreen(String message) {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setPadding(dp(28), dp(32), dp(28), dp(32));
        root.setBackgroundColor(DEEP_EMERALD);

        TextView title = new TextView(this);
        title.setText("قلعة أبو القمر زمرد");
        title.setTextColor(GOLD);
        title.setTextSize(24);
        title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        title.setGravity(Gravity.CENTER);
        root.addView(title, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        TextView description = new TextView(this);
        description.setText(message);
        description.setTextColor(0xFFFFFFFF);
        description.setTextSize(16);
        description.setGravity(Gravity.CENTER);
        description.setLineSpacing(dp(4), 1.0f);
        LinearLayout.LayoutParams descriptionParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        descriptionParams.topMargin = dp(20);
        descriptionParams.bottomMargin = dp(28);
        root.addView(description, descriptionParams);

        Button retry = new Button(this);
        retry.setText("إعادة المحاولة");
        retry.setAllCaps(false);
        retry.setTextColor(0xFFFFFFFF);
        retry.setBackgroundTintList(android.content.res.ColorStateList.valueOf(EMERALD));
        retry.setOnClickListener(view -> openInAppFrame());
        root.addView(retry, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        Button external = new Button(this);
        external.setText("فتح الموقع في متصفح خارجي");
        external.setAllCaps(false);
        external.setOnClickListener(view -> openExternalBrowser());
        LinearLayout.LayoutParams externalParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        externalParams.topMargin = dp(12);
        root.addView(external, externalParams);

        setContentView(root);
    }

    private void openExternalBrowser() {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(SITE_URL));
            startActivity(intent);
        } catch (ActivityNotFoundException error) {
            Toast.makeText(this, "لا يوجد متصفح متاح لفتح الموقع.", Toast.LENGTH_LONG).show();
        }
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
