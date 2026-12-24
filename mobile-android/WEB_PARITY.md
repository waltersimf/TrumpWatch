# Android and web

Since 1.1.0 the Android app renders its own native screens. Before that it displayed
the production site in a WebView, which risked rejection by Google Play and showed
nothing offline. Both clients read the same tRPC API.

## Deliberate differences from the web dashboard

- **Government metrics are not shown.** The backend serves constants from
  `server/services/governmentDataService.ts`, not values fetched from Treasury or
  Census. Add the section once the backend fetches real data.
- **API status and operational alerts are not shown.** They describe the backend, not
  the reader's data. The app instead says when it shows saved data and from when.
- **The countdown ends at 17:00 UTC (noon in Washington)** on January 20, 2029.
- The interface is Ukrainian on Ukrainian devices and English everywhere else.
- Links open in the system browser.
