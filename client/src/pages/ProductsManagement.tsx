import React, { useState, useEffect } from 'react';
import {
  Wine,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Search,
  Check,
  X,
  AlertCircle,
  Layers,
  Image as ImageIcon
} from 'lucide-react';
import { api } from '../services/api';
import { Product, Category, ProductSize } from '../types';

export const ProductsManagement: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [categoryId, setCategoryId] = useState<number>(1);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [abv, setAbv] = useState<string>('42.8');
  const [isPublished, setIsPublished] = useState(true);
  const [isAvailable, setIsAvailable] = useState(true);

  // Dynamic sizes list in form
  const [sizes, setSizes] = useState<Array<{
    id?: number;
    size_label: string;
    volume_ml: number;
    price: number;
    stock_quantity: number;
    sku: string;
  }>>([
    { size_label: '750ml (Bottle)', volume_ml: 750, price: 500, stock_quantity: 20, sku: '' }
  ]);

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prodsRes, catsRes] = await Promise.all([
        api.getAdminProducts(),
        api.getAdminCategories()
      ]);
      setProducts(prodsRes.products);
      setCategories(catsRes.categories);
      if (catsRes.categories.length > 0 && !editingProduct) {
        setCategoryId(catsRes.categories[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setBrand('');
    setCategoryId(categories[0]?.id || 1);
    setDescription('');
    setImageUrl('https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=600&auto=format&fit=crop&q=80');
    setAbv('42.8');
    setIsPublished(true);
    setIsAvailable(true);
    setSizes([
      { size_label: '180ml (Quarter)', volume_ml: 180, price: 180, stock_quantity: 25, sku: '' },
      { size_label: '375ml (Pint)', volume_ml: 375, price: 340, stock_quantity: 30, sku: '' },
      { size_label: '750ml (Bottle)', volume_ml: 750, price: 650, stock_quantity: 40, sku: '' }
    ]);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setBrand(p.brand);
    setCategoryId(p.category_id);
    setDescription(p.description || '');
    setImageUrl(p.image_url || '');
    setAbv(p.abv ? String(p.abv) : '42.8');
    setIsPublished(p.is_published === 1);
    setIsAvailable(p.is_available === 1);
    setSizes(p.sizes.map(s => ({
      id: s.id,
      size_label: s.size_label,
      volume_ml: s.volume_ml,
      price: s.price,
      stock_quantity: s.stock_quantity,
      sku: s.sku
    })));
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleAddSizeRow = () => {
    setSizes(prev => [
      ...prev,
      { size_label: '750ml (Bottle)', volume_ml: 750, price: 500, stock_quantity: 15, sku: '' }
    ]);
  };

  const handleRemoveSizeRow = (index: number) => {
    if (sizes.length <= 1) return;
    setSizes(prev => prev.filter((_, i) => i !== index));
  };

  const handleSizeChange = (index: number, field: string, value: any) => {
    setSizes(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !brand.trim()) {
      setFormError('Product Name and Brand are required.');
      return;
    }

    if (sizes.length === 0) {
      setFormError('At least one bottle size must be defined.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const payload = {
      name,
      brand,
      category_id: categoryId,
      description,
      image_url: imageUrl,
      abv: parseFloat(abv) || 42.8,
      is_published: isPublished,
      is_available: isAvailable,
      sizes
    };

    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
      } else {
        await api.createProduct(payload);
      }
      setIsModalOpen(false);
      loadAll();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteProduct(id);
      setDeleteConfirmId(null);
      loadAll();
    } catch (err: any) {
      alert(err.message || 'Failed to delete product.');
    }
  };

  const handleTogglePublish = async (p: Product) => {
    try {
      await api.updateProduct(p.id, {
        name: p.name,
        brand: p.brand,
        category_id: p.category_id,
        description: p.description,
        image_url: p.image_url,
        abv: p.abv,
        is_published: p.is_published === 1 ? false : true,
        is_available: p.is_available === 1,
        sizes: p.sizes
      });
      loadAll();
    } catch (err: any) {
      alert('Failed to update product publish status.');
    }
  };

  const filtered = products.filter(p => {
    const matchesCat = filterCategory === 'all' || p.category_id === parseInt(filterCategory);
    const matchesSearch = !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.brand.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white">
            Liquor Products Management
          </h1>
          <p className="text-xs sm:text-sm text-monochrome-500 mt-1">
            Manage catalogue items, bottle volumes, individual variant prices, and live availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center space-x-2 py-2.5 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 flex flex-col sm:flex-row gap-3 justify-between items-center shadow-subtle">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-monochrome-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by spirit name or brand..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-xs text-monochrome-950 dark:text-white focus:outline-none"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs text-monochrome-500 whitespace-nowrap">Category:</span>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="text-xs px-3 py-2 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-2xl border border-monochrome-200 dark:border-monochrome-800 bg-white dark:bg-monochrome-900 overflow-hidden shadow-subtle">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-monochrome-50 dark:bg-monochrome-950 border-b border-monochrome-200 dark:border-monochrome-800 text-[11px] font-bold uppercase tracking-wider text-monochrome-500">
              <tr>
                <th className="py-3 px-4">Spirit</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">ABV</th>
                <th className="py-3 px-4">Bottle Sizes & Prices</th>
                <th className="py-3 px-4">Total Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-monochrome-200 dark:divide-monochrome-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-monochrome-400">
                    Loading products...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-monochrome-400">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-monochrome-50/50 dark:hover:bg-monochrome-950/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        {p.image_url ? (
                          <img
                            src={p.image_url}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-cover border border-monochrome-200 dark:border-monochrome-800 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-monochrome-100 dark:bg-monochrome-800 flex items-center justify-center font-bold text-xs">
                            DD
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-monochrome-950 dark:text-white">{p.name}</p>
                          <p className="text-[11px] text-monochrome-500">{p.brand}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-monochrome-700 dark:text-monochrome-300 font-medium">
                      {p.category_name}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-monochrome-600 dark:text-monochrome-400">
                      {p.abv}%
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {p.sizes.map((s) => (
                          <span
                            key={s.id}
                            className="text-[10px] px-2 py-0.5 rounded border border-monochrome-200 dark:border-monochrome-800 bg-monochrome-50 dark:bg-monochrome-950 font-mono"
                          >
                            {s.size_label}: ₹{s.price}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold">
                      {p.total_stock === 0 ? (
                        <span className="text-monochrome-400">0 (Out)</span>
                      ) : (
                        <span className="text-monochrome-950 dark:text-white">{p.total_stock} units</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(p)}
                        className={`text-[10px] font-bold px-2 py-1 rounded-full border flex items-center space-x-1 ${
                          p.is_published === 1
                            ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 border-monochrome-950 dark:border-white'
                            : 'border-monochrome-300 dark:border-monochrome-700 text-monochrome-400'
                        }`}
                      >
                        {p.is_published === 1 ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{p.is_published === 1 ? 'Published' : 'Draft'}</span>
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="p-1.5 text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white transition-colors"
                        title="Edit product"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(p.id)}
                        className="p-1.5 text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white transition-colors"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-monochrome-950 border border-monochrome-200 dark:border-monochrome-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-monochrome-200 dark:border-monochrome-800 mb-6">
              <h2 className="text-xl font-bold font-display text-monochrome-950 dark:text-white">
                {editingProduct ? 'Edit Product Details' : 'Add New Liquor Product'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-monochrome-100 dark:bg-monochrome-900 border border-monochrome-300 dark:border-monochrome-700 text-xs text-monochrome-900 dark:text-white flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Old Monk XXX Rum"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                    Brand / Manufacturer *
                  </label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Mohan Meakin"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                    Category *
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(parseInt(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                    Alcohol By Volume (ABV %)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={abv}
                    onChange={(e) => setAbv(e.target.value)}
                    placeholder="42.8"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                  Product Image URL
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                  Description / Tasting Notes
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Aged dark rum with vanilla notes..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
                />
              </div>

              {/* Bottle Sizes Variants Manager */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="font-bold uppercase tracking-wider text-monochrome-950 dark:text-white">
                    Bottle Sizes, Volumes & Pricing *
                  </label>
                  <button
                    type="button"
                    onClick={handleAddSizeRow}
                    className="text-xs font-semibold underline decoration-dotted text-monochrome-600 dark:text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white"
                  >
                    + Add Size Variant
                  </button>
                </div>

                <div className="space-y-2">
                  {sizes.map((s, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-monochrome-200 dark:border-monochrome-800 bg-monochrome-50 dark:bg-monochrome-900 grid grid-cols-1 sm:grid-cols-5 gap-2 items-center"
                    >
                      <div className="sm:col-span-2">
                        <span className="text-[10px] text-monochrome-400 block">Label</span>
                        <input
                          type="text"
                          required
                          value={s.size_label}
                          onChange={(e) => handleSizeChange(idx, 'size_label', e.target.value)}
                          placeholder="e.g. 750ml (Bottle)"
                          className="w-full p-1.5 rounded-lg border border-monochrome-300 dark:border-monochrome-700 bg-white dark:bg-monochrome-950 text-xs"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-monochrome-400 block">Price (₹)</span>
                        <input
                          type="number"
                          required
                          value={s.price}
                          onChange={(e) => handleSizeChange(idx, 'price', e.target.value)}
                          placeholder="500"
                          className="w-full p-1.5 rounded-lg border border-monochrome-300 dark:border-monochrome-700 bg-white dark:bg-monochrome-950 text-xs font-mono"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-monochrome-400 block">Stock Qty</span>
                        <input
                          type="number"
                          required
                          value={s.stock_quantity}
                          onChange={(e) => handleSizeChange(idx, 'stock_quantity', e.target.value)}
                          placeholder="20"
                          className="w-full p-1.5 rounded-lg border border-monochrome-300 dark:border-monochrome-700 bg-white dark:bg-monochrome-950 text-xs font-mono"
                        />
                      </div>

                      <div className="text-right sm:pt-4">
                        <button
                          type="button"
                          onClick={() => handleRemoveSizeRow(idx)}
                          disabled={sizes.length <= 1}
                          className="p-1.5 text-monochrome-400 hover:text-monochrome-900 dark:hover:text-white disabled:opacity-20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center space-x-6 pt-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="w-4 h-4 rounded accent-monochrome-950 dark:accent-white"
                  />
                  <span className="font-semibold text-monochrome-800 dark:text-monochrome-200">
                    Publish in Public Catalogue
                  </span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="w-4 h-4 rounded accent-monochrome-950 dark:accent-white"
                  />
                  <span className="font-semibold text-monochrome-800 dark:text-monochrome-200">
                    Active / In-Store
                  </span>
                </label>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-monochrome-200 dark:border-monochrome-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-monochrome-300 dark:border-monochrome-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2.5 px-6 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 font-bold hover:opacity-90"
                >
                  {isSubmitting ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-monochrome-950 border border-monochrome-200 dark:border-monochrome-800 rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl">
            <h3 className="text-lg font-bold text-monochrome-950 dark:text-white mb-2">Delete this product?</h3>
            <p className="text-xs text-monochrome-500 mb-6">
              This will remove the product and all associated bottle size SKUs permanently from the database.
            </p>
            <div className="flex justify-center space-x-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="py-2 px-4 rounded-xl border border-monochrome-300 dark:border-monochrome-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmId)}
                className="py-2 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-bold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

