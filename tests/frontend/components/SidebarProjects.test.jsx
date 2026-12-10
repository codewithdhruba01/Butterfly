// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import SidebarProjects from '../../../frontend/src/components/ui/SidebarProjects.jsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('SidebarProjects', () => {
  it('uses only the header plus button when no projects exist', () => {
    const onOpenCreateProject = vi.fn()
    render(<SidebarProjects projects={[]} onOpenCreateProject={onOpenCreateProject} />)

    expect(screen.getByText('Projects')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'New project' })).toBeNull()
    const createBtn = screen.getByRole('button', { name: 'Create project' })
    fireEvent.focus(createBtn)
    expect(screen.getByRole('tooltip').textContent).toContain('New project')
    fireEvent.click(createBtn)
    expect(onOpenCreateProject).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('renders project folders, nested chats, active pill, and triggers project actions', () => {
    const projects = [
      { id: 'p1', name: 'AI Engineer', icon: 'folder' },
      { id: 'p2', name: 'Interview Prep', icon: 'terminal' },
    ]
    const threads = [
      { id: 't1', title: 'AI Engineer Definition' },
      { id: 't2', title: 'All-chat thread' },
    ]
    const onSelectProject = vi.fn()
    const onNewChatInProject = vi.fn()
    const onOpenProjectMenu = vi.fn()
    const openThread = vi.fn()

    const { container } = render(
      <SidebarProjects
        projects={projects}
        threads={threads}
        threadProjectMap={{ t1: 'p1' }}
        activeProjectId="p2"
        activeThreadId="t1"
        expandedProjectIds={new Set(['p1'])}
        onSelectProject={onSelectProject}
        onNewChatInProject={onNewChatInProject}
        onOpenProjectMenu={onOpenProjectMenu}
        openThread={openThread}
      />,
    )

    const activeRow = container.querySelector('.project-folder-row.is-active')
    expect(activeRow?.textContent).toContain('Interview Prep')

    expect(screen.getByText('AI Engineer Definition')).toBeTruthy()
    expect(screen.queryByText('All-chat thread')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'AI Engineer' }))
    expect(onSelectProject).toHaveBeenCalledWith('p1')

    fireEvent.click(screen.getByRole('button', { name: 'AI Engineer Definition' }))
    expect(openThread).toHaveBeenCalledWith('t1', 'p1')

    fireEvent.click(screen.getByRole('button', { name: 'New chat in Interview Prep' }))
    expect(onNewChatInProject).toHaveBeenCalledWith('p2')

    fireEvent.click(screen.getByRole('button', { name: 'Project options for AI Engineer' }))
    expect(onOpenProjectMenu).toHaveBeenCalledTimes(1)
  })
})
