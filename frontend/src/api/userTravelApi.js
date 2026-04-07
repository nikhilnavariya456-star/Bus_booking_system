import axiosInstance from './axiosConfig'

export const searchSchedules = async ({ from_city, to_city }) => {
  try {
    const params = {}
    if (from_city) params.from_city = from_city
    if (to_city) params.to_city = to_city

    const response = await axiosInstance.get('/api/v1/user/search', { params })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Failed to search routes',
    }
  }
}

export const bookTicket = async ({ schedule_id, travel_date, seat_numbers, passenger_name, passenger_age, passenger_gender, passenger_mobile }) => {
  try {
    const response = await axiosInstance.post('/api/v1/user/book', {
      schedule_id,
      travel_date,
      seat_numbers,
      passenger_name,
      passenger_age,
      passenger_gender,
      passenger_mobile,
    })
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Failed to book ticket',
    }
  }
}

export const getBookings = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/user/bookings')
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Failed to fetch booking history',
    }
  }
}

export const cancelBooking = async (booking_id) => {
  try {
    const response = await axiosInstance.patch(`/api/v1/user/bookings/${booking_id}/cancel`)
    return { success: true, data: response.data }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.detail || error.message || 'Failed to cancel booking',
    }
  }
}

export default {
  searchSchedules,
  bookTicket,
  getBookings,
  cancelBooking,
}
