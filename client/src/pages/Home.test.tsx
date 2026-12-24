// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { DashboardData } from "@shared/data";
import Home from "./Home";

const data: DashboardData = {
  generatedAt: "2026-12-24T08:17:00.000Z",
  sources: { fred: "failed", treasury: "ok", news: "partial" },
  economy: [{ key: "UNRATE", name: "Unemployment Rate", value: "4.1", unit: "Percent", date: "2026-11-01", sourceUrl: "https://fred.stlouisfed.org/series/UNRATE" }],
  government: [{ key: "FEDERAL_DEBT", name: "Total Public Debt Outstanding", value: "40.87", unit: "Trillions of USD", date: "2026-12-22", sourceUrl: "https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/debt-to-the-penny" }],
  news: [
    { title: "Trump signs order", description: "Details & more", url: "https://news.org/a", source: "ProPublica", publishedAt: "2026-12-23T10:00:00.000Z" },
    { title: "Trump and health", description: null, url: "https://news.org/b", source: "KFF Health News", publishedAt: "2026-12-22T10:00:00.000Z" },
  ],
  quotes: [{ id: "a", text: "First quote" }, { id: "b", text: "Second quote" }],
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Home", () => {
  it("shows the published data with sources and their state", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(data)));
    render(<Home />);

    expect(await screen.findByText("40.87")).toBeDefined();
    expect(screen.getByText("4.10")).toBeDefined();
    // The observation's own day, whatever the reader's time zone.
    expect(screen.getByText(/Source data: 11\/1\/2026/)).toBeDefined();
    expect(screen.getByText("not updated")).toBeDefined();
    const report = screen.getAllByRole("link", { name: /report broken link/i })[0].getAttribute("href")!;
    expect(new URL(report).searchParams.get("body")).toBe("https://news.org/a");
  });

  it("searches the news and switches between quotes", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(data)));
    render(<Home />);
    await screen.findByText("Trump signs order");

    fireEvent.change(screen.getByLabelText("Search news articles"), { target: { value: "kff" } });
    expect(screen.queryByText("Trump signs order")).toBeNull();
    expect(screen.getByText("Trump and health")).toBeDefined();

    const before = screen.getByText(/(First|Second) quote/).textContent;
    fireEvent.click(screen.getByRole("button", { name: /new quote/i }));
    expect(screen.getByText(/(First|Second) quote/).textContent).not.toBe(before);
  });

  it("says when the data cannot be loaded", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    render(<Home />);
    expect((await screen.findByRole("alert")).textContent).toContain("Could not load");
  });
});
