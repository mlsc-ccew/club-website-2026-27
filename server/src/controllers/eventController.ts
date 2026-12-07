import type { Request, Response } from 'express';
import { Event } from '../models/Event';
import { asyncHandler } from '../utils/asyncHandler';

export const getEvents = asyncHandler(async (_req: Request, res: Response) => {
  const events = await Event.find().sort({ date: -1 }).lean();

  res.status(200).json({
    success: true,
    data: events,
  });
});
