import type { Request, Response } from 'express';
import { TeamMember } from '../models/TeamMember';
import { asyncHandler } from '../utils/asyncHandler';

export const getTeamMembers = asyncHandler(async (_req: Request, res: Response) => {
  const members = await TeamMember.find().sort({ createdAt: 1 }).lean();

  res.status(200).json({
    success: true,
    data: members,
  });
});
