import React, { useEffect, useMemo, useRef, useState } from 'react'
import { MessageSquare, Pin, Search, X } from 'lucide-react'

const SECOND_MS = 1000
const MINUTE_MS = 60 * SECOND_MS
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS
const MONTH_MS = 30 * DAY_MS
const YEAR_MS = 365 * DAY_MS

export function parseThreadTimestamp(value) {
  if (value === null || value === undefined || value === '') return 0
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0) return 0
    return value < 1e12 ? value * 1000 : value
  }
  const raw = String(value).trim()
  if (!raw) return 0
  if (/^\d+(\.\d+)?$/.test(raw)) {
    const num = Number(raw)
    if (!Number.isFinite(num) || num <= 0) return 0
    return num < 1e12 ? num * 1000 : num
  }
  // SQLite CURRENT_TIMESTAMP returns UTC "YYYY-MM-DD HH:MM:SS" without timezone suffix.
  const isoCandidate = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(raw)
    ? `${raw.replace(' ', 'T')}Z`
    : raw
  const parsed = Date.parse(isoCandidate)
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatCompactRelativeTime(value, now = Date.now()) {
  const ts = parseThreadTimestamp(value)
  if (!ts) return ''
  const diff = Math.max(0, now - ts)
  if (diff < MINUTE_MS) return 'Just now'
  if (diff < HOUR_MS) return `${Math.floor(diff / MINUTE_MS)}m`
  if (diff < DAY_MS) return `${Math.floor(diff / HOUR_MS)}h`
  if (diff < MONTH_MS) return `${Math.floor(diff / DAY_MS)}d`
  if (diff < YEAR_MS) return `${Math.max(1, Math.floor(diff / MONTH_MS))}mo`
  return `${Math.max(1, Math.floor(diff / YEAR_MS))}y`
}

function buildMessageSnippet(messages, queryLower) {
  if (!Array.isArray(messages) || !queryLower) return ''
  for (const msg of messages) {
    const text = String(msg?.text || '').replace(/\s+/g, ' ').trim()
    if (!text) continue
    const idx = text.toLowerCase().indexOf(queryLower)
    if (idx !== -1) {
      const start = Math.max(0, idx - 28)
      const end = Math.min(text.length, idx + queryLower.length + 52)
      const prefix = start > 0 ? '…' : ''
      const suffix = end < text.length ? '…' : ''
      return `${prefix}${text.slice(start, end)}${suffix}`
    }
  }
  return ''
}

