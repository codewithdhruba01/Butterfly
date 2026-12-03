// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import {
  assignThreadToProject,
  createProjectRecord,
  deleteProjectFromState,
  loadProjectsState,
  removeThreadAssignments,
  saveProjectsState,
} from '../../../frontend/src/lib/projectsStorage.js'

afterEach(() => {
  localStorage.clear()
})

describe('projectsStorage helpers', () => {
  it('creates, persists, assigns, and deletes projects without losing thread IDs', () => {
    const key = 'butterfly_projects_v1:alice'
    const proj1 = createProjectRecord({ name: 'AI Engineer', icon: 'folder', color: '#3b82f6' })
    const proj2 = createProjectRecord({ name: 'Interview Prep', icon: 'terminal', color: '#4ade80', memoryMode: 'project' })

    expect(proj1?.name).toBe('AI Engineer')
    expect(proj1?.color).toBe('#3b82f6')
    expect(proj2?.icon).toBe('terminal')
    expect(proj2?.memoryMode).toBe('project')

    let map = assignThreadToProject({}, 'thread-1', proj1.id)
    map = assignThreadToProject(map, 'thread-2', proj2.id)

    saveProjectsState(key, {
      projects: [proj1, proj2],
      threadProjectMap: map,
      activeProjectId: proj2.id,
    })

    const loaded = loadProjectsState(key)
    expect(loaded.projects).toHaveLength(2)
    expect(loaded.threadProjectMap['thread-1']).toBe(proj1.id)
    expect(loaded.activeProjectId).toBe(proj2.id)

    const pruned = removeThreadAssignments(loaded.threadProjectMap, ['thread-1'])
    expect(pruned['thread-1']).toBeUndefined()
    expect(pruned['thread-2']).toBe(proj2.id)

    const afterDelete = deleteProjectFromState(
      { projects: loaded.projects, threadProjectMap: pruned, activeProjectId: proj2.id },
      proj2.id,
    )
    expect(afterDelete.projects.map((p) => p.id)).toEqual([proj1.id])
    expect(afterDelete.threadProjectMap['thread-2']).toBeUndefined()
    expect(afterDelete.activeProjectId).toBeNull()
  })
})
