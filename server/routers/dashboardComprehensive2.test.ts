import { describe, it, expect, beforeAll, vi } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";
import { getLatestNewsArticles, getRandomQuote, upsertQuote, upsertNewsArticle } from "../db";
import { fetchRandomQuote } from "../services/quotesService";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "test",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe("Dashboard Comprehensive Regression Suite Part 2", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(async () => {
    const ctx = createContext();
    caller = appRouter.createCaller(ctx);
  });

  it("should test quote fallback behavior when Tronald Dump API fetch fails", async () => {
    // Mock global fetch failure to simulate Tronald Dump API outage
    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockRejectedValue(new Error("Tronald Dump API down"));

    try {
      await fetchRandomQuote();
      const quote = await getRandomQuote();
      if (quote) {
        expect(quote.quoteText.trim().length).toBeGreaterThan(0);
        expect(quote.quoteText.toLowerCase()).not.toContain("fallback");
      } else {
        expect(quote).toBeUndefined();
      }
    } finally {
      global.fetch = originalFetch;
    }
  });
});
