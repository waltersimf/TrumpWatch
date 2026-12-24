# Android and web

Since 1.1.0 the Android app renders its own native screens. Before that it displayed
the production site in a WebView, which risked rejection by Google Play and showed
nothing offline. Both clients read the same tRPC API.

## Deliberate differences from the web dashboard

- **Government figures from an old backend are hidden.** Backends before 1.1 served
  hard-coded values; the app recognizes them by their source links.
- **API status and operational alerts are not shown.** They describe the backend, not
  the reader's data. The app instead says when it shows saved data and from when.
- The interface is Ukrainian on Ukrainian devices and English everywhere else.
- Links open in the system browser.
