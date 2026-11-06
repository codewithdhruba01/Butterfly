import React, { useState } from 'react';
import { ShoppingBag, Check, AlertCircle, Info } from 'lucide-react';
import { Product, ProductSize } from '../types';
import { useCart } from '../context/CartContext';

interface ProductRowProps {
  product: Product;
  index: number;
  onOpenDetails: (product: Product) => void;
}

export const ProductRow: React.FC<ProductRowProps> = ({ product, index, onOpenDetails }) => {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<ProductSize>(() => {
    // Pick the first size with stock, or the first size available
    const inStock = product.sizes.find(s => s.stock_quantity > 0);
    return inStock || product.sizes[0] || {
      id: 0,
      product_id: product.id,
      size_label: '750ml',
      volume_ml: 750,
      price: product.min_price || 0,
      stock_quantity: 0,
      sku: ''
    };
  });

  const [addedAnimation, setAddedAnimation] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isOutOfStock = selectedSize.stock_quantity === 0;
  const isLowStock = selectedSize.stock_quantity > 0 && selectedSize.stock_quantity <= 5;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;

    const res = addToCart(product, selectedSize, 1);
    if (res.success) {
      setAddedAnimation(true);
      setTimeout(() => setAddedAnimation(false), 1200);
    } else if (res.message) {
      setToastMessage(res.message);
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  return (
    <div className="relative group border-b border-monochrome-200 dark:border-monochrome-850 hover:bg-white dark:hover:bg-monochrome-900/60 transition-colors py-4 px-3 sm:px-6 rounded-xl my-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Toast popup if limit or stock issue */}
      {toastMessage && (
        <div className="absolute top-2 right-4 z-20 bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs px-3 py-1.5 rounded-lg shadow-lg flex items-center space-x-1.5 border border-monochrome-800">
          <AlertCircle className="w-3.5 h-3.5 text-monochrome-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Left Column: Numbered Badge / Thumbnail & Product Name / Details */}
      <div className="flex items-center space-x-4 min-w-[240px]">
        {/* Number badge matching sketch circle ① */}
        <div className="w-8 h-8 rounded-full border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-100 dark:bg-monochrome-800 flex items-center justify-center font-mono font-bold text-xs text-monochrome-700 dark:text-monochrome-300 flex-shrink-0">
          {index + 1}
        </div>

        {/* Thumbnail Image */}
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="w-12 h-12 object-cover rounded-lg border border-monochrome-200 dark:border-monochrome-800 flex-shrink-0"
          />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-monochrome-100 dark:bg-monochrome-800 border border-monochrome-200 dark:border-monochrome-700 flex items-center justify-center text-xs font-bold text-monochrome-400">
            DD
          </div>
        )}

        {/* Product Names & Brand */}
        <div>
          <div className="flex items-center space-x-2">
            <h3
              onClick={() => onOpenDetails(product)}
              className="font-bold text-base sm:text-lg text-monochrome-950 dark:text-white hover:underline cursor-pointer tracking-tight"
            >
              {product.name}
            </h3>
            {product.abv && (
              <span className="text-[10px] px-1.5 py-0.5 rounded border border-monochrome-200 dark:border-monochrome-800 bg-monochrome-100 dark:bg-monochrome-850 font-mono text-monochrome-600 dark:text-monochrome-400">
                {product.abv}% ABV
              </span>
            )}
          </div>
          <p className="text-xs text-monochrome-500 dark:text-monochrome-400">
            {product.brand} • <span className="font-medium text-monochrome-700 dark:text-monochrome-300">{product.category_name}</span>
          </p>
        </div>
      </div>

      {/* Middle Column: Bottle Size Variant Pills */}
      <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
        {product.sizes.map((size) => {
          const isSelected = selectedSize.id === size.id;
          const out = size.stock_quantity === 0;
          return (
            <button
              key={size.id}
              type="button"
              onClick={() => setSelectedSize(size)}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                isSelected
                  ? 'bg-monochrome-900 text-white dark:bg-white dark:text-monochrome-950 shadow-sm'
                  : 'bg-monochrome-100 dark:bg-monochrome-800 text-monochrome-700 dark:text-monochrome-300 hover:bg-monochrome-200 dark:hover:bg-monochrome-700'
              } ${out ? 'opacity-40 line-through' : ''}`}
            >
              {size.size_label}
            </button>
          );
        })}
      </div>

      {/* Right Column: Price & Action matching Prototype "Price 250 [Cart icon]" */}
      <div className="flex items-center justify-between md:justify-end space-x-6 pt-2 md:pt-0 border-t md:border-t-0 border-monochrome-100 dark:border-monochrome-800">
        <div className="text-left md:text-right">
          <div className="flex items-baseline space-x-1 md:justify-end">
            <span className="text-xs text-monochrome-500 font-sans">₹</span>
            <span className="text-xl sm:text-2xl font-extrabold text-monochrome-950 dark:text-white font-mono tracking-tight">
              {selectedSize.price.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Stock state badge */}
          <div className="text-[11px]">
            {isOutOfStock ? (
              <span className="text-monochrome-400 dark:text-monochrome-500 font-medium">
                Out of Stock
              </span>
            ) : isLowStock ? (
              <span className="text-monochrome-800 dark:text-monochrome-200 font-medium flex items-center space-x-1 md:justify-end">
                <span>Low: {selectedSize.stock_quantity} left</span>
              </span>
            ) : (
              <span className="text-monochrome-600 dark:text-monochrome-400">
                In Stock ({selectedSize.stock_quantity})
              </span>
            )}
          </div>
        </div>

        {/* Cart Icon Button matching prototype square cart icon */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            title={isOutOfStock ? 'Currently out of stock' : 'Add to Reservation Cart'}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 border ${
              isOutOfStock
                ? 'border-monochrome-200 dark:border-monochrome-800 bg-monochrome-100 dark:bg-monochrome-900 text-monochrome-400 cursor-not-allowed'
                : addedAnimation
                ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 scale-105 border-monochrome-950 dark:border-white shadow-md'
                : 'bg-white dark:bg-monochrome-900 text-monochrome-950 dark:text-white border-monochrome-300 dark:border-monochrome-700 hover:bg-monochrome-950 hover:text-white dark:hover:bg-white dark:hover:text-monochrome-950 active:scale-95 shadow-sm'
            }`}
          >
            {addedAnimation ? (
              <Check className="w-5 h-5 animate-scale-up" />
            ) : (
              <ShoppingBag className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenDetails(product)}
            title="View Details"
            className="p-2 text-monochrome-400 hover:text-monochrome-900 dark:hover:text-white transition-colors"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

