export interface HealthResponse {
  status: string;
  uptime: number;
  timestamp: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  success: boolean;
  data: {
    _id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: 'new' | 'read';
    createdAt: string;
    updatedAt: string;
  };
}

export interface EventMedia {
  url: string;
  type: 'photo' | 'video';
}

export interface EventItem {
  _id: string;
  title: string;
  description: string;
  date: string;
  type: 'past' | 'upcoming';
  coverImage?: string;
  media: EventMedia[];
  createdAt: string;
  updatedAt: string;
}
