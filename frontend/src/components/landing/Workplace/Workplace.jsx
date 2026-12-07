import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Filter,
  Globe,
  Info,
  LogOut,
  Menu,
  MessageSquareHeart,
  Mic,
  MoreHorizontal,
  MoreVertical,
  Paperclip,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react'
import DatabaseIcon from '../../icons/Database.jsx'
import PluginsIcon from '../../icons/Plugins.jsx'
import SearchIcon from '../../icons/Search.jsx'
import SidebarIcon from '../../icons/Sidebar.jsx'
import WrittingIcon from '../../icons/Writting.jsx'
import UserAvatar from '../../ui/UserAvatar.jsx'
import UserMessageMeta from '../../ui/UserMessageMeta.jsx'
import { ProjectIcon } from '../../ui/SidebarProjects.jsx'
import InlineCitation from '../../InlineCitation.jsx'
import MessageSources from '../../MessageSources.jsx'
import ResponseActions from '../../ResponseActions.jsx'
import './workplace.css'

const DEMO_USER = {
  id: 'demo-user',
  name: 'Dhrubaraj Pati',
  email: 'dhrubaraj@butterfly.ai',
}

const DEMO_PROJECTS = [
  {
    id: 'proj-engineering',
    name: 'Engineering Specs',
    icon: 'folder',
    color: '#60a5fa',
  },
  {
    id: 'proj-policy',
    name: 'Company Policies',
    icon: 'book',
    color: '#c084fc',
  },
]

const DEMO_SOURCES = [
  {
    key: 'Benchmark_Report_Q4.pdf',
    source: 'Benchmark_Report_Q4.pdf',
    type: 'drive',
    chunkCount: 31,
  },
  {
    key: 'Architecture_Review.md',
    source: 'Architecture_Review.md',
    type: 'upload',
    chunkCount: 24,
  },
  {
    key: 'Employee_Handbook.pdf',
    source: 'Employee_Handbook.pdf',
    type: 'drive',
    chunkCount: 42,
  },
  {
    key: 'Security_Compliance_2026.pdf',
    source: 'Security_Compliance_2026.pdf',
    type: 'upload',
    chunkCount: 19,
  },
]

const initialPinnedThreads = [
  {
    id: 'pinned-1',
    label: 'Employee Handbook leave policy',
    projectId: 'proj-policy',
    turns: [
      {
        id: 'p1-t1',
        question: 'What does the Employee Handbook say about parental leave?',
        userTime: '03:28 PM',
        assistantTime: '03:28 PM',
        intro: 'According to the internal policy documentation:',
        bullets: [
          {
            title: 'Section 4.2',
            text: 'Full-time employees receive up to 16 weeks of paid parental leave with full benefit continuity.',
            citations: [1],
          },
          {
            title: 'Advance Notice',
            text: 'Employees must submit formal notification to People Operations at least 30 days prior to the start date.',
            citations: [2],
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Employee_Handbook.pdf',
            source: 'Employee_Handbook.pdf',
            type: 'drive',
            preview: 'Eligible full-time employees may take up to 16 weeks of paid parental leave.',
          },
          {
            index: 2,
            title: 'Leave_Request_Guide.txt',
            source: 'Leave_Request_Guide.txt',
            type: 'upload',
            preview: 'Give your manager and People Operations 30 days notice when the timing is foreseeable.',
          },
        ],
      },
    ],
  },
]

