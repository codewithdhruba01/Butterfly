import { Request, Response } from 'express';
import { db } from '../config/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { Category } from '../types/index.js';

// Public: Get all active categories
export function getCategories(req: Request, res: Response) {
  try {
    const categories = db.prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.is_published = 1 AND p.is_available = 1
      WHERE c.is_active = 1
      GROUP BY c.id
      ORDER BY c.display_order ASC, c.name ASC
    `).all() as Category[];

    return res.json({ categories });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve categories.' });
  }
}

// Admin: Get all categories with total product counts
export function getAdminCategories(req: AuthenticatedRequest, res: Response) {
  try {
    const categories = db.prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id
      ORDER BY c.display_order ASC, c.name ASC
    `).all() as Category[];

    return res.json({ categories });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve admin categories.' });
  }
}

// Admin: Create category
export function createCategory(req: AuthenticatedRequest, res: Response) {
  try {
    const { name, slug, description, display_order, is_active } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Category name is required.' });
    }

    const cleanSlug = (slug || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const insert = db.prepare(`
      INSERT INTO categories (name, slug, description, display_order, is_active)
      VALUES (?, ?, ?, ?, ?)
    `);

    const result = insert.run(
      name.trim(),
      cleanSlug,
      description || '',
      display_order !== undefined ? parseInt(display_order) : 0,
      is_active !== undefined ? (is_active ? 1 : 0) : 1
    );

    return res.status(201).json({ message: 'Category created successfully.', id: result.lastInsertRowid });
  } catch (error: any) {
    if (error.message?.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A category with this name or slug already exists.' });
    }
    return res.status(500).json({ error: error.message || 'Failed to create category.' });
  }
}

// Admin: Update category
export function updateCategory(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { name, slug, description, display_order, is_active } = req.body;

    const existing = db.prepare('SELECT id FROM categories WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const cleanSlug = (slug || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    db.prepare(`
      UPDATE categories
      SET name = ?, slug = ?, description = ?, display_order = ?, is_active = ?
      WHERE id = ?
    `).run(
      name.trim(),
      cleanSlug,
      description || '',
      display_order !== undefined ? parseInt(display_order) : 0,
      is_active ? 1 : 0,
      id
    );

    return res.json({ message: 'Category updated successfully.' });
  } catch (error: any) {
    if (error.message?.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A category with this name or slug already exists.' });
    }
    return res.status(500).json({ error: 'Failed to update category.' });
  }
}

// Admin: Delete category
export function deleteCategory(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;

    const prodCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE category_id = ?').get(id) as { count: number };
    if (prodCount.count > 0) {
      return res.status(400).json({
        error: `Cannot delete category. It is associated with ${prodCount.count} products. Reassign or delete products first.`
      });
    }

    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    return res.json({ message: 'Category deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to delete category.' });
  }
}

