import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CheckCircle,
  Truck,
  ShieldCheck,
  MapPin,
  Phone,
  User,
  ArrowRight
} from 'lucide-react';

export const CartDrawer = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    placeBooking
  } = useApp();

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderType, setOrderType] = useState('Home Delivery');
  const [paymentMethod, setPaymentMethod] = useState('Cash On Delivery');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  if (!isCartOpen) return null;

  const deliveryCharge = orderType === 'Home Delivery' ? 40 : 0;
  const grandTotal = cartSubtotal + deliveryCharge;

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      alert('Kripya apna Naam aur Mobile Number zaroor bharein!');
      return;
    }
    if (orderType === 'Home Delivery' && !customerAddress.trim()) {
      alert('Home Delivery ke liye Address dalna anivarya hai!');
      return;
    }

    const booking = placeBooking({
      name: customerName,
      phone: customerPhone,
      address: customerAddress || 'Store Pickup Counter',
      orderType,
      paymentMethod
    });

    setConfirmedBooking(booking);
    setIsCheckingOut(false);
  };

  const closeAll = () => {
    setIsCartOpen(false);
    setIsCheckingOut(false);
    setConfirmedBooking(null);
  };

  return (
    <div className="cart-backdrop" onClick={closeAll}>
      <div className="cart-drawer-panel" onClick={(e) => e.stopPropagation()}>
        {/* Drawer Header */}
        <div className="cart-header">
          <div className="cart-header-title">
            <ShoppingBag size={22} className="cart-header-icon" />
            <div>
              <h3>Aapka Daru Cart ({cartCount})</h3>
              <p className="cart-subtitle">Deshi Daru Wine & Liquor Booking</p>
            </div>
          </div>
          <button onClick={closeAll} className="close-drawer-btn" aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        {/* Confirmation Screen */}
        {confirmedBooking ? (
          <div className="booking-confirmed-screen">
            <div className="confirmed-icon-circle">
              <CheckCircle size={56} className="green-check" />
            </div>
            <h2>Booking Safalta-purvak Confirm Ho Gayi! 🍾</h2>
            <p className="confirmed-id">
              Booking ID: <strong>{confirmedBooking.id}</strong>
            </p>
            <div className="confirmed-details-card">
              <div className="detail-row">
                <span>Customer:</span>
                <strong>{confirmedBooking.customerName}</strong>
              </div>
              <div className="detail-row">
                <span>Mobile:</span>
                <strong>{confirmedBooking.phone}</strong>
              </div>
              <div className="detail-row">
                <span>Type:</span>
                <strong>{confirmedBooking.orderType}</strong>
              </div>
              <div className="detail-row">
                <span>Address:</span>
                <span>{confirmedBooking.address}</span>
              </div>
              <div className="detail-row">
                <span>Payment:</span>
                <strong>{confirmedBooking.paymentMethod}</strong>
              </div>
              <div className="detail-row total-highlight">
                <span>Kul Rashi (Total):</span>
                <strong className="grand-total-text">₹{confirmedBooking.totalAmount}</strong>
              </div>
            </div>

            <div className="age-disclaimer">
              <ShieldCheck size={16} />
              <span>Daru delivery/pickup ke waqt 21+ valid ID proof dikhana zaroori hai.</span>
            </div>

            <button onClick={closeAll} className="finish-booking-btn">
              Nayi Daru Order Karein
            </button>
          </div>
        ) : cart.length === 0 ? (
          /* Empty Cart State */
          <div className="empty-cart-state">
            <div className="empty-cart-icon">🍾</div>
            <h4>Aapka cart abhi khali hai!</h4>
            <p>Apni pasandida deshi daru, whiskey, beer ya wine chuney aur cart me add karein.</p>
            <button onClick={closeAll} className="explore-catalog-btn">
              Catalog Dekhein
            </button>
          </div>
        ) : (
          /* Cart Items or Checkout Form */
          <>
            {!isCheckingOut ? (
              <div className="cart-content-scroll">
                <div className="cart-items-list">
                  {cart.map(({ id, product, quantity }) => (
                    <div key={id} className="cart-item-row">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="cart-item-thumb"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <div className="cart-item-info">
                        <h4 className="cart-item-name">{product.name}</h4>
                        <div className="cart-item-meta">
                          <span className="cart-category-tag">{product.category}</span>
                          <span className="cart-unit-price">₹{product.price} / bottle</span>
                        </div>
                        <div className="cart-item-actions">
                          <div className="mini-qty-controls">
                            <button
                              onClick={() => updateCartQuantity(id, -1)}
                              className="mini-qty-btn"
                              title="Kam karein"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="mini-qty-num">{quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(id, 1)}
                              className="mini-qty-btn"
                              title="Badhayein"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <span className="cart-item-subtotal">
                            ₹{product.price * quantity}
                          </span>
                          <button
                            onClick={() => removeFromCart(id)}
                            className="cart-remove-item-btn"
                            title="Cart se hatayein"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bill Breakdown */}
                <div className="bill-summary-box">
                  <h4 className="bill-heading">Bill Vivaran</h4>
                  <div className="bill-row">
                    <span>Items Total</span>
                    <span>₹{cartSubtotal}</span>
                  </div>
                  <div className="bill-row">
                    <span>Safe Glass Bottle Packaging</span>
                    <span className="free-tag">Free</span>
                  </div>
                  <div className="bill-row">
                    <span>Delivery Charge</span>
                    <span>₹{deliveryCharge}</span>
                  </div>
                  <div className="bill-divider" />
                  <div className="bill-row bill-total-row">
                    <span>Kul Rashi (Grand Total)</span>
                    <span className="bill-grand-price">₹{grandTotal}</span>
                  </div>
                </div>
              </div>
            ) : (
              /* Checkout Details Form */
              <form onSubmit={handleBookingSubmit} className="checkout-form-container">
                <div className="checkout-header-step">
                  <h4>Booking Vivaran Bharein</h4>
                  <button
                    type="button"
                    onClick={() => setIsCheckingOut(false)}
                    className="back-to-cart-link"
                  >
                    ← Cart dekhein
                  </button>
                </div>

                <div className="form-group">
                  <label>
                    <User size={15} /> Aapka Poora Naam *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Phone size={15} /> Mobile Number (For Booking OTP & Updates) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Truck size={15} /> Booking Type
                  </label>
                  <div className="segmented-options">
                    <button
                      type="button"
                      className={`seg-btn ${orderType === 'Home Delivery' ? 'active' : ''}`}
                      onClick={() => setOrderType('Home Delivery')}
                    >
                      🚀 Instant Delivery (+₹40)
                    </button>
                    <button
                      type="button"
                      className={`seg-btn ${orderType === 'Store Pickup' ? 'active' : ''}`}
                      onClick={() => setOrderType('Store Pickup')}
                    >
                      🏪 Store Pickup (Free)
                    </button>
                  </div>
                </div>

                {orderType === 'Home Delivery' && (
                  <div className="form-group">
                    <label>
                      <MapPin size={15} /> Delivery Pata (Address) *
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Ghar / Flat No., Landmark, Area, City..."
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="form-textarea"
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>Bhugtan ka Tarika (Payment)</label>
                  <div className="segmented-options">
                    <button
                      type="button"
                      className={`seg-btn ${paymentMethod === 'Cash On Delivery' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('Cash On Delivery')}
                    >
                      💵 Cash on Delivery
                    </button>
                    <button
                      type="button"
                      className={`seg-btn ${paymentMethod === 'UPI / QR on Delivery' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('UPI / QR on Delivery')}
                    >
                      📱 UPI / QR Code
                    </button>
                  </div>
                </div>

                <div className="checkout-summary-pill">
                  <span>Payable Amount:</span>
                  <strong>₹{grandTotal}</strong>
                </div>

                <button type="submit" className="confirm-order-submit-btn">
                  <span>Confirm Booking & Order Now</span>
                  <ArrowRight size={18} />
                </button>
              </form>
            )}

            {/* Bottom Sticky Action Footer */}
            {!isCheckingOut && (
              <div className="cart-footer">
                <div className="cart-footer-total">
                  <span className="footer-total-label">Grand Total:</span>
                  <span className="footer-total-val">₹{grandTotal}</span>
                </div>
                <button
                  onClick={() => setIsCheckingOut(true)}
                  className="proceed-checkout-btn"
                >
                  <span>Book Now / Order Karein</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

