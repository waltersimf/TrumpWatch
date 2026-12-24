/** Presidential terms change at noon in Washington, D.C. (17:00 UTC in January). */
export const TERM_START = new Date("2025-01-20T17:00:00Z");
export const TERM_END = new Date("2029-01-20T17:00:00Z");

export interface CountdownData {
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  secondsRemaining: number;
  totalSeconds: number;
  percentageComplete: number;
}

export function calculateCountdown(now: Date = new Date()): CountdownData {
  const totalSeconds = Math.max(0, Math.floor((TERM_END.getTime() - now.getTime()) / 1000));
  const elapsed = (now.getTime() - TERM_START.getTime()) / (TERM_END.getTime() - TERM_START.getTime());

  return {
    daysRemaining: Math.floor(totalSeconds / 86_400),
    hoursRemaining: Math.floor((totalSeconds % 86_400) / 3_600),
    minutesRemaining: Math.floor((totalSeconds % 3_600) / 60),
    secondsRemaining: totalSeconds % 60,
    totalSeconds,
    percentageComplete: Math.min(100, Math.max(0, elapsed * 100)),
  };
}
