import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../layout/Footer.jsx'
import usePageSeo from '../lib/usePageSeo.js'
import '../styles/cookie-policy.css'

const updated = 'November 2026'

const pageData = {
  title: 'Cookie Policy',
  updatedDate: `Last Updated ${updated}`,
  intro: [
    'This Cookie Policy explains how Butterfly uses cookies, session tokens, and local browser storage technologies to provide an authenticated, secure, and responsive document intelligence workspace.',
    'Privacy Commitment: Butterfly does NOT deploy third-party advertising cookies, cross-site tracking beacons, or commercial marketing pixels.',
  ],
  sections: [
    {
      id: 'what-are-cookies',
      title: '1. What Are Cookies and Local Storage?',
      paragraphs: [
        'Cookies are small data files placed on your device by websites you visit. They are widely used to make web applications function efficiently and securely.',
        'In addition to cookies, Butterfly uses modern browser Web Storage (localStorage) to preserve non-sensitive display preferences without transmitting them across the network on every request.',
      ],
    },
    {
      id: 'essential-cookies',
      title: '2. Essential Authentication Cookies',
      paragraphs: [
        'Butterfly requires strictly essential session cookies to function. These include:',
        '• Session Token Cookie: When you sign in, Butterfly sets a secure, signed HTTP-only session cookie. This cookie confirms your identity across page navigations and ensures protected document workspace and chat routes are accessible only to you.',
        '• Cookie Attributes: Our session cookies are configured with SameSite=Lax and Secure flags, preventing unauthorized transmission across third-party domains.',
      ],
    },
    {
      id: 'security-csrf-tokens',
      title: '3. Security and Anti-CSRF Protection',
      paragraphs: [
        'To protect your documents and account against Cross-Site Request Forgery (CSRF) attacks, Butterfly sets cryptographic anti-forgery tokens.',
        'These tokens verify that document upload requests, indexing triggers, and chat messages originate directly from your authenticated browser session rather than an external origin.',
      ],
    },
    {
      id: 'local-browser-storage',
      title: '4. Local Browser Storage (localStorage)',
      paragraphs: [
        'We use client-side localStorage to remember non-sensitive UI settings and improve interface responsiveness:',
        '• UI Theme Preference: Saves your dark/light theme choice.',
        '• Sidebar State: Remembers whether the workspace navigation sidebar is expanded or collapsed.',
        '• Active Thread Selection: Caches the currently selected chat thread ID for seamless page reloads.',
        'No uploaded documents, raw text chunks, or vector embeddings are stored in localStorage; all knowledge assets remain securely isolated in our backend ChromaDB and database storage.',
      ],
    },
    {
      id: 'third-party-auth-cookies',
      title: '5. Third-Party Authentication Cookies',
      paragraphs: [
        'If you choose to authenticate via Google OAuth or sync files via the Google Drive picker, Google may set cookies necessary to authenticate your Google identity and render the file picker dialog.',
        'These cookies are governed directly by Google’s Privacy and Cookie Policies.',
      ],
    },
    {
      id: 'no-advertising-trackers',
      title: '6. Zero Advertising and Tracking Trackers',
      paragraphs: [
        'Butterfly does not partner with third-party ad networks, telemetry trackers, or marketing analytics platforms.',
        'We never sell your browsing activity or document queries to commercial brokers.',
      ],
    },
    {
      id: 'managing-cookies',
      title: '7. How to Manage and Disable Cookies',
      paragraphs: [
        'You can manage, restrict, or clear cookies through your browser settings (Chrome, Firefox, Safari, Edge).',
        'Please note: Because our session cookies are strictly necessary for user authentication and tenant isolation, disabling cookies will prevent you from signing in or accessing the Butterfly workspace.',
      ],
    },
    {
      id: 'policy-updates-contact',
      title: '8. Updates and Contact',
      paragraphs: [
        'We may update this Cookie Policy as our platform features evolve. Updates will be reflected on this page with a revised "Last Updated" date.',
        'For questions regarding our use of cookies and storage technologies, please contact privacy@butterfly.ai or visit https://github.com/codewithdhruba01/Butterfly.',
      ],
    },
  ],
}

function GridCross({ className = '' }) {
  return (
    <svg
      className={`grid-crosshair ${className}`}
      width="17"
      height="17"
      viewBox="0 0 17 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="8.5" y1="0" x2="8.5" y2="17" stroke="currentColor" strokeWidth="1" shapeRendering="crispEdges" />
      <line x1="0" y1="8.5" x2="17" y2="8.5" stroke="currentColor" strokeWidth="1" shapeRendering="crispEdges" />
    </svg>
  )
}

