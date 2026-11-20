import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronsUpDown,
  Cloud,
  Copy,
  Database,
  FileText,
  Globe,
  MessageSquare,
  PanelLeft,
  Search,
  ShieldCheck,
  Sparkles,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Zap,
} from 'lucide-react'

const conversations = [
  {
    id: 'leave',
    label: 'Parental leave policy',
    question: 'What is our parental leave policy and when should I notify my manager?',
    answer: 'The employee handbook provides 16 weeks of paid parental leave for eligible full-time employees. It asks employees to notify their manager and People Operations at least 30 days before the expected start date when possible.',
    latency: '240ms',
    sources: [
      {
        index: 1,
        title: 'Employee_Handbook.pdf',
        type: 'PDF',
        detail: 'Page 42 · Section 4.2 Leave benefits',
        excerpt: 'Eligible full-time employees may take up to 16 weeks of paid parental leave.',
        relevance: '99.4% match',
      },
      {
        index: 2,
        title: 'Leave_Request_Guide.txt',
        type: 'TXT',
        detail: 'Planning & notice procedure',
        excerpt: 'Give your manager and People Operations 30 days notice when the timing is foreseeable.',
        relevance: '96.8% match',
      },
    ],
  },
  {
    id: 'release',
    label: 'Release process',
    question: 'What checks are required before a production release?',
    answer: 'The release guide requires passing automated tests, a completed peer review, and an approved rollback plan before deployment. The runbook also asks the release owner to verify monitoring after rollout.',
    latency: '190ms',
    sources: [
      {
        index: 1,
        title: 'Engineering_Release_Guide.docx',
        type: 'DOCX',
        detail: 'Pre-release checklist · Section 3',
        excerpt: 'Tests, peer review, and a rollback plan must be complete before production deployment.',
        relevance: '98.9% match',
      },
      {
        index: 2,
        title: 'Production_Runbook.md',
        type: 'MD',
        detail: 'Indexed internal wiki · Post-deploy',
        excerpt: 'The release owner verifies service health and alerting immediately after rollout.',
        relevance: '95.2% match',
      },
    ],
  },
  {
    id: 'onboarding',
    label: 'New hire onboarding',
    question: 'Which documents should a new engineer read in their first week?',
    answer: 'The onboarding plan starts with the architecture overview, local development guide, and incident-response handbook. These documents are available in the connected Google Drive folder.',
    latency: '220ms',
    sources: [
      {
        index: 1,
        title: 'Engineering_Onboarding.pdf',
        type: 'PDF',
        detail: 'Google Drive · Week one essentials',
        excerpt: 'Read the architecture overview, development setup, and incident-response handbook.',
        relevance: '99.1% match',
      },
      {
        index: 2,
        title: 'Local_Development.txt',
        type: 'TXT',
        detail: 'Google Drive · Setup guide',
        excerpt: 'Complete the local setup and verify the sample service before taking a starter task.',
        relevance: '97.5% match',
      },
    ],
  },
]

function CitedAnswer({ item, onCiteClick, activeCitation }) {
  return (
    <div className="premium-answer-text">
      <p>
        {item.answer}{' '}
        <button
          type="button"
          className={`demo-inline-citation ${activeCitation === 1 ? 'citation-highlighted' : ''}`}
          onClick={() => onCiteClick(1)}
          title="Jump to Source [1]"
        >
          [1]
        </button>{' '}
        <button
          type="button"
          className={`demo-inline-citation ${activeCitation === 2 ? 'citation-highlighted' : ''}`}
          onClick={() => onCiteClick(2)}
          title="Jump to Source [2]"
        >
          [2]
        </button>
      </p>
    </div>
  )
}

