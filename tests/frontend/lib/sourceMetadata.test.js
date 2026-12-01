import { describe, expect, it } from 'vitest'
import { formatDisplayUrl, getSourceWebUrl } from '../../../frontend/src/lib/sourceMetadata.js'

describe('sourceMetadata web URL helpers', () => {
  it('extracts http/https URLs from link, url, or source while ignoring file names', () => {
    expect(getSourceWebUrl({ type: 'web', link: 'https://docs.python.org/3/', source: 'Python Docs' })).toBe('https://docs.python.org/3/')
    expect(getSourceWebUrl({ type: 'url', source: 'https://www.example.com/guide/' })).toBe('https://www.example.com/guide/')
    expect(getSourceWebUrl({ type: 'file', source: 'notes.pdf', link: null })).toBe('')
  })

  it('formats URLs concisely for display', () => {
    expect(formatDisplayUrl('https://www.example.com/docs/rag/')).toBe('example.com/docs/rag')
    expect(formatDisplayUrl('https://wikipedia.org/')).toBe('wikipedia.org')
  })
})
