import type { Request, Response } from 'express';
import { z } from 'zod';
import { sendContactEmail } from '../services/mailer';
import { asyncHandler } from '../utils/asyncHandler';

export const CONTACT_SUBJECTS = [
  'General Inquiry',
  'Event / Workshop',
  'Sponsorship / Collaboration',
  'Membership',
  'Feedback',
] as const;

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(120, 'Name cannot exceed 120 characters'),
  email: z
    .string()
    .trim()
    .email('Please provide a valid email address')
    .max(200, 'Email cannot exceed 200 characters'),
  subject: z.enum(CONTACT_SUBJECTS, {
    errorMap: () => ({
      message: `Subject must be one of: ${CONTACT_SUBJECTS.join(', ')}`,
    }),
  }),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(3000, 'Message cannot exceed 3000 characters'),
  website: z.string().trim().optional().default(''),
});

export const createContactMessage = asyncHandler(async (req: Request, res: Response) => {
  const payload = contactSchema.parse(req.body);

  // Honeypot: silently drop automated submissions that fill the hidden website field
  if (payload.website.length > 0) {
    res.status(201).json({ success: true });
    return;
  }

  await sendContactEmail({
    name: payload.name,
    email: payload.email,
    subject: payload.subject,
    message: payload.message,
  });

  res.status(201).json({ success: true });
});
