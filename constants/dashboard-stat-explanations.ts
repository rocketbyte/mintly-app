/**
 * Financial-advisor explanations for the "Spent this period" card stats. Shown in
 * the shared InfoSheet when a stat is tapped. Copy mirrors how each figure is
 * actually computed on the backend.
 */
import type { InfoContent } from '@/components/InfoSheet';

export type DashboardStatKey = 'projected' | 'dailyAvg' | 'fixed';

export const DASHBOARD_STAT_EXPLANATIONS: Record<DashboardStatKey, InfoContent> = {
  dailyAvg: {
    title: 'Daily average',
    body:
      'Your average variable (discretionary) spending per day so far this month. ' +
      'It deliberately leaves out fixed costs, so it reflects your true day-to-day ' +
      'burn rate — the spending you actually control.\n\n' +
      'Formula:\n' +
      'Daily average = variable spending so far ÷ days elapsed\n\n' +
      'The colour is a quick health check on your pace: green means you’re on ' +
      'track to finish the month within your variable budget, amber means you’re ' +
      'running slightly ahead (within ~15%), and red means that at this rate ' +
      'you’ll overshoot. If it turns amber or red, easing off now — while there ' +
      'are still days left — is far easier than catching up at month end.',
  },
  projected: {
    title: 'Projected spend',
    body:
      'What you’re on track to spend by the end of the month if your current pace ' +
      'continues — your projected discretionary spending plus your committed ' +
      'fixed costs. Think of it as an early-warning estimate of where you’ll land.\n\n' +
      'Formula:\n' +
      'Projected = (daily average × days in the month) + fixed expenses\n\n' +
      'Compare it against your budget or your expected income. If the projection ' +
      'is higher than what you can comfortably afford, that’s your signal to slow ' +
      'discretionary spending before the month gets away from you.',
  },
  fixed: {
    title: 'Fixed expenses',
    body:
      'The total of your recurring fixed costs — rent, subscriptions, memberships, ' +
      'loan payments and the like — that you’ve marked as fixed. It’s drawn from ' +
      'the transactions tagged as fixed across the previous and current month, ' +
      'counting each recurring charge once so a monthly bill is never ' +
      'double-counted.\n\n' +
      'These are your committed, non-negotiable outflows: the money that’s already ' +
      'spoken for each month before any discretionary spending. Keeping fixed ' +
      'costs low relative to your income is one of the strongest levers for ' +
      'financial flexibility — the smaller this number, the more room you have to ' +
      'save or absorb a surprise.',
  },
};
