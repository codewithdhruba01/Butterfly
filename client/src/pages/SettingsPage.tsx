import React, { useState, useEffect } from 'react';
import { Settings, ShieldCheck, Save, CheckCircle2, AlertCircle, Clock, MapPin, Phone, Mail } from 'lucide-react';
import { api } from '../services/api';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<Record<string, string>>({
    store_name: '',
    license_number: '',
    excise_zone: '',
    store_address: '',
    store_phone: '',
    store_email: '',
    operating_hours: '',
    legal_drinking_age: '21',
    max_bottles_per_order: '4',
    reservations_enabled: 'true',
    permitted_pincodes: '',
    dry_day_notice: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await api.getAdminSettings();
        const map: Record<string, string> = {};
        for (const item of res.settings) {
          map[item.key] = item.value;
        }
        setSettings(prev => ({ ...prev, ...map }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setToastMessage(null);

    try {
      await api.updateAdminSettings(settings);
      setToastMessage('Store settings updated successfully.');
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white">
            Store & Excise Compliance Settings
          </h1>
          <p className="text-xs sm:text-sm text-monochrome-500 mt-1">
            Configure retail outlet licensing, dry day controls, operating hours, and statutory constraints.
          </p>
        </div>

        {toastMessage && (
          <div className="flex items-center space-x-2 py-2 px-3.5 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-semibold shadow-md">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Retail Outlet & Licensing Info */}
        <div className="p-6 rounded-3xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 shadow-subtle space-y-4">
          <div className="flex items-center space-x-2 font-bold text-sm text-monochrome-950 dark:text-white pb-3 border-b border-monochrome-200 dark:border-monochrome-800">
            <ShieldCheck className="w-4 h-4 text-monochrome-900 dark:text-white" />
            <span>Official Government Excise License & Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Official Retail Store Name
              </label>
              <input
                type="text"
                required
                value={settings.store_name}
                onChange={(e) => handleChange('store_name', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                State Excise Licence Number
              </label>
              <input
                type="text"
                required
                value={settings.license_number}
                onChange={(e) => handleChange('license_number', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Excise Zone / Jurisdiction
              </label>
              <input
                type="text"
                value={settings.excise_zone}
                onChange={(e) => handleChange('excise_zone', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Physical Licensed Shop Address
              </label>
              <input
                type="text"
                value={settings.store_address}
                onChange={(e) => handleChange('store_address', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Contact & Hours */}
        <div className="p-6 rounded-3xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 shadow-subtle space-y-4">
          <div className="flex items-center space-x-2 font-bold text-sm text-monochrome-950 dark:text-white pb-3 border-b border-monochrome-200 dark:border-monochrome-800">
            <Clock className="w-4 h-4 text-monochrome-900 dark:text-white" />
            <span>Store Helpline & Operating Timings</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Helpline Phone
              </label>
              <input
                type="text"
                value={settings.store_phone}
                onChange={(e) => handleChange('store_phone', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Official Email
              </label>
              <input
                type="email"
                value={settings.store_email}
                onChange={(e) => handleChange('store_email', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Operating Trade Hours
              </label>
              <input
                type="text"
                value={settings.operating_hours}
                onChange={(e) => handleChange('operating_hours', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Regulatory & Reservation Controls */}
        <div className="p-6 rounded-3xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 shadow-subtle space-y-4">
          <div className="flex items-center space-x-2 font-bold text-sm text-monochrome-950 dark:text-white pb-3 border-b border-monochrome-200 dark:border-monochrome-800">
            <Settings className="w-4 h-4 text-monochrome-900 dark:text-white" />
            <span>Reservation Service & Regulatory Guardrails</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Enable Reservation Service
              </label>
              <select
                value={settings.reservations_enabled}
                onChange={(e) => handleChange('reservations_enabled', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
              >
                <option value="true">Enabled (Accepting Orders)</option>
                <option value="false">Paused / Dry Day (Disabled)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Minimum Mandatory Drinking Age
              </label>
              <input
                type="number"
                value={settings.legal_drinking_age}
                onChange={(e) => handleChange('legal_drinking_age', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Max Bottle Limit Per Reservation
              </label>
              <input
                type="number"
                value={settings.max_bottles_per_order}
                onChange={(e) => handleChange('max_bottles_per_order', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none font-mono"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Permitted Service Pincodes (Comma separated)
              </label>
              <input
                type="text"
                value={settings.permitted_pincodes}
                onChange={(e) => handleChange('permitted_pincodes', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none font-mono"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block font-semibold uppercase tracking-wider text-monochrome-600 dark:text-monochrome-400 mb-1.5">
                Statutory Notice / Dry Day Announcement
              </label>
              <textarea
                rows={2}
                value={settings.dry_day_notice}
                onChange={(e) => handleChange('dry_day_notice', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-monochrome-300 dark:border-monochrome-700 bg-monochrome-50 dark:bg-monochrome-950 text-monochrome-950 dark:text-white text-xs sm:text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-2 py-3 px-8 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs sm:text-sm font-bold hover:opacity-90 active:scale-95 transition-all shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

