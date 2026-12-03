import React from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Filter,
  FolderInput,
  Info,
  LogOut,
  MessageSquareHeart,
  MessageSquarePlus,
  MoreHorizontal,
  Pencil,
  Pin,
  PinOff,
  Settings,
  Trash2,
} from 'lucide-react'
import DatabaseIcon from '../icons/Database.jsx'
import PluginsIcon from '../icons/Plugins.jsx'
import SearchIcon from '../icons/Search.jsx'
import SidebarIcon from '../icons/Sidebar.jsx'
import WrittingIcon from '../icons/Writting.jsx'
import SidebarProjects from './SidebarProjects.jsx'
import UserAvatar from './UserAvatar.jsx'

export default function Sidebar({
  sidebarCollapsed,
  setSidebarCollapsed,
  compactSidebarOpen,
  setCompactSidebarOpen,
  appView,
  activeThreadId,
  activeThread,
  sortedThreads = [],
  pinnedThreads = [],
  unpinnedThreads = [],
  pinnedThreadIds = new Set(),
  pinnedCollapsed,
  setPinnedCollapsed,
  projects = [],
  threadProjectMap = {},
  activeProjectId = null,
  projectsCollapsed = false,
  setProjectsCollapsed,
  expandedProjectIds = new Set(),
  onSelectProject,
  onNewChatInProject,
  onOpenCreateProject,
  onOpenProjectMenu,
  projectMenu,
  setProjectMenu,
  projectMenuRef,
  onOpenRenameProject,
  onOpenDeleteProject,
  onOpenMoveToProject,
  startNewChat,
  openThread,
  togglePinThread,
  threadMenu,
  setThreadMenu,
  openThreadMenu,
  threadMenuRef,
  setRenameDialog,
  setDeleteDialog,
  user,
  displayName,
  profileMenuOpen,
  setProfileMenuOpen,
  openSettingsModal,
  setSettingsModalOpen,
  setFeedbackModalOpen,
  handleLogout,
  collapseOrCloseSidebar,
  navigateFromSidebar,
  navigate,
  onOpenSearch,
  onToast,
  t,
}) {
  return (
    <>
      {/* Mobile/Compact backdrop */}
      {compactSidebarOpen && (
        <button
          className="compact-sidebar-backdrop"
          type="button"
          onClick={() => setCompactSidebarOpen(false)}
          aria-label="Close sidebar"
          tabIndex={-1}
        />
      )}

      {/* Collapsed Rail Navigation */}
      {sidebarCollapsed && (
        <aside
          className="chat-collapsed-rail"
          onClick={(e) => {
            if (e.target === e.currentTarget || e.target.classList.contains('rail-spacer')) {
              setSidebarCollapsed(false)
            }
          }}
        >
          <button
            className="rail-logo"
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            aria-label="Open sidebar"
            title="Open sidebar"
          >
            <img src="/butterflylogo.png" alt="Butterfly logo" className="rail-logo-img" />
            <SidebarIcon size={18} className="rail-open-icon" style={{ transform: 'scaleX(-1)' }} />
          </button>

          <button
            className={`rail-icon-btn ${appView === 'chat' && !activeThreadId ? 'active' : ''}`}
            type="button"
            onClick={startNewChat}
            aria-label={t('newChat') || 'New chat'}
            title={t('newChat') || 'New chat'}
          >
            <WrittingIcon size={17} />
          </button>

          <button
            className="rail-icon-btn"
            type="button"
            onClick={() => onOpenSearch?.()}
            aria-label="Search chats"
            title="Search chats (Ctrl+K)"
          >
            <SearchIcon size={17} />
          </button>

          <button
            className={`rail-icon-btn ${appView === 'data' ? 'active' : ''}`}
            type="button"
            onClick={() => navigate('/chat/data')}
            aria-label="Data Center"
            title="Data Center"
          >
            <DatabaseIcon size={17} />
          </button>

          <button
            className={`rail-icon-btn ${appView === 'plugins' ? 'active' : ''}`}
            type="button"
            onClick={() => navigate('/chat/plugins')}
            aria-label={t('plugins') || 'Plugins'}
            title={t('plugins') || 'Plugins'}
          >
            <PluginsIcon size={17} />
          </button>

          <div
            className="rail-spacer"
            onClick={() => setSidebarCollapsed(false)}
            title="Click to open sidebar"
          />

          <div className="rail-profile-wrap">
            {profileMenuOpen && (
              <div className="profile-dropup rail-profile-dropup">
                <p>{user?.email || 'Signed in'}</p>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('general'); }}><Settings size={15} /> {t('settings')} <span>⇧⌘,</span></button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('help'); }}><CircleHelp size={15} /> {t('helpFaq')}</button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('about'); }}><Info size={15} /> {t('learnMore')} <ChevronRight size={14} /></button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); setSettingsModalOpen(false); setFeedbackModalOpen(true); }}><MessageSquareHeart size={15} /> {t('giveFeedback')}</button>
                <hr />
                <button type="button" onClick={handleLogout}><LogOut size={15} /> {t('logOut')}</button>
                <div className="profile-product-version" aria-label="Butterfly version 1.0">
                  <span>Butterfly</span>
                  <strong>v1.0</strong>
                </div>
              </div>
            )}
            <button
              className="rail-profile-btn"
              type="button"
              onClick={() => setProfileMenuOpen((open) => !open)}
              aria-label="Account menu"
              title={displayName}
              aria-expanded={profileMenuOpen}
            >
              <UserAvatar user={user} displayName={displayName} />
            </button>
          </div>
        </aside>
      )}

      {/* Expanded Sidebar */}
      {!sidebarCollapsed && (
        <aside id="chat-navigation-sidebar" className={`chat-sidebar ${compactSidebarOpen ? 'compact-open' : ''}`}>
          <div className="chat-sidebar-header">
            <Link to="/chat" className="chat-sidebar-brand" onClick={() => setCompactSidebarOpen(false)}>
              <img src="/butterflylogo.png" alt="Butterfly logo" className="chat-sidebar-brand-logo" />
              <span>Butterfly</span>
            </Link>
            <div className="chat-sidebar-header-actions">
              <button
                className="sidebar-action-icon-btn"
                type="button"
                onClick={() => onOpenSearch?.()}
                aria-label="Search chats"
                title="Search chats (Ctrl+K)"
              >
                <SearchIcon size={18} />
              </button>
              <button
                className="sidebar-toggle-btn"
                type="button"
                onClick={collapseOrCloseSidebar}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <SidebarIcon size={18} />
              </button>
            </div>
          </div>

          <div className="sidebar-nav-group">
            <button
              type="button"
              className={`history-btn new-chat-pill ${appView === 'chat' && !activeThreadId ? 'active' : ''}`}
              onClick={startNewChat}
            >
              <WrittingIcon size={18} />
              <span>{t('newChat') || 'New chat'}</span>
            </button>
            <button type="button" className={`history-btn ${appView === 'data' ? 'active' : ''}`} onClick={() => navigateFromSidebar('/chat/data')}>
              <DatabaseIcon size={18} /> <span>Data Center</span>
            </button>
            <button type="button" className={`history-btn ${appView === 'plugins' ? 'active' : ''}`} onClick={() => navigateFromSidebar('/chat/plugins')}>
              <PluginsIcon size={18} /> <span>{t('plugins') || 'Plugins'}</span>
            </button>
          </div>

          <div className="sidebar-threads-scroll">
            {pinnedThreads.length > 0 && (
              <div className="sidebar-pinned-section">
                <button
                  type="button"
                  className="chat-sidebar-section-title pinned-section-header"
                  onClick={() => setPinnedCollapsed((prev) => !prev)}
                  aria-expanded={!pinnedCollapsed}
                >
                  <span>{t('pinnedChats') || 'Pinned'}</span>
                  <ChevronDown size={14} className={`pinned-header-chevron ${pinnedCollapsed ? 'is-collapsed' : ''}`} />
                </button>
                {!pinnedCollapsed && (
                  <div className="sidebar-pinned-list">
                    {pinnedThreads.map((thread) => (
                      <div key={`pinned-${thread.id}`} className={`history-item ${thread.id === activeThread?.id ? 'active' : ''} is-pinned`}>
                        <button
                          className={`history-btn ${thread.id === activeThread?.id ? 'active' : ''}`}
                          onClick={() => openThread(thread.id)}
                          title={thread.title || 'New Chat'}
                        >
                          <span className="history-title-text">{thread.title || 'New Chat'}</span>
                        </button>
                        <button
                          type="button"
                          className="history-pin-btn"
                          title="Unpin"
                          aria-label={`Unpin ${thread.title || 'chat'}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            togglePinThread(thread.id)
                          }}
                        >
                          <Pin size={14} fill="currentColor" />
                        </button>
                        <button
                          className="history-options-btn"
                          aria-label={`Chat options for ${thread.title || 'New Chat'}`}
                          aria-haspopup="menu"
                          aria-expanded={threadMenu?.id === thread.id}
                          onClick={(event) => openThreadMenu(event, thread)}
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <SidebarProjects
              projects={projects}
              threads={sortedThreads}
              threadProjectMap={threadProjectMap}
              activeProjectId={activeProjectId}
              activeThreadId={activeThread?.id}
              projectsCollapsed={projectsCollapsed}
              setProjectsCollapsed={setProjectsCollapsed}
              expandedProjectIds={expandedProjectIds}
              onSelectProject={onSelectProject}
              onNewChatInProject={onNewChatInProject}
              onOpenCreateProject={onOpenCreateProject}
              onOpenProjectMenu={onOpenProjectMenu}
              projectMenu={projectMenu}
              openThread={openThread}
              openThreadMenu={openThreadMenu}
              threadMenu={threadMenu}
            />

            <div className="chat-sidebar-section-title all-chats-section-title">
              <span>{t('yourChats') || 'All'}</span>
              <button
                type="button"
                className="sidebar-filter-btn"
                title="Filter chats"
                aria-label="Filter chats"
                onClick={() => onToast?.('Filter chats')}
              >
                <Filter size={14} />
              </button>
            </div>

            {unpinnedThreads
              .filter((thread) => !threadProjectMap[thread.id])
              .map((thread) => (
              <div key={thread.id} className={`history-item ${thread.id === activeThread?.id ? 'active' : ''}`}>
                <button
                  className={`history-btn ${thread.id === activeThread?.id ? 'active' : ''}`}
                  onClick={() => openThread(thread.id)}
                  title={thread.title || 'New Chat'}
                >
                  <span className="history-title-text">{thread.title || 'New Chat'}</span>
                </button>
                <button
                  className="history-options-btn"
                  aria-label={`Chat options for ${thread.title || 'New Chat'}`}
                  aria-haspopup="menu"
                  aria-expanded={threadMenu?.id === thread.id}
                  onClick={(event) => openThreadMenu(event, thread)}
                >
                  <MoreHorizontal size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="chat-sidebar-footer">
            {profileMenuOpen && (
              <div className="profile-dropup">
                <p>{user?.email || 'Signed in'}</p>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('general'); }}><Settings size={15} /> {t('settings')} <span>⇧⌘,</span></button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('help'); }}><CircleHelp size={15} /> {t('helpFaq')}</button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); openSettingsModal('about'); }}><Info size={15} /> {t('learnMore')} <ChevronRight size={14} /></button>
                <button type="button" onClick={() => { setProfileMenuOpen(false); setSettingsModalOpen(false); setFeedbackModalOpen(true); }}><MessageSquareHeart size={15} /> {t('giveFeedback')}</button>
                <hr />
                <button type="button" onClick={handleLogout}><LogOut size={15} /> {t('logOut')}</button>
                <div className="profile-product-version" aria-label="Butterfly version 1.0">
                  <span>Butterfly</span>
                  <strong>v1.0</strong>
                </div>
              </div>
            )}
            <div className="sidebar-user-row">
              <button
                className="user-pill-btn"
                type="button"
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-expanded={profileMenuOpen}
                title="Account menu"
              >
                <div className="user-avatar-badge">
                  <UserAvatar user={user} displayName={displayName} />
                </div>
                <div className="user-info-text">
                  <span className="user-display-name">{user?.name || displayName}</span>
                  <span className="user-plan-badge">Free</span>
                </div>
              </button>
              <button
                className="sidebar-settings-gear-btn"
                type="button"
                onClick={() => openSettingsModal('general')}
                aria-label={t('settings') || 'Settings'}
                title={t('settings') || 'Settings'}
              >
                <Settings size={18} />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Thread Options Menu Popover */}
      {threadMenu && (
        <div
          ref={threadMenuRef}
          className="thread-options-menu"
          role="menu"
          aria-label={`Options for ${threadMenu.title}`}
          style={{ top: threadMenu.top, left: threadMenu.left }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              togglePinThread(threadMenu.id)
              setThreadMenu(null)
            }}
          >
            {pinnedThreadIds.has(threadMenu.id) ? (
              <>
                <PinOff size={16} /> Unpin
              </>
            ) : (
              <>
                <Pin size={16} /> Pin
              </>
            )}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenMoveToProject?.(threadMenu)
              setThreadMenu(null)
            }}
          >
            <FolderInput size={16} /> Move to project
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setRenameDialog({ id: threadMenu.id, title: threadMenu.title })
              setThreadMenu(null)
            }}
          >
            <Pencil size={16} /> Rename
          </button>
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => {
              setDeleteDialog({ id: threadMenu.id, title: threadMenu.title })
              setThreadMenu(null)
            }}
          >
            <Trash2 size={16} /> Delete
          </button>
        </div>
      )}

      {/* Project Options Menu Popover */}
      {projectMenu && (
        <div
          ref={projectMenuRef}
          className="thread-options-menu"
          role="menu"
          aria-label={`Project options for ${projectMenu.name}`}
          style={{ top: projectMenu.top, left: projectMenu.left }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onNewChatInProject?.(projectMenu.id)
              setProjectMenu?.(null)
            }}
          >
            <MessageSquarePlus size={16} /> New chat
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenRenameProject?.(projectMenu)
              setProjectMenu?.(null)
            }}
          >
            <Pencil size={16} /> Edit project
          </button>
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => {
              onOpenDeleteProject?.(projectMenu)
              setProjectMenu?.(null)
            }}
          >
            <Trash2 size={16} /> Delete project
          </button>
        </div>
      )}
    </>
  )
}
