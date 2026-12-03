import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Lightbulb, X } from 'lucide-react'
import {
  DEFAULT_PROJECT_COLOR,
  PROJECT_COLORS,
  PROJECT_ICON_OPTIONS,
} from '../../lib/projectsStorage.js'
import { ProjectIcon } from './SidebarProjects.jsx'

export default function ProjectModal({
  projectDialog,
  setProjectDialog,
  onSubmit,
  inputRef,
}) {
  const [iconPickerOpen, setIconPickerOpen] = useState(false)
  const [iconSearch, setIconSearch] = useState('')
  const pickerWrapRef = useRef(null)
  const iconSearchRef = useRef(null)

  useEffect(() => {
    setIconPickerOpen(false)
    setIconSearch('')
  }, [projectDialog?.mode, projectDialog?.id])

  useEffect(() => {
    if (iconPickerOpen) {
      const timer = window.setTimeout(() => iconSearchRef.current?.focus(), 0)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [iconPickerOpen])

  useEffect(() => {
    if (!iconPickerOpen) return undefined
    const handlePointerDown = (event) => {
      if (pickerWrapRef.current && !pickerWrapRef.current.contains(event.target)) {
        setIconPickerOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setIconPickerOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [iconPickerOpen])

  const filteredIcons = useMemo(() => {
    const query = iconSearch.trim().toLowerCase()
    if (!query) return PROJECT_ICON_OPTIONS
    return PROJECT_ICON_OPTIONS.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        item.keywords.toLowerCase().includes(query),
    )
  }, [iconSearch])

  if (!projectDialog) return null

  const activeIcon = projectDialog.icon || 'folder'
  const activeColor = projectDialog.color || DEFAULT_PROJECT_COLOR
  const isEdit = projectDialog.mode === 'edit'

  return (
    <div
      className="thread-dialog-backdrop"
      role="presentation"
      onMouseDown={() => setProjectDialog(null)}
    >
      <form
        className="thread-dialog project-create-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        onSubmit={onSubmit}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="project-dialog-header">
          <h2 id="project-dialog-title">{isEdit ? 'Edit project' : 'Create project'}</h2>
          <button
            className="thread-dialog-close"
            type="button"
            aria-label="Close project dialog"
            onClick={() => setProjectDialog(null)}
          >
            <X size={18} />
          </button>
        </div>

        <label className="project-field-label" htmlFor="project-name-input">
          Project name
        </label>

        <div className="project-input-anchor" ref={pickerWrapRef}>
          <div className="project-name-input-group">
            <button
              type="button"
              className={`project-icon-trigger ${iconPickerOpen ? 'is-open' : ''}`}
              aria-label="Choose project icon"
              aria-expanded={iconPickerOpen}
              onClick={() => setIconPickerOpen((prev) => !prev)}
            >
              <ProjectIcon icon={activeIcon} color={activeColor} size={18} />
            </button>
            <input
              id="project-name-input"
              ref={inputRef}
              value={projectDialog.name}
              maxLength={60}
              placeholder="Copenhagen Trip"
              onChange={(event) =>
                setProjectDialog((current) => ({ ...current, name: event.target.value }))
              }
            />
          </div>

          {iconPickerOpen && (
            <div className="project-icon-popover" role="dialog" aria-label="Select project icon and color">
              <input
                ref={iconSearchRef}
                type="search"
                className="project-icon-search"
                value={iconSearch}
                placeholder="Search icons"
                aria-label="Search icons"
                onChange={(event) => setIconSearch(event.target.value)}
              />

              <div className="project-color-row" role="radiogroup" aria-label="Project color">
                {PROJECT_COLORS.map((swatch) => {
                  const selected = activeColor === swatch.value
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={`${swatch.label} color`}
                      className={`project-color-swatch ${selected ? 'is-selected' : ''}`}
                      style={{ backgroundColor: swatch.value }}
                      onClick={() =>
                        setProjectDialog((current) => ({ ...current, color: swatch.value }))
                      }
                    />
                  )
                })}
              </div>

              <div className="project-icon-grid" role="radiogroup" aria-label="Project icon">
                {filteredIcons.length === 0 ? (
                  <p className="project-icon-empty">No matching icons</p>
                ) : (
                  filteredIcons.map((option) => {
                    const selected = activeIcon === option.id
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={option.label}
                        title={option.label}
                        className={`project-icon-cell ${selected ? 'is-selected' : ''}`}
                        onClick={() => {
                          setProjectDialog((current) => ({ ...current, icon: option.id }))
                          setIconPickerOpen(false)
                        }}
                      >
                        <ProjectIcon
                          icon={option.id}
                          color={selected ? activeColor : undefined}
                          size={18}
                        />
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="project-info-banner">
          <Lightbulb size={18} className="project-info-icon" aria-hidden="true" />
          <span>
            Projects keep chats, files, and custom instructions in one place. Use them for ongoing work, or just to keep things tidy.
          </span>
        </div>

        <div className="project-dialog-footer">
          <button
            type="submit"
            className="project-submit-btn"
            disabled={!String(projectDialog.name || '').trim()}
          >
            {isEdit ? 'Save project' : 'Create project'}
          </button>
        </div>
      </form>
    </div>
  )
}
