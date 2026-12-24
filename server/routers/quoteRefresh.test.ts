import { afterEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { appRouter } from "../routers";
import { getDb, getQuoteByExternalId, upsertQuote } from "../db";
import { quotes } from "../../drizzle/schema";

const externalIds: string[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  const db = await getDb();
  if (db) {
    for (const externalId of externalIds) {
      await db.delete(quotes).where(eq(quotes.externalId, externalId));
    }
  }
  externalIds.length = 0;
});

describe("Manual quote refresh", () => {
  it("returns a different archived quote without calling the upstream API", async () => {
    for (const name of ["one", "two"]) {
      const externalId = `archive-${name}-${Date.now()}`;
      externalIds.push(externalId);
      await upsertQuote({ quoteText: `Archived remark ${name}.`, source: "What Does Trump Think API", externalId });
    }
    const current = await getQuoteByExternalId(externalIds[0]);
    const fetchMock = vi.spyOn(global, "fetch");
    const caller = appRouter.createCaller({
      user: null,
      req: { protocol: "https", headers: {} } as any,
      res: {} as any,
    });

    for (let i = 0; i < 10; i++) {
      const result = await caller.dashboard.refreshQuote({ currentId: current!.id });
      expect(result.refreshed).toBe(true);
      expect(result.quote?.id).not.toBe(current!.id);
    }
    // Apps released earlier send null.
    expect((await caller.dashboard.refreshQuote(null)).quote).not.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
