import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'deshi_daru.db');
export const db = new Database(dbPath);

// Enable Foreign Keys and WAL Mode for performance & integrity
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    -- Admins Table
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'superadmin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Categories Table
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      display_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Products Table
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      category_id INTEGER NOT NULL,
      description TEXT,
      image_url TEXT,
      abv REAL DEFAULT 42.8,
      is_available INTEGER DEFAULT 1,
      is_published INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    -- Product Sizes & Bottle SKU Variants Table
    CREATE TABLE IF NOT EXISTS product_sizes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      size_label TEXT NOT NULL,
      volume_ml INTEGER NOT NULL,
      price REAL NOT NULL,
      stock_quantity INTEGER NOT NULL DEFAULT 0,
      sku TEXT UNIQUE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    -- Inventory Logs Table
    CREATE TABLE IF NOT EXISTS inventory_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      size_id INTEGER NOT NULL,
      change_amount INTEGER NOT NULL,
      previous_stock INTEGER NOT NULL,
      new_stock INTEGER NOT NULL,
      reason TEXT NOT NULL,
      admin_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (size_id) REFERENCES product_sizes(id) ON DELETE CASCADE,
      FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE SET NULL
    );

    -- Reservations Table
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      id_type TEXT NOT NULL,
      id_number_last4 TEXT NOT NULL,
      preferred_pickup_time TEXT NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'Pending',
      legal_age_confirmed INTEGER DEFAULT 1,
      excise_permit_status TEXT DEFAULT 'Permitted - Store Counter Verification Required',
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Reservation Items Table
    CREATE TABLE IF NOT EXISTS reservation_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      size_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      size_label TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
    );

    -- Store Settings Table
    CREATE TABLE IF NOT EXISTS store_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT NOT NULL UNIQUE,
      value TEXT NOT NULL,
      description TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Indices for high performance queries
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_published ON products(is_published, is_available);
    CREATE INDEX IF NOT EXISTS idx_product_sizes_product ON product_sizes(product_id);
    CREATE INDEX IF NOT EXISTS idx_reservations_code ON reservations(reservation_code);
    CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(status);
  `);

  seedInitialData();
}

function seedInitialData() {
  // Check if admin already exists
  const adminCount = db.prepare('SELECT count(*) as count FROM admins').get() as { count: number };
  if (adminCount.count === 0) {
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync('admin123', salt);
    db.prepare(`
      INSERT INTO admins (username, email, password_hash, role)
      VALUES (?, ?, ?, ?)
    `).run('admin', 'admin@deshidaru.com', passwordHash, 'superadmin');
    console.log('Default superadmin created: admin@deshidaru.com / admin123');
  }

  // Seed default settings
  const settingsCount = db.prepare('SELECT count(*) as count FROM store_settings').get() as { count: number };
  if (settingsCount.count === 0) {
    const insertSetting = db.prepare(`
      INSERT INTO store_settings (key, value, description) VALUES (?, ?, ?)
    `);

    const defaults = [
      ['store_name', 'Deshi Daru Liquor Boutique', 'Official legal retail outlet name'],
      ['license_number', 'WB-EXCISE/RET-COL/2026/0491', 'State Government Excise Retail Licence Number'],
      ['excise_zone', 'Central District Ward-63, Kolkata, West Bengal', 'Excise Jurisdiction zone'],
      ['store_address', '14/B Park Circus Boulevard, Kolkata, West Bengal 700017', 'Physical licensed shop address'],
      ['store_phone', '+91 98301 23456', 'Customer counter helpline'],
      ['store_email', 'orders@deshidaru.in', 'Official communication email'],
      ['operating_hours', '10:00 AM - 10:00 PM (Monday - Saturday)', 'Legally permitted excise trade timings'],
      ['legal_drinking_age', '21', 'Minimum mandatory age for alcohol reservation and counter collection'],
      ['max_bottles_per_order', '4', 'Maximum allowed alcoholic bottles per single counter reservation under Excise Act'],
      ['reservations_enabled', 'true', 'Enable or disable online inventory reservation service'],
      ['permitted_pincodes', '700001, 700016, 700017, 700019, 700020, 700029, 700068, 700071, 700091', 'Permitted licensed customer service pin codes'],
      ['dry_day_notice', 'Store closed on National Holidays (Jan 26, Aug 15, Oct 2) and Gazetted Dry Days.', 'Statutory notice regarding dry day closures']
    ];

    for (const [key, val, desc] of defaults) {
      insertSetting.run(key, val, desc);
    }
  }

  // Seed categories if empty
  const categoryCount = db.prepare('SELECT count(*) as count FROM categories').get() as { count: number };
  if (categoryCount.count === 0) {
    const insertCategory = db.prepare(`
      INSERT INTO categories (name, slug, description, display_order, is_active)
      VALUES (?, ?, ?, ?, 1)
    `);

    const categories = [
      ['Rum', 'rum', 'Rich, caramel, spiced and classic Caribbean & Indian rums', 1],
      ['Whisky', 'whisky', 'Single malts, blended Scotch, Indian grain and bourbon whiskies', 2],
      ['Beer', 'beer', 'Craft ales, lagers, pilsners and strong draught brews', 3],
      ['Vodka', 'vodka', 'Ultra-distilled grain, wheat and flavored crystal vodkas', 4],
      ['Gin', 'gin', 'Botanical craft Indian dry gins and classic London Dry', 5],
      ['Wine', 'wine', 'Cabernet Shiraz, Merlot, Sauvignon Blanc and sparkling whites', 6],
      ['Brandy', 'brandy', 'Smooth matured grape brandies and French cognacs', 7],
      ['Other', 'other', 'Liqueurs, RTD mixers and specialty spirits', 8]
    ];

    for (const cat of categories) {
      insertCategory.run(cat[0], cat[1], cat[2], cat[3]);
    }

    // Seed products with realistic Indian liquor catalogue
    seedProducts();
  }
}

function seedProducts() {
  const getCatId = (slug: string) => {
    const row = db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug) as { id: number } | undefined;
    return row ? row.id : 1;
  };

  const insertProd = db.prepare(`
    INSERT INTO products (name, brand, category_id, description, image_url, abv, is_available, is_published)
    VALUES (?, ?, ?, ?, ?, ?, 1, 1)
  `);

  const insertSize = db.prepare(`
    INSERT INTO product_sizes (product_id, size_label, volume_ml, price, stock_quantity, sku)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const initialCatalogue = [
    {
      name: 'Old Monk XXX Rum',
      brand: 'Mohan Meakin',
      category_slug: 'rum',
      abv: 42.8,
      description: 'The iconic Indian dark rum with a distinct vanilla and caramel bouquet, aged in oak vats. The undisputed classic of celebration.',
      image_url: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '180ml (Quarter)', vol: 180, price: 160, stock: 45, sku: 'OM-RUM-180' },
        { label: '375ml (Pint)', vol: 375, price: 280, stock: 32, sku: 'OM-RUM-375' },
        { label: '750ml (Bottle)', vol: 750, price: 540, stock: 68, sku: 'OM-RUM-750' },
        { label: '1000ml (Full)', vol: 1000, price: 720, stock: 18, sku: 'OM-RUM-1000' }
      ]
    },
    {
      name: 'Bacardi Carta Blanca',
      brand: 'Bacardi',
      category_slug: 'rum',
      abv: 40.0,
      description: 'A classic white rum with delicate floral and fruity notes. Aged in white oak barrels and shaped through a secret blend of charcoal.',
      image_url: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '375ml (Pint)', vol: 375, price: 490, stock: 24, sku: 'BAC-WH-375' },
        { label: '750ml (Bottle)', vol: 750, price: 920, stock: 40, sku: 'BAC-WH-750' }
      ]
    },
    {
      name: 'Amrut Fusion Indian Single Malt',
      brand: 'Amrut Distilleries',
      category_slug: 'whisky',
      abv: 50.0,
      description: 'Internationally acclaimed Indian single malt crafted from Scottish peated barley and Indian malted grain. Rich oak, peat smoke, and honey.',
      image_url: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '750ml (Bottle)', vol: 750, price: 4200, stock: 12, sku: 'AMRUT-FUS-750' }
      ]
    },
    {
      name: 'Paul John Nirvana Single Malt',
      brand: 'Paul John',
      category_slug: 'whisky',
      abv: 40.0,
      description: 'Distilled on the sunny coast of Goa. A delicious, fruity expression with aromas of soft caramel, honeycomb and sweet vanilla bourbon finish.',
      image_url: 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '750ml (Bottle)', vol: 750, price: 3100, stock: 16, sku: 'PJ-NIR-750' }
      ]
    },
    {
      name: 'Blenders Pride Rare Premium',
      brand: 'Pernod Ricard',
      category_slug: 'whisky',
      abv: 42.8,
      description: 'A delicate blend of imported Scotch malt and Indian grain spirits. Smooth, rich, and impeccably balanced.',
      image_url: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '180ml (Quarter)', vol: 180, price: 260, stock: 50, sku: 'BP-180' },
        { label: '375ml (Pint)', vol: 375, price: 480, stock: 35, sku: 'BP-375' },
        { label: '750ml (Bottle)', vol: 750, price: 920, stock: 45, sku: 'BP-750' }
      ]
    },
    {
      name: 'Royal Challenge Superior Whisky',
      brand: 'Diageo India',
      category_slug: 'whisky',
      abv: 42.8,
      description: 'Deep golden blend of scotch malts and selected grain spirits with a bold, masculine character and rounded smoothness.',
      image_url: 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '180ml (Quarter)', vol: 180, price: 210, stock: 40, sku: 'RC-180' },
        { label: '375ml (Pint)', vol: 375, price: 390, stock: 30, sku: 'RC-375' },
        { label: '750ml (Bottle)', vol: 750, price: 760, stock: 55, sku: 'RC-750' }
      ]
    },
    {
      name: 'Kingfisher Ultra Max Premium Beer',
      brand: 'United Breweries',
      category_slug: 'beer',
      abv: 6.5,
      description: 'Crafted from the finest imported pilsen malt, Kingfisher Ultra Max offers crisp, rich refreshment with a golden amber hue.',
      image_url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '330ml (Pint Can)', vol: 330, price: 140, stock: 75, sku: 'KF-ULTRA-330' },
        { label: '650ml (Bottle)', vol: 650, price: 210, stock: 90, sku: 'KF-ULTRA-650' }
      ]
    },
    {
      name: 'Bira 91 White Craft Beer',
      brand: 'B9 Beverages',
      category_slug: 'beer',
      abv: 4.7,
      description: 'A deliciously different wheat beer with hints of coriander and orange peel. Low bitterness and ultra-smooth on the palate.',
      image_url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '330ml (Can)', vol: 330, price: 170, stock: 50, sku: 'BIRA-WHT-330' },
        { label: '650ml (Bottle)', vol: 650, price: 260, stock: 42, sku: 'BIRA-WHT-650' }
      ]
    },
    {
      name: 'Magic Moments Grain Vodka',
      brand: 'Radico Khaitan',
      category_slug: 'vodka',
      abv: 42.8,
      description: 'Triple-distilled from finest grain mash, providing a clean neutral spirit finish. Perfect for cocktails or straight on rocks.',
      image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '375ml (Pint)', vol: 375, price: 340, stock: 28, sku: 'MM-VOD-375' },
        { label: '750ml (Bottle)', vol: 750, price: 650, stock: 36, sku: 'MM-VOD-750' }
      ]
    },
    {
      name: 'Absolut Swedish Vodka',
      brand: 'The Absolut Company',
      category_slug: 'vodka',
      abv: 40.0,
      description: 'Continuous distillation from winter wheat grown in southern Sweden. Crystal clear, full-bodied with a slight grain hint.',
      image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '750ml (Bottle)', vol: 750, price: 1750, stock: 20, sku: 'ABS-VOD-750' },
        { label: '1000ml (Full)', vol: 1000, price: 2200, stock: 10, sku: 'ABS-VOD-1000' }
      ]
    },
    {
      name: 'Greater Than London Dry Gin',
      brand: 'NAO Spirits',
      category_slug: 'gin',
      abv: 42.8,
      description: 'India’s pioneering craft gin distilled with 9 indigenous botanicals including juniper, coriander seeds, fennel, and ginger.',
      image_url: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '750ml (Bottle)', vol: 750, price: 1250, stock: 25, sku: 'GT-GIN-750' }
      ]
    },
    {
      name: 'Stranger & Sons Indian Gin',
      brand: 'Third Eye Distillery',
      category_slug: 'gin',
      abv: 42.8,
      description: 'A botanical masterpiece infused with Gondhoraj lime, Indian black pepper, nutmeg, mace and coriander. World Gin Gold winner.',
      image_url: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '750ml (Bottle)', vol: 750, price: 2350, stock: 15, sku: 'SS-GIN-750' }
      ]
    },
    {
      name: 'Sula Cabernet Shiraz Red Wine',
      brand: 'Sula Vineyards',
      category_slug: 'wine',
      abv: 13.5,
      description: 'Medium-bodied red wine with aromas of blackcurrant, dark cherry, and spices. Smooth tannins and lingering finish.',
      image_url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '750ml (Bottle)', vol: 750, price: 890, stock: 30, sku: 'SULA-SHZ-750' }
      ]
    },
    {
      name: 'Mansion House French Brandy',
      brand: 'Tilaknagar Industries',
      category_slug: 'brandy',
      abv: 42.8,
      description: 'The preferred French grape brandy of connoisseurs. Rich golden amber spirit aged in handcrafted oak wood casks.',
      image_url: 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&auto=format&fit=crop&q=80',
      sizes: [
        { label: '375ml (Pint)', vol: 375, price: 390, stock: 22, sku: 'MH-BRD-375' },
        { label: '750ml (Bottle)', vol: 750, price: 740, stock: 35, sku: 'MH-BRD-750' }
      ]
    }
  ];

  for (const item of initialCatalogue) {
    const catId = getCatId(item.category_slug);
    const prodResult = insertProd.run(
      item.name,
      item.brand,
      catId,
      item.description,
      item.image_url,
      item.abv
    );
    const prodId = prodResult.lastInsertRowid as number;

    for (const size of item.sizes) {
      insertSize.run(
        prodId,
        size.label,
        size.vol,
        size.price,
        size.stock,
        size.sku
      );
    }
  }

  console.log(`Seeded ${initialCatalogue.length} liquor products into database.`);
}

