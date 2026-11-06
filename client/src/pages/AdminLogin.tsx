import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowRight, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/admin');
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid credentials. Access denied.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setEmail('admin@deshidaru.com');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 bg-monochrome-100/60 dark:bg-black transition-colors">
      {/* Back to Site link */}
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-monochrome-500 hover:text-monochrome-950 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Deshi Daru Store</span>
        </Link>
      </div>

      <div className="max-w-md w-full bg-white dark:bg-monochrome-950 rounded-3xl border border-monochrome-200 dark:border-monochrome-800 p-8 shadow-premium dark:shadow-premium-dark">
        {/* Brand Icon */}
        <div className="w-14 h-14 rounded-2xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 flex items-center justify-center font-black text-2xl mx-auto mb-6 shadow-md">
          D
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white">
            Admin Portal Access
          </h1>
          <p className="text-xs text-monochrome-500 mt-1">
            Authenticate to manage liquor inventory, prices & reservations.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-monochrome-100 dark:bg-monochrome-900 border border-monochrome-300 dark:border-monochrome-700 text-xs text-monochrome-900 dark:text-white flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-monochrome-600 dark:text-monochrome-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-monochrome-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@deshidaru.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-800 bg-monochrome-50 dark:bg-monochrome-900 text-xs sm:text-sm text-monochrome-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-monochrome-950 dark:focus:ring-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
              Secure Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-monochrome-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-800 bg-monochrome-50 dark:bg-monochrome-900 text-xs sm:text-sm text-monochrome-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-monochrome-950 dark:focus:ring-white transition-all"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 shadow-md disabled:opacity-50"
            >
              {loading ? (
                <span>Verifying credentials...</span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* 1-Click Demo Fill Shortcut */}
        <div className="mt-6 pt-5 border-t border-monochrome-200 dark:border-monochrome-800 text-center">
          <p className="text-[11px] text-monochrome-500 mb-2">Quick Testing Credentials:</p>
          <button
            type="button"
            onClick={handleDemoFill}
            className="text-xs font-mono font-semibold py-1.5 px-3 rounded-lg border border-dashed border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-900 text-monochrome-800 dark:text-monochrome-200 hover:border-monochrome-900 dark:hover:border-white transition-colors"
          >
            admin@deshidaru.com / admin123
          </button>
        </div>
      </div>
    </div>
  );
};

