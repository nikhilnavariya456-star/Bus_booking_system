import React, { useState } from 'react'
import { createAgent } from '../api/agentApi'
import LoadingSpinner from './LoadingSpinner'

const AgentForm = ({ onAgentCreated }) => {
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState({})
  const [success, setSuccess] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const validateForm = () => {
    const e = {}
    if (!formData.username.trim())           e.username = 'Username is required'
    else if (formData.username.length < 3)   e.username = 'At least 3 characters'
    if (!formData.password.trim())           e.password = 'Password is required'
    else if (formData.password.length < 6)   e.password = 'At least 6 characters'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validateForm()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    setSuccess(false)
    setErrors({})
    try {
      const result = await createAgent(formData.username, formData.password)
      if (result.success) {
        setSuccess(true)
        setFormData({ username: '', password: '' })
        onAgentCreated()
        setTimeout(() => setSuccess(false), 3500)
      } else {
        setErrors({ submit: result.error })
      }
    } catch {
      setErrors({ submit: 'An unexpected error occurred' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="rounded-2xl border border-white/10 overflow-hidden"
      style={{
        background: 'rgba(15,23,42,0.6)',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 8px 40px rgba(0,0,0,0.35), 0 1px 0 rgba(255,255,255,0.06) inset',
      }}
    >
      {/* Card header strip */}
      <div className="px-8 py-5 border-b border-white/8 flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#3b82f6)' }}
        >
          ➕
        </div>
        <div>
          <h2 className="text-lg font-bold text-white leading-tight">Create New Agent</h2>
          <p className="text-xs text-gray-500 mt-0.5">Agents can manage routes, buses and schedules</p>
        </div>
      </div>

      {/* Form body */}
      <div className="px-8 py-7">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-widest">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="e.g. agent_rajesh"
              disabled={loading}
              className={`w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-500
                bg-white/5 border transition-all duration-200 outline-none
                focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500/50 focus:bg-white/8
                disabled:opacity-50
                ${errors.username ? 'border-red-500/40 bg-red-500/5' : 'border-white/10 hover:border-white/20'}`}
            />
            {errors.username && (
              <p className="text-xs text-red-400 flex items-center gap-1">
                <span>⚠</span> {errors.username}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-widest">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
              disabled={loading}
              className={`w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-500
                bg-white/5 border transition-all duration-200 outline-none
                focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500/50 focus:bg-white/8
                disabled:opacity-50
                ${errors.password ? 'border-red-500/40 bg-red-500/5' : 'border-white/10 hover:border-white/20'}`}
            />
            {errors.password && (
              <p className="text-xs text-red-400 flex items-center gap-1">
                <span>⚠</span> {errors.password}
              </p>
            )}
          </div>

          {/* Alerts */}
          {errors.submit && (
            <div className="px-4 py-3 rounded-xl text-sm text-red-400 border border-red-500/20"
              style={{ background: 'rgba(239,68,68,0.08)' }}>
              ❌ {errors.submit}
            </div>
          )}
          {success && (
            <div className="px-4 py-3 rounded-xl text-sm text-emerald-400 border border-emerald-500/20"
              style={{ background: 'rgba(16,185,129,0.08)' }}>
              ✅ Agent created successfully!
            </div>
          )}

          {/* Submit button — gradient + hover + active scale */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6
              rounded-xl font-semibold text-sm text-white
              transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
              active:scale-[0.97]"
            style={{
              background: loading
                ? 'rgba(55,65,81,0.8)'
                : 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
              boxShadow: loading ? 'none' : '0 4px 24px rgba(99,102,241,0.4)',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.boxShadow = '0 6px 32px rgba(99,102,241,0.55)' }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.boxShadow = '0 4px 24px rgba(99,102,241,0.4)' }}
          >
            {loading ? (
              <><LoadingSpinner size="sm" /><span>Creating...</span></>
            ) : (
              <><span className="text-base">➕</span><span>Create Agent</span></>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AgentForm
