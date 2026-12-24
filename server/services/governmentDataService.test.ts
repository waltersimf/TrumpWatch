import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dbMocks = vi.hoisted(() => ({
  upsertGovernmentMetric: vi.fn(),
  updateApiStatus: vi.fn(),
}));
const fredMocks = vi.hoisted(() => ({ fetchLatestObservation: vi.fn() }));
vi.mock("../db", () => dbMocks);
vi.mock("./fredService", () => fredMocks);

import { fetchGovernmentData } from "./governmentDataService";

const stored = () =>
  Object.fromEntries(dbMocks.upsertGovernmentMetric.mock.calls.map(([metric]) => [metric.metricKey, metric]));

function mockTreasury(debt: Response, outlays: Response) {
  return vi.spyOn(global, "fetch").mockImplementation(async (input) =>
    String(input).includes("debt_to_penny") ? debt : outlays
  );
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  fredMocks.fetchLatestObservation.mockResolvedValue({ date: "2026-11-01", value: "343210.5" });
});
afterEach(() => {
  vi.restoreAllMocks();
  dbMocks.upsertGovernmentMetric.mockReset();
  dbMocks.updateApiStatus.mockReset();
});

describe("government data", () => {
  it("stores what the sources returned, with their dates", async () => {
    const fetchMock = mockTreasury(
      Response.json({ data: [{ record_date: "2026-12-22", tot_pub_debt_out_amt: "40865066749677.99" }] }),
      Response.json({ data: [{ record_date: "2026-11-30", current_month_gross_outly_amt: "1312680832203.19" }] })
    );

    await fetchGovernmentData();

    expect(stored()).toMatchObject({
      FEDERAL_DEBT: { value: "40.87", date: "2026-12-22" },
      FEDERAL_OUTLAYS: { value: "1.31", date: "2026-11-30" },
      POPULATION_ESTIMATE: { value: "343.2", date: "2026-11-01" },
    });
    const outlaysUrl = new URL(String(fetchMock.mock.calls.find(([url]) => String(url).includes("mts"))![0]));
    expect(outlaysUrl.searchParams.get("sort")).toBe("-record_date,-src_line_nbr");
    expect(dbMocks.updateApiStatus).toHaveBeenCalledWith("DataGov", "healthy");
  });

  it("keeps the other figures when one source fails and never invents a value", async () => {
    mockTreasury(
      new Response("down", { status: 503 }),
      Response.json({ data: [{ record_date: "2026-11-30", current_month_gross_outly_amt: null }] })
    );

    await fetchGovernmentData();

    expect(Object.keys(stored())).toEqual(["POPULATION_ESTIMATE"]);
    expect(dbMocks.updateApiStatus).toHaveBeenCalledWith("DataGov", "degraded", expect.stringContaining("503"));
  });

  it("reports failure when nothing could be refreshed", async () => {
    mockTreasury(new Response("", { status: 500 }), new Response("", { status: 500 }));
    fredMocks.fetchLatestObservation.mockRejectedValue(new Error("no key"));
    await fetchGovernmentData();
    expect(dbMocks.upsertGovernmentMetric).not.toHaveBeenCalled();
    expect(dbMocks.updateApiStatus).toHaveBeenCalledWith("DataGov", "failed", expect.any(String));
  });
});
