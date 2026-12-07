import type { Request, Response } from 'express';
import { Review } from '../models/Review';
import { asyncHandler } from '../utils/asyncHandler';

export const getReviews = asyncHandler(async (_req: Request, res: Response) => {
  const reviews = await Review.find().sort({ order: 1, createdAt: 1 }).lean();

  res.status(200).json({
    success: true,
    data: reviews,
  });
});
