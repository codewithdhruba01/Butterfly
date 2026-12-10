import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Cloud,
  Database,
  FileText,
  FolderSync,
  Globe,
  Maximize2,
  Menu,
  Mic,
  Minimize2,
  MoreHorizontal,
  MoreVertical,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import WrittingIcon from '../components/icons/Writting.jsx'
import {
  createBackendThread,
  deleteBackendThread,
  getIndexedSources,
  getThreadMessages,
  getThreads,
  ingestFiles,
  ingestUrl,
  logoutUser,
  queryRAG,
  queryRAGStream,
  rateResponse,
  renameBackendThread,
  saveIndexGuidance,
  submitFeedback,
  unindexSource,
} from '../api.js'
import FeedbackModal from '../components/FeedbackModal.jsx'
import useFeedbackInvitation from '../lib/useFeedbackInvitation.js'
import usePageSeo from '../lib/usePageSeo.js'
import UploadProgress from '../components/UploadProgress.jsx'
import SettingsModal from '../components/SettingsModal.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { parseMarkdownTable } from '../lib/markdownTable.js'
import { repairDisplayMojibake, repairSourceMetadata } from '../lib/sourceMetadata.js'
import UserAvatar from '../components/ui/UserAvatar.jsx'
import PluginsPage from './PluginsPage.jsx'
import ResponseActions from '../components/ResponseActions.jsx'
import KnowledgeBase from './KnowledgeBase.jsx'
import Sidebar from '../components/ui/Sidebar.jsx'
import ChatSearchModal, { parseThreadTimestamp } from '../components/ChatSearchModal.jsx'
import InlineCitation from '../components/InlineCitation.jsx'
import MessageSources from '../components/MessageSources.jsx'
import ProjectModal from '../components/ui/ProjectModal.jsx'
import { ProjectIcon } from '../components/ui/SidebarProjects.jsx'
import Tooltip from '../components/ui/Tooltip.jsx'
import UserMessageMeta from '../components/ui/UserMessageMeta.jsx'
import {
  assignThreadToProject,
  createProjectRecord,
  DEFAULT_PROJECT_COLOR,
  deleteProjectFromState,
  getProjectsStorageKey,
  loadProjectsState,
  removeThreadAssignments,
  saveProjectsState,
} from '../lib/projectsStorage.js'

