import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import '../../styles/tooltip.css'

const VALID_POSITIONS = new Set(['top', 'bottom', 'left', 'right'])
const TOOLTIP_OPEN_EVENT = 'butterfly:tooltip-open'
const OPPOSITE_POSITION = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

function mergeRefs(...refs) {
  return (node) => {
    refs.forEach((ref) => {
      if (!ref) return
      if (typeof ref === 'function') {
        ref(node)
      } else {
        ref.current = node
      }
    })
  }
}

function positionForSide(triggerRect, tooltipRect, side, offset) {
  switch (side) {
    case 'bottom':
      return {
        top: triggerRect.bottom + offset,
        left: triggerRect.left + (triggerRect.width - tooltipRect.width) / 2,
      }
    case 'left':
      return {
        top: triggerRect.top + (triggerRect.height - tooltipRect.height) / 2,
        left: triggerRect.left - tooltipRect.width - offset,
      }
    case 'right':
      return {
        top: triggerRect.top + (triggerRect.height - tooltipRect.height) / 2,
        left: triggerRect.right + offset,
      }
    case 'top':
    default:
      return {
        top: triggerRect.top - tooltipRect.height - offset,
        left: triggerRect.left + (triggerRect.width - tooltipRect.width) / 2,
      }
  }
}

function fitsViewport(coords, tooltipRect, side, padding = 8) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  if (!vw || !vh) return true
  if (side === 'top') return coords.top >= padding
  if (side === 'bottom') return coords.top + tooltipRect.height <= vh - padding
  if (side === 'left') return coords.left >= padding
  if (side === 'right') return coords.left + tooltipRect.width <= vw - padding
  return true
}

function computeTooltipCoords(triggerRect, tooltipRect, preferredPosition, offset) {
  const side = VALID_POSITIONS.has(preferredPosition) ? preferredPosition : 'top'
  let resolved = side
  let coords = positionForSide(triggerRect, tooltipRect, side, offset)
  const hasLayout = triggerRect.width > 0 || triggerRect.height > 0 || tooltipRect.width > 0 || tooltipRect.height > 0

  if (hasLayout && !fitsViewport(coords, tooltipRect, side)) {
    const opposite = OPPOSITE_POSITION[side]
    const flipped = positionForSide(triggerRect, tooltipRect, opposite, offset)
    if (fitsViewport(flipped, tooltipRect, opposite)) {
      resolved = opposite
      coords = flipped
    }
  }

  const vw = window.innerWidth || 0
  const vh = window.innerHeight || 0
  const padding = 8
  const clampedLeft = hasLayout && vw > 0
    ? Math.max(padding, Math.min(coords.left, Math.max(padding, vw - tooltipRect.width - padding)))
    : coords.left
  const clampedTop = hasLayout && vh > 0
    ? Math.max(padding, Math.min(coords.top, Math.max(padding, vh - tooltipRect.height - padding)))
    : coords.top

  return {
    resolvedPosition: resolved,
    top: clampedTop,
    left: clampedLeft,
  }
}

/**
 * Accessible position-aware tooltip supporting top, bottom, left, and right placements.
 */
export default function Tooltip({
  content,
  position = 'top',
  delay = 120,
  offset = 8,
  disabled = false,
  className = '',
  children,
}) {
  const safePosition = VALID_POSITIONS.has(position) ? position : 'top'
  const tooltipId = useId()
  const triggerRef = useRef(null)
  const tooltipRef = useRef(null)
  const openTimerRef = useRef(null)
  const closeTimerRef = useRef(null)

  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({
    resolvedPosition: safePosition,
    top: -9999,
    left: -9999,
  })

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  const showWithDelay = useCallback(() => {
    if (disabled || !content) return
    clearTimers()
    if (delay <= 0) {
      setOpen(true)
      return
    }
    openTimerRef.current = window.setTimeout(() => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(TOOLTIP_OPEN_EVENT, { detail: tooltipId }))
      }
      setOpen(true)
    }, delay)
  }, [clearTimers, content, delay, disabled, tooltipId])

  const showNow = useCallback(() => {
    if (disabled || !content) return
    clearTimers()
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(TOOLTIP_OPEN_EVENT, { detail: tooltipId }))
    }
    setOpen(true)
  }, [clearTimers, content, disabled, tooltipId])

  const hideWithGrace = useCallback(() => {
    clearTimers()
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false)
    }, 80)
  }, [clearTimers])

  const hideNow = useCallback(() => {
    clearTimers()
    setOpen(false)
  }, [clearTimers])

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current
    const tooltipEl = tooltipRef.current
    if (!triggerEl || !tooltipEl) return
    const triggerRect = triggerEl.getBoundingClientRect()
    const tooltipRect = tooltipEl.getBoundingClientRect()
    setCoords(computeTooltipCoords(triggerRect, tooltipRect, safePosition, offset))
  }, [offset, safePosition])

  useEffect(() => () => clearTimers(), [clearTimers])

  useEffect(() => {
    if (disabled && open) setOpen(false)
  }, [disabled, open])

  useLayoutEffect(() => {
    if (!open) return undefined
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [open, updatePosition, content, safePosition])

  useEffect(() => {
    if (!open) return undefined
    const handleOtherOpen = (event) => {
      if (event.detail !== tooltipId) {
        clearTimers()
        setOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        hideNow()
      }
    }
    window.addEventListener(TOOLTIP_OPEN_EVENT, handleOtherOpen)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener(TOOLTIP_OPEN_EVENT, handleOtherOpen)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [clearTimers, hideNow, open, tooltipId])

  if (!React.isValidElement(children)) {
    return children ?? null
  }

  const existingLabel = children.props['aria-label']
  const existingDescribedBy = children.props['aria-describedby']
  const sameAsLabel = typeof content === 'string' && existingLabel && existingLabel.trim() === content.trim()

  const describedBy = sameAsLabel
    ? existingDescribedBy
    : [existingDescribedBy, open ? tooltipId : null].filter(Boolean).join(' ') || undefined

  const trigger = React.cloneElement(children, {
    ref: mergeRefs(children.ref, triggerRef),
    'aria-describedby': describedBy,
    onMouseEnter: (event) => {
      children.props.onMouseEnter?.(event)
      showWithDelay()
    },
    onMouseLeave: (event) => {
      children.props.onMouseLeave?.(event)
      hideWithGrace()
    },
    onFocus: (event) => {
      children.props.onFocus?.(event)
      showNow()
    },
    onBlur: (event) => {
      children.props.onBlur?.(event)
      hideNow()
    },
    onClick: (event) => {
      hideNow()
      children.props.onClick?.(event)
    },
  })

  const tooltipNode = open && content && (
    <div
      ref={tooltipRef}
      id={tooltipId}
      role="tooltip"
      data-position={coords.resolvedPosition}
      className={`ui-tooltip ${className}`.trim()}
      style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
      onMouseEnter={clearTimers}
      onMouseLeave={hideWithGrace}
    >
      <span className="ui-tooltip-content">{content}</span>
      <span className="ui-tooltip-arrow" aria-hidden="true" />
    </div>
  )

  return (
    <>
      {trigger}
      {tooltipNode && (typeof document !== 'undefined' ? createPortal(tooltipNode, document.body) : tooltipNode)}
    </>
  )
}
