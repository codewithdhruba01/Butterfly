// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import ContextSection from '../../../frontend/src/components/landing/Context/ContextSection.jsx'

describe('ContextSection', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders the hub architecture and all 4 frosted context cards', () => {
    render(<ContextSection />)

    expect(
      screen.getByRole('heading', { name: /The context layer for\s*sources you already use/i }),
    ).toBeTruthy()
    expect(screen.getByText('Butterfly chat')).toBeTruthy()
    expect(screen.getByText('rag — pipeline')).toBeTruthy()
    expect(screen.getByText('Knowledge Base')).toBeTruthy()
    expect(screen.getByText('Live Web & AI')).toBeTruthy()
    expect(document.querySelectorAll('.context-win-card').length).toBe(4)
    expect(document.querySelectorAll('.context-win-surface').length).toBe(4)
  })
})