const initialRecentThreads = [
  {
    id: 'q4-architecture-audit',
    label: 'Q4 system reliability & RAG audit',
    projectId: 'proj-engineering',
    turns: [
      {
        id: 'audit-t1',
        question: 'Summarize our Q4 latency bottlenecks and fixes',
        userTime: '03:36 PM',
        assistantTime: '03:36 PM',
        intro: 'Based on your Q4 reliability audit and architecture specifications, here are the key findings and fixes:',
        bullets: [
          {
            title: 'Vector Indexing Latency',
            text: 'Moving dense similarity search into PostgreSQL HNSW cosine indexing reduced p95 lookup latency to 28ms across 50,000 chunks.',
            citations: [1],
          },
          {
            title: 'Memory Footprint',
            text: 'Replacing local transformer weights with batched embedding requests lowered peak container memory usage by over 70%.',
            citations: [2],
          },
          {
            title: 'Tenant Isolation & Resilience',
            text: 'Enforced per-user filtering on vector queries with exponential retry backoff for upstream API rate limits.',
            citations: [1, 2],
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Benchmark_Report_Q4.pdf',
            source: 'Benchmark_Report_Q4.pdf',
            type: 'drive',
            preview: 'Cosine HNSW vector search across 50,000 chunks maintained 28.4ms p95 latency under concurrent load.',
          },
          {
            index: 2,
            title: 'Architecture_Review.md',
            source: 'Architecture_Review.md',
            type: 'upload',
            preview: 'Moving embeddings to batched API calls keeps API container memory comfortably below 150 MB.',
          },
        ],
      },
    ],
  },
  {
    id: 'hii',
    label: 'Hybrid RAG benchmarks',
    turns: [
      {
        id: 'hii-t1',
        question: 'How fast is retrieval across 50,000+ indexed pages?',
        userTime: '03:33 PM',
        assistantTime: '03:33 PM',
        intro: 'Query latency remains low even with tens of thousands of indexed document chunks:',
        bullets: [
          {
            title: 'pgvector HNSW Index',
            text: 'Approximate nearest neighbors with 768-dimension embeddings execute inside Supabase Postgres with sub-30ms lookup.',
            citations: [1],
          },
          {
            title: 'Hybrid RRF + BM25',
            text: 'Combines semantic vectors with sparse keyword scoring and streams tokens via FastAPI SSE.',
            citations: [2],
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Benchmark_Report_Q4.pdf',
            source: 'Benchmark_Report_Q4.pdf',
            type: 'drive',
            preview: 'Mean retrieval latency across 50,000 document chunks measured 28.4ms with cosine HNSW.',
          },
          {
            index: 2,
            title: 'Architecture_Review.md',
            source: 'Architecture_Review.md',
            type: 'upload',
            preview: 'FastAPI Server-Sent Events stream grounded responses in real time.',
          },
        ],
      },
    ],
  },
]

