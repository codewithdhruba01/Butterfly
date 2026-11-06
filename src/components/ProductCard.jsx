import React, { useState } from 'react';
import { ShoppingCart, Check, Plus, Minus, AlertCircle, Edit2, CheckCircle2, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProductCard = ({ product }) => {
  const {
    cart,
    addToCart,
    updateCartQuantity,
    isAdmin,
    updateProductPrice,
    toggleProductStock,
    setIsAdminOpen
  } = useApp();

  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [newPriceVal, setNewPriceVal] = useState(product.price);
  const [imageError, setImageError] = useState(false);

  const cartItem = cart.find(item => item.id === product.id);
  const isInCart = Boolean(cartItem);

  const handlePriceSave = (e) => {
    e.stopPropagation();
    const success = updateProductPrice(product.id, newPriceVal);
    if (success) {
      setIsEditingPrice(false);
    }
  };

  return (
    <article className={`product-card ${!product.stock ? 'is-out-of-stock' : ''}`}>
      {/* Card Header & Badges */}
      <div className="product-media-wrapper">
        {!imageError ? (
          <img
            src={product.image}
            alt={product.name}
            className="product-image"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="product-image-fallback">
            <span className="fallback-icon">🍾</span>
            <span className="fallback-text">{product.category}</span>
          </div>
        )}

        <div className="card-top-badges">
          <span className="category-tag">{product.category}</span>
          {product.badge && (
            <span className="highlight-tag">{product.badge}</span>
          )}
        </div>

        {/* Stock Status Badge */}
        <div className="card-stock-badge-container">
          {product.stock ? (
            <span className="stock-status-pill in-stock">
              <span className="status-dot green-dot" />
              In Stock
            </span>
          ) : (
            <span className="stock-status-pill out-of-stock">
              <span className="status-dot red-dot" />
              Stock Khatam
            </span>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div className="product-body">
        <div className="product-meta-row">
          <span className="meta-volume">{product.volume || '750ml'}</span>
          {product.alcohol && (
            <span className="meta-abv">{product.alcohol} ABV</span>
          )}
          {product.rating && (
            <span className="meta-rating">★ {product.rating}</span>
          )}
        </div>

        {/* Daru Name */}
        <h3 className="product-title" title={product.name}>
          {product.name}
        </h3>

        <p className="product-description">
          {product.description}
        </p>

        {/* Price & Add to Cart Section (As requested: daru ka name side me price uske pasme add to cart button rahega) */}
        <div className="price-and-action-row">
          {/* Price Container */}
          <div className="price-container">
            <span className="price-label">Price:</span>
            {isEditingPrice && isAdmin ? (
              <div className="quick-price-edit">
                <span className="currency-symbol">₹</span>
                <input
                  type="number"
                  value={newPriceVal}
                  onChange={(e) => setNewPriceVal(e.target.value)}
                  className="quick-price-input"
                  min="0"
                  autoFocus
                />
                <button
                  onClick={handlePriceSave}
                  className="save-price-btn"
                  title="Save New Price"
                >
                  <Check size={14} />
                </button>
                <button
                  onClick={() => setIsEditingPrice(false)}
                  className="cancel-price-btn"
                  title="Cancel"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="price-value-box">
                <span className="currency-symbol">₹</span>
                <span className="price-amount">{product.price}</span>
              </div>
            )}
          </div>

          {/* Add to Cart Button / Quantity Counter */}
          <div className="action-button-container">
            {!product.stock ? (
              <button
                className="add-to-cart-btn disabled-btn"
                disabled
                title="Yeh daru filhal stock me nahi hai"
              >
                <AlertCircle size={16} />
                <span>Out of Stock</span>
              </button>
            ) : isInCart ? (
              <div className="cart-qty-counter">
                <button
                  onClick={() => updateCartQuantity(product.id, -1)}
                  className="qty-btn minus-btn"
                  aria-label="Decrease quantity"
                  title="Ghatayein"
                >
                  <Minus size={14} />
                </button>
                <span className="qty-value">{cartItem.quantity}</span>
                <button
                  onClick={() => updateCartQuantity(product.id, 1)}
                  className="qty-btn plus-btn"
                  aria-label="Increase quantity"
                  title="Badhayein"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => addToCart(product)}
                className="add-to-cart-btn active-btn"
                title="Cart me add karein"
              >
                <ShoppingCart size={16} />
                <span>Add to Cart</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Admin Management Controls on Card (when Admin Mode is enabled) */}
        {isAdmin && (
          <div className="card-admin-strip">
            <span className="admin-strip-title">Admin Quick Controls:</span>
            <div className="admin-strip-actions">
              {/* Quick Stock Toggle */}
              <button
                onClick={() => toggleProductStock(product.id)}
                className={`admin-mini-btn ${product.stock ? 'btn-mark-out' : 'btn-mark-in'}`}
                title="Stock Status Toggle Karein"
              >
                {product.stock ? (
                  <>
                    <XCircle size={13} />
                    <span>Mark Out of Stock</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={13} />
                    <span>Mark In Stock</span>
                  </>
                )}
              </button>

              {/* Quick Price Editor Toggle */}
              <button
                onClick={() => {
                  setNewPriceVal(product.price);
                  setIsEditingPrice(!isEditingPrice);
                }}
                className="admin-mini-btn btn-edit-price"
                title="Update Price"
              >
                <Edit2 size={13} />
                <span>Change Price</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

