import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../layout/Footer.jsx'
import '../styles/terms-of-service.css'

const updated = 'September 29, 2026'

const pageData = {
  title: 'Terms of Service',
  updatedDate: `Last Updated ${updated}`,
  intro: [
    'These Terms of Service ("Terms") govern your access to and use of Butterfly’s document-grounded answer workspace, APIs, and web services. By creating an account or using Butterfly, you agree to be bound by these Terms.',
    'If you are accessing the Services on behalf of a company or legal entity, you represent and warrant that you have authority to bind that entity to these Terms.',
  ],
  sections: [
    {
      id: 'about-terms',
      title: 'About Butterfly Services',
      paragraphs: [
        'Butterfly provides a platform allowing users to index source documents, configure embeddings, and generate answers with citations. You may use Butterfly only in compliance with applicable law and these Terms.',
      ],
    },
    {
      id: 'accounts-security',
      title: 'Accounts and Security',
      paragraphs: [
        'You are responsible for maintaining the confidentiality of your credentials and account sessions. Provide accurate registration details and notify us immediately of any suspected unauthorized access.',
      ],
    },
    {
      id: 'user-content',
      title: 'Your Content and Intellectual Property',
      paragraphs: [
        'You retain full ownership and intellectual property rights in the documents, files, and queries you submit to Butterfly. You grant Butterfly only the limited license required to process, embed, and retrieve your data to provide the Services.',
      ],
    },
    {
      id: 'generated-answers',
      title: 'Model-Generated Answers and Citations',
      paragraphs: [
        'Butterfly generates responses grounded in retrieved source passages. While designed to minimize hallucinations, generated answers may still contain inaccuracies. Always review cited source passages before making consequential decisions.',
      ],
    },
    {
      id: 'acceptable-use',
      title: 'Acceptable Use Policy',
      paragraphs: [
        'You agree not to probe other tenants’ partitions, attempt to bypass access controls, upload malicious scripts, scrape unauthorized data, or deploy abusive automated traffic.',
      ],
    },
    {
      id: 'availability-changes',
      title: 'Service Availability and Modifications',
      paragraphs: [
        'We continuously improve the Butterfly platform. We reserve the right to modify, suspend, or discontinue features to safeguard users or comply with applicable laws.',
      ],
    },
    {
      id: 'contact-us',
      title: 'Contact Us',
      paragraphs: [
        'If you have questions about these Terms, please contact us at legal@butterfly.ai or write to Butterfly Inc.',
      ],
    },
    {
      id: 'previous-versions',
      title: 'Previous Versions',
      paragraphs: [
        'The previous versions of our Terms of Service are listed below:',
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

export default function TermsOfService() {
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
                  <Link to="/terms" className="active">Terms</Link>
                  <span className="nav-dot" aria-hidden="true">·</span>
                  <Link to="/cookies">Cookies</Link>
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
