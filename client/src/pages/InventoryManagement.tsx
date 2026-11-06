import React, { useState, useEffect } from 'react';
import { Boxes, History, Plus, Minus, AlertTriangle, CheckCircle2, Search, SlidersHorizontal, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { InventoryOverviewItem, InventoryLogItem } from '../types';

export const InventoryManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'status' | 'logs'>('status');
  const [items, setItems] = useState<InventoryOverviewItem[]>([]);
  const [logs, setLogs] = useState<InventoryLogItem[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAlert, setFilterAlert] = useState<'all' | 'low' | 'out'>('all');

  // Adjustment Modal
  const [adjustingItem, setAdjustingItem] = useState<InventoryOverviewItem | null>(null);
  const [newStock, setNewStock] = useState<number>(0);
  const [reason, setReason] = useState('Stock delivery from licensed distributor');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invRes, logsRes] = await Promise.all([
        api.getInventory(),
        api.getInventoryLogs(60)
      ]);
      setItems(invRes.items);
      setStats(invRes.stats);
      setLogs(logsRes.logs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAdjustModal = (item: InventoryOverviewItem) => {
    setAdjustingItem(item);
    setNewStock(item.stock_quantity);
    setReason('Stock delivery from licensed distributor');
  };

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem) return;

    setIsSubmitting(true);
    try {
      await api.updateStock(adjustingItem.size_id, {
        new_stock: newStock,
        reason: reason || 'Manual stock update'
      });
      setAdjustingItem(null);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update stock quantity.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch = !searchTerm || item.product_name.toLowerCase().includes(searchTerm.toLowerCase()) || item.product_brand.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterAlert === 'low') return matchesSearch && item.is_low_stock === 1;
    if (filterAlert === 'out') return matchesSearch && item.is_out_of_stock === 1;
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white">
            Inventory & Excise Audit
          </h1>
          <p className="text-xs sm:text-sm text-monochrome-500 mt-1">
            Real-time bottle counts, automatic reservation deductions, and timestamped audit logs.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center space-x-2 py-2 px-3.5 rounded-xl border border-monochrome-300 dark:border-monochrome-800 text-xs font-semibold hover:bg-monochrome-100 dark:hover:bg-monochrome-900 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Stock</span>
        </button>
      </div>

      {/* KPI Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800">
            <span className="text-[11px] text-monochrome-400 block font-semibold uppercase">Total Physical Units</span>
            <span className="text-2xl font-black font-mono text-monochrome-950 dark:text-white">{stats.totalUnits}</span>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800">
            <span className="text-[11px] text-monochrome-400 block font-semibold uppercase">Active Bottle Variants</span>
            <span className="text-2xl font-black font-mono text-monochrome-950 dark:text-white">{stats.totalSizes}</span>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800">
            <span className="text-[11px] text-monochrome-400 block font-semibold uppercase">Low Stock (≤10)</span>
            <span className="text-2xl font-black font-mono text-monochrome-950 dark:text-white">{stats.lowStockCount}</span>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800">
            <span className="text-[11px] text-monochrome-400 block font-semibold uppercase">Out of Stock</span>
            <span className="text-2xl font-black font-mono text-monochrome-950 dark:text-white">{stats.outOfStockCount}</span>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-monochrome-200 dark:border-monochrome-800">
        <button
          type="button"
          onClick={() => setActiveTab('status')}
          className={`py-3 px-5 text-xs font-bold border-b-2 flex items-center space-x-2 transition-colors ${
            activeTab === 'status'
              ? 'border-monochrome-950 text-monochrome-950 dark:border-white dark:text-white'
              : 'border-transparent text-monochrome-400 hover:text-monochrome-900 dark:hover:text-white'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>Live Stock Levels</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('logs')}
          className={`py-3 px-5 text-xs font-bold border-b-2 flex items-center space-x-2 transition-colors ${
            activeTab === 'logs'
              ? 'border-monochrome-950 text-monochrome-950 dark:border-white dark:text-white'
              : 'border-transparent text-monochrome-400 hover:text-monochrome-900 dark:hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Audit Change History ({logs.length})</span>
        </button>
      </div>

      {activeTab === 'status' ? (
        <>
          {/* Filter Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-subtle">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-monochrome-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search spirit or brand..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-xs text-monochrome-950 dark:text-white focus:outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setFilterAlert('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  filterAlert === 'all'
                    ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950'
                    : 'border-monochrome-300 dark:border-monochrome-700 text-monochrome-500'
                }`}
              >
                All Variants
              </button>
              <button
                type="button"
                onClick={() => setFilterAlert('low')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  filterAlert === 'low'
                    ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950'
                    : 'border-monochrome-300 dark:border-monochrome-700 text-monochrome-500'
                }`}
              >
                Low Stock
              </button>
              <button
                type="button"
                onClick={() => setFilterAlert('out')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  filterAlert === 'out'
                    ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950'
                    : 'border-monochrome-300 dark:border-monochrome-700 text-monochrome-500'
                }`}
              >
                Out of Stock
              </button>
            </div>
          </div>

          {/* Stock Table */}
          <div className="rounded-2xl border border-monochrome-200 dark:border-monochrome-800 bg-white dark:bg-monochrome-900 overflow-hidden shadow-subtle">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-monochrome-50 dark:bg-monochrome-950 border-b border-monochrome-200 dark:border-monochrome-800 text-[11px] font-bold uppercase tracking-wider text-monochrome-500">
                  <tr>
                    <th className="py-3 px-4">Spirit & Brand</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Bottle Size</th>
                    <th className="py-3 px-4">SKU Code</th>
                    <th className="py-3 px-4">Retail Price</th>
                    <th className="py-3 px-4">Current Stock</th>
                    <th className="py-3 px-4 text-right">Adjustment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-monochrome-200 dark:divide-monochrome-800">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-monochrome-400">
                        Loading inventory status...
                      </td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-monochrome-400">
                        No products match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => (
                      <tr key={item.size_id} className="hover:bg-monochrome-50/50 dark:hover:bg-monochrome-950/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-monochrome-950 dark:text-white">{item.product_name}</p>
                          <p className="text-[11px] text-monochrome-500">{item.product_brand}</p>
                        </td>

                        <td className="py-3.5 px-4 text-monochrome-600 dark:text-monochrome-400">
                          {item.category_name}
                        </td>

                        <td className="py-3.5 px-4 font-medium">
                          {item.size_label}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-[11px] text-monochrome-500">
                          {item.sku || `SKU-${item.size_id}`}
                        </td>

                        <td className="py-3.5 px-4 font-mono font-bold text-monochrome-950 dark:text-white">
                          ₹{item.price.toLocaleString('en-IN')}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-black text-sm text-monochrome-950 dark:text-white">
                              {item.stock_quantity}
                            </span>
                            {item.is_out_of_stock === 1 ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-monochrome-300 dark:border-monochrome-700 text-monochrome-400">
                                Out of Stock
                              </span>
                            ) : item.is_low_stock === 1 ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-monochrome-400 dark:border-monochrome-600 text-monochrome-800 dark:text-monochrome-200">
                                Low Stock
                              </span>
                            ) : null}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openAdjustModal(item)}
                            className="py-1 px-3 rounded-lg border border-monochrome-300 dark:border-monochrome-700 text-xs font-semibold hover:bg-monochrome-950 hover:text-white dark:hover:bg-white dark:hover:text-monochrome-950 transition-colors"
                          >
                            Update Stock
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Inventory Audit History Tab */
        <div className="rounded-2xl border border-monochrome-200 dark:border-monochrome-800 bg-white dark:bg-monochrome-900 overflow-hidden shadow-subtle">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-monochrome-50 dark:bg-monochrome-950 border-b border-monochrome-200 dark:border-monochrome-800 text-[11px] font-bold uppercase tracking-wider text-monochrome-500">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Spirit & Variant</th>
                  <th className="py-3 px-4">Previous Stock</th>
                  <th className="py-3 px-4">Movement (+ / -)</th>
                  <th className="py-3 px-4">New Balance</th>
                  <th className="py-3 px-4">Logged By</th>
                  <th className="py-3 px-4">Audit Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-monochrome-200 dark:divide-monochrome-800">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-monochrome-400">
                      No stock changes logged.
                    </td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr key={l.id} className="hover:bg-monochrome-50/50 dark:hover:bg-monochrome-950/40">
                      <td className="py-3 px-4 font-mono text-[11px] text-monochrome-500">
                        {new Date(l.created_at).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-monochrome-950 dark:text-white block">{l.product_name}</span>
                        <span className="text-[11px] text-monochrome-500">{l.size_label}</span>
                      </td>

                      <td className="py-3 px-4 font-mono text-monochrome-500">
                        {l.previous_stock}
                      </td>

                      <td className="py-3 px-4 font-mono font-bold">
                        <span className={l.change_amount > 0 ? 'text-monochrome-950 dark:text-white' : 'text-monochrome-500'}>
                          {l.change_amount > 0 ? `+${l.change_amount}` : l.change_amount}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-monochrome-950 dark:text-white">
                        {l.new_stock}
                      </td>

                      <td className="py-3 px-4 text-monochrome-600 dark:text-monochrome-400 font-medium">
                        {l.admin_name}
                      </td>

                      <td className="py-3 px-4 text-monochrome-600 dark:text-monochrome-400 italic">
                        {l.reason}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Adjust Modal */}
      {adjustingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-monochrome-950 border border-monochrome-200 dark:border-monochrome-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold font-display text-monochrome-950 dark:text-white mb-1">
              Adjust Inventory Count
            </h3>
            <p className="text-xs text-monochrome-500 mb-5">
              {adjustingItem.product_name} • {adjustingItem.size_label}
            </p>

            <form onSubmit={handleSaveStock} className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-monochrome-50 dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 flex justify-between items-center">
                <span className="text-monochrome-500">Current Registered Count:</span>
                <span className="font-mono font-bold text-base text-monochrome-950 dark:text-white">
                  {adjustingItem.stock_quantity} units
                </span>
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                  New Exact Stock Quantity *
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="0"
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(parseInt(e.target.value) || 0)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white font-mono text-base font-bold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setNewStock(0)}
                    className="py-2.5 px-3 rounded-xl border border-monochrome-300 dark:border-monochrome-700 text-xs text-monochrome-600 dark:text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white"
                  >
                    Set Out of Stock
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1">
                  Audit Reason / Note *
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white focus:outline-none mb-2"
                >
                  <option value="Stock delivery from licensed distributor">Stock delivery from licensed distributor</option>
                  <option value="Physical retail audit recount adjustment">Physical retail audit recount adjustment</option>
                  <option value="Counter breakage / damaged sealed bottle">Counter breakage / damaged sealed bottle</option>
                  <option value="Excise sample verification withdrawal">Excise sample verification withdrawal</option>
                  <option value="Direct in-store counter clearance">Direct in-store counter clearance</option>
                </select>
                <input
                  type="text"
                  placeholder="Or enter custom reason..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-950 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-monochrome-200 dark:border-monochrome-800">
                <button
                  type="button"
                  onClick={() => setAdjustingItem(null)}
                  className="py-2.5 px-4 rounded-xl border border-monochrome-300 dark:border-monochrome-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2.5 px-6 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 font-bold hover:opacity-90"
                >
                  {isSubmitting ? 'Updating...' : 'Commit Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

