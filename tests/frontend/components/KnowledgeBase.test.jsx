// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import KnowledgeBase from '../../../frontend/src/pages/KnowledgeBase.jsx'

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
  unindexSource: vi.fn(),
  watchIngestionJob: vi.fn(),
}))

describe('KnowledgeBase Data Center', () => {
  afterEach(() => {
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
})
