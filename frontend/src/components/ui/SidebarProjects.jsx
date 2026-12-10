import React from 'react'
import Tooltip from './Tooltip.jsx'
import {
  Asterisk,
  BarChart2,
  Blocks,
  BookOpen,
  Braces,
  Brain,
  Briefcase,
  CakeSlice,
  ChevronDown,
  CircleDollarSign,
  Compass,
  Dumbbell,
  FlaskConical,
  Flower2,
  Folder,
  Globe,
  GraduationCap,
  Heart,
  MoreHorizontal,
  Music,
  NotebookText,
  Palette,
  PawPrint,
  Pencil,
  PenTool,
  Plane,
  Plus,
  Scale,
  Sparkles,
  Sprout,
  SquareTerminal,
  Stethoscope,
  Wrench,
} from 'lucide-react'

const ICON_COMPONENTS = {
  folder: Folder,
  finance: CircleDollarSign,
  book: BookOpen,
  education: GraduationCap,
  writing: Pencil,
  design: PenTool,
  code: Braces,
  terminal: SquareTerminal,
  music: Music,
  food: CakeSlice,
  blocks: Blocks,
  palette: Palette,
  health: Stethoscope,
  star: Asterisk,
  mindfulness: Flower2,
  briefcase: Briefcase,
  analytics: BarChart2,
  compass: Compass,
  fitness: Dumbbell,
  notes: NotebookText,
  legal: Scale,
  globe: Globe,
  travel: Plane,
  tools: Wrench,
  pets: PawPrint,
  science: FlaskConical,
  brain: Brain,
  heart: Heart,
  growth: Sprout,
  sparkles: Sparkles,
}

export function ProjectIcon({ icon = 'folder', color, size = 17, className = '' }) {
  const IconComp = ICON_COMPONENTS[icon] || Folder
  return (
    <IconComp
      size={size}
      strokeWidth={1.85}
      className={className}
      style={color ? { color } : undefined}
      aria-hidden="true"
    />
  )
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

        <Tooltip content="New project" position="top">
          <button
            type="button"
            className="sidebar-projects-add-btn"
            onClick={() => onOpenCreateProject?.()}
            aria-label="Create project"
          >
            <Plus size={15} />
          </button>
        </Tooltip>
      </div>

      {!projectsCollapsed && projects.length > 0 && (
        <div className="sidebar-projects-list">
          {projects.map((project) => {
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
                      <ProjectIcon
                        icon={project.icon}
                        color={project.color}
                        size={17}
                        className="project-folder-icon"
                      />
                      <span className="project-folder-name">{project.name}</span>
                    </button>

                    <div className="project-folder-actions">
                      <Tooltip content={`New chat in ${project.name}`} position="top">
                        <button
                          type="button"
                          className="project-action-icon-btn"
                          aria-label={`New chat in ${project.name}`}
                          onClick={(event) => {
                            event.stopPropagation()
                            onNewChatInProject?.(project.id)
                          }}
                        >
                          <Plus size={14} />
                        </button>
                      </Tooltip>
                      <Tooltip content="Project options" position="right" disabled={projectMenu?.id === project.id}>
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
                      </Tooltip>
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
                          <Tooltip content="Chat options" position="right" disabled={threadMenu?.id === thread.id}>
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
                          </Tooltip>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
          })}
        </div>
      )}
    </div>
  )
}
