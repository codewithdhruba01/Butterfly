import React from 'react';
import { Category } from '../types';
import { Layers } from 'lucide-react';

interface CategoryBarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  isLoading?: boolean;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  isLoading
}) => {
  return (
    <div className="w-full py-4 border-b border-monochrome-200/80 dark:border-monochrome-800/80 bg-monochrome-50/50 dark:bg-monochrome-950/50 backdrop-blur-sm sticky top-16 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-monochrome-500 dark:text-monochrome-400">
            <Layers className="w-3.5 h-3.5" />
            <span>Categories</span>
          </div>
          <span className="text-[11px] text-monochrome-400 dark:text-monochrome-500">
            {categories.length} Curated Sections
          </span>
        </div>

        {/* Scrollable Pills matching the hand-drawn sketch */}
        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-1 scroll-smooth">
          {/* 'All' Category Pill */}
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap transition-all duration-200 border ${
              selectedCategory === 'all'
                ? 'bg-monochrome-950 text-white border-monochrome-950 dark:bg-white dark:text-monochrome-950 dark:border-white shadow-sm'
                : 'bg-white dark:bg-monochrome-900 text-monochrome-700 dark:text-monochrome-300 border-monochrome-200 dark:border-monochrome-800 hover:border-monochrome-400 dark:hover:border-monochrome-600'
            }`}
          >
            All Products
          </button>

          {/* Dynamic Categories */}
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap transition-all duration-200 border flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-monochrome-950 text-white border-monochrome-950 dark:bg-white dark:text-monochrome-950 dark:border-white shadow-sm'
                    : 'bg-white dark:bg-monochrome-900 text-monochrome-700 dark:text-monochrome-300 border-monochrome-200 dark:border-monochrome-800 hover:border-monochrome-400 dark:hover:border-monochrome-600'
                }`}
              >
                <span>{cat.name}</span>
                {cat.product_count !== undefined && cat.product_count > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isSelected
                        ? 'bg-white/20 text-white dark:bg-black/20 dark:text-black'
                        : 'bg-monochrome-100 dark:bg-monochrome-800 text-monochrome-600 dark:text-monochrome-400'
                    }`}
                  >
                    {cat.product_count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

