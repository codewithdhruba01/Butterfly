import { useState } from 'react'
import './workplace.css'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowDown,
  Blocks,
  Check,
  ChevronDown,
  Copy,
  Database,
  Filter,
  Mic,
  PanelLeft,
  Plus,
  Search,
  Settings,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'

const pinnedThread = {
  id: 'pinned-1',
  label: 'whice number question is E...',
  question: 'whice number question is Employee Handbook and leave policy?',
  userTime: '03:28 PM',
  assistantTime: 'Butterfly · 03:28 PM',
  sourcesCount: 2,
  intro: 'According to the internal policy documentation:',
  bullets: [
    {
      title: 'Section 4.2',
      text: 'Full-time employees receive up to 16 weeks of paid parental leave with full benefit continuity [1].',
    },
    {
      title: 'Advance Notice',
      text: 'Employees must submit formal notification to People Operations at least 30 days prior to the start date [2].',
    },
  ],
  sources: [
    {
      index: 1,
      title: 'Employee_Handbook.pdf',
      detail: 'Page 42 · Section 4.2 Parental Leave',
      excerpt: 'Eligible full-time employees may take up to 16 weeks of paid parental leave.',
      relevance: '99.4% match',
    },
    {
      index: 2,
      title: 'Leave_Request_Guide.txt',
      detail: 'Planning & notice procedure',
      excerpt: 'Give your manager and People Operations 30 days notice when the timing is foreseeable.',
      relevance: '96.8% match',
    },
  ],
}

const recentThreads = [
  {
    id: 'hii',
    label: 'hii',
    question: 'hii',
    userTime: '03:30 PM',
    assistantTime: 'Butterfly · 03:30 PM',
    sourcesCount: 1,
    intro: 'Hello Dhrubaraj! I am Butterfly, your enterprise-grade RAG knowledge assistant. I can help you with:',
    bullets: [
      {
        title: 'Multi-Source Retrieval',
        text: 'Query unstructured PDFs, TXT/MD files, and connected Google Drive folders simultaneously [1].',
      },
      {
        title: 'Verifiable Grounding',
        text: 'Every statement is backed by exact citation passages with 0 hallucinations [1].',
      },
    ],
    sources: [
      {
        index: 1,
        title: 'Welcome_Guide.md',
        detail: 'Butterfly Knowledge Engine · Quick intro',
        excerpt: 'Private, high-performance RAG knowledge engine built on ChromaDB and hybrid retrieval.',
        relevance: '99.8% match',
      },
    ],
  },
  {
    id: 'who-is-dhrubaraj',
    label: 'who is the dhrubaraj pati',
    question: 'who is the dhrubaraj pati',
    userTime: '03:36 PM',
    assistantTime: 'Butterfly · 03:36 PM',
    sourcesCount: 1,
    intro: 'Dhrubaraj Pati is a student and developer with the following background based on the provided documents:',
    bullets: [
      {
        title: 'Contact & Links',
        text: 'Email: patidhrubaraj@gmail.com, Mobile: +91-906-4644-809, Portfolio: www.codewithdhruba.in, LinkedIn: dhrubaraj-pati, GitHub: github.com/codewithdhruba01 [1].',
      },
      {
        title: 'Education',
        text: 'Pursuing a Bachelor of Computer Application at Swami Vivekananda University in Kolkata, India (2023 – Present) with a YGPA of 8.11, and completed 12th grade at Khatra High School in Bankura, India through WBCHSE with 88.08% (2020 – 2022) [1].',
      },
      {
        title: 'Experience',
        text: 'Worked as a Full Stack Developer (Intern) at SpaceECE India Foundation (Jan 2026 – Apr 2026) and as an Open Source Technical Writer (Part-time) at Recode Hive (May 2025 – Dec 2025) [1].',
      },
      {
        title: 'Projects',
        text: 'Built "MultiCalc - All-in-One Calculator Web App" featuring 23+ tools (June 2025 – Sep 2025) [1].',
      },
    ],
    sources: [
      {
        index: 1,
        title: 'Dhrubaraj_Pati_Resume.pdf',
        detail: 'Profile, Education, Experience & Projects',
        excerpt: 'Dhrubaraj Pati — Full Stack Developer & Open Source Technical Writer.',
        relevance: '99.6% match',
      },
    ],
  },
  {
    id: 'dhrubaraj-experience',
    label: 'can you explain dhrubaraj exprie...',
    question: 'can you explain dhrubaraj exprience and technical background in AI?',
    userTime: '03:32 PM',
    assistantTime: 'Butterfly · 03:32 PM',
    sourcesCount: 2,
    intro: 'Based on verified project documents, Dhrubaraj has substantial hands-on experience across full-stack engineering and AI retrieval systems:',
    bullets: [
      {
        title: 'RAG Architecture',
        text: 'Architected Butterfly RAG using ChromaDB, BM25Okapi scoring, and cross-encoder rerankers with sub-250ms latency [1].',
      },
      {
        title: 'Production Systems',
        text: 'Engineered asynchronous FastAPI worker queues, SSE streaming endpoints, and accessible React 18 interfaces [1].',
      },
      {
        title: 'Open Source',
        text: 'Active contributor and technical writer for open-source developer tooling and developer communities [2].',
      },
    ],
    sources: [
      {
        index: 1,
        title: 'Engineering_Background.pdf',
        detail: 'Technical experience summary',
        excerpt: 'Specialized in asynchronous Python backends, vector search algorithms, and modern frontend design.',
        relevance: '99.1% match',
      },
      {
        index: 2,
        title: 'Architecture_Review.md',
        detail: 'System benchmarks & latency analysis',
        excerpt: 'Sub-250ms end-to-end hybrid query latency with reciprocal rank fusion.',
        relevance: '97.9% match',
      },
    ],
  },
  {
    id: 'reliability-resilience',
    label: 'Reliability and resilience matter m...',
    question: 'Why do reliability and resilience matter most in enterprise RAG systems?',
    userTime: '03:34 PM',
    assistantTime: 'Butterfly · 03:34 PM',
    sourcesCount: 2,
    intro: 'Enterprise knowledge platforms require strict reliability and fault tolerance standards:',
    bullets: [
      {
        title: 'Deterministic Citations',
        text: 'Ensures every generated fact has verifiable inline passage references without speculative hallucination [1].',
      },
      {
        title: 'Tenant Vector Isolation',
        text: 'Each workspace maintains independent Chroma collections with SHA-256 chunk hashes [2].',
      },
      {
        title: 'Failover Resilience',
        text: 'Automatic SQLite and PostgreSQL pool failover ensures zero service interruption during traffic spikes [2].',
      },
    ],
    sources: [
      {
        index: 1,
        title: 'Enterprise_Architecture.pdf',
        detail: 'System stability & fault tolerance guidelines',
        excerpt: 'RAG pipelines must guarantee deterministic passage retrieval and isolated vector stores.',
        relevance: '98.7% match',
      },
      {
        index: 2,
        title: 'Production_Runbook.md',
        detail: 'Section 4 · High Availability & Failover',
        excerpt: 'Chroma persistence with SHA-256 deterministic chunk indexing ensures zero data drift.',
        relevance: '96.2% match',
      },
    ],
  },
]

