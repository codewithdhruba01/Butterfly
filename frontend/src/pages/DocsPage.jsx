import React, { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Share2,
} from 'lucide-react'
import { GithubIcon } from '../components/icons/GithubIcon'
import IssueIcon from '../components/icons/issue'
import PenIcon from '../components/icons/pen'
import usePageSeo from '../lib/usePageSeo.js'

// Import MDX documentation files as raw text
import introDoc from '../content/docs/introduction.mdx?raw'
import installDoc from '../content/docs/installation.mdx?raw'
import quickDoc from '../content/docs/quickstart.mdx?raw'
import archDoc from '../content/docs/architecture.mdx?raw'
import kbDoc from '../content/docs/knowledge-base.mdx?raw'
import hybridDoc from '../content/docs/hybrid-search.mdx?raw'
import gdriveDoc from '../content/docs/google-drive.mdx?raw'
import pluginsDoc from '../content/docs/plugins.mdx?raw'
import mcpDoc from '../content/docs/mcp.mdx?raw'
import apiDoc from '../content/docs/api-reference.mdx?raw'
import changelogDoc from '../content/docs/changelog.mdx?raw'

const DOCS = [
  { id: 'introduction', title: 'Introduction', content: introDoc, subtitle: 'Turn scattered documents, web pages, and Google Drive into cited, streaming answers.' },
  { id: 'installation', title: 'Installation', content: installDoc, subtitle: 'Get started with Butterfly in minutes. Set up backend and frontend locally.' },
  { id: 'quickstart', title: 'Quickstart', content: quickDoc, subtitle: 'Step-by-step guide: Launching, ingesting knowledge, and streaming cited answers.' },
  { id: 'architecture', title: 'Architecture', content: archDoc, subtitle: 'Understand how Butterfly retrieval, vector storage, and synthesis operate.' },
  { id: 'knowledge-base', title: 'Knowledge Base', content: kbDoc, subtitle: 'Manage, organize, and query your unstructured files and cloud repositories.' },
  { id: 'hybrid-search', title: 'Hybrid Search', content: hybridDoc, subtitle: 'Combining dense vector semantics with sparse BM25 lexical keyword matching.' },
  { id: 'google-drive', title: 'Google Drive', content: gdriveDoc, subtitle: 'Connect Google Drive storage to automatically ingest documents.' },
  { id: 'mcp', title: 'MCP', content: mcpDoc, subtitle: 'Connect external tools and context servers using the open Model Context Protocol.' },
  { id: 'plugins', title: 'Plugins', content: pluginsDoc, subtitle: 'Extend Butterfly with custom tools, external services, and connectors.' },
  { id: 'api-reference', title: 'API Reference', content: apiDoc, subtitle: 'FastAPI backend endpoints and communication protocols.' },
  { id: 'changelog', title: 'Changelog', content: changelogDoc, subtitle: 'All notable updates, performance improvements, and releases.', hasDot: true },
]

// Support backward-compatible routing aliases
const DOC_ALIASES = {
  components: 'architecture',
  charts: 'knowledge-base',
  templates: 'hybrid-search',
  theming: 'google-drive',
  registry: 'plugins',
  'llms.txt': 'api-reference',
}

function getNodeText(node) {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(getNodeText).join('')
  if (node && typeof node === 'object' && node.props && node.props.children) {
    return getNodeText(node.props.children)
  }
  return ''
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

function cleanHeadingText(raw) {
  return String(raw || '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/\s+#*$/, '')
    .trim()
}

function extractHeadings(markdownText) {
  const lines = String(markdownText || '').split(/\r?\n/)
  const headings = []
  let inFence = false
  let fenceMarker = ''

  for (const line of lines) {
    const trimmed = line.trim()
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1][0]
      if (!inFence) {
        inFence = true
        fenceMarker = marker
      } else if (marker === fenceMarker && /^(`{3,}|~{3,})\s*$/.test(trimmed)) {
        inFence = false
        fenceMarker = ''
      }
      continue
    }
    if (inFence) continue

    const match = trimmed.match(/^##\s+(.+)$/)
    if (match) {
      const text = cleanHeadingText(match[1])
      if (!text) continue
      const slug = slugify(text)
      headings.push({ text, slug, level: 2 })
    }
  }
  return headings
}

function DocsTocList({ headings, activeHeading, onSelect }) {
  return (
    <ul className="docs-toc-list">
      {headings.map((heading, idx) => {
        const isActive = activeHeading === heading.slug
        return (
          <li key={`${heading.slug}-${idx}`}>
            <a
              href={`#${heading.slug}`}
              onClick={(e) => {
                e.preventDefault()
                onSelect(heading.slug)
              }}
              className={`docs-toc-link level-${heading.level} ${isActive ? 'active' : ''}`}
            >
              {heading.text}
            </a>
          </li>
        )
      })}
    </ul>
  )
}

