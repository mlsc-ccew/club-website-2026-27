import { Router } from 'express';
import contactRoutes from './contactRoutes';
import healthRoutes from './healthRoutes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/contact', contactRoutes);

export default router;
