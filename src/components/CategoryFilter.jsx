import React from 'react';
import { CATEGORIES } from '../data/defaultProducts';
import { useApp } from '../context/AppContext';
import { Sparkles, Wine, Beer, Flame, GlassWater, Search, SlidersHorizontal } from 'lucide-react';

export const CategoryFilter = () => {
  const {
    products,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy
  } = useApp();

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'All':
        return <Sparkles size={16} />;
      case 'Deshi Daru':
        return <Flame size={16} />;
      case 'Whiskey':
        return <Wine size={16} />;
      case 'Rum':
        return <GlassWater size={16} />;
      case 'Beer':
        return <Beer size={16} />;
      case 'Wine':
        return <Wine size={16} />;
      case 'Vodka':
        return <GlassWater size={16} />;
      case 'Gin':
        return <Sparkles size={16} />;
      default:
        return <Wine size={16} />;
    }
  };

  const getCategoryCount = (cat) => {
    if (cat === 'All') return products.length;
    return products.filter(p => p.category.toLowerCase() === cat.toLowerCase()).length;
  };

  return (
    <section className="category-section">
      {/* Search and Sort Toolbar */}
      <div className="search-sort-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Daru ka name search karein (e.g. Mahua, Old Monk, Beer)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              title="Clear Search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="sort-box">
          <SlidersHorizontal size={16} className="sort-icon" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
            aria-label="Sort products"
          >
            <option value="featured">Featured / Mashhoor</option>
            <option value="price-low">Price: Kam se Jyada (Low to High)</option>
            <option value="price-high">Price: Jyada se Kam (High to Low)</option>
            <option value="rating">Top Customer Rating</option>
            <option value="in-stock">Sirf Available / In-Stock</option>
          </select>
        </div>
      </div>

      {/* Category Pills List */}
      <div className="category-pills-container">
        <div className="category-pills-scroll">
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            const count = getCategoryCount(category);

            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`category-pill ${isSelected ? 'active' : ''}`}
                aria-pressed={isSelected}
              >
                <span className="cat-icon">{getCategoryIcon(category)}</span>
                <span className="cat-name">{category}</span>
                <span className="cat-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

