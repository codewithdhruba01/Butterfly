import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ShieldCheck, Clock, MapPin, CheckCircle2, AlertCircle, Calendar, ArrowLeft } from 'lucide-react';
import { api } from '../services/api';
import { Reservation } from '../types';

export const TrackReservationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [inputCode, setInputCode] = useState(initialCode);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchReservation = async (codeToSearch: string) => {
    if (!codeToSearch.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.trackReservation(codeToSearch.trim());
      setReservation(res.reservation);
    } catch (err: any) {
      setErrorMsg(err.message || 'No reservation found matching this code or phone number.');
      setReservation(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      fetchReservation(initialCode);
    }
  }, [initialCode]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReservation(inputCode);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 shadow-sm">
            Ready for Counter Pickup
          </span>
        );
      case 'Completed':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold border border-monochrome-400 dark:border-monochrome-600 bg-monochrome-100 dark:bg-monochrome-800 text-monochrome-900 dark:text-white">
            Completed & Verified
          </span>
        );
      case 'Rejected':
      case 'Cancelled':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold border border-monochrome-400 text-monochrome-500">
            {status}
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-monochrome-200 dark:bg-monochrome-800 text-monochrome-800 dark:text-monochrome-200 animate-pulse">
            Pending Counter Verification
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen py-10 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Catalogue</span>
          </Link>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white mb-2">
            Track Your Reservation
          </h1>
          <p className="text-xs sm:text-sm text-monochrome-500 max-w-md mx-auto">
            Enter your reservation code (e.g. DD-2026-XXXXX) or registered mobile number to view holding status.
          </p>
        </div>

        {/* Search Input Box */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2 p-1.5 rounded-2xl bg-white dark:bg-monochrome-900 border border-monochrome-300 dark:border-monochrome-800 shadow-subtle max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-monochrome-400" />
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="Enter Reservation ID or Phone..."
                className="w-full pl-10 pr-3 py-2.5 bg-transparent text-xs sm:text-sm text-monochrome-950 dark:text-white placeholder:text-monochrome-400 focus:outline-none font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="py-2.5 px-6 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-sm"
            >
              {loading ? 'Searching...' : 'Track'}
            </button>
          </div>
        </form>

        {/* Error Notification */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-monochrome-100 dark:bg-monochrome-900 border border-monochrome-300 dark:border-monochrome-800 text-xs text-monochrome-800 dark:text-monochrome-200 flex items-center space-x-2.5 mb-8 max-w-lg mx-auto">
            <AlertCircle className="w-4 h-4 text-monochrome-600 dark:text-monochrome-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Reservation Card Details */}
        {reservation && (
          <div className="bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 rounded-3xl p-6 sm:p-8 shadow-premium dark:shadow-premium-dark space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-monochrome-200 dark:border-monochrome-800">
              <div>
                <span className="text-[11px] font-mono text-monochrome-500 uppercase tracking-wider block">
                  Reservation Code
                </span>
                <h2 className="text-2xl font-black font-mono tracking-tight text-monochrome-950 dark:text-white">
                  {reservation.reservation_code}
                </h2>
              </div>
              <div>{getStatusBadge(reservation.status)}</div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-monochrome-50 dark:bg-monochrome-950 border border-monochrome-200 dark:border-monochrome-850 space-y-1">
                <span className="text-monochrome-400 font-medium">Customer Information</span>
                <p className="font-bold text-sm text-monochrome-950 dark:text-white">{reservation.customer_name}</p>
                <p className="text-monochrome-600 dark:text-monochrome-400">{reservation.customer_phone}</p>
                <p className="text-monochrome-600 dark:text-monochrome-400">{reservation.customer_email}</p>
                <p className="text-[11px] text-monochrome-500 pt-1 font-mono">
                  ID to present: {reservation.id_type} (Ending ****{reservation.id_number_last4})
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-monochrome-50 dark:bg-monochrome-950 border border-monochrome-200 dark:border-monochrome-850 space-y-1">
                <span className="text-monochrome-400 font-medium">Counter Collection Details</span>
                <div className="flex items-center space-x-1.5 text-monochrome-900 dark:text-white font-semibold">
                  <Clock className="w-3.5 h-3.5 text-monochrome-500" />
                  <span>{reservation.preferred_pickup_time}</span>
                </div>
                <div className="flex items-start space-x-1.5 text-monochrome-600 dark:text-monochrome-400 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-monochrome-500 flex-shrink-0 mt-0.5" />
                  <span>14/B Park Circus Boulevard, Kolkata, West Bengal 700017</span>
                </div>
              </div>
            </div>

            {/* Reserved Items Table */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-monochrome-500 mb-3">
                Reserved Liquor Inventory
              </h3>
              <div className="border border-monochrome-200 dark:border-monochrome-800 rounded-2xl overflow-hidden divide-y divide-monochrome-200 dark:divide-monochrome-800">
                {reservation.items?.map((it) => (
                  <div key={it.id} className="p-3.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-monochrome-950 dark:text-white">{it.product_name}</p>
                      <p className="text-[11px] text-monochrome-500">{it.size_label} • Quantity: {it.quantity}</p>
                    </div>
                    <div className="font-mono font-bold text-monochrome-950 dark:text-white">
                      ₹{(it.unit_price * it.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total Due */}
            <div className="flex justify-between items-center pt-4 border-t border-monochrome-200 dark:border-monochrome-800">
              <span className="text-sm font-bold text-monochrome-950 dark:text-white">Total Amount Due at Counter</span>
              <span className="text-2xl font-black font-mono text-monochrome-950 dark:text-white">
                ₹{reservation.total_amount.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Statutory Compliance Footer Box */}
            <div className="p-4 rounded-2xl bg-monochrome-100 dark:bg-monochrome-950 border border-monochrome-200 dark:border-monochrome-800 text-[11px] text-monochrome-600 dark:text-monochrome-400 space-y-1">
              <p className="font-bold text-monochrome-950 dark:text-white flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-monochrome-950 dark:text-white" />
                <span>Excise Compliance Instructions:</span>
              </p>
              <p>• Bring your original Government Photo ID matching the name entered above.</p>
              <p>• Minimum drinking age in this jurisdiction is strictly enforced (21+).</p>
              <p>• Held bottles expire 6 hours after your scheduled pickup slot.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

