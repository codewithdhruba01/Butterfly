import { Router } from 'express';
import {
  getPublicSettings,
  getAdminSettings,
  updateAdminSettings,
  getDashboardStats
} from '../controllers/settingsController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/', getPublicSettings);

// Admin routes
router.get('/admin/all', authenticateAdmin, getAdminSettings);
router.put('/admin', authenticateAdmin, updateAdminSettings);
router.get('/admin/stats', authenticateAdmin, getDashboardStats);

export default router;

