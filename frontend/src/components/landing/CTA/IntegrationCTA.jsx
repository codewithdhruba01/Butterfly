import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Blocks, Check, Database, Globe } from 'lucide-react'
import './integration-cta.css'

const INTEGRATION_NODES = [
  {
    id: 'vercel',
    label: 'Vercel',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        <path d="M12 3L2 20h20L12 3z" />
      </svg>
    ),
  },
  {
    id: 'openai',
    label: 'OpenAI',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.8956zm16.0993 3.8558L12.5973 8.3829l2.0201-1.1686a.0758.0758 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.4021-.6812zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.006 9.2298V6.8974a.0662.0662 0 0 1 .0332-.0615l4.8402-2.796A4.504 4.504 0 0 1 20.4508 8.7283zm-10.463 3.619l-2.6738-1.543 2.6738-1.5383 2.6738 1.5383-2.6738 1.543z" />
      </svg>
    ),
  },
  {
    id: 'github',
    label: 'GitHub',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        />
      </svg>
    ),
  },
  {
    id: 'notion',
    label: 'Notion',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l11.233-.84c.373 0 .186-.373.093-.466L16.417 1.87c-.56-.466-1.306-.84-2.428-.746L2.686 2.057c-.466.093-.56.466-.373.746l2.146 1.405zm.933 3.642v12.51c0 .84.466 1.12 1.306 1.027l12.449-.747c.84-.093 1.026-.653 1.026-1.306V6.823c0-.653-.28-1.026-.933-.933L5.858 6.823c-.746.093-.466.56-.466 1.027zm11.513.747c.093.466 0 .933-.466 1.026l-.84.467v8.217c-.466.28-.933.466-1.306.466-.653 0-.933-.186-1.493-.84l-4.203-6.63v6.349l1.4.374c.093.373-.093.84-.56.84l-3.363.187c-.093-.467.094-.934.56-1.027l1.027-.28V9.81l-1.306-.187c-.093-.466.186-.933.746-.933l3.55-.28 4.296 6.537V9.437l-1.213-.187c-.094-.467.28-.934.746-.934l3.17-.187z" />
      </svg>
    ),
  },
  {
    id: 'core',
    label: 'Butterfly',
    isCenter: true,
    icon: (
      <img
        src="/butterflylogo.png"
        alt=""
        className="cta-hub-center-logo"
        aria-hidden="true"
        draggable={false}
      />
    ),
  },
  {
    id: 'drive',
    label: 'Drive',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 4h6l6.5 11.2-3 5.3H5.5l-3-5.3L9 4z" />
        <path d="M9 4l7.5 13" />
        <path d="M15 4l-7.5 13" />
        <path d="M4.5 15.2h15" />
      </svg>
    ),
  },
  {
    id: 'sql',
    label: 'Vector DB',
    icon: <Database size={20} strokeWidth={1.85} aria-hidden="true" />,
  },
  {
    id: 'web',
    label: 'Web URL',
    icon: <Globe size={20} strokeWidth={1.85} aria-hidden="true" />,
  },
  {
    id: 'plugins',
    label: 'Plugins',
    icon: <Blocks size={20} strokeWidth={1.85} aria-hidden="true" />,
  },
]

const CTA_HIGHLIGHTS = [
  'Google Drive & Web URLs',
  'Hybrid BM25 + Vector',
  'Inline Citations',
]

export default function IntegrationCTA() {
  return (
    <section className="cta-section integration-cta-section" data-nav-theme="dark">
      <div className="integration-cta-container">
        <div className="cta-monochrome-grid-bg" aria-hidden="true" />
        <span className="cta-corner-tick cta-corner-tl" aria-hidden="true" />
        <span className="cta-corner-tick cta-corner-tr" aria-hidden="true" />
        <span className="cta-corner-tick cta-corner-bl" aria-hidden="true" />
        <span className="cta-corner-tick cta-corner-br" aria-hidden="true" />

        <div className="integration-cta-layout">
          {/* Left Column: Editorial Monochrome Copy & Actions */}
          <div className="cta-copy-col">
            <div className="cta-kicker">
              <span className="cta-kicker-dot" aria-hidden="true" />
              <span>Unified Knowledge &amp; Plugins</span>
            </div>

            <h2 className="integration-cta-title">
              All types of integration.
              <span className="cta-title-muted">One workspace.</span>
            </h2>

            <p className="integration-cta-subtitle">
              Connect your documents, Google Drive folders, web sources, and developer plugins in seconds — grounded with verifiable answers.
            </p>

            <div className="cta-actions">
              <Link to="/data" className="cta-btn-primary">
                <span>Get Started</span>
                <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </Link>
              <Link to="/plugins" className="cta-btn-secondary">
                <span>See all integrations</span>
                <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>

            <ul className="cta-highlights-list">
              {CTA_HIGHLIGHTS.map((item) => (
                <li key={item} className="cta-highlight-item">
                  <span className="cta-highlight-check" aria-hidden="true">
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: Monochrome 3x3 Integration Hub */}
          <div className="cta-visual-col">
            <div className="cta-hub-panel">
              <div className="cta-hub-connectors" aria-hidden="true">
                <svg viewBox="0 0 360 300" preserveAspectRatio="none">
                  <line x1="60" y1="50" x2="180" y2="150" className="cta-beam-line" />
                  <line x1="180" y1="50" x2="180" y2="150" className="cta-beam-line" />
                  <line x1="300" y1="50" x2="180" y2="150" className="cta-beam-line" />
                  <line x1="60" y1="150" x2="180" y2="150" className="cta-beam-line cta-beam-dashed" />
                  <line x1="300" y1="150" x2="180" y2="150" className="cta-beam-line cta-beam-dashed" />
                  <line x1="60" y1="250" x2="180" y2="150" className="cta-beam-line" />
                  <line x1="180" y1="250" x2="180" y2="150" className="cta-beam-line" />
                  <line x1="300" y1="250" x2="180" y2="150" className="cta-beam-line" />
                </svg>
              </div>

              <div className="cta-hub-grid" aria-hidden="true">
                {INTEGRATION_NODES.map((node) => (
                  <div
                    key={node.id}
                    className={`cta-hub-node${node.isCenter ? ' is-center' : ''}`}
                  >
                    <div className="cta-hub-node-icon">{node.icon}</div>
                    <span className="cta-hub-node-label">{node.label}</span>
                  </div>
                ))}
              </div>

              <div className="cta-hub-footer">
                <span className="cta-hub-status">
                  <span className="cta-status-pulse" aria-hidden="true" />
                  Ready to connect
                </span>
                <span className="cta-hub-tags">Docs · Drive · Web · Code</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
