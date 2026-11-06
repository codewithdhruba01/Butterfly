import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';

export const AgeGateModal: React.FC = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [underageBlocked, setUnderageBlocked] = useState(false);
  const [selectedState, setSelectedState] = useState('West Bengal');

  useEffect(() => {
    const verified = localStorage.getItem('dd_age_verified');
    if (!verified) {
      setIsOpen(true);
      dialogRef.current?.showModal();
    }
  }, []);

  const handleConfirmAge = () => {
    localStorage.setItem('dd_age_verified', 'true');
    localStorage.setItem('dd_user_state', selectedState);
    dialogRef.current?.close();
    setIsOpen(false);
  };

  const handleUnderage = () => {
    setUnderageBlocked(true);
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="age-gate-title"
      className="rounded-2xl p-0 max-w-md w-full bg-white dark:bg-monochrome-950 text-monochrome-900 dark:text-monochrome-100 border border-monochrome-200 dark:border-monochrome-800 shadow-2xl backdrop:backdrop-blur-md"
    >
      <div className="p-6 sm:p-8">
        {!underageBlocked ? (
          <div>
            <div className="w-14 h-14 rounded-full bg-monochrome-100 dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 flex items-center justify-center mx-auto mb-5 text-monochrome-950 dark:text-white">
              <ShieldAlert className="w-7 h-7" />
            </div>

            <h2 id="age-gate-title" className="text-xl sm:text-2xl font-extrabold text-center tracking-tight font-display text-monochrome-950 dark:text-white mb-2">
              Age Verification Required
            </h2>

            <p className="text-xs sm:text-sm text-center text-monochrome-600 dark:text-monochrome-400 mb-6 leading-relaxed">
              In accordance with State Excise Regulations and the Alcohol Control Act, you must be of legal drinking age (21+ years) to view and reserve alcoholic beverages.
            </p>

            <div className="mb-5 space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-monochrome-500 dark:text-monochrome-400">
                Your Jurisdiction / State
              </label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-monochrome-950 dark:focus:ring-white"
              >
                <option value="West Bengal">West Bengal (Legal Age: 21)</option>
                <option value="Delhi">Delhi NCT (Legal Age: 25)</option>
                <option value="Maharashtra">Maharashtra (Legal Age: 25)</option>
                <option value="Karnataka">Karnataka (Legal Age: 21)</option>
                <option value="Goa">Goa (Legal Age: 21)</option>
                <option value="Other">Other Permitted State (21+)</option>
              </select>
            </div>

            <div className="p-3 rounded-lg bg-monochrome-100/70 dark:bg-monochrome-900/60 border border-monochrome-200 dark:border-monochrome-800 text-[11px] text-monochrome-600 dark:text-monochrome-400 mb-6 space-y-1">
              <p className="font-semibold text-monochrome-800 dark:text-monochrome-200">
                Statutory Notice:
              </p>
              <p>• Alcohol consumption is injurious to health.</p>
              <p>• Final age & photo ID verification is required at the counter.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleConfirmAge}
                className="flex-1 py-3 px-4 rounded-xl bg-monochrome-950 dark:bg-white text-white dark:text-monochrome-950 font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>I am 21 or Older</span>
              </button>
              <button
                type="button"
                onClick={handleUnderage}
                className="py-3 px-4 rounded-xl border border-monochrome-300 dark:border-monochrome-700 text-monochrome-600 dark:text-monochrome-400 font-medium text-sm hover:bg-monochrome-100 dark:hover:bg-monochrome-900 transition-colors"
              >
                Under 21
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="w-14 h-14 rounded-full bg-monochrome-100 dark:bg-monochrome-900 text-monochrome-800 dark:text-monochrome-200 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-monochrome-950 dark:text-white mb-2">
              Access Restricted
            </h3>
            <p className="text-xs text-monochrome-600 dark:text-monochrome-400 leading-relaxed mb-6">
              You must be at least 21 years of age to access this platform under State Excise laws. Underage sale, possession, and reservation of alcohol is strictly illegal.
            </p>
            <a
              href="https://www.google.com"
              className="inline-block py-2.5 px-6 rounded-lg bg-monochrome-900 dark:bg-monochrome-800 text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Exit Platform
            </a>
          </div>
        )}
      </div>
    </dialog>
  );
};

