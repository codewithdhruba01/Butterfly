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
  it('renders dark scenic CTA banner linking to Workspace', () => {
    const { container } = render(
      <MemoryRouter>
        <IntegrationCTA />
      </MemoryRouter>,
    )

    expect(container.querySelector('.integration-cta-section')?.getAttribute('data-nav-theme')).toBe('dark')
    expect(
      screen.getByRole('heading', { name: 'Start Grounding Without Limits' }),
    ).toBeTruthy()
    const ctaLink = screen.getByRole('link', { name: 'Open Workspace' })
    expect(ctaLink.getAttribute('href')).toBe('/chat')
  })

  it('renders 4-column dark Footer with sitemap, resources, and newsletter form', () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    )

    expect(container.querySelector('.site-footer')?.getAttribute('data-nav-theme')).toBe('dark')

    expect(screen.getByText('SITE MAP')).toBeTruthy()
    expect(screen.getByText('RESOURCES')).toBeTruthy()
    expect(screen.getByText('JOIN US')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Terms of Use' }).getAttribute('href')).toBe('/terms')
    expect(screen.getByRole('link', { name: 'Privacy Policy' }).getAttribute('href')).toBe('/privacy')
    expect(screen.getByRole('link', { name: 'Cookie Policy' }).getAttribute('href')).toBe('/cookies')
    expect(screen.getByRole('link', { name: 'Sitemap' }).getAttribute('href')).toBe('/sitemap.xml')
    expect(screen.getByRole('link', { name: 'llm.txt' }).getAttribute('href')).toBe('/llm.txt')
    expect(screen.getByRole('link', { name: 'GitHub' }).querySelector('svg')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'X (Twitter)' }).querySelector('svg')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'LinkedIn' }).querySelector('svg')).toBeTruthy()
    expect(screen.getByText(/Develop & Design -/i)).toBeTruthy()
    const creditLink = screen.getByRole('link', { name: 'Dhrubaraj Pati' })
    expect(creditLink.getAttribute('href')).toBe('https://codewithdhruba.in/')
    expect(creditLink.getAttribute('target')).toBe('_blank')
    expect(creditLink.getAttribute('rel')).toBe('noopener noreferrer')
    expect(screen.getByText('© 2026 Butterfly. All rights reserved.')).toBeTruthy()

    const emailInput = screen.getByLabelText('Email address')
    fireEvent.change(emailInput, { target: { value: 'user@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }))
    expect(screen.getByRole('button', { name: 'Subscribed!' })).toBeTruthy()
  })
})
