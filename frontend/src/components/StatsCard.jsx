import React from 'react'
import { TrendingUp } from 'lucide-react'

/**
 * Stats Card Component
 * Displays a statistic with title, value, badge, and trend
 */
const StatsCard = ({ 
  title, 
  value, 
  badge, 
  badgeColor = 'blue',
  icon: Icon = TrendingUp,
  trend = null
}) => {
  const badgeColorClasses = {
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    red: 'bg-red-500/20 text-red-400 border-red-500/30',
    purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
  }

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-gray-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-white">{value}</h3>
        </div>
        <div className="p-3 bg-blue-500/20 rounded-lg">
          <Icon className="w-5 h-5 text-blue-400" />
        </div>
      </div>

      {/* Badge and Trend */}
      <div className="flex items-center justify-between">
        {badge && (
          <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${badgeColorClasses[badgeColor]}`}>
            {badge}
          </span>
        )}
        {trend && (
          <span className={`text-xs font-medium ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  )
}

export default StatsCard