const allThreads = [pinnedThread, ...recentThreads]

export default function Workplace() {
  const [activeId, setActiveId] = useState('who-is-dhrubaraj')
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState(false)
  const [rating, setRating] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 860 : true))
  const reduceMotion = useReducedMotion()

  const active = allThreads.find((item) => item.id === activeId) || null

  const selectConversation = (id) => {
    setActiveId(id)
    setSourcesOpen(false)
    setDraft('')
    setCopied(false)
    setRating(null)
    if (typeof window !== 'undefined' && window.innerWidth <= 860) {
      setSidebarOpen(false)
    }
  }

  const handleNewChat = () => {
    setActiveId(null)
    setDraft('')
    setSourcesOpen(false)
    setCopied(false)
    setRating(null)
  }

  const handleCopy = () => {
    if (!active) return
    const textToCopy = `${active.intro}\n\n` + active.bullets.map((b) => `• ${b.title}: ${b.text}`).join('\n')
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(textToCopy)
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
    const matched = allThreads.find(
      (item) => item.question.toLowerCase().includes(normalized) || item.label.toLowerCase().includes(normalized)
    ) || recentThreads[1]
    selectConversation(matched.id)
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

          {/* Left Sidebar */}
          <aside
            className={`demo-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}
            aria-label="Demo chats navigation"
          >
            <div className="demo-sidebar-inner">
              {/* Header: Logo + Butterfly + Search + Collapse Button */}
              <div className="demo-sidebar-header">
                <div className="demo-sidebar-brand" onClick={handleNewChat} role="button" tabIndex={0} title="Butterfly">
                  <img src="/butterflylogo.png" alt="Butterfly logo" className="demo-sidebar-brand-logo" />
                  <span>Butterfly</span>
                </div>
                <div className="demo-sidebar-header-actions">
                  <button
                    type="button"
                    className="demo-sidebar-icon-btn"
                    title="Search chats"
                    aria-label="Search chats"
                    onClick={() => {}}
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
                className={`demo-new-chat-btn ${activeId === null ? 'active' : ''}`}
                onClick={handleNewChat}
              >
                <SquarePen size={15} />
                <span>New Chat</span>
              </button>

              {/* Navigation Items */}
              <div className="demo-sidebar-nav-group">
                <button type="button" className="demo-nav-btn" onClick={handleNewChat}>
                  <Database size={15} />
                  <span>Data Center</span>
                </button>
                <button type="button" className="demo-nav-btn" onClick={handleNewChat}>
                  <Blocks size={15} />
                  <span>Plugins</span>
                </button>
              </div>

              {/* Pinned Section */}
              <div className="demo-sidebar-section-title">
                <span>Pinned</span>
              </div>
              <div className="demo-sidebar-pinned-list">
                <button
                  type="button"
                  className={`demo-chat-thread-btn ${activeId === pinnedThread.id ? 'active' : ''}`}
                  onClick={() => selectConversation(pinnedThread.id)}
                  title={pinnedThread.label}
                >
                  <span className="demo-chat-thread-title">{pinnedThread.label}</span>
                </button>
              </div>

              {/* Your chats Section */}
              <div className="demo-sidebar-section-title demo-your-chats-header">
                <span>Your chats</span>
                <Filter size={13} className="demo-sidebar-filter-icon" />
              </div>

              {/* List of Recent Threads */}
              <div className="demo-sidebar-chats">
                {recentThreads.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`demo-chat-thread-btn ${activeId === item.id ? 'active' : ''}`}
                    onClick={() => selectConversation(item.id)}
                    title={item.label}
                  >
                    <span className="demo-chat-thread-title">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Sidebar Footer with Dhrubaraj Pati Profile */}
              <div className="demo-sidebar-footer">
                <div className="demo-user-row">
                  <div className="demo-user-avatar" title="Dhrubaraj Pati">
                    <span className="demo-avatar-face">👨‍💻</span>
                  </div>
                  <div className="demo-user-details">
                    <span className="demo-user-name">Dhrubaraj Pati</span>
                    <span className="demo-user-plan">Free</span>
                  </div>
                  <button type="button" className="demo-user-settings-btn" title="Settings" aria-label="Settings">
                    <Settings size={15} />
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Chat Canvas */}
          <div className="demo-chat-canvas">
            {!sidebarOpen && (
              <button
                type="button"
                className="demo-sidebar-expand-btn demo-canvas-float-toggle"
                onClick={() => setSidebarOpen(true)}
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <PanelLeft size={15} />
              </button>
            )}

            {/* View 1: Empty Greeting State */}
            {activeId === null && (
              <div className="demo-canvas-empty-state">
                <h1 className="demo-empty-greeting">How can I help, Dhrubaraj?</h1>

                <form className="demo-empty-composer-card" onSubmit={submitDemo}>
                  <button
                    type="button"
                    className="demo-composer-plus-btn"
                    title="Attach document or context"
                    aria-label="Attach context"
                  >
                    <Plus size={16} />
                  </button>

                  <input
                    type="text"
                    className="demo-composer-input"
                    placeholder="Ask anything"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    aria-label="Ask anything"
                  />

                  <div className="demo-composer-actions">
                    <button
                      type="button"
                      className="demo-composer-sources-btn"
                      title="Connected Sources"
                    >
                      <span>Sources</span>
                      <ChevronDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="demo-composer-mic-btn"
                      title="Voice Input"
                      aria-label="Voice input"
                    >
                      <Mic size={16} />
                    </button>
                  </div>
                </form>

                <p className="demo-empty-disclaimer">
                  Butterfly.ai can make mistakes. Verify important info and sources.
                </p>
              </div>
            )}

            {/* View 2: Active Chat Message Design (Exact match with user screenshot) */}
            {activeId !== null && active && (
              <div className="demo-chat-view-container">
                {/* Scrollable messages flow */}
                <div className="demo-chat-messages-scroll">
                  {/* User Question Row (Right-aligned with yellow avatar & timestamp) */}
                  <div className="demo-user-msg-group">
                    <div className="demo-user-msg-row">
                      <div className="demo-user-msg-bubble">
                        <p>{active.question}</p>
                      </div>
                      <div className="demo-user-avatar demo-user-msg-avatar" title="Dhrubaraj Pati" aria-hidden="true">
                        <span className="demo-avatar-face">👨‍💻</span>
                      </div>
                    </div>
                    <span className="demo-user-msg-time">{active.userTime}</span>
                  </div>

                  {/* Assistant Answer Row (Left-aligned, Used Sources pill, Bullet list, Action buttons) */}
                  <div className="demo-assistant-msg-group">
                    {/* Used Sources dropdown pill */}
                    <button
                      type="button"
                      className="demo-sources-pill-btn"
                      onClick={() => setSourcesOpen((prev) => !prev)}
                      aria-expanded={sourcesOpen}
                    >
                      <Database size={13} />
                      <span>Used {active.sourcesCount} {active.sourcesCount === 1 ? 'source' : 'sources'}</span>
                      <ChevronDown size={13} className={`sources-chevron ${sourcesOpen ? 'open' : ''}`} />
                    </button>

                    {/* Expandable Sources Drawer */}
                    {sourcesOpen && (
                      <div className="demo-sources-expanded-drawer">
                        {active.sources.map((src) => (
                          <div key={src.index} className="demo-source-mini-card">
                            <span className="mini-card-badge">[{src.index}] {src.title}</span>
                            <span className="mini-card-detail">{src.detail}</span>
                            <p className="mini-card-quote">"{src.excerpt}"</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Introductory statement */}
                    <p className="demo-assistant-intro">{active.intro}</p>

                    {/* Bullet list with bold categories and citation tags */}
                    <ul className="demo-answer-bullet-list">
                      {active.bullets.map((b, idx) => (
                        <li key={idx} className="demo-answer-bullet-item">
                          <strong>{b.title}</strong>: {b.text}
                        </li>
                      ))}
                    </ul>

                    {/* Action Bar (Thumbs Up, Thumbs Down, Copy, and timestamp) */}
                    <div className="demo-assistant-actions-row">
                      <div className="demo-action-icons-wrap">
                        <button
                          type="button"
                          className={`demo-icon-action-btn ${rating === 'up' ? 'active' : ''}`}
                          onClick={() => handleRating('up')}
                          title="Good response"
                          aria-label="Good response"
                        >
                          <ThumbsUp size={14} />
                        </button>
                        <button
                          type="button"
                          className={`demo-icon-action-btn ${rating === 'down' ? 'active' : ''}`}
                          onClick={() => handleRating('down')}
                          title="Poor response"
                          aria-label="Poor response"
                        >
                          <ThumbsDown size={14} />
                        </button>
                        <button
                          type="button"
                          className={`demo-icon-action-btn ${copied ? 'copied' : ''}`}
                          onClick={handleCopy}
                          title="Copy response"
                          aria-label="Copy response"
                        >
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </div>
                      <span className="demo-assistant-timestamp">{active.assistantTime}</span>
                    </div>
                  </div>
                </div>

                {/* Floating scroll down button */}
                <button
                  type="button"
                  className="demo-scroll-down-btn"
                  title="Scroll to bottom"
                  aria-label="Scroll to bottom"
                >
                  <ArrowDown size={14} />
                </button>

                {/* Bottom Composer Bar */}
                <div className="demo-chat-bottom-composer-wrap">
                  <form className="demo-empty-composer-card" onSubmit={submitDemo}>
                    <button
                      type="button"
                      className="demo-composer-plus-btn"
                      title="Attach context"
                      aria-label="Attach context"
                    >
                      <Plus size={16} />
                    </button>

                    <input
                      type="text"
                      className="demo-composer-input"
                      placeholder="Ask anything"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      aria-label="Ask anything"
                    />

                    <div className="demo-composer-actions">
                      <button
                        type="button"
                        className="demo-composer-sources-btn"
                        title="Sources"
                      >
                        <span>Sources</span>
                        <ChevronDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="demo-composer-mic-btn"
                        title="Voice Input"
                        aria-label="Voice input"
                      >
                        <Mic size={16} />
                      </button>
                    </div>
                  </form>

                  <p className="demo-empty-disclaimer">
                    Butterfly.ai can make mistakes. Verify important info and sources.
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
