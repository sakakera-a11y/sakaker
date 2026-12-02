package co.sakaker.official;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.SslErrorHandler;
import android.net.http.SslError;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
import android.widget.Toast;

/**
 * Native WebView shell for Sakaker. Only INTERNET is declared in the manifest;
 * web permission requests are denied so the app never prompts for device access.
 */
public class MainActivity extends Activity {
    private static final String SITE_URL = "https://sakaker.co/";
    private static final int DEEP_EMERALD = 0xFF04191C;
    private WebView webView;
    private ProgressBar progress;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(DEEP_EMERALD);
        getWindow().setNavigationBarColor(DEEP_EMERALD);
        buildWebView();
        if (state == null) {
            webView.loadUrl(SITE_URL);
        } else {
            webView.restoreState(state);
        }
    }

    private void buildWebView() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(DEEP_EMERALD);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.WHITE);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSafeBrowsingEnabled(true);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setGeolocationEnabled(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setSupportZoom(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);

        CookieManager cookies = CookieManager.getInstance();
        cookies.setAcceptCookie(true);
        cookies.setAcceptThirdPartyCookies(webView, true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return routeUrl(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return routeUrl(Uri.parse(url));
            }

            @Override
            public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
                handler.cancel();
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                installLoginCloseButton();
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                progress.setProgress(newProgress);
                progress.setVisibility(newProgress >= 100 ? View.GONE : View.VISIBLE);
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                // Do not show Android permission prompts from website content.
                request.deny();
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(
                    String origin, GeolocationPermissions.Callback callback) {
                callback.invoke(origin, false, false);
            }
        });

        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        progress.setProgressTintList(android.content.res.ColorStateList.valueOf(0xFFE5C76B));
        progress.setBackgroundColor(0x00000000);

        root.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT));
        FrameLayout.LayoutParams progressParams = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, dp(3));
        root.addView(progress, progressParams);
        setContentView(root);
    }

    private boolean routeUrl(Uri uri) {
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(java.util.Locale.ROOT);
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(java.util.Locale.ROOT);
        if (("https".equals(scheme) || "http".equals(scheme)) && isTrustedWebHost(host)) return false;
        if ("about".equals(scheme) || "javascript".equals(scheme) || "blob".equals(scheme)) return false;
        if (!("https".equals(scheme) || "http".equals(scheme) || "mailto".equals(scheme)
                || "tel".equals(scheme) || "sms".equals(scheme) || "geo".equals(scheme))) return true;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException | SecurityException error) {
            Toast.makeText(this, "تعذر فتح الرابط في تطبيق خارجي.", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    private boolean isTrustedWebHost(String host) {
        return "sakaker.co".equals(host) || "www.sakaker.co".equals(host)
                || "accounts.google.com".equals(host) || "google.com".equals(host) || host.endsWith(".google.com")
                || "gstatic.com".equals(host) || host.endsWith(".gstatic.com")
                || "googleapis.com".equals(host) || host.endsWith(".googleapis.com")
                || "firebaseapp.com".equals(host) || host.endsWith(".firebaseapp.com");
    }

    /**
     * Adds a close control only to the site's existing login modal.
     * Closing it hides the modal and leaves the current page untouched.
     */
    private void installLoginCloseButton() {
        if (webView == null) return;
        String js = "(function(){"
                + "function addClose(){"
                + "var overlay=document.getElementById('loginOverlay');"
                + "var box=document.getElementById('loginBox');"
                + "if(!overlay||!box||document.getElementById('sakakerAppLoginClose'))return;"
                + "var b=document.createElement('button');"
                + "b.id='sakakerAppLoginClose';b.type='button';b.setAttribute('aria-label','إغلاق نافذة تسجيل الدخول');"
                + "b.textContent='×';"
                + "b.style.cssText='position:sticky;top:0;float:left;z-index:2147483647;"
                + "width:38px;height:38px;margin:0 0 8px 8px;border:1px solid #e5c76b;"
                + "border-radius:50%;background:#075e54;color:#fff;font-size:27px;"
                + "font-weight:bold;line-height:30px;cursor:pointer;box-shadow:0 2px 9px #0006';"
                + "b.addEventListener('click',function(){overlay.hidden=true;"
                + "overlay.style.setProperty('display','none','important');"
                + "overlay.setAttribute('aria-hidden','true');});"
                + "box.insertBefore(b,box.firstChild);"
                + "}"
                + "addClose();"
                + "if(!window.__sakakerLoginCloseObserver){"
                + "window.__sakakerLoginCloseObserver=new MutationObserver(addClose);"
                + "window.__sakakerLoginCloseObserver.observe(document.documentElement,{childList:true,subtree:true});"
                + "}"
                + "})();";
        webView.evaluateJavascript(js, null);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        if (webView != null) webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.stopLoading();
            webView.setWebChromeClient(null);
            webView.setWebViewClient(null);
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
