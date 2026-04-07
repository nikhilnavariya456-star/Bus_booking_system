import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  MapPin,
  Bus,
  Clock,
  Settings,
  LogOut,
  Menu,
  X,
  Users
} from 'lucide-react'
import { logoutUser, getUsername } from '../api/authApi'

/**
 * Agent Dashboard Sidebar Navigation
 */
const AgentDashboardSidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation()
  const currentPath = location.pathname

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: 'Dashboard',
      path: '/agent',
      badge: null
    },
    {
      icon: MapPin,
      label: 'Routes',
      path: '/agent/routes',
      badge: null
    },
    {
      icon: Bus,
      label: 'Buses',
      path: '/agent/buses',
      badge: null
    },
    {
      icon: Clock,
      label: 'Schedules',
      path: '/agent/schedules',
      badge: null
    },
    {
      icon: Users,
      label: 'Bookings',
      path: '/agent/bookings',
      badge: null
    },
    {
      icon: Settings,
      label: 'Settings',
      path: '/agent/settings',
      badge: null
    }
  ]

  const isItemActive = (itemPath) => {
    if (itemPath === '/agent') {
      return currentPath === '/agent'
    }
    return currentPath.startsWith(itemPath)
  }

  const handleLogout = () => {
    logoutUser()
    window.location.href = '/auth'
  }

  const agentName = getUsername()

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-gray-800/50 backdrop-blur-xl border-b border-white/10 z-50 flex items-center px-4 md:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          {isOpen ? (
            <X className="w-5 h-5 text-white" />
          ) : (
            <Menu className="w-5 h-5 text-white" />
          )}
        </button>
        <h1 className="ml-4 font-bold text-white">Agent Dashboard</h1>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-16 h-[calc(100vh-64px)] w-64 bg-gray-800/50 backdrop-blur-xl 
        border-r border-white/10 z-40 transform transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        md:top-0 md:h-screen
      `}>
        {/* Logo Section */}
        <div className="hidden md:flex items-center gap-2 p-6 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Bus className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-lg font-bold text-white">BusTicket</h2>
        </div>

        {/* Agent Info */}
        <div className="md:hidden p-4 border-b border-white/10">
          <p className="text-xs text-gray-400 mb-1">Logged in as</p>
          <p className="text-sm font-semibold text-white truncate">{agentName}</p>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = isItemActive(item.path)

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group
                  ${isActive
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'text-gray-400 hover:bg-white/10 hover:text-white'
                  }
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-gray-500 group-hover:text-gray-300'}`} />
                <span className="text-sm font-medium flex-1">{item.label}</span>
                {item.badge && (
                  <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-semibold rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Bottom Section */}
        <div className="border-t border-white/10 p-4 space-y-2">
          {/* Agent Info for Desktop */}
          <div className="hidden md:block px-4 py-4 bg-white/5 rounded-lg border border-white/10">
            <p className="text-xs text-gray-400 mb-2">Agent</p>
            <p className="text-sm font-semibold text-white truncate">{agentName}</p>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors group border border-red-500/0 hover:border-red-500/30"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}

export default AgentDashboardSidebar