function DocsCodeBlock({ children, ...props }) {
  const [copied, setCopied] = useState(false)
  const codeText = getNodeText(children)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <div className="docs-code-block-card">
      <button
        type="button"
        className={`docs-code-copy-btn ${copied ? 'copied' : ''}`}
        onClick={handleCopy}
        title="Copy code"
        aria-label="Copy code to clipboard"
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
      <pre {...props}>{children}</pre>
    </div>
  )
}

export default function DocsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawDocId = searchParams.get('doc') || 'introduction'
  const currentDocId = DOC_ALIASES[rawDocId] || rawDocId
  const [copied, setCopied] = useState(false)
  const [mobileTocOpen, setMobileTocOpen] = useState(false)

  const activeDoc = useMemo(() => {
    return DOCS.find((d) => d.id === currentDocId) || DOCS[0]
  }, [currentDocId])

  usePageSeo({
    title: `${activeDoc.title} - Documentation - Butterfly`,
    description: activeDoc.subtitle,
    path: activeDoc.id === 'introduction' ? '/docs' : `/docs?doc=${encodeURIComponent(activeDoc.id)}`,
    ogType: 'article',
    image: '/og/document.webp',
    imageAlt: 'Butterfly documentation preview',
  })

  const headings = useMemo(() => {
    return extractHeadings(activeDoc.content)
  }, [activeDoc.content])

  const [activeHeading, setActiveHeading] = useState(() => {
    const list = extractHeadings(DOCS[0]?.content || '')
    return list[0]?.slug || ''
  })

  useEffect(() => {
    setMobileTocOpen(false)
    if (headings.length > 0) {
      setActiveHeading(headings[0].slug)
    } else {
      setActiveHeading('')
    }
  }, [activeDoc.id, headings])

  // ScrollSpy listener so scrolling content dynamically updates active heading in On This Page
  useEffect(() => {
    if (typeof window === 'undefined' || !headings.length) return

    const container = document.querySelector('.docs-col-center')

    const handleScroll = () => {
      const usesContainerScroll =
        container && container.scrollHeight > container.clientHeight + 2
      const threshold = usesContainerScroll
        ? container.getBoundingClientRect().top + 140
        : 150

      let currentSlug = headings[0]?.slug || ''

      for (const heading of headings) {
        const el = document.getElementById(heading.slug)
        if (el) {
          if (el.getBoundingClientRect().top <= threshold) {
            currentSlug = heading.slug
          } else {
            break
          }
        }
      }
      setActiveHeading(currentSlug)
    }

    container?.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      container?.removeEventListener('scroll', handleScroll)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [headings])

  const handleCopyPage = async () => {
    try {
      await navigator.clipboard.writeText(activeDoc.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  const currentDocIndex = useMemo(
    () => DOCS.findIndex((d) => d.id === activeDoc.id),
    [activeDoc.id],
  )
  const prevDoc = currentDocIndex > 0 ? DOCS[currentDocIndex - 1] : null
  const nextDoc = currentDocIndex >= 0 && currentDocIndex < DOCS.length - 1 ? DOCS[currentDocIndex + 1] : null

  const navigateToDoc = (doc) => {
    if (!doc) return
    setSearchParams({ doc: doc.id })
    document.querySelector('.docs-col-center')?.scrollTo?.({ top: 0, behavior: 'smooth' })
    window.scrollTo?.({ top: 0, behavior: 'smooth' })
  }

  const handlePrevDoc = () => navigateToDoc(prevDoc)
  const handleNextDoc = () => navigateToDoc(nextDoc)

  const scrollToHeading = (slug) => {
    setActiveHeading(slug)
    setMobileTocOpen(false)
    const element = document.getElementById(slug)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="docs-page">
      {/* Accessible link for tests and screen readers */}
      <Link to="/docs" className="sr-only">
        Documentation
      </Link>

      {/* 3-Column Viewport Container with Independent Scroll & Hidden Scrollbars */}
      <div className="docs-viewport">
        {/* ==========================================================================
            Column 1: Left Topic Sections (Independent Scroll, No Scrollbars)
            ========================================================================== */}
        <aside className="docs-col-left" aria-label="Sections navigation">
          <div className="docs-section-heading">Sections</div>
          <ul className="docs-nav-list">
            {DOCS.map((doc) => {
              const isActive = activeDoc.id === doc.id
              return (
                <li key={doc.id}>
                  <Link
                    to={`/docs?doc=${doc.id}`}
                    onClick={() => setSearchParams({ doc: doc.id })}
                    className={`docs-nav-link ${isActive ? 'active' : ''}`}
                  >
                    <span>{doc.title}</span>
                    {doc.hasDot && <span className="docs-blue-dot" aria-hidden="true" />}
                  </Link>
                </li>
              )
            })}
          </ul>
        </aside>

        {/* ==========================================================================
            Column 2: Middle Content Area (Independent Scroll, No Scrollbars)
            ========================================================================== */}
        <main className="docs-col-center">
          <div className="docs-content-wrapper">
            <header className="docs-content-header">
              <div className="docs-title-row">
                <h1 className="docs-main-title">{activeDoc.title}</h1>

                <div className="docs-toolbar">
                  <button
                    type="button"
                    className={`docs-toolbar-btn ${copied ? 'copied' : ''}`}
                    onClick={handleCopyPage}
                    title="Copy markdown of this page"
                    aria-label={copied ? 'Copied page' : 'Copy Page'}
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    <span className="docs-toolbar-label">{copied ? 'Copied' : 'Copy Page'}</span>
                    <ChevronDown size={12} className="docs-toolbar-chevron opacity-60" />
                  </button>

                  <button
                    type="button"
                    className="docs-icon-btn"
                    onClick={handleShare}
                    title="Share page URL"
                    aria-label="Share page"
                  >
                    <Share2 size={13} />
                  </button>

                  <button
                    type="button"
                    className="docs-icon-btn"
                    onClick={handlePrevDoc}
                    disabled={!prevDoc}
                    title={prevDoc ? `Previous: ${prevDoc.title}` : 'Previous section'}
                    aria-label="Previous section"
                  >
                    <ArrowLeft size={13} />
                  </button>

                  <button
                    type="button"
                    className="docs-icon-btn"
                    onClick={handleNextDoc}
                    disabled={!nextDoc}
                    title={nextDoc ? `Next: ${nextDoc.title}` : 'Next section'}
                    aria-label="Next section"
                  >
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>

              {activeDoc.subtitle && (
                <p className="docs-lead-text">{activeDoc.subtitle}</p>
              )}

              {headings.length > 0 && (
                <div className="docs-mobile-toc">
                  <button
                    type="button"
                    className={`docs-mobile-toc-trigger ${mobileTocOpen ? 'open' : ''}`}
                    onClick={() => setMobileTocOpen((prev) => !prev)}
                    aria-expanded={mobileTocOpen}
                    aria-controls="docs-mobile-toc-panel"
                  >
                    <span>On This Page</span>
                    <ChevronDown size={14} className="docs-mobile-toc-chevron" />
                  </button>

                  {mobileTocOpen && (
                    <nav
                      id="docs-mobile-toc-panel"
                      className="docs-mobile-toc-panel"
                      aria-label="On this page headings"
                    >
                      <DocsTocList
                        headings={headings}
                        activeHeading={activeHeading}
                        onSelect={scrollToHeading}
                      />
                    </nav>
                  )}
                </div>
              )}
            </header>

            <article className="docs-article">
              <ReactMarkdown
                components={{
                  h1: () => null,
                  h2: ({ children, ...props }) => {
                    const text = getNodeText(children)
                    const id = slugify(text)
                    return (
                      <h2 id={id} {...props}>
                        {children}
                      </h2>
                    )
                  },
                  h3: ({ children, ...props }) => {
                    const text = getNodeText(children)
                    const id = slugify(text)
                    return (
                      <h3 id={id} {...props}>
                        {children}
                      </h3>
                    )
                  },
                  h4: ({ children, ...props }) => {
                    const text = getNodeText(children)
                    const id = slugify(text)
                    return (
                      <h4 id={id} {...props}>
                        {children}
                      </h4>
                    )
                  },
                  pre: DocsCodeBlock,
                }}
              >
                {activeDoc.content}
              </ReactMarkdown>
            </article>
          </div>
        </main>

        {/* ==========================================================================
            Column 3: Right On This Page (Independent Scroll, No Scrollbars, No Ads)
            ========================================================================== */}
        <aside className="docs-col-right" aria-label="On this page">
          {headings.length > 0 && (
            <>
              <div className="docs-toc-heading">On This Page</div>
              <DocsTocList
                headings={headings}
                activeHeading={activeHeading}
                onSelect={scrollToHeading}
              />
              <div className="docs-toc-divider" />
            </>
          )}

          <div className="docs-community-links">
            <a
              href="https://github.com/codewithdhruba01/Butterfly"
              target="_blank"
              rel="noreferrer"
              className="docs-community-link"
            >
              <PenIcon size={15} className="docs-community-aligned-icon" />
              <span>Edit this page</span>
            </a>
            <a
              href="https://github.com/codewithdhruba01/Butterfly"
              target="_blank"
              rel="noreferrer"
              className="docs-community-link"
            >
              <GithubIcon size={17} className="docs-community-github-icon" />
              <span>GitHub Repository</span>
            </a>
            <a
              href="https://github.com/codewithdhruba01/Butterfly/issues"
              target="_blank"
              rel="noreferrer"
              className="docs-community-link"
            >
              <IssueIcon size={15} className="docs-community-aligned-icon" />
              <span>Report an issue</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  )
}