function isSimpleGreeting(value) {
  const normalized = String(value || '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return /^(hi|hello|hey|hiya|howdy|good morning|good afternoon|good evening|hi there|hello there|hey there)$/.test(normalized)
}

const RETRIEVAL_ACTIVITY_STEPS = [
  { label: 'Understanding your question', Icon: Search },
  { label: 'Embedding your question', Icon: FolderSync },
  { label: 'Searching user-scoped chunks', Icon: Database },
  { label: 'Reranking relevant evidence', Icon: FolderSync },
  { label: 'Writing a response', Icon: Send },
]

function RetrievalActivity({ activity }) {
  const completed = activity?.stage === 'complete'
  const failed = activity?.stage === 'failed'
  const targetIndex = activity?.stage === 'searching'
    ? 2
    : activity?.stage === 'writing'
      ? 4
      : RETRIEVAL_ACTIVITY_STEPS.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [expanded, setExpanded] = useState(!completed)

  useEffect(() => {
    if (completed) {
      setActiveIndex(RETRIEVAL_ACTIVITY_STEPS.length)
      return undefined
    }
    if (failed || activeIndex >= targetIndex) return undefined
    const timer = window.setTimeout(() => {
      setActiveIndex((current) => Math.min(current + 1, targetIndex))
    }, 320)
    return () => window.clearTimeout(timer)
  }, [activeIndex, completed, failed, targetIndex])

  useEffect(() => {
    if (!completed) {
      setExpanded(true)
      return undefined
    }
    const timer = window.setTimeout(() => setExpanded(false), 900)
    return () => window.clearTimeout(timer)
  }, [completed])

  if (!activity) return null

  const label = failed
    ? 'Retrieval interrupted'
    : completed
      ? `Searched ${activity.sourceCount || 0} ${activity.sourceCount === 1 ? 'source' : 'sources'}`
      : RETRIEVAL_ACTIVITY_STEPS[Math.min(activeIndex, RETRIEVAL_ACTIVITY_STEPS.length - 1)].label

  return (
    <div className={`retrieval-activity ${failed ? 'is-failed' : ''}`}>
      <button type="button" className="retrieval-activity-trigger" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
        {completed ? <Check size={15} /> : <RefreshCw className={failed ? '' : 'spin'} size={15} />}
        <span role="status">{label}</span>
        <ChevronDown size={14} className={expanded ? 'is-open' : ''} />
      </button>
      <div className={`retrieval-activity-panel ${expanded ? 'is-open' : ''}`}>
        <div className="retrieval-activity-steps">
          {RETRIEVAL_ACTIVITY_STEPS.map(({ label: stepLabel, Icon }, index) => {
            const done = completed || index < activeIndex
            const active = !completed && !failed && index === activeIndex
            return (
              <div className={`retrieval-activity-step ${done ? 'is-done' : ''} ${active ? 'is-active' : ''}`} key={stepLabel}>
                <span className="retrieval-step-icon">
                  {done ? <Check size={13} /> : active ? <span className="retrieval-step-spinner" /> : <Icon size={13} />}
                </span>
                <span>{stepLabel}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function Chat({ user, onUserChange, onToast }) {
  const location = useLocation()
  const navigate = useNavigate()
  const abortRef = useRef(null)

  function makeMessageId(prefix = 'msg') {
    const now = Date.now()
    return window.crypto?.randomUUID?.() || `${prefix}-${now}-${Math.random().toString(36).slice(2, 8)}`
  }

  function makeThreadTitleFromMessage(text) {
    const trimmed = String(text || '').trim()
    if (!trimmed) {
      return 'New Chat'
    }
    return trimmed.length > 48 ? `${trimmed.slice(0, 48)}...` : trimmed
  }

  function normalizeMessage(message, index = 0) {
    const role = message?.role === 'assistant' ? 'assistant' : 'user'
    return {
      id: message?.id || makeMessageId(`legacy-${index}`),
      role,
      rating: message?.rating || null,
      requestId: message?.requestId || null,
      text: String(message?.text || ''),
      ts: String(message?.ts || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
      sources: Array.isArray(message?.sources) ? message.sources.map(repairSourceMetadata) : [],
      streaming: Boolean(message?.streaming),
      interrupted: Boolean(message?.interrupted || message?.action?.interrupted),
      action: message?.action || null,
      activity: null,
    }
  }

  function renderBoldText(text, keyPrefix) {
    const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g)
    return parts.map((part, partIndex) => (
      part.startsWith('**') && part.endsWith('**')
        ? <strong key={`${keyPrefix}-s-${partIndex}`}>{part.slice(2, -2)}</strong>
        : <span key={`${keyPrefix}-t-${partIndex}`}>{part}</span>
    ))
  }

  function renderInlineText(text, keyPrefix, message) {
    const value = String(text || '')
    const clusterRegex = /(\[\d+(?:\s*,\s*\d+)*\](?:\s*,?\s*\[\d+(?:\s*,\s*\d+)*\])*)/g
    const nodes = []
    let lastIndex = 0
    let match
    let counter = 0

    while ((match = clusterRegex.exec(value)) !== null) {
      const before = value.slice(lastIndex, match.index)
      if (before) {
        nodes.push(...renderBoldText(before, `${keyPrefix}-b-${counter}`))
      }

      const rawCluster = match[0]
      const indexMatches = (rawCluster.match(/\d+/g) || []).map((num) => Number(num))
      const resolvedSources = []
      const seenIndices = new Set()

      for (const citationIndex of indexMatches) {
        if (seenIndices.has(citationIndex)) continue
        const found = Array.isArray(message?.sources)
          ? message.sources.find((source) => Number(source.index) === citationIndex)
          : null
        if (found) {
          seenIndices.add(citationIndex)
          resolvedSources.push(found)
        }
      }

      if (resolvedSources.length > 0) {
        nodes.push(
          <InlineCitation
            key={`${keyPrefix}-c-${counter}`}
            sources={resolvedSources}
            messageId={message.id}
            onHoverCitation={setHoveredCitation}
          />,
        )
      } else {
        nodes.push(<span key={`${keyPrefix}-c-${counter}`}>{rawCluster}</span>)
      }

      lastIndex = match.index + rawCluster.length
      counter += 1
    }

    const tail = value.slice(lastIndex)
    if (tail) {
      nodes.push(...renderBoldText(tail, `${keyPrefix}-tail`))
    }

    return nodes
  }

  function renderAssistantText(text, message) {
    const lines = repairDisplayMojibake(text).replace(/\r\n/g, '\n').split('\n')
    const output = []
    let index = 0

    while (index < lines.length) {
      const trimmed = lines[index].trim()
      if (!trimmed) {
        index += 1
        continue
      }

      const table = parseMarkdownTable(lines, index)
      if (table) {
        output.push(
          <div className="assistant-table-wrap" key={`table-${output.length}`}>
            <table className="assistant-table">
              <thead>
                <tr>
                  {table.headers.map((cell, cellIndex) => (
                    <th className={`align-${table.alignments[cellIndex]}`} key={`th-${cellIndex}`} scope="col">
                      {renderInlineText(cell, `table-${output.length}-head-${cellIndex}`, message)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, rowIndex) => (
                  <tr key={`tr-${rowIndex}`}>
                    {row.map((cell, cellIndex) => (
                      <td className={`align-${table.alignments[cellIndex]}`} key={`td-${rowIndex}-${cellIndex}`}>
                        {renderInlineText(cell, `table-${output.length}-${rowIndex}-${cellIndex}`, message)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        )
        index = table.nextIndex
        continue
      }

      if (/^[-*•]\s+/.test(trimmed)) {
        const items = []
        while (index < lines.length) {
          const match = lines[index].trim().match(/^[-*•]\s+(.+)/)
          if (!match) break
          items.push(match[1])
          index += 1
        }
        output.push(
          <ul key={`ul-${output.length}`}>
            {items.map((item, itemIndex) => (
              <li key={`uli-${itemIndex}`}>{renderInlineText(item, `ul-${output.length}-${itemIndex}`, message)}</li>
            ))}
          </ul>,
        )
        continue
      }

      if (/^\d+[.)]\s+/.test(trimmed)) {
        const items = []
        while (index < lines.length) {
          const match = lines[index].trim().match(/^\d+[.)]\s+(.+)/)
          if (!match) break
          items.push(match[1])
          index += 1
        }
        output.push(
          <ol key={`ol-${output.length}`}>
            {items.map((item, itemIndex) => (
              <li key={`oli-${itemIndex}`}>{renderInlineText(item, `ol-${output.length}-${itemIndex}`, message)}</li>
            ))}
          </ol>,
        )
        continue
      }

      const headingMatch = trimmed.match(/^#{1,4}\s+(.+)/)
      if (headingMatch) {
        output.push(<h3 className="assistant-response-heading" key={`heading-${output.length}`}>{renderInlineText(headingMatch[1], `heading-${output.length}`, message)}</h3>)
        index += 1
        continue
      }

      const paragraph = [trimmed]
      index += 1
      while (index < lines.length) {
        const next = lines[index].trim()
        if (!next || /^[-*•]\s+/.test(next) || /^\d+[.)]\s+/.test(next) || /^#{1,4}\s+/.test(next) || parseMarkdownTable(lines, index)) break
        paragraph.push(next)
        index += 1
      }
      output.push(
        <p key={`p-${output.length}`}>
          {paragraph.map((part, partIndex) => (
            <span key={`line-${partIndex}`}>{partIndex > 0 && <br />}{renderInlineText(part, `p-${output.length}-${partIndex}`, message)}</span>
          ))}
        </p>,
      )
    }

    return output
  }

  const chatCacheKey = `butterfly_chat_cache_v2:${user?.id || user?.email || 'user'}`
  const pinnedStorageKey = `butterfly_pinned_threads:${user?.id || user?.email || 'user'}`
  const [pinnedCollapsed, setPinnedCollapsed] = useState(false)
  const [pinnedThreadIds, setPinnedThreadIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(pinnedStorageKey) || '[]')
      return new Set(Array.isArray(saved) ? saved : [])
    } catch {
      return new Set()
    }
  })

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(pinnedStorageKey) || '[]')
      setPinnedThreadIds(new Set(Array.isArray(saved) ? saved : []))
    } catch {
      setPinnedThreadIds(new Set())
    }
  }, [pinnedStorageKey])

  const togglePinThread = (threadId) => {
    if (!threadId) return
    setPinnedThreadIds((prev) => {
      const next = new Set(prev)
      if (next.has(threadId)) {
        next.delete(threadId)
      } else {
        next.add(threadId)
      }
      try {
        localStorage.setItem(pinnedStorageKey, JSON.stringify([...next]))
      } catch (err) {
        console.error('Failed to save pinned thread:', err)
      }
      return next
    })
  }

  const projectsStorageKey = getProjectsStorageKey(user)
  const [projectsCollapsed, setProjectsCollapsed] = useState(false)
  const [projectsState, setProjectsState] = useState(() => loadProjectsState(projectsStorageKey))
  const [expandedProjectIds, setExpandedProjectIds] = useState(() => {
    const initial = loadProjectsState(projectsStorageKey)
    return new Set(initial.activeProjectId ? [initial.activeProjectId] : [])
  })

  useEffect(() => {
    const loaded = loadProjectsState(projectsStorageKey)
    setProjectsState(loaded)
    setExpandedProjectIds(new Set(loaded.activeProjectId ? [loaded.activeProjectId] : []))
  }, [projectsStorageKey])

  const updateProjectsState = (updater) => {
    setProjectsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveProjectsState(projectsStorageKey, next)
      return next
    })
  }
  const [threads, setThreads] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(chatCacheKey) || '[]')
      return Array.isArray(cached)
        ? cached.map((thread) => ({ ...thread, messagesLoaded: true, pending: false }))
        : []
    } catch {
      return []
    }
  })
  const cachedThreadsRef = useRef(threads)
  const [activeThreadId, setActiveThreadId] = useState(
    () => new URLSearchParams(window.location.search).get('thread'),
  )
  const [threadStartup, setThreadStartup] = useState({ status: 'ready', error: '' })
  const [threadRetry, setThreadRetry] = useState(0)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [webSearchEnabled, setWebSearchEnabled] = useState(false)
  const { t } = useI18n()
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef(null)
  const textareaRef = useRef(null)
  const [isMultiline, setIsMultiline] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  useLayoutEffect(() => {
    const el = textareaRef.current
    if (!el) return

    if (isExpanded) {
      el.style.height = ''
      return
    }

    if (!input || input.trim() === '') {
      setIsMultiline(false)
      el.style.height = ''
      return
    }

    el.style.height = 'auto'
    const scrollH = el.scrollHeight
    const hasNewline = input.includes('\n')

    let shouldMulti = isMultiline
    if (!isMultiline) {
      if (hasNewline || scrollH > 38 || input.length > 70) {
        shouldMulti = true
      }
    } else {
      if (!hasNewline && input.length < 50 && scrollH <= 38) {
        shouldMulti = false
      }
    }

    setIsMultiline(shouldMulti)

    if (shouldMulti) {
      const newHeight = Math.min(Math.max(scrollH, 56), 200)
      el.style.height = `${newHeight}px`
    } else {
      el.style.height = ''
    }
  }, [input, isMultiline, isExpanded])

  useEffect(() => {
    if (!isExpanded) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsExpanded(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isExpanded])

  const handleComposerKeyDown = (e) => {
    const enterSends = localStorage.getItem('butterfly_enter_sends') !== 'false'
    if (enterSends) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        if (!loading && input.trim()) {
          sendMessage(e)
        }
      }
    } else {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        if (!loading && input.trim()) {
          sendMessage(e)
        }
      }
    }
  }

  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser.')
      return
    }
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      setIsListening(false)
      return
    }
    try {
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = true
      recognition.lang = 'en-US'
      recognitionRef.current = recognition
      recognition.onstart = () => setIsListening(true)
      recognition.onresult = (event) => {
        let transcript = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript
        }
        if (transcript) {
          setInput((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript))
        }
      }
      recognition.onerror = () => setIsListening(false)
      recognition.onend = () => setIsListening(false)
      recognition.start()
    } catch {
      setIsListening(false)
    }
  }

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop() } catch {}
      }
    }
  }, [])
  const [settingsModalOpen, setSettingsModalOpenState] = useState(() => {
    try {
      return (
        localStorage.getItem('butterfly_settings_open') === 'true' ||
        sessionStorage.getItem('butterfly_settings_open') === 'true'
      )
    } catch {
      return false
    }
  })
  const [settingsModalTab, setSettingsModalTabState] = useState(() => {
    try {
      return (
        localStorage.getItem('butterfly_settings_tab') ||
        sessionStorage.getItem('butterfly_settings_tab') ||
        'general'
      )
    } catch {
      return 'general'
    }
  })
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false)
  const recordSuccessfulAnswer = useFeedbackInvitation(user?.id || user?.email, {
    open: feedbackModalOpen,
    blocked: loading || settingsModalOpen,
    onOpen: () => setFeedbackModalOpen(true),
  })
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [compactSidebarOpen, setCompactSidebarOpen] = useState(false)

  const setSettingsModalOpen = (open) => {
    const nextVal = typeof open === 'function' ? open(settingsModalOpen) : open
    setSettingsModalOpenState(nextVal)
    try {
      if (nextVal) {
        localStorage.setItem('butterfly_settings_open', 'true')
        sessionStorage.setItem('butterfly_settings_open', 'true')
      } else {
        localStorage.removeItem('butterfly_settings_open')
        sessionStorage.removeItem('butterfly_settings_open')
      }
    } catch {}
  }

  const setSettingsModalTab = (tab) => {
    const nextTab = typeof tab === 'function' ? tab(settingsModalTab) : tab
    setSettingsModalTabState(nextTab)
    try {
      if (nextTab) {
        localStorage.setItem('butterfly_settings_tab', nextTab)
        sessionStorage.setItem('butterfly_settings_tab', nextTab)
      }
    } catch {}
  }

  const openSettingsModal = (tab = 'general') => {
    setFeedbackModalOpen(false)
    setSettingsModalTab(tab)
    setSettingsModalOpen(true)
  }

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCompactSidebarOpen(false)
        setSearchModalOpen((open) => !open)
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === ',' || e.keyCode === 188)) {
        e.preventDefault()
        openSettingsModal('general')
      }
      if (
        ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 's' || e.key === 'S')) ||
        ((e.metaKey || e.ctrlKey) && (e.key === 'b' || e.key === 'B')) ||
        ((e.metaKey || e.ctrlKey) && e.key === '\\')
      ) {
        e.preventDefault()
        if (window.matchMedia('(max-width: 920px)').matches) {
          setSidebarCollapsed(false)
          setCompactSidebarOpen((open) => !open)
        } else {
          setSidebarCollapsed((prev) => !prev)
        }
      }
      if (e.key === 'Escape') setCompactSidebarOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
  const [error, setError] = useState('')
  const [hoveredCitation, setHoveredCitation] = useState(null)
  const [expandedSourceMessages, setExpandedSourceMessages] = useState(new Set())
  const [indexedSources, setIndexedSources] = useState([])
  const [sourcesLoading, setSourcesLoading] = useState(false)
  const [sourcesUnindexing, setSourcesUnindexing] = useState(false)
  const sourcesBusy = sourcesLoading || sourcesUnindexing
  const [sourceMenuOpen, setSourceMenuOpen] = useState(false)
  const [sourceModalOpen, setSourceModalOpen] = useState(false)
  const [moreUploadsOpen, setMoreUploadsOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [threadMenu, setThreadMenu] = useState(null)
  const [projectMenu, setProjectMenu] = useState(null)
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const [renameDialog, setRenameDialog] = useState(null)
  const [deleteDialog, setDeleteDialog] = useState(null)
  const [projectDialog, setProjectDialog] = useState(null)
  const [deleteProjectDialog, setDeleteProjectDialog] = useState(null)
  const [moveProjectDialog, setMoveProjectDialog] = useState(null)
  const [threadActionPending, setThreadActionPending] = useState(false)
  const [selectedSourceKeys, setSelectedSourceKeys] = useState(new Set())
  const [quickUrl, setQuickUrl] = useState('')
  const [quickUploading, setQuickUploading] = useState(false)
  const [quickUploadProgress, setQuickUploadProgress] = useState(null)
  const [quickAddingUrl, setQuickAddingUrl] = useState(false)
  const addSourceMenuRef = useRef(null)
  const quickFileInputRef = useRef(null)
  const bottomRef = useRef(null)
  const chatScrollRef = useRef(null)
  const sourceDropdownRef = useRef(null)
  const topSourceDropdownRef = useRef(null)
  const threadMenuRef = useRef(null)
  const projectMenuRef = useRef(null)
  const renameInputRef = useRef(null)
  const projectInputRef = useRef(null)
  const [showScrollBottom, setShowScrollBottom] = useState(false)
  const [isCompactViewport, setIsCompactViewport] = useState(() => (
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 920px)').matches
      : false
  ))

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const mediaQuery = window.matchMedia('(max-width: 920px)')
    const syncViewport = (event) => setIsCompactViewport(event.matches)
    setIsCompactViewport(mediaQuery.matches)
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', syncViewport)
      return () => mediaQuery.removeEventListener('change', syncViewport)
    }
    mediaQuery.addListener?.(syncViewport)
    return () => mediaQuery.removeListener?.(syncViewport)
  }, [])

  const handleChatScroll = () => {
    const el = chatScrollRef.current
    if (!el) return
    const isOverflowing = el.scrollHeight > el.clientHeight + 80
    const isScrolledUp = el.scrollHeight - el.scrollTop - el.clientHeight > 100
    setShowScrollBottom(isOverflowing && isScrolledUp)
  }

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth' })
  }

  const appView = location.pathname.endsWith('/data')
    ? 'data'
    : location.pathname.endsWith('/plugins')
      ? 'plugins'
      : 'chat'

  const requestedThreadId = useMemo(
    () => new URLSearchParams(location.search).get('thread'),
    [location.search],
  )

  const sortedThreads = useMemo(
    () => [...threads].sort(
      (a, b) =>
        parseThreadTimestamp(b?.updatedAt ?? b?.updated_at ?? b?.createdAt ?? b?.created_at) -
        parseThreadTimestamp(a?.updatedAt ?? a?.updated_at ?? a?.createdAt ?? a?.created_at),
    ),
    [threads],
  )

  const pinnedThreads = useMemo(
    () => sortedThreads.filter((thread) => pinnedThreadIds.has(thread.id)),
    [sortedThreads, pinnedThreadIds],
  )

  const unpinnedThreads = useMemo(
    () => sortedThreads.filter((thread) => !pinnedThreadIds.has(thread.id)),
    [sortedThreads, pinnedThreadIds],
  )

  const activeThread = useMemo(
    () => threads.find((thread) => thread.id === activeThreadId) || null,
    [threads, activeThreadId],
  )

  usePageSeo({
    title:
      appView === 'data'
        ? 'Data Center - Butterfly'
        : appView === 'plugins'
          ? 'Plugins - Butterfly'
          : activeThread?.title
            ? `${activeThread.title} - Butterfly`
            : 'Workspace - Butterfly',
    description: 'Private Butterfly AI workspace for chatting with indexed documents, Drive folders, and web sources.',
    path: appView === 'data' ? '/chat/data' : appView === 'plugins' ? '/chat/plugins' : '/chat',
    noindex: true,
    image: '/og/chat.webp',
    imageAlt: 'Butterfly AI chat workspace preview',
  })

  const activeProject = useMemo(
    () => projectsState.projects.find((project) => project.id === projectsState.activeProjectId) || null,
    [projectsState.projects, projectsState.activeProjectId],
  )

  useEffect(() => {
    if (!activeThreadId) return
    const assignedProjectId = projectsState.threadProjectMap[activeThreadId]
    if (!assignedProjectId) return
    setExpandedProjectIds((prev) => {
      if (prev.has(assignedProjectId)) return prev
      const next = new Set(prev)
      next.add(assignedProjectId)
      return next
    })
  }, [activeThreadId, projectsState.threadProjectMap])

  const messages = activeThread?.messages || []
  const rawFirstName = user?.name?.split(' ')?.[0] || user?.email?.split('@')?.[0] || 'there'
  const firstName = rawFirstName ? `${rawFirstName.slice(0, 1).toUpperCase()}${rawFirstName.slice(1)}` : 'there'
  const displayName = firstName === 'there' ? 'Butterfly user' : firstName

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const cacheable = sortedThreads.slice(0, 12).map((thread) => ({
          id: thread.id,
          sessionId: thread.id,
          title: thread.title,
          updatedAt: thread.updatedAt,
          messagesLoaded: true,
          messages: (thread.messages || []).slice(-60).map((message) => ({
            ...message,
            streaming: false,
            activity: null,
            sources: (message.sources || []).map(({ text, ...source }) => source),
          })),
        }))
        localStorage.setItem(chatCacheKey, JSON.stringify(cacheable))
      } catch {
        // A cache write must never block or break the live conversation.
      }
    }, 450)
    return () => window.clearTimeout(timer)
  }, [chatCacheKey, sortedThreads])

  useEffect(() => {
    let cancelled = false
    async function bootstrapThreads() {
      setThreadStartup({ status: 'ready', error: '' })
      try {
        localStorage.removeItem('butterfly_chat_threads_v1')
        localStorage.removeItem('butterfly_active_thread_v1')
        const [result, requestedMessages] = await Promise.all([
          getThreads(),
          requestedThreadId
            ? getThreadMessages(requestedThreadId).catch(() => null)
            : Promise.resolve(null),
        ])
        const cachedById = new Map(cachedThreadsRef.current.map((thread) => [thread.id, thread]))
        const nextThreads = Array.isArray(result?.threads)
          ? result.threads.map((thread) => ({
            ...thread,
            sessionId: thread.id,
            messages: thread.id === requestedThreadId && requestedMessages
              ? (requestedMessages.messages || []).map((message, index) => normalizeMessage(message, index))
              : (cachedById.get(thread.id)?.messages || []),
            messagesLoaded: thread.id === requestedThreadId && Boolean(requestedMessages),
          }))
          : []
        if (!cancelled) {
          setThreads(nextThreads)
          setThreadStartup({ status: 'ready', error: '' })

          // Warm recent conversations after the shell is usable. This keeps the
          // first paint fast and makes subsequent switches feel immediate.
          const threadsToWarm = nextThreads.slice(0, 12).filter((thread) => !thread.messagesLoaded)
          void Promise.allSettled(threadsToWarm.map(async (thread) => {
            const messagesResult = await getThreadMessages(thread.id)
            return {
              id: thread.id,
              messages: (messagesResult.messages || []).map((message, index) => normalizeMessage(message, index)),
            }
          })).then((settled) => {
            if (cancelled) return
            const warmed = new Map(settled
              .filter((item) => item.status === 'fulfilled')
              .map((item) => [item.value.id, item.value.messages]))
            if (!warmed.size) return
            setThreads((prev) => prev.map((thread) => warmed.has(thread.id)
              ? { ...thread, messages: warmed.get(thread.id), messagesLoaded: true }
              : thread))
          })
        }
      } catch (err) {
        if (!cancelled) {
          setThreadStartup({ status: 'ready', error: err.message || 'Failed to load conversations.' })
          onToast?.({ type: 'error', message: err.message || 'Failed to load conversations.' })
        }
      }
    }
    void bootstrapThreads()
    return () => { cancelled = true }
  }, [user?.id, threadRetry])

  useEffect(() => {
    if (appView !== 'chat') return
    if (!requestedThreadId) {
      setActiveThreadId(null)
      return
    }
    if (threads.some((thread) => thread.id === requestedThreadId)) {
      setActiveThreadId(requestedThreadId)
    }
  }, [appView, requestedThreadId, threads])

  useEffect(() => {
    if (!activeThreadId) return undefined
    const targetThread = threads.find((thread) => thread.id === activeThreadId)
    if (targetThread?.messagesLoaded) return undefined
    let cancelled = false
    async function hydrate() {
      try {
        const result = await getThreadMessages(activeThreadId)
        if (cancelled) return
        setThreads((prev) => prev.map((thread) => thread.id === activeThreadId
          ? { ...thread, messages: (result.messages || []).map((message, index) => normalizeMessage(message, index)), messagesLoaded: true }
          : thread))
      } catch (err) {
        if (!cancelled) onToast?.({ type: 'error', message: err.message || 'Failed to load this conversation.' })
      }
    }
    void hydrate()
    return () => { cancelled = true }
  }, [activeThreadId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth' })
    handleChatScroll()
  }, [messages, loading])

  async function refreshIndexedSources() {
    setSourcesLoading(true)
    try {
      const result = await getIndexedSources()
      const sources = (result.sources || []).map(repairSourceMetadata)
      setIndexedSources(sources)
      setSelectedSourceKeys((prev) => new Set([...prev].filter((key) => sources.some((item) => item.key === key))))
    } catch (error) {
      onToast?.({ type: 'error', message: error.message || 'Failed to load indexed sources.' })
    } finally {
      setSourcesLoading(false)
    }
  }

  useEffect(() => {
    void refreshIndexedSources()
  }, [])

  useEffect(() => {
    function handleClickOutside(event) {
      const clickedInsideComposer = sourceDropdownRef.current?.contains(event.target)
      const clickedInsideHeader = topSourceDropdownRef.current?.contains(event.target)
      if (!clickedInsideComposer && !clickedInsideHeader) {
        setSourceMenuOpen(false)
      }
    }
    if (sourceMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [sourceMenuOpen])

  useEffect(() => {
    function handleClickOutside(event) {
      if (addSourceMenuRef.current && !addSourceMenuRef.current.contains(event.target)) {
        setSourceModalOpen(false)
        setMoreUploadsOpen(false)
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSourceModalOpen(false)
        setMoreUploadsOpen(false)
      }
    }
    if (sourceModalOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
        document.removeEventListener('keydown', handleKeyDown)
      }
    }
  }, [sourceModalOpen])

  useEffect(() => {
    if (!threadMenu) return undefined
    function closeThreadMenu(event) {
      if (!threadMenuRef.current?.contains(event.target)) setThreadMenu(null)
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setThreadMenu(null)
    }
    document.addEventListener('mousedown', closeThreadMenu)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeThreadMenu)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [threadMenu])

  useEffect(() => {
    if (!renameDialog) return undefined
    const timer = window.setTimeout(() => renameInputRef.current?.select(), 0)
    function closeOnEscape(event) {
      if (event.key === 'Escape' && !threadActionPending) setRenameDialog(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [renameDialog, threadActionPending])

  useEffect(() => {
    if (!projectMenu) return undefined
    function closeProjectMenu(event) {
      if (!projectMenuRef.current?.contains(event.target)) setProjectMenu(null)
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setProjectMenu(null)
    }
    document.addEventListener('mousedown', closeProjectMenu)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeProjectMenu)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [projectMenu])

  useEffect(() => {
    if (!projectDialog) return undefined
    const timer = window.setTimeout(() => projectInputRef.current?.focus(), 0)
    function closeOnEscape(event) {
      if (event.key === 'Escape') setProjectDialog(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [projectDialog])

  useEffect(() => {
    if (!deleteProjectDialog && !moveProjectDialog) return undefined
    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setDeleteProjectDialog(null)
        setMoveProjectDialog(null)
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [deleteProjectDialog, moveProjectDialog])

  useEffect(() => {
    if (!deleteDialog) return undefined
    function closeOnEscape(event) {
      if (event.key === 'Escape' && !threadActionPending) setDeleteDialog(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [deleteDialog, threadActionPending])

  function getSourceIcon(type) {
    const t = String(type || '').toLowerCase()
    if (t.includes('web') || t.includes('url') || t.includes('http')) {
      return <Globe size={13} />
    }
    if (t.includes('drive') || t.includes('google')) {
      return <Cloud size={13} />
    }
    return <FileText size={13} />
  }

  function formatSourceSubtitle(type) {
    const t = String(type || '').toLowerCase()
    if (t.includes('pdf')) return 'PDF document'
    if (t.includes('docx') || t.includes('word')) return 'Word document'
    if (t.includes('ppt') || t.includes('presentation')) return 'PowerPoint presentation'
    if (t.includes('txt') || t.includes('text')) return 'Text file'
    if (t.includes('drive') || t.includes('google')) return 'Google Drive'
    if (t.includes('web') || t.includes('url') || t.includes('http')) return 'Web link'
    return type ? `${type} source` : 'Indexed source'
  }

  async function addGuidedIndexMessage(userText, threadId) {
    if (!threadId) return
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const userMessage = {
      id: makeMessageId('user'),
      role: 'user',
      text: userText,
      ts: now,
      sources: [],
      streaming: false,
    }
    const assistantMessage = {
      id: makeMessageId('assistant'),
      role: 'assistant',
      text: `Hi ${user?.name?.split(' ')?.[0] || 'there'}, I can answer from your documents once your knowledge base has data. Please index a file, Drive document, or URL first.`,
      ts: now,
      sources: [],
      streaming: false,
      action: { label: 'Open Data Center', to: '/chat/data' },
    }
    try {
      const saved = await saveIndexGuidance(threadId, userText)
      userMessage.id = `${saved.request_id}:user`
      assistantMessage.id = `${saved.request_id}:assistant`
      assistantMessage.text = saved.answer
    } catch (error) {
      onToast?.({ type: 'error', message: error.message || 'Could not save this response.' })
    }
    updateThreadById(threadId, (thread) => ({
      ...thread,
      title: thread.messages.some((msg) => msg.role === 'user') ? thread.title : makeThreadTitleFromMessage(userText),
      updatedAt: Date.now(),
      messages: [...thread.messages, userMessage, assistantMessage],
    }))
  }

  function toggleSourceSelection(key) {
    setSelectedSourceKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  async function unindexSelectedSources() {
    if (sourcesBusy) return
    const keys = [...selectedSourceKeys]
    if (keys.length === 0) return
    const confirmed = window.confirm(`Unindex ${keys.length} selected source(s)?`)
    if (!confirmed) return

    setSourcesUnindexing(true)
    try {
      for (const key of keys) {
        await unindexSource(key)
      }
      onToast?.({ type: 'success', message: `Unindexed ${keys.length} source(s).` })
      setSelectedSourceKeys(new Set())
    } catch (error) {
      onToast?.({ type: 'error', message: error.message || 'Failed to unindex selected sources.' })
    } finally {
      // Refresh even after a partial failure so completed removals are visible.
      try {
        await refreshIndexedSources()
      } finally {
        setSourcesUnindexing(false)
      }
    }
  }

  async function quickUploadFiles(files) {
    if (quickUploading) return
    const picked = Array.from(files || [])
    if (picked.length === 0) return
    setQuickUploading(true)
    setQuickUploadProgress({ name: picked.length === 1 ? picked[0].name : `${picked.length} documents`, size: picked.reduce((total, file) => total + file.size, 0), stage: 'uploading', percent: 0 })
    try {
      const result = await ingestFiles(picked, { onProgress: (progress) => setQuickUploadProgress((previous) => ({ ...previous, ...progress })) })
      const failures = (result.sources || []).filter((source) => source.error)
      setQuickUploadProgress((previous) => ({ ...previous, stage: failures.length ? 'error' : 'done', percent: 100, error: failures.map((source) => `${source.display_name}: ${source.error}`).join('; ') }))
      onToast?.({ type: failures.length ? 'info' : 'success', message: result.message || 'Files indexed.' })
      await refreshIndexedSources()
    } catch (error) {
      setQuickUploadProgress((previous) => ({ ...previous, stage: 'error', error: error.message }))
      onToast?.({ type: 'error', message: error.message || 'Upload failed.' })
    } finally {
      setQuickUploading(false)
    }
  }

  async function quickAddUrl() {
    if (!quickUrl.trim()) return
    setQuickAddingUrl(true)
    try {
      const result = await ingestUrl(quickUrl.trim())
      onToast?.({ type: 'success', message: result.message || 'URL indexed.' })
      setQuickUrl('')
      await refreshIndexedSources()
      setSourceModalOpen(false)
    } catch (error) {
      onToast?.({ type: 'error', message: error.message || 'URL indexing failed.' })
    } finally {
      setQuickAddingUrl(false)
    }
  }

  async function handleLogout() {
    try {
      await logoutUser()
    } catch {
      // Local logout still clears the UI session.
    }
    setProfileMenuOpen(false)
    onUserChange?.(null)
    navigate('/login', { replace: true })
  }

  function updateActiveThread(updater) {
    if (!activeThreadId) return
    updateThreadById(activeThreadId, updater)
  }

  function updateThreadById(threadId, updater) {
    if (!threadId) return
    setThreads((prev) => prev.map((thread) => {
      if (thread.id !== threadId) {
        return thread
      }
      return updater(thread)
    }))
  }

  function updateMessageById(messageId, updater, threadId = activeThreadId) {
    updateThreadById(threadId, (thread) => ({
      ...thread,
      updatedAt: Date.now(),
      messages: thread.messages.map((message) => {
        if (message.id !== messageId) {
          return message
        }
        return updater(message)
      }),
    }))
  }

  function toggleMessageSources(messageId) {
    setExpandedSourceMessages((prev) => {
      const next = new Set(prev)
      if (next.has(messageId)) {
        next.delete(messageId)
      } else {
        next.add(messageId)
      }
      return next
    })
  }

  async function sendMessage(event) {
    event.preventDefault()
    const text = input.trim()
    if (!text || loading) {
      return
    }

    let targetThread = activeThread
    let targetThreadId = activeThread?.id || null

    if (!targetThreadId) {
      targetThreadId = makeMessageId('thread')
      const title = makeThreadTitleFromMessage(text)
      targetThread = {
        id: targetThreadId,
        sessionId: targetThreadId,
        title,
        messages: [],
        messagesLoaded: true,
        updatedAt: Date.now(),
        pending: true,
      }
      setThreads((prev) => [targetThread, ...prev])
      setActiveThreadId(targetThreadId)
      if (projectsState.activeProjectId) {
        const currentProjectId = projectsState.activeProjectId
        updateProjectsState((prev) => ({
          ...prev,
          threadProjectMap: assignThreadToProject(prev.threadProjectMap, targetThreadId, currentProjectId),
        }))
        setExpandedProjectIds((prev) => {
          if (prev.has(currentProjectId)) return prev
          const next = new Set(prev)
          next.add(currentProjectId)
          return next
        })
      }
      navigate(`/chat?thread=${encodeURIComponent(targetThreadId)}`)

      try {
        const result = await createBackendThread(title, targetThreadId)
        updateThreadById(targetThreadId, (thread) => ({
          ...thread,
          ...(result?.thread || {}),
          id: targetThreadId,
          sessionId: targetThreadId,
          messages: thread.messages,
          messagesLoaded: true,
          pending: false,
        }))
      } catch (createError) {
        setThreads((prev) => prev.filter((thread) => thread.id !== targetThreadId))
        setActiveThreadId(null)
        navigate('/chat', { replace: true })
        onToast?.({ type: 'error', message: createError.message || 'Failed to create a new chat.' })
        return
      }
    }

    const greetingOnly = isSimpleGreeting(text)

    if (!greetingOnly && indexedSources.length === 0) {
      setLoading(true)
      try { await addGuidedIndexMessage(text, targetThreadId) }
      finally { setLoading(false) }
      setInput('')
      setIsMultiline(false)
      setIsExpanded(false)
      if (textareaRef.current) textareaRef.current.style.height = ''
      setError('')
      return
    }

    const userMessage = {
      id: makeMessageId('user'),
      role: 'user',
      text,
      ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: [],
      streaming: false,
    }
    const assistantMessageId = makeMessageId('assistant')
    const requestId = window.crypto?.randomUUID?.() || `request-${Date.now()}-${Math.random().toString(36).slice(2)}`
    const assistantMessage = {
      id: assistantMessageId,
      role: 'assistant',
      text: '',
      ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: [],
      streaming: true,
      requestId,
      activity: greetingOnly ? null : { stage: 'searching', sourceCount: 0 },
    }

    updateThreadById(targetThreadId, (thread) => ({
      ...thread,
      title: thread.messages.some((msg) => msg.role === 'user') ? thread.title : makeThreadTitleFromMessage(text),
      updatedAt: Date.now(),
      messages: [...thread.messages, userMessage, assistantMessage],
    }))
    setInput('')
    setIsMultiline(false)
    setIsExpanded(false)
    if (textareaRef.current) textareaRef.current.style.height = ''
    setLoading(true)
    setError('')
    const controller = new AbortController()
    let requestTimedOut = false
    const requestTimeout = window.setTimeout(() => {
      requestTimedOut = true
      controller.abort()
    }, 120_000)
    abortRef.current = controller

    const requestOptions = {
      threadId: targetThreadId,
      requestId,
      topK: Math.max(1, Math.min(20, Number(localStorage.getItem('butterfly_top_k') || 5))),
      useReranker: localStorage.getItem('butterfly_reranker') !== 'false',
      language: localStorage.getItem('butterfly_lang') || 'auto',
      sourceIds: [...selectedSourceKeys],
      synthesisMode: localStorage.getItem('butterfly_synthesis_mode') !== 'false',
      webSearch: webSearchEnabled,
      signal: controller.signal,
    }

    const revealQueue = []
    const revealWaiters = []
    let revealRunning = false

    const finishRevealWaiters = () => {
      while (revealWaiters.length > 0) revealWaiters.shift()()
    }

    const drainRevealQueue = async () => {
      if (revealRunning) return
      revealRunning = true
      while (revealQueue.length > 0 && !controller.signal.aborted) {
        const nextPart = revealQueue.shift()
        updateMessageById(assistantMessageId, (message) => ({
          ...message,
          text: `${message.text}${nextPart}`,
        }), targetThreadId)
        const delay = revealQueue.length > 90 ? 7 : revealQueue.length > 40 ? 11 : 18
        await new Promise((resolve) => window.setTimeout(resolve, delay))
      }
      revealRunning = false
      if (revealQueue.length === 0 || controller.signal.aborted) finishRevealWaiters()
    }

    const enqueueResponseText = (value) => {
      const parts = String(value || '').match(/\S+\s*|\s+/g) || []
      if (parts.length === 0) return
      revealQueue.push(...parts)
      void drainRevealQueue()
    }

    const appendStreamedText = (value) => {
      const part = String(value || '')
      if (!part) return
      updateMessageById(assistantMessageId, (message) => ({
        ...message,
        text: `${message.text}${part}`,
        activity: null,
      }), targetThreadId)
    }

    const waitForResponseReveal = () => {
      if (!revealRunning && revealQueue.length === 0) return Promise.resolve()
      return new Promise((resolve) => revealWaiters.push(resolve))
    }

    try {
      const shouldStream = localStorage.getItem('butterfly_streaming') !== 'false'
      const streamDonePayload = shouldStream
        ? await queryRAGStream(text, requestOptions, {
          signal: controller.signal,
          onMeta: (meta) => {
            const metaSources = Array.isArray(meta?.sources) ? meta.sources.map(repairSourceMetadata) : []
            updateMessageById(assistantMessageId, (message) => ({
              ...message,
              sources: metaSources,
              activity: meta?.local ? null : { stage: 'writing', sourceCount: metaSources.length },
            }), targetThreadId)
          },
          onToken: (token) => {
            appendStreamedText(token)
          },
        })
        : await queryRAG(text, requestOptions)

      if (!shouldStream) {
        enqueueResponseText(streamDonePayload?.answer)
        await waitForResponseReveal()
      }
      if (controller.signal.aborted) {
        const abortError = new Error('Response cancelled.')
        abortError.name = 'AbortError'
        throw abortError
      }

      updateMessageById(assistantMessageId, (message) => ({
        ...message,
        text: message.text || streamDonePayload?.answer || 'I couldn’t finish this answer. Please try asking again or rephrasing your question.',
        sources: Array.isArray(streamDonePayload?.sources) && streamDonePayload.sources.length > 0
          ? streamDonePayload.sources.map(repairSourceMetadata)
          : message.sources,
        activity: null,
        streaming: false,
      }), targetThreadId)
      recordSuccessfulAnswer()
    } catch (streamError) {
      const aborted = streamError?.name === 'AbortError'
      const timeoutMessage = 'The model took too long to respond. Please try again.'
      updateMessageById(assistantMessageId, (message) => ({
        ...message,
        streaming: false,
        interrupted: true,
        activity: message.activity ? { ...message.activity, stage: 'failed' } : null,
        text: message.text || (requestTimedOut ? timeoutMessage : aborted ? 'Response cancelled.' : 'The response failed before it completed.'),
      }), targetThreadId)
      setError(requestTimedOut ? timeoutMessage : aborted ? '' : streamError.message)
      if (requestTimedOut) onToast?.({ type: 'error', message: timeoutMessage })
      else if (!aborted) onToast?.({ type: 'error', message: streamError.message || 'Response interrupted.' })
    } finally {
      window.clearTimeout(requestTimeout)
      abortRef.current = null
      setLoading(false)
    }
  }

  function startNewChat() {
    abortRef.current?.abort()
    setActiveThreadId(null)
    updateProjectsState((prev) => (prev.activeProjectId ? { ...prev, activeProjectId: null } : prev))
    setError('')
    setInput('')
    setSourceMenuOpen(false)
    setSourceModalOpen(false)
    setCompactSidebarOpen(false)
    navigate('/chat')
  }

  function startNewChatInProject(projectId) {
    if (!projectId) return
    abortRef.current?.abort()
    setActiveThreadId(null)
    updateProjectsState((prev) => ({ ...prev, activeProjectId: projectId }))
    setExpandedProjectIds((prev) => {
      if (prev.has(projectId)) return prev
      const next = new Set(prev)
      next.add(projectId)
      return next
    })
    setError('')
    setInput('')
    setSourceMenuOpen(false)
    setSourceModalOpen(false)
    setCompactSidebarOpen(false)
    navigate('/chat')
  }

  function selectProject(projectId) {
    if (!projectId) return
    const alreadyActive = projectsState.activeProjectId === projectId
    updateProjectsState((prev) => ({ ...prev, activeProjectId: projectId }))
    setExpandedProjectIds((prev) => {
      const next = new Set(prev)
      if (alreadyActive && next.has(projectId)) {
        next.delete(projectId)
      } else {
        next.add(projectId)
      }
      return next
    })
    if (appView !== 'chat') {
      navigate('/chat')
    }
  }

  function openThread(threadId, explicitProjectId) {
    if (!threadId) return
    const resolvedProjectId = explicitProjectId !== undefined
      ? explicitProjectId
      : (projectsState.threadProjectMap[threadId] || null)
    updateProjectsState((prev) => (
      prev.activeProjectId === resolvedProjectId
        ? prev
        : { ...prev, activeProjectId: resolvedProjectId }
    ))
    setActiveThreadId(threadId)
    setError('')
    setCompactSidebarOpen(false)
    navigate(`/chat?thread=${encodeURIComponent(threadId)}`)
  }

  function calcFloatingMenuPosition(targetEl, menuHeight = 172, menuWidth = 178) {
    const rect = targetEl.getBoundingClientRect()
    const top = rect.bottom + menuHeight + 8 > window.innerHeight
      ? Math.max(8, rect.top - menuHeight - 4)
      : rect.bottom + 4
    return {
      top,
      left: Math.max(8, rect.right - menuWidth),
    }
  }

  function openThreadMenu(event, thread) {
    event.stopPropagation()
    setProjectMenu(null)
    if (threadMenu?.id === thread.id) {
      setThreadMenu(null)
      return
    }
    const pos = calcFloatingMenuPosition(event.currentTarget, 178, 178)
    setThreadMenu({
      id: thread.id,
      title: thread.title || 'New Chat',
      ...pos,
    })
  }

  function openProjectMenu(event, project) {
    event.stopPropagation()
    setThreadMenu(null)
    if (projectMenu?.id === project.id) {
      setProjectMenu(null)
      return
    }
    const pos = calcFloatingMenuPosition(event.currentTarget, 136, 178)
    setProjectMenu({
      id: project.id,
      name: project.name,
      icon: project.icon || 'folder',
      color: project.color || DEFAULT_PROJECT_COLOR,
      instructions: project.instructions || '',
      ...pos,
    })
  }

  function submitProjectDialog(event) {
    event.preventDefault()
    const name = String(projectDialog?.name || '').trim()
    if (!name) return
    const icon = projectDialog?.icon || 'folder'
    const color = projectDialog?.color || DEFAULT_PROJECT_COLOR
    const instructions = String(projectDialog?.instructions || '').trim()

    if (projectDialog?.mode === 'edit' && projectDialog.id) {
      updateProjectsState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (
          p.id === projectDialog.id ? { ...p, name, icon, color, instructions } : p
        )),
      }))
      setProjectDialog(null)
      return
    }

    const created = createProjectRecord({ name, icon, color, instructions })
    if (!created) return
    updateProjectsState((prev) => ({
      ...prev,
      projects: [...prev.projects, created],
      activeProjectId: created.id,
    }))
    setExpandedProjectIds((prev) => {
      const next = new Set(prev)
      next.add(created.id)
      return next
    })
    if (moveProjectDialog?.threadId) {
      updateProjectsState((prev) => ({
        ...prev,
        threadProjectMap: assignThreadToProject(prev.threadProjectMap, moveProjectDialog.threadId, created.id),
      }))
      setMoveProjectDialog(null)
    }
    setProjectDialog(null)
  }

  function confirmProjectDelete() {
    if (!deleteProjectDialog?.id) return
    updateProjectsState((prev) => deleteProjectFromState(prev, deleteProjectDialog.id))
    setExpandedProjectIds((prev) => {
      if (!prev.has(deleteProjectDialog.id)) return prev
      const next = new Set(prev)
      next.delete(deleteProjectDialog.id)
      return next
    })
    setDeleteProjectDialog(null)
  }

  function assignThreadProject(threadId, projectId) {
    if (!threadId) return
    updateProjectsState((prev) => ({
      ...prev,
      threadProjectMap: assignThreadToProject(prev.threadProjectMap, threadId, projectId),
      activeProjectId: projectId || null,
    }))
    if (projectId) {
      setExpandedProjectIds((prev) => {
        if (prev.has(projectId)) return prev
        const next = new Set(prev)
        next.add(projectId)
        return next
      })
    }
    setMoveProjectDialog(null)
  }

  function navigateFromSidebar(path) {
    setCompactSidebarOpen(false)
    navigate(path)
  }

  function collapseOrCloseSidebar() {
    if (window.matchMedia('(max-width: 920px)').matches) {
      setCompactSidebarOpen(false)
      return
    }
    setSidebarCollapsed(true)
  }

  async function submitThreadRename(event) {
    event.preventDefault()
    const title = String(renameDialog?.title || '').trim()
    if (!renameDialog?.id || !title || threadActionPending) return
    setThreadActionPending(true)
    try {
      await renameBackendThread(renameDialog.id, title)
      setThreads((prev) => prev.map((thread) => thread.id === renameDialog.id
        ? { ...thread, title, updatedAt: Date.now() }
        : thread))
      setRenameDialog(null)
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Failed to rename conversation.' })
    } finally {
      setThreadActionPending(false)
    }
  }

  async function confirmThreadDelete() {
    if (!deleteDialog?.id || threadActionPending) return
    setThreadActionPending(true)
    try {
      const deleted = await deleteThread(deleteDialog.id)
      if (deleted) setDeleteDialog(null)
    } finally {
      setThreadActionPending(false)
    }
  }

  async function resetCurrentChatMemory() {
    if (!activeThread?.id) return
    await deleteThread(activeThread.id)
    startNewChat()
  }

  async function deleteThread(threadId) {
    const target = threads.find((thread) => thread.id === threadId)
    if (!target) {
      return false
    }

    try {
      await deleteBackendThread(threadId)
      const remaining = threads.filter((thread) => thread.id !== threadId)
      setThreads(remaining)
      updateProjectsState((prev) => ({
        ...prev,
        threadProjectMap: removeThreadAssignments(prev.threadProjectMap, [threadId]),
      }))
      setPinnedThreadIds((prev) => {
        if (!prev.has(threadId)) return prev
        const next = new Set(prev)
        next.delete(threadId)
        try {
          localStorage.setItem(pinnedStorageKey, JSON.stringify([...next]))
        } catch {}
        return next
      })
      if (activeThreadId === threadId) {
        setActiveThreadId(null)
        navigate('/chat', { replace: true })
      }
      return true
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Failed to delete conversation.' })
      return false
    }
  }

  async function clearAllHistory() {
    try {
      await Promise.all(threads.map((thread) => deleteBackendThread(thread.id)))
      setThreads([])
      updateProjectsState((prev) => ({ ...prev, threadProjectMap: {} }))
      setPinnedThreadIds(new Set())
      try {
        localStorage.removeItem(pinnedStorageKey)
      } catch {}
      setActiveThreadId(null)
      startNewChat()
      onToast?.({ type: 'info', message: t('historyCleared') || 'Chat history cleared.' })
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Failed to clear conversation history.' })
    }
  }

  const renderSourcesSelector = (compactMode = false) => {
    const showPopover = sourceMenuOpen && (compactMode ? isCompactViewport : !isCompactViewport)
    return (
      <div
        className={compactMode ? 'source-dropdown chat-mobile-source-dropdown' : 'source-dropdown'}
        ref={compactMode ? topSourceDropdownRef : sourceDropdownRef}
      >
        <Tooltip content="Sources selector" position={compactMode ? 'bottom' : 'top'} disabled={sourceMenuOpen}>
          <button
            type="button"
            className={compactMode ? 'source-dropdown-btn chat-mobile-source-btn' : 'source-dropdown-btn'}
            onClick={() => {
              setSourceMenuOpen((prev) => !prev)
              if (!sourceMenuOpen) void refreshIndexedSources()
            }}
            aria-expanded={sourceMenuOpen}
          >
            <span>
              {selectedSourceKeys.size > 0
                ? `${selectedSourceKeys.size} Sources`
                : (t('sources') || 'Sources')}
            </span>
            <ChevronDown size={14} className={`source-chevron ${sourceMenuOpen ? 'open' : ''}`} />
          </button>
        </Tooltip>
        {showPopover && (
          <div className="source-dropdown-menu" aria-busy={sourcesBusy} role="dialog" aria-label="Sources selector">
            <div className="source-gemini-header">
              <span className="source-gemini-count">
                {selectedSourceKeys.size > 0
                  ? `${selectedSourceKeys.size} of ${indexedSources.length} selected`
                  : `${indexedSources.length} sources available`}
              </span>
              <div className="source-gemini-header-actions">
                {indexedSources.length > 0 && (
                  <button
                    type="button"
                    className="source-gemini-header-link"
                    disabled={sourcesUnindexing}
                    onClick={() => {
                      if (selectedSourceKeys.size === indexedSources.length) {
                        setSelectedSourceKeys(new Set())
                      } else {
                        setSelectedSourceKeys(new Set(indexedSources.map((s) => s.key)))
                      }
                    }}
                  >
                    {selectedSourceKeys.size === indexedSources.length ? 'Clear' : 'Select all'}
                  </button>
                )}
                <Tooltip content={sourcesUnindexing ? 'Unindexing sources…' : 'Refresh sources'} position="left">
                  <button
                    type="button"
                    className="source-gemini-refresh-btn"
                    onClick={refreshIndexedSources}
                    disabled={sourcesBusy}
                    aria-label={sourcesUnindexing ? 'Unindexing sources' : 'Refresh sources'}
                  >
                    <RefreshCw size={12} className={sourcesBusy ? 'spin' : ''} />
                  </button>
                </Tooltip>
              </div>
            </div>

            <div className="source-gemini-divider" />

            <div className="source-gemini-list">
              {/* "All sources" Option */}
              <button
                type="button"
                className={`source-gemini-item ${selectedSourceKeys.size === 0 ? 'is-selected' : ''}`}
                onClick={() => setSelectedSourceKeys(new Set())}
              >
                <span className="source-item-check-slot">
                  {selectedSourceKeys.size === 0 && <Check size={17} strokeWidth={2.4} />}
                </span>
                <span className="source-item-text">
                  <span className="source-item-title">All sources</span>
                  <span className="source-item-sub">Search across all indexed data</span>
                </span>
                {selectedSourceKeys.size === 0 && (
                  <span className="source-item-badge">Active</span>
                )}
              </button>

              {/* Individual Sources */}
              {indexedSources.length === 0 && (
                <div className="source-empty-msg">
                  <strong>No sources indexed</strong>
                  <span>Upload files or links to start grounding</span>
                </div>
              )}

              {indexedSources.map((source) => {
                const isSelected = selectedSourceKeys.has(source.key)
                return (
                  <button
                    key={source.key}
                    type="button"
                    className={`source-gemini-item ${isSelected ? 'is-selected' : ''}`}
                    disabled={sourcesUnindexing}
                    onClick={() => toggleSourceSelection(source.key)}
                  >
                    <span className="source-item-check-slot">
                      {isSelected && <Check size={17} strokeWidth={2.4} />}
                    </span>
                    <span className="source-item-text">
                      <span className="source-item-title">{source.source}</span>
                      <span className="source-item-sub">{formatSourceSubtitle(source.type)}</span>
                    </span>
                  </button>
                )
              })}
            </div>

            {selectedSourceKeys.size > 0 && (
              <>
                <div className="source-gemini-divider" />
                <button
                  type="button"
                  className="source-gemini-item is-danger"
                  onClick={unindexSelectedSources}
                  disabled={sourcesBusy}
                >
                  <span className="source-item-check-slot">
                    <Trash2 size={16} />
                  </span>
                  <span className="source-item-text">
                    <span className="source-item-title">
                      {sourcesUnindexing ? 'Unindexing…' : `Unindex selected (${selectedSourceKeys.size})`}
                    </span>
                    <span className="source-item-sub">Remove from search index</span>
                  </span>
                </button>
              </>
            )}

            <div className="source-gemini-divider" />

            <button
              type="button"
              className="source-gemini-item is-nav"
              onClick={() => {
                setSourceMenuOpen(false)
                navigate('/chat/data')
              }}
            >
              <span className="source-item-check-slot">
                <Database size={16} />
              </span>
              <span className="source-item-text">
                <span className="source-item-title">Data Center</span>
                <span className="source-item-sub">Manage & sync sources</span>
              </span>
              <ChevronRight size={16} className="source-item-arrow" />
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <section className={`chat-page ${sidebarCollapsed ? 'collapsed' : ''}`}>

      <Sidebar
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
        compactSidebarOpen={compactSidebarOpen}
        setCompactSidebarOpen={setCompactSidebarOpen}
        appView={appView}
        activeThreadId={activeThreadId}
        activeThread={activeThread}
        sortedThreads={sortedThreads}
        pinnedThreads={pinnedThreads}
        unpinnedThreads={unpinnedThreads}
        pinnedThreadIds={pinnedThreadIds}
        pinnedCollapsed={pinnedCollapsed}
        setPinnedCollapsed={setPinnedCollapsed}
        projects={projectsState.projects}
        threadProjectMap={projectsState.threadProjectMap}
        activeProjectId={projectsState.activeProjectId}
        projectsCollapsed={projectsCollapsed}
        setProjectsCollapsed={setProjectsCollapsed}
        expandedProjectIds={expandedProjectIds}
        onSelectProject={selectProject}
        onNewChatInProject={startNewChatInProject}
        onOpenCreateProject={() => setProjectDialog({
          mode: 'create',
          name: '',
          icon: 'folder',
          color: DEFAULT_PROJECT_COLOR,
          instructions: '',
        })}
        onOpenProjectMenu={openProjectMenu}
        projectMenu={projectMenu}
        setProjectMenu={setProjectMenu}
        projectMenuRef={projectMenuRef}
        onOpenRenameProject={(proj) => setProjectDialog({
          mode: 'edit',
          id: proj.id,
          name: proj.name,
          icon: proj.icon || 'folder',
          color: proj.color || DEFAULT_PROJECT_COLOR,
          instructions: proj.instructions || '',
        })}
        onOpenDeleteProject={(proj) => setDeleteProjectDialog({ id: proj.id, name: proj.name })}
        onOpenMoveToProject={(item) => setMoveProjectDialog({ threadId: item.id, title: item.title })}
        startNewChat={startNewChat}
        openThread={openThread}
        togglePinThread={togglePinThread}
        threadMenu={threadMenu}
        setThreadMenu={setThreadMenu}
        openThreadMenu={openThreadMenu}
        threadMenuRef={threadMenuRef}
        setRenameDialog={setRenameDialog}
        setDeleteDialog={setDeleteDialog}
        user={user}
        displayName={displayName}
        profileMenuOpen={profileMenuOpen}
        setProfileMenuOpen={setProfileMenuOpen}
        openSettingsModal={openSettingsModal}
        setSettingsModalOpen={setSettingsModalOpen}
        setFeedbackModalOpen={setFeedbackModalOpen}
        handleLogout={handleLogout}
        collapseOrCloseSidebar={collapseOrCloseSidebar}
        navigateFromSidebar={navigateFromSidebar}
        navigate={navigate}
        onOpenSearch={() => {
          setCompactSidebarOpen(false)
          setSearchModalOpen(true)
        }}
        onToast={onToast}
        t={t}
      />

      {renameDialog && (
        <div className="thread-dialog-backdrop" role="presentation" onMouseDown={() => !threadActionPending && setRenameDialog(null)}>
          <form className="thread-dialog" role="dialog" aria-modal="true" aria-labelledby="rename-chat-title" onSubmit={submitThreadRename} onMouseDown={(event) => event.stopPropagation()}>
            <button className="thread-dialog-close" type="button" aria-label="Close rename dialog" disabled={threadActionPending} onClick={() => setRenameDialog(null)}><X size={17} strokeWidth={1.7} /></button>
            <h2 id="rename-chat-title">Rename chat</h2>
            <p>Keep it short and recognizable.</p>
            <input
              ref={renameInputRef}
              value={renameDialog.title}
              maxLength={120}
              aria-label="Chat name"
              onChange={(event) => setRenameDialog((current) => ({ ...current, title: event.target.value }))}
            />
            <div className="thread-dialog-actions">
              <button type="button" className="secondary" disabled={threadActionPending} onClick={() => setRenameDialog(null)}>Cancel</button>
              <button type="submit" className="primary" disabled={threadActionPending || !renameDialog.title.trim()}>{threadActionPending ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}

      {deleteDialog && (
        <div className="thread-dialog-backdrop" role="presentation" onMouseDown={() => !threadActionPending && setDeleteDialog(null)}>
          <div className="thread-dialog delete-thread-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-chat-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="thread-dialog-close" type="button" aria-label="Close delete dialog" disabled={threadActionPending} onClick={() => setDeleteDialog(null)}><X size={17} strokeWidth={1.7} /></button>
            <h2 id="delete-chat-title">Delete chat?</h2>
            <p>This will permanently delete {deleteDialog.title}. This can't be undone.</p>
            <div className="thread-dialog-actions">
              <button type="button" className="secondary" disabled={threadActionPending} onClick={() => setDeleteDialog(null)}>Cancel</button>
              <button type="button" className="danger" disabled={threadActionPending} onClick={() => void confirmThreadDelete()}>{threadActionPending ? 'Deleting…' : 'Delete chat'}</button>
            </div>
          </div>
        </div>
      )}

      <ProjectModal
        projectDialog={projectDialog}
        setProjectDialog={setProjectDialog}
        onSubmit={submitProjectDialog}
        inputRef={projectInputRef}
      />

      {deleteProjectDialog && (
        <div className="thread-dialog-backdrop" role="presentation" onMouseDown={() => setDeleteProjectDialog(null)}>
          <div className="thread-dialog delete-thread-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-project-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="thread-dialog-close" type="button" aria-label="Close delete project dialog" onClick={() => setDeleteProjectDialog(null)}><X size={19} /></button>
            <h2 id="delete-project-title">Delete project?</h2>
            <p><strong>{deleteProjectDialog.name}</strong> will be removed, and any chats inside will move back to All chats.</p>
            <div className="thread-dialog-actions">
              <button type="button" className="secondary" onClick={() => setDeleteProjectDialog(null)}>Cancel</button>
              <button type="button" className="danger" onClick={confirmProjectDelete}>Delete project</button>
            </div>
          </div>
        </div>
      )}

      {moveProjectDialog && (
        <div className="thread-dialog-backdrop" role="presentation" onMouseDown={() => setMoveProjectDialog(null)}>
          <div className="thread-dialog project-move-dialog" role="dialog" aria-modal="true" aria-labelledby="move-project-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="thread-dialog-close" type="button" aria-label="Close move dialog" onClick={() => setMoveProjectDialog(null)}><X size={19} /></button>
            <h2 id="move-project-title">Move chat to project</h2>
            <p>Choose a project folder for <strong>{moveProjectDialog.title}</strong>.</p>

            <div className="project-move-list">
              {projectsState.projects.map((project) => {
                const isCurrent = projectsState.threadProjectMap[moveProjectDialog.threadId] === project.id
                return (
                  <button
                    key={project.id}
                    type="button"
                    className={`project-move-option ${isCurrent ? 'is-selected' : ''}`}
                    onClick={() => assignThreadProject(moveProjectDialog.threadId, project.id)}
                  >
                    <ProjectIcon icon={project.icon} color={project.color} size={17} />
                    <span>{project.name}</span>
                    {isCurrent && <Check size={15} className="project-move-check" />}
                  </button>
                )
              })}

              {projectsState.threadProjectMap[moveProjectDialog.threadId] && (
                <button
                  type="button"
                  className="project-move-option is-remove"
                  onClick={() => assignThreadProject(moveProjectDialog.threadId, null)}
                >
                  <X size={16} />
                  <span>Remove from project</span>
                </button>
              )}

              <button
                type="button"
                className="project-move-option is-create"
                onClick={() => setProjectDialog({
                  mode: 'create',
                  name: '',
                  icon: 'folder',
                  color: DEFAULT_PROJECT_COLOR,
                  instructions: '',
                })}
              >
                <Plus size={16} />
                <span>Create new project</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <section className={`chat-canvas ${appView !== 'chat' ? 'utility-view' : ''} ${appView === 'chat' && messages.length === 0 ? 'is-empty' : ''}`}>
        <header className="chat-mobile-topbar">
          <div className="chat-mobile-topbar-left">
            <Tooltip content="Open sidebar" position="bottom" disabled={compactSidebarOpen}>
              <button
                className={`compact-sidebar-open-btn ${compactSidebarOpen ? 'is-hidden' : ''}`}
                type="button"
                onClick={() => {
                  setSidebarCollapsed(false)
                  setCompactSidebarOpen(true)
                }}
                aria-label="Open sidebar"
                aria-expanded={compactSidebarOpen}
                aria-controls="chat-navigation-sidebar"
              >
                <Menu size={20} strokeWidth={1.8} />
              </button>
            </Tooltip>

            {appView === 'chat' ? (
              <div className="chat-mobile-brand-source">
                <span className="chat-mobile-brand-name">Butterfly</span>
                {renderSourcesSelector(true)}
              </div>
            ) : (
              <span className="chat-mobile-view-title">
                {appView === 'data' ? 'Data Center' : (t('plugins') || 'Plugins')}
              </span>
            )}
          </div>

          <div className="chat-mobile-topbar-right">
            <Tooltip content={t('newChat') || 'New chat'} position="bottom">
              <button
                type="button"
                className="chat-mobile-icon-btn"
                onClick={startNewChat}
                aria-label={t('newChat') || 'New chat'}
              >
                <WrittingIcon size={18} />
              </button>
            </Tooltip>
            {appView === 'chat' && messages.length > 0 && activeThread ? (
              <Tooltip content="Chat options" position="bottom" disabled={threadMenu?.id === activeThread.id}>
                <button
                  type="button"
                  className="chat-mobile-icon-btn"
                  onClick={(event) => openThreadMenu(event, activeThread)}
                  aria-label={`Options for ${activeThread.title || 'New Chat'}`}
                  aria-expanded={threadMenu?.id === activeThread.id}
                >
                  <MoreVertical size={18} />
                </button>
              </Tooltip>
            ) : (
              <Tooltip content={user?.name || displayName} position="bottom">
                <button
                  type="button"
                  className="chat-mobile-avatar-btn"
                  onClick={() => openSettingsModal('general')}
                  aria-label="Open settings"
                >
                  <UserAvatar user={user} displayName={displayName} maxInitials={2} className="chat-mobile-avatar-inner" />
                </button>
              </Tooltip>
            )}
          </div>
        </header>

        {appView === 'data' && (
          <div className="embedded-data-center">
            <KnowledgeBase onToast={onToast} />
          </div>
        )}

        {appView === 'plugins' && (
          <div className="embedded-plugins-view">
            <PluginsPage onToast={onToast} />
          </div>
        )}

        {appView === 'chat' && threadStartup.status === 'loading' && (
          <div className="chat-startup-quiet" role="status" aria-label="Loading conversations" aria-live="polite" />
        )}

        {appView === 'chat' && threadStartup.status === 'error' && (
          <div className="chat-startup-state chat-startup-error" role="alert"><div><h1>We couldn’t load your chats.</h1><p>{threadStartup.error}</p><button type="button" onClick={() => setThreadRetry((value) => value + 1)}><RefreshCw size={16} /> Try again</button></div></div>
        )}

        {appView === 'chat' && threadStartup.status === 'ready' && (
          <>
            <div className="chat-scroll-container" ref={chatScrollRef} onScroll={handleChatScroll}>
              <div className="message-stack">
                {!messages.length && !loading && (
                  <div className="chat-empty-state">
                    <img src="/butterflylogo.png" alt="" className="chat-empty-logo" aria-hidden="true" />
                    {activeProject && (
                      <div className="chat-empty-project-pill">
                        <ProjectIcon icon={activeProject.icon} color={activeProject.color} size={15} />
                        <span>{activeProject.name}</span>
                        <Tooltip content={`Exit ${activeProject.name}`} position="right">
                          <button
                            type="button"
                            aria-label={`Exit ${activeProject.name} project`}
                            onClick={() => updateProjectsState((prev) => ({ ...prev, activeProjectId: null }))}
                          >
                            <X size={13} />
                          </button>
                        </Tooltip>
                      </div>
                    )}
                    <h1>How can I help, {firstName}?</h1>
                  </div>
                )}

                {messages.map((message) => {
                  if (message.role === 'user') {
                    return (
                      <div key={message.id} className="message user">
                        <div className="user-message-row">
                          <div className="user-message-body">
                            <div className="bubble">
                              {message.text}
                              {message.action?.to && (
                                <Link className="message-action-link" to={message.action.to}>
                                  {message.action.label || 'Open'}
                                </Link>
                              )}
                            </div>
                            <UserMessageMeta
                              text={message.text}
                              ts={message.ts}
                              onError={(msg) => onToast?.({ type: 'error', message: msg })}
                            />
                          </div>
                          <div className="user-message-avatar" aria-hidden="true" title={user?.name || displayName}>
                            <UserAvatar user={user} displayName={displayName} maxInitials={2} className="user-message-avatar-inner" />
                          </div>
                        </div>
                      </div>
                    )
                  }

                  return (
                    <div key={message.id} className="message assistant">
                      {message.activity && (
                        <RetrievalActivity activity={message.activity} />
                      )}

                      <div className="bubble">
                        {renderAssistantText(message.text, message)}
                        {message.action?.to && (
                          <Link className="message-action-link" to={message.action.to}>
                            {message.action.label || 'Open'}
                          </Link>
                        )}
                        {message.streaming && !message.activity && !message.text && <span className="typing-cursor" aria-hidden="true" />}
                        {message.interrupted && (
                          <span className="response-interrupted" role="status">Response interrupted</span>
                        )}
                      </div>

                      {!message.activity && Array.isArray(message.sources) && message.sources.length > 0 && (
                        <MessageSources
                          message={message}
                          expanded={expandedSourceMessages.has(message.id)}
                          hoveredCitation={hoveredCitation}
                          onToggle={toggleMessageSources}
                        />
                      )}

                      {!message.streaming && message.text && (
                        <ResponseActions
                          text={message.text}
                          rating={message.rating}
                          canRate={Boolean(message.requestId || message.id.endsWith(':assistant') || message.id.startsWith('msg_'))}
                          onRate={async (rating) => {
                            const savedId = message.requestId ? `${message.requestId}:assistant` : message.id
                            const result = await rateResponse(activeThreadId, savedId, rating)
                            updateMessageById(message.id, (previous) => ({ ...previous, rating: result.rating }))
                          }}
                          onError={(text) => onToast?.({ type: 'error', message: text })}
                        />
                      )}

                      <span>{`Butterfly • ${message.ts}`}</span>
                    </div>
                  )
                })}

                {error && <p className="notice">{error}</p>}
                <div ref={bottomRef} />
              </div>
            </div>

            <div className="chat-composer-container">
              {showScrollBottom && (
                <Tooltip content="Scroll to bottom" position="top">
                  <button
                    type="button"
                    className="scroll-to-bottom-btn"
                    onClick={scrollToBottom}
                    aria-label="Scroll to bottom"
                  >
                    <ArrowDown size={15} strokeWidth={2.2} />
                  </button>
                </Tooltip>
              )}
              {isExpanded && (
                <div
                  className="chat-expand-backdrop"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Close expanded prompt"
                />
              )}
              {isExpanded && (
                <div className="chat-input-row-placeholder" aria-hidden="true" />
              )}
              <form
                className={`chat-input-row ${isMultiline ? 'is-multiline' : ''} ${isExpanded ? 'is-expanded' : ''}`}
                onSubmit={sendMessage}
              >
                <div className="prompt-tool-wrap" ref={addSourceMenuRef}>
                  <Tooltip content={sourceModalOpen ? 'Close' : 'Add documents or links'} position="top">
                    <button
                      type="button"
                      className={`prompt-tool-btn ${sourceModalOpen ? 'active' : ''}`}
                      aria-label={sourceModalOpen ? 'Close add source' : 'Add source'}
                      onClick={() => {
                        setSourceModalOpen((prev) => !prev)
                        setMoreUploadsOpen(false)
                      }}
                    >
                      {sourceModalOpen ? <X size={20} /> : <Plus size={20} />}
                    </button>
                  </Tooltip>

                  {sourceModalOpen && (
                    <div className="add-source-popover" role="dialog" aria-label="Add source menu">
                      <button
                        type="button"
                        className="add-source-item"
                        onClick={() => {
                          setSourceModalOpen(false)
                          quickFileInputRef.current?.click()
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
                          navigate('/chat/data')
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
                                value={quickUrl}
                                onChange={(event) => setQuickUrl(event.target.value)}
                                placeholder="https://example.com/docs"
                                className="add-source-url-input"
                                onKeyDown={(event) => {
                                  if (event.key === 'Enter') {
                                    event.preventDefault()
                                    void quickAddUrl()
                                  }
                                }}
                              />
                              <button
                                type="button"
                                className="add-source-url-btn"
                                onClick={quickAddUrl}
                                disabled={!quickUrl.trim() || quickAddingUrl}
                              >
                                {quickAddingUrl ? 'Adding...' : 'Add'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="add-source-divider" role="separator" />

                      <button
                        type="button"
                        className="add-source-item"
                        onClick={() => {
                          setSourceModalOpen(false)
                          navigate('/chat/data')
                        }}
                      >
                        <MoreHorizontal size={18} className="add-source-icon" />
                        <span>More tools</span>
                        <ChevronRight size={16} className="add-source-chevron" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="chat-textarea-container">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    placeholder={t('askAnything') || 'Ask anything...'}
                    rows={1}
                  />
                  {(isMultiline || isExpanded) && (
                    <Tooltip content={isExpanded ? 'Collapse' : 'Expand'} position={isExpanded ? 'left' : 'top'}>
                      <button
                        type="button"
                        className="chat-expand-btn"
                        aria-label={isExpanded ? 'Collapse prompt' : 'Expand prompt'}
                        onClick={() => setIsExpanded((prev) => !prev)}
                      >
                        {isExpanded ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                      </button>
                    </Tooltip>
                  )}
                </div>
                <div className="chat-input-right-tools">
                  {renderSourcesSelector(false)}

                  <Tooltip
                    content={webSearchEnabled ? 'Live Web Search: ON (combines web results with docs)' : 'Live Web Search: OFF (documents only)'}
                    position="top"
                  >
                    <button
                      type="button"
                      className={`chat-web-search-btn ${webSearchEnabled ? 'active' : ''}`}
                      onClick={() => setWebSearchEnabled((prev) => !prev)}
                      aria-label={webSearchEnabled ? 'Web search enabled' : 'Web search disabled'}
                      aria-pressed={webSearchEnabled}
                    >
                      <Globe size={15} />
                      <span className="web-search-label">Web</span>
                    </button>
                  </Tooltip>

                  <Tooltip content={isListening ? 'Stop listening' : 'Voice input'} position="top">
                    <button
                      type="button"
                      className={`chat-mic-btn ${isListening ? 'listening' : ''}`}
                      onClick={toggleVoiceInput}
                      aria-label={isListening ? 'Stop listening' : 'Voice input'}
                    >
                      <Mic size={20} />
                    </button>
                  </Tooltip>

                  {(input.trim() || loading) && (
                    <Tooltip content={loading ? 'Stop response' : 'Send message'} position="top">
                      <button
                        type={loading ? 'button' : 'submit'}
                        className={`send-btn ${loading ? 'is-stop' : ''}`}
                        disabled={!loading && !input.trim()}
                        onClick={loading ? () => abortRef.current?.abort() : undefined}
                        aria-label={loading ? 'Stop response' : 'Send message'}
                      >
                        {loading ? <span className="stop-square" /> : <ArrowUp size={18} strokeWidth={2.4} />}
                      </button>
                    </Tooltip>
                  )}
                </div>
              </form>

              <p className="chat-disclaimer">{t('disclaimer') || 'Butterfly.ai can make mistakes. Verify important info and sources.'}</p>
            </div>
          </>
        )}
      </section>

      {quickUploadProgress && (
        <div className="chat-upload-progress-wrap">
          <UploadProgress upload={quickUploadProgress} onDismiss={() => setQuickUploadProgress(null)} />
        </div>
      )}

      <input
        ref={quickFileInputRef}
        type="file"
        accept=".pdf,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.webp"
        multiple
        hidden
        onChange={(event) => {
          void quickUploadFiles(event.target.files)
          event.target.value = ''
        }}
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        initialTab={settingsModalTab}
        user={user}
        conversationData={threads}
        onClearHistory={() => { void clearAllHistory() }}
        onToast={onToast}
        onNavigateData={() => navigate('/chat/data')}
        onSampleQuestion={(q) => {
          setInput(q)
          navigate('/chat')
        }}
        onLogout={handleLogout}
        onOpenFeedback={() => {
          setSettingsModalOpen(false)
          setFeedbackModalOpen(true)
        }}
      />

      <FeedbackModal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        onSubmitFeedback={async (feedbackData) => {
          try {
            await submitFeedback({
              rating: feedbackData?.rating || 'neutral',
              feedback: feedbackData?.feedback || feedbackData?.comment || '',
              comment: feedbackData?.comment || feedbackData?.feedback || '',
              user_id: user?.id,
              user_email: user?.email,
            })
            onToast?.({ type: 'success', message: 'Thank you for your feedback!' })
          } catch (err) {
            onToast?.({ type: 'error', message: err?.message || 'Failed to submit feedback. Please try again.' })
          }
        }}
      />
      <ChatSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        threads={sortedThreads}
        activeThreadId={activeThreadId}
        pinnedThreadIds={pinnedThreadIds}
        onSelectThread={openThread}
      />
    </section>
  )
}

