// @vitest-environment jsdom
import React, { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import ProjectModal from '../../../frontend/src/components/ui/ProjectModal.jsx'
import { DEFAULT_PROJECT_COLOR } from '../../../frontend/src/lib/projectsStorage.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function ModalHarness({ onSubmit }) {
  const [dialog, setDialog] = useState({
    mode: 'create',
    name: '',
    icon: 'folder',
    color: DEFAULT_PROJECT_COLOR,
    memoryMode: 'default',
  })
  return (
    <ProjectModal
      projectDialog={dialog}
      setProjectDialog={setDialog}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(dialog)
      }}
    />
  )
}

describe('ProjectModal', () => {
  it('supports icon search, color swatch selection, memory mode, and project submission', () => {
    const onSubmit = vi.fn()
    render(<ModalHarness onSubmit={onSubmit} />)

    const submitBtn = screen.getByRole('button', { name: 'Create project' })
    expect(submitBtn.disabled).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Choose project icon' }))
    const search = screen.getByPlaceholderText('Search icons')
    expect(search).toBeTruthy()

    fireEvent.click(screen.getByRole('radio', { name: 'Blue color' }))

    fireEvent.change(search, { target: { value: 'flight' } })
    const planeIcon = screen.getByRole('radio', { name: 'Travel' })
    expect(screen.queryByRole('radio', { name: 'Music' })).toBeNull()
    fireEvent.click(planeIcon)

    expect(screen.queryByPlaceholderText('Search icons')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Default memory/i }))
    fireEvent.click(screen.getByRole('menuitemradio', { name: /Project-only memory/i }))
    expect(screen.getByRole('button', { name: /Project-only memory/i })).toBeTruthy()

    fireEvent.change(screen.getByPlaceholderText('Copenhagen Trip'), {
      target: { value: 'Copenhagen Trip' },
    })
    expect(submitBtn.disabled).toBe(false)

    fireEvent.click(submitBtn)
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Copenhagen Trip',
        icon: 'travel',
        color: '#3b82f6',
        memoryMode: 'project',
      }),
    )
  })
})
