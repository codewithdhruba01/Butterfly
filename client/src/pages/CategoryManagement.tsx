import React, { useState, useEffect } from 'react';
import { Layers, Plus, Edit2, Trash2, Check, X, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { Category } from '../types';

export const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState(true);

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminCategories();
      setCategories(res.categories);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openAddModal = () => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setDescription('');
    setDisplayOrder(categories.length + 1);
    setIsActive(true);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setDisplayOrder(cat.display_order);
    setIsActive(cat.is_active === 1);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Category name is required.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const payload = {
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description,
      display_order: displayOrder,
      is_active: isActive
    };

    try {
      if (editingCategory) {
        await api.updateCategory(editingCategory.id, payload);
      } else {
        await api.createCategory(payload);
      }
      setIsModalOpen(false);
      loadCategories();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteCategory(id);
      setDeleteConfirmId(null);
      loadCategories();
    } catch (err: any) {
      alert(err.message || 'Failed to delete category.');
    }
  };

  const handleToggleActive = async (cat: Category) => {
    try {
      await api.updateCategory(cat.id, {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        display_order: cat.display_order,
        is_active: cat.is_active === 1 ? false : true
      });
      loadCategories();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white">
            Category Management
          </h1>
          <p className="text-xs sm:text-sm text-monochrome-500 mt-1">
            Organize spirits into collections (Whisky, Rum, Beer, Vodka, Gin, Wine, etc.).
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center space-x-2 py-2.5 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Categories Table */}
      <div className="rounded-2xl border border-monochrome-200 dark:border-monochrome-800 bg-white dark:bg-monochrome-900 overflow-hidden shadow-subtle">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-monochrome-50 dark:bg-monochrome-950 border-b border-monochrome-200 dark:border-monochrome-800 text-[11px] font-bold uppercase tracking-wider text-monochrome-500">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Category Name</th>
                <th className="py-3 px-4">Slug Identifier</th>
                <th className="py-3 px-4">Products Linked</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-monochrome-200 dark:divide-monochrome-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-monochrome-400">
                    Loading categories...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-monochrome-400">
                    No categories configured.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-monochrome-50/50 dark:hover:bg-monochrome-950/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-monochrome-500 font-bold">
                      #{cat.display_order}
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-monochrome-950 dark:text-white text-sm">{cat.name}</p>
                      {cat.description && (
                        <p className="text-[11px] text-monochrome-500 line-clamp-1">{cat.description}</p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-monochrome-600 dark:text-monochrome-400">
                      {cat.slug}
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold">
                      {cat.product_count} products
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(cat)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          cat.is_active === 1
                            ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 border-monochrome-950 dark:border-white'
                            : 'border-monochrome-300 dark:border-monochrome-700 text-monochrome-400'
                        }`}
                      >
                        {cat.is_active === 1 ? 'Active' : 'Disabled'}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        className="p-1.5 text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white transition-colors"
                        title="Edit category"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(cat.id)}
                        disabled={(cat.product_count || 0) > 0}
                        className="p-1.5 text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white transition-colors disabled:opacity-20"
                        title={(cat.product_count || 0) > 0 ? 'Cannot delete category containing products' : 'Delete category'}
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

      {/* Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-monochrome-950 border border-monochrome-200 dark:border-monochrome-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-monochrome-200 dark:border-monochrome-800 mb-6">
              <h2 className="text-xl font-bold font-display text-monochrome-950 dark:text-white">
                {editingCategory ? 'Edit Category' : 'Add New Category'}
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

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Single Malt Whisky"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                  URL Slug (Optional)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="e.g. single-malt-whisky"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                  Display Order Position
                </label>
                <input
                  type="number"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 1)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of this spirit category..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 rounded accent-monochrome-950 dark:accent-white"
                  />
                  <span className="font-semibold text-monochrome-800 dark:text-monochrome-200">
                    Active & Visible in Filters
                  </span>
                </label>
              </div>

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
                  {isSubmitting ? 'Saving...' : editingCategory ? 'Update Category' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-monochrome-950 border border-monochrome-200 dark:border-monochrome-800 rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl">
            <h3 className="text-lg font-bold text-monochrome-950 dark:text-white mb-2">Delete this category?</h3>
            <p className="text-xs text-monochrome-500 mb-6">
              Only categories with 0 associated products can be deleted safely.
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
                Delete Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

