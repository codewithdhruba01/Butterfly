// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import KnowledgeBase from '../../../frontend/src/pages/KnowledgeBase.jsx'
import { ingestFiles, unindexSource } from '../../../frontend/src/api.js'

vi.mock('../../../frontend/src/api.js', () => ({
  disconnectDrive: vi.fn(),
  getActiveIngestionJobs: vi.fn().mockResolvedValue({ jobs: [] }),
  getAuthStatus: vi.fn().mockResolvedValue({ connected: true }),
  getAuthUrl: vi.fn(),
  getDriveFiles: vi.fn().mockResolvedValue({
    files: [
      {
        id: 'file-1',
        name: 'architecture-spec-extremely-long-name-v2.pdf',
        mimeType: 'application/pdf',
      },
    ],
  }),
  getIndexedSources: vi.fn().mockResolvedValue({
    sources: [
      {
        key: 'https://docs.example.com/database-internals',
        source: 'https://docs.example.com/database-internals',
        type: 'web',
      },
    ],
  }),
  ingestFiles: vi.fn(),
  ingestUrl: vi.fn(),
  syncDrive: vi.fn(),
  unindexSource: vi.fn().mockResolvedValue({ message: 'Source unindexed successfully.' }),
  watchIngestionJob: vi.fn(),
}))

describe('KnowledgeBase Data Center', () => {
  afterEach(() => {
    vi.useRealTimers()
    cleanup()
    vi.clearAllMocks()
  })

  it('renders Data Center cards, indexed items, and Drive source controls', async () => {
    render(
      <MemoryRouter initialEntries={['/chat/data']}>
        <div className="embedded-data-center">
          <KnowledgeBase onToast={vi.fn()} />
        </div>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Knowledge Base & Sources' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Connect Google Drive' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Drop your files here' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Add Website URL' })).toBeTruthy()
    expect(await screen.findByText('https://docs.example.com/database-internals')).toBeTruthy()
    expect(await screen.findByText('architecture-spec-extremely-long-name-v2.pdf')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Unindex' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sync Selected (0)' })).toBeTruthy()
    expect(screen.queryByText('JavaScript Rendering')).toBeNull()
    expect(screen.queryByText('Recursive Crawling')).toBeNull()
    const sourcesIcon = document.querySelector('.sources-box-icon-wrap svg.sources-box-icon')
    expect(sourcesIcon).toBeTruthy()
    expect(sourcesIcon.getAttribute('viewBox')).toBe('0 0 192 192')
  })

  it('shows button loading while unindexing and shows Done state after completion', async () => {
    let resolveUnindex
    unindexSource.mockImplementationOnce(() => new Promise((resolve) => {
      resolveUnindex = resolve
    }))

    const { container } = render(
      <MemoryRouter initialEntries={['/chat/data']}>
        <div className="embedded-data-center">
          <KnowledgeBase onToast={vi.fn()} />
        </div>
      </MemoryRouter>,
    )

    const unindexButton = await screen.findByRole('button', { name: 'Unindex' })
    fireEvent.click(unindexButton)

    expect(screen.getByRole('heading', { name: 'Unindex source?' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Unindex' }))

    expect(unindexSource).toHaveBeenCalledWith('https://docs.example.com/database-internals')
    expect(container.querySelector('dialog.unindex-confirm-dialog .unindex-dialog-progress')).toBeNull()
    const dialogUnindexBtn = container.querySelector('dialog.unindex-confirm-dialog .unindex-dialog-btn.danger')
    expect(dialogUnindexBtn?.textContent).toContain('Unindexing...')
    expect(dialogUnindexBtn?.disabled).toBe(true)

    resolveUnindex({ message: 'Source unindexed successfully.' })

    expect(await screen.findByText('Unindexed from knowledge base')).toBeTruthy()
    expect(container.querySelector('.indexed-sources-box .unindex-status-card')).toBeNull()
    expect(container.querySelector('dialog.unindex-confirm-dialog .unindex-dialog-progress')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByText('Unindexed from knowledge base')).toBeNull()
  })

  it('auto-removes upload progress card shortly after upload completes', async () => {
    ingestFiles.mockResolvedValueOnce({
      message: 'Indexed 1 uploaded file(s).',
      sources: [{ display_name: 'notes.pdf' }],
    })

    const { container } = render(
      <MemoryRouter initialEntries={['/chat/data']}>
        <div className="embedded-data-center">
          <KnowledgeBase onToast={vi.fn()} />
        </div>
      </MemoryRouter>,
    )

    await screen.findByText('https://docs.example.com/database-internals')
    vi.useFakeTimers()

    const fileInput = container.querySelector('.upload-panel input[type="file"]')
    const file = new File(['hello'], 'notes.pdf', { type: 'application/pdf' })
    fireEvent.change(fileInput, { target: { files: [file] } })

    await act(async () => {
      await Promise.resolve()
    })

    expect(screen.getByText('Ready to ask questions')).toBeTruthy()

    await act(async () => {
      vi.advanceTimersByTime(1850)
    })

    expect(screen.queryByLabelText('Document upload progress')).toBeNull()
  })
})
