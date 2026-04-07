import axiosInstance from './axiosConfig.js'
import { fetchCities } from './cityApi.js'

/**
 * Agent Management API Service
 * Handles all agent-related API calls
 */

/**
 * Get all agents
 * @returns {Promise} Response with agents list
 */
export const getAllAgents = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/')
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to fetch agents'
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Create new agent
 * @param {string} username - Agent's username
 * @param {string} password - Agent's password
 * @returns {Promise} Response with created agent
 */
export const createAgent = async (username, password) => {
  try {
    const response = await axiosInstance.post('/api/v1/agent/', {
      username,
      password,
    })
    
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to create agent'
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Toggle agent active/inactive status
 * @param {number} agentId - Agent's ID
 * @param {boolean} isActive - New status
 * @returns {Promise} Response with updated agent
 */
export const toggleAgentStatus = async (agentId, isActive) => {
  try {
    const response = await axiosInstance.put(`/api/v1/agent/${agentId}/status`, {
      is_active: isActive,
    })
    
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to update agent status'
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}



/**
 * Get current agent profile
 * @returns {Promise} Response with agent details including agency_name
 */
export const getAgentProfile = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/me')
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to fetch agent profile'
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Get list of cities
 * @returns {Promise} Response with cities list
 */
export const getCities = async () => {
  const result = await fetchCities()
  if (result.success) {
    return {
      success: true,
      data: result.data
    }
  }
  return result
}

/**
 * Get all buses
 * @returns {Promise} Response with buses list
 */
export const getAllBuses = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/buses')
    return {
      success: true,
      data: response.data || [],
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to fetch buses'
    
    return {
      success: false,
      error: errorMessage,
      data: [],
      status: error.response?.status,
    }
  }
}

/**
 * Create new bus
 * @param {object} busData - {number_plate, seat_capacity, agency_name}
 * @returns {Promise} Response with created bus
 */
export const createBus = async (busData) => {
  try {
    const response = await axiosInstance.post('/api/v1/agent/buses', busData)
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to create bus'
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Get all routes
 * @returns {Promise} Response with routes list
 */
export const getAllRoutes = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/routes')
    return {
      success: true,
      data: response.data || [],
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to fetch routes'
    
    return {
      success: false,
      error: errorMessage,
      data: [],
      status: error.response?.status,
    }
  }
}

/**
 * Create new route
 * @param {object} routeData - {from_city, to_city, stops, bus_id, price}
 * @returns {Promise} Response with created route
 */
export const createRoute = async (routeData) => {
  try {
    // API requires duration instead of stops, so we'll map that and price
    const response = await axiosInstance.post('/api/v1/agent/routes', {
      from_city: routeData.from_city,
      to_city: routeData.to_city,
      stops: routeData.stops || [],
      duration: routeData.duration || 1.0,
      bus_type: routeData.bus_type || 'AC',
      seat_type: routeData.seat_type || 'Seater',
      bus_name: routeData.bus_name || 'Bus',
      price: routeData.price
    })
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    let errorMessage = 'Failed to create route'
    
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
 * Toggle route active/inactive status
 * @param {number} routeId - Route's ID
 * @param {boolean} isActive - New status
 * @returns {Promise} Response with updated route
 */
export const toggleRouteStatus = async (routeId, isActive) => {
  try {
    const response = await axiosInstance.put(`/api/v1/agent/routes/${routeId}`, {
      is_active: isActive
    })
    
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to update route status'
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Toggle bus active/inactive status
 * @param {number} busId - Bus ID
 * @param {boolean} isActive - New status
 * @returns {Promise} Response with updated bus
 */
export const toggleBusStatus = async (busId, isActive) => {
  try {
    const response = await axiosInstance.put(`/api/v1/agent/buses/${busId}`, {
      is_active: isActive
    })
    
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to update bus status'
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Get all schedules
 * @returns {Promise} Response with schedules list
 */
export const getAllSchedules = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/schedules')
    return {
      success: true,
      data: response.data || [],
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to fetch schedules'
    
    return {
      success: false,
      error: errorMessage,
      data: [],
      status: error.response?.status,
    }
  }
}

/**
 * Create new schedule
 * @param {object} scheduleData - {route_id, departure_time, arrival_time}
 * @returns {Promise} Response with created schedule
 */
export const createSchedule = async (scheduleData) => {
  try {
    const response = await axiosInstance.post('/api/v1/agent/schedules', scheduleData)
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to create schedule'
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Toggle schedule active/inactive status
 * @param {number} scheduleId - Schedule ID
 * @param {boolean} isActive - New status
 * @returns {Promise} Response with updated schedule
 */
export const toggleScheduleStatus = async (scheduleId, isActive) => {
  try {
    const response = await axiosInstance.put(`/api/v1/agent/schedules/${scheduleId}`, {
      is_active: isActive
    })
    
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to update schedule status'
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
    }
  }
}

/**
 * Get all agent bookings
 * @returns {Promise} Response with bookings list
 */
export const getAgentBookings = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/bookings')
    return {
      success: true,
      data: response.data || [],
    }
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 
                        error.message || 
                        'Failed to fetch bookings'
    
    return {
      success: false,
      error: errorMessage,
      data: [],
      status: error.response?.status,
    }
  }
}

/**
 * Get ALL buses for admin (all agents)
 * @returns {Promise} Response with buses list
 */
export const getAllBusesForAdmin = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/admin-buses')
    return {
      success: true,
      data: response.data || [],
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Failed to fetch all buses',
      data: [],
    }
  }
}

/**
 * Get ALL routes for admin (all agents)
 * @returns {Promise} Response with routes list
 */
export const getAllRoutesForAdmin = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/admin-routes')
    return {
      success: true,
      data: response.data || [],
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Failed to fetch all routes',
      data: [],
    }
  }
}

export const getMasterConfig = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/master-config')
    return {
      success: true,
      data: response.data || [],
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Failed to fetch master config',
      data: [],
    }
  }
}

export const addMasterOption = async (optionData) => {
  try {
    const response = await axiosInstance.post('/api/v1/agent/master-config', optionData)
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Failed to add master option',
    }
  }
}

