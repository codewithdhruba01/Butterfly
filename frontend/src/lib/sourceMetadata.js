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

export function getUniqueWebSources(sources) {
  if (!Array.isArray(sources)) return []
  const seen = new Set()
  const unique = []
  for (const item of sources) {
    const url = getSourceWebUrl(item)
    if (!url || seen.has(url)) continue
    seen.add(url)
    unique.push({
      url,
      label: formatDisplayUrl(url),
      title: String(item?.title || '').trim(),
    })
  }
  return unique
}
