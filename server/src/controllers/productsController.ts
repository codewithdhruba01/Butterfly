import { Request, Response } from 'express';
import { db } from '../config/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { Product, ProductSize } from '../types/index.js';

// Public endpoint: Fetch published & available products with filters
export function getPublicProducts(req: Request, res: Response) {
  try {
    const { category, search, minPrice, maxPrice, inStockOnly, sort } = req.query;

    let query = `
      SELECT 
        p.id, p.name, p.brand, p.category_id, p.description, p.image_url, 
        p.abv, p.is_available, p.is_published, p.created_at, p.updated_at,
        c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.is_published = 1 AND p.is_available = 1 AND c.is_active = 1
    `;
    const params: any[] = [];

    if (category && category !== 'all') {
      query += ` AND (c.slug = ? OR c.name = ?)`;
      params.push(category, category);
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      query += ` AND (p.name LIKE ? OR p.brand LIKE ? OR p.description LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    const rows = db.prepare(query).all(...params) as any[];

    // Fetch sizes for each product
    const sizeStmt = db.prepare(`
      SELECT id, product_id, size_label, volume_ml, price, stock_quantity, sku
      FROM product_sizes
      WHERE product_id = ?
      ORDER BY volume_ml ASC
    `);

    let products: Product[] = rows.map((p) => {
      const sizes = sizeStmt.all(p.id) as ProductSize[];
      const prices = sizes.map(s => s.price);
      const totalStock = sizes.reduce((acc, s) => acc + s.stock_quantity, 0);

      return {
        ...p,
        sizes,
        min_price: prices.length ? Math.min(...prices) : 0,
        max_price: prices.length ? Math.max(...prices) : 0,
        total_stock: totalStock
      };
    });

    // In-stock filter
    if (inStockOnly === 'true') {
      products = products.filter(p => (p.total_stock || 0) > 0);
    }

    // Min / Max price filter
    if (minPrice) {
      const min = parseFloat(minPrice as string);
      if (!isNaN(min)) {
        products = products.filter(p => (p.min_price || 0) >= min || (p.max_price || 0) >= min);
      }
    }
    if (maxPrice) {
      const max = parseFloat(maxPrice as string);
      if (!isNaN(max)) {
        products = products.filter(p => (p.min_price || 0) <= max);
      }
    }

    // Sorting
    if (sort === 'price_asc') {
      products.sort((a, b) => (a.min_price || 0) - (b.min_price || 0));
    } else if (sort === 'price_desc') {
      products.sort((a, b) => (b.min_price || 0) - (a.min_price || 0));
    } else if (sort === 'name_asc') {
      products.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'name_desc') {
      products.sort((a, b) => b.name.localeCompare(a.name));
    }

    return res.json({ products });
  } catch (error: any) {
    console.error('Error fetching public products:', error);
    return res.status(500).json({ error: 'Failed to retrieve products.' });
  }
}

// Public: Get single product by ID
export function getProductById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const product = db.prepare(`
      SELECT 
        p.id, p.name, p.brand, p.category_id, p.description, p.image_url, 
        p.abv, p.is_available, p.is_published, p.created_at, p.updated_at,
        c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `).get(id) as any;

    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const sizes = db.prepare(`
      SELECT id, product_id, size_label, volume_ml, price, stock_quantity, sku
      FROM product_sizes
      WHERE product_id = ?
      ORDER BY volume_ml ASC
    `).all(id) as ProductSize[];

    const prices = sizes.map(s => s.price);
    const totalStock = sizes.reduce((acc, s) => acc + s.stock_quantity, 0);

    return res.json({
      product: {
        ...product,
        sizes,
        min_price: prices.length ? Math.min(...prices) : 0,
        max_price: prices.length ? Math.max(...prices) : 0,
        total_stock: totalStock
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve product.' });
  }
}

// Admin: Get all products (including unpublished and out of stock)
export function getAdminProducts(req: AuthenticatedRequest, res: Response) {
  try {
    const rows = db.prepare(`
      SELECT 
        p.id, p.name, p.brand, p.category_id, p.description, p.image_url, 
        p.abv, p.is_available, p.is_published, p.created_at, p.updated_at,
        c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
    `).all() as any[];

    const sizeStmt = db.prepare(`
      SELECT id, product_id, size_label, volume_ml, price, stock_quantity, sku
      FROM product_sizes
      WHERE product_id = ?
      ORDER BY volume_ml ASC
    `);

    const products: Product[] = rows.map((p) => {
      const sizes = sizeStmt.all(p.id) as ProductSize[];
      const prices = sizes.map(s => s.price);
      const totalStock = sizes.reduce((acc, s) => acc + s.stock_quantity, 0);

      return {
        ...p,
        sizes,
        min_price: prices.length ? Math.min(...prices) : 0,
        max_price: prices.length ? Math.max(...prices) : 0,
        total_stock: totalStock
      };
    });

    return res.json({ products });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve admin products.' });
  }
}

// Admin: Create product
export function createProduct(req: AuthenticatedRequest, res: Response) {
  try {
    const { name, brand, category_id, description, image_url, abv, is_available, is_published, sizes } = req.body;

    if (!name || !brand || !category_id) {
      return res.status(400).json({ error: 'Name, brand, and category are required.' });
    }

    const insertProd = db.prepare(`
      INSERT INTO products (name, brand, category_id, description, image_url, abv, is_available, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertProd.run(
      name.trim(),
      brand.trim(),
      category_id,
      description || '',
      image_url || '',
      abv ? parseFloat(abv) : 42.8,
      is_available !== undefined ? (is_available ? 1 : 0) : 1,
      is_published !== undefined ? (is_published ? 1 : 0) : 1
    );

    const productId = result.lastInsertRowid as number;

    // Insert sizes
    if (Array.isArray(sizes) && sizes.length > 0) {
      const insertSize = db.prepare(`
        INSERT INTO product_sizes (product_id, size_label, volume_ml, price, stock_quantity, sku)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const logStmt = db.prepare(`
        INSERT INTO inventory_logs (product_id, size_id, change_amount, previous_stock, new_stock, reason, admin_id)
        VALUES (?, ?, ?, 0, ?, 'Initial Product Creation', ?)
      `);

      for (const size of sizes) {
        const sku = size.sku || `SKU-${productId}-${size.volume_ml || Math.floor(Math.random() * 1000)}`;
        const sizeRes = insertSize.run(
          productId,
          size.size_label || `${size.volume_ml}ml`,
          size.volume_ml || 750,
          parseFloat(size.price) || 0,
          parseInt(size.stock_quantity) || 0,
          sku
        );

        if (parseInt(size.stock_quantity) > 0) {
          logStmt.run(productId, sizeRes.lastInsertRowid, parseInt(size.stock_quantity), parseInt(size.stock_quantity), req.user?.userId || null);
        }
      }
    } else {
      // Create a default 750ml size if none provided
      const insertSize = db.prepare(`
        INSERT INTO product_sizes (product_id, size_label, volume_ml, price, stock_quantity, sku)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      insertSize.run(productId, '750ml (Bottle)', 750, 500, 10, `SKU-${productId}-750`);
    }

    return res.status(201).json({ message: 'Product created successfully', productId });
  } catch (error: any) {
    console.error('Create product error:', error);
    return res.status(500).json({ error: error.message || 'Failed to create product.' });
  }
}

// Admin: Update product
export function updateProduct(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { name, brand, category_id, description, image_url, abv, is_available, is_published, sizes } = req.body;

    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    db.prepare(`
      UPDATE products 
      SET name = ?, brand = ?, category_id = ?, description = ?, image_url = ?, abv = ?, is_available = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name,
      brand,
      category_id,
      description,
      image_url,
      abv ? parseFloat(abv) : 42.8,
      is_available ? 1 : 0,
      is_published ? 1 : 0,
      id
    );

    // Update sizes if provided
    if (Array.isArray(sizes)) {
      // Delete existing sizes and recreate (or update)
      const existingSizes = db.prepare('SELECT id, stock_quantity FROM product_sizes WHERE product_id = ?').all(id) as ProductSize[];
      const existingMap = new Map(existingSizes.map(s => [s.id, s.stock_quantity]));

      const insertSize = db.prepare(`
        INSERT INTO product_sizes (product_id, size_label, volume_ml, price, stock_quantity, sku)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const updateSize = db.prepare(`
        UPDATE product_sizes 
        SET size_label = ?, volume_ml = ?, price = ?, stock_quantity = ?, sku = ?
        WHERE id = ? AND product_id = ?
      `);

      const logStmt = db.prepare(`
        INSERT INTO inventory_logs (product_id, size_id, change_amount, previous_stock, new_stock, reason, admin_id)
        VALUES (?, ?, ?, ?, ?, 'Admin Product Update', ?)
      `);

      const keptIds = new Set<number>();

      for (const size of sizes) {
        const sku = size.sku || `SKU-${id}-${size.volume_ml || Math.floor(Math.random() * 1000)}`;
        const stockQty = parseInt(size.stock_quantity) || 0;
        const price = parseFloat(size.price) || 0;

        if (size.id && existingMap.has(size.id)) {
          keptIds.add(size.id);
          const prevStock = existingMap.get(size.id) || 0;
          updateSize.run(size.size_label, size.volume_ml, price, stockQty, sku, size.id, id);

          if (stockQty !== prevStock) {
            logStmt.run(id, size.id, stockQty - prevStock, prevStock, stockQty, req.user?.userId || null);
          }
        } else {
          const res = insertSize.run(id, size.size_label, size.volume_ml, price, stockQty, sku);
          const newSizeId = res.lastInsertRowid as number;
          keptIds.add(newSizeId);
          if (stockQty > 0) {
            logStmt.run(id, newSizeId, stockQty, 0, stockQty, req.user?.userId || null);
          }
        }
      }

      // Remove removed sizes
      for (const old of existingSizes) {
        if (!keptIds.has(old.id)) {
          db.prepare('DELETE FROM product_sizes WHERE id = ?').run(old.id);
        }
      }
    }

    return res.json({ message: 'Product updated successfully.' });
  } catch (error: any) {
    console.error('Update product error:', error);
    return res.status(500).json({ error: error.message || 'Failed to update product.' });
  }
}

// Admin: Delete product
export function deleteProduct(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    return res.json({ message: 'Product deleted successfully.' });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to delete product.' });
  }
}

