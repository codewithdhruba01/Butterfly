export function repairDisplayMojibake(value) {
  return String(value || '')
    .replaceAll('\u00e2\u0082\u00b9', '₹')
    .replaceAll('\u00e2\u201a\u00b9', '₹')
    .replaceAll('\u00c2₹', '₹')
    .replaceAll('\u00e2\u0080\u0093', '–')
    .replaceAll('\u00e2\u20ac\u201c', '–')
    .replaceAll('\u00e2\u0080\u0094', '—')
    .replaceAll('\u00e2\u20ac\u201d', '—')
    .replaceAll('\u00e2\u0080\u00a6', '…')
    .replaceAll('\u00e2\u20ac\u00a6', '…')
    .replaceAll('\u00e2\u0080\u00a2', '•')
    .replaceAll('\u00e2\u20ac\u00a2', '•')
    .replaceAll('\u00e2\u0080\u0099', "'")
    .replaceAll('\u00e2\u20ac\u2122', "'")
    .replaceAll('\u00e2\u0080\u009c', '“')
    .replaceAll('\u00e2\u0080\u009d', '”')
}

export function repairSourceMetadata(source) {
  if (!source || typeof source !== 'object') return source
  return {
    ...source,
    source: repairDisplayMojibake(source.source),
    title: repairDisplayMojibake(source.title),
    preview: repairDisplayMojibake(source.preview),
    text: repairDisplayMojibake(source.text),
  }
}

export function getSourceWebUrl(source) {
  if (!source || typeof source !== 'object') return ''
  const candidates = [source.link, source.url, source.source]
  for (const candidate of candidates) {
    const value = String(candidate || '').trim()
    if (/^https?:\/\//i.test(value)) {
      return value
    }
  }
  return ''
}

export function formatDisplayUrl(rawUrl) {
  const value = String(rawUrl || '').trim()
  if (!value) return ''
  try {
    const parsed = new URL(value)
    const host = parsed.hostname.replace(/^www\./i, '')
    const path = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname.replace(/\/+$/, '') : ''
    return `${host}${path}`
  } catch {
    return value.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '')
  }
}

export function getSourceDisplayInfo(source, fallbackIndex = 1) {
  const safe = repairSourceMetadata(source) || {}
  const index = Number(safe.index || fallbackIndex)
  const webUrl = getSourceWebUrl(safe)
  const cardLink = safe.link || webUrl || ''
  const host = webUrl ? formatDisplayUrl(webUrl).split('/')[0] : ''
  const rawName = String(safe.title || safe.source || '').trim()
  const fileName = rawName ? rawName.split(/[\\/]/).pop() : ''
  const title = rawName || (webUrl ? formatDisplayUrl(webUrl) : `Source ${index}`)
  const fullLabel = host || fileName || title
  const chipLabel = fullLabel.length > 24 ? `${fullLabel.slice(0, 21)}...` : fullLabel
  const initialMatch = fullLabel.toUpperCase().match(/[A-Z0-9]/)
  const initial = initialMatch ? initialMatch[0] : 'S'
  const isPresentation = /\.(ppt|pptx)$/i.test(fileName) || ['ppt', 'pptx'].includes(String(safe.type || '').toLowerCase())
  const subtitle = host || (
    String(safe.type || '').toLowerCase() === 'drive'
      ? 'Google Drive'
      : isPresentation
        ? 'Presentation'
        : 'Document'
  )
  const excerpt = String(safe.preview || safe.text || '').replace(/\s+/g, ' ').trim()

  return {
    index,
    webUrl,
    cardLink,
    host,
    title,
    chipLabel,
    initial,
    subtitle,
    excerpt,
  }
}
