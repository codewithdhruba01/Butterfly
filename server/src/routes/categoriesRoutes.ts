import { Router } from 'express';
import {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoriesController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/', getCategories);

// Admin routes
router.get('/admin/all', authenticateAdmin, getAdminCategories);
router.post('/admin', authenticateAdmin, createCategory);
router.put('/admin/:id', authenticateAdmin, updateCategory);
router.delete('/admin/:id', authenticateAdmin, deleteCategory);

export default router;

