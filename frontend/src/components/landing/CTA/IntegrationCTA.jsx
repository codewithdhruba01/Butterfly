import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import './integration-cta.css'

export default function IntegrationCTA() {
  return (
    <section
      className="cta-section integration-cta-section"
      data-nav-theme="light"
      aria-labelledby="integration-cta-title"
    >
      <div className="integration-cta-backdrop" aria-hidden="true">
        <img
          src="/assets/background.webp"
          alt=""
          className="integration-cta-art"
          draggable={false}
        />
        <div className="integration-cta-mist" />
        <div className="integration-cta-sun-wash" />
      </div>

      <div className="integration-cta-container">
        <div className="integration-cta-copy">
          <h2 id="integration-cta-title" className="integration-cta-title">
            Start Grounding Without Limits
          </h2>

          <p className="integration-cta-subtitle">
            Stop hunting across scattered folders, PDFs, and browser tabs. Connect your sources once — verified answers are just one click away.
          </p>

          <div className="integration-cta-action-wrap">
            <Link to="/chat" className="integration-cta-pill-btn">
              <span>Open Workspace</span>
              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
