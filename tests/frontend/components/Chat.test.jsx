// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Chat from '../../../frontend/src/pages/Chat.jsx'

vi.mock('../../../frontend/src/api.js', () => ({
  createBackendThread: vi.fn(),
  deleteBackendThread: vi.fn(),
  getIndexedSources: vi.fn().mockResolvedValue({ sources: [] }),
  getThreadMessages: vi.fn().mockResolvedValue({ messages: [] }),
  getThreads: vi.fn().mockResolvedValue({ threads: [] }),
  ingestFiles: vi.fn(),
  ingestUrl: vi.fn(),
  logoutUser: vi.fn(),
  queryRAG: vi.fn(),
  queryRAGStream: vi.fn(),
  rateResponse: vi.fn(),
  renameBackendThread: vi.fn(),
  saveIndexGuidance: vi.fn(),
  submitFeedback: vi.fn(),
  unindexSource: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Chat page mobile & compact shell', () => {
  it('renders mobile topbar with Sources selector in compact viewport', async () => {
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((query) => ({
      matches: query.includes('max-width: 920px'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })))

    render(
      <MemoryRouter initialEntries={['/chat']}>
        <Chat user={{ id: 'u1', name: 'Dhrubaraj' }} onUserChange={vi.fn()} onToast={vi.fn()} />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'How can I help, Dhrubaraj?' })).toBeTruthy()
    const topbar = document.querySelector('.chat-mobile-topbar')
    expect(topbar).toBeTruthy()
    const topbarSourcesBtn = within(topbar).getByRole('button', { name: /Sources/i })
    fireEvent.click(topbarSourcesBtn)
    expect(within(topbar).getByRole('dialog', { name: 'Sources selector' })).toBeTruthy()
  })

  it('renders mobile active chat header with thread options and message bubbles', async () => {
    const api = await import('../../../frontend/src/api.js')
    api.getThreads.mockResolvedValueOnce({
      threads: [{ id: 't1', title: 'explain dbms', updatedAt: Date.now() }],
    })
    api.getThreadMessages.mockResolvedValueOnce({
      messages: [
        { id: 'm1', role: 'user', text: 'explain dbms', ts: '15:30' },
        { id: 'm2', role: 'assistant', text: 'A **Database Management System (DBMS)** manages structured data.', ts: '15:30', sources: [] },
      ],
    })

    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((query) => ({
      matches: query.includes('max-width: 920px'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })))

    render(
      <MemoryRouter initialEntries={['/chat?thread=t1']}>
        <Chat user={{ id: 'u1', name: 'Dhrubaraj' }} onUserChange={vi.fn()} onToast={vi.fn()} />
      </MemoryRouter>,
    )

    expect(await screen.findByText(/Database Management System \(DBMS\)/)).toBeTruthy()
    const bubbles = Array.from(document.querySelectorAll('.message.user .bubble'))
    expect(bubbles.some((el) => el.textContent.includes('explain dbms'))).toBe(true)
    const topbar = document.querySelector('.chat-mobile-topbar')
    const optionsBtn = within(topbar).getByRole('button', { name: 'Options for explain dbms' })
    fireEvent.click(optionsBtn)
    expect(screen.getByRole('menu', { name: 'Options for explain dbms' })).toBeTruthy()
  })
})
