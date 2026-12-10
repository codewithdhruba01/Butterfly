// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import Tooltip from '../../../frontend/src/components/ui/Tooltip.jsx'

afterEach(() => {
  vi.useRealTimers()
  cleanup()
})

describe('Tooltip', () => {
  it.each(['top', 'bottom', 'left', 'right'])('renders positioned tooltip for position="%s" on focus and dismisses on Escape', (pos) => {
    render(
      <Tooltip content="New project" position={pos} delay={0}>
        <button type="button" aria-label="Create project">+</button>
      </Tooltip>,
    )

    const trigger = screen.getByRole('button', { name: 'Create project' })
    trigger.getBoundingClientRect = () => ({
      top: 240,
      left: 240,
      right: 272,
      bottom: 272,
      width: 32,
      height: 32,
    })

    fireEvent.focus(trigger)

    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.textContent).toContain('New project')
    expect(tooltip.getAttribute('data-position')).toBe(pos)
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('opens after hover delay and hides after pointer leaves', () => {
    vi.useFakeTimers()
    render(
      <Tooltip content="New project" position="right" delay={120}>
        <button type="button" aria-label="Create project">+</button>
      </Tooltip>,
    )

    const trigger = screen.getByRole('button', { name: 'Create project' })
    fireEvent.mouseEnter(trigger)
    expect(screen.queryByRole('tooltip')).toBeNull()

    act(() => {
      vi.advanceTimersByTime(125)
    })
    expect(screen.getByRole('tooltip').textContent).toContain('New project')

    fireEvent.mouseLeave(trigger)
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(screen.queryByRole('tooltip')).toBeNull()
  })
})
