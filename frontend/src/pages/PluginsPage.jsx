import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Blocks,
  Calculator,
  Check,
  GitBranch,
  Globe,
  Plus,
  Search,
  X,
} from 'lucide-react'
import Canva from '../components/icons/Canva.jsx'
import Codesandbox from '../components/icons/Codesandbox.jsx'
import Figma from '../components/icons/Figma.jsx'
import GoogleDrive from '../components/icons/GoogleDrive.jsx'
import GoogleSheets from '../components/icons/GoogleSheets.jsx'
import GoogleSlides from '../components/icons/GoogleSlides.jsx'
import GoogleCalendar from '../components/icons/GoogleCalendar.jsx'
import Gmail from '../components/icons/Gmail.jsx'
import MySQL from '../components/icons/MySQL.jsx'
import { GoogleDocsIcon } from '../components/icons/GoogleWorkspaceIcons.jsx'
import '../styles/plugins.css'

const PLUGIN_SECTIONS = [
  {
    id: 'workspace',
    title: 'Google Workspace',
    description: 'Connect to Google Workspace, including Docs, Sheets, Slides, Drive, Calendar, and Gmail.',
  },
  {
    id: 'developer',
    title: 'Developer & Data',
    description: 'Run sandboxed code, query databases, inspect Figma frames, and browse GitHub repositories.',
  },
  {
    id: 'ai',
    title: 'AI, Web & Creative',
    description: 'Ground responses with live search, create visual assets, and render symbolic math.',
  },
]

const AVAILABLE_PLUGINS = [
  {
    id: 'google-docs',
    name: 'Google Docs',
    category: 'workspace',
    icon: GoogleDocsIcon,
    bareIcon: true,
    author: 'Google',
    description: 'Read, draft, and edit docs.',
    details: 'Read structured documents, summarize long specs, and draft revisions grounded on your Drive knowledge base.',
    version: 'v1.6',
    badge: 'Workspace',
    downloads: '94k',
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    category: 'workspace',
    icon: GoogleSheets,
    bareIcon: true,
    author: 'Google',
    description: 'Read, write, and format spreadsheets.',
    details: 'Analyze spreadsheet ranges, summarize financial tables, and query tabular KPIs directly in chat.',
    version: 'v1.4',
    badge: 'Workspace',
    downloads: '81k',
  },
  {
    id: 'google-slides',
    name: 'Google Slides',
    category: 'workspace',
    icon: GoogleSlides,
    bareIcon: true,
    author: 'Google',
    description: 'Read, edit, and export presentations.',
    details: 'Extract slide decks, speaker notes, and tabular metrics with slide-level citations.',
    version: 'v1.3',
    badge: 'Workspace',
    downloads: '67k',
  },
  {
    id: 'google-workspace',
    name: 'Google Drive',
    category: 'workspace',
    icon: GoogleDrive,
    bareIcon: true,
    author: 'Google',
    description: 'Search, upload, download, and share files.',
    details: 'Sync PDFs, Docs, Sheets, and Slides directly from your Google Drive into your private RAG index.',
    version: 'v2.1',
    badge: 'Core',
    downloads: '124k',
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    category: 'workspace',
    icon: GoogleCalendar,
    bareIcon: true,
    author: 'Google',
    description: 'Check availability, schedule events, and RSVP.',
    details: 'Reference meeting agendas, check open schedule blocks, and prepare brief notes before calls.',
    version: 'v1.2',
    badge: 'Workspace',
    downloads: '52k',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    category: 'workspace',
    icon: Gmail,
    bareIcon: true,
    author: 'Google',
    description: 'Search, read, draft, and send emails in Gmail.',
    details: 'Search across important email threads, extract action items, and draft concise grounded replies.',
    version: 'v1.5',
    badge: 'Workspace',
    downloads: '89k',
  },
  {
    id: 'code-sandbox',
    name: 'Code Sandbox',
    category: 'developer',
    icon: Codesandbox,
    iconColor: '#a855f7',
    author: 'Butterfly Dev',
    description: 'Execute Python, JavaScript, and shell scripts securely.',
    details: 'Run Python, JavaScript, and shell snippets inside an isolated environment to test outputs and transforms.',
    version: 'v3.0',
    badge: 'Popular',
    downloads: '82k',
  },
  {
    id: 'github-navigator',
    name: 'GitHub Explorer',
    category: 'developer',
    icon: GitBranch,
    iconColor: '#eab308',
    author: 'GitHub',
    description: 'Index repositories, review PR diffs, and inspect commits.',
    details: 'Index public and private codebases, review pull request diffs, and trace architectural history.',
    version: 'v2.3',
    badge: 'Popular',
    downloads: '77k',
  },
  {
    id: 'database-studio',
    name: 'Database SQL Runner',
    category: 'developer',
    icon: MySQL,
    iconColor: '#06b6d4',
    author: 'DataStack',
    description: 'Inspect schemas and query PostgreSQL, MySQL, and SQLite.',
    details: 'Explore database schemas safely and generate verified read-only SQL queries against connected stores.',
    version: 'v1.4',
    badge: 'New',
    downloads: '45k',
  },
  {
    id: 'figma-connect',
    name: 'Figma Connect',
    category: 'developer',
    icon: Figma,
    iconColor: '#f97316',
    author: 'Figma',
    description: 'Inspect design frames and convert specs into code.',
    details: 'Map design tokens, inspect component variants, and translate Figma frame hierarchy into clean UI code.',
    version: 'v1.2',
    badge: 'Design',
    downloads: '53k',
  },
  {
    id: 'web-search',
    name: 'Live Web Grounding',
    category: 'ai',
    icon: Globe,
    iconColor: '#4285f4',
    author: 'Butterfly Engine',
    description: 'Query live web search and verify citations on the fly.',
    details: 'Combine private document retrieval with live web search results and inline source hovercards.',
    version: 'v1.8',
    badge: 'Core',
    downloads: '98k',
  },
  {
    id: 'canva-assistant',
    name: 'Canva Creative Studio',
    category: 'ai',
    icon: Canva,
    bareIcon: true,
    author: 'Canva Partners',
    description: 'Create presentation assets, banners, and templates from prompts.',
    details: 'Generate branded slide visuals, social banners, and graphic layouts directly from your workspace documents.',
    version: 'v2.0',
    badge: 'Featured',
    downloads: '61k',
  },
  {
    id: 'math-engine',
    name: 'Advanced Math & KaTeX',
    category: 'ai',
    icon: Calculator,
    iconColor: '#10b981',
    author: 'MathCraft',
    description: 'Symbolic algebra, calculus steps, and KaTeX math rendering.',
    details: 'Solve multi-step equations, verify quantitative derivations, and render crisp KaTeX formulas in answers.',
    version: 'v1.5',
    badge: 'Science',
    downloads: '39k',
  },
]

