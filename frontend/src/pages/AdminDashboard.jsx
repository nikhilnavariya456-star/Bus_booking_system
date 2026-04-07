import React, { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useRequireRole } from '../hooks/useAuth'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import AgentForm from '../components/AgentForm'
import AgentTable from '../components/AgentTable'
import MasterData from './MasterData'
import { getAllAgents } from '../api/agentApi'
import { useToast } from '../components/Toast'
import ToastContainer from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'

/**
 * Admin Dashboard Page
 * Main admin interface for managing agents
 */
const AdminDashboard = () => {
  // Auth check - only admins can access
  const isAdmin = useRequireRole('admin')

  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const { toasts, addToast, removeToast } = useToast()

  // Load agents on mount
  useEffect(() => {
    fetchAgents()
  }, [])

  const fetchAgents = async () => {
    setLoading(true)
    try {
      const result = await getAllAgents()

      if (result.success) {
        setAgents(result.data)
      } else {
        addToast(result.error, 'error')
      }
    } catch (error) {
      addToast('Failed to load agents', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleAgentCreated = () => {
    addToast('Agent created successfully!', 'success')
    fetchAgents()
  }

  const handleStatusChanged = () => {
    addToast('Agent status updated!', 'success')
    fetchAgents()
  }

  // Waiting for auth check
  if (!isAdmin) {
    return <LoadingSpinner fullScreen />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 relative">
      {/* Background gradient orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full filter blur-3xl -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full filter blur-3xl -z-10 pointer-events-none"></div>

      {/* Toast Container */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* Navbar */}
      <Navbar />

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} />

      {/* Main Content */}
      <main
        className={`
          transition-all
          duration-300
          pt-20
          ${sidebarOpen ? 'ml-64' : 'ml-20'}
        `}
      >
        <div className="p-8 max-w-7xl">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <span>👥</span>
              Agent Management
            </h1>
            <p className="text-gray-400">
              Create and manage bus ticket agents
            </p>
          </div>

          <Routes>
            <Route
              path="/"
              element={
                <div className="space-y-8">
                  <AgentForm onAgentCreated={handleAgentCreated} />
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                      <span>📋</span>
                      All Agents
                    </h2>
                    <AgentTable
                      agents={agents}
                      onStatusChanged={handleStatusChanged}
                      loading={loading}
                    />
                  </div>
                </div>
              }
            />

            <Route
              path="/agents"
              element={
                <div className="space-y-8">
                  <AgentForm onAgentCreated={handleAgentCreated} />
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                      <span>📋</span>
                      All Agents
                    </h2>
                    <AgentTable
                      agents={agents}
                      onStatusChanged={handleStatusChanged}
                      loading={loading}
                    />
                  </div>
                </div>
              }
            />

            <Route
              path="/master"
              element={<MasterData />}
            />
            <Route
              path="/cities"
              element={<MasterData />}
            />
          </Routes>
        </div>
      </main>

      {/* Toggle Sidebar Button (Mobile) */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="
          fixed
          bottom-8
          right-8
          w-12
          h-12
          rounded-full
          bg-gradient-to-r
          from-purple-500
          to-blue-500
          text-white
          flex
          items-center
          justify-center
          hover:scale-110
          transition-transform
          duration-200
          z-40
          md:hidden
        "
      >
        ☰
      </button>
    </div>
  )
}

export default AdminDashboard
