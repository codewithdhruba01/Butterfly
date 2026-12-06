import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../layout/Footer.jsx'
import usePageSeo from '../lib/usePageSeo.js'
import '../styles/privacy-policy.css'

const updated = 'November 2026'

const pageData = {
  title: 'Privacy Policy',
  updatedDate: `Last Updated ${updated}`,
  intro: [
    'Welcome to Butterfly. We develop an open-source retrieval-augmented generation (RAG) workspace designed to help individuals and teams index documents, websites, and Google Drive files into cited, streaming answers.',
    'We believe privacy is fundamental to document intelligence. Your uploaded source documents, extracted text passages, mathematical vector embeddings, and conversation histories are your property. This Privacy Policy details the types of information Butterfly collects, how that data is processed within our retrieval pipeline, how tenant isolation is maintained, and your rights over your data.',
    'By accessing or using Butterfly (the "Platform" or "Services"), you acknowledge and accept the data handling practices described in this Privacy Policy.',
  ],
  sections: [
    {
      id: 'about-butterfly',
      title: 'About the Butterfly Platform',
      paragraphs: [
        'Butterfly is a private knowledge workspace and retrieval-augmented question answering application. The platform ingests supported file types (PDF, DOCX, TXT), static web URLs, and Google Drive documents, segments content into searchable chunks, generates dense semantic embeddings alongside sparse BM25 indices, and queries configured language models to deliver accurate, source-cited responses.',
        'Core Privacy Principle: Butterfly does NOT use your private documents, parsed excerpts, vector embeddings, or chat interactions to train, fine-tune, or improve public foundation models.',
      ],
    },
    {
      id: 'information-we-collect',
      title: 'Information We Collect',
      paragraphs: [
        'We collect only the information required to authenticate your account, maintain your document index, execute search queries, and operate the platform securely.',
      ],
      subsections: [
        {
          id: 'account-and-identity',
          title: 'Account and Authentication Data',
          paragraphs: [
            '• Credentials: When you register locally, we collect your username, email address, and a cryptographically salted and hashed password.',
            '• OAuth Identity: When you sign in with Google OAuth, we receive your verified email address, name, and basic profile identifier. We do not receive or store your Google account password.',
          ],
        },
        {
          id: 'workspace-content',
          title: 'Workspace Content and Uploaded Documents',
          paragraphs: [
            '• Source Documents: Files you upload directly (PDF, DOCX, TXT, Markdown, CSV) and public web URLs you submit for ingestion.',
            '• Text Passages & Chunks: Content extracted, parsed, cleaned, and partitioned into discrete passages for search indexing.',
            '• Vector Embeddings: Numerical vector representations computed from your document chunks and stored in our ChromaDB vector database.',
            '• Chat Threads & Prompts: User queries, questions, conversation history, model-generated responses, and citation metadata.',
          ],
        },
        {
          id: 'integrations-data',
          title: 'Connected Integrations (Google Drive)',
          paragraphs: [
            '• Restricted File Access: If you enable Google Drive sync, Butterfly accesses only the specific files you choose to import via the Drive file picker. We never read, index, or catalogue unrelated personal files in your Google Drive.',
            '• Secure Token Storage: OAuth tokens required to sync selected Drive files are encrypted at rest using industry-standard AES-256 encryption.',
          ],
        },
        {
          id: 'technical-diagnostics',
          title: 'Technical and Session Telemetry',
          paragraphs: [
            '• Diagnostic Logs: Temporary operational logs including client IP address, browser type, request timestamps, and API latencies strictly for troubleshooting, performance monitoring, and rate-limiting.',
            '• Client Sessions: HTTP-only session identifiers and CSRF security tokens required to maintain authenticated sessions without exposing credentials to client scripts.',
          ],
        },
      ],
    },
    {
      id: 'how-we-use-information',
      title: 'How We Process and Use Your Information',
      paragraphs: [
        'We use your data solely to deliver and protect the Butterfly workspace:',
        '• Document Indexing & Hybrid Retrieval: Extracting textual content, generating embeddings in ChromaDB, maintaining BM25 indices, and fusing dense and keyword results via Reciprocal Rank Fusion (RRF).',
        '• Answer Generation: Assembling contextual prompts consisting of your query and top-ranked document excerpts, and sending them to your chosen LLM provider to stream back an answer with inline citations.',
        '• Tenant Scoping: Ensuring that search queries only retrieve passages from collections and workspaces owned by your authenticated user ID.',
        '• Security & Abuse Prevention: Detecting unauthorized access, mitigating denial-of-service attempts, and enforcing API rate limits.',
        'We do NOT sell, rent, monetize, or disclose your personal data or document contents to advertisers, data brokers, or third parties.',
      ],
    },
    {
      id: 'ai-models-and-subprocessors',
      title: 'AI Models and Subprocessor Protections',
      paragraphs: [
        'To stream grounded answers, Butterfly transmits your search query and the most relevant retrieved passages to configured LLM inference providers (such as AgentRouter, Google Gemini, OpenAI, or user-configured self-hosted backends).',
        '• Zero Model Training: Enterprise API agreements and terms with our supported model providers explicitly prohibit using API input or completion data to train public foundation models.',
        '• Ephemeral Inference: Data sent to model provider APIs is processed ephemerally solely to generate your response.',
      ],
    },
    {
      id: 'data-isolation-security',
      title: 'Tenant Isolation and Data Security',
      paragraphs: [
        'We enforce strict architectural safeguards to protect customer data:',
        '• User-Scoped Partitions: Vector collections in ChromaDB and database records in PostgreSQL/SQLite are segmented strictly by user ID. One user cannot search, retrieve, or view another user’s knowledge base.',
        '• Encryption: Data in transit is protected using TLS 1.3 encryption. OAuth refresh credentials and stored secrets are encrypted at rest.',
        '• Session Hardening: Authentication tokens are delivered via secure, HTTP-only, SameSite=Lax cookies, complemented by anti-CSRF token verification.',
      ],
    },
    {
      id: 'data-retention-and-deletion',
      title: 'Data Retention and Deletion',
      paragraphs: [
        'You have full control over your data in Butterfly:',
        '• Document Deletion: When you delete a document source, all parsed text chunks, metadata, and corresponding ChromaDB vector embeddings are permanently removed.',
        '• Thread Deletion: Deleting a chat thread permanently purges all conversation history, citations, and message records from the database.',
        '• Account Deletion: If you delete your account, all associated knowledge sources, vectors, threads, and credentials are permanently wiped from the active database.',
      ],
    },
    {
      id: 'open-source-self-hosting',
      title: 'Open Source and Self-Hosting',
      paragraphs: [
        'Butterfly is an open-source project licensed under the Apache 2.0 license. If you deploy Butterfly on your own self-hosted infrastructure (e.g., via Docker, Hugging Face, or local bare metal), all database storage, Chroma vector databases, and document files remain entirely within your private environment.',
        'In self-hosted deployments, you control your own API keys, database backups, and network access boundaries.',
      ],
    },
    {
      id: 'your-privacy-rights',
      title: 'Your Privacy Rights',
      paragraphs: [
        'Regardless of your location, Butterfly supports the following privacy rights:',
        '• Right to Access: View and inspect all indexed sources, citations, and conversation logs.',
        '• Right to Erasure: Permanently delete individual sources, chat conversations, or your full account at any time.',
        '• Right to Revoke Access: Disconnect Google Drive or any connected cloud provider at any time directly through the interface.',
      ],
    },
    {
      id: 'contact-us',
      title: 'Contact and Inquiries',
      paragraphs: [
        'If you have questions, feedback, or privacy concerns regarding Butterfly, please reach out to us at privacy@butterfly.ai or visit our project repository at https://github.com/codewithdhruba01/Butterfly.',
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

export default function PrivacyPolicy() {
  const [activeSectionId, setActiveSectionId] = useState('')
  usePageSeo({
    title: 'Privacy Policy - Butterfly',
    description:
      'How Butterfly handles your documents, Google Drive sync, vector embeddings, and session authentication.',
    path: '/privacy',
    image: '/og/privacy.webp',
    imageAlt: 'Butterfly Privacy Policy preview',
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
                  <Link to="/privacy" className="active">Privacy</Link>
                  <span className="nav-dot" aria-hidden="true">·</span>
                  <Link to="/terms">Terms</Link>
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