const FEATURED_TILE_IDS = [
  'web-search',
  'database-studio',
  'figma-connect',
  'google-workspace',
  'code-sandbox',
  'canva-assistant',
]

const STORAGE_KEY = 'butterfly_installed_plugins'

export default function PluginsPage({ onToast }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [activeFeaturedId, setActiveFeaturedId] = useState('canva-assistant')
  const [detailPlugin, setDetailPlugin] = useState(null)
  const detailDialogRef = useRef(null)

  const [installedIds, setInstalledIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        return new Set(JSON.parse(saved))
      }
    } catch {}
    return new Set(['google-workspace', 'web-search', 'code-sandbox'])
  })

  useEffect(() => {
    const dialog = detailDialogRef.current
    if (!dialog) return undefined
    if (detailPlugin) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal()
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close()
    }
    return undefined
  }, [detailPlugin])

  useEffect(() => {
    const dialog = detailDialogRef.current
    if (!dialog || typeof HTMLDialogElement === 'undefined') return undefined
    if ('closedBy' in HTMLDialogElement.prototype) return undefined

    let pressedOutside = false
    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }
    const onPointerDown = (event) => {
      pressedOutside = dialog.open && isOutside(event)
    }
    const onPointerUp = (event) => {
      if (pressedOutside && dialog.open && isOutside(event)) {
        setDetailPlugin(null)
      }
      pressedOutside = false
    }
    dialog.addEventListener('pointerdown', onPointerDown)
    dialog.addEventListener('pointerup', onPointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [detailPlugin])

  const toggleInstall = (plugin) => {
    setInstalledIds((prev) => {
      const next = new Set(prev)
      const isInstalled = next.has(plugin.id)
      if (isInstalled) {
        next.delete(plugin.id)
        onToast?.({
          type: 'info',
          message: `${plugin.name} uninstalled.`,
        })
      } else {
        next.add(plugin.id)
        onToast?.({
          type: 'success',
          message: `${plugin.name} installed successfully!`,
        })
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
      } catch {}
      return next
    })
  }

  const featuredTiles = useMemo(
    () =>
      FEATURED_TILE_IDS.map((id) => AVAILABLE_PLUGINS.find((plugin) => plugin.id === id)).filter(Boolean),
    [],
  )

  const featuredPlugin = useMemo(
    () => AVAILABLE_PLUGINS.find((plugin) => plugin.id === activeFeaturedId) || featuredTiles[0],
    [activeFeaturedId, featuredTiles],
  )

  const filteredPlugins = useMemo(() => {
    return AVAILABLE_PLUGINS.filter((plugin) => {
      const isInstalled = installedIds.has(plugin.id)
      if (activeCategory === 'installed' && !isInstalled) {
        return false
      }
      if (activeCategory !== 'all' && activeCategory !== 'installed' && plugin.category !== activeCategory) {
        return false
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim()
        return (
          plugin.name.toLowerCase().includes(query) ||
          plugin.description.toLowerCase().includes(query) ||
          plugin.author.toLowerCase().includes(query)
        )
      }
      return true
    })
  }, [activeCategory, searchQuery, installedIds])

  const visibleSections = useMemo(() => {
    return PLUGIN_SECTIONS.map((section) => ({
      ...section,
      items: filteredPlugins.filter((plugin) => plugin.category === section.id),
    })).filter((section) => section.items.length > 0)
  }, [filteredPlugins])

  const showFeaturedBanner = activeCategory === 'all' && !searchQuery.trim() && featuredPlugin
  const featuredInstalled = featuredPlugin ? installedIds.has(featuredPlugin.id) : false
  const detailInstalled = detailPlugin ? installedIds.has(detailPlugin.id) : false
  const DetailIcon = detailPlugin?.icon

  return (
    <div className="plugins-page-container">
      {/* Header + Compact Controls */}
      <header className="plugins-page-header">
        <div className="plugins-header-top">
          <div className="plugins-header-content">
            <h1>Plugins & Tools</h1>
            <p>Connect workspace apps, code runtimes, and live grounding connectors.</p>
          </div>

          <div className="plugins-search-box">
            <Search size={15} className="plugins-search-icon" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plugins and tools..."
              aria-label="Search plugins"
            />
            {searchQuery && (
              <button
                type="button"
                className="plugins-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="plugins-category-tabs" role="tablist" aria-label="Filter plugins">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            className={`plugin-tab-btn ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            All ({AVAILABLE_PLUGINS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'installed'}
            className={`plugin-tab-btn ${activeCategory === 'installed' ? 'active' : ''}`}
            onClick={() => setActiveCategory('installed')}
          >
            Installed ({installedIds.size})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'workspace'}
            className={`plugin-tab-btn ${activeCategory === 'workspace' ? 'active' : ''}`}
            onClick={() => setActiveCategory('workspace')}
          >
            Google Workspace
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'developer'}
            className={`plugin-tab-btn ${activeCategory === 'developer' ? 'active' : ''}`}
            onClick={() => setActiveCategory('developer')}
          >
            Developer
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'ai'}
            className={`plugin-tab-btn ${activeCategory === 'ai' ? 'active' : ''}`}
            onClick={() => setActiveCategory('ai')}
          >
            AI & Creative
          </button>
        </div>
      </header>

      {/* Featured Showcase Card */}
      {showFeaturedBanner && (
        <section className="plugins-featured-banner" aria-label="Featured plugin">
          <div className="plugins-featured-stage">
            <div className="plugins-featured-tiles">
              {featuredTiles.map((tile, index) => {
                const TileIcon = tile.icon
                const isSelected = tile.id === featuredPlugin.id
                return (
                  <button
                    key={tile.id}
                    type="button"
                    className={`plugins-featured-tile tile-pos-${index} ${isSelected ? 'is-selected' : ''}`}
                    style={!tile.bareIcon && tile.iconColor ? { color: tile.iconColor } : undefined}
                    onClick={() => setActiveFeaturedId(tile.id)}
                    aria-label={`Preview featured plugin ${tile.name}`}
                    aria-pressed={isSelected}
                  >
                    <TileIcon width={26} height={26} aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </div>

          <div className="plugins-featured-panel">
            <span className="plugins-featured-kicker">Featured</span>
            <h2>{featuredPlugin.name}</h2>
            <p>{featuredPlugin.details || featuredPlugin.description}</p>
            <div className="plugins-featured-actions">
              <button
                type="button"
                className={`plugins-featured-add-btn ${featuredInstalled ? 'is-installed' : ''}`}
                onClick={() => toggleInstall(featuredPlugin)}
                aria-label={`${featuredInstalled ? 'Uninstall' : 'Install'} ${featuredPlugin.name}`}
              >
                {featuredInstalled ? (
                  <>
                    <Check size={14} strokeWidth={2.3} />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <Plus size={15} strokeWidth={2.3} />
                    <span>Add</span>
                  </>
                )}
              </button>
              <button
                type="button"
                className="plugins-featured-details-btn"
                onClick={() => setDetailPlugin(featuredPlugin)}
              >
                Details
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Categorized 2-Column Borderless Sections */}
      {visibleSections.length === 0 ? (
        <div className="plugins-empty-state">
          <Blocks size={34} className="plugins-empty-icon" />
          <h3>No plugins found</h3>
          <p>Try adjusting your search query or selected filter.</p>
          <button
            type="button"
            className="plugins-reset-btn"
            onClick={() => {
              setSearchQuery('')
              setActiveCategory('all')
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="plugins-sections-stack">
          {visibleSections.map((section) => (
            <section key={section.id} className="plugins-category-section" aria-labelledby={`section-${section.id}`}>
              <div className="plugins-section-head">
                <h2 id={`section-${section.id}`}>{section.title}</h2>
                <p>{section.description}</p>
              </div>

              <div className="plugins-rows-grid">
                {section.items.map((plugin) => {
                  const Icon = plugin.icon
                  const isInstalled = installedIds.has(plugin.id)

                  return (
                    <div key={plugin.id} className={`plugins-item-row ${isInstalled ? 'is-installed' : ''}`}>
                      <button
                        type="button"
                        className="plugins-item-info-btn"
                        onClick={() => setDetailPlugin(plugin)}
                      >
                        <span
                          className={`plugins-item-icon ${plugin.bareIcon ? 'is-bare' : 'is-framed'}`}
                          style={!plugin.bareIcon && plugin.iconColor ? { color: plugin.iconColor } : undefined}
                          aria-hidden="true"
                        >
                          <Icon width={plugin.bareIcon ? 32 : 20} height={plugin.bareIcon ? 32 : 20} />
                        </span>
                        <span className="plugins-item-copy">
                          <span className="plugins-item-title">{plugin.name}</span>
                          <span className="plugins-item-desc">{plugin.description}</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        className={`plugins-row-action-btn ${isInstalled ? 'is-installed' : ''}`}
                        onClick={() => toggleInstall(plugin)}
                        aria-label={`${isInstalled ? 'Uninstall' : 'Install'} ${plugin.name}`}
                        title={isInstalled ? `${plugin.name} installed (click to remove)` : `Add ${plugin.name}`}
                      >
                        {isInstalled ? <Check size={16} strokeWidth={2.2} /> : <Plus size={18} strokeWidth={1.85} />}
                      </button>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Accessible Native Details Dialog */}
      <dialog
        ref={detailDialogRef}
        className="plugins-detail-dialog"
        closedby="any"
        aria-labelledby="plugin-detail-title"
        onClose={() => setDetailPlugin(null)}
      >
        {detailPlugin && (
          <div className="plugins-detail-body">
            <button
              type="button"
              className="plugins-detail-close"
              aria-label="Close plugin details"
              onClick={() => setDetailPlugin(null)}
            >
              <X size={17} strokeWidth={1.7} />
            </button>

            <div className="plugins-detail-head">
              <div
                className={`plugins-detail-icon ${detailPlugin.bareIcon ? 'is-bare' : 'is-framed'}`}
                style={!detailPlugin.bareIcon && detailPlugin.iconColor ? { color: detailPlugin.iconColor } : undefined}
                aria-hidden="true"
              >
                {DetailIcon && <DetailIcon width={detailPlugin.bareIcon ? 38 : 24} height={detailPlugin.bareIcon ? 38 : 24} />}
              </div>
              <div>
                <h1 id="plugin-detail-title">{detailPlugin.name}</h1>
                <p className="plugins-detail-meta">
                  {detailPlugin.author} · {detailPlugin.version} · {detailPlugin.downloads} installs
                </p>
              </div>
            </div>

            <p className="plugins-detail-desc">{detailPlugin.details || detailPlugin.description}</p>

            <div className="plugins-detail-actions">
              <button
                type="button"
                className="plugins-detail-cancel"
                onClick={() => setDetailPlugin(null)}
              >
                Close
              </button>
              <button
                type="button"
                className={`plugins-featured-add-btn ${detailInstalled ? 'is-installed' : ''}`}
                onClick={() => toggleInstall(detailPlugin)}
              >
                {detailInstalled ? (
                  <>
                    <Check size={14} strokeWidth={2.3} />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <Plus size={15} strokeWidth={2.3} />
                    <span>Add</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
