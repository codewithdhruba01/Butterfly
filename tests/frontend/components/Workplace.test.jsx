// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Workplace from '../../../frontend/src/components/landing/Workplace/Workplace.jsx'

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Workplace Hero Chat Demo', () => {
  it('renders Chat page shell with sidebar sections, citations, sources pill, and interactive demo messaging', () => {
    const { container } = render(<Workplace />)

    const demoShell = container.querySelector('.premium-chat-demo.chat-page.demo-chat-page')
    expect(demoShell).toBeTruthy()
    expect(container.querySelector('.chat-sidebar')).toBeTruthy()

    // Active thread renders user bubble, citation pills, source pill, and action buttons
    expect(screen.getAllByText('Q4 system reliability & RAG audit').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText('Summarize our Q4 latency bottlenecks and fixes')).toBeTruthy()
    expect(container.querySelector('.citation-pill')).toBeTruthy()
    expect(screen.getByRole('button', { name: '2 sources' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Like response' })).toBeTruthy()

    // Expand sources pill to view document list
    fireEvent.click(screen.getByRole('button', { name: '2 sources' }))
    expect(screen.getAllByText('Benchmark_Report_Q4.pdf').length).toBeGreaterThanOrEqual(1)

    // Switch to New chat greeting view
    fireEvent.click(container.querySelector('.new-chat-pill'))
    expect(screen.getByRole('heading', { name: 'How can I help, Dhrubaraj?' })).toBeTruthy()

    // Submit a demo query using the Gemini-style capsule composer
    const input = screen.getByLabelText('Ask anything')
    fireEvent.change(input, { target: { value: 'Summarize deployment setup' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))

    expect(screen.getAllByText('Summarize deployment setup').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(/Grounded synthesis for "Summarize deployment setup"/i)).toBeTruthy()
  })

  it('collapses sidebar into the real Chat icon rail on desktop', () => {
    const { container } = render(<Workplace />)

    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    expect(container.querySelector('.chat-collapsed-rail')).toBeTruthy()
    expect(container.querySelector('.chat-sidebar')).toBeFalsy()

    fireEvent.click(container.querySelector('.rail-logo'))
    expect(container.querySelector('.chat-sidebar')).toBeTruthy()
  })
})
