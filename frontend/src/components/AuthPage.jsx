import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { getCurrentUser, getGoogleLoginUrl, loginWithPassword, registerUser } from '../api.js'
import usePageSeo from '../lib/usePageSeo.js'

const initialForm = { firstName: '', lastName: '', name: '', email: '', password: '', termsAccepted: false }

export default function AuthPage({ onUserChange, onToast }) {
  const location = useLocation()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [mode, setMode] = useState(new URLSearchParams(location.search).get('mode') === 'signin' ? 'signin' : 'signup')
  const [form, setForm] = useState(initialForm)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const signingUp = mode === 'signup'

  usePageSeo({
    title: signingUp ? 'Create Account - Butterfly' : 'Sign In - Butterfly',
    description: 'Sign in or create a Butterfly account to manage your documents, Drive sources, and AI workspace.',
    path: '/login',
    noindex: true,
    image: '/og/home.webp',
  })

  useEffect(() => {
    let cancelled = false
    void getCurrentUser().then((result) => {
      if (!cancelled && result.authenticated) onUserChange?.(result.user)
    }).catch(() => {})
    return () => { cancelled = true }
  }, [onUserChange])

  useEffect(() => {
    const nextMode = new URLSearchParams(location.search).get('mode') === 'signin' ? 'signin' : 'signup'
    if (nextMode === mode) return
    setMode(nextMode)
    setError('')
    setForm(initialForm)
    setShowPassword(false)
  }, [location.search, mode])

  function switchMode(next) {
    setMode(next)
    setError('')
    setForm(initialForm)
    setShowPassword(false)
    navigate(`/login?mode=${next === 'signin' ? 'signin' : 'signup'}`)
  }

  async function startGoogleLogin() {
    setLoading(true)
    setError('')
    try {
      const { url } = await getGoogleLoginUrl()
      window.location.assign(url)
    } catch (requestError) {
      setLoading(false)
      setError(requestError.message || 'Unable to start Google sign in.')
    }
  }

  function handleGithubClick() {
    onToast?.({ type: 'info', message: 'GitHub login is coming soon. Please use Google or email.' })
  }

  async function submit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const fullName = signingUp
        ? [form.firstName, form.lastName].filter(Boolean).join(' ') || form.name || 'User'
        : form.name
      const submissionForm = { ...form, name: fullName }

      const result = signingUp
        ? await registerUser(submissionForm)
        : await loginWithPassword(submissionForm)
      const current = await getCurrentUser().catch(() => result)
      onUserChange?.(current.user || result.user)
      onToast?.({ type: 'success', message: signingUp ? 'Your account is ready.' : 'Welcome back.' })
      navigate('/chat', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Unable to continue. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="account-page">
      {/* Left visual / onboarding card */}
      <aside className="account-visual-card" aria-label="Butterfly onboarding">
        <div className="account-visual-glow" aria-hidden="true" />
        <div className="account-visual-inner">
          <Link to="/" className="account-brand" aria-label="Butterfly">
            <img src="/butterflylogo.png" alt="Butterfly logo" className="account-brand-logo" />
            <span>Butterfly.ai</span>
          </Link>

          <h2 className="account-visual-title">Get Started with Us</h2>
          <p className="account-visual-desc">Complete these easy steps to register your account.</p>

          <div className="account-steps-list">
            <div className={`account-step-item ${signingUp ? 'active' : ''}`}>
              <span className="account-step-num">1</span>
              <span className="account-step-label">{signingUp ? 'Sign up your account' : 'Log in to your account'}</span>
            </div>
            <div className={`account-step-item ${!signingUp ? 'active' : ''}`}>
              <span className="account-step-num">2</span>
              <span className="account-step-label">Set up your workspace</span>
            </div>
            <div className="account-step-item">
              <span className="account-step-num">3</span>
              <span className="account-step-label">Set up your profile</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Right form panel */}
      <section className="account-form-panel" aria-labelledby="account-title">
        <div className="account-mobile-glow" aria-hidden="true" />
        <div className="account-form-wrap">
          <div className="account-mobile-header">
            <Link to="/" className="account-brand account-mobile-brand" aria-label="Butterfly home">
              <img src="/butterflylogo.png" alt="Butterfly logo" className="account-brand-logo" />
              <span>Butterfly.ai</span>
            </Link>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              className="account-mode-content"
              key={mode}
              initial={reduceMotion ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -7 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="account-card-header">
                <h1 id="account-title">{signingUp ? 'Sign Up Account' : 'Sign In Account'}</h1>
                <p className="account-subtitle">
                  {signingUp
                    ? 'Enter your personal data to create your account.'
                    : 'Enter your credentials to access your account.'}
                </p>
              </div>

              <div className="account-social-row">
                <button className="account-social-btn" type="button" onClick={startGoogleLogin} disabled={loading}>
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Google</span>
                </button>
                <button className="account-social-btn" type="button" onClick={handleGithubClick} disabled={loading}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  <span>Github</span>
                </button>
              </div>

              <div className="account-divider">
                <span>Or</span>
              </div>

              <form className="account-form" onSubmit={submit}>
                {signingUp && (
                  <div className="account-names-grid">
                    <div className="account-field">
                      <label htmlFor="account-first-name" className="account-field-label">First Name</label>
                      <input
                        id="account-first-name"
                        type="text"
                        required
                        autoComplete="given-name"
                        value={form.firstName}
                        onChange={(e) => {
                          const firstName = e.target.value
                          setForm((prev) => ({
                            ...prev,
                            firstName,
                            name: `${firstName} ${prev.lastName || ''}`.trim(),
                          }))
                        }}
                        placeholder="eg. John"
                      />
                    </div>
                    <div className="account-field">
                      <label htmlFor="account-last-name" className="account-field-label">Last Name</label>
                      <input
                        id="account-last-name"
                        type="text"
                        autoComplete="family-name"
                        value={form.lastName}
                        onChange={(e) => {
                          const lastName = e.target.value
                          setForm((prev) => ({
                            ...prev,
                            lastName,
                            name: `${prev.firstName || ''} ${lastName}`.trim(),
                          }))
                        }}
                        placeholder="eg. Francisco"
                      />
                    </div>
                  </div>
                )}

                <div className="account-field">
                  <label htmlFor="account-email" className="account-field-label">Email</label>
                  <input
                    id="account-email"
                    required
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm((value) => ({ ...value, email: e.target.value }))}
                    placeholder="eg. johnfrans@gmail.com"
                  />
                </div>

                <div className="account-field">
                  <label htmlFor="account-password" className="account-field-label">Password</label>
                  <span className="account-password-field">
                    <input
                      id="account-password"
                      required
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={signingUp ? 'new-password' : 'current-password'}
                      value={form.password}
                      onChange={(e) => setForm((value) => ({ ...value, password: e.target.value }))}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                  <span className="account-hint">Must be at least 8 characters.</span>
                </div>

                {signingUp && (
                  <label className="account-check">
                    <input
                      required
                      type="checkbox"
                      checked={form.termsAccepted}
                      onChange={(e) => setForm((value) => ({ ...value, termsAccepted: e.target.checked }))}
                    />
                    <span>
                      I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>.
                    </span>
                  </label>
                )}

                {error && <p className="account-error" role="alert">{error}</p>}

                <button className="account-submit" type="submit" disabled={loading}>
                  {loading ? <LoaderCircle className="spin" size={18} /> : (signingUp ? 'Sign Up' : 'Log In')}
                </button>
              </form>

              <p className="account-toggle">
                {signingUp ? 'Already have an account? ' : "Don't have an account? "}
                <button type="button" onClick={() => switchMode(signingUp ? 'signin' : 'signup')}>
                  {signingUp ? 'Log in' : 'Sign up'}
                </button>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="account-footer">
          <span>© 2026 Butterfly</span>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/cookies">Cookies</Link>
        </footer>
      </section>
    </main>
  )
}
