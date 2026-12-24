import { describe, expect, it } from "vitest";
import { GOVERNMENT_SOURCE_URLS, isGovernmentSourceUrl } from "./governmentUrl";

describe("government source URLs", () => {
  it("accepts the pages of the figures we fetch", () => {
    for (const url of Object.values(GOVERNMENT_SOURCE_URLS)) {
      expect(isGovernmentSourceUrl(url)).toBe(true);
    }
  });

  it("rejects links of the old hard-coded rows and anything else", () => {
    for (const url of [
      "https://fiscaldata.treasury.gov/americas-finance-guide/national-debt/",
      "https://fiscaldata.treasury.gov/americas-finance-guide/federal-spending/",
      "https://www.census.gov/programs-surveys/popest.html",
      "https://example.com",
      undefined,
    ]) {
      expect(isGovernmentSourceUrl(url)).toBe(false);
    }
  });
});
