# SAKAKER Official Android app

The Android application is a native shell for the SAKAKER website. The APK reviewed for this update identifies itself as **version 3.9** (version code **15**, package `co.sakaker.official`). This describes the uploaded APK, not a claim that it has passed full device testing.

## What the app currently does
- Loads `https://sakaker.co/` in an Android WebView.
- Supports the site's JavaScript and local web storage needed by its web experience.
- Shows a top loading progress indicator and preserves WebView navigation state.
- Adds a close control to the site's existing login modal.
- Keeps Google/Firebase sign-in hosts in the app's navigation allowlist; unrelated web links open in the external browser.
- Denies web-origin camera, microphone, and location permission requests.
- Rejects TLS certificate errors and enables Android WebView Safe Browsing.

## Security boundaries
- Only SAKAKER and the explicitly listed Google/Firebase identity hosts are allowed to navigate inside the WebView. Review this list if the site's authentication provider changes.
- File and content-provider access are disabled; mixed HTTP/HTTPS content is blocked.
- JavaScript is enabled because the SAKAKER website requires it. No native JavaScript bridge is exposed.
- Third-party cookies remain enabled for the current authentication flow. Test login/logout after changing this setting.
- External HTTP(S) destinations are handed to the device browser. Unsupported or dangerous schemes (including `file:`, `content:`, and arbitrary `intent:`) are not launched.

## Build and release
Use Android Studio, JDK 17, and Android SDK 35. Build with the Gradle wrapper / project Gradle configuration. Release signing is handled in CI using the repository's configured Android signing secrets; never commit the keystore or passwords.

**Version metadata note:** the APK manifest reports version name `3.9` and version code `15`. The current Gradle configuration specifies version name `3.9.3` with the same version code. Keep these values synchronized when producing the next APK so the README, source configuration, APK metadata, and website download label agree.

Test release APKs on a physical Android device, especially Google sign-in, back navigation, external links, and network/certificate failure.

## Legacy code
The old floating YouTube overlay implementation is not part of the current main activity flow. It is retained only as legacy source pending cleanup; it must not be documented as an active app feature or advertised as working.
