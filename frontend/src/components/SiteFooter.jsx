import { Link } from 'react-router-dom'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-card">
        {/* Top Header Row */}
        <div className="footer-top-row">
          {/* Left Column: Navigation */}
          <nav className="footer-nav-col" aria-label="Footer navigation">
            <Link to="/" className="footer-nav-link">Home</Link>
            <a href="/#capabilities" className="footer-nav-link">Projects</a>
            <Link to="/chat" className="footer-nav-link">Solutions</Link>
            <Link to="/docs" className="footer-nav-link">Documentation</Link>
            <a href="mailto:hello@butterfly.ai" className="footer-nav-link">Contact us</a>
          </nav>

          {/* Right Column: Socials & Contact Info */}
          <div className="footer-info-col">
            <div className="footer-social-row">
              <a
                href="https://whatsapp.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="footer-social-icon"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  <path d="M9.5 9.5c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.3.2.4.7 1.7.7 1.8 0 .2 0 .3-.1.5l-.3.4c-.1.1-.2.2-.1.4.3.5.7 1 1.2 1.4.5.4 1 .7 1.5.9.2.1.3 0 .4-.1l.5-.6c.1-.2.3-.2.5-.1.2.1 1.4.7 1.6.8.2.1.3.2.3.4 0 .5-.3 1.3-.9 1.5-.5.2-1.2.1-2.4-.4-1.5-.6-2.9-1.8-3.9-3.2-1.1-1.5-1.5-2.7-1.5-3.5 0-.7.3-1.2.6-1.5z" />
                </svg>
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="footer-social-icon"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>

              <a
                href="https://dribbble.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Dribbble"
                className="footer-social-icon"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94" />
                  <path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32" />
                  <path d="M8.5 2.5c3.2 4.6 4.8 9.8 5.6 19" />
                </svg>
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="footer-social-icon"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="4" />
                  <path d="M8 11v5" />
                  <path d="M8 8v.01" />
                  <path d="M12 16v-5" />
                  <path d="M16 16v-3a2 2 0 0 0-4 0" />
                </svg>
              </a>
            </div>

            <div className="footer-contact-details">
              <p className="footer-contact-item">
                E-mail: <a href="mailto:hello@butterfly.ai">hello@schmidtstudio.cc</a>
              </p>
              <p className="footer-contact-item">(47) 9 8866-7023</p>
              <p className="footer-contact-item">Taió, SC, Brasil</p>
            </div>
          </div>
        </div>

        {/* Huge Backdrop Typography */}
        <div className="footer-watermark-brand" aria-hidden="true">
          <span>Butterfly</span>
        </div>
      </div>
    </footer>
  )
}
