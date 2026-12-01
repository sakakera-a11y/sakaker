package co.sakaker.official;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;

import androidx.browser.customtabs.CustomTabsCallback;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsServiceConnection;
import androidx.browser.customtabs.CustomTabsSession;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;

/**
 * Launches the complete Sakaker website as a verified Trusted Web Activity.
 * Authentication runs in Chrome's real browser context, not an embedded WebView,
 * so Firebase/Google sign-in can complete using the normal browser popup flow.
 */
public class MainActivity extends Activity {
    private static final String SITE_URL = "https://sakaker.co/";
    private static final int TWA_REQUEST = 7301;
    private CustomTabsClient tabsClient;
    private CustomTabsServiceConnection tabsConnection;
    private boolean launched = false;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF04191C);
        getWindow().setNavigationBarColor(0xFF04191C);
        bindTrustedBrowser();
    }

    private void bindTrustedBrowser() {
        String browserPackage = CustomTabsClient.getPackageName(this, null);
        if (browserPackage == null) {
            openBrowserFallback();
            return;
        }

        tabsConnection = new CustomTabsServiceConnection() {
            @Override
            public void onCustomTabsServiceConnected(ComponentName name, CustomTabsClient client) {
                tabsClient = client;
                tabsClient.warmup(0L);
                CustomTabsSession session = tabsClient.newSession(new CustomTabsCallback());
                if (session == null) {
                    openBrowserFallback();
                    return;
                }
                try {
                    TrustedWebActivityIntentBuilder builder =
                            new TrustedWebActivityIntentBuilder(Uri.parse(SITE_URL));
                    builder.build(session).launchActivity(MainActivity.this, TWA_REQUEST);
                    launched = true;
                } catch (Exception error) {
                    openBrowserFallback();
                }
            }

            @Override
            public void onServiceDisconnected(ComponentName name) {
                tabsClient = null;
            }
        };

        boolean bound = CustomTabsClient.bindCustomTabsService(this, browserPackage, tabsConnection);
        if (!bound) openBrowserFallback();
    }

    private void openBrowserFallback() {
        if (launched || isFinishing()) return;
        launched = true;
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(SITE_URL));
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
            startActivity(intent);
            finish();
        } catch (Exception error) {
            Toast.makeText(this, "تعذر فتح موقع سكاكر. يرجى تثبيت Chrome أو تحديثه.", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == TWA_REQUEST) finish();
    }

    @Override
    protected void onDestroy() {
        if (tabsConnection != null) {
            try { unbindService(tabsConnection); } catch (Exception ignored) { }
            tabsConnection = null;
        }
        super.onDestroy();
    }
}
