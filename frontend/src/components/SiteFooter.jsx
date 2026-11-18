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

            <div className="footer-contact-details">
              <p className="footer-contact-item">
                E-mail: <a href="mailto:hello@butterfly.ai">hello@butterfly.ai</a>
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
