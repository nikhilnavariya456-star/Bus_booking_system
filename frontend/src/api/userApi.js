import axiosInstance from './axiosConfig'

export const searchSchedules = async (fromCity, toCity, date) => {
  try {
    const payload = {}
    if (fromCity) payload.from_city = fromCity
    if (toCity) payload.to_city = toCity
    if (date) payload.date = date
    
    const response = await axiosInstance.post('/api/v1/user/search', payload)
    return { success: true, data: response.data }
  } catch (error) {
    const detail = error.response?.data?.detail;
    const msg = Array.isArray(detail) ? detail[0].msg : (detail || 'Failed to search schedules');
    return { success: false, error: msg }
  }
}

export const bookTicket = async (payload) => {
  try {
    // paymentData could be sent to a payment gateway endpoint
    // we assume it is validated before making this call
    const response = await axiosInstance.post('/api/v1/user/book', payload)
    return { success: true, data: response.data }
  } catch (error) {
    const detail = error.response?.data?.detail;
    const msg = Array.isArray(detail) ? detail[0].msg : (detail || 'Failed to book ticket');
    return { success: false, error: msg }
  }
}

export const getUserBookings = async () => {
  try {
    const response = await axiosInstance.get('/api/v1/user/bookings')
    return { success: true, data: response.data }
  } catch (error) {
    const detail = error.response?.data?.detail;
    const msg = Array.isArray(detail) ? detail[0].msg : (detail || 'Failed to get bookings');
    return { success: false, error: msg }
  }
}

export const cancelBooking = async (bookingId) => {
  try {
    const response = await axiosInstance.put(`/api/v1/user/bookings/${bookingId}/cancel`)
    return { success: true, data: response.data }
  } catch (error) {
    const detail = error.response?.data?.detail;
    const msg = Array.isArray(detail) ? detail[0].msg : (detail || 'Failed to cancel booking');
    return { success: false, error: msg }
  }
}
