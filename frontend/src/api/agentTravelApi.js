import axiosInstance from './axiosConfig'

// ============================================================================
// 🚌 ROUTES API
// ============================================================================

/**
 * Get all routes for the agent
 * @returns {Promise} { success, data: routes[], status }
 */
export const getAllRoutes = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/routes')
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to fetch routes',
      status: error.response?.status || 500
    }
  }
}

/**
 * Get single route by ID
 * @param {number} routeId - Route ID
 * @returns {Promise} { success, data: route, status }
 */
export const getRouteById = async (routeId) => {
  try {
    const response = await axiosInstance.get(`/api/v1/agent/routes/${routeId}`)
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to fetch route',
      status: error.response?.status || 500
    }
  }
}

/**
 * Create a new route
 * @param {object} routeData - Route data { from, to, stops }
 * @returns {Promise} { success, data: route, status }
 */
export const createRoute = async (routeData) => {
  try {
    const response = await axiosInstance.post('/api/v1/agent/routes', routeData)
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to create route',
      status: error.response?.status || 500
    }
  }
}

/**
 * Update a route
 * @param {number} routeId - Route ID
 * @param {object} updateData - Update data
 * @returns {Promise} { success, data: route, status }
 */
export const updateRoute = async (routeId, updateData) => {
  try {
    const response = await axiosInstance.put(`/api/v1/agent/routes/${routeId}`, updateData)
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to update route',
      status: error.response?.status || 500
    }
  }
}

/**
 * Delete a route
 * @param {number} routeId - Route ID
 * @returns {Promise} { success, status }
 */
export const deleteRoute = async (routeId) => {
  try {
    const response = await axiosInstance.delete(`/api/v1/agent/routes/${routeId}`)
    return {
      success: true,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to delete route',
      status: error.response?.status || 500
    }
  }
}

// ============================================================================
// 🚗 BUSES API
// ============================================================================

/**
 * Get all buses for the agent
 * @returns {Promise} { success, data: buses[], status }
 */
export const getAllBuses = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/buses')
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to fetch buses',
      status: error.response?.status || 500
    }
  }
}

/**
 * Get single bus by ID
 * @param {number} busId - Bus ID
 * @returns {Promise} { success, data: bus, status }
 */
export const getBusById = async (busId) => {
  try {
    const response = await axiosInstance.get(`/api/v1/agent/buses/${busId}`)
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to fetch bus',
      status: error.response?.status || 500
    }
  }
}

/**
 * Create a new bus
 * @param {object} busData - Bus data { number_plate, total_seats, route_id }
 * @returns {Promise} { success, data: bus, status }
 */
export const createBus = async (busData) => {
  try {
    const response = await axiosInstance.post('/api/v1/agent/buses', busData)
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to create bus',
      status: error.response?.status || 500
    }
  }
}

/**
 * Update a bus
 * @param {number} busId - Bus ID
 * @param {object} updateData - Update data
 * @returns {Promise} { success, data: bus, status }
 */
export const updateBus = async (busId, updateData) => {
  try {
    const response = await axiosInstance.put(`/api/v1/agent/buses/${busId}`, updateData)
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to update bus',
      status: error.response?.status || 500
    }
  }
}

/**
 * Delete a bus
 * @param {number} busId - Bus ID
 * @returns {Promise} { success, status }
 */
export const deleteBus = async (busId) => {
  try {
    const response = await axiosInstance.delete(`/api/v1/agent/buses/${busId}`)
    return {
      success: true,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to delete bus',
      status: error.response?.status || 500
    }
  }
}

// ============================================================================
// 📅 SCHEDULES API
// ============================================================================

/**
 * Get all schedules for the agent
 * @returns {Promise} { success, data: schedules[], status }
 */
export const getAllSchedules = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/agent/schedules')
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to fetch schedules',
      status: error.response?.status || 500
    }
  }
}

/**
 * Create a new schedule
 * @param {object} scheduleData - Schedule data
 * @returns {Promise} { success, data: schedule, status }
 */
export const createSchedule = async (scheduleData) => {
  try {
    const response = await axiosInstance.post('/api/v1/agent/schedules', scheduleData)
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to create schedule',
      status: error.response?.status || 500
    }
  }
}

/**
 * Update a schedule
 * @param {number} scheduleId - Schedule ID
 * @param {object} updateData - Update data
 * @returns {Promise} { success, data: schedule, status }
 */
export const updateSchedule = async (scheduleId, updateData) => {
  try {
    const response = await axiosInstance.put(`/api/v1/agent/schedules/${scheduleId}`, updateData)
    return {
      success: true,
      data: response.data,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to update schedule',
      status: error.response?.status || 500
    }
  }
}

/**
 * Delete a schedule
 * @param {number} scheduleId - Schedule ID
 * @returns {Promise} { success, status }
 */
export const deleteSchedule = async (scheduleId) => {
  try {
    const response = await axiosInstance.delete(`/api/v1/agent/schedules/${scheduleId}`)
    return {
      success: true,
      status: response.status
    }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || 'Failed to delete schedule',
      status: error.response?.status || 500
    }
  }
}

// ============================================================================
// 📊 DUMMY DATA (for testing before backend is ready)
// ============================================================================

export const getDummyRoutes = () => [
  {
    id: 1,
    from: 'New Delhi',
    to: 'Mumbai',
    stops: ['Agra', 'Gwalior', 'Indore'],
    price: 850,
    is_active: true,
    created_at: '2024-01-15'
  },
  {
    id: 2,
    from: 'Bangalore',
    to: 'Chennai',
    stops: ['Vellore', 'Chengalpattu'],
    price: 450,
    is_active: true,
    created_at: '2024-01-10'
  },
  {
    id: 3,
    from: 'Kolkata',
    to: 'Patna',
    stops: ['Siliguri'],
    price: 320,
    is_active: false,
    created_at: '2024-01-05'
  }
]

export const getDummyBuses = () => [
  {
    id: 1,
    number_plate: 'DL-01-AB-1234',
    total_seats: 52,
    route_id: 1,
    is_active: true,
    created_at: '2024-01-15'
  },
  {
    id: 2,
    number_plate: 'DL-01-CD-5678',
    total_seats: 45,
    route_id: 1,
    is_active: true,
    created_at: '2024-01-12'
  },
  {
    id: 3,
    number_plate: 'KA-01-EF-9012',
    total_seats: 52,
    route_id: 2,
    is_active: false,
    created_at: '2024-01-20'
  }
]

export const getDummySchedules = () => [
  {
    id: 1,
    bus_id: 1,
    departure_time: '08:00 AM',
    arrival_time: '08:00 PM (next day)',
    is_active: true
  },
  {
    id: 2,
    bus_id: 1,
    departure_time: '06:00 PM',
    arrival_time: '06:00 AM (next day)',
    is_active: true
  },
  {
    id: 3,
    bus_id: 2,
    departure_time: '10:00 AM',
    arrival_time: '10:00 PM (next day)',
    is_active: true
  }
]
