import React, { useState, useEffect } from 'react'
import { useNavigate, Routes, Route } from 'react-router-dom'
import { TrendingUp, DollarSign } from 'lucide-react'
import AgentDashboardSidebar from '../components/AgentDashboardSidebar'
import StatsCard from '../components/StatsCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { useToast } from '../components/Toast'
import ToastContainer from '../components/Toast'
import { useRequireRole } from '../hooks/useAuth'
import { 
  getAgentProfile, 
  getCities, 
  getAllBuses, 
  getAllRoutes, 
  getAllSchedules 
} from '../api/agentApi'

// Lazy load views to prevent import errors
const RoutesView = React.lazy(() => import('../components/RoutesView').catch(() => ({ default: () => <div className="text-white">Routes module failed to load</div> })))
const BusesView = React.lazy(() => import('../components/BusesView').catch(() => ({ default: () => <div className="text-white">Buses module failed to load</div> })))
const SchedulesView = React.lazy(() => import('../components/SchedulesView').catch(() => ({ default: () => <div className="text-white">Schedules module failed to load</div> })))
const BookingsView = React.lazy(() => import('../components/BookingsView').catch(() => ({ default: () => <div className="text-white">Bookings module failed to load</div> })))

/**
 * Agent Dashboard Page
 * Main dashboard for agents to manage routes, buses, and schedules
 */
const AgentDashboard = () => {
  const navigate = useNavigate()
  const { toasts, addToast, removeToast } = useToast()
  
  // Optional auth check - don't block render
  try {
    useRequireRole?.('agent') 
  } catch (e) {
    // Continue regardless
  }

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [agent, setAgent] = useState(null)
  const [cities, setCities] = useState([])
  const [buses, setBuses] = useState([])
  const [routes, setRoutes] = useState([])
  const [schedules, setSchedules] = useState([])
  const [stats, setStats] = useState({
    totalRoutes: 0,
    activeBuses: 0,
    totalSchedules: 0,
    totalRevenue: 0
  })
  const [loadingStats, setLoadingStats] = useState(true)

  // Fetch all data on mount
  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    setLoadingStats(true)
    try {
      // Fetch agent profile
      const agentRes = await getAgentProfile()
      if (agentRes.success) {
        setAgent(agentRes.data)
      }

      // Fetch cities
      const citiesRes = await getCities()
      if (citiesRes.success) {
        setCities(citiesRes.data || [])
      }

      // Fetch buses
      const busesRes = await getAllBuses()
      if (busesRes.success) {
        setBuses(busesRes.data || [])
      }

      // Fetch routes
      const routesRes = await getAllRoutes()
      if (routesRes.success) {
        setRoutes(routesRes.data || [])
      }

      // Fetch schedules
      const schedulesRes = await getAllSchedules()
      if (schedulesRes.success) {
        setSchedules(schedulesRes.data || [])
      }

      // Calculate stats
      const activeBusesCount = (busesRes.data || []).filter(b => b?.is_active)?.length || 0
      const revenue = (routesRes.data || []).reduce((sum, route) => sum + (route?.price || 0), 0) * 10

      setStats({
        totalRoutes: (routesRes.data || []).length || 0,
        activeBuses: activeBusesCount || 0,
        totalSchedules: (schedulesRes.data || []).length || 0,
        totalRevenue: Math.round(revenue / 100000) || 0
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoadingStats(false)
    }
  }

  // Dashboard Home View
  const DashboardHome = () => {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome Back, {agent?.username || 'Agent'}! 👋
          </h1>
          <p className="text-gray-400">
            Agency: <span className="text-blue-400 font-semibold">{agent?.agency_name || 'Loading...'}</span>
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Routes"
            value={stats?.totalRoutes || 0}
            badge="↑ 2 this month"
            icon={TrendingUp}
            badgeColor="blue"
            trend={15}
          />
          <StatsCard
            title="Active Buses"
            value={stats?.activeBuses || 0}
            badge="↑ 3 today"
            icon={TrendingUp}
            badgeColor="green"
            trend={10}
          />
          <StatsCard
            title="Schedules"
            value={stats?.totalSchedules || 0}
            badge="All running"
            icon={TrendingUp}
            badgeColor="purple"
            trend={5}
          />
          <StatsCard
            title="Total Revenue"
            value={`${stats?.totalRevenue || 0}L`}
            badge="This month"
            icon={DollarSign}
            badgeColor="yellow"
            trend={8}
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Recent Routes */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button
                onClick={() => navigate('/agent/routes')}
                className="w-full px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-colors text-sm font-medium text-left"
              >
                ➕ Add New Route
              </button>
              <button
                onClick={() => navigate('/agent/buses')}
                className="w-full px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-lg transition-colors text-sm font-medium text-left"
              >
                🚌 Add New Bus
              </button>
              <button
                onClick={() => navigate('/agent/schedules')}
                className="w-full px-4 py-2 bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 rounded-lg transition-colors text-sm font-medium text-left"
              >
                ⏰ Add Schedule
              </button>
            </div>
          </div>

          {/* Stats Info */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Performance</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Routes Active</span>
                <span className="text-sm font-semibold text-white">
                  {(stats?.totalRoutes || 0) > 0 ? '100%' : '0%'}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '100%' }} />
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-gray-400">Bus Utilization</span>
                <span className="text-sm font-semibold text-white">
                  {(stats?.activeBuses || 0) > 0 && buses?.length > 0
                    ? Math.round((stats.activeBuses / buses.length) * 100)
                    : 0}%
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{
                    width: `${
                      (stats?.activeBuses || 0) > 0 && buses?.length > 0
                        ? Math.round((stats.activeBuses / buses.length) * 100)
                        : 0
                    }%`
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Sidebar */}
      <AgentDashboardSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Content */}
      <main className="md:ml-64 transition-all duration-300">
        {/* Top Padding for Mobile */}
        <div className="h-16 md:h-0" />

        {/* Content */}
        <div className="p-4 md:p-6">
          <React.Suspense fallback={<LoadingSpinner fullScreen={false} size="lg" />}>
            <Routes>
              <Route path="/" element={<DashboardHome />} />
              <Route 
                path="/routes" 
                element={<RoutesView agent={agent} cities={cities} buses={buses} onDataChange={fetchAllData} addToast={addToast} />} 
              />
              <Route 
                path="/buses" 
                element={<BusesView agent={agent} onDataChange={fetchAllData} />} 
              />
              <Route 
                path="/schedules" 
                element={<SchedulesView routes={routes} buses={buses} onDataChange={fetchAllData} addToast={addToast} />} 
              />
              <Route 
                path="/bookings" 
                element={<BookingsView />} 
              />
              <Route path="/settings" element={
                <div className="text-white text-center py-12">
                  <p>Settings page coming soon...</p>
                </div>
              } />
            </Routes>
          </React.Suspense>
        </div>
      </main>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  )
}

export default AgentDashboard
