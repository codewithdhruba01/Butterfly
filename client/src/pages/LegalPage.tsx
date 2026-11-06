import React from 'react';
import { ShieldCheck, Scale, AlertOctagon, FileCheck, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const LegalPage: React.FC = () => {
  return (
    <div className="min-h-screen py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-monochrome-100 dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 text-xs font-semibold text-monochrome-800 dark:text-monochrome-200">
            <Scale className="w-3.5 h-3.5" />
            <span>State Excise Law & Regulatory Compliance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white">
            Licensing & Legal Compliance
          </h1>
          <p className="text-xs sm:text-sm text-monochrome-500 max-w-xl mx-auto">
            Deshi Daru operates strictly within the framework of State Government Excise rules, retail licensing acts, and age-control statutes.
          </p>
        </div>

        {/* Retail License Certificate Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-monochrome-900 border border-monochrome-200 dark:border-monochrome-800 shadow-premium dark:shadow-premium-dark space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 flex items-center justify-center font-bold">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-monochrome-950 dark:text-white">
                Official Retail Liquor Licence
              </h2>
              <p className="text-xs text-monochrome-500">Government of West Bengal • Directorate of State Excise</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-4 border-t border-monochrome-200 dark:border-monochrome-800">
            <div>
              <span className="text-monochrome-400 block font-mono">Licence Number</span>
              <span className="font-bold text-monochrome-950 dark:text-white font-mono text-sm">
                WB-EXCISE/RET-COL/2026/0491
              </span>
            </div>
            <div>
              <span className="text-monochrome-400 block font-mono">Excise Zone / Ward</span>
              <span className="font-bold text-monochrome-950 dark:text-white">
                Kolkata Central District, Ward 63
              </span>
            </div>
            <div>
              <span className="text-monochrome-400 block font-mono">Permitted Retail Hours</span>
              <span className="font-bold text-monochrome-950 dark:text-white">
                10:00 AM – 10:00 PM (Monday – Saturday)
              </span>
            </div>
            <div>
              <span className="text-monochrome-400 block font-mono">Statutory Age Floor</span>
              <span className="font-bold text-monochrome-950 dark:text-white">
                21+ Years (Mandatory Physical ID Verification)
              </span>
            </div>
          </div>
        </div>

        {/* 4 Pillars of Compliance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-monochrome-50 dark:bg-monochrome-900/40 border border-monochrome-200 dark:border-monochrome-800 space-y-2">
            <h3 className="text-base font-bold text-monochrome-950 dark:text-white flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-monochrome-900 dark:text-white" />
              <span>1. Mandatory Age Verification (21+)</span>
            </h3>
            <p className="text-xs text-monochrome-600 dark:text-monochrome-400 leading-relaxed">
              No person under the age of 21 years is permitted to access alcoholic catalogue reservations or collect alcoholic beverages. Counter staff are legally required to inspect valid government photo identification (Aadhaar, Driving License, Voter ID, or Passport) prior to counter handover.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-monochrome-50 dark:bg-monochrome-900/40 border border-monochrome-200 dark:border-monochrome-800 space-y-2">
            <h3 className="text-base font-bold text-monochrome-950 dark:text-white flex items-center space-x-2">
              <Scale className="w-4 h-4 text-monochrome-900 dark:text-white" />
              <span>2. Maximum Quantity Possession Limit</span>
            </h3>
            <p className="text-xs text-monochrome-600 dark:text-monochrome-400 leading-relaxed">
              Under state excise possession guidelines, individual reservations are restricted to a maximum of 4 bottles per customer per visit. Bulk commercial purchases without wholesale permits are prohibited by law.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-monochrome-50 dark:bg-monochrome-900/40 border border-monochrome-200 dark:border-monochrome-800 space-y-2">
            <h3 className="text-base font-bold text-monochrome-950 dark:text-white flex items-center space-x-2">
              <AlertOctagon className="w-4 h-4 text-monochrome-900 dark:text-white" />
              <span>3. Online Reservation vs. Delivery</span>
            </h3>
            <p className="text-xs text-monochrome-600 dark:text-monochrome-400 leading-relaxed">
              This application functions strictly as a stock holding and counter reservation portal. In jurisdictions where doorstep alcoholic delivery is not expressly permitted by state excise rules, handover occurs strictly in person at our licensed counter.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-monochrome-50 dark:bg-monochrome-900/40 border border-monochrome-200 dark:border-monochrome-800 space-y-2">
            <h3 className="text-base font-bold text-monochrome-950 dark:text-white flex items-center space-x-2">
              <Clock className="w-4 h-4 text-monochrome-900 dark:text-white" />
              <span>4. Dry Days and Gazetted Holidays</span>
            </h3>
            <p className="text-xs text-monochrome-600 dark:text-monochrome-400 leading-relaxed">
              All liquor operations, including inventory holding and retail counter sales, are suspended during gazetted Dry Days (Republic Day, Independence Day, Gandhi Jayanti, and election polling periods) as mandated by State Excise notifications.
            </p>
          </div>
        </div>

        {/* Back Button */}
        <div className="text-center pt-4">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 py-3 px-6 rounded-xl bg-monochrome-950 text-white dark:bg-white dark:text-monochrome-950 text-xs font-bold hover:opacity-90 transition-opacity"
          >
            <span>Back to Products Catalogue</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

