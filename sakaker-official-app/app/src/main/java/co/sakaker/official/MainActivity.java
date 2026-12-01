package co.sakaker.official;

import android.Manifest;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.net.ConnectivityManager;
import android.net.Network;
import android.webkit.GeolocationPermissions;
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
    private static final int LOCATION_PERMISSION_REQUEST = 7107;
    private WebView webView;
    private WebView popupWebView;
    private boolean popupAuthCallbackSeen = false;
    private FrameLayout popupContainer;
    private FrameLayout webContainer;
    private LinearLayout appRoot;
    private View customView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private ValueCallback<Uri[]> filePathCallback;
    private PermissionRequest pendingWebPermissionRequest;
    private GeolocationPermissions.Callback pendingGeolocationCallback;
    private String pendingGeolocationOrigin;
    private ConnectivityManager connectivityManager;
    private ConnectivityManager.NetworkCallback networkCallback;
    private boolean showingOfflinePage = false;
    private static final String SITE_URL = "https://sakaker.co/";
    private LegacyAppConfig legacyConfig;

    private void attachDownloadHandler(WebView target) {
        target.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            try {
                Uri downloadUri = Uri.parse(url);
                DownloadManager.Request request = new DownloadManager.Request(downloadUri);
                if (mimeType != null) request.setMimeType(mimeType);
                String cookie = CookieManager.getInstance().getCookie(url);
                if (cookie != null && !cookie.isEmpty()) request.addRequestHeader("Cookie", cookie);
                if (userAgent != null) request.addRequestHeader("User-Agent", userAgent);
                request.setTitle(android.webkit.URLUtil.guessFileName(url, contentDisposition, mimeType));
                request.setDescription("تنزيل من سكاكر | Sakaker download");
                request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS,
                        android.webkit.URLUtil.guessFileName(url, contentDisposition, mimeType));
                DownloadManager manager = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                if (manager == null) throw new IllegalStateException("Download service unavailable");
                manager.enqueue(request);
                Toast.makeText(this, "بدأ التنزيل | Download started", Toast.LENGTH_SHORT).show();
            } catch (Exception ex) {
                Toast.makeText(this, "تعذر بدء التنزيل | Download failed", Toast.LENGTH_LONG).show();
            }
        });
    }

    private void applyGoldSilverTheme(WebView view) {
        // Keep the app's gold/charcoal shell without repainting the site's icon dock
        // or the Entertainment Station dialog and its controls.
        String css = ":root{color-scheme:dark;--bg:#17130a!important;--gold:#d6b45b!important;--accent:#d6b45b!important;--text:#d3d3d3!important;--silver:#d3d3d3!important;}"
                + "html,body{background-color:#17130a!important;color:#d3d3d3!important;}"
                + "body{background-image:radial-gradient(ellipse at top,#30230d 0%,#17130a 72%)!important;}"
                + "body *:not(svg):not(path):not(img):not(video):not(canvas):not(#sakakerAllIconsDock):not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *):not(#sakMusicPlayer):not(#sakMusicPlayer *):not(#emeraldMusicHost):not(#emeraldMusicHost *){color:#d3d3d3!important;}"
                + "a:not(#sakakerAllIconsDock a):not(#sakEntertainmentStationRuntime a):not(#sakCastleGameModal a):not(#sakPongArena a):not(#sakEmeraldChess a){text-decoration-color:#b99a4b!important;}"
                + "button:not(#sakakerAllIconsDock button):not(#sakEntertainmentStationRuntime button):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal button):not(#sakPongArena button):not(#sakEmeraldChess button):not(#sakMusicPlayer button):not(#sakMusicPlayer *):not(#emeraldMusicHost button):not(#emeraldMusicHost *),[role=button]:not(#sakakerAllIconsDock [role=button]):not(#sakEntertainmentStationRuntime [role=button]):not(#sakCastleGameModal [role=button]):not(#sakPongArena [role=button]):not(#sakEmeraldChess [role=button]):not(#sakMusicPlayer [role=button]):not(#sakMusicPlayer *):not(#emeraldMusicHost [role=button]):not(#emeraldMusicHost *){background:linear-gradient(135deg,#8e6d25,#493611)!important;border:1px solid #d6b45b!important;color:#eeeeee!important;}"
                + "input:not(#sakEntertainmentStationRuntime input):not(#sakCastleGameModal input):not(#sakPongArena input):not(#sakEmeraldChess input):not(#sakMusicPlayer *):not(#emeraldMusicHost *),textarea:not(#sakEntertainmentStationRuntime textarea):not(#sakCastleGameModal textarea):not(#sakPongArena textarea):not(#sakEmeraldChess textarea):not(#sakMusicPlayer *):not(#emeraldMusicHost *),select:not(#sakEntertainmentStationRuntime select):not(#sakCastleGameModal select):not(#sakPongArena select):not(#sakEmeraldChess select):not(#sakMusicPlayer *):not(#emeraldMusicHost *){background-color:#211a0e!important;border-color:#a8893d!important;color:#d3d3d3!important;}"
                + "article:not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *),[class*=card]:not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *),[class*=panel]:not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *),[class*=modal]:not(#sakakerAllIconsDock *):not(#sakEntertainmentStationRuntime *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *),[class*=folder]:not(#sakakerAllIconsDock *):not(#sakCastleGameModal *):not(#sakPongArena *):not(#sakEmeraldChess *){border-color:rgba(214,180,91,.48)!important;}";
        // Preserve the compact, readable, scrollable Firebase login surface in the legacy full-screen app.
        css += "#loginOverlay{box-sizing:border-box!important;padding:12px!important;align-items:center!important;justify-content:center!important;z-index:2147483000!important;background:rgba(3,12,15,.94)!important;backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important;}"
                + "#loginBox{width:min(380px,calc(100vw - 28px))!important;max-width:calc(100vw - 28px)!important;height:auto!important;min-height:0!important;max-height:calc(100dvh - 28px)!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important;box-sizing:border-box!important;border-radius:22px!important;padding:clamp(14px,4vw,22px)!important;background:linear-gradient(145deg,rgba(8,35,32,.99),rgba(12,20,28,.99))!important;border:1px solid #d6b45b!important;box-shadow:0 18px 55px rgba(0,0,0,.78),0 0 24px rgba(0,220,190,.16)!important;color:#fff!important;}"
                + "#loginBox form{min-width:0!important;max-width:100%!important;}#loginBox input,#loginBox select,#loginBox button{max-width:100%!important;box-sizing:border-box!important;}"
                + "#loginBox :is(h1,h2,h3,h4,label,p,span,strong,small){color:#fff!important;text-shadow:0 1px 2px rgba(0,0,0,.55)!important;}"
                + "#loginBox :is(input,select,textarea){background:#fff!important;color:#17212b!important;border:1px solid #d6b45b!important;border-radius:10px!important;min-height:44px!important;}"
                + "#loginBox :is(input,textarea)::placeholder{color:#59636e!important;opacity:1!important;}"
                + "#loginBox :is(button,[role=button]){background:linear-gradient(135deg,#e0c16a,#94702b)!important;color:#111!important;border:1px solid #ffe6a0!important;font-weight:800!important;text-shadow:none!important;min-height:46px!important;}"
                + "#loginBox a{color:#ffe28a!important;text-decoration:underline!important;}#loginOverlay button,#loginOverlay [role=button]{pointer-events:auto!important;}"
                + "@media(max-width:480px){#loginBox{width:calc(100vw - 24px)!important;max-width:calc(100vw - 24px)!important;max-height:calc(100dvh - 20px)!important;overflow-y:auto!important;}}"
                + "@media(max-height:620px){#loginBox{max-height:calc(100dvh - 18px)!important;padding:12px!important;}}";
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
        legacyConfig = LegacyAppConfig.load(this);
        getWindow().setStatusBarColor(0xFF04191C);
        getWindow().setNavigationBarColor(0xFF04191C);

        // The old SAKAKER Web2App experience is the app's full-screen content.
        // Keep the 3.3 native shell identity, but remove the newer header/footer UI.
        LinearLayout root = new LinearLayout(this);
        appRoot = root;
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(0xFF071A17);
        root.setPadding(0, 0, 0, 0);

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setGeolocationEnabled(true);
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
                if (request.isForMainFrame() && !showingOfflinePage) {
                    showingOfflinePage = true;
                    view.loadUrl("file:///android_asset/legacy/no_internet.html");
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
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                handleGeolocationPrompt(origin, callback);
            }

            @Override public boolean onCreateWindow(WebView view, boolean isDialog,
                    boolean isUserGesture, android.os.Message resultMsg) {
                closePopupWindow(popupWebView);
                popupAuthCallbackSeen = false;
                WebView popup = new WebView(MainActivity.this);
                popupWebView = popup;
                WebSettings popupSettings = popup.getSettings();
                popupSettings.setJavaScriptEnabled(true);
                popupSettings.setDomStorageEnabled(true);
                popupSettings.setDatabaseEnabled(true);
                popupSettings.setGeolocationEnabled(true);
                popupSettings.setSupportMultipleWindows(true);
                popupSettings.setJavaScriptCanOpenWindowsAutomatically(true);
                popupSettings.setLoadsImagesAutomatically(true);
                popupSettings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
                popupSettings.setUserAgentString(settings.getUserAgentString());
                CookieManager.getInstance().setAcceptCookie(true);
                CookieManager.getInstance().setAcceptThirdPartyCookies(popup, true);
                // Avoid exposing a white flash while the identity provider returns to the app.
                popup.setBackgroundColor(0xFF071A17);
                attachDownloadHandler(popup);
                popup.setWebViewClient(new WebViewClient() {
                    @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                        handleGeolocationPrompt(origin, callback);
                    }
                    @Override public boolean shouldOverrideUrlLoading(WebView child, WebResourceRequest request) {
                        return handleExternalScheme(request.getUrl());
                    }
                    @Override public boolean shouldOverrideUrlLoading(WebView child, String url) {
                        return handleExternalScheme(Uri.parse(url));
                    }
                    @Override public void onPageStarted(WebView child, String url,
                            android.graphics.Bitmap favicon) {
                        super.onPageStarted(child, url, favicon);
                        // Record the Firebase OAuth callback even if WebView immediately
                        // navigates the popup to about:blank after the callback completes.
                        if (url != null && url.contains("/__/auth/handler")) {
                            popupAuthCallbackSeen = true;
                        }
                    }
                    @Override public void onPageFinished(WebView child, String url) {
                        super.onPageFinished(child, url);
                        if (url != null && url.contains("/__/auth/handler")) {
                            popupAuthCallbackSeen = true;
                        }
                        // Firebase completes sign-in in the opener. Android WebView may leave
                        // the child window on a blank document instead of closing it itself.
                        boolean blankAfterCallback = popupAuthCallbackSeen && url != null
                                && ("about:blank".equalsIgnoreCase(url)
                                || "data:text/html,chromewebdata".equalsIgnoreCase(url));
                        if (popupAuthCallbackSeen && (url != null && url.contains("/__/auth/handler")
                                || blankAfterCallback)) {
                            new android.os.Handler(getMainLooper()).postDelayed(() -> {
                                if (popupWebView == child && popupAuthCallbackSeen) {
                                    closePopupWindow(child);
                                    popupAuthCallbackSeen = false;
                                    if (webView != null) webView.bringToFront();
                                }
                            }, 650);
                        }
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
                // Keep a native close control above the secondary auth window.
                // Some identity-provider flows finish on a blank page without calling window.close().
                popupContainer = new FrameLayout(MainActivity.this);
                popupContainer.setBackgroundColor(0xFF071A17);
                popupContainer.addView(popup, new FrameLayout.LayoutParams(-1, -1));
                Button closePopup = new Button(MainActivity.this);
                closePopup.setText("×");
                closePopup.setTextSize(26);
                closePopup.setAllCaps(false);
                closePopup.setContentDescription("إغلاق نافذة تسجيل الدخول");
                closePopup.setTextColor(Color.WHITE);
                closePopup.setBackgroundTintList(android.content.res.ColorStateList.valueOf(0xFF174D3B));
                closePopup.setMinWidth(0);
                closePopup.setMinimumWidth(0);
                closePopup.setMinHeight(0);
                closePopup.setMinimumHeight(0);
                FrameLayout.LayoutParams closeParams =
                        new FrameLayout.LayoutParams(52, 52, Gravity.TOP | Gravity.END);
                closeParams.setMargins(0, 12, 12, 0);
                popupContainer.addView(closePopup, closeParams);
                closePopup.setOnClickListener(v -> closePopupWindow(popup));
                webContainer.addView(popupContainer, new FrameLayout.LayoutParams(-1, -1));
                popupContainer.bringToFront();
                closePopup.bringToFront();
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
        attachDownloadHandler(webView);
        webContainer = new FrameLayout(this);
        webContainer.setBackgroundColor(0xFF071A17);
        webContainer.addView(webView, new FrameLayout.LayoutParams(-1, -1));
        root.addView(webContainer, new LinearLayout.LayoutParams(-1, -1));

        // Match the old Web2App pull-to-refresh behavior without adding visible controls.
        final float[] pullStartY = {-1f};
        webView.setOnTouchListener((v, event) -> {
            if (event.getAction() == android.view.MotionEvent.ACTION_DOWN) {
                pullStartY[0] = event.getY();
            } else if (event.getAction() == android.view.MotionEvent.ACTION_UP
                    || event.getAction() == android.view.MotionEvent.ACTION_CANCEL) {
                float distance = pullStartY[0] < 0 ? 0 : event.getY() - pullStartY[0];
                if (event.getAction() == android.view.MotionEvent.ACTION_UP
                        && legacyConfig.isPullRefreshEnabled()
                        && webView.getScrollY() == 0 && distance > 120f) {
                    webView.reload();
                }
                pullStartY[0] = -1f;
            }
            return false;
        });

        webView.loadUrl(legacyConfig.getWebsiteUrl());
        setContentView(root);
        registerNetworkMonitor();
    }

    private void handleGeolocationPrompt(String origin, GeolocationPermissions.Callback callback) {
        boolean granted = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
        if (granted) {
            callback.invoke(origin, true, false);
            return;
        }
        if (pendingGeolocationCallback != null) pendingGeolocationCallback.invoke(pendingGeolocationOrigin, false, false);
        pendingGeolocationOrigin = origin;
        pendingGeolocationCallback = callback;
        requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, LOCATION_PERMISSION_REQUEST);
    }

    private void registerNetworkMonitor() {
        connectivityManager = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        if (connectivityManager == null) return;
        networkCallback = new ConnectivityManager.NetworkCallback() {
            @Override public void onAvailable(Network network) {
                runOnUiThread(() -> {
                    if (showingOfflinePage && webView != null) {
                        showingOfflinePage = false;
                        webView.loadUrl(legacyConfig.getWebsiteUrl());
                    }
                });
            }
        };
        try { connectivityManager.registerDefaultNetworkCallback(networkCallback); }
        catch (Exception ignored) { networkCallback = null; }
    }

    private void closePopupWindow(WebView window) {
        if (window == null) return;
        try {
            if (popupContainer != null && popupContainer.getParent() instanceof FrameLayout) {
                ((FrameLayout) popupContainer.getParent()).removeView(popupContainer);
            } else if (window.getParent() instanceof FrameLayout) {
                ((FrameLayout) window.getParent()).removeView(window);
            }
        } catch (Exception ignored) { }
        try { window.stopLoading(); window.destroy(); } catch (Exception ignored) { }
        if (popupWebView == window) {
            popupWebView = null;
            popupContainer = null;
        }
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
        if (requestCode == LOCATION_PERMISSION_REQUEST && pendingGeolocationCallback != null) {
            boolean allowed = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                    || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
            pendingGeolocationCallback.invoke(pendingGeolocationOrigin, allowed, false);
            pendingGeolocationCallback = null;
            pendingGeolocationOrigin = null;
            return;
        }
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
        if (pendingGeolocationCallback != null) { pendingGeolocationCallback.invoke(pendingGeolocationOrigin, false, false); pendingGeolocationCallback = null; }
        if (connectivityManager != null && networkCallback != null) { try { connectivityManager.unregisterNetworkCallback(networkCallback); } catch (Exception ignored) { } networkCallback = null; }
        if (popupWebView != null) { closePopupWindow(popupWebView); }
        if (webView != null) { webView.destroy(); webView = null; }
        super.onDestroy();
    }
}