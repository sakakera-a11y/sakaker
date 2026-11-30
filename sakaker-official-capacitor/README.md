# Sakaker Official — iPhone

This iOS target uses Capacitor with the existing Sakaker website at https://sakaker.co/.
It keeps the same application identifier as the Android app: `co.sakaker.official`,
and the app version line is aligned to 1.0.6 without changing the Android project.

## Build verification

GitHub Actions installs the Capacitor dependencies, generates the iOS native project,
syncs the website configuration, and builds an unsigned iOS device app. The unsigned
artifact is for build verification only and cannot be installed directly on a physical
iPhone.

## Distribution

Installing on an iPhone and publishing through TestFlight or the App Store requires
Apple signing credentials, an Apple Developer account, and App Store Connect setup.
No Apple credentials are embedded in this repository.

The app loads the live bilingual Sakaker website. Website updates therefore appear
inside the app without rebuilding the iOS binary. Native permission prompts are added
for camera, microphone, and photo library access when the site requests those features.
