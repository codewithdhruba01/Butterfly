// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import FrequentlyAskedQuestions from '../../../frontend/src/components/landing/FAQ/FrequentlyAskedQuestions.jsx'

afterEach(() => {
  cleanup()
})

describe('FrequentlyAskedQuestions', () => {
  it('renders centered minimalist FAQ layout and toggles accordion items', () => {
    render(<FrequentlyAskedQuestions />)

    expect(screen.getByRole('heading', { name: 'Questions, answered' })).toBeTruthy()

    const firstTrigger = screen.getByRole('button', {
      name: /What data sources can I connect to Butterfly\?/i,
    })
    const secondTrigger = screen.getByRole('button', {
      name: /How does Butterfly cite sources and prevent hallucinations\?/i,
    })

    expect(firstTrigger.getAttribute('aria-expanded')).toBe('false')
    expect(secondTrigger.getAttribute('aria-expanded')).toBe('false')
    expect(firstTrigger.querySelector('.faq-icon-plus')).toBeTruthy()
    expect(firstTrigger.querySelector('path[d="M2.5 4.25L6 7.75L9.5 4.25H2.5Z"]')).toBeNull()

    fireEvent.click(secondTrigger)
    expect(firstTrigger.getAttribute('aria-expanded')).toBe('false')
    expect(secondTrigger.getAttribute('aria-expanded')).toBe('true')

    fireEvent.click(secondTrigger)
    expect(secondTrigger.getAttribute('aria-expanded')).toBe('false')
  })
})
