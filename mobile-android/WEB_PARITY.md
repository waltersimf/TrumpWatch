# Android and web

The app renders its own native screens. It and the website read the same file,
`data.json` on GitHub Pages; `shared/data.ts` describes it.

## Deliberate differences from the website

- **Source status is not shown.** The app says instead when it shows saved data, or
  data older than a day, and from when.
- The interface is Ukrainian on Ukrainian devices and English everywhere else.
- Links open in the system browser.
