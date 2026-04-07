import React, { useState } from 'react'
import { loginUser, registerUser } from '../api/authApi'
import AuthCard from './AuthCard'
import Input from './Input'
import Button from './Button'

/* ─────────────────────────────────────────────────────────
   RouteGo — Login / Signup Page
   Background: Unsplash highway photo + dark overlay
   Card: Glassmorphism
───────────────────────────────────────────────────────── */

/** Redirect path per role */
const getRoleRedirectPath = (role) => {
  switch (role?.toLowerCase()) {
    case 'admin': return '/admin'
    case 'agent': return '/agent'
    default:      return '/dashboard'
  }
}

const AuthPage = () => {
  const [isLogin, setIsLogin]           = useState(true)
  const [loading, setLoading]           = useState(false)
  const [errors, setErrors]             = useState({})
  const [formData, setFormData]         = useState({ username: '', password: '', confirmPassword: '' })

  React.useEffect(() => {
    console.log('✅ AuthPage mounted')
    const el = document.querySelector('.fallback-message')
    if (el) el.style.display = 'none'
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const validateLogin = () => {
    const e = {}
    if (!formData.username.trim())              e.username = 'Username is required'
    else if (formData.username.length < 3)      e.username = 'At least 3 characters'
    if (!formData.password.trim())              e.password = 'Password is required'
    else if (formData.password.length < 6)      e.password = 'At least 6 characters'
    return e
  }

  const validateSignup = () => {
    const e = {}
    if (!formData.username.trim())              e.username = 'Username is required'
    else if (formData.username.length < 3)      e.username = 'At least 3 characters'
    if (!formData.password.trim())              e.password = 'Password is required'
    else if (formData.password.length < 6)      e.password = 'At least 6 characters'
    else if (!/@|#/.test(formData.password))    e.password = 'Must contain @ or #'
    if (!formData.confirmPassword.trim())       e.confirmPassword = 'Required'
    else if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = isLogin ? validateLogin() : validateSignup()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    setErrors({})
    try {
      if (isLogin) {
        const result = await loginUser(formData.username, formData.password)
        if (result.success) {
          const { access_token, role, username } = result.data
          localStorage.setItem('token', access_token)
          localStorage.setItem('role', role)
          localStorage.setItem('user', username || formData.username)
          window.location.href = getRoleRedirectPath(role)
        } else {
          setErrors({ submit: result.error })
        }
      } else {
        const result = await registerUser(formData.username, formData.password)
        if (result.success) {
          setFormData({ username: '', password: '', confirmPassword: '' })
          setIsLogin(true)
          setErrors({ submit: null, _success: 'Account created! Sign in below.' })
        } else {
          setErrors({ submit: result.error })
        }
      }
    } catch {
      setErrors({ submit: 'An unexpected error occurred. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const switchTab = (tab) => {
    setIsLogin(tab === 'login')
    setFormData({ username: '', password: '', confirmPassword: '' })
    setErrors({})
  }

  return (
    /* ─── Full-screen container ─── */
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 overflow-hidden">

      {/* ── BACKGROUND: blurred highway photo ── */}
      <div
        className="absolute inset-0 -z-20"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1800&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 40%',
          filter: 'blur(3px) brightness(0.55) saturate(0.8)',
          transform: 'scale(1.05)',
        }}
      />

      {/* ── DARK GRADIENT OVERLAY ── */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: 'linear-gradient(135deg, rgba(5,10,24,0.75) 0%, rgba(15,23,42,0.60) 50%, rgba(5,10,24,0.80) 100%)',
        }}
      />

      {/* ── BRANDING ── */}
      <div className="mb-8 flex flex-col items-center select-none">
        <div className="flex items-center gap-3 mb-2">
          {/* Bus icon badge */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
              boxShadow: '0 8px 32px rgba(99,102,241,0.45)',
            }}
          >
            🚌
          </div>
          <h1
            className="text-4xl font-extrabold tracking-tight text-white"
            style={{ textShadow: '0 2px 24px rgba(99,102,241,0.5)' }}
          >
            Route<span
              style={{
                background: 'linear-gradient(90deg, #60a5fa, #818cf8)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >Go</span>
          </h1>
        </div>
        <p className="text-sm text-blue-300/70 tracking-widest uppercase font-medium">
          Your journey begins here
        </p>
      </div>

      {/* ── GLASS CARD ── */}
      <AuthCard>
        {/* Tab switcher */}
        <div className="flex gap-2 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.06)' }}>
          {['login', 'signup'].map(tab => (
            <button
              key={tab}
              onClick={() => switchTab(tab)}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200"
              style={
                (tab === 'login') === isLogin
                  ? {
                      background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                      color: '#fff',
                      boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
                    }
                  : { color: 'rgba(255,255,255,0.45)' }
              }
            >
              {tab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        {/* Heading inside card */}
        <div className="text-center pt-1 pb-2">
          <h2 className="text-xl font-bold text-white">
            {isLogin ? 'Welcome back 👋' : 'Get started today'}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {isLogin
              ? 'Sign in to manage your bus bookings'
              : 'Create a free account in seconds'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={isLogin ? 'Username' : 'Choose a Username'}
            type="text"
            name="username"
            placeholder={isLogin ? 'Enter your username' : 'Pick a unique username'}
            value={formData.username}
            onChange={handleInputChange}
            error={errors.username}
            icon="👤"
            autoComplete="username"
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleInputChange}
            error={errors.password}
            icon="🔒"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
          />
          {!isLogin && (
            <p className="text-xs text-gray-500 -mt-2">Must be 6+ chars and include @ or #</p>
          )}

          {!isLogin && (
            <Input
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              error={errors.confirmPassword}
              icon="✓"
              autoComplete="new-password"
            />
          )}

          {/* Success message */}
          {errors._success && (
            <div className="px-4 py-3 rounded-xl text-sm text-emerald-400 border border-emerald-500/20"
              style={{ background: 'rgba(16,185,129,0.08)' }}>
              ✅ {errors._success}
            </div>
          )}

          {/* Error message */}
          {errors.submit && (
            <div className="px-4 py-3 rounded-xl text-sm text-red-400 border border-red-500/20"
              style={{ background: 'rgba(239,68,68,0.08)' }}>
              {errors.submit}
            </div>
          )}

          <Button type="submit" loading={loading}>
            {isLogin ? 'Sign In' : 'Create Account'}
          </Button>
        </form>

        {/* Footer toggle */}
        <p className="text-center text-sm text-gray-500">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => switchTab(isLogin ? 'signup' : 'login')}
            className="font-semibold transition-all"
            style={{
              background: 'linear-gradient(90deg,#60a5fa,#818cf8)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {isLogin ? 'Create one' : 'Sign in'}
          </button>
        </p>
      </AuthCard>

      {/* Bottom tagline */}
      <p className="mt-8 text-xs text-white/25 text-center tracking-widest">
        © 2025 RouteGo · Safe & Reliable Bus Booking
      </p>
    </div>
  )
}

export default AuthPage
