import { Router } from 'express';
import { createContactMessage } from '../controllers/contactController';
import { contactRateLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/', contactRateLimiter, createContactMessage);

export default router;
