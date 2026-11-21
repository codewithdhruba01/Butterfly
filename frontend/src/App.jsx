import ResponseActions from './components/ResponseActions.jsx'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Lenis from 'lenis'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutAlignLeftIcon, LayoutAlignRightIcon } from '@hugeicons/core-free-icons'
import {
  ArrowUp,
  Blocks,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleDot,
  Cloud,
  CircleHelp,
  Database,
  Download,
  FileText,
  Filter,
  FolderSync,
  Globe,
  Info,
  Link2,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  MessageSquare,
  MessageSquareHeart,
  Mic,
  MoreHorizontal,
  PanelLeft,
  PanelLeftClose,
  Paperclip,
  Pin,
  PinOff,
  Plus,
  Pencil,
  RefreshCw,
  Search,
  Send,
  Shield,
  Settings,
  SquarePen,
  Trash2,
  Upload,
  X,
  ArrowRight,
  ArrowDown,
} from 'lucide-react'
import {
  disconnectDrive,
  getAuthStatus,
  getAuthUrl,
  getCurrentUser,
  getDriveFiles,
  getIndexedSources,
  ingestFiles,
  getActiveIngestionJobs,
  watchIngestionJob,
  ingestUrl,
  logoutUser,
  queryRAG,
  queryRAGStream,
  syncDrive,
  unindexSource,
  submitFeedback,
  rateResponse,
  saveIndexGuidance,
  getThreads,
  getThreadMessages,
  createBackendThread,
  renameBackendThread,
  deleteBackendThread,
  API_BASE,
} from './api.js'
import FeedbackModal from './components/FeedbackModal.jsx'
import useFeedbackInvitation from './lib/useFeedbackInvitation.js'
import UploadProgress from './components/UploadProgress.jsx'
import SettingsModal from './components/SettingsModal.jsx'
import { useI18n } from './lib/i18n.jsx'
import { parseMarkdownTable } from './lib/markdownTable.js'
import useHomepageReveal from './lib/useHomepageReveal.js'
import ctaTexture from './assets/cta-texture.webp'
import KnowledgeSources from './components/landing/KnowledgeSources.jsx'
import ServicesSection from './components/landing/ServicesSection.jsx'
import FeatureSection from './components/landing/FeatureSection.jsx'
import Workplace from './components/landing/Workplace.jsx'
import FrequentlyAskedQuestions from './components/landing/FrequentlyAskedQuestions.jsx'
import AuthPage from './components/AuthPage.jsx'
import LegalPage from './components/LegalPage.jsx'
import DocsPage from './components/DocsPage.jsx'
import ChatErrorBoundary from './components/ChatErrorBoundary.jsx'
import UserAvatar from './components/UserAvatar.jsx'
import PluginsPage from './components/PluginsPage.jsx'
import Footer from './components/Footer.jsx'
import Navbar from './layout/Navbar.jsx'


