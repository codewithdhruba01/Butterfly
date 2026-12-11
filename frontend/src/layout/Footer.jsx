import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GithubIcon } from '../components/icons/GithubIcon'
import { LinkedinIcon } from '../components/icons/LinkedinIcon'
import { TwitterIcon } from '../components/icons/TwitterIcon'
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
            <p className="footer-brand-credit">
              Developed &amp; Designed -{' '}
              <a
                href="https://codewithdhruba.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-brand-credit-link"
              >
                Dhrubaraj Pati
              </a>
            </p>
          </div>

          {/* Column 2: Site Map */}
          <nav className="footer-nav-col" aria-label="Site map">
            <h3 className="footer-col-heading">RESOURCES</h3>
            <ul className="footer-nav-list">
              <li><a href="/#faq" className="footer-nav-link">FAQs</a></li>
              <li><a href="/#services" className="footer-nav-link">Services</a></li>
              <li><Link to="/docs" className="footer-nav-link">Documentation</Link></li>
              <li><Link to="/chat" className="footer-nav-link">Workspace</Link></li>
            </ul>
          </nav>

          {/* Column 3: Resources */}
          <nav className="footer-nav-col" aria-label="Resources">
            <h3 className="footer-col-heading">LEGAL</h3>
            <ul className="footer-nav-list">
              <li><Link to="/terms" className="footer-nav-link">Terms of Use</Link></li>
              <li><Link to="/privacy" className="footer-nav-link">Privacy Policy</Link></li>
              <li><Link to="/cookies" className="footer-nav-link">Cookie Policy</Link></li>
             
            </ul>
          </nav>

          {/* Column 4: Join Us */}
          <div className="footer-join-col">
            <h3 className="footer-col-heading">JOIN US</h3>
            <div className="footer-social-row">
              <a
                href="https://github.com/codewithdhruba01/Butterfly"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-circle"
                aria-label="GitHub"
              >
                <GithubIcon size={16} aria-hidden="true" />
              </a>
              <a
                href="https://x.com/codewithdhruba"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-circle"
                aria-label="X (Twitter)"
              >
                <TwitterIcon size={15} aria-hidden="true" />
              </a>
              <a
                href="https://www.linkedin.com/in/dhrubaraj-pati/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-circle"
                aria-label="LinkedIn"
              >
                <LinkedinIcon size={15} aria-hidden="true" />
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
