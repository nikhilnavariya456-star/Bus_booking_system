import { useState, useCallback } from 'react'

/**
 * Custom Toast Hook
 * Provides toast notification functionality
 */
export const useToast = () => {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success', duration = 3000) => {
    const id = Date.now()
    const toast = { id, message, type }

    setToasts((prev) => [...prev, toast])

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }

    return id
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  return { toasts, addToast, removeToast }
}

/**
 * Toast Container Component
 * Displays toast notifications
 */
const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            px-6
            py-3
            rounded-lg
            text-white
            font-medium
            backdrop-blur-xl
            border
            animate-fadeIn
            cursor-pointer
            transition-all
            duration-300
            ${
              toast.type === 'success'
                ? 'bg-green-500/20 border-green-400/30 text-green-300'
                : toast.type === 'error'
                ? 'bg-red-500/20 border-red-400/30 text-red-300'
                : 'bg-blue-500/20 border-blue-400/30 text-blue-300'
            }
          `}
          onClick={() => removeToast(toast.id)}
        >
          <div className="flex items-center gap-3">
            {toast.type === 'success' && <span>✅</span>}
            {toast.type === 'error' && <span>❌</span>}
            {toast.type === 'info' && <span>ℹ️</span>}
            <span>{toast.message}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default ToastContainer
