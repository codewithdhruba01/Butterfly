import React from 'react'
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  Code2,
  Folder,
  FolderPlus,
  MoreHorizontal,
  Plus,
  Sparkles,
  SquareTerminal,
} from 'lucide-react'

export function ProjectIcon({ icon = 'folder', size = 17, className = '' }) {
  switch (icon) {
    case 'terminal':
      return <SquareTerminal size={size} strokeWidth={1.85} className={className} aria-hidden="true" />
    case 'code':
      return <Code2 size={size} strokeWidth={1.85} className={className} aria-hidden="true" />
    case 'book':
      return <BookOpen size={size} strokeWidth={1.85} className={className} aria-hidden="true" />
    case 'briefcase':
      return <Briefcase size={size} strokeWidth={1.85} className={className} aria-hidden="true" />
    case 'sparkles':
      return <Sparkles size={size} strokeWidth={1.85} className={className} aria-hidden="true" />
    case 'folder':
    default:
      return <Folder size={size} strokeWidth={1.85} className={className} aria-hidden="true" />
  }
}

export default function SidebarProjects({
  projects = [],
  threads = [],
  threadProjectMap = {},
  activeProjectId = null,
  activeThreadId = null,
  projectsCollapsed = false,
  setProjectsCollapsed,
  expandedProjectIds = new Set(),
  onSelectProject,
  onNewChatInProject,
  onOpenCreateProject,
  onOpenProjectMenu,
  projectMenu,
  openThread,
  openThreadMenu,
  threadMenu,
}) {
  return (
    <div className="sidebar-projects-section">
      <div className="sidebar-projects-header-row">
        <button
          type="button"
          className="chat-sidebar-section-title pinned-section-header sidebar-projects-toggle"
          onClick={() => setProjectsCollapsed?.((prev) => !prev)}
          aria-expanded={!projectsCollapsed}
        >
          <span>Projects</span>
          <ChevronDown
            size={14}
            className={`pinned-header-chevron ${projectsCollapsed ? 'is-collapsed' : ''}`}
          />
        </button>

        <button
          type="button"
          className="sidebar-projects-add-btn"
          onClick={() => onOpenCreateProject?.()}
          aria-label="Create project"
          title="New project"
        >
          <Plus size={15} />
        </button>
      </div>

      {!projectsCollapsed && (
        <div className="sidebar-projects-list">
          {projects.length === 0 ? (
            <button
              type="button"
              className="project-empty-create-btn"
              onClick={() => onOpenCreateProject?.()}
            >
              <FolderPlus size={16} strokeWidth={1.85} aria-hidden="true" />
              <span>New project</span>
            </button>
          ) : (
            projects.map((project) => {
              const projectThreads = threads.filter(
                (thread) => threadProjectMap[thread.id] === project.id,
              )
              const isExpanded = expandedProjectIds.has(project.id)
              const isProjectActive = activeProjectId === project.id

              return (
                <div key={project.id} className="project-group">
                  <div className={`project-folder-row ${isProjectActive ? 'is-active' : ''}`}>
                    <button
                      type="button"
                      className="project-folder-btn"
                      onClick={() => onSelectProject?.(project.id)}
                      aria-expanded={projectThreads.length > 0 ? isExpanded : undefined}
                      title={project.name}
                    >
                      <ProjectIcon icon={project.icon} size={17} className="project-folder-icon" />
                      <span className="project-folder-name">{project.name}</span>
                    </button>

                    <div className="project-folder-actions">
                      <button
                        type="button"
                        className="project-action-icon-btn"
                        aria-label={`New chat in ${project.name}`}
                        title={`New chat in ${project.name}`}
                        onClick={(event) => {
                          event.stopPropagation()
                          onNewChatInProject?.(project.id)
                        }}
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        className="project-action-icon-btn"
                        aria-label={`Project options for ${project.name}`}
                        aria-haspopup="menu"
                        aria-expanded={projectMenu?.id === project.id}
                        onClick={(event) => onOpenProjectMenu?.(event, project)}
                      >
                        <MoreHorizontal size={15} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && projectThreads.length > 0 && (
                    <div className="project-threads-list">
                      {projectThreads.map((thread) => (
                        <div
                          key={`proj-thread-${thread.id}`}
                          className={`history-item project-thread-item ${thread.id === activeThreadId ? 'active' : ''}`}
                        >
                          <button
                            type="button"
                            className={`history-btn project-thread-btn ${thread.id === activeThreadId ? 'active' : ''}`}
                            onClick={() => openThread?.(thread.id, project.id)}
                            title={thread.title || 'New Chat'}
                          >
                            <span className="history-title-text">{thread.title || 'New Chat'}</span>
                          </button>
                          <button
                            type="button"
                            className="history-options-btn"
                            aria-label={`Chat options for ${thread.title || 'New Chat'}`}
                            aria-haspopup="menu"
                            aria-expanded={threadMenu?.id === thread.id}
                            onClick={(event) => openThreadMenu?.(event, thread)}
                          >
                            <MoreHorizontal size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
