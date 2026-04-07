import React, { useState, useEffect } from 'react'
import { fetchCities, addCity, deleteCity } from '../api/cityApi'
import { 
  getAllBusesForAdmin, 
  getAllRoutesForAdmin, 
  getMasterConfig, 
  addMasterOption, 
  deleteMasterOption,
  deleteBusAdmin,
  deleteRouteAdmin
} from '../api/agentApi'
import { useToast } from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import { MapPin, Route, Bus, Plus, Clock, Settings, Trash2, Armchair } from 'lucide-react'

const MasterData = () => {
  const [activeTab, setActiveTab] = useState('cities')
  const [cities, setCities] = useState([])
  const [routes, setRoutes] = useState([])
  const [buses, setBuses] = useState([])
  const [masterConfigs, setMasterConfigs] = useState([])
  const [newCity, setNewCity] = useState('')
  const [newConfig, setNewConfig] = useState({ category: 'bus_type', value: '' })
  const [loading, setLoading] = useState(true)
  const [isAddLoading, setIsAddLoading] = useState(false)
  const { addToast } = useToast()

  const loadData = async () => {
    setLoading(true)
    try {
      const [citiesRes, routesRes, busesRes, masterRes] = await Promise.all([
        fetchCities(),
        getAllRoutesForAdmin(),
        getAllBusesForAdmin(),
        getMasterConfig()
      ])

      if (citiesRes.success) setCities(citiesRes.data)
      if (routesRes.success) setRoutes(routesRes.data)
      if (busesRes.success) setBuses(busesRes.data)
      if (masterRes.success) setMasterConfigs(masterRes.data)
      
    } catch (err) {
      addToast('Error loading master data', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleAddCity = async (e) => {
    e.preventDefault()
    const trimmed = newCity.trim()
    if (!trimmed) {
      addToast('City name cannot be empty', 'error')
      return
    }

    setIsAddLoading(true)
    try {
      const result = await addCity(trimmed)
      if (result.success) {
        addToast('City added successfully', 'success')
        setNewCity('')
        const citiesRes = await fetchCities()
        if (citiesRes.success) setCities(citiesRes.data)
      } else {
        addToast(result.error || 'Error adding city', 'error')
      }
    } catch (err) {
      addToast('Error adding city', 'error')
    } finally {
      setIsAddLoading(false)
    }
  }

  const handleAddConfig = async (e) => {
    e.preventDefault()
    if (!newConfig.value.trim()) {
      addToast('Value cannot be empty', 'error')
      return
    }

    setIsAddLoading(true)
    try {
      const res = await addMasterOption({ ...newConfig, label: newConfig.value })
      if (res.success) {
        addToast(`${newConfig.category === 'bus_type' ? 'Bus' : 'Seat'} type added!`, 'success')
        setNewConfig({ ...newConfig, value: '' })
        const masterRes = await getMasterConfig()
        if (masterRes.success) setMasterConfigs(masterRes.data)
      } else {
        addToast(res.error, 'error')
      }
    } catch (err) {
      addToast('Error adding config', 'error')
    } finally {
      setIsAddLoading(false)
    }
  }

  const handleDeleteConfig = async (id) => {
    if (!window.confirm('Are you sure you want to delete this option?')) return
    
    try {
      const res = await deleteMasterOption(id)
      if (res.success) {
        addToast('Option deleted', 'success')
        const masterRes = await getMasterConfig()
        if (masterRes.success) setMasterConfigs(masterRes.data)
      } else {
        addToast(res.error, 'error')
      }
    } catch (err) {
      addToast('Error deleting config', 'error')
    }
  }

  const handleDeleteCity = async (id) => {
    if (!window.confirm('Are you sure? Removing a city might affect routes using it.')) return
    const res = await deleteCity(id)
    if (res.success) {
      addToast('City deleted', 'success')
      const citiesRes = await fetchCities()
      if (citiesRes.success) setCities(citiesRes.data)
    } else {
      addToast(res.error, 'error')
    }
  }

  const handleDeleteBus = async (id) => {
    if (!window.confirm('Delete this vehicle from fleet?')) return
    const res = await deleteBusAdmin(id)
    if (res.success) {
      addToast('Bus removed from fleet', 'success')
      const busesRes = await getAllBusesForAdmin()
      if (busesRes.success) setBuses(busesRes.data)
    } else {
      addToast(res.error, 'error')
    }
  }

  const handleDeleteRoute = async (id) => {
    if (!window.confirm('Delete this system route?')) return
    const res = await deleteRouteAdmin(id)
    if (res.success) {
      addToast('Route deleted', 'success')
      const routesRes = await getAllRoutesForAdmin()
      if (routesRes.success) setRoutes(routesRes.data)
    } else {
      addToast(res.error, 'error')
    }
  }

  if (loading) return <LoadingSpinner fullScreen={false} size="lg" />

  return (
    <div className="space-y-8 p-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Master Data Control</h1>
          <p className="text-gray-400 text-lg">System-wide management of cities, routes, and fleet inventory</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 p-1 bg-white/5 rounded-xl border border-white/10 w-fit">
        <button
          onClick={() => setActiveTab('cities')}
          className={`px-6 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 ${
            activeTab === 'cities' ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-blue-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <MapPin className="w-4 h-4" />
          Cities
        </button>
        <button
          onClick={() => setActiveTab('routes')}
          className={`px-6 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 ${
            activeTab === 'routes' ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-blue-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Route className="w-4 h-4" />
          Routes
        </button>
        <button
          onClick={() => setActiveTab('buses')}
          className={`px-6 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 ${
            activeTab === 'buses' ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-blue-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Bus className="w-4 h-4" />
          Fleet
        </button>
        <button
          onClick={() => setActiveTab('config')}
          className={`px-6 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 ${
            activeTab === 'config' ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-blue-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Settings className="w-4 h-4" />
          Configurations
        </button>
      </div>

      {/* Cities Section */}
      {activeTab === 'cities' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-purple-400" />
              Register New City
            </h2>
            <form onSubmit={handleAddCity} className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="Enter city name (e.g., Jaipur, Jodhpur)"
                  className="w-full pl-12 pr-4 py-3 bg-gray-900/50 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={isAddLoading}
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20"
              >
                {isAddLoading ? 'Processing...' : 'Register City'}
              </button>
            </form>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">Registered Cities</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-white/5">
                  <tr className="text-gray-400 text-sm uppercase tracking-wider">
                    <th className="py-4 px-6 font-semibold">ID</th>
                    <th className="py-4 px-6 font-semibold">City Name</th>
                    <th className="py-4 px-6 font-semibold">State</th>
                    <th className="py-4 px-6 font-semibold">Created On</th>
                    <th className="py-4 px-6 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {cities.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-gray-500 italic">No cities registered in the system</td>
                    </tr>
                  ) : (
                    cities.map((city) => (
                      <tr key={city.id} className="hover:bg-white/5 transition-colors group">
                        <td className="py-4 px-6 text-gray-500 font-mono text-sm">#{city.id}</td>
                        <td className="py-4 px-6 text-white font-semibold">{city.name}</td>
                        <td className="py-4 px-6 text-gray-400">{city.state || 'Rajasthan'}</td>
                        <td className="py-4 px-6 text-gray-500 text-sm">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3" />
                            {city.created_at ? new Date(city.created_at).toLocaleDateString() : 'N/A'}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button 
                            onClick={() => handleDeleteCity(city.id)}
                            className="p-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-400/10 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Configurations Section */}
      {activeTab === 'config' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-400" />
              Add New Configuration Option
            </h2>
            <form onSubmit={handleAddConfig} className="flex flex-col md:flex-row gap-4">
              <select
                value={newConfig.category}
                onChange={(e) => setNewConfig({ ...newConfig, category: e.target.value })}
                className="px-4 py-3 bg-gray-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="bus_type">Bus Type (e.g. AC, Non-AC)</option>
                <option value="seat_type">Seat Type (e.g. Sleeper, Seater)</option>
              </select>
              <input
                value={newConfig.value}
                onChange={(e) => setNewConfig({ ...newConfig, value: e.target.value })}
                placeholder="Enter value (e.g. VIP, Luxury)"
                className="flex-1 px-4 py-3 bg-gray-900/50 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              <button
                type="submit"
                disabled={isAddLoading}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
              >
                {isAddLoading ? 'Saving...' : 'Add Option'}
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Bus Types Table */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/10">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                   <Bus className="w-4 h-4 text-blue-400" /> Bus Types
                </h3>
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                <table className="w-full text-left">
                  <tbody className="divide-y divide-white/5">
                    {masterConfigs.filter(c => c.category === 'bus_type').map(config => (
                      <tr key={config.id} className="hover:bg-white/5 group">
                        <td className="py-3 px-6 text-white font-medium">{config.value}</td>
                        <td className="py-3 px-6 text-right">
                          <button 
                            onClick={() => handleDeleteConfig(config.id)}
                            className="p-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-400/10 rounded-lg"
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

            {/* Seat Types Table */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/10">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                   <Armchair className="w-4 h-4 text-purple-400" /> Seat Types
                </h3>
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                <table className="w-full text-left">
                  <tbody className="divide-y divide-white/5">
                    {masterConfigs.filter(c => c.category === 'seat_type').map(config => (
                      <tr key={config.id} className="hover:bg-white/5 group">
                        <td className="py-3 px-6 text-white font-medium">{config.value}</td>
                        <td className="py-3 px-6 text-right">
                          <button 
                            onClick={() => handleDeleteConfig(config.id)}
                            className="p-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-400/10 rounded-lg"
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
          </div>
        </div>
      )}

      {/* Routes Section */}
      {activeTab === 'routes' && (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">System Routes</h2>
            <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tighter">
              {routes.length} Active Routes
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-white/5">
                <tr className="text-gray-400 text-sm uppercase tracking-wider">
                  <th className="py-4 px-6 font-semibold">Route</th>
                  <th className="py-4 px-6 font-semibold">Pricing</th>
                  <th className="py-4 px-6 font-semibold">Stops</th>
                  <th className="py-4 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {routes.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-gray-500 italic">No routes published by agents yet</td>
                  </tr>
                ) : (
                  routes.map((route) => (
                    <tr key={route.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col">
                            <span className="text-white font-bold">{route.from_city}</span>
                            <span className="text-xs text-gray-500 uppercase font-mono tracking-tighter">Departure</span>
                          </div>
                          <div className="flex-1 h-px bg-gradient-to-r from-purple-500/50 to-blue-500/50 min-w-[20px] relative">
                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-400 shadow-sm shadow-blue-500/50"></div>
                          </div>
                          <div className="flex flex-col text-right">
                            <span className="text-white font-bold">{route.to_city}</span>
                            <span className="text-xs text-gray-500 uppercase font-mono tracking-tighter">Arrival</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-emerald-400 font-bold text-lg">₹{route.price}</span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1">
                          {route.stops && route.stops.length > 0 ? (
                            route.stops.map((stop, i) => (
                              <span key={i} className="text-[10px] bg-white/10 text-gray-300 px-2 py-0.5 rounded border border-white/5">
                                {stop}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-600">Direct Express</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button 
                          onClick={() => handleDeleteRoute(route.id)}
                          className="p-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-400/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Fleet Section */}
      {activeTab === 'buses' && (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Fleet Inventory</h2>
            <span className="bg-purple-500/20 text-purple-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tighter">
              {buses.length} Vehicles
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-white/5">
                <tr className="text-gray-400 text-sm uppercase tracking-wider">
                  <th className="py-4 px-6 font-semibold">Bus Details</th>
                  <th className="py-4 px-6 font-semibold">Type</th>
                  <th className="py-4 px-6 font-semibold">Capacity</th>
                  <th className="py-4 px-6 font-semibold">Operating Status</th>
                  <th className="py-4 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {buses.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-gray-500 italic">No buses registered by agents</td>
                  </tr>
                ) : (
                  buses.map((bus) => (
                    <tr key={bus.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                            <Bus className="w-6 h-6 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-white font-bold">{bus.name}</p>
                            <p className="text-xs text-gray-500 font-mono tracking-tighter">MOD: {bus.bus_type}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase border ${
                          bus.bus_type?.includes('AC') ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' : 'bg-gray-500/10 text-gray-400 border-gray-500/30'
                        }`}>
                          {bus.bus_type}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                           <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                             <div className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" style={{ width: '100%' }}></div>
                           </div>
                           <span className="text-white text-sm font-bold">{bus.capacity} seats</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${bus.is_active ? 'bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-500'}`}></span>
                          <span className={`text-sm font-semibold ${bus.is_active ? 'text-green-400' : 'text-red-400'}`}>
                            {bus.is_active ? 'Ready' : 'In Shop'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button 
                          onClick={() => handleDeleteBus(bus.id)}
                          className="p-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-400/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default MasterData
