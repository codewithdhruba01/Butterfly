import React, { useRef, useState, useEffect } from 'react';
import { X, ShieldCheck, CheckCircle2, AlertTriangle, Calendar, Clock, MapPin, FileText, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { Link } from 'react-router-dom';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({ isOpen, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { cart, subtotal, totalItems, clearCart, maxBottlesAllowed } = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pincode, setPincode] = useState('700017');
  const [idType, setIdType] = useState('Aadhaar');
  const [idNumberLast4, setIdNumberLast4] = useState('');
  const [pickupSlot, setPickupSlot] = useState('Today (6:00 PM - 8:00 PM)');
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedReservation, setConfirmedReservation] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg('Please enter your full name, phone number, and email.');
      return;
    }

    if (!agreeTerms) {
      setErrorMsg('You must certify that you are 21+ and agree to physical age verification at the counter.');
      return;
    }

    if (totalItems > maxBottlesAllowed) {
      setErrorMsg(`Cannot exceed ${maxBottlesAllowed} bottles per reservation under excise rules.`);
      return;
    }

    setLoading(true);

    try {
      const itemsPayload = cart.map(i => ({
        productId: i.productId,
        sizeId: i.sizeId,
        quantity: i.quantity
      }));

      const response = await api.createReservation({
        customer_name: name,
        customer_phone: phone,
        customer_email: email,
        id_type: idType,
        id_number_last4: idNumberLast4.slice(-4) || '9999',
        preferred_pickup_time: pickupSlot,
        items: itemsPayload,
        pincode,
        legal_age_confirmed: true
      });

      setConfirmedReservation(response.reservation);
      clearCart();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit reservation request.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    setConfirmedReservation(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="reservation-modal-title"
      className="rounded-3xl p-0 max-w-xl w-full bg-white dark:bg-monochrome-950 text-monochrome-900 dark:text-monochrome-100 border border-monochrome-200 dark:border-monochrome-800 shadow-2xl backdrop:backdrop-blur-md"
    >
      <div className="relative p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-monochrome-100 dark:hover:bg-monochrome-900 text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!confirmedReservation ? (
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-monochrome-500 mb-1">
              <ShieldCheck className="w-4 h-4 text-monochrome-900 dark:text-white" />
              <span>Excise Regulated Counter Reservation</span>
            </div>

            <h2 id="reservation-modal-title" className="text-2xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white mb-2">
              Reserve for Counter Pickup
            </h2>

            <p className="text-xs text-monochrome-600 dark:text-monochrome-400 mb-6 leading-relaxed">
              Alcohol is an excise-regulated commodity. Your reservation holds your bottles in physical stock for 6 hours. Final retail sale and handover will take place strictly upon physical 21+ age and photo ID inspection.
            </p>

            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-monochrome-100 dark:bg-monochrome-900 border border-monochrome-300 dark:border-monochrome-700 text-xs text-monochrome-900 dark:text-white flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 text-monochrome-700 dark:text-monochrome-300 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Customer Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-monochrome-700 dark:text-monochrome-300 mb-1">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="As shown on Government ID"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-monochrome-950 dark:focus:ring-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-monochrome-700 dark:text-monochrome-300 mb-1">
                    Mobile Number (SMS verification) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98300 00000"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-monochrome-950 dark:focus:ring-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-monochrome-700 dark:text-monochrome-300 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-monochrome-950 dark:focus:ring-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-monochrome-700 dark:text-monochrome-300 mb-1">
                    Permitted Zone Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="700017"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-monochrome-950 dark:focus:ring-white font-mono"
                  />
                </div>
              </div>

              {/* ID Type & Verification info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-monochrome-700 dark:text-monochrome-300 mb-1">
                    Government Photo ID Type *
                  </label>
                  <select
                    value={idType}
                    onChange={(e) => setIdType(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-900 dark:text-white focus:outline-none"
                  >
                    <option value="Aadhaar">Aadhaar Card</option>
                    <option value="Driving License">Driving License</option>
                    <option value="Voter ID">Voter ID (EPIC)</option>
                    <option value="Passport">Passport</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-monochrome-700 dark:text-monochrome-300 mb-1">
                    ID Last 4 Digits
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={idNumberLast4}
                    onChange={(e) => setIdNumberLast4(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 5432"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              {/* Pickup Time Slot */}
              <div>
                <label className="block text-xs font-semibold text-monochrome-700 dark:text-monochrome-300 mb-1">
                  Preferred Pickup Window *
                </label>
                <select
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-900 dark:text-white focus:outline-none"
                >
                  <option value="Today (2:00 PM - 5:00 PM)">Today (2:00 PM - 5:00 PM)</option>
                  <option value="Today (5:00 PM - 8:00 PM)">Today (5:00 PM - 8:00 PM)</option>
                  <option value="Today (8:00 PM - 10:00 PM)">Today (8:00 PM - 10:00 PM)</option>
                  <option value="Tomorrow (11:00 AM - 2:00 PM)">Tomorrow (11:00 AM - 2:00 PM)</option>
                  <option value="Tomorrow (4:00 PM - 8:00 PM)">Tomorrow (4:00 PM - 8:00 PM)</option>
                </select>
              </div>

              {/* Order Summary Box */}
              <div className="p-3.5 rounded-xl bg-monochrome-100 dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold text-monochrome-900 dark:text-white">
                  <span>Reserved Items ({totalItems} bottles)</span>
                  <span className="font-mono">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="text-[11px] text-monochrome-500 space-y-1">
                  {cart.map(c => (
                    <div key={c.sizeId} className="flex justify-between">
                      <span className="truncate max-w-[260px]">• {c.productName} ({c.sizeLabel}) x{c.quantity}</span>
                      <span className="font-mono">₹{(c.price * c.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mandatory Age & Terms Checkbox */}
              <div className="flex items-start space-x-3 pt-1">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  required
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded border-monochrome-300 dark:border-monochrome-700 accent-monochrome-950 dark:accent-white"
                />
                <label htmlFor="agreeTerms" className="text-xs text-monochrome-600 dark:text-monochrome-400 leading-normal cursor-pointer">
                  I certify that I am at least <strong>21 years of age</strong> (or meet my state's legal drinking age). I understand this reservation is not an online sale, and I must show my original Government Photo ID in person at the retail counter to complete this order.
                </label>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || cart.length === 0}
                  className="w-full py-3.5 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 shadow-lg disabled:opacity-50"
                >
                  {loading ? (
                    <span>Processing Reservation...</span>
                  ) : (
                    <>
                      <span>Confirm & Hold Items (₹{subtotal.toLocaleString('en-IN')})</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Confirmation Screen */
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-monochrome-100 dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 flex items-center justify-center mx-auto mb-4 text-monochrome-950 dark:text-white">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="text-xs font-mono font-bold uppercase tracking-wider text-monochrome-500 block mb-1">
              Reservation Confirmed
            </span>

            <h2 className="text-3xl font-black font-display tracking-tight text-monochrome-950 dark:text-white mb-2">
              {confirmedReservation.code}
            </h2>

            <p className="text-xs sm:text-sm text-monochrome-600 dark:text-monochrome-400 max-w-md mx-auto mb-6 leading-relaxed">
              Your bottles have been reserved in physical stock. Please arrive during your selected pickup window with your original ID.
            </p>

            <div className="p-4 rounded-2xl bg-monochrome-100 dark:bg-monochrome-900/60 border border-monochrome-200 dark:border-monochrome-800 text-left text-xs space-y-2 mb-6">
              <div className="flex items-center space-x-2 text-monochrome-800 dark:text-monochrome-200">
                <Clock className="w-4 h-4 flex-shrink-0" />
                <span><strong>Window:</strong> {confirmedReservation.pickupSlot}</span>
              </div>
              <div className="flex items-center space-x-2 text-monochrome-800 dark:text-monochrome-200">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span><strong>Counter:</strong> 14/B Park Circus Boulevard, Kolkata 700017</span>
              </div>
              <div className="flex items-center space-x-2 text-monochrome-800 dark:text-monochrome-200">
                <FileText className="w-4 h-4 flex-shrink-0" />
                <span><strong>Pay at Counter:</strong> ₹{confirmedReservation.total.toLocaleString('en-IN')} (Cash/UPI/Cards accepted)</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to={`/track?code=${confirmedReservation.code}`}
                onClick={handleFinish}
                className="flex-1 py-3 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 font-semibold text-xs hover:opacity-90 transition-opacity flex items-center justify-center space-x-1.5"
              >
                <span>Track Reservation Online</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleFinish}
                className="py-3 px-6 rounded-xl border border-monochrome-300 dark:border-monochrome-700 text-monochrome-700 dark:text-monochrome-300 font-semibold text-xs hover:bg-monochrome-100 dark:hover:bg-monochrome-900 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};