export const deleteMasterOption = async (optionId) => {
  try {
    await axiosInstance.delete(`/api/v1/agent/master-config/${optionId}`)
    return {
      success: true,
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Failed to delete master option',
    }
  }
}

export const deleteBusAdmin = async (busId) => {
  try {
    const response = await axiosInstance.delete(`/api/v1/agent/admin-buses/${busId}`)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.detail || 'Failed to delete bus by admin' 
    }
  }
}

export const deleteRouteAdmin = async (routeId) => {
  try {
    const response = await axiosInstance.delete(`/api/v1/agent/admin-routes/${routeId}`)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.detail || 'Failed to delete route by admin' 
    }
  }
}

export const deleteBus = async (busId) => {
  try {
    const response = await axiosInstance.delete(`/api/v1/agent/buses/${busId}`)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.detail || 'Failed to delete bus' 
    }
  }
}

export const deleteRoute = async (routeId) => {
  try {
    const response = await axiosInstance.delete(`/api/v1/agent/routes/${routeId}`)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.detail || 'Failed to delete route' 
    }
  }
}

/**
 * Delete a schedule instance
 */
export const deleteSchedule = async (scheduleId) => {
  try {
    const response = await axiosInstance.delete(`/api/v1/agent/schedules/${scheduleId}`)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.detail || 'Failed to delete schedule' 
    }
  }
}

/**
 * Bulk delete all schedules without bookings
 */
export const deleteAllSchedules = async () => {
  try {
    const response = await axiosInstance.post('/api/v1/agent/schedules/bulk-delete')
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.detail || 'Failed to bulk delete schedules' 
    }
  }
}

export default {
  getAllAgents,
  createAgent,
  toggleAgentStatus,
  getAgentProfile,
  getCities,
  getAllBuses,
  createBus,
  toggleBusStatus,
  getAllRoutes,
  createRoute,
  toggleRouteStatus,
  getAllSchedules,
  createSchedule,
  toggleScheduleStatus,
  getAllBusesForAdmin,
  getAllRoutesForAdmin,
  getMasterConfig,
  addMasterOption,
  deleteMasterOption,
  deleteBusAdmin,
  deleteRouteAdmin,
  deleteBus,
  deleteRoute,
  deleteSchedule,
  deleteAllSchedules,
  getAgentBookings,
}
