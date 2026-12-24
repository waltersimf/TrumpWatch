/** Writes client/public/data.json for the site and data/state.json for the next run. */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { collect, type State } from "./collect";

const STATE_FILE = "data/state.json";
const previous: State = existsSync(STATE_FILE)
  ? JSON.parse(readFileSync(STATE_FILE, "utf8"))
  : { economy: [], government: [], news: [] };

// "::warning::" makes the message visible on the GitHub Actions run page.
const data = await collect(previous, process.env.FRED_API_KEY, new Date(), (message) => console.log(`::warning::${message}`));
const { economy, government, news } = data;

writeFileSync("client/public/data.json", JSON.stringify(data));
// No timestamps here, so the file changes, and is committed, only with new data.
writeFileSync(STATE_FILE, `${JSON.stringify({ economy, government, news } satisfies State, null, 2)}\n`);
console.log(data.sources, { economy: economy.length, government: government.length, news: news.length });
