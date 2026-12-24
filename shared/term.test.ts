import { describe, expect, it } from "vitest";
import { calculateCountdown } from "@shared/term";

describe("countdown", () => {
  it("ends at noon in Washington, not at midnight UTC", () => {
    expect(calculateCountdown(new Date("2029-01-20T00:00:00Z"))).toMatchObject({
      daysRemaining: 0,
      hoursRemaining: 17,
    });
    expect(calculateCountdown(new Date("2029-01-20T17:00:00Z"))).toMatchObject({
      totalSeconds: 0,
      percentageComplete: 100,
    });
  });

  it("splits the remaining time", () => {
    expect(calculateCountdown(new Date("2029-01-18T15:58:57Z"))).toMatchObject({
      daysRemaining: 2,
      hoursRemaining: 1,
      minutesRemaining: 1,
      secondsRemaining: 3,
    });
  });
});
