/**
 * Government data service.
 * Debt and spending come from the Treasury's Fiscal Data API, which needs no
 * key. Population comes from FRED (series POPTHM, U.S. Bureau of Economic
 * Analysis). Nothing is stored unless the source returned it.
 */

import { updateApiStatus, upsertGovernmentMetric } from "../db";
import type { InsertGovernmentMetric } from "../../drizzle/schema";
import { fetchLatestObservation } from "./fredService";
import { GOVERNMENT_SOURCE_URLS } from "./governmentUrl";
import { singleFlight } from "./singleFlight";

export const GOVERNMENT_API_NAME = "DataGov";

const TREASURY_BASE_URL =
  "https://api.fiscaldata.treasury.gov/services/api/fiscal_service";

type TreasuryRow = Record<string, string | null>;

async function fetchLatestTreasuryRow(
  path: string,
  query: Record<string, string>
): Promise<TreasuryRow> {
  const url = new URL(`${TREASURY_BASE_URL}/${path}`);
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, value);
  url.searchParams.set("page[size]", "1");

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Treasury API error ${response.status} for ${path}`);

  const body = (await response.json()) as { data?: TreasuryRow[] };
  const row = body.data?.[0];
  if (!row) throw new Error(`Treasury API returned no rows for ${path}`);
  return row;
}

function scaled(raw: string | null | undefined, divisor: number, digits: number): string {
  const value = Number(raw);
  if (!raw || !Number.isFinite(value) || value <= 0) {
    throw new Error(`Unusable government value: ${raw}`);
  }
  return (value / divisor).toFixed(digits);
}

function requireDate(raw: string | null | undefined): string {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    throw new Error(`Unusable government date: ${raw}`);
  }
  return raw;
}

async function fetchFederalDebt(): Promise<InsertGovernmentMetric> {
  const row = await fetchLatestTreasuryRow("v2/accounting/od/debt_to_penny", {
    sort: "-record_date",
  });
  return {
    metricKey: "FEDERAL_DEBT",
    metricName: "Total Public Debt Outstanding",
    value: scaled(row.tot_pub_debt_out_amt, 1e12, 2),
    date: requireDate(row.record_date),
    unit: "Trillions of USD",
    sourceUrl: GOVERNMENT_SOURCE_URLS.debt,
  };
}

async function fetchFederalOutlays(): Promise<InsertGovernmentMetric> {
  // Each monthly statement has a year-to-date line for the previous fiscal
  // year and, further down, one for the current year. Take the lower one.
  const row = await fetchLatestTreasuryRow("v1/accounting/mts/mts_table_1", {
    filter: "classification_desc:eq:Year-to-Date",
    sort: "-record_date,-src_line_nbr",
  });
  return {
    metricKey: "FEDERAL_OUTLAYS",
    metricName: "Federal Outlays (FYTD)",
    value: scaled(row.current_month_gross_outly_amt, 1e12, 2),
    date: requireDate(row.record_date),
    unit: "Trillions of USD",
    sourceUrl: GOVERNMENT_SOURCE_URLS.outlays,
  };
}

async function fetchPopulation(): Promise<InsertGovernmentMetric> {
  const observation = await fetchLatestObservation("POPTHM");
  return {
    metricKey: "POPULATION_ESTIMATE",
    metricName: "U.S. Population Estimate",
    value: scaled(observation.value, 1e3, 1),
    date: requireDate(observation.date),
    unit: "Millions",
    sourceUrl: GOVERNMENT_SOURCE_URLS.population,
  };
}

export const fetchGovernmentData = singleFlight(async () => {
  const results = await Promise.allSettled(
    [fetchFederalDebt, fetchFederalOutlays, fetchPopulation].map(async (load) =>
      upsertGovernmentMetric(await load())
    )
  );
  const errors = results.flatMap((result) =>
    result.status === "rejected" ? [String(result.reason?.message ?? result.reason)] : []
  );

  if (errors.length === 0) {
    await updateApiStatus(GOVERNMENT_API_NAME, "healthy");
    return;
  }
  console.error("[Government] Some figures were not refreshed:", errors);
  await updateApiStatus(
    GOVERNMENT_API_NAME,
    errors.length < results.length ? "degraded" : "failed",
    errors.join("; ")
  );
});
