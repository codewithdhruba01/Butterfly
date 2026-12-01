// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import UserMessageMeta from '../../../frontend/src/components/ui/UserMessageMeta.jsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('UserMessageMeta', () => {
  it('copies the user query message on click and shows confirmation', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

    render(<UserMessageMeta text="Explain hybrid RAG retrieval" ts="10:45 PM" />)

    expect(screen.getByText('10:45 PM')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Copy query' }))

    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Copied!'))
    expect(writeText).toHaveBeenCalledWith('Explain hybrid RAG retrieval')
    expect(screen.getByRole('button', { name: 'Query copied' })).toBeTruthy()
  })

  it('calls onError when clipboard copy fails', async () => {
    const onError = vi.fn()
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
    })

    render(<UserMessageMeta text="Hello" ts="10:45 PM" onError={onError} />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy query' }))

    await waitFor(() => expect(onError).toHaveBeenCalledWith('Could not copy this message. Please try again.'))
  })
})
