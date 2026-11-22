import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../layout/Footer.jsx'
import '../styles/cookie-policy.css'

const updated = 'September 29, 2026'

const pageData = {
  title: 'Cookie Policy',
  updatedDate: `Last Updated ${updated}`,
  intro: [
    'This Cookie Policy explains how Butterfly uses cookies and similar storage technologies to authenticate users, maintain security, and remember non-sensitive display preferences.',
    'We do not deploy third-party advertising cookies, cross-site trackers, or marketing beacons.',
  ],
  sections: [
    {
      id: 'essential-cookies',
      title: 'Essential Session Cookies',
      paragraphs: [
        'After authentication, Butterfly sets a signed, HTTP-only session cookie. This cookie ensures you stay signed in and verifies that protected workspace requests originate from your authenticated session.',
      ],
    },
    {
      id: 'security-tokens',
      title: 'Security and CSRF Protection Tokens',
      paragraphs: [
        'Authenticated sessions receive anti-forgery CSRF tokens to protect workspace operations against cross-site attack vectors. These tokens are essential for application security.',
      ],
    },
    {
      id: 'local-preferences',
      title: 'Local Display Preferences',
      paragraphs: [
        'The interface stores non-sensitive display settings (such as UI theme and sidebar collapse states) in your local browser storage. Chat conversations, source metadata, and document vector embeddings are kept securely on the account-scoped backend.',
      ],
    },
    {
      id: 'third-party-auth',
      title: 'Third-Party Authentication Cookies',
      paragraphs: [
        'When signing in via Google, you interact with Google’s authentication service. Google may set cookies in accordance with its privacy policies.',
      ],
    },
    {
      id: 'managing-cookies',
      title: 'Managing Your Cookie Preferences',
      paragraphs: [
        'You can manage or clear cookies through your browser settings. Please note that disabling essential session cookies will prevent access to authenticated workspace features.',
      ],
    },
    {
      id: 'contact-us',
      title: 'Contact Us',
      paragraphs: [
        'If you have questions regarding our use of cookies, contact us at privacy@butterfly.ai.',
      ],
    },
    {
      id: 'previous-versions',
      title: 'Previous Versions',
      paragraphs: [
        'The previous versions of our Cookie Policy are listed below:',
      ],
      versions: [
        { label: 'March 15, 2025', href: '#previous-versions' },
        { label: 'April 23, 2026', href: '#previous-versions' },
        { label: 'September 29, 2026', href: '#previous-versions' },
      ],
      effectiveDate: `Effective Date: ${updated}`,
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