export default function CookiePolicy() {
  const [activeSectionId, setActiveSectionId] = useState('')
  usePageSeo({
    title: 'Cookie Policy - Butterfly',
    description:
      'Details on essential session cookies, anti-CSRF protection, and local preferences in Butterfly.',
    path: '/cookies',
    image: '/og/cookie.webp',
    imageAlt: 'Butterfly Cookie Policy preview',
  })

  const tocItems = useMemo(() => {
    const items = []
    pageData.sections.forEach((sec) => {
      items.push({ id: sec.id, title: sec.title, level: 1 })
      if (sec.subsections) {
        sec.subsections.forEach((sub) => {
          items.push({ id: sub.id, title: sub.title, level: 2 })
        })
      }
    })
    return items
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180
      for (let i = tocItems.length - 1; i >= 0; i--) {
        const el = document.getElementById(tocItems[i].id)
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSectionId(tocItems[i].id)
          return
        }
      }
      if (tocItems.length > 0) {
        setActiveSectionId(tocItems[0].id)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [tocItems])

  const handleTocClick = (e, id) => {
    e.preventDefault()
    const target = document.getElementById(id)
    if (target) {
      const headerOffset = 80
      const elementPosition = target.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      })
      window.history.pushState(null, '', `#${id}`)
      setActiveSectionId(id)
    }
  }

  return (
    <div className="legal-vercel-page" data-nav-theme="dark">
      {/* Background Ambience */}
      <div className="legal-ambient-glow" aria-hidden="true" />

      <main className="legal-vercel-shell">
        {/* Blueprint Framing Container with Grid Lines & Crosshairs */}
        <div className="vercel-grid-box">
          <GridCross className="crosshair-tl" />
          <GridCross className="crosshair-tr" />
          <GridCross className="crosshair-bl" />
          <GridCross className="crosshair-br" />

          {/* Section 1: Hero Header */}
          <header className="vercel-blueprint-header">
            <div className="blueprint-header-row row-top-spacer">
              <div className="blueprint-cell cell-left-gutter" />
              <div className="blueprint-cell cell-center" />
              <div className="blueprint-cell cell-right-gutter" />
            </div>

            <div className="blueprint-header-row row-title-box">
              <div className="blueprint-cell cell-left-gutter" />
              <div className="blueprint-cell cell-center cell-title-content">
                <h1>{pageData.title}</h1>
              </div>
              <div className="blueprint-cell cell-right-gutter" />
            </div>

            <div className="blueprint-header-row row-date-bar">
              <div className="blueprint-cell cell-left-gutter" />
              <div className="blueprint-cell cell-center cell-date-content">
                <span>{pageData.updatedDate}</span>
              </div>
              <div className="blueprint-cell cell-right-gutter" />
            </div>
          </header>

          {/* Main 2-Column Content Body */}
          <div className="vercel-body-grid">
            <GridCross className="crosshair-date-bottom-left" />
            <GridCross className="crosshair-date-bottom-right" />
            <GridCross className="crosshair-divider-top" />
            <GridCross className="crosshair-divider-bottom" />

            {/* Left Column: Content */}
            <article className="vercel-content-col">
              <div className="legal-intro-block">
                {pageData.intro.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              {pageData.sections.map((section) => (
                <section key={section.id} id={section.id} className="vercel-section-block">
                  <h2>{section.title}</h2>

                  {section.paragraphs &&
                    section.paragraphs.map((p, idx) => {
                      if (p.includes('privacy@butterfly.ai') || p.includes('legal@butterfly.ai')) {
                        const parts = p.split(/(privacy@butterfly\.ai|legal@butterfly\.ai)/)
                        return (
                          <p key={idx}>
                            {parts.map((part, pIdx) =>
                              part.includes('@') ? (
                                <a key={pIdx} href={`mailto:${part}`} className="vercel-blue-link">
                                  {part}
                                </a>
                              ) : (
                                part
                              )
                            )}
                          </p>
                        )
                      }
                      if (p.includes('\n')) {
                        return (
                          <div key={idx} className="legal-address-block">
                            {p.split('\n').map((line, lIdx) => (
                              <div key={lIdx}>{line}</div>
                            ))}
                          </div>
                        )
                      }
                      return <p key={idx}>{p}</p>
                    })}

                  {section.subsections &&
                    section.subsections.map((sub) => (
                      <div key={sub.id} id={sub.id} className="vercel-subsection-block">
                        <h3>{sub.title}</h3>
                        {sub.paragraphs.map((subP, sIdx) => (
                          <p key={sIdx}>{subP}</p>
                        ))}
                      </div>
                    ))}

                  {section.versions && (
                    <div className="vercel-versions-block">
                      <ul className="vercel-versions-list">
                        {section.versions.map((ver, vIdx) => (
                          <li key={vIdx}>
                            <a href={ver.href} className="vercel-blue-link">
                              {ver.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                      {section.effectiveDate && (
                        <p className="vercel-effective-date">{section.effectiveDate}</p>
                      )}
                    </div>
                  )}
                </section>
              ))}

              {/* Policy Footer Links */}
              <div className="vercel-policy-footer-row">
                <span className="policy-footer-label">Legal Policies:</span>
                <nav aria-label="Legal policies" className="policy-footer-nav">
                  <Link to="/privacy">Privacy</Link>
                  <span className="nav-dot" aria-hidden="true">·</span>
                  <Link to="/terms">Terms</Link>
                  <span className="nav-dot" aria-hidden="true">·</span>
                  <Link to="/cookies" className="active">Cookies</Link>
                </nav>
              </div>
            </article>

            {/* Right Column: Sticky TOC */}
            <aside className="vercel-sidebar-col" aria-label="Table of contents">
              <div className="vercel-sticky-toc">
                <p className="toc-headline">On this page</p>
                <nav className="toc-links-nav">
                  {tocItems.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => handleTocClick(e, item.id)}
                      className={`toc-link ${item.level === 2 ? 'is-sub' : ''} ${
                        activeSectionId === item.id ? 'active' : ''
                      }`}
                    >
                      {item.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
