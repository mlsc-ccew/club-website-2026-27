import type { EventItem } from '../types';

/**
 * Static events data (replace dummy entries with real club events).
 * How to add an event: append a new EventItem object with a unique `id`,
 * ISO `date` ("YYYY-MM-DD"), `type` ("past" | "upcoming"), and optional `coverImage`/`media`.
 */

export const EVENTS_DATA: EventItem[] = [
  {
    id: 'event-ccew-vit-mlsc',
    title: 'Name_Event (CCOEW x VIT MLSC)',
    description: 'An exciting collaboration event with VIT MLSC. Stay tuned for more details!',
    date: 'TBA',
    type: 'upcoming',
  },
  {
    id: 'event-anvay',
    title: 'Anvay',
    description: 'Description to be added.',
    date: 'TBA',
    type: 'upcoming',
  },
  {
    id: 'dummy-event-1',
    title: '[Dummy] Azure Cloud & AI Kickstart Workshop',
    description:
      'Hands-on introductory session on deploying web applications and exploring AI-assisted developer workflows.',
    date: '2026-09-18',
    type: 'past',
  },
  {
    id: 'dummy-event-2',
    title: '[Dummy] Git, GitHub & Open Source Bootcamp',
    description:
      'Interactive bootcamp covering version control, branching, pull requests, and open-source collaboration.',
    date: '2026-10-12',
    type: 'past',
  },
];
