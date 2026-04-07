import axios from 'axios'

/**
 * Axios Instance Configuration
 * Base configuration with API base URL and interceptors
 */
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
})

/**
 * Request Interceptor
 * Automatically attach authorization token if it exists
 */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

/**
 * Response Interceptor
 * Handle global errors like 401 Unauthorized
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // If token is invalid/expired, clear storage and redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('role')
      localStorage.removeItem('user')
      // Redirect to login page
      window.location.href = '/auth'
    }
    return Promise.reject(error)
  }
)

export default axiosInstance
