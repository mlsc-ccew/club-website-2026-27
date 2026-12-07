import { Router } from 'express';
import contactRoutes from './contactRoutes';
import eventRoutes from './eventRoutes';
import healthRoutes from './healthRoutes';
import reviewRoutes from './reviewRoutes';
import teamRoutes from './teamRoutes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/contact', contactRoutes);
router.use('/events', eventRoutes);
router.use('/reviews', reviewRoutes);
router.use('/team', teamRoutes);

export default router;
