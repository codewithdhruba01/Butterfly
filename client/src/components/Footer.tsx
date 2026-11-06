import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Phone, Mail, MapPin, Clock, AlertOctagon } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-monochrome-200 dark:border-monochrome-850 bg-white dark:bg-monochrome-950 text-monochrome-800 dark:text-monochrome-200 transition-colors">
      {/* Statutory Excise Notice Banner */}
      <div className="bg-monochrome-950 text-white dark:bg-black py-4 px-4 sm:px-8 border-b border-monochrome-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-center md:text-left gap-3">
          <div className="flex items-center space-x-2 text-xs font-semibold tracking-wider uppercase text-monochrome-400">
            <AlertOctagon className="w-4 h-4 text-monochrome-300" />
            <span>Statutory Warning:</span>
          </div>
          <p className="text-xs sm:text-sm text-monochrome-200 font-medium">
            Alcohol consumption is injurious to health. Be safe — never drink and drive. Underage drinking is strictly prohibited by law.
          </p>
        </div>
      </div>

      {/* Main Footer Links & Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-monochrome-950 dark:bg-white flex items-center justify-center text-white dark:text-monochrome-950 font-black text-sm">
                D
              </div>
              <span className="text-lg font-black tracking-tight font-display text-monochrome-950 dark:text-white uppercase">
                Deshi Daru
              </span>
            </div>
            <p className="text-xs text-monochrome-500 dark:text-monochrome-400 leading-relaxed">
              Curated premium spirits catalogue & inventory reservation service for verified licensed retail outlets.
            </p>
            <div className="pt-2 text-[11px] text-monochrome-400 space-y-1">
              <p>License: WB-EXCISE/RET-COL/2026/0491</p>
              <p>Zone: Kolkata Municipal Corp, WB</p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-monochrome-950 dark:text-white">
              Catalogue
            </h4>
            <ul className="text-xs space-y-2 text-monochrome-600 dark:text-monochrome-400">
              <li><Link to="/?category=whisky" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Whisky & Single Malts</Link></li>
              <li><Link to="/?category=rum" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Indian & Dark Rums</Link></li>
              <li><Link to="/?category=beer" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Craft & Pilsner Beers</Link></li>
              <li><Link to="/?category=vodka" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Vodkas & Grain Spirits</Link></li>
              <li><Link to="/?category=gin" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Artisanal Dry Gins</Link></li>
            </ul>
          </div>

          {/* Legal & Service */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-monochrome-950 dark:text-white">
              Compliance & Support
            </h4>
            <ul className="text-xs space-y-2 text-monochrome-600 dark:text-monochrome-400">
              <li><Link to="/track" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Track Reservation</Link></li>
              <li><Link to="/legal" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Excise Licensing Policy</Link></li>
              <li><Link to="/legal" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Age Verification Terms</Link></li>
              <li><Link to="/legal" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Dry Days Calendar</Link></li>
              <li><Link to="/admin/login" className="hover:text-monochrome-950 dark:hover:text-white transition-colors">Authorized Admin Sign In</Link></li>
            </ul>
          </div>

          {/* Store Hours & Address */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-monochrome-950 dark:text-white">
              Retail Store Counter
            </h4>
            <div className="text-xs text-monochrome-600 dark:text-monochrome-400 space-y-2">
              <div className="flex items-start space-x-2">
                <MapPin className="w-3.5 h-3.5 text-monochrome-500 flex-shrink-0 mt-0.5" />
                <span>14/B Park Circus Boulevard, Kolkata, West Bengal 700017</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-3.5 h-3.5 text-monochrome-500 flex-shrink-0" />
                <span>10:00 AM - 10:00 PM (Mon - Sat)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-monochrome-500 flex-shrink-0" />
                <span>+91 98301 23456</span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright & Disclaimer */}
        <div className="mt-10 pt-6 border-t border-monochrome-200 dark:border-monochrome-850 flex flex-col sm:flex-row items-center justify-between text-[11px] text-monochrome-500 dark:text-monochrome-400 gap-2">
          <p>© {new Date().getFullYear()} Deshi Daru. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Operating strictly under State Excise Licence. Alcohol sale strictly subject to counter 21+ physical ID verification.
          </p>
        </div>
      </div>
    </footer>
  );
};