export default function Workplace() {
  const reduceMotion = useReducedMotion()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [compactSidebarOpen, setCompactSidebarOpen] = useState(false)
  const [pinnedThreads, setPinnedThreads] = useState(initialPinnedThreads)
  const [recentThreads, setRecentThreads] = useState(initialRecentThreads)
  const [activeId, setActiveId] = useState('q4-architecture-audit')
  const [pinnedCollapsed, setPinnedCollapsed] = useState(false)
  const [projectsCollapsed, setProjectsCollapsed] = useState(false)
  const [expandedProjectIds, setExpandedProjectIds] = useState(() => new Set(['proj-engineering']))
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [sidebarSearchOpen, setSidebarSearchOpen] = useState(false)
  const [sidebarFilter, setSidebarFilter] = useState('')
  const [sourceModalOpen, setSourceModalOpen] = useState(false)
  const [moreUploadsOpen, setMoreUploadsOpen] = useState(false)
  const [sourceDropdownOpen, setSourceDropdownOpen] = useState(false)
  const [mobileSourceOpen, setMobileSourceOpen] = useState(false)
  const [selectedSources, setSelectedSources] = useState([])
  const [webSearchEnabled, setWebSearchEnabled] = useState(false)
  const [draft, setDraft] = useState('')
  const [openSourcesMap, setOpenSourcesMap] = useState({})
  const [hoveredCitation, setHoveredCitation] = useState(null)
  const [ratingsMap, setRatingsMap] = useState({})
  const [customTurnsByThread, setCustomTurnsByThread] = useState({})
  const [demoNotice, setDemoNotice] = useState('')

  const allThreads = useMemo(() => [...pinnedThreads, ...recentThreads], [pinnedThreads, recentThreads])
  const active = allThreads.find((item) => item.id === activeId) || null
  const activeTurns = active ? [...active.turns, ...(customTurnsByThread[active.id] || [])] : []
  const isEmpty = !active

  const filteredRecentThreads = useMemo(() => {
    const query = sidebarFilter.trim().toLowerCase()
    if (!query) return recentThreads
    return recentThreads.filter((item) => item.label.toLowerCase().includes(query))
  }, [recentThreads, sidebarFilter])

  const filteredPinnedThreads = useMemo(() => {
    const query = sidebarFilter.trim().toLowerCase()
    if (!query) return pinnedThreads
    return pinnedThreads.filter((item) => item.label.toLowerCase().includes(query))
  }, [pinnedThreads, sidebarFilter])

  const showDemoToast = (text) => {
    setDemoNotice(text)
    window.clearTimeout(showDemoToast._timer)
    showDemoToast._timer = window.setTimeout(() => setDemoNotice(''), 2400)
  }

  const selectConversation = (id) => {
    setActiveId(id)
    setOpenSourcesMap({})
    setHoveredCitation(null)
    setDraft('')
    setSourceModalOpen(false)
    setSourceDropdownOpen(false)
    setMobileSourceOpen(false)
    setCompactSidebarOpen(false)
  }

  const startNewChat = () => {
    setActiveId(null)
    setDraft('')
    setOpenSourcesMap({})
    setHoveredCitation(null)
    setSourceModalOpen(false)
    setSourceDropdownOpen(false)
    setMobileSourceOpen(false)
    setCompactSidebarOpen(false)
  }

  const togglePinThread = (thread) => {
    const isPinned = pinnedThreads.some((item) => item.id === thread.id)
    if (isPinned) {
      setPinnedThreads((prev) => prev.filter((item) => item.id !== thread.id))
      setRecentThreads((prev) => [thread, ...prev])
    } else {
      setRecentThreads((prev) => prev.filter((item) => item.id !== thread.id))
      setPinnedThreads((prev) => [thread, ...prev])
    }
  }

  const toggleProjectExpand = (projectId) => {
    setExpandedProjectIds((prev) => {
      const next = new Set(prev)
      if (next.has(projectId)) next.delete(projectId)
      else next.add(projectId)
      return next
    })
  }

  const toggleSourceChoice = (key) => {
    setSelectedSources((prev) => (
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    ))
  }

  const toggleTurnSources = (turnId) => {
    setOpenSourcesMap((prev) => ({ ...prev, [turnId]: !prev[turnId] }))
  }

  const handleRateTurn = async (turnId, rating) => {
    setRatingsMap((prev) => ({ ...prev, [turnId]: rating }))
  }

  const submitDemo = (event) => {
    event?.preventDefault()
    const queryText = draft.trim()
    if (!queryText) return

    const activeSourceList = selectedSources.length > 0
      ? DEMO_SOURCES.filter((src) => selectedSources.includes(src.key))
      : DEMO_SOURCES.slice(0, 2)

    const turnId = `demo-turn-${Date.now()}`
    const newTurn = {
      id: turnId,
      question: queryText,
      userTime: '03:45 PM',
      assistantTime: '03:45 PM',
      intro: `Grounded synthesis for "${queryText}"${webSearchEnabled ? ' (including live Web context)' : ''}:`,
      bullets: [
        {
          title: 'Indexed Evidence',
          text: `Matched relevant passages across ${activeSourceList.length} connected source(s) inside your workspace.`,
          citations: [1],
        },
        {
          title: 'Citation Verification',
          text: 'Hover or click the source pills below to inspect exact document titles and excerpts.',
          citations: activeSourceList.length > 1 ? [2] : [1],
        },
      ],
      sources: activeSourceList.map((src, idx) => ({
        index: idx + 1,
        title: src.key,
        source: src.source,
        type: src.type,
        preview: `Verified excerpt from ${src.key} matching "${queryText}".`,
      })),
    }

    if (activeId) {
      setCustomTurnsByThread((prev) => ({
        ...prev,
        [activeId]: [...(prev[activeId] || []), newTurn],
      }))
    } else {
      const threadId = `demo-${Date.now()}`
      const created = {
        id: threadId,
        label: queryText.length > 26 ? `${queryText.slice(0, 26)}...` : queryText,
        turns: [newTurn],
      }
      setRecentThreads((prev) => [created, ...prev])
      setActiveId(threadId)
    }

    setDraft('')
    setSourceModalOpen(false)
    setSourceDropdownOpen(false)
  }

  const handleComposerKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submitDemo()
    }
  }

  const sourcesLabel = selectedSources.length > 0
    ? `${selectedSources.length} selected`
    : 'Sources'

  const renderSourcesMenu = (isMobile = false) => {
    const isOpen = isMobile ? mobileSourceOpen : sourceDropdownOpen
    const toggle = () => {
      if (isMobile) {
        setMobileSourceOpen((prev) => !prev)
        setSourceDropdownOpen(false)
      } else {
        setSourceDropdownOpen((prev) => !prev)
        setMobileSourceOpen(false)
      }
    }

    return (
      <div className={`source-dropdown ${isMobile ? 'chat-mobile-source-dropdown' : ''}`}>
        <button
          type="button"
          className={`source-dropdown-btn ${isMobile ? 'chat-mobile-source-btn' : ''}`}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={toggle}
          title="Filter connected sources"
        >
          <span>{sourcesLabel}</span>
          <ChevronDown size={15} className={`source-caret ${isOpen ? 'open' : ''}`} />
        </button>

        {isOpen && (
          <div className="source-dropdown-menu source-gemini-menu" role="menu" aria-label="Demo sources">
            <div className="source-gemini-header">
              <span>Sources ({DEMO_SOURCES.length})</span>
              <button
                type="button"
                className="source-gemini-refresh-btn"
                title="Reset selection"
                aria-label="Reset selection"
                onClick={() => setSelectedSources([])}
              >
                <RefreshCw size={13} />
              </button>
            </div>
            <button
              type="button"
              className={`source-gemini-item ${selectedSources.length === 0 ? 'is-selected' : ''}`}
              onClick={() => {
                setSelectedSources([])
                setSourceDropdownOpen(false)
                setMobileSourceOpen(false)
              }}
            >
              <span className="source-item-check-slot">
                {selectedSources.length === 0 && <Check size={14} />}
              </span>
              <span className="source-item-text">
                <span className="source-item-title">All sources</span>
                <span className="source-item-sub">Search across all {DEMO_SOURCES.length} documents</span>
              </span>
            </button>
            <div className="source-gemini-divider" />
            <div className="source-gemini-list">
              {DEMO_SOURCES.map((src) => {
                const checked = selectedSources.includes(src.key)
                return (
                  <button
                    key={src.key}
                    type="button"
                    className={`source-gemini-item ${checked ? 'is-selected' : ''}`}
                    onClick={() => toggleSourceChoice(src.key)}
                  >
                    <span className="source-item-check-slot">
                      {checked && <Check size={14} />}
                    </span>
                    <span className="source-item-text">
                      <span className="source-item-title">{src.key}</span>
                      <span className="source-item-sub">
                        {src.type === 'drive' ? 'Google Drive' : 'Upload'} · {src.chunkCount} chunks
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <section id="chat-demo" className="chat-demo-section" data-nav-theme="dark" aria-label="Interactive chat workspace preview">
      <div className="chat-demo-inner">
        <motion.div
          className={`premium-chat-demo chat-page demo-chat-page ${sidebarCollapsed ? 'collapsed' : ''}`}
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          {compactSidebarOpen && (
            <button
              type="button"
              className="compact-sidebar-backdrop"
              onClick={() => setCompactSidebarOpen(false)}
              aria-label="Close demo sidebar"
              tabIndex={-1}
            />
          )}

          {/* Collapsed Icon Rail matching real Chat page */}
          {sidebarCollapsed && (
            <aside
              className="chat-collapsed-rail"
              onClick={(event) => {
                if (event.target === event.currentTarget || event.target.classList.contains('rail-spacer')) {
                  setSidebarCollapsed(false)
                }
              }}
            >
              <button
                type="button"
                className="rail-logo"
                onClick={() => setSidebarCollapsed(false)}
                aria-label="Open sidebar"
                title="Open sidebar"
              >
                <img src="/butterflylogo.png" alt="Butterfly logo" className="rail-logo-img" />
                <SidebarIcon size={18} className="rail-open-icon" style={{ transform: 'scaleX(-1)' }} />
              </button>

              <button
                type="button"
                className={`rail-icon-btn ${isEmpty ? 'active' : ''}`}
                onClick={startNewChat}
                aria-label="New chat"
                title="New chat"
              >
                <WrittingIcon size={17} />
              </button>

              <button
                type="button"
                className="rail-icon-btn"
                onClick={() => {
                  setSidebarCollapsed(false)
                  setSidebarSearchOpen(true)
                }}
                aria-label="Search chats"
                title="Search chats"
              >
                <SearchIcon size={17} />
              </button>

              <button
                type="button"
                className="rail-icon-btn"
                onClick={() => showDemoToast('Interactive demo: open /chat/data to manage sources')}
                aria-label="Data Center"
                title="Data Center"
              >
                <DatabaseIcon size={17} />
              </button>

              <button
                type="button"
                className="rail-icon-btn"
                onClick={() => showDemoToast('Interactive demo: open /chat/plugins for integrations')}
                aria-label="Plugins"
                title="Plugins"
              >
                <PluginsIcon size={17} />
              </button>

              <div className="rail-spacer" />

              <div className="rail-profile-wrap">
                <button
                  type="button"
                  className="rail-profile-btn"
                  onClick={() => {
                    setSidebarCollapsed(false)
                    setProfileMenuOpen(true)
                  }}
                  aria-label="Account menu"
                  title={DEMO_USER.name}
                >
                  <UserAvatar user={DEMO_USER} displayName={DEMO_USER.name} />
                </button>
              </div>
            </aside>
          )}

          {/* Expanded Left Sidebar matching real Sidebar.jsx */}
          {!sidebarCollapsed && (
            <aside className={`chat-sidebar ${compactSidebarOpen ? 'compact-open' : ''}`} aria-label="Demo sidebar">
              <div className="chat-sidebar-header">
                <button
                  type="button"
                  className="chat-sidebar-brand demo-brand-btn"
                  onClick={startNewChat}
                  title="Butterfly"
                >
                  <img src="/butterflylogo.png" alt="Butterfly logo" className="chat-sidebar-brand-logo" />
                  <span>Butterfly</span>
                </button>
                <div className="chat-sidebar-header-actions">
                  <button
                    type="button"
                    className="sidebar-action-icon-btn"
                    aria-label="Search chats"
                    title="Search chats"
                    onClick={() => setSidebarSearchOpen((prev) => !prev)}
                  >
                    <SearchIcon size={18} />
                  </button>
                  <button
                    type="button"
                    className="sidebar-toggle-btn"
                    aria-label="Collapse sidebar"
                    title="Collapse sidebar"
                    onClick={() => {
                      if (compactSidebarOpen) {
                        setCompactSidebarOpen(false)
                      } else {
                        setSidebarCollapsed(true)
                      }
                    }}
                  >
                    <SidebarIcon size={18} />
                  </button>
                </div>
              </div>

              {sidebarSearchOpen && (
                <div className="demo-sidebar-search-box">
                  <input
                    type="search"
                    value={sidebarFilter}
                    onChange={(event) => setSidebarFilter(event.target.value)}
                    placeholder="Filter demo chats..."
                    aria-label="Filter demo chats"
                  />
                </div>
              )}

              <div className="sidebar-nav-group">
                <button
                  type="button"
                  className={`history-btn new-chat-pill ${isEmpty ? 'active' : ''}`}
                  onClick={startNewChat}
                >
                  <WrittingIcon size={18} />
                  <span>New chat</span>
                </button>
                <button
                  type="button"
                  className="history-btn"
                  onClick={() => showDemoToast('Demo preview — visit Get Started to upload files')}
                >
                  <DatabaseIcon size={18} />
                  <span>Data Center</span>
                </button>
                <button
                  type="button"
                  className="history-btn"
                  onClick={() => showDemoToast('Demo preview — Drive, Notion, and MCP tools supported')}
                >
                  <PluginsIcon size={18} />
                  <span>Plugins</span>
                </button>
              </div>

              <div className="sidebar-threads-scroll">
                {filteredPinnedThreads.length > 0 && (
                  <div className="sidebar-pinned-section">
                    <button
                      type="button"
                      className="chat-sidebar-section-title pinned-section-header"
                      onClick={() => setPinnedCollapsed((prev) => !prev)}
                      aria-expanded={!pinnedCollapsed}
                    >
                      <span>Pinned</span>
                      <ChevronDown size={14} className={`pinned-header-chevron ${pinnedCollapsed ? 'is-collapsed' : ''}`} />
                    </button>
                    {!pinnedCollapsed && (
                      <div className="sidebar-pinned-list">
                        {filteredPinnedThreads.map((thread) => (
                          <div key={thread.id} className={`history-item ${activeId === thread.id ? 'active' : ''} is-pinned`}>
                            <button
                              type="button"
                              className={`history-btn ${activeId === thread.id ? 'active' : ''}`}
                              onClick={() => selectConversation(thread.id)}
                              title={thread.label}
                            >
                              <span className="history-title-text">{thread.label}</span>
                            </button>
                            <button
                              type="button"
                              className="history-pin-btn"
                              title="Unpin"
                              aria-label={`Unpin ${thread.label}`}
                              onClick={(event) => {
                                event.stopPropagation()
                                togglePinThread(thread)
                              }}
                            >
                              <Pin size={14} fill="currentColor" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="sidebar-projects-section">
                  <div className="sidebar-projects-header-row">
                    <button
                      type="button"
                      className="chat-sidebar-section-title pinned-section-header sidebar-projects-toggle"
                      onClick={() => setProjectsCollapsed((prev) => !prev)}
                      aria-expanded={!projectsCollapsed}
                    >
                      <span>Projects</span>
                      <ChevronDown size={14} className={`pinned-header-chevron ${projectsCollapsed ? 'is-collapsed' : ''}`} />
                    </button>
                    <button
                      type="button"
                      className="sidebar-projects-add-btn"
                      aria-label="New project"
                      title="New project"
                      onClick={() => showDemoToast('Projects group your chats and custom instructions')}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  {!projectsCollapsed && (
                    <div className="sidebar-projects-list">
                      {DEMO_PROJECTS.map((project) => {
                        const expanded = expandedProjectIds.has(project.id)
                        const childThreads = allThreads.filter((t) => t.projectId === project.id)
                        return (
                          <div key={project.id} className="project-group">
                            <div className="project-folder-row">
                              <button
                                type="button"
                                className="project-folder-btn"
                                onClick={() => toggleProjectExpand(project.id)}
                                aria-expanded={expanded}
                              >
                                <ProjectIcon icon={project.icon} color={project.color} size={16} />
                                <span className="project-folder-name">{project.name}</span>
                              </button>
                            </div>
                            {expanded && childThreads.length > 0 && (
                              <div className="demo-project-threads">
                                {childThreads.map((thread) => (
                                  <div key={`proj-${thread.id}`} className={`history-item ${activeId === thread.id ? 'active' : ''}`}>
                                    <button
                                      type="button"
                                      className={`history-btn ${activeId === thread.id ? 'active' : ''}`}
                                      onClick={() => selectConversation(thread.id)}
                                      title={thread.label}
                                    >
                                      <span className="history-title-text">{thread.label}</span>
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div className="chat-sidebar-section-title all-chats-section-title">
                  <span>All</span>
                  <button
                    type="button"
                    className="sidebar-filter-btn"
                    title="Filter chats"
                    aria-label="Filter chats"
                    onClick={() => setSidebarSearchOpen((prev) => !prev)}
                  >
                    <Filter size={14} />
                  </button>
                </div>

                {filteredRecentThreads.map((thread) => (
                  <div key={thread.id} className={`history-item ${activeId === thread.id ? 'active' : ''}`}>
                    <button
                      type="button"
                      className={`history-btn ${activeId === thread.id ? 'active' : ''}`}
                      onClick={() => selectConversation(thread.id)}
                      title={thread.label}
                    >
                      <span className="history-title-text">{thread.label}</span>
                    </button>
                    <button
                      type="button"
                      className="history-pin-btn"
                      title="Pin chat"
                      aria-label={`Pin ${thread.label}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        togglePinThread(thread)
                      }}
                    >
                      <PinOff size={14} />
                    </button>
                    <button
                      type="button"
                      className="history-options-btn"
                      aria-label={`Options for ${thread.label}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        togglePinThread(thread)
                      }}
                    >
                      <MoreHorizontal size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="chat-sidebar-footer">
                {profileMenuOpen && (
                  <div className="profile-dropup">
                    <p>{DEMO_USER.email}</p>
                    <button type="button" onClick={() => { setProfileMenuOpen(false); showDemoToast('Interactive demo profile menu') }}><Settings size={15} /> Settings <span>⇧⌘,</span></button>
                    <button type="button" onClick={() => { setProfileMenuOpen(false); showDemoToast('Help & FAQ available after login') }}><CircleHelp size={15} /> Help & FAQ</button>
                    <button type="button" onClick={() => { setProfileMenuOpen(false); showDemoToast('Butterfly v1.0 RAG Engine') }}><Info size={15} /> Learn more <ChevronRight size={14} /></button>
                    <button type="button" onClick={() => { setProfileMenuOpen(false); showDemoToast('Feedback modal opens inside Chat') }}><MessageSquareHeart size={15} /> Give feedback</button>
                    <hr />
                    <button type="button" onClick={() => setProfileMenuOpen(false)}><LogOut size={15} /> Close menu</button>
                    <div className="profile-product-version" aria-label="Butterfly version 1.0">
                      <span>Butterfly</span>
                      <strong>v1.0</strong>
                    </div>
                  </div>
                )}

                <div className="sidebar-user-row">
                  <button
                    type="button"
                    className="user-pill-btn"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    aria-expanded={profileMenuOpen}
                    title="Account menu"
                  >
                    <div className="user-avatar-badge">
                      <UserAvatar user={DEMO_USER} displayName={DEMO_USER.name} />
                    </div>
                    <div className="user-info-text">
                      <span className="user-display-name">{DEMO_USER.name}</span>
                      <span className="user-plan-badge">Free</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="sidebar-settings-gear-btn"
                    aria-label="Settings"
                    title="Settings"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                  >
                    <Settings size={18} />
                  </button>
                </div>
              </div>
            </aside>
          )}

          {/* Main Chat Canvas */}
          <div className={`chat-canvas ${isEmpty ? 'is-empty' : ''}`}>
            {demoNotice && (
              <div className="demo-inline-toast" role="status">
                {demoNotice}
              </div>
            )}

            {/* Mobile/Compact Topbar matching Chat.jsx */}
            <header className="chat-mobile-topbar">
              <div className="chat-mobile-topbar-left">
                <button
                  type="button"
                  className={`compact-sidebar-open-btn ${compactSidebarOpen ? 'is-hidden' : ''}`}
                  onClick={() => {
                    setSidebarCollapsed(false)
                    setCompactSidebarOpen(true)
                  }}
                  aria-label="Open sidebar"
                  aria-expanded={compactSidebarOpen}
                >
                  <Menu size={20} strokeWidth={1.8} />
                </button>

                <div className="chat-mobile-brand-source">
                  <span className="chat-mobile-brand-name">Butterfly</span>
                  {renderSourcesMenu(true)}
                </div>
              </div>

              <div className="chat-mobile-topbar-right">
                <button
                  type="button"
                  className="chat-mobile-icon-btn"
                  onClick={startNewChat}
                  aria-label="New chat"
                  title="New chat"
                >
                  <WrittingIcon size={18} />
                </button>
                {active ? (
                  <button
                    type="button"
                    className="chat-mobile-icon-btn"
                    aria-label="Thread options"
                    onClick={() => togglePinThread(active)}
                    title={pinnedThreads.some((t) => t.id === active.id) ? 'Unpin chat' : 'Pin chat'}
                  >
                    <MoreVertical size={18} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="chat-mobile-avatar-btn"
                    aria-label="Profile"
                    onClick={() => setCompactSidebarOpen(true)}
                  >
                    <UserAvatar user={DEMO_USER} displayName={DEMO_USER.name} maxInitials={2} className="chat-mobile-avatar-inner" />
                  </button>
                )}
              </div>
            </header>

            <div className="chat-scroll-container">
              <div className="message-stack">
                {isEmpty ? (
                  <div className="chat-empty-state">
                    <img src="/butterflylogo.png" alt="" className="chat-empty-logo" aria-hidden="true" />
                    <h1>How can I help, Dhrubaraj?</h1>
                  </div>
                ) : (
                  activeTurns.map((turn) => {
                    const plainCopyText = `${turn.intro}\n\n${turn.bullets.map((b) => `• ${b.title}: ${b.text}`).join('\n')}`
                    return (
                      <div key={turn.id} className="demo-turn-pair">
                        <div className="message user">
                          <div className="user-message-row">
                            <div className="user-message-body">
                              <div className="bubble">{turn.question}</div>
                              <UserMessageMeta
                                text={turn.question}
                                ts={turn.userTime}
                                onError={(msg) => showDemoToast(msg)}
                              />
                            </div>
                            <div className="user-message-avatar" aria-hidden="true" title={DEMO_USER.name}>
                              <UserAvatar
                                user={DEMO_USER}
                                displayName={DEMO_USER.name}
                                maxInitials={2}
                                className="user-message-avatar-inner"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="message assistant">
                          <div className="bubble">
                            <p>{turn.intro}</p>
                            <ul>
                              {turn.bullets.map((bullet, idx) => {
                                const citationSources = (bullet.citations || [])
                                  .map((citIdx) => turn.sources.find((s) => s.index === citIdx))
                                  .filter(Boolean)
                                return (
                                  <li key={idx}>
                                    <strong>{bullet.title}:</strong> {bullet.text}{' '}
                                    {citationSources.length > 0 && (
                                      <InlineCitation
                                        sources={citationSources}
                                        messageId={turn.id}
                                        onHoverCitation={setHoveredCitation}
                                      />
                                    )}
                                  </li>
                                )
                              })}
                            </ul>
                          </div>

                          <MessageSources
                            message={{ id: turn.id, sources: turn.sources }}
                            expanded={Boolean(openSourcesMap[turn.id])}
                            hoveredCitation={hoveredCitation}
                            onToggle={toggleTurnSources}
                          />

                          <ResponseActions
                            text={plainCopyText}
                            rating={ratingsMap[turn.id] || null}
                            canRate={true}
                            onRate={(rating) => handleRateTurn(turn.id, rating)}
                            onError={(msg) => showDemoToast(msg)}
                          />

                          <span>{`Butterfly • ${turn.assistantTime}`}</span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* Bottom / Centered Gemini Capsule Composer matching Chat.jsx */}
            <div className="chat-composer-container">
              <form className="chat-input-row" onSubmit={submitDemo}>
                <div className="prompt-tool-wrap">
                  <button
                    type="button"
                    className={`prompt-tool-btn ${sourceModalOpen ? 'active' : ''}`}
                    aria-label={sourceModalOpen ? 'Close add source' : 'Add source'}
                    title={sourceModalOpen ? 'Close' : 'Add documents or links'}
                    onClick={() => {
                      setSourceModalOpen((prev) => !prev)
                      setMoreUploadsOpen(false)
                    }}
                  >
                    {sourceModalOpen ? <X size={20} /> : <Plus size={20} />}
                  </button>

                  {sourceModalOpen && (
                    <div className="add-source-popover" role="dialog" aria-label="Demo add source menu">
                      <button
                        type="button"
                        className="add-source-item"
                        onClick={() => {
                          setSourceModalOpen(false)
                          showDemoToast('Interactive demo: try typing a question below!')
                        }}
                      >
                        <Paperclip size={18} className="add-source-icon" />
                        <span>Upload files</span>
                      </button>
                      <button
                        type="button"
                        className="add-source-item"
                        onClick={() => {
                          setSourceModalOpen(false)
                          showDemoToast('Google Drive sync is available in Data Center')
                        }}
                      >
                        <img src="/icons/Gdrive.png" alt="Google Drive" className="add-source-icon add-source-drive-img" />
                        <span>Add from Drive</span>
                      </button>
                      <div className="add-source-group">
                        <button
                          type="button"
                          className="add-source-item"
                          onClick={() => setMoreUploadsOpen((prev) => !prev)}
                        >
                          <MoreHorizontal size={18} className="add-source-icon" />
                          <span>More uploads</span>
                          <ChevronRight size={16} className={`add-source-chevron ${moreUploadsOpen ? 'open' : ''}`} />
                        </button>
                        {moreUploadsOpen && (
                          <div className="add-source-sub-panel">
                            <div className="add-source-url-input-wrap">
                              <input
                                type="url"
                                placeholder="https://example.com/docs"
                                className="add-source-url-input"
                                readOnly
                                onClick={() => showDemoToast('URL indexing works live inside Chat')}
                              />
                              <button
                                type="button"
                                className="add-source-url-btn"
                                onClick={() => setSourceModalOpen(false)}
                              >
                                Add
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="chat-textarea-container">
                  <textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    placeholder="Ask anything..."
                    rows={1}
                    aria-label="Ask anything"
                  />
                </div>

                <div className="chat-input-right-tools">
                  {renderSourcesMenu(false)}

                  <button
                    type="button"
                    className={`chat-web-search-btn ${webSearchEnabled ? 'active' : ''}`}
                    onClick={() => setWebSearchEnabled((prev) => !prev)}
                    aria-pressed={webSearchEnabled}
                    title={webSearchEnabled ? 'Live Web Search: ON' : 'Live Web Search: OFF'}
                  >
                    <Globe size={15} />
                    <span className="web-search-label">Web</span>
                  </button>

                  <button
                    type="button"
                    className="chat-mic-btn"
                    aria-label="Voice input"
                    title="Voice input"
                    onClick={() => showDemoToast('Voice input uses browser speech recognition')}
                  >
                    <Mic size={20} />
                  </button>

                  {draft.trim().length > 0 && (
                    <button
                      type="submit"
                      className="send-btn"
                      aria-label="Send message"
                      title="Send message"
                    >
                      <ArrowUp size={18} strokeWidth={2.4} />
                    </button>
                  )}
                </div>
              </form>

              <p className="chat-disclaimer">
                Butterfly.ai can make mistakes. Verify important info and sources.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
