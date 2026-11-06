export interface AdminUser {
  id: number;
  username: string;
  email: string;
  password_hash?: string;
  role: 'superadmin' | 'manager' | 'staff';
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: number; // 1 or 0
  created_at: string;
  product_count?: number;
}

export interface ProductSize {
  id: number;
  product_id: number;
  size_label: string; // e.g. "180ml (Quarter)", "375ml (Pint)", "750ml (Full Bottle)", "1000ml"
  volume_ml: number;
  price: number;
  stock_quantity: number;
  sku: string;
}

export interface Product {
  id: number;
  name: string;
  brand: string;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  description: string | null;
  image_url: string | null;
  abv: number | null; // Alcohol By Volume %
  is_available: number; // 1 or 0
  is_published: number; // 1 or 0
  created_at: string;
  updated_at: string;
  sizes?: ProductSize[];
  min_price?: number;
  max_price?: number;
  total_stock?: number;
}

export interface InventoryLog {
  id: number;
  product_id: number;
  size_id: number;
  product_name?: string;
  size_label?: string;
  change_amount: number;
  previous_stock: number;
  new_stock: number;
  reason: string;
  admin_id: number | null;
  admin_name?: string;
  created_at: string;
}

export type ReservationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled' | 'Completed';

export interface ReservationItem {
  id: number;
  reservation_id: number;
  product_id: number;
  size_id: number;
  product_name: string;
  size_label: string;
  quantity: number;
  unit_price: number;
  subtotal?: number;
  image_url?: string;
}

export interface Reservation {
  id: number;
  reservation_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  id_type: 'Aadhaar' | 'Driving License' | 'Voter ID' | 'Passport';
  id_number_last4: string;
  preferred_pickup_time: string;
  total_amount: number;
  status: ReservationStatus;
  legal_age_confirmed: number; // 1
  excise_permit_status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items?: ReservationItem[];
}

export interface StoreSetting {
  id: number;
  key: string;
  value: string;
  description: string;
  updated_at: string;
}

export interface AuthPayload {
  userId: number;
  email: string;
  role: string;
  username: string;
}

