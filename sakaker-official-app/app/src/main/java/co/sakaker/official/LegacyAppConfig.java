package co.sakaker.official;

import android.content.Context;
import android.net.Uri;

import org.json.JSONObject;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/**
 * Loads the transferable Web2App settings from the original SAKAKER package.
 * The original Cloudflare challenge URL and old package identity are deliberately
 * replaced in the migrated asset; the official app keeps its own package/signature.
 */
final class LegacyAppConfig {
    private static final String DEFAULT_SITE = "https://sakaker.co/";

    private final String websiteUrl;
    private final boolean pullRefresh;
    private final boolean showTabbar;
    private final String appName;

    private LegacyAppConfig(String websiteUrl, boolean pullRefresh,
            boolean showTabbar, String appName) {
        this.websiteUrl = websiteUrl;
        this.pullRefresh = pullRefresh;
        this.showTabbar = showTabbar;
        this.appName = appName;
    }

    static LegacyAppConfig load(Context context) {
        try (InputStream input = context.getAssets().open("legacy/app_settings.json")) {
            byte[] bytes = new byte[input.available()];
            int offset = 0;
            while (offset < bytes.length) {
                int count = input.read(bytes, offset, bytes.length - offset);
                if (count < 0) break;
                offset += count;
            }
            JSONObject config = new JSONObject(new String(bytes, 0, offset, StandardCharsets.UTF_8));
            String candidate = config.optString("websiteUrl", DEFAULT_SITE);
            Uri uri = Uri.parse(candidate);
            String host = uri.getHost();
            boolean trustedSite = "https".equalsIgnoreCase(uri.getScheme())
                    && host != null
                    && ("sakaker.co".equalsIgnoreCase(host)
                    || "www.sakaker.co".equalsIgnoreCase(host));
            String safeUrl = trustedSite ? uri.buildUpon().clearQuery().fragment(null).build().toString()
                    : DEFAULT_SITE;
            if (!safeUrl.endsWith("/")) safeUrl += "/";
            return new LegacyAppConfig(
                    safeUrl,
                    config.optBoolean("pullRefresh", true),
                    config.optBoolean("showTabbar", false),
                    config.optString("appName", "SAKAKER"));
        } catch (Exception ignored) {
            return new LegacyAppConfig(DEFAULT_SITE, true, false, "SAKAKER");
        }
    }

    String getWebsiteUrl() { return websiteUrl; }
    boolean isPullRefreshEnabled() { return pullRefresh; }
    boolean isTabbarEnabled() { return showTabbar; }
    String getAppName() { return appName; }
}
