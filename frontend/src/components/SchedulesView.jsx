import React, { useState, useEffect } from 'react'
import { Clock, X } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'
import Modal from './Modal'
import SeatMap from './SeatMap'
import { Trash2 } from 'lucide-react'
import { 
  getAllSchedules, 
  createSchedule, 
  deleteSchedule, 
  deleteAllSchedules
} from '../api/agentApi'

/**
 * Schedules Management View
 */
const SchedulesView = ({ routes = [], buses = [], onDataChange, addToast }) => {
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [statusModalOpen, setStatusModalOpen] = useState(false)
  const [selectedSchedule, setSelectedSchedule] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    route_id: '',
    bus_id: '',
    departure_time: '',
    duration: '',
    is_recurring: false,
    recurring_days: []
  })
  const [recurringRules, setRecurringRules] = useState([])
  const [activeTab, setActiveTab] = useState('instances') // 'instances' or 'rules'

  const DAYS_OF_WEEK = [
    { label: 'Mon', value: 'Mon' },
    { label: 'Tue', value: 'Tue' },
    { label: 'Wed', value: 'Wed' },
    { label: 'Thu', value: 'Thu' },
    { label: 'Fri', value: 'Fri' },
    { label: 'Sat', value: 'Sat' },
    { label: 'Sun', value: 'Sun' }
  ]

  // Internal toast fallback if not provided via props
  const showToast = (msg, type = 'success') => {
    if (addToast) {
      addToast(msg, type)
    } else {
      console.log(`[Toast Fallback] ${type}: ${msg}`)
    }
  }

  // Fetch schedules on mount
  useEffect(() => {
    fetchSchedules()
  }, [])

  const fetchSchedules = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await getAllSchedules()
      if (response.success) {
        setSchedules(response.data || [])
      } else {
        setError(response.error || 'Failed to fetch schedules')
      }
    } catch (error) {
      console.error('Error fetching schedules:', error)
      setError('Failed to fetch schedules')
    } finally {
      setLoading(false)
    }
  }

  const handleAddScheduleClick = () => {
    setFormData({
      route_id: '',
      bus_id: '',
      departure_time: '',
      duration: '',
      is_recurring: false,
      recurring_days: []
    })
    setModalOpen(true)
  }

  const handleDayToggle = (dayValue) => {
    setFormData(prev => {
      const currentDays = [...prev.recurring_days]
      if (currentDays.includes(dayValue)) {
        return { ...prev, recurring_days: currentDays.filter(d => d !== dayValue) }
      } else {
        return { ...prev, recurring_days: [...currentDays, dayValue] }
      }
    })
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    const val = type === 'checkbox' ? checked : value
    setFormData(prev => {
      const updated = { ...prev, [name]: val }
      // Auto-fill duration from route when a route is selected
      if (name === 'route_id' && value) {
        const selectedRoute = routes.find(r => r.id === parseInt(value))
        if (selectedRoute && selectedRoute.duration) {
          updated.duration = String(selectedRoute.duration)
        }
      }
      return updated
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.route_id || !formData.bus_id || !formData.departure_time || !formData.duration) {
      setError('Please fill all required fields')
      return
    }

    const selectedBus = buses.find(b => b.id === parseInt(formData.bus_id))
    if (!selectedBus) {
      setError('Selected bus is invalid')
      return
    }

    setFormLoading(true)
    setError(null)
    
    try {
      const startDate = formData.departure_time.split('T')[0] // YYYY-MM-DD
      const scheduleData = {
        route_id: parseInt(formData.route_id),
        bus_id: parseInt(formData.bus_id),
        departure_time: formData.departure_time,
        duration: parseFloat(formData.duration),
        seats_available: selectedBus.capacity,
        is_recurring: formData.is_recurring,
        recurring_days: formData.is_recurring ? formData.recurring_days : null,
        start_date: formData.is_recurring ? startDate : null
      }

      const response = await createSchedule(scheduleData)
      
      if (response.success) {
        showToast('Schedule created successfully!', 'success')
        setModalOpen(false)
        fetchSchedules() // Use fetch instead of state replacement to be safe
        if (onDataChange) onDataChange()
      } else {
        setError(response.error || 'Failed to create schedule')
        showToast(response.error || 'Failed to create schedule', 'error')
      }
    } catch (error) {
      console.error('Error creating schedule:', error)
      setError('Error creating schedule')
    } finally {
      setFormLoading(false)
    }
  }

  const handleToggleStatus = async (scheduleId, currentStatus) => {
    try {
      const { toggleScheduleStatus } = await import('../api/agentApi')
      const res = await toggleScheduleStatus(scheduleId, !currentStatus)
      if (res && res.success) {
        showToast(`Schedule ${!currentStatus ? 'Activated' : 'Deactivated'}`, 'success')
        fetchSchedules() // Refresh list
        if (onDataChange) onDataChange()
      } else {
        showToast(res.error || 'Failed to toggle status', 'error')
      }
    } catch (err) {
      showToast('Error toggling status', 'error')
    }
  }

  const handleDeleteSchedule = async (scheduleId) => {
    if (!window.confirm('Are you sure you want to delete this schedule? This will permanently remove the departure entry.')) return
    
    try {
      const res = await deleteSchedule(scheduleId)
      if (res && res.success) {
        showToast('Schedule deleted successfully', 'success')
        fetchSchedules()
        if (onDataChange) onDataChange()
      } else {
        setError(res.error || 'Failed to delete schedule')
        showToast(res.error || 'Failed to delete schedule', 'error')
      }
    } catch (err) {
      setError('Error deleting schedule')
      showToast('Error deleting schedule', 'error')
    }
  }

  const handleDeleteAllSchedules = async () => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete ALL trip instances that have no active bookings? This action cannot be undone.'
    )
    if (!confirmDelete) return

    try {
      setLoading(true)
      const res = await deleteAllSchedules()
      if (res.success) {
        showToast(`${res.data.deleted_count} schedules deleted successfully. ${res.data.skipped_count} skipped (with bookings).`, 'success')
        fetchSchedules()
        if (onDataChange) onDataChange()
      } else {
        showToast(res.error, 'error')
      }
    } catch (err) {
      showToast('Error clearing schedules', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteRecurringRule = async (scheduleId) => {
    if (!window.confirm('Delete this recurring rule?')) return
    await handleDeleteSchedule(scheduleId)
  }

  const handleViewStatus = (schedule) => {
    setSelectedSchedule(schedule)
    setStatusModalOpen(true)
  }

  if (loading) {
    return <LoadingSpinner fullScreen={false} size="lg" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-orange-500/20 rounded-lg">
            <Clock className="w-6 h-6 text-orange-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Schedules Management</h1>
            <p className="text-gray-400 text-sm">Manage bus departure and arrival times</p>
          </div>
        </div>
        <button
          onClick={handleAddScheduleClick}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium transition-all"
        >
          ➕ Add Schedule
        </button>
      </div>

      <div className="flex items-center gap-4 border-b border-white/10 mb-6">
        <button 
          onClick={() => setActiveTab('instances')}
          className={`pb-2 px-1 text-sm font-medium transition-colors border-b-2 ${activeTab === 'instances' ? 'text-blue-400 border-blue-400' : 'text-gray-400 border-transparent hover:text-white'}`}
        >
          Single Trips
        </button>
        <button 
          onClick={() => setActiveTab('rules')}
          className={`pb-2 px-1 text-sm font-medium transition-colors border-b-2 ${activeTab === 'rules' ? 'text-blue-400 border-blue-400' : 'text-gray-400 border-transparent hover:text-white'}`}
        >
          Virtual Rules
        </button>
        
        {activeTab === 'instances' && schedules.length > 0 && (
          <button 
            onClick={handleDeleteAllSchedules}
            className="ml-auto pb-2 px-1 text-xs font-semibold text-red-500 hover:text-red-400 transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All Instances
          </button>
        )}
      </div>

      {error && !modalOpen && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
          <p className="text-sm text-gray-400 mb-1">Total Schedules</p>
          <h3 className="text-2xl font-bold text-white">{schedules?.length || 0}</h3>
        </div>
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
          <p className="text-sm text-gray-400 mb-1">Active Schedules</p>
          <h3 className="text-2xl font-bold text-green-400">
            {(schedules || []).filter(s => s?.is_active).length}
          </h3>
        </div>
      </div>

      {/* Schedules Table */}
      {schedules && schedules.length > 0 ? (
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            {activeTab === 'instances' ? (
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">ID</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Route</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Bus</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Departure Time</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.filter(s => !s.is_recurring).map((schedule, idx) => {
                    const route = routes.find(r => r?.id === schedule?.route_id)
                    const bus = buses.find(b => b?.id === schedule?.bus_id)
                    return (
                      <tr key={schedule?.id || idx} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-sm text-gray-200">{schedule?.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-200 font-medium">
                          {route ? `${route.from_city} → ${route.to_city}` : `Route #${schedule?.route_id}`}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-200 font-medium">
                          {bus ? `${bus.name}` : `Bus #${schedule?.bus_id}`}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-200">
                          {schedule?.departure_time ? new Date(schedule.departure_time).toLocaleString() : ''}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            schedule?.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {schedule?.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-200">
                          <button onClick={() => handleDeleteSchedule(schedule?.id)} className="p-1 text-red-400 hover:bg-red-400/10 rounded"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            ) : (
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">ID</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Route</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Bus</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Days</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Daily Time</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.filter(s => s.is_recurring).map((rule) => {
                    const route = routes.find(r => r?.id === rule?.route_id)
                    const bus = buses.find(b => b?.id === rule?.bus_id)
                    return (
                      <tr key={rule.id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-sm text-gray-200">{rule.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-200 font-medium">
                          {route ? `${route.from_city} → ${route.to_city}` : `Route #${rule?.route_id}`}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-200 font-medium">
                          {bus ? bus.name : `Bus #${rule?.bus_id}`}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-200">
                          <div className="flex gap-1 flex-wrap">
                            {(rule.recurring_days || []).map(d => (
                              <span key={d} className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-xs">
                                {d}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-200 font-bold">
                          {new Date(rule.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-200">
                          <button 
                            onClick={() => handleDeleteRecurringRule(rule.id)}
                            className="p-1 text-red-400 hover:bg-red-400/10 rounded" title="Delete Rule"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-8 text-center">
          <p className="text-gray-400">No schedules yet. Click "Add Schedule" to get started.</p>
        </div>
      )}

      {/* Modal */}
      <div className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${
        modalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`} onClick={() => setModalOpen(false)} />
      
      <div className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md transition-all duration-300 ${
        modalOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
      }`}>
        <div className="bg-gray-800 rounded-xl border border-white/20 shadow-2xl">
          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <h2 className="text-xl font-bold text-white">Add New Schedule</h2>
            <button
              onClick={() => setModalOpen(false)}
              className="p-1 hover:bg-white/10 rounded transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="px-6 py-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Route */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Route *
                </label>
                <select
                  name="route_id"
                  value={formData.route_id}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select a route</option>
                  {routes.map(route => (
                    <option key={route?.id} value={route?.id}>
                      {route?.from_city} → {route?.to_city} (₹{route?.price})
                    </option>
                  ))}
                </select>
              </div>

              {/* Bus */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Operating Bus *
                </label>
                <select
                  name="bus_id"
                  value={formData.bus_id}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select a bus</option>
                  {buses.map(bus => (
                    <option key={bus?.id} value={bus?.id}>
                      {bus?.name} ({bus?.capacity} seats, {bus?.bus_type})
                    </option>
                  ))}
                </select>
              </div>

              {/* Departure Time */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {formData.is_recurring ? "First Departure Date & Time *" : "Departure Date & Time *"}
                </label>
                <input
                  type="datetime-local"
                  name="departure_time"
                  value={formData.departure_time}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Recurrence Toggle */}
              <div className="pt-2 border-t border-white/10 mt-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_recurring"
                    checked={formData.is_recurring}
                    onChange={handleInputChange}
                    className="w-5 h-5 rounded border-gray-600 outline-none text-blue-500 focus:ring-blue-500 bg-gray-700"
                  />
                  <span className="text-sm font-medium text-gray-300">Set as Recurring Schedule</span>
                </label>
              </div>

              {formData.is_recurring && (
                <div className="space-y-4 bg-blue-500/10 p-4 rounded-lg border border-blue-500/20">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Runs On *
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {DAYS_OF_WEEK.map(day => (
                        <button
                          key={day.value}
                          type="button"
                          onClick={() => handleDayToggle(day.value)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            formData.recurring_days.includes(day.value)
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-700/50 text-gray-400 hover:bg-gray-600 hover:text-white border border-gray-600'
                          }`}
                        >
                          {day.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Duration (hours) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    required
                    min="0.5"
                    step="0.5"
                    placeholder="e.g. 6.5"
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 pr-12"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">hrs</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">How long will the journey take? Auto-filled from route.</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={formLoading}
                className="w-full py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-lg font-medium transition-all"
              >
                {formLoading ? 'Creating...' : 'Create Schedule'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Seat Status Modal */}
      <Modal 
        isOpen={statusModalOpen} 
        onClose={() => setStatusModalOpen(false)}
        title="Live Seat Status"
      >
        <div className="bg-gray-900/50 rounded-xl overflow-hidden p-4">
           {selectedSchedule && (() => {
             const bus = buses.find(b => b.id === selectedSchedule.bus_id)
             const bookedCount = (bus?.capacity || 0) - selectedSchedule.seats_available
             return (
               <SeatMap 
                 capacity={bus?.capacity || 0} 
                 seatType={bus?.seat_type || 'Seater'}
                 bookedCount={bookedCount}
               />
             )
           })()}
        </div>
      </Modal>
    </div>
  )
}

export default SchedulesView
