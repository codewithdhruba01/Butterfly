import React from 'react';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { CategoryFilter } from './components/CategoryFilter';
import { ProductList } from './components/ProductList';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminAuthModal } from './components/AdminAuthModal';
import { Toast } from './components/Toast';
import './index.css';

export function AppContent() {
  return (
    <div className="app-layout">
      {/* 1. Header / Navbar with Logo & Light/Dark mode */}
      <Navbar />

      <main className="main-content">
        {/* 2. Hero Branding & Responsible Drinking Notice */}
        <HeroBanner />

        {/* 3. Category Filter Options & Search */}
        <CategoryFilter />

        {/* 4. Liquor Products Catalog with Price & Add to Cart */}
        <ProductList />
      </main>

      {/* 5. Footer */}
      <Footer />

      {/* 6. Modals & Drawers */}
      <CartDrawer />
      <AdminDashboard />
      <AdminAuthModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
