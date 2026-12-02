// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import MessageSources from '../../../frontend/src/components/MessageSources.jsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const sampleMessage = {
  id: 'msg-1',
  sources: [
    {
      index: 1,
      type: 'web',
      title: 'FastAPI Docs',
      link: 'https://fastapi.tiangolo.com/tutorial/',
      source: 'https://fastapi.tiangolo.com/tutorial/',
      text: 'FastAPI is a modern web framework.',
      score: 0.912,
    },
    {
      index: 2,
      type: 'file',
      title: 'local-notes.pdf',
      source: 'local-notes.pdf',
      text: 'Internal architecture note.',
      score: 0.745,
    },
    { index: 3, type: 'file', title: 'Source Three', source: 'three.pdf', text: 'Three' },
    { index: 4, type: 'file', title: 'Source Four', source: 'four.pdf', text: 'Four' },
    { index: 5, type: 'file', title: 'Source Five', source: 'five.pdf', text: 'Five' },
    { index: 6, type: 'file', title: 'Source Six', source: 'six.pdf', text: 'Six' },
  ],
}

describe('MessageSources', () => {
  it('renders borderless pill trigger with overlapping initial circles and N sources count', () => {
    const onToggle = vi.fn()
    const { container } = render(<MessageSources message={sampleMessage} onToggle={onToggle} />)

    expect(screen.getByText('6 sources')).toBeTruthy()
    const dots = container.querySelectorAll('.source-avatar-dot')
    expect(dots).toHaveLength(4)
    expect([...dots].map((dot) => dot.textContent)).toEqual(['F', 'L', 'S', 'S'])
    expect(screen.queryByRole('link')).toBeNull()
    expect(container.querySelector('.source-hover-preview')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /6 sources/i }))
    expect(onToggle).toHaveBeenCalledWith('msg-1')
  })

  it('renders all numbered sources with monogram badge, title, and domain arrow when expanded', () => {
    const { container } = render(<MessageSources message={sampleMessage} expanded />)

    expect(container.querySelectorAll('.source-list-card')).toHaveLength(1)
    expect(container.querySelectorAll('.source-list-row')).toHaveLength(6)
    expect(screen.getByText('1')).toBeTruthy()
    expect(screen.getByText('6')).toBeTruthy()

    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0].getAttribute('href')).toBe('https://fastapi.tiangolo.com/tutorial/')
    expect(links[0].querySelector('.source-list-name')?.textContent).toBe('FastAPI Docs')
    expect(links[0].querySelector('.source-list-domain span')?.textContent).toBe('fastapi.tiangolo.com')
    expect(links[0].querySelector('svg')).toBeTruthy()

    expect(screen.getByText('local-notes.pdf')).toBeTruthy()
    expect(screen.queryByText('FastAPI is a modern web framework.')).toBeNull()
  })
})
