import { Link } from 'react-router-dom'
import { GithubIcon } from './icons/GithubIcon'
import { TwitterIcon } from './icons/TwitterIcon'
import { MailIcon } from './icons/MailIcon'
import { LinkedinIcon } from './icons/LinkedinIcon'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-card">
        {/* Top Header Row */}
        <div className="footer-top-row">
          {/* Left Column: Brand Identity */}
          <div className="footer-brand-col footer-brand">
            <Link to="/" className="footer-brand-wrap" aria-label="Butterfly home">
              <img src="/butterflylogo.png" alt="Butterfly logo" className="footer-brand-icon" />
              <span className="footer-brand-title">Butterfly AI</span>
            </Link>
            <p className="footer-brand-tagline">
              Intelligent document search & grounded AI answers.
            </p>
          </div>

          {/* Right Column: Socials & Contact Info */}
          <div className="footer-info-col">
            <div className="footer-social-row">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="footer-social-icon"
              >
                <GithubIcon size={20} />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (formerly Twitter)"
                className="footer-social-icon"
              >
                <TwitterIcon size={18} />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="footer-social-icon"
              >
                <LinkedinIcon size={20} />
              </a>
              <a
                href="mailto:hello@butterfly.ai"
                aria-label="Email"
                className="footer-social-icon"
              >
                <MailIcon size={20} />
              </a>
            </div>
          </div>
        </div>

        {/* Center Navigation Section (NAVIGATE) - Placed above Butterfly watermark text */}
        <div className="footer-center-nav footer-links">
          <span className="footer-nav-label">NAVIGATE</span>
          <nav className="footer-nav-menu" aria-label="Footer navigation">
            <Link to="/" className="footer-nav-item">Home</Link>
            <a href="/#services" className="footer-nav-item">Services</a>
            <a href="/#workflow" className="footer-nav-item">Workflow</a>
            <Link to="/chat" className="footer-nav-item">Solutions</Link>
            <Link to="/docs" className="footer-nav-item">Documentation</Link>
            <a href="/#faq" className="footer-nav-item">FAQ</a>
            <a href="mailto:hello@butterfly.ai" className="footer-nav-item">Contact</a>
          </nav>
        </div>

        {/* Huge Backdrop Typography */}
        <div className="footer-watermark-brand" aria-hidden="true">
          <span>Butterfly</span>
        </div>

        {/* Bottom Copyright & Legal Links Row */}
        <div className="footer-bottom-row">
          <p className="footer-copyright">
            © {new Date().getFullYear()} Butterfly. All rights reserved.
          </p>
          <div className="footer-legal-links">
            <Link to="/privacy" className="footer-legal-link">Privacy Policy</Link>
            <span className="footer-legal-divider" aria-hidden="true">•</span>
            <Link to="/cookies" className="footer-legal-link">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
