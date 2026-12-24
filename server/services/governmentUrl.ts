/**
 * Public pages for the figures we fetch. A stored row is shown only when it
 * links to one of them, which also hides rows from older versions that wrote
 * hard-coded values with other links.
 */
export const GOVERNMENT_SOURCE_URLS = {
  debt: "https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/debt-to-the-penny",
  outlays:
    "https://fiscaldata.treasury.gov/datasets/monthly-treasury-statement/summary-of-receipts-and-outlays-of-the-u-s-government",
  population: "https://fred.stlouisfed.org/series/POPTHM",
} as const;

const KNOWN_URLS = new Set<string>(Object.values(GOVERNMENT_SOURCE_URLS));

export function isGovernmentSourceUrl(value: string | null | undefined): boolean {
  return Boolean(value && KNOWN_URLS.has(value));
}
