import { useState } from 'react'
import { API_BASE } from '../../api.js'

function AvatarImage({ sources, initial, displayName, className }) {
  const [attempt, setAttempt] = useState(0)
  if (attempt >= sources.length) return <span className={className}>{initial}</span>
  return (
    <img
      key={sources[attempt]}
      src={sources[attempt]}
      alt={displayName || 'Profile'}
      referrerPolicy="no-referrer"
      loading="eager"
      className={className}
      onError={() => setAttempt((prev) => prev + 1)}
    />
  )
}

export default function UserAvatar({ user, displayName, className = ' ', maxInitials = 1, initials: customInitials }) {
  const initial = customInitials || (() => {
    const name = (displayName || user?.name || user?.email || 'U').trim()
    if (maxInitials === 1) return name.slice(0, 1).toUpperCase()
    const parts = name.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  })()
  const sources = []
  if (user?.picture) {
    // Bind the request to this displayed profile, even if another window has
    // since changed the browser's shared session cookie.
    sources.push(`${API_BASE}/auth/avatar?url=${encodeURIComponent(user.picture)}`, user.picture)
  } else if (user?.avatar_url && !/\/auth\/avatar(?:[?#]|$)/.test(user.avatar_url)) {
    sources.push(user.avatar_url.startsWith('http') ? user.avatar_url : `${API_BASE}${user.avatar_url}`)
  }
  return (
    <AvatarImage
      key={JSON.stringify([user?.id || user?.email, ...sources])}
      sources={sources}
      initial={initial}
      displayName={displayName}
      className={className}
    />
  )
}