export default function ChatSearchModal({
  isOpen,
  onClose,
  threads = [],
  activeThreadId = null,
  pinnedThreadIds = new Set(),
  onSelectThread,
}) {
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)

  const sortedThreads = useMemo(() => {
    return [...threads].sort((a, b) => {
      const timeB = parseThreadTimestamp(b?.updatedAt ?? b?.updated_at ?? b?.createdAt ?? b?.created_at)
      const timeA = parseThreadTimestamp(a?.updatedAt ?? a?.updated_at ?? a?.createdAt ?? a?.created_at)
      return timeB - timeA
    })
  }, [threads])

  const trimmedQuery = query.trim()
  const queryLower = trimmedQuery.toLowerCase()

  const results = useMemo(() => {
    if (!trimmedQuery) {
      return sortedThreads.map((thread) => ({ thread, snippet: '' }))
    }
    const matched = []
    for (const thread of sortedThreads) {
      const title = String(thread?.title || 'New Chat')
      const titleMatches = title.toLowerCase().includes(queryLower)
      const snippet = buildMessageSnippet(thread?.messages, queryLower)
      if (titleMatches || snippet) {
        matched.push({
          thread,
          snippet: titleMatches ? '' : snippet,
        })
      }
    }
    return matched
  }, [sortedThreads, trimmedQuery, queryLower])

  useEffect(() => {
    setHighlightedIndex(0)
  }, [trimmedQuery, isOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    if (isOpen) {
      setQuery('')
      setHighlightedIndex(0)
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal()
        } else {
          dialog.setAttribute('open', '')
        }
      }
      const focusTimer = window.requestAnimationFrame(() => {
        inputRef.current?.focus()
      })
      return () => window.cancelAnimationFrame(focusTimer)
    }

    if (dialog.open || dialog.hasAttribute('open')) {
      if (typeof dialog.close === 'function') {
        dialog.close()
      } else {
        dialog.removeAttribute('open')
      }
    }
    return undefined
  }, [isOpen])

  // Fallback light-dismiss for browsers without native <dialog closedby="any"> support
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in dialog) return undefined

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) return false
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }

    let pressedOutside = false
    const onPointerDown = (event) => {
      pressedOutside = isOutside(event)
    }
    const onPointerUp = (event) => {
      if (pressedOutside && isOutside(event)) {
        onClose?.()
      }
      pressedOutside = false
    }

    dialog.addEventListener('pointerdown', onPointerDown)
    dialog.addEventListener('pointerup', onPointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [onClose])

  function handleDialogClose() {
    const dialog = dialogRef.current
    if (dialog) dialog.returnValue = ''
    if (isOpen) onClose?.()
  }

  function handleClear() {
    setQuery('')
    setHighlightedIndex(0)
    inputRef.current?.focus()
  }

  function handleSelect(threadId) {
    if (!threadId) return
    onSelectThread?.(threadId)
    onClose?.()
  }

  function handleInputKeyDown(event) {
    if (event.key === 'ArrowDown') {
      if (!results.length) return
      event.preventDefault()
      setHighlightedIndex((prev) => (prev + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      if (!results.length) return
      event.preventDefault()
      setHighlightedIndex((prev) => (prev - 1 + results.length) % results.length)
    } else if (event.key === 'Enter') {
      const selected = results[highlightedIndex] || results[0]
      if (selected?.thread?.id) {
        event.preventDefault()
        handleSelect(selected.thread.id)
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="chat-search-dialog"
      closedby="any"
      aria-label="Search chats"
      onClose={handleDialogClose}
    >
      <div className="chat-search-header">
        <Search size={18} className="chat-search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          className="chat-search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="Search chats"
          aria-label="Search chats"
          autoComplete="off"
          spellCheck="false"
        />
        {query.length > 0 && (
          <button
            type="button"
            className="chat-search-clear-btn"
            onClick={handleClear}
          >
            Clear
          </button>
        )}
        <button
          type="button"
          className="chat-search-close-btn"
          onClick={() => onClose?.()}
          aria-label="Close search"
          title="Close (Esc)"
        >
          <X size={18} />
        </button>
      </div>

      <div className="chat-search-body" role="listbox" aria-label="Chat search results">
        {!trimmedQuery && results.length > 0 && (
          <div className="chat-search-section-label">Recent</div>
        )}

        {results.length === 0 ? (
          <div className="chat-search-empty" role="status">
            {trimmedQuery ? 'No results found' : 'No recent chats yet'}
          </div>
        ) : (
          <div className="chat-search-list">
            {results.map(({ thread, snippet }, index) => {
              const title = thread?.title || 'New Chat'
              const timeLabel = formatCompactRelativeTime(
                thread?.updatedAt ?? thread?.updated_at ?? thread?.createdAt ?? thread?.created_at,
              )
              const isHighlighted = index === highlightedIndex
              const isActive = thread?.id === activeThreadId
              const isPinned = pinnedThreadIds?.has?.(thread?.id)

              return (
                <button
                  key={thread.id}
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  className={`chat-search-item ${isHighlighted ? 'is-highlighted' : ''} ${isActive ? 'is-active' : ''}`}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => handleSelect(thread.id)}
                >
                  <MessageSquare size={17} className="chat-search-item-icon" aria-hidden="true" />
                  <div className="chat-search-item-content">
                    <span className="chat-search-item-title">
                      {title}
                      {isPinned && <Pin size={12} className="chat-search-item-pin" aria-label="Pinned" />}
                    </span>
                    {snippet && <span className="chat-search-item-snippet">{snippet}</span>}
                  </div>
                  {timeLabel && <span className="chat-search-item-time">{timeLabel}</span>}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </dialog>
  )
}
