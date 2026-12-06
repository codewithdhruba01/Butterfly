// @vitest-environment jsdom
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import SettingsModal from '../../../frontend/src/components/SettingsModal.jsx'
import { I18nProvider } from '../../../frontend/src/lib/i18n.jsx'

vi.mock('@/api', () => ({
  API_BASE: '',
  getThreadMessages: vi.fn().mockResolvedValue({ messages: [] }),
  syncDrive: vi.fn().mockResolvedValue({ files_indexed: 0 }),
}))

describe('SettingsModal', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('renders tabs, cards, search filtering, and close controls cleanly', () => {
    const onClose = vi.fn()
    render(
      <I18nProvider>
        <SettingsModal
          isOpen
          initialTab="general"
          onClose={onClose}
          user={{ id: 'u1', name: 'Dhrubaraj Pati', email: 'dhruba@example.com' }}
          onClearHistory={vi.fn()}
          onToast={vi.fn()}
          onNavigateData={vi.fn()}
          onLogout={vi.fn()}
        />
      </I18nProvider>,
    )

    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByPlaceholderText('Search settings')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Account/i }))
    expect(screen.getAllByText('dhruba@example.com').length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /About Butterfly/i }))
    expect(screen.getAllByText(/Butterfly/i).length).toBeGreaterThan(0)

    fireEvent.change(screen.getByPlaceholderText('Search settings'), { target: { value: 'drive' } })
    expect(screen.getByRole('button', { name: /Data Controls/i })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Close settings' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
