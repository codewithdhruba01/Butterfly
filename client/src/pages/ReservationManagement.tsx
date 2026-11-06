import React, { useState, useEffect } from 'react';
import {
  CalendarCheck2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Printer,
  Eye,
  AlertTriangle,
  RefreshCw,
  X,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { api } from '../services/api';
import { Reservation, ReservationStatus } from '../types';

export const ReservationManagement: React.FC = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [activeReservation, setActiveReservation] = useState<Reservation | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const loadReservations = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminReservations({
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        search: searchTerm.trim() || undefined
      });
      setReservations(res.reservations);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, [selectedStatus, searchTerm]);

  const handleUpdateStatus = async (id: number, status: ReservationStatus, notes?: string) => {
    setActionLoading(true);
    try {
      await api.updateReservationStatus(id, { status, notes });
      if (activeReservation && activeReservation.id === id) {
        setActiveReservation(prev => prev ? { ...prev, status } : null);
      }
      loadReservations();
    } catch (err: any) {
      alert(err.message || 'Failed to update reservation status.');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: ReservationStatus) => {
    switch (status) {
      case 'Approved':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950">Approved / Ready</span>;
      case 'Completed':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-monochrome-400 dark:border-monochrome-600 bg-monochrome-100 dark:bg-monochrome-850 text-monochrome-900 dark:text-white">Completed & Verified</span>;
      case 'Pending':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-monochrome-200 dark:bg-monochrome-800 text-monochrome-800 dark:text-monochrome-200 animate-pulse">Pending Check</span>;
      case 'Rejected':
      case 'Cancelled':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-monochrome-300 dark:border-monochrome-700 text-monochrome-400">{status}</span>;
      default:
        return <span>{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white">
            Counter Reservations Management
          </h1>
          <p className="text-xs sm:text-sm text-monochrome-500 mt-1">
            Review customer reservations, verify age & Government ID at counter, and mark as completed.
          </p>
        </div>

        <button
          type="button"
          onClick={loadReservations}
          className="inline-flex items-center space-x-2 py-2 px-3.5 rounded-xl border border-monochrome-300 dark:border-monochrome-800 text-xs font-semibold hover:bg-monochrome-100 dark:hover:bg-monochrome-900 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-subtle">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-monochrome-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by code, customer or phone..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-xs text-monochrome-950 dark:text-white focus:outline-none"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-1">
          {['all', 'Pending', 'Approved', 'Completed', 'Rejected'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatus(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all border ${
                selectedStatus === status
                  ? 'bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 border-monochrome-950 dark:border-white shadow-sm'
                  : 'border-monochrome-200 dark:border-monochrome-800 text-monochrome-600 dark:text-monochrome-400 hover:border-monochrome-400'
              }`}
            >
              {status === 'all' ? 'All Orders' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Reservations Table */}
      <div className="rounded-2xl border border-monochrome-200 dark:border-monochrome-800 bg-white dark:bg-monochrome-900 overflow-hidden shadow-subtle">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-monochrome-50 dark:bg-monochrome-950 border-b border-monochrome-200 dark:border-monochrome-800 text-[11px] font-bold uppercase tracking-wider text-monochrome-500">
              <tr>
                <th className="py-3 px-4">Reservation Code</th>
                <th className="py-3 px-4">Customer Name & Phone</th>
                <th className="py-3 px-4">ID to Verify</th>
                <th className="py-3 px-4">Pickup Window</th>
                <th className="py-3 px-4">Reserved Items</th>
                <th className="py-3 px-4">Amount Due</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-monochrome-200 dark:divide-monochrome-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-monochrome-400">
                    Loading reservation requests...
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-monochrome-400">
                    No reservations found matching criteria.
                  </td>
                </tr>
              ) : (
                reservations.map((r) => (
                  <tr key={r.id} className="hover:bg-monochrome-50/50 dark:hover:bg-monochrome-950/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-monochrome-950 dark:text-white">
                      {r.reservation_code}
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-monochrome-950 dark:text-white">{r.customer_name}</p>
                      <p className="text-[11px] text-monochrome-500">{r.customer_phone}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-mono text-[11px] text-monochrome-700 dark:text-monochrome-300">
                        {r.id_type} (****{r.id_number_last4})
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-monochrome-600 dark:text-monochrome-400 font-medium">
                      {r.preferred_pickup_time}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-[11px] max-w-xs space-y-0.5">
                        {r.items?.map((it, i) => (
                          <div key={i} className="truncate">
                            • {it.product_name} ({it.size_label}) x{it.quantity}
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-monochrome-950 dark:text-white text-sm">
                      ₹{r.total_amount.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3.5 px-4">
                      {getStatusBadge(r.status)}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setActiveReservation(r)}
                        className="p-1.5 rounded-lg border border-monochrome-200 dark:border-monochrome-800 text-monochrome-600 dark:text-monochrome-300 hover:text-monochrome-950 dark:hover:text-white"
                        title="View Full Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {r.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(r.id, 'Approved')}
                          className="px-2 py-1 rounded-lg bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-[10px] font-bold hover:opacity-90"
                        >
                          Approve
                        </button>
                      )}

                      {r.status === 'Approved' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(r.id, 'Completed')}
                          className="px-2 py-1 rounded-lg border border-monochrome-950 dark:border-white text-monochrome-950 dark:text-white text-[10px] font-bold hover:bg-monochrome-950 hover:text-white dark:hover:bg-white dark:hover:text-monochrome-950"
                        >
                          Verify & Release
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reservation Details & Inspection Modal */}
      {activeReservation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-monochrome-950 border border-monochrome-200 dark:border-monochrome-800 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-monochrome-200 dark:border-monochrome-800 mb-6">
              <div>
                <span className="text-[11px] font-mono text-monochrome-500 uppercase block">Reservation Ticket</span>
                <h2 className="text-2xl font-black font-mono text-monochrome-950 dark:text-white">
                  {activeReservation.reservation_code}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveReservation(null)}
                className="p-1.5 rounded-lg text-monochrome-400 hover:text-monochrome-950 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & ID verification card */}
            <div className="p-4 rounded-2xl bg-monochrome-50 dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 text-xs space-y-2 mb-6">
              <div className="flex items-center space-x-2 font-bold text-sm text-monochrome-950 dark:text-white">
                <UserCheck className="w-4 h-4 text-monochrome-900 dark:text-white" />
                <span>Customer Counter Profile</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-monochrome-600 dark:text-monochrome-400">
                <p><strong>Name:</strong> {activeReservation.customer_name}</p>
                <p><strong>Phone:</strong> {activeReservation.customer_phone}</p>
                <p><strong>Email:</strong> {activeReservation.customer_email}</p>
                <p><strong>Pickup Slot:</strong> {activeReservation.preferred_pickup_time}</p>
                <p className="col-span-2 text-monochrome-950 dark:text-white font-semibold pt-1">
                  Required ID: {activeReservation.id_type} (Last 4 digits: ****{activeReservation.id_number_last4})
                </p>
              </div>
            </div>

            {/* Items Breakdown */}
            <div className="space-y-3 mb-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-monochrome-500">
                Reserved Spirits
              </h3>
              <div className="divide-y divide-monochrome-200 dark:divide-monochrome-800 border border-monochrome-200 dark:border-monochrome-800 rounded-2xl overflow-hidden">
                {activeReservation.items?.map((it) => (
                  <div key={it.id} className="p-3.5 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-monochrome-950 dark:text-white">{it.product_name}</p>
                      <p className="text-[11px] text-monochrome-500">{it.size_label} • Qty: {it.quantity}</p>
                    </div>
                    <div className="font-mono font-bold text-monochrome-950 dark:text-white">
                      ₹{(it.unit_price * it.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-2 px-1 text-sm font-bold text-monochrome-950 dark:text-white">
                <span>Total Amount Due at Counter:</span>
                <span className="text-xl font-mono">₹{activeReservation.total_amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Current Status & Action Buttons */}
            <div className="p-4 rounded-2xl bg-monochrome-100/70 dark:bg-monochrome-900/50 border border-monochrome-200 dark:border-monochrome-800 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-monochrome-500">Current Status:</span>
                <div>{getStatusBadge(activeReservation.status)}</div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-monochrome-200 dark:border-monochrome-800">
                {activeReservation.status !== 'Approved' && (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleUpdateStatus(activeReservation.id, 'Approved')}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-bold hover:opacity-90"
                  >
                    Approve Reservation
                  </button>
                )}

                {activeReservation.status !== 'Completed' && (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleUpdateStatus(activeReservation.id, 'Completed')}
                    className="flex-1 py-2.5 px-3 rounded-xl border border-monochrome-950 dark:border-white text-monochrome-950 dark:text-white text-xs font-bold hover:bg-monochrome-950 hover:text-white dark:hover:bg-white dark:hover:text-monochrome-950"
                  >
                    Complete (Counter ID Verified)
                  </button>
                )}

                {activeReservation.status !== 'Rejected' && (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleUpdateStatus(activeReservation.id, 'Rejected', 'Customer cancelled or did not arrive')}
                    className="py-2.5 px-4 rounded-xl border border-monochrome-300 dark:border-monochrome-700 text-xs font-medium text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white"
                  >
                    Reject & Restock
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="py-2.5 px-3 rounded-xl border border-monochrome-300 dark:border-monochrome-700 text-xs font-semibold flex items-center space-x-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Counter Slip</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

