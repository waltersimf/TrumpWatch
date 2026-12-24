/** Economic and government figures from FRED and the U.S. Treasury. */

import type { Metric } from "../shared/data";

const TREASURY_API = "https://api.fiscaldata.treasury.gov/services/api/fiscal_service";
const FISCAL_DATA = "https://fiscaldata.treasury.gov/datasets";

async function getJson(url: URL): Promise<any> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(20_000),
  });
  // Report the path only: the FRED address contains the API key.
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${url.host}${url.pathname}`);
  return response.json();
}

function scaled(raw: unknown, divisor: number, digits: number): string {
  const value = Number(raw);
  if (!raw || !Number.isFinite(value) || value <= 0) throw new Error(`Unusable value: ${raw}`);
  return (value / divisor).toFixed(digits);
}

function isoDate(raw: unknown): string {
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new Error(`Unusable date: ${raw}`);
  return raw;
}

async function latestObservation(series: string, apiKey: string): Promise<{ date: string; value: string }> {
  const url = new URL("https://api.stlouisfed.org/fred/series/observations");
  url.search = new URLSearchParams({
    series_id: series, api_key: apiKey, file_type: "json", sort_order: "desc", limit: "10",
  }).toString();
  const { observations = [] } = await getJson(url);
  // "." marks a day without a value, such as a holiday.
  const latest = observations.find((item: { value?: string }) => item.value && Number.isFinite(Number(item.value)));
  if (!latest) throw new Error(`FRED returned no value for ${series}`);
  return { date: isoDate(latest.date), value: latest.value };
}

const fredSeries = (key: string, name: string, unit: string) => ({
  key,
  load: async (apiKey: string): Promise<Metric> => ({
    key, name, unit, ...(await latestObservation(key, apiKey)), sourceUrl: `https://fred.stlouisfed.org/series/${key}`,
  }),
});

export const ECONOMY = [
  fredSeries("UNRATE", "Unemployment Rate", "Percent"),
  fredSeries("CPIAUCSL", "Consumer Price Index", "Index"),
  fredSeries("GDPC1", "Real GDP", "Billions of Dollars"),
  fredSeries("DGS10", "10-Year Treasury Yield", "Percent"),
];

export const POPULATION = {
  key: "POPULATION_ESTIMATE",
  load: async (apiKey: string): Promise<Metric> => {
    const { date, value } = await latestObservation("POPTHM", apiKey);
    return {
      key: "POPULATION_ESTIMATE", name: "U.S. Population Estimate", unit: "Millions",
      value: scaled(value, 1e3, 1), date, sourceUrl: "https://fred.stlouisfed.org/series/POPTHM",
    };
  },
};

async function latestTreasuryRow(path: string, query: Record<string, string>): Promise<Record<string, unknown>> {
  const url = new URL(`${TREASURY_API}/${path}`);
  url.search = new URLSearchParams({ ...query, "page[size]": "1" }).toString();
  const row = (await getJson(url)).data?.[0];
  if (!row) throw new Error(`The Treasury returned no rows for ${path}`);
  return row;
}

export const TREASURY = [
  {
    key: "FEDERAL_DEBT",
    load: async (): Promise<Metric> => {
      const row = await latestTreasuryRow("v2/accounting/od/debt_to_penny", { sort: "-record_date" });
      return {
        key: "FEDERAL_DEBT", name: "Total Public Debt Outstanding", unit: "Trillions of USD",
        value: scaled(row.tot_pub_debt_out_amt, 1e12, 2), date: isoDate(row.record_date),
        sourceUrl: `${FISCAL_DATA}/debt-to-the-penny/debt-to-the-penny`,
      };
    },
  },
  {
    key: "FEDERAL_OUTLAYS",
    load: async (): Promise<Metric> => {
      // Each monthly statement has a year-to-date line for the previous fiscal
      // year and, further down, one for the current year. Take the lower one.
      const row = await latestTreasuryRow("v1/accounting/mts/mts_table_1", {
        filter: "classification_desc:eq:Year-to-Date", sort: "-record_date,-src_line_nbr",
      });
      return {
        key: "FEDERAL_OUTLAYS", name: "Federal Outlays (FYTD)", unit: "Trillions of USD",
        value: scaled(row.current_month_gross_outly_amt, 1e12, 2), date: isoDate(row.record_date),
        sourceUrl: `${FISCAL_DATA}/monthly-treasury-statement/summary-of-receipts-and-outlays-of-the-u-s-government`,
      };
    },
  },
];
