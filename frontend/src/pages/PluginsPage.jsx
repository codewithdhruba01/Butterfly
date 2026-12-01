import { useState, useMemo } from 'react'
import {
  Blocks,
  Globe,
  GitBranch,
  Calculator,
  Search,
  Check,
  Plus,
} from 'lucide-react'
import Canva from '../components/icons/Canva.jsx'
import Codesandbox from '../components/icons/Codesandbox.jsx'
import Figma from '../components/icons/Figma.jsx'
import GoogleDrive from '../components/icons/GoogleDrive.jsx'
import MySQL from '../components/icons/MySQL.jsx'
import '../styles/plugins.css'

const AVAILABLE_PLUGINS = [
  {
    id: 'google-workspace',
    name: 'Google Workspace',
    category: 'productivity',
    icon: GoogleDrive,
    iconColor: '#34a853',
    author: 'Google',
    description: 'Ground responses directly on your Google Docs, Sheets, and Slides in real-time.',
    version: 'v2.1',
    badge: 'Core',
    downloads: '124k',
  },
  {
    id: 'web-search',
    name: 'Live Web Grounding',
    category: 'ai',
    icon: Globe,
    iconColor: '#4285f4',
    author: 'Butterfly Engine',
    description: 'Query live search engines, fetch fresh web articles, and verify citations on the fly.',
    version: 'v1.8',
    badge: 'Core',
    downloads: '98k',
  },
  {
    id: 'code-sandbox',
    name: 'Code Sandbox',
    category: 'developer',
    icon: Codesandbox,
    iconColor: '#a855f7',
    author: 'Butterfly Dev',
    description: 'Execute Python, JavaScript, and shell scripts in an isolated secure execution environment.',
    version: 'v3.0',
    badge: 'Popular',
    downloads: '82k',
  },
  {
    id: 'database-studio',
    name: 'Database SQL Runner',
    category: 'developer',
    icon: MySQL,
    iconColor: '#06b6d4',
    author: 'DataStack',
    description: 'Inspect database schemas, query PostgreSQL, MySQL, and SQLite databases securely.',
    version: 'v1.4',
    badge: 'New',
    downloads: '45k',
  },
  {
    id: 'canva-assistant',
    name: 'Canva Creative Studio',
    category: 'ai',
    icon: Canva,
    iconColor: '#ec4899',
    author: 'Canva Partners',
    description: 'Design presentation assets, social media banners, and graphic templates directly from prompts.',
    version: 'v2.0',
    badge: 'Featured',
    downloads: '61k',
  },
  {
    id: 'figma-connect',
    name: 'Figma Connect',
    category: 'developer',
    icon: Figma,
    iconColor: '#f97316',
    author: 'Figma',
    description: 'Inspect design frames, map component tokens, and convert design specs into clean code.',
    version: 'v1.2',
    badge: 'Design',
    downloads: '53k',
  },
  {
    id: 'github-navigator',
    name: 'GitHub Explorer',
    category: 'developer',
    icon: GitBranch,
    iconColor: '#eab308',
    author: 'GitHub',
    description: 'Index public & private repositories, review pull request diffs, and inspect commit history.',
    version: 'v2.3',
    badge: 'Popular',
    downloads: '77k',
  },
  {
    id: 'math-engine',
    name: 'Advanced Math & KaTeX',
    category: 'productivity',
    icon: Calculator,
    iconColor: '#10b981',
    author: 'MathCraft',
    description: 'Symbolic algebra solver, step-by-step calculus, KaTeX math formatting, and statistics.',
    version: 'v1.5',
    badge: 'Science',
    downloads: '39k',
  },
]

const STORAGE_KEY = 'butterfly_installed_plugins'

export default function PluginsPage({ onToast }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  const [installedIds, setInstalledIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        return new Set(JSON.parse(saved))
      }
    } catch {}
    return new Set(['google-workspace', 'web-search', 'code-sandbox'])
  })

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
        const matchesName = plugin.name.toLowerCase().includes(query)
        const matchesDesc = plugin.description.toLowerCase().includes(query)
        const matchesAuthor = plugin.author.toLowerCase().includes(query)
        return matchesName || matchesDesc || matchesAuthor
      }
      return true
    })
  }, [activeCategory, searchQuery, installedIds])

  return (
    <div className="plugins-page-container">
      {/* Top Banner / Hero */}
      <header className="plugins-page-header">
        <div className="plugins-header-content">
          <h1>Plugins & Tools</h1>
          <p>
            Supercharge your Butterfly workflow with modular intelligence, developer runtimes, and external connectors.
          </p>
        </div>

        {/* Search & Filter Row */}
        <div className="plugins-controls-row">
          <div className="plugins-search-box">
            <Search size={16} className="plugins-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plugins by name, developer, or keyword..."
              aria-label="Search plugins"
            />
            {searchQuery && (
              <button
                type="button"
                className="plugins-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <div className="plugins-category-tabs" role="tablist">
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
              aria-selected={activeCategory === 'productivity'}
              className={`plugin-tab-btn ${activeCategory === 'productivity' ? 'active' : ''}`}
              onClick={() => setActiveCategory('productivity')}
            >
              Productivity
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
        </div>
      </header>

      {/* Grid of Plugins */}
      <section className="plugins-grid" aria-label="Available plugins">
        {filteredPlugins.length === 0 ? (
          <div className="plugins-empty-state">
            <Blocks size={36} className="plugins-empty-icon" />
            <h3>No plugins found</h3>
            <p>Try adjusting your search query or filter category.</p>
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
          filteredPlugins.map((plugin) => {
            const Icon = plugin.icon
            const isInstalled = installedIds.has(plugin.id)

            return (
              <div
                key={plugin.id}
                className={`plugin-card ${isInstalled ? 'is-installed' : ''}`}
              >
                <div className="plugin-card-header">
                  <div className="plugin-card-icon-wrap" style={{ color: plugin.iconColor }}>
                    <Icon width={22} height={22} aria-hidden="true" />
                  </div>
                  <div className="plugin-card-title-group">
                    <div className="plugin-card-headline">
                      <h4>{plugin.name}</h4>
                      {plugin.badge && <span className="plugin-card-badge">{plugin.badge}</span>}
                    </div>
                    <span className="plugin-card-author">{plugin.author} • {plugin.version}</span>
                  </div>
                </div>

                <p className="plugin-card-description">{plugin.description}</p>

                <div className="plugin-card-footer">
                  <span className="plugin-card-downloads">{plugin.downloads} installs</span>
                  <button
                    type="button"
                    className={`plugin-action-btn ${isInstalled ? 'installed' : 'install'}`}
                    onClick={() => toggleInstall(plugin)}
                    aria-label={`${isInstalled ? 'Uninstall' : 'Install'} ${plugin.name}`}
                  >
                    {isInstalled ? (
                      <>
                        <Check size={14} strokeWidth={2.4} />
                        <span>Installed</span>
                      </>
                    ) : (
                      <>
                        <Plus size={14} strokeWidth={2.4} />
                        <span>Install</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )
          })
        )}
      </section>
    </div>
  )
}
