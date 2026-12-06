import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../layout/Footer.jsx'
import usePageSeo from '../lib/usePageSeo.js'
import '../styles/terms-of-service.css'

const updated = 'November 2026'

const pageData = {
  title: 'Terms of Service',
  updatedDate: `Last Updated ${updated}`,
  intro: [
    'Welcome to Butterfly. These Terms of Service ("Terms") govern your access to and use of Butterfly’s document intelligence workspace, retrieval-augmented generation (RAG) platform, APIs, and associated web services.',
    'By creating an account, connecting data sources, or interacting with the Butterfly application, you agree to comply with and be bound by these Terms. If you do not agree, you must discontinue use of the platform immediately.',
  ],
  sections: [
    {
      id: 'about-services',
      title: '1. The Butterfly Platform',
      paragraphs: [
        'Butterfly provides a retrieval-augmented generation platform enabling users to upload and index documents (PDF, DOCX, TXT, Markdown, CSV), fetch public web URLs, and sync selected Google Drive files into private, searchable knowledge bases.',
        'The service integrates ChromaDB vector search, BM25 keyword matching, cross-encoder reranking, and language model inference to deliver grounded responses with verifiable source citations.',
      ],
    },
    {
      id: 'accounts-security',
      title: '2. Accounts and Authentication',
      paragraphs: [
        '• Eligibility: You must be at least 18 years old or the legal age of digital consent in your jurisdiction to use Butterfly.',
        '• Credential Security: You are responsible for safeguarding your login credentials and maintaining the confidentiality of your account. You agree to notify us immediately of any suspected unauthorized access.',
        '• Accurate Information: You agree to provide accurate, truthful account details during registration and keep your profile information up to date.',
      ],
    },
    {
      id: 'user-content-ownership',
      title: '3. Your Documents and Intellectual Property',
      paragraphs: [
        '• Ownership Retention: You retain 100% ownership, copyright, and intellectual property rights in all documents, files, text, and queries you submit to Butterfly.',
        '• Limited Technical License: You grant Butterfly only the limited, non-exclusive license strictly necessary to extract, chunk, generate embeddings for, store, and retrieve your content to provide the search and Q&A features you request.',
        '• No Model Training: Butterfly does not use your private documents, search queries, or chat history to train public foundation models.',
      ],
    },
    {
      id: 'ai-disclaimer',
      title: '4. AI-Generated Answers and Citation Verification',
      paragraphs: [
        '• Grounded Generation: Butterfly is designed to ground its answers in your retrieved document passages and presents inline citations so you can inspect source evidence.',
        '• Independent Verification Required: While retrieval-augmented generation significantly reduces hallucinations, language models may still synthesize incomplete, inaccurate, or outdated statements. AI-generated answers do not constitute legal, medical, financial, or certified professional advice.',
        '• User Responsibility: You are solely responsible for reviewing and verifying cited source passages before making critical operational, financial, or business decisions.',
      ],
    },
    {
      id: 'acceptable-use',
      title: '5. Acceptable Use Policy',
      paragraphs: [
        'You agree not to misuse the Butterfly platform. Specifically, you must not:',
        '• Upload malicious files, viruses, trojans, or documents containing harmful scripts.',
        '• Execute prompt injection attacks or adversarial inputs intended to breach backend isolation or manipulate underlying LLM safety policies.',
        '• Attempt to access, inspect, or query another user’s tenant collection, vector index, or conversation threads.',
        '• Circumvent rate limits, automate abusive scraping, or launch denial-of-service attacks against Butterfly infrastructure.',
        '• Ingest content in violation of third-party intellectual property rights, non-disclosure agreements, or applicable laws.',
      ],
    },
    {
      id: 'third-party-integrations',
      title: '6. Third-Party Integrations and APIs',
      paragraphs: [
        '• Google Drive: By connecting Google Drive, you authorize Butterfly to fetch only the specific files you select. Access is governed by Google’s API terms and privacy policies.',
        '• LLM Providers: Answer synthesis relies on configured AI providers (AgentRouter, Google Gemini, OpenAI). Service latency, rate limits, and model uptime may be subject to third-party availability.',
      ],
    },
    {
      id: 'service-modifications',
      title: '7. Service Availability and Modifications',
      paragraphs: [
        'We continuously develop and enhance Butterfly. We reserve the right to update, modify, or discontinue features, APIs, or model integrations to improve performance, maintain security, or comply with legal requirements.',
      ],
    },
    {
      id: 'open-source-license',
      title: '8. Open Source Terms',
      paragraphs: [
        'The core Butterfly codebase is distributed under the Apache License, Version 2.0. In the event of any conflict between these Terms of Service (governing the hosted cloud application) and the Apache 2.0 license, the Apache 2.0 license shall govern the underlying open-source software source code.',
      ],
    },
    {
      id: 'disclaimer-liability',
      title: '9. Disclaimer of Warranties and Limitation of Liability',
      paragraphs: [
        '• "AS IS" Provision: The Butterfly platform is provided on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind, whether express or implied.',
        '• Limitation of Liability: To the maximum extent permitted by applicable law, Butterfly and its contributors shall not be liable for any indirect, incidental, punitive, or consequential damages arising from your use or inability to use the platform, including data loss or reliance on AI outputs.',
      ],
    },
    {
      id: 'contact-us',
      title: '10. Contact Information',
      paragraphs: [
        'If you have questions regarding these Terms of Service, please contact us at legal@butterfly.ai or visit our project repository at https://github.com/codewithdhruba01/Butterfly.',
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

export default function TermsOfService() {
  const [activeSectionId, setActiveSectionId] = useState('')
  usePageSeo({
    title: 'Terms of Service - Butterfly',
    description:
      'Terms governing access to and use of the Butterfly AI knowledge workspace and retrieval services.',
    path: '/terms',
    image: '/og/terms.webp',
    imageAlt: 'Butterfly Terms of Service preview',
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
                      if (p.includes('legal@butterfly.ai') || p.includes('privacy@butterfly.ai')) {
                        const parts = p.split(/(legal@butterfly\.ai|privacy@butterfly\.ai)/)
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
