import React from 'react'
import { getUsername, logoutUser } from '../api/authApi'

/**
 * Navbar Component
 * Top navigation bar showing admin info
 */
const Navbar = () => {
  const username = getUsername()

  const handleLogout = () => {
    logoutUser()
    window.location.href = '/auth'
  }

  return (
    <div
      className="
        fixed
        top-0
        left-0
        right-0
        h-16
        bg-gradient-to-r
        from-gray-900
        via-gray-900
        to-gray-800
        border-b
        border-white/10
        backdrop-blur-xl
        z-50
        flex
        items-center
        justify-between
        px-8
      "
    >
      {/* Left - Logo/Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center font-bold text-white">
          🚀
        </div>
        <h1 className="text-white font-bold text-lg">Bus Ticket Admin</h1>
      </div>

      {/* Right - User Info */}
      <div className="flex items-center gap-6">
        {/* Admin Name */}
        <div className="hidden md:flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
            {username ? username.charAt(0).toUpperCase() : 'A'}
          </div>
          <div>
            <p className="text-white font-medium text-sm">Admin</p>
            <p className="text-gray-400 text-xs">{username || 'Admin User'}</p>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="
            px-4
            py-2
            rounded-lg
            bg-red-500/10
            text-red-400
            hover:bg-red-500/20
            border
            border-red-400/20
            hover:border-red-400/40
            transition-all
            duration-200
            font-medium
            text-sm
          "
        >
          Logout
        </button>
      </div>
    </div>
  )
}

export default Navbar
