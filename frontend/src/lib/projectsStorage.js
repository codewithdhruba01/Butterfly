export const PROJECT_ICON_OPTIONS = [
  { id: 'folder', label: 'Folder' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'code', label: 'Code' },
  { id: 'book', label: 'Research' },
  { id: 'briefcase', label: 'Work' },
  { id: 'sparkles', label: 'Ideas' },
]

export function getProjectsStorageKey(user) {
  return `butterfly_projects_v1:${user?.id || user?.email || 'user'}`
}

export function loadProjectsState(storageKey) {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || '{}')
    const projects = Array.isArray(raw?.projects)
      ? raw.projects.filter((item) => item && item.id && item.name)
      : []
    const validIds = new Set(projects.map((p) => p.id))
    const rawMap = raw?.threadProjectMap && typeof raw.threadProjectMap === 'object'
      ? raw.threadProjectMap
      : {}
    const threadProjectMap = {}
    for (const [threadId, projectId] of Object.entries(rawMap)) {
      if (threadId && validIds.has(projectId)) {
        threadProjectMap[threadId] = projectId
      }
    }
    const activeProjectId = raw?.activeProjectId && validIds.has(raw.activeProjectId)
      ? raw.activeProjectId
      : null
    return { projects, threadProjectMap, activeProjectId }
  } catch {
    return { projects: [], threadProjectMap: {}, activeProjectId: null }
  }
}

export function saveProjectsState(storageKey, state) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      projects: state?.projects || [],
      threadProjectMap: state?.threadProjectMap || {},
      activeProjectId: state?.activeProjectId || null,
    }))
  } catch (err) {
    console.error('Failed to save projects state:', err)
  }
}

export function createProjectRecord({ name, icon = 'folder', instructions = '' }) {
  const cleanName = String(name || '').trim()
  if (!cleanName) return null
  const validIcon = PROJECT_ICON_OPTIONS.some((opt) => opt.id === icon) ? icon : 'folder'
  const id = typeof window !== 'undefined' && window.crypto?.randomUUID
    ? `proj_${window.crypto.randomUUID()}`
    : `proj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  return {
    id,
    name: cleanName,
    icon: validIcon,
    instructions: String(instructions || '').trim(),
    createdAt: Date.now(),
  }
}

export function assignThreadToProject(threadProjectMap, threadId, projectId) {
  if (!threadId) return threadProjectMap || {}
  const next = { ...(threadProjectMap || {}) }
  if (!projectId) {
    delete next[threadId]
  } else {
    next[threadId] = projectId
  }
  return next
}

export function removeThreadAssignments(threadProjectMap, threadIds) {
  if (!threadProjectMap || !threadIds?.length) return threadProjectMap || {}
  const removeSet = new Set(threadIds)
  const next = {}
  for (const [tid, pid] of Object.entries(threadProjectMap)) {
    if (!removeSet.has(tid)) {
      next[tid] = pid
    }
  }
  return next
}

export function deleteProjectFromState(state, projectId) {
  const projects = (state?.projects || []).filter((p) => p.id !== projectId)
  const nextMap = {}
  for (const [tid, pid] of Object.entries(state?.threadProjectMap || {})) {
    if (pid !== projectId) {
      nextMap[tid] = pid
    }
  }
  return {
    projects,
    threadProjectMap: nextMap,
    activeProjectId: state?.activeProjectId === projectId ? null : state?.activeProjectId || null,
  }
}
