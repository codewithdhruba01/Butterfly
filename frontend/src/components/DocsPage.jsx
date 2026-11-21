import React, { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Edit3,
  ExternalLink,
  MessageSquare,
  Search,
  Share2,
} from 'lucide-react'

// Import MDX documentation files as raw text
import introDoc from '../content/docs/introduction.mdx?raw'
import installDoc from '../content/docs/installation.mdx?raw'
import archDoc from '../content/docs/architecture.mdx?raw'
import kbDoc from '../content/docs/knowledge-base.mdx?raw'
import hybridDoc from '../content/docs/hybrid-search.mdx?raw'
import gdriveDoc from '../content/docs/google-drive.mdx?raw'
import pluginsDoc from '../content/docs/plugins.mdx?raw'
import mcpDoc from '../content/docs/mcp.mdx?raw'
import apiDoc from '../content/docs/api-reference.mdx?raw'
import changelogDoc from '../content/docs/changelog.mdx?raw'

const DOCS = [
  { id: 'introduction', title: 'Introduction', content: introDoc, subtitle: 'Private, high-performance RAG knowledge engine for React & Python.' },
  { id: 'installation', title: 'Installation', content: installDoc, subtitle: 'Get started with Butterfly in minutes. Set up backend and frontend locally.' },
  { id: 'quickstart', title: 'Quickstart', content: installDoc, subtitle: 'Step-by-step guide to run your first search query.' },
  { id: 'components', title: 'Components', content: archDoc, subtitle: 'Understand how Butterfly retrieval and synthesis operates.' },
  { id: 'charts', title: 'Charts', content: kbDoc, subtitle: 'Manage, organize, and query your unstructured files and cloud repositories.' },
  { id: 'templates', title: 'Templates', content: hybridDoc, subtitle: 'Combining dense vector semantics with sparse BM25 lexical keyword matching.' },
  { id: 'theming', title: 'Theming', content: gdriveDoc, subtitle: 'Connect Google Drive storage to automatically ingest documents.' },
  { id: 'google-drive', title: 'Google Drive', content: gdriveDoc, subtitle: 'Connect Google Drive storage to automatically ingest documents.' },
  { id: 'mcp', title: 'MCP', content: mcpDoc, subtitle: 'Connect external tools and context servers using the open Model Context Protocol.' },
  { id: 'registry', title: 'Registry', content: pluginsDoc, subtitle: 'Extend Butterfly with custom tools, external services, and connectors.' },
  { id: 'llms.txt', title: 'llms.txt', content: apiDoc, subtitle: 'FastAPI backend endpoints and communication protocols.' },
  { id: 'changelog', title: 'Changelog', content: changelogDoc, subtitle: 'All notable updates, performance improvements, and releases.', hasDot: true },
]

const THEMES = [
  { id: 'default', label: 'Default' },
  { id: 'catppuccin', label: 'Catppuccin' },
  { id: 'dracula', label: 'Dracula' },
]

