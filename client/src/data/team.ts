// src/data/team.ts

export interface Member {
  name: string;
  position: string;
  bio: string;
  photo?: string;
  isHead?: boolean;
}

export interface Team {
  id: string;
  label: string;
  icon: string;
  members: Member[];
}

export const TEAM_DATA: Team[] = [
  {
    id: "core",
    label: "Core Team",
    icon: "👥",
    members: [
      {
        name: "Riya Sharma",
        position: "President",
        bio: "Turning ideas into impact. I lead the club's vision, bring teams together, encourage innovation, and create opportunities for students to learn, collaborate and grow.",
        photo: "/images/team/president.jpg",
        isHead: true,
      },
      {
        name: "Aarya Kulkarni ",
        position: "Director of TechSphere ",
        bio: "Driven by innovation, grounded in technology, and passionate about building impactful solutions through collaboration, creativity, and purposeful leadership.",
        photo: "/images/team/director.jpg",
      },
      {
        name: "Aarav Deshmukh",
        position: "Director",
        bio: "I help drive club strategy, mentor teams across verticals, and foster a collaborative environment where members can build impactful projects together.",
        photo: "/images/team/director-2.jpg",
      },
    ],
  },

  {
    id: "webdev",
    label: "Web Dev Team",
    icon: "🌐",
    members: [
      {
        name: "Sonali",
        position: "Head",
        bio: "I enjoy creating responsive websites and interactive interfaces. I work with modern frontend technologies and love turning creative designs into smooth digital experiences.",
        photo: "/images/team/webdev-1.jpg",
        isHead: true,
      },
      {
        name: "Manjiri Relekar",
        position: "Web Architect",
        bio: "Started from designing Insta posts, now creating interactive websites painting with pixels upfront and wiring full-stack magic behind the scenes.",
        photo: "/images/team/webdev-2.jpg",
      },
      {
        name: "Kabir Rao",
        position: "Web Architect",
        bio: "I like working with databases, APIs, and server-side logic. I enjoy understanding how applications work behind the scenes and building reliable systems.",
        photo: "/images/team/webdev-3.jpg",
      },
      {
        name: "Riya Shah",
        position: "Web Architect",
        bio: "I love experimenting with HTML, CSS, and JavaScript. I focus on building engaging web pages, improving layouts, and bringing interactive ideas to life.",
        photo: "/images/team/webdev-4.jpg",
      },
      {
        name: "Vihaan Gupta",
        position: "Web Architect",
        bio: "Interested in both frontend and backend development, I enjoy building complete web applications, exploring frameworks, and learning how different technologies work together.",
        photo: "/images/team/webdev-5.jpg",
      },
    ],
  },

  {
    id: "agentic-ai",
    label: "Agentic AI Team",
    icon: "🤖",
    members: [
      {
        name: "#Saanvi Mehta",
        position: "Head",
        bio: "Fascinated by artificial intelligence, I explore intelligent agents and automation. I enjoy researching emerging technologies and helping the team build practical AI solutions.",
        photo: "/images/team/agentic-ai-1.jpg",
        isHead: true,
      },
      {
        name: "Avishi Jain",
        position: "Agentic AI Architect",
        bio: "Curious about everything, constantly connecting random dots, and always asking 'but what if?' Powered by creativity, curiosity, and an unhealthy number of open tabs.",
        photo: "/images/team/agentic-ai-2.jpg",
      },
      {
        name: "Aarya Pargaonkar",
        position: "Agentic AI Architect",
        bio: "Currently orchestrating a society of agents, each with a purpose, a personality; and probably better time management than me.",
        photo: "/images/team/agentic-ai-3.jpg",
      },
      {
        name: "Vedika Kurhade",
        position: "Agentic AI Architect",
        bio: "A curious mind with a habit of saying 'let's try it' to every exciting opportunity. If curiosity killed the cat, mine probably just spawned another AI agent.",
        photo: "/images/team/agentic-ai-4.jpg",
      },
      {
        name: "#Tara Kapoor",
        position: "Member",
        bio: "I love exploring generative AI and experimenting with creative applications. I enjoy learning new frameworks and turning interesting concepts into working prototypes.",
        photo: "/images/team/agentic-ai-5.jpg",
      },
    ],
  },

  {
    id: "events",
    label: "Events Team",
    icon: "📅",
    members: [
      {
        name: "Ira Ketkar",
        position: "Events Team Head",
        bio: "Inherently curious, always learning, and so grateful to help make great events happen.",
        photo: "/images/team/events-1.jpg",
        isHead: true,
      },
      {
        name: "Ira Basale",
        position: "Event Architect",
        bio: "Turning cool tech ideas into unforgettable campus moments. From late-night hackathon prep to lively workshops, I love bringing our community together to innovate.",
        photo: "/images/team/events-2.jpg",
      },
      {
        name: "Geetai Prashant Nandanwar ",
        position: "Event Architect",
        bio: "I dream, I scheme ,bringing a little magic to the team. Having too many thoughts, too little time and yet somehow I turn chaos of events into rhyme!",
        photo: "/images/team/events-3.jpg",
      },
      {
        name: "#Reyansh Sinha",
        position: "Member",
        bio: "I like organising resources, managing schedules, and solving practical challenges. I help ensure every event has the support and preparation it needs.",
        photo: "/images/team/events-4.jpg",
      },
      {
        name: "#Myra Bhat",
        position: "Hospitality Coordinator",
        bio: "I enjoy interacting with people and making guests feel welcome. I help coordinate hospitality, registrations, and attendee experiences during club events.",
        photo: "/images/team/events-5.jpg",
      },
    ],
  },

  {
    id: "social",
    label: "Social Media Team",
    icon: "📣",
    members: [
      {
        name: "Radha Gorey",
        position: "Social Media Team Lead",
        bio: "I’m probably overthinking a caption, learning a new hobby, or deciding what to eat. Here to make things happen and make a reel out of literally anything.",
        photo: "/images/team/social-1.jpg",
        isHead: true,
      },
      {
        name: "#Aryan Kapoor",
        position: "Social Media Manager",
        bio: "I enjoy managing online communities and exploring digital trends. I help plan posts, maintain consistency, and make sure our content reaches students.",
        photo: "/images/team/social-2.jpg",
      },
      {
        name: "#Anvi Rao",
        position: "Graphic Designer",
        bio: "I enjoy visual storytelling and creating attractive graphics. I experiment with colours, layouts, and typography to give every club announcement its own identity.",
        photo: "/images/team/social-3.jpg",
      },
      {
        name: "#Dhruv Jain",
        position: "Video Editor",
        bio: "I love editing videos and experimenting with visual effects. I turn event moments and creative ideas into engaging videos for the MLSC community.",
        photo: "/images/team/social-4.jpg",
      },
      {
        name: "#Kiara Thomas",
        position: "Content Creator",
        bio: "I enjoy writing captions, developing creative concepts, and exploring trends. I help make technical topics interesting and accessible through engaging digital content.",
        photo: "/images/team/social-5.jpg",
      },
    ],
  },

  {
    id: "web3",
    label: "Web3 Team",
    icon: "⛓️",
    members: [
      {
        name: "Dnyaneshwari Khatke",
        position: "Web3 Team Lead",
        bio: "A professional overthinker, enthusiastic experimenter, and occasional victim of my own ambitious ideas. Powered by endless reels and random inspiration.",
        photo: "/images/team/web3-1.jpg",
        isHead: true,
      },
      {
        name: "Sneha Patil",
        position: "Web3 Architect",
        bio: "Exploring the blockchain rabbit hole, collecting skills, debugging life, and forever on an endless learning arc.Always ready for the next side quest!",
        photo: "/images/team/web3-2.jpg",
      },
      {
        name: "Riya Khare",
        position: "Web3 Architect",
        bio: "I love building in Web3 and making things happen on-chain.",
        photo: "/images/team/web3-3.jpg",
      },
      {
        name: "#Mahi Shah",
        position: "Web3 Research Member",
        bio: "I enjoy researching cryptocurrency, blockchain trends, and decentralised ecosystems. I like simplifying complex concepts and sharing useful insights with fellow technology enthusiasts.",
        photo: "/images/team/web3-4.jpg",
      },
      {
        name: "#Krish Menon",
        position: "DApp Developer",
        bio: "I enjoy building decentralised applications and exploring Web3 tools. I am always curious about new technologies and how they can change digital experiences.",
        photo: "/images/team/web3-5.jpg",
      },
    ],
  },

  {
    id: "content",
    label: "Content Team",
    icon: "✍️",
    members: [
      {
        name: "Rucha Walvekar",
        position: "Content Team Lead",
        bio: "Someone who codes in Java and writes about tech, and I'm building a content team that learns by publishing.",
        photo: "/images/team/content-1.jpg",
        isHead: true,
      },
      {
        name: "Devshree Patil",
        position: "Content Architect",
        bio: "An author at heart, a wordsmith by choice, and someone who believes every great idea deserves an even better caption!",
        photo: "/images/team/content-2.jpg",
      },
      {
        name: "Asmi Chhattani",
        position: "Content Architect",
        bio: "I am an enthusiastic collector of ideas and unnecessary observations. The content I write sounds much better in my head, but I promise the effort is there.",
        photo: "/images/team/content-3.jpg",
      },
      {
        name: "Aanya Kothari",
        position: "Content Architect",
        bio: "A part time poet, and a full time over thinker . I love to Make words rhyme, and if it makes sense that’s an added bonus! Words are my playground , where thoughts come into action, imagination is unbound…",
        photo: "/images/team/content-4.jpg",
      },
      {
        name: "#Zoya Fernandes",
        position: "Content Editor",
        bio: "I love refining written content and improving clarity. I focus on proofreading, consistency, and presentation to make every article polished and reader-friendly.",
        photo: "/images/team/content-5.jpg",
      },
    ],
  },

  {
    id: "finance",
    label: "Finance Team",
    icon: "💰",
    members: [
      {
        name: "Radha Shukla",
        position: "Finance Team Lead",
        bio: "My love language is a well-maintained Excel sheet and my biggest fear is an unplanned expense. Don't worry, I know how to have fun too (as long as it's budget-friendly).",
        photo: "/images/team/finance-1.jpg",
        isHead: true,
      },
      {
        name: "Samruddhi Patil",
        position: "Ledger Architect",
        bio: "Im an unpaid financial advisor to my friends and close ones. I scroll financial news in my free time. Always curious and eager to learn something out of the class.",
        photo: "/images/team/finance-2.jpg",
      },
      {
        name: "Veena Shastri",
        position: "Ledger Architect",
        bio: "A curious learner with an interest in finance, technology, and strategic thinking. I enjoy working with people, taking on new challenges, and keeping the numbers in check!",
        photo: "/images/team/finance-3.jpg",
      },
      {
        name: "#Shreya Kulkarni",
        position: "Sponsorship Coordinator",
        bio: "I enjoy communication and building professional connections. I help explore sponsorship opportunities and coordinate with potential partners to support club initiatives.",
        photo: "/images/team/finance-4.jpg",
      },
      {
        name: "#Rudra Malhotra",
        position: "Finance Member",
        bio: "I enjoy planning, organisation, and problem-solving. I support financial activities, help manage event expenses, and make sure important details are not overlooked.",
        photo: "/images/team/finance-5.jpg",
      },
    ],
  },

  {
    id: "pr",
    label: "PR Team",
    icon: "🤝",
    members: [
      {
        name: "Riya Gowaikar",
        position: "PR Team Lead",
        bio: "Always looking for ways to connect great ideas with the right people.",
        photo: "/images/team/pr-1.jpg",
        isHead: true,
      },
      {
        name: "Prarthana Goel",
        position: "Partnership Architect",
        bio: "I am someone who loves making connections and bringing people and ideas together!",
        photo: "/images/team/pr-2.jpg",
      },
      {
        name: "Ankita Singh",
        position: "Partnership Architect",
        bio: "Too curious to stick to one thing. A creative mind with a soft spot for challenges, meaningful conversations, and a habit of turning ‘why not?’ into ‘let’s make it happen’ with momos ofcoursee!",
        photo: "/images/team/pr-3.jpg",
      },
      {
        name: "#Tanmay Joshi",
        position: "Partnerships Member",
        bio: "I enjoy networking and exploring collaborations with tech communities and organizations. I assist in coordinating speaker sessions and partner engagements.",
        photo: "/images/team/pr-4.jpg",
      },
      {
        name: "#Sneha Patil",
        position: "PR Member",
        bio: "I enjoy communication, coordination, and public engagement. I support outreach campaigns, guest coordination, and relationship building for club events.",
        photo: "/images/team/pr-5.jpg",
      },
    ],
  },

  {
    id: "design",
    label: "Design Team",
    icon: "🎨",
    members: [
      {
        name: "Suhani Patil",
        position: "Design Team Lead",
        bio: "Always have a hundred ideas running through my head and love turning them into something creative.",
        photo: "/images/team/design-1.jpg",
        isHead: true,
      },
      {
        name: "Shrutika Nigade",
        position: "Design Architect",
        bio: "With a love for creativity, I enjoy graphic design, illustration, typography and experimenting with colours. Always curious and observant, I find inspiration in little details and enjoy bringing ideas to life.",
        photo: "/images/team/design-2.jpg",
      },
      {
        name: "Shraddha Santosh Bhujbal",
        position: "Design Architect",
        bio: "Lowkey introverted, highkey creative. Love exploring, experimenting with Canva, binge-watching and having good convos. Maths girlie forever! ",
        photo: "/images/team/design-3.jpg",
      },
      {
        name: "Aryaa Nagarkar",
        position: "Design Architect",
        bio: "Butter yellow over everything. Fun fact: I've had five different types of pets in my life and I'm usually out on a walk with my earphones in.💗",
        photo: "/images/team/design-4.jpg",
      },
      {
        name: "#Nandini Joshi",
        position: "Graphic Designer",
        bio: "I focus on clean layouts, event merchandise, and promotional graphics. I love turning concepts into polished visual designs that resonate with students.",
        photo: "/images/team/design-5.jpg",
      },
    ],
  },
];

export const TEAM_ACHIEVEMENTS = [
  { icon: "📅", value: "12+", label: "Events" },
  { icon: "👥", value: "10", label: "Teams" },
  { icon: "⭐", value: "33", label: "People" },
];