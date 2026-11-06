import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { CategoryBar } from '../components/CategoryBar';
import { ProductRow } from '../components/ProductRow';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { ReservationModal } from '../components/ReservationModal';
import { CartDrawer } from '../components/CartDrawer';
import { AgeGateModal } from '../components/AgeGateModal';
import { Product, Category } from '../types';
import { api } from '../services/api';
import { Search, SlidersHorizontal, LayoutList, LayoutGrid, CheckCircle2, RotateCcw, AlertCircle } from 'lucide-react';

export const HomePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'all';

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortOption, setSortOption] = useState<string>('default');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list'); // Default to 'list' as drawn in the prototype!

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);
  const [isReservationModalOpen, setIsReservationModalOpen] = useState<boolean>(false);

  // Sync category param with URL
  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  // Fetch categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.getCategories();
        setCategories(res.categories);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    }
    loadCategories();
  }, []);

  // Fetch products with filters
  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getProducts({
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          search: searchTerm.trim() || undefined,
          inStockOnly,
          sort: sortOption !== 'default' ? sortOption : undefined
        });
        setProducts(res.products);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch catalogue.');
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      loadProducts();
    }, 250);

    return () => clearTimeout(timer);
  }, [selectedCategory, searchTerm, sortOption, inStockOnly]);

  const handleSelectCategory = (slug: string) => {
    setSelectedCategory(slug);
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSortOption('default');
    setInStockOnly(false);
    searchParams.delete('category');
    setSearchParams(searchParams);
  };

  return (
    <div className="min-h-screen">
      {/* Age Verification Compliance Gate */}
      <AgeGateModal />

      {/* Hero Section */}
      <HeroSection />

      {/* Category Pills Bar matching the prototype */}
      <CategoryBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      {/* Product Listing Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Controls Bar: Search, Filters, Sorting, and View Switch */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-monochrome-200 dark:border-monochrome-800">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-monochrome-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Old Monk, Bacardi, Amrut, Kingfisher..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-800 bg-white dark:bg-monochrome-900 text-xs sm:text-sm text-monochrome-950 dark:text-white placeholder:text-monochrome-400 focus:outline-none focus:ring-1 focus:ring-monochrome-950 dark:focus:ring-white transition-all shadow-subtle"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-monochrome-400 hover:text-monochrome-700 dark:hover:text-monochrome-200"
              >
                Clear
              </button>
            )}
          </div>

          {/* Right Filters & Sort Tools */}
          <div className="flex flex-wrap items-center gap-3">
            {/* In-Stock Filter Toggle */}
            <label className="flex items-center space-x-2 text-xs font-medium text-monochrome-700 dark:text-monochrome-300 cursor-pointer bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 px-3 py-2 rounded-xl">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-monochrome-950 dark:accent-white"
              />
              <span>In Stock Only</span>
            </label>

            {/* Sorting Dropdown */}
            <div className="flex items-center space-x-1.5 bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 px-3 py-1.5 rounded-xl">
              <span className="text-xs text-monochrome-400">Sort:</span>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="text-xs font-semibold bg-transparent text-monochrome-900 dark:text-white focus:outline-none cursor-pointer"
              >
                <option value="default" className="bg-white dark:bg-monochrome-900">Featured</option>
                <option value="price_asc" className="bg-white dark:bg-monochrome-900">Price: Low to High</option>
                <option value="price_desc" className="bg-white dark:bg-monochrome-900">Price: High to Low</option>
                <option value="name_asc" className="bg-white dark:bg-monochrome-900">Name: A to Z</option>
              </select>
            </div>

            {/* View Mode Toggle: List (Prototype) vs Grid */}
            <div className="flex items-center border border-monochrome-200 dark:border-monochrome-800 rounded-xl overflow-hidden bg-white dark:bg-monochrome-900 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                title="List View (Wireframe layout)"
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 shadow-sm'
                    : 'text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white'
                }`}
              >
                <LayoutList className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                title="Grid View (Cards)"
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 shadow-sm'
                    : 'text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Section Title & Count */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight font-display text-monochrome-950 dark:text-white capitalize">
              {selectedCategory === 'all' ? 'All Curated Spirits' : `${selectedCategory} Collection`}
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-monochrome-200/60 dark:bg-monochrome-800 font-mono font-medium text-monochrome-700 dark:text-monochrome-300">
              {products.length} products
            </span>
          </div>

          {(searchTerm || selectedCategory !== 'all' || inStockOnly) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white flex items-center space-x-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-2 border-monochrome-950 dark:border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-xs text-monochrome-500 font-medium">Fetching verified catalogue from database...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="p-8 text-center rounded-2xl bg-monochrome-100 dark:bg-monochrome-900 border border-monochrome-300 dark:border-monochrome-800 max-w-md mx-auto my-8">
            <AlertCircle className="w-8 h-8 text-monochrome-600 dark:text-monochrome-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-monochrome-950 dark:text-white mb-2">{error}</p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="py-2 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-semibold"
            >
              Reload Catalogue
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="py-20 text-center rounded-3xl border border-dashed border-monochrome-300 dark:border-monochrome-800 p-8 my-6">
            <div className="w-16 h-16 rounded-full bg-monochrome-100 dark:bg-monochrome-900 flex items-center justify-center mx-auto mb-4 text-monochrome-400">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-monochrome-950 dark:text-white mb-1">
              No matching products found
            </h3>
            <p className="text-xs text-monochrome-500 max-w-xs mx-auto mb-6">
              Try adjusting your search terms, selecting another category, or unchecking the "In Stock Only" filter.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="py-2.5 px-6 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-bold"
            >
              View All Products
            </button>
          </div>
        )}

        {/* Products Display */}
        {!loading && !error && products.length > 0 && (
          <>
            {viewMode === 'list' ? (
              /* Signature List View matching the hand-drawn sketch */
              <div className="space-y-2 bg-monochrome-50/50 dark:bg-monochrome-950/40 rounded-2xl p-2 sm:p-4 border border-monochrome-200/80 dark:border-monochrome-850">
                {/* List Table Header */}
                <div className="hidden md:flex items-center justify-between px-6 py-2 text-[11px] font-bold uppercase tracking-wider text-monochrome-400 dark:text-monochrome-500 border-b border-monochrome-200 dark:border-monochrome-800">
                  <div className="min-w-[240px]"># Brand & Spirit Name</div>
                  <div>Available Sizes</div>
                  <div className="text-right pr-6">MRP Price & Reserve</div>
                </div>

                {products.map((product, idx) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    index={idx}
                    onOpenDetails={(p) => setSelectedProductForModal(p)}
                  />
                ))}
              </div>
            ) : (
              /* Grid View (Cards) */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenDetails={(p) => setSelectedProductForModal(p)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        onProceedToCheckout={() => setIsReservationModalOpen(true)}
      />

      {/* Checkout / Reservation Request Modal */}
      <ReservationModal
        isOpen={isReservationModalOpen}
        onClose={() => setIsReservationModalOpen(false)}
      />
    </div>
  );
};

