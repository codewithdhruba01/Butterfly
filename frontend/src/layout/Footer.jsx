import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/footer.css'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (email.trim()) {
      setSubscribed(true)
      setTimeout(() => setSubscribed(false), 4000)
      setEmail('')
    }
  }

  return (
    <footer className="site-footer" data-nav-theme="dark">
      <div className="footer-inner">
        <div className="footer-grid">
          {/* Column 1: Brand + Tagline */}
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand-link">
              <img
                src="/butterflylogo.png"
                alt="Butterfly logo"
                className="footer-brand-logo"
                draggable={false}
              />
              <span className="footer-brand-name">Butterfly</span>
            </Link>
            <p className="footer-brand-tagline">
              Simplifying the way you index, search, and verify grounded answers from your knowledge.
            </p>
          </div>

          {/* Column 2: Site Map */}
          <nav className="footer-nav-col" aria-label="Site map">
            <h3 className="footer-col-heading">SITE MAP</h3>
            <ul className="footer-nav-list">
              <li><a href="/#faq" className="footer-nav-link">FAQs</a></li>
              <li><a href="/#services" className="footer-nav-link">Services</a></li>
              <li><Link to="/docs" className="footer-nav-link">Documentation</Link></li>
              <li><Link to="/chat/data" className="footer-nav-link">Data Center</Link></li>
            </ul>
          </nav>

          {/* Column 3: Resources */}
          <nav className="footer-nav-col" aria-label="Resources">
            <h3 className="footer-col-heading">RESOURCES</h3>
            <ul className="footer-nav-list">
              <li><Link to="/terms" className="footer-nav-link">Terms of Use</Link></li>
              <li><Link to="/privacy" className="footer-nav-link">Privacy Policy</Link></li>
              <li><Link to="/cookies" className="footer-nav-link">Cookie Policy</Link></li>
              <li><Link to="/chat" className="footer-nav-link">Workspace</Link></li>
            </ul>
          </nav>

          {/* Column 4: Join Us */}
          <div className="footer-join-col">
            <h3 className="footer-col-heading">JOIN US</h3>
            <div className="footer-social-row">
              <a
                href="https://github.com/dhrubarajpati/Butterfly"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-circle"
                aria-label="GitHub"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-circle"
                aria-label="X (Twitter)"
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-circle"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
            </div>

            <form className="footer-subscribe-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                className="footer-subscribe-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Email address"
              />
              <button type="submit" className="footer-subscribe-btn">
                {subscribed ? 'Subscribed!' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <p className="footer-copyright">© 2026 Butterfly. All rights reserved.</p>
          <nav className="footer-meta-links" aria-label="Discovery files">
            <a href="/sitemap.xml" className="footer-meta-link">Sitemap</a>
            <a href="/llm.txt" className="footer-meta-link">llm.txt</a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