function extractHeadings(markdownText) {
  const lines = markdownText.split('\n')
  const headings = []
  for (const line of lines) {
    const match = line.match(/^##\s+(.+)$/)
    if (match) {
      const text = match[1].trim()
      const slug = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
      headings.push({ text, slug })
    }
  }
  return headings
}

export default function DocsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const currentDocId = searchParams.get('doc') || 'introduction'
  const [searchQuery, setSearchQuery] = useState('')
  const [copied, setCopied] = useState(false)
  const [activeHeading, setActiveHeading] = useState('philosophy')
  const [activeTheme, setActiveTheme] = useState('default')

  const activeDoc = useMemo(() => {
    return DOCS.find((d) => d.id === currentDocId) || DOCS[0]
  }, [currentDocId])

  const headings = useMemo(() => {
    return extractHeadings(activeDoc.content)
  }, [activeDoc.content])

  const filteredDocs = useMemo(() => {
    if (!searchQuery.trim()) return DOCS
    const q = searchQuery.toLowerCase()
    return DOCS.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.subtitle.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q),
    )
  }, [searchQuery])

  useEffect(() => {
    if (headings.length > 0) {
      setActiveHeading(headings[0].slug)
    }
  }, [activeDoc.id, headings])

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

  const handleNextDoc = () => {
    const currentIndex = DOCS.findIndex((d) => d.id === activeDoc.id)
    if (currentIndex >= 0 && currentIndex < DOCS.length - 1) {
      const nextDoc = DOCS[currentIndex + 1]
      setSearchParams({ doc: nextDoc.id })
    }
  }

  const scrollToHeading = (slug) => {
    setActiveHeading(slug)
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
          {/* Search Bar */}
          <div className="docs-search-container">
            <div className="docs-search-box">
              <Search size={13} className="text-zinc-500" aria-hidden="true" />
              <input
                type="search"
                role="searchbox"
                aria-label="Search documentation"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="docs-section-heading">Sections</div>
          <ul className="docs-nav-list">
            {filteredDocs.map((doc) => {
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

          <div className="docs-section-heading">Themes</div>
          <ul className="docs-nav-list">
            {THEMES.map((theme) => (
              <li key={theme.id}>
                <button
                  type="button"
                  onClick={() => setActiveTheme(theme.id)}
                  className={`docs-nav-link ${activeTheme === theme.id ? 'active' : ''}`}
                >
                  {theme.label}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* ==========================================================================
            Column 2: Middle Content Area (Independent Scroll, No Scrollbars)
            ========================================================================== */}
        <main className="docs-col-center">
          <div className="docs-content-wrapper">
            <header className="docs-content-header">
              <h1 className="docs-main-title">{activeDoc.title}</h1>

              <div className="docs-toolbar">
                <button
                  type="button"
                  className={`docs-toolbar-btn ${copied ? 'copied' : ''}`}
                  onClick={handleCopyPage}
                  title="Copy markdown of this page"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? 'Copied' : 'Copy Page'}</span>
                  <ChevronDown size={12} className="opacity-60" />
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
                  onClick={handleNextDoc}
                  title="Next section"
                  aria-label="Next section"
                >
                  <ArrowRight size={13} />
                </button>
              </div>
            </header>

            <article className="docs-article">
              <ReactMarkdown
                components={{
                  h1: () => null,
                  h2: ({ children, ...props }) => {
                    const text = Array.isArray(children) ? children.join('') : String(children || '')
                    const id = text
                      .toLowerCase()
                      .replace(/[^\w\s-]/g, '')
                      .replace(/\s+/g, '-')
                    return (
                      <h2 id={id} {...props}>
                        {children}
                      </h2>
                    )
                  },
                  h3: ({ children, ...props }) => {
                    const text = Array.isArray(children) ? children.join('') : String(children || '')
                    const id = text
                      .toLowerCase()
                      .replace(/[^\w\s-]/g, '')
                      .replace(/\s+/g, '-')
                    return (
                      <h3 id={id} {...props}>
                        {children}
                      </h3>
                    )
                  },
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
              <ul className="docs-toc-list">
                {headings.map((heading) => {
                  const isActive = activeHeading === heading.slug
                  return (
                    <li key={heading.slug}>
                      <a
                        href={`#${heading.slug}`}
                        onClick={(e) => {
                          e.preventDefault()
                          scrollToHeading(heading.slug)
                        }}
                        className={`docs-toc-link ${isActive ? 'active' : ''}`}
                      >
                        {heading.text}
                      </a>
                    </li>
                  )
                })}
              </ul>
              <div className="docs-toc-divider" />
            </>
          )}

          <div className="docs-community-links">
            <a
              href="https://github.com/your-username/butterfly"
              target="_blank"
              rel="noreferrer"
              className="docs-community-link"
            >
              <Edit3 size={13} />
              <span>Edit this page</span>
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              className="docs-community-link"
            >
              <ExternalLink size={13} />
              <span>Follow @butterfly</span>
            </a>
            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              className="docs-community-link"
            >
              <MessageSquare size={13} />
              <span>Join community</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  )
}