function AppShell({ children, toasts, onDismissToast }) {
  const location = useLocation()
  const isChatRoute = location.pathname === '/chat'
  const isAppRoute = location.pathname.startsWith('/chat')
  const isHomeRoute = location.pathname === '/'
  const isLoginRoute = location.pathname === '/login'

  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('butterfly_theme')
      if (saved) return saved === 'dark'
      return document.documentElement.classList.contains('dark') || window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  })

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (isDarkTheme) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }, [isDarkTheme])

  const toggleTheme = () => {
    setIsDarkTheme((prev) => {
      const next = !prev
      if (typeof window !== 'undefined') {
        localStorage.setItem('butterfly_theme', next ? 'dark' : 'light')
      }
      return next
    })
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className={isAppRoute ? 'chat-main' : isHomeRoute || isLoginRoute ? 'home-main' : 'page-main'}>{children}</main>

      {toasts.length > 0 && (
        <div className={`toast-stack${isAppRoute ? ' toast-stack-dark' : ''}`} role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast ${toast.type || 'info'}`}>
              <p>{toast.message}</p>
              <div className="toast-actions">
                {toast.actionLabel && toast.onAction && (
                  <button
                    className="toast-action"
                    onClick={() => {
                      toast.onAction()
                      onDismissToast(toast.id)
                    }}
                  >
                    {toast.actionLabel}
                  </button>
                )}
                <button className="toast-close" onClick={() => onDismissToast(toast.id)}>Dismiss</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function HomePage() {
  const homeRef = useRef(null)
  const words = useMemo(() => ['Docs', 'Links', 'PDFs'], [])
  const [wordIndex, setWordIndex] = useState(0)

  const currentWord = words[wordIndex]
  useHomepageReveal(homeRef)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length)
    }, 1800)

    return () => window.clearInterval(timer)
  }, [words.length])

  return (
    <div className="home-page" ref={homeRef}>
      <section className="hero-section" data-nav-theme="dark">
        <div className="hero-card-frame">
          <div className="hero-media-layer" aria-hidden="true">
            <img className="hero-image" src="/assets/background.webp" alt="Workspace background" fetchpriority="high" />
            <div className="hero-overlay" />
          </div>
          <div className="hero-grid">
            <div className="hero-copy-block">
              <h1>
                Rag application <br />
                <span className="hero-your-word">
                  for your <span key={currentWord} className="typed-word">{currentWord}</span>
                </span>
              </h1>
              <p className="hero-copy">
                Connect, process, and query your knowledge base in one seamless, high-performance interface.
                Engineered for speed, precision, and absolute clarity.
              </p>
              <div className="hero-actions">
                <Link to="/data" className="btn-primary-solid">Get Started <ArrowRight size={15} /></Link>
                <Link to="/docs" className="btn-glass">View Documentation</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="prompt-band" data-nav-theme="dark">
        <div className="prompt-card">
          <p>
            Crafting intelligent retrieval experiences that blend speed, clarity, and purpose.
            Every query is designed to surface your knowledge effectively while maintaining precision and simplicity.
          </p>
          <div className="prompt-tags">
            <span><Database size={12} /> Data Processing</span>
            <span><FolderSync size={12} /> Knowledge Base</span>
            <span><FileText size={12} /> Document Q&A</span>
            <span><ArrowUp size={12} /> Analytics</span>
          </div>
          <div className="prompt-actions">
            <button type="button" className="language-pill">English</button>
            <Link to="/data" className="generate-pill">Generate <ArrowRight size={14} /></Link>
          </div>
        </div>
        <p className="built-label">Built for your</p>
        <KnowledgeSources />
      </section>

      {/* Services Section */}
      <ServicesSection />

      {/* Feature Section */}
      <FeatureSection />

      {/* 5. Workplace Section */}
      <Workplace />

      {/* 7. Frequently Asked Questions */}
      <FrequentlyAskedQuestions />

      {/* 8. Final CTA (Dark Texture) */}
      <section className="cta-section" data-nav-theme="dark" style={{ '--cta-image': `url(${ctaTexture})` }}>
        <h2>Turn your knowledge into answers</h2>
        <div className="cta-actions">
          <Link className="btn-primary-solid" to="/data">Get Started Now</Link>
          <Link className="btn-outline" to="/chat">Request Demo</Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}

function DataPage({ onToast }) {
  const location = useLocation()
  const [connected, setConnected] = useState(false)
  const [files, setFiles] = useState([])
  const [selectedIds, setSelectedIds] = useState([])
  const [indexedSources, setIndexedSources] = useState([])
  const [indexedSourceKeys, setIndexedSourceKeys] = useState(new Set())
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(null)
  const [addingUrl, setAddingUrl] = useState(false)
  const [removingKey, setRemovingKey] = useState('')
  const [notice, setNotice] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const fileInputRef = useRef(null)

  function showError(message, retryAction) {
    const text = String(message || 'Request failed.')
    setNotice(text)
    onToast?.({
      type: 'error',
      message: text,
      actionLabel: retryAction ? 'Retry' : null,
      onAction: retryAction || null,
    })
  }

  useEffect(() => {
    void bootstrap()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let resumed = false
    void (async () => {
      try {
        const { jobs } = await getActiveIngestionJobs()
        if (controller.signal.aborted || !jobs?.length) return
        const job = jobs[0]
        resumed = true
        setUploading(true)
        setUploadProgress({ name: job.name, size: job.size, stage: 'indexing', phase: job.phase, percent: job.percent })
        const result = await watchIngestionJob(job.job_id, {
          signal: controller.signal,
          onProgress: (progress) => { if (!controller.signal.aborted) setUploadProgress((previous) => ({ ...previous, ...progress })) },
        })
        if (!controller.signal.aborted) {
          const failures = (result.sources || []).filter((source) => source.error)
          setUploadProgress((previous) => ({ ...previous, stage: failures.length ? 'error' : 'done', percent: 100, error: failures.map((source) => source.error).join('; ') }))
          await refreshIndexedSources()
        }
      } catch (error) {
        if (!controller.signal.aborted) setUploadProgress((previous) => previous ? { ...previous, stage: 'error', error: error.message } : previous)
      } finally {
        if (resumed && !controller.signal.aborted) setUploading(false)
      }
    })()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('connected') === '1') {
      setNotice('Google Drive connected successfully.')
    } else if (params.get('error')) {
      const err = params.get('error')
      if (err === 'access_denied') {
        showError('Google Drive access was denied (access_denied). In Google Cloud Console, ensure your email is added under "OAuth Consent Screen" > "Test Users", and click "Advanced" > "Go to Butterfly (unsafe)" on Google\'s consent prompt.')
      } else {
        showError(`Google Drive connection failed: ${err}`)
      }
    }
  }, [location.search])

  async function bootstrap() {
    try {
      const [{ connected }] = await Promise.all([
        getAuthStatus(),
      ])
      setConnected(connected)
      await refreshIndexedSources()
      if (connected) await refreshFiles()
    } catch {
      showError('Backend is unreachable. Start FastAPI on port 8000.', bootstrap)
    }
  }

  async function refreshIndexedSources() {
    try {
      const result = await getIndexedSources()
      const sources = (result.sources || []).map(repairSourceMetadata)
      setIndexedSources(sources)
      setIndexedSourceKeys(new Set(sources.map((item) => item.key)))
    } catch {
      // Keep page usable even if this endpoint fails.
    }
  }

  function normalizeSourceKey(value) {
    return String(value || '').trim().toLowerCase().replace(/\/+$/, '')
  }

  function driveSourceKey(name) {
    return normalizeSourceKey(`drive://${name || ''}`)
  }

  async function refreshFiles() {
    setLoading(true)
    setNotice('')
    try {
      const { files } = await getDriveFiles()
      setFiles(files)
      setSelectedIds([])
    } catch (error) {
      showError(error.message, refreshFiles)
    } finally {
      setLoading(false)
    }
  }

  async function connectDrive() {
    try {
      const { url } = await getAuthUrl()
      window.location.href = url
    } catch (error) {
      showError(error.message, connectDrive)
    }
  }

  async function syncSelected() {
    if (selectedIds.length === 0) {
      setNotice('Select at least one source before syncing.')
      return
    }

    const selectedFiles = files.filter((file) => selectedIds.includes(file.id))
    const unsyncedFiles = selectedFiles.filter((file) => !indexedSourceKeys.has(driveSourceKey(file.name)))
    const unsyncedIds = unsyncedFiles.map((file) => file.id)

    if (unsyncedIds.length === 0) {
      setNotice('All selected Drive files are already indexed.')
      return
    }

    setSyncing(true)
    setUploadProgress({ name: unsyncedFiles.length === 1 ? unsyncedFiles[0].name : `${unsyncedFiles.length} Drive documents`, stage: 'indexing', phase: 'Waiting to index', percent: 0 })
    setNotice('')
    try {
      const result = await syncDrive(unsyncedIds, { onProgress: (progress) => setUploadProgress((previous) => ({ ...previous, ...progress })) })
      setUploadProgress((previous) => ({ ...previous, stage: 'done', percent: 100 }))
      await refreshIndexedSources()
      setNotice(result.message || 'Sync completed.')
      onToast?.({ type: 'success', message: result.message || 'Sync completed.' })
    } catch (error) {
      setUploadProgress((previous) => ({ ...previous, stage: 'error', error: error.message }))
      showError(error.message, syncSelected)
    } finally {
      setSyncing(false)
    }
  }

  async function disconnect() {
    setDisconnecting(true)
    setNotice('')
    try {
      await disconnectDrive()
      setConnected(false)
      setFiles([])
      setSelectedIds([])
      setNotice('Google Drive disconnected.')
    } catch (error) {
      showError(error.message, disconnect)
    } finally {
      setDisconnecting(false)
    }
  }

  function selectAll() {
    setSelectedIds(files.map((file) => file.id))
  }

  function clearSelection() {
    setSelectedIds([])
  }

  function toggleSelection(fileId) {
    setSelectedIds((prev) => (
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    ))
  }

  function onUploadPick() {
    if (uploading) return
    fileInputRef.current?.click()
  }

  async function ingestPickedFiles(picked) {
    if (uploading) return
    const uniqueFiles = picked.filter((file) => !indexedSourceKeys.has(normalizeSourceKey(file.name)))
    if (uniqueFiles.length === 0) {
      setNotice('Selected files are already indexed.')
      return
    }

    setUploading(true)
    setUploadProgress({ name: uniqueFiles.length === 1 ? uniqueFiles[0].name : `${uniqueFiles.length} documents`, size: uniqueFiles.reduce((total, file) => total + file.size, 0), stage: 'uploading', percent: 0 })
    setNotice('')
    try {
      const result = await ingestFiles(uniqueFiles, { onProgress: (progress) => setUploadProgress((previous) => ({ ...previous, ...progress })) })
      const failures = (result.sources || []).filter((source) => source.error)
      setUploadProgress((previous) => ({ ...previous, stage: failures.length ? 'error' : 'done', percent: 100, error: failures.map((source) => `${source.display_name}: ${source.error}`).join('; ') }))
      await refreshIndexedSources()
      setNotice(result.message || `Indexed ${uniqueFiles.length} uploaded file(s).`)
      onToast?.({ type: failures.length ? 'info' : 'success', message: result.message || 'Files indexed.' })
    } catch (error) {
      setUploadProgress((previous) => ({ ...previous, stage: 'error', error: error.message }))
      showError(error.message)
    } finally {
      setUploading(false)
    }
  }

  async function onUploadChange(event) {
    const picked = Array.from(event.target.files || [])
    if (picked.length === 0) {
      return
    }

    await ingestPickedFiles(picked)
    event.target.value = ''
  }

  async function addUrl() {
    if (!urlInput.trim()) {
      setNotice('Enter a URL first.')
      return
    }

    const normalizedUrl = normalizeSourceKey(urlInput)
    if (indexedSourceKeys.has(normalizedUrl)) {
      setNotice('This URL is already indexed.')
      return
    }

    setAddingUrl(true)
    setNotice('')
    try {
      const result = await ingestUrl(urlInput.trim())
      await refreshIndexedSources()
      setNotice(result.message || 'URL indexed successfully.')
      onToast?.({ type: 'success', message: result.message || 'URL indexed successfully.' })
      setUrlInput('')
    } catch (error) {
      showError(error.message, addUrl)
    } finally {
      setAddingUrl(false)
    }
  }

  async function removeIndexedSource(item) {
    if (!item?.key) {
      return
    }

    const confirmed = window.confirm(`Unindex this source?\n\n${item.source}`)
    if (!confirmed) {
      return
    }

    setRemovingKey(item.key)
    setNotice('')
    try {
      const result = await unindexSource(item.key)
      await refreshIndexedSources()
      if (connected) {
        await refreshFiles()
      }
      setNotice(result.message || 'Source unindexed successfully.')
      onToast?.({ type: 'info', message: result.message || 'Source unindexed successfully.' })
    } catch (error) {
      showError(error.message, () => removeIndexedSource(item))
    } finally {
      setRemovingKey('')
    }
  }

  return (
    <section className="data-page">
      <header className="data-header">
        <div className="data-header-content">
          <div className="data-kicker">
            <Database size={14} className="data-kicker-icon" />
            <span>Knowledge Base & Grounding</span>
          </div>
          <h1>Knowledge Base & Sources</h1>
          <p>
            Connect cloud repositories, upload local documents, and index web URLs to ground Butterfly responses on verified private knowledge.
          </p>
          <div className="data-header-pills">
            <div className="data-header-pill">
              <FolderSync size={13} />
              <span>Google Drive Sync</span>
            </div>
            <div className="data-header-pill">
              <Upload size={13} />
              <span>Document Uploads</span>
            </div>
            <div className="data-header-pill">
              <Globe size={13} />
              <span>Web Crawling</span>
            </div>
            <div className="data-header-pill data-header-pill-shield">
              <Shield size={13} />
              <span>Private Vector Storage</span>
            </div>
            {indexedSources.length > 0 && (
              <div className="data-header-pill data-header-pill-live">
                <CircleDot size={10} className="pulse-dot" />
                <span>{indexedSources.length} Active {indexedSources.length === 1 ? 'Source' : 'Sources'}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="data-grid">
        <article className="panel connect-drive">
          <div className="connect-drive-center">
            <div className="connect-drive-icon-wrap" aria-hidden="true">
              <img src="/icons/Gdrive.png" alt="Google Drive" className="connect-drive-icon" />
            </div>

            <h3 className="connect-drive-title">Connect Google Drive</h3>
            <p className="connect-drive-subtitle">Sync folders or selected files directly into your retrieval archive.</p>

            {!connected ? (
              <button
                type="button"
                className="connect-drive-btn"
                onClick={connectDrive}
              >
                Connect
              </button>
            ) : (
              <div className="connect-drive-actions">
                <button
                  type="button"
                  className="connect-drive-btn secondary"
                  onClick={refreshFiles}
                  disabled={loading}
                >
                  {loading ? 'Refreshing...' : 'Refresh Files'}
                </button>
                <button
                  type="button"
                  className="connect-drive-btn secondary danger"
                  onClick={disconnect}
                  disabled={disconnecting}
                >
                  {disconnecting ? 'Disconnecting...' : 'Disconnect'}
                </button>
              </div>
            )}
          </div>
        </article>

        <article
          className="panel upload-panel"
          onClick={onUploadPick}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault()
            if (!uploading) void ingestPickedFiles(Array.from(event.dataTransfer.files))
          }}
        >
          <div className="upload-stack-center">
            <div className="upload-cards-stack" aria-hidden="true">
              <div className="upload-stack-card left" />
              <div className="upload-stack-card right" />
              <div className="upload-stack-card center">
                <Plus size={20} strokeWidth={2.6} color="#000000" />
              </div>
            </div>

            <h3 className="upload-title">Drop your files here</h3>
            <p className="upload-subtitle">Drag and drop documents or click to browse.</p>

            <button
              type="button"
              className="upload-choose-btn"
              onClick={(e) => {
                e.stopPropagation()
                onUploadPick()
              }}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Choose files'}
            </button>
          </div>

          <div className="upload-progress-container" onClick={(event) => event.stopPropagation()}>
            <UploadProgress upload={uploadProgress} onDismiss={() => setUploadProgress(null)} />
          </div>

          <div className="upload-card-footer">
            <span className="upload-formats-note">PDF, DOCX, TXT</span>
            <span className="upload-privacy-note">
              <CircleDot size={12} className="upload-privacy-icon" />
              <span>Stays on your device, never uploaded</span>
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            multiple
            disabled={uploading}
            onChange={onUploadChange}
            hidden
          />
        </article>

        <article className="panel url-panel">
          <div className="url-panel-top">
            <div className="url-panel-icon-wrap" aria-hidden="true">
              <Globe size={24} strokeWidth={2.2} className="url-panel-icon" />
            </div>
            <div className="url-panel-text">
              <h3 className="url-panel-title">Add Website URL</h3>
              <p className="url-panel-subtitle">Index documentation, guides, or public web pages directly into your retrieval archive.</p>
            </div>
          </div>

          <div className="url-row">
            <div className="url-input-wrap">
              <Link2 size={16} className="url-input-icon" />
              <input
                type="url"
                placeholder="https://example.com/documentation"
                value={urlInput}
                onChange={(event) => setUrlInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !addingUrl && urlInput.trim()) {
                    addUrl()
                  }
                }}
              />
            </div>
            <button
              type="button"
              className="url-add-btn"
              onClick={addUrl}
              disabled={addingUrl}
            >
              {addingUrl ? (
                <>
                  <RefreshCw size={14} className="spin" />
                  <span>Adding...</span>
                </>
              ) : (
                'Add URL'
              )}
            </button>
          </div>

          <div className="url-card-footer">
            <div className="chip-row">
              <span className="url-chip"><Link2 size={12} /> JavaScript Rendering</span>
              <span className="url-chip"><Link2 size={12} /> Recursive Crawling</span>
            </div>
            <div className="upload-privacy-note">
              <CircleDot size={12} className="upload-privacy-icon" />
              <span>Direct web extraction, auto-chunked</span>
            </div>
          </div>
        </article>
      </div>

      <section className="indexed-section">
        <div className="indexed-sources-box">
          <div className="indexed-box-header">
            <div className="indexed-box-title-group">
              <div className="indexed-box-icon-wrap" aria-hidden="true">
                <Database size={20} strokeWidth={2.2} className="indexed-box-icon" />
              </div>
              <div>
                <h2 className="indexed-box-title">Already Indexed</h2>
                <p className="indexed-box-subtitle">Manage sources currently stored in your vector database.</p>
              </div>
            </div>
            {indexedSources.length > 0 && (
              <span className="indexed-count-badge">
                <CircleDot size={10} className="indexed-count-dot" />
                {indexedSources.length} {indexedSources.length === 1 ? 'source' : 'sources'}
              </span>
            )}
          </div>

          {indexedSources.length === 0 ? (
            <div className="indexed-empty-state">
              <p>No sources indexed yet. Upload documents or add a website URL above to get started.</p>
            </div>
          ) : (
            <ul className="indexed-sources-list">
              {indexedSources.map((item) => (
                <li key={item.key}>
                  <div className="indexed-item-main">
                    <span className="indexed-type">{item.type}</span>
                    <span className="indexed-name">{item.source}</span>
                  </div>
                  <button
                    type="button"
                    className="indexed-remove"
                    onClick={() => removeIndexedSource(item)}
                    disabled={removingKey === item.key}
                  >
                    {removingKey === item.key ? 'Unindexing...' : 'Unindex'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="sources-section">
        <div className="sources-box">
          <div className="sources-box-header">
            <div className="sources-box-title-group">
              <div className="sources-box-icon-wrap" aria-hidden="true">
                <FolderSync size={20} strokeWidth={2.2} className="sources-box-icon" />
              </div>
              <div>
                <h2 className="sources-box-title">Active Sources</h2>
                <p className="sources-box-subtitle">Real-time status of your knowledge base inventory.</p>
              </div>
            </div>

            <div className="sources-actions">
              <button
                type="button"
                className="source-action-btn outline"
                onClick={refreshFiles}
                disabled={loading || !connected}
              >
                <RefreshCw size={13} className={loading ? 'spin' : ''} />
                <span>Refresh All</span>
              </button>
              <button
                type="button"
                className="source-action-btn outline"
                onClick={selectAll}
                disabled={!connected || files.length === 0}
              >
                Select All
              </button>
              <button
                type="button"
                className="source-action-btn outline"
                onClick={clearSelection}
                disabled={!connected || selectedIds.length === 0}
              >
                Clear
              </button>
              <button
                type="button"
                className="source-action-btn primary"
                onClick={syncSelected}
                disabled={!connected || syncing || selectedIds.length === 0}
              >
                {syncing ? (
                  <>
                    <RefreshCw size={13} className="spin" />
                    <span>Syncing...</span>
                  </>
                ) : (
                  `Sync Selected (${selectedIds.length})`
                )}
              </button>
            </div>
          </div>

          {!connected && (
            <div className="sources-empty-state">
              <p>Connect Google Drive to load and synchronize your files.</p>
            </div>
          )}
          {notice && <p className="notice">{notice}</p>}
          {connected && loading && (
            <div className="sources-empty-state">
              <p>Loading source list from Google Drive...</p>
            </div>
          )}
          {connected && !loading && files.length === 0 && (
            <div className="sources-empty-state">
              <p>No supported files found in Drive.</p>
            </div>
          )}

          {connected && !loading && files.length > 0 && (
            <ul className="source-list">
              {files.map((file) => {
                const selected = selectedIds.includes(file.id)
                const indexed = indexedSourceKeys.has(driveSourceKey(file.name))

                return (
                  <li key={file.id} className="source-row" onClick={() => toggleSelection(file.id)}>
                    <div className="source-main">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleSelection(file.id)}
                        onClick={(event) => event.stopPropagation()}
                      />
                      <div className="source-icon">
                        {file.mimeType === 'application/pdf' ? <FileText size={18} /> : <Database size={18} />}
                      </div>
                      <div className="source-info">
                        <strong>{file.name}</strong>
                        <small>{file.mimeType}</small>
                      </div>
                    </div>
                    <div className={`status ${indexed ? 'ok' : 'pending'}`}>
                      {indexed ? 'Indexed' : 'Pending'}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>

    </section>
  )
}

function isSimpleGreeting(value) {
  const normalized = String(value || '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return /^(hi|hello|hey|hiya|howdy|good morning|good afternoon|good evening|hi there|hello there|hey there)$/.test(normalized)
}

function repairDisplayMojibake(value) {
  return String(value || '')
    .replaceAll('\u00e2\u0082\u00b9', '₹')
    .replaceAll('\u00e2\u201a\u00b9', '₹')
    .replaceAll('\u00c2₹', '₹')
    .replaceAll('\u00e2\u0080\u0093', '–')
    .replaceAll('\u00e2\u20ac\u201c', '–')
    .replaceAll('\u00e2\u0080\u0094', '—')
    .replaceAll('\u00e2\u20ac\u201d', '—')
    .replaceAll('\u00e2\u0080\u00a6', '…')
    .replaceAll('\u00e2\u20ac\u00a6', '…')
    .replaceAll('\u00e2\u0080\u00a2', '•')
    .replaceAll('\u00e2\u20ac\u00a2', '•')
    .replaceAll('\u00e2\u0080\u0099', "'")
    .replaceAll('\u00e2\u20ac\u2122', "'")
    .replaceAll('\u00e2\u0080\u009c', '“')
    .replaceAll('\u00e2\u0080\u009d', '”')
}

function repairSourceMetadata(source) {
  if (!source || typeof source !== 'object') return source
  return {
    ...source,
    source: repairDisplayMojibake(source.source),
    title: repairDisplayMojibake(source.title),
    preview: repairDisplayMojibake(source.preview),
    text: repairDisplayMojibake(source.text),
  }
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

export function ChatPage({ user, onUserChange, onToast }) {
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
    const citationRegex = /\[(\d+)\]/g
    const nodes = []
    let lastIndex = 0
    let match
    let counter = 0

    while ((match = citationRegex.exec(value)) !== null) {
      const before = value.slice(lastIndex, match.index)
      if (before) {
        nodes.push(...renderBoldText(before, `${keyPrefix}-b-${counter}`))
      }

      const citationIndex = Number(match[1])
      const hasSource = Array.isArray(message?.sources)
        && message.sources.some((source) => Number(source.index) === citationIndex)

      if (hasSource) {
        nodes.push(
          <button
            key={`${keyPrefix}-c-${counter}`}
            className="citation-ref"
            onMouseEnter={() => setHoveredCitation({ messageId: message.id, sourceIndex: citationIndex })}
            onMouseLeave={() => setHoveredCitation(null)}
            onFocus={() => setHoveredCitation({ messageId: message.id, sourceIndex: citationIndex })}
            onBlur={() => setHoveredCitation(null)}
            type="button"
          >
            [{citationIndex}]
          </button>,
        )
      } else {
        nodes.push(<span key={`${keyPrefix}-c-${counter}`}>{match[0]}</span>)
      }

      lastIndex = match.index + match[0].length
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
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!loading && input.trim()) {
        sendMessage(e)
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
  const [settingsModalOpen, setSettingsModalOpen] = useState(false)
  const [settingsModalTab, setSettingsModalTab] = useState('general')
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false)
  const recordSuccessfulAnswer = useFeedbackInvitation(user?.id || user?.email, {
    open: feedbackModalOpen,
    blocked: loading || settingsModalOpen,
    onOpen: () => setFeedbackModalOpen(true),
  })
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [compactSidebarOpen, setCompactSidebarOpen] = useState(false)

  const openSettingsModal = (tab = 'general') => {
    setFeedbackModalOpen(false)
    setSettingsModalTab(tab)
    setSettingsModalOpen(true)
  }
  const openChatGPTModal = openSettingsModal
  const chatgptModalOpen = settingsModalOpen
  const setChatgptModalOpen = setSettingsModalOpen

  useEffect(() => {
    function handleKeyDown(e) {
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
  const [hoveredSourceMessage, setHoveredSourceMessage] = useState(null)
  const [indexedSources, setIndexedSources] = useState([])
  const [sourcesLoading, setSourcesLoading] = useState(false)
  const [sourcesUnindexing, setSourcesUnindexing] = useState(false)
  const sourcesBusy = sourcesLoading || sourcesUnindexing
  const [sourceMenuOpen, setSourceMenuOpen] = useState(false)
  const [sourceModalOpen, setSourceModalOpen] = useState(false)
  const [moreUploadsOpen, setMoreUploadsOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [threadMenu, setThreadMenu] = useState(null)
  const [renameDialog, setRenameDialog] = useState(null)
  const [deleteDialog, setDeleteDialog] = useState(null)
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
  const threadMenuRef = useRef(null)
  const renameInputRef = useRef(null)
  const [showScrollBottom, setShowScrollBottom] = useState(false)

  const handleChatScroll = () => {
    const el = chatScrollRef.current
    if (!el) return
    const isOverflowing = el.scrollHeight > el.clientHeight + 80
    const isScrolledUp = el.scrollHeight - el.scrollTop - el.clientHeight > 100
    setShowScrollBottom(isOverflowing && isScrolledUp)
  }

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const appView = location.pathname.endsWith('/data')
    ? 'data'
    : location.pathname.endsWith('/apps')
      ? 'apps'
      : location.pathname.endsWith('/plugins')
        ? 'plugins'
        : 'chat'

  const requestedThreadId = useMemo(
    () => new URLSearchParams(location.search).get('thread'),
    [location.search],
  )

  const sortedThreads = useMemo(
    () => [...threads].sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0)),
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
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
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
      if (sourceDropdownRef.current && !sourceDropdownRef.current.contains(event.target)) {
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
    setError('')
    setInput('')
    setSourceMenuOpen(false)
    setSourceModalOpen(false)
    setCompactSidebarOpen(false)
    navigate('/chat')
  }

  function openThread(threadId) {
    if (!threadId) return
    setActiveThreadId(threadId)
    setError('')
    setCompactSidebarOpen(false)
    navigate(`/chat?thread=${encodeURIComponent(threadId)}`)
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

  function openThreadMenu(event, thread) {
    event.stopPropagation()
    if (threadMenu?.id === thread.id) {
      setThreadMenu(null)
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    const menuHeight = 136
    const top = rect.bottom + menuHeight + 8 > window.innerHeight
      ? Math.max(8, rect.top - menuHeight - 4)
      : rect.bottom + 4
    setThreadMenu({
      id: thread.id,
      title: thread.title || 'New Chat',
      top,
      left: Math.max(8, rect.right - 156),
    })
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

  return (
    <section className={`chat-page ${sidebarCollapsed ? 'collapsed' : ''}`}>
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
        title="Open sidebar"
      >
        <HugeiconsIcon icon={LayoutAlignRightIcon} size={20} />
      </button>

      {compactSidebarOpen && (
        <button
          className="compact-sidebar-backdrop"
          type="button"
          onClick={() => setCompactSidebarOpen(false)}
          aria-label="Close sidebar"
          tabIndex={-1}
        />
      )}

      {sidebarCollapsed && (
        <aside
          className="chat-collapsed-rail"
          onClick={(e) => {
            if (e.target === e.currentTarget || e.target.classList.contains('rail-spacer')) {
              setSidebarCollapsed(false)
            }
          }}
        >
          <button
            className="rail-logo"
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            aria-label="Open sidebar"
            title="Open sidebar"
          >
            <img src="/butterflylogo.png" alt="Butterfly logo" className="rail-logo-img" />
            <HugeiconsIcon icon={LayoutAlignRightIcon} size={18} className="rail-open-icon" />
          </button>

          <button
            className={`rail-icon-btn ${appView === 'chat' && !activeThreadId ? 'active' : ''}`}
            type="button"
            onClick={startNewChat}
            aria-label={t('newChat') || 'New chat'}
            title={t('newChat') || 'New chat'}
          >
            <SquarePen size={17} />
          </button>

          <button
            className="rail-icon-btn"
            type="button"
            onClick={() => onToast('Search chats')}
            aria-label="Search chats"
            title="Search chats"
          >
            <Search size={17} />
          </button>

          <button
            className={`rail-icon-btn ${appView === 'data' ? 'active' : ''}`}
            type="button"
            onClick={() => navigate('/chat/data')}
            aria-label="Data Center"
            title="Data Center"
          >
            <Database size={17} />
          </button>

          <button
            className={`rail-icon-btn ${appView === 'apps' ? 'active' : ''}`}
            type="button"
            onClick={() => navigate('/chat/apps')}
            aria-label={t('connectApps') || 'Connect Apps'}
            title={t('connectApps') || 'Connect Apps'}
          >
            <Cloud size={17} />
          </button>

          <button
            className={`rail-icon-btn ${appView === 'plugins' ? 'active' : ''}`}
            type="button"
            onClick={() => navigate('/chat/plugins')}
            aria-label={t('plugins') || 'Plugins'}
            title={t('plugins') || 'Plugins'}
          >
            <Blocks size={17} />
          </button>

          <div
            className="rail-spacer"
            onClick={() => setSidebarCollapsed(false)}
            title="Click to open sidebar"
          />

          <div className="rail-profile-wrap">
            {profileMenuOpen && (
              <div className="profile-dropup rail-profile-dropup">
                <p>{user?.email || 'Signed in'}</p>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('general'); }}><Settings size={15} /> {t('settings')} <span>⇧⌘,</span></button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('help'); }}><CircleHelp size={15} /> {t('helpFaq')}</button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('about'); }}><Info size={15} /> {t('learnMore')} <ChevronRight size={14} /></button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); setSettingsModalOpen(false); setFeedbackModalOpen(true); }}><MessageSquareHeart size={15} /> {t('giveFeedback')}</button>
                <hr />
                <button type="button" onClick={handleLogout}><LogOut size={15} /> {t('logOut')}</button>
                <div className="profile-product-version" aria-label="Butterfly version 1.0">
                  <span>Butterfly</span>
                  <strong>v1.0</strong>
                </div>
              </div>
            )}
            <button
              className="rail-profile-btn"
              type="button"
              onClick={() => setProfileMenuOpen((open) => !open)}
              aria-label="Account menu"
              title={displayName}
              aria-expanded={profileMenuOpen}
            >
              <UserAvatar user={user} displayName={displayName} />
            </button>
          </div>
        </aside>
      )}

      {!sidebarCollapsed && (
        <aside id="chat-navigation-sidebar" className={`chat-sidebar ${compactSidebarOpen ? 'compact-open' : ''}`}>
          <div className="chat-sidebar-header">
            <Link to="/chat" className="chat-sidebar-brand" onClick={() => setCompactSidebarOpen(false)}>
              <img src="/butterflylogo.png" alt="Butterfly logo" className="chat-sidebar-brand-logo" />
              <span>Butterfly</span>
            </Link>
            <div className="chat-sidebar-header-actions">
              <button
                className="sidebar-action-icon-btn"
                type="button"
                onClick={() => onToast('Search chats')}
                aria-label="Search chats"
                title="Search chats"
              >
                <Search size={18} />
              </button>
              <button
                className="sidebar-toggle-btn"
                type="button"
                onClick={collapseOrCloseSidebar}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <HugeiconsIcon icon={LayoutAlignLeftIcon} size={18} />
              </button>
            </div>
          </div>

          <button
            className={`new-chat-pill ${appView === 'chat' && !activeThreadId ? 'active' : ''}`}
            onClick={startNewChat}
          >
            <SquarePen size={18} />
            <span>{t('newChat') || 'New chat'}</span>
          </button>

          <div className="sidebar-nav-group">
            <button className={`history-btn ${appView === 'data' ? 'active' : ''}`} onClick={() => navigateFromSidebar('/chat/data')}>
              <Database size={18} /> <span>Data Center</span>
            </button>
            <button className={`history-btn ${appView === 'apps' ? 'active' : ''}`} onClick={() => navigateFromSidebar('/chat/apps')}>
              <Cloud size={18} /> <span>{t('connectApps') || 'Connect Apps'}</span>
            </button>
            <button className={`history-btn ${appView === 'plugins' ? 'active' : ''}`} onClick={() => navigateFromSidebar('/chat/plugins')}>
              <Blocks size={18} /> <span>{t('plugins') || 'Plugins'}</span>
            </button>
          </div>

          <div className="sidebar-threads-scroll">
            {pinnedThreads.length > 0 && (
              <div className="sidebar-pinned-section">
                <button
                  type="button"
                  className="chat-sidebar-section-title pinned-section-header"
                  onClick={() => setPinnedCollapsed((prev) => !prev)}
                  aria-expanded={!pinnedCollapsed}
                >
                  <span>{t('pinnedChats') || 'Pinned'}</span>
                  <ChevronDown size={14} className={`pinned-header-chevron ${pinnedCollapsed ? 'is-collapsed' : ''}`} />
                </button>
                {!pinnedCollapsed && (
                  <div className="sidebar-pinned-list">
                    {pinnedThreads.map((thread) => (
                      <div key={`pinned-${thread.id}`} className={`history-item ${thread.id === activeThread?.id ? 'active' : ''} is-pinned`}>
                        <button
                          className={`history-btn ${thread.id === activeThread?.id ? 'active' : ''}`}
                          onClick={() => openThread(thread.id)}
                          title={thread.title || 'New Chat'}
                        >
                          <span className="history-title-text">{thread.title || 'New Chat'}</span>
                        </button>
                        <button
                          type="button"
                          className="history-pin-btn"
                          title="Unpin"
                          aria-label={`Unpin ${thread.title || 'chat'}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            togglePinThread(thread.id)
                          }}
                        >
                          <Pin size={14} fill="currentColor" />
                        </button>
                        <button
                          className="history-options-btn"
                          aria-label={`Chat options for ${thread.title || 'New Chat'}`}
                          aria-haspopup="menu"
                          aria-expanded={threadMenu?.id === thread.id}
                          onClick={(event) => openThreadMenu(event, thread)}
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="chat-sidebar-section-title all-chats-section-title">
              <span>{t('yourChats') || 'All'}</span>
              <button
                type="button"
                className="sidebar-filter-btn"
                title="Filter chats"
                aria-label="Filter chats"
                onClick={() => onToast?.('Filter chats')}
              >
                <Filter size={14} />
              </button>
            </div>

            {unpinnedThreads.map((thread) => (
              <div key={thread.id} className={`history-item ${thread.id === activeThread?.id ? 'active' : ''}`}>
                <button
                  className={`history-btn ${thread.id === activeThread?.id ? 'active' : ''}`}
                  onClick={() => openThread(thread.id)}
                  title={thread.title || 'New Chat'}
                >
                  <span className="history-title-text">{thread.title || 'New Chat'}</span>
                </button>
                <button
                  className="history-options-btn"
                  aria-label={`Chat options for ${thread.title || 'New Chat'}`}
                  aria-haspopup="menu"
                  aria-expanded={threadMenu?.id === thread.id}
                  onClick={(event) => openThreadMenu(event, thread)}
                >
                  <MoreHorizontal size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="chat-sidebar-footer">
            {profileMenuOpen && (
              <div className="profile-dropup">
                <p>{user?.email || 'Signed in'}</p>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('general'); }}><Settings size={15} /> {t('settings')} <span>⇧⌘,</span></button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('help'); }}><CircleHelp size={15} /> {t('helpFaq')}</button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('about'); }}><Info size={15} /> {t('learnMore')} <ChevronRight size={14} /></button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); setSettingsModalOpen(false); setFeedbackModalOpen(true); }}><MessageSquareHeart size={15} /> {t('giveFeedback')}</button>
                <hr />
                <button type="button" onClick={handleLogout}><LogOut size={15} /> {t('logOut')}</button>
                <div className="profile-product-version" aria-label="Butterfly version 1.0">
                  <span>Butterfly</span>
                  <strong>v1.0</strong>
                </div>
              </div>
            )}
            <div className="sidebar-user-row">
              <button
                className="user-pill-btn"
                type="button"
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-expanded={profileMenuOpen}
                title="Account menu"
              >
                <div className="user-avatar-badge">
                  <UserAvatar user={user} displayName={displayName} />
                </div>
                <div className="user-info-text">
                  <span className="user-display-name">{user?.name || displayName}</span>
                  <span className="user-plan-badge">Free</span>
                </div>
              </button>
              <button
                className="sidebar-settings-gear-btn"
                type="button"
                onClick={() => openSettingsModal('general')}
                aria-label={t('settings') || 'Settings'}
                title={t('settings') || 'Settings'}
              >
                <Settings size={18} />
              </button>
            </div>
          </div>
        </aside>
      )}

      {threadMenu && (
        <div
          ref={threadMenuRef}
          className="thread-options-menu"
          role="menu"
          aria-label={`Options for ${threadMenu.title}`}
          style={{ top: threadMenu.top, left: threadMenu.left }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              togglePinThread(threadMenu.id)
              setThreadMenu(null)
            }}
          >
            {pinnedThreadIds.has(threadMenu.id) ? (
              <>
                <PinOff size={16} /> Unpin
              </>
            ) : (
              <>
                <Pin size={16} /> Pin
              </>
            )}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setRenameDialog({ id: threadMenu.id, title: threadMenu.title })
              setThreadMenu(null)
            }}
          >
            <Pencil size={16} /> Rename
          </button>
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => {
              setDeleteDialog({ id: threadMenu.id, title: threadMenu.title })
              setThreadMenu(null)
            }}
          >
            <Trash2 size={16} /> Delete
          </button>
        </div>
      )}

      {renameDialog && (
        <div className="thread-dialog-backdrop" role="presentation" onMouseDown={() => !threadActionPending && setRenameDialog(null)}>
          <form className="thread-dialog" role="dialog" aria-modal="true" aria-labelledby="rename-chat-title" onSubmit={submitThreadRename} onMouseDown={(event) => event.stopPropagation()}>
            <button className="thread-dialog-close" type="button" aria-label="Close rename dialog" disabled={threadActionPending} onClick={() => setRenameDialog(null)}><X size={19} /></button>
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
            <button className="thread-dialog-close" type="button" aria-label="Close delete dialog" disabled={threadActionPending} onClick={() => setDeleteDialog(null)}><X size={19} /></button>
            <h2 id="delete-chat-title">Delete chat?</h2>
            <p>This will permanently delete <strong>{deleteDialog.title}</strong>. This can’t be undone.</p>
            <div className="thread-dialog-actions">
              <button type="button" className="secondary" disabled={threadActionPending} onClick={() => setDeleteDialog(null)}>Cancel</button>
              <button type="button" className="danger" disabled={threadActionPending} onClick={() => void confirmThreadDelete()}>{threadActionPending ? 'Deleting…' : 'Delete chat'}</button>
            </div>
          </div>
        </div>
      )}

      <section className={`chat-canvas ${appView !== 'chat' ? 'utility-view' : ''} ${appView === 'chat' && messages.length === 0 ? 'is-empty' : ''}`}>

        {appView === 'data' && (
          <div className="embedded-data-center">
            <DataPage onToast={onToast} />
          </div>
        )}

        {appView === 'apps' && (
          <div className="connect-apps-view">
            <span className="view-kicker">Connect Apps</span>
            <h1>Bring more context into Butterfly.</h1>
            <p>Google Drive is available now. Slack, Notion, GitHub, and Gmail connectors can be added here as the product grows.</p>
            <button className="btn-primary-solid" type="button" onClick={() => navigate('/chat/data')}>
              Open Data Center
            </button>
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
                            <span className="user-message-time">{message.ts}</span>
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
                      {!message.activity && Array.isArray(message.sources) && message.sources.length > 0 && (
                        <div className="message-sources">
                          <div
                            className="source-trigger-wrap"
                            onMouseEnter={() => setHoveredSourceMessage(message.id)}
                            onMouseLeave={() => setHoveredSourceMessage(null)}
                          >
                            <button
                              type="button"
                              className={`source-trigger ${expandedSourceMessages.has(message.id) ? 'open' : ''}`}
                              onClick={() => toggleMessageSources(message.id)}
                              aria-expanded={expandedSourceMessages.has(message.id)}
                            >
                              <Database size={14} aria-hidden="true" />
                              <span>Used {message.sources.length} {message.sources.length === 1 ? 'source' : 'sources'}</span>
                              <ChevronDown size={14} className="source-trigger-chevron" aria-hidden="true" />
                            </button>

                            {hoveredSourceMessage === message.id && !expandedSourceMessages.has(message.id) && (
                              <div className="source-hover-preview">
                                {message.sources.slice(0, 3).map((source, sourceIndex) => {
                                  const index = Number(source.index || sourceIndex + 1)
                                  const fullText = String(source.text || '')
                                  const previewText = String(source.preview || fullText.slice(0, 120))
                                  return (
                                    <p key={`${message.id}-preview-${index}`}>
                                      <strong>[{index}]</strong> {previewText}
                                    </p>
                                  )
                                })}
                              </div>
                            )}
                          </div>

                          {expandedSourceMessages.has(message.id) && (
                            <div className="source-cards">
                              {message.sources.map((source, sourceIndex) => {
                                const index = Number(source.index || sourceIndex + 1)
                                const highlighted = hoveredCitation?.messageId === message.id
                                  && Number(hoveredCitation.sourceIndex) === index
                                const fullText = String(source.text || '')

                                return (
                                  <article key={`${message.id}-${index}`} className={`source-card ${highlighted ? 'highlighted' : ''}`}>
                                    <header>
                                      <span className="source-index">[{index}]</span>
                                      {source.link ? (
                                        <a href={source.link} target="_blank" rel="noreferrer">{source.title || source.source}</a>
                                      ) : (
                                        <strong>{source.title || source.source}</strong>
                                      )}
                                    </header>
                                    <p>{fullText}</p>
                                    <div className="source-meta-row">
                                      <small>Relevance: {Number(source.score || 0).toFixed(3)}</small>
                                    </div>
                                  </article>
                                )
                              })}
                            </div>
                          )}
                        </div>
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
                <button
                  type="button"
                  className="scroll-to-bottom-btn"
                  onClick={scrollToBottom}
                  aria-label="Scroll to bottom"
                  title="Scroll to bottom"
                >
                  <ArrowDown size={15} strokeWidth={2.2} />
                </button>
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
                  <button
                    type="button"
                    className={`prompt-tool-btn ${sourceModalOpen ? 'active' : ''}`}
                    aria-label={sourceModalOpen ? 'Close add source' : 'Add source'}
                    onClick={() => {
                      setSourceModalOpen((prev) => !prev)
                      setMoreUploadsOpen(false)
                    }}
                    title={sourceModalOpen ? 'Close' : 'Add documents or links'}
                  >
                    {sourceModalOpen ? <X size={20} /> : <Plus size={20} />}
                  </button>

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
                    <button
                      type="button"
                      className="chat-expand-btn"
                      aria-label={isExpanded ? 'Collapse prompt' : 'Expand prompt'}
                      title={isExpanded ? 'Collapse' : 'Expand'}
                      onClick={() => setIsExpanded((prev) => !prev)}
                    >
                      {isExpanded ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                    </button>
                  )}
                </div>
                <div className="chat-input-right-tools">
                  <div className="source-dropdown" ref={sourceDropdownRef}>
                    <button
                      type="button"
                      className="source-dropdown-btn"
                      onClick={() => {
                        setSourceMenuOpen((prev) => !prev)
                        if (!sourceMenuOpen) void refreshIndexedSources()
                      }}
                      title="Sources selector"
                      aria-expanded={sourceMenuOpen}
                    >
                      <span>
                        {selectedSourceKeys.size > 0
                          ? `${selectedSourceKeys.size} Sources`
                          : (t('sources') || 'Sources')}
                      </span>
                      <ChevronDown size={14} className={`source-chevron ${sourceMenuOpen ? 'open' : ''}`} />
                    </button>
                    {sourceMenuOpen && (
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
                            <button
                              type="button"
                              className="source-gemini-refresh-btn"
                              onClick={refreshIndexedSources}
                              disabled={sourcesBusy}
                              title={sourcesUnindexing ? 'Unindexing sources…' : 'Refresh sources'}
                              aria-label={sourcesUnindexing ? 'Unindexing sources' : 'Refresh sources'}
                            >
                              <RefreshCw size={12} className={sourcesBusy ? 'spin' : ''} />
                            </button>
                          </div>
                        </div>

                        <div className="source-gemini-divider" />

                        <div className="source-gemini-list">
                          {/* "All sources" Option (matches "Auto / Adapts to your needs") */}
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

                        {/* Data Center Nav (matches "Thinking level ▸") */}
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

                  <button
                    type="button"
                    className={`chat-mic-btn ${isListening ? 'listening' : ''}`}
                    onClick={toggleVoiceInput}
                    title={isListening ? 'Stop listening' : 'Voice input'}
                    aria-label={isListening ? 'Stop listening' : 'Voice input'}
                  >
                    <Mic size={20} />
                  </button>

                  {(input.trim() || loading) && (
                    <button
                      type={loading ? 'button' : 'submit'}
                      className={`send-btn ${loading ? 'is-stop' : ''}`}
                      disabled={!loading && !input.trim()}
                      onClick={loading ? () => abortRef.current?.abort() : undefined}
                      title={loading ? 'Stop response' : 'Send message'}
                      aria-label={loading ? 'Stop response' : 'Send message'}
                    >
                      {loading ? <span className="stop-square" /> : <ArrowUp size={18} strokeWidth={2.4} />}
                    </button>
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
        accept=".pdf,.docx,.txt"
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
    </section>
  )
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    let firstFrame = 0
    let secondFrame = 0

    if (hash) {
      firstFrame = window.requestAnimationFrame(() => {
        secondFrame = window.requestAnimationFrame(() => {
          const target = document.getElementById(decodeURIComponent(hash.slice(1)))
          target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
      })
    } else {
      window.scrollTo(0, 0)
    }

    return () => {
      window.cancelAnimationFrame(firstFrame)
      window.cancelAnimationFrame(secondFrame)
    }
  }, [pathname, hash])

  return null
}

function LenisScrollController() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname.startsWith('/chat')) {
      return undefined
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      allowNestedScroll: true,
    })

    let frame = 0
    function raf(time) {
      lenis.raf(time)
      frame = window.requestAnimationFrame(raf)
    }

    frame = window.requestAnimationFrame(raf)
    return () => {
      window.cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [pathname])

  return null
}

function HandleOAuthRedirect() {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('drive') === 'connected') {
      navigate('/chat/data?connected=1', { replace: true })
    }
  }, [location.search, navigate])

  return null
}

function ProtectedRoute({ user, checkingAuth, children }) {
  const location = useLocation()
  if (checkingAuth) {
    return (
      <div className="auth-loading">
        <span>Loading Butterfly...</span>
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return children
}

export default function App() {
  const [toasts, setToasts] = useState([])
  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark')
    root.style.colorScheme = 'light'
  }, [])

  useEffect(() => {
    let ignore = false
    async function loadUser() {
      try {
        const result = await getCurrentUser()
        if (!ignore) {
          setUser(result.authenticated ? result.user : null)
        }
      } catch {
        if (!ignore) {
          setUser(null)
        }
      } finally {
        if (!ignore) {
          setCheckingAuth(false)
        }
      }
    }
    void loadUser()
    return () => {
      ignore = true
    }
  }, [])

  const pushToast = useCallback((toast) => {
    if (!toast?.message) {
      return
    }
    const id = window.crypto?.randomUUID?.() || `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const payload = {
      id,
      type: toast.type || 'info',
      message: toast.message,
      actionLabel: toast.actionLabel || null,
      onAction: toast.onAction || null,
      ttl: Number(toast.ttl ?? 4200),
    }
    setToasts((prev) => [...prev, payload])
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    if (toasts.length === 0) {
      return undefined
    }

    const timers = toasts.map((toast) => window.setTimeout(() => dismissToast(toast.id), toast.ttl))
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [toasts, dismissToast])

  return (
    <BrowserRouter>
      <LenisScrollController />
      <ScrollToTop />
      <HandleOAuthRedirect />
      <AppShell
        toasts={toasts}
        onDismissToast={dismissToast}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/login"
            element={user ? <Navigate to="/chat" replace /> : <AuthPage onUserChange={setUser} onToast={pushToast} />}
          />
          <Route path="/privacy" element={<LegalPage kind="privacy" />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/terms" element={<LegalPage kind="terms" />} />
          <Route path="/cookies" element={<LegalPage kind="cookies" />} />
          <Route path="/data" element={<Navigate to="/chat/data" replace />} />
          <Route path="/plugins" element={<Navigate to="/chat/plugins" replace />} />
          <Route
            path="/chat/*"
            element={(
              <ProtectedRoute user={user} checkingAuth={checkingAuth}>
                <ChatErrorBoundary onRecover={() => window.location.assign('/chat')}>
                  <ChatPage user={user} onUserChange={setUser} onToast={pushToast} />
                </ChatErrorBoundary>
              </ProtectedRoute>
            )}
          />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}
