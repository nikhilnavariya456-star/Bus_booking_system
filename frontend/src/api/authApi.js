import axiosInstance from './axiosConfig'

/**
 * Authentication API Service
 * Handles all auth-related API calls
 */

/**
 * Login user with username and password
 * @param {string} username - User's username
 * @param {string} password - User's password
 * @returns {Promise} Response with access_token, token_type, and role
 */
export const loginUser = async (username, password) => {
  try {
    const response = await axiosInstance.post('/api/v1/auth/login', {
      username,
      password,
    })
    
    return {
      success: true,
      data: response.data, // { access_token, token_type, role }
    }
  } catch (error) {
    let errorMessage = 'Login failed. Please try again.'
    
    if (error.response?.data?.detail) {
      if (Array.isArray(error.response.data.detail)) {
        // Pydantic validation errors
        errorMessage = error.response.data.detail.map(err => err.msg || err.message).join(', ')
      } else {
        // Regular error message
        errorMessage = error.response.data.detail
      }
    } else if (error.message) {
      errorMessage = error.message
    }
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Register new user
 * @param {string} username - User's username
 * @param {string} password - User's password
 * @returns {Promise} Response with success message
 */
export const registerUser = async (username, password) => {
  try {
    const response = await axiosInstance.post('/api/v1/auth/signup', {
      username,
      password,
    })
    
    return {
      success: true,
      data: response.data, // { msg: "User created successfully" }
    }
  } catch (error) {
    let errorMessage = 'Registration failed. Please try again.'
    
    if (error.response?.data?.detail) {
      if (Array.isArray(error.response.data.detail)) {
        // Pydantic validation errors
        errorMessage = error.response.data.detail.map(err => err.msg || err.message).join(', ')
      } else {
        // Regular error message
        errorMessage = error.response.data.detail
      }
    } else if (error.response?.data?.msg) {
      errorMessage = error.response.data.msg
    } else if (error.message) {
      errorMessage = error.message
    }
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Logout user (local only)
 * Clears stored token, role, and user data
 */
export const logoutUser = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('role')
  localStorage.removeItem('user')
}

/**
 * Get stored token
 * @returns {string|null} JWT token or null
 */
export const getToken = () => {
  return localStorage.getItem('token')
}

/**
 * Get stored role
 * @returns {string|null} User role or null
 */
export const getRole = () => {
  return localStorage.getItem('role')
}

/**
 * Get stored username
 * @returns {string|null} Username or null
 */
export const getUsername = () => {
  return localStorage.getItem('user')
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if token exists
 */
export const isAuthenticated = () => {
  return !!getToken()
}

export default {
  loginUser,
  registerUser,
  logoutUser,
  getToken,
  getRole,
  getUsername,
  isAuthenticated,
}
