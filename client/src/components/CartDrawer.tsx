import React from 'react';
import { X, Trash2, Plus, Minus, ShieldCheck, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onProceedToCheckout }) => {
  const {
    cart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    subtotal,
    maxBottlesAllowed
  } = useCart();

  if (!isCartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartDrawerOpen(false)}
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-md bg-white dark:bg-monochrome-950 text-monochrome-900 dark:text-monochrome-100 h-full shadow-2xl flex flex-col border-l border-monochrome-200 dark:border-monochrome-800">
        {/* Header */}
        <div className="p-5 border-b border-monochrome-200 dark:border-monochrome-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="text-lg font-bold font-display tracking-tight text-monochrome-950 dark:text-white">
              Reservation Cart
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-monochrome-100 dark:bg-monochrome-800 font-mono font-semibold">
              {totalItems}/{maxBottlesAllowed}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(false)}
            className="p-2 rounded-full hover:bg-monochrome-100 dark:hover:bg-monochrome-900 text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-monochrome-100 dark:bg-monochrome-900 flex items-center justify-center mb-4 text-monochrome-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="text-base font-semibold text-monochrome-900 dark:text-white mb-1">
                Your cart is empty
              </p>
              <p className="text-xs text-monochrome-500 max-w-xs mb-6">
                Browse our curated catalogue and select your preferred spirits for counter reservation.
              </p>
              <button
                type="button"
                onClick={() => setIsCartDrawerOpen(false)}
                className="py-2.5 px-6 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                Explore Catalogue
              </button>
            </div>
          ) : (
            <>
              {/* Excise limit alert bar */}
              <div className="p-3 rounded-xl bg-monochrome-100 dark:bg-monochrome-900/60 border border-monochrome-200 dark:border-monochrome-800 text-xs text-monochrome-700 dark:text-monochrome-300 flex items-start space-x-2">
                <ShieldCheck className="w-4 h-4 text-monochrome-950 dark:text-white flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-monochrome-950 dark:text-white">State Excise Notice:</span> Limit of {maxBottlesAllowed} bottles per customer reservation. Handover strictly upon 21+ physical age verification.
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.sizeId}
                    className="p-3.5 rounded-xl border border-monochrome-200 dark:border-monochrome-800/80 bg-monochrome-50/50 dark:bg-monochrome-900/40 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="w-12 h-12 rounded-lg object-cover border border-monochrome-200 dark:border-monochrome-800 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-monochrome-200 dark:bg-monochrome-800 flex items-center justify-center font-bold text-xs">
                          DD
                        </div>
                      )}
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-monochrome-950 dark:text-white truncate">
                          {item.productName}
                        </h4>
                        <div className="text-[11px] text-monochrome-500 flex items-center space-x-1.5">
                          <span>{item.sizeLabel}</span>
                          <span>•</span>
                          <span className="font-mono text-monochrome-900 dark:text-monochrome-200 font-semibold">
                            ₹{item.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Selector & Remove */}
                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <div className="flex items-center border border-monochrome-300 dark:border-monochrome-700 rounded-lg overflow-hidden bg-white dark:bg-monochrome-950">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.sizeId, -1)}
                          className="p-1 hover:bg-monochrome-100 dark:hover:bg-monochrome-800 text-monochrome-700 dark:text-monochrome-300"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-mono font-bold text-monochrome-950 dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.sizeId, 1)}
                          disabled={totalItems >= maxBottlesAllowed || item.quantity >= item.maxStock}
                          className="p-1 hover:bg-monochrome-100 dark:hover:bg-monochrome-800 text-monochrome-700 dark:text-monochrome-300 disabled:opacity-30"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.sizeId)}
                        className="p-1.5 text-monochrome-400 hover:text-monochrome-900 dark:hover:text-white transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-monochrome-400 hover:text-monochrome-900 dark:hover:text-white underline decoration-dotted transition-colors"
                >
                  Clear Cart
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-monochrome-200 dark:border-monochrome-800 bg-monochrome-50 dark:bg-monochrome-900/50 space-y-4">
            <div className="space-y-1.5 text-xs text-monochrome-600 dark:text-monochrome-400">
              <div className="flex justify-between">
                <span>Subtotal ({totalItems} bottles)</span>
                <span className="font-mono text-monochrome-950 dark:text-white font-medium">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>State Excise & GST</span>
                <span className="text-monochrome-500 font-mono">Included in MRP</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-monochrome-200 dark:border-monochrome-800 text-sm font-bold text-monochrome-950 dark:text-white">
                <span>Estimated Counter Total</span>
                <span className="font-mono text-base">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  onProceedToCheckout();
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 shadow-md"
              >
                <span>Proceed to Reserve</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                to="/cart"
                onClick={() => setIsCartDrawerOpen(false)}
                className="text-center py-2 text-xs font-semibold text-monochrome-600 dark:text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white transition-colors"
              >
                View Full Cart & Details
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

