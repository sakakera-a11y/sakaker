package co.sakaker.official;

import android.Manifest;
import android.app.Activity;
import android.app.DownloadManager;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.Settings;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.graphics.Color;
import android.widget.FrameLayout;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {
    private static final int OVERLAY_REQUEST = 7104;
    private static final int FILE_CHOOSER_REQUEST = 7105;
    private static final int WEB_PERMISSION_REQUEST = 7106;
    private WebView webView;
    private WebView popupWebView;
    private FrameLayout webContainer;
    private LinearLayout appRoot;
    private View customView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private ValueCallback<Uri[]> filePathCallback;
    private PermissionRequest pendingWebPermissionRequest;
    private static final String SITE_URL = "https://sakaker.co/";
    private static final String UPDATE_INFO_URL = "https://raw.githubusercontent.com/sakakera-a11y/sakaker/main/app-update.json";


    private void checkForAppUpdate() {
        new Thread(() -> {
            java.net.HttpURLConnection connection = null;
            try {
                connection = (java.net.HttpURLConnection) new java.net.URL(UPDATE_INFO_URL).openConnection();
                connection.setConnectTimeout(5000);
                connection.setReadTimeout(5000);
                connection.setRequestMethod("GET");
                connection.setUseCaches(false);
                StringBuilder response = new StringBuilder();
                try (java.io.BufferedReader reader = new java.io.BufferedReader(
                        new java.io.InputStreamReader(connection.getInputStream(), java.nio.charset.StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) response.append(line);
                }
                org.json.JSONObject info = new org.json.JSONObject(response.toString());
                int latestCode = info.optInt("latestVersionCode", 0);
                int minimumCode = info.optInt("minimumVersionCode", 1);
                String latestName = info.optString("latestVersionName", "");
                String downloadUrl = info.optString("downloadUrl", "https://sakaker.co/download-app.html");
                android.content.pm.PackageInfo packageInfo = getPackageManager().getPackageInfo(getPackageName(), 0);
                long installedLongCode = Build.VERSION.SDK_INT >= 28 ? packageInfo.getLongVersionCode() : packageInfo.versionCode;
                int installedCode = installedLongCode > Integer.MAX_VALUE ? Integer.MAX_VALUE : (int) installedLongCode;
                if (latestCode <= installedCode) return;
                boolean required = installedCode < minimumCode;
                android.content.SharedPreferences prefs = getSharedPreferences("sakaker_app_updates", MODE_PRIVATE);
                if (!required && prefs.getInt("dismissed_version_code", 0) >= latestCode) return;
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    boolean english = getResources().getConfiguration().getLocales().get(0).getLanguage().toLowerCase().startsWith("en");
                    String titleText = english ? "Sakaker update available" : "يتوفر تحديث لتطبيق سكاكر";
                    String messageText = english
                            ? "A newer version (" + latestName + ") is available. Update the app for the latest improvements."
                            : "يتوفر إصدار أحدث (" + latestName + "). حدّث التطبيق للاستفادة من التحسينات الجديدة.";
                    AlertDialog.Builder dialog = new AlertDialog.Builder(MainActivity.this)
                            .setTitle(titleText)
                            .setMessage(messageText)
                            .setPositiveButton(english ? "Update now" : "تحديث الآن", (d, which) -> {
                                try {
                                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(downloadUrl)));
                                } catch (Exception error) {
                                    Toast.makeText(MainActivity.this,
                                            english ? "Could not open the download page" : "تعذر فتح صفحة التحميل",
                                            Toast.LENGTH_LONG).show();
                                }
                            });
                    if (!required) {
                        dialog.setNegativeButton(english ? "Later" : "لاحقاً", (d, which) ->
                                prefs.edit().putInt("dismissed_version_code", latestCode).apply());
                    } else {
                        dialog.setCancelable(false);
                    }
                    dialog.show();
                });
            } catch (Exception ignored) {
                // Update checks are best-effort and never block app startup.
            } finally {
                if (connection != null) connection.disconnect();
            }
        }, "sakaker-update-check").start();
    }

    private void applyGoldSilverTheme(WebView view) {
        // Keep the app's gold/charcoal shell without repainting the site's icon dock
        // or the Entertainment Station dialog and its controls.
        String css = ":root{color-scheme:dark;--bg:#17130a!important;--gold:#d6b45b!important;--accent:#d6b45b!important;--text:#d3d3d3!important;--silver:#d3d3d3!important;}"
                + "html,body{background-color:#17130a!important;color:#d3d3d3!important;}"
                + "body{background-image:radial-gradient(ellipse at top,#30230d 0%,#17130a 72%)!important;}"
                + "body *:not(svg):not(path):not(img):not(video):not(canvas):not(#sakakerAllIconsDock):not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *){color:#d3d3d3!important;}"
                + "a:not(#sakakerAllIconsDock a):not(#sakEntertainmentStationRuntime a):not(#sakCastleGameModal a):not(#sakPongArena a):not(#sakEmeraldChess a){text-decoration-color:#b99a4b!important;}"
                + "button:not(#sakakerAllIconsDock button):not(#sakEntertainmentStationRuntime button):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal button):not(#sakPongArena button):not(#sakEmeraldChess button),[role=button]:not(#sakakerAllIconsDock [role=button]):not(#sakEntertainmentStationRuntime [role=button]):not(#sakCastleGameModal [role=button]):not(#sakPongArena [role=button]):not(#sakEmeraldChess [role=button]){background:linear-gradient(135deg,#8e6d25,#493611)!important;border:1px solid #d6b45b!important;color:#eeeeee!important;}"
                + "input:not(#sakEntertainmentStationRuntime input):not(#sakCastleGameModal input):not(#sakPongArena input):not(#sakEmeraldChess input),textarea:not(#sakEntertainmentStationRuntime textarea):not(#sakCastleGameModal textarea):not(#sakPongArena textarea):not(#sakEmeraldChess textarea),select:not(#sakEntertainmentStationRuntime select):not(#sakCastleGameModal select):not(#sakPongArena select):not(#sakEmeraldChess select){background-color:#211a0e!important;border-color:#a8893d!important;color:#d3d3d3!important;}"
                + "article:not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *),[class*=card]:not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *),[class*=panel]:not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *),[class*=modal]:not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *),[class*=folder]:not(#sakakerAllIconsDock *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *){border-color:rgba(214,180,91,.48)!important;}";
        String js = "(function(){var id='sakaker-gold-silver-theme';var old=document.getElementById(id);if(old)old.remove();var s=document.createElement('style');s.id=id;s.textContent="
                + org.json.JSONObject.quote(css) + ";(document.head||document.documentElement).appendChild(s);})();";
        view.evaluateJavascript(js, null);
        installDialogCloseFallback(view);
    }


    private void exitCustomView() {
        if (customView == null) return;
        try {
            if (customView.getParent() instanceof FrameLayout) {
                ((FrameLayout) customView.getParent()).removeView(customView);
            }
        } catch (Exception ignored) { }
        customView = null;
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        getWindow().getDecorView().setSystemUiVisibility(0);
        setContentView(appRoot);
        if (customViewCallback != null) {
            customViewCallback.onCustomViewHidden();
            customViewCallback = null;
        }
    }

    private void installDialogCloseFallback(WebView view) {
        String js = "(function(){if(window.__sakAppCloseFallback)return;window.__sakAppCloseFallback=true;"
          + "var q='dialog[open],[role=dialog],.modal.show,.modal[aria-modal=true]';"
          + "function visible(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden';}"
          + "function scan(){document.querySelectorAll(q).forEach(function(e){if(!visible(e)||e.dataset.sakAppCloseReady==='1')return;"
          + "if(e.querySelector('button[aria-label*=close i],button[title*=close i],button[data-bs-dismiss=modal],[data-dismiss=modal],.btn-close,.close,[aria-label=إغلاق],[aria-label=Close]'))return;"
          + "e.dataset.sakAppCloseReady='1';var b=document.createElement('button');b.type='button';b.textContent='×';b.setAttribute('aria-label',document.documentElement.lang==='en'?'Close':'إغلاق');"
          + "b.style.cssText='position:absolute!important;top:8px!important;right:8px!important;z-index:2147483647!important;width:42px!important;height:42px!important;min-width:42px!important;padding:0!important;border:1px solid #f2d27c!important;border-radius:50%!important;background:#172b2b!important;color:white!important;font:30px/1 Arial!important;cursor:pointer!important;';"
          + "if(getComputedStyle(e).position==='static')e.style.position='relative';e.appendChild(b);b.addEventListener('click',function(){if(e.tagName==='DIALOG'&&e.open){e.close();return;}e.hidden=true;e.setAttribute('aria-hidden','true');e.style.setProperty('display','none','important');document.body.style.overflow='';e.dispatchEvent(new CustomEvent('sakaker:app-close',{bubbles:true}));});"
          + "});}scan();new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','open','aria-hidden']});})();";
        view.evaluateJavascript(js, null);
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF04191C);
        getWindow().setNavigationBarColor(0xFF04191C);

        LinearLayout root = new LinearLayout(this);
        appRoot = root;
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(0xFF041216);

        LinearLayout header = new LinearLayout(this);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(12, 6, 12, 6);
        header.setBackgroundColor(0xFF07383A);

        TextView title = new TextView(this);
        title.setText("✦ سكاكر | SAKAKER");
        title.setTextColor(0xFF9CFFEA);
        title.setTextSize(18);
        title.setTypeface(null, 1);
        header.addView(title, new LinearLayout.LayoutParams(0, -2, 1));

        Button fullSite = new Button(this);
        fullSite.setText("الموقع الكامل");
        fullSite.setOnClickListener(v -> openFullSite());
        header.addView(fullSite);

        Button channel = new Button(this);
        channel.setText("القناة");
        channel.setOnClickListener(v -> startActivity(new Intent(Intent.ACTION_VIEW,
                Uri.parse(FloatingChannelService.CHANNEL_URL))));
        header.addView(channel);
        root.addView(header);

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        // Firebase popup authentication needs a real secondary WebView window.
        // Without it Android can leave a blank white surface above the signed-in site.
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        // Some sites restrict embedded WebViews; identify as the regular Android browser.
        String browserAgent = settings.getUserAgentString().replace("; wv", "");
        settings.setUserAgentString(browserAgent);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);

        webView.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                applyGoldSilverTheme(view);
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request,
                    android.webkit.WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request.isForMainFrame()) {
                    Toast.makeText(MainActivity.this,
                            "تعذر تحميل موقع سكاكر. تحقق من الإنترنت واضغط الرئيسية لإعادة المحاولة.",
                            Toast.LENGTH_LONG).show();
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleExternalScheme(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleExternalScheme(Uri.parse(url));
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onCreateWindow(WebView view, boolean isDialog,
                    boolean isUserGesture, android.os.Message resultMsg) {
                closePopupWindow(popupWebView);
                WebView popup = new WebView(MainActivity.this);
                popupWebView = popup;
                WebSettings popupSettings = popup.getSettings();
                popupSettings.setJavaScriptEnabled(true);
                popupSettings.setDomStorageEnabled(true);
                popupSettings.setDatabaseEnabled(true);
                popupSettings.setSupportMultipleWindows(true);
                popupSettings.setJavaScriptCanOpenWindowsAutomatically(true);
                popupSettings.setLoadsImagesAutomatically(true);
                popupSettings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
                popupSettings.setUserAgentString(settings.getUserAgentString());
                CookieManager.getInstance().setAcceptCookie(true);
                CookieManager.getInstance().setAcceptThirdPartyCookies(popup, true);
                popup.setBackgroundColor(Color.WHITE);
                popup.setWebViewClient(new WebViewClient() {
                    @Override public boolean shouldOverrideUrlLoading(WebView child, WebResourceRequest request) {
                        return handleExternalScheme(request.getUrl());
                    }
                    @Override public boolean shouldOverrideUrlLoading(WebView child, String url) {
                        return handleExternalScheme(Uri.parse(url));
                    }
                });
                popup.setWebChromeClient(new WebChromeClient() {
                    @Override public void onCloseWindow(WebView window) {
                        closePopupWindow(window);
                    }
                    @Override public void onPermissionRequest(PermissionRequest request) {
                        runOnUiThread(() -> requestWebPermissions(request));
                    }
                });
                webContainer.addView(popup, new FrameLayout.LayoutParams(-1, -1));
                popup.bringToFront();
                WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                transport.setWebView(popup);
                resultMsg.sendToTarget();
                return true;
            }

            @Override public void onCloseWindow(WebView window) {
                closePopupWindow(window);
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                    FileChooserParams params) {
                if (filePathCallback != null) filePathCallback.onReceiveValue(null);
                filePathCallback = callback;
                try {
                    Intent picker = params.createIntent();
                    startActivityForResult(picker, FILE_CHOOSER_REQUEST);
                    return true;
                } catch (Exception error) {
                    filePathCallback = null;
                    Toast.makeText(MainActivity.this, "تعذر فتح منتقي الملفات", Toast.LENGTH_SHORT).show();
                    return false;
                }
            }

            @Override public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> requestWebPermissions(request));
            }

            @Override public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) { callback.onCustomViewHidden(); return; }
                customView = view;
                customViewCallback = callback;
                FrameLayout fullscreen = new FrameLayout(MainActivity.this);
                fullscreen.setBackgroundColor(Color.BLACK);
                fullscreen.addView(view, new FrameLayout.LayoutParams(-1, -1));
                setContentView(fullscreen);
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
                getWindow().getDecorView().setSystemUiVisibility(
                        View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
            }

            @Override public void onHideCustomView() { exitCustomView(); }
        });
        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            try {
                DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                request.setMimeType(mimeType);
                String cookie = CookieManager.getInstance().getCookie(url);
                if (cookie != null && !cookie.isEmpty()) request.addRequestHeader("Cookie", cookie);
                request.addRequestHeader("User-Agent", userAgent);
                request.setTitle("تنزيل من سكاكر");
                request.setDescription("جارٍ تنزيل الملف");
                request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS,
                        android.webkit.URLUtil.guessFileName(url, contentDisposition, mimeType));
                ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(request);
                Toast.makeText(this, "بدأ التنزيل", Toast.LENGTH_SHORT).show();
            } catch (Exception error) {
                Toast.makeText(this, "تعذر بدء التنزيل", Toast.LENGTH_SHORT).show();
            }
        });
        webView.loadUrl(SITE_URL);
        webContainer = new FrameLayout(this);
        webContainer.setBackgroundColor(0xFF041216);
        webContainer.addView(webView, new FrameLayout.LayoutParams(-1, -1));
        root.addView(webContainer, new LinearLayout.LayoutParams(-1, 0, 1));

        LinearLayout footer = new LinearLayout(this);
        footer.setPadding(8, 4, 8, 4);
        footer.setBackgroundColor(0xFF07383A);
        Button home = new Button(this);
        home.setText("الرئيسية");
        home.setOnClickListener(v -> webView.loadUrl(SITE_URL));
        footer.addView(home, new LinearLayout.LayoutParams(0, -2, 1));
        Button back = new Button(this);
        back.setText("رجوع");
        back.setOnClickListener(v -> { if (webView.canGoBack()) webView.goBack(); });
        footer.addView(back, new LinearLayout.LayoutParams(0, -2, 1));
        Button floating = new Button(this);
        floating.setText("نافذة القناة");
        floating.setOnClickListener(v -> startFloating());
        footer.addView(floating, new LinearLayout.LayoutParams(0, -2, 1));
        root.addView(footer);
        setContentView(root);
        checkForAppUpdate();
    }

    private void closePopupWindow(WebView window) {
        if (window == null) return;
        try {
            if (window.getParent() instanceof FrameLayout) {
                ((FrameLayout) window.getParent()).removeView(window);
            }
        } catch (Exception ignored) { }
        try { window.stopLoading(); window.destroy(); } catch (Exception ignored) { }
        if (popupWebView == window) popupWebView = null;
        if (webView != null) webView.bringToFront();
    }

    private void openFullSite() {
        try {
            Intent browser = new Intent(Intent.ACTION_VIEW, Uri.parse(SITE_URL));
            startActivity(browser);
        } catch (Exception error) {
            Toast.makeText(this, "تعذر فتح الموقع. تأكد من وجود متصفح على الهاتف.", Toast.LENGTH_LONG).show();
        }
    }

    private boolean handleExternalScheme(Uri uri) {
        String scheme = uri.getScheme();
        if (scheme == null || "http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) return false;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (Exception ignored) {
            Toast.makeText(this, "لا يوجد تطبيق مناسب لفتح هذا الرابط", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    private void requestWebPermissions(PermissionRequest request) {
        java.util.ArrayList<String> needed = new java.util.ArrayList<>();
        for (String resource : request.getResources()) {
            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)
                    && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED)
                needed.add(Manifest.permission.RECORD_AUDIO);
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)
                    && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED)
                needed.add(Manifest.permission.CAMERA);
        }
        if (needed.isEmpty()) {
            request.grant(request.getResources());
        } else {
            pendingWebPermissionRequest = request;
            requestPermissions(needed.toArray(new String[0]), WEB_PERMISSION_REQUEST);
        }
    }

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == WEB_PERMISSION_REQUEST && pendingWebPermissionRequest != null) {
            boolean allowed = grantResults.length > 0;
            for (int result : grantResults) allowed &= result == PackageManager.PERMISSION_GRANTED;
            if (allowed) pendingWebPermissionRequest.grant(pendingWebPermissionRequest.getResources());
            else pendingWebPermissionRequest.deny();
            pendingWebPermissionRequest = null;
        }
    }

    private void startFloating() {
        if (!Settings.canDrawOverlays(this)) {
            Intent permission = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + getPackageName()));
            startActivityForResult(permission, OVERLAY_REQUEST);
            return;
        }
        Intent service = new Intent(this, FloatingChannelService.class);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) startForegroundService(service);
        else startService(service);
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == OVERLAY_REQUEST && Settings.canDrawOverlays(this)) startFloating();
        if (request == FILE_CHOOSER_REQUEST && filePathCallback != null) {
            Uri[] results = null;
            if (result == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int count = data.getClipData().getItemCount();
                    results = new Uri[count];
                    for (int i = 0; i < count; i++) results[i] = data.getClipData().getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        }
    }

    @Override public void onBackPressed() {
        if (customView != null) { exitCustomView(); return; }
        if (popupWebView != null) { closePopupWindow(popupWebView); return; }
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (filePathCallback != null) { filePathCallback.onReceiveValue(null); filePathCallback = null; }
        if (pendingWebPermissionRequest != null) { pendingWebPermissionRequest.deny(); pendingWebPermissionRequest = null; }
        if (popupWebView != null) { closePopupWindow(popupWebView); }
        if (webView != null) { webView.destroy(); webView = null; }
        super.onDestroy();
    }
}
