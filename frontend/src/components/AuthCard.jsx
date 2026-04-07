import React from 'react'

/**
 * AuthCard — Premium glassmorphism card
 */
const AuthCard = ({ children }) => (
  <div className="w-full max-w-md">
    <div
      className="relative rounded-3xl overflow-hidden p-8 md:p-10"
      style={{
        background: 'rgba(10, 15, 30, 0.55)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.12)',
        boxShadow: '0 32px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04) inset',
      }}
    >
      {/* Subtle inner glow corners */}
      <div className="pointer-events-none absolute top-0 right-0 w-48 h-48 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)' }} />
      <div className="pointer-events-none absolute bottom-0 left-0 w-48 h-48 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.10) 0%, transparent 70%)' }} />

      <div className="relative z-10 space-y-6">
        {children}
      </div>
    </div>
  </div>
)

export default AuthCard
