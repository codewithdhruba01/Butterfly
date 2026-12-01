import React from 'react'
import { ChevronDown, Database } from 'lucide-react'
import { formatDisplayUrl, getSourceWebUrl } from '../lib/sourceMetadata.js'

function SourceListCard({ items, messageId, hoveredCitation, className = '' }) {
  return (
    <div className={`source-list-card ${className}`.trim()}>
      <ol className="source-list">
        {items.map((source, sourceIndex) => {
          const index = Number(source.index || sourceIndex + 1)
          const highlighted = hoveredCitation?.messageId === messageId
            && Number(hoveredCitation.sourceIndex) === index
          const webUrl = getSourceWebUrl(source)
          const cardLink = source.link || webUrl
          const displayTitle = source.title || (webUrl ? formatDisplayUrl(webUrl) : source.source)

          return (
            <li
              key={`${messageId}-${index}`}
              className={`source-list-row ${highlighted ? 'highlighted' : ''}`}
            >
              <strong className="source-list-index">[{index}]</strong>
              {cardLink ? (
                <a
                  href={cardLink}
                  target="_blank"
                  rel="noreferrer"
                  className="source-list-link"
                  title={webUrl || displayTitle}
                >
                  {displayTitle}
                </a>
              ) : (
                <span className="source-list-title">{displayTitle}</span>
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
  hovered = false,
  hoveredCitation = null,
  onToggle,
  onHoverChange,
}) {
  const sources = Array.isArray(message?.sources) ? message.sources : []
  if (sources.length === 0) return null

  return (
    <div className="message-sources">
      <div
        className="source-trigger-wrap"
        onMouseEnter={() => onHoverChange?.(message.id)}
        onMouseLeave={() => onHoverChange?.(null)}
      >
        <button
          type="button"
          className={`source-trigger ${expanded ? 'open' : ''}`}
          onClick={() => onToggle?.(message.id)}
          aria-expanded={expanded}
        >
          <Database size={14} aria-hidden="true" />
          <span>Used {sources.length} {sources.length === 1 ? 'source' : 'sources'}</span>
          <ChevronDown size={14} className="source-trigger-chevron" aria-hidden="true" />
        </button>

        {hovered && !expanded && (
          <SourceListCard
            items={sources.slice(0, 5)}
            messageId={message.id}
            hoveredCitation={hoveredCitation}
            className="source-hover-preview"
          />
        )}
      </div>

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
