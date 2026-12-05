// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import FrequentlyAskedQuestions from '../../../frontend/src/components/landing/FAQ/FrequentlyAskedQuestions.jsx'

afterEach(() => {
  cleanup()
})

describe('FrequentlyAskedQuestions', () => {
  it('renders dark split FAQ layout with workspace CTA and toggles accordion items', () => {
    render(
      <MemoryRouter>
        <FrequentlyAskedQuestions />
      </MemoryRouter>,
    )

    expect(screen.getByText('FAQs')).toBeTruthy()
    expect(screen.getByRole('heading', { name: /Frequently Asked\s*Questions/i })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open Workspace' }).getAttribute('href')).toBe('/chat')

    const firstTrigger = screen.getByRole('button', {
      name: /What data sources can I connect to Butterfly\?/i,
    })
    const secondTrigger = screen.getByRole('button', {
      name: /How does Butterfly cite sources and prevent hallucinations\?/i,
    })

    expect(firstTrigger.getAttribute('aria-expanded')).toBe('true')
    expect(secondTrigger.getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(secondTrigger)
    expect(firstTrigger.getAttribute('aria-expanded')).toBe('false')
    expect(secondTrigger.getAttribute('aria-expanded')).toBe('true')
  })
})
