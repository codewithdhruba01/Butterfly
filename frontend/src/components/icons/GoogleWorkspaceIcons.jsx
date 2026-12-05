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

export function GoogleSheetsIcon({ width = 34, height = 34, ...props }) {
  return (
    <svg viewBox="0 0 48 48" width={width} height={height} fill="none" {...props}>
      <path d="M12 6h16l10 10v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" fill="#18A957" />
      <path d="M28 6l10 10H31a3 3 0 0 1-3-3V6Z" fill="#0D6E37" />
      <rect x="15" y="21" width="18" height="14" rx="1.5" stroke="#ffffff" strokeWidth="2.2" />
      <path d="M15 26.5h18M22.5 21v14" stroke="#ffffff" strokeWidth="2.2" />
    </svg>
  )
}

export function GoogleSlidesIcon({ width = 34, height = 34, ...props }) {
  return (
    <svg viewBox="0 0 48 48" width={width} height={height} fill="none" {...props}>
      <path d="M12 6h16l10 10v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" fill="#FBBC04" />
      <path d="M28 6l10 10H31a3 3 0 0 1-3-3V6Z" fill="#D98A00" />
      <rect x="15" y="21" width="18" height="13" rx="1.5" stroke="#ffffff" strokeWidth="2.3" />
      <rect x="18.5" y="24.5" width="11" height="6" rx="1" fill="#ffffff" fillOpacity="0.92" />
    </svg>
  )
}

export function GoogleCalendarIcon({ width = 34, height = 34, ...props }) {
  return (
    <svg viewBox="0 0 48 48" width={width} height={height} fill="none" {...props}>
      <rect x="8" y="8" width="32" height="32" rx="6" fill="#ffffff" />
      <path d="M8 14a6 6 0 0 1 6-6h20v10H8V14Z" fill="#4285F4" />
      <path d="M34 8a6 6 0 0 1 6 6v20H34V8Z" fill="#1967D2" />
      <path d="M34 34h6v2l-6 6v-8Z" fill="#EA4335" />
      <path d="M8 34h26v6H14a6 6 0 0 1-6-6Z" fill="#34A853" />
      <rect x="13" y="15" width="22" height="20" rx="2" fill="#ffffff" />
      <text
        x="24"
        y="30.5"
        textAnchor="middle"
        fill="#1967D2"
        fontSize="14.5"
        fontWeight="700"
        fontFamily="Inter, Arial, sans-serif"
      >
        31
      </text>
    </svg>
  )
}

export function GmailIcon({ width = 34, height = 34, ...props }) {
  return (
    <svg viewBox="0 0 48 48" width={width} height={height} fill="none" {...props}>
      <path d="M6 15.5V36a3 3 0 0 0 3 3h6V23.2L6 15.5Z" fill="#4285F4" />
      <path d="M42 15.5V36a3 3 0 0 1-3 3h-6V23.2l9-7.7Z" fill="#34A853" />
      <path d="M33 23.2V12l9-3.5A4.2 4.2 0 0 1 42 15.5l-9 7.7Z" fill="#FBBC04" />
      <path
        d="M15 23.2V12l9 7 9-7v11.2l-9 6.8-9-6.8Z"
        fill="#EA4335"
      />
      <path
        d="M6 15.5A4.2 4.2 0 0 1 12.6 12L15 13.8v9.4L6 15.5Z"
        fill="#C5221F"
      />
    </svg>
  )
}
