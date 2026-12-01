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
  it('renders Used N sources trigger cleanly without extra URL chips', () => {
    const onToggle = vi.fn()
    render(<MessageSources message={sampleMessage} onToggle={onToggle} />)

    expect(screen.getByText('Used 6 sources')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Used 6 sources/i }))
    expect(onToggle).toHaveBeenCalledWith('msg-1')
  })

  it('renders up to 5 numbered sources in the same card design on hover', () => {
    const { container } = render(<MessageSources message={sampleMessage} hovered />)

    const hoverCard = container.querySelector('.source-list-card.source-hover-preview')
    expect(hoverCard).toBeTruthy()
    expect(hoverCard.querySelectorAll('.source-list-row')).toHaveLength(5)
    expect(screen.getByText('[1]')).toBeTruthy()
    expect(screen.getByText('[5]')).toBeTruthy()
    expect(screen.queryByText('[6]')).toBeNull()
    expect(screen.queryByText('Source Six')).toBeNull()
    expect(screen.queryByText('FastAPI is a modern web framework.')).toBeNull()
  })

  it('renders all numbered sources in a single card with iconless title links on click', () => {
    const { container } = render(<MessageSources message={sampleMessage} expanded />)

    expect(container.querySelectorAll('.source-list-card')).toHaveLength(1)
    expect(container.querySelectorAll('.source-list-row')).toHaveLength(6)
    expect(screen.getByText('[1]')).toBeTruthy()
    expect(screen.getByText('[6]')).toBeTruthy()

    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0].textContent).toBe('FastAPI Docs')
    expect(links[0].getAttribute('href')).toBe('https://fastapi.tiangolo.com/tutorial/')
    expect(links[0].querySelector('svg')).toBeNull()

    expect(screen.getByText('local-notes.pdf')).toBeTruthy()
    expect(screen.queryByText('FastAPI is a modern web framework.')).toBeNull()
    expect(screen.queryByText('Internal architecture note.')).toBeNull()
    expect(screen.queryByText(/Relevance:/)).toBeNull()
  })
})
