import React, { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Lenis from 'lenis'
import { getCurrentUser } from './api.js'
import Navbar from './layout/Navbar.jsx'
import HomePage from './pages/HomePage.jsx'
import AuthPage from './components/AuthPage.jsx'
import PrivacyPolicy from './pages/PrivacyPolicy.jsx'
import TermsOfService from './pages/TermsOfService.jsx'
import CookiePolicy from './pages/CookiePolicy.jsx'
import DocsPage from './pages/DocsPage.jsx'
import Chat from './pages/Chat.jsx'
import ChatErrorBoundary from './components/ChatErrorBoundary.jsx'

function AppShell({ children, toasts, onDismissToast }) {
  const location = useLocation()
  const isAppRoute = location.pathname.startsWith('/chat')

  return (
    <div className={`app-shell ${isAppRoute ? 'app-shell-chat' : 'app-shell-public'}`}>
      <Navbar />
      <main className={`app-main ${isAppRoute ? 'app-main-chat' : ''}`}>
        {children}
      </main>

      {toasts.length > 0 && (
        <div className={`toast-stack${isAppRoute ? ' toast-stack-dark' : ''}`} role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast ${toast.type || 'info'}`}>
              <p>{toast.message}</p>
              <div className="toast-actions">
                {toast.actionLabel && toast.onAction && (
                  <button
                    className="toast-action"
                    onClick={() => {
                      toast.onAction()
                      onDismissToast(toast.id)
                    }}
                  >
                    {toast.actionLabel}
                  </button>
                )}
                <button className="toast-close" onClick={() => onDismissToast(toast.id)}>Dismiss</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    let firstFrame = 0
    let secondFrame = 0

    if (hash) {
      firstFrame = window.requestAnimationFrame(() => {
        secondFrame = window.requestAnimationFrame(() => {
          const target = document.getElementById(decodeURIComponent(hash.slice(1)))
          target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
      })
    } else {
      window.scrollTo(0, 0)
    }

    return () => {
      window.cancelAnimationFrame(firstFrame)
      window.cancelAnimationFrame(secondFrame)
    }
  }, [pathname, hash])

  return null
}

function LenisScrollController() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname.startsWith('/chat')) {
      return undefined
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      allowNestedScroll: true,
    })

    let frame = 0
    function raf(time) {
      lenis.raf(time)
      frame = window.requestAnimationFrame(raf)
    }

    frame = window.requestAnimationFrame(raf)
    return () => {
      window.cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [pathname])

  return null
}

function HandleOAuthRedirect() {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('drive') === 'connected') {
      navigate('/chat/data?connected=1', { replace: true })
    }
  }, [location.search, navigate])

  return null
}

function ProtectedRoute({ user, checkingAuth, children }) {
  const location = useLocation()
  if (checkingAuth) {
    return (
      <div className="auth-loading">
        <span>Loading Butterfly...</span>
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return children
}

export default function App() {
  const [toasts, setToasts] = useState([])
  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark')
    root.style.colorScheme = 'light'
  }, [])

  useEffect(() => {
    let ignore = false
    async function loadUser() {
      try {
        const result = await getCurrentUser()
        if (!ignore) {
          setUser(result.authenticated ? result.user : null)
        }
      } catch {
        if (!ignore) {
          setUser(null)
        }
      } finally {
        if (!ignore) {
          setCheckingAuth(false)
        }
      }
    }
    void loadUser()
    return () => {
      ignore = true
    }
  }, [])

  const pushToast = useCallback((toast) => {
    if (!toast?.message) {
      return
    }
    const id = window.crypto?.randomUUID?.() || `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const payload = {
      id,
      type: toast.type || 'info',
      message: toast.message,
      actionLabel: toast.actionLabel || null,
      onAction: toast.onAction || null,
      ttl: Number(toast.ttl ?? 4200),
    }
    setToasts((prev) => [...prev, payload])
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    if (toasts.length === 0) {
      return undefined
    }

    const timers = toasts.map((toast) => window.setTimeout(() => dismissToast(toast.id), toast.ttl))
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [toasts, dismissToast])

  return (
    <BrowserRouter>
      <LenisScrollController />
      <ScrollToTop />
      <HandleOAuthRedirect />
      <AppShell
        toasts={toasts}
        onDismissToast={dismissToast}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/login"
            element={user ? <Navigate to="/chat" replace /> : <AuthPage onUserChange={setUser} onToast={pushToast} />}
          />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="/data" element={<Navigate to="/chat/data" replace />} />
          <Route path="/plugins" element={<Navigate to="/chat/plugins" replace />} />
          <Route
            path="/chat/*"
            element={(
              <ProtectedRoute user={user} checkingAuth={checkingAuth}>
                <ChatErrorBoundary onRecover={() => window.location.assign('/chat')}>
                  <Chat user={user} onUserChange={setUser} onToast={pushToast} />
                </ChatErrorBoundary>
              </ProtectedRoute>
            )}
          />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}
