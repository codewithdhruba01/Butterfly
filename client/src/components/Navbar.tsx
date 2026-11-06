import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, ShoppingBag, ShieldCheck, Search, Menu, X, Clock, MapPin } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';

export const Navbar: React.FC = () => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { totalItems, setIsCartDrawerOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isCurrent = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-monochrome-200/80 dark:border-monochrome-800/80 transition-colors">
      {/* Top micro-bar for legal & license badge */}
      <div className="bg-monochrome-950 text-monochrome-300 dark:bg-monochrome-900/60 dark:text-monochrome-400 text-[11px] py-1 px-4 sm:px-8 flex justify-between items-center border-b border-monochrome-800/50">
        <div className="flex items-center space-x-3">
          <span className="flex items-center text-monochrome-200">
            <ShieldCheck className="w-3.5 h-3.5 mr-1 text-monochrome-400" />
            Licensed Retail Outlet: WB-EXCISE/RET-COL/2026/0491
          </span>
          <span className="hidden md:inline text-monochrome-500">•</span>
          <span className="hidden md:inline">21+ Strictly Enforced</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="hidden sm:flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            10:00 AM - 10:00 PM
          </span>
          <Link
            to="/admin/login"
            className="hover:text-white transition-colors underline decoration-dotted"
          >
            Admin Portal
          </Link>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left Side: Brand Logo */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-9 h-9 rounded-lg bg-monochrome-950 dark:bg-white flex items-center justify-center text-white dark:text-monochrome-950 font-black text-lg tracking-tighter shadow-sm transition-transform duration-200 group-hover:scale-105">
            D
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white uppercase leading-none">
              Deshi Daru
            </span>
            <span className="text-[10px] tracking-widest text-monochrome-500 dark:text-monochrome-400 font-semibold uppercase mt-0.5">
              Liquor Boutique & Catalogue
            </span>
          </div>
        </Link>

        {/* Center: Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
          <Link
            to="/"
            className={`transition-colors hover:text-monochrome-950 dark:hover:text-white ${
              isCurrent('/') ? 'text-monochrome-950 dark:text-white font-semibold' : 'text-monochrome-600 dark:text-monochrome-400'
            }`}
          >
            Catalogue
          </Link>
          <Link
            to="/track"
            className={`transition-colors hover:text-monochrome-950 dark:hover:text-white ${
              isCurrent('/track') ? 'text-monochrome-950 dark:text-white font-semibold' : 'text-monochrome-600 dark:text-monochrome-400'
            }`}
          >
            Track Reservation
          </Link>
          <Link
            to="/legal"
            className={`transition-colors hover:text-monochrome-950 dark:hover:text-white ${
              isCurrent('/legal') ? 'text-monochrome-950 dark:text-white font-semibold' : 'text-monochrome-600 dark:text-monochrome-400'
            }`}
          >
            Compliance & Licensing
          </Link>
        </nav>

        {/* Right Side: Theme Toggle & Cart Icon */}
        <div className="flex items-center space-x-3">
          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            className="p-2 rounded-full border border-monochrome-200 dark:border-monochrome-800 text-monochrome-700 dark:text-monochrome-300 hover:bg-monochrome-100 dark:hover:bg-monochrome-800 transition-colors"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="w-4 h-4 text-monochrome-100" />
            ) : (
              <Moon className="w-4 h-4 text-monochrome-800" />
            )}
          </button>

          {/* Cart Drawer Trigger Button */}
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(true)}
            aria-label="View shopping cart"
            className="relative flex items-center justify-center p-2 rounded-full border border-monochrome-200 dark:border-monochrome-800 text-monochrome-900 dark:text-white hover:bg-monochrome-100 dark:hover:bg-monochrome-800 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-monochrome-950 dark:bg-white text-white dark:text-monochrome-950 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                {totalItems}
              </span>
            )}
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 md:hidden rounded-lg border border-monochrome-200 dark:border-monochrome-800 text-monochrome-700 dark:text-monochrome-300"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-monochrome-200 dark:border-monochrome-800 bg-white dark:bg-monochrome-950 px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-monochrome-900 dark:text-white hover:bg-monochrome-100 dark:hover:bg-monochrome-900"
          >
            Catalogue
          </Link>
          <Link
            to="/cart"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-monochrome-900 dark:text-white hover:bg-monochrome-100 dark:hover:bg-monochrome-900 flex justify-between items-center"
          >
            <span>My Reservation Cart</span>
            {totalItems > 0 && (
              <span className="bg-monochrome-950 dark:bg-white text-white dark:text-monochrome-950 text-xs px-2 py-0.5 rounded-full font-bold">
                {totalItems} items
              </span>
            )}
          </Link>
          <Link
            to="/track"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-monochrome-900 dark:text-white hover:bg-monochrome-100 dark:hover:bg-monochrome-900"
          >
            Track Pickup Reservation
          </Link>
          <Link
            to="/legal"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-monochrome-900 dark:text-white hover:bg-monochrome-100 dark:hover:bg-monochrome-900"
          >
            Excise Licensing & Rules
          </Link>
          <Link
            to="/admin/login"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-monochrome-600 dark:text-monochrome-400 hover:bg-monochrome-100 dark:hover:bg-monochrome-900"
          >
            Admin Sign In
          </Link>
        </div>
      )}
    </header>
  );
};

