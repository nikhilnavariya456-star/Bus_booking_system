import { useEffect, useState } from 'react'
import { getToken, getRole, getUsername, isAuthenticated, logoutUser } from '../api/authApi'

/**
 * Custom Hook: useAuth
 * Provides authentication state and utilities
 * 
 * @returns {Object} Authentication state and methods
 */
export const useAuth = () => {
  const [auth, setAuth] = useState({
    isAuthenticated: false,
    token: null,
    role: null,
    username: null,
    loading: true,
  })

  // Initialize auth state on mount
  useEffect(() => {
    const token = getToken()
    const role = getRole()
    const username = getUsername()

    setAuth({
      isAuthenticated: !!token,
      token,
      role,
      username,
      loading: false,
    })
  }, [])

  const logout = () => {
    logoutUser()
    setAuth({
      isAuthenticated: false,
      token: null,
      role: null,
      username: null,
      loading: false,
    })
  }

  return {
    ...auth,
    logout,
  }
}

/**
 * Custom Hook: useRequireAuth
 * Ensures user is authenticated, redirects to login if not
 * 
 * @returns {boolean} Is authenticated
 */
export const useRequireAuth = () => {
  const { isAuthenticated, loading } = useAuth()

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = '/auth'
    }
  }, [isAuthenticated, loading])

  return isAuthenticated && !loading
}

/**
 * Custom Hook: useRequireRole
 * Ensures user has specific role, redirects if not
 * 
 * @param {string} requiredRole - Required role (admin, agent, user)
 * @returns {boolean} Does user have required role
 */
export const useRequireRole = (requiredRole) => {
  const { role, loading } = useAuth()

  useEffect(() => {
    if (!loading && role !== requiredRole) {
      window.location.href = '/unauthorized'
    }
  }, [role, requiredRole, loading])

  return role === requiredRole && !loading
}

/**
 * Custom Hook: useLogout
 * Provides logout functionality
 * 
 * @returns {Function} Logout handler
 */
export const useLogout = () => {
  const { logout } = useAuth()

  return () => {
    logout()
    window.location.href = '/auth'
  }
}

export default useAuth
