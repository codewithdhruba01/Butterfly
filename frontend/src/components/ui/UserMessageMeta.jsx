import React, { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import Tooltip from './Tooltip.jsx'

export default function UserMessageMeta({ text, ts, onError }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(String(text || ''))
      setCopied(true)
    } catch {
      onError?.('Could not copy this message. Please try again.')
    }
  }

  return (
    <div className="user-message-meta">
      {copied && <span className="user-copy-status" role="status">Copied!</span>}
      <Tooltip content={copied ? 'Copied!' : 'Copy'} position="bottom">
        <button
          type="button"
          className={`user-copy-btn ${copied ? 'is-copied' : ''}`}
          aria-label={copied ? 'Query copied' : 'Copy query'}
          onClick={() => void handleCopy()}
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
        </button>
      </Tooltip>
      <span className="user-message-time">{ts}</span>
    </div>
  )
}
