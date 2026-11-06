import React, { useRef, useEffect, useState } from 'react';
import { X, ShieldCheck, Check, ShoppingBag, AlertCircle } from 'lucide-react';
import { Product, ProductSize } from '../types';
import { useCart } from '../context/CartContext';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      const inStock = product.sizes.find(s => s.stock_quantity > 0);
      setSelectedSize(inStock || product.sizes[0] || null);
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [product]);

  if (!product || !selectedSize) return null;

  const isOutOfStock = selectedSize.stock_quantity === 0;

  const handleAddToCart = () => {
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
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="product-detail-title"
      className="rounded-3xl p-0 max-w-2xl w-full bg-white dark:bg-monochrome-950 text-monochrome-900 dark:text-monochrome-100 border border-monochrome-200 dark:border-monochrome-800 shadow-2xl backdrop:backdrop-blur-md"
    >
      <div className="relative overflow-hidden flex flex-col md:flex-row">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 dark:bg-monochrome-900/80 backdrop-blur-sm border border-monochrome-200 dark:border-monochrome-800 text-monochrome-700 dark:text-monochrome-300 hover:bg-monochrome-100 dark:hover:bg-monochrome-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Product Image Column */}
        <div className="md:w-1/2 relative bg-monochrome-100 dark:bg-monochrome-900 min-h-[260px] md:min-h-full flex items-center justify-center p-6">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover max-h-[340px] rounded-xl shadow-md"
            />
          ) : (
            <div className="text-xl font-bold font-display text-monochrome-400">DESHI DARU</div>
          )}
          {product.abv && (
            <div className="absolute bottom-4 left-4 text-xs font-mono px-2.5 py-1 rounded-md bg-monochrome-950/80 text-white dark:bg-white/90 dark:text-monochrome-950 backdrop-blur-sm">
              {product.abv}% Alcohol by Volume
            </div>
          )}
        </div>

        {/* Product Details Column */}
        <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-monochrome-500 uppercase tracking-wider mb-1">
              <span>{product.brand}</span>
              <span>•</span>
              <span className="text-monochrome-900 dark:text-monochrome-200">{product.category_name}</span>
            </div>

            <h2 id="product-detail-title" className="text-2xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white mb-3">
              {product.name}
            </h2>

            <p className="text-xs sm:text-sm text-monochrome-600 dark:text-monochrome-400 leading-relaxed mb-5">
              {product.description || 'Premium crafted spirit bottled under stringent quality control.'}
            </p>

            {/* Bottle Sizes Selection */}
            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-monochrome-500 dark:text-monochrome-400 mb-2">
                Available Bottle Sizes:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {product.sizes.map((size) => {
                  const isSelected = selectedSize.id === size.id;
                  const out = size.stock_quantity === 0;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`py-2 px-3 rounded-xl text-left border text-xs font-medium transition-all ${
                        isSelected
                          ? 'border-monochrome-950 bg-monochrome-950 text-white dark:border-white dark:bg-white dark:text-monochrome-950 shadow-sm'
                          : 'border-monochrome-200 dark:border-monochrome-800 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-700 dark:text-monochrome-300'
                      } ${out ? 'opacity-40' : ''}`}
                    >
                      <div className="font-semibold">{size.size_label}</div>
                      <div className="text-[11px] opacity-80">
                        ₹{size.price.toLocaleString('en-IN')} • {out ? 'Out of stock' : `${size.stock_quantity} in stock`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legal Notice */}
            <div className="flex items-start space-x-2 p-3 rounded-xl bg-monochrome-100/60 dark:bg-monochrome-900/60 border border-monochrome-200 dark:border-monochrome-800 text-[11px] text-monochrome-600 dark:text-monochrome-400 mb-5">
              <ShieldCheck className="w-4 h-4 text-monochrome-900 dark:text-white flex-shrink-0 mt-0.5" />
              <span>
                Genuine Excise stock. Photo ID & physical age verification (21+) strictly required during retail counter pickup.
              </span>
            </div>
          </div>

          {/* Toast Warning */}
          {toastMessage && (
            <div className="mb-3 text-xs p-2 rounded-lg bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 flex items-center space-x-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Price & Action Button */}
          <div className="flex items-center justify-between pt-4 border-t border-monochrome-200 dark:border-monochrome-800">
            <div>
              <span className="text-xs text-monochrome-500 block">Maximum Retail Price</span>
              <span className="text-2xl font-extrabold font-mono text-monochrome-950 dark:text-white">
                ₹{selectedSize.price.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`py-3 px-6 rounded-xl text-sm font-semibold flex items-center space-x-2 transition-all ${
                isOutOfStock
                  ? 'bg-monochrome-200 dark:bg-monochrome-800 text-monochrome-400 cursor-not-allowed'
                  : addedAnimation
                  ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950'
                  : 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 hover:opacity-90 active:scale-95'
              }`}
            >
              {addedAnimation ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Reserved</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? 'Out of Stock' : 'Add to Reservation'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

