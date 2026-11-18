// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const appCssPath = path.resolve(__dirname, '../../../frontend/src/styles/app.css')
const appCss = fs.readFileSync(appCssPath, 'utf-8')

describe('Navbar Floating Pill & Height Alignment', () => {
  it('defines shared --nav-capsule-height for uniform button heights', () => {
    expect(appCss).toContain('--nav-capsule-height')
    expect(appCss).toMatch(/\.rare-brand-pill\s*\{[^}]*height:\s*var\(--nav-capsule-height\)/)
    expect(appCss).toMatch(/\.rare-get-started-btn\s*\{[^}]*height:\s*var\(--nav-capsule-height\)/)
    expect(appCss).toMatch(/\.rare-login-btn\s*\{[^}]*height:\s*var\(--nav-capsule-height\)/)
    expect(appCss).toMatch(/\.rare-menu-pill\s*\{[^}]*height:\s*var\(--nav-capsule-height\)/)
  })

  it('keeps center navlinks fixed in the center and animates side containers on scroll', () => {
    // Fixed center position
    expect(appCss).toMatch(/\.rare-nav-center\s*\{[^}]*position:\s*absolute;\s*left:\s*50%;\s*transform:\s*translateX\(-50%\)/)

    // Side containers transform towards center when scrolled
    expect(appCss).toMatch(/\.top-nav\.scrolled \.rare-nav-left\s*\{[^}]*transform:\s*translateX\(var\(--nav-shift-left,\s*0px\)\)/)
    expect(appCss).toMatch(/\.top-nav\.scrolled \.rare-nav-right\s*\{[^}]*transform:\s*translateX\(var\(--nav-shift-right,\s*0px\)\)/)

    // Smooth transition curve
    expect(appCss).toMatch(/\.rare-nav-left\s*\{[^}]*transition:\s*transform/)
    expect(appCss).toMatch(/\.rare-nav-right\s*\{[^}]*transition:\s*transform/)

    // Vertical top position stays steady (no up/down bounce on scroll)
    expect(appCss).not.toMatch(/\.top-nav\.rare-floating-nav\.scrolled\s*\{[^}]*top:/)
  })

  it('configures Open Runde Semibold for brand text in logo button', () => {
    expect(appCss).toContain("font-family: 'Open Runde'")
    expect(appCss).toContain("url('/fonts/OpenRunde-Semibold.woff2')")
    expect(appCss).toMatch(/\.rare-brand-text\s*\{[^}]*font-family:\s*'Open Runde'/)
    expect(appCss).toMatch(/\.rare-brand-text\s*\{[^}]*font-weight:\s*600/)
  })

  it('matches design typography for navlinks (Inter, 14px, 20px line-height, #ffffff99)', () => {
    expect(appCss).toMatch(/\.rare-menu-link\s*\{[^}]*font-family:\s*'Inter'/)
    expect(appCss).toMatch(/\.rare-menu-link\s*\{[^}]*font-size:\s*14px/)
    expect(appCss).toMatch(/\.rare-menu-link\s*\{[^}]*line-height:\s*20px/)
    expect(appCss).toMatch(/\.rare-menu-link\s*\{[^}]*letter-spacing:\s*0px/)
    expect(appCss).toMatch(/\.rare-menu-link\s*\{[^}]*color:\s*#ffffff99/)
  })
})
