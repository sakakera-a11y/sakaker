package co.sakaker.official;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;

import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsIntent;

/**
 * Opens Sakaker in a branded in-app Chrome Custom Tab.
 *
 * Custom Tabs retain Chrome's first-party browser context for Google/Firebase
 * authentication while keeping the site inside the SAKAKER app task.
 */
public class MainActivity extends Activity {
    private static final String SITE_URL = "https://sakaker.co/";
    private static final int EMERALD = 0xFF075E54;
    private static final int DEEP_EMERALD = 0xFF04191C;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(DEEP_EMERALD);
        getWindow().setNavigationBarColor(DEEP_EMERALD);
        openInAppFrame();
    }

    private void openInAppFrame() {
        String browserPackage = CustomTabsClient.getPackageName(this, null);
        if (browserPackage == null) {
            Toast.makeText(
                    this,
                    "يلزم تثبيت متصفح يدعم علامات التبويب المخصصة مثل Chrome لفتح القلعة داخل التطبيق.",
                    Toast.LENGTH_LONG
            ).show();
            return;
        }

        try {
            CustomTabsIntent customTab = new CustomTabsIntent.Builder()
                    .setShowTitle(true)
                    .setToolbarColor(EMERALD)
                    .setSecondaryToolbarColor(DEEP_EMERALD)
                    .setColorScheme(CustomTabsIntent.COLOR_SCHEME_DARK)
                    .setUrlBarHidingEnabled(false)
                    .setShareState(CustomTabsIntent.SHARE_STATE_ON)
                    .build();

            // Pin the in-app tab to the selected Custom Tabs provider. Do not
            // fall back to ACTION_VIEW, which would launch a separate browser app.
            customTab.intent.setPackage(browserPackage);
            customTab.launchUrl(this, Uri.parse(SITE_URL));
        } catch (Exception error) {
            Toast.makeText(
                    this,
                    "تعذر فتح القلعة داخل التطبيق. يرجى تحديث Chrome والمحاولة مجدداً.",
                    Toast.LENGTH_LONG
            ).show();
        }
    }
}
