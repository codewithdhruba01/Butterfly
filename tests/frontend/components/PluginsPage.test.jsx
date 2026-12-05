// @vitest-environment jsdom
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import PluginsPage from '../../../frontend/src/pages/PluginsPage.jsx'

beforeEach(() => {
  localStorage.clear()
  HTMLDialogElement.prototype.showModal = vi.fn(function showModalMock() {
    this.setAttribute('open', '')
  })
  HTMLDialogElement.prototype.close = vi.fn(function closeMock() {
    this.removeAttribute('open')
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('PluginsPage', () => {
  it('renders featured showcase card and Google Workspace 2-column rows', () => {
    const onToast = vi.fn()
    render(<PluginsPage onToast={onToast} />)

    expect(screen.getByRole('heading', { name: 'Plugins & Tools' })).toBeTruthy()
    expect(screen.getByText('Featured')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Google Workspace' })).toBeTruthy()

    for (const label of [
      'Google Docs',
      'Google Sheets',
      'Google Slides',
      'Google Drive',
      'Google Calendar',
      'Gmail',
    ]) {
      expect(screen.getByText(label)).toBeTruthy()
    }

    fireEvent.click(screen.getByRole('button', { name: 'Preview featured plugin Google Sheets' }))
    const featuredRegion = screen.getByRole('region', { name: 'Featured plugin' })
    expect(within(featuredRegion).getByRole('button', { name: 'Install Google Sheets' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Install Google Docs' }))
    expect(onToast).toHaveBeenCalledWith({
      type: 'success',
      message: 'Google Docs installed successfully!',
    })
    expect(JSON.parse(localStorage.getItem('butterfly_installed_plugins'))).toContain('google-docs')
  })

  it('opens the details dialog and supports search filtering', () => {
    render(<PluginsPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Details' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Canva Creative Studio' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Close plugin details' }))
    expect(screen.queryByRole('heading', { level: 1, name: 'Canva Creative Studio' })).toBeNull()

    const search = screen.getByPlaceholderText('Search plugins and tools...')
    fireEvent.change(search, { target: { value: 'Gmail' } })
    expect(screen.getByText('Gmail')).toBeTruthy()
    expect(screen.queryByText('Google Docs')).toBeNull()

    fireEvent.change(search, { target: { value: 'nonexistent-plugin-xyz' } })
    expect(screen.getByText('No plugins found')).toBeTruthy()
  })
})
