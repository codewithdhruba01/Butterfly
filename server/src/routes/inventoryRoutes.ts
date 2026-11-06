import { Router } from 'express';
import {
  getInventoryOverview,
  updateStock,
  getInventoryLogs
} from '../controllers/inventoryController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = Router();

// Admin-only endpoints
router.use(authenticateAdmin);

router.get('/', getInventoryOverview);
router.put('/:id', updateStock);
router.get('/logs', getInventoryLogs);

export default router;

