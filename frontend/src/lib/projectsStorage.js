export const PROJECT_COLORS = [
  { id: 'default', label: 'White', value: '#f4f4f5' },
  { id: 'red', label: 'Coral', value: '#ff6b6b' },
  { id: 'orange', label: 'Orange', value: '#ff9248' },
  { id: 'yellow', label: 'Yellow', value: '#ffd43b' },
  { id: 'green', label: 'Green', value: '#4ade80' },
  { id: 'blue', label: 'Blue', value: '#3b82f6' },
  { id: 'purple', label: 'Purple', value: '#a78bfa' },
  { id: 'pink', label: 'Pink', value: '#f472b6' },
]

export const DEFAULT_PROJECT_COLOR = PROJECT_COLORS[0].value

export const PROJECT_ICON_OPTIONS = [
  { id: 'folder', label: 'Folder', keywords: 'folder project directory' },
  { id: 'finance', label: 'Finance', keywords: 'dollar money finance budget' },
  { id: 'book', label: 'Book', keywords: 'book docs reading study' },
  { id: 'education', label: 'Education', keywords: 'graduation school learn course' },
  { id: 'writing', label: 'Writing', keywords: 'pencil write draft blog' },
  { id: 'design', label: 'Design', keywords: 'pen tool vector design' },
  { id: 'code', label: 'Code', keywords: 'braces code programming dev' },
  { id: 'terminal', label: 'Terminal', keywords: 'terminal shell cli interview' },
  { id: 'music', label: 'Music', keywords: 'music audio sound song' },
  { id: 'food', label: 'Food', keywords: 'cake food recipe baking' },
  { id: 'blocks', label: 'Modules', keywords: 'blocks plugins system architecture' },
  { id: 'palette', label: 'Art', keywords: 'palette art creative color' },
  { id: 'health', label: 'Health', keywords: 'stethoscope medical doctor health' },
  { id: 'star', label: 'Important', keywords: 'asterisk highlight priority' },
  { id: 'mindfulness', label: 'Mindfulness', keywords: 'flower wellness meditation' },
  { id: 'briefcase', label: 'Work', keywords: 'briefcase work job business' },
  { id: 'analytics', label: 'Analytics', keywords: 'chart metrics data analytics' },
  { id: 'compass', label: 'Explore', keywords: 'compass travel map explore' },
  { id: 'fitness', label: 'Fitness', keywords: 'dumbbell workout gym fitness' },
  { id: 'notes', label: 'Notes', keywords: 'notebook notes journal' },
  { id: 'legal', label: 'Legal', keywords: 'scale law legal balance' },
  { id: 'globe', label: 'Web', keywords: 'globe web internet world' },
  { id: 'travel', label: 'Travel', keywords: 'plane trip flight travel' },
  { id: 'tools', label: 'Tools', keywords: 'wrench fix engineering tools' },
  { id: 'pets', label: 'Pets', keywords: 'paw pet animal' },
  { id: 'science', label: 'Science', keywords: 'flask lab chemistry research' },
  { id: 'brain', label: 'AI', keywords: 'brain ai ml intelligence' },
  { id: 'heart', label: 'Personal', keywords: 'heart personal favorites' },
  { id: 'growth', label: 'Growth', keywords: 'sprout plant garden growth' },
  { id: 'sparkles', label: 'Ideas', keywords: 'sparkles ideas magic' },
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

export function createProjectRecord({
  name,
  icon = 'folder',
  color = DEFAULT_PROJECT_COLOR,
  memoryMode = 'default',
  instructions = '',
}) {
  const cleanName = String(name || '').trim()
  if (!cleanName) return null
  const validIcon = PROJECT_ICON_OPTIONS.some((opt) => opt.id === icon) ? icon : 'folder'
  const validColor = PROJECT_COLORS.some((swatch) => swatch.value === color) ? color : DEFAULT_PROJECT_COLOR
  const id = typeof window !== 'undefined' && window.crypto?.randomUUID
    ? `proj_${window.crypto.randomUUID()}`
    : `proj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  return {
    id,
    name: cleanName,
    icon: validIcon,
    color: validColor,
    memoryMode: memoryMode === 'project' ? 'project' : 'default',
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
