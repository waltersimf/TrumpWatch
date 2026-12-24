/**
 * Starts the background services when the server starts.
 */

import { initializeMilestones } from "../db";
import { checkMilestones } from "./countdownService";
import { fetchFredData } from "./fredService";
import { fetchGovernmentData, GOVERNMENT_API_NAME } from "./governmentDataService";
import { fetchPoliticalNews, NEWS_API_NAME } from "./newsService";
import { fetchRandomQuote, QUOTES_API_NAME } from "./quotesService";
import { enableOnDemandRefresh } from "./refresh";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

function every(intervalMs: number, name: string, run: () => Promise<unknown>): void {
  const safely = () => run().catch((error) => console.error(`[Services] ${name} failed:`, error));
  void safely();
  setInterval(safely, intervalMs);
}

export async function initializeServices(): Promise<void> {
  try {
    await initializeMilestones();
  } catch (error) {
    console.error("[Services] Milestones could not be initialized:", error);
  }

  // The sources publish daily or monthly, so there is no need to ask more often.
  every(HOUR, "FRED", fetchFredData);
  every(HOUR, "Government data", fetchGovernmentData);
  every(30 * MINUTE, "News", fetchPoliticalNews);
  every(24 * HOUR, QUOTES_API_NAME, fetchRandomQuote);
  every(HOUR, "Countdown", checkMilestones);

  enableOnDemandRefresh([
    { apiName: "FRED", maxAgeMs: 2 * HOUR, run: fetchFredData },
    { apiName: GOVERNMENT_API_NAME, maxAgeMs: 2 * HOUR, run: fetchGovernmentData },
    { apiName: NEWS_API_NAME, maxAgeMs: HOUR, run: fetchPoliticalNews },
  ]);
  console.log("[Services] Background services started");
}
