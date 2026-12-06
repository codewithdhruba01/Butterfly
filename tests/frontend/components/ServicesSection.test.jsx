// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import ServicesSection from '../../../frontend/src/components/landing/Services/ServicesSection.jsx'

describe('ServicesSection bento grid', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('renders Butterfly editorial heading and three project bento cards', () => {
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', Observer)

    render(<ServicesSection />)

    expect(
      screen.getByRole('heading', { name: 'Knowledge that retrieves as fast as you ask' }),
    ).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Query every indexed source' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Hybrid search that never drifts' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Every citation in one queue' })).toBeTruthy()

    expect(screen.getByText('Recent sources')).toBeTruthy()
    expect(screen.getByText('retrieval/pipeline.json')).toBeTruthy()
    expect(screen.getByText('Grounded answer is ready')).toBeTruthy()
  })
})
