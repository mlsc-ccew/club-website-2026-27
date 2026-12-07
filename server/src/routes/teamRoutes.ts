import { Router } from 'express';
import { getTeamMembers } from '../controllers/teamController';

const router = Router();

router.get('/', getTeamMembers);

export default router;
