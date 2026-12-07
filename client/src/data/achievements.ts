import type { AchievementItem } from '../types';

/**
 * Static achievements data (replace dummy entries with real club milestones).
 * How to add an achievement: append an AchievementItem object with a unique `id`,
 * `title`, `description`, `date` ("YYYY-MM-DD"), and optional `image`.
 */
export const ACHIEVEMENTS_DATA: AchievementItem[] = [
  {
    id: 'dummy-achievement-1',
    title: '[Dummy] Best Student Chapter Showcase',
    description:
      'Recognized for organizing 10+ hands-on technical workshops and peer mentorship circles across the academic year.',
    date: '2026-03-15',
  },
  {
    id: 'dummy-achievement-2',
    title: '[Dummy] Imagine Cup Regional Finalists',
    description:
      'Two student teams mentored through MLSC CCEW advanced to the national showcase rounds.',
    date: '2026-05-20',
  },
];
