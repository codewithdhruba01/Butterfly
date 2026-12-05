import React from 'react'

export function GoogleDocsIcon({ width = 34, height = 34, ...props }) {
  return (
    <svg viewBox="0 0 48 48" width={width} height={height} fill="none" {...props}>
      <path d="M12 6h16l10 10v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" fill="#2684FC" />
      <path d="M28 6l10 10H31a3 3 0 0 1-3-3V6Z" fill="#0052CC" />
      <rect x="15" y="22" width="18" height="2.6" rx="1.3" fill="#ffffff" />
      <rect x="15" y="27.5" width="18" height="2.6" rx="1.3" fill="#ffffff" />
      <rect x="15" y="33" width="12" height="2.6" rx="1.3" fill="#ffffff" />
    </svg>
  )
}
