// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import ContextSection from '../../../frontend/src/components/landing/Context/ContextSection.jsx'

describe('ContextSection', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders the 3-branch hub architecture and 3 distinct dark node-wire context cards', () => {
    render(<ContextSection />)

    expect(
      screen.getByRole('heading', { name: /The context layer for\s*sources you already use/i }),
    ).toBeTruthy()
    expect(screen.getByText('Butterfly chat')).toBeTruthy()
    expect(screen.getByText('rag — pipeline')).toBeTruthy()
    expect(screen.queryByText('Knowledge Base')).toBeNull()
    expect(screen.getByText('Live Web & AI')).toBeTruthy()
    expect(screen.getByText('What cut our Q4 latency?')).toBeTruthy()
    expect(screen.getByText('Hybrid RAG')).toBeTruthy()
    expect(screen.getByText('DuckDuckGo')).toBeTruthy()
    expect(document.querySelectorAll('.context-win-card').length).toBe(3)
    expect(document.querySelectorAll('.context-branch-path').length).toBe(3)
    expect(document.querySelector('.context-win-dots')).toBeNull()
    expect(document.querySelector('.context-stage-chat')).toBeTruthy()
    expect(document.querySelector('.context-stage-rag')).toBeTruthy()
    expect(document.querySelector('.context-stage-web')).toBeTruthy()
  })
})
