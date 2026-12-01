import { describe, expect, it } from 'vitest'
import { formatDisplayUrl, getSourceWebUrl, getUniqueWebSources } from '../../../frontend/src/lib/sourceMetadata.js'

describe('sourceMetadata web URL helpers', () => {
  it('extracts http/https URLs from link, url, or source while ignoring file names', () => {
    expect(getSourceWebUrl({ type: 'web', link: 'https://docs.python.org/3/', source: 'Python Docs' })).toBe('https://docs.python.org/3/')
    expect(getSourceWebUrl({ type: 'url', source: 'https://www.example.com/guide/' })).toBe('https://www.example.com/guide/')
    expect(getSourceWebUrl({ type: 'file', source: 'notes.pdf', link: null })).toBe('')
  })

  it('formats URLs concisely and deduplicates website sources in order', () => {
    expect(formatDisplayUrl('https://www.example.com/docs/rag/')).toBe('example.com/docs/rag')
    expect(formatDisplayUrl('https://wikipedia.org/')).toBe('wikipedia.org')

    const unique = getUniqueWebSources([
      { type: 'file', source: 'report.pdf' },
      { type: 'web', title: 'FastAPI Docs', link: 'https://fastapi.tiangolo.com/tutorial/' },
      { type: 'web', title: 'FastAPI Docs Chunk 2', link: 'https://fastapi.tiangolo.com/tutorial/' },
      { type: 'url', title: 'Python', source: 'https://www.python.org/' },
    ])

    expect(unique).toEqual([
      { url: 'https://fastapi.tiangolo.com/tutorial/', label: 'fastapi.tiangolo.com/tutorial', title: 'FastAPI Docs' },
      { url: 'https://www.python.org/', label: 'python.org', title: 'Python' },
    ])
  })
})
