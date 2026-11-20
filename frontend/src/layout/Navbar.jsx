import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import '../styles/navbar.css'

export default function Navbar() {
  const location = useLocation()
  const isAppRoute = location.pathname.startsWith('/chat')
  const isLoginRoute = location.pathname === '/login'
  const isHomeRoute = location.pathname === '/'

  const [mobileOpen, setMobileOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [navTone, setNavTone] = useState(isHomeRoute ? 'dark' : 'light')
  const navContainerRef = useRef(null)
  const navLeftRef = useRef(null)
  const navCenterRef = useRef(null)
  const navRightRef = useRef(null)
  const [navOffsets, setNavOffsets] = useState({ shiftLeft: 0, shiftRight: 0 })

  const updateNavOffsets = useCallback(() => {
    if (!navContainerRef.current || !navLeftRef.current || !navCenterRef.current || !navRightRef.current) {
      return
    }
    if (window.innerWidth <= 900) {
      setNavOffsets({ shiftLeft: 0, shiftRight: 0 })
      return
    }

    const containerWidth = navContainerRef.current.clientWidth
    const centerWidth = navCenterRef.current.offsetWidth
    const leftWidth = navLeftRef.current.offsetWidth
    const rightWidth = navRightRef.current.offsetWidth
    const gap = 12 // Smooth gap between docked capsules

    const centerLeft = (containerWidth - centerWidth) / 2
    const centerRight = (containerWidth + centerWidth) / 2

    const targetLeftRight = centerLeft - gap
    const currentLeftRight = leftWidth
    const shiftLeft = Math.max(0, Math.round(targetLeftRight - currentLeftRight))

    const targetRightLeft = centerRight + gap
    const currentRightLeft = containerWidth - rightWidth
    const shiftRight = Math.min(0, Math.round(targetRightLeft - currentRightLeft))

    setNavOffsets({ shiftLeft, shiftRight })
  }, [])

  useEffect(() => {
    updateNavOffsets()
    document.fonts?.ready?.then?.(updateNavOffsets)
    window.addEventListener('resize', updateNavOffsets)

    let observer
    if (typeof ResizeObserver !== 'undefined' && navContainerRef.current) {
      observer = new ResizeObserver(() => {
        updateNavOffsets()
      })
      observer.observe(navContainerRef.current)
    }

    return () => {
      window.removeEventListener('resize', updateNavOffsets)
      if (observer) observer.disconnect()
    }
  }, [updateNavOffsets])

  useEffect(() => {
    let ticking = false
    const readSurfaceTone = () => {
      if (!isHomeRoute) {
        setNavTone('light')
        return
      }

      const sampleY = Math.min(54, window.innerHeight - 1)
      const themedSurface = document
        .elementsFromPoint(window.innerWidth / 2, sampleY)
        .filter((element) => !element.closest('.top-nav'))
        .map((element) => element.closest?.('[data-nav-theme]'))
        .find(Boolean)
      setNavTone(themedSurface?.dataset.navTheme === 'light' ? 'light' : 'dark')
    }

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY
          setIsScrolled((prev) => {
            const next = currentY > 12
            return prev === next ? prev : next
          })
          readSurfaceTone()
          ticking = false
        })
        ticking = true
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [isHomeRoute])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  if (isAppRoute || isLoginRoute) {
    return null
  }

  return (
    <header className={`top-nav rare-floating-nav ${isHomeRoute ? 'home-nav' : 'inner-nav'} ${isScrolled ? 'scrolled' : ''} ${mobileOpen ? 'mobile-open' : ''} nav-on-${navTone}`}>
      <div
        className="rare-nav-container"
        ref={navContainerRef}
        style={{
          '--nav-shift-left': `${navOffsets.shiftLeft}px`,
          '--nav-shift-right': `${navOffsets.shiftRight}px`,
        }}
      >
        {/* Left Island: Brand Capsule */}
        <div className="rare-nav-left" ref={navLeftRef}>
          <Link to="/" className="rare-brand-pill" aria-label="Butterfly home">
            <img src="/butterflylogo.png" alt="Butterfly logo" className="rare-brand-logo" />
            <span className="rare-brand-text">Butterfly AI</span>
          </Link>
        </div>

        {/* Center Island: Navigation Capsule */}
        <div className="rare-nav-center" ref={navCenterRef}>
          <nav className="rare-menu-pill" aria-label="Primary navigation">
            <Link to="/" className={`rare-menu-link ${isHomeRoute && !location.hash ? 'active' : ''}`}>
              Home
            </Link>
            <span className="rare-menu-divider" aria-hidden="true">|</span>
            <Link to="/#services" className={`rare-menu-link ${location.hash === '#services' ? 'active' : ''}`}>
              Services
            </Link>
            <span className="rare-menu-divider" aria-hidden="true">|</span>
            <Link to="/docs" className={`rare-menu-link ${location.pathname.startsWith('/docs') ? 'active' : ''}`}>
              Documentation
            </Link>
          </nav>
        </div>

        {/* Right Island: Actions Group */}
        <div className="rare-nav-right" ref={navRightRef}>
          <div className="rare-actions-group">
            <Link to="/login?mode=signin" className="rare-login-btn">
              Sign In
            </Link>
            <Link to="/login?mode=signup" className="rare-get-started-btn">
              Get Started
            </Link>

            <button
              className="rare-mobile-btn"
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown drawer */}
      {mobileOpen && (
        <nav className="rare-mobile-drawer" aria-label="Mobile navigation">
          <Link to="/" className="rare-mobile-link" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link to="/#services" className="rare-mobile-link" onClick={() => setMobileOpen(false)}>Services</Link>
          <Link to="/docs" className="rare-mobile-link" onClick={() => setMobileOpen(false)}>Docs</Link>
          <Link to="/#faq" className="rare-mobile-link" onClick={() => setMobileOpen(false)}>FAQ</Link>
          <div className="rare-mobile-actions">
            <Link to="/login?mode=signin" className="rare-mobile-cta secondary" onClick={() => setMobileOpen(false)}>Login</Link>
            <Link to="/login?mode=signup" className="rare-mobile-cta primary" onClick={() => setMobileOpen(false)}>Get started</Link>
          </div>
        </nav>
      )}
    </header>
  )
}
