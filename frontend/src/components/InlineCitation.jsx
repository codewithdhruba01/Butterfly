import React, { useEffect, useId, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getSourceDisplayInfo } from '../lib/sourceMetadata.js'

export default function InlineCitation({
  sources = [],
  messageId,
  onHoverCitation,
}) {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [activeOffset, setActiveOffset] = useState(0)
  const wrapRef = useRef(null)
  const closeTimerRef = useRef(null)
  const popoverId = useId()

  const safeSources = Array.isArray(sources) ? sources : []
  const count = safeSources.length
  const safeOffset = count > 0 ? Math.min(activeOffset, count - 1) : 0

  useEffect(() => () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!open) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setPinned(false)
        onHoverCitation?.(null)
      }
    }

    const handlePointerDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false)
        setPinned(false)
        onHoverCitation?.(null)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [open, onHoverCitation])

  if (count === 0) return null

  const primaryInfo = getSourceDisplayInfo(safeSources[0], safeSources[0]?.index || 1)
  const activeSource = safeSources[safeOffset] || safeSources[0]
  const activeInfo = getSourceDisplayInfo(activeSource, activeSource?.index || safeOffset + 1)
  const extraCount = count - 1

  const canPreviewOnHover = () => {
    try {
      return localStorage.getItem('butterfly_citation_previews') !== 'false'
    } catch {
      return true
    }
  }

  const cancelPendingClose = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const handleMouseEnter = () => {
    cancelPendingClose()
    if (!canPreviewOnHover()) return
    setOpen(true)
    onHoverCitation?.({ messageId, sourceIndex: activeInfo.index })
  }

  const handleMouseLeave = () => {
    if (pinned) return
    cancelPendingClose()
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false)
      onHoverCitation?.(null)
    }, 110)
  }

  const handleFocus = () => {
    cancelPendingClose()
    onHoverCitation?.({ messageId, sourceIndex: activeInfo.index })
  }

  const handleBlur = (event) => {
    if (wrapRef.current?.contains(event.relatedTarget)) return
    setOpen(false)
    setPinned(false)
    onHoverCitation?.(null)
  }

  const handleToggleClick = (event) => {
    event.preventDefault()
    cancelPendingClose()
    const nextPinned = !(open && pinned)
    setPinned(nextPinned)
    setOpen(nextPinned)
    onHoverCitation?.(nextPinned ? { messageId, sourceIndex: activeInfo.index } : null)
  }

  const stepActive = (delta, event) => {
    event.stopPropagation()
    const nextIndex = (safeOffset + delta + count) % count
    setActiveOffset(nextIndex)
    const nextSource = safeSources[nextIndex]
    onHoverCitation?.({ messageId, sourceIndex: Number(nextSource?.index || nextIndex + 1) })
  }

  return (
    <span
      ref={wrapRef}
      className="citation-pill-wrap"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onBlur={handleBlur}
    >
      <button
        type="button"
        className={`citation-pill ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        aria-label={
          extraCount > 0
            ? `Source ${primaryInfo.chipLabel} and ${extraCount} more`
            : `Source ${primaryInfo.chipLabel}`
        }
        onClick={handleToggleClick}
        onFocus={handleFocus}
      >
        <span className="citation-pill-avatar" aria-hidden="true">
          {primaryInfo.initial}
        </span>
        <span className="citation-pill-label">{primaryInfo.chipLabel}</span>
        {extraCount > 0 && (
          <span className="citation-pill-extra">+{extraCount}</span>
        )}
      </button>

      {open && (
        <span
          id={popoverId}
          role="dialog"
          aria-label={activeInfo.title}
          className="citation-hovercard"
          onMouseEnter={cancelPendingClose}
        >
          <span className="citation-hovercard-head">
            <span className="citation-hovercard-source">
              <span className="citation-hovercard-badge" aria-hidden="true">
                {activeInfo.initial}
              </span>
              <span className="citation-hovercard-domain">{activeInfo.subtitle}</span>
            </span>

            <span className="citation-hovercard-meta">
              {count > 1 && (
                <span className="citation-hovercard-pager">
                  <button
                    type="button"
                    className="citation-pager-btn"
                    onClick={(e) => stepActive(-1, e)}
                    aria-label="Previous cited source"
                  >
                    <ChevronLeft size={12} />
                  </button>
                  <button
                    type="button"
                    className="citation-pager-btn"
                    onClick={(e) => stepActive(1, e)}
                    aria-label="Next cited source"
                  >
                    <ChevronRight size={12} />
                  </button>
                </span>
              )}
              <span className="citation-hovercard-index">{activeInfo.index}</span>
            </span>
          </span>

          {activeInfo.cardLink ? (
            <a
              href={activeInfo.cardLink}
              target="_blank"
              rel="noreferrer"
              className="citation-hovercard-title is-link"
            >
              {activeInfo.title}
            </a>
          ) : (
            <strong className="citation-hovercard-title">{activeInfo.title}</strong>
          )}

          {activeInfo.excerpt && (
            <span className="citation-hovercard-excerpt">
              {activeInfo.excerpt}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
