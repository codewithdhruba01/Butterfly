import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Wine,
  Layers,
  AlertTriangle,
  CalendarCheck2,
  TrendingUp,
  Clock,
  ArrowRight,
  Boxes,
  CheckCircle2,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { api } from '../services/api';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [recentReservations, setRecentReservations] = useState<any[]>([]);
  const [recentStockLogs, setRecentStockLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getDashboardStats();
      setStats(data.stats);
      setRecentReservations(data.recentReservations || []);
      setRecentStockLogs(data.recentStockLogs || []);
    } catch (err) {
      console.error('Failed to load dashboard statistics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white">
            Operations Overview
          </h1>
          <p className="text-xs sm:text-sm text-monochrome-500 mt-1">
            Real-time status of liquor inventory, excise reservations, and retail metrics.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center space-x-1.5 py-2 px-3.5 rounded-xl border border-monochrome-300 dark:border-monochrome-800 text-xs font-semibold hover:bg-monochrome-100 dark:hover:bg-monochrome-900 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Stats</span>
          </button>

          <Link
            to="/admin/products"
            className="py-2 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-bold hover:opacity-90 transition-opacity"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Products */}
        <div className="p-5 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-850 shadow-subtle">
          <div className="flex items-center justify-between text-monochrome-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Products</span>
            <Wine className="w-4 h-4 text-monochrome-900 dark:text-white" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-monochrome-950 dark:text-white">
            {stats ? stats.totalProducts : '...'}
          </div>
          <p className="text-[11px] text-monochrome-500 mt-1">
            {stats ? `${stats.activeProducts} published & active` : 'Loading...'}
          </p>
        </div>

        {/* Categories */}
        <div className="p-5 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-850 shadow-subtle">
          <div className="flex items-center justify-between text-monochrome-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Categories</span>
            <Layers className="w-4 h-4 text-monochrome-900 dark:text-white" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-monochrome-950 dark:text-white">
            {stats ? stats.totalCategories : '...'}
          </div>
          <p className="text-[11px] text-monochrome-500 mt-1">
            Whisky, Rum, Beer, Vodka & more
          </p>
        </div>

        {/* Pending Reservations */}
        <div className="p-5 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-850 shadow-subtle">
          <div className="flex items-center justify-between text-monochrome-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Orders</span>
            <Clock className="w-4 h-4 text-monochrome-900 dark:text-white" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-monochrome-950 dark:text-white">
            {stats ? stats.pendingReservations : '...'}
          </div>
          <p className="text-[11px] text-monochrome-500 mt-1">
            {stats ? `${stats.approvedReservations} approved for pickup` : 'Loading...'}
          </p>
        </div>

        {/* Out of Stock Sizes */}
        <div className="p-5 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-850 shadow-subtle">
          <div className="flex items-center justify-between text-monochrome-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Stock Alerts</span>
            <AlertTriangle className="w-4 h-4 text-monochrome-900 dark:text-white" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-monochrome-950 dark:text-white">
            {stats ? stats.outOfStockSizes : '...'}
          </div>
          <p className="text-[11px] text-monochrome-500 mt-1">
            {stats ? `${stats.lowStockSizes} low-stock variants` : 'Loading...'}
          </p>
        </div>
      </div>

      {/* Secondary Metric Bar */}
      <div className="p-6 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-850 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-subtle">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 flex items-center justify-center font-bold">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-monochrome-950 dark:text-white">
              Total Active Reservation Value
            </h3>
            <p className="text-xs text-monochrome-500">
              Aggregate bottle value currently reserved for counter collection
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs text-monochrome-400 block font-mono">Gross Total</span>
          <span className="text-3xl font-black font-mono text-monochrome-950 dark:text-white">
            ₹{stats ? stats.totalReserveValue.toLocaleString('en-IN') : '0'}
          </span>
        </div>
      </div>

      {/* Two Column Section: Recent Reservations & Inventory Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Reservations */}
        <div className="p-6 rounded-3xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-850 shadow-subtle space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-monochrome-200 dark:border-monochrome-800">
            <h3 className="text-base font-bold font-display text-monochrome-950 dark:text-white flex items-center space-x-2">
              <CalendarCheck2 className="w-4 h-4" />
              <span>Recent Counter Reservations</span>
            </h3>
            <Link
              to="/admin/reservations"
              className="text-xs font-semibold text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white flex items-center space-x-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentReservations.length === 0 ? (
            <p className="text-xs text-monochrome-400 py-6 text-center">No reservations yet.</p>
          ) : (
            <div className="space-y-3">
              {recentReservations.map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl border border-monochrome-200 dark:border-monochrome-800 bg-monochrome-50/60 dark:bg-monochrome-950/60 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-monochrome-950 dark:text-white block">
                      {r.reservation_code}
                    </span>
                    <span className="text-monochrome-500">
                      {r.customer_name} • {r.customer_phone}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-monochrome-950 dark:text-white block">
                      ₹{r.total_amount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-monochrome-300 dark:border-monochrome-700">
                      {r.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stock Movement Audit Logs */}
        <div className="p-6 rounded-3xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-850 shadow-subtle space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-monochrome-200 dark:border-monochrome-800">
            <h3 className="text-base font-bold font-display text-monochrome-950 dark:text-white flex items-center space-x-2">
              <Boxes className="w-4 h-4" />
              <span>Recent Stock Adjustments</span>
            </h3>
            <Link
              to="/admin/inventory"
              className="text-xs font-semibold text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white flex items-center space-x-1"
            >
              <span>Inventory logs</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentStockLogs.length === 0 ? (
            <p className="text-xs text-monochrome-400 py-6 text-center">No inventory changes logged yet.</p>
          ) : (
            <div className="space-y-3">
              {recentStockLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-xl border border-monochrome-200 dark:border-monochrome-800 bg-monochrome-50/60 dark:bg-monochrome-950/60 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-monochrome-950 dark:text-white block">
                      {log.product_name} ({log.size_label})
                    </span>
                    <span className="text-monochrome-500 text-[11px]">
                      Reason: {log.reason}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`font-mono font-bold ${log.change_amount > 0 ? 'text-monochrome-950 dark:text-white' : 'text-monochrome-500'}`}>
                      {log.change_amount > 0 ? `+${log.change_amount}` : log.change_amount}
                    </span>
                    <span className="text-[10px] text-monochrome-400 block font-mono">
                      Balance: {log.new_stock}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

