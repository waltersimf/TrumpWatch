/**
 * On-demand refresh.
 *
 * The host stops the server when nobody visits, and the timers stop with it.
 * The first request after a pause therefore refreshes outdated sources and
 * waits briefly, instead of returning data that can be days old.
 */

import { getApiStatus } from "../db";

const MAX_WAIT_MS = 8_000;

export interface RefreshSource {
  apiName: string;
  maxAgeMs: number;
  run: () => Promise<void>;
}

let sources: RefreshSource[] = [];

/** Called once the server has started its services; until then nothing is refreshed. */
export function enableOnDemandRefresh(registered: RefreshSource[]): void {
  sources = registered;
}

async function isOutdated(source: RefreshSource, now: number): Promise<boolean> {
  const status = await getApiStatus(source.apiName);
  // A failed attempt counts too: a broken source must not slow down every visit.
  const lastAttempt = Math.max(
    status?.lastSuccessfulFetch?.getTime() ?? 0,
    status?.lastFailedFetch?.getTime() ?? 0
  );
  return now - lastAttempt > source.maxAgeMs;
}

export async function refreshOutdatedSources(maxWaitMs = MAX_WAIT_MS): Promise<void> {
  if (sources.length === 0) return;

  const refresh = async () => {
    const now = Date.now();
    await Promise.all(
      sources.map(async (source) => {
        try {
          if (await isOutdated(source, now)) await source.run();
        } catch (error) {
          console.error(`[Refresh] ${source.apiName} failed:`, error);
        }
      })
    );
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, maxWaitMs);
  });
  await Promise.race([refresh(), timeout]);
  clearTimeout(timer);
}
