# Abwalqmr Zmrd Castle

Independent PWA path: https://sakaker.co/castle/

The app shell is isolated under `/castle/` and displays the existing site URL inside its own frame. Its manifest and service worker are scoped to this path. The Android Digital Asset Links declaration remains at the domain-wide required location `/.well-known/assetlinks.json`.
