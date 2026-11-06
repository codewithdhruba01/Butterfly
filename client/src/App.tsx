import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';

// Customer Layout & Pages
import { CustomerLayout } from './layouts/CustomerLayout';
import { HomePage } from './pages/HomePage';
import { CartPage } from './pages/CartPage';
import { TrackReservationPage } from './pages/TrackReservationPage';
import { LegalPage } from './pages/LegalPage';

// Admin Layout & Pages
import { AdminLayout } from './layouts/AdminLayout';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProductsManagement } from './pages/ProductsManagement';
import { CategoryManagement } from './pages/CategoryManagement';
import { InventoryManagement } from './pages/InventoryManagement';
import { ReservationManagement } from './pages/ReservationManagement';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Customer Facing Web Store */}
              <Route path="/" element={<CustomerLayout />}>
                <Route index element={<HomePage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="track" element={<TrackReservationPage />} />
                <Route path="legal" element={<LegalPage />} />
              </Route>

              {/* Admin Authentication */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected Admin Dashboard */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="products" element={<ProductsManagement />} />
                <Route path="categories" element={<CategoryManagement />} />
                <Route path="inventory" element={<InventoryManagement />} />
                <Route path="reservations" element={<ReservationManagement />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </CartProvider>
    </ThemeProvider>
  );
}

export default App;
