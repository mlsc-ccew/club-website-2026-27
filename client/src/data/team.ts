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
        name: "Arya Mehta",
        position: "Director",
        bio: "I coordinate club operations, support team leads, and turn plans into action. I enjoy organising projects, solving problems, and making collaboration easier.",
        photo: "/images/team/director.jpg",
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
        name: "Diya Nair",
        position: "Web Architect",
        bio: "Passionate about design and user experience, I create clean layouts and intuitive interfaces. I enjoy making websites visually appealing, accessible, and easy to use.",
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
        name: "Saanvi Mehta",
        position: "Head",
        bio: "Fascinated by artificial intelligence, I explore intelligent agents and automation. I enjoy researching emerging technologies and helping the team build practical AI solutions.",
        photo: "/images/team/agentic-ai-1.jpg",
        isHead: true,
      },
      {
        name: "Dev Malhotra",
        position: "Member",
        bio: "I enjoy working with data, algorithms, and machine learning models. I love experimenting with ideas and understanding how computers can learn from information.",
        photo: "/images/team/agentic-ai-2.jpg",
      },
      {
        name: "Aditi Verma",
        position: "Member",
        bio: "Curious about emerging AI tools, I explore research papers, test new technologies, and discover ways artificial intelligence can solve everyday problems.",
        photo: "/images/team/agentic-ai-3.jpg",
      },
      {
        name: "Neil Fernandes",
        position: "Member",
        bio: "I enjoy building workflows that simplify repetitive tasks. I experiment with AI automation, APIs, and intelligent tools to create efficient solutions.",
        photo: "/images/team/agentic-ai-4.jpg",
      },
      {
        name: "Tara Kapoor",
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
        name: "Prisha Shah",
        position: "Head",
        bio: "I love planning exciting experiences and bringing people together. I coordinate event activities, manage responsibilities, and work to make every event successful.",
        photo: "/images/team/events-1.jpg",
        isHead: true,
      },
      {
        name: "Atharv Joshi",
        position: "Member",
        bio: "I enjoy managing event logistics and coordinating arrangements. From planning schedules to handling last-minute challenges, I make sure everything runs smoothly.",
        photo: "/images/team/events-2.jpg",
      },
      {
        name: "Kavya Iyer",
        position: "Member",
        bio: "I enjoy brainstorming event concepts and creating engaging experiences. I focus on planning activities that encourage participation, creativity, and collaboration among students.",
        photo: "/images/team/events-3.jpg",
      },
      {
        name: "Reyansh Sinha",
        position: "Member",
        bio: "I like organising resources, managing schedules, and solving practical challenges. I help ensure every event has the support and preparation it needs.",
        photo: "/images/team/events-4.jpg",
      },
      {
        name: "Myra Bhat",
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
        name: "Ira Deshmukh",
        position: "Social Media Team Lead",
        bio: "I love storytelling, digital creativity, and connecting with audiences. I plan content strategies and help showcase MLSC activities across social media platforms.",
        photo: "/images/team/social-1.jpg",
        isHead: true,
      },
      {
        name: "Aryan Kapoor",
        position: "Social Media Manager",
        bio: "I enjoy managing online communities and exploring digital trends. I help plan posts, maintain consistency, and make sure our content reaches students.",
        photo: "/images/team/social-2.jpg",
      },
      {
        name: "Anvi Rao",
        position: "Graphic Designer",
        bio: "I enjoy visual storytelling and creating attractive graphics. I experiment with colours, layouts, and typography to give every club announcement its own identity.",
        photo: "/images/team/social-3.jpg",
      },
      {
        name: "Dhruv Jain",
        position: "Video Editor",
        bio: "I love editing videos and experimenting with visual effects. I turn event moments and creative ideas into engaging videos for the MLSC community.",
        photo: "/images/team/social-4.jpg",
      },
      {
        name: "Kiara Thomas",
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
        name: "Omkar Patil",
        position: "Web3 Team Lead",
        bio: "Interested in decentralised technologies, I explore blockchain platforms and smart contracts. I enjoy helping others understand Web3 through experiments and practical projects.",
        photo: "/images/team/web3-1.jpg",
        isHead: true,
      },
      {
        name: "Nisha Kulkarni",
        position: "Blockchain Developer",
        bio: "I enjoy understanding blockchain architecture and decentralised applications. I experiment with development tools and explore how transparent systems can solve real-world challenges.",
        photo: "/images/team/web3-2.jpg",
      },
      {
        name: "Yash Agarwal",
        position: "Smart Contract Developer",
        bio: "I am fascinated by smart contracts and their applications. I enjoy writing code, testing blockchain solutions, and learning about secure decentralised systems.",
        photo: "/images/team/web3-3.jpg",
      },
      {
        name: "Mahi Shah",
        position: "Web3 Research Member",
        bio: "I enjoy researching cryptocurrency, blockchain trends, and decentralised ecosystems. I like simplifying complex concepts and sharing useful insights with fellow technology enthusiasts.",
        photo: "/images/team/web3-4.jpg",
      },
      {
        name: "Krish Menon",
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
        name: "Ayesha Khan",
        position: "Content Team Lead",
        bio: "I love writing, research, and communicating ideas. I guide content creation and help make technical information interesting, clear, and engaging for students.",
        photo: "/images/team/content-1.jpg",
        isHead: true,
      },
      {
        name: "Siddharth Rao",
        position: "Technical Writer",
        bio: "I enjoy exploring technical topics and explaining them through simple language. I create informative articles that make complex concepts easier for readers.",
        photo: "/images/team/content-2.jpg",
      },
      {
        name: "Pihu Mehta",
        position: "Creative Writer",
        bio: "I enjoy creative writing and developing fresh ideas. I work on captions, event descriptions, and stories that give the club's activities a distinct voice.",
        photo: "/images/team/content-3.jpg",
      },
      {
        name: "Manav Desai",
        position: "Research Writer",
        bio: "I enjoy researching emerging technologies and discovering interesting facts. I focus on creating accurate, well-structured content that informs and inspires readers.",
        photo: "/images/team/content-4.jpg",
      },
      {
        name: "Zoya Fernandes",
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
        name: "Parth Shah",
        position: "Finance Team Lead",
        bio: "I enjoy planning budgets and managing resources. I help the team maintain financial records, coordinate expenses, and support the smooth execution of club activities.",
        photo: "/images/team/finance-1.jpg",
        isHead: true,
      },
      {
        name: "Riddhi Joshi",
        position: "Budget Coordinator",
        bio: "I enjoy working with numbers and organising financial information. I help prepare budgets, track spending, and ensure resources are used responsibly.",
        photo: "/images/team/finance-2.jpg",
      },
      {
        name: "Aarav Nair",
        position: "Accounts Member",
        bio: "I like maintaining organised records and understanding financial details. I assist with expense tracking, documentation, and keeping financial information accurate and accessible.",
        photo: "/images/team/finance-3.jpg",
      },
      {
        name: "Shreya Kulkarni",
        position: "Sponsorship Coordinator",
        bio: "I enjoy communication and building professional connections. I help explore sponsorship opportunities and coordinate with potential partners to support club initiatives.",
        photo: "/images/team/finance-4.jpg",
      },
      {
        name: "Rudra Malhotra",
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
        name: "Ananya Verma",
        position: "PR Team Lead",
        bio: "I enjoy building meaningful connections and representing the club across campus and beyond. I coordinate outreach initiatives, collaborations, and community partnerships.",
        photo: "/images/team/pr-1.jpg",
        isHead: true,
      },
      {
        name: "Rohan Kulkarni",
        position: "Outreach Coordinator",
        bio: "I love connecting with speakers, mentors, and student communities. I help coordinate external communications and bring exciting collaborative opportunities to MLSC.",
        photo: "/images/team/pr-2.jpg",
      },
      {
        name: "Meera Nair",
        position: "Community Liaison",
        bio: "I enjoy engaging with students and fostering a welcoming club culture. I help spread awareness about upcoming initiatives and strengthen campus participation.",
        photo: "/images/team/pr-3.jpg",
      },
      {
        name: "Tanmay Joshi",
        position: "Partnerships Member",
        bio: "I enjoy networking and exploring collaborations with tech communities and organizations. I assist in coordinating speaker sessions and partner engagements.",
        photo: "/images/team/pr-4.jpg",
      },
      {
        name: "Sneha Patil",
        position: "PR Member",
        bio: "I enjoy communication, coordination, and public engagement. I support outreach campaigns, guest coordination, and relationship building for club events.",
        photo: "/images/team/pr-5.jpg",
      },
    ],
  },
];

export const TEAM_ACHIEVEMENTS = [
  { icon: "📅", value: "12+", label: "Events" },
  { icon: "👥", value: "09", label: "Teams" },
  { icon: "⭐", value: "47", label: "People" },
];