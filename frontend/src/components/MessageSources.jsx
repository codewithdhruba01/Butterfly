import React from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { getSourceDisplayInfo } from '../lib/sourceMetadata.js'

function SourceAvatarStack({ sources, maxItems = 4 }) {
  const visible = sources.slice(0, maxItems)
  return (
    <span className="source-avatar-stack" aria-hidden="true">
      {visible.map((source, idx) => {
        const info = getSourceDisplayInfo(source, idx + 1)
        return (
          <span key={`avatar-${info.index}-${idx}`} className="source-avatar-dot">
            {info.initial}
          </span>
        )
      })}
    </span>
  )
}

function SourceListCard({ items, messageId, hoveredCitation }) {
  return (
    <div className="source-list-card">
      <ol className="source-list">
        {items.map((source, sourceIndex) => {
          const info = getSourceDisplayInfo(source, sourceIndex + 1)
          const highlighted = hoveredCitation?.messageId === messageId
            && Number(hoveredCitation.sourceIndex) === info.index

          return (
            <li
              key={`${messageId}-${info.index}`}
              className={`source-list-row ${highlighted ? 'highlighted' : ''}`}
            >
              <span className="source-list-index">{info.index}</span>
              <span className="source-list-badge" aria-hidden="true">{info.initial}</span>

              {info.cardLink ? (
                <a
                  href={info.cardLink}
                  target="_blank"
                  rel="noreferrer"
                  className="source-list-link"
                  title={info.webUrl || info.title}
                >
                  <span className="source-list-name">{info.title}</span>
                  <span className="source-list-domain">
                    <span>{info.subtitle}</span>
                    <ArrowUpRight size={13} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                </a>
              ) : (
                <div className="source-list-static">
                  <span className="source-list-name">{info.title}</span>
                  <span className="source-list-domain">{info.subtitle}</span>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default function MessageSources({
  message,
  expanded = false,
  hoveredCitation = null,
  onToggle,
}) {
  const sources = Array.isArray(message?.sources) ? message.sources : []
  if (sources.length === 0) return null

  const label = `${sources.length} ${sources.length === 1 ? 'source' : 'sources'}`

  return (
    <div className="message-sources">
      <button
        type="button"
        className={`source-trigger ${expanded ? 'open' : ''}`}
        onClick={() => onToggle?.(message.id)}
        aria-expanded={expanded}
        aria-label={label}
      >
        <SourceAvatarStack sources={sources} />
        <span className="source-trigger-label">{label}</span>
        <ChevronDown size={14} className="source-trigger-chevron" aria-hidden="true" />
      </button>

      {expanded && (
        <SourceListCard
          items={sources}
          messageId={message.id}
          hoveredCitation={hoveredCitation}
        />
      )}
    </div>
  )
}
