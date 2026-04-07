import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary'
import AuthPage from './components/AuthPage'
import AdminDashboard from './pages/AdminDashboard'
import AgentDashboard from './pages/AgentDashboard'
import UserDashboard from './pages/UserDashboard'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  const userRole = localStorage.getItem('role')

  useEffect(() => {
    console.log('✅ App component mounted')
    console.log('📍 Current route:', window.location.pathname)
    console.log('👤 User role:', userRole || 'None (not authenticated)')
    
    // CRITICAL: Hide the fallback loading screen when React renders
    const fallback = document.querySelector('.fallback-message')
    if (fallback) {
      fallback.style.display = 'none'
      console.log('✅ Fallback loading screen hidden')
    }
  }, [userRole])

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          {/* Auth Route */}
          <Route path="/auth" element={<AuthPage />} />

          {/* Admin Routes */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Agent Routes */}
          <Route
            path="/agent/*"
            element={
              <ProtectedRoute requiredRole="agent">
                <AgentDashboard />
              </ProtectedRoute>
            }
          />

          {/* User Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requiredRole="user">
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to dashboard or auth */}
          <Route
            path="/"
            element={
              <Navigate
                to={
                  userRole === 'admin'
                    ? '/admin'
                    : userRole === 'agent'
                    ? '/agent'
                    : userRole === 'user'
                    ? '/dashboard'
                    : '/auth'
                }
                replace
              />
            }
          />
        </Routes>
      </Router>
    </ErrorBoundary>
  )
}

export default App
