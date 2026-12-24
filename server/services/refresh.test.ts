import { afterEach, describe, expect, it, vi } from "vitest";

const dbMocks = vi.hoisted(() => ({ getApiStatus: vi.fn() }));
vi.mock("../db", () => dbMocks);

import { enableOnDemandRefresh, refreshOutdatedSources } from "./refresh";
import { singleFlight } from "./singleFlight";

const HOUR = 60 * 60 * 1000;
const ago = (ms: number) => new Date(Date.now() - ms);

afterEach(() => {
  enableOnDemandRefresh([]);
  vi.resetAllMocks();
});

describe("on-demand refresh", () => {
  it("runs only sources that were not tried recently", async () => {
    const statuses: Record<string, unknown> = {
      old: { lastSuccessfulFetch: ago(5 * HOUR), lastFailedFetch: null },
      fresh: { lastSuccessfulFetch: ago(1000), lastFailedFetch: null },
      broken: { lastSuccessfulFetch: ago(500 * HOUR), lastFailedFetch: ago(1000) },
    };
    dbMocks.getApiStatus.mockImplementation(async (name: string) => statuses[name]);
    const runs = { old: vi.fn(), fresh: vi.fn(), broken: vi.fn(), never: vi.fn() };
    enableOnDemandRefresh(
      Object.entries(runs).map(([apiName, run]) => ({ apiName, maxAgeMs: HOUR, run: run.mockResolvedValue(undefined) }))
    );

    await refreshOutdatedSources();

    expect(runs.old).toHaveBeenCalledOnce();
    expect(runs.never).toHaveBeenCalledOnce();
    expect(runs.fresh).not.toHaveBeenCalled();
    expect(runs.broken).not.toHaveBeenCalled();
  });

  it("does not hold the visitor when a source hangs or throws", async () => {
    dbMocks.getApiStatus.mockResolvedValue(undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    enableOnDemandRefresh([
      { apiName: "hangs", maxAgeMs: HOUR, run: () => new Promise(() => undefined) },
      { apiName: "throws", maxAgeMs: HOUR, run: () => Promise.reject(new Error("down")) },
    ]);
    const started = Date.now();
    await refreshOutdatedSources(50);
    expect(Date.now() - started).toBeLessThan(1000);
  });
});

describe("singleFlight", () => {
  it("shares a running call and starts a new one afterwards", async () => {
    const run = vi.fn(() => new Promise<void>((resolve) => setTimeout(resolve, 10)));
    const shared = singleFlight(run);
    await Promise.all([shared(), shared()]);
    expect(run).toHaveBeenCalledTimes(1);
    await shared();
    expect(run).toHaveBeenCalledTimes(2);
  });
});
