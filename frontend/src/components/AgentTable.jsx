import React, { useState } from 'react'
import { toggleAgentStatus } from '../api/agentApi'
import ToggleSwitch from './ToggleSwitch'
import LoadingSpinner from './LoadingSpinner'

const AgentTable = ({ agents, onStatusChanged, loading }) => {
  const [loadingAgentId, setLoadingAgentId] = useState(null)

  const handleToggle = async (agent) => {
    setLoadingAgentId(agent.id)
    try {
      const result = await toggleAgentStatus(agent.id, !agent.is_active)
      if (result.success) onStatusChanged()
    } finally {
      setLoadingAgentId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!agents || agents.length === 0) {
    return (
      <div
        className="rounded-2xl border border-white/10 p-14 text-center"
        style={{
          background: 'rgba(15,23,42,0.5)',
          backdropFilter: 'blur(16px)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.3)',
        }}
      >
        <div className="text-5xl mb-4">👥</div>
        <p className="text-gray-300 font-medium text-lg">No agents yet</p>
        <p className="text-gray-600 text-sm mt-1">Create your first agent using the form above.</p>
      </div>
    )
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
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Header */}
          <thead>
            <tr className="border-b border-white/8" style={{ background: 'rgba(255,255,255,0.03)' }}>
              {['ID', 'Agent', 'Status', 'Actions'].map(col => (
                <th key={col} className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          {/* Rows */}
          <tbody>
            {agents.map((agent, idx) => (
              <tr
                key={agent.id}
                className="border-b border-white/5 transition-all duration-150 group"
                style={{
                  background: idx % 2 === 0
                    ? 'rgba(255,255,255,0.0)'
                    : 'rgba(255,255,255,0.015)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0
                  ? 'rgba(255,255,255,0.0)'
                  : 'rgba(255,255,255,0.015)'}
              >
                {/* ID */}
                <td className="px-6 py-4">
                  <span className="text-xs font-mono text-gray-500 bg-white/5 px-2 py-1 rounded-md">
                    #{agent.id}
                  </span>
                </td>

                {/* Agent name */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                      style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}
                    >
                      {agent.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{agent.username}</p>
                      <p className="text-xs text-gray-500">Agent</p>
                    </div>
                  </div>
                </td>

                {/* Status badge */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                      agent.is_active
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${agent.is_active ? 'bg-emerald-400' : 'bg-gray-500'}`}
                      style={agent.is_active ? { boxShadow: '0 0 6px #34d399' } : {}}
                    />
                    {agent.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-6 py-4">
                  {loadingAgentId === agent.id ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <ToggleSwitch
                      enabled={agent.is_active}
                      onChange={() => handleToggle(agent)}
                      label={agent.is_active ? 'Deactivate' : 'Activate'}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/8 flex items-center justify-between"
        style={{ background: 'rgba(255,255,255,0.02)' }}>
        <p className="text-xs text-gray-500">
          {agents.filter(a => a.is_active).length} active &nbsp;·&nbsp; {agents.filter(a => !a.is_active).length} inactive
        </p>
        <p className="text-xs text-gray-500">
          Total: <span className="text-white font-semibold">{agents.length}</span>
        </p>
      </div>
    </div>
  )
}

export default AgentTable
