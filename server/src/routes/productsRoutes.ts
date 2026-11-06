import { Router } from 'express';
import {
  getPublicProducts,
  getProductById,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productsController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/', getPublicProducts);
router.get('/:id', getProductById);

// Admin routes (prefixed or handled via /api/admin/products or here)
router.get('/admin/all', authenticateAdmin, getAdminProducts);
router.post('/admin', authenticateAdmin, createProduct);
router.put('/admin/:id', authenticateAdmin, updateProduct);
router.delete('/admin/:id', authenticateAdmin, deleteProduct);

export default router;

