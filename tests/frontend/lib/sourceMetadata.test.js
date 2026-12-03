import { describe, expect, it } from 'vitest'
import { formatDisplayUrl, getSourceDisplayInfo, getSourceWebUrl } from '../../../frontend/src/lib/sourceMetadata.js'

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

  it('builds consistent display metadata for web and file sources', () => {
    const webInfo = getSourceDisplayInfo({
      index: 1,
      type: 'web',
      title: 'Great animations',
      link: 'https://www.emilkowal.ski/ui/great-animations',
      text: 'Excerpt line',
    })
    expect(webInfo.initial).toBe('E')
    expect(webInfo.chipLabel).toBe('emilkowal.ski')
    expect(webInfo.subtitle).toBe('emilkowal.ski')
    expect(webInfo.excerpt).toBe('Excerpt line')

    const fileInfo = getSourceDisplayInfo({
      index: 2,
      type: 'file',
      title: 'Architecture.pdf',
      source: 'Architecture.pdf',
    })
    expect(fileInfo.initial).toBe('A')
    expect(fileInfo.chipLabel).toBe('Architecture.pdf')
    expect(fileInfo.subtitle).toBe('Document')
    expect(fileInfo.cardLink).toBe('')

    const pptInfo = getSourceDisplayInfo({
      index: 3,
      type: 'file',
      title: 'QuarterlyDeck.pptx',
      source: 'QuarterlyDeck.pptx',
    })
    expect(pptInfo.initial).toBe('Q')
    expect(pptInfo.chipLabel).toBe('QuarterlyDeck.pptx')
    expect(pptInfo.subtitle).toBe('Presentation')
  })
})
