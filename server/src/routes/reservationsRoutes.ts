import { Router } from 'express';
import {
  createReservation,
  trackReservation,
  getAdminReservations,
  updateReservationStatus
} from '../controllers/reservationsController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = Router();

// Public routes
router.post('/', createReservation);
router.get('/track/:code', trackReservation);

// Admin routes
router.get('/admin/all', authenticateAdmin, getAdminReservations);
router.put('/admin/:id/status', authenticateAdmin, updateReservationStatus);

export default router;

