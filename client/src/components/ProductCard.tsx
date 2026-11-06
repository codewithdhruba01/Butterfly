import React, { useState } from 'react';
import { ShoppingBag, Check, AlertCircle, Info } from 'lucide-react';
import { Product, ProductSize } from '../types';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpenDetails }) => {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<ProductSize>(() => {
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
    <div className="relative group bg-white dark:bg-monochrome-900/60 rounded-2xl border border-monochrome-200 dark:border-monochrome-800 hover:border-monochrome-400 dark:hover:border-monochrome-600 transition-all duration-300 p-4 flex flex-col justify-between shadow-subtle hover:shadow-premium dark:hover:shadow-premium-dark">
      {/* Toast message */}
      {toastMessage && (
        <div className="absolute top-3 left-3 right-3 z-20 bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs px-3 py-1.5 rounded-lg shadow-lg flex items-center space-x-1.5 border border-monochrome-800">
          <AlertCircle className="w-3.5 h-3.5 text-monochrome-400 flex-shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      <div>
        {/* Product Image & Badges */}
        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-monochrome-100 dark:bg-monochrome-800 mb-3 border border-monochrome-100 dark:border-monochrome-800">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-display font-bold text-monochrome-400">
              DESHI DARU
            </div>
          )}

          {/* ABV Pill */}
          {product.abv && (
            <span className="absolute top-2 left-2 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-monochrome-950/80 text-white dark:bg-white/90 dark:text-monochrome-950 backdrop-blur-sm">
              {product.abv}% ABV
            </span>
          )}

          {/* Category Pill */}
          <span className="absolute bottom-2 left-2 text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/90 text-monochrome-900 dark:bg-monochrome-900/90 dark:text-monochrome-200 backdrop-blur-sm border border-monochrome-200 dark:border-monochrome-700">
            {product.category_name}
          </span>
        </div>

        {/* Brand & Name */}
        <p className="text-[11px] font-semibold text-monochrome-500 uppercase tracking-wider mb-1">
          {product.brand}
        </p>

        <h3
          onClick={() => onOpenDetails(product)}
          className="font-bold text-base text-monochrome-950 dark:text-white hover:underline cursor-pointer tracking-tight line-clamp-1 mb-2"
        >
          {product.name}
        </h3>

        {/* Sizes Pill Selector */}
        <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar pb-1 mb-3">
          {product.sizes.map((size) => {
            const isSelected = selectedSize.id === size.id;
            const out = size.stock_quantity === 0;
            return (
              <button
                key={size.id}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`text-[11px] px-2 py-0.5 rounded font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-monochrome-900 text-white dark:bg-white dark:text-monochrome-950 shadow-sm'
                    : 'bg-monochrome-100 dark:bg-monochrome-800 text-monochrome-700 dark:text-monochrome-300'
                } ${out ? 'opacity-40 line-through' : ''}`}
              >
                {size.size_label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Footer: Price & Add to Cart button */}
      <div className="pt-3 border-t border-monochrome-100 dark:border-monochrome-800 flex items-center justify-between">
        <div>
          <div className="flex items-baseline space-x-0.5">
            <span className="text-xs text-monochrome-500 font-sans">₹</span>
            <span className="text-xl font-extrabold text-monochrome-950 dark:text-white font-mono">
              {selectedSize.price.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="text-[10px]">
            {isOutOfStock ? (
              <span className="text-monochrome-400">Out of Stock</span>
            ) : isLowStock ? (
              <span className="text-monochrome-700 dark:text-monochrome-300 font-medium">
                Only {selectedSize.stock_quantity} units
              </span>
            ) : (
              <span className="text-monochrome-500">In Stock</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all ${
            isOutOfStock
              ? 'bg-monochrome-100 dark:bg-monochrome-800 text-monochrome-400 border border-monochrome-200 dark:border-monochrome-800 cursor-not-allowed'
              : addedAnimation
              ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950'
              : 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 hover:opacity-90 active:scale-95'
          }`}
        >
          {addedAnimation ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Reserve</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

