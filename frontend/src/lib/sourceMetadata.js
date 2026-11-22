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
