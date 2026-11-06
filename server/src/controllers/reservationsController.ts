import { Request, Response } from 'express';
import { db } from '../config/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { Reservation, ReservationItem, ReservationStatus } from '../types/index.js';

// Public: Create a new counter pickup reservation request
export function createReservation(req: Request, res: Response) {
  try {
    const {
      customer_name,
      customer_phone,
      customer_email,
      id_type,
      id_number_last4,
      preferred_pickup_time,
      items,
      pincode,
      legal_age_confirmed
    } = req.body;

    // 1. Mandatory legal age confirmation
    if (!legal_age_confirmed) {
      return res.status(400).json({
        error: 'Legal Compliance: You must confirm you are of legal drinking age (21+) to make a reservation.'
      });
    }

    // 2. Check store settings: reservations enabled
    const resEnabled = db.prepare("SELECT value FROM store_settings WHERE key = 'reservations_enabled'").get() as { value: string } | undefined;
    if (resEnabled && resEnabled.value === 'false') {
      return res.status(403).json({
        error: 'Online reservations are currently paused or restricted in this excise zone (e.g., Gazetted Dry Day). Please visit the licensed store counter directly.'
      });
    }

    // 3. Location / Pincode check
    const permittedPincodesRow = db.prepare("SELECT value FROM store_settings WHERE key = 'permitted_pincodes'").get() as { value: string } | undefined;
    if (permittedPincodesRow && pincode) {
      const allowedList = permittedPincodesRow.value.split(',').map(s => s.trim());
      const cleanPin = pincode.toString().trim();
      if (!allowedList.includes(cleanPin)) {
        return res.status(403).json({
          error: `Location Restriction: Online pickup reservation is only legally permitted within licensed service pincodes (${allowedList.join(', ')}). Your pincode (${cleanPin}) is outside the authorized retail zone. Please visit our licensed outlet in person.`
        });
      }
    }

    // 4. Validate customer details
    if (!customer_name || !customer_phone || !customer_email || !preferred_pickup_time) {
      return res.status(400).json({ error: 'Customer name, phone, email, and preferred pickup slot are required.' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Reservation cart cannot be empty.' });
    }

    // 5. Check maximum bottle limit per reservation (Excise limit)
    const maxBottlesRow = db.prepare("SELECT value FROM store_settings WHERE key = 'max_bottles_per_order'").get() as { value: string } | undefined;
    const maxBottles = maxBottlesRow ? parseInt(maxBottlesRow.value) : 4;
    const totalBottlesRequested = items.reduce((sum: number, it: any) => sum + (parseInt(it.quantity) || 0), 0);

    if (totalBottlesRequested > maxBottles) {
      return res.status(400).json({
        error: `Excise Regulation Limit Exceeded: Under State Excise rules, a customer may not reserve more than ${maxBottles} units per single counter pickup reservation. You requested ${totalBottlesRequested} units.`
      });
    }

    // 6. Verify inventory stock and calculate exact server-side pricing
    let calculatedTotal = 0;
    const validatedItems: Array<{
      productId: number;
      sizeId: number;
      productName: string;
      sizeLabel: string;
      unitPrice: number;
      quantity: number;
      currentStock: number;
    }> = [];

    for (const item of items) {
      const sizeRow = db.prepare(`
        SELECT ps.id as size_id, ps.product_id, ps.size_label, ps.price, ps.stock_quantity, p.name as product_name, p.is_available, p.is_published
        FROM product_sizes ps
        JOIN products p ON ps.product_id = p.id
        WHERE ps.id = ?
      `).get(item.sizeId) as any;

      if (!sizeRow) {
        return res.status(400).json({ error: `Product variant (ID: ${item.sizeId}) not found.` });
      }

      if (!sizeRow.is_available || !sizeRow.is_published) {
        return res.status(400).json({ error: `Product "${sizeRow.product_name}" is currently unavailable.` });
      }

      const qty = parseInt(item.quantity) || 1;
      if (qty <= 0) {
        return res.status(400).json({ error: `Invalid quantity for "${sizeRow.product_name}".` });
      }

      if (sizeRow.stock_quantity < qty) {
        return res.status(400).json({
          error: `Insufficient stock for "${sizeRow.product_name} (${sizeRow.size_label})". Requested: ${qty}, Available: ${sizeRow.stock_quantity}.`
        });
      }

      calculatedTotal += sizeRow.price * qty;
      validatedItems.push({
        productId: sizeRow.product_id,
        sizeId: sizeRow.size_id,
        productName: sizeRow.product_name,
        sizeLabel: sizeRow.size_label,
        unitPrice: sizeRow.price,
        quantity: qty,
        currentStock: sizeRow.stock_quantity
      });
    }

    // 7. Atomic transaction: Create reservation, insert items, deduct stock, log inventory change
    const reservationCode = `DD-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const createReservationTx = db.transaction(() => {
      const insertRes = db.prepare(`
        INSERT INTO reservations (
          reservation_code, customer_name, customer_phone, customer_email,
          id_type, id_number_last4, preferred_pickup_time, total_amount,
          status, legal_age_confirmed, excise_permit_status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 1, 'Permitted - Store Counter Verification Required', ?)
      `);

      const resResult = insertRes.run(
        reservationCode,
        customer_name.trim(),
        customer_phone.trim(),
        customer_email.trim(),
        id_type || 'Aadhaar',
        id_number_last4 || 'XXXX',
        preferred_pickup_time,
        calculatedTotal,
        `Customer Pincode: ${pincode || 'In-store'}`
      );

      const reservationId = resResult.lastInsertRowid as number;

      const insertItem = db.prepare(`
        INSERT INTO reservation_items (
          reservation_id, product_id, size_id, product_name, size_label, quantity, unit_price
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      const updateStockStmt = db.prepare(`
        UPDATE product_sizes SET stock_quantity = stock_quantity - ? WHERE id = ?
      `);

      const logStmt = db.prepare(`
        INSERT INTO inventory_logs (product_id, size_id, change_amount, previous_stock, new_stock, reason, admin_id)
        VALUES (?, ?, ?, ?, ?, ?, NULL)
      `);

      for (const it of validatedItems) {
        insertItem.run(
          reservationId,
          it.productId,
          it.sizeId,
          it.productName,
          it.sizeLabel,
          it.quantity,
          it.unitPrice
        );

        updateStockStmt.run(it.quantity, it.sizeId);

        const newStock = it.currentStock - it.quantity;
        logStmt.run(
          it.productId,
          it.sizeId,
          -it.quantity,
          it.currentStock,
          newStock,
          `Customer Reservation #${reservationCode}`
        );
      }

      return { reservationId, reservationCode, totalAmount: calculatedTotal };
    });

    const result = createReservationTx();

    return res.status(201).json({
      message: 'Reservation submitted successfully.',
      reservation: {
        id: result.reservationId,
        code: result.reservationCode,
        total: result.totalAmount,
        status: 'Pending',
        pickupSlot: preferred_pickup_time,
        disclaimer: 'This is a retail inventory reservation. Physical Age Verification (21+) and Government Photo ID presentation is strictly required at our licensed counter prior to order release.'
      }
    });
  } catch (error: any) {
    console.error('Create reservation error:', error);
    return res.status(500).json({ error: error.message || 'Failed to submit reservation.' });
  }
}

// Public: Track reservation by code or phone
export function trackReservation(req: Request, res: Response) {
  try {
    const { code } = req.params;
    const reservation = db.prepare(`
      SELECT * FROM reservations WHERE reservation_code = ? OR customer_phone = ?
      ORDER BY id DESC LIMIT 1
    `).get(code, code) as Reservation | undefined;

    if (!reservation) {
      return res.status(404).json({ error: 'No reservation found for the given code or phone number.' });
    }

    const items = db.prepare(`
      SELECT ri.*, p.image_url
      FROM reservation_items ri
      LEFT JOIN products p ON ri.product_id = p.id
      WHERE ri.reservation_id = ?
    `).all(reservation.id) as ReservationItem[];

    return res.json({
      reservation: {
        ...reservation,
        items
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve reservation details.' });
  }
}

// Admin: Get all reservations with filters
export function getAdminReservations(req: AuthenticatedRequest, res: Response) {
  try {
    const { status, search } = req.query;

    let query = `SELECT * FROM reservations WHERE 1=1`;
    const params: any[] = [];

    if (status && status !== 'all') {
      query += ` AND status = ?`;
      params.push(status);
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      query += ` AND (reservation_code LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ? OR customer_email LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    query += ` ORDER BY id DESC`;

    const reservations = db.prepare(query).all(...params) as Reservation[];

    const itemStmt = db.prepare(`
      SELECT ri.*, p.image_url
      FROM reservation_items ri
      LEFT JOIN products p ON ri.product_id = p.id
      WHERE ri.reservation_id = ?
    `);

    const result = reservations.map(r => ({
      ...r,
      items: itemStmt.all(r.id) as ReservationItem[]
    }));

    return res.json({ reservations: result });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to retrieve reservations.' });
  }
}

// Admin: Update reservation status (Pending -> Approved / Rejected / Completed / Cancelled)
export function updateReservationStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const validStatuses: ReservationStatus[] = ['Pending', 'Approved', 'Rejected', 'Cancelled', 'Completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Allowed values: ${validStatuses.join(', ')}` });
    }

    const currentRes = db.prepare('SELECT * FROM reservations WHERE id = ?').get(id) as Reservation | undefined;
    if (!currentRes) {
      return res.status(404).json({ error: 'Reservation not found.' });
    }

    // If changing from active/Pending/Approved to Rejected or Cancelled, restock the inventory
    if ((status === 'Rejected' || status === 'Cancelled') && (currentRes.status === 'Pending' || currentRes.status === 'Approved')) {
      const items = db.prepare('SELECT * FROM reservation_items WHERE reservation_id = ?').all(id) as ReservationItem[];

      const restockTx = db.transaction(() => {
        const updateStock = db.prepare('UPDATE product_sizes SET stock_quantity = stock_quantity + ? WHERE id = ?');
        const getStock = db.prepare('SELECT stock_quantity FROM product_sizes WHERE id = ?');
        const logStmt = db.prepare(`
          INSERT INTO inventory_logs (product_id, size_id, change_amount, previous_stock, new_stock, reason, admin_id)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        for (const it of items) {
          const cur = getStock.get(it.size_id) as { stock_quantity: number } | undefined;
          const prev = cur ? cur.stock_quantity : 0;
          updateStock.run(it.quantity, it.size_id);
          logStmt.run(
            it.product_id,
            it.size_id,
            it.quantity,
            prev,
            prev + it.quantity,
            `Restocked from ${status} Reservation #${currentRes.reservation_code}`,
            req.user?.userId || null
          );
        }

        db.prepare(`
          UPDATE reservations 
          SET status = ?, notes = COALESCE(?, notes), updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(status, notes || null, id);
      });

      restockTx();
    } else {
      db.prepare(`
        UPDATE reservations 
        SET status = ?, notes = COALESCE(?, notes), updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(status, notes || null, id);
    }

    return res.json({ message: `Reservation status updated to ${status}.` });
  } catch (error: any) {
    return res.status(500).json({ error: 'Failed to update reservation status.' });
  }
}

