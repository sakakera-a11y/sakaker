# SAKAKER Official Android app

The Android app opens https://sakaker.co/ in a branded **Chrome Custom Tab**, matching the emergency reference build Android 3.9. Custom Tabs preserve the browser context used by Google/Firebase sign-in.

## App behavior
- Opens the SAKAKER website in an in-app browser tab with the app's emerald theme.
- Shows a recovery screen with retry and external-browser actions if Custom Tabs cannot be found or launched.
- Android 11+ package visibility declares the Custom Tabs service query.
- Uses the AndroidX Browser library; no embedded WebView is used for the main website flow.

## Version and compatibility
- Package: `co.sakaker.official`
- Version: `3.9.4` (version code `16`), a forward update from the emergency 3.9 / code 15 APK.
- Minimum Android: API 26; target/compile SDK: 35.
- Keep the existing release signing key, package ID, and update path unchanged.

## Build and release
Use JDK 17 and Android SDK 35 with Gradle 8.9. Release signing is performed in CI using repository secrets; never commit the keystore or passwords.

Test on a physical device: launch Custom Tab, Google/Firebase sign-in, retry and external-browser fallback, and update installation over the emergency APK. The CI build result is not a substitute for on-device verification.
