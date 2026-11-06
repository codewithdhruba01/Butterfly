import { Request, Response } from 'express';
import { db } from '../config/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { StoreSetting } from '../types/index.js';

// Public: Get store settings for customer site
export function getPublicSettings(req: Request, res: Response) {
  try {
    const rows = db.prepare('SELECT key, value, description FROM store_settings').all() as StoreSetting[];
    const settings: Record<string, string> = {};
    for (const r of rows) {
      settings[r.key] = r.value;
    }
    return res.json({ settings });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve settings.' });
  }
}

// Admin: Get all settings
export function getAdminSettings(req: AuthenticatedRequest, res: Response) {
  try {
    const settings = db.prepare('SELECT * FROM store_settings ORDER BY id ASC').all() as StoreSetting[];
    return res.json({ settings });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve admin settings.' });
  }
}

// Admin: Update settings
export function updateAdminSettings(req: AuthenticatedRequest, res: Response) {
  try {
    const { settings } = req.body; // Array of { key, value } or object of { key: value }

    if (!settings) {
      return res.status(400).json({ error: 'Settings payload is required.' });
    }

    const updateStmt = db.prepare(`
      INSERT INTO store_settings (key, value, updated_at) 
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
    `);

    const updateTx = db.transaction(() => {
      if (Array.isArray(settings)) {
        for (const s of settings) {
          updateStmt.run(s.key, s.value);
        }
      } else if (typeof settings === 'object') {
        for (const [k, v] of Object.entries(settings)) {
          updateStmt.run(k, String(v));
        }
      }
    });

    updateTx();
    return res.json({ message: 'Store settings updated successfully.' });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to update settings.' });
  }
}

// Admin: Get comprehensive dashboard overview metrics
export function getDashboardStats(req: AuthenticatedRequest, res: Response) {
  try {
    const totalProducts = (db.prepare('SELECT COUNT(*) as count FROM products').get() as any).count;
    const activeProducts = (db.prepare('SELECT COUNT(*) as count FROM products WHERE is_published = 1 AND is_available = 1').get() as any).count;
    const totalCategories = (db.prepare('SELECT COUNT(*) as count FROM categories WHERE is_active = 1').get() as any).count;

    const outOfStockSizes = (db.prepare('SELECT COUNT(*) as count FROM product_sizes WHERE stock_quantity = 0').get() as any).count;
    const lowStockSizes = (db.prepare('SELECT COUNT(*) as count FROM product_sizes WHERE stock_quantity > 0 AND stock_quantity <= 10').get() as any).count;

    const pendingReservations = (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'Pending'").get() as any).count;
    const completedReservations = (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'Completed'").get() as any).count;
    const approvedReservations = (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'Approved'").get() as any).count;
    const totalReservations = (db.prepare('SELECT COUNT(*) as count FROM reservations').get() as any).count;

    const totalReserveValue = (db.prepare("SELECT COALESCE(SUM(total_amount), 0) as total FROM reservations WHERE status != 'Cancelled' AND status != 'Rejected'").get() as any).total;

    // Recent 5 reservations
    const recentReservations = db.prepare(`
      SELECT id, reservation_code, customer_name, customer_phone, total_amount, status, created_at
      FROM reservations
      ORDER BY id DESC
      LIMIT 5
    `).all();

    // Recent inventory logs
    const recentStockLogs = db.prepare(`
      SELECT l.id, p.name as product_name, ps.size_label, l.change_amount, l.new_stock, l.reason, l.created_at
      FROM inventory_logs l
      JOIN products p ON l.product_id = p.id
      JOIN product_sizes ps ON l.size_id = ps.id
      ORDER BY l.id DESC
      LIMIT 5
    `).all();

    return res.json({
      stats: {
        totalProducts,
        activeProducts,
        totalCategories,
        outOfStockSizes,
        lowStockSizes,
        pendingReservations,
        completedReservations,
        approvedReservations,
        totalReservations,
        totalReserveValue
      },
      recentReservations,
      recentStockLogs
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve dashboard stats.' });
  }
}

