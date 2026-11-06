import React from 'react';
import { Sun, Moon, ShoppingBag, ShieldCheck, Flame, Wine } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar = () => {
  const {
    theme,
    toggleTheme,
    cartCount,
    cartSubtotal,
    setIsCartOpen,
    isAdmin,
    setIsAdminOpen,
    setIsAdminAuthOpen
  } = useApp();

  const handleAdminClick = () => {
    if (isAdmin) {
      setIsAdminOpen(true);
    } else {
      setIsAdminAuthOpen(true);
    }
  };

  return (
    <header className="navbar-container">
      <div className="navbar-content">
        {/* Left Side: Logo */}
        <div className="navbar-logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="logo-badge">
            <Wine className="logo-icon" />
            <span className="logo-flame">
              <Flame size={14} />
            </span>
          </div>
          <div className="logo-text">
            <div className="brand-title">
              DESHI <span className="highlight-text">DARU</span>
            </div>
            <div className="brand-tagline">
              Wine & Liquor Booking System
            </div>
          </div>
        </div>

        {/* Right Side: Admin Button, Dark/Light Mode Icon, Cart Icon */}
        <div className="navbar-actions">
          {/* Admin Dashboard Trigger */}
          <button
            className={`action-btn admin-toggle-btn ${isAdmin ? 'admin-active' : ''}`}
            onClick={handleAdminClick}
            title={isAdmin ? "Open Admin Dashboard" : "Admin Login"}
            aria-label="Admin Dashboard"
          >
            <ShieldCheck size={18} />
            <span className="admin-btn-label">
              {isAdmin ? "Admin Panel" : "Admin Login"}
            </span>
            {isAdmin && <span className="online-dot" />}
          </button>

          {/* Dark / Light Mode Toggle Icon (As requested: akside logo or ak side dark or light mode icon rahega) */}
          <button
            className="action-btn theme-toggle-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle Dark and Light Mode"
          >
            {theme === 'dark' ? (
              <Sun className="theme-icon sun-icon" size={20} />
            ) : (
              <Moon className="theme-icon moon-icon" size={20} />
            )}
            <span className="theme-toggle-sr">
              {theme === 'dark' ? "Light" : "Dark"}
            </span>
          </button>

          {/* Cart / Booking Drawer Trigger */}
          <button
            className="action-btn cart-toggle-btn"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open Cart"
            title="View Cart & Book Now"
          >
            <div className="cart-icon-wrapper">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="cart-badge">{cartCount}</span>
              )}
            </div>
            {cartCount > 0 && (
              <span className="cart-subtotal-chip">
                ₹{cartSubtotal}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

