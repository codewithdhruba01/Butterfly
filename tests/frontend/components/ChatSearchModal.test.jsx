// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import ChatSearchModal, { formatCompactRelativeTime } from '../../../frontend/src/components/ChatSearchModal.jsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const now = new Date('2026-12-01T12:00:00Z').getTime()

const sampleThreads = [
  {
    id: 't1',
    title: 'Avatar Face Swap Request',
    updatedAt: now - 4 * 30 * 24 * 60 * 60 * 1000,
    messages: [{ id: 'm1', role: 'user', text: 'Swap the avatar face cleanly' }],
  },
  {
    id: 't2',
    title: 'RAG Architecture Notes',
    updatedAt: now - 2 * 60 * 60 * 1000,
    messages: [{ id: 'm2', role: 'assistant', text: 'ChromaDB stores vector embeddings for retrieval.' }],
  },
]

describe('ChatSearchModal', () => {
  it('formats compact relative timestamps including SQLite UTC strings', () => {
    expect(formatCompactRelativeTime(now - 20_000, now)).toBe('Just now')
    expect(formatCompactRelativeTime(now - 15 * 60_000, now)).toBe('15m')
    expect(formatCompactRelativeTime(now - 3 * 3600_000, now)).toBe('3h')
    expect(formatCompactRelativeTime(now - 5 * 86400_000, now)).toBe('5d')
    expect(formatCompactRelativeTime(now - 4 * 30 * 86400_000, now)).toBe('4mo')
    expect(formatCompactRelativeTime('2026-12-01 10:00:00', now)).toBe('2h')
  })

  it('shows Recent chats when open and filters with Clear & No results found states', () => {
    vi.spyOn(Date, 'now').mockReturnValue(now)
    render(
      <ChatSearchModal
        isOpen
        threads={sampleThreads}
        onClose={vi.fn()}
        onSelectThread={vi.fn()}
      />,
    )

    expect(screen.getByText('Recent')).toBeTruthy()
    expect(screen.getByText('Avatar Face Swap Request')).toBeTruthy()
    expect(screen.getByText('4mo')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()

    const input = screen.getByPlaceholderText('Search chats')
    fireEvent.change(input, { target: { value: 'java' } })

    expect(screen.getByRole('button', { name: 'Clear' })).toBeTruthy()
    expect(screen.getByText('No results found')).toBeTruthy()
    expect(screen.queryByText('Recent')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(input.value).toBe('')
    expect(screen.getByText('Recent')).toBeTruthy()
    expect(screen.getByText('Avatar Face Swap Request')).toBeTruthy()
  })

  it('matches message contents and selects thread via click or keyboard', () => {
    const onSelectThread = vi.fn()
    const onClose = vi.fn()
    render(
      <ChatSearchModal
        isOpen
        threads={sampleThreads}
        onClose={onClose}
        onSelectThread={onSelectThread}
      />,
    )

    const input = screen.getByPlaceholderText('Search chats')
    fireEvent.change(input, { target: { value: 'chromadb' } })
    expect(screen.getByText('RAG Architecture Notes')).toBeTruthy()
    expect(screen.queryByText('Avatar Face Swap Request')).toBeNull()

    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelectThread).toHaveBeenCalledWith('t2')
    expect(onClose).toHaveBeenCalledTimes(1)

    fireEvent.change(input, { target: { value: '' } })
    fireEvent.click(screen.getByText('Avatar Face Swap Request'))
    expect(onSelectThread).toHaveBeenCalledWith('t1')
  })

  it('closes when Close search button is clicked', () => {
    const onClose = vi.fn()
    render(<ChatSearchModal isOpen threads={sampleThreads} onClose={onClose} onSelectThread={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Close search' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
