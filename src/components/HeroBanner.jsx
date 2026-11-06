import React from 'react';
import { ShieldAlert, Zap, Award, Wine, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HeroBanner = () => {
  const { setSelectedCategory, setIsAdminAuthOpen, isAdmin, setIsAdminOpen } = useApp();

  return (
    <section className="hero-banner">
      <div className="hero-content">
        <div className="hero-badge">
          <Sparkles size={14} className="sparkle-icon" />
          <span>India's Favorite Deshi & Premium Liquor Booking Hub</span>
        </div>

        <h1 className="hero-title">
          DESHI <span className="title-gradient">DARU</span> WINE BOOKING
        </h1>

        <p className="hero-subtitle">
          Mahua, Santra, Gulab Deshi specials se lekar world-famous Whiskey, Rum, Chilled Beer, Vodka aur Wine tak — 
          sab kuch ek jagah asani se book karein aur enjoy karein!
        </p>

        {/* Feature Highlights */}
        <div className="hero-features-row">
          <div className="feature-chip">
            <Zap size={16} className="feature-icon amber" />
            <span>Fast Express Delivery & Pickup</span>
          </div>
          <div className="feature-chip">
            <Award size={16} className="feature-icon green" />
            <span>100% Genuine Sealed Bottles</span>
          </div>
          <div className="feature-chip">
            <Wine size={16} className="feature-icon purple" />
            <span>Real-time Live Stock Updates</span>
          </div>
        </div>

        {/* Legal Age Warning */}
        <div className="legal-age-bar">
          <ShieldAlert size={16} className="alert-icon" />
          <span>
            <strong>Kanooni Chetwani (21+):</strong> Sharab peena sehat ke liye hanikarak hai. Kripya zimmedari se sevan karein. Sirf 21 varsh ya usse adhik aayu ke logon ke liye.
          </span>
        </div>
      </div>
    </section>
  );
};

