import type { TeamMember } from '../types';

/**
 * Static team directory data (replace dummy entries with real club members).
 * How to add a member: append a TeamMember object with a unique `id`, `name`, `role`,
 * `team`, optional `photoUrl`, and `qa` pairs for the Q&A reveal.
 */
export const TEAM_DATA: TeamMember[] = [
  {
    id: 'dummy-member-1',
    name: '[Dummy] Aditi Sharma',
    role: 'Club Lead',
    team: 'Core',
    qa: [
      {
        question: 'Favorite tech stack?',
        answer: 'TypeScript, React, and cloud-native tooling.',
      },
      {
        question: 'Go-to Windows XP memory?',
        answer: '3D Pinball Space Cadet and the classic startup chime!',
      },
    ],
  },
  {
    id: 'dummy-member-2',
    name: '[Dummy] Tanvi Patil',
    role: 'Technical Lead',
    team: 'Tech',
    qa: [
      {
        question: 'What excites you about MLSC?',
        answer: 'Helping beginners ship their first real project from scratch.',
      },
    ],
  },
  {
    id: 'dummy-member-3',
    name: '[Dummy] Meera Nair',
    role: 'Design & Content Lead',
    team: 'Design',
    qa: [
      {
        question: 'Favorite design aesthetic?',
        answer: 'Retro pixel art blended with clean typography.',
      },
    ],
  },
];
