import type { EventItem } from '../types';

/**
 * Static events data (replace dummy entries with real club events).
 * How to add an event: append a new EventItem object with a unique `id`,
 * ISO `date` ("YYYY-MM-DD"), `type` ("past" | "upcoming"), and optional `coverImage`/`media`.
 */
export const EVENTS_DATA: EventItem[] = [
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
  {
    id: 'dummy-event-3',
    title: '[Dummy] MLSC CCEW Buildathon 2027',
    description:
      'Annual student hackathon inviting teams to build practical software prototypes for campus and community.',
    date: '2027-02-14',
    type: 'upcoming',
  },
];
