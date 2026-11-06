import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ProductCard } from './ProductCard';
import { Wine, Sparkles, AlertCircle } from 'lucide-react';

export const ProductList = () => {
  const {
    products,
    selectedCategory,
    searchQuery,
    sortBy,
    setSelectedCategory,
    setSearchQuery
  } = useApp();

  // Filter and Sort Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Category filter
        const matchCategory =
          selectedCategory === 'All' ||
          product.category.toLowerCase() === selectedCategory.toLowerCase();

        // Search filter
        const query = searchQuery.trim().toLowerCase();
        const matchSearch =
          !query ||
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          (product.description && product.description.toLowerCase().includes(query));

        return matchCategory && matchSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') {
          return a.price - b.price;
        }
        if (sortBy === 'price-high') {
          return b.price - a.price;
        }
        if (sortBy === 'rating') {
          return (b.rating || 0) - (a.rating || 0);
        }
        if (sortBy === 'in-stock') {
          return (b.stock ? 1 : 0) - (a.stock ? 1 : 0);
        }
        // Default / featured: in-stock first, then id
        return (b.stock ? 1 : 0) - (a.stock ? 1 : 0);
      });
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <section className="product-list-section">
      <div className="product-list-header">
        <div className="list-title-box">
          <h2 className="section-heading">
            {selectedCategory === 'All' ? 'Sabhi Daru & Liquor Catalog' : `${selectedCategory} Collection`}
          </h2>
          <span className="results-badge">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'Item' : 'Items'} uplabdh hain
          </span>
        </div>

        {searchQuery && (
          <div className="active-filter-indicator">
            Result for: <strong>"{searchQuery}"</strong>
            <button onClick={() => setSearchQuery('')} className="remove-filter-btn">
              ✕
            </button>
          </div>
        )}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="empty-products-state">
          <div className="empty-icon-wrap">
            <AlertCircle size={44} />
          </div>
          <h3>Aapki khoj ke mutabik koi daru nahi mili!</h3>
          <p>Kripya search term badlein ya doosri category chuney.</p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="reset-filter-btn"
          >
            Sabhi Daru Dekhein
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};

