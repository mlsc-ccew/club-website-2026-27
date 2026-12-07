import type { Request, Response } from 'express';
import { z } from 'zod';
import { ContactMessage } from '../models/ContactMessage';
import { asyncHandler } from '../utils/asyncHandler';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Please provide a valid email address'),
  subject: z.string().trim().min(2, 'Subject must be at least 2 characters').max(200),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(3000),
});

export const createContactMessage = asyncHandler(async (req: Request, res: Response) => {
  const payload = contactSchema.parse(req.body);
  const created = await ContactMessage.create(payload);

  res.status(201).json({
    success: true,
    data: created,
  });
});
