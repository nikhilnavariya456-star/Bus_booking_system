import React, { useState, useEffect } from 'react'
import { Bus, X } from 'lucide-react'
import DataTable from './DataTable'
import Modal from './Modal'
import LoadingSpinner from './LoadingSpinner'
import SeatMap from './SeatMap'
import { Trash2 } from 'lucide-react'
import { getAllBuses, createBus, getMasterConfig, deleteBus } from '../api/agentApi'

/**
 * Buses Management View
 */
const BusesView = ({ agent, onDataChange }) => {
  const [buses, setBuses] = useState([])
  const [masterConfigs, setMasterConfigs] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [layoutModalOpen, setLayoutModalOpen] = useState(false)
  const [selectedBus, setSelectedBus] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    capacity: 40,
    bus_type: '',
    seat_type: ''
  })

  // Safe toast - fallback to console.log if unavailable
  const addToast = (msg, type = 'success') => {
    console.log(`[Toast] ${type}: ${msg}`)
  }

  // Fetch buses on mount
  useEffect(() => {
    fetchBuses()
    fetchConfigs()
  }, [])

  const fetchConfigs = async () => {
    const res = await getMasterConfig()
    if (res.success) setMasterConfigs(res.data)
  }

  const fetchBuses = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await getAllBuses()
      if (response.success) {
        setBuses(response.data || [])
      } else {
        setError(response.error || 'Failed to fetch buses')
        setBuses([])
      }
    } catch (error) {
      console.error('Error fetching buses:', error)
      setError('Failed to fetch buses')
      setBuses([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddBusClick = () => {
    setFormData({
      name: '',
      capacity: 40,
      bus_type: masterConfigs.find(c => c.category === 'bus_type')?.value || '',
      seat_type: masterConfigs.find(c => c.category === 'seat_type')?.value || ''
    })
    setModalOpen(true)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'capacity' ? parseInt(value) || 40 : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      setError('Please enter bus name / registration number')
      return
    }

    if (formData.capacity < 10 || formData.capacity > 100) {
      setError('Seat capacity must be between 10 and 100')
      return
    }

    setFormLoading(true)
    setError(null)
    
    try {
      const busData = {
        name: formData.name.trim(),
        capacity: formData.capacity,
        bus_type: formData.bus_type,
        seat_type: formData.seat_type
      }

      const response = await createBus(busData)
      
      if (response.success) {
        setBuses([response.data, ...buses])
        addToast('Bus created successfully!', 'success')
        setModalOpen(false)
        setFormData({
          name: '',
          capacity: 40,
          bus_type: masterConfigs.find(c => c.category === 'bus_type')?.value || '',
          seat_type: masterConfigs.find(c => c.category === 'seat_type')?.value || ''
        })
        // Refresh data
        if (onDataChange) onDataChange()
      } else {
        setError(response.error || 'Failed to create bus')
        addToast(response.error || 'Failed to create bus', 'error')
      }
    } catch (error) {
      console.error('Error creating bus:', error)
      setError('Error creating bus')
      addToast('Error creating bus', 'error')
    } finally {
      setFormLoading(false)
    }
  }

  const handleToggleStatus = async (busId, currentStatus) => {
    try {
      const { toggleBusStatus } = await import('../api/agentApi')
      const res = await toggleBusStatus(busId, !currentStatus)
      if (res && res.success) {
        addToast(`Bus ${!currentStatus ? 'Activated' : 'Deactivated'}`, 'success')
        fetchBuses() // Refresh list
        if (onDataChange) onDataChange()
      } else {
        addToast(res.error || 'Failed to toggle status', 'error')
      }
    } catch (err) {
      addToast('Error toggling status', 'error')
    }
  }

  const handleDeleteBus = async (busId) => {
    if (!window.confirm('Are you sure you want to delete this bus? This will also delete all routes and schedules associated with it.')) return
    
    try {
      const res = await deleteBus(busId)
      if (res && res.success) {
        addToast('Bus deleted successfully', 'success')
        fetchBuses()
        if (onDataChange) onDataChange()
      } else {
        addToast(res.error || 'Failed to delete bus', 'error')
      }
    } catch (err) {
      addToast('Error deleting bus', 'error')
    }
  }

  const handleViewLayout = (bus) => {
    setSelectedBus(bus)
    setLayoutModalOpen(true)
  }

  if (loading) {
    return <LoadingSpinner fullScreen={false} size="lg" />
  }

  const columns = [
    { key: 'id', label: 'Bus ID', sortable: true },
    { key: 'name', label: 'Registration/Name', sortable: true },
    { key: 'details', label: 'Type', sortable: false },
    { key: 'capacity', label: 'Capacity', type: 'number', sortable: true },
    { key: 'is_active', label: 'Status', type: 'status', sortable: false },
    { key: 'action', label: 'Action', sortable: false }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/20 rounded-lg">
            <Bus className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Buses Management</h1>
            <p className="text-gray-400 text-sm">Manage your bus fleet for {agent?.agency_name || 'Agency'}</p>
          </div>
        </div>
        <button
          onClick={handleAddBusClick}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium transition-all"
        >
          ➕ Add Bus
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
          <p className="text-sm text-gray-400 mb-1">Total Buses</p>
          <h3 className="text-2xl font-bold text-white">{buses?.length || 0}</h3>
        </div>
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
          <p className="text-sm text-gray-400 mb-1">Active</p>
          <h3 className="text-2xl font-bold text-green-400">
            {(buses || []).filter(b => b?.is_active).length}
          </h3>
        </div>
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
          <p className="text-sm text-gray-400 mb-1">Total Capacity</p>
          <h3 className="text-2xl font-bold text-blue-400">
            {(buses || []).reduce((sum, b) => sum + (b?.capacity || 0), 0)} seats
          </h3>
        </div>
      </div>

      {/* Data Table */}
      {buses && buses.length > 0 ? (
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5 border-b border-white/10">
                <tr>
                  {columns.map(col => (
                    <th key={col.key} className="px-6 py-3 text-left text-sm font-semibold text-gray-200">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {buses.map((bus, idx) => (
                  <tr key={bus?.id || idx} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-200">{bus?.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-200 font-medium">{bus?.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-200 font-medium">{bus?.bus_type} • {bus?.seat_type}</td>
                    <td className="px-6 py-4 text-sm text-gray-200">{bus?.capacity} seats</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        bus?.is_active 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {bus?.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-200">
                      <button 
                        onClick={() => handleToggleStatus(bus?.id, bus?.is_active)}
                        className={`px-3 py-1 text-xs rounded transition-colors ${bus?.is_active ? 'bg-red-500/20 hover:bg-red-500/40 text-red-400' : 'bg-green-500/20 hover:bg-green-500/40 text-green-400'}`}
                      >
                        {bus?.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button 
                        onClick={() => handleViewLayout(bus)}
                        className="ml-2 px-3 py-1 text-xs rounded bg-blue-500/20 hover:bg-blue-500/40 text-blue-400 transition-colors"
                      >
                        Layout
                      </button>
                      <button 
                        onClick={() => handleDeleteBus(bus?.id)}
                        className="ml-2 p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                        title="Delete Bus"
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
          <p className="text-gray-400">No buses yet. Click "Add Bus" to get started.</p>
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
            <h2 className="text-xl font-bold text-white">Add New Bus</h2>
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
              {/* Agency (Read-only) */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Travel Agency
                </label>
                <input
                  type="text"
                  value={agent?.agency_name || 'Loading...'}
                  disabled
                  className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-gray-400 cursor-not-allowed"
                />
              </div>

              {/* Bus Name / Registration Number */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Bus Name or Registration *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. RJ14AB1234 or Express Bus"
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-4">
                {/* Bus Type */}
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Bus Type *
                  </label>
                  <select
                    name="bus_type"
                    value={formData.bus_type}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    required
                  >
                    <option value="">Select Type</option>
                    {masterConfigs.filter(c => c.category === 'bus_type').map(config => (
                      <option key={config.id} value={config.value}>{config.value}</option>
                    ))}
                  </select>
                </div>

                {/* Seat Type */}
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Seat Type *
                  </label>
                  <select
                    name="seat_type"
                    value={formData.seat_type}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    required
                  >
                    <option value="">Select Category</option>
                    {masterConfigs.filter(c => c.category === 'seat_type').map(config => (
                      <option key={config.id} value={config.value}>{config.value}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Seat Capacity */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Seat Capacity *
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  min="10"
                  max="100"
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
                disabled={formLoading}
                className="w-full py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-lg font-medium transition-all"
              >
                {formLoading ? 'Creating...' : 'Create Bus'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Layout Modal */}
      <Modal 
        isOpen={layoutModalOpen} 
        onClose={() => setLayoutModalOpen(false)}
        title={`Bus Layout: ${selectedBus?.name || 'N/A'}`}
      >
        <div className="bg-gray-900/50 rounded-xl overflow-hidden p-4">
           {selectedBus && (
             <SeatMap 
               capacity={selectedBus.capacity} 
               seatType={selectedBus.seat_type} 
             />
           )}
        </div>
      </Modal>
    </div>
  )
}

export default BusesView
