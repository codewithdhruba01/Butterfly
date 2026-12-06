// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DocsPage from '../../../frontend/src/pages/DocsPage.jsx'

describe('documentation page', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('renders product documentation and navigates sections', () => {
    class Observer {
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', Observer)

    render(<MemoryRouter><DocsPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Introduction' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Turn scattered knowledge into grounded answers' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Contributing' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Code of Conduct' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Documentation' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Google Drive' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Installation' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Quickstart' })).toBeTruthy()

    const prevBtn = screen.getByRole('button', { name: 'Previous section' })
    const nextBtn = screen.getByRole('button', { name: 'Next section' })
    expect(prevBtn.disabled).toBe(true)
    expect(nextBtn.disabled).toBe(false)

    fireEvent.click(nextBtn)
    expect(screen.getByRole('heading', { name: 'Installation' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Previous section' }).disabled).toBe(false)

    const onThisPage = screen.getByRole('complementary', { name: 'On this page' })
    expect(within(onThisPage).getByText('On This Page')).toBeTruthy()
    expect(within(onThisPage).getByRole('link', { name: 'System Prerequisites' })).toBeTruthy()
    expect(within(onThisPage).getByRole('link', { name: '3. Backend Installation' })).toBeTruthy()
    expect(within(onThisPage).queryByRole('link', { name: 'Step 3.1: Create & Activate Virtual Environment' })).toBeNull()

    const mobileTocTrigger = screen.getByRole('button', { name: 'On This Page' })
    fireEvent.click(mobileTocTrigger)
    const mobileTocNav = screen.getByRole('navigation', { name: 'On this page headings' })
    expect(within(mobileTocNav).getByRole('link', { name: 'System Prerequisites' })).toBeTruthy()
    expect(within(mobileTocNav).queryByRole('link', { name: 'Step 3.1: Create & Activate Virtual Environment' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Previous section' }))
    expect(screen.getByRole('heading', { name: 'Introduction' })).toBeTruthy()
  })
})
