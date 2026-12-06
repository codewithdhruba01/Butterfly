// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import IntegrationCTA from '../../../frontend/src/components/landing/CTA/IntegrationCTA.jsx'
import Footer from '../../../frontend/src/layout/Footer.jsx'

afterEach(() => {
  cleanup()
})

describe('IntegrationCTA and Footer redesign', () => {
  it('renders scenic light CTA banner linking to Workspace', () => {
    render(
      <MemoryRouter>
        <IntegrationCTA />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Start Grounding Without Limits' }),
    ).toBeTruthy()
    const ctaLink = screen.getByRole('link', { name: 'Open Workspace' })
    expect(ctaLink.getAttribute('href')).toBe('/chat')
  })

  it('renders 4-column minimalist Footer with sitemap, resources, and newsletter form', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    )

    expect(screen.getByText('SITE MAP')).toBeTruthy()
    expect(screen.getByText('RESOURCES')).toBeTruthy()
    expect(screen.getByText('JOIN US')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Terms of Use' }).getAttribute('href')).toBe('/terms')
    expect(screen.getByRole('link', { name: 'Privacy Policy' }).getAttribute('href')).toBe('/privacy')
    expect(screen.getByRole('link', { name: 'Cookie Policy' }).getAttribute('href')).toBe('/cookies')
    expect(screen.getByText('© 2026 Butterfly. All rights reserved.')).toBeTruthy()

    const emailInput = screen.getByLabelText('Email address')
    fireEvent.change(emailInput, { target: { value: 'user@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }))
    expect(screen.getByRole('button', { name: 'Subscribed!' })).toBeTruthy()
  })
})
