export interface AboutWhatWeDoItem {
  id: 'workshops' | 'hackathons' | 'projects' | 'networking';
  title: string;
  description: string;
}

export interface AboutValueItem {
  id: 'innovation' | 'collaboration' | 'excellence';
  label: string;
  color: 'coral' | 'yellow' | 'mint';
}

export interface AboutContentData {
  windowTitle: string;
  header: {
    orgLabel: string;
    clubBadge: string;
    titleTop: string;
    titleBottom: string;
  };
  whoWeAre: {
    heading: string;
    body: string;
  };
  ourVision: {
    heading: string;
    body: string;
  };
  whatWeDo: {
    heading: string;
    items: AboutWhatWeDoItem[];
  };
  ourValues: {
    heading: string;
    items: AboutValueItem[];
  };
  aboutDialog: {
    title: string;
    message: string;
  };
}

export const aboutData: AboutContentData = {
  windowTitle: 'About_Us.bmp - Paint',
  header: {
    orgLabel: 'Microsoft',
    clubBadge: 'CCEW',
    titleTop: 'ABOUT',
    titleBottom: 'MLSC',
  },
  whoWeAre: {
    heading: 'WHO WE ARE',
    body: 'Microsoft Learn Student Chapter (MLSC) at CCOEW is a student-led technical community driven by curiosity, collaboration, and innovation. We bring passionate learners together to explore modern technologies, tackle real-world challenges, and grow through hands-on experiences.',
  },
  ourVision: {
    heading: 'OUR VISION',
    body: 'To build a thriving student tech ecosystem that nurtures creativity, teamwork, and industry-ready skills using Microsoft technologies.',
  },
  whatWeDo: {
    heading: 'WHAT WE DO',
    items: [
      {
        id: 'workshops',
        title: 'Workshops',
        description:
          'Interactive, hands-on sessions covering Web Dev, Cloud, AI, and essential developer tools.',
      },
      {
        id: 'hackathons',
        title: 'Hackathons',
        description:
          'High-energy competitive events focused on turning bold ideas into working real-world solutions.',
      },
      {
        id: 'projects',
        title: 'Projects',
        description:
          'Collaborative team builds using modern frameworks, cloud platforms, and real engineering workflows.',
      },
      {
        id: 'networking',
        title: 'Networking',
        description:
          'Meaningful connections with seniors, peers, mentors, and industry professionals.',
      },
    ],
  },
  ourValues: {
    heading: 'OUR VALUES',
    items: [
      {
        id: 'innovation',
        label: 'Innovation',
        color: 'coral',
      },
      {
        id: 'collaboration',
        label: 'Collaboration',
        color: 'yellow',
      },
      {
        id: 'excellence',
        label: 'Excellence',
        color: 'mint',
      },
    ],
  },
  aboutDialog: {
    title: 'About Paint',
    message:
      'MLSC Explorer Paint — Draw freely on About_Us.bmp! Microsoft Learn Student Chapter, Cummins College of Engineering for Women, Pune.',
  },
};
