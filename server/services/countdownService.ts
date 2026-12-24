/**
 * Countdown Service
 * Manages countdown timer and milestone notifications
 */

import {
  getMilestoneByDays,
  updateMilestoneNotification,
  initializeMilestones,
  getNotificationPreferences,
  getAllUsers,
} from "../db";
import { notifyOwner } from "../_core/notification";
import { calculateCountdown } from "@shared/term";

/**
 * Check for milestone notifications
 */
export async function checkMilestones(): Promise<void> {
  try {
    await initializeMilestones();

    const countdown = calculateCountdown();
    const daysRemaining = countdown.daysRemaining;

    // Check if we've hit any milestones
    const milestoneDays = [1000, 500, 100, 50, 10, 1];

    for (const days of milestoneDays) {
      if (daysRemaining === days) {
        const milestone = await getMilestoneByDays(days);

        if (milestone && milestone.notificationSent === 0) {
          // Send notification
          await notifyOwner({
            title: `🎯 Countdown Milestone: ${days} Days Remaining`,
            content: `The countdown to January 20, 2029 has reached ${days} days remaining. Current status: ${countdown.daysRemaining} days, ${countdown.hoursRemaining} hours, ${countdown.minutesRemaining} minutes.`,
          });

          // Mark milestone as notified
          await updateMilestoneNotification(milestone.id);
        }
      }
    }
  } catch (error) {
    console.error("[Countdown] Milestone check error:", error);
  }
}
