import axiosInstance from './axiosConfig'

export const fetchCities = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/cities')
    return {
      success: true,
      data: response.data || []
    }
  } catch (error) {
    console.log(error.response?.data || error.message)
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Error fetching cities'
    }
  }
}

export const addCity = async (name) => {
  try {
    const response = await axiosInstance.post('/api/v1/cities', { name })
    return {
      success: true,
      data: response.data?.data
    }
  } catch (error) {
    console.log(error.response?.data || error.message)
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Error adding city',
      status: error.response?.status,
    }
  }
}

export const deleteCity = async (id) => {
  try {
    const response = await axiosInstance.delete(`/api/v1/cities/${id}`)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.detail || 'Failed to delete city' 
    }
  }
}
