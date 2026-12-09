export interface EventMedia {
  url: string;
  type: 'photo' | 'video';
  label?: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  type: 'past' | 'upcoming';
  coverImage?: string;
  media?: EventMedia[];
  websiteUrl?: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  text: string;
}

export interface TeamQA {
  question: string;
  answer: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  team: string;
  photoUrl?: string;
  qa: TeamQA[];
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  date: string;
  image?: string;
}
