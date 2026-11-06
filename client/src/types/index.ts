export interface ProductSize {
  id: number;
  product_id: number;
  size_label: string;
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
  category_name: string;
  category_slug: string;
  description: string | null;
  image_url: string | null;
  abv: number | null;
  is_available: number;
  is_published: number;
  created_at: string;
  updated_at: string;
  sizes: ProductSize[];
  min_price: number;
  max_price: number;
  total_stock: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: number;
  product_count?: number;
}

export interface CartItem {
  productId: number;
  sizeId: number;
  productName: string;
  brand: string;
  sizeLabel: string;
  volumeMl: number;
  price: number;
  quantity: number;
  imageUrl: string | null;
  maxStock: number;
}

export interface ReservationItem {
  id?: number;
  reservation_id?: number;
  product_id: number;
  size_id: number;
  product_name: string;
  size_label: string;
  quantity: number;
  unit_price: number;
  image_url?: string;
}

export type ReservationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled' | 'Completed';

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
  legal_age_confirmed: number;
  excise_permit_status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items?: ReservationItem[];
}

export interface StoreSettings {
  store_name: string;
  license_number: string;
  excise_zone: string;
  store_address: string;
  store_phone: string;
  store_email: string;
  operating_hours: string;
  legal_drinking_age: string;
  max_bottles_per_order: string;
  reservations_enabled: string;
  permitted_pincodes: string;
  dry_day_notice: string;
  [key: string]: string;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  role: 'superadmin' | 'manager' | 'staff';
  created_at: string;
}

export interface InventoryOverviewItem {
  size_id: number;
  product_id: number;
  product_name: string;
  product_brand: string;
  category_name: string;
  size_label: string;
  volume_ml: number;
  price: number;
  stock_quantity: number;
  sku: string;
  is_available: number;
  is_published: number;
  is_low_stock: number;
  is_out_of_stock: number;
}

export interface InventoryLogItem {
  id: number;
  product_id: number;
  size_id: number;
  product_name: string;
  size_label: string;
  change_amount: number;
  previous_stock: number;
  new_stock: number;
  reason: string;
  created_at: string;
  admin_name: string;
}

