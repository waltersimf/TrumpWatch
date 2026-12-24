/**
 * Shares one running call between everyone who asks for it, so the scheduler
 * and a visitor's request never fetch the same source twice at once.
 */
export function singleFlight(run: () => Promise<void>): () => Promise<void> {
  let current: Promise<void> | null = null;
  return () => {
    current ??= run().finally(() => {
      current = null;
    });
    return current;
  };
}
