import {
  Product,
  Category,
  Reservation,
  StoreSettings,
  AdminUser,
  InventoryOverviewItem,
  InventoryLogItem
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('dd_admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  // Public Products
  getProducts: async (params?: {
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    inStockOnly?: boolean;
    sort?: string;
  }): Promise<{ products: Product[] }> => {
    const url = new URL(`${API_BASE}/products`);
    if (params) {
      if (params.category && params.category !== 'all') url.searchParams.append('category', params.category);
      if (params.search) url.searchParams.append('search', params.search);
      if (params.minPrice) url.searchParams.append('minPrice', params.minPrice.toString());
      if (params.maxPrice) url.searchParams.append('maxPrice', params.maxPrice.toString());
      if (params.inStockOnly) url.searchParams.append('inStockOnly', 'true');
      if (params.sort) url.searchParams.append('sort', params.sort);
    }
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },

  getProduct: async (id: number): Promise<{ product: Product }> => {
    const res = await fetch(`${API_BASE}/products/${id}`);
    if (!res.ok) throw new Error('Product not found');
    return res.json();
  },

  // Public Categories
  getCategories: async (): Promise<{ categories: Category[] }> => {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    return res.json();
  },

  // Public Store Settings
  getSettings: async (): Promise<{ settings: StoreSettings }> => {
    const res = await fetch(`${API_BASE}/settings`);
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  // Public Reservation Submission
  createReservation: async (data: {
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    id_type: string;
    id_number_last4: string;
    preferred_pickup_time: string;
    items: Array<{ productId: number; sizeId: number; quantity: number }>;
    pincode: string;
    legal_age_confirmed: boolean;
  }) => {
    const res = await fetch(`${API_BASE}/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to submit reservation');
    return json;
  },

  // Public Track Reservation
  trackReservation: async (code: string): Promise<{ reservation: Reservation }> => {
    const res = await fetch(`${API_BASE}/reservations/track/${encodeURIComponent(code)}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Reservation not found');
    return json;
  },

  // Admin Auth
  adminLogin: async (credentials: { email: string; password: string }): Promise<{ token: string; user: AdminUser }> => {
    const res = await fetch(`${API_BASE}/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Login failed');
    return json;
  },

  adminGetMe: async (): Promise<{ user: AdminUser }> => {
    const res = await fetch(`${API_BASE}/admin/auth/me`, {
      headers: { ...getAuthHeader() }
    });
    if (!res.ok) throw new Error('Not authenticated');
    return res.json();
  },

  // Admin Dashboard Stats
  getDashboardStats: async () => {
    const res = await fetch(`${API_BASE}/settings/admin/stats`, {
      headers: { ...getAuthHeader() }
    });
    if (!res.ok) throw new Error('Failed to fetch dashboard stats');
    return res.json();
  },

  // Admin Products
  getAdminProducts: async (): Promise<{ products: Product[] }> => {
    const res = await fetch(`${API_BASE}/products/admin/all`, {
      headers: { ...getAuthHeader() }
    });
    if (!res.ok) throw new Error('Failed to fetch admin products');
    return res.json();
  },

  createProduct: async (productData: any) => {
    const res = await fetch(`${API_BASE}/products/admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(productData)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to create product');
    return json;
  },

  updateProduct: async (id: number, productData: any) => {
    const res = await fetch(`${API_BASE}/products/admin/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(productData)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to update product');
    return json;
  },

  deleteProduct: async (id: number) => {
    const res = await fetch(`${API_BASE}/products/admin/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() }
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to delete product');
    return json;
  },

  // Admin Categories
  getAdminCategories: async (): Promise<{ categories: Category[] }> => {
    const res = await fetch(`${API_BASE}/categories/admin/all`, {
      headers: { ...getAuthHeader() }
    });
    if (!res.ok) throw new Error('Failed to fetch admin categories');
    return res.json();
  },

  createCategory: async (data: any) => {
    const res = await fetch(`${API_BASE}/categories/admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to create category');
    return json;
  },

  updateCategory: async (id: number, data: any) => {
    const res = await fetch(`${API_BASE}/categories/admin/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to update category');
    return json;
  },

  deleteCategory: async (id: number) => {
    const res = await fetch(`${API_BASE}/categories/admin/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() }
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to delete category');
    return json;
  },

  // Admin Inventory
  getInventory: async (): Promise<{ items: InventoryOverviewItem[]; stats: any }> => {
    const res = await fetch(`${API_BASE}/admin/inventory`, {
      headers: { ...getAuthHeader() }
    });
    if (!res.ok) throw new Error('Failed to fetch inventory');
    return res.json();
  },

  updateStock: async (sizeId: number, data: { new_stock: number; reason: string }) => {
    const res = await fetch(`${API_BASE}/admin/inventory/${sizeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to update stock');
    return json;
  },

  getInventoryLogs: async (limit = 50): Promise<{ logs: InventoryLogItem[] }> => {
    const res = await fetch(`${API_BASE}/admin/inventory/logs?limit=${limit}`, {
      headers: { ...getAuthHeader() }
    });
    if (!res.ok) throw new Error('Failed to fetch inventory logs');
    return res.json();
  },

  // Admin Reservations
  getAdminReservations: async (params?: { status?: string; search?: string }): Promise<{ reservations: Reservation[] }> => {
    const url = new URL(`${API_BASE}/reservations/admin/all`);
    if (params?.status && params.status !== 'all') url.searchParams.append('status', params.status);
    if (params?.search) url.searchParams.append('search', params.search);

    const res = await fetch(url.toString(), {
      headers: { ...getAuthHeader() }
    });
    if (!res.ok) throw new Error('Failed to fetch reservations');
    return res.json();
  },

  updateReservationStatus: async (id: number, data: { status: string; notes?: string }) => {
    const res = await fetch(`${API_BASE}/reservations/admin/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to update status');
    return json;
  },

  // Admin Settings
  getAdminSettings: async (): Promise<{ settings: Array<{ id: number; key: string; value: string; description: string }> }> => {
    const res = await fetch(`${API_BASE}/settings/admin/all`, {
      headers: { ...getAuthHeader() }
    });
    if (!res.ok) throw new Error('Failed to fetch admin settings');
    return res.json();
  },

  updateAdminSettings: async (settings: any) => {
    const res = await fetch(`${API_BASE}/settings/admin`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ settings })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to update settings');
    return json;
  }
};

