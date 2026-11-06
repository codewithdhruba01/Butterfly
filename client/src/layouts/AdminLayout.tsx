import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Wine,
  Layers,
  Boxes,
  CalendarCheck2,
  Settings,
  LogOut,
  ExternalLink,
  Sun,
  Moon,
  Menu,
  X,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const AdminLayout: React.FC = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-monochrome-50 dark:bg-monochrome-950">
        <div className="w-8 h-8 border-2 border-monochrome-950 dark:border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard },
    { label: 'Products', path: '/admin/products', icon: Wine },
    { label: 'Categories', path: '/admin/categories', icon: Layers },
    { label: 'Inventory & Logs', path: '/admin/inventory', icon: Boxes },
    { label: 'Reservations', path: '/admin/reservations', icon: CalendarCheck2 },
    { label: 'Store Settings', path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-monochrome-50 dark:bg-black text-monochrome-900 dark:text-monochrome-100 flex flex-col md:flex-row transition-colors">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-monochrome-200 dark:border-monochrome-800 bg-white dark:bg-monochrome-950">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-monochrome-950 dark:bg-white text-white dark:text-monochrome-950 font-black flex items-center justify-center text-sm">
            D
          </div>
          <span className="font-bold text-sm font-display tracking-tight text-monochrome-950 dark:text-white uppercase">
            Deshi Daru Admin
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-monochrome-200 dark:border-monochrome-800"
          >
            {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-2 rounded-lg border border-monochrome-200 dark:border-monochrome-800"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileSidebarOpen ? 'block' : 'hidden'
        } md:block w-full md:w-64 bg-white dark:bg-monochrome-950 border-r border-monochrome-200 dark:border-monochrome-850 p-5 flex flex-col justify-between flex-shrink-0 z-30`}
      >
        <div>
          {/* Brand Header */}
          <div className="hidden md:flex items-center space-x-3 mb-8 px-2">
            <div className="w-9 h-9 rounded-xl bg-monochrome-950 dark:bg-white text-white dark:text-monochrome-950 font-black flex items-center justify-center text-base shadow-sm">
              D
            </div>
            <div>
              <h2 className="text-sm font-extrabold font-display tracking-tight text-monochrome-950 dark:text-white uppercase leading-none">
                Deshi Daru
              </h2>
              <span className="text-[10px] text-monochrome-400 font-mono">Operations Portal</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 shadow-sm'
                      : 'text-monochrome-600 dark:text-monochrome-400 hover:bg-monochrome-100 dark:hover:bg-monochrome-900 hover:text-monochrome-950 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-6 border-t border-monochrome-200 dark:border-monochrome-850 space-y-3">
          {/* Public Store Link */}
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-monochrome-600 dark:text-monochrome-400 hover:bg-monochrome-100 dark:hover:bg-monochrome-900 transition-colors"
          >
            <span className="flex items-center space-x-2">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Customer Store</span>
            </span>
          </Link>

          {/* User info & Logout */}
          <div className="p-3 rounded-xl bg-monochrome-50 dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <p className="text-xs font-bold text-monochrome-950 dark:text-white truncate">
                {user?.username || 'Admin'}
              </p>
              <span className="text-[10px] font-mono uppercase text-monochrome-500">
                {user?.role || 'Superadmin'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white hover:bg-monochrome-200 dark:hover:bg-monochrome-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Desktop Top Bar */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-monochrome-200 dark:border-monochrome-850 bg-white/70 dark:bg-monochrome-950/70 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center space-x-3 text-xs text-monochrome-500">
            <ShieldCheck className="w-4 h-4 text-monochrome-900 dark:text-white" />
            <span>Excise License: <strong>WB-EXCISE/RET-COL/2026/0491</strong></span>
            <span>•</span>
            <span className="text-monochrome-800 dark:text-monochrome-200 font-semibold">Store Counter: Open</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-monochrome-200 dark:border-monochrome-800 text-monochrome-700 dark:text-monochrome-300 hover:bg-monochrome-100 dark:hover:bg-monochrome-900 transition-colors"
            >
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

