import React, { useState, useEffect } from 'react'
import { MapPin, X } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'
import { getAllRoutes, createRoute, toggleRouteStatus, getMasterConfig, deleteRoute } from '../api/agentApi'
import { Trash2 } from 'lucide-react'

/**
 * Routes Management View
 */
const RoutesView = ({ agent, cities = [], buses = [], onDataChange, addToast }) => {
  const [routes, setRoutes] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [masterConfigs, setMasterConfigs] = useState([])
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    from_city: '',
    to_city: '',
    stops: [],
    bus_id: '',
    price: ''
  })
  const [stopInput, setStopInput] = useState('')

  // Use provided addToast or fallback to console.log
  const toastFunc = addToast || ((msg, type = 'success') => {
    console.log(`[Toast] ${type}: ${msg}`)
  })

  // Fetch routes on mount
  useEffect(() => {
    fetchRoutes()
    fetchConfigs()
  }, [])

  const fetchConfigs = async () => {
    const res = await getMasterConfig()
    if (res.success) setMasterConfigs(res.data)
  }

  const fetchRoutes = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await getAllRoutes()
      if (response.success) {
        setRoutes(response.data || [])
      } else {
        setError(response.error || 'Failed to fetch routes')
      }
    } catch (error) {
      console.error('Error fetching routes:', error)
      setError('Failed to fetch routes')
    } finally {
      setLoading(false)
    }
  }

  const handleAddRouteClick = () => {
    setFormData({
      from_city: '',
      to_city: '',
      stops: [],
      bus_id: '',
      price: '',
      bus_type: masterConfigs.find(c => c.category === 'bus_type')?.value || 'AC',
      seat_type: masterConfigs.find(c => c.category === 'seat_type')?.value || 'Seater',
      duration: ''
    })
    setStopInput('')
    setModalOpen(true)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? (value ? parseFloat(value) : '') : value
    }))
  }

  const handleAddStop = () => {
    if (stopInput.trim() && !formData.stops.includes(stopInput.trim())) {
      setFormData(prev => ({
        ...prev,
        stops: [...prev.stops, stopInput.trim()]
      }))
      setStopInput('')
    }
  }

  const handleRemoveStop = (stop) => {
    setFormData(prev => ({
      ...prev,
      stops: prev.stops.filter(s => s !== stop)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!buses || buses.length === 0) {
      setError('Please create buses first in the Buses section before creating routes')
      return
    }
    
    if (!formData.from_city || !formData.to_city || !formData.bus_id || !formData.price) {
      setError('Please fill all required fields')
      return
    }

    if (formData.from_city === formData.to_city) {
      setError('From and To cities must be different')
      return
    }

    setFormLoading(true)
    setError(null)
    
    const selectedBus = buses.find(b => b.id === parseInt(formData.bus_id))

    try {
      const routeData = {
        from_city: formData.from_city,
        to_city: formData.to_city,
        stops: formData.stops,
        bus_id: parseInt(formData.bus_id),
        price: parseFloat(formData.price),
        bus_type: selectedBus ? selectedBus.bus_type : (masterConfigs.find(c => c.category === 'bus_type')?.value || 'AC'),
        seat_type: selectedBus ? selectedBus.seat_type : (masterConfigs.find(c => c.category === 'seat_type')?.value || 'Seater'),
        bus_name: selectedBus ? selectedBus.name : 'Unknown Bus',
        duration: formData.duration ? parseFloat(formData.duration) : 1.0
      }

      const response = await createRoute(routeData)
      
      if (response.success) {
        setRoutes([response.data, ...routes])
        toastFunc('Route created successfully!', 'success')
        setModalOpen(false)
        setError(null)
        if (onDataChange) onDataChange()
      } else {
        const errorMsg = response.error || 'Failed to create route'
        setError(errorMsg)
        toastFunc(errorMsg, 'error')
      }
    } catch (error) {
      console.error('Error creating route:', error)
      setError('Error creating route')
    } finally {
      setFormLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner fullScreen={false} size="lg" />
  }

  const handleToggleStatus = async (routeId, currentStatus) => {
    try {
      const res = await toggleRouteStatus(routeId, !currentStatus)
      if (res && res.success) {
        toastFunc(`Route ${!currentStatus ? 'Activated' : 'Deactivated'}`, 'success')
        fetchRoutes() // Refresh list
        if (onDataChange) onDataChange()
      } else {
        toastFunc(res.error || 'Failed to toggle status', 'error')
      }
    } catch (err) {
      toastFunc('Error toggling status', 'error')
    }
  }

  const handleDeleteRoute = async (routeId) => {
    if (!window.confirm('Are you sure you want to delete this route? This will also affect associated schedules.')) return
    
    try {
      const res = await deleteRoute(routeId)
      if (res && res.success) {
        toastFunc('Route deleted successfully', 'success')
        fetchRoutes()
        if (onDataChange) onDataChange()
      } else {
        toastFunc(res.error || 'Failed to delete route', 'error')
      }
    } catch (err) {
      toastFunc('Error deleting route', 'error')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/20 rounded-lg">
            <MapPin className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Routes Management</h1>
            <p className="text-gray-400 text-sm">Manage bus routes for {agent?.agency_name || 'Agency'}</p>
          </div>
        </div>
        <button
          onClick={handleAddRouteClick}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium transition-all"
        >
          ➕ Add Route
        </button>
      </div>

      {error && !modalOpen && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Routes Table */}
      {routes && routes.length > 0 ? (
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5 border-b border-white/10">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Route ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">From</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">To</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Stops</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Price</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-200">Action</th>
                </tr>
              </thead>
              <tbody>
                {routes.map((route, idx) => (
                  <tr key={route?.id || idx} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-200">{route?.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-200 font-medium">{route?.from_city}</td>
                    <td className="px-6 py-4 text-sm text-gray-200 font-medium">{route?.to_city}</td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {route?.stops && route.stops.length > 0 
                        ? route.stops.join(', ')
                        : 'Direct route'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-200">₹{route?.price}</td>
                    <td className="px-6 py-4 text-sm text-gray-200">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${route?.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {route?.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-200 flex items-center gap-2">
                      <button 
                        onClick={() => handleToggleStatus(route?.id, route?.is_active)}
                        className={`px-3 py-1 text-xs rounded transition-colors ${route?.is_active ? 'bg-red-500/20 hover:bg-red-500/40 text-red-400' : 'bg-green-500/20 hover:bg-green-500/40 text-green-400'}`}
                      >
                        {route?.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button 
                        onClick={() => handleDeleteRoute(route?.id)}
                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                        title="Delete Route"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-8 text-center">
          <p className="text-gray-400">No routes yet. Click "Add Route" to get started.</p>
        </div>
      )}

      {/* Modal */}
      <div className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${
        modalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`} onClick={() => setModalOpen(false)} />
      
      <div className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md max-h-[90vh] overflow-y-auto transition-all duration-300 ${
        modalOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
      }`}>
        <div className="bg-gray-800 rounded-xl border border-white/20 shadow-2xl">
          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 bg-gray-800">
            <h2 className="text-xl font-bold text-white">Add New Route</h2>
            <button
              onClick={() => setModalOpen(false)}
              className="p-1 hover:bg-white/10 rounded transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="px-6 py-4">
            {buses && buses.length === 0 && (
              <div className="mb-4 p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
                <p className="text-blue-300 text-sm">
                  ℹ️ Please create at least one bus first before adding routes. Go to the Buses section to add buses.
                </p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* From City */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  From City *
                </label>
                <select
                  name="from_city"
                  value={formData.from_city}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select from city</option>
                  {cities.map(city => (
                    <option key={city.id || city.name} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* To City */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  To City *
                </label>
                <select
                  name="to_city"
                  value={formData.to_city}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select to city</option>
                  {cities.map(city => (
                    <option key={city.id || city.name} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Stops */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Stops (Optional)
                </label>
                <div className="flex gap-2 mb-2">
                  <select
                    value={stopInput}
                    onChange={(e) => setStopInput(e.target.value)}
                    className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Select stop</option>
                    {cities.map(city => (
                      <option key={city.id || city.name} value={city.name}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddStop}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    Add
                  </button>
                </div>
                {formData.stops.length > 0 && (
                  <div className="space-y-2">
                    {formData.stops.map((stop, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-blue-500/20 px-3 py-2 rounded-lg">
                        <span className="text-sm text-blue-200">{stop}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveStop(stop)}
                          className="px-2 py-1 text-red-400 hover:bg-red-500/20 rounded transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bus */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Bus *
                </label>
                {buses && buses.length === 0 ? (
                  <div className="p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
                    <p className="text-yellow-300 text-sm">
                      ⚠️ No buses available. Please create buses first in the Buses section.
                    </p>
                  </div>
                ) : (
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
                        {bus?.name} ({bus?.capacity} seats)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Ticket Price (₹) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="500"
                  min="0"
                  step="10"
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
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
                disabled={formLoading || (buses && buses.length === 0)}
                className="w-full py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-lg font-medium transition-all disabled:cursor-not-allowed"
              >
                {formLoading ? 'Creating...' : 'Create Route'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoutesView
