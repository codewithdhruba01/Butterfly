import { useEffect, useState, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import SiteFooter from './SiteFooter.jsx'
import '../styles/legal.css'

const updated = 'September 29, 2026'

const legalData = {
  privacy: {
    title: 'Privacy Policy',
    updatedDate: `Last Updated ${updated}`,
    intro: [
      "At Butterfly, we respect customers' need for privacy. We offer our Sites and Services (defined below) to customers and users either directly or via a reseller. Where we refer to \"Customers\" in this Privacy Policy, we refer to customers that have entered into an agreement with us or our resellers to use the Services (each, an \"Agreement\"). Each Customer's respective website users or applicable visitors are referred to as their \"End Users.\"",
      "By using or accessing our Sites and Services in any manner, you accept the practices and policies outlined in this Privacy Policy and you acknowledge that we may process and share your information.",
    ],
    sections: [
      {
        id: 'about-butterfly',
        title: 'About Butterfly Products and Services',
        paragraphs: [
          'Butterfly provides an enterprise-ready document intelligence workspace and retrieval-augmented question answering platform. Our services enable teams to securely index, search, and analyze private knowledge bases—including PDFs, DOCX, Markdown, static URLs, and Google Drive files—using advanced language models.',
          'Our architecture is engineered with strict tenant isolation. Your uploaded documents, extracted textual passages, and mathematical vector embeddings are stored in user-scoped partitions. Butterfly never uses your proprietary documents, vector embeddings, or queries to train public foundation models.',
        ],
      },
      {
        id: 'applicability',
        title: 'Applicability',
        paragraphs: [
          'This Privacy Policy applies to personal data and customer content processed across Butterfly web interfaces, APIs, client applications, and connected integrations. It does not apply to third-party software, applications, or external cloud services that you independently choose to link or access.',
        ],
      },
      {
        id: 'information-we-collect',
        title: 'Information We Collect',
        paragraphs: [
          'We collect information necessary to operate, authenticate, and secure your document workspaces. Depending on how you interact with Butterfly, we collect information across the following categories:',
        ],
        subsections: [
          {
            id: 'that-you-provide-directly',
            title: 'That You Provide Directly',
            paragraphs: [
              '• Account Credentials: When you create an account, we collect your name, verified email address, authentication provider ID, and securely hashed passwords when local authentication is used.',
              '• Prompts and Workspace Queries: Questions submitted to the assistant, conversation history, and feedback ratings.',
              '• Workspace Documents: Uploaded source files (PDFs, DOCX, Markdown), static web URLs, and Google Drive selections along with extracted passages and source metadata.',
            ],
          },
          {
            id: 'from-third-parties',
            title: 'From Third Parties',
            paragraphs: [
              '• Authentication Providers: When you sign in with Google OAuth, we receive your authentication identity and verified email address.',
              '• Google Drive Integration: If you connect Google Drive, we access only the specific files you select for ingestion. We do not inspect or index unrelated files in your Drive.',
            ],
          },
          {
            id: 'from-customers',
            title: 'From Customers',
            paragraphs: [
              'Where an organization deploys Butterfly for their team, that Customer may provide account provisioning lists, organizational email domains, and workspace permissions governing their End Users.',
            ],
          },
          {
            id: 'automatically',
            title: 'Automatically',
            paragraphs: [
              '• Diagnostic Telemetry: We log IP addresses, browser user agent, device operating system, request latencies, and diagnostic logs strictly to maintain uptime and prevent abusive traffic.',
              '• Session Cookies: Signed HTTP-only session cookies and CSRF security tokens required to secure your authenticated workspace.',
            ],
          },
        ],
      },
      {
        id: 'how-we-use-information',
        title: 'How We Use Information',
        paragraphs: [
          'We process your data strictly to deliver, maintain, and safeguard the Butterfly Services. Specifically:',
          '• Document Indexing & Retrieval: Parsing text, generating vector embeddings, and retrieving relevant source chunks for grounded answer generation.',
          '• Session Authentication: Maintaining secure HTTP-only signed sessions and validating CSRF security tokens.',
          '• Service Integrity: Protecting user accounts against unauthorized access, malicious attacks, scraping, and abusive traffic.',
          'Butterfly does not sell, rent, or broker your personal information or document contents to data brokers, advertisers, or third parties under any circumstances.',
        ],
      },
      {
        id: 'how-we-retain-information',
        title: 'How We Retain Information',
        paragraphs: [
          'We retain your personal data, workspace documents, vector embeddings, and conversation histories only for as long as your account remains active or as needed to provide the Services.',
          'When you delete a document source or remove a conversation thread, the corresponding database records and vector index entries are permanently purged from active storage partitions. Server log archives are rotated and purged within standard operational retention windows.',
        ],
      },
      {
        id: 'how-we-disclose-information',
        title: 'How We Disclose Information',
        paragraphs: [
          'We disclose personal data and document excerpts only under strict confidentiality and operational safeguards:',
          '• Model Infrastructure Subprocessors: Generative AI completions require sending prompt text and retrieved document snippets to configured model providers (such as Google Cloud Vertex AI, OpenAI, or Anthropic). These subprocessors are bound by enterprise agreements prohibiting the use of customer data for model training.',
          '• Legal Compliance: We may disclose information only if required by a valid, legally enforceable court order, subpoena, or applicable statutory obligation.',
        ],
      },
      {
        id: 'how-we-secure-information',
        title: 'How We Secure Information',
        paragraphs: [
          'We enforce modern defense-in-depth security standards to protect your documents and credentials:',
          '• Cryptographic Isolation: Every customer’s vector collections and embeddings are partitioned with account-scoped tenant boundaries.',
          '• Encryption Standards: All data in transit is protected using TLS 1.3 encryption, and persisted database records are encrypted at rest with AES-256.',
          '• Transport & Cookie Hardening: Authentication tokens are transmitted in HTTP-only, SameSite=Lax signed session cookies with strict CSRF verification on mutation routes.',
        ],
      },
      {
        id: 'third-party-services',
        title: 'Third-Party Services',
        paragraphs: [
          'Our Services may interface with third-party platforms (such as Google Drive for document imports). Your interactions with those platforms are governed by their respective privacy terms and policies. We urge you to review the privacy notices of any third-party services you enable.',
        ],
      },
      {
        id: 'how-we-transfer-information',
        title: 'How We Transfer Information',
        paragraphs: [
          'Butterfly operates secure cloud infrastructure. Where data is transferred across international jurisdictions, we implement standard contractual clauses (SCCs) and robust data transfer mechanisms to ensure equivalent protection under applicable data privacy laws.',
        ],
      },
      {
        id: 'data-privacy-framework',
        title: 'Data Privacy Framework',
        paragraphs: [
          'Butterfly complies with recognized international privacy frameworks and data protection standards, including the EU-U.S. Data Privacy Framework (EU-U.S. DPF) and the UK Extension to the EU-U.S. DPF regarding the collection, use, and retention of personal data.',
        ],
      },
      {
        id: 'your-privacy-rights',
        title: 'Your Privacy Rights',
        paragraphs: [
          'Depending on your jurisdiction (such as the European Economic Area under GDPR or California under CCPA/CPRA), you may have the following rights:',
          '• Right of Access & Portability: Request an export of your personal information and indexed workspace data.',
          '• Right to Rectification: Correct inaccurate account details directly in your settings.',
          '• Right to Erasure: Request immediate and permanent deletion of your account and all associated documents and vector indexes.',
          '• Right to Disconnect: Revoke third-party integrations (such as Google Drive) at any time through the workspace interface.',
        ],
      },
      {
        id: 'minimum-age',
        title: 'Minimum Age',
        paragraphs: [
          'Our Services are intended exclusively for business professionals and individuals aged 18 and older (or the minimum legal age of digital consent in your jurisdiction). We do not knowingly collect personal information from minors.',
        ],
      },
      {
        id: 'changes',
        title: 'Changes',
        paragraphs: [
          'We may update this Privacy Policy periodically to reflect new features, infrastructure changes, or legal requirements. When material updates occur, we will revise the "Last Updated" date at the top of this page and provide notice through our web interface.',
        ],
      },
      {
        id: 'jurisdiction',
        title: 'Jurisdiction',
        paragraphs: [
          'This Privacy Policy and any disputes arising hereunder are governed by and construed in accordance with applicable governing law specified in your master customer agreement.',
        ],
      },
      {
        id: 'contact-us',
        title: 'Contact Us',
        paragraphs: [
          'If you have questions about this Policy or our data privacy practices, please contact us at privacy@butterfly.ai or write to us:',
          'Butterfly Inc.\n440 N Barranca Avenue #4133\nCovina, CA 91723\nUnited States',
        ],
      },
      {
        id: 'previous-versions',
        title: 'Previous Versions',
        paragraphs: [
          'The previous versions of our Privacy Policies are listed below:',
        ],
        versions: [
          { label: 'March 15, 2025', href: '#previous-versions' },
          { label: 'April 23, 2026', href: '#previous-versions' },
          { label: 'September 29, 2026', href: '#previous-versions' },
        ],
        effectiveDate: `Effective Date: ${updated}`,
      },
    ],
  },
  terms: {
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
  },
  cookies: {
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
  },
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

export default function LegalPage({ kind = 'privacy' }) {
  const location = useLocation()
  const currentKind = ['privacy', 'terms', 'cookies'].includes(kind) ? kind : 'privacy'
  const page = legalData[currentKind] || legalData.privacy

  const [activeSectionId, setActiveSectionId] = useState('')

  // Build flat list of TOC items with level for indentation
  const tocItems = useMemo(() => {
    const items = []
    page.sections.forEach((sec) => {
      items.push({ id: sec.id, title: sec.title, level: 1 })
      if (sec.subsections) {
        sec.subsections.forEach((sub) => {
          items.push({ id: sub.id, title: sub.title, level: 2 })
        })
      }
    })
    return items
  }, [page])

  // Observe active section on scroll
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
  }, [tocItems, location.pathname])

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
          {/* Outer Crosshairs */}
          <GridCross className="crosshair-tl" />
          <GridCross className="crosshair-tr" />
          <GridCross className="crosshair-bl" />
          <GridCross className="crosshair-br" />

          {/* Section 1: Hero Header with Blueprint Double-Border Frame */}
          <header className="vercel-blueprint-header">
            {/* Row 1: Top Spacer Band */}
            <div className="blueprint-header-row row-top-spacer">
              <div className="blueprint-cell cell-left-gutter" />
              <div className="blueprint-cell cell-center" />
              <div className="blueprint-cell cell-right-gutter" />
            </div>

            {/* Row 2: Main Title Box */}
            <div className="blueprint-header-row row-title-box">
              <div className="blueprint-cell cell-left-gutter" />
              <div className="blueprint-cell cell-center cell-title-content">
                <h1>{page.title}</h1>
              </div>
              <div className="blueprint-cell cell-right-gutter" />
            </div>

            {/* Row 3: Last Updated Date Bar */}
            <div className="blueprint-header-row row-date-bar">
              <div className="blueprint-cell cell-left-gutter" />
              <div className="blueprint-cell cell-center cell-date-content">
                <span>{page.updatedDate}</span>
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

            {/* Left Column: Legal Content */}
            <article className="vercel-content-col">
              {/* Intro paragraphs */}
              <div className="legal-intro-block">
                {page.intro.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              {/* Sections list */}
              {page.sections.map((section) => (
                <section key={section.id} id={section.id} className="vercel-section-block">
                  <h2>{section.title}</h2>

                  {section.paragraphs &&
                    section.paragraphs.map((p, idx) => {
                      // Check for email address or address format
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

                  {/* Subsections if present */}
                  {section.subsections &&
                    section.subsections.map((sub) => (
                      <div key={sub.id} id={sub.id} className="vercel-subsection-block">
                        <h3>{sub.title}</h3>
                        {sub.paragraphs.map((subP, sIdx) => (
                          <p key={sIdx}>{subP}</p>
                        ))}
                      </div>
                    ))}

                  {/* Previous versions list if present */}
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

              {/* Legal Bottom Policy Links */}
              <div className="vercel-policy-footer-row">
                <span className="policy-footer-label">Legal Policies:</span>
                <nav aria-label="Legal policies" className="policy-footer-nav">
                  <Link to="/privacy" className={currentKind === 'privacy' ? 'active' : ''}>Privacy</Link>
                  <span className="nav-dot" aria-hidden="true">·</span>
                  <Link to="/terms" className={currentKind === 'terms' ? 'active' : ''}>Terms</Link>
                  <span className="nav-dot" aria-hidden="true">·</span>
                  <Link to="/cookies" className={currentKind === 'cookies' ? 'active' : ''}>Cookies</Link>
                </nav>
              </div>
            </article>

            {/* Right Column: Sticky Table of Contents */}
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

      <SiteFooter />
    </div>
  )
}
