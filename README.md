# TrumpWatch

TrumpWatch is a dashboard that tracks the current U.S. presidential term through **20 January 2029**. It combines a live countdown, FRED economic indicators, Trump-related news, verified quotes, government metrics, API health, and operational notifications.

## Repository layout

| Path | Purpose |
|---|---|
| `client/` | React 19 and Tailwind web dashboard |
| `server/` | Express and tRPC backend, external-data services, and API health logic |
| `drizzle/` | MySQL/TiDB schema for metrics, news, quotes, statuses, and reports |
| `shared/` | Shared application constants and types |
| `mobile-android/` | Native Expo/React Native Android application, home-screen widgets, background refresh, and Android tests |

## Web application

The web application uses React 19, Tailwind 4, Express 4, tRPC 11, Drizzle ORM, and Vitest.

```bash
pnpm install
pnpm dev
pnpm test
```

The tests need a MySQL or MariaDB database in `DATABASE_URL`. **Use an empty local database, never production:** they write and delete rows. Apply the schema with `npx drizzle-kit migrate` first.

### Privacy policy

`client/public/privacy.html` is served at `/privacy.html` and linked from the app and the site. Update it whenever the data handling or the host changes; it names the current host and its analytics.

### Data sources

| Data | Source | Key |
|---|---|---|
| Economy, population | FRED | `FRED_API_KEY` |
| National debt, federal spending | U.S. Treasury Fiscal Data | none |
| Executive orders and other presidential documents | Federal Register | none |
| News | The Conversation, ProPublica, KFF Health News feeds | none |
| Quotes | Archive collected from the What Does Trump Think API, which has been down since September 2026 | none |

Nothing is shown unless a source returned it. News sources are listed in `server/services/newsSources.ts`; check a publisher's reuse terms before adding one. `NEWS_API_KEY` is no longer used.

The host stops the server when nobody visits. `server/services/refresh.ts` therefore refreshes outdated sources during the first dashboard request, waiting at most 8 seconds.

## Android application

The Android source is intentionally kept in `mobile-android/` so it can evolve independently from the web deployment.

```bash
cd mobile-android
npm install
npm run check
npm test
```

The mobile application is fully native: it reads the production tRPC dashboard contract and renders Overview, News, and About screens in Ukrainian or English. Saved data stays available offline. It also includes countdown and economic home-screen widgets.
