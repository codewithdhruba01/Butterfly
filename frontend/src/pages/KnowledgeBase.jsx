import React, { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Check,
  CircleDot,
  Cloud,
  Database,
  FileText,
  FolderSync,
  Globe,
  Link2,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import UploadProgress from '../components/UploadProgress.jsx'
import GoogleDrive from '../components/icons/GoogleDrive.jsx'
import { repairSourceMetadata } from '../lib/sourceMetadata.js'
import '../styles/knowledgebase.css'
import {
  disconnectDrive,
  getActiveIngestionJobs,
  getAuthStatus,
  getAuthUrl,
  getDriveFiles,
  getIndexedSources,
  ingestFiles,
  ingestUrl,
  syncDrive,
  unindexSource,
  watchIngestionJob,
} from '../api.js'

export default function KnowledgeBase({ onToast }) {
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
  const [pendingUnindexItem, setPendingUnindexItem] = useState(null)
  const [unindexProgress, setUnindexProgress] = useState(null)
  const [notice, setNotice] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const fileInputRef = useRef(null)
  const unindexDialogRef = useRef(null)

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
    if (uploadProgress?.stage !== 'done') return undefined
    const timer = window.setTimeout(() => {
      setUploadProgress((current) => (current?.stage === 'done' ? null : current))
    }, 1800)
    return () => window.clearTimeout(timer)
  }, [uploadProgress?.stage])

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
    } catch (error) {
      console.error('Failed to load indexed sources:', error)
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

  useEffect(() => {
    const dialog = unindexDialogRef.current
    if (!dialog) return undefined

    if (pendingUnindexItem) {
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal()
        } else {
          dialog.setAttribute('open', '')
        }
      }
    } else if (dialog.open || dialog.hasAttribute('open')) {
      if (typeof dialog.close === 'function') {
        dialog.close()
      } else {
        dialog.removeAttribute('open')
      }
    }

    const handleCancel = (event) => {
      if (unindexProgress?.stage === 'removing') {
        event.preventDefault()
      }
    }

    const handleClose = () => {
      dialog.returnValue = ''
      setPendingUnindexItem(null)
      setUnindexProgress(null)
    }

    dialog.addEventListener('cancel', handleCancel)
    dialog.addEventListener('close', handleClose)

    let removeLightDismiss = () => {}
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false
      const isOutside = (event) => {
        const rect = dialog.getBoundingClientRect()
        return (
          event.clientX < rect.left
          || event.clientX > rect.right
          || event.clientY < rect.top
          || event.clientY > rect.bottom
        )
      }
      const onPointerDown = (event) => { pressedOutside = isOutside(event) }
      const onPointerUp = (event) => {
        if (unindexProgress?.stage === 'removing') return
        if (pressedOutside && isOutside(event)) {
          if (typeof dialog.close === 'function') dialog.close()
          else handleClose()
        }
      }
      dialog.addEventListener('pointerdown', onPointerDown)
      dialog.addEventListener('pointerup', onPointerUp)
      removeLightDismiss = () => {
        dialog.removeEventListener('pointerdown', onPointerDown)
        dialog.removeEventListener('pointerup', onPointerUp)
      }
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel)
      dialog.removeEventListener('close', handleClose)
      removeLightDismiss()
    }
  }, [pendingUnindexItem, unindexProgress?.stage])

  function requestUnindex(item) {
    if (!item?.key || removingKey) {
      return
    }
    setUnindexProgress(null)
    setPendingUnindexItem(item)
  }

  function closeUnindexDialog() {
    if (unindexProgress?.stage === 'removing') {
      return
    }
    setPendingUnindexItem(null)
    setUnindexProgress(null)
  }

  async function confirmUnindex(item) {
    if (!item?.key || unindexProgress?.stage === 'removing') {
      return
    }

    setRemovingKey(item.key)
    setUnindexProgress({
      key: item.key,
      name: item.source,
      type: item.type,
      stage: 'removing',
      error: '',
      item,
    })
    setNotice('')
    try {
      const result = await unindexSource(item.key)
      setUnindexProgress({
        key: item.key,
        name: item.source,
        type: item.type,
        stage: 'done',
        error: '',
        item,
      })
      await refreshIndexedSources()
      if (connected) {
        await refreshFiles()
      }
      setNotice(result.message || 'Source unindexed successfully.')
      onToast?.({ type: 'info', message: result.message || 'Source unindexed successfully.' })
    } catch (error) {
      setUnindexProgress({
        key: item.key,
        name: item.source,
        type: item.type,
        stage: 'error',
        error: error.message || 'Failed to unindex source.',
        item,
      })
      showError(error.message, () => confirmUnindex(item))
    } finally {
      setRemovingKey('')
    }
  }

  return (
    <section className="data-page">
      <header className="data-header">
        <div className="data-header-content">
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
              <GoogleDrive className="connect-drive-icon" width={56} height={56} aria-hidden="true" />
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
            <span className="upload-formats-note">PDF, DOCX, PPT, PPTX, TXT, PNG, JPG, WEBP</span>
            <span className="upload-privacy-note">
              <CircleDot size={12} className="upload-privacy-icon" />
              <span>Stays on your device, never uploaded</span>
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.webp"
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
                    onClick={() => requestUnindex(item)}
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
                <GoogleDrive width={22} height={22} className="sources-box-icon" />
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

      <dialog
        ref={unindexDialogRef}
        className="unindex-confirm-dialog"
        closedby={unindexProgress?.stage === 'removing' ? 'none' : 'any'}
        aria-labelledby="unindex-dialog-title"
      >
        {pendingUnindexItem && (
          <div className="unindex-dialog-card">
            <div className="unindex-dialog-head">
              <div
                className={`unindex-dialog-icon ${unindexProgress?.stage === 'done' ? 'is-done' : ''}`}
                aria-hidden="true"
              >
                {unindexProgress?.stage === 'done' ? <Check size={18} /> : <Trash2 size={18} />}
              </div>
              <div className="unindex-dialog-heading">
                <h2 id="unindex-dialog-title" className="unindex-dialog-title">
                  {unindexProgress?.stage === 'removing'
                    ? 'Unindexing source...'
                    : unindexProgress?.stage === 'done'
                      ? 'Source unindexed'
                      : unindexProgress?.stage === 'error'
                        ? 'Unindex failed'
                        : 'Unindex source?'}
                </h2>
                <p className="unindex-dialog-subtitle">
                  {unindexProgress?.stage === 'done'
                    ? 'Vector embeddings removed cleanly'
                    : 'Remove stored vectors and chunks'}
                </p>
              </div>
              <button
                type="button"
                className="unindex-dialog-close"
                aria-label="Close unindex dialog"
                disabled={unindexProgress?.stage === 'removing'}
                onClick={closeUnindexDialog}
              >
                <X size={16} />
              </button>
            </div>

            <div className="unindex-dialog-source">
              <span className="indexed-type">{pendingUnindexItem.type}</span>
              <span className="unindex-dialog-source-name" title={pendingUnindexItem.source}>
                {pendingUnindexItem.source}
              </span>
            </div>

            <p className="unindex-dialog-desc">
              This will remove all indexed embeddings for this source from your vector database. You can re-upload or sync it again anytime.
            </p>

            {unindexProgress && unindexProgress.stage !== 'removing' && (
              <div className={`unindex-dialog-progress is-${unindexProgress.stage}`}>
                <div className="unindex-dialog-progress-row">
                  <span role="status">
                    {unindexProgress.stage === 'error'
                      ? 'Unindex failed'
                      : 'Unindexed from knowledge base'}
                  </span>
                  <span className="unindex-dialog-progress-pct">
                    {unindexProgress.stage === 'done' ? '100%' : 'Error'}
                  </span>
                </div>
                <div className="unindex-status-track" aria-hidden="true">
                  <div className="unindex-status-fill" />
                </div>
                {unindexProgress.error && (
                  <p className="unindex-status-error">{unindexProgress.error}</p>
                )}
              </div>
            )}

            <div className="unindex-dialog-actions">
              {unindexProgress?.stage === 'done' ? (
                <button
                  type="button"
                  className="unindex-dialog-btn primary"
                  autoFocus
                  onClick={closeUnindexDialog}
                >
                  Done
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="unindex-dialog-btn secondary"
                    autoFocus
                    disabled={unindexProgress?.stage === 'removing'}
                    onClick={closeUnindexDialog}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="unindex-dialog-btn danger"
                    disabled={unindexProgress?.stage === 'removing'}
                    onClick={() => confirmUnindex(pendingUnindexItem)}
                  >
                    {unindexProgress?.stage === 'removing' ? (
                      <>
                        <RefreshCw size={14} className="spin" aria-hidden="true" />
                        <span>Unindexing...</span>
                      </>
                    ) : unindexProgress?.stage === 'error' ? (
                      'Retry Unindex'
                    ) : (
                      'Confirm Unindex'
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </dialog>

    </section>
  )
}
