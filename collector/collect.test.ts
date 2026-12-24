import { afterEach, describe, expect, it, vi } from "vitest";
import { collect, type State } from "./collect";

const KEY = "secret-key";
const NOW = new Date("2026-12-24T08:00:00Z");
const EMPTY: State = { economy: [], government: [], news: [] };

const atom = (url: string, title: string, date: string) =>
  `<feed><entry><title>${title}</title><link href="${url}"/><published>${date}</published></entry></feed>`;
const json = (body: unknown) => new Response(JSON.stringify(body));

/** Replies like the real services; `broken` lists parts of addresses that fail. */
function mockSources(broken: string[] = []) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (broken.some((part) => url.includes(part))) return new Response("down", { status: 503 });
    if (url.includes("stlouisfed")) {
      const value = url.includes("POPTHM") ? "343210" : "4.1";
      return json({ observations: [{ date: "2026-12-23", value: "." }, { date: "2026-12-22", value }] });
    }
    if (url.includes("debt_to_penny")) return json({ data: [{ record_date: "2026-12-22", tot_pub_debt_out_amt: "40871234567890.12" }] });
    if (url.includes("mts_table_1")) return json({ data: [{ record_date: "2026-11-30", current_month_gross_outly_amt: "1310000000000" }] });
    if (url.includes("federalregister")) {
      return json({ results: [{ title: "An Order", html_url: "https://www.federalregister.gov/d/1", publication_date: "2026-12-17", signing_date: null, subtype: "Executive Order", executive_order_number: "1" }] });
    }
    if (url.includes("propublica")) return new Response(atom("https://propublica.org/a", "Trump and crypto", "2026-12-22T10:00:00Z"));
    return new Response(atom("https://other.org/b", "Unrelated story", "2026-12-23T10:00:00Z"));
  });
}

afterEach(() => vi.restoreAllMocks());

describe("collect", () => {
  it("builds the published file from all sources", async () => {
    mockSources();
    const data = await collect(EMPTY, KEY, NOW, () => undefined);

    expect(data.sources).toEqual({ fred: "ok", treasury: "ok", news: "ok" });
    expect(data.economy.map((item) => item.key)).toEqual(["UNRATE", "CPIAUCSL", "GDPC1", "DGS10"]);
    // A day without a value (".") is skipped.
    expect(data.economy[0]).toMatchObject({ value: "4.1", date: "2026-12-22" });
    expect(data.government.map((item) => [item.key, item.value])).toEqual([
      ["FEDERAL_DEBT", "40.87"], ["FEDERAL_OUTLAYS", "1.31"], ["POPULATION_ESTIMATE", "343.2"],
    ]);
    // Newest first, without stories that do not mention Trump.
    expect(data.news.map((item) => item.source)).toEqual(["ProPublica", "Federal Register"]);
    expect(data.quotes.length).toBeGreaterThan(40);
  });

  it("asks for the current fiscal year's outlays", async () => {
    const fetchMock = mockSources();
    await collect(EMPTY, KEY, NOW, () => undefined);
    const url = new URL(fetchMock.mock.calls.map(([input]) => String(input)).find((item) => item.includes("mts_table_1"))!);
    expect(url.searchParams.get("filter")).toBe("classification_desc:eq:Year-to-Date");
    expect(url.searchParams.get("sort")).toBe("-record_date,-src_line_nbr");
  });

  it("keeps the previous values of a source that fails", async () => {
    mockSources();
    const first = await collect(EMPTY, KEY, NOW, () => undefined);
    vi.restoreAllMocks();
    mockSources(["stlouisfed", "debt_to_penny", "propublica"]);
    const log = vi.fn();
    const second = await collect(first, KEY, NOW, log);

    expect(second.sources).toEqual({ fred: "failed", treasury: "partial", news: "partial" });
    expect(second.economy).toEqual(first.economy);
    expect(second.government).toEqual(first.government);
    expect(second.news).toEqual(first.news);
    expect(log).toHaveBeenCalledWith(expect.stringContaining("HTTP 503 from api.stlouisfed.org"));
    expect(JSON.stringify([second, log.mock.calls])).not.toContain(KEY);
  });

  it("publishes nothing invented when a source has never answered", async () => {
    mockSources();
    const data = await collect(EMPTY, undefined, NOW, () => undefined);
    expect(data.sources.fred).toBe("failed");
    expect(data.economy).toEqual([]);
    expect(data.government.map((item) => item.key)).toEqual(["FEDERAL_DEBT", "FEDERAL_OUTLAYS"]);
  });

  it("drops stored articles of sources that are no longer used", async () => {
    mockSources();
    const old = { title: "Trump", description: null, url: "https://cnn.com/x", source: "CNN", publishedAt: "2026-12-23T00:00:00.000Z" };
    const data = await collect({ ...EMPTY, news: [old] }, KEY, NOW, () => undefined);
    expect(data.news.some((item) => item.source === "CNN")).toBe(false);
  });
});