export default function Workplace() {
  const [activeId, setActiveId] = useState(conversations[0].id)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [activeCitation, setActiveCitation] = useState(null)
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState(false)
  const [rating, setRating] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 860 : true))
  const reduceMotion = useReducedMotion()
  const active = conversations.find((item) => item.id === activeId) || conversations[0]

  const selectConversation = (id) => {
    setActiveId(id)
    setSourcesOpen(false)
    setActiveCitation(null)
    setDraft('')
    setCopied(false)
    setRating(null)
    if (typeof window !== 'undefined' && window.innerWidth <= 860) {
      setSidebarOpen(false)
    }
  }

  const handleNewChat = () => {
    const currentIndex = conversations.findIndex((item) => item.id === activeId)
    const nextItem = conversations[(currentIndex + 1) % conversations.length]
    selectConversation(nextItem.id)
  }

  const handleCiteClick = (index) => {
    setSourcesOpen(true)
    setActiveCitation(index)
  }

  const handleCopy = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(active.answer)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRating = (type) => {
    setRating((prev) => (prev === type ? null : type))
  }

  const submitDemo = (event) => {
    event.preventDefault()
    if (!draft.trim()) return
    const normalized = draft.toLowerCase()
    const next =
      conversations.find(
        (item) => item.question.toLowerCase().includes(normalized) || item.label.toLowerCase().includes(normalized)
      ) || conversations[(conversations.findIndex((item) => item.id === activeId) + 1) % conversations.length]
    selectConversation(next.id)
  }

  return (
    <section id="chat-demo" className="chat-demo-section" data-nav-theme="dark" aria-labelledby="chat-demo-title">
      <div className="chat-demo-inner">
        <div className="section-head-light">
          <h2 id="chat-demo-title">Workplace</h2>
          <p>Butterfly retrieves relevant passages from your indexed documents and keeps the supporting text one click away.</p>
        </div>

        <motion.div
          className="premium-chat-demo"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
        >
          {sidebarOpen && (
            <div
              className="demo-sidebar-backdrop"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* Collapsible Workplace Sidebar */}
          <aside
            className={`demo-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}
            aria-label="Demo chats navigation"
          >
            <div className="demo-sidebar-inner">
              {/* Header: Logo + Butterfly + Search + Collapse Button */}
              <div className="demo-sidebar-header">
                <div className="demo-sidebar-brand">
                  <img src="/butterflylogo.png" alt="Butterfly logo" className="demo-sidebar-brand-logo" />
                  <span>Butterfly</span>
                </div>
                <div className="demo-sidebar-header-actions">
                  <button
                    type="button"
                    className="demo-sidebar-icon-btn"
                    title="Search chats"
                    aria-label="Search chats"
                  >
                    <Search size={15} />
                  </button>
                  <button
                    type="button"
                    className="demo-sidebar-icon-btn demo-sidebar-toggle-btn"
                    onClick={() => setSidebarOpen(false)}
                    title="Collapse sidebar"
                    aria-label="Collapse sidebar"
                  >
                    <PanelLeft size={16} />
                  </button>
                </div>
              </div>

              {/* New Chat Button */}
              <button
                type="button"
                className="demo-new-chat-btn"
                onClick={handleNewChat}
              >
                <SquarePen size={14} />
                <span>New Chat</span>
              </button>

              {/* Navigation Items */}
              <div className="demo-sidebar-nav-group">
                <button type="button" className="demo-nav-btn active">
                  <MessageSquare size={14} />
                  <span>Chats</span>
                </button>
                <button type="button" className="demo-nav-btn">
                  <Database size={14} />
                  <span>Data Center</span>
                </button>
                <button type="button" className="demo-nav-btn">
                  <Cloud size={14} />
                  <span>Connect Apps</span>
                </button>
              </div>

              {/* Section Title */}
              <div className="demo-sidebar-section-title">
                <span>Your chats</span>
              </div>

              {/* Interactive List of Sample Conversations */}
              <div className="demo-sidebar-chats">
                {conversations.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`demo-chat-thread-btn ${active.id === item.id ? 'active' : ''}`}
                    onClick={() => selectConversation(item.id)}
                    title={item.label}
                  >
                    <span className="demo-chat-thread-title">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Sidebar Footer with User Pill */}
              <div className="demo-sidebar-footer">
                <div className="demo-user-pill">
                  <div className="demo-user-avatar">
                    <span>D</span>
                  </div>
                  <span className="demo-user-name">Dhrubaraj</span>
                  <ChevronsUpDown size={14} className="demo-user-chevron" />
                </div>
              </div>
            </div>
          </aside>

          {/* Main Chat Canvas */}
          <div className="demo-chat-canvas">
            {/* Window / Header Bar */}
            <div className="premium-chat-status">
              <div className="chat-status-left">
                {!sidebarOpen && (
                  <button
                    type="button"
                    className="demo-sidebar-expand-btn"
                    onClick={() => setSidebarOpen(true)}
                    title="Expand sidebar"
                    aria-label="Expand sidebar"
                  >
                    <PanelLeft size={15} />
                    <span className="demo-expand-label">Sidebar</span>
                  </button>
                )}
                <div className="chat-window-dots" aria-hidden="true">
                  <span className="dot dot-red" />
                  <span className="dot dot-yellow" />
                  <span className="dot dot-green" />
                </div>
                <div className="chat-window-divider" aria-hidden="true" />
                <div className="chat-window-workspace">
                  <div className="chat-workspace-avatar">
                    <img src="/butterflylogo.png" alt="Butterfly logo" />
                  </div>
                  <span className="chat-workspace-name">Butterfly Workspace</span>
                  <span className="chat-workspace-tag">Enterprise Knowledge</span>
                </div>
              </div>

              <div className="chat-status-right">
                <span className="chat-status-indicator">
                  <span className="live-dot" />
                  <span className="live-label">Hybrid RAG Connected</span>
                </span>
                <span className="chat-status-pill">
                  <Zap size={11} className="pill-icon" /> {active.latency}
                </span>
                <span className="chat-status-pill chat-status-pill-verified">
                  <ShieldCheck size={11} className="pill-icon" /> 100% Grounded
                </span>
              </div>
            </div>

          {/* Chat Exchange Body */}
          <div className="premium-chat-body">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                className="premium-chat-exchange"
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                {/* User Message */}
                <div className="premium-user-bubble-wrapper">
                  <div className="premium-user-message">
                    <span className="user-message-tag">Query</span>
                    <p>{active.question}</p>
                  </div>
                </div>

                {/* Assistant Response */}
                <article className="premium-assistant-answer">
                  <div className="premium-answer-mark">
                    <img src="/butterflylogo.png" alt="Butterfly logo" />
                  </div>

                  <div className="premium-answer-content">
                    <div className="premium-answer-top-meta">
                      <span className="assistant-author">Butterfly Assistant</span>
                      <span className="assistant-badge">Verified Grounding</span>
                      <span className="assistant-latency">⚡ {active.latency} retrieval</span>
                    </div>

                    {/* Sources Summary Bar */}
                    <div className="premium-sources-summary-bar">
                      <button
                        type="button"
                        className="premium-source-toggle"
                        onClick={() => setSourcesOpen((value) => !value)}
                        aria-expanded={sourcesOpen}
                      >
                        <Database size={13} />
                        <span>Used {active.sources.length} sources</span>
                        <ChevronDown size={13} className={sourcesOpen ? 'open' : ''} />
                      </button>

                      <div className="premium-quick-source-chips">
                        {active.sources.map((source) => (
                          <button
                            key={source.index}
                            type="button"
                            className={`quick-source-chip ${activeCitation === source.index ? 'chip-active' : ''}`}
                            onClick={() => handleCiteClick(source.index)}
                            title={`View source [${source.index}]: ${source.title}`}
                          >
                            <FileText size={11} />
                            <span>[{source.index}] {source.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Answer Text with Inline Citations */}
                    <CitedAnswer
                      item={active}
                      onCiteClick={handleCiteClick}
                      activeCitation={activeCitation}
                    />

                    {/* Expandable Source Grid */}
                    <AnimatePresence initial={false}>
                      {sourcesOpen && (
                        <motion.div
                          className="premium-source-grid"
                          initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          {active.sources.map((source) => (
                            <article
                              key={source.index}
                              className={`premium-source-card ${activeCitation === source.index ? 'source-card-highlighted' : ''}`}
                              onClick={() => setActiveCitation(source.index)}
                            >
                              <header>
                                <span className="source-file-badge">{source.type || 'DOC'}</span>
                                <strong title={source.title}>[{source.index}] {source.title}</strong>
                                <span className="source-relevance-pill">{source.relevance || 'Verified'}</span>
                              </header>
                              <small>{source.detail}</small>
                              <div className="source-quote-box">
                                <p>"{source.excerpt}"</p>
                              </div>
                            </article>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Action Bar (Copy, Rating, System Note) */}
                    <div className="premium-answer-actions">
                      <div className="action-buttons-group">
                        <button
                          type="button"
                          className={`action-pill-btn ${copied ? 'copied' : ''}`}
                          onClick={handleCopy}
                          aria-label="Copy answer to clipboard"
                        >
                          {copied ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copied ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          type="button"
                          className={`action-pill-btn ${rating === 'up' ? 'rating-active' : ''}`}
                          onClick={() => handleRating('up')}
                          aria-label="Helpful answer"
                        >
                          <ThumbsUp size={12} />
                        </button>
                        <button
                          type="button"
                          className={`action-pill-btn ${rating === 'down' ? 'rating-active' : ''}`}
                          onClick={() => handleRating('down')}
                          aria-label="Not helpful answer"
                        >
                          <ThumbsDown size={12} />
                        </button>
                      </div>
                      <div className="action-meta-note">
                        <Sparkles size={11} />
                        <span>BM25 + Semantic Vector Fusion · 0 Hallucinations</span>
                      </div>
                    </div>
                  </div>
                </article>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Interactive Controls */}
          <div className="premium-chat-controls">
            <div className="premium-suggestions-header">
              <span className="suggestions-label">Explore sample prompts</span>
            </div>
            <div className="premium-suggestions" aria-label="Sample questions">
              {conversations.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={item.id === active.id ? 'active' : ''}
                  onClick={() => selectConversation(item.id)}
                >
                  <span className="suggestion-bullet">✦</span>
                  <span className="suggestion-text">{item.label}</span>
                </button>
              ))}
            </div>

            <form className="premium-demo-composer" onSubmit={submitDemo}>
              <div className="composer-search-icon" aria-hidden="true">
                <Globe size={16} />
              </div>
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask a question about your documents or company handbook…"
                aria-label="Try a sample document question"
              />
              <div className="composer-actions">
                <span className="composer-shortcut-hint" aria-hidden="true">↵ Enter</span>
                <button type="submit" aria-label="Submit demo question">
                  <ArrowUp size={16} strokeWidth={2.5} />
                </button>
              </div>
            </form>

            <div className="premium-composer-footer-note">
              <span>Enterprise Grade</span>
              <span className="bullet">·</span>
              <span>SOC-2 Type II Certified</span>
              <span className="bullet">·</span>
              <span>Strict Data Privacy</span>
            </div>
          </div>
        </div>
      </motion.div>
      </div>
    </section>
  )
}
