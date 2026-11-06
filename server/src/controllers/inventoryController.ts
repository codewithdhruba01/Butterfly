import { Response } from 'express';
import { db } from '../config/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

// Admin: Get inventory status of all product sizes
export function getInventoryOverview(req: AuthenticatedRequest, res: Response) {
  try {
    const items = db.prepare(`
      SELECT 
        ps.id as size_id,
        ps.product_id,
        p.name as product_name,
        p.brand as product_brand,
        c.name as category_name,
        ps.size_label,
        ps.volume_ml,
        ps.price,
        ps.stock_quantity,
        ps.sku,
        p.is_available,
        p.is_published,
        CASE WHEN ps.stock_quantity <= 10 THEN 1 ELSE 0 END as is_low_stock,
        CASE WHEN ps.stock_quantity = 0 THEN 1 ELSE 0 END as is_out_of_stock
      FROM product_sizes ps
      JOIN products p ON ps.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      ORDER BY is_out_of_stock DESC, is_low_stock DESC, p.name ASC
    `).all();

    const lowStockCount = items.filter((i: any) => i.is_low_stock === 1).length;
    const outOfStockCount = items.filter((i: any) => i.is_out_of_stock === 1).length;
    const totalUnits = items.reduce((acc: number, i: any) => acc + i.stock_quantity, 0);

    return res.json({
      items,
      stats: {
        totalSizes: items.length,
        totalUnits,
        lowStockCount,
        outOfStockCount
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve inventory.' });
  }
}

// Admin: Update stock quantity for a size with audit log
export function updateStock(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params; // size_id
    const { new_stock, reason } = req.body;

    if (new_stock === undefined || isNaN(parseInt(new_stock)) || parseInt(new_stock) < 0) {
      return res.status(400).json({ error: 'Valid non-negative stock quantity is required.' });
    }

    const current = db.prepare(`
      SELECT ps.id, ps.product_id, ps.stock_quantity, p.name as product_name
      FROM product_sizes ps
      JOIN products p ON ps.product_id = p.id
      WHERE ps.id = ?
    `).get(id) as any;

    if (!current) {
      return res.status(404).json({ error: 'Product size not found.' });
    }

    const previousStock = current.stock_quantity;
    const targetStock = parseInt(new_stock);
    const diff = targetStock - previousStock;

    // Update stock quantity
    db.prepare('UPDATE product_sizes SET stock_quantity = ? WHERE id = ?').run(targetStock, id);

    // Insert audit log
    db.prepare(`
      INSERT INTO inventory_logs (product_id, size_id, change_amount, previous_stock, new_stock, reason, admin_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      current.product_id,
      id,
      diff,
      previousStock,
      targetStock,
      reason || 'Manual inventory adjustment',
      req.user?.userId || null
    );

    return res.json({
      message: 'Stock updated successfully.',
      sizeId: id,
      previousStock,
      newStock: targetStock,
      change: diff
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to update stock.' });
  }
}

// Admin: Get audit logs of all inventory movements
export function getInventoryLogs(req: AuthenticatedRequest, res: Response) {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const logs = db.prepare(`
      SELECT 
        l.id,
        l.product_id,
        l.size_id,
        p.name as product_name,
        ps.size_label,
        l.change_amount,
        l.previous_stock,
        l.new_stock,
        l.reason,
        l.created_at,
        COALESCE(a.username, 'System / Customer') as admin_name
      FROM inventory_logs l
      LEFT JOIN products p ON l.product_id = p.id
      LEFT JOIN product_sizes ps ON l.size_id = ps.id
      LEFT JOIN admins a ON l.admin_id = a.id
      ORDER BY l.id DESC
      LIMIT ?
    `).all(limit);

    return res.json({ logs });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve inventory logs.' });
  }
}

