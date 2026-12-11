import React, { useState, useEffect } from 'react'
import {
  Settings,
  User,
  ShieldCheck,
  X,
  Search,
  Cpu,
  Database,
  CircleHelp,
  Info,
  ChevronDown,
  Shield,
  Trash2,
  Layers,
  Sparkles,
  Download,
  LogOut,
  RefreshCw,
  Activity,
  ArrowRight,
  MessageSquareHeart,
  CheckCircle2,
  FolderSync,
  Zap,
  FileText,
  Lock,
} from 'lucide-react'
import { syncDrive, API_BASE, getThreadMessages } from '@/api'
import { useI18n } from '../lib/i18n.jsx'
import UserAvatar from './ui/UserAvatar.jsx'

const NAV_TABS = [
  { id: 'general', label: 'General', icon: Settings },
  { id: 'account', label: 'Account', icon: User },
  { id: 'ai', label: 'AI & RAG Engine', icon: Cpu },
  { id: 'data', label: 'Data Controls', icon: Database },
  { id: 'help', label: 'Help & FAQ', icon: CircleHelp },
  { id: 'about', label: 'About Butterfly', icon: Info },
]


export default function SettingsModal({
  isOpen,
  onClose,
  initialTab = 'general',
  user,
  onClearHistory,
  onToast,
  onNavigateData,
  onSampleQuestion: _onSampleQuestion,
  onLogout,
  onOpenFeedback,
  conversationData = [],
}) {
  const { language: currentLang, setLanguage: setI18nLanguage, t } = useI18n()
  const [activeTab, setActiveTab] = useState(() => {
    try {
      return localStorage.getItem('butterfly_settings_tab') || sessionStorage.getItem('butterfly_settings_tab') || initialTab || 'general'
    } catch {
      return initialTab || 'general'
    }
  })
  const [searchQuery, setSearchQuery] = useState('')

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId)
    try {
      localStorage.setItem('butterfly_settings_tab', tabId)
      sessionStorage.setItem('butterfly_settings_tab', tabId)
    } catch {}
  }

  // Settings State persisted in localStorage
  const [streaming, setStreaming] = useState(() => localStorage.getItem('butterfly_streaming') !== 'false')
  const [enterSends, setEnterSends] = useState(() => localStorage.getItem('butterfly_enter_sends') !== 'false')
  const [citationPreviews, setCitationPreviews] = useState(() => localStorage.getItem('butterfly_citation_previews') !== 'false')
  const [synthesisMode, setSynthesisMode] = useState(() => localStorage.getItem('butterfly_synthesis_mode') !== 'false')
  const [useReranker, setUseReranker] = useState(() => localStorage.getItem('butterfly_reranker') !== 'false')
  const [topK, setTopK] = useState(() => Number(localStorage.getItem('butterfly_top_k') || 5))
  const [model, setModel] = useState(() => localStorage.getItem('butterfly_model') || '')
  const [language, setLanguage] = useState(() => currentLang || localStorage.getItem('butterfly_lang') || 'auto')
  const [theme, setTheme] = useState(() => localStorage.getItem('butterfly_theme') || 'dark')

  // Operational states
  const [isSyncingDrive, setIsSyncingDrive] = useState(false)
  const [healthStatus, setHealthStatus] = useState(null)
  const [testingHealth, setTestingHealth] = useState(false)

  // Sync active tab when initialTab or isOpen changes
  useEffect(() => {
    if (isOpen) {
      try {
        localStorage.setItem('butterfly_settings_open', 'true')
        sessionStorage.setItem('butterfly_settings_open', 'true')
      } catch {}
      const persistedTab = localStorage.getItem('butterfly_settings_tab') || sessionStorage.getItem('butterfly_settings_tab') || initialTab || 'general'
      setActiveTab(persistedTab)
      setSearchQuery('')
    }
  }, [isOpen, initialTab])

  // Handle escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose?.()
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  // Setting update handlers with automatic localStorage persistence
  const handleToggleStreaming = () => {
    const nextVal = !streaming
    setStreaming(nextVal)
    localStorage.setItem('butterfly_streaming', String(nextVal))
    onToast?.({ type: 'info', message: `Response streaming ${nextVal ? 'enabled' : 'disabled'}` })
  }

  const handleToggleEnterSends = () => {
    const nextVal = !enterSends
    setEnterSends(nextVal)
    localStorage.setItem('butterfly_enter_sends', String(nextVal))
    onToast?.({ type: 'info', message: `Enter to send ${nextVal ? 'enabled' : 'disabled (use Ctrl+Enter)'}` })
  }

  const handleToggleCitationPreviews = () => {
    const nextVal = !citationPreviews
    setCitationPreviews(nextVal)
    localStorage.setItem('butterfly_citation_previews', String(nextVal))
    onToast?.({ type: 'info', message: `Citation hover previews ${nextVal ? 'enabled' : 'disabled'}` })
  }

  const handleToggleReranker = () => {
    const nextVal = !useReranker
    setUseReranker(nextVal)
    localStorage.setItem('butterfly_reranker', String(nextVal))
    onToast?.({ type: 'info', message: `Semantic CrossEncoder ${nextVal ? 'enabled' : 'disabled'}` })
  }

  const handleToggleSynthesisMode = () => {
    const nextVal = !synthesisMode
    setSynthesisMode(nextVal)
    localStorage.setItem('butterfly_synthesis_mode', String(nextVal))
    onToast?.({
      type: 'info',
      message: nextVal
        ? 'Synthesis & Creative Tasks Mode enabled (questions, quiz, prep)'
        : 'Factual Answers Mode enabled (strict literal context only)',
    })
  }

  const handleTopKChange = (e) => {
    const val = Number(e.target.value)
    setTopK(val)
    localStorage.setItem('butterfly_top_k', String(val))
    onToast?.({ type: 'info', message: `Retrieval context set to ${val} chunks` })
  }

  const handleModelChange = (e) => {
    const val = e.target.value
    setModel(val)
    localStorage.setItem('butterfly_model', val)
    onToast?.({ type: 'info', message: `AI reasoning model set to ${val}` })
  }

  const handleLanguageChange = (e) => {
    const val = e.target.value
    setLanguage(val)
    setI18nLanguage(val)
    localStorage.setItem('butterfly_lang', val)
  }

  const handleThemeChange = (e) => {
    const val = e.target.value
    setTheme(val)
    localStorage.setItem('butterfly_theme', val)
    const isDark = val === 'dark' || (val === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    if (isDark) {
      document.documentElement.classList.add('dark')
      document.documentElement.setAttribute('data-theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      document.documentElement.setAttribute('data-theme', 'light')
    }
    onToast?.({ type: 'info', message: `Theme set to ${val}` })
  }

  const handleExportConversations = async () => {
    try {
      const baseThreads = Array.isArray(conversationData) ? conversationData : []
      const threads = await Promise.all(baseThreads.map(async (thread) => {
        const result = await getThreadMessages(thread.id)
        return { ...thread, messages: result.messages || [] }
      }))
      const exportPayload = {
        app: 'Butterfly',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        user: user?.email || 'anonymous',
        threadsCount: threads.length,
        threads,
      }
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2))
      const downloadAnchor = document.createElement('a')
      downloadAnchor.setAttribute('href', dataStr)
      downloadAnchor.setAttribute('download', `butterfly-conversations-${new Date().toISOString().slice(0, 10)}.json`)
      document.body.appendChild(downloadAnchor)
      downloadAnchor.click()
      downloadAnchor.remove()
      onToast?.({ type: 'success', message: `Exported ${threads.length} conversation threads as JSON` })
    } catch (err) {
      console.error('Export failed:', err)
      onToast?.({ type: 'error', message: 'Failed to export conversations' })
    }
  }

  const handleExportMarkdown = async () => {
    try {
      const baseThreads = Array.isArray(conversationData) ? conversationData : []
      const threads = await Promise.all(
        baseThreads.map(async (thread) => {
          const result = await getThreadMessages(thread.id).catch(() => ({ messages: [] }))
          return { ...thread, messages: result.messages || [] }
        })
      )
      let md = `# Butterfly Conversations Export\nExported on ${new Date().toLocaleString()}\nUser: ${user?.email || 'authenticated user'}\n\n---\n\n`
      threads.forEach((t) => {
        md += `## ${t.title || 'Untitled Thread'}\n*Date: ${t.created_at || 'N/A'}*\n\n`
        ;(t.messages || []).forEach((m) => {
          const sender = m.sender === 'user' ? '**User**' : '**Butterfly AI**'
          md += `### ${sender}\n${m.content || m.text || ''}\n\n`
        })
        md += `---\n\n`
      })
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const downloadAnchor = document.createElement('a')
      downloadAnchor.setAttribute('href', url)
      downloadAnchor.setAttribute('download', `butterfly-conversations-${new Date().toISOString().slice(0, 10)}.md`)
      document.body.appendChild(downloadAnchor)
      downloadAnchor.click()
      downloadAnchor.remove()
      URL.revokeObjectURL(url)
      onToast?.({ type: 'success', message: `Exported ${threads.length} threads as Markdown document (.md)` })
    } catch (err) {
      console.error('Markdown export failed:', err)
      onToast?.({ type: 'error', message: 'Failed to export Markdown' })
    }
  }

  const handleClearBrowserCache = () => {
    try {
      sessionStorage.clear()
      onToast?.({ type: 'success', message: 'Temporary citations buffer and search cache purged.' })
    } catch {
      onToast?.({ type: 'error', message: 'Failed to purge citations cache.' })
    }
  }

  const handleSyncDriveNow = async () => {
    setIsSyncingDrive(true)
    try {
      const res = await syncDrive()
      onToast?.({
        type: 'success',
        message: `Google Drive synced successfully (${res.files_indexed || 0} files up to date)`,
      })
    } catch (err) {
      console.error('Drive sync failed:', err)
      onToast?.({ type: 'error', message: err.message || 'Failed to sync Google Drive' })
    } finally {
      setIsSyncingDrive(false)
    }
  }

  const handleCheckHealth = async () => {
    setTestingHealth(true)
    const t0 = performance.now()
    try {
      const res = await fetch(`${API_BASE}/health/ready`, { credentials: 'include' })
      const t1 = performance.now()
      const data = await res.json().catch(() => ({}))
      const latency = Math.round(t1 - t0)
      setHealthStatus({
        ok: true,
        latency,
        status: data.status || 'healthy',
        timestamp: new Date().toLocaleTimeString(),
      })
      onToast?.({ type: 'success', message: `Backend operational (${latency}ms roundtrip)` })
    } catch (err) {
      setHealthStatus({
        ok: false,
        error: err.message,
        timestamp: new Date().toLocaleTimeString(),
      })
      onToast?.({ type: 'error', message: 'Backend health check failed' })
    } finally {
      setTestingHealth(false)
    }
  }

  if (!isOpen) return null

  // Filter tabs if search query matches tab title or keywords
  const filteredTabs = NAV_TABS.filter((tab) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      tab.label.toLowerCase().includes(q) ||
      (tab.id === 'general' && (q.includes('health') || q.includes('diagnostic') || q.includes('latency') || q.includes('lang') || q.includes('theme') || q.includes('appearance') || q.includes('enter') || q.includes('citation') || q.includes('shortcut'))) ||
      (tab.id === 'account' && (q.includes('user') || q.includes('profile') || q.includes('email') || q.includes('account') || q.includes('google') || q.includes('logout') || q.includes('session') || q.includes('avatar'))) ||
      (tab.id === 'ai' && (q.includes('model') || q.includes('stream') || q.includes('rag') || q.includes('gemini') || q.includes('rerank') || q.includes('synthesis') || q.includes('creative') || q.includes('question') || q.includes('mode'))) ||
      (tab.id === 'data' && (q.includes('cache') || q.includes('drive') || q.includes('clear') || q.includes('history') || q.includes('export') || q.includes('sync'))) ||
      (tab.id === 'help' && (q.includes('guide') || q.includes('faq') || q.includes('shortcut') || q.includes('feedback') || q.includes('how'))) ||
      (tab.id === 'about' && (q.includes('about') || q.includes('rag') || q.includes('version') || q.includes('architecture')))
    )
  })

  return (
    <div className="settings-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="settings-modal-dialog"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Left Sidebar */}
        <aside className="settings-modal-sidebar">
          <div className="settings-sidebar-top">
            <button
              type="button"
              className="settings-close-btn"
              onClick={onClose}
              aria-label="Close settings"
              title="Close (Esc)"
            >
              <X size={16} />
            </button>
          </div>

          <div className="settings-search-wrap">
            <Search size={14} className="settings-search-icon" />
            <input
              type="text"
              placeholder="Search settings"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="settings-search-input"
            />
          </div>

          <nav className="settings-nav-list" aria-label="Settings navigation">
            {filteredTabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              const tabLabels = {
                general: t('tabGeneral') || 'General',
                account: t('tabAccount') || 'Account',
                ai: t('tabAiRag') || 'AI & RAG Engine',
                data: t('tabData') || 'Data Controls',
                help: t('tabHelp') || 'Help & FAQ',
                about: t('tabAbout') || 'About Butterfly',
              }
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`settings-nav-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={16} />
                  <span>{tabLabels[tab.id] || tab.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="settings-product-version" aria-label="Butterfly version 1.0">
            <span>Butterfly</span>
            <strong>v1.0</strong>
          </div>
        </aside>

        {/* Right Content Area */}
        <main className="settings-modal-content">
          {/* GENERAL TAB */}
          {activeTab === 'general' && (
            <>
              <header className="settings-content-header">
                <h2>{t('tabGeneral') || 'General Settings'}</h2>
              </header>
              <div className="settings-content-scroll">
                {/* Theme Selector */}
                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">{t('appearance') || 'Theme'}</span>
                    <span className="settings-row-desc">{t('appearanceDesc') || 'Choose your color scheme'}</span>
                  </div>
                  <div className="settings-select-wrap">
                    <select
                      className="settings-select"
                      value={theme}
                      onChange={handleThemeChange}
                    >
                      <option value="dark">{t('themeDark') || 'Dark'}</option>
                      <option value="light">{t('themeLight') || 'Light'}</option>
                      <option value="system">{t('themeSystem') || 'System'}</option>
                    </select>
                    <ChevronDown size={14} className="settings-select-chevron" />
                  </div>
                </div>

                {/* Language Selector */}
                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">{t('language')}</span>
                    <span className="settings-row-desc">{t('languageDesc')}</span>
                  </div>
                  <div className="settings-select-wrap">
                    <select
                      className="settings-select"
                      value={language}
                      onChange={handleLanguageChange}
                    >
                      <option value="auto">Auto-detect</option>
                      <option value="en">English</option>
                      <option value="es">Español (Spanish)</option>
                      <option value="fr">Français (French)</option>
                      <option value="de">Deutsch (German)</option>
                      <option value="hi">हिंदी (Hindi)</option>
                    </select>
                    <ChevronDown size={14} className="settings-select-chevron" />
                  </div>
                </div>

                {/* Enter Key Behavior */}
                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">Enter to Send</span>
                    <span className="settings-row-desc">
                      Press Enter to send message, Shift + Enter for new line. When off, press Ctrl + Enter to send.
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enterSends}
                    onClick={handleToggleEnterSends}
                    className={`settings-switch ${enterSends ? 'checked' : ''}`}
                  >
                    <span className="settings-switch-knob" />
                  </button>
                </div>

                {/* Response Streaming */}
                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">{t('streaming')}</span>
                    <span className="settings-row-desc">{t('streamingDesc')}</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={streaming}
                    onClick={handleToggleStreaming}
                    className={`settings-switch ${streaming ? 'checked' : ''}`}
                  >
                    <span className="settings-switch-knob" />
                  </button>
                </div>

                {/* Inline Citation Previews */}
                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">Inline Citation Previews</span>
                    <span className="settings-row-desc">
                      Display floating source preview cards when hovering reference citations [1], [2]
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={citationPreviews}
                    onClick={handleToggleCitationPreviews}
                    className={`settings-switch ${citationPreviews ? 'checked' : ''}`}
                  >
                    <span className="settings-switch-knob" />
                  </button>
                </div>

                {/* Keyboard Shortcuts Reference */}
                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">Keyboard Shortcuts</span>
                    <span className="settings-row-desc">
                      Quick navigation hotkeys for chat composer, search, and system actions
                    </span>
                  </div>
                  <button
                    type="button"
                    className="settings-btn-secondary"
                    onClick={() => handleSelectTab('help')}
                  >
                    Shortcuts
                  </button>
                </div>

                {/* System Health & Diagnostics (in row style like other items in this section) */}
                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">System Health & Diagnostics</span>
                    <span className="settings-row-desc">
                      {healthStatus
                        ? `API: ${healthStatus.status || 'healthy'} • Latency: ${healthStatus.latency}ms • Tested: ${healthStatus.timestamp}`
                        : 'Measure round-trip API latency and service readiness'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="settings-btn-secondary"
                    onClick={handleCheckHealth}
                    disabled={testingHealth}
                  >
                    <Activity size={14} className={testingHealth ? 'spin' : ''} />
                    {testingHealth ? 'Measuring...' : 'Run Diagnostics'}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ACCOUNT TAB */}
          {activeTab === 'account' && (
            <>
              <header className="settings-content-header">
                <h2>{t('tabAccount') || 'Account'}</h2>
              </header>
              <div className="settings-content-scroll">
                {/* User Profile Hero Card */}
                <div className="account-hero-card">
                  <div className="account-hero-top">
                    <div className="account-avatar-wrapper">
                      <UserAvatar user={user} className="account-avatar-img" />
                    </div>
                    <div className="account-user-meta">
                      <div className="account-name-row">
                        <h3 className="account-user-name">
                          {user?.name || user?.email?.split('@')[0] || 'Authenticated User'}
                        </h3>
                        <span className="account-badge-verified" title="Verified identity">
                          <CheckCircle2 size={13} />
                          Active & Verified
                        </span>
                      </div>
                      <p className="account-user-email">
                        {user?.email || 'No email associated'}
                      </p>
                      <div className="account-badges-group">
                        <span className="account-pill-chip">
                          <ShieldCheck size={12} />
                          Google OAuth 2.0
                        </span>
                        {user?.id && (
                          <span className="account-pill-chip account-id-chip">
                            UID: {String(user.id).slice(0, 14)}...
                          </span>
                        )}
                        <span className="account-pill-chip account-status-active">
                          <span className="account-status-dot" />
                          Session Active
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Profile & Identity Details */}
                <div className="data-control-card">
                  <div className="data-card-header">
                    <div className="data-card-title-group">
                      <div className="data-card-icon-box">
                        <User size={16} />
                      </div>
                      <div>
                        <h4>Profile & Identity Information</h4>
                        <p>Credentials and identifiers linked to your current Butterfly session</p>
                      </div>
                    </div>
                  </div>
                  <div className="account-details-grid">
                    <div className="account-detail-cell">
                      <span className="account-detail-label">Display Name</span>
                      <span className="account-detail-value">{user?.name || 'Not provided'}</span>
                    </div>
                    <div className="account-detail-cell">
                      <span className="account-detail-label">Email Address</span>
                      <span className="account-detail-value">{user?.email || 'Not configured'}</span>
                    </div>
                  </div>
                </div>

                {/* Privacy & Security Governance */}
                <div className="data-control-card">
                  <div className="data-card-header">
                    <div className="data-card-title-group">
                      <div className="data-card-icon-box">
                        <ShieldCheck size={16} />
                      </div>
                      <div>
                        <h4>Data Security & Privacy Governance</h4>
                        <p>Enterprise-grade user partition and RAG data governance</p>
                      </div>
                    </div>
                  </div>
                  <div className="account-security-points">
                    <div className="account-security-item">
                      <div className="account-security-item-icon">
                        <Lock size={14} />
                      </div>
                      <div className="account-security-item-text">
                        <h5>User-Isolated Vector Database</h5>
                        <p>Documents indexed from your sources are partitioned by your unique account ID. Cross-tenant leakage is strictly prevented at the Chroma vector database layer.</p>
                      </div>
                    </div>
                    <div className="account-security-item">
                      <div className="account-security-item-icon">
                        <Shield size={14} />
                      </div>
                      <div className="account-security-item-text">
                        <h5>Zero Public Model Training</h5>
                        <p>Your retrieved contexts, conversation threads, and synthesized answers are never stored or used to train foundation models.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connected Services & Storage */}
                <div className="data-control-card">
                  <div className="data-card-header">
                    <div className="data-card-title-group">
                      <div className="data-card-icon-box">
                        <FolderSync size={16} />
                      </div>
                      <div>
                        <h4>Connected Services & Data Sources</h4>
                        <p>Manage external integrations and synchronized cloud storage repositories</p>
                      </div>
                    </div>
                  </div>
                  <div className="account-service-row">
                    <div className="account-service-info">
                      <div className="account-service-title-row">
                        <span className="account-service-name">Google Drive Storage</span>
                        <span className="settings-badge-success">Connected</span>
                      </div>
                      <span className="account-service-desc">
                        Sync and ingest documents (.pdf, .docx, .ppt, .pptx, .txt) into your private RAG semantic vector space.
                      </span>
                    </div>
                    <div className="account-service-actions">
                      <button
                        type="button"
                        className="settings-btn-secondary"
                        onClick={handleSyncDriveNow}
                        disabled={isSyncingDrive}
                      >
                        <RefreshCw size={13} className={isSyncingDrive ? 'spin' : ''} />
                        {isSyncingDrive ? 'Syncing...' : 'Sync Drive Now'}
                      </button>
                      {onNavigateData && (
                        <button
                          type="button"
                          className="settings-btn-secondary"
                          onClick={() => {
                            onClose?.()
                            onNavigateData()
                          }}
                        >
                          <ArrowRight size={13} />
                          Manage Sources
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Session & Sign Out */}
                <div className="data-control-card">
                  <div className="data-card-header">
                    <div className="data-card-title-group">
                      <div className="data-card-icon-box">
                        <LogOut size={16} />
                      </div>
                      <div>
                        <h4>Session & Access Management</h4>
                        <p>Control your active session on this device</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="settings-btn-danger"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to log out of your Butterfly account?')) {
                          onLogout?.()
                        }
                      }}
                    >
                      <LogOut size={14} />
                      {t('logOut')}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* AI & RAG ENGINE TAB */}
          {activeTab === 'ai' && (
            <>
              <header className="settings-content-header">
                <h2>AI & Reasoning Engine</h2>
              </header>
              <div className="settings-content-scroll">
                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">Primary LLM Model</span>
                    <span className="settings-row-desc">
                      Foundation model used for source synthesis and question answering
                    </span>
                  </div>
                  <div className="settings-select-wrap">
                    <select
                      className="settings-select"
                      value={model}
                      onChange={handleModelChange}
                    >
                      <option value="">Server-configured model</option>
                    </select>
                    <ChevronDown size={14} className="settings-select-chevron" />
                  </div>
                </div>

                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">Real-time Streaming</span>
                    <span className="settings-row-desc">Stream answer tokens smoothly via Server-Sent Events</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={streaming}
                    onClick={handleToggleStreaming}
                    className={`settings-switch ${streaming ? 'checked' : ''}`}
                  >
                    <span className="settings-switch-knob" />
                  </button>
                </div>

                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">Semantic CrossEncoder Re-ranking</span>
                    <span className="settings-row-desc">
                      Re-ranks hybrid search chunks with ms-marco-MiniLM-L-6-v2 cross-attention scoring
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={useReranker}
                    onClick={handleToggleReranker}
                    className={`settings-switch ${useReranker ? 'checked' : ''}`}
                  >
                    <span className="settings-switch-knob" />
                  </button>
                </div>

                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">Retrieved Documents (Top-K)</span>
                    <span className="settings-row-desc">
                      Number of candidate source passages provided into LLM context window
                    </span>
                  </div>
                  <div className="settings-select-wrap">
                    <select
                      className="settings-select"
                      value={topK}
                      onChange={handleTopKChange}
                    >
                      <option value="3">3 Chunks (Concise)</option>
                      <option value="5">5 Chunks (Balanced)</option>
                      <option value="7">7 Chunks (Thorough)</option>
                      <option value="10">10 Chunks (Deep context)</option>
                    </select>
                    <ChevronDown size={14} className="settings-select-chevron" />
                  </div>
                </div>

                {/* Synthesis & Creative Tasks Mode (Rule B vs Rule A) */}
                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">Synthesis & Creative Mode</span>
                    <span className="settings-row-desc">
                      {synthesisMode
                        ? 'Creative mode active: Formulates top questions, quizzes, flashcards, and interview prep from document concepts.'
                        : 'Factual mode only: Strict literal lookup. Refuses generative questions not explicitly written in the document.'}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={synthesisMode}
                    onClick={handleToggleSynthesisMode}
                    className={`settings-switch ${synthesisMode ? 'checked' : ''}`}
                  >
                    <span className="settings-switch-knob" />
                  </button>
                </div>

                <div className="settings-row-item">
                  <div className="settings-row-info">
                    <span className="settings-row-title">Reset AI Preferences</span>
                    <span className="settings-row-desc">Restore the server-configured model, top_k: 5, reranker: ON</span>
                  </div>
                  <button
                    type="button"
                    className="settings-btn-secondary"
                    onClick={() => {
                      setModel('')
                      setTopK(5)
                      setUseReranker(true)
                      setStreaming(true)
                      setSynthesisMode(true)
                      localStorage.removeItem('butterfly_model')
                      localStorage.setItem('butterfly_top_k', '5')
                      localStorage.setItem('butterfly_reranker', 'true')
                      localStorage.setItem('butterfly_streaming', 'true')
                      localStorage.setItem('butterfly_synthesis_mode', 'true')
                      onToast?.({ type: 'info', message: 'AI settings restored to recommended defaults' })
                    }}
                  >
                    <RefreshCw size={14} /> Reset Defaults
                  </button>
                </div>
              </div>
            </>
          )}

          {/* DATA CONTROLS TAB */}
          {activeTab === 'data' && (
            <>
              <header className="settings-content-header">
                <h2>{t('tabData') || 'Data Controls'}</h2>
              </header>
              <div className="settings-content-scroll">
                {/* 1. Security & Isolation Banner */}
                <div className="data-control-card">
                  <div className="data-control-header">
                    <div className="data-control-title-group">
                      <div className="data-control-icon-box" aria-hidden="true">
                        <Shield size={20} />
                      </div>
                      <div>
                        <h4>Enterprise Data Governance & User Isolation</h4>
                        <p>
                          Your uploaded documents, indexed vector embeddings in ChromaDB, and Google Drive auth tokens in Supabase PostgreSQL are strictly isolated by your authenticated user ID. No cross-tenant access is permitted.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="data-specs-pill-row">
                    <span className="data-spec-chip"><Lock size={11} /> User-Scoped Vectors</span>
                    <span className="data-spec-chip"><CheckCircle2 size={11} /> Encrypted Storage</span>
                    <span className="data-spec-chip"><Zap size={11} /> Zero Public Training</span>
                  </div>
                </div>

                {/* 2. Google Drive & Cloud Sources */}
                <div className="data-control-card">
                  <div className="data-control-header">
                    <div className="data-control-title-group">
                      <div className="data-control-icon-box" aria-hidden="true">
                        <FolderSync size={20} />
                      </div>
                      <div>
                        <h4>Cloud Sources & Google Drive Synchronization</h4>
                        <p>
                          Rescan Google Drive to ingest newly uploaded, updated, or shared team files. Synced documents are parsed, chunked, and embedded into your retrieval index in real time.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="data-control-actions">
                    <button
                      type="button"
                      className="settings-btn-primary"
                      onClick={handleSyncDriveNow}
                      disabled={isSyncingDrive}
                    >
                      <RefreshCw size={14} className={isSyncingDrive ? 'spin' : ''} />
                      {isSyncingDrive ? 'Syncing Drive...' : 'Sync Google Drive'}
                    </button>
                    <button
                      type="button"
                      className="settings-btn-secondary"
                      onClick={() => {
                        onClose?.()
                        onNavigateData?.()
                      }}
                    >
                      Manage Sources
                    </button>
                  </div>
                  <div className="data-specs-pill-row">
                    <span className="data-spec-chip">PDF, DOCX &amp; PPT/PPTX</span>
                    <span className="data-spec-chip">TXT &amp; Images</span>
                    <span className="data-spec-chip">Web Crawling</span>
                    <span className="data-spec-chip">OCR Extraction</span>
                  </div>
                </div>

                {/* 3. Vector Database & ChromaDB Index */}
                <div className="data-control-card">
                  <div className="data-control-header">
                    <div className="data-control-title-group">
                      <div className="data-control-icon-box" aria-hidden="true">
                        <Database size={20} />
                      </div>
                      <div>
                        <h4>ChromaDB Vector Store & Embedding Pipeline</h4>
                        <p>
                          Knowledge chunks are indexed with 384-dimensional dense semantic embeddings using all-MiniLM-L6-v2 and sparse BM25 indices. Retrieval queries run hybrid RRF fusion to ground all responses in verified citations.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="data-specs-pill-row">
                    <span className="data-spec-chip">Model: all-MiniLM-L6-v2</span>
                    <span className="data-spec-chip">Chunk: 500 Tokens</span>
                    <span className="data-spec-chip">Overlap: 50 Tokens</span>
                    <span className="data-spec-chip">Reranker: CrossEncoder</span>
                  </div>
                </div>

                {/* 4. Conversation History & Backups */}
                <div className="data-control-card">
                  <div className="data-control-header">
                    <div className="data-control-title-group">
                      <div className="data-control-icon-box" aria-hidden="true">
                        <Download size={20} />
                      </div>
                      <div>
                        <h4>Conversation Archive & Data Export</h4>
                        <p>
                          Download a complete offline archive of all your saved conversation threads, prompts, AI responses, and inspectable source citations in structured format.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="data-control-actions">
                    <button
                      type="button"
                      className="settings-btn-secondary"
                      onClick={handleExportConversations}
                    >
                      <Download size={14} /> Export JSON
                    </button>
                    <button
                      type="button"
                      className="settings-btn-secondary"
                      onClick={handleExportMarkdown}
                    >
                      <FileText size={14} /> Export
                    </button>
                  </div>
                </div>

                {/* 5. Cache & Reset Maintenance */}
                <div className="data-control-card">
                  <div className="data-control-header">
                    <div className="data-control-title-group">
                      <div className="data-control-icon-box" aria-hidden="true">
                        <Trash2 size={20} />
                      </div>
                      <div>
                        <h4>Local Cache & Session Maintenance</h4>
                        <p>
                          Reset locally stored conversation threads, clear in-memory retrieval citation previews, and purge temporary session state without deleting your cloud-indexed knowledge.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="data-control-actions">
                    <button
                      type="button"
                      className="settings-btn-danger"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to clear your local thread cache? This will reset local conversation history in this browser.')) {
                          onClearHistory?.()
                          onToast?.({ type: 'info', message: 'Local chat cache cleared.' })
                        }
                      }}
                    >
                      <Trash2 size={14} /> Clear Chat
                    </button>
                    <button
                      type="button"
                      className="settings-btn-secondary"
                      onClick={handleClearBrowserCache}
                    >
                      <RefreshCw size={14} /> Reset Sources
                    </button>
                  </div>
                </div>

                {/* 6. Database & Service Connectivity Ping */}
                <div className="data-control-card">
                  <div className="data-control-header">
                    <div className="data-control-title-group">
                      <div className="data-control-icon-box" aria-hidden="true">
                        <Activity size={20} />
                      </div>
                      <div>
                        <h4>Database & Vector Store Connectivity Test</h4>
                        <p>
                          {healthStatus
                            ? `Status: ${healthStatus.status || 'healthy'} • Round-Trip Latency: ${healthStatus.latency}ms • Tested at ${healthStatus.timestamp}`
                            : 'Test round-trip API latency and verify database connectivity readiness'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="data-control-actions">
                    <button
                      type="button"
                      className="settings-btn-secondary"
                      onClick={handleCheckHealth}
                      disabled={testingHealth}
                    >
                      <Activity size={14} className={testingHealth ? 'spin' : ''} />
                      {testingHealth ? 'Testing...' : 'Ping Database & Server'}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* HELP & FAQ TAB */}
          {activeTab === 'help' && (
            <>
              <header className="settings-content-header">
                <h2>{t('tabHelp') || 'Help & Shortcuts'}</h2>
              </header>
              <div className="settings-content-scroll">
                {/* 1. Keyboard Shortcuts Card */}
                <div className="data-control-card">
                  <div className="data-control-header">
                    <div className="data-control-title-group">
                      <div className="data-control-icon-box" aria-hidden="true">
                        <CircleHelp size={20} />
                      </div>
                      <div>
                        <h4>Keyboard Shortcuts</h4>
                        <p>Essential productivity hotkeys for faster navigation and chatting.</p>
                      </div>
                    </div>
                  </div>
                  <div className="settings-shortcut-grid" style={{ width: '100%' }}>
                    <span className="settings-shortcut-label">Send Message</span>
                    <kbd className="settings-kbd">Enter</kbd>

                    <span className="settings-shortcut-label">New line in prompt</span>
                    <kbd className="settings-kbd">Shift + Enter</kbd>

                    <span className="settings-shortcut-label">Open Settings</span>
                    <kbd className="settings-kbd">Shift + ⌘ + ,</kbd>

                    <span className="settings-shortcut-label">Close Dialogs</span>
                    <kbd className="settings-kbd">Escape</kbd>
                  </div>
                </div>

                {/* 2. Product Documentation & Guides */}
                <div className="data-control-card">
                  <div className="data-control-header">
                    <div className="data-control-title-group">
                      <div className="data-control-icon-box" aria-hidden="true">
                        <Info size={20} />
                      </div>
                      <div>
                        <h4>Product Documentation & Architecture</h4>
                        <p>Read detailed technical documentation about Butterfly's RAG pipeline, supported document formats, and API references.</p>
                      </div>
                    </div>
                  </div>
                  <div className="data-control-actions">
                    <button
                      type="button"
                      className="settings-btn-secondary"
                      onClick={() => {
                        onClose?.()
                        window.location.href = '/docs'
                      }}
                    >
                      Browse Documentation <ArrowRight size={14} />
                    </button>
                  </div>
                </div>

                {/* 3. Feedback & Support */}
                {onOpenFeedback && (
                  <div className="data-control-card">
                    <div className="data-control-header">
                      <div className="data-control-title-group">
                        <div className="data-control-icon-box" aria-hidden="true">
                          <MessageSquareHeart size={20} />
                        </div>
                        <div>
                          <h4>Feedback & Support</h4>
                          <p>Help us improve Butterfly with your questions, feature suggestions, or bug reports.</p>
                        </div>
                      </div>
                    </div>
                    <div className="data-control-actions">
                      <button
                        type="button"
                        className="settings-btn-secondary"
                        onClick={() => {
                          onClose?.()
                          onOpenFeedback?.()
                        }}
                      >
                        <MessageSquareHeart size={14} /> Give Feedback
                      </button>
                    </div>
                    <div className="data-specs-pill-row">
                      <span className="data-spec-chip">Feature Requests</span>
                      <span className="data-spec-chip">Bug Reports</span>
                      <span className="data-spec-chip">Direct Team Input</span>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ABOUT Butterfly TAB */}
          {activeTab === 'about' && (
            <>
              <header className="settings-content-header">
                <h2>{t('tabAbout') || 'About Butterfly'}</h2>
              </header>
              <div className="settings-content-scroll">
                {/* 1. Hero Brand Card */}
                <div className="about-hero-card">
                  <div className="about-hero-header">
                    <div className="about-hero-title-group">
                      <div className="about-hero-icon" aria-hidden="true">
                        <Sparkles size={22} />
                      </div>
                      <div>
                        <h3>Butterfly AI Workspace</h3>
                        <p>Enterprise Retrieval-Augmented Generation Platform</p>
                      </div>
                    </div>
                    <span className="about-version-badge">v1.0.0 Production</span>
                  </div>
                  <p className="about-hero-description">
                    Butterfly connects your company documents, Google Drive repositories, and web knowledge to deliver instant, verifiable, citation-backed answers with zero hallucination.
                  </p>
                  <div className="about-pills-row">
                    <span className="about-pill"><Zap size={12} /> Hybrid RRF Engine</span>
                    <span className="about-pill"><CheckCircle2 size={12} /> Neural Cross-Encoder</span>
                    <span className="about-pill"><Shield size={12} /> User-Scoped Isolation</span>
                  </div>
                </div>

                {/* 2. Architecture & Engine Specs Grid */}
                <div className="about-specs-grid">
                  <div className="about-spec-card">
                    <div className="about-spec-top">
                      <div className="about-spec-icon-box">
                        <Cpu size={17} />
                      </div>
                      <span className="about-spec-tag">Dense + BM25</span>
                    </div>
                    <h4>Hybrid Retrieval (RRF)</h4>
                    <p>
                      Merges dense semantic vector embeddings (all-MiniLM-L6-v2) with sparse BM25 lexical token matching via Reciprocal Rank Fusion.
                    </p>
                  </div>

                  <div className="about-spec-card">
                    <div className="about-spec-top">
                      <div className="about-spec-icon-box">
                        <Layers size={17} />
                      </div>
                      <span className="about-spec-tag">ms-marco-MiniLM</span>
                    </div>
                    <h4>Cross-Encoder Reranker</h4>
                    <p>
                      Applies deep cross-attention precision scoring to suppress false positives and ensure only high-confidence evidence reaches the LLM.
                    </p>
                  </div>

                  <div className="about-spec-card">
                    <div className="about-spec-top">
                      <div className="about-spec-icon-box">
                        <FolderSync size={17} />
                      </div>
                      <span className="about-spec-tag">Drive + OCR</span>
                    </div>
                    <h4>Multi-Source Ingestion</h4>
                    <p>
                      Continuous sync with Google Drive, local PDF/DOCX/TXT extraction with recursive semantic chunking, and live web crawling.
                    </p>
                  </div>

                  <div className="about-spec-card">
                    <div className="about-spec-top">
                      <div className="about-spec-icon-box">
                        <Database size={17} />
                      </div>
                      <span className="about-spec-tag">Postgres + Chroma</span>
                    </div>
                    <h4>Multi-Tenant Security</h4>
                    <p>
                      Supabase Cloud PostgreSQL for encrypted session management and persistent ChromaDB vector storage with strict per-user boundaries.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

        </main>
      </div>
    </div>
  )
}
