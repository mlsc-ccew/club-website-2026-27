import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { Event } from '../models/Event';
import { Review } from '../models/Review';
import { TeamMember } from '../models/TeamMember';

const sampleEvents = [
  {
    title: 'Azure Cloud & AI Kickstart Workshop',
    description:
      'Hands-on introductory session on deploying web apps to Microsoft Azure and building AI-assisted workflows.',
    date: new Date('2026-09-18T10:00:00Z'),
    type: 'past' as const,
    coverImage: 'https://placehold.co/600x400?text=Azure+Workshop',
    media: [
      { url: 'https://placehold.co/800x600?text=Workshop+Photo+1', type: 'photo' as const },
    ],
  },
  {
    title: 'Git, GitHub & Open Source Bootcamp',
    description:
      'Interactive bootcamp covering version control, branching strategies, pull requests, and contributing to open source.',
    date: new Date('2026-10-12T14:00:00Z'),
    type: 'past' as const,
    coverImage: 'https://placehold.co/600x400?text=Git+Bootcamp',
    media: [{ url: 'https://placehold.co/800x600?text=Bootcamp+Photo', type: 'photo' as const }],
  },
  {
    title: 'MLSC CCEW Buildathon 2027',
    description:
      'Annual 24-hour student hackathon encouraging teams to prototype impactful campus and community solutions.',
    date: new Date('2027-02-14T09:00:00Z'),
    type: 'upcoming' as const,
    coverImage: 'https://placehold.co/600x400?text=Buildathon+2027',
    media: [],
  },
];

const sampleReviews = [
  {
    author: 'Ananya Kulkarni',
    role: 'SY Comp, CCEW',
    text: 'The Azure workshop helped me deploy my very first full-stack project with confidence.',
    order: 1,
  },
  {
    author: 'Sneha Deshmukh',
    role: 'TY IT, CCEW',
    text: 'MLSC sessions strike a great balance between fundamentals and real-world engineering.',
    order: 2,
  },
  {
    author: 'Riya Joshi',
    role: 'Alumni & Former Lead',
    text: 'Being part of MLSC CCEW gave me a supportive peer community and mentorship opportunities.',
    order: 3,
  },
];

const sampleTeamMembers = [
  {
    name: 'Jui B.',
    role: 'Club Lead',
    team: 'Core',
    photoUrl: 'https://placehold.co/200x200?text=Club+Lead',
    qa: [
      {
        question: 'Favorite tech stack?',
        answer: 'TypeScript, React, Node.js, and anything cloud-native.',
      },
      {
        question: 'Go-to Windows XP memory?',
        answer: 'Pinball 3D and the classic startup chime!',
      },
    ],
  },
  {
    name: 'Tanvi Patil',
    role: 'Technical Lead',
    team: 'Tech',
    photoUrl: 'https://placehold.co/200x200?text=Tech+Lead',
    qa: [
      {
        question: 'What excites you about MLSC?',
        answer: 'Helping beginners ship their first real project from scratch.',
      },
    ],
  },
  {
    name: 'Meera Nair',
    role: 'Design & Content Lead',
    team: 'Design',
    photoUrl: 'https://placehold.co/200x200?text=Design+Lead',
    qa: [
      {
        question: 'Favorite design aesthetic?',
        answer: 'Retro pixel art blended with crisp modern typography.',
      },
    ],
  },
];

async function seedDatabase(): Promise<void> {
  try {
    await connectDB();

    await Promise.all([Event.deleteMany({}), Review.deleteMany({}), TeamMember.deleteMany({})]);

    const [events, reviews, team] = await Promise.all([
      Event.insertMany(sampleEvents),
      Review.insertMany(sampleReviews),
      TeamMember.insertMany(sampleTeamMembers),
    ]);

    console.log(
      `🌱 Seeded database: ${events.length} events, ${reviews.length} reviews, ${team.length} team members.`,
    );
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedDatabase();
