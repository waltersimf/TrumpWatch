import type { Quote } from "@shared/data";

/** A random quote other than the current one, when there is another. */
export function pickQuote(quotes: Quote[], currentId?: string): Quote | null {
  const others = quotes.filter((quote) => quote.id !== currentId);
  const pool = others.length ? others : quotes;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}
