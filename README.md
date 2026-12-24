# TrumpWatch

A countdown to the end of the U.S. presidential term on **20 January 2029**, with U.S. economic and government figures, Trump-related news and quotes. There is a website and a native Android app.

- Website: <https://waltersimf.github.io/TrumpWatch/>
- Privacy policy: <https://waltersimf.github.io/TrumpWatch/privacy.html>

## How it works

There is no server or database. Every hour a [GitHub Actions workflow](.github/workflows/publish.yml) collects the data, builds the site and publishes both to GitHub Pages. The site and the app read the same `data.json`.

| Path | Purpose |
|---|---|
| `collector/` | Fetches the data; `quotes.json` is the quote archive |
| `data/state.json` | Last values received, updated by the workflow |
| `shared/` | Data format and countdown |
| `client/` | React website |
| `mobile-android/` | Expo / React Native Android app with home-screen widgets |

A source that fails keeps its last values. Nothing is shown unless a source returned it.

## Setup

1. **Settings → Pages → Build and deployment → Source**: GitHub Actions.
2. **Settings → Secrets and variables → Actions**: add `FRED_API_KEY`, a free key from <https://fredaccount.stlouisfed.org/apikeys>.
3. **Actions → Collect data and publish → Run workflow**.

The schedule works only on the default branch.

## Development

```bash
pnpm install
pnpm collect   # writes client/public/data.json; economic data needs FRED_API_KEY
pnpm dev
pnpm check && pnpm test
```

For the app:

```bash
cd mobile-android
npm install
npm run check && npm test
```

## Data sources

| Data | Source |
|---|---|
| Economy, population | FRED |
| National debt, federal spending | U.S. Treasury Fiscal Data |
| Executive orders and other presidential documents | Federal Register |
| News | The Conversation, ProPublica, KFF Health News |
| Quotes | Archive of the What Does Trump Think API, which has been down since September 2026 |

News sources are listed in `collector/news.ts`. Check a publisher's reuse terms before adding one. KFF Health News allows only noncommercial use, and The Conversation may charge for commercial use.

`client/public/privacy.html` describes how data is handled. Update it when that changes.
