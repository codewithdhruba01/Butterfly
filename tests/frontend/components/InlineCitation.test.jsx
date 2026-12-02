// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import InlineCitation from '../../../frontend/src/components/InlineCitation.jsx'

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})

const webSource = {
  index: 1,
  type: 'web',
  title: 'Great animations',
  link: 'https://emilkowal.ski/ui/great-animations',
  source: 'https://emilkowal.ski/ui/great-animations',
  text: 'UI motion should be fast, mostly under 300ms, with an ease-out curve.',
}

const secondSource = {
  index: 2,
  type: 'web',
  title: 'Animations and performance',
  link: 'https://web.dev/articles/animations-guide',
  source: 'https://web.dev/articles/animations-guide',
  text: 'Animate only transform and opacity to stay on the compositor.',
}

describe('InlineCitation', () => {
  it('renders monogram pill for single citation and opens hovercard preview', () => {
    const onHoverCitation = vi.fn()
    render(<InlineCitation sources={[webSource]} messageId="msg-1" onHoverCitation={onHoverCitation} />)

    const trigger = screen.getByRole('button', { name: /Source emilkowal\.ski/i })
    expect(trigger.querySelector('.citation-pill-avatar')?.textContent).toBe('E')
    expect(trigger.querySelector('.citation-pill-label')?.textContent).toBe('emilkowal.ski')
    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.mouseEnter(trigger.parentElement)
    expect(onHoverCitation).toHaveBeenCalledWith({ messageId: 'msg-1', sourceIndex: 1 })
    const card = screen.getByRole('dialog', { name: 'Great animations' })
    expect(card).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Great animations' }).getAttribute('href')).toBe(
      'https://emilkowal.ski/ui/great-animations',
    )
    expect(screen.getByText(/UI motion should be fast/)).toBeTruthy()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('groups consecutive citations with +N counter and supports paging inside hovercard', () => {
    render(<InlineCitation sources={[webSource, secondSource]} messageId="msg-1" />)

    const trigger = screen.getByRole('button', { name: /Source emilkowal\.ski and 1 more/i })
    expect(trigger.querySelector('.citation-pill-extra')?.textContent).toBe('+1')

    fireEvent.click(trigger)
    expect(screen.getByRole('dialog', { name: 'Great animations' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Next cited source' }))
    expect(screen.getByRole('dialog', { name: 'Animations and performance' })).toBeTruthy()
  })
})
