import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ReservationModal } from '../components/ReservationModal';

export const CartPage: React.FC = () => {
  const {
    cart,
    totalItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    maxBottlesAllowed
  } = useCart();

  const [isReservationOpen, setIsReservationOpen] = useState(false);

  return (
    <div className="min-h-screen py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb / Back */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Catalogue</span>
          </Link>
        </div>

        {/* Page Title */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-monochrome-200 dark:border-monochrome-800">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white">
              Reservation Cart
            </h1>
            <p className="text-xs sm:text-sm text-monochrome-500 mt-1">
              Review selected liquor products before reserving for counter pickup.
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-monochrome-100 dark:bg-monochrome-800 font-mono font-bold text-monochrome-900 dark:text-white">
            {totalItems}/{maxBottlesAllowed} Bottles
          </span>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-monochrome-300 dark:border-monochrome-800 rounded-3xl p-8">
            <div className="w-16 h-16 rounded-full bg-monochrome-100 dark:bg-monochrome-900 flex items-center justify-center mx-auto mb-4 text-monochrome-400">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-monochrome-950 dark:text-white mb-2">
              Your cart is currently empty
            </h2>
            <p className="text-xs text-monochrome-500 max-w-sm mx-auto mb-6">
              Browse through our authentic Indian and imported liquor catalogue and select your bottles.
            </p>
            <Link
              to="/"
              className="inline-flex items-center space-x-2 py-3 px-6 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-bold hover:opacity-90 transition-opacity"
            >
              <span>Explore Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Items Column */}
            <div className="lg:col-span-2 space-y-4">
              {/* Excise Warning Notice */}
              <div className="p-4 rounded-2xl bg-monochrome-100/70 dark:bg-monochrome-900/60 border border-monochrome-200 dark:border-monochrome-800 text-xs text-monochrome-700 dark:text-monochrome-300 flex items-start space-x-3">
                <ShieldCheck className="w-5 h-5 text-monochrome-900 dark:text-white flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-monochrome-950 dark:text-white">Excise Legal Limit Enforced</h4>
                  <p className="mt-0.5 leading-relaxed text-[11px] text-monochrome-500">
                    A maximum of {maxBottlesAllowed} bottles can be reserved per customer per order under local state retail excise regulations. Physical verification of age (21+) and original ID card is mandatory at counter handover.
                  </p>
                </div>
              </div>

              {/* Items Table/Cards */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.sizeId}
                    className="p-4 rounded-2xl border border-monochrome-200 dark:border-monochrome-800 bg-white dark:bg-monochrome-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-subtle"
                  >
                    <div className="flex items-center space-x-4">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="w-16 h-16 rounded-xl object-cover border border-monochrome-200 dark:border-monochrome-800 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-monochrome-100 dark:bg-monochrome-800 flex items-center justify-center font-bold text-xs">
                          DD
                        </div>
                      )}
                      <div>
                        <span className="text-[10px] font-semibold text-monochrome-400 uppercase tracking-wider">
                          {item.brand}
                        </span>
                        <h3 className="text-base font-bold text-monochrome-950 dark:text-white leading-tight">
                          {item.productName}
                        </h3>
                        <p className="text-xs text-monochrome-500 mt-0.5">
                          Size: <span className="font-semibold text-monochrome-800 dark:text-monochrome-200">{item.sizeLabel}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end space-x-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-monochrome-100 dark:border-monochrome-800">
                      {/* Price */}
                      <div className="text-left sm:text-right">
                        <div className="text-xs text-monochrome-400">Unit Price</div>
                        <div className="text-sm font-mono font-bold text-monochrome-950 dark:text-white">
                          ₹{item.price.toLocaleString('en-IN')}
                        </div>
                      </div>

                      {/* Quantity Selector */}
                      <div className="flex items-center border border-monochrome-300 dark:border-monochrome-700 rounded-xl overflow-hidden bg-monochrome-50 dark:bg-monochrome-950">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.sizeId, -1)}
                          className="p-2 hover:bg-monochrome-200 dark:hover:bg-monochrome-800 text-monochrome-700 dark:text-monochrome-300 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono font-bold text-monochrome-950 dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.sizeId, 1)}
                          disabled={totalItems >= maxBottlesAllowed || item.quantity >= item.maxStock}
                          className="p-2 hover:bg-monochrome-200 dark:hover:bg-monochrome-800 text-monochrome-700 dark:text-monochrome-300 disabled:opacity-30 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Line Item Total */}
                      <div className="text-right min-w-[70px]">
                        <div className="text-xs text-monochrome-400">Subtotal</div>
                        <div className="text-base font-mono font-black text-monochrome-950 dark:text-white">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </div>
                      </div>

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.sizeId)}
                        className="p-2 text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-2">
                <Link
                  to="/"
                  className="text-xs font-semibold text-monochrome-600 dark:text-monochrome-400 hover:underline flex items-center space-x-1"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Add more items</span>
                </Link>

                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white underline decoration-dotted"
                >
                  Clear all items
                </button>
              </div>
            </div>

            {/* Right Summary Column */}
            <div className="lg:col-span-1">
              <div className="p-6 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 shadow-premium dark:shadow-premium-dark space-y-5 sticky top-28">
                <h3 className="text-lg font-bold font-display text-monochrome-950 dark:text-white">
                  Reservation Summary
                </h3>

                <div className="space-y-2 text-xs text-monochrome-600 dark:text-monochrome-400 pb-4 border-b border-monochrome-200 dark:border-monochrome-800">
                  <div className="flex justify-between">
                    <span>Total Bottles</span>
                    <span className="font-mono font-semibold text-monochrome-950 dark:text-white">
                      {totalItems} / {maxBottlesAllowed}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bottles Subtotal</span>
                    <span className="font-mono font-semibold text-monochrome-950 dark:text-white">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>State Excise Duty</span>
                    <span className="font-mono text-monochrome-400">Included</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Counter Reservation Fee</span>
                    <span className="font-mono font-semibold text-monochrome-900 dark:text-monochrome-100">
                      ₹0 (Free)
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-baseline pt-1">
                  <span className="text-sm font-bold text-monochrome-950 dark:text-white">
                    Total Due at Counter:
                  </span>
                  <span className="text-2xl font-black font-mono text-monochrome-950 dark:text-white">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="text-[11px] text-monochrome-500 leading-normal bg-monochrome-50 dark:bg-monochrome-950 p-3 rounded-xl border border-monochrome-200 dark:border-monochrome-800">
                  Payment is collected in-person upon physical verification of Age and ID at the licensed store counter.
                </div>

                <button
                  type="button"
                  onClick={() => setIsReservationOpen(true)}
                  className="w-full py-3.5 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 shadow-lg"
                >
                  <span>Proceed to Counter Booking</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reservation Flow Modal */}
      <ReservationModal
        isOpen={isReservationOpen}
        onClose={() => setIsReservationOpen(false)}
      />
    </div>
  );
};

