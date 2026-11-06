import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';

export const Toast = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle2 size={18} className="toast-icon toast-success" />;
      case 'warning':
        return <AlertTriangle size={18} className="toast-icon toast-warning" />;
      case 'error':
        return <XCircle size={18} className="toast-icon toast-error" />;
      default:
        return <Info size={18} className="toast-icon toast-info" />;
    }
  };

  return (
    <div className={`toast-notification toast-${toast.type || 'info'}`} role="status">
      {getIcon()}
      <span className="toast-message">{toast.message}</span>
    </div>
  );
};

