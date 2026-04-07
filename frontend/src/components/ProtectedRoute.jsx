import React from 'react'
import { isAuthenticated, getRole } from '../api/authApi'

/**
 * Protected Route Component
 * Checks if user is authenticated before rendering a component
 * Can also check for specific roles
 */
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const authenticated = isAuthenticated()
  const userRole = getRole()

  // If not authenticated, redirect to login
  if (!authenticated) {
    window.location.href = '/auth'
    return null
  }

  // If specific role is required, check if user has it
  if (requiredRole && userRole !== requiredRole) {
    window.location.href = '/unauthorized'
    return null
  }

  // All checks passed, render children
  return <>{children}</>
}

export default ProtectedRoute
