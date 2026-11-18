// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const appJsxPath = path.resolve(__dirname, '../../../frontend/src/App.jsx')
const appJsx = fs.readFileSync(appJsxPath, 'utf-8')

const chatCssPath = path.resolve(__dirname, '../../../frontend/src/styles/chat.css')
const chatCss = fs.readFileSync(chatCssPath, 'utf-8')

describe('Chat Sidebar Logo & Typography', () => {
  it('uses /butterflylogo.png in the collapsed rail and expanded sidebar', () => {
    expect(appJsx).toMatch(/<img[^>]*src="\/butterflylogo\.png"[^>]*className="rail-logo-img"/)
    expect(appJsx).toMatch(/<img[^>]*src="\/butterflylogo\.png"[^>]*className="chat-sidebar-brand-logo"/)
    expect(appJsx).not.toContain("import brandLogo from './assets/figma-logo-mark.svg'")
  })

  it('configures clean butterfly logo styling without artificial borders or brightness filters in chat.css', () => {
    // Expanded sidebar brand
    expect(chatCss).toMatch(/\.chat-sidebar-brand\s*\{[^}]*font-family:\s*'Open Runde Semibold'/)
    expect(chatCss).toMatch(/\.chat-sidebar-brand img[^}]*border:\s*none/)
    expect(chatCss).toMatch(/\.chat-sidebar-brand img[^}]*filter:\s*none/)
    expect(chatCss).toMatch(/\.chat-sidebar-brand img[^}]*height:\s*18px\s*!important/)

    // Collapsed rail logo
    expect(chatCss).toMatch(/\.rail-logo img[^}]*border:\s*none/)
    expect(chatCss).toMatch(/\.rail-logo img[^}]*filter:\s*none/)
    expect(chatCss).toMatch(/\.rail-logo img[^}]*height:\s*18px\s*!important/)
  })
})
