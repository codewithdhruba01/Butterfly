import React from 'react'

const SOURCES = [
  { name: 'Google Drive', icon: '/icons/Gdrive.png' },
  { name: 'PDF Documents', icon: '/icons/pdf.png' },
  { name: 'Word (DOCX)', icon: '/icons/word.png' },
  { name: 'Plain Text', icon: '/icons/txt.png' },
  { name: 'Website URLs', icon: '/icons/link.png' },
  { name: 'Markdown', icon: '/icons/markdown.png' },
  { name: 'CSV Files', icon: '/icons/csv.png' },
]

export default function KnowledgeSourcesMarquee() {
  // Duplicate array 3 times for completely seamless, gap-free infinite scrolling
  const duplicatedSources = [...SOURCES, ...SOURCES, ...SOURCES]

  return (
    <div className="marquee-strip-wrapper" aria-label="Supported knowledge sources">
      {/* Infinite scrolling track */}
      <div className="marquee-strip-track">
        {duplicatedSources.map((item, index) => (
          <div key={`${item.name}-${index}`} className="marquee-source-pill">
            <span className="source-pill-logo">
              <img
                src={item.icon}
                alt={`${item.name} icon`}
                className="source-pill-icon-img"
                draggable={false}
              />
            </span>
            <span className="source-pill-name">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
