import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { logoutUser } from '../api/authApi'

const menuItems = [
  { label: 'Dashboard', path: '/admin',        icon: '📊' },
  { label: 'Agents',    path: '/admin/agents', icon: '👥' },
  { label: 'Master Data', path: '/admin/master', icon: '⚙️' },
]

const Sidebar = ({ isOpen = true }) => {
  const location = useLocation()
  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    logoutUser()
    window.location.href = '/auth'
  }

  return (
    <div
      className={`fixed left-0 top-0 h-screen border-r border-white/8 backdrop-blur-xl
        transition-all duration-300 z-40 flex flex-col pt-20
        ${isOpen ? 'w-64' : 'w-20'}`}
      style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0.97) 0%, rgba(9,15,32,0.98) 100%)' }}
    >
      {/* Brand stripe at very top */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-indigo-500`} />

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const active = isActive(item.path)
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative flex items-center gap-3.5 px-3 py-3 rounded-xl
                transition-all duration-200 group overflow-hidden
                ${active
                  ? 'text-white bg-white/8'
                  : 'text-gray-400 hover:text-gray-100 hover:bg-white/5'
                }`}
            >
              {/* LEFT highlight bar */}
              <span
                className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full
                  transition-all duration-200
                  ${active ? 'h-6 bg-gradient-to-b from-purple-400 to-blue-500' : 'h-0 bg-transparent'}`}
              />

              {/* Icon */}
              <span className={`text-xl shrink-0 transition-transform duration-200 ${active ? 'scale-110' : 'group-hover:scale-105'}`}>
                {item.icon}
              </span>

              {/* Label */}
              {isOpen && (
                <span className={`font-medium text-sm truncate ${active ? 'text-white' : ''}`}>
                  {item.label}
                </span>
              )}

              {/* Active dot badge */}
              {active && isOpen && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/8">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-3 py-3 rounded-xl
            text-red-400/80 hover:text-red-300 hover:bg-red-500/10
            transition-all duration-200 group"
        >
          <span className="text-xl shrink-0 transition-transform duration-200 group-hover:scale-110">🚪</span>
          {isOpen && <span className="font-medium text-sm">Logout</span>}
        </button>
      </div>
    </div>
  )
}

export default Sidebar
