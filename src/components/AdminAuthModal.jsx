import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, KeyRound, X, AlertCircle } from 'lucide-react';

export const AdminAuthModal = () => {
  const {
    isAdminAuthOpen,
    setIsAdminAuthOpen,
    loginAdmin,
    setIsAdminOpen
  } = useApp();

  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isAdminAuthOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loginAdmin(pin)) {
      setIsAdminAuthOpen(false);
      setPin('');
      setErrorMsg('');
      setIsAdminOpen(true);
    } else {
      setErrorMsg('Galat PIN! Default PIN "1234" use karein.');
    }
  };

  const handleQuickDemoLogin = () => {
    loginAdmin('1234');
    setIsAdminAuthOpen(false);
    setPin('');
    setErrorMsg('');
    setIsAdminOpen(true);
  };

  return (
    <div className="auth-modal-overlay" onClick={() => setIsAdminAuthOpen(false)}>
      <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="auth-modal-header">
          <div className="auth-icon-badge">
            <ShieldCheck size={28} />
          </div>
          <button
            onClick={() => setIsAdminAuthOpen(false)}
            className="close-auth-btn"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <h3>Admin Login Access</h3>
        <p className="auth-desc">
          Inventory maintain karne, naya item add karne, aur stock/price update karne ke liye PIN enter karein.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-input-wrapper">
            <KeyRound size={18} className="pin-icon" />
            <input
              type="password"
              placeholder="Enter Admin PIN (Default: 1234)"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setErrorMsg('');
              }}
              className="auth-input"
              autoFocus
            />
          </div>

          {errorMsg && (
            <div className="auth-error-msg">
              <AlertCircle size={15} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="auth-demo-tip">
            <span>Demo PIN: <strong>1234</strong></span>
          </div>

          <div className="auth-buttons">
            <button type="submit" className="auth-submit-btn">
              Login to Dashboard
            </button>
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="quick-demo-btn"
            >
              1-Click Demo Admin Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

