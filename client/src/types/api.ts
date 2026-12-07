export const CONTACT_SUBJECTS = [
  'General Inquiry',
  'Event / Workshop',
  'Sponsorship / Collaboration',
  'Membership',
  'Feedback',
] as const;

export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export interface HealthResponse {
  status: string;
  uptime: number;
  timestamp: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: ContactSubject;
  message: string;
  website?: string;
}

export interface ContactResponse {
  success: boolean;
}
