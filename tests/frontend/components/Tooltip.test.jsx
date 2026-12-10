// @vitest-environment jsdom
import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import Sidebar from '../../../frontend/src/components/ui/Sidebar.jsx'
import ResponseActions from '../../../frontend/src/components/ResponseActions.jsx'
import UserMessageMeta from '../../../frontend/src/components/ui/UserMessageMeta.jsx'
import Tooltip from '../../../frontend/src/components/ui/Tooltip.jsx'

afterEach(() => {
  vi.useRealTimers()
  cleanup()
})

describe('Tooltip', () => {
  it.each(['top', 'bottom', 'left', 'right'])('renders positioned tooltip for position="%s" on focus and dismisses on Escape', (pos) => {
    render(
      <Tooltip content="New project" position={pos} delay={0}>
        <button type="button" aria-label="Create project">+</button>
      </Tooltip>,
    )

    const trigger = screen.getByRole('button', { name: 'Create project' })
    trigger.getBoundingClientRect = () => ({
      top: 240,
      left: 240,
      right: 272,
      bottom: 272,
      width: 32,
      height: 32,
    })

    fireEvent.focus(trigger)

    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.textContent).toContain('New project')
    expect(tooltip.getAttribute('data-position')).toBe(pos)
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('opens after hover delay and hides after pointer leaves', () => {
    vi.useFakeTimers()
    render(
      <Tooltip content="New project" position="right" delay={120}>
        <button type="button" aria-label="Create project">+</button>
      </Tooltip>,
    )

    const trigger = screen.getByRole('button', { name: 'Create project' })
    fireEvent.mouseEnter(trigger)
    expect(screen.queryByRole('tooltip')).toBeNull()

    act(() => {
      vi.advanceTimersByTime(125)
    })
    expect(screen.getByRole('tooltip').textContent).toContain('New project')

    fireEvent.mouseLeave(trigger)
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('wires position-wise tooltips across expanded and collapsed Sidebar icons', () => {
    const baseProps = {
      sidebarCollapsed: false,
      setSidebarCollapsed: vi.fn(),
      compactSidebarOpen: false,
      setCompactSidebarOpen: vi.fn(),
      appView: 'chat',
      activeThreadId: null,
      activeThread: null,
      sortedThreads: [{ id: 't1', title: 'Test Thread' }],
      pinnedThreads: [],
      unpinnedThreads: [{ id: 't1', title: 'Test Thread' }],
      pinnedThreadIds: new Set(),
      pinnedCollapsed: false,
      setPinnedCollapsed: vi.fn(),
      projects: [],
      threadProjectMap: {},
      projectsCollapsed: false,
      setProjectsCollapsed: vi.fn(),
      expandedProjectIds: new Set(),
      startNewChat: vi.fn(),
      openThread: vi.fn(),
      togglePinThread: vi.fn(),
      openThreadMenu: vi.fn(),
      user: { name: 'Dhrubaraj', email: 'dhruba@example.com' },
      displayName: 'Dhrubaraj',
      profileMenuOpen: false,
      setProfileMenuOpen: vi.fn(),
      openSettingsModal: vi.fn(),
      setSettingsModalOpen: vi.fn(),
      setFeedbackModalOpen: vi.fn(),
      handleLogout: vi.fn(),
      collapseOrCloseSidebar: vi.fn(),
      navigateFromSidebar: vi.fn(),
      navigate: vi.fn(),
      onOpenSearch: vi.fn(),
      onToast: vi.fn(),
      t: (key) => ({ newChat: 'New chat', plugins: 'Plugins', settings: 'Settings', yourChats: 'All' }[key] || key),
    }

    const { rerender } = render(
      <MemoryRouter>
        <Sidebar {...baseProps} />
      </MemoryRouter>,
    )

    fireEvent.focus(screen.getByRole('button', { name: 'Search chats' }))
    expect(screen.getByRole('tooltip').getAttribute('data-position')).toBe('bottom')
    expect(screen.getByRole('tooltip').textContent).toContain('Search chats')

    fireEvent.focus(screen.getByRole('button', { name: 'Settings' }))
    expect(screen.getByRole('tooltip').getAttribute('data-position')).toBe('top')
    expect(screen.getByRole('tooltip').textContent).toContain('Settings')

    fireEvent.focus(screen.getByRole('button', { name: 'Chat options for Test Thread' }))
    expect(screen.getByRole('tooltip').getAttribute('data-position')).toBe('right')
    expect(screen.getByRole('tooltip').textContent).toContain('Chat options')

    rerender(
      <MemoryRouter>
        <Sidebar {...baseProps} sidebarCollapsed />
      </MemoryRouter>,
    )

    fireEvent.focus(screen.getByRole('button', { name: 'Data Center' }))
    expect(screen.getByRole('tooltip').getAttribute('data-position')).toBe('right')
    expect(screen.getByRole('tooltip').textContent).toContain('Data Center')
  })

  it('wires bottom tooltips on Chat message actions', () => {
    render(
      <>
        <UserMessageMeta text="Query text" ts="12:00" />
        <ResponseActions text="Answer text" rating={null} canRate onRate={vi.fn()} />
      </>,
    )

    fireEvent.focus(screen.getByRole('button', { name: 'Copy query' }))
    expect(screen.getByRole('tooltip').getAttribute('data-position')).toBe('bottom')
    expect(screen.getByRole('tooltip').textContent).toContain('Copy')

    fireEvent.focus(screen.getByRole('button', { name: 'Like response' }))
    expect(screen.getByRole('tooltip').getAttribute('data-position')).toBe('bottom')
    expect(screen.getByRole('tooltip').textContent).toContain('Like')
  })
})
