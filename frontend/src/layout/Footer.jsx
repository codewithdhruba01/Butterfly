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
    <footer className="site-footer">
      <div className="footer-card">
        {/* Center Redesigned Section from Reference Image */}
        <div className="footer-center-nav footer-ref-section">
          {/* Logo Badge */}
          <div className="footer-ref-logo-badge">
            <img src="/butterflylogo.png" alt="Butterfly logo" className="footer-ref-logo-img" />
          </div>

          {/* Heading */}
          <h2 className="footer-ref-heading">
            One email a week, with<br />the best of what came in
          </h2>

          {/* Email Subscription Pill */}
          <form className="footer-subscribe-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              className="footer-subscribe-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-label="Email address"
            />
            <button type="submit" className="footer-subscribe-btn">
              {subscribed ? 'Subscribed!' : 'Subscribe'}
            </button>
          </form>

          {/* Navigation Links (2 Rows matching reference image) */}
          <nav className="footer-ref-links" aria-label="Footer navigation">
            <div className="footer-ref-row">
              <a href="/#services" className="footer-ref-link">Services</a>
              <Link to="/docs" className="footer-ref-link" aria-label="Documentation">Documentation</Link>
              <a href="/#workflow" className="footer-ref-link">Workflow</a>
              <a href="mailto:hello@butterfly.ai" className="footer-ref-link">Sponsors</a>
              <Link to="/features" className="footer-ref-link">Features</Link>
            </div>
            <div className="footer-ref-row">
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="footer-ref-link">X (Twitter)</a>
              <a href="https://dribbble.com" target="_blank" rel="noopener noreferrer" className="footer-ref-link">Github</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="footer-ref-link">Linkedin</a>
              <Link to="/privacy" className="footer-ref-link">Privacy</Link>
              <Link to="/terms" className="footer-ref-link" aria-label="Terms of Service">Terms</Link>
              <Link to="/cookies" className="footer-ref-link">Cookie</Link>
            </div>
          </nav>
        </div>

        {/* Huge Backdrop Typography */}
        <div className="footer-watermark-brand" aria-hidden="true">
          <span>Butterfly</span>
        </div>
      </div>
    </footer>
  )
}
