import React from 'react';
import { Wine, ShieldAlert, Heart, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer = () => {
  const { setSelectedCategory, setIsAdminAuthOpen, isAdmin, setIsAdminOpen } = useApp();

  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-top-grid">
          <div className="footer-brand-col">
            <div className="footer-logo">
              <Wine className="footer-icon" />
              <span>DESHI <span className="highlight-text">DARU</span></span>
            </div>
            <p className="footer-about">
              Aapka bharosemand wine aur daru booking portal. Asli deshi mahua, santra se lekar premium scotch aur craft beer seedhe aapke paas.
            </p>
            <div className="footer-admin-link">
              <button
                onClick={() => {
                  if (isAdmin) {
                    setIsAdminOpen(true);
                  } else {
                    setIsAdminAuthOpen(true);
                  }
                }}
                className="footer-admin-btn"
              >
                🔐 {isAdmin ? "Open Admin Dashboard (Active)" : "Store Admin Login"}
              </button>
            </div>
          </div>

          <div className="footer-links-col">
            <h4>Pramukh Categories</h4>
            <ul>
              <li><button onClick={() => setSelectedCategory('Deshi Daru')}>🏺 Deshi Daru (Mahua/Santra)</button></li>
              <li><button onClick={() => setSelectedCategory('Whiskey')}>🥃 Royal Whiskey</button></li>
              <li><button onClick={() => setSelectedCategory('Rum')}>🍹 Old Monk & Rums</button></li>
              <li><button onClick={() => setSelectedCategory('Beer')}>🍺 Chilled Beers</button></li>
              <li><button onClick={() => setSelectedCategory('Wine')}>🍷 Premium Wine Collection</button></li>
            </ul>
          </div>

          <div className="footer-legal-col">
            <h4>Responsible Drinking</h4>
            <p>
              Deshi Daru responsible drinking ko promote karta hai. Kripya daru peene ke baad driving na karein.
            </p>
            <div className="twenty-one-badge">
              <span>🔞 21+ Only Portal</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <p>© {new Date().getFullYear()} Deshi Daru Booking Portal. All rights reserved.</p>
          <p className="dev-credit">Crafted with React & Modern Web Standards</p>
        </div>
      </div>
    </footer>
  );
};

